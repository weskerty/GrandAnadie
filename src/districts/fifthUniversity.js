// University Club, 1 West 54th Street. First and second principal floors
// projected from McKim, Mead & White, plate 132. South is toward +Z.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(x,a=0,b=1)=>min(max(x,a),b)
const x0=-452.697024641,z0=-4814.912552031,turn=.06274657313916199
const W=-55.773,E=-14.318,N=-.253,A=29.991,M=avg(W,E),Q=avg(N,A)
const F=[2.459,14.697],heights=[7.882,7.316],eye=1.655
const [grade,library]=F,lintel=f=>F[f]+heights[f]
const ends=['Main hall','Library'],floors=[1,4]
const X=-42.035,Z=11.226
const lifts=[0,1].map(f=>({
 bank:'University Club',building:'University Club',x:X,z:Z,y:F[f],r:1.12,
 fromFloor:floors[f],toFloor:floors[1-f],name:ends[1-f],duration:2.713,
 deckLabel:'University Club · '+ends[f],landingLabel:'University Club · '+ends[f],
 to:{x:X,z:Z,y:F[1-f],yaw:2.337,pitch:.086,fov:69}
}))
const main=M,door=2.688,tread=.306,rise=.155,apron=A+4*tread
const vestibule=28.682,pedestal=grade-6*rise
const liftRise=(library-grade)/4,step=liftRise/19
const heel=-52.427,toe=-45.835,entry=-43.842,landing=-54.647,total=toe-heel
const ascent=[9.899,7.716],split=avg(...ascent)
const box=[landing,entry,6.55,11.054]
const yLevel=y=>y<avg(grade,library)?0:1
const axis=24.574,spread=5.617,radius=2.416,side=2.754
const alcoves=[-2,-1,0,1,2].map(i=>main+i*spread)
const pf=Array.from({length:7},(_,j)=>main+spread*(j-3))
const pe=Array.from({length:5},(_,j)=>Q+spread*(j-2))
const table=()=>[[],[]],blocks=table(),walls=table(),decor=table()
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function remove(rects,[x,X,z,Z]){
 const out=[]
 for(let [a,b,c,d]of rects){
   if(a>=X||b<=x||c>=Z||d<=z){out.push([a,b,c,d]);continue}
   if(a<x)out.push([a,x,c,d])
   if(b>X)out.push([X,b,c,d])
   if(c<z)out.push([max(a,x),min(b,X),c,z])
   if(d>Z)out.push([max(a,x),min(b,X),Z,d])
 }
 return out
}

const footprint=[[-67.427,-52.817,-30.82,-17.139],[-67.427,-60.149,-17.139,-4.731],
 [-67.427,-54.642,-4.731,1.211],[-54.642,-52.117,-3.224,1.211],
 [-67.427,-49.732,1.211,A],[-49.732,-40.231,N,A],[-40.231,-31.122,6.823,A],[-31.122,E,N,A]]
function inFoot(x,z,r=0){return footprint.some(p=>inside(p,x,z,r))}
function wall(f,x,u,z,v,m=0,y=0,h=heights[f]){
 walls[f].push([x,u,z,v,m,y,h])
 blocks[f].push([x-.178,u+.178,z-.178,v+.178])
}
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.122){
 decor[f].push({kind,x,z,w,d,rot,n,y:F[f]})
 if(clear!==false){
    const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+clear
    const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+clear
    blocks[f].push([x-dx,x+dx,z-dz,z+dz])
 }
}
// Four alternating flights share two plan axes. The nearest landing identifies
// the flight in use, so both directions retain the precise heights of all
// treads while passing above the lobby floor and beneath the library.
function stairs(x,z,y){
 if(!inside(box,x,z))return null
 if(x<landing+.18||z<6.811||z>10.807)return NaN
 let a
 if(x<=heel)a=[1,3]
 else if(x>=toe){
    a=[0,2,4]
    if(x>entry-.212&&abs(y-avg(grade,library))<2)return NaN
 }else{
    const j=z<split?1:0
    if(abs(z-ascent[j])>.809)return NaN
    const t=fit(ceil((j?x-heel:toe-x)*19/total),1,19)/19
    a=[j+t,j+2+t]
 }
 let h=Infinity
 for(let n of a){
    const v=grade+n*liftRise
    if(abs(v-y)<abs(h-y))h=v
 }
 return abs(y-h)<1.47?h:NaN
}
function arrival(x,z){
 if(z<vestibule-6*tread||z>apron+.301||abs(x-main)>2.128)return null
 if(z>=A){
    if(z>=apron)return grade-10*rise-.038*fit((z-apron)/.301)
    return pedestal-rise*fit(floor((z-A)/tread),0,3)
 }
 return pedestal+rise*fit(ceil((vestibule-z)/tread),0,6)
}
function walk(x,z,h=grade+eye){
 const y=h-eye
 if(y<grade+2.9){
    const p=arrival(x,z)
    if(p!==null)return p
 }
 const q=stairs(x,z,y)
 if(q!==null)return Number.isFinite(q)?q:undefined
 if(x<W||x>E||z<N||z>A||!inFoot(x,z))return
 return F[yLevel(y)]
}
function block(x,z,h=grade+eye){
 const y=h-eye,f=yLevel(y)
 if(!f&&z>A-.84&&z<apron+.331&&abs(x-main)<4.34){
    if(abs(x-main)<1.191)return false
    if(abs(x-main)<2.014)return z<apron+.116
    if(abs(x-main)>3.327)return z<A+.377
    return z<A+1.148
 }
 if(!inFoot(x,z,.219))return false
 if(x<W+.626||x>E-.633||z<N+.594||z>A-.642)return true
 const q=stairs(x,z,y)
 if(q!==null)return !Number.isFinite(q)
 if(!f&&abs(x-main)<1.16&&z>26.482)return false
 for(let p of blocks[f])if(inside(p,x,z))return true
 return false
}
function furnish(){
 for(let f=0;f<2;f++){
    // Inner light well and the two vestibules leading to the grand stair.
    wall(f,-43.888,-40.246,9.288,9.608,3)
    wall(f,-43.994,-43.857,6.583,9.197,2)
    wall(f,-40.396,-40.082,7.016,9.53,2)
    wall(f,-40.171,-30.794,6.758,7.119,1)
    wall(f,-31.071,-30.739,7.056,9.395,2)
    wall(f,-30.995,-27.214,9.117,9.464,3)
    wall(f,-55.312,-43.772,6.282,6.581,2)
    wall(f,-55.312,-54.661,6.567,11.222,2)
    wall(f,-55.311,-43.801,11.069,11.364,2)
    blocks[f].push([W,-40.154,N,6.514],[-43.921,-40.201,6.421,9.401],[-30.812,-27.317,N,9.296])
    if(f===1){
       wall(f,-43.961,-43.711,11.189,13.791,1)
       wall(f,-43.961,-43.711,16.131,19.399,1)
       wall(f,-27.417,-27.128,.341,12.968,1)
       wall(f,-27.417,-27.128,15.77,19.319,1)
       wall(f,-27.21,-22.983,9.983,10.281,1)
       wall(f,-20.274,-14.672,9.983,10.281,1)
    }else{
       wall(f,-43.981,-43.716,11.257,13.839,1)
       wall(f,-43.981,-43.716,16.069,25.759,1)
       wall(f,-43.981,-43.716,28.023,29.781,1)
       wall(f,-55.303,-43.894,17.633,17.941,1)
       wall(f,-27.391,-27.079,.239,13.168,2)
       wall(f,-27.391,-27.079,15.711,29.638,2)
    }
 }
 // Enclosed entry and side rooms flank the three-section marble stair.
 for(let s of S){
    let x=main+s*2.192
    wall(0,x-.165,x+.164,25.918,A-.172,2)
    item(0,'statue',main+s*3.417,25.816,.773,.814,0,s<0?1:0)
    item(0,'plant',main+s*4.216,23.553,.714,.657)
    item(0,'lamp',main+s*2.024,22.244,.393,.384)
 }
 wall(0,-43.912,main-1.607,22.471,22.773,1)
 wall(0,main+1.607,-27.294,22.471,22.773,1)
 wall(0,-43.735,-43.256,26.215,26.499,2)
 wall(0,-41.344,main-2.137,26.215,26.499,2)
 wall(0,main+2.137,-27.209,26.215,26.499,2)
 wall(0,-30.542,-30.237,26.345,29.784,2)
 blocks[0].push([main+2.101,-30.309,26.378,A])
 // Each hall has a four-column inner order and paired wall pilasters.
 for(let f of [0,1]){
    for(let x of [-39.599,-30.334])for(let z of f?[11.005,17.73]:[10.868,19.193])item(f,'column',x,z,.746,.745,0,f)
    for(let z of f?[11.258,17.479]:[11.302,18.978]){
       item(f,'lamp',-43.201,z,.361,.384)
       item(f,'lamp',-28.015,z,.361,.384)
    }
    item(f,'hearth',main,7.766,3.24,1.262)
    for(let s of S){
       item(f,'plant',main+2.951*s,7.936,.842,.852)
       item(f,'column',main+2.011*s,7.728,.746,.745,0,f)
    }
    item(f,'chandelier',main,14.466,.01,.01,0,f,false)
    item(f,'lounge',-41.197,16.777,1.515,.792,H,0,.178)
    item(f,'lounge',-29.427,16.866,1.472,.799,-H,0,.188)
 }
 item(0,'check',-50.958,14.467,4.216,1.372,H)
 for(let [x,z,a]of [[-19.136,4.243,-H],[-22.986,4.261,H],[-19.186,25.482,-H],[-22.964,25.571,H]]){
    item(0,'lounge',x,z,2.074,.793,a)
 }
 for(let z of [4.248,25.517]){
    item(0,'table',-21.164,z,.972,.972)
    item(0,'chandelier',-21.164,z,.01,.01,0,1,false)
 }
 for(let j=0;j<5;j++){
    let z=Q+(j-2)*spread
    item(0,'reader',-16.936,z,2.636,.903,H)
    item(0,'chair',-17.968,z+.017,.557,.577,H)
 }
 for(let x of [-25.029,-23.653])for(let z of [10.705,18.833])item(0,'chair',x,z,.557,.577,z<14?0:PI)
 for(let z of [11.537,18.011])item(0,'table',-24.338,z,1.688,.811)
 for(let x of [-52.833,-47.917])for(let z of [20.407,24.474]){
    item(0,'round',x,z,1.221,1.221)
    for(let j=0;j<4;j++){
       const a=j*H
       item(0,'chair',x+.956*sin(a),z+.956*cos(a),.557,.577,a+PI)
    }
 }
 item(0,'check',-29.368,28.615,2.44,.634,PI)
 // Magazine and writing rooms at either end of the upper atrium.
 for(let x of [-52.846,-49.134,-45.978]){
    item(1,'reader',x,12.21,2.338,.721)
    item(1,'chair',x,13.126,.559,.56,PI)
 }
 item(1,'lounge',-52.114,17.752,2.591,.799,PI)
 item(1,'lounge',-47.354,17.754,2.591,.799,PI)
 item(1,'table',-50.584,16.603,.882,.596)
 item(1,'lounge',-22.063,17.646,3.312,.816,PI)
 item(1,'lounge',-22.374,11.933,2.91,.758)
 item(1,'table',-22.164,16.503,1.177,.662)
 item(1,'plant',-17.249,17.526,.788,.781)
 item(1,'reader',-16.527,14.047,3.078,.878,H)
 item(1,'chair',-17.573,14.047,.577,.558,H)
 for(let x of [-24.368,-17.699]){
    item(1,'lounge',x,5.132,3.073,.811,x< -20?H:-H)
    item(1,'plant',x,1.432,.761,.787)
 }
 item(1,'round',-21.17,5.347,1.298,1.297)
 // Library. The five cross-vaults run between the north and south stacks.
 wall(1,-55.396,main-1.613,19.159,19.481,2)
 wall(1,main+1.61,-14.729,19.159,19.481,2)
 for(let i=0;i<6;i++){
    let x=main+spread*(i-2.5)
    for(let s of S){
       item(1,'stack',x,axis+s*3.653,.864,2.652,0,0,.117)
       item(1,'pilaster',x,axis+s*radius,.835,.516)
    }
 }
 for(let [i,x]of alcoves.entries()){
    if(i!==2)item(1,'atlas',x,19.866,4.693,.752)
    for(let s of S){
       if(s===-1&&i===2)continue
       item(1,'reader',x+s*.039,axis+s*3.929,1.714,.633,s===1?PI:0,1,.144)
       item(1,'chair',x,axis+s*3.136,.544,.577,s>0?0:PI)
    }
 }
 for(let s of S){
    item(1,'atlas',main+19.774*s,axis,4.693,.752,s<0?H:-H,1)
    item(1,'urn',main+18.923*s,axis,1.292,.691,s<0?H:-H)
    item(1,'reader',main+s*16.921,axis-3.263,2.627,.863,0,0)
    item(1,'chair',main+s*16.921,axis-2.259,.55,.573,PI)
    item(1,'plant',main+s*18.473,axis+3.257,.652,.617)
    item(1,'round',main+s*16.211,axis+3.019,1.201,1.201)
 }
 for(let [x,n]of [[main-10.244,1],[main-3.461,0],[main+4.173,0],[main+11.692,1]]){
    if(n)item(1,'globe',x,axis,1.037,1.037)
    else{
       item(1,'catalogue',x,axis,2.699,1.165)
       for(let s of S)item(1,'chair',x+s*1.819,axis,.548,.583,s<0?H:-H)
    }
 }
}
furnish()
// Place readers at real chair anchors. The catalog, lounge sofas and the
// globe path stay open, preserving the full length of the nave.
function patrons(f,ids,reading=false){
 const chairs=decor[f].filter(t=>t.kind==='chair')
 return ids.map(i=>{
    const {x,z,rot,y}=chairs[i]
    return reading?[x,z,rot,y,.565,.844]:[x,z,rot,y,.565]
 })
}
const readers=[...patrons(0,[0,2,4],true),...patrons(1,[0,2,3,5,7,9,12],true)]
const diners=patrons(0,[9,11,15,17,21,23])
function vaultStrip(c,x,y,z,w,h,d,s,t,v=.041){
 const {B}=c
 B(x,y,z,w,h,d,s)
 for(let j of S){
    B(x+j*(w*.5-v),y,z+d*.5,v*2,h,v,t)
    B(x,y+j*(h*.5-v),z+d*.5,w-v*4,v*2,v,t)
 }
}
function exterior(d){
 const {a,T,k}=d
 if(a.outer)return
 a.outer=true
 a.outside=new T.MeshStandardMaterial({vertexColors:true,roughness:.731,metalness:.121,side:T.DoubleSide})
 a.carved=a.outside.clone()
 a.carved.userData.ucSpot=1
 const pipe='varying vec3 vG,vGN; varying vec2 vGU;\n'
 function stone(color){
   const m=new T.MeshStandardMaterial({color,roughness:.826,metalness:.007,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'University.milford'
   m.onBeforeCompile=s=>{
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
      const mat3 basis=mat3(.998032,0.,.062705,0.,1.,0.,-.062705,0.,.998032);
      vG=basis*((modelMatrix*vec4(position,1.)).xyz-vec3(-452.697025,18.677707,-4814.912552));
      vGN=basis*mat3(modelMatrix)*normal;vGU=uv;
      #include <project_vertex>`)
     s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q=abs(vGN.y)>.6?vG.xz:vec2(abs(vGN.x)>.5?vG.z:vG.x,vG.y);
       vec2 cell=q/vec2(2.071,.776);
       cell.x+=mod(floor(cell.y),2.)*.5;
       vec2 edge=abs(fract(cell+.5)-.5),slope=fwidth(cell)+.00001;
       slope.x=min(slope.x,slope.y*3.);
       vec2 groove=(1.-smoothstep(vec2(.006),slope*.74+.012,edge))*(1.-smoothstep(vec2(.1),vec2(.57),slope));
       float split=max(groove.x,groove.y);
       float tone=fract(sin(dot(mod(floor(cell),vec2(94.)),vec2(43.741,14.443)))*5153.512);
       vec2 t=q*vec2(3.216,3.537);
       float a=cos(t.x+sin(t.y*1.66)+cos(t.x*.72+t.y*.814));
       float r=sin(t.y*.41+t.x*.848+.672*a+.177*sin(t.y*6.43-t.x*3.37));
       float det=1.-smoothstep(.006,.147,length(fwidth(q)));
       float fleck=det*(.071*pow(abs(r),14.)+.039*a);
       float amount=.646;
       float tint=.973+.057*tone-.413*fleck;
       outgoingLight*=tint*(1.-split*amount)*(.954+.036*cos(vG.y*1.86)+.011*sin(vG.z*33.1+vG.y*27.));
       #include <opaque_fragment>`)
   }
   return m
 }
 a.masonry=stone(0xb8aaa2);a.upper=a.masonry
 a.green=new T.MeshStandardMaterial({color:0x34403b,metalness:.46,roughness:.367,side:T.DoubleSide})
 a.frame=new T.MeshStandardMaterial({color:0x3b3734,metalness:.31,roughness:.452,side:T.DoubleSide})
 a.pale=new T.MeshStandardMaterial({color:0xbfb4ae,roughness:.745,side:T.DoubleSide})
 a.brass=new T.MeshStandardMaterial({color:0xbba072,metalness:.515,roughness:.302})
 a.bulb=new T.MeshBasicMaterial({color:0xffebc4})
 function pane(t){
   const m=new T.MeshBasicMaterial({color:0xffffff,transparent:t===1,depthWrite:t!==1,side:T.FrontSide})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'University.sash.'+t
   m.onBeforeCompile=s=>{
      s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
         vG=(modelMatrix*vec4(position,1.)).xyz;
         vGN=mat3(modelMatrix)*normal;vGU=uv;
         #include <project_vertex>`)
      s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(vGN),v=normalize(cameraPosition-vG),r=reflect(-v,n);
         vec2 p=vec2(abs(n.x)>.6?vG.z:vG.x,vG.y-18.67771);
         vec2 fac=p+vec2(abs(n.x)>.6?r.z:r.x,r.y)*28./(.51+abs(dot(r,n)));
         float height=52.+18.*sin(floor(fac.x/26.)*13.212);
         vec2 grid=abs(fract(fac/vec2(3.39,4.031)+.5)-.5);
         float window=(1.-smoothstep(.221,.26,grid.x))*(1.-smoothstep(.245,.296,grid.y));
         vec3 ref=mix(vec3(.123,.113,.112),vec3(.047,.064,.085),window);
         ref=mix(ref,vec3(.438,.609,.803),smoothstep(height-.39,height+1.437,fac.y));
         float fres=pow(1.-abs(dot(v,n)),3.);
         if(${t===1?'true':'false'}){
            ref=mix(ref,vec3(.26,.267,.278),1.-smoothstep(-7.,1.,fac.y));
            outgoingLight=ref*.81;
            diffuseColor.a=clamp(.256+.413*fres+.148*window,.221,.665);
         }else{
            vec2 uv=vGU;
            float value=fract(sin(floor(p.x-1.)*14.248+floor((p.y-2.13)*.25)*12.541)*1584.);
            float blind=smoothstep(.523,.533,uv.y-value*.431)*.29;
            vec3 room=mix(vec3(.017,.022,.031),vec3(.188,.147,.119),step(.811,value));
            room+=blind*vec3(.093,.096,.112);
            float lamp=smoothstep(.958,.981,cos(8.2*uv.x+3.151*r.x))*smoothstep(.857,.91,uv.y);
            vec3 reflection=mix(room,ref,.274+.45*fres)+vec3(.345,.244,.149)*lamp;
            vec2 mull=abs(fract(uv*vec2(2.,4.)+.5)-.5);
            vec2 dd=fwidth(uv)*vec2(2.,4.);
            vec2 lines=1.-smoothstep(vec2(.019),vec2(.041)+dd*.426,mull);
            float edge=max(lines.x,lines.y);
            edge=max(edge,1.-smoothstep(.017,.032+dd.y*.062,abs(uv.y-.5)));
            vec3 sash=vec3(.017,.015,.016)+.042*vec3(1.,.91,.81)*step(.004,uv.y-.5)*lines.y;
            outgoingLight=mix(reflection,sash,edge*.886);
            
         }
         #include <opaque_fragment>`)
   }
   return m
 }
 a.shop=pane(1);a.sash=pane(0)
 a.clear=new T.MeshBasicMaterial({color:0x8da5ad,transparent:true,depthWrite:false,opacity:.157,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
}
const ivory=0xe2d6b9,bone=0xc3b398,white=0xede4cc,ink=0x171211,coal=0x312824,cream=0xd1bea1
const bronze=[0x96714e,1],gilt=[0xd9ad6e,1],silver=[0xc6c5bb,1],black=[0x3b322c,1]
const luminous=[0xffe3b3,2],flame=[0xffd18a,3],green=[0x224e40,4],ice=[0x9ba9ad,4]
const marble=[0xd9ceaf,5],verde=[0x647463,5],rosso=[0x7a4737,5],onyx=[0x433631,5]
const cotton=[0xd5b996,7],blue=[0x223047,7],red=[0x892726,7],leather=[0x673324,7]
const ebony=[0x361f17,8],oak=[0xa27046,8],walnut=[0x643e27,8],timber=[0x43271b,8],pine=[0x394129,7]
const ceiling=[0xebd3aa,6],parquet=[0xa16c4a,10],book=[0xffffff,12],sienna=[0xa2522c,13],vault=[0xffffff,14]
const interior=`
uniform sampler2D ucAtlas,ucBooks,ucNoise,ucLight,ucSalon;
float ucBand(vec2 q,float w){
  vec2 d=fwidth(q)+.00001;
  vec2 a=(1.-smoothstep(vec2(w),w+d*.86,abs(fract(q+.5)-.5)))*(1.-smoothstep(vec2(.19),vec2(.42),d));
  return max(a.x,a.y);
}
float ucPool(vec2 p){return exp(-dot(p,p));}
vec3 ucFinish(vec3 col){
 vec3 p=vUC;
 vec3 n=normalize(vUCN+vec3(.00001));
 if(!gl_FrontFacing)n=-n;
 float mat=floor(col.r*.5);
 col.r-=mat*2.;
 vec3 eye=normalize(ucBasis*(cameraPosition-ucOrigin)-p),r=reflect(-eye,n);
 float edge=1.-clamp(dot(eye,n),0.,1.);
 vec2 q=abs(n.y)>.5?p.xz:vec2(abs(n.x)>.5?p.z:p.x,p.y);
 float f=ucLevel.x,y=p.y-ucLevel.y,h=ucLevel.z;
 vec2 a=clamp((p.xz-vec2(-56.112,-.819))/vec2(42.667,32.),vec2(.002),vec2(.998));
 vec3 field=texture2D(ucLight,vec2((f+a.x)*.5,1.-a.y)).rgb;
 vec3 noise=texture2D(ucNoise,q*.817).rgb-.5;
 vec3 cloud=texture2D(ucNoise,q*.173).rgb-.5;
 float fiber=noise.x;
 float seam=1.-smoothstep(.018,.568,min(abs(y),abs(y-h)));
 float ao=max(.072,mix(1.,.054+field.g*.981,1.-smoothstep(.046,.783,y)))*(1.-seam*.321*(1.-abs(n.y)));
 float sky=1.-smoothstep(.581,7.047,min(-14.256-p.x,30.034-p.z));
 float stacks=f*smoothstep(18.981,19.651,p.z);
 vec2 pitch=vec2((p.x+35.046)/5.617,(p.z-24.574)/4.832);
 vec2 ring=abs(fract(pitch+.5)-.5);
 float task=ucPool(ring*4.924);
 float lamp=ucPool((p.xz-vec2(-35.046,14.521))/vec2(4.648,4.428));
 float warm=1.-smoothstep(.543,3.664,abs(y-1.584));
 float lampDesk=ucPool((p.xz-vec2(-38.436,24.625))/vec2(1.083,1.246))+ucPool((p.xz-vec2(-30.783,24.621))/vec2(1.191,1.327));
 float ledge=ucPool(vec2(ring.x*4.91,(abs(p.z-24.574)-3.719)*.841));
 float lit=.486+.242*field.r+.348*task*stacks+.315*lamp+.163*warm;
 lit+=stacks*(.446*lampDesk*(1.-smoothstep(1.242,2.712,y))+.372*ledge);
 lit*=1.-.174*stacks*exp(-.661*abs(y-.391));
 float wainscot=(1.-smoothstep(.1,1.3,abs(y-.91)))*.117;
 lit*=1.-wainscot*(1.-abs(n.y));
 vec2 runner=vec2(p.x*7.692,p.z*7.332);
 float weave=(sin(runner.x*4.11+runner.y*4.669)+.614*sin(runner.y*9.771))*(1.-smoothstep(.063,.861,length(fwidth(runner))));
 vec3 light=lit*mix(vec3(.976,.846,.696),vec3(.965,.719,.506),stacks);
 light+=sky*vec3(.191,.229,.301);
 float shade=.773+.217*n.y+.066*n.x+.059*n.z;
 float glint=pow(max(0.,dot(r,vec3(.359,.851,.384))),29.);
 float shine=pow(abs(cos(10.*r.x+7.*r.z+1.276*q.x+.383*cloud.z)),13.);
 float sheen=pow(edge,3.);
 vec3 paint=light*ao*shade;
 vec3 finish=col*paint;
 if(mat>15.5){
    vec3 oil=texture2D(ucSalon,vUCU).rgb;
    float glaze=.012+.013*shine+.017*noise.z;
    finish=oil*vec3(1.217,1.151,1.019)*(.937+.104*field.r+.079*fiber)+vec3(.61,.49,.32)*glaze;
 }
 else if(mat>14.5){
    vec3 earth=texture2D(ucAtlas,vUCU).rgb;
    float pool=pow(max(0.,dot(r,normalize(vec3(.39,.534,.779)))),13.)
              +pow(max(0.,dot(r,normalize(vec3(-.39,.587,-.781)))),16.);
    vec3 metal=vec3(1.26,1.08,.831);
    finish=earth*light*(1.339+.106*noise.x+.226*cloud.z)+metal*(.726*glint+.413*pool+.043*shine+.135*sheen);
 }
 else if(mat<.5)finish=col*paint*(1.+.073*fiber+.033*cloud.y);
 else if(mat<1.5){
    float rib=step(.561,sin(r.x*3.633+7.43*r.z+2.118*p.y));
    finish=col*light*(.291+.416*rib+.711*shine+1.873*glint+.413*sheen+.062*noise.x)+vec3(.329,.263,.174)*shine;
 }
 else if(mat<2.5)finish=col*(1.32+.097*cloud.y);
 else if(mat<3.5)finish=col*(2.506+.669*sin(r.x*5.664+r.z*11.4));
 else if(mat<4.5)finish=col*light*(.739+.257*edge+.493*shine)+glint*.244;
 else if(mat<5.5){
   vec2 t=vec2(q.x+q.y*.687,q.y*.557-q.x*.204);
   float smoke=texture2D(ucNoise,t*.412).z-.5;
   float grain=texture2D(ucNoise,t*1.667).z-.5;
   float rift=cloud.z+smoke*.411+noise.z*.181+grain*.039+.016*cos(7.1*t.x+t.y*4.26);
   float vein=exp(-79.*abs(rift-.036))+.548*exp(-126.*abs(rift+.08));
   float body=.946+.176*noise.z+.192*cloud.z+.146*fiber-.247*grain+.131*smoke;
   finish=col*paint*body+vec3(.154,.133,.092)*vein+.086*sheen+.043*shine;
 }
 else if(mat<6.5){
    vec2 V=abs(fract(q*vec2(.809,.721)+.5)-.5);
    float w=max(V.x,V.y),inner=smoothstep(.255,.272,w);
    float bevel=exp(-84.*abs(w-.328))+.93*exp(-95.*abs(w-.432));
    finish=col*light*(.638+.142*inner+.362*bevel+.091*cloud.z);
 }
 else if(mat<7.5)finish=col*paint*(.974+.303*fiber+.297*cloud.z+.063*weave)+.146*sheen*sqrt(col);
 else if(mat<8.5)finish=col*paint*(.949+.308*noise.y+.186*cloud.z)+(.027+.084*sheen+.063*shine)*sqrt(col);
 else if(mat<9.5){
    vec2 tile=mat2(.707,.707,-.707,.707)*q/1.281;
    float d=dot(abs(fract(tile+.5)-.5),vec2(1.));
    float cut=(1.-smoothstep(.054,.071+fwidth(d)*.363,d))*.741;
    finish=col*light*ao*(.85-.189*ucBand(tile,.0021)+.12*noise.z-.821*cut)+.148*sheen;
 }
 else if(mat<10.5){
    vec2 t=q*vec2(7.23,.651);t.y+=floor(t.x)*.367;
    if(stacks>.5&&abs(p.z-24.574)<1.399){
       t=vec2(q.x+q.y,abs(p.z-24.574)-q.x)*vec2(.411,5.191);
    }
    float oak=.933+.216*noise.y+.141*cloud.z+.118*cos(floor(t.x)*8.698)-.191*ucBand(t,.008);
    finish=col*paint*oak+.084*sheen+.032*shine;
 }
 else if(mat<11.5)finish=col*texture2D(ucAtlas,vUCU).rgb*(.911+.068*fiber+.118*field.r);
 else if(mat<12.5){
    // Casework has a small view-dependent shift behind its front lip.
    vec2 offset=vec2(abs(n.x)>.5?eye.z:eye.x,eye.y)*vec2(.009,.009);
    vec3 b=texture2D(ucBooks,vUCU+offset).rgb;
    float spill=1.038+.272*cos(2.433*q.x)+1.257*exp(-2.232*abs(y-2.173))+.891*exp(-1.876*abs(y-1.731));
    finish=b*light*spill*(1.399+.197*fiber)+.028*sheen+vec3(.081,.058,.032)*exp(-8.42*abs(y-2.326));
 }
 else if(mat<13.5){
    vec2 v=q*1.373;
    vec2 s=abs(fract(v+.5)-.5);
    float flower=abs(length(s)-.169-.075*cos(8.*atan(s.y,s.x)));
    float brocade=1.-smoothstep(.011,.044,flower);
    finish=col*paint*(.916+.191*noise.x+.161*cloud.z)+vec3(.161,.102,.041)*brocade;
 }
 else{
 vec3 fresco=texture2D(ucAtlas,vUCU).rgb;
 float bounce=.884+.468*task+.181*noise.z+.227*cloud.z;
 finish=fresco*light*bounce+.041*sheen;
 }
 return finish;
}
`
function palette(d){
 const {T,k,a,near}=d
 if(a.tiles)return
 const basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 const origin=new T.Vector3(x0,18.677707088,z0)
 const pipe='uniform mat3 ucBasis;uniform vec3 ucOrigin,ucLevel;uniform float ucTime;varying vec3 vUC,vUCN;varying vec2 vUCU;\n'
 function layer(f,part){
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   paint.userData.noShadow=true
   paint.userData.ucDeck=[f,part]
   paint.customProgramCacheKey=()=>'University.rooms.1'
   paint.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{ucOrigin:{value:origin},ucBasis:{value:basis},ucLight:{value:a.shade},ucNoise:{value:a.noise},
        ucAtlas:{value:a.prints},ucSalon:{value:a.salon},ucBooks:{value:a.books},ucLevel:{value:new T.Vector3(f,F[f],heights[f])},ucTime:k.time||{value:0}})
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
        vec4 ucPosition=vec4(position,1.);
        vec3 ucNormal=normal;
        #ifdef USE_INSTANCING
           ucPosition=instanceMatrix*ucPosition;
           ucNormal=mat3(instanceMatrix)*ucNormal;
        #endif
        vUC=ucBasis*((modelMatrix*ucPosition).xyz-ucOrigin);
        vUCN=ucBasis*mat3(modelMatrix)*ucNormal;
        vUCU=uv;
        #include <project_vertex>`)
     s.fragmentShader=pipe+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=ucFinish(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return paint
 }
 function text(f){
   const m=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.236})
   m.userData.noShadow=true
   m.userData.ucDeck=[f,2]
   return m
 }
 a.tiles=ends.map((_,f)=>({frame:layer(f,0),objects:layer(f,1),feature:layer(f,3),letter:text(f)}))
 a.titles=text(-1)
 delete a.titles.userData.ucDeck
}
const labels=['UNIVERSITY CLUB','UNIVERSITY','CLUB','U C','MDCCCXCIX','ANNO','DOMINI','1899',
 'SIGIL HARVARDIANA','SIGIL COLL YALEN','PRINCETONENSIS','PENNSYLVANIENSIS',
 'COLUMBIA NOV EBORACI','SIGILLVM COLLEGII','SIGIL RUTGRENSIS','SIGIL UNIVERSITATIS',
 'SIGIL ACAD NAVALIS','SIGIL ACAD MILITARIS','IN NOVA CAESAREA','NOVI PORT NOV ANGL','1','4','LIBRARY','READING ROOM',
 'RECEPTION','WEST 54TH STREET','MAGAZINE ROOM','WRITING ROOM','CAFÉ','LIFT','HISTORY','PHILOSOPHY']
const prints=[[4,239,522,522],[540,239,232,292],[783,239,232,292],[537,546,478,233],
 [4,777,481,237],[503,797,211,217],[729,797,282,217]]
function plate(i){
 return i<8?[i%4*256+5,floor(i/4)*313+5,246,303]:[(i-8)%3*342+5,626+floor((i-8)/3)*199+5,330,189]
}
function paintAt(c,i,fn){
 const [x,y,w,h]=prints[i]
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
 try{fn(w,h)}finally{c.restore()}
}
function assets(k,a){
 if(a.prints)return
 const {T}=k,rng=k.rng(18991904),coords=new Map()
 // Start decoding the gallery before engraving the reading room. An
 // image load event alone can still leave the entire WebP decode for
 // the first texSubImage2D call on the avenue.
 const gallery=typeof Image!=='undefined'&&new Promise(resolve=>{
   const img=new Image()
   img.decoding='async'
   img.onload=async()=>{
     img.onload=img.onerror=null
     try{await img.decode?.()}catch{} // A loaded image can still draw.
     resolve(img)
   }
   img.onerror=()=>{img.onload=img.onerror=null;resolve(null)}
   img.src='./data/university-art.webp'
 })
 // The real staged painter creates its lattice before executing any
 // deferred panel. Consume the same seeded sequence for a direct build.
 const lattice=[5,11,23,57].map(n=>{
    const a=Float32Array.from({length:n*n},()=>rng()-.5)
    const cell=new Uint16Array(192),next=new Uint16Array(192),mix=new Float32Array(192)
    for(let j=0;j<192;j++){
       const x=j*n/192,i=floor(x),t=x-i
       cell[j]=i;next[j]=(i+1)%n;mix[j]=t*t*(3-2*t)
    }
    return (x,z)=>{
       const i=cell[x],j=next[x],r=cell[z]*n,b=next[z]*n,u=mix[x],v=mix[z]
       return (1-v)*(a[r+i]+u*(a[r+j]-a[r+i]))+v*(a[b+i]+u*(a[b+j]-a[b+i]))
    }
 })
 const board=k.tex(1024,1024,c=>{
   for(let j=0;j<labels.length;j+=8)k.phases(function engraving(){
     c.fillStyle='#fff';c.textBaseline='middle'
     for(let i=j;i<j+8;i++){
        const x=(i%4)*256,y=floor(i/4)*29,t=labels[i]
        c.font='bold 27px Times New Roman'
        const w=min(242,c.measureText(t).width)
        c.fillText(t,x+7,y+15,242)
        coords.set(t,[x+3,y+1,w+9,27])
     }
     if(j+8>=labels.length)k.raster?.(c)
   })
   // Keep the vault and its first two portraits in one raster batch.
   // An intermediate flush rounds their translucent highlights differently.
   for(let i=0;i<4;i++)k.phases(function grotesques(){vaultArt(c,rng,i)})
   for(let i=1;i<7;i++)k.phases(function fresco(){
     mural(c,rng,i)
     if(i===3||i===6)k.raster?.(c)
   })
 })
 board.anisotropy=8
 const books=k.tex(1024,512,c=>{
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)k.phases(function spines(){bindings(c,rng,j,i);k.raster?.(c)})
 })
 books.wrapS=books.wrapT=T.RepeatWrapping;books.anisotropy=8
 const noise=k.tex(192,192,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   for(let j=0;j<192;j+=4)k.phases(function satinGrain(){
     for(let i=j;i<j+4;i++)for(let u=0;u<192;u++){
        const at=(i*192+u)*4,x=u*PI/96,z=i*PI/96
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*87))+13*sin(x*27)
        buf[at+2]=126+135*lattice[0](u,i)+81*lattice[1](u,i)+56*lattice[2](u,i)+36*lattice[3](u,i)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace
 const shade=k.tex(768,288,c=>{
   for(let f=0;f<2;f++)k.phases(function softPools(){
      c.save();c.translate(f*384,0)
      c.fillStyle='#cbcbcb';c.fillRect(0,0,384,288)
      c.beginPath();c.rect(0,0,384,288);c.clip()
      const mark=(x,z,w,d,dark)=>{
        c.save();c.translate((x+56.112)*9,(z+.819)*9);c.scale(w*9,d*9)
        const halo=c.createRadialGradient(0,0,.01,0,0,1)
        halo.addColorStop(0,dark?'rgba(0,0,0,.8)':'rgba(255,244,230,.73)')
        halo.addColorStop(.447,dark?'rgba(0,0,0,.54)':'rgba(255,249,239,.46)')
        halo.addColorStop(1,dark?'rgba(0,0,0,0)':'rgba(255,246,234,0)')
        c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(let {x,z,kind}of decor[f])if(kind==='chandelier')mark(x,z,5.381,5.339,false)
      for(let {x,z,w,d,rot,kind}of decor[f]){
        if(kind==='chandelier')continue
        const r=abs(sin(rot))>.5
        mark(x,z,.44+(r?d:w)*.761,.44+(r?w:d)*.761,true)
      }
      for(let [x,u,z,v]of walls[f])mark(avg(x,u),avg(z,v),.71+(u-x)*.707,.71+(v-z)*.707,true)
      c.restore()
   })
 })
 shade.colorSpace=T.NoColorSpace
 // Display original placeholder paintings while image decoding finishes.
 const salon=k.tex(256,256,c=>{
    k.phases(function fallback(){
       if(typeof c.drawImage!=='function'||!board.image)return
       for(let i=0;i<14;i++){
          const [x,y,w,h]=plate(i),p=prints[i===7?6:i>7?4:1+i%2]
          c.drawImage(board.image,...p,x/4,y/4,w/4,h/4)
       }
    })
 })
 salon.anisotropy=8
 k.phases(function publish(){
   a.salon=salon;salon.needsUpdate=true
   if(gallery)gallery.then(img=>{
     if(!img||a.salon!==salon)return
     salon.image=img;salon.needsUpdate=true
     k.prepare?.queueTexture?.(salon)
   })
   books.needsUpdate=board.needsUpdate=shade.needsUpdate=noise.needsUpdate=true
   a.books=books;a.prints=board;a.locations=coords;a.noise=noise;a.shade=shade
   // Upload the mural atlas while the reading room is still being built.
   k.prepare?.queueTexture?.(board)
 })
}
// A canvas of calf, cloth and vellum spines. Short titles and ribbons
// stay in relief behind separate solid shelf nosings.
function bindings(c,rng,row,strip){
 const shades=['#906043','#d3a969','#7d382d','#c9af84','#613427','#6f8f91','#3f5443','#d6b780',
   '#a26c46','#414035','#785c4a','#b78d5c','#926243','#566464','#8f3432','#dbb981','#e5d3aa','#918668','#985138']
 c.save();c.translate(strip*256,row*128)
 c.fillStyle='#271917';c.fillRect(0,0,256,128)
 let x=2,base=shades[floor(rng()*shades.length)],repeat=0
 for(let j=0;j<38&&x<249;j++){
    let w=min(255-x,7+floor(19*rng()))
    if(!repeat||rng()<.26){base=shades[floor(rng()*shades.length)];repeat=1+floor(rng()*3)}
    repeat--
    let h=81+floor(44*rng())
    const t=rng()<.067?min(.128,(246-x-w)/h):0
    c.save();c.translate(x,124);c.rotate(t)
    c.fillStyle=base;c.fillRect(0,-h,w,h)
    c.fillStyle='rgba(255,242,200,.41)';c.fillRect(1,-h,1.5,h)
    c.fillStyle='rgba(52,26,17,.31)';c.fillRect(w-3,-h,3,h)
    c.fillStyle=rng()<.44?'rgba(29,21,16,.71)':'rgba(255,209,117,.41)'
    c.fillRect(1,-h+14,w-2,17)
    c.fillStyle=rng()<.47?'#ebc78a':'#f5d69f'
    for(let y of [7,11,34,39,h-19,h-7])c.fillRect(.7,y-h,w-1.4,1.21)
    for(let i=0;i<5;i++)c.fillRect(w*.19,-h+16+i*2.774,w*(.36+.311*rng()),.891)
    if(w>15){
       c.fillStyle='rgba(233,195,124,.66)'
       c.fillRect(w*.311,-h+47,w*.36,6)
       c.fillRect(w*.415,-h+44,w*.146,12)
    }
    c.restore();x+=w+1.8+t*h
 }
 const shade=c.createLinearGradient(0,0,0,128)
 shade.addColorStop(0,'rgba(12,7,6,.72)');shade.addColorStop(.217,'rgba(67,37,18,.06)')
 shade.addColorStop(.871,'rgba(35,21,8,0)');shade.addColorStop(1,'rgba(22,14,3,.42)')
 c.fillStyle=shade;c.fillRect(0,0,256,128);c.restore()
}
function art(c){
 const oval=(x,y,u,v,f,t=0)=>{
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,u,v,t,0,tau);c.fill()
 }
 const path=(f,...p)=>{
    c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
 }
 const rim=(r,w,f)=>{
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 const leaf=(x,y,s,a,col)=>{
    c.save();c.translate(x,y);c.rotate(a)
    c.fillStyle=col;c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(s*.4,-s*.41,s*.92,-s*.19,s,0)
    c.bezierCurveTo(s*.69,s*.33,s*.32,s*.23,0,0);c.fill();c.restore()
 }
 return {oval,path,rim,leaf}
}
// Original painted octagon, laurel ring and alternating masks in the spandrels.
function vaultArt(c,rng,job){
 const {oval,path,rim,leaf}=art(c)
 const gold='#f0c985',paper='#f4dab1',ochre='#bb7645',umber='#623722',verd='#406655'
 paintAt(c,0,(w,h)=>{
    c.translate(w*.5,h*.5)
    if(!job){
       c.fillStyle=paper;c.fillRect(-w*.5,-h*.5,w,h)
       for(let j=0;j<8;j++){
          c.rotate(PI/4)
          path(j%2?'#b16a3e':'#684534',-9,72,9,72,22,397,-22,397)
          path(gold,-1,68,1,68,4,397,-4,397)
       }
       for(let [r,t,col]of [[191,21,umber],[191,12,gold],[179,3,ochre],[164,3,verd],[161,3,gold],[143,9,umber],[143,4,paper],[102,22,verd],[86,12,ochre],[72,11,gold],[61,4,umber]])rim(r,t,col)
       oval(0,0,58,58,'#87533e')
       oval(0,0,51,51,'#e5ab5c')
       for(let j=0;j<16;j++){
          c.rotate(tau/16)
          oval(0,31,5,16,j%2?paper:umber)
          oval(1,28,2,13,gold)
       }
       oval(0,0,14,14,umber);oval(0,0,10,10,paper)
       return
    }
    if(job===1){
       for(let i=0;i<48;i++){
          c.rotate(tau/48)
          oval(0,101,4,7,gold)
          leaf(0,191,18,-.718,verd);leaf(0,191,18,.718,verd)
          oval(0,192,4,4,ochre)
          if(i%2)continue
          for(let s of S){
             leaf(0,139,17,-H+s*.549,umber)
             leaf(0,139,14,-H+s*.611,gold)
          }
       }
       return
    }
    if(job===2){
       for(let j=0;j<4;j++){
          c.rotate(H)
          for(let s of S){
             c.save();c.translate(s*131,187);c.rotate(-s*.434)
             path(verd,-35,31,0,-49,35,31,2,23)
             for(let n=0;n<6;n++){
                leaf(5,14-n*6,28+n*2,n*.359-.522,ochre)
                leaf(-5,14-n*6,28+n*2,PI-n*.359+.522,ochre)
             }
             oval(0,-9,14,23,gold)
             oval(0,-11,10,16,paper)
             oval(-4,-14,2,1.7,umber);oval(4,-14,2,1.7,umber)
             oval(0,1,3,1.3,umber)
             for(let k=0;k<6;k++)oval(-13+k*5,-28-.808*cos(k*1.06),4.9,5.3,umber)
             c.restore()
          }
          for(let s of S){
             c.lineWidth=3;c.strokeStyle=ochre;c.beginPath()
             c.moveTo(s*7,208);c.bezierCurveTo(54*s,266,81*s,188,28*s,218);c.stroke()
             for(let i=0;i<7;i++)leaf(s*(18+i*7),222+11*sin(i*.621),12,-H+.832*s,verd)
          }
       }
       return
    }
    for(let i=0;i<1396;i++){
       c.fillStyle=i%2?'rgba(250,231,184,.232)':'rgba(95,56,19,.209)'
       c.fillRect((rng()-.5)*w,(rng()-.5)*h,2+rng()*7,1+rng()*3.215)
    }
 })
}
function mural(c,rng,i){
 const {oval,path,rim,leaf}=art(c)
 paintAt(c,i,(w,h)=>{
    let base=c.createLinearGradient(0,0,w,h)
    base.addColorStop(0,'#a58552');base.addColorStop(1,'#422619')
    c.fillStyle=base;c.fillRect(0,0,w,h)
    if(i===3){
       // Natural Earth 1:110m land outlines, simplified to the 478x233
       // equirectangular plate. The paper and wear are painted locally.
       c.fillStyle='#bb995b';c.fillRect(0,0,w,h)
       const outlines=[
         [179,218,181,220,167,221],
         [78,212,81,212,76,211],
         [72,212,74,212,70,212],
         [108,210,111,210,103,210],
         [148,208,148,210,139,210,143,209,144,206],
         [161,200,157,200,152,204,157,208,157,213,136,216,141,217,135,219,161,224,182,223,199,221,201,220,191,218,216,214,218,211,230,208,276,208,284,205,292,207,315,202,322,205,330,204,332,206,329,210,333,210,356,202,371,204,376,201,398,204,419,201,420,203,466,209,456,215,461,218,451,221,458,224,478,226,478,233,0,233,1,225,49,227,35,225,36,223,31,221,45,220,33,219,29,216,38,217,56,213,106,213,101,210,109,212,121,210,142,212,150,210,148,206,151,202,162,198],
         [149,186,153,187,145,188,140,185,145,186,147,184],
         [432,169,436,169,436,171,433,173],
         [469,169,470,171,466,176,460,176],
         [471,163,474,166,476,165,473,170,471,170,468,161],
         [305,134,302,149,299,150,296,145,297,139,304,132],
         [430,134,433,141,442,149,443,155,438,165,426,166,422,163,423,161,421,162,422,159,420,162,413,157,396,162,392,161,393,157,389,150,391,151,390,146,392,144,401,141,408,134,411,136,414,131,421,132,419,136,424,139,427,138,428,130],
         [383,125,393,127,379,125],
         [441,124,436,124,440,122],
         [417,118,419,121,420,119,431,121,439,130,435,130,431,126,428,129,422,127,422,123,416,122,414,120,417,119,412,118],
         [405,115,398,117,403,117,400,119,403,123,399,120,398,124,398,116],
         [410,115,409,118,408,114],
         [380,124,375,122,366,109,377,116],
         [396,114,393,122,384,118,384,115,394,108,397,109],
         [407,106,406,109,403,106,401,108,403,105,407,104],
         [347,108,345,108,345,104],
         [396,104,395,106,398,102],
         [406,101,405,103,404,100],
         [400,93,402,94,400,97,404,100,399,99,398,95],
         [143,91,148,93,140,93],
         [386,92,383,93,385,90],
         [133,87,141,90,136,91,130,87,126,88],
         [400,87,398,86,401,84],
         [418,72,415,74,415,72],
         [260,67,259,69,256,68],
         [251,63,252,66,250,66],
         [426,68,424,72,413,73,413,76,411,74,423,68,425,63,427,63],
         [430,59,432,60,425,63,425,60],
         [164,51,169,53,169,56,160,55],
         [430,51,431,53,428,55,430,57,428,57,428,46],
         [230,49,228,50,226,47,230,45],
         [36,43,34,42,36,41],
         [235,41,235,44,241,50,231,52,235,47,231,42],
         [126,32,133,34,123,34],
         [220,30,221,32,215,34,207,33,210,32,208,31],
         [138,30,136,29,139,28],
         [7,30,13,31,10,33,0,32,0,27],
         [119,27,123,30,125,26,129,26,131,30,125,30,122,34,115,36,113,40,116,43,130,45,130,48,134,50,133,46,137,44,135,36,142,36,147,37,149,41,153,38,157,44,162,45,165,49,157,52,151,51,145,56,154,53,153,57,160,57,152,60,153,58,150,58,145,61,146,63,140,64,138,68,137,66,138,71,131,76,132,84,125,77,120,77,121,79,113,78,110,80,110,90,116,93,119,89,124,89,121,96,129,97,128,103,130,105,137,105,144,100,144,105,146,101,148,103,157,103,161,108,169,109,173,114,172,117,186,120,193,125,187,134,185,145,177,148,168,161,161,160,164,164,156,167,156,170,153,169,155,172,149,176,152,178,147,182,149,184,145,186,139,184,139,178,141,177,139,177,142,174,142,171,140,172,144,160,146,140,138,135,131,124,133,120,131,119,137,112,135,105,133,107,128,106,123,99,102,93,87,75,87,78,94,86,86,81,82,72,79,72,74,64,73,54,76,54,76,56,76,53,70,51,61,41,45,38,38,40,39,37,27,45,20,46,30,42,30,40,24,41,24,39,19,38,20,35,26,33,16,31,24,31,18,27,31,24,111,29,114,27,111,26,113,23],
         [87,22,94,22,95,24,95,22,99,22,100,25,105,26,103,28,89,28,83,26,90,25,80,24],
         [124,22,136,22,157,30,154,32,149,31,153,34,148,34,151,36,135,33,141,32,143,29,136,26,123,26,119,23],
         [106,21,110,21,111,24,103,23],
         [115,22,111,22,119,21],
         [79,24,72,23,73,20,86,21],
         [108,17,109,19,103,19],
         [95,18,99,19,83,19],
         [315,25,307,23,313,19,330,17,317,20,313,23],
         [113,17,131,18,133,20,116,20,116,18,110,17],
         [381,17,391,18,384,20,386,21,408,21,413,25,425,24,426,22,451,25,453,27,462,26,464,28,465,26,472,26,478,27,478,32,475,33,477,36,456,39,454,41,456,44,447,50,446,43,457,36,447,37,445,40,428,40,418,46,427,48,423,57,408,65,411,68,408,72,405,65,400,66,401,63,395,66,402,69,397,71,401,75,401,80,397,85,386,90,383,88,379,92,384,97,384,101,379,105,372,99,371,105,376,109,377,115,369,106,369,96,364,96,365,94,360,87,354,89,345,97,346,100,342,106,338,100,336,90,327,84,310,82,304,77,303,80,307,85,314,82,318,89,312,95,297,100,285,78,284,81,282,78,291,96,297,100,296,102,307,101,307,103,304,110,290,124,293,136,285,142,286,148,282,150,282,154,275,160,263,161,254,138,257,128,251,119,251,111,247,111,245,108,228,111,223,108,217,101,218,93,216,88,231,70,254,68,252,72,263,77,267,74,277,77,285,76,287,69,278,70,274,65,282,62,294,63,294,61,288,58,291,55,284,59,282,58,284,57,280,56,276,60,277,63,274,65,269,64,271,68,268,69,265,62,256,57,255,59,264,65,261,64,260,67,259,64,250,59,240,63,236,69,227,69,228,60,237,60,233,53,237,54,236,52,251,47,250,43,252,42,252,46,259,47,267,45,268,42,271,43,270,40,278,39,267,38,267,35,273,32,268,31,263,35,264,39,261,40,261,43,256,45,254,40,247,41,246,36,264,26,276,24,294,29,292,31,283,30,288,34,288,32,297,31,297,28,301,29,299,30,310,27,319,28,319,26,331,28,328,25,335,22,337,28,335,31,339,29,336,24,338,22,339,24,347,24,346,21,354,21,355,19],
         [379,15,371,16,373,14],
         [263,13,268,14,260,17,253,13],
         [273,12,275,13,262,13],
         [372,14,360,13,366,11],
         [123,13,125,14,114,15,111,13,113,11],
         [148,9,157,10,137,14,139,15,132,18,120,18,126,16,122,15,126,14,124,13,130,12,117,10],
         [203,8,211,9,197,10,223,11,212,13,215,13,214,17,210,17,213,20,206,23,210,25,205,24,204,26,209,26,188,31,182,35,181,39,170,34,167,30,171,26,166,26,171,25,165,24,166,22,163,20,147,18,144,17,150,16,142,15,152,14,149,13,159,10,180,11,177,10]
       ]
       c.lineWidth=.87;c.strokeStyle='#543e2c'
       for(let p of outlines){
          c.fillStyle='#786d40';c.beginPath();c.moveTo(p[0],p[1])
          for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1])
          c.closePath();c.fill();c.stroke()
       }
       for(let j=0;j<521;j++){
          c.fillStyle=j%2?'rgba(246,207,139,.16)':'rgba(77,48,23,.13)'
          c.fillRect(rng()*w,rng()*h,rng()*13+.34,rng()*5+.37)
       }
       c.fillStyle='#49372b';c.font='10px Times New Roman'
       for(let [u,v,t]of [[235,69,'EUROPA'],[228,122,'AFRICA'],[324,82,'ASIA'],[89,74,'AMERICA'],[172,115,'ATLANTIC'],[390,131,'PACIFIC']])c.fillText(t,u,v)
       for(let n=0;n<24;n++){
          c.fillStyle='rgba(59,33,18,.5)';c.fillRect(w*n/24,0,.977,h)
          if(n<12)c.fillRect(0,h*n/12,w,.882)
       }
    }else if(i<=2){
       // Portrait painted for the alcove, without a named sitter.
       const x=w*.5+(i===1?-11:13),y=h*.38
       oval(w*.49,h*.437,88,116,'#674328')
       oval(w*.476,h*.647,87,89,'#392614')
       path(i===1?'#241f20':'#322919',8,h,25,193,x,143,w-26,186,w-7,h)
       path('#e1be8d',x-27,y+33,x+23,y+32,x+13,y+78,x-13,y+77)
       oval(x,y,31,45,'#d19561',-.18)
       oval(x-11,y-4,28,36,'#e3b581',.281)
       for(let j=0;j<13;j++)oval(x+34*cos(PI*j/12),y-6-39*sin(PI*j/12),12,16,i===1?'#b9a181':'#382519',.3)
       for(let s of S){
          oval(x+12*s-5,y-8,5.8,2,'#5c3522')
          path('#875332',x+s*29,y+43,x+s*9,y+78,x+s*33,y+137,x+s*57,y+67)
       }
       oval(x-7,y+18,11,2,'#7e4024')
       path('#ebd6ad',x-19,166,x+12,165,x+25,215,x-23,204)
    }else if(i===4){
       c.fillStyle='#a2a489';c.fillRect(0,0,w,h)
       for(let j=0;j<56;j++)oval(w*rng(),h*.452*rng(),14+47*rng(),7+26*rng(),'rgba(250,212,172,.24)')
       for(let j=0;j<4;j++){
          let y=112+j*24
          path(['#7d806e','#8b7049','#6c5744','#453a2b'][j],0,h,0,y,w*.22,y-44*rng(),w*.47,y+27*rng(),w*.79,y-53*rng(),w,y,w,h)
       }
       for(let x of [18,47,372,389,422,451])for(let j=0;j<19;j++)oval(x+(rng()-.5)*52,63+rng()*81,13,17,'rgba(68,64,30,.63)')
       for(let j=0;j<10;j++){
          let x=111+24*j
          c.fillStyle='#d9b67e';c.fillRect(x,69,12,78)
          c.fillStyle='#e9cca1';c.fillRect(x-3,63,18,11)
       }
       path('#e5c18a',93,65,229,28,356,65)
       path('#996c42',115,59,229,37,331,59)
    }else{
       // Allegories in the spandrels and a warm marble relief.
       c.translate(w*.5,h*.53)
       for(let s of S)for(let j=0;j<19;j++)leaf(s*(71+6*sin(j*.5)),78-j*8,26,s>0?-.548:PI+.548,j%2?'#c7a261':'#71693a')
       oval(0,-56,19,23,'#d8ac78')
       path('#e2be84',-19,-38,16,-37,52,67,13,53,-19,68,-41,63)
       for(let j=0;j<6;j++)path(j%2?'#813e2a':'#c69363',-17+j*6,-31,-42+j*13,63,-25+j*16,59)
       for(let s of S)path('#ddad79',s*15,-36,s*52,-75,s*56,-63,s*25,-18)
    }
    for(let j=0;j<536;j++){
       c.fillStyle=j%2?'rgba(232,206,157,.16)':'rgba(73,34,13,.134)';c.fillRect((rng()-(i>4?.5:0))*w,(rng()-(i>4?.5:0))*h,rng()*7,rng()*4)
    }
 })
}
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,7,4)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    if(f<0){paint=f===-2?a.carved:a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.feature:detail?layer.objects:layer.frame
    letter=layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=paint===a.outside||paint===a.carved?0:s[1]??0
    if(g.ucColor===col&&g.ucFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.ucColor=col;g.ucFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    let m=r<.043&&n<=8?-n:n
    if(!cylinders.has(m))cylinders.set(m,new T.CylinderGeometry(1,1,1,n,1,m<0))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(m),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)||(()=>{throw Error('University label '+t)})()
    image(x,y,z,w,h,u/1024,v/1024,(u+L)/1024,(v+H)/1024,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0,rx=0){
    const [u,v,a,b]=i<10?prints[i]:plate(i-10)
    image(x,y,z,w,h,u/1024,v/1024,(u+a)/1024,(v+b)/1024,[0xffffff,i<10?11:16],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items,draw,name=''){
 const item=items[0]
 d.k.instanceSet('University Club · '+(name||ends[f]+' · '+item.kind),items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   if(draw)draw(model)
   else furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['chair','reader','lounge','lamp','plant','stack','pilaster','atlas','column','round','table'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=[it.kind,it.n,round(it.w*4),round(it.d*4)].join('.')
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())if(items.length>=3)k.phases(function caseCopies(){copies(d,f,items)})
 else others.push(...items)
 for(let j=0;j<others.length;j+=4)k.phases(function salon(){
   for(let m=j;m<min(others.length,j+4);m++)furniture(d,others[m],f)
 })
}

const levelBase=[.391,14.439,25.791],spring=[7.803,20.416,32.592],maxY=[14.353,25.741,37.831]
function placeBay(d,east,i,cb){
 const side=east?pe:pf,u=side[i],offset=i-(side.length-1)/2
 if(east)d.G(E,0,u,H,()=>cb(-offset))
 else d.G(u,0,A,0,()=>cb(offset))
}
function frontBay(d,east,i,f){
 const {c,a,near,far}=d,{B,R,arc,O,fan,image,slab}=c
 c.use(-1)
 placeBay(d,east,i,offset=>{
    let maxOffset=east?2:3
    const entry=!east&&!offset&&!f
    const left=offset===-maxOffset?(east?(A-N)*.5:main-W)-abs(offset)*spread:spread*.5
    const right=offset===maxOffset?(east?(A-N)*.5:E-main)-abs(offset)*spread:spread*.5
    const r=entry?1.666:f===1?1.348:f===2?1.221:1.327
    const h=spring[f],b=levelBase[f],t=maxY[f],sill=f===2?26.014:f===1?14.852:2.609
    const w=left+right,x=(right-left)*.5
    const tile=a.masonry
    const wall=(x,y,w,h)=>B(x,y,-.303,w,h,.559,tile)
    if(!f){
       if(!entry){
         wall(x,.429,w,2.669)
         B(x,1.96,-.176,w,.436,.651,a.pale)
         B(x,2.384,-.097,w,.393,.821,a.pale)
         const extra=abs(offset)===maxOffset?.041:0
         B(x+extra*.5*Math.sign(offset),2.641,-.101,w+extra,.139,.902,0xc1b5ad)
         B(0,1.136,.021,1.875,.737,.127,a.frame)
         if(near)for(let j=-7;j<=7;j++)B(j*.119,1.138,.097,.043,.721,.068,0x5b5146)
       }else{
          for(let [u,s]of [[left,-1],[right,1]])wall(s*(u+r)*.5,.998,u-r,3.214)
       }
    }else B(x,avg(b,sill),-.297,w,sill-b,.554,a.pale)
    const y=f<2?(f===1?23.315:10.873):35.479
    if(far){
       wall(x,avg(sill,t),w,t-sill)
       B(0,avg(sill,h),.04,2*r,h-sill,.083,a.sash)
       fan(0,h,.107,r,a.sash,12)
       if(f<2)B(0,y+.656,.021,1.369,1.488,.107,a.sash)
       return
    }
    for(let [u,s]of [[left,-1],[right,1]]){
       wall((u+r)*.5*s,avg(sill,y),u-r,y-sill)
       B(s*(r+.102),avg(h,sill),.091,.261,h-sill,.284,a.pale)
       B(s*(r+.248),avg(h,sill),.054,.079,h-sill,.133,0x90877e)
       if(near&&f<2)B(s*(r-.043),avg(h,sill),-.218,.131,h-sill,.133,a.frame)
       if(abs(offset)===maxOffset&&s===Math.sign(offset)){
          B(s*(u-.488),avg(sill,t),.066,.981,t-sill,.287,tile)
          B(s*(u-.879),avg(sill,t),.176,.099,t-sill,.13,a.pale)
       }
    }
    // The voussoirs surround a genuine semicircular reveal. Each
    // spandrel is continuous up to the next uninterrupted course.
    for(let j=0,n=near?16:10;j<n;j++){
       let v=PI*j/n,u=PI*(j+1)/n,x=r*cos(v),q=r*cos(u),a=h+r*sin(v),b=h+r*sin(u)
       slab([x,a,-.023],[q,b,-.023],[q,y,-.023],[x,y,-.023],tile)
       if(near)slab([x,a,-.584],[x,y,-.584],[q,y,-.584],[q,b,-.584],f===1?0x624238:0xd8c6a5)
    }
    arc(0,h,.088,r,r+.187,.287,a.pale,near?19:10)
    arc(0,h,.041,r+.204,r+.288,.133,0x988c81,near?17:10)
    if(!entry){
       const m=f<2&&near?a.shop:a.sash
       image(0,avg(sill,h),-.357,r*2,h-sill,0,0,1,1,m)
       fan(0,h,-.353,r,m,16)
       B(0,h,-.236,2*r,.172,.193,a.frame)
       if(near&&f<2){
          arc(0,h,-.266,r-.1,r+.043,.246,a.frame,18)
          for(let j=1;j<6;j++)R(0,h,-.205,(r-.038)*cos(j*PI/6),h+(r-.038)*sin(j*PI/6),-.205,.029,a.frame,6)
          for(let j of S)B(j*.121,avg(sill,h),-.231,.073,h-sill,.173,a.frame)
          B(0,h-.389,-.214,r*1.984,.133,.213,0x211e1a)
          if(f===1){
             B(0,avg(sill,h)-.283,-.212,r*2,.078,.152,a.frame)
          }else{
             B(0,avg(sill,h)-.481,-.217,r*2,.054,.148,a.frame)
             if(east||abs(offset)>1){
                const ext=east?[3.641,2.179,2.793,3.739,1.804][i]:abs(offset)>2?2.091:1.149
                B(0,h-ext*.5-.48,-.118,r*1.936,ext,.087,0x514241)
                B(0,h-ext-.482,-.113,r*1.963,.08,.115,0x372e2c)
             }
          }
       }
    }
    wall(x,avg(y,t),w,t-y)
    if(f<2){
       let split=!offset&&!entry
       if(!entry)for(let j of split?[-1,1]:[0]){
          let w=split?1.117:1.439,p=j*.932,h=f===0?1.661:1.244,z=f===0?12.153:24.159
          image(p,z,.047,w,h,0,0,1,1,a.sash)
          B(p,z-h*.5-.083,.082,w+.174,.134,.22,a.pale)
          if(!f&&!far){
             if(near){
                for(let i=0;i<8;i++){
                   let t=i*PI/8,q=t+PI/8,k=w*.5+.023
                   let x=p+k*cos(t),u=p+k*cos(q),v=.091+.44*sin(t),b=.091+.44*sin(q),y=z-h*.5
                   R(x,y+.788,v,u,y+.788,b,.026,a.green,5)
                   R(x,y+.031,v,u,y+.031,b,.036,a.green,5)
                   B(x,y+.403,v,.027,.761,.029,a.green)
                   slab([x,y,.029],[x,y,v],[u,y,b],[u,y,.029],0x464237)
                }
             }else{
                B(p,z-h*.5+.012,.204,w+.132,.099,.48,a.frame)
                B(p,z-h*.5+.669,.425,w+.122,.051,.117,a.frame)
             }
          }
       }
    }else B(0,35.436,.141,1.481,.182,.377,a.pale)
    if(!near||f>1||entry)return
    // Interior reveals use timber on the library level, travertine below.
    c.use(f,false)
    const v=F[f],u=lintel(f),m=f?oak:marble
    if(!f&&(east||abs(offset)>1)){
       const ext=east?[3.641,2.179,2.793,3.739,1.804][i]:abs(offset)>2?2.091:1.149
       B(0,h-ext*.5-.484,-.478,r*1.951,ext,.039,cotton)
       B(0,h-ext-.486,-.493,r*1.975,.043,.091,bronze)
    }
    for(let [p,s]of [[left,-1],[right,1]]){
       B((p+r)*.5*s,avg(v,u),-.629,p-r,u-v,.108,f?walnut:cream)
       B(s*(r+.021),avg(v,h),-.676,.139,h-v,.279,m)
       B(s*(r+.147),avg(v,h),-.671,.091,h-v,.199,bronze)
       B((p+r)*.5*s,v+.233,-.691,p-r,.442,.224,walnut)
    }
    for(let j=0;j<15;j++){
       let p=PI*j/15,q=PI*(j+1)/15,m=r*cos(p),n=r*cos(q)
       slab([m,h+r*sin(p),-.696],[m,u,-.696],[n,u,-.696],[n,h+r*sin(q),-.696],f?walnut:cream)
    }
    arc(0,h,-.597,r-.03,r+.124,.305,m,18)
    B(0,sill,-.486,r*2+.166,.164,.488,m)
    c.use(-1)
 })
}
function trimStone(d,east){
 const {c,a,near,far,G}=d,{B,R,O,band,jewel,slab}=c
 c.use(-1)
 G(east?E:M,0,east?Q:A,east?H:0,()=>{
    const w=east?A-N:E-W
    for(let [h,u,z,p]of [
       [14.007,.184,.482,1],[14.199,.196,.681,0],[14.409,.212,.781,1],[14.547,.083,.827,0],
       [25.513,.117,.454,1],[25.668,.194,.593,0],[25.874,.161,.761,1],[26.014,.123,.818,0],
       [35.982,.135,.479,0],[36.451,.714,.751,1],[36.906,.174,.969,0],
       [37.719,.148,1.281,0],[37.899,.229,1.618,1],[38.118,.19,1.832,0],[38.301,.121,1.948,1],[38.459,.189,1.682,0]]){
       if(far&&u<.2)continue
       const v=east?w+.12:w+z*1.779
       B(0,h,z*.5-.117,v,u,z+.126,p?0xa09288:a.pale)
    }
    if(far)return
    for(let i=0,n=round(w/1.387);i<n;i++){
       let x=w*((i+.5)/n-.5)
       B(x,37.361,.636,.618,.53,1.242,a.pale)
       B(x,37.059,.42,.511,.418,.774,0xa39487,0,.324)
       B(x,36.471,.716,.451,.488,.171,0xb4a89a,0,0,.7854)
       if(near){
          for(let p of [-1,0,1])B(x+p*.157,37.342,1.278,.09,.173,.118,0x8f8378)
          B(x,37.533,1.224,.687,.092,.255,0xb9aa9b)
       }
    }
    for(let i=0,n=round(w/.4);i<n;i++){
       let x=w*((i+.5)/n-.5)
       B(x,37.618,1.163,.187,.19,.572,0xc0b3a6)
       if(near)for(let v of [13.763,25.285])B(x,v,.137,.139,.263,.368,0xc3b8ae,0,.23)
    }
    // The Fifth Avenue balcony covers three bays, the W54 face has three
    // smaller runs and a separate projection above the entrance shield.
    for(let [x,w,h]of east?[[0,16.479,14.568]]:[[0,7.127,14.566],[-spread*2,3.461,14.566],[spread*2,3.461,14.566],[0,5.571,26.008]]){
       B(x,h,.762,w,.245,1.872,a.pale)
       B(x,h-.211,.681,w-.19,.182,1.696,0x99897c)
       for(let t of [.189,.293,1.11,1.203])B(x,h+t,1.606,w,.061,.099,a.green)
       const count=round(w/.951)
       for(let j=0;j<count;j++){
          const u=x+w*((j+.5)/count-.5)
          B(u-.443,h+.707,1.627,.044,.914,.069,a.green)
          B(u,h+.701,1.612,.036,.896,.044,a.green)
          if(near){
             c.arc(u,h+.711,1.625,.311,.359,.053,a.green,14,0,tau)
             for(let s of S)for(let r of S)B(u+s*.262,h+.697+r*.233,1.651,.036,.455,.051,a.green,0,0,s*r*-.855)
             B(u,h+.711,1.661,.196,.196,.073,a.green,0,0,.785)
          }else B(u,h+.681,1.61,.7,.062,.049,a.green)
       }
       for(let s of S)for(let h0 of [.24,1.183])B(x+s*(w*.5-.036),h+h0,.788,.073,.068,1.685,a.green)
       const n=ceil(w/2.867)
       for(let j=0;j<n;j++){
          const u=x+w*((j+.5)/n-.5)
          B(u,h-.568,.481,.374,.729,1.407,a.pale,0,.521)
          B(u,h-.485,.737,.535,.273,1.427,0xbcac9b)
          if(near){
             R(u-.191,h-.676,.982,u+.191,h-.676,.982,.211,0xa89b91,9)
             for(let s of S)B(u+s*.196,h-.504,1.207,.083,.223,.121,0xd1bfb2)
          }
       }
    }
    // Flag projected on either principal axis.
    const y=east?15.071:21.631
    R(0,y,.623,0,y+5.765,5.623,.049,a.green,9)
    O(0,y+5.791,5.663,.109,.125,.12,0xa28c61)
    const point=(i,j)=>[.052*i+.151*sin(.583*j+.619*i),y+5.733-.168*i-.259*j,5.612-.149*i+.051*j+.091*cos(i)]
    if(near){
       for(let i=0;i<13;i++)for(let j=0;j<15;j++){
          let col=east?(i<6&&j<6?0x1a2c54:i%2?0xe7e1d7:0xb82e36):0x1a355f
          slab(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col)
       }
       if(east)for(let i=0;i<6;i++)for(let j=0;j<5;j++)jewel(...point(i+.5,j+.5),.046,.041,.042,0xffefd7)
       else O(...point(6.5,6),.125,.379,.446,0xb8a67f)
    }else slab(point(0,0),point(13,0),point(13,15),point(0,15),east?0x9c373b:0x1c3152)
 })
}
function shields(d,east){
 const {near,far,c,G,a}=d,{B,R,slab,band,O,arc,jewel,text}=c
 if(far)return
 c.use(-1)
 G(east?E:M,0,east?Q:A,east?H:0,()=>{
    for(let f of [0,1]){
       const n=east?4:6,h=f?24.213:12.414
       for(let j=0;j<n;j++){
          if(!east&&!f&&(j===2||j===3))continue
          const x=(j-(n-1)*.5)*spread,i=((east?[5,8,9,7,4,1,0,2]:[4,1,0,0,0,2,5,7,6,3,5,7])[j+f*n])
          B(x,h,.018,1.82,1.542,.113,0xa99b92)
          B(x,h-.932,.027,1.872,.302,.174,a.pale)
          if(!near){
             B(x,h,.133,.738,.821,.148,a.pale)
             continue
          }
          c.use(-2)
          for(let s of S){
             B(x+s*.865,h,.095,.056,1.513,.086,0x88786d)
             B(x,h+s*.746,.108,1.682,.072,.082,0xd2c5b7)
          }
          let left=[x-.506,h+.62,.325],right=[x+.506,h+.62,.325]
          let low=[x,h-.655,.397]
          for(let s of S){
             let corners=[s<0?left:right,[x+s*.411,h-.243,.381],[x+s*.274,h-.492,.397],low]
             for(let k=0;k<3;k++){
                 const p=corners[k],q=corners[k+1]
                 slab(p,q,[x,h-.223,.448],[x,h+.589,.407],a.pale)
                 R(...p,...q,.036,0x908074,5)
                 const u=x+s*(.641-.052*k),v=h+.269-.301*k
                 B(u,v,.204,.16,.337,.164,0xbeb1a3,0,.343,s*(.507+.218*k))
                 jewel(u+s*.092,v+.071,.269,.093,.111,.071,0x796a5c)
             }
          }
          if(!(i%3)){
             for(let j=-2;j<=2;j++)B(x+j*.123,h+.041,.458,.058,.537,.054,0x968171,0,0,j*.411)
             O(x,h+.22,.477,.155,.15,.078,0xcbbcaa)
          }else if(i%3===1){
             for(let s of S)B(x+s*.141,h+.116,.451,.235,.414,.071,0x9a8a7c,0,s*.284)
             B(x,h+.071,.47,.064,.538,.076,0xb7a89a)
             jewel(x,h-.259,.463,.176,.115,.11,0xb5a080)
          }else{
             B(x,h+.154,.473,.682,.124,.101,0x84796c)
             B(x,h+.053,.476,.114,.726,.105,0x8b7964)
             for(let s of S)jewel(x+.211*s,h-.098,.462,.08,.116,.079,0x897766)
          }
          text(8+i,x,h-.922,.119,1.621,.181,0,0x5b5353)
          c.use(-1)
       }
    }
 })
 if(near){
    const n=east?5:7,t=[]
    for(let f of [0,1,2])for(let i=0;i<n;i++){
       if(!f&&!east&&i===3)continue
       t.push({x:east?E:pf[i],z:east?pe[i]:A,rot:east?H:0,f})
    }
    for(let f of [0,1,2])copies(d,-2,t.filter(p=>p.f===f),d=>{
       const {B,R,O,jewel}=d.c
       const h=spring[f]+(f===1?1.348:f===2?1.221:1.327)
       B(0,h+.346,.137,.583,.681,.349,0xb8aba1)
       B(0,h+.418,.247,.48,.819,.389,0xb4a59b,.0,.314)
       B(0,h+.842,.377,.638,.102,.548,0xccbfb5)
       R(-.205,h+.13,.451,.205,h+.13,.451,.133,0x9b8d83)
       O(0,h+.548,.537,.197,.233,.147,0xc3b6a9)
       for(let s of S){
          B(s*.147,h+.323,.485,.074,.248,.104,0x85786b,0,0,s*-.385)
          B(s*.102,h+.598,.669,.09,.048,.067,0x756656,0,0,s*.327)
          jewel(s*.193,h+.677,.529,.158,.136,.102,0xb6a89b)
       }
       jewel(0,h+.487,.695,.079,.133,.078,0xaa9c92)
    },'Portrait keys · '+(east?'Fifth':'W 54')+' / '+f)
 }
}
function columns(d){
 const {near,far,c,a,G}=d,{B,R,band,jewel,O,slab,arc,text}=c
 c.use(-1)
 G(main,0,A,0,()=>{
    for(let j of S){
       let x=j*2.596
       B(x,1.263,.435,1.448,2.075,1.214,a.masonry)
       B(x,1.243,.534,1.292,1.981,1.197,a.pale)
       for(let [y,r,h]of [[2.267,.701,.186],[2.42,.641,.169],[2.561,.542,.13],[6.101,.517,7.041],[9.628,.621,.194],[9.837,.709,.242]]){
          if(far&&h<1)continue
          band(x,y,.659,r,h,a.pale,near?18:10)
       }
       B(x,10.024,.563,1.518,.166,1.594,a.pale)
       B(x,10.153,.576,1.662,.112,1.767,0xb3a69a)
       if(far)continue
       for(let i=0;i<5;i++){
          const h=3.842+i*1.168
          band(x,h,.661,.549,.52,0xa3988f,16)
          for(let q of S)band(x,h+q*.267,.661,.569,.061,0xccc1b3,16)
       }
       for(let t of [2.368,2.663,9.358,9.735])band(x,t,.655,t<2.471?.7:.59,.052,0x9a8d81,18)
       for(let s of S){
          R(x+s*.369,9.688,1.281,x+s*.374,9.691,1.484,.182,0xb7aa9b,10)
          R(x+s*1.047,2.302,.322,x+s*1.047,9.78,.322,.142,a.pale,9)
          if(near)arc(x+s*.369,9.689,1.513,.062,.099,.069,0x867b70,12,0,tau)
       }
    }
    for(let [y,w,h,z,m]of [[10.249,7.193,.163,1.439,0xc8bdb0],[10.528,7.389,.38,1.331,a.pale],[10.771,7.461,.112,1.549,0x9f8d7f],[11.306,6.827,.932,1.353,0xb3a394],[11.858,7.173,.18,1.583,0xd0bcae],[12.016,7.332,.136,1.681,0x8a7b70],[12.236,7.597,.14,2.012,a.pale],[12.412,7.874,.237,2.099,0xbaa993]]){
       if(far&&h<.21)continue
       B(0,y,z*.5-.129,w,h,z,m)
    }
    if(far)return
    for(let j=-8;j<=8;j++)B(j*.427,12.078,1.513,.202,.192,.424,0xcbbcac)
    vaultStrip(c,0,11.351,1.238,3.839,.883,.133,0xbba78f,0x958273,.053)
    for(let s of S){
       const x=s*2.497
       arc(x,11.312,1.311,.298,.379,.121,0x948577,14,0,tau)
       O(x,11.312,1.402,.22,.233,.086,0xb6ad9e)
       for(let j=0;j<5;j++){
          B(x+s*(.416+.088*j),11.292,1.29,.049,.802,.11,0x827267)
          if(!j)B(x-s*.297,10.441,1.261,.296,.11,.101,0xaf9e8c)
       }
    }
    if(!near)return
    c.use(-2)
    for(let i=-3;i<=3;i++){
       const x=i*.861
       for(let j=-1;j<=1;j++)B(x+j*.097,10.422,1.414,.063,.112,.053,0x948071)
       B(x,10.491,1.387,.359,.061,.121,0xc8baae)
    }
    // Helmeted keystone, scrolls, garland and alternating acanthus ribs.
    const y=9.88
    B(0,y,.337,.774,.787,.639,0xb4a89c)
    O(0,y+.049,.747,.274,.318,.244,0xdfd3bf)
    O(0,y+.217,.69,.34,.289,.292,0xa39383)
    O(0,y+.338,.623,.163,.364,.229,0xa8998a)
    O(0,y-.084,.951,.063,.019,.044,0x776659)
    O(0,y+.028,.964,.045,.075,.077,0xd0beac)
    B(0,y-.371,.559,.745,.168,.751,0xb9ab96)
    for(let j of S){
       O(j*.103,y+.057,.964,.052,.024,.017,0x685343)
       O(j*.112,y+.108,.948,.087,.019,.037,0xac9687)
       arc(j*.407,y-.138,.779,.176,.262,.158,0xaa9785,14,-.313,4.137)
       for(let i=0;i<6;i++){
          let x=j*(.459+i*.086),p=y-.273+i*.069
          B(x,p,.434,.147,.386,.273,0x908377,0,.237,j*(i*.154-.746))
          jewel(x,p+.08,.562,.112,.219,.162,i%2?0xc4b6a6:0xbbac9d)
       }
    }
    text(0,0,11.338,1.309,3.261,.419,0,0x5d5041)
 })
 if(!near)return
 let places=S.map(s=>({x:main+s*2.596,z:A+.659,rot:0}))
 copies(d,-2,places,d=>{
    const {c,G}=d,{B,O,jewel}=c
    for(let i=0;i<17;i++)G(0,0,0,(i-8)*.257,()=>{
       for(let j=0;j<6;j++){
          const y=2.941+j*1.168
          B(0,y,.52,.061,.481,.052,0xcfc4bb)
          B(0,y+.137,.555,.077,.072,.055,0xa49587,0,0,.784)
          if(j<5){
             const h=y+.901
             B(0,h,.564,.082,.311,.076,0xc4b7a7,0,.113,(i%2?1:-1)*.729)
             jewel(.052,h+.021,.59,.063,.113,.074,0xcfbfb0)
             jewel(0,h-.105,.591,.057,.047,.052,0x766a5f)
          }
       }
    })
    for(let j=0;j<5;j++)O(0,3.842+j*1.168,.602,.164,.173,.046,0xd0c4b9)
 },'Fluted portal drums')
 c.use(-2)
 for(let s of S)for(let j=0;j<5;j++){
    let h=3.839+j*1.168
    B(main+s*2.596,h,A+1.311,.019,.171,.027,0x8f7d6f,0,0,s*.401)
    B(main+s*2.596+.044,h,A+1.313,.018,.199,.027,0x8f7d6f,0,0,-s*.427)
 }
}
function frontDoor(d){
 const {a,G,c,near,far}=d,{B,R,O,arc,fan,slab,text}=c
 c.use(-1)
 G(main,0,A,0,()=>{
    // Four ashlar treads meet the lowered street. Sill and narrow transom
    // above the high wood double doors remain transparent into the lobby.
    for(let i=0;i<4;i++){
       let y=pedestal-i*rise
       B(0,y-.316,(i+.5)*tread,4.168,.632,tread,a.pale)
       if(near)B(0,y-.018,(i+1)*tread-.024,4.165,.049,.074,0xcab8a6)
    }
    if(far)return
    B(0,pedestal-.126,-.663,4.227,.252,1.326,0xa59989)
    for(let j of S){
       B(j*1.497,4.621,-.482,.36,6.298,.638,0x534035)
       B(j*1.676,4.584,-.256,.172,6.236,.773,a.green)
       B(j*1.319,3.169,-.176,.105,3.282,.223,0x43342e)
       B(j*1.414,2.723,.039,.066,.61,.223,a.brass)
       B(j*1.367,3.06,-.981,.202,3.011,1.247,0x382e2a)
       B(j*1.404,3.146,-1.002,.213,2.533,.975,0x5c3e2b)
       B(j*1.25,3.124,-.981,.082,.582,.052,a.brass)
       for(let z of [.211,1.177]){
          let y=pedestal-rise*floor(z/tread)
          R(1.891*j,y,z,1.891*j,y+1.036,z,.028,a.green)
          R(1.891*j,y+.91,z,1.891*j,y+1.037,z,.039,a.brass)
       }
       R(j*1.892,pedestal+1.042,.033,j*1.892,pedestal+.522,1.297,.033,a.brass)
    }
    B(0,4.768,-.236,3.282,.298,.581,0x483a2f)
    B(0,4.932,-.159,3.331,.057,.633,0x81664d)
    B(0,7.799,-.297,3.326,.191,.456,a.green)
    c.image(0,6.289,-.449,2.895,2.814,0,0,1,1,a.shop)
    fan(0,7.802,-.416,1.639,a.shop,19)
    arc(0,7.805,-.381,1.495,1.657,.524,a.green,16)
    for(let j of [-1,0,1])B(j*.816,6.28,-.292,.061,2.853,.129,0x564236)
    // The documented curved glass marquee, with a bronze perimeter supported
    // by tie rods back to the jambs. No floor posts across the sidewalk.
    const curve=t=>4.228+.364*(1-t*t)
    for(let j=0;j<10;j++){
       let u=j*.2-1,v=u+.2,x=1.679*u,p=1.679*v,h=curve(u),y=curve(v)
       slab([x,h,.049],[x,h,2.481],[p,y,2.481],[p,y,.049],a.clear)
       for(let z of [.197,2.463])R(x,h,z,p,y,z,.044,a.green,6)
    }
    for(let j of S){
       R(j*1.65,4.231,.106,j*1.65,4.231,2.495,.054,a.green)
       R(j*1.644,5.599,.048,j*1.644,4.248,2.328,.024,a.green)
       R(j*1.638,4.13,.622,j*1.638,4.372,.622,.08,a.green)
    }
    if(!near)return
    c.use(-2)
    for(let j=0;j<7;j++){
       let a=j*PI/6
       R(0,7.801,-.181,1.532*cos(a),7.801+1.532*sin(a),-.181,.027,0x554335)
    }
    // Hanging light and bracket in the glazed vestibule.
    R(0,8.948,-1.033,0,6.407,-1.033,.024,a.brass)
    O(0,5.967,-1.033,.222,.416,.226,a.bulb)
    for(let j=0;j<6;j++){
       let x=.203*sin(j*PI/3),z=.198*cos(j*PI/3)-1.033
       R(x,6.196,z,.722*x,5.702,z,.017,a.brass,5)
    }
    c.band(0,6.232,-1.035,.248,.093,a.brass,8)
    c.band(0,5.727,-1.035,.212,.081,a.brass,8)
    // Kenyon Cox's oval shield sits across the central sixth-story windows.
    let y=23.348
    for(let [r,z,col]of [[1.388,.364,0x857f77],[1.317,.409,0xbeb7ad],[1.203,.462,0x918574],[1.142,.518,0xb8aca0]]){
       arc(0,y,z,.006,r,.138,col,23,0,tau)
    }
    for(let s of S){
       O(s*.492,y+.387,.62,.144,.184,.137,0xe6d8c8)
       B(s*.521,y-.107,.581,.242,.741,.193,0xc9b69f,0,.019,s*.102)
       for(let j=0;j<11;j++){
          let t=(j/10-.5)*2.277
          B(s*1.31*cos(t),y+1.322*sin(t),.549,.19,.313,.128,0xa1917f,0,.227,s*t*.624)
       }
    }
    B(0,y-.021,.639,.489,.568,.219,0xc1b2a4)
    B(0,y+.307,.643,.617,.113,.233,0xd2bdaa)
    text(3,0,y-.056,.761,.357,.218,0,0x786759)
    text(4,0,y-.817,.606,.952,.142,0,0x786455)
 })
}
// Stone service wing occupies the narrow parcel between the original
// clubhouse and the private houses on W54. Its entrance is a blind arch.
function service(d,north){
 const {G,near,far,a,c}=d,{B,R,arc,fan,image}=c
 c.use(-1)
 const W=-67.427,E=north?-52.817:-59.634,A=north?-30.82:30.013
 const x=avg(W,E),w=E-W
 G(x,0,A,north?PI:0,()=>{
    const h=north?44.474:36.169
    B(0,h*.5-.491,-6.743,w,h+.982,13.486,a.masonry)
    for(let v of [h-.743,h-.459,h-.089])B(0,v,.077,w+.092,.146,.323,a.pale)
    for(let v of [1.112,1.746]){
       const side=north?5.543:2.158
       for(let s of S)B(s*avg(side,w*.5),v,.077,w*.5-side,.146,.323,a.pale)
       if(north)B(0,v,.077,2.393,.146,.323,a.pale)
    }
    if(!north){
       B(5.827,2.117,-.941,3.884,5.528,.791,a.masonry)
       B(5.839,4.896,-.942,3.972,.176,1.083,a.pale)
       B(5.828,19.036,-9.027,3.991,37.669,8.191,a.masonry)
       B(5.841,3.683,-1.29,2.156,1.983,.218,a.sash)
       B(5.836,10.617,-4.849,2.034,2.96,.201,a.sash)
    }
    for(let k=0,n=north?4:2;k<n;k++){
       const u=(k-(n-1)*.5)*3.49
       let y=8.189
       for(let j=0;j<(north?9:7);j++){
          const big=j===0||j===2||j===4
          const v=(big?2.993:2.042)
          if(far)B(u,y,.059,1.29,v,.153,a.sash)
          else{
             B(u,y,.041,1.472,v+.248,.134,a.frame)
             image(u,y,.126,1.312,v,0,0,1,1,a.sash)
             B(u,y-.5*v-.121,.112,1.573,.129,.173,a.pale)
             if(near)B(u,y+.243,.134,1.347,.065,.049,a.green)
          }
          y+=big?4.766:3.679
       }
    }
    for(let i of north?[-1,1]:[0]){
       let u=i*3.382,y=north?2.03:2.392
       B(u,y,.049,4.088,4.584,.146,0x3f3737)
       for(let s of S)B(u+s*2.049,2.125,.091,.19,4.813,.28,0x3d3731)
       if(far)continue
       let g=y+2.274
       const draw=(v,h)=>[u+v*2.109,g+h+.639*(1-v*v),.175]
       for(let j=0;j<10;j++){
          let t=j*.2-1,b=t+.2
          c.slab([u+t*2.109,g-.124,.164],draw(t,0),draw(b,0),[u+b*2.109,g-.124,.164],0x2c2928)
          R(...draw(t,0),...draw(b,0),.071,a.green,6)
          if(near)R(u,g,.216,...draw(t,0),.028,a.green,5)
       }
       B(u,g,.162,4.19,.143,.171,a.green)
       B(u,g+.963,.112,.413,.719,.39,a.pale)
       if(near){
          for(let j=1;j<17;j++)B(u,y+(j-9)*.237,.143,3.865,.056,.031,0x655b52)
          for(let t of [-1,0,1])B(u+t*1.381,y,.143,.064,4.237,.101,a.green)
          c.O(u,g+1.029,.334,.214,.256,.201,0xa99282)
       }
    }
    if(!far){
       B(0,h+.909,-.128,w,.153,.283,a.pale)
       for(let j=0,n=round(w/.488);j<=n;j++)B(w*(j/n-.5),h+.502,-.122,.237,.872,.238,a.pale)
    }
 })
}
function roof(d){
 const {c,G,a,near,far}=d,{B,R,panel,arc}=c
 c.use(-1)
 // Site walls toward the small northern light wells. The 1940s and later
 // roof equipment follows the setbacks on the city roof survey.
 const rear=[[-55.773,-40.247,N,N+.373],[-40.247,-30.88,6.823,7.017],[-31.128,E-.134,N+.023,N+.38],
  [-40.489,-40.174,.109,6.978],[-31.117,-30.812,.102,6.889],[W+.031,W+.236,.091,A-.191]]
 for(let rect of rear)panel(rect,18.901,38.222,a.masonry)
 panel([-67.427,-60.149,-17.321,16.718],19.002,38.806,0xa8978b)
 panel([-60.149,-55.779,-4.553,16.718],19.114,38.583,a.masonry)
 panel([-55.768,-52.138,-3.226,N],19.222,38.126,0x9e8e82)
 panel([-59.636,-55.778,16.723,20.688],18.884,37.963,a.masonry)
 const rectangles=[[W,-40.212,N,A],[-40.212,-31.113,6.811,A],[-31.113,E,N,A]]
 for(let p of rectangles){
    panel([p[0],p[1],p[2]+.056,p[3]-.043],38.116,.634,0x777069)
    panel([p[0],min(p[1],E-.611),p[2]+.043,A-.627],32.064,11.47,a.masonry)
 }
 for(let [u,x,z,v]of [[W,E,A-.121,A+.321],[E-.162,E+.361,N,A-.143]]){
    panel([u,x,z,v],38.812,.637,a.masonry)
    panel([u-.068,x+.061,z-.061,v+.061],39.19,.114,a.pale)
 }
 const tower=[[-67.388,-52.818,-28.083,-17.239],[-67.41,-60.292,-17.239,15.773],
   [-60.29,-56.912,-4.632,15.771],[-56.919,-55.374,-4.632,11.69],
   [-55.374,-49.774,1.214,19.123],[-49.774,-40.632,.263,19.111],
   [-40.63,-27.163,6.913,19.085],[-27.161,-18.233,.314,26.077],
   [-44.641,-27.189,19.114,26.09]]
 for(let p of tower){
    panel(p,41.861,7.037,0xa6998d)
    panel(p,45.489,.186,0xd3c7b8)
 }
 const bulk=[[-64.032,-59.912,-2.457,11.631],[-59.918,-55.043,-3.072,6.926]]
 for(let p of bulk){
    panel(p,48.066,5.048,0xcebfac)
    panel(p,50.674,.166,0xefebda)
 }
 if(far)return
 for(let [u,x,z,v]of [[-64.957,-61.743,-10.181,-3.127],[-27.077,-18.881,.678,16.307],[-40.541,-32.423,11.916,18.52],[-44.176,-18.281,21.716,23.667]]){
    panel([u,x,z,v],45.782,.389,0x877e75)
    for(let j=0,n=round((x-u)/1.898);j<=n;j++)B(u+(x-u)*j/n,45.989,avg(z,v),.109,.131,v-z,0xc2b8af)
    for(let j=1,n=round((v-z)/1.92);j<n;j++)B(avg(u,x),46.027,z+(v-z)*j/n,x-u,.047,.109,0xb8b1a1)
 }
 for(let x of [-65.606,-62.561,-33.447]){
    let z=x< -40?-9.379:14.776
    B(x,46.287,z,2.804,1.397,2.833,0xb1aea3)
    c.band(x,47.113,z,1.149,.335,0x5c605b,12)
    if(near){
       for(let i=0;i<5;i++)B(x,47.283,z,2.138,.119,.267,0x82847e,i*PI/5)
       c.band(x,47.355,z,.219,.16,0xabab9f)
    }
 }
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    B(-59.577,10.371+i*9.748+j*1.127,25.383,1.286,.839,.171,a.sash,H)
 }
 for(let j=0;j<7;j++)for(let i=0;i<6;i++){
    let x=-42.667+i*4.422
    c.image(x,39.616+.787*j,26.147,.758,.514,0,0,1,1,a.sash)
 }
}
const paving=[0xf0e1c0,9]
function floorsAt(d,f){
 const {c}=d,{use,B,panel}=c
 use(f,false)
 const y=F[f],h=lintel(f)
 const rooms=[[W+.163,E-.411,N+.126,A-.377]]
 let floors=remove(rooms,[landing,entry,6.55,11.054])
 if(!f)floors=remove(floors,[main-2.17,main+2.17,vestibule-6*tread,A])
 for(let rect of floors)panel(rect,y-.149,.298,f?parquet:paving)
 let overhead=f?rooms:remove(rooms,[landing,entry,6.539,11.079])
 for(let r of overhead)panel(r,h+.176,.352,f?timber:ceiling)
 for(let [x,u,z,v,m,b,height]of walls[f]){
    const s=[cream,marble,f?walnut:cream,verde][m]
    panel([x,u,z,v],y+b+height*.5,height,s)
    const long=u-x>v-z
    const width=p=>long?[x+.027,u-.027,z-p,v+p]:[x-p,u+p,z+.027,v-.027]
    for(let [p,h,t,col]of [[.044,.564,1.099,f?timber:rosso],[.081,1.102,.071,f?oak:marble],
      [.093,.146,.288,f?walnut:onyx],[.13,height-.179,.253,f?oak:marble],
      [.075,height-.379,.122,f?walnut:verde],[.079,1.239,.043,bronze]]){
       panel(width(p),y+p*.04+h,t,col)
    }
 }
 // Return skins facing the two side rooms and the north light well.
 for(let [x,u,z,v,p]of [[W+.234,W+.421,6.32,A-.434,1],[-31.118,E-.434,.101,.311,0]]){
    const tint=f?walnut:ivory
    panel([x,u,z,v],y+heights[f]*.5,heights[f],tint)
    panel([x,u+.088*p,z,v+.078*(1-p)],y+.674,1.332,f?timber:oak)
    panel([x,u+.107*p,z,v+.091*(1-p)],y+1.346,.047,bronze)
 }
 for(let x of [-40.126,-30.932])B(x,y+heights[f]*.5,7.944,.222,heights[f],2.051,f?timber:marble)
 if(f){
    panel([W+.41,-43.882,6.279,6.488],h-.226,.359,walnut)
 }else{
    for(let j=0;j<6;j++){
       const h=pedestal+rise*(j+1),z=vestibule-(j+.5)*tread
       B(main,h-.102,z,4.111,.204,tread,marble)
       B(main,h-.027,z+.123,4.117,.047,.082,ivory)
       B(main,h-.08,z+.161,3.973,.036,.022,bronze)
       B(main,h+.005,z,1.789,.015,tread,red)
       for(let s of S)B(main+s*.829,h+.014,z,.033,.007,tread,gilt)
    }
    for(let j of S){
       B(main+2.043*j,2.219,28.171,.176,1.531,2.852,rosso)
       c.R(main+j*1.919,pedestal+1.121,28.853,main+j*1.919,grade+.986,26.722,.038,bronze)
       for(let k=0;k<3;k++){
          let z=vestibule-(.181+k*.791),y=arrival(main,z)
          c.R(main+j*1.919,y,z,main+j*1.919,y+1.003,z,.026,black)
       }
    }
 }
}
function portals(d,f){
 const {c,G}=d,{B,arc,slab,text,band}=c
 c.use(f,false)
 const y=F[f],h=lintel(f)
 function arch(x,z,a,w,n){
    G(x,y,z,a,()=>{
       const r=w*.5,b=3.161,t=heights[f],brow=b+r+.425,jamb=f?oak:verde
       for(let s of S){
          B((r+.088)*s,b*.5,0,.203,b,.532,jamb)
          B((r+.161)*s,b*.5,0,.116,b,.643,f?timber:marble)
          B((r+.086)*s,b,0,.411,.117,.682,jamb)
          B((r+.086)*s,.236,0,.423,.472,.674,f?walnut:onyx)
       }
       arc(0,b,0,r-.043,r+.153,.534,jamb,18)
       arc(0,b,0,r+.17,r+.221,.517,bronze,18)
       B(0,avg(brow,t),0,w+.206,t-brow+.047,.323,f?walnut:cream)
       B(0,brow-.1,0,w+.617,.222,.49,jamb)
       B(0,brow-.18,0,w+.743,.047,.57,bronze)
       for(let s of S){
          for(let j=0;j<15;j++){
             const start=PI*j/15,end=PI*(j+1)/15,k=.179*s,x=r*cos(start),u=r*cos(end)
             slab([x,b+r*sin(start),k],[u,b+r*sin(end),k],[u,brow,k],[x,brow,k],f?walnut:cream)
          }
          if(n===undefined)continue
          G(0,0,s*.403,s===1?0:PI,()=>{
            vaultStrip(c,0,b+.513,0,1.929,.433,.087,ebony,gilt,.025)
            text(n,0,b+.504,.051,1.611,.218,0,0xf5d496)
            for(let t of S)B(t*.849,b+.863,0,.036,.322,.046,bronze)
          })
       }
    })
 }
 if(!f){
    arch(main,22.619,0,3.214)
    arch(-43.831,14.954,H,2.231,24)
    arch(-43.831,26.899,H,2.264,28)
    arch(-27.233,14.439,H,2.543,23)
 }else{
    arch(main,19.32,0,3.221)
    arch(-43.832,14.961,H,2.34,27)
    arch(-27.247,14.369,H,2.802,26)
    arch(-21.629,10.122,0,2.71)
 }
 G(X,y,9.614,0,()=>{
    vaultStrip(c,0,1.522,.067,2.245,3.044,.201,verde,bronze,.067)
    for(let s of S){
       vaultStrip(c,s*.436,1.342,.186,.865,2.673,.041,ebony,oak,.053)
       vaultStrip(c,s*.431,1.498,.219,.654,1.854,.032,timber,bronze,.034)
       B(s*.438,.387,.242,.591,.238,.045,walnut)
       B(s*.921,1.333,.211,.113,2.667,.132,bronze)
    }
    vaultStrip(c,0,2.872,.211,.938,.319,.098,timber,bronze,.023)
    text(29,0,2.866,.268,.596,.165,0,0xe9be79)
    text(20+f,0,3.304,.193,.212,.334,0,0xe6c692)
    B(1.264,1.341,.071,.196,.372,.153,bronze)
    c.O(1.264,1.352,.155,.056,.056,.034,luminous)
    B(0,.019,.271,1.947,.039,.299,bronze)
 })
}
function portrait(c,x,y,z,w,h,n,angle=0){
 c.G(x,y,z,angle,()=>{
    vaultStrip(c,0,0,0,w+.261,h+.262,.102,timber,gilt,.073)
    vaultStrip(c,0,0,.079,w+.101,h+.101,.069,bronze,gilt,.022)
    c.print(0,0,.118,w,h,n)
    c.B(0,h*.5+.079,.225,w*.548,.052,.074,bronze)
    c.B(0,h*.5+.059,.225,w*.528,.022,.057,luminous)
 })
}
function hall(d,f){
 const {c,G}=d,{B,R,panel,band,jewel,slab}=c
 c.use(f)
 const y=F[f],h=heights[f],ceiling=lintel(f),middle=14.477
 const south=f?17.731:19.197,north=f?11.012:10.873
 const base=y+h-2.162
 for(let s of S){
    const x=main+s*4.629
    B(x,base-.124,avg(south,north),.602,1.13,south-north+1.078,marble)
    B(x,base-.68,avg(south,north),.712,.244,south-north+1.216,rosso)
    for(let t of [.372,.509,.683])B(x,base+t,avg(south,north),.829,.116,south-north+1.371,t<.4?gilt:marble)
    for(let j=0;j<=16;j++){
       let z=north+(south-north)*j/16
       B(x-.331*s,base-.079,z,.136,.633,.363,j%2===0?verde:rosso)
       if(j%2)jewel(x-.423*s,base-.071,z,.117,.264,.164,bronze)
       else for(let t of [-1,0,1])B(x-.415*s,base-.042,z+t*.108,.071,.508,.054,marble)
    }
 }
 for(let z of [north,south]){
    B(main,base-.114,z,9.771,1.086,.628,ivory)
    B(main,base-.672,z,9.636,.211,.697,verde)
    for(let t of [.356,.543,.692])B(main,base+t,z,9.968,.132,.874,t<.4?bronze:marble)
    for(let i=-9;i<=9;i++)for(let s of S){
       let x=main+i*.47
       B(x,base-.078,z+s*.338,.397,.671,.061,i%2?verde:rosso)
       if(i%2)for(let k=-1;k<=1;k++)B(x+k*.119,base-.041,z+s*.386,.041,.474,.077,cream)
       else jewel(x,base-.075,z+s*.403,.186,.271,.101,bronze)
    }
 }
 // Shallow barrel with a pale central field resting over the marble order.
 for(let j=0;j<22;j++){
    const t=j*PI/22,u=(j+1)*PI/22
    let a=main+4.311*cos(t),b=main+4.311*cos(u),q=base+.629+1.474*sin(t),r=base+.629+1.474*sin(u)
    slab([a,q,north],[a,q,south],[b,r,south],[b,r,north],0xe4cfac)
    for(let z of [north,south])R(a,q,z,b,r,z,.073,marble,6)
 }
 B(main,y+.011,middle,7.34,.026,f?4.623:6.431,f?blue:red)
 for(let s of S){
    const span=f?4.572:6.394
    B(main+s*3.37,y+.025,middle,.493,.025,span,sienna)
    B(main,y+.026,middle+s*(span*.5-.301),6.302,.026,.493,sienna)
    B(main+s*3.064,y+.029,middle,.047,.026,span-.065,bone)
    B(main,y+.029,middle+s*(span*.5-.589),6.04,.026,.059,bone)
 }
 for(let [a,x,z]of [[H,-43.603,12.351],[-H,-27.512,11.521],[H,-43.574,17.793],[-H,-27.583,17.882]]){
    portrait(c,x,y+2.712,z,1.032,1.478,(a<0?2:0)+(z>14?1:0)+10,a)
 }
 if(!f)for(let s of S)portrait(c,main+s*5.181,y+3.551,22.338,1.773,2.426,s<0?14:15,PI)
 if(f){
    G(main,y,19.149,PI,()=>{
       vaultStrip(c,0,4.983,.013,3.443,.566,.127,walnut,gilt)
       c.text(22,0,4.977,.124,2.434,.323,0,0xf2d395)
       for(let s of S)portrait(c,s*4.871,2.793,.177,1.223,1.626,s<0?12:16)
    })
 }
}
function mantelpiece(d,f){
 const {c}=d,{B,band,arc,O,R,jewel}=c
 const base=heights[f]-2.865
 B(0,2.514,-.262,3.221,5.016,.757,f?walnut:rosso)
 vaultStrip(c,0,1.141,.134,2.761,2.271,.302,marble,bronze,.116)
 B(0,1.028,.328,1.933,1.968,.121,onyx)
 B(0,.99,.398,1.754,1.874,.046,0x180f0e)
 B(0,2.273,.158,3.131,.213,.886,ivory)
 B(0,2.446,.157,3.291,.132,.942,marble)
 B(0,.073,.166,3.319,.146,1.073,onyx)
 for(let s of S){
    B(s*1.326,1.171,.318,.241,2.109,.377,verde)
    band(.791*s,.267,.633,.053,.301,bronze)
    O(.79*s,.458,.633,.107,.123,.101,gilt)
    B(.796*s,.172,.53,.329,.068,.32,black)
    B(.401*s,2.574,.298,.186,.134,.207,bronze)
 }
 for(let j=-2;j<=2;j++){
    B(j*.241,.32,.563,.066,.397,.048,black)
    B(0,.192,.477+j*.053,1.574,.07,.087,ink)
 }
 portrait(c,0,4.132,.168,1.764,1.851,17)
 B(0,2.71,.282,.794,.416,.312,walnut)
 R(0,2.838,.369,0,2.838,.572,.312,ivory,17)
 arc(0,2.838,.581,.272,.338,.067,gilt,18,0,tau)
 for(let j=0;j<12;j++){
    let t=j*PI/6
    B(.23*sin(t),2.838+.23*cos(t),.586,.018,.041,.014,black,0,0,-t)
 }
 R(0,2.838,.595,.093,2.962,.595,.014,black)
 R(0,2.838,.602,-.163,2.983,.602,.011,black)
}
function grandStair(d){
 const {c}=d,{B,R,panel,incline,band}=c
 c.use(0,2)
 const z=avg(6.55,11.054),mid=grade+2*liftRise
 B(avg(landing,entry),grade-.423,z,entry-landing,.317,4.506,onyx)
 B(avg(landing,entry),library+3.653,z,entry-landing,.229,4.452,ceiling)
 // Protect the unserved ends of the alternating runs and the shared
 // half-level landing in front of the atrium's central order.
 B(entry-.087,mid,9.994,.174,4.879,2.118,walnut)
 B(avg(entry,toe),mid+2.408,z,entry-toe,.188,4.409,cream)
 B(avg(heel,toe),mid,split,total-.195,12.024,.128,ebony)
 for(let [x,u,z,v]of [[landing-.163,landing,6.491,11.109],[landing,entry,6.429,6.551],[landing,entry,11.033,11.101]]){
    panel([x,u,z,v],avg(grade,library)+.747,library-grade+5.421,marble)
 }
 for(let y of [grade,mid,library]){
    B(avg(entry,toe),y-.176,z,entry-toe,.352,4.502,marble)
    B(avg(entry,toe),y-.198,z,entry-toe+.026,.087,4.518,bronze)
 }
 for(let y of [grade+liftRise,grade+3*liftRise]){
    B(avg(heel,landing),y-.158,z,heel-landing,.316,4.501,marble)
    B(avg(heel,landing),y-.207,z,heel-landing+.024,.084,4.537,walnut)
    B(landing+.047,y+1.952,z,.114,2.749,2.103,walnut)
    B(landing+.132,y+1.952,z,.081,2.541,1.824,gilt)
    c.print(landing+.181,y+1.948,z,1.721,2.388,y<mid?15:16,H)
    for(let j of S){
       B(landing+.217,y+1.875,z+1.363*j,.349,.133,.327,bronze)
       c.O(landing+.316,y+2.037,z+1.363*j,.112,.177,.121,luminous)
    }
 }
 for(let [v,y]of [[ascent[1],grade],[ascent[0],library]]){
    B(toe+.023,y+.973,v,.094,.071,1.947,oak)
    B(toe+.021,y+.142,v,.079,.112,1.927,walnut)
    for(let k=-5;k<=5;k++)B(toe+.021,y+.574,v+k*.181,.04,.842,.049,bronze)
 }
 for(let j=0;j<4;j++){
    let odd=j%2,y=grade+j*liftRise,u=odd?heel:toe,x=odd?toe:heel,z=ascent[j%2],dir=odd?1:-1
    const width=total/19
    for(let t of [5,13]){
       const v=split+(odd?-1:1)*.104
       {
          let p=u+dir*(t+.5)*width,h=y+step*(t+1)+1.568
          c.G(p,h,v,odd?PI:0,()=>{
             vaultStrip(c,0,0,0,2.109,1.868,.064,timber,oak,.047)
             portrait(c,0,.026,.041,1.662,1.037,18+(j*2+(t>8?1:0))%6)
          })
       }
    }
    for(let i=0;i<19;i++){
       let t=u+dir*(i+.5)*width,h=y+step*(i+1)
       B(t,h-.112,z,width,.224,2.023,marble)
       B(t-dir*.449*width,h-.027,z,.074,.051,2.059,ivory)
       B(t,h+.006,z,width,.014,1.221,red)
       B(t-dir*.502*width,h-.088,z,.015,.178,1.222,red)
       B(t+dir*.443*width,h+.019,z,.033,.026,1.287,bronze)
       if(!(i%2)){
          B(t,h+.513,z+(odd?1:-1)*.905,.041,.983,.041,bronze)
          B(t,h+.611,z+(odd?1:-1)*.905,.08,.081,.08,black)
       }
    }
    incline(u,y-.164,z,x,y+liftRise-.164,z,2.063,.241,walnut)
    for(let s of S){
       const r=z+s*.921
       R(u,y+1.062,r,x,y+liftRise+1.062,r,.045,oak)
       R(u,y+.984,r,x,y+liftRise+.984,r,.025,gilt)
       for(let [t,h]of [[u,y],[x,y+liftRise]]){
          band(t,h+.546,r,.074,1.093,walnut,8)
          c.O(t,h+1.139,r,.113,.121,.108,gilt)
       }
    }
 }
}
function sideRooms(d,f){
 const {c,G}=d,{B,R,arc,band,image}=c
 c.use(f)
 const y=F[f],h=lintel(f)
 // Rich paired pilasters frame the side rooms and writing area. Real
 // depth in the reveals makes their panels catch the light from Fifth.
 for(let x of [-54.911,-44.261,-26.822])for(let j=0;j<(x> -27?5:3);j++){
    let z=x> -27?Q+(j-2)*spread:13.924+j*3.558
    if(x> -27&&j===2||x===-44.261&&!j||f&&z>18.841)continue
    const east=x< -44.5||x> -27
    G(x,y,z,east?H:-H,()=>{
       vaultStrip(c,0,2.917,0,2.718,3.122,.191,walnut,oak,.088)
       portrait(c,0,2.989,.153,1.541,1.977,10+(j+(x< -50?5:x< -32?2:0)+(f?3:0))%7)
       for(let s of S){
          B(1.493*s,2.956,.207,.327,5.906,.371,timber)
          B(1.493*s,2.989,.332,.212,5.328,.199,oak)
          B(1.493*s,.213,.277,.413,.436,.522,ebony)
          B(1.493*s,5.837,.281,.524,.268,.526,bronze)
       }
    })
 }
 if(f){
    for(let [x,z,w,t]of [[-49.353,15.216,10.819,5.261],[-21.482,14.963,10.193,6.226],[-21.471,5.019,9.731,6.134]]){
       B(x,h-.144,z,w,.241,t,ceiling)
       for(let s of S){
          B(x+s*w*.5,h-.189,z,.167,.361,t+.134,timber)
          B(x,h-.207,z+s*t*.5,w,.377,.143,timber)
       }
       B(x,y+.017,z,w*.758,.032,t*.707,red)
       for(let u of S)B(x+.371*w*u,y+.034,z,.071,.019,t*.695,bone)
    }
    portrait(c,-21.184,y+3.259,.541,3.507,1.722,19)
    return
 }
 const x=-21.023
 B(x,y+.014,Q,9.724,.026,22.213,blue)
 B(x,h-.099,Q,11.73,.186,28.904,walnut)
 for(let s of S){
    const t=Q+s*10.815
    B(x+s*4.524,y+.029,Q,.408,.021,21.966,sienna)
    B(x,y+.029,t,8.729,.021,.341,sienna)
    B(x+s*4.243,y+.034,Q,.073,.019,21.417,cotton)
    B(x,y+.031,t-s*.216,8.456,.024,.053,bone)
    B(x+s*5.167,h-.316,Q,.386,.421,27.866,bronze)
    B(x,h-.312,Q+s*13.703,10.333,.388,.411,bronze)
    B(x+s*4.774,h-.245,Q,.137,.217,27.781,gilt)
    B(x,h-.272,Q+s*13.292,9.517,.247,.127,gilt)
 }
 for(let j=0;j<8;j++)for(let s of S){
    let z=Q+(j-3.5)*3.109
    G(x+4.284*s,h-.264,z,0,()=>{
       B(0,0,0,.757,.093,2.966,marble)
       B(0,-.059,0,.578,.062,2.721,walnut)
       for(let u of [-1,0,1])B(0,-.116,u*.849,.402,.088,.391,bronze,.785)
    })
 }
 for(let z of [Q-9.631,Q+9.631]){
    B(x,h-.234,z,7.478,.079,5.826,ceiling)
    c.print(x,h-.334,z,3.513,3.012,5,0,H)
    for(let s of S){
       B(x+s*1.837,h-.342,z,.091,.094,3.269,gilt)
       B(x,h-.349,z+s*1.575,3.579,.098,.087,gilt)
    }
 }
 c.print(x,h-.358,Q,7.267,10.379,17,0,H)
 // The ceiling panel is set into an oval gilt surround.
 for(let i=0;i<36;i++){
    let a=i*PI/18,b=(i+1)*PI/18
    const pt=(t,r,y)=>[x+r*3.595*cos(t),h+y,Q+r*5.193*sin(t)]
    R(...pt(a,1,-.414),...pt(b,1,-.414),.123,oak,6)
    R(...pt(a,.939,-.454),...pt(b,.939,-.454),.044,gilt,5)
    c.jewel(...pt(a,1.043,-.475),.109,.142,.114,gilt)
 }
 portrait(c,x,y+3.167,.528,4.773,2.462,18)
 for(let j=0;j<4;j++){
    const z=Q+(j-1.5)*spread
    G(E-.974,y,z,-H,()=>{
       B(0,3.468,0,.435,6.825,.476,timber)
       B(0,3.361,.191,.222,6.069,.205,oak)
       B(0,6.593,.134,.626,.414,.771,bronze)
       B(0,.357,.143,.626,.714,.641,walnut)
       B(0,2.807,.396,.143,.713,.366,bronze)
       c.O(0,3.292,.513,.191,.324,.197,luminous)
    })
 }
}
function reading(d){
 const {c,G}=d,{B,R,arc,text,band,slab}=c
 c.use(1)
 const y=library,h=y+heights[1]
 // The central carpet retains two continuous vermilion paths between the
 // globes, the long reference desks, and the book galleries on either side.
 B(main,y+.012,axis,37.933,.026,2.913,parquet)
 for(let s of S){
    B(main,y+.019,axis+s*1.761,37.97,.036,.717,[0xbe3431,7])
    B(main,y+.021,axis+s*2.143,37.926,.039,.064,bronze)
    B(main,y+.032,axis+s*1.371,37.891,.026,.047,cotton)
    B(main+18.646*s,y+.017,axis,.436,.024,3.012,sienna)
 }
 for(let [i,x]of alcoves.entries()){
    if(i!==2){
       // Paired reading lights characterise the room at eye level.
       for(let s of S){
          const u=x+s*1.617
          B(u,y+3.741,20.277,.163,.761,.119,walnut)
          B(u,y+3.873,20.432,.081,.079,.418,bronze)
          B(u,y+3.989,20.61,.421,.168,.28,black)
          B(u,y+3.957,20.601,.339,.153,.243,luminous)
       }
       portrait(c,x,y+5.888,19.664,1.971,1.293,19+i)
    }
    for(let s of S){
       let z=axis+s*4.421
       if(s<0&&i===2)continue
       for(let j of S){
          let a=x+j*1.867
          B(a,y+1.252,z,.364,2.51,.431,timber)
          B(a,y+2.516,z,.413,.091,.496,bronze)
          B(a,y+2.848,z,.081,.631,.099,bronze)
          c.O(a,y+3.284,z,.169,.264,.153,luminous)
       }
    }
 }
 for(let s of S){
    const x=main+s*16.892
    B(x,h-.211,axis,5.738,.39,9.341,ceiling)
    B(x,h-.459,axis,5.476,.09,9.131,walnut)
    c.print(x,h-.518,axis,4.731,7.652,0,0,H)
    for(let v of S){
       B(x+2.438*v,h-.549,axis,.133,.134,7.931,gilt)
       B(x,h-.534,axis+3.932*v,4.854,.156,.133,gilt)
    }
    portrait(c,x,y+3.583,19.641,3.263,1.737,s<0?20:22)
    G(main+s*19.331,y,axis,-H*s,()=>{
       c.fan(0,4.91,.043,2.393,walnut,22)
       B(0,4.628,.028,4.728,.634,.115,walnut)
       portrait(c,0,5.601,.16,1.792,1.133,s<0?19:21)
       arc(0,4.91,.041,2.313,2.413,.171,bronze,20)
    })
 }
 // North opening and painted allegories leading back to the vaulted hall.
 G(main,y,19.698,0,()=>{
    for(let s of S)portrait(c,1.99*s,3.91,.098,.549,1.236,s<0?11:10)
    portrait(c,0,5.931,.109,1.922,1.352,19)
    B(0,5.119,.237,2.097,.274,.137,walnut)
    text(22,0,5.123,.314,1.261,.174,0,0xd9bb87)
 })
}
// Four triangular patches meet along true elliptical groins. The texture
// spans all four patches continuously without changing at a diagonal seam.
// Sine-spaced rows keep the masonry round even at the vertical spring.
function crossVault(d,X){
 const {T,c}=d,{R,B,arc}=c
 c.use(1,2)
 const [x,y,w,h]=prints[0],base=lintel(1)-radius
 const pos=[],uv=[],idx=[]
 const g=new T.BufferGeometry(),n=11,r=radius,Z=axis
 const t=i=>sin(i*H/n)
 function vtx(u,v,height,a=u,b=v){
    pos.push(X+u*r,base+height*r,Z+v*r)
    uv.push((x+w*(.5+.493*a))/1024,1-(y+h*(.5+.493*b))/1024)
    return pos.length/3-1
 }
 for(let s of S)for(let swap of [false,true]){
    let previous
    for(let i=0;i<=n;i++){
       let current=[]
       for(let j=-i;j<=i;j++){
          let u=t(i)*s,v=t(j)
          current[j]=vtx(swap?v:u,swap?u:v,cos(j*H/n))
       }
       if(i)for(let j=-i;j<i;j++){
          const a=current[j],b=current[j+1],p=previous[max(j,-i+1)]
          idx.push(a,b,p)
          if(j>=-i+1&&j<i-1)idx.push(p,b,previous[j+1])
       }
       previous=current
    }
    // Side barrels and the short linking bays continue to the next crown.
    let span=swap?(s<0?Z-19.419:29.365-Z):spread*.5
    let last
    for(let j=-n;j<=n;j++){
       let u=t(j),v=s*span/r,q=cos(j*H/n)
       let a=vtx(swap?u:s,swap?s:u,q,swap?u:0,swap?0:u)
       let b=vtx(swap?u:v,swap?v:u,q,swap?u:s,swap?s:u)
       if(last)idx.push(last[0],last[1],a,a,last[1],b)
       last=[a,b]
    }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 c.add(g,vault,c.mat.identity())
 // Narrow gilt ribs trace the diagonal seams and outer arches.
 for(let s of S)for(let j of S){
    let point=t=>[X+s*r*sin(t),base+r*cos(t)-.035,Z+j*r*sin(t)]
    for(let i=0;i<9;i++)R(...point(i*H/9),...point((i+1)*H/9),.035,bronze,5)
 }
 for(let s of S){
    for(let [v,a]of [[axis+s*r,0],[axis,H]]){
       const x=a?X+s*r:X
       c.G(x,base,v,a,()=>{
          arc(0,0,0,r-.14,r+.028,.211,oak,18)
          arc(0,0,0,r-.149,r-.124,.247,gilt,18)
       })
    }
    for(let j of S){
       B(X+s*(spread+2*r)*.25,base-.01,axis+j*r,.387,.193,.649,gilt)
       B(X+s*(spread+2*r)*.25,base+.062,axis+j*3.837,.41,.149,2.797,oak)
    }
 }
 c.band(X,lintel(1)-.079,axis,.256,.093,gilt,12)
 c.band(X,lintel(1)-.144,axis,.161,.081,walnut,9)
}
function globe(d){
 const {c,T,G}=d,{B,R,arc,band}=c
 let g=new T.SphereGeometry(.425,25,16)
 const [x,y,w,h]=prints[3],uv=g.attributes.uv
 for(let j=0;j<uv.count;j++){
    const u=uv.getX(j),v=uv.getY(j)
    uv.setXY(j,(x+1+(w-2)*u)/1024,1-(y+1+(h-2)*(1-v))/1024)
 }
 c.add(g,[0xffffff,15],c.mat.makeRotationZ(.319).setPosition(0,.968,0))
 arc(0,.968,0,.444,.463,.027,bronze,28,0,tau)
 for(let j=0;j<24;j++){
    let a=tau*j/24,b=tau*(j+1)/24
    R(.467*sin(a),.945,.467*cos(a),.467*sin(b),.945,.467*cos(b),.033,walnut,5)
    if(!(j%2))R(.47*sin(a),.97,.47*cos(a),.47*sin(b),.97,.47*cos(b),.009,gilt,5)
 }
 for(let i=0;i<3;i++)G(0,0,0,tau*i/3,()=>{
    R(0,.075,.364,0,.944,.447,.047,walnut,8)
    B(0,.051,.367,.138,.098,.151,oak)
    c.O(0,.782,.448,.073,.093,.078,walnut)
    R(0,.316,.373,0,.248,0,.041,timber)
 })
 band(0,.274,0,.122,.181,walnut,8)
 R(.149,.521,0,-.16,1.425,0,.014,gilt,6)
 c.O(-.16,1.443,0,.03,.043,.032,gilt)
}
function volume(c,x,y,z,angle,size=.227){
 c.G(x,y,z,angle,()=>{
   const {B}=c
   const cover=size>.231?green:leather
   B(0,.029,0,size,.053,size*1.339,bone)
   for(let p of [.006,.056])B(0,p,0,size+.011,.009,size*1.409,cover)
   B(-size*.5,.028,0,.014,.062,size*1.401,cover)
   B(.003,.062,-.036,size*.676,.005,.041,bronze)
   for(let t of S)B(-size*.5-.011,.028,t*size*.422,.006,.062,.014,bronze)
 })
}
function openAtlas(c,x,y,z,a){
 c.G(x,y,z,a,()=>{
    c.B(0,.023,0,.421,.046,.298,ebony)
    for(let s of S){
       c.B(s*.101,.052,0,.188,.044,.272,ivory,0,0,s*.112)
       c.B(s*.106,.085,-.081,.126,.007,.02,black)
       for(let j=0;j<8;j++)c.B(s*.102,.086,-.052+j*.019,.163,.006,.003,0x786550,0,0,s*.134)
    }
 })
}
function shelves(d,it){
 const {c,G}=d,{B,R,arc,image,jewel}=c
 const stack=it.kind==='stack',width=stack?2.601:it.w,t=stack?.808:it.d
 const n=stack?2:4,height=4.386
 function face(root){
    const step=.323
    for(let j=0;j<12;j++){
       const row=(j+root)%4,b=.268+j*step,u=.067*((j*3+root)%5)
       const v=row*.25+.002
       image(0,b+step*.5,.021,width-.109,step-.014,u,v,u+width*.309,v+.245,book)
       B(0,b,.034,width,.036,.103,j===6?oak:walnut)
       if(j===6)B(0,b-.026,.082,width,.022,.067,bronze)
    }
    for(let j=0;j<=n;j++){
       const x=(width-.069)*(j/n-.5)
       B(x,2.213,.08,.069,3.956,.139,timber)
       if(j&&j<n)B(x,2.717,.153,.027,.123,.024,gilt)
    }
    for(let [y,h,s]of [[.103,.196,onyx],[.224,.077,walnut],[4.165,.107,bronze],[4.277,.14,timber],[4.351,.064,oak]]){
       B(0,y,.048,width+.063,h,.237,s)
    }
    // Reading lights project beyond the stacks and leave a warm pool on the bindings.
    if(!it.n){
       B(0,2.61,.317,.076,.077,.528,bronze)
       B(0,2.612,.525,1.105,.159,.296,black)
       B(0,2.53,.534,1.017,.046,.23,luminous)
       B(0,2.678,.52,1.131,.04,.333,bronze)
    }
    // Occasional proud volumes and gilt fillets interrupt the shelf planes.
    for(let j=0;j<4;j++){
       const x=(j%2?1:-1)*width*(.139+.047*j),y=.291+(j*3+1)*step
       B(x,y+.111,.067,.052,.238,.052,j%2?leather:green)
       B(x,y+.196,.096,.05,.019,.012,bronze)
    }
 }
 if(stack){
    B(0,2.217,0,t-.162,height,width,timber)
    B(0,4.612,0,t-.062,.529,width+.081,timber)
    B(0,4.532,0,t+.076,.062,width+.106,bronze)
    for(let s of S)G((t-.152)*.5*s,0,0,H*s,()=>face(s>0?1:3))
 }else{
    B(0,2.217,0,width,height,t-.206,ebony)
    G(0,0,(t-.194)*.5,0,()=>face(2))
 }
}
function pilaster(d){
 const {c,G}=d,{B,O,band,jewel}=c
 const h=heights[1]-radius
 B(0,h*.5,0,.831,h,.567,timber)
 for(let [y,w,t,z,s]of [[.097,.956,.194,.72,onyx],[.263,.929,.126,.678,walnut],[.371,.875,.073,.654,oak],
 [h-.712,.886,.087,.694,bronze],[h-.587,.974,.145,.753,walnut],[h-.394,1.054,.162,.895,oak],
 [h-.254,.976,.094,.887,gilt],[h-.116,1.096,.157,.965,walnut]]){
    B(0,y,0,w,t,z,s)
 }
 for(let s of S)G(0,0,s*.327,s>0?0:PI,()=>{
    vaultStrip(c,0,2.274,0,.642,3.498,.113,walnut,ebony)
    vaultStrip(c,0,2.374,.076,.499,2.463,.051,timber,bronze,.02)
    vaultStrip(c,0,1.678,.116,.499,1.931,.041,0x37251e,walnut,.029)
    c.O(0,3.091,.138,.217,.312,.044,black)
    c.O(0,3.059,.152,.134,.172,.059,bronze)
    for(let j=0;j<8;j++)jewel(.159*cos(j*PI*.25),3.084+.237*sin(j*PI*.25),.187,.043,.058,.033,walnut)
    B(0,2.729,.123,.522,.05,.069,bronze)
    B(0,3.957,.238,.082,.089,.397,bronze)
    B(0,4.038,.357,.33,.136,.27,black)
    c.O(0,4.173,.352,.114,.098,.093,luminous)
 })
}
function furniture(d,it,f){
 const {c,G}=d,{B,R,O,band,jewel,arc}=c
 const {x,y,z,kind,rot,n,w,d:depth}=it
 c.use(f)
 G(x,y,z,rot,()=>{
    if(kind==='stack'||kind==='atlas'){shelves(d,it);return}
    if(kind==='globe'){globe(d);return}
    if(kind==='pilaster'){pilaster(d);return}
    if(kind==='hearth'){mantelpiece(d,f);return}
    if(kind==='column'){
       const h=heights[f]-2.714,mat=f?marble:verde
       B(0,.144,0,.971,.288,.973,onyx)
       B(0,.31,0,.892,.077,.896,marble)
       for(let [y,r,v,m]of [[.433,.442,.162,mat],[.548,.397,.081,bronze],[.609,.373,.056,marble],
        [h*.5+.154,.331,h-.912,mat],[h-.483,.351,.122,bronze],[h-.377,.426,.117,mat],
        [h-.267,.479,.162,marble],[h-.165,.504,.085,gilt]]){
          band(0,y,0,r,v,m,14)
       }
       B(0,h-.047,0,1.028,.154,1.033,marble)
       for(let s of S)for(let u of S){
          O(s*.372,h-.298,u*.37,.129,.152,.126,bronze)
       }
       return
    }
    if(kind==='chandelier'){
       const h=heights[f]-(n?2.587:2.879)
       R(0,h,0,0,heights[f],0,.025,bronze)
       band(0,h,0,.249,.177,bronze,11)
       let g=new d.T.SphereGeometry(1,14,9)
       c.add(g,luminous,c.mat.makeScale(.402,.583,.395).setPosition(0,h-.571,0))
       band(0,h-1.114,0,.149,.09,gilt,9)
       O(0,h-1.235,0,.092,.109,.095,bronze)
       for(let j=0;j<7;j++)G(0,0,0,j*tau/7,()=>{
          R(0,h-.16,.247,0,h-.573,.424,.019,gilt,5)
          R(0,h-.573,.424,0,h-1.109,.173,.021,bronze,5)
          jewel(0,h-.673,.411,.052,.147,.062,gilt)
       })
       return
    }
    if(kind==='urn'){
       vaultStrip(c,0,1.982,-.311,1.373,3.986,.13,walnut,bronze,.081)
       portrait(c,0,2.541,-.186,.849,1.101,x<main?15:16)
       B(0,.93,.048,1.421,.149,.779,oak)
       for(let s of S){
          B(s*.536,.462,.108,.209,.918,.202,timber)
          B(s*.536,.096,.117,.317,.188,.311,bronze)
       }
       band(0,1.098,0,.161,.208,bronze)
       O(0,1.272,0,.212,.176,.191,gilt)
       band(0,1.433,0,.242,.061,gilt)
       for(let i=0;i<21;i++){
          const t=i*2.37,x=.318*cos(t),z=.234*sin(t),y=1.627+.294*cos(i*5.721)
          R(0,1.357,0,x,y,z,.018,pine,5)
          jewel(x,y-.083,z,.184,.147,.147,pine)
          O(x,y,z,.111,.114,.092,[red,ivory,0xa84126,0xdd916c,0xe2bc83][i%5])
       }
       return
    }
    if(kind==='statue'){
       vaultStrip(c,0,.638,0,.672,1.227,.695,rosso,marble,.048)
       B(0,1.246,0,.782,.181,.796,marble)
       B(0,.133,0,.838,.266,.822,onyx)
       O(0,1.782,0,.291,.183,.193,marble)
       O(.008,2.112,.045,.164,.23,.193,marble)
       O(.028,2.241,.018,.186,.164,.183,bone)
       O(-.012,2.12,.213,.035,.051,.057,marble)
       band(0,1.54,0,.154,.416,marble,11)
       band(0,1.42,0,.22,.122,marble)
       for(let s of S)O(s*.072,2.146,.204,.026,.012,.021,bone)
       for(let j=0;j<9;j++)O(.176*sin(j*.738),2.257+.047*cos(j*2.4),.153*cos(j*.738),.064,.073,.061,bone)
       return
    }
    if(kind==='lamp'){
       band(0,.067,0,.197,.134,black,8)
       band(0,.261,0,.107,.273,bronze,9)
       band(0,1.242,0,.041,1.742,bronze,8)
       band(0,2.183,0,.143,.11,gilt,9)
       O(0,2.445,0,.236,.273,.235,luminous)
       return
    }
    if(kind==='plant'){
       band(0,.217,0,.322,.434,verde,9)
       band(0,.458,0,.365,.061,bronze,9)
       band(0,.488,0,.304,.029,ink,9)
       for(let i=0;i<15;i++){
          const a=i*2.39996,t=.287+.319*cos(i*3.7),x=t*cos(a),z=t*sin(a),h=1.027+.619*abs(cos(a*2.71))
          R(0,.482,0,x,h,z,.012,pine,4)
          let b=[x-.148*sin(a),h-.104,z+.148*cos(a)],v=[x+.108*sin(a),h-.111,z-.108*cos(a)]
          c.slab([x*.714,h-.237,z*.714],b,[x+.263*cos(a),h+.153,z+.263*sin(a)],v,i%2?pine:0x657042)
       }
       return
    }
    if(kind==='chair'||kind==='lounge'){
       const soft=kind==='lounge',color=soft?leather:timber
       for(let j of S)for(let i of S){
          B((w*.5-.062)*j,.207,(depth*.5-.054)*i,.067,.407,.063,walnut,0,i*.165)
          B((w*.5-.06)*j,.079,(depth*.5-.031)*i,.069,.026,.083,bronze)
       }
       B(0,.413,0,w,.142,depth,walnut)
       let n=soft?max(2,round(w/.878)):1
       for(let j=0;j<n;j++){
          let x=(w-.09)*((j+.5)/n-.5),s=(w-.109)/n
          B(x,.511,.04,s,.111,depth-.143,soft?leather:red)
          if(soft){
             B(x,.773,.128-depth*.5,s,.611,.191,leather,0,-.151)
             for(let p of S)jewel(x+p*s*.291,.806,.232-depth*.5,.024,.021,.011,ebony)
          }
       }
       if(soft)for(let j of S)B(j*(w*.5-.055),.713,.016,.134,.344,depth-.083,leather)
       else{
          for(let u of S)B((w*.5-.065)*u,.721,.037-depth*.5,.068,.623,.069,timber,0,-.122)
          B(0,.959,-depth*.5,w,.15,.083,walnut,0,-.121)
          B(0,.714,.032-depth*.5,.172,.317,.043,oak,0,-.122)
       }
       return
    }
    if(kind==='round'){
       band(0,.072,0,.313,.144,ebony,9)
       band(0,.389,0,.101,.628,walnut,9)
       band(0,.721,0,w*.5,.111,oak,14)
       band(0,.788,0,w*.479,.033,f?walnut:cotton,14)
       band(0,.913,0,.074,.216,silver,8)
       for(let j=0;j<4;j++){
          let a=j*2.399
          O(.094*cos(a),1.071+.028*cos(a*3.1),.088*sin(a),.084,.086,.072,j%2?red:ivory)
       }
       return
    }
    if(kind==='check'){
       vaultStrip(c,0,.53,0,w,1.032,depth,timber,bronze)
       B(0,1.101,0,w+.113,.103,depth+.084,marble)
       for(let j=0;j<3;j++)vaultStrip(c,w*(j-1)*.308,.529,depth*.5+.082,w*.274,.737,.044,walnut,oak,.022)
       B(.193,1.348,.121,.933,.379,.123,ebony)
       c.text(24,.196,1.336,.19,.773,.196,0,0xe7b973)
       for(let j of S)volume(c,j*w*.351,1.157,.036,j*.227)
       return
    }
    const desk=kind==='reader'||kind==='catalogue',height=desk?.824:.673
    B(0,height-.061,0,w,.122,depth,walnut)
    B(0,height-.126,0,w-.082,.073,depth-.041,oak)
    B(0,height-.201,0,w-.142,.131,depth-.123,timber)
    for(let s of S)for(let j of S){
       B(s*(w*.5-.124),height*.422,j*(depth*.5-.095),.104,height*.834,.115,timber)
       B(s*(w*.5-.124),height*.251,j*(depth*.5-.095),.147,.124,.161,oak)
    }
    if(!desk){volume(c,.06,height,.011,.249);return}
    B(0,height+.009,0,w*.684,.021,depth*.735,green)
    openAtlas(c,-.18,height+.02,.033,-.079)
    for(let j=0;j<3;j++)volume(c,w*.313,height+.02+j*.062,.03,j*.091,.211)
    let z=kind==='catalogue'?0:-depth*.282
    band(.1,height+.046,z,.147,.077,bronze,9)
    R(.1,height+.047,z,.1,height+.689,z,.029,bronze,7)
    if(kind==='catalogue'){
       let g=new d.T.CylinderGeometry(.142,.384,.314,13,1)
       c.add(g,luminous,c.mat.makeTranslation(.097,height+.649,z))
       band(.097,height+.486,z,.386,.026,bronze,13)
       for(let j=0;j<5;j++)volume(c,-.933,height+.02+.062*j,-.232,.1+j*.049,.25)
    }else{
       B(.1,height+.572,z,.473,.139,.201,f?bronze:green)
       B(.1,height+.504,z,.419,.061,.187,luminous)
    }
 })
}
function prepareView(group,view,site){
 if(site.current!==0)return
 const [x,z]=site.toLocal(view.x,view.z),y=view.y-site.Y-eye
 const inside=inFoot(x,z,.121)&&y<34.012
 const f=yLevel(y),stair=x< -38.091&&z>4.373&&z<15.07
 const verge=x> -63&&x<12&&z> -8.061&&z<52.047
 const entry=x> -39.981&&x< -30.083&&z>26.311&&z<49.661&&y<5.137
 let mask=0,detail=0
 if(inside){
    mask=1<<f
    if(stair||x< -43.819&&abs(y-avg(grade,library))<4.841)mask|=3
    detail=mask
 }else if(y<27.154){
    mask=3
    if(verge&&y<12.351||entry)detail|=1
    if(verge&&y>7.114)detail|=2
 }
 const carved=(!inside||entry||x>E-2.192||z>A-2.437)&&y<43.881
 const stairs=inside&&z<26.444&&(x< -27.123||stair)
 const flags=mask+4*detail+16*carved+32*stairs
 if(group.ucVisible===flags)return
 group.ucVisible=flags
 for(let child of group.children){
    let tags=child.material?.userData
    if(tags?.ucSpot){child.visible=carved;continue}
    const code=tags?.ucDeck
    if(!code)continue
    let show=!!((code[1]===0?mask:detail)&(1<<code[0]))
    if(code[1]===3&&!code[0])show=stairs
    child.visible=show
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.fifthUniversity||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(b.x,0,b.z,b.ry,()=>{
    if(d.near)k.phases(function prints(){assets(k,d.a)},function hallPalette(){palette(d)})
    for(let east of [false,true]){
       for(let i=0;i<(east?5:7);i++){
          if(d.near)for(let f=0;f<3;f++)k.phases(function ashlar(){frontBay(d,east,i,f)})
          else k.phases(function ashlar(){for(let f=0;f<3;f++)frontBay(d,east,i,f)})
       }
       k.phases(function cornice(){trimStone(d,east)},function marble(){shields(d,east)})
    }
    k.phases(function entrance(){columns(d)},function marquee(){frontDoor(d)})
    for(let north of [false,true])k.phases(function annex(){service(d,north)})
    k.phases(function crown(){roof(d)})
    if(!d.near)return
    for(let f=0;f<2;f++){
       k.phases(function floors(){floorsAt(d,f)},function doors(){portals(d,f)},function atrium(){hall(d,f)},function writing(){sideRooms(d,f)})
       if(!f)k.phases(function marbleStair(){grandStair(d)})
       if(f){
          k.phases(function library(){reading(d)})
          for(let x of alcoves)k.phases(function fresco(){crossVault(d,x)})
       }
       fillRoom(d,f)
    }
 })
}
const bins=['1034800']
;(window.Landmarks||={}).fifthUniversity={
 bins,ignoreBins:bins,north:29,lon:-73.975160928,lat:40.76136437,w:138,depth:66,h:50.663,
 label:'University Club',nearRange:44,midRange:306,phased:true,phaseMid:true,phaseFar:true,
 build,block,walk,lifts,prepareView,readers,diners
}
})()
