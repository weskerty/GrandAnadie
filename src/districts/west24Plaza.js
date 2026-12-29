// Broadway shared street and the 24th Street tables, between the
// Worth Monument and Madison Square. Geometry remains on the four
// surveyed ground cells. See research/priorityCrossings.md.
;(()=>{
'use strict'
const {sin,cos,PI,hypot,abs,min,max,floor}=Math
const X=-325,Z=-2427,tau=PI*2
const [lon,lat]=CityGeo.inverse(X,Z)
const tables=[
 [-324.184,-2401.29,0.119],
 [-322.344,-2399.48,1.112],
 [-321.662,-2396.44,-0.045],
 [-319.401,-2397.116,-0.821],
 [-320.084,-2405.66,0.713],
 [-317.118,-2404.392,1.142],
 [-314.778,-2401.867,0.126],
 [-313.429,-2404.81,-0.323],
 [-310.306,-2402.148,1.437],
 [-309.82,-2399.03,-0.4],
 [-307.568,-2404.328,0.314]]
const pots=[
 [-340.18,-2448.93,0],
 [-341.09,-2449.77,1],
 [-342.52,-2452.72,2],
 [-344.14,-2455.681,3],
 [-326.73,-2420.61,0],
 [-323.931,-2417.788,0],
 [-320.176,-2415.709,3],
 [-315.397,-2415.46,0],
 [-312.21,-2415.785,2],
 [-309.54,-2416.907,3],
 [-307.16,-2420.57,0],
 [-307.46,-2424.728,3],
 [-307.77,-2429.354,0],
 [-308.08,-2434.043,3],
 [-308.48,-2439.132,0],
 [-308.779,-2444.063,2],
 [-309.106,-2449.17,0],
 [-309.414,-2453.941,3],
 [-324.246,-2408.39,0],
 [-321.916,-2407.496,1],
 [-318.673,-2406.812,3],
 [-315.357,-2406.6,0],
 [-312.32,-2406.513,3],
 [-309.893,-2406.675,1],
 [-305.8,-2406.41,0],
 [-305.5,-2402.08,3],
 [-305.29,-2399.452,0],
 [-323.187,-2397.728,3],
 [-326.283,-2403.678,0],
 [-327.956,-2406.777,2],
 [-337.734,-2421.837,0,true],
 [-333.918,-2414.589,1,true],
 [-332.309,-2411.48,3,true],
 [-330.731,-2408.34,0,true],
 [-339.385,-2424.387,3,true],
 [-341.426,-2428.488,1,true],
 [-345.169,-2435.987,0,true],
 [-349.779,-2445.047,3,true],
 [-353.583,-2452.695,3,true]]
const signs=[
 [-335.758,-2417.128,1.183,true],
 [-342.33,-2451.39,2.674]]
const rests=[
 [-322.075,-2416.334,-0.42],
 [-325.688,-2418.925,-0.824],
 [-313.838,-2415.556,0.163],
 [-317.052,-2406.698,-0.043],
 [-307.89,-2406.778,0.061],
 [-305.654,-2404.382,1.54],
 [-307.16,-2422.634,1.64],
 [-307.58,-2427.085,1.64],
 [-308.563,-2441.595,1.64],
 [-309.307,-2451.691,1.64]]
const seats=[],objects=[],edge=[],worldSeats=[]
for(let [x,z,a] of tables){
 const i=seats.length
 objects.push([x,z,.347])
 for(let s of [-1,1]){
    const b=a+(s<0?0:PI)+.054*sin(i*1.71+s)
    const d=.574+.035*cos(i*.539+s),u=x+s*d*sin(a),v=z+s*d*cos(a)
    seats.push([u-X,v-Z,b,.007,.46])
    worldSeats.push([u,v,b])
    objects.push([u,v,.267])
 }
}
for(let [x,z,f] of pots)objects.push([x,z,f===1?.545:.524])
for(let [x,z] of signs)objects.push([x,z,.062])
for(let [x,z,a] of rests)edge.push([x,z,cos(a),sin(a)])
let height=()=>0
function block(u,v,y){
 if(abs(u)>31||abs(v)>35)return false
 const x=u+X,z=v+Z
 if(y>height(x,z)+3.19)return false
 for(let i=0;i<objects.length;i++){
   const o=objects[i],dx=x-o[0],r=o[2]+.159
   if(abs(dx)<r&&dx*dx+(z-o[1])**2<r*r)return true
 }
 for(let i=0;i<edge.length;i++){
   const o=edge[i],dx=x-o[0],dz=z-o[1]
   if(abs(dx)<1.07&&abs(dz)<1.07&&abs(dx*o[2]-dz*o[3])<.847&&abs(dx*o[3]+dz*o[2])<.417)return true
 }
 return false
}
// A single metre-space chart across both plazas and the bent road.
// The OTI 2024 image shows red edges, rather than the first yellow
// layout, and an interruption where the bike dock has been fitted.
function paint(g,w,h){
 g.scale(w/56,h/72);g.translate(357,2462)
 g.fillStyle='#bda780';g.fillRect(-357,-2462,56,72)
 function line(points,col,width,closed){
   g.beginPath();g.moveTo(...points[0])
   for(let i=1;i<points.length;i++)g.lineTo(...points[i])
   if(closed){g.closePath();g.fillStyle=col;g.fill()}
   else {g.lineWidth=width;g.strokeStyle=col;g.stroke()}
 }
 function shade(x,z,a,w,h,color){
   g.save();g.translate(x,z);g.rotate(-a);g.scale(w,h)
   const shadow=g.createRadialGradient(0,0,.142,0,0,1)
   shadow.addColorStop(0,color);shadow.addColorStop(1,'rgba(37,32,26,0)')
   g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore()
 }
 const high=[[-345.91,-2457.54],[-339.59,-2443.63],[-328.04,-2420.4],[-326.13,-2418.17],[-324.49,-2416.84],[-322.75,-2415.87],
    [-319.87,-2414.71],[-318.21,-2414.4],[-315.2,-2414.45],[-313.02,-2414.74],[-310.81,-2415.41],[-309.41,-2416.01],[-308.45,-2416.59],
    [-307.17,-2417.88],[-306.54,-2418.74],[-306.08,-2420.15],[-308.9,-2460.07],[-346.5,-2458.06]]
 const low=[[-334.69,-2417.52],[-329.8,-2412.65],[-327.88,-2411.11],[-326.51,-2410.35],[-324.37,-2409.37],
    [-321.31,-2408.22],[-318.22,-2407.59],[-313.8,-2407.32],[-311.58,-2407.32],[-304.89,-2407.7],[-304.08,-2392.89],
    [-330,-2392.04],[-325.82,-2400]]
 line(high,'#a99f8c',0,true)
 line(low,'#a39b8c',0,true)
 // Red pedestrian buffer, chalk, and the scuffed gutter lip.
 const lower=[[-333.761,-2415.712],[-330.03,-2411.976],[-327.38,-2410.118],[-324.28,-2408.636],[-321.13,-2407.57],
   [-318.13,-2406.912],[-313.788,-2406.64],[-310.97,-2406.644],[-305.239,-2407.005]]
 const upper=[[-327.477,-2420.836],[-325.547,-2418.67],[-324.095,-2417.419],[-322.427,-2416.48],[-319.7,-2415.368],
   [-318.114,-2415.07],[-315.291,-2415.126],[-313.105,-2415.395],[-311.034,-2416.045],[-309.671,-2416.614],
   [-308.843,-2417.116],[-307.759,-2418.322],[-306.807,-2419.843]]
 const upperLip=[[-341.397,-2448.802]]
 const west=[[-353.811,-2454.06],[-349.577,-2445.659],[-347.117,-2440.66],[-346.724,-2438.054],[-346.541,-2437.326]]
 const green=[[-344.705,-2456.478],[-342.626,-2451.655],...upperLip]
 g.lineJoin='round';g.lineCap='butt'
 for(const strip of [lower,upper,green,west,[[-325.197,-2392.962],[-317.734,-2393.119]],
                    [[-310.067,-2393.421],[-304.585,-2393.568]]]){
   line(strip,'rgba(35,33,30,.18)',1.874)
   line(strip,'#dfdbcd',1.476)
   line(strip,'#af6a58',1.18)
 }
 // Sunken tactile returns at the southern edge are left on their
 // original ramp triangles, with their own warning grid.
 for(const path of [high,low,[[-353.976,-2455.799],[-334.621,-2417.382]]]){
    line(path,'rgba(47,39,29,.19)',.611)
    line(path,'rgba(42,38,31,.29)',.149)
 }
 line([[-340.925,-2448.629],[-328.191,-2422.886],[-325.798,-2424.058],[-338.789,-2449.823],[-340.925,-2448.629]],'#c8c3b5',.112)
 line([[-352.556,-2453.347],[-345.993,-2440.075]],'#d9d3c7',.114)
 line([[-335.759,-2417.726],[-329.807,-2411.924],[-328.536,-2411.024]],'#d3cebd',.105)
 for(const [x,z] of tables)shade(x,z,0,.788,.788,'rgba(33,30,26,.48)')
 for(const [x,z,b] of worldSeats)shade(x,z,b,.513,.51,'rgba(33,31,27,.32)')
 for(const [x,z] of pots)shade(x,z,0,.945,.945,'rgba(34,31,27,.74)')
 for(const [x,z,a] of rests)shade(x,z,a,1.153,.608,'rgba(43,32,27,.64)')
 for(const [x,z] of signs)shade(x,z,0,.316,.316,'rgba(32,32,28,.53)')
 for(const [x,z] of [[-316.22,-2424.38],[-319.53,-2429.19],[-315.85,-2434.43],[-324.89,-2434.86],
                       [-319.03,-2421.20],[-314.10,-2422.51],[-329.82,-2433.55]])shade(x,z,0,.952,.952,'rgba(39,35,30,.37)')
 shade(-322.85,-2445.41,.246,9.35,9.35,'rgba(51,48,42,.62)')
 for(let i=0;i<31;i++)shade(-340.33+.407*i,-2448.221+.841*i,-1.119,.72,1.17,'rgba(37,36,31,.25)')
}

function binder(k,uniforms){
 if(k.shared.west24Surface)return k.shared.west24Surface
 const T=k.T,map=k.tex(792,1008,paint)
 map.repeat.set(3.242/56,-3.242/72)
 map.offset.set(32/56,1-35/72)
 const mat=new T.MeshStandardMaterial({map,roughness:.894,normalMap:uniforms.cpAsphaltN.value,
   normalScale:new T.Vector2(.787,.787)})
 mat.name='Broadway · buff aggregate and shared street edging'
 mat.defines={TERRAIN_DEPTH:1}
 mat.onBeforeCompile=s=>{
   s.uniforms.cpNoise=uniforms.cpNoise;s.uniforms.cpAsphalt=uniforms.cpAsphalt
   s.fragmentShader='uniform sampler2D cpNoise,cpAsphalt;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 q=vNormalMapUv;
     vec4 dust=texture2D(cpNoise,(q*3.83+26.7)/256.);
     vec4 stains=texture2D(cpNoise,(q*21.7+dust.zw*.62)/256.);
     vec4 fleck=texture2D(cpNoise,q*187./256.);
     vec3 speck=texture2D(cpAsphalt,q,-.31).rgb;
     vec3 grit=texture2D(cpAsphalt,mat2(.714,-.979,.979,.714)*q+13.).rgb;
     float age=dot(mix(speck,grit,.26+.4*dust.g),vec3(.285,.634,.081));
     float chips=smoothstep(.668,.836,.38*stains.b+.21*dust.x+.41*fleck.b);
     float gum=smoothstep(.823,.989,fleck.g)*smoothstep(.412,.848,stains.a);
     float wash=(.956+.156*(dust.r-.5)+.178*(stains.r-.5)+.326*(fleck.r-.5));
     diffuseColor.rgb*=clamp(wash*(.681+2.462*age)-.389*chips-.557*gum,.48,1.283);
   `)
 }
 return k.shared.west24Surface={material:mat,count:0}
}
function surface(k,c,street,uniforms){
 const {T}=k,g=street.geometry,{position:p,normal:n,surface:type}=g.attributes
 const old=g.index.array,keep=[],indices=[],points=[],normals=[],uv=[]
 // The asphalt and plaza outlines already share vertices in these
 // cells. The closing line goes through the exact eastern tangent
 // and the top of the 25th St crossing. Keep Fifth Avenue intact.
 function segment(i){
   const x=p.getX(i),z=p.getZ(i)
   return z>=-2457.551&&z<=-2407.3&&x>=-355.319&&x<=-304.881+.14946*(z+2407.7)
 }
 for(let j=0;j<old.length;j+=3){
    const i=old[j],b=old[j+1],a=old[j+2],s=type.getX(i)
    let replace=false
    if(n.getY(i)>.91){
       if(s===5){
         const x=(p.getX(i)+p.getX(a)+p.getX(b))/3,z=(p.getZ(i)+p.getZ(a)+p.getZ(b))/3
         replace=x>=-346&&x<=-304.03&&z>=-2460.32&&z<=-2391.985
       }else if(s===0)replace=segment(i)&&segment(a)&&segment(b)
    }
    if(!replace){keep.push(i,b,a);continue}
    for(let l=j;l<j+3;l++){
       const t=old[l],x=p.getX(t),z=p.getZ(t)
       indices.push(points.length/3);points.push(x,p.getY(t),z)
       normals.push(n.getX(t),n.getY(t),n.getZ(t));uv.push((x-X)/3.242,(z-Z)/3.242)
    }
 }
 if(!indices.length)return
 const slab=new T.BufferGeometry()
 slab.setIndex(indices)
 slab.setAttribute('position',new T.Float32BufferAttribute(points,3))
 slab.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 slab.computeBoundingSphere()
 const q=binder(k,uniforms),o=new T.Mesh(slab,q.material)
 q.count++
 o.name='Broadway · shared street and public tables'
 o.matrixAutoUpdate=false;o.receiveShadow=true;o.castShadow=false
 g.setIndex(keep);c.group.add(o)
 const release=()=>{
   g.removeEventListener('dispose',release)
   o.removeFromParent();slab.dispose()
   if(--q.count===0){
     delete k.shared.west24Surface;q.material.map.dispose()
     if(k.retire)k.retire(q.material);else q.material.dispose()
   }
 }
 g.addEventListener('dispose',release)
}
// The whole two-way 52 m walk (33183) resides in one survey cell.
// Fit its final bend behind the planters, keeping its existing start,
// length and IDs. Leave the shared archive clean across tile reloads.
function journey(c){
 const d=c.data?.d
 if(!d?.p)return
 const n=d.p.findIndex(r=>r[2]===33183&&r[3]===0&&r[4]===-520&&r[25]===122)
 if(n<0)return
 const p=d.p.slice()
 p[n]=p[n].slice(0,17).concat(34,178,55,193,67,193,79,194,125,196)
 c.data={...c.data,d:{...d,p}}
}

// Folding bistro chairs. The positions used by the seating controller
// are the same pivot points as the seats, including each slight skew.
function chair(k,x,z,yaw,finish,lod){
 const B=k.box,R=k.rod
 k.group(x,k.height(x,z)+.007,z,yaw,()=>{
   const iron=0x414849,steel=0x9d9a8b,dim=0x1f2524
   if(lod){
     B(0,.44,0,.421,.041,.392,finish)
     B(0,.761,-.237,.427,.174,.039,finish,-.008,-.177)
     for(let s of [-1,1])B(s*.184,.372,-.127,.024,.74,.035,finish,0,-.251)
     return
   }
   for(let s of [-1,1]){
     const u=s*.181
     R(u,.026,-.18,u,.434,.165,.013,finish,5)
     R(u+s*.022,.024,.184,u+s*.022,.427,-.169,.013,finish,5)
     R(u,.415,-.177,u,.834,-.252,.014,finish,5)
     B(u,.426,.001,.022,.032,.392,iron)
     B(u,.021,-.18,.037,.045,.035,dim)
     B(u+s*.022,.021,.184,.037,.045,.035,dim)
     if(!k.eco){
       R(u-s*.017,.228,.001,u+s*.047,.228,.001,.018,steel,7)
       R(u-s*.017,.417,-.167,u+s*.044,.417,-.167,.014,iron,6)
     }
   }
   R(-.179,.129,-.091,.179,.129,-.091,.011,finish,5)
   B(0,.567,-.206,.383,.026,.019,finish,0,-.177)
   for(let j=0;j<6;j++)B(0,.449,.066*(j-2.5),.424,.022,.056,finish)
   for(let j=0;j<3;j++)B(0,.689+.069*j,-.201-.0124*j,.433,.057,.017,finish,0,-.177)
 })
}
function table(k,i,lod){
 const [x,z,a]=tables[i],B=k.box,R=k.rod
 const coat=[0x27494f,0x4a5657,0x296c83,0x425e67,0x648190,0x326074,0x424c52,0xa54b36,0x607577,0x346d86,0x264b59][i]
 const iron=0x363836
 k.group(x,k.height(x,z)+.007,z,a,()=>{
   R(0,.706,0,0,.739,0,.338,coat,lod?8:20)
   if(lod){B(0,.356,0,.066,.712,.062,coat);return}
   for(let s of [-1,1]){
     const u=.152*s
     R(u,.022,-.226,u,.699,.211,.018,coat,6)
     R(u+s*.031,.021,.221,u+s*.031,.704,-.217,.017,coat,6)
     R(u-.041*s,.352,-.005,u+.061*s,.352,-.005,.018,iron,7)
     R(u,.053,-.209,u+s*.025,.054,.197,.011,coat,5)
     B(u,.686,0,.047,.033,.496,iron)
     B(u,.018,-.223,.048,.034,.049,iron)
     B(u+s*.031,.018,.223,.048,.034,.049,iron)
   }
   R(-.149,.113,-.168,.149,.113,-.168,.014,coat,6)
   R(-.174,.097,.174,.174,.097,.174,.014,coat,6)
   if(i%4===1){
     const u=-.107,v=.16
     R(u,.74,v,u,.864,v,.041,0xe6decd,10)
     R(u,.766,v,u,.828,v,.0429,0xa27e5a,10)
     R(u,.863,v,u,.872,v,.047,iron,12)
     B(.086,.744,-.125,.105,.009,.147,0xe9e4d8,.38)
   }else if(i%5===3){
     B(-.075,.769,.021,.192,.059,.249,0xae8159,.277)
     B(-.075,.805,.021,.195,.017,.254,0xd1a977,.277)
     R(.146,.741,-.113,.146,.897,-.113,.032,0x8ca5b4,8)
     R(.146,.89,-.113,.146,.92,-.113,.021,0xcbdada,8)
     R(.146,.919,-.113,.146,.937,-.113,.019,0x285384,8)
   }
 })
 for(let j=0;j<2;j++)chair(k,...worldSeats[2*i+j],coat,lod)
}
// Turn the concrete profiles in rings with shared normals. The rests
// have individual irregular stone faces and narrower top chamfers.
function stonework(k,start,end,lod){
 const {T}=k,position=[],color=[],indices=[],tint=new T.Color()
 const rnd=k.rng(24038+start)
 function dot(x,y,z,c,light){
   const index=position.length/3
   position.push(x,y,z);tint.set(c)
   color.push(light*tint.r,light*tint.g,light*tint.b)
   return index
 }
 function join(prev,next){
   const n=next.length
   for(let j=0;j<n;j++){
     const u=(j+1)%n
     indices.push(prev[j],next[j],prev[u],next[j],next[u],prev[u])
   }
 }
 function cap(row,x,y,z,paint){
   const c=dot(x,y,z,paint,1)
   for(let j=0;j<row.length;j++)indices.push(row[j],c,row[(j+1)%row.length])
 }
 const profile=lod?[[0,.367,.71],[.642,.516,.97],[.735,.525,1.2],[.739,.426,.84]]:
   [[-.012,.352,.49],[.021,.367,.69],[.056,.371,.87],[.068,.383,1.02],[.404,.459,.92],
   [.498,.479,1.04],[.508,.505,.75],[.545,.501,1.18],[.554,.486,.71],
   [.66,.509,1.07],[.677,.537,.9],[.719,.541,1.22],[.741,.531,1.1],
   [.742,.472,.91],[.728,.456,.81],[.677,.448,.48]]
 for(let i=start;i<min(end,pots.length);i++){
   const [x,z,type,walk]=pots[i],y=k.height(x,z)+(walk?0:.007)
   const concrete=[0xb4a89b,0xc8bbab,0xbfb5a9,0xb8ac9f][i%4]
   const n=lod?8:k.eco?12:18,v=rnd()*.264
   let prev
   for(const [h,r,l] of profile){
      const next=[]
      for(let j=0;j<n;j++){
        const a=tau*j/n+v
        next.push(dot(x+r*cos(a),y+h,z+r*sin(a),concrete,l*(.93+.106*rnd()+.049*sin(j*2.18))))
      }
      if(prev)join(prev,next)
      prev=next
   }
   cap(prev,x,y+.677,z,0x392a21)
 }
 if(!start)for(let i=0;i<rests.length;i++){
    const [x,z,a]=rests[i],c=cos(a),s=sin(a),y=k.height(x,z)+.007
    const shade=[0x93857c,0x998c81,0xa29a8f,0x958b81][i%4]
    const plan=[[-.59,-.24],[-.224,-.24],[.278,-.24],[.622,-.24],[.671,-.181],
      [.671,.159],[.62,.24],[.19,.24],[-.22,.24],[-.581,.24],[-.69,.17],[-.69,-.134]]
    let prev
    for(let [h,sc,tone] of (lod?[[0,1,.56],[.46,1,1.2]]:
       [[-.014,.96,.42],[.035,1,.53],[.236,.99,.91],[.402,1,1],[.462,.951,1.36],[.465,.887,1.18]])){
       const row=[]
       for(let [u,v] of plan){
          const dx=u*sc+.031*(rnd()-.5),dz=v*sc+.023*(rnd()-.5)
          row.push(dot(x+c*dx+s*dz,y+h,z-s*dx+c*dz,shade,tone*(.761+.433*rnd())))
       }
       if(prev)join(prev,row)
       prev=row
    }
    cap(prev,x,y+.467,z,shade)
 }
 if(!indices.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(indices);k.add(g,k.pigments);g.dispose()
}
function planting(k,lod){
 if(!window.CityBotanical)return
 const plants=CityBotanical(k,{name:'Broadway at Worth Square',world:true,seed:2467,fine:!k.eco&&!lod})
 const rnd=k.rng(2481)
 const flowers=[0xf5dfc2,0xf0a180,0xf2c9b1,0xe76c70,0xf1ddb6,0xdc997c]
 for(let i=0;i<pots.length;i++){
    const [x,z,v,walk]=pots[i],y=k.height(x,z)+(walk?.649:.656)
    if(v===0){
      const h=1.62+.329*rnd()
      plants.add('laurel',x,y,z,1.025,.65*h,0xb7cd9b)
      plants.add('laurel',x+.039,y+.417*h,z,.689,.57*h,0xb3cc9e)
      if(!lod)plants.add('laurel',x-.034,y+.787*h,z,.366,.301*h,0xaac899)
    }else if(v===1&&!lod){
      k.rod(x,y,z,x+.072,y+1.127,z,.041,0x5d4533,6)
      for(let j=0;j<4;j++){
        const a=j*1.72+.061*i,w=.312+.106*rnd(),h=1.174+.426*rnd()
        const X=x+w*cos(a),Z=z+w*sin(a)
        k.rod(x+.04,y+.492,z,X,y+h,Z,.023,0x6b5038,5)
        plants.add('rose',X,y+h-.271,Z,.912,.897,flowers[(i+j)%6])
      }
    }else if(v===2)plants.add('grass',x,y,z,1.16,1.06,0xd6c68e)
    else plants.add('laurel',x,y,z,1.085,.57+.121*rnd(),0xebefd4)
    if(lod)continue
    for(let j=0;j<(k.eco?4:7);j++){
      const a=tau*j/(k.eco?4:7)+i,vase=v===3&&j%3===0
      plants.add(vase?'grass':j%3?'annual':'perennial',x+.361*cos(a),y-.012,z+.361*sin(a),
            .44+.149*rnd(),vase?.61:.239+.234*rnd(),vase?0xe6cd98:flowers[(j+i)%6])
    }
 }
 plants.flush()
}

function signFace(k){
 if(k.shared.west24Sign)return k.shared.west24Sign
 const map=k.tex(384,768,g=>{
   const yellow='#ffb61e',black='#231f15'
   function outline(w,h){
     g.beginPath();g.roundRect(-w,-h,w*2,h*2,8);g.fillStyle=yellow;g.fill()
     g.strokeStyle=black;g.lineWidth=3.5;g.beginPath();g.roundRect(-w+5,-h+5,w*2-10,h*2-10,5);g.stroke()
   }
   function line(points,w){
     g.strokeStyle=black;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath()
     for(let j=0;j<points.length;j++)g[j?'lineTo':'moveTo'](...points[j])
     g.stroke()
   }
   function disk(x,y,r,width=0){
     g.beginPath();g.arc(x,y,r,0,tau)
     if(!width){g.fillStyle=black;g.fill()}else{g.lineWidth=width;g.strokeStyle=black;g.stroke()}
   }
   g.save();g.translate(192,194);g.rotate(PI/4);outline(131,131);g.restore()
   disk(145,117,14)
   line([[141,143],[139,190]],31)
   line([[139,145],[110,159],[96,187]],11)
   line([[148,145],[159,171],[180,186]],11)
   line([[138,186],[120,212],[93,235]],15)
   line([[146,193],[156,222],[166,254]],16)
   disk(216,245,27,6);disk(283,229,27,6)
   line([[216,245],[249,240],[262,213],[230,217],[216,245],[229,218],[249,240]],4)
   disk(226,157,11)
   line([[224,178],[244,194],[262,197]],9)
   line([[229,174],[219,197],[244,212],[247,241]],12)
   line([[262,197],[283,229]],5)
   g.save();g.translate(192,463);outline(131,71);g.restore()
   g.save();g.translate(192,653);outline(99,105);g.restore()
   g.fillStyle=black;g.textAlign='center'
   g.font='bold 49px Arial';g.fillText('SHARE THE',192,452,226)
   g.font='bold 52px Arial';g.fillText('ROAD',192,508,170)
   g.font='bold 146px Arial';g.fillText('5',192,680,87)
   g.font='bold 44px Arial';g.fillText('M.P.H.',192,731,151)
   for(let y of [55,336,411,524,565,743]){
     g.beginPath();g.arc(192,y,3,0,tau);g.fillStyle='#868073';g.fill()
   }
 })
 const m=new k.T.MeshStandardMaterial({map,roughness:.532,metalness:.039,alphaTest:.44})
 m.name='Broadway · share the road'
 return k.shared.west24Sign=m
}
function notices(k,lod){
 const B=k.box,R=k.rod
 for(const [x,z,yaw,walk] of signs)k.group(x,k.height(x,z)+(walk?0:.007),z,yaw,()=>{
   const post=0x21503e,dull=0x9d9e99
   R(0,0,0,0,3.632,0,.044,post,8)
   R(0,-.005,0,0,.104,0,.083,0x45534f,8)
   B(0,3.222,.046,.715,.715,.017,dull,0,0,PI*.25)
   B(0,2.486,.046,.719,.391,.017,dull)
   B(0,1.967,.046,.542,.576,.017,dull)
   k.plane(0,2.702,.059,1.049,2.098,signFace(k))
   if(!lod)for(const y of [1.718,2.21,2.333,2.63,2.815,3.609]){
      R(0,y-.013,0,0,y+.012,0,.052,dull,8)
      B(0,y,-.049,.027,.027,.022,0x605f5c)
   }
 })
}
function build(k,b,lod=0){
 if(lod>1)return
 const clusters=[]
 for(let i=0;i<tables.length;i+=4)clusters.push(function cafe(){
    for(let j=i;j<min(tables.length,i+4);j++)table(k,j,lod)
 })
 for(let i=0;i<pots.length;i+=9)clusters.push(function streetPots(){
    stonework(k,i,i+9,lod)
 })
 k.phases(...clusters,function sharedStreetSigns(){notices(k,lod)},function plazaGarden(){planting(k,lod)})
}
window.Landmarks||={}
window.Landmarks.west24Plaza={
 label:'Broadway and West 24th Street',lon,lat,north:CityGeo.theta/CityGeo.radians,
 w:63,depth:77,h:17,bins:[],absoluteY:true,nearRange:121,midRange:309,phased:true,phaseMid:true,
 seats,sitePlan:{tables,pots,signs,rests},block,surface,journey,build,
 init(k){height=k.height||height}
}
})()
