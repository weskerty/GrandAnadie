// Shared public courts and landscape at the Smith Houses.
;(()=>{
'use strict'
const {sin,cos,min,max,hypot,abs,round,floor,PI:pi,atan2}=Math
const hpi=pi*.5,tau=pi*2,both=[-1,1]
// World metres. The sidewalk survey is already higher than the lawn:
// preserve the exact circular intersections and the original pedestrian
// network by setting the soil within the reveal of its existing kerbs.
const parcels=[
   [[778,944],[939,812],[947,808],[994,852],[954,891],[926,920],[917,931],[908.55,939],[908.98,950],
      [917,962],[974,1019],[972,1037],[931,1075],[901,1102],[870,1096],[828,1093],[821,1098],
      [781,1101],[776,1068]],
   [[776,1103],[810,1106],[821,1099],[861,1102],[858,1132],[838,1133],[837,1161],[780,1146]],
   [[973,1047],[996,1066],[1011,1080],[972,1121],[936,1084]],
   [[979,1129],[1010,1157],[986,1195],[879,1170],[882,1159],[937,1174],[944,1142],[926,1124],[917,1117],[922,1102],[934,1089],[946,1100]],
   [[994,1028],[1048.5,992.11],[1073,1011],[1034,1056],[1023,1058],[1021,1045],[1004,1043]],
   [[1071,1029],[1122,980],[1158,1019],[1122,1054],[1098,1055],[1097,1041],[1080,1036]],
   [[1069,1046],[1083,1038],[1094,1042],[1094,1052],[1099,1057],[1087,1065]]
]
// Twelve lobby walks terminate at the mapped sidewalks. The deep V at
// 46 Madison already opens on one of the paths. Keep its paving intact.
const entries=[
   [1124.99,1012.792,1135.19,1003.023],
   [1043.895,1030.554,1053.118,1040.088],
   [985.109,1085.92,998.348,1100.18],
   [968.577,1165.155,948.584,1184.691],
   [893.222,1064.992,879.523,1048.119],
   [828.497,1119.575,811.826,1099.691],
   [802.585,1073.238,818.123,1093.684],
   [812.022,971.469,838.93,947.226],
   [896.616,995.261,881.796,1007.121],
   [845.977,932.172,836.997,940.971],
   [895.778,890.951,895.167,891.545],
   [954.789,840.409,966.078,829.339]
]
function axis(x,z,a){
   const c=cos(a),s=sin(a)
   const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
   return {x,z,a,c,s,at,local:(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]}
}
function rect(f,w,d,u=0,v=0){
   return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>f.at(u+i*w*.5,v+j*d*.5))
}
function path([x,z,u,v],w=3.786){
   const d=hypot(u-x,v-z),f=axis(x,z,atan2(u-x,v-z))
   return {...f,w,d,p:rect(f,w,d+.217,0,(d-.211)*.5)}
}
const links=entries.map(a=>path(a))
// 2022 and 2024 orthophotos show the two half-court keys, and a
// separate green multipurpose pad on the southeast side facing Wagner.
const courts=[
   {...axis(894.997,1146.49,-.234),w:14.423,d:15.651},
   {...axis(910.448,1126.448,.818-pi),w:14.638,d:15.557},
   {...axis(923.341,1158.688,-.236),w:17.184,d:17.413}
]
const courtYard=[[883.36,1147.08],[887.21,1132.19],[890.87,1124.73],[904.67,1111.48],[929.93,1134.744],[941.44,1145.669],
  [940.36,1159.26],[936.72,1172.69],[882.571,1159.232]]
const benches=[
   [849.97,993.31,.041],[861.146,995.712,.068],[809.64,1019.47,1.427],[821.13,1023.66,-1.734],
   [872.02,1025.327,-1.491],[859.993,1041.27,3.078],[865.155,955.26,1.284],[853.504,1079.17,-1.672],
   [876.117,902.93,-1.079],[874.598,911.87,-1.38],[890.846,917.846,2.928],
   [838.952,1088.43,.097],[874.151,1090.82,.114],[902.559,1015.731,.095],
   [941.25,1145.82,-1.821],[907.73,1163.63,2.909],[902.428,1153.614,-1.818],
   [970.077,1111.035,.739],[980.653,1186.237,-.211],[1100.348,1032.218,2.982]
]

const P1=axis(993.31,1126.46,.765),P2=axis(839,1132.93,-.126)
const bays=[
   [P1,3,2.64,32,1],[P1,2.64,13.417,19,-1],[P1,2.64,18.713,19,1],[P1,3.104,28.627,19,-1],
   [P2,4.261,1.64,10,1],[P2,3.36,14.665,11,-1]
]
const lots=[rect(P1,92.379,17.115,46.171,7.7915),rect(P1,55.845,15.073,27.903,23.8855),rect(P2,34.26,20.201,17.096,7.854)]
const cars=[]
for(const [f,start,v,n,s] of bays)for(let i=0;i<n;i++){
   const r=.5+.5*sin((i+1.4478)*(v*.55684+18.8426)+i*i*.3198)
   if(r<.427||f===P1&&n===32&&(i===22||i===23))continue
   const a=f.a+hpi*(r>.6798?s:-s)+.043*sin(i*4.723)
   const t=f.at(start+i*2.714+.146*cos(v+2.177*i),v+.191*sin(i))
   cars.push([...t,a])
}

const grove=[
   [914.24,839.71],[946.76,815.72],[953.46,831.68],[954.56,822.04],[966.65,839.15],[868.93,878.24],
   [881.24,864.79],[895.46,856.76],[905.21,856.94],[917.6,852.35],[926.33,857.42],[931.76,865.09],
   [942.64,876.34],[955.22,874.74],[980.79,851.34],[831.97,907.77],[854.92,911.94],[858.22,888.48],
   [868.67,898.43],[870.79,913.58],[884.92,895],[886.95,919.62],[890.77,904.75],[908.87,915.31],
   [924.5,907.96],[928.72,880.89],[932.24,899.63],[936.81,889.61],[787.22,946.6],[796.34,949.38],
   [797.82,938.12],[807,937],[812.49,945.18],[817.92,920.25],[823.41,952.49],[827.99,942.42],
   [828.71,928.88],[837.94,957.45],[844.08,942.55],[871.65,945.32],[877.09,922],[885.6,948.63],
   [887.22,939.01],[898.5,931.52],[796.08,960.42],[818.5,996.72],[824.03,966.37],[833.64,992.66],
   [834.69,972.26],[844.23,986.88],[848.88,972.43],[855.14,962.21],[858.67,973.99],[859,987.31],
   [866.43,980.33],[867.88,994.39],[880.09,972.31],[886.22,996.27],[916.56,977.3],[922.73,985.07],
   [1050.81,998.22],[1118.06,990.66],[780.11,1036.56],[782.59,1026.46],[788.68,1011.61],[794.41,1021.41],
   [796.34,1039.49],[803.7,1004.83],[804.32,1015.88],[808.41,1028.65],[817.83,1021.28],[831,1013],
   [832.33,1021.33],[833.67,1029.67],[835,1038],[841.9,1013.8],[847.72,1005.93],[848.03,1031.45],
   [849.44,1020.16],[857,1038],[858.33,1028.67],[859.67,1019.33],[861,1010],[867.15,1032.96],
   [870.3,1004.06],[877.18,1027.53],[878.47,1013.13],[890.78,1033.06],[892.65,1004.84],[901,1024],
   [908.74,1038.5],[912.5,1026.5],[914.54,1013.38],[916.58,1004.51],[923.27,1017.69],[924,1029],
   [929.95,1001.02],[933.35,1016.32],[942.88,1035.34],[943.81,1004.68],[947.17,1016.43],[950.31,1025.22],
   [962.2,1024.46],[962.21,1035.99],[1003.21,1036.57],[1016.4,1038.84],[1031.75,1010.95],[1057.32,1008.71],
   [1069.16,1013.71],[1075.72,1031.54],[1088.63,1021.66],[1096.15,1029.2],[1109.79,1028.57],[1132.69,1036.27],
   [812.07,1041.7],[817.5,1078],[819,1048],[825.15,1071.16],[826.98,1056],[835,1070.06],
   [836.46,1058.66],[841.52,1077.24],[845.02,1040.98],[846.92,1058.99],[850.24,1073.43],[858.99,1068.9],
   [860.84,1055.35],[869.54,1069.19],[871.02,1041.69],[879.83,1061.18],[887.86,1047.16],[913.72,1051.46],
   [920.27,1040.5],[927.47,1050.83],[928.77,1061.76],[931.69,1071.52],[937.44,1053.58],[943.41,1062.09],
   [946.43,1044.36],[951.23,1056],[955.9,1044.83],[956.59,1064.16],[968.7,1071.93],[972.95,1048.92],
   [995.2,1065.47],[1024.63,1053.7],[1077.36,1043.21],[1082.69,1057],[1093.31,1043.63],[1097.98,1053],
   [1106.86,1040.22],[1113.93,1049.74],[778.94,1081.48],[781.62,1097.85],[782,1115],[796.5,1118.56],
   [800.28,1096.33],[805.03,1084.18],[808.98,1116.58],[823.5,1090],[825.01,1099.52],[835,1087],
   [843.5,1087.5],[850.94,1108.5],[852,1088],[858.75,1082.28],[868.31,1089.33],[880.98,1087.02],
   [892.77,1100.36],[924.94,1106.24],[934.33,1108],[934.62,1097.05],[936.71,1117.53],[949.92,1083.69],
   [954.07,1108.24],[960.45,1098.6],[965.95,1106.64],[978.81,1110.28],[987.34,1094.7],[998.73,1092.08],
   [1008.97,1080.88],[780,1123],[780.69,1140.4],[792.26,1138.92],[794.57,1128],[802.38,1132.62],
   [809,1148],[811.93,1137.6],[835.22,1153.39],[923.04,1121.61],[934.76,1126.69],[939,1135],
   [946,1131],[946.67,1120],[946.72,1148.43],[953,1127],[958.53,1144.49],[959,1132],
   [960,1123],[975.22,1128.75],[980.43,1140.87],[988.31,1147.55],[996.52,1154.1],[883.91,1166.12],
   [901.25,1168.5],[925.45,1173.36],[942.92,1168.39],[949,1178],[958.71,1168.24],[961,1181],
   [990.51,1173.91],[1001.74,1163.6]
]

// Exterior hardscape shares the exact city TIN. All overlays live in
// distinct strata between the undetailed yard (-.19) and roadway (-.145).
const soil=-.164,lotLevel=-.163,courtLevel=-.154,paving=-.151
function quad(k,p,m,y,uv=(x,z)=>[x,z],independent=false){
   const {T}=k,P=[],U=[],I=[]
   const path=p.map(([x,z])=>new T.Vector2(x,z))
   const tri=T.ShapeUtils.triangulateShape(path,[])
   const h=k.height||(()=>0)
   function emit(a){
      const i=P.length/3
      for(const [x,z] of a){P.push(x,h(x,z)+y,z);U.push(...uv(x,z))}
      for(let j=2;j<a.length;j++)I.push(i,i+j,i+j-1)
   }
   for(const [a,b,c] of tri){
      const face=[p[a],p[b],p[c]]
      if(h.polygon)h.polygon(face,emit)
      else emit(face)
   }
   const geo=new T.BufferGeometry()
   geo.setIndex(I)
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   if(independent){
      geo.computeVertexNormals()
      const plate=new T.Mesh(geo,m)
      plate.receiveShadow=true;plate.name='Smith Houses · South Street lot'
      plate.matrixAutoUpdate=false;k.parent.add(plate)
   }else k.add(geo,m)
   return geo
}
function palette(k,stage){
   const {T,shared}=k
   if(shared.smithGround)return shared.smithGround
   const lit=(map,roughness=.884)=>new T.MeshStandardMaterial({map,roughness})
   const land={},dice=k.rng(1981)
   function surface(id,n,w,h,draw,span){
      let seed=76129
      const tone=pixels=>{
         for(let i=0;i<pixels.length;i+=4){
            seed=Math.imul(seed,1664525)+1013904223|0
            const t=((seed>>>24)+(seed>>>13&255)-255)*n/255
            pixels[i]+=t;pixels[i+1]+=t;pixels[i+2]+=t
         }
      }
      const m=k.paintedSurface?k.paintedSurface(shared,'smith'+id,w,h,draw,tone):lit(k.tex(w,h,draw))
      if(span){m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(1/span,1/span)}
      return m
   }
   land.turf=surface('Turf',58,320,320,(ctx,w,h)=>{
      ctx.fillStyle='#748248';ctx.fillRect(0,0,w,h)
      for(let i=0;i<447;i++){
         ctx.fillStyle=['#eec3711f','#3437171f','#59724544','#2244213b'][i%4]
         ctx.beginPath();ctx.arc(dice()*w,dice()*h,2+dice()*18,0,tau);ctx.fill()
      }
      for(let i=0;i<1009;i++){
         const x=dice()*w,y=dice()*h
         ctx.strokeStyle=i%3?'#263f164d':'#ceb77452'
         ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2*dice()-1,y-2.772*dice());ctx.stroke()
      }
   },4.327)
   land.turf.customProgramCacheKey=()=>'SM meadow 1'
   land.turf.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 smFields=texture2D(map,vMapUv.yx*vec2(.218,.171)).rgb;
         vec3 smSprigs=texture2D(map,vMapUv*4.316).rgb;
         float smWave=.5+.25*sin(vMapUv.y*1.44-.931*vMapUv.x)+.25*sin(vMapUv.x*1.456+.213*vMapUv.y);
         diffuseColor.rgb*=.687+.77*smFields.grg+.826*smSprigs.grg+.172*smWave;
      `)
   }
   land.walk=surface('Approach',27,384,384,(c,w,h)=>{
      c.fillStyle='#615850';c.fillRect(0,0,w,h)
      for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128){
         c.fillStyle=['#b6afa1','#bab3a9','#b0a597'][floor(dice()*3)]
         c.fillRect(x+.64,y+.64,126.891,126.891)
         c.fillStyle='#dacfc785';c.fillRect(x+1,y+1.061,125,.818);c.fillRect(x+1,y+1,.779,125)
      }
   },4.214)
   land.tar=surface('Asphalt',44,224,224,(c,w,h)=>{
      c.fillStyle='#625e5e';c.fillRect(0,0,w,h)
      for(let i=0;i<141;i++){
         c.fillStyle=i%2?'#36281419':'#9984721d'
         c.beginPath();c.arc(dice()*w,dice()*h,6+dice()*18,0,tau);c.fill()
      }
   },5.67)
   land.keys=surface('Key',31,480,512,(c,w,h)=>{
      c.fillStyle='#a68361';c.fillRect(0,0,w,h)
      c.strokeStyle='#dac8aa';c.lineWidth=2.68;c.strokeRect(3,4,w-6,h-8)
      const ring=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
      c.fillStyle='#a15340';c.fillRect(0,179,177,154)
      c.beginPath();c.arc(177,256,77,0,tau);c.fill()
      c.beginPath();c.arc(w,256,58,0,tau);c.fill()
      c.globalAlpha=.496;c.strokeRect(3,179,174,154);ring(177,256,77);ring(w,256,58)
      c.beginPath();c.arc(49,256,215,-hpi,hpi);c.stroke();c.globalAlpha=1
   })
   land.green=surface('Pad',29,352,352,(c,w,h)=>{
      c.fillStyle='#97754c';c.fillRect(0,0,w,h)
      c.fillStyle='#416652';c.beginPath()
      c.moveTo(22,6);c.lineTo(w-21,6);c.lineTo(w-6,21);c.lineTo(w-6,h-21);c.lineTo(w-21,h-6)
      c.lineTo(22,h-6);c.lineTo(6,h-22);c.lineTo(6,22);c.closePath()
      c.fill();c.strokeStyle='#d6cbaf';c.lineWidth=2.872;c.stroke()
      c.fillStyle='#7c573c';c.beginPath();c.arc(w*.5,h*.5,31.4,0,tau);c.fill();c.stroke()
      c.fillStyle='#e1d5b6';c.fillRect(w*.5-2,h*.5-2,4,4)
   })
   stage(function smithBackstop(){
      const map=k.tex(192,192,(c,w,h)=>{
         c.strokeStyle='#40514d';c.lineWidth=1.141
         for(let i=-8;i<16;i++){
            c.beginPath();c.moveTo(24*i,0);c.lineTo(24*i+w,h);c.stroke()
            c.beginPath();c.moveTo(24*i,0);c.lineTo(24*i-w,h);c.stroke()
         }
      })
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(1/.898,1/.884)
      land.net=new T.MeshStandardMaterial({side:T.DoubleSide,map,alphaTest:.274,roughness:.457})
      land.opal=new T.MeshStandardMaterial({color:0xc9c2ac,roughness:.46,emissive:0x887955})
      const sprig=k.tex(128,128,(c,w,h)=>{
         const rng=k.rng(2171)
         for(let j=0;j<34;j++){
            const x=64+(rng()-.5)*81,u=rng()*.77+.199
            const a=1-u,v=122-108*u,y=v+(x-64)**2*.035
            const t=.063*cos(.5*j)
            c.strokeStyle='#665742';c.lineWidth=1.314
            c.beginPath();c.moveTo(64,126);c.quadraticCurveTo(64+3*t,71+34*a,x,y);c.stroke()
            for(let n=0;n<5;n++){
               const r=1-.187*n,b=64+(x-64)*r,V=126-(126-y)*r
               const q=(n%2?-1:1)*(.47+.921*rng()),length=6.428+rng()*7.17
               c.save();c.translate(b,V);c.rotate(q)
               c.fillStyle=['#cac7ad','#e4e2cb','#e4e2cd','#f5f4e1','#b4c193'][floor(rng()*5)]
               c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-length*.31,.3,-length)
               c.quadraticCurveTo(-6,-length*.417,0,0);c.fill()
               c.strokeStyle='#879164';c.lineWidth=.882
               c.beginPath();c.moveTo(0,0);c.lineTo(.36,-length*.823);c.stroke()
               c.restore()
            }
         }
      })
      land.sprigs=new T.MeshStandardMaterial({map:sprig,vertexColors:true,alphaTest:.331,roughness:.814,side:T.DoubleSide})
   })
   stage(function smithReady(){shared.smithGround=land})
   return land
}
function stripe(k,f,x,z,w,d,y,color){
   quad(k,rect(f,w,d,x,z),color,y)
}
function parking(k,m,near){
   let owner
   for(const a of lots){
      const first=near&&!owner
      const g=quad(k,a,m.tar,lotLevel,undefined,first)
      if(first)owner=g
   }
   if(near&&k.world?.motion?.v?.lot){
      const slots=cars.map(([x,z,a])=>({x,z,dir:a+hpi,width:2.25,depth:4.98,y:k.height(x,z)+lotLevel,follow:true}))
      const release=k.world.motion.v.lot(slots)
      if(release)owner.addEventListener('dispose',release)
   }
   for(const [f,start,v,n,s] of bays){
      for(let i=0;i<=n;i++){
         if(f===P1&&n===32&&i===23)continue
         const u=start+2.714*(i-.5)
         stripe(k,f,u,v,.091,4.803,-.151,0xb7b098)
         if(near&&i<n&&i%2===0&&f===P1&&n!==32){
            const [x,z]=f.at(u+1.354,v-s*2.371)
            k.box(x,k.height(x,z)-.109,z,1.641,.126,.162,0x949083,f.a)
         }
      }
   }
}

// Broken runs of ball-stop mesh leave access at the south and east
// corners. A V-shaped screen stands behind the small baseball infield.
const fences=[
   [885.242,1149.82,888.187,1137.24,3.18],[888.187,1137.24,890.971,1131.92,3.18],
   [890.971,1131.92,897.328,1123.791,3.18],[897.328,1123.791,907.198,1115.347,3.18],
   [907.198,1115.347,910.167,1113.613,3.18],[910.167,1113.613,921.468,1123.613,3.18],
   [884.016,1161.571,929.677,1172.462,2.746],
   [929.677,1172.462,934.265,1173.411,4.693],[934.265,1173.411,936.911,1170.106,4.693],
   [936.911,1170.106,939.452,1157.106,4.693]
].map(([x,z,u,v,h])=>({...axis((x+u)*.5,(z+v)*.5,atan2(z-v,u-x)),r:hypot(u-x,v-z)*.5,h}))
const lamps=[
   [834.73,1018.968],[818.82,1027.62],[846.81,989],[855.32,979.91],[915.922,1026.378],
   [860.39,1077.96],[872.07,1060.46],[820.198,1139.628],[881.54,913.23],[895.854,909.578],
   [950.58,1171.76],[945.19,1154.86],[981.052,1107.668],[960.74,1092.556],[1018.806,1036.39]
]
const borders=[
   [2,-1,2.783,10.29],[2,1,2.978,7.229],[3,-1,2.911,9.521],[3,1,2.9,12.16],
   [7,-1,3.387,8.543],[7,1,3.05,8.148],[8,-1,3.021,9.117],[8,1,3.192,7.934],
   [1,1,2.942,6.385],[1,-1,3.04,7.81],[6,1,2.846,8.329],[6,-1,2.845,6.347],
   [5,-1,2.937,8.733],[4,-1,3.203,6.323],[4,1,3.136,7.271],[11,1,3.366,6.133]
]
function backstop(k,f,material){
   const {rod:R,box:B,plane:P}=k
   const n=round(f.r/1.619)+1
   let a
   for(let i=0;i<=n;i++){
      const [x,z]=f.at(f.r*(2*i/n-1),0),y=k.height(x,z)+courtLevel
      R(x,y-.061,z,x,y+f.h+.06,z,.039,0x414645,7)
      if(i){
         const [u,l,v]=a,w=hypot(x-u,z-v)
         for(let t of [.111,f.h])R(x,y+t,z,u,l+t,v,.027,0x4a554f,6)
         const H=f.h-.068
         const g=new k.T.PlaneGeometry(w,H),p=g.attributes.position
         for(let j=0;j<4;j++)p.setY(j,p.getY(j)+(j%2?.5:-.5)*(y-l))
         p.needsUpdate=true
         k.add(g,material,new k.T.Matrix4().makeRotationY(f.a).setPosition((x+u)*.5,(y+l+f.h)*.5+.032,(z+v)*.5),w,H)
      }
      a=[x,y,z]
   }
}
function parkLights(k,m){
   const {rod:R,box:B}=k,iron=0x33463f
   for(const [x,z] of lamps){
      const y=k.height(x,z)+soil
      R(x,y-.08,z,x,y+4.531,z,.062,iron)
      R(x,y-.052,z,x,y+.616,z,.104,iron)
      R(x,y+.551,z,x,y+.649,z,.129,0x53615b)
      R(x,y+4.361,z,x,y+4.423,z,.122,iron)
      R(x,y+4.529,z,x,y+4.593,z,.193,iron)
      R(x,y+4.594,z,x,y+4.944,z,.163,m.opal)
      R(x,y+4.931,z,x,y+5.013,z,.239,iron)
      R(x,y+5.004,z,x,y+5.088,z,.108,iron)
   }
}
function shrub(k,m,patch,dice){
   const [i,side,from,to]=patch,f=links[i]
   const {T}=k
   const coordinates=[],normals=[],colors=[],uv=[],indices=[]
   const color=new T.Color(),h=k.height
   for(let t=from;t<to;t+=.419+.24*dice()){
      const [x,z]=f.at(side*(2.742+.337*(dice()-.5)),t)
      const y=h(x,z)+soil
      const height=.49+.173*dice()
      for(let j=0;j<30;j++){
         const a=j*2.176+1.246*dice(),r=sin(a),s=cos(a)
         const up=dice()*.966,W=.14+.119*dice(),d=.352*Math.sqrt(1-up*up)
         const u=x+d*r,v=z+d*s,tip=height*(.358+.718*up)
         const cells=coordinates.length/3
         color.setHex([0x3c5927,0x4d6828,0x3e4a22,0x536538,0x4f672c,0x5d7646][floor(dice()*6)])
         color.multiplyScalar(.754+.526*up)
         const l=u-r*.174,w=v-s*.174
         coordinates.push(l,y+.072,w,u+W*s,y+tip*.775,v-W*r,u+.091*r,y+tip+.023,v+.091*s,u-W*s,y+tip*.719,v+W*r)
         uv.push(.5,0,1,.531,.5,1,0,.531)
         for(let q of [.49,1.103,1.585,1.174]){
            colors.push(color.r*q,color.g*q,color.b*q)
            normals.push(r,.179+.856*up,s)
         }
         indices.push(cells,cells+1,cells+2,cells,cells+2,cells+3)
      }
   }
   const g=new T.BufferGeometry()
   for(let [name,a] of [['position',coordinates],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(a,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices);k.add(g,m.sprigs)
}
const benchFrames=benches.map(a=>axis(...a))
function hoop(k,f,near){
   const {box:B,plane:P,rod:R,group:G}=k
   const steel=0x64706e,wire=0x454e4d,rim=0xa44f2f
   const [x,z]=f.at(-f.w*.5-.831,0)
   G(x,k.height(x,z)+courtLevel,z,f.a,()=>{
      B(0,1.732,0,.162,3.588,.158,steel)
      B(.97,3.409,0,2.091,.109,.109,steel)
      R(0,2.278,0,1.513,3.389,0,.061,steel,6)
      B(1.876,3.516,0,.087,1.062,1.809,0xc0c0b2)
      if(!near)return
      B(0,.115,0,.331,.336,.326,wire)
      for(let s of both){
         R(.021,2.931,.003,1.84,3.56,s*.65,.035,steel,6)
         B(1.919,3.51,s*.313,.026,.493,.039,rim)
         B(1.919,3.51+s*.23,0,.023,.038,.596,rim)
         B(1.92,3.51,s*.861,.032,1.022,.034,wire)
      }
      B(1.962,3.112,0,.106,.145,.176,rim)
      const a=2.207
      for(let i=0;i<16;i++){
         const u=i*tau/16,v=u+tau/16
         R(a+.224*cos(u),3.079,.224*sin(u),a+.224*cos(v),3.079,.224*sin(v),.015,rim,5)
         if(i%2)R(a+.227*cos(u),3.075,.227*sin(u),a+.143*cos(v),2.803,.143*sin(v),.0054,0xbdb7a6,4)
      }
   })
}
function furniture(k){
   const {group:G,rod:R,box:B}=k
   const frame=0x35413c,plank=0x805337
   for(const [i,f] of benchFrames.entries())G(f.x,k.height(f.x,f.z)+soil,f.z,f.a,()=>{
      for(const s of both){
         const x=s*.783
         B(x,.204,0,.084,.544,.363,frame)
         B(x,.409,.017,.079,.047,.548,frame)
         B(x,.653,-.253,.072,.488,.067,frame,0,-.102)
         B(x,.086,0,.156,.079,.46,frame)
         R(x,.642,-.221,x,.642,.192,.024,frame,6)
         R(x,.641,.192,x,.426,.192,.023,frame,6)
      }
      for(let j=0;j<5;j++)B(0,.448,-.183+.103*j,2.056,.043,.092,(i+j)%3?plank:0x714d35)
      for(let j=0;j<3;j++)B(0,.588+.111*j,-.215-.012*j,2.064,.096,.046,(i+j)%2?plank:0x885e3e,0,-.102)
   })
}
// Contact softening comes from the same slope-adapted mesh as the
// landscape. Dissolve the leaf litter and loose fescue into the lawn.
function skirts(k,rows){
   const {T}=k,random=k.rng(10657+floor(rows[0][0]*1023))
   const pos=[],col=[],norm=[],idx=[]
   for(const [x,y,z,h,r] of rows){
      const d=min(1.17,.143*r+.373)
      const contact=k.height(x,z)+soil+.005
      const n=11,anchor=pos.length/3
      pos.push(x,contact,z);col.push(.041,.032,.019);norm.push(0,1,0)
      for(let j=0;j<n;j++){
         const t=tau*j/n,X=x+d*cos(t),Z=z+d*sin(t)
         pos.push(X,k.height(X,Z)+soil+.005,Z);col.push(.127,.141,.054);norm.push(0,1,0)
         idx.push(anchor,anchor+1+(j+1)%n,anchor+1+j)
      }
      const count=k.eco?12:33
      for(let j=0;j<count;j++){
         const t=tau*random(),rho=d*(.558+.435*random()),q=pos.length/3
         const a=x+rho*cos(t),b=z+rho*sin(t),c=k.height(a,b)+soil
         const dx=.029*cos(j*2.671),dz=.029*sin(j*2.671)
         pos.push(a-dx,c,b-dz,a+dx,c,b+dz,a+dz*2.76,c+.043+.127*random(),b-dx*2.76)
         col.push(.071,.061,.023,.127,.133,.059,.229,.219,.093)
         norm.push(0,1,0,0,1,0,0,1,0);idx.push(q,q+1,q+2,q+1,q,q+2)
      }
   }
   const geo=new T.BufferGeometry()
   for(const [id,a] of [['position',pos],['color',col],['normal',norm]])geo.setAttribute(id,new T.Float32BufferAttribute(a,3))
   geo.setIndex(idx)
   k.add(geo,k.pigments)
}
function species(x,z,i){
   const a=(i*1.47839+x*.011-z*.017),v=.5+.5*sin(4.873*i+17.466)
   const d=11.6+3.348*cos(a)+1.566*v
   const r=min(5.035,d*.387+.54*cos(i*1.703))
   return [x,z,d,r,.154+r*.062,[1,6,3,1,2,3,0][i%7],a]
}
const stands=new Map(),solids=new Map()
const key=(x,z)=>floor(x/8)*4096+floor(z/8)
function site(x,z,r,a){
   for(let i=floor((x-r)/8);i<=floor((x+r)/8);i++)for(let j=floor((z-r)/8);j<=floor((z+r)/8);j++){
      const n=i*4096+j
      if(!solids.has(n))solids.set(n,[])
      solids.get(n).push({x,z,r2:r*r,a})
   }
}
for(let [i,[x,z]] of grove.entries()){
   const n=floor(x/136)*32+floor(z/147)
   if(!stands.has(n))stands.set(n,[])
   const a=species(x,z,i)
   stands.get(n).push(a)
   site(x,z,.174+a[4]*.477)
}
for(let f of fences)site(f.x,f.z,f.r+.27,f)
for(let [x,z] of lamps)site(x,z,.296)
for(let f of benchFrames)site(f.x,f.z,1.305,f)
for(let f of courts.slice(0,2))site(...f.at(-f.w*.5-.831,0),.326)
function block(x,z,y){
   x+=962;z+=1000
   if(x<766||z<804||x>1162||z>1196||y>9.167||y<0)return false
   const row=solids.get(key(x,z))
   if(!row)return false
   for(const o of row){
      const u=x-o.x,v=z-o.z
      if(u*u+v*v>=o.r2)continue
      const a=o.a
      if(!a||abs(a.c*u-a.s*v)<(a.r?a.r+.187:1.217)&&abs(a.s*u+a.c*v)<(a.r?.233:.476))return true
   }
   return false
}
function build(k,b,lod=0){
   const stage=k.phases||((...parts)=>parts.forEach(f=>f())),near=!lod
   const m=lod<2?palette(k,stage):null
   for(const a of parcels)stage(function smithLawn(){
      quad(k,a,m?.turf||0x687845,soil)
   })
   if(m){
      stage(function smithLobbyWalks(){
         for(let f of links)quad(k,f.p,m.walk,paving,f.local)
      })
      stage(function smithParking(){parking(k,m,near)})
      stage(function smithCourts(){
         quad(k,courtYard,m.tar,lotLevel)
         for(let [j,f] of courts.entries()){
            const uv=(x,z)=>{const [u,v]=f.local(x,z);return [.5+u/f.w,.5-v/f.d]}
            quad(k,rect(f,f.w,f.d),j===2?m.green:m.keys,courtLevel,uv)
            if(j<2)hoop(k,f,near)
         }
      })
      if(near){
         stage(function smithBenches(){furniture(k)},function pathLights(){parkLights(k,m)})
         for(let f of fences)stage(function ballScreen(){backstop(k,f,m.net)})
         if(!k.eco){
            const random=k.rng(37074)
            for(let j=0;j<borders.length;j+=3)stage(function smithBeds(){
               for(let i=j;i<min(j+3,borders.length);i++)shrub(k,m,borders[i],random)
            })
         }
      }
   }
   const plant=k.world?.motion?.t?.planted,air=k.world?.canopy?.airGrove
   for(let list of stands.values())stage(function smithPlanting(){
      const rows=list.map(([x,z,h,r,d,s,a])=>[x,k.height(x,z)+soil-.036,z,h,r,d,s,a])
      if(lod===2&&air){
         air(rows.map(([x,y,z,h,r,d,s,a])=>[x,y,z,h,2*r,a,.857+.126*sin(a)]),{name:'Smith Houses'})
      }else if(plant){
         plant(rows,{name:'Smith Houses',far:!near})
         if(near)skirts(k,rows)
      }
   })
}
const L=window.Landmarks||(window.Landmarks={})
L.smithYards={
   lon:-73.99813631938649,lat:40.710389672727295,north:32.595113819782924,
   w:396,depth:395,h:23,nearRange:126,midRange:545,
   absoluteY:true,phased:true,phaseMid:true,phaseFar:true,build,block
}
window.SmithYards={fences,lamps,borders,parcels,links,courts,courtYard,grove,benches,cars,lots,block,build}
})()
