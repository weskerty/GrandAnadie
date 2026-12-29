'use strict'
// Original models, painted depth planes and foreground specimens for the
// Milstein Hall. Each window follows the educator's lower-floor plan.
// The marine scenes are self-contained. No network photographs are used.
;(()=>{
const {PI,cos,sin,min,max,hypot,floor,round,sqrt,abs,pow,exp,atan2,ceil}=Math
const half=PI*.5,tau=PI*2,mix=(a,b,u)=>a+(b-a)*u,D=[-1,1]
const clamp=x=>min(1,max(0,x)),bell=x=>exp(-x*x)
const colors={
 shore:['#6294ad','#ccded3','#668a92','#95765c'],
 arctic:['#386d97','#e4f4fb','#8bafbe','#d4e9fa'],
 sun:['#e7d89b','#a3ba72','#578e72','#9c904f'],
 shelf:['#4f9bab','#327da1','#165771','#447d74'],
 open:['#5ec5d9','#178096','#0a496b','#153e68'],
 rich:['#87e5e6','#38adbb','#187c8a','#948c58'],
 dark:['#16375a','#092640','#041323','#0c1b28'],
 deep:['#11213c','#071221','#05080f','#091523'],
 amber:['#c5af6d','#52876e','#286258','#353e29']
}
const kind=['shore','shelf','amber','open','amber','rich','deep','rich','shelf','arctic','rich','arctic','sun','shore','sun','rich','dark','amber','open','shelf','sun','deep','shore','rich','amber','open','rich']
const aerial=[0,9,11,13,22],icy=[9,11],red=0x914633,gold=0xe4b449,bone=0xe9ddcb,coal=0x111c1c
const sizes=[256,196],NX=6,NY=5,mem=new WeakMap()
function image(k,c,id){
 const r=k.rng(197137+id*3282),[W,H]=sizes,w=442,h=313
 c.save();c.translate(id%NX*W,floor(id/NX)*H);c.beginPath();c.rect(0,0,W,H);c.clip()
 c.scale(W/w,H/h)
 const palette=colors[kind[id]],shore=aerial.includes(id),ice=icy.includes(id)
 const pick=a=>a[floor(r()*a.length)]
 const oval=(col,x,y,u,v,angle=0)=>{
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,angle,0,tau);c.fill()
 }
 const line=(col,width,...points)=>{
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1])
   for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.stroke()
 }
 const polygon=(col,...points)=>{
   c.fillStyle=col;c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fill()
 }
 const glow=c.createLinearGradient(0,0,0,h)
 palette.forEach((v,i)=>glow.addColorStop([0,.34,.659,1][i],v))
 c.fillStyle=glow;c.fillRect(0,0,w,h)
 if(id===3||id===11||id===9||id===0||id===13||id===2){
    const sun=id===3,walrus=id===11,polar=id===9
    const water=sun?131:walrus?168:polar?153:175
    const sky=c.createLinearGradient(0,0,0,water)
    sky.addColorStop(0,sun?'#66828c':polar?'#646067':'#698ea4')
    sky.addColorStop(.381,sun?'#ecbb72':polar?'#898989':'#d2d4b4')
    sky.addColorStop(.863,sun?'#ffcc6e':polar?'#ee9f66':'#fff4d7')
    sky.addColorStop(1,sun?'#ffe093':polar?'#ffbc62':'#e7e4c1')
    c.fillStyle=sky;c.fillRect(0,0,w,water+1)
    c.save();c.beginPath();c.rect(0,0,w,water);c.clip()
    for(let j=0;j<41;j++){
       const u=w*r(),v=r()*water*.956
       const dy=1+15*r(),dx=16+93*r()
       const upper=sun?'#ffd39278':'#ffffec8c'
       const low=polar?'#46474e44':sun?'#61524e71':'#7267564b'
       for(let i=0;i<16;i++){
          const x=u+(r()-.5)*dx,y=v+sin((x-u)*.11)*dy*.244+dy*r()
          oval(upper,x,y+2,dx*.231,dy*.419,.073)
          oval(low,x,y-1,dx*.247,dy*.421,.014)
       }
    }
    for(let i=0;i<8;i++){
       const u=214+r()*196,v=31+r()*water*.641
       line('#53473f9e',.818,u-3,v-2,u,v,u+5,v-1)
    }
    c.restore()
    const sea=c.createLinearGradient(0,water,0,h)
    sea.addColorStop(0,sun?'#47604b':walrus?'#617c69':'#798d8d')
    sea.addColorStop(.581,sun?'#305759':walrus?'#afbb8d':'#92a08c')
    sea.addColorStop(1,sun?'#17333b':walrus?'#beab7f':'#80775f')
    c.fillStyle=sea;c.fillRect(0,water,w,h)
    for(let j=0;j<770;j++){
       const u=w*r(),t=r(),y=water+t*(sun?32:101)
       line(sun?'#c9b68346':'#dbe7cb5d',.378+r()*1.372,u,y,u+3+28*r(),y+r()*2)
    }
    if(sun){
       for(let i=0;i<16;i++){
         const x=w*r(),v=water+61*r(),d=5+11*r()
         polygon('#192e37bb',x-d,v,x,v-4,x+d,v-2,x+d*.3,v+1,x-d*.4,v+2)
         polygon('#222e32bc',x-1,v,x-5,v-12,x+2,v)
         if(i%7===2)polygon('#252d2a',x-1,water,x-4,water-23,x+2,water-17,x+4,water+1)
       }
       for(let i=0;i<156;i++){
         const x=w*r(),y=water+r()*174,d=1.044+r()*5.172
         oval('#91aa9154',x,y,d,d*.166,.03)
       }
    }else if(polar){
       for(let j=0;j<6;j++){
         const cy=156+17*j
         for(let i=0;i<24;i++){
           const x=i*19+9*r(),w=31+43*r(),v=cy+17*r()
           const high=(.357+1.31*pow(abs(x-212)/225,2))*(18+62*r())
           polygon('#9cadbc',x-w*.43,v,x,v-high,x+w*.37,v)
           polygon('#c2ccce',x-7,v-high*.347,x,v-high,x+8,v-9)
           polygon('#557684',x,v-high,x+12,v-high*.339,x+14,v-high*.566,x+w*.424,v)
           oval('#c2bfad',x,v,w*.764,6.108,.037)
         }
       }
    }else if(walrus){
       for(let i=0;i<19;i++){
          const x=w*r(),t=r(),v=water+28*t,d=r()*29
          polygon('#e4d7b9',x-2*d,v,x-1.57*d,v-6,x+.7*d,v-9,x+d,v)
       }
    }
 }else if(shore){
   const water=id===11?151:133
   for(let j=0;j<91;j++){
      const x=r()*w,y=r()*91+17
      oval('#fff8dc2d',x,y,8+56*r(),2+6*r(),.055*r())
   }
   for(let j=0;j<3;j++){
     c.fillStyle=ice?['#daeaf2','#96bbd1','#668da1'][j]:['#90a3a0','#668287','#4d696a'][j]
     c.beginPath();c.moveTo(0,water+1)
     for(let x=0;x<w+19;x+=11)c.lineTo(x,water-65+j*18+13*sin(x*.037+j)+5*cos(x*.133-j)-13*r())
     c.lineTo(w,water+19);c.closePath();c.fill()
   }
   c.fillStyle=palette[2];c.fillRect(0,water,w,114)
   for(let i=0;i<670;i++){
     const y=r(),x=r()*w,p=water+110*y
     line(i%3?'#cfebf747':'#23354437',.417+1.37*r(),x,p,x+14*r()+y*33,p+1.04)
   }
   if(ice)for(let j=0;j<31;j++){
     const x=r()*w,y=r()*64+151,d=r()*118
     polygon('#c7e4ef',x,y,x+d*.187,y-6,x+d*.641,y-8,x+d,y,x+d*.809,y+4,x+d*.221,y+5)
     line('#e9f4ff',1.92,x,y,x+d,y-.33)
   }
   for(let j=0;j<12;j++){
      const x=r()*w,y=90+r()*39
      line('#394a52a1',.627,x-5,y,x-1,y+2,x+3,y-2)
   }
 }else{
   if(id!==6&&id!==21){
      for(let j=0;j<25;j++){
         const x=r()*w*1.67-71,d=114+r()*118
         const g=c.createLinearGradient(x,0,x-88,d)
         g.addColorStop(0,'#bdeaf647');g.addColorStop(1,'#bdeaf600')
         polygon(g,x-12*r(),0,x,0,x-d*.36,d,x-d*.64,d)
      }
      for(let i=0;i<360;i++)oval('#d6eef033',r()*w,r()*r()*42,2+31*r(),.635+r(),-.19+r()*.33)
   }
   const school=id===3||id===18?146:id===7||id===15?84:id===6||id===21?0:42
   for(let i=0;i<school;i++){
      const x=r()*w,y=(id===3?126:38)+r()*108+24*sin(x*.015),d=1.16+r()*6.71
      const col=pick(['#122a434b','#92bdbc5f','#182e5264','#1853624e'])
      oval(col,x,y,d,d*.224,-.09)
      polygon(col,x-d*.87,y,x-d*1.418,y-d*.46,x-d*1.42,y+d*.5)
   }
   if(id===17||id===14||id===20||id===4||id===2||id===12||id===10){
      for(let j=0;j<47;j++){
        const x=r()*w,depth=87+r()*(id===17?224:92),e=12*r()
        for(let i=0;i<13;i++){
          const y=272-depth*i/12,u=x+17*sin(y*.033+e)
          oval(pick(['#a2a547ae','#1d563c88','#54713585','#114037a1']),u,y,1+7*r(),14+r()*19,.751*cos(y*.016+e))
        }
      }
   }
   if(id===14||id===20)for(let j=0;j<22;j++){
      const x=w*r(),k=r()*81-32
      line('#23372bba',4.018+8*r(),x,0,x+k*.39,109,x+k*.46,142,x+k,231)
      line('#36583792',2.394,x+k*.39,109,x+16*r(),239)
   }
 }
 if(![3,6,21,11,9].includes(id)){
    const base=ice?['#e5f3f8','#b4d1e1','#759db6','#6596bf']:
     shore?['#53453f','#826e54','#a79169','#716357']:['#486343','#215453','#376252','#697746']
    const reef=[7,15,22,23,26].includes(id)
    for(let i=0;i<4;i++){
       const y=shore?206:reef?178:223
       const u=y+22*i
       c.fillStyle=base[i];c.beginPath();c.moveTo(0,h)
       for(let x=0;x<w+9;x+=6)c.lineTo(x,u+16*cos(.017*x+i)+13*sin(x*.041+i*.59)-17*r())
       c.lineTo(w,h);c.closePath();c.fill()
       if(reef)for(let j=0;j<18;j++){
          const x=r()*w,y0=u+21,t=23+38*r(),col=pick(['#775837','#a68e5b','#7e5b44','#3b6747','#987645'])
          for(let n=-3;n<=3;n++){
             const a=n*.278,U=x+t*.65*sin(a),V=y0-t*.76*cos(a)
             line(col,1+3*r(),x,y0,U,V)
             for(let f of D)line(col,1.361,U,V,U+7*f,V-9*r())
          }
       }
    }
 }
 for(let i=0;i<1641;i++){
    const d=.264+r()*1.281
    c.fillStyle=pick(['#2d494a18','#f6ead035','#1f16190f','#7eacd345']);c.fillRect(r()*w,r()*h,d,d*.77)
 }
 const shade=c.createLinearGradient(0,0,w,0)
 for(let [t,pigment] of [[0,'#111622bb'],[.178,'#101b3928'],[.54,'#06152a00'],[.853,'#081d2124'],[1,'#0a1322be']])shade.addColorStop(t,pigment)
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 c.restore()
}
function paintings(k){
 if(mem.has(k.shared))return mem.get(k.shared)
 const map=k.tex(sizes[0]*NX,sizes[1]*NY,()=>{})
 map.anisotropy=4
 const c=map.image.getContext('2d')
 const jobs=[]
 for(let i=0;i<27;i+=2)jobs.push(function backdropArt(){
    image(k,c,i);if(i+1<27)image(k,c,i+1)
 })
 k.phases(...jobs,function storeBackdrop(){map.needsUpdate=true;mem.set(k.shared,map)})
 return map
}

// Local X follows the front of a case. Each habitat batches its own
// triangular fins, rings and branches before entering the common kit.
function sculpt(k,m,seed,brightness=1,habitat=-1){
 const {T}=k,r=k.rng(seed*6321+165),eco=!!k.eco
 const P=[],C=[],UV=[],I=[],tints=new Map()
 const tint=col=>{
   if(!tints.has(col))tints.set(col,new T.Color(col))
   return tints.get(col)
 }
 let pose=[0,0,0,1,0,0,1,1,1,1]
 function group(x,y,z,scale,a,b,fn){
    const before=pose
    // Most fish and marine mammals are tilted toward the visitor glass.
    pose=[x,y,z,cos(a),sin(a),sin(b),cos(b),
     ...(Array.isArray(scale)?scale:[scale,scale,scale])]
    fn();pose=before
 }
 function point(x,y,z,col,l=1,n=0){
    const [ox,oy,oz,c,s,p,q,sx,sy,sz]=pose
    x*=sx;y*=sy;z*=sz
    const u=x*c-y*s,v=x*s+y*c
    const t=tint(col),index=P.length/3,d=l*brightness
    P.push(ox+u*q+z*p,oy+v,oz+z*q-u*p)
    C.push(t.r*d,t.g*d,t.b*d)
    UV.push(n+(habitat+1)*8,l)
    return index
 }
 const tri=(a,b,c)=>I.push(a,b,c)
 function plate(col,pts,l=1,n=0){
    const row=pts.map(p=>point(...p,col,l,n))
    for(let j=1;j<row.length-1;j++)tri(row[0],row[j],row[j+1])
 }
 function surface(profile,num,fn,caps=true){
    const base=P.length/3
    const len=profile.length
    for(let i=0;i<len;i++)for(let j=0;j<num;j++){
       const t=j*tau/num,c=cos(t),s=sin(t)
       const a=fn(profile[i],i,c,s,t)
       if(i){
          const b=j<num-1?a+1:a-num+1
          tri(a-num,b-num,a);tri(a,b-num,b)
       }
    }
    if(caps){
       const tip=base+num*(len-1)
       for(let j=1;j<num-1;j++){
          tri(base,base+j+1,base+j)
          tri(tip,tip+j,tip+j+1)
       }
    }
 }
 function shell(path,col,num=7,tone=1,skin=0,texture=null){
    const rowCount=path.length
    surface(path,num,([x,y,z,u,w=u],i,c,s,t)=>{
       const a=path[max(0,i-1)],b=path[min(rowCount-1,i+1)]
       const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
       const L=hypot(dx,dy),D=hypot(L,dz)||1
       const nx=L>1e-6?-dy/L:1,ny=L>1e-6?dx/L:0
       const X=x+nx*c*u-ny*dz*s*w/D,Y=y+ny*c*u+nx*dz*s*w/D,Z=z+s*w*L/D
       const tint=texture?texture(x,c,i):col
       const l=tone*(.892+.108*r()+.101*c)
       return point(X,Y,Z,tint,l,skin)
    })
 }
 function oval(x,y,z,u,v,w,col,n=7,l=1,skin=0){
    const sections=n>=9?6:n>=7?5:3
    const rows=[]
    for(let j=0;j<=sections;j++){
       const t=j*PI/sections-half,m=max(.037,cos(t))
       rows.push([x+sin(t)*u,y,z,v*m,w*m])
    }
    shell(rows,col,n,l,skin)
 }
 function taper(a,b,u,v,col,num=4,l=1,skin=0){
    shell([[...a,u],[...b,v]],col,num,l,skin)
 }
 function finish(){
   if(!I.length)return
   const g=new T.BufferGeometry()
   for(let [name,a,n] of [['position',P,3],['color',C,3],['uv',UV,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
   g.setIndex(I);g.computeVertexNormals();k.add(g,m)
 }
 return {oval,shell,plate,point,tri,taper,group,finish,eco,r}
}
const materialCache=new WeakMap()
function materials(k,map,shared){
 let pair=materialCache.get(k.shared)
 if(pair)return pair
 const {T}=k
 const scene=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,fog:false})
 scene.name='Milstein · painted gallery depths'
 const sea=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})
 sea.name='Milstein · marine life'
 for(let m of [scene,sea])m.userData={amnhOcean:shared.REEF,noShadow:true,localOrigin:true}
 const local=k.frame().clone().invert()
 sea.customProgramCacheKey=()=>'AMNH dioramas 3'
 sea.onBeforeCompile=s=>{
    const u='uniform mat4 wetLocal; varying vec3 wetN,wetP; varying vec2 wetUV;\n'
    s.uniforms.wetLocal={value:local}
    s.vertexShader=u+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wetN=normalize(mat3(wetLocal*modelMatrix)*normal);
      wetP=(wetLocal*modelMatrix*vec4(position,1.)).xyz;
      wetUV=uv;
    `)
    s.fragmentShader=u+`
     float wetGrain(vec3 p){
       vec3 q=fract(p*.1677);
       q+=dot(q,q.zxy+16.76);
       return fract((q.x+q.y)*q.z);
     }
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 n=normalize(wetN)*(gl_FrontFacing?1.:-1.);
       float cabinet=floor((wetUV.x+.051)*.125)-1.;
       float f=wetUV.x-8.*(cabinet+1.);
       float sparkle=wetGrain(floor(wetP*173.281));
       float granule=wetGrain(floor(wetP*39.741));
       float fine=1.-smoothstep(.003,.063,length(fwidth(wetP)));
       float up=max(.0,dot(n,normalize(vec3(.21,.93,.427))));
       float cool=max(.0,dot(n,normalize(vec3(-.372,.559,-.614))));
       vec3 light=vec3(.298,.359,.394)+up*vec3(.927,.923,.742)+cool*vec3(.356,.624,.858);
       float caustic=.531+.193*cos(wetP.y*4.387+5.66*wetP.z)+.227*sin(wetP.x*9.23+wetP.y*13.);
       float thin=1.-smoothstep(.023,.097,abs(caustic-.493));
       float grain=.162*fine*(sparkle-.5)+.093*(granule-.5);
       vec3 tint=diffuseColor.rgb;
       float gleam=.0;
       if(f>.5&&f<1.5){
          tint*=.788+.241*caustic+.292*thin+.394*grain;
          gleam=.063*pow(max(cool,up),12.);
       }else if(f>1.5&&f<2.5){
          float cloth=wetGrain(floor(wetP*vec3(36.,49.,13.)));
          tint*=.763+.294*cloth+.704*grain;
       }else if(f>2.5&&f<3.5){
          tint*=.669+.279*granule+.148*sparkle+.216*thin;
       }else if(f>3.5){
          light=vec3(1.186,1.193,1.27);
       }

       vec3 V=normalize((wetLocal*vec4(cameraPosition,1.)).xyz-wetP);
       float rim=pow(1.-clamp(dot(V,n),.0,1.),2.7);
       vec3 R=reflect(-V,n);
       float sideLamp=pow(max(.0,dot(R,normalize(vec3(.382,.824,.361)))),17.);
       float bath=1.;
       if(cabinet==3.){
          // Tropical Pacific at sunset. The daylit surface, slimmer
          // warm rim, and deeper blue base continue the canvas horizon.
          float h=wetP.y-.597;
          float water=smoothstep(1.778,1.921,h);
          float wave=.634+.152*sin(7.73*wetP.z+cos(7.12*wetP.x))+.231*cos(3.782*wetP.y);
          vec3 ocean=mix(vec3(.181,.354,.321),vec3(.674,.877,.726),smoothstep(.044,1.851,h));
          vec3 sun=vec3(1.678,1.079,.451);
          vec3 key=normalize(vec3(-.728,.663,.371));
          float reflected=pow(max(.0,dot(R,key)),8.);
          float depth=smoothstep(-17.598,-15.024,wetP.x);
          light=mix(ocean,vec3(1.178,.91,.715),water)*(.271+up*.947+.223*cool);
          light+=sun*(.082+max(.0,dot(n,key))*.421)*(.422+.499*water);
          light*=.584+.438*depth;
          tint*=.481+.442*wave;
          tint+=vec3(.031,.086,.062)*(1.-depth);
          gleam=.019*sideLamp+.051*reflected+.037*rim;
          gleam*=.449+.551*depth;
          if(f<.51||f>2.5)gleam*=.322;
       }else if(cabinet==11.||cabinet==9.){
          vec3 ice=vec3(.732,.941,1.34),sun=vec3(1.271,.879,.449);
          vec3 key=normalize(vec3(-.434,.733,-.427));
          float h=wetP.y-.597;
          float reach=smoothstep(15.043,17.883,wetP.x);
          float spot=pow(max(.0,dot(key,R)),9.);
          float warm=clamp(dot(n,key),.0,1.);
          float stall=wetP.z-1.651;
          if(f>2.5){
             vec2 e=vec2((wetP.x-16.288)/.535,stall);
             float au=length(vec2(e.x,(e.y+5.397)*.534));
             au=min(au,length(vec2(e.x-.364,(e.y+2.018)*.557)));
             au=min(au,length(vec2(e.x+.812,(e.y-.071)*.652)));
             au=min(au,length(vec2(e.x-.108,(e.y-2.563)*1.141)));
             au=min(au,length(vec2(e.x-.731,(e.y-5.428)*.616)));
             au=min(au,length(vec2(e.x+1.643,(e.y-.003)*.891)));
             if(cabinet==9.)au=min(au,length(vec2(e.x-.436,(wetP.z+13.631)*.631)));
             bath=.261+.739*smoothstep(.36,1.391,au);
             light=vec3(.415,.451,.519)+ice*(.099+.124*up)+sun*(.133+.354*warm);
             gleam=.026*(sideLamp+spot);
          }else{
             float rough=wetGrain(floor(wetP*vec3(64.,34.,16.)));
             float fold=sin(wetP.z*87.+wetP.x*24.+wetP.y*32.+1.36*rough);
             tint*=.78+.38*rough+.11*fold;
             light=vec3(.273,.298,.279)+sun*warm*1.063+ice*(.166+cool*.247);
             bath=.253+.747*smoothstep(.096,.696,h);
             bath*=1.-.283*reach;
             gleam=f>.5&&f<1.5?.022:rim*.049+spot*.027+sideLamp*.018;
          }
       }else if(cabinet==6.){
          // Very restrained violet edge light in the deep-sea alcove.
          vec3 key=normalize(vec3(.21,.734,.622)),fill=normalize(vec3(-.833,.34,.264));
          float glow=dot(n,key)*.5+.5,bounce=dot(n,fill)*.5+.5;
          vec3 violet=vec3(.541,.399,1.914),lamp=vec3(1.481,1.13,.894);
          float fade=1.-smoothstep(1.817,3.462,length(vec2(wetP.x+9.331,wetP.y-2.118)));
          light=lamp*(.051+.638*bounce*bounce)+violet*(.071+1.342*glow*glow);
          light*=vec3(.88,.831,.846)*(.851+.31*fade);
          gleam=.052*rim+.128*sideLamp+.051*pow(max(.0,dot(R,fill)),11.);
          tint*=.881+.344*granule+.083*thin;
       }
       diffuseColor.rgb=(tint*light*(1.+grain)+gleam*vec3(.869,.973,1.164)*min(1.,wetUV.y))*bath;
    `)
 }
 pair={scene,sea}
 materialCache.set(k.shared,pair)
 return pair
}
function backdrop(k,m,q,monitor=false){
 const id=q.id
 const cols=monitor?1:8,W=monitor?4.692:q.w+.103,H=monitor?1.647:q.h+.179
 const {T}=k,p=[],u=[],f=[],colors=[],nx=id%NX,ny=floor(id/NX)
 const warm=aerial.includes(id),c=monitor?1.39:warm?.984:id===6?1.16:1.138
 for(let i=0;i<=cols;i++){
    const t=i/cols,x=(t-.5)*W
    const z=monitor?.118:-q.d*(.93-.122*pow(abs(t-.5)*2,4))
    const shade=monitor?1:.842+.196*sin(t*PI)
    for(let j=0;j<2;j++){
       const y=monitor?4.533-.643+(j-.5)*H:(j-.5)*H+q.h*.5
       p.push(x,y,z);colors.push(c*shade,c*shade,c*shade)
       u.push((nx+.011+t*.978)/NX,1-(ny+.989-.978*j)/NY)
    }
    const a=2*i
    if(i)f.push(a-2,a,a-1,a,a+1,a-1)
 }
 const g=new T.BufferGeometry()
 for(let [tag,v,n] of [['position',p,3],['uv',u,2],['color',colors,3]])g.setAttribute(tag,new T.Float32BufferAttribute(v,n))
 g.setIndex(f);k.add(g,m)
}

// Vary the profile before coloring the flanks. A forked caudal fin
// distinguishes fish from the horizontal flukes of dolphins.
function fish(b,x,y,z,length,angle,yaw,shade,form='tuna',small=false){
 const {shell,group,oval,plate,taper,r,eco}=b
 const dolphin=form==='dolphin',tiger=form==='tiger',ray=form==='ray',angelfish=form==='angel',deep=form==='angler'
 const flank=dolphin?0xa8b6bf:tiger?0x9b927b:shade,under=dolphin?0xf4ebda:tiger?0xddd1ad:0xffe7a3
 const dark=dolphin?0x31475c:tiger?0x584f39:0x18364c
 group(x,y,z,length,angle,yaw,()=>{
   if(small){
      plate(shade,[[-.214,0,0],[-.083,.097,.031],[.247,.026,0],[.097,-.077,-.019]])
      plate(shade,[[-.154,0,.01],[-.321,.093,0],[-.312,-.067,0]])
      return
   }
   if(ray){
      shell([[-.247,0,0,.027],[-.105,.021,0,.053,.113],[.127,.022,0,.063,.158],[.254,0,0,.013,.077]],shade,7,.912,1)
      for(let s of D){
        plate(shade,[[-.187,0,.01*s],[.191,0,.041*s],[.035,.089,.36*s],[-.101,.136,.517*s],[-.173,.031,.195*s]],.76,1)
        taper([.147,.016,.102*s],[.306,.059,.117*s],.029,.009,shade)
      }
      shell([[-.2,.005,0,.017],[-.41,.02,.018,.012],[-.627,-.038,.004,.005],[-.806,.027,-.031,.002]],shade,4)
      return
   }
   const head=dolphin?[
      [-.473,0,0,.011],[-.391,-.004,0,.029],[-.223,.011,0,.074,.056],[-.034,.009,0,.092,.073],
      [.121,.006,0,.093,.081],[.219,.007,0,.073,.063],[.307,.009,0,.065,.052],[.368,-.003,0,.047,.043],
      [.383,-.02,0,.022,.031],[.459,-.017,0,.016,.024],[.496,-.02,0,.006,.013]
   ]:tiger?[
      [-.457,.021,0,.011],[-.397,.023,0,.026],[-.316,.01,0,.041],[-.191,.004,0,.068,.049],
      [-.054,.012,0,.092,.067],[.139,.011,0,.107,.091],[.291,.009,0,.081,.078],[.398,.006,0,.058,.06],[.461,.007,0,.018,.042]
   ]:angelfish?[
      [-.357,-.003,0,.049],[-.211,.0,0,.103,.053],[.0,.02,0,.207,.073],[.196,.012,0,.176,.069],[.307,.004,0,.063,.047],[.361,-.012,0,.017]
   ]:deep?[
      [-.414,0,0,.058],[-.201,.023,0,.093,.071],[.049,.0,0,.231,.191],[.237,-.008,0,.255,.167],[.288,-.015,0,.182,.115]
   ]:[
      [-.419,.009,0,.013],[-.214,0,0,.071,.056],[-.037,.011,0,.118,.091],[.117,.002,0,.133,.097],[.294,.009,0,.095,.073],[.426,.004,0,.032]
   ]
   shell(head,shade,tiger||dolphin?10:eco?5:7,1,1,(x,c)=>c<-.386?under:c>.671&&!angelfish?dark:flank)
   const eye=dolphin?[.337,.008,.05]:tiger?[.371,.024,.065]:deep?[.255,.103,.163]:angelfish?[.236,.052,.064]:[.312,.024,.073]
   const R=dolphin?.009:tiger?.011:deep?.056:angelfish?.026:.017
   for(let s of D){
      const [u,v,w]=eye
      oval(u,v,w*s,R,R,R*.667,coal,5)
      if(!eco&&length>.701)oval(u+.17*R,v+.28*R,s*(w+R*.537),R*.35,R*.3,R*.17,0xfce6bc,4)
      if(dolphin)plate(dark,[[-.372,-.002,.0],[-.428,.015,s*.119],[-.519,.016,s*.179],[-.49,.003,s*.082],[-.483,-.009,.011*s]],1,1)
      else plate(flank,[[-.315,.018,0],[-.5,s*(tiger&&s>0?.226:.144),.001],[-.424,.0,-.021]],1,1)
      if(tiger||dolphin){
         shell([[.175,-.043,s*.049,.036,.018],[.083,-.102,s*.138,.031,.014],[-.061,-.136,s*.193,.013,.009],[-.118,-.142,s*.211,.002]],dark,5,.94,1)
         if(tiger){
            for(let j=0;j<9;j++){
              const x=-.279+.076*j,a=.021+.054*sin(j*.383),z=s*(.048+.034*sin(j*.314))
              plate(dark,[[x,a,z*.783],[x+.029,a,z*.871],[x-.014,-.026,z],[x-.026,.009,z]],.765)
            }
            for(let j=0;j<5;j++)taper([.194+j*.014,.016,s*.092],[.205+j*.014,-.039,s*.082],.003,.001,coal)
         }
      }else if(angelfish){
         for(let j of [-1,1])plate(dark,[[j*.115,.179,s*.058],[j*.115+.068,.17,s*.067],[j*.115+.03,-.143,s*.069],[j*.115-.02,-.144,s*.054]])
      }else if(deep){
         for(let j=0;j<9;j++)taper([.299,-.113+j*.026,s*.077],[.342,-.1+j*.022,s*.046],.008,.001,bone)
      }
   }
   if(dolphin||tiger){
     plate(dark,[[-.131,.065,0],[-.124,.181,0],[-.078,.159,0],[.008,.073,.004]],1,1)
   }else if(deep){
     shell([[.181,.194,0,.011],[.185,.381,0,.009],[.286,.443,.033,.007],[.441,.317,.027,.006]],shade,5)
     oval(.44,.316,.027,.036,.044,.033,0x80fcdb,6,1.7,4)
   }else{
     plate(shade,[[-.197,.057,0],[-.107,.189,0],[.122,.214,.033],[.163,.096,0]],.914,1)
   }
 })
}
function seal(b,x,y,z,length,spec,heading=0,angle=0){
 const {shell,oval,plate,group,taper,r,eco}=b
 const tusks=spec==='walrus',trunk=spec==='elephant',cow=spec==='manatee',otter=spec==='otter',lion=spec==='lion'
 const skin=tusks?0x674d39:trunk?0x61544b:cow?0x626961:otter?0x513722:lion?0x85664a:0x776e59
 const light=tusks?0x988063:trunk?0x847160:cow?0xa4a18e:otter?0xcdaf85:0xb4a085
 const lifted=tusks?.137:lion?.218:trunk?.117:otter?-.027:.042
 group(x,y,z,length,angle,heading,()=>{
   const bulk=tusks?1.42:trunk?1.219:otter?.694:1
   const profile=[[-.462,-.018,.022,.023,.035],[-.376,-.023,.012,.066,.078],[-.267,-.007,.004,.112,.114],
     [-.089,0,0,.139,.139],[.066,.012,0,.147,.145],[.18,.019,0,.129,.11],[.265,.041+.357*lifted,0,.089,.077],
     [.289,.061+.802*lifted,0,.073,.066],[.347,.054+lifted,0,.081,.088],[.401,.041+lifted,0,.079,.071],[.456,.025+lifted,0,.033,.047]]
   shell(profile.map(([x,y,z,u,v])=>[x,y,z,u*bulk,v*bulk]),skin,eco?7:10,1,2,(x,c)=>c<-.44?light:skin)
   for(let s of D){
     oval(.392,.066+lifted,.066*s*bulk,.012,.012,.011,coal,5,1,1)
     oval(.426,.031+lifted,s*.034,.044,.03,.041,light,6)
     shell([[.158,-.029,s*.091,.036,.021],[.137,-.078,s*.121,.039,.024],[.019,-.118,s*.167,.046,.031],[-.051,-.143,s*.195,.014,.016]],skin,6,.858,2)
     if(!cow){
       shell([[-.389,.001,.008*s,.035,.031],[-.44,-.019,.061*s,.032,.043],[-.523,-.036,.118*s,.009,.028]],skin,6,.89,2)
     }
     if(tusks){
        oval(.408,.037+lifted,.038*s,.061,.041,.056,0x8f7858,8,1,2)
        oval(.453,.066+lifted,.021*s,.018,.012,.012,0x2c2019,6)
        if(!eco)for(let j=0;j<7;j++){
          const x=.201-j*.029
          shell([[x,.051,s*.146,.005],[x+.02,.019,s*.154,.008],[x-.011,-.024,s*.157,.005]],0x7d6147,4,.713,2)
        }
        shell([[.448,.025+lifted,s*.048,.017],[.457,-.067,s*.062,.014],[.448,-.128,s*.063,.009],[.427,-.216,s*.07,.003]],0xf7dfb4,7,1.045)
        if(!eco)for(let j=0;j<10;j++){
           const u=.427+r()*.043,v=.027+lifted+r()*.021
           taper([u,v,s*(.03+r()*.033)],[u+.008,v-.039,s*(.051+r()*.029)],.0022,.0006,0xd9baa1,3)
        }
     }
   }
   oval(.465,.044+lifted,0,.018,.011,.023,coal,6)
   if(cow)oval(-.52,-.004,0,.176,.037,.138,skin,8)
   if(trunk)shell([[.435,.088+lifted,0,.047],[.484,.082+lifted,0,.051],[.504,.014+lifted,0,.039],[.486,-.013+lifted,0,.022]],skin,7,.919,2)
 })
}
function polarBear(b,x,y,z,length,heading){
 const {shell,oval,group,taper}=b
 const white=0xdcd4c1,under=0xbab5a1
 group(x,y,z,length,0,heading,()=>{
    shell([[-.481,.012,.01,.028],[-.423,.021,0,.143,.128],[-.277,.018,0,.18,.147],
      [-.101,.013,0,.179,.146],[.088,.047,0,.16,.141],[.156,.077,0,.149,.116],
      [.244,.074,0,.106,.084],[.347,.043,.0,.089,.089],[.399,.027,0,.071,.064],[.497,.011,.0,.036,.042]],white,9,.91,2)
    for(let s of D){
       for(let [u,h] of [[-.338,.038],[.121,-.026]]){
          const step=h*s
          shell([[u,.037,.097*s,.071],[u-h,-.124,.118*s,.057],[u+step,-.233,.108*s,.039],[u+step+.017,-.293,.114*s,.036]],white,6,.89,2)
          oval(u+step+.057,-.297,.114*s,.071,.032,.053,under,6)
       }
       oval(.329,.12,.056*s,.026,.034,.016,white,6)
       oval(.406,.056,.06*s,.009,.009,.008,blackEye,5)
    }
    oval(.494,.023,0,.019,.022,.036,coal,7)
 })
}
const blackEye=0x121416
function bird(b,x,y,z,length,yaw,a=0){
 const {group,oval,shell,taper,plate}=b
 group(x,y,z,length,a,yaw,()=>{
    const black=0x203240
    shell([[-.52,.036,0,.01],[-.221,.019,.0,.136,.104],[.021,.0,0,.171,.133],[.177,-.023,0,.147,.091],[.294,.014,0,.053]],black,7,.94,2,(_,c)=>c<-.117?bone:black)
    oval(.317,.063,.0,.112,.092,.101,black,7)
    taper([.361,.059,0],[.549,.049,0],.034,.005,0xe29b48,5)
    for(let s of D){
       oval(.376,.089,.077*s,.011,.011,.011,blackEye,4)
       plate(black,[[.13,.039,.051*s],[-.043,.192,.243*s],[-.421,.239,.346*s],[-.213,.031,.081*s]],1,2)
       taper([-.256,-.033,.048*s],[-.453,-.062,.089*s],.026,.013,0xdb8639,4)
    }
 })
}

function predator(b){
 const {shell,oval,taper,group,r,eco}=b
 const charcoal=0x253041,belly=0x687480
 group(-1.17,1.538,-1.602,1,.147,-.077,()=>{
   shell([[-3.565,-.014,0,.694,.67],[-2.87,.01,0,.988,.913],[-1.914,.011,0,1.061,.92],
    [-.831,.068,0,1.131,1.013],[.163,.213,0,1.007,.956],[1.272,.378,0,.861,.835],
    [1.86,.516,.0,.76,.734],[2.062,.583,.0,.664,.611],[2.164,.621,.0,.337,.49]],charcoal,12,.71,1)
   shell([[-.164,-.586,0,.368,.681],[.531,-.741,0,.279,.503],[1.482,-.845,0,.214,.271],
      [2.219,-.821,0,.093,.166]],belly,10,.794,1)
   oval(-.252,.001,.983,.086,.101,.046,0x364653,8)
   oval(-.237,.003,1.023,.046,.053,.014,0x041327,7)
   for(let s of D)for(let j=0;j<13;j++){
      const t=j/12
      taper([.671+1.312*t,-.527-t*.173,s*(.343-.167*t)],[.666+1.337*t,-.396-t*.181,s*(.373-.185*t)],.031,.008,0xd8cbb9,5,.495)
   }
   shell([[-.927,-.231,.722,.317,.24],[-1.36,-.622,.982,.273,.17],[-2.437,-.935,1.046,.045,.04]],charcoal,7,.62,1)
 })
 const mantle=0xd9945e,arm=0xa15b38
 // The mantle rises above the whale's brow. Arms curve over the head
 // and return around its lower jaw, alternating their distance to glass.
 shell([[.978,1.164,-.812,.164],[.872,1.346,-.749,.305],[.684,1.682,-.741,.347],
   [.561,2.037,-.712,.351],[.41,2.611,-.699,.301],[.204,3.071,-.724,.192],[.027,3.443,-.741,.079]],mantle,12,1.037,1)
 b.plate(0xb56644,[[.021,3.417,-.745],[-.457,3.151,-.772],[.066,2.731,-.777],[.302,2.641,-.764]])
 b.plate(0xdd8356,[[.002,3.407,-.731],[.612,3.331,-.737],[.631,2.937,-.764],[.287,2.638,-.767]])
 oval(.872,1.359,-.763,.342,.33,.369,0x916245,11,.929,1)
 oval(.828,1.34,-.431,.139,.123,.069,0xb49565,9,.96)
 oval(.832,1.332,-.381,.094,.091,.049,0x1f1914,8,.847,1)
 oval(.871,1.371,-.343,.014,.012,.011,0xe4e0be,4,.946,1)
 for(let j=0;j<10;j++){
   const q=tau*j/10,u=j/9,y0=1.264+.168*cos(q),z0=-.551+.137*sin(q)
   const y1=j<6?.367+.157*j:j<8?2.426+.324*(j-6):1.876+.877*(j-8)
   const x1=j%4===0?-.217-j*.087:2.415+.273*sin(q*.634)
   const z1=j<5?-1.72-.079*j:-1.057
   const p=[]
   const length=j===3||j===7?17:11
   for(let i=0;i<=length;i++){
      const t=i/length,theta=q+2.613*t
      const x=mix(.948+.14*cos(q),x1,t)+.614*sin(4.724*t)*sin(q)
      const y=mix(y0,y1,t)+sin(3.537*t)*(.636*cos(q)-.163*t)+.127*sin(t*7.212+q)
      const z=mix(z0,z1,t)+.314*sin(PI*t)*sin(theta)
      const rad=.081-.076*t+.012*r()
      p.push([x,y,z,rad])
      if(!eco&&j%2===1&&i>0&&i<9)oval(x,y-.439*rad,z+.686*rad,rad*.417,rad*.576,rad*.357,0xe4bf8a,5,.886)
   }
   shell(p,arm,eco?5:8,.941,1)
 }
}
function swimmer(b){
 const {shell,oval,taper,group}=b
 group(.49,1.807,-1.119,1,-.87,.084,()=>{
   const skin=0xac7754,cloth=0xe9dcb8
   shell([[-.4,0,0,.084],[-.269,.008,.0,.117,.14],[-.17,0,0,.088,.127],
    [.11,.012,0,.143,.16],[.23,.023,0,.164,.187],[.357,.024,0,.042,.061]],skin,8,.947,2)
   oval(.471,.017,0,.111,.122,.11,skin,8)
   oval(.456,.075,-.01,.127,.092,.122,0x483329,7)
   oval(.457,-.081,.029,.146,.05,.131,0x1b2626,7)
   oval(-.298,0,0,.171,.143,.171,cloth,8)
   for(let s of D){
     shell([[.17,.016,.12*s,.067],[.393,-.081,.186*s,.053],[.618,-.052,.176*s,.047],[.819,-.071,.131*s,.028]],skin,6)
     shell([[-.281,.027,.078*s,.077],[-.613,.061*s,.096*s,.078],[-.784,.129*s+.193,.116*s,.057],
       [-1.091,.421+.112*s,.128*s,.039],[-1.271,.479+.09*s,.142*s,.033]],skin,6)
   }
 })
}
function reef(b,x,y,z,size,mode=0){
 const {taper,oval,group,r,eco,plate}=b
 const hues=[0xd08b5c,0xdcac52,0xc57a6e,0xa66362,0xdb7952,0x9b6981,0x9eaa61]
 const col=hues[floor(r()*hues.length)]
 group(x,y,z,size,0,(r()-.5)*2.186,()=>{
    if(mode){
       for(let j=0;j<5;j++){
          const a=j*2.313
          const u=.437*cos(a),v=.418*sin(a),h=.29+r()*.48
          if(mode===1)oval(u,h*.41,v,.337,h*.499,.321,col,eco?4:6,.894,3)
          else{
             taper([u*.52,0,v*.52],[u,h,v],.157,.093,col,5,.899,3)
             oval(u,h,v,.096,.047,.093,0x773e47,5)
          }
       }
    }else{
      for(let i=-2;i<=2;i++){
         const x=i*.233,y=.441+.491*r(),z=.421*(r()-.5)
         taper([.0,.0,.0],[x,y,z],.083,.039,col,4,1.09,3)
         for(let s of D)if(!eco||r()>.5){
           const a=[x*.686,y*.671,z*.754],b=[x+.119*s,y+.207,z+.188*r()]
           taper(a,b,.044,.027,col,4,.919,3)
           if(!eco)taper(b,[b[0]-.041,b[1]+.173,b[2]-.047],.027,.011,col,4,1.164,3)
         }
      }
    }
 })
}
function jelly(b,x,y,z,l){
 const {oval,shell,taper,r}=b
 oval(x,y,z,.281*l,.149*l,.241*l,0xa5cacf,7,1,4)
 for(let j=0;j<7;j++){
    const X=x+.214*l*cos(j*1.342),Z=z+.169*l*sin(j*1.342)
    const line=[]
    for(let i=0;i<6;i++)line.push([X+.064*l*cos(i+j),y-.16*i*l,Z-.052*l*sin(j-i),.015*l*(1-.145*i)])
    shell(line,0x7fc1d9,4,.832,4)
 }
}
function vegetate(b,x,z,h,id){
 const {r,plate,taper,eco}=b
 const col=id===17?0x6d7a29:r()>.47?0x52783a:0x688b43
 const drift=.119*sin(x+z)
 const n=eco?3:6,w=.039+.033*r()
 for(let j=0;j<n;j++){
    const u=x+.033*j,v=z+.031*r(),a=(j-n*.5)*.027-.028
    const d=h*(.489+.532*r()),k=v+.029*r(),p=u+drift*.5+a
    plate(col,[[u,0,v],[u+w,0,v],[p+w,d*.531,k],[p,d*.483,k]],.741,3)
    plate(col,[[p,d*.483,k],[p+w,d*.531,k],[u+drift+3*a,d,v-.152]],1.061,3)
    if(id===17&&j%2===0){
       for(let sign of D){
          const e=[p+sign*.098,d*.702,k+.078*sign]
          plate(0x9ba446,[[p,d*.491,k],[p+.069,d*.574,k],e],.957,3)
       }
    }
 }
}
function terrain(b,q){
 const {r,eco,oval,plate,taper}=b
 const {id,w,h,d}=q
 const coast=aerial.includes(id),ice=icy.includes(id),coral=[7,8,15,16,22,23,26].includes(id)
 const grass=[2,4,7,10,12,14,15,17,18,20,26].includes(id)
 const pigment=ice?0xbccfdb:coast?0x92745a:coral?0xbaac79:0x83744d
 if(id===6||id===21||id===3)return
 if(id===11||id===9){
    // A single irregular ice sheet under the group. Foreground rubble
    // changes scale toward the back and disappears behind the shoulders.
    const polar=id===9,snow=polar?0xcdbb9c:0xcebb92
    const n=ceil(w*3),m=8
    const grid=[]
    for(let j=0;j<=m;j++){
       const row=[]
       for(let i=0;i<=n;i++){
          const x=w*(i/n-.5),z=-d*j/m
          const ridge=polar?.049*sin(3.629*x+z):.041*cos(1.51*x-z*.961)
          const y=.161+.012*j+ridge+.032*r()+(polar?.024:.045)+max(.0,j-5)*.021
          row.push([x,y,z])
       }
       grid.push(row)
       if(j)for(let i=0;i<n;i++){
          const a=grid[j-1][i],b0=grid[j-1][i+1]
          plate(snow,[a,b0,row[i+1],row[i]],.839+.128*r(),3)
       }
       else for(let i=0;i<n;i++)plate(0x514d45,[[row[i][0],0,0],row[i],row[i+1],[row[i+1][0],0,0]],.412)
    }
    for(let i=0;i<n;i++){
       const x=w*(i/n-.5),z=-.1-r()*.27
       if(polar&&i%3===1)oval(x,.188,z,.138,.097,.116,0x998c71,5,.749,3)
       if(i%2===1)oval(x,.277,-2.45,.62,.103+r()*.165,.346,0xd7c9a8,5,.916,3)
    }
    return
 }
 const n=ceil(.9*w)+1
 for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    const height=(.123+.172*r())*(ice?1.334:.917)
    oval(u,.025,-d*.627,.584,height,d*.45,pigment,eco?4:6,.516+r()*.347,3)
    const x=u+.162*(r()-.5),z=-.461-r()*(d-.949)
    oval(x,.119,z,.14+r()*.35,.074+.312*r(),.168+r()*.217,pigment,eco?4:6,.581+.413*r(),3)
    if(grass){
      const base=id===17?2.715:id===10?1.397:.831
      vegetate(b,u,-d*.561-.09*r(),base*r()+.432,id)
      if(!eco)vegetate(b,x,-.524-.067*r(),.747*base*r()+.117,id)
    }
    if(coral&&(j%2||!eco))reef(b,u,.153,z,.333+.784*r(),j%3)
    if(coast&&id!==22&&j%2){
       oval(u,.189,z,.549,.215+.379*r(),.537,pigment,6,.847+r()*.257,3)
    }
    if(id===14){
       const root=.427*r()+.039
       for(let s of D)shellRoot(b,u+root*s,z,r,s)
    }
 }
}
function shellRoot(b,x,z,r,s){
 b.shell([[x,3.04,z,.101],[x-.309*s,1.56,z-.021,.087],[x-.051*s,1.138,z+.084,.071],[x+.157*s,.782,z+.17,.041],[x+.229*s,.168,z+.139,.048]],0x73492b,5,.81,2)
}

function animals(b,q){
 const {id,w,h,d}=q,{r,eco}=b
 const palette=[0xcd9029,0xe5d36a,0x3377a9,0xbcb991,0x4a96ab,0xbc5650]
 const swarm=(n,form,shade,size=.712)=>{
   for(let j=0;j<n;j++){
      const x=w*.719*(r()-.5),y=(.213+.691*r())*h,z=-.493-r()*(d-.924),u=(.41+.659*r())*size
      fish(b,x,y,z,u,.247*(r()-.5),j%5===0?PI-.151:.118,shade||palette[j%palette.length],form,j>=(eco?3:6))
   }
 }
 if(id===0){
    seal(b,-1.541,.952,-1.203,2.17,'lion',.032,.086)
    seal(b,1.111,.725,-1.286,1.981,'lion',PI+.27,-.038)
    seal(b,-.731,.433,-.481,1.023,'lion',.369)
    seal(b,3.29,.671,-2.061,1.72,'lion',PI-.297,.093)
 }else if(id===1){
    for(let j=0;j<7;j++)bird(b,(j-3)*.794,.694+j*.336,-1.041-.991*r(),.584+r()*.664,j%2?PI:-.221,j%2?-.749:-.943)
 }else if(id===2){
    seal(b,.178,1.289,-1.162,1.911,'harbor',.337,.378)
    seal(b,-.54,2.108,-1.736,1.123,'harbor',PI+.176,.104)
 }else if(id===3){
    for(let [x,y,z,m,a] of [[-3.108,1.441,-1.214,2.644,.101],[-1.639,.74,-1.101,2.389,-.067],[.021,1.323,-.967,2.676,-.219],[2.448,1.611,-1.853,2.349,.071],[3.472,.758,-1.314,2.209,-.101]])fish(b,x,y,z,m,a,-.114,0x77968b,'dolphin')
    for(let j=0;j<(eco?8:13);j++)fish(b,w*.847*(r()-.5),.222+1.514*r(),-1.95-r()*.547,.511+r()*.614,.192*r(),.017,0x486665,'tuna')
    for(let j=0;j<2;j++){
       const u=j*4.122-2.893
       b.plate(0x354343,[[u-.116,1.928,-2.42],[u-.204,2.327,-2.269],[u-.297,2.414,-2.317],[u-.177,2.344,-2.295],[u+.137,1.951,-2.281]],.795)
       b.oval(u,1.904,-2.377,.447,.091,.152,0x1c3e42,6,.672)
    }
 }else if(id===4){
    seal(b,.014,2.118,-.916,1.721,'otter',PI-.073,.038)
    seal(b,.137,2.382,-1.017,.766,'otter',PI-.188,.163)
    seal(b,-.21,1.062,-1.778,1.221,'otter',.093,-.278)
 }else if(id===5){
    fish(b,-.412,1.614,-1.545,4.322,-.042,.096,0x7a8582,'tiger')
    swarm(11,'tuna',0xbb9f71,.615)
 }else if(id===6)predator(b)
 else if(id===7||id===15||id===26){
    swarm(id===7?34:17,'angel',0,.862)
    for(let i=0;i<(eco?3:8);i++)reef(b,(r()-.5)*(w-1.483),.054,-.881-r()*.194,.493+.493*r(),(i+2)%3)
    fish(b,.261,1.764,-1.669,1.691,.116,.247,0x64878a,'ray')
 }else if(id===8){
    swimmer(b);swarm(7,'tuna',0xf3bf3a,.516)
    fish(b,2.463,1.236,-1.654,1.318,.115,PI,0x44768a,'ray')
 }else if(id===9){
    polarBear(b,-.496,1.118,-1.474,2.942,-.753)
    seal(b,1.797,.456,-.771,1.298,'harbor',PI+.377,-.066)
 }else if(id===10)swarm(12,'angel',0,.478)
 else if(id===11){
    for(let [x,y,z,m,a,t] of [[-5.397,.768,-1.608,3.684,.034,.07],[-2.018,.728,-1.536,3.312,PI+.145,.091],[.006,.577,-1.114,2.227,.162,-.048],[2.563,.804,-1.64,2.852,-1.49,.354],[5.428,.682,-1.492,2.819,PI+.152,.031]])seal(b,x,y,z,m,'walrus',a,t)
    seal(b,-4.368,.459,-.481,1.499,'walrus',.321,.024)
    seal(b,-2.737,.409,-.622,1.354,'walrus',PI+.117,.041)
 }else if(id===12){
    seal(b,-.466,1.659,-1.226,3.364,'manatee',.291,-.029)
    seal(b,1.442,.911,-1.881,1.747,'manatee',.19,-.277)
 }else if(id===13){
    seal(b,-1.074,.97,-1.419,3.674,'elephant',.159,.193)
    seal(b,2.17,.697,-1.176,2.197,'elephant',PI+.244,.014)
    seal(b,-3.493,.571,-1.793,1.752,'elephant',.127,.053)
 }else if(id===14||id===20)swarm(14,'tuna',0x6e9ba4,.566)
 else if(id===16||id===21){
    for(let i=0;i<6;i++)jelly(b,(i-2.5)*.891,1.679+.814*r(),-1.376,.582+.743*r())
    fish(b,.137,.918,-.674,1.304,.047,-.277,0x5b4236,'angler')
 }else if(id===17||id===18||id===25){
    swarm(17,'tuna',0x7395a3,id===17?.718:.976)
    if(id===25)fish(b,-.416,1.334,-.882,3.371,-.024,.131,0x49738a,'tiger')
 }else if(id===19){
    seal(b,.366,1.379,-.996,2.236,'harbor',PI+.187,-.258)
    for(let j=0;j<4;j++)bird(b,.871*j-1.682,1.471+r(),-1.342,.791,-.15,.265)
 }else if(id===22){
    for(let j=0;j<5;j++)bird(b,(j-2)*1.151,1.223+r()*.921,-1.247,.626+r()*.542,PI,.171)
 }else if(id===23)fish(b,.0,1.569,-1.107,2.491,.123,.039,0x839f86,'ray')
}
function build(k,g,shared){
 const map=paintings(k),m=materials(k,map,shared)
 const {habitats,LINER}=shared
 k.phases(...habitats.map(q=>function marineWindow(){
    const {id,x,y,z,w,h,d,a}=q
    k.group(x,y,z,a,()=>{
       backdrop(k,m.scene,q)
       if(id>=14&&id<=21)backdrop(k,m.scene,q,true)
       // The curved painting, side returns, sill and cap seal the public
       // view even at grazing angles. Keep the clear rail free in front.
       g.X(0,-.064,-d*.5,w+.183,.13,d+.011,0x726854,LINER)
       g.X(0,h+.054,-d*.5,w+.127,.12,d+.027,0x102630,LINER)
       for(let s of D)g.X(w*.5*s,h*.5,-d*.504,.074,h+.071,d,0x20303a,LINER)
       const b=sculpt(k,m.sea,id,id===6?1.175:1.124,id)
       terrain(b,q);animals(b,q);b.finish()
    })
 }))
}
window.AmnhReefs={build,sculpt,fish,bird,seal,polarBear,reef,materials}
})()
