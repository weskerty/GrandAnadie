'use strict'
// Michael Friedsam Memorial Carousel. The frame is centred on the
// octagonal brick pavilion with +Z pointing towards the ticket windows.
// Survey, references and interpretation notes in research/friedsam.md.
;(()=>{
 const {PI:pi,abs,sin,cos,sqrt,floor,max,min,hypot,atan2,pow}=Math
 const tau=pi*2,half=pi*.5,S=[-1,1],step=pi/4,corner=Math.tan(pi/8)
 const clamp=(v,l=0,h=1)=>max(l,min(v,h)),mix=(a,b,v)=>a+(b-a)*v
 const smooth=t=>(t=clamp(t),t*t*(3-2*t))
 const X=-972.37537904,Z=-5613.14182447,A=.638746573139,C=cos(A),D=sin(A)
 const W=11.19,H=.558,deck=.269,radius=7.62
 const gate=[-2.682,9.328],bins=['1083826']
 const world=(u,v)=>[X+C*u+D*v,Z+C*v-D*u]
 const local=(x,z)=>[C*(x-X)-D*(z-Z),D*(x-X)+C*(z-Z)]
 let terrain=()=>0,grade=19.028
 const height=(x,z)=>terrain(...world(x,z))-grade
 const axis=(u,v,a)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a)]
 const oct=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*Math.SQRT1_2)
 const green=0x407365,verdigris=0x58877a,slate=0x51635d,iron=0x26302e,black=0x171617,brass=0xb57e36,chrome=0xa8aca1
 const ivory=0xe8dfc4,cream=0xf1dfbb,stone=0xbfb3a1,grit=0xa19a8e,brick=0x86463b,joint=0x68443d
 const red=0xb72926,garnet=0x7c201e,clay=0x832e21,crimson=0xcf3026,sky=0x66a7ba,gold=0xd9a742,navy=0x253f62
 const tide=0x377480,honey=0xf3cf79,teal=0x149484,pine=0x176947,ore=0x403633,walnut=0x592e21
 const plazaLine=[
   [10.96,-5.21,6.61],[14.38,-5.41,6.52],[16.87,-5.21,6.28],[17.74,-5.036,5.85],[18.851,-4.2,5.194],
   [20.32,-3.663,4.764],[21.84,-3.562,4.703],[23.128,-3.846,4.89],[24.307,-4.19,5.05],[26.82,-4.745,5.22]
 ]
 function apronEdge(z){
   if(z<10.96||z>26.82)return null
   for(let i=1;i<plazaLine.length;i++){
      const [q,l,r]=plazaLine[i-1],[Z,L,R]=plazaLine[i]
      if(z<=Z){
         const t=(z-q)/(Z-q)
         return [mix(l,L,t),mix(r,R,t)]
      }
   }
 }
 const endAt=x=>24.783-.224*x
 const apron=(x,z)=>{const e=apronEdge(z);return !!e&&x>e[0]&&x<e[1]&&z<=endAt(x)}
 const slope=(x,z)=>z<12.92?H:mix(H,height(x,z)+.034,smooth((z-12.92)/(endAt(x)-12.92)))
 function walk(x,z){
   if(abs(x)>13.8||z< -13.8||z>26.82)return
   if(apron(x,z))return slope(x,z)
   const q=oct(x,z)
   if(q<=11.356)return H
 }
 function maskTree(x,z){
   return abs(x+964.8106)<.31&&abs(z+5599.5801)<.31
 }
 function maskFurniture(x,z){
   if(abs(x-X)>23||abs(z-Z)>28)return false
   const [u,v]=local(x,z)
   return oct(u,v)<12.18||apron(u,v)
 }
 function block(x,z){
   if(abs(x)>14||z< -14||z>27)return false
   const r=hypot(x,z),q=oct(x,z)
   if(r<8.031)return true
   if(abs(x)<1.212&&z>10.661&&z<12.846)return true
   if(z>11.161&&z<12.692&&abs(x-3.379-.305*(z-11.891))<.148)return true
   if(q>10.661&&q<11.431&&!(z>10.66&&abs(abs(x)-2.604)<.788))return true
   if(z>=12.48&&z<19.194){
      const [l,r]=apronEdge(z)
      if(abs(x-l)<.178||abs(x-r)<.178)return true
   }
   return false
 }
 // The restoration inventory records 52 leapers, five fixed steeds
 // and two coaches. The original riders outside each coach are fixed.
 const stand=new Set([0,1,2,32,33])
 const bays=Array.from({length:61},(_,i)=>{
    const row=i%4,lane=floor(i/4),coach=i===28||i===29||i>=59
    const a=(coach?(i<30?7:15):lane)*tau/16+(coach?0:[0,.012,.024,.036][row])-.253
    const r=coach?(i===28||i===60?6.748:6.037):[6.907,5.856,4.856,3.903][row]
    const s=coach?1:[1,.923,.805,.705][row],fixed=stand.has(i)
    const phase=coach||fixed?-1:(lane+row*2)%4
    const h=coach?.625:(fixed?1.189:1.288)*s
    return {i,row,a,r,phase,s,h,coach,fixed}
 })
 function angle(t){
    // Four turns, three seconds at either end to pick up speed,
    // and an eight-second station dwell.
    const u=((t+9)%104+104)%104-8
    const v=u<=0?0:u<3?u*u/6:u>93?93-(96-u)**2/6:u-1.5
    return tau*4*v/93
 }
 const rise=(a,p)=>p<0?0:.157*sin(6*a+half*p)
 function rideAt(t,i=0){
    const b=bays[clamp(i|0,0,60)],m=angle(t),a=b.a+m,x=b.coach?-.31:-.108*b.s
    const z=b.r+(b.coach?0:.141*b.s)
    const y=b.h+rise(m,b.phase)+(b.coach?.819:.912)
    return {x:x*cos(a)+z*sin(a),z:z*cos(a)-x*sin(a),eye:H+deck+y,yaw:half-a,angle:a}
 }
 // Only the matrices of the mounted figures change. The rider and
 // rendered carving sample the very same phase and radial offsets.
 function prepareView(group,eye,site){
    const state=group?.userData?.friedsam
    if(!state||abs(eye.x-X)>143||abs(eye.z-Z)>143||eye.y>117)return
    const t=state.time.value
    if(t===state.stamp)return
    state.stamp=t
    const a=angle(t),u=cos(a),v=sin(a)
    state.gear.value.set(sin(a+site.b.ry-.253),cos(a+site.b.ry-.253))
    for(const o of group.children){
       const mounts=o.userData.friedsamMounts
       if(mounts){
          const m=o.instanceMatrix
          for(let j=0;j<mounts.length;j++)m.array[j*16+13]=mounts[j].h+rise(a,mounts[j].phase)
          m.needsUpdate=true
          o.matrix.makeRotationY(site.b.ry+a).setPosition(site.b.x,site.Y+H+deck,site.b.z)
       }else if(o.material?.userData?.friedsamWheel){
          const {x,z}=site.b
          o.matrix.makeRotationY(a).setPosition(x*(1-u)-z*v,0,z*(1-u)+x*v)
       }else continue
       o.matrixWorldNeedsUpdate=true
    }
 }
 function build(k,b,lod=0){
   const {T,group:G,box,rod,sphere}=k,phase=k.phases||(fn=>fn())
   const near=lod===0,far=lod>1,eco=!!k.eco
   const cache=k.shared.friedsam||={}
   const mat=(key,options={})=>cache[key]||=new T.MeshStandardMaterial({side:T.DoubleSide,...options})
   const flat=(key,options={})=>cache[key]||=new T.MeshBasicMaterial({side:T.DoubleSide,...options})
   function moves(m){
     m.userData.friedsamWheel=true;m.userData.noShadow=true;k.inMotion?.(m)
     return m
   }
   if(near)cache.gear||={value:new T.Vector2(D,C)}
   const shell=near?mat('shell',{vertexColors:true,roughness:.756}):null
   const metal=near?mat('metal',{vertexColors:true,roughness:.383,metalness:.318}):null
   const wheel=near?moves(mat('wheel',{vertexColors:true,roughness:.491,metalness:.154})):null
   const bright=near?moves(flat('bulbs',{color:new T.Color(5.71,2.34,.712)})):null
   if(near)k.parent.userData.friedsam={time:k.time||{value:0},stamp:-1,gear:cache.gear}
   const colour=new T.Color(),tints=new Map()
   function tint(t){
      if(tints.has(t))return tints.get(t)
      const v=colour.setHex(t).toArray();tints.set(t,v);return v
   }
   const unit=new T.BoxGeometry(),pin=new T.CylinderGeometry(1,1,1,6),orb=new T.SphereGeometry(1,7,5)
   const lamp=new T.OctahedronGeometry(1,0),M=new T.Matrix4(),V=new T.Vector3(),U=new T.Vector3()
   const up=new T.Vector3(0,1,0),rot=new T.Quaternion(),E=new T.Euler()
   function token(g,x,y,z,w,h,d,col,m,ry=0,rx=0,rz=0){
      if(!m){m=col}
      else if(m.vertexColors){
         const a=g.userData.tints??=new Map()
         let attr=a.get(col)
         if(!attr){
            const f=new Float32Array(g.attributes.position.count*3),c=tint(col)
            for(let i=0;i<f.length;i+=3){f[i]=c[0];f[i+1]=c[1];f[i+2]=c[2]}
            a.set(col,attr=new T.BufferAttribute(f,3))
         }
         g.setAttribute('color',attr)
      }
      M.compose(V.set(x,y,z),rot.setFromEuler(E.set(rx,ry,rz,'YXZ')),U.set(w,h,d))
      k.add(g,m,M)
   }
   const B=(...a)=>token(unit,...a)
   const dot=(...a)=>token(orb,...a)
   function bar(x,y,z,X,Y,Z,r,col,m){
      const h=hypot(X-x,Y-y,Z-z)
      if(h<.0005)return
      E.setFromQuaternion(rot.setFromUnitVectors(up,V.set(X-x,Y-y,Z-z).normalize()),'YXZ')
      token(pin,(x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r,col,m,E.y,E.x,E.z)
   }
   function geo(P,I,m,uv,C){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
      g.setIndex(I);g.computeVertexNormals()
      k.add(g,m);g.dispose()
   }
   function quad(a,b,c,d,m,uv,col){
      const v=col&&tint(col)
      geo([...a,...b,...c,...d],[0,1,2,0,2,3],m,uv,v?[...v,...v,...v,...v]:null)
   }
   function strip(x,y,z,w,h,m,uv,col){
      quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],m,uv,col)
   }
   function ring(profile,n,m,col){
      const P=[],I=[],C=[],len=profile.length,c=col?tint(col):null
      for(let i=0;i<n;i++){
        const a=i*tau/n
        for(let j=0;j<len;j++){
           const [r,h,l=1]=profile[j],u=P.length/3
           P.push(r*sin(a),h,r*cos(a))
           if(c)C.push(c[0]*l,c[1]*l,c[2]*l)
           if(j>0){const v=(u+len)%(len*n);I.push(u-1,v-1,u,v-1,v,u)}
        }
      }
      geo(P,I,m,null,c?C:null)
   }
   let wall,shingle,flags,stoneFloor,painted,walnutFloor
   function swatch(key,w,h,repeatX,repeatY,paint,roughness,noise,seed,relief,ride=false){
      if(cache[key])return cache[key]
      const tex=k.tex(w,h,g=>{
        paint(g)
        if(noise){
          const im=g.getImageData(0,0,w,h),a=im.data,R=k.rng(seed)
          for(let v=0;v<h;v+=56)phase(function pigment(){
            const stop=w*min(v+56,h)*4
            for(let u=v*w*4;u<stop;u+=4){
               const q=(R()+R()-1)*noise
               a[u]+=q;a[u+1]+=q;a[u+2]+=q
            }
            if(stop===a.length)g.putImageData(im,0,0)
          })
        }
      },true)
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.repeat.set(repeatX,repeatY)
      const material=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness,
        bumpMap:relief?tex:null,bumpScale:relief||0,vertexColors:ride})
      if(ride)moves(material)
      phase(function publish(){cache[key]=material})
      return material
   }
   function masonry(){
      // Lime brick string courses cross the running bond every ten
      // courses. The two narrow courses tuck under the arched soffits.
      wall=swatch('masonry',512,384,1/2.599,1/1.512,g=>{
         const r=k.rng(721401)
         g.fillStyle='#998776';g.fillRect(0,0,512,384)
         const light=['#d7c99c','#cfbe98','#d0c29d','#dbcb9e','#d8c9a1']
         const earth=['#7c3728','#8a4132','#93493d','#823525','#914135','#9a4435','#8d3a2c','#924632','#973e33','#833827','#8a4137']
         for(let j=0;j<20;j++){
            const pale=j%10>=8
            for(let i=-1;i<12;i++){
               const x=(i+(j%2)*.5)*512/12,y=384-(j+1)*19.2
               const col=pale?light:earth,u=x+1,v=y+1.1,w=40.78,h=17.1
               g.fillStyle='#594c3e';g.fillRect(u-.167,v+.251,w+.659,h+.81)
               g.fillStyle=col[floor(r()*col.length)];g.fillRect(u,v,w,h)
               g.fillStyle='#fff2de3f';g.fillRect(u,v,w,1.091)
               g.fillStyle='#200e0733';g.fillRect(u,v+h-1.18,w,1.01)
               for(let k=0;k<4;k++){
                  g.fillStyle=k%2?'#f1cfa716':'#15070814';g.fillRect(u+r()*32,v+r()*13,1+r()*6,1+r()*3)
               }
            }
         }
         for(let i=0;i<66;i++){
           const y=r()*384
           g.fillStyle='#2c17100b';g.fillRect(r()*512,y,2+r()*9,r()*97)
         }
      },.849,31,671190,.021)
   }
   function slatework(){
      shingle=swatch('slates',432,384,1/2.83,1/2.346,g=>{
        const r=k.rng(506128)
        g.fillStyle='#3c3e36';g.fillRect(0,0,432,384)
        for(let j=0;j<12;j++)for(let i=-1;i<10;i++){
          const x=(i+.5*(j%2))*43.2,y=j*32
          const grad=g.createLinearGradient(0,y,0,y+32)
          grad.addColorStop(0,'#565852')
          grad.addColorStop(.611,['#7b7b70','#8e8d82','#79796c','#888478','#827f70'][floor(r()*5)])
          grad.addColorStop(.995,'#797364')
          g.fillStyle=grad;g.fillRect(x+.6,y+.57,42.25,30.52)
          g.fillStyle='#aea998';g.fillRect(x+.92,y+30.265,41.434,.91)
          g.fillStyle='#675b4d3c';g.fillRect(x+4+r()*21,y,1+r()*14,14+r()*15)
        }
      },.895,35,18711,.033)
   }
   function paving(){
      flags=swatch('hex',444,512,1/1.66277,1/1.92,g=>{
        // Stagger the frame of every other course so the inset
        // hexagons tile through the forecourt widening at the gate.
        const r=k.rng(72261)
        g.fillStyle='#7e7368';g.fillRect(0,0,444,512)
        for(let i=-1;i<9;i++)for(let j=-1;j<13;j++){
           const x=55.5*(i+(j%2)*.5),y=j*512/12
           const fill=['#b0aaa3','#bab0a6','#b9b1a5','#9f9992','#aaaaa6','#b7b3ac','#ad9b8f']
           const tile=(i+2*j+30)%2===0?(r()>.5?'#746d66':'#7b7268'):fill[floor(r()*fill.length)]
           g.fillStyle=tile;g.strokeStyle='#7d736e';g.lineWidth=1.3
           g.beginPath()
           for(let k=0;k<6;k++)g.lineTo(x+31.77*sin(k*pi/3),y+28.475*cos(k*pi/3))
           g.closePath();g.fill();g.stroke()
           g.strokeStyle='#fbefdca1';g.beginPath();g.moveTo(x-26.5,y-13)
           g.lineTo(x,y-27);g.lineTo(x+26.5,y-13);g.stroke()
        }
      },.88,33,16399,.012)
      flags.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 pos=vec2(vMapUv.x*1.66277,vMapUv.y*1.92);
         float d=abs(abs(pos.x)-2.584);
         float band=1.-smoothstep(.623,.653,d);
         float flag=1.-smoothstep(.239,.264,d);
         float j=1.-smoothstep(.03,.054,abs(fract(pos.y/.931)-.5));
         float m=.46+.06*sin(19.*floor(pos.y/.931))-.077*j;
         float railDist=min(abs(pos.x+5.443-.441*smoothstep(14.,17.92,-pos.y)),abs(pos.x-6.491+.447*smoothstep(14.,17.92,-pos.y)));
         float nearGate=1.-smoothstep(16.2,18.74,-pos.y);
         float boothDist=length(max(abs(pos+vec2(0.,11.684))-vec2(.774,.712),vec2(0.)));
         float shadeCp=(.26+.16*(1.-smoothstep(.06,.51,railDist)))*nearGate*(1.-smoothstep(.047,1.876,railDist));
         shadeCp+=.44*(1.-smoothstep(.07,1.21,boothDist))+.24*(1.-smoothstep(11.33,13.04,-pos.y));
         vec2 grainCp=pos*1.616;
         float weft=(.231+.127*cos(1.213*grainCp.x+.674*sin(grainCp.y*.675)));
         float discolour=.711+.118*sin(1.14*pos.y+1.71*sin(pos.x*.829))+.27*weft;
         outgoingLight*=mix(vec3(.729,.738,.753),vec3(.626,.337,.258),band);
         outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.46,2.814,3.756)*(.32+m)/max(.45,1.09*diffuseColor.r+.586),flag*.939);
         outgoingLight*=discolour*(1.-min(shadeCp,.69));
         #include <opaque_fragment>
      `)
      flags.customProgramCacheKey=()=>'friedsam-paving-2'
   }
   function pavement(){
      const p=[],idx=[],uv=[]
      for(let j=0;j<=25;j++){
         const z0=11.356+(26.82-11.356)*j/25,e=apronEdge(z0)
         for(let i=0;i<=14;i++){
           const x=mix(e[0],e[1],i/14)
           const z=mix(11.356,endAt(x),j/25),y=slope(x,z),u=p.length/3
           p.push(x,y,z);uv.push(x,-z)
           if(i&&j)idx.push(u-16,u-1,u,u-16,u,u-15)
         }
      }
      geo(p,idx,far?0xaaa299:flags,uv)
      if(far)return
      // Thin face blocks at the lower edge can meet the road, but never
      // leave the surface floating above the original terrain.
      for(let s of S){
        for(let j=1;j<=25;j++){
          const a=((j-1)*15+(s<0?0:14))*3
          const l=p.slice(a,a+3),r=p.slice(a+45,a+48)
          const q=[l[0],height(l[0],l[2])-.13,l[2]],t=[r[0],height(r[0],r[2])-.13,r[2]]
          quad(l,r,t,q,grit)
          if(j>=20)continue
          const f=.637,x=l[0]+s*.031,z=l[2],X=r[0]+s*.031,Z=r[2]
          bar(x,l[1]+f,z,X,r[1]+f,Z,.024,iron,metal)
          bar(x,l[1]+.12,z,X,r[1]+.12,Z,.014,iron,metal)
          if(near){
             const n=max(2,Math.round(hypot(x-X,z-Z)*6.5))
             for(let i=0;i<n;i++){
                const t=i/n,u=mix(x,X,t),v=mix(z,Z,t),y=mix(l[1],r[1],t)
                bar(u,y+.096,v,u,y+.693,v,i?.009:.015,iron,metal)
                if(!i)dot(u,y+.673,v,.028,.036,.028,black,metal)
             }
          }
        }
      }
      const u=p.length-45,v=p.length-3
      quad(p.slice(u,u+3),p.slice(v),[p[v],p[v+1]-.14,p[v+2]],[p[u],p[u+1]-.14,p[u+2]],grit)
   }
   function deckGrain(){
      if(!near)return
      walnutFloor=swatch('planks',384,384,1/1.21,1/1.58,g=>{
         const r=k.rng(86261)
         g.fillStyle='#574e45';g.fillRect(0,0,384,384)
         for(let j=0;j<14;j++){
            const x=j*384/14
            g.fillStyle=['#88827c','#8f8b83','#908982','#85827e','#8c8680'][floor(r()*5)]
            g.fillRect(x+1,0,26.124,384)
            for(let q=0;q<36;q++){
               g.fillStyle=q%2?'#4d332917':'#eee4d819'
               g.fillRect(x+r()*26,r()*384,.66+r(),8+r()*106)
            }
            g.fillStyle='#53483e';g.fillRect(x+1.6,j%3*106+66,24.7,.8)
         }
      },.671,26,682871,.014,true)
   }
   const R=W+.166,inner=W-.411
   // A bevelled octagonal granite base runs continuously under the
   // building. End the slab exactly where the approach pavers begin.
   function terrazzo(){
      // Saw-cuts are metric and derivative-filtered. The old millimetre
      // boxes broke up under the changing depth across an entire turn.
      stoneFloor=swatch('terrazzo',256,256,1/2.8,1/2.8,g=>{
        const r=k.rng(325144)
        g.fillStyle='#eee9e2';g.fillRect(0,0,256,256)
        for(let i=0;i<950;i++){
           const x=r()*256,y=r()*256,w=.27+r()*1.8
           g.fillStyle=i%3?'#503c2a34':'#fffffcc2'
           g.fillRect(x,y,w,w*(.43+r()*.61))
        }
      },.856,31,25301,.011)
      stoneFloor.vertexColors=true
      stoneFloor.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 cp=abs(vMapUv*2.8);
         vec2 face=vec2(max(cp.x,cp.y),min(cp.x,cp.y));
         vec2 diag=vec2(face.x+face.y,face.x-face.y)*.70710678;
         if(diag.x>face.x)face=diag;
         float dcp=min(abs(face.x-10.301),abs(fract(face.y/1.2+.5)-.5)*1.2);
         float wcp=max(.001,.61*length(fwidth(cp)));
         float ucp=(1.-smoothstep(.001,.006+wcp,dcp))*.008/(.008+wcp);
         float ncp=fract(sin(dot(floor(face*vec2(.0971,.8333)+vec2(0.,.5)),vec2(56.448,71.243)))*741.72);
         float rimcp=1.-smoothstep(7.631,7.859,length(cp));
         float oldcp=1.-smoothstep(.006,.13,dcp);
         outgoingLight*=vec3(.883,.861,.804)*(.97+.074*ncp)*(1.-.59*ucp-.086*oldcp-.27*rimcp);
         #include <opaque_fragment>
      `)
      stoneFloor.customProgramCacheKey=()=>'friedsam-terrazzo-1'
   }
   function podium(){
      const P=[],I=[],C=[],uv=[]
      const n=near?40:8
      function vertex(x,y,z,col,f){
         const c=tint(col);P.push(x,y,z);uv.push(x,z);C.push(c[0]*f,c[1]*f,c[2]*f)
      }
      for(let j=0;j<n;j++){
         const a=tau*j/n,s=sin(a),c=cos(a),d=1/oct(s,c),q=(j+1)%n
         const radii=[[.201,0,.24],[7.51,0,.3],[7.77,0,.696],[8.784,0,.97],[inner-.044,0,.626],[R,0,.632],[R,-.114,.71],[R-.11,-.136,.733],[R-.11,-1.546,.36]]
         const b=P.length/3,len=radii.length
         for(let i=0;i<len;i++){
            const [r,y,f]=radii[i],m=i<4?1:d
            vertex(s*r*m,y,c*r*m,i<5?0xbcb7ac:stone,f)
            if(i){const k=b+i,v=q*len+i;I.push(k-1,k,v,v,v-1,k-1)}
         }
      }
      geo(P,I,near?stoneFloor:grit,near?uv:null,near?C:null)
   }
   function fillet(r,y,R,Y,col){
      quad([-r*corner,y,r],[r*corner,y,r],[R*corner,Y,R],[-R*corner,Y,R],col)
   }
   function masonryQuad(x,z,a,y,b,h){
      if(far)return
      const t=y-.526,u=h-.526
      quad([x,y,z],[a,y,z],[b,h,z],[x,h,z],wall,[x,t,a,t,b,u,x,u])
   }
   const darkGlass=near?mat('glass',{color:0x29443f,roughness:.254,metalness:.27}):null
   function pier(j,l,r){
      const start=l< -4.55,end=r>4.55
      const a=start?-inner*corner:l,b=end?inner*corner:r
      if(far){
         box((l+r)*.5,2.157,W-.199,r-l,4.314,.398,brick);return
      }
      for(const [x,X,z] of [[l,r,W],[a,b,inner]]){
         quad([x,0,z],[X,0,z],[X,.54,z],[x,.54,z],near?shell:stone,null,near?stone:null)
         masonryQuad(x,z,X,.54,X,4.342)
         if(near)box((x+X)*.5,.543,z,X-x,.057,.057,0xd6c8ac)
      }
      for(const x of [l,r])if(abs(x)<4.55){
         quad([x,0,inner],[x,0,W],[x,.54,W],[x,.54,inner],near?shell:grit,null,near?grit:null)
         quad([x,.54,inner],[x,.54,W],[x,4.286,W],[x,4.286,inner],wall,
            [0,0,.411,0,.411,3.746,0,3.746])
      }
   }
   function arch(cx,d,h,rise,entrance=false){
      const n=near?(entrance?17:47):(entrance?7:13)
      const m=entrance?.246:.122,top=entrance?3.872:3.516
      if(far){
         box(cx,(4.336+h)*.5,W-.208,d*2,4.336-h,.415,brick)
         box(cx,h*.5,W-.417,d*2,h,.024,0x27201c)
         return
      }
      const p=(i,z,delta=0)=>{
         const u=i*2/n-1
         return [cx+(d+delta)*u,h+rise*(1-u*u),z]
      }
      const q=(i,z,k=0)=>[cx+(d+m)*(i*2/n-1)+k,top,z]
      for(let i=0;i<n;i++){
         const a=p(i,W),b=p(i+1,W),A=p(i,inner),B=p(i+1,inner)
         const x=i/(n*.5)-1,f=entrance?.006:.007
         const t=i===0?[cx-d,4.342,W]:[a[0],4.342,W]
         quad(a,b,[b[0],4.342,W],t,wall,[a[0],a[1]-.526,b[0],b[1]-.526,b[0],3.816,a[0],3.816])
         if(!near)continue
         quad(A,B,[B[0],4.342,inner],[A[0],4.342,inner],wall,
            [A[0],A[1]-.526,B[0],B[1]-.526,B[0],3.816,A[0],3.816])
         quad(A,a,b,B,shell,null,0x684e41)
         const key=(i===floor(n/2))||(i===floor(n/2)-1)||(i===floor(n/2)+1)
         const pale=key||i%4!==3
         const col=(pale?[ivory,0xd9c69f,0xccb995,0xdcc9a2]:[brick,0x9b4d35,0x8d4832,0x894735])[i%4]
         const u=p(i,W+.021),v=p(i+1,W+.021)
         u[0]+=f;v[0]-=f
         quad(u,v,q(i+1,W+.021,-f),q(i,W+.021,f),col)
      }
      if(!near)return
      for(const s of S){
        box(cx+s*(d-.027),h*.49,W-.209,.048,h*.98,.301,iron)
        bar(cx+s*(d-.027),.015,W-.038,cx+s*(d-.027),h,W-.038,.028,black)
      }
      if(entrance){
         box(cx,2.963,W-.109,1.87,.27,.119,iron)
         box(cx,2.97,W-.035,1.29,.242,.041,0x794332)
         placard(cx,2.968,W-.011,1.24,.235,cx<0?0:1)
         bar(cx-.95,2.828,W-.089,cx+.95,2.828,W-.089,.023,black)
      }
   }
   function archway(j){
      const d=W*corner
      if(j===0){
        const u=2.604,e=.938
        for(const [l,r] of [[-d,-u-e],[-u+e,u-e],[u+e,d]])pier(j,l,r)
        for(const sign of S)arch(sign*u,e,3.121,.203,true)
      }else{
         const m=j===4?2.715:3.218
         pier(j,-d,-m);pier(j,m,d)
         arch(0,m,2.773,.344)
         if(near){
            gateIron(j,m)
            if(j===4||j===3)rearGlazing(m)
         }
      }
      for(const [r,y,t,h,col] of [[W,4.29,W+.057,4.363,cream],[W+.057,4.363,W+.075,4.471,ivory],
           [W+.075,4.471,W+.291,4.543,stone],[W+.291,4.543,W+.474,4.571,slate],[W+.474,4.571,W+.5,4.718,0x27423e]]){
         if(near||h>4.47)fillet(r,y,t,h,col)
      }
      if(near){
         const x=W*corner-.074
         bar(x,.09,W+.053,x,4.581,W+.053,.052,iron,metal)
         for(let i=0;i<6;i++){
            const y=.546+i*.756
            bar(x,y-.107,W+.053,x,y+.484,W+.053,.054,0x754035,metal)
            bar(x,y+.485,W+.053,x,y+.609,W+.053,.055,ivory,metal)
            if(i%2===0){
               bar(x,y+.492,W+.053,x,y+.554,W+.053,.067,stone,metal)
               box(x,y+.523,W+.034,.196,.046,.062,0xad9b83)
            }
         }
         bar(x,4.452,W+.053,x,4.612,W+.342,.057,iron,metal)
         bar(x,.161,W+.053,x,.06,W+.267,.054,iron,metal)
      }
   }
   function rearGlazing(m){
      const z=inner+.117
      box(0,1.615,z,2*m-.042,2.906,.049,darkGlass)
      for(let i=-7;i<=7;i++)box(i*(m-.074)/7,1.661,z-.031,.031,2.851,.064,stone)
      for(let i=0;i<8;i++)box(0,.236+.396*i,z-.038,m*2,.026,.074,stone)
      box(0,.148,z,2*m,.296,.208,cream)
   }
   function gateIron(j,m){
      const z=W-.051
      const n=near?Math.ceil(m/.064):19
      for(let i=-n+1;i<n;i++)for(const [y,h]of [[.08,.726],[.947,1.151]]){
         const x=i*m/n
         if(abs(x-Math.round(x/(m*.241))*m*.241)<.042)continue
         bar(x,y,z,x,y+h,z,.011,iron,metal)
      }
      for(let y of [.082,.774,.966,2.096])box(0,y,z,2*m,.034,.041,iron)
      for(let i=-4;i<=4;i++)box(i*m*.241,1.132,z,.039,2.193,.063,iron)
      // A narrow procession of enamel horses runs along the rail.
      for(let i=-9;i<=9;i++){
          const x=i*m*.102
          if(i%2!==0||!eco){
             placard(x,.874,z+.026,.286,.182,i%2?5:4)
             placard(-x,.874,z-.026,.286,.182,i%2?5:4,pi)
          }
      }
   }
   function roofFacet(){
      const e=W+.514,b=4.94
      const m=far?0x756e62:shingle
      function tile(r,y,R,Y){
         const a=r*corner,d=R*corner,t=hypot(r-R,Y-y)
         quad([-a,y,r],[a,y,r],[d,Y,R],[-d,Y,R],m,[-a,0,a,0,d,t,-d,t])
      }
      tile(e,4.717,b,6.898)
      tile(5.264,8.419,.521,9.953)
      fillet(b,6.883,b,7.137,brick)
      fillet(b,7.137,b,8.247,far?stone:0x7c7566)
      fillet(b,8.247,5.247,8.283,cream)
      fillet(5.247,8.283,5.264,8.422,slate)
      if(far)return
      const c=b*corner
      for(let i=-1;i<=1;i++){
         const x=i*c*.653
         box(x,7.662,b+.021,1.224,.938,.045,0x555041)
         for(let n=0;n<(near?13:6);n++){
            const h=near?.069:.145
            box(x,7.241+n*h,b+.054,1.222,h*.941,.051,0x817b6c,0,-.522)
         }
      }
      for(let s of S)for(let x of [c-.067,.674])box(x*s,7.667,b+.051,.108,1.248,.18,ivory)
      for(let y of [7.141,8.171])box(0,y,b+.073,2*c,.109,.112,cream)
      bar(e*corner,4.731,e,b*corner,6.912,b,.043,slate,metal)
      bar(5.261*corner,8.423,5.261,.501*corner,9.962,.501,.037,slate,metal)
      if(!near)return
      // White painted underside, with structural beams in umber.
      fillet(b-.125,8.284,b-.125,6.625,0x817a6e)
      const q=e*corner,t=b*corner
      quad([-q,4.546,e],[q,4.546,e],[t,6.739,b],[-t,6.739,b],shell,null,0xbeb59e)
      quad([-2.145,8.212,5.176],[2.145,8.212,5.176],[.064,9.884,.155],[-.064,9.884,.155],shell,null,0xc5bfaf)
      for(let i=0;i<=8;i++){
         const f=(2*i/8-1)*corner
         if(i===8)continue
         const r=i?.044:.111
         bar(f*11.043,4.663,11.043,f*b,6.663,b,r,i?0xaeab99:0x51483f,shell)
      }
      for(let i=1;i<24;i++){
         const s=i/24,r=mix(e,b,s)
         box(0,mix(4.546,6.739,s)-.011,r,2*r*corner,.024,.012,0x938d7b,0,-.31)
      }
      bar(-4.537,4.423,10.851,4.537,4.423,10.851,.19,0x59443c,shell)
      bar(0,4.451,10.859,0,6.416,4.709,.145,0x725444,shell)
      box(0,4.376,10.749,8.977,.234,.227,0x483633)
      box(0,4.537,10.997,9.089,.069,.527,0x4d392c)
   }
   function vane(){
      const n=8
      for(let i=0;i<n;i++)G(0,0,0,i*step,()=>{
         box(0,10.568,.596,.495,1.517,.12,brick)
         box(.25,10.568,.622,.051,1.479,.057,cream)
         if(far)return
         for(let j=0;j<3;j++){
           box(0,10.128+j*.427,.681,.26,.311,.049,0x503934)
           for(let l=0;l<5;l++)box(0,10.005+j*.427+l*.062,.715,.271,.04,.047,0x794839,0,-.321)
         }
         for(let x of [-.178,.178])box(x,10.563,.706,.053,1.344,.074,ivory)
         for(let j=0;j<4;j++)box(0,9.915+j*.426,.706,.313,.055,.066,cream)
      })
      ring([[.763,9.803],[.792,9.892],[.725,9.942]],n,cream)
      ring([[.724,11.209],[.797,11.289],[.884,11.329],[.864,11.405]],n,ivory)
      ring([[.857,11.41],[.386,11.836],[.118,12.427],[.036,12.593]],n,verdigris)
      rod(0,12.572,0,0,13.319,0,.028,slate,6)
      if(far)return
      dot(0,12.643,0,.084,.097,.084,brass,metal)
      bar(-.382,12.803,0,.382,12.803,0,.017,slate,metal)
      bar(0,12.803,-.382,0,12.803,.382,.017,slate,metal)
      // Weather vane. Crown a horizontal arrow with a small running
      // horse in silhouette, visible against the brighter sky.
      G(0,13.071,0,.341,()=>{
         bar(-.41,0,0,.41,0,0,.017,iron,metal)
         dot(.44,0,0,.051,.064,.013,slate,metal)
         dot(0,.151,0,.143,.074,.016,slate,metal,-.04,0,.112)
         dot(.12,.213,0,.051,.099,.014,slate,metal,0,0,-.495)
         dot(.181,.283,0,.075,.041,.013,slate,metal,0,0,-.423)
         for(const s of S){
            bar(s*.104,.139,0,s*.16,.074,0,.021,slate,metal)
            bar(s*.16,.074,0,s*.193,.014,0,.013,slate,metal)
            bar(s*.089,.137,0,s*.036,.023,0,.016,slate,metal)
         }
         bar(-.118,.178,0,-.252,.12,0,.032,slate,metal)
         bar(-.254,.12,0,-.329,.149,0,.023,slate,metal)
      })
   }
   function lettering(){
      if(!near)return
      if(cache.signs){painted=cache.signs;return}
      const map=k.tex(1024,512,g=>{
         function word(i,t,bg,ink,n=51){
            g.save();g.translate((i%2)*512,floor(i/2)*128)
            g.fillStyle=bg;g.fillRect(0,0,512,128)
            g.lineWidth=3;g.strokeStyle='#c3986b';g.strokeRect(9,10,494,108)
            g.textAlign='center';g.fillStyle=ink;g.font='bold '+n+'px Georgia'
            g.fillText(t,256,64+n*.329,449);g.restore()
         }
         word(0,'ENTRANCE','#77483a','#fdf1da',79)
         word(1,'EXIT','#77483a','#fdf1da',80)
         word(2,'T I C K E T S','#24423d','#f4d997',74)
         word(3,'CENTRAL PARK CAROUSEL','#38534c','#f8e8b8',46)
         function plate(x,w,back,ink,lines,n){
            g.save();g.translate(x,384)
            g.fillStyle=back;g.fillRect(0,0,w,128)
            g.lineWidth=3;g.strokeStyle='#d9bd86';g.strokeRect(7,7,w-14,114)
            g.fillStyle=ink;g.textAlign='center'
            for(let i=0;i<lines.length;i++){
               const h=n[i]
               g.font='bold '+h+'px Arial'
               g.fillText(lines[i],w/2,14+(100/lines.length)*(i+.5)+.3*h,w-25)
            }
            g.restore()
         }
         plate(0,240,'#145498','#f1ede2',['EXIT ONLY','NO RE-ENTRY'],[43,31])
         plate(240,272,'#ba965b','#3d3027',['MICHAEL FRIEDSAM MEMORIAL','CENTRAL PARK CAROUSEL','1951'],[22,16,17])
         plate(512,512,'#165797','#fcf6e3',['THESE HORSES DO NOT','MOVE UP AND DOWN'],[43,43])
         for(let i=0;i<2;i++){
            g.save();g.translate(256+512*i,321);g.scale(1.53,.719)
            g.fillStyle=i?'#f9e5b1':'#f3eadd';g.strokeStyle='#f2e7c3'
            g.lineWidth=13;g.lineJoin='round';g.lineCap='round'
            function limb(...q){
               g.beginPath();for(let [x,y]of q)g.lineTo(x,y);g.stroke()
            }
            function body(x,y,w,h,a,col){
               g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
            }
            limb([-49,15],[-71,38],[-103,64])
            limb([-32,7],[-44,42],[-47,74])
            limb([34,14],[73,17],[54,46]);limb([43,4],[85,-8],[111,14])
            limb([-61,-8],[-104,-9],[-138,31])
            body(-3,1,71,32,-.116,'#f6e5ca')
            body(51,-33,23,46,.486,'#f2e4cc');body(82,-52,31,16,.567,'#fbe4bc')
            body(-9,-14,38,25,.151,i?'#94713c':'#ae342a')
            body(75,-54,4,4,0,'#20190d')
            g.restore()
         }
      },true)
      painted=cache.signs=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.48,emissiveMap:map,
         emissive:0x48413c,emissiveIntensity:.454,roughness:.61})
   }
   function placard(x,y,z,w,h,id,a=0){
      const p=id%2*.5,q=.75-floor(id/2)*.25
      G(x,y,z,a,()=>strip(0,0,0,w,h,painted,
         [p+.002,q+.004,p+.498,q+.004,p+.498,q+.246,p+.002,q+.246]))
   }
   function boxOffice(){
      if(far)return
      const z=11.146
      for(const [x,w,Z,y]of [[0,1.011,1.388,0],[-.783,.773,1.139,-.749],[.783,.773,1.139,.749],
        [-1.054,.843,.449,-half],[1.054,.843,.449,half]])G(x,0,z+Z,y,()=>{
         box(0,.293,0,w+.041,.586,.091,0xc4b79d)
         box(0,.819,0,w,.468,.102,brick)
         box(0,1.066,.027,w+.044,.065,.203,0x746e5c)
         box(0,1.692,-.016,w,1.171,.038,near?darkGlass:0x314541)
         box(0,2.335,0,w,.192,.152,iron)
         if(near){
            for(let s of S){
               box(s*(w*.5-.035),1.699,.009,.059,1.302,.117,0x22332e)
               box(s*(w*.5-.036),1.695,.065,.018,1.304,.015,0x948556)
            }
            box(0,1.853,.026,w,.039,.064,0x344641)
            if(y===0){
              placard(0,2.311,.093,.892,.171,2)
              placard(0,.832,.059,.927,.31,3)
              box(0,1.256,.043,.544,.31,.046,iron)
              box(0,1.205,.079,.444,.199,.045,0x17191a)
              box(0,1.092,.111,.592,.045,.261,brass)
              box(.357,1.526,.042,.176,.251,.032,0xedead7)
              for(let i=0;i<9;i++)box(.36,1.431+i*.023,.061,i%3?.137:.091,.006,.008,0x46453a)
            }
            if(abs(y)<.8){
               box(0,.693,.037,w,.041,.043,grit)
               box(0,.933,.037,w,.039,.043,grit)
            }
         }
      })
      const ridge=[[-1.338,0],[-1.338,.997],[-.597,1.723],[.597,1.723],[1.338,.997],[1.338,0]]
      for(let i=0;i<ridge.length-1;i++){
         const [x,v]=ridge[i],[u,w]=ridge[i+1]
         const p=[x,2.518,z+v],q=[u,2.518,z+w],t=[0,2.924,z-.201]
         geo([...p,...q,...t],[0,1,2],i%2?green:verdigris)
         bar(...p,...q,.05,0x627e66,metal)
         bar(...p,...t,.024,0x78917c,metal)
         quad([x,2.36,z+v],[u,2.36,z+w],q,p,0xa09676)
         geo([x,2.357,z+v,u,2.357,z+w,0,2.357,z],[0,2,1],grit)
      }
      if(!near)return
      // Memorial plate on the eastern pier. An open folding grille
      // keeps the marked exit legible and the entire route clear.
      G(4.047,1.569,W+.029,0,()=>{
         box(0,0,0,.836,.423,.052,0x574f38)
         strip(0,0,.031,.785,.386,painted,[.237,.003,.498,.003,.498,.247,.237,.247])
         for(const s of S)for(const t of S)dot(s*.382,t*.181,.034,.011,.011,.008,brass,metal)
      })
      G(3.379,0,11.891,-1.275,()=>{
         for(let j=0;j<=14;j++){
            const x=(j-7)*.086
            bar(x,j===0||j===14?.02:.122,0,x,1.063,0,j===0||j===14?.014:.008,iron,metal)
            if(j%6===1){
               const y=j===5?.386:.294
               for(let f=0;f<9;f++){
                  const a=tau*f/9,b=tau*(f+1)/9
                  bar(x+.064*sin(a),y+.082*cos(a),.018,x+.064*sin(b),y+.082*cos(b),.018,.005,0x9c8451,metal)
               }
            }
         }
         for(const y of [.112,1.071])bar(-.618,y,0,.618,y,0,.017,iron,metal)
         box(0,.843,.022,.518,.289,.019,0x20518b)
         strip(0,.843,.036,.501,.26,painted,[.002,.003,.232,.003,.232,.247,.002,.247])
         strip(0,.843,-.023,.501,.26,painted,[.232,.003,.002,.003,.002,.247,.232,.247])
         for(let s of S)bar(.601*s,.026,-.135,.601*s,.026,.135,.014,iron,metal)
      })
      for(const s of S)bar(s*.874,2.27,z+.97,s*1.208,2.442,z+.993,.032,slate,metal)
   }
   // Elliptical profiles follow a transported frame. This keeps a
   // curved ankle, narrow rein or ribbon continuous under rotation.
   function carving(){
      let p=[],idx=[],c=[],key=[]
      const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),axis=new T.Vector3(0,0,1)
      function point(x,y,z,col,s=1){
         const t=tint(col<0?0xffffff:col)
         p.push(x,y,z);c.push(t[0]*s,t[1]*s,t[2]*s);key.push(col<0?-col:0)
      }
      function sweep(path,col,n=6,lit=1){
        if(eco)n=max(3,n<7?n-1:floor(n*.762))
        let first=0
        for(let j=0;j<path.length;j++){
          const [x,y,z,r,s=r,light=1]=path[j]
          const l=path[j===0?0:j-1],h=path[min(path.length-1,j+1)]
          a.set(h[0]-l[0],h[1]-l[1],h[2]-l[2]).normalize()
          if(j)b.addScaledVector(a,-a.dot(b))
          if(!j||b.lengthSq()<.01)b.crossVectors(a,abs(a.z)>.978?up:axis)
          b.normalize();d.crossVectors(b,a).normalize()
          const start=p.length/3
          if(!j)first=start
          for(let i=0;i<n;i++){
            const t=i*tau/n,u=sin(t),v=cos(t)
            const k=start+i,o=start+(i+1)%n
            const grade=lit*light*(.865+.192*(b.y*u+d.y*v))
            point(x+u*r*b.x+v*s*d.x,y+u*r*b.y+v*s*d.y,z+u*r*b.z+v*s*d.z,col,grade)
            if(j)idx.push(k-n,o-n,k,o-n,o,k)
          }
          if(!j||j===path.length-1)for(let i=2;i<n;i++){
             if(j)idx.push(start,start+i-1,start+i)
             else idx.push(first,first+i,first+i-1)
          }
        }
      }
      function pod(x,y,z,w,h,q,col,roll=0,n=6){
         const u=sin(roll),v=cos(roll)
         sweep([[-1,.03],[-.482,.89],[.451,.905],[1,.024]].map(([t,r])=>
            [x-u*h*t,y+v*h*t,z,r*w,r*q]),col,n)
      }
      function bead(x,y,z,w,col,r=1){
         const t=p.length/3
         for(const [i,j,k] of [[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,0],[0,-1,0]])
             point(x+w*i,y+w*j,z+w*k,col,r*(.943+.206*j))
         for(let i=0;i<4;i++){const u=t+i,v=t+(i+1)%4;idx.push(u,v,t+4,v,u,t+5)}
      }
      function stripe(path,col=.0){
         const t=p.length/3
         for(let j=0;j<path.length;j++) {
           const [x,y,z,h,l=1]=path[j],v=t+j*2
           point(x,y,z,col,l);point(x,y-h,z,col,l*.791)
           if(j)idx.push(v-2,v-1,v,v,v-1,v+1)
         }
      }
      function flush(m){
         geo(p,idx,m,null,c)
         p=[];idx=[];c=[];key=[]
      }
      function geometry(){
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setAttribute('color',new T.Float32BufferAttribute(c,3))
         g.setAttribute('fcPigment',new T.Uint8BufferAttribute(key,1))
         g.setIndex(idx);g.computeVertexNormals()
         return g
      }
      return {sweep,pod,bead,stripe,flush,geometry}
   }
   // Carved horses in four sizes. The outside lacquer and hardware
   // get a higher contour resolution, the inside ponies use the same
   // silhouettes with fewer seams. The pole is integral to each pose.
   function horseShape(kind){
      const fixed=kind===0||kind===6,armor=kind===2,lion=kind===1,stretch=kind===3
      const high=kind<5,medium=kind===5||kind===6
      const n=high?9:medium?7:6
      const {sweep,pod,bead,stripe,geometry}=carving()
      const skin=-1,hair=-2,tack=-3,cape=-4
      // Origin is the saddle. Shoulder, flank and haunches are a single
      // arched barrel, flexing into the lower fold behind the forelegs.
      sweep([[-.804,-.193,0,.023,.054],[-.735,-.159,0,.135,.181],[-.608,-.159,0,.213,.242],
        [-.442,-.19,0,.226,.241],[-.257,-.234,0,.244,.213],[-.059,-.256,0,.259,.21],
        [.151,-.257,0,.277,.221],[.326,-.208,0,.265,.239],[.474,-.145,0,.23,.207],
        [.597,-.093,0,.147,.182],[.627,-.016,0,.046,.073]],skin,n+2)
      // Neck, cheek, nasal bridge and lips. One family throws its head
      // back and stretches the reins, as in the pinto group.
      const ht=stretch?.189:armor?.082:0,z0=kind%2?.024:-.022
      sweep([[.277,-.247,0,.193,.171],[.389,-.048,0,.271,.213],
        [.461,.118,0,.234,.193],[.515,.294+ht*.34,0,.211,.168],
        [.559,.446+ht*.588,z0*.5,.184,.131],[.633,.566+ht*.61,z0,.155,.119],
        [.733,.577+ht*.61,z0,.12,.112]],skin,n+1)
      const tip=stretch?.471:armor?.325:.219,mu=stretch?.939:1.008
      const y=.576+ht*.61
      sweep([[.52,y-.128,z0,.043,.06],[.632,y-.089,z0,.166,.127],
        [.739,y-.076,z0,.178,.132],[.825,y-.117,z0,.147,.109],
        [.882,mix(y,tip,.623),z0,.095,.088],[mu-.042,tip+.044,z0,.096,.088],
        [mu,tip+.021,z0,.033,.053]],skin,n+1)
      sweep([[.779,y-.185,z0,.07,.081],[mu-.122,tip-.026,z0,.042,.083],[mu-.036,tip-.057,z0,.035,.056]],skin,n)
      sweep([[mu-.157,tip+.033,z0,.026,.055],[mu-.043,tip-.02,z0,.016,.072]],0x8c2626,5)
      if(high)pod(mu-.039,tip-.006,z0,.024,.027,.071,ivory,.341,5)
      for(const s of S){
         const Z=s*.13,offset=(fixed?.084:.12)*s
         // Lean through the shoulder and separate the cannon from the
         // fetlock. The standing teams are anchored at the deck.
         const lifted=s===1&&(kind===4||kind===0)
         const rear=fixed?[
           [-.55,-.125,Z,.113],[-.596,-.239,Z,.168,.116],[-.571,-.417,Z,.096,.076],
           [-.692+offset,-.713,Z,.062],[-.671+offset,-.821,Z,.045],[-.638+offset,-1.047,Z,.041],
           [-.607+offset,-1.085,Z,.053]]:[
           [-.518,-.112,Z,.109],[-.538,-.277,Z,.166,.127],[-.409+offset*.37,-.417,Z,.103,.086],
           [-.527+offset,-.62,Z,.072],[-.694+offset,-.672,Z,.069],[-.731+offset,-.728,Z,.048],
           [-.681+offset,-.868+offset*.441,Z,.044],[-.631+offset,-.902+offset*.447,Z,.05]]
         const fore=fixed&&!lifted?[
           [.398,-.112,Z,.112],[.422,-.281,Z,.123,.092],[.417,-.426,Z,.084,.073],
           [.494+offset,-.662,Z,.053],[.483+offset,-.784,Z,.043],[.502+offset,-1.035,Z,.045],
           [.543+offset,-1.083,Z,.056]]:[
           [.358,-.147,Z,.085],[.42,-.304,Z,.103],[.51,-.386,Z,.09],
           [.651+offset*.42,-.379+offset*.44,Z,.077],[.79+offset*.641,-.381+offset*.53,Z,.061],
           [.818+offset*.7,-.429+offset*.49,Z,.057],[.796+offset*.68,-.499+offset*.52,Z,.047],
           [.723+offset*.73,-.577+offset*.5,Z,.044],[.69+offset*.716,-.614+offset*.5,Z,.059]]
         if((kind===3||kind===5)&&s<0)for(let i=3;i<fore.length;i++){
            const f=(i-3)/5;fore[i][0]=.564+.334*f;fore[i][1]=-.362-.338*f
         }
         for(const limb of [rear,fore]){
           const [x,Y,z]=limb.at(-1),stands=fixed&&(!lifted||limb===rear),L=limb.length-3
           if((high||medium)&&kind!==3){
              sweep(limb.slice(0,L+1),skin,n)
              sweep(limb.slice(L),kind%2===0?skin:ivory,n)
           }else sweep(limb,skin,n)
           const dx=stands?.021:limb===fore?-.018:.021
           sweep([[x,Y,Z,.051],[x+dx,Y-.053,Z,.071,.064],
             [x+dx*1.71,Y-(stands?.101:.084),Z,.079,.069]],kind===0?gold:0x433329,high?8:5)
           if(high)bead(x+dx*1.7,Y-.06,Z*1.397,.019,brass)
         }
         // Ears and sunken dark eyes with an enamel catchlight.
         sweep([[.619,y+.037,z0+s*.061,.045,.041],[.592,y+.139,z0+s*.087,.045,.022],
           [.61,y+.224,z0+s*.105,.006,.006]],skin,6)
         if(high)sweep([[.622,y+.081,z0+s*.083,.019],[.619,y+.159,z0+s*.103,.008]],0x956149,4)
         pod(.794,y-.057,z0+s*.117,.042,.029,.019,ivory,-.313,5)
         pod(.802,y-.056,z0+s*.13,.031,.025,.013,black,-.251,5)
         if(high)bead(.81,y-.047,z0+s*.143,.009,0xf9efd8)
         pod(mu-.062,tip+.051,z0+s*.082,.019,.032,.012,0x342121,-.412,5)
         // Cheek leather and headstall, gilded bit and painted border.
         sweep([[.607,y+.072,z0+s*.091,.016],[.705,y+.013,z0+s*.151,.024],
            [.737,y-.184,z0+s*.134,.019],[mu-.107,tip+.016,z0+s*.091,.017]],tack,5)
         sweep([[mu-.133,tip+.099,z0+s*.092,.019],[mu-.06,tip+.059,z0+s*.034,.021]],cape,4)
         bead(.702,y+.021,z0+s*.153,high?.042:.034,gold)
         if(high)bead(.709,y+.021,z0+s*.185,.03,tack)
         bead(mu-.114,tip+.016,z0+s*.091,.034,chrome)
         if(high||s===1)sweep([[mu-.114,tip+.016,z0+s*.112,.009],
            [.69,.077+ht*.5,s*.218,.011],[.448,-.079,s*.239,.006],[.117,.066,s*.174,.008]],0x472824,4)
      }
      // The crest of the mane is carried on a thick central lock, with
      // shallow blades carved outwards from the ear towards the shoulder.
      sweep([[.751,y+.048,z0,.051,.071],[.616,y+.104,z0,.077,.082],
         [.455,.557+ht*.54,0,.1,.112],[.346,.357+ht*.35,0,.107,.127],
         [.248,.179,0,.096,.141],[.198,.079,0,.07,.12]],armor?gold:hair,n)
      for(const s of S){
        const count=high?6:medium?4:2
        for(let i=0;i<count;i++){
           const f=i/count,h=.536-.413*f+ht*(1-f)*.573,x=.561-.229*f
           const m=.087+.103*f
           sweep([[x,h+.102,s*m,.029,.011],[x-.103,h+.034,s*(m+.027),.061,.022],
             [x-.118,h-.061,s*(m+.045),.051,.021],[x-.192,h-.089,s*m,.007,.008]],
             armor?(i%2?tack:gold):hair,high?5:4,1-i%2*.273)
        }
      }
      const tail=stretch?0:.073
      sweep([[-.656,-.101,.01,.054],[-.741,-.042,.013,.077],[-.877,-.091,.013,.093,.073],
         [-.97,-.247,.012,.104,.079],[-.944,-.437,.031,.069,.053],
         [-1.057,-.578+tail,.031,.011,.013]],hair,n)
      if(high||medium)for(let j=-2;j<=2;j++)sweep([[-.754,-.034,j*.026,.026],
         [-.907,-.097-j*.018,j*.04,.043],[-.986,-.311,j*.041,.037],
         [-.974,-.433+tail,j*.027,.041],[-1.082,-.529-j*.047,j*.039,.006]],hair,4,j%2?.628:1.218)
      // Hand-cut saddle cloths and stirrups.
      for(const s of S){
        const Z=s*.224
        const cut=[[-.554,-.041,s*.169,.23],[-.425,-.081,Z,.243],[-.25,-.126,s*.246,.196],
          [-.117,-.129,s*.252,.282],[.071,-.099,Z,.239],[.213,-.029,s*.212,.224]]
        stripe(cut,cape)
        if(high||medium){
           sweep(cut.map(([x,y,z,h])=>[x,y-h,s*.012+z,.021,.014]),tack,4)
           sweep(cut.map(([x,y,z,h])=>[x,y-.052-h,s*.012+z,.015,.014]),gold,4)
        }
        sweep([[-.272,.026,.083*s,.041],[-.177,-.035,.157*s,.044],[.064,-.068,.187*s,.041],
           [.213,.038,s*.149,.038]],tack,5)
        sweep([[.035,-.029,.182*s,.031],[-.081,-.186,.267*s,.026],[-.116,-.452,.278*s,.019]],0x614634,4)
        sweep([[-.116,-.442,.278*s,.012],[-.204,-.556,.276*s,.011],[-.166,-.639,.276*s,.011],
           [-.067,-.639,.276*s,.012],[-.022,-.556,.281*s,.012],[-.116,-.443,.278*s,.013]],chrome,4)
        const band=[[.242,.017,.161*s,.037],[.34,-.078,s*.231,.042],[.534,-.169,s*.179,.038],[.601,-.163,s*.087,.043]]
        sweep(band,cape,5)
        if(high){
           sweep(band.map(([x,Y,z])=>[x,Y-.051,z+s*.009,.014]),gold,4)
           for(let j=0;j<5;j++)bead(-.472+j*.124,-.23+.056*sin(j),s*(j===0?.241:.263),.021,gold)
           for(let j=0;j<5;j++)bead(.245+j*.068,-.024-.033*j,s*(.183+.064*sin(.317+j*.772)),.019,ivory)
        }
        if(armor){
           for(let i=0;i<6;i++){
              const x=.496+i*.021,u=.161-.015*i
              pod(x,.142+i*.087,s*u,.114,.076,.042,chrome,-.282,6)
              bead(x+.038,.142+i*.087,s*(u+.034),.018,gold)
           }
        }
      }
      // The saddle seat is a shallow U rather than a separate box.
      sweep([[-.334,.074,0,.054,.151],[-.274,.054,0,.065,.174],[-.17,-.049,0,.063,.174],
         [-.061,-.052,0,.058,.166],[.071,-.028,0,.049,.158],[.143,.049,0,.051,.117]],
         kind%2?0x754133:0x442a20,n)
      if(lion){
        const ochre=0xb36826
        pod(-.44,.073,.081,.084,.142,.081,ochre,.491,7)
        pod(-.467,.183,.169,.098,.092,.101,ochre,-.413,8)
        for(let s of S){
           bead(-.467+s*.064,.249,.166,.043,brick)
           bead(-.467+s*.041,.207,.247,.018,0x3d2518)
           pod(-.467+s*.046,.166,.262,.042,.029,.039,cream,.007,5)
           sweep([[-.397,.141,.138,.041],[-.384+s*.065,.024,.198,.033],
            [-.396+s*.073,-.064,.265,.026]],ochre,6)
        }
        bead(-.467,.189,.278,.025,black)
        pod(-.467,.124,.247,.038,.033,.014,garnet,0,5)
      }
      return geometry()
   }
   // The four dye channels change per animal. A shared shell covers a
   // whole row of ponies without duplicating the carved vertex buffers.
   const dyes=[
     [0x28302e,0xd1b574,red,teal],[0xded6c4,0x8c4427,pine,red],[0x8d421f,0x563029,0x2b60b5,0xf69731],
     [0x1d1d26,0x292529,0xb42c25,0x225caf],[0x6a7672,0x261e1b,crimson,0x2e7c76],
     [0xa05725,0x4c2315,navy,0xbe3822],[0xe3ded0,0xe7c982,red,sky],[0xbf6b2c,0x603523,0x225959,gold],
     [0xeddcc1,0xd7b782,garnet,0x6f4379],[0x251f20,0xcfa13c,0xa33b2b,0x6f9998],
     [0x7f3723,0x292320,green,0xe89e3e],[0x36302c,0x443629,gold,green],[0xe3dcbe,0x51382c,0x126d49,red],
     [0xc68c58,0xa06035,red,0x446383],[0x742e1a,0x33221c,0x87a9b2,green],[0x242223,0xdebc54,red,0x119476]
   ]
   function variant({i,row,fixed}){
      if(fixed)return row<2?0:6
      if(row===0)return [1,1,2,4,3,4,2,3][(i/4)%8]
      if(row===1)return eco?5:[2,3,4,1][floor(i/4)%4]
      return row===2?5:7
   }
   function lacquer(){
      if(cache.lacquer)return cache.lacquer
      const m=mat('lacquer',{vertexColors:true,side:T.DoubleSide,roughness:.346,metalness:.085})
      m.userData.noShadow=true
      m.onBeforeCompile=s=>{
         s.vertexShader='attribute float fcPigment; attribute vec3 fcCoat,fcHair,fcHarness,fcCloth; varying vec3 fcLocal;\n'+s.vertexShader
         s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
              #include <color_vertex>
              fcLocal=position;
              if(fcPigment>.5)vColor.rgb*=fcPigment>3.5?fcCloth:(fcPigment>2.5?fcHarness:(fcPigment>1.5?fcHair:fcCoat));
         `)
         s.fragmentShader='varying vec3 fcLocal; uniform vec3 fcPivot; uniform vec2 fcGear;\n'+s.fragmentShader
         s.uniforms.fcPivot={value:new T.Vector3(b.x,grade+H+deck+3.687,b.z)}
         s.uniforms.fcGear=cache.gear
         s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
           {
             // Reflect the canopy's sixteen spokes of bulbs and the bright
             // clerestory in the polished gesso. No render targets or lights.
             vec3 eye=normalize(vViewPosition);
             vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
             vec3 point=cameraPosition-inverseTransformDirection(eye,viewMatrix)*length(vViewPosition);
             vec2 p=point.xz-fcPivot.xz+r.xz*max(.01,fcPivot.y-point.y)/max(.083,r.y);
             float rad=max(.015,length(p)),c=dot(fcGear,p)/rad;
             c=2.*c*c-1.;c=2.*c*c-1.;c=2.*c*c-1.;
             float ray=(1.-c*c)*rad*rad/64.;
             float gap=.491*abs(fract((rad-2.124)/.491+.5)-.5);
             float band=smoothstep(.083,.32,r.y)*smoothstep(1.79,2.28,rad)*(1.-smoothstep(7.48,7.85,rad));
             float detail=1.-smoothstep(.043,.511,length(fwidth(p)));
             float flare=1.-smoothstep(.0006,.021,gap*gap+ray);
             float halo=1.-smoothstep(.003,.081,ray);
             float sheen=.021+.112*pow(1.-clamp(dot(normal,eye),0.,1.),2.);
             float win=1.-smoothstep(.078,.287,abs(r.y-.045));
             float streaks=.75+.25*cos(19.*r.z-13.*r.x);
             outgoingLight+=win*streaks*vec3(.154,.157,.164)+sheen*vec3(.644,.542,.419);
             outgoingLight+=band*vec3(1.,.592,.29)*mix(.013,.219*flare+.051*halo,detail);
             outgoingLight+=diffuseColor.rgb*(.157+.031*sin(9.*fcLocal.x+3.*fcLocal.y));
           }
           #include <opaque_fragment>
         `)
      }
      m.customProgramCacheKey=()=>'friedsam-figures-1'
      k.inMotion?.(m)
      return m
   }
   function stable(kind){
      const rows=bays.filter(s=>!s.coach&&variant(s)===kind)
      if(!rows.length)return
      const geometry=horseShape(kind),m=lacquer(),n=rows.length
      const o=new T.InstancedMesh(geometry,m,n)
      o.name='Friedsam · mounts '+kind
      o.userData.friedsamMounts=rows
      const tones=[[],[],[],[]]
      o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      for(let i=0;i<n;i++){
         const {i:id,r,a,s,h,phase}=rows[i],S=sin(a),C=cos(a)
         M.makeRotationY(a).scale(V.set(s,s,s)).setPosition(r*S,h+rise(0,phase),r*C)
         o.setMatrixAt(i,M)
         const coat=dyes[id<2?0:id===32||id===33?4:id===4?3:(id*9+floor(id/4)*3)%dyes.length]
         for(let j=0;j<4;j++)tones[j].push(...tint(coat[j]))
      }
      for(let [i,v]of ['fcCoat','fcHair','fcHarness','fcCloth'].entries()){
         geometry.setAttribute(v,new T.InstancedBufferAttribute(new Float32Array(tones[i]),3))
      }
      o.matrixAutoUpdate=false
      o.matrix.copy(k.frame())
      o.boundingSphere=new T.Sphere(new T.Vector3(0,1.23,0),8.332)
      o.receiveShadow=true
      geometry.addEventListener('dispose',()=>o.dispose())
      k.parent.add(o)
   }
   let signWheel,chromeWheel,shadowPlate
   function machinery(){
      signWheel=moves(cache.signWheel||=painted.clone())
      chromeWheel=moves(mat('chromeWheel',{color:0x868a87,roughness:.228,metalness:.314}))
      chromeWheel.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
         float win=smoothstep(.072,.489,abs(r.x))*(1.-smoothstep(.009,.885,abs(r.y)));
         outgoingLight+=mix(vec3(.031,.018,.017),vec3(.278,.261,.231),win);
         outgoingLight+=.149*vec3(.764,.743,.718)*pow(max(0.,cos(7.*r.z+3.*r.x)),4.)*(1.-smoothstep(.03,.65,fwidth(r.z)));
         #include <opaque_fragment>
      `)
      chromeWheel.customProgramCacheKey=()=>'friedsam-nickel-1'
      const shade=k.shared.friedsam.contact||=k.tex(96,96,g=>{
         const p=g.createRadialGradient(48,48,2,48,48,48)
         p.addColorStop(0,'#150a06ac');p.addColorStop(.373,'#1c0d0859');p.addColorStop(.996,'#1c0d0800')
         g.fillStyle=p;g.fillRect(0,0,96,96)
      },true)
      shadowPlate=moves(flat('wheelShadows',{map:shade,transparent:true,depthWrite:false}))
   }
   function turntable(){
      // Faded plank decking with darker contact at the perimeter,
      // the pivot and the four concentric rows of mounts.
      const P=[],I=[],C=[],U=[],n=88
      const radii=[[.021,.414],[2.164,.45],[2.821,.778],[4.755,.866],[7.279,.951],[radius,.763]]
      for(let i=0;i<n;i++){
         const t=i*tau/n
         for(let j=0;j<radii.length;j++){
           const [r,l]=radii[j],x=r*sin(t),z=r*cos(t),u=P.length/3
           P.push(x,0,z);U.push(x,z);C.push(l,l*.973,l*.946)
           if(j){
              const m=((i+1)%n)*radii.length+j
              I.push(u-1,u,m,m,m-1,u-1)
           }
         }
      }
      geo(P,I,walnutFloor,U,C)
      ring([[7.616,-.249],[7.639,-.214],[7.634,-.072],[7.644,-.035],[7.641,-.011],[radius,.003]],n,wheel,red)
      ring([[7.645,-.05],[7.648,-.03],[7.647,-.018]],n,wheel,0xd4b88f)
      ring([[7.616,-.268],[7.621,-.231],[7.623,-.226]],n,wheel,iron)
      // Bright rim above the red sweep and an alternating gold band.
      ring([[7.564,3.283],[7.636,3.313],[7.636,3.37],[7.587,3.397]],n,wheel,crimson)
      ring([[7.573,3.797],[7.62,3.818],[7.617,3.898],[7.64,3.942],[7.634,3.989]],n,wheel,red)
      ring([[7.622,3.841],[7.624,3.86],[7.623,3.922]],n,wheel,0xd7d8cb)
      ring([[7.62,3.924],[7.635,3.93],[7.632,3.942]],n,wheel,gold)
      ring([[7.435,3.335],[7.461,3.327],[7.473,3.921],[7.4,3.927]],n,wheel,0x692621)
      ring([[6.964,3.643],[7.092,3.644],[7.087,3.862],[6.969,3.863],[6.964,3.643]],n,wheel,red)
      ring([[2.047,.007],[2.089,.027],[2.084,.134],[2.066,.173]],56,wheel,0x21445a)
      ring([[2.084,2.33],[2.361,2.39],[2.375,2.548],[2.453,2.61],[2.454,2.672]],56,wheel,gold)
      ring([[2.462,2.65],[2.496,2.689],[2.493,2.742]],56,wheel,red)
      ring([[2.491,3.184],[2.991,3.347],[3.002,3.442],[3.173,3.486]],56,wheel,red)
      ring([[3.039,3.449],[3.12,3.44],[3.172,3.478]],56,wheel,brass)
      ring([[3.089,4.109],[3.187,4.201],[3.168,4.281]],56,wheel,gold)
   }
   function contact(x,z,w,d,y=.006){
      quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],shadowPlate,[0,0,1,0,1,1,0,1])
   }
   function levers(j){
      const p=-.253+j*tau/16
      G(0,0,0,p,()=>{
         B(.142,3.713,4.823,.128,.181,5.391,red,wheel)
         B(.142,3.803,5.062,.142,.04,4.877,0xa3201b,wheel)
         B(.143,3.927,2.877,.105,.178,1.131,crimson,wheel)
         bar(.14,3.566,2.013,.14,3.712,2.834,.038,iron,wheel)
         bar(.142,2.71,2.137,.139,3.676,3.336,.02,chrome,chromeWheel)
         if(!eco)bar(.139,3.684,5.331,.143,3.902,4.002,.018,chrome,chromeWheel)
         for(let i=0;i<12;i++){
            const z=2.124+i*.491
            token(lamp,.142,3.546,z,.043,.067,.043,cream,bright)
            if(!eco)bar(.142,3.594,z,.142,3.633,z,.038,brass,wheel)
         }
         for(let i=0;i<3;i++){
           const z=3.145+1.618*i
           B(.14,3.795,z,.174,.137,.136,iron,wheel)
           bar(.158,3.856,z,.157,3.918,z+.22,.029,chrome,chromeWheel)
         }
         bar(.189,.021,7.441,.188,3.737,7.441,.015,chrome,chromeWheel)
         bar(.189,.013,7.441,.189,.087,7.441,.037,iron,wheel)
      })
      for(const s of bays)if(floor(s.i/4)===j&&!s.coach){
         G(s.r*sin(s.a),0,s.r*cos(s.a),s.a,()=>{
            const x=.227*s.s
            bar(x,.012,0,x,3.799,0,.023,chrome,chromeWheel)
            bar(x,.012,0,x,.056,0,.105,black,wheel)
            bar(x,.041,0,x,.087,0,.088,black,wheel)
            bar(x,.078,0,x,.299,0,.057,0x221e21,wheel)
            bar(x,.298,0,x,.325,0,.061,iron,wheel)
            B(x,3.628,0,.117,.247,.151,0x392d26,wheel)
            contact(-.061,0,s.s*2.205,.913*s.s,.005+s.i*.00008)
            if(s.fixed&&s.row===0){
               B(.731,.284,.254,.632,.395,.051,garnet,wheel,0,-.23)
               G(.731,.282,.286,0,()=>strip(0,0,.042,.57,.258,signWheel,[.503,.002,.997,.002,.997,.246,.503,.246]))
            }
         })
      }
   }
   function coach(team){
      const a=(team?15:7)*tau/16-.253,r=6.3925
      const base=team?0x4192a8:0xb82523,trim=team?0xebc764:0xe0e6dc
      G(sin(a)*r,0,cos(a)*r,a,()=>{
         B(0,.079,0,1.927,.14,1.583,walnut,wheel)
         B(0,.168,0,1.984,.083,1.607,red,wheel)
         B(-.351,.386,0,.774,.36,1.427,base,wheel)
         B(-.311,.528,0,.815,.079,1.477,brass,wheel)
         B(-.311,.596,0,.79,.058,1.487,0x723a28,wheel)
         B(-.801,.871,0,.132,.876,1.551,base,wheel,0,0,.133)
         B(-.704,.911,0,.112,.689,1.434,0x78412d,wheel,0,0,.133)
         B(-.834,1.273,0,.181,.081,1.594,trim,wheel,0,0,.133)
         B(.846,.452,0,.153,.537,1.562,base,wheel,0,0,-.138)
         bar(.808,.799,-.833,.808,.799,.833,.046,brass,wheel)
         contact(-.062,0,2.279,2.189,.013)
         const silhouette=[[-1.043,.119],[-.954,.948],[-.86,1.297],[-.777,1.393],[-.648,1.38],[-.427,1.23],
           [-.113,1.154],[.092,1.153],[.287,1.236],[.431,1.229],[.54,1.142],[.656,1.026],[.824,1.04],
           [.961,1.138],[1.043,1.103],[1.098,1.01],[1.034,.943],[.971,.905],[.952,.648],[.869,.33],
           [.593,.136],[.043,.069],[-.515,.082]]
         const {sweep,pod,bead,flush}=carving()
         for(let s of S){
            const z=s*.786,p=[0,.612,z],colors=[...tint(base)],idx=[]
            for(let i=0;i<silhouette.length;i++){
               p.push(...silhouette[i],z)
               const c=tint(base),q=.841+.148*sin(i*1.022)
               colors.push(c[0]*q,c[1]*q,c[2]*q)
               idx.push(0,i+1,1+(i+1)%silhouette.length)
            }
            geo(p,idx,wheel,null,colors)
            sweep([...silhouette,silhouette[0]].map(([x,y])=>[x,y,z,.035]),trim,6)
            G(-.337,.322,z+s*.037,s<0?pi:0,()=>{
               const spoke=team?0x176638:0x219678
               const tire=[]
               for(let i=0;i<25;i++){
                  const a=i*pi/12,t=.291
                  tire.push([t*sin(a),t*cos(a),.052,.035])
                  if(i<24&&i%3===0){
                     bar(.056*sin(a),.056*cos(a),.037,.276*sin(a),.276*cos(a),.037,.022,spoke,wheel)
                     dot(.169*sin(a),.169*cos(a),.035,.04,.04,.034,spoke,wheel)
                  }
               }
               const rim=carving()
               rim.sweep(tire,spoke,6);rim.flush(wheel)
               dot(0,0,.046,.091,.091,.061,spoke,wheel)
               dot(0,0,.102,.05,.05,.026,gold,wheel)
            })
            const coat=team?0xba371e:0x28724a
            const relief=(points,col=trim,d=.061)=>sweep(points.map(([x,y,h])=>[x,y,z+s*d,h]),col,6)
            relief([[-1.034,.132,.041],[-.897,.242,.129],[-.812,.391,.094],[-.934,.571,.091],
               [-.83,.818,.095],[-.719,.97,.116],[-.636,.952,.111],[-.533,.864,.065]],coat)
            pod(-.614,.942,z+s*.123,.131,.104,.063,gold,-.263,6)
            bead(-.575,.966,z+s*.187,.026,black)
            relief([[-.721,.997,.041],[-.822,1.011,.044],[-.942,.923,.038],[-.943,.82,.021]],gold,.137)
            for(let i=0;i<5;i++){
               const x=-.84+.041*i
               relief([[x,.542,.031],[x-.021,.481,.083],[x-.154,.385-i*.031,.013]],team?cream:gold,.108)
            }
            for(let [x,y,d,f]of [[-.479,.838,1,.211],[.014,.874,-1,.259],[.412,.828,1,.206],
              [.671,.438,-1,.212],[.496,.351,1,.146],[.923,.929,-1,.122],[.074,.371,1,.145]]){
               const scroll=[]
               for(let i=0;i<=19;i++){
                  const u=i/19,t=7.47*u+.617,l=f*(1.25-u)
                  scroll.push([x+l*sin(t),y+l*d*cos(t),.028+.018*sin(u*pi*2)])
               }
               relief(scroll,trim,.074)
               bead(scroll[19][0],scroll[19][1],z+s*.078,.035,trim)
            }
            relief([[-.428,.609,.028],[-.251,.527,.065],[-.04,.544,.047],[.132,.637,.039],[.324,.879,.026]],gold,.128)
            for(let i=0;i<5;i++)relief([[.158,.732,.041],[.21+i*.079,.717-i*.075,.051],
              [.277+i*.126,.731-i*.07,.009]],team?ivory:gold,.142)
         }
         flush(wheel)
      })
   }
   let muralArt,reliefArt
   function paintings(){
      if(cache.muralArt){muralArt=cache.muralArt;reliefArt=cache.reliefArt;return}
      // Original enamel scenery. Sixteen repeated swan pairs run above
      // the azimuth beams. The outer frieze has fields, rabbits, sailing
      // clouds and little musicians. Separate frames keep the central
      // circus panels still while the gilded frieze turns overhead.
      const map=k.tex(2048,704,g=>{
        const brass='#ddb054',highlight='#ffda85',blush='#e0a878',white='#f9edcf',ink='#342735',cobalt='#144d78',
          lake='#6db0bf',emerald='#1b754f',scarlet='#c02f24',cream='#e9dcac',honey='#e39138',soil='#79422a'
        function fill(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
        function oval(x,y,w,h,col,a=0){
           g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=col;g.fill()
        }
        function line(q,col,n){
           g.beginPath();g.strokeStyle=col;g.lineWidth=n;g.lineJoin=g.lineCap='round'
           for(let [x,y]of q)g.lineTo(x,y)
           g.stroke()
        }
        function patch(q,col){
           g.beginPath();for(let p of q)g.lineTo(...p)
           g.closePath();g.fillStyle=col;g.fill()
        }
        function scroll(x,y,s,d,col,w){
           const a=[]
           for(let i=0;i<=31;i++){
             const t=i*.235,u=s*(1.02-i/35)
             a.push([x+u*sin(t),y+d*u*cos(t)])
           }
           line(a,col,w)
        }
        function studs(x,y,n,dx,d,c){
           for(let i=0;i<n;i++){
              oval(x+i*dx,y,d,d,'#85632d')
              oval(x+i*dx-.6,y-.9,d*.77,d*.76,c)
           }
        }
        function clown(x,y,scale,sway,hat,coat,d){
           g.save();g.translate(x,y);g.scale(scale*d,scale);g.rotate(sway)
           line([[-4,4],[-29,33],[-23,64]],ink,13)
           line([[-4,5],[-27,35],[-23,63]],coat,9)
           line([[4,5],[14,32],[46,53]],emerald,14)
           line([[4,5],[14,32],[46,53]],cream,3)
           oval(-28,63,13,6,ink,-.125);oval(39,56,13,6,ink,-.521)
           oval(0,-20,21,37,coat,-.14);oval(-5,-54,16,17,blush)
           oval(-19,-53,6,5,scarlet);oval(-12,-59,3,3,ink)
           oval(-9,-45,7,3,white);oval(4,-62,7,12,soil)
           patch([[-23,-68],[-3,-88],[11,-66]],hat);oval(-2,-89,4,4,cream)
           line([[-13,-31],[-39,-42],[-61,-38]],coat,10);oval(-64,-38,6,7,white)
           line([[12,-33],[27,-19],[43,-36]],hat,9);oval(45,-38,5,7,white)
           for(let n=0;n<4;n++)oval(-9,-32+n*9,3,3,n%2?cream:hat)
           patch([[-17,-42],[19,-41],[6,-31]],brass)
           g.restore()
        }
        for(let i=0;i<8;i++)phase(function circus(){
           g.save();g.translate(i*256,0);g.beginPath();g.rect(0,0,256,356);g.clip()
           const grad=g.createLinearGradient(0,0,0,356)
           grad.addColorStop(0,'#6e9daa');grad.addColorStop(.25,'#98c6cf');grad.addColorStop(.82,'#87b2bb');grad.addColorStop(1,'#6797a0')
           fill(0,0,256,356,grad)
           for(let j=0;j<13;j++)fill(21.33*j,0,.87,356,'#153f511a')
           for(let j=0;j<12;j++){
              oval(10+j*21.33,8,10,13,j%2?brass:scarlet)
              oval(10+j*21.33,2,9,9,highlight)
           }
           g.shadowColor='#32272996';g.shadowBlur=3;g.shadowOffsetX=2;g.shadowOffsetY=3
           // Arched organ, dog on a drum and two clowns with a watering can.
           if(i===0){
              oval(132,164,105,128,white);fill(19,139,216,182,white)
              oval(132,103,86,56,cobalt)
              fill(48,113,163,118,'#762a24')
              for(let j=0;j<17;j++){
                 const t=(j-8)*.392,h=51+32*cos(t)
                 fill(53+9*j,219-h,7,h,brass)
                 fill(54+9*j,221-h,2,h-2,highlight)
              }
              for(let x of [27,230]){
                 oval(x,147,24,44,'#b33216')
                 oval(x,147,17,32,white);oval(x,146,15,27,brass)
              }
              for(let j=0;j<3;j++){
                 oval(59+j*34,258,16,12,cream);oval(61+j*34,243,7,8,blush)
                 line([[58+j*34,268],[39+j*34,291]],cobalt,7)
              }
           }else if(i%3===1){
              clown(i===1?169:103,i===1?143:153,1.327,.381,i===1?scarlet:brass,emerald,i===1?1:-1)
              oval(89,251,49,51,scarlet);oval(89,251,39,41,brass);oval(89,251,32,34,white)
              patch([[55,239],[95,253],[67,267]],cobalt)
              for(let j=0;j<3;j++)oval(33+j*8,101+j*22,4,7,white,.667)
           }else if(i%3===2){
              patch([[57,261],[75,178],[159,178],[193,261]],scarlet)
              for(let j=0;j<3;j++)patch([[78+j*27,193],[65+j*36,232],[102+j*29,232]],cream)
              studs(78,244,5,21,5,brass)
              oval(121,146,18,42,white,.194);oval(131,95,21,27,ink)
              oval(116,103,17,13,white);oval(111,98,6,6,ink)
              oval(116,114,7,8,scarlet)
              oval(141,153,9,14,ink,-.434)
              line([[132,131],[159,115],[172,68]],ink,7)
              for(let j=0;j<3;j++)oval(173,49+j*9,20-j*4,6,j%2?scarlet:brass)
              line([[112,139],[93,131],[78,101]],white,8)
              oval(75,97,6,8,ink)
              oval(128,75,19,6,scarlet)
           }else{
              clown(81,171,1.122,-.369,emerald,scarlet,-1)
              clown(181,156,1.131,.369,brass,cobalt,1)
              for(let j=0;j<5;j++)oval(54+j*36,64-23*sin(j*.764),12,12,[scarlet,cream,emerald][j%3])
           }
           for(let j=0;j<6;j++){
              const x=22+j*43
              oval(x,316,14,8,j%2?soil:cream)
              oval(x+12,312,8,7,j%2?soil:cream)
              line([[x-5,318],[x-14,326]],ink,3)
              line([[x+7,318],[x+15,325]],ink,3)
           }
           g.restore()
        })
        for(let i=0;i<4;i++)phase(function landscape(){
           g.save();g.translate(512*i,358);g.beginPath();g.rect(0,0,512,154);g.clip()
           fill(0,0,512,154,'#689ba5')
           fill(0,0,512,23,'#916128');fill(0,4,512,18,cream)
           for(let j=0;j<8;j++)fill(64*j,3,33,20,'#ca872e')
           fill(0,141,512,13,'#693421')
           line([[0,129],[72,125],[155,135],[266,129],[363,125],[512,129]],'#367358',16)
           line([[0,143],[512,143]],scarlet,7)
           function tree(x,y,s){
              line([[x-4,y],[x,y-31*s],[x+2,y-53*s]],soil,8*s)
              line([[x,y-20*s],[x-18*s,y-46*s]],soil,4*s)
              for(let j=0;j<7;j++){
                 const f=j*2.08
                 oval(x+16*s*sin(f),y-46*s+13*s*cos(f),12*s,9*s,j%3?'#245a44':emerald,f*.5)
              }
           }
           tree(88,135,1.183);tree(426,134,.935)
           if(i%2===0){
              fill(13,93,46,39,cream);patch([[7,95],[39,76],[70,95]],scarlet)
              fill(21,112,10,20,soil);fill(39,105,14,11,cobalt)
              fill(43,69,6,19,white)
              for(let j=0;j<4;j++)oval(47+j*7,64-j*6,6+j*2,4,white)
           }else tree(31,134,.788)
           g.shadowColor='#4d2c2183';g.shadowBlur=1;g.shadowOffsetY=2
           for(let j of [-1,1]){
              g.save();g.translate(246+j*88,87);g.scale(-j,1)
              const skin='#e1bc90'
              oval(-14,-3,18,9,cream,.814);oval(-12,-8,16,7,white,.519)
              line([[-7,12],[-15,29],[-33,37]],skin,7)
              line([[2,16],[19,18],[17,34]],skin,8)
              oval(1,2,12,23,skin,.348)
              oval(4,-22,12,12,skin)
              for(let a=0;a<5;a++)oval(-3+4*a,-29-4*sin(a*.73),6,6,'#ab6e37')
              line([[-7,-7],[3,-3],[31,-10]],skin,6)
              line([[1,-6],[18,-13],[23,-23]],skin,6)
              oval(9,-22,1.75,1.75,ink)
              patch([[-9,7],[11,12],[12,21],[-8,18]],white)
              if(j<0){
                line([[15,-6],[48,-21]],brass,5)
                patch([[36,-16],[53,-29],[59,-12]],honey)
              }else{
                line([[12,12],[49,-27]],soil,3)
                oval(23,-2,14,9,honey,-.681)
              }
              g.restore()
           }
           oval(246,109,22,9,white,-.337);oval(265,97,10,7,cream)
           oval(264,86,13,3,white,1.041);oval(257,86,12,3,cream,.666)
           oval(276,122,9,4,cream,.061);oval(211,121,12,4,white,-.561)
           for(let j=0;j<5;j++)oval(464+7*j,106+7*sin(j),7,8,j%2?emerald:cream)
           g.restore()
        })
        phase(function swans(){
           g.save();g.translate(0,514)
           fill(0,0,2048,190,'#55929c')
           for(let j=0;j<8;j++){
              const s=j%2?1:-1
              g.save();g.translate(65+128*j,5);g.scale(s,1)
              g.shadowColor='#432e14a8';g.shadowBlur=2;g.shadowOffsetY=4
              oval(-3,103,43,26,cream,-.441)
              for(let k=0;k<8;k++)oval(-21+k*4,59+k*4,10,48-k*3,k%3?white:cream,-.432)
              const q=[[19,108],[43,92],[39,78],[28,54],[33,36],[46,35]]
              line(q,cream,11);line(q,white,5)
              oval(45,36,9,7,white);oval(47,34,2,2,ink);oval(53,42,7,3,honey,.479)
              line([[-8,124],[-9,155],[-17,158]],brass,4)
              line([[9,123],[8,149],[2,151]],brass,4)
              g.restore()
           }
           for(let j=0;j<=8;j++){
              const x=128*j
              fill(x-2,8,4,164,brass);oval(x,31,7,17,cream);oval(x,144,7,18,brass)
           }
           g.restore()
        })
        for(let i=0;i<3;i++)phase(function garland(){
           g.save();g.translate(1024+1024*i/3,514);g.beginPath();g.rect(0,0,342,190);g.clip()
           fill(0,0,343,190,'#33878f')
           for(let s of S){
              g.save();g.translate(171,89);g.scale(s,1)
              scroll(79,1,74,1,'#594023',17);scroll(79,1,74,1,brass,12);scroll(80,-2,74,1,highlight,4)
              scroll(96,3,42,-1,cream,8)
              line([[7,58],[68,45],[139,68],[186,49]],cream,6)
              for(let j=0;j<8;j++)oval(22+j*18,55+9*sin(j),8,12,j%2?brass:cream,.51)
              g.restore()
           }
           oval(171,71,31,41,'#703332');oval(171,71,25,35,honey)
           for(let j=0;j<8;j++)line([[166,95],[152+j*6,46]],cream,3)
           studs(7,169,20,17,7,highlight)
           g.restore()
        })
      },true)
      const opt={map,bumpMap:map,bumpScale:.018,roughness:.476,metalness:.092,side:T.DoubleSide,
        emissiveMap:map,emissive:0x6f5c47,emissiveIntensity:.823}
      muralArt=new T.MeshStandardMaterial(opt)
      reliefArt=moves(new T.MeshStandardMaterial(opt))
      phase(function publish(){cache.muralArt=muralArt;cache.reliefArt=reliefArt})
   }
   function cylinder(r,y,R,Y,row,h,repeats,n,m,x=0,w=2048){
      const P=[],U=[],I=[]
      for(let i=0;i<repeats;i++)for(let j=0;j<=n;j++){
         const a=((i+j/n)/repeats-(m===muralArt ? .0625 : 0))*tau,c=cos(a),s=sin(a)
         const u=(x+1+(w-2)*j/n)/2048,v=1-row/704,k=P.length/3
         P.push(r*s,y,r*c,R*s,Y,R*c)
         U.push(u,v-h/704,u,v)
         if(j)I.push(k-2,k,k+1,k-2,k+1,k-1)
      }
      geo(P,I,m,U)
   }
   function scenery(){
      cylinder(2.051,.146,2.051,2.425,1,348,1,72,muralArt)
      cylinder(2.475,2.701,2.477,3.248,516,184,5,16,reliefArt,1024,1024)
      cylinder(3.091,3.414,3.146,4.18,516,184,6,16,reliefArt,0,1024)
      cylinder(7.596,3.368,7.596,3.824,359,152,3,40,reliefArt)
      for(let j=0;j<8;j++)G(0,0,0,(j+.5)*step,()=>{
         bar(0,.16,2.048,0,2.397,2.048,.014,brass,metal)
      })
      ring([[2.107,2.321],[2.157,2.346],[2.157,2.392]],64,metal,gold)
      ring([[3.188,4.193],[3.165,4.293],[2.947,4.457],[.077,4.49]],56,wheel,0x674338)
      ring([[2.135,2.317],[2.169,2.351],[2.122,2.366]],72,metal,gold)
      ring([[2.433,2.694],[2.42,3.287],[2.499,3.309],[2.503,3.281],[2.491,3.253]],64,wheel,0x673d28)
      ring([[2.432,3.247],[2.502,3.277],[2.937,3.324],[3.116,3.347],[3.063,3.419]],64,wheel,0x9e5f29)
   }
   function organ(){
      const {sweep,pod,bead,flush}=carving()
      // Twin cymbals, piped chest, maroon swags and gilded flourishes
      // on the Ruth & Sohn case face the entry. The stamping is stationary.
      for(const s of S){
         G(0,0,0,s*.353,()=>{
            for(let [z,r,col] of [[2.045,.332,red],[2.08,.313,ivory],[2.092,.24,brass],[2.103,.218,0xc49c56]]){
               rod(0,1.292,z,0,1.292,z+.037,r,col,21)
            }
            bar(0,1.292,2.142,0,1.292,2.183,.047,ore,metal)
            bar(0,1.292,2.182,0,1.292,2.192,.026,brass,metal)
            dot(0,1.291,2.156,.067,.067,.026,gold,metal)
            for(let i=-2;i<=2;i++){
               B(i*.058,.762,2.052,.046,.382,.058,ivory,shell)
               dot(i*.058,.954,2.069,.021,.026,.018,gold,metal)
            }
         })
         const q=[[.019,2.205,.038],[.286,2.186,.069],[.422,2.087,.065],[.576,1.991,.051],
            [.734,1.883,.069],[.861,1.833,.054],[.921,1.696,.031],[.886,1.647,.012]]
         for(let i=0;i<3;i++){
            const path=q.map(([x,y,r])=>[x*s,y-i*.039,2.105-x*x*.233,r*(i===0?1:.636)])
            sweep(path,[red,gold,cream][i],7)
         }
         for(let x of [.303,.642]){
            const a=[]
            for(let i=0;i<18;i++){
               let r=.152*(1-i/19),u=i*.482
               a.push([(x+r*sin(u))*s,1.835+r*cos(u),2.121-x*x*.222,.018])
            }
            sweep(a,brass,5)
         }
         bead(.313*s,2.152,2.091,.039,brass)
         pod(.397*s,1.502,2.091,.104,.168,.056,0x95231c,.147*s,7)
      }
      B(0,1.119,2.062,.831,.719,.137,garnet,shell)
      for(let i=-7;i<=7;i++){
         const x=i*.049,h=.373+.235*cos(i*.433)
         bar(x,1.106,2.138,x,1.308+h,2.138,.021,gold,metal)
         bar(x,1.131,2.138,x,1.258,2.138,.024,cream,metal)
         bar(x,1.309+h,2.138,x,1.327+h,2.138,.024,brass,metal)
      }
      B(0,1.038,2.147,.933,.132,.136,red,shell)
      B(0,.992,2.221,1.056,.044,.04,gold,metal)
      B(0,.943,2.137,.946,.062,.184,ivory,shell)
      for(let j=-6;j<=6;j++)bead(j*.065,1.052,2.218,.025,brass)
      for(let j=0;j<7;j++)pod(.139*sin(tau*j/7),2.109+.061*cos(tau*j/7),2.163,.037,.091,.029,
         j%2?brass:ivory,-tau*j/7,6)
      bead(0,2.111,2.19,.055,red)
      flush(metal)
   }
   function valance(i){
      const {sweep,pod,bead,flush}=carving()
      for(let j=0;j<12;j++){
         const a=(i*12+j)*tau/192
         const x=7.603*sin(a),z=7.603*cos(a),p=(j%3?3.261:3.233)
         G(x,0,z,a,()=>{
            token(lamp,0,p,.0,.097,j%3?.093:.121,.048,j%2?gold:brass,wheel)
            if(!eco)token(lamp,0,p,.031,.046,.067,.036,j%2?gold:cream,wheel)
         })
      }
      const a=i*tau/16
      G(0,0,0,a,()=>{
         for(let k=0;k<5;k++){
            const u=(k/4-.5)*.793
            token(lamp,u,2.37,2.11,.082,.114,.064,k%2?gold:brass,wheel)
         }
         const pts=[]
         for(let j=0;j<12;j++){
            const x=j*.058
            pts.push([x-.322,2.844+.074*cos(x*11),2.504-.182*(x-.311)**2,.016])
         }
         sweep(pts,gold,4)
         pod(.023,3.119,2.503,.076,.093,.034,red,.021,6)
         bead(.022,3.084,2.554,.038,gold)
         flush(wheel)
      })
   }
   phase(masonryStart)
   function masonryStart(){if(!far)masonry()}
   if(!far){phase(slatework);phase(paving)}
   if(near){phase(lettering);phase(deckGrain);phase(terrazzo)}
   G(b.x,H,b.z,b.ry,()=>{
      phase(podium)
      // Slope and sidewall elevations already include H.
      G(0,-H,0,0,()=>phase(pavement))
      for(let i=0;i<8;i++)G(0,0,0,i*step,()=>{
         phase(function masonryBay(){archway(i)})
         phase(roofFacet)
      })
      phase(vane)
      phase(boxOffice)
      if(near)G(0,deck,0,0,()=>{
         for(let i=0;i<8;i++)phase(function mounts(){stable(i)})
         phase(machinery)
         phase(turntable)
         for(let j=0;j<16;j++)phase(function leversAt(){levers(j)})
         for(let j=0;j<2;j++)phase(function chariot(){coach(j)})
         phase(paintings)
         phase(scenery)
         phase(organ)
         for(let j=0;j<16;j+=4)phase(function ornaments(){
            for(let i=j;i<j+4;i++)valance(i)
         })
      })
   })
 }
 const host=window.FriedsamCarousel={gate,count:bays.length,rideAt,atTime:angle,centre:[0,0]}
 const site={bins,ignoreBins:bins,label:'Central Park Carousel',lon:-73.97525021194363,lat:40.76994104069476,
    north:-4.002368999535412,w:34,depth:54,h:14,nearRange:78,midRange:255,phased:true,phaseMid:true,
    init(k,b){terrain=k.height;grade=k.height(b.x,b.z)},build,prepareView,maskTree,maskFurniture,walk,block}
 ;(window.Landmarks||={}).friedsam=site
})()
