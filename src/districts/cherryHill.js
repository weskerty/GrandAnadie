'use strict'
// Cherry Hill carriage drive and Wagner Cove. Coordinates in the 29 degree
// park grid, heights in metres NAVD88. See research/cherryHill.md.
;(()=>{
 const {PI:pi,sin,cos,abs,hypot,floor,ceil,round,max,min,sqrt,atan2,pow}=Math
 const TAU=pi*2,HALF=pi/2,S=[-1,1],clamp=(v,l=0,r=1)=>max(l,min(r,v))
 const mix=(x,z,t)=>x+(z-x)*t,s=t=>(t=clamp(t),t*t*(3-2*t))
 const OX=-496.38786226276,OZ=-5127.84378782775,A=.06274657313916,C=cos(A),D=sin(A)
 const X0=-530,Z0=-1081,world=(x,z)=>[OX+C*x+D*z,OZ+C*z-D*x]
 const park=(u,v)=>[C*(u-OX)-D*(v-OZ),D*(u-OX)+C*(v-OZ)]
 const axis=(x,z,a)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
 const move=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
 const white=0xe0dace,coal=0x353635,smoke=0x565752,grey=0x97968a,stone=0xb7ad98
 const coping=0xc5bca7,pine=0x795137,cedar=0x8b7d62,reed=0xb49f79,dry=0x524b3d
 const brass=0xb79652,quartz=0xdaccaf,iron=0x42433f,steel=0x84898a,chrome=0xd0d5d1
 const navy=0x245081,chestnut=0x803629,burgundy=0xa04e3e,clay=0x975040,terra=0xa45847
 const turf=0x6e824a,leaf=0x42573a,bark=0x65523e

 const CX=-512.34,CZ=-1079.38,AX=-1075.402580818,AZ=-6172.97316532
 const DX=-564.56,DZ=-1063.69,DA=-.17
 const roadY=21.755,flagY=21.949,basin=flagY+.614,dockY=17.186
 const radial=(x,z)=>hypot(x-CX,z-CZ)
 const cove=(x,z)=>axis(x-DX,z-DZ,-DA)
 let height
 const ground=(x,z)=>height(OX+C*x+D*z,OZ+C*z-D*x)
 function relief(field){
    // Level carriage ground at the top of the hill. Shape a local wedge
    // towards the cove, leaving every shoreline and lake vertex intact.
    const delta=new Float32Array(49*49)
    for(let j=1;j<48;j++)for(let i=1;i<48;i++){
       const x=-1120+i*2,z=-6224+j*2,d=hypot(x-AX,z-AZ)
       if(d>=45.286&&(z< -6159||x<=-1117))continue
       const t=clamp((d-26.696)/18.59)
       const w=(1-mix(t,s(t),.27))*s(min(i,j,48-i,48-j)*.417)
       const ref=21.688+.154*s((d-9.98)/4.1)+.009*s((d-14.08)/11.313)
       const [u,v]=park(x,z)
       const margin=clamp((v+1067)/29)
       const hill=s((d-26.537)/3.919)*s((v+1084)/11)*(1-mix(margin,s(margin),.2))*s((u+553.18)/9)*(1-s((u+534)/13))
       const natural=field(x,z)
       let target=mix(mix(natural,ref,w),22.081-.011*(u+544),hill)
       // The first flight occupies a narrow slot down towards the landing.
       // Preserve the returning tread in the cross direction as well.
       const stair=clamp((-u+RX+1.119)/(RX-LX+1.91))
       const turn=clamp((-v+RZ+.819)/4.174)
       const cap=21.497-2.475*stair-1.823*turn
       const cut=s(min(6.77-abs(v-RZ+1.82),6.316-abs(u-LX-1.87))*.5)
       target=mix(target,min(target,cap),cut)
       const blend=s((z+6162)/7)
       delta[j*49+i]=(target-natural)*mix(1,s((u+553.18)/8.283),blend)
    }
    // Relax the transition into the western and southern walks without
    // eroding the cove stair cut or touching any water sample.
    const prior=delta.slice()
    for(let pass=0;pass<3;pass++){
       prior.set(delta)
       for(let j=1;j<48;j++)for(let i=1;i<48;i++){
          const p=j*49+i,x=-1120+i*2,z=-6224+j*2
          if(!prior[p]||hypot(x-AX,z-AZ)<26.3)continue
          if(z> -6178&&z< -6150&&x< -1098)continue
          delta[p]=.287*prior[p]+.17825*(prior[p-1]+prior[p+1]+prior[p-49]+prior[p+49])
       }
    }
    return (x,z,y)=>{
       const u=(x+1120)*.5,v=(z+6224)*.5,i=floor(u),j=floor(v)
       const p=i+j*49,s=u-i,t=v-j,d=delta
       return y+(s+t<=1?d[p]*(1-s-t)+d[p+1]*s+d[p+49]*t:
          d[p+50]*(s+t-1)+d[p+49]*(1-s)+d[p+1]*(1-t))
    }
 }
 const RX=-546.77,RZ=-1067.70,LX=-553.293,LZ=-1073.247
 const lane=1.021,upperT=21.989,midT=upperT-14*.162,lowT=midT-10*.172
 const bend=[
    [LX-lane,LZ,lowT],[-556.313,LZ,17.984],[-558.242,-1072.79,17.836],
    [-560.273,-1072.459,17.722],[-561.827,-1072.13,17.664],
    [-562.784,-1071.435,17.619],[-563.244,-1070.531,17.576],
    [-563.615,-1069.187,17.503],[-563.966,-1067.32,17.394],
    [...move(DX,DZ,DA,0,-2.663),17.328],[...move(DX,DZ,DA,0,-1.687),dockY-.019]
 ]
 // Terraces are open northwest and have two planted margins.
 const taxi=[
    [-528.563,-1094.687,-.713,0x6297a2],
    [-524.938,-1097.831,-1.007,0x1f2727],
    [-519.331,-1100.716,-1.263,0xa42925]
 ]
 const lampAngles=[.926,2.728,4.263]
 // Two split-log benches open toward the centre of the deck. The east
 // bench is free for the player, with a low view out through the end bay.
 const seats=[]
 for(const side of S)for(const drift of [-.472,.472]){
    const [x,z]=move(DX,DZ,DA,side*1.303,drift)
    seats.push([x-X0,z-Z0,dockY,DA-HALF*side,.502])
 }
 const [gx,gz]=move(DX,DZ,DA,.318,.472)
 window.WagnerSeat={seat:{site:'cherryHill',name:'Wagner Cove · Boat landing',
    x:seats[3][0],z:seats[3][1],eye:dockY+1.265,yaw:-2.604-DA,pitch:-.086,fov:67,
    gate:[gx-X0,gz-Z0,dockY]}}
 // A few World’s Fair benches face the fountain inside the salvaged
 // granite curb. Keep both drive openings and the stair approach free.
 const benchR=23.204,overlook=.161
 const rests=[overlook,.286,1.193,2.934,4.445,5.363].map(a=>({
    a,x:benchR*sin(a),z:benchR*cos(a),s:sin(a),c:cos(a)
 }))
 const benchY=roadY+.014-.012*(benchR-19.624)/(23.481-19.624)
 // Use the existing district chair binding for the carriage overlook.
 // Only the dock has a second, independent chair at Wagner Cove.
 const gateR=benchR-1.11
 window.CherryHill={seat:{site:'cherryHill',name:'Cherry Hill · Carriage overlook',
    x:CX-X0+rests[0].x,z:CZ-Z0+rests[0].z,eye:benchY+1.239,
    yaw:-overlook,pitch:.054,fov:51,
    gate:[CX-X0+gateR*rests[0].s,CZ-Z0+gateR*rests[0].c,hill(CX,CZ+gateR)]}}
 function init(k){height=k.height}
 const stair0=(x)=>upperT-clamp(ceil((RX-x)/.393),0,14)*.162
 const stair1=(z)=>midT-clamp(ceil((RZ-lane-z)/.368),0,10)*.172
 function trail(x,z,r=2.246){
    const [u,v]=cove(x,z)
    if(abs(u)<1.692&&v>=-1.706&&v<1.591)return dockY
    if(z>=RZ-lane&&z<=RZ+lane&&x>=LX-lane&&x<=-539.742){
       if(x> -542.842)return mix(upperT,ground(x,z)+.053,s((x+542.842)/3.1))
       return stair0(x)
    }
    if(x>=LX-lane&&x<=LX+lane&&z> LZ-lane&&z<RZ+lane)return stair1(z)
    let best=Infinity,y
    for(let i=1;i<bend.length;i++){
       const [a,b,h]=bend[i-1],[c,d,j]=bend[i]
       const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
       const w=(x-a-t*u)**2+(z-b-t*v)**2
       if(w<r*r&&w<best){best=w;y=mix(h,j,t)}
    }
    if(best>1.048&&best<5.046&&y!==undefined){
       const d=sqrt(best)
       return d<1.181?y-(d-1.023)*.475:mix(y-.075,ground(x,z)-.201,(d-1.181)/1.111)
    }
    return y
 }
 // Both active lanes approach at an angle. Taper only these openings
 // down to within 4 mm of the street without burying its painted lines.
 function approach(x,z){
    const w=min(abs(x-CX+9.08),abs(x-CX-16.617))
    return ground(x,z)-.11-(z>CZ+12?.031*s((5.3-w)/2.7):0)
 }
 function hill(x,z){
    const r=radial(x,z)
    if(r<=8.144)return flagY-.046*s((r-3.216)/4.928)
    if(r<23.481)return roadY+.014*s((r-8.144)/4.482)-.012*s((r-19.624)/3.857)
    if(r<24.46)return mix(roadY+.002,approach(x,z),(r-23.481)/.979)
 }
 function walk(u,v,h){
    const x=u+X0,z=v+Z0
    if(x< -539&&x> -568&&z> -1076&&z< -1060)return trail(x,z)
    return hill(x,z)
 }
 function hostedCarriage(x,z){
    const cab=window.CherryCarriage
    return cab?.parked&&cab.parked(...world(x,z))
 }
 function block(u,v,h){
    const x=u+X0,z=v+Z0
    const radius=radial(x,z)
    if(radius<3.166)return true
    if(abs(radius-benchR)<.462)for(const seat of rests){
       const u=x-CX-seat.x,v=z-CZ-seat.z
       // The long axis is tangent to the curb. Only block the actual
       // slats, iron armrests and foot positions, never the walk behind.
       if(abs(u*seat.c-v*seat.s)>.929)continue
       const d=u*seat.s+v*seat.c
       if(d>-.286&&d<.342)return true
    }
    if(radius>12&&radius<17.2&&z<CZ&&x<CX&&hostedCarriage(x,z))return true
    if(radius>19.1&&radius<24.216)for(let [u,v,angle]of taxi){
       const [p,q]=axis(x-u,z-v,-angle)
       if(abs(p)<(q<.111?.791:.383)&&q>=-1.212&&q<=1.471)return true
    }
    if(abs(radius-25.248)<.346)for(let a of lampAngles){
       if(hypot(x-CX-25.248*sin(a),z-CZ-25.248*cos(a))<.343)return true
    }
    const [a,b]=cove(x,z)
    if(hypot(a+2.73,b+3.64)<.521)return true
    if(abs(a)<1.891&&abs(b)<1.836){
       if(abs(a)>1.07&&abs(b)<1.286)return true
       if(abs(a)>1.469&&b<-.93)return true
    }
    if(x< -541.761&&x>=LX-lane-.12&&z<RZ+lane+.12&&z>LZ-lane-.12){
       if(z>RZ-lane+.177)return z>RZ+lane-.193||x<LX-lane+.192
       if(z>RZ-lane-.178&&x>LX+lane-.178)return true
       if(z<RZ-lane-.178&&z>LZ-lane-.131){
          if(x<LX-lane+.176&&z>LZ+lane-.149&&x>LX-lane-.146)return true
          if(abs(x-LX-lane)<.181)return true
       }
    }
    return false
 }
 function grass(x,z){
    if(radial(x,z)<24.484)return false
    return !(x< -539&&x> -569&&z< -1059&&z> -1078&&trail(x,z,1.618)!=null)
 }
 function maskTree(x,z){
    const [a,b]=park(x,z)
    return radial(a,b)<24.96||!grass(a,b)
 }
 function landingClearance(x,z,r=0){
    if(x< -1144-r||x> -1098+r||z> -6142+r||z< -6176-r)return false
    const [a,b]=park(x,z)
    if(a< -570-r||a> -540+r||b> -1060+r||b< -1078-r)return false
    return hypot(a-DX,b-DZ)<4.965+r||trail(a,b,1.61+r)!=null||
       a> -555.41-r&&abs(b-RZ+1.979)<4.269+r
 }
 function maskFurniture(x,z){
    if(x< -1143||x> -1031||z< -6217||z> -6116)return false
    return !grass(...park(x,z))
 }
 function groundDelta(){return 0}
 function build(k,b,lod=0){
   const {T,box,rod,group:G}=k,near=!lod,far=lod===2,full=near&&!k.eco
   const phase=k.phases||(fn=>fn()),cache=k.shared.cherryHill||={}
   // One shared nursery gives leaves a single culling controller across
   // the terrace and shaded landing. add() captures the active frame.
   const nursery=near?window.CityBotanical?.(k,{name:'Cherry Hill',seed:1233,fine:false}):null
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
   const lumber=new T.BoxGeometry()
   function token(g,x,y,z,w,h,d,col,m,ry=0,rx=0,rz=0){
      if(g===unit&&m&&m===cache.timber){
         // The boards are cut along different axes. Use metres across
         // and along each one rather than repeating a square UV stamp.
         g=lumber
         const {position:p,uv}=g.attributes
         const slide=.118*sin(2.066*x+7.71*z+3.813*y)
         for(let i=0;i<p.count;i++){
            const X=w*p.getX(i),Y=h*p.getY(i),Z=d*p.getZ(i)
            uv.setXY(i,(w>d?Z:X)+Y+slide,(w>d?X:Z)+.71*Y+5*slide)
         }
      }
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
   function ring(x,z,rows,n,m,col,a=0,b=TAU,inside=false){
      const P=[],I=[],C=[],UV=[],count=rows.length,use=m?.vertexColors&&col
      for(let i=0;i<=n;i++){
         const t=mix(a,b,i/n)
         for(let j=0;j<count;j++){
            const [r,y,l=1]=rows[j],u=P.length/3
            P.push(x+r*sin(t),y,z+r*cos(t))
            UV.push(t*rows[0][0],y)
            if(use){const f=tint(col);C.push(f[0]*l,f[1]*l,f[2]*l)}
            if(i&&j){
               // Rising profiles face outward. Curb courses begin on
               // the approach side and roll back away from the circle.
               if(inside)I.push(u-1,u-1-count,u,u-1-count,u-count,u)
               else I.push(u-1,u,u-1-count,u-1-count,u,u-count)
            }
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

   const seal=window.CityParkCast
   let ashlar,grain,ironCast,bronze
   const metalGold=0xb7974f,cast=0x383a33,basalt=0x73716d,blue=0x69757b,quarry=0x958c7a
   function surface(){
      if(far)return
      const job=seal.palette(k)
      phase(function minerals(){
         const step=job.next()
         if(!step.done){phase(minerals);return}
         ashlar=step.value.stone;ironCast=step.value.iron
         grain=step.value.sand;bronze=step.value.bronze
      })
   }
   function pavement(){
      if(far)return 0xa29583
      if(cache.pavement)return cache.pavement
      const m=ashlar.clone()
      m.defines={...ashlar.defines,USE_UV:''}
      m.customProgramCacheKey=()=>'cherryhill-bluestone-3'
      m.onBeforeCompile=q=>{
         ashlar.onBeforeCompile(q)
         q.vertexShader='varying vec2 mt;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mt=uv;')
         q.fragmentShader='varying vec2 mt;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>',`
            #include <roughnessmap_fragment>
            vec2 at=mt;
            float radius=length(at);
            float px=max(.00001,max(length(dFdx(at)),length(dFdy(at))));
            vec4 moss=texture2D(grain,mt*.031),dirt=texture2D(grain,mt*.011);
            vec4 noise=texture2D(grain,at*.591+vec2(.41,.39));
            float angle=atan(at.x,at.y)/6.283185;
            vec4 patches=texture2D(grain,at*.00341),broad=texture2D(grain,mt*.001127+vec2(.193,.514));
            float wear=.41*coarse+.37*(dirt.g-.5)+.219*(moss.g-.5);
            float value=clamp(.873+wear*.24+.352*chip,.516,1.34);
            vec3 pigment=vec3(.529,.46,.362);
            if(radius<8.176){
               // The 2012 restoration replaced the earlier herringbone
               // brick with a bluestone apron around the fountain.
               float count=radius<4.341?16.:radius<6.166?24.:32.;
               float offset=radius<4.341?.071:radius<6.166?.238:.417;
               float ray=angle*count+offset;
               float fan=abs(fract(ray-.5)-.5)*radius*6.283185/count;
               float rings=min(min(abs(radius-4.341),abs(radius-6.166)),abs(radius-7.921));
               // Angular cuts retain a fine line almost to the horizon.
               // The radial ones foreshorten much faster underfoot.
               float breakUp=.007*chip+.011*(noise.z-.51);
               float cut=min(fan,rings)+breakUp;
               float fwFan=fwidth(fan),fwRing=fwidth(radius);
               float fw=max(.0001,fan<rings?fwFan:fwRing);
               float joint=(1.-smoothstep(.001,.013+.49*fw,cut))/(1.+49.*fw);
               float chipper=(1.-smoothstep(.006,.027+.461*fw,cut+.014*(noise.g-.5)))/(1.+14.4*fw);
               float lip=1.-smoothstep(.0,.006+fw*.54,abs(cut-.017));
               vec4 swatch=texture2D(grain,vec2(floor(ray)+.5,count+.5)*.0981);
               float streak=abs(sin(.249*at.x+2.291*at.y+.117*coarse+.478*moss.g));
               float abrasion=.937+.164*(swatch.z-.5)+.075*streak+.212*(noise.b-.5)+.114*(patches.z-.5);
               float toe=1.-smoothstep(2.843,3.136,radius);
               float trail=1.-smoothstep(.011,.258,abs(fract(12.*angle+.5)-.5)+.128*chip);
               float arc=.812*(moss.a-.5)+.476*(dirt.b-.5)+.31*coarse;
               float spray=1.-smoothstep(2.858,max(2.925,3.431+arc+.554*trail),radius);
               float pots=smoothstep(.597,.741,noise.g)*smoothstep(.621,.756,dirt.g);
               pigment=mix(vec3(.162,.204,.218),vec3(.277,.293,.282),swatch.a);
               pigment*=abrasion*(1.-.428*spray+.151*pots-.386*toe+.089*lip);
               pigment=mix(pigment,vec3(.037,.035,.031),clamp(.361*chipper+.692*joint,0.,1.));
               pigment+=vec3(.063,.067,.076)*smoothstep(.718,.915,noise.g)*smoothstep(.506,.72,dirt.r);
               depth+=.0014*abrasion-.0057*joint-.00314*chipper+.0026*pots;
               roughnessFactor=.681-.424*spray;
            }else{
               // Rolled stone dust, granular hoof wear and the narrow
               // cooler bands where the carriage wheels pass.
               float dust=.321*moss.w+.427*dirt.y+.306*patches.r+.173*spot.r;
               vec4 grit=texture2D(grain,mt*1.642);
               float damp=smoothstep(.528,.872,dust+.171*(noise.a-.5)+.197*(broad.r-.451));
               float groove=radius+.157*dirt.r+.089*wear+.419*patches.y+.926*broad.b;
               float rut=abs(fract(groove*.734)-.5);
               float wheel=1.-smoothstep(.027,.126+.278*px,rut);
               float track=wheel*smoothstep(10.,17.13,radius)*smoothstep(.29,.73,patches.g);
               float hollow=1.-smoothstep(8.216,8.944+.731*dirt.r,radius);
               float lee=smoothstep(21.79,24.679,radius+chip*.33)*smoothstep(.311,.873,dirt.g+.27*patches.b);
               float pits=smoothstep(.632,.889,grit.g+.173*(noise.r-.508));
               float pebbles=smoothstep(.711,.896,noise.z+.151*(dirt.w-.389));
               pigment=mix(vec3(.338,.301,.246),vec3(.203,.175,.134),damp);
               pigment*=1.-.103*track-.186*hollow-.254*lee+.257*(noise.b-.5)+.349*(grit.b-.5)+.117*(patches.g-.5);
               pigment*=1.-.39*pits;
               pigment+=vec3(.137,.108,.071)*pebbles;
               depth+=.0047*(grit.b-.5)+.0039*noise.b+.0027*pebbles-.0031*pits;
               roughnessFactor=.914-.091*damp;
            }
            diffuseColor.rgb=pigment*value;
         `)
      }
      return cache.pavement=m
   }
   function circle(){
      const n=far?47:near?151:89,P=[],I=[],UV=[],C=[]
      const radii=[[2.481,flagY],[3.221,flagY],[4.048,flagY-.003],[5.812,flagY-.026],
         [7.84,flagY-.045],[8.111,flagY-.046],[8.144,flagY-.061],[8.145,roadY-.017],[8.147,roadY],
         [10,roadY+.005],[12.5,roadY+.014],[19.624,roadY+.014],[23.481,roadY+.002],[24.46,0],[24.46,-1]]
      const g=pavement()
      // Preserve the profile through the lower-resolution rings too.
      // These five radial cuts meet the two-metre survey grid where
      // its grade changes on the southwestern lane.
      const angles=Array.from({length:n+1},(_,i)=>TAU*i/n)
      for(const x of [-1084,-1082,-1080])angles.push(TAU+Math.asin((x-AX)/24.46)-A)
      for(const z of [-6150,-6152])angles.push(TAU-Math.acos((z-AZ)/24.46)-A)
      angles.sort((a,b)=>a-b)
      for(let j=0;j<angles.length;j++){
         const q=angles[j]
         for(let i=0;i<radii.length;i++){
            const [r,h]=radii[i],x=r*sin(q),z=r*cos(q)
            const y=h>0?h:h===0?approach(CX+x,CZ+z):ground(CX+x,CZ+z)-.214
            const k=P.length/3,a=k-radii.length
            P.push(x,y,z);UV.push(x,z)
            if(!far)C.push(.38,.31,.23)
            if(j&&i)I.push(k-1,a-1,k,k,a-1,a)
         }
      }
      geo(P,I,g,UV,far?null:C)
   }
   const lamp=()=>{
      if(cache.globe)return cache.globe
      const material=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xf0ede5,emissive:0xffe6b9,
         roughness:.267,metalness:.086,emissiveIntensity:.36})
      material.userData.noShadow=true
      material.customProgramCacheKey=()=>'cherry-acorn-glass-1'
      material.onBeforeCompile=s=>{
         // In daylight the opal globes are softly shaded by the cups
         // and catch a narrow band of sky around the outer edge.
         s.vertexShader='varying float cherryGlass;\n'+s.vertexShader.replace('#include <begin_vertex>',
           `#include <begin_vertex>\n cherryGlass=(position.y-${(flagY+3.889).toFixed(3)})*4.27;`)
         s.fragmentShader='varying float cherryGlass;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
           #include <emissivemap_fragment>
           float opal=smoothstep(-.467,.251,cherryGlass);
           float shine=1.-max(0.,dot(normal,normalize(vViewPosition)));
           diffuseColor.rgb*=mix(vec3(.267,.261,.237),vec3(.835,.814,.772),opal);
           totalEmissiveRadiance*=.162+.563*opal+.271*shine*shine;
         `)
      }
      material.onBeforeRender=()=>{material.emissiveIntensity=.39+2.6*(k.night?.value||0)}
      return cache.globe=material
   }
   function trough(){
      const n=far?24:near?96:52,m=far?blue:near?wetStone():ashlar
      const row=p=>p.map(([r,y,v])=>[r,flagY+y,v])
      if(far){
         ring(0,0,row([[2.793,-.12],[2.753,.369],[3.042,.754],[2.614,.755],[2.601,.571]]),n,m)
         return
      }
      // Rolled bluestone rim, convex waist and a dark submerged reveal.
      for(let i=0;i<12;i++){
         const a=TAU*i/12+.00076,b=TAU*(i+1)/12-.00076
         ring(0,0,row([[2.836,-.124,.391],[2.837,.023,.719],[2.845,.082,.888],[2.827,.109,1.2],
            [2.796,.124,.691],[2.784,.154,.788],[2.779,.212,.891],[2.817,.365,.871],
            [2.868,.479,.782],[2.927,.557,.682],[2.972,.584,.741],[2.981,.614,.938],
            [3.014,.643,1.129],[3.034,.684,1.17],[3.031,.721,.926],[3.01,.747,1.214],[2.982,.771,1.158],[2.961,.773,1.179],
            [2.753,.773,1.144],[2.716,.771,1.184],[2.662,.743,.962],[2.617,.691,.735],[2.604,.561,.434],
            [2.585,.317,.284]]),near?10:4,m,i%3?0x999a9b:0x8d9092,a,b)
      }
      ring(0,0,row([[2.775,.046],[2.76,.159],[2.829,.467],[2.919,.71],[2.672,.696],[2.65,.514]]),n,ashlar,coal)
      if(!near)return
      for(let j=0;j<12;j++)G(0,flagY,0,j*TAU/12,()=>{
         B(0,.133,2.813,.085,.169,.083,0x6e6e69,ashlar)
         bar(0,.159,2.779,0,.387,2.838,.033,blue,ashlar)
         bar(0,.375,2.836,0,.643,2.967,.036,blue,ashlar)
         ring(0,0,[[2.981,.611],[3.062,.661],[3.042,.704]],9,ashlar,basalt,-.041,.041)
         // Half-round cast rosette across each joint in the lip.
         token(post,0,.68,3.018,.131,.112,.131,basalt,ashlar,0,HALF)
         token(post,0,.68,3.078,.116,.044,.116,0x444446,ashlar,0,HALF)
         for(let i=0;i<10;i++){
            const a=i*TAU/10
            dot(.071*sin(a),.68+.071*cos(a),3.107,.018,.046,.022,0x838681,ashlar,0,.083,-a)
         }
         dot(0,.68,3.118,.043,.043,.033,0xb4aba1,ashlar)
      })
   }
   const paleGranite=0x97968f
   // Wet granite, small glazed inserts under the bowl and a bright
   // waterline all share the existing city minerals. The horizon glints
   // in a film of water without requesting a second scene render.
   function wetStone(){
      if(cache.patinated)return cache.patinated
      const m=ashlar.clone()
      m.defines={...ashlar.defines}
      m.name='Cherry Hill · polished granite'
      m.customProgramCacheKey=()=>'cherryhill-glaze-3'
      m.onBeforeCompile=q=>{
         ashlar.onBeforeCompile(q)
         q.uniforms.clockWater=k.time
         q.uniforms.stemOrigin={value:new T.Vector3(AX,flagY,AZ)}
         q.fragmentShader='uniform float clockWater;uniform vec3 stemOrigin;\n'+q.fragmentShader
            .replace('#include <roughnessmap_fragment>',`
              #include <roughnessmap_fragment>
              vec3 bowl=vPiece-stemOrigin;
              float lat=bowl.y;
              float lon=(atan(bowl.x,bowl.z)-.06274657)/6.283185;
              float radius=length(bowl.xz);
              float glaze=0.;
              if(radius>2.3){
                // Lime scale on the dark inside of the trough, with
                // splash stains at the foot and runoff from the joints.
                float full=smoothstep(2.644,2.758,radius);
                float salt=1.-smoothstep(.006,.068,abs(lat-.626+.021*chip+.048*coarse));
                float roll=smoothstep(.668,.771,lat);
                float water=1.-smoothstep(.621,.708,lat+.048*coarse+.022*chip);
                float seam=abs(fract(lon*12.+.5)-.5);
                float line=1.-smoothstep(.0001,.0051,seam+.004*chip);
                float runoff=1.-smoothstep(.003,.087,seam+.061*coarse+.038*chip);
                float stain=1.-smoothstep(.013,.241,lat+.13*coarse+.05*chip);
                vec3 cold=vec3(.117,.143,.148)*(.896+.419*coarse+.287*chip);
                vec3 stone=mix(cold,diffuseColor.rgb,full);
                stone=mix(stone,vec3(.407,.431,.453)*(.951+.314*coarse+.214*chip),roll*.787);
                stone*=1.-.312*stain-.356*line-.263*runoff;
                diffuseColor.rgb=stone+vec3(.211,.188,.154)*salt*(1.-full);
                depth+=-.00231*line-.00104*salt;
                glaze=.104+.143*roll+.524*water*(1.-full);
                roughnessFactor=.726-.415*glaze;
              }else{
                float apron=smoothstep(1.963,2.106,lat)*(1.-smoothstep(2.364,2.43,lat));
                float spray=1.-smoothstep(.916,1.477,lat);
                vec4 flow=texture2D(grain,vec2(lon*1.206,lat*.104+clockWater*.043));
                float channel=1.-smoothstep(.022,.306,abs(fract(lon*8.+.5)-.5)+.053*chip);
                glaze=clamp(.683*spray+.527*apron+.22*channel+.355*flow.a+.167*coarse,0.,1.);
                float band=1.-smoothstep(.039,.052,abs(lat-1.999));
                vec2 tessera=vec2(fract(lon*28.)-.5,(lat-1.999)*9.04);
                float mark=1.-smoothstep(.207,.311,abs(tessera.x)+abs(tessera.y));
                float leaf=1.-smoothstep(.321,.421,max(abs(tessera.x),abs(tessera.y)));
                float stud=1.-smoothstep(.046,.117,length(tessera));
                vec3 enamel=mix(vec3(.046,.029,.019),vec3(.553,.279,.071),leaf*(1.-.693*mark+.494*stud));
                diffuseColor.rgb=mix(diffuseColor.rgb,enamel,band);
                diffuseColor.rgb*=mix(vec3(1.),vec3(.553,.741,.678),apron);
                diffuseColor.rgb*=mix(vec3(.762,.682,.592),vec3(1.247,1.181,.976),smoothstep(.59,.914,lat));
                diffuseColor.rgb*=1.-.168*channel*apron;
                depth+=.00072*flow.b*glaze-.00274*band*(1.-leaf);
                roughnessFactor=mix(.54,.167,max(.886*band,glaze));
              }
            `)
            .replace('#include <opaque_fragment>',`
               vec3 eye=normalize(vViewPosition);
               vec3 ref=(vec4(reflect(-eye,normal),0.)*viewMatrix).xyz;
               float sky=smoothstep(.168,.348,ref.y+.051*sin(ref.x*12.)+.1*cos(20.*ref.z));
               float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
               outgoingLight+=mix(vec3(.063,.034,.012),vec3(.236,.252,.277),sky)*glaze*(.109+.472*rim);
               outgoingLight+=vec3(.093,.071,.047)*smoothstep(.535,.887,spot.z)*glaze;
               #include <opaque_fragment>
            `)
      }
      return cache.patinated=m
   }
   // Two public views constrain the bowl diameter relative to the
   // 6.07 m trough. Taper only the raised dome and its mouldings.
   const dome=(r,h)=>r*(1.-.164*s((h-1.241)/.538)*(1.-s((h-2.151)/.313)))
   const head=h=>h+.119*s((h-1.234)/.559)*(1.-s((h-2.461)/.35))
   const bracket=.864,postLift=.114,postRise=.968
   function standard(){
      const n=far?10:near?48:24,stone=far?0x756442:near?wetStone():ashlar
      function lathe(rows,m,col,N=n){ring(0,0,rows.map(([r,h,v=1])=>[dome(r,h),head(h)+flagY,v]),N,far?col:m,col)}
      lathe([[.427,.517,.704],[.426,.819,1.171],[.382,.854,.711],[.325,.914,.857],
         [.324,.99,.921],[.253,1.047,.56],[.254,1.103,.816]],stone,0xa88250,8)
      lathe([[.247,1.095,.617],[.264,1.128,1.141],[.248,1.168,.891],
         [.191,1.193,.627],[.186,1.249,1.06],[.186,1.509,.714],[.237,1.543,.781],
         [.239,1.623,.632],[.527,1.787,.841],[.702,1.854,.613],[.739,1.907,.903],
         [.807,1.947,1.174],[.81,1.992,1.14],[.744,2.054,.896],[.614,2.122,.874],
         [.443,2.203,.792],[.251,2.245,.926],[.187,2.279,.981]],stone,0x846842)
      lathe([[.194,2.264,.812],[.2,2.31,1.26],[.16,2.339,.913],[.128,2.393,.672],
         [.126,2.496,.647],[.143,2.517,.982],[.177,2.568,.831],[.147,2.633,.981],
         [.125,2.672,.831],[.109,2.984,.778],[.087,3.188,.922],[.129,3.233,1.22],
         [.136,3.361,1.087],[.172,3.387,.893],[.212,3.447,.722],[.208,3.501,1.18],
         [.147,3.573,1.24],[.091,3.634,.887],[.109,3.745,.756],[.065,3.786,1.167],
         [.064,4.064,.842],[.112,4.105,1.194],[.09,4.184,.925],[.051,4.192,.832]],ironCast,cast,n>>1)
      dot(0,flagY+4.221,0,.132,.137,.132,cast,ironCast)
      lathe([[.044,4.316,.691],[.026,4.446,.991],[.017,4.576,1.146],[.005,4.819,1.333]],metal,metalGold,8)
      if(far)return
      for(let [y,r,w]of [[1.139,.264,.012],[1.604,.249,.027],[1.823,.616,.02],
         [1.913,.763,.009],[1.976,.818,.012],[2.257,.239,.017],
         [2.339,.183,.014],[2.683,.135,.017],[3.267,.14,.011],
         [3.509,.223,.021],[3.751,.116,.013],[4.147,.112,.011]]){
         lathe([[r-w,y-w,.69],[r,y,1.166],[r-w,y+w,.942]],metal,y>2.55?0x776541:0x9b865f,n>>1)
      }
      // Ribbed black stem and bright, turned foot of each saucer.
      for(let j=0;j<11;j++){
         const y=2.788+j*.0418,r=.107+(10-j)*.0027
         lathe([[r-.019,y-.021,.536],[r,y-.011,.894],[r,y+.011,1.167],
            [r-.018,y+.018,.693]],ironCast,j===10?0x6c5742:0x434744,full?21:12)
      }
      for(let j=0;j<8;j++)G(0,flagY,0,j*TAU/8,()=>{
         const x=.149
         ring(0,x,[[.061,1.162],[.079,1.188],[.074,1.219],[.063,1.239],
            [.058,1.536],[.071,1.563],[.069,1.586]],full?12:7,stone,j%2?0xc39867:0xc4a57f)
         if(!near)return
         dot(0,head(1.608),dome(.237,1.608),.027,.038,.026,0xbc8841,metal)
         for(const t of S){
           bar(0,head(1.539),dome(.202,1.539),.075*t,head(1.636),dome(.223,1.636),.015,0x705438,metal)
           bar(.075*t,head(1.636),dome(.223,1.636),.105*t,head(1.717),dome(.358,1.717),.017,0x97784c,metal)
           dot(.071*t,head(1.63),dome(.218,1.63),.029,.042,.038,0xa27741,metal,0,-.417,t*.353)
         }
         bar(0,2.819,.127,0,3.235,.102,.007,0x645939,ironCast)
         if(j%2===0){
            bar(0,4.347,.019,0,4.466,.061,.013,metalGold,metal)
            bar(0,4.466,.061,0,4.573,.019,.009,metalGold,metal)
            dot(0,4.465,.064,.021,.044,.017,0xd2ad59,metal)
         }
      })
   }
   function crocket(index){
      const n=near?13:7
      // Eight black iron brackets support milky globes. Smaller cast
      // saucers are the bird baths, with a drip at the outer lip.
      const [R,H]=[.561,3.959]
      ring(0,R,[[.064,H-.302],[.136,H-.247],[.14,H-.215],[.095,H-.2],[.093,H-.151]],n,far?cast:ironCast,cast)
      if(!near)dot(0,H-.048,R,.126,.151,.126,white,far?null:lamp())
      else{
         const skin=[[.048,H-.183],[.086,H-.16],[.113,H-.116],[.124,H-.061],[.118,H-.001],
            [.098,H+.038],[.074,H+.061],[.032,H+.083],[.009,H+.102],[0,H+.112]]
         ring(0,R,skin.map(([r,y])=>[r,H-.18+(y-H+.18)*.864]),full?18:10,lamp(),white)
         const P=[],I=[],C=[]
         for(let j=0;j<=24;j++){
            const a=TAU*j/24,v=(1.+cos(6*a))*.5,h=.04*v,r=.117+.008*v
            for(let [d,y,w]of [[.087,H-.192,.6],[r,H-.136+h,.92]]){
               const u=P.length/3
               P.push(d*sin(a),y,R+d*cos(a));C.push(.041*w,.04*w,.034*w)
               if(j&&u%2)I.push(u-3,u-1,u,u-3,u,u-2)
            }
         }
         geo(P,I,ironCast,null,C)
      }
      bar(0,3.452,.155,0,3.691,R,.022,cast,ironCast)
      if(far)return
      ring(0,.409,[[.037,2.517],[.044,2.573],[.101,2.597],[.137,2.656],[.144,2.691],[.122,2.696],[.004,2.639]],n,ironCast,0x554837)
      bar(0,2.402,.122,0,2.568,.418,.023,cast,ironCast)
      if(!near)return
      const F=seal.foundry(k,full?2:1)
      const {tube,oval,hoop}=F
      tube([[0,3.496,.122,.034],[0,3.486,.277,.031],[0,3.497,.444,.019],[0,3.531,.539,.017],
         [0,3.563,.581,.023],[0,3.664,.559,.021]],cast,7,null,2)
      hoop(0,3.452,.398,.076,.067,.011,cast,13,0,HALF)
      tube([[0,3.529,.477,.016],[0,3.512,.585,.018],[0,3.461,.639,.017],[0,3.404,.617,.016],
         [0,3.408,.579,.011],[0,3.447,.574,.008]],0x4e4535,5,null,2)
      for(let h of S){
         tube([[0,3.505,.422,.016],[h*.073,3.568,.537,.013],[h*.087,3.657,.56,.01],
            [h*.049,3.701,.567,.017]],cast,6,null,2)
         oval(h*.086,3.583,.553,.026,.051,.025,cast,0,.32,.19*h,6)
      }
      tube([[0,2.309,.126,.026],[0,2.353,.255,.024],[0,2.401,.372,.018],[0,2.546,.417,.012]],0x514936,6,null,2)
      hoop(0,2.431,.328,.047,.059,.009,cast,9,0,HALF)
      if(full){
         tube([[0,3.514,.426,.011],[0,3.434,.397,.013],[0,3.392,.283,.014],
            [0,3.439,.252,.012],[0,3.451,.296,.009],[0,3.423,.327,.007]],cast,5,null,2)
         tube([[0,3.616,.091,.017],[0,3.754,.158,.023],[0,3.827,.141,.016],
            [0,3.896,.191,.008]],cast,5,null,2)
         oval(0,3.89,.187,.019,.047,.028,metalGold)
         oval(0,2.492,.406,.014,.042,.022,metalGold)
      }
      oval(0,3.497,.248,.029,.062,.033,metalGold)
      oval(0,3.692,.56,.064,.027,.059,metalGold)
      F.emit(ironCast)
   }
   function water(){
      if(far){disk(0,basin,0,2.61,0x675d39,26);return}
      if(!cache.pool){
         const m=new T.MeshStandardMaterial({color:0x847846,metalness:.183,roughness:.231,side:T.DoubleSide})
         m.defines={...m.defines,TERRAIN_DEPTH:1,USE_UV:''}
         m.userData.noShadow=true
         m.customProgramCacheKey=()=>'CherryHill-pool-3'
         m.onBeforeCompile=q=>{
            q.uniforms.run=k.time;q.uniforms.grain={value:grain}
            q.uniforms.chSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Color(1,1,1)}
            q.uniforms.chSun=k.daylight?.uniforms?.nySunDir||{value:new T.Vector3(-.263,.785,.559)}
            q.vertexShader='varying vec2 rim;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rim=uv;')
            q.fragmentShader='varying vec2 rim; uniform float run; uniform sampler2D grain; uniform vec3 chSky,chSun;\n'+q.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              float r=length(rim);
              // Eight narrow streams fall just outside the octagon.
              // Vary their impact radius and break the wavefronts with
              // crossing capillaries and the drift of the overflow.
              vec3 wet=texture2D(grain,rim*.159+vec2(run*.012,run*.0033)).rgb;
              vec3 mist=texture2D(grain,rim*.326+vec2(run*-.007,run*.021)).rgb;
              float section=atan(rim.x,rim.y)*1.273239545;
              float fan=fract(section+.5)-.5;
              float seed=fract(mod(floor(section+.5),8.)*.673219);
              vec2 noise=(wet.xy-.5)*.072+(mist.yz-.5)*.051;
              vec2 hit=vec2(r-.771+.059*(seed-.381),fan*.609)+noise;
              float d=length(hit);
              float e=max(0.,d-.031);
              float crest=57.5*e-16.61*run+5.19*seed+3.23*wet.g;
              float wave=sin(crest)*(.483+.517*mist.r);
              float ripple=.072*wave/(1.+e*9.7)+.017*sin(32.*r+2.39*mist.r-6.21*run)
                 +.009*sin(rim.y*43.-4.81*run+wet.z*3.46);
              float froth=(1.-smoothstep(.002,.042+.041*wet.g,d))*smoothstep(.24,.769,1.071*mist.b);
              float shiver=smoothstep(.629,.91,wet.z*.539+mist.b*.643)*smoothstep(.25,.91,wave);
              vec3 stain=texture2D(grain,rim*.681).rgb;
              diffuseColor.rgb=mix(vec3(.107,.099,.066),vec3(.349,.304,.149),.378*wet.g+.46*mist.r+.14*stain.b);
              diffuseColor.rgb*=.353+.647*smoothstep(.326,.728,r);
              diffuseColor.rgb*=.528+.472*smoothstep(.0,.347,2.63-r);
              diffuseColor.rgb+=.109*froth;
            `).replace('#include <normal_fragment_maps>',`
               #include <normal_fragment_maps>
               vec2 tap=rim/max(.14,r);
               vec2 radial=normalize(vec2(hit.x+.0001,hit.y))*ripple;
               vec2 distortion=noise*.781+tap*radial.x+vec2(tap.y,-tap.x)*radial.y;
               normal=normalize(normal+mat3(viewMatrix)*vec3(distortion.x,-.01,distortion.y));
            `).replace('#include <opaque_fragment>',`
               vec3 V=normalize(vViewPosition);
               vec3 R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;
               float fresnel=pow(1.-clamp(dot(normal,V),0.,1.),3.);
               vec2 along=mat2(.998032,.062705,-.062705,.998032)*R.xz;
               float edge=.246+.123*sin(R.x*11.13)+.116*sin(R.z*14.39);
               vec3 foliage=mix(vec3(.047,.076,.022),vec3(.213,.251,.095),mist.r*.64);
               vec3 tint=mix(foliage,vec3(.331,.443,.533),smoothstep(edge-.123,edge+.119,R.y));
               vec2 ray=along/max(.055,R.y);
               // Reflect the dome, tall plinth and opposite inner curb.
               float cap=1.-smoothstep(.554,.793,length(rim+ray*1.448));
               float column=1.-smoothstep(.174,.299,length(rim+ray*.792));
               float root=1.-smoothstep(.281,.487,length(rim+ray*.268));
               float pole=max(max(cap,column),root);
               float band=smoothstep(2.559,2.794,length(rim+ray*.159));
               tint=mix(tint,vec3(.153,.155,.143)*(.719+.441*wet.g),band);
               tint=mix(tint,vec3(.119,.074,.036)*(.728+.664*wet.r),pole);
               float turn=clamp(.093+.563*fresnel+.488*pole,.093,.812);
               float glint=pow(max(0.,dot(chSun,R)),179.);
               vec3 body=min(outgoingLight,chSky*(vec3(.239,.237,.186)+.427*diffuseColor.rgb));
               outgoingLight=mix(mix(body,chSky*diffuseColor.rgb,.18),chSky*tint,turn);
               outgoingLight+=chSky*(vec3(.509,.528,.509)*froth+vec3(.139,.144,.123)*shiver+vec3(.259,.241,.197)*glint);
               outgoingLight*=.653+.347*smoothstep(.0,.163,2.621-r);
               #include <opaque_fragment>
            `)
         }
         cache.pool=m
      }
      disk(0,basin,0,2.614,cache.pool,near?96:52)
      if(!near)return
      if(!cache.run){
         const m=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xcbe0eb,transparent:true,opacity:.478,depthWrite:false,
            metalness:.17,roughness:.137})
         m.defines={...m.defines,USE_UV:''}
         m.userData.noShadow=true;m.forceSinglePass=true
         m.customProgramCacheKey=()=>'CherryHill-threads-3'
         m.onBeforeCompile=q=>{
            q.uniforms.run=k.time;q.uniforms.sand={value:grain}
            q.uniforms.chSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Color(1,1,1)}
            q.vertexShader='varying vec2 drift; varying vec3 plume; uniform float run;\n'+q.vertexShader.replace('#include <begin_vertex>',`
              #include <begin_vertex>
              drift=uv;
              plume=vec3(0.);
              if(uv.y>=3.){
                 float t=fract(run*(3.84+.796*fract(uv.x*17.31))+uv.x);
                 vec2 side=vec2(mod(uv.y-3.,2.),step(4.5,uv.y))*2.-1.;
                 float phase=uv.x*63.21;
                 float height=.019+.067*fract(uv.x*32.19);
                 vec2 move=vec2(cos(phase),sin(phase))*t*(.023+.096*fract(uv.x*22.11));
                 transformed+=vec3(move.x,height*t*(1.-t)*4.,move.y);
                 vec2 size=vec2(.0064,.0086+.011*abs(2.*t-1.));
                 transformed+=vec3(side*size,0.)*mat3(modelViewMatrix);
                 plume=vec3(side,t);
                 drift.y=3.;
              }
            `)
            q.fragmentShader='uniform float run; uniform vec3 chSky; uniform sampler2D sand;varying vec2 drift;varying vec3 plume;\n'+q.fragmentShader
              .replace('#include <opaque_fragment>',`
                vec4 blur=texture2D(sand,vec2(drift.x,drift.y*.165-run*.233));
                float jet=step(1.22,drift.y);
                float glint=smoothstep(.339,.779,blur.a+.263*blur.y);
                float sparkle=smoothstep(.669,.917,blur.z+.189*blur.y);
                diffuseColor.a*=mix(glint*(.106+.635*blur.b)+.152*sparkle,.68+.402*glint,jet);
                outgoingLight+=chSky*(glint*glint*.527+sparkle*.304+jet*.279);
                if(drift.y>2.5){
                   float life=4.*plume.z*(1.-plume.z);
                   diffuseColor.a=.687*life*(1.-smoothstep(.093,1.,dot(plume.xy,plume.xy)));
                   outgoingLight=chSky*(vec3(.861,.897,1.)+glint*.315);
                }
                #include <opaque_fragment>
              `)
         }
         cache.run=m
      }
      const r=k.rng(48292),P=[],I=[],uv=[]
      function pour(angle,r0,y0,r1,y1,width,off){
         for(let i=0;i<=8;i++){
            const f=i/8,d=mix(r0,r1,f)+.0056*sin(17.*f+78.*off),h=mix(y0,y1,f*f),u=P.length/3
            for(let t of S){
               const a=angle+t*(width+.0038*sin(f*17.6+off*5.43))*mix(.597,1.078,f)+.009*f*f*sin(39.*off)
               P.push(d*sin(a),flagY+h,d*cos(a));uv.push(off+t*.0038,f)
            }
            if(i)I.push(u-2,u-1,u,u,u-1,u+1)
         }
      }
      for(let j=0;j<8;j++){
         const t=j*TAU/8
         // The eight small streams arch from the centre to the bird
         // dishes. A pair of crossed ribbons keeps the thread visible
         // even when viewing almost exactly along its azimuth.
         const seed=r()
         for(let cross of [false,true])for(let k=0;k<=10;k++){
            const f=k/10,d=bracket*mix(.117,.413,f),a=t+.011*sin(f*pi)
            const h=postLift+postRise*mix(2.734,2.675,f)+.304*f*(1.-f),m=P.length/3
            for(let side of S){
               const w=.0061*side*(1.-.198*f)
               P.push(d*sin(a)+(cross?0:w*cos(a)),flagY+h+(cross?w:0),d*cos(a)-(cross?0:w*sin(a)))
               uv.push(seed+side*.004,1.411+f*.526)
            }
            if(k)I.push(m-2,m-1,m,m,m-1,m+1)
         }
         pour(t,bracket*.535,postLift+postRise*2.674,.569,head(2.058),.0161,r())
         if(full)pour(t+.042,bracket*.532,postLift+postRise*2.678,.529,head(2.077),.007,r())
         for(let i=0;i<(full?8:5);i++){
            const a=t+(r()-.5)*(i<3?.079:.59)
            pour(a,dome(.804,1.962),head(1.962),.722+.131*r(),.611,i<3?.0121:.0056,r())
         }
         // Irregular, sub-decimetre splash at the foot of each fall.
         // The quads share the same transparent stream material.
         for(let i=0;i<(full?27:11);i++){
            const a=t+(r()-.5)*.136,d=.721+.094*r(),u=P.length/3,seed=r()
            for(let j=0;j<4;j++){
               P.push(d*sin(a)+.001*(j%2),basin+.001,d*cos(a)+.001*(j>>1))
               uv.push(seed,3+j)
            }
            I.push(u,u+1,u+2,u+2,u+1,u+3)
         }
      }
      geo(P,I,cache.run,uv)
   }
   const pinewood=0x9d8160,greywood=0x88725a,resin=0x674c35,cut=0xb29672,oil=0x655543,slate=0x727069
   let timber
   function weathered(){
      if(far)return
      if(cache.timber){timber=cache.timber;return}
      const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.797})
      m.userData.wagnerMirror=true
      m.customProgramCacheKey=()=>'wagner-cedar-3'
      m.defines={...m.defines,USE_UV:''}
      m.onBeforeCompile=q=>{
         q.uniforms.sand={value:grain}
         q.vertexShader='varying vec3 willow; \n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n willow=vec3(uv,position.y);')
         q.fragmentShader='uniform sampler2D sand;varying vec3 willow;\n'+q.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 uv=willow.xy;
            vec4 rings=texture2D(sand,uv*vec2(.041,.024));
            float x=uv.x+.0057*atan(sin(8.*uv.y),1.2)+.021*rings.y;
            vec4 fibres=texture2D(sand,vec2(x*1.271,.0234*uv.y));
            vec4 growth=texture2D(sand,vec2(x*.238,.008*uv.y));
            vec3 dust=texture2D(sand,uv*1.07).rgb;
            float groove=abs(sin(73.*x+1.22*rings.z-.71*rings.y));
            float ridge=mix(smoothstep(.054,.173,groove),.947,smoothstep(.013,.037,fwidth(x)));
            float large=.317*(growth.g-.5)+.189*(rings.r-.5);
            float grainfield=.436*(fibres.x-.5)+.181*(dust.g-.5);
            float split=smoothstep(.621,.966,growth.z)*smoothstep(.516,.752,fibres.y);
            float damp=1.-smoothstep(16.913,17.329,willow.z+.087*(rings.b-.5));
            float grey=smoothstep(.18,.838,growth.a+.237*large)*(1.-damp);
            diffuseColor.rgb*=max(.221,.903+large+grainfield-.417*(1.-ridge)-.411*split);
            diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.74,.84,.96)+vec3(.056,.049,.043),grey);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.326,.383,.248),damp);
            float bump=.0019*ridge+.0036*grainfield+.0039*large-.00331*split;
         `).replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            vec3 X=dFdx(-vViewPosition),Z=dFdy(-vViewPosition);
            vec3 p=cross(Z,normal),r=cross(normal,X);
            float a=dot(X,p);
            if(abs(a)>1.e-9)normal=normalize(normal-(p*dFdx(bump)+r*dFdy(bump))/a);
         `)
      }
      timber=cache.timber=m
   }
   // A continuous bent pole with its own longitudinal bark coordinates.
   // End cuts have a slightly lighter sapwood ring.
   function pole(path,col,n=near?8:5){
      if(far){
         const [x,y,z,r]=path[0],[u,v,w]=path.at(-1)
         bar(x,y,z,u,v,w,r,col,null,true)
         return
      }
      const P=[],I=[],C=[],UV=[]
      const up=new T.Vector3(),a=new T.Vector3(),d=new T.Vector3(),point=new T.Vector3()
      let len=0
      for(let j=0;j<path.length;j++){
         const [x,y,z,r]=path[j],last=path[max(0,j-1)],next=path[min(path.length-1,j+1)]
         len+=hypot(last[0]-x,last[1]-y,last[2]-z)
         up.set(next[0]-last[0],next[1]-last[1],next[2]-last[2]).normalize()
         if(!j)a.set(abs(up.x)<.809?1:0,0,abs(up.x)<.809?0:1)
         d.crossVectors(up,a).normalize();a.crossVectors(d,up).normalize()
         const first=P.length/3
         for(let i=0;i<=n;i++){
            const t=TAU*i/n,w=(1+.061*sin(3*t+y)+.053*cos(5*t+j*.371))*r,q=P.length/3
            point.set(x,y,z).addScaledVector(a,w*sin(t)).addScaledVector(d,w*cos(t))
            P.push(point.x,point.y,point.z)
            C.push(...tint(col));UV.push(t*max(.026,path[0][3]),len+y*.13)
            if(i&&j)I.push(q-n-2,q-1,q,q-n-2,q,q-n-1)
         }
         if(j===0||j===path.length-1){
            for(let i=1;i<n-1;i++)I.push(first,j?first+i:first+i+1,j?first+i+1:first+i)
         }
      }
      geo(P,I,timber,UV,C)
   }
   function stake(x,y,z,u,v,w,r,col=pinewood,n=near?7:4){
      pole([[x,y,z,r],[(x+u)*.5+.008*sin(x*13.3),(y+v)*.5+.012*cos(z*21.5),(z+w)*.5,r*.969],[u,v,w,r*.906]],col,n)
   }
   function shelter(){
      // Rectangular landing and open passage, framing the water beyond.
      const level=dockY
      B(0,level-.149,-.063,3.419,.256,3.312,oil,timber)
      for(let j=0;j<18;j++){
         B(0,level-.056,-1.615+.1831*j,3.398,.112,.18,j%4?0x92775a:0x7b684e,timber)
         if(!near)continue
         // Nail heads only need the visible, flush face. Use the
         // saved triangles for the scarf joints and lake-facing cleats.
         for(let h of S){
            const x=h*1.573,z=-1.615+.1831*j
            token(post,x,level+.001,z,.014,.006,.014,0x474637,metal)
            if(full&&j%3===1)B(x,level+.004,z,.019,.002,.004,0x24251d,metal,.57*j)
         }
      }
      if(near)phase(function fittings(){
         // An aged rubbing board takes the boat contact below the
         // top planks. Its lower edge is submerged at lake level.
         B(0,level-.234,1.653,3.343,.163,.073,0x685443,timber)
         B(0,level-.132,1.664,3.394,.034,.066,0x826944,timber)
         B(0,level-.101,1.683,3.394,.027,.052,0x463b2d,timber)
         for(const h of S){
            // Low bronze horns stay outboard, below the handrail at
            // either corner. Keep the full middle of the landing open.
            const x=h*1.513,z=1.467
            B(x,level+.013,z,.134,.022,.244,0x665237,metal)
            B(x,level+.028,z,.094,.018,.216,0x85704b,metal)
            for(const d of S){
               bar(x,level+.03,z+d*.039,x,level+.084,z+d*.093,.018,0xa18450,metal)
               if(full)token(post,x,level+.032,z+d*.087,.014,.018,.014,0xd0ac72,metal)
            }
            bar(x,level+.084,z-.141,x,level+.084,z+.141,.022,0x997d4a,metal)
            if(!full)continue
            // Repairs to the ends of the split-log seat. Honey-coloured
            // pegs contrast with the darker wedge and the exposed knots.
            for(const s of S){
               B(h*1.348,level+.44,s*.799,.457,.049,.089,resin,timber)
               for(const d of S){
                  const x=h*(1.344+d*.111)
                  token(post,x,level+.502,s*.799,.018,.008,.018,0xb79767,lambert)
                  B(x,level+.506,s*.799,.023,.0015,.005,0x5b452c,lambert,.638*s)
               }
            }
            // Flat bronze straps with domed fixing heads on the
            // existing outer fascia. They sit outside the deck plane.
            for(let i=0;i<3;i++){
               const u=h*(.329+i*.507)
               B(u,level-.172,1.707,.071,.213,.041,0x564f3e,metal)
               for(let y of [.106,.224])token(post,u,level-y,1.729,.014,.021,.014,0x968365,metal,0,HALF)
            }
         }
      })
      for(let h of S)phase(function gallery(){
         B(h*1.442,level-.252,-.061,.219,.304,3.359,greywood,timber)
         B(0,level-.181,h*1.661-.064,3.45,.219,.086,greywood,timber)
         for(let t of S){
            const x=h*1.365,z=t*1.229-.043
            pole([[x,level-.702,z,.142],[x-.018*h,level+.262,z,.119],[x,level+.889,z+.025,.102],
               [x-.014*h,level+1.719,z,.095],[x-.051*h,level+2.353,z-.023*t,.087]],pinewood,near?11:5)
            pole([[x+h*.132,level-.011,z-.164*t,.078],[x+h*.152,level+.916,z-.184*t,.071],
               [x+h*.128,level+1.893,z-.137*t,.063],[x+h*.149,level+2.391,z-.17*t,.059]],cut)
            for(let a of [0,1])pole([[x,level+1.43,z,.069],[x-.203*h*a,level+1.817,z-.227*t*(1-a),.081],
               [x-.647*h*a,level+2.175,z-.561*t*(1-a),.055]],greywood)
            if(!near)continue
            for(let j=0;j<4;j++){
               const q=.311+j*.567
               token(post,x-.008,level+q,z,.118-j*.004,.016,.111-j*.004,0x51443a,metal)
               dot(x-.007,level+q,z+t*(.118-.004*j),.017,.017,.014,0x544e42,metal)
            }
            stake(x,level+1.838,z,x+.553*h,level+2.322,z+.461*t,.062,pinewood)
            stake(x,level+2.163,z,x+.751*h,level+2.349,z,.054,cut)
         }
         stake(1.49*h,level+2.253,-1.648,1.49*h,level+2.253,1.564,.099,resin)
         stake(-1.799,level+2.231,1.271*h,1.799,level+2.231,1.271*h,.088,greywood)
         pole([[1.517*h,level+.937,-1.343,.081],[1.538*h,level+.966,-.699,.074],
            [1.526*h,level+.938,.071,.079],[1.502*h,level+.912,1.291,.075]],cut)
         // Split log bench overlooking the sloped approach and lake.
         pole([[1.406*h,level+.38,-.916,.105],[1.383*h,level+.396,.019,.095],[1.41*h,level+.379,.957,.116]],pinewood)
         for(let s of S)B((1.344+s*.111)*h,level+.463,0,.213,.078,1.956,s<0?cut:pinewood,timber)
         for(let i of S){
            const z=i*.814
            stake(h*1.391,level+.015,z,h*1.367,level+.416,z,.093,resin)
            if(!far)pole([[h*1.499,level+.439,z,.047],[h*1.485,level+.636,z+.536*i,.039],[h*1.516,level+.922,-z*.202,.039]],greywood)
         }
         if(near)for(let j=0;j<4;j++){
            const u=-1.075+j*.588
            stake(h*1.548,level+.431,u,h*1.511,level+.917,u+.524,.034,pinewood,6)
            stake(h*1.499,level+.431,u+.548,h*1.486,level+.923,u,.031,cut,6)
         }
      })
   }
   function roof(){
      // Each peeled log runs square to the eaves. At the hips the logs
      // terminate against a diagonal cap rather than thinning to the
      // ridge or crossing an adjacent rafter. Leave a real boat opening.
      const corners=(a,b,y)=>[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]]
      const R=corners(2.261,1.942,dockY+2.357),T=corners(.735,.531,dockY+3.831)
      const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
      const hues=[0x9b8872,0x958676,0x86755d,0xb29e85,0x998064,0x817060,0xaa9884]
      for(let i=0;i<4;i++)phase(function eave(){
         const p=R[i],q=R[(i+1)%4],x=T[i],z=T[(i+1)%4]
         const span=hypot(p[0]-q[0],p[2]-q[2]),ridge=hypot(x[0]-z[0],x[2]-z[2])
         const run=span*.5-ridge*.5,rise=x[1]-p[1],inside=i%2?1.526:1.411,len=hypot(inside,rise)
         const dx=(q[0]-p[0])/span,dz=(q[2]-p[2])/span
         const n=ceil(span/(near?.165:.297)),pitch=span/n,section=full?6:4
         const P=[],I=[],UV=[],C=[],random=k.rng(67106+241*i)
         function put(s,t,h,u,v,col,f){
            const offset=h*rise/len-t*inside
            P.push(p[0]+dx*s+dz*offset,p[1]+rise*t+h*inside/len,p[2]+dz*s-dx*offset)
            UV.push(u,v);C.push(col[0]*f,col[1]*f,col[2]*f)
         }
         const end=s=>min(1,s/run,(span-s)/run)
         for(let j=0;j<n;j++){
            const c=(j+.5)*pitch
            const short=i===2&&abs(c-span*.5)<.689
            const start=short?.366:0,edge=start-.011-.017*random()
            const col=tint(hues[floor(random()*hues.length)]),back=tint(0x624e3b)
            const h=.417+.09*random(),u=random()*1.816,v=7*random()
            let k=P.length/3
            for(let a of [0,1]){
               const s=pitch*(j+a)
               put(s,start,-.009,s,start*len,back,.811)
               put(s,end(s),-.009,s,end(s)*len,back,.701)
            }
            I.push(k,k+1,k+2,k+1,k+3,k+2)
            if(far)continue
            const rows=near?3:1
            k=P.length/3
            for(let a=0;a<=rows;a++){
               const frac=a/rows
               for(let b=0;b<=section;b++){
                  const ang=pi*b/section,s=c-pitch*.491*cos(ang),t=mix(edge,end(s),frac)
                  const crest=sin(ang),r=pitch*h*crest*(.948+.068*cos(21*t+j))
                  put(s,t,r,u+.086*ang,v+t*len,col,(.635+.412*crest)*(.98+.091*sin(7*t+i)))
                  if(a&&b){
                     const l=P.length/3-1,r=l-section-1
                     I.push(r-1,l-1,l,r-1,l,r)
                  }
               }
            }
            if(near){
               const a=P.length/3
               put(c,edge-.002,-.003,c,0,col,.713)
               for(let j=0;j<=section;j++){
                  const angle=pi*j/section,x=c-.491*pitch*cos(angle)
                  put(x,edge-.002,pitch*h*sin(angle),x,sin(angle)*.09,col,.861)
                  if(j)I.push(a,a+j,a+j+1)
               }
            }
         }
         geo(P,I,timber||greywood,UV,C)
         stake(p[0],p[1]+.024,p[2],x[0],x[1]+.028,x[2],.084,cut)
         if(i!==2)stake(p[0],p[1]-.037,p[2],q[0],q[1]-.037,q[2],.055,greywood)
         if(!near)return
         if(i===2){
            for(let t of S)stake(.696*t,dockY+2.343,1.953,.696*t,dockY+2.961,1.364,.059,greywood)
            stake(-.709,dockY+2.819,1.448,.711,dockY+2.831,1.446,.065,pinewood)
         }
         stake(x[0],x[1]+.078,x[2],z[0],z[1]+.078,z[2],.062,cut)
         for(let j=0;j<6;j++){
            const s=blend(x,z,j/6),t=blend(x,z,(j+1)/6)
            stake(s[0],s[1]+.116,s[2],t[0],t[1]+.266,t[2],.023,resin)
            stake(s[0],s[1]+.263,s[2],t[0],t[1]+.111,t[2],.019,greywood)
         }
         stake(x[0],x[1]+.251,x[2],z[0],z[1]+.251,z[2],.025,pinewood)
      })
      phase(function ridge(){
         B(0,dockY+3.795,0,1.437,.089,1.061,oil,timber)
         if(!far)for(let i=-2;i<=2;i++)stake(-.692,dockY+3.842,.197*i,.692,dockY+3.842,.197*i,.041,pinewood)
      })
   }
   function gravel(){
      if(far)return quarry
      if(cache.gravel)return cache.gravel
      const m=ashlar.clone()
      m.defines={...ashlar.defines,USE_UV:''}
      m.customProgramCacheKey=()=>'wagner-gravel'
      m.onBeforeCompile=q=>{
         ashlar.onBeforeCompile(q)
         q.vertexShader='varying vec2 track;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n track=uv;')
         q.fragmentShader='varying vec2 track;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>',`
            #include <roughnessmap_fragment>
            vec4 grit=texture2D(grain,track*.5732);
            vec4 wet=texture2D(grain,track*.0335);
            vec4 lichen=texture2D(grain,track*.1454);
            float dune=clamp(.482*wet.g+.427*lichen.a+.391*(spot.y-.5),0.,1.);
            float stone=abs(track.x)+.315*(wet.a-.5)+.216*(lichen.r-.5);
            float side=smoothstep(.74,1.471,stone);
            float chips=.383*grit.x+.348*grit.y+.269*grit.z;
            float gleam=smoothstep(.697,.791,grit.x)*smoothstep(.52,.81,lichen.a);
            vec3 dirt=mix(vec3(.164,.137,.084),vec3(.267,.225,.161),dune);
            dirt=mix(dirt,vec3(.089,.096,.036),side);
            diffuseColor.rgb=dirt*(.839+.294*chips+.255*chip+.312*coarse+.81*(chips-.56));
            diffuseColor.rgb+=gleam*vec3(.05,.041,.036);
            depth=.00175*chips+.00047*coarse+.00084*chip;
            roughnessFactor=.92;
         `)
      }
      return cache.gravel=m
   }
   function landing(){
      // The upper arm looks west. The second flight turns north towards
      // the shore. Landings and risers share limits with stair0/stair1.
      const run=.393,rise=.162
      function slab(x,z,y,w,d,slab,h=1.693){
         B(x,y-h*.5,z,w,h,d,slab,ashlar)
      }
      if(far){
         slab(-543.237,RZ,upperT,7.035,lane*2-.013,paleGranite)
         B(-549.521,20.76,RZ,6.19,.32,lane*2-.024,slate,null,0,0,.389)
         slab(LX,RZ,midT,2*lane,lane*2,slate)
         B(LX,18.742,-1070.544,lane*2-.017,.27,4.239,slate,null,0,-.439)
         return
      }
      for(let i=0;i<3;i++){
         const l=(abs(RX)-539.742)/3
         for(let j=0;j<2;j++){
            const x=RX+l*i+.0014,u=x+l-.0028,z=RZ-lane+j*lane+.0014,v=z+lane-.0028
            const P=[],I=[],C=[],UV=[]
            for(let d=0;d<=6;d++)for(let f=0;f<=3;f++){
               const X=mix(x,u,d/6),Z=mix(z,v,f/3),y=trail(X,Z),n=P.length/3
               P.push(X,y,Z);C.push(...tint((i+j)%2?slate:quarry));UV.push(X-x,Z-z)
               if(d&&f)I.push(n-5,n-1,n,n-5,n,n-4)
            }
            geo(P,I,ashlar,UV,C)
         }
      }
      slab((RX-539.742)*.5,RZ,upperT-.027,abs(RX)-539.742,lane*2,slate,1.102)
      for(let i=1;i<=14;i++){
         const x=RX-run*(i-.5),y=upperT-i*rise
         slab(x,RZ,y,run-.003,2*lane,i%3?paleGranite:quarry,1.217)
         if(near)B(x-run*.5,y-.022,RZ,.015,.043,lane*2-.013,0xafa290,ashlar)
      }
      slab(LX,RZ,midT,lane*2-.007,lane*2,quarry,1.653)
      for(let j=1;j<=10;j++){
         const z=RZ-lane-.368*(j-.5),y=midT-.172*j
         slab(LX,z,y,2*lane,.358,j%3?slate:quarry,1.976)
         if(near)B(LX,y-.021,z-.184,lane*2-.012,.037,.016,paleGranite,ashlar)
      }
      slab(LX,LZ-.091,lowT,lane*2,1.857,quarry,1.14)
      // Broken side ashlar extends under the ground, with a narrow
      // rounded rail and downhill curls of wrought iron.
      for(let h of S){
         const z=RZ+h*(lane-.028),x=LX+h*(lane-.029)
         for(let i=-3;i<=14;i++){
            const X=RX-run*(i-.5)
            slab(X,RZ+h*(lane+.13),min(upperT,upperT-i*rise)+.114,run-.007,.294,basalt,1.889)
         }
         for(let i=1;i<=10;i++){
            const Z=RZ-lane-.368*(i-.5)
            slab(LX+h*(lane+.131),Z,midT-.172*i+.124,.293,.363,basalt,1.765)
         }
         const ends=[RX+.681,RX-.031,RX-1.949,RX-3.88,RX-5.488]
         if(near){
            // Coping stones shelter the exposed sides of the risers.
            // Each two-tread piece bears on the wall below.
            for(let j=1;j<14;j+=2){
               const X=RX-run*j,Y=upperT-j*rise+.146
               B(X,Y,RZ+h*(lane+.139),2*hypot(run,rise)-.008,.234,.317,
                  j%3===0?0x777771:0x82837c,ashlar,0,0,atan2(rise,run))
            }
            for(let j=1;j<10;j+=2){
               const Z=RZ-lane-.368*j,Y=midT-j*.172+.147
               B(LX+h*(lane+.138),Y,Z,.314,.239,2*hypot(.368,.172)-.007,
                  j%3?0x7a7d76:0x6c6e67,ashlar,0,-atan2(.172,.368))
            }
         }
         const pts=ends.map(u=>[u,upperT+.861-max(0,RX-u)*rise/run,z])
         for(let i=1;i<pts.length;i++)bar(...pts[i-1],...pts[i],.031,coal,ironCast)
         for(let [u,y,w]of pts){
            bar(u,stair0(u)-.036,w,u,y,w,.027,coal,ironCast)
            if(!near)continue
            token(post,u,stair0(u)+.012,w,.064,.041,.064,0x393a36,metal)
            token(post,u,y-.047,w,.036,.071,.036,0x37393a,metal)
            dot(u,y,w,.035,.032,.032,0x464848,ironCast)
         }
         if(near){
            const x=RX+.68,Y=upperT+.791
            bar(x,Y+.07,z,x+.103,Y+.052,z,.032,coal,ironCast)
            bar(x+.101,Y+.052,z,x+.153,Y-.012,z,.03,coal,ironCast)
            bar(x+.151,Y-.011,z,x+.121,Y-.083,z,.029,coal,ironCast)
            bar(x+.121,Y-.081,z,x,Y-.089,z,.029,coal,ironCast)
         }
         const top=RZ-lane,leg=[top+.128,top-.936,top-2.344,top-3.691]
         for(let i=0;i<leg.length;i++){
            const z=leg[i],y=midT+.88+(z-top)*.172/.368
            bar(x,stair1(z)-.091,z,x,y,z,.026,coal,ironCast)
            if(near){
               token(post,x,stair1(z)+.012,z,.063,.046,.063,0x3d403a,metal)
               dot(x,y,z,.034,.033,.033,0x434748,ironCast)
            }
            if(i===0)continue
            bar(x,y,z,x,midT+.88+(leg[i-1]-top)*.172/.368,leg[i-1],.03,coal,ironCast)
         }
         if(h===1){
            bar(RX-5.488,midT+.871,z,LX-lane,midT+.886,z,.032,coal,ironCast)
            bar(LX-lane,midT+.887,z,LX-lane,midT+.887,top,.033,coal,ironCast)
            bar(LX-lane,midT-.038,z,LX-lane,midT+.886,z,.033,coal,ironCast)
         }
      }
   }
   // Broken schist along the landing. A shallow tilted shelf interrupts
   // each face so repeated boulders never read as a row of spheres.
   function ledge(x,y,z,W,H,D,col,a=0,b=0,t=0){
      const P=[],I=[],C=[],v=tint(col),n=full?8:6
      const seed=sin(x*17.491-z*32.26)*196.43
      const off=.077*sin(seed),angle=.46*cos(seed)+a
      for(let j=0;j<=n;j++){
         const theta=j*TAU/n,amplitude=.926+.069*sin(seed+4*theta)+.071*cos(3*theta-seed)
         for(let l=0;l<4;l++){
            const id=P.length/3
            const s=theta+.13*sin(l*2.726+seed)
            const r=amplitude*[.681,.937,.889,.635][l]
            const u=W*r*sin(s),w=D*r*cos(s)
            const X=x+u*cos(angle)+w*sin(angle),Z=z+w*cos(angle)-u*sin(angle)
            const p=H*([-.987,-.119,.582,.781][l]+.137*sin(theta*2+seed+l*.315))
            P.push(X+off*H*l*.15,y+p+u*t+w*b,Z)
            const dry=smoothstepRock(y+p),vein=.834+.266*cos(theta*3+seed)
            const light=[.29,.623,.918,1.086][l]*(.816+.241*vein)
            C.push(v[0]*light*(.55+.45*dry),v[1]*light*(.62+.38*dry),v[2]*light*(.478+.522*dry))
            if(j&&l)I.push(id-5,id-1,id,id-5,id,id-4)
         }
         if(j>=2&&j<n){const h=P.length/3-1;I.push(3,h-4,h)}
      }
      geo(P,I,ashlar,null,C)
   }
   const smoothstepRock=y=>s((y-16.958)/.216)
   function outcrop(){
      if(far)return
      const r=k.rng(414521)
      for(let h of S)phase(function ledges(){
         for(let j=0;j<10;j++){
            const x=h*(1.796+j*.284),z=h>0?-.345+j*.097:-1.875-j*.391
            const y=16.873+.129*r()+.055*sin(j*1.742)
            ledge(x,y,z,.291+.416*r(),.168+r()*.462,.311+.297*r(),
               j%3===0?0x746751:0x585853,1.63*r(),.113*r(),.274*(r()-.5))
            if(!near)continue
            nursery?.add(j%3===1?'grass':'laurel',x,17.071,z-.287,.917+r()*.584,.334+r()*.597,
               j%3?0x7b9e68:0x90a670,{yaw:j*.771,aspect:.719})
         }
         if(!near)return
         if(h>0){
            // Low planting fills the wedge where the bank swings out.
            for(let j=0;j<10;j++){
               const x=2.24+1.126*r(),z=-1.373-.225*j
               nursery?.add(j%4===1?'grass':'laurel',x,17.012,z,1.026+.593*r(),.463+.473*r(),
                  j%3===1?0x719553:0x8cac73,{aspect:.736,yaw:2.132*j})
            }
            for(let j=0;j<6;j++){
               const x=1.881+j*.416,z=.056+.159*j
               ledge(x,16.926,z,.317+.136*r(),.091+.164*r(),.343+.227*r(),
                  j%2?0x534b3e:0x534d44,.116*j,.067,.121)
               if(j%2===1)nursery?.add('grass',x,16.988,z-.312,.654,.323,0x8f9c63)
            }
         }
         for(let j=0;j<9;j++){
            const x=h*(1.633+.372*r()),z=-1.951-.434*j
            nursery?.add(j%4===1?'grass':'laurel',x,17.009,z,.891+.147*r(),.372+.289*r(),
               j%2?0x799866:0x849d75,{aspect:.806})
         }
      })
   }
   function lakeTree(){
      if(far)return
      // The leaning waterside bole rises clear of the shore path.
      // Its root flare and lower scaffold extend a city tree template.
      k.world?.motion?.t?.planted?.([[-2.73,16.884,-3.64,12.18,4.911,.711,1,.414]],{
        name:'Wagner Cove',far:!near
      })
      if(!near)return
      const bark=0x65503b
      for(let j=0;j<6;j++){
         const a=j*1.019
         pole([[-2.73+.944*sin(a),16.887,-3.64+.829*cos(a),.083],
           [-2.73+.541*sin(a),17.123,-3.64+.529*cos(a),.124],
           [-2.73+.154*sin(a),17.449,-3.64+.139*cos(a),.137]],0x51443a,7)
      }
      pole([[-2.736,18.504,-3.64,.191],[-3.134,19.047,-3.552,.221],
         [-3.522,19.278,-3.04,.214],[-4.263,19.193,-2.624,.172],
         [-5.04,19.346,-2.425,.137],[-5.877,19.514,-2.573,.089],
         [-6.642,19.902,-2.119,.049],[-7.018,20.067,-1.816,.019]],bark,8)
      for(let j=0;j<6;j++){
         const x=-3.472-.487*j,z=-3.071+.179*j,Y=19.298+.068*j
         const X=x-.41-.537*sin(j*1.83),Z=z+.741*cos(j*2.255),h=.73+.12*(j%3)
         pole([[x,Y,z,.062],[X,Y+.39,Z,.041],[X-.59,Y+h,Z+.296,.019]],0x543e30,6)
         nursery?.add('laurel',X-.363,Y+.095,Z,1.608+.471*sin(1.741*j),h+.416,0x88a76f,{aspect:.752})
      }
   }
   function path(){
      const P=[],I=[],UV=[],C=[]
      const n=bend.length,d=[-2.291,-1.181,-1.013,1.013,1.181,2.291]
      for(let i=0;i<n;i++){
         const [x,z,y]=bend[i],a=bend[max(i-1,0)],b=bend[min(i+1,n-1)]
         const rot=atan2(b[1]-a[1],a[0]-b[0])
         for(let j=0;j<d.length;j++){
            const u=d[j],X=x+u*sin(rot),Z=z+u*cos(rot)
            const h=abs(u)>1.34?ground(X,Z)-.208:abs(u)>1.05?y-.076:y
            const id=P.length/3
            P.push(X,h,Z);UV.push(u,i*1.187)
            C.push(...tint(abs(u)>1.34?0x453930:abs(u)>1.05?soil:i%3?quarry:0x9c8d73))
            if(!i||!j)continue
            const t=id-d.length
            I.push(t-1,id,t,t-1,id-1,id)
         }
      }
      geo(P,I,gravel(),UV,C)
      if(far)return
      // Irregular curved boulders retain each edge of the path.
      const r=k.rng(6724281)
      for(let i=1;i<n;i++)for(let h of S){
         const [x,z,y]=bend[i-1],[X,Z,Y]=bend[i]
         const t=atan2(Z-z,x-X)
         const N=ceil(hypot(X-x,Z-z)/.553)
         for(let j=0;j<N;j++){
            const k=(j+.5)/N,u=h*(.987+.161*r()),R=.17+r()*.124
            const U=mix(x,X,k)+u*sin(t),V=mix(z,Z,k)+u*cos(t),f=mix(y,Y,k)
            ledge(U,f-R*.72,V,.385+r()*.143,R,.317+r()*.206,j%3?slate:quarry,t,.16*r(),.159*r())
            if(!near||i>8)continue
            const p=h*(1.381+r()*.617),A=mix(x,X,k)+p*sin(t),D=mix(z,Z,k)+p*cos(t)
            const elev=ground(A,D)-.183
            nursery?.add(j%3?'laurel':'grass',A,elev,D,1.226+r()*.814,.67+.589*r(),j%2?0x98ad67:0xa2c28d)
         }
      }
   }
   const soil=0x77664f
   function bank(){
      if(far)return
      const r=k.rng(22672)
      // Weathered ledges skirt the stair, backed with fern and laurel.
      for(let i=0;i<18;i++)for(let h of S){
         const x=RX+.571-.453*i,z=RZ+h*(1.668+.333*r())
         if(x<LX+1.29&&h===-1)continue
         const y=stair0(x),g=ground(x,z)-.172
         const higher=max(.578,y-g+.146)
         ledge(x,g+.166,z,.571+r()*.413,higher,.663,slate,.091*r(),.144*r(),.076)
         if(!near)continue
         const v=z+h*.51
         const lush=i%5!==1
         nursery?.add(lush?'laurel':'grass',x,ground(x,v)-.19,v,1.243+.736*r(),
            (lush?min(1.539,higher+.192):.48)+.421*r(),i%2?0x849865:0x8ea55e)
      }
      for(let j=0;j<12;j++)for(let h of S){
         const x=LX+h*(1.627+r()*.241),z=RZ-lane-j*.392
         if(j>=9&&h<0)continue
         const g=ground(x,z)-.167
         ledge(x,g+.135,z,.539,.62+.433*r(),.595+r()*.368,quarry,.27*r(),.094,.272)
         if(!near)continue
         nursery?.add(j%4?'laurel':'grass',x,g,z,1.492+.566*r(),.619+.693*r(),j%2?0x84a16e:0x91a473)
      }
   }
   function overlookBenches(){
      // Shared colour pass for slats and hardware. Pack small details
      // into one mesh per bench so curved castings stay inexpensive.
      for(let i=0;i<rests.length;i++){
         const {x,z,a}=rests[i]
         G(x,benchY,z,a+pi,()=>phase(function parkBench(){
            const P=[],I=[],C=[]
            const enamel=0x324439,slats=[0x416552,0x315542,0x3d5f4c,0x466251]
            function add(x,y,z,c){
               const q=P.length/3
               P.push(x,y,z);C.push(...tint(c));return q
            }
            function panel(A,B,E,F,c){
               const u=add(...A,c),v=add(...B,c),w=add(...E,c),p=add(...F,c)
               I.push(u,v,w,u,w,p)
            }
            // Variable-width iron profile extruded around the circular
            // arm and the splayed, scalloped foot in a vertical plane.
            function band(x,points,w,loop=false){
               const n=points.length,start=P.length/3
               for(let j=0;j<n;j++){
                  const [y,z,b]=points[j],u=points[loop?(j+n-1)%n:max(j-1,0)]
                  const v=points[loop?(j+1)%n:min(j+1,n-1)]
                  const h=v[0]-u[0],d=v[1]-u[1],r=b/hypot(h,d)
                  for(let t of S)for(let s of S){
                     add(x+s*t*w,y+t*d*r,z-t*h*r,t>0?0x475549:enamel)
                  }
               }
               for(let j=0;j<(loop?n:n-1);j++){
                  const m=start+4*j,p=start+4*((j+1)%n)
                  for(let o=0;o<4;o++){
                     const next=(o+1)%4
                     I.push(m+o,p+o,p+next,m+o,p+next,m+next)
                  }
               }
               if(!loop){
                  const u=start,v=start+(n-1)*4
                  I.push(u,u+1,u+2,u,u+2,u+3,v,v+2,v+1,v,v+3,v+2)
               }
            }
            for(let j=0;j<6;j++){
               const z=.221-j*.083,y=.442-.019*sin(pi*j/5)
               B(0,y,z,1.829,.042,.075,slats[(j+i)%4],lambert)
               if(!full)continue
               for(let s of S){
                  const x=.771*s,Y=y+.0225
                  panel([x-.009,Y,z+.009],[x+.009,Y,z+.009],[x+.009,Y,z-.009],[x-.009,Y,z-.009],0x384437)
                  const u=.911*s,t=u-.157*s
                  panel([u,Y,z+.036],[t,Y,z+.036],[t,Y,z+.033],[u,Y,z+.031],0x998f70)
               }
            }
            for(let j=0;j<5;j++){
               const y=.545+j*.086,z=-.213-j*.021
               B(0,y,z,1.829,.079,.038,slats[(1+j+i)%4],lambert,0,-.239)
               if(!full)continue
               for(let s of S){
                  const x=.771*s
                  panel([x-.009,y-.01,z+.025],[x+.009,y-.01,z+.025],[x+.009,y+.01,z+.02],[x-.009,y+.01,z+.02],0x303929)
               }
               if(j%2===0)panel([-.823,y+.034,z+.014],[.855,y+.034,z+.014],[.81,y+.039,z+.012],[-.741,y+.039,z+.012],0x728064)
            }
            for(let s of S){
               const x=.771*s
               B(x,.389,.014,.059,.056,.483,enamel,metal)
               bar(x,.35,-.177,x,.923,-.319,.045,enamel,metal,true)
               const arc=[],n=full?17:9
               for(let j=0;j<n;j++){
                  const u=j*TAU/n
                  arc.push([.549+.14*cos(u),.008+.179*sin(u),.018+.008*max(0,cos(u))])
               }
               band(x,arc,.024,true)
               for(let t of S){
                  const ends=[[.003,t*.187,.038],[.11,t*.158,.019],[.283,t*.086,.024],[.38,t*.169,.034]]
                  if(full){
                     ends.splice(2,0,[.207,t*.114,.019])
                     ends.splice(4,0,[.329,t*.115,.019])
                  }
                  band(x,ends,.021)
                  B(x,.011,t*.187,.086,.039,.104,0x394238,metal)
               }
               if(!full)continue
               bar(x,.657,-.185,x,.582,-.239,.027,enamel,metal,true)
               bar(x,.398,-.199,0,.743,-.3,.021,enamel,metal,true)
               B(x,.708,.013,.055,.008,.094,0x546654,metal)
            }
            if(full&&i!==4){
               // A flush brass dedication plate with worn fixing heads.
               const z=-.253
               B(0,.802,z,.316,.074,.007,0x967746,metal,0,-.239)
               for(let j=-1;j<=1;j++){
                  const y=.802+.014*j,d=z+.0055-.00341*j,w=j?.087:.12
                  panel([-w,y-.002,d],[w,y-.002,d],[w,y+.002,d-.001],[-w,y+.002,d-.001],0x594c37)
               }
               for(const s of S)B(s*.14,.802,z+.005,.008,.009,.006,0xd1ae68,metal)
            }
            geo(P,I,lambert,null,C)
            if(!i||!k.parent?.userData)return
            // Reserve the entire overlook. Place small conversational
            // pairs and lone onlookers on the others, with heels clear
            // of the feet and a view across the concourse.
            const people=k.parent.userData.diners??=[],e=k.frame().elements
            const pair=i===1||i===5
            for(const u of pair?[-.367,.367]:[.105*sin(i*5)]){
               people.push([e[12]+e[0]*u,e[14]+e[2]*u,a+pi-(pair?.24:0)*Math.sign(u),benchY,.445,
                  false,pair?-.343*Math.sign(u):.097,pair])
            }
         }))
      }
   }
   // Dry leaves settle at changes of slope and along the low edges
   // of the stone treads. The windrows leave the approaches legible.
   function windfall(){
      const f=k.rng(723117),P=[],I=[],C=[]
      function leaf(x,y,z,l,t,col){
         const u=l*cos(t),v=l*sin(t),w=.181+.099*f(),h=.003+l*.072*f(),p=P.length/3
         P.push(x-u*.5,y+h*.6,z+v*.5,x+v*w,y+h,z+u*w,
            x+u*.5,y+h*.34,z-v*.5,x-v*w,y+h*.84,z-u*w,x+u*.093,y,z-v*.093)
         const [a,b,d]=tint(col)
         for(const c of [.92,1.087,.951,.89,.74])C.push(a*c,b*c,d*c)
         I.push(p,p+1,p+4,p+1,p+2,p+4,p+2,p+3,p+4,p+3,p,p+4)
      }
      const shades=[0xb79c5c,0x997045,0x917e42,0xc49b58,0x9a804b,0x728044,0x84915a]
      for(let [a,b] of [[1.007,1.432],[1.71,3.159],[4.297,5.571],[6.172,6.574]]){
         const n=ceil((b-a)*(full?11:4))
         for(let j=0;j<n;j++){
            const drift=mix(a,b,(j+f())/n)
            const amount=2+floor(f()*(full?9:5))
            for(let i=0;i<amount;i++){
               const t=drift+(f()-.5)*.057,r=23.387-1.639*f()**3
               const y=roadY+.014-.012*(r-19.624)/3.857+.003+.003*f()
               leaf(r*sin(t),y,r*cos(t),.059+.084*f(),TAU*f(),shades[floor(f()*shades.length)])
            }
         }
      }
      geo(P,I,lambert,null,C)
      P.length=I.length=C.length=0
      // The lower flight turns through a right angle above the cove.
      // Match the tread centres instead of interpolating terrain.
      for(let j=0;j<(full?22:8);j++){
         const k=j%3!==0,i=1+floor(f()*(k?14:10)),v=(j%2?1:-1)*(.747+.16*f())
         const u=.128*(f()-.5)
         const n=1+floor(f()*3)
         for(let t=0;t<n;t++){
            const w=u+.083*(f()-.5),b=v+.093*(f()-.5)
            const x=k?RX-.393*(i-.5)+w:LX+b,z=k?RZ+b:RZ-lane-.368*(i-.5)+w
            const y=(k?upperT-i*.162:midT-i*.172)+.003+.003*f()
            leaf(x-CX,y,z-CZ,.062+.056*f(),TAU*f(),shades[floor(f()*shades.length)])
         }
      }
      geo(P,I,lambert,null,C)
   }
   function verge(){
      if(far)return
      const r=k.rng(56114)
      // The old curb became a low, sloped granite edge. Keep the cuts
      // for both arms of the drive and the east and northwest walks.
      for(let [a,b] of [[.957,1.486],[1.657,3.177],[4.251,5.588],[6.155,6.659]]){
         const m=ceil((b-a)*24.486/1.391)
         if(!near){
            ring(0,0,[[24.298,roadY-.073],[24.356,roadY+.043],[24.589,roadY+.107],[24.631,roadY-.19]],m,ashlar,quarry,a,b,true)
            continue
         }
         // Backing mortar in the radial cuts. The cap still pitches down
         // toward the carriage circle, and never spans a drive opening.
         ring(0,0,[[24.327,roadY-.059],[24.38,roadY+.031],[24.592,roadY+.076]],m*2,ashlar,0x696256,a,b,true)
         for(let j=0;j<m;j++){
            const u=a+(b-a)*j/m,tilt=.092+r()*.016
            ring(0,0,[[24.298,roadY-.073],[24.356,roadY+.043],[24.566,roadY+tilt],[24.602,roadY+tilt-.009],[24.632,roadY-.181]],2,ashlar,
               j%4?0xaea28c:0xb4a994,u+.00023,a+(b-a)*(j+1)/m-.00023,true)
         }
      }
      for(let a of lampAngles){
         const x=25.248*sin(a),z=25.248*cos(a),h=ground(CX+x,CZ+z)-.173
         G(x,h,z,0,()=>phase(acorn))
      }
   }
   function acorn(){
      const metal=0x373d38
      ring(0,0,[[.219,-.084],[.219,.161],[.171,.197],[.148,.351],[.129,.86],
          [.088,.981],[.087,1.072],[.061,1.117],[.054,2.871],[.122,2.962],[.122,3.081],[.178,3.114]],near?12:7,ironCast,metal)
      const milk=near?mat('glass',{color:0xf4eada,emissive:0x171308,roughness:.24}):0xefe4cd
      ring(0,0,[[.148,3.111],[.227,3.194],[.278,3.312],[.236,3.473],[.131,3.601]],near?11:6,milk)
      ring(0,0,[[.152,3.58],[.152,3.617],[.061,3.66],[.025,3.746]],near?9:5,ironCast,metal)
      if(!near)return
      for(let i=0;i<12;i++){
         const t=i*TAU/12
         bar(.147*sin(t),.17,.147*cos(t),.131*sin(t),.85,.131*cos(t),.011,metal,ironCast)
         if(i%3)continue
         bar(.158*sin(t),3.109,.158*cos(t),.276*sin(t),3.311,.276*cos(t),.008,metal,ironCast)
         bar(.276*sin(t),3.311,.276*cos(t),.128*sin(t),3.615,.128*cos(t),.008,metal,ironCast)
      }
      for(let [p,y]of [[.114,.97],[.071,1.19],[.076,2.783],[.161,3.107],[.284,3.319]])
         token(post,0,y,0,p,.031,p,metal,ironCast)
   }
   function border(){
      const r=k.rng(221596),hedge=k.rng(191492)
      for(let [a,b]of [[.926,1.502],[1.647,3.161],[4.281,5.538],[6.149,6.594]]){
         const m=ceil((b-a)*24.592/1.117)
         for(let j=0;j<m;j++){
            const t=mix(a,b,(j+.5)/m),w=25.621+r()*.24
            const x=w*sin(t),z=w*cos(t),v=ground(CX+x,CZ+z)-.186
            const h=.328+r()*.463+.227*sin(3.1*t)*sin(2.1*t)
            nursery.add(j%5?'laurel':'grass',x,v,z,1.37+.697*r(),h+.102,j%5?0x9abd78:0xa6bc7c)
            if(j%3===0)nursery.add('grass',.977*x,v-.024,.977*z,.711,.392,0xb7c187)
         }
         // Double drifts of glossy laurel behind lower grass tufts.
         // Leave a generous opening on the approach to every path.
         const count=ceil((b-a-.137)*26.72/1.312)
         for(let j=0;j<count;j++){
            const t=mix(a+.071,b-.071,(j+hedge())/count)
            const r=26.773+hedge()*1.344,x=r*sin(t),z=r*cos(t)
            const h=.658+hedge()*.644+.376*(1+sin(9.5*t))*.5
            nursery.add('laurel',x,ground(CX+x,CZ+z)-.154,z,1.67+hedge()*.82,h,
               j%4?0x789866:0x8eae68,{aspect:.803})
            if(hedge()>.477)continue
            const u=t+.011,w=24.978+.416*hedge(),p=w*sin(u),q=w*cos(u)
            nursery.add('grass',p,ground(CX+p,CZ+q)-.14,q,.692+hedge()*.34,.352+.326*hedge(),
               j%3?0xa6b672:0x92a877)
         }
      }
   }
   // Open-backed pedicabs against the northwest curb. No fare cards,
   // registration plates or branded marks are reproduced.
   function rickshaw(col,i){
      const rubber=0x282522,frame=0x373533,hide=0x362d29,canvas=i===2?0x6d2c25:0x232523
      const tire=new T.TorusGeometry(1,.087,near?5:3,near?21:11)
      const rim=new T.TorusGeometry(.876,.023,3,near?22:12)
      const rope=(a,b,r=.012,c=frame,m=metal)=>bar(...a,...b,r,c,m)
      function wheel(x,z,r){
         token(tire,x,r,z,r,r,r,rubber,lambert,HALF)
         if(!near)return
         token(rim,x,r,z,r,r,r,0xafb3b1,metal,HALF)
         token(post,x,r,z,.034,.124,.034,steel,metal,0,0,HALF)
         for(let j=0;j<(full?16:9);j++){
            const t=j*TAU/(full?16:9),u=x+(j%2?.031:-.031)
            rope([u,r,z],[x,r+.872*r*sin(t),z+.872*r*cos(t)],.00184,chrome)
         }
      }
      for(let h of S)wheel(h*.593,-.548,.331)
      wheel(0,.999,.348)
      B(0,.545,-.531,.984,.207,.591,col,metal)
      B(0,.737,-.579,1.042,.169,.461,hide,lambert,0,.019)
      B(0,.937,-.823,1.014,.527,.118,hide,lambert,0,-.125)
      B(0,.337,-.153,1.012,.053,.484,col,metal)
      B(0,.358,-.182,1.005,.032,.463,rubber,lambert)
      rope([0,.364,.29],[0,.94,.25],.028,col)
      rope([0,.351,.29],[0,.722,.862],.031,col)
      rope([0,.822,.25],[0,.803,.846],.022,col)
      rope([0,.572,.89],[0,1.169,.784],.028,chrome)
      rope([-.346,1.163,.749],[.346,1.163,.749],.017,chrome)
      dot(0,.989,.229,.132,.047,.192,hide,lambert)
      const hood=(u,v)=>[u*(.529+.061*v),1.849+.109*(1-u*u)+.027*sin(pi*v)-.085*v,-1.028+v*.986]
      const P=[],I=[],C=[],n=near?8:3
      for(let j=0;j<=n;j++)for(let r=0;r<=n;r++){
         const t=P.length/3,u=-1+2*r/n,v=j/n
         P.push(...hood(u,v));C.push(...tint(r%2?canvas:0x252528))
         if(r&&j)I.push(t-n-2,t-n-1,t,t-n-2,t,t-1)
      }
      geo(P,I,lambert||canvas,null,C)
      const windowPt=(a,v)=>{
         const [x,y,z]=hood(a,0)
         return [x,mix(1.124,y,v),mix(-.918,z,v)]
      }
      // Curved clear opening through the black backcloth
      for(let q=0;q<n*2;q++){
         const a=TAU*q/(2*n),b=TAU*(q+1)/(2*n)
         const shade=t=>windowPt(.529*sin(t),.434+.247*cos(t))
         const cloth=t=>{
            const d=1/max(abs(sin(t)),abs(cos(t)))
            return windowPt(sin(t)*d,.5+.5*cos(t)*d)
         }
         quad(shade(a),shade(b),cloth(b),cloth(a),lambert||canvas,null,canvas)
         if(near)rope(shade(a),shade(b),.007,col)
      }
      for(let h of S){
         const seat=[h*.546,.847,-.364],back=[h*.535,1.181,-.845]
         const tip=hood(h,1),start=hood(h,0)
         rope(seat,tip,.018,frame)
         rope(seat,start,.016,frame)
         rope(seat,back,.023,frame)
         rope(start,tip,.016,col)
         rope([h*.592,.331,-.548],[h*.357,.332,-.541],.031,frame)
         rope([h*.491,.351,-.498],[0,.351,.281],.024,col)
         rope([h*.481,.674,-.811],[0,.524,.268],.023,col)
         rope([h*.067,.345,1.001],[h*.045,.765,.845],.019,col)
         if(!near)continue
         quad(back,start,hood(h,.318),[h*.551,.964,-.576],lambert,null,canvas)
         rope(back,[h*.543,.331,-.849],.021,col)
         rope([h*.543,.331,-.849],[h*.536,.334,.013],.021,col)
         rope([h*.355,1.162,.754],[h*.219,1.163,.768],.023,hide)
         rope([h*.302,1.144,.719],[h*.141,.968,.887],.003,rubber)
         rope([h*.141,.968,.887],[h*.028,.667,.866],.003,rubber)
         B(h*.414,.611,-.861,.078,.046,.024,0xdc291c,flash)
         B(h*.113,.341+.126*h,.277,.082,.032,.088,hide,lambert)
         rope([0,.344,.277],[h*.089,.341+.126*h,.277],.012,chrome)
         B(h*.528,.861,-.567,.068,.074,.542,hide,lambert)
      }
      if(near){
         for(let j=0;j<n;j++){
            rope(hood(-1+2*j/n,1),hood(-1+2*(j+1)/n,1),.013,col)
            const x=-.42+.12*j
            B(x,.938,-.763,.004,.42,.008,0x6f6054,lambert,0,-.125)
         }
         token(post,0,.343,.276,.094,.043,.094,frame,metal,0,0,HALF)
         rope([.047,.32,.276],[.317,.319,-.566],.006,steel)
         rope([.053,.375,.269],[.322,.372,-.562],.006,steel)
         dot(0,.941,.887,.042,.047,.037,chrome,flash)
      }
      tire.dispose();rim.dispose()
   }
   phase(surface);phase(weathered)
   G(OX,0,OZ,A,()=>{
      G(CX,0,CZ,0,()=>{
         phase(circle);phase(trough);phase(standard)
         for(let i=0;i<8;i++)G(0,flagY+postLift,0,TAU*i/8,()=>phase(function globe(){
           k.frame().scale(V.set(bracket,postRise,bracket))
           crocket(i)
         }))
         phase(water);phase(verge)
         if(near){phase(overlookBenches);phase(windfall)}
         if(nursery)phase(border)
      })
      if(!far)taxi.forEach(([x,z,a,col],i)=>G(x,hill(x,z),z,a,()=>phase(function cab(){rickshaw(col,i)})))
      phase(landing);phase(path);phase(bank)
      G(DX,0,DZ,DA,()=>{phase(shelter);phase(roof);phase(outcrop);phase(lakeTree)})
      if(nursery)phase(function shoreGarden(){nursery.flush()})
   })
 }
 // Ground level at the fountain differs from the lower cove. Local
 // coordinates include both survey origins so everyone stands on the disk.
 const visitor=(x,z,yaw)=>({x:x+CX-X0,z:z+CZ-Z0,y:hill(CX+x,CZ+z),yaw})
 const exteriorGuests=[
   [-4.089,-1.957,1.119,'view'],[-4.442,-.972,1.642,'phone'],
   [3.731,-2.604,-.762,'view'],[-12.553,-16.412,3.073,'browse'],
   [-5.576,-19.064,-2.784,'phone'],[11.138,-17.991,-.694,'view'],
   [-19.153,2.074,1.622,'coffee'],[17.427,8.334,-1.186,'view']
 ].map(([x,z,yaw,role])=>({...visitor(x,z,yaw),role}))
 const exteriorGroups=[
   [5.921,3.744,.613,2],[-15.364,-12.237,-.961,3],
   [8.524,-8.275,.431,2],[-7.922,13.241,-.822,2]
 ].map(([x,z,yaw,size])=>({...visitor(x,z,yaw),size}))
 ;(window.Landmarks||={}).cherryHill={label:'Cherry Hill Fountain and Wagner Cove',
   lon:-73.97287882184224,lat:40.7747772641478,north:29,absoluteY:true,
   w:124,depth:96,h:31,bins:[],nearRange:96,midRange:270,
   phased:true,phaseMid:true,phaseFar:true,init,build,walk,block,relief,
   seats,exteriorGuests,exteriorGroups,maskTree,maskFurniture,groundDelta,landingClearance,
   park:{turf:[-1159,-6228,-1020,-6109],local:park,grass}}
})()
