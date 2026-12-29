// United Nations Headquarters, Turtle Bay. Flag and artwork notes in docs/art.md.
;(()=>{
const pi=Math.PI,tau=2*pi,{sin,cos,atan2,hypot,abs,round}=Math,signs=[-1,1]
const silver=0xc4c9c8,cream=0xe6e3dd,trim=0xbebbb6,gray=0x888d90,slate=0x50595f,coal=0x262b2f
const gold=0xccaa5a,blue=0x2078ad,brass=0x76614a,patina=0x465246,stone=0xb1aba0
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const circle=(x,z,r)=>Array.from({length:32},(_,i)=>[x+r*sin(i*tau/32),z+r*cos(i*tau/32)])
const westWall=z=>-58.085-.001061*(z+89.17)**2
const promenade=z=>-87.11-.00243*(z+87.56)**2
const forecourtTrees=[-43.12,-33.15,-22.24,-14.73,14.84,23.86,34.26]
const benches=[26.782,-30.73].flatMap(z=>Array.from({length:4},(_,j)=>[-76.288+j*9.665,z]))
// Secretariat, Assembly and the gardens may enter or cancel together.
// Keep a single in-progress paint cursor until all 2730 blinds are ready.
function finishes(k,phase,texture,raster){
 const T=k.T,m={}
 const rand=k.rng(1949)
 function surface(w,h,draw,rough=.72,metal=0,x=1,y=1){
   const map=texture(w,h,c=>phase(function facadePaint(){draw(c,w,h)}),true)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y)
   return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal})
 }
 for(let [name,color,W,H] of [['cream','#e4e0d9',1.27,.89],['limestone','#d0cdc4',1.408,.652],['pavers','#bdafa1',1.104,1.104],['marble','#d8d8d5',1.424,1.564]]){
   m[name]=surface(512,512,(c,w,h)=>{
     c.fillStyle=color;c.fillRect(0,0,w,h)
     for(let j=0;j<6;j++)for(let i=0;i<6;i++){
       let x=i*w/6,y=j*h/6
       c.fillStyle='rgba(43,32,28,'+rand()*(name==='marble'?.14:.077)+')'
       c.fillRect(x,y,w/6,h/6)
       c.strokeStyle='#393b3e64';c.lineWidth=.81;c.strokeRect(x,y,w/6,h/6)
       c.strokeStyle='#fffa';c.strokeRect(x+1,y+1,w/6-2,h/6-2)
       if(name==='marble')for(let p=0;p<17;p++){
         let sx=x+rand()*76,sy=y+rand()*74
         c.strokeStyle='rgba(57,64,74,'+rand()*.12+')';c.lineWidth=.3+rand()*1.7
         c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+4,sy+7,sx+8,sy+9);c.stroke()
       }
     }
     for(let start=0;start<4600;start+=1150)phase(function weathering(){
       for(let i=start;i<start+1150;i++){
          c.fillStyle=i%2?'#382f3014':'#fff2';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*2)
       }
       raster(c)
     })
   },.737,.01,1/(6*W),1/(6*H))
 }
 m.pavers.name='UN · river edges'
 m.curtain=surface(1120,1560,(c,W,H)=>{
   // A single fitted facade map, ten structural bays of seven panels.
   const colors=['#407078','#437779','#528384','#5a8783','#40656b','#527f7e']
   for(let bay=0;bay<70;bay+=5)phase(function blindPanels(){
     for(let x=bay;x<bay+5;x++)for(let y=0;y<39;y++){
       let X=x*16,Y=(38-y)*40
       c.fillStyle=colors[Math.floor(rand()*colors.length)];c.fillRect(X,Y,16,40)
       c.fillStyle='#2c4549';c.fillRect(X,Y,16,11)
       c.fillStyle='#7c9591';c.fillRect(X,Y+1,16,2)
       if(rand()<.427){
          const h=5+rand()*20
          c.fillStyle=rand()>.93?'#d4b371':'#adc5b56b';c.fillRect(X+1,Y+12,14,h)
          c.fillStyle='#3c535b80'
          for(let j=0;j<h;j+=2.71)c.fillRect(X+1,Y+12+j,14,.662)
       }
       c.fillStyle='#a0aeae';c.fillRect(X,Y+11,16,.98);c.fillRect(X,Y+38,16,1.13)
       c.fillRect(X,Y,x%7?.689:1.247,40)
       if([5,15,27,38].includes(y)){
         c.fillStyle='#2c393f';c.fillRect(X,Y,16,40)
         c.fillStyle='#708183'
         for(let i=0;i<13;i++)c.fillRect(X,Y+i*3,16,1.26)
         c.fillStyle='#939b9b';c.fillRect(X,Y,1.274,40)
       }
     }
     if(bay%10===5)raster(c)
   })
   phase(function reflection(){
     const sky=c.createLinearGradient(0,0,0,H)
     sky.addColorStop(0,'#95c5d379');sky.addColorStop(.61,'#6899a120');sky.addColorStop(1,'#1b2635a1')
     c.fillStyle=sky;c.fillRect(0,0,W,H)
     for(let x=-30;x<W;){
       const w=36+rand()*155,h=72+rand()*412
       c.fillStyle='rgba(18,34,43,'+(rand()*.17+.14)+')';c.fillRect(x,H-h,w,h)
       for(let i=0;i<5;i++){c.fillStyle='#bac6c518';c.fillRect(x+3+i*w/5,H-h,w*.072,h)}
       x+=w+rand()*16
     }
     raster(c)
   })
 },.247,.096)
 m.curtain.onBeforeCompile=shader=>{
   window.CityLocalGlass?.(k,shader,true)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
     vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float haze=smoothstep(-.12,.43,ray.y);
     float cloud=smoothstep(.42,.97,sin(8.*ray.x+4.*ray.z)*.6+cos(23.*ray.y-3.*ray.x)*.43);
     vec3 skyTint=mix(vec3(.022,.047,.059),vec3(.215,.415,.64)+vec3(.39)*cloud,haze);
     #ifdef CITY_LOCAL_GLASS
       // The Secretariat's ten seven-light bays and louvered service floors
       // remain registered to their fitted elevation.
       vec3 W=inverseTransformDirection(normal,viewMatrix);
       vec3 P=cameraPosition-(vViewPosition*mat3(viewMatrix));
       vec2 bay=vMapUv*vec2(70.,39.);
       vec2 face=fract(bay);
       float y=floor(bay.y);
       float louver=step(.5,min(min(abs(y-5.),abs(y-15.)),min(abs(y-27.),abs(y-38.))));
       float occ=smoothstep(.043,.091,face.x)*(1.-smoothstep(.923,.988,face.x));
       float clear=occ*(1.-smoothstep(.632,.716,face.y))*louver;
       vec2 slope=vec2(dot(ray.xz,vec2(W.z,-W.x)),ray.y)/max(.099,dot(W,ray));
       float nearField=1.-smoothstep(87.,194.,length(vViewPosition));
       slope+=.009*(face-.5)*nearField;
       vec3 top=mix(vec3(.849,1.032,1.23),vec3(.177,.381,.64),haze);
       vec3 bounce=mirrorVista(P,W,slope,skyTint,top,.856);
       #ifdef NY_SKY_AVAILABLE
         if(nearField<.986)bounce=mix(bounce,nySky(ray,top,2.13),.281*(1.-nearField)*haze);
       #endif
       float warmth=mirrorHash(floor(bay/vec2(5.,1.)));
       float blinds=1.-smoothstep(.168,.324,diffuseColor.g);
       float gain=(.194+.317*edge)*(.847+.284*warmth);
       vec3 realGlass=outgoingLight*(.831-.29*edge)+bounce*vec3(.665,.973,.959)*gain;
       float ceiling=1.-smoothstep(.018,.036,abs(face.y+slope.y*.21-.618));
       realGlass+=vec3(.122,.116,.081)*blinds*ceiling*nearField*step(.75,warmth);
       outgoingLight=mix(outgoingLight,realGlass*vec3(.679,1.062,.934),clear);
     #else
     outgoingLight=mix(outgoingLight,skyTint,.135+edge*.446);
     #endif
     #include <opaque_fragment>
   `)
 }
 m.curtain.customProgramCacheKey=()=> 'TurtleBay.cladding.2'
 m.glass=k.finish('glass')
 m.iron=k.mat(0x313739,.517,.372)
 m.brass=k.mat(0xd7aa53,.304,.537)
 m.white=k.mat(0xe7e4db,.56,.145)
 return m
}
function kit(k,lod){
 const {T,box,group,rod}=k,near=lod===0,far=lod>1,m=k.shared.unPal,plane=new T.PlaneGeometry()
 function face(x,y,z,w,h,mat,u=1,v=1){
   k.add(plane,mat,new T.Matrix4().makeScale(w,h,1).setPosition(x,y,z),u,v)
 }
 function label(x,y,z,w,h,msg,ink='#f4f1e7',bg='#007ab4'){
   if(!m[msg]){
     const map=k.tex(768,96,c=>{
       c.fillStyle=bg;c.fillRect(0,0,768,96)
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
       c.font='bold 66px Arial';c.fillText(msg,384,51,732)
     })
     m[msg]=new T.MeshStandardMaterial({map})
   }
   face(x,y,z,w,h,m[msg])
 }
 function edge(a,b,fn){
   let [x,z]=a,[X,Z]=b
   group((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>fn(hypot(X-x,Z-z)))
 }
 function panel(points,indices,paint,uv){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
   if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
   g.setIndex(indices);g.computeVertexNormals();k.add(g,paint)
 }
 function floor(path,y,paint){
   const ind=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[]).flatMap(([a,b,c])=>[a,c,b])
   panel(path.map(([x,z])=>[x,y,z]),ind,paint,path)
 }
 function glazing(x,y,z,w,h,n,levels,paint=m.glass){
   face(x,y+h/2,z,w,h,paint)
   if(far)return
   for(let j=0;j<=n;j+=near?1:2)box(x+w*(j/n-.5),y+h/2,z+.056,j%4?.075:.132,h,.187,j%4?gray:silver)
   for(let j=0;j<=levels;j++){
     const Y=y+h*j/levels
     box(x,Y,z+.084,w,.156,.172,silver)
     if(near&&j>0){
       box(x,Y-.491,z+.033,w,.801,.082,slate)
       box(x,Y-.913,z+.084,w,.064,.162,silver)
     }
   }
 }
 function doors(x,y,z,w,h,metal=brass){
   box(x,y+h/2,z,w,h,.163,coal)
   if(far)return
   for(let s of signs){
     const X=x+w*.244*s
     box(X,y+h/2,z+.098,w*.476,h*.971,.122,metal)
     face(X,y+h*.561,z+.168,w*.397,h*.771,m.glass)
     if(near)box(x+s*.146,y+1.23,z+.272,.046,.752,.061,silver)
   }
 }
 return {T,k,m,box,group,rod,near,far,face,edge,panel,floor,glazing,doors,label}
}
function annex(C){
 const {k,m,near,far,box:B,rod:R,group:G,glazing,doors,label,face}=C
 // The low cantilever continues beneath the Annex. Keep its open bays
 // and the marble spandrel in line with the terrace under the dish.
 G(55.963,0,49.687,pi/2,()=>{
    glazing(0,5.507,.024,27.708,4.171,19,1)
    B(0,4.975,2.389,30.679,.879,5.171,m.cream)
    B(0,4.613,2.372,30.572,.341,5.157,0x465059)
    B(0,10.143,.478,30.816,.721,1.18,m.marble)
    B(0,1.852,.141,30.346,4.926,.397,0x23292b)
    if(!far)for(let j=-2;j<=2;j++){
       const x=j*6.061
       B(x,1.229,.449,.521,6.532,.511,0x565f63)
       B(x,4.321,2.813,.527,.286,4.242,0x474d4d)
       if(near){
          B(x+1.623,4.437,2.96,1.119,.087,.182,cream)
          for(let a=-2;a<=2;a++)B(x,1.523+.458*a,.347,5.366,.082,.103,0x40484d)
       }
    }
    if(near)for(let j=-4;j<=4;j++)B(j*3.437,7.716,.219,.221,4.361,.343,silver)
 })
 B(34.185,10.596,50.338,42.761,.231,28.891,0xb1aca4)
 B(30.843,10.948,52.091,20.243,.684,12.616,0x99958e)
 B(30.843,11.308,52.091,20.272,.23,12.627,trim)
 B(30.843,11.526,52.091,12.695,.323,6.669,0x646a6b)
 if(far)return
 for(let s of signs){
    B(34.159,10.913,50.341+s*14.334,42.783,.481,.17,m.cream)
    B(34.159+s*21.344,10.871,50.34,.178,.48,28.341,m.cream)
 }
 if(near){
    for(let x=-9;x<=9;x++)B(30.843+x*.661,11.724,52.091,.13,.097,6.778,silver)
    for(let i=0;i<7;i++)B(13.173+i*4.333,9.517,65.452,3.966,.78,.677,0x99a5a6)
 }
}
function secretariat(k,lod){
 const C=kit(k,lod),{T,m,near,far,group,box,rod,face,glazing,doors,label,floor}=C
 const width=21.1388,depth=86.4514,H=155.372,pitch=85.337/70
 const foot=H/39
 box(0,H/2-.74,0,width-.699,H+1.48,depth-.551,coal)
 for(let s of signs){
   // Windowless Vermont marble end walls.
   box(0,H*.5-.652,(depth-.437)*.5*s,width,H+1.304,.437,m.marble)
   group(s*width/2,0,0,s*pi/2,()=>{
     face(0,H*.5,-.104,85.489,H,m.curtain)
     if(!far){
       for(let j=0;j<=70;j+=near?1:7){
         const X=(j-35)*pitch
         box(X,(H+foot)/2,.012,j%7?.064:.154,H-foot,.253,j%7?0x8a9da0:silver)
       }
       for(let j=1;j<=39;j++){
         const y=j*foot
         box(0,y-.077,.011,85.421,.163,.29,silver)
         if(near)box(0,y-1.115,.04,85.36,.092,.176,0x9aadb2)
       }
       for(let j of [5,15,27,38])for(let l=0;l<14;l+=near?1:3)box(0,foot*(j+(l+.5)/14),.118,85.411,.106,.116,slate,0,.209)
       glazing(0,-.66,.034,85.321,4.694,70,1)
       if(near){
         for(let j=-5;j<=5;j++){
            const x=j*7*pitch
            box(x,1.79,.312,.622,4.51,.637,m.marble)
            box(x,.261,.347,.691,.574,.683,gray)
         }
       }
       if(s<0){
         for(let j=-2;j<=2;j++)doors(j*2.996,0,.321,2.81,3.091,gray)
         box(0,4.27,4.379,24.81,.455,9.697,cream)
         box(0,4.044,4.48,24.88,.117,9.621,slate)
         label(0,3.831,9.345,8.774,.813,'UNITED NATIONS','#efefeb','#343f43')
         for(let t of signs)for(let z of [2.37,8.34])rod(t*10.386,-.67,z,t*10.386,4.03,z,.125,silver)
         if(near)for(let j=-10;j<=10;j++)box(1.127*j,3.946,4.94,.084,.127,8.19,gray)
       }
     }
   })
 }
 box(0,H+.126,0,width+.171,.254,depth+.082,trim)
 if(!far){
   for(let s of signs){
     box(10.451*s,H+.473,0,.267,.786,86.59,silver)
     box(0,H+.471,43.183*s,21.17,.803,.271,silver)
   }
   for(let i=-2;i<=2;i++){
     box(0,H+.763,i*15.73,11.041,1.041,12.241,gray)
     for(let j of signs)rod(j*2.63,H+1.234,i*15.73,j*2.63,H+1.478,i*15.73,2.381,slate,12)
   }
 }
 // Dag Hammarskjöld Library at First Avenue and 42nd Street.
 box(-65.247,8.203,52.826,65.47,20.316,24.182,m.marble)
 for(let s of signs)group(-65.247,0,52.826+s*12.12,s>0?0:pi,()=>{
   const W=61.41
   glazing(0,.387,.064,W,16.633,36,3)
   for(let j=0;j<4;j++)box(0,.472+j*5.521,.212,W+.381,.813,.686,m.marble)
   if(!far)for(let j=0;j<=18;j++)box((j-9)*W/18,8.881,.183,.281,16.712,.559,m.cream)
   if(s===-1){
     doors(23.813,.117,.461,3.281,3.441)
     if(!far)label(-.713,5.998,.575,18.705,.732,'DAG HAMMARSKJÖLD LIBRARY','#252d30','#d9d8d2')
   }
 })
 box(-65.19,18.428,52.808,65.83,.35,24.632,cream)
 box(-65.53,18.982,52.375,52.36,1.083,11.61,gray)
 // Lower south annex and glazed link between the library and Secretariat.
 box(-21.01,4.604,48.258,22.953,11.305,6.664,m.limestone)
 box(-24.58,1.694,58.381,15.667,5.825,13.454,m.limestone)
 box(-3.103,4.519,54.167,27.218,11.834,21.824,m.cream)
 box(33.14,4.519,49.718,45.488,11.834,30.567,m.cream)
 glazing(19.38,.332,65.116,68.78,8.618,41,2)
 group(33.36,0,34.338,pi,()=>glazing(0,.441,.049,42.238,8.526,24,2))
 group(-21.07,0,44.862,pi,()=>glazing(0,.257,.047,21.215,8.725,15,2))
 k.phases(function annexBay(){annex(C)})
 // Pool plaza, centered on the circular forecourt surveyed on the orthophoto.
 if(!far){
   // The plaza and water use the same sloping datum as First Avenue.
   k.phases(function plaza(){forecourt(C)})
 }
}
// Paving and centerlines are expressed once in the Secretariat's frame.
// The same metric surface follows the live relief for the gate, flag
// bases, sculpture plinths and walk. Raw Y=0 would bury the north plaza.
const Field=(()=>{
 const {floor,min,max,ceil}=Math
 const c=.99803207957,s=.06270540765,originX=794.09176,originZ=-3973.03809
 const facadeX=-34.334,darkPitch=2.589
 const front=-184.22,back=-68.1,court=-218.385,north=-340.476
 const east=z=>2*facadeX-westWall(z)
 const pavers=.114
 let height=()=>0,datum=0
 function init(k){
    height=k.height||(()=>0);datum=height(originX,originZ)
 }
 const level=(x,z)=>height(originX+x*c+z*s,originZ+z*c-x*s)-datum
 function ground(x,z){
    let y=level(x,z)
    if(z> -41.71&&z<30.1){
       // Keep a circular, level rim within the larger slope. Blend back
       // into the drive so the water and its coping meet all the way round.
       const t=max(0,min(1,(hypot(x-poolX,z-poolZ)-21.834)/13.719))
       y=max(y,poolDatum*(1-t*t*(3-2*t)))
    }
    return pavers+y
 }
 function walk(u,v){
   const x=u-64,z=v-135
   const memorial=Roses.on(x,z)
   if(memorial!==undefined)return memorial
   const quay=Shore.walk(x,z)
   if(quay!==undefined)return quay
   if(z<north||z>40.704||x<(z< -178.087?-94.27:-106.69)||x>(z< -132.105?65.58:10.36))return
   if(z>=front&&z<back&&x>=westWall(z)&&x<=east(z))return
   if(z>front-1.473&&z<front&&abs(x-facadeX)<33.55)return
   return ground(x,z)
 }
 function stonework(C){
   const {T,m,k}=C
   if(m.terrace)return m.terrace
   const scanned=!!(k.shared?.grassScan&&window.CityLawnSurface)
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.873})
   mat.name='UN · plaza courses'
   mat.customProgramCacheKey=()=>scanned?'un.pavers.2':'un.pavers.1'
   mat.onBeforeCompile=q=>{
      q.vertexShader='varying vec2 lawnUV;\n'+q.vertexShader.replace('#include <project_vertex>',`
          vec2 rel=(modelMatrix*vec4(transformed,1.)).xz-vec2(794.09176,-3973.03809);
          lawnUV=mat2(.99803208,.06270541,-.06270541,.99803208)*rel;
          #include <project_vertex>`)
      q.fragmentShader=`
       varying vec2 lawnUV;
       vec2 northBed=vec2(0.);
       float envHash(vec2 p){
          vec3 s=fract(vec3(p.xyx)*vec3(.1031,.1146,.1257));
          s+=dot(s,s.yzx+23.17);
          return fract((s.x+s.y)*s.z);
       }
       float envNoise(vec2 p){
          vec2 a=floor(p),v=fract(p);v=v*v*(3.-2.*v);
          return mix(mix(envHash(a),envHash(a+vec2(1.,0.)),v.x),
             mix(envHash(a+vec2(0.,1.)),envHash(a+1.),v.x),v.y);
       }
       float border(float w,float r,float aa){return 1.-smoothstep(w-aa,w+aa,r);}
       float joint(vec2 p,float w){
          vec2 d=abs(fract(p+.5)-.5),aa=.67*fwidth(p)+.0005;
          vec2 lines=(1.-smoothstep(vec2(w),w+aa,d))*(1.-smoothstep(.029,.258,aa));
          return max(lines.x,lines.y);
       }
       float shade(vec2 p){return exp(-dot(p,p));}
       vec3 stoneCourse(){
          vec2 uv=lawnUV;
          vec2 lawnDx=dFdx(uv),lawnDy=dFdy(uv);
          float x=uv.x,z=uv.y;
          float dx=length(fwidth(uv))+.001;
          float fine=1.-smoothstep(.013,.121,dx);
          float noise=envNoise(uv*.287)-.5;
          float stain=envNoise(uv*1.724)-.5;
          float grain=envHash(floor(uv*237.))-.5;
          vec3 gravel=vec3(.313,.281,.228);
          vec3 granite=vec3(.483,.465,.431);
          vec3 shadow=vec3(.121,.128,.135);
          vec3 asphalt=vec3(.131,.123,.122)*(1.+.142*stain+.267*noise);
          vec3 grass=vec3(.135,.212,.065);
          float moss=envNoise(uv*.116);
          float leaf=envNoise(uv*8.115);
          grass*=.951+.31*stain+.37*noise+.53*(leaf-.5);
          grass*=.912+.087*abs(sin(.671*x))+.04*sin(.385*z);
          grass=mix(grass,vec3(.164,.129,.059),smoothstep(.61,.944,moss)*.49);
          vec2 p=(uv+vec2(34.334,184.22))/vec2(1.2945,1.283);
          float grating=joint(p,.003);
          float chips=envHash(floor(p))-.5;
          float spread=1.+.182*chips+.134*noise+.101*stain+.222*fine*grain;
          vec3 slab=granite*spread*(1.-.551*grating);
          vec3 stone=slab;
          if((z< -218.385&&x> -88.7)||x>11.648){
             vec2 paths=abs(uv-vec2(16.719,-216.417));
             float tx=min(min(paths.x,abs(x-35.913)),abs(x-61.794));
             float tz=min(min(abs(z+251.912),abs(z+291.871)),abs(z+322.105));
             float west=abs(x+76.717);
             float dirt=min(west,tx);
             if(x>15.)dirt=min(dirt,min(tz,min(abs(z+218.449),abs(z+181.716))));
             if(z< -289.)dirt=min(dirt,abs(z+335.044)*step(0.,x+60.)+44.*step(x,-60.));
             if(x>10.933&&x<16.)dirt=min(dirt,abs(z+213.131));
             if(x> -84.&&x< -57.)dirt=min(dirt,abs(z+242.045));
             if(z> -221.41&&x<16.)dirt=min(dirt,abs(z+219.471));
             float garden=min(abs(x-35.911),abs(x-61.683));
             float hedge=border(.291,abs(dirt-2.114),dx*.562);
             float a=border(1.749,dirt+.046*stain,dx*.651);
             ${scanned?`
             if(a<.999){
               vec2 rel=cameraPosition.xz-vec2(794.09176,-3973.03809);
               mat2 grid=mat2(.99803208,.06270541,-.06270541,.99803208);
               vec2 eye=grid*rel-uv;
               float rim=min(dirt-1.749,length(uv-vec2(-24.461,-249.722))-1.807);
               grass=ctMown(uv+vec2(24.461,249.722),eye,lawnDx,lawnDy,rim,.727,northBed);
               northBed=northBed*grid*(1.-a);
             }`:''}
             stone=mix(grass*(1.-.219*hedge),gravel*spread*(.91+.154*leaf),a);
             stone*=1.-.187*shade((uv-vec2(-24.461,-249.722))*.35);
          }else if(z< -184.22&&z> -218.385&&x> -77.126){
             float stripe=abs(fract(p.x*.5+.5)-.5);
             float edge=border(.25,stripe,min(.228,dx*.244));
             float seam=1.-.232*border(.0033,abs(stripe-.25),min(.091,.179*dx));
             stone=mix(vec3(.566,.546,.529),vec3(.164,.177,.208),edge);
             stone*=seam*spread*(1.-.495*grating);
             // Footfall grime, runoff, soft canopy shade and contact at
             // the two raised beds flanking the bronze thresholds.
             vec2 north=vec2(abs(x+34.334),-z-184.22);
             float worn=(1.-smoothstep(.293,1.465,abs(mod(north.x+2.589,5.178)-2.589)))
                 *(1.-smoothstep(4.81,19.7,north.y))*step(north.x,7.654);
             vec2 plan=max(vec2(0.),abs(north-vec2(18.844,1.914))-vec2(2.897,1.183));
             float soil=shade(plan*2.7)*.431+shade(plan*.81)*.203;
             float over=1.-smoothstep(2.034,4.661,north.y);
             over*=1.-smoothstep(13.917,15.853,north.x);
             float drain=1.-smoothstep(.031,.168,abs(north.y-3.869+stain*.172));
             float chalk=(1.-smoothstep(0.,.056,abs(stripe-.25)))*stain;
             stone*=(1.-.24*worn*(.51+stain)-.193*over-.087*drain+.193*chalk)*(1.-soil);
             float beds=(x+57.694)/7.811;
             float tree=shade(vec2((fract(beds+.5)-.5)*2.917,(z+213.94)*.522));
             stone*=1.-.294*tree*step(-61.,x)*step(x,1.);
          }else if(z>=-184.22&&z< -68.1){
             float lane=-87.11-.00243*(z+87.56)*(z+87.56);
             float line=x-lane;
             float square=max(abs(fract(p.x*.5+.5)-.5),abs(fract(p.y*.5+.5)-.5));
             vec3 panels=mix(shadow,granite,border(.245,square,min(.199,dx*.214)));
             stone=panels*spread*(1.-.46*grating);
             if(x< -68.5){
                stone=slab;
                if(z> -156.317){
                  float lawn=border(-3.119,line,dx);
                  float drive=border(8.623,line,dx);
                  float curb=border(.202,abs(line-8.62),dx*.61)+border(.162,abs(line-1.13),dx*.61);
                  float yellow=border(.032,abs(line-7.34),dx*.381)*step(4.726,mod(z+22.,8.58));
                  stone=mix(stone,asphalt,drive*step(1.112,line));
                  stone=mix(stone,vec3(.509,.361,.082),yellow*.77);
                  stone=mix(stone,slab,curb);
                  stone=mix(stone,grass,lawn);
                }
             }
          }else if(z>=-68.1){
             float r=distance(uv,vec2(-60.21,-5.81));
             float outer=border(23.21,r,dx);
             float inner=border(20.449,r,dx);
             float kerb=max(border(.18,abs(r-22.953),dx),border(.151,abs(r-20.373),dx));
             float ring=border(32.31,r,dx);
             float run=step(-82.06,x)*step(x,-77.476)*step(z,-14.5);
             float wide=max(ring,max(border(6.719,abs(z+7.541),dx),run));
             float poolShade=shade(vec2((x+24.62)*.288,(z-.711)*.056));
             stone=mix(slab,asphalt,wide);
             stone=mix(stone,slab,max(outer-inner,kerb));
             stone*=1.-.16*poolShade;
             if(x< -92.446&&z< -18.)stone=grass;
          }
          if(x>38.197&&x<60.762&&z> -181.625&&z< -132.447){
              stone=vec3(.237,.219,.183)*spread*(.829+.377*leaf+.394*fine*grain);
              stone*=.93+.088*smoothstep(0.,1.44,abs(x-41.922));
          }
          if(x< -87.241&&z> -234.41&&z< -195.)stone=slab;
          return stone*(.994+.091*noise+.213*grain*fine);
       }
      `+q.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          diffuseColor.rgb*=stoneCourse();`)
      if(scanned){
        window.CityLawnSurface(k,q)
        q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          normal=normalize(normal+mat3(viewMatrix)*vec3(northBed.x,0.,northBed.y)*.79);
        `)
      }
   }
   return m.terrace=mat
 }
 // The assembly and library meet at z=-68.1. Use identical spans along
 // that join so there is no seam when one record changes detail first.
 function sheet(C,a,b,left,right){
   const {T,k,near}=C
   const step=near?2.43:4.31
   const rows=ceil((b-a)/step)
   const edge=(f,z)=>typeof f==='number'?f:f(z)
   const columns=ceil((edge(right,a)-edge(left,a))/step)
   const p=[],idx=[]
   for(let j=0;j<=rows;j++){
      const z=a+(b-a)*j/rows
      const x0=edge(left,z),x1=edge(right,z)
      for(let i=0;i<=columns;i++){
         const x=x0+(x1-x0)*i/columns
         p.push(x,ground(x,z),z)
         if(j&&i){
            const u=j*(columns+1)+i,n=u-columns-1
            idx.push(n-1,u-1,n,n,u-1,u)
         }
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,stonework(C))
   if(near&&a===north&&window.CityLawnRoots){
      // Keep the clipped grass on the gridded surface. The diagonal
      // matters at the crest. A second terrain lookup would move it.
      const nx=columns+1,levels=new Float32Array(nx*(rows+1))
      for(let j=0;j<levels.length;j++)levels[j]=p[j*3+1]
      const position=(x,z)=>{
        const u=(x-left)*columns/(right-left),v=(z-a)*rows/(b-a)
        const i=floor(u),j=floor(v),dx=u-i,dz=v-j,n=j*nx+i
        if(dx+dz<1)return levels[n]*(1-dx-dz)+levels[n+1]*dx+levels[n+nx]*dz
        return levels[n+nx+1]*(dx+dz-1)+levels[n+nx]*(1-dx)+levels[n+1]*(1-dz)
      }
      const clear=(x,z)=>(x+24.461)**2+(z+249.722)**2<4.41||x< -56.88&&abs(z+242.045)<2.037
      window.CityLawnRoots(k,'UN North',-29.5,-277,82,110,position,clear)
   }
 }
 function northField(C){
   const {k}=C
   k.phases(function northLawn(){sheet(C,north,court,-94.27,65.58)},
     function striped(){sheet(C,court,front,-94.27,65.58)},
     function riverPath(){
       sheet(C,front,-132.105,z=>east(z)-.091,65.58)
       sheet(C,-132.105,back,z=>east(z)-.091,10.36)
     },
     function dropoff(){
       sheet(C,front,-178.087,-94.27,z=>westWall(z)+.091)
       sheet(C,-178.087,back,-106.69,z=>westWall(z)+.091)
     })
 }
 function lower(C){
    sheet(C,back,40.704,-106.69,10.36)
 }
 return {init,walk,ground,level,northField,lower}
})()
// The pool carries the black and pale Greek pebble bands under a
// rippled water surface. Reflect the fitted Secretariat, the tree line,
// the sculpture and central spray along the eye's reflected vector.
const poolX=-60.21,poolZ=-5.81,poolR=19.851,poolDatum=.778
function poolFinish(C){
 const {m,k,T}=C
 if(m.pool)return
 const clock=k.time||{value:0}
 const pool=new T.MeshStandardMaterial({roughness:.348,metalness:.044})
 pool.name='UN · bronze reflection pool'
 pool.customProgramCacheKey=()=>'un.pool.1'
 pool.onBeforeCompile=q=>{
   Object.assign(q.uniforms,{poolTime:clock,bankGlass:{value:m.curtain.map}})
   q.fragmentShader=`
     uniform float poolTime;
     uniform sampler2D bankGlass;
     float seaHash(vec2 u){
       vec3 s=fract(u.xyx*vec3(.13637,.15491,.10133));
       s+=dot(s,s.yzx+19.281);
       return fract((s.x+s.y)*s.z);
     }
     float seaNoise(vec2 u){
       vec2 a=floor(u),b=fract(u);
       b=b*b*(3.-2.*b);
       return mix(mix(seaHash(a),seaHash(a+vec2(1.,0.)),b.x),
         mix(seaHash(a+vec2(0.,1.)),seaHash(a+1.),b.x),b.y);
     }
     vec3 poolLocal(vec3 p){
       return vec3(.99803208*p.x-.06270541*p.z,p.y,.06270541*p.x+.99803208*p.z);
     }
     float poolSpot(vec2 p){return exp(-dot(p,p));}
     vec3 poolRay(vec3 p,vec3 r,float noise){
       float horizon=smoothstep(-.034,.433,r.y);
       vec3 band=mix(vec3(.293,.393,.445),vec3(.214,.464,.717),horizon);
       float u=sin(16.93*r.x+4.72*r.y)+cos(11.56*r.z-22.51*r.y);
       band+=.341*smoothstep(1.19,1.734,u)*horizon;
       float east=max(.001,r.x);
       vec3 a=p+r*((-10.57-p.x)/east);
       vec2 face=vec2(.5+a.z/85.489,a.y/155.372);
       vec3 glass=texture2D(bankGlass,face).rgb;
       if(min(a.y,r.x)>0.&&a.y<155.372&&abs(a.z)<43.221){
          band=mix(glass,vec3(.418,.531,.574),.039+.194*horizon);
          float frame=step(.973,fract(face.y*39.))+.42*step(.929,fract(face.x*70.));
          band+=.122*frame;
          if(a.y<4.47&&abs(a.z)<12.432)band=mix(vec3(.105,.126,.164),vec3(.653,.641,.597),smoothstep(3.8,4.23,a.y));
       }
       vec3 t=p+r*((-25.22-p.x)/east);
       float treeline=smoothstep(2.94,4.241,t.y)*(1.-smoothstep(6.36,8.8,t.y+sin(t.z*.727)*1.413));
       float tree=step(.0,r.x)*step(10.902,abs(t.z))*step(abs(t.z),41.)*treeline;
       band=mix(band,vec3(.052,.093,.035),tree*(.624+.343*noise));
       vec2 n=vec2(-.88755,.46071);
       vec2 axis=vec2(n.y,-n.x);
       vec3 center=vec3(-59.033,2.225,6.368);
       float den=dot(r.xz,n);
       float d=dot((center-p).xz,n)/(den<0.?min(-.0001,den):max(.0001,den));
       vec3 b=p-center+r*d;
       vec2 steel=vec2(dot(b.xz,axis),b.y);
       float s=abs(steel.x+.128);
       if(d>0.){
          if(b.y>-.955&&b.y<-.041&&s<2.846)band=vec3(.027,.034,.037);
          float rim=1.681+.328*sin((b.y-1.144)*.789)-.621*pow(max(0.,b.y-5.3),2.);
          if(s<rim&&b.y>0.&&b.y<6.239&&length(steel-vec2(-.205,5.037))>.621)
            band=vec3(.017,.023,.027)*(.57+noise);
       }
       vec2 v=vec2(-60.21,-5.81)-p.xz;
       float u0=dot(v,r.xz)/max(.001,dot(r.xz,r.xz));
       float y=p.y+u0*r.y;
       float jet=(1.-smoothstep(.27,1.224,length(u0*r.xz-v)))*(1.-smoothstep(3.919,5.733,y));
       band=mix(band,vec3(1.526,1.513,1.331),step(0.,u0)*jet*(.43+.39*noise));
       return band;
     }
   `+q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=poolLocal(cameraPosition-vViewPosition*mat3(viewMatrix)-vec3(794.09176,10.2,-3973.03809));
      vec3 V=normalize(poolLocal(vViewPosition*mat3(viewMatrix)));
      vec2 delta=p.xz-vec2(-60.21,-5.81);
      float radius=length(delta);
      vec2 radial=delta/(radius+.04);
      vec2 t=vec2(poolTime*.367,poolTime*.281);
      float fade=1.-smoothstep(.077,.798,length(fwidth(delta)));
      float a=seaNoise(delta*vec2(2.69,4.73)-t.xy);
      float b=seaNoise(delta*vec2(2.96,7.37)+t.yx);
      float crest=sin(radius*13.223-poolTime*3.347+1.629*a);
      float turbulence=exp(-radius*.164);
      vec2 n=vec2(a-.5,b-.5)*.162+radial*crest*(.006+.059*turbulence);
      n+=vec2(sin(delta.y*11.34+t.x*3.1)*.017,cos(delta.x*14.46-t.y*6.38)*.021);
      n*=.38+.62*fade;
      vec3 N=normalize(vec3(n.x,1.,n.y));
      float facing=max(0.,dot(V,N));
      float fresnel=.039+.785*pow(1.-facing,4.336);
      vec3 R=reflect(-V,N);
      vec3 reflection=poolRay(p,R,a);
      vec2 q=delta+.198*n+.15*V.xz;
      float wave=sin(q.y*2.334)*.377+.031*sin(q.y*4.668-.22);
      float u=abs(fract((q.x+wave)/1.981+.5)-.5);
      float bed=1.-smoothstep(.10,.119,u+.01*a);
      float grit=seaHash(floor(q*192.));
      vec3 pebble=mix(vec3(.467,.36,.168),vec3(.049,.091,.065),bed);
      float ripple=seaNoise(q*vec2(14.18,21.41)+t);
      float caustic=smoothstep(.723,1.027,(a+b)*.5+.14*ripple);
      float shade=1.-.573*poolSpot(vec2((p.x+59.033)*.332,(p.z-6.368)*.236));
      diffuseColor.rgb=pebble*(.639+.671*grit+.581*caustic)*shade;
      float foam=exp(-.218*radius*radius)*(.257+.743*ripple)+.2*exp(-pow(abs(radius-1.682)*2.3,2.));
      float glint=pow(max(0.,dot(R,normalize(vec3(.633,.319,-.624)))),143.);
      float flash=smoothstep(.882,.993,ripple)*(.12+.307*caustic);
   `).replace('#include <opaque_fragment>',`
      vec3 scum=vec3(.046,.107,.112)*(.116+.321*a);
      outgoingLight=mix(outgoingLight*.636+scum,reflection,min(.972,.089+fresnel));
      outgoingLight+=vec3(.931,.981,1.)*(.917*foam+glint+.46*flash);
      #include <opaque_fragment>`)
 }
 pool.userData.noShadow=true
 m.pool=pool
 const spray=new T.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 spray.name='UN · fountain spray';spray.userData.noShadow=true
 spray.customProgramCacheKey=()=>'un.spray.1'
 spray.onBeforeCompile=q=>{
    q.uniforms.poolTime=clock
    q.vertexShader='uniform float poolTime;varying vec2 cloudUV;varying float opacityJet;\n'+q.vertexShader.replace('#include <project_vertex>',`
       float peak=instanceMatrix[0].x,reach=instanceMatrix[1].y,w=instanceMatrix[2].z;
       float phase=instanceMatrix[3].y;
       vec2 axis=normalize(instanceMatrix[3].xz);
       float u=fract(phase+poolTime*inversesqrt(8.*peak/9.81));
       float h=4.*peak*u*(1.-u);
       float a=u*reach;
       vec2 foot=instanceMatrix[3].xz+axis*a+vec2(.312,-.082)*u*u;
       vec3 center=vec3(-60.21+foot.x,1.247+h,-5.81+foot.y);
       vec4 mvPosition=modelViewMatrix*vec4(center,1.);
       float lengthening=.69+2.19*abs(2.*u-1.);
       mvPosition.xy+=position.xy*vec2(w,w*lengthening);
       gl_Position=projectionMatrix*mvPosition;
       cloudUV=uv;opacityJet=clamp((1.-u)*2.41,.234,1.)*(.69+.239*sin(412.826*phase));
    `)
    q.fragmentShader='varying vec2 cloudUV;varying float opacityJet;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q=cloudUV*2.-1.;
       float spot=1.-smoothstep(.037,1.,dot(q,q));
       diffuseColor.a*=spot*opacityJet;
       outgoingLight=vec3(1.89,1.946,2.034)*(.581+.49*opacityJet);
       #include <opaque_fragment>`)
 }
 m.poolSpray=spray
}
function fountain(C){
 const {k,T,m,near}=C
 const count=near?(k.eco?753:1654):374
 const rand=k.rng(19490212)
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),m.poolSpray,count)
 mesh.geometry.addEventListener('dispose',()=>mesh.dispose())
 const matrix=new T.Matrix4()
 for(let i=0;i<count;i++){
    const mode=i%7,core=mode<3,outer=mode===6
    const r=core?.026+.096*rand():outer?.836+1.003*rand():.312+.09*rand()
    const peak=core?3.043+1.047*rand():outer?.08+.389*rand():.627+1.106*rand()
    const reach=core?.201+.783*rand():outer?.206+.684*rand():.711+.921*rand()
    const w=(outer?.041:.081)*(.541+1.263*rand())*(near?(k.eco?1.414:1):1.997)
    const t=i*2.399+.241*rand()
    mesh.setMatrixAt(i,matrix.makeScale(peak,reach,w).setPosition(r*cos(t),rand(),r*sin(t)))
 }
 mesh.name='UN · circular fountain'
 mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false;mesh.frustumCulled=true
 mesh.boundingSphere=new T.Sphere(new T.Vector3(poolX,3.472,poolZ),5.31)
 k.parent.add(mesh)
}
function forecourt(C){
 const {T,k,m,box,rod,face,group,near,floor,label}=C
 const x=poolX,z=poolZ,r=poolR
 Field.lower(C)
 poolFinish(C)
 const n=near?112:54
 rod(x,-.68,z,x,poolDatum+.386,z,r,slate,n)
 const ring=Array.from({length:n},(_,i)=>[x+(r-.169)*sin(i*tau/n),z+(r-.169)*cos(i*tau/n)])
 floor(ring,poolDatum+.464,m.pool)
 for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n
    const point=t=>[x+r*sin(t),z+r*cos(t)]
    C.edge(point(a),point(b),w=>{
       box(0,poolDatum+.346,0,w+.017,.421,.532,0x615d5b)
       box(0,poolDatum+.537,0,w-.002,.113,.615,m.marble)
       if(near)box(0,poolDatum+.407,.273,w+.007,.092,.036,0x484646)
    })
 }
 fountain(C)
 // Three plinth courses beneath the asymmetric pierced bronze.
 group(-59.033,poolDatum,6.368,-1.092,()=>{
   for(let j=0;j<3;j++)box(0,.601+j*.306,0,6.37-j*1.261,.314,4.283-j*.712,0x393b38)
   if(near)label(0,.906,1.794,4.287,.247,'DAG HAMMARSKJÖLD','#e6dfcf','#32322f')
   let p=new T.Shape()
   p.moveTo(-.938,0);p.bezierCurveTo(-1.87,1.51,-2.65,3.606,-1.497,5.466)
   p.bezierCurveTo(-1.072,6.21,-.892,6.523,-.243,6.415)
   p.bezierCurveTo(.326,6.346,1.829,6.042,2.016,5.551)
   p.bezierCurveTo(2.179,4.881,1.538,1.397,.833,0);p.lineTo(-.938,0)
   const hole=new T.Path();hole.absellipse(-.205,5.037,.626,.615,0,tau,true,0);p.holes.push(hole)
   const g=new T.ExtrudeGeometry(p,{depth:.3,bevelThickness:.112,bevelSize:.086,bevelSegments:near?4:1,curveSegments:near?15:6})
   const pos=g.attributes.position,n=g.attributes.normal
   // Bend the cap normals analytically. Triangulating the curved relief
   // as a flat n-gon would leave broad, false facets across the bronze.
   for(let i=0;i<pos.count;i++){
     const X=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),s=z>.13?1:-1
     const a=n.getX(i)-n.getZ(i)*.083,b=n.getY(i)-n.getZ(i)*(.043+.151*sin(y*.487+pi*.5)*s),d=n.getZ(i)
     const l=hypot(a,b,d)||1
     n.setXYZ(i,a/l,b/l,d/l)
     pos.setZ(i,z+.043*y+.083*X+.31*sin(y*.487)*s)
   }
   const patina=m.singleForm||=new T.MeshStandardMaterial({color:0x384046,roughness:.461,metalness:.42})
   patina.customProgramCacheKey=()=>'un.bronze.1'
   patina.onBeforeCompile=q=>{
     q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=cameraPosition-vViewPosition*mat3(viewMatrix);
        float e=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.4);
        float wave=sin((p.x+p.z)*24.+p.y*8.)*.5+.5;
        float fine=fract(52.982*fract(dot(floor(p.zy*299.),vec2(.06711,.00584))));
        outgoingLight=outgoingLight*(.851+.217*fine+.109*wave)+vec3(.071,.099,.108)*e+vec3(.009,.014,.013);
        #include <opaque_fragment>`)
   }
   k.add(g,patina,new T.Matrix4().makeTranslation(0,1.447,-.16))
 })
 // The engraved 1949 foundation block.
 box(-15.65,.54,41.78,1.437,1.088,1.09,slate)
 box(-15.65,1.558,41.78,1.22,.914,.914,0x887e72)
 group(-15.65,0,41.78,pi,()=>{
   if(near){
     label(0,1.672,.463,1.132,.123,'UNITED NATIONS','#211e1c','#948a7e')
     label(0,1.445,.463,.646,.172,'1949','#211e1c','#948a7e')
   }
 })
 if(!near)return
 const rng=k.rng(12537)
 const garden=[]
 for(let z of forecourtTrees){
    const x=-25.22,y=Field.ground(x,z)
    box(x,y+.028,z,2.41,.095,2.395,0x46483f)
    box(x,y+.074,z,2.292,.043,2.278,0x534838)
    for(let s of signs){
       box(x+s*1.155,y+.092,z,.071,.053,2.31,slate)
       box(x,y+.09,z+s*1.155,2.357,.041,.064,slate)
    }
    garden.push([x,z,7.799+rng()*1.928,2.674+rng()*.384,.271,1,y+.075])
 }
 grove(C,garden,'UN pool trees')
 for(let [X,z] of benches){
   const y=Field.ground(X,z)
   box(X,y+.187,z,4.699,.427,.599,0x767777)
   for(let q=-2;q<=2;q++)box(X,y+.438,z+.134*q,4.752,.066,.117,0x835d41)
   for(let s of signs)box(X+s*1.943,y+.422,z,.062,.068,.682,slate)
 }
}
const conferencePath=[[10.552,8.28],[22.865,8.28],[22.865,9.783],[61.281,9.783],[67.974,-132.086],[55.906,-132.086],[55.906,-128.795],[11.825,-128.795],[10.552,-128.076]]
// The East River side combines a lower traffic level and a projecting
// gallery. The display's road elevation is higher than the actual drive,
// so the model keeps a clear envelope above the running lane.
const Shore=(()=>{
 const {min,max,floor,ceil}=Math
 const edgeX=z=>70.811-.06279*z
 const north=-315.68,south=65.824
 const course=z=>Field.level(edgeX(z)-1.617,z)+.044
 const deck=z=>61.281-.047177*(z-9.783)
 const setback=6.076,west=10.552
 const walls=[[west,8.28],[22.865,8.28],[22.865,9.783],[deck(9.783)-setback,9.783],
    [deck(-132.086)-setback,-132.086],[55.906,-132.086],[55.906,-128.795],[11.825,-128.795],[west,-128.076]]
 const walk=(x,z)=>z>=north&&z<=south&&x>=edgeX(z)-2.112&&x<=edgeX(z) ? .024+course(z):undefined
 const banks=[[-315.067,-275.46],[-270.164,-217.018],[-210.218,-133.243]]
 const lamps=16,spacing=(south-north)/lamps
 function blocked(x,z){
    if(x<40||z<north||z>south)return false
    const delta=edgeX(z)-x
    if(delta<.409)return true
    if(delta>1.551&&delta<2.333&&abs((z-north)/spacing-round((z-north)/spacing))<.016)return true
    if(abs(x-65.132)<.298&&banks.some(([a,b])=>z>a&&z<b))return true
    return false
 }
 function promenade(C){
   const {near,far,k}=C
   if(far)return
   const pieces=near?10:5
   for(let j=0;j<4;j++)k.phases(function riverRail(){railing(C,j*4*pieces,4*pieces,lamps*pieces,pieces)})
   k.phases(function border(){borderWalls(C)})
 }
 function railing(C,first,count,n,pieces){
    const {m,box:B,rod:R,near,edge,panel}=C
    const at=i=>{
       const z=north+(south-north)*i/n
       return [edgeX(z),course(z),z]
    }
    for(let i=first;i<first+count;i++){
       const [x,y,z]=at(i),[u,h,v]=at(i+1)
       const span=hypot(x-u,z-v),pitch=atan2(h-y,span)
       const lo=y+.022,hi=h+.022
       panel([[x-2.126,lo,z],[u-2.126,hi,v],[u-.017,hi,v],[x-.017,lo,z]],
             [0,1,2,0,2,3],m.pavers,[[z,.009],[v,.009],[v,2.101],[z,2.101]])
       edge([x,z],[u,v],w=>{
          const Y=(y+h)*.5,W=hypot(span,h-y)
          B(0,Y-.181,1.073,W+.013,.366,2.116,0x76736c,0,0,pitch)
          B(0,Y-.036,2.082,W+.018,.188,.174,0xaea89d,0,0,pitch)
          B(0,Y-.446,-.011,W+.019,.743,.194,0x494946,0,0,pitch)
          B(0,Y+.044,.094,W+.008,.227,.353,0x747477,0,0,pitch)
          B(0,Y+.194,.142,W+.011,.103,.421,0xaaa7a2,0,0,pitch)
          B(0,Y+.887,.144,W+.031,.122,.154,slate,0,0,pitch)
          if(near)B(0,Y+.507,.143,W+.017,.095,.096,0x848985,0,0,pitch)
       })
       B(x-.152,y+.571,z,.152,.919,.157,0x606970)
       if(near){
          B(x-.152,y+.288,z,.231,.098,.231,0x939697)
          B(x-.222,y+.82,z,.038,.073,.187,0xdac37a)
       }
       if(i%pieces===0){
          const X=x-1.901
          R(X,y-.026,z,X,y+6.919,z,.061,slate,6)
          R(X,y,z,X,y+.612,z,.139,0x707472,7)
          R(X,y+6.921,z,X-1.304,y+7.238,z+.071,.048,slate,6)
          B(X-1.521,y+7.223,z+.083,.872,.173,.398,0x50575c)
          B(X-1.561,y+7.122,z+.084,.643,.047,.285,cream)
       }
    }
 }
 function borderWalls(C){
    const {near,box:B,rod:R}=C
    for(let [a,b]of banks){
       const x=65.132,n=ceil((b-a)/(near?2.939:5.414))
       for(let i=0;i<n;i++){
           const z=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,y=Field.ground(x,z),h=Field.ground(x,v)
           const w=hypot(h-y,v-z),t=-atan2(h-y,v-z)
           B(x,(y+h)*.5-.082,(z+v)*.5,.431,.699,w+.011,0x8e867a,0,t)
           B(x,(y+h)*.5+.289,(z+v)*.5,.546,.117,w+.019,trim,0,t)
           B(x,y+.715,z,.068,.881,.064,slate)
           B(x,(y+h)*.5+1.149,(z+v)*.5,.096,.094,w+.031,slate,0,t)
           if(near)for(let j=1;j<9;j++){
              B(x,y+.701+(h-y)*j/9,z+(v-z)*j/9,.034,.81,.034,0x49514f)
           }
       }
    }
 }
 function glass(C){
    const {k,T,m}=C
    if(m.aqua)return
    const tiles=k.tex(384,288,c=>{
       const rnd=k.rng(1962)
       for(let i=0;i<12;i++)for(let j=0;j<3;j++){
           const x=i*32,y=j*96
           const pane=c.createLinearGradient(0,y,0,y+96)
           const hue=Math.floor(rnd()*18)
           pane.addColorStop(0,'rgb(60,'+(122+hue)+','+(143+hue)+')')
           pane.addColorStop(.17,'#639da7')
           pane.addColorStop(.8,'#2c5868')
           pane.addColorStop(1,'#163c48')
           c.fillStyle=pane;c.fillRect(x,y,32,96)
           c.fillStyle='rgba(137,207,220,'+(.017+rnd()*.281)+')';c.fillRect(x,y,32,96)
           if(rnd()>.773){
             c.fillStyle='rgba(197,223,225,.19)';c.fillRect(x+1,y+2,30,16+72*rnd())
           }
           c.fillStyle='#2c474a';c.fillRect(x,y,1.8,96);c.fillRect(x,y+91.9,32,4.1)
           c.fillStyle='#a6bebc';c.fillRect(x,y,1.25,96);c.fillRect(x,y,32,2.16)
           c.fillStyle='#d0e9ea85';c.fillRect(x+2.41,y+8,1.17,76);c.fillRect(x+2.81,y+9,23.65,1.299)
           c.fillStyle='#08172237';c.fillRect(x+28,y+3,2.873,89.97)
       }
    })
    tiles.wrapS=tiles.wrapT=T.RepeatWrapping
    tiles.anisotropy=4
    const glass=new T.MeshStandardMaterial({map:tiles,roughness:.254,metalness:.055})
    glass.name='UN · river curtain';glass.customProgramCacheKey=()=>'un.quayside.1'
    glass.onBeforeCompile=q=>{
       window.CityLocalGlass?.(k,q,true)
       q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
          float haze=smoothstep(-.12,.441,ray.y);
          vec3 skyTint=mix(vec3(.065,.147,.192),vec3(.44,.689,.903),haze);
          vec3 reflected=skyTint;
          #ifdef CITY_LOCAL_GLASS
             vec3 W=inverseTransformDirection(normal,viewMatrix);
             vec3 P=cameraPosition-vViewPosition*mat3(viewMatrix);
             vec2 slope=vec2(dot(ray.xz,vec2(W.z,-W.x)),ray.y)/max(.099,dot(W,ray));
             vec3 horizon=mix(vec3(.457,.774,.941),vec3(.244,.589,.73),haze);
             reflected=mirrorVista(P,W,slope,skyTint,horizon,.773);
          #endif
          vec3 cool=vec3(.321,.652,.716);
          outgoingLight=outgoingLight*vec3(.69,.937,1.027)+reflected*cool*(.294+.479*edge);
          #include <opaque_fragment>`)
    }
    m.aqua=glass
 }
 function lites(C,x,y,z,w,h,n,ranks,sun=false){
    const {m,near,far,box:B,face}=C
    face(x,y+h*.5,z,w,h,m.aqua,n/12,ranks/3)
    if(far)return
    const dx=w/n
    for(let i=0;i<=n;i+=near?1:3){
       const u=x+(i-n/2)*dx,j=i%6===0
       B(u,y+h*.5,z+.096,j?.152:.068,h+.047,j?.269:.182,j?0xb5cbc9:silver)
       if(near&&sun){
          B(u+.092,y+h*.5,z+.261,.049,h-.13,.264,0x769ea2,.217)
          B(u+.131,y+h*.5,z+.392,.029,h-.091,.03,0xb7c8c3)
       }
    }
    for(let i=0;i<=ranks;i++){
       const h0=y+h*i/ranks
       B(x,h0,z+.111,w,.137,.191,0xaebab7)
       if(near&&i){
          B(x,h0-.237,z+.037,w,.274,.073,0x315766)
          B(x,h0-.382,z+.081,w,.054,.178,slate)
       }
    }
 }
 function edgeBand(C,i){
    const {near,far,m,edge,face,box:B,group:G,doors,label}=C
    const a=conferencePath[i],b=conferencePath[(i+1)%conferencePath.length]
    edge(a,b,w=>{
       if(i===3){
          // Four recessed chamber bays and the long, turquoise screen
          // above. Hold the orthophoto's projecting concrete cap over
          // the road while keeping the actual glazing behind the slab.
          face(0,1.234,-setback,w+.076,7.067,0x26282a)
          B(0,4.986,-.302,w+.036,.887,11.784,m.cream)
          B(0,4.688,.954,w+.043,.424,9.675,slate)
          B(0,5.247,5.532,w+.054,.471,.289,m.marble)
          B(0,8.126,-1.673,w+.064,5.792,1.216,m.cream)
          B(0,11.34,-.339,w+.053,.893,3.378,m.marble)
          B(0,11.817,.753,w+.109,.133,.488,0xd0d5d3)
          B(0,15.817,-2.32,w+.081,8.968,.317,0x253d47)
          B(0,20.804,-.377,w+.096,1.642,3.517,m.cream)
          B(0,21.648,-.398,w+.123,.141,3.959,silver)
          lites(C,0,11.773,-1.88,w-5.647,8.384,114,2,true)
          for(let s of signs)B(s*(w*.5-1.411),15.981,-1.106,2.853,8.476,2.603,m.marble)
          for(let j=0;j<4;j++){
             const x=(j-1.5)*w/4
             lites(C,x,5.422,-.941,w*.163,5.526,18,2)
             if(!far){
                B(x,5.841,-.873,w*.163,.677,.133,0x75929c)
                B(x,5.421,-.646,w*.164,.168,.583,silver)
                for(let s of signs)B(x+s*w*.082,8.217,-.822,.571,5.653,.821,m.marble)
             }
          }
          if(far)return
          for(let j=-9;j<=9;j++){
             const x=j*w/20
             B(x,4.362,-.227,.399,.484,11.481,0x373a3c)
             B(x,1.236,-5.641,.543,6.428,.871,0x51555a)
             B(x,15.968,-1.413,.273,8.432,.937,0xb9c8c6)
             if(near){
                B(x+2.797,4.449,1.282,1.281,.073,.212,cream)
                B(x+2.797,4.409,1.286,.998,.026,.179,0xffdfad)
                for(let n=0;n<4;n++)B(x+3.415,1.638+n*.348,-6.024,5.971,.058,.169,0x505453)
             }
          }
          if(near){
             for(let x=-67.126;x<68;x+=2.756)B(x,5.971,5.404,.043,1.139,.053,slate)
             B(0,6.536,5.401,w-.416,.058,.054,slate)
             B(0,6.087,5.401,w-.418,.037,.041,gray)
          }
          return
       }
       // Return walls end at the face of the drive below, leaving the
       // east reveals under the roof and traffic bridge.
       const stop=i===2||i===4
       const width=stop?w-setback:w
       const shift=stop?(i===2?-1:1)*setback*.5:0
       // Meet the upper wall at 4.8135 m. The former strip lapped it by
       // 227 mm on the short ends and shimmered from First Avenue.
       face(shift,1.2525,0,width+.034,7.122,m.cream,width,7.122)
       face(0,13.209,0,w+.029,16.791,m.cream,w,16.791)
       if(w<5.26)return
       B(0,21.428,.221,w+.023,.419,.681,0xd6d4ca)
       B(0,11.342,.249,w+.059,.814,.779,0xc4c1b8)
       B(0,5.163,.193,w+.051,.621,.534,silver)
       if(w>10){
          lites(C,0,11.903,.108,w-3.71,8.212,max(4,round(w/1.363)),2)
          lites(C,0,5.621,.111,w-3.893,5.138,max(4,round(w/1.548)),2)
       }
       if(!far&&width>8.514){
          lites(C,shift,.281,.096,width-3.527,4.213,round(width/1.739),1)
          if(i===6||i===2){
             const x=shift+(i===6?-2.0475:.143*width)
             G(x,0,.417,0,()=>{
                doors(0,.078,.051,3.142,3.689,slate)
                B(0,4.174,1.153,6.953,.239,2.919,m.cream)
                B(0,4.047,1.218,6.931,.086,2.716,slate)
                B(0,.114,.887,4.926,.108,1.418,trim)
                if(near)label(0,3.657,.306,3.353,.231,'CONFERENCE BUILDING','#f5eee2','#263d4a')
             })
          }
       }
    })
 }
 function roof(C){
    const {k,T,m,box:B,rod:R,near,far,group:G,face}=C
    // Two dark roof courts, photovoltaic strips and plant deck follow
    // the 2024 aerial survey. The southern court has a warm tile path.
    if(!m.photovoltaic){
       const map=k.tex(196,264,c=>{
          const haze=c.createLinearGradient(0,0,196,264)
          haze.addColorStop(0,'#3d5770');haze.addColorStop(.63,'#273855');haze.addColorStop(1,'#153149')
          c.fillStyle=haze;c.fillRect(0,0,196,264)
          c.strokeStyle='#9ebbd7';c.lineWidth=.8
          for(let i=0;i<=9;i++)for(let j=0;j<=11;j++)c.strokeRect(196*i/9,264*j/11,196/9,264/11)
          c.strokeStyle='#d3dde2';c.lineWidth=4.4;c.strokeRect(0,0,196,264)
       })
       map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
       m.photovoltaic=new T.MeshStandardMaterial({map,metalness:.227,roughness:.342})
    }
    G(47.179,0,-50.884,.04716,()=>{
       B(0,21.718,0,15.021,.189,107.288,0xaf8877)
       B(0,21.82,0,14.687,.04,107.107,m.pavers)
       for(let s of signs){
          const x=s*7.516
          B(x,22.084,0,.192,.842,107.494,trim)
          B(x,22.536,0,.224,.067,107.52,slate)
          if(near){
             B(x,22.911,0,.069,.067,107.451,gray)
             for(let i=-15;i<=15;i++)B(x,22.692,i*3.537,.058,.484,.062,slate)
          }
       }
       if(near)for(let j=-29;j<=29;j++)B(0,21.847,j*1.805,14.856,.011,.019,0x6c625b)
       for(let x of [-4.383,4.392])for(let z of [-41.183,38.576]){
          B(x,22.138,z,2.463,.718,3.199,m.cream)
          B(x,22.522,z,2.273,.079,2.962,0x68725d)
          if(near)for(let i=0;i<9;i++)k.sphere(x+(i%3-1)*.72,22.744,z+(floor(i/3)-1)*.942,.518,.491,.649,i%3===0?0x587548:0x526d44)
       }
    })
    B(29.71,22.27,-26.614,19.281,1.087,36.245,0x8b8582)
    B(29.726,22.873,-26.651,18.543,.204,35.716,0x594641)
    B(29.711,23.043,-26.672,17.733,.177,34.781,0x392f2d)
    for(let s of signs)B(24.839+s*5.387,23.389,-20.523,2.094,.656,2.314,trim)
    B(33.956,22.887,-115.421,44.616,2.713,8.239,0x898583)
    B(33.972,24.351,-115.433,44.884,.237,8.44,trim)
    B(32.175,24.548,-115.556,34.338,.276,4.576,0x696965)
    for(let i=-7;i<=7;i++)B(32.118+i*2.297,24.688,-115.539,.103,.137,4.592,silver)
    B(25.435,22.186,-74.886,27.587,1.086,58.541,0x636467)
    B(25.431,22.742,-74.889,27.781,.123,58.725,silver)
    for(let j=0;j<5;j++){
       const z=-98.472+j*11.482,x=17.338
       B(x,23.576,z,8.445,1.623,9.738,gray)
       B(x,24.441,z,8.551,.148,9.794,trim)
       if(!near)continue
       for(let i=0;i<6;i++){
          const X=x+(i%2-.5)*3.982,Z=z+(floor(i/2)-1)*3.043
          R(X,24.509,Z,X,24.811,Z,1.369,silver,12)
          R(X,24.787,Z,X,24.832,Z,1.111,slate,12)
          for(let n=0;n<4;n++)B(X,24.853,Z,.056,.031,2.309,gray,n*pi*.25)
       }
    }
    for(let i=0;i<8;i++){
       const x=23.097+i*2.013
       for(let j=0;j<15;j++){
          const z=-100.128+j*3.62
          B(x,23.155,z,1.959,.095,3.219,0x283b44,0,.141)
          const plate=new T.PlaneGeometry(1.941,3.197)
          k.add(plate,m.photovoltaic,new T.Matrix4().makeRotationX(-pi*.5+.141).setPosition(x,23.208,z))
          if(near)for(let s of signs)B(x+s*.749,22.993,z-1.311,.067,.552,.068,0xb6afa5)
       }
    }
 }
 function dish(C){
    const {k,T,near,far,m,group:G,box:B,rod:R}=C
    // The antenna is in the open court between the two wings. The
    // receiver and support struts share the paraboloid's local axes.
    const x=46.794,z=24.771,H=11.435,r=5.487,angle=1.214
    B(36.312,4.983,22.087,51.379,.773,24.641,m.cream)
    B(36.334,4.571,22.079,51.182,.219,24.582,slate)
    B(32.658,1.322,22.086,43.591,6.519,24.634,0x343938)
    B(38.379,5.422,22.461,37.404,.138,16.054,0x555549)
    B(46.649,5.737,24.556,9.222,.644,10.716,m.cream)
    B(47.629,6.153,24.747,6.653,.316,7.483,0x5f6870)
    R(x-2.026,6.33,z,x-2.026,H+.611,z,.969,gray,16)
    for(let s of signs){
       R(x-2.038,7.532,z,x-.641,H,z+s*3.214,.177,silver,9)
       R(x-2.038,H+.387,z,x-.743,H,z+s*2.353,.212,trim,9)
       if(!far)for(let i=0;i<6;i++)B(x-1.017-1.111*i,6.454,z+s*3.258,.076,.525,.087,slate)
    }
    const shape=Array.from({length:near?15:6},(_,i)=>{
       const f=i/(near?14:5)
       return new T.Vector2(r*f,1.333*f*f)
    })
    const matte=m.antenna||=new T.MeshStandardMaterial({color:0xf4f5f1,roughness:.638,side:T.DoubleSide})
    k.add(new T.LatheGeometry(shape,near?64:30),matte,new T.Matrix4().makeRotationZ(-angle).setPosition(x,H,z))
    if(far)return
    const dome=(t,d=1,h=1.333*d*d)=>{
       const p=r*d*cos(t)
       return [x+p*cos(angle)+h*sin(angle),H-p*sin(angle)+h*cos(angle),z+r*d*sin(t)]
    }
    const focus=dome(0,0,5.182)
    for(let i=0;i<32;i++){
       const t=i*tau/32,p=dome(t),q=dome(t+tau/32)
       R(...p,...q,.091,silver,6)
       if(i%8===0)R(...dome(t,.871),...focus,.047,0x8f989e,6)
       if(near&&i%2===0)for(let j=0;j<5;j++){
          const r=j*.2,v=r+.2
          R(...dome(t,r,1.333*r*r-.081),...dome(t,v,1.333*v*v-.081),.068,trim,6)
       }
    }
    R(...dome(0,0,4.739),...focus,.277,silver,12)
    R(...focus,...dome(0,0,5.229),.227,0x73777d,12)
    if(near)for(let i=0;i<10;i++){
       const x=22.037+i*1.794
       B(x,5.714,21.41,1.812,.464,8.437,0x47523e)
       k.sphere(x,6.273,19.071,1.112,.852,.991,0x4e662f)
       k.sphere(x,6.173,21.37,.969,.637,1.407,0x526d43)
       k.sphere(x,6.336,24.337,1.183,.778,1.471,0x455938)
    }
 }
 function conference(C){
    const {k,far,m,box,glazing,floor}=C
    k.phases(function riverGlass(){glass(C)},function slabs(){
       floor(conferencePath,21.628,0xb6b4aa)
       box(.348,6.727,-103.312,23.261,15.622,50.842,m.cream)
       glazing(-.775,.339,-77.845,21.43,12.949,13,4)
    })
    for(let i=0;i<conferencePath.length;i++)k.phases(function riverRoom(){edgeBand(C,i)})
    k.phases(function antenna(){dish(C)})
    if(!far)k.phases(function photovoltaic(){roof(C)})
 }
 return {promenade,conference,walk,blocked,walls}
})()
// Public visitors' route in the General Assembly. The lobby center lies
// between the bronze doors, +x towards the river, +d towards the dais.
// Site registration is relative to the city footprint, not this entrance.
const GA=(()=>{
const {min,max,sqrt,ceil,floor:down}=Math
const XO=-34.334,ZO=-184.22,U=XO+8.38883,V=ZO+104.429718
const H=pi/2,eye=1.655,levels=[.229,6.277,11.671,16.718],base=4.671,deck=5.392,table=6.277
const half=d=>XO-westWall(ZO+d),roof=d=>{const u=1-d/116.12;return 16.873+11.617*u+1.47*u*u}
const sum=(a,b)=>(a+b)*.5,sat=q=>min(1,max(0,q)),sqr=x=>x*x
const doorPitch=2.589,entry=29.312,hallEnd=79.605,axis=53.681,rim=14.552
const origin=[748.27373638,10.2,-4154.74263223],turn=.062746573139
const rise=.168,stairX=-21.912,stairWidth=1.474,lowerX=-12.642,upperX=-7.661
const lowerD=3.609,upperD=8.442,stopD=10.901,turnD=sum(lowerD,upperD)
const swing=stairX-.718,mid=levels[0]+16*rise,turnR=turnD-lowerD+stairWidth,innerR=turnD-lowerD-stairWidth
const upperCenter=x=>upperD+(stopD-upperD)*sat((x-stairX)/(upperX-stairX))
const lip=(x,f)=>{
 if(f===1&&x<upperX)return 12.875
 const z=10.773-.00884*sqr(x)
 return f===1?z-1.009*sat((-x-4.221)/3.44):z
}
const Lx=19.842,Lz=18.602,doorWall=21.251
const labels=['Visitors’ Lobby','General Assembly Hall','Public Gallery','Upper Gallery']
const lifts=levels.flatMap((y,i)=>levels.flatMap((Y,j)=>i===j?[]:[{
 bank:'United Nations',building:'United Nations',x:U+Lx,z:V+Lz,y,r:1.341,fromFloor:i+1,toFloor:j+1,
 name:labels[j],duration:1.91+.442*abs(i-j),deckLabel:'United Nations · '+labels[i],
 landingLabel:'United Nations · '+labels[i],
 to:{x:U+Lx,z:V+Lz,y:Y,yaw:j?-1.91:-1.128,pitch:j?.021:.182,fov:69}
}]))
const hallHalf=d=>d<40?19.585:19.585-sqr(max(0,d-60))*.031
const front=x=>65.997+.0477*x*x
const stageHalf=6.827,stageStep=8.077
const pitch=1.877,rows=16,first=34.539,arc=x=>.0108*x*x
const rake=d=>levels[1]-(levels[1]-base)*sat((d-31.727)/(65.163-31.727))
const bank=x=>.812+5.13*x,deskW=1.96,aisle=5.13-2*deskW
const gStart=28.941,gRow=1.115,gWidth=4.288
const galleryRows=f=>f===2?9:8,edgeD=f=>gStart+galleryRows(f)*gRow+.454
const halfStep=f=>f===2?.159:.134
const galleryY=(d,f)=>levels[f]-halfStep(f)*max(0,min(galleryRows(f)*2,ceil(2*(d-gStart+.613)/gRow)))
const location=(x,d,X,D,w,l,e=0)=>abs(x-X)<=w*.5+e&&abs(d-D)<=l*.5+e
const chairRow=x=>max(0,min(2,down((abs(x)-.226)/5.13)))
const seatX=(i,t)=>bank(i)+deskW*(t+.5)
const seatZ=(x,j)=>first+pitch*j+arc(x)
const centerDesk=(side,band,index)=>seatX(band,index)*side
const podiumY=(x,d)=>{
 const u=abs(x)
 if(d<front(u)||d>77.673||u>stageStep)return rake(d)
 if(u>stageHalf)return base+(deck-base)*sat((stageStep-u)/(stageStep-stageHalf))
 if(d>70.433&&u<5.058)return deck+(table-deck)*sat((5.058-u)/1.436)
 return deck
}
const minWest=-25.441
const northWall=d=>sqrt(max(0,1-sqr((d-45.661)/18.853)))*18.373
const roundWall=x=>45.661-18.853*sqrt(max(0,1-sqr(x/18.373)))
const quietLeft=-25.993,quietRight=-18.621,quietFront=26.398,quietRear=34.992,quietX=-22.421
const guard=(x,d)=>abs(x)>half(d)-.587
const aisleY=(x,d,f)=>f===1?podiumY(x,d):f>1?galleryY(d,f):levels[0]

// The two zig-zag walks remain open from the lower approach. The east
// run is shorter and stops above the Conference Building connection.
const landingHeight=6.043,rampTop=10.756,rampBottom=.153,rampDepth=4.502
const rampEnds=s=>s<0?[32.021,88.225]:[14.436,50.019]
function rampPoint(s,j,t){
 const [lo,hi]=rampEnds(s),d=hi-(hi-lo)*t,X=half(d)+1.712+j*3.338
 return [s*X,j?rampTop+(landingHeight-rampTop)*t:rampBottom+(landingHeight-rampBottom)*t,d]
}
const stanchions=[]
for(let s of signs)for(let j=0;j<2;j++)for(let i=3;i<25;i+=4){
 const [x,y,d]=rampPoint(s,j,i/25)
 stanchions.push([x,d,y])
}
for(let x of [-79.39,-62.98])for(let z of [-81.823,-94.193])stanchions.push([x-XO,z-ZO,3.71])
function ramp(x,d,h){
 const s=x<0?-1:1,[lo,hi]=rampEnds(s),u=abs(x)-half(d)
 if(d<lo-rampDepth-.33||d>hi+rampDepth+.33||u< -.13||u>7.93)return
 const t=sat((hi-d)/(hi-lo)),j=u>3.38?1:0
 const deck=d<lo?landingHeight:d>hi?rampTop:rampPoint(s,j,t)[1]
 const middle=d<lo
 const end=d>hi&&h>8.321
 if(middle||end){
   if(h<deck-2.31)return
   const w=abs(x)-half(middle?lo:hi)
   return {y:deck,wall:abs(w-3.38)>3.04||w<.455||u<.45||d<lo-rampDepth+.28||d>hi+rampDepth-.28}
 }
 if(d>hi)return
 const a=abs(u-1.712-3.338*j)
 if(a>2.018)return
 if(h<deck-2.382)return
 return {y:deck,wall:a>1.231||abs(h-deck)>.489}
}
function stair(x,d){
 if(x<stairX-turnR-.34||x>upperX+.41||d<lowerD-stairWidth-.374||d>stopD+stairWidth+.374)return
 if(x<stairX){
   const r=hypot(x-stairX,d-turnD)
   if(r>turnR+.29)return
   return {y:mid,wall:r>turnR-.19||r<innerR+.17||hypot(x-swing,d-turnD)<.868}
 }
 const low=d<turnD
 const w=abs(d-(low?lowerD:upperCenter(x)))
 if(x>(low?lowerX:upperX)+.061||w>stairWidth+.263)return
 const t=low?16*sat((lowerX-x)/(lowerX-stairX)):20*sat((x-stairX)/(upperX-stairX))
 return {y:(low?levels[0]:mid)+rise*ceil(t-.00001),wall:w>stairWidth-.211}
}
function floorAt(y){return y>13.716?3:y>8.083?2:y>3.63?1:0}
function travel(a,b,y=eye+levels[0]){
 const x=a-U,d=b-V
 if(d>9.4&&d<93&&abs(x)>half(d)-.18){
    const q=ramp(x,d,y-eye)
    if(q)return q.y
 }
 if(d< -1.47||d>116.13||abs(x)>half(d)+.18)return
 if(d<.04)return .114+(levels[0]-.114)*sat(1+d/1.438)
 const foot=y-eye,f=floorAt(foot)
 if(f<=1&&d<13){
   const q=stair(x,d)
   if(q)return q.y
 }
 if(!f&&x>quietLeft&&x<quietRight&&d>quietFront&&d<quietRear)return levels[0]+(d<quietFront+3.672?.084:.046)
 return aisleY(x,d,f)
}
function hallBlocked(x,d){
 const u=abs(x)
 if(d<entry+.39)return u>1.936&&abs(u-16.746)>1.024
 if(d>77.186||u>hallHalf(d)-.411)return true
 if(d<32.05)return u>17.817
 if(d<66.09){
    // Occupied pairs of three-seat delegate tables. Leave the center
    // lane, outer perimeter and four radial aisles free to walk.
    const i=chairRow(u),a=bank(i)
    if(u>a-.14&&u<a+deskW*2+.14){
      const X=seatX(i,+(u>a+deskW)),z=d-arc(X)-first
      if(z> -1.71&&z<pitch*(rows-1)+.473)return true
    }
    if(d<65.132&&u>17.168)return true
    if(d>62.927&&u>15.906)return true
 }
 if(u>8.432&&d>66.476)return true
 if(d>65.71&&u<stageStep){
   if(abs(d-front(u))<.336||u>stageHalf-.19&&d<69.944&&d>=front(u)-.315)return true
   if(u<stageHalf-.235&&location(x,d,0,67.553,2.166,1.032,.211))return true
   if(u<4.975&&abs(d-70.433)<.271)return true
   if(u>=3.532&&u<=5.313&&d<71.107&&d>70.162)return true
   if(u<3.159&&d>72.134)return true
   if(u<5.218&&d>75.437||u>5.282&&d>74.853)return true
 }
 return false
}
function galleryBlocked(x,d,f){
 const u=abs(x)
 if(d>edgeD(f)-.269||u>17.667)return true
 if(d<=entry-1.203){
   return d<27.449&&u>1.701&&abs(u-5.384)>.836&&abs(u-10.771)>.808&&abs(u-16.347)>.903
 }
 if(d<edgeD(f)-1.059){
   const j=min(2,down(u/5.387))
   if(abs(u-(j+.5)*5.387)<gWidth*.5+.112)return true
 }
 return false
}
function inside(a,b,y=eye+levels[0]){
 const x=a-U,d=b-V,u=abs(x)
 if(d>9.4&&d<105&&u>half(d)-.18&&u<48.661){
    const q=ramp(x,d,y-eye)
    if(q)return q.wall
    for(let [a,b,h]of stanchions)if(y-eye<h-.351&&sqr(x-a)+sqr(d-b)<.166)return true
 }
 if(d< -3.52||d>116.54||u>half(d)+.36)return false
 if(d< -.438){
    if(abs(u-18.844)<3.15&&d> -3.293&&d< -.488)return true
    const leaf=doorPitch*2*max(-1,min(1,round(x/(2*doorPitch))))+.615-.045*(d+.327)
    return d> -1.987&&abs(x-leaf)<.246
 }
 if(d<.596)return abs(x-doorPitch*2*max(-1,min(1,round(x/(2*doorPitch)))))>.478
 if(guard(x,d))return true
 const h=y-eye,f=floorAt(h)
 if(f<=1&&d<13.36){
    const q=stair(x,d)
    if(q)return q.wall||abs(q.y-h)>.374
 }
 if(f&&d<lip(x,f)+.236)return true
 if(d<25.973){
    if(u>doorWall-.24&&d>13.287&&d<23.748)return true
    if(abs(u-10.616)<.47&&abs(d-14.064)<.621)return true
    if(abs(u-18.64)<.42&&abs(d-14.061)<.418)return true
    if(u>26.653&&d>12.081)return true
    if(f>=1&&abs(u-10.616)<.438&&abs(d-14.063)<.451)return true
    if(f===0){
      if(x< -6.943&&x> -21.967&&d>upperCenter(x)-stairWidth-.216&&d<upperCenter(x)+stairWidth+.216)return true
      if(x< -14.24&&x>stairX-1.358&&d>lowerD+stairWidth&&d<upperCenter(x)-stairWidth)return true
      if(location(x,d,14.89,24.517,7.35,1.669,.281)||location(x,d,-16.123,22.093,4.107,.889,.219))return true
      if(location(x,d,25.031,9.482,3.662,3.211,.238))return true
      if(location(x,d,6.64,16.86,6.12,1.282,.217))return true
    }
    if(f>1&&d>25.151)return galleryBlocked(x,d,f)
    if(f===1&&d>24.193&&u>3.213&&u<15.251)return true
    return false
 }
 if(!f){
   if(x<quietRight+.304){
     if(x<quietLeft+.314||d>quietRear-.31)return true
     if(x>quietRight-.268&&d>quietFront-.282)return true
     if(d<quietFront+.383)return abs(x-quietX)>1.095
     return location(x,d,quietX,31.707,.886,1.993,.276)||abs(x-quietX)>2.897-.201*(d-quietFront)||abs(x-quietX)>.821&&d>27.312&&d<29.428
   }
   if(d>41.883||x>23.036||x<quietRight+.341)return true
   if(x<-13.38&&d>26.009)return true
   if(u<18.373&&d>roundWall(x)-.357)return true
   return false
 }
 if(f>1)return galleryBlocked(x,d,f)
 if(d<entry-.362)return u>18.136||u>3.212&&u<15.252
 return hallBlocked(x,d)
}
function prepare(group,eye,site){
 const [a,b]=site.toLocal(eye.x,eye.z),x=a-U,d=b-V,y=eye.y-site.Y
 const lobby=d> -44&&d<46&&abs(x)<half(max(0,d))+4.62&&y<25.84
 const chamber=d>11.009&&d<83.043&&abs(x)<22.393&&y>2.462&&y<30.086
 const flags=(lobby?1:0)|(chamber?2:0)
 if(group.userData.gaVisible===flags)return
 group.userData.gaVisible=flags
 group.traverse(q=>{
    const room=q.material?.userData.unRoom
    if(room)q.visible=!!(room&flags)
 })
}
const access={ignoreBins:['1083872'],h:30.391,label:'United Nations General Assembly',
 lifts,walk:travel,block:inside,prepareView:prepare,
 init(k){
   Field.init(k)
   // Waiting and conversation at the canopy ends. Keep the three through
   // routes and the central descent to the doors clear.
   this.exteriorGuests=[
     [2.713,-10.986,-.322,'view'],
     [8.036,-2.658,1.785,'order',1],[9.217,-2.517,-1.849,'view',1],
     [8.602,-3.731,.16,'order'],
     [12.164,-4.923,2.036,'phone'],
     [12.54,-7.083,-1.07,'view'],[11.227,-6.886,1.673,'order',1],
     [-7.679,-1.991,.493,'phone',1],[-10.037,-3.663,-1.312,'order'],
     [-11.184,-3.749,.768,'view',1],[-10.807,-2.664,2.923,'order',1],
     [-15.129,-4.411,-1.165,'phone'],[-15.844,-8.464,-.871,'view'],
     [-7.242,-8.031,1.951,'view',1],[-6.132,-8.435,-1.355,'order']
   ].map(([x,d,yaw,role,suit])=>({x:U+x,z:V+d,y:Field.ground(XO+x,ZO+d),yaw,role,formal:suit?'suit':true}))
 }
}

// The room is modeled between sessions. 16 table ranks of twelve
// delegations, one additional table, a separate observer table, two
// galleries and the dais, aide and interpretation seats.
function chairs(){
 const tables=[],back=[],delegates=[],gallery=[],office=[]
 for(let j=0;j<rows;j++){
   for(let s of signs)for(let b=0;b<3;b++)for(let t=0;t<2;t++){
      const x=centerDesk(s,b,t),d=seatZ(x,j)
      tables.push([x,rake(d),d,-atan2(.0216*x,1)])
   }
 }
 for(let s of signs)tables.push([10.872*s,base,67.838,-s*1.259])
 for(let [x,y,d,a]of tables){
   const c=cos(a),b=sin(a)
   for(let q=-1;q<=1;q++){
     const u=q*.634
     for(let [bank,z]of [[delegates,-.577],[back,-1.183]]){
        const v=d-u*b+z*c
        bank.push([x+u*c+z*b,rake(v),v,a])
     }
   }
 }
 for(let f of [2,3])for(let j=0;j<galleryRows(f);j++)for(let s of signs){
    const d=gStart+j*gRow
    for(let b=0;b<3;b++)for(let i=-3;i<=3;i++){
       const x=s*(b+.5)*5.387+i*.599
       gallery.push([x,galleryY(d,f),d,0])
    }
 }
 for(let i=-1;i<=1;i++)office.push([i*1.672,table,74.236,pi])
 for(let s of signs){
    for(let i=0;i<4;i++)office.push([s*11.925,base,70.492+i*.879,-s*H])
    for(let i=0;i<4;i++)for(let z of [10.679,13.46])office.push([s*18.836,z,47.646+i*2.839,-s*H])
 }
 for(let i=-1;i<=1;i++)office.push([18.139,rake(44.561+i*.819),44.561+i*.819,-H])
 return {tables,back,delegates,gallery,office}
}
const seats=chairs()

// Scalar finish codes are packed with pigment in each vertex so curved
// panels, whole floor plates and small pieces can share one room draw.
const tile=[0xece6d6,1],stoneFloor=[0xc8c0b3,2],wall=[0xe5ded0,3],platinum=[0xf2f0e7,3]
const timber=[0x9f6543,4],oak=[0xc88449,4],mahogany=[0x7c4631,4],ebony=[0x402525,4]
const bronze=[0xc6914c,5],golden=[0xe3af61,5],alloy=[0x949997,5],iron=[0x2a2c30,5]
const green=[0x387367,6],bottle=[0x245951,6],blueWool=[0x122d48,6],aqua=[0x536d69,6]
const water=[0x1c4b44,7],emblem=[0xe7b04a,8],shiny=[0x19394f,9],reflect=[0x49464b,9]
const lamp=[0xfff8d5,10],cold=[0xc3e0ff,10],red=[0xbd2522,10],led=[0x67f7a1,10]
const blockGlass=[0xfefbdf,11],brassLeaf=[0xd4a049,12],mint=[0x7c9a9f,3]
const pale=[0xf0dfc6,6],blueLeather=[0x587c9d,6],saffron=[0xd59d70,6],coalPaint=[0x161b21,0]
const off=[0x0d0f14,0],camphor=[0x76816e,6],burl=[0xb16b3f,4]
const language=[
 'UNITED NATIONS','NATIONS UNIES','General Assembly','Visitor Centre','Visitors’ Lobby','T O U R S',
 'Meditation Room','The Foucault Pendulum','General Assembly Hall','Public Gallery','Upper Gallery','Lobby',
 '1','2','3','4','Lifts    →','Information','General Assembly Hall    ↑','Exit    →','TOURS    •    TICKETS','PEACE',
 'HUMAN RIGHTS','DIGNITY','SUSTAINABILITY','1945','NEW YORK','VISITOR CENTRE    •    NEW YORK',
 'Hall','President','Secretary-General','Under-Secretary-General','United Nations','General Assembly    ↑',
 'Exhibits','A','B','C','D','E','F','OFF','GALLERY','GA 200','GUESTS','OBSERVER','INTERPRETATION'
]
const placeNames=[
 'AFGHANISTAN','ALBANIA','ALGERIA','ANDORRA','ANGOLA','ANTIGUA & BARBUDA','ARGENTINA','ARMENIA',
 'AUSTRALIA','AUSTRIA','AZERBAIJAN','BAHAMAS','BAHRAIN','BANGLADESH','BARBADOS','BELARUS',
 'BELGIUM','BELIZE','BENIN','BHUTAN','BOLIVIA','BOSNIA & HERZEGOVINA','BOTSWANA','BRAZIL',
 'BRUNEI DARUSSALAM','BULGARIA','BURKINA FASO','BURUNDI','CABO VERDE','CAMBODIA','CAMEROON','CANADA',
 'CENTRAL AFRICAN REPUBLIC','CHAD','CHILE','CHINA','COLOMBIA','COMOROS','CONGO','COSTA RICA',
 'CÔTE D’IVOIRE','CROATIA','CUBA','CYPRUS','CZECHIA','D.P.R. KOREA','D.R. CONGO','DENMARK',
 'DJIBOUTI','DOMINICA','DOMINICAN REPUBLIC','ECUADOR','EGYPT','EL SALVADOR','EQUATORIAL GUINEA','ERITREA',
 'ESTONIA','ESWATINI','ETHIOPIA','FIJI','FINLAND','FRANCE','GABON','GAMBIA',
 'GEORGIA','GERMANY','GHANA','GREECE','GRENADA','GUATEMALA','GUINEA','GUINEA-BISSAU',
 'GUYANA','HAITI','HONDURAS','HUNGARY','ICELAND','INDIA','INDONESIA','IRAN',
 'IRAQ','IRELAND','ISRAEL','ITALY','JAMAICA','JAPAN','JORDAN','KAZAKHSTAN',
 'KENYA','KIRIBATI','KUWAIT','KYRGYZSTAN','LAO P.D.R.','LATVIA','LEBANON','LESOTHO',
 'LIBERIA','LIBYA','LIECHTENSTEIN','LITHUANIA','LUXEMBOURG','MADAGASCAR','MALAWI','MALAYSIA',
 'MALDIVES','MALI','MALTA','MARSHALL ISLANDS','MAURITANIA','MAURITIUS','MEXICO','MICRONESIA',
 'MONACO','MONGOLIA','MONTENEGRO','MOROCCO','MOZAMBIQUE','MYANMAR','NAMIBIA','NAURU',
 'NEPAL','NETHERLANDS','NEW ZEALAND','NICARAGUA','NIGER','NIGERIA','NORTH MACEDONIA','NORWAY',
 'OMAN','PAKISTAN','PALAU','PANAMA','PAPUA NEW GUINEA','PARAGUAY','PERU','PHILIPPINES',
 'POLAND','PORTUGAL','QATAR','REPUBLIC OF KOREA','REPUBLIC OF MOLDOVA','ROMANIA','RUSSIAN FEDERATION','RWANDA',
 'ST. KITTS & NEVIS','ST. LUCIA','ST. VINCENT & GRENADINES','SAMOA','SAN MARINO','SÃO TOMÉ & PRÍNCIPE','SAUDI ARABIA','SENEGAL',
 'SERBIA','SEYCHELLES','SIERRA LEONE','SINGAPORE','SLOVAKIA','SLOVENIA','SOLOMON ISLANDS','SOMALIA',
 'SOUTH AFRICA','SOUTH SUDAN','SPAIN','SRI LANKA','SUDAN','SURINAME','SWEDEN','SWITZERLAND',
 'SYRIA','TAJIKISTAN','THAILAND','TIMOR-LESTE','TOGO','TONGA','TRINIDAD & TOBAGO','TUNISIA',
 'TÜRKIYE','TURKMENISTAN','TUVALU','UGANDA','UKRAINE','UNITED ARAB EMIRATES','UNITED KINGDOM','UNITED REP. OF TANZANIA',
 'UNITED STATES','URUGUAY','UZBEKISTAN','VANUATU','VENEZUELA','VIET NAM','YEMEN','ZAMBIA',
 'ZIMBABWE'
]
function inscriptions(k,a){
 if(a.labels)return
 const words=new Map()
 const atlas=k.tex(1536,1024,(c,w,h)=>{
   c.fillStyle='#ffffff';c.textAlign='center';c.textBaseline='middle'
   for(let j=0;j<193;j+=32)k.phases(function placeCards(){
     c.font='bold 17px Arial'
     for(let i=j;i<min(j+32,193);i++){
       const name=placeNames[i],x=i%8*192,y=down(i/8)*24
       c.fillText(name,x+96,y+13,182);words.set(i,[x+2,y+1,188,22])
     }
   })
   for(let j=0;j<language.length;j+=16)k.phases(function wallLetters(){
     for(let i=j;i<min(j+16,language.length);i++){
        const x=i%4*384,y=608+down(i/4)*34,name=language[i]
        c.font=i<2?'29px Georgia':'bold 26px Arial'
        c.fillText(name,x+192,y+18,372)
        const width=min(374,ceil(c.measureText(name).width)+5)
        words.set(name,[x+192-width/2,y+1,width,32])
     }
   })
 })
 k.phases(function letterAtlas(){
    atlas.needsUpdate=true
    a.labels=atlas;a.words=words
 })
}

// Brass city relief, two abstract studies and the blue memorial glazing.
// These are procedural originals for the architectural setting.
function artworks(k,a){
 if(a.art)return
 const rand=k.rng(19521014)
 const img=k.tex(1024,1024,c=>{
   const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const oval=(x,y,X,Y,t,color)=>{
      c.fillStyle=color
      c.beginPath();c.ellipse(x,y,X,Y,t,0,tau);c.fill()
   }
   const line=(r,p,color)=>{
      c.strokeStyle=color;c.lineWidth=p
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   }
   const copper='#96542f',hot='#e0bc8d'
   k.phases(function cityRelief(){
     ;(function relief(c){
 // A brass cityscape with a low sun, fluted piers and reflected lights.
 c.save()
 c.translate(256,256)
 const light=c.createLinearGradient(-190,-185,171,214)
 for(const [x,t] of [[0,'#4f251b'],[.34,'#ce8450'],[.49,'#fbd59b'],[.73,'#9d5841'],[1,'#512319']])light.addColorStop(x,t)
 const arc=(r,v)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=v;c.fill()}
 arc(256,'#62331f');arc(251,light);arc(247,'#351f1d');arc(239,light);arc(235,'#4c291e')
 c.beginPath();c.arc(0,0,224,0,Math.PI*2);c.clip()
 const sky=c.createLinearGradient(0,-225,0,98)
 sky.addColorStop(0,'#683829');sky.addColorStop(.8,'#dc8953');sky.addColorStop(1,'#f6b067')
 c.fillStyle=sky;c.fillRect(-228,-228,456,456)
 c.save()
 c.translate(98,-87)
 c.fillStyle='#efbb78'
 for(let i=0;i<37;i++){
   c.rotate(Math.PI*2/37)
   c.beginPath();c.moveTo(0,-39);c.lineTo(3,-420);c.lineTo(-6,-420);c.fill()
 }
 arc(37,'#905234');arc(34,'#fbd6a1')
 c.restore()
 const heights=[40,73,106,135,80,167,109,226,178,96,149,73,99,117,90,125,71,68,42]
 for(const [i,h] of heights.entries()){
   const x=-225+24*i
   c.fillStyle=i%3?'#603020':'#8d472d'
   c.fillRect(x,90-h,23,h)
   c.fillRect(x+4,83-h,15,9)
   if(h>135){
      c.fillRect(x+8,73-h,7,12)
      c.fillRect(x+11,53-h,2,20)
   }
   c.fillStyle=light;c.fillRect(x+1,91-h,20,h-2)
   c.fillRect(x+5,84-h,12,7)
   c.fillStyle=i%2?'#4f281e':'#7c3928'
   for(let j=0;j<4;j++)c.fillRect(x+2+5*j,96-h,2,h-8)
   c.fillStyle='#f6d18e'
   c.fillRect(x+21,90-h,1.5,h)
 }
 c.fillStyle='#42261f';c.fillRect(-225,89,450,146)
 c.fillStyle=light
 for(let i=0;i<23;i++){
   for(let j=0;j<7;j++){
     const x=-267+79*j+33*Math.sin(i*3.8+j)
     c.fillRect(x,93+i*6,66+9*Math.sin(i*2.4-j),i%4?2:4)
   }
 }
 c.restore()
})(c)
   })
   for(let j=0;j<2;j++)k.phases(function mural(){
      const x=j*512
      c.save();c.translate(x+256,768)
      fill(-256,-256,512,512,'#121b29')
      const wave=(sx,sy,r,h,col,phase)=>{
        c.fillStyle=col
        c.beginPath()
        for(let i=0;i<=128;i++){
           const t=i*tau/128
           const n=1+.121*sin(3*t+.74*phase)+.143*cos(4*t+phase)+.11*cos(6*t)
           c.lineTo(sx+n*cos(t)*r,sy+n*sin(t)*h)
        }
        c.closePath();c.fill()
      }
      if(!j){
        wave(8,-3,166,171,'#db4232',.834)
        wave(-58,-63,72,85,'#f3ede1',1.192)
        wave(-91,54,37,58,'#e3d7bc',1.862)
        wave(47,37,63,84,'#f3ede1',-3.177)
        wave(77,-97,18,36,'#242d39',3.136)
        oval(-46,48,22,12,-.862,'#232a32')
        oval(53,-14,12,29,-.516,'#232a32')
      }else{
        wave(2,2,164,162,'#da8623',2.349)
        wave(0,3,131,123,'#3670a9',4.63)
        wave(2,31,62,103,'#e8e6dc',-.982)
        wave(35,-14,43,71,'#d88226',.831)
        wave(-26,-103,58,38,'#f0e4c9',3.799)
        wave(92,-58,21,47,'#dadfe0',-1.061)
        oval(-101,17,32,56,.647,'#d79136')
      }
      c.restore()
   })
   k.phases(function peaceWindow(){
      const hues=['#124095','#0b57a2','#1459aa','#05388b','#327bba','#4294ca','#233580','#134894']
      c.save();c.translate(512,0)
      fill(0,0,512,512,'#0a2335')
      for(let j=0;j<25;j++)for(let i=0;i<28;i++){
         const p=(a,b)=>[18.34*a+4*sin(3*b+a*.32),20.57*b+5*cos(a*.491+b*2.4)]
         c.beginPath()
         for(let [u,v]of [p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)])c.lineTo(u,v)
         c.closePath();c.fillStyle=hues[down(rand()*8)];c.fill()
         c.lineWidth=1.451;c.strokeStyle='#092240';c.stroke()
      }
      for(let i=0;i<63;i++){
         const t=i*.151,r=65+13*t
         oval(251+cos(t)*r,265+sin(t)*r,16+rand()*14,7+rand()*11,t+.061,i%5===0?'#dfcc8f99':i%3?'#88bce288':'#edf2dcbe')
      }
      for(let t of signs){
        c.strokeStyle='#bae1ec';c.lineWidth=4.71
        c.beginPath();c.moveTo(252,229);c.quadraticCurveTo(250+t*42,130,250+t*151,190)
        c.quadraticCurveTo(244+t*87,198,253,269);c.stroke()
      }
      for(let j=1;j<=3;j++)fill(0,j*128-2,512,3,'#102230')
      for(let j=1;j<=5;j++)fill(j*85-2,0,3,512,'#0c2231')
      c.restore()
   })
 })
 k.phases(function pictureAtlas(){img.needsUpdate=true;a.art=img})
}

// Interior bounce lighting tied to the north glass, cove runs, downlights
// and the two ranks of chamber lamps. Work in metres for all LODs.
const gaShader=`
uniform sampler2D gaArt;
uniform vec3 gaEyeOrigin;
uniform mat3 gaInverse;
varying vec3 gaV,gaN;
varying vec2 gaUV;
float gaHash(vec2 p){
 vec3 s=fract(vec3(p.xyx)*vec3(.1397,.1381,.1141));
 s+=dot(s,s.yzx+17.531);
 return fract((s.x+s.y)*s.z);
}
float gaGrain(vec2 p){
 vec2 a=floor(p),q=fract(p);q=q*q*(3.-2.*q);
 return mix(mix(gaHash(a),gaHash(a+vec2(1.,0.)),q.x),
   mix(gaHash(a+vec2(0.,1.)),gaHash(a+1.),q.x),q.y);
}
float gaLines(vec2 p,float width){
 vec2 d=abs(fract(p+.5)-.5),aa=min(fwidth(p),vec2(.256))+.0001;
 vec2 f=(1.-smoothstep(vec2(width),width+aa,d))*(1.-smoothstep(.042,.241,aa));
 return max(f.x,f.y);
}
float gaBeam(vec2 p){return exp(-dot(p,p));}
vec3 gaLight(vec3 dye){
 vec3 p=gaV,N=normalize(gaN);
 vec3 v=gaInverse*(cameraPosition-gaEyeOrigin)-p;
 float d=max(.001,length(v));
 v/=d;if(dot(v,N)<0.)N=-N;
 float near=1.-smoothstep(9.,43.,d);
 float eye=clamp(dot(N,v),0.,1.);
 vec3 R=reflect(-v,N);
 vec3 Q=abs(N);
 vec2 q=Q.y>.631?p.xz:vec2(Q.x>.63?p.z:p.x,p.y);
 float kind=floor(dye.r*.5+.0001);dye.r-=kind*2.;
 float lower=smoothstep(24.,34.,p.z);
 float window=exp(-.090*max(0.,p.z))*(.481+.519*max(0.,-N.z));
 float wash=gaBeam(vec2((abs(p.x)-15.)*.201,(p.z-15.)*.244));
 float upper=.44+.355*max(0.,N.y)+.067*N.x;
 float front=gaBeam(vec2(p.x*.083,(p.z-70.2)*.124));
 float below=1.-smoothstep(7.,12.,p.y);
 float rim=gaBeam(vec2((abs(p.x)-17.31)*.431,(p.y-7.01)*.675));
 float vault=gaBeam(vec2((length(p.xz-vec2(0.,53.681))-11.3)*.415,(p.y-20.98)*.637));
 float angle=atan(p.x,p.z-53.681);
 float rank=gaBeam(vec2(12.*sin(angle*36.),(p.y-23.5)*1.262));
 float ovalShadow=1.-.53*gaBeam(vec2((p.z-31.3)*.131,(p.y-10.63)*.15));
 float ambient=ovalShadow*(.77+.183*cos((p.z-53.)*.319)+.119*sin((p.y-7.)*1.489)*N.x);
 float wing=smoothstep(9.3,16.,abs(p.x));
 float under=1.-.722*smoothstep(15.,18.9,abs(p.x))*(1.-smoothstep(6.7,10.3,p.y));
 float foot=gaBeam(vec2((p.z-69.4)*.21,(abs(p.x)-4.7)*.392));
 float radiant=.029+.081*gaBeam((p.xz-vec2(0.,53.7))*.071);
 float colonnade=.52+.38*window+.174*wash+.307*max(0.,N.y);
 float oval=gaBeam((p.xz-vec2(0.,70.))*.083);
 float pavilion=(.329+.573*max(0.,N.y)-.051*N.x+.2*oval+radiant)*ambient*under;
 pavilion+=.083*front+.281*foot+.628*vault+.209*rank+.13*rim+.184*radiant*below;
 float lights=mix(colonnade,pavilion,lower);
 vec3 color=vec3(1.024,.984,.921)*lights+window*vec3(.046,.101,.214);
 color+=lower*below*(vec3(.032,.148,.161)*front+vec3(.013,.144,.328)*rim);
 color+=lower*(1.-below)*wing*vec3(.031,.023,.017)*ambient;
 vec2 nearLamp=fract((p.xz+vec2(1.25,1.607))/vec2(2.5,3.214))-.5;
 float dotLight=gaBeam(nearLamp*2.646);
 float edge=pow(1.-eye,3.);
 float detail=gaHash(floor(q*394.))-.5;
 float stain=gaGrain(q*2.117)-.5;
 float contact=1.-.198*(1.-smoothstep(.023,.449,abs(p.y-.229)))*(1.-Q.y);
 if(kind<.5)return dye*(color+.043)*contact;
 if(kind<1.5){
   vec2 cell=p.xz/1.221;
   float pale=mod(floor(cell.x)+floor(cell.y),2.);
   vec3 stone=mix(vec3(.43,.417,.342),vec3(.843,.808,.719),pale);
   float shading=1.-.4*gaLines(cell,.002);
   shading*=1.+.093*stain+near*.065*detail;
   float glint=gaBeam(nearLamp*21.);
   float back=exp(-.425*max(0.,26.8-p.z));
   float supports=gaBeam(vec2((abs(p.x)-18.64)*1.467,(p.z-14.061)*1.467))
      +gaBeam(vec2((abs(p.x)-10.616)*1.467,(p.z-14.061)*1.467));
   float yard=gaBeam(vec2((p.x+18.42)*.187,(p.z-5.41)*.461));
   shading*=(1.-.145*back)*(1.-.479*supports)*(1.-.346*yard);
   vec3 base=stone*shading*color*(.827+.134*dotLight);
   float t=p.z/max(.002,-R.z);
   vec3 w=p+R*t;
   float blade=fract(w.x/2.237+.5);
   float rim=smoothstep(.177,.326,blade)*(1.-smoothstep(.72,.818,blade));
   vec3 mirror=mix(vec3(.199,.156,.139),vec3(1.13,1.238,1.345),rim);
   mirror*=step(R.z,0.)*(1.-smoothstep(14.,23.,w.y))*(1.-smoothstep(22.,31.,abs(w.x)));
   float fascia=.078+.197*edge;
   return base+mirror*fascia+(.012+.114*glint)*vec3(1.,.91,.76);
 }
 if(kind<2.5){
   float streak=gaGrain(vec2(q.x*4.841,q.y*.769));
   if(p.z<0.&&abs(p.x)<12.001&&p.y<.24&&Q.y>.8){
      float reveal=1.-smoothstep(.127,.641,abs(p.z));
      float joints=gaLines(vec2(p.x/.64725,p.z/.719),.003);
      return dye*vec3(.32,.356,.413)*(.907+.117*streak+.18*detail*near)*(1.-.49*reveal)*(1.-.417*joints);
   }
   return dye*color*(.908+.163*streak+.055*detail*near)*(1.-.28*gaLines(q/1.198,.001))+.037*edge;
 }
 if(kind<3.5){
   float pools=gaBeam(vec2((fract(p.x*.243)-.5)*2.662,(p.y-3.017)*.437));
   return dye*color*(.932+.078*dotLight+.064*pools+.056*near*detail+.056*stain)*contact;
 }
 if(kind<4.5){
   vec2 u=vec2(q.x+.012*sin(q.y*4.+q.x*3.),q.y);
   if(Q.y>.63)u=u.yx;
   float knot=gaGrain(u*vec2(27.,1.62));
   float grain=sin(u.x*754.71+12.4*knot)*near*(1.-smoothstep(.001,.014,fwidth(u.x)));
   float board=(.873+.25*knot+.057*grain+.162*dotLight)*contact;
   float slats=step(44.,p.z)*step(7.92,p.y)*smoothstep(15.,18.,abs(p.x));
   float echo=.175*gaBeam(vec2((p.y-8.14)*.737,0.))+.187*gaBeam(vec2((p.y-16.48)*.396,(p.z-59.)*.067));
   float fade=(1.-slats*.217*(1.-smoothstep(.02,.19,abs(N.x))));
   return dye*(color+slats*echo)*board*fade+vec3(.105,.058,.022)*edge;
 }
 if(kind<5.5){
   float shine=.17+.517*max(0.,R.y)+.136*pow(abs(R.x),8.);
   float slit=pow(abs(sin(R.x*10.2+2.699*R.z)),26.);
   vec3 bounce=mix(vec3(.21,.186,.151),vec3(1.02,.958,.717),shine+slit*.353);
   return dye*(.364*color+bounce*1.184)+vec3(.21,.157,.1)*(.191+edge)*slit;
 }
 if(kind<6.5){
   float fine=gaHash(floor(q*611.));
   float depth=(.93+.274*stain+.178*(fine-.5)*near);
   float row=1.;
   if(N.y>.887&&p.z>31.&&p.z<66.&&p.y<7.){
     vec2 a=vec2(abs(p.x)-.812,p.z-.0108*p.x*p.x-34.539);
     float band=step(.0,a.x)*(1.-step(3.921,mod(a.x,5.13)))*(1.-step(14.863,a.x));
     float rakeY=6.277-1.606*clamp((p.z-31.727)/33.436,0.,1.);
     if(abs(p.y-rakeY)<.086){
       float lane=exp(-pow(1.118*abs(mod(a.y+1.395,1.877)-.77),2.));
       float strip=clamp(min(a.x+.302,14.051-a.x+.302),0.,1.);
       float bleed=.59+.41*band;
       row-=(.401+.33*lane)*bleed*strip*smoothstep(-1.676,-1.483,a.y)*(1.-smoothstep(28.34,28.979,a.y));
     }
   }
   float gleam=dot(R,normalize(vec3(-p.x,24.-p.y,53.7-p.z)));
   float leather=pow(max(gleam,0.),17.);
   float pores=gaGrain(vec2(q.x*71.,q.y*48.));
   depth*=.964+.071*pores;
   if(p.z>30.&&p.y>7.9)depth*=.841+.178*dotLight;
   if(p.z>31.&&p.z<66.&&p.y<7.12&&N.y<.691){
     float u=6.277-1.606*clamp((p.z-31.727)/33.436,0.,1.);
     float w=smoothstep(.16,.95,p.y-u);
     depth*=.426+.728*w;
     depth*=.921+.153*gaHash(floor(vec2(p.x*1.58,p.z*.531)));
   }
   float platform=gaBeam(vec2((p.z-67.59)*1.683,p.x*.711))+.641*gaBeam(vec2((p.z-73.)*1.4,p.x*.287));
   if(abs(p.y-5.392)<.03||abs(p.y-6.277)<.03)row*=1.-.731*platform;
   float field=gaBeam(vec2(p.x*.065,(p.z-51.)*.092));
   color+=below*field*lower*vec3(.32,.344,.401);
   return dye*color*depth*row*contact+(.072*leather+.045*edge)*vec3(.717,.752,.784)*lower;
 }
 if(kind<7.5){
   float ripple=gaGrain(q*vec2(2.93,1.542));
   float seam=pow(abs(sin(dot(q,vec2(3.49,1.784))+ripple*7.731)),25.);
   float marble=gaGrain(q*vec2(13.64,7.27));
   float polish=.23*pow(abs(R.y),29.)+.06*edge;
   return dye*color*(.58+.47*marble+.993*ripple)+vec3(.091,.116,.091)*(seam*marble+stain*.277)+polish*vec3(.512,.611,.574);
 }
 if(kind<8.5){
   vec3 art=texture2D(gaArt,gaUV).rgb;
   float light=.683+.138*sin(q.y*1.28)+.086*dotLight;
   return art*light*vec3(.89,.863,.834)+vec3(.152,.134,.101)*pow(abs(R.x),6.);
 }
 if(kind<9.5){
   float strip=pow(abs(sin(4.621*R.x+8.59*R.z)),32.);
   float sight=pow(abs(R.y),4.)+.152*strip+.314*edge;
   return dye*(.43+.48*upper)+vec3(.148,.159,.189)*sight;
 }
 if(kind<10.5)return dye*vec3(2.597,2.272,1.951);
 if(kind<11.5){
   vec2 paver=vec2(q.x*4.274,q.y*3.543);
   float pane=.74+.258*gaHash(floor(paver));
   float sky=smoothstep(2.3,10.,q.y);
   return mix(vec3(1.033,1.044,1.026),vec3(1.518,1.734,1.976),sky)*pane*(1.-.426*gaLines(paver,.022));
 }
 if(kind<12.5){
   vec2 grid=q*6.317;
   float leaf=.64+.37*gaHash(floor(grid))+.13*gaHash(floor(grid*7.2));
   float glow=gaBeam(vec2(p.x*.216,(p.y-8.831)*.657));
   float edgeLight=gaBeam(vec2((abs(p.x)-6.334)*1.514,(p.y-14.514)*.122));
   float shine=exp(-abs(length(vec2(p.x,p.y-13.496))-3.031)*3.);
   float hi=.374*pow(abs(R.y),9.)+.42*exp(-abs(p.y-6.2)*.79);
   float flood=.343+1.079*glow+1.304*edgeLight+1.348*shine+.57*gaBeam(vec2(p.x*.147,(p.y-20.713)*1.31));
   vec3 metal=dye*leaf*vec3(1.224,1.25,.902)*(flood+hi)*(1.-.22*gaLines(grid,.009));
   return metal+vec3(.167,.106,.041)*(glow+.376*edgeLight+.573*shine);
 }
 if(kind<13.5)return texture2D(gaArt,gaUV).rgb*(.814+.273*dotLight+.16*stain);
 if(kind<14.5)return texture2D(gaArt,gaUV).rgb*1.705+vec3(.007,.042,.104)*edge;
 return dye*vec3(1.085,.954,.716)*(1.03+.684*pow(abs(R.y),6.)+.76*pow(abs(R.x),5.));
}
`

function materials(k,a){
 if(a.rooms)return
 const {T}=k,c=cos(turn),s=sin(turn)
 const inv=new T.Matrix3().set(c,0,-s,0,1,0,s,0,c)
 const hub=new T.Vector3(...origin)
 const clock=k.time||{value:0}
 function layer(layer){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.userData.noShadow=true
   m.userData.unRoom=layer
   m.name=['UN · front walls','UN · lobby','UN · chamber','UN · circulation'][layer]
   m.customProgramCacheKey=()=>'un.hall.2'
   m.onBeforeCompile=q=>{
     Object.assign(q.uniforms,{gaInverse:{value:inv},gaEyeOrigin:{value:hub},gaTime:clock,gaArt:{value:a.art}})
     q.vertexShader=`uniform vec3 gaEyeOrigin;uniform mat3 gaInverse;uniform float gaTime;
       varying vec3 gaV,gaN;varying vec2 gaUV;
       `+q.vertexShader.replace('#include <project_vertex>',`
       vec3 P=position,D=normal;
       #ifdef USE_INSTANCING
         P=(instanceMatrix*vec4(position,1.)).xyz;
         D=mat3(instanceMatrix)*normal;
       #endif
       gaV=gaInverse*((modelMatrix*vec4(P,1.)).xyz-gaEyeOrigin);
       gaN=gaInverse*mat3(modelMatrix)*D;
       gaUV=uv;
       if(color.r>=29.99){
          // Small-angle Foucault oscillation at the local gravitational
          // period. Deform the suspension wire and bob as a single arm.
          const float L=17.344;
          float a=-.531-.00004755*gaTime;
          float theta=.0444*sin(.75208*gaTime);
          vec3 shift=(22.79-gaV.y)*vec3(sin(theta)*cos(a),1.-cos(theta),sin(theta)*sin(a));
          transformed+=shift*gaInverse;gaV+=shift;
       }
       #include <project_vertex>`)
     q.fragmentShader=gaShader+q.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight=gaLight(diffuseColor.rgb);
       #include <opaque_fragment>`)
   }
   return m
 }
 function letters(layer){
   const m=new T.MeshBasicMaterial({map:a.labels,vertexColors:true,alphaTest:.31})
   m.userData.noShadow=true;m.userData.unRoom=layer
   m.name='UN · typography'
   return m
 }
 a.rooms=[0,1,2,3].map(i=>({paint:layer(i),letter:letters(i)}))
 a.railGlass=new T.MeshBasicMaterial({color:0x92bace,transparent:true,opacity:.109,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 a.railGlass.userData.noShadow=true;a.railGlass.userData.unRoom=1
}
function drawing(k,a,group){
 const {T,group:G}=k
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,10,7)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint
 function use(f){layer=a.rooms[f];paint=layer.paint}
 use(group)
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.gaColor===col&&g.gaFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.gaColor=col;g.gaFinish=kind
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
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n))
    mat.compose(at.set(sum(x,X),sum(y,Y),sum(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(n),s)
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
 function text(t,x,y,z,w,h,ry=0,s=0xffffff,rx=0){
    const [u,v,L,H]=a.words.get(t)
    image(x,y,z,w,h,u/1536,v/1024,(u+L)/1536,(v+H)/1024,s,ry,rx,layer.letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(sum(x,u),y,sum(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(sum(x,X),sum(y,Y),sum(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function quad(p,q,r,s,f){
    slab(p,q,r,s,f)
 }
 function floorPlan(points,y,finish){
    const idx=T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(...p)),[]).flatMap(([a,b,c])=>[a,c,b])
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,d])=>[x,y,d]),3))
    g.setIndex(idx);g.computeVertexNormals();add(g,finish,mat.identity())
 }
 function edge(x,z,X,Z,make){
   G(sum(x,X),0,sum(z,Z),atan2(z-Z,X-x),()=>make(hypot(X-x,Z-z)))
 }
 function torus(x,y,z,r,t,col,rx=0,ry=0,n=42){
   const g=new T.TorusGeometry(r,t,6,n)
   form(x,y,z,1,1,1,ry,rx)
   add(g,col)
 }
 return {G,k,T,a,use,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline,quad,floorPlan,edge,torus}
}
function shell(C){
 const {k,T,m,near,far,panel,edge,box:B,rod:R}=C
 const n=near?68:far?12:28
 const cuts=new Set([0,116.12])
 for(let i=1;i<n;i++)cuts.add(116.12*i/n)
 if(near)for(let i=0;i<=48;i++)cuts.add(axis-rim*cos(pi*i/48))
 const points=[...cuts].sort((a,b)=>a-b)
 const hole=d=>Math.sqrt(max(0,rim*rim-(d-axis)*(d-axis)))
 const skin=0xa7a9a8
 for(let j=1;j<points.length;j++){
    const d=points[j-1],e=points[j],y=roof(d),Y=roof(e),l=half(d),r=half(e)
    const u=near?hole(d):0,v=near?hole(e):0
    for(let s of signs){
       const a=l*s,b=r*s
       panel([[a,y,d],[s*u,y,d],[s*v,Y,e],[b,Y,e]],s>0?[0,1,2,0,2,3]:[2,1,0,3,2,0],skin)
       panel([[a,-1.647,d],[b,-1.647,e],[b,Y,e],[a,y,d]],s<0?[0,1,2,0,2,3]:[2,1,0,3,2,0],m.limestone,[[d,-1.647],[e,-1.647],[e,Y],[d,y]])
       if(!far){
          R(a,y,d,b,Y,e,.137,trim,6)
          if(near)edge([a,d],[b,e],w=>{
             B(0,.293,.01,w+.012,.727,.242,gray)
             if(j%6===2)B(0,(y+Y)*.25,0,.064,(y+Y)*.5,.099,trim)
          })
       }
    }
 }
 const drum=14.721,top=25.734
 const shape=new T.SphereGeometry(1,near?72:far?18:38,near?16:far?4:8,0,tau,0,H)
 const wall=new T.CylinderGeometry(drum,drum,4.719,near?72:far?18:38,1,true)
 k.add(shape,k.mat(0xd6d9d6,.516,.171),new T.Matrix4().makeScale(drum,5.252,drum).setPosition(0,top,axis))
 k.add(wall,trim,new T.Matrix4().makeTranslation(0,top-2.324,axis))
 if(far)return
 for(let i=0;i<48;i++){
   const a=i*tau/48,b=(i+1)*tau/48
   R(drum*cos(a),top,axis+drum*sin(a),drum*cos(b),top,axis+drum*sin(b),.164,silver,6)
   if(near&&i%2===0){
     for(let j=0;j<8;j++){
       const t=j*H/8,u=(j+1)*H/8
       R(drum*cos(t)*cos(a),top+5.294*sin(t),axis+drum*cos(t)*sin(a),
         drum*cos(u)*cos(a),top+5.294*sin(u),axis+drum*cos(u)*sin(a),.04,gray,5)
     }
   }
 }
 for(let s of signs){
   const x=s*16.917,d=20.393,y=roof(d)
   R(x,y-1.223,d,x,y+.824,d,4.164,gray,34)
   R(x,y+.773,d,x,y+.974,d,4.249,silver,34)
   R(x,y+.931,d,x,y+1.036,d,3.942,coal,34)
   if(near)for(let q=0;q<9;q++){
      const t=q*tau/9
      B(x+sin(t)*1.687,y+1.107,d+cos(t)*1.687,.674,.109,3.229,0x76797c,t)
   }
   R(x,y+.984,d,x,y+1.248,d,.625,trim,18)
 }
 for(let d of [83.168,90.681]){
    const h=roof(d)
    B(0,h+.512,d,4.573,1.507,3.917,slate)
    B(0,h+1.313,d,4.849,.163,4.077,silver)
    for(let i=-3;i<=3;i++)B(0,h+.479+.155*i,d+1.963,4.232,.043,.079,gray)
 }
}
// Nickel reliefs on the seven public doors. The inset figures and
// lettering are newly drawn, using four studies of classical drapery.
function allegory(g,i){
 g.save();g.translate(i*160,768)
 const gray=(n,a=1)=>'rgba('+n+','+(n-2)+','+(n-8)+','+a+')'
 const wash=(x,y,w,h,tones)=>{
   const fill=g.createLinearGradient(x,y,x+w,y+h)
   tones.forEach((v,i)=>fill.addColorStop(i/(tones.length-1),gray(v)))
   return fill
 }
 function path(d,fill,r=.974,stroke=gray(54)){
   const p=new Path2D(d)
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(r){g.strokeStyle=stroke;g.lineWidth=r;g.stroke(p)}
 }
 const line=(d,w=1,v=54)=>path(d,null,w,gray(v))
 g.fillStyle=wash(6,0,151,223,[98,163,115,141,75]);g.fillRect(0,0,160,256)
 for(const [z,a] of [[2,42],[3,188],[7,68],[8,152],[10,97]]){
    g.strokeStyle=gray(a);g.lineWidth=1.78;g.strokeRect(z,z,160-z*2,256-z*2)
 }
 const stone=wash(56,151,45,-7,[91,206,118,144,77,192,105])
 function figure(x,y,turn,scale,pose){
   g.save();g.translate(x,y);g.scale(scale*turn,scale);g.translate(-79,-24)
   // Sleeves and contrapposto, then folds running towards the free foot.
   const arm=['M62 61 Q55 72 46 60 L31 32 L26 35 L38 73 Q44 79 67 74 Z',
     'M68 60 L40 75 L22 67 L20 73 Q39 85 43 83 L67 75 Z',
     'M64 60 L45 54 L51 26 L46 19 Q33 56 39 61 L67 75 Z',
     'M64 62 L49 51 L22 57 L23 64 Q46 60 53 77 L66 76 Z'][pose]
   path(arm,wash(36,57,12,15,[190,98,157,62]))
   path('M92 61 Q100 57 107 79 L114 103 L102 127 L97 124 L104 101 L90 84 Z',wash(98,83,17,1,[183,86,139]))
   path('M67 169 L82 177 L73 202 L79 207 Q67 214 64 206 Z M87 171 L98 179 L95 204 L108 208 L106 212 L88 211 Z',stone)
   path('M67 55 L72 49 L69 35 L87 34 L87 50 L94 58 L82 76 L63 61 Z',wash(68,48,20,-3,[112,196,92]))
   path('M66 54 Q44 66 64 91 Q61 123 56 154 L39 190 Q51 201 66 193 Q72 198 78 184 L88 198 L101 194 L116 201 Q111 159 97 104 Q94 91 100 74 L109 59 L90 52 Q91 64 77 63 Z',stone,1.57)
   path('M63 54 Q90 89 102 66 Q84 89 61 77 Z',wash(81,61,-5,17,[206,111,79]))
   line('M60 62Q82 82 93 76 M65 79Q78 89 89 84 M66 92Q85 100 93 88 M61 139Q95 129 95 106 M52 175Q73 163 85 137',1.88,73)
   for(let j=0;j<5;j++){
      let d='M'+(70+j*6)+' 97 Q'+(61+j*9)+' 157 '+(47+j*15)+' '+(188+j%2*6)
      line(d,3.473,75)
      g.save();g.translate(-2,0);line(d,1.771,208);g.restore()
   }
   path('M67 31 C68 22 86 22 91 32 L90 45 L85 53 L79 54 L74 48 L70 44 L65 44 L68 39 Z',wash(67,32,20,7,[219,127,188,81]))
   path('M66 35 Q59 20 81 20 Q102 18 96 34 L91 50 L84 41 L85 32 L78 29 L74 36 Z',wash(66,27,28,0,[61,176,87]))
   line('M69 34 L75 35 M69 43 L74 44 M73 48 L78 48 M75 25 L88 28',1.293,63)
   line('M64 63 L75 69 M86 65 L96 60 M65 86 L85 91',1.686,205)
   g.restore()
 }
 if(i===3){figure(97,39,-1,.861,3);figure(61,34,1,.911,3)}
 else figure(84,26,1,1,i)
 if(!i){
   line('M33 49L24 26L56 38',2.8,175)
   for(let j=0;j<6;j++)line('M'+(25+j*5)+' '+(28+j*2)+'l2 -6',3.72,195)
 }else if(i===1){
   line('M24 79L26 46 M14 53L59 49 M17 53L10 83H30L17 53 M54 49L44 81H63L54 49 M110 106L123 191 M98 132L124 127',2.63,67)
   line('M12 52L59 48 M110 107 L125 191',1.711,208)
 }else if(i===2){
   path('M34 15L54 16L63 27L53 38L35 39L29 26Z',wash(31,16,17,17,[115,219,193,93]))
   for(let a=0;a<5;a++)line('M'+(48+18*cos(a))+' '+(28+15*sin(a))+'l5 7',1.03,170)
 }
 // A small maple leaf in the field above the figures.
 g.save();g.translate(127,34);g.scale(.51,.51)
 path('M0 -27L7 -13L15 -21L13 -4L23 -11L21 -1L29 2L15 13L18 17L3 15L0 27L-2 15L-17 18L-15 12L-29 1L-19 -1L-22 -11L-12 -4L-13 -21L-6 -13Z',wash(-16,-17,25,25,[186,119,57]))
 g.restore()
 const word=['P A X','J U S T I T I A','V E R I T A S','F R A T E R · N I T A S'][i]
 g.textAlign='center';g.font='bold 17px Georgia'
 g.fillStyle=gray(206);g.fillText(word,80,237,131)
 g.fillStyle=gray(53);g.fillText(word,79,235,131)
 g.restore()
}
// One page for the front's Vermont marble piers, nickel panels, fascia,
 // visitor notices and directional metal grain. All dimensions below are
 // fitted to the public building's 2.589 m structural pitch.
function entrySheet(C){
 const {m,k,T}=C
 if(m.northPanels)return m.northPanels
 let finished=false,mat
 const map=k.paintSteps(1024,1024,function*(g,W,H){
   const rng=k.rng(1908),fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
   const sky=g.createLinearGradient(0,8,0,768)
   sky.addColorStop(0,'#d1cfca');sky.addColorStop(.57,'#e1ded6');sky.addColorStop(1,'#d3d1c8')
   fill(0,0,1024,768,sky)
   for(let j=0;j<6;j++){
     for(let i=0;i<8;i++){
       const x=i*128,y=j*128
       fill(x,y,128,128,'rgba(112,116,114,'+(.14*rng())+')')
       fill(x,y+126,128,2,'#fffbeb84')
       fill(x+.4,y+1.9,127,1.1,'#2a292022')
       for(let a=0;a<7;a++){
          const q=x+rng()*124
          g.beginPath();g.moveTo(q,y)
          const v=(rng()>.5?-1:1)*(39+rng()*49)
          for(let t=1;t<=16;t++){
            let u=q+sin(t*1.41)*1.24+v*t/17+3.414*sin(t*.377)
            g.lineTo(u,y+t*8-.2)
          }
          g.lineWidth=1+rng()*11
          g.strokeStyle='rgba(87,103,112,'+(.011+rng()*.044)+')';g.stroke()
          g.lineWidth=.29+rng()*.81
          g.strokeStyle='rgba(90,98,97,'+(.019+rng()*.114)+')';g.stroke()
       }
     }
     fill(0,j*128,1024,1.163,'#615f59d0')
     yield
   }
   for(let i=0;i<4;i++){allegory(g,i);yield}
   fill(640,768,384,256,'#c7b88e')
   fill(646,774,119,174,'#f1efec')
   fill(670,815,52,8,'#353b3d');fill(726,815,2,8,'#303338')
   g.strokeStyle='#ae3125';g.lineWidth=5.634
   g.beginPath();g.arc(706,821,34,0,tau);g.moveTo(682,796);g.lineTo(731,846);g.stroke()
   g.fillStyle='#292d2e';g.font='bold 15px Arial';g.textAlign='center'
   g.fillText('NO SMOKING',706,880,111);g.fillText('NO VAPING',706,901,111)
   fill(646,926,119,22,'#578399')
   fill(772,772,248,65,'#9f241d')
   g.fillStyle='#fff4d6';g.font='bold 52px Arial'
   g.fillText('E X I T',896,822,221)
   fill(772,842,248,93,'#21628a')
   fill(773,844,4.5,87,'#8cd3ef')
   g.fillStyle='#f2faff';g.font='bold 26px Arial';g.fillText('Visitors',899,877)
   g.font='22px Arial';g.fillText('Visiteurs',899,911)
   const nickel=g.createLinearGradient(650,968,1015,1009)
   for(let [u,v] of [[0,'#897e67'],[.109,'#b9af96'],[.31,'#d9ceb1'],[.487,'#9a8a6d'],[.891,'#cec29e'],[1,'#94866a']])nickel.addColorStop(u,v)
   fill(641,951,383,73,nickel)
   for(let j=0;j<73;j++){
     fill(641,951+j,383,.51,'rgba(63,55,43,'+.25*rng()+')')
     if(j%13===7)fill(643+rng()*90,951+j,11+rng()*274,.617,'#fff2c1ac')
   }
   // A small, coprime grain tile avoids reading a 4 MB canvas back.
   const grain=document.createElement('canvas')
   grain.width=109;grain.height=113
   const q=grain.getContext('2d',{willReadFrequently:true}),image=q.createImageData(109,113),p=image.data
   for(let k=0;k<p.length;k+=4){
      p[k]=p[k+1]=p[k+2]=(rng()+rng())*127.5
      p[k+3]=255
   }
   q.putImageData(image,0,0)
   yield
   g.save();g.fillStyle=g.createPattern(grain,'repeat');g.globalCompositeOperation='overlay'
   g.globalAlpha=.139;g.fillRect(0,0,W,768)
   yield
   g.globalAlpha=.203;g.fillRect(0,768,W,H-768)
   g.restore()
   finished=true
   if(mat)m.northPanels=mat
 },true)
 mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0067,metalness:.107,roughness:.611})
 mat.name='UN · Assembly entrance'
 if(finished)m.northPanels=mat
 return mat
}
// Hollow glass with beveled lips and a soft blue cast along the edges.
// Avoid a reflection probe. The broad sky light shifts with the observer.
function hollowGlass(C){
 const {m,k,T}=C
 if(m.cells)return m.cells
 const map=k.tex(384,384,g=>{
   const rng=k.rng(1946)
   g.fillStyle='#7e9299';g.fillRect(0,0,384,384)
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     let x=i*48,y=j*48
     const wash=g.createLinearGradient(x+4,y+2,x+33,y+48)
     for(let [u,v] of [[0,'#708694'],[.086,'#96b2bf'],[.236,'#76919a'],[.707,'#9bb5bb'],[.892,'#afc1c8'],[1,'#7e959d']])wash.addColorStop(u,v)
     g.fillStyle=wash;g.fillRect(x+1,y+1,46,46)
     g.fillStyle='rgba(14,42,45,'+(.01+rng()*.322)+')';g.fillRect(x+2,y+2,45,45)
     for(let n=0;n<5;n++){
       g.strokeStyle=n===0?'#293e4399':n===1?'#cee5ecaa':'#52656743'
       g.lineWidth=n===0?1.7:n===1?1.204:.452
       const t=1+n*1.443
       g.strokeRect(x+t,y+t,48-2*t,48-2*t)
     }
     g.fillStyle='#e5f3f990';g.fillRect(x+4,y+2,30,2.6);g.fillRect(x+2,y+4,2.5,29)
     g.fillStyle='#2a41468f';g.fillRect(x+7,y+43,34,1.4);g.fillRect(x+43,y+12,1.74,31)
     for(let h=0;h<5;h++){
       const v=y+10+6*h
       g.strokeStyle=rng()>.42?'#465d651f':'#ecfafc2e';g.lineWidth=.67+rng()*.78
       g.beginPath();g.moveTo(x+6,v+1);g.quadraticCurveTo(x+26,3+rng()*8+v,x+41,v);g.stroke()
     }
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const mat=new T.MeshStandardMaterial({map,roughness:.283,metalness:.161})
 mat.name='UN · glass blocks'
 mat.customProgramCacheKey=()=> 'un.frost.1'
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pane=vMapUv*8.;
     float fine=1.-smoothstep(.095,.66,length(fwidth(pane)));
     vec2 p=fract(pane)*2.-1.;
     float edge=smoothstep(.57,.96,max(abs(p.x),abs(p.y)));
     vec3 eye=normalize(vViewPosition);
     vec3 ripple=vec3(.29*p*(edge-.16),0.);
     vec3 n=normalize(normal+fine*ripple);
     vec3 ray=inverseTransformDirection(reflect(-eye,n),viewMatrix);
     float light=smoothstep(-.51,.36,ray.y);
     vec3 wash=mix(vec3(.076,.125,.139),vec3(.349,.615,.749),light);
     float t=.09+.21*pow(1.-clamp(dot(n,eye),0.,1.),2.6);
     outgoingLight=mix(outgoingLight,wash,t);
     outgoingLight+=(.006+.029*fine*edge)*vec3(.782,.93,.977);
     #include <opaque_fragment>
   `)
 }
 return m.cells=mat
}
function entrance(C){
 const {k,T,m,near,far,box:B,rod:R,face,group:G}=C
 const cells=far?0x94a9ae:hollowGlass(C),sheet=near?entrySheet(C):null
 const W=2*half(0),p=doorPitch,w=p*.495,h=roof(0)
 const brown=0x584634,shadow=0x363633,tin=0x9e947d,gun=0x5b5547,seal=0x615744
 function plate(x,y,z,w,h,u,v,du,dv){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(u+du*uv.getX(j))/1024,1-(v+dv*(1-uv.getY(j)))/1024)
   k.add(g,sheet,new T.Matrix4().makeTranslation(x,y,z))
 }
 function brush(x,y,z,w,h){plate(x,y,z,w,h,645,955,373,64)}
 function door(open){
   const d=1.213,h=3.115
   B(0,1.805,0,d,h,.112,0x60513e)
   B(0,1.812,.056,1.083,2.991,.053,0x453a2e)
   // A recessed field of four individual panels within nickel door stiles.
   for(let i=0;i<4;i++){
     const x=-.267+(i%2)*.521,y=2.322-down(i/2)*1.042
     B(x,y,.085,.509,1.031,.053,gun)
     B(x,y,.117,.48,1.008,.042,tin)
     plate(x,y,.144,.449,.977,160*i+1,769,158,254)
     if(open)B(x,y,-.057,.499,1.018,.029,0x85765f)
   }
   for(let s of signs){
     B(s*.559,1.803,.073,.074,3.034,.061,tin)
     B(s*.535,1.803,.106,.013,3.042,.018,0xcabe9e)
     B(0,1.81+s*1.055,.105,1.081,.038,.082,brass)
     B(0,1.802+s*1.446,.099,1.134,.074,.047,0xa69979)
     if(open)B(s*.546,1.814,-.073,.071,3.047,.043,tin)
   }
   B(0,1.805,.128,1.047,.026,.065,brass)
   B(0,.516,.113,1.147,.351,.046,gun)
   brush(0,.521,.142,1.099,.311)
   brush(0,3.054,.109,1.059,.292)
   for(let side of (open?signs:[1])){
     const x=.479,z=.242*side
     R(x,.91,z,x,1.923,z,.025,0xbca585,8)
     for(let y of [.956,1.882]){
       R(x,y,.136*side,x,y,z,.025,0x96826e,6)
       R(x,y,.13*side,x,y,.181*side,.054,0x5b4d3e,8)
     }
   }
   for(let y of [.477,1.815,3.021])R(-.612,y-.117,-.038,-.612,y+.117,-.038,.043,0x968569,8)
 }
 function pier(i){
   const x=(i+.5)*p,width=p*.498
   B(x,h*.5-.49,-.007,width,h+1.363,.423,m.marble)
   if(!near)return
   for(let j=0;j<4;j++){
     const col=(i+12+j*3)%8,top=.24+(h-.477)*(j+1)*.25
     const dy=(h-.477)*.25
     plate(x,top-dy*.5,.214,width-.021,dy,128*col+1,1,126,766)
   }
   for(let s of signs){
     B(x+s*(width*.5-.009),h*.5+.021,.179,.019,h-.229,.088,0xd0cfca)
     B(x+s*(width*.5+.014),h*.5,.118,.019,h-.261,.086,0x72797b)
   }
   B(x,.213,.213,width-.023,.218,.027,0x969796)
   B(x,.302,.247,width-.011,.024,.067,0xb0ada6)
   if(abs(i+.5)===3.5){
     B(x,1.798,.232,.323,.436,.031,0x484949)
     plate(x,1.798,.255,.304,.418,648,775,116,172)
   }
 }
 function bay(i){
   const x=i*p,open=abs(i)<=3
   face(x,(h+4.241)*.5,.091,p*.506,h-4.241,cells,.75,15)
   if(!open){
      face(x,1.67,.092,p*.508,5.142,cells,.75,3)
      B(x,.171,.14,p*.491,.257,.254,gray)
      if(near){
        B(x,.287,.155,p*.494,.034,.243,trim)
        B(x,4.239,.108,p*.498,.061,.098,darkSteel)
      }
      return
   }
   B(x,3.914,.116,w+.025,.724,.292,gun)
   B(x,3.729,.243,w-.061,.429,.059,brass)
   B(x,3.476,.172,w+.084,.142,.326,tin)
   if(!near){
     B(x,1.68,.109,w,3.449,.327,0x766952)
     B(x,1.754,.273,w-.114,2.862,.066,0xb5ac99)
     return
   }
   brush(x,3.758,.284,w-.08,.38)
   B(x,3.497,.339,w+.111,.029,.029,shadow)
   for(let s of signs){
      B(x+s*(w*.5-.023),1.834,.111,.058,3.315,.425,gun)
      B(x+s*(w*.5-.019),1.785,.309,.037,3.274,.091,0xb49c72)
      B(x+s*(w*.5-.031),1.771,.372,.022,3.249,.043,0x877553)
   }
   if(i%2===0){
     G(x-w*.5+.03,0,.314,-H-.053,()=>G(.613,0,0,0,()=>door(true)))
     B(x,3.773,.304,.75,.224,.022,shadow)
     if(i)plate(x,3.773,.321,.716,.19,775,774,242,61)
     else plate(x,3.768,.321,.679,.205,775,844,242,86)
   }else{
     G(x,0,.188,0,()=>door(false))
   }
   B(x,.208,.227,w+.079,.044,.61,0x90897d)
   B(x,.231,.369,w-.043,.016,.195,0xb8b3a9)
   for(let t=0;t<4;t++)B(x,.241,.301+t*.042,w-.086,.011,.011,seal)
 }
 const darkSteel=0x51585a
 function fascia(){
   B(0,h-.199,.036,W+.127,.411,.716,m.marble)
   for(let s of signs){
     const side=half(0)-p*12.251
     B(s*(W-side)*.5,h*.5,.046,side+.021,h+.166,.585,m.marble)
   }
 }
 function canopy(){
   B(0,4.292,1.803,29.944,.293,4.187,m.white)
   B(0,4.087,1.851,29.598,.119,3.892,0x625f58)
   if(near){
     // Continuous projecting trim over individually jointed soffit trays.
     B(0,4.406,3.894,30.018,.066,.097,trim)
     B(0,4.167,3.897,29.981,.042,.067,0x736e60)
     B(0,4.119,3.817,29.806,.054,.146,0x999890)
     B(0,4.054,3.742,29.729,.069,.174,shadow)
     B(0,4.444,3.778,29.93,.032,.059,gray)
     const day=m.downlight||=new T.MeshBasicMaterial({color:0xffebbe})
     for(let j=0;j<12;j++){
       const x=(j-5.5)*2.46
       B(x,4.238,3.882,.014,.161,.058,0x91958b)
       for(let i=0;i<5;i++){
         let z=.61+i*.682
         B(x,4.019,z,2.438,.044,.672,0xbcb8ac)
         if(i===1||i===4){
           R(x,3.965,z,x,4.018,z,.132,darkSteel,12)
           R(x,3.952,z,x,3.977,z,.109,0x8a8471,12)
           R(x,3.949,z,x,3.986,z,.082,day,10)
         }
       }
     }
     // Grated shoes follow the actual ramp pitch.
     for(let i of [-2,0,2]){
       const x=i*p,d=.924,a=Math.atan(.115/1.438),y=.229-d*.115/1.438
       B(x,y-.012,d,1.21,.039,.787,0x5a594e,0,a)
       for(let q=-7;q<=7;q++){
         B(x,y+.009-q*.047*.115/1.438,d+.047*q,1.174,.013,.017,0x2d2a21,0,a)
       }
     }
   }
   for(let s of signs){
     const x=s*18.844
     B(x,.458,1.914,5.794,.678,2.366,m.cream)
     B(x,.783,1.917,5.994,.113,2.49,m.marble)
     B(x,.863,1.924,5.571,.16,2.038,0x382d22)
     B(x,1.073,1.959,5.321,.317,1.729,0x32452a)
     if(near){
       B(x,.188,1.902,5.841,.107,2.407,slate)
       B(x,.684,1.919,5.823,.037,2.399,0x6f6d64)
       for(let q=0;q<7;q++){
         const u=x+(q-3)*.807
         B(u,.443,3.112,.794,.404,.038,0xc1bdb3)
       }
     }
   }
 }
 G(0,0,0,pi,()=>{
   for(let j=-12;j<12;j+=6)k.phases(function cladPier(){
     for(let i=j;i<j+6;i++)pier(i)
   })
   for(let j=-12;j<=12;j+=5)k.phases(function doorsAndGlass(){
     for(let i=j;i<j+5;i++)bay(i)
   })
   k.phases(fascia)
   if(!far)k.phases(canopy)
 })
}
function lobbySkin(D){
 const {B,R,text,G,edge,floorPlan,quad}=D
 const p=doorPitch,h=23.192
 for(let i=-12;i<=12;i++){
    const x=i*p,bottom=abs(i)<4?4.018:.064
    B(x,(h+bottom)*.5,.023,p*.522,h-bottom,.122,blockGlass)
    for(let s of signs){
       B(x+p*.379*s,h*.5,.191,p*.248,h,.27,mahogany)
       B(x+p*.268*s,h*.5,.291,.148,h,.117,bronze)
       B(x+p*.334*s,h*.5,.321,.129,h,.169,ebony)
       B(x+p*.374*s,h*.5,.357,.124,h,.127,oak)
       B(x+p*.474*s,h*.5,.296,.089,h,.123,iron)
       if(abs(i)<4&&i%2){
         B(x+.575*s,1.82,.197,.096,3.379,.213,bronze)
       }
    }
    if(abs(i)<4){
      B(x,3.787,.269,p*.531,.532,.281,bronze)
      if(i%2){
        B(x,1.799,.296,p*.465,3.197,.167,bronze)
        for(let q=0;q<3;q++)B(x,1.128+q*.816,.384,p*.395,.672,.08,shiny)
      }else{
        for(let s of signs)B(x+s*.594,1.794,.28,.076,3.389,.236,bronze)
        B(x,3.687,.432,1.36,.345,.111,0x235a43)
        text('Exit    →',x,3.68,.499,1.02,.221,0,0xeff4df)
      }
    }
 }
 for(let s of signs){
    const w=half(0)-12.5*p
    B(s*(half(0)-w*.5),11.356,.228,w-.132,22.8,.373,wall)
    const steps=27
    for(let i=0;i<steps;i++){
       const d=i*43/steps,e=(i+1)*43/steps
       edge(s*(half(d)-.23),d,s*(half(e)-.23),e,w=>{
         B(0,11.667,0,w+.046,23.573,.191,wall)
         B(0,.363,.041,w+.007,.243,.262,alloy)
       })
    }
 }
 const parts=[]
 for(let i=0;i<=24;i++){
   const d=44*i/24
   parts.push([half(d)-.236,d])
 }
 for(let i=24;i>=0;i--){
   const d=44*i/24
   parts.push([-half(d)+.236,d])
 }
 floorPlan(parts,levels[0],tile)
 quad([-12,.114,-1.438],[-12,levels[0],0],[12,levels[0],0],[12,.114,-1.438],stoneFloor)
 const high=23.342
 B(0,high,11.478,60.311,.38,22.936,mint)
 for(let j=-12;j<=12;j++){
   const x=j*p
   const maxD=min(22,12.335+(31-abs(x))*.558)
   B(x,22.848,maxD*.5,.254,.543,maxD,mint)
   B(x,22.522,maxD*.5,.442,.104,maxD,[0x92a5a3,3])
   for(let z of [2.244,5.62,9.18])B(x,22.448,z,.083,.103,.864,lamp)
 }
 for(let d of [2.922,9.288]){
    const w=2*half(d)-.722
    B(0,22.304,d,w,.435,.561,mint)
    B(0,22.101,d,w,.147,.772,[0xa4b5ad,3])
    for(let i=0;i<27;i++)B((i-13)*w/27,22.193,d-.379,.027,.317,.051,iron)
 }
}
function posts(D){
 const {B,R,O,G}=D
 for(let s of signs)for(let u of [10.616,18.64]){
    const x=s*u,d=u>16?14.062:14.064
    B(x,10.914,d,.494,21.632,.747,[0x333a42,3])
    B(x,.405,d,.589,.327,.828,alloy)
    B(x,3.081,d,.538,5.38,.824,alloy)
    for(let a of signs){
      B(x+.187*a,3.114,d-.416,.073,5.342,.073,lamp)
      B(x+.183*a,3.115,d+.427,.071,5.324,.046,lamp)
    }
    for(let y of levels.slice(1))B(x,y-.372,d,.733,.403,.938,iron)
 }
}
function core(D,f){
 const {B,R,O,G,text}=D
 const y=levels[f],hi=f===3?22.71:levels[f+1]-.137
 const h=hi-y
 for(let s of signs){
    const wallX=doorWall*s
    B(s*23.928,y+h*.5,Lz,5.279,h+.108,10.037,wall)
    G(wallX,y,Lz,s<0?H:-H,()=>{
      for(let a of signs){
        B(a*2.472,h*.5,.034,4.876,h,.076,wall)
        B(a*2.474,.137,.071,4.899,.264,.071,alloy)
      }
      for(let j=-1;j<=1;j++){
        const u=j*2.941
        B(u,1.481,.078,2.117,3.018,.102,iron)
        B(u,1.428,.182,1.914,2.913,.144,alloy)
        B(u,1.421,.263,.038,2.89,.027,iron)
        for(let a of signs){
          B(u+a*1.027,1.512,.236,.121,3.034,.214,alloy)
          B(u+a*.433,1.446,.264,.004,2.863,.018,0x595a57)
        }
        B(u,2.991,.243,2.156,.127,.263,alloy)
        B(u,3.241,.121,.476,.179,.102,iron)
        text(String(f+1),u,3.246,.184,.088,.137,0,j===0?0x90e696:0xcad7d3)
        if(j===0){
          B(u+1.435,1.431,.135,.247,.721,.122,alloy)
          for(let q of signs)R(u+1.435,1.42+q*.132,.165,u+1.435,1.42+q*.132,.232,.042,q===1?led:iron,8)
        }
      }
      B(0,3.787,.108,3.991,.56,.078,blueWool)
      text(labels[f],0,3.791,.162,labels[f].length*.163,.344)
    })
 }
}
function bench(D,x,y,d,w,ry=0){
 const {B,R,G}=D
 G(x,y,d,ry,()=>{
    for(let i=0;i<4;i++){
      B(0,.461,-.167+i*.115,w,.068,.099,oak)
      B(0,.632+i*.093,-.239-.011*i,w,.076,.049,timber)
    }
    for(let s of signs){
      const u=s*(w*.5-.325)
      B(u,.237,.014,.061,.449,.451,alloy)
      B(u,.622,-.31,.063,.591,.081,iron)
    }
 })
}
function board(D,x,y,d,ry,title,lower,width){
 const {B,R,G,text}=D
 G(x,y,d,ry,()=>{
    B(0,1.18,0,width,2.344,.189,blueWool)
    B(0,2.233,.096,width,.154,.024,[0x307abb,3])
    B(0,.188,.096,width,.292,.026,off)
    text(title,0,1.937,.126,width*.829,.231)
    text(lower,0,1.608,.127,width*.637,.169)
    for(let q=0;q<7;q++){
      B(-width*.144,1.349-.106*q,.115,width*.523,.019,.016,q%3===0?alloy:0xa0b2be)
    }
    B(0,.064,0,width+.078,.128,.48,iron)
 })
}
function foyer(D){
 const {B,G,R,O,image,edge,text,torus}=D
 const y=levels[0],d=24.517
 // Curved wall under the ceremonial entrance. Portrait frames retain
 // bronze fittings while the exhibits use original graphic compositions.
 for(let i=0;i<34;i++){
    const path=j=>{const a=pi*(j/34-.5);return [18.373*sin(a),45.661-18.853*cos(a)]}
    const [x,z]=path(i),[X,Z]=path(i+1)
    edge(x,z,X,Z,w=>{
       B(0,2.961,0,w+.037,5.653,.211,[0x758985,3])
       B(0,.347,-.121,w+.01,.244,.133,alloy)
       if(i%2!==0||i<4||i>29)return
       const t=i/2
       B(0,1.887,-.151,1.08,1.418,.1,bronze)
       B(0,1.889,-.219,.966,1.308,.043,wall)
       B(0,1.889,-.244,.787,1.123,.031,t%2?0x414854:0x685944)
       G(.03,1.904,-.285,0,()=>{
         O(.011,-.312,0,.298,.217,.033,t%3?0x29323c:0x434241)
         O(.008,.081,-.02,.14,.197,.036,[0x996942,0xb78a69,0xa66b4c][t%3])
         O(.013,.197,-.01,.132,.078,.044,t%3===0?0xbdb6a9:0x3c302d)
         B(0,-.19,-.037,.066,.176,.017,wall,0,0,.166)
       })
       B(0,1.052,-.164,.661,.104,.051,alloy)
       R(0,5.51,-.729,0,5.659,-.721,.121,lamp,8)
    })
 }
 for(let a of [-1.103,-.795,.802,1.096]){
    const x=17.108*sin(a),z=45.661-17.431*cos(a)
    bench(D,x,y,z,3.814,pi-a)
 }
 // Visitor tickets and a small suspended blade at the east side.
 G(14.89,y,d,pi,()=>{
   B(0,.521,0,7.34,1.057,1.428,wall)
   for(let j=-16;j<=16;j++)B(j*.217,.558,.718,.161,.816,.062,[0x608687,4])
   B(0,.964,.76,7.352,.034,.063,lamp)
   B(0,1.081,.018,7.517,.11,1.624,[0x242a2b,7])
   for(let q of [-1,0,1]){
      const x=2.316*q
      B(x,1.297,.111,.07,.367,.113,iron)
      B(x,1.548,.142,.704,.436,.06,iron,0,.119)
      B(x,1.551,.19,.247,.05,.021,alloy)
      B(x+.622,1.187,.349,.297,.121,.248,wall)
      B(x+.622,1.261,.342,.311,.043,.25,[0x3079a6,3])
   }
   B(0,3.237,.273,6.422,.817,.168,[0x1d5680,3])
   text('TOURS    •    TICKETS',0,3.251,.373,4.982,.401)
   for(let a of signs)R(2.653*a,3.618,.322,2.653*a,5.847,.322,.014,alloy,5)
 })
 board(D,-16.181,y,22.136,pi,'General Assembly','Lifts    →',2.118)
 board(D,-13.717,y,22.136,pi,'PEACE','Meditation Room',2.114)
 G(6.641,y,16.86,pi,()=>{
    B(0,.11,0,6.139,.21,1.318,alloy)
    B(0,1.312,0,5.901,2.351,.249,wall)
    B(-1.78,1.346,.129,2.314,2.218,.036,[0x116f9b,3])
    text('HUMAN RIGHTS',-1.785,1.769,.153,2.019,.271)
    text('United Nations',-1.943,.537,.154,1.551,.242)
    text('1945',-.116,2.047,.156,.677,.267,0,0x333637)
    text('DIGNITY',.076,1.644,.159,1.184,.224,0,0x136891)
    for(let t=0;t<12;t++)B(.136,1.327-t*.067,.148,t%4===3?.864:1.233,.022,.013,0x62645f)
    image(1.796,1.377,.146,1.989,2.048,.003,.504,.497,.996,[0xffffff,13])
 })
 const sx=25.086,sz=9.482
 R(sx,y,sz,sx,1.214,sz,1.431,off,18)
 R(sx,1.164,sz,sx,1.292,sz,1.458,alloy,18)
 G(sx,1.33,sz,-.411,()=>{
    // A lyrical bronze figure at the far end of the north hall.
    for(let a of signs){
       R(.013,.999,0,a*.18,.432,.04,.107,bronze,8)
       R(a*.18,.432,.04,a*.361,0,-.09,.089,bronze,8)
       R(a*.127,1.513,.023,a*.539,1.697,.059,.083,bronze,8)
       R(a*.554,1.697,.049,a*.92,1.953,.181,.059,bronze,8)
       O(a*.942,1.984,.194,.082,.086,.073,bronze)
    }
    O(0,1.229,.025,.228,.429,.171,bronze)
    O(0,1.765,.048,.138,.191,.152,bronze)
 })
}
function ceremony(D){
 const {B,R,O,torus,G,slab,incline,edge,floorPlan,a,text}=D
 const metal=[0x323c46,5],beige=[0xc9bfaa,2]
 for(let side of [0,1]){
    const steps=side?20:16,x=side?stairX:lowerX,X=side?upperX:stairX,step=(X-x)/steps
    const d=side?upperD:lowerD,e=side?stopD:lowerD,dz=(e-d)/steps
    const from=side?mid:levels[0],to=from+steps*rise
    for(let i=0;i<steps;i++){
       const u=x+i*step,v=d+i*dz,w=u+step,b=v+dz,y=from+rise*(i+1)
       const L=stairWidth
       // Broad treads turn slightly in plan on the longer upper flight.
       slab([u,y,v-L],[u,y,v+L],[w,y,b+L],[w,y,b-L],beige)
       B(u,y-rise*.5,v,.034,rise+.006,2*L,wall)
       B(u,y-.011,v,.071,.032,2*L+.095,alloy)
       if(side)B(u+.196,y-.413,v,.129,.041,1.232,lamp)
       for(let s of signs){
          const a=v+s*L,c=b+s*L
          slab([u,y,a],[w,y,c],[w,y-.383,c],[u,y-.549,a],metal)
          if(i<steps-1)B(u+step*.5,y-.283,sum(a,c),.118,.134,.072,alloy)
       }
    }
    for(let s of signs){
       const a=d+s*stairWidth,b=e+s*stairWidth
       incline(x,from-.317,a,X,to-.317,b,.103,.244,metal)
       incline(x,from+.27,a,X,to+.27,b,.031,.546,metal)
       const glass=stairWidth-.048
       slab([x,from+.177,d+s*glass],[x,from+1.051,d+s*glass],[X,to+1.051,e+s*glass],[X,to+.177,e+s*glass],D.a.railGlass)
       for(let h of [.19,.579,1.066])R(x,from+h,a,X,to+h,b,h>1?.052:.019,h>1?mahogany:iron,8)
       for(let j=0;j<=steps;j+=2){
          const u=x+step*j,z=a+dz*j,y=from+rise*j
          R(u,y+.019,z,u,y+1.065,z,.023,iron,7)
          B(u,y+.146,z,.105,.293,.102,iron)
       }
    }
    incline(x,from-.242,d,X,to-.242,e,2.898,.211,metal)
    if(side){
      for(let s of signs){
        let previous
        for(let j=0;j<=17;j++){
          const t=j/17,u=x+t*(X-x),z=d+t*(e-d)+s*1.137
          const a=[u,from-.312+t*(to-from)-2.395*sqr(1-t),z]
          if(previous)incline(...previous,...a,.216,.34,iron)
          previous=a
        }
      }
    }
 }
 // The landing is a half disk, with the pendulum centered toward its
 // straight edge. Keep a full walking strip outside the swing.
 const loop=[]
 for(let i=0;i<=30;i++){
    const t=i*pi/30
    loop.push([stairX-turnR*sin(t),turnD-turnR*cos(t)])
 }
 floorPlan(loop,mid,stoneFloor)
 for(let j=1;j<loop.length;j++){
    const [x,d]=loop[j-1],[X,e]=loop[j]
    edge(x,d,X,e,w=>{
       B(0,mid-.169,0,w+.006,.34,.065,metal)
       B(0,mid+.561,0,w,.915,.013,D.a.railGlass)
    })
    for(let h of [.117,.579,1.066])R(x,mid+h,d,X,mid+h,e,h>1?.051:.023,h>1?mahogany:iron,7)
    if(j%3===0)R(X,mid+.047,e,X,mid+1.071,e,.027,iron,7)
 }
 R(stairX,mid+.611,turnD-innerR,stairX,mid+.611,turnD+innerR,.022,iron,7)
 R(stairX,mid+1.067,turnD-innerR,stairX,mid+1.067,turnD+innerR,.042,mahogany,7)
 R(swing,.071,turnD,swing,mid,turnD,.591,iron,24)
 R(swing,mid,turnD,swing,mid+1.044,turnD,.514,[0x416263,5],36)
 R(swing,mid+1.036,turnD,swing,mid+1.118,turnD,.534,iron,32)
 const ring=5.029
 B(swing,4.286,turnD-.381,.158,1.901,.113,alloy)
 B(swing,4.251,turnD-.424,.591,1.771,.062,alloy)
 for(let j=0;j<24;j++)B(swing,3.509+.064*j,turnD-.388,.47,.011,.024,iron)
 torus(swing,ring,turnD,.935,.021,bronze,H,0,64)
 R(swing-.682,ring-.069,turnD,swing+.682,ring-.069,turnD,.026,iron,6)
 R(swing,ring-.067,turnD-.904,swing,ring-.067,turnD+.904,.021,iron,7)
 for(let i=0;i<32;i++){
    const t=tau*i/32
    B(swing+.933*sin(t),ring+.024,turnD+.933*cos(t),.021,.014,i%4?.035:.076,alloy,t)
 }
 const orbY=5.446
 R(swing,orbY,turnD,swing,22.79,turnD,.009,[0x696b65,15],6)
 O(swing,orbY,turnD,.169,.169,.169,[0xedaf43,15])
 torus(swing,orbY,turnD,.159,.015,[0x7b4b2b,15],H,0,36)
 R(swing,22.631,turnD,swing,23.111,turnD,.051,alloy,9)
 R(swing,22.728,turnD,swing,22.917,turnD,.347,iron,12)
 G(-13.914,.229,5.869,H,()=>{
   B(0,.592,0,.963,1.192,.103,blueWool)
   text('The Foucault Pendulum',0,1.01,.063,.852,.074)
   for(let i=0;i<12;i++)B(0,.887-i*.043,.058,i%4===0?.552:.763,.014,.018,0xc9d9e6)
 })
 // Recessed planting between flights.
 const rng=D.k.rng(1955)
 for(let j=0;j<8;j++){
    const x=-21.08+.86*j,d=turnD+.357+(x-stairX)*.079
    B(x,.52,d,.859,.58,.931,ebony)
    B(x,.825,d,.848,.062,.983,0x344031)
    for(let u=0;u<8;u++){
       const t=2.4*u+.438*j
       const h=.33+rng()*.397
       B(x+.144*cos(t),.824+h*.321,d+.208*sin(t),.149,h,.052,[0x3c593e,0x587449,0x708761][u%3],t,-.814)
       R(x,.777,d,x+.389*sin(t),.864+.707*h,d+.357*cos(t),.017,0x3f6037,4)
    }
 }
}
function balcony(D,f){
 const {B,R,G,edge,slab,floorPlan,text}=D
 const y=levels[f],ceiling=f===3?22.631:levels[f+1]-.381
 const a=27.21,tail=f===1?entry+.073:26.423
 const boundary=[-a]
 if(f===1)boundary.push(upperX)
 for(let j=-14;j<15;j++)boundary.push(j*1.836)
 boundary.push(a);boundary.sort((x,z)=>x-z)
 for(let j=1;j<boundary.length;j++){
   const x=boundary[j-1],X=boundary[j],d=lip(x,f),e=lip(X===upperX?X-.0001:X,f)
   slab([x,y,d],[x,y,tail],[X,y,tail],[X,y,e],tile)
   slab([x,y-.427,d],[X,y-.427,e],[X,y-.427,tail],[x,y-.427,tail],platinum)
   edge(x,d,X,e,w=>{
      B(0,y+.201,0,w+.013,1.335,.157,platinum)
      B(0,y+.921,-.01,w+.044,.166,.206,wall)
      B(0,y+1.003,0,w+.005,.054,.149,alloy)
      B(0,y-.471,.042,w+.023,.141,.214,wall)
      B(0,y-.581,.083,w-.039,.059,.132,lamp)
      B(0,y+.031,-.14,w-.009,.047,.072,alloy)
   })
 }
 for(let s of signs){
    const side=[[a*s,lip(a*s,f)],[a*s,tail]]
    for(let i=0;i<=10;i++){
       const d=tail+(lip(a*s,f)-tail)*i/10
       side.push([(half(d)-.273)*s,d])
    }
    floorPlan(side,y,tile)
    floorPlan(side,y-.427,wall)
    const w=(half(lip(a*s,f))-a)
    B((a+w*.5-.146)*s,y+.191,lip(a*s,f),w-.241,1.443,.164,platinum)
    B((a+w*.5-.146)*s,y+.906,lip(a*s,f),w-.199,.193,.242,wall)
 }
 if(f===1){
   for(let x of [-9.146,-13.417,-17.831])B(x,y+.33,12.763,.613,.282,.128,0x503984)
 }
 for(let x=-26;x<=26;x+=2.5){
   const edge=lip(x,f)+1.568
   for(let d=edge;d<tail-.31;d+=3.214){
     R(x,y-.446,d,x,y-.412,d,.1,iron,8)
     R(x,y-.457,d,x,y-.445,d,.072,lamp,8)
   }
 }
 // Enclosed reception corridors at the foot of both galleries.
 if(f>1){
   const facing=25.433
   const gaps=[-16.346,-10.771,-5.384,0,5.384,10.771,16.346]
   let last=-26.95
   for(let u of [...gaps,28.074]){
      const span=u===0?1.907:1.083,r=u-span
      const w=r-last,h=ceiling-y,x=sum(last,r)
      B(x,y+h*.5,facing,w,h+.032,.279,timber)
      B(x,y+.19,facing-.148,w-.021,.373,.098,ebony)
      if(w>5){
        B(x,y+2.037,facing-.154,w*.591,1.308,.086,blueWool)
        text('General Assembly',x,y+2.18,facing-.211,w*.454,.428,pi)
        text(labels[f],x,y+1.798,facing-.213,w*.341,.258,pi)
      }
      if(u===28.074)continue
      B(u,ceiling-.833,facing,span*2-.001,1.68,.377,timber)
      B(u,y+3.222,facing-.202,span*2+.103,.533,.075,off)
      text('GALLERY',u,y+3.209,facing-.263,1.058,.219,pi)
      for(let s of signs)B(u+span*s,y+1.476,facing-.056,.11,2.999,.404,bronze)
      last=u+span
   }
 }else{
   for(let s of signs){
      B(9.228*s,y+2.419,26.855,11.945,5.096,5.269,wall)
      B(9.228*s,y+.151,24.217,11.956,.319,.148,alloy)
      B(9.228*s,y+2.137,24.181,6.391,.912,.096,blueWool)
      text('General Assembly Hall    ↑',9.228*s,y+2.146,24.102,5.478,.403,pi)
      B(19.14*s,y+2.442,27.908,1.609,5.146,2.819,wall)
   }
 }
 if(f===3){
    B(0,22.914,18.167,55.716,.481,18.663,platinum)
    B(0,22.15,28.624,41.118,1.074,2.517,blueWool)
    B(0,21.597,28.624,41.317,.141,2.673,iron)
 }
}
function meditation(D){
 const {G,B,R,O,text,slab,edge,image}=D
 const y=levels[0],left=quietLeft,right=quietRight,d=quietFront,rear=quietRear,x=quietX
 B(sum(left,right),y+4.016,d,right-left,2.847,.368,platinum)
 for(let [a,b]of [[left,x-1.324],[x+1.324,right]]){
   B(sum(a,b),y+1.437,d,b-a,2.927,.369,platinum)
   B(sum(a,b),y+.114,d-.166,b-a,.274,.143,alloy)
 }
 for(let s of signs){
   B(x+s*1.298,y+1.367,d-.097,.132,2.759,.466,alloy)
   B(x+s*1.227,y+1.396,d+.018,.062,2.758,.297,iron)
 }
 B(x,y+2.841,d,2.682,.247,.587,alloy)
 text('Meditation Room',x,y+3.35,d-.218,3.414,.339,pi,0x323b41)
 const glassX=-16.06
 B(glassX,2.916,d+.018,5.214,5.619,.291,[0x556968,3])
 B(glassX,2.768,d-.171,4.755,3.887,.217,ebony)
 image(glassX,2.77,d-.308,4.579,3.665,.502,.005,.997,.495,[0xffffff,14],pi)
 for(let s of signs)B(glassX+s*2.354,2.778,d-.284,.061,3.882,.164,bronze)
 // A tapering room with a concealed cove, iron-ore block and flush mural.
 G(x,y,d,0,()=>{
   const end=rear-d,paint=[0x403e34,6],side=[0xdbc8a4,3]
   B(0,.024,end*.501,6.588,.044,end,paint)
   B(0,3.681,end*.5,6.871,.239,end,[0xddc499,3])
   B(0,.063,1.923,6.319,.043,3.497,[0x716769,6])
   for(let s of signs){
     edge(s*3.211,.129,s*1.434,end,w=>{
        B(0,1.796,0,w+.079,3.632,.169,side)
        B(0,.122,.071*s,w,.177,.106,ebony)
        B(0,3.441,.122*s,w,.094,.199,lamp)
     })
     for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const u=s*(1.27+i*.652),z=1.552+j*.924
        B(u,.558,z,.577,.088,.369,oak)
        for(let t of signs)for(let h of signs)B(u+t*.254,.329,z+h*.152,.047,.486,.043,timber)
        for(let h of signs)B(u,.273,z+h*.151,.506,.036,.034,timber)
     }
   }
   const Z=31.707-d
   B(0,.082,Z,1.18,.093,2.247,ebony)
   B(0,.718,Z,.886,1.254,1.993,[0x302f2b,7])
   B(0,1.347,Z,.881,.017,1.987,[0xb5aca4,2])
   R(0,3.486,Z,0,3.543,Z,.058,lamp,12)
   B(0,1.829,end,2.999,3.839,.138,wall)
   const blue=0x495a70,brown=0x9d8461
   function shard(points,c,k){
       const a=points.map(([u,v])=>[u,v,end-.124-k*.015])
       slab(a[0],a[1],a[2],a[3]||a[2],c)
   }
   shard([[-1.36,.087],[-1.36,3.44],[-.44,2.96],[.221,.411]],0x9b998d,1)
   shard([[-.381,.039],[-1.197,.945],[.484,2.519],[.916,1.613]],blue,2)
   shard([[.592,.408],[.63,3.381],[1.307,2.85],[1.235,.987]],brown,2)
   shard([[-.356,2.331],[-1.227,.993],[-.167,.547]],0xeac129,3)
   shard([[.193,3.427],[.573,1.534],[-.653,1.507]],0xf2eae2,3)
   shard([[-.43,3.481],[-.321,2.951],[-.947,1.913]],blue,3)
   shard([[.848,3.191],[1.221,1.245],[.646,1.092]],0xd5d4c4,3)
   shard([[.362,.089],[-.096,.544],[1.285,1.033]],0xd1ac51,4)
   O(.062,2.198,end-.188,.197,.238,.036,0x3a373a)
   R(0,.066,end-.241,0,3.522,end-.243,.011,alloy,5)
 })
}
function hallFloor(D){
 const {B,R,G,slab,edge,text}=D
 const pavement=[entry-.01,31.727,65.163,hallEnd]
 for(let i=1;i<pavement.length;i++){
   const d=pavement[i-1],e=pavement[i],y=rake(d),Y=rake(e)
   slab([-20.273,y,d],[20.273,y,d],[20.273,Y,e],[-20.273,Y,e],green)
 }
 // Two side doors and the broad passage under the visitors' gallery.
 const low=levels[1],high=levels[2]-1.965
 for(let [x,X]of [[-19.911,-17.918],[-15.52,-2.114],[2.114,15.52],[17.918,19.911]]){
   const u=sum(x,X),w=X-x
   B(u,sum(low,high),entry,w,high-low,.673,burl)
   B(u,low+.119,entry,w-.008,.31,.763,ebony)
   if(w>4)for(let q of signs){
      B(u+3.6*q,low+1.761,entry+.352,1.582,2.137,.106,mahogany)
      B(u+3.6*q,low+1.751,entry+.419,1.274,1.909,.055,blueWool)
   }
 }
 for(let x of [-16.746,0,16.746]){
    const w=x?2.414:4.246
    B(x,low+3.173,entry,w,.714,.73,mahogany)
    B(x,low+3.004,entry-.402,w-.091,.372,.103,off)
    if(!x)text('General Assembly Hall',x,low+3.013,entry-.467,3.272,.262,pi)
    B(x,low+3.001,entry+.424,.836,.263,.112,0x1b6b50)
    text('Exit    →',x,low+2.994,entry+.497,.648,.15)
    for(let s of signs){
       B(x+s*(w*.5-.049),low+1.444,entry,.091,2.923,.834,bronze)
       B(x+s*(w*.5-.044),low+1.425,entry+.966,.086,2.824,1.03,mahogany)
       B(x+s*(w*.5-.142),low+1.324,entry+1.234,.061,.732,.046,bronze)
    }
 }
 for(let s of signs){
    const x=s*19.543
    B(x,13.779,35.203,.413,17.277,18.711,blueWool)
    B(x-s*.376,8.236,36.924,.497,5.108,13.738,ebony)
    B(x-s*.513,7.544,36.812,.276,3.126,12.703,shiny)
    for(let j=0;j<8;j++)B(x-s*.699,7.544,30.739+j*1.72,.081,3.102,.087,alloy)
    G(x-s*.452,0,39.413,-s*H,()=>{
      B(0,15.641,0,11.174,10.693,.219,off)
      imageSide(D,s)
    })
 }
}
function imageSide(D,s){
 const {image}=D
 image(0,15.641,.124,10.616,10.471,s<0?.502:.003,.502,s<0?.998:.498,.998,[0xffffff,13])
}
function timberCurve(D,s){
 const {B,R,G,edge,slab,incline}=D
 const path=t=>t<.443?[s*19.372,45.017+t*30.853]:
   [s*(6.119+13.253*cos(H*(t-.443)/.557)),58.684+20.471*sin(H*(t-.443)/.557)]
 const N=36
 for(let j=0;j<N;j++){
   const [x,d]=path(j/N),[X,Z]=path((j+1)/N)
   const z=sum(d,Z),h=max(20.002,roof(z)-.381),w=hypot(x-X,d-Z)
   const l=rake(z);const y=[l-.225,8.767,11.007,12.384,13.863,15.288,h]
   edge(x,d,X,Z,q=>{
      const u=-s
      B(0,sum(l,h),0,w+.062,h-l+.901,.253,blueWool)
      if(j<29){
        B(0,7.009,-u*.151,w+.023,2.071,.09,shiny)
        B(0,6.521,-u*.189,w+.019,.097,.136,iron)
        if(j%4===2){
           B(0,6.864,-u*.231,w*.758,.391,.077,[0x4a6979,9])
           B(0,6.951,-u*.289,w*.687,.033,.047,alloy)
        }
        B(0,6.051,-u*.389,w+.037,.267,.618,burl)
        B(0,7.872,-u*.319,w+.036,.201,.487,ebony)
        B(w*.474,7.038,-u*.217,.039,1.765,.099,iron)
        if(j%5===0)B(0,7.586,-u*.252,.693,.026,.049,lamp)
      }
      for(let a of [0,1]){
        const Y=a?14.039:11.235
        B(0,Y,-u*.424,w+.071,1.302,.274,off)
        B(0,Y,-u*.618,w+.046,1.257,.092,a?shiny:reflect)
        B(0,Y+.581,-u*.716,w+.078,.115,.098,iron)
        B(0,Y-.553,-u*.746,w+.061,.131,.123,iron)
        B(w*.467,Y,-u*.682,.067,1.257,.113,iron)
        if((j+a)%4===0){
           B(w*.191,Y-.327,-u*.681,w*.311,.231,.061,[0x27415b,9])
           B(w*.191,Y-.327,-u*.717,w*.272,.173,.026,[0x5b7883,9])
           B(w*.191,Y-.501,-u*.713,.055,.11,.046,alloy)
           B(-w*.193,Y-.128,-u*.677,.308,.186,.029,[0x485b6b,9])
           B(.12,Y+.159,-u*.694,.307,.019,.044,alloy)
        }
      }
      for(let [a,b]of [[8.19,10.645],[11.837,13.431],[14.664,h+.187]]){
        const y=sum(a,b)
        B(0,y,-u*.552,w+.087,b-a,.457,ebony)
        for(let t=0;t<4;t++){
          const X=w*((t+.5)/4-.5)
          B(X,y,-u*.891,w*.154,b-a+.003,.311,(j+t)%5===0?burl:oak)
          B(X+w*.074,y,-u*1.044,.021,b-a-.061,.035,timber)
        }
      }
      B(0,8.191,-u*.951,w+.099,.164,.481,ebony)
      B(0,8.106,-u*.973,w-.049,.048,.277,lamp)
   })
 }
 // Strongly raked splay where the original timber fin meets the curtain.
 const x=s*18.612
 incline(x,8.055,48.168,s*17.46,21.897,43.868,.759,.586,oak)
 incline(s*17.918,8.055,48.161,s*16.766,21.897,43.863,.168,.524,ebony)
 G(s*8.438,0,76.258,pi+s*.437,()=>{
    B(0,13.836,0,5.901,7.503,.401,off)
    B(0,13.839,.216,5.56,7.164,.031,[0x090c11,9])
    for(let q of signs){
       B(q*2.869,13.834,.196,.133,7.401,.173,iron)
       B(0,13.843+q*3.688,.198,5.83,.127,.149,iron)
    }
    B(2.619,10.324,.238,.048,.023,.018,red)
 })
}
function vault(D){
 const {B,R,G,slab,torus}=D
 const R1=11.92,cap=21.367,tower=24.949,shell=13.016
 // The outer roof has a real opening. Taper the spill of the ceiling
 // out to the walls, and ring the aperture with two ranks of lamps.
 let points=new Set([29.191,79.719])
 for(let i=0;i<=54;i++)points.add(axis-R1*cos(pi*i/54))
 for(let i=1;i<13;i++)points.add(29.191+i*3.84)
 const v=[...points].sort((a,b)=>a-b),f=d=>sqrt(max(0,sqr(R1)-sqr(d-axis)))
 const g=d=>min(cap,roof(d)-.834)
 for(let j=1;j<v.length;j++){
   const d=v[j-1],e=v[j]
   for(let s of signs){
      const a=s*20.993
      slab([a,g(d),d],[a,g(e),e],[s*f(e),g(e),e],[s*f(d),g(d),d],[0xb4ab98,3])
   }
 }
 torus(0,cap-.053,axis,R1,.086,whiteMetal(),H,0,84)
 torus(0,tower,axis,shell,.181,iron,H,0,78)
 const N=72
 for(let j=0;j<N;j++){
   const t=tau*j/N,u=tau*(j+1)/N
   const at=(a,r,h)=>[r*sin(a),h,axis+r*cos(a)]
   slab(at(t,R1,cap-.031),at(t,shell,tower),at(u,shell,tower),at(u,R1,cap-.031),[0xbfb097,3])
   const h=tower-.377,w=tau*shell/N
   G((shell-.091)*sin(t),0,axis+(shell-.091)*cos(t),t+pi,()=>{
      B(0,h,.117,w+.026,.311,.174,iron)
      B(0,h,.209,.272,.159,.092,lamp)
   })
   for(let l=0;l<4;l++){
     const p=l*H/4,q=(l+1)*H/4
     const z=a=>tower+4.089*sin(a)
     slab(at(t,shell*cos(p),z(p)),at(t,shell*cos(q),z(q)),at(u,shell*cos(q),z(q)),at(u,shell*cos(p),z(p)),off)
     if(j%(l+1)===0){
       const a=sum(p,q),r=shell*cos(a),Y=z(a)-.369
       const x=sin(t)*r,d=axis+r*cos(t)
       R(x,Y,d,x,Y+.252,d,.163,iron,7)
       R(x,Y-.041,d,x,Y+.004,d,.115,l%2?cold:lamp,8)
     }
   }
   if(j%4===0)R(...at(t,R1-.011,cap-.081),...at(t,shell-.018,tower-.14),.017,alloy,5)
 }
 for(let x=-18;x<=18;x+=3)for(let d=30;d<78;d+=3.21){
   if(hypot(x,d-axis)<12.729||abs(x)>hallHalf(d)-.332)continue
   const y=g(d)
   R(x,y-.073,d,x,y+.027,d,.112,iron,8)
   R(x,y-.085,d,x,y-.065,d,.087,lamp,8)
 }
}
function whiteMetal(){return [0xc5bdad,5]}
// All upholstery and desk fittings use real geometry but only one
// transform per chair or desk. Subdivided backs keep the curved heads
// visible against the carpet from the rostrum.
function furniture(D,name,records,build){
 const {k,T,a}=D
 const points=[],indices=[],uv=[],rgb=[],tone=new T.Color()
 function face(s,v,w,r,t){
    const p=points.length/3
    points.push(...v,...w,...r,...t);indices.push(p,p+1,p+2)
    if(v[0]!==t[0]||v[1]!==t[1]||v[2]!==t[2])indices.push(p+2,p+3,p)
    uv.push(0,0,1,0,1,1,0,1)
    tone.setHex(s[0]??s)
    for(let q=0;q<4;q++)rgb.push(tone.r+2*(s[1]??0),tone.g,tone.b)
 }
 function rect(x,y,d,w,h,l,s,head=s){
    const A=x-w/2,B=x+w/2,C=y-h/2,E=y+h/2,U=d-l/2,V=d+l/2
    face(head,[A,E,U],[A,E,V],[B,E,V],[B,E,U])
    face(s,[A,C,U],[B,C,U],[B,E,U],[A,E,U])
    face(s,[B,C,V],[A,C,V],[A,E,V],[B,E,V])
    face(s,[A,C,V],[A,C,U],[A,E,U],[A,E,V])
    face(s,[B,C,U],[B,C,V],[B,E,V],[B,E,U])
 }
 build(face,rect)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const M=new T.InstancedMesh(g,a.rooms[2].paint,records.length)
 g.addEventListener('dispose',()=>M.dispose())
 const pose=new T.Matrix4()
 for(let i=0;i<records.length;i++){
    const [x,y,z,r]=records[i]
    M.setMatrixAt(i,pose.makeRotationY(r).setPosition(x,y,z))
 }
 M.name='General Assembly · '+name
 M.castShadow=false;M.receiveShadow=false
 M.matrix.copy(k.frame());M.matrixAutoUpdate=false;M.computeBoundingSphere()
 k.parent.add(M)
}
function seating(D){
 for(let [kind,shell,base,head]of [['delegates',pale,saffron,[0xefcc99,6]],['back',blueLeather,[0x244a60,6],blueLeather],
          ['gallery',[0xb68164,6],mahogany,[0xd69771,6]],['office',pale,[0x884f33,6],pale]]){
   D.k.phases(function chairFabric(){furniture(D,kind,seats[kind],(face,B)=>{
       const w=kind==='gallery'?.221:.238
       const outline=[[-w,.314],[-w,.823],[-w*.859,.926],[-w*.541,.972],[0,.993],[w*.54,.972],[w*.858,.924],[w,.82],[w,.314]]
       const at=(i,s)=>{
          const [x,y]=outline[i];return [x,y,-.062-.135*y+.086*s+.034*sqr(x/w)]
       }
       for(let i=0;i<outline.length;i++){
         const j=(i+1)%outline.length
         face(i>0&&i<7?head:base,at(i,-1),at(i,1),at(j,1),at(j,-1))
       }
       for(let s of signs){
          for(let q=0;q<3;q++)face(s===1?shell:base,at(0,s),at(q*2+1,s),at(q*2+2,s),at(q*2+3,s))
          face(s===1?shell:base,at(0,s),at(7,s),at(8,s),at(0,s))
       }
       B(0,.442,.102,w*1.96,.124,.438,base,shell)
       if(kind==='gallery'){
          B(-.268,.312,.026,.057,.652,.267,ebony)
          B(-.268,.653,.061,.076,.054,.454,ebony,oak)
       }else{
          B(0,.217,.064,.096,.454,.097,iron)
          B(0,.042,.053,.424,.045,.076,off)
          B(0,.04,.048,.07,.054,.401,off)
          if(kind!=='back')for(let s of signs){
             B(s*.257,.549,.087,.027,.193,.041,iron)
             B(s*.257,.634,.052,.054,.042,.317,ebony,timber)
          }
       }
   })})
 }
 D.k.phases(function tableFittings(){furniture(D,'desks',seats.tables,(face,B)=>{
    const w=deskW-.035
    B(0,.748,0,w,.122,.65,timber,oak)
    B(0,.447,.265,w-.016,.587,.085,oak)
    B(0,.142,.26,w-.04,.106,.156,ebony)
    B(0,.113,.043,w-.106,.04,.062,iron)
    B(0,.679,.223,w-.138,.042,.021,mahogany)
    B(0,.803,-.032,w-.091,.022,.473,timber,[0x968956,6])
    B(0,.859,.289,w-.038,.14,.048,oak,bronze)
    for(let s of signs){
       B(s*.883,.378,.009,.063,.737,.548,mahogany)
       B(s*.876,.069,.024,.104,.074,.582,iron)
    }
    B(.22,.916,.239,1.069,.161,.063,0x503731)
    for(let j=-1;j<=1;j++){
       const x=j*.631
       B(x,.815,-.137,.263,.046,.171,iron)
       B(x-.032,.841,-.123,.137,.016,.088,0x5eabca)
       for(let [i,t]of [[0,led],[1,0xedd051],[2,red]])B(x+.064,.842,-.077-i*.044,.035,.018,.025,t)
       B(x+.171,.842,.069,.109,.053,.109,iron)
       for(let s of signs)B(x+.171+s*.054,.877,.103,.02,.052,.085,off)
       const u=x+.181
       face(iron,[u-.008,.849,.053],[u+.008,.85,.05],[u-.063,1.101,-.104],[u-.079,1.101,-.104])
       face(iron,[u,.852,.043],[u,.852,.061],[u-.071,1.098,-.094],[u-.071,1.098,-.114])
       B(u-.069,1.092,-.107,.033,.044,.062,off)
       if(!j)B(u-.069,1.092,-.111,.037,.046,.013,[0x9f3725,10])
    }
 })})
}
function plates(D,a,b){
 const {G,text,B}=D
 for(let i=a;i<min(b,seats.tables.length);i++){
   const [x,y,d,r]=seats.tables[i]
   G(x,y,d,r,()=>{
      text(i===193?'OBSERVER':i,.22,.911,.282,.962,.111,0,0xffdfa5)
      text(i===193?'OBSERVER':i,.22,.915,.196,.962,.106,pi,0xffe9b5)
   })
 }
}
function rostrum(D){
 const {B,R,O,G,text,torus,edge,slab,floorPlan,image}=D
 // Gold backing and the city relief. Individual bronze rings bifurcate
 // around the outer field and catch the rostrum's upward wash lights.
 G(0,0,78.731,pi,()=>{
   B(0,12.52,0,12.683,15.874,.534,brassLeaf)
   B(0,20.267,.281,12.393,.087,.094,lamp)
   for(let s of signs){
      B(6.295*s,12.421,.279,.198,15.624,.192,bronze)
      for(let j=0;j<4;j++)B((5.72-1.437*j)*s,5.741,.416,.867,.092,.131,lamp)
      B(5.864*s,10.282,.292,.023,9.813,.036,bronze)
   }
   const H=13.496
   R(0,H,.256,0,H,.742,2.944,[0x63402d,5],70)
   R(0,H,.704,0,H,.764,2.627,bronze,70)
   torus(0,H,.675,2.947,.13,golden,0,0,84)
   torus(0,H,.77,2.694,.117,[0x704534,5],0,0,84)
   // The round medallion is a disc with its own polar UVs.
   const {T,add,mat}=D
   const g=new T.CircleGeometry(2.631,80),uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,.003+.494*uv.getX(i),.503+.494*uv.getY(i))
   add(g,emblem,mat.makeTranslation(0,H,.783))
   for(let i=0;i<32;i++){
     const t=tau*i/32
     O(2.813*cos(t),H+2.813*sin(t),.78,.043,.043,.047,golden)
   }
 })
 const arc=[]
 for(let j=0;j<=36;j++){
   const x=stageHalf*(2*j/36-1),d=front(x)
   arc.push([x,d])
   if(!j)continue
   const [X,Z]=arc[j-1]
   edge(X,Z,x,d,w=>{
      B(0,sum(deck,base),0,w+.009,deck-base,.137,bottle)
      B(0,deck-.052,-.047,w+.007,.093,.073,green)
      B(0,base+.072,-.042,w+.024,.134,.111,off)
   })
   R(X,deck+.632,Z,x,deck+.632,d,.023,iron,6)
   if(j%3===0)R(x,deck-.013,d,x,deck+.629,d,.023,iron,7)
 }
 arc.push([stageHalf,77.667],[-stageHalf,77.667])
 floorPlan(arc,deck,green)
 for(let s of signs){
   for(let j=0;j<4;j++){
     const x=s*(stageStep-(j+.5)*(stageStep-stageHalf)*.25),d=69.912
     const y=base+(j+1)*(deck-base)*.25
     B(x,sum(y,base)-.017,d+2.711,(stageStep-stageHalf)*.25,y-base+.032,5.416,green)
     B(x+s*.131,y-.012,d+2.708,.057,.031,5.397,bronze)
     B(x,y-.098,d,.329,.132,.067,bottle)
   }
   const d=front(stageHalf)
   R(stageHalf*s,deck+.632,d,stageHalf*s,deck+.632,69.921,.029,iron,7)
   R(stageHalf*s,deck+.632,69.921,stageHalf*s,deck,69.921,.03,iron,7)
   R(stageHalf*s,deck+.632,69.921,stageStep*s,base+.656,69.921,.029,iron,7)
   R(stageStep*s,base+.656,69.921,stageStep*s,base,69.921,.028,iron,7)
   B(stageHalf*s,sum(base,deck),sum(d,69.912),.067,deck-base,69.912-d,bottle)
   for(let i=0;i<5;i++){
      const x=s*(5.058-(i+.5)*1.436/5),y=deck+(i+1)*(table-deck)/5
      B(x,sum(y,deck)-.008,73.941,.287,y-deck+.018,6.992,green)
      B(x+s*.128,y-.023,73.944,.061,.031,6.953,bronze)
   }
   R(s*3.611,table+.784,70.512,s*5.218,deck+.774,70.512,.034,iron,8)
   R(s*3.607,table+.784,70.512,s*3.607,table,70.512,.032,iron,8)
   R(s*5.218,deck+.774,70.512,s*5.218,deck,70.512,.032,iron,8)
   B(10.993*s,base+.414,71.729,.795,.802,3.711,mahogany)
   B(10.993*s,base+.847,71.729,.85,.086,3.751,oak)
   for(let i=0;i<4;i++)B(11.037*s,base+.939,70.469+i*.891,.223,.217,.268,iron)
 }
 B(0,sum(table,deck)-.013,73.973,7.252,table-deck+.027,7.08,bottle)
 B(0,table-.097,73.938,7.266,.203,7.039,green)
 B(0,table-.311,70.417,7.108,.343,.066,bottle)
 G(0,table,73.053,pi,()=>{
   B(0,.429,0,5.729,1.157,.967,water)
   B(0,1.022,0,5.856,.052,1.103,[0x314f42,7])
   B(0,.087,.449,5.717,.173,.133,iron)
   for(let j=-1;j<=1;j++){
     const x=j*1.723
     B(x,.62,.498,1.693,.156,.044,water)
     B(x,1.087,.207,1.429,.168,.053,0x28211b)
     text(['Secretary-General','President','Under-Secretary-General'][j+1],x,1.092,.244,1.317,.109,0,0xffe1a4)
     B(x,1.049,-.194,1.026,.03,.427,[0x393a34,6])
     B(x-.166,1.073,-.182,.362,.016,.237,wall,0,0,.036)
     B(x+.372,1.071,-.285,.203,.053,.151,iron)
     B(x+.372,1.1,-.281,.116,.018,.069,[0x658cac,10])
     R(x+.489,1.068,.012,x+.36,1.301,-.261,.014,iron,5)
     R(x+.361,1.298,-.259,x+.342,1.328,-.326,.029,off,7)
     R(x-.52,1.072,-.112,x-.52,1.223,-.112,.048,alloy,10)
   }
 })
 G(0,deck,67.553,pi,()=>{
    B(0,.129,0,1.891,.257,.912,off)
    B(0,.541,0,1.753,.942,.863,[0x172323,7])
    B(0,.943,.054,1.884,.129,.944,water)
    B(0,1.036,.06,1.981,.058,.978,bottle)
    B(0,1.088,0,.888,.035,.617,[0x96ad77,6])
    B(0,1.107,.062,.519,.017,.368,platinum,-.043)
    R(0,.653,.423,0,.653,.468,.194,bronze,24)
    image(0,.653,.479,.328,.328,.004,.003,.496,.497,emblem)
    for(let s of signs){
       B(s*.621,.94,.211,.451,.281,.586,water)
       B(s*.623,1.107,.144,.383,.061,.373,off)
       B(s*.623,1.139,.147,.253,.019,.23,[0x6188b2,9])
       R(s*.672,1.102,.298,s*.506,1.293,.163,.019,iron,7)
       R(s*.507,1.297,.163,s*.269,1.362,-.095,.013,iron,6)
       R(s*.27,1.362,-.094,s*.201,1.377,-.162,.036,off,8)
       R(s*.231,1.369,-.135,s*.222,1.374,-.142,.038,red,7)
    }
 })
 B(17.373,rake(44.56)+.771,44.56,.688,.119,2.674,oak)
 B(17.307,rake(44.56)+.387,44.56,.227,.763,2.603,timber)
}
function gallery(D,f){
 const {B,R,edge,slab,G,text}=D
 const y=levels[f],n=galleryRows(f),end=edgeD(f),last=galleryY(end,f)
 const rear=gStart-.613
 const soffit=last-.316,limit=f===2?17.953:18.072,depth=end-26.409
 const rearY=y-.819,w=2*limit+.244
 B(0,sum(y,rearY),sum(rear,26.412),limit*2,y-rearY,rear-26.412,timber)
 B(0,y-.132,sum(rear,26.412),limit*2+.033,.264,rear-26.412,green)
 // Two shallow treads per seating bank allow a seated visitor to see
 // over the chair ahead. The underside tapers away above the doors.
 const step=halfStep(f)
 for(let i=0;i<n*2;i++){
    const start=rear+gRow*i*.5,h=y-step*(i+1)
    const e=i===n*2-1?end-start:gRow*.5,z=start+e*.5
    const cap=h-.298-step*.19
    B(0,sum(h,cap),z,w,h-cap,e,blueWool)
    B(0,h-.043,z,w+.021,.086,e-.005,green)
    B(0,h+step*.499,start-.019,w+.043,step+.005,.036,timber)
    for(let q=-3;q<=3;q++){
       const x=q*5.387
       B(x,h+.023,start+.047,.884,.027,.057,bronze)
       if(i%2===1)B(x+.34,h+.087,start+.046,.052,.029,.023,lamp)
    }
 }
 const high=y-.511,low=soffit-.044
 D.incline(0,high,rear-.426,0,low,end-.221,w+.077,.211,[0x6f6458,3])
 B(0,y-.718,sum(26.408,rear),w+.076,.604,rear-26.408,ebony)
 B(0,last-.184,end,limit*2+.531,.927,.206,ebony)
 B(0,last+.209,end-.032,limit*2+.602,.231,.301,timber)
 B(0,last+.348,end+.048,limit*2+.487,.053,.192,bronze)
 B(0,last-.606,end-.045,limit*2+.221,.122,.214,bronze)
 for(let i=-12;i<=12;i++){
    const x=1.456*i
    B(x,last+.531,end-.118,.027,.492,.027,iron)
    B(x,last-.195,end+.105,.029,.77,.053,mahogany)
    R(x,soffit-.295,end-.413,x,soffit-.227,end-.413,.062,lamp,8)
 }
 B(0,last+.773,end-.121,limit*2+.113,.055,.065,mahogany)
 for(let s of signs){
    B(s*17.97,last+.487,sum(end,27.2),.316,5.219,end-27.152,blueWool)
    D.incline(s*17.747,y+.773,rear,s*17.747,last+.773,end,.061,.087,bronze)
    for(let i=0;i<4;i++){
       const x=(2.532+4.593*i)*s,d=32.823
       const h=high+(low-high)*(d-rear+.426)/(end-rear+.205)
       R(x,h-.23,d,x,h-.112,d,.066,lamp,8)
    }
 }
}
function gallerySides(D){
 const {B,R}=D
 for(let s of signs){
   B(s*21.391,13.627,33.549,5.957,13.939,14.787,wall)
   B(s*18.41,14.337,33.773,.521,14.117,14.927,blueWool)
   B(s*23.182,13.68,26.611,8.487,14.831,.203,wall)
 }
}
function ramps(C){
 const {far,near,edge,box:B,rod:R,m,group:G,doors,label}=C
 if(far)return
 const x=-70.401-XO,d=-88.21-ZO
 B(x,4.231,d,25.126,.511,15.442,m.cream)
 B(x,3.962,d,25.118,.096,15.078,slate)
 for(let [x,d,y]of stanchions){
    if(!near&&y<3.71)continue
    R(x,-.651,d,x,y===3.71?4.043:y-.071,d,y===3.71?.143:.171,gray,8)
    if(near){
      R(x,.097,d,x,.342,d,.227,slate,8)
      if(y>1.003)R(x,y-.579,d,x,y-.386,d,.221,trim,8)
    }
 }
 for(let s of signs)for(let j=0;j<2;j++){
    const n=near?25:10
    const [lo,hi]=rampEnds(s)
    for(let i=0;i<n;i++){
       const [x,y,d]=rampPoint(s,j,i/n),[X,Y,Z]=rampPoint(s,j,(i+1)/n)
       const span=hypot(X-x,Z-d),len=hypot(span,Y-y)
       const angle=atan2(X-x,Z-d),tilt=-atan2(Y-y,span)
       const A=sum(x,X),H=sum(y,Y),z=sum(d,Z)
       B(A,H-.186,z,3.311,.379,len+.042,cream,angle,tilt)
       if(near)B(A,H-.011,z,3.026,.063,len+.006,m.pavers,angle,tilt)
       for(let t of signs){
          B(A+t*1.561,H+.344,z,.168,.838,len+.041,m.limestone,angle,tilt)
          R(x+t*1.561,y+.969,d,X+t*1.561,Y+.969,Z,.048,silver,7)
          if(near){
             R(x+t*1.561,y+.754,d,x+t*1.561,y+.982,d,.031,slate,6)
             R(x+t*1.424,y+.781,d,X+t*1.424,Y+.781,Z,.029,brass,6)
          }
       }
    }
    const D=j?hi:lo,dir=j?1:-1,y=j?rampTop:landingHeight
    const L=rampDepth,x=s*(half(D)+3.38),z=D+dir*L*.5
    B(x,y-.179,z,6.886,.371,L+.04,trim)
    for(let b of [0,1]){
       const u=x+s*(b?3.238:-3.219)
       if(j===0||b){
          B(u,y+.361,z,.197,.815,L+.214,m.cream)
          R(u,y+.969,D,u,y+.969,D+dir*L,.047,silver,7)
       }
    }
    const v=D+dir*L
    B(x,y+.364,v,6.599,.827,.214,m.cream)
    R(x-3.286,y+.969,v,x+3.286,y+.969,v,.047,silver,7)
    if(j){
       B(x-1.598*s,y+.366,D,3.172,.828,.193,m.cream)
       R(x-3.214*s,y+.969,D,x,y+.969,D,.047,silver,7)
       G(half(z)*s,0,z,s*(H-(.002122*(z-95.05))),()=>{
          B(0,y+1.624,.013,3.71,3.421,.292,trim)
          doors(0,y+.027,.135,2.843,3.073,brass)
          if(near){
             B(0,y+3.392,.699,4.237,.148,1.417,silver)
             label(0,y+2.568,.342,1.629,.173,'EXIT ONLY','#f7eed7','#344149')
          }
       })
    }
 }
}
function build(C){
 const {k,T,near,far}=C
 const a=k.shared.unRooms||={}
 k.group(XO,0,ZO,0,()=>{
   k.phases(function roof(){shell(C)},function facade(){entrance(C)},function walks(){ramps(C)})
   if(!near)return
   k.phases(function signs(){inscriptions(k,a)},function graphics(){artworks(k,a)})
   let lobby,house,both
   k.phases(function roomTools(){
      materials(k,a)
      lobby=drawing(k,a,1);house=drawing(k,a,2);both=drawing(k,a,3)
   })
   k.phases(function blocks(){lobbySkin(lobby)},function frame(){posts(lobby)},
      function mainStair(){ceremony(lobby)},function exhibits(){foyer(lobby)},
      function quiet(){meditation(lobby)})
   for(let f=0;f<4;f++){
     k.phases(function banks(){core(both,f)})
     if(f)k.phases(function overlook(){balcony(both,f)})
   }
   k.phases(function chamber(){hallFloor(house)},function apse(){rostrum(house)},
      function eastBooths(){timberCurve(house,1)},function westBooths(){timberCurve(house,-1)},
      function ceiling(){vault(house)},function booths(){gallerySides(house)},
      function lower(){gallery(house,2)},function upper(){gallery(house,3)},
      function seatingPlan(){seating(house)})
   for(let p=0;p<seats.tables.length;p+=38)k.phases(function desks(){plates(house,p,p+38)})
 })
}
return {access,build}
})()
function assembly(k,lod){
 const C=kit(k,lod),{T,m,near,far,group,box,rod,face,edge,panel,floor,glazing,doors,label}=C
 group(-34.308,0,-68.122,0,()=>{
   const w=48.558
   glazing(0,-1.303,-.183,w-.157,17.471,30,5)
   for(let s of signs)box(s*(w*.5-.309),7.297,.133,.937,17.895,1.465,m.marble)
   box(0,15.939,.018,w,.768,1.01,m.marble)
   if(!far){
     for(let j=-2;j<=2;j++)doors(j*3.18,0,.131,2.741,3.146)
     box(0,3.89,3.55,27.694,.251,7.396,cream)
     box(0,3.741,3.55,27.139,.138,7.184,slate)
     for(let s of signs)rod(s*11.543,0,6.617,s*11.543,3.782,6.617,.124,slate)
   }
 })
 Shore.conference(C)
 GA.build(C)
}
function pole(i){
 if(i===195)return [-87.038,-173.423]
 const upper=i<79,z=upper?-298.53+i*1.491:-156.471+(i-79)*1.1858
 return [upper?-90.511:promenade(z)-1.749,z]
}
// The measured north forecourt has a row of eight tree islands. Keep
// the central approach open between those pockets and the bronze doors.
const islands=Array.from({length:8},(_,i)=>[-57.694+7.811*i,-213.94])
const outdoorBenches=Array.from({length:7},(_,i)=>[-53.789+7.811*i,-210.235])
const gardenRows=[]
for(let j=0;j<9;j++){
   const z=-232.8-j*11.385
   gardenRows.push([-68.032+1.326*sin(j*1.845),z,10.813+2.61*cos(j*.802),4.45+.517*sin(j*1.289),.346,1])
   if(j<8)gardenRows.push([-82.516+1.668*cos(j*1.547),z-5.747,11.338+2.496*cos(j*1.632),4.411+.482*sin(j*1.135),.386,5])
}
for(let j=0;j<16;j++){
   const z=-138.47-j*11.248
   if([181.716,218.449,251.912,291.871].some(d=>abs(z+d)<4.31))continue
   gardenRows.push([24.613+1.055*sin(j*1.913),z,9.651+1.642*cos(j*.682),4.084+.33*sin(j*.933),.315,1])
}
const northWall=[[-76.883,-58.815],[-54.327,-37.682],[-31.263,-4.883],[.71,11.483]]
const gardenSeats=[-302.953,-270.162,-226.785,-191.491,-162.453]
const turfPosts=[-319.483,-278.473,-243.491,-207.11,-159.652]
function grove(C,rows,name){
 const {k,near,rod}=C
 const rng=k.rng(2001)
 const lines=rows.map(([x,z,h,r,d,type,y])=>[x,y??Field.ground(x,z),z,h,r,d,type,rng()*tau])
 if(k.world?.motion?.t?.planted)k.world.motion.t.planted(lines,{name,far:!near})
 else for(let [x,y,z,h,r,d]of lines){
    rod(x,y,z,x+.036,y+h*.681,z-.024,d*.5,0x58483a,6)
    k.sphere(x,y+h*.681,z,r*.962,h*.331,r*.89,0x52683c)
 }
}
function planted(C){
 const {k,near,m,box:B,group:G,rod:R}=C
 const g=Field.ground
 const plants=near&&window.CityBotanical?window.CityBotanical(k,{name:'UN gardens',seed:1948}):null
 const rng=k.rng(1989)
 for(let [x,z]of islands){
    const y=g(x,z)
    G(x,y,z,0,()=>{
       B(0,.128,0,4.111,.459,2.734,m.cream)
       B(0,.364,0,4.173,.097,2.795,m.marble)
       B(0,.413,0,3.909,.046,2.522,0x3b3627)
       if(!plants)B(0,.526,0,3.638,.213,2.447,0x455d37)
       else for(let j=0;j<4;j++)for(let s of signs){
          const x=j*.928-1.392
          plants.add('laurel',x,.419,s*.578,1.019,.337+.086*rng(),0xe5dfcf,{aspect:1.112})
          if(s>0)plants.add('perennial',x+.087,.469,.901,.596,.391+.085*rng(),j%2===0?0xffffff:0xcccadf)
       }
       if(near){
          for(let t of signs){
             B(0,.258,t*1.387,3.872,.044,.038,gray)
             B(t*2.046,.211,0,.047,.187,2.631,slate)
          }
       }
    })
 }
 grove(C,islands.map(([x,z],j)=>[x,z,6.335+.356*sin(j),2.126+.193*cos(j),.178,1,g(x,z)+.375]),'UN forecourt lindens')
 grove(C,gardenRows,'UN north grove')
 for(let [a,b]of northWall){
    const z=-218.363
    const n=Math.ceil((b-a)/2.873)
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*(b-a)/n,y=g(x,z),w=(b-a)/n
      B(x,y+.214,z,w,.668,.739,0x746e63)
      B(x,y+.566,z,w-.011,.139,.818,m.marble)
      if(plants)plants.add('laurel',x,y+.053,z-.782,w+.049,.688+.331*rng(),0xffebd1,{aspect:.441,yaw:0})
    }
 }
 for(let [x,z]of outdoorBenches)parkBench(C,x,z,0)
 for(let z of gardenSeats)parkBench(C,19.21,z,-pi/2)
 for(let z of turfPosts){
    const x=32.775,y=g(x,z)
    R(x,y-.059,z,x,y+4.976,z,.055,slate,8)
    B(x,y+.184,z,.271,.412,.27,gray)
    B(x+.356,y+4.97,z,1.018,.116,.283,silver)
    B(x+.481,y+4.889,z,.706,.055,.213,cream)
 }
 // Formal beds between the north lawn and the East River walk.
 for(let [a,b]of [[-318.011,-295.77],[-287.44,-256.391],[-247.433,-223.143],[-213.92,-186.389]]){
    const n=round((b-a)/2.517)
    for(let j=0;j<=n;j++){
       const z=a+(b-a)*j/n,x=39.648+.131*sin(5*j)
       const y=g(x,z)
       if(plants){
          plants.add('laurel',x,y-.036,z,1.514,.573+.273*rng(),0xe5efe2,{aspect:1.88,yaw:0})
          plants.add(j%3?'perennial':'hydrangea',x-1.006,y-.014,z+.36,1.267,.461+.214*rng(),j%3===0?0xedeec8:0xd0bbd4,{aspect:1.58,yaw:0})
       }else B(x,y+.253,z,1.417,.661,2.694,0x496133)
    }
    for(let s of signs){
       const x=48.316+s*2.648,z=(a+b)*.5
       if(plants)for(let t of [-1,0,1]){
          const u=x+1.261*t,v=z+.714*t
          plants.add(t===0?'hydrangea':'laurel',u,g(u,v)-.021,v,1.813,.541+rng()*.583,0xd5d0e2)
       }
    }
 }
 // The paired clipped borders sit in the Assembly's marble planters.
 // Keep the foliage in the existing campus planting batches.
 if(plants)for(let s of signs){
   const x=-34.334+s*18.844,z=-184.22-1.924
   for(let j=0;j<7;j++){
     const a=x+(j-3)*.755
     plants.add('laurel',a,.917,z+.462,1.123,.828+.158*rng(),0x649254,{aspect:.793})
     plants.add('laurel',a,.92,z-.226,1.096,.791+.098*rng(),0x486e31,{aspect:.883})
     for(let i of signs)plants.add('perennial',a+i*.176,.912,z-.719,.558,.433+.126*rng(),j%3?0xe4e4d8:0xadaad6)
   }
 }
 plants?.flush()
}
function parkBench(C,x,z,yaw){
 const {near,group,box:B,rod:R}=C
 group(x,Field.ground(x,z),z,yaw,()=>{
   for(let s of signs){
      const u=s*.927
      B(u,.222,0,.097,.519,.493,coal)
      if(near){
         B(u,.559,-.234,.069,.766,.073,coal,0,-.132)
         R(u,.451,.15,u,.692,.15,.027,coal,6)
         B(u,.686,-.019,.076,.039,.437,slate)
      }
   }
   if(near){
      for(let i=0;i<5;i++)B(0,.472,-.202+i*.096,2.391,.06,.081,i%2?0x8d5538:0x754837)
      for(let i=0;i<4;i++)B(0,.587+i*.098,-.226-.021*i,2.397,.074,.059,i%2?0x774e3b:0x946347,0,-.128)
   }else{
      B(0,.47,0,2.39,.105,.483,0x835339)
      B(0,.743,-.234,2.39,.374,.082,0x704431)
   }
 })
}
function fences(C){
 const {k,near,m,box:B,rod:R}=C
 for(let [a,b] of [[-311.071,-244.802],[-238.622,-178.087],[-156.08,-18.196],[2.61,40.42]])k.phases(function fenceRun(){
    const x=b< -161?-94.27:-106.69
    const n=Math.ceil((b-a)/(near?2.938:5.084)),length=(b-a)/n
    for(let j=0;j<n;j++){
       const z=a+length*j,Z=z+length
       const low=Field.ground(x,z),high=Field.ground(x,Z),y=(low+high)*.5
       const v=(z+Z)*.5,angle=-atan2(high-low,length),span=hypot(high-low,length)
       B(x,y+.201,v,.593,.534,span+.013,m.limestone,0,angle)
       for(let h of [.588,2.642,2.994])B(x,y+h,v,.136,.084,span+.021,coal,0,angle)
       for(let i=0,count=near?15:4;i<count;i++){
          const t=i/count
          B(x,(1-t)*low+t*high+1.691,z+t*length,i?.041:.154,i?2.63:3.126,i?.043:.15,coal)
       }
    }
 })
 if(!near)return
 k.phases(function avenueLights(){
 for(let z=-300.517;z<-8;z+=19.2){
    if(z> -177&&z< -155)continue
    const x=z< -164?-93.726:-105.478,y=Field.ground(x,z)
    R(x,y-.069,z,x,y+6.116,z,.078,slate,6)
    B(x-.597,y+6.114,z,1.279,.154,.293,slate)
    B(x-1.158,y+6.021,z,.601,.089,.417,cream)
    R(x,y,z,x,y+.687,z,.141,gray,7)
 }
 })
}
function parkBlock(x,z){
 if(x< -92.015)return false
 if(z< -136&&x> -84&&x<25.315){
    if(z> -215.54&&z< -212.333){
       for(let [u]of islands)if(abs(x-u)<2.299)return true
    }
    if(abs(z+210.235)<.522)for(let [a]of outdoorBenches)if(abs(x-a)<1.392)return true
    if(abs(z+218.363)<.571)for(let [a,b]of northWall)if(x>a-.147&&x<b+.147)return true
    if(abs(x-19.21)<.513)for(let v of gardenSeats)if(abs(z-v)<1.362)return true
    for(let [u,v,,,d]of gardenRows)if(abs(x-u)<d*.5+.239&&abs(z-v)<d*.5+.239)return true
 }
 if(abs(x-32.775)<.237)for(let v of turfPosts)if(abs(z-v)<.236)return true
 return false
}
// Diamond beds between the east paths, the Garden gate and the
// Hammarskjöld stair at the east side of the visitors' plaza.
const Roses=(()=>{
 const {min,max,floor}=Math
 const step=2.438,center=49.068,start=-176.352
 const swatches=[0xcf343e,0xffd679,0xe1717f,0xffeee0,0xc7384a,0xf4ba66,0xf3a7a6,0xf3784c]
 const members=Array.from({length:16},(_,i)=>i%2?[0]:[-1,1])
 const strips=[[41.922,-164.692,1.719,30.479],[56.134,-164.692,1.705,30.479],
     [41.053,-142.624,3.63,7.281],[56.781,-142.624,3.38,7.281]]
 const rise=.111,X=11.771,L=13.4112,Z=-215.752,n=6
 const top=.231,ax=10.269,az=-212.727
 const deck=i=>top-rise*i
 const on=(x,z)=>x>=X&&x<=X+L&&abs(z-Z)<=2.533?deck(min(n-1,floor(n*(x-X)/L))):undefined
 function block(x,z){
    if(x<8.771||x>62.114||z< -219.316||z> -133.114)return false
    if(abs(x-ax)<1.227&&abs(z-az)<1.199)return true
    const w=abs(z-Z)
    if(x>X-.203&&x<X+L+.203&&w>1.708&&w<2.733)return true
    if(z< -181.12||x<38.3)return false
    for(let [a,b,u,v]of strips)if(abs(x-a)<u*.5+.138&&abs(z-b)<v*.5+.148)return true
    const i=round((z-start)/step)
    for(let j=max(0,i-1);j<=min(i+1,15);j++){
       const d=abs(z-(start+j*step))
       for(let k of members[j])if(d+abs(x-center-k*step)<1.993)return true
       if(j%2&&abs(x-center)<4.971&&d+abs(abs(x-center)-2*step)<1.914)return true
    }
    if((x>59.181&&x<60.575||x>38.112&&x<39.411)&&z< -136.136&&z> -180.213&&abs(z+148.184)>1.55)return true
    return false
 }
 function garden(C){
   const {near,k,m,box:B,rod:R,group:G,edge,floor:patch}=C
   const rnd=k.rng(19580521),soil=0x403027
   const bed=near&&window.CityBotanical?window.CityBotanical(k,{name:'UN roses',seed:1965}):null
   const bedY=.176
   for(let [j,offsets]of members.entries()){
      const z=start+j*step
      for(let offset of offsets){
         const x=center+step*offset
         const c=swatches[(j*5+offset+1)%8]
         G(x,bedY,z,pi*.25,()=>{
            B(0,-.007,0,2.463,.051,2.463,soil)
            if(near)for(let s of signs){
              B(s*1.231,0,0,.059,.088,2.521,0x807869)
              B(0,.003,s*1.231,2.413,.093,.057,0x807967)
            }
            if(bed)for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++){
               bed.add('rose',i*.776+.069*rnd(),.019,l*.787+.075*rnd(),.886+.079*rnd(),.559+.297*rnd(),c)
            }
            else B(0,.197,0,2.301,.452,2.32,0x526639)
         })
      }
      if(j%2===0)continue
      for(let s of signs){
         const x=center+step*2*s
         const triangle=[[x,z-1.673],[x-s*1.673,z],[x,z+1.673]]
         patch(triangle,bedY+.019,soil)
         for(let i=0;i<3;i++)edge(triangle[i],triangle[(i+1)%3],w=>{
            B(0,bedY,0,w+.007,.094,.063,0x867966)
         })
         if(bed){
            for(let i=-1;i<=1;i++)bed.add('laurel',x-.374*s,bedY+.019,z+.693*i,.796,.52+.078*rnd())
            bed.add('laurel',x-1.032*s,bedY+.017,z,.709,.513)
         }
      }
   }
   for(let [x,z,w,d]of strips){
      B(x,bedY-.006,z,w,.058,d,soil)
      for(let s of signs){
         B(x+w*.5*s,bedY,z,.071,.11,d,trim)
         B(x,bedY,z+d*.5*s,w,.102,.056,trim)
      }
      if(!bed){
         B(x,bedY+.239,z,w-.062,.423,d-.074,0x506039)
         continue
      }
      const a=round(w/.871),b=round(d/1.039)
      for(let i=0;i<a;i++)for(let j=0;j<b;j++){
         const u=x-w*.5+w*(i+.5)/a,v=z-d*.5+d*(j+.5)/b
         bed.add('rose',u,bedY+.014,v,.934,.641+.281*rnd(),swatches[floor(j/4+1+i*3)%8])
      }
   }
   for(let x of [59.824,38.773])for(let [a,b]of [[-180.213,-149.73],[-146.651,-136.138]]){
      const count=round((b-a)/2.49),d=(b-a)/count
      for(let j=0;j<count;j++){
         const z=a+d*(j+.5)
         if(bed)bed.add('laurel',x,.126,z,1.283,1.032+.07*rnd(),0xbecc96,{yaw:0,aspect:d/1.101})
         B(x,.473,z,bed?.932:1.129,bed?.693:.811,d,0x405b30)
      }
   }
   if(near)for(let j=0;j<8;j++){
      const s=j%2?1:-1,x=center+s*5.622,z=start+floor(j/2)*step*4
      R(x,.101,z,x,.566,z,.013,slate,5)
      B(x,.558,z,.249,.141,.017,0x283231,-s*pi*.221,-.201)
   }
   bed?.flush()
 }
 function memorial(C){
    const {near,m,k,box:B,rod:R,group:G,label,T}=C
    const h=L/n
    for(let i=0;i<n;i++){
       const y=deck(i),x=X+(i+.5)*h
       B(x,y-.134,Z,h-.006,.268,4.489,m.marble)
       B(x+h*.5-.067,y-.002,Z,.103,.033,4.051,trim)
       for(let s of signs){
          B(x,y+.329,Z+s*2.184,h,.991,.424,m.limestone)
          B(x,y+.849,Z+s*2.184,h-.017,.128,.534,m.marble)
       }
    }
    for(let s of signs){
       const z=Z+s*1.873
       R(X,top+.973,z,X+L,top+.973-n*rise,z,.041,0x8a7f6c,7)
       for(let i=0;i<=n;i++)R(X+i*h,deck(i)+.628,z,X+i*h,deck(i)+.974,z,.023,0x8a7f6c,6)
    }
    const y=Field.ground(ax,az),pole=27.432
    B(ax,y+.367,az,2.137,.917,2.071,gray)
    B(ax,y+.829,az,2.241,.159,2.196,m.marble)
    R(ax,y+.873,az,ax,y+1.129,az,.509,silver,16)
    for(let j=0;j<4;j++)R(ax,y+1.104+(pole-1.104)*j*.25,az,ax,y+1.104+(pole-1.104)*(j+1)*.25,az,.152-.023*j,silver,10)
    R(ax,y+pole,az,ax,y+pole+.181,az,.116,gold,10)
    if(near){
       label(ax,y+.517,az+1.052,1.748,.131,'DAG HAMMARSKJÖLD   •   1965','#dac498','#494332')
       for(let s of signs)R(ax+.053*s,y+2.03,az+.18,ax+.053*s,y+pole-.347,az+.11,.012,cream,5)
    }
    const banner=new T.PlaneGeometry(1,1,near?14:5,near?6:2)
    const p=banner.attributes.position,uv=banner.attributes.uv
    for(let i=0;i<uv.count;i++){
       const u=uv.getX(i),v=uv.getY(i)
       p.setXYZ(i,.13+u*4.338,pole-.411-(1-v)*3.082-.61*u*u,u*(.323*sin(7.62*u+.416*v)+.15*sin(16.371*u)))
       uv.setXY(i,(13*106+5.5+95*u)/1484,1-(13*74+5.5+63*(1-v))/1036)
    }
    banner.computeVertexNormals()
    G(ax,y,az,-.391,()=>k.add(banner,m.flags))
 }
 return {on,block,garden,memorial}
})()
function flagLine(C){
 const {T,m,k,near,box,rod,group}=C
 if(!m.flags){
    const image=new T.TextureLoader().load('./data/unflags.webp')
    image.colorSpace=T.SRGBColorSpace;image.anisotropy=4
    m.flags=new T.MeshStandardMaterial({map:image,roughness:.886,alphaTest:.48,side:T.DoubleSide})
    m.flags.customProgramCacheKey=()=>'UN.corps.2'
    m.flags.onBeforeCompile=q=>{
       q.uniforms.unTime=k.time||{value:0}
       q.vertexShader='uniform float unTime;\n'+q.vertexShader.replace('#include <project_vertex>',`
          vec3 site=(modelMatrix*vec4(transformed,1.)).xyz;
          float u=clamp(mod(uv.x*1484.-5.5,106.)/95.,0.,1.);
          float v=clamp(mod((1.-uv.y)*1036.-5.5,74.)/63.,0.,1.);
          float a=6.723*u+.814*v+site.z*.137+site.x*.105-unTime*2.156;
          float wind=.078*sin(a)+.044*sin(2.28*a)+.109*sin(.254*site.z-unTime*.951);
          float freeEnd=u*u*step(16.,site.y);
          transformed+=freeEnd*vec3(.044*cos(a),wind*.627,wind);
          #include <project_vertex>`)
    }
 }
 const rng=k.rng(193)
 function flag(x,z,i){
   const big=i===195,w=big?2.73:1.829,h=big?1.829:1.219,H=big?11.761:9.13
   if(near){
     rod(x,.011,z,x,H,z,big?.087:.047,silver,6)
     rod(x,.215,z,x,.912,z,.112,gray,6)
     box(x,.226,z,.483,.441,.483,trim)
     rod(x,H,z,x,H+.184,z,.093,gold,6)
   }else box(x,H/2,z,.089,H,.089,silver)
   const g=new T.PlaneGeometry(1,1,near?8:3,near?4:1),p=g.attributes.position,uv=g.attributes.uv
   const phase=rng()*tau,f=.79+rng()*.227
   for(let j=0;j<p.count;j++){
      const u=uv.getX(j),v=uv.getY(j),a=phase+7.737*u+.686*v
      const wave=u*(.151*sin(a)+.078*sin(2*a)+.039*cos(3*a))
      p.setXYZ(j,.061+u*w*f,H-.104-h*(1-v)-.453*u*u+.27*wave,wave+.107*u*(v-.5))
      uv.setXY(j,(106*(i%14)+5.5+95*u)/1484,1-(74*Math.floor(i/14)+5.5+63*(1-v))/1036)
   }
   g.computeVertexNormals()
   group(x,0,z,-.546+rng()*.489,()=>k.add(g,m.flags))
 }
 // English name order. Two runs leave the visitors' approach unobstructed.
 for(let a=0;a<196;a+=49)k.phases(function flagSpan(){
   for(let i=a;i<a+49;i++){
     const [x,z]=pole(i)
     group(0,Field.ground(x,z),0,0,()=>flag(x,z,i))
   }
 })
}
function sphere(C,x,z){
 const {T,m,k,near,box,rod,group}=C
 rod(x,-.284,z,x,.665,z,1.803,slate,near?40:14)
 rod(x,.665,z,x,.732,z,1.712,brass,near?40:14)
 if(!near)return k.sphere(x,2.274,z,1.64,1.64,1.64,m.brass)
 const rng=k.rng(1996)
 const center=new T.Vector3(x,2.327,z)
 // Interrupted shell and ribs show a smaller sphere through the rift.
 const geom=new T.SphereGeometry(1.61,52,34),p=geom.attributes.position,idx=geom.index.array,out=[]
 for(let i=0;i<idx.length;i+=3){
   let a=idx[i],X=p.getX(a),Y=p.getY(a),Z=p.getZ(a)
   if(Math.abs(Y+.2*X-.26*Z)<.317+rng()*.154||X<-.28&&Math.abs(Z+.31)<.451&&Y<.931)continue
   out.push(idx[i],idx[i+1],idx[i+2])
 }
 geom.setIndex(out)
 k.add(geom,m.brass,new T.Matrix4().setPosition(center))
 k.sphere(x,2.327,z,1.278,1.278,1.278,0x463527)
 k.sphere(x-1.071,2.191,z-.35,.462,.462,.462,m.brass)
 for(let j=0;j<56;j++)group(x,2.327,z,j*tau/56,()=>{
   const y=.308*sin(j*tau/56)+.315*cos(j*tau/56)
   box(0,y,1.263,.117,.427+rng()*.261,.33,brass)
   for(let t of signs)box(0,y+t*.318,1.388,.083,.166+rng()*.219,.148,m.brass)
 })
}
function monument(C){
 const {T,m,k,near,box,rod,group,label}=C
 // Small freestanding bronze at the entrance, with a continuous looping silhouette.
 group(-72.467,Field.ground(-72.467,-202.256),-202.256,-1.928,()=>{
    box(0,.651,0,2.553,1.246,1.55,0x6f6d6b)
    box(0,1.288,0,2.632,.085,1.592,0x888684)
    box(-.27,2.162,0,.928,.368,.241,patina)
    box(-.777,1.754,0,.347,.809,.268,patina,0,0,-.354)
    if(!near)return
    label(.13,.961,.784,1.207,.144,'NON-VIOLENCE','#edddbd','#383732')
    const bronze=k.mat(0x4b493d,.362,.42)
    const loop=(pts,diam,n=24)=>{
      const arc=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
      k.add(new T.TubeGeometry(arc,n,diam,9,false),bronze)
    }
    loop([[-.624,2.096,0],[-.403,1.837,0],[-.158,1.819,0],[-.029,2.031,0]],.029)
    loop([[-.686,2.305,0],[-.766,2.456,0],[-.843,2.458,0]],.072,7)
    loop([[-.152,2.231,0],[.416,2.214,-.126],[.736,2.381,-.125],[.566,2.534,.08],[.351,2.329,.106],[.592,2.171,.099],[1.121,2.251,.032]],.085,54)
    rod(-.451,2.146,0,-.062,2.146,0,.239,bronze,15)
    rod(1.118,2.251,.031,1.132,2.253,.034,.043,coal)
    for(let s of signs)for(let j=0;j<6;j++)box(-.868+j*.034,1.508+j*.09,.136*s,.281,.019,.02,brass,0,0,-.359)
 })
}
function pavilion(C){
 const {k,m,T,near,box,rod,group,glazing,label,doors}=C
 const height=Field.ground
 const base=height(-82.133,-214.8)
 group(0,base,0,0,()=>{
   box(-82.133,2.047,-214.8,10.091,5.018,38.411,m.cream)
   box(-82.211,4.618,-214.804,10.556,.328,38.988,silver)
   box(-82.211,4.835,-214.804,10.632,.104,38.994,slate)
   for(let s of signs)group(-82.133+s*5.101,0,-214.793,s*pi/2,()=>{
      glazing(0,.219,0,36.892,3.556,19,1)
      box(0,.034,.106,38.151,.283,.301,slate)
      box(0,3.932,.153,38.343,.232,.417,silver)
      for(let x of [-12.047,11.723])doors(x,.058,.231,2.486,3.114,slate)
      if(near){
         label(0,3.066,.156,9.341,.846,'VISITOR CENTRE   /   NEW YORK')
         for(let i=-4;i<=4;i++)box(i*3.486,2.063,.252,.209,4.136,.47,m.marble)
      }
   })
   group(-82.133,0,-195.559,0,()=>{
      glazing(0,.212,.016,9.732,3.608,7,1)
      doors(.071,.056,.207,3.334,3.211,slate)
      label(0,4.102,.044,5.124,.558,'NATIONS UNIES')
   })
   if(near)for(let q of [-1,1]){
      box(-82.131,5.173,-214.823+q*8.559,3.763,.794,4.948,gray)
      box(-82.131,5.583,-214.823+q*8.559,3.846,.083,5.038,cream)
   }
 })
 // Public gate at the north end of the southern flag row.
 const roof=height(-98.263,-166.361)
 group(0,roof,0,0,()=>{
   for(let x of [-102.379,-88.681])for(let z of [-158.56,-174.364]){
     rod(x,-.824,z,x,4.209,z,.123,slate)
     box(x,1.026,z,1.18,3.257,1.148,gray)
     box(x,2.243,z,1.221,.91,1.161,m.glass)
   }
   box(-95.477,4.265,-166.377,16.32,.352,18.471,m.cream)
   box(-95.477,4.026,-166.377,16.414,.167,18.548,slate)
   group(-103.818,0,-166.361,-pi/2,()=>{
      box(0,4.247,0,18.714,.849,.338,cream)
      label(0,4.278,.184,9.712,.807,'UNITED NATIONS   ·   VISITORS')
      if(near){
        const flag=new T.PlaneGeometry(1.208,.806),uv=flag.attributes.uv
        for(let i=0;i<4;i++)uv.setXY(i,(13*106+5.5+95*uv.getX(i))/1484,1-(13*74+5.5+63*(1-uv.getY(i)))/1036)
        k.add(flag,m.flags,new T.Matrix4().makeTranslation(-5.466,4.278,.187))
      }
      for(let x of [-6.98,6.98]){
         box(x,1.468,.279,.52,2.909,1.107,m.cream)
         label(x,2.29,.851,.441,.359,x<0?'1':'2')
      }
   })
   if(near)for(let i=-3;i<=3;i++){
      const z=-166.361+i*2.492
      box(-95.448,3.944,z,15.872,.083,.132,gray)
      for(let x of [-100.167,-95.448,-90.719])box(x,3.883,z,.417,.061,.188,cream)
   }
 })
 if(near)for(let j=0;j<6;j++){
    const s=j<3?-1:1,z=-166.34+s*(2.971+j%3*1.374),y=height(-99.14,z)
    box(-99.14,y+.462,z,4.19,1.192,.427,0x444946)
    box(-101.254,y+.507,z,.301,.992,.417,0xceb138)
    box(-99.114,y+1.121,z,4.286,.141,.466,silver)
    box(-101.091,y+1.19,z,.306,.05,.216,0x254038)
    box(-101.096,y+1.217,z,.096,.014,.054,0x6cb08a)
 }
}
function gardens(k,lod){
 const C=kit(k,lod)
 if(C.far)return
 Field.northField(C)
 Shore.promenade(C)
 k.phases(function avenueFlags(){flagLine(C)},function plazaMonument(){monument(C)},
   function walls(){fences(C)},function gate(){pavilion(C)},
   function diamondParterre(){Roses.garden(C)},function memorial(){Roses.memorial(C)},
   function peaceSphere(){
      k.group(0,Field.ground(-24.461,-249.722),0,0,()=>sphere(C,-24.461,-249.722))
   },function planting(){planted(C)})
}
const registry=window.Landmarks||={}
function register(name,bins,anchor,draw,walls,extra={}){
 const [u,v]=anchor
 registry[name]={
    phased:true,phaseMid:true,phaseFar:true,init:Field.init,
    bins,north:29,walls:walls.map(path=>path.map(([x,z])=>[x-u,z-v])),...extra,
    build(k,b,lod=0){
      k.sharedSheets('unPal',finishes,()=>{
        const m=k.shared.unPal
        // The large curtain page is already queued by sharedSheets.
        if(!m.queued){
          m.queued=true
          for(const mat of [m.marble,m.cream,m.limestone])k.prepare?.queueTexture?.(mat.map)
        }
      })
      k.phases(function campus(){
        k.group(b.x,0,b.z,b.ry,()=>k.group(-u,0,-v,0,()=>draw(k,lod)))
      })
    }
 }
}
register('un',['1083875','1083874','1083876','1040071'],[0,0],secretariat,[
 circle(-60.21,-5.81,20.02),...forecourtTrees.map(z=>rect(-25.22,z,.348,.348)),
 ...benches.map(([x,z])=>rect(x,z,4.74,.642)),rect(-15.65,41.78,1.438,1.09)
])
register('unAssembly',['1083872'],[-8.38883,-104.429718],assembly,[Shore.walls,rect(32.658,22.086,43.591,24.634),rect(.348,-103.312,23.261,50.842)],GA.access)
register('unPromenade',[],[-64,-135],gardens,[
 rect(-94.27,-277.938,.592,66.27),rect(-94.27,-208.35,.592,60.526),rect(-106.69,-87.138,.584,137.891),
 rect(-106.69,21.509,.584,37.811),rect(-82.133,-214.8,10.091,38.411),circle(-24.461,-249.722,1.806),
 ...[-102.379,-88.681].flatMap(x=>[-158.56,-174.364].map(z=>rect(x,z,1.18,1.148))),
 rect(-72.467,-202.256,1.689,2.544),...signs.map(s=>rect(-99.175,-166.34+s*4.362,4.403,3.384))
],{lon:-73.96798811496,lat:40.75027026418,w:227,depth:419,h:11.76,walk:Field.walk,
 block(u,v){
   // Test just the nearest staff, allowing passage between every pair.
   const x=u-64,z=v-135
   if(parkBlock(x,z)||Shore.blocked(x,z)||Roses.block(x,z))return true
   if(x< -102||x> -85||z< -299||z> -19.5)return false
   const i=z< -179?round((z+298.53)/1.491):z< -158?195:79+round((z+156.471)/1.1858)
   const [X,Z]=pole(i)
   return abs(x-X)<.24&&abs(z-Z)<.24
 }
})
})()
