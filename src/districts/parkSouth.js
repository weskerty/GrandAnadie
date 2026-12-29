// Southern Central Park. Plan coordinates are metres from Grand Army
// Plaza, 29 degrees east of north. See research/parkSouth.md.
;(()=>{
 const {PI,sin,cos,atan2,hypot,abs,floor,ceil,min,max,sqrt}=Math,tau=2*PI
 const X=-496.3878622627636,Z=-5127.843787827747,A=CityGeo.theta-29*CityGeo.radians,C=cos(A),S=sin(A)
 const bins=['1083825','1083812','1083839','1090838','1090839','1090837','1090852','1083811','1090840','1083834','1083832','1090844','1090841','1083831','1090012']
 const inside=(x,z,l,r,b,t)=>x>l&&x<r&&z>b&&z<t
 const clamp=(t,l=0,h=1)=>min(h,max(l,t))
 const local=(x,z)=>[(x-X)*C-(z-Z)*S,(z-Z)*C+(x-X)*S]
 const world=(u,v)=>[X+C*u+S*v,Z+C*v-S*u]
 let terrain=()=>0,porch=20
 const grade=(x,z)=>terrain(...world(x,z))
 const rink=[[-247.2,-304.6],[-250.5,-302.9],[-253.3,-302.3],[-257,-302.3],[-263.8,-304.7],[-271.9,-308.3],[-284.4,-316.3],[-297.5,-328.9],[-304.1,-336.6],[-305.5,-339.7],[-305.9,-342.7],[-305.5,-345.5],[-304.1,-348.6],[-301.9,-351.1],[-297.5,-354.4],[-290.8,-358.3],[-283.6,-361.4],[-276.1,-363.4],[-267.4,-364.4],[-263,-364.5],[-258.6,-364.3],[-255.6,-364],[-252.8,-362.5],[-250.7,-360.2],[-249.4,-357.3],[-247.4,-344],[-245,-331],[-243.4,-322.6],[-242.3,-316.3],[-242.5,-312.9],[-243.7,-309.2],[-245.8,-306]]
 // The terraces sit between the pavilion arc and the inner rink rail.
 const deckRear=[[-311.7,-367.38],[-303.89,-372.85],[-296.22,-376.61],[-287.13,-380.05],[-279.08,-381.66],[-270.16,-382.63],[-260.27,-382.53],[-251.08,-381.42]]
 const apron=[...rink.slice(12,24),...deckRear.slice().reverse()]
 const basinPoints=[[3.216,-10.576],[8.604,-5.759],[8.43,6.264],[3.845,11.306],[-4.076,10.919],[-8.476,6.314],[-8.558,-5.785],[-3.717,-10.751]]
 const scale=d=>basinPoints.map(([u,v])=>[-74+u*d,-452.5+v*d])
 const ring=scale(1.127),infield=scale(1.935)
 const walls=[]
 const courtAngle=78*CityGeo.radians,ca=cos(courtAngle),sa=sin(courtAngle)
 const toCourt=(u,v)=>[-271+ca*u-sa*v,-333+sa*u+ca*v]
 const courts=[]
 for(let [x,z,n] of [[-.5,-16.5,6],[-3.75,0,5],[-11,16.5,3]])for(let i=0;i<n;i++){
   courts.push([x+(i-(n-1)*.5)*8,z])
 }
 const wall=P=>walls.push(P.map(([u,v])=>[u+170,v+488]))
 // Reserve the seating and individual uprights rather than closing off the
 // shaded aisle or the middle of the marquee at the northern entrance.
 const cabins=[[2,.41],[4,.32],[5,.17],[5,.64],[6,.27],[9,.58]].map(([i,t])=>{
   const [x,z]=rink[i],[a,b]=rink[i+1],theta=atan2(z-b,a-x),c=cos(theta),s=sin(theta)
   const X=x+(a-x)*t+s*2.29,Z=z+(b-z)*t+c*2.29
   const block=(u,v,w,d)=>wall([[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[X+c*(u+a)+s*(v+b),Z-s*(u+a)+c*(v+b)]))
   block(0,-.61,.413,.545)
   for(let m of [-1,1]){
     block(1.322*m,-.31,.421,1.035)
     for(let n of [-1,1])block(1.851*m,1.435*n,.132,.133)
   }
   return [X,Z,theta]
 })
 // The seasonal east marquee shares the survey limits of BIN 1083839.
 const marqueeX=-251.822,marqueeZ=-368.638,marqueeYaw=-.28422
 const MC=cos(marqueeYaw),MS=sin(marqueeYaw)
 const tentWorld=(x,z)=>[marqueeX+MC*x+MS*z,marqueeZ-MS*x+MC*z]
 const underTent=(x,z)=>abs(MC*(x-marqueeX)-MS*(z-marqueeZ))<5.977&&
    abs(MS*(x-marqueeX)+MC*(z-marqueeZ))<3.032
 const tentColumns=[-5.804,-1.982,1.982,5.804]
 const tables=[[-300,-359.5,.88],[-292,-364,.571],[-264,-370,-.07],
    [-260.297,-368.338,-.13],[-302.5,-326,2.241],[-291,-315.63,2.308]]
 function tableBlock(x,z,a,u,v,w,d){
    const c=cos(a),s=sin(a)
    wall([[-w,-d],[w,-d],[w,d],[-w,d]].map(([U,V])=>[x+c*(u+U)+s*(v+V),z-s*(u+U)+c*(v+V)]))
 }
 const tentBlock=(x,z,w,d)=>tableBlock(marqueeX,marqueeZ,marqueeYaw,x,z,w,d)
 for(let x of tentColumns)for(let s of [-1,1])tentBlock(x,2.874*s,.121,.127)
 tentBlock(-.626,-1.578,2.474,.454)
 tentBlock(-.606,-2.841,4.011,.074)
 for(let x of [-4.846,3.412])tentBlock(x,-.667,.417,1.31)
 for(let [x,z,a] of tables){
    tableBlock(x,z,a,0,0,.644,.644)
    for(let s of [-1,1])tableBlock(x,z,a,s*1.103,0,.25,.236)
 }
 const rect=(a,b,c,d)=>wall([[a,c],[b,c],[b,d],[a,d]])
 // Keep animal pool, galleries, arcade piers and streets separate. The
 // planimetric building blob includes some fully open courtyards.
 wall(ring)
 for(let [u,v] of courts)wall([[-3.45,-.135],[3.45,-.135],[3.45,.135],[-3.45,.135]].map(([x,z])=>toCourt(u+x,v+z)))
 for(let r of [
   [-36.87,-21.94,-481.79,-423.06],[-35.3,-8.2,-509.41,-498.88],
   [-34.26,-8,-406.25,-396.24],[-33.54,-27.1,-385.9,-361.95],
   [-94.51,-58.48,-519.67,-501.72],[-52.74,-52.07,-483.51,-458.14],[-52.74,-52.07,-447.31,-422.74],
   [-135.89,-103.63,-418.2,-386.09],[-127.23,-112.86,-386.9,-361.7],
   [-121.37,-102,-503.4,-487.45],[-105.2,-55.49,-371.57,-364],[-66.5,-53.89,-383.13,-366.19],
   [-105.94,-88.43,-346.54,-339.91],[-85.4,-65.1,-402.18,-394.3],[-98.3,-90.28,-400.61,-385]
 ])rect(...r)
 // The Dairy has a level open loggia. The through walk enters from
 // east and west. Two narrower cross gables face the visitor shop.
 const DX=-285.86,DZ=-491.79
 const portals=[-4.994,4.988],centres=[-4.973,4.982],frontZ=3.43,projection=5.458
 const rooms=[
    [0,-10.904,5.89,.923],                    // information desk
    [-.421,-7.87,2.973,.843],                  // postcards and books
    [-7.65,-8.631,1.047,2.382],
    [7.61,-8.641,1.036,2.33],
    [4.61,-12.38,4.13,.631],[-4.586,-12.38,4.151,.631],
    [.16,-12.488,2.396,.482],
    [9.078,-6.451,.581,1.452],[-9.071,-6.466,.565,1.498],
    [9.081,-11.622,.536,1.85],[-9.085,-11.602,.539,1.86]
 ]
 const reserveDairy=(x,z,w,d)=>rect(DX+x-w*.5,DX+x+w*.5,DZ+z-d*.5,DZ+z+d*.5)
 // Keep circulation clear through the entire porch and both shop doors.
 // Reserve physical objects, including the carved rails of the bays.
 for(let p of rooms)reserveDairy(...p)
 reserveDairy(0,-13.212,19.937,.438)
 reserveDairy(-1.258,-14.872,10.649,3.539)
 reserveDairy(-7.977,-5.285,3.784,.437)
 reserveDairy(7.977,-5.285,3.784,.437)
 reserveDairy(0,-5.285,7.882,.437)
 reserveDairy(0,frontZ,6.079,.172)
 for(let s of [-1,1]){
    for(let q of [-1,1])reserveDairy(s*10.73,q*1.242,.248,.236)
    reserveDairy(9.78*s,-9.246,.45,8.293)
    reserveDairy(8.325*s,frontZ,3.087,.218)
    reserveDairy(4.99*s,projection,3.851,.228)
    for(let u of [-1,1]){
       const x=4.99*s+1.836*u
       reserveDairy(x,(projection+frontZ)*.5,.231,projection-frontZ+.274)
       reserveDairy(x,-3.346,.31,.294)
       reserveDairy(9.663*s,u*3.326,.439,.423)
    }
 }
 const shopRise=.357
 const threshold=v=>shopRise*clamp((-v-.521)/4.421)
 function dairyGrade(x,z){
    const u=x-DX,v=z-DZ,a=abs(u)
    if(a<9.856&&v> -13.42&&(v<3.554||v<5.569&&abs(a-4.99)<1.948)){
       if(v>2.807&&v<3.566&&(a>6.89||a<3.015))return porch+.126
       return porch+threshold(v)
    }
    if(a>=9.856&&a<15.979&&abs(v)<3.133){
       const t=clamp((a-9.856)/6.123)
       const h=porch+threshold(v)
       return h+(grade(x,z)+.042-h)*t
    }
    return null
 }
 // Small modeled casts for the clock and Zoo. Author in the moving
 // part's local frame. Bake a common rest pose and keep only a rigid
 // transform per piece on the GPU, including the depth pass.
 function casting(k,fine){
    const {T}=k,M=T.Matrix4,V=T.Vector3,colour=new T.Color()
    const P=[],N=[],C=[],I=[],J=[],pose=new M(),normal=new T.Matrix3(),pt=new V(),axis=new V()
    const sphere=new T.SphereGeometry(1,fine?10:7,fine?7:5),box=new T.BoxGeometry()
    let frame=new M(),joint=0
    function jointAt(id,mat){
       joint=id
       frame=mat.clone()
    }
    function group(x,y,z,yaw,pitch,roll,fn){
       const old=frame
       frame=old.clone().multiply(new M().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).setPosition(x,y,z))
       fn()
       frame=old
    }
    function vertex(v,n){
       const sparkle=.94+.057*sin(v.x*82.7+v.y*17.33+v.z*62.84)+.047*n.y
       P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z)
       C.push(colour.r*sparkle,colour.g*sparkle,colour.b*sparkle);J.push(joint)
    }
    function solid(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
       const a=g.attributes.position,n=g.attributes.normal,start=P.length/3
       pose.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(pt.set(w,h,d)).setPosition(x,y,z).premultiply(frame)
       normal.getNormalMatrix(pose)
       colour.setHex(c)
       for(let i=0;i<a.count;i++)vertex(pt.fromBufferAttribute(a,i).applyMatrix4(pose),axis.fromBufferAttribute(n,i).applyNormalMatrix(normal))
       for(const i of g.index.array)I.push(start+i)
    }
    const ball=(...args)=>solid(sphere,...args),block=(...args)=>solid(box,...args)
    // Parallel transport avoids the abrupt twist at a vertical tangent
    // in the trumpet, trunk, tails and curved legs.
    function tube(path,col,sides=fine?8:5,side){
       colour.setHex(col)
       let U=side?new V(...side):null
       const D=new V(),W=new V(),R=new V(),base=new V()
       for(let j=0;j<path.length;j++){
          const [x,y,z,r,d=r]=path[j],a=path[max(0,j-1)],b=path[min(j+1,path.length-1)]
          D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
          if(!U||abs(U.dot(D))>.983)U=abs(D.x)<.85?new V(1,0,0):new V(0,0,1)
          W.crossVectors(D,U).normalize();U.crossVectors(W,D).normalize()
          const start=P.length/3,len=max(.0001,hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))
          base.set(x,y,z)
          for(let i=0;i<sides;i++){
             const a1=i*tau/sides,l=cos(a1),s=sin(a1)
             pt.copy(base).addScaledVector(U,r*l).addScaledVector(W,d*s).applyMatrix4(frame)
             axis.copy(U).multiplyScalar(l*d/max(.00001,r)).addScaledVector(W,s).addScaledVector(D,(a[3]-b[3])/len)
             R.copy(axis).transformDirection(frame)
             vertex(pt,R)
             if(j){
                const u=start+i,v=start+(i+1)%sides
                I.push(u-sides,v-sides,u,v-sides,v,u)
             }
          }
       }
    }
    function rod(a,b,r,c,n=fine?6:4){
       tube([[...a,r],[...b,r]],c,n)
    }
    function loop(x,y,z,w,h,r,c,n=fine?17:12,rx=0,ry=0,rz=0){
       group(x,y,z,ry,rx,rz,()=>{
          const path=Array.from({length:n+1},(_,i)=>[w*cos(i*tau/n),h*sin(i*tau/n),0,r])
          tube(path,c,fine?6:4,[0,0,1])
       })
    }
    function emit(mat){
       const g=new T.BufferGeometry()
       for(let [key,array] of [['position',P],['normal',N],['color',C]])g.setAttribute(key,new T.Float32BufferAttribute(array,3))
       g.setIndex(I);k.add(g,mat)
    }
    function finish(name,skin,advance){
       const geometry=new T.BufferGeometry()
       for(let [key,array,dim] of [['position',P,3],['normal',N,3],['color',C,3],['jointKey',J,1]])
          geometry.setAttribute(key,new T.Float32BufferAttribute(array,dim))
       geometry.setIndex(I)
       geometry.computeBoundingSphere()
       geometry.boundingSphere.radius+=1.42
       const object=new T.Mesh(geometry,skin.material)
       object.matrix.copy(k.frame());object.matrixAutoUpdate=false
       object.customDepthMaterial=skin.depth
       object.castShadow=object.receiveShadow=true
       object.name=name
       object.onBeforeRender=object.onBeforeShadow=advance
       k.parent.add(object)
       return object
    }
    return {group,jointAt,ball,block,tube,rod,loop,finish,emit}
 }
 function patina(m){
    const prior=m.onBeforeCompile
    m.onBeforeCompile=function(shader,renderer){
       prior.call(this,shader,renderer)
       shader.vertexShader='varying vec3 vCast;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCast=position;')
       shader.fragmentShader=`
       varying vec3 vCast;
       float castGrain(vec3 q){
          vec3 a=fract(q*.1031);
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
       }
       float castVein(vec3 p){
          vec3 c=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          float a=mix(castGrain(c),castGrain(c+vec3(1.,0.,0.)),f.x);
          float b=mix(castGrain(c+vec3(0.,1.,0.)),castGrain(c+vec3(1.,1.,0.)),f.x);
          float d=mix(castGrain(c+vec3(0.,0.,1.)),castGrain(c+vec3(1.,0.,1.)),f.x);
          float e=mix(castGrain(c+vec3(0.,1.,1.)),castGrain(c+vec3(1.)),f.x);
          return mix(mix(a,b,f.y),mix(d,e,f.y),f.z);
       }
       `+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float draft=length(fwidth(vCast));
          float hammer=(castVein(vCast*94.)-.5)*(1.-smoothstep(.003,.014,draft));
          float wax=castVein(vCast*26.)+.341*hammer;
          float weather=castVein(vCast*7.3)*.643+wax*.357;
          float oxide=smoothstep(.534,.803,weather);
          diffuseColor.rgb*=.683+.571*wax+.372*hammer;
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.338,.729,.642)+vec3(.012,.043,.031),oxide*.78);
          float chase=(hammer*.00056+.00115*wax)*(1.-smoothstep(.011,.036,draft));
       `).replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=clamp(roughnessFactor+.194*oxide+.104*(wax-.5),.246,.681);
       `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 ds=dFdx(-vViewPosition),dt=dFdy(-vViewPosition);
          vec3 cu=cross(dt,normal),cv=cross(normal,ds);
          float det=dot(ds,cu);
          normal=normalize(max(1e-11,abs(det))*normal-sign(det)*(dFdx(chase)*cu+dFdy(chase)*cv));
       `)
    }
    return m
 }
 function movingBronze(k,size,name){
    const {T}=k,bones=Array.from({length:size},()=>new T.Matrix4())
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.352,metalness:.331})
    material.color.setRGB(1.514,1.448,1.392)
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    material.name=name;depth.name=name+' / depth'
    for(const m of [material,depth]){
       m.customProgramCacheKey=()=>name+size
       m.onBeforeCompile=shader=>{
          shader.uniforms.rigid={value:bones}
          shader.vertexShader='attribute float jointKey;uniform mat4 rigid['+size+'];\n'+shader.vertexShader
             .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=mat3(rigid[int(jointKey)])*objectNormal;')
             .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=(rigid[int(jointKey)]*vec4(position,1.)).xyz;')
       }
    }
    patina(material)
    return {material,depth,bones}
 }
 // The six players have individual silhouettes, instruments and foot
 // contact. They turn on their own plinths while following the track.
 function player(S,i,fine){
    const {ball,block,tube,rod,loop,group}=S
    const bronze=0x66503b,edge=0x886c47,amber=0x93704c,shadow=0x392f28,black=0x231f18,gold=0xb58a52
    const pair=[-1,1]
    function eye(x,y,z,r=.024){
       for(let s of pair){
          ball(s*x,y,z,r*1.41,r*1.27,r,amber)
          ball(s*x,y,z+.012,r*.82,r*.89,r*.71,black)
       }
    }
    function toes(x,y,z,w,h,d){
       ball(x,y,z,w,h,d,bronze)
       if(fine)for(let n of [-1,0,1])ball(x+n*w*.397,y,z+d*.831,.022,.018,.031,edge)
    }
    function hand(points){
       const [x,y,z,w]=points.at(-1)
       tube(points,bronze)
       ball(x,y,z,w*1.212,w*1.36,w*1.24,edge)
       if(fine)ball(x*.968,y+.017,z+.038,w*.653,w*.83,w*.776,bronze)
    }
    function muzzle(y,z,w){
       ball(0,y,z,w,w*.687,w*1.144,edge)
       ball(0,y+.023,z+w*.91,w*.571,w*.424,w*.453,shadow)
       rod([-.038,y-.026,z+w],[.038,y-.026,z+w],.005,black)
    }
    function horn(bend){
       tube(bend,amber)
       const [u,v,z,r]=bend.at(-1)
       loop(u,v,z,r,r,.009,gold,18)
       ball(u,v,z-.009,r*.921,r*.921,.011,shadow)
    }
    if(i===0){
       // Hippo. Broad pear-shaped body, heavy jaw and upright violin.
       for(let s of pair){
          tube([[.102*s,.042,-.014,.059],[s*.124,.128,.026,.068],
             [.084*s,.34,-.002,.113]],bronze)
          toes(s*.103,.051,.025,.067,.049,.094)
       }
       ball(0,.469,-.039,.232,.366,.249,bronze,-.082)
       ball(0,.759,.034,.177,.192,.19,bronze,.261)
       ball(0,.931,.061,.167,.155,.19,bronze,-.171)
       ball(0,.846,.184,.171,.117,.202,edge,.102)
       ball(0,.813,.196,.153,.045,.174,shadow,-.041)
       ball(0,.775,.214,.143,.053,.15,bronze,-.066)
       for(let s of pair){
          ball(s*.139,1.052,.016,.046,.063,.037,edge,-.426,0,-.493*s)
          ball(s*.097,.922,.32,.038,.026,.05,shadow)
       }
       eye(.124,.992,.153,.029)
       group(.042,.679,.34,0,.094,-1.131,()=>{
          ball(0,0,0,.093,.107,.053,amber)
          ball(0,.141,0,.077,.073,.042,edge)
          block(0,.263,.018,.031,.278,.025,shadow)
          ball(0,.407,.018,.033,.042,.021,edge)
          for(let s of pair){
             rod([s*.009,-.061,.061],[s*.008,.39,.039],.003,gold,4)
             ball(s*.025,.412,.023,.013,.018,.014,gold)
          }
       })
       hand([[.129,.721,.032,.083],[.293,.543,.143,.062],[.309,.769,.31,.051]])
       hand([[-.14,.706,.025,.079],[-.25,.545,.144,.066],[-.179,.595,.392,.046]])
       rod([-.21,.557,.401],[.106,1.036,.397],.009,edge)
       rod([-.172,.566,.394],[.118,1.017,.393],.004,gold)
    }else if(i===1){
       // Bear dancing on one foot with a raised tambourine.
       ball(-.042,.515,0,.178,.309,.184,bronze,-.194,0,.146)
       ball(-.063,.684,.058,.173,.191,.146,bronze)
       tube([[-.075,.047,0,.042],[-.102,.162,.013,.061],[-.152,.244,.025,.076],[-.081,.354,0,.103]],bronze)
       toes(-.078,.044,.043,.061,.043,.092)
       hand([[.032,.317,.011,.096],[.138,.275,.078,.08],[.213,.366,.064,.052]])
       ball(.231,.39,.079,.055,.084,.042,edge,.57,0,-.43)
       ball(-.053,.911,.031,.15,.166,.144,bronze,.215)
       for(let s of pair)ball(-.053+s*.121,1.01,.044,.042,.05,.052,edge)
       group(-.054,.874,.135,.218,0,-.068,()=>{
          muzzle(0,.021,.089);eye(.076,.057,.02,.016)
       })
       hand([[.06,.725,.068,.076],[.213,.71,.117,.065],[.327,.885,.174,.044]])
       hand([[-.175,.728,.057,.084],[-.28,.753,.111,.061],[-.213,.827,.24,.05]])
       group(.37,.982,.167,-.361,.282,-.17,()=>{
          loop(0,0,0,.113,.113,.017,amber)
          loop(0,0,.038,.113,.113,.012,edge)
          for(let a=0;a<8;a++)ball(.111*sin(a*PI/4),.111*cos(a*PI/4),.021,.024,.026,.024,gold)
       })
    }else if(i===2){
       // Elephant with a ribbed concertina and recurved trunk.
       for(let s of pair){
          tube([[s*.128,.024,.03,.087],[s*.119,.229,-.021,.095],[s*.142,.436,0,.115]],bronze)
          toes(s*.128,.043,.063,.093,.041,.107)
       }
       ball(-.012,.47,-.043,.241,.34,.257,bronze,-.252)
       ball(.016,.882,.031,.188,.236,.185,bronze,.21)
       for(let s of pair){
          ball(.025+s*.196,.831,.011,.126,.202,.059,edge,-.26,.45*s,.25*s)
          ball(.033+s*.203,.839,.044,.099,.156,.053,bronze,-.15,.52*s,.326*s)
          tube([[s*.076,.842,.127,.03],[s*.117,.786,.231,.027],[s*.145,.801,.291,.004]],amber,5)
          hand([[s*.156,.709,.055,.075],[s*.268,.583,.182,.067],[s*.218,.531,.276,.043]])
       }
       eye(.089,.931,.178,.015)
       tube([[.007,.91,.123,.089],[-.009,.845,.239,.072],[-.042,.724,.316,.055],
             [-.07,.639,.364,.044],[-.155,.618,.401,.032],[-.228,.696,.408,.038],
             [-.201,.739,.425,.043]],bronze)
       group(.032,.542,.251,-.083,.06,.319,()=>{
          block(0,0,0,.481,.159,.164,shadow)
          for(let j=-5;j<=5;j++)block(.032*j,0,0,.017,.188,.187,edge)
          for(let s of pair){
             block(.212*s,0,0,.084,.209,.196,bronze)
             for(let j=-2;j<=2;j++)block(.212*s,j*.032,.106,.046,.016,.014,gold)
          }
       })
    }else if(i===3){
       // Penguin drummer. Swept flippers, raised beak and webbed feet.
       for(let s of pair){
          ball(s*.078,.048,.061,.091,.037,.118,amber)
          tube([[.152*s,.789,.021,.069],[.214*s,.571,.113,.063],
             [.231*s,.651,.221,.034],[.224*s,.713,.236,.009]],bronze)
       }
       ball(0,.467,-.013,.181,.442,.175,bronze,.083)
       ball(0,.498,.054,.149,.311,.129,edge,.127)
       ball(0,.889,.022,.136,.173,.154,bronze)
       tube([[0,.889,.142,.073],[0,.913,.242,.047],[0,.967,.351,.007]],amber)
       eye(.091,.938,.114,.015)
       tube([[0,.297,.251,.183],[0,.523,.251,.183]],bronze,16)
       ball(0,.528,.251,.185,.012,.179,amber)
       for(let y of [.309,.512])loop(0,y,.251,.181,.181,.016,edge,16,PI/2)
       for(let i=-4;i<4;i++){
          rod([sin(i*.369)*.182,.514,.251+cos(i*.369)*.182],[sin((i+1)*.369)*.182,.305,.251+cos((i+1)*.369)*.182],.007,amber,4)
       }
       for(let s of pair){
          rod([.243*s,.654,.232],[.068*s,.557,.296],.009,amber)
          ball(.068*s,.557,.296,.023,.023,.023,gold)
       }
    }else if(i===4){
       // Long hind legs and tapering tail balance a coiled French horn.
       ball(0,.419,0,.147,.303,.157,bronze,.273)
       tube([[0,.287,-.094,.071],[.022,.162,-.235,.056],[.105,.051,-.367,.03],[.231,.027,-.372,.008]],bronze)
       tube([[0,.488,.027,.121],[0,.736,.091,.082],[0,.89,.092,.073]],bronze)
       for(let s of pair){
          ball(.084*s,.252,.013,.088,.158,.125,bronze,.697)
          tube([[.071*s,.039,-.089,.046],[.139*s,.118,-.099,.044],[.121*s,.284,.069,.089]],bronze)
          ball(.082*s,.035,.076,.054,.031,.184,edge,.023,.088*s)
          ball(s*.075,1.076,.053,.032,.151,.045,bronze,-.211,0,-s*.195)
          hand([[.071*s,.681,.069,.048],[.187*s,.549,.116,.038],[.189*s,.683,.253,.036]])
       }
       ball(0,.921,.109,.109,.126,.131,bronze)
       muzzle(.896,.233,.062)
       eye(.063,.962,.196,.015)
       for(let j=0;j<3;j++)loop(.059,.653,.271+j*.022,.136-j*.026,.119-j*.021,.013,amber)
       tube([[.024,.889,.302,.013],[.073,.812,.33,.013],[.052,.738,.32,.021]],amber)
       horn([[.158,.577,.263,.025],[.216,.637,.284,.031],[.238,.697,.331,.056],[.24,.712,.401,.109]])
    }else{
       // Goat with split hooves, swept horns, beard and flared pipe.
       for(let s of pair){
          ball(.097*s,.045,0,.059,.045,.082,shadow)
          tube([[.097*s,.066,0,.043],[.122*s,.162,-.046,.031],[.079*s,.37,.061,.069]],bronze)
          hand([[.121*s,.577,.06,.072],[s*.18,.629,.162,.048],[s*.084,s>0?.749:.848,.296,.039]])
          tube([[.086*s,1.018,.052,.044],[.119*s,1.116,.008,.034],[.15*s,1.168,-.091,.021],
             [.122*s,1.168,-.162,.006]],edge)
          ball(.134*s,.971,.037,.088,.032,.044,edge,0,-.151*s,.432*s)
       }
       ball(0,.444,0,.166,.259,.187,bronze,-.16)
       tube([[0,.542,0,.146],[0,.742,.016,.096],[0,.874,.041,.077]],bronze)
       ball(0,.932,.093,.139,.157,.135,bronze,.27)
       tube([[0,.93,.171,.106],[0,.884,.242,.061],[0,.836,.206,.047],[0,.743,.182,.008]],edge)
       eye(.097,.961,.172,.018)
       horn([[0,.908,.242,.022],[.034,.888,.307,.017],[.092,.799,.336,.023],
             [.159,.727,.35,.043],[.213,.69,.371,.077]])
    }
 }
 const clockOrigin=[-44.39,-503.32],bayPitch=3.184
 function delacorte(){
    const [cx,cz]=clockOrigin,[x,z]=world(cx,cz)
    const [lon,lat]=CityGeo.inverse(x,z)
    const ground=()=>grade(cx,cz)+.044
    const sides=[-1,1]
    // A performance begins shortly after entering the exhibit. Advance
    // half an hour per minute here so walkers can catch the whole show.
    let epoch=null,last=-Infinity
    const cycle=t=>t-60*floor(t/60)
    function voice(eye,t){
       if(!eye||!Number.isFinite(t))return null
       const y=ground()+7.056
       const d=(eye.x-x)**2+(eye.z-z)**2+(eye.y-y)**2
       if(d>72*72){if(d>88*88)epoch=null;return null}
       if(epoch===null||t<last-.248||t-last>6)epoch=t+.851
       last=t
       return {x,y,z,phase:cycle(t-epoch)}
    }
    function travel(t){
       const u=clamp((cycle(t)-2)/20),d=.087
       return (u<d?u*u/(2*d):u>1-d?1-d-(1-u)**2/(2*d):u-d*.5)/(1-d)
    }
    const pitch=[-.633,.178,.652,2.683,3.373,3.852]
    function frames(out,t){
       const p=travel(t)
       for(let i=0;i<6;i++){
          const a=(i-1)*PI/3+p*tau,theta=pitch[i]+tau*p*3
          out[i].makeRotationY(theta).setPosition(2.415*sin(a),4.587,1.396*cos(a))
       }
       for(let j=0;j<2;j++){
          const s=j?1:-1,u=cycle(t-j+.5)-.5,v=clamp(u<0?-u/.298:u/.682)
          const lift=v*v*(3-2*v)
          out[j+6].makeRotationZ(-s*(.772*lift)).setPosition(s*.589,9.298,.068*s)
       }
       const minutes=600+t*.5
       for(let i=0;i<4;i++){
          const s=i<2?1:-1,a=-minutes*tau/(i%2?720:60)
          const matrix=out[8+i].makeRotationZ(a)
          if(s<0){
             const e=matrix.elements
             for(const n of [0,4,10])e[n]*=-1
          }
          matrix.setPosition(0,7.845,s*(.953-(i%2)*.016))
       }
       out[12].identity()
       return out
    }
    function* menagerie(k,cache,lod){
       const T=k.T,F=lod===0&&!k.eco,S=casting(k,F)
       const skin=cache.bronze??=movingBronze(k,13,'Delacorte / waxed bronze')
       const rest=frames(Array.from({length:13},()=>new T.Matrix4()),0)
       const {ball,block,tube,loop,rod,jointAt}=S
       const amber=0xa77b4e,warm=0x684f39,dark=0x38332c,iron=0x26251c
       for(let i=0;i<6;i++){
          jointAt(i,rest[i])
          tube([[0,.003,0,.324],[0,.032,0,.331],[0,.139,0,.317],[0,.153,0,.294],[0,.155,0,.004]],dark,F?18:12)
          loop(0,.137,0,.313,.313,.009,warm,F?22:12,PI/2)
          S.group(0,.154,0,0,0,0,()=>player(S,i,F))
          yield
       }
       jointAt(12,rest[12])
       // Cast bell. The raised ribs follow the waist, the lip rolls back
       // into the dark underside and the clapper is visible from below.
       tube([[0,8.959,0,.048],[0,8.966,0,.327],[0,8.981,0,.391],
          [0,9.026,0,.413],[0,9.076,0,.394],[0,9.166,0,.293],
          [0,9.32,0,.253],[0,9.627,0,.217],[0,9.689,0,.198],[0,9.737,0,.076],[0,9.772,0,.039]],0x765841,F?26:16)
       for(let [h,r] of [[9.022,.412],[9.082,.381],[9.211,.277],[9.612,.222],[9.668,.217]])
          loop(0,h,0,r,r,.012,amber,F?25:18,PI/2)
       block(0,8.916,0,.329,.086,.26,dark)
       ball(0,8.952,0,.069,.117,.069,warm)
       ball(0,9.817,0,.088,.103,.088,dark)
       for(let j=0;j<2;j++){
          const s=j?1:-1
          jointAt(12,rest[12])
          block(s*.659,8.91,0,.357,.159,.32,dark)
          tube([[s*.688,8.873,.134,.043],[s*.665,9.017,.187,.046],[s*.537,8.99,.101,.069],[s*.658,9.033,.002,.077]],warm)
          ball(s*.672,9.202,0,.131,.235,.153,warm,0,0,s*.119)
          ball(s*.616,9.459,.01,.108,.138,.105,warm)
          ball(s*.543,9.428,.02,.083,.064,.078,amber)
          for(let u of sides){
             ball(s*.615,9.486,u*.102,.047,.052,.033,amber)
             ball(s*.54,9.477,u*.052,.016,.021,.016,iron)
          }
          tube([[s*.697,9.04,-.066,.032],[s*.814,8.968,-.049,.027],
             [s*.861,8.873,-.032,.019],[s*.844,8.789,.023,.013],[s*.806,8.81,.062,.009]],warm)
          ball(s*.595,9.29,-.081*s,.066,.067,.059,warm)
          tube([[s*.619,9.289,-.071*s,.045],[s*.696,9.095,-.119*s,.036],[s*.551,9.043,-.093*s,.028]],warm)
          for(let t of sides){
             ball(.566*s,9.481,.064*t,.033,.029,.029,dark)
             ball(.549*s,9.485,.063*t,.018,.019,.019,iron)
             ball(.625*s,9.467,.118*t,.021,.031,.019,dark)
             ball(.491*s,9.442,.022*t,.018,.012,.011,dark)
             ball(.602*s,8.966,.092*t,.097,.049,.048,warm,0,s*.151)
             for(let n=0;n<3;n++)ball(.528*s,8.95,.092*t+.017*(n-1),.037,.016,.011,amber)
          }
          tube([[.49*s,9.421,-.061,.006],[.467*s,9.406,0,.008],[.49*s,9.421,.061,.006]],dark,4)
          jointAt(6+j,rest[6+j])
          tube([[0,0,0,.051],[-s*.079,-.017,0,.037],[-s*.178,.02,0,.027]],warm)
          ball(-s*.169,.019,0,.042,.039,.039,amber)
          rod([-s*.115,.021,0],[-s*.289,.024,0],.019,warm)
          ball(-s*.296,.024,0,.051,.057,.051,amber)
       }
       for(let j=0;j<4;j++){
          jointAt(j+8,rest[j+8])
          const L=j%2?.254:.368,w=j%2?.028:.018
          block(0,L*.392,0,w,L*1.07,.012,iron)
          tube([[0,L*.79,0,w*.61],[0,L*.93,0,w*1.09],[0,L+.012,0,.002]],iron,5)
          loop(0,-.079,0,.025,.045,.007,iron,10)
          if(j%2===0)ball(0,0,.008,.041,.039,.024,amber)
       }
       const inverse=rest.map(m=>m.invert())
       let lastFrame=-Infinity
       const advance=()=>{
          const t=k.time?.value||0
          if(t===lastFrame)return
          lastFrame=t
          const sound=voice(k.eye,t)
          frames(skin.bones,sound?t-epoch:0)
          for(let j=0;j<12;j++)skin.bones[j].multiply(inverse[j])
       }
       S.finish('Delacorte / six musicians, clockwork and bell',skin,advance)
    }
    // Read water and foot traffic in the local masonry coordinates.
    // The face brick wraps each jamb at a consistent bed height. Keep
    // the curved vault's measured arc-length UVs across its spring.
    function weather(k,m,surface){
       const {T}=k
       const center=new T.Vector3(x,ground(),z)
       m.customProgramCacheKey=()=> 'delacorteFinish'+surface
       m.defines={...m.defines,ARCADE_SURFACE:surface}
       m.onBeforeCompile=s=>{
          s.uniforms.arcadeCenter={value:center}
          s.vertexShader='uniform vec3 arcadeCenter; varying vec3 vArcade;\n'+s.vertexShader.replace('#include <uv_vertex>',`
             #include <uv_vertex>
             vec3 dArc=position-arcadeCenter;
             const mat2 alignArc=mat2(.99803208,.06270541,-.06270541,.99803208);
             vArcade.xz=alignArc*dArc.xz;
             vArcade.y=dArc.y;
             #if ARCADE_SURFACE == 0
                vec2 nArc=alignArc*normal.xz;
                vec2 sheet=vec2(vArcade.x,vArcade.y);
                float vaultX=3.184*clamp(floor(vArcade.x/3.184+.5),-1.,2.);
                float hArc=length(vArcade.xy-vec2(vaultX,2.231));
                bool vault=abs(hArc-.965)<.014&&abs(nArc.y)<.23&&vArcade.y>=2.227&&abs(vArcade.z)<1.081;
                if(vault)sheet=uv;
                else if(abs(normal.y)>.991)sheet=vArcade.xz;
                else if(abs(nArc.x)>.962)sheet.x+=(vArcade.z-1.078)*sign(nArc.x);
                vMapUv=(mapTransform*vec3(sheet,1.)).xy;
                #ifdef USE_BUMPMAP
                   vBumpMapUv=(bumpMapTransform*vec3(sheet,1.)).xy;
                #endif
             #endif
          `)
          s.fragmentShader=`
             varying vec3 vArcade;
             float dustHash(vec2 p){
                vec3 q=fract(vec3(p.xyx)*vec3(.1173,.1351,.1217));
                q+=dot(q,q.yzx+34.33);
                return fract((q.x+q.y)*q.z);
             }
             float dust(vec2 p){
                vec2 c=floor(p),f=fract(p);
                f=f*f*(3.-2.*f);
                return mix(mix(dustHash(c),dustHash(c+vec2(1.,0.)),f.x),
                   mix(dustHash(c+vec2(0.,1.)),dustHash(c+1.),f.x),f.y);
             }
          `+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec3 site=vArcade;
             vec2 panel=vec2(site.x+.612*site.z,site.y-.127*site.z);
             vec2 cell=vMapUv;
             #if ARCADE_SURFACE == 0
                cell*=vec2(8.,20.);
             #elif ARCADE_SURFACE == 1
                panel=site.xz;
                cell*=vec2(10.,16.);
             #else
                cell*=vec2(2.,4.);
             #endif
             float span=length(fwidth(panel));
             float sand=dust(panel*4.712);
             float rain=dust(panel*1.117+vec2(sand*.334,0.));
             float fleck=(dust(panel*263.4)-.5)*(1.-smoothstep(.0018,.0085,span));
             float chip=(dust(panel*81.9)-.5)*(1.-smoothstep(.006,.021,span));
             cell.x+=.5*mod(floor(cell.y)+1.,2.);
             vec2 unit=fract(cell);
             vec2 edge=min(unit,1.-unit);
             float brick=dustHash(floor(cell));
             float joint=min(edge.x*1.77,edge.y)+.022*chip+.013*fleck;
             float soft=1.-smoothstep(.028,.087,joint);
             float ledge=site.y+.035*site.z;
             float stain=dust(panel*vec2(11.3,1.31)+.168*sand);
             float streak=dust(panel*vec2(42.61,3.12)+stain*.23);
             float mottled=.813+.219*rain+.166*sand+.118*(brick-.5)+.294*chip+.431*fleck;
             float shelter=1.-smoothstep(1.02,1.67,abs(site.z));
             float wet=0.;
             float grit=.00041*fleck+.00137*chip-.0017*soft;
             #if ARCADE_SURFACE == 0
                // Thin rust wash below the lead skirt. Pale salts and
                // softened mortar at the stone curb and arch returns.
                float roof=1.-smoothstep(.09,1.217,abs(site.y-3.952)+.32*rain);
                float runoff=smoothstep(.483,.902,stain*.684+streak*.397)*roof;
                float curb=1.-smoothstep(.333,.963,ledge-.228*sand);
                float salts=curb*smoothstep(.453,.739,rain*.351+stain*.513+.261*streak);
                float shade=shelter*smoothstep(.25,2.47,site.y);
                float mortar=soft*(1.-smoothstep(.014,.034,span));
                diffuseColor.rgb*=max(.412,mottled-.181*shade-.32*runoff-.134*curb);
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.154,.099),mortar*(.15+.437*sand));
                diffuseColor.rgb+=vec3(.09,.067,.041)*salts*(.46+soft);
                diffuseColor.rgb+=vec3(.031,.008,.003)*rain*brick;
                wet=clamp(.21*streak+.32*runoff+.21*curb,0.,1.);
             #elif ARCADE_SURFACE == 1
                // Dark perimeter grit falls off over the first paver.
                // The middle of each through lane is polished.
                float u=3.184*clamp(floor(site.x/3.184)+.5,-1.5,2.5);
                float wall=length(max(vec2(0.),abs(site.xz-vec2(u,0.))-vec2(.661,1.118)));
                float gritShelf=(1.-smoothstep(.003,.28+.093*sand,wall));
                float lane=1.-smoothstep(.218,.791,abs(mod(site.x+1.592,3.184)-1.592));
                float traffic=lane*(1.-smoothstep(1.811,7.557,abs(site.z)));
                float spot=smoothstep(.601,.863,rain*.418+sand*.645+chip*.359);
                float peel=smoothstep(.771,.917,dust(panel*22.57)+chip*.119);
                float scuff=peel*spot*(1.-smoothstep(.015,.069,span));
                diffuseColor.rgb*=max(.271,mottled-.364*gritShelf-.157*shelter+.094*traffic-.242*spot-.251*scuff-.076*soft);
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.083,.068,.036),gritShelf*rain*.457);
                wet=clamp(.28*traffic+.51*spot+.22*gritShelf,0.,1.);
                grit+=.0027*sand-.0014*scuff;
             #else
                // Dark splash line around the foot of the pier and
                // long green streaks under the clock's capstone.
                float foot=1.-smoothstep(.017,.271,ledge-.106*sand);
                float side=smoothstep(.392,.867,abs(site.x));
                float crest=smoothstep(6.81,7.16,site.y)*(1.-smoothstep(8.7,8.84,site.y));
                float verdigris=crest*side*smoothstep(.314,.758,stain*.657+.518*streak);
                float drip=smoothstep(.581,.782,stain*.67+streak*.432);
                diffuseColor.rgb*=max(.336,mottled-.386*foot-.203*shelter-.112*drip);
                diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.413,.582,.209),.811*verdigris+.178*foot);
                wet=.43*foot+.27*drip;
             #endif
             grit*=1.-smoothstep(.016,.046,span);
          `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-wet*.331+.166*chip,.392,.937);')
          .replace('#include <normal_fragment_maps>',`
             #include <normal_fragment_maps>
             vec3 ddxArc=dFdx(-vViewPosition),ddyArc=dFdy(-vViewPosition);
             vec3 aArc=cross(ddyArc,normal),bArc=cross(normal,ddxArc);
             float crossArc=dot(ddxArc,aArc);
             if(abs(crossArc)>1.e-9)normal=normalize(normal-(dFdx(grit)*aArc+dFdy(grit)*bArc)/crossArc);
          `)
       }
    }
    function fallen(k,M,at){
       const R=k.rng(455192)
       sheets(k,M.ivy,q=>{
          for(let j=-1;j<=3;j++)for(let s of sides){
             const u=(j-.5)*bayPitch
             for(let i=0;i<5;i++){
                const x=u+s*(.745+R()**2*.249),z=(R()-.5)*2.715
                if(!onPath(x,z))continue
                const a=tau*R(),L=.055+.06*R(),w=(.186+.113*R())*L
                const edge=(p,v,h)=>{
                   const X=x+p*L*cos(a)-v*w*sin(a),Z=z+p*L*sin(a)+v*w*cos(a)
                   return [X,at(X,Z)+.051+h,Z]
                }
                const c=[0x77633a,0x7d4e2f,0x9b713f,0x695937,0x766331][floor(5*R())]
                const root=edge(0,0,.001),tip=edge(1,0,.006),rib=edge(.512,.057,.009)
                for(let d of sides){
                   const P=edge(.354,d,.001),Q=edge(.728,.734*d,.002)
                   q(root,P,rib,null,c);q(P,Q,rib,null,c);q(Q,tip,rib,null,c)
                }
             }
          }
       })
    }
    function* films(k,cache){
       if(cache.faces)return cache.faces
       const T=k.T,R=k.rng(132505)
       const atlas=k.tex(768,384,g=>{
          g.fillStyle='#211f1c';g.strokeStyle='#25251f'
          g.save();g.translate(192,192)
          for(let r of [137,173]){
             g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=7;g.stroke()
          }
          g.font='bold 47px Georgia';g.textAlign='center';g.textBaseline='middle'
          for(let i=0;i<12;i++){
             g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-154,78)
             g.rotate(PI/6)
          }
          g.restore()
          g.fillStyle='#c39955';g.font='bold 46px Georgia';g.textAlign='center'
          g.fillText('DELACORTE',576,54,354);g.fillText('CLOCK',576,102,202)
          g.fillStyle='#1e493d';g.fillRect(384,128,192,256)
          g.strokeStyle='#b4d3bf';g.lineWidth=3;g.strokeRect(390,134,180,244)
          g.fillStyle='#e0daca';g.font='bold 29px Arial';g.fillText('CENTRAL',480,176,155)
          g.font='bold 33px Arial';g.fillText('PARK',480,209,139)
          g.font='bold 62px Arial';g.fillText('ZOO',480,266,153)
          g.fillRect(406,281,148,2)
          g.font='bold 21px Arial';g.fillText('ENTRANCE',480,322,155)
          g.fillText('64 STREET',480,351,150)
          g.fillStyle='#44362a';g.fillRect(580,128,188,256)
          g.strokeStyle='#d0a974';g.lineWidth=4;g.strokeRect(587,135,174,241)
          g.fillStyle='#e9c488';g.font='bold 23px Georgia';g.fillText('DELACORTE',675,186,145)
          g.fillText('CLOCK',675,217,145)
          g.font='bold 31px Georgia';g.fillText('1965',675,269)
          g.font='20px Georgia';g.fillText('CENTRAL',675,329,148);g.fillText('PARK',675,355,143)
       })
       atlas.anisotropy=8
       const label=new T.MeshStandardMaterial({map:atlas,alphaTest:.31,metalness:.24,roughness:.509})
       label.userData.noShadow=true
       yield
       function stone(size,w,h,base,colours,n){
          const map=k.tex(size,size,g=>{
             g.fillStyle=base;g.fillRect(0,0,size,size)
             const d=size/w,l=size/h
             for(let j=0;j<h;j++)for(let i=-1;i<=w;i++){
                const X=(i+(j%2)*.5)*d,Y=j*l
                g.fillStyle=colours[floor(R()*colours.length)]
                g.fillRect(X+.5*n,Y+.44*n,d-.88*n,l-.87*n)
                g.fillStyle='#fff4d318';g.fillRect(X+1,Y+.45*n,d-n,1.21)
                g.fillStyle='#160f0b33';g.fillRect(X+1,Y+l-.54*n,d-n,.98)
                if(h<8)for(let j=0;j<34;j++){
                   g.fillStyle=R()<.51?'#180c0406':'#fffadc10'
                   g.fillRect(X+d*R(),Y,l*.048,l*(.186+.85*R()))
                }
             }
             for(let j=0;j<17393;j++){
                g.fillStyle=R()<.45?'#1816141b':'#fbeccc16'
                g.fillRect(R()*size,R()*size,1.12+R()*3.1,.7+R())
             }
          })
          map.wrapS=map.wrapT=T.RepeatWrapping
          return map
       }
       const red=stone(384,8,20,'#967e66',['#774333','#744536','#894835','#8a5137','#834130','#734437','#8e503d','#704330'],2.1)
       red.repeat.set(1/1.711,1/1.364)
       const brick=new T.MeshStandardMaterial({map:red,bumpMap:red,bumpScale:.019,roughness:.91,side:T.DoubleSide})
       yield
       const pale=stone(256,2,4,'#8a7860',['#c7b696','#cab89f','#c9b79b','#cdbda4'],1.1)
       pale.repeat.set(.471,.452)
       const limestone=new T.MeshStandardMaterial({map:pale,bumpMap:pale,bumpScale:.014,roughness:.789})
       yield
       const granite=stone(384,10,16,'#5c554a',['#897f71','#948b7c','#897f73','#817970','#8b877d','#928b7d','#968d81','#817d74'],1.81)
       granite.repeat.set(.277,.277)
       const path=new T.MeshStandardMaterial({map:granite,bumpMap:granite,bumpScale:.015,roughness:.872,side:T.DoubleSide})
       path.defines={...path.defines,TERRAIN_DEPTH:1}
       path.userData.noShadow=true
       const shell=patina(new T.MeshStandardMaterial({vertexColors:true,metalness:.412,roughness:.448}))
       shell.color.setRGB(1.442,1.379,1.321)
       const ivy=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.648})
       weather(k,brick,0);weather(k,path,1);weather(k,limestone,2)
       return cache.faces={brick,path,limestone,label,shell,ivy}
    }
    const pathRows=[
      // z, left and right limits of the shared paver course
      [-17.861,-9.27,-2.46],[-13.039,-8.154,-1.273],[-9.085,-6.673,.162],
      [-7.481,-6.137,2.391],[-6.644,-8.831,5.617],[-5.477,-8.826,8.197],[-4.681,-7.924,8.276],[-2.11,-4.918,8.438],
      [2.484,-5.098,8.461],[6.041,-4.647,6.916],[9.264,-4.221,4.097],
      [12.972,-4.312,3.961],[16.678,-3.878,4.514],[19.64,-3.9,4.531]
    ]
    function onPath(u,v){
       if(v<pathRows[0][0]||v>pathRows.at(-1)[0])return false
       for(let i=1;i<pathRows.length;i++)if(v<=pathRows[i][0]){
          const [z,l,r]=pathRows[i-1],[Z,L,R]=pathRows[i],f=(v-z)/(Z-z)
          return u>=l+(L-l)*f&&u<=r+(R-r)*f
       }
       return false
    }
    function walk(u,v){return onPath(u,v)?grade(cx+u,cz+v)+.043:null}
    function* building(k,cache,lod){
       const {box:B,rod,group:G,T}=k,near=lod===0,fine=near&&!k.eco,far=lod===2
       const y=ground(),at=(u,v)=>grade(cx+u,cz+v)-y
       const tan=0xcbb899,red=0x814634,black=0x292c2a,gold=0xc39142,tin=0x626467
       const M=far?{}:yield* films(k,cache)
       const pier=M.brick||red,lime=M.limestone||tan,pitch=bayPitch
       const stamp=(u,h,v,w,H,l,r,b,t)=>sheets(k,M.label,q=>q(
          [u-w/2,h-H/2,v,l/768,1-t/384],[u+w/2,h-H/2,v,r/768,1-t/384],
          [u+w/2,h+H/2,v,r/768,1-b/384],[u-w/2,h+H/2,v,l/768,1-b/384]))
       const span=.965,d=1.078,spring=2.231
       // The west service block meets the zoo gallery. Bonded into the
       // arcade is a short wing at the east, beside the school building.
       B(-9.537,1.927,-.573,9.594,5.441,4.842,pier)
       B(-9.556,4.721,-.584,9.721,.196,5.021,lime)
       B(8.873,1.665,-1.404,1.842,4.57,4.974,pier)
       B(8.876,3.99,-1.41,1.891,.133,5.11,lime)
       if(!far){
          B(-9.494,4.486,1.891,9.531,.219,.178,0x5d4b3b)
          for(let i=0;i<4;i++){
             const X=-12.899+i*2.239
             B(X,2.132,1.849,1.548,2.62,.08,0x3c453c)
             for(let s of sides)B(X+.757*s,2.159,1.919,.112,2.708,.113,0x466055)
             B(X,.863,1.93,1.768,.166,.199,lime)
             B(X,3.523,1.905,1.764,.135,.182,lime)
             if(fine){
               B(X,2.119,1.922,.057,2.551,.094,black)
               for(let n=1;n<5;n++)B(X,.912+.523*n,1.92,1.51,.043,.046,black)
             }
          }
       }
       for(let i=-1;i<4;i++){
          const X=(i-.5)*pitch,w=pitch-2*span
          B(X,1.631,0,w,4.753,d*2,pier)
          if(!far){
             B(X,-.142,0,w+.079,.942,d*2+.093,lime)
             for(let s of sides){
                B(X,2.155,s*(d+.028),.947,3.672,.086,pier)
                B(X,3.973,s*(d+.041),.984,.061,.113,lime)
             }
          }
       }
       B(pitch*.5,4.063,0,4*pitch+.091,.131,d*2+.144,lime)
       const detail=far?5:near?22:10
       for(let i=-1;i<3;i++){
          const X=i*pitch
          if(far){B(X,3.611,0,2*span,.775,2*d,red);continue}
          sheets(k,pier,q=>{
             // Intrados UVs use arc length, the spandrels use running bond.
             for(let j=0;j<detail;j++){
                const a=j*PI/detail,b=(j+1)*PI/detail
                const u=X+span*cos(a),v=spring+span*sin(a),U=X+span*cos(b),V=spring+span*sin(b)
                const p=(x,h,z)=>[x,h,z,x,h]
                for(let z of [d,-d])q(p(u,v,z),p(U,V,z),p(U,4.004,z),p(u,4.004,z))
                q([u,v,d,a*span,d],[u,v,-d,a*span,-d],[U,V,-d,b*span,-d],[U,V,d,b*span,d])
             }
          })
          if(!near)continue
          sheets(k,k.pigments,q=>{
             function pt(a,r,z){return [X+cos(a)*r,spring+sin(a)*r,z]}
             const n=fine?33:21
             for(let j=0;j<n;j++)for(let s of sides){
                const a=j*PI/n,b=(j+.914)*PI/n,key=j===(n-1)/2
                const inset=span-.009,outer=key?1.379:1.242,z=s*(d+(key?.084:.048))
                const c=key?0xc0ab8e:[0x804838,0x77402e,0x934931,0x834639][j%4]
                const A=pt(a,inset,z),B=pt(b,inset,z),C=pt(b,outer,z),D=pt(a,outer,z)
                if(s<0)q(A,B,C,D,c)
                else q(A,D,C,B,c)
                if(s<0)q(A,pt(a,inset,s*d),pt(b,inset,s*d),B,0x623828)
                else q(A,B,pt(b,inset,s*d),pt(a,inset,s*d),0x623828)
                q(A,pt(a,inset,s*d),pt(a,outer,s*d),D,0x4d362c)
                q(B,C,pt(b,outer,s*d),pt(b,inset,s*d),0x653526)
             }
          })
       }
       if(!far)yield
       // Patinated sheet-metal skirt and elliptical bronze track.
       B(0,4.296,0,5.989,.396,3.746,tin)
       B(0,4.105,0,6.037,.061,3.819,black)
       B(0,4.531,0,6.09,.078,3.829,0x73706a)
       if(near){
          for(let s of sides){
             for(let j=-7;j<=7;j++)B(j*.389,4.313,s*1.886,.024,.358,.037,0x444749)
             for(let j=-4;j<=4;j++)B(s*3.006,4.296,j*.404,.033,.398,.027,0x46484b)
          }
          for(let j=0;j<48;j++){
             const a=j*tau/48,b=(j+1)*tau/48
             rod(2.415*sin(a),4.576,1.396*cos(a),2.415*sin(b),4.576,1.396*cos(b),.012,black,5)
          }
       }
       B(0,5.627,0,1.616,2.106,1.334,pier)
       for(let s of sides)B(s*.91,5.629,0,.309,2.104,1.423,lime)
       B(0,6.607,0,7.006,.193,3.949,lime)
       B(0,6.731,0,7.112,.068,4.011,0x746754)
       B(0,6.799,0,6.919,.069,3.828,0x48483d)
       B(0,7.832,0,1.844,2.084,1.793,lime)
       for(let s of sides){
          B(s*.907,7.778,0,.281,1.922,1.743,lime)
          B(0,6.896,s*.915,1.847,.075,.147,0x8f816c)
       }
       B(0,8.826,0,1.918,.136,1.866,lime)
       if(far){
          B(0,9.277,0,.563,.893,.551,0x684e36)
          for(let s of sides)B(s*3.168,5.443,0,.07,2.276,.071,black)
          return
       }
       for(let s of sides)G(0,0,0,s>0?0:PI,()=>{
          stamp(0,7.845,.903,.984,.984,0,384,0,384)
          stamp(0,6.028,.673,1.106,.419,384,768,0,128)
          stamp(-1.594,1.554,1.168,.286,.248,580,768,128,384)
       })
       yield
       // Each upright is an open cage. A continuous Greek key sits
       // under the pale eave with gilt rosettes along the principal face.
       const beam=0x272a25
       for(let s of sides)G(0,0,0,s>0?0:PI,()=>{
          for(let u of [-3.116,-1.543,1.543,3.116]){
             const D=abs(u)>2?1.754:1.876
             if(!near){B(u,5.392,D,.047,2.364,.047,black);continue}
             for(let t of sides)for(let q of sides)B(u+.087*t,5.369,D+.09*q,.02,2.307,.022,beam)
             for(let y of [4.335,4.517,5.279,6.093,6.428])B(u,y,D,.214,.031,.214,black)
             B(u,6.311,D+.112,.223,.224,.062,0x433b23)
             rod(u,6.311,D+.147,u,6.311,D+.183,.061,gold,10)
             if(fine)for(let i=0;i<8;i++){
                const a=i*tau/8,x=u+cos(a)*.063,y=6.311+sin(a)*.063
                rod(x,y,D+.145,x,y,D+.171,.026,0xb5893f,5)
             }
             if(fine)for(let j=0;j<4;j++){
                const h=4.555+.377*j
                B(u,h+.298,D+.096,.17,.019,.017,beam)
                B(u-.035,h+.207,D+.096,.019,.18,.018,beam)
                B(u,h+.119,D+.096,.079,.019,.017,beam)
                B(u+.031,h+.164,D+.096,.019,.087,.017,beam)
             }
          }
          for(let h of [6.099,6.434]){
             B(0,h,1.912,6.456,.034,.041,black)
             B(3.216,h,0,.044,.031,3.838,black)
          }
          if(near)for(let j=-13;j<=13;j++){
             const x=j*.237
             B(x-.084,6.262,1.918,.021,.237,.023,beam)
             B(x,6.373,1.919,.189,.021,.024,beam)
             B(x+.084,6.304,1.918,.019,.157,.023,beam)
             B(x+.036,6.234,1.918,.079,.02,.025,beam)
             B(x+.004,6.274,1.918,.019,.072,.024,beam)
          }
       })
       yield
       if(near)yield* menagerie(k,cache,lod)
       else{
          for(let i=0;i<6;i++){
             const a=(i-1)*PI/3,x=2.415*sin(a),z=1.396*cos(a)
             k.sphere(x,5.174,z,.193,.51,.194,0x614937)
             k.sphere(x,5.561,z,.142,.181,.164,0x6a5543)
          }
          rod(0,8.98,0,0,9.739,0,.303,0x6c5343,9)
          for(let s of sides)k.sphere(.617*s,9.129,0,.155,.314,.16,0x644b36)
          for(let s of sides){
             rod(0,7.845,s*.932,-.217,7.958,s*.932,.02,black,4)
             rod(0,7.845,s*.944,.286,8.062,s*.944,.016,black,4)
          }
       }
       yield
       sheets(k,M.path,q=>{
          for(let i=1;i<pathRows.length;i++){
             const [a,x,u]=pathRows[i-1],[b,X,U]=pathRows[i]
             const p=[[x,a],[X,b],[U,b],[u,a]].map(([x,z])=>world(cx+x,cz+z))
             const emit=P=>{
                const ring=P.map(([X,Z])=>{
                   const [x,z]=local(X,Z)
                   return [x-cx,at(x-cx,z-cz)+.043,z-cz,x,z]
                })
                for(let j=2;j<ring.length;j++)q(ring[0],ring[j-1],ring[j],null)
             }
             if(terrain.polygon)terrain.polygon(p,emit);else emit(p)
          }
       })
       // The path crosses an omission in the planimetric surface below
       // the arcade. Keep the grassy bank covered at both ends.
       for(let s of [1,2])sheets(k,k.pigments,q=>{
          for(let i=1;i<pathRows.length;i++){
             const a=pathRows[i-1],b=pathRows[i],x=a[s],z=a[0],u=b[s],v=b[0]
             const h=at(x,z)+.043,H=at(u,v)+.043
             if(s===1)q([x,h,z],[u,H,v],[u,H-.34,v],[x,h-.34,z],0x5b544e)
             else q([u,H,v],[x,h,z],[x,h-.34,z],[u,H-.34,v],0x625a52)
          }
       })
       yield
       if(fine)fallen(k,M,at)
       yield* entrance(k,M,near,fine,stamp,at)
    }
    function ivy(k,M,seed,fine){
       const R=k.rng(seed),botany=[0x47603c,0x5f783d,0x324e34,0x384f2e,0x466336,0x576d32]
       sheets(k,M.ivy,q=>{
          for(let s of [-1,1]){
             for(let vine=0;vine<3;vine++){
                let h=3.31+R()*.658,X=1.581+vine*.397
                let last
                const n=fine?22:13
                for(let j=0;j<n;j++){
                   const t=j/(n-1),x=s*(X+.166*sin(t*11+vine*.471)-max(0,t-.68)*1.423),y=h*t,z=.111+.038*R()+.014*vine
                   if(last)k.rod(...last,x,y,z,.019-.012*t,0x59452c,4)
                   last=[x,y,z]
                   for(let i=0;i<(fine?7:5);i++){
                      const a=R()*tau,l=.302*R(),u=x+cos(a)*l,v=y+sin(a)*l,m=z+R()*.134
                      if(abs(u)<1.389&&v<3.29)continue
                      const f=.069+.079*R(),b=R()*1.699-.797,c=cos(b),d=sin(b),h2=R()*.665
                      const pt=(i,j,r)=>[u+f*(c*i-d*j),v+f*(d*i+c*j),m+f*(r-h2*j)]
                      const c1=botany[floor(R()*botany.length)],c2=botany[floor(R()*botany.length)]
                      const A=pt(0,.454,.038),B=pt(0,-1.,.88),D=pt(0,-.092,.493)
                      q(A,pt(-.648,.54,0),pt(-.708,-.216,.224),D,c1)
                      q(A,D,pt(.704,-.213,.219),pt(.603,.522,.062),c2)
                      q(D,pt(-.664,-.17,.251),B,null,c1)
                      q(D,B,pt(.638,-.167,.233),null,c2)
                   }
                }
             }
          }
       })
    }
    function* entrance(k,M,near,fine,stamp,at){
       const {group:G,box:B,rod}=k
       // The north-facing niches are on separate walls set back from
       // the walk. Relief, frogs, frogs' jets and the ivy are interpreted.
       for(let [x,z,goat] of [[-7.797,-3.019,0],[12.692,-6.44,1]]){
          G(x,at(x,z)+.002,z,PI,()=>{
             if(goat)B(0,1.851,-.221,5.446,4.713,.442,M.brick)
             const y=2.276,r=1.02
             B(0,1.371,.037,2.04,1.812,.081,M.limestone)
             const brown=0x784333,edge=0x512f27
             for(let s of sides){
                B(s*1.141,1.26,.143,.232,2.095,.33,M.brick)
                B(s*1.140,2.247,.183,.319,.094,.411,edge)
             }
             sheets(k,M.limestone,q=>{
                const P=(a,d)=>[r*cos(a),y+r*sin(a),.076,d,.39+r*sin(a)]
                for(let i=0;i<21;i++)q(P(i*PI/21,cos(i*PI/21)),P((i+1)*PI/21,cos((i+1)*PI/21)),[0,y,.076,0,.39],null)
             })
             sheets(k,k.pigments,q=>{
                const P=(a,d,z)=>[cos(a)*d,y+sin(a)*d,z]
                const D=(a,d,h)=>[cos(a)*d,h,sin(a)*d+.088]
                for(let j=0;j<26;j++){
                   const a=j*PI/26,b=(j+1)*PI/26,e=(j+.931)*PI/26
                   q(P(a,r,.31),P(a,1.268,.31),P(e,1.268,.31),P(e,r,.31),j%3?brown:0x844635)
                   q(P(a,r,.31),P(e,r,.31),P(e,r,.073),P(a,r,.073),edge)
                   q(P(a,1.268,.012),P(e,1.268,.012),P(e,1.268,.31),P(a,1.268,.31),edge)
                   q(D(a,1.168,-.332),D(a,1.168,.439),D(b,1.168,.439),D(b,1.168,-.332),brown)
                   q(D(a,.924,.473),D(b,.924,.473),D(b,1.202,.473),D(a,1.202,.473),0xb59f82)
                   q(D(a,1.202,.407),D(a,1.202,.473),D(b,1.202,.473),D(b,1.202,.407),0x9a876e)
                   q(D(a,.938,.419),D(b,.938,.419),D(b,.938,.473),D(a,.938,.473),edge)
                   q([0,.426,.088],D(b,.94,.426),D(a,.94,.426),null,0x3f6764)
                }
             })
             if(!near)return
             B(0,.511,.349,.969,.198,.62,0x675d4d)
             const a=casting(k,fine),{ball,tube}=a,patina=0x4b6053,shade=0x324339,bronze=0x687965
             a.group(0,.598,.371,goat?-1.304:1.274,0,0,()=>{
                for(let s of sides){
                   ball(.116*s,.373,.028,.141,.222,.159,patina,.432,0,.164*s)
                   const raised=s>0?.308:.059
                   tube([[s*.112,.456,.021,.114],[s*.123,.317,.079,.094],[s*.131,raised+.114,-.035,.069],
                      [s*.141,raised,.087,.055]],shade)
                   ball(s*.145,raised,.095,.073,.062,.118,bronze)
                }
                ball(0,.688,-.014,.224,.413,.251,patina,goat?-.396:.191)
                tube([[0,.733,-.086,.201],[0,.999,.017,.122],[0,1.183,.144,.099]],patina)
                ball(0,1.229,.155,.112,.125,.137,bronze)
                ball(0,1.201,.288,.087,.069,.138,patina)
                ball(0,1.222,.386,.066,.041,.041,shade)
                for(let s of sides){
                   ball(s*.103,1.264,.179,.021,.024,.029,shade)
                   ball(s*.105,1.312,.112,.052,.066,.047,patina)
                   tube([[s*.136,.935,.047,.097],[s*.2,.752,.119,.071],
                         [s*.203,goat?1.023:.83,.304,.052],[s*.204,goat?.953:.765,.438,.036]],bronze)
                   ball(s*.204,goat?.946:.761,.433,.042,.078,.057,shade)
                   if(goat)tube([[.066*s,1.322,.113,.038],[.093*s,1.49,.018,.025],[.128*s,1.593,-.122,.009]],shade)
                }
                ball(0,.086,-.137,.273,.114,.329,shade)
                for(let j=0;j<7;j++){
                   const t=j*.972
                   tube([[0,.038,-.132,.076],[.186*cos(t),.191,-.211+.164*sin(t),.089],
                      [.279*cos(t),.297,-.319+.201*sin(t),.003]],patina)
                }
             })
             for(let j=-2;j<=2;j++){
                const t=PI/2+j*.562,X=cos(t),Z=sin(t)
                ball(X*.44,.516,Z*.364+.138,.057,.081,.071,patina)
                if(!goat){
                   const p=[]
                   for(let i=0;i<=7;i++){
                      const t=i/7,r=.449+t*.326
                      p.push([X*r,.553+.346*t*(1-t)-.139*t,Z*r+.091,.0061])
                   }
                   tube(p,0xc8d8cd,5)
                }
             }
             a.emit(M.shell)
             ivy(k,M,goat?3809:5272,fine)
          })
          yield
       }
       if(near){
          for(let [x,z,a] of [[-1.599,1.347,0],[1.602,-1.323,PI]]){
             G(x,at(x,z),z,a,()=>{
                B(0,1.031,0,.061,2.341,.058,0x34392e)
                B(0,1.762,.023,.459,.712,.058,0x1e4737)
                stamp(0,1.762,.057,.452,.705,385,576,129,383)
                B(0,2.188,.021,.116,.127,.129,0x364235)
             })
          }
       }
       const trees=k.world?.motion?.t
       if(trees?.planted){
          const points=[[-6.204,8.866,17.06,6.38,.51,1],[8.499,10.632,17.9,7.35,.45,6],[-7.374,19.058,14.7,5.41,.33,3],
             [-10.428,-6.701,21.31,9.821,.567,6],[4.541,-11.168,19.71,7.342,.445,1],[-.639,-16.379,23.03,11.328,.794,9],
             [10.199,-10.924,15.73,6.672,.425,6],[1.858,-10.101,19.336,8.899,.392,1]]
          trees.planted(points.map(([x,z,h,w,d,s],i)=>[x,at(x,z)-.316,z,h,w,d,s,i*1.927]),{name:'Delacorte',far:!near})
       }
       if(!near||!window.CityBotanical)return
       yield
       const beds=window.CityBotanical(k,{name:'Clock alcoves',seed:907512,fine:false})
       const R=k.rng(443081)
       for(let [x,z,X,Z,n] of [[-5.948,2.45,-5.647,12.93,12],[8.836,2.457,5.169,9.523,10],
                [-9.262,-4.628,-12.265,-6.39,5],[-6.422,-3.699,-6.323,-4.923,3],[-8.951,-3.709,-9.732,-5.01,4],[4.418,-6.92,6.114,-11.119,6],[10.253,-7.181,11.313,-8.344,3],[14.182,-7.565,15.427,-7.624,3]]){
          for(let j=0;j<n;j++){
             const t=(j+.5)/n,u=x+(X-x)*t+.167*R(),v=z+(Z-z)*t+.192*R()
             beds.add('laurel',u,at(u,v)-.24,v,1.277+.448*R(),.862+.528*R(),0xeae8ca)
             if(j%2===1)beds.add('grass',u+.34,at(u,v)-.193,v+.418,.711,.487,0xf6eabe)
          }
       }
       beds.flush()
    }
    function build(k,b,lod=0){
       const cache=k.shared.delacorte??={}
       k.group(b.x,ground(),b.z,b.ry,()=>schedule(k,'clockwork',building(k,cache,lod)))
    }
    return {lon,lat,north:29,w:34,depth:45,h:30,absoluteY:true,nearRange:71,midRange:245,
       phased:true,phaseMid:true,phaseFar:true,walk,build,voice,frames,travel,onPath}
 }
 const delacorteSite=window.DelacorteClock=delacorte()
 const [gateX,gateZ]=clockOrigin
 function bridgeSolid(x,z,w,d){
    rect(gateX+x-w*.5,gateX+x+w*.5,gateZ+z-d*.5,gateZ+z+d*.5)
 }
 for(let i=-1;i<4;i++)bridgeSolid((i-.5)*bayPitch,0,bayPitch-1.81,2.342)
 bridgeSolid(-9.537,-.573,9.594,4.842)
 bridgeSolid(8.873,-1.404,1.842,4.974)
 bridgeSolid(-7.797,-3.721,2.231,1.442)
 bridgeSolid(12.692,-6.963,2.342,1.47)
 for(let [x,z] of [[-6.204,8.866],[8.499,10.632],[-7.374,19.058],[-10.428,-6.701],
       [4.541,-11.168],[-.639,-16.379],[10.199,-10.924],[1.858,-10.101]])bridgeSolid(x,z,.78,.78)
 // Central Garden. The eight measured pool edges, their mitres,
 // camera heights and both glass enclosures share a radial section.
 function seaLions(){
    const lon=-73.97176740498601,lat=40.76783637653039
    const water=12.868,outer=1.935,inner=1.127
    const G=(x,z)=>grade(x-74,z-452.5)
    const edges=basinPoints.map(([x,z],i)=>{
       const [a,b]=basinPoints[(i+1)%8],u=a-x,v=b-z,c=x*v-z*u,L=hypot(u,v)
       return {x,z,u,v,L,nx:v/c,nz:-u/c,angle:atan2(-v,u)}
    })
    function radius(x,z){
       let d=0
       for(const e of edges)d=max(d,e.nx*x+e.nz*z)
       return d
    }
    function basin(u,v){
       const [x,z]=local(u,v)
       return radius(x+74,z+452.5)<1.003
    }
    // The relief mesh has a lawn and a lower soil layer behind the
    // planimetric water. Cut both under the dry gutter. Outside pieces
    // retain their survey slope, winding and original side of the seam.
    const [bx,bz]=world(-74,-452.5)
    const planes=edges.map(({nx,nz})=>[C*nx+S*nz,C*nz-S*nx])
    function carve(p,draw){
       if(p.every(q=>q[0]<bx-10)||p.every(q=>q[0]>bx+10)||
          p.every(q=>q[1]<bz-12)||p.every(q=>q[1]>bz+12))return draw(p)
       const eps=1e-7
       for(const [u,v] of planes){
          const inside=[],outside=[]
          let a=p.at(-1),A=(a[0]-bx)*u+(a[1]-bz)*v-1.008
          for(const b of p){
             const B=(b[0]-bx)*u+(b[1]-bz)*v-1.008
             if(A>eps&&B< -eps||A< -eps&&B>eps){
                const f=A/(A-B),q=[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
                inside.push(q);outside.push(q)
             }
             if(B<=eps)inside.push(b)
             if(B>=-eps)outside.push(b)
             a=b;A=B
          }
          if(outside.length>2)draw(outside)
          if(inside.length<3)return
          p=inside
       }
    }
    function section(x,z,d,n){
       const g=G(x,z)+.058
       // Low apron, four courses of bluestone seating and an upper
       // path. Both ends of the east-west walk ramp up to this path.
       const low=max(12.494,g),high=max(13.069,g+.043)
       const ramp=clamp((2.264*d-abs(z))/(.896*d))
       const f=n/4*(1-ramp)+clamp((d-1.207)/.427)*ramp
       const h=low+(high-low)*f
       return h+(g-h)*clamp((d-1.65)/(outer-1.65))
    }
    const steps=[1.305,1.365,1.425,1.485]
    function walk(x,z){
       if(abs(x)>17||abs(z)>22)return null
       const d=radius(x,z)
       if(d<inner-.028||d>outer)return null
       return section(x,z,d,clamp(ceil((d-steps[0])/.06),0,4))
    }
    function palette(k){
       if(k.shared.zooPool)return k.shared.zooPool
       const {T}=k,R=k.rng(1514)
       const pavers=k.tex(384,384,(g,w,h)=>{
          g.fillStyle='#6b6660';g.fillRect(0,0,w,h)
          for(let i=0;i<10;i++)for(let j=-1;j<5;j++){
             const v=161+R()*35,x=j*w/5+i%2*w/10,y=i*h/10
             g.fillStyle='rgb('+[v+3,v+2,v-3]+')'
             g.fillRect(x+.72,y+.72,w/5-1.44,h/10-1.44)
             g.fillStyle='#e7ddcb87';g.fillRect(x+.75,y+.9,w/5-1.7,1.16)
             g.fillStyle='#635a586d';g.fillRect(x+.76,y+h/10-1.72,w/5-1.52,1.05)
             // Weather at the arris, mineral flecks and worn corners.
             for(let t=0;t<53;t++){
                const L=R(),D=R()
                g.fillStyle=t<10?'#58482b34':t%2?'#604c3d41':'#ffffff57'
                g.fillRect(x+L*w/5,y+(t<10?D*D:D)*h/10,t<10?3.12:1.26,t<10?1.43:.9)
             }
             g.fillStyle='#6356454d'
             g.fillRect(x+.87,y+.93,1+R()*3,1+R()*2)
             g.fillRect(x+w/5-3,y+h/10-2.82,2.97,1.85)
          }
       })
       pavers.wrapS=pavers.wrapT=T.RepeatWrapping;pavers.repeat.setScalar(.329)
       const floor=new T.MeshStandardMaterial({map:pavers,vertexColors:true,side:T.DoubleSide,roughness:.792})
       if(!k.eco){floor.bumpMap=pavers;floor.bumpScale=.014}
       floor.defines={...floor.defines,TERRAIN_DEPTH:1}
       const metal=new T.MeshStandardMaterial({metalness:.683,roughness:.293,vertexColors:true})
       const glass=new T.MeshStandardMaterial({transparent:true,depthWrite:false,color:0x6c9a97,side:T.DoubleSide,opacity:.158,roughness:.095,metalness:.247})
       glass.forceSinglePass=true
       const clear=new T.MeshStandardMaterial({transparent:true,depthWrite:false,color:0x275b5c,side:T.DoubleSide,opacity:.792,roughness:.145,metalness:.32})
       clear.forceSinglePass=true
       const still=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
       return k.shared.zooPool={floor,metal,glass,clear,still}
    }
    function* stepsAndRail(k,m,lod){
       const far=lod===2,near=!lod,fine=near&&!k.eco
       const band=far?[[inner,0],[1.21,0],[1.614,4],[1.661,4],[outer,4]]:
          [[inner,0],[1.207,0],...steps.flatMap((f,n)=>[[f,n],[f,n+1]]),[1.635,4],[1.65,4],[1.806,4],[outer,4]]
       const pt=(e,t,d)=>[(e.x+e.u*t)*d,(e.z+e.v*t)*d]
       const ground=(e,t,d,n)=>{
          const [x,z]=pt(e,t,d)
          return [x,section(x,z,d,n),z,e.L*t*d,d*9.7+n*.147]
       }
       sheets(k,far?m.still:m.floor,q=>{
          for(let e of edges){
             const n=ceil(e.L/(far?2.64:near?.685:1.51))
             for(let i=0;i<n;i++){
                let a,b
                for(let j=0;j<band.length;j++){
                   const [f,step]=band[j],c=ground(e,i/n,f,step),d=ground(e,(i+1)/n,f,step)
                   if(a){
                      const riser=f===band[j-1][0]
                      const color=far?0xbab4a7:riser?0x827d71:f<=1.207?0xb0aba1:
                        f<=1.485?0xc1c0b9:f<=1.65?0xd4d0c7:f<1.86?0xe8e3d9:0xcfc7bb
                      if(!riser)q(a,b,d,c,color)
                      else {
                         if(d[1]>b[1]+.00001)q(a,b,d,null,color)
                         if(c[1]>a[1]+.00001)q(a,d,c,null,color)
                      }
                   }
                   a=c;b=d
                }
                const bottom=p=>[p[0],p[1]-.311,p[2],p[3],p[4]+.311]
                q(a,b,bottom(b),bottom(a),0x807569)
             }
          }
       })
       yield
       const moat=(x,z)=>max(12.331,G(x,z)+.026)
       const sill=(x,z)=>section(x,z,inner,0)
       const top=(x,z)=>sill(x,z)+1.017
       const pt3=(e,t,f,h)=>{
          const [x,z]=pt(e,t,f)
          return [x,typeof h==='function'?h(x,z):h,z]
       }
       sheets(k,m.still,q=>{
          for(const e of edges){
             const n=far?1:ceil(e.L/1.864)
             for(let j=0;j<n;j++){
                const pair=(f,y)=>[pt3(e,j/n,f,y),pt3(e,(j+1)/n,f,y)]
                const [a,b]=pair(1,moat),[c,d]=pair(inner,moat)
                const [u,v]=pair(inner,sill)
                if(near){
                   // The dry slot between the glazing is a trough with
                   // porcelain shoulders and a narrow recessed drain.
                   const [p,r]=pair(1.018,moat),[s,t]=pair(1.101,moat)
                   q(a,b,r,p,0x333f3d)
                   q(p,r,t,s,j%2?0x787b72:0x72766e)
                   q(s,t,d,c,0x323c39)
                }else q(a,b,d,c,0x373b39)
                q(c,d,v,u,0x464a44)
                const [A,B]=pair(1,10.86)
                q(A,B,[0,10.86,0],null,0x164046)
                q(A,a,b,B,0x183c40)
                if(far){
                   const [L,R]=pair(1,water);q(a,b,R,L,0x1a4142)
                   const [M,N]=pair(inner,top);q(u,v,N,M,0x6a7f76)
                }
             }
          }
       })
       if(far)return
       for(let i=0;i<2;i++){
          const f=i?inner:1
          sheets(k,i?m.glass:m.clear,q=>{
             for(let e of edges){
                const n=ceil(e.L/1.864)
                for(let j=0;j<n;j++){
                   const A=pt3(e,j/n,f,i?sill:moat),B=pt3(e,(j+1)/n,f,i?sill:moat)
                   const C=pt3(e,j/n,f,i?top:water),D=pt3(e,(j+1)/n,f,i?top:water)
                   q(A,B,D,C)
                }
             }
          })
       }
       yield
       const r=casting(k,false)
       for(let i=0;i<2;i++){
          const f=i?inner:1
          for(let e of edges){
             const n=ceil(e.L/1.864)
             for(let j=0;j<n;j++){
                const a=pt3(e,j/n,f,i?sill:moat),b=pt3(e,(j+1)/n,f,i?sill:moat)
                const [x,y,z]=pt3(e,j/n,f,i?top:water)
                const end=pt3(e,(j+1)/n,f,i?top:water),Y=a[1]
                const w=i?.046:.035,h=y-Y,steel=i?0x837e73:0x8f948d
                if(i||near){
                   r.block(x,y-h*.5,z,w,h+.041,.061,steel,0,e.angle)
                   if(i)r.rod([x,y,z],end,near?.035:.04,0xc2bcae,fine?9:5)
                   else r.rod([x,y,z],end,.01,0x91a29c,4)
                   if(!near)continue
                   r.block(x,Y+.067,z,w+.03,.134,.082,0x535753,0,e.angle)
                   if(i)r.rod(a,b,.024,0x726b61,4)
                   if(fine&&i)r.block(x,y-.046,z,.109,.046,.088,0x666966,0,e.angle)
                   if(fine)for(let t of [.229,.824]){
                      r.block(x,Y+t*h,z,w+.092,.041,.073,0x9d9f99,0,e.angle)
                   }
                }
             }
          }
       }
       r.emit(m.metal)
    }
    // Rounded jointed stone. Local survey peaks and widths in metres.
    const rocks=[
       [-0.35,1.64,15.69,1.932,2.471,0.045,0.82],
       [1.471,0.774,14.64,1.546,1.907,-0.25,0.74],
       [-1.614,2.964,15.018,1.609,1.507,0.46,0.73],
       [0.19,4.697,15.531,2.068,2.055,0.452,0.668],
       [-1.17,5.514,14.726,1.478,1.792,-0.35,0.71],
       [1.334,5.72,15.636,1.395,1.637,0.39,0.64],
       [-0.318,6.535,14.729,1.86,0.761,0.137,0.72],
       [-0.71,-1.445,13.712,1.621,1.435,0.039,0.633],
       [1.924,-2.343,13.92,1.342,1.504,0.38,0.61],
       [-2.294,-0.989,13.303,1.248,1.047,0.625,0.624],
       [-2.818,-2.87,13.188,1.973,0.944,0.941,0.65],
       [0.074,-4.352,13.627,1.125,1.296,0.368,0.642],
       [-3.585,-4.539,13.342,1.141,1.054,0.35,0.714],
       [-4.531,-3.763,13.074,0.763,0.523,0.33,0.662],
       [-4.091,-5.338,13.034,0.491,0.592,0.555,0.762],
       [2.728,3.536,13.98,1.039,1.598,0.221,0.662],
       [-2.728,4.578,13.434,0.844,0.976,0.617,0.52],
       [3.539,1.162,13.258,0.731,1.181,-0.127,0.662],
       [3.244,-1.571,13.22,0.653,0.822,0.327,0.726],
       [-3.061,1.162,13.17,0.665,0.911,-0.331,0.744],
       [-2.923,-5.451,13.128,0.681,0.591,0.321,0.612],
       [1.262,-4.863,13.274,0.83,0.742,0.545,0.629],
       [0.735,-3.174,13.016,0.799,0.691,0.526,0.721],
       [-1.116,-4.141,13.126,0.738,0.631,0.642,0.79],
       [3.233,4.988,13.294,0.685,0.789,0.229,0.834]
    ]
    function rockSurface(T){
       const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.713})
       m.customProgramCacheKey=()=> 'zooIsland'
       m.onBeforeCompile=shader=>{
          shader.vertexShader='varying vec3 vPoolRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPoolRock=vec3(uv.x,position.y,uv.y);')
          shader.fragmentShader=`
             varying vec3 vPoolRock;
             float rockHash(vec2 v){
                vec3 p=fract(v.xyx*vec3(.1217,.1171,.1133));
                p+=dot(p,p.yxz+42.62);
                return fract((p.x+p.y)*p.z);
             }
             float seamNoise(vec2 p){
                vec2 i=floor(p),f=fract(p);
                f=f*f*(3.-2.*f);
                return mix(mix(rockHash(i),rockHash(i+vec2(1.,0.)),f.x),
                    mix(rockHash(i+vec2(0.,1.)),rockHash(i+1.),f.x),f.y);
             }
          `+shader.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec3 R=vPoolRock;
             vec2 v=vec2(R.x+.47*R.z+.071*R.y,R.y*.94+R.z*.577-R.x*.249);
             float d=length(fwidth(v));
             float vein=seamNoise(v*3.86);
             float g=seamNoise(v*16.2);
             float mica=seamNoise(153.*v)-.5;
             float fleck=(mica-.139*step(.21,mica))*(1.-smoothstep(.003,.019,d));
             float salt=seamNoise(v*42.27)-.5;
             float crack=1.-smoothstep(.029,.086+d,abs(fract(v.y*.67+.287*vein+.039*g)-.5));
             float shade=smoothstep(12.87,13.13,R.y-.105*g-.093*vein);
             float tide=smoothstep(12.83,12.97,R.y-.034*vein);
             float grain=.626+.406*vein+.324*g+.521*salt+.926*fleck-.31*crack;
             diffuseColor.rgb*=max(.272,grain)*mix(vec3(.182,.229,.251),vec3(1.),shade);
             diffuseColor.rgb+=vec3(.006,.014,.014)*(1.-tide);
             float roughRock=.0022*(g+salt*.61+.354*fleck)+.0061*(vein-crack*.639);
          `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.248,.743,shade);')
          .replace('#include <normal_fragment_maps>',`
             #include <normal_fragment_maps>
             vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
             vec3 ca=cross(dy,normal),cb=cross(normal,dx);
             float det=dot(dx,ca);
             if(abs(det)>1.e-9)normal=normalize(normal-(dFdx(roughRock)*ca+dFdy(roughRock)*cb)/det);
          `)
       }
       return m
    }
    function* island(k,m,lod){
       const {T}=k,near=!lod,far=lod===2,fine=near&&!k.eco
       if(!far)m.boulder??=rockSurface(T)
       // Long, sloping beds with a shelf at the wash line, a dark joint
       // and a worn upper face. Keep the two occupied haul-outs exact.
       const section=[[0,.951],[.072,1.004],[.167,.942],[.219,.984],
          [.524,.901],[.577,.79],[.625,.877],[.871,.761],[.955,.536],[1,0]]
       for(let i=0;i<(far?15:rocks.length);i++){
          const [x,z,peak,w,d,angle,e]=rocks[i],u=cos(angle),v=sin(angle)
          const occupied=i===8||i===12,large=i<7
          const n=far?7:near?fine?large||occupied?20:15:large||occupied?13:11:10
          const mr=far?4:near?fine?occupied?12:large?11:8:occupied?9:8:7
          const g=new T.BufferGeometry(),p=[],c=[],uv=[],index=[]
          const tint=new T.Color([0x88796b,0x998975,0x7e7266,0x898276,0x907e6c,0x746a65,0x82786c][i%7])
          const power=3.41+1.03*sin(i*2.413),H=peak-water,tilt=sin(i*2.79+.413)
          for(let j=0;j<=mr;j++){
             const a=PI*(j/mr-.5),r=cos(a)**e,y=sin(a)
             const h=y<0?-1.98*abs(y)**1.06:H*y**.724
             const t=clamp((j-2)/(mr-2)),step=min(8,floor(t*9)),f=t*9-step
             const y0=section[step][0]*(1-f)+section[step+1][0]*f
             const r0=section[step][1]*(1-f)+section[step+1][1]*f
             for(let l=0;l<(j&&j<mr?n:1);l++){
                const b=l*tau/n+.247*i
                const joint=sin(b*3+i*.761+y*.916)*.071+cos(b*5+i*5.27-y*.517)*.046
                const s=r*(1+joint+sin(b*7+i-y*4.13)*.017)
                let m=cos(b)*w*s+.123*w*y,o=sin(b)*d*s-.085*d*y
                let Y=water+h+r*(.183*joint+.026*sin(5.122*i+2.1*b+y)),tone=1
                if(!occupied&&!far){
                   const cb=cos(b),sb=sin(b),dip=sin(b+1.827*i)
                   const bevel=.944/(abs(cb)**power+abs(sb)**power)**(1/power)
                   const fault=clamp((cos(b+.789*i)-.68)*3.125)
                   const edge=(j===0?0:j===1?.713:r0)*(min(bevel,1.207-.392*fault)+joint)
                   const rib=sin(3.813*i+2*b)
                   m=w*(cb*edge+y0*(.102+.143*tilt))
                   o=d*(sb*edge+y0*(.138*cos(i*2.566)-.113))
                   Y=water+(j<2?(j?-1.053:-1.974):H*(y0+y0*(1-y0)*(.593*dip+.118*rib)))
                     +edge*(.35*joint+.021*rib)
                   const seam=clamp(1-abs(9*t-5))*clamp(.723+.596*dip)
                   tone=(1-.384*seam-.23*fault)*(.862+.147*y0+.081*rib)
                }
                const X=x+u*m+v*o,Z=z+u*o-v*m
                p.push(X,Y,Z)
                // Turn the grain across the visitor sight lines. Both the
                // western and northern faces need relief without stretching.
                const U=X*.769-Z*.823+i*.517,V=-.239*X-.274*Z
                uv.push((.577*U-.47*V)/.694,(.249*U+V)/.694)
                const ao=tone*(.812+.14*y+.157*sin(X*1.485+Z*.922+8.711*joint)+.087*cos(b*3+y*7))
                c.push(tint.r*ao,tint.g*ao,tint.b*ao)
             }
          }
          for(let j=1;j<mr;j++)for(let l=0;l<n;l++){
             const a=1+(j-1)*n+l,b=1+(j-1)*n+(l+1)%n
             if(j===1)index.push(0,a,b)
             if(j===mr-1)index.push(a,p.length/3-1,b)
             else index.push(a,a+n,b,b,a+n,b+n)
          }
          for(let [key,array,dim] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,dim))
          g.setIndex(index);g.computeVertexNormals();k.add(g,far?m.still:m.boulder)
          if(near&&(i%6===5))yield
       }
    }
    const period=18.742
    // Arc length is measured down the back. During a leap the nose
    // leads the shoulders and the hind flippers stay in the foam. 
    const jointPitch=.195
    function jumping(t){
       const turn=t-period*floor(t/period+.5),west=turn+.25*period
       return abs(west)<abs(turn)?west:turn
    }
    function stroke(t,out){
       const a=t*tau/period,d=jumping(t),u=abs(d),stop=.442,ease=.127
       const vx=7.25*cos(a)*tau/period,vz=9.395*sin(a)*tau/period
       const omega=tau*11/period,b=omega*t+.247
       const wave=-.122+.038*sin(b),slope=.038*omega*cos(b)
       let y,dy
       if(u<=stop){
          y=.786-4.905*d*d;dy=-9.81*d
       }else {
          const v=9.81*stop,y0=.786-4.905*stop*stop,g=clamp((u-stop)/ease)
          y=y0-v*ease*g*(1-g*.5);dy=-v*(1-g)*Math.sign(d)
          if(g===1){
             const r=clamp((u-stop-ease)/.933),mix=r*r*(3-2*r)
             dy=slope*mix+(wave-y)*6*r*(1-r)*Math.sign(d)/.933
             y+=(wave-y)*mix
          }
       }
       out[0]=7.25*sin(a);out[1]=water+y;out[2]=-9.395*cos(a)
       out[3]=atan2(vx,vz);out[4]=-atan2(dy,hypot(vx,vz))
       out[5]=.17+.126*sin(b*.63636364)+.044*cos(b)
       return out
    }
    function poseRig(T){
       const bones=Array.from({length:19},()=>new T.Matrix4())
       const V=T.Vector3,base=new V(),axis=new V(),other=new V(),K=new T.Matrix4(),M=new T.Matrix4()
       const euler=new T.Euler(),point=new V(),profile=new Float64Array(6)
       function pivot(matrix,x,y,z,yaw,pitch,roll){
          K.makeRotationFromEuler(euler.set(pitch,yaw,roll,'YXZ')).setPosition(x,y,z)
          M.makeTranslation(-x,-y,-z)
          matrix.multiply(K).multiply(M)
       }
       function advance(t){
          const now=t-1.8,r=now*tau/period
          stroke(now,profile)
          base.set(profile[0],profile[1],profile[2])
          const bend=clamp((abs(jumping(now))-.433)/.493)
          for(let side of [-1,1]){
             point.copy(base)
             for(let j=0;j<=6;j++){
                const i=6+j*side,z=j*side*jointPitch
                stroke(now+z*.228,profile)
                const L=clamp((-z-.127)/1.07)*bend
                const yaw=profile[3]+.066*L*sin(r*11+z*3.36)
                const pitch=profile[4]+.158*L*sin(r*11+z*2.91)-.063*clamp(z/.815)
                const m=bones[i].makeRotationFromEuler(euler.set(pitch,yaw,profile[5],'YXZ'))
                axis.setFromMatrixColumn(m,2)
                if(j)point.addScaledVector(other.add(axis).normalize(),jointPitch*side)
                other.copy(axis)
                m.setPosition(point.x-z*axis.x,point.y-z*axis.y,point.z-z*axis.z)
             }
          }
          for(let i=0;i<2;i++){
             const s=i?1:-1,f=bones[13+i].copy(bones[7])
             const stroke=r*11+.138*s
             pivot(f,s*.174,.021,.269,s*(.351*sin(stroke)+.091)*bend,.232*cos(stroke-.579)*bend,s*(-.271+.619*cos(stroke)*bend))
          }
          for(let i=0;i<2;i++){
             const b=bones[15+2*i],head=bones[16+2*i]
             const x=i?2.086:-3.487,z=i?-2.486:-4.662,h=i?13.938:13.349,yaw=i?1.41:2.193
             b.makeRotationY(yaw).setPosition(x,h,z)
             if(i)b.scale(axis.set(.841,.841,.841))
             const f=t*(i?.782:.506)+i*6.717
             const glance=.609*sin(f)+.168*cos(2.99*f+.389)
             const lift=.154*cos(f*2.42+1.257)-.151
             pivot(head.copy(b),0,.658,.138,glance,lift,.062*sin(4.861*f))
          }
          return bones
       }
       return {advance,bones}
    }
    function swimMaterial(T,bones){
       const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.239,metalness:.097})
       const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
       const pose=`
          uniform mat4 track[19];
          attribute float jointKey;
          mat4 spine(){
             float p=clamp(position.z/${jointPitch.toFixed(5)}+6.,0.,11.997);
             int j=int(p);
             float f=fract(p);
             mat4 articulated=track[10];
             if(jointKey<.5)articulated=track[j]*(1.-f)+track[j+1]*f;
             else if(jointKey<2.5)articulated=track[12+int(jointKey)];
             else if(jointKey>3.5){
                int actor=jointKey<4.5?15:17;
                float look=smoothstep(.562,1.023,position.y);
                articulated=track[actor]*(1.-look)+track[actor+1]*look;
             }
             return articulated;
          }
       `
       for(let m of [material,depth]){
          m.customProgramCacheKey=()=> 'seaLionSpine'
          m.onBeforeCompile=s=>{
             s.uniforms.track={value:bones}
             s.vertexShader=pose+s.vertexShader
                .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(spine())*objectNormal;')
                .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(spine()*vec4(position,1.)).xyz;')
             if(m===depth)return
             s.vertexShader='varying vec3 vWet;\n'+s.vertexShader.replace('spine()*vec4(position,1.)).xyz;','spine()*vec4(position,1.)).xyz;vWet=transformed;')
             s.fragmentShader='varying vec3 vWet;\n'+s.fragmentShader.replace('#include <color_fragment>',`
                #include <color_fragment>
                float under=1.-smoothstep(12.42,12.94,vWet.y);
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.063,.054),under*.64);
             `).replace('#include <opaque_fragment>',`
                float glint=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
                vec3 bounce=reflect(-normalize(vViewPosition),normal);
                float hemi=smoothstep(.21,.65,(vec4(bounce,0.)*viewMatrix).y);
                outgoingLight+=(vec3(.118,.158,.194)*glint+.05*hemi)*(.944-.724*under);
                #include <opaque_fragment>
             `)
          }
       }
       return {material,depth}
    }
    function seaLion(S,T,pose,fine){
       // Local +Z points towards the nose. Close rings at the shoulder
       // and throat give a continuous glistening contour under motion.
       const {ball,tube,group,rod,jointAt}=S
       const rest=pose!==0,hide=[0x55402c,0x38271d,0x775037][pose],fins=[0x302724,0x211c1a,0x39271e][pose]
       const mask=[0x644e3d,0x514338,0x826143][pose],snout=[0x917157,0x836e55,0x947659][pose]
       const black=0x161516
       const base=rest?3+pose:0,id=new T.Matrix4()
       jointAt(base,id)
       const line=rest?
          [[-.14,-.148,-1.106,.033,.012],[-.091,-.065,-.964,.106,.074],[-.054,.046,-.762,.139,.119],
           [-.031,.081,-.586,.19,.147],[-.021,.121,-.368,.268,.191],[-.011,.193,-.192,.306,.237],
           [0,.283,-.045,.339,.295],[0,.395,.074,.333,.292],[0,.509,.108,.302,.267],
           [0,.653,.127,.267,.229],[0,.758,.147,.224,.211],[0,.865,.186,.186,.183],
           [0,.941,.233,.154,.153],[0,1.025,.267,.143,.139],[0,1.079,.303,.128,.129],[0,1.107,.331,.111,.114]]:
          [[0,.044,-.895,.034,.027],[0,.037,-.818,.087,.067],[0,.028,-.705,.12,.097],
           [0,.024,-.581,.141,.124],[0,.019,-.448,.158,.14],[0,.016,-.304,.181,.164],
           [0,.012,-.167,.198,.182],[0,.003,-.021,.211,.196],[0,.001,.108,.231,.211],
           [0,.003,.222,.228,.208],[0,.007,.317,.216,.196],[0,.019,.409,.183,.177],
           [0,.015,.498,.159,.154],[0,.015,.576,.135,.131],[0,.021,.675,.121,.118],[0,.024,.733,.108,.103]]
       // A broader bull and a smaller female share the paired joint rig.
       // Vary the nape, chest and ridge without moving the pelvis, head
       // pivot, shoulders or rock contact rings.
       if(rest)for(let i=8;i<line.length;i++){
          const p=line[i],f=sin((i-7)*PI/9)
          const width=pose===1?1+.127*f:1-.084*f
          p[0]+=(pose===1?-.014:.009)*f
          p[3]*=width;p[4]*=width
       }
       tube(line,hide,fine?19:13,[1,0,0])
       for(let s of [-1,1]){
          // Paired hind flippers flare, with separate distal digits.
          const u=rest?-.117:0,y=rest?-.138:.035,z=rest?-1.002:-.806
          tube([[u+s*.033,y+.059,z+.113,.064,.034],[u+s*.06,y+.024,z+.011,.061,.049],
             [u+s*.091,y-.017,z-.086,.074,.037],[u+s*.112,y-.012,z-.145,.091,.022],
             [u+s*.118,y-.016,z-.201,.06,.012]],fins,fine?11:7,[1,0,0])
          for(let j=-2;j<3;j++){
             tube([[u+s*(.117+j*.028),y,z-.13,.02,.018],
                [u+s*(.124+j*.033),y-.021,z-.19,.023,.012],
                [u+s*(.139+j*.034),y-(rest?.105:.027),z-.264-j*.009,.012,.009],
                [u+s*(.138+j*.034),y-(rest?.119:.024),z-.279-j*.009,.003,.003]],fins,fine?7:4,[1,0,0])
          }
          if(rest){
             tube([[s*.193,.544,.104,.083,.1],[s*.255,.422,.111,.11,.13],[s*.308,.324,.105,.095,.143],
                [s*.392,.204,.154,.083,.132],[s*.448,.118,.166,.055,.126],[s*.518,.034,.184,.044,.111],
                [s*.593,-.027,.239,.039,.096],[s*.657,-.061,.324,.024,.094],[s*.694,-.086,.38,.018,.072],
                [s*.723,-.09,.431,.009,.009]],fins,fine?11:8,[1,.3,0])
          }else{
             jointAt(s<0?1:2,id)
             tube([[s*.144,.022,.284,.056,.092],[s*.217,.024,.276,.061,.125],
                [s*.317,.019,.198,.052,.12],[s*.416,.011,.095,.047,.113],
                [s*.521,.006,-.009,.039,.105],[s*.594,-.004,-.103,.028,.091],
                [s*.668,.013,-.208,.021,.066],[s*.699,.022,-.308,.009,.011]],fins,fine?11:7,[0,1,0])
             jointAt(base,id)
          }
       }
       if(!rest)jointAt(3,id)
       for(let s of [-1,1])if(rest)tube([[s*.081,.709,.334,.007],[s*.127,.785,.309,.008],[s*.138,.899,.262,.003]],mask,5)
       group(0,rest?1.093:.027,rest?.329:.726,0,rest?-.501:.14,0,()=>{
          ball(0,0,.036,.147,pose===1?.175:.143,.179,hide,.192)
          ball(0,-.054,.115,.137,.108,.169,mask,.096)
          ball(0,-.099,.211,.112,.056,.106,hide)
          ball(0,-.024,.196,.093,.087,.119,mask,.172)
          ball(0,-.067,.242,.111,.02,.097,black,-.093)
          for(let s of [-1,1]){
             ball(s*.056,-.032,.253,.071,.051,.083,snout,.08,s*.113)
             ball(s*.098,.021,.14,.044,.041,.044,mask)
             ball(s*.111,.026,.161,.024,.026,.027,black)
             if(fine)ball(s*.117,.037,.185,.004,.005,.003,0xd5d7c9)
             ball(s*.132,-.006,-.044,.019,.045,.018,hide,.737)
             for(let j=0;j<(fine?8:4);j++){
                let l=fine?j:j*2
                tube([[s*.103,-.007-.005*l,.275-.003*l,.0022],
                   [s*(.155+.003*l),-.014-.008*l,.319-.012*l,.0019],
                   [s*(.214+.003*l),-.038-.009*l,.326-.016*l,.0014],
                   [s*(.241+.003*l),-.053-.011*l,.313-.02*l,.00046]],0xd8c4a3,4)
             }
          }
          ball(0,.011,.301,.077,.042,.049,0x241e1a,-.123)
          for(let s of [-1,1])ball(.043*s,.017,.338,.013,.018,.009,black,0,0,s*-.502)
       })
    }
    function* train(k,m){
       const {T}=k,fine=!k.eco
       const rig=m.rig??=poseRig(T),skin=m.swim??=swimMaterial(T,rig.bones)
       const S=casting(k,fine)
       for(let pose=0;pose<3;pose++){
          seaLion(S,T,pose,fine)
          yield
       }
       const clock=m.epoch??={value:0}
       let origin,last=-Infinity
       const advance=()=>{
          const t=k.time?.value||0
          if(t===last)return
          if(t-last>4){
             let west=false
             if(k.eye){
                const [x,z]=local(k.eye.x,k.eye.z)
                west=x< -80&&abs(z+452.5)<8
             }
             origin=t+(west?period*.25:0)
          }
          clock.value=t-origin
          rig.advance(clock.value)
          last=t
       }
       advance()
       const mesh=S.finish('California sea lions',skin,advance)
       mesh.geometry.boundingSphere.center.set(0,water,0)
       mesh.geometry.boundingSphere.radius=11.75
    }
    function splash(k,m){
       const {T}=k,R=k.rng(182192)
       const p=[],uv=[],vel=[],index=[]
       // Two short trains of droplets at the push off and re-entry.
       // Launch and splash points come from the water crossings of
       // the nose, sternum and paired flippers in the moving rig.
       for(let j=0;j<(k.eco?133:319);j++){
          const entry=j%2===0,side=j%4<2?-1:1
          const speed=.81+R()**1.69*2.677
          const lateral=side*(.126+.219*R()+.22*(R()-.5)),start=entry?.985:-.99
          const x=start+.36*(R()-.5),delay=entry?.091+.561*R():-.59+.573*R()
          const drift=(entry?.196:.523)+(R()-.5)*1.571,dz=side*(.194+R()*(side<0?.663:1.136))
          const size=.0035+.017*R()**2.26
          for(let a of [-1,1])for(let b of [-1,1]){
             uv.push(a,b);p.push(x,lateral,delay);vel.push(drift,speed,dz,size)
          }
          const i=j*4
          index.push(i,i+1,i+2,i+2,i+1,i+3)
       }
       const g=new T.BufferGeometry()
       for(let [key,array,dim] of [['position',p,3],['uv',uv,2],['velocity',vel,4]])g.setAttribute(key,new T.Float32BufferAttribute(array,dim))
       g.setIndex(index)
       g.boundingSphere=new T.Sphere(new T.Vector3(-3.21,water+.29,-4.46),8.81)
       if(!m.drops){
          const mat=m.drops=new T.MeshBasicMaterial({transparent:true,color:0xdaefef,depthWrite:false,side:T.DoubleSide})
          mat.forceSinglePass=true
          mat.customProgramCacheKey=()=> 'zooSplashes'
          mat.onBeforeCompile=s=>{
             s.uniforms.lap=m.epoch
             s.vertexShader='uniform float lap;attribute vec4 velocity;varying vec3 vDroplet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
                float t=lap-1.8;
                float pass=mod(t+9.371,18.742)-9.371;
                float west=step(abs(pass+4.6855),abs(pass));
                float age=pass+4.6855*west-position.z;
                float h=age*(velocity.y-4.905*age);
                float line=position.x+velocity.x*age;
                float width=position.y+velocity.z*age;
                vec3 transformed=mix(vec3(line,12.868+h,-9.31+width),vec3(-7.124+width,12.868+h,-1.21*line),west);
                vDroplet=vec3(uv,smoothstep(0.,.036,h));
                if(h<0.)transformed=vec3(0.,11.,0.);
             `).replace('#include <project_vertex>',`
                vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
                mvPosition.xy+=vDroplet.z*uv*velocity.w*vec2(1.,1.+.326*abs(velocity.y-9.81*age));
                gl_Position=projectionMatrix*mvPosition;
             `)
             s.fragmentShader='varying vec3 vDroplet;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
                float r=length(vDroplet.xy);
                diffuseColor.a*=vDroplet.z*(1.-smoothstep(.42,1.,r))*.864;
                outgoingLight*=.47+1.7*smoothstep(.53,.982,dot(vDroplet.xy,vec2(.36,.77))+.526);
                #include <opaque_fragment>
             `)
          }
       }
       const drops=new T.Mesh(g,m.drops)
       drops.name='Surface spray';drops.matrix.copy(k.frame());drops.matrixAutoUpdate=false
       drops.renderOrder=2
       k.parent.add(drops)
    }
    function ripples(k,clock){
       const {T}=k
       const m=new T.MeshStandardMaterial({transparent:true,depthWrite:false,opacity:.668,color:0x284e51,roughness:.142,metalness:.123})
       m.customProgramCacheKey=()=> 'centralGardenWater'
       m.onBeforeCompile=s=>{
          s.uniforms.poolTime=clock
          s.vertexShader='varying vec2 vPool;varying vec3 vEye;\n'+s.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             vPool=uv;
             vEye=cameraPosition-position;
          `)
          s.fragmentShader=`
             varying vec2 vPool;
             varying vec3 vEye;
             uniform float poolTime;
             float rippleHash(vec2 p){
                vec3 a=fract(vec3(p.xyx)*vec3(.1531,.1972,.1367));
                a+=dot(a,a.yzx+37.61);
                return fract((a.x+a.y)*a.z);
             }
             float rip(vec2 q){
                vec2 i=floor(q),f=fract(q);
                f=f*f*(3.-2.*f);
                return mix(mix(rippleHash(i),rippleHash(i+vec2(1.,0.)),f.x),
                  mix(rippleHash(i+vec2(0.,1.)),rippleHash(i+1.),f.x),f.y);
             }
             vec2 ripSlope(vec2 q){
                vec2 i=floor(q),f=fract(q),r=f*f*(3.-2.*f);
                float a=rippleHash(i),b=rippleHash(i+vec2(1.,0.));
                float c=rippleHash(i+vec2(0.,1.)),d=rippleHash(i+1.);
                return vec2(mix(b-a,d-c,r.y),mix(c-a,d-b,r.x))*6.*f*(1.-f);
             }
             float islandRay(vec2 p,vec3 D,vec2 origin,vec3 scale){
                vec3 O=vec3(p.x-origin.x,0.,p.y-origin.y)*scale;
                vec3 V=normalize(D*scale);
                float a=max(0.,dot(-O,V));
                return (1.-smoothstep(.776,1.137,length(O+V*a)))*exp(-a*.119);
             }
          `+s.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec2 p=vPool;
             float t=poolTime;
             float a=(t-1.8)*${(tau/period).toFixed(9)};
             vec2 swimmer=vec2(7.25*sin(a),-9.395*cos(a));
             vec2 travel=normalize(vec2(7.25*cos(a),9.395*sin(a)));
             vec2 offset=p-swimmer;
             float along=-dot(offset,travel);
             float across=dot(offset,vec2(-travel.y,travel.x));
             float rd=abs(across+.073*along*along);
             float w=length(vec2(rd,along*.36));
             float wake=(1.-smoothstep(.047,.54,abs(rd-.243-.21*along)))*smoothstep(-.68,.31,along)*(1.-smoothstep(1.1,3.83,along));
             float pass=mod(t-1.8+9.371,18.742)-9.371;
             float west=step(abs(pass+4.6855),abs(pass));
             float leap=pass+west*4.6855;
             float landing=smoothstep(.114,.351,leap)*(1.-smoothstep(.55,.924,leap));
             vec2 flow=vec2(.314,.143)*t;
             float s=rip(p*vec2(3.31,5.85)+flow);
             float f=rip(p*vec2(10.3,15.4)-flow*1.517+s*.57);
             float g=rip(p*vec2(36.8,42.6)+flow*2.713+f*.61);
             float foot=length(fwidth(p));
             vec2 foamCoord=vec2((along-.38)*.742,across);
             float spray=(1.-smoothstep(.09,.79,length(foamCoord)))*(.109+landing*.946);
             float foam=(.441*wake+.671*spray)*smoothstep(.314,.75,g*.741+f*.401);
             vec2 reach=mix(vec2(p.x,p.y+9.31),vec2(-p.y*.83,p.x+7.124),west);
             for(int i=0;i<2;i++){
                float side=i==0?-1.:1.;
                float age=leap-side*.356+.189;
                float range=length(reach-vec2(side+age*.079,.0));
                float ring=range-age*.851;
                float mass=1.-smoothstep(.09,.474,abs(ring)+.241*(g-.5));
                foam+=mass*smoothstep(-.14,.047,age)*(1.-smoothstep(.35,1.55,age))*(g+f*.371);
             }

             float caustic=smoothstep(.585,.883,f*.56+s*.383+g*.342);
             diffuseColor.rgb*=.724+.44*s+caustic*.572;
          `).replace('#include <normal_fragment_maps>',`
             #include <normal_fragment_maps>
             vec2 slope=ripSlope(p*vec2(3.31,5.85)+flow)*vec2(.099,.123);
             slope+=ripSlope(p*vec2(10.3,15.4)-flow*1.517+s*.57)*vec2(.119,.142)*(1.-smoothstep(.036,.117,foot));
             slope+=ripSlope(p*vec2(36.8,42.6)+flow*2.713+f*.61)*vec2(.096,.114)*(1.-smoothstep(.011,.04,foot));
             slope+=.138*wake*vec2(-travel.y,travel.x)*cos(24.*w-9.*t+f);
             normal=normalize(mat3(viewMatrix)*vec3(-.998*slope.x-.0627*slope.y,1.,.0627*slope.x-.998*slope.y));
          `).replace('#include <opaque_fragment>',`
             vec3 E=normalize(vEye);
             vec3 N=normalize(vec3(vec4(normal,0.)*viewMatrix));
             vec3 R=reflect(-E,N);
             vec3 D=vec3(.998032*R.x-.062705*R.z,R.y,.998032*R.z+.062705*R.x);
             float F=pow(1.-clamp(dot(N,E),0.,1.),3.72);
             float island=max(islandRay(p,D,vec2(0.,3.47),vec3(.311,.321,.216)),
                max(islandRay(p,D,vec2(1.54,-2.36),vec3(.54,.88,.43)),
                islandRay(p,D,vec2(-3.23,-4.1),vec3(.58,1.61,.62))));
             vec2 ray=D.xz/max(.025,length(D.xz));
             float screenTree=.378+.172*sin(ray.x*24.29+ray.y*45.46)+.045*sin(ray.y*65.);
             vec3 canopy=mix(vec3(.034,.067,.022),vec3(.133,.161,.095),f);
             vec3 sky=mix(vec3(.767,.996,1.141),vec3(.166,.347,.64),smoothstep(.24,.93,D.y));
             vec3 env=mix(canopy,sky,smoothstep(screenTree-.03,screenTree+.055,D.y));
             env=mix(env,vec3(.119,.103,.09),clamp(island*1.4,0.,1.));
             float fres=.143+.474*F;
             outgoingLight=mix(outgoingLight,env,fres)+.561*foam;
             diffuseColor.a=clamp(.504+.47*F+.513*foam+.327*island,.492,.984);
             #include <opaque_fragment>
          `)
       }
       return m
    }
    function movingPool(k,m,lod){
       const mat=lod===2?m.still:m.surface??=ripples(k,m.epoch??={value:0})
       sheets(k,mat,q=>{
          for(let i=0;i<8;i++){
             const p=([x,z])=>[x,water,z]
             q(p(basinPoints[(i+1)%8]),p(basinPoints[i]),[0,water,0],null,0x345d5d)
          }
       })
    }
    const stems=[
       [-13,-22.5,17.46,7.118,0.491,1],
       [16.558,-20.952,23.31,9.526,0.616,9],
       [-16.122,24.285,19.843,8.157,0.542,6],
       [15.335,22.431,21.629,9.103,0.49,9],
       [-19.477,11.916,18.655,7.221,0.457,1],
       [-19.519,-10.334,20.867,9.411,0.566,9],
       [18.545,-7.612,18.512,8.441,0.619,1],
       [18.005,8.429,20.688,9.149,0.594,9],
       [5.87,23.942,14.986,6.266,0.414,6],
       [-7.518,24.121,16.97,7.861,0.429,1],
       [-7.49,-23.767,15.64,6.91,0.46,1],
       [7.361,-25.375,14.35,6.781,0.539,3]
    ]
    function* garden(k,lod){
       const trees=k.world?.motion?.t
       if(trees?.planted){
          const rows=stems.map(([x,z,h,w,d,s],i)=>[x,G(x,z)-.219,z,h,w,d,s,i*1.881])
          trees.planted(rows,{name:'Central Garden',far:!!lod})
       }
       if(lod||!window.CityBotanical)return
       yield
       const R=k.rng(165709),beds=window.CityBotanical(k,{name:'Zoo beds',seed:41489,fine:false})
       for(let [x,z,X,Z,n] of [[-19.61,-12.43,-19.83,-3.28,10],[-19.76,4.12,-19.077,13.585,12],
             [18.594,-13.314,18.826,-4.1,11],[18.163,4.119,18.611,14.191,11],[-7.52,-24.14,-14.88,-22.799,8],
             [5.783,-24.17,10.388,-23.559,5],[-15.773,23.936,-5.64,23.977,9],[5.161,24.014,15.383,23.113,9]]){
          for(let i=0;i<n;i++){
             const t=(i+.48)/n,u=x+(X-x)*t+.238*R(),v=z+(Z-z)*t+.293*R()
             beds.add(i%6?'laurel':'hydrangea',u,G(u,v)-.213,v,1.31+R()*.573,.784+R()*.617,0xefe7bf)
             if(i%2===1)beds.add('grass',u-.674,G(u-.674,v)-.222,v,.636,.447,0xf7efc8)
          }
       }
       beds.flush()
    }
    function block(x,z){
       if(abs(x)>21||abs(z)>26)return false
       return stems.some(([a,b,,,d])=>hypot(x-a,z-b)<d*.5+.211)
    }
    function* model(k,lod){
       const m=palette(k)
       yield
       yield* stepsAndRail(k,m,lod)
       yield
       yield* island(k,m,lod)
       yield
       if(!lod){yield* train(k,m);splash(k,m)}
       movingPool(k,m,lod)
       yield
       yield* garden(k,lod)
    }
    function build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>schedule(k,'seaLions',model(k,lod)))
    }
    return {bins:[],lon,lat,north:29,w:57,depth:63,h:32,absoluteY:true,nearRange:78,midRange:224,
       phased:true,phaseMid:true,phaseFar:true,walk,block,build,basin,carve,radius,stroke,rocks,poseRig,period,jointPitch,water}
 }
 const paths=[
   [[-270.22,-491.788],[-265.94,-492.12],[-261.87,-493.314]],
   [[-301.528,-491.79],[-306.18,-491.576],[-313.602,-491.431]],
   [[-59,-452.52],[-53,-452.52],[-48,-452.52]]
 ]
 const nearPath=(x,z)=>paths.some(p=>p.some((a,i)=>i&&CityGeo.closest(a,p[i-1],x,z)[2]<2.63))
 function clear(x,z){
   return inside(x,z,-302,-271,-511,-482)||inside(x,z,-137,-13,-517,-342)||inside(x,z,-316,-243,-393,-302)||
     inside(x,z,-315,-258,-497,-486)&&nearPath(x,z)
 }
 function maskTree(x,z){
   if(x<X-380||x>X+6||z>Z-260||z<Z-574)return false
   return clear(...local(x,z))
 }
 function maskFurniture(X,Z){
    if(maskTree(X,Z)||kinderberg.maskFurniture(X,Z))return true
    if(X> -861&&X< -758&&Z> -5525&&Z< -5453){
       const [x,z]=local(X,Z)
       if(inOverlook(x,z)||ventArea(x,z))return true
    }
    if(X< -821||X> -728||Z< -5608||Z> -5510)return false
    const [x,z]=local(X,Z)
    if(!rockBounds(x,z))return false
    const dx=x-westEdge(z)
    if(abs(dx)<1.23)return true
    if(dx<0)return false
    if(z< -477)return false
    if(z> -414&&x< -240)return false
    return x< -217.513+.261*(z+440)-.023*max(0,z+437)**2||abs(sideRise(x,z))<1.562&&startRise(x,z)>-8.36
 }
 function init(k){
   terrain=k.height||(()=>0)
   porch=grade(DX+9.797,DZ-3.23)+.133
 }
 const step=(a,n,h)=>h*ceil(clamp(a)*n)/n
 function walk(u,v){
   const x=u-170,z=v-488
   if(!inside(x,z,-336,0,-536,-280))return null
   if(x< -263&&z< -476){
     let y=dairyGrade(x,z)
     if(y!==null)return y
   }
   if(abs(z+452.422)<1.812){
     const r=abs(x+29.34),side=x> -29.34?1:-1
     if(r<12.21&&r>7.225){
       const base=grade(-29.34+side*12.21,-452.422),top=grade(-29.34,-452.422)+3.224
       return base+step((12.21-r)/4.985,20,top-base)
     }
   }
   if(inside(x,z,-259,-245,-374,-364)&&underTent(x,z))return grade(x,z)+.057
   if(inside(x,z,-307,-241,-365,-301)&&CityGeo.contains(rink,x,z))return grade(x,z)+.053
   if(inside(x,z,-313,-243,-384,-342)&&CityGeo.contains(apron,x,z))return grade(x,z)+.016
   if(nearPath(x,z))return grade(x,z)+.027
   return null
 }
 function block(u,v){
   const x=u-170,z=v-488
   if(!inside(x,z,-333,0,-524,-286))return false
   if(inside(x,z,-329,-241,-397,-300)){
     for(let i=0;i<rink.length;i++){
       if(i===17||i===26||i===12)continue
       if(CityGeo.closest(rink[i],rink[(i+1)%rink.length],x,z)[2]<.085)return true
     }
   }
   return false
 }
 // Sheets are groups of independent flat-shaded triangles and quads.
 // k.add copies the finished vertices before each yield. Keep one small
 // page between calls and hold it privately until a complete group is
 // ready, even when two construction jobs alternate or nest.
 let spareSheet
 function sheetPage(n,old){
   const page={n,P:new Float32Array(n*3),U:new Float32Array(n*2),V:new Float32Array(n*3),
     N:new Float32Array(n*3),I:new Uint32Array(n*2)}
   if(old){
     page.P.set(old.P);page.U.set(old.U);page.V.set(old.V);page.I.set(old.I)
   }
   return page
 }
 function sheets(k,mat,fn){
   const {T}=k,t=new T.Color()
   let page,count=0,indices=0
   function vertex(p){
     const i=count*3,j=count*2
     page.P[i]=p[0];page.P[i+1]=p[1];page.P[i+2]=p[2]
     page.U[j]=p[3]??p[0];page.U[j+1]=p[4]??p[2]
     page.V[i]=t.r;page.V[i+1]=t.g;page.V[i+2]=t.b
     count++
   }
   function face(A,B,C,D,tint=0xffffff){
     if(!page){page=spareSheet||sheetPage(512);spareSheet=null}
     if(count+4>page.n)page=sheetPage(page.n*2,page)
     const i=count,I=page.I
     t.setHex(tint)
     vertex(A);vertex(B);vertex(C)
     I[indices++]=i;I[indices++]=i+1;I[indices++]=i+2
     if(D){vertex(D);I[indices++]=i;I[indices++]=i+2;I[indices++]=i+3}
   }
   const frames=fn(face)
   if(frames?.next){
     function* rows(){
       for(const step of frames){emit();yield step}
       emit()
     }
     schedule(k,fn.name||'foliage',rows())
   }else emit()
   function emit(){
     if(!count)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(page.P.subarray(0,3*count),3))
     g.setAttribute('uv',new T.BufferAttribute(page.U.subarray(0,2*count),2))
     g.setAttribute('color',new T.BufferAttribute(page.V.subarray(0,3*count),3))
     g.setAttribute('normal',new T.BufferAttribute(page.N.subarray(0,3*count),3))
     g.setIndex(new T.BufferAttribute(page.I.subarray(0,indices),1))
     g.computeVertexNormals();k.add(g,mat)
     if(page.n<=8192&&(!spareSheet||page.n>spareSheet.n))spareSheet=page
     page=null;count=indices=0
   }
 }
 const phases=(k,...steps)=>{if(k.phases)k.phases(...steps);else for(const fn of steps)fn()}
 function schedule(k,name,it,finish){
   const next=()=>{
     const t=it.next()
     if(!t.done)phases(k,next)
     else if(finish)finish(t.value)
   }
   Object.defineProperty(next,'name',{value:name})
   phases(k,next)
 }
 function* materials(k){
   const {T}=k,R=k.rng(187241)
   // CPU canvas for procedural films. getImageData on the normal GPU
   // canvas can stall a frame while landmark shaders are compiling.
   function* film(w,h,p,bias=127,gain=.102){
     const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
     const g=canvas.getContext('2d',{willReadFrequently:true})
     const job=p(g,w,h)
     if(job?.next)yield*job
     let state=19331
     for(let y=0;y<h;){
       yield
       const rows=min(h-y,y<64?32:96)
       const data=g.getImageData(0,y,w,rows),px=data.data
       for(let i=0;i<px.length;i+=4){
         state=(Math.imul(state,1664525)+1013904223)>>>0
         const m=((state>>>24)+(state&255)-bias)*gain
         px[i]+=m;px[i+1]+=m;px[i+2]+=m
       }
       g.putImageData(data,0,y)
       y+=rows
     }
     const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     return map
   }
   function* material(w,h,scaleX,scaleY,draw,bump){
     yield
     const map=yield* film(w,h,draw)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(scaleX,scaleY)
     const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.86})
     if(bump&&!k.eco){m.bumpMap=map;m.bumpScale=bump}
     return m
   }
   function rgb(n,b=0){return 'rgb('+[n+b,n+b*.68,n-b*.43].map(Math.floor).join(',')+')'}
   // Draw the larger films in short stripes too. Otherwise the first
   // grain readback inherits thousands of canvas strokes in a single frame.
   const veneer=yield* material(768,512,.1667,.259,function* veneer(g,w,h){
     const grain=['#1a16134c','#2e251f2d','#463e2e17','#f8f1db16','#fbfcec20','#f8f1df34']
     g.fillStyle='#534e48';g.fillRect(0,0,w,h)
     for(let j=0;j<14;j++){
       const y=j*h/14,v=h/14,n=5+floor(R()*5),o=-R()*w/n
       for(let i=0;i<=n;i++){
         const x=o+i*w/n,d=w/n,L=97+R()*55,t=R()*21-4
         g.fillStyle=rgb(L,t);g.fillRect(x+1,y+1,d-2,v-2)
         g.fillStyle='rgba(255,249,226,.36)';g.fillRect(x+2,y+1,d-4,1.4)
         g.fillStyle='rgba(23,21,18,.33)';g.fillRect(x+1,y+v-4,d-4,3)
         for(let i=0;i<25;i++){
           g.fillStyle=grain[floor(6*R())];g.fillRect(x+3+R()*(d-22),y+3+R()*(v-7),.9+R()*17,.9+R()*3)
         }
       }
       if(j%2){g.getImageData(0,0,1,1);yield}
     }
   },.039)
   const brick=yield* material(512,512,.333,.333,function* brick(g,w,h){
     const tones=Array.from({length:20},(_,a)=>'rgb('+(118+a*1.5)+','+floor(60+a*1.215)+','+floor(47+a*1.095)+')')
     g.fillStyle='#aa8a76';g.fillRect(0,0,w,h)
     for(let j=0;j<36;j++)for(let i=-1;i<=13;i++){
       if(j%9===8&&i===-1){g.getImageData(0,0,1,1);yield}
       const x=i*40+(j%2)*20,y=j*h/36
       g.fillStyle=tones[floor(R()*tones.length)];g.fillRect(x,y,38.6,12.75)
       g.fillStyle='#3913004c';g.fillRect(x+1,y+11,37,1.84)
     }
   },.036)
   const slate=yield* material(384,384,.51,.55,(g,w,h)=>{
     g.fillStyle='#3b3e3f';g.fillRect(0,0,w,h)
     for(let j=0;j<9;j++)for(let i=0;i<13;i++){
       const a=floor(R()*36);g.fillStyle='rgb('+(84+a)+','+(94+a)+','+(103+a)+')';g.fillRect(i*32-(j%2)*16,j*h/9,30.5,h/9-2.4)
     }
   },.025)
   const path=yield* material(384,384,.33,.33,(g,w,h)=>{
     g.fillStyle='#89857d';g.fillRect(0,0,w,h)
     for(let j=0;j<6;j++)for(let i=-1;i<6;i++){
       g.fillStyle=rgb(159+R()*18,14);g.fillRect(i*64+(j%2)*32+1,j*64+1,63,63)
     }
   },.0054)
   const pigment=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   const metal=new T.MeshStandardMaterial({color:0x654838,metalness:.56,roughness:.55})
   const front=(w,h,draw)=>new T.MeshLambertMaterial({map:k.tex(w,h,draw),side:T.DoubleSide})
   yield
   const signs=front(1024,1024,(g,w,h)=>{
     g.textAlign='center';g.textBaseline='middle'
     const words=['CENTRAL PARK ZOO','WOLLMAN RINK','The Dairy','VISITOR CENTER   ·   GIFT SHOP','C E N T R A L   G A R D E N','TROPIC ZONE','PENGUINS  &  SEA BIRDS','T I C K E T S']
     // Reserve the first strip for both faces of the Central Garden
     // gate and its two smaller wayfinders. No larger map is needed.
     g.fillStyle='#173632';g.fillRect(0,0,698,128)
     g.fillStyle='#fcf4dc';g.font='bold 76px Arial';g.fillText('Central Park Zoo',349,46,642)
     g.font='21px Georgia';g.fillText('A Wildlife Conservation Society Park',349,101,624)
     g.fillStyle='#4d3727';g.fillRect(698,0,134,128)
     g.fillStyle='#fff0c2';g.font='bold 20px Arial';g.fillText('ENTRANCE',765,33,118)
     g.font='italic 21px Georgia';g.fillText('Entrada',765,64)
     g.fillRect(729,96,66,4)
     g.beginPath();g.moveTo(790,86);g.lineTo(807,98);g.lineTo(790,110);g.fill()
     g.fillStyle='#152d2e';g.fillRect(832,0,192,128)
     g.font='bold 16px Arial';g.textAlign='left'
     for(const [j,t] of ['Zoo Tickets','Tisch Children’s Zoo','Dancing Crane Café','4-D Theater'].entries()){
       g.fillStyle='#f6eed8';g.fillText(t,843,21+29*j,138)
       g.fillStyle='#efce7e';g.fillText(j===1?'↑':'→',994,21+29*j,18)
       if(j<3)g.fillRect(844,35+29*j,164,1)
     }
     g.textAlign='center'
     for(let i=1;i<8;i++){
       g.fillStyle=i===1?'#153453':i===2?'#722e1d':'#184f46';g.fillRect(0,i*128,w,128)
       g.lineWidth=3;g.strokeStyle='#efc884';g.strokeRect(8,i*128+8,w-16,112)
       g.fillStyle='#fff5cf';g.font=i===2?'bold 89px Georgia':'bold 84px Arial';g.fillText(words[i],512,i*128+67,w-62)
     }
   })
   const mesh=front(128,128,g=>{
     g.fillStyle='#2b3734';for(let i=0;i<128;i+=8){g.fillRect(i,0,1.2,128);g.fillRect(0,i,128,1.2)}
   })
   mesh.map.wrapS=mesh.map.wrapT=T.RepeatWrapping
   // A hard alpha test breaks the weave into isolated dots beyond the
   // first court. Preserve its average coverage in the mip levels.
   mesh.map.repeat.set(1.47,1.61)
   mesh.transparent=true;mesh.opacity=.881;mesh.depthWrite=false;mesh.forceSinglePass=true
   // Foliage cutouts are embedded as one shared texture. The four
   // variants contain leaf sprays, two flowering bushes and dark laurel.
   yield
   const leaves=document.createElement('canvas');leaves.width=1024;leaves.height=256
   {
     const g=leaves.getContext('2d',{willReadFrequently:true})
     const r=k.rng(791162)
     const tones=Array.from({length:61},(_,i)=>'rgb('+[125,151,66].map(t=>floor(t*(i+30)/90))+')')
     const dot=(x,y,L,t,s,c)=>{
       g.fillStyle=c;g.beginPath();g.ellipse(x,y,L,t,s,0,tau);g.fill()
     }
     for(let i=0;i<4;i++){
       if(i)yield
       const x=i*256+128
       for(let j=0;j<26;j++){
         if(j%5===4)yield
         const a=tau*r(),d=34+r()*48,bx=x+d*cos(a),by=126+d*sin(a)
         g.strokeStyle='#5b5a32';g.lineWidth=2;g.beginPath();g.moveTo(x,224);g.lineTo(bx,by);g.stroke()
         for(let l=0;l<62;l++){
           const t=tau*r(),v=r()*32,X=bx+v*cos(t),Y=by+v*sin(t)
           const h=.33+r()*.44+.21*(1-Y/256),L=7+r()*6
           dot(X,Y,L,L*.43,t,tones[max(0,min(60,floor(h*90-29.5)))])
           if(i>1&&r()<.084)dot(X,Y,4.7,4.1,t,i===2?'#de708e':'#fbecd9')
         }
       }
     }
   }
   const atlas=new T.CanvasTexture(leaves);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
   const leaf=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide})
   leaf.vertexColors=true;leaf.alphaTest=.34;leaf.emissiveMap=leaf.map;leaf.emissive.setHex(0xaba68b)
   yield
   const acrylic=yield* film(384,768,(g,w,h)=>{
     const W=6.096/7.719*w,H=13.411/15.69*h,u=4.268/15.69*h
     g.translate(w/2,h/2)
     g.fillStyle='#a7abad';g.fillRect(-w/2,-h/2,w,h)
     g.fillStyle='#2f62a2';g.fillRect(-W/2,-H/2,W,H)
     g.fillStyle='#379cd9';g.fillRect(-W/2,-u/2,W,u)
     g.lineWidth=2.53;g.strokeStyle='#f9f9f2';g.strokeRect(-W/2,-H/2,W,H)
     g.beginPath()
     for(let a of [-1,1]){g.moveTo(-W/2,a*u/2);g.lineTo(W/2,a*u/2);g.moveTo(0,a*u/2);g.lineTo(0,a*H/2)}
     g.stroke()
   },255,.056)
   const courtPaint=new T.MeshLambertMaterial({map:acrylic,side:T.DoubleSide})
   // A single terrain-conforming summer pad replaces 14 layered court
   // sheets. Project their exact metric spacing onto the same paint field.
   // At Pond eye height this surface is edge-on behind Gapstow.
   // An uncovered MSAA pixel centre can extrapolate its depth all the
   // way through the bridge. Use the covered sample in that case only.
   // On the court keep centre interpolation across the coplanar seams.
   courtPaint.defines={...courtPaint.defines,TERRAIN_DEPTH:1}
   courtPaint.customProgramCacheKey=()=>'wollman-14-pad-v4'
   courtPaint.onBeforeCompile=s=>{
     const depth=T.ShaderChunk.logdepthbuf_fragment.replace(/\bvFragDepth\b/g,
       '(vFragDepth>95.?vFragDepth:1.+1./gl_FragCoord.w)')
     s.fragmentShader=s.fragmentShader.replace('#include <logdepthbuf_fragment>',depth)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec2 dCourt=vMapUv+vec2(271.,333.);
       vec2 boxCourt=mat2(${ca},${-sa},${sa},${ca})*dCourt;
       float rowCourt=floor(boxCourt.y/16.5+.5);
       float startCourt=rowCourt<-.5?-20.5:(rowCourt>.5?-19.:-19.75);
       float maxCourt=rowCourt<-.5?5.:(rowCourt>.5?2.:4.);
       float idxCourt=clamp(floor((boxCourt.x-startCourt)*.125+.5),0.,maxCourt);
       vec2 paintCourt=boxCourt-vec2(startCourt+idxCourt*8.,clamp(rowCourt,-1.,1.)*16.5);
       vec2 sizeCourt=vec2(7.719,15.69);
       vec2 uvCourt=.5+paintCourt/sizeCourt;
       vec2 hardCourt=clamp(uvCourt,.012,.988);
       // The texel derivatives are continuous across cell boundaries.
       vec2 mCourt=boxCourt/sizeCourt;
       #if __VERSION__ >= 300
          vec3 tintCourt=textureGrad(map,hardCourt,dFdx(mCourt),dFdy(mCourt)).rgb;
       #else
          vec3 tintCourt=texture2D(map,hardCourt).rgb;
       #endif
       float edgeCourt=.478*(1.-smoothstep(.18,.25,abs(uvCourt.y-.5)));
       float skidCourt=texture2D(map,.08*fract(.328*boxCourt.yx)).r;
       float trackCourt=.97+.073*(skidCourt-.423)+.023*sin(5.03*boxCourt.x+2.31*boxCourt.y);
       diffuseColor.rgb*=tintCourt*trackCourt*(1.-.028*edgeCourt);
     `)
   }
   courtPaint.userData.noShadow=true
   return {courtPaint,leaf,veneer,slate,brick,pigment,path,metal,signs,mesh}
 }
 // Vaux's Dairy. Roof heights and cross wings follow the 2017
 // topobathymetric returns and 2021 building polygon. See the measured
 // offsets, photographic checks and interior limits in research/parkSouth.md.
 function* dairyPalette(k){
    if(k.shared.dairyPalette)return k.shared.dairyPalette
    const {T}=k,R=k.rng(137495)
    // Four strongly directional finishes. All maps have wrap-safe
    // horizontal edges and a whole number of courses in each repeat.
    function* field(kind,n,w,h,roughness,bump){
       const a=new Uint8ClampedArray(n*n*4)
       const noise=Float32Array.from({length:64*64},()=>R()-.5)
       // A scan line shares the same two lattice rows. Interpolate
       // each endpoint once before crossing the row, keeping the
       // original order of operations through the clamped byte write.
       function band(cols,levels=cols){
          const mask=levels-1,stride=n/cols
          let prev=new Float64Array(n),next=new Float64Array(n),last=-2
          const line=new Float64Array(n)
          function horizontal(dst,layer){
             const col=(layer&mask)*64
             for(let i=0;i<cols;i++){
                const a=noise[col+i],b=noise[col+((i+1)&mask)]
                for(let j=0;j<stride;j++){
                   const u=(j+.5)/stride
                   dst[i*stride+j]=a*(1-u)+b*u
                }
             }
          }
          return y=>{
             const t=(y+.5)*levels/n,j=floor(t),v=t-j
             if(j!==last){
                const swap=prev;prev=next;next=swap
                if(j!==last+1)horizontal(prev,j)
                horizontal(next,j+1)
                last=j
             }
             for(let i=0;i<n;i++)line[i]=prev[i]*(1-v)+next[i]*v
             return line
          }
       }
       const fine=band(64),medium=band(16),coarse=band(4),chip=kind===1?band(16,64):null
       const cuts=[0,.047,.137,.232,.29,.355,.47,.512,.588,.699,.774,.836,.948,1]
       const rows=[6,8,4,7,7,4,9,6,5,7,6,5,9]
       function row(y){
          const v=(y+.5)/n,F=fine(y),D=medium(y),M=coarse(y),G=chip&&chip(y)
          for(let x=0;x<n;x++){
             const u=(x+.5)/n,O=4*(x+y*n)
             const random=R()+R()-1
             const f=F[x],d=D[x],m=M[x]
             let red=0,green=0,blue=0
             if(kind===0){
                // Narrow blue slate changes colour one shingle at a time.
                const V=v*10,j=floor(V),U=u*11+.5*(j%2),i=floor(U)
                const c=noise[j*64+i%11],q=V-j
                const gap=min(U-i,1+i-U)*n/11+.34*f
                const end=min(q,1-q)*n/10+.49*f
                const l=98+48*c+17*m+14*d+15*f+18*random+12*q
                   -62*clamp(1.61-gap)-42*clamp(1.702-end)+17*clamp(1-abs(end-1.83))
                red=l-7;green=l+3+c*3;blue=l+10+c*11
             }else if(kind===1){
                // Short and long faces of rock-faced schist. A lighter
                // mortar bed peeks through at the shadowed lower edge.
                const V=v+(.61*f+.41*d)/n
                let j=0
                while(j<12&&V>=cuts[j+1])j++
                const span=rows[j],U=u*span+noise[19+7*j]+(f+d*.72)*span/n
                const i=floor(U),sh=noise[(j*85+(i+span)%span+517)&4095]
                const gap=min(min(U-i,i+1-U)*n/span,min(V-cuts[j],cuts[j+1]-V)*n)
                const fleck=G[x]
                const rough=93+36*sh+21*m+48*fleck+57*f+42*random
                const l=rough+39*clamp(1.576-gap)-44*clamp(1.-abs(gap-2.08)*.32)+14*clamp((V-cuts[j])*n*.307)
                red=l-3;green=l+1;blue=l+3+4*m
             }else if(kind===2){
                const U=u*14,V=v*7,j=floor(U)
                const f1=V+.5*(j%2),i=floor(f1)
                const joint=min(min(U-j,1+j-U)*n/14,min(f1-i,1+i-f1)*n/7)
                const tint=noise[(19*j+367*(i%7)+3)&4095]
                const age=32*random+19*f+21*m+23*d+47*tint
                const s=clamp((joint+.52*f)*.639)
                red=74+(61+age*.896)*s;green=74+(16+age*.843)*s;blue=66+(5+age*.718)*s
             }else{
                // Broad grey floor slabs inside. Leave narrow, quiet
                // joints around the central displays.
                const U=u*5,V=v*5,X=floor(U),Y=floor(V)
                const t=noise[X+Y*64]
                const joint=min(U-X,1+X-U,V-Y,1+Y-V)*n/5
                const l=97+t*14+16*f+13*d+17*random-41*clamp(1.22-joint)
                red=l+2;green=l-2;blue=l-4
             }
             a[O]=red;a[O+1]=green;a[O+2]=blue;a[O+3]=255
          }
       }
       for(let y=0;y<n;y++){
          if(y===2||y%8===0)yield
          row(y)
       }
       const map=new T.DataTexture(new Uint8Array(a.buffer),n,n)
       map.wrapS=map.wrapT=T.RepeatWrapping
       map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
       map.repeat.set(1/w,1/h);map.generateMipmaps=true;map.needsUpdate=true
       map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
       const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:bump,roughness,side:T.DoubleSide})
       return mat
    }
    const n=k.eco?256:512
    const slate=yield* field(0,n,3.681,2.05,.486,.0091)
    const stone=yield* field(1,n,2.932,2.421,.854,.038)
    const paver=yield* field(2,256,1.767,1.749,.753,.009)
    const flooring=yield* field(3,256,3.021,3.037,.806,.0061)
    const approach=new T.MeshStandardMaterial({map:flooring.map,roughness:.873,color:0xccc8c5,side:T.DoubleSide})
    const trim=new T.MeshStandardMaterial({vertexColors:true,roughness:.592,metalness:.021})
    const pane=new T.MeshStandardMaterial({color:0x80a7b9,roughness:.263,metalness:.161,transparent:true,
       opacity:.256,depthWrite:false,side:T.DoubleSide})
    pane.userData.noShadow=true
    const warm=new T.MeshBasicMaterial({color:0xffebc1})
    warm.userData.noShadow=true
    const [cx,cz]=world(DX,DZ)
    function daylight(mat,key){
       mat.customProgramCacheKey=()=>key===0?'DairyLight-trim':'DairyLight-floor'
       mat.onBeforeCompile=s=>{
          s.uniforms.originDairy={value:new T.Vector3(cx,porch,cz)}
          s.uniforms.yawDairy={value:new T.Vector2(C,S)}
          s.uniforms.grainDairy={value:stone.map}
          s.vertexShader='varying vec3 dPoint; uniform vec3 originDairy; uniform vec2 yawDairy;\n'+
            s.vertexShader.replace('#include <begin_vertex>',`
              #include <begin_vertex>
              vec3 qD=position-originDairy;
              dPoint=vec3(dot(qD.xz,yawDairy*vec2(1.,-1.)),qD.y,dot(qD.xz,yawDairy.yx));
            `)
          s.fragmentShader='varying vec3 dPoint;uniform sampler2D grainDairy;\n'+
            s.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              vec3 D=dPoint;
              float path=1.-smoothstep(2.3,4.89,abs(D.z));
              float covered=1.-smoothstep(8.6,10.23,abs(D.x));
              float room=(1.-smoothstep(-5.559,-5.119,D.z))*smoothstep(-13.189,-12.915,D.z)
                       *(1.-smoothstep(9.3,9.823,abs(D.x)));
              float edge=1.-smoothstep(0.,.245,D.y);
              float aisle=1.-smoothstep(.31,.58,abs(abs(D.x)-4.97));
              float grain=texture2D(grainDairy,.364*D.xy+.527*D.zy).g;
              float dust=texture2D(grainDairy,vec2(.521,.11)*D.xz+.662*D.y).r;
              float wear=smoothstep(.156,.357,grain)*smoothstep(.08,.19,dust);
              float age=.923+.342*grain+.137*dust;
              float soil=edge*(1.-room)*(.29-.158*path-.128*aisle);
              diffuseColor.rgb*=age*(1.-soil)+.053*wear;
              float rafter=exp(-abs(abs(D.z+9.212)-2.754)*1.432)*smoothstep(3.19,5.62,D.y);
              float base=min(9.418-abs(D.x),min(D.z+12.989,-5.532-D.z));
              float desk=max(abs(D.x)-3.,abs(D.z+10.904)-.491);
              float shelf=max(abs(D.x+.421)-1.49,abs(D.z+7.87)-.427);
              float stand=max(abs(abs(D.x)-7.63)-.52,abs(D.z+8.646)-1.125);
              float foot=edge*(1.-smoothstep(.017,.627,min(desk,min(shelf,stand))));
              float toe=edge*(1.-smoothstep(.07,.671,base));
              diffuseColor.rgb*=1.-room*(.74*foot+.419*toe);
              float glow=room*(.352+.159*smoothstep(.11,2.1,D.y)+.504*rafter);
              glow+=covered*path*(.058+.044*aisle);
              float lining=smoothstep(3.77,4.22,D.y)*covered*(1.-smoothstep(3.601,3.819,abs(D.z)));
              float gap=abs(fract(D.x*6.5)-.5);
              float pixel=fwidth(D.x)*6.5;
              diffuseColor.rgb*=1.-.298*lining*(1.-smoothstep(.012,.062+pixel,gap))*(1.-smoothstep(.064,.269,pixel));
              totalEmissiveRadiance+=diffuseColor.rgb*glow*vec3(1.04,.927,.816);
            `)
       }
    }
    for(let [i,m] of [trim,paver,flooring].entries())daylight(m,i)
    yield
    return k.shared.dairyPalette={slate,stone,trim,paver,flooring,pane,warm,approach}
 }
 function parkKit(k,b,lod,m){
    const {T,group}=k,near=!lod,fine=near&&!k.eco,far=lod===2
    const ivory=0xe9debe,butter=0xdaba68,rust=0x873e32,deep=0x532d24,ochre=0xa27a46,brass=0xd4a44f,
       slate=0x65727a,shadow=0x49382c,sand=0xc1ae8a,black=0x27312d,cream=0xf2e5c8,plaster=0xe7dbbf
    const unity=new T.BoxGeometry(1,1,1),colors=new Map(),xyz=new T.Vector3(),sz=new T.Vector3()
    const mat=new T.Matrix4(),quat=new T.Quaternion(),rot=new T.Euler()
    const colorset=new T.Color()
    const tint=(g,col)=>{
       const C=new Float32Array(g.attributes.position.count*3)
       colorset.setHex(col)
       for(let i=0;i<C.length;i+=3){C[i]=colorset.r;C[i+1]=colorset.g;C[i+2]=colorset.b}
       g.setAttribute('color',new T.BufferAttribute(C,3))
       return g
    }
    const pose=(x,y,z,w,h,d,a,b,c)=>mat.compose(xyz.set(x,y,z),quat.setFromEuler(rot.set(b,a,c,'YXZ')),sz.set(w,h,d))
    function box(x,y,z,w,h,d,col,a=0,b=0,c=0){
       if(w<=0||h<=0||d<=0)return
       if(col?.isMaterial||far)return k.box(x,y,z,w,h,d,col,a,b,c)
       let g=colors.get(col)
       if(!g){g=tint(unity.clone(),col);colors.set(col,g)}
       k.add(g,m.trim,pose(x,y,z,w,h,d,a,b,c))
    }
    function put(g,x,y,z,col,a=0,b=0,c=0){
       const numeric=!col?.isMaterial
       if(numeric&&!far)tint(g,col)
       k.add(g,numeric&&!far?m.trim:col,pose(x,y,z,1,1,1,a,b,c))
    }
    function beam(A,B,w,h,col){
       const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],l=hypot(x,y,z)
       if(l<1e-6)return
       box(A[0]+x*.5,A[1]+y*.5,A[2]+z*.5,w,h,l,col,atan2(x,z),-Math.asin(clamp(y/l,-1,1)))
    }
    function pin(x,y,z,r,h,col,rx=0,n=fine?10:7,rTop=r){
       put(new T.CylinderGeometry(rTop,r,h,n),x,y,z,col,0,rx)
    }
    function baluster(x,y,z,profile,col,n=fine?10:7){
       put(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),n),x,y,z,col)
    }
    // The rails and pointed reveals have many small holes. Build two
    // indexed caps and one hard-edged strip for the reveals, preserving
    // the orientation of both the outer contour and its openings.
    function panel(P,H,x,y,z,d,col,a=0,mitre=null){
       const loops=[P,...(H||[])].map((row,j)=>{
          const q=row.map(([u,v])=>new T.Vector2(u,v))
          if(T.ShapeUtils.isClockWise(q)===(j===0))q.reverse()
          return q
       })
       const faces=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
       const p=[],n=[],uv=[],idx=[]
       for(let u of loops)for(let pt of u){
          p.push(pt.x,pt.y,d);n.push(0,0,1);uv.push(pt.x,pt.y)
       }
       const count=p.length/3
       if(d)for(let u of loops)for(let pt of u){
          p.push(pt.x,pt.y,0);n.push(0,0,-1);uv.push(pt.x,pt.y)
       }
       for(let f of faces){
          idx.push(f[0],f[1],f[2])
          if(d)idx.push(count+f[2],count+f[1],count+f[0])
       }
       if(d)for(let line of loops){
          for(let i=0;i<line.length;i++){
             const u=line[i],v=line[(i+1)%line.length]
             const l=hypot(v.x-u.x,v.y-u.y)
             if(l<.00001)continue
             const A=p.length/3
             p.push(u.x,u.y,0,v.x,v.y,0,v.x,v.y,d,u.x,u.y,d)
             for(let j=0;j<4;j++)n.push((v.y-u.y)/l,(u.x-v.x)/l,0)
             uv.push(0,0,l,0,l,d,0,d)
             idx.push(A,A+1,A+2,A,A+2,A+3)
          }
       }
       const g=new T.BufferGeometry()
       // Meeting walls at the octagonal pavilion share one mitre
       // from front arris to back, including their projecting bases.
       if(mitre){
          const [edge,slope]=mitre,scale=1/hypot(1,slope)
          for(let i=0;i<p.length;i+=3)if(abs(abs(p[i])-edge)<.00001){
             p[i]+=Math.sign(p[i])*(z+p[i+2])*slope
             if(abs(n[i])>.999){n[i]*=scale;n[i+2]=-slope*scale}
          }
       }
       for(let [s,t,f] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(s,new T.Float32BufferAttribute(t,f))
       g.setIndex(idx)
       put(g,x,y,z,col,a)
    }
    const ring=(x,y,r,n=fine?20:12)=>Array.from({length:n},(_,i)=>[x+r*sin(tau*i/n),y+r*cos(tau*i/n)])
    function curve(W,H,Y=0,n=fine?W>2?28:16:10){
       // Consecutive radii meet at a point. The tangent at the
       // springing is vertical, with a smooth return to each jamb.
       const R=(W*W+H*H)/(2*W),a=Math.asin(min(1,H/R))
       return Array.from({length:n+1},(_,i)=>{
          const u=2*i/n-1,q=a*(1-abs(u))
          return H<=W?[W*sin(u*PI/2),Y+H*cos(u*PI/2)]:[Math.sign(u)*(W-R+R*cos(q)),Y+R*sin(q)]
       })
    }
    function edging(x,y,z,W,H,t,d,c,n){
       const a=curve(W,H,0,n),b=curve(W+t,H+t,0,n).reverse()
       panel(a.concat(b),null,x,y,z,d,c)
    }
    const frame=(x,y,z,col,w,h,t=.051,d=.087)=>{
       for(let s of [-1,1]){
          box(x+s*(w-t)*.5,y,z,t,h,d,col)
          box(x,y+s*(h-t)*.5,z,w-2*t,t,d,col)
       }
    }
    return {T,group,near,far,fine,box,put,beam,pin,baluster,panel,ring,curve,edging,frame,
       ivory,butter,rust,deep,ochre,brass,slate,shadow,sand,black,cream,plaster}
 }
 // The relief grid is coarser than the outcrop and the edge of the
 // shrub beds. Fence bases, mulch, lamp feet, and schist all meet the
 // same city lawn height. Keep the painted sidewalk through the hall.
 const dairyEarth=(x,z)=>grade(DX+x,DZ+z)-porch-.173
 const dairyFence=[
    [[10.183,-3.532],[13.119,-3.482],[16.038,-3.561],[19.212,-3.981]],
    [[10.196,3.484],[13.319,3.494],[15.938,3.679],[18.764,4.369]],
    [[-10.239,3.47],[-13.081,3.474],[-15.918,3.522],[-19.893,3.676]]
 ]
 for(let line of dairyFence)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],L=hypot(c-a,d-b),x=(b-d)*.027/L,z=(c-a)*.027/L
    wall([[a+x,b+z],[c+x,d+z],[c-x,d-z],[a-x,b-z]].map(([u,v])=>[DX+u,DZ+v]))
 }
 const dairyRock=[[12.521,-8.777,2.24,3.726,1.624,-.142],
    [11.636,-6.294,1.153,2.03,.812,.173],[13.929,-7.466,1.526,2.437,.838,-.14],
    [14.4,-10.184,1.038,2.161,.713,-.17],[12.431,-11.971,1.67,1.926,.735,.429]]
 for(let [x,z,w,d,h,a] of dairyRock)wall(Array.from({length:11},(_,j)=>{
    const u=w*.91*cos(j*tau/11),v=d*.91*sin(j*tau/11)
    return [DX+x+u*cos(a)+v*sin(a),DZ+z+v*cos(a)-u*sin(a)]
 }))
 function* dairyGarden(k,m,K){
    const {near,fine,pin,beam,box,group,black,T,baluster,brass}=K
    const R=k.rng(94281)
    const floor=dairyEarth
    if(!near)return
    const mulch=m.mulch||=new T.MeshStandardMaterial({map:m.stone.map,roughness:.951,
       bumpMap:m.stone.map,bumpScale:.029,side:T.DoubleSide})
    mulch.color.setRGB(1.326,.474,.207)
    mulch.customProgramCacheKey=()=>'DairyMulch1'
    mulch.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         vec2 p=vMapUv;
         float grain=texture2D(map,p*vec2(1.788,4.347)).g;
         float shade=texture2D(map,p*.431).r;
         float leaf=texture2D(map,p*vec2(3.58,1.303)).g;
         float dry=smoothstep(.059,.198,.23*grain+.77*leaf);
         diffuseColor.rgb*=.64*grain+.29*leaf+.17*shade;
         diffuseColor.rgb*=mix(vec3(.536,.549,.541),vec3(.843,.906,.774),dry);
      `)
    }
    const stone=m.gneiss||=new T.MeshStandardMaterial({map:m.stone.map,bumpMap:m.stone.map,
       bumpScale:.037,roughness:.771,vertexColors:true})
    stone.customProgramCacheKey=()=>'DairyGneiss2'
    stone.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         vec2 p=vMapUv;
         float lichen=texture2D(map,p*.3874).g;
         float dust=texture2D(map,p*vec2(2.193,1.697)).r;
         float vein=texture2D(map,p*vec2(.213,1.174)+.085*dust).g;
         float hairline=1.-smoothstep(.004,.017,abs(vein-.088));
         float weather=texture2D(map,p*vec2(.339,.146)).g;
         float cap=smoothstep(.162,.29,dust*.39+.61*vein);
         float mass=.48*vein+.89*dust+.33*weather+.136*cap+.016;
         diffuseColor.rgb*=vec3(.657,.643,.632)*mass*(1.-hairline*.38);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.168,.198,.096),smoothstep(.171,.369,lichen)*.733);
       `)
    }
    for(let [x,z,w,d,h,a] of dairyRock){
       yield
       const P=[],N=[],U=[],I=[],n=fine?17:12
       const bulb=floor(x,z),spin=R()*tau,m=s=>sin(3*s+.764)+.486*cos(7*s+spin)
       for(let [i,[r,t]] of [[.009,1],[.339,.982],[.604,.86],[.803,.672],[.948,.311],[1,-.171]].entries()){
          for(let j=0;j<n;j++){
             const theta=tau*j/n
             const q=r*(.939+.084*m(theta)+.039*R())
             const A=w*cos(theta)*q,B=d*sin(theta)*q
             const u=x+A*cos(a)+B*sin(a),v=z+B*cos(a)-A*sin(a)
             const y=bulb+h*(t-.128*A/w+.133*B/d+.136*m(theta)*q+(R()-.5)*q*.185)
             const p=P.length/3,L=(.734+.21*R())*(1.15-.142*i)
             P.push(u,i===5?min(y,floor(u,v)-.12):y,v)
             U.push(u+v*.227,v*.772+y*1.58)
             N.push(L,L,L)
             if(i){
                const a=p-n,b=p-j+(j+1)%n-n
                I.push(a,b,b+n,a,b+n,a+n)
             }
          }
       }
       for(let j=2;j<n;j++)I.push(0,j,j-1)
       const g=new T.BufferGeometry()
       for(let [x,a,d] of [['position',P,3],['color',N,3],['uv',U,2]])g.setAttribute(x,new T.Float32BufferAttribute(a,d))
       g.setIndex(I);g.computeVertexNormals()
       k.add(g,stone)
    }
    const rows=window.CityBotanical?.(k,{name:'Dairy · shrub border',seed:745159,fine:false})
    function tuft(kind,x,z,w,h,palette){
       if(rows)rows.add(kind,x,floor(x,z)-.026,z,w,h,0xf9eee4,palette)
    }
    function root(x){
       const q=abs(abs(x)-4.954)
       return 3.31+2.171*clamp((2.699-q)*1.73)
    }
    const outer=x=>5.88+2.13*clamp((4.204-abs(abs(x)-4.908))*.419)-1.424*clamp((abs(x)-9.47)*.59)
    yield
    sheets(k,mulch,q=>{
       const n=88
       function at(i,j){
          const x=22.226*(i/n-.5),a=root(x),z=a+(outer(x)-a)*j+.073*sin(x*4.394)*j
          const y=floor(x,z)+.031+.109*sin(j*PI)-.144*max(0,(j-.962)*24)
          return [x,y,z,x,z]
       }
       for(let i=0;i<n;i++)for(let j=0;j<4;j++){
          const t=j*.25,v=t+.25
          q(at(i,t),at(i,v),at(i+1,v),at(i+1,t))
       }
    })
    for(let x of [-9.866,-8.268,-6.43,-5.039,-3.571,-1.728,-.518,.779,2.422,4.127,5.755,7.291,8.163,9.928]){
       const z=min(outer(x)-.586,root(x)+.976+R()*.114)
       const W=1.101+R()*.381,H=.81+R()*.296
       tuft('laurel',x,z,W,H,R()<.2?{foliage:'gold'}:undefined)
       if(fine){
          tuft('laurel',x-.277,z-.126,W*.718,H*.894)
          tuft('grass',x+.489,z+.288,.432,.291)
       }
    }
    for(let j=0;j<15;j++){
       const x=10.665+R()*4.19,z=-12.839-R()*1.411
       tuft(j%3?'laurel':'grass',x,z,1.389,1.046+R()*.09)
    }
    for(let j=0;j<11;j++)tuft('grass',10.379+R()*4.439,-3.707-R()*.811,.789,.448+R()*.168)
    if(rows)rows.flush()
    for(let line of dairyFence){
       yield
       for(let i=1;i<line.length;i++){
          const [a,b]=line[i-1],[c,d]=line[i],L=hypot(c-a,d-b)
          const foot=(x,z)=>{
             const q=clamp((abs(x)-9.856)/6.123)
             return max(floor(x,z),threshold(z)*(1-q)+(floor(x,z)+.172)*q)
          }
          const base=foot(a,b),end=foot(c,d)
          for(let H of [.241,.958])beam([a,H+base,b],[c,H+end,d],.034,.046,black)
          const N=ceil(L/.161)
          for(let j=0;j<N+(i===line.length-1?1:0);j++){
             const t=j/N,x=a+(c-a)*t,z=b+(d-b)*t,h=base+(end-base)*t
             if(!j||j===N){
                const low=floor(x,z)-.134
                box(x,(low+h+1.079)*.5,z,.069,h+1.079-low,.069,black)
                box(x,h+1.076,z,.109,.049,.109,0x3d4840)
                pin(x,h+1.139,z,.064,.081,black,0,6,.011)
             }else box(x,h+.597,z,.018,.744,.018,black)
          }
       }
    }
 }
 function* dairyTerrace(k,m,K){
    const {near,box,baluster,pin,group,ivory,cream,deep,black,sand}=K
    const stone=near?m.stone:0xa18e76,top=near?m.paver:0xb69276
    // Porches and shop floor. Keep the through walk aligned with the
    // current east and west path, just above the 16 m terrain grid.
    box(0,-.784,-.818,19.711,1.306,8.761,stone)
    box(0,-.067,1.522,19.712,.134,4.086,top)
    const pitch=atan2(shopRise,4.421)
    box(0,.5*shopRise-.067*cos(pitch),-2.7315-.067*sin(pitch),
      19.712,.134,hypot(4.421,shopRise),top,0,pitch)
    box(0,shopRise-.072,-9.192,19.702,.144,8.499,near?m.flooring:0x897e72)
    for(let x of centres){
       box(x,-.647,4.57,3.911,1.114,2.038,stone)
       box(x,-.073,4.578,3.916,.146,2.036,top)
    }
    if(near){
       for(let [x,d] of [[-8.368,2.941],[0,6.028],[8.368,2.941]]){
          box(x,-.108,3.573,d,.136,.076,sand)
          box(x,.063,3.189,d,.126,.753,0xb4a28d)
       }
       for(let x of centres){
          box(x,-.108,5.609,3.978,.149,.089,sand)
          for(let s of [-1,1])box(x+s*1.947,-.108,4.591,.129,.137,2.046,sand)
       }
       for(let s of [-1,1]){
          box(s*9.793,-.114,.005,.231,.146,7.075,sand)
          box(0,.011+threshold(s*2.621),s*2.621,19.61,.022,.144,deep,0,s<0?pitch:0)
       }
    }
    // Two sloped approaches, no fictitious front stair down the lawn.
    for(let s of [-1,1]){
       yield
       if(near){
          box(s*9.739,-.346,-4.105,.175,1.342,1.974,stone)
          box(s*9.739,.312,-4.077,.184,.118,1.932,sand)
          box(s*9.745,-.231,3.322,.183,.455,.461,stone)
       }
       const approach=(a,v)=>{
          const x=DX+s*a,z=DZ+v
          const t=clamp((a-9.856)/6.123)
          return [s*a,threshold(v)*(1-t)+(grade(x,z)+.042-porch)*t,v,s*a,v]
       }
       sheets(k,near?m.approach:top,q=>{
          for(let j=0;j<8;j++)for(let l=0;l<4;l++){
             const a=9.856+6.123*j/8,b=a+6.123/8
             const z=-3.133+1.5665*l,v=z+1.5665
             const A=approach(a,z),B=approach(a,v),C=approach(b,v),D=approach(b,z)
             if(s===1)q(A,B,C,D);else q(D,C,B,A)
             if(l===0||l===3){
                const f=l===0?A:B,g=l===0?D:C
                q(f,g,[g[0],g[1]-.487,g[2],g[0],-.48],[f[0],f[1]-.487,f[2],f[0],-.48])
             }
          }
       })
       if(near){
          for(let t of [-1,1]){
             const [x,y,z]=approach(10.73,t*1.242)
             baluster(x,y,z,[[.156,-.041],[.162,.048],[.12,.087],[.088,.132],[.062,.382],
                [.082,.437],[.066,.469],[.081,.507],[.061,.575],[.004,.603]],0x303732,10)
             pin(x,y+.468,z,.081,.032,ivory)
          }
       }
    }
 }
 function* dairyRoof(k,m,K){
    const {near,fine,box,group,beam,baluster,pin,put,T,ivory,cream,rust,butter,slate,deep,black}=K
    const E=3.614,main=-9.256,HM=4.91,HP=4.871,forward=4.061,behind=3.766
    const back=4.563,front=4.406
    function sheet(A,B,C,D,col,under){
       // At valleys the roof of the crossing ends at the pitch of
       // the long run. No overlapping boards inside the gallery.
       function side(a,b,c,d,mat,r){
          const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
          sheets(k,mat,q=>up*r>0?q(a,b,c,d,col):q(d,c,b,a,col))
       }
       side(A,B,C,D,m.slate,1)
       if(!under||!near)return
       const lower=([x,y,z])=>[x,y-.145,z]
       col=under
       side(lower(A),lower(B),lower(C),lower(D),m.trim,-1)
    }
    function flank(z,L,H,s,extent,cuts,isPorch){
       const line=[[-extent,0]]
       for(let [x,r,h] of cuts)line.push([x-r,0],[x,h],[x+r,0])
       line.push([extent,0])
       const uv=h=>h*hypot(L,H)/H
       const side=([x,h])=>[x,E+h,z+s*L*(1-h/H),x,uv(h)]
       const peak=([x])=>[x,E+H,z,x,uv(H)]
       for(let i=1;i<line.length;i++){
          const a=line[i-1],b=line[i]
          const p=side(a),q=side(b)
          sheet(p,q,peak(b),peak(a),0xffffff,isPorch?0xe5d9b5:0xcabc9d)
          if(a[1]===0&&b[1]===0){
             const X=(a[0]+b[0])*.5,W=b[0]-a[0],Z=z+s*L
             box(X,E-.06,Z,W,.183,.106,rust)
             if(near){
                box(X,E+.007,Z+s*.04,W,.092,.079,0x413934)
                box(X,E-.232,Z-s*.073,W,.112,.191,butter)
             }
          }else if(near){
             beam([p[0],p[1]+.005,p[2]],[q[0],q[1]+.005,q[2]],.112,.038,0x555654)
             if(isPorch)beam([p[0],p[1]-.218,p[2]],[q[0],q[1]-.218,q[2]],.138,.142,deep)
          }
       }
       if(s>0)box(0,E+H+.014,z,2*extent+.134,.095,.119,0x525251)
       if(near&&isPorch){
          for(let j=-11;j<=11;j++){
             const x=j*.838
             let y=0
             for(let [u,w,h] of cuts)y=max(y,h*(1-abs(u-x)/w))
             beam([x,E+y-.192,z+s*L*(1-y/H)],[x,E+H-.191,z],.082,.116,0xc9b792)
          }
       }
    }
    function saddle(x,r,H,from,to,canopy){
       for(let s of [-1,1]){
          const at=(end,q)=>[x+s*r*(1-q),E+H*q,end(q),end(q),hypot(r,H)*q]
          sheet(at(from,0),at(to,0),at(to,1),at(from,1),0xffffff,canopy?0xe6d4ae:0xcabc9d)
          box(x+s*r,E-.073,(from(0)+to(0))*.5,.108,.183,to(0)-from(0),rust)
          if(near){
             box(x+s*(r-.031),E-.207,(from(0)+to(0))*.5,.132,.071,to(0)-from(0),butter)
             if(canopy)for(let j=1;j<=3;j++){
                const v=from(0)+(to(0)-from(0))*j/4
                beam([x+s*r,E-.194,v],[x,E+H-.193,v],.066,.092,ivory)
             }
          }
       }
       box(x,E+H+.029,(from(1)+to(1))*.5,.101,.09,to(1)-from(1)+.112,black)
    }
    const HL=2.284,HF=2.464,HW=4.766
    const wings=centres.map(x=>[x,1.93,HL])
    const tips=centres.map(x=>[x,2.098,HF])
    flank(main,back,HM,-1,10.44,[[-1.281,5.728,HW]],false)
    flank(main,front,HM,1,10.44,wings,false)
    saddle(-1.281,5.728,HW,()=>-17.093,q=>main-back*(1-q*HW/HM),false)
    yield
    flank(0,behind,HP,-1,10.187,wings,true)
    flank(0,forward,HP,1,10.187,tips,true)
    for(let x of centres){
       saddle(x,1.93,HL,q=>main+front*(1-q*HL/HM),q=>-behind*(1-q*HL/HP),true)
       saddle(x,2.098,HF,q=>forward*(1-q*HF/HP),()=>5.971,true)
    }
    // Tall chimney on the western pitch of the service wing.
    box(-1.939,8.12,-12.088,.64,3.064,.784,m.stone)
    box(-1.939,9.558,-12.088,.818,.117,.916,0x887965)
    box(-1.939,9.811,-12.088,.529,.292,.614,0x706456)
    box(-1.939,9.997,-12.088,.856,.108,.916,0x473b31)
    yield
    const creamRoof=0xddd4bb
    if(near)for(let side of [-1,1]){
       const x=side*10.182
       for(let v of [-1,1]){
          beam([x,E-.057,main+v*(v<0?back:front)],[x,E+HM,main],v<0?.137:.145,.19,rust)
          beam([x+side*.079,E+.037,main+v*(v<0?back:front)],[x+side*.079,E+HM+.088,main],v<0?.039:.045,.061,black)
          beam([x,-.019+E+v*.001,v*(v<0?behind:forward)],[x,E+HP,0],v<0?.129:.136,.172,creamRoof)
       }
    }
    // The belfry is square, with circular openings in all four faces.
    box(0,8.341,0,1.715,2.587,1.722,m.slate)
    for(let [h,w,t,c] of [[9.246,1.929,.16,rust],[9.443,1.86,.251,cream],[9.685,1.931,.226,deep],
       [9.93,2.091,.168,butter],[10.057,2.147,.106,rust],[11.756,2.168,.166,rust],[11.911,2.336,.139,cream]]){
       box(0,h,0,w,t,w,c)
    }
    for(let s of [-1,1])for(let t of [-1,1])box(s*.834,10.89,t*.834,.133,1.625,.141,rust)
    group(0,11.953,0,PI/4,()=>pin(0,1.072,0,1.767,2.197,m.slate,0,4,.069))
    pin(0,14.183,0,.075,.323,black,0,6,.011)
    if(near)for(let i=0;i<4;i++){
       yield
       group(0,0,0,i*PI/2,()=>{
          const a=.748
          K.panel([[-a,-a],[a,-a],[a,a],[-a,a]],[K.ring(0,0,.655)],0,10.915,.792,.092,butter)
          K.panel(K.ring(0,0,.696),[K.ring(0,0,.625)],0,10.915,.877,.047,ivory)
          for(let [y,r,t,c] of [[9.599,.11,.163,deep],[9.687,.141,.104,cream],[9.683,.093,.091,black]]){
             for(let x of [-.568,0,.568])pin(x,y,1.004+(c===black?.026:0),r,t,c,PI/2,10)
          }
          for(let s of [-1,1]){
             beam([s*.72,10.294,.901],[s*.481,10.132,.901],.061,.078,rust)
             beam([s*.72,11.565,.904],[s*.511,11.697,.904],.057,.067,rust)
             beam([s*1.186,11.978,1.202],[0,14.09,0],.045,.051,black)
          }
          if(fine)for(let j=0;j<9;j++)box((j-4)*.224,11.804,1.071,.084,.118,.166,butter,0,0,PI/4)
       })
    }
    if(near){
       pin(0,11.487,0,.051,.557,black)
       baluster(0,10.556,0,[[.377,0],[.398,.071],[.341,.112],[.257,.291],[.227,.499],[.171,.563],[.086,.613]],0x806237)
       pin(0,10.548,0,.055,.148,black)
    }
 }
 function* dairyCarpentry(k,m,K){
    const {near,fine,group,box,pin,beam,panel,ring,curve,edging,baluster,put,T,
       ivory,cream,butter,rust,deep,ochre,brass,slate,shadow,sand,black}=K
    const sides=[-1,1]
    function column(x,z,twin=false){
       const W=twin?.143:.166
       box(x,1.852,z,W,3.707,.176,ivory)
       if(!near)return
       box(x,.319,z,W+.068,.656,.219,sand)
       box(x,.967,z,W+.016,.674,.205,cream)
       for(let [y,t,w,c] of [[.169,.101,.092,deep],[.243,.082,.081,ivory],[.574,.049,.08,rust],
          [.671,.072,.066,ochre],[1.163,.081,.077,rust],[2.857,.089,.037,butter],[3.172,.144,.091,rust]]){
          box(x,y,z,W+w,t,W+w+.005,c)
       }
    }
    function post(x,z,span=1.96,back=false){
       column(x,z)
       if(!near)return
       const d=min(1.13,span*.473)
       for(let s of sides){
          beam([x,1.881,z],[x+s*d,3.274,z],.092,.122,butter)
          beam([x,2.544,z],[x+s*.423,3.146,z],.072,.082,ivory)
          if(fine){
             box(x+s*.468,2.876,z,.188,.188,.112,deep,0,0,PI*.25)
             box(x+s*.468,2.876,z,.112,.112,.125,brass,0,0,PI*.25)
             pin(x+s*.468,2.876,z,.024,.151,black,PI/2,6)
          }
       }
       if(back)beam([x,2.249,z],[x,3.81,z+.621],.095,.118,ivory)
    }
    function ribbon(x,y,z,len,ry=0){
       group(x,y,z,ry,()=>{
          if(!near){box(0,.017,0,len,.437,.124,ivory);return}
          const n=ceil(len/.459),holes=[]
          for(let i=0;i<n;i++)holes.push(ring(-len*.5+(i+.5)*len/n,.012,.117,10))
          panel([[-len*.5,-.206],[len*.5,-.206],[len*.5,.206],[-len*.5,.206]],holes,0,0,-.072,.144,0xd5bf90)
          box(0,-.214,0,len+.019,.077,.152,rust)
          box(0,.236,0,len+.013,.083,.153,rust)
          if(fine)for(let i=0;i<n;i++){
             const X=-len*.5+(i+.5)*len/n
             for(let y of [-.142,.148])box(X+.157,y,0,.037,.037,.167,brass,0,0,PI/4)
          }
       })
    }
    function rail(x,z,len,ry=0){
       group(x,0,z,ry,()=>{
          box(0,1.034,0,len,.103,.185,rust)
          box(0,.409,0,len,.093,.191,ivory)
          if(!near){box(0,.711,0,len,.503,.093,ivory);return}
          box(0,.334,0,len,.059,.194,rust)
          box(0,.949,0,len,.083,.121,butter)
          const n=ceil(len/.226),d=len/n,h=[]
          for(let j=0;j<n;j++){
             const a=(j+.5)*d-len/2
             h.push([[-.031,.497],[-.062,.557],[-.046,.644],[-.018,.688],[-.04,.746],
                [0,.843],[.04,.746],[.018,.688],[.046,.644],[.062,.557],[.031,.497]]
               .map(([u,v])=>[a+u,v]))
          }
          panel([[-len/2,.433],[len/2,.433],[len/2,.931],[-len/2,.931]],h,0,0,-.041,.082,0xf3e1ae)
       })
    }
    function finial(y,z){
       if(!near)return
       baluster(0,y,z,[[.106,-.11],[.08,.026],[.047,.047],[.095,.115],[.071,.172],
          [.041,.201],[.04,.262],[.065,.32],[.041,.368],[.005,.605]],0x39403c,7)
    }
    function lace(x,h,z,W,H,count){
       const L=hypot(W,H),a=atan2(H,abs(W))
       const t=L/count,p=[],holes=[]
       for(let j=0;j<count;j++){
          const X=j*t
          for(let i=0;i<=5;i++){
             const u=i/6
             p.push([X+t*u,-.097-.097*sin(PI*u)])
          }
          holes.push(ring(X+t*.5,-.112,.028,6))
       }
       p.push([L,-.095],[L,0],[0,0])
       const f=([u,v])=>[(u*cos(a)-v*sin(a))*Math.sign(W),u*sin(a)+v*cos(a)]
       panel(p.map(f),holes.map(row=>row.map(f)),x,h,z,.065,butter)
    }
    function gable(large){
       const half=large?3.668:1.937,H=large?4.883:2.484
       const E=3.508,y=E+H,span=large?2.623:1.492,rise=large?2.48:1.081
       const cut=curve(span,rise,E-.052)
       const holes=large&&near?[ring(-.929,E+rise+.039,.172),ring(.929,E+rise+.039,.172)]:[]
       panel([...cut,[half,E-.052],[0,y],[-half,E-.052]],holes,0,0,-.081,.142,large?0xb59e73:0xdac394)
       if(near){
          edging(0,E-.058,.052,span,rise,.106,.05,0x998567)
          const upper=E+rise+.214
          for(let i=0;upper+i*.129<y-.13;i++){
             const h=upper+i*.129,w=(y-h)*half/H
             if(w>.091)box(0,h,.095,2*w-.14,.111,.048,cream)
          }
          box(0,upper-.135,.136,(y-upper)*2*half/H,.132,.107,rust)
          box(0,(upper+y)*.5-.082,.162,.114,y-upper+.201,.097,rust)
          for(let s of sides){
             beam([s*(span+.29),E-.043,.125],[s*.025,y-.396,.125],.094,.173,rust)
             box(s*(half-.465),E-.064,.045,1.179,.119,.284,rust)
          }
       }
       // Join the two rake boards at a single pitched apex.
       function rake(w,eave,peak,z,depth,h,tint){
          const length=hypot(w,peak-eave),u=h*.5*(peak-eave)/length,v=h*.5*w/length
          panel([[-w-u,eave+v],[0,peak+h*.5*length/w],[w+u,eave+v],
             [w-u,eave-v],[0,peak-h*.5*length/w],[-w+u,eave-v]],null,0,0,z-depth*.5,depth,tint)
       }
       rake(half+.241,E-.196,y+.124,.113,.131,.158,rust)
       if(near){
          rake(half+.251,E-.124,y+.239,.122,.159,.059,shadow)
          for(let s of sides)lace(s*(half+.091),E-.213,.136,-s*(half+.091),H+.057,large?15:9)
       }
       if(near){
          const l=large?.891:.554
          box(0,y+.181-l*.5,.201,.077,l,.097,cream)
          pin(0,y-l+.074,.201,.036,.22,cream,0,6,.071)
          finial(y+.174,.151)
       }
    }
    for(let side of sides){
       yield
       group(side*9.672,0,0,side*PI/2,()=>{
          for(let s of sides){
             const u=s*3.332
             column(u-.246,0,true);column(u+.246,0,true)
             if(near){
                beam([u-.245,1.765,.034],[u+.245,2.667,.034],.081,.106,butter)
                beam([u+.245,1.765,-.034],[u-.245,2.667,-.034],.081,.106,butter)
                panel([[-.221,0],[.221,0],[.221,.476],[-.221,.476]],
                   [ring(0,.234,.147,12)],u,2.773,-.062,.124,0xb49458)
                box(u,2.716,0,.609,.071,.182,ivory)
                box(u,3.258,0,.623,.098,.196,ivory)
                beam([u,2.496,-.094],[s*2.444,4.036,-.094],.101,.137,ivory)
                beam([u,1.922,-.057],[u,3.458,-1.255],.119,.143,ivory)
             }
          }
          group(0,0,.481,0,()=>gable(true))
       })
    }
    if(near){
       // Flat central lining over the carriage-width walk, with
       // dark ribs and diamond fixtures between exposed roof panels.
       box(0,6.427,0,19.918,.134,3.39,0xdfd3bc)
       for(let s of sides)box(0,6.336,s*1.643,19.914,.077,.129,deep)
       for(let j=-5;j<=5;j++){
          const x=j*1.684
          box(x,6.357,0,.093,.097,3.331,deep)
          if(!(j%2)){
             box(x,6.276,0,.431,.112,.431,rust,PI/4)
             box(x,6.215,0,.326,.054,.326,deep,PI/4)
             box(x,6.179,0,.254,.024,.254,m.warm,PI/4)
          }
       }
       for(let s of sides){
          group(s*8.574,0,0,s*PI/2,()=>{
             const u=curve(2.628,2.414,3.579),q=curve(2.806,2.593,3.579)
             panel(u.concat(q.reverse()),[],0,0,-.094,.173,rust)
             for(let t of sides){
                box(t*2.727,3.472,.004,.196,.286,.203,rust)
                box(t*3.037,3.331,.013,.885,.174,.211,rust)
                beam([t*2.807,3.297,.022],[t*3.297,3.297,1.172],.129,.147,deep)
                beam([t*3.298,3.264,.015],[t*3.296,3.264,1.171],.116,.136,rust)
                beam([t*2.698,3.362,-.041],[t*3.321,3.031,1.142],.12,.127,ivory)
             }
          })
       }
    }
    // The upper and lower runs of the fretted front are interrupted
    // by both projecting gables. The centre is a closed balcony.
    for(let [x,w] of [[-8.237,2.831],[-1.583,3.026],[1.583,3.026],[8.237,2.831]]){
       yield
       rail(x,frontZ,w)
       ribbon(x,3.31,frontZ,w)
    }
    post(0,frontZ,2.343,true)
    for(let x of centres){
       yield
       group(x,0,projection,0,()=>{
          group(0,0,.428,0,()=>gable(false))
          post(0,0,1.835)
          for(let s of sides){
             post(s*1.83,0,1.839)
             rail(s*.918,0,1.788)
             if(near){
                const p=curve(.807,.794,2.731),q=curve(.901,.877,2.731)
                panel(p.concat(q.reverse()),null,s*.913,0,-.076,.152,butter)
             }
          }
          box(0,3.399,0,3.831,.121,.218,rust)
       })
       for(let s of sides){
          yield
          post(x+s*1.83,frontZ,1.574,true)
          rail(x+s*1.83,(projection+frontZ)*.5,projection-frontZ,PI/2)
          ribbon(x+s*1.83,3.315,(projection+frontZ)*.5,projection-frontZ,PI/2)
          post(x+s*1.83,-3.346,1.811)
          if(near)beam([x+s*1.83,2.126,-3.346],[x+s*1.83,3.131,-4.346],.115,.108,butter)
       }
    }
    for(let [x,w] of [[-8.211,2.782],[0,6.274],[8.211,2.782]]){
       yield
       ribbon(x,3.334,-3.346,w)
    }
 }
 function* dairyHall(k,m,K){
    const {near,fine,group,box,pin,beam,panel,ring,curve,edging,frame,put,T,ivory,
       cream,butter,rust,deep,ochre,brass,slate,shadow,sand,black,plaster}=K
    const signs=[-1,1],wall=m.stone
    function incline(A,B,w,c){
       beam([A[0],A[1],.396],[B[0],B[1],.396],w,w,c)
    }
    // Both end walls have two lancets with a round light in the hood,
    // then a second oculus high in the gable. The openings are cut all
    // the way through both the rock face and the cream interior lining.
    const apex=8.302
    const contour=[[-4.139,-.929],[4.139,-.929],[4.139,3.772],[0,apex],[-4.139,3.772]]
    const top=2.743,low=1.065,w=.428,rise=.452
    const round=[[0,3.647,.269],[0,5.723,.366]]
    const windows=signs.map(s=>[[-w,low],[w,low],...curve(w,rise,top).reverse()].map(([u,v])=>[u+s*.534,v]))
    const holes=windows.concat(round.map(([x,y,r])=>ring(x,y,r)))
    for(let s of signs){
       yield
       group(s*9.718,0,-9.207,s*PI/2,()=>{
          panel(contour,near?holes:null,0,0,-.229,.446,wall)
          if(!near)return
          // Keep the plaster return just inside the dressed end. Its
          // lining stops 11 mm short of each outside stone corner.
          const lining=contour.map(([u,v])=>[u*.9973,v])
          group(0,0,-.239,PI,()=>panel(lining,holes,0,0,-.033,.04,plaster))
          // The broad pointed reveal is recessed behind its sandstone
          // hood. It carries the lower trefoil and the two sashes.
          const surround=[[-1.191,.959],[1.191,.959],...curve(1.191,1.45,2.814).reverse()]
          panel(surround,holes.slice(0,3),0,0,.222,.057,0xb0966e)
          edging(0,2.808,.219,1.174,1.457,.153,.157,0xd2bc96)
          edging(0,2.808,.351,1.279,1.551,.078,.069,sand)
          box(0,1.008,.301,2.883,.167,.31,sand)
          for(let t of signs){
             const x=t*.534
             box(t*1.272,1.908,.304,.169,1.814,.198,0xcfb18c)
             box(t*1.267,2.814,.327,.26,.146,.311,sand)
             edging(x,top,.243,w,rise,.076,.063,cream)
             edging(x,top,-.137,w-.066,rise-.069,.061,.269,0x594c39)
             panel(windows[t>0?1:0],null,0,0,.021,0,m.pane)
             for(let j of signs){
                box(x+j*w,1.898,.069,.081,1.724,.31,0x8c7353)
                box(x+j*(w-.042),1.912,-.179,.077,1.736,.068,0x867257)
             }
             box(x,1.889,.042,w*2,.054,.057,0x85775a)
             box(x,2.084,.041,.021,2.024,.056,0x897859)
             box(t*3.981,3.858,.358,.845,.192,.341,sand)
             box(t*3.973,3.612,.43,.16,.467,.388,butter,.033,0,t*.29)
             for(let h of [.517,2.834])box(t*2.761,h,.236,2.681,.126,.114,sand)
             for(let i=0;i<9;i++){
                const W=i%2?.339:.572
                box(t*(4.165-W*.5),.267+.401*i,.238,W,.386,.107,0xc9bb9f)
             }
             // Truss at the gable tip and a narrow dark rakeboard.
             incline([t*4.362,3.627],[0,8.427],.128,rust)
             incline([0,6.613],[t*.936,7.371],.096,butter)
             incline([t*1.091,6.904],[0,6.904],.112,rust)
          }
          for(let [x,y,r] of round){
             panel(ring(0,0,r),null,x,y,.027,0,m.pane)
             panel(ring(0,0,r+.189),[ring(0,0,r-.002)],x,y,.224,.093,sand)
             panel(ring(0,0,r+.069),[ring(0,0,r-.031)],x,y,.303,.053,0xd6c29d)
          }
          group(0,0,-.27,PI,()=>{
             for(let [x,y,r] of round)panel(ring(0,0,r+.153),[ring(0,0,r-.021)],x,y,0,.096,0xc1ac87)
             edging(0,2.887,.019,1.236,1.602,.102,.11,sand)
             for(let t of signs)box(t*1.28,1.598,.076,.114,2.623,.117,sand)
             box(0,.994,.074,2.538,.106,.194,ivory)
          })
          box(0,7.377,.376,.081,1.828,.096,cream)
          box(0,.477,.318,8.374,.18,.21,sand)
       })
    }
    yield
    box(0,1.744,-13.24,19.605,4.716,.4,wall)
    box(-1.256,1.67,-14.917,10.648,4.694,3.356,wall)
    group(-1.255,0,-16.596,PI,()=>{
       panel([[-5.323,3.971],[5.324,3.971],[0,8.213]],null,0,0,-.046,.072,wall)
       if(near)for(let s of signs){
          box(s*2.891,2.176,.021,1.616,1.996,.083,shadow)
          frame(s*2.891,2.215,.063,ivory,1.758,2.096,.098,.127)
          for(let j of [-1,0,1])box(s*2.891+j*.387,2.164,.087,.047,1.956,.069,sand)
          box(s*2.891,2.097,.092,1.611,.068,.091,sand)
          beam([s*5.624,3.633,.101],[0,8.369,.101],.114,.127,rust)
       }
       box(0,1.948,.029,1.912,2.876,.089,0x40453d)
       if(near)frame(0,1.964,.064,sand,2.096,3.016,.143,.148)
    })
    // Doors between the two buildings are propped open for the walk.
    // Keep their swing space and both accessible through routes clear.
    const front=[[-9.643,-9.197],[-7.011,-6.078],[-3.914,-1.732],[1.732,3.914],[6.078,7.011],[9.197,9.643]]
    for(let [a,d] of front){
       box((a+d)*.5,1.612,-5.29,d-a,4.373,.43,wall)
       if(near)box((a+d)*.5,2.167,-5.521,d-a,3.647,.064,plaster)
    }
    for(let j of [-1,0,1]){
       yield
       const x=j*8.104,D=j?2.186:3.464
       box(x,-.091,-5.292,D,2.794,.434,wall)
       box(x,3.422,-5.291,D,.775,.433,wall)
       if(!near){box(x,2.17,-5.231,D,1.81,.093,0x5c5b4f);continue}
       box(x,.874,-5.517,D,.943,.087,plaster)
       box(x,3.528,-5.524,D,.984,.081,plaster)
       box(x,2.172,-5.249,D,1.743,.027,m.pane)
       frame(x,2.162,-5.122,0xbb9d71,D+.25,2.009,.146,.268)
       box(x,1.19,-5.075,D+.329,.135,.431,sand)
       frame(x,2.168,-5.539,0xd9c299,D+.211,1.941,.143,.128)
       box(x,1.143,-5.588,D+.24,.112,.262,ivory)
       const n=j?3:5
       for(let i=0;i<=n;i++){
          let u=x+D*(i/n-.5)
          box(u,2.167,-5.263,.077,1.818,.116,0x5c563f)
          if(i<n&&fine)box(u+D/(2*n),2.163,-5.291,.022,1.761,.042,0x847553)
       }
       for(let h of [1.898,2.813])box(x,h,-5.256,D,.071,.11,0x625c49)
    }
    for(let x of portals){
       yield
       box(x,3.487,-5.292,2.187,.663,.439,wall)
       if(!near)continue
       box(x,3.596,-5.534,2.141,.89,.091,plaster)
       for(let s of signs){
          box(x+s*1.041,1.714,-5.281,.13,2.946,.597,0xb4a383)
          box(x+s*1.086,1.704,-5.556,.161,2.856,.17,cream)
          box(x+s*1.102,1.691,-5.041,.174,2.812,.174,sand)
          // Solid lower panels and clear panes. The leaves lie back
          // against the stone, outside the aisle.
          const a=x+s*1.558
          box(a,.867,-4.908,.953,1.038,.081,0x504939)
          box(a,1.949,-4.909,.932,1.282,.053,m.pane)
          frame(a,1.518,-4.879,0x5d503a,1.002,2.396,.091,.087)
          box(a,1.924,-4.853,.042,1.315,.044,0x786348)
          box(a,2.11,-4.846,.94,.061,.058,0x695940)
          frame(a,.829,-4.834,0x97825f,.719,.711,.038,.039)
          box(a-s*.407,1.35,-4.782,.041,.298,.056,brass)
       }
       box(x,2.945,-5.292,1.985,.436,.021,m.pane)
       frame(x,2.943,-5.22,shadow,2.125,.484,.091,.187)
       for(let j of [-1,0,1])box(x+.471*j,2.916,-5.208,.039,.366,.168,deep)
       box(x,3.19,-5.042,2.659,.198,.396,sand)
       box(x,3.164,-5.584,2.529,.141,.332,ivory)
       panel([[-1.239,0],[1.239,0],[0,.539]],null,x,3.234,-5.663,.168,ivory)
       pin(x,3.563,-5.731,.094,.081,sand,PI/2)
       if(x<0)box(x+1.591,3.091,-5.634,.548,.184,.107,0xb72e23)
    }
 }
 function* dairyVault(k,m,K){
    const {near,fine,box,group,panel,beam,pin,plaster,ivory,cream,deep,black,sand}=K
    const sides=[-1,1],g=0xaaa38f,h=0xd5ccb1,roof=0xe0d8c7
    // The gallery and shop have different ceilings. In the shop a
    // narrow flat crown meets the springing in a pair of rolled braces.
    box(0,2.145,-12.985,19.128,3.757,.087,plaster)
    box(0,6.872,-9.214,19.059,.131,2.948,roof)
    for(let s of sides){
       const p=-9.213+s*3.76
       // Parallel to the measured pitches, retaining a 120 mm cavity
       // beneath the slate even at the shallow eastern eave.
       const L=s<0?4.563:4.406,angle=atan2(4.91,L)
       const low=8.524-4.91*3.713/L-.229,high=8.524-4.91*1.375/L-.229
       box(0,(3.719+low)*.5,p-s*.045,19.137,low-3.496,.114,plaster)
       box(0,(low+high)*.5,-9.256+2.544*s,19.059,.128,hypot(2.338,high-low),roof,0,s*angle)
       box(0,4.079,p-s*.009,19.125,.139,.194,cream)
       box(0,6.773,-9.211+1.445*s,19.111,.103,.135,h)
       if(near){
          box(0,4.091,p-s*.094,18.884,.052,.081,m.warm)
          box(0,4.034,p-s*.139,18.963,.047,.063,g)
          box(0,5.341,-9.211+s*2.31,18.079,.056,.048,black)
          for(let j=-9;j<=9;j++){
             const x=j*.931
             box(x,5.298,-9.211+s*2.31,.069,.134,.071,0x656256)
             pin(x,5.211,-9.211+s*2.282,.064,.182,0x938f86,-.427*s,7)
             pin(x,5.124,-9.211+s*2.24,.062,.013,m.warm,-.427*s,7)
          }
          for(let j of [-8,-4,0,4,8])box(j,5.547,-9.21+s*2.311,.017,.42,.017,0x4b4b46)
       }
    }
    if(!near)return
    for(let j of [-8.502,-6.087,-3.668,-1.213,1.213,3.668,6.087,8.502]){
       yield
       group(j,0,-9.221,PI/2,()=>{
          for(let s of sides){
             box(s*3.528,3.706,0,.206,.913,.211,sand)
             for(let [y,w,z] of [[3.161,.13,.183],[3.263,.201,.279],[3.359,.308,.343]]){
                box(s*3.459,y,.014,w,.109,z,ivory)
             }
             const outer=[[3.608,3.313],[3.609,4.432],[1.429,6.822],[.007,6.822],[.018,6.651]]
             const curve=[]
             for(let i=0;i<=10;i++){
                const a=i/10
                curve.push([1.081+2.364*a,6.657-2.636*a+.264*sin(PI*a)])
             }
             panel([...outer,...curve,[3.383,3.37]].map(([u,v])=>[s*u,v]),null,0,0,-.087,.174,g)
             box(s*1.465,6.668,.01,.319,.232,.21,h)
          }
       })
    }
    for(let j of [-6.979,-3.922,0,3.922,6.979])box(j,6.785,-9.209,.812,.038,.152,0x5c5b55)
    // Subdued painted lining across the beams. In the centre of the
    // room the warmer colour comes from the tracks on both sides.
    if(fine){
       for(let i=-66;i<=66;i++)box(i*.142,6.802,-9.209,.008,.013,2.793,0xb0ab98)
       for(let s of sides)for(let j=-6;j<=6;j++)box(j*1.473,5.529,-9.211+s*2.466,.031,.058,3.228,0xb3ac9d,0,.823*s)
    }
 }
 // A small sheet of original illustrated cards and visitor signs. The
 // souvenirs are an interpretation of the public sales floor.
 function* dairyCards(k,m){
    if(m.cards)return m.cards
    const {T}=k,r=k.rng(34232)
    const c=document.createElement('canvas'),w=192,h=256
    c.width=4*w;c.height=4*h
    const g=c.getContext('2d',{willReadFrequently:true})
    const caption=(v,y,font,color,Y=w*.5,W=w-12)=>{
       g.fillStyle=color;g.textAlign='center';g.font=font;g.fillText(v,Y,y,W)
    }
    const sky=['#7baba7','#adcca3','#8eafc2','#dba387','#415869','#dbcba7','#8cbeaa','#6f92ac']
    const trees=['#326343','#4f803c','#e6b53f','#bd6c35','#2d5257','#8f4c31','#3a6253','#456873']
    for(let i=0;i<12;i++){
       yield
       g.save();g.translate(i%4*w,floor(i/4)*h)
       g.beginPath();g.rect(0,0,w,h);g.clip()
       const q=i%8
       g.fillStyle='#e7dbbc';g.fillRect(0,0,w,h)
       g.fillStyle=sky[q];g.fillRect(7,7,w-14,207)
       g.fillStyle=i<7?'#fff1c5':'#f7bf51'
       g.beginPath();g.arc(91+i%3*23,71+(i*53%31),18,0,tau);g.fill()
       for(let j=0;j<19;j++){
          const x=j*10,y=94-r()*37
          g.fillStyle=['#b19a81','#618488','#80989b','#6f847b'][j%4]
          g.fillRect(x,y,9+r()*4,69)
          if(j%5===0){g.fillRect(x+2,y-18,6,18);g.fillRect(x+5,y-29,1,17)}
       }
       g.fillStyle='#819f94';g.fillRect(6,135,w-12,72)
       for(let s of [-1,1]){
          for(let j=0;j<33;j++){
             const x=w*.5+s*r()*93,y=96+r()*47
             g.fillStyle=j%2?trees[q]:'#385f44'
             g.beginPath();g.arc(x,y,8+r()*13,0,tau);g.fill()
          }
          for(let j=0;j<22;j++){
             g.fillStyle=j%3?'#dfd5ac':'#526a5c'
             g.fillRect(r()*w,155+r()*48,r()*31,1+r())
          }
       }
       g.fillStyle=i%3?'#e6dec7':'#6c665e'
       g.beginPath();g.moveTo(8,167);g.bezierCurveTo(43,141,155,141,184,167)
       g.lineTo(184,186);g.bezierCurveTo(151,154,42,154,8,186);g.closePath();g.fill()
       for(let j=0;j<17;j++)g.fillRect(16+j*10,139+.302*(j-8)**2,3,12)
       for(let j=0;j<2;j++){
          g.strokeStyle='#e8e3c8';g.lineWidth=3
          g.beginPath();g.moveTo(7,158+3*j);g.quadraticCurveTo(96,116+j*3,185,158+j*3);g.stroke()
       }
       g.fillStyle=trees[q]
       for(let j=0;j<26;j++){
          g.beginPath();g.arc(r()*w,210+r()*15,r()*17+3,0,tau);g.fill()
       }
       g.fillStyle='#f3ebcf';g.fillRect(3,217,w-6,36)
       caption(i%3===2?'NEW YORK':'CENTRAL PARK',242,'bold 21px Georgia','#203c34')
       g.strokeStyle='#e9d9bd';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10)
       g.restore()
    }
    const signs=[['THE DAIRY','Visitor Center & Gift Shop'],['CENTRAL PARK','Conservancy'],['PARK MAPS','Visitor Information'],['OPEN','Welcome to Central Park']]
    yield
    for(let i=0;i<4;i++){
       g.save();g.translate(w*i,3*h)
       g.fillStyle=i===0?'#285037':'#1e4738';g.fillRect(0,0,w,h)
       g.strokeStyle='#ceb383';g.lineWidth=2.1;g.strokeRect(7,7,w-14,h-14)
       g.strokeStyle='#a5986e';g.lineWidth=1;g.strokeRect(11,11,w-22,h-22)
       g.fillStyle='#d3af64';g.beginPath();g.arc(96,61,23,0,tau);g.fill()
       for(let j of [-1,1])for(let u of [0,1]){
          g.fillStyle=u?'#f7ecd5':'#204434';g.beginPath()
          g.ellipse(96+j*13,62+u*5,6+u,13,-j*.65,0,tau);g.fill()
       }
       caption(signs[i][0],127,'bold 26px Georgia','#fff6d4')
       caption(signs[i][1],159,'17px Georgia','#e4d7b2')
       caption('NEW  YORK',217,'13px Georgia','#bba36c')
       g.restore()
    }
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const ink=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x9e967f})
    ink.userData.noShadow=true
    const cards=Array.from({length:16},(_,i)=>{
       const g=new T.PlaneGeometry(1,1),a=g.attributes.uv
       for(let j=0;j<a.count;j++)a.setXY(j,(i%4+.011+.978*a.getX(j))/4,(3-floor(i/4)+.009+.982*a.getY(j))/4)
       return g
    })
    return m.cards={ink,cards}
 }
 function* dairyVisitorRoom(k,m,K){
    const {near,fine,group,box,beam,pin,frame,baluster,ivory,cream,butter,rust,deep,ochre,sand,black,T}=K
    if(!near)return
    const {cards,ink}=yield* dairyCards(k,m)
    const colors=[0x576e54,0xc79451,0xe3c898,0x597879,0x405263,0x8e5142,0xf1dfba,0x595e46]
    const timber=0xb19573,edge=0x947457,inside=0x6d533d
    const R=k.rng(38356)
    const sides=[-1,1]
    const matrix=new T.Matrix4()
    function print(j,x,y,z,w,h,angle=0){
       matrix.makeRotationX(angle).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
       k.add(cards[j],ink,matrix)
    }
    function fixture(w,d,h){
       box(0,h*.5,0,w-.042,h-.031,d-.027,timber)
       box(0,.107,0,w-.011,.164,d-.018,inside)
       for(let s of sides)box(s*(w*.5-.018),h*.5,0,.036,h-.023,d,edge)
       box(0,h,0,w+.014,.056,d+.019,0xb4987b)
       box(0,h+.034,0,w+.016,.025,d+.022,0xcebaa0)
    }
    function books(x,y,z,n,r,w){
       for(let i=0;i<n;i++){
          const H=.171+.091*R(),u=x+i*w
          box(u,y+H*.5,z,w-.002,H,.172,colors[(i+r)%8])
          if(fine)box(u,y+H*.881,z+.088,w-.006,.013,.008,ivory)
       }
    }
    function prints(w,d,n,shelves,y,seed){
       for(let j=0;j<shelves;j++){
          const Y=y+j*.324
          const v=d*.5+j*(-.077)
          box(0,Y,v-.132,w,.046,.238,timber)
          box(0,Y+.098,v-.008,w,.033,.024,edge)
          for(let i=0;i<n;i++){
             const x=w*((i+.5)/n-.5),a=min(.198,w/n-.032),h=a*1.282
             box(x,Y+.021+h*.5,v-.086,a+.019,h+.011,.052,0xf0e4c6,-.026,-.24)
             print((seed+j*3+i)%12,x,Y+.023+h*.5,v-.053,a,h,-.24)
          }
       }
    }
    function folded(x,y,z,i){
       for(let j=0;j<4;j++){
          const Y=y+j*.053
          box(x+R()*.032,Y+.023,z+R()*.022,.295,.051,.222,colors[(i+j)%8],(R()-.5)*.104)
          if(fine)box(x+.092,Y+.026,z+.14,.054,.017,.014,cream)
       }
    }
    // Long information desk, point of sale and articulated map stand.
    group(0,shopRise,-10.904,0,()=>{
       fixture(5.89,.923,.912)
       box(0,.973,0,5.972,.089,1.007,0xe1dacf)
       for(let s of sides){
          const x=s*1.672
          box(x,1.047,-.032,.276,.041,.176,black)
          box(x,1.178,-.069,.071,.266,.065,black)
          box(x,1.392,-.082,.578,.359,.062,0x353733,0,.092)
          box(x,1.404,-.039,.501,.286,.024,0x716f62,0,.092)
          box(x,1.156,.073,.519,.119,.072,0x544e43)
          box(x+.439,1.051,.217,.186,.063,.232,0x272b2e)
          print(14,x+.435,1.089,.239,.146,.17,-1.42)
          if(fine){
             box(x+.441,1.16,.065,.039,.198,.034,black)
             box(x+.44,1.277,.096,.214,.145,.063,0x242421,0,-.284)
             box(x+.435,1.284,.132,.178,.117,.009,0xa9bec1,0,-.284)
          }
       }
       box(0,.565,.47,1.062,.647,.057,0x25513d)
       print(13,0,.531,.511,.506,.597)
       for(let j=0;j<5;j++){
          const x=j*.221-.451
          box(x,1.102,.04,.189,.174,.082,colors[(j+3)%8],0,-.179)
          print([14,1,12,6,4][j],x,1.113,.094,.171,.204,-.179)
       }
       box(0,1.047,.162,1.214,.051,.117,edge)
    })
    yield
    // A shallow double-sided island, low sightlines to keep both doors
    // and the two rows of cases readable on entry.
    group(-.421,shopRise,-7.87,0,()=>{
       fixture(2.973,.843,.822)
       for(let s of sides)group(0,0,s*.217,s<0?PI:0,()=>prints(2.849,.36,11,2,.903,s+4))
       box(0,1.166,0,2.843,.579,.086,inside)
       box(0,1.477,0,2.914,.058,.184,timber)
       for(let i=0;i<5;i++)box((i-2)*.618,.449,.413,.018,.613,.029,edge)
    })
    for(let s of sides){
       yield
       const [x,z,d,w]=rooms[s<0?2:3]
       group(x,shopRise,z,-s*PI/2,()=>{
          fixture(w,d,.569)
          prints(w-.034,d-.029,9,3,.674,s+8)
          for(let j=0;j<5;j++)folded((j-2)*.364,.643,-.243,4+j)
          box(0,1.127,.01,w-.016,1.128,.07,timber)
          box(0,1.701,0,w+.023,.061,.112,edge)
          if(fine)for(let j of sides)box(j*(w*.5-.043),1.081,.114,.074,1.141,.223,edge)
       })
    }
    for(let i=4;i<rooms.length;i++){
       yield
       const [x,z,u,v]=rooms[i],side=i>6
       const W=side?v:u,D=side?u:v,t=i%2
       group(x,shopRise,z,side?-Math.sign(x)*PI/2:0,()=>{
          const H=side?2.284:2.523
          box(0,H*.5,-D*.5,W,H,.085,inside)
          for(let s of sides)box(s*(W*.5-.043),H*.5,0,.079,H,D,timber)
          box(0,H-.047,0,W,.097,D,edge)
          box(0,H-.116,.031,W-.163,.031,D-.113,m.warm)
          const n=max(1,floor(W/.937)),l=W/n
          for(let j=1;j<n;j++)box(l*j-W*.5,H*.5,0,.066,H-.061,D,edge)
          for(let j=0;j<n;j++){
             const X=l*(j+.5)-W*.5
             const colour=i+j+t
             group(X,0,0,0,()=>{
                const hanging=colour%3===1&&i<7
                for(let q=0;q<(hanging?2:5);q++){
                   const y=.161+.401*q
                   box(0,y,0,l-.074,.051,D-.035,timber)
                   if(q===1||q===3){
                      folded(-.204,y+.027,.068,colour+q)
                      folded(.134,y+.027,.068,colour+q+2)
                   }else if(colour%2)books(-l*.333,y+.025,.074,fine?9:5,colour+q,.047)
                   else prints(l-.114,D-.049,3,1,y+.025,colour+q)
                }
                if(hanging){
                   pin(0,2.094,.119,.023,.811,black,PI/2,6)
                   for(let j=0;j<6;j++){
                      const a=(j-2.5)*.074,c=colors[(j+i)%8]
                      beam([a-.134,1.819,.041],[a,1.994,.041],.016,.018,edge)
                      beam([a,1.994,.041],[a+.134,1.819,.041],.016,.018,edge)
                      box(a,1.498,.131,.083,.841,.236,c,-.261)
                      box(a,1.774,.152,.087,.263,.318,c,-.333,.056,-.154)
                   }
                }
             })
          }
       })
    }
    // A hanging sign between two roof ribs. Keep the bottom edge above
    // head height. Folded paper maps and postcards use the same atlas.
    for(let s of sides){
       yield
       group(s*6.731,0,0,s*PI/2,()=>{
          for(let j of [-1,1])pin(j*.415,5.43,0,.009,1.834,black,0,5)
          box(0,3.888,0,1.141,1.447,.046,0x596d54)
          print(12,0,3.891,.029,1.118,1.427)
          group(0,0,0,PI,()=>print(13,0,3.891,.029,1.118,1.427))
       })
       group(s*3.406,.34,-4.883,0,()=>{
          box(0,1.888,0,.574,.789,.049,0x355842)
          print(15,0,1.879,.03,.543,.752)
       })
    }
 }
 function* assembleDairy(k,b,lod){
    const {T}=k
    if(lod===2){
       k.box(0,1.374,-9.196,19.7,5.21,8.132,0x615d56)
       k.box(-1.29,2.41,-14.884,10.646,6.34,3.438,0x645f56)
       for(let s of [-1,1]){
          for(let z of [-9.24,0])k.box(0,6.033,z+s*2.107,20.464,.291,6.557,0x555d61,0,s*.856)
          for(let t of [-1,1])k.box(s*4.989+t*1.018,4.786,4.267,3.262,.157,3.534,0x56616a,0,0,-t*.891)
          for(let x of [-9.616,0,9.616])k.box(x,1.781,s*3.288,.199,3.625,.218,0xe1cead)
       }
       k.box(0,9.641,0,1.794,4.418,1.8,0xbdb091)
       k.add(new T.CylinderGeometry(.026,1.731,2.287,4),0x4e5559,
          new T.Matrix4().makeRotationY(PI*.25).setPosition(0,12.984,0))
       return
    }
    const palette=lod===0?(yield* dairyPalette(k)):(k.shared.dairyMid||={
       trim:new T.MeshLambertMaterial({vertexColors:true}),
       slate:new T.MeshLambertMaterial({color:0x657077,side:T.DoubleSide}),
       stone:new T.MeshLambertMaterial({color:0x736f69,side:T.DoubleSide})})
    const K=parkKit(k,b,lod,palette)
    for(let make of [dairyTerrace,dairyHall,dairyRoof,dairyCarpentry,dairyVault,dairyVisitorRoom,dairyGarden]){
       yield
       yield* make(k,palette,K)
    }
 }
 function buildDairy(k,b,lod=0){
    const iter=assembleDairy(k,b,lod)
    function dairySlice(){
       const until=performance.now()+1.151
       do{
          if(iter.next().done)return
       }while(!k.phases||performance.now()<until)
       k.phases(dairySlice)
    }
    k.group(b.x,porch,b.z,b.ry,dairySlice)
 }
 // Outcrop above Wollman. NOAA 2017 class 2 medians in dm NAVD88
 // at x = −271 + 4*i, z = −469 + 4*j in the Grand Army frame.
 const schistSurvey=new Int16Array([
    173,174,177,180,185,189,195,209,214,218,
    171,172,174,178,182,185,193,205,210,215,
    169,170,172,176,179,189,196,203,210,213,
    167,168,170,174,179,193,202,206,212,213,
    164,166,169,175,178,194,219,211,214,215,
    162,164,169,173,186,201,219,215,216,217,
    158,162,166,171,185,206,214,215,217,219,
    154,159,165,170,184,207,214,216,216,218,
    152,156,162,183,191,200,215,217,218,221,
    149,153,164,186,200,201,219,225,225,225,
    146,149,177,185,205,210,215,223,228,229,
    143,144,172,195,204,213,218,224,227,229,
    140,141,162,168,186,210,219,223,223,226,
    139,140,141,162,174,179,171,170,202,216,
    139,139,139,139,151,155,168,167,164,204
 ])
 const ease=t=>(t=clamp(t),t*t*(3-2*t))
 function survey(x,z){
    const u=clamp((x+271)*.25,0,8.99999),v=clamp((z+469)*.25,0,13.99999)
    const i=floor(u),j=floor(v),n=i+j*10,a=u-i,b=v-j,Q=schistSurvey
    return .1*((Q[n]*(1-a)+Q[n+1]*a)*(1-b)+(Q[n+10]*(1-a)+Q[n+11]*a)*b)
 }
 // Tight worn strip around the foot of the west face. The trunk at
 // −265.4,−430.3 is on the uphill shoulder. Both ends reach pavement.
 const westTrace=[[-494,-249.37],[-490,-248.66],[-485,-248.87],[-478,-251.18],
    [-472,-254.47],[-466,-256.59],[-461,-258.21],[-456,-258.66],
    [-451,-260.08],[-446.8,-261.87],[-442,-263.96],[-438,-265.936],
    [-434,-267.558],[-430.2,-268.281],[-427.78,-268.307],[-424.36,-267.639],
    [-421.284,-266.681],[-418.366,-265.124],[-416.301,-263.179],[-414.412,-260.989],
    [-411.841,-257.329],[-407,-251.563]]
 function westEdge(z){
    let i=1
    while(i<westTrace.length-1&&z>westTrace[i][0])i++
    const [a,b]=westTrace[i-1],[c,d]=westTrace[i]
    return b+(d-b)*clamp((z-a)/(c-a))
 }
 const stairX=-220.186,stairZ=-439.133,stairA=.707
 const riseU=-cos(stairA),riseV=sin(stairA),runOut=6.344,tailY=20.337,headY=22.716
 const startRise=(x,z)=>(x-stairX)*riseU+(z-stairZ)*riseV
 const sideRise=(x,z)=>(z-stairZ)*riseU-(x-stairX)*riseV
 const alongRise=(t,s=0)=>[stairX+riseU*t-riseV*s,stairZ+riseV*t+riseU*s]
 const riser=i=>tailY+(headY-tailY)*i/16
 // Exposed mass and main joint traces located in the city's 2024
 // winter imagery. Lower, tree-covered fractures are interpolated.
 const fractures=[]
 for(let [w,d,...P] of [
    [.51,.324,[-267,-432.86],[-261.85,-431.47],[-254.64,-430.62],
       [-250.32,-430.31],[-246.69,-430.62],[-243.339,-429.39],[-240.29,-426.428]],
    [.466,.287,[-265.26,-423.37],[-263.69,-428.15],[-261.89,-429.22],
       [-261.93,-434.85],[-260.92,-438.02],[-259.68,-441.649]],
    [.57,.308,[-258.68,-418.67],[-256.013,-422.38],[-255.325,-425.133],
       [-252.73,-426.576],[-251.76,-429.843],[-250.064,-432.781]],
    [.655,.335,[-261.584,-419.904],[-259.974,-423.097],[-260.037,-426.502],
       [-259.12,-429.322],[-255.025,-430.83],[-255.414,-434.635]],
    [.374,.236,[-249.93,-425.476],[-251.526,-421.88],[-253.341,-419.66],[-253.46,-416.477]],
    [.526,.448,[-242.632,-417.93],[-245.269,-420.116],[-248.725,-421.485],
       [-253.875,-421.027],[-256.052,-422.492]],
    [.341,.217,[-246.18,-419.176],[-246.818,-422.721],[-245.421,-424.866],[-243.636,-425.306],[-242.505,-428.613]],
    [.531,.339,[-248.743,-429.973],[-246.09,-432.097],[-244.197,-435.211],[-242.695,-436.024]],
    [.54,.225,[-260.61,-442.575],[-258.981,-443.448],[-256.236,-446.447],[-253.58,-446.453]],
    [.44,.195,[-251.854,-451.524],[-249.858,-455.666],[-249.766,-459.094],[-247.428,-462.483]],
    [.316,.138,[-257.94,-434.388],[-253.51,-435.47],[-250.597,-435.105],[-249.667,-434.375]]
 ]){
    for(let i=1;i<P.length;i++){
       const [x,z]=P[i-1],[a,b]=P[i],u=a-x,v=b-z
       fractures.push([min(x,a)-w,max(x,a)+w,min(z,b)-w,max(z,b)+w,x,z,u,v,1/(u*u+v*v),w,d])
    }
 }
 function crackDepth(x,z){
    let hh=0
    x+=.067*sin(x*5.378+z*4.113)+.073*sin(z*2.201-x*1.319)
    z+=.077*sin(z*6.577+x*3.813)
    for(let i=0;i<fractures.length;i++){
       const f=fractures[i]
       if(x<f[0]||x>f[1]||z<f[2]||z>f[3])continue
       const dx=x-f[4],dz=z-f[5],t=clamp((f[6]*dx+f[7]*dz)*f[8])
       const a=dx-f[6]*t,b=dz-f[7]*t
       hh=max(hh,f[10]*(1-sqrt(a*a+b*b)/f[9]))
    }
    return hh
 }
 const lx=-272,lz=-494,lStep=.375
 function lawnSample(x,z){
    const edge=westEdge(z),g=grade(x,z),dist=x-edge
    const t=startRise(x,z),s=abs(sideRise(x,z))
    const eTip=-217.906+.261*(z+440)-.023*max(0,z+437)**2
    const belt=min(dist-.392, eTip-x, (z+477)*.67,
       (-413-z-.0174*(x+248)**2)+1.298*sin(.641*x))
    const trail=.767+.067*sin(1.82*z+.314*x)+.239*ease((z+422)*.249)-.049*cos(3.751*z)
    const west=min(trail-abs(dist),(z+493.13)*.6,(-410.87-z)*.63)
    const passage=min(1.17-s,t+8.372,runOut+3.4-t)
    const margin=max(belt,west+.483,passage+.376)
    if(margin<-.746)return [g-.356,0,0,0,false]
    let core=ease((dist-.596)/2.62)*ease((z+475)/13)*ease((eTip-x-.459)/9)
       *ease((-.0113*(x+250)**2-413.09-z)/6)
    let height=0,stone=0,split=0
    if(core>.0001){
       const L=survey(x,z),base=g-.128
       const cliff=clamp((L-base+.112)*.979+.034*ease((dist-1.133)*.483),.162,4.287)
       const joint=x+.332*z+1.112*sin(.221*z-.332*x)+.151*cos(.776*x+.134*z)
       const shelf=joint-4.733*floor(joint/4.733)
       const erosion=(1.432*ease(shelf/.946)-.711-1.432*ease((shelf-3.14)/1.593))*.159
       const glacial=.066*sin(x*1.266+z*.581)+.051*cos(x*.537-z*1.021)+
          .038*sin(x*2.113+z*2.952)+.023*cos(x*3.315+z*4.171)+.019*sin(x*5.418-z*3.457)
       const crack=crackDepth(x,z)
       split=core*clamp(crack*3.189)
       const d=sin(x*1.07+z*.217)+.59*cos(.993*z+.341*x)
       const scrub=ease((x+237.061+.252*(z+435)+d)/7)+ease((-z-452+d)/12)
       stone=ease((min(dist-1.07,eTip-x-2.216,-414.96-z)+.328*d)/1.13)*(1-clamp(scrub))
       height=core*max(0,cliff+stone*(erosion+glacial-crack))
    }
    // The live city grid is coarser than the survey here. Only add
    // positive relief and feather the toe into the existing lawn.
    let y=g-.124+height
    const tread=ease((west+.18)/.526)
    if(west>-.62)y+=.167*max(ease((-z-489)*.568),ease((z+417)*.514))+.009*sin(z*5.273)
    if(passage>-4.21){
       const ramp=tailY+(headY-tailY)*clamp(t/runOut)
       const approach=t<0?ramp+(g+.044-ramp)*ease(-t*.263):ramp
       const cover=ease((t-.055)*2.356)*ease((runOut+.026-t)*2.213)
       const flat=approach-.182*cover*ease((1.984-s)*1.814)
       const join=ease((1.45+2.391-s)/2.438)*ease((t+7.899)/.886)*ease((runOut+6.48-t)/4.371)
       y+=(flat-y)*join
       stone*=1-.89*join;split*=1-join
    }
    return [y-(.351+height)*ease((.137-margin)*2.711),max(tread,ease((passage+.239)/.702)),stone,split,true]
 }
 // Tilted slabs beside the exposed joints. Sections are shared with
 // the walk mesh. Individual skirts lean out and disappear below the
 // underlying slope, rather than resting as separate loose boulders.
 const ledges=[
    [-265.473,-430.61,1.21,2.832,.276,.553],
    [-264.337,-434.81,1.14,2.372,.266,.662],
    [-263.219,-437.68,1.042,2.277,.349,.385],
    [-261.291,-440.73,1.191,2.214,.339,.584],
    [-258.472,-443.92,1.382,2.383,.522,.573],
    [-263.616,-427.727,1.818,2.741,.327,.639],
    [-262.026,-425.117,1.816,2.447,.222,.787],
    [-260.569,-422.831,1.186,2.164,.391,.476],
    [-259.429,-427.173,1.694,3.166,.211,.576],
    [-256.452,-428.589,1.639,1.997,-.303,.433],
    [-257.405,-424.428,2.016,1.742,-.331,.528],
    [-258.970,-422.132,1.336,1.761,.362,.523],
    [-257.744,-419.894,1.121,1.773,.287,.366],
    [-252.889,-423.224,1.668,2.988,.271,.434],
    [-254.571,-421.133,1.253,1.741,.292,.516],
    [-255.116,-418.477,1.641,1.437,.532,.378],
    [-250.269,-423.471,2.621,1.119,-.264,.273],
    [-248.489,-421.993,2.379,1.291,-.154,.269],
    [-251.347,-419.757,2.377,1.241,-.258,.656],
    [-251.857,-417.817,1.721,1.166,-.488,.662],
    [-247.138,-419.661,1.682,1.064,.474,.503],
    [-245.995,-417.913,2.166,1.235,.233,.544],
    [-244.308,-423.009,1.571,1.986,.299,.283],
    [-243.093,-420.067,1.439,1.922,.643,.477],
    [-242.269,-417.018,1.317,1.657,.255,.698],
    [-256.081,-434.279,1.664,2.379,.47,.452],
    [-252.682,-444.172,2.295,1.284,.196,.433],
    [-253.219,-448.678,1.657,2.478,.33,.552],
    [-249.259,-458.704,1.419,3.262,.215,.43],
    [-223.832,-439.124,1.321,.796,-.79,.295],
    [-222.365,-435.44,1.256,.568,-.71,.229],
    [-226.675,-437.984,1.224,.812,-.66,.411]
 ].map(([x,z,w,d,a,h],i)=>({x,z,w,d,c:cos(a),s:sin(a),h,seed:i+36}))
 function plate(p){
    if(p.surface===terrain)return p
    const {x,z,w,d,c,s,h,seed}=p
    let state=seed
    const random=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
    const pos=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
    const base=(u,v)=>lawnSample(...pos(u,v))[0]
    const H=base(0,0)+h,du=clamp((base(.68*w,0)-base(-.68*w,0))*.453,-.321*w,.321*w)
    const dv=clamp((base(0,.68*d)-base(0,-.68*d))*.477,-.27*d,.27*d)
    const V=[[x,H,z,0]],F=[]
    let n=10,a=random()*.482
    for(let j=0;j<n;j++){
       const angle=a+(j+random()*.382)*tau/n
       const X=cos(angle),Z=sin(angle),radius=(.905+random()*.143)/(abs(X)**3.5+abs(Z)**3.5)**(1/3.5)
       const l=V.length
       for(let q=0;q<4;q++){
          const r=[.511,.859,.977,1.129][q]*radius*(.972+random()*.056)
          const u=X*r,v=Z*r,[U,W]=pos(u*w,v*d),floor=lawnSample(U,W)[0]
          let B=H+du*u+dv*v-h*[.071,.188,.431,1.289][q]+h*(random()-.5)*.217
          B=q===3?min(B,floor-.477):min(B,floor+h+.228)
          V.push([U,B,W,[.014,.087,.33,.771][q]])
       }
       const k=(j+1)%n*4+1
       F.push([0,k,l])
       for(let r=0;r<3;r++)F.push([l+r,k+r,k+r+1],[l+r,k+r+1,l+r+1])
    }
    p.surface=terrain;p.V=V;p.F=F
    return p
 }
 function withPlate(x,z,y){
    for(let i=0;i<ledges.length;i++){
       const p=ledges[i],dx=x-p.x,dz=z-p.z
       if(abs(dx*p.c-dz*p.s)>1.312*p.w||abs(dx*p.s+dz*p.c)>1.312*p.d)continue
       const {V,F}=plate(p)
       for(let f=0;f<F.length;f++){
          const L=F[f],a=V[L[0]],b=V[L[1]],c=V[L[2]]
          const u=b[0]-a[0],v=b[2]-a[2],w=c[0]-a[0],h=c[2]-a[2],den=u*h-v*w
          const X=x-a[0],Z=z-a[2]
          const r=(X*h-Z*w)/den,s=(Z*u-X*v)/den
          if(r>=0&&s>=0&&r+s<=1){
             y=max(y,(1-r-s)*a[1]+r*b[1]+s*c[1]);break
          }
       }
    }
    return y
 }
 function* plateMesh(k,mat){
    const {T}=k,P=[],D=[],U=[],I=[]
    for(let i=0;i<ledges.length;i++){
       const {V,F}=plate(ledges[i]),b=P.length/3
       for(let [x,y,z,crack] of V){
          P.push(x+250,y,z+448);U.push(x+250,z+448);D.push(0,1,crack)
       }
       for(let [a,c,d] of F)I.push(b+a,b+c,b+d)
       if(i%4===3)yield
    }
    const g=new T.BufferGeometry()
    for(let [n,a,d] of [['position',P,3],['uv',U,2],['color',D,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,d))
    g.setIndex(I);g.computeVertexNormals();k.add(g,mat)
 }
 const rockBounds=(x,z)=>inside(x,z,lx,lx+60,lz,lz+87)
 // Sample the same diagonal as the rendered triangulation at walking
 // resolution. This also keeps surveyed tree collars above the rock.
 function outcropHeight(x,z){
    if(!rockBounds(x,z))return null
    const t=startRise(x,z),s=abs(sideRise(x,z))
    if(s<=1.116&&t>0&&t<=runOut)return riser(ceil(16*t/runOut))
    const u=(x-lx)/lStep,v=(z-lz)/lStep,i=floor(u),j=floor(v),a=u-i,b=v-j
    const x0=lx+i*lStep,z0=lz+j*lStep,x1=x0+lStep,z1=z0+lStep
    const elevation=(x,z)=>lawnSample(x,z)[0]
    let y=b>a?(1-b)*elevation(x0,z0)+(b-a)*elevation(x0,z1)+a*elevation(x1,z1):
       (1-a)*elevation(x0,z0)+(a-b)*elevation(x1,z0)+b*elevation(x1,z1)
    y=withPlate(x,z,y)
    return y>=grade(x,z)-.172?y:null
 }
 function lawnDelta(X,Z){
    const [x,z]=local(X,Z),y=outcropHeight(x,z)
    return y===null?0:max(0,y-grade(x,z)+.173)
 }
 function* schistMaterial(k){
    if(k.shared.wollmanSchist)return k.shared.wollmanSchist
    const {T}=k,random=k.rng(214144)
    // One small repeating field. Linear and mip filtering progressively
    // integrate the quartz flecks, granular paths and bedding in flight.
    const bytes=new Uint8Array(256*256*4)
    for(let i=0;i<bytes.length;i+=4){
       if((i&32767)===0)yield
       bytes[i]=random()*256;bytes[i+1]=random()*256;bytes[i+2]=random()*256;bytes[i+3]=random()*256
    }
    const bed=new T.DataTexture(bytes,256,256)
    bed.wrapS=bed.wrapT=T.RepeatWrapping
    bed.generateMipmaps=true;bed.minFilter=T.LinearMipmapLinearFilter
    bed.magFilter=T.LinearFilter;bed.anisotropy=3;bed.needsUpdate=true
    const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.813})
    stone.customProgramCacheKey=()=>'Outcrop05'
    stone.onBeforeCompile=s=>{
       s.uniforms.schist={value:bed}
       s.vertexShader='varying vec3 dsPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          dsPoint=vec3(uv.x,position.y,uv.y);
       `)
       s.fragmentShader='varying vec3 dsPoint; uniform sampler2D schist;\n'+s.fragmentShader
       s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
          // Directional metamorphic grain. The three vertex channels
          // carry trail coverage, rock exposure and fissure depth.
          vec2 p=dsPoint.xz+dsPoint.y*vec2(.197,.493);
          vec2 q=mat2(.917,-.398,.398,.917)*p;
          vec4 roll=texture2D(schist,p*.00139);
          vec4 welt=texture2D(schist,q*vec2(.00121,.00412));
          vec4 face=texture2D(schist,p*.00928);
          float flex=.071*face.r+.234*welt.b+.317*roll.a;
          vec2 line=vec2(q.x+.141*face.a,q.y+flex);
          vec4 bed=texture2D(schist,line*vec2(.00532,.03237));
          vec4 vein=texture2D(schist,line*vec2(.01661,.13367));
          vec4 flake=texture2D(schist,line*vec2(.0499,.3497));
          vec4 chip=texture2D(schist,p*.11419);
          vec4 grit=texture2D(schist,p*.5963);
          float gauss=.4*chip.g+.26*grit.r+.18*vein.r+.16*bed.r;
          float rim=.53*face.g+.22*chip.b+.25*roll.a;
          float crack=smoothstep(.05,.76,vColor.b);
          float exposed=smoothstep(.11,.82,vColor.g+(rim-.5)*.59);
          float dirt=smoothstep(.174,.781,vColor.r+(gauss-.5)*.45+.154*(face.a-.5));
          float patina=smoothstep(.28,.66,.64*roll.r+.24*welt.g+.12*grit.b);
          float matrix=.31*welt.a+.31*bed.g+.21*vein.b+.17*flake.g;
          float quartz=smoothstep(.683,.773,.62*matrix+.23*flake.r+.15*chip.a);
          float band=1.-smoothstep(.0013,.011+min(.073,fwidth(matrix)),abs(matrix-.453));
          float rust=smoothstep(.49,.79,.56*roll.g+.24*welt.a+.2*grit.g);
          float mica=smoothstep(.739,.888,.64*grit.g+.36*flake.a);
          float fern=smoothstep(.62,.698,.33*face.r+.31*welt.b+.22*chip.r+.14*grit.b);
          float clean=smoothstep(.13,.84,.59*roll.a+.22*bed.r+.19*grit.b);
          vec3 slate=mix(vec3(.048,.054,.067),vec3(.127,.111,.096),patina);
          slate=mix(slate,vec3(.147,.089,.057),rust*.596);
          slate*=.021+.899*gauss+.738*matrix+.255*clean;
          slate*=.846+.247*bed.r+.073*vein.g;
          slate*=1.-.312*smoothstep(.656,.782,.61*welt.g+.39*vein.b);
          slate+=vec3(.347,.329,.278)*(.407*quartz+.112*mica+.052*band);
          slate=mix(slate,vec3(.098,.107,.056),fern*(.34+.37*chip.g));
          slate*=1.-crack*.693;
          vec3 verge=mix(vec3(.077,.063,.032),vec3(.085,.114,.047),
             smoothstep(.073,.773,roll.g+.32*(chip.r-.5)))*(.49+.44*rim+.664*gauss);
          vec3 soil=mix(vec3(.184,.128,.076),vec3(.259,.199,.131),roll.g);
          soil*=.34+.58*gauss+.279*chip.r+.218*grit.b+.162*face.a;
          soil+=vec3(.221,.206,.177)*smoothstep(.721,.826,.48*chip.r+.52*grit.b);
          diffuseColor.rgb=mix(mix(verge,slate,exposed),soil,dirt);
          float dsBump=mix(mix(.014*chip.b+.0043*grit.a,
            .063*matrix+.0136*gauss+.019*bed.b+.008*quartz+.005*vein.g+.0023*mica-.034*crack,
            exposed),.0097*chip.r+.0043*grit.b+.0111*face.g,dirt);
       `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 sa=dFdx(-vViewPosition),sb=dFdy(-vViewPosition);
          vec3 aa=cross(sb,normal),bb=cross(normal,sa);
          float dd=dot(sa,aa);
          vec3 dsGrad=(aa*dFdx(dsBump)+bb*dFdy(dsBump))*sign(dd)/max(1.e-9,abs(dd));
          vec3 plane=normalize(cross(sa,sb));
          normal=normalize(mix(normal,plane*sign(dot(plane,normal)),.332*exposed)
             -dsGrad*min(.927,.593/max(.001,length(dsGrad))));
       `)
    }
    return k.shared.wollmanSchist=stone
 }
 function* lawnSkin(k,lod){
    const {T}=k,far=lod===2
    const mat=far?(k.shared.wollmanMass||=new T.MeshLambertMaterial({color:0x70716a})):yield* schistMaterial(k)
    const w=lod===0?160:lod===1?73:24,h=lod===0?232:lod===1?106:35
    const P=[],U=[],I=[],D=[],row=new Int32Array(w+1)
    row.fill(-1)
    const fade=lod===0?.4:lod===1?.81:2.1
    // Discard cells completely outside the footprint. A low, hidden
    // apron closes the fringe without a coplanar second grass surface.
    for(let j=0;j<=h;j++){
       let up=-1,left=-1
       const z=lz+87*j/h
       const edge=westEdge(z)-2.968-fade
       for(let i=0;i<=w;i++){
          const x=lx+60*i/w,above=row[i]
          let p=-1
          if(x>=edge&&(z>=-477.2-fade||x<edge+5+fade*2)){
             const [y,dirt,stone,crack,keep]=lawnSample(x,z)
             if(keep||lod>0&&x< -213){
                p=P.length/3
                P.push(x+250,y,z+448)
                if(!far){
                   U.push(x+250,z+448)
                   D.push(dirt,stone,crack)
                }
                if(up>=0){
                   if(left>=0)I.push(up,left,p)
                   if(above>=0)I.push(up,p,above)
                }
             }
          }
          row[i]=p;left=p;up=above
       }
       if((j&3)===3)yield
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    if(!far){
       g.setAttribute('color',new T.Float32BufferAttribute(D,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    }
    g.setIndex(I)
    yield
    g.computeVertexNormals()
    yield
    k.add(g,mat)
    if(lod===0)yield* plateMesh(k,mat)
 }
 function* outcropSteps(k,lod){
    if(lod===2)return
    const step=runOut/16
    const tone=[0x958880,0x958d86,0x908981,0x938c81]
    for(let i=0;i<16;i++){
       const t=(i+.5)*step,[x,z]=alongRise(t)
       const H=riser(i+1)
       k.box(x+250,H-.134,z+448,step-.002,.268,2.232,tone[(i*3)%4],PI+stairA)
       if(lod)continue
       const [x0,z0]=alongRise(t-step*.5-.003)
       k.box(x0+250,H-.021,z0+448,.026,.029,2.228,0xafa396,PI+stairA)
       for(let side of [-1,1]){
          const [u,v]=alongRise(t,side*1.181)
          k.box(u+250,H-.164,v+448,step-.006,.431,.128,0x786e65,PI+stairA)
       }
    }
 }
 function* outcropPlants(k){
    const {T}=k,R=k.rng(1193887)
    const beds=window.CityBotanical?.(k,{name:'Wollman ledge',seed:17818,fine:false})
    const bottom=(x,z)=>outcropHeight(x,z)??grade(x,z)-.173
    const plant=(type,x,z,w,h)=>beds?.add(type,x+250,bottom(x,z)-.056,z+448,w,h,0xf5f2e4)
    if(beds){
       for(let [x,z,d] of [
          [-259.8,-418.25,.6],[-254.89,-418.72,.98],[-251.13,-420.53,1.5],
          [-244.877,-419.773,1.11],[-241.247,-424.86,.69],[-236.841,-419.25,1.45],
          [-232.632,-421.77,1.74],[-229.753,-425.16,1.71],[-227.463,-429.125,.73],
          [-225.136,-432.124,.912],[-221.382,-435.361,.757],
          [-219.969,-437.086,.593],[-223.147,-439.602,.646],[-225.873,-437.69,.759],
          [-226.772,-439.401,1.12],[-246.9,-445.27,1.16],[-241.491,-450.107,1.014],
          [-262.172,-439.23,.864],[-257.46,-445.316,1.12],[-266.13,-432.24,1.069],
          [-246.277,-466.169,.977],[-248.093,-461.443,1.417],[-251.212,-457.08,.92]
       ]){
          plant('laurel',x,z,d*1.67,d)
          plant('grass',x-.342*d,z+.28*d,d*.79,d*.394)
          if(!k.eco)plant('laurel',x+.618*d,z+.27*d,d*.847,d*.467)
       }
       yield
       for(let j=0;j<46;j++){
          const z=-485+R()*67
          plant('grass',westEdge(z)+(j%2?.973:-1.056)+.126*R(),z,.198+R()*.439,.17+R()*.199)
       }
       beds.flush()
    }
    yield
    // Arching compound leaves root in the low cracks. Each stem
    // terminates in one leaflet after six to nine diminishing pairs.
    const material=k.shared.wollmanFronds||=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
    const hues=[0x34582e,0x3e6b38,0x637e3a,0x749a47,0x608c4b,0x476934,0x587c35,0x6b9937]
    for(let [x,z,h] of [
       [-251.58,-421.868,.776],[-250.132,-419.92,.529],[-255.621,-422.121,.434],
       [-259.307,-423.005,.331],[-262.34,-428.762,.71],[-266.644,-431.761,.557],
       [-264.329,-435.264,.625],[-261.761,-441.166,.713],[-245.859,-422.492,.565],
       [-246.065,-421.773,.459],[-248.269,-421.27,.426],[-241.414,-425.477,.365],
       [-231.367,-438.688,.414],[-247.208,-419.671,.492],[-257.071,-418.703,.719]
    ]){
       const y=bottom(x,z)-.081,ox=x+250,oz=z+448
       sheets(k,material,q=>{
          for(let j=0;j<(k.eco?4:7);j++){
             const a=2.3999*j+R()*.415,c=cos(a),s=sin(a)
             const arc=h*(.77+R()*.619),d=h*(.486+R()*.678)
             const stalk=(t,side=0,r=0)=>[ox+c*d*t*t-s*side,y+arc*(1.75*t-1.09*t*t)+r,oz+s*d*t*t+c*side]
             let u=0
             for(let n=1;n<=10;n++){
                const t=n*.1
                q(stalk(u,-.004),stalk(u,.004),stalk(t,.004),stalk(t,-.004),0x68743b)
                if(n>=3){
                   const w=(1.47-t)*arc*.287
                   for(let side of [-1,1]){
                      const t0=t+side*.012,W=w*side
                      q(stalk(t0-.062,.001),stalk(t0-.011,W*.79,.021),stalk(t0+.061,W,-.021),
                        stalk(t0+.022,W*.39,.014),hues[floor(R()*hues.length)])
                   }
                }
                u=t
             }
             q(stalk(1),stalk(1.043,.031),stalk(1.097),stalk(1.043,-.031),hues[j])
          }
       })
       yield
    }
 }
 function* outcrop(k,lod){
    yield* lawnSkin(k,lod)
    yield* outcropSteps(k,lod)
    if(lod===0)yield* outcropPlants(k)
 }
 function buildLawn(k,b,lod=0){
    const it=outcrop(k,lod)
    function ledge(){
       const until=performance.now()+1.109
       do{
          if(it.next().done)return
       }while(!k.phases||performance.now()<until)
       k.phases(ledge)
    }
    k.group(b.x,0,b.z,b.ry,ledge)
 }
 // The Overlook is a full storey above the summer clubhouse. All
 // dimensions and collision tests share the same circular stations.
 const WX=-285,WZ=-380,PCX=-266.32,PCZ=-308.6
 const W0=-2.356,W1=-1.378,WA=(W1-W0)/30
 const floorY=11.211,roofY=14.986,lip=72.714,back=78.937,rear=84.623
 const upperSeats=[1.16,2.38,4.36,5.44,7.77,9.49,10.68,12.58,13.71,15.51,16.643,18.114,19.364]
 const bleachers=[[3.107,6.885],[8.14,11.826],[13.2,16.844]]
 const barRows=[[11.161,15.914],[22.233,26.692]]
 const doors=[.5,2.5,7.5,12.5,17.5,20.5,23.5,26.5,28.5]
 const cafeTables=[[17.68,77.26],[18.852,77.29],[20.021,77.31]]
 const patio=[[22.11,75.44],[23.586,75.52],[25.082,75.46],[22.041,80.56],[23.644,80.49],[25.212,80.56]]
 const upperPosts=[[.609,83.978],[6.612,83.97],[14.226,83.928],[21.249,83.979],[28.921,83.948]]
 const hub=t=>W0+t*WA
 const polar=(t,r,X=0)=>{
    const a=hub(t),c=cos(a),s=sin(a)
    return [PCX+r*c-X*s,PCZ+r*s+X*c]
 }
 const levelSeats=[]
 function spectator(t,r,u,level,h,ry=0){
    const [x,z]=polar(t,r,u)
    levelSeats.push([x-WX,z-WZ,level,-hub(t)-PI*.5+ry,h])
 }
 for(let [j,t] of upperSeats.entries()){
    spectator(t,73.834,j%2?-.436:.443,roofY,.473)
    if(j%4===2)spectator(t,73.834,-.421,roofY,.473)
 }
 for(let [j,[a,b]] of bleachers.entries()){
    for(let t of [a+.536,a+1.517,b-.645]){
       spectator(t,68.201,0,floorY-.017,.451)
       spectator(t+.238,68.984,0,floorY+.176,.451)
    }
 }
 const deckObstacles=[[],[]]
 function reserveDeck(upper,t,r,x,w,d){
    const a=hub(t),[u,v]=polar(t,r,x)
    deckObstacles[upper?1:0].push([u,v,-sin(a),cos(a),w*.5,d*.5])
 }
 for(let t of upperSeats)reserveDeck(true,t,73.891,0,2.32,.685)
 for(let [t,r] of patio){
    reserveDeck(true,t,r,0,1.18,1.02)
    for(let i of [-1,1])reserveDeck(true,t,r,i*.942,.586,.62)
 }
 for(let [t,r] of upperPosts)reserveDeck(true,t,r,0,.337,.346)
 for(let t of [3.101,9.213,18.713,25.898])reserveDeck(true,t,83.976,0,.685,.652)
 for(let t=1;t<30;t+=2)reserveDeck(false,t,75.758,0,.218,.222)
 for(let [t,r] of cafeTables){
    reserveDeck(false,t,r,0,1.159,.931)
    for(let i of [-1,1])reserveDeck(false,t,r,i*.814,.55,.541)
 }
 reserveDeck(false,21.047,78.443,0,1.943,1.08)
 for(let j=0;j<3;j++)reserveDeck(false,27.437+j,78.678,0,2.486,.153)
 const above=(r,y)=>r>=79.622||y>14.648
 function overlookShoulder(x,z,r){
    // The apron returns to the surveyed paths behind the clubhouse.
    // Preserve both approaches while concealing the roof-edge riser.
    const t=clamp((r-rear)/4.947)
    const u=(atan2(z-PCZ,x-PCX)-W0)/WA
    const left=ease((1.276-abs(u-4.267+1.032*t))/.476)
    const right=ease((.988-abs(u-26.946))/.391)
    const approach=max(left,right)
    return roofY+(grade(x,z)-.13+.161*approach-roofY)*t
       -.114*ease((t-.823)*5.642)*(1-approach)
 }
 function overlookDelta(X,Z){
    const [x,z]=local(X,Z),u=x-PCX,v=z-PCZ,a=atan2(v,u),r=hypot(u,v)
    if(r<rear||r>rear+4.947||a<W0||a>W1)return 0
    return max(0,overlookShoulder(x,z,r)-grade(x,z)+.173)
 }
 function inOverlook(x,z){
    if(!inside(x,z,-331,-246,-400,-353))return false
    const u=x-PCX,v=z-PCZ,r=hypot(u,v),a=atan2(v,u)
    return a>W0&&a<W1&&r>71.971&&r<89.482
 }
 function viewWalk(U,V,y){
    const x=U+WX,z=V+WZ
    if(ventArea(x,z))return grade(x,z)-.094
    if(!inside(x,z,-331,-246,-400,-351))return null
    const u=x-PCX,v=z-PCZ,r=hypot(u,v),a=atan2(v,u)
    if(a<W0||a>W1||r>rear+4.947||r<lip-.27)return null
    if(r>rear)return max(grade(x,z)-.173,overlookShoulder(x,z,r))
    if(r<lip-.176)return floorY
    if(above(r,y))return roofY
    if(r<back+.126)return floorY
    return null
 }
 function viewBlock(U,V,y){
    const x=U+WX,z=V+WZ
    if(!inside(x,z,-332,-245,-401,-350))return false
    const u=x-PCX,v=z-PCZ,r=hypot(u,v),t=(atan2(v,u)-W0)/WA
    if(t<-.055||t>30.056||r<67.735||r>rear+.11)return false
    const top=above(r,y)
    if(top){
       if(r<lip-.412)return false
       if(r<lip+.142||t<.082||t>29.911)return true
       if(t>26.461&&t<29.321&&r>75.602&&r<79.842)return true
    }else{
       if(t>.011&&t<29.99&&r>back-.135)return true
       if(r>lip-.15&&(t<.098||t>29.887))return true
       if(abs(r-lip)<.35&&!doors.some(q=>abs(t-q)<.392))return true
       if(r>76.234&&r<back&&barRows.some(([a,b])=>t>a-.045&&t<b+.045))return true
       if(t>1.336&&t<10.377&&r>78.187&&r<back)return true
       if(r>67.867&&r<70.889&&bleachers.some(([a,b])=>t>a-.017&&t<b+.017))return true
    }
    for(let [a,b,c,s,w,d] of deckObstacles[top?1:0]){
       if(abs((x-a)*c+(z-b)*s)<w&&abs((z-b)*c-(x-a)*s)<d)return true
    }
    return false
 }
 function* housePaint(k){
    if(k.shared.rinkHouse)return k.shared.rinkHouse
    const {T}=k,R=k.rng(731461)
    function* finish(j){
       const n=j===0?384:256
       const field=new Uint8Array(n*n*4)
       const base=[[155,131,105],[56,52,49],[92,115,61],[143,78,57]][j]
       const sw=new Float32Array(n),cw=new Float32Array(n)
       for(let i=0;i<n;i++){sw[i]=sin(tau*i/n);cw[i]=cos(tau*i/n)}
       for(let v=0;v<n;v++){
          if(v%10===0)yield
          const hashes=[]
          for(let u=0;u<n;u++){
             let i=(v*n+u)*4
             const a=sw[(3*u+v)%n]*4+cw[(u-2*v+2*n)%n]*3
             let b=0,c=0,L=0
             if(j===0||j===3){
                const width=j===0?64:32,step=j===0?32:12.8
                const y=floor(v/step),x=floor((u+y%2*width*.5)/width)
                const V=v-y*step,U=u+y%2*width*.5-x*width
                L=hashes[x]??=(sin(x*479.741+y*128.204)*8+cos(x*16.718-y*193.14)*5)
                const crack=min(U,V*1.28,width-U,(step-V)*1.32)
                if(crack<.89+R()*.236)L=j===0?-47:32
                else if(crack<2.397)L+=15.227
                c=R()*27-13.5
             }else if(j===1){
                b=R()>.977?143*R():R()>.844?-19:0
                c=R()*32-16
             }else{
                c=R()*44-20
                L=R()<.029?42:0
             }
             const speck=a+b+c+L+R()*7
             field[i]=clamp(base[0]+speck,0,255)
             field[i+1]=clamp(base[1]+speck,0,255)
             field[i+2]=clamp(base[2]+speck,0,255)
             field[i+3]=255
          }
       }
       const map=new T.DataTexture(field,n,n)
       map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=5
       map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true
       map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace
       const d=[.372,.677,.241,.476][j];map.repeat.set(d,d)
       return new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:j===1?.0031:.0076,
          roughness:j===1?.578:.816,side:T.DoubleSide})
    }
    const turf=window.Landmarks.bethesda?.bankMaterial?.(k,true)
    const pave=yield* finish(0),rubber=yield* finish(1),grass=turf?.isMaterial?turf:yield* finish(2),brick=yield* finish(3)
    const trim=new T.MeshStandardMaterial({vertexColors:true,roughness:.604,metalness:.041})
    const faces=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const pane=new T.MeshStandardMaterial({color:0x7cb9c7,roughness:.151,metalness:.29,transparent:true,
       opacity:.231,depthWrite:false,side:T.DoubleSide})
    pane.userData.noShadow=true
    const pearl=new T.MeshBasicMaterial({color:0xffefc3})
    pearl.userData.noShadow=true
    const [cx,cz]=world(PCX,PCZ)
    for(let [i,mat] of [trim,rubber].entries()){
       mat.customProgramCacheKey=()=>'RinkRoom'+i
       mat.onBeforeCompile=s=>{
          s.uniforms.rinkCentre={value:new T.Vector3(cx,floorY,cz)}
          s.uniforms.rinkDust={value:rubber.map}
          s.vertexShader='varying vec3 wField;uniform vec3 rinkCentre;\n'+s.vertexShader.replace(
             '#include <begin_vertex>',`
             #include <begin_vertex>
             wField=position-rinkCentre;
          `)
          s.fragmentShader='varying vec3 wField;uniform sampler2D rinkDust;\n'+s.fragmentShader.replace(
             '#include <color_fragment>',`
             #include <color_fragment>
             vec3 wf=wField;
             float rY=wf.y,rArc=length(wf.xz);
             float bay=(atan(wf.z,wf.x)+2.4187465)/.0326;
             float chamber=smoothstep(72.31,73.194,rArc)*(1.-smoothstep(3.274,3.795,rY));
             chamber*=smoothstep(0.,.324,bay)*(1.-smoothstep(29.583,30.,bay));
             float lane=abs(fract(bay)-.5);
             float inward=1.-smoothstep(72.416,78.81,rArc);
             float booth=1.-smoothstep(.0,.741,abs(rArc-76.141));
             float roomAO=1.-smoothstep(.004,.477,rY);
             float jamb=1.-smoothstep(.458,1.622,78.961-rArc);
             float sparkle=texture2D(rinkDust,wf.xz*.854+wf.y*.489).r;
             diffuseColor.rgb*=.913+.963*sparkle;
             float front=(1.-smoothstep(.052,.294,abs(rArc-72.714)))*smoothstep(.321,.465,lane);
             diffuseColor.rgb*=1.-roomAO*(jamb*.319+front*.414+booth*.086);
             float spot=max(0.,1.-length(vec2(lane*2.342,(rArc-75.438)))*.617);
             float bounce=(.369+.237*inward+.171*spot+.14*smoothstep(1.86,3.1,rY))*(1.-.312*jamb);
             totalEmissiveRadiance+=diffuseColor.rgb*chamber*bounce*vec3(1.061,.977,.846);
          `)
       }
    }
    yield
    const atlas=k.tex(1024,1024,(g,w,h)=>{
       g.fillStyle='#102f40';g.fillRect(0,0,w,h)
       g.textAlign='center';g.textBaseline='middle'
       const text=(t,x,y,pt,font='bold',maxW=993,color='#fff9df')=>{
          g.fillStyle=color;g.font=font+' '+pt+'px Arial';g.fillText(t,x,y,maxW)
       }
       g.lineWidth=4;g.strokeStyle='#cdbe89';g.strokeRect(7,8,1010,111)
       text('W O L L M A N   R I N K',512,69,77)
       g.fillStyle='#127aa5';g.fillRect(0,128,512,128)
       text('CityPickle',256,198,94,'italic bold',478)
       g.fillStyle='#2a6157';g.fillRect(512,128,512,128)
       text('C A F É',768,199,82)
       const sets=[['COFFEE','Drip coffee','Cold brew','Americano','Cappuccino','Chai'],
          ['REFRESHMENTS','Lemonade','Spring water','Iced tea','Soda','Fruit'],
          ['SNACKS','Pretzel','Chips','Cookie','Chocolate','Granola'],
          ['SANDWICHES','Grilled cheese','Turkey club','Italian','Roasted pepper','Vegetable wrap']]
       for(let i=0;i<4;i++){
          const x=256*i
          g.fillStyle='#fbf6e8';g.fillRect(x+2,259,252,224)
          g.fillStyle='#2f6d59';g.fillRect(x+8,264,240,48)
          text(sets[i][0],x+128,290,22,'bold',212)
          for(let j=1;j<=5;j++){
             text(sets[i][j],x+128,309+30*j,20,'normal',213,'#36443f')
             g.fillStyle='#ddd4c4';g.fillRect(x+12,322+30*j,232,1.42)
          }
       }
       g.fillStyle='#28665a';g.fillRect(0,488,1024,152)
       text('PADDLE RENTALS',245,564,54,'bold',453)
       text('L O C K E R S',774,565,52,'bold',456)
       g.fillStyle='#f0edd0';g.fillRect(0,640,1024,384)
       const sw=['#d0cb61','#6dba73','#396a60','#e99f42','#108886','#204b68','#99b7af']
       // An original mural in the green and ochre palette of the
       // refurbished lobby. Oversized game lines connect the panels.
       for(let i=0;i<71;i++){
          g.beginPath();g.fillStyle=sw[floor(R()*sw.length)]
          g.arc(R()*1024,735+R()*302,18+94*R(),0,tau);g.fill()
       }
       g.lineWidth=8;g.strokeStyle='#f9f0c9'
       for(let i=0;i<6;i++){
          g.beginPath();g.arc(120+i*154,832+57*sin(i*1.509),95+14*sin(i),0,tau);g.stroke()
       }
    })
    const signs=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide})
    signs.userData.noShadow=true
    return k.shared.rinkHouse={trim,faces,pave,brick,floor:rubber,grass,pane,pearl,signs}
 }
 function houseKit(k,b,lod,m){
    const K=parkKit(k,b,lod,m)
    const {box,group,T,near,far,fine}=K
    function station(t,r,y,fn){
       const [x,z]=polar(t,r)
       group(x-WX,y,z-WZ,-hub(t)-PI*.5,fn)
    }
    function strip(mat,a,b,n,r,y,v,h,tint,swap=false){
       sheets(k,mat,q=>{
          function position(t,r,y){
             const [x,z]=polar(t,r)
             return [x-WX,y,z-WZ]
          }
          const p=(t,l,H)=>[...position(t,l,H),t*2.493,r===v?H:l]
          for(let i=0;i<n;i++){
             const u=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n,L=p(u,r,y),R=p(w,r,y),S=p(w,v,h),D=p(u,v,h)
             if(swap)q(R,L,D,S,tint)
             else q(L,R,S,D,tint)
          }
       })
    }
    const fields=[[0,0,1024,128],[0,128,512,128],[512,128,512,128],
       [0,256,512,232],[512,256,512,232],[0,488,512,152],[512,488,512,152],[0,640,1024,384]]
    function plaque(id,x,y,z,w,h){
       if(!near)return
       const [a,b,W,H]=fields[id]
       const line=(u,v)=>[x+w*(u-.5),y+h*(v-.5),z,(a+2+u*(W-4))/1024,1-(b+H-2-v*(H-4))/1024]
       sheets(k,m.signs,q=>q(line(0,0),line(1,0),line(1,1),line(0,1)))
    }
    function louvre(x,y,z,w,h,n,col){
       for(let i=0;i<n;i++)box(x,y+h*((i+.5)/n-.5),z,w,.47*h/n,.039,col,0,.34)
    }
    return Object.assign(K,{station,strip,plaque,louvre})
 }
 function* roofSkin(k,m,K){
    const {near,far,box,strip,station,plaque,louvre}=K,n=far?15:near?90:30
    const arch=near?m.brick:m.faces
    strip(near?m.pave:m.faces,0,30,n,lip-.187,roofY,rear,roofY,near?0xe0dcd1:0xac9073)
    strip(m.faces,0,30,n,lip-.16,roofY-.283,lip-.16,roofY,0x928b79)
    strip(m.faces,0,30,n,rear,10.093,rear,roofY,0x715946,true)
    strip(arch,0,30,n,back,10.771,back,roofY-.264,near?0xdfc9b7:0x644231)
    if(far){
       strip(m.faces,0,30,n,lip,10.72,lip,roofY-.27,0x596663)
       for(let t of [0,30])station(t,78.493,12.837,()=>box(0,0,0,.143,3.776,11.839,0x764e3b))
       return
    }
    const ramp=(t,q)=>{
       t=t-1.032*q*ease(1.6-abs(t-4.267)*.597)
       const r=rear+4.947*q,[x,z]=polar(t,r)
       const y=overlookShoulder(x,z,r)
       return m.grass===k.shared.bethesdaBanks?[x-WX,y,z-WZ,q*4.947+.087,t*2.812]:[x-WX,y,z-WZ,x,z]
    }
    const lane=(t,q)=>{
       const [x,y,z]=ramp(t,q)
       return [x,y,z,t*2.613,q*4.933]
    }
    yield
    for(let [a,b,isPath] of [[0,3.417],[3.417,5.117,1],[5.117,26.319],[26.319,27.573,1],[27.573,30]]){
       const N=ceil((b-a)*(near?3.3:1.1)),M=near?6:3
       const mat=isPath?(near?m.pave:m.faces):(near?m.grass:m.faces)
       const t=isPath?lane:ramp
       const c=isPath?(near?0xd6cdc1:0x9f9384):(near?0xd8e1cc:0x677343)
       sheets(k,mat,q=>{
          for(let i=0;i<N;i++){
             const d=a+(b-a)*i/N,e=a+(b-a)*(i+1)/N
             for(let j=0;j<M;j++)q(t(d,j/M),t(e,j/M),t(e,(j+1)/M),t(d,(j+1)/M),c)
             const L=t(d,1),R=t(e,1)
             q(R,L,[L[0],L[1]-.355,L[2]],[R[0],R[1]-.355,R[2]],c)
          }
       })
    }
    yield
    strip(near?m.floor:m.faces,0,30,n,lip-.212,floorY,back,floorY,near?0xe8e0d4:0x685d51)
    strip(m.faces,0,30,n,lip-.212,floorY-.119,lip-.212,floorY,0x383735)
    strip(near?m.trim:m.faces,0,30,n,lip-.168,roofY-.265,rear,roofY-.265,0xeeeadd,true)
    strip(m.faces,0,30,n,lip-.207,roofY-.353,lip-.207,roofY-.289,0x40534c)
    for(let t of [0,30]){
       station(t,(back+lip)*.5,floorY,()=>{
          box(0,1.721,0,.198,3.779,back-lip,near?m.brick:0x774935)
       })
       station(t,(rear+back)*.5,floorY,()=>{
          box(0,1.615,0,.198,3.982,rear-back,near?m.brick:0x774935)
       })
       sheets(k,m.faces,q=>{
          for(let i=0;i<10;i++){
             const L=ramp(t,i*.1),R=ramp(t,(i+1)*.1)
             q(L,R,[R[0],10.842,R[2]],[L[0],10.842,L[2]],0x816c5c)
          }
       })
    }
    if(!near){
       strip(m.faces,0,30,n,lip,11.07,lip,14.338,0x375553)
       strip(m.faces,0,30,n,lip-.123,14.312,lip-.123,14.611,0x467365)
       return
    }
    // Doors are real clear openings. Cold-day photos show an awning,
    // continuous glazing, navy trim and an occupied club room behind.
    for(let i=0;i<30;i++){
       if(i%5===0)yield
       const t=i+.5,entry=doors.includes(t),w=lip*2*Math.tan(.5*WA)
       station(t,lip,floorY,()=>{
          const green=0x29493e,ink=0x213738,bone=0xe8e0c7
          box(0,2.881,0,w-.005,.449,.224,green)
          box(0,3.289,-.173,w+.005,.374,.424,0x85553f)
          box(0,2.688,.179,w-.012,.089,.263,0x153e35)
          box(0,3.114,.104,w-.003,.074,.057,0xa6ae98)
          box(0,2.996,.167,w-.004,.162,.047,0x547065)
          box(0,2.887,.187,w-.002,.033,.054,0x22302b)
          box(0,2.562,.026,w-.025,.122,.132,ink)
          box(0,2.409,-.014,w-.032,.185,.025,m.pane)
          for(let d of [-1,1]){
             box(d*(w*.5-.053),1.304,0,.097,2.603,.171,ink)
             box(d*(w*.5-.064),1.322,.093,.043,2.557,.028,bone)
          }
          box(0,2.286,.019,w-.159,.088,.142,ink)
          if(entry){
             const x=w*.5-.119
             box(0,.018,0,w-.14,.026,.347,0x99865c)
             for(let d of [-1,1]){
                box(d*x,1.072,.003,.075,2.128,.193,green)
                box(d*(x-.067),1.044,.041,.048,.613,.066,0xad9160)
             }
             if(i!==20){
                const tag=i>22?2:i>=11&&i<=17?5:i>2&&i<11?6:1
                plaque(tag,0,2.829,.208,1.317,.303)
             }
             return
          }
          box(0,.239,0,w-.071,.476,.127,green)
          box(0,.48,.05,w-.121,.086,.151,0xa39782)
          box(0,1.384,.007,w-.11,1.718,.022,m.pane)
          box(0,1.047,.051,w-.137,.043,.079,ink)
          box(0,1.366,.053,.061,1.794,.129,ink)
          box(0,.076,.055,w-.081,.131,.096,0x283934)
          if(i%4===0)louvre(0,.243,.089,1.349,.241,4,0x192b2b)
       })
    }
    // Navy entrance fascia bridges the main pair of open doors.
    const t=20.5
    station(t,lip-.49,floorY,()=>{
       box(0,3.079,0,8.116,.971,.196,0x123649)
       box(0,3.58,.019,8.188,.045,.245,0x61847c)
       box(0,2.566,.019,8.188,.039,.213,0x997e52)
       plaque(0,0,3.075,.113,8.079,.958)
       for(let s of [-1,1])box(3.783*s,3.131,-.278,.118,.538,.45,0x40433d)
    })
 }
 function* houseInterior(k,m,K){
    if(!K.near)return
    const {T,box,group,beam,station,strip,plaque,pin,put,fine,panel}=K
    const mint=0x78a28f,green=0x356957,evergreen=0x19493e,bone=0xe3e3d8,black=0x1d2c2e,
       navy=0x253e65,steel=0x959a99
    const power=0x345043,R=k.rng(879672)
    const paddle=[[-.114,-.085],[-.1,-.132],[-.057,-.15],[.057,-.15],[.1,-.132],[.114,-.085],
       [.114,.092],[.099,.131],[.048,.156],[.028,.177],[-.028,.177],[-.048,.156],[-.099,.131],[-.114,.092]]
    const inset=paddle.map(([x,y])=>[x*.902,y*.927])
    strip(m.trim,0,30,90,back-.124,floorY,back-.124,floorY+1.343,mint)
    strip(m.trim,0,30,90,back-.123,floorY+1.343,back-.123,roofY-.275,bone)
    strip(m.trim,0,30,90,back-.176,floorY,back-.176,floorY+.148,black)
    const lamp=new T.SphereGeometry(.127,fine?8:6,5)
    for(let i=0;i<30;i++){
       if(i%4===0)yield
       station(i+.5,75.79,floorY,()=>{
          if(!(i%2)){
             box(0,3.305,-.356,5.014,.216,.287,green)
             box(0,3.394,1.771,4.891,.132,.137,bone)
          }
          for(let s of [-1,1]){
             pin(0,3.247,1.367*s,.013,.483,black,0,5)
             pin(0,3.076,1.367*s,.061,.085,steel,0,6)
             put(lamp,0,2.94,1.367*s,m.pearl)
          }
       })
       station(i,75.758,floorY,()=>{
          box(0,3.362,-.011,.168,.217,5.959,bone)
          if(i%2===1){
             pin(0,.128,0,.122,.236,black,0,8)
             pin(0,.744,0,.098,1.089,mint,0,9)
             pin(0,2.212,0,.096,1.904,bone,0,9)
             box(0,3.173,0,.372,.217,.449,green)
          }
       })
    }
    // Navy steel lockers with stamped slots, handles, kick plates and
    // alternating glazed identification plates at the end of each bay.
    for(let i=0;i<9;i++){
       yield
       station(1.842+.992*i,78.563,floorY,()=>{
          box(0,1.064,0,2.477,2.087,.483,black)
          box(0,.156,.19,2.464,.263,.092,navy)
          box(0,2.121,.022,2.468,.041,.521,steel)
          for(let j=0;j<6;j++)for(let s=0;s<3;s++){
             const x=(j-2.5)*.407,y=.548+s*.616
             const c=[0x354c70,0x263c5f,0x314365,0x35466a][floor(R()*4)]
             box(x,y,.265,.396,.607,.048,c)
             for(let h=0;h<(fine?3:1);h++)box(x-.023,y+.172+h*.024,.293,.201,.008,.012,0x182737)
             box(x-.132,y+.005,.297,.065,.133,.021,steel)
             box(x-.135,y+.006,.334,.031,.071,.059,black)
             if(fine)box(x+.079,y+.017,.302,.092,.061,.014,0xdfdfce)
          }
          if(i===2||i===6){
             box(0,2.483,.172,1.852,.486,.106,green)
             plaque(6,0,2.483,.239,1.799,.436)
          }
       })
    }
    for(let side=0;side<2;side++){
       const [a,b]=barRows[side],n=5,dt=(b-a)/n
       for(let i=0;i<n;i++){
          yield
          const t=a+(i+.5)*dt,w=76.516*WA*dt
          station(t,76.765,floorY,()=>{
             box(0,.505,.024,w-.005,.993,.875,side?green:mint)
             box(0,.066,.467,w-.04,.116,.039,black)
             box(0,1.046,.037,w+.005,.116,.976,side?0xd4d9cc:0x45352c)
             box(0,1.074,.544,w-.011,.065,.079,side?steel:power)
             box(0,.957,.472,w-.006,.038,.036,0xc1844f)
             box(0,.261,.468,w-.067,.024,.028,0x487b69)
             box(0,.883,.473,w-.091,.021,.037,0x508878)
             for(let h of [-1,1])box((w*.5-.064)*h,.549,.471,.027,.864,.027,0xb28955)
             if(i===1||i===4){
                const board=side?[3,4][+(i===4)]:5
                box(0,2.454,-.179,w*.913,.951,.189,black)
                plaque(board,0,2.454,-.069,w*.902,.903)
                for(let h of [-1,1])box(.746*h,3.138,-.194,.057,.469,.069,black)
             }
             if(i===0||i===3){
                box(.36,1.148,.048,.371,.088,.292,black)
                box(.36,1.281,.099,.064,.237,.074,steel)
                box(.36,1.434,.138,.427,.289,.068,black,0,-.198)
                box(.36,1.447,.182,.363,.216,.013,0x3c6b67,0,-.198)
                box(-.394,1.194,.19,.31,.162,.23,0x9aa2a3)
                box(.36,1.145,.268,.242,.041,.133,0x333836,0,.128)
                box(.36,1.151,.343,.117,.013,.033,0x4f9774)
                box(.36,1.119,.311,.27,.016,.186,0x777d7b)
                box(-.394,1.267,.293,.157,.033,.039,0x222d2c)
                box(-.394,1.288,.296,.126,.043,.011,0xfbf5dd,0,-.196)
                if(fine){
                   for(let b of [-1,1])box(.36+b*.133,1.466,.187,.047,.071,.015,0x7bb5ab,0,-.219)
                   box(.358,1.396,.191,.296,.032,.022,0x8caf9b,0,-.213)
                   beam([.381,1.117,-.171],[.291,1.277,.068],.023,.022,black)
                }
                if(side){
                   pin(-.785,1.261,.124,.091,.307,0xe1d6bd,0,8,.113)
                   for(let n=0;n<3;n++)pin(-.785,1.396-.031*n,.124,.115,.011,bone,0,8)
                }
             }
             if(!side){
                box(0,1.256,-1.854,w*1.014,1.513,.11,0x213b38)
                for(let j=0;j<7;j++){
                   const x=(j-3)*.32
                   const c=[mint,navy,0xe29944,0x427c83,0x275a44][floor(R()*5)]
                   box(x,1.598,-1.678,.044,.219,.047,black)
                   box(x,1.721,-1.689,.083,.041,.082,steel)
                   box(x,1.667,-1.662,.051,.029,.057,c)
                   box(x,1.525,-1.669,.053,.019,.059,bone)
                   panel(paddle,null,x,1.347,-1.697,.028,black)
                   panel(inset,null,x,1.347,-1.664,0,c)
                   group(x,1.347,-1.657,0,()=>{
                      const q=(a,b)=>[a,b,0]
                      sheets(k,m.faces,F=>{
                         F(q(-.082,-.024),q(.079,.049),q(.079,.073),q(-.082,.001),0xe2dfbc)
                         F(q(-.087,-.047),q(.083,.033),q(.083,.042),q(-.087,-.037),0x1e353c)
                      })
                   })
                }
                return
             }
             box(0,.59,-1.631,w*1.014,1.18,.479,0x62806e)
             box(0,1.176,-1.643,w*1.016,.092,.662,steel)
             if(i===1||i===2){
                const lateral=i===1?.657:0
                box(lateral,1.836,-1.435,.957,1.206,.493,0x1c3331)
                box(lateral,1.866,-1.169,.873,1.048,.058,0x9da4a1)
                for(let n=0;n<3;n++){
                   const x=lateral+(n-1)*.284
                   box(x,2.068,-1.065,.21,.373,.186,black)
                   box(x,2.139,-.947,.116,.123,.012,[0x84242d,0x2c6571,0x769166][n])
                   box(x,1.964,-.947,.171,.038,.018,0xb0b1a7)
                   pin(x,1.911,-1.044,.039,.124,steel,0,7)
                   pin(x,1.797,-1.033,.024,.111,0x3b4246,0,7)
                   beam([x,1.897,-1.017],[x,1.77,-.971],.027,.028,black)
                   if(n===0)pin(x,1.481,-.989,.067,.219,0xd3ba96,0,7,.082)
                }
                box(lateral,1.312,-1.119,.901,.062,.39,black)
             }else{
                box(.43,1.471,-1.505,.862,.481,.477,0x282c2a)
                box(.43,1.454,-1.25,.709,.292,.052,0x969b9a)
                for(let h=0;h<5;h++)pin(-.196-h*.146,1.331,-1.362,.052,.223,0xd0ba9b,0,6,.066)
             }
          })
       }
    }
    yield
    station(21.047,78.443,floorY,()=>{
       box(0,1.186,0,1.875,2.25,.71,black)
       box(0,2.221,.364,1.793,.108,.079,power)
       for(let i=0;i<4;i++){
          const y=.33+i*.43
          box(0,y-.047,.041,1.765,.071,.612,steel)
          for(let j=0;j<(fine?11:8);j++){
             const x=(j-(fine?5:3.5))*(fine?.148:.201)
             const col=[0x9ba7bf,0x954230,0x847a3d,0x27577f][i]
             pin(x,y+.143,.423,.052,.267,col,0,6)
             pin(x,y+.293,.423,.023,.05,bone,0,6)
          }
       }
       for(let i of [-1,1]){
          box(i*.44,1.164,.505,.852,1.876,.032,m.pane)
          box(i*.066,1.175,.549,.041,.723,.063,steel)
       }
    })
    for(let [t,r] of cafeTables){
       station(t,r,floorY,()=>{
          box(0,.746,0,1.182,.051,.891,0x343536)
          for(let i of [-1,1]){
             for(let j of [-1,1]){
                box(.479*i,.358,.337*j,.041,.723,.041,steel)
                box(.962*i,.447,.18*j,.033,.913,.037,steel)
                box(.683*i,.218,.18*j,.035,.439,.038,steel)
             }
             box(.817*i,.452,0,.391,.042,.454,steel)
             for(let j=-2;j<=2;j++)box(.96*i,.697,.084*j,.039,.417,.043,steel)
             box(.961*i,.929,0,.051,.048,.472,steel)
          }
       })
    }
    // Geometric lobby mural in three curved sections.
    for(let i=0;i<3;i++){
       station(27.437+i,78.678,floorY,()=>{
          box(0,1.449,0,2.486,2.508,.096,0x21352f)
          const p=(x,y)=>[2.455*(x-.5),.246+2.397*y,.057,
             (i+x)/3*.992+.004,.372*y+.002]
          sheets(k,m.signs,q=>q(p(0,0),p(1,0),p(1,1),p(0,1)))
       })
    }
 }
 function* deckSeats(k,m,K){
    const {T,box,beam,pin,put,strip,near,far,station}=K
    if(far)return
    const iron=0x243633,pine=0x365748,slat=0x426456
    const railR=lip+.041
    for(let i=0;i<30;i++){
       if(i%6===0)yield
       const w=2*railR*Math.tan(.5*WA)
       station(i+.5,railR,roofY,()=>{
          box(0,.119,0,w-.003,.217,.304,0x807e72)
          box(0,1.188,0,w-.002,.067,.078,iron)
          if(!near)return
          box(0,.351,0,w-.003,.042,.051,iron)
          box(0,1.067,0,w-.003,.033,.052,iron)
          for(let j=1;j<17;j++)box(w*(j/17-.5),.703,0,.017,.917,.021,iron)
       })
       station(i,railR+.011,roofY,()=>{
          box(0,.645,0,.067,1.177,.074,iron)
          if(!near)return
          box(0,.259,0,.129,.117,.131,iron)
          box(0,1.201,0,.116,.068,.112,0x495e57)
       })
    }
    for(let end of [0,30]){
       station(end,(rear+lip)*.5,roofY,()=>{
          box(0,.11,0,.226,.21,rear-lip,0x777665)
          box(0,1.188,0,.076,.059,rear-lip,iron)
          if(near)box(0,.341,0,.071,.032,rear-lip,iron)
          for(let j=0;j<=8;j++){
             box(0,.616,(rear-lip)*(j/8-.5),.059,1.147,.062,iron)
             if(near&&j<8)for(let i=1;i<10;i++)box(0,.69,(rear-lip)*((j+i*.1)/8-.5),.028,.961,.018,iron)
          }
       })
    }
    // The seat starts and aisle cuts are shared with pedestrian actors.
    for(let [a,b] of bleachers){
       yield
       for(let j=0;j<(near?4:3);j++){
          const r=68.201+.783*j,y=floorY-.017+.193*j
          const d=(b-a)/4
          for(let i=0;i<4;i++){
             const t=a+d*(i+.5),w=r*d*WA
             station(t,r,y,()=>{
                box(0,.396,0,w-.021,.082,.396,0x9b7355)
                if(!near)return
                for(let s of [-1,1]){
                   box(0,.443,s*.111,w-.014,.031,.211,s>0?0xb38758:0xae7b53)
                   box(w*.364*s,.133-.092*j,0,.047,.493+.194*j,.47,iron)
                }
                box(0,.299,.143,w-.029,.062,.059,pine)
                box(0,-.065,.241,w-.019,.088,.296,0x676760)
                if(j===3){
                   box(0,.67,-.277,w-.013,.157,.062,0x724d3c)
                   box(0,.848,-.277,w-.013,.157,.062,0x8c5f40)
                   for(let s of [-1,1])box(w*.369*s,.527,-.312,.048,.796,.052,iron)
                }
             })
          }
       }
    }
    yield
    for(let [j,t] of upperSeats.entries()){
       station(t,73.862,roofY,()=>{
          if(!near){
             box(0,.438,0,2.18,.084,.505,slat)
             box(0,.728,-.274,2.181,.292,.074,pine)
             return
          }
          for(let i=0;i<6;i++)box(0,.452,-.211+.086*i,2.159,.043,.078,i%3?slat:pine)
          for(let i=0;i<5;i++)box(0,.58+i*.086,-.244-.019*i,2.157,.077,.047,i%2?pine:slat,0,-.205)
          for(let s of [-1,1]){
             box(s*.829,.382,.004,.079,.096,.562,iron)
             box(s*.829,.652,-.293,.072,.618,.068,iron,0,-.194)
             for(let u of [-1,1])box(s*.829,.181,.213*u,.083,.399,.076,iron,0,-u*.227)
             box(s*.829,.663,.023,.058,.069,.487,pine)
             beam([s*.829,.662,.236],[s*.829,.403,.238],.049,.051,iron)
             box(s*.829,.041,0,.118,.061,.652,iron)
          }
       })
       if(j%4===0)yield
    }
    if(!near)return
    for(let t of [3.101,9.213,18.713,25.898]){
       station(t,83.976,roofY,()=>{
          pin(0,.443,0,.309,.822,0x1d3130,0,12,.33)
          for(let i=0;i<17;i++){
             const a=i*tau/17
             box(.329*cos(a),.445,.329*sin(a),.071,.727,.019,pine,PI*.5-a)
          }
          pin(0,.847,0,.354,.068,iron,0,16)
          pin(0,.881,0,.231,.02,0x121919,0,16)
       })
    }
    for(let [t,r] of upperPosts){
       station(t,r,roofY,()=>{
          pin(0,.313,0,.169,.639,iron,0,8,.109)
          pin(0,1.647,0,.079,2.486,0x252b27,0,8,.061)
          pin(0,2.844,0,.084,.183,iron,0,6,.221)
          pin(0,3.173,0,.208,.517,0xc6c8bb,0,6,.288)
          pin(0,3.527,0,.351,.217,iron,0,6,.071)
          pin(0,3.707,0,.072,.152,0x364138,0,7,.018)
          for(let i=0;i<6;i++){
             const a=tau*i/6,x=sin(a),z=cos(a)
             beam([.207*x,2.943,.207*z],[.295*x,3.449,.295*z],.024,.024,iron)
          }
       })
    }
 }
 function* viewKiosk(k,m,K){
    const {T,box,station,pin,near,far,plaque,louvre}=K
    const pale=0xe3dcc5,metal=0x495851,olive=0x586f51,pine=0x346850,black=0x24372e
    station(27.898,77.72,roofY,()=>{
       box(0,1.309,0,7.074,2.602,4.163,olive)
       box(0,2.712,0,7.604,.204,4.858,0x384440)
       if(!near)return
       for(let i=0;i<13;i++){
          box(0,.132+.19*i,2.094,7.119,.029,.043,0x425a3e)
          for(let s of [-1,1])box(3.549*s,.132+.19*i,0,.051,.029,4.073,0x50634b)
       }
       box(0,1.631,2.11,5.828,1.427,.11,black)
       louvre(0,1.658,2.196,5.643,1.217,17,0xb9b9af)
       for(let i of [-1,0,1])box(2.888*i,1.653,2.238,.064,1.489,.091,pale)
       box(0,1.002,2.229,5.913,.088,.413,0xb5b5a6)
       box(0,2.331,2.298,6.017,.21,.276,black)
       box(0,2.713,2.437,4.414,.637,.114,pine)
       plaque(2,0,2.718,2.511,3.112,.579)
       for(let s of [-1,1])box(3.516*s,1.271,2.085,.156,2.572,.13,metal)
       box(-3.573,1.149,0,.084,2.256,1.239,black)
       box(-3.622,1.14,0,.039,2.115,1.12,pine)
       box(-3.665,1.136,.417,.043,.432,.052,0xb4bebc)
    })
    if(far)return
    for(let [i,[t,r]] of patio.entries()){
       yield
       station(t,r,roofY,()=>{
          pin(0,1.301,0,.029,2.576,black,0,6)
          pin(0,.759,0,.531,.053,pale,0,10)
          pin(0,.381,0,.118,.716,metal,0,8,.068)
          sheets(k,m.faces,q=>{
             const n=near?16:8
             for(let j=0;j<n;j++){
                const p=(k,y)=>[1.476*cos(tau*k/n),y,1.476*sin(tau*k/n)]
                const c=near?(j%2?0xf0e8d4:0x255547):0xb2bda4
                q([0,2.649,0],p(j+1,2.209),p(j,2.209),null,c)
                if(near)q(p(j,2.209),p(j+1,2.209),p(j+1,2.105),p(j,2.105),c)
             }
          })
          if(!near)return
          pin(0,2.677,0,.065,.061,metal,0,7)
          for(let s of [-1,1]){
             box(s*.961,.464,0,.463,.057,.53,pine)
             for(let j=0;j<4;j++)box(s*1.183,.614+j*.097,0,.045,.081,.549,olive)
             for(let u of [-1,1]){
                box(s*.774,.229,u*.216,.047,.461,.052,metal)
                box(s*1.177,.47,u*.216,.057,.924,.051,metal)
             }
          }
          if(i%2===0){
             pin(.296,.883,.048,.052,.188,0xb48861,0,8,.064)
             pin(.296,.983,.048,.069,.019,pale,0,8)
          }
       })
    }
 }
 const VX=-296.273,VZ=-403.574,VC=cos(.321),VS=sin(.321)
 function ventArea(x,z){
    if(!inside(x,z,-306,-287,-410,-398))return false
    return abs((x-VX)*VC-(z-VZ)*VS)<8.257&&abs((z-VZ)*VC+(x-VX)*VS)<1.283
 }
 function* ventilation(k,m,K){
    if(!K.near)return
    // Short blades follow the terrain rather than slicing the turf.
    const q=(x,z,h)=>[VX+VC*x+VS*z,h,VZ+VC*z-VS*x]
    function plate(a,b,c,d,y,tint){
       const p=(u,v)=>{
          const [x,,z]=q(u,v,y)
          return [x-WX,grade(x,z)+y,z-WZ]
       }
       sheets(k,m.faces,F=>F(p(a,b),p(a,d),p(c,d),p(c,b),tint))
    }
    for(let j=0;j<7;j++){
       yield
       const x=(j-3)*2.344
       plate(x-1.169,-1.274,x+1.169,1.274,-.122,0xa59884)
       plate(x-1.003,-.984,x+1.003,.984,-.113,0x333839)
       for(let i=-7;i<=7;i++)plate(x-.946,i*.119-.033,x+.946,i*.119+.032,-.083,0x68706a)
       for(let i of [-1,1])plate(x+i*.491-.021,-.939,x+i*.491+.022,.939,-.057,0x909184)
    }
 }
 function* clubHouse(k,b,lod){
    const {T}=k
    const m=lod===0?yield* housePaint(k):(k.shared.clubSilhouette||={
       faces:new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),
       trim:new T.MeshLambertMaterial({vertexColors:true})})
    const K=houseKit(k,b,lod,m)
    for(let build of [roofSkin,houseInterior,deckSeats,viewKiosk,ventilation]){
       yield
       yield* build(k,m,K)
    }
 }
 function buildClub(k,b,lod=0){
    const it=clubHouse(k,b,lod)
    function pavilion(){
       const until=performance.now()+1.142
       do{
          if(it.next().done)return
       }while(!k.phases||performance.now()<until)
       k.phases(pavilion)
    }
    k.group(b.x,0,b.z,b.ry,pavilion)
 }

 // Chess & Checkers House and the Kinderberg. The City footprint
 // supplies the pavilion station. The timber rings, switchback and
 // individual games have their own geometry and circulation.
 const kinderberg=(()=>{
   const X0=-353.94,Z0=-459.31,arc=.3422,half=Math.tan(PI/8)
   const off=23.395,rim=16.414,inner=8.788,house=5.633,pitch=.064,boardY=24.163
   const basis=Array.from({length:8},(_,i)=>{
      const a=arc+i*PI*.25
      return {a,s:sin(a),c:cos(a),yaw:PI*.5-a}
   })
   // u points outwards, v runs along each face towards its right-hand
   // rail when approaching from the lawn. +u corresponds to local +Z.
   const project=(u,v,i=0)=>{
      const {s,c}=basis[i]
      return [u*c+v*s,u*s-v*c]
   }
   const axis=(x,z,i=0)=>{
      const {s,c}=basis[i]
      return [x*c+z*s,x*s-z*c]
   }
   const orient=(x,z)=>(Math.round((atan2(z,x)-arc)*4/PI)+8)%8
   const raw=(x,z)=>grade(x+X0,z+Z0)
   const uvHeight=(u,v)=>raw(...project(u,v))
   const fallback=(u,v)=>uvHeight(u,v)-.173
   const foot=20.012,head=19.171,toe=25.696,tread=(toe-head)/21,riser=(off-foot)/21
   const rWest=34.316,first=3.552,last=25.438,span=last-first,cross=27.766
   const nearLow=21.517,farLow=23.761,nearHigh=16.928,farHigh=19.172
   const turning=(off+foot)*.5
   const split=v=>clamp((v-first-clamp(v-13.713,0,1.561))/(span-1.561))
   const highRamp=v=>off-(off-turning)*split(v)
   const lowRamp=v=>foot+(turning-foot)*split(v)
   function westGrade(u,v){
      const k=clamp((-u-rim)/(rWest-rim)),t=k*.654+.346*ease(k)
      return off+(uvHeight(u,v)+.037-off)*t
   }
   function eastGrade(u,v){
      const k=clamp((u-26.822)/6.673)
      return foot+(uvHeight(u,v)+.042-foot)*(.847*k+.153*ease(k))
   }
   function entryHeight(u,v){
      if(u<0){
         if(u>=-rWest&&u<=-rim&&v>=-2.139&&v<=1.559)return westGrade(u,v)
         return null
      }
      if(u<rim||u>33.495||v< -1.618||v>cross)return null
      if(v>=last&&u>=nearHigh&&u<=farLow)return turning
      if(v>=first&&v<=last){
         if(u>=nearHigh&&u<=farHigh)return highRamp(v)
         if(u>=nearLow&&u<=farLow)return lowRamp(v)
         return null
      }
      if(u<=head&&v<=first)return off
      if(u>=nearLow&&u<=26.887&&v>=1.408&&v<=first)return foot
      if(v<=1.408){
         if(u>=toe)return eastGrade(u,v)
         if(u>head)return off-clamp(ceil((u-head)/tread),0,21)*riser
      }
      return null
   }
   const obstacles=[]
   function fixture(i,u,v,w,d){
      const [x,z]=project(u,v,i),{s,c}=basis[i]
      obstacles.push([x,z,w*.5,d*.5,s,c])
   }
   const benches=[],games=[],seats=[]
   // Six shaded sides, four game tables apiece. The two open sides
   // align to the original west climb and the east stair and ramp.
   for(let i of [1,5,2,3,6,7])for(let [u,v] of [[10.434,1.836],[14.253,-1.861],[10.434,-1.836],[14.253,1.861]]){
      const [x,z]=project(u,v,i),{yaw}=basis[i],id=games.length
      const wheelchair=(i===2||i===6)&&v>0&&u>12
      games.push({i,u,v,x,z,yaw,id})
      fixture(i,u,v,1.133,1.096)
      for(let s of [-1,1]){
         if(wheelchair&&s===-1)continue
         benches.push([i,u+s*.851,v,s])
         fixture(i,u+s*.851,v,1.318,.387)
      }
   }
   for(let j of [0,4,6,9,14,16,20,23]){
      const {i,u,v,yaw}=games[j]
      for(let s of [-1,1]){
         const [x,z]=project(u+s*.851,v,i)
         seats.push([x,z,off,yaw+(s>0?PI:0),.465])
      }
   }
   // Octagonal masonry and open double doors.
   const entries=[0,4]
   for(let i=0;i<8;i++){
      const w=2*house*half
      if(entries.includes(i))for(let s of [-1,1]){
         fixture(i,house-.145,s*(w*.25+.489),w*.5-.979,.431)
         fixture(i,house-.593,s*.971,.091,.961)
      }
      else fixture(i,house-.146,0,w,.38)
   }
   fixture(2,3.061,0,4.731,.809)
   for(let i of [1,3,5,6,7])fixture(i,5.047,0,3.156,.489)
   const uprights=[]
   // Interlock the corner trunks, then branch to the radial roof bars.
   for(let i=0;i<8;i++){
      const gate=i===0||i===4
      for(let r of [inner,rim-.197]){
         const marks=gate?[-1,-.643,.643]:[-1,-.531,0,.531]
         for(let t of marks){
            const v=t*half*r
            uprights.push([i,r,v])
            fixture(i,r,v,.328,.329)
         }
      }
   }
   const rests=[[0,-6.117,-2.262],[0,4.132,6.088],[4,-6.076,-2.219],[4,2.731,6.122]]
   for(let [i,a,b] of rests)fixture(i,15.857,(a+b)*.5,b-a,.492)
   // Match the restored 2023 circulation. Four of the original
   // canopy trunks remain within open bays under the trellis.
   const relocated=[[-347.7,-456.8],[-348.2,-450.4],[-334,-463.5],[-329.5,-459.7],
      [-326.8,-469],[-324.4,-476.6]]
   function maskTree(X,Z){
      if(X< -918||X> -831||Z< -5604||Z> -5518)return false
      const [x,z]=local(X,Z)
      return relocated.some(([a,b])=>abs(x-a)<.428&&abs(z-b)<.428)
   }
   function maskFurniture(X,Z){
      if(X< -918||X> -831||Z< -5604||Z> -5518)return false
      const [x,z]=local(X,Z),[u,v]=axis(x-X0,z-Z0)
      return hypot(u,v)<23.8||u>=15&&u<27&&v>=-2&&v<=28.4||u< -16&&u>-34.44&&abs(v)<2.2
   }
   const segments=[]
   function barrier(a,b,c,d,r=.059){
      segments.push([a,b,c,d,r])
   }
   // Breaks in the side rails are real landing openings.
   barrier(nearHigh,first,nearHigh,cross)
   barrier(farLow,first,farLow,cross)
   barrier(farHigh,first,farHigh,last)
   barrier(nearLow,first,nearLow,last)
   barrier(farHigh,last,nearLow,last)
   barrier(nearHigh,cross,farLow,cross)
   barrier(nearLow,first,nearLow,1.408)
   barrier(farLow,first,26.887,first)
   barrier(26.887,first,26.887,1.408)
   barrier(rim,first,nearHigh,first)
   barrier(rim,-1.618,toe,-1.618)
   barrier(head,1.408,toe,1.408)
   barrier(head,1.408,head,first)
   barrier(-rim,-2.139,-31.86,-2.139)
   barrier(-rim,1.559,-31.86,1.559)
   function block(x,z){
      if(x< -36||x>39||z< -30||z>27)return false
      const i=orient(x,z),[r,t]=axis(x,z,i)
      if(r<17.128){
         if(abs(r-rim+.196)<.125&&(i!==0&&i!==4||
            i===0&&(t< -1.615||t>first)||i===4&&(t< -1.559||t>2.14)))return true
         if(abs(r-inner)<.115&&i!==0&&i!==4)return true
         for(let j=0;j<obstacles.length;j++){
            const [X,Z,w,d,s,c]=obstacles[j],u=x-X,v=z-Z
            if(abs(u*s-v*c)<w&&abs(u*c+v*s)<d)return true
         }
      }
      const [u,v]=axis(x,z)
      if(abs(u)<16)return false
      for(let j=0;j<segments.length;j++){
         const [a,b,c,d,r]=segments[j]
         if(abs(u-clamp(u,min(a,c),max(a,c)))<r&&abs(v-clamp(v,min(b,d),max(b,d)))<r)return true
      }
      return false
   }

   // Class 2 medians on 4 m cells around the Kinderberg in dm NAVD88.
   // Sparse edge cells below the apron are interpolated.
   const medians=new Int16Array([
      178,175,179,177,180,183,186,191,206,206,208,208,205,205,205,
      201,194,186,188,194,194,198,205,215,213,214,213,207,206,193,
      211,199,199,199,200,214,214,225,227,227,230,213,207,206,193,
      213,212,209,214,219,223,233,233,233,232,231,219,209,207,205,
      213,216,223,226,232,233,233,233,233,233,233,222,210,207,206,
      212,218,224,231,233,233,233,234,234,233,233,233,217,209,204,
      216,220,229,233,233,233,234,234,234,234,233,233,220,213,202,
      218,223,229,233,233,234,234,234,234,233,233,233,220,210,202,
      216,222,226,232,233,233,234,234,234,233,233,233,214,207,200,
      210,217,222,225,233,233,233,234,233,233,233,232,215,205,193,
      206,211,217,221,232,233,233,233,233,233,233,217,208,200,191,
      201,203,206,208,207,232,232,233,233,232,211,209,197,194,189,
      195,195,201,203,199,230,231,230,218,206,198,191,196,193,183,
      190,190,190,190,193,186,229,228,215,195,190,189,186,193,193,
      185,182,183,184,185,182,210,223,211,188,185,182,193,193,193
   ])
   function altitude(x,z){
      const u=clamp((x+382+X0)*.25,0,13.99999),v=clamp((z+487+Z0)*.25,0,13.99999)
      const i=floor(u),j=floor(v),n=i+j*15,a=u-i,b=v-j,H=medians
      return .1*((H[n]*(1-a)+H[n+1]*a)*(1-b)+(H[n+15]*(1-a)+H[n+16]*a)*b)
   }
   function profile(u,v){
      const [x,z]=project(u,v),Y=raw(x,z)
      const r=max(abs(u),abs(v),.70710678119*(abs(u)+abs(v)))
      const exposure=ease((v+21)/-4)+.745*ease((u-12)/5)
      const high=altitude(x,z)
      const gain=ease((26.827-r)/6.079)
      const shell=ease((r-15.62)/5.017)
      const ledge=.17*sin(x*.924+z*.353)+.123*cos(x*1.327-z*.976)+.057*sin(x*2.361-z*2.285)
      const worn=ease((r-16.718)/1.572)*ease((23.623-r)/2.636)
      let schist=clamp(.716+.486*exposure-.428*cos(.343*x-.218*z))*worn
      let y=off-.127+(max(high-.024,Y-.043)-off+.127)*shell
      y+=ledge*schist
      let amount=gain
      // The covered ramp occupies a former part of the east slope.
      if(u>10&&v>-.644){
         const m=ease((u-10)/6.823)*ease((28.831-u)/5.323)*ease((v+.644)/3.977)*ease((30.947-v)/3.74)
         const join=ease((u-farHigh)/(nearLow-farHigh))
         const h=highRamp(v)*(1-join)+lowRamp(v)*join
         const soil=max(Y-.046,h-.578-.05*cos(x*2.213))
         y+=(soil-y)*m
         amount=max(amount,m)
         schist*=1-m
      }
      const road=u>0?ease((u-15.44)/1.393)*ease((4.462-abs(v))/2.414):
         ease((-u-15.105)/1.488)*ease((4.266-abs(v+.297))/2.141)
      if(road>0){
         const h=u<0?westGrade(u,v):u>toe?eastGrade(u,v):off-(off-foot)*clamp((u-head)/(toe-head))
         y+=(max(Y-.063,h-.617)-y)*road
         schist*=1-.8*road
      }
      const way=entryHeight(u,v)
      if(way!==null)y=min(y,way-.203)
      if(amount<.002)return [Y-.44,0,false]
      y=Y-.3+(max(y,Y-.054)-Y+.3)*amount
      return [y,schist,true]
   }
   // The walking envelope is interpolated on the identical diagonal
   // as the material grid. Protect the trunk collars on the bluff.
   const cell=.789
   function surface(u,v){
      const a=max(abs(u),abs(v),.70710678119*(abs(u)+abs(v)))
      if(a<=rim)return off
      const path=entryHeight(u,v)
      if(path!==null)return path
      if(a>38.11||u< -26.8||u>28.83||v< -26.81||v>30.937)return null
      const i=floor(u/cell),j=floor(v/cell),x=i*cell,z=j*cell,t=u/cell-i,w=v/cell-j
      const h=(x,z)=>profile(x,z)[0]
      const y=(1-max(t,w))*h(x,z)+abs(t-w)*(w>t?h(x,z+cell):h(x+cell,z))+min(t,w)*h(x+cell,z+cell)
      return y>fallback(u,v)?y:null
   }
   function walk(x,z){
      if(x< -36||x>39||z< -32||z>30)return null
      const [u,v]=axis(x,z)
      return surface(u,v)
   }
   function groundDelta(X,Z){
      const [x,z]=local(X,Z)
      const extra=walk(x-X0,z-Z0)
      return extra===null?0:max(0,extra-grade(x,z)+.173)
   }
   function* rockGarden(k,lod){
      const {T}=k
      const near=lod===0,far=lod===2,step=near?cell:far?4*cell:2*cell
      const rock=far?(k.shared.wollmanMass||=new T.MeshLambertMaterial({color:0x70716a})):yield* schistMaterial(k)
      const P=[],D=[],U=[],I=[]
      const a=ceil(30/step),b=ceil(32/step),len=2*a+1
      for(let j=-b;j<=b;j++){
         if(j%5===0)yield
         for(let i=-a;i<=a;i++){
           const [x,z]=project(i*step,j*step),[y,stone]=profile(i*step,j*step),id=P.length/3
           const r=max(abs(i),abs(j),.70710678119*(abs(i)+abs(j)))*step
           P.push(x,y,z)
           U.push(x,z)
           D.push(0,stone,.026)
           if(i===-a||j===-b||r<rim-step*1.51||r>28.016+step&&!(i>0&&j>0))continue
           // u,v is left-handed.
           I.push(id-len-1,id-len,id,id-len-1,id,id-1)
         }
      }
      yield
      const g=new T.BufferGeometry()
      for(let [n,d,c] of [['position',P,3],['uv',U,2],['color',D,3]])g.setAttribute(n,new T.Float32BufferAttribute(d,c))
      g.setIndex(I);g.computeVertexNormals()
      yield
      k.add(g,rock)
   }

   // The clocks run with the city. The arm and each chessman follow the
   // same transfer, including a short settle with the fingers still closed.
   const lines=[
      'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 b2b4 c5b6 a2a4 a7a6 b1a3 h7h6 h2h3 d8e7 d1b3 c8e6',
      'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 h7h6 g5h4 b7b6 g1f3 c8b7 a1c1 b8d7 f1d3 c7c6 d1c2 d8c7'
   ]
   const opening=[],tokens=[]
   for(let side=0;side<2;side++)for(let rank=0;rank<2;rank++)for(let j=0;j<8;j++){
      const p=side*16+rank*8+j
      opening[p]=(side?7-rank:rank)*8+j
      tokens[p]=rank?'P':'RNBQKBNR'[j]
   }
   const square=(s,i)=>s.charCodeAt(i)-97+(+s[i+1]-1)*8
   const plays=lines.map((notation,i)=>{
      const game=games[4*i],poses=[opening],rows=[]
      for(let move of notation.split(' ')){
         const prev=poses[poses.length-1],next=prev.slice()
         const a=square(move,0),b=square(move,2),piece=next.indexOf(a)
         next[piece]=b
         rows.push({a,b,piece})
         poses.push(next)
      }
      // Reset the boards by hand during the intermission.
      for(let j=rows.length-1;j>=0;j--){
         let {a,b,piece}=rows[j]
         if(poses[j][piece]===opening[piece]){
            const prev=poses[poses.length-1],next=prev.slice()
            const last=next[piece]
            if(last===a)continue
            next[piece]=a
            rows.push({a:last,b:a,piece})
            poses.push(next)
         }
      }
      const reset=rows.length-20,span=(i?3.371:3.017),duration=span*20+6.038+reset*2.259+3.714
      return {game,poses,rows,duration,span,slot:i,stagger:i?12.347:1.131}
   })
   function state(t,p){
      const {rows,stagger,span,duration}=p
      let time=(t+stagger)%duration,period=span,step=0
      if(time>=20*span){
         time-=20*span+6.038
         period=2.259
         step=20
      }
      const j=step+floor(max(0,time)/period),row=rows[j]
      if(!row)return {j:rows.length,hand:0}
      const f=time-(j-step)*period
      const amount=ease((f-.641)/.842)
      const hand=ease(f/.562)*(1-ease((f-1.543)/.584))
      return {j,hand,piece:row.piece,amount,lift:.117*sin(PI*amount)}
   }
   function position(p,r,n){
      const {game,rows,poses}=p
      const a=poses[r.j][n],b=n===r.piece?rows[r.j].b:a,t=n===r.piece?r.amount:0
      const file=(a%8)*(1-t)+(b%8)*t,rank=(a>>3)*(1-t)+(b>>3)*t
      const [x,z]=project(game.u+pitch*(rank-3.5),game.v+pitch*(3.5-file),game.i)
      return [x,z,boardY+.001+(n===r.piece?r.lift:0)]
   }
   const grip={P:.043,N:.051,B:.058,R:.046,Q:.072,K:.074}
   function reach(time,j){
      if(j<0||j>3)return null
      const p=plays[j>>1],r=state(time,p)
      if(!r.hand||r.piece>>4!==(j&1))return null
      const [x,z,y]=position(p,r,r.piece)
      return [x,z,y+grip[tokens[r.piece]],r.hand]
   }

   function* surfaceKit(k,lod){
      const {T}=k
      const trim=k.shared.kinderTrim||=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
      if(lod)return {trim}
      if(k.shared.kinderSkin)return k.shared.kinderSkin
      const rand=k.rng(31885)
      const map=(w,h,draw,u,v,bump=0,roughness=.82)=>{
         const texture=k.tex(w,h,draw)
         texture.wrapS=texture.wrapT=T.RepeatWrapping
         texture.repeat.set(u,v)
         const mat=new T.MeshStandardMaterial({vertexColors:true,map:texture,roughness,side:T.DoubleSide})
         if(!k.eco&&bump>0){mat.bumpMap=texture;mat.bumpScale=bump}
         return mat
      }
      const rgb=(r,g,b)=>'rgb('+floor(r)+','+floor(g)+','+floor(b)+')'
      const grain=(g,w,h,n,sz)=>{
         for(let j=0;j<n;j++){
            g.fillStyle=j%2?'rgba(60,45,30,.21)':'rgba(255,250,215,.19)'
            g.fillRect(w*rand(),h*rand(),sz*rand()+.5,rand()+.68)
         }
      }
      // Four lifts of running bond. The buff courses wrap the polygon
      // and are in register with the face bricks of the jack arches.
      const brick=map(512,512,(g,w,h)=>{
         g.fillStyle='#c6ab91'
         g.fillRect(0,0,w,h)
         for(let j=0;j<44;j++)for(let i=-1;i<=12;i++){
            const x=(i+.5*(j%2))*w/12,y=h-(1+j)*h/44,d=w/12-1.376,r=h/44-1.229
            const a=rand()*38-17,band=j%11>7
            g.fillStyle=band?rgb(221+a,189+a,141+a):rgb(158+a,72+.86*a+rand()*13,50+.73*a+rand()*17)
            g.fillRect(x,y,d,r)
            g.fillStyle='rgba(66,31,20,.29)';g.fillRect(x,y,d,1.104)
            g.fillStyle='rgba(255,219,180,.21)';g.fillRect(x+.492,y+r-.982,d-.735,.972)
            g.fillStyle='rgba(70,22,15,.15)';g.fillRect(x+d*.73*rand(),y+r*.5,rand()*7,.844)
         }
         grain(g,w,h,3503,1.72)
      },1/2.334,1/3.168,.024)
      yield
      // Peeled locust fibers run the length of each individual spar.
      // A short scatter of intact bark and old pruning scars breaks
      // up the freshly cut blond surfaces.
      const wood=map(512,256,(g,w,h)=>{
         g.fillStyle='#efd4a9'
         g.fillRect(0,0,w,h)
         for(let i=0;i<718;i++){
            const x=w*(rand()-.234),y=rand()*h,d=rand()**2*373,a=rand()*5-2.5,b=rand()*8-4
            const dark=i%14===0
            g.beginPath()
            g.moveTo(x,y)
            g.bezierCurveTo(x+d*.292,y+a,x+d*.674,y+b,x+d,y+.29*a)
            g.strokeStyle=dark?'rgba(61,32,23,.49)':i%3?'rgba(119,76,41,.20)':'rgba(255,249,219,.52)'
            g.lineWidth=(dark?.837:.453)+rand()**4*(dark?4.091:2.19)
            g.stroke()
         }
         for(let j=0;j<28;j++){
            const x=rand()*w,y=rand()*h
            for(let i=4;i>0;i--){
               g.beginPath()
               g.ellipse(x,y,i*(3.01+rand()),i*(.462+rand()),rand()*.267-.113,0,tau)
               g.strokeStyle=i===1?'rgba(72,41,21,.73)':'rgba(88,54,29,.319)'
               g.lineWidth=i===1?1.72:.724
               g.stroke()
            }
         }
         grain(g,w,h,1780,4.31)
      },.318,1.511,.031,.862)
      yield
      const paving=map(384,384,(g,w,h)=>{
         const n=8,m=8,a=w/(n*1.5),b=h/(m*.8660254)
         g.fillStyle='#72695f';g.fillRect(0,0,w,h)
         for(let i=-1;i<=n;i++)for(let j=-2;j<=m;j+=2){
            const x=i*1.5*a,y=(j+(i&1))*b*.8660254,t=rand()*12-5
            g.beginPath()
            for(let u=0;u<6;u++){
               const A=u*PI/3
               g.lineTo(x+cos(A)*(a-.54),y+sin(A)*(b-.86))
            }
            g.closePath()
            g.fillStyle=rgb(173+t,166+t,152+t)
            g.fill()
            g.strokeStyle='#bdb5aa';g.lineWidth=.67;g.stroke()
         }
         grain(g,w,h,6194,1.21)
      },1/2.412,1/1.3926,.011)
      yield
      // Contact and indirect light at the table feet and entrance.
      // World transforms are already baked when the site is staged.
      const [x,z]=world(X0,Z0)
      const occlusion=(mat,key)=>{
         mat.customProgramCacheKey=()=>'Kinderberg01'
         mat.onBeforeCompile=s=>{
            s.uniforms.houseAnchor={value:new T.Vector3(x,off,z)}
            s.uniforms.houseAxis={value:new T.Vector2(cos(arc-A),sin(arc-A))}
            s.vertexShader='varying vec3 kbP; uniform vec3 houseAnchor; uniform vec2 houseAxis;\n'+s.vertexShader.replace('#include <begin_vertex>',`
               #include <begin_vertex>
               vec3 localKB=position-houseAnchor;
               kbP=vec3(dot(localKB.xz,houseAxis),localKB.y,dot(localKB.xz,houseAxis.yx*vec2(1.,-1.)));
            `)
            s.fragmentShader='varying vec3 kbP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
               #include <color_fragment>
               vec2 pq=abs(kbP.xz);
               float height=kbP.y;
               float band=max(max(pq.x,pq.y),dot(pq,vec2(.70710678)));
               float q=sqrt(max(0.,dot(pq,pq)-band*band));
               float game=smoothstep(.03,.19,band-pq.x);
               float desk=min(abs(band-10.434),abs(band-14.253));
               float aisle=abs(q-1.848);
               float wall=abs(band-5.64);
               float rail=min(abs(band-8.788),abs(band-16.217));
               float leg=max(abs(aisle-.412),abs(desk-.851)*.791);
               float bench=(1.-smoothstep(.009,.352,leg))+(1.-smoothstep(.071,.617,max(desk-.069,aisle-.138)));
               float feet=(1.-smoothstep(.02,.347,min(rail,wall)))*(.71+.29*game)+.686*bench*game;
               float inside=1.-smoothstep(5.293,5.687,band);
               float shelter=(1.-smoothstep(3.284,3.691,height))*smoothstep(7.46,8.934,band)*(1.-smoothstep(15.907,16.972,band));
               float dust=.897+.103*smoothstep(.24,2.13,height);
               diffuseColor.rgb*=dust*(1.-.11*shelter)*(1.-.16*inside);
               diffuseColor.rgb*=1.-.61*min(1.,feet)*(1.-smoothstep(.01,.285,height));
               totalEmissiveRadiance+=diffuseColor.rgb*vec3(.416,.373,.318)*inside;
            `)
         }
      }
      for(let [i,m] of [wood,paving,brick].entries())occlusion(m,i)
      const board=map(384,384,(g,w,h)=>{
         g.fillStyle='#d9dbd3';g.fillRect(0,0,w,h)
         for(let j=0;j<8;j++)for(let i=0;i<8;i++){
            const m=(i+j)%2
            const a=rand()*9
            g.fillStyle=m?rgb(124+a,130+a,137+a):rgb(218+a,218+a,213+a)
            g.fillRect(i*48,j*48,48,48)
         }
         grain(g,w,h,4375,1.178)
      },1,1,.004,.49)
      const pane=new T.MeshStandardMaterial({transparent:true,opacity:.337,color:0x45636a,
         roughness:.152,metalness:.24,side:T.DoubleSide,depthWrite:false})
      pane.userData.noShadow=true
      yield
      // Reuse the last texture page for the teaching board and eight
      // slate faces. Leave a gutter at each transition for the mipmaps.
      const label=map(512,1024,(g,w)=>{
         const h=256
         g.fillStyle='#1c4138';g.fillRect(0,0,w,h)
         g.strokeStyle='#d9b678';g.lineWidth=3.5;g.strokeRect(9,8,w-18,h-16)
         g.textAlign='center';g.textBaseline='middle'
         for(let [text,y,size] of [['C E N T R A L   P A R K',44,22],['Chess & Checkers',108,54],['House',166,53],['B O R R O W   A   G A M E',219,19]]){
            g.font='bold '+size+'px Georgia'
            g.fillStyle=y>52&&y<186?'#fff5dd':'#e3c276'
            g.fillText(text,w*.5,y,w-49)
         }
         g.fillStyle='#1c413c';g.fillRect(0,256,512,512)
         g.fillStyle='#f1e0bf';g.font='bold 41px Georgia';g.textAlign='center';g.fillText('White to play',256,313)
         g.font='bold 44px Georgia'
         for(let x=0;x<8;x++)for(let y=0;y<8;y++){
            g.fillStyle=(x+y)%2?'#748873':'#e7dcc3';g.fillRect(x*48+64,y*48+346,48,48)
         }
         for(let [x,y,t] of [[7,0,'K'],[5,2,'K'],[6,2,'Q']]){
            g.fillStyle=y===0?'#151918':'#ffffff'
            g.fillText(t,88+x*48,370+y*48)
         }
         g.fillStyle='#323739';g.fillRect(0,768,512,256)
         for(let y=0;y<23;y++)for(let x=-1;x<26;x++){
            const n=97+31*rand(),u=(x+(y%2)*.5)*512/26,v=768+y*256/23
            g.fillStyle=rgb(n-7,n-1,n+2);g.fillRect(u,v,19.217,10.597)
            g.fillStyle='rgba(241,251,244,.197)';g.fillRect(u,v+9.649,19.1,.819)
         }
      },1,1)
      return k.shared.kinderSkin={trim,wood,brick,paving,pane,board,label}
   }

   const cement=0xb5afa2,sand=0xc8b997,iron=0x282d2b,ironWear=0x3a4140
   const peel=0xd8b188,cedar=0xb88c5b,oak=0x845639,bark=0x5d3e2b,smoke=0x2f3434
   function kit(k,b,lod,m){
      const K=parkKit(k,b,lod,m)
      const at=(i,u,v,y,fn)=>{
         const [x,z]=project(u,v,i)
         k.group(x,y,z,basis[i].yaw,fn)
      }
      const point=(u,v,y,i=0)=>{
         const [x,z]=project(u,v,i)
         return [x,y,z]
      }
      const full=K.near?m.paving:m.trim
      const path=K.near?0xe5e2df:0x9a9793
      function pad(q,a,b,c,d,h,tint,i=0){
         const p=(u,v)=>point(u,v,typeof h==='number'?h:h(u,v),i)
         q(p(a,b),p(c,b),p(c,d),p(a,d),tint)
      }
      return {...K,at,point,pad,full,path}
   }
   function* approaches(k,m,K){
      const {near,far,fine,box,pin,beam,pad,point,full,path,at,T}=K
      sheets(k,full,q=>{
         for(let i=0;i<8;i++){
            const s=r=>point(r,r*half,off,i),t=r=>point(r,-r*half,off,i)
            q([0,off,0],t(house),s(house),null,near?0xffdbb1:0xada993)
            for(let [a,b,tint] of [[house,inner-.276,path],[inner-.276,inner+.226,near?0xbcb7b1:path],
                 [inner+.226,rim-.316,path],[rim-.316,rim,near?0xbfbbb1:path]]){
               q(t(a),t(b),s(b),s(a),tint)
            }
         }
         const count=near?13:far?2:5
         for(let i=0;i<count;i++){
            const x=j=>-rim-(rWest-rim)*j/count
            pad(q,x(i+1),-2.139,x(i),1.559,westGrade,path)
            const y=j=>toe+(33.495-toe)*j/count
            pad(q,y(i),-1.618,y(i+1),1.408,eastGrade,path)
         }
         pad(q,rim,-1.618,head,first,off,path)
         pad(q,nearLow,1.408,26.887,first,foot,path)
         pad(q,nearHigh,last,farLow,cross,turning,path)
         for(let [u,d,h] of [[nearHigh,farHigh,highRamp],[nearLow,farLow,lowRamp]]){
            for(let [a,b] of [[first,13.713],[13.713,15.274],[15.274,last]]){
               pad(q,u,a,d,b,(_,v)=>h(v),path)
            }
         }
      })
      yield
      const ramp=(u,v)=>off-(off-foot)*clamp((u-head)/(toe-head))
      // Stair risers face downhill. Keep the nosings off the concrete
      // by modelling separate tread and riser strips all the way down.
      sheets(k,m.trim,q=>{
         for(let i=0;i<8;i++){
            const W=rim*half
            q(point(rim,-W,off-.917,i),point(rim,W,off-.917,i),point(rim,W,off,i),
              point(rim,-W,off,i),0x958879)
         }
         if(far){pad(q,head,-1.618,toe,1.408,ramp,cement);return}
         for(let j=0;j<21;j++){
            const a=head+tread*j,b=a+tread,y=off-riser*(j+1)
            q(point(a,-1.618,y),point(a,1.408,y),point(a,1.408,y+riser),point(a,-1.618,y+riser),0x948e83)
            pad(q,a,-1.618,a+.039,1.408,y,0x827f76)
            pad(q,a+.039,-1.618,b,1.408,y,j%3?0xbdb6a7:0xb5afa1)
         }
         const base=(a,b,c,d,h)=>{
            const y=h(a,b),z=h(c,d)
            const A=point(a,b,y-1.91),B=point(c,d,z-1.91),C=point(c,d,z),D=point(a,b,y)
            if((c-a)*b<0)q(A,B,C,D,0x938e83)
            else q(D,C,B,A,0x938e83)
         }
         for(let v of [-1.618,1.408]){
            if(v<0)base(rim,v,head,v,()=>off)
            const edge=v<0?v-.077:v+.077
            base(head,edge,toe,edge,(u,w)=>ramp(u,w)-.034)
            // Stair cheeks stand just outside the going. The upper
            // shoulder retains the change of level at the lower ramp.
            beam(point(head,v,off-.054),point(toe,v,foot-.054),.159,.125,0xa9a597)
            if(v>0){
               const f=point(nearLow-.086,v,foot-.462),t=point(nearLow-.086,first,foot-.462)
               q(f,t,point(nearLow-.086,first,foot+.381),point(nearLow-.086,v,foot+1.884),0x8e8678)
               beam(point(nearLow-.107,v,foot+1.882),point(nearLow-.107,first,foot+.37),.184,.087,cement)
            }
            for(let j=0;j<5;j++){
               const u=i=>toe+(33.495-toe)*i/5
               if(v<0||u(j+1)>26.881)base(v<0?u(j):max(26.887,u(j)),v,u(j+1),v,eastGrade)
            }
         }
         for(let v of [-2.139,1.559])for(let j=0;j<8;j++){
            const u=i=>-rim-(rWest-rim)*i/8
            base(u(j),v,u(j+1),v,westGrade)
         }
      })
      yield
      if(far)return
      function height(j,u,v){
         if(u<0)return westGrade(u,v)
         if(j===10||j===11)return ramp(u,v)
         if(v>=last)return turning
         return u<=farHigh+.01?highRamp(v):lowRamp(v)
      }
      // The ramp carries paired steel rails on a continuous cast curb.
      // Break each run at both flat intermediate landings.
      const posts=new Set()
      for(let [j,[a,b,c,d]] of segments.entries()){
         if(j%3===0)yield
         const level=(u,v)=>height(j,u,v)
         const divs=b<13.7&&d>15.3?[b,13.713,15.274,last,...d>last?[d]:[]]:[b,d]
         for(let l=1;l<divs.length;l++){
            const e=divs[l-1],f=divs[l]
            const n=max(1,ceil(hypot(a-c,e-f)/(near?1.926:4.981)))
            const hand=(j<10?.943:.908)
            for(let i=0;i<=n;i++){
               const vals=h=>[a+(c-a)*h/n,e+(f-e)*h/n]
               const [u,v]=vals(i),p=level(u,v),id=u.toFixed(2)+' '+v.toFixed(2)
               if(!posts.has(id)){
                  const [x,z]=project(u,v)
                  posts.add(id)
                  const t=j<10?.111:0
                  if(fine)pin(x,p+(hand+t)*.5,z,.0227,hand-t+.042,iron,0,6)
                  else box(x,p+(hand+t)*.5,z,.048,hand-t+.042,.048,iron)
                  if(near)pin(x,p+t+.019,z,.054,.062,ironWear,0,6)
               }
               if(!i)continue
               const [s,t]=vals(i-1),h=level(s,t)
               beam(point(s,t,h+hand),point(u,v,p+hand),.048,.047,iron)
               if(near)beam(point(s,t,h+hand-.256),point(u,v,p+hand-.256),.033,.032,ironWear)
            }
            if(j<10||j===12){
               const y=level(a,e),z=level(c,f)
               // The retaining wall stays plumb below the sloping
               // coping. Rotating a 2.2 m beam drove the bottom corner
               // 9 cm into each level landing and opened a wedge above.
               const A=point(a,e,y-.977),B=point(c,f,z-.977)
               if(abs(y-z)<.0001)beam(A,B,.223,2.203,cement)
               else{
                  const dx=B[0]-A[0],dz=B[2]-A[2],len=hypot(dx,dz)
                  const wall=new T.BoxGeometry(.223,2.203,len),p=wall.attributes.position
                  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+(z-y)*p.getZ(i)/len)
                  wall.computeVertexNormals()
                  K.put(wall,A[0]+dx*.5,(y+z)*.5-.977,A[2]+dz*.5,cement,atan2(dx,dz))
               }
               if(near)beam(point(a,e,y+.137),point(c,f,z+.137),.227,.041,0xcfc8ba)
            }
         }
      }
   }

   // Tapered, curved black locust instead of dimensional lumber. Use
   // one indexed sweep per sector with longitudinal grain and knots.
   function* arbor(k,m,K){
      const {T,near,far,fine,point,beam,at,box}=K
      const R=k.rng(581832)
      const tone=[0xf3d7b1,0xf8deb6,0xf4deba,0xdeba91,0xb8946b,0xb58864,0x875739,0x6a4730]
      const col=new T.Color(),axis=new T.Vector3(),edge=new T.Vector3(),up=new T.Vector3(),v=new T.Vector3()
      const P=[],N=[],C=[],U=[],I=[]
      const flush=()=>{
         if(!I.length)return
         const mesh=new T.BufferGeometry()
         for(let [a,d,n] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]]){
            mesh.setAttribute(a,new T.Float32BufferAttribute(d,n))
            d.length=0
         }
         mesh.setIndex(I);I.length=0
         k.add(mesh,m.wood)
      }
      function limb(A,B,r,shade,end=.819,bow=.042,raise=0,cap=false){
         if(!near){
            beam(A,B,r*1.94,r*1.86,[peel,peel,peel,cedar,cedar,oak,bark,bark][shade])
            return
         }
         const L=axis.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).length()
         if(L<.01)return
         axis.multiplyScalar(1/L)
         if(abs(axis.y)>.94)edge.set(1,0,0)
         else edge.set(0,1,0)
         up.crossVectors(axis,edge).normalize()
         edge.crossVectors(up,axis).normalize()
         const n=fine?(r>.107?8:r>.068?6:5):r>.099?6:4
         const links=max(1,min(fine?7:4,ceil(L/(fine?1.492:1.94))))
         const color=col.setHex(tone[shade]),light=.858+R()*.178,slope=R()*2-1,angle=tau*R()
         const H=R()*3.65,W=R()*2.5,curve=R()*tau
         const start=P.length/3
         for(let j=0;j<=links;j++){
            const s=j/links,w=sin(s*PI)
            const a=bow*w*(.47*cos(s*6.74+curve)+.826*slope)
            const b=bow*w*(.537*sin(s*8.17+curve)-.657*slope)
            const x=A[0]+axis.x*s*L+edge.x*a+up.x*b
            const y=A[1]+axis.y*s*L+edge.y*a+up.y*b+raise*w
            const z=A[2]+axis.z*s*L+edge.z*a+up.z*b
            const d=r*(1+(end-1)*s)*(1+.056*cos(s*8.281+angle))
            for(let l=0;l<=n;l++){
               const i=P.length/3,f=l/n,theta=angle+tau*f+.132*w
               const az=cos(theta),bz=sin(theta)
               v.copy(edge).multiplyScalar(az).addScaledVector(up,bz)
               const radius=d*(1+.062*cos(3*theta+curve))
               const value=light*(.859+.143*cos(2*theta+curve))*(.836+.164*ease((y-off)*3.079))
               P.push(x+v.x*radius,y+v.y*radius,z+v.z*radius)
               N.push(v.x,v.y,v.z)
               U.push(H+s*L,W+f*r*tau)
               C.push(color.r*value,color.g*value,color.b*value)
               if(j&&l)I.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
            }
         }
         if(cap&&r>.048){
            const last=start+(n+1)*links
            for(let i=1;i<n-1;i++){
               I.push(start,start+i+1,start+i,last,last+i,last+i+1)
            }
         }
      }
      const top=off+3.026,outer=rim-.197
      for(let i=0;i<8;i++){
         const p=(r,t,y)=>point(r,r*half*t,y,i)
         const h=(u,v,y)=>point(u,v,y,i)
         const gate=i===0||i===4
         const marks=gate?[-1,-.643,.643]:[-1,-.531,0,.531]
         if(far){
            for(let r of [inner,outer]){
               beam(p(r,-1,top),p(r,1,top),.231,.372,oak)
               if(r===outer)beam(p(r,-1,off),p(r,-1,top),.26,.27,peel)
            }
            for(let t of [-1,0])beam(p(inner,t,top),p(outer,t,top),.308,.174,bark)
            continue
         }
         for(let r of [inner,outer]){
            const w=r*half
            limb(p(r,-1,top),p(r,1,top),.142,6,.918,.051,.034)
            for(let t of marks){
               const v=t*w,light=floor(R()*4)
               limb(h(r,v,off-.093),h(r,v,top+.021),.167,light,.839,.069)
               if(!near)continue
               const d=r===outer?-1:1
               for(let j of [-1,1]){
                  const y=off+1.843+.248*R()
                  const dest=t===-1&&j===-1?point(r,w-1.183,top,(i+1)%8):h(r,v+j*(.968+.231*R()),top)
                  limb(h(r,v,y),dest,.079,(light+1)%4,.668,.066,.175)
                  // Seat one knee on the first cross rail, leaving room
                  // for the retained stem beside this corner post.
                  const span=r===inner&&i===3&&t===-1&&j===1?.254:.734
                  limb(h(r+.029*d,v+j*.047,y+.337),h(r+d*span,v+j*.258,top+.107),.081,light,.763,.063,.097)
               }
               if(fine){
                  const shift=i===5&&t===0?(r===inner?-.329:-.059):0
                  limb(h(r,v,off+2.331),h(r+d*1.414,v*(r+d*1.408)/r+shift,top+.152),.072,4,.69,.084,.116)
               }
            }
            // The upper and lower rails frame an open, irregular woven
            // lattice. Both passageways have breaks at the actual gates.
            const runs=gate?(r===inner?[]:i===0?[[-w,-1.618],[first,w]]:[[-w,-1.559],[2.139,w]]):[[-w,w]]
            for(let [a,b] of runs){
               const y=off+.946
               limb(h(r,a,y),h(r,b,y),.079,2,.963,.061,0,true)
               if(!near)continue
               if(gate){
                  const v=a===-w?b:a
                  limb(h(r,v,off),h(r,v,y+.013),.088,2)
               }
               limb(h(r,a,off+.234),h(r,b,off+.234),.058,2,.966,.044)
               const n=max(1,Math.round((b-a)*.698))
               for(let j=0;j<n;j++){
                  const l=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n,t=(l+u)*.5+R()*.183-.091
                  const x=r+.032*cos(l*1.18)
                  limb(h(x,l,y),h(x,t,off+.234),.044,1,.853,.064,0,true)
                  limb(h(x,t,off+.234),h(x,u,y),.046,3,.827,.049,0,true)
               }
            }
         }
         if(near){flush();yield}
         for(let t of marks){
            const end=i===5&&t===0?h(inner-.36,-.415,top+.162):p(inner-.36,t,top+.162)
            limb(end,p(outer+.428,t,top+.162),.119,5,.768,.092,.062,true)
         }
         const n=near?13:5
         for(let j=1;j<=n;j++){
            // Leave room around the living trunks threading the arbor.
            // Spring neighbouring rails apart without cutting their ends.
            let u=inner-.132+(outer-inner+.382)*j/(n+1)
            if(near){
               if(i===3)u+=j===1?-.172:j===2?.105:0
               if(i===5)u+=j===2?.364:j===3?.147:0
               if(i===7)u-=j===10?.306:j===9?.128:0
            }
            const y=top+.321+.031*sin(3.819*j+.331*i)
            if(!near&&!(j&1))continue
            const sc=R()
            limb(p(u,-1.014,y),p(u,1.017,y),.065+.02*sc,sc<.2?3:4,.822,.086,.051,true)
         }
         if(near){flush();yield}
      }
   }

   const brickRed=0xa35442,axe=0x383d3d,butter=0xd7bc89
   function* pavilion(k,m,K){
      const {at,T,pin,point,beam,box,near,far,fine,frame,panel}=K
      const eave=3.779,apex=5.933,slope=y=>apex-(apex-eave)*y/6.062
      // Slate hips, moulded gutters and the ventilated lantern.
      for(let i=0;i<8;i++){
         const gate=entries.includes(i),r=house,w=half*r
         function p(a,b,y){return point(a,a*half*b,off+y,i)}
         sheets(k,m.trim,q=>{
            const peak=[0,off+apex,0],e=t=>p(6.062,t,eave),d=t=>p(6.062,t,eave-.176)
            if(!near)q(peak,e(-1),e(1),null,i%2?0x7f8786:0x798182)
            q(d(-1),d(1),e(1),e(-1),0x394144)
            q(d(-1),p(5.36,-1,eave-.176),p(5.36,1,eave-.176),d(1),0x4a4840)
            if(!near)q(p(r,-1,0),p(r,1,0),p(r,1,eave-.079),p(r,-1,eave-.079),brickRed)
            else q([0,off+3.451,0],p(5.377,1,3.451),p(5.377,-1,3.451),null,0xe3d6b4)
         })
         if(far)continue
         if(near)sheets(k,m.label,q=>q([0,off+apex,0,.5,.245],
            [...p(6.062,-1,eave),.012,.004],[...p(6.062,1,eave),.988,.004]))
         beam(p(6.074,-1,eave+.023),p(.364,-1,slope(.364)+.027),.069,.049,0x636963)
         at(i,r,0,off,()=>{
            const J=1.538,S=2.528,top=x=>S+.227*(1-(x/J)**2),base=gate?0:.947
            if(!near){
               box(0,(2.65+base)*.5,.031,J*2,2.65-base,.086,axe)
               for(let y of [.798,1.589,2.372])box(0,y,.015,2*w,.188,.032,butter)
               return
            }
            // Cut each arched opening in both faces of the brick wall.
            const n=fine?18:10
            const soffit=Array.from({length:n+1},(_,j)=>{
               const x=J*(j*2/n-1)
               return [x,top(x)]
            })
            const outer=gate?[[-w,0],[-J,0],...soffit,[J,0],[w,0],[w,3.633],[-w,3.633]]:
               [[-w,0],[w,0],[w,3.633],[-w,3.633]]
            const opening=[[-J,base],...soffit,[J,base]]
            panel(outer,gate?null:[opening],0,0,-.312,.312,m.brick,0,[w,half])
            const liners=outer.map(([x,y])=>[abs(x)===w?Math.sign(x)*(w-.129):x,y])
            panel(liners,gate?null:[opening],0,0,-.318,.003,0xe4d3ae)
            for(let s of [-1,1]){
               const a=gate?s*J:0,b=s*w
               for(const [y,z,h,d,tint] of [[.207,-.047,.434,.149,0xa09582],[.436,-.036,.038,.143,0x8b7d6b]]){
                  panel([[a,0],[b,0],[b,h],[a,h]],null,0,y-h*.5,z-d*.5,d,tint,0,[w,half])
               }
            }
            box(0,3.523,.043,2*w+.066,.107,.138,0x874535)
            box(0,3.344,.031,2*w+.01,.054,.117,brickRed)
            if(fine)for(let n=0;n<19;n++)box(.2437*(n-9),3.426,.039,.119,.102,.104,n%3?0xb45940:brickRed)
            // Jack arch with brick-red and buff voussoirs, inset into
            // the outer wall, not a decal spanning the transom glass.
            sheets(k,m.trim,q=>{
               const count=27
               const lo=t=>[t*J,top(J*t)+.014,.067],hi=t=>[t*(J+.149),3.219,.067]
               for(let j=0;j<count;j++){
                  const sub=-1+j*2/count
                  q(lo(sub),lo(sub+2/count),hi(sub+2/count),hi(sub),0x966653)
                  const a=-1+(j+.031)*2/count,b=-1+(j+.966)*2/count
                  const c=floor(j/3)%2?(j%2?0xddc693:0xe3c997):(j%2?0xa65038:0xb45e43)
                  const rim=p=>[p[0],p[1],.081],heel=p=>[p[0],p[1],-.038]
                  q(rim(lo(a)),rim(lo(b)),rim(hi(b)),rim(hi(a)),c)
                  q(heel(lo(a)),heel(lo(b)),rim(lo(b)),rim(lo(a)),0x845a43)
               }
            })
            const bottom=2.125,spacing=gate?.471:.498
            panel(soffit.concat([[J,bottom],[-J,bottom]]),null,0,0,-.135,0,m.pane)
            panel(soffit.concat(soffit.slice().reverse().map(([a,b])=>[a,b-.058])),null,0,0,-.147,.079,iron)
            for(let j=-3;j<=3;j++){
               const a=spacing*j
               box(a,(bottom+top(a))*.5,-.106,.037,top(a)-bottom-.051,.081,axe)
            }
            box(0,bottom,-.096,J*2,.098,.127,iron)
            for(let s of [-1,1])box(s*(J-.037),(S+base)*.5,-.076,.082,S-base,.144,smoke)
            if(!gate){
               box(0,base-.026,.017,2*J+.094,.103,.217,0xc4b497)
               box(0,base+.065,-.079,J*2,.081,.108,iron)
               panel([[-J,base],[J,base],[J,bottom],[-J,bottom]],null,0,0,-.125,0,m.pane)
               for(let j=-2;j<=2;j++)box(spacing*j,1.535,-.079,j%2?.039:.061,1.079,.117,smoke)
               box(0,1.611,-.091,3.014,.042,.094,smoke)
            }else{
               for(let s of [-1,1]){
                  // Fixed side lights flank the open double door.
                  const x=s*1.251
                  box(x,.373,-.081,.513,.741,.117,smoke)
                  box(x,.76,-.079,.517,.069,.131,iron)
                  box(x,1.462,-.121,.473,1.309,.014,m.pane)
                  box(x,1.461,-.068,.474,.04,.063,iron)
                  box(.982*s,1.069,-.082,.067,2.122,.104,iron)
                  k.group(.971*s,0,-.593,s*PI*.5,()=>{
                     box(0,.343,0,.932,.667,.068,iron)
                     frame(0,1.359,0,smoke,.934,1.379,.084,.072)
                     panel([[-.391,.724],[.391,.724],[.391,2.01],[-.391,2.01]],null,0,0,0,0,m.pane)
                     box(0,1.352,.007,.031,1.31,.051,iron)
                     box(0,1.462,.006,.774,.036,.056,iron)
                     box(.321*s,.961,-.086,.019,.296,.046,0xcacbc6)
                  })
               }
               box(1.911,1.477,.052,.646,.477,.067,0x295441)
               sheets(k,m.label,q=>q([1.608,1.314,.091,0,.752],[2.217,1.314,.091,1,.752],[2.217,1.639,.091,1,.998],[1.608,1.639,.091,0,.998]))
            }
         })
         yield
      }
      const top=off+5.807
      pin(0,top+.296,0,.422,.738,0x596062,0,8)
      pin(0,top+.661,0,.522,.067,0x454948,0,8)
      pin(0,top+1.037,0,.563,.752,0x8b9290,0,8,.039)
      if(far)return
      pin(0,top+1.524,0,.027,.474,0x675839)
      pin(0,top+1.478,0,.084,.117,0xc3a260)
      if(!near)return
      for(let j=0;j<7;j++)pin(0,top+.143+j*.073,0,.462,.039,0x8f968e,0,8,.417)
      for(let j=0;j<8;j++){
         const a=PI*j*.25
         box(.429*sin(a),top+.338,.429*cos(a),.049,.609,.038,0xaaa89c,a)
      }
   }

   // Keep only the two active boards dynamic. A single movable batch
   // transfers only the vertices of men moved since the last redraw.
   const timekeepers=new WeakMap()
   function prepareView(group,eye,site){
      if((site?.dist||0)>35)return
      const next=timekeepers.get(group)
      if(next)next()
   }
   function* setupGames(k,m,K){
      if(!K.near)return
      const {T,fine}=K
      const frame=k.frame().clone(),time=k.time||{value:0}
      const mat=m.ebony||=new T.MeshStandardMaterial({vertexColors:true,roughness:.372,metalness:.083})
      const weight={K:1.12,Q:1.027,R:1.078,B:.994,N:.963,P:.897}
      const profiles={
         P:[[9,16],[6,28],[12,31],[8,34],[11,41],[8,49],[0,52]],
         R:[[13,18],[11,39],[17,43],[17,55],[13,55],[13,51],[0,51]],
         N:[[13,17],[15,24],[0,28]],
         B:[[11,18],[7,41],[16,48],[8,52],[12,59],[8,67],[2,72],[0,75]],
         K:[[11,16],[7,51],[16,54],[8,62],[14,73],[3,78],[0,78]],
         Q:[[11,16],[7,46],[17,54],[9,59],[14,74],[11,74],[4,70],[6,78],[0,83]]
      }
      const list=[],neutral=[],normals=[],tints=[],faces=[]
      for(let name of ['P','N','R','B','Q','K']){
         const P=[],N=[],I=[]
         function add(g,x=0,y=0,z=0){
            const p=g.getAttribute('position'),n=g.getAttribute('normal'),base=P.length/3
            for(let i=0;i<p.count;i++){
               P.push((x+p.getX(i))*.001,(y+p.getY(i))*.001,(z+p.getZ(i))*.001)
               N.push(n.getX(i),n.getY(i),n.getZ(i))
            }
            if(g.index)for(let j of g.index.array)I.push(base+j)
            else for(let j=0;j<p.count;j++)I.push(base+j)
            g.dispose()
         }
         const sections=[[0,0],[19,0],[19,5],[15,9],[17,12],...profiles[name]]
         add(new T.LatheGeometry(sections.map(([a,b])=>new T.Vector2(a*weight[name],b)),fine?8:6))
         if(name==='N'){
            add(new T.CylinderGeometry(8,14,38,6).rotateX(-.18),0,39,-3)
            add(new T.CylinderGeometry(7,12,25,5).rotateX(1.929),0,52,5)
            for(let s of [-1,1])add(new T.ConeGeometry(4,12,4),6*s,65,-8)
         }
         if(name==='R'&&fine)for(let i=0;i<4;i++){
            const a=PI*i*.5
            add(new T.BoxGeometry(9,5,5).rotateY(a),14.5*sin(a),57.33,14.5*cos(a))
         }
         if(name==='K'){
            add(new T.BoxGeometry(5,18,4),0,86,0)
            add(new T.BoxGeometry(17,4,5),0,88,0)
         }
         for(let p of plays)for(let i=0;i<32;i++){
            if(tokens[i]!==name)continue
            const a=p.game.yaw+(i<16?0:PI),s=sin(a),c=cos(a)
            const off=neutral.length,v=off/3,tint=new T.Color(i<16?0xf4d592:0x3a241c)
            for(let u=0;u<P.length;u+=3){
               neutral.push(P[u]*c+P[u+2]*s,P[u+1],P[u+2]*c-P[u]*s)
               normals.push(N[u]*c+N[u+2]*s,N[u+1],N[u+2]*c-N[u]*s)
               tints.push(tint.r,tint.g,tint.b)
            }
            for(let n of I)faces.push(v+n)
            list.push({slot:p.slot,id:i,a:off,b:neutral.length,x:NaN,y:0,z:0})
         }
         yield
      }
      const geometry=new T.BufferGeometry()
      const pos=new T.Float32BufferAttribute(neutral,3),src=new Float32Array(neutral)
      geometry.setAttribute('position',pos)
      geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3))
      geometry.setIndex(faces)
      const obj=new T.Mesh(geometry,mat)
      obj.name='Kinderberg · chessmen'
      obj.matrixAutoUpdate=false
      obj.matrix.copy(frame)
      obj.receiveShadow=true
      pos.setUsage(T.DynamicDrawUsage)
      const queue=new Set()
      pos.onUpload(()=>queue.clear())
      let states,prevTime
      function update(){
         const t=time.value
         if(t===prevTime)return
         prevTime=t
         const f=[state(t,plays[0]),state(t,plays[1])]
         let changed=false
         for(let j=0;j<2;j++){
            const old=states?.[j],next=f[j]
            if(!old||next.j!==old.j||next.amount!==old.amount)changed=true
         }
         if(!changed)return
         let dirty=false
         for(let item of list){
            const {slot:j,id:n,a,b}=item
            if(states&&states[j].j===f[j].j&&n!==f[j].piece)continue
            const [x,z,y]=position(plays[j],f[j],n)
            if(item.x===x&&item.y===y&&item.z===z)continue
            item.x=x;item.y=y;item.z=z
            for(let i=a;i<b;i+=3){
               pos.array[i]=src[i]+x
               pos.array[i+1]=src[i+1]+y
               pos.array[i+2]=src[i+2]+z
            }
            queue.add(item)
            dirty=true
         }
         if(dirty){
            pos.clearUpdateRanges()
            if(states)for(let item of queue)pos.addUpdateRange(item.a,item.b-item.a)
            pos.needsUpdate=true
         }
         states=f
      }
      update()
      geometry.computeBoundingSphere();geometry.boundingSphere.radius+=1
      k.parent.add(obj)
      timekeepers.set(k.parent,update)
   }
   function* tables(k,m,K){
      const {box,pin,at,near,fine,far,beam}=K
      if(far)return
      for(let game of games){
         const {i,u,v,id}=game
         at(i,u,v,off,()=>{
            const pale=0xd6d8d2
            box(0,.703,0,1.121,.114,1.085,pale)
            box(0,.329,0,.128,.681,.128,iron)
            if(!near)return
            sheets(k,m.trim,q=>{
               const h=boardY-off,t=.256
               const top=(a,b,c,d)=>q([a,h,d],[c,h,d],[c,h,b],[a,h,b],0xdadbd7)
               top(-.563,-.544,.563,-t)
               top(-.563,t,.563,.544)
               top(-.563,-t,-t,t)
               top(t,-t,.563,t)
            })
            sheets(k,m.board,q=>{
               const h=boardY-off,t=.256
               q([-t,h,t,0,0],[t,h,t,1,0],[t,h,-t,1,1],[-t,h,-t,0,1])
            })
            box(0,.629,0,.414,.042,.414,ironWear)
            box(0,.019,0,.271,.036,.271,iron)
            if(id===6||id===14||id===20){
               for(let j=0;j<8;j++)for(let n=0;n<8;n++){
                  if((n+j)%2||j===3||j===4)continue
                  const t=j===2&&n===4?1:j===5&&n===1&&id===6?-1:0
                  const x=(3.5-n-t)*pitch,z=(j+t-3.5)*pitch
                  pin(x,.779,z,.024,.021,j<4?0xaa3428:0x292725,0,9)
               }
            }
            if(id===0||id===4){
               box(.421,.812,.013,.094,.087,.182,0x744536)
               for(let s of [-1,1]){
                  pin(.421,.861,.051*s,.019,.018,0xc6a16d,0,6)
                  box(.37,.816,.047*s,.011,.063,.076,0xdfd7bf)
                  box(.363,.82,.046*s,.005,.023,.009,iron)
               }
            }
         })
         if(id%5===0)yield
      }
      for(let [j,[i,u,v,s]] of benches.entries()){
         at(i,u,v,off,()=>{
            if(!near){box(0,.412,0,1.308,.098,.386,cedar);return}
            for(let a of [-1,1]){
               const x=.426*a
               box(x,.198,0,.074,.398,.137,iron)
               box(x,.393,0,.089,.046,.351,ironWear)
               box(x,.023,0,.112,.038,.186,iron)
               box(0,.437,.098*a,1.304,.056,.183,a>0?0xc89e68:0xd6a971)
               if(fine)for(let t of [-1,1])pin(x,.466,.098*t,.007,.004,0x8d714a,0,5)
            }
         })
         if(j%9===0)yield
      }
      if(!near)return
      for(let [i,a,b] of rests){
         at(i,15.857,(a+b)*.5,off,()=>{
            const w=b-a
            for(let j=-1;j<=1;j++){
               box(0,.437,j*.151,w,.062,.144,j?0xc2996c:0xd1a773)
               const x=j*(w*.5-.187)
               pin(x,.207,.026,.073,.394,oak,0,7)
               box(x,.387,.036,.131,.088,.442,cedar)
            }
         })
      }
      for(let [x,z,d] of [[-358.3,-468.1,.176],[-364.3,-465.3,.315],[-339,-461.3,.241],[-363.9,-458.3,.303]]){
         const w=.341+.34*d
         pin(x-X0,off+.008,z-Z0,w,.047,0x564637,0,10)
         pin(x-X0,off+.025,z-Z0,w-.053,.032,0x352e25,0,10)
      }
      yield* setupGames(k,m,K)
   }

   function* lendingRoom(k,m,K){
      if(!K.near)return
      const {box,pin,frame,at,T,fine,point,beam}=K
      const counter=0x395043,paper=0xe5dab8,brass=0xbd9a61
      const packs=[0xa95435,0xba8334,0x386365,0x51372a,0x38583b,0x403d42]
      const rand=k.rng(174236)
      function gameBox(x,y,z,w,d,j){
         const color=packs[j%packs.length]
         box(x,y,z,w,.052,d,color)
         box(x,y+.022,z,w+.003,.019,d+.004,j%2?paper:brass)
         if(fine)box(x,y,z-d/2-.002,w*.399,.022,.009,paper)
      }
      const lamp=m.bulbs||=new T.MeshBasicMaterial({color:0xffe3ac})
      lamp.userData.noShadow=true
      pin(0,off+3.239,0,.068,.411,0x5c5043)
      pin(0,off+3.037,0,.871,.136,0x9f8054,0,22,.318)
      pin(0,off+2.968,0,.793,.061,lamp,0,22)
      for(let i=0;i<8;i++){
         const a=point(5.32,-2.226,off+3.419,i)
         beam([0,off+3.416,0],a,.096,.122,0xb89d76)
      }
      at(2,3.061,0,off,()=>{
         box(0,.437,0,4.589,.877,.722,counter)
         box(0,.883,0,4.731,.076,.809,0xc7a570)
         box(0,.129,-.373,4.624,.135,.034,0x2d3934)
         for(let j=-2;j<=2;j++)frame(j*.886,.492,-.368,0x48584a,.788,.464,.031,.039)
         sheets(k,m.label,q=>q([.627,.227,-.399,0,.752],[-.627,.227,-.399,1,.752],[-.627,.777,-.399,1,.998],[.627,.777,-.399,0,.998]))
         for(let j=0;j<5;j++){
            const n=2+floor(rand()*5)
            for(let i=0;i<n;i++)gameBox(-1.91+j*.432+.034*(rand()-.5),.955+.058*i,0,.365,.248,i+j)
         }
         box(.465,.936,-.126,.298,.033,.223,iron)
         box(.465,1.084,-.147,.259,.239,.021,0x263435,0,-.264)
         box(.465,1.086,-.161,.234,.209,.009,0x7c9293,0,-.264)
         for(let j=0;j<5;j++){
            box(1.678+.005*j,.931+j*.007,-.009,.251,.006,.351,paper,.044*j)
         }
         for(let s of [-1,1]){
            pin(1.177,.978,.197,.064,.121,0x6b7446,0,8,.089)
            pin(1.177+.047*s,1.109,.197,.008,.177,s>0?0xeac35f:0x991e15,0,5)
         }
      })
      yield
      for(let i of [1,3,5,6,7]){
         at(i,5.047,0,off,()=>{
            const w=3.117
            box(0,.453,.176,w,.846,.078,0x534333)
            for(let s of [-1,0,1])box(s*1.52,.446,.011,.066,.884,.424,0x9d794e)
            for(let y of [.098,.477,.884])box(0,y,0,w,.067,.465,y<.81?0x95643d:0xba8a55)
            if(fine){
               for(let n=0;n<8;n++){
                  const x=(n-3.5)*.361+(n<4?-.064:.064)
                  for(let j=0;j<2;j++){
                     const cap=1+floor(rand()*4)
                     for(let t=0;t<cap;t++)gameBox(x,.165+j*.38+t*.057,-.047,.315,.244,floor(rand()*7))
                  }
               }
            }
            if(i===6){
               box(0,1.581,.083,1.339,1.322,.121,0x764d2e)
               sheets(k,m.label,q=>q([.612,.982,.014,0,.253],[-.612,.982,.014,1,.253],[-.612,2.173,.014,1,.746],[.612,2.173,.014,0,.746]))
            }
         })
         yield
      }
   }

   function* borders(k,m,K){
      // Six surveyed conflicts at the gate, tables and switchback.
      // Put the affected stems back into the neighbouring beds.
      const trees=k.world?.motion?.t
      if(trees?.planted){
         const young=[[16.023,-5.812,11.1,3.491,.212,1],[11.024,-13.864,9.92,3.016,.169,1],
             [14.161,15.058,13.282,4.174,.39,6],[25.153,7.181,11.047,3.319,.231,3],
             [25.727,19.923,13.928,4.18,.327,1],[23.366,29.071,12.558,4.116,.33,9]]
         const saplings=young.map(([u,v,h,w,d,s],i)=>{
            const [x,z]=project(u,v)
            return [x,(surface(u,v)??fallback(u,v))-.082,z,h,w,d,s,i*1.319]
         })
         trees.planted(saplings,{name:'Kinderberg',far:!K.near})
         yield
      }
      if(!K.near||!window.CityBotanical)return
      const beds=window.CityBotanical(k,{name:'Kinderberg · beds',seed:279942,fine:false})
      const R=k.rng(258152)
      function plant(u,v,w,h,j){
         const [x,z]=project(u,v)
         const y=surface(u,v)??fallback(u,v)
         beds.add(j?'laurel':'grass',x,y-.074,z,w,h,0xf7eed2,{foliage:j>1?'gold':undefined})
      }
      for(let j=0;j<19;j++){
         const v=4.497+j*1.117
         plant(20.359+.498*(R()-.5),v,1.391+.372*R(),.732+.328*R(),R()<.29?2:1)
         plant(20.031,v-.434,.714,.389,0)
      }
      yield
      for(let j=0;j<14;j++){
         const v=4.732+j*1.558
         plant(24.791+.762*R(),v,1.43,.937,1)
         if(j>4)plant(15.747-.418*R(),v+.943,1.498,1.298,j%2?2:1)
      }
      for(let j=0;j<32;j++){
         const a=j*2.3999,r=17.093+R()*2.96,u=cos(a)*r,v=sin(a)*r
         if(abs(v)<3.2||v>0&&u>12.566)continue
         const h=R()
         plant(u,v,.732+h*.691,.623+h*.72,1)
         plant(u+.41,v-.232,.689,.559,0)
      }
      for(let [u,v] of [[19.622,2.041],[20.32,2.237],[20.669,2.957],[19.783,3.619]]){
         plant(u,v,.786,.629,1)
      }
      yield
      beds.flush()
   }
   function* model(k,b,lod){
      const m=yield* surfaceKit(k,lod),K=kit(k,b,lod,m)
      yield* rockGarden(k,lod)
      yield* approaches(k,m,K)
      yield* pavilion(k,m,K)
      yield* arbor(k,m,K)
      yield* tables(k,m,K)
      yield* lendingRoom(k,m,K)
      yield* borders(k,m,K)
   }
   function build(k,b,lod=0){
      const steps=model(k,b,lod)
      function chess(){
         const until=performance.now()+1.127
         do{
            if(steps.next().done)return
         }while(!k.phases||performance.now()<until)
         k.phases(chess)
      }
      k.group(b.x,0,b.z,b.ry,chess)
   }
   return {bins:['1090303'],ignoreBins:['1090303'],lon:-73.97462654356372,lat:40.7691128066359,north:29,
      label:'Chess & Checkers House',absoluteY:true,w:83,depth:77,h:32,phased:true,phaseMid:true,phaseFar:true,
      nearRange:106,midRange:314,maskTree,maskFurniture,walk,block,groundDelta,seats,reach,prepareView,build}
 })()


 function build(k,b,lod=0){
   if(lod!==2&&!k.shared.parkSMat)schedule(k,'parkFilms',materials(k),m=>{k.shared.parkSMat=m})
   phases(k,function architecture(){construct(k,b,lod)})
 }
 // Walk-up spectators stand on the surveyed lawn behind the folding
 // shades. Attach only to the normal near-detail guest pool and budget.
 function clubGuest(j,t,d,turn,role){
   const [x,z]=rink[j],[u,v]=rink[j+1],a=atan2(z-v,u-x)
   const X=x+t*cos(a)-d*sin(a),Z=z-t*sin(a)-d*cos(a)
   return {x:X+170,z:Z+488,y:grade(X,Z)-.173,yaw:a+turn,role}
 }
 function construct(k,b,lod){
   const {box,group,rod,sphere,plane,T}=k,near=lod===0,far=lod===2,fine=near&&!k.eco,R=k.rng(87531)
   const M=far?{pigment:k.shared.parkSSilhouette||=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})}:k.shared.parkSMat
   const stone=far?0x918474:M.veneer,slate=far?0x5f6a76:M.slate,brick=far?0x915e4a:M.brick,oak=0x925036,tile=0xbcb09c,ivory=0xf0ddbb,bronze=0x343c39,green=0x385d53,gold=0xcc8c50,shadow=0x2b2921,sash=0x283d40
   const skin=(mat,draw)=>sheets(k,mat||M.pigment,draw)
   function cyl(x,y,z,r,u,h,m,n=10){
     const g=new T.CylinderGeometry(u,r,h,n),uv=g.attributes.uv
     if(m?.map)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*tau,uv.getY(i)*h)
     k.add(g,m,new T.Matrix4().makeTranslation(x,y+h/2,z))
   }
   function beam(a,b,r,col){
     const [x,y,z]=a,[u,v,w]=b,len=hypot(x-u,y-v,z-w)
     box((x+u)/2,(y+v)/2,(z+w)/2,r,r,len,col,atan2(u-x,w-z),-Math.asin((v-y)/len))
   }
   function sign(x,y,z,w,h,i,ry=0){
     if(!near)return
     group(x,y,z,ry,()=>skin(M.signs,q=>{
       const a=1-(i+.03)/8,b=1-(i+.97)/8
       const v=i?1:695/1024
       q([-w/2,-h/2,0,0,b],[w/2,-h/2,0,v,b],[w/2,h/2,0,v,a],[-w/2,h/2,0,0,a])
     }))
   }
   function frame(x,y,z,ry,w,h,t=ivory){
     group(x,y,z,ry,()=>{
       box(0,0,0,w,h,.09,sash)
       if(!near)return
       for(let s of [-1,1])box(s*w*.5,0,.05,.085,h+.088,.111,t)
       box(0,-h*.5,.052,w+.21,.125,.188,t)
       box(0,h*.5,.052,w+.21,.112,.166,t)
       if(fine){
         box(0,0,.071,.043,h,.049,t)
         for(let s of [-1,1])box(0,h*.156*s,.071,w,.041,.049,t)
       }
     })
   }
   function deck(q,p,color){
     // Triangulation on the terrain grid can wind either way. Up-facing
     // normals are important for the light's bias on these flat surfaces.
     for(let i=2;i<p.length;i++){
       const a=p[0],b=p[i-1],c=p[i]
       if((b[0]-a[0])*(c[2]-a[2])>(b[2]-a[2])*(c[0]-a[0]))q(a,c,b,null,color)
       else q(a,b,c,null,color)
     }
   }
   function ground(q,P,h,col){
     const pts=P.map(([x,z])=>[X+C*x+S*z,Z+C*z-S*x])
     function emit(poly){
       const p=poly.map(([u,v])=>{
         const [x,z]=local(u,v)
         return [x,terrain(u,v)+h,z]
       })
       deck(q,p,col)
     }
     if(terrain.polygon)terrain.polygon(pts,emit);else emit(pts)
   }
   function arsenal(){
     const x=-29.34,z=-452.422,y=grade(x,z)
     group(x,y,z,0,()=>{
       box(0,8.1,0,14.533,18.93,58.17,brick)
       box(0,1.15,0,14.793,4.053,58.533,stone)
       box(0,17.616,0,14.83,.281,58.62,tile)
       box(0,18.15,0,14.63,.851,58.36,brick)
       box(0,20.027,0,14.634,3.122,11.922,brick)
       box(0,21.668,0,15.214,.361,12.738,tile)
       for(let s of [-1,1])for(let a of [-1,1])for(let j of [0,1]){
         const X=6.251*s,Z=(j?28.08:6.021)*a,h=j?19.2:23.12
         group(X,0,Z,PI/8,()=>{
           cyl(0,-.981,0,2.737,2.654,h+.95,brick,8)
           cyl(0,h,0,2.78,2.784,.251,tile,8)
           if(!far){
             cyl(0,-1.22,0,2.77,2.751,4.331,stone,8)
             cyl(0,h-3.59,0,2.709,2.719,.136,tile,8)
             cyl(0,h-.524,0,2.775,2.773,.191,brick,8)
           }
         })
         if(near)for(let i=0;i<4;i++){
           const t=i*PI/2,u=sin(t),v=cos(t)
           if(s*u<-.5||v*a<-.5)continue
           for(let q=0;q<(j?3:4);q++){
             const y=5.917+4.33*q
             box(X+2.511*u,y,Z+2.511*v,.552,1.894,.123,tile,t)
             box(X+2.584*u,y,Z+2.584*v,.326,1.766,.035,sash,t)
           }
         }
       }
       if(!near)return
       cyl(0,21.443,0,.091,.062,7.82,bronze,6)
       skin(M.pigment,q=>{
         const p=(u,v)=>[u*3.695,29.048-1.951*v-.257*u+.081*sin(u*7),sin(u*9+v*.35)*.394+u*.679]
         for(let i=0;i<13;i++)for(let j=0;j<10;j++){
           const t=j/10,u=(j+1)/10,v=i/13,w=(i+1)/13
           q(p(t,v),p(u,v),p(u,w),p(t,w),j<4&&i<7?0x2e405b:i%2?0xf3efdc:0xa83330)
         }
       })
       for(let a of [1,-1]){
         group(0,0,0,a*PI*.5,()=>{
           for(let j=0;j<4;j++)for(let s of [-1,1])for(let y of [5.651,10.211,14.736])frame((10.439+j*4.44)*s,y,7.297,0,1.431,2.764,tile)
           for(let s of [-1,1]){
             frame(s*.788,4.581,7.299,0,1.356,2.764,oak)
             frame(s*.788,8.319,7.299,0,1.331,2.847,tile)
             frame(s*.788,13.581,7.299,0,1.38,4.763,tile)
             frame(s*.821,19.8,7.301,0,1.351,1.972,tile)
           }
           box(0,6.333,7.556,3.85,.322,.825,tile)
           const foot=grade(x+a*12.21,z)-y
           for(let j=0;j<20;j++){
             const u=foot+(20-j)*(3.224-foot)/20
             box(0,u-.432,7.225+(j+.5)*.24925,3.79,.864,.251,0xaaa799)
           }
           for(let s of [-1,1]){
             beam([s*1.77,4.271,7.39],[s*1.77,foot+1.082,12.224],.078,bronze)
             for(let j=0;j<5;j++)box(s*1.77,3.611-(3.224-foot)*j*.25,7.509+j*1.159,.071,1.166,.071,bronze)
             box(s*2.568,4.795,7.341,.664,.783,.122,shadow)
             box(s*2.568,5.031,7.42,.419,.051,.063,gold)
             for(let j=0;j<4;j++)box(s*2.568,4.837-j*.086,7.42,.491,.022,.063,gold)
             cyl(s*2.579,5.437,7.741,.161,.224,.428,0xffedbd,6)
             cyl(s*2.579,5.86,7.741,.279,.045,.143,bronze,6)
           }
           for(let s of [-1,1])beam([s*1.646,6.295,7.941],[0,5.83,7.941],.093,ivory)
           box(0,6.713,7.617,3.457,.235,.388,tile)
         })
       }
     })
   }
   function* zoo(){
     // The WCS entry pergola and the two covered garden walks share the
     // existing four leaf sprays. Wrap the corners and expose the rafters
     // through gaps in the canopy, rather than making a green roof plane.
     const rr=k.rng(77308)
     function vine(q,x,y,z,a,w,h,lean,id=0){
       const u=sin(a),v=cos(a),flip=rr()<.5?-1:1,twist=(rr()-.5)*.133
       const tint=[0xa2bc96,0x76916a,0x93ba6d,0x7a955d,0x9fad69][floor(rr()*5)]
       const pt=(s,d)=>[x+s*w*v+d*u*lean,y+d*(h+s*twist),z-s*w*u+d*v*lean,
           .25*(id+.5+.49*s*flip),h<0?.991-.982*d:.009+.982*d]
       q(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),tint)
     }
     function brace(x,y,z,X,Y,Z,d,c){
       const l=hypot(x-X,y-Y,z-Z)
       // Both ends disappear inside a cap and a beam.
       k.section((x+X)*.5,(y+Y)*.5,(z+Z)*.5,d,d,l,c,15,atan2(X-x,Z-z),-Math.asin((Y-y)/l))
     }
     const shell=(x,z,w,d,h,greenhouse=false)=>{
       const a=grade(x,z)
       k.section(x,a+h*.5-1.32,z,w,h+2.64,d,brick,51)
       box(x,a+h,z,w+.63,.34,d+.64,tile)
       if(greenhouse){
         const v=min(w,d)*.167
         skin(M.pigment,q=>{
           for(let j=0;j<4;j++){
             const a0=PI*.5*j,W=(j%2?d:w)*.5,D=(j%2?w:d)*.5
             const pt=(s,u)=>[x+s*(W-v*u)*cos(a0)+(D-v*u)*sin(a0),a+h+.184+u*2.766,z-s*(W-v*u)*sin(a0)+(D-v*u)*cos(a0)]
             q(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),0x65827f)
             if(near)for(let i=0,n=ceil(W/.77);i<=n;i++)beam(pt(2*i/n-1,0),pt(2*i/n-1,1),.097,ivory)
           }
         })
         box(x,a+h+2.941,z,w-2*v,.184,d-2*v,0x425252)
         if(near)for(let i=0;i<4;i++)box(x-3+i*2,a+h+3.306,z,.797,.588,.981,0x736d62)
       }
       if(!near)return
       k.section(x,a+.255,z,w+.16,1.73,d+.16,stone,55)
       for(let [L,u,v,r] of [[w,x,z+d*.5,0],[w,x,z-d*.5,PI],[d,x+w*.5,z,PI*.5],[d,x-w*.5,z,-PI*.5]]){
         group(u,a,v,r,()=>{
           const n=clamp(floor(L/4),1,7)
           for(let j=0;j<n;j++){
             const X=L*((j+.5)/n-.5)
             const tint=[0x2c4040,0x373e3c,0x354846,0x253639][(j+n)&3]
             k.section(X,h*.547,.036,2.281,h*.469,.148,tint,19)
             k.section(X,h*.307,.143,2.56,.164,.247,tile,31)
             k.section(X,h*.792,.136,2.46,.122,.234,ivory,31)
             k.section(X,h*.534,.114,.105,h*.459,.081,green,19)
             k.section(X,h*.614,.127,2.33,.103,.081,green,31)
             k.section(X,h*.752,.114,2.281,h*.041,.003,0x253331,16)
           }
         })
       }
     }
     shell(-119.9,-402.6,32.05,32.48,6.67,true)
     shell(-120.1,-374.3,14.31,26.16,5.48)
     shell(-76.5,-510.7,36.09,17.837,5.24)
     shell(-111.7,-495.42,19.37,15.941,4.56)
     shell(-21.38,-503.856,26.67,10.877,6.137)
     shell(-21.21,-401.338,26.02,10.19,6.38)
     yield
     shell(-74.99,-398.314,20.4,7.754,4.725)
     shell(-30.09,-373.45,6.16,23.388,4.14)
     shell(-94.23,-392.7,8.18,15.095,4.64)
     shell(-80.36,-367.74,49.71,7.728,4.777)
     shell(-60.31,-373.41,12.17,19.14,5.1)
     shell(-97.4,-343.11,17.35,6.72,3.47)
     yield
     // The public walk follows the Arsenal. Garden lanes connect the
     // two side galleries through the glass-roofed viewing court.
     function gallery(x,z,ry,L,n){
       const a=grade(x,z),t=3.557
       group(x,a,z,ry,()=>{
         for(let s of [-1,1]){
           box(0,t,2.318*s,L+.21,.361,.399,ivory)
           box(0,t+.791,1.318*s,L+.38,.115,2.931,0x68817a,0,.454*s)
           if(near)for(let i=0;i<=n*3;i++)brace(-L/2+i*L/(n*3),t+.239,s*2.496,-L/2+i*L/(n*3),t+1.469,0,.088,ivory)
         }
         box(0,t+1.442,0,L+.496,.169,.298,ivory)
         for(let j=0;j<=n;j+=near?1:2)for(let s of [-1,1]){
           const u=(j/n-.5)*L
           k.section(u,t*.5-.75,s*2.279,.339,t+1.5,.342,0xb6c2ad,51)
           if(!near)continue
           k.section(u,t-.31,s*2.279,.573,.273,.556,ivory,59)
           k.section(u,t-.516,s*2.279,.442,.144,.461,0x719185,51)
           for(let d of [-1,1])brace(u,t-1.155,s*2.266,u+d*.845,t-.147,s*2.266,.087,0x567d71)
         }
         if(!near)return
         // Garden-facing climbing roses, plus layered perennials behind
         // the west colonnade. Keep the covered aisle and the central and
         // cross walks open. Root every spray in the local survey grade.
         const c=cos(ry),s=sin(ry)
         const side=(-74-x)*s+(-452.5-z)*c>0?1:-1
         const at=(u,v)=>grade(x+c*u+s*v,z-s*u+c*v)-a
         skin(M.leaf,q=>{
           for(let j=0;j<=n;j++){
             const u=L*(j/n-.5),top=t+.071,v=side*2.489
             const bottom=at(u,v)-.112
             if(j%4!==2){
               const h=top-bottom
               for(let d=0;d<7;d++){
                 const b=d*.841+j+.31*rr()
                 vine(q,u+.19*sin(b),bottom+h*d/7,v+.132*cos(b),
                   b,.237+.151*rr(),h*.225,.105,d%3===0?2:1)
               }
               for(let d=-3;d<=3;d++){
                 const X=u+d*.43,drip=.489+rr()*(1.013-.261*abs(d))
                 if(abs(X)>L*.5+.22)continue
                 vine(q,X,top+.133,v+.112*side,.516*(rr()-.5),.323+.193*rr(),
                   -drip,side*(.113+.073*rr()),d%2===0?0:1)
               }
             }
             for(let m=0;m<5;m++){
               const X=u+.638*(rr()-.5),Z=v+side*.229
               vine(q,X,at(X,Z)-.079,Z,m*1.244,.326,.555+.583*rr(),.217,m%2?3:1)
             }
           }
           if(x> -110||L<60)return
           for(let j=0;j<n;j++){
             if(j%4===1||j===6)continue
             for(let p=0;p<8;p++){
               const U=L*((j+.183+p*.09)/n-.5),V=-3.133-.512*rr()
               const H=.98+.559*rr()+.572*sin(p*.451)
               for(let r=0;r<3;r++)vine(q,U,at(U,V)-.188,V,r*1.074+.25*rr(),.518,H,.169,r%2)
             }
           }
         })
       })
     }
     if(!far){
       gallery(-77.18,-498.267,0,49.16,9)
       gallery(-77.18,-406.643,0,49.16,9)
       gallery(-53.927,-491.51,PI*.5,17.46,4)
       gallery(-53.927,-415.79,PI*.5,17.46,4)
       gallery(-112.56,-452.56,PI*.5,67.95,12)
       gallery(-102.53,-485.25,PI*.25,15.31,3)
       gallery(-102.53,-419.779,-PI*.25,15.31,3)
       sign(-75.154,18.146,-501.362,10.849,1.211,6)
       sign(-102.49,18.336,-401.574,8.34,.91,5,PI*.5)
       sign(-30.25,17.303,-375.443,5.34,.951,7,-PI*.5)
       sign(-73.74,17.19,-406.35,8.52,.917,4,PI)
     }
     yield
     for(let [x,z] of [[-13.602,-503.83],[-14.31,-401.165]]){
       const a=grade(x,z)
       cyl(x,a-1.61,z,6.967,6.967,9.34,brick,8)
       cyl(x,a+7.734,z,7.21,7.243,.26,tile,8)
       cyl(x,a+7.994,z,7.049,1.36,1.762,green,8)
     }
     if(!far){
       // Outer garden railing. Three gates enter the central court.
       for(let [x,z,w,a] of [[-52.34,-470.86,25.42,PI/2],[-52.34,-435,24.73,PI/2],[-55.07,-411.587,8.63,PI/2]]){
         // The north wall climbs 1.19 m. Step the coping between bays
         // and keep both entrance planters on the first level.
         const n=near?ceil(w/4.144):1,L=w/n
         for(let i=0;i<n;i++){
           const u=L*(i+.5)-w*.5,y=grade(x,z-u)
           group(x,y,z-u,a,()=>{
             k.section(0,-.404,0,L,1.46,.617,brick,51)
             box(0,.312,0,L-.018,.116,.69,tile)
             box(0,1.561,0,L-.009,.077,.085,bronze)
             if(!near)return
             const m=ceil(L/.242)
             for(let j=0;j<m;j++)
               k.section((j/(m-1)-.5)*(L-.17),.966,0,.037,1.217,.043,bronze,51)
             box(0,.568,0,L-.009,.063,.074,bronze)
           })
         }
       }
       const y=grade(-52,-452.52)
       group(-52.47,y,-452.52,PI*.5,()=>{
         // Above the ticket walk. The zoo's welcome guide (pp. 2,5)
         // shows brick pedestals, a slatted timber top and hanging sign.
         const wood=0x5c4936,cap=0xc1b29e,iron=0x2d3531
         for(let s of [-1,1]){
           const u=s*5.238
           k.section(u,1.528,0,.981,4.912,.975,brick,51)
           box(u,4.002,0,1.195,.258,1.178,cap)
           if(near){
             k.section(u,.203,0,1.021,.598,1.024,stone,55)
             k.section(u,3.822,0,1.087,.106,1.082,0x9b8d77,59)
             // A pair of folded iron leaves lies against the garden wall,
             // outside the clear passage. Small glazed planters face east.
             for(const y of [1.014,2.422])box(s*7.194,y,.258,2.962,.079,.067,iron)
             for(let j=0;j<17;j++)
               k.section(s*(5.813+.173*j),1.717,.256,.035,1.396,.047,iron,51)
             k.section(s*6.616,.613,.363,1.321,.482,.241,0x335b68,59)
             k.section(s*6.616,.863,.359,1.381,.091,.273,0x638482,55)
             k.section(s*6.616,.913,.359,1.32,.019,.243,0x382f22,4)
           }
         }
         for(let s of [-1,1])box(0,4.254,s*.334,13.36,.278,.23,wood)
         if(!near){
           box(0,4.483,0,13.16,.201,4.418,0x4b6140)
           box(0,3.453,1.631,6.093,1.028,.16,green)
           return
         }
         for(let j=-8;j<=8;j++)
           box(.776*j,4.476,0,.19,.233,4.698,j%3?0x725943:0x654e39)
         for(let j=-3;j<=3;j++)box(0,4.618,j*.699,13.24,.112,.129,wood)
         for(let s of [-1,1]){
           for(const side of [-.334,.334])brace(4.751*s,3.214,side,3.917*s,4.242,side,.118,wood)
           box(2.334*s,4.205,1.631,.063,.678,.064,iron)
           box(2.334*s,4.389,1.631,.243,.086,.132,iron)
         }
         box(0,3.453,1.631,6.093,1.028,.16,0x1d2a24)
         sign(0,3.453,1.721,5.986,.968,0)
         sign(0,3.453,1.541,5.986,.968,0,PI)
         function direction(x,y,w,h,L,R){
           k.section(x,y,.548,w+.071,h+.071,.136,iron,31)
           skin(M.signs,q=>{
             const p=(s,t)=>[x+s*w*.5,y+t*h*.5,.622,(s<0?L:R)/1024,1-(64-59*t)/1024]
             q(p(-1,-1),p(1,-1),p(1,1),p(-1,1))
           })
         }
         direction(-5.238,1.841,.868,.772,702,828)
         direction(5.387,1.869,1.622,1.041,836,1020)
         skin(M.leaf,q=>{
           for(let j=0;j<68;j++){
             const x=(rr()-.5)*12.741,z=(rr()-.5)*3.427
             if(abs(x)<1&&rr()<.64)continue
             vine(q,x,4.539,z,.891*rr(),.431,.362+.256*rr(),.352,j%2)
           }
           for(const s of [-1,1]){
             for(let j=0;j<28;j++){
               const x=(j-13.5)*.457
               const l=abs(x)>3.2?.496+.641*rr():.111+.204*rr()
               vine(q,x,4.792,2.19*s,.246*(rr()-.5),.216+.189*rr(),-l,s*(.211+.176*rr()),j%2)
             }
             for(let j=0;j<12;j++){
               const X=(3.51+.247*j)*s
               vine(q,X,4.613,2.084,.703*(rr()-.5),.337,-.422-.594*rr(),.243,j%2)
               vine(q,X,4.468,.618,.354,.427,-.668*rr()-.281,.064,j%2)
             }
             for(let j=0;j<17;j++){
               const a=rr()*6.283,y=2.606+1.799*rr()
               vine(q,s*5.238+.552*sin(a),y,.582*cos(a),a,.25+.134*rr(),.377+.261*rr(),.133,j%2)
             }
             for(let j=0;j<8;j++)
               vine(q,s*6.616+.154*(j-3.5),.916,.353,.56*(rr()-.5),.189,.331+.214*rr(),.133,j%3?3:0)
           }
         })
       })
     }
   }
   function courtShelter([x,z,t],id){
     // Lightweight canvas at courtside, open in the direction of play.
     const c=cos(t),s=sin(t),y=grade(x,z)+.041
     const floorAt=(u,v)=>grade(x+c*u+s*v,z-s*u+c*v)+.041-y
     group(x,y,z,t,()=>{
       const W=1.98,D=1.56,linen=0xe4dcc9,canvas=0xfff6df
       const corners=[[-W,-D],[W,-D],[W,D],[-W,D]]
       skin(M.pigment,q=>{
         for(let i=0;i<4;i++){
           const [u,v]=corners[i],[a,b]=corners[(i+1)%4]
           const top=[u,2.358,v],next=[a,2.358,b],r=[u*.21,3.06,0]
           if(i%2)q(next,top,r,null,linen)
           else q(next,top,r,[a*.21,3.06,0],canvas)
           q(top,next,[a,2.165,b],[u,2.165,v],0xe8dcc0)
           if(!near)continue
           box(u*.94,1.179,v*.94,.057,2.37,.057,0x3b3a2b)
           // Fan folds gather into a narrow tie then flare below it.
           const x=u*.94,z=v*.94,h=floorAt(x,z)
           for(let axis=0;axis<2;axis++)for(let j=0;j<5;j++){
             const U=(a,w,b)=>[x-(axis?.066:b*w/5)*Math.sign(u)+.033*sin(b*PI*.8),
               a,z-(axis?b*w/5:.066)*Math.sign(v)+.033*cos(b*PI*.8)]
             const tint=j%2?0xe9e0c9:0xfff8e9
             q(U(2.261,.574,j),U(2.261,.574,j+1),U(.895,.132,j+1),U(.895,.132,j),tint)
             q(U(.895,.132,j),U(.895,.132,j+1),U(h+.023,.309,j+1),U(h+.023,.309,j),linen)
           }
           box(x*.961,.894,z*.956,.193,.067,.178,0xd1c69f)
         }
       })
       if(!near)return
       for(let d of [-1,1]){
         const x=1.296*d
         box(x,.283,-.31,.75,.213,2.053,0x9b7650)
         box(x,.447,-.31,.703,.139,2.071,0xe6ded1)
         box(x+d*.342,.692,-.31,.136,.519,2.053,linen)
         for(let v of [-1.127,.538]){
           const h=floorAt(x,v)
           box(x,(.21+h)*.5,v,.549,.229-h,.135,bronze)
         }
         if(fine)box(x,.683,-.885,.52,.326,.211,id%2?0x246894:0x6ba3aa,-d*.233,.12)
       }
       box(0,.227,-.611,.68,.428,.918,0x75563b)
       box(0,.451,-.611,.844,.082,1.107,0xae8a61)
       if(fine){
         for(let d of [-1,1])cyl(.206*d,.49,-.746+.147*d,.049,.058,.147,0xe6e5dd,6)
         const x=(id%2?-1:1)*1.296
         box(x,.665,.221,.425,.272,.552,id%3?0x252d3d:0xa33c23,.148)
         box(x,.66,.2,.45,.3,.037,0xe2d3b9,.148)
         box(x,.834,.209,.167,.036,.048,bronze)
       }
     })
   }
   function eastMarquee(){
     const pad=[[-5.973,-3.033],[5.973,-3.033],[5.973,3.033],[-5.973,3.033]].map(a=>tentWorld(...a))
     skin(M.path,q=>{
        ground(q,pad,.057,0x92908d)
        for(let i=0;i<4;i++){
           const a=pad[i],b=pad[(i+1)%4]
           const edge=(s,t)=>{
              const x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s
              return [x,grade(x,z)+t,z]
           }
           for(let j=0;j<9;j++){
              const u=j/9,v=(j+1)/9
              q(edge(u,.057),edge(v,.057),edge(v,-.25),edge(u,-.25),0x666c6d)
           }
        }
     })
     const y=grade(marqueeX,marqueeZ)+.057
     const base=(x,z)=>grade(...tentWorld(x,z))+.057-y
     group(marqueeX,y,marqueeZ,marqueeYaw,()=>{
       const cream=0xf1ebdc,white=0xe7e7df,steel=0x8c918c,sea=0x315359
       const eave=2.982,peak=3.988
       skin(M.pigment,q=>{
          for(let i=0;i<3;i++){
             const x=tentColumns[i],u=tentColumns[i+1]
             for(let side of [-1,1]){
                const z=side*2.967
                const cloth=(d,t)=>{
                   const p=x+(u-x)*d,h=eave+(peak-eave)*t
                   return [p,h-.039*sin(d*PI)*sin(t*PI),z*(1-t)]
                }
                const n=near?4:1
                for(let j=0;j<n;j++)for(let m=0;m<n;m++){
                   const d=j/n,b=(j+1)/n,t=m/n,v=(m+1)/n
                   q(cloth(d,t),cloth(b,t),cloth(b,v),cloth(d,v),side>0?white:cream)
                }
                q([x,eave,z],[u,eave,z],[u,eave-.269,z],[x,eave-.269,z],0xede8da)
             }
          }
          for(let side of [-1,1]){
             const x=side*5.804
             q([x,eave,-2.967],[x,eave,2.967],[x,peak,0],null,0xece5d6)
             q([x,eave,-2.967],[x,eave,2.967],[x,eave-.241,2.967],[x,eave-.241,-2.967],white)
          }
          if(!near)return
          for(let j=0;j<24;j++){
             const fold=(a,s)=>[-4.623+8.022*a/24,s?2.818:-.037,-2.837+.084*sin(a*.5*PI)]
             q(fold(j,0),fold(j+1,0),fold(j+1,1),fold(j,1),j%3?cream:0xe2dbcd)
          }
       })
       for(let x of tentColumns){
          box(x,eave-.094,0,.057,.057,5.821,steel)
          for(let s of [-1,1]){
             const z=2.874*s,b=base(x,z)
             box(x,(b+eave)*.5,z,.079,eave-b,.086,steel)
             if(!near)continue
             beam([x,eave-.056,z],[x,peak-.087,0],.046,white)
             beam([x,eave-.599,z],[x,eave-.109,z-s*.61],.036,steel)
             box(x,b+.047,z,.196,.074,.224,bronze)
             const sign=x>0?-1:1
             skin(M.pigment,q=>{
                for(let j=0;j<8;j++){
                   const end=(i,h,w)=>[x+sign*w*i/8,h,z+.047*sin(i*1.86)+.072*s]
                   q(end(j,eave-.233,.466),end(j+1,eave-.233,.466),end(j+1,1.339,.116),end(j,1.339,.116),j%2?cream:white)
                   q(end(j,1.339,.116),end(j+1,1.339,.116),end(j+1,b+.069,.325),end(j,b+.069,.325),0xe2dacd)
                }
             })
             box(x+sign*.067,1.329,z+s*.067,.182,.067,.178,sea)
          }
       }
       if(!near)return
       box(-.623,.541,-1.578,4.936,1.047,.824,0x257498)
       box(-.623,1.081,-1.574,4.997,.079,.921,0xc6ab7e)
       box(-.627,.111,-1.143,4.946,.154,.058,sea)
       courtSign(-.629,.598,-1.128,2.472,.612)
       for(let s of [-1,1]){
          const x=s<0?-4.846:3.412,b=base(x,-.643),h=b+.469
          box(x,b+.234,-.663,.796,.464,2.597,0x927152)
          box(x,h+.049,-.659,.72,.142,2.602,0xe1dbcc)
          box(x+s*.355,h+.263,-.665,.136,.486,2.605,white)
          for(let j of [-1,1])box(x,h+.17,-.684+j*1.18,.786,.272,.127,cream)
          box(x+s*.119,h+.251,-1.13,.23,.378,.462,0x246696,.221,-.065)
       }
       for(let x of [-2.017,.752]){
          box(x,1.332,-1.601,.722,.433,.471,0x255c7a)
          box(x,1.576,-1.603,.746,.079,.495,white)
          box(x,1.459,-1.352,.127,.087,.046,steel)
       }
       for(let j=0;j<5;j++)cyl(-.737+j*.158,1.118,-1.314,.043,.053,.163,cream,7)
       for(let x of [-3.519,3.398]){
          cyl(x,eave+.062,0,.009,.009,.901,bronze,5)
          sphere(x,2.963,0,.094,.107,.094,ivory)
       }
     })
   }
   // The blue entry panels share an atlas with the round net cards.
   // Keep both sets opaque so the weave and passing ball can depth-test.
   function courtLabels(){
     if(M.pickle)return
     const map=k.tex(512,256,(c,w,h)=>{
       c.fillStyle='#137fb2';c.fillRect(0,0,w,128)
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffdf6'
       c.font='italic bold 96px Arial';c.fillText('CityPickle',256,68,447)
       c.fillStyle='#f9f8f3';c.fillRect(0,128,w,128)
       for(let j=0;j<14;j++){
         const x=32+j%7*64,y=160+floor(j/7)*64
         c.lineWidth=1.61;c.strokeStyle='#4282aa'
         c.beginPath();c.arc(x,y,26.7,0,tau);c.stroke()
         c.fillStyle='#126696';c.font='italic bold 35px Arial';c.fillText(String(j+1),x,y+2,42)
       }
     },true)
     M.pickle=new T.MeshLambertMaterial({map,side:T.DoubleSide})
   }
   function courtSign(x,y,z,w,h,a=0){
     group(x,y,z,a,()=>skin(M.pickle,q=>{
       q([-w/2,-h/2,0,0,.508],[w/2,-h/2,0,1,.508],[w/2,h/2,0,1,.995],[-w/2,h/2,0,0,.995])
     }))
   }
   function netFittings(){
     const dark=0x20262c
     skin(M.pickle,q=>{
       for(let [j,[x,z]]of courts.entries()){
          function point(u,y,v){
            const [X,Z]=toCourt(x+u,z+v);return [X,grade(X,Z)+y,Z]
          }
          for(const s of [-1,1]){
             const p=s*3.391
             // Portable frame with transverse feet, casters, low brace
             // and the webbing which sets the dip in the central tape.
             beam(point(p,.133,-.386),point(p,.133,.386),.051,dark)
             if(s<0)beam(point(p,.134,0),point(-p,.134,0),.043,dark)
             if(s<0)beam(point(0,.145,.002),point(0,.882,.002),.032,0xd8dad8)
             if(fine)for(let side of [-1,1]){
               const f=point(p,.095,.331*side)
               const axis=.032
               rod(f[0]-ca*axis,f[1],f[2]-sa*axis,f[0]+ca*axis,f[1],f[2]+sa*axis,.036,dark,6)
             }
             // Read from outside the court as well as the court itself.
             // Offset from the transparent mesh by 18 mm to prevent shimmer.
             const a=32+j%7*64,b=160+floor(j/7)*64
             const p0=(t,r=1)=>{
               const u=cos(t)*r,v=sin(t)*r
               return [...point(-2.984+s*.181*u,.686+.181*v,.018*s),(a+30*u)/512,1-(b-30*v)/256]
             }
             const centre=p0(0,0),count=fine?20:12
             for(let i=0;i<count;i++)q(centre,p0(i*tau/count),p0((i+1)*tau/count))
          }
       }
     })
   }
   // The grass beyond the straight dasher boards is outside every court.
   // Hang the fabric from the uprights so both sides still have a full aisle.
   function clubRail(){
     const blue=0x137fb2,frame=0x455b61,marine=0x11577c
     function sideline(j,draw){
       const [x,z]=rink[j],[u,v]=rink[j+1],L=hypot(x-u,z-v),h=grade(x,z)
       const rise=(grade(u,v)-h)/L // same chord as beam atop the boards
       group(x,h,z,atan2(z-v,u-x),()=>draw(rise))
     }
     function shelter(m,slope){
       group(m,slope*m,-.118,0,()=>{
         const W=2.207,D=2.594,H=2.601
         // Split the hipped canvas at the seams. Each panel pulls down
         // slightly between the ribs and the short valance follows it.
         const eaves=[[-W,.131],[W,.131],[W,-D],[-W,-D]]
         skin(M.pigment,q=>{
           for(let i=0;i<4;i++){
             const [a,b]=eaves[i],[c,d]=eaves[(i+1)%4]
             const P=(t,h=0)=>[a+(c-a)*t,H-(t===.5?.081:0)+h,b+(d-b)*t]
             const A=[a*.301,H+.776,-1.19],B=[c*.301,H+.776,-1.19]
             const C=[0,H+.748,-1.19]
             if(i%2){
               q(P(0),P(.5),A,null,0xe7deca)
               q(P(.5),P(1),A,null,0xede5d4)
             }else{
               q(P(0),P(.5),C,A,0xfffbed)
               q(P(.5),P(1),B,C,0xf9f4e6)
             }
             for(let t of [0,.5]){
               q(P(t),P(t,-.178),P(t+.5,-.178),P(t+.5),0xece6d9)
               if(near)q(P(t,-.178),P(t,-.227),P(t+.5,-.227),P(t+.5,-.178),marine)
             }
           }
         })
         for(let d of [-1,1]){
           const p=d*(W-.182)
           k.section(p,H*.5-.162,0,.087,H+.324,.092,frame,51)
           if(!near)continue
           box(p,.572,0,.168,.944,.17,0x688087)
           beam([p,2.106,0],[p,2.421,-1.158],.063,frame)
           box(p,2.439,-1.262,.069,.081,2.604,0x78817b)
           const crown=[.624*d,3.366,-1.19]
           beam([p,2.457,.029],crown,.049,0xa19c88)
           beam([p,2.433,-2.535],crown,.049,0xa19c88)
           // Folded and tied back, never curtains across the walk.
           skin(M.pigment,q=>{
             const F=(i,y,w)=>[p-d*i*w/4,y,.028+.031*(i%2)]
             for(let i=0;i<4;i++){
               const c=i%2?0xfff7e6:0xc9bfa9
               q(F(i,2.442,.486),F(i+1,2.442,.486),F(i+1,1.393,.132),F(i,1.393,.132),c)
               q(F(i,1.393,.132),F(i+1,1.393,.132),F(i+1,.965,.268),F(i,.965,.268),c)
             }
           })
           box(p-d*.053,1.383,.018,.203,.073,.132,marine)
         }
         if(near){
           box(0,2.424,-2.511,W*1.947,.081,.132,frame)
           box(0,2.457,.069,W*1.97,.077,.113,frame)
         }
       })
     }
     function flag(m,rise,lean){
       group(m,m*rise,-.081,0,()=>{
         // The long wordmark is part of the billowing cloth, not a flat
         // decal through it. Share the court numbers' atlas at close range.
         const point=(i,r)=>{
           const u=i/4
           return [.66*r+.076*u,4.193-2.53*u,-.028*r+lean*r*sin(6.08*u+.39)]
         }
         skin(near?M.pickle:M.pigment,q=>{
           const F=(i,r)=>[...point(i,r),i/4,.508+.487*r]
           for(let i=0;i<4;i++)q(F(i,0),F(i+1,0),F(i+1,1),F(i,1),near?0xffffff:blue)
         })
         skin(M.pigment,q=>{
           const tip=[.01,4.727,0],a=[.423,4.645,.037],b=[.591,4.503,.058]
           q(point(0,0),point(0,1),b,a,blue)
           q(point(0,0),a,tip,null,blue)
           q(point(4,0),[.114,1.281,-.012],point(4,1),null,0x3ab3c4)
         })
         beam([.105,.381,0],[0,4.735,0],.046,0x233542)
         if(near)box(.095,.641,.003,.092,.753,.093,marine)
       })
     }
     function banner(m,rise){
       if(!near)return
       const P=(u,h,d=.064)=>[m+u,.611+h+rise*(m+u),d]
       skin(M.pickle,q=>{
         const F=(s,t)=>[...P(s*1.338,t*.337),s>0?1:0,t>0?.995:.508]
         q(F(-1,-1),F(1,-1),F(1,1),F(-1,1))
       })
       skin(M.pigment,q=>{
         for(let d of [-1,1]){
           const i=1.338*d,l=1.763*d,e=2.031*d
           q(P(i,-.337),P(l,-.323,.093),P(l,.337,.048),P(i,.337),blue)
           q(P(l,-.323,.093),P(e,-.352,.041),P(e,.351,.038),P(l,.337,.048),0x1474a0)
         }
       })
     }
     sideline(23,r=>flag(1.46,r,.121))
     sideline(24,r=>{shelter(4.333,r);flag(7.83,r,.078);banner(10.402,r)})
     sideline(25,r=>{shelter(4.605,r);banner(4.605,r);flag(8.405,r,.137)})
     sideline(27,r=>{shelter(3.338,r);banner(3.338,r)})
     sideline(28,r=>flag(1.11,r,.085))
   }
   function* wollman(){
     if(!far)skin(M.courtPaint,q=>ground(q,rink,.053,0xffffff))
     else skin(M.pigment,q=>{
       ground(q,rink,.041,0xa6aaac)
       for(let [x,z] of courts){
         const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>world(...toCourt(x+u*3.8595,z+v*7.845)))
         const emit=poly=>{
           const Q=poly.map(([a,b])=>{
             const [u,v]=local(a,b),t=(u+271)*ca+(v+333)*sa-x,d=(v+333)*ca-(u+271)*sa-z
             return [u,terrain(a,b)+.063,v,t/7.719+.5,d/15.69+.5]
           })
           deck(q,Q,0x3466a0)
         }
         if(terrain.polygon)terrain.polygon(pts,emit);else emit(pts)
       }
     })
     yield
     if(near)skin(M.mesh,q=>{
       for(let [x,z] of courts){
         const u=x-3.391,v=x+3.391
         const P=(x,h,l)=>{const [a,b]=toCourt(x,z);return [a,grade(a,b)+h,b,l,h]}
         for(let s of [u,v])beam(P(s,.038,0),P(s,1.005,0),.056,bronze)
         for(let a of [-1,1]){
           const t=x+a*3.391
           q(P(t,.145,3.718),P(x,.145,0),P(x,.894,0),P(t,.956,3.718))
           beam(P(x,.885,0),P(t,.959,3.7),.047,0x20262c)
         }
       }
     })
     yield
     if(!far){
       for(let j=0;j<rink.length;j++){
         const [x,z]=rink[j],[u,v]=rink[(j+1)%rink.length]
         const h=grade(x,z),H=grade(u,v),d=hypot(u-x,v-z)
         const gate=j===12||j===17||j===26
         box(x,h+.462,z,.115,1.194,.115,0x596066)
         skin(M.pigment,q=>{
           const edge=(a,b,d)=>[a,grade(a,b)+d,b]
           q(edge(x,z,.044),edge(u,v,.044),edge(u,v,-.264),edge(x,z,-.264),0x5c5f5a)
           if(gate)return
           // The summer enclosure retains the winter white dasher
           // boards, their gold kick plates and rounded top rails.
           function course(lo,hi,col){
             q(edge(x,z,lo),edge(u,v,lo),edge(u,v,hi),edge(x,z,hi),col)
           }
           course(.044,.216,0xdba61f)
           course(.216,1.009,j%3?0xe8e8e4:0xe2e0db)
           beam([x,h+1.015,z],[u,H+1.015,v],.083,0x374151)
           if(near)for(let i=1,n=ceil(d/2.638);i<n;i++){
             const t=i/n
             box(x+(u-x)*t,h+(H-h)*t+.572,z+(v-z)*t,.042,.847,.042,0xb7bdbc)
           }
         })
       }
       yield
       for(let i=0;i<cabins.length;i++){
         if(i%2===0)yield
         courtShelter(cabins[i],i)
       }
     }
     if(!far){
       // Stitch a concave terrace with triangles before clipping to the
       // relief grid. Keep the gate at the end of the broad north aisle.
       skin(M.path,q=>{
         const faces=T.ShapeUtils.triangulateShape(apron.map(([x,z])=>new T.Vector2(x,z)),[])
         for(let t of faces)ground(q,t.map(i=>apron[i]),.016,0x8a929a)
         for(let [a,b] of [[apron[0],apron.at(-1)],[apron[11],apron[12]]]){
           const p=(v,d)=>[v[0],grade(...v)+d,v[1]]
           q(p(a,.016),p(b,.016),p(b,-.214),p(a,-.214),0x98918a)
         }
       })
     }
     // The independently streamed clubhouse owns both levels of the
     // pavilion. Keep the entry gate and banners with the court lines.
     if(near){
       yield
       courtLabels()
       yield
       netFittings()
     }
     if(far)return
     yield
     eastMarquee()
     yield
     clubRail()
     if(near){
       yield
       const [[x,z],[u,v]]=rink.slice(17,19),L=hypot(x-u,z-v)
       group((x+u)*.5,grade(x,z),(z+v)*.5,atan2(z-v,u-x),()=>{
         for(let d of [-1,1]){
           box(d*L*.5,1.886,0,.116,3.776,.114,0x292d35)
           box(d*L*.5,3.771,0,.15,.071,.15,0x5d5e58)
         }
         for(let y of [2.487,3.698])box(0,y,0,L,.071,.079,0x252e36)
         box(0,3.081,0,L-.094,1.188,.042,0x137fb2)
         for(let s of [-1,1])courtSign(0,3.084,s*.038,4.682,1.168,s<0?PI:0)
       })
       for(let j of [15,19]){
         const [x,z]=rink[j],[u,v]=rink[j+1],L=hypot(u-x,v-z)
         group((x+u)*.5,grade(x,z)+.658,(z+v)*.5,atan2(z-v,u-x),()=>{
           box(0,0,0,L*.762,.68,.048,0x137fb2)
           for(let s of [-1,1])courtSign(0,0,s*.033,2.696,.673,s<0?PI:0)
         })
       }
     }
     if(!near)return
     for(let [x,z] of [[-316,-352],[-298,-364],[-262,-371],[-244,-353],[-240,-323],[-274,-301],[-304,-323]]){
       const y=grade(x,z),a=atan2(-271-x,-333-z)
       group(x,y,z,a,()=>{
         cyl(0,-.21,0,.147,.069,10.431,0x607567,8)
         box(0,10.052,0,2.861,.138,.141,0x42564e)
         for(let d of [-1,1])beam([0,9.465,0],[d*1.164,10.055,0],.077,0x546c67)
         skin(M.pigment,q=>{
           for(let i=-2;i<=2;i++){
             const a=.543-.036*abs(i),S=sin(a),C=cos(a),x=i*.534
             const P=(t,v,d)=>[x+t,10.245+C*v-S*d,.099+S*v+C*d]
             box(x,10.245,.099,.476,.418,.227,0x434f50,0,a)
             q(P(-.191,-.163,.121),P(.191,-.163,.121),P(.191,.151,.121),P(-.191,.151,.121),i%2?0xeee4c6:0xe5ede8)
             q(P(-.239,.199,.227),P(.239,.199,.227),P(.239,.199,.097),P(-.239,.199,.097),0x546666)
           }
         })
       })
     }
   }
   function walks(){
     if(far)return
     // An edged brick apron carries the public walk to the east gate.
     // The original pale centre strip ended abruptly on the asphalt.
     const strip=(q,x,X,z,Z,c)=>{
       // Crown the central strip at the existing walking height. Thin
       // shoulders return to the paving grade outside the capsule.
       const pt=([u,y,v])=>[u,y-.014*clamp((hypot(max(0,u+48),v+452.52)-1.497)/.121),v]
       ground((a,b,c,d,t)=>q(pt(a),pt(b),pt(c),d?pt(d):null,t),[[x,z],[X,z],[X,Z],[x,Z]],.027,c)
     }
     const bands=(q,x,X,c)=>{
       const cuts=[-454.841,-454.132,-454.021,-453.621,-451.419,-451.019,-450.908,-450.199]
       for(let j=1;j<cuts.length;j++)strip(q,x,X,cuts[j-1],cuts[j],c)
     }
     skin(M.brick,q=>{
       bands(q,-59,-48,0xcdbeb1)
       bands(q,-48,-47.271,0xcdbeb1)
     })
     skin(M.path,q=>{
       for(let s of [-1,1]){
         const z=-452.52+s*2.321
         strip(q,-59,-47.271,z,z+.107*s,0x7f796b)
         strip(q,-59,-47.271,z+.107*s,z+.481*s,0xb1a999)
         for(let [a,b,c] of [[-47.271,-47.133,0x807869],[-47.133,-46.8,0xb1a999]])
           strip(q,a,b,z,z+.481*s,c)
       }
       bands(q,-47.271,-47.133,0x807869)
       bands(q,-47.133,-46.8,0xb1a999)
       for(let line of paths){
         if(line===paths[2])continue
         let prev
         for(let i=0;i<line.length;i++){
           const [x,z]=line[i],[sx,sz]=line[max(0,i-1)],[tx,tz]=line[min(i+1,line.length-1)],a=atan2(tz-sz,tx-sx),w=1.583
           const L=[x-w*sin(a),z+w*cos(a)],U=[x+w*sin(a),z-w*cos(a)]
           if(prev){
             ground(q,[prev[0],prev[1],U,L],.027,0xf5ead1)
             for(let [p,r] of [[prev[0],L],[prev[1],U]]){
               const u=[p[0],grade(...p)-.245,p[1]],v=[r[0],grade(...r)-.245,r[1]]
               q(u,v,[r[0],v[1]+.272,r[1]],[p[0],u[1]+.272,p[1]],0xcac3b8)
             }
           }
           prev=[L,U]
         }
       }
     })
     const rr=k.rng(61177)
     skin(M.leaf,function* gardenRows(q){
       function tuft(x,y,z,w,h,n,tint,count=3){
         const a=rr()*PI
         for(let j=0;j<count;j++){
           const u=w*cos(a+PI*j/count),v=w*sin(a+PI*j/count)
           const t=(s,k)=>[x+s*u+.21*v*k,y+h*k,z+s*v+.32*k*u,(n+(s>0?.995:.005))/4,k]
           q(t(-1,0),t(1,0),t(1,1),t(-1,1),tint)
         }
       }
       function tree(x,z,H){
         const y=grade(x,z),a=rr()*tau
         cyl(x,y-.299,z,H*.026,H*.012,H*.61,0x655040,7)
         const n=near?7:3
         for(let i=0;i<n;i++){
           const t=a+i*2.401,U=x+cos(t)*H*.168,V=z+sin(t)*H*.168,h=y+H*(.512+.354*i/n)
           if(near)rod(x,y+H*(.231+i*.042),z,U,h,V,.081,0x604e41,5)
           for(let j=0;j<(near?7:1);j++){
             const s=t+j*2.39,l=j===0?0:H*(.057+.08*rr()),w=H*(near?.146:.258)
             const c=[0xeedaab,0xd6ebc3,0xcaf18f,0xb0c494,0xddec91][i%5]
             tuft(U+l*cos(s),h-H*.259+rr()*H*.282,V+l*sin(s),w,w*2.471,0,c)
           }
         }
       }
       let number=0
       for(let t of [[-38.8,-431,8],[-39.9,-465,11],[-37,-489,8.91],[-53,-373,8.46],[-39,-376,9.35],[-53,-354,7.421],[-271,-507,8.63],[-300,-485,9.65],[-298,-504,11.73],[-132.31,-369,7.31]]){
         tree(...t)
         if(++number%4===0)yield
       }
       const beds=[
         [-95.4,-487.46,14.965,1],[-88.22,-488.26,9.69,0],[-71.331,-488.169,10.801,0],[-59.672,-487.89,11.05,1],
         [-96.199,-443.21,19.1,1],[-94.15,-427.595,6.36,1],[-92.13,-466.41,15.46,1],[-59.43,-443.201,6.049,1],
         [-58.114,-425.7,10.55,0],[-87.24,-415.45,10.21,0],[-70.31,-415.659,11.413,0],[-50.376,-396.29,18.84,1],[-38.981,-401.1,8.268,1],
         [-50.17,-481.099,14.76,1],[-39.343,-474.039,7.661,1],[-50.18,-433.52,12.882,1],[-39.19,-440.33,11.311,1]]
       for(let [x,z,d,t] of beds){
         for(let j=0;j<ceil(d*(near?3.86:.86));j++){
           const l=rr()*d,a=x+l*(1-t)+rr()*.647,b=z+l*t+rr()*.647
           if(nearPath(a,b)||CityGeo.contains(infield,a,b)||inside(a,b,-288.77,-283.01,-489.19,-484.1))continue
           tuft(a,grade(a,b)-.198,b,.644+rr()*.421,.83+rr()*.925,1+floor(rr()*3),0xd1d5a3)
         }
         if(++number%6===0)yield
       }
     })
   }
   function fittings(){
     if(!near)return
     // Court lounges, slatted seats, warm park lamps and corner banners.
     for(let [x,z,ry] of tables){
       group(x,grade(x,z)+(CityGeo.contains(apron,x,z)?.014:-.162),z,ry,()=>{
         cyl(0,-.23,0,.052,.046,2.821,0xabad96,6)
         cyl(0,.752,0,.746,.731,.043,ivory,12)
         for(let s of [-1,1]){
           box(s*1.088,.491,0,.453,.069,.511,0x295445)
           box(s*1.344,.756,0,.072,.577,.52,green)
           for(let a of [-1,1])box(s*1.088,.124,.19*a,.246,.69,.063,bronze)
         }
         skin(M.pigment,q=>{
           const p=(i,t)=>[1.648*cos(i*tau/12),2.358+t,1.648*sin(i*tau/12)]
           for(let i=0;i<12;i++){
             const c=i%2?ivory:0x285848
             q([0,2.91,0],p(i,0),p(i+1,0),null,c)
             q(p(i,0),p(i,-.162),p(i+1,-.162),p(i+1,0),c)
           }
         })
       })
     }
     for(let [x,z,a] of [[-49.55,-479.5,PI*.5],[-49.2,-475,PI*.5],[-39.4,-433.8,-PI*.5],[-49.5,-418,PI*.5],
       [-79.97,-479,-.083],[-68.61,-479,.096],[-80.041,-426,PI],[-69.16,-426,PI]]){
       group(x,grade(x,z)-.136,z,a,()=>{
         for(let i=0;i<5;i++)box(0,.451,-.238+.108*i,2.348,.064,.095,green)
         for(let i=0;i<4;i++)box(0,.591+i*.109,-.241-.02*i,2.348,.083,.056,0x3a5d46)
         for(let s of [-1,1]){
           box(.882*s,.123,0,.101,.627,.404,bronze)
           box(.882*s,.668,-.337,.087,.655,.062,bronze,0,-.193)
           box(.882*s,.701,.018,.067,.063,.536,bronze)
         }
       })
     }
     // A pair of city garden identification signs outside the rail.
     for(let [x,z,a] of [[-84.1,-434.1,-.446],[-64.5,-471.38,2.58]]){
       group(x,grade(x,z),z,a,()=>{
         for(let s of [-1,1])box(s*.937,.487,0,.074,1.321,.088,green)
         box(0,1.076,0,2.187,.652,.102,green)
         sign(0,1.203,.061,2.019,.276,4)
         sign(0,.921,.061,1.592,.148,0)
       })
     }
     for(let [x,z] of [[-39.63,-491.12],[-50.85,-489.18],[-39.44,-443.1],[-50.323,-462.31],[-39,-421.135],[-51.81,-402.4],[-49.37,-365.719],[-269.571,-368.829]]){
       const y=grade(x,z)
       cyl(x,y-.299,z,.197,.141,.931,bronze,8)
       cyl(x,y+.491,z,.081,.056,2.646,bronze,8)
       cyl(x,y+3.046,z,.09,.246,.221,bronze,8)
       cyl(x,y+3.267,z,.197,.258,.527,ivory,6)
       cyl(x,y+3.794,z,.349,.048,.226,bronze,6)
       cyl(x,y+4.022,z,.076,.043,.131,bronze,6)
     }
   }
   k.group(X,0,Z,A,()=>{
     if(far){
       // One silhouette model is shared by economy and regular modes.
       // Keep the distinctive gaps above the sea lion pool and at the clock.
       for(let [x,z,w,d,h] of [
         [-30,-452,15,59.6,18.2],[-30,-452,16.1,13.4,22.2],
         [-119,-403,31.7,32.2,9.5],[-120,-374,14.2,23.9,5.33],[-80,-510,33.2,17.7,6.2],[-21,-504,27,11,7.31],[-21,-401,26,10,7.4],
         [-76,-398,20.6,8.3,4.9],[-77,-367,52,8.1,5.29],[-95,-393,8,15,4.7],[-30,-374,6,22,4.4],
         [-61,-374,12.36,19,5.59],[-98,-343,17,6.7,3.61],[-112,-496,18.8,15,4.33]
       ]){
         const Y=grade(x,z)
         box(x,Y+h/2-1,z,w,h+2,d,brick)
         box(x,Y+h,z,w+.36,.412,d+.36,z< -485?slate:tile)
       }
       for(let s of [-1,1]){
         box(-77,18.21,-452.6+s*45.83,49.3,1.27,5.79,0x657979)
         box(-53.38,18.21,-452.6+s*38.71,5.73,1.271,17.95,0x657979)
       }
       box(-112.29,18.43,-452.53,5.469,1.34,67.634,0x657979)
       schedule(k,'rink',wollman())
       return
     }
     phases(k,function menagerie(){schedule(k,'zoo',zoo())},arsenal,function rink(){schedule(k,'rink',wollman())},walks,fittings)
   })
 }
 // Separate the three pedestrian passages from their driving decks.
 // See research/parkSouth.md for survey limits and reconstruction.
 const southArches=(()=>{
    const mix=(a,b,t)=>a+t*(b-a),eps=1e-7,side=[-1,1]
    // Survey frames intentionally follow the through path. v points
    // toward the south / west entrance and u across the deck. Portals
    // are constrained by the two grade breaks in the 2017 LiDAR.
    const paths=[
       {id:'dipway',origin:world(-523.9,-156),angle:A,lo:-21.9,hi:14.1,
        v0:-6.929,v1:8.703,span:2.3622,crown:3.5306,spring:2.714,drop:4.395,
        bounds:[-1060,-5304,-1008,-5200],range:64,
        // [station, path centre, half width, height relative to drive].
        // The last stations rejoin the mapped walks at their exact grade.
        approach:[
          [-48,3.195,1.991,null],[-44,2.256,1.927,null],[-39,1.346,1.896,-1.682],
          [-34,.882,1.714,-2.146],[-29,.814,1.701,-2.624],[-23,.687,1.692,-3.199],
          [-19,.444,1.702,-3.551],[-15,.229,1.701,-3.914],[-11,.088,1.71,-4.212],
          [-9,.041,1.807,-4.313],null,
          [10,.069,1.848,-4.371],[11.97,.099,1.713,-4.207],[15,-.077,1.721,-3.775],
          [18,-.587,1.76,-3.186],[21,-1.377,1.82,-2.481],[23,-2.051,1.855,-1.994],
          [25,-3.013,1.972,-1.463],[27,-4.349,2.113,-.854],[29,-5.804,2.11,-.257],
          [31,-7.239,2.094,.31],[33,-8.696,2.088,.84],[35,-10.09,2.074,1.207],
          [37,-11.469,2.106,null]
        ]},
       {id:'inscope',origin:[-615.340941168,-5423.529211639],angle:-.614,lo:-10.9,hi:15.92,
        v0:-12.958,v1:16.797,span:2.0701,crown:3.6576,spring:1.191,drop:5.618,
        bounds:[-660,-5470,-574,-5380],range:65,
        approach:[
          [-28.544,9.552,4.319,null],[-27.31,7.56,4.013,-.308],[-26,4.977,3.147,-.834],
          // Two flights and a short turn toward the Zoo. The 2017
          // returns put the intermediate landing around v = -20.6 m.
          [-24,2.62,2.382,-1.42],[-21.19,.354,1.81,-3.142],[-20.21,-.211,1.806,-3.238],
          [-16.53,-.81,1.502,-5.184],[-14.568,-.49,1.456,-5.53],null,
          [18.355,-.248,1.469,-5.545],[20,-.41,1.488,-5.376],[22,-.499,1.574,-5.104],
          [24,-.584,1.637,-4.778],[26,-.638,1.705,-4.407],[28,-.694,1.766,-4.058],
          [30,-.761,1.791,-3.739],[32,-1.083,2.112,-3.577],[33.17,-1.579,2.635,null]
        ]},
       {id:'greyshot',origin:[-1263.649653577,-5336.059827709],angle:-1.306,lo:-19.6,hi:21.9,
        v0:-13.141,v1:11.243,span:4.6482,crown:3.0734,spring:.516,drop:4.239,
        bounds:[-1313,-5380,-1214,-5292],range:68,
        approach:[
          [-38.22,12.421,2.86,null],[-36,9.999,2.609,-.051],[-33,7.205,2.238,-.74],
          [-30,5.057,2.079,-1.445],[-27,3.34,1.932,-2.068],[-24,1.762,1.784,-2.728],
          [-21,.513,1.576,-3.379],[-18,-.181,1.54,-3.893],[-16.124,-.207,1.617,-4.094],
          [-14.741,-.103,2.251,-4.206],null,
          [12.923,-.094,2.743,-4.193],[14.936,-.168,1.717,-3.961],[17,-.141,1.84,-3.575],
          [19,-.215,2.048,-3.08],[22,-.38,2.445,-2.37],[24.5,-.534,3.187,-1.765],
          [27,-.964,4.734,-1.167],[29,-1.406,6.275,-.68],[31,-1.862,8.068,-.277],
          [32.54,-2.25,9.803,null]
        ]}
    ]
    const masonryPress=new WeakMap()
    function crossing({id,origin,angle,lo,hi,v0,v1,span,crown,spring,drop,approach,bounds,range}){
       const [X0,Z0]=origin,[lon,lat]=CityGeo.inverse(X0,Z0),C=cos(angle),S=sin(angle)
       const point=(u,v)=>[X0+C*u+S*v,Z0-S*u+C*v]
       const toLocal=(x,z)=>[C*(x-X0)-S*(z-Z0),S*(x-X0)+C*(z-Z0)]
       const dip=id==='dipway',pink=id==='inscope',west=id==='greyshot'
       const lights=west?[[2.263,-15.642],[2.802,13.296]]:
          pink?[[-2.482,-15.63],[1.569,21.4]]:[[2.644,-10.82],[2.453,12.23]]
       const bench=west?[3.428,26.587,-1.163]:null
       const stones=pink?[[-2.627,17.915,.489,.55,.342],[-2.851,18.911,.717,.657,.447],
          [-3.434,19.736,.632,.655,.502],[-2.658,20.238,.422,.419,.252],
          [-3.398,20.937,.862,.623,.331],[-3.68,22.413,.914,.541,.375],
          [1.766,18.436,.414,.528,.328],[2.633,19.176,.622,.617,.451],
          [2.593,20.183,.55,.424,.313]]:[]
       const covers=dip?[[.853,v1-1.43,.317],[-.557,v0+1.407,.23]]:pink?[[.023,v0+.535,.314]]:[]
       const arch=u=>dip?crown-(crown-spring)*(u/span)**2:spring+(crown-spring)*sqrt(max(0,1-(u/span)**2))
       const profile=approach.flatMap(a=>a?[a]:[[v0,0,span,-drop],[v1,0,span,-drop]])
       const start=profile[0][0],end=profile.at(-1)[0]
       const flights=pink?[[profile[3],profile[4],10],[profile[5],profile[6],12]]:[]
       // Both the player and the nosing use these heights. The earlier
       // interpolated lane remains under the steps as solid backing.
       const nosing=.009,lip=.014
       function stair(u,v,rail=false){
          for(const [a,b,n]of flights){
             if(v<a[0]||v>=b[0]+lip)continue
             const t=min(1,(v-a[0])/(b[0]-a[0]))
             const d=mix(a[2],b[2],t)-abs(u-mix(a[1],b[1],t))
             if(rail)return abs(d-.113)<.188
             if(d<.006)return null
             // The rounded stone projects 14 mm beyond each tread.
             // Follow its bevel before dropping to the riser below.
             const j=min(n,floor(n*t+1e-9))
             const over=max(0,v-mix(a[0],b[0],j/n))
             if(j&&over<lip)return road+mix(a[3],b[3],(j-1)/n)+nosing-.011*over/lip
             if(j<n)return road+mix(a[3],b[3],j/n)+nosing
          }
          return null
       }
       const away=(x,z)=>x<bounds[0]||x>bounds[2]||z<bounds[1]||z>bounds[3]
       const patches=[[start,v0],[v1,end]].map(([a,b])=>{
          const corners=[point(lo,a),point(lo,b),point(hi,a),point(hi,b)]
          const x=corners.map(p=>p[0]),z=corners.map(p=>p[1])
          return {a,b,x:min(...x),X:max(...x),z:min(...z),Z:max(...z),planes:[
             p=>lo-((p[0]-X0)*C-(p[1]-Z0)*S),p=>(p[0]-X0)*C-(p[1]-Z0)*S-hi,
             p=>a-((p[0]-X0)*S+(p[1]-Z0)*C),p=>(p[0]-X0)*S+(p[1]-Z0)*C-b
          ]}
       })
       let height,rows,road,floorY,lanes
       const surface=(u,v)=>height(...point(u,v))
       function init(k){
          if(!k.height||height===k.height)return
          height=k.height;road=surface(0,0)-.145;floorY=road-drop;rows=null
       }
       function station(v,x,w,depth){
          const y=depth==null?surface(x,v):road+depth,p=[],paved=depth==null
          const edge=(a,d)=>x+a*(w+d)
          const lane=u=>paved?surface(u,v):y
          const foot=(u,h)=>[u,h]
          // Greyshot's buttresses sit on low planting pockets. Keep
          // the flared bank clear of the scrolls near the headwall.
          const reveal=west?clamp((5.41-min(abs(v-v0),abs(v-v1)))/3.47):0
          for(let a of side){
             const slope=(u,t)=>[u,mix(y+.069,surface(u,v)-.173,t*(1-.877*reveal*clamp((9.06-abs(u))/2.62)))]
             const outer=a<0?lo:hi
             const q=[foot(edge(a,0),lane(edge(a,0))),foot(edge(a,.081),lane(edge(a,.081))+.034)]
             const room=abs(outer-x)-w
             for(let [d,t,f] of [[pink?.369:.201,.017,.17],[1.276,.228,.378],[3.946,.784,.69],[6.965,1,.932]])
                q.push(slope(edge(a,min(d,room*f)),paved?1:t))
             q.push(slope(outer,1))
             if(a<0){
                p.push(...q.reverse())
                for(let t of lanes)p.push(foot(x+t*w,lane(x+t*w)))
             }else p.push(...q)
          }
          return {v,x,w,y,p,xyz:p.map(([u,h])=>[...point(u,v),h])}
       }
       function stations(){
          if(rows)return rows
          // Split the joins wherever the survey triangles change
          // slope. Across Greyshot's splayed fork this matters even
          // when both verges share their exact ground elevation.
          lanes=[0]
          for(const [v,x,w,y] of profile)if(y==null)
             height.line?.(point(x-w,v),point(x+w,v),a=>{
                const t=(toLocal(...a)[0]-x)/w
                if(abs(t)<.99995&&lanes.every(d=>abs(d-t)>.0001))lanes.push(t)
             })
          lanes.sort((a,b)=>a-b)
          rows=[]
          for(let i=0;i<profile.length;i++){
             const b=profile[i],a=profile[i-1]
             if(i&&a[0]!==v0&&b[3]!=null&&a[3]!=null){
                const n=ceil((b[0]-a[0])/1.391)
                for(let j=1;j<n;j++)rows.push(station(...a.map((p,k)=>mix(p,b[k],j/n))))
             }
             rows.push(station(...b))
          }
          return rows
       }
       function pairAt(v){
          const rows=stations()
          let i=0,j=rows.length-1
          while(j-i>1){const m=(i+j)>>1;if(rows[m].v>v)j=m;else i=m}
          return i
       }
       // Interpolate along the very same two triangles submitted to the
       // terrain batch, including the increasingly oblique south turn.
       function sample(u,v){
          const i=pairAt(v),a=rows[i],b=rows[i+1],t=(v-a.v)/(b.v-a.v)
          for(let j=1;j<a.p.length;j++){
             const d=a.p[j-1],e=a.p[j],f=b.p[j-1],g=b.p[j]
             if(u>mix(e[0],g[0],t))continue
             const diag=mix(d[0],g[0],t),h=mix(d[1],g[1],t)
             return u<=diag?h+(u-diag)*(g[1]-f[1])/(g[0]-f[0]):h+(u-diag)*(e[1]-d[1])/(e[0]-d[0])
          }
          return surface(u,v)-.173
       }
       function onGrade(x,z){
          if(away(x,z))return false
          const [u,v]=toLocal(x,z)
          if(u<=lo||u>=hi||v<=start||v>=end||v>=v0&&v<=v1)return false
          return [u,v]
       }
       function terrainDelta(x,z){
          const p=onGrade(x,z)
          return p&&height?sample(...p)-height(x,z)+.173:0
       }
       function maskTree(x,z){
          if(away(x,z))return false
          const [u,v]=toLocal(x,z)
          if(v<start||v>end||u<=lo||u>=hi)return false
          if(abs(u)<(west?15.36:9.14)&&min(abs(v-v0),abs(v-v1))<.474)return true
          if(v>v0&&v<v1)return false
          // Keep roots clear of the approach walks and the curved
          // headwalls, retaining the mature trees on both embankments.
          let i=1
          while(v>profile[i][0])i++
          const a=profile[i-1],b=profile[i],t=(v-a[0])/(b[0]-a[0])
          return abs(u-mix(a[1],b[1],t))<mix(a[2],b[2],t)+.415
       }
       function walk(u,v,h){
          if(v<=start||v>=end||u<=lo||u>=hi)return null
          if(v>=v0&&v<=v1){
             if(!Number.isFinite(h)||h>floorY+3.169||abs(u)>span+.281)return null
             if(dip||pink){
                for(const [x,t,r]of covers){
                   const d=hypot(u-x,v-t)
                   if(d<r-.001)return floorY+(d<r-.019?(pink?.012:.011):.006)
                }
                const nearest=min(v-v0,v1-v)
                if(dip&&abs(abs(u)-1.817)<.256&&abs(nearest-.326)<.192)return floorY+.006
                if(pink&&abs(abs(u)-1.616)<.159&&abs(nearest-.539)<.249)return floorY+.0065
             }
             return floorY
          }
          if(pink&&v< -16.53+lip&&v>=-24)return stair(u,v)??sample(u,v)
          return sample(u,v)
       }
       function block(u,v,h){
          if(v<start||v>end||u<=lo||u>=hi)return false
          const low=h<=floorY+3.169,portal=min(abs(v-v0),abs(v-v1))
          const edge=west?15.23:pink?8.62:6.974
          if(low&&v>=v0-.14&&v<=v1+.14){
             if(abs(u)>span-(west?.79:.137)&&abs(u)<edge+.81)return true
             if(dip&&abs(u)>span-.422){
                const m=(v-v0-.447)/(v1-v0-.894)*7
                if(m<0||m>7||abs(m-Math.round(m))<.127||abs(m-2.5)<.351||abs(m-4.5)<.351)return true
             }
          }
          if(!low&&portal<(west?.415:.196)&&abs(u)<edge)return true
          if(pink&&v< -16.53&&v>=-24&&stair(u,v,true))return true
          if(pink&&v>17&&v<23.2&&abs(u)>1.28){
             for(const [x,z,w,d]of stones)if(((u-x)/w)**2+((v-z)/d)**2<.923)return true
          }
          if((v<v0||v>v1)&&window.CityTulipGeometry){
             for(let [x,z]of lights)if((u-x)**2+(v-z)**2<.242**2)return true
          }
          if(west&&(v<v0||v>v1)){
             if(portal<1.64&&abs(abs(u)-span-.638)<.514)return true
             const x=u-bench[0],z=v-bench[1]
             if(abs(x)<1.1&&abs(z)<1.21){
                const c=cos(bench[2]),s=sin(bench[2])
                if(abs(x*c-z*s)<1.048&&abs(x*s+z*c)<.336)return true
             }
          }
          return false
       }
       // Cut only the two approaches. The upper deck, markings, travel
       // and curb elevations stay on the existing Park Drive road mesh.
       function interpolate(a,b,t){
          const p=[mix(a[0],b[0],t),mix(a[1],b[1],t)]
          if(a.length>2)p.push(mix(a[2],b[2],t))
          return p
       }
       function split(poly,plane){
          const inside=[],outside=[]
          let a=poly.at(-1),s=plane(a)
          for(const b of poly){
             const t=plane(b)
             if(s< -eps&&t>eps||s>eps&&t< -eps){
                const p=interpolate(a,b,s/(s-t));inside.push(p);outside.push(p)
             }
             if(t<=eps)inside.push(b)
             if(t>=-eps)outside.push(b)
             a=b;s=t
          }
          return [inside,outside]
       }
       function append(rows,c,vertex,indices,count){
          const x=c.x,z=c.z
          const limits=[p=>x-p[0],p=>p[0]-x-160,p=>z-p[1],p=>p[1]-z-160]
          function triangle(type,a,b,d){
             if(max(a[0],b[0],d[0])<x||min(a[0],b[0],d[0])>x+160||
                max(a[1],b[1],d[1])<z||min(a[1],b[1],d[1])>z+160)return
             let poly=[a,b,d]
             if(min(a[1],b[1],d[1])<z||max(a[1],b[1],d[1])>z+160
                ||min(a[0],b[0],d[0])<x||max(a[0],b[0],d[0])>x+160){
                for(const plane of limits){
                   poly=split(poly,plane)[0];if(poly.length<3)return
                }
             }
             const du=b[0]-a[0],dv=b[1]-a[1],dh=b[2]-a[2],su=d[0]-a[0],sv=d[1]-a[1],sh=d[2]-a[2]
             const nx=dh*sv-dv*sh,ny=dv*su-du*sv,nz=du*sh-dh*su
             if(abs(ny)<1.e-8)return
             const s=Math.sign(ny)/hypot(nx,ny,nz),base=count()
             for(let i=0;i<poly.length;i++){
                const [X,Z,H]=poly[i]
                vertex(X,H,Z,nx*s,ny*s,nz*s,type)
                if(i>=2)indices.push(base,base+i-(ny>0?1:0),base+i-(ny>0?0:1))
             }
          }
          // At 5km from the origin, independently rounded Float32 cut
          // edges can miss one another by half a millimetre. Return the
          // ends below native grade to close the seam without a coplanar
          // duplicate strip on the walk or slope.
          function hem(a,b,dx,dz,type){
             const d=[a[0]+dx,a[1]+dz,a[2]-.073],e=[b[0]+dx,b[1]+dz,b[2]-.073]
             triangle(type,a,b,e);triangle(type,a,e,d)
          }
          for(let i=1;i<rows.length;i++){
             const a=rows[i-1],b=rows[i]
             if(a.v===v0)continue
             hem(a.xyz[0],b.xyz[0],-C*.055,S*.055,3)
             hem(a.xyz.at(-1),b.xyz.at(-1),C*.055,-S*.055,3)
             for(let j=1;j<a.xyz.length;j++){
                // Inscope has a narrow, dusty curb with loose soil at
                // the rock pockets. Keep the surveyed path edges and
                // use the shared bark material in those two strips.
                const edge=min(j,a.xyz.length-j)
                // 1.2 stays in the sidewalk partition but leaves the
                // old survey's paver band off the replaced approaches.
                // Loose fill widens at the southern boulders. The Zoo
                // stair side only has a narrow strip beside the nosing.
                const pocket=edge===5||edge===4&&a.v>=v1
                const type=edge>6?(pink?1.2:1):pink?(edge===6?10:pocket?8.2:3):edge===6?4:3
                const A=a.xyz[j-1],B=b.xyz[j-1],D=b.xyz[j],E=a.xyz[j]
                triangle(type,A,B,D);triangle(type,A,D,E)
                if(i===1||a.v===v1)hem(A,E,-S*.055,-C*.055,type)
                if(i===rows.length-1||b.v===v0)hem(B,D,S*.055,C*.055,type)
             }
          }
       }
       function terrain(k,c){
          if(!k.height?.polygon||bounds[0]>=c.x+160||bounds[2]<=c.x||bounds[1]>=c.z+160||bounds[3]<=c.z)return null
          const cuts=patches.filter(q=>q.x<c.x+160&&q.X>c.x&&q.z<c.z+160&&q.Z>c.z)
          if(!cuts.length)return null
          init(k)
          function cut(poly,draw,i=0){
             const q=cuts[i]
             if(!q)return draw(poly)
             if(poly.every(p=>p[0]<=q.x)||poly.every(p=>p[0]>=q.X)||
                poly.every(p=>p[1]<=q.z)||poly.every(p=>p[1]>=q.Z))return cut(poly,draw,i+1)
             for(const plane of q.planes){
                const [a,b]=split(poly,plane)
                if(b.length>=3)cut(b,draw,i+1)
                if(a.length<3)return
                poly=a
             }
          }
          function edge(a,b,draw,i=0){
             const q=cuts[i]
             if(!q)return draw(a,b)
             let l=0,r=1
             for(const plane of q.planes){
                const f=plane(a),g=plane(b)
                if(f>=0&&g>=0)return edge(a,b,draw,i+1)
                if(f>0)l=max(l,f/(f-g))
                else if(g>0)r=min(r,f/(f-g))
             }
             if(r<=l)return edge(a,b,draw,i+1)
             if(l>eps)edge(a,interpolate(a,b,l),draw,i+1)
             if(r<1-eps)edge(interpolate(a,b,r),b,draw,i+1)
          }
          return {cut,edge,append:(...args)=>append(stations(),c,...args)}
       }
       // Grain belongs to the blocks. The long ceiling repeats a smaller
       // running-bond page so individual bricks remain visible from below.
       function* finish(k){
          // The three underpasses share the completed materials and
          // can advance a partially painted page after a fast jump.
          if(k.shared.dipway)return k.shared.dipway
          let press=masonryPress.get(k.shared)
          if(!press)masonryPress.set(k.shared,press=masonry(k))
          while(!k.shared.dipway){
             if(press.next().done)masonryPress.delete(k.shared)
             else yield
          }
          return k.shared.dipway
       }
       function* masonry(k){
          const {T}=k
          const R=k.rng(1871),N=256,data=new Uint8Array(N*N*4)
          // Two frequencies of split stone. A folded field makes sharp
          // edges between flakes. Their sunward sides carry pale chips
          // and the deeper crevices collect dirt. Generate it once, in
          // short intervals, in the existing mineral page.
          const grain=k.rng(44891),field=Float32Array.from({length:4096},()=>grain()-.5)
          function flake(u,v,shift,phase){
             const width=N>>shift,mask=width-1,M=(1<<shift)-1
             const a=u>>shift,b=v>>shift,c=(a+1)&mask,d=(b+1)&mask
             const p=(u&M)/(M+1),q=(v&M)/(M+1)
             const A=b*width,B=d*width
             return mix(mix(field[(A+a)^phase],field[(A+c)^phase],p),
                        mix(field[(B+a)^phase],field[(B+c)^phase],p),q)
          }
          yield
          const wave=new Float64Array(N)
          for(let i=0;i<N;i++)wave[i]=17*sin(i*tau/N)
          function row(j){
             for(let i=0;i<N;i++){
                const d=(j*N+i)*4,t=.5*(R()+R()),pit=R()>.975
                const m=215+(t-.5)*62-(pit?38:0)+5*sin((j+wave[i])*3*tau/N)
                const fleck=flake(i,j,2,2743)
                const f=flake(i,j,4,853)+.57*flake(i,j,3,1129)+.35*fleck
                const face=clamp(abs(f)*4.3),chip=clamp(.48-abs(f)*8.6)
                const relief=m+37*(face-.574)+32*fleck-42*chip
                data[d]=min(255,relief);data[d+1]=min(255,m+1);data[d+2]=min(255,m);data[d+3]=255
             }
          }
          for(let j=0;j<N;j++){
             row(j)
             if(j%12===11)yield
          }
          const stoneMap=new T.DataTexture(data,N,N)
          stoneMap.colorSpace=T.SRGBColorSpace;stoneMap.generateMipmaps=true
          stoneMap.minFilter=T.LinearMipmapLinearFilter;stoneMap.magFilter=T.LinearFilter;stoneMap.needsUpdate=true
          let g
          const W=384,brickMap=k.tex(W,W,c=>g=c,true)
          g.fillStyle='#ad9881';g.fillRect(0,0,W,W)
          for(let j=0;j<24;j++){
             for(let i=-1;i<8;i++){
                const x=i*48+(j%2)*24,y=j*16
                const dark=R()*39,red=161+R()*27-dark,green=93+R()*22-dark
                g.fillStyle='rgb('+floor(red)+','+floor(green)+','+floor(green*.849)+')'
                g.fillRect(x+.81,y+.8,46.42,14.6)
                g.fillStyle='rgba(51,29,20,.422)';g.fillRect(x+.84,y+.758,46.31,.91)
                g.fillStyle='rgba(237,180,132,.462)';g.fillRect(x+1.54,y+14.9,45,.91)
                for(let l=0;l<21;l++){
                   g.fillStyle=l%3?'rgba(58,45,35,.207)':'rgba(235,216,195,.306)'
                   g.fillRect(x+R()*48,y+R()*16,1+R()*2,1.5)
                }
             }
             if(j%6===5)yield
          }
          if(k.shared.dipway){brickMap.dispose();stoneMap.dispose();return k.shared.dipway}
          function make(map){
             map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=5
             return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0053,side:T.DoubleSide,
                vertexColors:true,roughness:.81})
          }
          const ashlar=make(stoneMap),tile=make(brickMap),chalk=make(brickMap)
          ashlar.bumpScale=.0261
          // Broad damp bands follow the parapet and the weep courses.
          // Reuse the tiny mineral texture for both scales of staining.
          for(const mat of [ashlar,tile,chalk]){
             mat.customProgramCacheKey=()=>'dipway-stone.7'
             mat.onBeforeCompile=s=>{
                s.uniforms.dipwayStone={value:stoneMap}
                s.uniforms.limeWash={value:mat===chalk?1:mat===tile?-1:0}
                s.vertexShader='varying vec3 vDipway;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDipway=position;')
                s.fragmentShader='uniform sampler2D dipwayStone; uniform float limeWash; varying vec3 vDipway;\n'+s.fragmentShader.replace('#include <map_fragment>',`
                   #include <map_fragment>
                   vec2 p=vec2(dot(vDipway.xz,vec2(.025,.009)),vDipway.y*.004+dot(vDipway.xz,vec2(.003,-.003)));
                   p=mix(p,vMapUv*vec2(.059,.038),abs(limeWash));
                   // R stores the cut face and bump. GB keep independent
                   // granular noise for the broad water marks below.
                   if(abs(limeWash)<.5)diffuseColor.gb*=sampledDiffuseColor.rr/max(sampledDiffuseColor.gb,vec2(.01));
                   float damp=texture2D(dipwayStone,p).z;
                   float stain=.4*texture2D(dipwayStone,p*.32).y+.6*damp;
                   float run=smoothstep(.672,.767,stain);
                   float pits=texture2D(dipwayStone,vec2(p.x*3.,p.y*10.)+damp*.041).z;
                   float coat=max(limeWash,0.)*(.58+.38*smoothstep(.616,.772,pits));
                   vec3 wash=vec3(1.05,1.,.892)*(.115+dot(diffuseColor.rgb,vec3(.473,.461,.275)));
                   diffuseColor.rgb=mix(diffuseColor.rgb,wash,coat);
                   diffuseColor.rgb*=1.+.74*(damp-.697)+1.13*(pits-.686);
                   diffuseColor.rgb*=mix(vec3(1.),vec3(.577,.659,.502),run);
                   // The brickwork under Inscope's limewash goes dark
                   // between lamps. Preserve the pale exposed portals.
                   if(limeWash>.5)diffuseColor.rgb*=.381+.619*smoothstep(.027,.439,vColor.r);
                   // White efflorescence follows damp joints around
                   // the end courses. Leave most of the fired clay bare.
                   if(limeWash<-.5){
                      float crust=texture2D(dipwayStone,vMapUv*vec2(.774,.867)+.092*pits).z;
                      float salt=smoothstep(.686,.758,stain)*smoothstep(.662,.775,crust+.223*(pits-.707));
                      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.819,.761,.698),.85*salt*salt);
                   }
                `).replace('#include <emissivemap_fragment>',`
                   #include <emissivemap_fragment>
                   // Carry the warm pools in the chalk colour field.
                   // No per-frame point light or shadow-map render.
                   if(limeWash>.5){
                      float amber=smoothstep(.218,.565,vColor.r-vColor.b);
                      totalEmissiveRadiance+=vec3(.068,.034,.008)*amber*(.41+diffuseColor.g);
                   }
                `)
             }
          }
          return k.shared.dipway={ashlar,tile,chalk}
       }
       const stone=[0xc7c7ba,0xb7b9ae,0xbac0b9,0xcad0c6,0xb3b5ab,0xb8bcb5]
       const grey=0x999f95,rim=0xd2d4ca,iron=0x303b39,shadow=0x42473f
       const surfaceUV=(x,y,z)=>[x,y,z,x*1.086,y*.922]
       // Split-faced granite catches the light on irregular brows.
       // Keep every perimeter vertex on the earlier dressed outline so
       // that no light leaks through the radial joints at the crown.
       function dressed(q,A,B,U,V,tint,s,depth){
          const seed=6.183*A[0]+4.784*A[1],cross=abs(B[0]-A[0])>.62?4:3
          let prev
          for(let j=0;j<=3;j++){
             const row=[],cut=depth>.05
             for(let i=0;i<=cross;i++){
                const edge=!j||j===3||!i||i===cross
                const u=cut&&!edge&&i===1?.119:cut&&!edge&&i===cross-1?.881:i/cross
                const a=u+(edge?0:.044*sin(7.198*j+3.468*i+seed))
                const b=(cut&&!edge?j===1?.163:.837:j/3)+(edge?0:.081*cos(seed+4.34*j+7.289*i))
                const vertex=[]
                for(let l=0;l<5;l++)vertex.push(mix(mix(A[l],B[l],a),mix(V[l],U[l],a),b))
                if(!edge)vertex[2]+=s*depth*(.637+.325*sin(1.66*seed+6.673*j-8.52*i)+.292*cos(seed+3.39*i+8.34*j))
                row.push(vertex)
                if(i&&j){
                   const bright=(!cut?1:j===1?.832:j===3?1.013:i===1||i===cross?.932:.997)+.041*sin(seed+3.19*i+1.777*j)
                   const ink=((tint>>16)*bright<<16)|(((tint>>8)&255)*bright<<8)|((tint&255)*bright|0)
                   q(prev[i-1],prev[i],row[i],row[i-1],ink)
                }
             }
             prev=row
          }
       }
       // A projecting roll moulding follows the underside of the
       // voussoirs. Make the troughs and drips read from oblique views.
       function moulding(q,at,n,S){
          const steps=[[.027,.106,0x888578],[.049,.156,0xa29989],[.077,.164,0xd4cab8],
             [.093,.146,0xb1ab99],[.109,.131,0x797969],[.144,.114,0xb6ac97]]
          for(let j=0;j<n;j++){
             const p=(u,k)=>{
                const [h,d]=steps[k]
                return at(u,arch(u)+h*(1+.238*abs(u)/S),d)
             }
             const a=S*(2*j/n-1),b=S*(2*(j+1)/n-1)
             for(let i=1;i<steps.length;i++)q(p(a,i-1),p(b,i-1),p(b,i),p(a,i),steps[i][2])
          }
       }
       function ribs(k,m){
          // Eight bands of headers interrupt the longitudinal brick
          // field. Each rib shadows its gently recessed side.
          const N=12
          sheets(k,m.tile,q=>{
             for(let i=0;i<8;i++){
                const x=(i-3.5)*.526
                const p=(u,z,d)=>[u,arch(u)-d,z,(u+2.241)*.571,z*.559]
                for(let j=0;j<N;j++){
                   const a=mix(v0+.12,v1-.12,j/N),b=mix(v0+.12,v1-.12,(j+1)/N)
                   const d=min(j,N-j-1),t=d===0?0xcebdb1:d===1?0xa68e81:0x826f62
                   q(p(x-.051,a,.024),p(x+.051,a,.024),p(x+.051,b,.024),p(x-.051,b,.024),t)
                   for(let s of side){
                      const u=x+s*.051,v=x+s*.06
                      q(p(u,a,.024),p(v,a,.001),p(v,b,.001),p(u,b,.024),0x544236)
                   }
                }
             }
          })
          for(let sign of side){
             const v=sign>0?v1:v0
             for(let a of side){
                const x=a*1.817,z=v-sign*.326
                k.box(x,-.012,z,.512,.036,.384,0x554940)
                for(let i=-5;i<=5;i++){
                   k.box(x+i*.041,-.006,z,.019,.027,.34,0x1f2321)
                }
                k.box(x,-.005,z,.489,.025,.023,0x44433c)
             }
          }
          for(let [x,z,r]of covers){
             k.rod(x,-.017,z,x,.006,z,r,0x4c4238,32)
             k.rod(x,-.008,z,x,.011,z,r-.018,0x36342f,32)
             for(let i=-3;i<=3;i++){
                const u=i*(r-.055)/3,d=sqrt((r-.041)**2-u*u)
                k.box(x+u,.008,z,.014,.008,d*2,0x5a544f)
             }
          }
       }
       function* portal(k,m,s,near){
          const v=s<0?v0:v1
          const {box,rod}=k,R=k.rng(793+s)
          const cap=x=>surface(x,v)-floorY+.158-3.03*clamp((abs(x)-4.3)/4.82)**2
          const at=(x,y,z=0)=>surfaceUV(x,y,v+s*z)
          const wall=m.ashlar,n=near?18:10
          sheets(k,wall,function* dipwayBlocks(q){
             // The center ring runs through short alternating voussoirs,
             // with larger keystones above the springing.
             const seam=near?.006:.002
             if(near)moulding(q,at,n,span)
             for(let i=0;i<n;i++){
                const a=span*(2*i/n-1),b=span*(2*(i+1)/n-1)
                q(at(a,arch(a),-.05),at(b,arch(b),-.05),at(b,cap(b),-.05),at(a,cap(a),-.05),shadow)
                const x=a+seam,t=b-seam
                const w=(x,t)=>arch(x)+t*(1+.239*abs(x)/span)
                const A=at(x,w(x,.005),.096),B=at(t,w(t,.005),.096)
                const C=at(t,w(t,.221),.096),D=at(x,w(x,.221),.096)
                q(A,B,C,D,i%3===2?rim:0xc8c5b9)
                q(A,B,at(t,arch(t),-.118),at(x,arch(x),-.118),grey)
                q(C,D,at(x,w(x,.221),-.049),at(t,w(t,.221),-.049),grey)
                const y=w(x,.229),z=w(t,.229),H=cap(x)-.117,h=cap(t)-.117
                const y0=max(y,H-.283),z0=max(z,h-.283)
                if(y0>y||z0>z)q(at(x,y,.021),at(t,z,.021),at(t,z0,.021),at(x,y0,.021),stone[i%5])
                q(at(x,y0+.008,.028),at(t,z0+.008,.028),at(t,h,.028),at(x,H,.028),stone[(i+4)%6])
             }
             for(let a of side){
                if(near)yield
                // Ashlar courses are laid on the level and scribed to
                // the curving top. Shut the small gap under the old sod
                // beyond the dressed stone with an earthen return.
                for(let j=0;j<14;j++){
                   const x=a*(span+j*.5),t=x+a*.5
                   const top=u=>surface(u,v)-floorY-.166
                   q(at(x,-.197,-.119),at(t,-.197,-.119),at(t,top(t),-.119),at(x,top(x),-.119),shadow)
                   if(abs(x)>5.1)q(at(x,cap(x)-.181,-.004),at(t,cap(t)-.181,-.004),
                      at(t,top(t),-.004),at(x,top(x),-.004),0x454c35)
                }
                const full=cap(span*a)-.116,step=(full+.091)/9
                for(let j=0;j<9;j++){
                   let x=span
                   const y=-.091+j*step
                   for(let i=0;i<10&&x<9.031;i++){
                      const t=min(9.034,x+(i===0&&j%2?.613:1.047+.229*R()))
                      const X=a*(x+seam),U=a*(t-seam)
                      const H=min(y+step-.012,cap(X)-.115),h=min(y+step-.012,cap(U)-.115)
                      const z=near?.028+R()*.018:.031
                      if(H<=y+.005&&h<=y+.005)break
                      const A=at(X,y,z),B=at(U,y,z),D=at(X,max(y,H),z),E=at(U,max(y,h),z)
                      const tint=stone[floor(6*R())]
                      if(near&&x<5.66&&H>y+.03&&h>y+.03)dressed(q,A,B,E,D,tint,s,.017)
                      else q(A,B,E,D,tint)
                      if(near){
                         q(D,E,at(U,max(y,h),-.12),at(X,max(y,H),-.12),grey)
                         q(B,E,at(U,max(y,h),-.12),at(U,y,-.12),0x75786f)
                      }
                      if(!i)q(A,D,at(X,max(y,H),-.16),at(X,y,-.16),grey)
                      x=t
                   }
                }
             }
             for(let i=0;i<30;i++){
                const x=(i-15)*.595,t=x+.595,Y=cap(x),H=cap(t),z=.195
                q(at(x,Y-.126,z),at(t,H-.126,z),at(t,H,z),at(x,Y,z),i%4?rim:0xc2c6bb)
                q(at(x,Y,z),at(t,H,z),at(t,H,-.39),at(x,Y,-.39),0xbabfb8)
                q(at(x,Y-.126,z),at(t,H-.126,z),at(t,H-.126,-.069),at(x,Y-.126,-.069),grey)
             }
          })
          yield
          // The cast railing follows the grade of the upper road. Its
          // curved ends bed down in the stone and the planted bank.
          for(let a of side){
             const x=a*(span+.214)
             box(x,.246,v+s*.089,.578,.537,.277,grey)
             box(x,.526,v+s*.092,.561,.097,.31,rim)
             box(x,1.645,v+s*.035,.29,2.163,.115,0x959e96)
             box(x,spring-.014,v+s*.099,.468,.139,.231,0xc9c5bc)
             box(x,spring+.093,v+s*.056,.411,.091,.218,grey)
          }
          if(!near)return
          for(let a of [-1,0,1]){
             const x=a*3.64,y=cap(x)
             box(x,y+.123,v,.341,.28,.336,0x9d9e90)
             box(x,y+.52,v,.248,.591,.255,0xa3a99e)
             box(x,y+.828,v,.321,.102,.32,0xb3b5ad)
             box(x,y+.912,v,.246,.09,.259,0xc4c7bd)
             rod(x,y+.922,v,x,y+1.078,v,.092,iron,8)
             k.sphere(x,y+1.117,v,.113,.139,.113,0x49544d)
          }
          for(let j=0;j<4;j++){
             const x=(j-2)*3.64,X=x+3.64,h=cap(x),H=cap(X)
             const count=j===0||j===3?14:18
             for(const y of [.131,.806,.88])rod(x,h+y,v,X,H+y,v,y>.841?.028:.019,iron,6)
             for(let i=1;i<count;i++){
                const a=mix(x,X,i/count),b=mix(h,H,i/count)
                rod(a,b+.119,v,a,b+.893,v,i%3?.011:.019,iron,5)
                if(i%3===0)rod(a,b+.522,v,a,b+.614,v,.036,0x4c5850,5)
             }
          }
       }
       // The barrel has continuous normals and continuous bounce light
       // along its length. Share the grid vertices across neighboring
       // courses so the near view does not show dark polygon strips.
       function vault(k,m,near){
          const n=near?32:14,N=near?(pink?48:22):8
          const width=(span+crown-spring)*.5
          const bulbs=pink?[.146,.387,.613,.854]:[]
          const lamps=t=>bulbs.reduce((sum,x)=>sum+Math.exp(-((t-x)**2)*249),0)
          const color=new k.T.Color(),clay=new k.T.Color(pink?0x786d62:dip?0xb1947f:0x987962)
          const day=new k.T.Color(0xd5cab4),night=new k.T.Color(dip?0x464546:0x383735)
          const warm=new k.T.Color(0xfad378),pool=new k.T.Color(0x967b4c)
          function grid(nx,mat,stone){
             const g=new k.T.BufferGeometry(),l=(nx+1)*(N+1)
             const xyz=new Float32Array(l*3),uv=new Float32Array(l*2),tint=new Float32Array(l*3)
             const triangles=new Uint16Array(nx*N*6)
             let idx=0
             for(let j=0;j<=N;j++){
                const t=j/N,z=mix(v0,v1,t),d=min(t,1-t)*(pink?6.3:4.91),light=lamps(t)
                const sky=1-clamp(d),daylight=sky*sky*(3-2*sky)
                for(let i=0;i<=nx;i++){
                   const a=i/nx*2-1,theta=a*PI*.5
                   const x=dip||stone?span*a:span*sin(theta)
                   const y=stone?0:dip?arch(x):spring+(crown-spring)*cos(theta)
                   const at=j*(nx+1)+i
                   xyz[at*3]=x;xyz[at*3+1]=y;xyz[at*3+2]=z
                   // A finer grain on the floor keeps the asphalt and
                   // worn stone distinct. Cool daylight at the entrances
                   // falls away toward the warm pools below the lamps.
                   uv[at*2]=stone?x*1.214+z*.513:(dip?x:theta*width)*.556
                   uv[at*2+1]=stone?z*1.181-x*.497:z*.561
                   if(stone)color.copy(night).lerp(day,(pink?.144:.183)*daylight).lerp(pool,.511*light)
                   else color.copy(clay).lerp(day,daylight).lerp(warm,light*(.554-.263*a*a))
                   color.multiplyScalar(1-(stone?.495:.277)*a**4)
                   if(pink)color.multiplyScalar(.524+.44*daylight+.292*light)
                   color.toArray(tint,at*3)
                   if(!i||!j)continue
                   const b=at-nx-2
                   triangles[idx++]=b;triangles[idx++]=b+nx+1;triangles[idx++]=at
                   triangles[idx++]=at;triangles[idx++]=b+1;triangles[idx++]=b
                }
             }
             g.setAttribute('position',new k.T.BufferAttribute(xyz,3))
             g.setAttribute('uv',new k.T.BufferAttribute(uv,2))
             g.setAttribute('color',new k.T.BufferAttribute(tint,3))
             g.setIndex(new k.T.BufferAttribute(triangles,1));g.computeVertexNormals();k.add(g,mat)
          }
          grid(n,m.chalk&&pink?m.chalk:m.tile,false)
          grid(near?8:4,m.ashlar,true)
       }
       function* soffit(k,m,near){
          vault(k,m,near)
          if(near){yield;ribs(k,m)}
          // The ceiling and side returns are drawn from both directions.
          // Close the arch and the walk at distant levels without loading
          // textures or repeating the tiny fittings inside the tunnel.
          if(!near)for(let t of side)
             k.box(t*(span+.093),spring*.514,(v0+v1)*.5,.193,spring*1.051,v1-v0,0x754232)
       }
       function gallery(k,m,s){
          const {box}=k,n=7,w=(v1-v0-.894)/n,A=v0+.447
          const depth=.179,r=w*.409,Y=1.711,h=.627
          const at=(x,y,d=0)=>[s*(span+d),y,x,x*.567,y*.561]
          const colors=[0xdad5c7,0xaaa59b,0x978c83,0x857d73,0x978c83,0xaaa59b,0xdad5c7]
          sheets(k,m.tile,q=>{
             for(let j=0;j<n;j++){
                const x=A+w*(j+.5),c=colors[j]
                q(at(x-w*.5,.142,depth),at(x+w*.5,.142,depth),
                  at(x+w*.5,spring+.023,depth),at(x-w*.5,spring+.023,depth),j===0||j===6?0x9b8881:0x675855)
                for(let i=0;i<12;i++){
                   const theta=i*PI/12,phi=(i+1)*PI/12
                   const p=x+r*cos(theta),v=Y+h*sin(theta),P=x+r*cos(phi),V=Y+h*sin(phi)
                   q(at(p,v),at(P,V),at(P,spring+.028),at(p,spring+.028),c)
                   q(at(p,v),at(P,V),at(P,V,depth),at(p,v,depth),0x725c50)
                }
                for(let t of side){
                   const u=x+t*r,z=x+t*w*.5
                   q(at(u,.18),at(z,.18),at(z,spring+.03),at(u,spring+.03),c)
                   q(at(u,.18),at(u,Y),at(u,Y,depth),at(u,.18,depth),0x766057)
                }
             }
          })
          sheets(k,m.ashlar,q=>{
             for(let j=0;j<n;j++){
                const x=A+w*(j+.5)
                q(at(x-.082,Y+h-.031,-.026),at(x+.082,Y+h-.031,-.026),
                   at(x+.134,Y+h+.231,-.026),at(x-.134,Y+h+.231,-.026),j===0||j===6?rim:grey)
             }
          })
          for(let i=0;i<=n;i++){
             const z=A+w*i
             box(s*(span+.022),.28,z,.282,.56,.344,0x716e61)
             box(s*(span-.005),.556,z,.301,.115,.396,0x9d9483)
             box(s*(span+.057),Y-.036,z,.211,.114,.414,0x95836d)
             if(i===n)continue
             box(s*(span+.123),.139,z+w*.5,.199,.301,w-.004,0x57554c)
             if(i===2||i===4){
                const u=s*(span-.096)
                for(let t of side)box(u,.209,z+w*.5+t*.451,.307,.4,.136,0x49453c)
                box(u,.429,z+w*.5,.47,.098,1.368,0x8e897c)
             }
          }
          const len=v1-v0
          box(s*(span+.086),spring-.052,(v0+v1)*.5,.283,.111,len-.074,0x797361)
          for(let z of [v0+.216,v1-.216])
             box(s*(span+.105),spring*.5-.014,z,.229,spring-.038,.444,0x857866)
       }
       // Inscope is a narrow half-oval in rough pink granite. Greyshot
       // carries West Drive on the much wider, flatter sandstone ellipse.
       // Greyshot's dressed sandstone scrolls stand in front of much
       // flatter rubble walls. The broad end volutes turn out toward
       // the walker. Keep them clear of the level path through the arch.
       function* scrolls(k,m,s,top,near){
          const v=s===1?v1:v0
          const faces=[0x91806c,0x887561,0x9b8268,0xb7a187,0x75614e,0xaa9272]
          for(let a of side){
             const X=a*(span+.638),Y=top(X)
             const at=(u,h,d)=>[X+u,h,v+s*d,(X+u)*.746+d*.615,h*.894]
             sheets(k,m.ashlar,q=>{
                function block(r,w,l,t,h,H,depth,D,ink){
                   const p=at(-r,h,l),b=at(r,h,l),A=at(-w,H,t),B=at(w,H,t)
                   q(p,b,B,A,ink)
                   q(A,B,at(w,H,D),at(-w,H,D),ink)
                   for(let x of side)q(at(r*x,h,l),at(w*x,H,t),at(w*x,H,D),at(r*x,h,depth),faces[1])
                }
                block(.381,.393,.27,.285,.174,Y-.147,-.046,-.046,faces[1])
                block(.469,.487,.348,.413,Y-.294,Y-.144,-.013,-.013,faces[2])
                block(.463,.456,1.592,1.576,-.19,.691,.024,.024,faces[1])
                block(.456,.426,1.576,1.492,.691,.791,.024,.024,faces[3])
                const curve=(f,u,t=0)=>{
                   const roll=.5-.5*cos(f*PI)
                   const h=.676+1.833*f+.112*sin(tau*f)
                   const d=1.464-1.139*roll+.081*sin(tau*f)
                   return at(u,h,d+t)
                }
                const n=near?18:7
                for(let i=0;i<n;i++){
                   const a=i/n,b=(i+1)/n
                   const widths=near?[-.366,-.31,-.286,-.244,-.202,.202,.244,.286,.31,.366]:[-.366,.366]
                   const bevel=[0,.019,.053,.059,.012,.012,.059,.053,.019,0]
                   for(let j=1;j<widths.length;j++){
                      const L=widths[j-1],R=widths[j],d=near?bevel[j-1]:0,D=near?bevel[j]:0
                      q(curve(a,L,d),curve(a,R,D),curve(b,R,D),curve(b,L,d),j%2?faces[2]:faces[3])
                   }
                   for(let u of [-.366,.366]){
                      const A=curve(a,u),B=curve(b,u)
                      q(A,B,at(u,B[1],.147),at(u,A[1],.147),faces[0])
                   }
                }
                if(!near)return
                for(let a of side){
                   const turn=(t,r,d)=>{
                      const b=t*tau
                      return at(a*(.372+d),2.292+r*cos(b),.462+r*sin(b))
                   }
                   for(let i=0;i<18;i++){
                      const f=i/18,F=(i+1)/18
                      q(turn(f,.253,0),turn(F,.253,0),turn(F,.223,.061),turn(f,.223,.061),faces[2])
                      q(turn(f,.223,.061),turn(F,.223,.061),turn(F,.168,.072),turn(f,.168,.072),faces[3])
                      q(turn(f,.168,.072),turn(F,.168,.072),turn(0,0,.044),null,faces[1])
                      q(turn(f,.05,.067),turn(F,.05,.067),turn(0,0,.119),null,faces[3])
                   }
                }
                // Small trefoil relief on the toe of the scroll.
                for(let i=0;i<7;i++){
                   const a=i*tau/7,b=a+.372
                   q(at(0,.976,1.482),at(.203*sin(a),.976+.226*cos(a),1.452),
                      at(.176*sin(b),.976+.217*cos(b),1.463),at(.073*sin(b),.976+.071*cos(b),1.508),faces[i%4])
                }
             })
             if(near)yield
          }
       }
       // Schist breaks across the natural grade, with pale laminae at
       // the shoulders and small pockets of washed soil in each split.
       // Keep the crown over the footprint centre and bury the perimeter
       // in the actual walking triangles, including the steeper east bank.
       function boulders(k,m,near){
          const R=k.rng(8107),n=near?13:7
          const palette=[0x756f66,0x686860,0x837b6e,0x928976,0x817d77,0x6e6a63]
          const layers=near?[[1.04,-.19,.55],[1,.167,.693],[.963,.314,.941],[.884,.365,.723],
             [.902,.416,.981],[.709,.65,1.014],[.505,.833,1.035],[.253,.961,1.159]]:
             [[1.03,-.19,.545],[.94,.324,.827],[.596,.772,1.003]]
          const curve=a=>Math.sign(a)*abs(a)**.827
          const pt=(u,f,v)=>[u,f,v,u*1.07+v*.443,v*.92+f*.876]
          function tint(c,t){
             return (floor(t*(c>>16))<<16)|(floor(t*(c>>8&255))<<8)|floor(t*(c&255))
          }
          sheets(k,m.ashlar,function* fragments(q){
             let nrock=0
             for(const [x,z,w,d,h]of stones){
                const y=sample(x,z)-floorY,phase=R()*tau,lean=(R()-.5)*.193
                const stripe=R()>.48,bedding=R()*.242-.139,compression=.64+.203*R()
                const cap=pt(x,y+h,z),ink=palette[floor(R()*palette.length)]
                let prev
                for(let i=0;i<=n;i++){
                   const r=phase+(i%n)*tau/n
                   const X=curve(cos(r)),Z=curve(sin(r))
                   const wear=sin(3*r+phase)+.561*cos(5*r+phase*.5)
                   const width=.952+.073*wear+.047*cos(7*r)
                   const crack=clamp(.419+.492*sin(3*r-phase)+.267*cos(r-2*phase))
                   const row=[]
                   for(let j=0;j<layers.length;j++){
                      const [scale,rise,light]=layers[j]
                      const bevel=j===3?.051-.096*crack:j===4?-.076+.083*crack:0
                      const side=width*(scale+bevel)+.046*sin(5*r+j*.74)
                      const u=w*(side*X+scale*lean),v=d*side*Z
                      const edge=sample(x+u,z+v)-floorY
                      const bed=rise+.083*scale*wear+.055*scale*sin(6*r+j*.36)
                      const y0=y+(edge-y)*compression+h*bed+u*bedding+.09*v*sin(phase)
                      const p=pt(x+u,j?y0:edge-.144,z+v)
                      if(j&&prev){
                         const streak=stripe&&j===4&&wear>.244&&crack>.5
                         const brightness=j===3?.981-.245*crack:light
                         const gray=brightness*(1+.086*sin(r*5+.611*j))*(.775+.225*clamp((p[1]-edge)/.218))
                         q(prev[j-1],row[j-1],p,prev[j],tint(streak?0xa59e82:ink,gray))
                      }
                      row.push(p)
                   }
                   if(prev)q(prev.at(-1),row.at(-1),cap,null,tint(ink,1.088+.075*wear))
                   prev=row
                }
                if(near&&++nrock%3===0)yield
             }
          })
       }
       function verge(k,m){
          // Gravel gathers at the stones. A few leaves spill from the
          // damp seam across the lip without coating the centre aisle.
          const R=k.rng(66401)
          const colors=[0x775538,0x8b643d,0x977858,0x55453a,0xbf985c,0x695a4a]
          const chip=[0x5c544a,0x72675a,0x484437,0x988d79,0x978e82,0x79746a]
          const at=(x,z,h)=>[x,sample(x,z)-floorY+h,z,x*1.713,z*1.754]
          sheets(k,m.ashlar,function* fallen(q){
             for(let sign of side){
                const count=k.eco?64:137
                for(let i=0;i<count;i++){
                   const x0=R(),v=v1+.296+10.71*x0*x0,coarse=R()<.351
                   const t=R(),off=coarse?.209+.83*t:-.328+.485*t+.136*sin(3*v)
                   const u=edgeAt(v,sign,off)
                   if(stones.some(([x,z,w,d])=>((x-u)/w)**2+((z-v)/d)**2<.962))continue
                   const angle=tau*R(),c=cos(angle),s=sin(angle)
                   const size=coarse?.016+.077*R():.024+.062*R()
                   const pt=(a,b,h)=>at(u+size*(a*c+b*s),v+size*(b*c-a*s),h)
                   if(coarse){
                      const top=pt(.07,-.073,size*(.32+.659*R()))
                      const a=pt(-.87,-.54,-.024),b=pt(.88,-.54,-.024)
                      const d=pt(.659,.67,-.024),e=pt(-.969,.766,-.024)
                      const ink=chip[floor(R()*6)]
                      q(a,b,top,null,ink);q(b,d,top,null,ink)
                      q(d,e,top,null,ink);q(e,a,top,null,ink)
                   }else{
                      const ink=colors[floor(R()*6)]
                      q(pt(-1,0,.009),pt(-.23,.514,.014),pt(.849,0,.022),pt(.084,-.492,.007),ink)
                   }
                }
                yield
             }
          })
       }
       function* staircase(k,m,near){
          const iron=0x45433c,bronze=0x857a64
          for(const [a,b,n]of flights){
             const pt=(s,t,y,offset=.006)=>{
                const u=mix(a[1],b[1],t)+s*(mix(a[2],b[2],t)-offset)
                const v=mix(a[0],b[0],t)
                return [u,y,v,u*.613,(v+y)*.722]
             }
             const rise=t=>drop+mix(a[3],b[3],t)+nosing
             sheets(k,m.ashlar,q=>{
                for(let i=0;i<n;i++){
                   const s=i/n,t=(i+1)/n,y=rise(s),h=rise(t)
                   const A=pt(-1,s,y),B=pt(1,s,y),C=pt(1,t,y),D=pt(-1,t,y)
                   const ink=[0xaca190,0xafa993,0xbab09c,0xafa68f][i%4]
                   q(A,D,C,B,ink)
                   q(C,D,pt(-1,t,h-.007),pt(1,t,h-.007),0x847767)
                   for(let l of side){
                      q(pt(l,s,y),pt(l,t,y),pt(l,t,h-.054),pt(l,s,y-.038),0x928472)
                   }
                   if(!near)continue
                   // Half-round worn edge with a dark joint just below.
                   const l=pt(-1,t,y),r=pt(1,t,y)
                   for(let [d,g,e,w,c] of [[0,0,lip,-.011,0xcdbda2],[lip,-.011,.012,-.028,0xafa490],[.012,-.028,0,-.037,0x706251]]){
                      const tip=(p,a,b)=>[p[0],p[1]+b,p[2]+a,p[3],p[4]+b]
                      q(tip(l,d,g),tip(r,d,g),tip(r,e,w),tip(l,e,w),c)
                   }
                }
             })
             if(near)yield
             for(let s of side){
                const line=t=>pt(s,t,rise(t)+.078,.113)
                const [u,h,v]=line(0),[x,y,z]=line(1)
                const posts=ceil(n/4)
                k.rod(u,h+.928,v,x,y+.928,z,.036,0x776f61,near?10:5)
                if(near)k.rod(u,h+.483,v,x,y+.483,z,.024,iron,7)
                for(let i=0;i<=posts;i++){
                   const t=i/posts,[X,H,Z]=line(t)
                   k.rod(X,H-.094,Z,X,H+.931,Z,.036,iron,near?9:5)
                   if(!near)continue
                   k.rod(X,H+.902,Z,X,H+.946,Z,.047,bronze,9)
                   k.rod(X,H+.111,Z,X,H+.176,Z,.052,0x514b43,8)
                }
             }
             if(near)yield
          }
       }
       function waymark(k){
          const key=pink?'inscopeSign':'dipwaySign'
          if(k.shared[key])return k.shared[key]
          const map=k.tex(192,224,(g,w,h)=>{
             const field=g.createLinearGradient(0,0,w,h)
             field.addColorStop(0,'#337c5d');field.addColorStop(.725,'#2b7454');field.addColorStop(1,'#256b4f')
             g.fillStyle=field;g.fillRect(0,0,w,h)
             g.fillStyle='#eeeacf';g.fillRect(0,h-19,w,19)
             g.textAlign='center';g.fillStyle='#f4eedb'
             g.font='bold 33px Arial';g.fillText(pink?'Inscope':'Dipway',w*.5,85)
             g.fillText('Arch',w*.5,123)
             g.fillStyle='#628272';g.fillRect(9,h-14,24,9)
             g.fillStyle='#344a3d';g.font='bold 8px Arial';g.fillText('Central Park Conservancy',106,h-6)
          },true)
          return k.shared[key]=new k.T.MeshStandardMaterial({map,roughness:.664})
       }
       // The metal skirt of each lantern curls down between the four
       // ribs holding the milk glass. Reuse its existing cast material.
       function tulipSkirt(k,mat){
          sheets(k,mat,q=>{
             const ring=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
             for(let j=0;j<32;j++){
                const a=PI*.25+tau*j/32,b=a+tau/32
                const bead=t=>ring(t,.223,3.735-.106*abs(cos(2*(t-PI*.25)))**5)
                q(bead(a),bead(b),ring(b,.235,3.771),ring(a,.235,3.771),0x29332e)
                const dot=t=>ring(t,.246,3.785+.003*sin(t*8))
                q(dot(a),dot(b),ring(b,.243,3.796),ring(a,.243,3.796),0x475044)
             }
          })
       }
       function* parkFixtures(k){
          const {box,rod}=k
          if(window.CityTulipGeometry){
             const T=k.T,mat=k.shared.greyTulip??=new T.MeshStandardMaterial({vertexColors:true,metalness:.154,roughness:.571})
             const geo=window.CityTulipGeometry(T)
             for(let [u,t]of lights){
                const h=sample(u,t)-floorY
                k.group(u,h,t,0,()=>{k.add(geo,mat);if(pink)tulipSkirt(k,mat)})
                if(!west){
                   const angle=(t<0?PI:0)+(u<0?-.269:t>0?-.334:.273)
                   k.group(u,h,t,angle,()=>{
                      box(0,1.664,.091,.529,.626,.029,0x576450)
                      k.plane(0,1.664,.108,.522,.617,waymark(k))
                      if(pink)for(let x of [-.227,.227])for(let y of [1.439,1.934])
                         rod(x,y,.103,x,y,.112,.0058,0x789283,6)
                      for(let d of [-.171,.171])rod(0,1.664+d,0,0,1.664+d,.086,.046,iron,8)
                   })
                }
             }
             geo.dispose()
             yield
          }
          if(!west)return
          const [x,v,a]=bench,y=sample(x,v)-floorY,C=cos(a),S=sin(a)
          // Seven-board park settee. The cast feet descend separately
          // to meet the sloping path at all four contact points.
          k.group(x,y,v,a,()=>{
             const rail=0x29322c,shade=0x19342a,green=0x2b4c39
             for(let i=0;i<5;i++){
                const z=(i-2)*.103
                box(0,.456+.052*z,z,1.984,.036,.094,i%2?green:0x294535,0,-.052)
             }
             for(let u of [-.774,.774]){
                box(u,.421,0,.055,.054,.554,rail,0,-.052)
                box(u,.327,0,.039,.031,.429,rail)
                for(let d of [-.211,.211]){
                   const h=sample(x+C*u+S*d,v-S*u+C*d)-floorY-y
                   const H=max(.013,(.439-h)*.5)
                   box(u,.427-H,d,.049,H*2+.061,.045,rail)
                   box(u,h+.012,d,.121,.026,.093,rail)
                }
                box(u,.661,-.249,.049,.597,.044,rail,0,-.146)
                box(u,.571,.207,.041,.243,.047,rail)
                rod(u,.673,.229,u,.673,-.258,.029,rail,8)
                for(let z of [-.206,0,.206])rod(u,.444,z,u,.478+.052*z,z,.009,0x968b68,6)
             }
             for(let h of [.747,.884]){
                const z=-.228-(h-.484)*.142
                box(0,h,z,1.983,.111,.031,h>.78?green:shade,0,-.145)
                for(let u of [-.774,.774])for(let d of [-.028,.028])
                   rod(u,h+d,z+.005,u,h+d,z+.024,.011,0x968c73,6)
             }
          })
          yield
       }
       // The Inscope cap is a low segmental arch. The survey flattens
       // the drive above the bridge, so a planted return closes the
       // bank between the curved dentil course and the upper ground.
       const rimTop=(x,s)=>max(.771,4.71+.044*(1-s)-.0639*x*x-.00059*x**4)
       const voussoir=y=>pink?.479+.207*y**4:.247
       function* ellipse(k,m,s,near){
          const v=s<0?v0:v1,R=k.rng((pink?1873:1862)+s)
          const at=(x,y,d=0)=>surfaceUV(x,y,v+s*d)
          const ht=x=>surface(x,v)-floorY
          const top=x=>pink?rimTop(x,s):ht(x)+.191
          const wide=west?15.24:9.87
          const band=west?.392:.548
          const tint=pink?[0xe0b49e,0xd7b3a7,0xc89f92,0xbc9b94,0xd4b2ae,0xb79488]:
             [0xb4b0a1,0xa8a99b,0xc5bba7,0xa89681,0xc4bca8,0x928a78]
          const sandstone=0x947457,trim=west?sandstone:0xbebeb9
          const wall=()=>tint[floor(6*R())]
          const n=near?(pink?17:27):11
          function course(t,r,d){
             const x=sin(t),y=cos(t)
             const p=at(x*(span+band*r),spring+y*(crown-spring+r*voussoir(y)),d)
             p[4]+=d*.892
             return p
          }
          sheets(k,m.ashlar,q=>{
             for(let i=0;i<n;i++){
                const a=PI*(i/n-.5),b=PI*((i+1)/n-.5),A=a+.00285,B=b-.00285
                const z=(pink?.217:.115)+(pink?.036:.017)*R(),base=near?z-(pink?.053:.036):z
                const cap=(t,d)=>at((span+band)*sin(t),top((span+band)*sin(t))-.102,d)
                q(course(a,0,-.066),course(b,0,-.066),cap(b,-.066),cap(a,-.066),shadow)
                // Close the curved sliver between the laid-up courses
                // above the crown and the outside of the arch ring.
                q(course(a,1,-.034),course(b,1,-.034),cap(b,-.034),cap(a,-.034),tint[i%6])
                // Chamfer the projecting wedge faces at all four edges.
                const o=course(A,0,base),p=course(B,0,base),e=course(B,1,base),f=course(A,1,base)
                if(near){
                   const u=course(A+.008,.071,z),w=course(B-.008,.071,z)
                   const h=course(B-.008,.936,z),t=course(A+.008,.936,z)
                   const color=west?(i%3?sandstone:0xa68669):i===8?0x9a9ea1:i%3===2?0xb1b3b1:stone[floor(R()*6)]
                   dressed(q,u,w,h,t,color,s,west?.021:.062)
                   if(west){
                      q(course(A,.031,.159),course(B,.031,.159),course(B,.216,.178),course(A,.216,.178),0xaf9074)
                      q(course(A,.031,.159),course(B,.031,.159),course(B,.019,.088),course(A,.019,.088),0x574236)
                      q(course(A,.216,.178),course(B,.216,.178),course(B,.222,.082),course(A,.222,.082),0x7c5b43)
                   }
                   q(o,p,w,u,west?0x604c3b:0x898b82)
                   q(p,e,h,w,west?0x735840:0x979b90)
                   q(e,f,t,h,west?0xb79b7b:0xd2cfc6)
                   q(f,o,u,t,trim)
                }else q(o,p,e,f,trim)
                q(o,p,course(B,0,-.096),course(A,0,-.096),pink?0x86847c:0x66523f)
                q(e,f,course(A,1,-.062),course(B,1,-.062),grey)
             }
          })
          yield
          // Keep the lower wall courses horizontal, scribing the upper
          // stones and the dentil cornice to the gradient of the road.
          for(let sign of side){
             sheets(k,m.ashlar,function* springers(q){
                const seam=.007,corner=span+band
                for(let j=0;j<19;j++){
                   const x=sign*mix(span,wide,j/19),u=sign*mix(span,wide,(j+1)/19)
                   const h=top(x),t=top(u)
                   q(at(x,-.157,-.117),at(u,-.157,-.117),at(u,t,-.117),at(x,h,-.117),shadow)
                }
                const n0=ceil(spring/.453),step=spring/n0
                for(let j=0;j<n0;j++){
                   const x=sign*span,u=sign*corner,y=step*j,Y=y+step-.012
                   q(at(x,y,.104),at(u,y,.104),at(u,Y,.104),at(x,Y,.104),west?sandstone:stone[j%5])
                   q(at(x,y,.104),at(x,Y,.104),at(x+sign*.024,Y,-.141),at(x+sign*.024,y,-.141),west?0x615347:grey)
                }
                const reach=y=>{
                   if(y<=spring)return corner
                   if(y>=crown+voussoir(1))return 0
                   let a=0,b=1
                   for(let i=0;i<11;i++){
                      const m=(a+b)*.5
                      if(spring+m*(crown-spring+voussoir(m))<y)a=m
                      else b=m
                   }
                   return corner*sqrt(1-a*a)
                }
                for(let j=0;j<14;j++){
                   if(near&&j===5)yield
                   const y=-.068+j*(pink?.456:.537)
                   let x=reach(y),first=true
                   while(x<wide-.021){
                      const b=min(wide,x+(near?(first&&j%2?.537:.879)+R()*.576:2.821))
                      const a=sign*(x+seam),c=sign*(b-seam),h=min(top(a)-.133,y+(pink?.443:.52))
                      const t=min(top(c)-.133,y+(pink?.443:.52)),z=.021+R()*.024
                      const d=first?sign*(reach(h)+seam):a
                      first=false;x=b
                      if(h<y+.012&&t<y+.012)continue
                      const A=at(a,y,z),B=at(c,y,z),U=at(c,max(t,y),z),V=at(d,max(h,y),z)
                      const ink=wall()
                      if(near&&x<8.16&&h>y+.061&&t>y+.061)dressed(q,A,B,U,V,ink,s,pink?.072:.037)
                      else q(A,B,U,V,ink)
                      if(near){
                         q(B,U,at(c,max(t,y),-.093),at(c,y,-.093),grey)
                         q(V,U,at(c,max(t,y),-.093),at(d,max(h,y),-.093),0x746e60)
                      }
                   }
                }
             })
             yield
             const x=sign*(span+band*.61)
             k.box(x,spring-.113,v+s*.038,band*1.29,.202,.488,pink?0xa9a69e:sandstone)
             k.box(x,spring-.019,v+s*.099,band*1.304,.084,.428,pink?0xc3c1ba:0xb4987b)
             if(near)yield
          }
          sheets(k,m.ashlar,q=>{
             const N=near?(pink?48:40):18
             for(let i=0;i<N;i++){
                const u=mix(-wide,wide,i/N),x=mix(-wide,wide,(i+1)/N)
                const Y=top(u),Z=top(x)
                if(pink){
                   const soil=[0x504936,0x56533e,0x514c3b,0x49472e]
                   const back=(x,z)=>at(x,z,-.107)
                   const height=t=>max(top(t)-.153,ht(t)+.024)
                   q(back(u,Y-.251),back(x,Z-.251),back(x,height(x)),back(u,height(u)),soil[i%4])
                   if(Y>ht(u)||Z>ht(x))q(at(u,Y,-.314),at(x,Z,-.314),at(x,ht(x)-.273,-.314),at(u,ht(u)-.273,-.314),0x989388)
                }
                const rail=(a,b,t,w,c)=>{
                  q(at(u,Y+a,t),at(x,Z+a,t),at(x,Z+b,t),at(u,Y+b,t),c)
                  q(at(u,Y+b,t),at(x,Z+b,t),at(x,Z+b,w),at(u,Y+b,w),c)
                  q(at(u,Y+a,t),at(x,Z+a,t),at(x,Z+a,w),at(u,Y+a,w),west?0x604b39:0x757671)
                }
                rail(-.14,.016,.273,-.321,pink?0x999c91:sandstone)
                rail(-.203,-.144,.192,-.085,pink?0x7b7f75:0x725738)
                if(near&&pink)rail(-.349,-.302,.195,-.033,0x8e9188)
                if(near&&pink){
                   // Cut each tooth to the pitch of this exact segment.
                   // Its ends die inside the two strings, with no nearly
                   // coplanar horizontal caps near the steep outer bays.
                   const tooth=(t,h,d)=>at(mix(u,x,t),mix(Y,Z,t)+h,d)
                   const a=tooth(.26,-.318,.172),b=tooth(.74,-.318,.172)
                   const c=tooth(.74,-.193,.172),d=tooth(.26,-.193,.172)
                   q(a,b,c,d,0xadb0a4)
                   q(a,d,tooth(.26,-.193,-.017),tooth(.26,-.318,-.017),0x797c75)
                   q(b,c,tooth(.74,-.193,-.017),tooth(.74,-.318,-.017),0x898b83)
                }
             }
          })
          yield
          if(west){
             yield*scrolls(k,m,s,top,near)
             yield*tracery(k,m,v,top,near)
          }
          else if(near){
             // The curved coping on the Pond face rises above the
             // verge. Keep the thin upper wire at walking grade behind
             // that stone and weave plants through the lower wires.
             const finish=0x283830
             let prev
             for(let i=0;i<=12;i++){
                const x=(i-6)*1.443,y=ht(x)-.173
                k.rod(x,y-.116,v,x,y+.91,v,.021,finish,6)
                k.rod(x,y+.894,v,x,y+.934,v,.029,iron,6)
                if(prev){
                   const [u,z]=prev
                   for(let h of [.22,.44,.661,.862])k.rod(u,z+h,v,x,y+h,v,h>.85?.017:.008,finish,5)
                }
                prev=[x,y]
             }
          }
       }
       function* tracery(k,m,v,top,near){
          // Paired sandstone coping courses sit over pierced, four-lobed
          // panels. Both sides and the reveals are visible from the drive.
          const earth=0x9a8067,cream=0xb79b7e,edge=0x71573f
          for(let j=0;j<=8;j++){
             const x=(j-4)*3.81,h=top(x)
             k.box(x,h+.516,v,.369,1.037,.418,earth)
             k.box(x,h+1.041,v,.452,.143,.49,cream)
             if(!j)continue
             const a=x-3.81,b=top(a),rise=Math.atan2(h-b,3.81)
             const length=hypot(3.81,h-b)-.341
             const line=(y,H,w,c)=>k.box((a+x)*.5,(h+b)*.5+y,v,length,H,w,c,0,0,rise)
             line(.088,.189,.37,earth);line(.912,.152,.382,earth)
             line(.979,.073,.415,cream)
             if(!near){line(.516,.635,.188,edge);continue}
             sheets(k,m.ashlar,q=>{
                const n=7,w=(3.81-.368)/n
                for(let i=0;i<n;i++){
                   const u=a+.184+(i+.5)*w,t=mix(b,h,(u-a)/3.81)
                   const pt=(step,inner,s)=>{
                      const angle=step*PI/8,dx=cos(angle),dy=sin(angle)
                      const r=inner?.582+.203*cos(angle*4):1/max(abs(dx),abs(dy))
                      const d=dx*r*w*.5
                      return [u+d,t+.508+dy*r*.335+d*(h-b)/3.81,v+s*.119,u+d,t+dy*r*.335]
                   }
                   for(let i=0;i<16;i++){
                      for(let s of side)q(pt(i,0,s),pt(i+1,0,s),pt(i+1,1,s),pt(i,1,s),earth)
                      q(pt(i,1,-1),pt(i+1,1,-1),pt(i+1,1,1),pt(i,1,1),edge)
                   }
                }
             })
             if(near||j%2===0)yield
          }
       }
       function* barrel(k,m,near){
          const N=near?27:7,wall=west?0x765b47:0x5d594f
          const bulb=pink?[.146,.387,.613,.854]:[]
          vault(k,m,near)
          yield
          if(pink)sheets(k,m.chalk||m.tile,q=>{
             for(let s of side)for(let j=0;j<N;j++){
                const a=mix(v0,v1,j/N),b=mix(v0,v1,(j+1)/N)
                const pt=(v,y)=>[span*s,y,v,v*.556,y*.561]
                const d=min(5,j,N-1-j)
                q(pt(a,.727),pt(b,.727),pt(b,spring+.018),pt(a,spring+.018),
                   [0xbcb5a3,0xaca18d,0x988d7b,0x857a6a,0x746a5c,0x60544b][d])
             }
          })
          sheets(k,m.ashlar,q=>{
             for(let s of side){
                const h=pink?.75:spring+.023
                const pt=(y,v,x=0)=>[s*(span+x),y,v,v*1.19,y]
                for(let j=0;j<N;j++){
                   const a=mix(v0,v1,j/N),b=mix(v0,v1,(j+1)/N)
                   q(pt(-.096,a),pt(-.096,b),pt(h,b),pt(h,a),0x424238)
                   for(let i=0;i<2;i++){
                      const y=i*h*.5,H=y+h*.5-.012
                      q(pt(y,a+.01,-.031),pt(y,b-.007,-.031),pt(H,b-.007,-.031),pt(H,a+.01,-.031),wall)
                   }
                }
             }
          })
          for(let s of side){
             const len=v1-v0
             k.box((span-.012)*s,pink?.753:spring-.042,(v0+v1)*.5,.143,.138,len-.146,pink?0x48433c:wall)
             k.box((span-.034)*s,.096,(v0+v1)*.5,.17,.218,len-.177,0x383731)
          }
          if(!near)return
          if(pink){
             const glow=k.shared.archGlass??=new k.T.MeshBasicMaterial({color:0xffeeb6})
             k.rod(0,crown-.017,v0+.153,0,crown-.017,v1-.153,.018,iron,7)
             for(let t of bulb){
                const v=mix(v0,v1,t)
                k.box(0,crown-.064,v,.334,.108,.412,0x363429)
                k.box(0,crown-.133,v,.396,.058,.437,0x625242)
                k.box(0,crown-.172,v,.324,.033,.352,glow)
                for(let x of [-.135,.135])k.rod(x,crown-.196,v-.191,x,crown-.196,v+.191,.009,iron,6)
                for(let j of side){
                   k.box(j*.185,crown-.086,v,.034,.082,.172,0x242725)
                   k.rod(j*.128,crown-.138,v,j*.188,crown-.027,v,.014,0xffdc84,6)
                }
             }
             // Cast circle between the two drains on the zoo threshold.
             // Keep the moving foot at the lip, even over the slots.
             for(let [x,z,r]of covers){
                k.rod(x,-.016,z,x,.006,z,r,0x3b372d,40)
                k.rod(x,-.011,z,x,.01075,z,r-.018,0x57534a,40)
                for(let i=-5;i<=5;i++){
                   const a=i*.046,L=sqrt((r-.062)**2-a*a)
                   k.box(x+a,.006,z,.014,.013,2*L,0x72695b)
                }
                for(let a of side){
                   k.box(x+a*.115,.009,z,.024,.008,.067,0x302e28)
                   for(let b of side)k.rod(x+.19*a,.003,z+.19*b,x+.19*a,.0135,z+.19*b,.011,0x7e735f,7)
                }
             }
             for(let s of side)for(let t of side){
                const u=t*1.616,v=s<0?v0+.539:v1-.539
                k.box(u,-.012,v,.318,.035,.498,0x615b50)
                for(let i=0;i<7;i++)k.box(u,-.009,v+(i-3)*.058,.251,.033,.036,0x252823)
             }
          }
          yield
       }
       function edgeAt(v,s,offset){
          const j=pairAt(v),a=rows[j],b=rows[j+1],t=(v-a.v)/(b.v-a.v)
          return mix(a.x,b.x,t)+s*(mix(a.w,b.w,t)+offset)
       }
       // A low mat of shade-tolerant leaves grows up the cut sides of
       // the approaches. Each runner follows the actual stitched bank,
       // including the splayed outfall at the two Greyshot portals.
       // A dense bank behind the north cornice hides the surveyed
       // road grade. On the Pond side, a large asymmetrical stand of
       // ivy cascades over the right-hand dentils and a few wedges.
       function* creepers(k,mat){
          for(const s of side){
             const v=s<0?v0:v1,R=k.rng(451+s)
             sheets(k,mat,q=>{
                function spray(x,y,w,h,d,lean,i,c,random=R){
                   const p=(a,b)=>{
                      const u=x+(a-.5)*w*(1+b*.17)+lean*b
                      const z=v+s*(d+b*(.021+random()*.055))
                      return [u,y-b*h+.081*(a-.5),z,((i%2)+.02+.96*a)*.5,1-((i>>1)+.02+.96*b)*.5]
                   }
                   q(p(0,0),p(1,0),p(1,1),p(0,1),c)
                }
                for(let x=-8.9;x<9;x+=.326+.177*R()){
                   const h=surface(x,v)-floorY+.282*R(),bottom=rimTop(x,s)-.167
                   if(h<bottom-.137)continue
                   for(let y=h+.126;y>bottom;y-=.449+.130*R()){
                      const depth=min(1.21,y-bottom+.5)
                      spray(x,y,.991+R()*.441,depth,-.075+R()*.116,(R()-.5)*.732,R()<.7?0:1,R()<.5?0xadb988:0xd7e8bb)
                   }
                }
                // Keep the park side of the upper wire open. On its
                // outer face ivy runs along the posts, spilling into the
                // shrubs above the stone rim.
                const branch=k.rng(7642+s)
                for(let x=-8.69;x<8.71;x+=.215+.178*branch()){
                   const y=surface(x,v)-floorY-.173
                   const t=.562+.292*sin(1.374*x+.92*s)+.343*branch()
                   const w=.599+.578*branch(),d=.071+.131*branch()
                   const tone=branch()>.48?0xc0d1b2:0xa1b88c
                   const left=x-w*.516,right=x+w*.521
                   const y0=y+.155,y1=y+t+.206
                   const p=(a,b)=>[mix(left,right,a),mix(y0,y1,b)+.098*a,
                      v+s*(d-.173*a-.126*b),.511+.478*a,.984-.476*b]
                   q(p(0,0),p(1,0),p(1,1),p(0,1),tone)
                   spray(x,y1+.176,.793*w,.67+.357*branch(),d,(branch()-.5)*.435,branch()<.63?0:1,tone,branch)
                }
                if(s<0)return
                for(let j=0;j<24;j++){
                   const x=.623+R()*3.84,y=rimTop(x,s)
                   const depth=min((1.416+R()*2.33)*(.43+.698*clamp(1-((x-2.64)/1.99)**2)),y-arch(x)+.074)
                   const w=.493+.432*R()
                   for(let h=0;h<depth;h+=.432+.184*R()){
                      const d=min(.882,depth-h+.223)
                      spray(x-.134*h,y+.227-h,w,d,.297+R()*.079,(R()-.5)*.373,h+.702>=depth?2:j%2,R()<.5?0xcce7bd:0xb4d2b1)
                   }
                   spray(x,y+.461,w,.656,.301+R()*.064,(R()-.5)*.217,j%2,0xbadaaa)
                }
             })
             yield
          }
       }
       function* runners(k){
          const sheet=window.Landmarks?.gapstow?.ivyMaterial
          if(!sheet)return
          const mat=yield* sheet(k),R=k.rng(west?15121:pink?91268:518713)
          if(pink)yield* creepers(k,mat)
          const color=[0xdde4cc,0xc7cfb0,0xabb6a5,0xcbd8c6,0xbac9af]
          for(let e of side)for(let s of side){
             const mouth=e<0?v0:v1
             const length=min(e<0?v0-start:end-v1,west?13.51:pink?8.04:10.535)-.851
             sheets(k,mat,q=>{
                // A folded patch rather than a straight row of cards.
                // Lay the first two points uphill with the leaf tips
                // falling toward the public walk. Break the edge where
                // the slope changes too fast for the leaves to follow.
                function carpet(t,d,w,h,lean,id){
                   const x=(id%2+.012)*.5,y=1-((id>>1)+.012)*.5
                   function at(a,b){
                      const r=max(.061,t+(a-.5)*w+lean*(b-.5))
                      const z=mouth+e*r,shift=d-min(h,d-.478)*b+.078*sin(t*1.8+d)*a
                      const u=edgeAt(z,s,shift)
                      const lift=.052+.043*sin(d*6.31+t+b*3.79)+.017*(1-b)
                      return [u,sample(u,z)-floorY+lift,z,x+.488*a,y-.488*b]
                   }
                   const a=at(0,0),b=at(1,0),c=at(1,1),l=at(0,1),m=at(.5,.5)
                   const ink=color[floor(R()*color.length)]
                   const flat=(a,b,c,d)=>e===s?q(a,d,c,b,ink):q(a,b,c,d,ink)
                   const deviation=abs((a[1]+c[1])*.5-m[1])
                   if(deviation>.081){
                      const g=at(.5,0),i=at(1,.5),j=at(.5,1),n=at(0,.5)
                      flat(a,g,m,n);flat(g,b,i,m);flat(m,i,c,j);flat(n,m,j,l)
                   }else flat(a,b,c,l)
                }
                for(let t=.376;t<length;t+=(k.eco?.872:.46)+R()*.308){
                   const z=mouth+e*t
                   const reach=(west?5.977:pink?3.737:4.44)+.696*sin(1.19*t+s)+.657*cos(.54*t-e)
                   for(let d=.984;d<reach;d+=.484+R()*.324){
                      const u=edgeAt(z,s,d)
                      if(u<lo+.85||u>hi-.85||west&&t<2.18&&abs(abs(u)-span-.543)<.786)continue
                      if(pink&&e>0&&stones.some(([a,b,w,d])=>abs(a-u)<w*.826&&abs(b-z)<d*.787))continue
                      const cover=.771+.318*sin(.831*t+s*.99+d*.538+e)*cos(d+t*.314)
                      const spread=(west?.4:pink?e>0?.507:.342:.327)+.84*(1-t/length)
                      if(R()>spread*cover)continue
                      carpet(t,d,1.013+R()*.581,.752+R()*.483,(R()-.5)*.714,R()<.65?0:R()<.56?1:2)
                   }
                   if(k.eco||R()>.72||west&&t<2)continue
                   const h=.147+R()*.149,w=.126+R()*.221,d=.352+.483*R()
                   const blade=(v,rise,tu)=>{
                      const u=edgeAt(v,s,d)+s*rise*.24
                      return [u,sample(u,v)-floorY+rise,v,tu,rise>0?.477:.01]
                   }
                   q(blade(z-w,h,.512),blade(z+w,h,.988),blade(z+w,-.026,.988),blade(z-w,-.026,.512),0xcfc1a1)
                }
             })
             yield
          }
       }
       function* banks(k){
          // The low, dark garden wire follows the foot of the bank at
          // Dipway. Sample each post from the actual stitched triangles.
          if(dip||west)for(let [a,b] of (dip?[[-33,v0-.514],[v1+.525,31]]:[[-28,v0-2.38],[v1+2.849,24.301]])){
             for(let s of side){
                let prev
                const n=ceil((b-a)/2.16)
                for(let i=0;i<=n;i++){
                   const v=mix(a,b,i/n),x=edgeAt(v,s,.347),y=sample(x,v)-floorY
                   k.rod(x,y-.084,v,x,y+.718,v,.0235,iron,5)
                   if(prev){
                      const [u,h,r]=prev
                      for(let d of [.126,.436,.65])k.rod(x,y+d,v,u,h+d,r,.009,iron,4)
                   }
                   prev=[x,y,v]
                }
             }
             yield
          }
          if(!window.CityBotanical)return
          yield* runners(k)
          const beds=window.CityBotanical(k,{name:id+' · banks',seed:31661,fine:false})
          const R=k.rng(west?52714:pink?9230:71607)
          for(let [a,b] of [[max(start+2,v0-24),v0-.641],[v1+.649,min(end-2,v1+23)]]){
             for(let s of side){
                for(let v=a;v<b;v+=.814+.693*R()){
                   const width=.963+.758*R(),edge=.491+width*.723+.368*R()
                   const x=edgeAt(v,s,edge)
                   if(x<lo+.971||x>hi-.971)continue
                   const y=sample(x,v)-floorY-.145
                   const observed=west&&min(abs(v-v0),abs(v-v1))<11.83
                   const clear=west&&(min(abs(v-v0),abs(v-v1))<2.12||abs(v-bench[1])<1.795&&s>0)
                   if(clear||lights.some(([a,b])=>hypot(x-a,v-b)<width*.546+.318))continue
                   if(pink&&v>v1&&stones.some(([a,b,w,d])=>abs(a-x)<w+.35&&abs(b-v)<d+.3))continue
                   beds.add('laurel',x,y,v,width,(.569+.719*R())*(observed?.341:1),0xfff6ce)
                   if(!k.eco&&R()<.51&&!observed){
                      const u=edgeAt(v,s,.546)
                      beds.add('grass',u,sample(u,v)-floorY-.066,v,.596,.266+R()*.177,0xd3b989)
                   }
                }
             }
             yield
          }
          beds.flush()
       }
       // At two hundred metres only the opening, deck and coping
       // contribute to the silhouette. This shell packs in one draw.
       function distant(k,mat){
          const wide=west?15.24:9.66,face=west?0x827769:pink?0xbe9d96:0xb3b1a6
          sheets(k,mat,q=>{
             const n=12
             for(let j=0;j<n;j++){
                const u=span*(j*2/n-1),x=span*((j+1)*2/n-1),h=arch(u),H=arch(x)
                q([u,h,v0],[x,H,v0],[x,H,v1],[u,h,v1],0x3c312d)
                for(let v of [v0,v1])
                   q([u,h,v],[x,H,v],[x,surface(x,v)-floorY+.169,v],[u,surface(u,v)-floorY+.169,v],face)
             }
             for(let s of side){
                const x=span*s
                q([x,0,v0],[x,0,v1],[x,spring,v1],[x,spring,v0],0x51443b)
                for(let v of [v0,v1]){
                   const u=wide*s
                   q([x,-.136,v],[u,-.136,v],[u,surface(u,v)-floorY+.169,v],[x,surface(x,v)-floorY+.169,v],face)
                   const a=surface(0,v)-floorY+.169,b=surface(u,v)-floorY+.169
                   if(west)q([0,a,v],[u,b,v],[u,b+.913,v],[0,a+.913,v],0x82654c)
                   else q([0,a+.716,v],[u,b+.716,v],[u,b+.845,v],[0,a+.845,v],iron)
                }
             }
             q([-span,0,v0],[span,0,v0],[span,0,v1],[-span,0,v1],0x464037)
          })
       }
       function build(k,b,lod=0){
          init(k)
          k.group(b.x,floorY,b.z,b.ry,()=>schedule(k,id,program()))
          function* program(){
             const plain=lod&&(k.shared.dipwayFar??=new k.T.MeshLambertMaterial({vertexColors:true,side:k.T.DoubleSide}))
             if(lod===2){distant(k,plain);return}
             const m=lod?{tile:plain,ashlar:plain}:yield* finish(k)
             if(dip)yield* soffit(k,m,!lod)
             else yield* barrel(k,m,!lod)
             yield
             for(let s of side){
                if(!dip)yield* ellipse(k,m,s,!lod)
                else{
                   yield* portal(k,m,s,!lod);yield
                   if(!lod){gallery(k,m,s);yield}
                }
             }
             if(pink){
                yield* staircase(k,m,!lod)
                boulders(k,m,!lod);yield
                if(!lod){verge(k,m);yield}
             }
             if(!lod){
                yield* parkFixtures(k)
                yield* banks(k)
             }
          }
       }
       return {terrain,terrainDelta,site:{bins:[],lon,lat,north:(CityGeo.theta-angle)/CityGeo.radians,
          w:2*max(-lo,hi),depth:2*max(-start,end),h:22,
          absoluteY:true,phased:true,phaseMid:true,phaseFar:true,nearRange:range,midRange:177,
          init,walk,block,build,maskTree,profile,v0,v1,span,crown,drop,bench,lights,flights,stair,stones}}
    }
    const list=paths.map(crossing)
    const sites=Object.fromEntries(paths.map(({id},i)=>[id,list[i].site]))
    // The three portals occupy disjoint cells. Testing tiles first
    // avoids allocating a clipper anywhere else in Manhattan.
    function terrain(k,c){
       if(c.z< -5600||c.z> -5280||c.x< -1440||c.x> -640)return null
       for(const path of list){
          const q=path.terrain(k,c)
          if(q)return q
       }
       return null
    }
    function terrainDelta(x,z){
       for(let i=0;i<list.length;i++){
          const d=list[i].terrainDelta(x,z)
          if(d)return d
       }
       return 0
    }
    return {terrain,terrainDelta,sites}
 })()
 // Sixth and Seventh Avenue entrances. Local station coordinates and
 // extents of the three plinths are tied to the 2017 return survey.
 // Keep the municipal perimeter's cross section at every splice.
 const southGates=(()=>{
    const monuments=[
       {id:'san',x:-335.82,z:-78.09,w:3.81,d:1.84,h:6.075,yaw:PI/2},
       {id:'marti',x:-297.18,z:-103.98,w:2.63,d:4.03,h:5.186,yaw:.047},
       {id:'bolivar',x:-253.91,z:-78.31,w:3.94,d:1.88,h:6.11,yaw:-PI/2}
    ]
    // [west, east, street line at west/east, west/east piers, plaque]
    const sixth=[[-348.3811,-341.97,-75.7585,-75.793,0,1,1],
       [-251.4,-207.5477,-76.015,-76.1128,1,0,-1]]
    const seventh=[[-626.4022,-597.38,-75.742,-75.81,0,1,1],
       [-593.12,-571.62,-75.822,-75.92,1,1,0],
       [-557.42,-555.72,-75.981,-75.988,1,1,0],
       [-551.29,-547.9198,-76.004,-76.0182,1,0,-1]]
    function inscriptions(k){
       if(k.shared.southGates)return k.shared.southGates
       const T=k.T
       const map=k.tex(768,768,(g,w,h)=>{
          g.clearRect(0,0,w,h)
          g.textAlign='center';g.textBaseline='middle'
          // One small set of incised gilded capitals for both gates.
          function line(s,y,H,ink,bevel){
             g.font=H+'px "Times New Roman",serif'
             const widths=Array.from(s,c=>g.measureText(c).width)
             const space=(w-64-widths.reduce((a,b)=>a+b))/(s.length-1)
             let x=32
             for(let i=0;i<s.length;i++){
                x+=widths[i]*.5
                g.fillStyle=bevel;g.fillText(s[i],x+1.7,y+2.6)
                g.fillStyle=ink;g.fillText(s[i],x,y)
                x+=space+widths[i]*.5
             }
          }
          line("ARTISTS' GATE",47,86,'#493c30','#edd8af')
          line("ARTISANS' GATE",143,82,'#463c33','#efdfc5')
          for(let [i,s]of ['JOS\u00c9 DE SAN MART\u00cdN','JOS\u00c9 MART\u00cd','SIM\u00d3N BOL\u00cdVAR'].entries()){
             line(s,240+106*i,i===0?63:77,'#c9b89a','#19191a')
          }
          g.font='31px "Times New Roman",serif'
          const relief=['SIMON BOLIVAR','EL LIBERTADOR','','NACIO EN CARACAS','EL 24 DE JULIO DE 1783',
             'MURIO EN SANTA MARTA','EL 17 DE DICIEMBRE','DE 1830']
          for(let [i,s]of relief.entries()){
             g.fillStyle='#242123';g.fillText(s,385,530+i*29)
             g.fillStyle='#dfbd81';g.fillText(s,384,529+i*29)
          }
       })
       return k.shared.southGates=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.28,roughness:.622})
    }
    function legend(q,x,y,z,angle,w,h,top,bottom){
       const sample=(s,t)=>[x+s*w*.5*cos(angle),y+t*h*.5,z-s*w*.5*sin(angle),.5+s*.5,1-(t===1?top:bottom)/768]
       q(sample(-1,-1),sample(1,-1),sample(1,1),sample(-1,1))
    }
    // At block distance each horse is a few pixels across. Approximate
    // the same volumes with diamond sections, all in a single batch.
    // In particular, keep San Martin's raised arm and the three
    // different back slopes as the tier changes.
    function horizon(k,mat,figures,H,runs){
       sheets(k,mat,q=>{
          function block(x,z,w,d,y,Y,col){
             const p=[[x-w,z-d],[x-w,z+d],[x+w,z+d],[x+w,z-d]]
             for(let i=0;i<4;i++){
                const [a,b]=p[i],[c,d]=p[(i+1)%4]
                q([a,y,b],[c,y,d],[c,Y,d],[a,Y,b],col)
             }
             q([x-w,Y,z-d],[x-w,Y,z+d],[x+w,Y,z+d],[x+w,Y,z-d],col)
          }
          for(let p of figures){
             const {x,z,yaw}=p,y=H(x,z),Y=y+p.h
             block(x,z,p.w*.5,p.d*.5,y-1.2,Y,0x494844)
             const c=cos(yaw),s=sin(yaw)
             const at=(a,b,d)=>[x+a*c+d*s,Y+b,z+d*c-a*s]
             function loft(rows,col=0x483627){
                let before=null
                for(let [b,z,w,h] of rows){
                   const loop=[at(-w,b,z),at(0,b+h,z),at(w,b,z),at(0,b-h,z)]
                   if(before)for(let j=0;j<4;j++)q(before[j],before[(j+1)%4],loop[(j+1)%4],loop[j],col)
                   before=loop
                }
             }
             function limb(x,b,d,X,B,D,r){
                const l=hypot(b-B,d-D)||1,v=r*(D-d)/l,t=r*(b-B)/l
                q(at(x-r,b,d),at(X-r,B,D),at(X+r,B,D),at(x+r,b,d),0x463523)
                q(at(x,b-v,d-t),at(x,b+v,d+t),at(X,B+v,D+t),at(X,B-v,D-t),0x4c3929)
             }
             const marti=p.id==='marti',general=p.id==='san'
             const y0=marti?2.12:general?1.9:1.71
             const dy=marti?.66:general?.47:.087,head=marti?3.74:general?3.36:2.85
             const nose=marti?.77:general?1.016:1.431
             loft([[y0-dy,-1.27,.063,.088],[y0-dy*.74,-.876,.45,.427],
                [y0,-.132,.471,.557],[y0+dy*.79,.631,.422,.535],
                [y0+dy,.945,.067,.132]])
             limb(0,y0,.517,0,head-.085,nose-.33,.289)
             limb(.031,head,nose-.367,.052,head-(marti?-.14:.312),nose+.263,.172)
             for(let a of [-1,1]){
                limb(a*.24,y0-dy,-.803,a*.21,0,-.784+.397*a,.096)
                limb(a*.22,y0+dy*.7,.736,a*.213,general?1.09:marti?1.55:.36,1.18+a*.114,.093)
             }
             limb(0,y0-dy,-1.051,0,marti?.718:general?.564:.132,-1.756,.155)
             const back=marti?-1.054:-.218
             limb(0,y0+.25,-.29,0,y0+1.472,back,.261)
             limb(.025,y0+1.43,back,.033,y0+1.88,back,.162)
             if(general)limb(-.216,3.113,-.14,-.632,3.98,.648,.091)
          }
          for(const [a,b,z,t]of runs){
             const n=ceil((b-a)/8.52)
             for(let i=0;i<n;i++){
                const x=a+(b-a)*i/n,X=a+(b-a)*(i+1)/n,u=z+(t-z)*i/n-.274,U=z+(t-z)*(i+1)/n-.274
                const p=(x,z,t,h)=>[x,H(x,z)+h,z+t]
                const A=p(x,u,.317,1.04),B=p(X,U,.317,1.04),C=p(X,U,-.317,1.04),D=p(x,u,-.317,1.04)
                q(A,B,C,D,0x938b7e)
                for(let s of [-1,1])q(p(x,u,.317*s,-.31),p(X,U,.317*s,-.31),s>0?B:C,s>0?A:D,0x685f58)
             }
          }
       })
    }
    // Fixed bronze groups at the head of the Avenue of the Americas.
    // Model the weight-bearing legs in plinth space. The trunk, neck,
    // tack and rider use separate frames so that all three silhouettes
    // read differently when viewed across Central Park South.
    function* equestrian(k,p,Y,lib,m,near,fine){
       const marti=p.id==='marti',san=p.id==='san',bol=!marti&&!san
       const F=lib.foundry(k,fine?2:near?1:0,true,1024)
       const {tube,oval,group,hoop,sheet,rod}=F
       const flank=0xb2763e,light=0xd79955,high=0xf0b768,recess=0x78401f,fold=0x8c5326,edge=0xe1a139
       const n=fine?12:near?9:6,half=fine?7:near?6:4,round=fine?2:1
       const pitch=marti?.665:san?.446:.073,c=cos(pitch),s=sin(pitch)
       const base=marti?2.121:san?1.902:1.717,offset=marti?-.154:san?-.081:-.208
       const project=(x,y,z)=>[x,base+c*y+s*z,offset+c*z-s*y]
       const atop=(fn)=>group(p.x,Y,p.z,p.yaw,0,0,fn)
       const horse=(fn)=>atop(()=>group(0,base,offset,0,-pitch,0,fn))
       const sides=[-1,1]
       const head=marti?.23:san?.742:.524
       horse(()=>{
          tube([[0,-.019,-1.218,.058,.071],[0,.007,-1.137,.301,.282],
             [0,.017,-.92,.422,.418],[0,.033,-.674,.434,.419],
             [0,-.043,-.324,.42,.447],[0,-.071,.039,.443,.501],
             [0,-.051,.403,.438,.543],[0,.012,.717,.412,.508],
             [0,.034,.947,.334,.393],[0,.038,1.124,.087,.171]],flank,n,[1,0,0],round)
          tube([[0,.001,.587,.347,.419],[0,.322,.731,.363,.408],
             [0,.593,.859,.296,.362],[0,.82,.944,.239,.311],
             [0,1.014,1.063,.19,.275],[0,1.096,1.198,.147,.182]],light,n,[1,0,0],round)
          group(0,1.075,1.157,0,head,0,()=>{
             tube([[0,0,-.167,.161,.182],[0,-.043,.053,.218,.241],
                [0,-.017,.23,.17,.177],[0,-.029,.487,.13,.12],
                [0,-.032,.579,.151,.148],[0,-.058,.661,.119,.094],
                [0,-.083,.691,.054,.043]],light,n,[1,0,0],round)
             for(let a of sides){
                tube([[a*.09,.088,-.125,.052],[a*.128,.217,-.157,.063],
                   [a*.151,.341,-.195,.009]],flank,half)
                oval(a*.167,-.107,.014,.071,.157,.13,flank,.49,0,0,half)
                oval(a*.17,.038,.196,.033,.041,.063,recess,.357,0,0,half)
                oval(a*.191,.058,.173,.023,.019,.043,high,.223,0,0,half)
                oval(a*.126,-.015,.572,.027,.055,.049,recess,.337,0,0,half)
                if(!near)continue
                tube([[a*.152,.197,-.137,.036],[a*.177,.079,.061,.023],[a*.19,-.056,.25,.017],
                   [a*.149,-.132,.504,.019]],edge,5)
                hoop(a*.149,-.123,.49,.055,.057,.011,high,9,0,PI/2)
             }
             if(!near)return
             hoop(0,-.043,.435,.143,.144,.022,edge,13)
             hoop(0,-.024,.097,.212,.247,.023,edge,15,-.139)
             tube([[0,-.14,.49,.091,.051],[0,-.174,.604,.091,.053],[0,-.152,.653,.065,.021]],fold,half)
             for(let i=0;i<4;i++){
                const x=i*.036-.054
                tube([[x,.126,-.142,.061],[x-.046,.211,-.03,.054],
                   [x-.114,.172,.139,.035],[x-.132,.1,.215,.007]],i%2?fold:light,5)
             }
          })
          for(let a of sides){
             oval(a*.225,-.126,.67,.234,.399,.269,flank,.261,0,-a*.106,half)
             tube([[a*.218,.172,.953,.047],[a*.311,.554,.934,.066],
                [a*.204,.863,1.016,.041],[a*.156,.947,1.171,.019]],light,half)
          }
          const count=fine?19:near?13:5
          for(let i=0;i<count;i++){
             const u=i/count,z=.42+u*.52,y=.238+u*.929,x=.041*sin(i*1.762)
             const sweep=marti?.379:san?.307:.151
             tube([[x,y,z,.061,.085],[x+.021,y+.168,z-.087,.075,.093],
                [x-.111,y+.137+.064*sin(i*1.86),z-sweep,.046],
                [x-.197,y+(marti?.061:-.092)+.081*cos(i*2.05),z-sweep-.084,.009]],i%3?fold:light,near?5:4)
          }
          // The back pad, rolled cantle and girth follow the arch of the ribs.
          oval(0,.353,-.138,.454,.143,.514,fold,0,0,0,n)
          for(let a of sides){
             tube([[0,.439,.232,.071],[a*.298,.329,.241,.062],
                [a*.431,.098,.233,.052],[a*.403,-.292,.199,.053],
                [a*.216,-.528,.128,.058],[0,-.565,.108,.047]],edge,half)
             if(near)sheet(8,6,(u,v)=>{
                const t=(u-.5)*.841
                return [a*(.267+.199*sin(v*1.896)),.356-v*(.57-.188*abs(2*t)),t-.174,.861+.125*cos(u*19)]
             },flank)
          }
       })
       yield
       atop(()=>{
          const rump=project(0,.077,-1.105)
          const tx=san?-1.913:marti?-1.688:-1.491
          for(let j=0;j<(fine?8:near?5:1);j++){
             const u=j===0?0:sin(j*1.774),a=j?.048:.105
             tube([[...rump,a],[.049*u,rump[1]-.14,rump[2]-.19,a*1.32],
                [.127*u,bol?.938:rump[1]-.312,tx+.136,a*1.27],
                [.176*u,bol?.421:marti?.834:1.046,tx+.105*u,a],
                [.157*u,bol?.043:marti?.631:.614+.184*u,tx+(marti?.511:-.198)+.183*u,.012]],j%2?flank:fold,half,null,round)
          }
          for(let a of sides){
             const l=a<0
             const [x,y,z]=project(a*.247,-.064,-.821)
             const end=marti?(l?-.119:-1.233):san?(l?-.721:-1.219):l?-1.147:-.789
             const fy=bol&&!l?.085:0
             tube([[x,y+.221,z-.03,.116,.241],[x,y-.029,z+.012,.229,.358],
                [a*.296,y-.311,z+.081,.188,.237],[a*.298,y-.544,z-.076,.117,.151],
                [a*.261,.598+.17*(y-1.2),end-.215,.091,.114],
                [a*.247,.444,end-.146,.064,.062],[a*.227,.208+fy,end-.047,.058],
                [a*.223,.145+fy,end-.024,.083],[a*.221,.082+fy,end+.036,.051]],flank,n,[1,0,0],round)
             tube([[a*.224,.136+fy,end+.013,.066,.079],[a*.224,.023+fy,end+.051,.105,.134],
                [a*.224,fy,end+.058,.112,.144]],fold,half,[1,0,0])
             const [X,Y,Z]=project(a*.213,-.231,.755)
             const knee=marti?(l?[2.223,1.522]:[1.889,1.393]):san?(l?[1.748,1.249]:[1.626,1.079]):l?[.775,.527]:[1.323,1.281]
             const hoof=marti?(l?[1.998,1.333]:[1.017,1.099]):san?(l?[1.143,1.282]:[1.103,.918]):l?[.021,.758]:[.894,.732]
             const [u,v]=knee,[h,t]=hoof
             tube([[X,Y+.208,Z-.014,.139,.204],[a*.249,Y+.012,Z+.013,.181,.209],
                [a*.281,Y*.54+u*.46,Z*.54+v*.46,.117,.128],
                [a*.282,u+.033,v-.024,.084,.095],[a*.281,u,v,.09,.091],
                [a*.274,h*.526+u*.474,t*.574+v*.426,.059,.066],
                [a*.267,h+.204,t-.035,.067],[a*.262,h+.129,t-.011,.073],
                [a*.262,h+.053,t+.032,.048]],light,n,[1,0,0],round)
             tube([[a*.262,h+.154,t-.011,.061,.081],[a*.261,h+.05,t+.042,.091,.123],
                [a*.252,h-.023,t+.071,.097,.124]],fold,half,[1,0,0])
             if(!near)continue
             tube([[x,y+.293,z-.155,.051],[a*.419,y+.036,z-.115,.085],
                [a*.412,y-.277,z+.149,.055],[a*.316,y-.429,z+.172,.011]],light,6)
          }
          if(marti){
             tube([[0,.014,.309,.186],[.074,.194,.514,.071],
                [.144,.419,.862,.074],[.203,.646,.936,.062],[.256,1.093,1.124,.037]],light,half,null,round)
             for(let a of sides){
                tube([[.062,.223,.491,.055],[a*.181,.392,.416,.037],[a*.157,.52,.184,.009]],flank,half)
                oval(a*.137,.366,.363,.091,.093,.157,light,.688,.172*a,0,half)
             }
          }
       })
       yield
       const [_,y,z]=project(0,.493,-.093),lean=marti?-.698:san?-.037:.019
       const body=fn=>atop(()=>group(0,y,z,0,lean,marti?.135:0,fn))
       body(()=>{
          tube([[0,-.068,-.057,.189,.184],[0,.159,-.031,.268,.211],[0,.396,.012,.221,.163],
             [0,.633,.044,.282,.196],[0,.817,.015,.353,.192],[0,.911,.003,.25,.143],
             [0,.969,.017,.119,.131],[0,1.069,.036,.101,.098]],light,n,[1,0,0],round)
          for(let a of sides){
             const raised=san&&a<0
             const elbow=raised?[-.456,1.11,.264]:marti?[a*.468,.384,-.113]:[a*.367,.464,.126]
             const hand=raised?[-.578,1.438,.588]:marti?[a*.253,.294,.247]:[a*.113,.469,.488]
             tube([[a*.202,.821,.022,.114],[a*.338,.751,.025,.14],
                [...elbow,.105],[.43*elbow[0]+.57*hand[0],.43*elbow[1]+.57*hand[1],.43*elbow[2]+.57*hand[2],.091],
                [...hand,.071]],flank,half,null,round)
             if(!near)oval(...hand,.093,.138,.108,edge,raised?.688:0,0,0,half)
             else group(...hand,raised?.153:0,raised?.858:.644,raised?.139:-a*1.371,()=>lib.hand(F,false))
             if(raised){
                tube([[hand[0]-.023,hand[1]+.043,hand[2]+.063,.027],
                   [hand[0]-.074,hand[1]+.174,hand[2]+.192,.023],
                   [hand[0]-.096,hand[1]+.234,hand[2]+.241,.011]],edge,half)
             }
             if(!near)continue
             oval(a*.294,.866,.029,.103,.043,.176,high,0,0,-a*.229,half)
             tube([[a*.157,.921,.129,.043],[a*.104,.794,.194,.036],[a*.015,.483,.194,.018]],edge,5)
             if(!marti)for(let j=0;j<5;j++)oval(a*.074,.471+.071*j,.19+.011*j,.024,.022,.018,high,0,0,0,5)
          }
          if(near){
             hoop(0,.326,.005,.249,.197,.047,fold,15,PI/2)
             hoop(0,.94,.021,.138,.135,.031,edge,12,PI/2)
          }
          if(bol||marti){
             const reach=bol?1.643:.687
             sheet(near?28:10,near?14:5,(u,v)=>{
                const a=(u-.5)*(bol?3.214:2.51),flute=.104*cos(19*a+v*.986)+.043*sin(a*8.1-v)
                const width=.306+v*(bol?.297:.155)+v*flute
                return [sin(a)*width,.849-v*(reach+.061*sin(a*9.828)+.212*cos(a)),
                   -.304*v-.89*cos(a)*width+.173*sin(a)*v-.04,.891+1.23*flute]
             },bol?flank:fold)
          }
       })
       atop(()=>{
          for(let a of sides){
             const bx=marti?.53:.471,by=marti?-.464:-.706,bz=marti?.621:.235
             tube([[a*.122,y+.115,z,.152],[a*.31,y+.051,z+.112,.192],
                [a*.471,y-.068,z+.458,.161],[a*.478,y-.132,z+.511,.141],
                [a*bx,y-.279,z+.398,.119],[a*bx,y+by,z+bz,.081]],flank,n,[1,0,0],round)
             oval(a*bx,y+by-.013,z+bz+.12,.104,.087,.202,fold,marti?-.37:.229,0,0,half)
             if(near){
                hoop(a*bx,y+by+.021,z+bz+.081,.133,.145,.02,edge,12,.11)
                rod([a*bx,y+by+.159,z+bz+.074],[a*.447,y+.047,z+.093],.024,fold)
             }
          }
          if(near)for(let a of sides){
             const [x1,y1,z1]=project(a*.158,1.075-.123*cos(head)-.49*sin(head),1.157-.123*sin(head)+.49*cos(head))
             const nearHand=marti?[a*.224,y+.391,z+.018]:[a*.131,y+.487,z+.477]
             tube([[x1,y1,z1,.024],[a*.239,y1-.093,z1-.213,.022],
                [a*.274,(y1+nearHand[1])*.5-.216,z1*.47+nearHand[2]*.53,.019],
                [...nearHand,.021]],edge,near?5:4,null,round)
          }
       })
       if(near)yield
       body(()=>group(0,1.183,.044,marti?-.243:san?-.13:.074,marti?.223:san?-.111:.072,marti?.154:0,()=>{
          lib.portrait(F,false,true)
          if(near&&marti)for(let a of sides){
             tube([[0,-.073,.161,.021],[a*.045,-.079,.164,.024],[a*.097,-.102,.138,.011]],fold,5)
          }
          if(near&&!marti)for(let a of sides)for(let i=0;i<3;i++){
             oval(a*.132,.033+.049*i,-.086,.053,.066,.118,flank,.259,0,.187*a,half)
          }
       },1.073))
       if(near)yield
       yield*F.emitPages(m.bronze)
    }
    function station(name,x0,z0,w,d,runs,figures){
       const [lon,lat]=CityGeo.inverse(...world(x0,z0))
       let elevation
       function init(k){elevation=k.height}
       const H=(u,v)=>elevation(...world(u,v))
       const apron=({x,z,w,d,id})=>id==='marti'?[x-4.53,z-1.226,x+4.368,z+3.397]:
          [x-w*.5-.84,z-d*.5-.68,x+w*.5+.84,z+d*.5+.68]
       // The light-coloured wing walls are a separate family from
       // the narrow brown perimeter wall. The western wall doubles
       // back from the name pier opposite San Martin.
       const wings=figures.length?[
          [-342.47,-79.26,-342.44,-76.38],[-301.29,-105.1,-298.47,-105.1],
          [-295.89,-104.95,-293.08,-104.93],[-255.29,-79.21,-255.28,-83.61],
          [-252.25,-77.4,-252.23,-76.283],[-252.24,-76.283,-251.35,-76.289]]:[]
       const flags=figures.map(apron)
       function walk(u,v){
          u+=x0;v+=z0
          for(const [a,b,c,d] of flags)if(u>a&&u<c&&v>b&&v<d){
             const dx=(c-a)/ceil((c-a)/1.251),dz=(d-b)/ceil((d-b)/1.17)
             const x=(u-a)%dx,z=(v-b)%dz
             return H(u,v)+(min(x,dx-x,z,dz-z)<.0045?.026:.033)
          }
          return null
       }
       function solid(u,v,pad=0){
          for(let i=0;i<figures.length;i++){
             const p=figures[i]
             if(abs(u-p.x)<p.w*.5+.075+pad&&abs(v-p.z)<p.d*.5+.075+pad)return true
          }
          for(let i=0;i<wings.length;i++){
             const [a,b,c,d]=wings[i]
             const du=abs(a-c)<abs(b-d)?.289:.041,dv=.33-du
             if(abs(u-(a+c)*.5)<abs(c-a)*.5+du+pad&&abs(v-(b+d)*.5)<abs(d-b)*.5+dv+pad)return true
          }
          if(abs(v+76.21)>1.02+pad)return false
          for(let i=0;i<runs.length;i++){
             const r=runs[i]
             if(u<r[0]-.037-pad||u>r[1]+.037+pad)continue
             const mid=r[2]+(r[3]-r[2])*clamp((u-r[0])/(r[1]-r[0]))-.274
             const pier=(r[4]&&u<r[0]+.723)||(r[5]&&u>r[1]-.723)
             if(abs(v-mid)<(pier?.426:.345)+pad)return true
          }
          return false
       }
       const block=(u,v)=>solid(u+x0,v+z0)
       function maskTree(x,z){
          const [u,v]=local(x,z)
          if(solid(u,v,.272))return true
          if(figures.length&&abs(u+331.45)<.33&&abs(v+81.84)<.33)return true
          // Restrict crown clearance to the stone apron and a small
          // band beyond it. Preserve both sidewalk rows on 59th.
          for(const [a,b,c,d]of flags)if(u>a-.65&&v>b-1.24&&u<c+.65&&v<d+.47)return true
          return false
       }
       function clearPlanting(clear){
          for(const [a,b,c,d]of flags)clear(...world((a+c)*.5,(b+d)*.5),(c-a)*.5+.1,(d-b)*.5+.1,A)
          for(const [a,b,v,t]of runs)clear(...world((a+b)*.5,(v+t)*.5-.274),(b-a)*.5+.1,.46,A)
          for(const [a,b,c,d]of wings)clear(...world((a+c)*.5,(b+d)*.5),hypot(a-c,b-d)*.5+.08,.32,A-atan2(d-b,c-a))
       }
       function build(k,b,lod=0){
          init(k)
          const lib=window.CityParkCast,far=lod===2,near=!lod,fine=near&&!k.eco
          const R=k.rng(figures.length?68271:512443)
          k.group(b.x,0,b.z,b.ry,()=>k.group(-x0,0,-z0,0,()=>schedule(k,name,program())))
          function* program(){
             if(far){
                const plain=k.shared.dipwayFar??=new k.T.MeshLambertMaterial({vertexColors:true,side:k.T.DoubleSide})
                horizon(k,plain,figures,H,runs);return
             }
             const mat=lib?yield*lib.palette(k):{stone:new k.T.MeshStandardMaterial({side:k.T.DoubleSide,vertexColors:true})}
             yield
             for(let [i,p]of figures.entries()){
                foundation(p,mat)
                granite(p,i,mat)
                yield
                if(near)yield*heraldry(p,mat)
                if(lib)yield*equestrian(k,p,H(p.x,p.z)+p.h,lib,mat,near,fine)
             }
             if(wings.length){
                for(const ab of wings)wing(ab,mat.stone)
                yield
             }
             for(const run of runs)yield*wall(run,mat.stone)
          }
          function foundation(p,m){
             const [a,b,c,d]=apron(p)
             const nx=near?ceil((c-a)/1.251):1,nz=near?ceil((d-b)/1.17):1
             sheets(k,m.stone,q=>{
                function slab(x,y,X,Y,ink,dy){
                   const pts=[world(x,y),world(x,Y),world(X,Y),world(X,y)]
                   const draw=poly=>{
                      const t=poly.map(([u,v])=>{
                         const [l,r]=local(u,v)
                         return [l,elevation(u,v)+dy,r]
                      })
                      for(let i=2;i<t.length;i++)q(t[0],t[i-1],t[i],null,ink)
                   }
                   if(elevation.polygon)elevation.polygon(pts,draw);else draw(pts)
                }
                const sx=(c-a)/nx,sz=(d-b)/nz
                if(near)slab(a,b,c,d,0x615c51,.026)
                for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
                   const x=a+i*sx,z=b+j*sz,r=near?.0045:0
                   slab(x+r,z+r,x+sx-r,z+sz-r,[0xb2aaa0,0xaaa59c,0xb7afa2,0xaaa39a][floor(R()*4)],.033)
                }
                // Tuck the outer stone course into the lower lawn.
                const e=[[a,b],[a,d],[c,d],[c,b]]
                for(let i=0;i<4;i++){
                   const [x,z]=e[i],[X,Z]=e[(i+1)%4]
                   const count=ceil(hypot(x-X,z-Z)/.34)
                   const v=(j,s)=>{const u=x+(X-x)*j/count,v=z+(Z-z)*j/count;return [u,H(u,v)+s,v]}
                   for(let j=0;j<count;j++)q(v(j,.029),v(j,-.31),v(j+1,-.31),v(j+1,.029),0x948d80)
                }
             })
          }
          // Sculpted heraldic relief stands clear of the polished stone.
          // The small charges are a relief impression at viewing distance.
          function* heraldry(p,m){
             if(!m.bronze||p.id==='marti')return
             const {x,z,w,d,h}=p,y=H(x,z),san=p.id==='san'
             for(let side of [-1,1]){
                sheets(k,m.bronze,q=>{
                   function crest(a,X,Y,Z,r,kind){
                      const c=cos(a),s=sin(a)
                      const v=(u,y,t)=>[X+c*u*r+s*t,Y+y*r,Z-s*u*r+c*t]
                      const n=kind%2?12:10
                      function bezel(i,r,t){
                         const ang=tau*i/n
                         const h=cos(ang),w=sin(ang)
                         const width=kind%2?1:.938+.072*h
                         return v(r*w*.663*width,r*h*(kind%2?1:.936)+.064,t)
                      }
                      for(let j=0;j<n;j++){
                         q(bezel(j,.938,.002),bezel(j+1,.938,.002),bezel(j+1,1,.037),bezel(j,1,.037),0x56462f)
                         q(bezel(j,1,.037),bezel(j+1,1,.037),bezel(j+1,.863,.047),bezel(j,.863,.047),0x806a50)
                         q(bezel(j,.863,.047),bezel(j+1,.863,.047),v(0,.053,.066),null,0x554435)
                      }
                      const diamond=(u,y,du,dy,t,ink)=>{
                         const length=hypot(du,dy),a=.131*dy/length,b=-.131*du/length
                         const A=v(u-du,y-dy,t),B=v(u+a,y+b,t+.022),C=v(u+du,y+dy,t+.006),D=v(u-a,y-b,t+.022)
                         q(A,B,C,null,ink);q(C,D,A,null,0x69543f)
                      }
                      for(let s of [-1,1]){
                         for(let j=0;j<7;j++){
                            const a=(j/6-.5)*2.084
                            diamond(s*cos(a)*.824,sin(a)*.971-.083,s*(.077-.198*sin(a)),.209*cos(a),.034,j%2?0x665640:0x887057)
                         }
                         diamond(s*.207,-.973,s*.397,-.131,.036,0x735940)
                         diamond(s*.22,.121,-s*.084,.368,.076,0x78634d)
                      }
                      for(let j=0;j<6;j++){
                         const a=tau*j/6
                         diamond(.273*sin(a),.648+.313*cos(a),.108*sin(a),.108*cos(a),.059,0x886e54)
                      }
                   }
                   const edge=side*(w*.5+.001)
                   crest(PI*.5*side,x+edge,y+h*.623,z,san?.536:.438,san?1:2)
                   const plane=z+side*(d*.5+.001),a=side===1?0:PI
                   if(!san){
                      for(let j of [-1,0,1]){
                         crest(a,x+1.238*j,y+h*.63,plane,.386,j+2)
                         if(j)crest(a,x+1.238*j,y+h*.387,plane,.386,j+3)
                      }
                   }else{
                      // Small provincial panels along the upper courses.
                      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
                         const X=x+(j-1.5)*.848,Y=y+h*(.543+.085*i)
                         const v=(u,v,t)=>[X+u,Y+v,plane+t*side]
                         q(v(-.171,-.18,.011),v(.171,-.18,.011),v(.171,.18,.011),v(-.171,.18,.011),0x665c52)
                         for(let s of [-1,1]){
                            q(v(0,-.136,.034),v(.101*s,-.032,.028),v(.101*s,.117,.019),v(0,.103,.051),0x817261)
                            q(v(.106*s,-.072,.021),v(.128*s,.061,.026),v(.153*s,.125,.033),null,0x604f3e)
                         }
                      }
                   }
                })
                yield
             }
          }
          function granite(p,i,m){
             const {x,z,w,d,h}=p,y=H(x,z)
             sheets(k,m.polished||m.stone,q=>{
                function ring(dy,l,bevel=.034){
                   const a=w*.5+l,b=d*.5+l,t=bevel
                   return [[-a,-b+t],[-a,b-t],[-a+t,b],[a-t,b],[a,b-t],[a,-b+t],[a-t,-b],[-a+t,-b]]
                      .map(([u,v])=>[x+u,y+dy,z+v])
                }
                let prev=ring(-1.4,.058)
                function band(dy,l,c,bevel){
                   const next=ring(dy,l,bevel)
                   for(let j=0;j<8;j++)q(prev[j],prev[(j+1)%8],next[(j+1)%8],next[j],j%2&&c!==0x32312e?0x575656:c)
                   prev=next
                }
                band(.273,.058,0x44413e)
                band(.307,.012,0x5e5d58)
                band(.326,.012,0x373838)
                band(.331,0,0x343431)
                for(let t of p.id==='marti'?[.466,.779]:[.248,.499,.752]){
                   band(t*h-.009,0,0x4e4e4a)
                   band(t*h-.004,-.006,0x373636)
                   band(t*h+.005,-.006,0x32312e)
                   band(t*h+.011,0,0x595957)
                }
                band(h-.156,0,0x51514e)
                band(h-.144,.008,0x32312e)
                band(h-.024,.008,0x484848)
                band(h,-.007,0x63635f)
                for(let j=1;j<7;j++)q(prev[0],prev[j],prev[j+1],null,0x5d5c57)
             })
             sheets(k,inscriptions(k),q=>{
                for(let s of [-1,1]){
                   const a=s<0?PI:0,front=z+s*(d*.5+.008)
                   if(p.id==='marti'){
                      legend(q,x,y+h*.634,front,a,1.79,.234,297,394)
                   }else if(p.id==='san'){
                      legend(q,x,y+h*.358,front,a,2.921,.344,191,288)
                   }else{
                      legend(q,x,y+h*.384,front,a,1.166,.156,403,500)
                      legend(q,x+s*(w*.5+.008),y+h*.373,z,PI*s*.5,2.17,.965,511,756)
                   }
                }
             })
          }
          function wing([x,z,a,b],mat){
             const len=hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len
             const count=near?ceil(len/1.516):2
             sheets(k,mat,q=>{
                const grade=r=>H(x+r*dx,z+r*dz)
                function band(j,r,w,W,y,Y,tint){
                   const at=(t,o,h)=>[x+dx*t-dz*o,grade(t)+h,z+dz*t+dx*o]
                   const v=[at(j,w,y),at(r,w,y),at(r,-w,y),at(j,-w,y)]
                   const V=[at(j,W,Y),at(r,W,Y),at(r,-W,Y),at(j,-W,Y)]
                   for(let i of [0,1,2,3])q(v[i],v[(i+1)%4],V[(i+1)%4],V[i],tint)
                   q(V[0],V[1],V[2],V[3],tint)
                }
                band(0,len,.204,.204,-.413,1.041,0x706961)
                for(let j=0;j<count;j++){
                   const l=j*len/count+.004,r=(j+1)*len/count-.004
                   band(l,r,.253,.246,-.182,.147,0xaea196)
                   band(l,r,.231,.231,.152,1.001,j%2?0xc7b8a8:0xbfb3a7)
                   band(l,r,.255,.249,1.009,1.131,0xd1c4b4)
                }
             })
          }
          function* wall([a,c,z,t,left,right,sign],mat){
             const line=x=>z+(t-z)*(x-a)/(c-a)
             const courses=[0x686059,0x665f58,0x706861,0x5e5651,0x786e61,0x675d56,0x726860]
             const rise=x=>H(x,line(x))
             const l=a+left*.719,r=c-right*.719
             const plaque=sign>0?r-1.452:l+1.452
             // Each short masonry run follows the local sidewalk grade.
             // Overlap the deep footing with the survey ground on both sides.
             const n=ceil((r-l)/4.82)
             for(let i=0;i<n;i++){
                const x=l+(r-l)*i/n,X=l+(r-l)*(i+1)/n
                sheets(k,mat,q=>{
                   function stone(x,X,b,h,rear,front,ink,bevel=0,flat=false){
                      const lo=rise(x),hi=flat?lo:rise(X),u=line(x),v=line(X)
                      const p=[x,lo+b,u+front],P=[X,hi+b,v+front],A=[x,lo+h,u+front-bevel],B=[X,hi+h,v+front-bevel]
                      const s=[x,lo+b,u+rear],S=[X,hi+b,v+rear],C=[x,lo+h,u+rear+bevel],D=[X,hi+h,v+rear+bevel]
                      q(p,P,B,A,ink);q(S,s,C,D,ink)
                      q(A,B,D,C,ink)
                      q(s,p,A,C,ink);q(P,S,D,B,ink)
                   }
                   stone(x+.001,X-.001,-.39,.834,-.534,-.012,near?0x443f39:0x665f58)
                   const dx=(X-x)/(near?4:2)
                   for(let j=0;j<(near?4:2);j++){
                      const p=x+dx*j
                      stone(p+.005,p+dx-.005,-.26,.145,-.577,.019,0x716a60,.004)
                      stone(p+.005,p+dx-.005,.835,1.011,-.605,.057,j%2?0x958b7f:0x918a80,.009)
                   }
                   if(near){
                      for(let j=0;j<3;j++){
                         const bottom=.151+j*.228
                         for(let p=x;p<X-.04;){
                            let b=p+max(.381,.834+R()*.722-(j%2&&p===x?.478:0))
                            if(b>X-.282)b=X
                            stone(p+.005,b-.005,bottom,bottom+.216,-.555-.006*R(),.005+.01*R(),courses[floor(R()*7)],R()*.008)
                            p=b
                         }
                      }
                   }
                   for(let p of [left&&!i?a:null,right&&i===n-1?c-.719:null])if(p!==null){
                      stone(p,p+.719,-.39,1.038,-.62,.072,0x898174,.012,true)
                      stone(p-.022,p+.741,1.021,1.165,-.644,.096,0x999184,.014,true)
                      stone(p-.008,p+.727,1.165,1.178,-.63,.082,0xa8a096,.006,true)
                   }
                   if(sign&&(sign>0?i===n-1:i===0)){
                      stone(plaque-1.066,plaque+1.066,.573,.824,-.034,.031,0x554a3a)
                      stone(plaque-1.039,plaque+1.039,.584,.813,.029,.044,0xa99475,.002)
                   }
                })
                if(sign&&(sign>0?i===n-1:i===0)){
                   sheets(k,inscriptions(k),q=>{
                      const a=plaque-1.039,b=plaque+1.039
                      const v=runs===sixth?0:96
                      const p=(x,i,j)=>[x,rise(x)+(j?.593:.808),line(x)+.051,i,1-(v+94*j)/768]
                      q(p(a,0,1),p(b,1,1),p(b,1,0),p(a,0,0))
                   })
                }
                if(near&&i%3===2)yield
             }
             yield
          }
       }
       return {bins:[],lon,lat,north:29,w,depth:d,h:28,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,
          nearRange:figures.length?102:66,midRange:figures.length?246:149,init,build,block,walk,maskTree,clearPlanting,
          monuments:figures,edgeRuns:runs,wings}
    }
    return {artistsGate:station('artistsGate',-278,-90,148,50,sixth,monuments),
       artisansGate:station('artisansGate',-587,-80,84,20,seventh,[])}
 })()
 window.CitySouthArches=southArches
 window.Landmarks||={}
 Object.assign(window.Landmarks,southArches.sites,southGates)
 window.Landmarks.wollmanDeck={bins:[],lon:-73.97436826914252,lat:40.76818715805964,north:29,
    w:107,depth:79,h:21,absoluteY:true,phased:true,phaseMid:true,nearRange:112,midRange:287,
    seats:levelSeats,walk:viewWalk,block:viewBlock,groundDelta:overlookDelta,build:buildClub}
 window.Landmarks.kinderberg=kinderberg
 window.Landmarks.dairyLawn={bins:[],lon:-73.97361538315896,lat:40.768569735594625,north:29,
    w:84,depth:98,h:25,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,nearRange:116,midRange:292,
    walk:(u,v)=>outcropHeight(u-250,v-448),groundDelta:lawnDelta,build:buildLawn}
 window.Landmarks.dairy={bins:[],lon:-73.97373515820951,lat:40.769071192922254,north:29,
    w:36,depth:37,h:16,absoluteY:true,phased:true,phaseMid:true,nearRange:104,midRange:334,build:buildDairy}
 window.Landmarks.delacorteClock=delacorteSite
 window.Landmarks.seaLions=seaLions()
 window.Landmarks.parkSouth={phased:true,phaseMid:true,phaseFar:true,label:'Dairy and Central Park Zoo',bins,ignoreBins:bins,lon:-73.97255740809298,lat:40.768535260637606,north:29,w:366,depth:425,h:41,absoluteY:true,walk,block,maskTree,maskFurniture,walls,init,build,
    get exteriorGuests(){
      return [clubGuest(24,3.474,.959,.283,'coffee'),clubGuest(24,4.674,1.183,.132,'view'),
              clubGuest(27,2.341,1.268,-.46,'phone'),clubGuest(27,3.953,.893,-.264,'coffee')]
    },
    get exteriorGroups(){return [{...clubGuest(25,4.887,1.25,.13),size:2}]}
 }
})()
