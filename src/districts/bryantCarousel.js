// Le Carrousel in the south allée of Bryant Park.
// The city kit bakes vertices in world coordinates. Rotate just the batches
// that belong to the turntable, in the same time base as the ride camera.
;(()=>{
 const pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt,hypot,atan2}=Math,S=[-1,1]
 const X=-45.90,Z=-134.95,H=.094,outer=2.719,inner=1.807
 const colours=[0xb9c3ba,0x9a4825,0xc3d8cf,0xe1bd92,0x148447,0xefb053,0x38312d,0xeedfc7,0xd59754,0x704529,0xf1ece1,0x914929,0xe9cb90,0xffe6df]
 const trim=[0x639cab,0x1c7366,0x36a285,0x695095,0xe9ce64,0x245690,0xc98337,0xb16c84,0x4f8196,0x822a2f,0x8d8cbc,0x532d24,0xd64439,0x4d929d]
 const hair=[0x986932,0x35231b,0xe9b560,0x40271d,0x9bc864,0x51322b,0xd6b687,0xcf9462,0x773d21,0xcfaa7d,0xc9966e,0x261814,0x2b201c,0xead2cc]
 const anim=new WeakMap()
 const phaseOf=i=>((i>>1)+(i&1)*2)%4
 function atTime(t){
   // Two turns per lap cycle, with two seconds of acceleration at each
   // end and a seven-second stationary interval aligned with the gate.
   const u=((t+9)%45+45)%45
   return u<7?0:(u<9?(u-7)**2*.25:u<43?u-8:36-(45-u)**2*.25)*pi/9
 }
 const bob=(a,j)=>.128*sin(a*5+j*pi/2)
 const start=i=>pi*.5+(i>>1)*pi*.25+(i%2?.048:0)
 const level=i=>1.163+(i%2?-.046:0)
 function rideAt(t,seat=0){
   const i=Math.min(15,Math.max(0,seat|0)),u=atTime(t)
   if(i>=14){
     // Two seats span the radial direction in the open chariot. Keep a
     // level gaze through the station dwell and both turns of the ride.
     const angle=u+pi*.25,r=2.171+(i===14?-.278:.278),s=sin(angle),c=cos(angle)
     return {x:X+r*s-.052*c,z:Z+r*c+.052*s,eye:H+.829+.776,yaw:pi*.5-angle,angle}
   }
   const angle=u+start(i)
   const r=(i%2?inner:outer)+.061,s=sin(angle),c=cos(angle)
   return {x:X+r*s-.092*c,z:Z+r*c+.092*s,eye:H+level(i)+.886+bob(u,phaseOf(i)),yaw:pi*.5-angle,angle}
 }
 function prepareView(group){
   if(!group)return
   let m=anim.get(group)
   if(!m){
     const pieces=group.children.filter(o=>o.material?.userData?.bryantWheel)
     anim.set(group,m={pieces,time:null})
   }
   if(!m.pieces.length)return
   const motion=m.pieces[0].material.userData.bryantWheel
   const t=motion.clock.value
   if(t===m.time)return
   m.time=t
   const a=atTime(t),c=cos(a),s=sin(a),x=motion.x*(1-c)-motion.z*s,z=motion.z*(1-c)+motion.x*s
   if(motion.dial)motion.dial.value=a
   for(const mesh of m.pieces){
     const j=mesh.material.userData.bryantWheel.phase
     mesh.matrix.makeRotationY(a).setPosition(x,j<0?0:bob(a,j),z)
     mesh.matrixWorldNeedsUpdate=true
   }
 }
 function build(k,kit){
   const {box:B,rod:R,group:G,T}=k,phase=k.phases||(f=>f()),c=k.shared.bryantWheel||={}
   const {treeAO,face,texture}=kit
   const forest=0x164835,celadon=0x3c6958,evergreen=0x13332e,cedar=0x553423,shale=0x25302b
   const jade=0x467564,verdigris=0x709384,iron=0x243430,black=0x191c1c,mid=0x9eb6a9
   const gilt=0xc89b56,amber=0xe2ad5b,gold=0xeaca7e,cream=0xe4ddbe,ivory=0xf2e7cb,red=0xa33d35,blue=0x65938d
   const cache=(id,options)=>c[id]||=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...options})
   const metal=cache('metal',{metalness:.167,roughness:.614})
   const painted=cache('painted',{metalness:.027,roughness:.49})
   const glazed=cache('glaze',{roughness:.316,metalness:.137})
   const light=c.light||=new T.MeshBasicMaterial({color:new T.Color(6.126,2.257,.553),side:T.DoubleSide})
   light.userData.noShadow=true
   const mount=[],frame=k.frame?.().elements.slice()||new T.Matrix4().elements
   const clock=k.time||{value:0}
   const origin=[frame[12]+X*frame[0]+Z*frame[8],frame[14]+X*frame[2]+Z*frame[10]]
   // Rasterise a side profile of each finished carving once, in its own
   // modeling coordinates. All ten mirrors reuse this tiny 4x4 atlas and
   // ray-intersect the two rotating lanes, so no extra view pass is needed.
   const cell=k.eco?104:192,span=cell*4
   if(!c.profiles){
      const map=new T.DataTexture(new Uint8Array(span*span*4),span,span)
      map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
      map.generateMipmaps=true;map.needsUpdate=true
      c.profiles=map;c.completed=0
   }
   const layer=new Float32Array(cell*cell),dial=c.dial||={value:0}
   function profile(slot,P,I,C){
      if(c.completed&(1<<slot))return
      const A=c.profiles.image.data,x0=slot%4*cell,y0=(slot>>2)*cell,S=cell/1.9
      layer.fill(2)
      for(let j=0;j<I.length;j+=3){
         const a=I[j]*3,b=I[j+1]*3,d=I[j+2]*3
         const x=(P[a]+.95)*S-.5,y=(P[a+1]+.8)*S-.5,z=P[a+2]
         const u=(P[b]-P[a])*S,v=(P[b+1]-P[a+1])*S,w=P[b+2]-z
         const f=(P[d]-P[a])*S,g=(P[d+1]-P[a+1])*S,h=P[d+2]-z
         const area=u*g-v*f
         if(Math.abs(area)<.0001)continue
         const X=Math.max(Math.ceil(x+Math.min(0,u,f)),0),Y=Math.max(Math.ceil(y+Math.min(0,v,g)),0)
         const U=Math.min(Math.floor(x+Math.max(0,u,f)),cell-1),V=Math.min(Math.floor(y+Math.max(0,v,g)),cell-1)
         if(U<X||V<Y)continue
         const nx=(v*h-w*g)*S,ny=(w*f-u*h)*S
         const glow=(.79+(.327*ny-.142*nx)/sqrt(nx*nx+ny*ny+area*area))*85
         const R=Math.min(255,(C[a]+C[b]+C[d])*glow+3)
         const G=Math.min(255,(C[a+1]+C[b+1]+C[d+1])*glow+2)
         const B=Math.min(255,(C[a+2]+C[b+2]+C[d+2])*glow+2)
         for(let t=Y;t<=V;t++)for(let s=X;s<=U;s++){
            const q=((s-x)*g-(t-y)*f)/area
            if(q<0||q>1)continue
            const r=((t-y)*u-(s-x)*v)/area
            if(r<0||q+r>1)continue
            const D=z+w*q+h*r,L=t*cell+s
            if(D>=layer[L])continue
            layer[L]=D
            const n=4*((y0+t)*span+x0+s)
            A[n]=R;A[n+1]=G;A[n+2]=B;A[n+3]=255
         }
      }
      c.profiles.needsUpdate=true;c.completed|=1<<slot
   }
   function moving(m,j=-1){
     if(!m.userData.bryantWheel){
       m.userData.bryantWheel={x:origin[0],z:origin[1],clock,phase:j,dial}
       // The directional shadow map refreshes on camera moves. Dynamic
       // mounts carry their contact shadows with the deck instead.
       m.userData.noShadow=true
       if(m.isMeshStandardMaterial){
         const previous=m.onBeforeCompile,key=m.customProgramCacheKey()
         const drum=m.name==='bryantMirror'
         m.customProgramCacheKey=()=>key+(drum?'/bryantMirror2':j<0?'/bryantCarrousel':'/bryantCarving2')
         m.onBeforeCompile=function(q,renderer){
           previous.call(this,q,renderer)
           if(j>=0){
             if(!c.grain){
               const r=k.rng(71352),data=new Uint8Array(128*128*4)
               for(let i=0;i<data.length;i++)data[i]=Math.floor(256*r())
               const grain=c.grain=new T.DataTexture(data,128,128)
               grain.wrapS=grain.wrapT=T.RepeatWrapping
               grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
               grain.generateMipmaps=true;grain.needsUpdate=true
             }
             q.uniforms.bpPaintGrain={value:c.grain}
             q.uniforms.bpAxle={value:new T.Vector3(origin[0],frame[13]+H+2.786,origin[1])}
             q.uniforms.bpFrame={value:new T.Vector2(frame[0],frame[2])}
             q.vertexShader='varying vec3 bpBrush;\n'+q.vertexShader.replace('#include <begin_vertex>',
               '#include <begin_vertex>\n bpBrush=position;')
             q.fragmentShader='uniform vec3 bpAxle;uniform vec2 bpFrame;uniform sampler2D bpPaintGrain;varying vec3 bpBrush;\n'+q.fragmentShader
               .replace('#include <color_fragment>',`
                #include <color_fragment>
                vec2 bpA=vec2(bpBrush.x+.54*bpBrush.z,bpBrush.y-.23*bpBrush.z);
                vec2 bpB=bpBrush.xz+vec2(.36,.53)*bpBrush.y;
                vec4 bpFine=texture2D(bpPaintGrain,bpA*vec2(.818,2.663));
                vec4 bpWipe=texture2D(bpPaintGrain,bpB*.193);
                float bpDust=(bpFine.r-.5)*.143+.097*(bpWipe.a-.5);
                diffuseColor.rgb*=1.+bpDust;
                diffuseColor.rgb+=vec3(.069,.033,.021)*smoothstep(.849,.978,bpFine.g+.095*(bpWipe.b-.5));
               `)
               .replace('#include <roughnessmap_fragment>',`
                #include <roughnessmap_fragment>
                roughnessFactor+=.103*(bpWipe.g-.5)+.171*(bpFine.a-.5);
               `)
           }
           if(drum){
             window.CityTowerGlazing?.environment(k,q)
             q.uniforms.bpProfiles={value:c.profiles}
             q.uniforms.bpTurn=dial
             q.uniforms.bpCentre={value:new T.Vector3(origin[0],frame[13]+H,origin[1])}
             q.uniforms.bpFrame={value:new T.Vector2(frame[0],frame[2])}
             q.fragmentShader=`
               uniform sampler2D bpProfiles;
               uniform vec3 bpCentre;
               uniform vec2 bpFrame;
               uniform float bpTurn;
               // A cylindrical intersection selects the nearest saddle slot,
               // then the ray meets that slot's actual tangent plane.
               vec3 bpLayer(vec3 vista,vec3 startPos,vec3 dir,float lane){
                  float radius=2.719-.912*lane;
                  float b=dot(startPos.xz,dir.xz);
                  float dd=max(.0001,dot(dir.xz,dir.xz));
                  float f=radius*radius-dot(startPos.xz,startPos.xz);
                  float t=(sqrt(max(0.,b*b+dd*f))-b)/dd;
                  vec3 hit=startPos+t*dir;
                  float base=1.57079632679+.048*lane;
                  float sector=mod(floor((atan(hit.x,hit.z)-base)*1.273239545+.5),8.);
                  float az=sector*.7853981634+base;
                  vec2 outDir=vec2(sin(az),cos(az));
                  vec2 across=vec2(outDir.y,-outDir.x);
                  float cosTheta=max(.015,dot(dir.xz,outDir));
                  t=(radius-dot(startPos.xz,outDir))/cosTheta;
                  hit=startPos+t*dir;
                  float pole=dot(hit.xz,across)-.14*dot(dir.xz,across)/cosTheta-.177;
                  float lift=.128*sin(5.*bpTurn+(sector+2.*lane)*1.57079632679);
                  vec2 xy=vec2(dot(hit.xz,across),hit.y+lane*.046-1.163-lift);
                  vec2 uv=(xy+vec2(.95,.8))/1.9;
                  float slot=2.*sector+lane;
                  vec2 tile=vec2(mod(slot,4.),floor(slot*.25));
                  vec4 animal=texture2D(bpProfiles,(tile+clamp(uv,.013,.987))*.25);
                  float covered=1.-step(13.5,slot);
                  vista=vista*(1.-.968*animal.a*covered)+animal.rgb*covered;
                  float mask=(1.-smoothstep(.015,.036,abs(pole)))*covered;
                  float y=hit.y-.14*dir.y/cosTheta;
                  mask*=smoothstep(.189,.248,y)*(1.-smoothstep(2.8,2.88,y));
                  vec3 brass=vec3(.39,.224,.087)*(.84+.49*sin(147.*y+87.*pole));
                  return mix(vista,brass,mask);
               }
             `+q.fragmentShader
           }
           // Reflected light from the incandescent festoon in the ceiling,
           // softened by the honey coloured planks and painted timber.
           q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',
             '{ float bpFalloff=clamp(.62+.38*(normal*mat3(viewMatrix)).y,.16,1.);'+
             'float bpRim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);'+
             'outgoingLight+=(diffuseColor.rgb*vec3(.35,.224,.126)+bpRim*vec3(.113,.081,.039))*bpFalloff; }\n'+
             (drum?`
              {
                vec3 bpV=normalize(vViewPosition);
                vec3 bpN=inverseTransformDirection(normal,viewMatrix);
                vec3 bpR=inverseTransformDirection(reflect(-bpV,normal),viewMatrix);
                vec3 bpP=cameraPosition-inverseTransformDirection(bpV,viewMatrix)*length(vViewPosition);
                vec2 bpEdge=abs(vMapUv-.5);
                float bpGlass=1.-smoothstep(.303,.316,max(bpEdge.x,bpEdge.y*1.065));
                #ifdef TOWER_OPTICS
                  vec3 bpVista=tgVista(bpP,bpN,bpR,.73,.33,vec2(length(fwidth(bpP)),length(fwidth(bpV))));
                #else
                  vec3 bpVista=mix(vec3(.074,.129,.137),vec3(.442,.646,.83),smoothstep(0.,.521,bpR.y));
                #endif
                float bpU=dot(bpR,vec3(bpN.z,0.,-bpN.x));
                
                float bpTrunk=1.-smoothstep(.028,.049,abs(fract(bpU*2.3+.409)-.5));
                float bpLeaves=smoothstep(.056,.346,bpR.y+.089*sin(22.*bpU)+.03*cos(86.*bpU));
                bpVista=mix(bpVista,vec3(.096,.153,.067)+.057*sin(32.*bpU+56.*bpR.y),bpLeaves*.714);
                bpVista=mix(bpVista,vec3(.041,.036,.024),bpTrunk*.738);
                bpVista=mix(bpVista,vec3(.094,.086,.061),smoothstep(.242,.419,bpR.y));
                bpVista=mix(bpVista,vec3(.126,.081,.041),1.-smoothstep(-.458,-.251,bpR.y));
                float bpGlobes=length(vec2(fract(6.4*bpU)-.5,(bpR.y-.346)*6.4));
                bpVista+=vec3(2.196,.966,.314)*(1.-smoothstep(.024,.106,bpGlobes));
                if(bpGlass>.009){
                   vec2 bpX=bpFrame*cos(bpTurn)+vec2(bpFrame.y,-bpFrame.x)*sin(bpTurn);
                   vec2 bpZ=vec2(-bpX.y,bpX.x);
                   vec3 bpRel=bpP-bpCentre;
                   vec3 bpStart=vec3(dot(bpRel.xz,bpX),bpRel.y,dot(bpRel.xz,bpZ));
                   vec3 bpDir=vec3(dot(bpR.xz,bpX),bpR.y,dot(bpR.xz,bpZ));
                   if(bpDir.y<-.015){
                      vec2 bpBase=bpStart.xz+bpDir.xz*(.232-bpStart.y)/bpDir.y;
                      float bpDeck=1.-smoothstep(3.32,3.44,length(bpBase));
                      float bpSlat=fract(bpBase.y*5.682);
                      float bpJoint=smoothstep(.011,.047,min(bpSlat,1.-bpSlat));
                      vec3 bpTimber=vec3(.226,.106,.053)*(.624+.293*bpJoint+.097*sin(bpBase.y*17.3));
                      bpVista=mix(bpVista,bpTimber,bpDeck);
                   }
                   bpVista=bpLayer(bpVista,bpStart,bpDir,0.);
                   bpVista=bpLayer(bpVista,bpStart,bpDir,1.);
                }
                outgoingLight=mix(outgoingLight,bpVista*.924+.015,bpGlass*.906);
              }
             `:j>=0?`
              {
                // The fixed overhead strings reflect in a moving carved
                // surface. Intersect the view reflected ray with lamp
                // height, then measure distance from ten radial spokes.
                vec3 bpView=normalize(vViewPosition);
                vec3 bpR=inverseTransformDirection(reflect(-bpView,normal),viewMatrix);
                vec3 bpP=cameraPosition-inverseTransformDirection(bpView,viewMatrix)*length(vViewPosition);
                vec2 bpPt=bpP.xz-bpAxle.xz+bpR.xz*(bpAxle.y-bpP.y)/max(.076,bpR.y);
                float bpRd=max(.01,length(bpPt));
                float bpS=dot(bpPt,bpFrame)/bpRd;
                float bpDist=abs(bpS*(5.+bpS*bpS*(-20.+16.*bpS*bpS)))*bpRd*.2;
                float bpGap=.274*abs(fract((bpRd-1.142)/.274+.5)-.5);
                float bpLamps=smoothstep(.03,.27,bpR.y)*smoothstep(.86,1.094,bpRd)*(1.-smoothstep(3.39,3.56,bpRd));
                float bpHot=1.-smoothstep(.0011,.018,bpDist*bpDist+bpGap*bpGap);
                // When one pixel covers several bulbs, filter to a
                // broad highlight. This keeps the thin glaze from crawling.
                float bpSharp=1.-smoothstep(.055,.51,length(fwidth(bpPt)));
                float bpSpill=bpLamps*mix(.014,bpHot*.189+.047*(1.-smoothstep(.049,.23,bpDist)),bpSharp);
                float bpHorizon=1.-smoothstep(.026,.34,abs(bpR.y-.029));
                float bpTree=.64+.36*cos(53.*bpR.x+11.*bpR.z);
                outgoingLight+=vec3(.081,.085,.09)*bpHorizon*bpTree+vec3(1.,.674,.371)*bpSpill;
              }
             `:'')+
             '#include <opaque_fragment>')
         }
       }
       k.inMotion?.(m)
     }
     return m
   }
   const machine=moving(cache('turntable',{roughness:.476,metalness:.119}))
   for(let i=0;i<4;i++)mount.push(moving(cache('animal'+i,{roughness:.312,metalness:.046}),i))
   const ao=(x,z,w,d,y=.097)=>face(x,y,z,w,d,treeAO,0,-pi/2)
   const sphere=new T.SphereGeometry(1,5,3),block=new T.BoxGeometry(),pin=new T.CylinderGeometry(1,1,1,5)
   const bulb=k.eco?new T.OctahedronGeometry(1,0):new T.IcosahedronGeometry(1,0),aura=new T.PlaneGeometry(.00001,.00001)
   let glow
   function lamplight(){
     if(k.eco)return
     const halo=texture('carrouselHalo',64,64,(g,w,h)=>{
       const lit=g.createRadialGradient(32,32,1,32,32,32)
       lit.addColorStop(0,'rgba(254,229,184,.47)');lit.addColorStop(.26,'rgba(255,195,126,.237)')
       lit.addColorStop(.57,'rgba(255,152,61,.089)');lit.addColorStop(1,'rgba(255,145,64,0)')
       g.fillStyle=lit;g.fillRect(0,0,w,h)
     },{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide})
     if(!halo.userData.bpGlow){
       const previous=halo.onBeforeCompile
       halo.userData.bpGlow=true;halo.userData.noShadow=true
       halo.customProgramCacheKey=()=>'carrouselLamps'
       halo.onBeforeCompile=function(q,r){
          previous.call(this,q,r)
          q.vertexShader=q.vertexShader.replace('#include <project_vertex>',`
            #include <project_vertex>
            mvPosition.xy+=(uv-.5)*.271;
            mvPosition.z+=.026;
            gl_Position=projectionMatrix*mvPosition;
          `)
       }
     }
     glow=halo
   }
   const colour=new T.Color(),M=new T.Matrix4(),V=new T.Vector3(),W=new T.Vector3()
   const rot=new T.Quaternion(),E=new T.Euler(),up=new T.Vector3(0,1,0)
   const paint=new Map()
   function shade(col){
     if(paint.has(col))return paint.get(col)
     const rgb=colour.setHex(col).toArray();paint.set(col,rgb);return rgb
   }
   function instance(g,x,y,z,w,h,d,col,m=metal,ry=0,rx=0,rz=0){
     if(m.vertexColors){
       const t=g.userData.tints??=new Map()
       let f=t.get(col)
       if(!f){
         const a=new Float32Array(g.attributes.position.count*3),s=shade(col)
         for(let j=0;j<a.length;j+=3){a[j]=s[0];a[j+1]=s[1];a[j+2]=s[2]}
         t.set(col,f=new T.BufferAttribute(a,3))
       }
       g.setAttribute('color',f)
     }
     M.compose(V.set(x,y,z),rot.setFromEuler(E.set(rx,ry,rz,'YXZ')),W.set(w,h,d))
     k.add(g,m,M)
   }
   const bar=(...q)=>instance(block,...q),dot=(...q)=>instance(sphere,...q)
   function lamp(x,y,z,r=.031){
     instance(bulb,x,y,z,r*.91,r,r*.91,ivory,light)
     if(glow)instance(aura,x,y,z,1,1,1,ivory,glow)
   }
   function rod(x,y,z,X,Y,Z,r,col,m=metal){
     const h=hypot(X-x,Y-y,Z-z)
     if(h<.0001)return
     E.setFromQuaternion(rot.setFromUnitVectors(up,V.set(X-x,Y-y,Z-z).normalize()),'YXZ')
     instance(pin,(X+x)/2,(Y+y)/2,(Z+z)/2,r,h,r,col,m,E.y,E.x,E.z)
   }
   function geo(p,i,colors,m,uv){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setIndex(i);g.computeVertexNormals()
     k.add(g,m)
   }
   function turned(path,col,m=metal,n=24){
     const g=new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),n)
     instance(g,0,0,0,1,1,1,col,m)
   }
   function tile(x,y,z,w,h,atlas,col,row,cols=2,rows=2,ry=0,rx=0){
     const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,(col+.002+uv.getX(i)*.996)/cols,1-(row+.998-uv.getY(i)*.996)/rows)
     instance(g,x,y,z,1,1,1,ivory,atlas,ry,rx)
   }
   // Build all curves belonging to one turntable part in local coordinates.
   function maker(m){
     let p=[],idx=[],c=[]
     const aa=new T.Vector3(),bb=new T.Vector3(),cc=new T.Vector3(),axis=new T.Vector3(0,0,1)
     function curve(path,col,n=6,shine=1,pick=false){
       if(k.eco&&!pick)n=Math.max(4,n-(n>=7?2:n>4?1:0))
       const contour=pick?[]:null,C=shade(col)
       let xx=1,yy=0,zz=0
       for(let j=0;j<path.length;j++){
         const r=path[j],L=path[Math.max(0,j-1)],H=path[Math.min(path.length-1,j+1)]
         const [x,y,z,rx,rz=rx,lum=1]=r
         aa.set(H[0]-L[0],H[1]-L[1],H[2]-L[2]).normalize()
         if(!j)bb.crossVectors(aa,abs(aa.z)>.939?up:axis).normalize()
         else{
           bb.set(xx,yy,zz);bb.addScaledVector(aa,-aa.dot(bb)).normalize()
           if(bb.lengthSq()<.1)bb.crossVectors(aa,abs(aa.z)>.919?up:axis).normalize()
         }
         xx=bb.x;yy=bb.y;zz=bb.z
         cc.crossVectors(bb,aa).normalize()
         const base=p.length/3
         for(let i=0;i<n;i++){
           const a=i*tau/n,v=sin(a),f=cos(a),b=v*rx,d=f*rz
           const Y=bb.y*b+cc.y*d,P=lum*shine*(.918+.182*(bb.y*v+cc.y*f))
           p.push(x+bb.x*b+cc.x*d,y+Y,z+bb.z*b+cc.z*d)
           if(pick)contour.push([x+bb.x*b+cc.x*d,y+Y,z+bb.z*b+cc.z*d])
           c.push(C[0]*P,C[1]*P,C[2]*P)
           if(j){
             const u=base+i,w=base+(i+1)%n
             idx.push(u-n,w-n,u,w-n,w,u)
           }
         }
       }
       return contour
     }
     // A name painted directly on the lead horse bends with its neck.
     // Reuse the profile shell in a narrow band on both flanks.
     function signature(path,CURVE,n){
       const mat=moving(texture('carrouselName',256,160,(g,w,h)=>{
          g.fillStyle='#382916';g.textAlign='center';g.textBaseline='middle'
          g.font='italic bold 29px Georgia'
          g.fillText('Granny’s',w/2-1,44,123);g.fillText('Folly',w/2-6,76,96)
       },{alphaTest:.35,side:T.DoubleSide}),phaseOf(0))
       for(const side of S){
          const p=[],uv=[],idx=[]
          for(let j=1;j<=4;j++){
             const [X,Y,Z]=path[j],depth=side>0?0:n/2
             for(let i=-2;i<=2;i++){
                const point=CURVE[j*n+(depth+i+n)%n]
                const a=(i+2)/4,u=p.length/3
                p.push(X+1.02*(point[0]-X),Y+1.02*(point[1]-Y),Z+1.02*(point[2]-Z))
                uv.push(a,(j-1)/3)
                if(j>1&&i> -2)idx.push(u-6,u-5,u,u-6,u,u-1)
             }
          }
          geo(p,idx,null,mat,uv)
       }
     }
     function blob(x,y,z,w,h,d,col,rz=0,n=6){
       const s=sin(rz),t=cos(rz)
       curve([[-1,.018],[-.534,.892],[.428,.897],[1,.011]].map(([a,b])=>[x-h*a*s,y+h*a*t,z,w*b,d*b]),col,n)
     }
     function bead(x,y,z,r,col){
       const j=p.length/3,a=shade(col)
       for(const [X,Y,Z] of [[-1,0,0],[0,0,1],[1,0,0],[0,0,-1],[0,1,0],[0,-1,0]]){
         p.push(x+r*X,y+r*Y,z+r*Z);const s=.97+.134*Y;c.push(a[0]*s,a[1]*s,a[2]*s)
       }
       for(let i=0;i<4;i++)idx.push(j+i,j+(i+1)%4,j+4,j+(i+1)%4,j+i,j+5)
     }
     function finish(slot){if(slot!=null)profile(slot,p,idx,c);geo(p,idx,c,m);p=[];idx=[];c=[]}
     return {curve,blob,bead,finish,signature}
   }
   let boards,wood,spindle,mirror,carpet,contact
   function roundingBoards(){
     boards=texture('bryantRoundel',1536,1024,g=>{
       const r=k.rng(2002)
       function band(path,col){
         g.fillStyle=col;g.beginPath();g.moveTo(...path[0])
         for(let i=1;i<path.length;i++)path[i].length===2?g.lineTo(...path[i]):g.bezierCurveTo(...path[i])
         g.closePath();g.fill()
       }
       function line(path,col,w){
         g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(...path[0])
         for(let i=1;i<path.length;i++)path[i].length===2?g.lineTo(...path[i]):g.bezierCurveTo(...path[i])
         g.stroke()
       }
       function disc(x,y,w,h,a,col){
         g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=col;g.fill()
       }
       function graded(from,to,H){
         const grad=g.createLinearGradient(0,0,0,H)
         grad.addColorStop(0,from);grad.addColorStop(1,to);return grad
       }
       const edges=[[1,242],[8,192,59,164,72,119],[69,47,112,23,152,107],[215,127,211,204,265,191],[337,181,325,96,351,108],
         [329,1,446,1,418,114],[448,121,424,187,507,193],[552,208,562,112,620,111],[660,28,689,69,691,133],[718,154,754,198,765,248],
         [725,419,697,359,626,407],[593,401,589,449,536,431],[474,407,430,410,383,470],
         [355,432,334,415,267,436],[208,442,157,379,121,393],[45,399,24,345,1,242]]
       const inside=[[96,295],[92,214,198,248,251,235],[336,235,349,164,384,160],
         [441,222,478,242,531,239],[631,229,707,274,665,347],[633,420,458,336,383,400],
         [287,353,215,396,139,372],[113,358,96,333,96,295]]
       function scrolls(sign){
         for(const s of S){
           g.save();g.translate(384,0);g.scale(s,1)
           const curve=[[31,123],[72,279,263,178,205,129],[177,118,171,146,186,157]]
           const lower=[[0,409],[53,365,115,364,169,406],[208,437,241,346,172,377]]
           const tip=[[361,214],[315,159,269,248,239,198],[217,155,264,161,313,133]]
           for(const p of [curve,lower,tip]){
             line(p,'#172321',41);line(p,'#688579',27);line(p,'#355749',13);line(p,'#526256',5)
           }
           for(let i=0;i<19;i++){
             const q=i/19,x=117+149*q,y=108+57*sin(q*3.8)+21*q
             disc(x,y,27,9,.561+q,'#223f32')
             disc(x-2,y-4,27,6,.524+q,i%2?'#67857b':'#586b5e')
           }
           for(let i=0;i<8;i++){
             const x=131+i*27,y=204+29*sin(i*.58)
             line([[x,y],[x+31,y-17,x+53,y+5,x+44,y+9]],'#435b4d',4)
           }
           g.restore()
         }
         line(inside,'#1f3630',8)
         line(inside,'#728775',4)
         for(let i=0;i<1461;i++){
           const x=r()*767,y=r()*511
           g.fillStyle=r()>.52?'#d5cda119':'#071e1a13'
           g.fillRect(x,y,r()*4,r()*6)
         }
         if(sign){
           for(const s of S){
             g.save();g.translate(384,0);g.scale(s,1)
             line([[1,264],[46,244,128,294,201,257],[268,244,274,361,169,356]],'#727453',1.5)
             line([[3,374],[54,336,143,386,182,344],[196,323,164,325,168,344]],'#486455',2.1)
             for(let j=0;j<7;j++)disc(16+20*j,361-8*sin(j*1.15),6,2.5,j%2?.66:-.86,'#427258')
             g.restore()
           }
           g.textAlign='center';g.fillStyle='#395e4c'
           g.font='bold 21px Georgia';g.fillText('B R Y A N T   P A R K',384,257,213)
           g.font='italic bold 67px Georgia';g.fillText('Le Carrousel',384,321,448)
           g.font='15px Georgia';g.fillText('Circa 2002',262,340)
           g.fillText('Fabricon Carousel Co. Inc.',509,341,184)
           g.font='13px Georgia';g.fillText('Brooklyn, NY',511,356)
         }
       }
       for(let j=0;j<2;j++){
         g.save();g.translate(j*768,0)
         g.beginPath();g.moveTo(...edges[0])
         for(let i=1;i<edges.length;i++)g.bezierCurveTo(...edges[i])
         g.closePath();g.clip()
         g.fillStyle=graded('#3e675b','#18231e',457);g.fillRect(0,0,768,512)
         g.save();g.beginPath();g.moveTo(...inside[0])
         for(let i=1;i<inside.length;i++)g.bezierCurveTo(...inside[i])
         g.closePath();g.clip()
         g.fillStyle=j?'#e1e2cf':graded('#32607f','#bed7dd',373);g.fillRect(0,0,768,512)
         if(!j)for(let a=0;a<45;a++){
           const x=83+r()*611,y=167+r()*272
           for(let l=0;l<4;l++)disc(x+r()*49,y+r()*18,14+r()*61,4+r()*17,-.25+r()*.36,l===3?'#fae6c98c':'#fff2cf37')
         }
         g.restore();scrolls(j)
         g.restore()
       }
       // Blue-green butterflies separate the bronze rounding boards.
       g.save();g.translate(384,744)
       for(const s of S){
         g.save();g.scale(s,1)
         const wing=graded('#6cc3d9','#09555d',121)
         band([[4,0],[139,-176,347,-284,314,-115],[268,19,119,3,82,28],[357,35,314,288,85,171],[8,93,13,62,4,0]],'#102d30')
         band([[13,0],[143,-165,321,-272,302,-124],[281,-13,113,-6,65,28],[303,45,302,263,86,156],[35,93,13,62,13,0]],wing)
         for(let i=0;i<10;i++){
           const y=-173+12*i,x=236+49*sin(i*.41)
           line([[14,8],[111,-6,158,-67,x,y]],'#21495689',2+i%2)
         }
         for(let i=0;i<7;i++)line([[13,14],[76,22,122,68,124+18*i,161-14*i]],'#4e9093',3)
         for(let i=0;i<9;i++)disc(166+15*i,-134-35*sin(i*.45),6,4,-.611,'#d4e9e1')
         g.restore()
       }
       g.restore()
       // The lower right quarter carries the kiosk, tariffs, and gate
       // lettering. Share the existing card batch with the rounding boards.
       function card(cx,cy,title,body,note,amber=false,exit=false){
          g.save();g.translate(768+cx*384,512+cy*512/3)
          g.fillStyle=amber?'#dedaaa':graded('#7c8b5c','#3c543b',171)
          g.fillRect(0,0,384,171)
          g.strokeStyle=amber?'#77814d':'#cec281';g.lineWidth=4;g.strokeRect(6,6,372,158)
          g.lineWidth=1.28;g.strokeRect(11,11,362,148)
          g.fillStyle=amber?'#384333':'#f4efc9';g.textAlign='center'
          if(exit){
             g.font='italic bold 91px Georgia';g.fillText(title,192,111,321)
          }else{
             g.font='italic bold 33px Georgia';g.fillText(title,192,47,349)
             g.font='bold 48px Georgia';g.fillText(body,192,101,344)
             g.font='23px Georgia';g.fillText(note,192,139,327)
          }
          g.restore()
       }
       card(0,0,'Le Carrousel','T I C K E T S','B R Y A N T   P A R K',true)
       card(1,0,'Le Carrousel','B R Y A N T   P A R K','NEW YORK')
       card(0,1,'Summer admission','$5  per ride','10 rides  •  $42',true)
       card(1,1,'Exit','','',true,true)
       card(0,2,'Le Carrousel','1  R I D E','BRYANT PARK   •   01452',true)
       card(1,2,'Entrance','','',true,true)
     },{roughness:.62,alphaTest:.43,side:T.DoubleSide},true)
   }
   function finishes(){
     // Each side of the central drum catches a different fragment of sky,
     // plane tree, and distant facade. Rotating reflections are kept local.
     mirror=texture('bryantDrum',384,736,g=>{
       const r=k.rng(2011)
       const grad=g.createLinearGradient(0,0,0,736)
       grad.addColorStop(0,'#768f98');grad.addColorStop(.5,'#b1c7c0');grad.addColorStop(1,'#466476')
       g.fillStyle=grad;g.fillRect(0,0,384,736)
       const gr=g.createLinearGradient(0,147,0,609)
       gr.addColorStop(0,'#6c8b85');gr.addColorStop(.38,'#596e4a');gr.addColorStop(.74,'#b9b599');gr.addColorStop(1,'#76573e')
       g.fillStyle='#8f7140';g.fillRect(54,144,277,468)
       g.fillStyle='#e4c882';g.fillRect(61,151,261,454)
       g.fillStyle=gr;g.fillRect(70,161,242,433)
       g.save();g.beginPath();g.rect(71,162,240,431);g.clip()
       for(let j=0;j<411;j++){
         const y=r()*436,w=7+19*r()
         g.fillStyle=['#384c3978','#9aa968bf','#586958aa','#ddd4b354'][j%4]
         g.fillRect(r()*384,y,w,w*1.37)
       }
       for(let i=0;i<3;i++){
         g.fillStyle='#3a383797';g.fillRect(12+r()*300,177,9,353)
       }
       for(let j=0;j<4;j++){
         g.beginPath();g.moveTo(14+61*j,587);g.lineTo(224+61*j,161);g.lineTo(284+61*j,161);g.lineTo(74+61*j,589)
         g.closePath();g.fillStyle='#c9e1de46';g.fill()
       }
       g.restore()
       for(const s of S){
         g.save();g.translate(192,0);g.scale(s,1)
         g.lineWidth=4;g.strokeStyle='#bc8f4b'
         g.beginPath();g.moveTo(11,67);g.bezierCurveTo(84,7,87,163,145,126)
         g.bezierCurveTo(209,116,95,63,117,53);g.stroke()
         g.beginPath();g.moveTo(11,629);g.bezierCurveTo(118,714,175,645,132,597);g.stroke()
         for(let j=0;j<16;j++){
           g.fillStyle=j%2?'#725736':'#ccaa56'
           g.beginPath();g.ellipse(160,87+j*36,10,16,(j%2?.282:-.252),0,tau);g.fill()
         }
         g.restore()
       }
       for(let a=0;a<12;a++){
         g.fillStyle=a%2?'#dbb766':'#d77a53'
         g.beginPath();g.ellipse(192+29*sin(a*pi/6),71+29*cos(a*pi/6),13,27,-a*pi/6,0,tau);g.fill()
       }
       g.fillStyle='#e9d6a1';g.beginPath();g.arc(192,71,17,0,tau);g.fill()
     },{roughness:.198,metalness:.184},true)
     mirror.name='bryantMirror';moving(mirror)
     mirror.emissiveMap=mirror.map;mirror.emissive.set(0x41392e);mirror.emissiveIntensity=.481
   }
   function brass(){
     // A seven-flute brass twist has a narrow polished lip, warm body,
     // and a dark groove. The period follows the pole's 56 mm diameter.
     spindle=moving(texture('bryantPole',224,240,g=>{
       const img=g.createImageData(224,240),A=img.data,r=k.rng(46201)
       // The pitch repeats every 160 angular samples (4*j - 5*i).
       // Evaluate the specular ridge and shadow once per angle.
       const flute=new Float64Array(160),shine=new Float64Array(160)
       for(let h=0;h<160;h++){
         const t=tau*h/160,f=.5+.5*sin(t-.22),p=shine[h]=(.5+.5*sin(t+.612))**13
         flute[h]=72+106*f+54*f**3+22*p-33*(1-f)**19
       }
       const grain=Float64Array.from({length:224},(_,i)=>6*sin(i*tau*31/224))
       const marks=Float64Array.from({length:240},(_,j)=>4*sin(j*tau*33/240))
       for(let j=0;j<240;j++)for(let i=0;i<224;i++){
         const d=(i+j*224)*4,h=(4*j-5*i+1120)%160,p=shine[h]
         const v=flute[h]+grain[i]+marks[j]+16*r()
         A[d]=v+18;A[d+1]=v*.742+32*p;A[d+2]=v*.388+91*p;A[d+3]=255
       }
       g.putImageData(img,0,0)
     },{roughness:.302,metalness:.38},true))
     spindle.map.wrapS=spindle.map.wrapT=T.RepeatWrapping;spindle.map.repeat.y=14
     spindle.bumpMap=spindle.map;spindle.bumpScale=.00143
     spindle.emissiveMap=spindle.map;spindle.emissive.set(0x89612f)
     spindle.emissiveIntensity=.545
   }
   function woodwork(){
     wood=moving(texture('bryantTimber',512,512,g=>{
       const r=k.rng(2491)
       for(let j=0;j<38;j++){
         const y=j*13.476,gray=116+r()*42
         g.fillStyle='rgb('+gray+','+(gray*.581)+','+(gray*.387)+')'
         g.fillRect(0,y,512,14)
         g.fillStyle='#462d1e';g.fillRect(0,y,512,1.119)
         g.fillStyle='#edb875';g.fillRect(0,y+1.12,512,.622)
         for(let l=0;l<32;l++){
           g.fillStyle=l%3?'#d7905c3c':'#482b1938';g.fillRect(r()*512,y+r()*12,r()*134,.236+r())
         }
         const x=51+r()*358;g.fillStyle='#2b190f87';g.fillRect(x,y,1.12,14)
         for(const t of S)g.fillRect(x+t*3.8,y+6.7,1.528,1.433)
       }
     },{roughness:.48},true))
     carpet=texture('bryantFelt',256,256,g=>{
       const r=k.rng(4451),d=g.createImageData(256,256)
       for(let i=0;i<d.data.length;i+=4){
         const v=r()*.59+.741
         d.data[i]=v*81;d.data[i+1]=v*104;d.data[i+2]=v*53;d.data[i+3]=255
       }
       g.putImageData(d,0,0)
     },{roughness:.958},true)
     carpet.map.wrapS=carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.set(6.1,6.1)
   }
   function turntable(){
     ao(0,0,11.224,11.224,.013)
     const circle=new T.CircleGeometry(4.061,60).rotateX(-pi/2)
     k.add(circle,carpet,new T.Matrix4().makeTranslation(0,.017,0))
     ao(0,0,8.11,8.11,.024)
     turned([[3.175,.018],[3.18,.152],[3.318,.174]],shale,metal,40)
     turned([[3.191,.129],[3.339,.147],[3.37,.168],[3.37,.222],[3.328,.236]],cedar,machine,60)
     turned([[3.374,.182],[3.374,.216]],amber,machine,60)
     contact=moving(texture('bryantWheelShade',96,96,g=>{
       const shadow=g.createRadialGradient(48,48,1,48,48,48)
       shadow.addColorStop(0,'rgba(16,10,6,.69)')
       shadow.addColorStop(.481,'rgba(11,6,4,.36)')
       shadow.addColorStop(.999,'rgba(21,10,6,0)')
       g.fillStyle=shadow;g.fillRect(0,0,96,96)
     },{transparent:true,depthWrite:false}))
     const base=new T.CircleGeometry(3.345,60).rotateX(-pi/2)
     k.add(base,wood,new T.Matrix4().makeTranslation(0,.232,0))
     turned([[.843,.229],[.898,.261],[.9,.374],[.862,.431],[.854,2.818],[.867,2.883],[.926,2.961]],blue,machine,10)
     for(const [y,r]of [[.259,.908],[.371,.912],[2.83,.897]])turned([[r,y-.023],[r+.016,y],[r,y+.026]],gold,machine,20)
     for(let j=0;j<10;j++)G(0,0,0,j*tau/10,()=>{
       tile(0,1.633,.863,.536,2.348,mirror,0,0,1,1)
       bar(.272,1.562,.87,.054,2.293,.068,amber,machine)
       bar(.272,1.622,.917,.018,2.082,.022,gold,machine)
       for(const s of S){
         bar(s*.228,1.589,.891,.039,1.558,.054,0x548c93,machine)
         bar(s*.224,1.599,.917,.015,1.542,.024,0xbfdac9,machine)
       }
       dot(0,2.719,.91,.136,.181,.064,red,machine)
       dot(0,2.699,.949,.094,.103,.054,gilt,machine)
       dot(.268,2.672,.894,.072,.085,.083,amber,machine)
       bar(0,.468,.877,.526,.037,.063,gilt,machine)
     })
     // Outer and inner lanes rotate with their bronze poles. The leather
     // saddle and mount together have an additional vertical cam motion.
     for(let i=0;i<14;i++){
       const r=i%2?inner:outer
       G(sin(start(i))*r,0,cos(start(i))*r,start(i),()=>{
         // The spindle enters the near shoulder of the carving, leaving a
         // clear view past the mane from each saddle.
         const x=.177,z=-.14
         instance(new T.CylinderGeometry(.0278,.0278,2.634,8,1,true),x,1.546,z,1,1,1,ivory,spindle)
         rod(x,.235,z,x,.687,z,.045,shale,machine)
         dot(x,.269,z,.082,.048,.082,0x59432e,machine)
         rod(x,2.707,z,x,2.913,z,.06,gilt,machine)
         for(const h of [.613,.691,2.456,2.529,2.669,2.704]){
           rod(x,h,z,x,h+.028,z,.037,h<2?gilt:gold,machine)
           dot(x,h+.018,z,.046,.012,.046,amber,machine)
         }
         face(-.031,.239,-.036,1.547,1.089,contact,0,-pi/2)
         face(x,.241,z,.381,.342,contact,0,-pi/2)
       })
     }
   }
   function carriage(){
     // Dark teal scrolled chariot with a warm leather bench and cast
     // brass escutcheons. Its two occupants sit side by side, radially.
     G(0,0,0,pi*.25,()=>{
       const teal=0x0f655c,shell=0x7d4229,brass=0xb58845,sunk=0x163b3a
       const {curve,bead,finish}=maker(machine)
       face(0,.239,2.171,1.479,1.879,contact,0,-pi/2)
       bar(.011,.517,2.171,.716,.457,1.148,teal,machine)
       bar(.015,.693,2.171,.755,.127,1.154,sunk,machine)
       bar(.005,.779,2.171,.702,.098,1.147,0x844022,machine)
       bar(-.361,.993,2.171,.121,.724,1.075,teal,machine,0,0,.104)
       bar(-.29,.998,2.171,.106,.552,1.086,0x83412a,machine,0,0,.104)
       bar(-.412,1.03,2.171,.084,.519,.979,sunk,machine,0,0,.106)
       bar(-.456,1.029,2.171,.026,.447,.914,teal,machine,0,0,.106)
       bar(.481,.338,2.171,.309,.049,1.061,0x5b4735,machine)
       for(let i=-2;i<=2;i++)bar(.465+.051*i,.367,2.171,.017,.01,.996,brass,machine)
       rod(.309,.785,1.654,.309,.785,2.686,.052,0x935336,machine)
       rod(-.419,1.277,1.643,-.419,1.277,2.698,.079,0x864129,machine)
       for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
          const z=2.171+i*.142,y=.958+j*.18
          dot(-.232-.019*j,y,z,.019,.021,.021,0x5a2618,machine)
          bead(-.468-.02*j,y,z,.012,brass)
       }
       for(const s of S){
         const z=2.171+s*.576
         bar(.022,.63,z,.751,.636,.083,teal,machine)
         bar(-.288,1.014,z,.224,.606,.091,teal,machine,0,0,.165)
         const pts=[[-.321,1.247,.068],[-.381,1.236,.116],[-.405,1.362,.118],[-.326,1.415,.103],
           [-.212,1.371,.092],[-.157,1.227,.107],[-.136,1.107,.122],[-.051,1.01,.132],[.124,.947,.119],[.238,.917,.128],[.354,.852,.085],[.406,.723,.071],[.393,.51,.038],[.365,.356,.036]]
         curve(pts.map(([x,y,w])=>[x,y,z,w,.079]),teal,8)
         curve(pts.map(([x,y])=>[x+.018,y,z+.068*s,.018]),sunk,5)
         curve(pts.map(([x,y])=>[x+.019,y+.012,z+.075*s,.011]),brass,5)
         dot(-.301,1.324,z+.071*s,.081,.082,.024,shell,machine)
         dot(-.301,1.324,z+.093*s,.039,.043,.019,brass,machine)
         bar(.012,.633,z+.051*s,.618,.448,.027,sunk,machine)
         bar(.014,.637,z+.069*s,.574,.414,.023,0x065a54,machine)
         for(const h of [.421,.844])bar(.012,h,z+.074*s,.609,.017,.016,gold,machine)
         for(const h of [-.287,.311])bar(h,.631,z+.074*s,.018,.432,.016,brass,machine)
         for(let i=-1;i<=1;i++){
           const Y=.695-.143*abs(i),X=.011+.159*i
           const ring=[]
           for(let t=0;t<=8;t++)ring.push([X+.067*cos(t*pi/4),Y+.063*sin(t*pi/4),z+.087*s,.008])
           curve(ring,0xeaa558,4)
           for(let n=0;n<6;n++)bead(X+.035*sin(n*pi/3),Y+.035*cos(n*pi/3),z+.106*s,.023,i?0xd78666:0xd75340)
           bead(X,Y,z+.12*s,.023,gold)
         }
         for(const d of S){
           const p=d*.121
           curve([[.01,.509,z+.086*s,.011],[p,.628,z+.092*s,.023],[p*1.524,.69,z+.098*s,.022],[p*1.927,.77,z+.087*s,.005]],0x739d49,4)
         }
         bar(.014,.341,z,.764,.058,.132,brass,machine)
         rod(.283,.271,z,.281,.437,z,.038,black,machine)
         rod(-.248,.267,z,-.246,.386,z,.035,black,machine)
         for(let i=0;i<7;i++)bead(-.294+.101*i,.341,z+.075*s,.013,0xe2bf76)
       }
       finish()
     })
   }
   function horse(i){
     const m=mount[phaseOf(i)],{curve,blob,bead,finish,signature}=maker(m)
     const main=colours[i],saddle=trim[i],mane=hair[i],sole=0x3a3027
     const calf=i===9,rabbit=i===10,frog=i===4,cat=i===7,pet=cat||rabbit
     const stripe=i%2?0xf1dab7:0xcba34f
     const q=i%3
     // Hindquarters, barrel and brisket share a rounded, arched contour.
     if(frog){
       curve([[-.411,-.081,0,.026],[-.339,-.018,0,.163,.142],[-.16,.047,0,.225,.185],[.173,.084,0,.211,.224],[.351,.121,0,.193,.176],[.388,.23,0,.131,.152]],main,8)
       blob(.357,.235,0,.254,.176,.231,main,.063,8)
       blob(.418,.186,0,.198,.103,.203,0xaecc79,.037,7)
       for(const s of S){
         const Z=.178*s
         blob(.397,.357,.159*s,.112,.108,.11,main,.041)
         blob(.444,.372,.221*s,.07,.074,.038,ivory)
         blob(.451,.369,.247*s,.05,.054,.031,black)
         bead(.476,.396,.269*s,.012,cream)
         curve([[.557,.222,.107*s,.011],[.508,.239,.191*s,.012],[.429,.216,.226*s,.013],[.339,.211,.206*s,.007]],0x325535,4)
         curve([[.246,.111,Z,.073],[.201,-.128,.201*s,.073],[.348,-.089,.217*s,.049],[.497,.056,Z,.046],[.542,.073,Z,.062]],main,6)
         curve([[-.264,-.032,.151*s,.11],[-.18,-.151,.227*s,.121],[-.321,-.243,.216*s,.068],[-.565,-.311,.195*s,.053],[-.413,-.359,Z,.061]],main,7)
         for(let j=-1;j<=1;j++){
           curve([[.531,.073,Z,.031],[.595+.03*j,.058,.177*s,.021],[.627+.049*j,.052+.038*j,Z,.011]],main,4)
           bead(.627+.049*j,.052+.038*j,Z,.019,0x85af4b)
           bead(-.397+.048*j,-.379+j*.028,Z,.021,0x9fb143)
         }
       }
     }else{
       curve([[-.527,.037,0,.026,.071],[-.449,.021,0,.177,.163],[-.331,.014,0,.215,.19],
         [-.182,-.029,0,.208,.166],[-.009,-.039,0,.221,.164],[.173,-.018,0,.221,.175],
         [.299,.024,0,.202,.181],[.394,.071,0,.119,.138],[.42,.121,0,.061,.046]],main,9)
       for(const s of S){
         const Z=.107*s,j=s*(q===0?.074:q===1?.127:.096)
         const rear=[[-.331,.079,Z,.084],[-.368,.004,Z,.117,.086],[-.324+j,-.153,Z,.082],
           [-.481+j,-.299,Z,.052],[-.569+j,-.366,Z,.062],[-.519+j,-.458+j*.489,Z,.041],
           [-.467+j,-.531+j*.479,Z,.036],[-.418+j,-.567+j*.452,Z,.048]]
         const forward=s>0?.032:-.058
         const fore=[[.281,.082,Z,.07],[.295,.014,Z,.084],[.342,-.113,Z,.08],[.425,-.164+forward,Z,.061],
           [.526+j*.33,-.123+forward,Z,.055],[.576+j,-.157+forward,Z,.049],[.54+j,-.249+j*.319,Z,.032],
           [.512+j*.913,-.302+j*.338,Z,.043]]
         if(!pet&&i%3===0&&s>0){
           for(let t=3;t<fore.length;t++){
             const f=(t-3)/5
             fore[t][0]=.419+.253*f;fore[t][1]=-.181-.234*f
           }
         }
         if(pet)for(const limb of [rear,fore])for(const a of limb)a[1]*=.833
         for(const [leg,angle] of [[rear,.646],[fore,-.433]]){
           if(i===0){
             if(leg===rear){
               for(let j=4;j<8;j++){
                 leg[j][0]=-.461-(j-4)*.055+.045*s
                 leg[j][1]=-.36-(j-4)*.109+.014*s
               }
             }else if(s>0){
               for(let j=3;j<8;j++){
                 leg[j][0]=.331+(j-3)*.041
                 leg[j][1]=-.216-(j-3)*.114
               }
             }else{
               const bent=[[.376,-.167],[.508,-.123],[.581,-.135],[.576,-.227],[.53,-.257]]
               for(let j=3;j<8;j++){leg[j][0]=bent[j-3][0];leg[j][1]=bent[j-3][1]}
             }
           }
           if(!pet&&(i===0||i===3||i===5||i===8||i===12)){
             const D=leg[4],F=leg[5],step=(t,lum)=>D.slice(0,4).map((x,j)=>x+t*(F[j]-x)).concat([undefined,lum])
             curve(leg.slice(0,5).concat([step(.93,.451)]),main,7)
             curve([step(.912,1.321),...leg.slice(5)],i===3||i===8?0xe3d6be:0x403735,7)
           }else curve(leg,main,7)
           const [x,y,z]=leg[leg.length-1]
           blob(x+.017,y-.027,z,pet?.076:.071,pet?.043:.057,.049,pet?ivory:sole,angle,5)
           if(!pet)bead(x,y+.047,z+.037*s,.023,stripe)
         }
         if(calf)for(let u=0;u<5;u++)bead(-.391+.039*u,.089+.027*sin(u*2.48),.181*s,.021,ivory)
         if(cat)for(let u=-1;u<=1;u++){
           blob(-.343+.082*u,.042+.025*u,.17*s,.073,.093,.026,u===0?0x3a291c:0xc67e33,.411*u,5)
         }
       }
       if(cat){
         curve([[-.414,.023,0,.073],[-.537,.046,.014,.062],[-.567,.274,.037,.049],[-.685,.358,0,.033],[-.739,.259,0,.026],[-.674,.186,0,.012]],main,6)
       }else if(rabbit)blob(-.476,.068,0,.137,.122,.115,ivory,-.388)
       else{
         for(let j=0;j<3;j++){
           const t=j-1,d=.038*t
           curve([[-.388,.139,d,.041],[-.483,.196,d,.066],[-.586,.181+d*1.314,d,.061],
             [-.661,.102+d*1.64,d,.074],[-.661+d*.611,-.01+d*2,d,.046],
             [-.712,-.119+2*d,d*.51,.042],[-.811+.03*j,-.158+2*d,0,.014]],mane,5,.833+.097*j)
         }
       }
       const neck=pet?.304:calf?.518:.527,h=neck+.038*q
       const profile=[[.217,-.061,0,.172],[.253,.107,0,.182,.175],[.263,h*.403,0,.172,.153],
         [.277,h*.608,0,.151,.139],[.294,h*.794,0,.141,.12],
         [.342,h*.929,0,.113,.109],[.406,h,0,.106,.109]]
       const form=curve(profile,main,i===0?16:10,1,i===0)
       if(!i)signature(profile,form,16)
       if(pet){
         blob(.409,h,0,.172,.174,.148,main,.197,7)
         for(const s of S){
           const d=.078*s
           curve([[.367,h+.097,d,.051],[.347,h+.169,d+.036*s,.064,.051],
             [.316,h+(rabbit?.363:.204),d+.076*s,.036],[.284,h+(rabbit?.433:.24),d+.107*s,.006]],main,6)
           curve([[.372,h+.153,d+.04*s,.024],[.345,h+(rabbit?.296:.191),d+.084*s,.033],[.311,h+(rabbit?.369:.211),d+.103*s,.019]],0xe7a387,5)
           blob(.493,h+.023,.124*s,.032,.041,.031,0x1a2324,.041,5)
           bead(.506,h+.041,.151*s,.011,0xfef4d2)
           blob(.541,h-.06,.062*s,.066,.057,.058,ivory,0,5)
           for(let j=0;j<3;j++)curve([[.541,h-.057,.097*s,.006],[.617,h-.058+.021*j,.194*s,.004]],0x604431,3)
         }
         bead(.598,h-.031,0,.025,0xc6685d)
       }else{
         // Poll to muzzle, with the nose turned down towards the chest.
         curve([[.337,h+.019,0,.048,.072],[.391,h+.026,0,.149,.132],
           [.467,h-.002,0,.14,.123],[.496,h-.051,0,.115,.112],
           [.55,h-.144,0,.087,.089],[.57,h-.199,0,.071,.092],[.564,h-.232,0,.064,.081],[.536,h-.247,0,.049,.061]],main,9)
         blob(.527,h-.245,0,.059,.042,.084,main,.184,7)
         for(const s of S){
           const z=.124*s
           blob(.436,h-.043,z,.068,.033,.021,main,-.633,5)
           blob(.452,h-.028,z+.014*s,.025,.029,.015,0x231914,.242,5)
           bead(.462,h-.015,z+.027*s,.009,ivory)
           blob(.596,h-.192,.068*s,.024,.017,.012,0x35251e,-.334,5)
           curve([[.626,h-.209,.061*s,.009],[.577,h-.224,.083*s,.008],[.526,h-.229,.058*s,.007]],0x5a2e23,4)
           curve([[.371,h+.087,.071*s,.043],[.384,h+.161,.079*s,.037],[.382,h+.217,.109*s,.013]],main,5)
           curve([[.355,h+.104,.066*s,.021],[.357,h+.165,.081*s,.028],[.37,h+.208,.109*s,.006]],0xba7752,5)
           if(calf){
             curve([[.349,h+.123,.047*s,.027],[.251,h+.237,.119*s,.021],[.241,h+.328,.159*s,.019],[.217,h+.397,.224*s,.01]],amber,5)
             for(let j=0;j<2;j++)curve([[.234,h+.247+.077*j,.14*s,.016],[.311,h+.342+.053*j,.184*s,.011]],gilt,4)
           }
           // Noseband, cheek strap and reins.
           curve([[.616,h-.12,.02*s,.018],[.559,h-.131,.092*s,.017],[.48,h-.142,.073*s,.018],[.441,h-.111,.039*s,.015]],saddle,5)
           curve([[.386,h+.119,.103*s,.019],[.431,h+.044,.139*s,.018],[.498,h-.039,.119*s,.016],[.556,h-.137,.098*s,.015]],saddle,5)
           curve([[.474,h-.142,.076*s,.016],[.339,.269,.141*s,.014],[.175,.183,.21*s,.011]],stripe,5)
           bead(.499,h-.141,.101*s,.034,gold);bead(.433,h+.064,.154*s,.041,red)
           bead(.433,h+.064,.177*s,.019,gilt)
         }
         // Fluted locks wrap over the poll and sweep down either side of
         // the neck. Their edge has a different silhouette from the saddle.
         const locks=k.eco?5:7
         curve([[.171,.172,0,.047,.076],[.144,.273,.007,.077,.089],
           [.172,h*.754,.003,.088,.094],[.218,h*.92,.015,.082,.079],[.277,h+.022,.008,.079,.097],
           [.342,h+.073,.004,.062,.083],[.403,h+.092,.009,.044,.07]],i?mane:0x513422,8,.677)
         for(let j=0;j<locks;j++){
           const u=j/(locks-1),cx=.166+.204*u,cy=.138+(h+.008)*u
           const side=.023*sin(i*2.193+j*.89),fall=.075+.078*u
           const p=(s,dx,dy,z,width,b,lum)=>[cx+dx,cy+dy,side+z*s,width,b,lum]
           const light=.78+.055*(j%3)
           curve([p(1,.064,-.044,0,.042,.072,.836),p(1,.008,.011,0,.063,.092,1.069),
             p(1,-.078,-.009,0,.056,.087,1.041),p(1,-.129,-fall*.45,0,.042,.054,1.073),
             p(1,-.136,-fall*.87,0,.014,.023,.837),p(1,-.121,-fall,0,.002,.008,.459)],
             i===0?[0xd0a054,0xb67535,0x95512d,0x764532,0x512c1d,0x382012,0x26201b][j]:mane,k.eco?6:9,light)
           const n=k.eco?2:4
           for(let l=0;l<n;l++){
              const t=(l-.5*(n-1))*2/(n-1),w=1-.48*abs(t),z=.075*t,shine=t===1||t<-.5?.802:1.286
              const f=.938+.207*cos(l*1.797-i)
              const lock=[p(1,.025,.031*w,z,.011,.012,.734),p(1,-.016,.064*w,z,.012,.022,.971),
                p(1,-.073,.047*w,z+.009*sin(u),.019,.02,1.149),p(1,-.118,.009*w-.01,z*.88,.017,.016,1.217),
                p(1,-.145,-fall*.364,z*.69,.018,.014,1.002),p(1,-.155,-fall*.818,z*.46,.012,.011,.872),
                p(1,-.132,-fall*f,z*.281,.002,.004,.57)]
              curve(lock,i===0?[0xe0b873,0xdca65b,0xba743b,0x884d29,0x72402a,0x493124,0x30261f][j]:mane,k.eco?3:5,shine)
           }
         }
       }
     }
     // Blanket, saddle roll, gilded girth, breast collar and flowers.
     curve([[-.292,.106,0,.044],[-.224,.111,0,.142,.209],[-.114,.115,0,.121,.201],
       [.017,.119,0,.105,.186],[.08,.147,0,.111,.211],[.101,.163,0,.064,.168]],saddle,9)
     for(const s of S){
       const z=.192*s
       curve([[-.237,.103,z,.059,.026],[-.153,.043,z,.114,.029],[-.03,.031,z,.128,.03],
         [.083,.077,z,.076,.021],[.104,.108,z,.036,.014]],saddle,7)
       curve([[-.266,.078,.203*s,.019],[-.158,-.041,.227*s,.017],[-.039,-.08,.227*s,.023],
         [.058,-.047,.213*s,.023],[.136,.064,.199*s,.015]],amber,5)
       curve([[.134,.155,.134*s,.019],[.107,.043,.201*s,.019],[.129,-.099,.168*s,.018],[.182,-.211,.043*s,.019]],cedar,5)
       curve([[.014,.167,.181*s,.018],[-.031,.026,.23*s,.016],[-.063,-.166,.235*s,.021]],cedar,4)
       curve([[-.064,-.154,.238*s,.012],[-.149,-.221,.232*s,.013],[-.128,-.258,.227*s,.014],
         [-.011,-.249,.242*s,.016],[-.005,-.208,.244*s,.014],[-.062,-.153,.233*s,.011]],gold,4)
       curve([[.144,.23,.141*s,.044],[.235,.166,.18*s,.039],[.36,.069,.151*s,.053],[.422,.074,.046*s,.041]],saddle,6)
       for(let j=0;j<3;j++){
         const x=.198+j*.083,y=.19-.052*j,z=(.184-.011*j)*s
         for(let n=0;n<5;n++)bead(x+.031*sin(n*tau/5),y+.031*cos(n*tau/5),z,.027,[red,0xe7a063,0xbf5470][j])
         bead(x,y,z+.016*s,.025,gold)
       }
       for(let j=0;j<6;j++)bead(-.237+j*.051,-.031+.021*sin(j*.6),.227*s,.014,stripe)
       if(!pet&&!frog){
         curve([[-.443,.067,.139*s,.022],[-.358,-.011,.207*s,.026],[-.277,-.073,.185*s,.014]],saddle,5)
         if(!i||i===6||i===8||i===12){
           // Raised, two-layered roses on the near flank and glazed leaves.
           const centre=[-.371,.043,.199*s],cc=[0xe64a54,0xf07488,0xbf3643,0xe78978]
           for(let n=0;n<8;n++){
              const a=n*pi*.25
              blob(centre[0]+.041*sin(a),centre[1]+.044*cos(a),.212*s,.029,.035,.012,cc[n%4],-a,5)
           }
           for(let n=0;n<6;n++)bead(centre[0]+.018*sin(n*pi/3),centre[1]+.018*cos(n*pi/3),.228*s,.022,cc[n%3])
           bead(-.371,.043,.243*s,.021,0x91252a)
           for(let d of S)curve([[-.368,.007,.211*s,.012],[-.341+d*.064,-.023,.18*s,.034,.018],[-.334+d*.15,-.09,.136*s,.004]],0x3a7448,5)
         }else bead(-.371,.048,.201*s,.042,gilt)
       }
     }
     blob(-.103,.219,0,.213,.062,.163,i===0?0xad5f32:0x6c3b29,.019,8)
     blob(-.241,.239,0,.076,.086,.163,i===0?0xb37a48:cedar,.079,7)
     if(!k.eco||i===0){
       for(const s of S){
         // The broad waist strap drops from a bright brass buckle.
         curve([[-.141,.235,.11*s,.014],[-.127,.189,.174*s,.031],[-.115,.117,.235*s,.031],
           [-.101,.018,.239*s,.032],[-.099,-.083,.228*s,.026],[-.094,-.169,.186*s,.021]],0x211d1b,5)
         for(const d of S){
           curve([[-.114+.029*d,.094,.264*s,.006],[-.115+.029*d,.149,.249*s,.006]],gold,4)
           curve([[-.142,.121+d*.031,.259*s,.006],[-.085,.121+d*.031,.259*s,.006]],gold,4)
         }
       }
     }
     finish(i)
   }
   function silk(){
     // The underside is a separate stitched canvas below the weather roof.
     // Each repeat covers a pair of gores. The centre seam catches light
     // at the nine sockets along its lamp rail.
     const r=k.rng(2322)
     const ceiling=texture('carrouselLiner',256,512,(g,w,h)=>{
       const shade=g.createLinearGradient(0,0,w,0)
       for(const [x,c] of [[0,'#6c7662'],[.05,'#949376'],[.18,'#a09a7d'],[.29,'#b0a283'],[.42,'#928662'],[.5,'#9d9056'],[.58,'#8b8b70'],[.73,'#a3a38a'],[.88,'#8c927e'],[.981,'#84816c'],[1,'#626752']])shade.addColorStop(x,c)
       g.fillStyle=shade;g.fillRect(0,0,w,h)
       for(let i=0;i<3900;i++){
         g.fillStyle=i%2?'rgba(57,42,28,.079)':'rgba(251,232,218,.104)'
         g.fillRect(r()*w,r()*h,.36+.94*r(),.7+r()*8)
       }
       for(let s of [.045,.43,.572,.956]){
          g.fillStyle='rgba(67,47,28,.5)';g.fillRect(s*w,0,.8,h)
          g.fillStyle='rgba(237,224,211,.7)'
          for(let j=0;j<125;j++)g.fillRect(s*w+1.17,j*4.16,1.22,2.25)
       }
       for(let j=0;j<9;j++){
          const r=1.142+j*.274,y=r*512/3.47
          g.save();g.translate(128,y);g.scale(2.61/r,1)
          const wash=g.createRadialGradient(0,0,0,0,0,48)
          wash.addColorStop(0,'rgba(255,233,161,.97)');wash.addColorStop(.47,'rgba(255,207,118,.66)');wash.addColorStop(1,'rgba(245,170,76,0)')
          g.fillStyle=wash;g.fillRect(-48,-48,96,96);g.restore()
       }
       g.fillStyle='#334737';g.fillRect(0,490,256,22)
       for(let y of [487,493,507]){
          g.fillStyle='#b98a44';g.fillRect(0,y,256,1.92)
       }
     },{roughness:.854,side:T.DoubleSide},true)
     ceiling.map.wrapS=T.RepeatWrapping
     ceiling.emissiveMap=ceiling.map
     ceiling.emissive.setRGB(.263,.194,.146)
     const p=[],idx=[],uv=[],count=80
     for(let i=0;i<=count;i++){
       const a=tau*i/count
       for(const [r,y] of [[.688,3.048],[1.055,2.991],[2.11,2.962],[3.47,2.944]]){
         const j=p.length/3
         p.push(r*sin(a),y-.027*abs(sin(a*10)),r*cos(a))
         uv.push(.5+i/8,1-r/3.47)
         if(r>.7&&i)idx.push(j-5,j-4,j,j-5,j,j-1)
       }
     }
     geo(p,idx,null,ceiling,uv)
     turned([[.658,2.836],[.738,2.868],[.787,2.895],[.87,2.975],[.877,3.084]],forest,metal,30)
     turned([[.811,2.911],[.858,2.917]],gold,metal,30)
     turned([[3.458,2.919],[3.468,3.17]],0x244536,metal,40)
   }
   function canopy(){
     // Sagged celadon gores sweep up to the turned crown.
     const p=[],idx=[],colors=[],n=60
     const profile=[[3.376,2.872],[3.522,2.994],[3.401,3.471],[2.807,3.602],[1.916,3.867],
       [.955,4.284],[.439,4.62],[.251,4.884],[.172,4.959]]
     for(let j=0;j<20;j++){
       const a=j*tau/20
       for(let l=0;l<=3;l++){
         const t=a+l*tau/n,C=shade(j%2?0x75978c:0x628474)
         for(let u=0;u<profile.length;u++){
           const [r,y]=profile[u],v=p.length/3
           const s=(1-.131*sin(l*pi/3))*(u<2?.646:1)
           p.push(r*sin(t),y-.041*sin(l*pi/3),r*cos(t))
           colors.push(C[0]*s,C[1]*s,C[2]*s)
           if(l&&u)idx.push(v-10,v-1,v,v,v-9,v-10)
         }
       }
       rod(.107*sin(a),2.854,.107*cos(a),3.487*sin(a),2.866,3.487*cos(a),.043,evergreen)
       rod(.127*sin(a),3.423,.127*cos(a),3.217*sin(a),2.915,3.217*cos(a),.029,shale)
       if(j%2===0){
         for(let l=0;l<9;l++){
           const r=1.142+l*.274
           if(!k.eco)rod(r*sin(a),2.811,r*cos(a),r*sin(a),2.873,r*cos(a),.024,amber)
           lamp(r*sin(a),2.786,r*cos(a),.037)
         }
       }
     }
     geo(p,idx,colors,painted)
     turned([[3.472,2.925],[3.495,2.946],[3.497,3.038],[3.471,3.082]],forest,metal,50)
     turned([[.412,4.574],[.393,4.617],[.271,4.767],[.291,4.803],[.221,4.863],[.174,4.976],[.256,5.046],
       [.241,5.088],[.111,5.124],[.098,5.294],[.177,5.405],[.122,5.493],[.079,5.548],[.017,5.68]],celadon,metal,14)
     turned([[.264,5.044],[.261,5.073]],gold,metal,15)
     dot(0,5.646,0,.079,.127,.079,gilt)
   }
   function board(j){
     const angle=tau*j/10
     G(3.419*sin(angle),0,3.419*cos(angle),angle,()=>{
       const {curve,blob,bead,finish}=maker(metal)
       const sign=j===2||j===7
       // C-scrolls, acanthus, shell and a small winged face project forward
       // of the painted sky. The line of bulbs follows the lower edge.
       tile(0,3.39,.063,2.389,1.591,boards,sign?1:0,0)
       for(const s of S){
         curve([[.057*s,3.799,.092,.053],[.129*s,3.619,.084,.072],[.299*s,3.494,.117,.043],
           [.517*s,3.551,.089,.069],[.651*s,3.762,.106,.093],[.567*s,3.803,.106,.051],
           [.524*s,3.702,.138,.039]],celadon,6)
         curve([[.006*s,2.931,.074,.041],[.217*s,3.004,.101,.071],[.41*s,3.003,.131,.045],
           [.571*s,2.943,.118,.066],[.625*s,2.997,.119,.059],[.591*s,3.053,.119,.024]],jade,6)
         for(let i=0;i<5;i++){
           const a=i*.457,x=(.548+.262*sin(a))*s,y=3.512+.244*cos(a)
           curve([[x-.049*s,y-.069,.057,.021],[x+.027*s,y,.142,.069],
             [x+.092*s,y+.081,.13,.022]],i%2?jade:verdigris,4)
         }
         for(let i=0;i<4;i++){
           const x=s*(.14+.043*i),y=3.782+.076*i
           curve([[.023*s,3.743,.091,.052],[x,y,.119,.049],[x+.123*s,y+.09,.088,.008]],i%2?celadon:jade,4)
         }
         blob(.089*s,3.829,.161,.084,.067,.078,jade,.036,5)
       }
       blob(0,3.744,.139,.109,.131,.089,verdigris,.092,7)
       for(const s of S){
         bead(.043*s,3.763,.217,.024,shale)
         blob(s*.039,3.713,.204,.042,.033,.024,0x7c8f78,0,5)
       }
       bead(0,3.736,.231,.019,mid)
       blob(0,2.979,.144,.069,.081,.067,jade,.063,5)
       const spline=[]
       for(let l=0;l<=14;l++){
         const u=l/14,x=(u-.5)*2.087,y=2.844+.084*cos(u*tau*3)+.236*abs(u-.5)
         spline.push([x,y,.084,.037])
         bar(x,y-.037,.091,.031,.053,.052,cedar)
         lamp(x,y-.076,.095,.031)
       }
       curve(spline,evergreen,5)
       if(j%2===0){
         G(1.081,0,-.027,.304,()=>{
           tile(0,3.246,.099,.781,1.121,boards,0,1)
           dot(0,3.235,.137,.024,.176,.029,evergreen)
           for(const s of S)rod(0,3.382,.149,.051*s,3.534,.153,.007,evergreen)
         })
       }
       finish()
     })
   }
   // Wire saddles follow the curved fence, leaving both gates open.
   // Pale centres show through curled tulip petals above a low mass
   // of purple pansies, overhanging leaves and coconut-fibre liners.
   function blooms(panel){
     const a=panel*tau/70,r=3.918
     G(r*sin(a),0,r*cos(a),a,()=>{
       const rand=k.rng(7710+panel),pick=a=>a[Math.floor(rand()*a.length)]
       const p=[],color=[],idx=[],wire=maker(metal)
       const pt=(x,y,z)=>[x,y,z-x*x*.125]
       function v(x,y,z,tone,g=1){
          const n=p.length/3,c=shade(tone)
          p.push(...pt(x,y,z));color.push(g*1.18*c[0],g*1.18*c[1],g*1.18*c[2])
          return n
       }
       const path=(x,d)=>[[x,.833,-.091*d,.004],[x,.733,-.08*d,.004],[x,.667,-.052*d,.004],
         [x,.654,.042*d,.004],[x,.698,.088*d,.004],[x,.832,.103*d,.004]]
       const C=(points,col,w)=>wire.curve(points.map(([x,y,z,b])=>[...pt(x,y,z),w||b]),col,4)
       let prev
       const n=k.eco?10:18
       for(let i=0;i<=n;i++){
         const x=(i/n-.5)*.943,f=1-.766*(x/.474)**12
         const rib=path(x,f)
         C(rib,0x342823)
         const ids=[]
         for(let j=0;j<rib.length;j++){
           const [X,Y,Z]=rib[j]
           ids.push(v(X,Y+.004,Z*.966,pick([0x996843,0x9e6d43,0x85552e,0x784628]),.64+abs(j-2.5)*.133))
         }
         if(i)for(let j=0;j<ids.length;j++){
           const next=(j+1)%ids.length
           idx.push(ids[j],prev[j],prev[next],ids[j],prev[next],ids[next])
         }
         prev=ids
       }
       for(const s of S){
          C([[-.478,.828,.022],[-.411,.833,.096*s],[0,.833,.101*s],[.414,.833,.094*s],[.478,.828,.022]],iron,.008)
          C([[s*.318,.758,.09],[s*.318,.843,.092],[s*.318,.854,.115],[s*.318,.786,.127]],iron,.008)
       }
       // Folded blades spring from pale stems. The tips turn over at
       // different heights and the outer leaves fall back past the rim.
       function leaf(x,y,z,dx,dz,h,w,tip,base,col){
          const len=hypot(dx,dz)||1,lx=w*dz/len,lz=-w*dx/len
          const X=x+dx*.581,Y=y+h*.655,Z=z+dz*.581
          const u=v(x,y,z,base,.387)
          v(X-lx,Y,Z-lz,col,.884);v(X,Y+w*.63,Z,col,.72)
          v(X+lx,Y,Z+lz,col,.891);v(x+dx,y+tip,z+dz,col,1.17)
          idx.push(u,u+1,u+2,u,u+2,u+3,u+1,u+4,u+2,u+2,u+4,u+3)
       }
       const greens=[0x3d5f2b,0x527735,0x699044,0x496529],sages=[0x538551,0x5f8c58,0x619a59,0x74a570]
       for(let j=0;j<(k.eco?88:154);j++){
          const x=(rand()-.5)*.888,z=(rand()-.5)*.151,a=rand()*tau
          leaf(x,.814,z,.077*sin(a),.077*cos(a),.045+rand()*.075,.013+rand()*.012,rand()*.127-.042,0x2a3e17,pick(greens))
       }
       for(let j=0;j<(k.eco?21:39);j++){
          const a=rand()*tau,x=rand()*.388-.194,h=.092+rand()*.205
          leaf(x,.83,.052*cos(a),.117*sin(a),.076*cos(a),h,.016+rand()*.018,h*(.743+.352*rand()),0x32582a,pick(sages))
       }
       for(let j=0;j<(k.eco?10:16);j++){
          const a=j*2.39997+panel,d=sqrt(j/16)*.234
          const x=d*sin(a),z=.084*cos(a),y=1.184+rand()*.062-.165*d,h=.053+rand()*.031
          const t=pick([0xf34192,0xf04589,0xe63971,0xe575ad,0xf25b9c]),base=a+rand()
          C([[x*.69,.834,z*.63],[x*.931,y-.066,z*.82],[x,y+.01,z]],0x7fa647,.003)
          const count=k.eco?5:8
          const first=p.length/3
          for(let i=0;i<count;i++){
             const angle=base+i*tau/count,w=.018+rand()*.007,l=h*(.832+rand()*.211)
             const sx=sin(angle),sz=cos(angle),r=p.length/3
             v(x+sx*.007,y,z+sz*.006,0xfcc3ce,.937)
             v(x+sx*w,y+h*.32,z+sz*w,t,.98)
             v(x+sx*.817*w+sin(a)*.014,y+l,z+sz*.864*w+cos(a)*.015,i%2?t:0xff9bca,1.23)
             const nx=i===count-1?first:r+3
             idx.push(r,nx,r+1,nx,nx+1,r+1,r+1,nx+1,r+2,nx+1,nx+2,r+2)
          }
       }
       for(let i=0;i<(k.eco?23:42);i++){
          const s=i%2?1:-1,x=i%5?s*(.193+rand()*.247):rand()*.634-.317
          const z=i%5?(rand()-.5)*.19:(i%3?1:-1)*.105,y=.868+rand()*.055
          const c=pick([0x69428a,0x8557bc,0xb67ace,0x7944a8,0xbea1e5,0x9550bf]),a=rand()*tau,b=.19+rand()*1.198
          const g=v(x,y,z,0xfad64b,1.51),width=.023+.017*rand()
          for(let j=0;j<5;j++){
             for(const [da,d] of [[-.62,.652],[0,1],[.62,.652]]){
               const t=a+j*tau/5+da,f=width*d
               v(x+f*sin(t),y+f*cos(t)*sin(b)+.01,z+f*cos(t)*cos(b),c,da?.787:1.282)
             }
             const r=g+1+3*j
             idx.push(g,r,r+1,g,r+1,r+2)
          }
       }
       geo(p,idx,color,painted)
       wire.finish()
     })
   }
   function barrier(){
     const n=70,r=4.018,{curve,finish}=maker(metal)
     const angle=tau/n
     for(let i=0;i<n;i++){
       if((i>=15&&i<=19)||(i>=50&&i<=54))continue
       const a=i*angle,b=(i+1)*angle
       const loop=[]
       for(let j=0;j<=6;j++){
         const f=j*pi/6,t=a+angle*(.5-.5*cos(f))
         loop.push([r*sin(t),.662+.177*sin(f),r*cos(t),.013])
       }
       curve(loop,0x243731,4)
       if(i===20||i===55)rod(r*sin(a),.018,r*cos(a),r*sin(a),.707,r*cos(a),.038,black)
       rod(r*sin(b),.014,r*cos(b),r*sin(b),.67,r*cos(b),.014,iron)
       if(i%6===3){
         rod(r*sin(b),.016,r*cos(b),r*sin(b),.662,r*cos(b),.027,black)
         dot(r*sin(b),.648,r*cos(b),.052,.055,.052,iron)
       }
       for(const y of [.094,.503])bar((r-.003)*sin(a+angle/2),y,(r-.003)*cos(a+angle/2),r*angle,.041,.024,iron,metal,a+angle/2)
     }
     finish()
     for(const s of S){
       bar(s*3.792,.038,0,.524,.058,1.428,0x30372e)
       for(let i=-3;i<=3;i++)bar(3.803*s,.07,.187*i,.427,.013,.034,0x6c725b)
     }
   }
   function tickets(){
     G(-51.62,.102,-130.29,.81,()=>{
       const sage=0x8a9c67,bay=0x61784c,spring=0x9ea677,wood=0x788955
       ao(0,0,2.844,2.84,.018)
       rod(0,.164,0,0,.529,0,.047,black)
       turned([[.17,.486],[.224,.518],[.221,.549],[0,.549]],cedar,metal,12)
       bar(0,.104,0,1.235,.204,1.235,bay)
       bar(0,.229,0,1.188,.059,1.188,spring)
       bar(0,.557,0,1.096,.668,1.096,wood)
       bar(0,.924,0,1.205,.081,1.205,bay)
       bar(0,.992,0,1.248,.071,1.248,spring)
       bar(0,1.033,0,1.267,.027,1.28,0x78673f)
       bar(0,2.029,0,1.197,.218,1.197,sage)
       bar(0,2.142,0,1.249,.041,1.249,spring)
       bar(0,2.202,0,1.321,.097,1.321,bay)
       bar(0,2.272,0,1.372,.06,1.372,sage)
       for(let j=0;j<4;j++)G(0,0,0,pi*.5*j,()=>{
         const {curve,finish}=maker(painted)
         const a=[]
         for(let i=0;i<=14;i++){
           const u=pi*i/14
           a.push([.347*cos(u),1.568+.316*sin(u),.592,.044])
         }
         curve(a,spring,7)
         if(j!==0)bar(0,1.491,.529,.786,.849,.032,evergreen)
         if(j!==0){
           for(let n=-5;n<=5;n++){
             const x=n*.059,h=.316*sqrt(1-(x/.347)**2)
             bar(x,1.306+h*.5,.603,.009,.521+h,.012,0x787d68)
           }
           for(let n=0;n<13;n++){
             const y=1.089+.059*n,d=Math.max(0,(y-1.568)/.316)
             bar(0,y,.611,.686*sqrt(1-d*d),.009,.01,0x818776)
           }
           bar(0,1.131,.612,.36,.149,.041,iron)
           bar(0,1.103,.64,.316,.088,.016,black)
           bar(0,1.149,.638,.343,.017,.027,gilt)
         }else{
           // Keep the purchase window clear below the arched grille.
           for(let n=-4;n<=4;n++){
             const x=n*.059,h=.316*sqrt(1-(x/.347)**2)
             bar(x,1.611+h*.5,.594,.009,h-.081,.012,0x787d68)
           }
           for(let n=0;n<4;n++){
             const y=1.65+.059*n,d=(y-1.568)/.316
             bar(0,y,.6,.695*sqrt(1-d*d),.009,.012,0x818776)
           }
         }
         for(const s of S){
           bar(s*.396,1.45,.562,.126,.981,.083,sage)
           bar(s*.352,1.316,.604,.063,.573,.048,spring)
           bar(s*.484,1.485,.539,.081,.954,.111,bay)
           bar(s*.547,1.091,.55,.119,1.971,.115,sage)
           bar(s*.516,1.102,.616,.027,1.866,.022,spring)
           bar(s*.41,.584,.56,.047,.641,.038,bay)
           bar(s*.319,.588,.553,.023,.607,.031,sage)
           dot(s*.322,.793,.586,.041,.058,.02,bay)
           curve([[s*.015,.339,.568,.017],[s*.167,.498,.569,.024],[s*.246,.649,.572,.021],
             [s*.287,.647,.574,.008]],spring,5)
           if(!k.eco)for(let i=0;i<4;i++){
             bar(s*(.309+.039*i),2.161,.616,.021,.071,.067,sage)
           }
         }
         bar(0,1.924,.595,.867,.074,.093,bay)
         bar(0,1.97,.605,.898,.033,.11,spring)
         bar(0,.867,.596,.866,.043,.079,sage)
         bar(0,.3,.594,.864,.039,.081,sage)
         const rib=[]
         for(let i=0;i<6;i++){
           const t=i/5
           rib.push([.673*(1-t),2.289+.152*t,.673*(1-t),.016])
         }
         curve(rib,bay,6)
         finish()
         const p=[-.672,2.296,.672,.672,2.296,.672,0,2.447,0]
         geo(p,[0,1,2],Array(3).fill(shade(j%2?bay:wood)).flat(),painted)
         if(j===0||j===1){
            bar(0,2.063,.609,.891,.166,.047,wood)
            tile(0,2.06,.636,.859,.158,boards,2,3,4,6)
            bar(0,.62,.604,.608,.368,.034,bay)
            tile(0,.62,.624,.577,.331,boards,2,4,4,6)
         }else tile(0,.645,.61,.605,.272,boards,3,3,4,6)
       })
       dot(0,2.462,0,.051,.061,.051,gilt)
       // A tray of numbered card tickets, the contactless terminal,
       // and the small light above the teller's counter.
       bar(.211,1.098,.424,.184,.101,.244,shale)
       bar(.212,1.201,.458,.141,.123,.036,iron,metal,0,-.213)
       bar(.212,1.212,.48,.122,.081,.017,0x83a298,metal,0,-.212)
       bar(.21,1.066,.56,.196,.031,.045,black)
       bar(-.151,1.064,.493,.193,.032,.119,0xb77343,metal,.179)
       tile(-.151,1.084,.49,.182,.103,boards,2,5,4,6,.177,-pi/2)
       bar(0,1.882,.375,.58,.062,.064,gilt)
       bar(0,1.848,.371,.506,.016,.048,cream,light)
     })
   }
   function exits(){
     // The ticket kiosk is behind the ride in the main park view. Its
     // exit sign follows the hoop rhythm of the black barrier.
     G(-4.013,0,0,-pi*.5,()=>{
       const {curve,finish}=maker(metal)
       for(const s of S){
         rod(s*.887,.014,0,s*.887,2.644,0,.028,iron)
         rod(s*.887,.012,0,s*.887,.149,0,.065,black)
         dot(s*.887,2.659,0,.044,.051,.044,gilt)
         bar(s*.889,2.408,0,.034,.032,.11,black)
         curve([[s*.892,2.432,0,.015],[s*.72,2.297,0,.014],[s*.67,2.132,0,.015]],iron,5)
       }
       const crown=[]
       for(let i=0;i<=22;i++)crown.push([.888*cos(pi*i/22),2.583+.41*sin(pi*i/22),0,.026])
       curve(crown,iron)
       bar(0,2.424,0,1.339,.473,.061,iron)
       bar(0,2.445,0,1.287,.449,.073,0xbfb789)
       tile(0,2.444,.041,1.263,.432,boards,3,4,4,6)
       tile(0,2.444,-.041,1.263,.432,boards,3,4,4,6,pi)
       for(let s of S)rod(s*.413,2.682,0,s*.413,2.936,0,.014,iron)
       finish()
     })
   }
   phase(roundingBoards)
   phase(finishes)
   phase(brass)
   phase(woodwork)
   G(X,H,Z,0,()=>{
     phase(turntable)
     phase(carriage)
     phase(lamplight)
     phase(silk)
     phase(canopy)
     for(let i=0;i<10;i++)phase(function carvedPanel(){board(i)})
     for(let j=0;j<14;j++)phase(function animal(){
       const r=j%2?inner:outer,a=start(j)
       G(r*sin(a),level(j),r*cos(a),a,()=>horse(j))
     })
     phase(barrier)
     for(const i of [13,22,48,57])phase(function hangingGarden(){blooms(i)})
     phase(exits)
   })
   phase(tickets)
 }
 window.BryantCarousel={build,prepareView,rideAt,atTime,gate:[X+4.7,Z],centre:[X,Z],seller:[-51.62,-130.29,.102,.81,.549],count:16}
})()
