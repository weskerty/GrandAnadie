// Charles A. Platt's Lowell Memorial Fountain, west end of Bryant Park.
// The raised Stony Creek granite bowl is 13 ft across. The pedestal has two
// square stages and eight sprays in addition to the jets over the bowl.
// Sources, reference angles and the estimated elevations are in research/bryant.md.
;(()=>{
 'use strict'
 const x=-.42,z=-182.82,pi=Math.PI,tau=pi*2,Q=pi*.5,{abs,sqrt,sin,cos,hypot,min,max}=Math
 const outer=4.877,lip=3.588,level=.458
 const pots=Array.from({length:4},(_,i)=>{
   const a=(i+.5)*Q;return [x+5.267*sin(a),z+5.267*cos(a)]
 })
 function block(X,Z){
   if(hypot(X-x,Z-z)<outer+.21)return true
   return pots.some(([a,b])=>hypot(X-a,Z-b)<.745)
 }
 function walk(X,Z){
   const d=hypot(X-x,Z-z)
   if(d>7.049)return null
   return d<5.386?.079:d<6.696?.061:.042
 }
 function build(k,{texture,face,treeAO}){
  const {T,group:G}=k,phases=k.phases||((...list)=>list.forEach(f=>f())),c=k.shared.lowellDetail||={}
  const clock=k.time||{value:0}
  const frame=k.frame?.().elements||new T.Matrix4().elements
  const heading=new T.Vector2(frame[0],frame[8]),height=frame[13]
  const stone=[.856,.639,.498],granite=[1,.72,.532],moss=[.56,.457,.346],pale=[.948,.878,.803]
  const seal=[.283,.239,.182],dust=[.837,.764,.695],oc=[.395,.293,.237]
  let pink,wave,pool,spray,leaves
  function graniteGrain(){
    let seed=49015
    function speckle(a){
      let s=seed|0
      // Quartz and dark flecks break up the directional pink inclusions.
      for(let j=0;j<a.length;j+=4){
        s=Math.imul(1664525,s)+1013904223|0
        const grain=(s>>>0)/4294967296
        s=Math.imul(1664525,s)+1013904223|0
        const v=139+96*((s>>>0)/4294967296)-(grain<.169?57:0)+(grain>.909?28:0)
        a[j]=v+9;a[j+1]=v;a[j+2]=v-4;a[j+3]=255
      }
      seed=s
    }
    pink=k.paintedSurface?.(c,'pink',320,320,()=>{},speckle,.638)||
      texture('lowellStoneGrain',320,320,g=>{
        const img=g.createImageData(320,320);speckle(img.data);g.putImageData(img,0,0)
      },{roughness:.638},true)
    if(pink.userData.lowell)return
    pink.side=T.DoubleSide;pink.metalness=.025;pink.vertexColors=true
    pink.userData.lowell=true
    pink.map.wrapS=pink.map.wrapT=T.RepeatWrapping
    pink.customProgramCacheKey=()=>'LowellStone'
    pink.onBeforeCompile=sh=>{
      sh.uniforms.bpLevel={value:height+level}
      sh.vertexShader='varying vec3 bpFace;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n bpFace=position;')
      sh.fragmentShader='uniform float bpLevel;varying vec3 bpFace;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
        'vec3 bpn=inverseTransformDirection(normalize(vNormal),viewMatrix);',
        'vec3 bs=abs(bpn);bs*=bs;bs*=bs;bs/=max(.0001,dot(bs,vec3(1.)));',
        'vec3 uvPlate=bpFace*1.183;',
        'vec3 rock=texture2D(map,uvPlate.zy).rgb*bs.x+texture2D(map,uvPlate.xz).rgb*bs.y+texture2D(map,uvPlate.xy).rgb*bs.z;',
        'vec2 veinUV=vec2(bpFace.x+bpFace.z*.324,bpFace.y*1.047-bpFace.z*.851);',
        'float seam=texture2D(map,veinUV*.164).r;',
        'float soft=texture2D(map,veinUV*.043).g;',
        'float drips=texture2D(map,vec2(bpFace.x+bpFace.z,bpFace.y*.036)*.179).b;',
        'float hStone=bpFace.y-bpLevel;',
        'float wet=max(1.-smoothstep(.015,.135,hStone-.071*drips),smoothstep(1.971,2.845,hStone)*(.352+.481*drips));',
        'wet=max(wet,.621*smoothstep(.349,.718,drips));',
        'diffuseColor.rgb*=rock*vec3(1.16,1.055,.993)*(.743+.389*seam+.206*soft)*(1.-.159*wet);'
      ].join('\n'))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.171,wet);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(normal+(.012+.014*wet)*vec3(rock.rb-.396,seam-.45));')
      .replace('#include <opaque_fragment>',[
        '{float bounce=smoothstep(1.77,2.184,hStone)*(1.-smoothstep(2.53,3.16,hStone))*clamp(-bpn.y,.0,1.);',
        ' outgoingLight+=(diffuseColor.rgb+.012)*vec3(.378,.185,.093)*bounce;',
        ' outgoingLight+=vec3(.026,.024,.018)*wet*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);}',
        '#include <opaque_fragment>'
      ].join('\n'))
    }
  }
  // Shared sweep builder. The profiles use absolute local elevations. Colour
  // flags pick out the quirk mouldings, fluted neck and waterline deposits.
  function form(material=pink){
    const P=[],I=[],C=[],U=[],N=[]
    function vertex(x,y,z,tint,l=1,u=0,v=0){
      P.push(x,y,z);C.push(tint[0]*l,tint[1]*l,tint[2]*l);U.push(u,v)
    }
    function faces(n,m,closed=true,reverse=false){
      const base=P.length/3-n*m
      for(let j=1;j<m;j++)for(let h=0;h<(closed?n:n-1);h++){
        const a=base+(j-1)*n+h,b=a-h+(h+1)%n
        if(reverse)I.push(a,a+n,b,b,a+n,b+n)
        else I.push(a,b,a+n,b,b+n,a+n)
      }
    }
    function ring(profile,col=stone,n=52,distort,dx=0,dz=0){
      for(let j=0;j<profile.length;j++){
        const [r,y,v=1]=profile[j]
        for(let k=0;k<n;k++){
          const a=k*tau/n,rad=distort?distort(a,r,y):r
          const w=Array.isArray(v)?v:col,l=Array.isArray(v)?1:v
          vertex(dx+rad*sin(a),y,dz+rad*cos(a),w,l)
        }
      }
      faces(n,profile.length)
    }
    // Parallel transport avoids twisting the ridges as the tangent curves.
    const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
    const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
    // Decorative beads have a single pole at either end. Welding the
    // pinched rings removes sub-millimetre slivers and closes the holes.
    function rail(path,col=stone,n=8,lum=1,poles=false){
      const start=P.length/3
      for(let j=0;j<path.length;j++){
        const [x,y,z,r,t=r,f=1]=path[j],A=path[max(0,j-1)],B=path[min(path.length-1,j+1)]
        a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
        if(!j)b.copy(abs(a.x)>.985?Y:X)
        b.addScaledVector(a,-b.dot(a)).normalize()
        d.crossVectors(a,b)
        if(poles&&j===path.length-1){
          faces(n,path.length-2)
          const end=P.length/3
          vertex(x,y,z,col,.888*lum*f)
          for(let i=0;i<n;i++){
            const q=(i+1)%n
            I.push(start,start+1+q,start+1+i,end-n+i,end-n+q,end)
          }
          return
        }
        if(poles&&!j){vertex(x,y,z,col,.888*lum*f);continue}
        for(let i=0;i<n;i++){
          const u=i*tau/n,p=cos(u)*r,q=sin(u)*t
          vertex(x+b.x*p+d.x*q,y+b.y*p+d.y*q,z+b.z*p+d.z*q,col,(.888+.151*(b.y*cos(u)+d.y*sin(u)))*lum*f)
        }
      }
      faces(n,path.length)
    }
    function bead(x,y,z,w,h,d,col=stone,n=8,tilt=0,lum=1){
      rail([[-1,0],[-.671,.773],[.036,1],[.696,.728],[1,0]].map(([u,v])=>[x+u*h*sin(tilt),y+u*h*cos(tilt),z,w*v,d*v]),col,n,lum,true)
    }
    function emit(){
      if(!I.length)return
      const g=new T.BufferGeometry(),attr=(s,a,d)=>g.setAttribute(s,new T.Float32BufferAttribute(a,d))
      attr('position',P,3);attr('color',C,3);attr('uv',U,2);g.setIndex(I)
      if(N.length)attr('normal',N,3);else g.computeVertexNormals()
      k.add(g,material)
    }
    return {P,I,C,U,N,vertex,faces,ring,rail,bead,emit}
  }
  const curb=(a,r)=>r+(.036-.135*abs(sin(2*a))**5+.072*abs(sin(4*a))**1.5)
  function rim(){
    face(0,.049,0,13.9,13.9,treeAO,0,-Q)
    const {P,I,vertex,ring,rail,emit}=form()
    ring([[5.397,.034,.62],[5.399,.059],[5.331,.081],[4.701,.081,.911]],dust,104)
    // Continue the circular apron to the outer edge of the existing walk
    // grade. Cut radial joints separate the wedge stones from the dark rim.
    ring([[6.693,.035,.429],[6.681,.053,.718],[6.528,.062,.781],[6.493,.052,.463],
           [5.372,.051,.364]],dust,56)
    for(let i=0;i<56;i++){
      const u=i*tau/56+.0011,v=(i+1)*tau/56-.0011,o=P.length/3
      const f=.901+.073*sin(8.05*i+.52)
      for(let a of [u,v]){
        vertex(6.499*sin(a),.06,6.499*cos(a),dust,f)
        vertex(5.401*sin(a),.061,5.401*cos(a),dust,f*.879)
      }
      I.push(o,o+2,o+1,o+1,o+2,o+3)
    }
    ring([[4.884,.067,oc],[4.88,.123,.814],[4.872,.167,.944],[4.824,.204],[4.807,.232,.822],
      [4.784,.291,.692],[4.79,.381,.501],[4.822,.419,.711],[4.864,.438,.771],
      [4.883,.471,.912],[4.886,.513],[4.873,.543],[4.842,.566],[4.786,.581],
      [4.719,.586],[4.655,.582],[4.607,.566],[4.586,.544],[4.579,.499,.774],[4.576,.363,.589]],
      pale,112,curb)
    for(let i=0;i<28;i++){
      const a=i*tau/28
      const p=[[5.346,.081],[4.878,.083],[4.808,.232],[4.79,.383],[4.87,.469],[4.885,.521],
        [4.849,.564],[4.785,.581],[4.714,.584],[4.61,.566],[4.58,.497]]
      rail(p.map(([r,h],j)=>{
        const d=j===0?r:curb(a,r)
        return [d*sin(a),h,d*cos(a),.0065]
      }),i%7===0?oc:moss,4)
    }
    emit()
  }
  function dedication(){
    const plaque=texture('lowellMemorial',640,320,g=>{
      const image=g.createImageData(640,320),p=image.data
      let seed=7723
      for(let i=0;i<p.length;i+=4){
        seed=Math.imul(1664525,seed)+1013904223|0
        const v=((seed>>>0)/4294967296)*47-23
        p[i]=148+v;p[i+1]=119+v;p[i+2]=101+v;p[i+3]=255
      }
      g.putImageData(image,0,0)
      g.scale(640/768,320/384)
      g.textAlign='center'
      // A short section of the east-side memorial. Set the letters in
      // a separate bronze tone from the incised shadows behind them.
      const lines=[
        ['THIS FOUNTAIN COMMEMORATES',62,23],
        ['THE STRONG AND BEAUTIFUL CHARACTER OF',112,24],
        ['JOSEPHINE SHAW LOWELL',177,43],
        ['1843   –   1905',227,30],
        ['SERVANT OF NEW YORK STATE AND CITY',289,23],
        ['IN THEIR PUBLIC CHARITIES',329,22]
      ]
      for(const [s,y,h] of lines){
        g.font='bold '+h+'px Georgia'
        for(const [dy,color] of [[2,'#5f4836'],[-1.3,'#c2ad84'],[0,'#30251b']]){
          g.fillStyle=color;g.fillText(s,384,y+dy,686)
        }
      }
    },{roughness:.534},true)
    face(0,.07,5.976,1.748,.874,plaque,0,-Q)
  }
  function base(){
    const {ring,emit}=form()
    const plinth=(a,r)=>r*(.917/max(abs(sin(a)),abs(cos(a)))+.079-.054*cos(4*a))
    ring([
      [1.129,.249,.631],[1.126,.531,.755],[1.143,.597,.84],
      [1.162,.625],[1.179,.653],[1.165,.687],[1.124,.717,.808],[1.113,.737],
      [1.132,.756],[1.124,.791],[1.081,.83],[1.036,.895],[.982,1.019],
      [.959,1.175],[.961,1.262,.873],[.973,1.272,.724],[.99,1.293,.704],
      [.994,1.322],[1.006,1.361,.818],[1.073,1.409,.593],
      [1.074,1.424,.766],[1.08,1.455],[1.083,1.477],[1.083,1.574],[1.069,1.604],
      [1.049,1.622],[.965,1.626,.713],[.924,1.648,.767],[.904,1.674],
      [.861,1.73],[.844,1.828],[.837,1.971,.991],[.856,2.013,.829],
      [.882,2.05],[.887,2.101],[.856,2.122],[.795,2.148],[.612,2.162]
    ],stone,72,plinth)
    // The fluted neck sits in the shadow of the bowl.
    ring([[.927,2.06,.757],[.936,2.132],[.922,2.176],[.854,2.184,.641],[.864,2.197],
      [.846,2.221],[.733,2.227],[.662,2.318,.852],[.612,2.489,.819],[.618,2.571,.743],
      [.687,2.627],[.737,2.694],[.748,2.791],[.896,2.803]],granite,96,
      (a,r,y)=>r+((y>2.22&&y<2.588)?.019*(1+cos(24*a)):0))
    ring([[.526,2.746,.489],[.707,2.767,.659],[1.066,2.789,.837],[1.338,2.826],
      [1.517,2.871],[1.672,2.935],[1.797,3.009],[1.872,3.104],[1.918,3.222],
      [1.942,3.361],[1.949,3.46],[1.948,3.486,.587],[1.957,3.504,.69],
      [1.978,3.523,.874],[1.984,3.554],[1.971,3.579],[1.931,lip],[1.856,lip],
      [1.827,3.565,.955],[1.812,3.503,.659],[1.786,3.46,.714]],
      granite,88)
    emit()
  }
  function scrolls(){
    const {rail,bead,emit}=form()
    // Pair of volutes, their fluted faces and the bead following the outer
    // moulding. The curving side rails run below the adjacent Neptune mask.
    const path=[
      [.686,1.724,.208,.098],[.735,1.773,.251,.118],[.809,1.753,.264,.179],
      [.872,1.682,.264,.174],[.902,1.551,.244,.165],[.945,1.432,.221,.124],
      [1.062,1.363,.212,.109],[1.19,1.367,.216,.107],[1.261,1.413,.211,.124],
      [1.298,1.405,.181,.099]
    ]
    const hh=[[.62,1.466,.214,.151],[.687,1.668,.239,.164],[.898,1.623,.225,.091],[.956,1.43,.207,.098],[1.237,1.308,.224,.157]]
    for(const set of [hh,path])rail(set.map(([h,r,b,d])=>[0,h,r,b,d]),stone,12)
    for(const s of [-1,1]){
      const outerSpiral=[],innerSpiral=[]
      for(let i=0;i<=15;i++){
        const a=-1.686+i*.436,r=.176-.00948*i
        outerSpiral.push([s*(.24-.0018*i),.804+sin(a)*r,1.729+cos(a)*r,.037-.00107*i])
        innerSpiral.push([s*(.224-.002*i),1.952-sin(a)*.69*r,1.241+cos(a)*.69*r,.027-.00086*i])
      }
      rail(outerSpiral,granite,6,1.05)
      rail(innerSpiral,granite,6,1.087)
      rail([[s*.244,.883,1.866,.029],[s*.237,.913,1.75,.026],[s*.231,.936,1.652,.023],[s*.214,.982,1.528,.021],
        [s*.213,1.073,1.471,.022],[s*.208,1.236,1.464,.024],[s*.231,1.291,1.521,.021]],granite,5)
      rail([[s*.158,.982,1.658,.026],[s*.171,.994,1.713,.031],[s*.197,.941,1.802,.034],[s*.198,.85,1.918,.042],
        [s*.161,.769,1.903,.029],[s*.139,.741,1.901,.017]],stone,6)
      rail([[s*.226,1.841,1.271,.028],[s*.229,1.787,1.158,.027],[s*.223,1.696,1.164,.029],
        [s*.222,1.654,1.298,.023]],granite,5)
    }
    for(let u=-2;u<=2;u++){
      const a=.083*u,t=.03*abs(u)
      rail([[a,.657,1.914-t,.049],[a,.789,1.946-t,.057],[a,.904,1.871-t,.051],
        [a,.937,1.751-t,.048],[a,.944,1.664-t,.027]],granite,6,.961-.031*(u%2))
    }
    rail([[0,1.574,1.113,.259,.182],[0,1.679,1.162,.242,.13],
      [0,1.837,1.113,.226,.103],[0,1.977,1.166,.209,.116],[0,2.067,1.119,.167,.091]],stone,9)
    bead(0,1.956,1.188,.23,.118,.154,stone,9)
    // Neptune's recessed mouth is the origin of each diagonal jet.
    for(const [h,d,w] of [[1.194,1.537,1],[1.919,1.278,.755]])G(0,h,d,0,()=>{
      const relief=form(),head=relief.bead,tress=relief.rail
      head(0,0,0,.157*w,.169*w,.104*w,stone,9)
      for(const s of [-1,1]){
        head(s*.091*w,-.005*w,.057*w,.063*w,.086*w,.064*w,granite,7,s*.217)
        head(s*.053*w,.036*w,.106*w,.043*w,.034*w,.017*w,seal,6)
        head(s*.052*w,.036*w,.121*w,.019*w,.017*w,.013*w,stone,5)
        head(s*.065*w,.071*w,.109*w,.034*w,.066*w,.029*w,granite,7,s*1.296)
        head(s*.047*w,-.052*w,.131*w,.021*w,.058*w,.023*w,granite,6,s*.953)
        for(let j=0;j<3;j++){
          const b=.041*j,u=(.159-.038*j)*s
          tress([[.041*s*w,.171*w,.01*w,.027*w],[u*w,(.136-b)*w,.058*w,.036*w],
            [(u+.022*s)*w,(.049-b)*w,.084*w,.031*w],[u*w,(-.021-b)*w,.051*w,.021*w]],granite,5)
          tress([[(.027+b)*s*w,-.052*w,.087*w,.027*w],[(.022+b)*s*w,-.096*w,.104*w,.026*w],
            [(.043+b*.437)*s*w,-.154*w,.11*w,.019*w],[.028*s*w,-.192*w,.048*w,.007*w]],stone,5)
        }
      }
      head(0,.026*w,.124*w,.026*w,.063*w,.029*w,granite,8)
      head(0,-.006*w,.134*w,.037*w,.029*w,.028*w,granite)
      head(0,-.075*w,.121*w,.043*w,.035*w,.021*w,seal)
      relief.emit()
    })
    emit()
  }
  function garland(){
    const {rail,bead,emit}=form()
    for(const s of [-1,1]){
      const line=[]
      for(let j=0;j<9;j++){
        const t=j/8,d=.829+.081*t*t
        const px=t*.621*s,py=1.779+.151*t*t
        line.push([px,py,d,.022])
        for(const k of [-1,1])bead(px,py+k*.029,d,.019,.047,.028,granite,5,(s*1.117)*k)
        if(j%3===1)bead(px,py,d+.037,.029,.029,.021,stone,6)
      }
      rail(line,stone,5)
    }
    bead(0,1.786,.862,.053,.048,.031,granite,7)
    emit()
  }
  function waveField(){
    if(c.wave){wave=c.wave;return}
    // Small periodic field of unrelated wavelets. Samples drift through one
    // another, while the jets and the falling lip generate radial wave fronts.
    const n=128,r=k.rng(1912),A=new Uint8Array(n*n*4)
    const ux=new Float32Array(n*n),uy=new Float32Array(n*n)
    function layer(arr,size,depth){
      const m=size-1,G=Float32Array.from({length:size*size},()=>r()-.5)
      const s=t=>t*t*(3-2*t)
      for(let v=0;v<n;v++){
        const y=v*size/n,b=(y|0)*size,d=((1+(y|0))&m)*size,g=s(y-(y|0))
        for(let u=0;u<n;u++){
          const x=u*size/n,a=x|0,c=(a+1)&m,f=s(x-a)
          const p=G[b+a]*(1-f)+G[b+c]*f,q=G[d+a]*(1-f)+G[d+c]*f
          arr[v*n+u]+=((1-g)*p+g*q)*depth
        }
      }
    }
    for(const f of [ux,uy]){
      layer(f,8,.491);layer(f,16,.347);layer(f,32,.273);layer(f,64,.195)
    }
    for(let i=0;i<n*n;i++){
      const j=i*4
      A[j]=min(255,max(0,128+ux[i]*296));A[j+1]=min(255,max(0,128+uy[i]*296))
      A[j+2]=r()*255;A[j+3]=255
    }
    wave=c.wave=new T.DataTexture(A,n,n,T.RGBAFormat)
    wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.generateMipmaps=true
    wave.magFilter=T.LinearFilter;wave.minFilter=T.LinearMipmapLinearFilter
    wave.needsUpdate=true
  }
  function water(){
    pool=c.bowl||=new T.MeshStandardMaterial({roughness:.129,metalness:.038,side:T.DoubleSide,color:0x476253})
    if(!pool.userData.lowell){
      pool.name='Lowell • reflected pool'
      pool.userData.lowell=pool.userData.noShadow=true
      pool.customProgramCacheKey=()=>'LowellPool'
      pool.onBeforeCompile=q=>{
        window.CityTowerGlazing?.environment(k,q)
        q.uniforms.bpClock=clock
        q.uniforms.bpOrigin={value:height}
        q.uniforms.bpTurn={value:heading}
        q.uniforms.bpNoise={value:wave}
        q.vertexShader='varying vec3 bpSheet;\n'+q.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n bpSheet=vec3(uv,position.y);')
        q.fragmentShader='uniform float bpClock,bpOrigin;uniform sampler2D bpNoise;uniform vec2 bpTurn;varying vec3 bpSheet;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
        {
          vec2 p=bpSheet.xy;
          float h=bpSheet.z-bpOrigin;
          bool high=h>2.;
          float d=max(.001,length(p));
          vec2 radial=p/d;
          vec2 m=abs(p);
          float hit=distance(m,vec2(2.501)),hit2=distance(m,vec2(2.286));
          float fall=high?abs(d-1.07):abs(d-1.942);
          vec2 uvA=.541*p+vec2(.032,-.061)*bpClock;
          vec2 uvB=mat2(.661,.751,-.751,.661)*p*1.179+vec2(.089,.021)*bpClock;
          vec3 swell=texture2D(bpNoise,uvA).rgb-.5;
          vec3 textureDetail=texture2D(bpNoise,uvB+swell.xy*.053).rgb-.5;
          vec3 cells=texture2D(bpNoise,uvB*2.067+textureDetail.xy*.038).rgb-.5;
          float visibleJet=exp(-hit*2.93)+.684*exp(-hit2*2.831);
          float wakeFall=exp(-fall*3.72);
          float wave=sin(31.*fall-bpClock*6.814+swell.y*2.25+textureDetail.r);
          float waveJet=sin(21.*hit-bpClock*5.914+swell.x*3.8);
          float waveCross=sin(43.6*(d-.053*textureDetail.g)-bpClock*11.131);
          vec2 motion=swell.xy*.132+textureDetail.xy*.141+cells.xy*.119;
          motion+=radial*(wave*.041*wakeFall+waveCross*.013);
          motion+=sign(p)*(m-vec2(2.501))/max(.041,hit)*waveJet*.159*visibleJet;
          motion+=(swell.yy+cells.xy*1.46)*(.062*wakeFall+.207*visibleJet);
          mat2 rt=mat2(bpTurn.x,bpTurn.y,-bpTurn.y,bpTurn.x);
          vec3 wo=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
          vec3 V=vec3(rt*wo.xz,wo.y).xzy;
          vec3 N=normalize(vec3(motion.x,1.,motion.y));
          vec3 R=reflect(-V,N);
          vec3 P=cameraPosition-wo*length(vViewPosition);
          vec3 nw=vec3(N.xz*rt,N.y).xzy,rw=vec3(R.xz*rt,R.y).xzy;
          float graze=pow(1.-clamp(dot(V,N),.0,1.),4.);
          vec3 sky=mix(vec3(.298,.354,.438),vec3(.439,.61,.859),smoothstep(.03,.55,R.y));
          #ifdef TOWER_OPTICS
            vec3 vista=tgVista(P,nw,rw,.816,.421,vec2(length(fwidth(p)),length(fwidth(V))));
          #else
            vec3 vista=sky;
          #endif
          vec2 direction=normalize(R.xz+vec2(.00001,.0));
          float reach=max(0.,R.y/max(.001,length(R.xz)));
          vec2 branch=direction*1.828+p*.047;
          float leaves=texture2D(bpNoise,branch).g;
          float canopy=smoothstep(.25,.58,leaves+abs(direction.x)*.312)*(1.-smoothstep(.226,.693,reach));
          vec3 foliage=mix(vec3(.026,.037,.029),vec3(.259,.356,.126),leaves*leaves);
          vec3 mirror=mix(vista,foliage,canopy*.948);
          // Local reflected geometry is essential here. The granite shaft
          // blocks a narrower angle than the lip above it.
          float t=-dot(p,direction);
          float miss=length(p+t*direction);
          float shaft=t-sqrt(max(.0,1.22-miss*miss));
          float plate=t-sqrt(max(.0,3.923-miss*miss));
          vec3 stone=vec3(.227,.152,.107)*(.89+.478*cells.x);
          bool hitsBowl=length(p+direction*2.837/max(.01,reach))<1.96;
          if(!high&&t>.0){
            if(hitsBowl||miss<1.981&&plate*reach<3.12&&(2.*t-plate)*reach>2.44)
              mirror=stone*(.531+.661*smoothstep(1.012,1.929,miss));
            if(miss<1.138&&shaft*reach<1.834)
              mirror=stone*(.72+.43*smoothstep(.761,1.188,miss));
          }
          if(high)mirror=mix(mirror,sky,.36);
          // Lamps and the warm basin floor refract through the same ripples.
          vec3 down=refract(-V,N,.751);
          vec2 bottom=p+down.xz*.278/max(.018,-down.y);
          float angle=atan(bottom.x,bottom.y);
          float lampArc=abs(fract(angle*2.546479+.5)-.5)*1.542;
          float lightRange=length(vec2(lampArc,length(bottom)-3.883));
          float fixture=1.-smoothstep(.109,.137,lightRange);
          float hot=1.-smoothstep(.075,.091,lightRange);
          float caustic=pow(max(.0,1.-abs(textureDetail.r+swell.g+cells.r*.386)*4.1),5.);
          float attenuation=.597+.407*smoothstep(1.145,2.749,d);
          vec3 bed=mix(vec3(.069,.103,.079),vec3(.267,.284,.179),swell.g*.79+.529);
          bed*=(.87+.263*textureDetail.g+.153*caustic)*attenuation;
          if(!high){
            bed=mix(bed,vec3(.084,.072,.043),fixture);
            bed+=vec3(.486,.366,.127)*(hot+.744*exp(-lightRange*6.672));
          }
          float glitter=max(dot(rw,normalize(vec3(-.383,.837,.409))),0.);
          vec3 water=mix(bed,mirror,.171+.717*graze);
          water+=vec3(.913,.811,.626)*(pow(glitter,627.)*2.74+pow(glitter,17.)*.056);
          water+=min(.051*vec3(1.),outgoingLight*.066);
          float shade=.73+.27*smoothstep(.011,.28,(high?1.858:4.592)-d);
          water*=shade;
          float bubbles=clamp((.394+.81*textureDetail.b+cells.b*.582+.68*cells.x)
            *(.417*wakeFall+.182*wave*wakeFall+1.227*visibleJet),.0,.802);
          outgoingLight=mix(water,vec3(.826,.869,.84),bubbles);
        }
        #include <opaque_fragment>`)
      }
      k.inMotion?.(pool)
    }
    for(const [r,h,n] of [[4.604,level,112],[1.869,lip+.003,88]]){
      const g=new T.BufferGeometry(),p=[0,h,0],u=[0,0],i=[]
      for(let j=0;j<n;j++){
        const a=tau*j/n,d=h===level?curb(a,r):r
        p.push(d*sin(a),h,d*cos(a));u.push(d*sin(a),d*cos(a))
        i.push(0,1+j,1+((j+1)%n))
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
      g.setIndex(i);g.computeVertexNormals();k.add(g,pool)
    }
  }
  function sprayMaterial(){
    spray=c.spray||=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexColors:true})
    if(spray.userData.lowell)return
    spray.userData.lowell=true;spray.userData.noShadow=true
    spray.name='Lowell • arcing streams and spray'
    spray.forceSinglePass=true
    spray.customProgramCacheKey=()=>'LowellSpray'
    spray.onBeforeCompile=q=>{
      q.uniforms.bpClock=clock;q.uniforms.bpNoise={value:wave}
      q.vertexShader='uniform float bpClock; varying vec4 bpStream; varying float bpTime;\n'+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        // Each strip has a physical tangent, constant flight duration and
        // increasing breakup towards the end of the trajectory.
        float bpClass=color.r,seed=color.g,radius=color.b;
        float t=uv.x,side=uv.y;
        vec3 eyeRay=normalize(cameraPosition-position);
        if(bpClass>3.5){
          float flight=fract(seed+bpClock*(1.647+.457*sin(seed*33.57)));
          float reach=(.042+.183*radius)*flight;
          float size=(.004+.016*radius)*(1.-.728*flight);
          float a=seed*147.3;
          vec3 viewRight=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
          vec3 viewUp=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
          transformed+=vec3(cos(a)*reach,4.*flight*(1.-flight)*(.02+.174*radius),sin(a)*reach);
          transformed+=size*(viewRight*uv.x+viewUp*uv.y*(1.+1.62*abs(flight-.5)));
          bpTime=flight;bpStream=vec4(uv,seed,4.);
        }else{
          vec3 orientation=cross(eyeRay,normal);
          vec3 widthAxis=orientation/max(.0001,length(orientation));
          float breakage=t*t*(3.-2.*t);
          float duration=bpClass>2.5?.794:bpClass>1.5?.651:bpClass>.5?.844:1.248;
          float phase=t-bpClock/duration;
          float flare=sin(phase*42.179+seed*181.)+.66*sin(phase*133.74-seed*31.);
          float pressure=sin(bpClock*2.319+seed*71.)*.5+.5*sin(bpClock*4.119+seed*17.3);
          float width=radius*(1.+.261*flare)*(1.+breakage*(bpClass>2.5?.719:1.614));
          vec3 displacement=vec3(sin(phase*84.+seed*111.),.2,cos(phase*46.-seed*73.));
          transformed+=widthAxis*side*width;
          transformed+=displacement*(.001+radius*breakage*1.246);
          transformed.y+=t*(1.-t)*(.04*flare+.247*pressure)*(bpClass<.5?1.:.238);
          bpTime=phase;bpStream=vec4(t,side,seed,bpClass);
        }
      `)
      q.fragmentShader='uniform float bpClock;uniform sampler2D bpNoise;varying vec4 bpStream; varying float bpTime;\n'+q.fragmentShader
      .replace('#include <color_fragment>',`
        // No object-colour multiply. The packed colour attribute is the
        // per-strip seed, class and initial radius.
      `)
      .replace('#include <opaque_fragment>',`
        {
          float t=bpStream.x,v=bpStream.y,seed=bpStream.z,kind=bpStream.w;
          if(kind>3.5){
            float rr=dot(bpStream.xy,bpStream.xy);
            diffuseColor.a=(1.-smoothstep(.16,1.,rr))*(.821-.42*bpTime);
            outgoingLight=vec3(.792,.849,.887)*(.957+.313*sin(51.*seed));
          }else{
            vec3 a=texture2D(bpNoise,vec2(bpTime*1.176,seed*46.+v*.074),-1.051).rgb;
            vec3 b=texture2D(bpNoise,vec2(bpTime*4.831+seed*25.,seed+.066*v),-.758).rgb;
            float reach=smoothstep(.036,.951,t);
            float f=abs(v+(a.r-.5)*(.24+.849*reach));
            float edge=1.-smoothstep(.216,.953,f);
            float cylinder=1.-smoothstep(.176,.761,f);
            float bpGlint=pow(max(0.,1.-abs(f-.54)*1.4),6.);
            float breakup=smoothstep(.271,.794,a.g*.784+b.b*.257+a.r*.072);
            float glint=smoothstep(.582,.89,a.b*.44+b.r*.761);
            vec3 reflected=mix(vec3(.102,.135,.142),vec3(.687,.821,.899),cylinder*.48+.27*a.r+.32*b.b);
            reflected+=vec3(.861,.828,.749)*(glint*.991+bpGlint*.758);
            float factor=kind>2.5?.381:kind>1.5?.383:kind>.5?.399:.312;
            float water=clamp(edge*(.476+breakup*.51)+.181*bpGlint,.0,1.);
            diffuseColor.a=water*factor*(.191+.833*breakup+.293*glint);
            outgoingLight=reflected*.828+.066*reach;
          }
        }
        #include <opaque_fragment>`)
    }
  }
  function jets(){
    const {P,N,I,U,C,emit}=form(spray),rand=k.rng(38611)
    // Tangents are packed in the normal attribute. The camera pivots the
    // strip in the shader, so the same jet works from ground or overhead.
    function strand(angle,r0,r1,y0,y1,lift,radius,kind,n,offset=0){
      const u=sin(angle),v=cos(angle),start=P.length/3,seed=rand()
      for(let j=0;j<=n;j++){
        const t=j/n,r=r0+(r1-r0)*t,h=y0+(y1-y0)*t+4*lift*t*(1-t)
        const delta=y1-y0+4*lift*(1-2*t)
        for(const s of [-1,1]){
          P.push(u*r+v*offset,h,v*r-u*offset)
          N.push(u*(r1-r0),delta,v*(r1-r0))
          C.push(kind,seed,radius);U.push(t,s)
        }
        if(j){
          const i=start+j*2
          I.push(i-2,i-1,i,i-1,i+1,i)
        }
      }
    }
    function foamBurst(a,r,h,count,spread){
      for(let j=0;j<count;j++){
        const b=P.length/3,seed=rand(),dx=sin(a)*r+(rand()-.5)*spread,dy=cos(a)*r+(rand()-.5)*spread
        const size=rand()
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          P.push(dx,h-.012,dy);N.push(0,1,0)
          C.push(4,seed,size);U.push(u,v)
        }
        I.push(b,b+1,b+2,b,b+2,b+3)
      }
    }
    for(let i=0;i<4;i++){
      const a=Q*(i+.5)
      for(const [r0,r1,y0,lift,kind] of [[1.399,3.535,1.862,.791,1],[1.649,3.231,1.119,.49,2]]){
        strand(a,r0,r1,y0,level,lift,.027,kind,19)
        for(let j=0;j<(k.eco?4:7);j++){
          const d=(rand()-.5)*.102
          strand(a+d*.261,r0,r1+d*4.63,y0+d*.28,level,lift+d*1.818,.006+rand()*.0055,kind,14,d)
        }
        foamBurst(a,r1,level,k.eco?37:66,.442)
      }
    }
    for(let i=0;i<(k.eco?21:32);i++){
      const a=i*2.4,w=i%3===0?.481:i%3===1?.982:1.471
      const lift=(2.083-.53*w)*(.831+.381*rand())
      strand(a,.042,w*(.871+rand()*.221),lip,lip+.017,lift,.009+.009*rand(),0,24)
      foamBurst(a,w,lip,4,.216)
    }
    for(let i=0;i<(k.eco?42:79);i++){
      const a=rand()*tau,r1=1.846+.227*rand()
      // The shallow trickle clings to the upper basin before parting.
      if(i%4)strand(a,1.955,r1,3.504,level,.706,.003+rand()*.005,3,11)
      else strand(a,1.866,r1,3.048,level,.602,.005+rand()*.007,3,11)
      foamBurst(a,r1,level,k.eco?1:3,.101)
    }
    emit()
  }
  function shrubs(){
    leaves=texture('lowellBoxwood',512,256,g=>{
      const rand=k.rng(6218)
      function leaf(x,y,d,a,c1,c2,f=.47){
        g.save();g.translate(x,y);g.rotate(a)
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-d*f,-d*.567,.01*d,-d)
        g.quadraticCurveTo(d*f,-d*.716,0,0)
        g.closePath();g.fillStyle=c1;g.fill()
        g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-d*f,-d*.564,.01*d,-d)
        g.lineTo(0,0);g.fillStyle=c2;g.fill()
        g.restore()
      }
      for(let n=0;n<4;n++){
        g.save()
        g.beginPath();g.rect(n*128+1,1,126,254);g.clip();g.translate(n*128+64,247)
        const r1=n===0?['#37501c','#52742c','#6d8935','#8baa4e','#354e2a']:['#2e4e29','#4a623f','#617435','#3d6835','#84a046']
        const flowers=['#ba2859','#831637','#e53d85','#fb93b1','#791b54']
        const violet=['#2b227c','#5651cb','#8789e5','#303ea7','#ddd4fa']
        for(let l=0;l<8;l++){
          let x=(rand()-.5)*29,y=5,d=(l-3.5)*.152
          for(let j=0;j<9;j++){
            const xp=x+14*d+6*(rand()-.5),yp=y-18-rand()*9
            g.beginPath();g.moveTo(x,y);g.lineTo(xp,yp)
            g.lineWidth=4-j*.362;g.strokeStyle=n===1?'#84967c':'#656137';g.stroke()
            x=xp;y=yp
            const i=rand()*4|0
            if(n>=2&&j>6){
              const palette=n===2?flowers:violet
              for(let p=0;p<5;p++)leaf(x,y,11+rand()*6,p*tau/5,palette[i],palette[(i+1)%5],.817)
              g.fillStyle='#e6ad39';g.beginPath();g.arc(x,y,3.4,0,tau);g.fill()
            }else for(const s of [-1,1]){
              leaf(x,y,(n===0?17:26)+12*rand(),d*.3+s*(.497+.9*rand()),r1[i],r1[i+1],n===1?.683:.458)
            }
          }
        }
        g.restore()
      }
    },{side:T.DoubleSide,alphaTest:.387,vertexColors:true,roughness:.946},true)
  }
  function planter(t){
    face(0,.053,0,1.919,1.87,treeAO,0,-Q)
    const {ring,bead,rail,emit}=form()
    ring([[.366,.034,.477],[.382,.072,.514],[.391,.094,.731],[.401,.147],
      [.434,.179],[.431,.202,.742],[.394,.215,.787],[.412,.293],
      [.474,.447],[.522,.541],[.523,.576,.686],[.552,.591,.823],
      [.567,.627],[.561,.671],[.48,.679],[.443,.612,.539],[.441,.558,.438]],
      pale,28)
    for(let i=0;i<4;i++){
      const a=i*Q
      const x=.487*sin(a),z=.487*cos(a)
      bead(x,.444,z,.091,.109,.097,pale,6)
      for(const s of [-1,1]){
        const line=[]
        for(let j=0;j<7;j++){
          const v=j/6,b=a+s*v*pi*.25,y=.411-.092*sin(Q*v),r=.473-.016*v
          line.push([sin(b)*r,y,cos(b)*r,.029])
          bead(sin(b)*r,y+.03,cos(b)*r,.046,.067,.041,dust,5,.541*s)
        }
        rail(line,pale,4)
      }
    }
    ring([[.439,.592],[.013,.603]],seal,20)
    emit()
    const random=k.rng(1867+t),p=form(leaves)
    const sun=[1.03,1.119,.941],shadow=[.711,.758,.779]
    function tuft(a,r,y,w,h,dx,j,tint=sun){
      const u=sin(a),v=cos(a),b=p.P.length/3
      for(const [l,d] of [[-1,0],[1,0],[1,1],[-1,1]]){
        p.vertex(u*(r+d*dx)+v*l*w,y+d*h,v*(r+d*dx)-u*l*w,tint,d?1.19:.543,(j+.5+.486*l)*.25,.011+d*.978)
        p.N.push(u*.42,.82,v*.42)
      }
      p.I.push(b,b+1,b+2,b,b+2,b+3)
    }
    for(let j=0;j<5;j++){
      const h=.646+j*.181,count=19-j*3
      for(let i=0;i<count;i++){
        const a=i*tau/count+j*.863
        const y=h+.117*random()
        tuft(a,.263-.048*j,y,.116+.039*random(),.331+.107*random(),-.093+.053*random(),0,i%3?sun:shadow)
      }
    }
    for(let i=0;i<24;i++){
      const a=i*tau/24
      tuft(a,.362,.628,.149,.163+.229*random(),.077+.064*random(),i%2?2:3,sun)
      tuft(a+.156,.401,.65,.141,-.184-random()*.261,.193,1,shadow)
      if(i%3===1)tuft(a,.523,.453,.092,-.251-random()*.273,.082,1,sun)
    }
    p.emit()
  }
  phases(graniteGrain,waveField,shrubs)
  G(x,0,z,0,()=>{
    phases(rim,dedication,base)
    for(let i=0;i<4;i++){
      G(0,0,0,(i+.5)*Q,()=>phases(scrolls))
      G(0,0,0,i*Q,()=>phases(garland))
    }
    phases(water,sprayMaterial,jets)
  })
  for(let i=0;i<pots.length;i++){
    const [u,v]=pots[i]
    G(u,0,v,i*Q,()=>phases(function lowellUrns(){planter(i)}))
  }
 }
 window.BryantFountain={build,block,walk,centre:[x,z]}
})()
