// Washington Square Park horticulture. Coordinates follow the Arch frame.
// The NYC Forestry survey fixes the stem positions and diameters. Height,
// branching and garden drifts are estimated from the canopy and park photos.
// https://data.cityofnewyork.us/d/hn5i-inap
// https://www.washingtonsqpark.org/interests/horticulture
;(()=>{
 const {sin,cos,sqrt,PI,hypot,abs,max,min,floor}=Math,tau=2*PI
 const enqueue=(k,jobs)=>{if(k.phases)k.phases(...jobs);else for(const job of jobs)job()}
 const contains=(outline,x,z)=>window.CityGeo.contains(outline,x,z)
 // Taxa joined once on location (tolerance .06 m) to all 275 retained
 // roots in districts/washington.js. Index order follows that inventory.
 const elms=new Set([0,12,19,33,46,76,93,95,98,107,123,125])
 const japonica=new Set([5,10,23,61,65,69,70,71,74,75])
 const holly=new Set([193,194,199,204,205,219,224,225,232,241,246,255,257,258])
 const redwoods=new Set([97,99,108,115,121,124,127,129,135,141,145,146,166,173,177,178,202,216,218,229,238,244])
 const spruces=new Set([239,250,251,259,263,264,268,269,272,273,274])
 const cache=new WeakMap()
 function resources(k){
   const {T}=k,saved=cache.get(k.shared)
   if(saved)return saved
   // A cold botanical atlas is built one quadrant at a time. The cursor
   // survives cancellation. A second tile can resume at the first missing
   // quadrant, without overdrawing leaves or changing their random shades.
   const paint=[]
   let cursor=0
   const atlas=k.tex(384,384,c=>{
     const r=k.rng(2719)
     const line=(x,y,u,v,w,col)=>{
       c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     }
     for(let batch=0;batch<4;batch++)paint.push(function crownSprays(){
       if(cursor!==batch)return
       // Bottom left, a leafy inside branch. Each irregular spray carries
       // its own brightness, branch density and softly serrated outline.
        c.save();c.beginPath();c.rect(2,194,188,188);c.clip();c.translate(96,288)
       for(let j=batch*33;j<min(131,(batch+1)*33);j++){
          const t=j*2.39996,d=(64+12*r()+7*sin(5*t)+5*cos(9*t))*sqrt(r()),x=d*cos(t),y=d*sin(t)
          const tone=.556+.443*r()+d*.0031+.12*sin(t*3.8)
          line(x*.693,y*.653,x,y,.83,'#524423')
         for(let i=0;i<17;i++){
            const a=t+i*2.4,l=12.76*sqrt(r()),f=tone*(.639+.593*r())
           c.fillStyle='rgb('+floor(95*f)+','+floor(129*f)+','+floor(54*f)+')'
            const u=cos(a),v=sin(a),h=3.29+r()*6.64,w=2.53+r()*2.83
            const X=x+l*u,Y=y+l*v
            c.beginPath();c.moveTo(X,Y)
            c.quadraticCurveTo(X+.33*u*h-v*w,Y+.33*v*h+u*w,X+u*h,Y+v*h)
            c.quadraticCurveTo(X+.58*u*h+v*w,Y+.58*v*h-u*w,X,Y);c.fill()
         }
       }
       c.restore()
       cursor++
     })
     for(let batch=0;batch<3;batch++)paint.push(function boughs(){
       if(cursor!==batch+4)return
       // Lower-right atlas quadrant is a feathery bough on a long, thin
       // rachis. It grows along V, from the lower edge to a pointed tip.
       c.save();c.beginPath();c.rect(193,193,190,190);c.clip();c.translate(288,381)
       if(!batch)line(0,0,0,-184,3,'#58462d')
       for(let j=batch*18;j<min(53,(batch+1)*18);j++){
         const y=-j*3.35,f=1-j/53,t=(j%2?1:-1)*(31+46*r())*f**.54
         const lift=31*f+5*r()
         line(0,y,t,y-lift,1.91,'#4b5724')
         for(let i=0;i<14;i++){
           const q=i/14,x=t*q,Y=y-q*lift,g=69+67*r()+q*24
           c.strokeStyle='rgb('+floor(g*.685)+','+floor(g)+','+floor(g*.516)+')'
           for(let l=-2;l<=2;l++){
             const h=(.77+1.32*r())*(.29+f*.71)
             line(x,Y,x+t*.078+l*3.36*h,Y-(16-4*abs(l))*h,1.94+r()*1.8,c.strokeStyle)
           }
         }
       }
       c.restore()
       cursor++
     })
     paint.push(function hostaLeaves(){
       if(cursor!==7)return
       // Ribbed, variegated Hosta, seen under the mature shade trees.
       c.save();c.translate(96,189)
       for(const side of [1,-1]){
         const paint=(size,color)=>{
           c.save();c.scale(side*size,1)
           c.beginPath();c.moveTo(0,0);c.bezierCurveTo(96,0,102,-73,56,-133)
           c.quadraticCurveTo(34,-161,0,-184);c.closePath()
           c.fillStyle=color;c.fill();c.restore()
         }
         paint(1,'#adc457');paint(.855,'#61803e')
         for(let j=0;j<11;j++){
           const h=11+j*14,s=sin(.97*PI*(j+1)/12)
           c.strokeStyle=j%2?'#779448':'#4c6d3c';c.lineWidth=4
           c.beginPath();c.moveTo(0,-h);c.quadraticCurveTo(side*34*s,-h-1,side*63*s,-h-31);c.stroke()
         }
       }
       line(0,0,0,-181,3,'#b6cc74');c.restore()
       cursor++
     })
     for(let batch=0;batch<2;batch++)paint.push(function alliumHeads(){
       if(cursor!==batch+8)return
       // Allium umbel with individual five-pointed flowers.
       c.save();c.translate(288,96)
       for(let i=batch*94;i<min(187,94*(batch+1));i++){
         const a=i*2.39996,d=sqrt(i/188)*78,u=d*cos(a),v=d*sin(a)
         const tone=.639+.327*r()-.22*v/78
         c.fillStyle='rgb('+floor(192*tone)+','+floor(113*tone)+','+floor(219*tone)+')'
         c.beginPath()
         for(let l=0;l<5;l++){
           const t=a+l*tau/5
           c.moveTo(u+8.6*cos(t),v+8.6*sin(t));c.ellipse(u+4*cos(t),v+4*sin(t),4.6,2.87,t,0,tau)
         }
         c.fill();c.fillStyle='#ffe8de';c.fillRect(u,v,1.9,1.9)
       }
       c.restore()
       cursor++
     })
     paint.push(function publishFoliage(){if(cursor===10){atlas.needsUpdate=true;paint.length=0;cursor++}})
   },true)
   atlas.anisotropy=2
   const mat=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,vertexColors:true,alphaTest:k.eco?.333:.257,alphaToCoverage:!k.eco,emissive:0x0a1106})
   mat.name='Washington Square • understorey'
   const season=window.CityCrownLayout?.season
   if(season)mat.onBeforeCompile=s=>{
     s.uniforms.squareAutumn=k.autumn||{value:0}
     s.uniforms.squareSpring=k.spring||{value:0}
     s.uniforms.squareWind=k.wind||{value:1}
     s.uniforms.squareTime=!k.eco&&k.time||{value:0}
     const leaf='varying vec2 squareLeaf;\n'
     s.vertexShader=leaf+season.wind+'uniform float squareTime,squareWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       squareLeaf=vec2(floor(fract(color.g*262144.)*8.),sin(dot(position,vec3(.188,.457,.265))));
       // The planters occupy the upper atlas half. Only crown sprays
       // catch the gusts. The base of each frond moves least.
       if(uv.y<.5){
         float gust=forestGust(position.xz,squareTime);
         transformed.xz+=vec2(.063,.028)*gust*uv.y*2.*clamp(squareWind,0.,2.35);
       }
     `)
      s.fragmentShader=leaf+season.pigment+'uniform float squareAutumn,squareSpring;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
        if(vMapUv.y<.5&&vMapUv.x<.5){
          // Retire an edge-on secondary fork as the registered full tree
          // takes over. The accent plants retain their longer silhouettes.
          vec3 wide=cross(dFdx(vViewPosition),dFdy(vViewPosition));
          float angle=abs(dot(normalize(wide),normalize(vViewPosition)));
          diffuseColor.a*=smoothstep(.123,.374,angle);
        }
        #include <alphatest_fragment>
      `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       if(vMapUv.y<.5){
         diffuseColor.rgb*=1.+.531*(1.-diffuseColor.a);
         diffuseColor.rgb=forestColour(diffuseColor.rgb,squareLeaf.x,squareAutumn,.384*squareLeaf.y,vMapUv.y-.245);
         if(squareSpring>.001)diffuseColor.rgb=mix(diffuseColor.rgb,
           forestSpring(diffuseColor.rgb,squareLeaf.x,0.,.384*squareLeaf.y,vMapUv.y-.245,vec4(-1.)),squareSpring);
       }else diffuseColor.rgb*=mix(vec3(1.),vec3(1.138,1.195,.957),squareSpring);
     `)
     if(!k.eco)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       float veil=smoothstep(.104,.753,diffuseColor.a);
       #include <opaque_fragment>
       gl_FragColor.a=veil;
     `)
   }
    mat.customProgramCacheKey=()=> 'square-grove-2'+k.eco
   const result={mat,paint,templates:{},stem:new T.CylinderGeometry(.091,1,1,7,1,true).translate(0,.5,0)}
   cache.set(k.shared,result)
   return result
 }
 function mulch(k,p){
   const state=resources(k),T=k.T
   if(!state.mulch){
     const map=k.tex(128,128,c=>{
       const r=k.rng(7284)
       c.fillStyle='#402e20';c.fillRect(0,0,128,128)
       for(let i=0;i<1280;i++){
         c.save();c.translate(r()*128,r()*128);c.rotate(PI*r())
         c.fillStyle=['#281f1a','#886739','#594330','#463126','#64492c'][i%5]
         c.fillRect(-1,-1,1+r()*4,.7+r()*1.34);c.restore()
       }
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     state.mulch=new T.MeshLambertMaterial({map})
   }
   const vertices=[],uv=[],g=new T.BufferGeometry()
   for(let j=0;j<4;j++){
     const [x,z]=p[j],[a,b]=p[(j+2)%4]
     vertices.push(x+.18*Math.sign(a-x),.013,z+.18*Math.sign(b-z))
     uv.push(x*.91,z*.91)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex([2,1,0,3,2,0]);k.add(g,state.mulch)
 }
 // A central fold keeps both wings lit and legible from the side. The
 // same normal convention is used at ground, intermediate and distant LOD.
 function batch(T){
   const P=[],U=[],N=[],C=[],I=[]
   function point(x,y,z,u,v,r,g,b,nx,ny,nz){
     const l=1/(hypot(nx,ny,nz)||1)
     P.push(x,y,z);N.push(nx*l,ny*l,nz*l);U.push(u,v);C.push(r,g,b)
   }
   function fold(x,y,z,w,h,a,tilt,b,tile=0,dip=.29,hue=1){
     const start=P.length/3,dx=cos(a),dz=sin(a),ca=cos(tilt),sa=sin(tilt)
     const u0=.25+(tile%2)*.5,v0=tile>1?.75:.25
     const back=tile?sa>0:ca*(dx*z-dz*x)<sa*(y-3.68)*.85
      const bank=tile?0:sin(.837*x+1.89*z+3.24*tilt)
     for(const [u,v] of [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){
        // A common hub takes the weight of four uneven laterals. Let
        // opposing tips vary in reach as well as height. The paired
        // normals still follow the parent tree's main outward gradient.
        const s=tile?u:u*(.93+.123*bank*v-.082*bank*u)
        const t=tile?v:v*(.94-.119*bank*u+.066*bank)
        const drop=tile?0:u?-.164+.179*u*bank+.112*v*u:.071
        const X=x+w*dx*s-h*dz*t*sa,Z=z+w*dz*s+h*dx*t*sa,Y=y+h*(t*ca+(u?0:dip)+drop)
        const f=b*(1+.24*v-.103*abs(u)+(tile?0:.136*bank*u-.063))
       const nx=tile?-v*dz+u*dx:X,nz=tile?v*dx+u*dz:Z
       point(X,Y,Z,u0+u*.248,v0+v*.248,f*hue,f,f*(2-hue),nx,tile?1.42:.85*(Y-3.68),nz)
     }
     for(let i=0;i<4;i++){
       const j=start+1+i,k=start+1+(i+1)%4
       I.push(start,back?k:j,back?j:k)
     }
   }
   function mesh(){
     if(!I.length)return
     const g=new T.BufferGeometry()
     for(const [id,b,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])
       g.setAttribute(id,new T.Float32BufferAttribute(b,n))
     g.setIndex(I)
     return g
   }
   return {fold,mesh}
 }
 function crown(k,type,level,pigment){
   const {templates}=resources(k)
   const key=type*4+level+32*pigment
   if(templates[key])return templates[key]
   const T=k.T,{fold,mesh}=batch(T),r=k.rng(271+type*19)
   if(type<4){
     const {limbs,shaft}=window.CityCrownLayout(T,type,k.eco)
     const arms=limbs.map(l=>l[0]).filter(l=>l.length>(k.eco?2:3))
     for(let i=0;i<arms.length;i++){
       const arm=arms[i],p=arm[arm.length-1],q=arm[floor(arm.length/2)],a=Math.atan2(p.z,p.x)
       const shade=(.657+.52*r())*(.824+i*.026)
        if(level<2)fold(p.x,p.y,p.z,level?2.08:.946,level?1.76:.842,a+.74+1.4*r(),.68+.413*r(),level?shade:shade*.817)
       if(level)fold(p.x,p.y,p.z,2.112,1.897,a+.17,-1.37,shade*.96)
       if(level===1||level===0&&i%2)fold(q.x,q.y,q.z,level?1.916:1.063,level?1.54:.871,a+.75,-.721,shade*.83)
     }
     if(level){
       fold(shaft[9].x,7.71,shaft[9].z,2.25,1.91,.79,-1.4,.926)
       fold(shaft[8].x,7.61,shaft[8].z,1.87,1.42,-.37,.38,.811)
     }
   }else{
     // Dawn redwoods shed their needles in winter. Their soft summer
     // sprays point upward, while the deodars carry long drooping fans.
     const dawn=type===4,spruce=type===6
     const rows=level===2?4:level?6:k.eco?8:10,rays=level===2?4:level?5:6
     for(let j=0;j<rows;j++){
       const q=j/rows,length=(.888+.124*r())*(1-q)**(dawn?.64:.51)
       for(let i=0;i<rays;i++){
         const t=i*tau/rays+2.419*j+r()*.51,f=length*(.783+.378*r())
         const y=.206+.733*q+(r()-.42)*(.115-.061*q)
         const rise=(dawn?.057+q*.046:spruce?-.037+.121*q:-.049+.108*q)+(r()-.44)*.113
         const light=(.708+.24*q+.39*r())*(spruce?.9:1)
         fold(-.485*f*sin(t),y+.5*rise,.485*f*cos(t),f*(level?.692:.581),.505*f,t,
           PI/2-rise/f,light,1,.038,dawn?1.07:.9)
         if(!level&&!(i%3)){
           const a=t+(i?.47:-.54)
           fold(-.55*f*sin(t),y+.59*rise+.018,.55*f*cos(t),f*.393,.39*f,a,
             PI/2-(rise+.124)/f,1.13*light,1,.033,dawn?1.08:.883)
         }
       }
     }
   }
   const geometry=mesh(),season=window.CityCrownLayout?.season
   if(season){
     const tint=geometry.attributes.color.array
     for(let j=1;j<tint.length;j+=3)tint[j]=season.pack(tint[j],pigment)
   }
   return templates[key]=geometry
 }
 function canopy(k,groves,beds,tables,lod,F){
   const {T}=k,{mat,stem:shaft}=resources(k),planted=k.world?.motion?.t?.planted
   const fine=lod===0&&planted,frame=k.frame().elements,crowns=[]
   const seed=k.rng(170414),M=new T.Matrix4(),s=new T.Vector3()
   const jobs=[]
   for(let start=0;start<groves.length;start+=42)jobs.push(function squareCanopy(){
     for(let i=start;i<min(groves.length,start+42);i++){
       const [x,z,d,habit]=groves[i],yaw=tau*seed(),env=.927+.166*seed(),volume=.907+.164*seed()
       if(lod===2&&d<15||lod===1&&d<5)continue
       // The five lampside trees stand in the tree wells of the seating
       // islands. Their roots sit just above the hexagonal plaza pavers.
       const plaza=hypot(x-F[0],z-F[1])<33.64
       if(!plaza&&abs(x-.48)<14.05&&z> -10&&z<28)continue
       const sx=frame[0]*x+frame[8]*z+frame[12],sz=frame[2]*x+frame[10]*z+frame[14]
       const ground=k.world?.measure?.(sx,sz)
       const lawn=beds.some(outline=>contains(outline,x,z))
       const y=plaza?.026:lawn?.008:ground===0?.002:ground>0?ground:-.171
       const reach=sqrt(min(1.57,d*.0254)),stem=max(.06,d*.0127)
       const perimeter=z<.3||x< -146||z>113||x>116
       if(habit===1){
         const type=redwoods.has(i)?4:spruces.has(i)?6:5
         const h=(type===4?5.6+18.8*reach:type===5?4.1+14.7*reach:3.8+12.6*reach)*env
         const r=volume*h*(type===4?.213:type===5?.312:.265)
         k.add(crown(k,type,lod,type===4?4:0),mat,M.makeRotationY(yaw).scale(s.set(r,h,r)).setPosition(x,y,z))
         if(lod<2)k.add(shaft,0x594435,M.makeScale(stem,.94*h+.133,stem).setPosition(x,y-.133,z))
         continue
       }
       const elm=elms.has(i),japan=japonica.has(i),small=habit===2||holly.has(i),narrow=habit===3
       const species=habit===4?6:narrow?3:small?13:japan?5:elm?9:4
       const pigment=holly.has(i)?0:window.CityCrownLayout?.season?.planted(species)??3
       const cls=japan?0:narrow?2:small?1:3,type=k.eco?+(cls!==0):cls
       const stature=small?3.4+9.4*reach:elm?5.61+20.64*reach:4.42+19.42*reach
       const mature=!perimeter&&!small&&d>=16
       const h=min(elm?29.8:26.9,stature*env)*(perimeter?.929:mature?1.039:1)
       const r=h*(narrow?.356:elm?.554:small?.604:.51)*volume*(mature?1.118:1)
       const detail=fine?0:max(1,lod)
       const w=r/[4.73,4.11,3.57,4.54][type]
       if(detail||d>=13)k.add(crown(k,type,detail,pigment),mat,M.makeRotationY(yaw).scale(s.set(w,h/9.02,w)).setPosition(x,y,z))
       if(fine)crowns.push([x,y,z,h,r,min(1.55,max(.083,stem*2.57)),species,yaw,pigment])
       else if(lod===1)k.rod(x,y-.135,z,x,y+.592*h,z,stem,0x62594d,5)
     }
   })
   if(fine)jobs.push(function squareTrunks(){planted(crowns,{name:'Washington Square'})})
   enqueue(k,jobs)
 }
 function garden(k,beds,groves,tables,F){
   const {mat,templates}=resources(k),{fold,mesh}=batch(k.T)
   const M=new k.T.Matrix4(),scale=new k.T.Vector3()
   const flowers=window.CityBotanical(k,{name:'Washington Square',seed:85251})
   const space=new Map(),rnd=k.rng(7209),key=(x,z)=>floor(x*.5)*512+floor(z*.5)
   function reserve(x,z,r){
     const i=key(x,z)
     let row=space.get(i)
     if(!row)space.set(i,row=[])
     row.push([x,z,r])
   }
   for(const [x,z,d] of groves)reserve(x,z,.276+.016*d)
   for(const [x,z] of tables)reserve(x,z,1.61)
   function cleared(p,x,z,w){
     const padding=.585*w+.141
     if(!contains(p,x,z)||hypot(x-F[0],z-F[1])<33.68+padding)return false
     if(abs(x-.485)<14.235+padding&&z<29)return false
     if(x<-124&&z>96.25-padding)return false
     // Play Hills and the north-eastern playground contain survey
     // trees but no supplemental ground planting inside the play area.
     if(x> -120-padding&&x< -87+padding&&z>82.5-padding&&z<108.6+padding)return false
     if(x>31-padding&&x<80+padding&&z>12-padding&&z<35+padding)return false
     for(let j=0;j<p.length;j++){
       const a=p[j],b=p[(j+1)%p.length]
       const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1]
       if(abs(u)>1.34+abs(dx)||abs(v)>1.34+abs(dz))continue
       const t=min(1,max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
       if((u-dx*t)**2+(v-dz*t)**2<padding**2)return false
     }
     const i=key(x,z),r=w*.305
     for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
       const group=space.get(i+u*512+v)
       if(!group)continue
       for(const point of group)if((point[0]-x)**2+(point[1]-z)**2<(point[2]+r)**2)return false
     }
     reserve(x,z,r)
     return true
   }
   function hosta(x,z,w){
     const origin=rnd()*tau,j=floor(3*rnd()),key='hosta'+j
     if(!templates[key]){
       const f=k.rng(1605+j),plant=batch(k.T),n=k.eco?5:6+j
       for(let i=0;i<n;i++){
         const a=i*2.39996,l=.203+.075*f(),t=.47+i*(.74/(n-1))
         plant.fold(-sin(a)*sin(t)*l,l*cos(t),cos(a)*sin(t)*l,.146,l,a,t,.87+.27*f(),2,.216)
       }
       templates[key]=plant.mesh()
     }
     k.add(templates[key],mat,M.makeRotationY(origin).scale(scale.set(w,w,w)).setPosition(x,.014,z))
   }
   function allium(x,z,h){
     const y=h*.806+.132*rnd(),r=.076+.028*rnd()
     k.rod(x,.009,z,x,y,z,.0043,0x688441,3)
     for(let i=0;i<3;i++)fold(x,y,z,r,r,i*tau/3,(rnd()-.57)*1.13,1.26,3,.345)
   }
   function border(j){
     const poly=beds[j]
     if(j>=12&&j<15){
       // Low mixed beds on the three small islands in the east and
       // west paths. Keep the fountain visible over these from seated
       // height, with a little bare mulch showing along the curb.
       mulch(k,poly)
       const [a,b,c,d]=poly,n=floor((b[0]-a[0])/.842)
       for(let lane=0;lane<5;lane++){
         const centre=lane===2,rim=!lane||lane===4
         for(let m=0;m<n;m++){
           const t=(.875+(m+.27*(lane%2)+.184*rnd())*(b[0]-a[0]-2.024)/(n-1))/(b[0]-a[0])
           const x=a[0]+(b[0]-a[0])*t,north=a[1]+(b[1]-a[1])*t,south=d[1]+(c[1]-d[1])*t
           const z=north+.762+(south-north-1.524)*lane*.25+(rim?.085:.201)*sin(.87*x-.23*lane)
           const w=(rim?.918:j===14?1.047:1.334)*(.94+.117*rnd())
           if(!cleared(poly,x,z,w))continue
           const f=sin(.635*x+.51*z)+.41*cos(2.61*x-.866*z)
           if(rim&&f<-.23)hosta(x,z,w)
           else flowers.add(centre||!rim&&f<-.742?'laurel':rim||f>.273?'perennial':'grass',x,.013,z,w,
             (rim?.318:centre?.512:.441)+rnd()*.113,f>0?0xefd9aa:0xdfb3d2,{phase:-7.41+2.93*rnd()})
         }
       }
       return
     }
     for(let i=0;i<poly.length;i++){
       const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length]
       const dx=X-x,dz=Z-z,l=hypot(dx,dz)
       if(l<.05)continue
       let nx=-dz/l,nz=dx/l
       if(!contains(poly,(X+x)*.5+.02*nx,(Z+z)*.5+.02*nz)){nx=-nx;nz=-nz}
       const promenade=abs(.5*(x+X))<19&&z<27
       const fountain=hypot((x+X)*.5-F[0],(z+Z)*.5-F[1])<37.7
       const chess=x< -111&&z>76
       const south=x> -39&&x<32&&z>84
       const feature=promenade||fountain||chess||south
       const count=Math.ceil(l/(feature?.513:1.024))
       for(let n=0;n<count;n++){
         const t=(n+.26+.412*rnd())/count,q=x+t*dx,v=z+t*dz
         const reach=hypot(q-F[0],v-F[1])
         const drift=sin(q*.427+v*.316)+.63*cos(.967*v-.214*q)
         const shade=cos(.275*v+.316*q)+.45*sin(.581*q-.127*v)
         // Long sweeps of bare lawn and intermittent shady colonies.
         // Leave the dog runs and the children's play surfaces open.
         if(!feature&&(drift<.36||j===9||j===10||reach>143))continue
         for(let row=0;row<(feature?3:1);row++){
           if(row===1&&n%2||row===2&&(!n||n%2||shade<.125))continue
           const width=(row===1?1.348:row===2?.822:feature?.659:.913)*(.93+.15*rnd())
           const depth=(row===0?feature?.637:.852:row===1?1.54:2.428)+.127*rnd()
           const u=q+depth*nx,w=v+depth*nz
           if(!cleared(poly,u,w,width))continue
           const hr=.5+.5*sin(.59*u-.47*w)
           const detail={phase:(feature?-4.4:-7)+rnd()*3.4}
           if(row===1){
             const oak=drift>-.13||chess
             flowers.add(oak?'oakleaf':'laurel',u,.009,w,width,(oak?1.019:.857)+.297*hr,
               shade>0?0xf6efcc:0xf3dbbb,detail)
           }else if(row===2||shade<-.241&&!south){
             hosta(u,w,width*1.186)
           }else if(centreBed(q,v)||feature&&drift>.28){
             const color=shade<0?0xf1b44b:drift<.18?0xf8d57d:drift>.79?0xce4d67:0xf3a483
             flowers.add('annual',u,.009,w,width,.461+.209*hr,color,detail)
           }else{
             flowers.add(shade>.618?'grass':'perennial',u,.009,w,width,.394+.278*hr,
               feature?0xede7bc:0xe0b7cb,detail)
             if(feature&&shade>.618&&hr>.3)allium(u,w,.827+.318*hr)
           }
         }
       }
     }
   }
   function centreBed(x,z){return z>84&&abs(x)<17}
   function understory(){
     // Ground cover underneath the core groves, separate from the borders.
     for(const [x,z,d] of groves){
       if(d<19)continue
       const p=beds.find(p=>contains(p,x,z))
       if(!p||x< -116&&z<74)continue
       const start=rnd()*tau,steps=d<28?5:11
       for(let i=0;i<steps;i++){
         const a=start+i*.56,r=1.2+.38*rnd()+.013*d
         const u=x+cos(a)*r,v=z+sin(a)*r,w=.753+.31*rnd()
         if(cleared(p,u,v,w))hosta(u,v,w)
       }
     }
     const sprouts=mesh()
     if(sprouts)k.add(sprouts,mat)
     flowers.flush()
   }
   // Each border shares the same occupancy grid, deterministic random
   // stream and one material batch across staged and synchronous previews.
   enqueue(k,[...beds.map((_,j)=>function squareBorder(){border(j)}),understory])
 }
 window.WashingtonGardens=function WashingtonGardens(k,{groves,beds,tables,lod,F}){
   if(!window.CityCrownLayout||!window.CityBotanical||!k.world||typeof document==='undefined')return false
   const jobs=[...resources(k).paint,function parkCanopy(){canopy(k,groves,beds,tables,lod,F)}]
   if(!lod)jobs.push(function prepareGarden(){garden(k,beds,groves,tables,F)})
   enqueue(k,jobs)
   return true
 }
})()
