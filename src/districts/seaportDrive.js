// FDR Drive above South Street, from the Battery ramp to Montgomery Street.
// NYC CSCL level-17 lane pairs, sampled in the Seaport frame. The openings
// between columns preserve the Fulton, Beekman and Peck Slip sight lines.
;(()=>{
'use strict'
const {sin,cos,abs,sqrt,min,max,hypot,atan2,round,PI:pi}=Math,tau=2*pi,S=[-1,1]
const X=1004.831945961801,Z=1610.5439579143783,A=1.2691181521176427,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C]
const local=(x,z)=>[(x-X)*C-(z-Z)*D,(x-X)*D+(z-Z)*C]
const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const edge=0xada59c,asphalt=0x8b8782,grey=0x85847e,shade=0x443f42,black=0x222125
const violet=0x82728a,plum=0x645a6d,lead=0x544d5a,ink=0x313038,stainless=0x918e90,white=0xe1dcd2
// [pier-frame x, z, roadway Y above harbor, half-width]. A smooth Hermite
// evaluation keeps the deck, paint, vehicles and supports on the same curve.
const line=[
 [-788,-145.63,1.829,9.12],[-753,-138.55,1.918,9.52],[-713,-134.623,2.689,9.74],
 [-653,-131.348,5.733,9.95],[-575,-130.574,8.541,10.19],[-490,-129.182,8.788,10.27],
 [-403,-128.544,8.887,10.31],[-299,-127.97,8.676,10.31],[-227,-128.468,8.496,10.31],
 [-127,-128.761,8.122,10.41],[-52,-126.51,7.914,10.47],[27,-123.937,7.903,10.52],
 [110,-117.472,8.131,10.47],[155,-113.36,8.439,10.4],[252,-103.97,8.589,8.19],
 [299,-99.839,8.586,7.85],[331,-97.504,8.754,7.57],[385,-93.35,8.661,7.88],
 [432,-85.3,8.511,8.89],[476,-72.646,8.348,10.21],[531,-45.32,8.244,10.33],
 [612,.392,8.312,10.44],[763,88.479,8.26,10.28],[806,116.505,8.327,10.33],
 [922,182.004,8.276,10.66],[1110,287.331,8.405,10.55],[1317,409.52,9.02,10.23],
 [1455,498.816,9.82,10.01],[1512,537.642,7.992,9.98],[1621,612.423,4.144,9.78],
 [1660,639.84,3.411,9.54]
]
const first=line[0][0],last=line.at(-1)[0]
const slope=line.map((_,i)=>{
  const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)]
  return a.map((v,j)=>(b[j]-v)/(b[0]-a[0]))
})
function axis(x,out={}){
 let i=0,j=line.length-1
 while(j-i>1){const m=i+j>>1;if(x<line[m][0])j=m;else i=m}
 const a=line[i],b=line[j],s=slope[i],g=slope[j]
 const w=b[0]-a[0],t=sat((x-a[0])/w),T=t*t,F=T*(3-2*t),H=t*(1-t),p=H*(1-t)*w,q=-H*t*w
 const l=6*H/w,h=1+3*T-4*t,r=3*T-2*t
 out.x=x
 out.z=mix(a[1],b[1],F)+s[1]*p+g[1]*q
 out.y=mix(a[2],b[2],F)+s[2]*p+g[2]*q
 out.w=mix(a[3],b[3],F)+s[3]*p+g[3]*q
 out.m=l*(b[1]-a[1])+s[1]*h+g[1]*r
 out.grade=l*(b[2]-a[2])+s[2]*h+g[2]*r
 out.f=sqrt(1+out.m*out.m)
 return out
}
const strip=(p,d,y=0)=>[p.x,p.y+y,p.z+p.f*d]
const crown=d=>-.0127*abs(d)
const curb=9.68
const central=x=>x>=-595&&x<=1441
const halfGround=p=>min(curb,p.w-.457)
// North of the bridge, South Street runs partly under the structure.
// Carry the landside edge on a cantilever instead of blocking those lanes.
const landEdge=[ [436,9.27],[472,6.478],[497,4.031],[543,2.513],[575,2.354],
 [701,2.762],[757,3.448],[805,5.231],[897,7.258],[939,8.966],[1084,6.371],
 [1194,3.584],[1249,2.531],[1322,1.919],[1409,5.103],[1441,6.511],[1518,8.756] ]
function landWidth(p){
 const m=halfGround(p)
 if(p.x<436||p.x>1518)return m
 let i=1
 while(i<landEdge.length-1&&landEdge[i][0]<p.x)i++
 const a=landEdge[i-1],b=landEdge[i]
 return min(m,mix(a[1],b[1],(p.x-a[0])/(b[0]-a[0])))
}
const supports=[]
// Paired portal bents either side of the greenway. Each steel shoe rests
// on the DEM, allowing the city grade to drop away toward the East River.
function addBent(x){
 const p=axis(x),width=p.w-1.469
 const posts=S.map(s=>{
   const d=(s<0?-min(width,landWidth(p)-(x< -562?1.62:.911)):width)/p.f
   return [x-d*p.m,p.z+d,s]
 })
 supports.push({x,p,posts})
}
addBent(-623.143);addBent(-615.379)
for(let x=-606.266;x< -117;x+=21.367)addBent(x)
for(const x of [-109.26,-85.971,-63.807,-41.622,-19.491,2.537,24.197,46.111,67.878,89.398,110.852,132.049,152.463,179.233,200.621,221.697,242.824,264.099,285.348,306.679,328.011,349.512,370.924,392.226,413.224,433.651,453.972,473.825,493.458,512.662,531.222])addBent(x)
for(let x=549.704;x<1518;x+=18.218)addBent(abs(x-1314.86)<.01?x-4.391:x)
// Registered chunks use their true centers for horizon and distance tests.
const sections=[
 ['fdrBattery',first,-595],['fdrWall',-595,-355],['fdrPier15',-355,-117],['fdrSeaport',-117,120],
 ['fdrPeck',120,344],['fdrTwoBridges',344,565],['fdrCatherine',565,798],['fdrMarket',798,1006],
 ['fdrPike',1006,1228],['fdrRutgers',1228,1441],['fdrMontgomery',1441,last]
]
function placement(a,b){
 const u=(a+b)*.5,v=axis(u).z,[x,z]=spot(u,v),[lon,lat]=CityGeo.inverse(x,z)
 const frames=supports.filter(row=>row.x>=a&&row.x<b)
 const posts=frames.flatMap(q=>q.posts),sample={}
 const nearEarth=(x,z)=>terrain?.(X+x*C+z*D,Z-x*D+z*C)??0
 let terrain
 return {
   bins:[],label:'FDR Drive',lon,lat,north:-40.12,w:b-a+29,depth:abs(axis(b).z-axis(a).z)+36,h:16,
   absoluteY:true,phased:true,phaseMid:true,phaseFar:true,nearRange:224,midRange:638,
   init(k){terrain=k.height},
   walk(x,z,y){
     const q=x+u
     if(q<a||q>=b)return
     const p=axis(q,sample),d=(z+v-p.z)/p.f
     if(abs(d)>p.w)return
     if(y>p.y+.219&&p.y>nearEarth(q,z+v)+2.76)return p.y+crown(d)
     if(central(q)&&d> -landWidth(p)&&d<halfGround(p))return nearEarth(q,z+v)+.066
   },
   block(x,z,y){
      const q=x+u
      if(q<a-8||q>b+8)return false
      const p=axis(q,sample),d=(z+v-p.z)/p.f
      // The bridge promenade and cycleway cross the Peck Slip segment high
      // above this deck. Its concrete barriers only bound the deck itself.
      if(abs(d)>p.w+.74||y>p.y+3.228)return false
      if(y>p.y+.219&&p.y>nearEarth(q,z+v)+2.76)return abs(d)<.439||abs(d)>p.w-.531
      if(q< -625||q>1528)return abs(d)<p.w-.124&&p.y>nearEarth(q,z+v)+.43
      if(d> -landWidth(p)+2.088&&d<p.w-2.55)return false
      for(const [r,t] of posts){
        const dx=r-q,dz=t-z-v
        if(abs(dx)<1.061&&abs(dz)<1.061&&abs(dx+p.m*dz)<.716*p.f&&abs(dz-p.m*dx)<.737*p.f)return true
      }
      return false
   },
   build(k,site,lod=0){k.group(X,0,Z,A,()=>build(k,a,b,frames,lod))}
 }
}

function materials(k){
 const {T}=k,m=k.shared.fdrDrive||={}
 if(m.surface)return m
 const r=k.rng(339974),grain=k.tex(256,256,g=>{
   const pixels=g.createImageData(256,256),d=pixels.data
   for(let j=0;j<d.length;j+=4){
      const t=171+49*r()+23*r()+((r()>.944)?-68:0)
      d[j]=t;d[j+1]=t-.81;d[j+2]=t-2;d[j+3]=255
   }
   g.putImageData(pixels,0,0)
   for(let j=0;j<140;j++){
      g.fillStyle=j%2?'#625c4c14':'#f6f3da19'
      g.fillRect(r()*256,r()*256,r()*32+1,r()*2+.5)
   }
 },true)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 m.surface=new T.MeshStandardMaterial({map:grain,roughness:.862,color:0xa29f99})
 m.surface.name='FDR · deck joints and travel lanes'
 m.pavers=new T.MeshStandardMaterial({map:grain,roughness:.895,color:0xc6c0b6})
 m.pavers.name='East River · paving and cycle track'
 for(const mat of [m.surface,m.pavers]){
   const road=mat===m.surface
   mat.customProgramCacheKey=()=>road?'fdrTravel':'southEsplanade'
   mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 chainage;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        chainage=uv;
      `)
      s.fragmentShader=`
        varying vec2 chainage;
        float distanceToSeam(float x,float pitch){return abs(fract(x/pitch+.5)-.5)*pitch;}
        float line(float x,float width){
          float aa=clamp(fwidth(x),.002,.26);
          return 1.-smoothstep(max(.0,width-aa*.6),width+aa*.6,abs(x));
        }
      `+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float along=chainage.x,across=chainage.y;
        float d=abs(across);
        float t=smoothstep(143.,258.,along)-smoothstep(401.,488.,along);
        float fadeOut=1.-smoothstep(.061,.718,length(fwidth(chainage)));
        ${road?`
        // Two continuous lanes per direction and outer auxiliary lanes.
        // Generated directly in the asphalt material, never overlaid planes.
        float curb=mix(9.473,6.689,t);
        float expansion=distanceToSeam(along+3.783,42.728);
        float strip=distanceToSeam(along,12.096);
        float dashed=1.-smoothstep(1.397,1.541,strip);
        float outer=line(d-6.412,.073)*dashed*(1.-t);
        float lane=line(d-3.398,.071)*dashed;
        float side=line(d-curb,.072);
        float center=line(d-.489,.071);
        float seam=line(expansion,.048);
        float wear=distanceToSeam(d-.331,3.073);
        float rubber=line(wear-.681,.232)*.126;
        float mottling=.057*sin(along*.657+across*1.41)*sin(along*.143+across*.733);
        float joint=line(wear,.011);
        diffuseColor.rgb*=.942-rubber+mottling-.33*joint*fadeOut;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.823,.798,.742),max(max(lane,side),outer)*(.62+.38*fadeOut));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.819,.516,.105),center*.922);
        diffuseColor.rgb*=1.-.67*seam;
        diffuseColor.rgb*=.69+.31*smoothstep(.37,1.308,min(d,curb+.612-d));
        `:`
        // Broad concrete flags in shadow below the viaduct. The ten-foot
        // bicycle corridor lines up with the axial approach to Peck Slip.
        float tile=distanceToSeam(along+floor(across*.638)*.87,1.74);
        float joint=max(line(tile,.011),line(distanceToSeam(across,1.564),.01));
        float random=fract(sin(dot(floor(vec2(along/1.74,across/1.564)),vec2(12.71,7.16)))*4937.);
        diffuseColor.rgb*=.905+.138*random-joint*.411*fadeOut;
        float bike=across-2.282;
        float track=1.-smoothstep(1.508,1.557,abs(bike));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.374,.609,.573),track);
        float outside=line(abs(bike)-1.511,.053);
        float broken=line(bike,.031)*(1.-smoothstep(.58,.704,distanceToSeam(along,3.801)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.792,.817,.795),outside*.813);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.947,.713,.234),broken*.817);
        float laneDir=sign(bike);
        float phaseZ=mod(along*laneDir+12.73,29.774)-14.887;
        float offsetZ=abs(bike)-.763;
        float wheels=abs(length(vec2(abs(phaseZ)-.511,offsetZ+.121))-.265);
        float tube=abs(abs(phaseZ)-.244+offsetZ*.699);
        float frameA=line(tube,.041)*step(-.123,offsetZ)*step(offsetZ,.252);
        float frameB=line(offsetZ-.096,.034)*step(abs(phaseZ),.41);
        float stencil=max(max(frameA,frameB),line(wheels,.032));
        float arrowA=line(offsetZ,.082)*step(abs(phaseZ-1.473),.389);
        float arrowB=step(abs(phaseZ-1.974),.277)*step(abs(offsetZ),.61*(2.25-phaseZ));
        float crossing=min(abs(along+51.822),min(abs(along-36.63),abs(along-157.664)));
        float crossingPaint=step(crossing,2.236)*line(distanceToSeam(along,.736),.173);
        float symbol=max(max(stencil,arrowA),max(arrowB,crossingPaint));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.714,.758,.771),symbol*fadeOut*track*.827);
        float spine=line(across+5.824,.097);
        float slots=line(distanceToSeam(along,.047),.014);
        diffuseColor.rgb*=1.-(.651+.31*slots)*spine;
        // Daylight occlusion under the beams, also visible in economy mode.
        diffuseColor.rgb*=.44+.56*smoothstep(.7,9.57,d);
        `}
      `)
   }
 }
 m.lamp=new T.MeshStandardMaterial({color:0xfbf8e8,emissive:0xffeacb,emissiveIntensity:.39})
 m.lamp.userData.noShadow=true
 return m
}
// Bake all continuous strips from a common section. The top of the
// parapet, road, lower cantilever and gutter always meet at identical
// endpoints in the neighboring section regardless of level of detail.
function stripMesh(k,rows,cols,position,finish){
 const n=cols.length,{T}=k,g=new T.BufferGeometry(),p=[],u=[],idx=[]
 for(let j=0;j<rows.length;j++){
   const q=rows[j]
   for(let i=0;i<n;i++){
      const [x,y,z,t]=position(q,cols[i])
      p.push(x,y,z);u.push(x,t)
      if(i<n-1&&j<rows.length-1){
         const a=j*n+i
         idx.push(a,a+1,a+n,a+n,a+1,a+n+1)
      }
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(idx);g.computeVertexNormals();k.add(g,finish)
}
function along(k,p,q,off,y,w,h,c){
 const a=strip(p,off,y),b=strip(q,off,y),l=hypot(b[0]-a[0],b[2]-a[2])
 k.box((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,hypot(l,b[1]-a[1])+.016,h,w,c,
   -atan2(b[2]-a[2],b[0]-a[0]),0,atan2(b[1]-a[1],l))
}
function roadway(k,a,b,lod,m){
 const far=lod>1,n=Math.ceil((b-a)/(far?30:11.1))
 const sections=Array.from({length:n+1},(_,i)=>axis(mix(a,b,i/n)))
 for(const [,lo,hi] of openings)for(const x of [lo,hi])if(x>a&&x<b)sections.push(axis(x))
 sections.sort((m,n)=>m.x-n.x)
 const shape=(fraction,h,dd=0)=>p=>{
   const d=p.w*fraction+dd
   return [...strip(p,d,h),d]
 }
 const place=(p,f)=>f(p)
 stripMesh(k,sections,[-1,0,1],(p,f)=>[...strip(p,p.w*f,crown(p.w*f)),p.w*f],far?asphalt:m.surface)
 stripMesh(k,sections,[shape(1,-.566),shape(-1,-.566)],place,ink)
 for(const s of S){
   const wall=(y,dd)=>shape(s,y,dd*s)
   const facing=[wall(-.577,0),wall(-.313,.037),wall(-.178,.029),wall(.019,.011),wall(.716,-.021)]
   const parapet=[wall(.716,-.021),wall(.705,-.261),wall(.051,-.328),wall(-.135,-.513)]
   if(s>0){facing.reverse();parapet.reverse()}
   let start=a
   for(const [t,lo,hi] of openings){
     if(t!==s||lo>=b||hi<=a)continue
     const piece=sections.filter(p=>p.x>=start&&p.x<=lo)
     if(piece.length>1){
       stripMesh(k,piece,facing,place,far?grey:edge)
       stripMesh(k,piece,parapet,place,far?grey:edge)
     }
     start=hi
   }
   const piece=sections.filter(p=>p.x>=start)
   if(piece.length>1){
     stripMesh(k,piece,facing,place,far?grey:edge)
     stripMesh(k,piece,parapet,place,far?grey:edge)
   }
   const skirt=[wall(-1.451,-.294),wall(-1.449,-.097),wall(-.588,-.107),wall(-.524,.012)]
   stripMesh(k,sections,s<0?skirt:skirt.reverse(),place,far?plum:violet)
   if(far)continue
   for(const y of [-1.428,-.537]){
      const flange=[wall(y-.071,-.514),wall(y-.072,-.03),wall(y+.063,-.029),wall(y+.061,-.512)]
      stripMesh(k,sections,s<0?flange:flange.reverse(),place,plum)
   }
 }
 const separator=[shape(0,-.012,-.317),shape(0,.089,-.307),shape(0,.231,-.181),shape(0,.798,-.108),shape(0,.799,.108),shape(0,.231,.181),shape(0,.089,.307),shape(0,-.012,.317)]
 if(!far)stripMesh(k,sections,separator,place,grey)
 if(far)return
 const bearings=[-6.117,-2.086,2.086,6.117]
 for(let i=0;i<sections.length-1;i++){
   const p=sections[i],q=sections[i+1]
   for(const d of bearings){
      along(k,p,q,d,-.988,.18,.961,lead)
      if(!lod)along(k,p,q,d,-1.476,.45,.092,plum)
   }
   if(!lod)for(const t of [-4.553,-4.116,4.967])along(k,p,q,t,-.723,.124,.151,grey)
 }
}

function greenway(k,a,b,lod,m){
 if(!central((a+b)*.5)||lod===2)return
 const n=Math.ceil((b-a)/(lod?8.16:3.203)),rows=Array.from({length:n+1},(_,i)=>axis(mix(a,b,i/n)))
 const cols=lod?[-1,-.55,0,.55,1]:[-1,-.853,-.66,-.5,-.346,-.166,0,.182,.346,.519,.677,.844,1]
 const point=(p,t,y=.066)=>{
   const d=t*(t<0?landWidth(p):halfGround(p)),z=p.z+d*p.f
   return [p.x,k.height(...spot(p.x,z))+y,z,d]
 }
 stripMesh(k,rows,cols,point,m.pavers)
 for(const s of S){
    stripMesh(k,rows,s>0?[.066,-.296]:[-.296,.066],(p,y)=>point(p,s,y),grey)
 }
}
function underpass(k,m,item,lod){
 const {p,posts}=item,near=lod===0,far=lod===2,{group:G,box:B,rod:R}=k
 const angle=-atan2(p.m,1)
 G(p.x,p.y,p.z,angle,()=>{
   B(0,-1.867,0,.548,.744,p.w*2-.411,lead)
   if(!far){
     B(0,-1.569,0,.793,.108,p.w*2-.51,plum)
     B(0,-2.252,0,.785,.096,p.w*2-.424,plum)
     if(near){
       for(let j=-3;j<=3;j++)B(0,-1.913,j*2.124,.747,.647,.047,plum)
       for(const s of S){
          B(0,-1.039,s*(p.w-.242),.334,.978,.597,violet)
          B(0,-1.512,s*(p.w-.319),.761,.143,.786,violet)
          B(0,-1.01,s*(p.w+.06),.261,.816,.055,plum)
          for(let y of [-1.326,-.69])for(const a of S)R(a*.082,y,s*(p.w+.071),a*.082,y,s*(p.w+.115),.026,stainless,5)
          B(0,-2.294,s*3.87,.41,.126,.71,black)
          B(0,-2.368,s*3.87,.363,.042,.653,m.lamp)
       }
     }
   }
 })
 for(const [x,z,s] of posts){
   const y=k.height(...spot(x,z))+(central(x)?.066:-.157),h=p.y-y-2.268
   if(h<.24)continue
   G(x,y,z,angle,()=>{
     if(far){B(0,h*.5,0,.911,h+.11,.882,lead);return}
     // Two flanges, side webs and paired bolted covers rather than solid
     // concrete shafts. The pale purple edge returns around the portal.
     B(0,h*.5,0,.496,h+.036,.666,lead)
     for(let t of S)B(0,h*.5,t*.38,.783,h+.058,.123,plum)
     B(0,.179,0,1.083,.478,1.101,grey)
     B(0,.433,0,.983,.091,.979,plum)
     B(0,h-.112,0,.96,.257,.937,violet)
     if(!near) return
     for(let t of S){
       B(t*.285,h*.51,0,.117,h-.622,.076,violet)
       B(0,h*.711,t*.454,.721,.852,.062,violet)
       for(let j=0;j<3;j++)for(const u of S)B(u*.243,h*.711+(j-1)*.293,t*.486,.067,.074,.058,lead)
       B(0,h-.421,t*.442,.793,.096,.12,lead)
       B(0,h-.622,t*.421,.766,.074,.123,violet)
       for(const u of S)R(u*.411,.47,.387*t,u*.411,.563,.387*t,.039,shade)
     }
     R(.426,.504,.263,.426,h-.121,.263,.036,stainless)
     for(let t=.907;t<h-.5;t+=1.159)B(.361,t,.269,.197,.051,.093,shade)
     if(Math.abs(x)<271){
        B(.437,1.873,.046,.238,.72,.478,stainless)
        B(.561,1.896,.046,.036,.608,.396,plum)
        B(.589,1.901,.046,.021,.193,.293,edge)
        B(.606,1.901,.046,.022,.074,.233,black)
     }
   })
 }
}
function lightStandard(k,m,x,s,lod){
 const p=axis(x),d=(p.w-.239)*s,y=p.y+.573
 k.group(x-p.m*d/p.f,y,p.z+d/p.f,-atan2(p.m,1),()=>{
   const {rod:R,box:B}=k
   B(0,.071,0,.308,.266,.311,shade)
   R(0,.166,0,0,7.631,0,lod?.086:.071,stainless,7)
   R(0,7.574,0,0,7.922,-s*.273,.061,stainless)
   R(0,7.922,-s*.273,0,8.101,-s*2.314,.059,stainless)
   B(0,8.084,-s*2.519,.354,.141,.796,shade)
   B(0,8.002,-s*2.518,.293,.042,.708,m.lamp)
   if(!lod){
     R(0,.051,0,0,.989,0,.118,grey)
     R(0,7.351,0,0,7.998,-s*1.463,.033,grey)
     B(0,.348,-s*.11,.163,.243,.059,black)
   }
 })
}
function retaining(k,a,b,lod){
 if(a>=-595&&b<=1441)return
 const lo=a<0?a:1528,hi=a<0?-625:b
 const n=Math.ceil((hi-lo)/(lod>1?24:8.9))
 const rows=Array.from({length:n+1},(_,i)=>axis(mix(lo,hi,i/n)))
 for(const s of S){
   stripMesh(k,rows,s>0?[-.612,-8.22]:[-8.22,-.612],(p,y)=>{
     const d=(p.w-.42)*s,z=p.z+d*p.f
     return [p.x,y< -4?k.height(...spot(p.x,z))-.356:p.y+y,z,y]
   },grey)
 }
 if(lod===2)return
 // Close the void at each abutment and return the face under the deck.
 const p=axis(a<0?hi:lo)
 k.box(p.x,p.y-3.67,p.z,.318,6.384,p.f*(p.w*2-.841),grey)
}

// Use the existing city fleet, culling and contact shadows. Paths use
// distance along the actual centerline rather than speed along local X.
// A car's suspension bed follows this elevated deck, independent of the
// pedestrian grade and the separate traffic beneath the viaduct.
const path=[],lastAxis=axis(first)
let length=0
for(let x=first;x<last+4;x+=4){
 const p=axis(min(last,x))
 length+=hypot(p.x-lastAxis.x,p.z-lastAxis.z)
 path.push([p.x,length])
 lastAxis.x=p.x;lastAxis.z=p.z
 if(x>=last)break
}
function station(metres){
 let i=0,j=path.length-1
 while(j-i>1){const n=i+j>>1;if(path[n][1]<metres)i=n;else j=n}
 const a=path[i],b=path[j]
 return mix(a[0],b[0],(metres-a[1])/(b[1]-a[1]))
}
const states=new WeakMap(),stats={vehicles:0,drawn:0}
// The outside lanes peel off to the bridge or merge from Pearl Street.
// Use the same mesh and lane length as the ramps, including the narrow
// transitions where the vehicle still rides on the through carriageway.
function rampLane(branch,j){
 const outer=[],r=branch.rows,sign=j<2?1:-1,exit=j===0||j===3
 const connection=exit?r[0]:r.at(-1),end=j===0||j===2?first:last
 const n=Math.ceil(abs(connection.x-end)/8.47)
 for(let i=0;i<n;i++){
    const p=axis(mix(end,connection.x,i/n)),d=sign*min(7.881,p.w-1.66)
    outer.push({x:p.x,z:p.z+d*p.f,y:p.y+crown(d)})
 }
 const link=r.map(p=>{
    const shift=2.729*sat((2.09-p.w)/1.97)
    return {x:p.x+p.uz*shift,z:p.z-p.ux*shift,y:p.y}
 })
 const base=exit?outer.concat(link):link.concat(outer.reverse())
 return laneCurve(window.BrooklynApproach?.extendLane?.(j,base,local)??base)
}
function laneCurve(rows){
 let total=0
 for(let i=0;i<rows.length;i++){
    const p=rows[i],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)]
    total+=hypot(p.x-a.x,p.z-a.z)
    p.s=total
    const d=hypot(b.x-a.x,b.z-a.z)
    p.yaw=atan2(b.z-a.z,b.x-a.x)
    p.slope=atan2(b.y-a.y,d)
 }
 return {rows,total}
}
function rampCars(k,state,time,u,v,reach,draw){
 if(u<first-reach||u>last+reach)return
 for(const lane of state.branches){
   const {rows,total,cars,speed}=lane
   for(const {q,mark,spin} of cars){
      const s=(mark+speed*time)%total
      if(s>rows.at(-1).s)continue
      let i=0,j=rows.length-1
      while(j-i>1){const m=i+j>>1;if(s<rows[m].s)j=m;else i=m}
      const a=rows[i],b=rows[j],t=(s-a.s)/(b.s-a.s),x=mix(a.x,b.x,t)
      if(abs(x-u)>reach)continue
      const z=mix(a.z,b.z,t)
      if((x-u)**2+(z-v)**2>reach*reach)continue
      const y=mix(a.y,b.y,t)+.145
      const heading=a.yaw+t*atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))-A
      const wx=X+C*x+D*z,wz=Z-D*x+C*z
      q.bed.x=q.x=wx;q.bed.z=q.z=wz
      q.bed.dx=q.dx=cos(heading);q.bed.dz=q.dz=sin(heading)
      q.y=y;q.spin=(spin+time*speed/q.radius)%tau
      state.e.set(mix(a.slope,b.slope,t),-atan2(q.dx,-q.dz),0,'YXZ')
      q.matrix.makeRotationFromQuaternion(state.q.setFromEuler(state.e)).setPosition(wx,y,wz)
      draw(q);stats.drawn++
   }
 }
}
function makeDrivers(k,make){
 const cars=[],r=k.rng(4716682),T=k.T
 function vehicle(){
   let q=make(r,true,true)
   for(let i=0;i<8&&(q.model===5||q.model===6);i++)q=make(r,true,true)
   q.dirty=false
   q.bed={matrix:q.matrix,load:new Float32Array(4),valid:true}
   return q
 }
 for(const s of S)for(let lane=0;lane<2;lane++){
    const count=lane===0?49:55,pace=(lane===0?17.181:14.719)+(s<0?.717:0)
    for(let j=0;j<count;j++){
       const q=vehicle()
       cars.push({q,s,pace,spin:q.spin,off:s*(1.868+lane*3.058+(r()-.5)*.237),
         mark:(j+.113+.751*r())*(length/count)})
    }
 }
 stats.vehicles=cars.length
 const bridge=window.BrooklynApproach
 const branches=ramps.map((ramp,j)=>{
   const lane=rampLane(ramp,j)
   lane.speed=11.121+.677*j
   return lane
 })
 if(bridge?.trafficRows){
    for(let rows of bridge.trafficRows(k,local))branches.push(laneCurve(rows))
 }
 for(let [j,lane] of branches.entries()){
   const long=bridge?.trafficRows&&[0,1,4,5].includes(j)
   const interval=!long?87.16:j===0?52.141:j===4?40.51:77.62
   let count=Math.ceil(lane.total/interval)
   lane.cars=[]
   if(j===4)lane.speed=13.222
   if(j===5){
      const fdr=branches[1],spacing=fdr.total/fdr.cars.length
      count=Math.ceil(lane.total/spacing)
      lane.total=spacing*count
      lane.speed=fdr.speed
   }
   for(let i=0;i<count;i++){
     const q=vehicle()
     q.rampId=j
     // Match spacing through the shared westbound lane. A half-car
     // interval between the two destinations survives clock wrapping.
     const t=long&&(j===1||j===5)?(j===1?.091:.591)+r()*.284:.118+r()*.739
     lane.cars.push({q,spin:q.spin,mark:(i+t)*lane.total/count})
   }
   stats.vehicles+=count
 }
 return {cars,branches,axis:{},q:new T.Quaternion(),e:new T.Euler()}
}
function drawTraffic(k,time,fr,make,fleet,draw){
 stats.drawn=0
 const eye=k.eye
 if(!eye||eye.x< -21||eye.x>2490||eye.z< -192||eye.z>2672)return
 const u=(eye.x-X)*C-(eye.z-Z)*D,v=(eye.x-X)*D+(eye.z-Z)*C
 const reach=k.eco?231:313
 if(u<first-reach||u>last+reach)return
 const point=axis(u)
 const onRiver=abs(v-point.z)<=reach*1.323&&!(abs(v-point.z)<34&&eye.y<point.y-1.219)
 if(!onRiver&&!window.BrooklynApproach?.visible?.(eye.x,eye.z,reach))return
 let state=states.get(k)
 if(!state)states.set(k,state=makeDrivers(k,make))
 if(onRiver)for(const c of state.cars){
   const {q,s,pace,spin,off,mark}=c
   const m=((mark+time*pace*s)%length+length)%length
   const x=station(m)
   if(abs(x-u)>reach)continue
   const p=axis(x,state.axis),z=p.z+p.f*off
   if((x-u)**2+(z-v)**2>reach*reach)continue
   const dx=s*(C+D*p.m)/p.f,dz=s*(C*p.m-D)/p.f
   const wx=X+C*x+D*z,wz=Z-D*x+C*z,h=p.y+crown(off)+.145
   q.bed.x=q.x=wx;q.bed.z=q.z=wz;q.bed.dx=q.dx=dx;q.bed.dz=q.dz=dz
   q.y=h;q.spin=(spin+time*pace/q.radius)%tau
   state.e.set(atan2(s*p.grade,p.f),-atan2(dx,-dz),-.0127,'YXZ')
   q.matrix.makeRotationFromQuaternion(state.q.setFromEuler(state.e)).setPosition(wx,h,wz)
   draw(q);stats.drawn++
 }
 rampCars(k,state,time,u,v,reach,draw)
}
function roadSigns(k,m,a,b,lod){
 const {rod:R,box:B,group:G}=k
 const boards=[
  [-307.1,1,0,'Brooklyn Br','Civic Center','EXIT  2','1/4 MILE'],
  [14.21,1,1,'Brooklyn Br','Civic Center','EXIT  2',''],
  [583.186,-1,1,'Brooklyn Br','Civic Center','EXIT  2',''],
  [1055.613,-1,0,'Brooklyn Br','Civic Center','EXIT  2','NEXT EXIT'],
  [-311.907,-1,0,'Battery Park','Staten Is Ferry','EXIT  1','1/4 MILE']
 ]
 for(const [x,s,turn,top,lower,number,caption] of boards){
   if(x<a||x>=b)continue
   const q=axis(x),id='board'+x
   if(!m[id]){
      const map=k.tex(512,256,g=>{
         g.fillStyle='#15563e';g.fillRect(0,0,512,256)
         g.lineWidth=5;g.strokeStyle='#e3e9d6';g.strokeRect(6,6,500,244)
         g.fillStyle='#e5efda';g.textAlign='center';g.textBaseline='middle'
         g.font='bold 53px Arial'
         g.fillText(top,turn?209:256,90,turn?368:463)
         g.fillText(lower,turn?209:256,151,turn?368:461)
         g.font='bold 26px Arial';g.fillText(number,256,33,211)
         if(turn){
           g.beginPath()
           for(const [a,b] of [[.724,.741],[.838,.514],[.785,.514],[.908,.361],[.916,.611],[.877,.548],[.753,.803]])g.lineTo(a*512,b*256)
           g.closePath();g.fill()
         }else g.fillText(caption,256,211)
      })
      m[id]=new k.T.MeshStandardMaterial({map,roughness:.63})
   }
   G(q.x,q.y,q.z,-atan2(q.m,1),()=>{
     G(0,0,0,s>0?-pi*.5:pi*.5,()=>{
       const offset=q.w-.34,w=6.511,c=offset-3.645
       R(offset,.571,0,offset,8.194,0,.104,stainless,8)
       for(const y of [5.644,8.079]){
          R(offset+.16,y,.123,c-w*.5-.236,y,.123,.069,stainless)
          R(offset+.16,y,-.303,c-w*.5-.236,y,-.303,.068,stainless)
       }
       for(let i=0;i<=6;i++){
         const x=offset-i*1.176
         B(x,6.866,-.302,.076,2.531,.086,grey)
         B(x-.589,6.862,-.316,.064,2.741,.069,stainless,0,0,i%2?.451:-.451)
       }
       B(c,6.936,.279,w,2.827,.138,grey)
       k.plane(c,6.934,.361,w-.069,2.744,m[id])
       if(!lod)for(let i=0;i<3;i++){
          const x=c+(i-1)*2.115
          B(x,5.46,.667,.065,.064,1.256,shade)
          B(x,5.54,1.229,.513,.258,.294,grey,0,-.871)
       }
     })
   })
 }
}
function routeFurniture(k,m,a,b,lod){
 if(lod||a>=344||b<=-355)return
 const {box:B,rod:R,group:G}=k
 // Small trusses, lamps and suspended service trays beneath each span.
 for(let x=Math.ceil(a/6.728)*6.728;x<b;x+=6.728){
   const p=axis(x)
   G(p.x,p.y,p.z,-atan2(p.m,1),()=>{
      B(0,-.672,0,.128,.18,p.w*2-.386,plum)
      for(const d of [-4.553,4.967]){
         R(0,-.647,d-.33,0,-1.109,d-.33,.012,stainless)
         R(0,-.647,d+.33,0,-1.109,d+.33,.012,stainless)
         B(0,-1.12,d,.111,.043,.776,stainless)
         B(0,-1.269,d,.498,.119,.702,shade)
         B(0,-1.329,d,.402,.035,.59,m.lamp)
      }
   })
 }
 // Each visible edge flange returns into a painted stiffener. Dressed
 // concrete joints divide the parapet into expansion lengths.
 for(let x=Math.ceil(a/3.344)*3.344;x<b;x+=3.344){
   const p=axis(x)
   for(let s of S){
      if(openings.some(([q,u,v])=>q===s&&x>u&&x<v))continue
      const z=p.z+p.f*(p.w-.055)*s
      G(x,p.y,z,-atan2(p.m,1),()=>{
         B(0,-.978,0,.061,.834,.163,plum)
         if(round(x/3.344)%3===0)B(0,.332,s*.071,.024,.739,.015,grey)
      })
   }
 }
}
function build(k,a,b,frames,lod){
 const m=lod===2?null:materials(k),phase=k.phases||((...jobs)=>{for(const fn of jobs)fn()})
 phase(function elevatedRoad(){roadway(k,a,b,lod,m);retaining(k,a,b,lod)},
   function esplanade(){greenway(k,a,b,lod,m)})
 for(let i=0;i<frames.length;i+=3)phase(function bents(){
    for(let j=i;j<min(i+3,frames.length);j++)underpass(k,m,frames[j],lod)
 })
 if(lod<2)phase(function gantries(){roadSigns(k,m,a,b,lod);routeFurniture(k,m,a,b,lod)},function lamps(){
   for(let i=0;i<frames.length;i+=2){
      const p=frames[i].x
      lightStandard(k,m,p,(i/2)%2===0?1:-1,lod)
   }
 })
}
// Four branch curves follow the surveyed Exit 2 ramps. Heights are an
// interpolation between the viaduct and the local landing levels. Crossings
// over the road use continuous spans with no columns in the traffic lanes.
const openings=[[-1,117,171],[1,113,159],[-1,394,454],[1,435,509]]
function shoulder(x,s,w){
 const p=axis(x)
 return [x,p.z+p.f*s*(p.w+.753*w),p.y+crown(p.w)+.026,w]
}
const branches=[
 [shoulder(113,1,.12),shoulder(134,1,1.092),shoulder(159,1,2.16),
  [177,-98.332,9.108,2.175],[207,-95.407,11.388,2.194],[232.3,-95.47,13.762,2.211],
  [250.86,-98.89,15.242,2.212],[265.35,-107.39,16.19,2.232],[277.11,-120.93,16.621,2.254],
  [286.47,-140.73,16.523,2.15],[291.33,-173.21,15.37,2.141],[288.11,-224.414,12.52,2.18],
  [284.68,-278.17,9.721,2.209],[281.76,-323.7,7.139,2.25],[280.62,-341.66,6.539,2.27]],
 [[341.77,-336.76,6.451,2.526],[345.237,-283.132,8.423,2.481],[345.56,-243.96,10.962,2.447],
  [337.96,-223.68,12.499,2.431],[325.67,-203.78,13.962,2.428],[312.8,-186.26,15.141,2.391],
  [303.28,-164.04,16.029,2.34],[300.81,-150.8,16.384,2.34],[301.42,-131.31,16.833,2.347],
  [305.76,-118.17,16.941,2.358],[314.91,-106.63,16.713,2.37],[332.67,-92.72,15.963,2.409],
  [357.75,-81.15,14.004,2.44],[389.9,-77.47,11.536,2.441],[413.89,-73.871,9.721,2.4],
  shoulder(435,1,2.34),shoulder(463,1,1.221),shoulder(509,1,.109)],
 [[288.42,-110.613,1.359,2.047],[282.118,-111.118,1.651,2.077],[277.11,-111.736,2.038,2.114],
  [264.18,-113.913,3.083,2.117],[231.57,-116.88,5.421,2.132],[202.917,-120.035,7.229,2.139],
  shoulder(171,-1,2.23),shoulder(146,-1,1.359),shoulder(117,-1,.112)],
 [shoulder(454,-1,.111),shoulder(423,-1,1.259),shoulder(394,-1,2.456),
  [384.01,-109.72,8.207,2.427],[365.36,-117.75,8.079,2.422],[352.76,-139.76,8.111,2.366],
  [349.11,-157.12,7.893,2.313],[351.06,-167.29,7.632,2.301],[360.83,-210.86,6.451,2.297],
  [362.59,-232.74,5.733,2.282],[362.24,-268.11,4.491,2.279]]
]
const feet=[
 [3,4,5,9,10,11],[2,3,4,7,12,13,14],[4,5],[2,5,7,8]
]
function segment(rows,i,t){
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
 const T=t*t,H=T*(3-2*t),w=t*(1-t)*.5
 const qw=(b0,b1,b2,b3)=>mix(b1,b2,H)+w*((1-t)*(b2-b0)-t*(b3-b1))
 const tangent=(a,b,c,d)=>(6*t*(1-t))*(c-b)+(.5-2*t+1.5*T)*(c-a)+(1.5*T-t)*(d-b)
 const x=qw(a[0],b[0],c[0],d[0]),z=qw(a[1],b[1],c[1],d[1]),y=qw(a[2],b[2],c[2],d[2])
 const dx=tangent(a[0],b[0],c[0],d[0]),dz=tangent(a[1],b[1],c[1],d[1]),len=hypot(dx,dz)
 return {x,z,y,w:mix(b[3],c[3],t),ux:dx/len,uz:dz/len,i:i+t}
}
const ramps=branches.map((points,j)=>{
   const rows=[],columns=[]
   let total=0
   for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1]
      const n=max(3,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/5.81))
      for(let k=0;k<n+(i===points.length-2);k++){
         const p=segment(points,i,k/n),prev=rows.at(-1)
         if(prev)total+=hypot(p.x-prev.x,p.z-prev.z)
         p.s=total
         rows.push(p)
         if(!k&&feet[j].includes(i))columns.push(p)
      }
   }
   return {rows,columns,total}
})
function rampMaterial(k,m){
 if(m.ramp)return
 const paint=m.ramp=m.surface.clone()
 paint.name='Exit 2 · concrete and shoulder stripes'
 paint.color.setHex(0xa5a19a)
 paint.customProgramCacheKey=()=> 'exit2markings'
 paint.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 exitUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     exitUV=uv;
   `)
   s.fragmentShader='varying vec2 exitUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float ax=abs(exitUV.y);
     float aa=min(.05,.6*fwidth(ax));
     float stripe=1.-smoothstep(.031-aa,.035+aa,abs(ax-.786));
     vec3 markColor=exitUV.y<0.?vec3(.841,.547,.104):vec3(.821,.803,.731);
     diffuseColor.rgb*=.738+.22*smoothstep(.0,.21,1.-ax);
     diffuseColor.rgb=mix(diffuseColor.rgb,markColor,stripe);
   `)
 }
}
function rampBody(k,lod,m,j){
 const {rows,columns}=ramps[j],far=lod===2,near=lod===0
 const place=(p,[d,h])=>[p.x-p.uz*(p.w*d),p.y+h,p.z+p.ux*(p.w*d),d]
 const slice=far?rows.filter((row,i)=>i%3===0||i===rows.length-1):rows
 if(!far)rampMaterial(k,m)
 stripMesh(k,slice,[[-1,0],[1,0]],place,far?asphalt:m.ramp)
 stripMesh(k,slice,[[1,-.318],[-1,-.318]],place,shade)
 for(const s of S){
   const out=(p,[h,off])=>{
     const d=(p.w-off)*s
     return [p.x-p.uz*d,p.y+h,p.z+p.ux*d,d]
   }
   const girder=[[.012,0],[-.317,.011],[-.416,.098],[-1.311,.134],[-1.313,.579],[-.349,.579]]
   stripMesh(k,slice,s<0?girder.reverse():girder,out,far?grey:lead)
   const barrier=[[0,.329],[.293,.206],[.74,.172],[.742,.006],[-.016,.004]]
   const inner=s===(j<2?-1:1)
   const rampEnd=j===0||j===3
   const wall=inner?slice.filter(p=>rampEnd?p.i>=2:p.i<=branches[j].length-3):slice
   stripMesh(k,wall,s<0?barrier.reverse():barrier,out,edge)
   if(!far){
      const rim=[[.794,.023],[.851,.024],[.851,.196],[.793,.196]]
      stripMesh(k,wall,s>0?rim.reverse():rim,out,stainless)
   }
   if(near){
     for(let i=0;i<wall.length;i++){
        const p=wall[i],a=out(p,[.78,.1])
        k.box(a[0],a[1],a[2],.06,.16,.117,shade,-atan2(p.uz,p.ux))
        if(i%7||s<0||p.w<2.03)continue
        const d=p.w-.147
        k.group(p.x-p.uz*d,p.y+.721,p.z+p.ux*d,-atan2(p.uz,p.ux),()=>{
          k.rod(0,0,0,0,5.807,0,.057,grey)
          k.rod(0,5.774,0,0,6.419,-1.69,.047,grey)
          k.box(0,6.456,-1.887,.353,.106,.699,shade)
          k.box(0,6.391,-1.887,.272,.047,.652,m.lamp)
        })
     }
   }
 }
 for(const p of columns){
    const y=k.height(...spot(p.x,p.z))-.252,h=p.y-y-1.134
    if(h<.341)continue
    k.group(p.x,y,p.z,-atan2(p.uz,p.ux),()=>{
      k.box(0,h*.5,0,1.011,h,1.146,grey)
      if(far)return
      k.box(0,h-.284,0,1.21,.614,4.16,lead)
      k.box(0,.353,0,1.263,.691,1.305,grey)
      for(const s of S){
         k.box(0,h-.94,s*1.14,1.01,.531,1.777,grey,0,-s*.432)
         if(near)k.box(0,h*.51,.559*s,.568,h*.942,.121,shade)
      }
    })
 }
}
const rampCenter=[313,-189]
function exitSite(){
 const [a,b]=rampCenter,[lon,lat]=CityGeo.inverse(...spot(a,b))
 return {bins:[],label:'Brooklyn Bridge interchange',lon,lat,north:-40.12,
  w:424,depth:349,h:23,absoluteY:true,nearRange:291,midRange:712,
  phased:true,phaseMid:true,phaseFar:true,
  block(x,z,eye){
    if(abs(x)>206||abs(z)>169)return false
    x+=a;z+=b
    for(const r of ramps)for(const p of r.columns){
      const u=x-p.x,v=z-p.z
      if(abs(u)>1.24||abs(v)>1.24||eye>p.y-.392)continue
      if(abs(u*p.ux+v*p.uz)<.721&&abs(v*p.ux-u*p.uz)<.784)return true
    }
    return false
  },
  build(k,q,lod=0){
    const m=lod>1?null:materials(k)
    k.group(X,0,Z,A,()=>{
      for(let j=0;j<ramps.length;j++){
         const branch=function exitRamp(){rampBody(k,lod,m,j)}
         if(k.phases)k.phases(branch);else branch()
      }
    })
  }
 }
}
window.BrooklynApproach?.connect?.(ramps)
const registry=window.Landmarks||={}
registry.fdrInterchange=exitSite()
for(const [name,a,b] of sections)registry[name]=placement(a,b)
registry.fdrSeaport.maskTree=(x,z)=>{
 if(x<577||x>2177||z<0||z>2414)return false
 const u=(x-X)*C-(z-Z)*D
 if(u<first||u>last)return false
 const p=axis(u),v=(x-X)*D+(z-Z)*C
 return abs(v-p.z)<(p.w+.48)*p.f
}
window.SeaportDrive={axis,stats,drawTraffic,local,spot,first,last,sections,supports,ramps,
 get bridgeLimit(){return window.BrooklynApproach?.bridgeLimit||0},
 get bridgeLane(){return window.BrooklynApproach?.bridgeLane},
 get centreLimit(){return window.BrooklynApproach?.centreLimit||0},
 get centreLane(){return window.BrooklynApproach?.centreLane}
}
})()
