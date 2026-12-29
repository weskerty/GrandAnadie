;(()=>{
'use strict'
const pi=Math.PI,tau=pi*2,{sin,cos,abs,max,min,sqrt,exp}=Math
const mix=(a,b,t)=>a+(b-a)*t,gauss=x=>exp(-x*x)
const fort=[[33.2,-33.4],[33,-17.1],[44.9,-11.8],[34.3,-.1],[45.2,9.9],[46,10.6],[33.1,17.8],[33.5,37],[17.6,34.2],[-.2,51.6],[-18.6,32.9],[-33.7,36],[-34.4,35.5],[-34.2,16.1],[-47.4,10],[-36.1,-.6],[-47,-12.3],[-33.9,-18.1],[-33.5,-34],[-17.1,-33.8],[-11.6,-46.7],[-11.2,-46.7],[-9.3,-44.8],[-3,-38.6],[2.7,-38.8],[10.3,-47],[10.6,-47],[10.7,-46.8],[15.9,-35.7],[16.9,-33.6]]
const shore=[[104.1,-55.8],[99.8,7.8],[176.4,10.1],[177.3,1.2],[185,1.8],[183.9,26.6],[175.7,25.9],[176.1,16.9],[99.4,14.3],[68.7,53.4],[34,86.9],[-.8,88.5],[-33.9,75.5],[-57.2,49.6],[-117.7,-87.7],[-116.7,-170.3],[-185.2,-169.9],[-184.4,-209.9],[-170.2,-209.4],[-170.2,-185.7],[-116.5,-184.2],[-115.9,-232.5],[-106.8,-232.5],[-95.8,-250],[-95,-261.6],[-94.9,-263.6],[-94.5,-267],[-93.6,-270.3],[-92.2,-273.4],[-90.3,-276.2],[-88,-278.7],[-85.3,-280.8],[-82.4,-282.5],[-79.2,-283.6],[-75.9,-284],[-72.7,-284],[-69.4,-283.4],[-66.3,-282.4],[-63.4,-280.9],[-2.2,-247],[1.1,-248.2],[4.6,-245.5],[7.8,-242.6],[10.8,-239.4],[14.2,-234.2],[17.3,-228.6],[76.3,-125.5]]
function spline(points,t){
  let u=min(1,max(t,0))*(points.length-1),i=min(points.length-2,Math.floor(u)),v=u-i
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return b.map((x,j)=>x+.5*v*((c[j]-a[j])+v*((2*a[j]-5*x+4*c[j]-d[j])+v*(3*(x-c[j])+d[j]-a[j]))))
}
// A family of closed, smooth sections. Cut edges have separate vertices.
// Sculpted occlusion is stored per vertex, independent of the sun position.
function sculpt(k,lod){
 const T=k.T,near=!lod,far=lod===2,V=T.Vector3
 const metal=k.shared.libertySculpt ||= {}
 const copper=metal[lod] ||= new T.MeshStandardMaterial({color:0x76b09a,vertexColors:true,roughness:.532,metalness:.154,side:T.DoubleSide})
 const gold=metal.gold ||= new T.MeshStandardMaterial({color:0xf4c359,metalness:.61,roughness:.236,emissive:0x6d3709,side:T.DoubleSide})
 if(!metal.prepared){
   metal.prepared=true
   // A small analytic sky response. Clear sky above, horizon and dark
   // water below. No extra scene render to keep animated flight smooth.
   gold.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float horizon=smoothstep(-.249,.044,R.y);
       float haze=pow(max(0.,1.-abs(R.y*.86)),6.);
       float sunlit=pow(max(0.,dot(R,normalize(vec3(-.77,.53,.41)))),36.);
       float rays=.8+.2*sin(R.x*12.+R.z*9.);
       vec3 light=mix(vec3(.064,.026,.009),vec3(.737,.399,.042),horizon);
       light+=vec3(.981,.719,.21)*haze*rays+vec3(4.,2.451,.834)*sunlit;
       float ribs=pow(max(0.,cos(10.*R.x+21.*R.z)),4.)*(1.-smoothstep(-.31,.19,R.y));
       float glint=pow(max(0.,sin(6.*R.x-R.z*3.07+R.y*8.)),7.);
       outgoingLight=outgoingLight*.429+light+vec3(1.,.62,.19)*(.128*ribs+.358*glint);
       #include <opaque_fragment>`)
   }
   gold.customProgramCacheKey=()=> 'Liberty leaf'
   k.night?.wash(gold,'Liberty flame',`
     vec3 n=normalize(nxNormal)*(gl_FrontFacing?1.:-1.);
     float gilt=.38+.79*max(.0,-n.y)+.21*abs(n.z);
     nxLamp=gilt*vec3(1.91,.988,.118);
   `)
 }
 if(near&&!metal.finished){
   metal.finished=true
   copper.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 vPatina;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPatina=position;')
      s.fragmentShader=`
        varying vec3 vPatina;
        float libertyHash(vec3 p){
           p=fract(p*.1031);
           p+=dot(p,p.yzx+33.33);
           return fract((p.x+p.y)*p.z);
        }
        float libertyBloom(vec3 p){
           vec3 q=floor(p),r=fract(p);r*=r*(3.-2.*r);
           vec3 e=vec3(1.,0.,0.);
           return mix(mix(mix(libertyHash(q),libertyHash(q+e.xyy),r.x),
                          mix(libertyHash(q+e.yxy),libertyHash(q+e.xxy),r.x),r.y),
                      mix(mix(libertyHash(q+e.yyx),libertyHash(q+e.xyx),r.x),
                          mix(libertyHash(q+e.yxx),libertyHash(q+e.xxx),r.x),r.y),r.z);
        }
      `+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        // Staggered copper sheets and broken seams, with runoff below
        // the lowest face of each sheet. World-anchored, no UV poles.
        vec3 a=vPatina-vec3(-1080.0793,46.94,5090.883);
        vec3 p=vec3(dot(a.xz,vec2(.4068,-.9135)),a.y,dot(a.xz,vec2(.9135,.4068)));
        float feet=length(fwidth(p));
        float fade=1.-smoothstep(.04,.24,feet);
        float bands=.56*p.y+.038*sin(p.x*1.3+p.z)+.084*sin(.45*p.z-.76*p.x);
        float rain=libertyBloom(p*vec3(12.236,1.6,10.11))-.5;
        float ripple=libertyBloom(p*vec3(2.681,1.241,2.838))-.5;
        vec2 at=vec2(p.x+.439*p.z+.069*ripple,bands);
        float panel=floor(at.y);
        float panelX=at.x*.483+.56*sin(panel*17.76);
        vec2 d=.5-abs(fract(vec2(panelX,at.y))-.5);
        float joint=(1.-smoothstep(.002,.009,min(d.x,d.y)))*(1.-smoothstep(.01,.063,feet));
        float roll=libertyBloom(p*vec3(1.77,.687,1.61)+ripple)-.5;
        float coat=sin(1.62*panel+floor(panelX)*6.861);
        float grain=libertyBloom(p*36.)-.5;
        float run=smoothstep(.131,.58,rain+.5*ripple)*fade*(.457+.543*fract(bands));
        float under=smoothstep(-.34,.32,roll+.464*ripple);
        vec3 mineral=mix(vec3(.821,.901,.97),vec3(1.186,1.126,1.054),under);
        diffuseColor.rgb*=mineral*(1.+.044*coat+.064*grain*fade+.224*rain*fade-.193*joint-.113*run);
        diffuseColor.rgb+=vec3(.029,.033,.019)*run*roll;
      `)
   }
   copper.customProgramCacheKey=()=> 'Liberty copper 3'
 }
 // Raking light from three sides of Fort Wood. Preserve the copper
 // relief, stains and ambient occlusion already modelled in the folds.
 k.night?.wash(copper,'Liberty patina',`
    vec3 n=normalize(nxNormal)*(gl_FrontFacing?1.:-1.);
    vec3 aim=nxStone*vec3(1.,.617,1.);
    float key=max(.0,dot(n,normalize(vec3(-27.,8.9,37.)-aim)));
    float fill=max(.0,dot(n,normalize(vec3(39.,13.,15.)-aim)));
    float rear=max(.0,dot(n,normalize(vec3(9.,9.,-42.)-aim)));
    float rim=max(.0,dot(n,normalize(vec3(-37.,7.,-19.)-aim)));
    float base=.148+.087*max(.0,-n.y);
    float brow=smoothstep(73.,79.,nxStone.y);
    vec3 beam=vec3(1.16,1.,.857)*(key*1.08+fill*.586+base);
    beam+=vec3(.727,.966,1.089)*(.952*rear+.375*rim);
    beam+=vec3(.809,1.,1.13)*brow*(.162+.265*max(.0,n.z));
    float foot=.72+.28*smoothstep(46.89,55.6,nxStone.y);
    float exposure=mix(.571,.736,nxCycle.y);
    nxLamp=diffuseColor.rgb*beam*foot*exposure*vec3(.943,1.,.921);
    vec3 flame=vec3(-7.83,91.,4.77)-nxStone;
    float warm=max(.0,dot(n,normalize(flame)))/(1.+dot(flame,flame)*.148);
    nxLamp+=vec3(.481,.222,.051)*warm;
 `)
 // Defer the large sections in both build modes. A direct build and
 // an incremental build now agree on the order of the copper triangles
 // without adding a separate scheduling job for every torch fitting.
 const pending=[]
 function submit(){
   if(pending.length)k.phases(...pending)
 }
 function skin(n,m,sample,mat=copper,loop=true){
   const uCount=loop?n:n+1,count=(m+1)*uCount,idx=new Uint16Array(6*n*m)
   const xyz=new Float32Array(count*3),rgb=mat.vertexColors?new Float32Array(count*3):null
   let row=0,k0=0,k1=0,where
   // Preserve shared normals at the band seams. Each phase appends
   // whole rings and only the last one submits the connected surface.
   function bands(){
     const end=near&&k.phases?min(m+1,row+max(1,Math.floor(820/uCount))):m+1
     for(;row<end;row++){
        const ring=sample(row/m)
        for(let j=0;j<uCount;j++){
          const [x,y,z,a=1]=ring(j/n)
          xyz[k0]=x;xyz[k0+1]=y;xyz[k0+2]=z
          if(rgb){rgb[k0]=a*.98;rgb[k0+1]=a;rgb[k0+2]=a*(.97+.04*a)}
          k0+=3
          if(row&&j<n){
            const r=(row-1)*uCount,p=r+j,q=r+(j+1)%uCount
            idx[k1++]=p;idx[k1++]=q;idx[k1++]=p+uCount
            idx[k1++]=q;idx[k1++]=q+uCount;idx[k1++]=p+uCount
          }
        }
     }
     if(row<=m){k.phases(bands);return}
     const g=new T.BufferGeometry()
     g.setIndex(new T.BufferAttribute(idx,1))
     g.setAttribute('position',new T.BufferAttribute(xyz,3))
     if(rgb)g.setAttribute('color',new T.BufferAttribute(rgb,3))
     k.add(g,mat,where&&k.frame().clone().invert().multiply(where))
   }
   if(near&&count>400&&k.phases){
      where=k.frame().clone()
      pending.push(bands)
   }
   else bands()
 }
 // Rings follow local tangent in 3D. Width and depth are separate so a single
 // tool can form both the limbs and the narrow raised lips of garment folds.
 function sweep(path,n=near?9:5,m=path.length-1,shade=1,guide=[0,0,1],grooves=0,mat=copper){
   skin(n,m,t=>{
     const [x,y,z,w,h=w]=spline(path,t)
     const tangent=new V().fromArray(spline(path,t+.001)).sub(new V().fromArray(spline(path,t-.001))).normalize()
     const right=tangent.clone().cross(new V(...guide)).normalize(),front=right.clone().cross(tangent)
     return u=>{
        const theta=tau*u,r=grooves?1+.058*sin(grooves*theta-1.6*t):1,a=sin(theta)*w*r,b=cos(theta)*h*r
        return [x+a*right.x+b*front.x,y+a*right.y+b*front.y,z+a*right.z+b*front.z,shade*r*r]
     }
   },mat)
 }
 return {skin,sweep,copper,gold,T,near,far,submit}
}
function figure(k,c){
 const {skin,sweep,copper,near,far}=c
 const folds=near?101:far?12:33
 // The tunic falls in fine nearly vertical pleats. One knee transfers
 // forward while the lifted right ankle trails at the broken shackle.
 const tunic=[[.02,.12,.02,5.12,4.52],[.78,.21,-.22,4.91,4.55],[3,.28,-.21,4.50,4.36],[7,.42,.05,4.62,4.11],[11,.38,.04,4.71,4.09],[15,-.10,.21,4.89,4.15],[19,-.46,.13,4.8,4.2],[22,-.40,.24,4.32,3.83],[25,-.49,.40,4.27,3.60],[27,-.53,.04,3.72,2.41],[28.4,-.69,-.03,2.33,1.80],[29.85,-.70,.0,1.67,1.44]]
 skin(folds,near?30:far?6:11,v=>{
    const [y,x,z,a,b]=spline(tunic,v)
    return u=>{
      const t=tau*u,s=sin(t),f=cos(t)
      const ridge=18*t+.48*sin(6*t+.16*y)+.09*y
      const g=.217*cos(ridge)+.134*cos(11*t-.1*y)+.223*sin(t*6)+.086*cos(29*t+y*.08)
      const ankle=gauss((s+.6)*3)*max(0,-f)*gauss((y-2.3)*.39)
      const knee=gauss((s-.5)*3.4)*max(0,f)*gauss((y-10)*.21)
      const toe=gauss((s-.04)*3.6)*max(0,f)
      const fade=max(0,min(1,(y-4)/7))
      const shrink=1-.398*fade
      return [x+(a+g)*s*shrink,min(y,24.25)+exp(-.93*y)*(toe*.95+ankle*2+.33*abs(sin(5*t))),z+(b+g)*f*shrink-ankle*1.86+knee*.69,.79+g*.51-.21*exp(-y)]
    }
 })
 // Mantle with an asymmetric hem. Diagonal tension ridges on the chest
 // gather toward the left shoulder, opening into deep U-folds at the back.
 sweep([[-.64,25.1,-.21,2.84,2.28],[-.69,27.42,-.38,1.95,1.83],[-.72,28.76,-.46,1.41,1.28],[-.69,29.94,-.39,1.32,1.19]],near?28:far?6:12,near?13:4,.77)
 const mantle=[[.08,.16,4.82,4.39],[-.07,.28,4.81,4.64],[-.38,.47,4.86,4.39],[-.54,.29,4.95,4.27],[-.57,.29,4.98,4.08],[-.53,.24,4.61,3.69],[-.47,.08,4.03,3.14],[-.54,-.01,2.31,2.12]]
 function drape(t,v){
   const s=sin(t),f=cos(t),back=max(0,-f),front=max(0,f)
   // Long diagonal fall across the weight-bearing knee. Pinched folds
   // under the left elbow make a second saw-tooth edge above the skirt.
   const skirt=6.38+2.495*s+.351*front+1.11*sin(3*t+.44)+.46*sin(7*t-.5)+.217*sin(13*t)+back*3.64-1.389*gauss((s+.67)/.131)*front
   const y=mix(skirt,27.49-1.39*s+.81*back,v)
   const [cx,cz,rx,rz]=spline(mantle,(y-5)/23.56)
   const phase=8*t-.27*y+1.9*sin(t+1.8)
   const gather=sin(phase)+.45*cos(phase*2.05+.77)+.35*sin(t*17-.42*y)
   const chest=gauss((y-23)*.20)*front,shoulder=gauss((y-26)*.41)
   const diagonal=y-4.17*s+1.23*s*s
   const backDrop=y+3.2*back+1.7*sin(t)
   const fan=sin(diagonal*1.83+1.45)+.23*cos(diagonal*3.66+.4)
   const shoulderLine=y-(19.537+8.24*s+1.463*s*s)
   const vfold=gauss((shoulderLine+.51)*.52)-.72*gauss((shoulderLine-.88)*.684)
   const seam=gauss((shoulderLine+3.89)*.45)-.683*gauss((shoulderLine+2.55)*.65)
   const ridge=gauss((s-.31-.033*(y-12))/.145)*gauss((y-15)*.244)
   const groove=s-.099-.029*(y-14)
   const shawl=front*gauss((y-16.298)/9.27)
   const tuck=shawl*(gauss((groove-.147)/.124)-.571*gauss((groove-.025)/.066))
   const corner=front*gauss((y-12.2)/4.86)*gauss((s-.684)/.267)
   const edge=.189*sin((s+.017*y)*32.1)+.263*cos(6*t-1.149*y)
   const ribs=.32*gather*(1-.74*v)+chest*(.182*fan+.144*cos(diagonal*1.4))+.52*back*sin(backDrop*1.31)+front*(.56*vfold+.41*seam+.614*ridge)
   const ripple=.142*cos(3*phase)+.241*sin(9*t-1.01*y)
   const pad=.22+shoulder*.23+.18*exp(-v*7)-.87*exp((v-1)*36)+.316*tuck+.257*corner*edge
   const depth=max(.17,.972+.516*ribs+.159*ripple+.21*tuck-.248*exp(-v*11)-.38*gauss((shoulderLine-.82)*1.6)*front-.183*shawl*gauss(groove/.073))
   return [cx+(rx+pad+ribs+.26*ripple)*s,y,cz+(rz+pad+ribs+.21*ripple)*f,depth]
 }
 skin(folds,near?49:far?6:18,v=>u=>drape(u*tau,v))
 skin(folds,near?5:1,t=>u=>{
    const a=tau*u,p=drape(a,1)
    return [mix(p[0],-.67+1.39*sin(a),t),mix(p[1],27.19+.12*sin(3*a),t)+.16*sin(pi*t),mix(p[2],-.3+1.19*cos(a),t),.87-.19*t]
 })
 skin(folds,near?3:1,v=>u=>{
    const p=drape(u*tau,0)
    return [p[0]*mix(.76,1,v),p[1]+.45*(1-v),p[2]*mix(.76,1,v),.44+.43*v]
 })
 if(!far){
    if(near){
       // Flat mantle flap. Sweep laterally toward the tablet, with
       // occlusion where the free edge casts back onto the tunic.
       skin(23,26,t=>u=>{
          const a=.016+u*.861+.158*t+.254*t*t
          const v=.032+.116*u+(.894-.123*u)*t
          const [x,y,z,ao]=drape(a,v)
          const f=gauss((u-.077)/.071)+.634*gauss((u-.953)/.068)
          const lift=.143+.189*(1-u)+.237*f+.113*sin(4*pi*u+.861*t)
          return [x+lift*sin(a),y-.446*(1-t)**2+.153*cos(pi*u),z+lift*cos(a),ao*(.91+.165*f)]
       },copper,false)
    }
    // Raised selvedges and major diagonal folds follow the cloth surface.
    for(let [p,q] of [[-.23,1.10],[-1.65,.77],[-1.36,.85],[-1.044,.928],[1.34,.94]]){
       const trail=[]
       for(let j=0;j<=20;j++){
          const t=j/20,v=p===-.23?t:mix(.178+.105*(p+1.65),.991,t)
          const angle=mix(p,q,t**1.37)
          const [x,y,z]=drape(angle,v)
          trail.push([x*.979,y,z*.978,(.021+.28*sin(t*pi))*(p===-.23?1:1.55),.075+.163*sin(t*pi)])
       }
       sweep(trail,near?8:5,near?26:12,.997)
    }
    if(near)for(let n=0;n<4;n++){
       const path=[]
       for(let j=0;j<=27;j++){
          const t=j/27,a=pi*(.645+t*.88),v=.21+n*.13+.37*(2*t-1)**2
          const [x,y,z]=drape(a,v)
          path.push([x,y,z,.17+.11*cos(6*t),.12+.14*sin(t*pi)])
       }
       sweep(path,7,29,.91,[0,1,0])
    }
    for(let i=0;i<3;i++){
       const y=26.76-i*.39
       sweep([[-4.41,y+1.22,1.83,.19],[-3.57,y+.55,2.15,.27],[-2.47,y+.39,2.30,.21],[-.38,y+.35,2.06+i*.32,.16],[1.61,y+.13,1.99+i*.26,.18],[2.84,y-.37,1.01,.12]],near?9:4,near?15:5,.89+i*.052)
    }
 }
 // Sculpted feet and the trailing links emerge below the long hem.
 k.sphere(.43,.51,3.89,1.26,.57,1.48,copper)
 if(!far){
   k.sphere(.43,.139,4.121,1.238,.173,1.431,copper)
   sweep([[-.568,.343,4.414,.102],[-.308,.794,4.419,.122],[.474,1.034,4.399,.124],[1.211,.742,4.354,.114],[1.433,.356,4.208,.104]],near?8:5,near?14:5,.84)
 }
 k.sphere(-2.22,1.44,-4.27,1.11,1.17,1.81,copper)
 if(near){
    for(let i=0;i<5;i++) k.sphere(-.38+.405*i,.435,5.11-i*.091,.234,.208,.50,copper)
    const shackle=new c.T.TorusGeometry(1.146,.131,7,22,1.677*pi).rotateX(pi*.5).rotateZ(-.341)
    shackle.translate(-2.486,1.17,-4.271);k.add(shackle,copper)
    for(let i=0;i<8;i++){
       const link=new c.T.TorusGeometry(.28,.067,5,10).scale(1.56,1,1).rotateX(i%2?.23:1.65)
       link.translate(-3.84+i*.618,.34,-5.05+.19*sin(i))
       k.add(link,copper)
    }
 }
}

function head(k,c){
 const {skin,sweep,near,far,copper,T}=c
 // The face is a single flowing surface. Cross sections give the jawline,
 // temples and brow. Sculpting is in metres, with the eyes 0.76 m wide.
 // Broad square jaw and shallow central planes. All of the nasal bridge,
 // mouth and eyes share vertices with the face. The old overlapping
 // ellipsoids gave the lips and nose an unnatural silhouette in profile.
 const skull=[[28.58,.269,.512,.804],[28.69,.759,1.194,.434],[28.88,1.073,1.457,.144],
   [29.11,1.165,1.536,.051],[29.32,1.209,1.579,.063],[29.51,1.263,1.579,.083],
   [29.69,1.317,1.626,.048],[29.83,1.354,1.637,.041],[30.08,1.416,1.661,.021],
   [30.43,1.478,1.692,-.025],[30.61,1.499,1.725,-.06],[30.81,1.526,1.74,-.062],
   [31.037,1.528,1.751,-.046],[31.282,1.524,1.759,-.061],
   [31.69,1.571,1.678,-.094],[32.196,1.569,1.577,-.154],
   [32.877,1.356,1.361,-.22],[33.632,.682,.815,-.48],[33.86,.032,.04,-.493]]
 const relief=(x,y)=>{
    const u=abs(x),eye=(u-.681)/.396,side=x<0?-1:1
    const lid=y-30.573-eye*.028+.008*side,arch=max(0,1-eye*eye)
    const socket=gauss((u-.683)/.46)*gauss((lid-.048)/.239)
    const hollow=gauss((u-.667)/.516)*gauss((lid-.153)/.187)
    const brow=gauss((u-.647)/.605)*gauss((y-31.002-.049*eye+.107*eye*eye)/.171)
    const cheek=gauss((u-.932)/.517)*gauss((y-30.159)/.327)
    const hollowCheek=gauss((u-.887)/.32)*gauss((y-29.622)/.406)
    const jaw=gauss((u-.831)/.28)*gauss((y-29.111)/.284)
    const chin=gauss((y-28.852)/.26)*gauss(u/.58)
    let z=.138*brow-.192*socket-.11*hollow+.112*cheek-.042*hollowCheek+.049*jaw+.193*chin
    let a=1-.472*socket-.207*hollow+.053*cheek+.059*brow-.071*hollowCheek
    if(y>30.094&&y<31.129&&u>.154&&u<1.31){
       // Sloping recessed lower lids, shadowed at the tear duct. No
       // painted pupils, the expression comes entirely from the eyelids.
       const upper=lid-.118*arch+.016,lower=lid+.102*arch-.004
       const taper=gauss((eye/.957)**2)
       const lidFold=gauss((upper-.034)/.045)*taper
       const under=gauss((lower+.033)/.063)*taper
       z+=.184*arch*gauss(lid/.165)+.052*lidFold+.077*under
       a+=.111*lidFold+.215*under-.179*taper*gauss((upper+.02)/.047)-.103*gauss((lower+.11)/.049)*taper
    }
    if(u<.94&&y<31.76){
       // The 1.37 m nose broadens above the alae, with flattened flanks.
       const h=(y-29.69)/1.37,width=.151+.026*gauss((h-.08)*5)+.102*gauss((h-1.08)*4)
       const alar=gauss((u-.254)/.124)*gauss((y-29.813)/.11)
       const nostril=gauss((u-.228)/.081)*gauss((y-29.743)/.049)
       const bridge=.148*gauss((h-.51)/.49)+.299*gauss((h-.229)/.649)
       const bulb=gauss((y-29.751-u*.212)/.101)*gauss(u/.165)
       const slope=min(1,max(0,(y-29.605-.366*u)/.182))
       z+=slope*(bridge*gauss((u/width)**1.15)+.071*gauss(u/.287)*gauss((h-.32)/.57))
       z+=.134*bulb+.187*alar-.063*nostril
       a+=.078*bulb-.74*nostril-.17*gauss((y-29.713-u*.116)/.051)*gauss(u/.316)
       const smile=gauss((u-.392-.397*(29.757-y))/.079)*gauss((y-29.562)/.284)
       const philtrum=gauss((u-.093)/.052)*gauss((y-29.596)/.103)
       const line=29.331+.017*gauss((u-.159)/.108)+.016*gauss((u-.342)/.092)
       const l=y-line,t=min(1,u/.519),full=1-t**4
       const crest=.073+.051*gauss((u-.169)/.097)
       const top=gauss((l-crest*.63)/.081)*full
       const bottom=gauss((l+.062)/.077)*(1-t*t)
       const margin=gauss(l/.024)*full
       const under=gauss((l+.168)/.052)*(1-t*t)
       z+=.13*top+.141*bottom-.028*margin-.03*under-.026*smile+.037*philtrum+.037*gauss((y-29.328)/.314)*gauss(u/.532)
       a+=.027*top+.111*bottom-.561*margin-.221*under-.108*smile
    }
    return [z,max(.177,a)]
 }
 skin(near?104:far?10:30,near?90:far?7:18,v=>{
    const [y,w,d,z]=spline(skull,v)
    return u=>{
       const t=(u<.5?u:u-1)*tau
       // More angular samples for the lips and bridge, broad polygons
       // beneath the waves and at the hidden back of the cranium.
       const a=near?t*(.453+.547*(t/pi)**4):t,x=w*sin(a),f=cos(a)
       const [offset,shade]=f>0?relief(x,y):[0,.79]
       return [x,y,z+Math.sign(f)*d*abs(f)**.622+offset*f,shade]
    }
 })
 if(!far){
    for(let s of [-1,1]){
      if(near){
        const edge=[],seam=[]
        for(let j=0;j<=18;j++){
          const t=j/18,eye=t*2-1,x=.681+.396*eye,arch=1-eye*eye
          const y=30.573+eye*.028-.008*s+.118*arch+.008
          const d=1.726-.529*x*x/2.25
          const z=d-.06+relief(s*x,y)[0]*sqrt(1-(x/1.509)**2)
          edge.push([s*x,y,z+.004,.009+.020*arch,.027])
          if(j>0&&j<18)seam.push([s*x,y-.014,z-.005,.013,.023])
        }
        sweep(edge,6,17,.938)
        sweep(seam,5,16,.261)
        const lower=[]
        for(let i=0;i<=14;i++){
          const t=i/14,eye=2*t-1,arch=1-eye*eye,x=.681+.393*eye
          const y=30.562+eye*.028-.008*s-.119*arch
          const z=1.706*max(0,1-(x/1.49)**2)**.311-.054+relief(s*x,y)[0]*sqrt(1-(x/1.49)**2)
          lower.push([s*x,y,z,.013+.023*arch,.037])
        }
        sweep(lower,6,14,1.028)
        const lip=[]
        for(let i=-14;i<=14;i++){
          const x=.033*i,u=abs(x),t=u/.519
          const y=29.331+.017*gauss((u-.159)/.108)+.016*gauss((u-.342)/.092)
          lip.push([x,y,1.651-.329*x*x+relief(x,y)[0]*sqrt(1-(x/1.205)**2),.008,.023])
        }
        if(s<0)sweep(lip,5,26,.347)
      }
      k.sphere(1.496*s,30.065,-.133,.204,.511,.277,copper)
      if(near){
         const ear=[]
         for(let j=0;j<=21;j++){
           const t=j*tau/21
           ear.push([s*(1.662+.044*cos(t)),30.095+.402*cos(t),-.163+.222*sin(t)+.04*cos(t),.071])
         }
         sweep(ear,6,21,1,[1,0,0])
         sweep([[s*1.672,29.838,-.067,.094],[s*1.722,30.032,-.112,.078],[s*1.694,30.201,-.172,.059],[s*1.721,30.305,-.064,.042]],7,9,.716,[1,0,0])
      }
    }
 }
 // Center part and heavy banded waves, tucked behind the ears into a bun.
 if(!far){
    k.sphere(0,30.38,-1.96,1.27,1.21,1.16,copper)
    for(let s of [-1,1]){
       const part=[[.001*s,31.993,1.489,.286,.311],[.298*s,31.886,1.553,.339,.369],[.836*s,31.721,1.394,.492,.395],[1.36*s,31.51,.996,.477,.387],[1.619*s,31.266,.457,.396,.361],[1.695*s,31.013,-.084,.397,.405],[1.665*s,30.738,-.551,.449,.38],[1.327*s,30.527,-1.385,.383,.341],[.63*s,30.478,-2.306,.431,.326]]
       // Ripple the same surface instead of attaching rods. Flutes bend
       // under the lip of the crown and travel back across the temples.
       skin(near?19:8,near?79:17,t=>{
          const [x,y,z,w,h]=spline(part,t)
          const b=spline(part,t-.001),d=spline(part,t+.001)
          const X=d[0]-b[0],Z=d[2]-b[2],n=Math.hypot(X,Z)
          return u=>{
             const q=tau*u
             const flutes=t*32.75-.28*sin(2*q+5*t)+.48*sin(3*t)
             const crest=near?cos(tau*flutes):0
             const m=t<.14?.923+.077*t/.14:1
             const r=(w+crest*.017)*cos(q)*m
             const wave=sin(q)*(.038+.062*gauss((t-.17)/.31))
             return [x+(-Z*r*s+X*wave)/n,y+(h+crest*.017)*sin(q),z+(X*r*s+Z*wave)/n,.91+.129*crest+.116*sin(q)]
          }
       })
       if(near)for(let j=0;j<4;j++){
          sweep([[1.217*s,31.379-j*.047,.83,.036],[1.611*s,31.272-j*.105,.419,.118],[1.816*s,31.01-j*.109,.172,.142],[1.952*s,30.72-j*.093,-.182,.137],[1.708*s,30.551-j*.132,-.619,.097],[1.504*s,30.694-j*.127,-.785,.044]],8,13,.84+j*.047)
       }
       sweep([[s*.78,30.8,-1.96,.39],[s*1.44,29.9,-1.85,.458],[s*1.74,29.49,-1.19,.38],[s*1.82,28.36,-1.33,.337],[s*2.16,27.51,-.83,.30],[s*2.49,27.17,-.66,.21]],near?13:6,near?18:7,.83,[0,0,1],5)
       if(near)for(let j=0;j<4;j++){
          sweep([[s*(.69+j*.17),31.29,-1.51,.152],[s*(.82+j*.16),30.40,-1.92,.212],[s*(.91+j*.137),29.75,-1.73,.26],[s*(1.37+j*.173),28.24,-1.67+j*.204,.198],[s*(1.49+j*.22),27.39,-1.21,.201],[s*2.23,26.63,-.73,.08]],9,12,.7+j*.047)
       }
    }
 }
 // The crown leans back, with arched openings around the front half.
 k.group(0,32.21,-.22,0,()=>{
   const tilt=.098
   const band=(y,a,b,h,m,n=near?56:far?10:24)=>{
      const g=new T.CylinderGeometry(b,a,h,n).translate(0,y,0).rotateX(tilt)
      k.add(g,m)
   }
   band(-.016,1.68,1.936,.321,copper)
   band(.123,1.926,1.982,.117,copper)
   band(.525,1.88,2.03,.74,0x243837)
   if(near)band(.243,1.944,1.965,.064,copper)
   band(.953,2.109,2.099,.17,copper)
   if(near){
      // The sill and cap project beyond the window jambs.
      for(let [y,r] of [[.171,1.98],[.903,2.1],[1.031,2.093]]){
         const t=new T.TorusGeometry(r,.026,4,58).rotateX(pi*.5).translate(0,y,0).rotateX(tilt)
         k.add(t,copper);t.dispose()
      }
   }
   band(1.103,1.764,.89,.312,copper)
   if(!far)for(let i=0;i<=25;i++){
      let a=(i/25-.5)*3.88
      function pos(t,y,r,w){
        return [sin(t)*r,y*cos(tilt)-cos(t)*r*sin(tilt),y*sin(tilt)+cos(t)*r*cos(tilt),w]
      }
      sweep([pos(a,.14,1.914,.045),pos(a,.69,2.019,.054),pos(a,.853,2.032,.086)],near?7:4,2,1.04)
      if(i<25&&near){
        const curve=[]
        for(let j=0;j<6;j++)curve.push(pos(a+j*.1552/5,.703+.128*sin(pi*j/5),2.037,.047))
        sweep(curve,6,6)
      }
   }
   if(!far){
     skin(near?36:14,2,t=>u=>{
        const a=1.94+(tau-3.88)*u,y=.15+t*.77,r=1.923+.165*t,z=r*cos(a)
        return [r*sin(a),y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt),.82]
     },copper,false)
   }
   // Seven tapered rays in a forward-curving arc.
   for(let i=-3;i<=3;i++){
      const d=i*.504,dx=sin(d),dy=cos(d),dz=.41-.041*i*i
      const root=[1.851*dx,.785+.106*dy,.176+1.744*dy]
      const len=2.728+.118*abs(i)
      const point=(t,w,h)=>[root[0]+dx*t*len,root[1]+dy*t*len,root[2]+dz*t*len,w,h]
      sweep([point(0,.211,.123),point(.109,.206,.118),point(1,.007,.009)],far?3:4,far?1:3,.977)
      if(near)for(let s of [-1,1]){
        const q=point(.002,.029,.028),d=point(.738,.008,.007)
        q[0]+=.183*dy*s; q[1]-=.183*dx*s; q[2]+=.027
        d[0]+=.038*dy*s; d[1]-=.038*dx*s; d[2]+=.013
        sweep([q,d],5,2,1.151)
      }
   }
 })
}

const handX=-7.74,handZ=4.87
function arms(k,c){
 const {near,far,sweep,skin,copper,T}=c
 // Bare right arm and the falling folds at the shoulder.
 sweep([[-3.5,25.84,.33,1.73],[-4.54,28.39,1.31,1.568],[-5.142,30.34,1.64,1.41],[-5.742,32.15,2.34,1.251],[-6.167,33.04,2.64,1.153],[-6.417,34.4,3.02,1.163],[-6.63,35.89,3.68,1.048],[-6.976,37.83,4.158,.898],[-7.127,39.42,4.545,.893]],near?31:far?6:12,near?23:far?6:10)
 sweep([[-3.18,23.16,.15,.97],[-3.86,24.48,.72,2.03],[-4.45,26.50,.83,2.17],[-4.97,27.93,1.12,1.97],[-5.26,29.22,1.52,1.56],[-5.36,29.55,1.56,1.21]],near?36:far?6:14,near?17:far?5:8,.90,[0,0,1],8)
 if(!far){
   for(let i=0;i<6;i++){
      const y=23.55+i*.61
      const x=-3.17-i*.197
      const a=[[x+.25,y+1.8,2.09,.044],[x-.22,y+.86,2.56,.17],[x-1.16,y+.14,2.55,.31],[x-1.84,y+.56,2.25,.24],[x-2.08,y+1.26,1.34,.26],[x-1.79,y+2.18,.51,.13]]
      sweep(a,near?9:4,near?15:6,.92+i*.039)
   }
 }
 // Left sleeve drapes below the elbow. The tablet rests against the forearm.
 sweep([[2.02,26.22,-.36,1.48],[3.38,24.92,-.67,2.12],[4.96,22.54,-1.47,2.06],[6.03,20.17,-1.79,1.87],[6.44,18.2,-1.23,1.72],[6.01,16.72,.52,1.21],[5.27,15.98,.79,.16]],near?40:far?6:15,near?19:far?5:9,.90,[0,0,1],8)
 if(!far){
   for(let j=0;j<5;j++){
      const f=j*.36
      const a=[[3.67+f*.67,20.44,.34,.19],[4.33+f*.93,18.86,1.06,.27],[4.89+f,16.70+f*.22,1.21-f*.31,.32],[5.66+f,16.33+.61*f,.89-f*.30,.203],[6.01+f,17.78+.48*f,-.34-f*.37,.211],[6.41+f,19.42+.67*f,-1.43,.196]]
      sweep(a,near?8:4,near?14:6,1.03,[1,0,.16])
   }
   for(let i=0;i<4;i++){
      const z=-.93+i*.59
      sweep([[1.01,27.17,.12,.096],[2.57,26.53,z+.4,.20],[3.68,25.25,z,.24],[4.74,22.3,z-.29,.26],[5.83,20.61,z-.54,.15]],near?8:5,near?12:5,.95+i*.057)
   }
 }
 // Broad tablet face is turned toward Liberty's left.
 const cx=5.05,cy=21.29,cz=2.87,rot=new T.Euler(-.151,1.09,-.345,'YXZ')
 const pose=new T.Matrix4().makeRotationFromEuler(rot).setPosition(cx,cy,cz)
 const local=p=>p.map(([x,y,z,w,h=w])=>[...new T.Vector3(x,y,z).applyMatrix4(pose).toArray(),w,h])
 sweep(local([[4.54,-.75,-2.12,1.22],[3.47,-.97,-.7,1.15],[2.99,-1.17,.97,1.02],[1.62,-1.29,1.46,.92],[.23,-1.09,1.27,.76],[-.76,-1.01,1.08,.82,.62],[-1.53,-.97,.99,.92,.55]]),near?19:far?5:9,near?17:far?4:7,.92,[0,1,0])
 function book(w,h,d,z,mat){
    k.add(new T.BoxGeometry(w,h,d).translate(0,0,z),mat,pose)
 }
 book(4.14,7.19,.61,0,copper)
 if(!far){
   book(3.96,6.98,.079,.312,0x417a6a)
   book(3.81,6.83,.058,.36,copper)
   if(near)skin(16,15,t=>{
      const x=mix(4.26,2.29,t)
      const path=local([[x+.53,1.53,-.56,.128],[x,.5,.08,.39],[x,.01,.83,.40],[x,-1.43,1.65,.35],[x,-2.66,1.13,.29],[x,-4.03,.48,.22],[x-.49,-4.83,-.76,.36],[x-1.42,-4.34,-1.19,.15]])
      return u=>[...spline(path,u).slice(0,3),.65+.22*sin(t*10)]
   },copper,false)
   for(let i=0;i<(near?4:2);i++){
      const x=3.8-.38*i
      sweep(local([[x+.53,1.53,-.56,.128],[x,.5,.08,.39],[x,.01,.83,.40],[x,-1.43,1.65,.35],[x,-2.66,1.13,.29],[x,-4.03,.48,.22],[x-.49,-4.83,-.76,.36],[x-1.42,-4.34,-1.19,.15]]),near?9:5,near?17:7,.98-.05*i,[1,0,0])
   }
   if(near){
     const map=k.tex(384,256,(g,w,h)=>{
        g.textBaseline='middle';g.textAlign='center';g.font='bold 58px Georgia'
        for(const [label,y] of [['JULY IV',75],['MDCCLXXVI',165]]){
          g.fillStyle='#a2c1ad';g.fillText(label,192,y+3,352)
          g.fillStyle='#315c51';g.fillText(label,192,y,352)
        }
     })
     k.add(new T.PlaneGeometry(3.3,2.23).translate(0,1.49,.397),new T.MeshStandardMaterial({map,alphaTest:.32}),pose)
   }
   for(let j=0;j<4;j++){
     const y=-1.52+j*.37
     sweep(local([[-.54,y-.26,1.36,.186],[-1.37,y,1.38,.225],[-2.09,y+.13,1.13,.214],[-2.29,y+.24,.64,.189],[-2.28,y+.29,.02,.177],[-2.13,y+.33,-.31,.115]]),near?10:5,near?12:4,1.0,[0,1,0])
   }
   sweep(local([[-.56,-.82,1.04,.36],[-.98,-.32,.93,.29],[-1.07,.27,.64,.23],[-1.19,.55,.5,.13]]),near?11:5,near?11:4)
 }
 k.group(handX,0,handZ,0,()=>{
   if(!far){
      // Fingers meet the handle independently, with raised knuckles and
      // thumb crossing down over the first grip instead of stacked rings.
      sweep([[.683,37.664,-.558,.83,.71],[.765,38.488,-.233,.772,.72],[.68,39.181,-.147,.708,.79],
         [.56,39.851,-.128,.713,.731],[.417,40.417,-.116,.608,.537],[.23,40.572,.024,.196,.37]],near?18:8,near?14:6,.844)
      for(let i=0;i<4;i++){
         const y=38.549+i*.458,v=[.807,1,1.037,.966][i],d=[-.226,.004,.059,.014][i]
         sweep([[.38,y+.083,-.628,.242],[.007,y-.003,-.804,.248*v],[-.51,y,-.593,.27*v],
           [-.773,y+.057,-.198,.257*v],[-.761,y+.095,.232,.235*v],[-.514,y+.211,.618,.239*v],
           [d-.29,y+.213,.75,.209*v],[d-.03,y+.224,.779,.208*v],[d+.178,y+.248,.739,.174*v],
           [d+.289,y+.263,.669,.13*v],[d+.343,y+.197,.622,.039]],near?9:5,near?18:7,1.022-.02*i,[0,1,0])
         if(near){
            sweep([[d-.089,y+.224,.945,.052,.022],[d+.024,y+.243,.962,.124,.028],[d+.172,y+.246,.912,.113,.027],
               [d+.254,y+.243,.863,.082,.019]],7,6,1.02,[.384,0,1])
            sweep([[d-.148,y+.064,.909,.017],[d-.114,y+.18,.96,.015],[d-.116,y+.364,.936,.011]],4,4,.473)
         }
      }
      sweep([[.83,38.982,.019,.418],[1.033,39.357,.306,.458],[.919,39.724,.499,.402],[.59,40.029,.693,.293],
         [.237,40.402,.821,.301],[-.137,40.561,.802,.224],[-.291,40.509,.751,.119]],near?14:6,near?14:6,.926)
      if(near)sweep([[-.261,40.557,.892,.061,.023],[-.111,40.598,1.017,.124,.036],[.038,40.551,1.089,.113,.023]],7,6,.989)
   }
 })
}
function torch(k,c){
 const {skin,near,far,copper,gold,T}=c
 k.group(handX,0,handZ,0,()=>{
   k.night?.light(.04,44.04,-.07,0xffb142,.61,'torch')
   const N=near?44:far?7:15
   const courses=far?[[36.2,.04],[38.7,.93],[40.83,.84],[41.37,1.76],[42.42,1.69],[42.51,.87]]:[[36,.01],[36.25,.21],[36.7,.38],[36.85,.63],[37,.65],[37.17,.46],[37.48,.55],[38.31,.55],[39.61,.585],[40.70,.71],[40.94,.95],[41.11,1.48],[41.23,1.71],[41.41,1.72],[41.44,.86],[41.88,1.02],[42.31,.96],[42.45,1.1],[42.55,.89]]
   skin(N,courses.length-1,v=>{
      const [y,r]=courses[Math.round(v*(courses.length-1))]
      return u=>[r*sin(tau*u),y,r*cos(tau*u),.71+.18*sin(y*9)]
   })
   if(!far){
      for(let [y,r,d] of [[37.19,.58,.055],[40.82,.84,.071],[41.46,1.7,.062],[42.41,1.71,.04],[42.51,1.75,.019]]){
        k.add(new T.TorusGeometry(r,d,near?6:3,N).rotateX(pi*.5).translate(0,y,0),copper)
      }
      const count=near?20:12
      for(let i=0;i<count;i++)k.group(0,0,0,tau*i/count,()=>{
         k.box(0,41.833,1.71,.063,.851,.074,copper)
         if(near){
            const petal=[]
            for(let j=0;j<=8;j++){
              const a=pi*j/8
              petal.push([.267+.252*cos(a),42.111+.284*sin(a),1.723-.067*(1-j/8),.046])
            }
            c.sweep(petal,5,8,.791)
            for(let side of [-1,1]){
              c.sweep([[0,41.529,1.707,.082,.062],[side*.061,41.81,1.722,.121,.05],[side*.173,41.941,1.721,.022,.04]],5,4,.96)
              c.sweep([[0,41.935,1.709,.036,.035],[side*.172,42.075,1.74,.104,.069],[side*.225,42.21,1.739,.019,.025]],5,3,1.1)
            }
            // Chased acanthus leaves stand proud of the balcony.
            c.sweep([[0,42.167,1.704,.049,.054],[0,42.395,1.776,.113,.051],[0,42.571,1.801,.079,.046],[0,42.725,1.942,.008,.018]],6,5,.97)
            k.rod(0,42.188,1.811,0,42.572,1.851,.019,copper,4)
            k.rod(0,40.821,.751,0,41.199,1.491,.076,0x34554f,5)
            k.rod(0,40.828,.774,.149,41.223,1.433,.032,copper,4)
            k.rod(0,40.818,.754,-.149,41.225,1.442,.037,copper,4)
            k.rod(0,41.49,1.693,0,41.572,1.822,.085,copper,7)
            k.box(0,37.888,.536,.044,1.087,.081,copper)
            k.rod(0,41.637,1.732,.247,41.863,1.699,.027,copper,4)
            k.box(0,40.788,.827,.091,.117,.081,copper)
            if(i%2===0){
              k.rod(0,42.138,1.682,0,42.641,1.754,.028,copper,5)
              k.rod(0,36.56,.323,0,36.839,.518,.067,copper,6)
            }
         }
      })
   }
   if(near){
      for(let [y,r] of [[36.179,.172],[36.216,.202],[36.267,.222],[36.585,.341],[36.862,.611],[37.043,.618],[37.389,.559],[40.968,1.08],[41.008,1.192],[41.311,1.741],[41.632,1.728]]){
         k.add(new T.TorusGeometry(r,.025,4,32).rotateX(pi*.5).translate(0,y,0),copper)
      }
      for(let i=0;i<10;i++){
        const a=i*tau/10
        c.sweep([[.123*sin(a),36.155,.123*cos(a),.013],[.318*sin(a),36.421,.318*cos(a),.041],[.391*sin(a),36.719,.391*cos(a),.016]],5,4,.922)
      }
   }
   const flame=[[42.51,0,.583],[42.961,-.063,.699],[43.155,-.316,1.052],[43.655,-.261,1.178],
     [44.156,-.066,1.211],[44.608,.173,.953],[45.088,.972,.606],[45.511,1.411,.269],[46.05,1.562,.012]]
   if(!far){
      for(const [y,r] of [[42.799,.741],[42.951,.734]]){
         const t=new T.TorusGeometry(r,.071,5,26).rotateX(pi*.5).translate(0,y,0)
         k.add(t,copper);t.dispose()
      }
   }
   skin(near?50:far?7:16,near?30:far?5:10,v=>{
      const [y,x,r]=spline(flame,v)
      return u=>{
         const a=u*tau,lift=.146*sin(a*4-6*v)*sin(pi*v)
         const R=r*(.981+.069*sin(a*8-11*v)+.038*cos(a*11-10*v))
         return [x+sin(a)*R,y+lift,cos(a)*R*.83-.18*v]
      }
   },gold)
   if(!far)for(let i=0;i<5;i++){
      const a=tau*i/5
      const p=[[.52,43.106,.231],[.906,43.464,.476],[1.149,43.987,.383],[1.224,44.419+i*.135,.241],[1.177,44.762+i*.131,.008]].map(([r,y,w],n)=>[r*cos(a+n*.245)+n*.116-.292,y,r*sin(a+n*.245)*.81,w])
      c.sweep(p,near?12:6,near?10:4,1,[0,0,1],0,gold)
   }
 })
}
function phased(k,lod,...parts){
  if(k.phases)k.phases(...parts)
  else for(let p of parts)p()
}
function statue(k,lod){
 const c=sculpt(k,lod)
 k.group(0,46.94,0,0,()=>{
   phased(k,lod,function robe(){figure(k,c)},function face(){k.group(-.71,0,-.08,-.128,()=>head(k,c))},function limbs(){arms(k,c)},function light(){torch(k,c)},c.submit)
 })
}
// Access to the Statue of Liberty Museum roof. Only the stair opening
// and stone terrace over the exhibition hall are traversable.
const museum=[[-28.5,-255.3],[-18.2,-245.4],[-3.2,-243.9],[2.1,-233.6],[13.2,-221.6],[-5.5,-215.3],[-20.1,-213.9],[-27.8,-217.6],[-44.2,-214.4],[-57.3,-218.5],[-54,-250.1]]
const lookout={x:-12,start:-197.41,top:-216.4,end:-224.61,w:8.63,steps:39,y:7.711}
function tread(z){
 const {top,start,steps,y}=lookout
 const n=max(0,min(steps,Math.ceil((start-z)/(start-top)*steps)))
 return .089+(y-.089)*n/steps
}

// Fort Wood portico on the landward side. The cut is between the two
// surveyed return corners, so the stair bay remains open from above.
// Flights on the three monumental terraces run across, not up, the faces.
// Each pair meets on the middle landing before the next turn.
const cutout=fort.slice(0,24).concat([[-3,-27.19],[2.7,-27.19]],fort.slice(24))
const flights=[[22.1,8.61,12,20],[18.3,12,15.1,18],[14.7,15.1,18.16,18]]
const entrance=[-38.7,-27.19]
function entryY(z){return .087+8.523*min(1,max(0,(z-entrance[0])/(entrance[1]-entrance[0])))}
const landing=2.88,run=6.29,width=2.285
const stepY=(u,y,Y)=>y+(Y-y)*min(1,max(0,(landing+run-u)/run))
function portico(x,z,blocked=false){
   const u=min(abs(x),abs(z)),d=max(abs(x),abs(z))
   if(d>51.61)return blocked?false:null
   if(blocked&&z> -39.116&&z< -38.264&&abs(x+.149)>.872&&abs(x+.149)<2.661)return true
   if(z< -38.712&&z> -49.57&&abs(x)<(z< -41?4.74:2.7))return blocked?false:.099
   if(z< -26.821&&z> -39.018&&x> -3&&x<2.7){
      if(blocked)return x< -2.636||x>2.35
      return entryY(z)
   }
   if(!CityGeo.contains(fort,x,z))return blocked?false:null
   if(d>24.89&&blocked){
      for(let i=0,j=fort.length-1;i<fort.length;j=i++)if(CityGeo.closest(fort[j],fort[i],x,z)[2]<.281)return true
      if(z< -27.022&&x> -3.371&&x<3.153)return true
   }
   if(d<9.9)return blocked?true:18.16
   for(const [D,y,Y] of flights){
     if(d>D+width+.32) return blocked?false:y
     if(d>=D+width-.124){
       if(blocked)return u<landing+run-.221
       return y
     }
     if(d>=D-.33){
        if(blocked)return u>=landing-.332&&d<D+.392
        return stepY(u,y,Y)
     }
   }
   return blocked?false:18.16
}
function arrivals(k,terrace,granite,stone,cap,near){
   const green=0x3a4d4b,dark=0x252f30,iron=0x454543,brown=0x887866,dust=0x9e9382
   const B=k.box,R=k.rod
   const T=k.T,lamp=k.shared.portOpal ||=new T.MeshBasicMaterial({color:0xffefbf})
   // Landing and recessed open doors, looking south into the cut.
   const a=entrance[0],b=entrance[1],L=b-a
   flat(k,[[-13.2,-50.8],[12.1,-50.8],[12.1,-47.44],[2.81,-38.3],[-3.186,-38.3],[-13.2,-47.4]],.103,near?masonry(k,2):0x8e5247)
   B(-.151,8.024,a-.255,6.199,1.174,1.707,stone)
   B(-.151,8.641,a-.248,6.457,.243,2.007,cap)
   B(-.149,5.856,a+.449,5.214,3.324,.103,0x334445)
   B(-.149,5.919,a+.115,5.157,.297,.367,green)
   B(-.149,4.117,a+.074,5.145,.279,.423,green)
   B(-.149,3.867,a+.074,5.192,.378,.45,granite)
   B(-.149,7.126,a+.023,5.204,.626,.554,green)
   B(-.149,6.774,a-.102,5.198,.113,.36,dark)
   B(-.149,4.532,a+.251,5.191,.099,.285,dark)
   for(let x=-3;x<=3;x++)B(x*.718-.15,5.825,a+.175,.094,3.157,.221,dark)
   for(let x of [-2.359,2.06]){
     const s=Math.sign(x),X=x+s*.477
     B(X,3.841,-38.837,.534,8.163,1.37,granite)
     B(x,2.28,-38.437,.213,4.45,.792,green)
     B(x,2.274,-38.922,.117,4.448,.175,dark)
     if(near){
        for(let i=0;i<12;i++)B(X,1.061+i*.566,-39.534,.771,.489,.189,stone)
        B(x,2.071,-39.326,.138,3.876,1.341,green)
        B(x-s*.122,2.056,-39.381,.098,3.368,1.041,dark)
        B(x-s*.23,1.587,-39.391,.072,.912,.083,bronzeTint)
     }
     B(x+s*.507,4.264,(a+b)/2,.36,8.747,L+.034,stone)
     B(x+s*.512,8.949,(a+b)/2,.428,.963,L+.124,terrace)
     B(x+s*.504,9.466,(a+b)/2,.571,.151,L+.301,cap)
     R(x,1.17,a,x,9.69,b,.051,iron,7)
     for(let j=0;j<=10;j++){
       const z=mix(a,b,j/10)
       B(x,entryY(z)+.511,z,.059,1.121,.061,iron)
       if(near&&j%2===1){
          B(x+s*.284,entryY(z)+1.855,z,.238,.922,.511,green)
          B(x+s*.134,entryY(z)+1.835,z,.099,.68,.364,lamp)
       }
     }
   }
   const M=near?48:11
   for(let j=0;j<M;j++){
      const z=a+L*(j+.5)/M,y=entryY(z)
      B(-.143,y*.5-.151,z,5.685,y+.313,L/M+.012,terrace)
      if(near)B(-.143,y+.011,z-.101,5.669,.052,.112,cap)
   }
   if(near){
     const sign=k.shared.libertyFort ||= new T.MeshStandardMaterial({map:k.tex(768,128,g=>{
       g.fillStyle='#273833';g.fillRect(0,0,768,128)
       g.font='47px Georgia';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f6e8c9'
       g.fillText('STATUE OF LIBERTY',384,43)
       g.font='28px Arial';g.fillText('M O N U M E N T   E N T R A N C E',384,93)
     })})
     B(-.137,7.973,-39.829,4.978,.903,.09,bronzeTint)
     k.plane(-.137,7.973,-39.904,4.778,.793,sign,pi)
     B(-.143,7.37,a-.52,1.12,.108,.481,lamp)
     for(let j=-3;j<=3;j++){
        const x=-.149+.718*j
        B(x,5.881,a+.091,.082,2.652,.23,green)
        B(x+.216,6.052,a+.391,.237,2.335,.028,0x657773)
     }
     for(let d of [-1,1]){
       const u=1.765*d-.149
       B(u,1.871,a+.031,1.284,3.554,.177,dark)
       B(u,.772,a-.089,1.105,1.176,.132,green)
       B(u,2.44,a-.099,1.07,1.815,.067,0x455d60)
       for(let i of [-1,0,1])B(u,2.461+.463*i,a-.14,1.107,.056,.068,dark)
       B(u,2.461,a-.144,.069,1.898,.067,dark)
       B(u-d*.518,1.364,a-.225,.073,.731,.081,bronzeTint)
     }
     for(let x of [-4.46,4.46]){
       R(x,.055,-45.402,x,1.103,-45.402,.093,dark,8)
       R(x,1.101,-45.402,x,1.183,-45.402,.097,cap,8)
       B(x,.354,-45.431,.201,.115,.208,brown)
     }
   }
   // Mirrored flights and jointed coping. An outer pedestrian can reach
   // both lower nosings. A central opening leads onward at each landing.
   const guidance=near&&(k.shared.pedestalSigns||=new T.MeshStandardMaterial({map:k.tex(640,128,(g,w,h)=>{
      g.fillStyle='#333932';g.fillRect(0,0,w,h)
      g.lineWidth=3;g.strokeStyle='#ac9451';g.strokeRect(5,5,w-10,h-10)
      g.textAlign='center';g.fillStyle='#f3eddb'
      g.font='bold 45px Arial';g.fillText('Pedestal  /  Crown',320,57)
      g.font='30px Arial';g.fillText('Stairs on either side',320,102)
      for(let s of [-1,1]){
         g.save();g.translate(320+s*247,64);g.scale(s,1)
         g.beginPath();g.moveTo(-28,-5);g.lineTo(9,-5);g.lineTo(9,-20);g.lineTo(34,0);g.lineTo(9,20);g.lineTo(9,5);g.lineTo(-28,5);g.fill()
         g.restore()
      }
   }),roughness:.55}))
   for(let i=0;i<4;i++)k.group(0,0,0,i*pi/2,()=>phased(k,near?0:1,function steps(){
      for(let [D,y,Y,N] of flights){
         const t=(Y-y)*.5+y,len=landing+run
         B(0,t,D+width*.5,2*landing,Y-y,width,terrace)
         B(0,Y-.059,D+width*.5,2*landing+.007,.137,width+.003,cap)
         B(0,Y+.372,D+width,2*landing,.86,.28,terrace)
         B(0,Y+.852,D+width,2*landing+.071,.146,.379,cap)
         if(near&&i===2){
           B(0,y+1.636,D+width+.029,2.284,.493,.076,bronzeTint)
           k.plane(0,y+1.636,D+width+.074,2.226,.445,guidance)
         }
         if(!near)N=5
         for(let s of [-1,1]){
            const p=(D-landing)/2
            B((D-p)*s,Y+.41,D-.174,2*p,.82,.308,terrace)
            B((D-p)*s,Y+.874,D-.172,2*p+.026,.134,.423,cap)
            B((D-p)*s,Y+.11,D-.019,2*p+.031,.096,.153,brown)
            for(let j=0;j<N;j++){
              const x=s*(landing+run*(j+.5)/N),H=stepY(abs(x),y,Y)
              B(x,(H+y)/2-.171,D+width*.5,run/N+.003,H-y+.345,width,terrace)
              if(near)B(x+s*(run/N*.5-.041),H+.016,D+width*.5,.112,.053,width-.045,cap)
            }
            // Continuous sloping stone stringer and coping.
            const section=Math.hypot(run,Y-y),angle=Math.atan2(Y-y,run)
            B(s*(landing+run*.5),t+.304,D+width,section+.169,1.078,.282,terrace,0,0,-angle*s)
            B(s*(landing+run*.5),t+.854,D+width,section+.144,.142,.377,cap,0,0,-angle*s)
            if(near){
               for(let z of [D+.177,D+width-.229]){
                 R(s*landing,Y+.828,z,s*len,y+.826,z,.03,iron,6)
                 for(let n=0;n<=3;n++){
                    const x=s*(landing+run*n/3),h=stepY(abs(x),y,Y)
                    B(x,h+.382,z,.051,.884,.052,iron)
                 }
               }
               if(s>0)for(let x of [-1.08,1.08]){
                 B(x,Y+.019,D+width*.5,.144,.028,width-.112,dust)
               }
            }
         }
      }
      if(near)for(let z of [13.072,17.242,20.826]){
         for(let u of [-11.856,11.856]){
            const y=z>20?12:z>17?15.1:18.16
            B(u,y+.008,z,.731,.032,.731,brown,pi*.25)
            B(u,y+.027,z,.352,.019,.352,0x473f35,pi*.25)
            for(let i=-1;i<=1;i++)B(u+i*.074,y+.045,z,.029,.025,.282,dust)
         }
      }
      for(let d of [-1,1]){
         const x=14.193*d
         B(x,8.626,26.271,20.387,.036,.477,dust)
         B(x,8.651,26.392,20.339,.02,.104,brown)
      }
   }))
}
const bronzeTint=0xa48b56
let ascent=null

// Three locker canopies on the harbor side of the approach. Their
// placement follows the limits of the paved pullout in state imagery.
const pullout={x:58.54,z:-52.612,a:-.7892,end:3.962}
const lockerRows=[[-3.677,8.615,.516],[-.108,7.196,.884],[4.123,6.054,.886]]
const lockerLocal=(x,z)=>{
 const a=pullout.a,X=x-pullout.x,Z=z-pullout.z
 return [X*cos(a)-Z*sin(a),Z*cos(a)+X*sin(a)]
}
function locked(x,z){
 const [u,v]=lockerLocal(x,z)
 for(let [t,d,w] of lockerRows){
    if(abs(u-t)<w*.5+.275&&v>=pullout.end-d-.184&&v<=pullout.end+.223)return true
 }
 return false
}
const crossMall=[[-34,-56.1],[36.024,-56.1],[93.44,.623],[99.1,3.007],[99.571,-5.73],[39.622,-64.447],[32.784,-64.117],[-34.3,-62.668],[-95,-35],[-90,-28]]
// West Pier semicircular brick gateway, flag plaza seat walls and the
// east overlook. The wide central gate, each side passage to the shore
// and the route to the museum remain open. Shared points drive collision.
const gatewayX=-101.935,gatewayZ=-177.612,flagX=.21,flagZ=-176.4
const plazaWalls=[],graniteSeats=[]
for(let s of [-1,1]){
 let p=[gatewayX,gatewayZ+s*4.374]
 for(let i=1;i<=14;i++){
   const t=i*pi/28,a=[gatewayX-9.44+9.44*cos(t),gatewayZ+s*(4.374+9.44*sin(t))]
   plazaWalls.push([p,a]);p=a
 }
 plazaWalls.push([p,[-112.44,gatewayZ+s*13.814]])
}
for(let [start,end] of [[.839,1.309],[1.865,2.873],[3.932,4.406],[5.072,5.512]]){
 const point=a=>[flagX+31.669*sin(a),flagZ+31.669*cos(a)]
 const n=Math.ceil((end-start)*15.2)
 for(let j=0;j<n;j++)graniteSeats.push([point(mix(start,end,j/n)),point(mix(start,end,(j+1)/n))])
}
function plazaBlock(x,z){
 if(x> -113.4&&x< -99.83&&abs(z-gatewayZ)<14.87){
   const d=abs(z-gatewayZ)
   if(x>gatewayX-.22&&x<gatewayX+1.957&&abs(d-1.711)<.239)return true
   if(abs(x-gatewayX)<.576&&abs(d-3.266)<1.676)return true
   if(abs(x-gatewayX)<.574&&abs(d-2.061)<.649)return true
   for(let [a,b] of plazaWalls)if(CityGeo.closest(a,b,x,z)[2]<.485)return true
 }
 if(x> -33&&x<34&&z< -143&&z> -209){
   const d=Math.hypot(x-flagX,z-flagZ)
   if(d<1.722)return true
   if(abs(d-31.669)<.89)for(let [a,b] of graniteSeats)if(CityGeo.closest(a,b,x,z)[2]<.497)return true
 }
 return false
}
function exteriorGrade(x,z){
 if(x> -116.28&&x<gatewayX&&abs(z-gatewayZ)<13.69)return .111
 if(x>44&&x<73&&z< -42&&z> -68){
    const [u,v]=lockerLocal(x,z)
    if(u> -5.67&&u<5.7&&v> -5.328&&v<5.522)return .119
 }
 if(z> -65&&z<5&&CityGeo.contains(crossMall,x,z))return .089
 if(z< -144&&z> -209&&Math.hypot(x-.21,z+176.4)<32.18)return .093
 if(z> -150&&z< -49&&x> -24&&x<23)return .079
 if(z< -171&&z> -185.5&&x> -118&&x< -29)return .079
 return null
}

window.Landmarks ||= {}
window.Landmarks.liberty={
 bins:['1000002','1087224','1087223','1087229','1090092','1090850','1087226','1087230','1087227','1087222'],
 lon:-74.04454231,lat:40.68925166,north:-33.4,w:372,depth:578,h:93,
 phased:true,phaseMid:true,phaseFar:true,ignoreBins:['1000002','1087229','1090092','1090850'],
 init(){
    const a=window.LibertyAscent
    ascent=a?.build&&a?.walk&&a?.block?a:null
    this.lifts=ascent?.lifts
    this.scopes=ascent?.scopes
 },
 prepareView:(...args)=>ascent?.prepareView?.(...args),
 walk(x,z,eye){
   if(ascent&&abs(x)<10&&abs(z)<10){
      const y=ascent.walk(x,z,eye)
      if(Number.isFinite(y))return y
   }
   if(z> -52&&z<52&&abs(x)<49){
      const y=portico(x,z)
      if(y!==null)return y
   }
   const q=lookout
   if(z<=q.start+1.51&&z>=q.end&&abs(x-q.x)<q.w)return tread(z)
   return exteriorGrade(x,z)
 },
 block(x,z,eye){
   if(x>44&&x<73&&z< -42&&z> -68&&locked(x,z))return true
   if(z< -143&&z> -209&&plazaBlock(x,z))return true
   if(ascent&&abs(x)<10&&abs(z)<10){
      const solid=ascent.block(x,z,eye)
      if(solid!==null)return solid
   }
   if(z> -52&&z<52&&abs(x)<49)return portico(x,z,true)
   const q=lookout
   if(x< -58||x>14||z< -256||z>q.start)return false
   const d=abs(x-q.x)
   if(z>q.end+.151&&d<q.w-.181)return false
   if(z>=q.end-.28&&d<q.w+.331)return true
   return CityGeo.contains(museum,x,z)
 },
 build(k,b,lod=0){
   // Even the skyline silhouettes use the leaf atlas. Let its existing
   // generator yield between clusters before the first distant planting.
   if(k.phases&&!k.shared.harborLeaves)k.phases(function leaves(){prepareHarborLeaves(k)})
   if(lod<2&&k.phases){
      if(!lod&&!k.shared.harborStone?.[0])k.phases(()=>masonry(k,0,true))
      if(!k.shared.harborStone?.[1])k.phases(()=>masonry(k,1,true))
      if(!k.shared.harborStone?.[2])k.phases(()=>masonry(k,2,true))
      if(!k.shared.harborSurfaces)k.phases(function lawn(){harborGround(k,0)},function slab(){harborGround(k,1)},function roof(){harborGround(k,2)})
   }

   const open=!lod&&ascent
   k.group(b.x,0,b.z,b.ry,()=>phased(k,lod,
      function liberty(){
         if(open){k.flush();k.parent.userData.statueStart=k.parent.children.length}
         statue(k,lod)
      },function base(){
         if(open){k.flush();k.parent.userData.statueEnd=k.parent.children.length}
         pedestal(k,lod)
      },function interior(){if(open)ascent.build(k)},
      function grounds(){island(k,lod)}
   ))
 }
}

function flat(k,points,y,m){
 const T=k.T,p=points.map(([x,z])=>new T.Vector2(x,-z))
 const g=new T.ShapeGeometry(new T.Shape(p))
 k.add(g.rotateX(-pi*.5).translate(0,y,0),m)
}
function perimeter(p,fn){
 for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[X,Z]=p[(j+1)%p.length]
   const d=Math.hypot(X-x,Z-z)
   fn((x+X)*.5,(z+Z)*.5,d,Math.atan2(z-Z,X-x),j)
 }
}
// Both islands draw from the same deterministic masonry scans. A warm-up
// can be cancelled or interleaved with the other island. Keep the exact
// paint cursor in the kit and expose only finished materials.
function masonry(k,type,ready=false){
 const shelf=k.shared.harborStone||={}
 const pending=k.shared.harborStonePaint||={}
 const T=k.T
 function create(){
    const r=k.rng(1886+type),w=320,h=320
    let g
    const map=k.tex(w,h,c=>{g=c},true)
    const n=[6,3,11][type],rows=[10,6,18][type],img=g.createImageData(w,h)
    const colors=Array.from({length:n*rows},()=>r()*29)
    const tint=type===0?[119,108,94]:type===1?[160,141,120]:[142,77,56]
    let row=0
    return function paint(){
     const end=min(h,row+12)
     for(let j=row,i=row*w*4;j<end;j++)for(let l=0;l<w;l++,i+=4){
       const v=j/h*rows,u=l/w*n+(Math.floor(v)%2)*.5
       const u0=u%1,v0=v%1,x=min(u0,1-u0)*w/n,y=min(v0,1-v0)*h/rows
       const base=colors[Math.floor(v)*n+Math.floor(u)%n]
       const rough=r()*18-9+sin(l*.11+sin(.4*j))*sin(j*.43)*5
       const d=min(x,y)+.19*r(),a=d<.68?-44:d<1.52?(v0>.5?13:-12):0
       const stain=3*sin(l*.08+sin(.025*j))+3*sin(.19*l+.018*j)
       for(let b=0;b<3;b++)img.data[i++]=tint[b]+base+rough+a+stain
       img.data[i]=255;i-=3
     }
     row=end
     if(row<h)return
     g.putImageData(img,0,0)
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.repeat.setScalar(type===1?.208:type===2?.59:.195)
     shelf[type]=new T.MeshStandardMaterial({map,roughness:.85})
     delete pending[type]
    }
 }
 function masonryGrain(){
    if(!shelf[type]){
       const paint=pending[type]||=create()
       const staged=ready&&k.phases&&k.isStaging?.(),until=performance.now()+1.23
       do{
          paint()
          if(staged&&!shelf[type]&&performance.now()>=until){k.phases(masonryGrain);return}
       }while(!shelf[type])
    }
    if(typeof ready==='function')ready(shelf[type])
    return shelf[type]
 }
 return masonryGrain()
}
function bevel(k,y,h,r,cut,mat,open=false){
 const p=[[-r+cut,-r],[r-cut,-r],[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut]]
 if(open)return ascent.collar(k,p,y,h,r,mat)
 flat(k,p,y+h,mat)
 perimeter(p,(x,z,w,a)=>k.plane(x,y+h/2,z,w,h,mat,a+pi))
}
// Richard Morris Hunt's rusticated jambs, granite loggia and sloping
// courses. Store the runoff and the recess shading in the vertex colors
// so the harbor views don't have to run a second procedural shader.
const monumentLight=`
   float h=nxStone.y;
   vec3 n=normalize(nxNormal);
   // Cones from the star fort overlap lower on the four sides, with a
   // narrower band along the Doric gallery below the balcony.
   float side=abs(n.x)>.5?nxStone.z:nxStone.x;
   float d=abs(abs(side)-5.75);
   float pool=exp2(-d*d/(8.2+.32*h));
   float loggia=smoothstep(30.1,32.,h)*(1.-smoothstep(37.,39.4,h));
   float cornice=1.-.66*smoothstep(42.31,43.1,h);
   float wax=(.111+.471*smoothstep(8.86,20.45,h))*(.46+.54*pool)*cornice;
   float light=.112+max(.0,1.-abs(n.y))+.72*max(.0,-n.y);
   float facet=.768+.241*abs(n.z)-.13*n.x;
   nxLamp=diffuseColor.rgb*vec3(.936,.721,.499)*(wax+.091*loggia)*light*facet;
`
function monumentStone(k,id,base){
 if(!k.night)return base
 const mats=k.shared.libertyLights||={}
 if(mats[id])return mats[id]
 // Masonry is shared with Ellis Island. Only the monument itself sits
 // in the wash, so wrap a material clone without duplicating its map.
 const mat=base.isMaterial?base.clone():new k.T.MeshStandardMaterial({color:base,roughness:.816})
 return mats[id]=k.night.wash(mat,'Liberty pedestal',monumentLight)
}
function huntStone(k,stone){
 const T=k.T,rock=k.shared.libertyRock ||=stone.clone()
 rock.vertexColors=true
 k.night?.wash(rock,'Liberty pedestal',monumentLight)
 return (x,y,z,w,h,tone=1,rain=.4,phase=0)=>{
    const g=new T.PlaneGeometry(w,h,Math.ceil(w*1.917),Math.ceil(h*1.043))
    const {uv}=g.attributes,colors=new Float32Array(uv.count*3)
    for(let i=0;i<uv.count;i++){
       const a=uv.getX(i),b=uv.getY(i),u=x+(a-.5)*w+phase,v=y+(b-.5)*h
       const curtain=sin(9.84*u-.13*v)*.31+.57*sin(1.52*u+.103*v)+.23*sin(.61*v-3.23*u)
       const stain=rain*max(0,curtain)*(.4+.6*b*b)
       const run=.1*sin(5.76*u+.33*v)*cos(13.71*u-.17*v)*rain
       const ao=1-.254*exp(-9*(1-b))-.115*exp(-14*b)
       const brightness=tone*ao*(1+run-.41*stain+.074*sin(u*1.02+v*.51))
       colors.set([brightness*(1-.273*stain),brightness*(1-.104*stain),brightness*(1-.144*stain)],i*3)
       uv.setXY(i,u,v)
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    k.add(g.translate(x,y,z),rock)
 }
}
function pedestal(k,lod){
 const T=k.T,near=!lod,far=lod===2,open=near&&ascent
 const cap=monumentStone(k,'cap',0xd1bd9e),mid=monumentStone(k,'mid',0xb89d80),shadow=0x594c3c,bronze=0x508579
 const granite=near?monumentStone(k,'granite',masonry(k,0)):monumentStone(k,'plain',0x947e68)
 const stone=far?mid:monumentStone(k,'stone',masonry(k,1))
 const terrace=near?monumentStone(k,'tile',k.shared.fortTile||=stone.clone()):monumentStone(k,'slab',0xb9af9e)
 if(near)terrace.color.setRGB(1.08,1.23,1.42)
 // Eleven-point Fort Wood, retaining the asymmetry and north entrance notch.
 flat(k,far?fort:cutout,8.61,terrace)
 perimeter(fort,(x,z,d,a,j)=>{
   if(j===23&&!far)return
   k.plane(x,4.3,z,d,8.62,granite,a+pi)
   if(far)return
   k.box(x,8.84,z,d+.22,.54,.39,granite,a)
   if(!near)return
   k.box(x,9.15,z,d+.31,.13,.53,cap,a)
   k.box(x,7.54,z,d+.06,.18,.16,mid,a)
   if(d>7){
     k.group(x,0,z,a+pi,()=>{
       for(let side of [-1,1]){
         k.box(side*d*.29,1.01,.054,1.16,1.8,.19,shadow)
         k.box(side*d*.29,1.3,.168,.60,1.13,.084,0x262825)
         k.box(side*d*.29,1.91,.19,.87,.19,.22,cap)
       }
     })
   }
 })
 if(near){
   // Restored Fort Wood paving has a darker inlaid perimeter and
   // light housings just inside the cap. Leave the monument cut clear.
   const fixture=k.shared.fortLight||=new T.MeshStandardMaterial({color:0xbfb7a6})
   k.night?.tint(fixture,'lantern',1.37)
   perimeter(fort.map(([x,z])=>[x*.916,z*.916]),(x,z,d,a,j)=>{
     if(j===23||d<.25)return
     k.box(x,8.616,z,d+.166,.035,.371,0x796d5c,a)
     if(d>11){
       const u=x/.916,v=z/.916
       k.group(u,0,v,a,()=>{
          k.box(0,8.887,.572,.972,.58,.641,stone)
          k.box(0,8.973,.891,.852,.435,.171,shadow,-.012,-.37)
          k.box(0,8.987,.99,.698,.27,.071,fixture,-.012,-.37)
          k.night?.light(0,9.16,1.14,0xffdfa9,.553,'sign')
       })
     }
   })
 }
 // Terrace, massive plinth, Doric loggia and projecting inspection balcony.
 const levels=[
   [8.6,12,22.1,terrace],[12,15.1,18.3,terrace],[15.1,18.16,14.7,stone],
   [18.16,21.68,9.48,stone],[21.68,24.35,9.13,granite],[24.35,25.43,9.61,stone],
   [25.43,26.32,9.2,stone],[26.32,31.09,8.14,stone],
   [31.09,38.97,7.44,shadow],[38.97,39.58,8.28,granite],
   [39.58,40.43,8.81,stone],[40.43,41.21,9.07,cap]
 ]
 const simplified=[[8.6,15.1,20.1,terrace],[15.1,18.16,13.9,stone],[18.16,25.43,9.48,mid],[25.43,39.6,8.2,stone],[39.6,41.65,9.04,cap],[41.65,45.54,6.61,stone],[45.54,46.94,6.57,bronze]]
 for(const [a,b,r,m] of far?simplified:levels){
   if(open)ascent.shell(k,a,b,r,m)
   else k.box(0,(a+b)/2,0,2*r,b-a,2*r,m)
 }
 if(far)return
 const panel=near?huntStone(k,stone):null
 bevel(k,41.2,3.8,6.62,1.35,stone,open)
 bevel(k,45,.48,6.88,1.41,cap,open)
 bevel(k,45.48,1.47,6.59,1.85,bronze,open)
 if(near){
    bevel(k,45.51,.16,6.72,1.78,0x325b50,open)
    bevel(k,46.82,.15,6.62,1.82,0x72a38b,open)
    for(let [y,w,d,m] of [[17.96,14.92,.29,cap],[20.33,9.52,.14,mid],[21.52,9.68,.24,cap],[24.34,9.67,.21,cap],[25.44,9.86,.16,cap],[25.82,9.44,.29,mid],[26.31,8.71,.63,stone],[26.68,8.46,.25,cap],[30.64,8.31,.28,mid],[31.12,8.38,.31,cap],[39.09,8.42,.27,cap],[39.61,8.57,.24,mid],[40.39,8.94,.16,shadow]]){
      if(open)ascent.shell(k,y-d/2,y+d/2,w,m)
      else k.box(0,y,0,w*2,d,w*2,m)
    }
 }
 for(let i=0;i<4;i++)k.group(0,0,0,i*pi/2,()=>phased(k,lod,function gallery(){
   // Separate alternating long and short return stones. Leave a
   // hairline below each block instead of a floating veneer strip.
   for(let s of [-1,1]){
      k.box(s*6.22,35,7.72,3.98,7.85,.97,stone)
      if(near)for(let n=0;n<14;n++){
         const short=n%2===0,Y=31.5+n*.56
         const w=short?2.74:3.52
         k.box(s*(8.351-w/2),Y,8.236,w,.517,.249,n%4===2?granite:stone)
         if(short)k.box(s*5.191,Y,8.201,.827,.514,.164,n%4?stone:granite)
      }
   }
   for(let j=-1;j<=1;j++){
     const x=j*2.81
     if(!near)k.box(x,35,7.48,2.45,6.83,.11,0x77644e)
     else{
        panel(x,35.029,7.478,2.584,6.807,.626,.58,11*i)
        k.box(x,38.156,7.787,2.452,.227,.711,granite)
        k.box(x,37.95,7.621,2.277,.157,.399,stone)
        if(!j){
           k.box(x,33.236,7.486,.959,1.923,.095,0x171c1c)
           k.box(x,33.228,7.566,.703,1.742,.09,0x292a22)
           k.box(x,33.21,7.624,.063,1.694,.035,0x101918)
           k.box(x,34.308,7.577,1.331,.187,.254,granite)
           for(let d of [-1,1])k.box(x+.534*d,33.268,7.532,.12,1.96,.157,granite)
        }
     }
   }
   for(let j=0;j<4;j++){
      const x=(j-1.5)*2.81
      k.box(x,35,7.97,.91,7.29,.98,stone)
      if(near){
         for(let [y,w,h] of [[31.48,1.37,.48],[31.79,1.14,.15],[38.32,1.2,.24],[38.62,1.34,.40],[38.89,1.51,.17]]){
            k.box(x,y,7.985,w,h,1.21,cap)
         }
         for(let col=-2;col<=2;col++)k.box(x+col*.16,35.10,8.454,.024,6.48,.068,mid)
      }
   }
   k.box(0,31.83,8.02,9.7,1,.36,stone)
   const entrance=open&&i===2,deckDoor=open&&i%2===0
   if(!deckDoor)k.box(0,42.75,6.679,1.32,1.36,.18,0x313131)
   if(near){
      if(entrance)ascent.panelDoor(k,panel,i,false)
      else panel(0,19.84,9.495,18.948,3.486,1.02,.833,17*i)
      panel(0,23.148,9.149,18.201,2.762,.816,.927,14*i)
      panel(0,28.626,8.153,16.257,4.69,.971,1.024,14*i)
      if(deckDoor)ascent.panelDoor(k,panel,i,true)
      else panel(0,43.113,6.632,10.511,3.799,.964,.855,17*i)
      // Cornice fillet, upper casement with inset timber frame.
      k.box(0,44.469,6.691,10.698,.172,.321,granite)
      if(!deckDoor){
         k.box(0,43.528,6.751,1.775,.181,.358,stone)
         k.box(0,42.941,6.785,1.099,.922,.091,0x181e1b)
         for(let s of [-1,1])k.box(s*.712,42.757,6.705,.115,1.482,.334,mid)
      }
      k.box(0,32.328,8.072,9.761,.118,.494,mid)
      k.box(0,24.148,9.289,18.63,.184,.49,granite)
      k.box(0,39.662,8.815,17.644,.141,.165,mid)
      // Brass observation rail rises just over the parapet.
      k.rod(-8.7,42.546,8.783,8.7,42.546,8.783,.031,0x504944,6)
      for(let j=-3;j<=3;j++)k.box(j*2.18,42.401,8.783,.042,.326,.042,0x554638)
   }
   k.box(0,41.71,8.91,18,.98,.32,stone)
   k.box(0,42.28,8.92,18.19,.17,.49,cap)
   if(!entrance)k.box(0,19.55,9.52,2.61,2.76,.12,0x262925)
   if(!near)return
   if(!entrance){
      k.box(0,19.636,9.627,2.38,2.517,.084,0x3a443b)
      k.box(0,19.529,9.693,.078,2.655,.064,0x242e2b)
   }
   k.box(0,20.946,9.653,2.612,.244,.28,mid)
   k.box(0,21.077,9.626,1.513,.432,.215,stone)
   k.box(0,entrance?18.126:18.218,9.622,2.738,.122,.44,granite)
   for(let sign of [-1,1]){
      if(!entrance)for(let j=0;j<3;j++){
        const x=sign*.601,y=18.831+j*.748
        k.box(x,y,9.69,.907,.65,.071,0x273331)
        k.box(x,y,9.737,.789,.532,.034,j===2?0x364f50:0x41524c)
      }
      if(!entrance)k.box(sign*.125,19.43,9.818,.054,.427,.069,bronzeTint)
      k.box(sign*1.507,18.567,9.736,.513,.823,.361,stone)
   }
   for(let j=0;j<10;j++){
      const x=(j-4.5)*1.82
      k.rod(x,23.022,9.098,x,23.022,9.264,.795,granite,16)
      k.rod(x,23.022,9.249,x,23.022,9.33,.72,stone,16)
      k.rod(x,23.022,9.306,x,23.022,9.391,.637,mid,16)
      k.box(x,25.97,9.09,.79,.48,.58,stone)
      k.box(x,41.74,9.083,1.16,.428,.069,granite)
      k.box(x,41.731,9.13,.978,.293,.048,stone)
   }
   for(let j=-4;j<=4;j++){
      k.box(j*2.18,41.85,8.91,.48,1.33,.58,stone)
      k.box(j*2.18,42.56,8.91,.65,.17,.73,cap)
   }
   for(let s of [-1,1]){
      k.box(s*1.49,19.56,9.65,.37,2.8,.32,cap)
      k.box(s*.85,21.21,9.63,2.06,.38,.35,cap,0,0,-.324*s)
      k.box(s*8.83,10.47,22.16,.62,1.94,.14,0x514941)
      k.box(s*12.77,10.47,22.16,.62,1.94,.14,0x514941)
   }

 }))
 phased(k,lod,function fortWood(){arrivals(k,terrace,granite,stone,cap,near)})
}

// The Hudson harbor palette. Seeded botanical sprays share a single atlas:
// three leafy boughs, beach rose, switchgrass, goldenrod, bluestem, asters.
// The main stem of each spray meets the base of the atlas cell.
function* paintHarborLeaves(k){
 const {T}=k
 if(!k.shared.harborLeaves){
   const r=k.rng(434018)
   let c
   const map=k.tex(1024,512,p=>c=p,true)
   {
     function twig(x,y,X,Y,w,m){
       c.strokeStyle=m;c.lineWidth=w
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
     }
     function leaf(x,y,angle,w,l,color){
       c.save();c.translate(x,y);c.rotate(angle)
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w,-l*.61,0,-l);c.quadraticCurveTo(-w,-l*.47,0,0)
       c.fillStyle=color;c.fill();c.restore()
     }
     for(let v=0;v<8;v++){
       c.save()
       c.translate((v%4)*256,v>=4?256:0)
       c.beginPath();c.rect(2,2,252,252);c.clip()
       const gold=v===5,flowers=v===7
       if(v<4){
         const open=v===2,bush=v===3
         const n=bush?14:open?10:14
         for(let i=0;i<n;i++){
           if(!(i%4)){c.getImageData(0,0,1,1);yield}
           const a=(i+.15+r()*.7)/n*1.91-1.01
           let Y=20+136*(1-cos(a*1.09))+r()*55
           const X=128+sin(a)*129
           const ox=122+r()*14,oy=253,dx=X-ox,dy=Y-oy
           const p=([u,q])=>[ox+dx*u+18*sin(u*pi)*q,oy+dy*u]
           const bend=r()*2-1,mid=p([.496,bend])
           const twigColor=bush?'#655236':'#75684c'
           twig(ox,oy,...mid,bush?1.4:2.55,twigColor)
           twig(...mid,X,Y,bush?.82:1.39,twigColor)
           const count=open?4:6
           for(let j=0;j<count;j++){
             const t=.29+.687*(j+.5)/count
             const [x,y]=p([t,bend])
             const dir=(j%2===0?1:-1),ax=x+dir*(18+r()*22),ay=y-18-r()*19
             twig(x,y,ax,ay,1.35,twigColor)
             for(let q=0;q<(open?5:8);q++){
               const u=r()*1.35,L=(open?10:14)+r()*9
               const col=56+108*(1-y/254)+r()*59+(v===1?12:0)
               const b=~~min(245,col),g=~~min(245,col*(v===1?1.09:1.18))
               leaf(x+(ax-x)*u+r()*16-8,y+(ay-y)*u+r()*15-6,(r()-.51)*3.9, L*(open?.345:.689),L,'rgb('+b+','+g+','+~~(b*.686)+')')
             }
           }
         }
       }else{
         const n=gold?68:flowers?66:165
         for(let j=0;j<n;j++){
           if(!(j%16)){c.getImageData(0,0,1,1);yield}
           const side=(r()-.5)*2,root=128+side*59,start=252-r()*19
           const topX=root+side*(34+r()*30)+r()*19-9
           const Y=28+100*r()+59*abs(side),X=root+.084*(topX-root)+15*r()-8
           const b=~~(79+85*r()+31*(1-Y/256)),g=~~min(245,b*1.09+12)
           const tone='rgb('+b+','+g+','+~~(b*.53)+')'
           c.fillStyle=tone;c.beginPath();c.moveTo(root-2.43,start)
           c.quadraticCurveTo(X, Y+30, topX,Y);c.quadraticCurveTo(X+3,Y+43,root+1.89,start);c.fill()
           if(j%3===0||flowers||gold){
             const m=gold?5:4
             for(let u=0;u<m;u++){
               const t=u/m
               leaf(root+(topX-root)*t*t,start+(Y-start)*(1.6*t-.6*t*t), (u%2===0?1:-1)*(.59+.71*r()),gold?8:3.21,22+r()*26,tone)
             }
           }
           if(j%4===0||gold||flowers){
             const stalk=Y*(.48+.47*r())
             twig(root,start,topX,stalk,1.45,tone)
             if(gold||flowers){
               for(let q=0;q<(gold?17:8);q++){
                 const off=r()*21-11
                 c.fillStyle=flowers?(q%4?'#ffe7be':'#dab4d3'):(q%4===0?'#dc8e25':'#ffca38')
                 c.beginPath();c.arc(topX+off,stalk-10+abs(off)*.71+r()*8,1+r()*1.81,0,tau);c.fill()
               }
             }else for(let q=0;q<16;q++)leaf(topX+r()*4-2,stalk+q*1.64,(q%2?1:-1)*r()*.79,2.76,6+r()*9,v===4?'#d6b377':'#d5c9a1')
           }
         }
       }
       c.restore()
     }
     c.getImageData(0,0,1,1)
   }
   map.anisotropy=2
   const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.37,side:T.DoubleSide})
   mat.onBeforeCompile=p=>{
      p.fragmentShader=p.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;')
   }
   mat.customProgramCacheKey=()=> 'harbor bough 1'
   k.shared.harborLeaves=mat
 }
}
// A single resumable painter is shared by the harbor and island
// districts, including when the original requesting tile cancels.
const leafJobs=new WeakMap()
function* warmHarborLeaves(k){
 if(k.shared.harborLeaves)return
 if(!leafJobs.has(k))leafJobs.set(k,paintHarborLeaves(k))
 try{
   while(!k.shared.harborLeaves&&!leafJobs.get(k).next().done)yield
 }catch(error){leafJobs.delete(k);throw error}
 leafJobs.delete(k)
}
function prepareHarborLeaves(k){
 if(k.shared.harborLeaves)return
 const draw=warmHarborLeaves(k)
 function leaves(){
   const until=performance.now()+1.32
   do{
     if(draw.next().done)return
   }while(!k.phases||performance.now()<until)
   k.phases(leaves)
 }
 leaves()
}
function harborPlants(k,lod,seed){
 const {T}=k,near=!lod,far=lod===2
 // Synchronous kit callers require a complete material before flush.
 if(!k.shared.harborLeaves){
    const work=warmHarborLeaves(k)
    while(!work.next().done){}
 }
 const pos=[],norm=[],uv=[],tint=[],index=[],color=new T.Color()
 function spray(id,x,y,z,w,h,a,lean,pigment,shade=1){
    const i=pos.length/3
    const left=(id%4)*.25+.001,right=left+.248,bottom=(id<4?.502:.002),top=bottom+.496
    const dx=cos(a)*.5*w,dz=-sin(a)*.5*w,s=sin(a),c=cos(a)
    color.set(pigment)
    for(let j=0;j<4;j++){
      const d=(j%2===0?-1:1),t=(j<2?0:1),q=shade*(t?1.09:.651)
      pos.push(x+dx*d+lean*t*s,y+t*h,z+dz*d+lean*t*c)
      norm.push(.38*s+.41*d*c,.81+.21*t,.38*c-.41*d*s)
      uv.push(d<0?left:right,t?top:bottom)
      tint.push(color.r*q,color.g*q,color.b*q)
    }
    index.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 function flush(){
   if(!index.length)return
   const geo=new T.BufferGeometry()
   for(let [n,a,d] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',tint,3]])geo.setAttribute(n,new T.Float32BufferAttribute(a,d))
   geo.setIndex(index);k.add(geo,k.shared.harborLeaves);geo.dispose()
 }
 // The tapered shafts join inside adjoining limbs and need no end caps.
 const limbs=k.shared.harborLimb||={}
 const vector=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion()
 const center=new T.Vector3(),scale=new T.Vector3(),frame=new T.Matrix4()
 function limb(x,y,z,X,Y,Z,r,m,n=4){
   const g=limbs[n]||=new T.CylinderGeometry(.69,1,1,n,1,true)
   vector.set(X-x,Y-y,Z-z)
   const len=vector.length()
   if(len<.001)return
   center.set((X+x)*.5,(Y+y)*.5,(Z+z)*.5)
   q.setFromUnitVectors(up,vector.normalize())
   scale.set(r,len+.038,r)
   k.add(g,m,frame.compose(center,q,scale))
 }
 const rng=k.rng(seed)
 const pigments=[0xa7bd73,0x96a95c,0xbbcc85,0xadc765,0x8faf71,0xc9c27b,0x9da959]
 function tree(x,z,scale=1){
   const style=~~(rng()*pigments.length),species=style%3
   const angle=rng()*tau,dx=.97*sin(angle),dz=.97*cos(angle)
   const h=(8.75+rng()*3.99)*scale,r=h*(species===1?.421:species===2?.31:.384)
   const a=h*.228,px=x+dx*h*.026,pz=z+dz*h*.034
   const raw=style%2?0x736a55:0x584d43,foot=scale*(.142+.082*rng())
   const rand=k.rng(~~(40000*x+2101*z))
   if(far){
     k.box(x,a*.92,z,foot*1.82,a*1.84,foot*1.82,raw)
     for(let i=0;i<3;i++)spray(species,x,a*1.26,z,2*r,.702*h,angle+i*tau/3,.22*r,pigments[style],1.04)
     return
   }
   limb(x,-.092,z,px,a,pz,foot,raw,near?7:4)
   limb(px,a-.055,pz,px+dx*.35,h*.69,pz+dz*.35,foot*.704,raw,near?5:3)
   if(near){
     for(let i=0;i<3;i++){
       const phi=angle+i*2.094
       limb(x+foot*2.15*sin(phi),.06,z+foot*2.15*cos(phi),x+.07*dx,.63,z+.07*dz,foot*.55,raw,4)
     }
   }
   const count=near?(k.eco?7:9):5
   for(let i=0;i<count;i++){
     const u=i/(count-1),t=angle+i*2.399+rand()*.61
     const reach=(.306+.319*rand())*r*(1-.64*u*u),l=(.339+.254*u+rand()*.124)*h
     const X=px+sin(t)*reach,Z=pz+cos(t)*reach
     const y=a+h*(u*.221+.016)
     const v=(.311+u*.088+rand()*.054)*h,spread=(1-.275*u)*r*(near?1.08:1.61)
     if(near||i%2===0){
       const ax=px+dx*u*.22,az=pz+dz*u*.22
       const mx=mix(ax,X,.491)+.23*cos(t),mz=mix(az,Z,.54)-.23*sin(t)
       const my=mix(y,l,.42+sin(t)*.217)
       if(near&&i%2===0){
          limb(ax,y,az,mx,my,mz,foot*(.634-u*.32),raw,4)
          limb(mx,my-.022,mz,X,l,Z,foot*.395,raw,3)
       }else limb(ax,y,az,X,l,Z,foot*(.532-u*.293),raw,3)
     }
     spray((species===2&&i%3?0:species),X,l-.191,Z,spread,v,t,r*(.42-u*.23+rand()*.18),pigments[style],.73+.34*u)
     if(near){
       const tx=X+cos(t)*spread*.226,tz=Z-sin(t)*spread*.226
       limb(X,l-.096,Z,tx,l+v*.356,tz,foot*.281,0x675944,3)
       spray(i%4===0?2:species,tx,l+v*.191,tz,spread*.889,v*.636,t+1.63,-r*.299,pigments[style],.87+.186*u)
       if(i<6){
         spray(species,X,l-.198,Z,spread*.783,v*.68,t-.84,-r*.341,pigments[style],.81)
         spray(2,X,l-.067,Z,spread*.683,v*.293,t+.083,r*.48,pigments[style],.93)
       }
     }
   }
 }
 return {tree,spray,flush}
}
window.HarborPlants=harborPlants
harborPlants.warm=warmHarborLeaves
harborPlants.prepare=prepareHarborLeaves
function planting(k,lod,ellis=false){
 const near=!lod,far=lod===2,rng=k.rng(327)
 const {tree,spray,flush}=harborPlants(k,lod,ellis?4528:1789)
 function verge(x,z,width,depth,t,y=.055){
   if(far)return
   const count=Math.ceil(Math.hypot(width,depth)/(near?.68:1.29)),r=k.rng(Math.floor(x*2015+z*493))
   for(let j=0;j<count;j++){
     const u=j/count
     const h=.61+r()*.61
     for(let i=0;i<(near?3:1);i++)spray(i===1?2:3,x+width*u+r()*.57,y,z+depth*u+r()*.59,h*(1.27+r()*.45),h,t+i*1.57,.29,[0x9db05c,0x91b56b,0xc6ca73][j%3])
   }
 }
 function pit(x,z){
   if(!near)return
   k.box(x,.094,z,1.88,.041,1.88,0x48362a)
   for(let t of [-1,1]){
     k.box(x+.95*t,.112,z,.085,.051,2.01,0x7b7366)
     k.box(x,.112,z+.95*t,1.87,.051,.085,0x7b7366)
   }
 }
 if(ellis){
    const schedule=(!far&&k.phases)||((...steps)=>steps.forEach(fn=>fn()))
    for(let side of [-1,1])schedule(function museumGarden(){
       for(let j=0;j<7;j++)for(let z of [33.2,55])tree(1.76+side*(21.1+j*8.34),z,1.24)
       if(!window.EllisWaterfront)for(let j=0;j<5;j++)tree(76,side*(4.2+7.45*j),.94)
       verge(1.76+side*21.84,51.4,side*35.2,0,0)
       verge(1.76+side*25.1,36,side*32.8,0,0)
    })
    schedule(function serviceGreen(){
       for(let i=0;i<8;i++)tree(-73-i*7.63,41.12+5.26*sin(i*2),1.19)
       if(!window.EllisWaterfront)for(let j=0;j<12;j++)tree(46+cos(j*.524)*28.2,-82+sin(j*.524)*28.2,1.22)
    },flush)
    return
 }
 const stage=(!far&&k.phases)||((...steps)=>steps.forEach(fn=>fn()))
 const native=near&&k.world?.motion?.t?.planted
 for(let a of [-1,1])stage(function mallGarden(){
    const plants=[]
    for(let j=0;j<=9;j++){
      const z=-137+j*8.2
      for(let row of [0,1]){
         const x=a*(row?19.7:11.4),v=z+.211*row
         if(native){
           const n=1.91*(j+5*row+a*.52),h=10.37+row*.884+1.65*sin(n)
           plants.push([x,.091,v,h,3.581+.361*cos(n)+.422*row,.324+.048*cos(n),[1,2,3,6][(j+row)%4],n*1.492])
         }else tree(x,v,row?1:.94)
         pit(x,v)
         if(near)for(let q=0;q<(k.eco?3:8);q++){
            const t=q*tau/8+j*1.236
            spray(3,x+sin(t)*.643,.112,v+cos(t)*.625,.602,.235+.149*cos(t),t,.072,0x9aab73)
         }
      }
    }
    if(native)native(plants,{name:'Liberty Island • Mall'})
    for(let i=0;i<8;i++)tree(-38-i*9,-177+a*10,.987)
    verge(23.94*a,-136,0,69,pi/2)
    verge(-105,-177+a*12,56,0,0)
 })
 stage(function harborGarden(){
    for(let i=0;i<34;i++){
       const x=28+(i%4)*10.3,z=-69-Math.floor(i/4)*10.36
       if(x>=43+(z+155)*.39)continue
       const X=x+rng()*5,Z=z+rng()*5
       if(Z> -67&&X<42||CityGeo.contains(crossMall,X,Z))continue
       tree(X,Z,1.121)
    }
    if(!far){
       verge(31.64,-66.082,10.004,-.93,-.222)
       verge(44.494,-64.193,9.828,1.981,.557)
       verge(63.602,-58.866,8.841,9.21,.82)
       for(let i=0;i<5;i++)tree(31.22+i*5.622,-155+3.092*sin(i),1.047)
    }
 },function westLawn(){
    for(let i=0;i<36;i++){
       let x=-31-(i%6)*9,z=-67-Math.floor(i/6)*9
       const X=x+rng()*4,Z=z+rng()*5
       if(X< -44&&Z< -119||X< -76&&Z< -98)continue
       if(x>-73||z>-97)tree(X,Z,1.037)
    }
    for(let i=0;i<6;i++)tree(-111+i*4,-216-i*7.9,.82)
 },function greenRoof(){
    if(far)return
    for(let j=0;j<147;j++){
       const z=-231-rng()*11,x=-45+rng()*37
       spray(j%5===0?5:j%3===0?6:4,x,7.588,z,2+rng(),.41+rng()*.58,j*2.4,.27,0xd7d885)
    }
 },flush)
}

// Site materials are authored in metres and shared across both stops.
// Circular paving uses planar UVs too, to keep the bond at the right scale.
function* drawHarborSurface(k,kind,repeat){
    const T=k.T,r=k.shared.harborRandom||=k.rng(18861992)
    const n=288
    let ctx
    const map=k.tex(n,n,c=>{ctx=c}),img=ctx.createImageData(n,n)
    // The three surfaces use the same weather field. Reusing the
    // trigonometric terms leaves each finish its own fine grain.
    // All waves are separable sums. Expand sin(a+b) so trigonometry
    // runs once per column and row rather than ten times per pixel.
    const waves=k.shared.harborWeather||=Array.from({length:n},(_,j)=>{
      const a=j*tau/n,b=5*a+cos(6*a),c=2*sin(3*a),d=8*a+cos(6*a),e=2*a+cos(3*a)
      return {bS:sin(b),bC:cos(b),cS:sin(c),cC:cos(c),dS:sin(d),dC:cos(d),eS:sin(e),eC:cos(e),
        s:sin(a),h:cos(a),c2:cos(2*a),s2:sin(2*a),s3:sin(3*a),c3:cos(3*a),c4:cos(4*a),s4:sin(4*a),s12:sin(12*a),c12:cos(12*a)}
    })
    for(let j=0,t=0;j<n;j++){
     if(j>0&&!(j%12))yield
     for(let i=0;i<n;i++){
       const grain=r()*41-20,x=waves[i],y=waves[j]
       const d=x.bS*y.c3+x.bC*y.s3+x.cC*y.c4+x.cS*y.s4+x.s12*y.dC+x.c12*y.dS
       const m=x.s*y.eC+x.h*y.eS+x.c2*y.c3+x.s2*y.s3
       let R,G,B
       if(!kind){
          R=103+grain+d*6.2+4.2*m
          G=123+grain+d*5.2+2.89*m
          B=67+grain*.71+d*4.6+3.61*m
       }else{
          const paving=kind===1,row=Math.floor(j/64),u=i+48*row
          const edge=min(u%96,j%64)
          const chip=paving?(edge<1?-38:edge<2?11:0)+7*cos(4*row-Math.floor(u/96)):0
          const V=(paving?176:133)+grain*.48+4*d+5*m+(paving?chip:(i%64===0||j%64===0?-25:0))
          R=V+6;G=V+1;B=V-9
       }
       img.data[t++]=R;img.data[t++]=G;img.data[t++]=B;img.data[t++]=255
     }
    }
    ctx.putImageData(img,0,0)
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(repeat)
    const mat=new T.MeshLambertMaterial({map})
    if(!kind){
      mat.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec2 u=vMapUv;
        vec3 a=texture2D(map,u).rgb;
        vec3 b=texture2D(map,mat2(.33,.247,-.247,.33)*u+.26*a.gr).rgb;
        vec3 d=texture2D(map,mat2(.047,-.059,.059,.047)*u+.405*b.rg).rgb;
        diffuseColor.rgb*=mix(mix(a,b,.56),d,.278);
        `)
      }
      mat.customProgramCacheKey=()=> 'landsward mottling'
    }
    return mat
}
// These islands can request, cancel and resume the very same atlases.
// A single advancing painter per kit keeps the random grain in scanline
// order. Publish complete maps only. Direct calls still finish in place.
function harborGround(k,only){
 if(k.shared.harborSurfaces)return k.shared.harborSurfaces
 const a=k.shared.harborFinishes||={}
 const keys=['lawn','slab','roof'],repeat=[.104,.291,.093]
 const last=only??2
 function harborGrain(){
    if(k.shared.harborSurfaces)return
    const until=performance.now()+1.08
    for(let i=0;i<=last;i++){
       if(a[keys[i]])continue
       const paint=k.shared.harborPaint||=drawHarborSurface(k,i,repeat[i])
       while(true){
          const step=paint.next()
          if(step.done){
             a[keys[i]]=step.value
             k.shared.harborPaint=null
             break
          }
          if(only!=null&&k.phases&&performance.now()>=until){
             k.phases(harborGrain)
             return
          }
       }
    }
    if(a.lawn&&a.slab&&a.roof){
       a.brick||=masonry(k,2)
       k.shared.harborWeather=null
       k.shared.harborSurfaces=a
    }
 }
 harborGrain()
 return a
}
function siteObjects(k,lod){
 const {rod,box,T}=k,near=!lod,iron=0x343e3e,zinc=0x6f7a79,oak=0x8d5e3d
 function bench(x,z,a){
   if(!near)return
   k.group(x,.073,z,a,()=>{
     for(let q of [-1,1]){
        box(q*.74,.198,0,.078,.471,.47,iron)
        box(q*.74,.558,-.221,.06,.628,.046,iron,0,-.126)
        box(q*.74,.601,.02,.053,.066,.476,iron)
     }
     for(let i=0;i<4;i++)box(0,.442,.173-.112*i,1.915,.038,.099,oak)
     for(let i=0;i<3;i++)box(0,.537+.11*i,-.19-.017*i,1.895,.094,.043,oak,0,-.125)
   })
 }
 function light(x,z){
   rod(x,.03,z,x,3.785,z,.076,iron,6)
   k.night?.light(x,4.055,z,0xffd79b,.856,'globe')
   if(!near)return
   rod(x,.03,z,x,.73,z,.145,iron,6)
   rod(x,3.68,z,x,3.82,z,.216,iron,8)
   const diffuser=k.shared.islandGlobe||=new T.MeshStandardMaterial({color:0xe3dfc9})
   k.night?.tint(diffuser,'lantern',1.17)
   k.sphere(x,4.055,z,.246,.305,.246,diffuser)
   rod(x,4.292,z,x,4.372,z,.178,iron,7)
 }
 function trash(x,z){
    if(!near)return
    rod(x,.072,z,x,.992,z,.278,0x273733,10)
    for(let h of [.15,.84,.995])rod(x,h,z,x,h+.039,z,.292,iron,10)
    for(let i=0;i<12;i++)box(x+.272*sin(i*pi/6),.53,z+.272*cos(i*pi/6),.034,.69,.036,zinc)
 }
 function sign(x,y,z,a,d,s1,s2=''){
   if(!near)return
   const map=k.tex(512,96,c=>{
     c.fillStyle='#24322e';c.fillRect(0,0,512,96)
     c.fillStyle='#f9f4dc';c.textAlign='center'
     c.font='bold 35px Arial';c.fillText(s1,256,s2?43:61,483)
     if(s2){c.font='24px Arial';c.fillStyle='#cfccb6';c.fillText(s2,256,78,478)}
   })
   const mat=new T.MeshLambertMaterial({map})
   k.group(x,y,z,a,()=>{
     box(0,0,0,d+.041,d*.195,.124,iron)
     k.plane(0,0,.068,d,d*.1875,mat)
   })
 }
 function roof(x,z,y,w,d){
   if(lod===2)return
   for(let s of [-1,1]){
     box(x,y+.125,z+s*(d/2-.132),w,.314,.203,zinc)
     box(x+s*(w/2-.136),y+.125,z,.205,.314,d,zinc)
   }
   if(w<11||d<8)return
   const n=min(5,Math.floor(w/8))
   for(let j=0;j<n;j++){
     const u=x+(j-(n-1)/2)*3.793
     box(u,y+.622,z,3.521,1.195,2.891,0x9a9991)
     if(!near)continue
     box(u,y+1.202,z,3.675,.096,2.953,0xb5b7ae)
     for(let a of [-.84,.84]){
       rod(u+a,y+1.224,z,u+a,y+1.302,z,.655,iron,9)
       for(let i=-2;i<=2;i++)box(u+a,y+1.317,z+i*.211,1.04,.028,.043,zinc)
     }
     for(let i=0;i<5;i++)box(u,y+.203+i*.19,z+1.479,3.25,.079,.047,0x474d4c)
   }
   if(near)for(let a of [-.36,.36]){
     box(x+a*w,y+.311,z+2,.853,.586,1.387,0x6d7877)
     box(x+.5*a*w,y+.176,z+1.82,w*.36,.163,.349,zinc)
   }
 }
 return {light,bench,trash,sign,roof}
}
// Three passenger decks and a raised wheelhouse. These moored boats sit
// inside the slips, separate from the through traffic in CityFerries.
function excursion(k,lod,x,z,yaw){
 const {box,rod}=k,white=0xe8e5d9,glass=0x253a40,hull=0x233441,red=0xa53d32
 const half=[[-17,3.64],[-14,5.45],[9,5.49],[13,4.85],[16,3.12],[18.65,.11]]
 const outline=half.map(([a,w])=>[w,a]).concat(half.slice().reverse().map(([a,w])=>[-w,a]))
 k.group(x,0,z,yaw,()=>{
   flat(k,outline,1.18,white)
   perimeter(outline,(u,v,d,a)=>{
     box(u,.175,v,d+.119,2.043,.227,hull,a)
     box(u,1.086,v,d+.121,.166,.244,white,a)
     if(lod!==2){
       box(u,.26,v,d+.145,.207,.432,0x171c1f,a)
       box(u,.68,v,d+.127,.083,.246,red,a)
       box(u,2.179,v,d+.04,.063,.071,white,a)
       if(!lod)for(let i=.5;i<d;i+=1.77)box(u+(i-d*.5)*cos(a),1.695,v-(i-d*.5)*sin(a),.044,1.03,.049,white)
     }
   })
   for(let j=0;j<2;j++){
     const y=1.174+j*2.683
     box(0,y+1.333,-1,9,2.61,24,white)
     box(0,y+2.679,-1.42,10.61,.203,28.9,white)
     for(let s of [-1,1]){
       box(s*4.537,y+1.574,-1,.097,1.218,23.46,glass)
       box(s*5.22,y+1.051,-1.165,.057,.057,28,white)
       box(0,y+1.574,-1+s*12.038,8.792,1.219,.082,glass)
       if(lod===2)continue
       for(let i=-6;i<=6;i++){
         box(s*4.607,y+1.589,-1+i*1.912,.089,1.296,.192,white)
         if(!lod)box(s*5.214,y+1.334,-1+i*2.23,.097,2.656,.071,white)
       }
       for(let i=-2;i<=2;i++)box(i*1.601,y+1.55,-1+s*12.11,.147,1.369,.109,white)
     }
   }
   box(0,7.454,7.93,5.951,2.121,6.224,white)
   box(0,7.861,7.93,6.029,1.067,6.325,glass)
   box(0,8.637,7.93,6.61,.324,7.181,white)
   if(lod===2)return
   for(let s of [-1,1]){
      box(s*5.09,7.551,-1.2,.086,.094,28.19,hull)
      box(s*5.09,6.904,-1.2,.058,.651,28.19,white)
      for(let j=0;j<15;j++)box(s*5.09,7.23,-15+j*1.956,.066,.669,.071,hull)
      box(s*1.73,7.68,-6.47,1.79,2.83,2.19,white)
      box(s*1.73,9.16,-6.47,1.81,.72,2.21,hull)
      box(s*1.73,8.615,-6.47,1.81,.371,2.21,red)
      if(!lod)for(let j=0;j<8;j++)box(s*5.779,.558,-13+j*2.996,.59,.839,.691,0x232329)
   }
   for(let i=-2;i<=2;i++)box(i*1.303,7.872,11.123,.107,1.171,.109,white)
   rod(0,8.79,6.5,0,12.88,6.5,.088,white,5)
   box(0,11.28,6.5,2.71,.099,.117,white)
   box(0,11.783,6.5,1.22,.339,.792,white)
   if(!lod)for(let j=-4;j<=4;j++)box(0,6.941,-4.13+j*1.84,5.29,.627,.533,0xc8c5ba)
 })
}

function pierArrival(k,lod){
 const {box:B,rod:R,group:G}=k
 const near=!lod,site=siteObjects(k,lod),fabric=harborGround(k)
 let brick=0x94553c
 if(near){
   brick=k.shared.arrivalBrick||=fabric.brick.clone()
   brick.color.setRGB(.841,.752,.601)
 }
 const ash=near?masonry(k,0):0x7e766b,cap=near?masonry(k,1):0xc2b29b
 const iron=0x242d29,gold=0x9c7c42,patina=0x40594e
 const gate=(s,w,z,q=3.004)=>{
   const x=gatewayX,y=q+.116,v=gatewayZ+s*z
   B(x,.351,v,w+.161,.548,w+.161,ash)
   B(x,1.719,v,w,2.622,w,brick)
   B(x,y-.252,v,w+.109,.117,w+.114,ash)
   B(x,y-.084,v,w+.162,.236,w+.159,cap)
   if(!near)return
   B(x,y+.057,v,w+.264,.053,w+.263,ash)
   B(x,y+.119,v,w+.187,.084,w+.195,cap)
   R(x,y+.131,v,x,y+.322,v,.211,0xcbc2b4,12)
   k.sphere(x,y+.528,v,.362,.364,.362,cap)
 }
 const rim=plazaWalls.slice(0,15).map(([p])=>p)
 const shape=rim.slice().reverse().concat(rim.map(([x,z])=>[x,gatewayZ*2-z]))
 shape.push([-116.274,gatewayZ-13.72],[-116.276,gatewayZ+13.724])
 flat(k,shape,.111,fabric.brick)
 for(let [a,b] of plazaWalls){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,t=Math.atan2(a[1]-b[1],b[0]-a[0]),d=Math.hypot(a[0]-b[0],a[1]-b[1])
    B(x,1.703,z,d+.022,2.496,.444,brick,t)
    B(x,.281,z,d+.028,.47,.61,ash,t)
    B(x,2.943,z,d+.032,.147,.62,cap,t)
    if(near){
       B(x,.565,z,d+.028,.096,.551,cap,t)
       B(x,2.85,z,d+.026,.048,.492,ash,t)
       B(x,3.033,z,d+.038,.059,.662,ash,t)
    }
 }
 for(let s of [-1,1]){
   gate(s,.876,4.419)
   gate(s,.808,2.091)
   if(!near)continue
   G(gatewayX,0,gatewayZ+3.248*s,0,()=>{
      for(let y of [.254,.352,2.292,2.47])B(0,y,0,.123,.071,1.617,patina)
      for(let j=-6;j<=6;j++){
         const z=j*.115
         B(0,1.367,z,.053,2.254,.044,iron)
         if(j%2===0){
            R(0,2.425,z,0,2.66,z,.033,patina,5)
            k.sphere(0,2.641,z,.042,.065,.042,gold)
         }
      }
      for(let v of [-.419,.419]){
         R(0,.357,v,0,2.594,v,.046,patina,8)
         for(let y of [.429,2.109])R(0,y,v,0,y+.113,v,.058,gold,7)
      }
   })
   // The gate leaves fold back along the pedestrian opening.
   G(gatewayX+.799,0,gatewayZ+1.708*s,0,()=>{
      for(let y of [.179,.361,2.251,2.405])B(0,y,0,1.971,.066,.089,iron)
      for(let j=-6;j<=6;j++){
         B(j*.156,1.423,0,.037,2.416,.039,patina)
         if(j%2===0)k.sphere(j*.156,2.623,0,.048,.078,.048,gold)
      }
   })
   B(-112.331,1.598,gatewayZ+s*13.813,.748,2.931,.744,brick)
   B(-112.331,3.132,gatewayZ+s*13.813,.917,.157,.916,cap)
   k.sphere(-112.331,3.496,gatewayZ+s*13.813,.337,.345,.337,cap)
 }
 if(!near)return
 for(let side of [-1,1]){
    const z=gatewayZ+side*5.665
    B(-102.334,1.927,z,.361,.715,.952,iron,.105*side)
    B(-102.42,1.936,z,.184,.844,1.097,patina,.105*side)
    site.sign(-102.576,1.944,z,-pi*.5+.105*side,1.137,'LIBERTY  ISLAND','New York Harbor')
    for(let j=0;j<14;j++){
       const u=-99.081+j*4.947
       B(u,.099,gatewayZ+side*4.49,4.929,.042,.343,ash)
       if(j%2===0)B(u,.097,gatewayZ+side*2.179,.294,.038,4.271,ash)
    }
    // Surviving portions of the brick seat walls alongside the approach.
    for(let x of [-89.82,-71.94,-54.348,-36.774]){
       B(x,.242,gatewayZ+side*7.112,5.962,.429,.68,brick)
       B(x,.511,gatewayZ+side*7.112,6.094,.157,.757,cap)
    }
 }
}
function flagPlaza(k,lod){
 const {box:B,rod:R,group:G}=k,near=!lod,iron=0x252b2b,dark=0x2b3331,green=0x53625e,gilt=0xb99861
 let stone=near?masonry(k,0):0x7e766b,rim=0x313336
 if(near){
    rim=k.shared.plazaSeat||=stone.clone()
    rim.color.setRGB(.151,.184,.211);rim.roughness=.304;rim.metalness=.131
 }
 for(let [a,b] of graniteSeats){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,t=Math.atan2(a[1]-b[1],b[0]-a[0]),d=Math.hypot(a[0]-b[0],b[1]-a[1])
    B(x,.295,z,d-.012,.406,.638,rim,t)
    B(x,.516,z,d-.022,.117,.73,rim,t)
    if(near)B(x,.157,z,d-.024,.067,.666,iron,t)
 }
 G(flagX,0,flagZ,0,()=>{
    function drum(a,b,r,c=stone,n=36){R(0,a,0,0,b,0,r,c,n)}
    drum(.071,.249,1.597);drum(.239,.433,1.422);drum(.428,.719,1.221)
    drum(.709,.812,1.244);drum(.792,.952,.941,iron);drum(.941,1.09,.767,dark)
    drum(1.083,1.923,.548,iron)
    drum(1.894,2.121,.46,iron)
    drum(2.08,2.341,.35,iron)
    drum(2.29,24.515,.165,iron,10)
    if(!near)return
    for(let [h,r] of [[.158,1.606],[.33,1.438],[.72,1.25],[.91,.97],[1.089,.787],[1.712,.59],[1.91,.576],[2.03,.507],[2.129,.421],[2.307,.394]]){
       drum(h,h+.042,r,h>1?green:0x776b5c,29)
    }
    for(let j=0;j<24;j++)G(0,0,0,tau*j/24,()=>{
       B(0,1.393,.544,.07,.486,.065,dark)
       if(j%3===0){
          B(0,1.226,.666,.095,.278,.179,iron,0,-.516)
          R(0,1.298,.64,0,1.298,.693,.047,gilt,6)
       }
       if(j%2===0)B(0,.58,1.211,.019,.265,.032,0x47423e)
    })
    for(let s of [-1,1]){
       R(.31,2.29,s*.111,.213,24.47,s*.097,.015,0xc6bdaa,4)
       B(.339,2.088,s*.149,.229,.061,.052,dark)
    }
    drum(22.949,23.08,.196,green,12);drum(24.433,24.519,.198,gilt,12)
 })
 if(!near)return
 const site=siteObjects(k,lod)
 for(let [x,z,a,s,t] of [[-16.465,-183.812,-pi*.5,'Statue of Liberty  →','←  Museum'],[-16.465,-170.599,-pi*.5,'Pedestal  ·  Crown  →','Liberty Island'],[11.453,-149.29,0,'←  Ferry departures','Statue of Liberty Museum  ↑']]){
    G(x,0,z,a,()=>{
      for(let d of [-1,1])B(d*.829,1.092,0,.065,2.13,.067,iron)
      site.sign(0,1.943,.044,0,2.19,s,t)
    })
 }
}
function visitorLockers(k,lod){
 const near=!lod,{box:B,group:G,T}=k,site=siteObjects(k,lod)
 const steel=0x5b6365,cream=0xc4c5ba,clay=0x8c6154,black=0x252929,trim=0x9ca9ad
 const pad=harborGround(k)
 const x1=1.151,top=2.718
 G(pullout.x,0,pullout.z,pullout.a,()=>{
   B(.015,.063,.086,11.37,.112,10.85,pad.brick)
   for(let s of [-1,1]){
      B(s*5.694,.085,.117,.149,.129,10.88,pad.slab)
      B(s*5.737,.123,-5.264,.219,.189,.321,clay)
   }
   B(0,.083,-5.363,11.417,.112,.15,pad.slab)
   const r=k.rng(1891)
   const canopy=k.shared.libertyCanopy||=new T.MeshStandardMaterial({color:0x79909b,metalness:.316,roughness:.26,emissive:0x1d2527})
   for(let [i,[u,d,w]] of lockerRows.entries()){
     const wide=i>0,z=pullout.end-d/2
     G(u,0,z,0,()=>{
       B(0,1.127,0,w-.029,1.91,d-.044,0x464848)
       B(0,.215,0,w+.021,.186,d+.041,steel)
       B(0,2.062,0,w+.043,.089,d+.042,cream)
       B(0,2.736,0,2.302,.077,d+.39,canopy,0,0,-.074)
       for(let s of [-1,1]){
          B(s*(w*.5+.002),1.155,0,.028,1.794,d-.053,cream)
          B(0,1.172,s*d/2,w,1.807,.051,cream)
          B(.041,2.256,s*(d/2-.147),.148,1.134,.154,steel)
          B(0,top,s*(d/2+.176),2.376,.154,.076,steel,0,0,-.074)
          B(s*x1,2.732-.083*s,0,.081,.14,d+.398,steel)
       }
       if(!near)return
       for(let j=0;j<=5;j++)B(0,2.686,(d-.32)*(j/5-.5),2.3,.114,.082,steel,0,0,-.074)
       const n=Math.round((d-.171)/.539),width=(d-.131)/n
       for(let s of wide?[-1,1]:[1]){
          const x=.5*w*s
          for(let j=0;j<n;j++)for(let row=0;row<3;row++){
             const v=(j-(n-1)/2)*width,y=.576+row*.586
             const tint=[0xc3c4bc,0xbfc1b7,0xbdc1bc,0xc6c4bc][Math.floor(r()*4)]
             B(x+s*.017,y,v,.07,.566,width-.022,tint)
             B(x+s*.061,y+.024,v+.137*s,.045,.137,.082,black)
             if(!k.eco){
                B(x+s*.092,y+.041,v+.137*s,.016,.053,.061,steel)
                for(let dy of [.143,.163])B(x+s*.055,y+dy,v-.012*s,.009,.012,.218,0x676c6d)
             }
          }
       }
       if(!wide)return
       B(0,1.012,d/2+.117,.495,1.776,.167,trim)
       B(0,1.377,d/2+.211,.366,.729,.041,black)
       B(0,1.445,d/2+.241,.314,.271,.028,0x526c72)
       for(let j=0;j<3;j++)for(let c=-1;c<2;c++)B(c*.063,1.116+.049*j,d/2+.24,.044,.022,.024,0x989d95)
     })
   }
   B(-.105,2.302,pullout.end-.092,.161,.198,.265,steel)
   site.sign(-.106,2.313,pullout.end+.058,0,2.049,'Lockers','Liberty Island')
 })
}
function visitorBuildings(k,lod){
 const T=k.T,near=!lod,far=lod===2,glass=0x344653,roof=0xc8c4ba,metal=0x667474
 const site=siteObjects(k,lod)
 // A muted glass gradient under a frit pattern hints at the daylight
 // inside the entry. Bronze mullions stand clear of the glazing plane.
 let facade=glass
 if(near){
   const map=k.tex(384,256,c=>{
     const g=c.createLinearGradient(0,0,0,256)
     for(let [u,color] of [[0,'#71909c'],[.34,'#526a73'],[.61,'#4a5859'],[.8,'#263335'],[1,'#474f4a']])g.addColorStop(u,color)
     c.fillStyle=g;c.fillRect(0,0,384,256)
     for(let i=0;i<6;i++){
        c.fillStyle=i%3===0?'#1a212530':'#aacbc814';c.fillRect(i*64,0,64,256)
        c.fillStyle='#101e2369';c.fillRect(i*64+4,4,3,248)
        c.fillStyle='#ffda9445';c.fillRect(i*64+20,172,35,2)
        c.fillStyle='#d9e4e336'
        for(let x=0;x<9;x++)for(let y=0;y<28;y++)c.fillRect(i*64+5+7*x,3+9*y,1.8,1.9)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/9.72,1/7.57)
   facade=new T.MeshStandardMaterial({map,metalness:.26,roughness:.271,side:T.DoubleSide})
 }
 flat(k,museum,7.55,far?roof:harborGround(k).slab)
 flat(k,[[-28.7,-254.1],[-18.5,-244.1],[-4,-243.7],[1.3,-234],[-8.2,-225.5],[-42.4,-227.4],[-52.9,-246.7]],7.61,0x6c8641)
 perimeter(museum,(x,z,d,a,j)=>{
   k.plane(x,3.767,z,d,7.57,[3,4,5,6,7].includes(j)?facade:0x8d887d,a+pi)
   if(near){
     k.box(x,7.59,z,d,.26,.32,metal,a)
     if(j<3||j>7)k.group(x,0,z,a,()=>{for(let u=.51;u<d;u+=.63)k.box(u-d/2,3.731,0,.319,7.551,.22+.144*sin(u*71),u%1<.5?0x857e73:0x958f84)})
     if(j>=3&&j<=7)k.group(x,0,z,a,()=>{
       for(let q=0;q<d;q+=1.62)k.box(q-d/2,3.72,0,.067,7.4,.16,metal)
       k.box(0,3.71,0,d,.087,.163,metal)
       k.box(0,.199,0,d,.392,.182,metal)
     })
   }
 })
 const q=lookout,L=q.start-q.top,D=L/q.steps
 k.box(q.x,q.y-.198,(q.top+q.end)/2,2*q.w+.43,.396,q.top-q.end+.182,roof)
 k.box(q.x,3.79,q.top-.45,2*q.w+.16,7.544,1.914,metal)
 if(near){
    const riser=(q.y-.089)/q.steps
    for(let j=0;j<q.steps;j++){
      const z=q.start-(j+.5)*D,y=tread(z)
      k.box(q.x,y*.5-.018,z,2*q.w+.386,y+.036,D+.006,harborGround(k).slab)
      k.box(q.x,y-.051,z+D*.502,2*q.w+.406,.052,.022,0x79776d)
    }
    site.sign(-33.72,3.419,-213.394,.149,6.53,'Statue of Liberty Museum','ENTRANCE')
    k.box(-33.722,4.103,-214.264,10.641,.23,2.98,metal,.15)
    for(let j of [-1,1])k.box(-33.722+j*4.705,2.07,-214.526-j*.696,.145,4.141,.153,metal)
    for(let j=0;j<7;j++)k.box(-33.72+(j-3)*.733,1.614,-215.884-(j-3)*.105,.085,3.177,.14,0xbebeb4)
 }
 const slope=Math.atan2(q.y-.089,L)
 if(!near)k.box(q.x,3.735,(q.top+q.start)/2,2*q.w+.357,.421,Math.hypot(L,q.y-.09),roof,0,slope)
 if(!far){
    for(let s of [-1,1]){
       const x=q.x+s*q.w
       k.rod(x,1.048,q.start,x,q.y+1.043,q.top,.049,metal,6)
       k.rod(x,q.y+1.043,q.top,x,q.y+1.043,q.end,.049,metal,6)
       k.box(x,3.723,(q.top+q.start)/2,.225,.539,Math.hypot(L,q.y-.09),roof,0,slope)
       for(let j=0;j<=13;j++){
          const z=q.start-j*L/13,y=1.048+j*(q.y-.005)/13
          k.box(x,y-.557,z,.067,1.122,.081,metal)
       }
       for(let j=0;j<=5;j++)k.box(x,q.y+.517,q.top+j*(q.end-q.top)/5,.058,1.049,.086,metal)
       if(near)for(let j=1;j<=3;j++){
         k.rod(x,1.048-j*.214,q.start,x,q.y+1.043-j*.214,q.top,.014,metal,3)
         k.rod(x,q.y+1.043-j*.214,q.top,x,q.y+1.043-j*.214,q.end,.014,metal,3)
       }
    }
    for(let j=-5;j<=5;j++)k.box(q.x+q.w*j/5,q.y+.517,q.end,.065,1.044,.084,metal)
    for(let j=0;j<4;j++)k.box(q.x,q.y+1.042-.217*j,q.end,2*q.w+.129,j?.02:.084,.074,metal)
 }
 for(let [x,z,w,d,h] of [[-92.5,-208.6,28.1,16.2,3.46],[-86,-250.8,7.4,19.6,6.39],[-61.7,-205.7,17.65,16.3,5.8],[-62.6,-139.6,32.9,35.4,4.6],[-94.75,-228.1,27.35,7.41,7.84],[-93.25,-110.72,27.8,24.2,5.82]]){
   k.box(x,h*.5,z,w,h,d,near?glass:0xa39b8d)
   if(far)continue
   k.box(x,h+.13,z,w+.77,.29,d+.77,harborGround(k).roof)
   site.roof(x,z,h+.275,w+.77,d+.77)
   if(near){
      k.box(x,h-.21,z-d/2,w+.5,.281,.669,metal)
      for(let u=-w/2;u<w/2;u+=3.2)k.box(x+u,h*.5,z+d/2,.17,h,.18,roof)
      k.box(x,h*.27,z+d/2,w,h*.53,.17,0xb5a486)
   }
 }
 // Passenger pier. Keep the open-sided gangway walkable.
 k.box(-137.5,5.67,-177.65,37.2,.31,13.46,0x88aba3)
 excursion(k,lod,-192.16,-188.44,-.018)
 if(near)for(let z of [-183.35,-171.76])for(let x=-155;x<=-119;x+=5.01)k.box(x,2.82,z,.26,5.68,.26,0xb8c3c1)
}
// East Pier. Timber shuttle landing, separate from the ferry berth on
// the northwest shore. Survey outline is already part of shore[].
function eastPier(k,lod){
 const B=k.box,R=k.rod,near=lod===0,dark=0x3a3730,post=0x544734,weather=0x796c56,cap=0xb3a78c
 const sections=near?17:11
 // Board grain and alternating individual planks share a small repeat.
 let surface=0x928071
 if(near){
    const T=k.T
    if(!k.shared.eastPierPlanks){
      const tex=k.tex(128,128,c=>{
        const rand=k.rng(963)
        for(let i=0;i<16;i++){
           const x=8*i,n=117+rand()*24
           c.fillStyle='rgb('+n+','+(n-11)+','+(n-25)+')';c.fillRect(x,0,8,128)
           for(let j=0;j<22;j++){
              c.fillStyle=j%3?'#3923121c':'#ffeacf29'
              c.fillRect(x+rand()*6,rand()*128,.4+rand()*.5,9+rand()*42)
           }
           c.fillStyle='#564d43';c.fillRect(x,0,1,128)
           c.fillStyle='#c5bbac';c.fillRect(x+1,0,.8,128)
           for(let y of [3,5,62,64,123,125]){c.fillStyle='#4c4236';c.fillRect(x+3,y,1.2,1.2)}
        }
      })
      tex.anisotropy=4;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.38,.302)
      k.shared.eastPierPlanks=new T.MeshStandardMaterial({map:tex,roughness:.901})
    }
    surface=k.shared.eastPierPlanks
 }
 // Planks land at the public promenade without a blocking step.
 k.group(99.28,0,11.056,-.031,()=>{
    const L=77.34
    B(38.662,.014,0,L,.242,6.661,surface)
    for(let s of [-1,1]){
       B(38.621,.029,3.317*s,L,.289,.196,weather)
       B(38.651,1.184,3.208*s,L,.154,.193,cap)
       B(38.635,.719,3.229*s,L,.118,.128,weather)
       if(near)B(38.624,.423,s*3.219,L,.107,.143,weather)
       for(let j=0;j<=sections;j++){
          const x=.339+76.78*j/sections,z=s*3.218
          B(x,.649,z,.182,1.301,.187,post)
          B(x,1.307,z,.203,.055,.206,cap)
          R(x,-1.37,s*3.45,x,.217,s*3.45,.185,dark,7)
          if(near&&j){
            B(x-2.253,.654,z,.137,1.125,.143,weather)
            B(x-1.122,.706,z-s*.122,.094,1.082,.067,weather,0,0,.925)
          }
       }
    }
    for(let j=0;j<6;j++){
       const x=4.86+13.28*j,s=j%2?-1:1
       B(x,1.982,s*3.124,.099,3.718,.1,0x565a53)
       B(x,3.825,s*3.07,.323,.212,.341,0x373933)
       B(x,3.788,s*2.956,.269,.092,.246,0xe5dec1)
    }
 })
 k.group(180.591,0,13.936,-.05,()=>{
    B(0,-.004,0,8.23,.279,24.426,surface)
    for(let s of [-1,1]){
       B(0,.042,s*12.18,8.41,.354,.218,weather)
       B(-4.091,.638,s*7.978,.144,.117,8.346,post)
       B(-4.074,1.196,s*8.014,.159,.161,8.259,cap)
       for(let i=0;i<4;i++){
          const z=s*(3.994+2.67*i)
          B(-4.09,.607,z,.197,1.36,.216,weather)
       }
    }
    for(let j=-4;j<=4;j++){
       const x=4.203,z=j*2.972
       const tall=j%2===0,h=tall?3.04:1.899
       R(x,-1.83,z,x,h,z,.317,post,9)
       R(x,h-.064,z,x,h+.132,z,.335,cap,9)
       B(x+.289,.187,z,.247,1.382,.4,dark)
       if(!tall)continue
       for(let s of [-1,1]){
          R(x+.457*s,-1.798,z+.421*s,x+.39*s,h-.229,z+.41*s,.243,dark,7)
          R(x+.39*s,h-.29,z+.41*s,x+.39*s,h-.154,z+.41*s,.257,cap,7)
       }
       if(near){
          B(x,1.56,z,1.933,.117,.394,0x211d1b,-.774)
          R(2.412,.098,z,2.412,.409,z,.147,dark,8)
          R(2.412,.402,z,2.412,.468,z,.197,0x65594a,8)
       }
    }
    B(4.049,-.089,0,.507,.446,24.697,dark)
    B(4.185,1.085,0,.174,.161,24.293,weather)
    for(let s of [-1,1]){
       const x=.296,z=s*10.64
       B(x,.337,z,1.301,.392,.921,dark)
       B(x,.991,z,1.181,1.024,.83,0x78847f)
       B(x,1.54,z,1.259,.146,.903,0x434747)
       B(x,.917,z+s*.434,.813,.637,.074,0xcac5b0)
    }
 })
}
function island(k,lod){
 const T=k.T,near=!lod,far=lod===2
 const fabric=far?{}:harborGround(k),paving=near?fabric.brick:0x965e52,gray=0x8c8e84
 flat(k,shore,.046,far?0x69793d:fabric.lawn)
 const path=(p,m=paving,y=.079)=>flat(k,p,y,m)
 path([[-115,-185.3],[-32.5,-185.6],[-23,-171.3],[-115,-168]])
 path([[-24,-150],[23,-150],[23,-49],[-24,-49]])
 path([[-30,-188],[7,-193],[9,-219],[-42,-223]],far?0xc3bcb3:fabric.slab)
 path(crossMall,paving,.089)
 path([[-1,51],[-1,87],[1,87],[1,51]],0x967d64,.104)
 path([[-119,-185],[-169,-185],[-170,-208],[-183,-208],[-184,-170.9],[-119,-171]],far?gray:fabric.slab)
 if(far)path([[99,7.8],[176.4,10.1],[177.3,1.2],[185,1.8],[183.9,26.6],[175.7,25.9],[176.1,16.9],[99,14.3]],0x806c55)
 const circle=(n,r)=>Array.from({length:n},(_,i)=>[.21+sin(tau*i/n)*r,-176.4+cos(tau*i/n)*r])
 path(circle(far?18:72,32.18),paving,.093)
 if(!far){
   const site=siteObjects(k,lod)
   for(let R of [10.259,27.937]){
     const n=near?105:53
     perimeter(circle(n,R),(x,z,d,a)=>k.box(x,.101,z,d-.009,.04,.671,gray,a))
   }
   for(let side of [-1,1]){
     for(let j=0;j<5;j++){
       const z=-132.64+16.4*j
       site.bench(side*11.43,z,-side*pi*.5)
       site.light(side*10.98,z-1.862)
       if(j%2===0)site.trash(side*11.11,z+1.933)
     }
     for(let j=0;j<4;j++){
       const x=-95.2+j*17.8
       site.light(x,-177+side*8.73)
       site.bench(x+1.912,-177+side*8.657,side>0?pi:0)
     }
     if(near){
       for(let j=0;j<9;j++){
         const u=-154+j*4.28
         k.box(u,5.863,-177.65,.146,.179,13.42,0x63736e)
       }
       k.box(-137.5,5.463,-177.65+side*5.768,37.361,.314,.243,0x5b6465)
       k.box(-137.5,1.093,-177.65+side*6.1,37.31,.09,.064,0x475553)
       for(let j=0;j<15;j++)k.box(-155+j*2.544,.57,-177.65+side*6.1,.066,1.14,.066,0x455a53)
     }
   }
   site.sign(-119,4.477,-177.65,pi*.5,5.74,'FERRY DEPARTURES','New York    ·    New Jersey')
   site.sign(-155.71,4.477,-177.65,-pi*.5,5.74,'LIBERTY ISLAND','Statue of Liberty National Monument')
   for(let x of [-119,-155.71])for(let s of [-1,1])k.box(x,5.21,-177.65+s*1.82,.071,.77,.095,0x49545a)
   for(let z of [-205,-198,-191,-184,-177,-172]){
     k.rod(-184.94,-1.24,z,-184.94,.818,z,.52,0x454442,8)
     k.rod(-184.94,.817,z,-184.94,1.027,z,.556,0xbdb7a8,8)
   }
 }
 if(!far){
    // Ochre service walk below the polygonal rampart.
    perimeter(fort.map(([x,z])=>[x*1.07,z*1.07]),(x,z,d,a,j)=>{
      if(j>=19&&j<=27||d<.32)return
      k.box(x,.079,z,d+1.285,.072,1.481,0x9c7559,a)
    })
    for(let j=0;j<11;j++)k.box(0,.121,-141+j*8.46,19,.038,.35,gray)
    for(let x of [-9.8,9.8])k.box(x,.139,-98,1,.056,94,gray)
    let rail
    if(near){
       const map=k.tex(128,128,(g,w,h)=>{
          g.fillStyle='#5a5e5d'
          for(let x=0;x<w;x+=11)g.fillRect(x,0,2,h)
          g.fillRect(0,3,w,7);g.fillRect(0,109,w,5);g.fillRect(0,0,6,h)
       })
       map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.60,1/1.16)
       rail=new T.MeshStandardMaterial({map,alphaTest:.36,side:T.DoubleSide})
       const mapFlag=k.tex(256,135,(g,w,h)=>{
          for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#b91a38';g.fillRect(0,i*h/13,w,h/13+.8)}
          g.fillStyle='#233874';g.fillRect(0,0,102,h*7/13)
          g.fillStyle='#fff'
          for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++)g.fillRect(7+16*j+8*(i%2),4+i*7.7,3,3)
       })
       const flag=new T.PlaneGeometry(5.81,3.06,17,4),pos=flag.attributes.position
       for(let i=0;i<pos.count;i++){
          let x=pos.getX(i)+2.89
          pos.setXYZ(i,x,pos.getY(i)-.17*x,.23*sin(2*x)+.11*cos(3*x))
       }
       flag.computeVertexNormals()
       k.add(flag.translate(.23,22.84,-176.41),new T.MeshStandardMaterial({map:mapFlag,side:T.DoubleSide}))
       k.sphere(.21,24.54,-176.4,.218,.218,.218,0xbaa35e)
    }
    perimeter(shore,(x,z,d,a,i)=>{
       k.plane(x,-.27,z,d,.78,gray,a+pi)
       if(i>20||i>=1&&i<=7||i>=15&&i<=19)return
       const width=i===1||i===8?1.01:5.74
       k.group(x,0,z,a,()=>{
          k.box(0,.075,width*.5+.068,d+1,.068,width,paving)
          if(near&&rail)k.plane(0,.68,.18,d,1.16,rail)
       })
    })
 }
 if(!far)phased(k,lod,function workingDock(){eastPier(k,lod)},function lockers(){visitorLockers(k,lod)},
    function gate(){pierArrival(k,lod)},function flag(){flagPlaza(k,lod)})
 phased(k,lod,function museumBlock(){visitorBuildings(k,lod)},function park(){planting(k,lod)})
}

// Ellis Island's Registry Building and the ancillary structures sharing BIN
// 1085964. The protected ferry facade faces the narrow basin at local +Z.
// The high-resolution land triangles retain the two little bends of the
// passenger wharf that were simplified in the miniature navigation map.
const ellisCoast=[[-161.8,-114.8],[-103.9,-115.8],[-103.2,-123.5],[93.6,-124.4],[93.9,-77.4],
 [138.1,-16.3],[91.4,29.1],[90.6,69.4],[21.5,70.4],[-18.2,68.8],[-134.7,69.1],
 [-135.1,129.8],[88.1,136.1],[79.5,338.6],[-163.9,333.2],[-163.8,328.8],
 [-166.3,328.7],[-165.9,213.9],[-197.1,213.6],[-200.3,-15.3],[-164.9,-15.1]]
const ellisEdge=ellisCoast.map(([x,z],j)=>{
 const [u,v]=ellisCoast[(j+1)%ellisCoast.length],d=Math.hypot(u-x,v-z)
 return [x,z,(u-x)/d,(v-z)/d,d]
})
let hall=null,ellisShell=[]
function ellisInit(k,b){
 // Retain the measured outline around the other buildings that share
 // this BIN. Only the central Registry Building has an accessible hall.
 const a=window.EllisHall
 hall=a?.build&&a.walk&&a.block?a:null
 this.ignoreBins=hall?['1085964']:[]
 this.lifts=hall?.lifts||undefined
 ellisShell=hall?b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry)):[]
}
function ellisWalk(x,z,eye){
 if(x< -201||x>139||z< -125||z>339||!CityGeo.contains(ellisCoast,x,z))return null
 if(hall&&((abs(x-1.76)<=28.21&&abs(z-1.18)<=18.10)||hall.narthex?.(x-1.76,z-1.18))){
    const y=hall.walk(x-1.76,z-1.18,eye)
    if(Number.isFinite(y))return y
 }
 const shoreHeight=window.EllisWaterfront?.walk(x,z)
 if(Number.isFinite(shoreHeight))return shoreHeight
 if(z>=61&&z<=68.8&&x>=-132&&x<90)return .077
 if(z>=18&&z<61&&x>=-20&&x<23)return .073
 if(z>26.5&&z<30.33&&x>=-130&&x<82)return .079
 if(x>=63&&x<=70&&z> -41&&z<67)return .086
 if(x>-131&&x<84&&z>18&&z<61.5)return .051
 if(!window.EllisWaterfront&&(x-46)**2+(z+82)**2<39.41**2)return .08
 for(const [a,b,c,s,d] of ellisEdge){
    const t=(x-a)*c+(z-b)*s,q=(z-b)*c-(x-a)*s
    if(t>=0&&t<=d&&q>=0&&q<2.62)return .024
 }
 return -.007
}
function ellisBlock(x,z,eye){
 if(x< -202||x>140||z< -126||z>340)return false
 if(hall){
    const u=x-1.76,v=z-1.18
    if(abs(abs(u)-24.12)<3.164&&abs(v)>24.671&&abs(v)<26.678)return true
    if(abs(u)<=28.21&&abs(v)<=18.10||hall.narthex?.(u,v))return !!hall.block(u,v,eye)
    if(abs(u)<19.94&&v>18.82&&v<=25.54)return false
    if(abs(u)<.913&&v>=18.10&&v<21.10)return false
    if(abs(u)<=28.59&&abs(v)<=18.82||CityGeo.contains(ellisShell,x,z))return true
 }
 if(z>40.92&&z<68.68&&abs(abs(x-1.76)-5.48)<.156)return true
 if(z>26.43&&z<52.59&&abs(abs(x-1.76)-5.95)<.241&&abs((z-26.71)/3.2-Math.round((z-26.71)/3.2))<.084)return true
 if(window.EllisWaterfront?window.EllisWaterfront.block(x,z):abs(Math.hypot(x-46,z+82)-34)<.18&&z< -50)return true
 for(const [a,b,c,s,d] of ellisEdge){
    const t=(x-a)*c+(z-b)*s,q=(z-b)*c-(x-a)*s
    if(t>=-.15&&t<=d+.15&&q>=-.05&&q<.37)return true
 }
 return false
}
function ellis(k,b,lod=0){
 const T=k.T,near=!lod,far=lod===2,open=!lod&&hall
 const stage=(...f)=>{if(!far&&k.phases)k.phases(...f);else for(const fn of f)fn()}
 const cream=0xe3cfae,brown=0x844236
 const slate=0x495460,patina=0x699282,brass=0x837456,glass=0x344346
 const box=k.box,plane=k.plane
 let brick=0x994d39,granite=0x928577,lights=glass
 const pier=0x534538,steel=0x393c38,rail=0x535450
 function harborWall(){
    if(!k.shared.ellisWall){
       const rng=k.rng(1907)
       const map=k.tex(384,96,(g,w,h)=>{
          const out=g.createImageData(w,h)
          const shades=Array.from({length:18},()=>rng()*29)
          for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
             const j=Math.floor(y/32),u=(x+j*32)%384
             const joint=min(u%64,64-u%64,y%32,32-y%32)
             const wet=y/96+.067*sin(x*.12)+.036*sin(x*.57)
             const decay=wet>.47?-.07:0
             const chip=joint+rng()*1.12
             const a=shades[6*j+Math.floor(u/64)]+(rng()-.5)*46+6*cos(x*.59+y*.27)
             const tint=(chip<1.45?.53:chip<2.37?1.22:1)+decay-.38*wet
             out.data[i++]=(139+a)*tint;out.data[i++]=(132+a)*tint
             out.data[i++]=(117+a)*tint;out.data[i++]=255
          }
          g.putImageData(out,0,0)
       },true)
       map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.113,.718)
       k.shared.ellisWall=new T.MeshStandardMaterial({map,roughness:.877})
    }
    granite=k.shared.ellisWall
 }
 function shore(j){
    const [x,z,c,s,d]=ellisEdge[j],slip=j>=7&&j<=11,boarding=j>=7&&j<=9
    const angle=Math.atan2(-s,c)
    k.group(x+d*c*.5,0,z+d*s*.5,angle,()=>{
       box(0,-.526,.132,d+.33,1.214,.668,granite)
       box(0,-.242,-.213,d+.04,.107,.069,0x525342)
       if(far)return
       // Granite coping, asphalt walk and iron pipe rail. Local negative
       // Z is outboard. The edge extends well below low-water sea level.
       const n=Math.ceil(d/4.3),bay=d/n
       box(0,.005,1.538,d-.023,.028,2.108,0xa39a8d)
       for(let i=0;i<n;i++){
          const a=(i+.5-n*.5)*bay
          const color=[0xaaa498,0xb5ab9c,0xb2afa4,0xa4a093][(i+3*j)%4]
          box(a,.102,.109,bay-.016,.096,.763,color)
       }
       if(slip){
          const m=Math.ceil(d/(boarding?2.35:3.87))
          for(let i=0;i<m;i++){
             const a=(i+.5-m*.5)*d/m,h=.65+.063*sin(32.41*i+j)
             const king=i%5===0
             box(a,(h-1.44)*.5,-.514,.347,h+1.44,.372,king?0x433a34:pier)
             box(a,h-.026,-.514,.362,.058,.393,steel)
             if(!near)continue
             box(a,h-.173,-.515,.358,.071,.384,0x2f302d)
             box(a,-.084,-.712,.244,.848,.03,0x393331)
             if(!k.eco)plane(a+.097,.224,-.736,.022,.28,0x716456,pi)
             if(king){
                box(a,-.17,-.847,.594,.98,.217,0x252626)
                box(a,-.037,-.959,.37,.596,.026,0x353536)
             }
          }
          box(0,.229,-.335,d+.11,.227,.182,pier)
          box(0,-.119,-.333,d+.118,.212,.186,0x3d3731)
          if(boarding&&near){
             const t=Math.floor(d/11.4)
             for(let i=0;i<t;i++){
                const X=(i+.5-t*.5)*d/t
                box(X,.176,.176,.738,.099,.436,steel)
                for(let u of [-1,1]){
                   k.rod(X+u*.186,.212,.176,X+u*.237,.465,.176,.079,steel,6)
                   box(X+u*.246,.467,.176,.264,.083,.2,steel)
                }
             }
          }
       }
       if(!near&&!slip)return
       if(j===9||j===10||j===18||j===8)return
       for(let a of [.608,1.009])box(0,a,.327,d,.047,.046,rail)
       for(let i=0;i<n;i+=near?1:2){
          const a=(i+.5-n*.5)*bay
          box(a,.573,.325,.071,.9,.075,steel)
          if(near&&!k.eco)box(a,.193,.325,.178,.097,.172,steel)
       }
    })
 }
 function landing(){
    if(far)return
    // Recessed landing heads and brow plates along the museum apron.
    // The moored excursion boat lies between x -106 and -71.
    for(let [x,z,len,a] of [[1.76,69.527,17.92,-.04],[-87.9,69.05,29.91,.0025],[-44.51,68.88,10,.0025]]){
       k.group(x,0,z,a,()=>{
          box(0,.144,.939,len,.367,2.41,0x514941)
          box(0,.337,1.002,len+.162,.071,2.424,0x8e8171)
          for(let u of [-1,1]){
             for(let h of [.92,1.411])box(u*(len*.5-.137),h,1,.077,.074,2.428,steel)
             for(let v of [-.153,1.024,2.156])box(u*(len*.5-.137),.879,v,.078,1.05,.079,steel)
             if(!near)continue
             for(let v of [.61,1.36,2.12]){
                box(u*(len*.5-.03),.459,v,.342,2.086,.337,pier)
                box(u*(len*.5-.03),1.53,v,.359,.104,.364,steel)
             }
          }
          if(!near)return
          const bays=Math.floor(len/2.057)
          for(let j=0;j<bays;j++){
             const u=(j+.5-bays*.5)*len/bays
             box(u,.088,2.275,.328,1.076,.287,0x2b2929)
             box(u,.019,2.42,.201,.767,.134,0x393837)
          }
          for(let j=0;j<12;j++)plane(0,.379,.083+j*.181,len,.019,0x544738,0,-pi*.5)
          if(x>0){
             for(let u of [-1,1]){
               const t=u*6.31
               box(t,.849,1.086,.071,1.37,.071,steel)
               box(t,1.623,1.153,3.093,.109,1.512,slate)
               for(let v of [-1,1])box(t+v*1.389,.998,1.143,.093,1.191,.093,steel)
               box(t,1.116,1.776,2.816,.601,.069,0x374740)
             }
          }
       })
    }
 }
 // Dark, divided lights retain the varying sky, canopy and masonry
 // reflected in the large hall windows. The arched heads and the lower
 // panes use the same metric repeat, without separate window meshes.
 function glazing(){
    if(!k.shared.ellisLights){
       const map=k.tex(384,512,(g,w,h)=>{
          const r=k.rng(1899),back=g.createLinearGradient(0,0,74,h)
          back.addColorStop(0,'#98a4aa');back.addColorStop(.5,'#526069')
          back.addColorStop(.86,'#373837');back.addColorStop(1,'#757471')
          g.fillStyle=back;g.fillRect(0,0,w,h)
          for(let i=0;i<5;i++){
             const x=i*84-31,y=167+54*r()
             g.fillStyle='#692c2332';g.fillRect(x,y,84,h-y)
             for(let j=0;j<8;j++)for(let t=0;t<3;t++){
                g.fillStyle='#211e265f';g.fillRect(x+6+t*25,y+j*40+4,16,29)
             }
          }
          for(let k=0;k<610;k++){
             const x=w*r(),y=h*(.47+r()*.36)
             g.beginPath();g.arc(x,y,2+13*r(),0,tau)
             g.fillStyle=k%2?'#38402c1d':'#282f2017';g.fill()
          }
          for(let i=0;i<18;i++)for(let t=0;t<20;t++){
             const x=i*w/18,y=t*h/20
             g.fillStyle=r()<.49?'rgba(230,241,249,'+r()*.18+')':'rgba(12,21,28,'+r()*.34+')'
             g.fillRect(x,y,w/18,h/20)
             g.fillStyle='#171a1b';g.fillRect(x,y,w/18,1.2);g.fillRect(x,y,1.2,h/20)
             g.fillStyle='#dbd1b6';g.fillRect(x+1,y+1,w/18,.52)
          }
       },true)
       k.shared.ellisLights=new T.MeshStandardMaterial({map,roughness:.316,metalness:.085})
    }
    lights=k.shared.ellisLights
 }
 function pane(x,y,z,w,h,start=0){
    const g=new T.PlaneGeometry(w,h),u=g.attributes.uv
    for(let i=0;i<4;i++)u.setXY(i,(start+Math.round(w*2.24)*u.getX(i))/18,.25+Math.round(h*2.04)*u.getY(i)/20)
    k.add(g.translate(x,y,z),lights)
 }
 function pitched(w,d,eave,rise,mat){
    const angle=Math.atan2(rise,w/2),slope=Math.hypot(rise,w/2)
    for(let s of [-1,1])box(w*.25*s,eave+rise*.5,0,slope+.15,.21,d,mat,0,0,-s*angle)
 }
 function gable(x,y,z,w,h){
    const T=k.T,g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([x-w/2,y,z,x+w/2,y,z,x,y+h,z],3))
    k.add(g,brown)
    const a=Math.atan2(h,w*.5),d=Math.hypot(h,w*.5)
    for(let s of [-1,1]){
       box(x+s*w*.25,y+h*.5,z+.04,d+.15,.32,.32,cream,0,0,-s*a)
       if(near)box(x+s*w*.25,y+h*.5+.22,z+.04,d+.23,.13,.41,slate,0,0,-s*a)
    }
 }
 function arch(x,base,z,w,h,big,entry=false){
    const r=w*.5,y=base+h-r,parts=near?big?32:16:12
    const g=new T.CircleGeometry(r,parts,0,pi)
    const cols=big?.996:.296
    const split=(h-r)/h
    if(!far){
       const u=g.attributes.uv
       for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*cols,split+(u.getY(i)-.5)*2*(1-split))
       const panel=(a,b,low)=>{
          const field=new T.PlaneGeometry(b-a,y-low),v=field.attributes.uv
          for(let i=0;i<v.count;i++){
             const u=(a+r+v.getX(i)*(b-a))/w
             v.setXY(i,cols*u,(low-base+v.getY(i)*(y-low))/h)
          }
          k.add(field.translate(x+(a+b)*.5,(y+low)*.5,z),lights)
       }
       if(entry){panel(-r,-1.09,base);panel(1.09,r,base);panel(-1.09,1.09,3.53)}
       else panel(-r,r,base)
    }else plane(x,(y+base)/2,z,w,y-base,glass)
    k.add(g,lights,new T.Matrix4().makeTranslation(x,y,z))
    const R=r+(big?.41:.23)
    k.add(new T.RingGeometry(r-.03,R,parts,1,0,pi),cream,new T.Matrix4().makeTranslation(x,y,z+.04))
    for(let s of [-1,1])box(x+s*(r+(R-r)*.43),(y+base)/2,z+.025,R-r,y-base,.22,cream)
    if(entry)for(let s of [-1,1])box(x+s*(R+1.09)*.5,base,z+.044,R-1.09,.15,.26,cream)
    else box(x,base,z+.044,2*R,.15,.26,cream)
    if(!near&&!big)return
    if(big){
       // Extrude the spring line toward the terrace. Inward faces are
       // darker than the cut limestone voussoirs around the opening.
       const reveal=new T.BufferGeometry(),verts=[],idx=[]
       for(let j=0;j<=parts;j++){
          const a=pi*j/parts,u=x+cos(a)*(r-.093),v=y+sin(a)*(r-.093)
          verts.push(u,v,z,u,v,z+.243)
          if(j<parts){const n=2*j;idx.push(n,n+1,n+3,n,n+3,n+2)}
       }
       reveal.setAttribute('position',new T.Float32BufferAttribute(verts,3))
       reveal.setIndex(idx);k.add(reveal,0x9f8f77)
       const arc=new T.RingGeometry(r-.093,r+.068,parts,1,0,pi)
       k.add(arc.translate(x,y,z+.242),0xc6b69b)
       for(let s of [-1,1]){
          box(x+s*(r+.114),(y+base)*.5,z+.12,.276,y-base,.291,0xcebea3)
          box(x+s*(r+.133),y,z+.189,.711,.289,.429,cream)
          box(x+s*(r+.193),base+.452,z+.153,.69,.957,.378,0xbda484)
       }
       box(x,y,z+.142,w,.181,.198,cream)
       if(!near)return
       // Narrow voussoir joints, with a larger raised central key.
       for(let j=1;j<18;j++){
          const a=j*pi/18
          box(x+cos(a)*(r+.21),y+sin(a)*(r+.21),z+.233,.373,.042,.044,0x977e61,0,0,a)
       }
       box(x,y+R-.073,z+.353,.693,.923,.293,cream)
       box(x,y+R+.318,z+.384,.886,.132,.348,0xccba9b)
    }
    box(x,y+R,z+.088,w*.093,.39,.24,cream)
    const n=big?9:4
    for(let i=1;i<n;i++){
       const q=w*(i/n-.5),Y=y+sqrt(max(0,r*r-q*q))
       const low=entry&&abs(q)<1.09?3.53:base
       box(x+q,(low+Y)*.5,z+.082,big?.102:.077,Y-low,.097,cream)
    }
    for(let t of big?[.30,.36,.58,.80,.91]:[.40,.63,.83]){
       const row=base+t*h,d=row<=y?w:2*sqrt(max(0,r*r-(row-y)**2))
       box(x,row,z+.079,d,t===.36?.26:.088,.094,cream)
    }
    if(big)for(let j=0;j<23;j++){
       const a=(j+.5)*pi/23
       box(x+cos(a)*(r+.218),y+sin(a)*(r+.218),z+.122,.409,.741,.177,j%2?cream:0xd5bea1,0,0,a)
    }
 }
 function wall(w,n,h=17.1){
   box(0,1.15,.155,w,2.25,.34,cream)
   box(0,h-.18,.14,w+.51,.33,.56,cream)
   box(0,11.6,.21,w+.51,.45,.62,cream)
   if(near){
      box(0,12,.12,w+.72,.21,.86,slate)
      box(0,7.74,.057,w,.17,.27,cream)
      box(0,10.75,.1,w,.18,.23,cream)
      for(let s of [-1,1])for(let j=0;j<22;j++)box(s*(w*.5-.56),2.47+j*.646,.145,j%2?1.19:1.7,.54,.30,cream)
   }
   if(far)return
   for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*w/n
      if(near)arch(x,2.59,.173,2.55,4.64,false)
      else k.plane(x,4.58,.069,2.55,4.54,glass)
      for(let y of [9.32,14.25]){
         box(x,y,.065,2.23,2.92,.13,cream)
         k.plane(x,y,.144,1.84,2.55,glass)
         if(near){
            box(x,y,.156,.108,2.53,.075,cream)
            box(x,y+.22,.156,1.85,.12,.075,cream)
            box(x,y+1.46,.182,2.34,.18,.29,cream)
            if(!k.eco){
               for(let j of [-1,1]){
                  plane(x+j*.469,y,.157,.032,2.513,0x988465)
                  plane(x,y+j*.738,.157,1.818,.038,0xb49d79)
               }
               box(x,y-1.432,.20,2.378,.153,.339,cream)
            }
         }
      }
   }
 }
 // The Registry Building has three great arched lights, a belt of
 // small grilles under a heavy cornice and four masonry campaniles.
 // All period ornament is modeled in relief or on an original lattice.
 const ashlar=0xcab89b,ivory=0xdccfb6,shadow=0x947e67,
     sash=0xc9c69e,quoin=0xd6c8b0,lead=0x414748
 function tracery(){
    if(k.shared.ellisGrille)return k.shared.ellisGrille
    const map=k.tex(128,128,(c,w,h)=>{
       for(let i=-1;i<=1;i++)for(let t of [-1,1]){
          c.beginPath();c.moveTo(128*i,0);c.lineTo(128*(i+t),128)
          c.strokeStyle='#706644';c.lineWidth=5.28;c.stroke()
          c.strokeStyle='#d4ccb4';c.lineWidth=3.17;c.stroke()
       }
       for(let [x,y] of [[0,0],[128,0],[0,128],[128,128],[64,64]]){
          c.fillStyle='#c8c1a8';c.beginPath();c.arc(x,y,4.7,0,tau);c.fill()
       }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.84,1.973)
    const m=new T.MeshStandardMaterial({map,roughness:.58,metalness:.18,alphaTest:.346})
    m.userData.noShadow=true
    return k.shared.ellisGrille=m
 }
 function relief(points,z,mat){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const g=new T.ShapeGeometry(shape)
    k.add(g.translate(0,0,z),mat)
    g.dispose()
 }
 function roundedLight(x,y,z,r,h,mat){
    const u=y+h-r,pts=[[x-r,y],[x+r,y]]
    for(let i=0;i<=20;i++){
       const a=i*pi/20
       pts.push([x+r*cos(a),u+r*sin(a)])
    }
    relief(pts,z,mat)
 }
 function oval(x,y,z,w,h,col,n=14){
    const g=new T.CircleGeometry(1,n)
    k.add(g.scale(w,h,1).translate(x,y,z),col)
    g.dispose()
 }
 function galleryLight(x){
    roundedLight(x,4.032,.145,5.373,10.613,tracery())
    for(let t of [-1,1]){
       box(x+5.007*t,7.041,.303,.129,6.588,.152,sash)
       box(x+5.005*t,3.426,.308,.523,.281,.384,ivory)
       box(x+5.007*t,1.772,.344,.404,3.216,.486,quoin)
    }
    for(let j=0;j<9;j++){
       const u=(j-4)*10.91/9
       const h=9.285+sqrt(5.347**2-u*u)
       box(x+u,(h+3.97)/2,.201,.052,h-3.97,.067,sash)
    }
    for(let y of [4.174,5.881,6.074,6.441,6.561]){
       const h=y<6?.147:.072
       box(x,y,.294,10.071,h,.314,sash)
    }
    for(let t of [-1,0,1]){
       const a=x+t*3.199
       for(let i=-4;i<=4;i++)box(a+i*.334,6.23,.328,.112,.368,.151,ivory)
       if(!t){
          box(x,7.606,.413,1.385,2.197,.571,sash)
          box(x,7.744,.712,.888,1.593,.09,0x697365)
          box(x,7.819,.772,.679,1.261,.051,0x354c4b)
          box(x,8.819,.448,1.647,.225,.768,ivory)
          box(x,6.514,.461,1.616,.213,.811,ivory)
          box(x,7.271,.824,.681,.073,.051,sash)
       }
    }
    const lower=2.983,r=1.361
    for(let t of [-1,0,1]){
       const a=x+t*3.198
       for(let j=-4;j<=4;j++){
          const b=j*.123
          box(a+r*sin(b),lower+r*.411*cos(b),.469,.213,.072,.091,sash,0,0,-b*.41)
       }
       for(let d of [-1,1])box(a+d*1.531,2.028,.396,.137,3.833,.161,sash)
       box(a,3.817,.41,3.168,.149,.233,sash)
    }
    for(let d of [-1,1]){
       const a=x+d*1.377
       box(a,2.071,.303,.347,3.514,.141,quoin)
       box(a,.421,.36,.418,.321,.268,ashlar)
    }
    // Three sculpted keys mark the great arches.
    k.group(x,14.903,.396,0,()=>{
       relief([[-.196,-.548],[.196,-.548],[.603,.439],[.712,.742],[-.712,.742],[-.603,.439]],.163,ashlar)
       box(0,.586,.257,1.185,.244,.361,ivory)
       oval(0,.037,.448,.361,.454,shadow)
       oval(0,.031,.463,.266,.373,ivory)
       for(let t of [-1,1]){
          box(t*.369,.097,.444,.189,.523,.212,quoin,0,0,-t*.287)
          k.rod(t*.402,.228,.522,t*.402,.228,.633,.176,ashlar,9)
          oval(t*.402,.228,.646,.092,.092,shadow,9)
       }
       box(0,-.306,.553,.292,.116,.282,quoin)
    })
 }
 function carvedShield(x){
    k.group(x,13.995,.47,0,()=>{
       box(0,-.031,.082,2.196,3.286,.316,ivory)
       for(let s of [-1,1]){
          box(s*.901,-.29,.228,.228,1.713,.323,ashlar,0,0,s*.116)
          for(let j=0;j<4;j++){
             box(s*(.78-j*.118),.749+j*.144,.472,.287,.73-j*.058,.248,quoin,0,0,s*(1.084-j*.186))
          }
          for(let t of [-1,1]){
             k.rod(.792*s,.823*t,.218,.792*s,.823*t,.429,.294,ashlar,9)
             oval(.792*s,.823*t,.444,.159,.159,shadow,9)
             oval(.792*s,.823*t,.466,.085,.085,ivory,8)
          }
       }
       relief([[-.72,.441],[.721,.441],[.61,-.397],[.377,-.619],[0,-.88],[-.371,-.619],[-.609,-.397]],.461,shadow)
       relief([[-.633,.358],[.621,.358],[.521,-.361],[.359,-.544],[0,-.779],[-.35,-.521],[-.512,-.364]],.484,quoin)
       for(let j=-2;j<=2;j++)box(.197*j,-.123,.519,.091,.847-abs(j)*.132,.058,ashlar)
       box(0,.342,.527,1.385,.207,.129,ivory)
       box(0,-1.166,.369,1.941,.246,.451,ashlar)
       oval(0,-1.159,.611,.299,.239,shadow)
       oval(0,-1.19,.634,.197,.163,quoin)
       k.rod(0,1.011,.437,0,1.292,.527,.188,ivory,7)
    })
 }
 function registryFrieze(){
    for(let i=-3;i<=3;i+=2){
       const x=i*6.67
       box(x,8,.168,1.967,16,.41,quoin)
       for(let j=0;j<25;j++)box(x,.427+j*.635,.328,j%2?2.149:2.271,.529,.384,j%3?quoin:ivory)
       box(x,1.222,.403,2.284,.182,.452,ashlar)
       box(x,4.552,.384,2.319,.231,.436,quoin)
       if(abs(i)===1)carvedShield(x)
    }
    for(let [y,h,d,mat] of [[15.617,.17,.577,ashlar],[16.078,.195,.961,ivory],[17.979,.158,.874,ashlar],[18.318,.269,1.039,ivory],[18.706,.148,1.155,ashlar],[18.953,.192,.92,quoin],[20.105,.931,.607,quoin],[20.497,.166,.784,ivory],[20.962,.185,1.074,ivory]]){
       box(0,y,.269,41.32,h,d,mat)
    }
    for(let j=-8;j<=8;j++){
       const x=j*2.298
       box(x,16.723,.149,1.949,.899,.259,0x75665c)
       plane(x,16.763,.295,1.709,.638,tracery())
       for(let t of [-1,1])box(x+t*.869,16.638,.29,.139,.951,.291,cream)
       for(let q=0;q<5;q++)box(x+(q-2)*.434,18.089,.591,.238,.222,.37,quoin)
    }
    for(let i=-9;i<9;i++){
       const x=(i+.5)*2.298
       box(x,17.102,.309,.542,1.368,.51,ashlar)
       box(x,17.241,.537,.604,1.103,.477,ivory,0,.179)
       box(x,17.679,.641,.767,.224,.499,quoin)
       box(x,17.861,.694,.872,.151,.563,ivory)
       oval(x,17.252,.887,.182,.209,shadow,9)
       oval(x,17.221,.898,.119,.149,quoin,9)
       box(x,19.653,.347,.524,.991,.581,ivory)
    }
    for(let j=-1;j<=1;j++){
       const x=j*13.39
       for(let t of [-1,0,1]){
          const u=x+t*2.711
          box(u,20.341,.338,2.482,.357,.629,ashlar)
          box(u,20.281,.657,2.18,.209,.083,0xbba788)
       }
       relief([[x-.471,21.004],[x+.471,21.004],[x+.757,21.857],[x-.757,21.857]],.417,quoin)
       oval(x,23.743,.208,.39,.391,lead)
       oval(x,23.752,.225,.221,.218,brass)
    }
 }
 function towerDoor(){
    // A shallow projecting doorway and rusticated dressings give each
    // corner a distinct base in front of the longer administrative wing.
    box(0,8.735,3.443,6.174,17.37,1.139,brick)
    box(0,1.296,4.043,6.329,2.516,.329,ashlar)
    for(let t of [-1,1]){
       box(2.517*t,9.547,4.022,1.165,13.965,.201,quoin)
       for(let j=0;j<22;j++)box(2.521*t,2.783+.653*j,4.127,j%2?1.285:1.442,.546,.279,j%3===0?ashlar:ivory)
       box(1.117*t,1.861,4.215,.507,3.393,.471,quoin)
       box(1.127*t,.47,4.326,.674,.652,.499,shadow)
       box(1.099*t,3.406,4.266,.653,.318,.522,ivory)
    }
    box(0,1.722,4.213,1.717,3.221,.104,lead)
    for(let t of [-1,1]){
       box(t*.422,1.693,4.287,.778,3.141,.073,0x5c5a51)
       box(t*.422,2.314,4.337,.53,1.479,.045,glass)
       box(t*.414,.951,4.338,.572,.902,.048,0x6c6455)
       box(t*.115,1.115,4.39,.073,.491,.088,brass)
    }
    box(0,3.734,4.278,2.936,.365,.592,ivory)
    gable(0,3.901,4.329,3.215,.742)
    box(0,4.063,4.424,3.168,.146,.343,cream)
    for(let y of [7.032,10.884]){
       box(0,y,4.117,.976,2.274,.194,quoin)
       box(0,y,4.231,.76,2.097,.077,glass)
       box(0,y,4.279,.077,2.079,.081,sash)
       relief([[-.29,y+1.09],[.29,y+1.09],[.663,y+1.742],[-.661,y+1.742]],4.243,ivory)
       box(0,y-1.192,4.239,1.155,.166,.254,ivory)
    }
    for(let [y,h,d] of [[15.119,.172,.429],[15.596,.618,.477],[16.104,.151,.633],[17.649,.341,.882],[18.026,.284,1.103]]){
       box(0,y,4.102,6.518,h,d,ivory)
    }
    box(0,16.925,4.139,6.182,1.174,.26,ashlar)
    box(0,16.978,4.298,1.953,.816,.143,glass)
    box(0,16.963,4.377,.123,.987,.121,ivory)
    for(let i=-2;i<=2;i++){
       if(!i)continue
       box(1.148*i,16.978,4.396,.477,1.139,.369,ivory)
       box(1.148*i,17.437,4.486,.616,.389,.447,quoin)
    }
 }
 function lantern(){
    roundedLight(0,24.641,2.706,.782,4.626,0x292927)
    roundedLight(0,24.651,2.722,.791,4.586,tracery())
    const trim=new T.RingGeometry(.774,.984,20,1,0,pi)
    k.add(trim.translate(0,28.452,2.75),ivory);trim.dispose()
    for(let t of [-1,1]){
       box(.904*t,26.52,2.681,.189,3.904,.151,ashlar)
       box(1.992*t,29.472,2.676,.731,.457,.763,quoin)
       box(1.992*t,29.767,2.687,.943,.243,.809,ivory)
       box(.978*t,28.531,2.712,.389,.166,.268,ivory)
       for(let i=0;i<4;i++)box(2.397*t,19.591+i*.762,3.019,.832,.312,.407,ivory)
    }
    box(0,24.582,2.823,1.961,.179,.721,quoin)
    box(0,30.055,2.904,5.951,.131,.786,ivory)
    box(0,31.347,2.746,4.933,1.094,.263,lead)
    oval(0,31.623,2.901,.428,.391,0x282f2e)
    oval(0,31.614,2.915,.311,.297,0x7f8880)
    if(k.eco)return
    for(let u of [-1,1]){
       box(1.893*u,31.657,2.65,.154,1.158,.173,0x52625d,0,-.308)
       box(2.053*u,32.009,2.558,.298,.121,.678,lead,0,.37)
    }
    for(let j=-5;j<=5;j++)box(j*.449,29.878,2.912,.203,.223,.364,quoin)
 }
 function turret(x,z){
   box(x,12.27,z,5.94,24.54,5.94,brick)
   box(x,27.19,z,4.79,6.62,4.79,brick)
   for(let [y,w,h] of [[18.64,6.91,.72],[23.39,6.17,.58],[30.42,5.99,.55],[31.19,5.31,.91]])box(x,y,z,w,h,w,y===31.19?slate:cream)
   const dome=new T.SphereGeometry(2.35,far?7:near?24:12,near?9:4,0,tau,0,pi*.5)
   k.add(dome,patina,new T.Matrix4().makeTranslation(x,31.58,z))
   k.rod(x,33.52,z,x,37.51,z,.106,slate,far?4:7)
   if(far)return
   k.sphere(x,34.19,z,.367,.51,.367,patina)
   if(near&&!k.eco){
      for(let i=0;i<8;i++){
         const az=(i+.5)*pi/4,s=sin(az),c=cos(az)
         for(let j=0;j<5;j++){
            const a=j*pi/10,r=cos(a)*2.394,t=cos(a+pi/10)*2.394
            k.rod(x+s*r,31.58+sin(a)*2.39,z+c*r,x+s*t,31.58+sin(a+pi/10)*2.39,z+c*t,.045,0x476b60,4)
         }
      }
   }
   for(let d=0;d<4;d++)k.group(x,0,z,d*pi*.5,()=>{
      for(let s of [-1,1]){
        box(s*2.49,10.35,2.97,.74,15.97,.21,cream)
        box(s*1.87,26.81,2.42,.61,5.65,.24,cream)
      }
      k.plane(0,26.85,2.439,1.27,4.15,glass)
      if(!near)return
      gable(0,29.69,3.06,5.61,1.29)
      gable(0,22.12,3.17,4.6,1.13)
      if(d===(z>0?0:2))towerDoor()
      else for(let y=2.47;y<18;y+=.67)box(0,y,3.01,5.91,.102,.175,cream)
      lantern()
      for(let y=24.1;y<29.49;y+=.72)for(let s of [-1,1])box(1.61*s,y,2.53,1.96,.18,.29,cream)
      for(let s of [-1,1]){
         box(s*2.5,26.6,2.06,.42,5.43,.39,cream)
         k.rod(s*2.61,23.84,2.46,s*2.61,29.64,2.46,.195,brick,9)
      }
      k.rod(0,20.97,2.98,0,20.97,3.35,.78,cream,12)
      k.rod(0,20.97,3.34,0,20.97,3.41,.54,slate,12)
      k.rod(0,20.97,3.41,0,20.97,3.43,.423,0x584633,12)
      for(let j=-3;j<=3;j++)box(j*.73,18.176,3.088,.316,.257,.493,0xc7ad8a)
      for(let s of [-1,1]){
         box(s*2.492,23.961,2.467,.748,.276,.698,0xdac9a7)
         box(s*2.492,29.5,2.477,.697,.368,.714,0xe0d2b3)
      }
   })
 }
 function main(){
   const site=siteObjects(k,lod)
   // The central hall, wings flanking the great arched windows and corner towers.
   if(!open)box(0,10.58,0,57.1,21.16,36.52,brick)
   else{
      for(let side of [-1,1]){
         if(side===-1&&hall.narthex){
            box(side*28.4,16.006,0,.30,10.308,36.52,brick)
            for(let end of [-1,1])box(side*28.4,5.427,end*13.474,.30,10.854,9.572,brick)
         }else box(side*28.4,10.58,0,.30,21.16,36.52,brick)
         k.group(0,0,18.19*side,side===1?0:pi,()=>{
            box(0,17.95,0,56.51,6.42,.14,brick)
            for(let j of [-1,1]){
               box(j*23.5325,7.37,0,9.435,14.74,.14,brick)
               box(j*6.68,7.37,0,2.45,14.74,.14,brick)
               box(j*9.953,.355,0,17.726,.71,.14,brick)
            }
            if(side<0)box(0,.355,0,2.18,.71,.14,brick)
            // Outward-facing brick tympana around the three great windows.
            for(let j=-1;j<=1;j++){
               const r=5.455,a=j*13.36,points=[],idx=[]
               for(let i=0;i<=32;i++){
                  const t=i*pi/32,x=a+cos(t)*r
                  points.push(x,9.285+sin(t)*r,.07,x,14.74,.07)
                  if(i<32){const n=i*2;idx.push(n,n+1,n+2,n+2,n+1,n+3)}
               }
               const g=new T.BufferGeometry()
               g.setAttribute('position',new T.Float32BufferAttribute(points,3))
               g.setAttribute('uv',new T.Float32BufferAttribute(points.filter((_,i)=>i%3!==2),2))
               g.setIndex(idx);k.add(g,brick)
            }
         })
      }
   }
   k.group(0,0,0,pi*.5,()=>pitched(36.8,57.6,21.12,4.69,brown))
   if(open)stage(function baggageRoom(){hall.build(k,b)})
   for(let d of [-1,1])stage(function wing(){
      const sx=open?43.97:39.89,span=open?30.86:39.02
      if(d===-1&&open&&hall.narthex){
         // Preserve the two passageways on either side of the western stair.
         box(-51.7,8.55,0,15.4,17.10,50.6,brick)
         box(-36.27,13.979,0,15.46,6.242,50.6,brick)
         for(let end of [-1,1])box(-36.27,5.43,end*16.994,15.46,10.86,16.612,brick)
      }else box(d*sx,8.55,0,span,17.10,50.6,brick)
      box(d*sx,17.18,0,span+.59,.31,51.02,far?slate:harborGround(k).roof)
      if(open)for(let j of [-1,1]){
         box(d*24.46,8.55,j*21.75,8.16,17.10,7.10,brick)
         box(d*24.16,17.18,j*21.85,8.14,.31,7.32,harborGround(k).roof)
      }
      if(!far){
         site.roof(d*sx,0,17.341,span+.59,51.02)
         for(let i of [-1,1])for(let j=-2;j<=2;j++){
            const x=d*44.16+j*4.581
            box(x,17.65,12.21*i,4.184,.72,5.461,patina)
            box(x,18.101,12.21*i,3.931,.548,5.24,0x62757b)
            for(let n of [-1,0,1])box(x+n*1.667,18.389,12.21*i,.113,.078,5.15,cream)
         }
      }
      k.group(d*59.40,0,0,d*pi*.5,()=>stage(function sideWindows(){wall(50.6,10)}))
      for(let j of [-1,1]){
         k.group(d*40.3,0,j*25.30,j>0?0:pi,()=>stage(function lowerWindows(){wall(38.23,7)}))
         stage(function bellTower(){turret(d*24.12,j*22.09)})
      }
      if(!far)k.group(d*28.64,0,0,d*pi/2,()=>stage(function sideGable(){
         gable(0,21.05,0,36.79,4.63)
         arch(0,17.37,.20,12.46,6.67,true)
      }))
      k.group(0,0,d*18.31,d>0?0:pi,()=>stage(function registry(){
         for(let j=-1;j<=1;j++){
            if(!far){
               gable(j*13.39,21.08,.013,13.63,2.62)
               arch(j*13.36,.71,.104,10.91,14.03,true,open&&d>0&&j===0)
            }else k.plane(j*13.36,7.14,.085,10.4,13.7,glass)
            if(near){
               galleryLight(j*13.36)
               k.rod(j*13.39,21.96,.02,j*13.39,21.96,.31,.522,cream,16)
               for(let u of [-1,0,1]){
                  const door=j*13.36+u*3.198
                  if(open&&d>0&&door===0){
                     for(let side of [-1,1]){
                        box(1.161*side,1.789,.224,.142,3.581,.819,cream)
                        k.group(1.046*side,0,.772,-side*pi*.5,()=>{
                           box(0,1.782,0,1.037,3.44,.086,0x344344)
                           pane(0,1.474,.051,.886,2.064,9+side)
                           pane(0,3.005,.051,.886,.759,7+side)
                           for(let y of [.314,1.129,2.569,3.456])box(0,y,.024,1.046,.085,.111,brass)
                        })
                        box(1.046*side,1.141,1.175,.16,.766,.055,brass)
                     }
                     box(0,3.654,.197,2.444,.249,.787,cream)
                     continue
                  }
                  box(door,1.94,.195,3.163,3.8,.14,cream)
                  box(door,1.88,.262,2.837,3.47,.104,0x23323a)
                  box(door,1.90,.348,.11,3.62,.13,cream)
                  box(door,1.21,.374,2.877,.095,.113,cream)
                  box(door,2.578,.354,2.897,.126,.12,cream)
                  for(let side of [-1,1]){
                     const dx=door+.723*side
                     pane(dx,1.447,.325,1.206,2.07,(u+1)*4+1+side)
                     pane(dx,3.068,.324,1.211,.764,9+side)
                     box(dx,.273,.339,1.201,.203,.044,brass)
                     box(door+.164*side,1.21,.446,.047,.65,.11,brass)
                  }
               }
            }
         }
         for(let y of [15.88,18.57,20.74])box(0,y,.17,41.47,.44,.61,cream)
         if(near)registryFrieze()
      }))
   })
 }
 // WPA Ferry Building on the isthmus, facing down the long axis of
 // the slip. The pedestrian corridor reaches the back of the pavilion.
 function ferryHouse(){
    box(-149.38,2.21,58.27,4.21,4.42,25.16,cream)
    box(-161.11,2.17,99,19.67,4.34,4.23,cream)
    k.group(-145.66,0,99,pi*.5,()=>{
       box(0,3.18,0,57.91,6.36,11.99,brick)
       box(0,4.97,.365,15.23,9.94,12.88,brick)
       box(0,6.387,0,58.32,.249,12.36,cream)
       box(0,10.018,.369,15.51,.216,13.31,cream)
       const copper=0x5e877c,band=0x395d53
       k.rod(0,10.06,0,0,13.874,0,2.546,copper,far?8:24)
       k.rod(0,13.739,0,0,13.981,0,2.816,band,far?8:24)
       if(far)return
       box(0,6.535,0,57.791,.088,11.90,slate)
       box(0,10.136,.29,15.22,.089,12.946,slate)
       k.rod(0,13.991,0,0,14.186,0,2.422,copper,24)
       k.rod(0,14.099,0,0,16.53,0,.068,rail,6)
       for(let i=0;i<12;i++){
          const a=i*pi/6
          k.group(0,0,0,a,()=>{
             plane(0,12.027,2.566,.926,2.175,band)
             if(!near)return
             box(0,13.456,2.549,.939,.257,.144,copper)
             for(let side of [-1,1]){
                box(.536*side,12.048,2.499,.099,2.755,.157,band)
                if(!(i%3))box(.504*side,12.471,2.741,1.24,.232,.301,brass,0,0,.329*side)
             }
             if(!(i%3))box(0,11.971,2.738,.371,1.236,.304,brass)
          })
       }
       for(let d of [0,pi])k.group(0,0,0,d,()=>{
          const z=d?6.088:6.896
          for(let side of [-1,1]){
             box(18.25*side,.635,6.021,21.37,1.288,.214,0xb4a794)
             for(let j=0;j<5;j++){
                const x=(9.815+j*4.19)*side
                pane(x,3.159,6.084,2.827,3.305,j*2)
                if(!near)continue
                box(x,1.428,6.09,3.164,.164,.214,cream)
                box(x,4.895,6.053,3.114,.16,.148,cream)
                box(x,3.136,6.106,.076,3.422,.093,rail)
                box(x,3.627,6.141,2.84,.094,.113,rail)
             }
          }
          box(0,8.951,z-.05,15.01,.351,.402,cream)
          for(let j=-2;j<=2;j++){
             const x=2.791*j
             box(x,3.21,z,2.328,6.4,.147,0x342d29)
             pane(x,3.31,z+.104,2.177,5.507,4+j*2)
             box(x,3.198,z+.127,.076,6.371,.093,0x293539)
             box(x,2.861,z+.174,2.303,.195,.198,rail)
             if(!near)continue
             box(x,7.129,z-.05,2.121,1.198,.205,0xb28c6d)
             for(let j of [-1,1])box(x+j*.447,7.081,z+.127,1.04,.11,.172,cream,0,0,.516*j)
          }
       })
    })
 }
 function compound(){
    for(const [x,z,w,d,h] of [[0,-31.6,36.7,18.68,13],[-58.4,-70.4,71.3,54.7,11.14],[-54,-32,74,16.1,6.77],[-82.4,-1.9,23.9,35,13.5],[-65,2.1,15,4.8,6.7],[-106,3.1,26,19.3,8.45],[-119,-1,11,34,12.1],[-142,-6,14,39,8.6],[-125,-52,23.8,55,12.2],[-134,23,6,46,5.2],[-181,99,17.76,51.7,13.6],[-180,75,34,10,15.4],[-180,124,34,9.1,15.4]]){
      box(x,h*.5,z,w,h,d,w<10?cream:brick)
      if(far)continue
      box(x,h+.12,z,w+.44,.26,d+.42,w<22?slate:harborGround(k).roof)
      siteObjects(k,lod).roof(x,z,h+.249,w+.44,d+.42)
      if(near){
         for(let q=0;q<w-1;q+=3.66)for(let y=2.24;y<h-1;y+=3.68)k.plane(x-w/2+1.97+q,y,z+d/2+.10,1.59,2.16,glass)
         for(let q=0;q<d-1;q+=3.66)for(let y=2.24;y<h-1;y+=3.68)k.plane(x+w/2+.10,y,z-d/2+1.6+q,1.59,2.16,glass,pi/2)
      }
    }
    if(!far){
      box(-55.36,12.25,-89.27,65.5,2.12,12.67,0xafa99d)
      for(let j=0;j<7;j++) box(-141.42-8*cos(j*.26),4.53,50.41-8*sin(j*.26),6,.24,3,cream,j*.26)
    }
 }
 function arrivals(){
    const site=siteObjects(k,lod),lawn=far?0x68793f:harborGround(k).lawn,walkway=far?0xbdb29c:harborGround(k).slab,red=0x8c2f26
    flat(k,[[-131,17.97],[81,16.95],[86,62.2],[-132,61.4]],.051,lawn)
    flat(k,[[63,30],[82,26],[83,-40],[63,-41]],.055,lawn)
    flat(k,[[-132,61.1],[90,61.6],[90,69],[-132,68.51]],.077,walkway)
    flat(k,[[-20,18],[23,18],[23,61.8],[-20,61.8]],.072,walkway)
    flat(k,[[-130,26.52],[82,26.84],[82,30.43],[-130,30.02]],.079,walkway)
    flat(k,[[63,-42],[70,-42],[71,67],[64,67]],window.EllisWaterfront?.walk?.119:.086,walkway)
    box(15.8,.103,45.8,8.91,.064,25.76,lawn)
    box(-12.2,.103,45.8,8.91,.064,25.76,lawn)
    if(far){
       box(1.76,5.72,36.2,11.1,.67,27,0x6b8483)
       return
    }
    if(!window.EllisWaterfront){
    k.rod(46,.044,-82,46,.066,-82,39.41,0xbdb29c,48)
    k.rod(46,.068,-82,46,.11,-82,30.9,0x68793f,48)
    for(let j=0;j<68;j++){
       const a=(j+.5)*tau/68
       if(cos(a)>.94)continue
       box(46+sin(a)*34,.849,-82+cos(a)*34,3.107,1.642,.166,patina,a)
       if(near){
          box(46+sin(a)*34,1.68,-82+cos(a)*34,3.166,.086,.224,0x6c7f78,a)
          for(let t of [0,1])box(46+sin(a)*34,.157+t*1.319,-82+cos(a)*34,3.14,.079,.194,0x576a5d,a)
       }
    }
    }
    const roofGlass=k.shared.ellisCanopy??=new T.MeshStandardMaterial({color:0x688682,transparent:true,opacity:.57,roughness:.28,metalness:.17})
    for(let side of [-1,1]){
       const x=1.76+side*5.95
       box(x,4.51,39.47,.146,.24,25.84,red)
       box(1.76+side*2.94,5.89,39.47,6.61,.061,25.74,roofGlass,0,0,-.43*side)
       for(let i=0;i<9;i++){
          const z=26.71+i*3.2
          box(x,2.28,z,.195,4.52,.188,red)
          box(x-side*2.88,5.88,z,6.84,.214,.195,red,0,0,-.425*side)
          if(!near)continue
          box(x,.41,z,.31,.74,.30,0x694337)
          box(x-side*2.95,4.53,z,6.1,.128,.142,red)
          box(x-side*.57,4.05,z,.105,1.33,.146,red,0,0,-.87*side)
          for(let j=0;j<4;j++)box(x-side*(j*1.28+.68),4.68+j*.284,z,.074,.32+j*.568,.073,red)
       }
       if(near){
          for(let j=0;j<21;j++)box(1.76+side*5.48,.64,41.1+j*1.33,.086,1.15,.081,0x47524e)
          for(let j=0;j<8;j++)box(1.76+side*5.48,.21+j*.139,54.8,.024,.019,27.66,0x485353)
          for(let j=1;j<5;j++){
             const x=1.76+side*j*1.163
             box(x,7.109-j*.528,39.47,.088,.132,25.86,0x852626)
          }
       }else box(1.76+side*5.48,.64,54.8,.087,1.17,27.66,patina)
       box(1.76+side*5.48,1.25,54.8,.11,.078,27.66,brass)
       if(!near)continue
       for(let i=0;i<4;i++){
          const z=30+i*10.17,X=1.76+side*8.81
          k.rod(X,.07,z,X,3.19,z,.081,0x343e3b,8)
          k.rod(X,.10,z,X,.73,z,.139,0x323932,8)
          for(let j=-1;j<=1;j++){
             const x=X+j*.36,y=3.12+.53*(1-abs(j))
             k.rod(X,2.81,z,x,y,z,.053,0x343e3b,6)
             k.sphere(x,y+.13,z,.197,.241,.197,0xf3eddc)
          }
       }
    }
    site.sign(1.76,5.018,52.713,0,5.259,'ELLIS ISLAND','National Museum of Immigration')
    for(let side of [-1,1]){
      for(let j=0;j<4;j++){
        let x=1.76+side*(17.44+j*16.4)
        site.bench(x,59.89,0)
        site.light(x+2.4*side,59.62)
        if(j%2===0)site.trash(x-1.54*side,59.86)
      }
      box(1.76+side*1.87,5.608,52.641,.064,.957,.093,red)
    }
    if(near){
       for(let j=0;j<21;j++){
          const x=-132+j*10.9
          if(abs(x-1.76)<6||abs(x+87.9)<14)continue
          k.rod(x,.02,66.74,x,.95,66.74,.121,0x47565b,8)
          k.rod(x,.849,66.74,x,.972,66.74,.134,0x303631,8)
       }
       if(!window.EllisWaterfront)for(let j=0;j<4;j++){
          const x=66.3+j*.82
          box(x,.13,3.61,.49,.19,3+j*.38,cream)
       }
       if(!window.EllisWaterfront)k.rod(68.6,.09,4,68.6,23.5,4,.092,cream,7)
    }
 }
 function southGround(){
    // Leave the surveyed circulation (the U-road and the garden walks)
    // above the grass. No infill is generated across the ferry basin.
    flat(k,ellisCoast,-.014,far?0x768455:harborGround(k).lawn)
    if(far)return
    const path=harborGround(k).slab
    flat(k,[[78,-45],[95,-42],[105,-29],[103,-14],[98,-19],[83,-31],[78,-31]],.022,path)
    flat(k,[[-187,52],[-136,52],[-137,139],[-195,138]],.004,path)
    flat(k,[[-158,-89],[-112,-89],[-115,12],[-158,11]],.006,path)
    flat(k,[[-160,-43],[-44,-43],[-44,-29],[-160,-29]],.012,path)
    flat(k,[[-98,-108],[-13,-108],[-13,-95],[-98,-95]],.013,path)
    // A seawall path circles the former hospital compound. The clay
    // roofs and the upper floors show above its windbreak.
    flat(k,[[-130,130.4],[87.1,136.6],[86.9,139.55],[-130.2,133.39]],.027,path)
    flat(k,[[83,137.9],[86.6,138.2],[78,337.45],[74.4,337.3]],.025,path)
    flat(k,[[-162,329.04],[78,334.72],[78,337.68],[-162.2,331.84]],.029,path)
    flat(k,[[64,193],[83.21,194],[81.75,197],[63,196]],.034,path)
    flat(k,[[57,261],[80.36,262],[79.81,265],[57,264]],.031,path)
 }
 function windbreak(i){
    const rng=k.rng(3101+i),trees=harborPlants(k,lod,1900+i)
    const row=(x,z,u,v,n,r,drift)=>{
       for(let j=0;j<n;j++){
          const a=x+(u-x)*(j+.33)/n+(rng()-.5)*drift
          const b=z+(v-z)*(j+.33)/n+(rng()-.5)*drift
          if(i===0&&Math.hypot(a-8,b-140)<10)continue
          trees.tree(a,b,r*(.81+.364*rng()))
       }
    }
    if(!i){
       row(-121,139,62,145,16,1.08,2.74)
       row(44,146,72,152,5,.88,2.56)
    }else if(i===1){
       row(76,160,69,266,10,1.17,3.06)
       row(-122,188,42,192,14,.961,3.09)
    }else if(i===2){
       row(-121,248,53,252,15,1.154,2.06)
       row(-153,257,52,262,12,.746,2.41)
    }else if(i===3){
       row(-145,328,69,333,18,1.054,1.49)
       row(-87,318,-58,319,3,.92,.7)
    }else if(i===4){
       if(!window.EllisWaterfront)row(87,19,90,-83,10,.999,3.3)
       if(!window.EllisWaterfront)row(101,7,116,-29,5,.727,3.42)
       row(-111,48,-124,54,3,.896,2.341)
    }else{
       row(32,153,27,181,4,1.017,3.75)
       row(-160,186,-154,199,2,1.017,3.75)
       if(!window.EllisWaterfront)row(9,-33,-15,-110,7,.963,2.64)
    }
    trees.flush()
 }
 if(!far)stage(function warmBrick(){masonry(k,2,mat=>{brick=mat})},function warmLawn(){harborGround(k,0)},
    function warmWalk(){harborGround(k,1)},function warmRoof(){harborGround(k,2)},
    function foliage(){prepareHarborLeaves(k)},harborWall,glazing)
 k.group(b.x,0,b.z,b.ry,()=>{
   stage(southGround)
   for(let j=0;j<ellisEdge.length;j++)stage(function graniteEdge(){shore(j)})
   k.group(1.76,0,1.18,0,()=>stage(main))
   stage(compound,ferryHouse,arrivals,landing)
   if(window.EllisWaterfront)stage(function eastLawn(){
      const ground=far?{slab:0xbdb29c,lawn:0x68793f}:harborGround(k)
      window.EllisWaterfront.build(k,lod,{site:siteObjects(k,lod),
         flat:(points,y,m)=>flat(k,points,y,m),slab:ground.slab,lawn:ground.lawn,granite})
   })
   if(!far){
      stage(function museumGround(){planting(k,lod,true)})
      for(let j=0;j<6;j++)stage(function hospitalGarden(){windbreak(j)})
   }
   stage(function tender(){excursion(k,lod,-89.25,76.92,pi*.5)})
 })
}
window.Landmarks.ellis={bins:['1085964'],lon:-74.039532,lat:40.699133,north:44.4,w:399,depth:255,h:37.51,init:ellisInit,prepareView:(...args)=>hall?.prepareView?.(...args),build:ellis,phased:true,phaseMid:true,walk:ellisWalk,block:ellisBlock}

})()
