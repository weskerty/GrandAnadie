'use strict'
// Pilgrim Hill and Waldo Hutchins Bench. Coordinates in the 29 degree
// park grid, heights in metres NAVD88. See research/pilgrimHill.md.
;(()=>{
 const {PI:pi,sin,cos,abs,hypot,floor,ceil,round,max,min,sqrt,atan2,pow}=Math
 const TAU=pi*2,HALF=pi/2,S=[-1,1],clamp=(v,l=0,r=1)=>max(l,min(r,v))
 const mix=(x,z,t)=>x+(z-x)*t,s=t=>(t=clamp(t),t*t*(3-2*t))
 const OX=-496.38786226276,OZ=-5127.84378782775,A=.06274657313916,C=cos(A),D=sin(A)
 const X0=-83,Z0=-1142,world=(x,z)=>[OX+C*x+D*z,OZ+C*z-D*x]
 const park=(u,v)=>[C*(u-OX)-D*(v-OZ),D*(u-OX)+C*(v-OZ)]
 const axis=(x,z,a)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
 const move=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
 const white=0xe0dace,coal=0x353635,smoke=0x565752,grey=0x97968a,stone=0xb7ad98
 const coping=0xc5bca7,pine=0x795137,cedar=0x8b7d62,reed=0xb49f79,dry=0x524b3d
 const brass=0xb79652,quartz=0xdaccaf,iron=0x42433f,steel=0x84898a,chrome=0xd0d5d1
 const navy=0x245081,chestnut=0x803629,burgundy=0xa04e3e,clay=0x975040,terra=0xa45847
 const turf=0x6e824a,leaf=0x42573a,bark=0x65523e

 const PX=-111.114,PZ=-1105.467,PA=-1.049
 const WX=-14.51,WZ=-1122.737,WA=-.109,WY=22.549
 const bench=(x,z)=>axis(x-WX,z-WZ,-WA)
 const nearBronze=(x,z)=>axis(x-PX,z-PZ,-PA)
 const ground=(x,z)=>height(OX+C*x+D*z,OZ+C*z-D*x)
 let height,base
 // A coarse approximation at tree height is unreliable here. Use class 2
 // returns in the 12 m cells across the northwest face, and the ground
 // under the monument at the crest (see research/pilgrimHill.md).
 function relief(values,head){
   for(const [x,z,row] of [
      [-736,-6288,[1494,1483,1514,1642,1661]],
      [-736,-6272,[1694,1723,1745,1826,1885,1865]],
      [-736,-6256,[1937,1946,1923,1952,2022,2066]],
      [-704,-6240,[2096,2226,2361,2322,2264]],
      [-688,-6224,[2376,2566,2511]]
   ])for(let i=0;i<row.length;i++)values[head(x+16*i,z)]=row[i]
 }
 const seats=[]
 function init(k){
   height=k.height;base=ground(PX,PZ)-.162
   seats.length=0
   for(let t of [-1.148,.424]){
      const [x,z]=move(WX,WZ,WA,3.568*sin(t),3.568*cos(t))
      seats.push([x-X0,z-Z0,WY,pi+WA+t,.469,'reader'])
   }
 }
 // Leave the eastern end free, looking over the canopy to the park gate.
 const theta=.969+WA
 const seat={site:'pilgrimHill',name:'Waldo Hutchins Bench',
   x:WX+3.573*sin(theta)-X0,z:WZ+3.573*cos(theta)-Z0,
   eye:WY+1.263,yaw:-theta+.024,pitch:-.039,fov:69,
   gate:[WX+2.666*sin(theta)-X0,WZ+2.666*cos(theta)-Z0,WY]}
 window.PilgrimHill={seat}
 // Rows near the statue retain their survey x,z. Low and spreading
 // Yoshino crowns take the place of the generic tall park templates.
 const orchard=[
    [-167.646,-1161.885,7.53,5.92,.377],[-163.438,-1151.501,8.94,6.13,.348],
    [-153.583,-1153.026,7.12,5.14,.316],[-148.064,-1144.072,9.46,6.21,.493],
    [-137.727,-1141.779,7.32,5.66,.352],[-120.306,-1154.652,9.55,6.55,.452],
    [-114.108,-1165.265,8.29,5.83,.386],[-113.282,-1173.319,7.29,5.16,.361],
    [-118.165,-1148.386,6.31,4.82,.297],[-135.772,-1136.216,7.81,5.62,.388],
    [-142.452,-1130.854,9.28,6.36,.407],[-131.872,-1127.484,8.42,5.5,.384],
    [-117.982,-1130.409,9.19,6.34,.421],[-119.763,-1119.910,9.22,6.33,.381],
    [-127.287,-1116.575,8.37,6.11,.416],[-131.773,-1112.168,7.8,4.92,.293],
    [-123.687,-1110.568,7.12,5.25,.313],[-126.324,-1101.285,8.08,6.36,.399],
    [-104.074,-1109.035,11.91,7.75,.557],[-100.936,-1103.497,7.92,5.17,.313],
    [-102.006,-1121.379,8.94,5.71,.346],[-104.477,-1136.915,8.03,6.07,.349]
 ]
 const lookup=new Map()
 for(let t of orchard){
    const i=round(t[0])
    if(!lookup.has(i))lookup.set(i,[])
    lookup.get(i).push(t)
 }
 const meadow=(x,z)=>((x+139.5)/28.5)**2+((z+1166.5)/23.7)**2<1.067
 const clearing=(x,z)=>meadow(x,z)||((x+121)/20.5)**2+((z+1116.3)/20.4)**2<1.32
 function maskTree(x,z){
    const [u,v]=park(x,z)
    if(hypot(u-WX,v-WZ)<4.92)return true
    if(meadow(u,v)||hypot(u-PX,v-PZ)<9.9)return true
    return lookup.get(round(u))?.some(p=>abs(p[0]-u)<.04&&abs(p[1]-v)<.04)||false
 }
 function grass(x,z){
    return hypot(x-PX,z-PZ)>3.039&&hypot(x-WX,z-WZ)>6.253
 }
 function maskFurniture(x,z){
    return !(x< -756||x> -560||z< -6310||z> -6206||grass(...park(x,z)))
 }
 function lawn(x,z){
    if(x< -756||x> -560||z< -6310||z> -6206)return false
    const [u,v]=park(x,z)
    return clearing(u,v)||!grass(u,v)||(u> -134&&u< -105&&v< -1126&&v> -1157)
 }
 function court(x,z){
    return z>=-.875&&(z<.19?abs(x)<4.274:x*x+(z-.19)**2<4.274**2)
 }
 function grade(x,z){
    if(abs(x-WX)>6.832||abs(z-WZ)>6.832)return
    const [u,v]=bench(x,z)
    if(court(u,v))return WY
    const r=max(-v-.875,hypot(u,max(v-.19,0))-4.274)
    if(r>1.984)return
    return mix(WY-.115,ground(x,z)+.021,s(r/1.984))
 }
 function groundDelta(x,z){
    if(!height)return 0
    const [u,v]=park(x,z),q=grade(u,v)
    return q==null?0:q-height(x,z)+.173
 }
 function walk(u,v,h){return grade(u+X0,v+Z0)}
 function block(u,v,h){
    const x=u+X0,z=v+Z0
    if(abs(x-PX)<3.162&&abs(z-PZ)<3.162){
       const [i,j]=nearBronze(x,z)
       if(max(abs(i),abs(j))<1.89)return true
    }
    if(abs(x-WX)<4.7&&abs(z-WZ)<4.9){
       const [i,j]=bench(x,z),r=hypot(i,j)
       if(r>3.214&&r<4.326&&j>-.218||abs(i)>3.169&&abs(i)<4.29&&j>-.82&&j<.149)return true
    }
    for(let i=round(x)-1;i<=round(x)+1;i++){
       const a=lookup.get(i)
       if(a)for(let p of a)if((x-p[0])**2+(z-p[1])**2<(.64*p[4]+.147)**2)return true
    }
    return false
 }
 function build(k,b,lod=0){
   const {T,box,rod,group:G}=k,near=!lod,far=lod===2,full=near&&!k.eco
   const phase=k.phases||(fn=>fn()),cache=k.shared.pilgrimHill||={}
   // One shared nursery gives leaves a single culling controller across
   // the sundial and the hill. add() captures the active frame.
   const nursery=near?window.CityBotanical?.(k,{name:'Pilgrim Hill',seed:6212,fine:false}):null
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
   function faded(draw,key,w,h){
      if(cache[key])return cache[key]
      const map=k.tex(w,h,g=>{
         draw(g)
      },true)
      map.anisotropy=6
      const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.837,bumpMap:map,bumpScale:.018})
      const sand=k.shared.army?.sand
      if(sand){
         material.customProgramCacheKey=()=>'pilgrim-engraved-granite-2'
         material.onBeforeCompile=shader=>{
            shader.uniforms.grain={value:sand}
            shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
               #include <color_fragment>
               vec3 mica=texture2D(grain,vMapUv*vec2(8.,2.667)).rgb;
               vec3 dust=texture2D(grain,vMapUv*vec2(2.66,1.967)).rgb;
               diffuseColor.rgb*=max(.44,1.+.511*(mica.r+mica.g-1.)+.272*(dust.r+dust.g-1.));
            `)
         }
      }
      phase(function publish(){map.needsUpdate=true;cache[key]=material})
      return material
   }
   const rock=0x99968c,pale=0xb7b3a7,marble=0xc6c1b3,upper=0xafa89a,soil=0x69543d,char=0x515047
   const honey=0xa47744,gold=0xe1a762,hair=0x865e43,brown=0x725133,shadow=0x503c27,lip=0xc79663
   let ashlar,metalwork,metalDark,ink
   const seal=window.CityParkCast
   function palette(){
      if(far||!seal)return
      const job=seal.palette(k)
      phase(function stonePalette(){
         const step=job.next()
         if(!step.done){phase(stonePalette);return}
         ashlar=step.value.stone
         metalwork=step.value.bronze
         metalDark=step.value.iron
      })
   }
   function textAtlas(){
      if(!near)return
      const W=1536,H=512
      ink=faded(g=>{
         const r=k.rng(143558)
         function ground(x,y,w,h,c){
            const fill=g.createLinearGradient(0,y,0,y+h)
            fill.addColorStop(0,'#767264')
            fill.addColorStop(.038,c);fill.addColorStop(.31,c)
            fill.addColorStop(.899,c);fill.addColorStop(1,'#807865')
            g.fillStyle=fill;g.fillRect(x,y,w,h)
            for(let i=0;i<32;i++){
               const u=x+w*r(),q=1+r()*19,s=(.24+.29*r())*h
               const drip=g.createLinearGradient(0,y,0,y+s)
               drip.addColorStop(0,i%5?'#272e2425':'#4543323f')
               drip.addColorStop(1,'#68615400')
               g.fillStyle=drip;g.fillRect(u,y,q,s)
            }
         }
         ground(0,0,W,160,'#c8c2b4')
         ground(0,160,512,352,'#b0afa4')
         ground(512,160,810,192,'#aca99f')
         ground(512,352,810,160,'#c9c5b6')
         ground(1322,160,214,352,'#b9b4a7')
         function words(t,x,y,h,w,c='#4d4c42'){
            g.font=h+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
            g.save();g.translate(x,y);g.scale(w/g.measureText(t).width,1)
            g.fillStyle='#e5decb';g.fillText(t,0,1.4)
            g.fillStyle=c;g.fillText(t,0,0);g.restore()
         }
         phase(function seneca(){
         words('A L T E R I  ·  V I V A S  ·  O P O R T E T  ·  S I  ·  V I S  ·  T I B I  ·  V I V E R E',W/2,42,69,1428)
         })
         phase(function hutchins(){
         for(let i=0;i<2;i++){
            const x=201+1130*i
            words(i?'A FOUNDER OF CENTRAL PARK':'PRESIDENT OF THE BOARD',x,98,30,329)
            words(i?'MDCCCLVII · MDCCCLXVII':'MDCCCLXXXIX · MDCCCXC',x,129,29,304)
         }
         words('W A L D O   H U T C H I N S',W/2,97,36,349)
         words('MDCCCXXII    ·    MDCCCXCI',W/2,130,29,331)
         for(let x of [367,962]){
            for(let i=0;i<12;i++){
               const q=x+16.8*i
               g.strokeStyle='#5b594d';g.lineWidth=2.18
               g.beginPath();g.moveTo(q,114);g.bezierCurveTo(q-4,90,q+18,93,q+13,106);g.bezierCurveTo(q+7,113,q+4,101,q+9,103)
               g.moveTo(q,114);g.quadraticCurveTo(q+8,127,q+17,114);g.stroke()
            }
         }
         })
         phase(function landingText(){
         for(let [t,y,h,w] of [['TO COMMEMORATE',207,38,355],['THE LANDING OF THE',257,42,393],['PILGRIM FATHERS',310,51,434],
              ['ON',351,29,43],['PLYMOUTH ROCK',403,47,367],['DECEMBER 21, 1620.',462,41,378]])words(t,256,y,h,w)
         })
         phase(function inscription(){
         for(let [t,y,h,w] of [['ERECTED BY THE',195,35,298],['NEW ENGLAND SOCIETY',237,48,511],
              ['IN THE CITY OF NEW YORK',281,39,482],['1885',320,35,91]])words(t,917,y,h,w)
         words('NE  ·  DIRVATVR  ·  FVGA  ·  TEMPORVM',917,440,68,732)
         })
         phase(function pitting(){
         for(let i=0;i<1941;i++){
            g.fillStyle=i%7?'#e9e1c651':'#38372e5d';g.fillRect(W*r(),H*r(),.7+r()*.91,.64+r()*1.53)
         }
      })
      },'engraving',W,H)
   }
   const etched=(x0,z0,x1,z1)=>[x0/1536,1-z1/512,x1/1536,1-z1/512,x1/1536,1-z0/512,x0/1536,1-z0/512]
   function panel(z,h,w,y,uv){
      quad([-w,y,z],[w,y,z],[w,y+h,z],[-w,y+h,z],ink,uv)
   }
   // Flat faces of the pedestal meet in small clipped corners. The
   // panels stand just proud of the hammered returns on each side.
   function step(rows,col){
      const pts=(r,e)=>[[-r+e,r],[r-e,r],[r,r-e],[r,-r+e],[r-e,-r],[-r+e,-r],[-r,-r+e],[-r,r-e]]
      const P=[],I=[],C=[],m=ashlar||col
      for(let i=1;i<rows.length;i++){
         const [h,r,w=1,q=.029]=rows[i-1],[y,d,t=1,l=.029]=rows[i]
         const a=pts(r,min(q,r*.43)),b=pts(d,min(l,d*.43))
         for(let j=0;j<8;j++){
            const n=P.length/3,o=(j+1)%8
            P.push(a[j][0],h,a[j][1],a[o][0],h,a[o][1],b[o][0],y,b[o][1],b[j][0],y,b[j][1])
            I.push(n,n+1,n+2,n,n+2,n+3)
            if(ashlar)for(let v of [w,w,t,t])for(let c of tint(col))C.push(c*v)
         }
      }
      geo(P,I,m,null,ashlar?C:null)
   }
   function pedestal(){
      if(far){
         B(0,.591,0,3.156,1.57,3.156,rock)
         B(0,3.061,0,1.853,3.544,1.853,pale)
         B(0,4.799,0,2.464,.379,2.464,rock)
         return
      }
      step([[-.363,1.758,.43],[.011,1.758,.51],[.094,1.701,.89],[.177,1.699,.72],[.177,1.611,.71]],rock)
      step([[.176,1.612,.69],[.246,1.654,.93],[.977,1.654,1.064],[1.007,1.628,1.174],[1.007,1.409,.5]],pale)
      step([[1.003,1.409,.78],[1.049,1.362,.87],[1.098,1.344,1.12],[1.142,1.288,.82],[1.142,1.222,.586]],upper)
      step([[1.144,1.232,.761],[1.19,1.251,.89],[1.522,1.251,.843],[1.558,1.231,1.21],[1.572,1.221,.88],
         [1.572,1.155,.47],[1.593,1.149,.66],[1.627,1.138,.85],[1.708,1.046,1.109],[1.745,1.005,.714],[1.797,1.005,.871],
         [1.845,1.066,1.24],[1.886,1.061,1.109],[1.886,.985,.538]],rock)
      step([[1.88,.983,.614],[1.936,.975,.84],[3.254,.921,.911],[3.273,.921,.59],
          [3.301,.942,.89],[3.317,.968,1.12],[3.372,.968,.864],[3.377,.894,.56]],upper)
      step([[3.37,.883,.72],[4.044,.874,.926],[4.069,.925,.954],[4.126,.937,1.1],[4.149,.922,.561],
         [4.198,.966,.814],[4.318,1.093,.917],[4.323,1.125,.633],[4.417,1.153,.887],[4.485,1.189,1.177],
         [4.519,1.188,.75],[4.519,1.104,.536],[4.57,1.078,1.11],[4.615,1.015,.573],[4.615,.015,1]],pale)
      B(0,4.612,0,.061,.017,.061,pale,ashlar)
      step([[4.61,.953,.542],[4.748,.952,.816],[4.768,.936,.741],[4.785,.924,.924],[5.011,.898,.863],
         [5.042,.866,.746],[5.042,.016,1]],0x665547)
      B(0,5.041,0,.047,.024,.047,smoke,ashlar)
      if(!near)return
      for(let i=0;i<4;i++)G(0,0,0,HALF*i,()=>{
         B(0,3.716,.893,1.297,.617,.057,0x493e31,metalDark)
         for(let h of S){
            B(0,3.716+h*.299,.927,1.338,.036,.024,0x5c4b3c,metalDark)
            B(h*.648,3.716,.923,.034,.592,.039,0x6f5c46,metalDark)
            B(h*.748,3.712,.893,.102,.641,.079,upper,ashlar)
            for(let j=0;j<3;j++)bar(h*.749+(j-1)*.029,3.437,.935,h*.749+(j-1)*.029,3.985,.935,.0065,rock,ashlar)
         }
         if(i)return
         B(0,2.586,.974,1.766,1.361,.091,0xb0afa4,ashlar)
         panel(1.0224,1.32,.865,1.925,etched(1,161,511,511))
         for(let h of S){
            B(0,2.586+h*.651,1.027,1.735,.024,.022,pale,ashlar)
            B(h*.858,2.586,1.028,.023,1.286,.019,pale,ashlar)
         }
         B(0,.593,1.654,3.032,.716,.047,pale,ashlar)
         panel(1.681,.679,1.493,.254,etched(514,161,1320,351))
         for(let h of S){
            B(h*1.537,.59,1.655,.032,.702,.054,rock,ashlar)
            B(0,.593+h*.352,1.672,3.023,.015,.031,rock,ashlar)
         }
      })
   }
   // Ward's figure faces the western approach. Local +Z is the face,
   // -X carries the musket. Measurements are relative to the bronze heel.
   function boots(F){
      const {fine,mid,tube,sheet,oval,group}=F
      const n=fine?15:mid?6:10,steps=fine?2:1
      for(let h of S){
         const x=.186*h,z=h<0?.11:-.108
         group(x,0,z,h*.265,0,0,()=>{
            // Layered heel and a low, rounded toe beneath the ankle folds.
            tube([[0,.015,.017,.088,.125],[0,.052,.018,.099,.129],
              [0,.076,.03,.098,.123],[0,.153,.015,.088,.097]],hair,n,[1,0,0])
            tube([[0,.031,.129,.104,.212],[0,.056,.132,.112,.219],
              [0,.069,.135,.114,.22],[0,.094,.146,.109,.192],
              [0,.124,.15,.098,.126],[0,.168,.054,.086,.099]],honey,n,[1,0,0])
            tube([[0,.089,.108,.078,.098],[-.016,.159,.044,.106,.109],
              [-.011,.198,.043,.101,.124],[-.008,.239,.025,.086,.092],
              [-.018,.267,.016,.091,.114],[-.003,.313,.021,.119,.129],
              [0,.359,.007,.108,.118],[.012*h,.412,.006,.126,.139],
              [.018*h,.508,-.003,.144,.144],[0,.624,.038,.152,.151],
              [0,.709,.053,.131,.154]],honey,n,[1,0,0],steps)
            const flare=[[.673,.138,.066,.051,.719],[.619,.157,.046,.041,.974],
               [.58,.188,.043,.026,1.131],[.496,.217,.038,.019,.952],[.457,.221,.039,.021,.761],[.459,.178,.039,.021,.514]]
            sheet(n,flare.length-1,(u,v,i,j)=>{
               const t=u*TAU,[y,r,d,e,c]=flare[j],l=.018*v*sin(4*t+.56)
               return [sin(t)*(r+l),y+.061*cos(t)*v+.039*sin(t)*h+v*.018*cos(3*t),d+cos(t)*(r+l)-e,c]
            },gold,true)
            if(mid)return
            for(let i=0;i<4;i++){
               const q=.14+i*.078,w=i%2?1:-1
               tube([[-.083,q+.031*w,.079,.009],[-.046,q+.017*w,.118,.014],
                 [.014,q,.147,.016],[.077,q-.016*w,.104,.013],[.096,q-.033*w,.061,.007]],lip,5)
            }
            tube([[0,.087,.33,.006],[-.052,.111,.257,.013],[-.073,.132,.188,.01],[-.087,.132,.083,.005]],gold,5)
         })
         tube([[x,.622,z+.041,.112,.141],[x,.69,z+.062,.118,.151],
            [x-.012*h,.753,z+.081,.134,.154],[x-.013*h,.801,z+.063,.141,.168],
            [x-.016*h,.837,z+.069,.134,.174],[x-.02*h,.904,z+.055,.155,.175],
            [x-.018*h,.982,z+.036,.183,.18],[x-.016*h,1.084,z+.018,.171,.169],
            [x-.01*h,1.201,z,.19,.176],[x-.023*h,1.333,z,.193,.202]],honey,n,[1,0,0],steps)
         if(!mid)for(let j=0;j<3;j++){
            const d=.712+.055*j
            tube([[x-.118*h,d-.024,z+.162,.007],[x-.059*h,d,z+.222,.021],
               [x+.029*h,d+.025,z+.229,.017],[x+.128*h,d+.083,z+.159,.004]],j===1?hair:lip,6)
         }
      }
   }
   function coat(F){
      const {fine,mid,tube,sheet,oval,rod,hoop}=F
      const n=fine?23:mid?8:15,steps=fine?2:1
      const rows=[[1.002,.334,.272,.016,.016,.433],[1.013,.386,.302,.022,.015,.777],[1.042,.387,.306,.021,.017,.953],
         [1.237,.341,.287,.023,.013,.986],[1.362,.31,.247,.013,.009,1.061],
         [1.507,.263,.221,.009,.005,.983],[1.619,.249,.208,.017,.002,.817],
         [1.739,.254,.212,.023,.004,1.078],[1.861,.289,.235,.028,.006,.932],
         [1.956,.319,.213,.023,.006,1.13],[2.043,.327,.184,.008,.009,.858],
         [2.124,.228,.138,.008,.002,.982],[2.178,.091,.081,.003,.002,.646]]
      sheet(n,rows.length-1,(u,v,i,j)=>{
         const [y,w,d,z,g,c]=rows[j],a=u*TAU,l=g*(.78*sin(a*8+y*3)+.528*sin(a*13-y))
         return [sin(a)*(w+l)-.038*v,y+.029*sin(a*3-.574)*(1-v)**3+.016*cos(a)*v,z+cos(a)*(d+l),c-.031*cos(a*5)]
      },honey,true)
      // Belt, collar, split tails and the diagonal bandolier.
      tube([[-.014,1.542,.011,.267,.216],[-.018,1.559,.012,.274,.227],[-.024,1.652,.012,.263,.221],
         [-.024,1.663,.013,.259,.211]],hair,n,[1,0,0])
      tube([[-.021,2.016,.012,.137,.138],[-.047,2.147,.014,.107,.111],[-.033,2.286,.027,.096,.099]],honey,n)
      for(let h of S)sheet(7,3,(u,v)=>{
         const a=h*(.026+u*2.819),r=.141+.081*v+.066*sin(pi*u)*v
         return [r*sin(a)-.036,2.184-.119*v+.033*sin(4*u)*v-.07*v*(1-u)**4,cos(a)*r+.033,.781+.219*v]
      },lip)
      tube([[.191,2.096,.069,.057,.031],[.179,2.035,.153,.058,.029],
         [.097,1.903,.246,.061,.025],[-.041,1.752,.252,.056,.024],[-.151,1.628,.204,.057,.026],
         [-.228,1.531,.154,.056,.019],[-.261,1.456,.089,.038,.022]],hair,mid?5:9,[.819,.574,0],steps)
      if(mid)return
      for(let h of S){
         const curve=(x,y,d,r)=>[x+h*.048,y,d-.329*h*x,r]
         tube([curve(.168,2.076,.117,.009),curve(.158,1.983,.212,.013),curve(.078,1.87,.248,.009),
            curve(-.05,1.735,.252,.009),curve(-.168,1.609,.195,.01),curve(-.229,1.537,.168,.007)],gold,5)
         tube([[.069*h-.04,2.059,.201,.014],[.077*h-.032,1.991,.234,.008],
            [.077*h-.035,1.882,.252,.009],[.067*h-.023,1.676,.233,.006]],brown,5)
         for(let i=0;i<4;i++)oval(.075*h-.03,1.724+i*.093,.241+.013*sin(i),.014,.012,.014,gold,0,0,0,6)
      }
      for(let h of S){
         rod([-.045+.061*h,1.564,.248],[-.045+.061*h,1.646,.238],.011,gold)
         rod([-.104,1.606+.041*h,.244],[.014,1.606+.041*h,.246],.011,gold)
      }
      rod([.007,1.608,.242],[-.074,1.608,.251],.008,lip)
      // Turned powder charges hang individually off the leather strap.
      for(let i=0;i<5;i++){
         const a=.883+i*.251,x=-.319*sin(a)-.033,z=.287*cos(a)+.061,y=1.314+i*.052
         tube([[x*.916,y+.231,z*.75,.012],[x,y+.121,z,.011],[x,y+.098,z,.021],
            [x-.003,y+.091,z+.007,.026],[x-.008,y+.023,z+.011,.028],
            [x-.009,y+.008,z+.011,.032],[x-.009,y-.006,z+.011,.029]],i%3?gold:honey,7)
      }
      for(let h of S)for(let i=0;i<3;i++){
         const a=h*(.361+i*.768),q=h*(i%2?.15:-.06)
         tube([[.258*sin(a),1.516,.219*cos(a)+.011,.003],[.302*sin(a+q*.191),1.354,.258*cos(a+q*.191)+.012,.009],
            [.358*sin(a+q*.5),1.162,.289*cos(a+q*.5)+.016,.017],[.384*sin(a+q),1.048,.309*cos(a+q)+.012,.011]],lip,6)
      }
   }
   function face(F){
      const {fine,mid,tube,sheet,oval,group}=F
      const n=fine?25:mid?10:17
      group(-.049,2.349,.036,.273,-.067,-.056,()=>{
         group(0,0,0,0,0,0,()=>seal.portrait(F,false),.804)
         const brim=[[.164,.088,.591],[.266,.088,.931],[.285,.099,1.183],[.284,.11,1.084],[.251,.114,.942],[.154,.122,.794]]
         sheet(n,brim.length-1,(u,v,i,j)=>{
            const a=u*TAU,[r,y,c]=brim[j]
            return [r*sin(a),y+.022*sin(a+.77)+.015*cos(2*a-1.743),r*cos(a)*1.023-.006,c]
         },honey,true)
         tube([[0,.063,-.012,.165,.172],[0,.123,-.012,.173,.175],[0,.18,-.011,.155,.161],
             [.011,.315,-.012,.113,.132],[.014,.359,-.01,.089,.101],[.014,.372,-.01,.078,.086],
             [.012,.383,-.01,.057,.071]],honey,n,[1,0,0])
         if(mid)return
         tube([[0,.126,-.013,.179,.182],[0,.137,-.013,.18,.184],[0,.186,-.013,.16,.169],
            [0,.189,-.013,.154,.161]],hair,n)
         for(let h of S){
            oval(h*.113,.123,.119,.021,.021,.016,lip,.1,.42*h,0,7)
            tube([[h*.149,.119,.016,.011],[h*.146,.123,.046,.014],[h*.125,.133,.098,.011]],gold,6)
         }
      })
   }
   function arms(F){
      const {fine,mid,tube,oval,rod,group,hoop}=F
      const n=fine?12:mid?5:8,p=fine?2:1
      tube([[-.21,2.012,0,.106],[-.31,1.978,.012,.117],[-.363,1.885,.027,.112],[-.431,1.786,.029,.095],
         [-.496,1.736,.061,.097],[-.525,1.69,.099,.083],[-.582,1.625,.158,.099],[-.649,1.568,.223,.081],
         [-.686,1.549,.248,.084]],honey,n,null,p)
      tube([[.171,2.021,.004,.105],[.264,1.953,.013,.113],[.283,1.816,-.005,.099],[.295,1.719,-.084,.102],
         [.333,1.642,-.047,.081],[.339,1.613,.011,.092],[.355,1.506,.049,.105],
         [.356,1.398,.085,.082],[.355,1.311,.102,.074]],honey,n,null,p)
      tube([[-.622,1.595,.197,.098],[-.658,1.557,.246,.092],[-.704,1.535,.265,.083]],gold,n)
      tube([[.359,1.356,.099,.092],[.36,1.277,.11,.071]],gold,n)
      if(!mid){
         for(let i=0;i<3;i++){
            const u=i*.023
            tube([[-.326-u,1.981,.076,.009],[-.361-u,1.861,.126-.019*i,.014],[-.409-u,1.796,.124,.012],
              [-.471-u,1.734,.159,.009]],i===0?hair:gold,6)
            tube([[.377,1.623,.037+u,.011],[.414,1.577,.092+u,.013],[.423,1.485,.114+u,.017],[.402,1.401,.139+u,.006]],gold,5)
         }
         group(.365,1.295,.107,1.633,.022,pi-.051,()=>seal.hand(F,true),.941)
         oval(-.744,1.513,.286,.102,.068,.069,gold,-.332,.015,-.23)
         for(let i=0;i<4;i++){
            const x=-.805+.026*i,t=i*.007
            tube([[x,1.547+t,.28,.019],[x-.013,1.523+t,.336,.018],
               [x-.018,1.492+t,.356,.014],[x-.01,1.461+t,.331,.013]],lip,6)
         }
         tube([[-.691,1.544,.25,.036],[-.739,1.509,.222,.026],[-.777,1.473,.228,.019]],gold,7)
      }else{
         oval(.359,1.193,.124,.051,.107,.056,honey)
         oval(-.739,1.507,.284,.099,.068,.073,honey)
      }
      // The lock and barrel lean gently towards the observer.
      tube([[-.556,.012,.131,.051,.086],[-.564,.142,.149,.053,.068],
         [-.596,.293,.174,.041,.044],[-.613,.431,.194,.036,.038],
         [-.638,.567,.201,.034,.045],[-.654,.657,.217,.029,.039],[-.71,1.273,.254,.017,.036]],hair,n)
      tube([[-.623,.451,.23,.022],[-.773,1.502,.306,.024],[-.781,1.537,.309,.03]],honey,n)
      if(mid)return
      hoop(-.58,.41,.195,.048,.085,.009,gold,12,-.093,.323,-.21)
      for(let i of [.583,.871,1.243]){
         const x=-.623-(i-.451)*.143,z=.23+(i-.451)*.071
         tube([[x,i,z-.017,.036,.048],[x-.006,i+.025,z-.017,.036,.048]],gold,n)
      }
      tube([[-.625,.451,.233,.019],[-.579,.519,.258,.013],[-.541,.544,.244,.015],[-.534,.587,.226,.021]],gold,6)
   }
   function pilaster(F,i){
      const {tube,rod,oval,hoop,sheet}=F
      if(i===0){
         // Sword, hilt, crossed open pages.
         const start=[-.392,.14,.025],tip=[.48,-.135,.022]
         rod(start,tip,.019,gold)
         rod([-.388,.132,.034],[-.506,.176,.049],.024,honey)
         rod([-.411,.042,.049],[-.338,.237,.048],.016,lip)
         oval(-.522,.183,.049,.029,.025,.021,lip)
         for(let p of S){
            sheet(7,3,(u,v)=>[u*.191*p+.036,.148-.294*v+.033*sin(u*pi),.076+.045*sin(u*pi)-.029*v,.681+sin(pi*u)*.45],gold)
            rod([.035+p*.193,.136,.081],[.035+p*.193,-.133,.072],.017,honey)
            for(let j=0;j<4;j++)rod([.035+p*.037,.09-.036*j,.102],[.035+p*.148,.09-.036*j,.102],.005,brown)
         }
         rod([.036,.157,.088],[.036,-.161,.071],.009,hair)
      }else if(i===1){
         tube([[-.455,-.052,.043,.008],[-.292,-.136,.051,.043,.058],[.079,-.164,.051,.053,.051],
            [.306,-.104,.049,.049,.059],[.428,-.051,.043,.012]],honey,8,[0,1,0])
         for(let j=0;j<3;j++){
            const x=-.231+j*.228,h=j===1?.24:.186
            rod([x,-.124,.047],[x,h,.05],.011,lip)
            for(let i=0;i<2;i++){
               const y=h-.053-.119*i
               sheet(7,4,(u,v)=>[x-.099+u*.175+.018*v,y-.097*v+.013*sin(u*pi),.056+.037*sin(pi*u)*sin(pi*v),.871-.257*v],i?lip:honey)
               rod([x-.115,y+.002,.069],[x+.102,y+.006,.073],.008,gold)
            }
         }
         for(let i=0;i<2;i++)tube(Array.from({length:16},(_,j)=>[-.52+.07*j,-.213+.016*sin(j*1.53)+.028*i,.035,.0075]),gold,5)
      }else if(i===2){
         for(let h of S){
            tube([[-.429,-h*.191,.026,.009],[-.281,-h*.126,.044,.016],[.243,h*.122,.041,.011],[.46,h*.209,.044,.017]],lip,5)
            for(let i of S)rod([.469,.212*h,.045],[.41+i*.019,.185*h+i*.027,.049],.009,gold)
            tube([[-.313,.204*h,.093,.013],[-.089,.165*h,.094,.017],[.106,.103*h,.097,.013],[.163,.019*h,.106,.014]],gold,6)
            rod([-.314,.204*h,.089],[-.274,0,.107],.006,honey)
         }
         rod([-.458,0,.084],[.483,0,.086],.018,lip)
      }else{
         hoop(-.051,.013,.069,.172,.173,.019,gold,21)
         oval(-.051,.013,.049,.142,.142,.049,honey)
         for(let i of S){
            tube([[-.051,.154,.071,.009],[-.015+.073*i,.056,.087,.009],[-.046+.073*i,-.084,.087,.009],
               [-.05,-.128,.082,.009]],gold,5)
            rod([.314,.155,.062],[.297+i*.131,-.107,.06],.016,gold)
         }
         rod([-.207,.003,.106],[.083,.008,.106],.012,lip)
         tube([[-.354,-.116,.049,.097,.063],[-.354,-.048,.049,.042,.053],[-.354,.021,.049,.087,.053],[-.354,.061,.049,.119,.064]],lip,9)
         rod([-.202,-.184,.066],[.124,-.184,.066],.015,gold)
      }
   }
   function bronze(){
      phase(pedestal)
      if(far||!seal){
         phase(function outline(){
         B(0,6.471,0,.578,1.429,.519,0x4c433a)
         bar(-.188,5.008,.138,-.177,6.061,.068,.138,0x4c433a)
         bar(.181,5.008,-.146,.171,6.061,-.05,.138,0x4c433a)
         dot(-.047,7.414,.014,.177,.245,.173,0x4c433a)
         dot(-.041,7.524,.023,.301,.041,.316,0x4c433a)
         dot(-.041,7.619,.023,.152,.184,.141,0x4c433a)
         bar(-.317,7.043,.012,-.739,6.545,.243,.098,0x4c433a)
         bar(-.739,6.545,.243,-.539,5.008,.132,.038,0x4c433a)
         })
         return
      }
      function figure(job){
         const F=seal.foundry(k,full?2:near?1:0,true)
         F.group(0,5.039,0,0,0,0,()=>job(F))
         F.emit(metalwork)
      }
      phase(function ridingBoots(){figure(boots)})
      phase(function frock(){figure(coat)})
      phase(function faceAndHat(){figure(face)})
      phase(function sleeves(){figure(arms)})
      if(near)for(let j=0;j<4;j++)phase(function reliefPanel(){
         const F=seal.foundry(k,full?2:1,true)
         F.group(0,0,0,HALF*j,0,0,()=>F.group(0,3.716,.916,0,0,0,()=>pilaster(F,j)))
         F.emit(metalwork)
      })
   }
   function equinox(){
      if(cache.court)return cache.court
      const material=ashlar.clone()
      material.defines={...ashlar.defines,USE_UV:''}
      material.customProgramCacheKey=()=>'hutchins-court'
      material.onBeforeCompile=q=>{
         ashlar.onBeforeCompile(q)
         q.vertexShader='varying vec2 arch;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n arch=uv;')
         q.fragmentShader='varying vec2 arch;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>',`
            #include <roughnessmap_fragment>
            vec2 st=arch-vec2(0.,.19);
            float l=length(st);
            vec2 d=abs(st);
            vec2 diag=abs(mat2(.92388,.382683,-.382683,.92388)*st);
            float widths=max(.0015,max(fwidth(st.x),fwidth(st.y)));
            float rays=min(min(d.x,d.y),abs(d.x-d.y)*.707107);
            rays=min(rays,min(min(diag.x,diag.y),abs(diag.x-diag.y)*.707107));
            float cuts=st.y<0.?min(-st.y,abs(fract(st.x/1.114+.5)-.5)*1.114):rays;
            // The three curved lines are narrow incisions in the seat floor.
            // Integrate them over the pixel footprint to avoid dashed edges.
            vec2 ft=arch-vec2(0.,.017);
            float curves=min(abs(length(ft)-3.121),
               min(abs(length(ft+vec2(.527,0.))-2.9),abs(length(ft-vec2(.527,0.))-3.342)));
            float carve=1.-smoothstep(.002,.012+.61*widths,cuts);
            float inlay=(1.-smoothstep(.002,.016+.59*widths,curves))*smoothstep(.641,.716,arch.y);
            float wet=1.-smoothstep(.006,.017+.37*widths,abs(arch.y-.19));
            float shineInlay=max(carve*.66,max(inlay,wet*.7))*min(1.,.027/widths);
            diffuseColor.rgb*=1.-.69*shineInlay;
            roughnessFactor+=.027*shineInlay;
         `)
      }
      return cache.court=material
   }
   function landing(){
      const N=near?52:far?12:32,R=4.274
      // A D-shaped forecourt. The open front has one 11.5 cm lip.
      // Hermite distance bands walk down onto the existing 5th Ave path.
      const dirs=[]
      for(let i=0;i<=N;i++){
         const t=pi*i/N-HALF,u=sin(t),v=cos(t)
         dirs.push([R*u,R*v+.19,u,v,1])
      }
      for(let i=1;i<=4;i++)dirs.push([R,.19-i*1.065/4,1,0,1])
      for(let i=0;i<=6;i++)dirs.push([R,-.875,1,-i/6,1])
      for(let i=1;i<=21;i++)dirs.push([R-i*R/10.5,-.875,0,-1,1])
      for(let i=1;i<=6;i++)dirs.push([-R,-.875,-i/6,-1,1])
      for(let i=1;i<4;i++)dirs.push([-R,-.875+i*1.065/4,-1,0,1])
      const P=[],I=[],UV=[],C=[]
      function pos(x,y,z,c,v){
         const n=P.length/3,t=tint(c)
         P.push(x,y,z);C.push(t[0]*v,t[1]*v,t[2]*v);UV.push(x,z)
         return n
      }
      const n=dirs.length
      const centre=pos(0,0,0,pale,1)
      const first=P.length/3
      for(let [x,z] of dirs)pos(x,0,z,pale,.885)
      for(let i=0;i<n;i++)I.push(centre,first+i,first+(i+1)%n)
      const ledge=P.length/3
      for(let [x,z] of dirs)pos(x,-.135,z,rock,.629)
      for(let i=0;i<n;i++){
         const j=(i+1)%n
         I.push(first+i,ledge+i,ledge+j,first+i,ledge+j,first+j)
      }
      const rows=far?3:near?10:6
      for(let j=0;j<=rows;j++){
         const r=1.984*j/rows,idx=P.length/3
         for(let [u,v,p,q] of dirs){
            const x=u+p*r,z=v+q*r
            const [xw,zw]=move(WX,WZ,WA,x,z)
            pos(x,mix(-.115,ground(xw,zw)-WY+.021,s(r/1.984)),z,0x7b796f,.637+.373*s(j*.49))
         }
         if(!j)continue
         for(let i=0;i<n;i++){
            const a=idx+i,b=idx+(i+1)%n
            I.push(a-n,a,b,a-n,b,b-n)
         }
      }
      // Uniform vertical returns hide the transition to unpaved lawn.
      for(let [u,v,p,q] of dirs){
         const x=u+p*1.984,z=v+q*1.984
         pos(x,ground(...move(WX,WZ,WA,x,z))-WY-.236,z,rock,.589)
      }
      for(let i=0;i<n;i++){
         const y=P.length/3-n,a=y+i,b=y+(i+1)%n
         I.push(a-n,a,b,a-n,b,b-n)
      }
      geo(P,I,near?equinox():ashlar||pale,UV,C)
   }
   function benchArm(h){
      const n=near?15:6,P=[],I=[],color=[]
      function point(x,y,z,c,v){
         const t=tint(c)
         P.push(x,y,z);color.push(t[0]*v,t[1]*v,t[2]*v)
      }
      // Rounded inner quarter-round profile, square at the outside.
      const ctr=3.786,r=.576
      const arc=[[3.211,.016],[4.147,.016],[4.147,1.095]]
      for(let i=0;i<=n;i++){
         const a=i*HALF/n
         arc.push([ctr-r*sin(a),.519+r*cos(a)])
      }
      for(let i=0;i<arc.length;i++){
         const [x,y]=arc[i],[u,v]=arc[(i+1)%arc.length],z=P.length/3
         point(x*h,y,-.794,marble,.919)
         point(u*h,v,-.794,marble,.936)
         point(u*h,v,.036,marble,1)
         point(x*h,y,.036,marble,1)
         I.push(z,z+1,z+2,z,z+2,z+3)
      }
      for(let l of [-.794,.036]){
         const a=P.length/3
         point(3.715*h,.524,l,pale,1)
         for(let [x,y] of arc)point(x*h,y,l,marble,.956)
         for(let j=0;j<arc.length;j++)I.push(a,a+j+1,a+(j+1)%arc.length+1)
      }
      geo(P,I,ashlar||pale,null,color)
      if(!near)return
      // Rosettes are carved in the granite at each stop.
      const f=seal.foundry(k,full?2:1)
      f.group(3.715*h,.531,-.798,pi,0,0,()=>{
         const {tube,hoop,oval}=f
         hoop(0,0,.011,.146,.146,.023,rock,21)
         hoop(0,0,.023,.091,.091,.013,upper,21)
         for(let j=0;j<12;j++){
            const a=j*TAU/12
            oval(.127*sin(a),.127*cos(a),.037,.025,.066,.029,j%3?pale:marble,.014,.016,.394-a,7)
         }
         oval(0,0,.021,.059,.059,.024,upper)
         hoop(0,0,.042,.033,.033,.014,pale,14)
      })
      f.emit(ashlar)
   }
   function exedra(){
      if(far){
         ring(0,0,[[3.213,.016],[3.213,.463],[3.748,.463],[3.748,1.095],[4.146,1.095],[4.146,.016]],13,pale,null,-HALF,HALF)
         return
      }
      const n=near?59:30
      // Coved underseat, a projecting drip and a slightly tilted back.
      ring(0,0,[[3.681,.003,.476],[3.461,.008,.72],[3.439,.052,.78],[3.439,.233,.597],
        [3.402,.31,.551],[3.324,.362,.716],[3.245,.373,.86],[3.211,.39,1],[3.213,.446,1.229],
        [3.234,.469,1.124],[3.737,.469,.916],[3.762,.536,.72],[3.811,1.066,1],
        [3.825,1.096,1.106],[4.118,1.096,1.047],[4.149,1.076,.987],[4.151,.037,.729],
        [4.12,.002,.561]],n,ashlar,marble,-HALF,HALF)
      for(let h of S)benchArm(h)
      if(!near)return
      const P=[],I=[],uv=[]
      for(let j=0;j<=n;j++){
         const a=pi*j/n-HALF,u=P.length/3,x=sin(a),z=cos(a)
         P.push(x*3.753,.531,z*3.753,x*3.802,1.062,z*3.802)
         uv.push(.997-.994*j/n,1-157/512,.997-.994*j/n,1-2/512)
         if(j)I.push(u-2,u-1,u,u,u-1,u+1)
      }
      geo(P,I,ink,uv)
      for(let j=0;j<=9;j++){
         const t=j*pi/9-HALF
         G(0,0,0,t,()=>{
            B(0,.466,3.471,.011,.012,.501,0x756c58,ashlar)
            B(0,1.095,3.971,.009,.007,.277,0x655f52,ashlar)
            B(0,.798,3.771,.009,.523,.018,0x8a8070,ashlar,0,.092)
         })
      }
   }
   function sundial(){
      if(far)return
      B(0,1.176,3.947,.819,.171,.416,pale,ashlar)
      B(0,1.322,3.966,.784,.114,.392,marble,ashlar)
      if(!near)return
      G(0,0,3.727,pi,()=>{
         panel(0,.123,.389,1.108,etched(517,362,1316,509))
      })
      const f=seal.foundry(k,full?2:1,true)
      f.group(0,1.382,3.958,pi,0,0,()=>{
         const {tube,rod,oval,hoop}=f
         tube([[0,0,0,.237,.121],[0,.016,0,.222,.114],[0,.034,0,.176,.103]],honey,14)
         tube([[0,.031,0,.087,.06],[0,.071,.002,.079,.059],[-.027,.166,.004,.043,.051],
            [0,.219,.011,.027,.032],[.016,.268,.014,.037,.021],[.021,.288,.014,.017]],honey,9)
         oval(.024,.307,.017,.021,.024,.021,lip)
         for(let h of S){
            tube([[.017+h*.028,.25,.007,.017],[.02+h*.069,.298,.026,.012],[h*.084,.363,.018,.009]],lip,6)
            tube([[h*.226,.274,0,.012],[h*.201,.176,0,.01],[h*.162,.143,.014,.012],[h*.064,.089,.007,.023]],gold,6)
         }
         hoop(0,.226,0,.255,.255,.009,honey,29,1.024,0,0)
         for(let i=0;i<12;i++){
            const t=TAU*i/12
            rod([.254*sin(t),.226+.133*cos(t),.219*cos(t)],[.224*sin(t),.226+.117*cos(t),.192*cos(t)],.004,lip)
         }
      })
      f.emit(metalwork)
   }
   // Low scaffold limbs grow sideways from the central crown. Buds and
   // serrated sprays use a locally painted two-sided alpha atlas.
   let shoot,bole
   function cherryMaterials(){
      if(!near)return
      if(!cache.shoots){
         let painter
         const map=k.tex(512,256,g=>{painter=g})
         const r=k.rng(261763)
         function branch(x,y,a,l,w,c){
            const X=x+l*sin(a),Y=y-l*cos(a)
            painter.lineCap='round';painter.lineWidth=w;painter.strokeStyle=c
            painter.beginPath();painter.moveTo(x,y);painter.lineTo(X,Y);painter.stroke()
            return [X,Y]
         }
         function leaf(x,y,a,q,lit,big){
            const g=painter
            g.save();g.translate(x,y);g.rotate(a)
            const z=big?.35:.29,m=round(66+lit*77+r()*19),u=round(83+lit*95+r()*17),v=round(38+lit*33+r()*25)
            g.beginPath();g.moveTo(0,0)
            for(let j=1;j<12;j++)g.lineTo(q*z*pow(sin(j*pi/12),.809)*(j%2?1.047:.923),-q*j/12)
            g.lineTo(0,-q)
            for(let j=11;j>0;j--)g.lineTo(-q*z*pow(sin(j*pi/12),.741)*(j%2?1.057:.91),-q*j/12)
            g.closePath()
            g.fillStyle='rgb('+m+','+u+','+v+')';g.fill()
            g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(1,-q*.644,0,-q)
            g.lineWidth=.67;g.strokeStyle='#f4df8587';g.stroke()
            g.restore()
         }
         for(let t=0;t<2;t++){
            const x=128+256*t,y=250
            phase(function stemLine(){
               branch(x,y,t?.058:-.063,211,3.25,'#594424')
            })
            for(let i=0;i<9;i++)phase(function spray(){
               const h=(i+1)/10,to=t?.058:-.063,dir=i%2?-1:1,l=(1-h*.378)*(75+r()*36),a=dir*(1.09-.454*h)+to
               const u=x+204*h*sin(to),v=y-204*h*cos(to)
               const [X,Y]=branch(u,v,a,l,1.83,'#696036')
               for(let j=0;j<5;j++){
                  const b=(j+1)/5,angle=a+(j%2?-1:1)*(.861+.287*r()),length=(.77+.47*r())*25
                  const s=mix(u,X,b),w=mix(v,Y,b)
                  const [p,q]=branch(s,w,angle,length,.83,'#856b36')
                  for(let i=0;i<5;i++){
                     const f=.18+r()*.91
                     leaf(mix(s,p,f),mix(w,q,f),angle+(r()-.5)*2.561,11+18*r(),.098+.31*h+.29*f+r()*.359,r()<.71)
                  }
               }
               for(let j=0;j<6;j++)leaf(X,Y,a+r()*2-1,14+21*r(),.411+.337*h+.21*r(),true)
               if(i===8)for(let j=0;j<9;j++)leaf(u,v-25,2*r()-1,16+r()*23,.682+.26*r(),true)
            })
         }
         phase(function prepareSprigs(){
            map.needsUpdate=true
            const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.341,alphaToCoverage:!k.eco})
            m.customProgramCacheKey=()=>'pilgrim-yoshino-2'
            m.onBeforeCompile=shader=>{
               shader.vertexShader='uniform float cherryTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
                  #include <begin_vertex>
                  float wind=sin(cherryTime*1.74+position.z*.83+position.x*.59);
                  transformed.x+=wind*uv.y*uv.y*.022;
                  transformed.y+=sin(cherryTime*1.49+position.z*1.271)*uv.y*.017;
               `)
               shader.uniforms.cherryTime=k.time
               window.CityCrownLayout?.season?.springDress(k,shader,'vMapUv*vec2(2.,1.)','2.')
               shader.uniforms.shootSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
               shader.fragmentShader='uniform vec3 shootSky;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
                  outgoingLight+=diffuseColor.rgb*vec3(.132,.196,.106)*(.24+abs(normal.y))*shootSky;
                  #include <opaque_fragment>
               `)
            }
            shoot=cache.shoots=m
         })
      }else shoot=cache.shoots
      if(!cache.bole){
         const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
         const scan=k.world?.motion?.t?.bark
         if(scan){
            m.defines={...m.defines,USE_UV:''}
            m.customProgramCacheKey=()=>'summer-yoshino-bark-1'
            m.onBeforeCompile=q=>{
               q.uniforms.grain={value:scan.map};q.uniforms.ready=scan.ready
               q.vertexShader='varying vec2 vGrain;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGrain=uv;')
               q.fragmentShader='uniform sampler2D grain; uniform bool ready; varying vec2 vGrain;\n'+q.fragmentShader.replace('#include <color_fragment>',`
                  #include <color_fragment>
                  vec2 uv=vGrain+vec2(.01*cos(vGrain.y*4.7),.018*sin(vGrain.x*6.28));
                  vec2 dx=dFdx(uv)*.46875,dy=dFdy(uv)*.46875;
                  vec3 scan=textureGrad(grain,vec2(.015625,.515625)+.46875*fract(uv),dx,dy).rgb;
                  // Horizontal lenticels and warm fissures on the cherry limbs.
                  float stripe=smoothstep(.923,.999,sin(uv.y*136.+.495*scan.b+sin(uv.x*4.2)));
                  float close=1.-smoothstep(.000037,.000127,dot(dy,dy));
                  if(ready)diffuseColor.rgb*=clamp(.29+6.*scan.g*scan.r,.358,1.959);
                  diffuseColor.rgb+=stripe*close*smoothstep(.39,.61,scan.r)*vec3(.087,.056,.043);
               `)
            }
         }
         cache.bole=m
      }
      bole=cache.bole
   }
   function limbBatch(indices){
      const P=[],I=[],C=[],UV=[],a=[],b=[],c=[],uv=[]
      const up=new T.Vector3(0,1,0),axis=new T.Vector3(),tangent=new T.Vector3(),side=new T.Vector3(),point=new T.Vector3()
      function wood(path,N,col,phase=0){
         let v=phase
         for(let j=0;j<path.length;j++){
            const L=path[max(0,j-1)],R=path[min(j+1,path.length-1)],q=path[j],r=q[3]
            tangent.set(R[0]-L[0],R[1]-L[1],R[2]-L[2]).normalize()
            if(!j)axis.set(abs(tangent.x)<.698?1:0,0,abs(tangent.x)<.698?0:1)
            side.crossVectors(tangent,axis).normalize()
            axis.crossVectors(side,tangent).normalize()
            v+=hypot(q[0]-L[0],q[1]-L[1],q[2]-L[2])*.851
            for(let i=0;i<=N;i++){
               const t=i*TAU/N,id=P.length/3
               const rad=r*(1+.087*sin(t*3+j*.882)+.071*cos(t*6-j*.458))
               point.set(q[0],q[1],q[2]).addScaledVector(axis,rad*cos(t)).addScaledVector(side,rad*sin(t))
               P.push(point.x,point.y,point.z);UV.push(i/N,v)
               const light=(.897+.088*sin(t*4+j)+.057*cos(4*t-.271*j))*(j===0?.726:1)
               for(let val of tint(col))C.push(val*light)
               if(i&&j)I.push(id-N-2,id-N-1,id,id-N-2,id,id-1)
            }
         }
      }
      for(let index of indices){
         const [X,Z,H,W,G]=orchard[index],r=k.rng(index*8421+13114)
         const Y=ground(X,Z)-.173
         const c0=index%2?0x645546:0x685e55
         const p=(angle,length,y,r,lean=0)=>[X+sin(angle)*length+cos(angle)*lean,Y+y,Z+cos(angle)*length-sin(angle)*lean,r]
         const q=(p,t,u,y,r)=>[p[0]+sin(t)*u,p[1]+y,p[2]+cos(t)*u,r]
         const bearing=1.933*index
         // Roots taper into grade on all three DEM triangle directions.
         wood([p(0,0,-.142,G*.979),p(bearing,.018,.063,G*.801),p(bearing,.027,.281,G*.586),
            p(bearing,.062,.63,G*.546),p(bearing,.091,.896,G*.434),p(bearing,.109,1.24,G*.311),
            p(bearing,.062,1.54,G*.188)],full?10:7,c0)
         for(let j=0;j<(full?6:4);j++){
            const t=j*2.382+bearing,L=.551+r()*.792
            const u=p(t,L*.458,0,G*.161),v=p(t-.071,L,0,.034)
            u[1]=ground(u[0],u[2])-.196;v[1]=ground(v[0],v[2])-.229
            wood([p(t,G*.139,.368,G*.289),p(t+.12,G*.383,.151,G*.316),u,v],full?6:4,c0)
         }
         for(let j=0;j<(full?3:2);j++){
            const t=j*2.31+bearing+.532*r(),L=(.549+.308*r())*W
            const y=H*(.30+.141*r())+.561,gauge=G*(.249+.101*r())
            const U=p(t,.077,.73+r()*.586,gauge),f=p(t+.07,L*.113,(U[1]-Y)*.577+y*.422,gauge*.903,-.123)
            const h=p(t-.022,L*.312,y*.809,gauge*.715,.143),m=p(t-.072,L*.497,y*.882,gauge*.59,-.037)
            const z=p(t,L*.781,y*.902,gauge*.422,.147),end=p(t+.084,L,y,.018,.033)
            // Avoid low crossings as a wide limb reaches uphill.
            for(let q of [h,m,z,end])q[1]=max(q[1],ground(q[0],q[2])+2.193)
            wood([U,f,h,m,z,end],full?7:5,c0,j*.511)
            for(let i=0;i<(full?3:2);i++){
               const p=[h,m,end][i],v=i%2?-1:1,n=t+v*(.586+r()*.374)
               const w=q(p,n,.379+r()*.443,.251+r()*.37,.027)
               const tip=q(w,n+v*.269,.414+r()*.618,.057+.587*r(),.008)
               tip[1]=max(tip[1],ground(tip[0],tip[2])+2.38)
               wood([p.slice(0,3).concat(min(.05,p[3]*.779)),w,tip],full?5:4,0x635851,j*.344)
               for(let u of [w,tip]){
                  for(let l=0;l<(full?5:3);l++){
                     const d=n+(l-2)*1.129+.216*r(),lift=(l===4?.98:r()*.677-.267)
                     const length=.68+r()*.757,width=length*(.431+r()*.179)
                     const X=sin(d),Z=cos(d),turn=(r()-.5)*.89,sideX=Z*cos(turn),sideY=sin(turn),sideZ=-X*cos(turn)
                     const dx=X*length,dz=Z*length,j0=a.length/3,sprig=(l+j+i)%2*.5
                     const light=.715+.425*r()
                     const h0=ground(u[0],u[2])+2.13
                     // Twin hinged halves share a bowed midrib.
                     for(let v of [0,.51,1])for(let p of S){
                        const t=width*p
                        a.push(u[0]+dx*v+sideX*t,max(u[1]+length*lift*v+sideY*t+.139*sin(v*pi),h0),u[2]+dz*v+sideZ*t)
                        const g=(.878+v*.232)*light
                        c.push(.714*g,.83*g,.673*g)
                        uv.push(sprig+(p<0?.004:.496),v)
                     }
                     for(let e of [j0,j0+2])b.push(e,e+1,e+3,e,e+3,e+2)
                  }
               }
            }
         }
      }
      geo(P,I,bole,UV,C)
      geo(a,b,shoot,uv,c)
   }
   function trees(){
      if(near)for(let j=0;j<orchard.length;j+=2)phase(function lowLimbs(){
         limbBatch([j,j+1])
      })
      const t=k.world?.motion?.t
      const name='Pilgrim Hill · Yoshino cherry'
      const rows=orchard.map(([x,z,h,r,d],i)=>[x,ground(x,z)-.173,z,h,r,d,6,i*2.497,2,2])
      const air=t?.elevated?.(rows,{name,shadow:!!lod||!!k.eco})
      t?.planted?.(rows,{name,far:!!lod,air:!!air})
   }
   function garden(){
      if(!nursery)return
      const r=k.rng(693773)
      // Evergreen enclosure opens to the northwest. Preserve the accessible
      // apron and a low view over the back from the seated position.
      for(let j=0;j<=17;j++){
         const a=(j/17-.5)*3.276,v=5.243+r()*.624
         const [x,z]=move(WX,WZ,WA,sin(a)*v,cos(a)*v)
         const h=grade(x,z)??ground(x,z)-.173
         nursery.add('laurel',x,h-.08,z,1.756+r()*.751,1.579+r()*.824,j%3?0x8da568:0xb2b670)
         const [u,t]=move(WX,WZ,WA,sin(a)*(v+.943),cos(a)*(v+.943))
         const y=grade(u,t)??ground(u,t)-.173
         nursery.add(j%4?'laurel':'grass',u,y-.073,t,1.962+r()*.837,1.739+r()*.996,j%2?0x97b473:0x9caa75)
      }
      for(let h of S)for(let i=0;i<5;i++){
         const [x,z]=move(WX,WZ,WA,h*(4.619+r()*.511),-1.187+i*.349)
         nursery.add('grass',x,grade(x,z)-.046,z,.732+r()*.28,.339+r()*.413,0xc3bb83)
      }
   }
   phase(palette);phase(textAtlas);phase(cherryMaterials)
   G(OX,0,OZ,A,()=>{
      G(PX,base,PZ,PA,bronze)
      G(WX,WY,WZ,WA,()=>{phase(landing);phase(exedra);phase(sundial)})
      phase(trees);phase(garden)
      if(nursery)phase(function hillside(){nursery.flush()})
   })
 }
 ;(window.Landmarks||={}).pilgrimHill={label:'Pilgrim Hill and Waldo Hutchins Bench',
   lon:-73.96790029833208,lat:40.77330493942924,north:29,absoluteY:true,
   w:189,depth:96,h:31,bins:[],nearRange:103,midRange:249,
   phased:true,phaseMid:true,phaseFar:true,init,build,walk,block,relief,
   seats,maskTree,maskFurniture,groundDelta,lawn,
   park:{turf:[-756,-6312,-559,-6206],local:park,grass}}
})()
