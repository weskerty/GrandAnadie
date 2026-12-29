'use strict'
// Seated crowds. Reuse the measured seating points supplied to the chair
// instancer. The entire upper house costs one draw per tier. Only a handful
// of accessible seats near the eye use the full portrait and finger rigs.
;(()=>{
const {PI,sin,cos,abs,hypot,min,max,floor}=Math
const sets=new WeakMap(),both=[-1,1]
const formal=[0x232128,0x382e2b,0x202832,0x4c272e,0x343941,0x222326,0x393840,0x303848,
  0x606567,0xa59982,0xa19c92,0x924039,0x2d4c55,0x645552,0x615e76,0x434533,
  0x343742,0x1f2329,0x2d363a,0x293644,0x4a3235,0x996258,0x828d92,0x2f3836]
const tones=[0x6f4334,0xa06341,0x975c42,0xb9825d,0xcb8b62,0xe6b58f,0xeabfa5,0xe8bea2,0xdca884,0xd09972,0xd59172,0xd39776,0xd5a17b]
const hair=[0x241e1b,0x2d241e,0x201c1c,0x41322d,0x171516,0x795343,0x59402f,0x9c734c,0xa69583,0xc6beb0,0x291d19,0x53271b,0xc09155]
function model(T,eco,upper){
 const pos=[],info=[],index=[]
 // The shape sweeps in XZ, with optional forward bend. AO at the lower
 // rim of each profile keeps the audience grounded against the velvet.
 function profile(m,n,rows,s=0,sign=1){
    const a=pos.length/3
    for(let j=0;j<rows.length;j++){
      const [y,rx,rz,z,x,ao=1,dy=0]=rows[j]
      for(let i=0;i<n;i++){
        const t=i*2*PI/n
        pos.push(x*sign+sin(t)*rx,y+dy*cos(t),z+cos(t)*rz)
        info.push(m,ao,s)
        if(!j)continue
        const u=a+(j-1)*n+i,v=a+(j-1)*n+(i+1)%n
        index.push(u,v,u+n,v,v+n,u+n)
      }
    }
 }
 profile(1,eco?6:8,[
   [.468,.148,.113,.019,0,.41],[.711,.17,.124,.004,0,.684],
   [.913,.21,.117,.025,0,.892],[.967,.183,.106,.022,0],[1.01,.057,.053,.018,0,.82]
 ])
 // Neck, chin, cheeks, skull and the swept back of the hair. Hairline
 // changes height around the skull, with longer cuts on selected slots.
 profile(2,6,[[.977,.052,.055,.036,0,.41],[1.097,.061,.063,.029,0,.51]],1)
 profile(2,eco?7:9,[
   [1.037,.045,.065,.064,0,.57],[1.107,.082,.101,.041,0,.918],
   [1.203,.082,.095,.037,0],[1.267,.041,.058,.026,0,.927]
 ],1)
 profile(3,eco?8:9,[
    [1.113,.084,.116,.023,0,.66,.108],[1.222,.098,.113,.019,0,.912,.042],
    [1.292,.057,.075,.018,0,1,.003],[1.307,.001,.001,.008,0,.95]
 ],2)
 if(!eco){
   profile(2,4,[[1.104,.014,.017,.134,0,.729],[1.155,.009,.013,.126,0,1]],1)
   profile(4,4,[[.83,.002,.007,.141,0,.8],[.974,.067,.011,.126,0],[1.01,.02,.008,.07,0]],0)
 }
 for(const s of both){
    profile(1,upper?4:5,[[.611,.049,.055,.129,.192,.713],[.84,.056,.067,.024,.181,.916],[.949,.041,.047,.014,.155]],0,s)
    if(upper)continue
    profile(1,4,[[.654,.041,.053,.287,.093,.694],[.694,.046,.108,.199,.146,.842],[.733,.004,.018,.174,.14,.749]],0,s)
    profile(2,4,[[.616,.024,.041,.318,.068,.548],[.663,.041,.059,.308,.067,.792],[.691,.018,.027,.315,.068,.992]],0,s)
    profile(5,4,[[.045,.066,.071,.367,.099,.405],[.46,.076,.098,.363,.113,.443],[.6,.077,.201,.208,.098,.708],[.635,.036,.102,.18,.106,.636]],0,s)
    if(!eco){
      profile(6,5,[[.008,.066,.114,.402,.097,.411],[.084,.059,.1,.385,.095,.536]],0,s)
      profile(2,4,[[1.099,.009,.015,.031,.082,.576],[1.155,.015,.021,.036,.082,.752]],1,s)
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('dress',new T.Float32BufferAttribute(info,3))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
function cloth(k){
 const {T}=k
 const m=new T.MeshBasicMaterial({side:T.DoubleSide})
 m.name='Concert · evening dress'
 m.customProgramCacheKey=()=> 'audience-v1'
 m.onBeforeCompile=s=>{
   s.uniforms.audienceTime=k.time||{value:0}
   s.vertexShader='attribute vec3 dress;attribute vec4 evening,skinTone,hairTone,expression;uniform float audienceTime;varying vec3 crowdColor;varying vec3 facePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 p=position;
     facePoint=dress.x==2.&&dress.z==1.?position:vec3(0.);
     float seed=expression.x;
     float t=audienceTime+seed*45.8;
     float breathing=sin(t*(1.372+expression.w*.267));
     float sh=sin(t*.369)*smoothstep(.28,.88,cos(t*.51+seed*5.));
     float turn=.071*sin(t*.817)+sh*.256+expression.z;
     float co=cos(turn),si=sin(turn);
     float cr=hairTone.a;
     vec3 n=normal;
     float v=clamp((p.y-.457)*2.,0.,1.);
     float leaning=.02*sin(t*.746+seed)+.143*(seed-.653);
     if(dress.z>.5){
        if(dress.z>1.5){
           float back=1.-smoothstep(-.058,.047,p.z);
           float curl=sin(104.*p.x-72.*p.y+51.*p.z);
           p.y-=smoothstep(.551,.887,cr)*back*max(0.,1.269-p.y)*1.35;
           p.y+=cr*cr*.033;
           p.xz*=1.+cr*.104+.033*curl;
           p.y+=min(1.,max(0.,.304-cr)*6.)*.025;
        }
        p.xz=mat2(co,-si,si,co)*p.xz;
        n.xz=mat2(co,-si,si,co)*n.xz;
        p.y+=.008*breathing;
     }
     p.x*=evening.a;
     p.z+=v*(leaning+.006*breathing);
     p.x+=v*(.027*sin(13.*seed)+.008*sh);
     p.y=clamp(p.y/.48,0.,1.)*expression.y+max(0.,p.y-.48)*skinTone.a;
     vec3 base=dress.x<1.5?evening.rgb:dress.x<2.5?skinTone.rgb:dress.x<3.5?hairTone.rgb:dress.x<4.5?vec3(.71,.667,.564):dress.x<5.5?mix(evening.rgb,vec3(.022,.017,.024),.73):vec3(.013,.011,.012);
     vec3 normalL=normalize(mat3(instanceMatrix)*n);
     float keyLight=max(.0,dot(normalL,vec3(.246,.671,.699)));
     float backLight=max(.0,dot(normalL,vec3(-.387,.84,-.382)));
     vec3 tint=vec3(.31,.241,.2)+vec3(.74,.614,.491)*keyLight+vec3(.815,.529,.341)*backLight*backLight;
     float head=dress.z>.5?step(2.51,dress.x):0.;
     crowdColor=(tint*base+vec3(.043,.028,.017)*pow(max(.0,normalL.y),6.)*(.531+head))*dress.y;
      vec3 transformed=expression.w<0.?vec3(0.):p;
   `)
   s.fragmentShader='varying vec3 crowdColor;varying vec3 facePoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     diffuseColor.rgb=crowdColor;
     if(facePoint.z>.078&&facePoint.y>1.048){
       vec2 face=vec2(abs(facePoint.x),facePoint.y-1.149);
       float x=abs(face.x-.033);
       float y=face.y+x*.14;
       float aa=clamp(fwidth(face.y)*.68,.002,.018);
       float socket=1.-smoothstep(.0,.032,length(vec2(x,.825*y)));
       float brow=(1.-smoothstep(.003,.006+aa,abs(y-.018+.189*x)))*(1.-smoothstep(.013,.029,x));
       float eye=(1.-smoothstep(.003,.006+aa,abs(y)))*(1.-smoothstep(.008,.015+aa,x));
       float mouth=(1.-smoothstep(.002,.006+aa,abs(face.y+.063-.11*face.x)))*(1.-smoothstep(.013,.032,face.x));
       diffuseColor.rgb*=1.-.346*socket-.46*eye-.28*brow-.077*(1.-smoothstep(.004,.012,abs(face.x-.009)));
       diffuseColor.rgb*=mix(vec3(1.),vec3(.625,.37,.32),mouth);
     }
   `)
 }
 return m
}
const tailoring=[0,1,4,8,0,5]
function separation(a,b){
 const dr=(a>>>16)-(b>>>16),dg=(a>>>8&255)-(b>>>8&255),db=(a&255)-(b&255)
 return dr*dr+.86*dg*dg+.74*db*db
}
// Guests in touching seats should generally have different silhouettes and
// value ranges. Resolve collisions locally, preserving all ticket positions,
// heights and sightlines. Never advance the occupancy RNG to change a dye.
function fittings(bins,x,y,z,n,style,shirt,hairs){
 const col=floor(x/1.4),row=floor(z/1.4),key=col*65536+row
 const near=[]
 for(let u=col-1;u<=col+1;u++)for(let v=row-1;v<=row+1;v++){
   const a=bins.get(u*65536+v)
   if(a)for(const q of a){
     const dx=q.x-x,dz=q.z-z
     if(abs(q.y-y)<.46&&dx*dx+dz*dz<1.78)near.push(q)
   }
 }
 const j=n%tailoring.length
 let type=tailoring[j],best=-1
 for(let t=0;t<9;t++){
   const seed=Math.imul(n+(t*1051),0x6ad4bacd)>>>0
   const suit=t?style[(seed>>>5)%style.length]:shirt
   const cut=t?hair[(seed>>>14)%hair.length]:hairs
   const shape=tailoring[(j+t)%tailoring.length]
   let score=1
   for(const q of near){
     const tone=min(1,separation(q.shirt,suit)/2550)
     const locks=min(1,separation(q.hairs,cut)/3025)
     const variety=(shape===q.type?.02:.188)+tone*.448+locks*.364
     score=min(score,variety)
   }
   if(score>best){
     best=score;type=shape
     shirt=suit;hairs=cut
   }
   if(best>.716)break
 }
 if(!bins.has(key))bins.set(key,[])
 const q={x,y,z,shirt,hairs,type}
 bins.get(key).push(q)
 return q
}
function install(k,chairs,title,options={}){
 const {T}=k
 if(!T?.InstancedMesh||!k.parent?.isObject3D)return
 const frame=k.frame(),group=k.parent
 if(!sets.has(group))sets.set(group,[])
 const rand=k.rng(896526+chairs.length*19+(options.seed||0))
 const style=options.dress||formal,bins=new Map()
 // Small clusters of empty seats, and clearer rows beside the rear boxes.
 // Leave the featured box and both aisle routes unobstructed.
 const circle=title==='Dress Circle'||title==='Balcony'
 const parquet=title==='Parquet'
 const deck=options.h??(parquet?.489:circle?.545:.562)
 const chairsOn=[],data=[[],[],[],[]],m=new T.Matrix4(),color=new T.Color()
 let pair=.91
 for(let j=0;j<chairs.length;j++){
   const [x,y,z,a]=chairs[j]
   if(j%2===0)pair=rand()
   const skip=options.keepOut?options.keepOut(x,y,z,a):(
     (!parquet&&abs(x)<2.49&&z< -14&&title==='First Tier')||
     (parquet&&z>6.71&&abs(x)<2.81)||
     (parquet&&z< -10.3&&abs(x)>3&&abs(x)<6.3))
   if(skip||.62*rand()+.38*pair>(options.occupancy??(circle?.458:parquet?.672:.498)))continue
   const n=floor(rand()*4294967295),h=.922+rand()*.139,w=.851+rand()*.197
   const jacket=style[floor(rand()*style.length)],skin=tones[floor(rand()*tones.length)]
   const cut=hair[floor(rand()*hair.length)]
   const {shirt,hairs,type}=fittings(bins,x,y,z,n,style,jacket,cut)
   for(const [i,hex,v] of [[0,shirt,w],[1,skin,h],[2,hairs,rand()]]){
     color.setHex(hex);data[i].push(color.r,color.g,color.b,v)
   }
   const target=Math.atan2(-x,13.7-z)-a
   const look=max(-.71,min(.71,Math.atan2(sin(target),cos(target))*.81))+(rand()-.5)*.193
   data[3].push(rand(),deck,look,.011+.938*rand())
   chairsOn.push({x,y,z,a,n,look,deck,skin,hairs,shirt,w,h,type})
 }
 if(!chairsOn.length)return
 const geo=model(T,k.eco||!parquet,!parquet),material=cloth(k)
 const people=new T.InstancedMesh(geo,material,chairsOn.length)
 people.name='Concert · '+title
 people.matrixAutoUpdate=false;people.matrix.copy(frame)
 people.userData.carnegie=options.room??2
 people.castShadow=people.receiveShadow=false;people.raycast=()=>{}
 const names=['evening','skinTone','hairTone','expression']
 for(let j=0;j<4;j++){
   const att=new T.InstancedBufferAttribute(new Float32Array(data[j]),4)
   if(j===3)att.setUsage(T.DynamicDrawUsage)
   geo.setAttribute(names[j],att)
 }
 const pos=new T.Vector3(),heading=Math.atan2(frame.elements[8],frame.elements[10])
 for(let j=0;j<chairsOn.length;j++){
   const q=chairsOn[j]
   m.makeRotationY(q.a);m.setPosition(q.x,q.y,q.z);people.setMatrixAt(j,m)
   pos.set(q.x,q.y,q.z).applyMatrix4(frame)
   q.x=pos.x;q.y=pos.y;q.z=pos.z;q.a+=heading
 }
 people.computeBoundingSphere();people.boundingSphere.radius+=.94
 geo.addEventListener('dispose',()=>people.dispose())
 group.add(people)
 sets.get(group).push({geo,people,chairsOn})
}
function guest(k,q){
 const o=k.walkers.create(q.n,q.type)
 o.look|=1280
 o.build*=.956;o.width=q.w;o.scale=q.h;o.drape*=.42;o.poise*=.32
 const c=new k.T.Color()
 for(const [i,t] of [[0,q.skin],[4,q.hairs],[8,q.shirt],[12,0x26252b]]){
   c.setHex(t);o.colors.set([c.r,c.g,c.b],i)
 }
 return Object.assign(o,{x:q.x,z:q.z,dir:q.a,rest:true,seat:q.deck,role:'listener',enclosed:true,flatCourt:true,
    audience:true,fixedFloor:true,platform:q.y-(k.height?.(q.x,q.z)||0),nod:-.115+.105*o.relax,lookTo:q.look*.79,
    putAway:true,stance:.014,dining:false,aisle:'auditorium'})
}
function collect(k,site,offer){
 const group=site?.group,rows=sets.get(group)
 if(!rows||!group.visible)return
 const {eye}=k
 const capture=k.eco?3.13:4.316
 for(const {geo,people,chairsOn} of rows){
   if(!people.visible)continue
   const attr=geo.attributes.expression
   let dirty=false
   for(let j=0;j<chairsOn.length;j++){
     const q=chairsOn[j],dx=q.x-eye.x,dy=q.y+.87-eye.y,dz=q.z-eye.z
     const d2=dx*dx+dy*dy+dz*dz
     const shared=attr.getW(j)<0
     const near=d2<(capture+(shared?.284:0))**2
     if(near!==shared){attr.setW(j,-attr.getW(j));dirty=true}
     if(near)offer(q.o??=guest(k,q))
   }
   if(dirty)attr.needsUpdate=true
 }
}
window.CityHouseSeats={install,collect,sets}
})()
