// The Mall and Literary Walk. Stations in metres from Bethesda Fountain.
// Sources, fit and artistic approximations in research/mall.md.
// Summer canopy, bench lines and dappled asphalt reference
// https://www.centralparknyc.org/locations/the-mall-literary-walk
;(()=>{
 const {sin,cos,PI,abs,max,min,hypot,round}=Math,TAU=2*PI
 const sides=[-1,1],mid=310,drift=z=>.21+.00138*(z-120)
 const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const absPos=(x,z)=>[x,z-mid]
 const literaryOrigin=466,statueWalls=[],walls=[],rect=(x,z,w,d)=>[[x-w/2,z-d/2-mid],[x+w/2,z-d/2-mid],[x+w/2,z+d/2-mid],[x-w/2,z+d/2-mid]]
 const lawns=[[132.5,163.8],[194.6,225.8]],runs=[[234.6,403.3],[422.3,476.1],[487.8,495.9]]
 const figures=[
   // name, x, station, pedestal footprint, base height, total, facing, pose
   ['WILLIAM SHAKESPEARE',17.46,515.8,2.45,2.45,2.87,5.46,-1.29,'quill'],
   ['CHRISTOPHER COLUMBUS',-17.52,516.1,2.44,2.44,2.44,4.69,1.29,'flag'],
   ['ROBERT BURNS',-8.75,481.7,3.02,3.02,2.43,4.53,PI/2,'scroll'],
   ['SIR WALTER SCOTT',9.34,481.7,3.04,3.05,2.89,5.26,-PI/2,'hound'],
   ['FITZ GREENE HALLECK',9.36,418.6,1.66,1.96,2.2,4.09,-PI/2,'book'],
   ['WOMEN’S RIGHTS PIONEERS',-8.65,416.9,3.556,2.185,1.422,4.267,PI/2,'table']
 ]
 const westX=-54,westZ=181,concertWalls=[]
 // The artist and the stool reference the same surface. Access from the
 // aisle remains clear, including the gap beside the Halleck pedestal.
 const portraitist={x:6.318,z:103.916,seat:.493,yaw:-.798,reach:.62,sheet:1.159,slope:.15}
 walls.push(rect(6.318,413.916,.454,.454),rect(5.871,414.499,.777,.761),
   rect(6.125,415.552,.586,1.196),rect(6.742,414.714,.408,.408))
 // Approximate sites in the 2017 LiDAR and 2024 aerial. The common
 // datum agrees to about a metre, less under mature tree cover.
 const concertWorks=[
   ['LUDWIG VAN BEETHOVEN',-39.68,180.10,2.006,2.006,3.837,5.24,-1.52,'beethoven'],
   ['FRIEDRICH VON SCHILLER',-36.28,143.67,.927,.921,2.244,3.34,1.34,'schiller'],
   ['VICTOR HERBERT',-35.55,179.46,1.415,1.299,2.549,3.53,PI/2,'herbert'],
   ['EAGLES AND PREY',-78.03,233.50,1.829,1.829,1.844,3.81,.17,'fratin'],
   ['CITY EMPLOYEES WAR MEMORIAL',-63.12,133.93,2.286,2.286,1.854,27.432,1.14,'staff'],
   ['S. RANKIN DREW',-79.76,106.55,.74,.574,.169,.381,1.42,'drew']
 ]
 for(let [name,x,z,w,d,h,t,a] of figures.concat(concertWorks)){
   const west=z<300,store=west?concertWalls:statueWalls
   store.push(rect(0,mid,w,d).map(([u,v])=>[x+u*cos(a)+v*sin(a)-(west?westX:0),
     z-u*sin(a)+v*cos(a)-(west?westZ:literaryOrigin)]))
 }
 // The stage is entered from the rear. Two curved flights meet the
 // performer door and climb to the Wisteria Pergola on the east bank.
 const stageX=32.68,stageZ=179.36,opening=5.281,spring=5.409
 const ringIn=7.826,ringOut=10.306,service=.698,topRun=46.51
 const risers=[.112,.168,.224,.28,.793,.849,.905,.961]
 const front=stageX-.547,portalTop=2.277
 const clamp=q=>max(0,min(1,q))
 function ease(a,b,value){
   const t=clamp((value-a)/(b-a))
   return t*t*(3-2*t)
 }
 const crossings=[[117.62,122.1],[166.2,192.3],[227.61,231.2],[407.24,412.2]]
 const arcPoint=(s,r,a)=>absPos(stageX+r*sin(a),stageZ+s*r*cos(a))
 for(const s of sides){
   for(const [r,R,gap] of [[opening-.062,ringIn,service],[ringOut,ringOut+.341,1.662]]){
     const count=16
     function point(v,t){return arcPoint(s,v,t*Math.acos(gap/v))}
     for(let j=0;j<count;j++){
       const a=j/count,b=(j+1)/count
       walls.push([point(r,a),point(R,a),point(R,b),point(r,b)])
     }
   }
   walls.push(rect(stageX+.282,stageZ+s*6.421,1.969,2.331))
   walls.push(rect((stageX+10.18+topRun)/2,stageZ+s*1.819,topRun-stageX-10.14,.351))
 }
 // Radius samples of the planting island at the south fork. Follow the
 // surveyed asymmetry and inset the iron edging 90 mm from the asphalt.
 const bedX=.78,bedZ=517.84
 const bedRadii=[14.30,14.16,13.56,12.74,12.02,11.42,10.98,10.68,10.74,10.94,11.2,11.58,12,12.54,13.42,14.04,
    14.34,14.26,13.82,13,12.04,11.46,11.1,10.88,10.82,10.94,11.22,11.64,12.22,12.98,13.74,14.18]
 function flowerR(a){
    const q=((a/TAU+4)%1)*32,i=Math.floor(q)
    return bedRadii[i]+(bedRadii[(i+1)%32]-bedRadii[i])*(q-i)-.09
 }
 function flowerPt(a,inset=0){
    const r=flowerR(a)-inset
    return [bedX+r*sin(a),bedZ+r*cos(a)]
 }
 function flowerSoil(x,z,d){
    if(d===undefined)d=flowerR(Math.atan2(x-bedX,z-bedZ))-hypot(x-bedX,z-bedZ)
    return base(x,z)+.029+ease(.036,3.76,d)*(.249+.097*sin(.79*x+.3*z)+.082*cos(x*.35-.53*z))
 }
 statueWalls.push(Array.from({length:48},(_,i)=>{
    const [x,z]=flowerPt(i*TAU/48)
    return [x,z-literaryOrigin]
 }))

 // Bay centres from the north and south octagonal belvederes. Widen
 // two gaps at the measured tree next to the western frame and at the
 // top of the Bandshell steps.
 const trellis=[140.28,143.65,146.99,150.36,153.715,157.088,160.463,163.84,
   167.22,170.596,173.968,177.323,181.379,185.768,188.58,191.84,195.226,198.61,201.898,204.027]
 const centre=49.801
 function flare(z){
   const end=min(abs(z-146.99),abs(z-198.61))
   return max(0,2.972-.865*max(0,end-1.423))
 }
 const seat=(j,s)=>j>=4&&j<=15&&j!==11&&!(j===15&&s>0)
 for(let s of sides){
   for(let j=0;j<trellis.length;j++){
     const z=trellis[j],p=trellis[j+1]
     walls.push(rect(centre+2.676*s,z,.292,.291))
     if(flare(z)>.8)walls.push(rect(centre+(2.676+flare(z))*s,z,.294,.294))
     if(seat(j,s))walls.push(rect(centre+2.214*s,(z+p)*.5,.597,min(2.343,p-z-.646)))
   }
 }
 const elms=[],R=rand(897324)
 for(let s of sides){
   for(let j=0;j<2;j++){
     // Individual bays are skipped at the east-west crossings, bandshell,
     // monuments and bed. Vary age, angle and offset within each planting.
     const stations=[138.2,154.2,201,217,241,255,269,283,298,313,329,344,359,374,389,401,429,444,460,474,495.4]
     for(let i=0;i<stations.length;i++){
       if(i===19&&!j)continue
       const z=stations[i]+(R()-.5)*3.4+(j?.77:0)
       const side=z<230?(j?24.83:10.25):(j?21.04:10.23)
       const x=drift(z)+s*(side+R()*1.93-.95)
       const size=(R()<.088?.48:.91)+R()*.26
       elms.push({x,z,size,yaw:R()*TAU,form:(R()*3)|0,tint:R()})
       walls.push(rect(x,z,size*.73,size*.73))
     }
   }
   for(let [a,b] of runs)walls.push(rect(drift((a+b)/2)+s*6.02,(a+b)/2,.76,b-a))
   for(let [a,b] of lawns){
     for(let q of [5.96,14.64,20.96,29.39])walls.push(rect(.34+s*q,(a+b)/2,.66,b-a))
     for(let q of [10.3,25.19])for(let z of [a,b])walls.push(rect(.34+s*q,z,8.58,.66))
   }
 }
 for(let [x,z,size] of [[-4.16,511.42,.84],[4.33,517.83,.72],[-2.97,523.74,.64]]){
   elms.push({x,z,size,yaw:R()*TAU,form:(R()*3)|0,tint:R()})
 }
 // Four pairs of unoccupied circular tree beds lie between the head of
 // the steps and the Concert Ground. The 2017 returns show shorter
 // crowns on the southern pair and two taller trees on the upper bank.
 for(const [x,z,size] of [[-10.45,88.83,.748],[9.67,85.64,.81],
    [-24.81,113.23,.987],[-10.13,113.05,.597],[11.18,113.29,.699],[25.29,113.425,.977],
    [-24.295,125.01,.856],[-10.13,125.305,.543],[10.945,125.52,.511],[25.195,125.39,.554]]){
   elms.push({x,z,size,yaw:R()*TAU,form:(R()*3)|0,tint:R()})
   walls.push(rect(x,z,size*.73,size*.73))
 }
 let natural=()=>0,fromWorld=()=>[0,0],court=0,stageLevel=0,pergolaLevel=0
 function init(k,b){
   const c=cos(b.ry),s=sin(b.ry),height=k.height
   natural=(x,z)=>height?.(b.x+c*x+s*(z-mid),b.z-s*x+c*(z-mid))||0
   fromWorld=(X,Z)=>[c*(X-b.x)-s*(Z-b.z),mid+s*(X-b.x)+c*(Z-b.z)]
   court=natural(stageX,189.54)+.113
   stageLevel=court+1.227
   pergolaLevel=stageLevel+.772
 }
 function base(x,z){
   const raw=natural(x,z)
   if(x< -6.21||x>57.82||z<132.5||z>206.1)return raw
   // Ease from the low survey grid to two local landings. Preserve the
   // city grid at the outer edge, including the gate to the ballfields.
   const west=ease(-6.21,31.273,x)*ease(36.63,32.59,x)*ease(146.37,168.51,z)*ease(197.6,191.1,z)
   // The bank can spread out where it clears the curved stairs. Using
   // the width at the top landing all the way to the northern approach
   // left a 3.6 m rise in 3.62 m across otherwise open grass.
   const toe=42.81-9.925*ease(9.721,18.2,stageZ-z)
   const east=ease(toe,46.43,x)*ease(57.82,52.44,x)*ease(132.5,145.33,z)*ease(206.1,181.42,z)
   const deck=pergolaLevel-.047-.079*max(177.27-z,0)-3.581*ease(158.2,132.3,z)
   const stageBank=raw+max(0,court-.043-raw)*west
   return stageBank+max(0,deck-stageBank)*east
 }
 function groundDelta(X,Z){
   const [x,z]=fromWorld(X,Z)
   if(x< -6.21||x>57.82||z<132.5||z>206.1)return 0
   return base(x,z)-natural(x,z)
 }
 function curvedLevel(a){
    let n=0
    for(let at of risers)if(a>=at)n++
    return court+(stageLevel-court)*n/risers.length
 }
 const bridgeX=stageX+10.261,finalStep=(topRun-bridgeX)/6
 const lastLevel=x=>stageLevel+(pergolaLevel-stageLevel)*clamp(Math.floor((x-bridgeX)/finalStep)/5)
 function venue(x,z){
   const d=x-stageX,a=abs(z-stageZ),r=hypot(d,a)
   if(d>=front-stageX&&a<opening+.06&&(r<opening+.142||a<service&&d<ringIn+.1))return stageLevel
   if(d>=0&&r>=ringIn-.06&&r<ringOut+.228)return curvedLevel(Math.atan2(d,a))
   if(x>=bridgeX&&x<topRun&&a<1.722)return lastLevel(x)
   if(x>=-6.54+drift(z)&&x<=57.82&&z>=132.5&&z<=206.1)return base(x,z)+.045
   return null
 }
 function walk(x,v){
   const z=v+mid
   if(z<107.51||z>501.2||abs(x)>58)return null
   if(x>=-6.54+drift(z)&&z>=132.5&&z<=206.1)return venue(x,z)
   const offset=abs(x-drift(z))
   if(z>=131.26&&z<=226.97&&offset>=5.18&&offset<=30.06)return base(x,z)+.045
   if(offset<=6.54||offset<=29&&crossings.some(([a,d])=>z>=a&&z<=d))return base(x,z)+.033
   return null
 }
 // Continue work under the current landmark frame. The atlas, path and
 // templates must be deterministic even when the camera changes LOD
 // halfway through a build. Retain the RNG and canvas on the generator
 // stack. Only publish complete surfaces so cancellation is harmless.
 function stage(k,iterator,publish){
   function mallSlice(){
     const until=performance.now()+1.22
     do{
       const part=iterator.next()
       if(part.done){publish?.(part.value);return}
       // Chrome can otherwise hold all commands until drawImage or upload.
       // This one-pixel read commits just this batch on a CPU canvas.
       if(part.value)part.value.getImageData(0,0,1,1)
     }while(!k.phases||performance.now()<until)
     k.phases(mallSlice)
   }
   mallSlice()
 }
 // A single atlas serves the inner foliage, bark, drooping outer boughs
 // and long-range silhouettes. All texels are painted locally.
 function* forest(k){
   const {T}=k,n=k.eco?512:1024,s=n/1024,N=n/2
   // A readback on a partially painted canopy can wait for a pending
   // GPU frame. Generate the atlas in small rows of ordinary CPU memory.
   const data=new Uint8ClampedArray(n*n*4)
   const noise=new Float32Array(64*64)
   // Fill strips of unboxed doubles in the original scan order. The
   // noise grid remains float32, but the interpolation needs the full
   // intermediate precision to keep the exact original texel colours.
   let seed=17722
   for(let i=0;i<noise.length;i++){
      seed=Math.imul(1664525,seed)+1013904223|0
      noise[i]=(seed>>>0)/4294967296
   }
   const row=()=>new Float64Array(N)
   const broad=row(),fine=row(),wind=row(),furrow=row(),crack=row(),lichen=row()
   function channel(out,y,frequency,source=null,shift=0){
      const iy=Math.floor(y),b=y-iy,m=(iy&63)*64,o=((iy+1)&63)*64
      for(let i=0;i<N;i++){
         const x=frequency*(source?source[i]:i/s)+shift,ix=Math.floor(x)
         const a=x-ix,u=ix&63,v=(ix+1)&63
         out[i]=(noise[m+u]*(1-a)+noise[m+v]*a)*(1-b)+(noise[o+u]*(1-a)+noise[o+v]*a)*b
      }
   }
   // Long furrows split into smaller interlocking ridges. Patches of
   // olive lichen stay in the crevices, away from the exposed ridges.
   function barkRows(first){
      let value=seed
      for(let y=first;y<first+8;y++){
         const v=y/s
         channel(broad,v*.00391,.019)
         channel(fine,v*.0081,.044)
         channel(wind,v*.026,.183)
         for(let x=0;x<N;x++)wind[x]=x/s+(broad[x]-.5)*21+(fine[x]-.5)*9+wind[x]*2.1
         channel(furrow,v*.011,.091,wind)
         channel(crack,v*.0233,.218,wind)
         channel(lichen,v*.026+23,.019,null,50)
         for(let x=0;x<N;x++){
            const narrow=Math.abs(.49-furrow[x]),line=Math.abs(crack[x]-.47)
            value=Math.imul(1664525,value)+1013904223|0
            const a=(value>>>0)/4294967296
            value=Math.imul(1664525,value)+1013904223|0
            const b=(value>>>0)/4294967296
            const lit=58+22*broad[x]+12*fine[x]+37*crack[x]+(a+b-1)*30-30*Math.max(0,1-narrow*9)
              -19*Math.max(0,1-line*15)+14*Math.max(0,1-Math.abs(narrow-.096)*13)-8*(1-lichen[x])
            const moss=Math.max(0,Math.min(1,(lichen[x]-.637)*6))*Math.max(0,Math.min(1,(.54-fine[x])*5))
            const p=(y*n+x)*4
            data[p]=lit-7*moss;data[p+1]=lit*.842+13*moss;data[p+2]=lit*.706+4*moss;data[p+3]=255
         }
      }
      seed=value
   }
   for(let y=0;y<N;y+=8){yield;barkRows(y)}
   const r=rand(seed)
   let x0=0,x1=n,y0=0,y1=n
   function clip(x,y,w){
      x0=(x+4)*s;x1=(x+w-4)*s;y0=(y+4)*s;y1=(y+w-4)*s
   }
   // Rasterize narrow lanceolate leaves by their local long axis. The
   // broadest point is just below centre, with a slightly brighter rib.
   function leaf(x,y,a,L,W,R,G,B,branch=false){
      const u=sin(a),v=-cos(a),len=L*s,w=W*s,steps=Math.ceil(len*1.06)
      const X=x*s,Y=y*s
      const crease=branch?0:sin(x*1.082+y*.87+.927*a)
      const tilt=branch?1:.819+.147*crease
      for(let i=0;i<=steps;i++){
          const t=i/steps,q=branch?1-.24*t:4*t*(1-t)*(1.243-.547*t)
          const half=max(0,round(w*q*tilt)),light=branch?.918+.062*t:.713+.481*t
          const U=X+u*len*t,V=Y+v*len*t
          for(let j=-half;j<=half;j++){
             const x=round(U-v*j),y=round(V+u*j)
             if(x<x0||x>=x1||y<y0||y>=y1)continue
             const p=(x+n*y)*4,f=light*(j===0&&!branch?1.174:j<0?1-.14*crease:1+.14*crease)
             data[p]=R*f;data[p+1]=G*f;data[p+2]=B*f;data[p+3]=255
          }
      }
   }
   const twig=(x,y,X,Y,w,l=1)=>leaf(x,y,Math.atan2(X-x,y-Y),hypot(X-x,Y-y),w,103*l,83*l,48*l,true)
   for(let i=0;i<4;i++){
     const X0=512+i%2*256,Y0=(i>>1)*256
     clip(X0,Y0,256)
     let x=X0+128,y=Y0+252
     function spray(j){
       const X=x+r()*17-8.5,Y=y-19-r()*4
       twig(x,y,X,Y,1.93-j*.184);x=X;y=Y
       for(let side of sides){
         const a=x+side*(44+r()*47)*(.397+.663*sin(.451*(j+.54))),b=y-18-r()*11
         twig(x,y,a,b,.884)
         for(let m=0;m<9;m++){
           const q=(m+.52)/9,u=x+(a-x)*q,v=y+(b-y)*q
           const bend=(m%2?1.81:.19)+r()*.62
           const A=u+side*(21+8*sin(8*q))*sin(bend),B=v-min(24,.67*max(8,v-Y0-10))*cos(bend)
           twig(u,v,A,B,.416)
           for(let f=0;f<6;f++){
             const t=.174*f+.113
             for(let dir of sides){
                const shade=.54+.537*r()+.149*q+.092*j/8+.068*sin(j*1.43+m*.424)
                leaf(u+(A-u)*t,v+(B-v)*t,bend*side+dir*(.379+r()*1.37),4.742+r()*4.804,
                   1.061+r()*.966,shade*(75+r()*48),shade*137,shade*56)
             }
           }
         }
       }
     }
     for(let j=0;j<8;j++){yield;spray(j)}
   }
   for(let i=0;i<2;i++){
      clip(i*512,512,512)
      const x=i*512+255,y=512+245
      // Irregular lobes share a branch axis instead of a round edge.
      // Smaller terminal groups leave openings for sun flecks.
      function crown(j){
        const a=j*2.399+.257*r(),L=(.39+.594*r())*(175+39*sin(5*a)+27*cos(9*a))
        const g=(i?1.046:.801),X=x+L*sin(a),Y=y-L*g*cos(a)
        const intensity=.661+.158*sin(a*2.72)+r()*.31
        twig(x,y,X,Y,1.281,.624)
        for(let t=0;t<11;t++){
           const p=.22+.0796*t,u=x+(X-x)*p,v=y+(Y-y)*p
           const b=a+(.869*r()+.421)*(t%2?1:-1),l=22+r()*38
           const A=u+sin(b)*l,B=v-cos(b)*l*g
           twig(u,v,A,B,.71,.812)
           const lobe=.897+r()*.243
           for(let q=0;q<7;q++){
              const m=(q+.52)/7,U=u+(A-u)*m,V=v+(B-v)*m
              const theta=b+(q%2?-1:1)*(.39+r()*.923)
              for(let d=0;d<2;d++){
                 const f=intensity*lobe*(.674+.424*r()+.14*p+.137*m)
                 const t=theta+.943*(d-.5),len=5.681+r()*6.335
                 leaf(U,V,t,len,1.327+r()*1.373,f*(84+r()*42),f*144,f*62)
              }
           }
        }
      }
      for(let j=0;j<37;j++){yield;crown(j)}
   }
   const map=new T.DataTexture(new Uint8Array(data.buffer),n,n)
   map.flipY=true;map.generateMipmaps=true;map.magFilter=T.LinearFilter
   map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
   const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.296,vertexColors:true,alphaToCoverage:!k.eco})
   const mix=k.world?.canopy?.airGrove?.mix,bark=k.world?.motion?.t?.bark
   const season=window.CityCrownLayout?.season
   // Carry a gust across both sides of the allée. Keep the cached
   // shadow at the tree's rest pose so the dapple does not jump when
   // the sun map is refreshed after walking to another tile.
   function breeze(s){
     if(!season||k.eco)return
     s.uniforms.elmTime=k.time||{value:0}
     s.uniforms.elmWind=k.wind||{value:1}
     s.vertexShader=season.wind+'uniform float elmTime,elmWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       #ifdef USE_INSTANCING
         mat3 stemAxes=mat3(modelMatrix)*mat3(instanceMatrix);
         vec2 baseElm=(modelMatrix*instanceMatrix[3]).xz;
         vec2 air=vec2(.914,.406);
         vec2 axisElm=vec2(dot(stemAxes[0].xz,air),dot(stemAxes[2].xz,air));
         float gust=forestGust(baseElm,elmTime);
         float crownLoad=smoothstep(4.5,22.,position.y);
         float billow=sin(1.86*elmTime-dot(baseElm,vec2(.464,.205))+.576*position.x+.317*position.z);
         float flex=crownLoad*(.228*gust+.051*billow);
         if(uv.x>.5||uv.y<.5)flex+=.032*billow*smoothstep(3.1,8.,position.y);
         transformed.xz+=axisElm*(flex*clamp(elmWind,0.,2.35));
       #endif
     `)
   }
   if(season&&!k.eco){
     const depth=new T.MeshDepthMaterial({map,side:T.DoubleSide,alphaTest:.394,depthPacking:T.RGBADepthPacking})
     depth.customProgramCacheKey=()=> 'elm-depth2'
     k.shared.mallElmDepth=depth
   }
   m.onBeforeCompile=shader=>{
     const header='varying vec3 branchPos;varying float groveBlend;varying vec4 airTint;varying vec2 barkST;\n'
     breeze(shader)
     shader.uniforms.elmAutumn=k.autumn||{value:0}
     shader.uniforms.elmSpring=k.spring||{value:0}
     shader.uniforms.elmWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
     shader.uniforms.elmSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
     // Use the same CC0 furrowed bark scan, tangent relief and texture
     // object as the rest of the Manhattan tree layer. Keep the drawn
     // atlas for isolated district builds and short branches at distance.
     if(bark){
       shader.uniforms.barkScan={value:bark.map}
       shader.uniforms.hasScan=bark.ready
     }
     shader.vertexShader=header+'attribute vec2 elmGrain;\n'+(mix||'')+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       branchPos=position;
       barkST=elmGrain+vec2(.034*sin(elmGrain.y*1.73),.046*cos(elmGrain.x*6.283185));
       #ifdef USE_INSTANCING
         barkST+=fract(instanceMatrix[3].xz*vec2(.437,.235));
       #endif
       groveBlend=0.;airTint=vec4(1.,1.,1.,0.);
       #ifdef USE_INSTANCING
       ${mix?`
         vec3 foot=(modelMatrix*instanceMatrix[3]).xyz;
         groveBlend=groveMix(foot);
         // Neighbouring trees share the slow weathering tint. The upper
         // side of each fork catches more light than its sheltered side.
         // Keep this strictly above the eye-level view through the Mall.
         float high=smoothstep(8.,38.,cameraPosition.y-foot.y);
         if(high>0.){
           float warm=sin(dot(foot.xz,vec2(.038,.014)))+.64*cos(dot(foot.xz,vec2(.019,-.093)));
           float flush=fract(dot(foot.xz,vec2(.217,.147)))-.5;
           // At altitude more of the visible crown faces the sky.
           // Bring the exposed leaders up to the tone of the profile
           // before the canopy takes over. Leave the underside in shade.
           vec3 key=vec3(.876,.947,1.161)+warm*vec3(.131,.067,-.081)+flush*vec3(.38,.104,-.26);
           float shelter=mix(.566,1.083,smoothstep(6.,22.,position.y));
           float grade=sin(dot(position.xz,vec2(.883,.613))-.75*position.y+foot.x);
           airTint=vec4(mix(vec3(1.),key*(shelter+.127*grade),high),high);
         }
       `:''}
       #endif
     `)
     if(mix)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
       'if(groveBlend>.9999)transformed=vec3(0.);\n#include <project_vertex>')
     shader.fragmentShader=header+(season?.pigment||'')+'uniform float elmAutumn,elmSpring;uniform vec4 elmWeather;uniform vec3 elmSky;\n'+
       (bark?'uniform bool hasScan;uniform sampler2D barkScan;\n':'')+shader.fragmentShader
     shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
       // Reject thin edge-on slices of compound leaf sprays.
       vec3 face=cross(dFdx(vViewPosition),dFdy(vViewPosition));
       float side=abs(dot(normalize(face),normalize(vViewPosition)));
       if(vMapUv.x>.5||vMapUv.y<.5){
         diffuseColor.a*=smoothstep(.083,.193+.104*(1.-diffuseColor.a),side);
         // First turn down the high-contrast underside of each fan, then
         // let the elevated crown replace it. Preserve alpha used by the
         // leaf shader so the fading fringe never blooms white.
         if(groveBlend>.001){
           float gain=smoothstep(.12,.91,groveBlend);
           float edge=.179*min(1.,length(branchPos.xz)*.096)+.087*(1.-side);
           diffuseColor.rgb*=mix(vec3(1.),vec3(.616,.692,.755),gain);
           if(groveBlend>.48&&groveBlend+edge*.57>1.-.39*(1.-diffuseColor.a))discard;
         }
       }
       #include <alphatest_fragment>
     `).replace('#include <opaque_fragment>',`
       float veil=1.;
       if(vMapUv.x>.5||vMapUv.y<.5)veil=.315+.685*smoothstep(.259,.609,diffuseColor.a);
       #include <opaque_fragment>
       gl_FragColor.a=veil;
     `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       float foliage=max(step(.5,vMapUv.x),step(vMapUv.y,.5));
       if(foliage>.5){
           diffuseColor.rgb*=airTint.rgb/max(.41,sampledDiffuseColor.a);
          // The spring elm tunnel seen from the bench row contains
          // translucent, warm terminal leaves above cool interior shade.
          float sunPatch=sin(dot(branchPos,vec3(.813,1.191,.464)))+
             .58*cos(dot(branchPos,vec3(-1.473,.446,.863)));
          float rimLight=smoothstep(7.21,17.42,branchPos.y);
          vec3 tip=mix(vec3(.758,.894,1.079),vec3(1.109,1.046,.912),rimLight);
          tip+=vec3(.164,.138,-.046)*sunPatch;
          diffuseColor.rgb*=mix(tip,vec3(1.),airTint.a);
          if(airTint.a>.001){
            // Local upper-crown occlusion at low flight. Mirror a
            // portion of the existing elm atlas across each fork so
            // ridges and crevices stay fixed as the camera revolves.
            vec2 p=.361*branchPos.xz+branchPos.y*vec2(.174,.246);
            vec2 q=abs(fract(p*.5)*2.-1.);
            vec4 layer=texture2D(map,vec2(.608,.106)+.286*q);
            float cover=clamp((layer.g+.084)*2.68,0.,1.);
            float light=.716+.513*cover;
            diffuseColor.rgb*=mix(1.,light,airTint.a);
          }
          float underside=1.-smoothstep(6.,16.,branchPos.y);
          ${season?`
          // Mature American elms turn golden along the Mall. Keep
          // sheltered sprays chartreuse as the exposed leaders brighten.
          if(max(elmAutumn,elmSpring)>.001){
            float phase=(vColor.g-.91)*.674+.183*sunPatch;
            float light=rimLight*.683-.336+.144*sunPatch;
            diffuseColor.rgb=forestColour(diffuseColor.rgb,3.,elmAutumn,phase,light);
            if(elmSpring>.001)diffuseColor.rgb=mix(diffuseColor.rgb,
              forestSpring(diffuseColor.rgb,3.,0.,phase,light,vec4(-1.)),elmSpring);
          }`:''}
          diffuseColor.rgb*=1.-.109*elmWeather.x;
          vec3 glow=vec3(.163,.197,.161)*(.681+.319*underside);
          glow+=vec3(.079,.093,.103)*(.764+.237*sunPatch)*(1.-airTint.a);
          totalEmissiveRadiance+=diffuseColor.rgb*glow*elmSky;
       }else{
          // Stretch the lower draw of bark over four metres. Old
          // sections used a full sheet per knot, so furrows turned
          // into scales at precisely the player's eye level.
          float u=vMapUv.x*2.;
          vec2 p=vec2(2.93*u,branchPos.y*.275);
          vec2 trunk=vec2(.009,.508)+.483*abs(2.*fract(.5*p)-1.);
          vec2 grit=vec2(.007,.506)+.487*abs(2.*fract(p*vec2(1.713,2.051)) -1.);
          vec3 ridge=texture2D(map,trunk).rgb;
          float dust=texture2D(map,grit).g;
          float closeTrunk=1.-smoothstep(2.76,5.127,branchPos.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,ridge*vColor*vec3(1.02,1.04,1.07),closeTrunk);
          float root=1.-smoothstep(.04,2.93,branchPos.y);
          float cool=(1.-smoothstep(.035,.146,ridge.r))*root;
          diffuseColor.rgb*=vec3(.861,.903,.927)+.816*ridge.r+1.701*dust;
          diffuseColor.rgb*=mix(vec3(1.),vec3(.732,1.04,.51),cool);
          ${bark?`
            vec2 dx=dFdx(barkST),dy=dFdy(barkST);
            vec3 dp=-dFdx(vViewPosition),dq=-dFdy(vViewPosition);
            if(hasScan&&vViewPosition.z<${k.eco?'17.':'32.'}){
              float plane=0.;
              ${bark.shader}
            }`:''}
          float sheltered=.364+.636*smoothstep(.062,.727,branchPos.y);
          float scar=smoothstep(.079,.193,dust+.234*ridge.b+.032*cos(4.167*branchPos.y+9.91*u));
          float lichen=scar*(1.-smoothstep(.27,2.75,branchPos.y))*.206;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.116,.119,.057),lichen);
          diffuseColor.rgb*=vec3(1.064,.965,.927);
          diffuseColor.rgb*=mix(vec3(.571,.814,.414),vec3(1.061,1.174,.92),sheltered);
          diffuseColor.rgb*=1.-.189*elmWeather.x;
          totalEmissiveRadiance+=vec3(.086,.103,.061)*diffuseColor.rgb*elmSky;
       }
     `).replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
       float leaf=max(step(.5,vMapUv.x),step(vMapUv.y,.5));
       float glow=saturate(-dot(geometryViewDir,directLight.direction));
       float thin=saturate(-dot(geometryNormal,directLight.direction));
       float edge=1.-abs(dot(geometryViewDir,geometryNormal));
       vec3 transmit=vec3(1.129,1.034,.361)*(.159*thin+.119*edge*edge);
       vec3 wrap=vec3(dotNL*.756+.121)+vec3(.681,.601,.102)*glow*glow+transmit*(1.-airTint.a);
       vec3 irradiance=directLight.color*mix(vec3(dotNL),wrap,leaf);
       if(elmWeather.x>.001){
         float glint=saturate(2.*dotNL*dot(geometryNormal,geometryViewDir)-dot(geometryViewDir,directLight.direction));
         glint*=glint;glint*=glint;glint*=glint;
         reflectedLight.directDiffuse+=directLight.color*(.036*elmWeather.x*glint*glint*dotNL*leaf);
       }
     `))
   }
   m.customProgramCacheKey=()=> 'elm-light-v13'+(mix?'-air':'')+(bark?'-grain':'')+(k.eco?'-eco':'')
   return m
 }
 function* elmGeometry(T,form,lod){
   const r=rand(65009+form*19334),V=(x,y,z)=>new T.Vector3(x,y,z)
   const polar=(p,a,d,h)=>V(p.x+sin(a)*d,p.y+h,p.z+cos(a)*d)
   const P=[],U=[],C=[],N=[],I=[],A=[],up=V(0,1,0)
   // The lower bole bends toward the opening. Carry every attachment
   // through the same deformation, returning to the original envelope
   // above the fork. This also applies to the eco trees.
   const lean=1.972*form+1.612
   function vertex(p,n,x,y,light,s=0,rise=0){
     const offset=ease(.34,4.332,p.y)*(1-ease(5.354,10.872,p.y))
     const reach=(.607+.284*cos(1.597*form))*offset
     const side=.156*offset*sin(1.032*p.y+form+.41*p.z)
     P.push(p.x+reach*cos(lean)-side*sin(lean),p.y,p.z+reach*sin(lean)+side*cos(lean))
     N.push(n.x,n.y,n.z);U.push(x/1024,1-y/1024)
     A.push(s,rise)
     C.push(light,light,light)
   }
   function bar(points,width,sides){
     const big=width[0]>=(lod?.15:.089)&&points.length>2,main=width[0]>.525
     const wraps=main?3:width[0]>.265?2:1
     if(big&&!lod){
       // Interpolate a cubic through the branch attachment points.
       // Closely spaced turns get the same smooth tangent as long forks.
       const curve=[],radii=[]
       for(let i=0;i<points.length-1;i++){
         const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(i+2,points.length-1)]
         const len=b.distanceTo(c),sections=width[0]<.19?(len>1.76?2:1):len>2.6?3:len>.91?2:1
         const s=c.clone().sub(a).normalize().multiplyScalar(.962*len)
         const t=d.clone().sub(b).normalize().multiplyScalar(.962*len)
         for(let j=0;j<sections;j++){
           const u=j/sections,r=u*u*(3-2*u)
           const v=b.clone().lerp(c,r).addScaledVector(s,u*(1-u)*(1-u)).addScaledVector(t,-u*u*(1-u))
           curve.push(v);radii.push((width[i]+(width[i+1]-width[i])*u)*(1+.033*sin(PI*u)))
         }
       }
       points=curve.concat(points.at(-1));width=radii.concat(width.at(-1))
     }else if(big){
       // A broad elm fork rolls out of the trunk before spreading
       // sideways. Extra sections on the larger bends break the long
       // straight joins while retaining the branch attachment points.
       const path=[],radii=[]
       for(let j=0;j<points.length;j++){
          const a=points[j-1],b=points[j]
          if(j>0&&a.distanceToSquared(b)>3.41){
            const q=points[j-2]||a,t=points[j+1]||b
            const p=a.clone().add(b).multiplyScalar(.5625).addScaledVector(q,-.0625).addScaledVector(t,-.0625)
            const twist=.137*sin(j*4.97+form*1.24+b.z+.53*b.x)
            p.x+=twist*(.45+width[j-1]);p.z-=cos(17.4*a.x)*twist
            path.push(p);radii.push(width[j-1]*.546+width[j]*.46)
          }
          path.push(b);radii.push(width[j])
       }
       points=path;width=radii
     }
     let t,along=.32*sin(2.31*points[0].x+points[0].y)
     for(let i=0;i<points.length;i++){
       if(i)along+=points[i-1].distanceTo(points[i])
       const p=points[i],dir=points[min(i+1,points.length-1)].clone().sub(points[max(0,i-1)]).normalize()
       if(!t)t=abs(dir.x)<.8?V(1,0,0):V(0,0,1)
       t.addScaledVector(dir,-dir.dot(t)).normalize()
       const other=V().crossVectors(dir,t)
       // The final centimetre of a high twig sits inside the foliage.
       // Taper the wood to the actual bud, using the saved triangles
       // to give the larger, more visible leaf sprays a rolling edge.
       if(i===points.length-1&&width[i]<.012){
         const tip=P.length/3
         vertex(p,other,244,243,1.09,.5,along*1.068)
         for(let j=0;j<sides;j++)I.push(tip-sides-1+j,tip-sides+j,tip)
         continue
       }
       for(let j=0;j<=sides;j++){
         const a=j/sides*TAU
         const n=t.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a))
         const flute=main?1-ease(.23,1.78,p.y):0
         const seam=main?.074*sin(3*a+.31*along)+.132*flute*cos(5*a+form)+
            .045*sin(7*a-.78*along):sin(4*a+.3*i)*.092
         const q=p.clone().addScaledVector(n,width[i]*(1+seam))
         const k=P.length/3
         if(main){
           n.addScaledVector(up,.22*flute)
           n.addScaledVector(t,.137*seam+.071*sin(5*a+.47*i)).normalize()
         }
         const shade=main?.702+.413*ease(-.048,1.83,p.y):i===0?.79:i===1?.974:1.09
         const b=shade+.14*sin(5*a)+.72*seam
         vertex(q,n,12+487*j/sides,10+(i%2)*486,b,wraps*j/sides,along*1.068)
         if(i&&j)I.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
       }
     }
   }
   // Each pair is a position in a botanical cell. The two outlines
   // leave the open corners of the painted atlas outside the triangles.
   const outer=[[.132,.096],[.49,.002],[.872,.081],[1,.513],
     [.907,.899],[.522,1],[.121,.943],[0,.526]]
   const upper=[[.03,.163],[.432,0],[.944,.094],[.994,.821],[.53,1],[.047,.907]]
   const pendants=[[.5,0],[.008,.031],[0,.617],[.092,1],
     [.939,.992],[1,.552],[.986,.023]]
   function panel(p,a,len,w,angle,mode,light,tilt){
     if(lod===0){
        const q=.901+.125*sin(a*11+p.x*.27)
        len*=mode?.997:q*.928
        w*=mode?.986:q*.936
     }
     const dir=V(sin(a)*cos(angle),sin(angle),cos(a)*cos(angle))
     const axis=V(cos(a),0,-sin(a)).applyAxisAngle(dir,tilt)
     const center=V(p.x,(p.y-13)*1.1,p.z).normalize()
     const q=P.length/3,ix=mode===0?(r()*4|0):0
     if(mode&&lod<2){
       // Shape the whole lobe around the wood at the centre of the
       // rosette. Arched shoulders and staggered, slack edges read
       // from underneath as well as on the climb over the treetops.
       const bank=sin(3.617*a+.271*p.x+.431*p.z+tilt)
       const twist=cos(2.78*p.z-1.724*p.x+tilt+.63*p.y)
       const cross=V().crossVectors(axis,dir).normalize()
       const flip=bank<-.283?-1:1
       const sign=cross.y+.4*cross.dot(center)<0?-1:1
       const rim=lod?upper:outer
       function lobe(u,v){
         const d=u-.498,e=v-.522,s=d*d+e*e
         const axial=d*(.987+.189*bank*e+.154*twist*d)-.061*e*bank
         const tip=e*(.979-.226*bank*d-.116*twist*e)+.09*d*twist
         const droop=.123*s+.077*bank*d+.071*twist*e
         const curl=sign*(-s*(.436+.132*twist)+d*e*(.294*bank+.139))
         const pt=p.clone().addScaledVector(axis,w*axial).addScaledVector(dir,len*tip)
           .addScaledVector(cross,w*curl)
         pt.y-=len*droop
         const n=center.clone().addScaledVector(up,.413+.163*twist)
           .addScaledVector(axis,d*.97).addScaledVector(dir,e*.98)
           .addScaledVector(cross,sign*(.326-.633*s)).normalize()
         const gain=.887+.237*e+.212*bank*d+.112*twist*e-.116*s
         vertex(pt,n,(mode-1)*512+255+flip*500*d,757-500*e,light*gain)
       }
       lobe(.498,.522)
       for(let i=0;i<rim.length;i++){
         lobe(...rim[i])
         I.push(q+1+i,q+1+(i+1)%rim.length,q)
       }
       return
     }
     if((!lod||form===3&&lod===1)&&!mode){
        // Fold both wings about the exact twig endpoint. The varying
        // bank and sag keep adjacent pendant clusters from ending in
        // the same flat plane when seen from underneath.
        const cross=V().crossVectors(axis,dir).normalize()
        const turn=sin(p.x*1.786+p.z*1.38+2.19*a)
        const lift=.093+.062*turn
        function wing(u,v,curl,du){
           const flank=turn*(u-.5)
           const pt=p.clone().addScaledVector(axis,(u-.5+du)*w*(.741+.127*v-.13*flank)).addScaledVector(dir,v*len*(1.+.239*flank))
           pt.addScaledVector(cross,(curl+.182*flank*v)*w)
           pt.y-=v*v*len*(.131+.16*flank)
           const n=center.clone().addScaledVector(up,.387).addScaledVector(axis,u*.924-.462).addScaledVector(dir,v*.937-.317)
             .addScaledVector(cross,.736*curl).normalize()
          vertex(pt,n,516+(ix%2)*256+248*u,252+(ix>>1)*256-248*v,
              light*(.514+.607*v+curl*.398+.163*flank))
        }
        if(!lod&&(angle<0||p.y<11.12)){
          // Short, drooping forks are seen nearly face-on from the
          // middle of the path. Hold the petiole on the branch, turn
          // the lateral leaflets and let each wing dip independently.
          const roll=cos(1.81*p.x-2.314*p.z+tilt)
          wing(.5,.476,.046-.058*turn,-.037*turn)
          for(let i=0;i<pendants.length;i++){
            const [u,v]=pendants[i],s=u-.5
            const curl=v*(.067+.126*roll)+s*(.137*turn-.116)
              -s*s*(.458+.29*turn)+s*v*(.287*roll+.241)
            wing(u,v,curl,.066*roll*v*(.307-v))
            I.push(q+1+i,q+1+(i+1)%pendants.length,q)
          }
          return
        }
        wing(.5,0,0,0)
        wing(0,.062,-.076-.067*turn,0)
        wing(0,1,lift-.147,-.062*turn)
        wing(1,1,lift+.096,-.064*turn)
        wing(1,.057,.073+.056*turn,0)
        I.push(q,q+1,q+2,q,q+2,q+3,q,q+3,q+4)
        return
     }
      const bank=mode?sin(3.617*a+.271*p.x+.431*p.z+tilt):0
      for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const wing=bank*(u-.5)
        const pt=p.clone().addScaledVector(axis,(u-.5)*w*(mode?.973+.166*wing:.74+.18*v))
          .addScaledVector(dir,(v-(mode?.48:0))*len*(1.-.248*wing))
        pt.y+=len*(.253*v-.098)*wing
       const norm=center.clone().addScaledVector(up,.56).addScaledVector(axis,u*.84-.42).addScaledVector(dir,v*.78-.29).normalize()
       const X=mode?(mode-1)*512+5+502*u:516+(ix%2)*256+248*u
       const Y=mode?1018-500*v:252+(ix>>1)*256-248*v
        vertex(pt,norm,X,Y,light*(mode?.56+.47*v+.143*wing:.46+.68*v))
     }
     I.push(q,q+1,q+2,q,q+2,q+3)
   }
   const p0=V(0,-.38,0),p=V(r()*.75-.375,3.04+r()*1.83,r()*.43-.23)
   if(lod>=2){
     const ctr=V(0,15.6,0)
     for(let j=0;j<3;j++)panel(ctr,j*PI/3,15.7,22.24,1.52,1,1.03,0)
     panel(V(0,18,0),1.3,20.9,21.6,.14,2,1.07,.23)
   }else if(lod===1){
     const fork=V(.4,11.2,.2),leader=V(-.22,16.83,.31)
     if(form===3)bar([p0,V(.12,.4,0),p,fork],[.82,.58,.44,.17],7)
     else bar([p0,p,fork],[.54,.44,.17],4)
     // Continue the central leader to its high side forks. In this
     // tier the rolling lobes used to end well above the visible wood.
     bar([fork,V(.71,14.03,-.252),leader],[.148,.093,.063],4)
     for(let j=0;j<5;j++){
       const a=j*TAU/5,rise=8.7+r()*3.3,q=polar(p,a,2.95,rise*.62),t=polar(p,a,6.84+r(),rise)
       bar([p,q,t],[.31,.19,.044],3)
       if(form===3){
         for(let f=0;f<3;f++){
           const dir=a+1.62*(f-1)
           const tip=polar(t,dir,2.61,r()*2-1.2)
           const bend=polar(t,dir-.139,.864,.196+(tip.y-t.y)*.46)
           bar([t,bend,tip],[.048,.029,.008],3)
           panel(tip,dir,6.87,7.45,.25+.48*f,2,.91,r()*PI)
           panel(tip,dir+PI*.41,3.71,3.73,-.48,0,1.08,r()*PI)
           panel(tip,dir-PI*.61,3.21,3.83,.81,0,1.16,r()*PI)
         }
         panel(t,a,7.21,7.57,1.53,2,1.01,.2)
       }else for(let f=0;f<3;f++)panel(t,a+f,8.91,9.78,.45+.55*f,2,.97,f*.95)
     }
     if(form===3){
       for(let j=0;j<7;j++){
         const p=V(3.3*cos(j*2.4),17.92+r()*1.54,3.3*sin(j*2.4))
         bar([leader,p],[.049,.017],3)
         panel(p,j*2.3,6.83,7.64,r()*PI,2,1.09,r()*PI)
         panel(p,j*2.2,3.62,3.26,1.47,0,1.17,r()*PI)
       }
     }else for(let j=0;j<4;j++){
       const tip=V(.71*sin(2.51*j),18+.27*sin(3.7*j),.71*cos(2.51*j))
       bar([leader,tip],[.046,.014],3)
       panel(tip,j*1.38,11,15,.42*j,2,1.15,j*.75)
     }
   }else{
     bar([p0,V(.03,.24,0),V(.07,1.1,-.07),p.clone().multiplyScalar(.73),p,polar(p,0,.076,.45)],
         [.881,.709,.526,.483,.52,.086],15)
     for(let j=0;j<5;j++){
       const a=j*TAU/5
       const turn=.32*sin(3.64*j+form),extent=.988+.22*cos(j*1.61+3*form)
       bar([polar(p0,a,.315,1.351),polar(p0,a,.483,.841),polar(p0,a+turn*.22,.658,.617),
           polar(p0,a+turn*.61,.839,.494),polar(p0,a+turn,extent+.211,.297)],[.106,.211,.227,.127,.051],5)
     }
     const spurs=[]
     // Three ascending leaders each fan out into a forked scaffold.
     // Loose terminal branches turn down past the outer edge of the crown.
     for(let j=0;j<3;j++){
       const a=j*TAU/3+r()*.55
       const q=polar(p,a,.48+r()*.36,.82)
       const stem=polar(q,a+.23,.87+r()*1.52,1.62+r()*1.73)
       const head=polar(stem,a-.32,2.73,1.92+r()*1.2)
       const elbow=polar(stem,a-.59,1.43,.95)
       bar([p.clone().multiplyScalar(.813),q,stem,elbow,head],[.423,.335,.244,.195,.154],7)
       // Small secondaries under the main arch. Defer leaf allocation
       // to keep the seeded placement of its original scaffold.
       const flip=(j+form)%2?1:-1
       const axis=a+flip*(1.213+.36*sin(2.24*j+form))
       const start=(j+form)%3===0?elbow:stem
       const knot=polar(start,axis,.771+.193*cos(j+form),.34+.486*sin(form-j))
       const tip=polar(knot,axis+.46*flip,.683,.319+.418*cos(j*1.6))
       spurs.push([start,knot,tip,axis,flip])
       for(let f=0;f<3;f++){
         yield
         // Attach the rising leader to the actual elbow. Interpolating
         // from stem to head cuts the corner and can leave a visible gap.
         const start=f===0?stem:f===1?head:elbow
         const b=a+(f===0?-.71:f===1?.54:1.47)+r()*.57-.283
         const l=f===2?2.16+r():4.15+r()*1.7
         const H=f===2?16.7+r()*3:11.24+r()*3.36
         const bend=polar(start,b-.51,l*.34,(H-start.y)*.66)
         const top=polar(bend,b+.27,l*.64,(H-start.y)*.39)
         bar([start,bend,top],[.151,.111,.058],4)
         for(let g=0;g<3;g++){
           const a=b+(g-1)*1.2+.62*r()-.31
           const u=g===1?bend:top,upward=f===2||g===0
           const reach=1.84+r()*1.4
           const crest=polar(u,a-.15,reach*.57,1.12+r())
           const tip=polar(crest,a+.19,reach*.51,upward?.3+r()*1.32:-1.04-r()*1.86)
           bar([u,crest,tip],[.049,.027,.009],3)
           // Layers of small outer leaves around an interior in shade.
           panel(crest,a,4.9,5.77,.81,2,.95,r()*PI)
           panel(tip,a,2.82,3.22,upward?.34:-1.02,0,1.04,r()*PI)
           panel(tip,a+1.19,2.39,2.91,-1.42+r()*.9,0,.92,r()*PI)
           panel(tip,a-.84,2.55,3.18,.32+r()*.79,0,1.14,r()*PI)
           panel(crest,a+1.37,2.91,3.27,r()*.82,0,1.18,r()*PI)
           if(!upward&&g===2){
             // Pendulous sprays on both sides of the long walk. The
             // coarse tree form deliberately leaves these off at distance.
             const q=polar(tip,a-.14,1.214,-.53)
             const t=polar(q,a+.41,.721,-1.028)
             bar([tip,q,t],[.032,.022,.008],3)
             panel(t,a,2.879,2.68,-1.219,0,1.094,.328)
             panel(q,a+1.22,3.172,3.153,-.762,0,.923,.693)
           }
         }
         panel(top,b,6.7,7.3,1.33,2,.81,.33)
         panel(top,b-1.9,5.67,5.37,.3,1,.89,.18)
       }
     }
     for(let [start,knot,tip,a,flip] of spurs){
       bar([start,knot,tip],[.091,.054,.014],4)
       const bud=polar(knot,a-flip*.857,.547,.628)
       bar([knot,bud],[.038,.009],3)
       panel(bud,a-.513*flip,1.592,1.566,.61,0,.974,a)
       panel(tip,a-.29*flip,1.806,1.741,-.28,0,1.083,-a)
       panel(tip,a+.767*flip,1.471,1.24,.739,0,.859,1.346)
       // Interior sprays emerge off the long stem, not the bare trunk.
       // Their short forks show through the gaps underneath the crown.
       const a0=a+flip*.958
       const fork=polar(start,a0,.461,.238)
       const side=polar(fork,a0-flip*.312,.803,.521)
       const end=polar(side,a0+flip*.381,.876,.294)
       bar([start,fork,side,end],[.052,.039,.026,.007],3)
       panel(side,a0+.547,.948,.836,.426,0,.856,-a)
       panel(end,a0-.143,1.327,1.263,.216,0,.913,a)
       panel(end,a0-.749*flip,1.103,1.071,-.433,0,.836,.798)
     }
   }
   const g=new T.BufferGeometry()
   for(let [a,t,d] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(a,new T.Float32BufferAttribute(t,d))
   g.setAttribute('elmGrain',new T.Float32BufferAttribute(A,2))
   g.setIndex(I);g.computeBoundingSphere()
   return g
 }
 function* trees(k,b,lod){
   const {T}=k,atlas=k.shared.mallElm||=(yield* forest(k))
   const level=lod===0&&k.eco?1:lod
   const xyz=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),mtx=new T.Matrix4(),up=new T.Vector3(0,1,0)
   const split=level===0
   const crowns=[],c=cos(b.ry),s=sin(b.ry)
   for(let i=0;i<(split?4:3);i++){
     yield
     const rows=elms.filter(t=>(split&&(abs(t.x)>15||t.z<108)?3:t.form)===i)
     const g=yield* elmGeometry(T,i,i===3?1:level)
     const m=new T.InstancedMesh(g,atlas,rows.length)
     m.name='The Mall · Ulmus americana'
     m.receiveShadow=lod<2;m.castShadow=lod===0&&!k.eco
     if(m.castShadow&&k.shared.mallElmDepth)m.customDepthMaterial=k.shared.mallElmDepth
     m.matrixAutoUpdate=false
     for(let j=0;j<rows.length;j++){
       const {x,z,yaw,size,tint}=rows[j]
       const rise=z<108?window.Landmarks.bethesda?.groundDelta?.(b.x+c*x+s*(z-mid),b.z-s*x+c*(z-mid))||0:0
       xyz.set(x,base(x,z)+rise-.158,z-mid)
       rot.setFromAxisAngle(up,yaw)
       const canopy=abs(x)<15?1.181:1.027
       scale.set(size*canopy,size*((abs(x)<15?1.064:.993)+.164*tint),size*(.93+.22*(1-tint))*canopy)
       m.setMatrixAt(j,mtx.compose(xyz,rot,scale))
       if(k.world?.canopy?.airGrove){
         // Preserve the trunk location and orientation in every tier.
         // Scale the projected scaffold from the inner and outer rows'
         // actual crown widths rather than a second random realization.
         const X=b.x+c*x+s*(z-mid),Z=b.z-s*x+c*(z-mid)
         const top=abs(x)<15?[24.9,24.4,23.6][rows[j].form]:22.9
         const width=24.14*Math.sqrt(scale.x*scale.z)
         crowns.push([X,xyz.y,Z,top*scale.y,width,yaw+b.ry,.789+.221*tint])
       }
       const color=new T.Color(.752+.472*tint,.912+.146*tint,1.162-.39*tint)
       m.setColorAt(j,color)
     }
     m.matrix.makeRotationY(b.ry).setPosition(b.x,0,b.z)
     m.computeBoundingSphere()
      if(split)k.world?.motion?.t?.elmFall?.(m)
     g.addEventListener('dispose',()=>m.dispose())
     k.parent.add(m)
   }
   if(crowns.length)k.world.canopy.airGrove(crowns,{name:'The Mall',shadow:!!lod||!!k.eco})
 }
 // Wisteria has odd-pinnate leaves. Draw paired leaflets on curved
 // stems and reserve one cell for lingering clusters of lilac flowers.
 function* wisteria(k){
   // Rasterize the six sprays in ordinary CPU memory. A readback on
   // each of the old gradient-painted branches could stall on a full
   // pending scene render as the pergola streamed in from the south.
   const {T}=k,r=rand(430391),n=k.eco?192:256,cols=3,S=n/256,width=n*cols
   const data=new Uint8ClampedArray(width*n*2*4)
   let U=0,V=0
   // Each short stroke has its own direction, taper and pair of planes.
   // kind 0 is a leaflet, 1 a stem, 2 a flower petal.
   function stroke(x,y,a,L,W,R,G,B,kind){
     const dx=-sin(a),dy=cos(a),steps=Math.ceil(L*S*1.19)
     const X=n*.5+x*S,Y=3+y*S
     for(let j=0;j<=steps;j++){
       const t=j/steps,q=t*(1-t)*4
       const half=W*S*(kind===1?1-.152*t:kind===2?Math.sqrt(q):q*(1.19-.42*t))
       const col=X+dx*t*L*S,row=Y+dy*t*L*S,m=Math.ceil(half)
       for(let i=-m;i<=m;i++){
         const u=round(col+i*dy),v=round(row-i*dx)
         if(u<3||v<2||u>=n-3||v>=n-3)continue
         const id=4*(U+u+(V+v)*width)
         const coverage=min(1,half+.73-abs(i))
         if(coverage<.05||coverage<.79&&data[id+3]>171)continue
         const v0=kind===1?.934:kind===2?1.196-.433*t:
            (.867+.21*t)*(i<0?.817:i>0?1.064:1.27)
         data[id]=R*v0;data[id+1]=G*v0;data[id+2]=B*v0;data[id+3]=coverage*255
       }
     }
   }
   function leaf(x,y,t,l,h,s,v){
     const w=l*(.198+.116*r()),light=2.36*v,depth=min(v,100-v)*s*.023
     stroke(x,y,t,l,w,light+depth*(3-h/30),light+depth,light-depth*.873,0)
   }
   for(let i=0;i<6;i++){
     const flowers=i===2,clump=i>2,tint=i===4?1.18:i===0?.94:1
     U=(i%cols)*n;V=i<3?0:n
     const count=clump?14:8
     for(let j=0;j<count;j++){
       yield
       const q=(j/(count-1)-.5)*2,a=q*(clump?1.48:.92)+.22*r()
       const L=(clump?166:197)*(1-.346*abs(q))*(.926+.32*r())
       const m=6+Math.floor(3*r()),x=q*(clump?17:12),p=(j%3-1)*.62
       const u=t=>x+sin(a)*L*t+.111*L*t*sin(p+3.07*t)
       const v=t=>4+.845*L*t*cos(a*.817)+t*t*31
       let X=x,Y=0
       const curtain=flowers&&j>1&&j<count-2
       for(let b=1;b<=m;b++){
         const t=b/m,h=u(t),k=v(t),alpha=-a*.718+p*t*.33
         stroke(X,Y,Math.atan2(X-h,k-Y),hypot(h-X,k-Y),2.14-1.431*t,61+61*t,72+59*t,23+33*t,1)
         X=h;Y=k
         if(curtain&&b>2)continue
         for(let d of sides){
           const l=(clump?27:31)*(1-.387*t)*(.773+r()*.452)
           leaf(h,k,alpha+(1.21-t*.55)*d,l,72+r()*29,39+r()*26,(18+22*t+14*r())*tint)
         }
         if(b===m)leaf(h,k,alpha,19,78+r()*21,44,46*tint)
       }
       if(!curtain)continue
       for(let b=0;b<31;b++){
          const t=b/31,g=.318+.682*t,y=v(g),x=u(g)+(r()-.5)*(32-16*t)
          const D=7.13-3.123*t+2.73*r()
          const angle=r()-.5
           for(let d of [-1,1]){
              const a=angle-.387*d
              stroke(x+.368*d*D,y-.58*D,a,1.342*D,.538*D,
                d<0?106:155,d<0?84:135,d<0?151:202,2)
           }
           stroke(x,y-.5*D,angle,D*1.012,.439*D,194,171,223,2)
           stroke(x,y+.29*D,angle,D*.625,.141*D,241,230,224,1)
        }
      }
      yield
    }
    const map=new T.DataTexture(new Uint8Array(data.buffer),width,2*n)
    map.flipY=true;map.generateMipmaps=true;map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const foliage=new T.MeshStandardMaterial({map,roughness:.84,alphaTest:.333,side:T.DoubleSide,vertexColors:true})
   foliage.name='Concert Ground · wisteria'
   foliage.customProgramCacheKey=()=>'MallWisteria-pinnate'
   foliage.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*vec3(.078,.103,.048);
       #include <opaque_fragment>
      `)
   }
   return foliage
 }
 function* sharedPaint(k,key,make){
   if(!k.shared[key]){
     const jobKey=key+'Job',job=k.shared[jobKey]||=make()
     while(!k.shared[key]){
       const step=job.next()
       if(step.done){k.shared[key]=step.value;k.shared[jobKey]=null}
       else yield step.value
     }
   }
   return k.shared[key]
 }
 // Paint the dense paving sheets into CPU rows. Canvas readbacks of
 // partially drawn sheets can block the renderer behind a pending
 // shadow pass, particularly when several landmarks stream together.
 function pavingNoise(field,u,v,m,rows=m){
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
    const x=i&m,X=(i+1)&m,y=(j&rows)*128,Y=((j+1)&rows)*128
    return (field[x+y]*(1-a)+field[X+y]*a)*(1-b)+(field[x+Y]*(1-a)+field[X+Y]*a)*b
 }
 const unitTone=x=>x<=0?0:x>=1?1:x
 const pavingStone=(field,i,j)=>field[(i*37+j*113+781)&16383]
 // The noise planes only depend on the absolute pixel position. Keep
 // the same IEEE double intermediates when reusing a single row of each
 // plane. This avoids boxed numbers in a generator's long hot loop.
 function pavingLine(field,out,n,scale,v){
    const m=scale-1,y=v*scale,j=Math.floor(y),b=y-j
    const t=(j&m)*128,T=((j+1)&m)*128
    for(let x=0;x<n;x++){
       const u=(x+.5)/n*scale,i=Math.floor(u),a=u-i
       const h=i&m,H=(i+1)&m
       out[x]=(field[h+t]*(1-a)+field[H+t]*a)*(1-b)+(field[h+T]*(1-a)+field[H+T]*a)*b
    }
 }
 // Signed state avoids heap allocation while preserving every bit of
 // the original unsigned random stream, including the salt and grain.
 function pavingGrain(seed,n,rand,specks){
    for(let x=0;x<n;x++){
       seed=(Math.imul(seed,1664525)+1013904223)|0
       const R=(seed>>>0)/4294967296
       rand[x]=R
       seed=(Math.imul(seed,1664525)+1013904223)|0
       const a=seed>>>0
       seed=(Math.imul(seed,1664525)+1013904223)|0
       const salt=R<.032?-45:R>.977?51:0
       specks[x]=((a+(seed>>>0))/4294967296-1)*34+salt
    }
    return seed
 }
 function paintRolledPath(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4,u=(x+.5)/n
       const a=A[x],c=C[x],f=F[x],grain=G[x]
       let red,g,b
       const joint=pavingNoise(field,u*4+.32*c+.081*f,v*4+.43*a,3)
       const crack=unitTone((.012-abs(joint))/.012)*unitTone(6*(a-.09))
       const sand=unitTone((c+.57*f-.15)*4)
       red=105+21*a+17*c+13*f+grain*.739-crack*22
       g=red-2+3*sand;b=red-6+6*c
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintEdging(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4,u=(x+.5)/n
       const a=A[x],c=C[x],f=F[x],grain=G[x]
       let red,g,b
       const u1=u*2,v1=v*3,i=u1|0,j=v1|0
       const dx=(.5-abs(u1-i-.5))*n/2,dy=(.5-abs(v1-j-.5))*n/3
       const d=min(dx,dy)+.4*f
       red=118+22*pavingStone(field,i,j)+11*a+18*c+grain*.73
       red-=44*unitTone(1.91-1.43*d)
       if(v1-j<.18)red+=19*unitTone(1.1-abs(d-1.83))
       g=red-2;b=red-8
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintHexagonalPavers(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4,u=(x+.5)/n
       const a=A[x],c=C[x],f=F[x],R=Urand[x],grain=G[x]
       let red,g,b
       // Compare the two neighboring columns, allowing a half
       // paver offset in odd columns. A narrow rolled edge and
       // grains of dark pointing break up the repeating joints.
       const U=u*10,V=v*9
       let cell=4,ix=0,iy=0
       const floor=U|0
       for(let i=floor;i<=floor+1;i++){
          const v0=V-.5*(i&1),j=round(v0),dy=abs(v0-j)
          const d=max(2*dy,1.5*abs(U-i)+dy)
          if(d<cell){cell=d;ix=i%10;iy=(j+9)%9}
       }
       const edge=(1-cell)*n/19+.49*f+.358*(R-.5)
       const rough=pavingStone(field,ix,iy)
       red=127+26*rough+8*a+11*c+grain*.773
       red-=76*unitTone(1.447-1.173*edge)
       red+=21*unitTone(1.-abs(edge-1.62))
       g=red-4+3*c;b=red-9+2*rough
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintLimestone(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4
       const a=A[x],c=C[x],f=F[x],grain=G[x]
       let red,g,b
       // Cast limestone, with a little oxidized iron in the pores.
       const ore=unitTone(5*(f-.331))*unitTone(5*(a-.14))
       red=206+26*a+15*c+13*f+.753*grain-23*ore
       g=red-7-7*ore;b=red-17-12*ore
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintAshlar(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4,u=(x+.5)/n
       const a=A[x],c=C[x],f=F[x],R=Urand[x],grain=G[x]
       let red,g,b
       const y0=v*10,j=y0|0,x0=u*5+.5*(j&1),i=x0|0
       const dx=(.5-abs(x0-i-.5))*n/5,dy=(.5-abs(y0-j-.5))*n/10
       const bevel=min(dx,dy)+.571*f+.266*(R-.5)
       const joint=unitTone(1.729-1.717*bevel)
       const block=pavingStone(field,i%5,j)
       red=198+22*block+11*a+10*c+9*f+.71*grain
       red+=24*unitTone(1.-abs(bevel-1.32))
       red-=99*joint+17*unitTone(2.17-(y0-j)*n*.1)
       g=red-7+1.8*block;b=red-18+3*block
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintRedOak(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4,u=(x+.5)/n
       const a=A[x],c=C[x],f=F[x],grain=G[x]
       let red,g,b
       // Creosote-stained red oak. Bend the fibres around old knots
       // and stretch the weathering along the axis of the beam.
       const w=u+.018*a+.0033*c,q=w*128
       const ray=pavingNoise(field,q,v*8,127,7),long=pavingNoise(field,w*64,v*4,63,3)
       const dx=u*3-Math.floor(u*3)-.46,dy=v*3-Math.floor(v*3)-.37
       const d2=dx*dx+.077*dy*dy,bulge=unitTone(1.-d2*124)
       const wave=sin(q*TAU+.533*f+4.1*bulge*bulge)
       const cut=unitTone(4*(.19-d2*22))*(.61+.346*sin(2900*d2))
       const dark=unitTone(2.131*(.27-long))
       red=134+28*a+18*c+44*ray+32*long+grain*.61+wave*(12+14*long)-43*cut
       g=red-15+6*dark;b=red-37+13*dark
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 function paintGravel(field,px,n,y,v,A,C,F,Urand,G){
    for(let x=0;x<n;x++){
       const p=(y*n+x)*4
       const a=A[x],c=C[x],f=F[x],grain=G[x]
       let red,g,b
       const pea=unitTone(1.96*(f+.437*c-.064))
       const dust=unitTone((a+.207*c+.042)*2.23)
       red=131+24*a+24*c+grain*.847+22*pea
       g=red-13+5*dust;b=red-28-7*pea+11*dust
       px[p]=red;px[p+1]=g;px[p+2]=b;px[p+3]=255
    }
 }
 const pavingShades=[paintRolledPath,paintEdging,paintHexagonalPavers,paintLimestone,paintAshlar,paintRedOak,paintGravel]
 function* pavingSheet(k,mode,n,size){
    const {T}=k,px=new Uint8ClampedArray(n*n*4)
    const field=new Float32Array(128*128)
    let seed=4068+mode*229
    for(let i=0;i<field.length;i++){
       seed=(Math.imul(seed,1664525)+1013904223)|0
       field[i]=(seed>>>0)/4294967296-.5
    }
    const A=new Float64Array(n),C=new Float64Array(n),F=new Float64Array(n)
    const U=new Float64Array(n),G=new Float64Array(n)
    for(let y=0;y<n;y++){
       if(y%6===0)yield
       const v=(y+.5)/n
       pavingLine(field,A,n,8,v)
       pavingLine(field,C,n,32,v)
       pavingLine(field,F,n,128,v)
       seed=pavingGrain(seed,n,U,G)
       pavingShades[mode](field,px,n,y,v,A,C,F,U,G)
    }
    const map=new T.DataTexture(new Uint8Array(px.buffer),n,n)
    map.generateMipmaps=true;map.flipY=true;map.anisotropy=4
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/size,1/size)
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
    map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshStandardMaterial({map,roughness:.86})
    mat.userData.noShadow=true
    return mat
 }
 function* hardscape(k,venue=false){
   const {T}=k
   if(!venue){
     const path=yield* pavingSheet(k,0,512,5.68)
     // Local station coordinates keep drainage and worn tracks attached to
     // the path when the terrain is retessellated for the active grade.
     path.customProgramCacheKey=()=>'MallAggregate5'
     path.onBeforeCompile=s=>{
       s.uniforms.elmAutumn=k.autumn||{value:0}
       s.fragmentShader=`
         uniform float elmAutumn;
         // A fine windrow of pointed elm leaves, anchored to the asphalt.
         // Offset the separate layers under the benches. The small fold,
         // central vein and narrow cast shadow resolve within a few steps.
         vec3 windrow(vec3 paving,vec2 p,float chance,float px){
           vec2 id=floor(p);
           vec3 grain=fract(id.x*vec3(.2713,.1381,.1887)+id.y*vec3(.1321,.3153,.2531));
           grain*=grain.yzx+vec3(17.42,13.73,19.26);
           vec3 seed=fract(grain.xyz+grain.zxy*grain.yzx);
           float presence=smoothstep(seed.z-.076,seed.z+.076,chance);
           if(presence<.001)return paving;
           vec3 hue=fract(grain.yzx*vec3(2.57,4.61,5.39)+grain.zxy);
           vec2 q=(fract(p)-.5+.451*(seed.xy-.5))*.331;
           vec2 axis=normalize(hue.xy-vec2(.438,.471));
           float halfLength=.044+.041*hue.z;
           float u=dot(q,axis)/halfLength;
           float v=dot(q,vec2(-axis.y,axis.x))-.007*(1.-u*u);
           float rib=abs(v);
           float w=halfLength*(.448-.119*u)*(1.-u*u);
           w+=.0021*(.42-abs(fract(5.4*u)-.5));
           float edge=w-rib,aa=.00084+px*.527;
           float contact=smoothstep(-aa-.006,aa+.003,edge+.002*v);
           float blade=smoothstep(-aa,aa,edge);
           float fold=.796+.216*smoothstep(-aa,aa,v)+.139*u;
           fold+=.209*(1.-smoothstep(.0006,.0021+aa,rib))*min(1.,.0021/aa);
           vec3 dead=mix(vec3(.122,.046,.009),vec3(.483,.252,.022),seed.y);
           dead.g+=.057*hue.x;
           dead=mix(vec3(.588,.619,1.146)*dead+vec3(.019,.026,.008),dead,smoothstep(.16,.68,elmAutumn));
           return mix(paving,mix(paving*(1.-.54*contact),dead*fold,blade),presence);
         }
       `+s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 walk=vMapUv*5.68;
         float mc=walk.x-(.21+.00138*(walk.y-120.));
         float d=abs(mc);
         float edge=smoothstep(4.36,5.85,d)*(1.-smoothstep(6.01,6.76,d));
         float local=texture2D(map,vec2(vMapUv.y,-vMapUv.x)*.139).r;
         float grain=texture2D(map,vMapUv*2.634).r;
         float trail=1.-smoothstep(.3,2.3,abs(d-1.92));
         float treeRow=smoothstep(230.,249.,walk.y)*(1.-smoothstep(467.,499.,walk.y));
         float canopy=texture2D(map,vMapUv*.294).r;
         float shade=smoothstep(.125,.239,.51*local+.49*canopy);
         // The rolled strips meet down the centre and either side.
         // Wobble and wear vary at both aggregate and paving scales.
         float openWalk=smoothstep(232.,251.,walk.y)*(1.-smoothstep(492.,501.,walk.y));
         float wiggle=.147*(local-.152)+.037*(grain-.153)+.009*sin(.596*walk.y);
         float longitudinal=abs(mc+wiggle);
         float sideSeam=abs(d-3.241+1.683*wiggle);
         float width=max(fwidth(mc),.001);
         float band=1.-smoothstep(0.,.114+.17*canopy,longitudinal);
         float joint=(1.-smoothstep(.003,.012+width,longitudinal))*min(1.,.034/width);
         float spall=smoothstep(.099,.242,grain);
         float scar=(1.-smoothstep(.0,.139,sideSeam))*(1.-.516*spall);
         float dip=step(mc,0.)*(1.-smoothstep(.16,1.25,d));
         float lifted=1.-smoothstep(.0,.102,abs(mc-.079+wiggle));
         diffuseColor.rgb*=1.+.86*(local-.162)+.683*(grain-.156)+.074*trail-.486*edge;
         float tide=smoothstep(.127,.204,canopy+wiggle+.37*(local-.157))*treeRow;
         diffuseColor.rgb*=mix(vec3(.946,.931,.906),vec3(1.091,1.06,1.036),tide);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.861,.877,.831)+.156*shade,treeRow);
         diffuseColor.rgb*=1.-openWalk*(.027*dip+.156*scar+(.121+.14*spall)*band+(.119+.172*spall)*joint-.053*lifted);
         diffuseColor.rgb+=vec3(.009,.004,.0007)*edge;
         // Cast-iron service covers sit in the paving, including the rim
         // and two lift holes. There is no floating coplanar decal.
         vec4 nearBy=abs(vec4(walk.y)-vec4(255.7,368.52,417.32,487.13));
         float along=min(min(nearBy.x,nearBy.y),min(nearBy.z,nearBy.w));
         float rad=length(vec2(mc,along));
         float aa=.0009+width*.673;
         float iron=1.-smoothstep(.334-aa,.334+aa,rad);
         diffuseColor.rgb*=.77+.23*smoothstep(.324,.439,rad+.086*(grain-.158));
         if(iron>.002){
           vec2 tang=vec2(mc+along,mc-along);
           vec2 grooves=abs(fract(tang*22.7)-.5);
           float grid=(1.-smoothstep(.13,.24,min(grooves.x,grooves.y)))*(1.-smoothstep(.012,.067,width));
           float rim=abs(rad-.304);
           float outer=1.-smoothstep(.01,.021+aa,rim);
           float trench=1.-smoothstep(.0,.006+aa,abs(rad-.276));
           float holes=1.-smoothstep(.009,.014+aa,length(vec2(d-.223,along)));
           float steel=.062+.077*grid+.187*(grain-.162)+.043*outer-.104*trench-.146*holes;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.849,.918,.974)*max(.013,steel),iron);
         }
         float stall=length(max(abs(walk-vec2(6.178,414.908))-vec2(.18,.947),0.));
         diffuseColor.rgb*=.71+.29*smoothstep(0.,.646,stall);
         // In summer the broom misses a few papery samaras along the
         // stone edge. The centre remains clear until the autumn fall.
         float px=max(length(dFdx(walk)),length(dFdy(walk)));
         if(treeRow>.001&&d>1.54||elmAutumn>.001){
           float season=mix(.023+.222*smoothstep(3.57,5.19,d),1.,smoothstep(.128,.974,elmAutumn))*treeRow;
           float bank=smoothstep(2.768,5.421,d);
           float load=season*(.061+.291*bank+.484*edge)*(.386+1.201*shade+.283*canopy);
           float resolve=1.-smoothstep(.009,.051,px);
           vec3 soil=diffuseColor.rgb;
           if(resolve>.001&&load>.001){
             vec2 p=mat2(.872,.4895,-.4895,.872)*walk/.331;
             vec3 drift=windrow(soil,p,load,px);
             if(bank>.1)drift=windrow(drift,mat2(.421,.907,-.907,.421)*p+2.143,load*.489*bank,px);
             diffuseColor.rgb=mix(soil,drift,resolve);
           }
           // Match the distant average without a field of flickering dots.
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.209,.118,.019),.059*load*(1.-resolve));
         }
       `).replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         roughnessFactor=mix(roughnessFactor,.557,iron);
       `)
     }
     const edging=yield* pavingSheet(k,1,256,1.46)
     edging.customProgramCacheKey=()=>'mall-edging-3'
     edging.onBeforeCompile=s=>{
        s.uniforms.mallGrit={value:path.map}
        s.fragmentShader='uniform sampler2D mallGrit;\n'+s.fragmentShader.replace('#include <map_fragment>',`
           #include <map_fragment>
           vec2 p=vMapUv*1.46;
           float local=abs(p.x-.21-.00138*(p.y-120.));
           float shade=smoothstep(5.241,6.171,local);
           float seam=1.-smoothstep(.043,.219,abs(local-5.361));
           float grime=texture2D(mallGrit,p*.475).r;
           float silt=texture2D(mallGrit,p*vec2(1.723,.411)).r;
           diffuseColor.rgb*=.668+.957*grime+.946*silt-.449*shade-.173*seam;
           float vein=texture2D(mallGrit,p*vec2(.318,.053)).r;
           float thin=smoothstep(.129,.19,vein+.617*(grime-.121));
           vec3 warm=mix(vec3(.681,.793,.873),vec3(1.086,1.071,.965),thin);
           diffuseColor.rgb*=warm;
           diffuseColor.rgb+=vec3(.029,.012,.004)*smoothstep(.06,.217,grime)*shade;
        `)
     }
     const hex=yield* pavingSheet(k,2,384,2.44)
     hex.bumpMap=hex.map;hex.bumpScale=.0158
     hex.customProgramCacheKey=()=>'mall-paver-2'
     hex.onBeforeCompile=s=>{
        s.uniforms.mallGrit={value:path.map}
        s.fragmentShader='uniform sampler2D mallGrit;\n'+s.fragmentShader.replace('#include <map_fragment>',`
           #include <map_fragment>
           vec2 g=vMapUv*2.44;
           float x=abs(g.x-.34),z=g.y;
           float edge=min(min(abs(x-5.96),abs(x-14.64)),min(abs(x-20.96),abs(x-29.39)));
           float cap=min(min(abs(z-132.5),abs(z-163.8)),min(abs(z-194.6),abs(z-225.8)));
           float island=step(5.8,x)*step(x,14.76)+step(20.9,x)*step(x,29.51);
           float runs=(step(132.5,z)*step(z,163.8)+step(194.6,z)*step(z,225.8));
           float seat=max(runs*(1.-smoothstep(.16,.776,edge)),island*(1.-smoothstep(.176,.633,cap)));
           float dark=texture2D(mallGrit,g*.228).r;
           float grit=texture2D(mallGrit,g*.747).r;
           float damp=smoothstep(.018,.243,grit+dark*.55);
           float foot=length(max(vec2(32.18-g.x,abs(z-179.36)-7.61),0.));
           float edgeWet=1.-smoothstep(.024,.442+.712*dark,foot);
           float base=1.-smoothstep(.027,.14,foot);
           float tracks=1.-smoothstep(.31,1.29,abs(abs(z-179.36)-4.32));
           float traffic=smoothstep(16.2,23.5,g.x)*(1.-smoothstep(30.12,31.15,g.x));
           float wash=texture2D(mallGrit,vec2(-g.y,g.x)*.061).r;
           diffuseColor.rgb*=.766+.154*damp+.589*grit+.414*(dark-.173)-seat*(.572-.226*damp);
           diffuseColor.rgb*=1.-.424*base-.32*edgeWet+traffic*(.079*tracks-.043)+.54*(wash-.16);
           diffuseColor.rgb+=max(seat,edgeWet)*vec3(.009,.004,.001);
        `)
     }
     yield
     const bloom=ornament(k)
     yield
     const slat=yield* seatGrain(k)
     yield
     const plate=k.tex(384,768,c=>{
       // Illustrative Adopt-A-Bench plaques, without copying personal texts.
       const phrases=['ALWAYS TOGETHER','OUR NEW YORK','A PLACE TO REST','UNDER THESE ELMS','TO BEAUTIFUL DAYS','THE LONG WALK','IN LOVING MEMORY','OUR FAVORITE SPOT']
       c.textAlign='center'
       for(let i=0;i<8;i++){
         c.save();c.translate(0,i*96)
         const metal=c.createLinearGradient(0,0,87,99)
         ;['#786e5e','#d2c6ac','#a9a08d','#d6cfc0'].forEach((col,j)=>metal.addColorStop(j/3,col))
         c.fillStyle=metal;c.fillRect(0,0,384,96)
         c.strokeStyle='#5a452c';c.lineWidth=2;c.strokeRect(5,5,374,86)
         c.fillStyle='#312a22';c.font='bold 28px Georgia';c.fillText(phrases[i],192,46,322)
         c.font='19px Georgia';c.fillText('C E N T R A L    P A R K',192,74)
         for(let x of [17,367]){c.beginPath();c.arc(x,48,5,0,TAU);c.fill()}
         c.restore()
       }
     },true)
     const plaques=new T.MeshStandardMaterial({map:plate,roughness:.43,metalness:.25})
     const labels=Array.from({length:8},(_,i)=>{
       const g=new T.PlaneGeometry(.228,.067)
       const a=g.attributes.uv
       for(let j=0;j<a.count;j++)a.setY(j,(7.013-i+.974*a.getY(j))/8)
       return g
     })
     return {path,edging,hex,bloom,plaques,labels,slat}
   }
   const promenade=yield* sharedPaint(k,'mallHardscape',()=>hardscape(k,false))
   const limestone=yield* pavingSheet(k,3,384,2.614)
   const ashlar=yield* pavingSheet(k,4,512,4.16)
   ashlar.bumpMap=ashlar.map;ashlar.bumpScale=.0095
   const shellShade=ashlar.clone();shellShade.color.setHex(0x9faab1)
   const shellFrame=new T.Matrix4()
   // The Concert Ground courts and the shell share one aggregate map.
   // Project it into the shell's frame so streaks cross mouldings, curved
   // walls, cast ceiling panels and columns without UV discontinuities.
   function shellStone(shader){
      shader.uniforms.shellFrame={value:shellFrame}
      shader.uniforms.shellGrain={value:promenade.path.map}
      shader.vertexShader='uniform mat4 shellFrame; varying vec3 vTheatre;\n'+shader.vertexShader
         .replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vTheatre=(shellFrame*vec4(position,1.)).xyz;
         `)
      shader.fragmentShader='varying vec3 vTheatre; uniform sampler2D shellGrain;\n'+shader.fragmentShader
         .replace('#include <map_fragment>',`
           #include <map_fragment>
           vec3 rt=vTheatre;
           float sx=abs(rt.x),sy=rt.y,sz=rt.z;
           float radius=length(rt.xz);
           float soffit=length(vec2(sx,sy-5.409));
           float front=smoothstep(-.74,.01,sz);
           float deep=(1.-smoothstep(5.29,5.92,radius))*(1.-smoothstep(-3.98,.72,sz));
           float apron=front*(1.-smoothstep(.01,.067,sy));
           vec2 slate=vec2(rt.x-.746*sz,sy-.315*sz);
           float sand=texture2D(shellGrain,slate*.388).r;
           float marl=texture2D(shellGrain,slate*2.541).r;
           float drip=texture2D(shellGrain,slate*vec2(.611,.056)).r;
           float mottled=smoothstep(.117,.207,drip*.535+sand*.465);
           float run=1.-smoothstep(0.,.68,abs(sx-6.6));
           float dirt=(1.-smoothstep(-.01,.5,sy))*(1.-smoothstep(.54,.92,sz));
           float stageDeck=(1.-smoothstep(.012,.063,abs(sy)))*(1.-smoothstep(5.31,5.79,radius));
           float toe=1.-smoothstep(-1.21,-.88,sy);
           float cap=1.-smoothstep(5.39,5.91,sy);
           float spring=smoothstep(4.68,5.36,sy)*cap;
           float canopy=smoothstep(5.9,6.17,soffit)*(1.-smoothstep(6.35,6.67,soffit))*smoothstep(5.25,6.,sy);
           float water=clamp(dirt*.16+toe*.46+spring*.22+run*.28+canopy*.47+.376*apron,0.,1.);
           float weather=smoothstep(.32,.91,water*.58+(1.-mottled)*.56);
           float columns=smoothstep(5.26,5.41,sx)*(1.-smoothstep(7.68,7.82,sx))*cap*smoothstep(-.09,.02,sy);
           float crevice=columns*(1.-smoothstep(.21,.55,sz));
           float edge=front*(1.-smoothstep(.1,.55,abs(soffit-6.31)))*step(5.55,sy);
           float lip=1.-smoothstep(-.35,-.12,sy);
           float fascia=(1.-smoothstep(.09,.425,abs(sy+.147)))*lip*apron;
           float backSeam=(1.-smoothstep(.02,.29,abs(sy-.016)))*smoothstep(4.31,5.199,radius);
           float seam=1.-smoothstep(.659,.712,abs(sx-6.512));
           diffuseColor.rgb*=clamp(.996+.74*(sand-.157)+.71*(marl-.162),.685,1.44);
           diffuseColor.rgb*=mix(vec3(1.),vec3(.584,.56,.537),weather*(1.-.71*deep));
           diffuseColor.rgb*=1.-.126*edge-.18*spring-.25*crevice-.286*toe-.162*fascia-.062*seam*columns;
           diffuseColor.rgb*=mix(vec3(1.),vec3(.704,.756,.773),deep*(1.-smoothstep(4.97,7.49,sy)));
           diffuseColor.rgb*=1.-.32*backSeam;
           diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.503,.541),stageDeck*(1.-smoothstep(-.12,.01,sz)));
         `)
   }
   const carving=limestone.clone();carving.vertexColors=true
   for(let mat of [ashlar,limestone,shellShade,carving]){
     mat.customProgramCacheKey=()=>'naumburg-masonry-2'
     mat.onBeforeCompile=shellStone
     mat.userData.noShadow=false
     mat.side=T.DoubleSide
   }
   const timber=yield* pavingSheet(k,5,384,1.796)
   timber.bumpMap=timber.map;timber.bumpScale=.019
   const wisteriaLeaves=yield* wisteria(k)
   timber.userData.noShadow=false
   const gravel=yield* pavingSheet(k,6,320,2.582)
   gravel.vertexColors=true
   gravel.bumpMap=gravel.map;gravel.bumpScale=.011
   const loops=k.tex(256,128,c=>{
     c.strokeStyle='#273626';c.lineWidth=7;c.lineCap='round'
     for(let x of [-64,64,192,320]){
        c.beginPath();c.moveTo(x-73,128)
        c.bezierCurveTo(x-73,-17,x+73,-17,x+73,128);c.stroke()
     }
   })
   loops.wrapS=T.RepeatWrapping;loops.anisotropy=4
   const edgingLoops=new T.MeshStandardMaterial({map:loops,alphaTest:.424,side:T.DoubleSide,roughness:.79})
   return {...promenade,limestone,ashlar,shellShade,carving,shellFrame,timber,wisteriaLeaves,gravel,edgingLoops}
 }
 function paving(k,b,lod,m){
   const {T}=k,c=cos(b.ry),s=sin(b.ry)
   const world=([x,z])=>[b.x+c*x+s*(z-mid),b.z-s*x+c*(z-mid)]
   const path=reliefWriter(k,false)
   function patch(material,poly,h){
     const put=points=>{
       const id=path.count
       for(let [X,Z] of points){
         const x=(X-b.x)*c-(Z-b.z)*s,z=mid+(X-b.x)*s+(Z-b.z)*c
         path.put(x,base(x,z)+h,z,x,z)
       }
       for(let i=1;i<points.length-1;i++)path.tri(id,id+i,id+i+1)
     }
     if(k.height?.polygon)k.height.polygon(poly.map(world),put)
     else put(poly.map(world))
     path.flush(material)
   }
   function strip(mat,a,d,x0,x1,y,lean=true){
     const u=lean?drift(a):0,v=lean?drift(d):0
     patch(mat,[[x0+u,a],[x0+v,d],[x1+v,d],[x1+u,a]],y)
   }
   strip(m.path,107.51,132.5,-6.54,6.54,.033)
   strip(m.path,206.1,501.2,-6.54,6.54,.033)
   const turf=window.Landmarks.bethesda?.bankMaterial?.(k,!lod)??0x738053
   for(let s of sides){
     for(let [a,d] of runs){
       const x=s*5.87
       strip(m.edging,a,d,x-.69,x+.69,.042)
     }
     // The Vaux benches wrap the grass. Continue the small dark hex
     // pavers beneath their short ends and around the tree islands.
     // At the Bandshell, meet the exact edge of the graded terrace.
     function sidePatch(mat,a,b,u,v){
        strip(mat,a,b,s>0?u:-v,s>0?v:-u,.045)
     }
     if(s<0){
        sidePatch(m.hex,131.26,132.5,5.18,30.06)
        sidePatch(m.hex,132.5,133.14,6.54,30.06)
        sidePatch(m.hex,163.16,195.24,6.54,30.06)
     }else sidePatch(m.hex,131.26,132.5,5.18,30.06)
     for(let [a,b] of [...(s<0?[[133.14,163.16],[195.24,206.10]]:[]),[206.1,225.16]]){
        sidePatch(m.hex,a,b,a<206.1?6.54:5.18,6.649)
        sidePatch(turf,a,b,6.649,14.028)
        sidePatch(m.hex,a,b,14.028,21.57)
        sidePatch(turf,a,b,21.57,28.754)
        sidePatch(m.hex,a,b,28.754,30.06)
     }
     sidePatch(m.hex,225.16,226.97,5.18,30.06)
     for(let [a,d] of crossings){
       if(a!==166.2)strip(m.path,a,d,s<0?-29:6.54,s<0?-6.54:29,.033)
     }
   }
   for(let [name,x,z,w,d,,h,a,pose] of figures){
     const W=max(2.03,d*.5+.52),L=w*.5+.7
     if(abs(x)<11){
       const edge=drift(z)+6.54*Math.sign(x)
       strip(m.hex,z-L,z+L,x<0?x-W:edge-.01,x<0?edge+.01:x+W,.04,false)
     }else if(abs(x)<21)strip(m.hex,z-4,z+4,x-4,x+4,.034,false)
   }
   if(lod)return
   // Sparse dry elm leaves and seed husks concentrate against the curbs.
   const r=rand(884),P=[],I=[],C=[],color=new T.Color()
   for(let j=0;j<780;j++){
     const s=j%2?-1:1,z=232+r()*266
     const x=drift(z)+s*(5.11-(r()<.092?5:1.25)*r()**3)
     const w=.015+r()*.032,y=base(x,z)+.039,h=w*1.85,a=r()*TAU,o=P.length/3
     color.set([0x8c672c,0xb4954d,0xae8438,0x76653c,0x71563a][r()*5|0])
     for(let [u,v] of [[-w,0],[0,h],[w,0],[0,-h],[0,0]]){
       P.push(x+u*cos(a)+v*sin(a),y+(u||v?0:.012),z-u*sin(a)+v*cos(a))
       C.push(color.r,color.g,color.b)
     }
     I.push(o,o+1,o+4,o+1,o+2,o+4,o+2,o+3,o+4,o+3,o,o+4)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(I);g.computeVertexNormals()
   k.add(g,k.shared.mallLitter||=new T.MeshLambertMaterial({vertexColors:true}))
 }
 // The Central Park lantern has curving cage ribs over an ovoid globe
 // and a small pierced crown, carried on a ribbed cast shaft.
 function mallLamp(k,x,z,y,close=true){
    const {T,rod}=k
    const iron=0x25302b,patina=0x304338
    const bulb=k.shared.mallLantern||=new T.MeshStandardMaterial({
       color:0xe3dcc2,emissive:0x453f2b,metalness:.023,roughness:.357,side:T.DoubleSide
    })
    k.night?.tint(bulb,'lantern',1.12)
    k.night?.light(x,y+3.34,z,0xffd59a,.76,'globe')
    const lathe=(rows,mat=iron,N=close?12:8)=>{
       const g=new T.LatheGeometry(rows.map(([u,v])=>new T.Vector2(u,v)),N)
       k.add(g,mat,new T.Matrix4().makeTranslation(x,y,z))
    }
    lathe(close?[[.177,-.29],[.176,.059],[.151,.081],[.142,.116],[.129,.129],[.104,.396],
       [.112,.469],[.116,.493],[.103,.513],[.097,.566],[.077,.616],[.081,.645],
       [.065,.688],[.051,.699],[.043,2.842],[.064,2.861],[.052,2.891],[.079,2.936],
       [.097,2.998],[.113,3.021],[.099,3.048],[.084,3.062]]:
       [[.182,-.18],[.166,.11],[.099,.36],[.097,.55],[.059,.683],[.044,2.839],[.104,3],[.091,3.058]])
    lathe([[.08,3.049],[.119,3.071],[.189,3.296],[.208,3.408],[.192,3.512],[.161,3.558],[.11,3.599]],bulb)
    lathe([[.113,3.566],[.166,3.551],[.153,3.581],[.116,3.607],
       [.106,3.633],[.074,3.669],[.051,3.672],[.029,3.71],[.007,3.767]],patina)
    const n=close?6:4
    for(let i=0;i<n;i++){
       const a=i*TAU/n,at=(r,h)=>[x+r*sin(a),y+h,z+r*cos(a)]
       rod(...at(.097,3.022),...at(.202,3.327),.015,iron,4)
       rod(...at(.202,3.327),...at(.211,3.445),.013,iron,4)
       rod(...at(.211,3.445),...at(.153,3.566),.014,iron,4)
       if(close){
         rod(...at(.162,3.562),...at(.101,3.652),.011,iron,4)
         rod(...at(.104,.454),...at(.134,.162),.012,patina,4)
       }
    }
 }
 // Two different runs of seats. The Concert Ground has a single
 // flowered back between pineapple posts. South of the crosswalk the
 // long green stringers have three narrow back slats and paired rivets.
 function* seatGrain(k){
    const {T}=k,w=512,h=256,r=rand(107295),px=new Uint8ClampedArray(w*h*4)
    const noise=new Float32Array(512)
    for(let i=0;i<512;i++)noise[i]=r()
    function line(y){
       const t=Math.floor(y),f=y-t
       return noise[t&511]*(1-f)+noise[(t+1)&511]*f
    }
    for(let j=0;j<h;j++){
       if(j%8===0)yield
       for(let i=0;i<w;i++){
          const u=i/w,t=u*TAU,v=TAU*j/h
          const p=j+cos(2*t+v)+1.6*sin(t+v*3)+.5*sin(t*5+v*6)
          const b=line(p*2)*.38+line(p)*.27+line(p*.5)*.25+.1*sin(v*38+t)
          const fibres=r()+r()-1
          const f=164+b*72+fibres*21
          const I=(i+w*j)*4
          px[I]=f;px[I+1]=f;px[I+2]=f;px[I+3]=255
       }
    }
    const map=new T.DataTexture(new Uint8Array(px.buffer),w,h)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true;map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const slat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.58,metalness:.023})
    slat.customProgramCacheKey=()=>'mall-vaux-slat-1'
    slat.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
          float seatRow=floor(vMapUv.y);
          float seatV=fract(vMapUv.y);
          float seatD=min(seatV,1.-seatV);
          float sheen=1.-smoothstep(.009,.056,seatD);
          float knot=texture2D(map,vec2(vMapUv.x*.368+seatRow*.737, vMapUv.y*.322+.078*seatRow)).r;
          float scuff=texture2D(map,vec2(vMapUv.x*1.21,vMapUv.y*.692)).r;
          float coat=clamp(.262+1.183*knot+.236*scuff,.49,1.358);
       `).replace('#include <color_fragment>',`
          #include <color_fragment>
          diffuseColor.rgb*=coat*mix(1.,.851,step(10.,seatRow));
          diffuseColor.rgb+=sheen*(.014+.082*smoothstep(.541,.676,knot))*vec3(1.05,.976,.77);
          vec2 centre=vec2(fract(vMapUv.x+.5)-.5,seatV-.5);
          centre.y=abs(centre.y)-mix(.001,.179,step(4.5,seatRow));
          float screw=length(centre*vec2(18.7,1.));
          float aa=.018+min(.084,fwidth(screw));
          float head=(1.-smoothstep(.051-aa,.063+aa,screw))*(1.-smoothstep(.008,.053,fwidth(vMapUv.x)));
          float rim=1.-smoothstep(.021,.053,screw);
          vec3 rivet=mix(vec3(.024,.023,.021),vec3(.29,.287,.245),rim);
          diffuseColor.rgb=mix(diffuseColor.rgb,rivet,head);
       `).replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor+=.22*(1.-scuff)-.16*sheen-.19*head;
       `)
    }
    return slat
 }
 function seatBoards(T,ornate,n,trim=false){
    const P=[],U=[],N=[],C=[],I=[],hue=new T.Color()
    function plank(j,x,y,w,h,angle,tint,back=false){
       const g=new T.BoxGeometry(w,h,1),p=g.attributes.position
       hue.set(tint)
       const start=P.length/3
       for(let i=0;i<p.count;i++){
          const nrm=g.attributes.normal
          const face=abs(back?nrm.getX(i):nrm.getY(i))>.95
          const end=abs(nrm.getZ(i))>.95
          const v=face?.5+.998*(back?p.getY(i)/h:p.getX(i)/w):
             .44+.351*(end?p.getY(i)/h:back?p.getX(i)/w:p.getY(i)/h)
          U.push((p.getZ(i)+.5)*n-.05+(end?.036*p.getX(i)/w:0),v+j+(ornate?10:0))
       }
       g.rotateZ(angle);g.translate(x,y,0)
       P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)
       for(let i=0;i<p.count;i++){
          const factor=back?1:1.037-.129*(x+.212)
          C.push(hue.r*factor,hue.g*factor,hue.b*factor)
       }
       for(let a of g.index.array)I.push(start+a)
    }
    if(!trim)for(let j=0;j<5;j++){
       const x=(j-2)*.101
       const y=.4444+.136*x*x
       const col=ornate?[0x85755e,0x827562,0x99836c,0x8a7862,0x91816e]:
          [0x335c42,0x295c40,0x2d5e44,0x30563c,0x2d5940]
       plank(j,x,y,.091,.042,.269*x,col[j])
    }
    if(!ornate){
       for(let j=0;j<3;j++)plank(5+j,.254+.03*j,.598+.145*j,.036,.089,-.198,
          [0x305e44,0x2c573e,0x305d44][j],true)
    }else if(trim){
       for(let j of sides)plank(j+2,.222+j*.015,.806+j*.137,.063,.034,-.11,0x89795d,true)
    }
    const g=new T.BufferGeometry()
    for(let [a,d,f] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(a,new T.Float32BufferAttribute(d,f))
    g.setIndex(I);return g
 }
 function benchPost(T,form,brief){
    const P=[],N=[],C=[],I=[],clr=new T.Color()
    function vertex(x,y,z,a,b,c,l){
       P.push(x,y,z);N.push(a,b,c);C.push(l*clr.r,l*clr.g,l*clr.b)
    }
    function tube(rows,n,tint){
       clr.set(tint)
       for(let i=0;i<rows.length;i++){
          const [x,y,w,d]=rows[i],q=rows[i-1]||rows[i],r=rows[i+1]||rows[i]
          const l=hypot(r[0]-q[0],r[1]-q[1])||1
          const u=(r[1]-q[1])/l,v=(q[0]-r[0])/l,p=P.length/3
          for(let j=0;j<n;j++){
             const a=TAU*(j+.5)/n,F=cos(a),G=sin(a)
             vertex(x+u*w*F,y+v*w*F,(d||w)*G,u*F,v*F,G,1.024+.11*F)
             if(i){
                const A=p+j-n,B=p+(j+1)%n-n
                I.push(A,A+n,B+n,A,B+n,B)
             }
          }
       }
       // The upright is visible from above. Close both cast ends.
       for(let i=1;i<n-1;i++){
          const p=P.length/3-n,q=p-(rows.length-1)*n
          I.push(p,p+i+1,p+i,q,q+i,q+i+1)
       }
    }
    if(form===1){
       // Curving terminal arm hoops. The middle bays of the long seats
       // have no hoops in the Conservancy's summer photograph.
       const path=[]
       for(let i=0;i<=9;i++){
          const a=i*PI/9
          path.push([-.011-.219*cos(a),.457+.271*sin(a),.018,.0247])
       }
       tube(path,5,0x263836)
       tube([[.188,.56,.027],[.267,.596,.034]],4,0x253231)
    }else if(form===2){
       // Octagonal Concert Ground posts with square shoes, raised
       // shoulders and pointed caps. Thicker at the band of marquetry.
       tube(brief?[[.195,-.15,.134],[.20,.401,.134],[.243,.511,.068],[.254,.969,.084],[.26,1.13,.104],[.26,1.233,.008]]:
          [[.191,-.137,.143],[.191,.088,.142],[.191,.119,.121],[.191,.376,.112],
           [.19,.47,.087],[.219,.564,.087],[.233,.748,.12],[.248,.952,.123],[.26,1.021,.078],
           [.26,1.059,.055],[.26,1.092,.103],[.26,1.137,.122],[.26,1.192,.104],
           [.26,1.219,.047],[.26,1.253,.035],[.26,1.282,.067],[.26,1.321,.011]],
           brief?5:6,0x48535a)
       tube([[-.25,.395,.034,.054],[-.154,.393,.037,.047],[.037,.362,.071,.052],[.19,.35,.099,.062]],4,0x465057)
    }else{
       // A single serpentine casting tucks under the seat and follows
       // the inclined back. The foot forks away beneath the front rail.
       tube(brief?[[-.243,.405,.031,.048],[.187,.382,.041,.046],[.259,.409,.047,.041],
          [.359,.914,.031,.039]]:
          [[-.258,.408,.023,.038],[-.224,.398,.036,.046],[-.057,.389,.043,.042],[.156,.391,.047,.046],
           [.228,.417,.036,.042],[.258,.463,.034,.043],[.278,.551,.037,.041],
           [.31,.701,.033,.04],[.35,.911,.029,.039],[.354,.933,.024,.026]],4,0x293535)
       tube(brief?[[.185,-.131,.058],[.213,.386,.064],[.315,.682,.043]]:
          [[.177,-.099,.069,.078],[.177,.042,.063,.074],[.197,.115,.053,.049],[.228,.336,.079,.058],
           [.272,.462,.039,.045],[.302,.632,.022,.036]],4,0x253132)
       if(!brief)tube([[-.16,.386,.029],[.054,.317,.023],[.177,.219,.048]],4,0x253131)
    }
    const g=new T.BufferGeometry()
    for(let [a,d] of [['position',P],['normal',N],['color',C]])g.setAttribute(a,new T.Float32BufferAttribute(d,3))
    g.setIndex(I);g.computeBoundingSphere();return g
 }
 function ornament(k){
    const {T}=k
    const map=k.tex(384,192,c=>{
       c.fillStyle='#a2865b';c.fillRect(0,0,384,192)
       const shadow=c.createLinearGradient(0,0,0,192)
       ;['#362d2af1','#a687545f','#b59b715e','#937f5c5c','#5d402aa3','#2b170ef0'].forEach((v,i)=>shadow.addColorStop(i/5,v))
       c.fillStyle=shadow;c.fillRect(0,0,384,192)
       for(let y of [12,17,169,174]){
          c.fillStyle='#644336a9';c.fillRect(0,y,384,2)
       }
       const r=rand(78331)
       for(let j=0;j<2;j++){
          c.save()
          c.translate(192*j+96,94)
          for(let i=0;i<8;i++){
             c.save();c.rotate(i*PI/4)
             c.beginPath()
             c.moveTo(0,0);c.bezierCurveTo(19,8,22,37,0,48)
             c.bezierCurveTo(-22,37,-21,9,0,0);c.closePath()
             c.fillStyle=i%2?'#71372a':'#5c422d';c.fill()
             c.strokeStyle='#ac7648';c.lineWidth=2.51;c.stroke()
             c.restore()
          }
          c.fillStyle='#bb975a';c.beginPath();c.arc(0,0,9,0,TAU);c.fill()
          for(let s of sides){
             c.fillStyle='#5c5035'
             c.beginPath();c.ellipse(66*s,1,5,18,s*.555,0,TAU);c.fill()
          }
          c.restore()
       }
       for(let i=0;i<1403;i++){
          c.fillStyle=i%2?'#e1bd8d2e':'#3726172e'
          c.fillRect(r()*384,r()*192,3+r()*17,r()*2)
       }
    },true)
    map.wrapS=T.RepeatWrapping
    return new T.MeshStandardMaterial({map,roughness:.68})
 }
 // The working page, finished studies, three larger park prints, a
 // placard and two cards share the pre-existing 512-pixel canvas.
 const studioTiles=[[0,0,256,256],[256,0,256,256],[0,256,170,170],[170,256,172,170],
   [342,256,170,170],[0,426,246,86],[246,426,133,86],[379,426,133,86]]
 function* charcoal(k){
   const {T}=k,canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const c=canvas.getContext('2d',{willReadFrequently:true}),r=rand(278911)
   const path=(d,ink,w=1,fill=false)=>{
     const g=new Path2D(d)
     if(fill){c.fillStyle=ink;c.fill(g)}
     else{c.lineWidth=w;c.strokeStyle=ink;c.stroke(g)}
   }
   function wash(x,y,a,b,col){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,-.132,0,TAU);c.fill()
   }
   function leaves(x,y,w,h,palette,count=48){
     for(let j=0;j<count;j++){
       const t=j*2.4,d=(.41+.66*r())*sin(j*3.327),a=x+w*cos(t)*d,b=y+h*sin(t)*d
       wash(a,b,w*(.092+.291*r()),h*(.093+.245*r()),palette[j%palette.length])
     }
   }
   function skyline(){
     for(let j=0;j<38;j++){
       const x=6+r()*229,h=39*r(),w=4+r()*16,base=171+r()*4
       c.fillStyle=['#4055676e','#958778bc','#31576982','#c483586d'][j%4]
       c.fillRect(x,base-h,w,h)
       if(j%4===1)c.fillRect(x+.26*w,base-h-5,.5*w,10)
     }
   }
   const pine=['#42544391','#8a944675','#586e4daa','#9bad6680']
   const russet=['#a13c278c','#e5782785','#f5c65592','#d08c358f']
   for(let i=0;i<studioTiles.length;i++){
     const [x,y,w,h]=studioTiles[i]
     c.save();c.translate(x,y);c.scale(w/256,h/256)
     c.fillStyle=i===5?'#213745':'#f6f1e6';c.fillRect(0,0,256,256)
     c.lineJoin='round';c.lineCap='round'
     c.beginPath();c.rect(4,5,248,246);c.clip()
     if(i>1&&i!==5){
       for(let j=0;j<47;j++)wash(8+236*r(),8+r()*148,r()*96,r()*44,j%4?'#619fc027':'#c39e5020')
     }
     if(!i){
       // The working page. Keep the contour of the cheek and nose
       // inside the animated tip's existing stroke envelope.
       const ink='#383537'
       const hair='M98 197 Q9 223 36 158 Q12 141 40 109 Q20 64 64 50 Q108 9 153 39 Q206 44 171 91 Q153 82 127 67 L100 98 Q58 122 98 197'
       wash(111,112,84,91,'#574d4220')
       wash(89,131,53,94,'#60534825')
       path('M65 158 Q44 98 88 51 L158 56 Q178 80 168 104 L184 124 Q190 128 168 131 L170 139 L163 141 L167 145 L159 152 Q164 165 148 165 L115 161 L105 188 L147 238 L55 211 L74 181 Z','#fbf9ee',1,true)
       path('M60 201 L113 185 Q91 156 132 163 L101 127 Q86 147 77 126 L69 165 Z','#48424468',1,true)
       path(hair,ink+'ca',1,true)
       path(hair,ink,2.3)
       for(let a=0;a<86;a++){
          const x=40+r()*75,y=41+r()*58
          c.beginPath();c.moveTo(x+36,y-4);c.quadraticCurveTo(x,y-16,x-5,y+27*r())
          c.lineWidth=.4+1.8*r();c.strokeStyle=a%5?ink+'a1':'#f1e5cf69';c.stroke()
       }
       yield
       path('M148 58 Q175 72 168 101 Q169 111 185 124 Q186 129 166 131 L170 138 L163 141 L167 145 L159 153 Q164 166 147 165 L115 160 M101 114 C85 90 72 129 101 135 Q103 144 132 160 M85 121 Q85 109 94 116 M100 114 L104 137 M109 160 L103 185 L125 211 M65 148 L72 176 L32 202',ink,1.89)
       path('M126 97 Q144 91 159 99 M134 110 L155 106 L147 114 M145 138 L168 139 M157 143 L163 143 M157 129 Q152 125 146 129',ink,2.8)
       wash(149,109,3.4,2.4,ink)
       path('M10 245 L21 208 L72 175 L132 219 L152 236 L122 227 L70 198 L93 227 L55 199 L42 232 Z',ink+'bb',1,true)
       for(let a=0;a<72;a++){
          const x=96+r()*51,y=113+r()*27
          c.strokeStyle=ink+'50';c.lineWidth=.46+.7*r()
          c.beginPath();c.moveTo(x,y);c.lineTo(x-11,y+17*r());c.stroke()
       }
       path('M162 216 Q200 188 187 209 L175 227 L205 206 L196 223 L220 211 L184 221',ink+'89',1.4)
     }else if(i===1){
       // A finished sepia study of a man in a flat cap, three-quarter
       // view. Dry strokes define the lit cheek and grizzled beard.
       const raw='#713c28',ink='#352522'
       for(let j=0;j<22;j++)wash(132+r()*35,118+r()*53,59*r()+34,78*r()+19,'#b8845733')
       path('M22 237 Q29 201 75 188 L117 159 L179 143 Q185 182 207 193 L243 225 L243 250 L19 250 Z',raw+'d1',1,true)
       path('M30 246 L87 193 L97 204 L141 230 L137 249 M161 249 L200 180 L177 179 L209 168 M191 249 L214 208 L234 218',ink,5)
       path('M62 75 Q63 119 76 145 Q79 184 112 192 L143 185 L173 154 L185 145 Q209 121 191 110 L174 112 L159 54 L79 52 Z','#fff7e9',1,true)
       path('M179 110 C197 91 211 129 176 144 L156 176 L129 191 Q93 199 82 165 L73 145 M72 134 L81 121 M62 96 L64 134',raw,2.3)
       path('M143 69 L176 62 L180 111 Q172 113 162 137 L153 178 L128 193 L106 190 L117 167 L144 144 L125 121 Z','#9556337d',1,true)
       path('M96 97 Q89 113 80 127 Q77 135 93 136 M98 135 Q107 130 113 134 M106 118 L116 130 M75 126 L88 113 M81 146 Q98 142 103 145 Q114 139 134 145 M94 156 Q109 164 124 155 M119 115 Q134 129 146 122 M181 119 Q200 102 183 134',raw,1.6)
       path('M62 99 Q71 91 88 98 M111 98 Q125 88 148 93 M67 107 Q79 105 87 110 M111 108 Q129 102 138 105 M82 150 Q107 147 132 151 M149 137 L143 157',ink,3.4)
       for(const x of [76,120]){
         wash(x,106,3.7,4.4,ink)
         wash(x+1,105,1.1,1.2,'#ffebd4')
       }
       yield
       path('M35 78 Q41 29 112 18 C160 12 212 27 189 75 L172 92 Q122 67 35 90 L14 89 Z',raw,1,true)
       path('M38 70 Q87 10 157 32 Q131 28 86 66 L68 71 M163 42 Q173 49 165 70 L147 56 Z','#e1b18077',1,true)
       path('M16 88 Q80 53 176 75 L184 94 Q147 72 98 82 L57 90 L9 93 Z',ink,1,true)
       path('M19 88 Q76 60 151 69 M48 62 Q93 13 131 24 M45 70 L70 49 M166 146 Q155 175 133 184 M137 162 L117 186 M160 149 L155 168','#fadde4a3',1.7)
       for(let j=0;j<112;j++){
         const hair=j<58,x=hair?81+r()*73:40+r()*119,y=hair?139+24*sin((x-81)*.041)+12*r():36+r()*29
         const d=hair?4+r()*9:11+r()*23
         c.beginPath();c.moveTo(x,y);c.lineTo(x-d,y+(hair?18:9)*r())
         c.strokeStyle=j%3?'#43201149':'#fff1d4a2';c.lineWidth=.6+1.75*r();c.stroke()
       }
     }else if(i===2){
       // The canopy above the very spot where this study is sold.
       leaves(123,91,94,68,pine,61)
       path('M0 158 L125 138 L256 149 L256 256 L0 256 Z','#889b5e',1,true)
       path('M118 142 L142 142 L246 246 L16 246 Z','#d8caa8',1,true)
       for(let d of sides){
         c.save();c.translate(129,0);c.scale(d,1)
         for(let j=0;j<7;j++){
           const v=j/7
           c.save();c.translate(108-94*v,197-67*v);c.scale(1-.84*v,1-.51*v)
           path('M-18 6 Q-8 -23 -15 -64 Q-16 -88 -67 -124 L-112 -158 Q-53 -125 -21 -100 Q-32 -134 -89 -183 Q-15 -144 -5 -106 L24 -154 Q10 -106 1 -85 Q-5 -11 13 -2 Z','#4a4137d3',1,true)
           path('M-12 -12 Q-13 -81 -30 -92 L-96 -146 M-21 -100 L-61 -164 M-49 -111 L-79 -122','#332f31c8',2.8)
           c.restore()
         }
         path('M77 195 L77 163 L20 147 L20 151 L70 176 L70 204 M22 156 L86 201','#1c4d3a',3.7)
         c.restore()
       }
       yield
       leaves(14,62,78,59,pine);leaves(208,41,87,53,pine)
       yield
       leaves(151,14,115,27,['#71863e99','#c8c95184','#88924d9d'])
       for(let j=0;j<39;j++){
         const y=157+r()*79,x=123+(r()-.5)*(y-149)*1.9
         wash(x,y,4+13*r(),1+1.9*r(),'#52617355')
       }
       for(const [x,y,h,col] of [[120,179,31,'#d64426'],[133,178,37,'#26435a'],[145,160,18,'#89633b']]){
         wash(x,y-h,2.8,3.1,'#231f26')
         path('M'+x+' '+(y-h+6)+'l-2 '+(h-6)+'m2 -14l6 14','#3e3835',2.1)
         c.fillStyle=col;c.fillRect(x-4,y-h+4,8,.5*h)
       }
     }else if(i===3){
       // Bow Bridge. Arch, return, reflected hull and the pierced
       // upper rail stay readable even at this small print scale.
       leaves(97,122,92,26,pine)
       leaves(24,95,56,49,russet)
       yield
       leaves(213,107,62,41,russet)
       path('M-6 145 Q123 159 269 139 L266 246 L-6 249 Z','#567a82',1,true)
       for(let j=0;j<91;j++){
         c.fillStyle=['#3e667e8b','#c58f4a5b','#e4d4af7b','#294d647f'][j%4]
         c.fillRect(227*r()-11,158+79*r(),12+61*r(),1+r()*5)
       }
       yield
       path('M8 164 Q105 73 247 143 L242 172 Q112 115 15 177 Z','#1b3449',1,true)
       path('M2 140 Q119 76 253 137 L251 166 Q117 96 4 171 Z','#f9e6c9',1,true)
       path('M0 144 Q119 79 254 140 M4 157 Q119 90 252 153 M5 163 Q120 96 250 158','#7c6161',2.7)
       for(let j=0;j<28;j++){
         const x=j*9.27,y=111+.002*(x-128)**2
         path('M'+x+' '+y+'v11m0 -10l9 11m-9 0l9 -11','#796251bf',1.65)
       }
       path('M14 186 Q120 239 239 184 M28 191 L51 204 M130 214 L226 196','#e9e2bd96',3.8)
       path('M63 202 L139 191 L122 205 L84 212 Z','#223e46',1,true)
       path('M68 205 L131 197','#b04126',3.2)
       path('M88 197 L93 180 M101 196 L102 181 M108 196 L121 212','#573c30',3.3)
       wash(91,180,4,4,'#eee5d1')
       wash(104,182,5,5,'#df6223')
       path('M4 153 Q42 131 23 65 L4 23 M23 83 L77 44 M21 97 L2 106','#4d4037',6.2)
       leaves(16,30,72,42,russet,38)
       leaves(245,53,49,68,pine,38)
     }else if(i===4){
       skyline()
       path('M106 178 L106 104 L112 104 L112 81 L118 81 L118 68 L122 68 L126 21 L130 68 L135 68 L135 81 L141 81 L141 104 L148 104 L148 178 Z','#2b4c64cf',1,true)
       path('M127 69 L131 69 L131 84 L137 84 L137 109 L144 109 L144 174 L134 174 L134 111 L127 111 Z','#d48649cc',1,true)
       path('M106 172 L106 104 L112 104 L112 81 L118 81 L126 21 M142 81 L142 167 M16 177 Q68 166 96 177 T241 177','#343944b6',1.7)
       for(let j=0;j<9;j++){
         const x=j*26+r()*16,h=41+r()*41
         if(x>=95&&x<151)continue
         c.fillStyle=['#3b6782','#94655d','#446179','#956c47'][j%4]
         c.fillRect(x,178-h,24,h)
         for(let i=0;i<20;i++){
           c.fillStyle=i%3?'#fff1cd87':'#2d415d88'
           c.fillRect(x+4+4*(i%4),181-h+6*(i>>2),2,4)
         }
       }
       yield
       c.fillStyle='#648897d9';c.fillRect(7,177,242,64)
       for(let j=0;j<130;j++){
         c.fillStyle=['#fcdc986e','#dfc9cba8','#477588bd','#2c42585f'][j%4]
         c.fillRect(10+r()*201,179+r()*59,r()*44,1+r()*4)
       }
       path('M45 212 L72 209 L66 217 L52 217 Z M59 207 L59 179 L72 208 Z','#fdf1db',1,true)
       path('M49 216 L69 215 M59 211 L59 175','#493f49',1.8)
     }else if(i===5){
       // The hanging card shares a landscape panel with folded
       // postcard studies. Its lettering is centered above the hem.
       c.textAlign='center'
       c.strokeStyle='#d6b473';c.lineWidth=2;c.strokeRect(6,13,244,230)
       c.fillStyle='#f3e7cc';c.font='bold 79px Georgia'
       c.fillText('PORTRAITS',128,128,222)
       c.fillStyle='#cfb178';c.fillRect(32,149,192,3)
       c.fillStyle='#f3e7cc';c.font='bold 35px Georgia'
       c.fillText('ORIGINAL  STUDIES',128,205,183)
     }else if(i===6){
       // An avenue in rain, yellow cab in late light.
       skyline()
       for(let j=0;j<18;j++){
         const x=r()*236,y=16+22*r()+110*(1-abs(x-117)/127)
         c.fillStyle=j%3?'#3b425c71':'#60474d94';c.fillRect(x,y,r()*24,168-y)
         c.fillStyle='#e5ab729e';c.fillRect(x,y,2,198-y)
       }
       c.fillStyle='#627286';c.fillRect(4,169,248,72)
       path('M13 216 L94 188 M115 221 L103 175 M177 170 L229 231 M57 226 L129 212','#efe2c88d',6)
       path('M25 185 L31 155 L68 144 L96 109 L162 105 L199 136 L233 142 L235 180 L205 191 L77 201 Z','#e49919',1,true)
       path('M79 144 L101 113 L127 113 L123 141 M136 113 L159 113 L181 136 L131 141 Z','#27465b',1,true)
       path('M36 183 L226 172 M108 105 L143 104','#422b30',5)
       for(let x of [69,189]){wash(x,187,15,23,'#2d3033');wash(x,187,8,12,'#a2a09d')}
       wash(40,162,8,9,'#fff1aa')
       wash(138,164,9,12,'#212b34')
     }else{
       // Bethesda Terrace. Receding openings, the ochre arcade,
       // contrasting dark blue soffit and a figure at the far stair.
       c.fillStyle='#bb8151';c.fillRect(9,15,238,222)
       for(let j=0;j<3;j++){
         const x=51+77*j
         c.save();c.translate(x,0)
         path('M-30 206 L-30 84 Q-27 29 0 31 Q30 36 30 84 L30 206 Z','#3c3c49',1,true)
         path('M-16 205 L-16 113 Q-12 67 0 75 Q18 76 18 111 L18 205 Z','#a5c3cd',1,true)
         path('M-35 216 L-27 110 M23 75 L32 93 L31 200 M-33 75 Q-8 -10 24 30','#ffd099',4)
         path('M-17 206 L-17 140 L19 136 L16 208 Z','#798d5d',1,true)
         for(let n=0;n<5;n++){c.fillStyle=n%2?'#bc8963':'#f2c486';c.fillRect(-34,178+n*9,69,5)}
         c.restore()
       }
       path('M126 183 L126 148 M122 155 L112 172 M128 163 L137 184','#2e444b',7)
       wash(126,144,5,9,'#edd9bd')
     }
     if(i>=2&&i!==5){
       path('M174 229 Q200 205 194 224 L188 239 Q209 214 216 231 L234 219 M165 235 L234 231','#2d3147d9',1.8)
     }
     c.restore();yield
   }
   const map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const ink=new T.MeshStandardMaterial({map,roughness:.922})
   ink.userData.noShadow=true
   return ink
 }
 // A compact folding easel, stool and portfolio occupy a gap between
 // bench runs. The shade clears the centre aisle and the west footway.
 function* portraitStand(k,lod){
   const {T,box,rod,group}=k,{x,z,seat,yaw,reach,sheet,slope}=portraitist
   const near=!lod,fine=near&&!k.eco,y=walk(x,z),tan=Math.atan(slope)
   const ink=near?yield* sharedPaint(k,'mallCharcoal',()=>charcoal(k)):null
   const wood=0xa0683b,edge=0x673e28,iron=0x313436,paper=0xe5dcc7
   // Keep the page touched by the pencil planar. Finished studies
   // curl forward a few millimetres below the clips on the wire rack.
   function study(i,w,h,x,y,z,back=false,tilt=0){
      if(!ink)return
      const [left,top,W,H]=studioTiles[i],curl=fine&&!back&&i!==5
      const g=new T.PlaneGeometry(w,h,curl?4:1,curl?5:1),a=g.attributes.uv
      for(let j=0;j<a.count;j++){
         const u=a.getX(j),v=a.getY(j)
         a.setXY(j,(left+2+(W-4)*u)/512,1-(top+2+(H-4)*(1-v))/512)
         if(curl){
           const lift=.013*(u-.36)**2+.002*(1+sin(8.37*u+.77*i))
           g.attributes.position.setZ(j,lift*(1-v)**2)
         }
      }
      if(curl)g.computeVertexNormals()
      const f=new T.Matrix4().makeRotationX(back?tan:0)
      if(back)f.multiply(new T.Matrix4().makeRotationY(PI))
      if(tilt)f.multiply(new T.Matrix4().makeRotationZ(tilt))
      k.add(g,ink,f.setPosition(x,y,z))
   }
   // Seats and hinges stay level. The bottoms of the legs meet the
   // survey plane individually rather than assuming the walk is flat.
   function contact(x,t,a,X,Z){
      return base(x+X*cos(a)+Z*sin(a),t-X*sin(a)+Z*cos(a))-base(x,t)
   }
   // Wire ends terminate inside the posts or clips. A single open
   // section avoids spending most of the rack's vertices on end caps.
   const section=near?new T.CylinderGeometry(1,1,1,4,1,true):null
   const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),stretch=new T.Vector3(),pos=new T.Vector3()
   const q=new T.Quaternion(),mat=new T.Matrix4()
   function wire(x,y,z,X,Y,Z,r,c){
     const h=dir.set(X-x,Y-y,Z-z).length()
     pos.set((x+X)/2,(y+Y)/2,(z+Z)/2)
     q.setFromUnitVectors(axis,dir.normalize())
     k.add(section,c,mat.compose(pos,q,stretch.set(r,h,r)))
   }
   group(x,y,z+mid,yaw,()=>{
      box(0,seat-.023,0,.393,.046,.358,0x3a464d)
      for(let s of sides){
        const shoe=(X,Z)=>near?contact(x,z+mid,yaw,X,Z)-.004:-.028
        rod(s*.162,shoe(s*.162,.166),.166,s*.162,seat-.029,-.148,.016,iron,6)
        rod(s*.149,shoe(s*.149,-.166),-.166,s*.149,seat-.029,.148,.014,iron,6)
        rod(s*.247,shoe(s*.247,.459),.459,s*.111,sheet+.389,.778,.022,wood,5)
        if(near)for(let p of sides){
          const X=s*(p>0?.162:.149),Z=.166*p
          box(X,shoe(X,Z)+.013,Z,.042,.034,.044,0x232325)
        }
      }
      box(0,sheet,reach+.026,.469,.644,.043,edge,0,tan)
      study(0,.433,.571,0,sheet,reach,true)
      rod(0,near?contact(x,z+mid,yaw,0,1.002)-.005:-.028,1.002,0,sheet+.248,.728,.021,edge,5)
      box(0,sheet-.34,.561,.629,.027,.178,wood)
      if(!near)return
      box(0,sheet+.167,.718,.034,.751,.021,wood,0,tan)
      box(0,sheet+.284,.657,.163,.047,.063,wood,0,tan)
      box(0,sheet+.284,.616,.041,.034,.021,iron)
      box(0,sheet-.314,.482,.601,.036,.024,edge)
      const brass=0xc19a55
      for(let s of sides){
        rod(-.169,.111,.099*s,.169,.111,.099*s,.012,0x525454,6)
        box(s*.017+.233,sheet-.31,.571,.027,.019,.09,s>0?0x373132:0xf6e3b9)
        // Pine uprights and captive screws on the outward side.
        box(.192*s,sheet,.682,.032,.645,.029,0xb78251,0,tan)
        box(0,sheet+.255*s,.689+.038*s,.449,.048,.024,wood,0,tan)
        box(.193*s,sheet+.262,.739,.046,.061,.014,0x6c5840,0,tan)
        rod(.193*s,sheet+.267,.746,.193*s,sheet+.267,.755,.011,brass,6)
        if(fine){
          box(.217*s,sheet,.682,.007,.613,.023,0x996533,0,tan)
          wire(.156*s,.775,.615,.024*s,.777,.856,.007,0x77694c)
          rod(.176*s,seat*.502,.002,.185*s,seat*.502,.002,.023,brass,7)
          box(.144*s,sheet+.295,.655,.039,.038,.048,0x414143,0,tan)
        }
      }
      box(0,sheet+.386,.747,.106,.057,.091,brass)
      rod(0,sheet+.39,.759,0,sheet+.39,.824,.018,iron,7)
      // A short cotton strap connects the folding stay to the trestle.
      if(fine){
        wire(-.168,.644,.606,-.088,.622,.716,.006,0x917043)
        wire(-.088,.622,.716,0,.633,.884,.006,0x917043)
      }
      if(!fine)return
      const y0=sheet-.326
      rod(-.236,y0,.557,-.236,y0+.108,.557,.041,0x7b7e6f,9)
      rod(-.236,y0+.107,.557,-.236,y0+.111,.557,.037,0x211e1a,9)
      for(let a=0;a<7;a++){
        const X=-.236+.068*sin(4*a),H=y0+.215+.054*sin(2.13*a),Z=.557+.053*cos(a)
        rod(-.236,y0+.038,.557,X,H,Z,.0039,a%2?0x744520:0xba8746,4)
        rod(X,H,Z,X,H+.016,Z,.004,0x2a2c29,4)
      }
   })
   yield
   // Three folding leaves on the existing counter. The narrow end
   // panels tip towards readers approaching from either end of the Mall.
   // Entries specify the plate, centre height, dimensions and slight skew.
   const displays=[
     [[1,1.438,.277,.372,-.026],[7,1.051,.286,.193,.013]],
     [[3,1.529,.298,.306,.009],[2,1.092,.297,.313,-.019]],
     [[4,1.479,.291,.318,.037],[6,1.067,.274,.181,-.024]]
   ]
   const steel=0x373939,nickel=0xada892
   function plate(i,H,w,h,tip,rail){
     const stock=i===1?0xf8ebd5:i%2?0xf7f4e5:0xeddcc2
     box(0,H,.007,w+.038,h+.056,.016,0x736457,0,0,tip)
     box(0,H,.02,w+.033,h+.051,.012,stock,0,0,tip)
     study(i,w,h,0,H,.029,false,tip)
     const y=H+h*.5+.02
     wire(-rail,y,-.005,rail,y,-.005,.006,steel)
     for(const s of sides){
       const u=s*w*.327,v=y+u*sin(tip)
       box(u,v,.018,.033,.024,.026,0x28262a,0,0,tip)
       if(!fine)continue
       // Bent spring handles catch light even in deep shade.
       for(const t of sides)wire(u+.009*t,v+.004,.032,u+.006*t,v+.031,.028,.0025,nickel)
       box(u,v+.031,.028,.017,.004,.005,nickel)
     }
   }
   function leaf(s){
     const H=s?1.704:1.746,w=s?.168:.178
     group(s*.356,0,s?-.122:-.17,-s*.275,()=>{
       for(const i of sides){
         box(i*w,(H+.727)*.5,-.01,.014,H-.727,.021,steel)
         box(i*w,.767,-.01,.052,.029,.055,nickel)
         if(fine)wire(i*w,.806,-.008,i*w,.762,.124,.007,steel)
       }
       for(const v of [.831,H])box(0,v,-.011,w*2,.016,.018,steel)
       if(fine){
          for(let i=-2;i<=2;i++)wire(i*.054,.841,-.018,i*.054,H,-.018,.0039,steel)
          for(let j=1;j<7;j++){
            const y=.829+j*(H-.829)/7
            wire(-w,y,-.012,w,y,-.012,.0039,steel)
          }
          if(s)for(let i of [1.012,1.584])
            box(-s*.179,i,-.014,.053,.063,.014,0x716c5c)
       }
       for(const row of displays[s+1])plate(...row,w)
     })
   }
   const X=6.125,Z=415.552,turn=-1.514
   const counter=fn=>group(X,base(X,Z)+.033,Z,turn,fn)
   counter(()=>{
     box(0,.726,0,1.171,.054,.49,edge)
     for(const s of sides){
       for(const t of sides){
         const x=s*.491,z=t*.209,y=near?contact(X,Z,turn,x,z):-.025
         rod(x,y-.004,z,s*.488,.711,-t*.219,.019,iron,5)
         if(near)box(x,y+.014,z,.049,.038,.054,0x242324)
       }
       if(near){
         box(s*.497,.369,-.006,.038,.053,.061,0x73716b)
         box(s*.561,.717,0,.027,.046,.474,wood)
       }
     }
     if(!near){
       // Keep the folded silhouette in the cheaper middle distance.
       for(let i=-1;i<=1;i++){
         box(i*.353,1.222,i?-.126:-.172,.352,.957,.043,0x3f4848,-.275*i)
         box(i*.351,1.485,i?-.095:-.137,.302,.362,.029,i?paper:0xa6906e,-.275*i)
         box(i*.351,1.064,i?-.097:-.144,.321,.262,.029,i?0xb6a68e:0x62806a,-.275*i)
       }
       box(0,.558,.23,1.129,.392,.042,0x244149)
     }
   })
   yield
   if(near){
     for(let s=-1;s<=1;s++){
       counter(()=>leaf(s))
       yield
     }
     counter(()=>{
       // Indigo duck hangs over the table edge. Shape the fall of the
       // cloth around the two ties and give the turned hem a lighter lip.
       const p=[],colors=[],idx=[],m=fine?32:16,tone=new T.Color()
       for(let i=0;i<=m;i++){
         const t=i/m,x=(t-.5)*1.142
         const q=.65*sin(t*TAU*6+.682)+.35*sin(t*TAU*9)
         const lift=.051*(2*t-1)**2+.011*q
         for(let j=0;j<7;j++){
           const y=[.758,.756,.725,.547,.312+lift,.296+lift,.289+lift][j]
           const z=[.024,.239,.251,.248,.246,.246,.242][j]+q*.007*min(j*.287,1)
           p.push(x,y,z)
           tone.setHex(j===5?0xb69460:j===1?0x3a5b62:0x29404c)
           tone.multiplyScalar(.862+.15*q+.09*cos(23*t)-.11*t)
           colors.push(tone.r,tone.g,tone.b)
           if(i&&j){
             const a=p.length/3-1
             idx.push(a-8,a-7,a,a-8,a,a-1)
           }
         }
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
       g.setIndex(idx);g.computeVertexNormals();k.add(g,k.pigments)
       box(0,.557,.261,.627,.204,.013,0x916338)
       study(5,.613,.193,0,.557,.271)
       for(let s of sides){
         wire(s*.273,.65,.27,s*.402,.76,.236,.0046,0xb6a179)
         if(fine){
           box(s*.403,.755,.234,.037,.029,.039,iron)
           rod(s*.273,.646,.268,s*.273,.646,.276,.008,nickel,5)
         }
       }
       // Rolled paper and the artist’s case stow under the counter.
       box(.254,.185,-.049,.353,.357,.274,0x4d443c)
       box(.252,.176,.098,.314,.213,.048,0x685f50)
       if(fine){
         for(let s of sides){
           const x=.249+s*.111
           box(x,.197,.124,.035,.282,.017,0x2e2927)
           box(x,.223,.133,.039,.016,.019,0x938670)
           rod(-.309,.038,s*.043,-.185,.697,.036*s,.051,s<0?0xc5b398:0xe6d8c5,8)
         }
       }
     })
     yield
     counter(()=>{
       // A slim folding tin. The open lid points toward the rack
       // and leaves a clean strip to rest a brush behind the placard.
       box(.29,.783,.12,.311,.047,.164,0x252832)
       box(.29,.809,.12,.301,.011,.154,0xd8d7c8)
       box(.29,.876,.023,.311,.154,.016,0x283442,0,-.179)
       box(.29,.876,.037,.296,.138,.014,0xc5bdaa,0,-.179)
       if(fine){
         const hues=[0xb19238,0xb6442a,0x883233,0x683247,0x304e68,
           0x344539,0x21637a,0x5e7354,0x8f5b3f,0x463d3c]
         for(let i=0;i<10;i++){
           const x=.181+i%5*.054,z=i<5?.088:.151
           box(x,.817,z,.043,.011,.048,0x726858)
           box(x,.824,z,.033,.007,.037,hues[i])
         }
         for(let i=0;i<3;i++)box(.21+i*.083,.876,.045,.067,.084,.01,
           [0xbba38b,0xa4b4b0,0xb59d97][i],0,-.179)
       }
       for(let j=0;j<4;j++){
         const a=.041*sin(2.1*j)
         box(-.295,.77+.022*j,.129,.352,.021,.171,j===1?0xbc9c74:paper,a)
         if(j===3){
           box(-.295,.847,.128,.357,.008,.176,0x9c6941,a)
           box(-.335,.854,.13,.141,.008,.072,0xe7d6bb,a)
         }
       }
       if(fine){
         rod(-.217,.859,.197,-.152,.859,.067,.008,0x4b4c4b,6)
         rod(-.153,.859,.069,-.14,.859,.043,.006,0xb89a63,6)
         for(let i=0;i<3;i++)rod(-.068+i*.023,.771,.083,-.049+i*.027,.968-.024*i,.013,.006,
           i===1?0x2d4a55:0xad7346,5)
         box(-.04,.812,.09,.111,.099,.08,0x444842)
       }
     })
     yield
   }
   group(6.742,base(6.742,414.714)+.033,414.714,.224,()=>{
      const pole=0x687072
      rod(0,-.024,0,0,.115,0,.203,iron,12)
      rod(0,.072,0,0,2.622,0,.028,pole,8)
      rod(0,2.516,0,0,2.647,0,.043,0x3c4048,8)
      if(near){
        rod(0,.089,0,0,.142,0,.109,0x383936,10)
        rod(0,.936,0,0,1.039,0,.046,0x323634,9)
        rod(0,1.04,0,.091,1.109,0,.009,nickel,5)
        rod(0,2.016,0,0,2.072,0,.067,iron,9)
        rod(0,2.642,0,0,2.668,0,.052,0xb08d56,8)
      }
      // Scalloped navy and faded ecru panels. The seam along each
      // spoke is slightly darker on the underside of the umbrella.
      const p=[],colors=[],idx=[],tone=new T.Color(),m=10,n=fine?7:3,span=TAU/m,r=1.273
      function canopy(i,back){
        const offset=p.length/3
        const dye=i%2?0x346080:0xe7dcbf
        for(let a=0;a<=n;a++){
          const t=a/n,phi=span*(t+i),sag=sin(t*PI)
          const rays=r*(1-.036*sag),X=sin(phi)*rays,Z=cos(phi)*rays
          for(let j=0;j<=4;j++){
            const q=[.018,.619,1,1.003,1.004][j]
            const y=[2.571,2.379-.051*sag,2.076-.049*sag,1.971-.071*sag,1.951-.071*sag][j]
            p.push(X*q,y-.043*q*X-(back?.002:0),Z*q)
            tone.setHex(j===4?0x997a4f:dye)
            const crease=(a===0||a===n)?.796:.979+.044*sin(i*7.8+t*6.27)
            tone.multiplyScalar((back?.671:1)*(1-.109*sag)*crease*(j===3?.926:1))
            colors.push(tone.r,tone.g,tone.b)
            if(a&&j){
              const k=offset+a*5+j
              if(!back)idx.push(k-6,k,k-1,k-6,k-5,k)
              else idx.push(k-6,k-1,k,k-6,k,k-5)
            }
          }
        }
      }
      for(let i=0;i<m;i++){
        canopy(i,false);canopy(i,true)
        const X=sin(i*span)*r,Z=cos(i*span)*r,H=2.075-.043*X
        if(near){
          wire(0,2.522,0,.619*X,2.351-.027*X,.619*Z,.0098,iron)
          wire(.618*X,2.351-.027*X,.618*Z,X,H,Z,.0096,iron)
          wire(0,2.036,0,.542*X,2.337-.026*X,.542*Z,.0074,pole)
          if(fine){
            rod(X*.962,H-.004,Z*.962,X*1.007,H-.009,Z*1.007,.017,nickel,5)
            rod(X*.962,H+.036,Z*.962,X*.991,H+.006,Z*.991,.012,iron,5)
          }
        }
      }
      if(fine){
        const start=p.length/3
        for(let i=0;i<=m;i++){
          const x=sin(i*span),z=cos(i*span)
          for(let j=0;j<3;j++){
            const q=[.035,.237,.239][j],y=[2.629,2.568,2.546][j]
            p.push(x*q,y-.043*q*x,z*q)
            tone.setHex(j===2?0x6f5437:0x35546c)
            colors.push(tone.r,tone.g,tone.b)
            if(i&&j){
              const v=start+3*i+j
              idx.push(v-4,v,v-1,v-4,v-3,v)
            }
          }
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.setIndex(idx);g.computeVertexNormals();k.add(g,k.pigments)
   })
 }
 // Three cast-aluminium units designed for Central Park's paths.
 // 24.5 inches across by 35 high. Twisted ribs continue over the lip
 // towards differently sized apertures. Slots and the liner have depth.
 function parkRecycling(k,index){
   const {T}=k
   const surface=k.shared.mallSorting||=new T.MeshStandardMaterial({
     vertexColors:true,metalness:.239,roughness:.513,
     map:k.tex(512,128,c=>{
       c.fillStyle='#fff';c.fillRect(0,0,512,128)
       c.textAlign='center';c.font='bold 23px Arial';c.fillStyle='#172322'
       for(let i=0;i<3;i++)c.fillText(['PAPER','CANS + BOTTLES','WASTE'][i],240,i*39+28,372)
     })
   })
   const w=reliefWriter(k,true),hue=new T.Color()
   const shell=[0x5a963b,0xa2acae,0x9a8e7b][index]
   const mouth=[.094,.083,.146][index],rim=index===1?0x166c9a:0x283732
   const n=k.eco?15:20
   // A sequence of closed fluted rings. Use the lighter face of each
   // rib as the cast highlight. Omit the inaccessible underside.
   const profile=[
     [.201,-.035,0,.371,shell],[.256,.057,0,.66,shell],[.264,.088,.004,.85,shell],
     [.263,.136,.014,.914,shell],[.293,.721,.019,1.,shell],[.296,.764,.008,.97,shell],
     [.287,.772,0,.53,shell],[.298,.784,0,.749,shell],[.296,.818,.015,1.094,shell],
     [.244,.858,.009,1.072,shell],[mouth+.032,.884,0,1.04,shell],
     [mouth+.03,.887,0,1.,rim],[mouth,.889,0,.974,rim],[mouth,.841,0,.461,rim],
     [mouth+.027,.523,0,.57,0x151913],[.005,.513,0,.531,0x131512]
   ]
   const steps=4*n
   for(let i=0;i<profile.length;i++){
     const [r,y,d,g,paint]=profile[i]
     hue.set(paint)
     for(let j=0;j<steps;j++){
       const t=j%4,swell=t===1?.098:t===2?.843:t===3?1.:0.
       const phase=t===1?.112:t===2?.24:t===3?.938:0.
       const a=TAU*(Math.floor(j/4)+phase)/n-.102+.292*min(.891,y)+max(0,y-.78)*2.084
       const R=r+swell*d,b=g*(1.-(1.-swell)*d*22.)
       const u=w.put(R*sin(a),y,R*cos(a),.988,.893,b*hue.r,b*hue.g,b*hue.b)
       if(i){
         const v=u+(j+1===steps?1-steps:1)
         w.tri(u-steps,v-steps,u);w.tri(u,v-steps,v)
       }
     }
   }
   if(!k.eco){
     // The caption follows the conical slope. Keep its whole footprint
     // above the cast surface by the depth of the raised enamel band.
     const d=.625
     for(let j=0;j<=16;j++){
       const a=d*(j/8-1),u=.017+.9*j/16
       for(let i=0;i<2;i++){
         const r=.238-.033*i,y=.862+(.244-r)*.026/(.212-mouth)
         const b=w.put(r*sin(a),y,r*cos(a),u,1.-(38.3+39*index-i*36)/128,
           hue.set(shell).r*1.207,hue.g*1.207,hue.b*1.207)
         if(i&&j){w.tri(b-3,b-1,b);w.tri(b-3,b,b-2)}
       }
     }
   }
   w.flush(surface)
 }
 // The no-footfall side of the long rail. Old elm roots disappear into
 // irregular mulch rings and flecks of clover, with grass seed heads
 // catching the sun along the unmown strip. The open lawn stays low.
 function* vergeMaterial(k){
   const {T}=k,c=document.createElement('canvas')
   const s=k.eco?128:192
   c.width=c.height=2*s
   const g=c.getContext('2d'),r=rand(6482)
   g.scale(s/192,s/192)
   for(let i=0;i<4;i++){
     g.save();g.translate(192*(i%2),192*(i>>1))
     g.beginPath();g.rect(3,3,186,186);g.clip()
     if(i===3){
       g.fillStyle='#795f41';g.fillRect(0,0,192,192)
       const chips=['#996f4f','#8d724d','#a68857','#746444','#7a6746','#6c5438','#624d34','#726045','#49382b']
       for(let j=0;j<1741;j++){
         if(j%347===0)yield
         const x=r()*192,y=r()*192,a=TAU*r(),l=.97+8*r()
         g.fillStyle=chips[9*r()|0];g.beginPath()
         g.ellipse(x,y,l,1.19+1.643*r(),a,0,TAU);g.fill()
         g.strokeStyle=r()<.5?'#d6a76454':'#21160791'
         g.lineWidth=.637
         g.beginPath();g.moveTo(x-l*sin(a),y-l*cos(a))
         g.lineTo(x+l*sin(a),y+l*cos(a));g.stroke()
       }
     }else for(let j=0;j<(i===2?62:104);j++){
       if(j%28===0)yield
       const blade=i!==2,seed=i===1&&j%13===1
       const u=j*.82419,v=sin(4.13*u)
       const x0=96+v*(37*r()+11),y0=191
       const x=96+v*(32+r()*56),y=seed?18+25*r():68+104*r()-46*r()
       const stalk=seed?'#959039':j%5?'#708642':'#485c28'
       g.beginPath();g.moveTo(x0,y0)
       g.quadraticCurveTo(x0+r()*20-10,y-11*r(),x,y)
       if(blade&&!seed){
          const b=r()*3+1
          g.quadraticCurveTo(x0+b+9*r(),y+7,x0+b*.643,y0)
          g.closePath()
          g.fillStyle=['#89a14e','#a0ae54','#53692e','#43532a','#5c742f','#7d8538'][j%6]
          g.fill()
       }else{
          g.strokeStyle=stalk;g.lineWidth=.943;g.stroke()
       }
       if(seed)for(let l=0;l<9;l++){
          const side=l%2?1:-1
          g.fillStyle=l%3?'#b49e61':'#dbbd72'
          g.beginPath();g.ellipse(x+side*1.4,y+1.83*l,1.15,3.61,side*.58,0,TAU);g.fill()
       }
       if(!blade){
         for(let l=0;l<3;l++){
           const angle=TAU*l/3+.977*u,radius=4+3.41*r()
           g.fillStyle=l===0?'#728b38':l===1?'#576e34':'#9da659'
           g.beginPath()
           g.ellipse(x+radius*sin(angle),y+radius*cos(angle),radius,radius*.617,-angle,0,TAU)
           g.fill()
         }
         if(j%7===0){
           g.fillStyle='#efe6bf'
           for(let b=0;b<6;b++){
             g.beginPath();g.arc(x+2*sin(b),y+2*cos(b),1.96,0,TAU);g.fill()
           }
         }
       }
     }
     g.restore();yield
   }
   const map=new T.CanvasTexture(c)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=3
   const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.297,
     alphaToCoverage:!k.eco,side:T.DoubleSide,emissive:0x090b07})
   mat.name='The Mall · elm root beds'
   mat.customProgramCacheKey=()=>'ElmVerge2'
   mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        // Lift the grass normals towards the sky. Suppress dark texture
        // fringes where the mipmap includes the transparent leaf margin.
        if(vMapUv.x<.5||vMapUv.y>.5){
          normal=normalize(normal+viewMatrix[1].xyz*.899);
          diffuseColor.rgb*=vec3(1.092,1.124,1.078)/max(.528,diffuseColor.a);
        }else{
          float edge=smoothstep(.129,.209,length(vMapUv-vec2(.75,.25)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.118,.129,.046),edge*.723);
        }
      `)
   }
   mat.userData.noShadow=true
   k.shared.elmFloor=mat
 }
 function* elmFloor(k){
   if(!k.shared.elmFloor)yield* vergeMaterial(k)
   const w=reliefWriter(k,true),r=rand(762125),eco=k.eco
   const surface=(x,z)=>base(x,z)-.173
   function point(x,y,z,t,u,v,g,warm=1){
     return w.put(x,y,z,(t%2+.043+.914*u)*.5,1.-((t>>1)+.957-.914*v)*.5,g*warm,g,g*(1.841-.81*warm))
   }
   function tuft(x,z,W,H,t,shade){
     const a=r()*TAU,y=surface(x,z)-.036
     for(let j=0;j<(eco?1:2);j++){
       const b=a+j*1.435,dx=.5*W*cos(b),dz=.5*W*sin(b)
       const lean=(r()-.5)*W*.198,tilt=.139*H*sin(b),U=.652+.317*r(),warm=.874+.227*r()
       const i=point(x-U*dx,y,z-U*dz,t,0,0,shade*.374,warm)
       point(x+U*dx,y,z+U*dz,t,1,0,shade*.408,warm)
       point(x+dx-lean*sin(b),y+H+tilt,z+dz+lean*cos(b),t,1,1,shade,warm)
       point(x-dx-lean*sin(b),y+H-tilt,z-dz+lean*cos(b),t,0,1,shade*1.136,warm)
       w.tri(i,i+1,i+2);w.tri(i,i+2,i+3)
     }
   }
   for(const {x,z,size,yaw} of elms){
     if(z<232.62||z>498||abs(x)>14||abs(z-410)<4.81||abs(z-480)<3.821)continue
     yield
     const n=eco?13:21,width=(1.224+.577*r())*size
     const root=surface(x,z)
     const center=point(x,root+.076,z,3,.5,.5,.569)
     for(let j=0;j<3;j++){
       const distance=[.49,.86,1.043][j]
       for(let i=0;i<n;i++){
         const t=i*TAU/n,shard=sin(7*t-yaw)+.72*cos(3*t+yaw)
         const reach=width*distance*(.961+.142*shard)
         const u=x+reach*sin(t),v=z+reach*cos(t)*.871
         const H=surface(u,v)+[.069,.021,-.062][j]+.016*shard
         const b=point(u,H,v,3,.5+.445*sin(t)*distance,.5+.445*cos(t)*distance,
             (.856+.23*r()+.136*shard)*(j===0?.819:1.03),.93)
         const next=i===n-1?b-n+1:b+1
         if(!j)w.tri(center,b,next)
         else{w.tri(b-n,b,next);w.tri(b-n,next,next-n)}
       }
     }
     for(let i=0;i<(eco?18:41);i++){
       const t=i*2.399+sin(1.739*i),radius=width*(.864+.491*r()+.198*sin(t*3.421))
       const X=x+sin(t)*radius
       if(abs(X-drift(z))<6.875)continue
       tuft(X,z+.883*cos(t)*radius,.346+.4*r(),.124+.156*r(),i%4===0?2:i%2,.948+.406*r())
     }
   }
   for(let s of sides)for(let [a,b] of runs){
     for(let z=a+.43;z<b-.682;z+=.51+.428*r()){
       if(r()<.125)yield
       const j=.644+.462*cos(z*.47)+.119*sin(z*1.882)
       const x=drift(z)+s*(6.936+.556*r())
       if(j<.394)continue
       for(let u=0;u<(eco?2:5);u++){
         const t=z+.38*sin(u*2.33)
         tuft(x+s*u*r()*.32,t,.541+.298*r(),.179+j*(.114+.126*r()),u%3,.96+.396*r())
       }
     }
   }
   w.flush(k.shared.elmFloor)
 }
 // A small green conservation notice fixed to the rail. Reserve the
 // clear section of fence above the back slats. The bolts align with
 // the two retaining straps visible from the lawn.
 function elmNotice(k,x,y,z,s){
   const {T,box,group}=k
   const paint=k.shared.mallElmNotice||=new T.MeshStandardMaterial({
     map:k.tex(512,352,c=>{
       const shade=c.createLinearGradient(0,0,0,352)
       shade.addColorStop(0,'#58a03b');shade.addColorStop(.71,'#40922e');shade.addColorStop(1,'#397533')
       c.fillStyle=shade;c.fillRect(0,0,512,352)
       c.fillStyle='#fbfaf6';c.font='bold 53px Arial'
       c.fillText('Protect the',38,74)
       c.fillText('American elm',38,131)
       c.font='37px Arial';c.fillText('Please keep out',38,196)
       c.fillRect(38,225,436,2)
       c.font='bold 22px Arial'
       c.fillText('Central Park',39,269);c.fillText('Conservancy',39,293)
       c.font='bold 21px Arial';c.fillText('NYC PARKS',345,283)
       // Hand-drawn elm leaf, backlit margin and a central vein.
       c.beginPath();c.moveTo(290,311);c.quadraticCurveTo(311,268,315,247)
       c.bezierCurveTo(331,281,332,298,302,296);c.fill()
       c.beginPath();c.moveTo(299,291);c.quadraticCurveTo(266,278,313,246)
       c.lineTo(299,291);c.fill()
     }),roughness:.536,metalness:.076
   })
   group(x,y,z,-s*PI/2,()=>{
     const w=.581,h=.399
     for(const t of sides){
       box(t*.247,1.094,-.019,.024,.444,.021,0x24322e)
       for(const l of sides){
         box(t*.247,1.159+l*.156,-.012,.058,.023,.048,0x4b5551)
         k.rod(t*.247,1.159+l*.156,.041,t*.247,1.159+l*.156,.056,.007,0xc8c9b8,6)
       }
     }
     box(0,1.159,.034,w+.005,h+.004,.024,0x253a2c)
     k.add(k.shared.elmPlate||=new T.PlaneGeometry(w,h),paint,new T.Matrix4().makeTranslation(0,1.159,.049))
   })
 }
 function* furniture(k,lod,m){
   const {T,box,group}=k
   const green=0x2c543d,post=0x24322e
   const frame=new T.Matrix4(),plaqueFrame=new T.Matrix4()
   const rows=[[],[],[]]
   const slats=lod?null:[seatBoards(T,false,4),seatBoards(T,true,2),seatBoards(T,true,1)]
   const shortened=lod?null:seatBoards(T,false,3)
   const trim=lod?null:[seatBoards(T,true,2,true),seatBoards(T,true,1,true)]
   const bands=lod?[]:[new T.BoxGeometry(.042,.252,1),new T.BoxGeometry(.042,.252,1)]
   for(let band of bands){
      const a=band.attributes.uv,p=band.attributes.position
      for(let i=0;i<a.count;i++)a.setXY(i,(p.getZ(i)+.5)*(band===bands[1]?4:8),p.getY(i)/.252+.5)
      band.rotateZ(-.11);band.translate(.222,.806,0)
   }
   function* line(x,z,w,d,s,decorative){
     const len=hypot(w,d),count=Math.ceil(len/(lod?16:decorative?5.1:8.15))
     const point=t=>[x+t*w,z+t*d],turn=s<0?PI:0
     for(let i=0;i<count;i++){
       if(!(i%6))yield
       const [u,v]=point((i+.5)/count),[a,b]=point(i/count),[A,B]=point((i+1)/count)
       const Y0=base(a-(decorative&&w&&!i?.264:0),b),Y1=base(A+(decorative&&w&&i===count-1?.264:0),B)
       const y=(Y0+Y1)*.5,l=len/count,ry=Math.atan2(w,d),slope=(Y1-Y0)/l
       group(u,y+.038,v,ry,()=>{
         if(lod){
           const seat=decorative?0x85715c:green
           box(0,.45,0,.53,.092,l,seat,0,-slope)
           box(s*.28,decorative?.81:.741,0,.08,decorative?.293:.39,l,seat,0,-slope)
           return
         }
         // The two short runs nearest the hillside meet a sharp change
         // in grade. Hinge the slats at the middle casting there so that
         // every foot stays planted and a seated visitor follows the seat.
         const gap=decorative?base(u,v)-y:0
         const hinge=abs(gap)>.032,bend=hinge?gap:0
         // Reuse an unoccupied bench bay beside the existing rail and
         // outside the walks. Its collision strip and the lamp clearances
         // do not change. Installation centres are illustrative.
         const sort=!decorative&&z===234.6&&(s<0?i===0||i===19:i===9)
         const binWidth=2.155
         const Y=p=>slope*p+(1-2*abs(p/l))*bend
         function run(near,far,first,last){
            const gd=(Y(far)-Y(near))/(far-near),q=(near+far)*.5
            const D=far-near-.009
            frame.makeRotationY(turn).scale(new T.Vector3(1,1,D))
            frame.elements[9]=s*gd*D
            frame.setPosition(0,Y(q),q)
            k.add(sort?shortened:slats[decorative?hinge?2:1:0],m.slat,frame)
            if(decorative){
               const left=!w&&!i&&first?.227:0,right=!w&&i===count-1&&last?.227:0
               const len=D-left-right,offset=q+(left-right)*.5
               frame.makeRotationY(turn).scale(new T.Vector3(1,1,len))
               frame.elements[9]=s*gd*len
               frame.setPosition(0,Y(offset),offset)
               k.add(trim[hinge?1:0],m.slat,frame)
               k.add(bands[hinge?1:0],m.bloom,frame)
            }
         }
         if(hinge){
            run(-l*.5,0,true,false);run(0,l*.5,false,true)
         }else if(sort){
           run(-l*.5+binWidth,l*.5,true,true)
           for(let q=0;q<3;q++){
             const p=-l*.5+.391+.661*q
             group(-.042*s,base(u+p*w/len,v+p*d/len)-y,p,-s*PI/2,()=>parkRecycling(k,q))
           }
         }else run(-l*.5,l*.5,true,true)
         const n=decorative?2:4
          // A few groups use the farther bays of these long benches.
          // Keep the shorter, hinged Concert Ground seating unchanged.
          const occupancy=sin(1.681*u+3.29*v)
          const farBay=!decorative&&occupancy<-.346
          if(k.frame&&k.parent?.userData&&(occupancy>.534||farBay)){
           const frame=k.frame().elements,slots=k.parent.userData.diners??=[]
            const pair=farBay?cos(5.89*u-2.13*v)>.117:cos(4.27*u+.381*v)<.21
            const bay=farBay?(sin(u*1.49-v*2.871)>0?2:3):0
           for(let j=0;j<(pair?2:1);j++){
              const sign=j===0?1:-1,p=l*((bay+.55)/n-.5)+(pair?.361*sign:0)
             const a=Math.atan2(frame[8],frame[10])-s*PI/2
             slots.push([frame[12]+p*frame[8],frame[14]+p*frame[10],a-s*.119*sign,
                frame[13]+Y(p),.4695,false,pair?-.48*s*sign:0,pair])
           }
         }
         for(let f=0;f<n+(i===count-1&&(!decorative||!w)?1:0);f++){
           if(decorative&&w&&f===0&&i===0)continue
           const end=f===(sort?1:0)&&(sort||i===0)||f===n
           const p=end&&decorative?(f===0?-1:1)*(l*.5-.244):f===n?l*.5-.076:sort&&f===1?binWidth+.058-.5*l:l*((f+.05)/n-.5)
           const y=Y(p)
           if(sort&&f===0){
             box(s*.461,y+.471,p,.043,1.193,.045,post)
             box(s*.461,y+1.094,p,.075,.067,.075,post)
             continue
           }
           const seatFrame=k.frame().clone().multiply(frame.makeRotationY(turn).setPosition(0,y,p))
           rows[decorative?2:0].push(seatFrame)
           if(!decorative){
              if(end&&!k.eco)rows[1].push(seatFrame)
              if(!k.eco&&f<n&&sin(f*2.31+u*7.1+v*3.687)<.416){
                 const index=abs(round(14*u+7*v+p*11))%8
                 const a=.198,x=.314-.023*cos(a),q=p+.47*l/n
                 plaqueFrame.makeRotationY(-s*PI/2).multiply(frame.makeRotationX(-a))
                 plaqueFrame.setPosition(s*x,.888+.022*sin(a)+slope*q,q)
                 k.add(m.labels[index],m.plaques,plaqueFrame)
              }
              box(s*.461,y+.471,p,.043,1.193,.045,post)
              box(s*.461,y+1.094,p,.075,.067,.075,post)
              if(f===1&&(z===234.6&&(s>0?i%7===4:i%8===2)||z===422.3&&i===(s>0?3:5))){
                const along=p+.871
                elmNotice(k,s*.461,Y(along),along,s)
              }
           }
         }
         if(!decorative)for(let H of [.216,.601,1.026])box(s*.461,H,0,.035,.036,l-.005,post,0,-slope)
       })
     }
   }
   for(let s of sides){
     for(let [a,b] of runs)yield* line(drift(a)+s*5.94,a,drift(b)-drift(a),b-a,s,false)
     for(let [a,b] of lawns){
       for(let x of [5.96,14.64,20.96,29.39])yield* line(.34+x*s,a,0,b-a,x===5.96||x===20.96?s:-s,true)
       for(let q of [10.3,25.175])for(let z of [a,b]){
          const W=q===10.3?8.169:7.919
          yield* line(.34+s*q-W*.5,z,W,0,z===a?-1:1,true)
       }
     }
     if(lod)continue
     for(let z of [128,166,191.8,230,253,285,317,349,381,405.2,425,456,490]){
       yield
       const x=drift(z)+s*(z<232?6.36:6.92)
       mallLamp(k,x,z,base(x,z),!k.eco&&z>=230)
     }
   }
   for(let j=0;j<rows.length;j++){
      if(!rows[j].length)continue
      yield
      const g=benchPost(T,j,k.eco)
      const finish=k.shared.mallSeatPosts||=new T.MeshStandardMaterial({vertexColors:true,roughness:.461,metalness:.247})
      const inst=new T.InstancedMesh(g,finish,rows[j].length)
      inst.name=j===2?'Concert Ground cast posts':'Literary Walk seat hardware'
      inst.castShadow=!k.eco;inst.receiveShadow=true;inst.matrixAutoUpdate=false
      rows[j].forEach((q,i)=>inst.setMatrixAt(i,q))
      inst.computeBoundingSphere()
      g.addEventListener('dispose',()=>inst.dispose())
      k.parent.add(inst)
   }
 }
 function* pergola(k,lod,m){
   const {T,box,rod}=k,{timber,wisteriaLeaves}=m
   const near=!lod,r=rand(149713),iron=0x2a352e,wood=near?timber:0x826d53
   const deckAt=z=>base(centre,z)+2.784
   const shoots={P:[],U:[],C:[],I:[]}
   function spray(i,x,y,z,w,h,az,tilt,tone){
      const {P,U,C,I}=shoots,k=P.length/3
      const dx=w*cos(az)*.5,dz=-w*sin(az)*.5
      const u=h*sin(az)*sin(tilt),v=h*cos(az)*sin(tilt),d=-h*cos(tilt)
      const l=tone*(i===2?.957:.787)
      for(let j=0;j<=2;j++){
         const t=j*.5
         for(let s of sides){
           const X=x+s*dx+t*u,Y=y+t*d-(j===1?.073:0),Z=z+s*dz+t*v
           P.push(X,Y,Z)
           U.push((i%3+(s===1?.994:.006))/3,1-(Math.floor(i/3)+t*.987+.007)*.5)
           const q=l+.157*t
           C.push(q*.923,q*(i===2?1:1.073),q)
         }
         if(j){const n=k+2*j;I.push(n-2,n-1,n,n,n-1,n+1)}
      }
   }
   function trellisPost(X,z,climber){
      const u=deckAt(z),y=base(X,z),h=u-y
      box(X,y+h*.5-.157,z,.228,h+.297,.236,wood)
      if(!near)return
      box(X,u-.236,z,.272,.086,.277,wood)
      box(X,y+.073,z,.243,.144,.248,0x524c3b)
      if(!climber)return
      // Old twisted stems wind around the square posts and split out
      // beneath the two headers. The thin root drops into the bank.
      const p=[],uv=[],idx=[],K=k.eco?9:14,N=5
      const a=r()*TAU,sign=r()>.5?1:-1
      for(let j=0;j<=K;j++){
         const t=j/K,theta=a+sign*8.91*t,dist=.176+.034*sin(14*t)+.293*t**5
         const x=X+dist*sin(theta),S=z+dist*cos(theta)
         const radius=(.122-.076*t)*(1+.153*cos(t*51.8))
         for(let i=0;i<N;i++){
           const b=TAU*i/N+t*4.286
           p.push(x+radius*cos(b),y-.28+(h+.537)*t,S+radius*sin(b))
           uv.push(i*.086,t*(h+.537))
           if(j){
             const k=j*N+i,l=j*N+(i+1)%N
             idx.push(k-N,k,l-N,l-N,k,l)
           }
         }
         if(j===K){
            for(let s of sides)rod(x,u+.22,S,x+s*.827,u+.293,S+s*.726,.044,0x57412e,4)
            spray(0,x,u+.343,S,.949,.718,theta,.738,.763)
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals();k.add(g,timber)
   }
   function bench(s,a,b){
     const z=(a+b)*.5,x=centre+s*2.214,y=base(x,z)+.054
     const d=min(b-a-.646,2.343),green=0x284639
     if(!near){box(x,y+.427,z,.496,.074,d,green);return}
     for(let i=0;i<4;i++){
       const tint=i===1?0x335642:i===2?0x264636:green
       box(x+(i-1.5)*.123,y+.447,z,.111,.045,d,tint)
       if(i<3)box(x+s*(.236+i*.027),y+.592+i*.114,z,.038,.107,d,tint,0,0,-s*.199)
     }
     for(let t of sides){
       const Z=z+t*(d/2-.201),foot=base(x,Z)
       box(x,y+.389,Z,.583,.068,.048,iron)
       box(x+s*.253,y+.604,Z,.045,.522,.049,iron,0,0,-s*.19)
       for(let u of sides){
         const h=.368+y-foot
         box(x+u*.189,foot+h*.5,Z,.049,h,.045,iron,0,0,u*.132)
       }
       // Curved cast-iron hand grips, side stays and narrow arm plates.
       const U=x-.191*s,B=x+.223*s
       box(x-.007*s,y+.669,Z,.433,.038,.063,iron)
       rod(U,y+.445,Z,U-.077*s,y+.545,Z,.021,iron,5)
       rod(U-.077*s,y+.545,Z,U-.058*s,y+.617,Z,.022,iron,5)
       rod(U-.058*s,y+.617,Z,U+.026*s,y+.672,Z,.022,iron,5)
       box(B,y+.503,Z,.041,.303,.046,iron,0,0,-s*.115)
     }
     if(!k.eco){
       const frame=new T.Matrix4().makeRotationY(-s*PI/2)
       frame.setPosition(x+s*.233,y+.706,z+.146)
       k.add(m.labels[abs(round(z*19+x))%8],m.plaques,frame)
     }
     if((round(z*7)+s)%5===0&&k.parent?.userData){
       const f=k.frame().elements
       ;(k.parent.userData.diners??=[]).push([f[12]+f[0]*x+f[8]*z,f[14]+f[2]*x+f[10]*z,
          Math.atan2(f[8],f[10])-s*PI/2,y,.469,false,0,false])
     }
   }
   for(let j=0;j<trellis.length;j++){
     yield
     const a=trellis[j],b=trellis[j+1],h=deckAt(a),end=flare(a)
     for(let s of sides){
       trellisPost(centre+2.676*s,a,(j*7+s+1)%3!==0)
       if(end>.8)trellisPost(centre+s*(2.676+end),a,false)
       if(seat(j,s))bench(s,a,b)
     }
     if(!b)continue
     const H=deckAt(b),slope=Math.atan2(H-h,b-a),length=hypot(H-h,b-a)
      // End each run under its crossbeam. The top and both sides of two
      // adjacent timbers otherwise lie on the same plane for 31 mm.
      // Two older trunks come up through the outer course of the
      // pergola. Frame each opening with short trimmers and return the
      // longitudinal beams to the next clear pair of hangers.
      const trunk=j===4?[53.109,155.845,1]:j===12?[46.93,184.651,-1]:null
      const lift=z=>h+(H-h)*(z-a)/(b-a)
      function spanBeam(x,y,w,d,u,v){
         const z=(u+v)*.5,l=length*(v-u)/(b-a)
         box(x,lift(z)+y,z,w,l-.016,d,wood,0,PI/2-slope)
      }
      function header(x,y,w,d){
         if(trunk&&abs(x-trunk[0])<.493+w*.5){
           spanBeam(x,y,w,d,a,trunk[1]-.566)
           spanBeam(x,y,w,d,trunk[1]+.566,b)
         }else spanBeam(x,y,w,d,a,b)
      }
      if(trunk){
         const [x,z,s]=trunk
         spanBeam(x-.772*s,-.095,.146,.307,z-.665,z+.665)
         for(let t of sides){
            const v=z+t*.609
            box(x-.236*s,lift(v)+.066,v,1.263,.103,.125,wood)
            if(near){
               box(x-.778*s,lift(v)-.094,v,.157,.273,.094,iron)
               rod(x-.915*s,lift(v)-.068,v,x-.699*s,lift(v)-.068,v,.019,iron,5)
            }
         }
      }
     for(let s of sides){
        const x=centre+2.676*s
        if(near){
          for(let q of [-.152,.152])header(x+q,-.09,.096,.303)
          rod(x-.232,h-.096,a,x+.232,h-.096,a,.018,iron,5)
        }else header(x,-.08,.287,.314)
     }
     const pitch=near?4:2
     for(let q=0;q<pitch;q++){
        const t=q/pitch,S=a+(b-a)*t,Y=h+(H-h)*t
        const w=7.596+flare(S)*2
        const cut=trunk&&abs(trunk[1]-S)<.59?
          max(0,w*.5-abs(trunk[0]-centre)+.71):0
        box(centre-(cut?trunk[2]*cut*.5:0),Y+.176,S,.222,w-cut,.127,wood,0,0,PI/2)
     }
     if(near)for(let u=-6;u<=6;u++)header(centre+u*.547,.325,.111,.096)
     if(near){
       // The older lateral stems travel across several rafters.
       for(let s of sides){
         const aX=centre+s*2.681,bX=centre+s*(.382+.927*r())
         let root=[aX,h+.171,a]
         for(let n=1;n<=5;n++){
           const t=n/5,S=a+(b-a)*t,V=h+(H-h)*t+.241+.084*cos(n*1.58)
           const x=aX+(bX-aX)*t+.231*sin(PI*3*t)
           const end=[x,V,S]
           rod(...root,...end,.071-.041*t,0x584330,4)
           if(n%2===0)spray(j%4===1&&n===4?2:1,x,V,S,.811+r()*.487,.496+r()*.533,n*.79+s*r(),.31+r()*.71,.972)
           root=end
         }
       }
       if(j>=4&&j<16&&j!==15){
         const x=53.152
         for(let [lo,hi]of j===4?[[a,trunk[1]-.409],[trunk[1]+.401,b]]:[[a,b]]){
           const y=base(x,lo)+.018,Y=base(x,hi)+.018
           const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv,p=g.attributes.position
           for(let n=0;n<p.count;n++){
             const t=uv.getX(n),top=uv.getY(n)
             p.setXYZ(n,x,y+(Y-y)*t+top*.231,lo+(hi-lo)*t)
             uv.setX(n,t*round((hi-lo)/.558))
           }
           g.computeVertexNormals();k.add(g,m.edgingLoops)
         }
       }
     }
     const n=near?(k.eco?20:35):9
     for(let q=0;q<n;q++){
        const t=(q+r())/n,S=a+(b-a)*t,Y=h+(H-h)*t
        const X=centre+(r()-.5)*(6.991+flare(S)*1.74)
       const drape=q%5===1,kind=drape?(q%10===1&&(q+j)%3!==0?2:q%2):3+(q%3)
       const w=(near?1.67:2.86)*(.733+.568*r()),v=drape?.737+r()*.744:near?1.611:2.153
       spray(kind,X,Y+.287+.358*r(),S,w,v,r()*TAU,drape?.106+r()*.564:1.44+r()*.666,.67+.497*r())
     }
   }
   const {P,U,C,I}=shoots,g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
   g.computeVertexNormals();k.add(g,wisteriaLeaves)
 }
 function shellGardens(k){
   if(!window.CityBotanical)return
   const beds=window.CityBotanical(k,{name:'Concert Ground · slopes',seed:1371,fine:false})
   const rnd=rand(5821)
   function bush(x,z,w,h,type='laurel'){
      const margin=.756*w
      if(x>46.51-margin||x<32.81+margin||abs(z-stageZ)<1.918+margin||
         hypot(x-stageX,z-stageZ)<ringOut+.411+margin)return
      const y=base(x,z)
      const sink=max(.063,(y-base(x-.347*w,z))*.89,abs(y-base(x,z-.355*w))*.746)
      beds.add(type,x,y-sink,z,w,h+sink)
   }
   for(let s of sides){
     for(let i=0;i<33;i++){
        const t=i/33,a=.163+t*1.171+.016*sin(i*51)
        const radius=12.125+1.878*rnd()
        const x=stageX+radius*sin(a),z=stageZ+s*radius*cos(a)
        const width=1.457+rnd()*1.233
        bush(x,z,width,.905+rnd()*1.535)
        if(i%3===0)bush(stageX+11.469*sin(a),stageZ+s*11.469*cos(a),.624+rnd()*.332,.58+rnd()*.407,'grass')
     }
     for(let i=0;i<17;i++){
       let z=stageZ+s*(3.338+i*1.292)
       let x=44.391-.683*rnd()
       bush(x,z,1.682+.795*rnd(),1.082+.91*rnd())
       bush(x+1.203,z+rnd()*.628,.651+rnd()*.336,.42+rnd()*.496,'grass')
     }
   }
   beds.flush()
 }
 function* terrace(k,lod,m){
   const grass=window.Landmarks.bethesda?.bankMaterial?.(k,!lod)??0x707f47
   const step=lod?2.04:1.37
   function axis(stops){
     const values=[]
     for(let i=1;i<stops.length;i++){
        const a=stops[i-1],d=stops[i]-a,n=Math.ceil(d/step)
        for(let j=0;j<n;j++)values.push(a+d*j/n)
     }
     values.push(stops[stops.length-1])
     return values
   }
   const xs=axis([-6.34,-4.934,5.472,6.914,14.272,15.72,20.44,21.98,28.97,30.48,32.81,42.86,46.51,53.02,57.82])
   const zs=axis([132.5,133.14,138.37,146.001,149.49,152.181,163.16,166.2,168.37,177.698,181.022,191.1,192.3,193.34,195.24,196.4,202.471,206.1])
   function surface(x,z){
      if(x>=46.51&&x<=53.02)return m.gravel
      if(x>53.02&&(z>=193.34&&z<=196.4||z>=149.49&&z<=152.181))return m.path
      if(x>42.86&&abs(z-stageZ)<1.662)return m.hex
      if(x>32.81&&x<33.63&&abs(z-stageZ)<10.71)return m.hex
      if(x>32.81)return grass
      if(z>=166.2&&z<=192.3)return m.hex
      if(z>=133.14&&(z<=163.16||z>=195.24)){
        if(x>6.914&&x<14.272||x>21.98&&x<28.97)return grass
      }
      if(x< -4.934||x>=5.472&&x<=30.48)return m.hex
      return m.path
   }
   const groups=new Map()
   for(let i=1;i<xs.length;i++){
     const x=xs[i-1],u=xs[i]
     for(let j=1;j<zs.length;j++){
       const z=zs[j-1],v=zs[j],mat=surface((x+u)/2,(z+v)/2)
      if(!groups.has(mat))groups.set(mat,{p:[],uv:[],idx:[],seen:new Map(),color:[]})
      const {p,uv,idx,seen,color}=groups.get(mat)
       const put=(a,b)=>{
          const key=a*128+b
          if(seen.has(key))return seen.get(key)
          const h=p.length/3,Z=zs[b],X=a?xs[a]:-6.54+drift(Z)
          const ramp=mat===m.hex&&X>=42.86&&X<46.51&&abs(Z-stageZ)<1.667
          p.push(X,(ramp?natural(X,Z):base(X,Z))+.045,Z)
          if(mat===grass)uv.push(min(abs(X-32.81),abs(X-46.51),abs(X-53.02),abs(Z-192.3),abs(Z-166.2)),Z)
          else uv.push(X,Z)
          if(mat===m.gravel){
            const edge=abs(X-centre),open=ease(2.897,1.354,edge)
            const worn=.74+.346*open+.051*sin(.39*Z+.87*X)
            color.push(worn,worn*(.997+.033*(1-open)),worn*(1-.107*(1-open)))
          }
          seen.set(key,h);return h
       }
       const a=put(i-1,j-1),b=put(i-1,j),c=put(i,j),d=put(i,j-1)
       idx.push(a,b,c,a,c,d)
     }
     if(i%4===0)yield
   }
   for(let [mat,{p,uv,idx,color}] of groups){
     const g=new k.T.BufferGeometry()
     if(color.length)g.setAttribute('color',new k.T.Float32BufferAttribute(color,3))
     g.setAttribute('position',new k.T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2));g.setIndex(idx)
     g.computeVertexNormals();k.add(g,mat)
     yield
   }
 }
 function shell(k,lod,m){
   const {T,box,rod,group}=k,near=lod===0,fine=near&&!k.eco
   const {limestone,ashlar,shellShade,carving}=m,N=near?48:20
   const phases=k.phases||((...jobs)=>{for(let fn of jobs)fn()})
   // Position, metric UV and local ambient brightness per corner. Keeping
   // the reveal faces separate preserves the sharp cast edges.
   const relief=reliefWriter(k,true),slab=reliefWriter(k,false)
   function draw(mat,fn){
     const buf=mat.vertexColors?relief:slab
     function put(q){
       const x=q[0],y=q[1],z=q[2],l=q[5]??1
       return buf.put(x,y,z,q[3]??x+.267*z,q[4]??y,l,l,l)
     }
     fn((a,b,c,d)=>{
       const i=put(a)
       put(b);put(c);buf.tri(i,i+1,i+2)
       if(d){put(d);buf.tri(i,i+2,i+3)}
     })
     buf.flush(mat)
   }
   const polar=(r,a,y)=>[r*sin(a),y,-r*cos(a),r*a,y]
   const outer=ringIn-.128
   function dais(){
     draw(limestone,q=>{
       for(let j=0;j<N;j++){
         const at=t=>[5.693*sin(t),0,-5.693*cos(t),5.693*sin(t),-5.693*cos(t)]
         q([0,0,0,0,0],at(PI*((j+1)/N-.5)),at(PI*(j/N-.5)))
       }
     })
     box(0,-1.132,.035,15.03,2.116,.798,ashlar)
     box(0,-.101,.263,15.223,.202,.526,limestone)
     box(0,-.257,.409,15.139,.108,.159,limestone)
     box(0,-1.168,.335,15.253,.116,.348,limestone)
     if(near){
       for(let j=-6;j<=6;j++)box(1.122*j,-.1,.528,.009,.202,.009,0x726455)
       for(let j of [-4,-2,2,4]){
          const x=1.1219*j
          box(x,-.473,.44,.125,.078,.017,0x726754)
          box(x,-.473,.454,.092,.056,.014,0x2b2924)
          if(fine)for(let i=-1;i<=1;i++)box(x+i*.024,-.473,.462,.009,.055,.007,0x857964)
       }
     }
     // A working passage through the rear stone drum. Leave the
     // bronze service door open against its return for stage access.
     for(let r of [opening,outer]){
       const outside=r===outer,top=outside?spring+.263:spring
       draw(outside?ashlar:shellShade,q=>{
         const first=Math.asin(service/r)
         for(let s of sides)for(let j=0;j<N/2;j++){
           const at=i=>s*(first+(PI/2-first)*i*2/N)
           const a=at(j),b=at(j+1)
           q(polar(r,a,-1.83),polar(r,b,-1.83),polar(r,b,top),polar(r,a,top))
         }
         for(let j=0;j<4;j++){
           const a=first*(.5*j-1),b=a+.5*first
           q(polar(r,a,portalTop),polar(r,b,portalTop),polar(r,b,top),polar(r,a,top))
         }
       })
     }
     draw(limestone,q=>{
       for(let j=0;j<N;j++){
         const a=PI*(j/N-.5),b=a+PI/N
         q(polar(outer,a,spring+.262),polar(outer,b,spring+.262),polar(6.348,b,spring+.262),polar(6.348,a,spring+.262))
       }
     })
     const innerLip=Math.sqrt(opening*opening-service*service),length=outer-innerLip+.033
     const doorZ=-innerLip-length/2
     box(0,-.126,doorZ,1.477,.251,length,limestone)
     box(0,portalTop+.163,doorZ,1.56,.347,length,shellShade)
     for(let s of sides){
       box(s*.784,1.061,doorZ,.186,2.411,length,shellShade)
       box(s*.77,1.133,-innerLip+.067,.144,2.298,.147,limestone)
       box(s*.774,1.133,-outer-.017,.147,2.31,.138,limestone)
       box(s*.674,1.11,-innerLip+.01,.058,2.253,.107,0x372f26)
     }
     box(0,2.341,-innerLip+.069,1.707,.157,.166,limestone)
     box(0,2.341,-outer-.012,1.709,.154,.158,limestone)
     box(0,2.227,-innerLip+.01,1.361,.065,.118,0x392f28)
     const door=k.shared.naumburgDoor||=(()=>{
       const hinge=new T.Vector3(-.644,1.128,-5.264).applyMatrix4(k.frame())
       const material=new T.MeshStandardMaterial({map:limestone.map,color:0x45392f,roughness:.53,metalness:.248})
       material.userData.noShadow=true
       material.customProgramCacheKey=()=>'NaumburgBackstage'
       // Let visitors approach the service door from either side.
       // A camera-relative hinge keeps the shell static in every other
       // pass and imposes no permanent per-frame animation work.
       material.onBeforeCompile=shader=>{
          shader.uniforms.hinge={value:hinge}
          shader.vertexShader='uniform vec3 hinge;\n'+shader.vertexShader
             .replace('#include <beginnormal_vertex>',`
               #include <beginnormal_vertex>
               float swing=1.57079*(1.-smoothstep(2.511,5.39,distance(cameraPosition,hinge)));
               mat2 turn=mat2(cos(swing),-sin(swing),sin(swing),cos(swing));
               objectNormal.xz=turn*objectNormal.xz;
             `)
             .replace('#include <begin_vertex>',`
               #include <begin_vertex>
               transformed.xz=hinge.xz+turn*(transformed.xz-hinge.xz);
             `)
       }
       return material
     })()
     box(0,1.116,-5.29,1.284,2.208,.066,door)
     if(near)for(let d of sides){
       for(let y of [.55,1.626]){
          box(0,y,-5.29+d*.043,1.094,.926,.032,door)
          box(0,y,-5.29+d*.064,.978,.805,.021,door)
          for(let t of sides)box(.456*t,y,-5.29+d*.081,.026,.76,.021,door)
       }
       rod(.535,.932,-5.29+d*.081,.535,.932,-5.29+d*.134,.034,door,7)
       rod(.535,.932,-5.29+d*.134,.367,.932,-5.29+d*.134,.019,door,7)
     }
   }
   // The coffer bays shrink with the latitude of the half dome. Each
   // octagon stands proud of a continuous backing and returns twice to
   // the darker centre. No cross-bracing through the acoustic shell.
   function cap(r,a,b,l=1){
     const x=r*sin(a)*cos(b),z=-r*cos(a)*cos(b)
     return [x,spring+r*sin(b),z,x,z,l]
   }
   function vault(){
     for(let outside of [true,false])draw(carving,q=>{
       const n=near?16:7,r=outside?6.523:opening
       for(let j=0;j<n;j++)for(let i=0;i<N;i++){
         const a=PI*(i/N-.5),d=PI/N,b=PI*.5*j/n,v=PI*.5/n
         const point=(a,b)=>cap(r,a,b,outside?1:.776-.141*cos(a)*cos(b))
         q(point(a,b),point(a+d,b),point(a+d,b+v),point(a,b+v))
       }
     })
     draw(limestone,q=>{
       for(let i=0;i<N;i++){
         const a=PI*(i/N-.5),b=a+PI/N
         for(let [lo,hi,r] of [[-.133,-.081,opening-.021],[-.078,.021,opening-.066],[.022,.043,opening-.04]])
           q(polar(r,a,spring+lo),polar(r,b,spring+lo),polar(r,b,spring+hi),polar(r,a,spring+hi))
       }
     })
     if(!near)return
     // A round plaster field and rings of moulding top the octagons.
     draw(carving,q=>{
       const profile=[[1.101,0,.675],[1.112,.044,.902],[1.132,.046,.863],[1.14,.027,.674],
         [1.153,.033,.759],[1.158,.074,.976],[1.171,.068,.875],[1.197,-.021,.573]]
       const edge=(i,t)=>cap(opening-profile[i][1],t,profile[i][0],profile[i][2])
       for(let i=1;i<profile.length;i++)for(let j=0;j<N;j++){
          const a=PI*(j/N-.5),b=a+PI/N
          q(edge(i-1,a),edge(i-1,b),edge(i,b),edge(i,a))
       }
     })
     rod(0,spring+opening-.176,-.812,0,spring+opening-.011,-.812,.107,0x473c30,16)
     const bands=[.021,.232,.434,.621,.799,.968,1.117]
     phases(...[13,14,13,12,11,10].map((count,j)=>function coffers(){
       draw(carving,q=>{
         const b=.5*(bands[j]+bands[j+1]),db=bands[j+1]-bands[j]
         for(let i=0;i<count;i++){
           const a=PI*((i+.5)/count-.5),da=min(PI/count,db/cos(b)*1.007)
           const shade=.836-.173*cos(a)*cos(b)
           function corner([s,h,l],k){
             const t=(k+.5)*PI/4
             return cap(opening-h,a+da*s*sin(t),b+db*s*cos(t),l*shade)
           }
           const steps=fine?[[.503,-.049,.65],[.489,.017,.84],[.443,.04,1.17],[.408,.008,.69],
             [.342,.022,.95],[.328,.053,1.17],[.292,.065,1.01],[.263,-.011,.588]]:
             [[.495,-.03,.72],[.451,.038,1.08],[.361,.028,.75],[.313,.063,1.16],[.264,-.015,.431]]
           for(let h=1;h<steps.length;h++)for(let k=0;k<8;k++)
             q(corner(steps[h-1],k),corner(steps[h-1],k+1),corner(steps[h],k+1),corner(steps[h],k))
         }
       })
     }))
   }
   function proscenium(){
     const profile=near?[
       [opening,-.074,.568],[opening,.141,.698],[opening-.013,.306,.883],
       [opening+.019,.341,1],[5.381,.349,.928],[5.407,.408,1.012],
       [5.446,.409,.943],[5.485,.319,.797],[5.683,.338,1.018],
       [5.713,.388,1.06],[5.747,.401,.964],[5.751,.31,.705],[6.064,.31,.934],
       [6.112,.369,1.044],[6.188,.367,.919],[6.202,.287,.604],
       [6.346,.287,.638],[6.366,.41,.784],[6.418,.441,1.03],
       [6.436,.508,.885],[6.51,.528,1.04],[6.597,.511,.995],
       [6.674,.399,.803],[6.674,-.838,.944],[6.418,-1.386,.971]]:
       [[opening,-.034,.696],[opening,.31,.935],[5.49,.357,1],[6.24,.31,.809],
         [6.408,.487,1.12],[6.658,.421,.834],[6.658,-.481,.923],[6.395,-1.413,.97]]
     const n=near?52:24
     draw(carving,q=>{
       const at=([r,v,l],a)=>[r*cos(a),spring+r*sin(a),v,a*r,v+.163*r,l]
       for(let i=0;i<n;i++){
         const a=i*PI/n,b=a+PI/n
         for(let j=1;j<profile.length;j++){
           const r=profile[j-1],s=profile[j]
           q(at(r,a),at(s,a),at(s,b),at(r,b))
         }
       }
     })
     if(near){
       const count=fine?131:93
       for(let j=0;j<count;j++){
         const a=(j+.5)*PI/count
         box(6.266*cos(a),spring+6.266*sin(a),.359,.104,.142,.144,limestone,0,0,a-PI/2)
       }
       for(let j=1;j<30;j++){
         const a=j*PI/30
         box(5.902*cos(a),spring+5.902*sin(a),.313,.009,.31,.01,0x867a67,0,0,a-PI/2)
       }
       for(let t of sides){
          const X=t*1.096,Z=-3.593,h=3.235
          const top=spring+Math.sqrt(opening**2-X**2-Z**2)
          rod(X,top,Z,X,h,Z,.008,0x615643,4)
          rod(X,h-.032,Z,X,h+.034,Z,.065,0x6d6152,8)
          k.add(new T.SphereGeometry(.081,8,6),0xf0eadb,new T.Matrix4().makeTranslation(X,h-.06,Z))
       }
     }
   }
   // Draw the curling mouldings as continuous stone ribbons. Each edge
   // catches the light from one side and recedes into the carved groove.
   function scrolls(){
     if(!fine)return
     draw(carving,q=>{
       function curl(x,y,z,R,s){
         const section=[[-.92,-.016,.631],[-.763,.009,1.008],[0,.018,1.13],[.663,.005,.943],[1,-.012,.562]]
         function pt(j,k){
           const [p,d,l]=section[k],u=j/23,a=u*PI*3.353
           const r=R*(.945-.845*u+.112*p)
           return [x+s*r*sin(a),y+r*cos(a),z+d,1+r*sin(a),1+r*cos(a),l]
         }
         for(let j=0;j<23;j++)for(let k=1;k<section.length;k++)
           q(pt(j,k-1),pt(j,k),pt(j+1,k),pt(j+1,k-1))
       }
       for(let s of sides){
         for(let j=0;j<2;j++){
           const x=s*(5.827+1.365*j)
           for(let u of sides)curl(x+u*.243,4.912,.735,.116,u)
         }
         curl(6.853*s,6.958,-.215,.213,s)
       }
     })
   }
   function wings(){
     for(let s of sides){
       // Paired Ionic shafts, block pilasters and stepped parapets.
       box(s*6.491,spring*.5,-.859,2.352,spring,1.956,ashlar)
       box(s*6.551,2.538,.104,2.124,5.09,.257,limestone)
       box(s*6.576,5.124,.155,2.202,.177,.419,limestone)
       if(near){
          // The rectangular pilasters are visible between the round
          // shafts. Their profiles step out again under the entablature.
          const x=s*6.489
          box(x,2.586,.257,.684,4.687,.216,ashlar)
          box(x,.196,.358,.741,.392,.349,limestone)
          box(x,.414,.379,.772,.057,.361,limestone)
          box(x,.499,.34,.722,.121,.282,limestone)
          box(x,4.826,.323,.734,.235,.458,limestone)
          box(x,4.725,.321,.778,.067,.505,limestone)
          for(let t of sides)box(x+.295*t,2.622,.375,.039,4.214,.034,limestone)
          box(s*5.504,2.521,.241,.388,5.032,.393,ashlar)
          box(s*5.493,4.922,.343,.466,.127,.402,limestone)
          box(s*6.577,5.248,.666,2.368,.098,.244,limestone)
          box(s*6.71,5.49,.734,2.327,.092,.192,limestone)
          if(fine){
             rod(6.853*s,6.958,-.329,6.853*s,6.958,-.228,.221,limestone,16)
             box(6.81*s,6.738,-.276,.581,.075,.225,limestone)
             for(let j=0;j<4;j++)for(let t of sides)
               box(x+t*.245,1.492+.718*j,.373,.061,.025,.017,0x8a7d6e)
          }
       }
       box(s*6.731,5.372,-.348,2.293,.306,2.239,limestone)
       for(let [x,y,z,w,h,d] of [[7.204,5.666,-.29,1.874,.137,2.065],
         [7.201,5.943,-.232,1.911,.157,2.213],[7.202,6.081,-.215,2.057,.096,2.353],
         [7.106,5.811,-.362,1.734,.169,2.174]])box(s*x,y,z,w,h,d,limestone)
       if(near)for(let j=0;j<12;j++)box(s*(6.499+.134*j),5.812,.792,.099,.166,.108,limestone)
       for(let j=0;j<5;j++){
          const R=[7.121,6.612,6.103,5.627,5.17][j],y=6.631+j*.568
          const width=R-Math.sqrt(6.017**2-(y-spring-.617)**2)
          // Each course rests on the one below. Keep a little bearing,
          // step the back face in and leave no shared vertical faces.
          const rise=j?.611:1.228
          box(s*(R-width/2),y+(1.228-rise)*.5,-.926-.013*j,width,rise,1.332,ashlar)
          box(s*(R-width/2),y+.592,-.933,width+.164,.112,1.469,limestone)
       }
       for(let j=0;j<2;j++){
         const x=s*(5.827+1.365*j)
          box(x,.212,.258,.736,.431,.716,limestone)
          // Recessed blocks carry the projecting bases right down to grade.
          box(x,-.616,.447,.689,1.224,.287,ashlar)
          box(x,-.094,.519,.761,.174,.214,limestone)
          box(x,-1.152,.522,.749,.128,.221,limestone)
         if(!near)rod(x,.451,.273,x,4.844,.273,.303,limestone,8)
         if(near){
           const section=[[.323,.401],[.354,.442],[.341,.481],[.307,.511],[.316,.537],
             [.304,.592],[.302,.608],[.278,4.048],[.28,4.671],[.305,4.695],[.28,4.718],
             [.316,4.771],[.347,4.824],[.34,4.944],[.421,4.972]]
           const g=new T.LatheGeometry(section.map(t=>new T.Vector2(...t)),20)
           k.add(g,limestone,new T.Matrix4().makeTranslation(x,0,.318))
           for(let u of sides){
             const p=x+u*.243
             rod(p,4.912,.533,p,4.912,.719,.123,limestone,14)
             rod(p,4.912,.719,p,4.912,.727,.109,0x998b77,12)
             rod(p,4.912,.727,p,4.912,.766,.026,limestone,9)
           }
           for(let i=-2;i<=2;i++)rod(x+.077*i,4.796,.598,x+.077*i,4.876,.61,.031,limestone,5)
         }
         box(x,5.006,.271,.757,.093,.924,limestone)
       }
       if(near){
         const x=s*5.522
         box(x,.883,.521,.386,.306,.232,0x362d23)
         box(x,.883,.643,.344,.261,.02,0x544330)
         label(k,'NAUMBURG',.32,.067,x,.882,.657)
         for(let u of sides)for(let v of sides)box(x+.144*u,.883+.104*v,.655,.014,.014,.008,0xb69861)
       }
     }
   }
   function stairs(s){
     const pts=[0,...risers,PI/2],breaks=[]
     for(let j=1;j<pts.length;j++){
       const a=pts[j-1],n=Math.ceil((pts[j]-a)/(near?.091:.177))
       for(let i=0;i<n;i++)breaks.push(a+i*(pts[j]-a)/n)
     }
     breaks.push(PI/2)
     const pt=(r,a,h)=>[s*r*cos(a),h,-r*sin(a),a*r,r+h*.367]
     const height=a=>curvedLevel(a)-stageLevel+.021
     draw(limestone,q=>{
       for(let j=1;j<breaks.length;j++){
          const a=breaks[j-1],b=breaks[j],y=height((a+b)/2),lo=height(a-.003)-.016
          const r=ringIn-.087,R=ringOut+.072
          q(pt(r,a,y),pt(R,a,y),pt(R,b,y),pt(r,b,y))
          if(y-lo>.064)q(pt(r,a,lo),pt(R,a,lo),pt(R,a,y),pt(r,a,y))
       }
     })
     const end=Math.acos(1.624/ringOut)
     const n=near?28:12
     const guard=(a)=>-.396+1.227*ease(.043,1.244,a)
     for(const outerEdge of [true,false]){
       const lo=outerEdge?ringOut:ringIn-.19,hi=outerEdge?ringOut+.373:ringIn
       const e=outerEdge?end:Math.acos(.719/ringIn)
       draw(ashlar,q=>{
         for(let j=0;j<n;j++){
           const a=e*j/n,b=e*(j+1)/n
           for(let r of [lo,hi]){
              const v=(a,h)=>[s*r*cos(a),h,-r*sin(a),r*a,h]
              q(v(a,-3.855),v(a,guard(a)),v(b,guard(b)),v(b,-3.855))
           }
         }
         for(let at of [0,e])q(pt(lo,at,-3.855),pt(hi,at,-3.855),pt(hi,at,guard(at)),pt(lo,at,guard(at)))
       })
       draw(limestone,q=>{
         for(let j=0;j<n;j++){
           const a=e*j/n,b=e*(j+1)/n
           const rib=[[lo-.044,-.116],[lo-.044,.043],[hi+.04,.043],[hi+.04,-.116]]
           for(let i=1;i<rib.length;i++){
             const v=(i,a)=>pt(rib[i][0],a,guard(a)+rib[i][1])
             q(v(i-1,a),v(i,a),v(i,b),v(i-1,b))
           }
         }
       })
     }
     box(s*(ringOut+.14),-1.925,-.147,.532,3.213,.592,ashlar)
     box(s*(ringOut+.14),-.321,-.147,.611,.141,.634,limestone)
     if(near){
       const dark=0x514632
       for(let j=0;j<13;j++){
         const on=j=>{const a=.031+j*.104;return [s*(ringOut-.092)*cos(a),guard(a)+.173,-(ringOut-.092)*sin(a)]}
         const a=on(j),b=on(j+1)
         rod(...a,...b,.026,dark,7)
         if(j%2===0)rod(a[0],a[1]-.231,a[2],a[0],a[1],a[2],.019,dark,6)
       }
     }
   }
   function landing(){
     box(0,-.164,-10.22,3.314,.346,.437,limestone)
     for(let i=0;i<6;i++){
       const y=lastLevel(bridgeX+(i+.5)*finalStep)-stageLevel+.021
       box(0,y-.653,-10.261-(i+.5)*finalStep,3.365,1.306,finalStep+.002,limestone)
     }
     const length=topRun-stageX-10.148
     for(let s of sides){
       const x=1.824*s
       draw(ashlar,q=>{
         const at=(t,w,h)=>[x+w,h,-10.148-length*t,length*t,h]
         for(let w of [-.177,.177])q(at(0,w,-1.736),at(1,w,-1.736),at(1,w,1.584),at(0,w,.815))
         const end=(w,h)=>[x+w,h,-10.148-length,w,h]
         q(end(-.177,-1.736),end(.177,-1.736),end(.177,1.584),end(-.177,1.584))
       })
       box(x,1.222,-10.148-length/2,.438,.136,length+.096,limestone,0,.207)
       if(near){
         rod(1.59*s,1.013,-10.179,1.59*s,1.786,stageX-topRun,.026,0x544834,7)
         for(let t of [.093,.499,.915]){
           const y=1.013+.773*t,z=-10.179-length*t
           rod(1.59*s,y,z,1.59*s,y-.22,z,.021,0x544834,7)
         }
       }
     }
   }
   group(stageX,stageLevel,stageZ,-PI/2,()=>{
     m.shellFrame.copy(k.frame()).invert()
     phases(dais,vault,proscenium,wings,scrolls,()=>stairs(-1),()=>stairs(1),landing)
   })
 }
 function label(k,msg,w,h,x,y,z){
   const {T}=k
   const words=['NAUMBURG']
   const m=k.shared.mallSigns||=new T.MeshLambertMaterial({map:k.tex(512,80,c=>{
     for(let j=0;j<words.length;j++){
       c.fillStyle='#32433b';c.fillRect(0,80*j,512,80)
       c.strokeStyle='#988660';c.lineWidth=4;c.strokeRect(4,4+80*j,504,72)
       c.fillStyle='#c4b482';c.font='bold 34px Georgia';c.textBaseline='middle';c.textAlign='center'
       c.fillText(words[j],256,41+80*j,464)
     }
   })})
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,j=words.indexOf(msg)
   for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)-j)
   k.add(g,m,new T.Matrix4().makeTranslation(x,y,z))
 }
 // Separate from the promenade textures. Only visitors approaching
 // the Literary Walk need the metal, granite and incision atlas.
 function* literaryMaterials(k){
   const {T}=k,N=k.eco?256:384
   // Share the exact double-precision wave rows across the granite and
   // cast bronze. Keep the pseudo-random sequence in a local integer for
   // each strip so yielding does not box five numbers for every texel.
   const waves=Array.from({length:N},(_,i)=>{
     const a=i*TAU/N
     return [sin(2*a),cos(2*a),sin(sin(7*a)),cos(sin(7*a)),
       sin(13*a),cos(13*a),sin(1.8*cos(3*a)),cos(1.8*cos(3*a)),
       sin(31*a),cos(31*a),sin(cos(13*a)),cos(cos(13*a))]
   })
   const advance=i=>(Math.imul(i,1664525)+1013904223)>>>0
   function rows(pixels,y0,seed,mineral){
     for(let y=y0;y<y0+16;y++){
       const t=waves[y]
       for(let x=0;x<N;x++){
         const p=(y*N+x)*4,s=waves[x]
         const layer=(t[0]*s[3]+t[1]*s[2])*.413+(s[5]*t[7]-s[4]*t[6])*.219+(s[8]*t[11]+s[9]*t[10])*.182
         const d=advance(seed),a=advance(d),b=advance(a),g=advance(b)
         seed=advance(g)
         const salt=mineral?(d>.944*4294967296?44:d<.061*4294967296?-96:0):0
         const v=(mineral?207:151)+((a+b)/4294967296-.996)*(mineral?48:26)+layer*(mineral?13:26)+salt
         pixels[p]=min(255,v)
         pixels[p+1]=min(255,v+(g/4294967296-.5)*6)
         pixels[p+2]=min(255,v+(seed/4294967296-.5)*9)
         pixels[p+3]=255
       }
     }
     return seed
   }
   let state=642708
   function* field(mineral){
     const pixels=new Uint8Array(N*N*4)
     for(let y=0;y<N;y+=16){
       yield
       state=rows(pixels,y,state,mineral)
     }
     const map=new T.DataTexture(pixels,N,N)
     map.generateMipmaps=true;map.anisotropy=4
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
     map.needsUpdate=true
     return map
   }
   const block=yield* field(true),metal=yield* field(false)
   const granite=new T.MeshStandardMaterial({map:block,bumpMap:block,bumpScale:.0051,vertexColors:true,roughness:.571,side:T.DoubleSide})
   const cast=new T.MeshStandardMaterial({map:metal,roughness:.273,metalness:.527,vertexColors:true,side:T.DoubleSide})
   cast.name='Literary Walk · cast bronze'
   cast.customProgramCacheKey=()=>'MallCastings2'
   cast.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       float grain=texture2D(map,vMapUv).g;
       float aged=texture2D(map,vMapUv*vec2(2.18,.331)).r;
       float patina=smoothstep(.65,.737,grain*.66+.34*aged);
       diffuseColor.rgb*=mix(vec3(.83+.32*grain),vec3(.593,.924,.898),patina);
      `).replace('#include <opaque_fragment>',`
       // Broken highlights under the elm canopy. Areas polished by
       // handling keep their warm base even when direct sun is blocked.
       vec3 outDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       vec3 worldN=inverseTransformDirection(normal,viewMatrix);
       float dome=smoothstep(-.19,.64,outDir.y);
       float bud=texture2D(map,outDir.xz*.723+grain*.061).r;
       float grove=mix(.18,1.,smoothstep(.554,.621,bud));
       float glint=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
       vec3 ambient=diffuseColor.rgb*(.084+.085*worldN.y);
       // A bright strip reflected down the main avenue, with the
       // vault of elms returning broken light on its sides.
       float path=dot(outDir.xz,vec2(.9588,-.284));
       float gap=exp(-13.*path*path);
       vec3 sky=mix(vec3(.163,.139,.046),vec3(.722,.887,1.),dome);
       float edge=smoothstep(.004,.073,dot(diffuseColor.rgb,vec3(.33)));
       float sheen=.176*dome*gap+.144*pow(dome,4.)*grove;
       vec3 metal=mix(sqrt(max(diffuseColor.rgb,vec3(.0))),vec3(1.),.331+glint*.38);
       outgoingLight+=ambient+sky*metal*(.008+.013*grove+sheen*(.623+.562*grove)*(.515+.849*grain)+.058*glint)*(.23+.77*edge);
       #include <opaque_fragment>
      `)
   }
   granite.name='Literary Walk · honed stone'
   const words=['SOJOURNER      SUSAN B.      ELIZABETH CADY','TRUTH             ANTHONY             STANTON',
        'WOMEN’S RIGHTS PIONEERS','FITZ GREENE HALLECK','ROBERT BURNS','WALTER SCOTT',
        'SHAKESPEARE','COLUMBUS','BEETHOVEN','SCHILLER','MDCCCLXXII','1872',
        'JOHANN CHRISTOPH','FRIEDRICH VON','1759–1805','POET','DRAMATIST','VICTOR','HERBERT','1859–1924',
        'PRESENTED BY','G. W. BURNHAM','MDCCCLXIII','CITY EMPLOYEES','WAR MEMORIAL','S. RANKIN DREW',
        'IN COMMEMORATION','OF THE HEROISM','AND SACRIFICES','OF THE','WHO FOUGHT','IN THE VARIOUS WARS',
        'OF THE UNITED STATES','F. L. OLMSTED','1822  ·  1903']
   const canvas=document.createElement('canvas')
   canvas.width=k.eco?320:512;canvas.height=words.length*(k.eco?26:43)
   const c=canvas.getContext('2d',{willReadFrequently:true})
   c.scale(canvas.width/768,canvas.height/(words.length*64))
   c.textAlign='center';c.textBaseline='middle'
   for(let i=0;i<words.length;i++){
      if(!(i%4))yield
      const w=words[i]
      c.font=(i<2?'':'bold ')+min(56,Math.floor(1226/w.length))+'px Georgia'
      const light=i===9||i>=12&&i<=16||i>32
      const width=742/c.measureText(w).width
      c.save();c.translate(384,i*64);c.scale(width,1)
      for(let [color,y] of [[light?'#574133':'#eee3cb',36],['#31251f',32],[light?'#f8ebcb':'#594637',34]]){
        c.fillStyle=color;c.fillText(w,0,y)
      }
      c.restore()
   }
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const letters=new T.MeshStandardMaterial({map,alphaTest:.411,roughness:.68})
   return {granite,cast,letters,words}
 }

 // Closed sections and broad scarf folds form continuous silhouettes. Local units are metres before
 // the sculptor's enlargement. A fourth component sets ambient relief.
 // Keep the carving, bronze and flower-bed streams out of growable
 // arrays of JS numbers. Each writer is private to one generator,
 // including when the build yields halfway through a figure. k.add
 // copies its attributes into the final batch before the next flush.
 function reliefWriter(k,lit){
   const {T}=k
   let xyz,uv,tint,indices,n=0,j=0,cap=0
   function grow(old,Type,size){
     const next=new Type(size)
     if(old)next.set(old)
     return next
   }
   function put(x,y,z,u,v,r,g,b){
     if(n>=cap){
       cap=cap?cap*2:256
       xyz=grow(xyz,Float32Array,cap*3)
       uv=grow(uv,Float32Array,cap*2)
       if(lit)tint=grow(tint,Float32Array,cap*3)
     }
     const a=n*3,d=n*2
     xyz[a]=x;xyz[a+1]=y;xyz[a+2]=z
     uv[d]=u;uv[d+1]=v
     if(lit){tint[a]=r;tint[a+1]=g;tint[a+2]=b}
     return n++
   }
   function tri(a,b,c){
     if(!indices||j===indices.length)indices=grow(indices,Uint32Array,indices?indices.length*2:768)
     indices[j++]=a;indices[j++]=b;indices[j++]=c
   }
   function flush(mat){
     if(!j)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(xyz.subarray(0,n*3),3))
     g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,n*2),2))
     if(tint)g.setAttribute('color',new T.BufferAttribute(tint.subarray(0,n*3),3))
     g.setIndex(new T.BufferAttribute(indices.subarray(0,j),1))
     g.computeVertexNormals();k.add(g,mat)
     n=j=0
   }
   return {put,tri,flush,get count(){return n}}
 }
 function mould(k,material,hue){
   const {T}=k,color=new T.Color(hue),buf=reliefWriter(k,true),tri=buf.tri
   const lo=k.eco
   let f=new T.Matrix4()
   function part(x,y,z,ry,rx,rz,scale,make){
     const restore=f
     const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
     M.scale(new T.Vector3(scale,scale,scale));M.setPosition(x,y,z)
     f=restore.clone().multiply(M)
     make();f=restore
   }
   function put(x,y,z,l=1){
     const e=f.elements,X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14]
     return buf.put(X,Y,Z,.893*X+.517*Z,.964*Y+.273*X-.364*Z,color.r*l,color.g*l,color.b*l)
   }
   function vertex(q){return put(q[0],q[1],q[2],q[3])}
   function face(q,r,s,t){
     const a=vertex(q)
     vertex(r);vertex(s)
     tri(a,a+1,a+2)
     if(t){vertex(t);tri(a,a+2,a+3)}
   }
   function connect(n,i,a){
     const b=i===n-1?a+1-n:a+1
     tri(a-n,b-n,a);tri(b-n,b,a)
   }
   function skin(n,rows,point,open=false){
     for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
        const a=vertex(point(j,i*TAU/n,i))
        if(j&&(!open||i<n-1))connect(n,i,a)
     }
   }
   function box(x,y,z,w,h,d,l=1,ry=0,rx=0,rz=0){
     part(x,y,z,ry,rx,rz,1,()=>{
       const at=(a,b,s)=>[w*.5*a,h*.5*b,d*.5*s,l]
       for(let s of sides){
         face(at(-s,-1,s),at(s,-1,s),at(s,1,s),at(-s,1,s))
         face(at(s,-1,s),at(s,-1,-s),at(s,1,-s),at(s,1,s))
         face(at(-1,s,s),at(1,s,s),at(1,s,-s),at(-1,s,-s))
       }
     })
   }
   function oval(x,y,z,w,h,d,l=1,ry=0,rx=0,rz=0,n=lo?6:8){
     const rows=n<=6?5:6
     part(x,y,z,ry,rx,rz,1,()=>{
       for(let j=0;j<rows;j++){
         const t=(j/(rows-1)-.5)*PI,v=cos(t),rise=h*sin(t),light=l*(.918+.082*sin(t))
         for(let i=0;i<n;i++){
           const a=i*TAU/n,id=put(w*v*sin(a),rise,d*v*cos(a),light)
           if(j)connect(n,i,id)
         }
       }
     })
   }
   function loft(rows,folds=0,l=1,n=lo?10:16){
     for(let j=0;j<rows.length;j++){
       const [y,x,z,w,d,amplitude=0,value=1]=rows[j]
       for(let i=0;i<n;i++){
          const a=i*TAU/n
          const swell=amplitude*(.784*cos(a*folds+.32*j)+.216*sin(a*(folds+1)-.22*j))
          const id=put(x+w*sin(a)*(1+swell),y,z+d*cos(a)*(1+swell),l*value*(1+1.35*swell))
          if(j)connect(n,i,id)
       }
     }
   }

   function stroke(path,l=1,n=lo?5:7,ref=[0,0,1],ridges=0){
     const tangent=new T.Vector3(),width=new T.Vector3(),depth=new T.Vector3(),normal=new T.Vector3(...ref)
     for(let j=0;j<path.length;j++){
       const A=path[max(j-1,0)],B=path[min(j+1,path.length-1)]
       tangent.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
       width.crossVectors(normal,tangent)
       if(width.lengthSq()<.0003)width.set(0,1,0).cross(tangent)
       if(width.lengthSq()<.0003)width.set(1,0,0).cross(tangent)
       width.normalize();depth.crossVectors(tangent,width)
       const [x,y,z,w,d=w,tone=1]=path[j]
       for(let i=0;i<n;i++){
         const a=i*TAU/n,ridge=ridges?cos(a*ridges+j*.42):0
         const W=w*cos(a)*(1+.074*ridge),D=d*sin(a)*(1+.092*ridge)
         const id=put(x+width.x*W+depth.x*D,y+width.y*W+depth.y*D,z+width.z*W+depth.z*D,l*tone*(1+.11*ridge))
         if(j)connect(n,i,id)
       }
     }
     const start=buf.count-path.length*n,end=buf.count-n
     for(let i=1;i<n-1;i++){
       tri(start,start+i+1,start+i)
       tri(end,end+i,end+i+1)
     }
   }
   function rod(p,q,d,l=1,n=5){stroke([[...p,d],[...q,d]],l,n)}
   function flush(){buf.flush(material)}
   return {lo,part,face,skin,box,oval,loft,stroke,rod,flush}
 }
 function incise(k,m,which,w,h,x,y,z){
   const g=new k.T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setY(i,1-(which+1-uv.getY(i))/m.words.length)
   k.add(g,m.letters,new k.T.Matrix4().makeTranslation(x,y,z))
 }
 function plinth(k,m,pose,w,d,H){
   const selected=pose==='table',seated=pose==='book',pair=pose==='hound'||pose==='scroll'
   const hue=selected?0xd5c9b7:pose==='flag'?0xd4bca0:pose==='quill'?0xac8375:
     seated?0xaca39b:pose==='scroll'?0xb18771:0x976e64
   const {face,part,stroke,rod,flush}=mould(k,m.granite,hue)
   const profile=selected?[[-.295,.998,.74],[.114,.998,.693],[.157,.982,.762],[.219,.97,.954],
     [.236,.961,.812],[H-.043,.961,1],[H,.951,1.07]]:
     seated?[[-.389,1,.62],[.168,1,.734],[.214,.932,.944],[.369,.917,.911],
       [.461,.787,.85],[H-.224,.787,1],[H-.193,.781,.844],[H,.599,1.185]]:
     pair?[[-.42,1,.62],[.146,1,.82],[.169,.904,.94],[.311,.9,.87],[.342,.827,.93],
       [.483,.822,.88],[.533,.754,1],[.635,.748,.845],[.695,.68,.831],
       [H-.407,.68,1],[H-.348,.718,.823],[H-.282,.788,.772],[H-.226,.814,1],
       [H-.147,.814,.951],[H-.118,.779,1.11],[H,.686,1]]:
     [[-.413,1,.62],[.157,1,.86],[.174,.903,.86],[.354,.896,.96],[.391,.823,.861],
       [.623,.822,.823],[.693,.776,.891],[.771,.736,1.093],[.894,.662,.919],
       [1.025,.628,.813],[1.269,.574,1],[1.584,.553,.973],[H-.622,.549,.956],
       [H-.552,.578,.69],[H-.478,.617,.817],[H-.319,.622,.954],[H-.279,.661,.739],
       [H-.202,.732,.88],[H-.113,.713,1.08],[H-.051,.662,.96],[H,.619,1.04]]
   // Westerly granite and Barre grey use a different return radius.
   // Keep the inscription face flat across the centre of the block.
   function outline([y,q,l]){
      const X=w*q*.5,D=d*q*.5,a=selected?.37:.025,p=[]
      for(let i=0;i<4;i++){
        const N=selected?6:1
        const s=i===0||i===3?1:-1,t=i<2?1:-1
        for(let j=0;j<=N;j++){
           const b=(i+j/N)*PI*.5
           p.push([s*(X-a)+a*cos(b),y,t*(D-a)+a*sin(b),l])
        }
      }
      return p
   }
   let ring=outline(profile[0])
   for(let i=1;i<profile.length;i++){
      const next=outline(profile[i])
      for(let j=0;j<ring.length;j++){
        const b=(j+1)%ring.length
        face(ring[j],next[j],next[b],ring[b])
      }
      ring=next
   }
   for(let i=0;i<ring.length;i++)face(ring[i],ring[(i+1)%ring.length],[0,H,0,1.123])
   if(selected){
     const v=d*.961*.5+.006
     incise(k,m,0,2.683,.163,0,H-.294,v)
     incise(k,m,1,2.683,.166,0,H-.381,v)
     incise(k,m,2,2.125,.181,0,.709,v)
   }else{
     const f=seated?.787:pair?.68:.553
     const v=d*f*.5+.009
     const index={book:3,scroll:4,hound:5,quill:6,flag:7}[pose]
     incise(k,m,index,w*f*(seated?.861:pair?.683:.81),seated?.113:.19,0,seated?H-.671:pair?H-.701:1.677,v)
     if(pose==='quill'){
       // A single branch wraps the frieze on all four faces.
       for(let j=0;j<4;j++)part(0,0,0,PI*j/2,0,0,1,()=>{
         const u=(j%2?w:d)*.311+.004,y=H-.399
         rod([-.732,y,u],[.732,y,u],.006,.627,4)
         for(let i=-5;i<=5;i++){
           const x=.127*i
           for(let s of sides)stroke([[x+.026,y,u,.005],[x,y+.018*s,u+.003,.012],
             [x-.018,y+.051*s,u+.004,.015],[x-.044,y+.063*s,u,.002]],.756,4)
         }
       })
     }
   }
   flush()
 }

 // Shared clay studies. Eyes are deep set, eyelids pick up the canopy.
 // The profile, parting, brows and collar change for each sitter.
 function portrait(a,x,y,z,yaw,pitch,roll,scale,who){
   const {lo,part,oval,stroke,rod,loft,skin}=a
   const truth=who==='truth',anthony=who==='anthony',stanton=who==='stanton'
   const will=who==='quill',scott=who==='hound',burns=who==='scroll'
   const hale=who==='book',chris=who==='flag',wig=who==='beethoven'||who==='schiller'
   const female=truth||anthony||stanton,stern=scott||hale||who==='beethoven'
   const volume=truth?1.15:stern?1.084:1,hair=anthony?.91:will?.708:truth?.842:.644
   part(x,y,z,yaw,pitch,roll,scale,()=>{
      // Jawline drawn back under the ears. Wider mouth and slightly
      // hollow cheeks on the long, narrow faces.
      const contour=[[-.123,.003,.048,.006],[-.117,.026,.053,.034],
         [-.109,.039,.047,.044],[-.091,.057,.032,.059],[-.078,.064,.022,.07],
         [-.067,.068,.016,.075],[-.051,.073,.008,.084],[-.037,.077,.004,.091],
         [-.021,.081,.002,.092],[-.011,.082,.001,.091],[-.001,.082,-.001,.091],
         [.008,.082,-.001,.092],[.018,.083,-.001,.097],[.038,.082,-.003,.097],
         [.059,.079,-.005,.09],[.077,.07,-.009,.081],[.105,.041,-.019,.059],[.119,.002,-.023,.003]]
      const num=lo?12:26,events=lo?contour.filter((p,i)=>i%2||!i):contour
      skin(num,events.length,(j,t)=>{
        // More samples face forward. Blend the cheekbones, sockets
        // and bridge into a common surface before laying in eyebrows.
        t-=.413*sin(t)
        const [y,w,shift,depth]=events[j]
        const x=w*volume*sin(t),f=max(0,cos(t)),u=abs(x)
        let z=shift+depth*cos(t),l=1.071
        if(f>.16){
           const r=(x,y)=>1/(1+x*x+y*y)
           const cheek=r((u-.049)/.016,(y+.025)/.017)
           const eye=r((u-.034)/.015,y/.011)
           const fold=r((u-.034+y*.097)/.007,(y+.061)/.025)
           const bridge=r(x/.009,(y+.021)/.026)
           const front=r(x/.027,(y+.071)/.028)
           z+=f*(.008*cheek-.008*eye-.003*fold+.016*bridge+.003*front)
           l+=f*(.14*cheek-.44*eye-.131*fold+.082*bridge)
        }
        return [x,y,z,l]
      })
      stroke([[0,.017,.091,.009,.008],[0,-.029,.105,.011,.008],
        [0,-.041,.109,truth?.016:.013,.013],[0,-.05,.096,truth?.021:.016,.01]],1.265,7)
      stroke([[-.025,-.069,.085,.003],[0,-.068,.092,.005,.006],[.024,-.071,.086,.003]],.657,5)
      if(!lo)stroke([[-.022,-.071,.086,.002],[0,-.076,.091,.004,.006],[.02,-.072,.086,.002]],1.274,5)
      for(let s of sides){
        const X=.033*s,Y=stern?.008:.015
        oval(.08*s*volume,-.022,-.008,.012,.029,.017,.883,0,0,-.172*s,5)
        stroke([[s*.013,Y,.093,.007],[s*.037,.02,.086,.009,.01],[s*.061,.011,.061,.006]],1.073,6)
        oval(X,-.003,.082,.017,.007,.008,.491,s*.321,0,0,5)
        if(!lo){
          stroke([[.016*s,-.003,.091,.002],[s*.033,.003,.091,.003],[s*.05,-.003,.079,.002]],1.388,5)
          stroke([[.017*s,-.007,.09,.002],[s*.033,-.011,.086,.003],[s*.049,-.007,.078,.002]],1.192,5)
          stroke([[s*.014,-.043,.094,.004],[s*.023,-.058,.089,.005],[s*.029,-.082,.08,.002]],.934,4)
          oval(s*.008,-.044,.101,.009,.006,.009,1.113,0,0,0,5)
        }
        if(truth){
           // Fine wire spectacles, bridge and ear stems.
           const points=[]
           for(let i=0;i<=10;i++){
              const t=i*PI/5
              points.push([s*(.035+.021*cos(t)),-.012+.016*sin(t),.099-.006*cos(t),.0027])
           }
           stroke(points,1.29,4)
           rod([.055*s,-.01,.092],[.087*s,.003,-.012],.0024,.878,4)
        }
        if(will){
           stroke([[0,-.059,.097,.005],[.017*s,-.06,.095,.009],[.04*s,-.073,.087,.005]],.515,5)
        }
      }
      if(truth)rod([-.018,-.013,.106],[.018,-.013,.106],.0024,1.192,4)
      if(will)stroke([[0,-.087,.08,.022],[0,-.113,.087,.019],[.002,-.141,.08,.004]],.713,6)
      const W=truth?.101:wig?.114:stanton?.108:anthony?.103:.094
      const C=truth?.154:wig?.158:stanton?.142:.13
      const D=truth?.139:wig?.124:stanton?.141:anthony?.122:.111
      skin(lo?14:26,6,(j,t)=>{
         const high=-1.07+1.697*(.5+.5*cos(t))+(will?.273:0)+.047*cos(t*11)
         const h=high*(1-j/5)+PI*.5*j/5
         const r=cos(h)*(1+.061*sin(t*10+j*.59))
         return [W*r*sin(t),C*sin(h),-.028+D*r*cos(t),hair*(.985+.22*sin(t*10+j*.59))]
      })
      for(let s of sides){
        // Ridges swept back from the crown. Truth wears a tied headscarf.
        const n=truth?3:will?2:lo?3:wig?7:5
        for(let j=0;j<n;j++){
           const v=j/(n-1),r=truth?.015:wig?.024:.012,q=will?.56:1
           if(truth||anthony){
             stroke([[s*(.004+v*.005),.073+.044*v,.075-.043*v,.009],
              [s*W*.516,.06+.047*v,.054-.049*v,r],
              [s*W*.898,.009+.053*v,.013-.062*v,r],
              [s*W*.733,-.034+.025*v,-.084-.032*v,r],
              [0,-.049,-.127,.012]],hair*1.212,6)
           }else if(stanton||will||chris||wig){
             const phi=.494+.481*v,u=sin(phi*PI),back=cos(phi*PI)
             const F=sin(j*5.728+s*1.64)
             stroke([[s*.024,.11,.012,.016],
               [s*W*u*.803,.084+.012*F,.054-.137*v,.026],
               [s*W*u,.023+.016*F,.058-.153*v,.025],
               [s*W*u*(.921+.113*F),-.014,.026-.158*v,.017],
               [s*W*u*1.061,-.046,.047-.177*v,.023],
               [s*W*u,-.081,.013-.17*v,.017],
               [s*W*u*(1.019+.112*F),-.106*q,.009-.152*v,.019],
               [s*W*u*.91,-.128*q+.028*F,.023-.147*v,.007]],hair*(1.128+.217*back),lo?5:7,[0,0,1],3)
           }else{
             stroke([[s*(.022+v*.044),.053+.008*cos(13*v),.073-.042*v,.008],
              [s*(.014+v*.069),.092-.014*v,.041-.054*v,r],
              [s*W*v,.121-.048*v,-.016-.044*v,r*1.354],
              [s*W*(v+.171),.083-.032*v,-.08-.017*v,r],
              [s*W*(.445+v*.481),.012,-.105+.037*v,.006]],hair*1.281,6)
           }
        }
      }
      if(truth||anthony)oval(0,-.027,-.119,.067,.063,.057,hair*.952,0,0,0,7)
   })
 }
 function sleeve(a,shoulder,elbow,wrist,R=.079,cuff=true,hue=1){
    const {stroke,lo}=a
    const blend=(p,q,t,r,l=1)=>[...p.map((v,j)=>v+(q[j]-v)*t),r,r*.955,l]
    stroke([blend(shoulder,elbow,-.11,R*.475),blend(shoulder,elbow,.058,R*1.061),
      blend(shoulder,elbow,.31,R*1.042),blend(shoulder,elbow,.671,R*.871),
      blend(shoulder,elbow,.792,R*.96,.851),blend(shoulder,elbow,.858,R,.982),
      blend(shoulder,elbow,.971,R*.97),blend(elbow,wrist,.193,R*1.02,.883),
      blend(elbow,wrist,.488,R*.904),blend(elbow,wrist,.871,R*.694),
      blend(elbow,wrist,.903,R*.697,.612),blend(elbow,wrist,.926,R*.725),
      blend(elbow,wrist,.977,R*.675),blend(elbow,wrist,1,R*.464,.754)],hue,lo?7:10,[0,0,1],5)
    if(cuff)stroke([blend(elbow,wrist,.974,R*.538),blend(elbow,wrist,1,R*.558),
      blend(elbow,wrist,1.082,R*.521),blend(elbow,wrist,1.099,R*.415,.866)],1.145,7)
 }
 // Fingers point along local +Z. Thumb at -X for a right hand.
 function palm(a,p,yaw,pitch,roll,scale=1,grip=0,hand=1){
    const {part,oval,stroke,lo}=a
    part(...p,yaw,pitch,roll,scale,()=>{
      stroke([[0,0,-.014,.031,.025],[0,0,.028,.04,.023],[0,.002,.066,.043,.022],
       [0,0,.089,.038,.016,.943]],1.092,7,[0,1,0])
      stroke([[-.024*hand,.001,.025,.018],[-.043*hand,-.008,.058,.015],
        [-.055*hand,-.019,.082,.012],[-.047*hand,-.03,.102,.007]],1.176,5)
      const N=lo?2:4
      for(let j=0;j<N;j++){
         const u=j/(N-1),X=(u-.5)*.059*hand,l=.073-.016*u*u,r=lo?.019:.011
         stroke([[X,.003,.072,r],[X*1.064,.003,.097,r],
             [X*(1.14-.17*grip),-.002-.019*grip,.077+l*.71,r*.883],
             [X*(1.18-.296*grip),-.005-.039*grip,.078+l*(1-.314*grip),r*.771],
             [X*(1.18-.332*grip),-.006-.047*grip,.079+l*(1-.512*grip),.003]],1.189,lo?4:5,[1,0,0])
      }
    })
 }
 // Sculptural reconstruction after the public elevation and
 // Conservancy photographs. Each actor has a separate line of action.
 function pioneersRoom(a,w,d){
    const {part,box,rod,stroke,loft,skin,oval,face,lo}=a
    // Low elliptical casting plate concealed within the granite return.
    skin(32,4,(j,t)=>{
       const size=[.944,.941,.926,.001][j]
       return [size*w*.5*Math.sign(sin(t))*Math.pow(abs(sin(t)),.595),
         [-.105,-.021,-.001,0][j],
         size*d*.5*Math.sign(cos(t))*Math.pow(abs(cos(t)),.595),.873]
    })
    for(let s of sides){
       part(s*1.092,.003,.063,s*-1.299,0,0,1,()=>{
          box(0,.767,-.026,.636,.066,.627,.916)
          for(let u of sides){
             box(.294*u,.713,-.033,.038,.072,.532,.839)
             stroke([[.294*u,0,.226,.021],[.288*u,.551,.217,.025],
               [.288*u,.593,.217,.036],[.288*u,.634,.217,.028],
               [.288*u,.654,.217,.033],[.288*u,.761,.217,.034]],.987,8)
             stroke([[.323*u,0,-.431,.025],[.288*u,.566,-.292,.026],
               [.288*u,.784,-.294,.039],[.296*u,1.032,-.317,.028],
               [.331*u,1.404,-.379,.031],[.327*u,1.426,-.383,.018]],1.017,7)
          }
          for(let v of [.951,1.316]){
             const z=-.339-(v-.951)*.176
             stroke([[-.311,v,z+.061,.061,.025],[-.18,v+.018,z,.061,.022],
               [0,v+.027,z-.024,.061,.022],[.18,v+.018,z,.061,.022],[.311,v,z+.061,.061,.024]],1.023,7)
          }
       })
    }
    // Turned table pedestal and feet. The inkwell, sheets and leather
    // bindings help keep the gestures legible from the public walkway.
    part(0,0,.127,0,0,0,1,()=>{
      loft([[0,0,0,.281,.281],[.021,0,0,.286,.286],[.041,0,0,.214,.214],
       [.061,0,0,.173,.173],[.081,0,0,.172,.172],[.118,0,0,.121,.121],
       [.172,0,0,.118,.118],[.191,0,0,.134,.134],[.221,0,0,.129,.129],
       [.237,0,0,.08,.08],[.293,0,0,.102,.102],[.323,0,0,.101,.101],
       [.346,0,0,.083,.083],[.631,0,0,.083,.083],[.663,0,0,.098,.098],
       [.702,0,0,.086,.086],[.792,0,0,.089,.089],[.844,0,0,.115,.115],
       [.884,0,0,.131,.131],[.905,0,0,.132,.132],[.957,0,0,.19,.19],
       [1.018,0,0,.224,.224],[1.03,0,0,.477,.477],[1.053,0,0,.529,.529],
       [1.071,0,0,.55,.55],[1.077,0,0,.535,.535],
       [1.109,0,0,.553,.553],[1.116,0,0,.545,.545],[1.117,0,0,0,0]],0,.978,lo?16:24)
      for(let s of sides)for(let t of sides){
          const coil=[]
          for(let j=0;j<=10;j++){
             const p=j*PI*.4*s
             coil.push([t*.083*cos(p),.313+j*.033,t*.083*sin(p),.009])
          }
          stroke(coil,1.231,4)
          stroke([[0,.021,0,.036],[.141*s,.07,.141*t,.037],[.235*s,.037,.235*t,.036],
             [.262*s,.019,.262*t,.018]],.935,7)
      }
      box(.176,1.12,.071,.333,.011,.257,1.296,.14)
      box(.211,1.131,.092,.335,.013,.254,1.344,-.027)
      for(let j=0;j<6;j++)box(.204,1.139,.107-j*.021,.114+.082*cos(2*j),.004,.008,.619,-.027)
      box(-.252,1.142,.142,.173,.048,.249,1.026,-.223)
      box(-.252,1.174,.142,.174,.021,.247,.936,-.223)
      oval(-.063,1.147,-.047,.051,.046,.051,.661)
      box(-.063,1.188,-.047,.076,.015,.076,1.197)
    })
    part(-1.269,.021,.431,-.213,0,0,1,()=>{
       loft([[-.016,0,0,.209,.113],[.034,0,0,.199,.109,.043],
         [.17,0,0,.195,.118,.07],[.339,0,0,.19,.094,.05],[.391,0,0,.155,.045,.04],
         [.421,0,0,.105,.031],[.424,0,0,.005,.003]],4,.798)
       stroke([[-.087,.396,0,.012],[-.056,.49,0,.016],[.035,.506,0,.017],
         [.086,.474,0,.014],[.109,.401,0,.013]],1.23)
       box(0,.32,.085,.292,.032,.017,.95)
       box(.007,.294,.096,.041,.066,.023,1.306)
    })
    for(let j=0;j<3;j++){
      const y=.051+.106*j,p=.087*cos(5*j)
      box(1.307,y,.351,.382,.094,.355,1.18,p)
      for(let s of sides)box(1.307,y+.047*s,.351,.392,.012,.364,.714,p)
      // Rotate each spine about its book centre, inside the two covers.
      box(1.307-.179*cos(p),y,.351+.179*sin(p),.051,.089,.347,.789,p)
    }
    box(1.394,.156,.583,.284,.326,.058,1.085,0,-.244)
 }
 function pioneer(a,s){
    const {part,box,rod,loft,oval,stroke,lo}=a
    if(!s){
      part(-.015,0,-.508,.131,0,0,1,()=>{
        loft([[0,0,0,.504,.442,.06,.691],[.032,-.02,0,.533,.448,.052],
          [.184,-.024,-.018,.491,.441,.072],[.511,-.042,-.02,.423,.399,.09],
          [.927,-.053,-.015,.382,.355,.088],[1.267,-.037,-.01,.343,.302,.081],
          [1.459,-.017,-.016,.297,.256,.083],[1.562,0,0,.233,.203,.038],
          [1.585,0,0,.234,.199,.021,.602],[1.602,0,0,.262,.214],
          [1.643,0,0,.253,.211],[1.659,0,0,.231,.199,.02,.687],
          [1.784,0,.004,.251,.214,.042],[1.928,.014,.049,.309,.248,.044],
          [2.053,.018,.057,.334,.233,.047],[2.143,.023,.044,.318,.193,.01],
          [2.182,.031,.051,.232,.143,.013],[2.196,.031,.057,.11,.095]],10,.972,lo?20:30)
        stroke([[.023,2.04,.046,.141],[.036,2.21,.072,.124],[.052,2.369,.121,.128]],1.021,10)
        portrait(a,.073,2.446,.161,.288,.311,-.128,1.849,'anthony')
        for(let t of sides){
          stroke([[.047+.105*t,2.281,.126,.035],[.035+.114*t,2.164,.214,.027],
            [.02+.073*t,2.061,.261,.022],[.015,1.921,.297,.017]],1.224,6)
          stroke([[.029+.181*t,2.143,.161,.013],[.013+.184*t,2.03,.262,.016],
            [.064*t,1.739,.212,.011],[.021*t,1.643,.211,.012]],1.12,5)
        }
        oval(.023,1.953,.307,.041,.052,.019,1.273)
        box(0,1.612,.212,.082,.088,.032,1.186)
        for(let j=0;j<4;j++)oval(.011,1.69+.051*j,.201+.021*j,.011,.012,.011,1.394,0,0,0,5)
        sleeve(a,[-.288,2.087,.041],[-.437,1.673,.158],[-.36,1.551,.497],.119,false)
        palm(a,[-.36,1.551,.497],.311,.417,1.208,1.451,1.039,-1)
        box(-.237,1.458,.648,.301,.021,.349,1.281,-.213,.644,.12)
        sleeve(a,[.306,2.076,.047],[.394,1.798,.119],[.551,1.641,.304],.112,false)
        palm(a,[.551,1.641,.304],.359,.414,-1.292,1.559,.646,1)
      })
      return
    }
    const T=s===-1
    part(1.081*s,.011,.041,T?1.312:-1.22,0,0,1,()=>{
       // The skirt is drawn beneath the chair, over the knee and back to
       // the waist in one piece. The panels curve around the table leg.
       const tilt=T?.112:.018
       loft([[0,0,.462,.324,.379,.095,.57],[.038,0,.456,.331,.372,.058],
          [.073,0,.443,.339,.372,.059],[.236,-s*.04,.421,.302,.309,.08],
          [.392,-s*.041,.398,.295,.266,.145],[.604,-s*.032,.438,.314,.251,.12],
          [.695,0,.481,.323,.277,.059],[.769,0,.404,.324,.342,.058],
          [.808,0,.213,.354,.542,.032],[.847,0,.19,.368,.552,.03],
          [.958,0,.186,.371,.532,.056],[1.031,0,.154,.357,.441,.072],
          [1.083,0,.057,.327,.332,.078],[1.124,0,.018+tilt*.41,.278,.256,.064],
          [1.173,0,.033+tilt*.54,.251,.221,.047,.792],
          [1.208,0,.035+tilt*.54,.255,.227,.016],
          [1.228,0,.041+tilt*.61,.231,.223,.021,.773],
          [1.354,0,.06+tilt*.76,.254,.204,.038],
          [1.473,0,.115+tilt*.91,.271,.228,.031],
          [1.566,0,.129+tilt,.292,.241,.047],
          [1.628,0,.128+tilt,.306,.217,.034],
          [1.701,0,.132+tilt,.304,.184,.037],
          [1.743,0,.141+tilt,.204,.107,.041],
          [1.763,0,.142+tilt,.123,.092,.026]],9,T?.973:.919,lo?18:28)
       for(let b of sides){
          oval(.139*b,.053,.727,.089,.056,.133,.923)
          stroke([[.033*b,.989,.657,.019],[.153*b,.746,.711,.036],
            [.219*b,.354,.593,.032],[.239*b,.171,.617,.029],
            [.243*b,.052,.707,.021]],.961,7)
          stroke([[.13*b,1.774,.216+tilt,.039],[.112*b,1.693,.277+tilt,.033],
             [.064*b,1.571,.363+tilt,.027],[0,1.413,.329+tilt*.89,.024]],1.21,7)
          if(T){
            stroke([[.143*b,1.773,.133+tilt,.06],[.294*b,1.683,.084+tilt,.074],
              [.274*b,1.611,.039,.085],[.169*b,1.395,-.023,.061]],1.048)
            for(let j=0;j<6;j++){
              const z=-.042+j*.036
              stroke([[.338*b,1.589+j*.009,z,.007],[.372*b,1.485+j*.013,z+.029,.009],
                [.343*b,1.431+j*.007,z+.048,.004]],1.07,4)
            }
          }
       }
       stroke([[0,1.644,.119+tilt,.119],[0,1.801,.171+tilt,.104],
         [0,1.953,.206+tilt,.102]],1.059,9)
       portrait(a,0,T?2.028:1.977,T?.374:.236,T?.031:-.172,T?.194:-.077,T?-.113:.021,T?1.638:1.599,T?'truth':'stanton')
       if(T){
         sleeve(a,[-.288,1.628,.208],[-.364,1.259,.257],[-.298,1.237,.612],.116,true)
         palm(a,[-.298,1.237,.612],.092,-.272,2.631,1.523,.344,-1)
         sleeve(a,[.293,1.629,.164],[.302,1.236,.202],[.139,1.084,.513],.111,true)
         palm(a,[.139,1.084,.513],-.29,.173,-.496,1.514,.422)
         box(.076,1.08,.521,.393,.086,.294,.891,.192,.17,.113)
         box(.072,1.13,.519,.371,.018,.273,1.275,.192,.17,.113)
       }else{
         for(let j=0;j<5;j++)oval(0,1.235+.039*j,.267+.018*j,.016,.016,.012,1.347,0,0,0,5)
         sleeve(a,[-.279,1.629,.123],[-.361,1.319,.437],[-.309,1.421,.752],.103,true)
         palm(a,[-.309,1.421,.752],.219,-.729,1.839,1.451,.938,-1)
         stroke([[-.289,1.299,.912,.004],[-.29,1.527,.851,.008],[-.316,1.712,.795,.005]],1.111,5)
         sleeve(a,[.283,1.648,.153],[.323,1.282,.308],[.205,1.151,.677],.107,false)
         palm(a,[.205,1.151,.677],-.14,.099,-.23,1.54,.23)
       }
    })
 }
 function* women(k,m,x,z,w,d,H,yaw){
   const y=base(x,z)+.046
   k.group(x,y,z,yaw,()=>plinth(k,m,'table',w,d,H));yield
   function cast(make){
     k.group(x,y+H+.102,z,yaw,()=>{
       const a=mould(k,m.cast,0x955d2e)
       make(a);a.flush()
     })
   }
   cast(a=>pioneersRoom(a,w,d));yield
   for(let s of [0,-1,1]){cast(a=>pioneer(a,s));yield}
 }
 function bronzeFoot(a,w,d,h){
   const {skin,lo}=a
   skin(lo?16:24,5,(j,t)=>{
     const v=[.977,1,.989,.942,.001][j]
     return [w*.5*v*Math.sign(sin(t))*Math.pow(abs(sin(t)),.54),[-h,-h*.79,-.016,-.003,0][j],
       d*.5*v*Math.sign(cos(t))*Math.pow(abs(cos(t)),.54),[.61,.72,.845,1,.944][j]]
   })
 }
 function boot(a,x,y,z,yaw=0,pitch=0,shoe=false){
   const {part,stroke,box,lo}=a
   part(x,y,z,yaw,pitch,0,1,()=>{
     stroke([[0,.073,-.064,.043,.061],[0,.088,-.038,.058,.083],[0,.078,.016,.058,.078],
       [0,.067,.064,.052,.05],[0,.043,.133,.061,.036],[0,.038,.176,.052,.029],
       [0,.034,.201,.014,.016]],.794,lo?6:9,[0,1,0])
     stroke([[0,.019,-.061,.039,.014],[0,.018,.018,.055,.014],
        [0,.022,.133,.06,.016],[0,.022,.178,.055,.015],[0,.024,.202,.011,.008]],.571,7,[0,1,0])
     box(0,.014,-.023,.087,.029,.083,.551)
     if(shoe){
       box(0,.091,.081,.087,.021,.037,1.174,0,.464)
       box(0,.096,.082,.047,.023,.02,.753,0,.464)
     }
   })
 }
 function breeches(a,hip,knee,ankle,stocking=false){
   const {lo,stroke}=a
   const q=(A,B,t,w,l=1,d=w)=>[...A.map((v,i)=>v+(B[i]-v)*t),w,d,l]
   stroke([q(hip,knee,-.091,.089),q(hip,knee,.084,.124),q(hip,knee,.218,.119),
     q(hip,knee,.382,.116),q(hip,knee,.553,.097),q(hip,knee,.761,.088),
     q(hip,knee,.823,.094,.893),q(hip,knee,.896,.087),
     q(hip,knee,.951,.087),q(hip,knee,.998,.081),q(hip,knee,1.066,.054)],
     .943,lo?7:11,[0,1,0],stocking?1:5)
   const p=(t,w,l,d)=>q(knee,ankle,t,w,l,d)
   stroke(stocking?[p(-.127,.053),p(-.036,.074),p(.076,.072),p(.229,.073),p(.414,.062,1,.072),
       p(.71,.042),p(.866,.037),p(.972,.04),p(1,.032)]:[
     p(-.057,.069),p(.041,.083),p(.089,.09,.821),p(.131,.082),p(.159,.081,.885),
     p(.204,.089),p(.309,.08),p(.573,.074),p(.827,.067,.834),
     p(.874,.063),p(.902,.067,.923),p(.971,.064),p(.996,.059,.88),p(1,.043,.756)],
     .946,lo?7:11,[0,0,1],stocking?2:5)
   if(stocking&&!lo)stroke([p(.02,.073),p(.063,.079,.712),p(.081,.079),p(.11,.073)],1.091,9)
 }
 // Catmull interpolation preserves broad concave folds between the
 // raised ridges of the cloak. Half-finished casts at the backs are
 // darker where the stone and mass of the coat meet.
 function drape(a,frames,folds=5,hue=.844){
    const {skin,lo}=a
    frames=frames.map(p=>p.length===9?[...p,.02]:p)
    const span=(lo?1:2)*(frames.length-1)+1,n=lo?11:17
    skin(n,span,(j,t,i)=>{
      const y=j/(span-1)*(frames.length-1),b=min(frames.length-2,Math.floor(y)),s=y-b
      const row=frames[b].map((p,k)=>{
        const q=frames[b+1][k],r=frames[max(0,b-1)][k],z=frames[min(frames.length-1,b+2)][k]
        return p+.5*s*(q-r+s*(2*r-5*p+4*q-z+s*(3*(p-q)+z-r)))
      })
      const [L,M,N,R,S,T,X=0,Y=0,Z=0,relief=.02]=row
      const u=i/(n-1),v=1-u,w=4*u*v,f=cos(u*TAU*folds+.446*j)
      const dx=T-N,dz=L-R,m=hypot(dx,dz)||1
      return [L*v+R*u+X*w+dx*f*relief/m,M*v+S*u+Y*w,N*v+T*u+Z*w+dz*f*relief/m,hue*(.962+.213*f)]
    },true)
 }
 function coat(a,pose){
    const {loft,stroke,oval,box,lo}=a,scott=pose==='hound',hale=pose==='book'
    const z=scott?.037:hale?-.114:-.083,x=hale?.033:scott?-.016:-.033
    loft([[.377,0,-.154,.141,.109],[.434,0,-.144,.202,.169,.086],
      [.516,0,-.135,.203,.184,.071],[.566,-.007,-.14,.172,.148,.058],
      [.638,.009,-.122,.184,.162,.071],[.723,x*.44,(z-.119)*.5,.157,.133,.049],
      [.79,x*.77,z*.78-.028,.177,.136,.064],[.864,x*.939,z*.91-.009,.192,.141,.043],
      [.922,x,z,.206,.149,.033],[.993,x,z,.216,.147,.035],
      [1.051,x,z,.192,.131,.046],[1.094,x,z,.117,.095,.013],[1.103,x,z,.066,.068]],7,.948,lo?14:20)
    stroke([[x,1.023,z,.096],[x,1.144,z+.027,.067],[x,1.204,z+.039,.069]],1.075,9)
    for(let s of sides){
       stroke([[x+.087*s,1.116,z,.026],[x+.113*s,1.081,z+.07,.028],
         [x+.11*s,1.034,z+.115,.032],[x+.094*s,1.023,z+.119,.027],
         [x+.115*s,.992,z+.119,.025],[x+.066*s,.899,z+.151,.023],
         [x+.017*s,.824,z+.159,.014]],.794,7)
       stroke([[x+.081*s,1.14,z+.019,.021],[x+.078*s,1.085,z+.089,.023],
          [x+.024*s,1.06,z+.136,.024],[x+.004*s,.931,z+.159,.009]],1.247,7)
    }
    for(let j=0;j<3;j++)oval(x+.009,.877+j*.043,z+.154,.009,.009,.006,1.358,0,0,0,5)
    if(hale)box(x+.012,1.089,z+.134,.117,.033,.031,.624,0,.43,.027)
    else{
      oval(x,1.081,z+.109,.072,.032,.043,.67)
      stroke([[x,1.08,z+.12,.017],[x+.006,1.018,z+.131,.026],[x+.031,.974,z+.16,.016]],.766,6)
    }
 }
 function reader(a,pose){
    const {part,box,loft,oval,stroke,rod,lo}=a
    const hale=pose==='book',scott=pose==='hound'
    coat(a,pose)
    if(hale){
       // Halleck, crossed right knee and one arm hanging at ease.
       portrait(a,.047,1.239,-.047,.336,-.132,.073,1,pose)
       breeches(a,[-.112,.454,-.147],[-.073,.482,.327],[.031,.108,.294])
       breeches(a,[.137,.468,-.139],[-.056,.637,.308],[-.241,.299,.494])
       boot(a,.029,0,.318,.158)
       boot(a,-.214,.208,.455,-.617,.292)
       sleeve(a,[-.167,1.013,-.108],[-.262,.724,-.107],[-.31,.477,.156])
       palm(a,[-.31,.48,.157],-.341,.943,.873,1,.31,-1)
       sleeve(a,[.214,1.011,-.103],[.267,.711,-.036],[.121,.75,.264])
       palm(a,[.121,.75,.264],-.999,-.447,-1.432,1,.99)
       part(.059,.803,.253,-.231,.463,.31,1,()=>{
          box(0,0,0,.117,.179,.031,1.126)
          for(let s of sides)box(0,0,.019*s,.128,.19,.009,.682)
          box(-.062,0,0,.016,.192,.046,.891)
       })
       return
    }
    if(scott){
       // Scott leans forward toward his hands, with one foot on a ledge.
       portrait(a,-.022,1.194,.157,.461,.172,-.073,1.082,pose)
       breeches(a,[-.109,.441,-.123],[-.093,.515,.212],[.023,.105,.409])
       breeches(a,[.11,.478,-.13],[.201,.653,.142],[.238,.201,.361])
       boot(a,.023,.003,.419,.184,.08)
       boot(a,.236,.094,.359,.289)
       sleeve(a,[-.197,1.009,.037],[-.181,.737,.195],[.034,.784,.327])
       palm(a,[.034,.784,.327],1.176,.179,-.869,1,.435,-1)
       sleeve(a,[.18,.987,.01],[.247,.731,.054],[.233,.783,.289])
       palm(a,[.233,.783,.289],-1.015,-.122,-1.228,.968,1.107)
       box(.155,.734,.179,.228,.046,.207,1.041,-.213,.085)
       box(.155,.712,.179,.236,.014,.219,.619,-.213,.085)
       rod([.169,.752,.334],[.224,.894,.389],.007,1.362,6)
       stroke([[.007,.791,.35,.008],[.023,.707,.36,.009],[.073,.654,.327,.008],
         [.144,.728,.297,.009]],.733,6)
       return
    }
    // Burns, one leg folded underneath and the other thrown forwards.
    portrait(a,-.053,1.243,-.033,-.277,-.367,.159,1.022,pose)
    breeches(a,[-.115,.46,-.13],[-.143,.467,.209],[.177,.152,.105],true)
    breeches(a,[.105,.496,-.081],[.166,.551,.283],[.255,.106,.468],true)
    boot(a,.206,.063,.102,1.391,.14,true)
    boot(a,.242,.012,.461,.157,.07,true)
    sleeve(a,[-.228,.997,-.058],[-.292,.755,.012],[-.2,.864,.237])
    palm(a,[-.2,.864,.237],.931,-.227,1.624,1,.85,-1)
    rod([-.308,.958,.288],[.02,.911,.317],.007,1.337,6)
    sleeve(a,[.152,1.018,-.114],[.291,.851,-.142],[.412,.69,.03])
    palm(a,[.412,.69,.031],-.09,.692,-1.199,1,.79)
    box(.416,.562,.162,.044,.211,.141,1.176,.089,.392,-.135)
    stroke([[.381,.487,.194,.017],[.406,.543,.145,.023],[.443,.663,.098,.018]],.843,6)
 }
 function readingChair(a,pose){
    const {part,box,loft,oval,stroke,rod,lo}=a
    if(pose==='book'){
      box(0,.383,-.118,.489,.073,.528,.779)
      for(let s of sides){
         stroke([[.214*s,.007,.162,.033],[.192*s,.027,.14,.018],
          [.177*s,.104,.127,.027],[.177*s,.219,.109,.023],
          [.213*s,.299,.123,.032],[.226*s,.336,.151,.042],[.205*s,.371,.144,.037]],.917,7)
         stroke([[.214*s,.006,-.398,.029],[.211*s,.366,-.342,.032],
           [.212*s,.669,-.397,.046],[.222*s,.914,-.449,.049],
           [.208*s,1.01,-.402,.058]],.83,7)
         oval(s*.222,.339,.165,.034,.036,.025,1.123)
      }
      box(0,.657,-.396,.389,.556,.042,.684,0,-.152)
      drape(a,[[.113,1.067,-.059,.218,.955,-.446,.084,.051,-.021],
        [.208,.921,.047,.213,.934,-.452,.057,.031,.015],
        [.11,.52,.239,.24,.691,-.438,.114,-.063,.064],
        [.143,.423,.147,.205,.303,-.393,.137,.069,.016],
        [.223,.306,.06,.177,.104,-.39,.091,-.061,-.038],
        [.121,.034,-.142,.13,.012,-.412,.131,.026,.01]],4,.957)
      drape(a,[[-.219,.946,-.361,.214,.976,-.403,0,.067,-.13],
        [-.237,.597,-.311,.244,.553,-.312,0,.062,-.123],
        [-.162,.059,-.316,.203,.034,-.359,0,.023,-.087]],5,.756)
      return
    }
    const scott=pose==='hound'
    // Rough stone and mantle behind the seated pair.
    loft([[0,0,-.117,.311,.346,.112,.668],[.057,0,-.114,.323,.346,.097],
      [.23,-.007,-.158,.277,.277,.123],[.312,0,-.143,.259,.246,.096],
      [.421,.009,-.132,.251,.235,.089],[.446,-.031,-.13,.056,.084]],6,.73)
    drape(a,[[-.063,1.086,-.091,.129,1.045,-.053,-.112,.039,-.114],
      [-.221,.991,-.069,.209,.962,-.12,.015,.068,-.213],
      [-.24,.783,-.136,.246,.776,-.154,-.018,.091,-.205],
      [-.294,.471,-.181,.281,.516,-.153,.021,.013,-.273],
      [-.277,.181,-.093,.226,.146,-.143,-.013,.043,-.29],
      [-.345,.026,-.091,.293,.011,-.122,.047,.017,-.331]],6,.843)
    if(scott){
      drape(a,[[-.219,.564,.017,.179,.731,.121,.043,-.014,.051],
        [-.222,.553,.17,.312,.702,.21,.026,-.032,.081],
        [-.218,.512,.293,.342,.614,.258,.031,.024,.116],
        [-.174,.43,.346,.319,.548,.277,-.007,.031,.104],
        [-.117,.29,.388,.313,.428,.268,-.007,.036,.068],
        [-.044,.203,.452,.299,.414,.227,.051,.021,-.028]],4,.966)
      drape(a,[[.086,.638,.151,.227,.576,-.207,.102,.059,.031],
        [.169,.626,.211,.249,.47,-.215,.105,.017,.073],
        [.289,.417,.244,.24,.141,-.241,.052,.023,.041],
        [.258,.133,.042,.272,.023,-.214,.094,.029,.011]],3,.91)
      oval(.229,.057,.243,.092,.059,.178,.714)
    }else{
      // Diagonal plaid from shoulder, across lap, then beneath the knee.
      drape(a,[[.174,1.047,-.136,.066,1.096,-.043,.038,.047,.069],
        [.23,.964,-.031,.027,1.021,.081,.019,.021,.03],
        [.211,.839,.016,-.024,.924,.084,.019,.006,.021],
        [.149,.754,.064,-.117,.775,.089,.013,-.014,.04],
        [.034,.63,.101,-.203,.583,.062,.021,-.036,.038],
        [-.088,.568,.155,-.247,.49,.113,0,-.024,.02]],4,1)
      drape(a,[[.229,.624,.263,.245,.562,.052,.017,.037,.012],
        [.075,.517,.286,.109,.61,.049,.027,.041,-.013],
        [-.096,.543,.287,-.104,.634,.073,-.011,.054,.032],
        [-.194,.463,.25,-.262,.553,.002,-.017,.034,.011],
        [-.236,.279,.239,-.292,.244,-.106,-.021,-.013,.012],
        [-.284,.034,.18,-.29,.017,-.109,-.017,.051,.023]],4,.957)
      // Ploughshare and plough handles.
      box(-.219,.061,.218,.247,.072,.359,.761,.413,.186,.118)
      box(-.117,.079,.242,.324,.028,.298,1.15,-.274,-.218,-.307)
      stroke([[-.173,.024,.261,.028],[-.043,.163,.132,.034],
        [.205,.279,-.156,.028],[.297,.587,-.215,.027],[.342,.633,-.128,.024]],.904,7)
    }
 }
 function deerhound(a){
   const {part,oval,stroke,lo}=a
   part(-.291,.106,.301,.096,0,0,1,()=>{
      oval(.056,.012,.06,.191,.109,.129,.892,.2,0,.07,10)
      oval(-.128,.043,.028,.099,.142,.117,.889)
      stroke([[-.115,.108,.047,.087],[-.125,.192,.044,.078],
        [-.143,.244,.042,.069],[-.139,.311,.04,.067]],.93,11,[0,0,1],5)
      part(-.119,.317,.012,2.514,-.334,-.031,1,()=>{
        stroke([[0,-.029,-.058,.063,.066],[0,.012,-.012,.069,.079],
          [0,.018,.046,.058,.069],[0,.013,.081,.041,.046],
          [0,.003,.133,.029,.032],[0,.006,.176,.023,.028]],1.031,10,[0,1,0])
        oval(0,.029,.163,.028,.024,.025,.523)
        for(let t of sides){
          stroke([[.039*t,.043,-.054,.041],[.073*t,.012,-.029,.044],
            [.076*t,-.056,-.016,.039],[.091*t,-.093,-.007,.023]],.681,8)
          oval(.043*t,.039,.069,.009,.007,.007,.582)
        }
      })
      if(!lo)for(let j=0;j<11;j++){
         const x=-.108+j*.029,z=.116+.038*sin(j*.31)
         stroke([[x,.081,z-.036,.008],[x-.027,.045,z+.013,.011],
           [x+.011,-.018,z+.03,.01],[x+.012,-.063,z+.023,.007]],.895+.113*cos(j*5),5)
      }
      stroke([[.138,.07,.049,.042],[.217,.009,.072,.026],
        [.198,-.065,.094,.019],[.092,-.093,.111,.011]],.818,6)
   })
 }
 function* seated(k,m,x,z,w,d,H,total,yaw,pose){
   const y=base(x,z)+.046,h=pose==='book'?.123:.181
   const L=(total-H-h)/(pose==='hound'?1.331:1.365)
   const tint=pose==='scroll'?0x686047:pose==='book'?0x62503c:0x565443
   k.group(x,y,z,yaw,()=>plinth(k,m,pose,w,d,H));yield
   function cast(make){
     k.group(x,y+H+h,z,yaw,()=>{
       const a=mould(k,m.cast,tint)
       a.part(0,0,0,0,0,0,L,()=>make(a));a.flush()
     })
   }
   cast(a=>{
     const scale=pose==='book'?.559:.646
     bronzeFoot(a,w*scale/L,d*scale/L,h/L+.004)
     readingChair(a,pose)
   });yield
   if(pose==='hound'){cast(deerhound);yield}
   cast(a=>reader(a,pose));yield
 }
 function dramaturge(a){
    const {lo,loft,part,stroke,rod,oval,box}=a
    // Short mantle on the left shoulder, a manuscript held at the
    // chest. The opposing arm bends back to the waist.
    portrait(a,-.034,1.671,.043,-.325,.151,-.083,1.036,'quill')
    stroke([[.022,1.457,-.027,.08],[-.002,1.564,-.01,.067],[-.024,1.672,.029,.069]],1.088,10)
    loft([[.949,0,.001,.223,.178,.051],[.993,0,.006,.214,.166,.048],
      [1.065,.006,.012,.193,.148,.042],[1.106,.012,.01,.166,.132,.028],
      [1.201,.027,.003,.173,.127,.043],[1.273,.042,.007,.199,.142,.04],
      [1.347,.047,0,.224,.154,.039],[1.431,.056,-.011,.238,.147,.027],
      [1.481,.044,-.018,.188,.139,.017],[1.516,.016,-.02,.122,.1],
      [1.532,.004,-.02,.076,.076]],6,1.123,lo?14:22)
    for(let s of sides){
       const ankle=s===1?[.126,.115,-.096]:[-.094,.094,.092]
       const knee=s===1?[.149,.534,-.048]:[-.149,.516,.168]
       breeches(a,[.109*s,.921,0],knee,ankle,true)
       boot(a,ankle[0],0,ankle[2],s===1?.131:-.394,.005,true)
       const dx=s*.117
       loft([[.744,dx,.022,.094,.098,.036],[.759,dx,.026,.119,.112,.056],
         [.798,dx,.023,.132,.143,.081],[.874,dx,.022,.141,.153,.095],
         [.96,dx,.016,.13,.147,.067],[1.045,dx,.011,.086,.109,.09],
         [1.065,dx,.011,.077,.089,.088]],6,.665,lo?14:20)
       for(let j=0;j<7;j++){
         const u=TAU*j/7+.19
         const p=(y,x,z,w)=>[dx+x*sin(u),y,.022+z*cos(u),w,w*.641]
         stroke([p(.766,.119,.114,.021),p(.794,.129,.141,.023),
            p(.89,.151,.167,.027),p(.972,.127,.152,.024),p(1.011,.104,.141,.018)],
            .978,lo?4:6,[sin(u),0,cos(u)])
       }
       stroke([[.082*s,1.57,.018,.023],[.112*s,1.511,.091,.026],
          [.073*s,1.469,.101,.029],[.003,1.441,.131,.026]],1.217,7)
       stroke([[s*.193,1.042,.046,.017],[s*.116,1.019,.146,.017],
         [s*.042,.972,.186,.024],[0,.928,.185,.019]],1.199,6)
    }
    for(let j=0;j<7;j++)oval(.009-.007*j,.964+.057*j,.184-.007*j,.011,.011,.01,1.347,0,0,0,5)
    sleeve(a,[.243,1.448,-.021],[.414,1.262,-.125],[.247,1.102,.061],.084)
    palm(a,[.247,1.102,.061],-.677,.203,-1.22,1,.29)
    sleeve(a,[-.152,1.432,-.045],[-.249,1.217,.054],[-.117,1.348,.231],.077)
    palm(a,[-.117,1.348,.231],.476,-.846,1.555,1,.979,-1)
    part(-.079,1.428,.23,-.187,.237,-.245,1,()=>{
       box(0,0,0,.124,.163,.031,.873)
       box(0,.006,.018,.104,.16,.019,1.14)
       rod([-.062,-.074,.001],[-.062,.09,.001],.013,.701)
    })
    drape(a,[[.091,1.504,.073,.174,1.496,-.122,.079,.034,-.023],
      [.197,1.461,.038,.287,1.449,-.096,.048,.039,-.06],
      [.237,1.295,-.097,.311,1.273,-.172,.055,.03,-.013],
      [.232,1.031,-.016,.294,.967,-.231,.038,.007,-.018],
      [.278,.738,.033,.372,.607,-.238,.031,.033,-.014]],4,.817)
    drape(a,[[-.127,1.443,.018,.206,1.481,.012,-.064,.096,-.116],
      [-.24,1.433,-.023,.27,1.386,-.082,.003,.024,-.139],
      [-.249,1.236,-.064,.265,1.146,-.107,.014,.093,-.111],
      [-.288,.918,-.04,.287,.897,-.164,-.039,.054,-.123],
      [-.327,.707,-.026,.349,.614,-.237,-.012,-.137,-.168]],6,.798)
 }
 function explorer(a){
    const {lo,loft,part,stroke,rod,oval,box}=a
    // Open hand and long belt, cloak falling below the tunic hem.
    portrait(a,.081,1.678,.016,.389,-.269,.116,1.017,'flag')
    stroke([[.049,1.405,-.011,.114],[.054,1.559,.003,.08],[.07,1.677,.009,.071]],1.216,10)
    loft([[.701,.047,-.019,.255,.214,.057],[.726,.051,-.012,.26,.22,.076],
       [.757,.049,-.009,.251,.205,.077],[.821,.041,-.01,.243,.199,.071],
       [.972,.044,-.011,.206,.174,.064],[1.133,.052,-.006,.173,.141,.072],
       [1.197,.051,-.012,.171,.138,.042],[1.21,.05,-.009,.183,.147,.011,.635],
       [1.257,.05,-.013,.181,.146,.01,.711],[1.266,.05,-.015,.164,.126,.016],
       [1.339,.05,-.009,.198,.152,.034],[1.432,.051,-.011,.235,.16,.028],
       [1.496,.046,-.018,.193,.116,.036],[1.524,.047,-.012,.103,.121,.044],
       [1.553,.059,-.011,.087,.097,.027]],8,.93,lo?18:26)
    box(.034,1.229,.131,.077,.051,.021,1.406)
    oval(.051,1.464,.151,.046,.043,.019,1.148)
    for(let s of sides){
       const knee=[.044+s*.106,.523,s*-.12],ankle=[.003+s*.087,.109,s*-.067]
       breeches(a,[.058+s*.106,.937,-.033],knee,ankle,true)
       boot(a,ankle[0],.001,ankle[2],s*.133,.022,true)
       stroke([[.048+.09*s,1.565,.029,.029],[.04+.137*s,1.516,.092,.025],
         [.051+.101*s,1.509,.122,.017],[.051,1.455,.151,.014]],1.254,7)
       drape(a,[[.046+.103*s,1.547,.016,.034+.171*s,1.493,-.112,.061*s,.024,-.018],
        [.048+.191*s,1.421,.124,.049+.247*s,1.408,-.174,.015*s,.054,.002],
        [.04+.193*s,1.103,.061,.03+.265*s,1.097,-.211,.031*s,-.006,.013],
        [.049+.222*s,.827,.072,.034+.308*s,.823,-.218,.022*s,.038,.006],
        [.041+.283*s,.607,.056,.045+.339*s,.518,-.247,.011*s,-.017,.002]],4,.829)
    }
    drape(a,[[-.144,1.461,-.078,.213,1.46,-.079,-.022,.116,-.034],
       [-.206,1.369,-.152,.294,1.336,-.157,.009,.067,-.063],
       [-.269,.767,-.184,.334,.744,-.184,-.034,.053,-.096],
       [-.302,.534,-.219,.388,.54,-.246,.016,-.028,-.073]],6,.789)
    sleeve(a,[.244,1.431,-.034],[.391,1.237,.003],[.636,1.203,.094],.081)
    palm(a,[.637,1.2,.095],1.272,.068,-2.569,1.04,.103)
    sleeve(a,[-.137,1.465,-.044],[-.292,1.361,.126],[-.303,1.616,.238],.083)
    palm(a,[-.303,1.613,.238],.021,-1.151,1.609,1,1.094,-1)
 }
 function ensign(a){
   const {lo,loft,stroke,rod,box,oval,part}=a
   part(-.291,0,.165,0,0,0,1,()=>{
      loft([[0,0,0,.196,.193],[.037,0,0,.188,.184],[.045,0,0,.183,.178],
        [.09,0,0,.147,.146],[.358,0,0,.148,.145],[.381,0,0,.164,.153],
        [.41,0,0,.158,.159],[.428,0,0,.114,.117]],0,.811)
      oval(0,.571,0,.192,.193,.192,1.187,0,0,0,lo?11:16)
      const rope=[]
      for(let j=0;j<=56;j++){
         const t=j*PI/7
         rope.push([.181*sin(t),.028+.0054*j+.047*sin(t*1.279),.183*cos(t),.029,.03])
      }
      stroke(rope,.96,lo?6:9,[0,1,0],4)
      stroke([[0,.342,.171,.03],[-.181,.307,.097,.033],[-.207,.21,.021,.031],
         [-.191,.117,.103,.027],[-.118,.086,.168,.029],[.047,.08,.212,.029],
         [.17,.124,.148,.03],[.186,.261,.06,.029],[.129,.361,.103,.031]],1.091,8,[0,1,0],4)
      for(let s of sides){
         const coast=[[.03,.146],[.091,.123],[.083,.091],[.111,.073],[.084,.031],[.101,.014],[.087,-.044],
           [.039,-.062],[.019,-.091],[-.014,-.1],[-.009,-.039],[.041,-.013],[.012,.018],[-.018,.03]]
         stroke(coast.map(([x,y])=>[x*s,.571+y,s*Math.sqrt(.03694-x*x-y*y),.004]),1.369,4)
      }
   })
   rod([-.34,.158,-.036],[-.284,2.476,.371],.017,.878,9)
   rod([-.349,2.398,.36],[-.222,2.398,.36],.016,1.194,8)
   for(let [x,y,z] of [[-.352,2.398,.36],[-.221,2.398,.36],[-.284,2.479,.371]])oval(x,y,z,.023,.021,.022,1.34,0,0,0,6)
   drape(a,[[-.287,2.302,.324,-.29,2.28,.337,.003,.024,-.003,.009],
      [-.362,2.154,.19,-.29,2.146,.374,-.013,-.053,.027],
      [-.366,1.992,.179,-.277,1.976,.349,-.033,-.014,.016],
      [-.336,1.831,.231,-.27,1.834,.329,-.021,-.009,.011],
      [-.32,1.695,.278,-.269,1.698,.317,-.017,.012,.014,.008],
      [-.427,1.183,-.013,-.26,1.216,.264,-.046,-.041,.013],
      [-.44,.728,-.172,-.294,1.141,.273,-.048,-.061,.015]],5,.977)
   drape(a,[[-.308,1.594,.267,-.293,1.594,.298,-.006,.022,.026],
      [-.367,1.26,-.046,-.259,1.123,.246,-.012,.056,-.012],
      [-.391,.893,-.163,-.251,.954,.199,.018,-.033,.018],
      [-.381,.484,-.227,-.24,.861,.165,.024,-.012,.024]],4,.79)
 }
 function* standing(k,m,x,z,w,d,H,total,yaw,pose){
   const y=base(x,z)+.046,will=pose==='quill',h=will?.113:.142,L=(total-H-h)/1.812
   k.group(x,y,z,yaw,()=>plinth(k,m,pose,w,d,H));yield
   function cast(make){
      k.group(x,y+H+h,z,yaw,()=>{
        const a=mould(k,m.cast,will?0x513f34:0x655c42)
        a.part(0,0,0,0,0,0,L,()=>make(a));a.flush()
      })
   }
   cast(a=>bronzeFoot(a,w*.593/L,d*.593/L,h/L+.003));yield
   cast(will?dramaturge:explorer);yield
   if(!will){cast(ensign);yield}
 }
 function* castingPalette(k){
   return yield* sharedPaint(k,'literaryMaterials',()=>literaryMaterials(k))
 }
 function distantCastingMaterial(k){
    return k.shared.mallDistantCast||=new k.T.MeshLambertMaterial({vertexColors:true,side:k.T.DoubleSide})
 }
 function distantCasting(k,w,d,H,total,pose){
   const material=distantCastingMaterial(k)
   const cast=mould(k,material,pose==='table'?0x603f26:0x454331)
   const ground=mould(k,material,pose==='table'?0xbfae99:pose==='hound'||pose==='scroll'?0x946b60:0x998a76)
   const table=pose==='table',s=table?.964:pose==='quill'||pose==='flag'?.594:.727,R=total-H
   ground.box(0,-.071,0,w,.421,d,.718)
   ground.box(0,H*.5,0,w*s,H,d*s)
   ground.box(0,H-.142,0,w*(s+.114),.173,d*(s+.114),1.046)
   ground.flush()
   const {box,oval,rod,loft}=cast
   function person(x,z,h,body,seated=false){
      const r=.074*body
      loft([[H,x,z,r*1.1,r*1.2],[H+h-body*.37,x,z,r*1.6,r*1.44],
        [H+h-body*.182,x,z,r*1.7,r*1.27],
        [H+h-body*.123,x,z,r*.538,r*.518]],0,.93,7)
      if(seated)box(x,H+h*.25,z+.11,body*.21,h*.44,body*.246,.818)
      oval(x,H+h-body*.073,z+.052,r*.872,r,r*.981,1.123,0,0,0,5)
   }
   if(table){
      person(0,-.51,R,R)
      for(let j of sides){person(j*1.105,.064,R*.837,R,true);box(j*1.426,H+.708,0,.063,1.439,.56)}
      box(0,H+1.159,.11,.991,.129,.954)
   }else if(pose==='flag'||pose==='quill'){
      person(0,0,R,R)
      if(pose==='flag')rod([-.405,H+.032,.103],[-.316,H+R*1.329,.396],.048,.939)
   }else{
      person(0,0,R,R,true)
      if(pose==='hound')oval(-.59,H+.433,.49,.277,.301,.399,1,0,0,0,5)
   }
   cast.flush()
 }
 // Concert Ground. The three busts are deliberately not built from the
 // seat-height mesh. Schiller and Herbert have cut Herm fronts. Beethoven
 // has a full cloak and a second, smaller standing figure below.
 function monument(a,rows,x=0,z=0){
    const {face}=a
    function cut([y,w,d,l=1]){
       const p=w*.5,q=d*.5,r=min(.019,.036*w,.036*d)
       return [[p-r,q],[-p+r,q],[-p,q-r],[-p,-q+r],[-p+r,-q],[p-r,-q],[p,-q+r],[p,q-r]]
         .map(([u,v])=>[x+u,y,z+v,l])
    }
    let prev=cut(rows[0])
    for(let i=1;i<rows.length;i++){
       const next=cut(rows[i])
       for(let j=0;j<8;j++){
          const u=(j+1)%8
          face(prev[j],next[j],next[u],prev[u])
       }
       prev=next
    }
    for(let i=0;i<8;i++)face(prev[(i+1)%8],prev[i],[x,rows.at(-1)[0],z,1.043])
 }
 function musicStone(k,m,who){
    const beethoven=who==='beethoven',poet=who==='schiller'
    const a=mould(k,m.granite,beethoven?0x888282:poet?0xae7a67:0xd09d74)
    const {rod,box,flush}=a
    if(beethoven){
       monument(a,[[-.398,2.006,2.006,.691],[.214,2.006,2.006,.872],[.241,1.988,1.988]])
       monument(a,[[.234,1.513,1.586,.783],[.612,1.513,1.586],[.634,1.504,1.577],
        [.656,1.176,1.288,.912],[.873,1.148,1.262],[.914,1.139,1.266],
        [.949,1.048,1.209,.943],[.967,1.106,1.247],[.999,1.106,1.247,.857],
        [1.032,1.019,1.192,.914],[1.061,1.013,1.186],
        [3.136,.791,.813],[3.156,.89,.881,.711],[3.193,.87,.866,.883],
        [3.211,.834,.859],[3.403,.834,.859,.879],[3.417,.866,.903,.725],
        [3.471,.958,.931,1.116],[3.522,1.103,1.072],[3.553,1.092,1.064,.927],
        [3.601,1.162,1.136,.953],[3.649,1.18,1.161],[3.693,1.023,1.017,1.21],
        [3.761,.701,.721,1.122],[3.837,.662,.678]],0,-.178)
       // Pedestal extension supports the smaller Muse of Music.
       monument(a,[[.229,.831,.396,.721],[.623,.831,.396],
          [.651,.732,.511,.889],[1.176,.687,.489],[1.201,.658,.478,1.113]],0,.603)
       incise(k,m,8,.797,.174,0,3.309,.256)
    }else if(poet){
       monument(a,[[-.33,.927,.921,.641],[.149,.927,.921,.794],
         [.184,.885,.879],[.238,.84,.834],[.484,.826,.82,.967],
         [.499,.814,.808,.856],[.512,.825,.819,.972],
         [2.184,.719,.713],[2.212,.706,.7],[2.244,.636,.628,1.094]])
       for(let [idx,y,w,h] of [[12,1.886,.571,.05],[13,1.842,.571,.039],
         [9,1.754,.659,.127],[14,1.663,.539,.059],[15,1.474,.352,.047],[16,1.429,.48,.051]])
         incise(k,m,idx,w,h,0,y,.364+(2.184-y)*.032)
    }else{
       monument(a,[[-.291,1.415,1.299,.696],[.219,1.415,1.299,.868],
         [.239,1.39,1.285],[.251,1.024,1.042],[.372,1.011,1.021],
         [.387,.948,.951,.881],[.445,.84,.858],[.552,.765,.787,.968],
         [.575,.806,.833,.784],[.604,.769,.801,.985],
         [2.273,.712,.719],[2.293,.743,.746,.873],[2.318,.736,.744],
         [2.441,.761,.76],[2.476,.816,.813,1.149],[2.507,.84,.823],[2.549,.731,.72]])
       for(let [idx,y,w,h] of [[17,1.369,.611,.111],[18,1.263,.649,.126],[19,1.156,.476,.072]])
          incise(k,m,idx,w,h,0,y,.364+(2.273-y)*.024)
       for(let i=-7;i<=7;i++)box(i*.046,2.376,.384,.018,.118,.019,1.103)
    }
    flush()
 }
 function musicPortrait(a,who){
    const {lo,stroke,box,part,oval,rod,loft,skin}=a
    const beethoven=who==='beethoven',poet=who==='schiller'
    if(beethoven){
       monument(a,[[-.032,.641,.633],[.066,.619,.593,.751],[.094,.548,.521],
         [.133,.519,.501],[.174,.502,.481],[.204,.529,.495]],0,-.178)
       part(0,.179,-.178,-.145,0,0,2.321,()=>{
          loft([[0,0,0,.122,.095],[.032,0,0,.151,.106],[.091,0,0,.209,.134,.041],
           [.119,0,-.014,.237,.141,.044],[.154,0,-.009,.233,.137,.027],
           [.216,0,-.012,.199,.128,.026],[.256,0,.002,.151,.098,.026],
           [.269,0,.002,.083,.078,.027]],6,.928,lo?12:18)
          stroke([[0,.2,0,.085],[.004,.318,.038,.087],[.01,.382,.061,.066]],.911,10)
          portrait(a,.011,.374,.082,.176,.212,.071,1.129,who)
          for(let s of sides){
            stroke([[.064*s,.285,.041,.024],[.139*s,.237,.059,.029],
              [.091*s,.179,.109,.023],[.031*s,.122,.141,.021]],1.154,7)
            stroke([[.139*s,.188,.101,.014],[.107*s,.104,.134,.029],
              [.021*s,.069,.15,.031]],.891,7)
            for(let j=0;j<3;j++){
               const d=j*.031
               stroke([[s*.001,.487,.126-d,.022],[s*.079,.514,.133-1.4*d,.021],
                  [s*.113,.494,.118-1.6*d,.027],[s*.118,.451,.114-1.9*d,.021],
                  [s*.085,.43,.103-1.8*d,.015]],.794,6,[0,0,1],4)
            }
          }
          drape(a,[[-.221,.122,.007,-.143,.055,.058,-.016,.029,.029,.012],
           [-.161,.126,.114,-.101,.026,.092,-.011,.007,.018,.009],
           [.003,.148,.136,.028,.011,.121,.043,.024,.038,.014],
           [.121,.179,.123,.141,.04,.084,.009,-.003,.016,.008],
           [.207,.114,.046,.111,.003,.063,.017,-.026,.014,.01]],4,1.065)
          oval(.014,.236,.126,.058,.027,.037,.901)
       })
       return
    }
    if(!poet){
       // Laurel wreath on Herbert's rose granite pedestal.
       for(let t of sides){
          const arc=[]
          for(let j=0;j<=11;j++){
             const r=.253*j,x=-.155*t*sin(r-.183),y=-.174*cos(r),z=.372-y*.024
             arc.push([x,y-.812,z,.009])
             if(j>0&&j<11){
                oval(x-t*.02*cos(r),y-.797,z+.026,.019,.058,.009,.925,0,0,t*(2.181-r),5)
                oval(x+t*.022*cos(r),y-.805,z+.022,.017,.051,.009,.833,0,0,t*(.952-r),5)
             }
          }
          stroke(arc,.682,5)
       }
       monument(a,[[-.012,.57,.507],[.073,.553,.481,.717],[.123,.567,.483]])
    }
    const y=poet?0:.093,L=poet?1:.883
    part(0,y,0,0,0,0,L,()=>{
       // A square section opens to sloping shoulders, then a narrow neck.
       const profile=[[0,.298,.25],[.192,.294,.243],[.308,.293,.24],[.409,.327,.208],
        [.478,.351,.174],[.532,.229,.141],[.577,.147,.129]]
       skin(16,profile.length,(j,t)=>{
          const [h,w,d]=profile[j],p=j<3?.21:j===3?.494:.864
          return [w*Math.sign(sin(t))*Math.pow(abs(sin(t)),p),h-.081*(j===3||j===4?1:0)*cos(t),
            d*Math.sign(cos(t))*Math.pow(abs(cos(t)),p),1.031]
       })
       stroke([[0,.44,0,.179],[0,.567,0,.151],[.009,.676,.043,.116],[.006,.747,.042,.098]],1,11)
       portrait(a,.007,.816,.063,poet?-.08:.24,poet?.12:-.096,poet?-.033:.063,poet?1.899:1.97,who)
       for(let s of sides){
          stroke([[s*.041,.518,.135,.011],[s*.116,.491,.151,.013],
            [s*.254,.476,.08,.008]],1.135,6)
          if(!poet){
            stroke([[0,.699,.259,.015],[.027*s,.69,.25,.024],[.071*s,.651,.249,.027],
              [.096*s,.659,.212,.01]],.672,7)
          }
       }
    })
 }
 function musicMuse(a){
    const {part,rod,stroke,oval,skin,loft,box,lo}=a
    part(0,1.21,.67,.218,0,0,.947,()=>{
       bronzeFoot(a,.573,.372,.033)
       // Floor length peplos bundled over the left arm and held at the
       // waist by two narrow cords.
       loft([[0,.021,-.026,.276,.182,.108,.826],[.037,.029,-.018,.268,.176,.107],
         [.096,.032,-.031,.237,.156,.122],[.237,.046,-.054,.223,.151,.129],
         [.391,.053,-.009,.201,.157,.124],[.685,.063,.018,.19,.139,.09],
         [.882,.044,.03,.182,.141,.068],[.984,.023,.027,.175,.154,.079],
         [1.079,.016,.022,.127,.118,.055],[1.107,.017,.015,.131,.126,.015,.636],
         [1.121,.015,.018,.132,.128,.008],[1.133,.012,.015,.143,.121,.041,.742],
         [1.168,.01,.01,.171,.133,.069],[1.241,.012,.011,.181,.127,.077],
         [1.287,.01,.016,.191,.14,.055],[1.323,.011,.01,.181,.132,.061],
         [1.364,.008,.004,.167,.116,.048],[1.409,.007,0,.124,.086,.061],
         [1.433,.007,-.021,.062,.063,.037]],9,1.071,lo?18:27)
       stroke([[.001,1.36,-.011,.087],[0,1.471,.002,.057],[.001,1.536,.02,.063]],1.123,9)
       portrait(a,-.011,1.587,.047,-.499,-.027,-.101,.972,'anthony')
       oval(0,1.622,-.074,.068,.061,.058,.819)
       for(let s of sides){
          stroke([[.052*s,1.431,.026,.017],[.145*s,1.392,.033,.043],
            [.124*s,1.343,.104,.031],[.059*s,1.287,.132,.026],
            [-.018,1.252,.153,.02]],1.095,6)
          oval(.116*s,.043,.127,.049,.039,.084,1.084)
       }
       drape(a,[[-.164,1.378,-.041,-.137,1.354,.036,-.052,.022,.013,.01],
         [-.169,1.226,-.106,-.118,1.189,.128,-.039,.032,.002,.011],
         [-.161,.954,-.113,-.137,1.096,.121,-.037,.036,.041,.01],
         [-.195,.762,-.094,-.108,.869,.116,-.04,.026,.029,.012],
         [-.202,.362,-.107,.013,.627,.181,-.052,.052,.037,.013],
         [-.235,.025,-.094,.046,.287,.147,-.048,.032,.068,.014]],4,.929)
       stroke([[-.154,1.364,.039,.063],[-.177,1.311,.137,.065],
         [-.151,1.198,.273,.05],[-.114,1.168,.342,.043],
         [-.048,1.137,.415,.042],[.031,1.134,.489,.027]],1.136,9)
       palm(a,[.032,1.134,.486],.67,-.123,1.113,.973,.763,-1)
       stroke([[.162,1.357,.003,.058],[.195,1.213,-.011,.051],
         [.223,1.102,.023,.043],[.214,1.057,.073,.044],[.191,1.012,.189,.036],
         [.191,1.017,.259,.024]],1.105,9)
       palm(a,[.191,1.017,.251],.663,.362,-1.132,.843,.991)
       part(.206,.945,.263,-.034,-.257,.195,1,()=>{
          box(0,-.081,0,.188,.051,.062,.847)
          rod([-.085,.127,0],[.085,.127,0],.009,1.034)
          for(let s of sides)stroke([[.031*s,-.089,0,.019],[.094*s,-.051,0,.022],
            [.109*s,.034,0,.023],[.074*s,.121,0,.014],[.084*s,.169,0,.019]],.956)
          for(let i=-2;i<=2;i++)rod([.021*i,-.061,0],[.026*i,.134,0],.0027,1.151,4)
       })
    })
 }
 function* musical(k,m,x,z,w,d,H,total,yaw,who){
    const y=base(x,z)+.027
    k.group(x,y,z,yaw,()=>musicStone(k,m,who));yield
    k.group(x,y+H,z,yaw,()=>{
       const a=mould(k,m.cast,who==='schiller'?0x455849:who==='herbert'?0x395441:0x526453)
       musicPortrait(a,who);a.flush()
    });yield
    if(who==='beethoven'){
       k.group(x,y,z,yaw,()=>{
          const a=mould(k,m.cast,0x385949)
          musicMuse(a);a.flush()
       });yield
    }
 }
 // Fratin's group. The nearer bird folds its inside wing over the
 // quarry, the far one stretches the secondary feathers above the rock.
 function wing(a,line,limb){
    const {lo,skin,stroke,face}=a
    const n=lo?12:20
    function at(v,t){
       const j=min(line.length-2,Math.floor((line.length-1)*v)),u=(line.length-1)*v-j
       const [x,y,z,dx,dy,dz]=line[j].map((p,i)=>p+u*(line[j+1][i]-p))
       return [x+dx*t,y+dy*t,z+dz*t+.042*sin(PI*t)*sin(PI*v)]
    }
    skin(n+1,4,(j,t,i)=>[...at(i/n,j/3),limb*(1-.111*j)],true)
    const stem=[]
    for(let i=0;i<=n;i++){
       const t=i/n
       stem.push([...at(t,.047),.008+.047*(1-t),.006+.044*(1-t)])
    }
    stroke(stem,limb*1.041,6,[0,0,1])
    // Broad flight feathers remain joined under the smaller coverts.
    const count=lo?12:19
    for(let j=0;j<count;j++){
       const p=.014+.968*j/(count-1),l=p*.099*(1-p),r=.014+.041*sin(PI*p)**.64
       for(let i=0;i<(lo?2:3);i++){
          const t=.991-i*.241,v=.086+.164*i,X=p+.009*sin(4*j*i)
          const point=(s,w,m=1)=>{
             let [x,y,z]=at(max(0,min(.995,X-l*(1-s))),s*t)
             return [x,y,z+(.013+.021*i)*sin(PI*p)+.005,.914*w*r,w*.017,m]
          }
          stroke([point(v,.77),point(.68,.955),point(.96,1),point(1.032,.704),
            point(1.086,.043,.911)],limb*(.862+.074*i+.093*cos(j*4.32)),lo?4:5,[0,0,1])
       }
    }
 }
 function fratinRocks(a){
    const {lo,loft,oval,stroke,part,rod,skin}=a
    loft([[-.021,0,0,.463,.437,.077],[.033,.021,.025,.481,.441,.071],
      [.117,-.017,.013,.394,.398,.142],[.239,.033,.003,.47,.381,.181],
      [.289,-.069,.041,.415,.377,.219],[.42,.032,.017,.493,.379,.192],
      [.524,-.026,.023,.407,.374,.157],[.58,-.035,-.018,.362,.317,.117],
      [.617,.02,-.044,.306,.214,.109],[.647,0,-.038,.013,.015,.093]],7,.764,lo?13:19)
    const r=rand(7751)
    for(let i=0;i<(lo?16:35);i++){
       const t=r()*TAU,h=r()*.47,q=.049+.071*r()
       oval(.419*sin(t),h+.076,.353*cos(t),q,q*(.6+r()),q*(.4+r()),
          .701+r()*.293,t,.416,-t*.117,5)
    }
    // The Alpine goat, body stretched along the rocky shelf.
    oval(-.034,.609,-.042,.361,.174,.176,.894,-.63,.01,.223,10)
    stroke([[.063,.649,.024,.121],[.073,.635,.204,.128],[.082,.551,.394,.093]],1.011,9)
    part(.078,.533,.391,-.214,.587,-.292,1,()=>{
       stroke([[0,0,-.064,.11,.104],[-.009,.017,.023,.102,.094],
         [0,.017,.116,.076,.057],[0,-.014,.219,.046,.048],
         [0,-.007,.241,.029,.037]],.993,9,[0,1,0])
       for(let s of sides){
          oval(.066*s,.052,.089,.025,.026,.021,1.102,0,0,0,5)
          stroke([[.051*s,.068,-.032,.041],[.123*s,.174,-.021,.033],
            [.171*s,.178,.012,.028],[.218*s,.129,.041,.019],
            [.221*s,.053,.042,.011],[.21*s,.021,.027,.004]],1.081,7,[0,0,1],4)
          stroke([[.06*s,.033,-.043,.027],[.154*s,.014,-.044,.023],[.167*s,-.037,-.027,.018]],.881,6)
       }
       stroke([[.006,-.037,.184,.035],[.015,-.126,.103,.021],[.019,-.176,.016,.007]],.829,7)
    })
    stroke([[-.117,.638,.03,.066],[-.226,.596,.223,.051],
        [-.309,.555,.309,.043],[-.346,.424,.391,.029],
        [-.404,.259,.424,.021],[-.466,.091,.431,.034]],.957,7)
    stroke([[-.149,.634,-.064,.056],[-.277,.585,.084,.051],
       [-.441,.499,.153,.043],[-.488,.311,.12,.024],[-.561,.212,.103,.029]],.91,7)
 }
 function raptor(a,high){
    const {stroke,oval,part,lo}=a
    if(high){
       wing(a,[[-.193,1.163,-.149,-.021,-.32,.029],
         [-.399,1.279,-.143,-.073,-.399,.033],[-.632,1.451,-.104,-.114,-.469,.061],
         [-.901,1.564,-.04,-.084,-.427,.003],[-1.139,1.549,.026,-.008,-.373,-.058],
         [-1.36,1.444,.119,.026,-.227,-.101],[-1.537,1.212,.122,.013,-.029,-.01]],.983)
       wing(a,[[-.122,1.233,-.16,.037,-.304,-.016],
         [.049,1.354,-.234,.172,-.336,-.027],[.216,1.573,-.346,.163,-.337,-.046],
         [.445,1.698,-.425,.137,-.316,-.029],[.731,1.785,-.411,.026,-.201,-.064],
         [.961,1.763,-.36,.017,-.028,-.038]],1.074)
    }else{
       wing(a,[[.275,1.069,.201,-.041,-.238,.037],[.221,1.263,.241,-.174,-.223,.008],
         [.097,1.488,.277,-.196,-.189,-.022],[-.027,1.696,.318,-.158,-.183,-.024],
         [-.152,1.871,.268,-.069,-.128,-.053],[-.297,1.926,.237,.017,-.03,-.039]],1.013)
       wing(a,[[.291,1.046,.079,.008,-.249,.022],
         [.593,1.101,.039,.002,-.289,.034],[.869,1.221,.004,.015,-.313,.036],
         [1.14,1.222,.001,.046,-.273,.027],[1.34,1.126,.031,.024,-.148,.011],
         [1.521,.962,.146,.009,-.033,-.002]],.911)
    }
    const x=high?-.189:.318,y=high?.763:.699,z=high?-.104:.128
    part(x,y,z,high?-.422:-1.018,high?-.127:.314,high?-.14:-.21,1,()=>{
       stroke([[0,.005,-.214,.087],[0,.101,-.13,.147],
         [0,.26,-.07,.182],[0,.354,.007,.178],
         [0,.396,.084,.159],[0,.43,.156,.118]],1.041,12,[1,0,0],4)
       stroke([[0,.182,-.081,.158],[0,.083,-.279,.134],
         [0,-.149,-.369,.113],[0,-.294,-.389,.043]],.71,7,[0,0,1],3)
       part(0,.408,.121,high?-.493:.315,high?-.856:.163,high?.098:.214,1,()=>{
         stroke([[0,0,-.04,.123],[0,.006,.117,.102],
           [0,.012,.239,.084],[0,.012,.307,.074],[0,.014,.356,.061]],1.111,9,[0,1,0],4)
         stroke([[0,.032,.329,.059],[0,.014,.399,.052],[0,.017,.464,.026],
           [0,-.004,.499,.016],[0,-.053,.483,.008]],1.277,7,[0,1,0])
         for(let s of sides){
           oval(.062*s,.037,.287,.023,.019,.021,.593,0,0,0,5)
           stroke([[.042*s,.081,.219,.009],[.071*s,.064,.28,.018],[.049*s,.053,.379,.008]],1.361,6)
         }
       })
       const n=lo?4:7
       for(let i=0;i<n;i++)for(let j=0;j<(lo?3:5);j++){
          const t=(i/(n-1)-.5)*PI*.89+.038*cos(j*2.3),h=.123+.062*j
          const r=.152+.034*sin(j*.8),p=r*sin(t),q=r*cos(t)-.112+.029*j
          stroke([[p,h+.071,q,.019],[p*1.101,h+.021,q+.026,.031],
            [p*1.18,h-.043,q+.042,.019],[p*1.23,h-.057,q+.047,.008]],.954+.103*cos(i*1.36+j*.692),5)
       }
    })
    for(let s of sides){
       const X=x+.088*s
       stroke([[X,y+.151,z+.026,.064],[X-.016,y+.02,z+.051,.046],
         [X-.076,y-.049,z+.084,.029],[X-.123,y-.071,z+.114,.023]],1.084,7)
       for(let i=-1;i<=1;i++)stroke([[X-.093,y-.062,z+.094,.013],
          [X-.117+i*.038,y-.063,z+.151,.011],[X-.139+i*.047,y-.096,z+.176,.009],
          [X-.109+i*.039,y-.121,z+.167,.005]],1.149,5)
    }
 }
 function* eagles(k,m,x,z,w,d,H,total,yaw){
    const y=base(x,z)+.025,rise=(total-H)/1.951
    k.group(x,y,z,yaw,()=>{
       const a=mould(k,m.granite,0xb8af9f)
       monument(a,[[-.368,w,d,.69],[.179,w,d,.811],[.218,w-.06,d-.06],
          [.261,1.53,1.53,.939],[.443,1.476,1.476,.884],
          [.481,1.267,1.267,.934],[.523,1.201,1.201,.863],
          [H-.287,1.126,1.126],[H-.266,1.198,1.198,.861],
          [H-.152,1.191,1.191,.993],[H-.123,1.094,1.094,1.051],[H,1.094,1.094]])
       for(let s of sides)a.box(.474*s,1.035,.583,.026,1.002,.038,1.069)
       for(let [i,q,t,v] of [[20,1.147,.69,.071],[21,1.041,.813,.105],[22,.952,.526,.073]])
          incise(k,m,i,t,v,0,q,.591-(q-1)*.038)
       a.flush()
    });yield
    for(let p of [0,1,-1]){
       k.group(x,y+H,z,yaw,()=>{
          const a=mould(k,m.cast,0x4c4836)
          a.part(0,0,0,0,0,0,rise,()=>p?raptor(a,p===1):fratinRocks(a));a.flush()
       });yield
    }
 }
 function flagCloth(k){
    const {T}=k
    const tex=k.tex(384,416,c=>{
      for(let j=0;j<13;j++){
        c.fillStyle=j%2?'#f3eee3':'#ae2b37'
        c.fillRect(0,j*16,384,16)
      }
      c.fillStyle='#253769';c.fillRect(0,0,154,112)
      c.fillStyle='#fbf4df'
      for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++){
         const x=(j+.5+.5*(i%2))*25.666,y=(i+1)*11.2
         c.beginPath()
         for(let u=0;u<10;u++){
           const r=u%2?2.27:5.28
           c.lineTo(x+sin(PI*u/5)*r,y-cos(PI*u/5)*r)
         }
         c.closePath();c.fill()
      }
      c.fillStyle='#151717';c.fillRect(0,208,384,208)
      c.fillStyle='#f0f1e8';c.textAlign='center'
      c.font='bold 28px Georgia';c.fillText('POW ★ MIA',192,244)
      c.font='bold 14px Georgia';c.fillText('YOU ARE NOT FORGOTTEN',192,401)
      c.beginPath();c.arc(192,313,58,0,TAU);c.fill()
      c.fillStyle='#151717';c.beginPath();c.arc(186,304,27,0,TAU);c.fill()
      c.fillRect(169,312,27,31);c.beginPath()
      c.moveTo(149,349);c.lineTo(173,325);c.lineTo(213,339);c.lineTo(227,357)
      c.lineTo(172,362);c.closePath();c.fill()
      c.fillRect(225,288,5,51);c.fillRect(215,286,21,7)
    },true)
    const m=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})
    window.CityParkland?.flagWind?.(k,m,false)
    return m
 }
 function flags(k,lod){
   const {T}=k,m=k.shared.mallFlagstaff||=flagCloth(k)
   for(let j of [0,1]){
      const w=j?2.833:5.228,h=j?1.667:2.753,y=j?23.39:26.82
      const g=new T.PlaneGeometry(1,1,lod?8:25,lod?3:9)
      const p=g.attributes.position,u=g.attributes.uv
      for(let i=0;i<p.count;i++){
         const x=u.getX(i),v=u.getY(i),a=7.31*x+.492*v+j
         p.setXYZ(i,-.147-x*w*.942,y-(1-v)*h-w*.096*x-.279*x*x,.364*x*sin(a))
         u.setXY(i,x,(1-j+v*.97+.015)*.5)
      }
      g.computeVertexNormals();k.add(g,m)
   }
 }
 function memorialEagle(a){
    const {part,stroke,rod,oval,loft,lo}=a
    oval(0,.132,.061,.08,.138,.07,.904,0,-.22,.01)
    stroke([[0,.156,.081,.068],[-.014,.224,.09,.053],
      [-.036,.274,.13,.039],[-.069,.263,.166,.023],[-.072,.244,.181,.011]],1.15,7)
    for(let s of sides){
       stroke([[0,.015,.01,.016],[s*.047,.065,.036,.014],[s*.056,.119,.057,.015]],.824)
       stroke([[s*.039,.159,.049,.034],[s*.141,.224,.058,.027],[s*.242,.296,.029,.014]],1.128,6)
       for(let i=0;i<6;i++){
          const t=(i+1)/7
          stroke([[s*(.021+.207*t),.15+.139*t,.061,.028],
             [s*(.059+.193*t),.099+.135*t,.06,.033],
             [s*(.075+.188*t),.042+.116*t,.053,.011]],.916+.124*t,lo?4:5)
       }
    }
 }
 function* staff(k,m,x,z,w,d,H,total,yaw){
    const y=base(x,z)+.064
    flagCourt(k,m,x,z);yield
    k.group(x,y,z,yaw,()=>{
       const a=mould(k,m.granite,0xb8af9e)
       monument(a,[[-.396,2.286,2.286,.701],[.163,2.286,2.286,.947],
         [.207,2.19,2.19],[.255,1.507,1.507],[.448,1.469,1.469,.97],
         [.512,1.422,1.422],[.596,1.246,1.246],[.636,1.196,1.196,.918],
         [1.497,1.124,1.124],[1.528,1.171,1.171,.932],
         [1.614,1.166,1.166],[1.721,1.069,1.069],[1.854,.966,.966]])
       for(let s of sides){
          a.box(.446*s,1.074,.589,.041,.764,.078,1.122)
          if(s<0)a.rod([0,.693,s*.585],[0,1.435,s*.558],.029,.473,6)
       }
       const plaque=[26,27,28,29,23,30,31,32]
       for(let j=0;j<plaque.length;j++){
          const y=1.369-.081*j
          incise(k,m,plaque[j],j===3?.33:j===4?.732:.637,j===4?.069:.053,0,y,.57+.038*(1.497-y))
       }
       a.flush()
    });yield
    k.group(x,y+1.845,z,yaw,()=>{
       const a=mould(k,m.cast,0x554632)
       a.loft([[-.006,0,0,.473,.473],[.041,0,0,.481,.481],[.085,0,0,.413,.413],
         [.161,0,0,.381,.381],[.201,0,0,.404,.404],[.219,0,0,.365,.365],
         [.281,0,0,.299,.299],[.332,0,0,.286,.286],[.451,0,0,.304,.304],
         [.558,0,0,.313,.313],[.587,0,0,.291,.291],[.724,0,0,.241,.241],
         [.861,0,0,.184,.184],[.918,0,0,.194,.194],[.977,0,0,.182,.182],
         [1.371,0,0,.167,.167],[1.398,0,0,.193,.193],[1.459,0,0,.181,.181],
         [1.492,0,0,.126,.126]],0,.891,20)
       for(let j=0;j<4;j++)a.part(0,0,0,j*PI/2,0,0,1,()=>{
          a.oval(0,.401,.276,.117,.148,.047,1.067)
          a.oval(0,.407,.317,.073,.094,.026,.727)
          for(let s of sides)a.stroke([[s*.064,.613,.262,.017],[s*.091,.717,.213,.029],
            [s*.043,.778,.196,.021],[s*.016,.854,.169,.008]],1.141,6)
          a.part(0,.051,.376,.734,0,0,1,()=>memorialEagle(a))
       })
       a.flush()
    });yield
    k.group(x,y,z,yaw,()=>{
       const a=mould(k,m.granite,0xf6f0db)
       a.loft([[3.256,0,0,.123,.123],[9.925,0,0,.112,.112],
        [17.463,0,0,.084,.084],[25.782,0,0,.069,.069],[27.14,0,0,.065,.065]],0,1.107,10)
       a.oval(0,27.214,0,.103,.109,.103,.976)
       for(let s of sides)a.rod([-.131,3.631,.071*s],[-.147,27.045,.011*s],.009,.723)
       a.box(0,27.036,0,.379,.057,.133)
       a.flush()
       flags(k,false)
    });yield
 }
 function* tablet(k,m,x,z,w,d,H,total,yaw){
   k.group(x,base(x,z)+.039,z,yaw,()=>{
      const a=mould(k,m.granite,0xa59a89)
      a.box(0,-.013,0,w,.231,d,.856)
      a.box(0,.159,0,w-.047,.202,d-.074,1.107,0,.353)
      a.flush()
      const b=mould(k,m.cast,0x42533c)
      b.box(0,.268,0,.554,.029,.361,.718,0,.353)
      for(let s of sides)for(let t of sides)b.oval(s*.237,.286-.044*t,t*.122,.013,.013,.013,1.26,0,0,0,5)
      b.flush()
      const g=new k.T.PlaneGeometry(.466,.069),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setY(i,1-(26-uv.getY(i))/m.words.length)
      g.rotateX(-PI/2+.353);g.translate(0,.288,0)
      k.add(g,m.letters)
   });yield
 }
 // Low octagonal surround for the flagstaff. The grade is sampled
 // along each stone joint so the outer edge stays seated in the turf.
 function flagCourt(k,m,x,z){
   const a=mould(k,m.granite,0xb6a993),{face}=a
   const point=(s,t)=>{
      const u=PI*.125+PI*s/4,v=u+PI/4
      return [3.482*(sin(u)*(1-t)+sin(v)*t),3.482*(cos(u)*(1-t)+cos(v)*t)]
   }
   function at(s,t,r,h,l){
      const [u,v]=point(s,t),X=x+r*u,Z=z+r*v
      return [X,base(X,Z)+h,Z,l]
   }
   const n=k.eco?3:5
   for(let j=0;j<8;j++)for(let i=0;i<n;i++){
      const left=i/n,right=(i+1)/n
      let X=at(j,left,0,.059,.86),Y=X
      for(let q=1;q<=n;q++){
        const l=(q===n?.82:q===n-1?1.041:.935)+.03*cos(j*3.307)
        const A=at(j,left,q/n,.059,l),B=at(j,right,q/n,.059,l)
        if(q===1)face(X,A,B)
        else face(X,A,B,Y)
        X=A;Y=B
      }
      face(X,at(j,left,1,-.324,.563),at(j,right,1,-.324,.563),Y)
      if(i===0){
         for(let v=1;v<n;v++){
           const u=v/n,q=(v+1)/n
           face(at(j,0,u,.063,.572),at(j,0,q,.063,.572),
             at(j,.006,q,.063,.576),at(j,.006,u,.063,.576))
         }
      }
   }
   a.flush()
 }
 function concertWalk(u,v){
    const x=u+westX,z=v+westZ,dx=abs(x+63.12),dz=abs(z-133.93)
    return max(dx,dz)<=3.217&&dx+dz<=4.548?base(x,z)+.059:null
 }
 function concertBeds(k){
    if(!window.CityBotanical)return
    const bed=window.CityBotanical(k,{name:'Concert Ground · western lawns',seed:46139,fine:false})
    const r=rand(193847)
    function plant(type,x,z,w,h){
      const y=base(x,z)-.073
      bed.add(type,x,y,z,w,h+.039)
    }
    // Shrubs framing Herbert on the lawn facing the stage. Keep the
    // paired portraits and the meadow behind Schiller in open grass.
    for(let s of sides){
       for(let j=0;j<9;j++){
          const t=j/9,x=-37.73+2.651*t,z=179.55+s*(1.521+.317*sin(j*5.991))
          plant('laurel',x,z,.941+r()*.675,.825+r()*.832)
          if(j%2)plant('grass',x+.284,z+s*.628,.614+r()*.341,.25+r()*.329)
       }
       for(let j=0;j<7;j++){
         plant('grass',-36.484+.263*j,179.455+s*(.74+.119*r()),.334+r()*.401,.144+r()*.313)
       }
       for(let j=0;j<8;j++){
          const z=232.556-j*.394
          plant('laurel',-78.084+s*(.931+.388*r()),z,.975+.552*r(),.573+r()*.946)
          plant('grass',-78.075+s*(1.342+r()*.241),z+.493,.366+r()*.459,.28+r()*.288)
       }
    }
    for(let j=0;j<6;j++){
       const t=j/6
       plant('grass',-79.297+t*2.6,234.364+.219*r(),.378+r()*.551,.28+r()*.317)
       plant('grass',-80.063+t*.618,106.044+r()*.091,.278+r()*.233,.24+r()*.222)
    }
    bed.flush()
 }
 function* sculpture(k,lod,literary=true){
   const m=lod?null:yield* castingPalette(k)
   for(let [name,x,z,w,d,H,total,yaw,pose] of literary?figures:concertWorks){
     yield
     if(lod){
        k.group(x,base(x,z)+.046,z,yaw,()=>{
           if(pose==='staff'){
              k.box(0,.827,0,1.527,1.909,1.527,0x9d9782)
              k.rod(0,1.6,0,0,27.183,0,.098,0xc4bfa7,6)
              flags(k,true)
           }else if(pose!=='drew')distantCasting(k,w,d,H,total,pose)
        })
     }else if(pose==='table')yield* women(k,m,x,z,w,d,H,yaw)
     else if(pose==='quill'||pose==='flag')yield* standing(k,m,x,z,w,d,H,total,yaw,pose)
     else if(literary)yield* seated(k,m,x,z,w,d,H,total,yaw,pose)
     else{
        const make=pose==='fratin'?eagles:pose==='staff'?staff:pose==='drew'?tablet:musical
        yield* make(k,m,x,z,w,d,H,total,yaw,pose)
     }
   }
   if(!lod&&!literary)concertBeds(k)
 }
 // Tulips at the narrow ends of the island. Every cup follows its stem,
 // with the outer petal whorl opening toward the sky. Thin petals keep
 // some transmitted light even while beneath the elm canopy.
 function* tulips(k){
    const {T}=k,r=rand(27746),budStream=reliefWriter(k,true),tint=new T.Color()
    const mat=k.shared.mallBlooms||=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.customProgramCacheKey=()=>'MallTulips1'
    mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       totalEmissiveRadiance+=diffuseColor.rgb*mix(.086,.269,smoothstep(.071,.556,diffuseColor.r));
    `)
    const vertex=(x,y,z,b)=>budStream.put(x,y,z,0,0,tint.r*b,tint.g*b,tint.b*b)
    const tri=budStream.tri
    function leaf(x,y,z,h,w,rotation,shade){
       const s=sin(rotation),t=cos(rotation),u=cos(rotation+.43),v=sin(rotation+.43)
       tint.setHex(shade)
       const reach=.076+r()*.136,off=.18+.219*r()
       const A=vertex(x,y,z,.28),b=y+h*(.521+off*.226)
       const B=vertex(x+s*reach*.34+t*w,b,z+t*reach*.34-s*w,.916)
       const C=vertex(x+s*reach*.269,b+.023,z+t*reach*.269,.648)
       const D=vertex(x+s*reach*.354-t*w,b,z+t*reach*.354+s*w,1.089)
       const E=vertex(x+v*reach,y+h*.882,z+u*reach,1.157)
       tri(A,B,C);tri(A,C,D);tri(B,E,C);tri(C,E,D)
    }
    function bud(x,z,t){
       const y=flowerSoil(x,z)-.079,h=.47+r()*.212,radius=.038+.024*r()
       const lean=r()*TAU,X=x+sin(lean)*h*.109,Z=z+cos(lean)*h*.111
       const side=.0052,top=y+h
       tint.setHex(0x92a042)
       const start=vertex(x-side,y,z,.427)
       vertex(x+side,y,z,.37);vertex(X+side,top+.019,Z,.889);vertex(X-side,top+.019,Z,.837)
       tri(start,start+1,start+2);tri(start,start+2,start+3)
       if(!k.eco){
          const p=vertex(x,y,z-side,.427)
          vertex(x,y,z+side,.37);vertex(X,top+.019,Z+side,.889);vertex(X,top+.019,Z-side,.837)
          tri(p,p+1,p+2);tri(p,p+2,p+3)
       }
       for(let i=0;i<(k.eco?2:3);i++)leaf(x,y,z,h*(.71+.214*r()),.023+r()*.022,lean+i*2.233,
          [0x527a35,0x648337,0x809042,0x546337][r()*4|0])
       const v=r(),ivory=.269+.176*cos(t*21)
       const color=v<ivory?0xfff3da:v<.515?0xf5b3b2:v<.761?0xf26784:v<.88?0xd74b63:0xf58d8e
       tint.setHex(color)
       const n=k.eco?6:8,L=radius*(1.75+.41*r()),seed=TAU*r(),open=.617+r()*.391
       const center=vertex(X,top,Z,.483),A=center+1
       for(let j=0;j<n;j++){
          const a=TAU*j/n+seed
          const f=cos(a*3+seed),q=1+.104*f
          vertex(X+radius*q*sin(a),top+L*.456,Z+radius*q*cos(a),.704+.226*f)
          vertex(X+radius*open*sin(a+.104),top+L*(.934+.117*f),Z+radius*open*cos(a+.104),1.19+.159*f)
       }
       const deep=vertex(X,top+L*.446,Z,.129)
       for(let i=0;i<n;i++){
          const a=A+2*i,b=A+2*((i+1)%n)
          tri(center,b,a);tri(a,b,b+1);tri(a,b+1,a+1);tri(a+1,b+1,deep)
       }
    }
    // Stagger the rows, with a deeper pink band at the spring display
    // facing north along the avenue and shorter beds at both shoulders.
    for(let [a,cols,lines] of [[PI,37,10],[0,26,8],[1.29,15,6],[4.66,19,6]]){
       const span=(a===PI||!a)?.0142:.0169
       for(let i=0;i<cols;i++){
          if(!(i%3))yield
          for(let j=0;j<lines;j++){
             if(r()<(k.eco?.358:.074))continue
             const t=(i+.58+.33*r())/cols-.5
             const q=a+t*span*cols+.005*sin(j*4.266+i*1.23)
             const inset=.263+.177*j*(1-.661*t*t)+r()*.136
             const [x,z]=flowerPt(q,inset)
             if(hypot(x-.61,z-503.93)<.27||hypot(x-.511,z-531.67)<.305)continue
             bud(x,z,t+sin(q)*.13)
          }
       }
    }
    budStream.flush(mat)
 }
 function* islandSoil(k,m,lod){
   const {face,flush}=mould(k,m.granite,0x645432)
   const n=lod?48:96
   const point=(j,f,v)=>{
      const a=j*TAU/n,[x,z]=flowerPt(a,f*flowerR(a)),Y=flowerSoil(x,z)
      return [x,v?Y:base(x,z)-.218,z,v||.428]
   }
   const bands=lod?[0,.21,.61,1]:[0,.021,.054,.093,.137,.189,.24,.29,.35,.46,.58,.76,.88,1]
   for(let j=0;j<n;j++){
      if(j%16===0)yield
      const a=point(j,0,.88),b=point(j+1,0,.88)
      face(a,point(j,0,0),point(j+1,0,0),b)
      if(!lod){
         // A thin, dusty margin fills the small gap between the metal
         // edging and the raised survey pavement. It fades in width.
         const edge=i=>{
            const q=i*TAU/n,[x,z]=flowerPt(q,-.223-.074*sin(q*7)-.049*cos(q*15))
            return [x,base(x,z)+.017, z,1.611+.172*sin(q*4)]
         }
         face(edge(j),edge(j+1),b,a)
      }
      let A=a,B=b
      for(let u of bands.slice(1)){
         const p=.765+.121*sin(j*.39)-.15*min(1,u*8)
         const c=point(j+1,u,p),d=point(j,u,p)
         if(u===1)face(A,B,c)
         else face(A,B,c,d)
         A=d;B=c
      }
   }
   flush()
 }
 function* loops(k,m){
    const a=mould(k,m.cast,0x273629),n=k.eco?151:214
    const r=rand(289)
    for(let j=0;j<n;j++){
       if(j%24===0)yield
       const q=TAU*j/n,lean=.013*sin(q*5),rise=.247+.015*r()
       const [x,z]=flowerPt(q)
       const Y=flowerSoil(x,z)
       const segments=k.eco?6:8
       a.skin(3,segments,(j,t)=>{
          const f=PI*j/(segments-1),c=cos(f),s=sin(f)
          const radius=.011,offset=(c*(.614+radius*cos(t)*2.33))*TAU/n
          const [x,z]=flowerPt(q+offset,lean+radius*sin(t)+.031*s)
          return [x,Y-.078+(rise+.078+radius*cos(t))*s,z,.891+.124*s]
       })
    }
    a.flush()
 }
 function olmsted(k,m){
    const x=-.534,z=506.73,y=flowerSoil(x,z)
    k.group(x,y,z,PI-.083,()=>{
       const stone=mould(k,m.granite,0x81776a),r=rand(148)
       const rows=[[-.337,.791,.503],[.072,.879,.549],[.24,.81,.51],
          [.39,.714,.432],[.477,.644,.379],[.534,.44,.277],[.563,.021,.013]]
       stone.skin(15,rows.length,(j,t)=>{
          const [h,x,z]=rows[j],u=x*sin(t)*(1+.113*sin(t*5+j*.67)),v=z*cos(t)*(1+.114*cos(t*7+j*.56))
          return [u,h+.043*r()-v*.281,v,.761+r()*.307]
       })
       stone.flush()
       const bronze=mould(k,m.cast,0x543924)
       for(let s of sides){
         const x=s*.191,y=.548,z=.202,angle=-1.221
         bronze.box(x,y,z,.351,.184,.024,.89,0,angle)
         for(let t of sides)for(let j of sides)bronze.oval(x+t*.149,y+.024*j+.013,z-.061*j+.005,.007,.008,.009,1.371,0,0,0,5)
         const g=new k.T.PlaneGeometry(.321,.057),uv=g.attributes.uv,n=s<0?33:34
         for(let j=0;j<4;j++)uv.setY(j,1-(n+1-uv.getY(j))/m.words.length)
         g.rotateX(angle);g.translate(x,y+.016,z+.006)
         k.add(g,m.letters)
       }
       bronze.flush()
    })
 }
 function* border(k,lod){
    if(!window.CityBotanical)return
    const b=window.CityBotanical(k,{name:'Olmsted Flower Bed',seed:10521,fine:false})
    const r=rand(5654928)
    const root=(x,z,w)=>hypot(x+4.16,z-511.42)<w||hypot(x-4.33,z-517.83)<w||hypot(x+2.97,z-523.74)<w
    const plant=(kind,x,z,w,h,color,palette)=>{
       const d=flowerR(Math.atan2(x-bedX,z-bedZ))-hypot(x-bedX,z-bedZ)
       if(d<w*.659||root(x,z,.48+w*.16)||hypot(x+.534,z-506.73)<.66)return
       const y=flowerSoil(x,z,d)-.052
       b.add(kind,x,y,z,w,h+.061,color,palette)
    }
    // Taller shrubs and white spring bloom massed at the rear of the
    // borders. Preserve open views across the tulip drifts by each lamp.
    for(let j=0;j<59;j++){
       if(!(j%17))yield
       const angle=j*2.397,q=Math.sqrt((j+.5)/59)*.714
       const [x,z]=flowerPt(angle,(1-q)*flowerR(angle))
       const w=1.861+.734*r(),h=.52+(1-q)*1.231+r()*.69
       if(j%8===2&&q>.4)plant('hydrangea',x,z,w,h*.81,0xfbf1d3)
       else plant('laurel',x,z,w,h,0xe9d9b6,j%4===0?{foliage:'gold'}:undefined)
    }
    if(!lod){
       for(let [x,z,w,h,col] of [[-4.41,508.88,2.789,1.356,0xffebd8],[5.75,509.37,2.858,1.529,0xfff2da],
             [4.707,525.391,2.689,1.511,0xf5eee4],[-4.759,523.388,2.73,1.399,0xf7ebe0],
             [-6.741,513.374,2.288,1.18,0xe64987],[6.987,514.311,2.413,1.121,0xef6aac]]){
          plant('hydrangea',x,z,w,h,col)
       }
       for(let j=0;j<165;j++){
          if(j%27===0)yield
          const t=j*2.397,a=1.87+r()*2.114,[x,z]=flowerPt(t,a)
          const h=.319+r()*.45
          if(j%4===0)plant('laurel',x,z,.943+r()*.856,h,0xffffcc,{foliage:'gold'})
          else plant('annual',x,z,.779+r()*.871,h*.84,j%5?0xa1adef:0xfdf5ce)
       }
       for(let j=0;j<182;j++){
          if(j%36===0)yield
          const t=j*2.397925,q=t%TAU
          if(abs(q-PI)<.317||abs(q)<.263||TAU-q<.263||abs(q-1.29)<.169||abs(q-4.66)<.201)continue
          const [x,z]=flowerPt(q,.608+r()*.816)
          plant(j%3?'laurel':'annual',x,z,.737+r()*.638,.192+r()*.467,j%3?0xe5f1c9:0xf5afe7,
             j%3&&cos(q*8)>.13?{foliage:'gold'}:undefined)
       }
    }
    b.flush()
 }
 function* bed(k,lod){
    if(lod>=2)return
    if(lod){
       // The evergreen mass remains present on long views.
       const mat=distantCastingMaterial(k)
       yield* islandSoil(k,{granite:mat},true)
       const a=mould(k,mat,0x516533)
       for(let j=0;j<26;j++){
          const q=TAU*j/26,[x,z]=flowerPt(q,2.19+(j%3)*1.126)
          a.oval(x,base(x,z)+.516,z,2.792,.764+.477*sin(7*q),2.352,.842+.155*cos(j*1.241),q,0,0,5)
       }
       a.flush()
       return
    }
    const m=yield* castingPalette(k)
    yield* islandSoil(k,m,false)
    yield* loops(k,m)
    olmsted(k,m);yield
    for(let [x,z] of [[.61,503.93],[.511,531.67]]){
       mallLamp(k,x,z,flowerSoil(x,z),true);yield
    }
    yield* tulips(k)
    yield* border(k,false)
 }
 function* southernWorks(k,lod){
   yield* sculpture(k,lod,true)
   yield* bed(k,lod)
 }
 // Long-range culling of the six Literary Walk monuments is independent
 // of the Concert Ground and the four rows of elms. Both anchors lie on
 // the same surveyed centre line. Surface stations stay in that frame.
 function statueWalk(x,v){
   const z=v+literaryOrigin
   if(z<412||z>521)return null
   for(let [,X,Z,w,d,,,,pose] of figures){
     if(abs(X)<11){
       const edge=drift(Z)+6.54*Math.sign(X)
       if(abs(z-Z)>w*.5+.7)continue
       const ext=max(2.03,d*.5+.52)
       if(X<0?x>=X-ext&&x<=edge+.01:x>=edge-.01&&x<=X+ext)return natural(x,z)+.04
     }else if(abs(x-X)<4&&abs(z-Z)<4)return natural(x,z)+.034
   }
   return null
 }
 function buildConcert(k,b,lod=0){
   if(lod>=2)return
   k.group(b.x,0,b.z,b.ry,()=>k.group(-westX,0,-westZ,0,()=>stage(k,sculpture(k,lod,false))))
 }
 function buildLiterary(k,b,lod=0){
   if(lod>=2)return
   k.group(b.x,0,b.z,b.ry,()=>k.group(0,0,-literaryOrigin,0,()=>stage(k,southernWorks(k,lod))))
 }
 // The northern buildings stream separately from the southern flower
 // bed. The shared survey frame stays resident for height and collision.
 function buildStage(k,b,lod=0){
   if(lod>=2)return
   const phases=k.phases||((...jobs)=>{for(const fn of jobs)fn()})
   k.group(b.x,0,b.z,b.ry,()=>k.group(-26,0,-174,0,()=>phases(
      function venuePaint(){stage(k,sharedPaint(k,'mallStage',()=>hardscape(k,true)))},
      function grades(){stage(k,terrace(k,lod,k.shared.mallStage))},
      function bandshell(){shell(k,lod,k.shared.mallStage)},
      function upperArbor(){stage(k,pergola(k,lod,k.shared.mallStage))},
      function plantedBanks(){if(!lod)shellGardens(k)}
   )))
 }
 function build(k,b,lod=0){
   init(k,b)
   stage(k,trees(k,b,lod))
   if(lod>=2)return
   const phases=k.phases||((...jobs)=>{for(const fn of jobs)fn()})
   k.group(b.x,0,b.z,b.ry,()=>k.group(0,0,-mid,0,()=>phases(
     function paintPaths(){stage(k,sharedPaint(k,'mallHardscape',()=>hardscape(k,false)))},
     function promenade(){paving(k,b,lod,k.shared.mallHardscape)},
     function artist(){stage(k,portraitStand(k,lod))},
     function seats(){stage(k,furniture(k,lod,k.shared.mallHardscape))},
     function rootProtection(){if(!lod)stage(k,elmFloor(k))}
   )))
 }
 window.Landmarks||={}
 window.Landmarks.mallStage={
    bins:[],lon:-73.97112339884595,lat:40.77275260677192,north:16.5,w:68,depth:88,h:22,
    absoluteY:true,phased:true,phaseMid:true,nearRange:97,midRange:375,build:buildStage}
 window.Landmarks.mallConcert={
    bins:[],lon:-73.9720550784136,lat:40.77289700668771,north:16.5,w:63,depth:155,h:29,
    absoluteY:true,phased:true,phaseMid:true,nearRange:97,midRange:429,
    walk:concertWalk,walls:concertWalls,build:buildConcert}
 window.Landmarks.mallStatues={
    bins:[],lon:-73.97240155133541,lat:40.77029831712385,north:16.5,w:48,depth:136,h:31,
    absoluteY:true,phased:true,phaseMid:true,nearRange:111,midRange:414,
    walk:statueWalk,walls:statueWalls,build:buildLiterary}
 window.Landmarks.mall={
    // This site uses absolute heights so the bench lines can follow
    // both grades. Evaluate the ground after init has bound the terrain.
    get exteriorGroups(){
      return [[4.821,269.3,1.338,2],[-4.31,329.421,1.408,3],[-4.363,384.48,1.82,2],
        [5.226,438.393,-1.241,3],[5.176,214.21,-1.072,2],[-4.96,164.228,1.521,2]]
        .map(([x,t,yaw,size])=>({x,z:t-mid,y:walk(x,t-mid),yaw,size}))
    },
    get exteriorGuests(){
      return [[5.361,291.277,2.91,'phone'],[-4.688,306.21,-1.47,'view'],
       [-4.691,355.713,.917,'coffee'],[5.367,362.788,1.332,'browse'],
       [-4.469,449.345,1.202,'phone'],[-4.712,277.112,-1.64,'coffee'],
       [5.103,201.634,1.964,'view'],[-4.784,151.944,-1.441,'phone']]
        .map(([x,t,yaw,role])=>({x,z:t-mid,y:walk(x,t-mid),yaw,role}))
    },
    bins:['1088637'],ignoreBins:['1088637'],lon:-73.97187638757322,lat:40.771645079485616,
    north:16.5,w:84,depth:454,h:25,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,init,groundDelta,walk,walls,portraitist,build}
})()
