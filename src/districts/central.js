// Grand Central Terminal, 89 East 42nd. Local +Z faces Pershing Square.
// References and intentional simplifications in research/central.md.
;(()=>{
window.Landmarks ||= {}
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
// Counters face the buildings. The centre aisle and both crossing heads
// remain open. CityVendors owns the carts, the staff and their collision.
window.TerminalStalls=[
 [-109.532,-3844.032,-3.078846,0,0,10], // below the western clothing store
 [-55.184,-3847.847,-3.078846,6,0,18], // coffee on the east return
 [103.876,-3857.964,-3.078846,0,0,22] // on 42nd, east of Lexington
]
const gctBins=[[-33.287,66.712],[9.423,66.916],[27.288,66.884]]
const walls=[rect(.37,200,10.1,58),rect(-46.873,66.918,.24,.24),rect(-9.47,66.881,.24,.24),rect(-12.904,66.737,1.94,.56),rect(-19.399,66.991,.454,.454),rect(19.766,67.071,.454,.454),...gctBins.map(([x,z])=>rect(x,z,.567,.567))]
for(const s of [-1,1]){
  if(s>0)walls.push(rect(26.5*s,49.07,33,16.67))
  for(const z of [56.77,50.26,43.75])walls.push(rect(s*4.86,z,1.38,1.54))
  for(const z of [93.56,148.72,171.12])walls.push(rect(.37+s*4.63,z,1.38,1.54))
}
window.Landmarks.central={bins:['1035381','1085730'],get ignoreBins(){return window.PershingCafe?['1035381','1085730']:['1035381']},north:29,
 phased:true,phaseMid:true,
 exteriorGuests:[
   // Leave a broad path through the plaza, both street crossings and
   // the doors. Small groups face displays, bulletin boards or counters.
   {x:-36.44,z:58.298,y:.034,yaw:-2.99,role:'browse'},
   {x:-37.161,z:58.767,y:.034,yaw:2.714,role:'phone'},
   {x:-27.44,z:59.041,y:.034,yaw:2.986,role:'view'},
   {x:-28.168,z:59.29,y:.034,yaw:1.917,role:'view'},
   {x:-30.796,z:65.655,y:0,yaw:.507,role:'order'},
   {x:-12.572,z:65.93,y:0,yaw:-.275,role:'browse'},
   {x:-9.183,z:58.405,y:.034,yaw:-1.461,role:'phone'},
   {x:23.793,z:65.158,y:0,yaw:.396,role:'order'},
   {x:25.52,z:65.493,y:0,yaw:-1.092,role:'coffee'},
   {x:34.74,z:58.443,y:.034,yaw:2.913,role:'browse'},
   {x:35.429,z:59.01,y:.034,yaw:-2.67,role:'view'},
   {x:-8.937,z:44.517,y:.034,yaw:-1.873,role:'view'},
   {x:-8.667,z:53.269,y:.034,yaw:-1.457,role:'browse'},
   {x:8.805,z:51.698,y:.034,yaw:1.142,role:'view'},
   {x:8.386,z:51.05,y:.034,yaw:.712,role:'phone'}
 ],
 get walls(){
   const west=window.CentralArcade?.walls(rect)??[rect(-26.5,49.07,33,16.67)]
   return walls.concat(west,window.CentralHall?.walls(rect)??[rect(0,-10.1,89.75,66.8),rect(0,32.15,86,17.8)])
 },
 walk(x,z,eyeY){
   if(window.CentralArcade&&x> -24.362&&x<8.455&&z>=61.85&&z<62.121)return .034*(62.121-z)/.271
   return window.CentralArcade?.walk(x,z,eyeY)??window.CentralHall?.walk(x,z,eyeY)??null
 },
 block(x,z,eyeY){return window.CentralArcade?.block(x,z,eyeY)??window.CentralHall?.block(x,z,eyeY)??false},
 address(x,z,y){
   const platform=window.CentralTracks?.address(x,z,y)
   if(platform)return platform
   if(window.CentralArcade&&z>20.69&&z<57.29&&x< -35.34&&x> -40.78)return 'Shuttle Passage'
   if(z>=40.52)return '42nd Street'
   if(window.WhisperingGallery){
     if(y<-.52){
       if(z>24.29)return 'Oyster Bar'
       if(z>17.38&&Math.abs(x)<3.68)return 'Oyster Bar entrance'
       if(z<11.99)return 'Dining Concourse'
       if(Math.abs(x)<11.12)return 'Whispering Gallery'
     }
     if(z>8.08&&z<21.84&&Math.abs(x)>6.17)return 'Oyster Bar ramps'
     if(z>12.3&&z<21.06)return 'Oyster Bar bridge'
   }
   if(z>22.75)return 'Vanderbilt Hall'
   if(z>8.15)return '42nd Street Passage'
   if(Math.abs(x)>34.72&&y>4.72)return x>0?'East Balcony':'West Balcony'
   return 'Main Concourse'
 },
 prepareView(group,eye,site){window.CentralHall?.prepareView?.(group,eye,site)},
 build(k,b,lod=0){
 const {T,box,section,group,rod,plane}=k, pi=Math.PI, tau=2*pi, {sin,cos,sqrt}=Math
 const near=lod===0, far=lod>=2, rng=k.rng(19130202)
 const passage=near&&window.CentralArcade
 const cream=0xdad1bf, pale=0xeee2cc, granite=0xab9d90, shadow=0x776c64, deep=0x514b46,
       iron=0x3c3934, zinc=0x706e62, copper=0x789588, gold=0xbd914f, glass=0x30404a
 const side=[-1,1]
 // Canvas dimensions, UV periods and texels are fixed across builds.
 const cache=k.shared.gct ||= {}
 const phase=(!far&&k.phases)||(fn=>fn())
 let stone,tracery,rail,shop,lobby,bistro
 function mat(key,w,h,paint,opts={},tileX,tileY){
   if(!cache[key]){
     const map=k.tex(w,h,paint,true)
     if(tileX){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/tileX,1/tileY)}
     cache[key]=new T.MeshStandardMaterial({map,roughness:.78,...opts})
   }
   return cache[key]
 }
 const signPlane=new T.PlaneGeometry(),signMatrix=new T.Matrix4(),signSize=new T.Vector3(),disks={}
 function sign(x,y,z,w,h,m,ry=0){
   k.add(signPlane,m,signMatrix.makeRotationY(ry).scale(signSize.set(w,h,1)).setPosition(x,y,z))
 }
 function lettering(c,msg,x,y,width,height,ink,font='Times New Roman'){
   c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle'
   c.font='100px '+font;c.fillStyle=ink
   const step=83;c.scale(width/(step*msg.length),height/68)
   for(let i=0;i<msg.length;i++)c.fillText(msg[i],step*(i-(msg.length-1)/2),0)
   c.restore()
 }
 phase(function limestone(){
   stone=near?mat('ashlar',512,512,(c,w,h)=>{
     // Synchronous canvas readback here used to wait for every unrelated
     // drawing command on the GPU. Paint the grain first in a write-only
     // ImageData buffer, then composite the stone joints and runoff.
     const r=k.rng(921),grain=k.rng(700521),base=new Float32Array(32)
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const shade=180+r()*19
       if(i>=0)base[j*4+i]=shade
     }
     const im=c.createImageData(w,h),d=im.data
     let at=0
     for(let y=0;y<h;y++){
       const row=y>>6,offset=(row&1)<<6
       for(let x=0;x<w;x++){
         const v=base[row*4+(((x-offset)>>7)&3)]+grain()*16-8
         d[at++]=v;d[at++]=v-8;d[at++]=v-19;d[at++]=255
       }
     }
     c.putImageData(im,0,0)
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const x=128*(i+.5*(j%2)),y=j*64
       c.fillStyle='rgba(42,35,31,.51)';c.fillRect(x,y,128,2.3);c.fillRect(x,y,2,64)
       c.fillStyle='rgba(255,240,225,.55)';c.fillRect(x,y+2,128,1.5)
     }
     c.fillStyle='rgba(55,48,42,.018)'
     for(let i=0;i<1350;i++)c.fillRect(r()*w,r()*h,1+22*r(),6+100*r())
   },{},5.6,5.6):0xc9c0b4
   if(near&&!stone.userData.terminalStone){
     const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
     stone.userData.terminalStone=true
     stone.customProgramCacheKey=()=> 'gct-ashlar-weather'
     stone.onBeforeCompile=shader=>{
       shader.uniforms.gcBuilding={value:inv}
       shader.vertexShader='uniform mat4 gcBuilding; varying vec3 gcOut; varying vec3 gcN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         gcOut=(gcBuilding*modelMatrix*vec4(position,1.)).xyz;
         gcN=mat3(gcBuilding*modelMatrix)*normal;
       `)
       shader.fragmentShader=`
         varying vec3 gcOut;
         varying vec3 gcN;
         float terminalHash(vec2 p){
           vec3 q=fract(vec3(p.xyx)*vec3(.151,.193,.071));
           q+=dot(q,q.yzx+34.25);
           return fract((q.x+q.y)*q.z);
         }
         float terminalNoise(vec2 p){
           vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
           return mix(mix(terminalHash(i),terminalHash(i+vec2(1.,0.)),f.x),
                      mix(terminalHash(i+vec2(0.,1.)),terminalHash(i+vec2(1.)),f.x),f.y);
         }
       `+shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         {
         vec2 elevation=vec2(abs(gcN.z)>.51?gcOut.x:gcOut.z,gcOut.y);
         vec2 stoneUV=elevation*vec2(1.63,1.34);
         float d=terminalNoise(stoneUV*.813),fine=terminalNoise(stoneUV*7.4);
         float stains=terminalNoise(stoneUV*vec2(3.7,.34))*.61+terminalNoise(stoneUV*vec2(14.,.716))*.39;
         float y=gcOut.y;
         float age=.835+.263*d+.107*fine-.044*stains;
         float nearWindow=gcOut.z>37.?min(abs(abs(gcOut.x-.12)-23.7),abs(gcOut.x-.12)):abs(mod(gcOut.z+18.45,16.9)-8.45);
         float jamb=1.-smoothstep(4.3,4.87,nearWindow);
         float surround=(1.-smoothstep(21.4,25.72,y))*smoothstep(6.81,7.31,y);
         age*=1.-.116*jamb*surround;
         float ledge=1.-smoothstep(.0,.36,abs(y-26.861));
         ledge+=1.-smoothstep(.0,.61,abs(y-8.143));
         ledge+=1.-smoothstep(.0,.56,abs(y-5.52));
         float deposit=(1.-smoothstep(.0,1.411,max(y-.25,0.)))*.34;
         float run=pow(clamp(stains,.0,1.),2.)*.54;
         age*=1.-run*(.149+ledge)-.164*ledge-deposit;
         vec3 tone=mix(vec3(1.,.991,.972),vec3(.897,.862,.814),run+ledge*.14);
         float under=(1.-smoothstep(4.37,6.,y))*step(38.,gcOut.z)*(1.-smoothstep(6.31,11.,abs(gcOut.x)));
         age*=1.-.186*under;
         // Soot collects below the set-forward entablature and in the
         // lee of the paired shafts. The clock canopy sheds rain at the
         // returns, leaving darker seams between the upper courses.
         if(gcOut.z>38.91&&y>7.9){
           float xx=abs(gcOut.x-.12);
           float capital=min(abs(xx-6.07),min(abs(xx-8.99),min(abs(xx-14.67),
                         min(abs(xx-17.59),min(abs(xx-29.91),abs(xx-32.44))))));
           float shade=(1.-smoothstep(.82,2.58,capital))*(1.-smoothstep(26.45,27.,y));
           float band=1.-smoothstep(.0,2.12,abs(y-26.95));
           float plinth=1.-smoothstep(.02,.94,abs(y-29.8));
           float joint=abs(fract((elevation.x+2.37)*.536)-.5);
           float seam=(1.-smoothstep(.001,.018+fwidth(joint)*.21,joint))*smoothstep(27.15,28.2,y);
           age*=1.-.32*shade-.28*band-.21*plinth-.24*seam;
           age*=.92-.23*run;
           age*=1.-.19*smoothstep(32.,35.2,y);
         }
         diffuseColor.rgb*=tone*age;
         }
       `)
     }
   }
 })
 // Draw a closed strip of arch moulding or cut the curved spandrel into a square wall.
 function arch(x,y,z,rx,ry,r,d,m,n=20,top=0,angle=pi){
   const p=[],u=[],idx=[]
   for(let i=0;i<=n;i++){
     const a=pi/2+angle*(i/n-.5),X=x+rx*cos(a),Y=y+ry*sin(a)
     const aX=top?X:x+(rx+r)*cos(a),aY=top?top:y+(ry+r)*sin(a)
     for(const [P,Q,R] of [[X,Y,z],[aX,aY,z],[X,Y,z-d],[aX,aY,z-d]]){
       p.push(P,Q,R);u.push(P,Q)
     }
     if(i){
       const a=(i-1)*4
       idx.push(a,a+1,a+4,a+4,a+1,a+5)
       if(d)idx.push(a,a+4,a+2,a+4,a+6,a+2,a+1,a+3,a+5,a+3,a+7,a+5)
       if(!far&&top&&d)idx.push(a+2,a+6,a+3,a+6,a+7,a+3)
     }
   }
   geom(p,idx,u,m)
 }
 function geom(p,i,u,m){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   if(u.length)g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   g.setIndex(i);k.add(g,m)
 }
 function disk(x,y,z,w,h,m,n=20){
   const g=disks[n]??=new T.CircleGeometry(1,n)
   k.add(g,m,new T.Matrix4().makeScale(w,h,1).setPosition(x,y,z))
 }
 // Convex sculptural profiles, including tapered stone shafts and draped figures.
 function profile(x,y,z,rows,m,n=10,flute=0){
   let p=[],idx=[],u=[]
   rows.forEach(([Y,rx,rz=rx,dx=0,dz=0],j)=>{
     for(let i=0;i<n;i++){
       const a=i*tau/n,t=flute&&i%3===1?1-flute:1
       p.push(x+dx+rx*t*sin(a),y+Y,z+dz+rz*t*cos(a));u.push(rx*a,Y)
       if(j){
         const q=n*(j-1)+i,r=n*(j-1)+(i+1)%n
         idx.push(q,r,q+n,q+n,r,r+n)
       }
     }
   })
   if(flute&&near){
     // Colour in linear space. Flutes below the capital retain soiling
     // along their channels, strongest beside the projecting abacus.
     const pigment=cache.pigment ||= new T.MeshStandardMaterial({vertexColors:true,roughness:.915})
     const c=new Float32Array(p.length)
     for(let j=0;j<p.length;j+=3){
       const i=j/3%n,dy=y+rows[rows.length-1][0]-p[j+1]
       const wet=i%3===1?.646:1
       let v=wet*(.902+.058*sin(6.83*i+x)+.051*cos(p[j+1]*1.429+x))
       v*=.636+.364*Math.min(1,dy/2.837)
       v*=.64+.36*Math.min(1,(p[j+1]-y)/2.42)
       c[j]=v*.532;c[j+1]=v*.473;c[j+2]=v*.418
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.BufferAttribute(c,3))
     g.setIndex(idx);g.computeVertexNormals();k.add(g,pigment)
   }else geom(p,idx,u,m)
 }
 const pearl=new T.SphereGeometry(1,7,4)
 function blob(x,y,z,w,h,d,m,rz=0){
   k.add(pearl,m,new T.Matrix4().makeRotationZ(rz).scale(new T.Vector3(w,h,d)).setPosition(x,y,z))
 }
 function leaf(x,y,z,w,h,d,angle=0,m=cream){
   // Folded leaves. The raised midrib catches sun on the underside of
   // the wreath in the view up from 42nd Street.
   const p=[0,-.481*h,.07*d,.347*w,-.206*h,.239*d,.477*w,.044*h,.102*d,.282*w,.257*h,.31*d,
      0,.521*h,.079*d,-.282*w,.257*h,.31*d,-.477*w,.044*h,.102*d,-.347*w,-.206*h,.239*d,
      0,-.068*h,.76*d,.018*w,.216*h,d]
   for(let i=0;i<p.length;i+=3){
     const X=p[i],Y=p[i+1]
     p[i]=x+X*cos(angle)-Y*sin(angle);p[i+1]=y+X*sin(angle)+Y*cos(angle);p[i+2]+=z
   }
   geom(p,[0,1,8,1,2,8,2,3,9,3,4,9,4,5,9,5,6,9,6,7,8,7,0,8,8,2,9,8,9,6],[],m)
 }
 function wreath(x,y,z,w,h){
   arch(x,y,z,w,h,.244,.147,shadow,22,0,tau)
   for(let i=0;i<29;i++){
     const a=tau*i/29,c=cos(a),v=sin(a),t=c<0?-1:1
     const ink=i%3===1?0x928473:0xab9c8b
     leaf(x+(w+.128)*c,y+(h+.121)*v,z-.008,.429,.721,.327,a+t*.382,ink)
     leaf(x+(w+.268)*c,y+(h+.257)*v,z+.091,.271,.527,.254,a-t*.655,granite)
     if(i%3===0)blob(x+(w+.233)*c,y+(h+.194)*v,z+.183,.089,.121,.117,cream,a)
   }
   for(const s of side){
     blob(x+s*.168,y-h-.151,z,.238,.187,.196,cream,-s*.28)
     leaf(x+s*.237,y-h-.311,z+.081,.289,.423,.219,-s*.698,cream)
   }
 }
 function accolade(x,y,z){
   // Carved winged cartouches flanking the terminal name. The crown and
   // circular ornament are visible just below the outline of the pediment.
   disk(x,y,z+.07,1.562,1.426,granite,24)
   profile(x,y,z+.1,[[-1,.042,.067],[-.714,.546,.284],[-.16,.779,.343],[.63,.813,.424],[.707,.20,.08]],cream,9)
   wreath(x,y,z+.091,1.042,1.005)
   for(const s of side){
     blob(x+s*1.313,y+.337,z+.019,.376,.593,.326,cream,-s*.597)
     for(let i=0;i<5;i++){
       const a=(i-1)*.242,X=x+s*(1.452+.142*i),Y=y+.382-.35*i
       leaf(X,Y,z+.198,.555,1.12,.453,-s*(.571+a),i%2?granite:cream)
       leaf(X-s*.136,Y+.086,z+.341,.358,.78,.313,-s*(.71+a),cream)
     }
     for(let i=0;i<4;i++)leaf(x+s*(.173+.304*i),y+1.12+.281*sin(.997*i),z+.263,.49,.784,.338,-s*(.495+.27*i),cream)
   }
   for(let j=-2;j<=2;j++)leaf(x+j*.239,y+.192,z+.409,.227,.847,.302,-j*.211,pale)
   blob(x,y+.381,z+.656,.188,.213,.194,granite)
   leaf(x,y-.498,z+.527,.432,.883,.295,0,cream)
 }
 function column(x,z,r,sill,cap,pilaster){
   const bot=sill+2.9,top=cap-1.13,shaft=top-bot
   box(x,sill+1.38,z,2*r+.52,2.76,r*1.84,stone)
   if(far){box(x,(bot+cap)/2,z,1.9*r,cap-bot,1.7*r,cream);return}
   box(x,bot-.26,z,2.46*r,.37,2.15*r,cream)
   box(x,bot-.68,z,2.33*r,.13,2.09*r,granite)
   if(pilaster)box(x,(top+bot)/2,z,r*1.86,shaft,r*1.61,cream)
   else if(near){
     profile(x,bot,z,[[0,1.19*r],[.22,1.19*r],[.32,1.04*r],[.45,1.13*r],[.6,r]],cream,20)
     const rings=[[.58,r],[1.46,.996*r],[2.45,.987*r],[8.41,.967*r],[shaft-1.957,.907*r],[shaft-.691,.893*r],[shaft,.88*r]]
     profile(x,bot,z,rings,0xd4cabc,60,.061)
   }else profile(x,bot,z,[[0,r],[shaft,.88*r]],cream,9)
   box(x,cap-.18,z,2.42*r,.36,2.22*r,0xbbafa0)
   if(!near){box(x,cap-.71,z,2*r,.79,1.9*r,granite);return}
   profile(x,top-.22,z,[[0,r],[.16,r],[.21,.9*r],[.59,.97*r],[.82,1.09*r],[1.03,1.11*r]],granite,18)
   for(let i=-5;i<=5;i++){
     const a=i*.329,X=x+r*sin(a),Z=z+r*cos(a)
     group(X,top,Z,a,()=>{
       leaf(0,.29,-.06,.47,.943,.366,i%2?.19:-.19,0xb2a391)
       leaf(.17,.66,.1,.403,.729,.25,.29,0xc8bba8)
       leaf(-.084,.5,.186,.21,.377,.19,-.162,0x9d907f)
     })
   }
   for(const s of side){
     const X=x+s*r*.95
     arch(X,cap-.52,z+r*1.16,.108,.108,.101,.13,cream,10,0,tau)
     disk(X,cap-.52,z+r*1.14,.11,.11,shadow,9)
   }
 }
 // A continuous simulated reflection in the gridded leaded panes. Small lit
 // pendants seen dimly through glass vary separately for each arch.
 phase(function crossLights(){
   tracery=far?glass:mat('grille',256,512,(c,w,h)=>{
     const r=k.rng(411),g=c.createLinearGradient(0,0,0,h)
     ;['#151b21','#30414c','#405059','#404443','#343536','#20282d'].forEach((s,i)=>g.addColorStop(i/5,s))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let i=0;i<32;i++){
       c.fillStyle='rgba(19,23,31,'+r()*.34+')'
       c.fillRect(8*i,0,8,h)
     }
     for(let i=0;i<128;i++){
       c.fillStyle='rgba(238,198,161,'+r()*.13+')'
       c.fillRect(16*(i%16),Math.floor(i/16)*64,16,64)
     }
     for(let i=0;i<16;i++){
       const x=i*16,y=i*32
       c.fillStyle='#292827';c.fillRect(x,0,3,h);c.fillRect(0,y,w,2)
       c.fillStyle='#a49c86';c.fillRect(x,0,1.4,h);c.fillRect(0,y,w,1)
     }
   },{roughness:.28,metalness:.12})
 })
 function archBay(x,r,y0,spring,cap){
   const rise=spring+r-y0,n=near?28:far?8:14
   if(far)plane(x,y0+rise/2,-.54,2*r,rise,glass)
   else sign(x,y0+rise/2,-.54,2*r,rise,tracery)
   arch(x,spring,0,r,r,0,.6,stone,n,cap)
   if(far)return
   arch(x,spring,.14,r,r,.41,.19,cream,n)
   const m=near?8:6, metal=near?0x8b908a:zinc
   for(let j=1-m;j<m;j++){
     const t=j/m,h=spring-y0+r*sqrt(1-t*t)
     box(x+r*t,y0+h/2,-.36,j%3?.101:.147,h,.16,metal)
     if(near)box(x+r*t-.017,y0+h/2,-.267,.046,h,.043,0xb2b6b2)
   }
   for(let j=1;j<=8;j++){
     const y=y0+rise*j/9
     const w=y>spring?2*sqrt(r*r-(y-spring)**2):2*r
     box(x,y,-.32,w,.124,.14,metal)
     if(near&&j%2===0){
       box(x,y-.107,-.286,w,.047,.134,shadow)
       box(x,y+.074,-.249,w,.043,.127,granite)
     }
   }
   box(x,spring+r+.22,.17,.91,.93,.6,granite)
   if(!near)return
   arch(x,spring,.09,r+.42,r+.42,.22,.15,granite,n)
   arch(x,spring,.2,r+.58,r+.58,.119,.23,pale,n)
   arch(x,spring,-.26,r-.14,r-.14,.14,.31,iron,n)
   for(const s of side){
     box(x+s*(r-.084),(y0+spring)/2,-.255,.16,spring-y0,.32,iron)
     box(x+s*(r+.14),(y0+spring)/2,.07,.28,spring-y0,.14,cream)
     box(x+s*(r+.41),spring,.14,.82,.3,.42,cream)
   }
   for(let i=0;i<19;i++){
     const a=pi*(i+.5)/19
     box(x+(r+.3)*cos(a),spring+(r+.3)*sin(a),.15,.54,.023,.021,shadow,0,0,a)
   }
   box(x,spring+r+.75,.19,1.17,.24,.71,0x9b8d78)
   for(let j=-1;j<=1;j++){
     const X=x+j*.391,Y=spring+r+.337
     leaf(X,Y,.47,.521,1.38,.451,-j*.138,0x8c7f71)
     leaf(X,Y+.115,.648,.28,.84,.363,-j*.241,0xb3a596)
   }
   for(let i=-3;i<=3;i++)box(x+i*.152,spring+r+.846,.674,.071,.19,.16,0xb7a690)
   for(let j=0;j<8;j++){
     const cx=x+(rng()-.5)*r*1.38,cy=spring-rng()*7
     for(let i=-1;i<2;i++)plane(cx+i*.172,cy+.08*(i===0),-.5,.066,.111,bulb)
   }
 }
 const bulb=cache.bulb ||= new T.MeshStandardMaterial({color:0xecce8c,emissive:0xffcb83,emissiveIntensity:1.64})
 function oval(x,y,z,r,h){
   disk(x,y,z,r,h,near?tracery:glass,24)
   arch(x,y,z+.21,r,h,.18,.22,granite,near?20:12,0,tau)
   if(!near)return
   wreath(x,y,z+.31,r+.14,h+.14)
   for(let j=-2;j<=2;j++){
     box(x+j*r*.36,y,z+.065,.074,2*h*sqrt(1-(j*.36)**2),.11,zinc)
   }
   for(let j=-1;j<=1;j++)box(x,y+j*.652-.12,z+.07,r*(j?1.72:2),.086,.12,zinc)
   // Carved Laurel spandrel. Two tied sheaves hang beside the roundel,
   // with a scalloped lintel and a folded keystone at its crown.
   const relief=[0x928573,0xae9d86,0xbbae9f,0x837667]
   for(const t of side){
     for(const s of side){
       const B=x+t*(r+.29)
       for(let j=0;j<6;j++){
         const X=B-t*(.075+.181*j),Y=y+s*(h-.329+.334*sin(.54*j)+.051*j)
         leaf(X,Y,z+.319,.488,.869,.398,1.34*t*s-.174*j*t,relief[(j+(s>0?1:0))%4])
         leaf(X,Y+.148*s,z+.481,.313,.57,.297,.61*t*s-.122*j*t,relief[(j+1)%4])
       }
       blob(B-.042*t,y+s*(h-.138),z+.476,.193,.21,.239,granite,t*.437)
     }
     for(let i=0;i<=4;i++){
       const X=x+t*(r+.228+.111*cos(i)),Y=y+.322+i*.293
       leaf(X,Y,z+.398,.327,.529,.234,-t*(.641-.159*i),relief[(i+1)%4])
     }
   }
   box(x,y-h-.492,z+.102,3.42,.154,.29,0x9c8d7b)
   box(x,y-h-.65,z+.12,3.598,.123,.448,granite)
   leaf(x,y+h+.398,z+.4,.86,1.213,.47,0,0x9b8d79)
   leaf(x,y+h+.277,z+.645,.512,.896,.389,0,0xb6a898)
 }
 // Common order on 42nd and both cross elevations. Front uses paired
 // columns framing the rectangular and oculus bays, wings use pilasters.
 function facade(width,main){
   // Schedule decoration after the walls. A synchronous preview and a
   // streamed build then keep identical material-page boundaries.
   const ornament=[]
   const span=main?23.7:16.9,r=main?4.42:4.22,base=main?6:6.5,
         cap=main?27.25:26.95,spring=cap-1.49-r,edge=width/2
   const row=[-span,0,span]
   let left=-edge
   for(const x of row){
     const w=x-r-left
     box(left+w/2,(cap+base)/2,-.42,w,cap-base,.84,stone)
     if(near)ornament.push(function glazing(){archBay(x,r,base,spring,cap)})
     else archBay(x,r,base,spring,cap)
     left=x+r
   }
   box((left+edge)/2,(cap+base)/2,-.42,edge-left,cap-base,.84,stone)
   box(0,(cap+base)/2,-1.52,width,cap-base,1.19,stone)
   for(const s of side){
     if(main){
       const mid=span/2*s
       if(!far){
         sign(mid,14.6,.024,3.26,8.98,tracery)
         for(let j=-3;j<=3;j++)box(mid+j*.55,14.6,.076,j%3?.062:.118,9.03,.123,j%3?shadow:zinc)
         for(let q=-2;q<=2;q++)box(mid,14.6+q*1.811,.134,3.32,.096,.146,zinc)
         box(mid,19.31,.14,3.98,.36,.36,cream)
         oval(mid,22.7,.02,1.389,1.974)
       }
       for(const [x,flat] of [[6.07],[8.99],[14.67],[17.59],[29.91],[32.44,true]])
         ornament.push(function flute(){column(s*x,flat?.07:1.04,1.045,base,cap,flat)})
     }else{
       ornament.push(function pilaster(){for(const x of [6.22,10.68,23.12])column(s*x,.38,1.035,base,cap,true)})
     }
   }
   for(let i=0;i<4;i++){
     const L=i===0?-edge:row[i-1]+r,R=i===3?edge:row[i]-r
     if(!far){
       box((L+R)/2,base+1.129,.53,R-L-.042,2.302,1.25,stone)
       for(const y of [base+.27,base+.78,base+2.3])
         box((L+R)/2,y,.59,R-L+.064,.188,1.51,cream)
       if(near&&i>0&&i<3)box((L+R)/2,spring-.24,.124,R-L,.24,.324,granite)
     }
   }
   const crown=main?33.79:33.47
   box(0,(crown+cap-.047)/2,-.31,width,crown-cap+.047,2.74,stone)
   for(const [y,h,d,m] of [[.18,.36,2.38,cream],[2.75,.34,2.49,granite],[3.12,.39,2.83,cream],[6.51,.23,1.62,cream]]){
     box(0,cap+y,d/2-.68,width+.33,h,d+1.4,m)
   }
   if(far){for(const task of ornament)phase(task);return}
   for(const [y,h,d,m] of [[.58,.13,2.08,pale],[.89,.13,2,cream],[2,.16,1.99,granite],[2.17,.17,2.21,cream],[2.49,.33,1.93,shadow],[3.43,.18,2.76,pale],[4.07,.1,1.22,cream],[5.67,.15,1.23,cream],[6.11,.12,1.27,granite]]){
     box(0,cap+y,d/2-.05,width+.16,h,d+.11,m)
   }
   if(near)for(let x=-edge+.27;x<edge;x+=.59)box(x,cap+2.53,2.16,.32,.53,.57,cream)
   for(const s of side){
     const x=s*(edge-4.69)
     box(x,cap+5.05,1.34,6.58,3.34,1.34,stone)
     arch(x,cap+5.56,2.21,3.18,1.66,.28,.74,cream,16)
     if(near){
       disk(x,cap+5.56,2.04,3.2,1.67,stone)
       disk(x,cap+5.22,2.18,1.33,1.44,granite)
       wreath(x,cap+5.22,2.24,1.38,1.4)
       for(const t of side)for(let j=0;j<8;j++)
         leaf(x+t*(.4+j*.246),cap+3.89+.069*j*j,2.1,.74,1.03,.47,-t*.58)
     }
     if(main){
       const X=s*12.48
       box(X,cap+5,1.54,4.68,3.17,1.16,stone)
       if(near)ornament.push(function frontCartouche(){accolade(X,cap+5.05,2.173)})
     }
   }
   for(const task of ornament)phase(task)
 }
 // Green twin pendant facing 42nd Street, reconstructed from the 2025
 // street photograph. Local +Z is the roadway. Centre the iron foot on
 // the furnishing strip between the corner hydrant and the next tree.
 function eastPendant(){
   const green=0x44635b,light=0x758b79,edge=0x91a28f,leaf=0x516955,dark=0x274339
   const arms=(s,pts,r,m=green)=>{
     for(let j=1;j<pts.length;j++){
       const [x,y,z=0]=pts[j-1],[X,Y,Z=0]=pts[j]
       rod(s*x,y,z,s*X,Y,Z,r,m,7)
     }
   }
   profile(0,0,0,[[-.089,.274],[.127,.274],[.177,.224],[.244,.215],[.27,.228],[.318,.228],[.326,.194],[.944,.183],[1.12,.154],[1.219,.117],[1.318,.116],[1.367,.138],[1.399,.132],[1.429,.108],[4.91,.078],[5.597,.072],[6.211,.071],[6.297,.055]],green,14)
   for(let i=0;i<12;i++){
     const a=i*pi/6
     rod(.191*cos(a),.371,.191*sin(a),.157*cos(a),1.071,.157*sin(a),.023,i%2?leaf:dark,5)
   }
   for(const [y,r] of [[.088,.281],[.343,.226],[1.118,.189],[1.244,.149],[1.323,.154],[3.492,.11],[5.274,.133],[5.396,.128],[5.682,.147],[6.242,.096]])
     profile(0,y,0,[[0,r*.819],[.012,r],[.054,r],[.071,r*.78]],light,14)
   blob(0,6.318,0,.089,.131,.089,green)
   for(const s of side){
     arms(s,[[.019,5.676],[.216,5.995],[.347,6.272],[.538,6.517],[.743,6.647],[.929,6.661],[1.132,6.574],[1.268,6.369],[1.27,6.154]],.052,light)
     arms(s,[[0,5.313],[.21,5.372],[.421,5.618],[.493,5.747],[.578,6.136],[.734,6.443],[.932,6.61]],.028,green)
     arms(s,[[.116,5.836],[.243,5.862],[.318,5.778],[.29,5.637],[.159,5.623],[.141,5.712]],.022,leaf)
     arms(s,[[.531,6.038],[.426,6.11],[.363,6.12],[.336,6.045],[.384,5.991]],.021,green)
     for(let i=0;i<3;i++)blob(s*(.785-i*.101),6.481-i*.082,0,.054,.148,.047,leaf,-s*(.55+i*.293))
     box(s*.261,5.293,0,.479,.052,.148,dark)
     profile(1.268*s,5.588,0,[[-.092,.024],[0,.121],[.086,.178],[.174,.194],[.308,.166],[.371,.104]],0xc1ceb8,12)
     profile(1.268*s,5.913,0,[[.004,.149],[.02,.234],[.062,.217],[.124,.148],[.161,.131],[.177,.142],[.232,.089],[.31,.078]],green,14)
     profile(1.268*s,5.869,0,[[.01,.167],[.045,.22],[.061,.205]],edge,12)
     for(let j=0;j<6;j++){
       const a=j*pi/3
       arms(s,[[1.268,5.471],[1.268+.181*cos(a),5.649,.181*sin(a)],[1.268+.203*cos(a),5.774,.203*sin(a)],[1.268+.178*cos(a),5.91,.178*sin(a)]],.013,green)
     }
     blob(1.268*s,5.46,0,.04,.089,.04,dark)
   }
 }
 // The Grand Central Partnership fits paired newspaper racks and painted
 // receptacles along this corridor. Faces share one small page. Covers,
 // prices and illustrated destinations are fictional.
 function curbHardware(){
   const jade=0x274338,paint=0x355445,lip=0x537265,black=0x161914
   const titles=['Press','THEATRE','where','METRO','Field Notes','MIDTOWN','NIGHT OUT','April']
   const covers=mat('streetPress',512,512,c=>{
     const r=k.rng(92274)
     const paper=['#a83f28','#c26023','#cdc4a3','#256587','#49634c','#d1b14f','#812d36','#b4d6dd']
     const block=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
     const type=(s,x,y,w,f,col='#ffefcf')=>{c.textAlign='center';c.fillStyle=col;c.font=f;c.fillText(s,x,y,w)}
     block(0,0,512,512,'#23382f')
     for(let i=0;i<8;i++){
       c.save();c.translate((i%4)*128,(i>>2)*162)
       block(0,0,128,162,'#d7ceb1')
       block(6,8,116,137,paper[i])
       const title=i===0||i===7
       if(title){
         block(7,8,114,2,'#fff4db')
         block(7,36,114,2,'#382a2b')
       }else block(9,9,110,26,'#1914116c')
       type(titles[i],64,31,106,title?'italic bold 30px Georgia':'bold 25px Arial')
       if(i%2){
         c.fillStyle='#efe394';c.beginPath();c.arc(79,85,29,0,tau);c.fill()
         for(let u=0;u<9;u++){
           const ht=17+38*r()
           block(9+12*u,133-ht,12,ht,u%2?'#514039':'#29282a')
           for(let x=0;x<2;x++)for(let y=0;y<4;y++)if(r()<.65)block(10+12*u+5*x,137-ht+4*y,2,2,'#f7d78b')
         }
         block(28,66,9,59,'#443b34');block(30,62,6,58,'#342e29');block(32,49,2,25,'#4d3d2e')
       }else{
         c.save();c.translate(64,86);c.rotate(.113*i)
         for(let j=0;j<9;j++){
           c.fillStyle=j%2?'#efd9b7':'#342e32'
           c.beginPath();c.moveTo(-7,0);c.lineTo(-12,-41);c.lineTo(12,-28);c.lineTo(7,0);c.fill();c.rotate(.695)
         }
         c.restore()
       }
       type(i%2?'City weekends':'Spring guide',64,142,93,'bold 13px Arial')
       for(let v=0;v<28;v++)block(r()*125,150,r()*7,3,'#302420')
       c.restore()
     }
     const draw=(y,t1,t2)=>{
       block(2,y+3,250,57,'#1b362e');block(8,y+8,237,1,'#c09953')
       type(t1,127,y+32,220,'bold 22px Georgia','#fce5c7')
       type(t2,127,y+49,212,'bold 13px Arial','#dfba75')
     }
     draw(324,'GRAND CENTRAL','P A R T N E R S H I P')
     draw(386,'MIDTOWN','P A P E R  •  G U I D E S')
     draw(448,'L I T T E R','KEEP OUR STREETS CLEAN')
     for(let i=0;i<2;i++){
       c.save();c.translate(255+127*i,324)
       block(2,0,126,188,i?'#922d2d':'#244b65')
       block(7,4,116,180,i?'#ae4a2b':'#136656')
       type('GRAND',65,34,108,'bold 28px Georgia')
       type('CENTRAL',65,58,106,'bold 23px Georgia')
       c.fillStyle=i?'#efb869':'#d2cc94';c.beginPath();c.arc(65,113,43,0,tau);c.fill()
       if(i){
         for(let j=0;j<12;j++){
           const a=tau*j/12
           block(63+34*sin(a),111+34*cos(a),5,5,'#1e322b')
         }
         c.beginPath();c.moveTo(49,90);c.lineTo(65,113);c.lineTo(86,104)
         c.strokeStyle='#4b2c23';c.lineWidth=6;c.stroke()
       }else{
         for(const dx of [-22,0,22]){
           const y=dx?108:91
           block(56+dx,y,18,46,'#263f3a')
           block(59+dx,y-7,12,8,'#263f3a')
           block(64+dx,y-17,2,13,'#263f3a')
           for(let u=0;u<5;u++)block(59+dx,y+u*6+3,12,2,'#967854')
         }
       }
       type(i?'42ND STREET':'M I D T O W N',65,174,105,'bold 14px Arial')
       c.restore()
     }
   },{roughness:.6})
   const panel=new T.PlaneGeometry(),uv=panel.attributes.uv,pose=new T.Matrix4()
   function decal(x,y,z,w,h,left,top,width,height){
     for(let i=0;i<4;i++)uv.setXY(i,(left+(i%2?width:0))/512,1-(top+(i>1?height:0))/512)
     k.add(panel,covers,pose.makeScale(w,h,1).setPosition(x,y,z))
   }
   function bin(){
     profile(0,.001,0,[[0,.292],[.075,.302],[.091,.292],[.151,.265],[.885,.301],[.891,.333],[.963,.334],[1.021,.316],[1.054,.192]],jade,14)
     profile(0,.002,0,[[1.052,.191],[.876,.172],[.831,.002]],black,14)
     for(const y of [.125,.866,1.033])profile(0,y,0,[[0,.289],[.01,.316],[.034,.314],[.046,.294]],paint,14)
     for(let j=0;j<18;j++){
       const a=tau*j/18
       box(sin(a)*.297,.524,cos(a)*.297,.052,.718,.029,j%2?paint:lip,a,.038)
     }
     for(const a of [pi,0])group(0,.589,0,a,()=>{
       box(0,0,.315,.294,.194,.031,black)
       decal(0,0,.334,.276,.161,5,453,241,52)
     })
   }
   function press(){
     for(const a of side){
       box(.606*a,.157,0,.131,.297,.253,jade)
       box(.606*a,.022,0,.251,.051,.36,lip)
       box(.606*a,.07,0,.178,.061,.302,paint)
       box(.925*a,.772,0,.041,1.009,.52,jade)
       box(.932*a,.813,0,.047,.869,.404,paint)
     }
     box(0,.755,0,1.827,1.022,.474,jade)
     box(0,1.274,0,1.931,.067,.551,lip)
     box(0,1.309,0,1.881,.024,.522,paint)
     for(const y of [.259,.701,1.151])box(0,y,.218,1.896,.036,.111,lip)
     for(let j=0;j<4;j++)for(let l=0;l<2;l++){
       const x=(j-1.5)*.456,y=.484+l*.442
       box(x,y,.243,.438,.433,.028,black)
       box(x,y,.264,.413,.412,.021,paint)
       box(x,y,.278,.378,.37,.018,black)
       decal(x-.009,y,.292,.302,.337,j*128+3,l*162+4,121,153)
       box(x+.174,y-.032,.309,.022,.128,.038,0x232729)
       box(x+.147,y+.154,.313,.037,.029,.032,0x9e9885)
       box(x-.202,y-.081,.288,.014,.166,.022,lip)
     }
     decal(0,1.201,.252,.677,.101,5,326,245,59)
     group(0,0,0,pi,()=>{
       box(0,.739,.238,1.738,.821,.029,paint)
       box(0,.752,.26,1.661,.72,.024,jade)
       decal(0,.759,.288,1.303,.343,4,330,245,52)
     })
   }
   function hanging(j){
     const top=j?3.208:3.363
     for(const y of [top,top+1.276]){
       rod(.018,y,0,.945,y,0,.025,0x33493d,6)
       blob(.937,y,0,.036,.038,.038,lip)
     }
     for(const y of [top+.112,top+1.222])profile(0,y,0,[[-.024,.099],[.023,.099]],lip,10)
     box(.499,top+.638,0,.829,1.241,.021,j?0xb96245:jade)
     for(const a of [0,pi])group(.499,top+.638,0,a,()=>decal(0,0,.016,.819,1.239,260+127*j,330,120,177))
   }
   group(-19.399,0,66.991,0,()=>{eastPendant();hanging(1)})
   group(19.766,0,67.071,pi,()=>hanging(0))
   for(const [x,z] of gctBins)group(x,0,z,.117*x,bin)
   group(-12.904,0,66.737,pi,press)
 }
 function statue(){
   // The clock is the datum for the proportions of Coutan's group.
   const dial=far?gold:mat('tiffany',512,512,(c,w)=>{
     c.translate(w/2,w/2)
     const circle=(radius,ink,fill=false,l=3)=>{
       c.beginPath();c.arc(0,0,radius,0,tau)
       if(fill){c.fillStyle=ink;c.fill()}
       else {c.lineWidth=l;c.strokeStyle=ink;c.stroke()}
     }
     // Twelve curved fields of dark glass. Model the brass dividers,
     // inner chapter ring and light-through-glass Roman strokes separately
     // so the markers still read on the south sidewalk.
     circle(256,'#271c1c',true)
     circle(251,'#b48b3f',true)
     circle(246,'#3f3429',true)
     circle(237,'#171723',true)
     circle(140,'#0d2433',true)
     const rand=k.rng(911)
     for(let i=0;i<1270;i++){
       const a=rand()*tau,r=Math.sqrt(rand())*131
       c.fillStyle=['#335368','#21435e','#23415b','#0c1725','#173645','#15202f'][i%6]
       c.fillRect(cos(a)*r-4,sin(a)*r-4,8,8)
     }
     const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
     for(let i=0;i<12;i++){
       c.save();c.rotate(i*pi/6)
       c.beginPath()
       c.moveTo(-57,-228);c.arc(0,0,235,-1.817,-1.325)
       c.lineTo(34,-135);c.arc(0,0,139,-1.324,-1.818,true);c.closePath()
       c.fillStyle=['#181524','#22131e','#181528','#27121e','#100e1a','#47111a'][i%6]
       c.fill();c.lineWidth=5;c.strokeStyle='#96662c';c.stroke()
       c.lineWidth=2.4;c.strokeStyle='#f1c760';c.stroke()
       c.save();c.translate(0,-185);c.scale(.61,1.25);c.font='96px Times New Roman'
       c.textAlign='center';c.textBaseline='middle'
       c.shadowBlur=2;c.shadowColor='#ffffff'
       c.fillStyle='#fffae5';c.fillText(numerals[i],0,3,128)
       c.restore()
       // Small rosette cutouts and chased scrolls in the bronze centre.
       c.strokeStyle='#c39d4a'
       c.beginPath();c.moveTo(0,-135);c.bezierCurveTo(-48,-123,-6,-68,0,-22)
       c.bezierCurveTo(6,-68,48,-123,0,-135);c.stroke()
       c.beginPath();c.arc(0,-113,7.65,0,tau);c.stroke()
       c.lineWidth=2.3;c.strokeStyle='#ae873c'
       c.beginPath();c.moveTo(-56,-225);c.lineTo(-34,-142);c.stroke()
       c.beginPath();c.moveTo(-33,-229);c.quadraticCurveTo(-63,-194,-27,-146);c.stroke()
       c.beginPath();c.moveTo(33,-229);c.quadraticCurveTo(63,-194,27,-146);c.stroke()
       c.restore()
     }
     for(const j of [26,132,138,237,244,251])circle(j,'#f5c85b',false,j===138||j===244?6:3)
     for(let j=0;j<60;j++){c.rotate(pi/30);c.fillStyle='#452e23';c.fillRect(-1.7,-250,3.4,j%5===4?13:8)}
   },{roughness:.27,emissive:0xfff7df,emissiveIntensity:.63})
   if(!far&&!dial.emissiveMap){
     // The booth and façade keep the same simulated 10:10 start and rate.
     dial.emissiveMap=dial.map
     dial.customProgramCacheKey=()=> 'gctTiffany'
     dial.onBeforeCompile=q=>{
       q.uniforms.stationTime=k.time||{value:0}
       q.fragmentShader='uniform float stationTime;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 d=vMapUv-.5;
         vec2 angle=(36600.+stationTime)*vec2(.00174532925,.0001454441);
         vec2 u=d.x*cos(angle)-d.y*sin(angle),v=d.x*sin(angle)+d.y*cos(angle);
         vec2 blade=abs(u)-mix(vec2(.011,.016),vec2(.002),smoothstep(.17,.416,v));
         vec2 f=max(blade,max(v-vec2(.429,.309),-.092-v));
         vec2 jewel=v-vec2(.323,.215);
         f=min(f,abs(u)+abs(jewel)*.5-vec2(.019,.026));
         float edge=min(min(f.x,f.y),length(d)-.034);
         float aa=max(.001,.42*fwidth(edge));
         outgoingLight=mix(vec3(.046,.019,.004),outgoingLight,smoothstep(-aa,aa,edge-.007));
         outgoingLight=mix(vec3(2.4,1.55,.42),outgoingLight,smoothstep(-aa,aa,edge));
         #include <opaque_fragment>`)
     }
   }
   box(0,-4.31,.05,18.3,3.82,2.65,stone)
   if(!far){
     const tablet=mat('tablet',1024,192,c=>{
       c.fillStyle='#a69a86';c.fillRect(0,0,1024,192)
       c.strokeStyle='#948575';c.lineWidth=6;c.strokeRect(7,9,1010,174)
       for(const [t,y,w] of [['GRAND CENTRAL',64,830],['TERMINAL',135,508]]){
         lettering(c,t,514,y+2,w,48,'#d6c8b2')
         lettering(c,t,512,y,w,48,'#574f42')
       }
     })
     sign(0,-4.27,1.397,15.02,2.78,tablet)
     for(const s of side){
       box(8.33*s,-4.23,1.31,1.26,3.21,.71,granite)
       if(near)for(let i=0;i<7;i++){
         const y=-5.487+i*.406
         blob(8.33*s,y,1.672,.137,.24,.118,0x8f8273)
         for(let t of side)leaf(8.33*s+.158*t,y+.068,1.739,.368,.581,.274,.581*t,0xb8aa96)
       }
     }
     box(0,-5.79,1.1,18.34,.25,1.1,cream)
   }
   box(0,-2.61,.35,19.08,.41,3.11,near?0xa49a8d:cream)
   disk(0,-2.49,1.31,9.33,3.65,stone)
   arch(0,-2.49,1.79,9.15,3.58,.33,1.91,cream,far?10:24)
   if(!far){
     arch(0,-2.49,1.57,8.68,3.18,.33,.33,granite)
     arch(0,-2.49,1.92,9.48,3.91,.19,1.71,pale)
   }
   disk(0,0,1.96,2.72,2.72,near?0x928272:cream)
   disk(0,0,2.08,2,2,dial,far?12:48)
   if(!far){
     arch(0,0,2.18,2.02,2.02,.17,.31,granite,40,0,tau)
     arch(0,0,2.17,2.21,2.21,.43,.95,0xb5a693,40,0,tau)
     for(const [r,w,z] of [[1.97,.055,2.131],[2.132,.033,2.208]])arch(0,0,z,r,r,w,.076,0xf4ce84,48,0,tau)
     blob(0,0,2.3,.16,.16,.13,gold)
   }
   if(far){
     box(0,5.94,.71,1.73,8.81,1.87,cream)
     box(0,5.84,.71,9.2,.88,1.45,cream)
     for(const s of side)box(5.65*s,2.24,.66,5.08,1.91,1.6,cream,0,0,-s*.53)
     return
   }
   if(near&&window.CentralSculpture){
     window.CentralSculpture.build(k)
     return
   }
   // Main body forms remain distinct from the spread eagle at mid distance.
   const limb=(x,y,z,X,Y,Z,r,m=cream)=>{
     if(!near||r<.1)return rod(x,y,z,X,Y,Z,r,m,near?7:5)
     const a=new T.Vector3(x,y,z),b=new T.Vector3(X,Y,Z)
     const up=b.clone().sub(a).normalize()
     const side=new T.Vector3(0,0,1).cross(up).normalize()
     const out=up.clone().cross(side)
     const p=[],idx=[]
     for(const [j,[t,s]] of [[-.084,.38],[.03,.91],[.33,1.14],[.61,1.02],[.96,.76],[1.051,.36]].entries()){
       const ctr=a.clone().lerp(b,t)
       for(let i=0;i<9;i++){
         const f=tau*i/9
         p.push(...ctr.clone().addScaledVector(side,r*s*cos(f)).addScaledVector(out,r*s*sin(f)).toArray())
         const q=9*j+i,v=9*j+(i+1)%9
         if(j)idx.push(q-9,v-9,q,v-9,v,q)
       }
     }
     geom(p,idx,[],m)
   }
   for(const s of side){
     blob(s*2.96,5.91,.43,2.72,.61,.78,cream,s*.12)
     blob(s*5.29,2.45,.46,1.28,1.19,1.06,cream,-s*.5)
     blob(s*3.94,2.46,.08,1.39,1.06,.89,granite,s*.61)
     blob(s*5.21,4.06,.59,.53,.69,.53,cream,s*.26)
     blob(s*6.42,1.36,.49,2.97,.91,1.13,cream,-s*.51)
     limb(.75*s,9.15,1.13,2.09*s,9.16,1.18,.34)
     limb(2.09*s,9.16,1.18,(s===1?2.76:3.47)*s,9.82,1.56,.23)
   }
   blob(0,4.39,.14,1.39,2.12,1.09,granite)
   blob(-.16,8.79,.37,2.09,1.33,.76,granite)
   profile(0,0,1.25,[[6.36,.66,.49],[6.97,.95,.59],[7.71,.64,.51,-.13],[8.75,1.02,.64],[9.26,1.21,.59],[9.49,.41,.31],[9.9,.31,.26]],cream,near?15:7)
   blob(-.14,10.11,1.54,.53,.67,.53,cream,.25)
   blob(-.1,10.39,1.51,.67,.41,.68,granite,.18)
   limb(-.73,6.86,1.26,-.54,2.64,2.13,.265)
   limb(.41,6.88,1.46,1.15,5.34,1.88,.39)
   limb(1.15,5.34,1.88,2.11,3.2,1.67,.24)
   if(!near)return
   function face(x,y,z,s,beard){
     blob(x+s*.15,y-.091,z,.33,.44,.34,cream)
     for(const h of side){
       const X=x+h*.136+s*.19
       blob(X,y+.051,z+.31,.125,.046,.065,shadow)
       blob(X,y+.111,z+.29,.18,.061,.099,pale,-h*.18)
       blob(X,y-.061,z+.24,.148,.119,.102,cream)
       blob(X,y+.237,z+.27,.25,.131,.21,cream,h*.25)
     }
     leaf(x+.24*s,y-.033,z+.35,.15,.31,.12,-s*.19)
     blob(x+s*.22,y-.207,z+.283,.138,.029,.066,granite)
     for(let i=0;i<8;i++){
       const a=i*.76
       blob(x+.31*cos(a),y+.26+.17*sin(a),z+.28*sin(a),.17,.22,.2,granite,a)
       if(beard)blob(x+s*.17+.25*cos(a),y-.37+.13*sin(a),z+.22*sin(a),.17,.29,.17,granite,a*.18)
     }
   }
   face(-.16,10.09,1.78,-1,false)
   face(5.16,4, .85,-1,false)
   face(-5.15,4.12,.78,1,true)
   for(const s of side){
     // Helmet, pectorals, talons, eagle pinions, cornucopia garlands.
     for(let j=0;j<5;j++){
       leaf((.47+.04*j)*s,10.66-j*.057,1.67,.181,1.07,.21,-s*(.51+j*.17),pale)
       const X=1.51+j*.16
       blob(s*X,7.23+.42*j,.72,.32,.96,.33,granite,-s*(.57-.21*j))
       blob(s*(X+.08),7.42+.42*j,.91,.09,.87,.12,cream,-s*(.57-.21*j))
     }
     blob(s*1.07,9.17,1.18,.55,.39,.39,cream)
     blob(s*2.06,9.19,1.18,.3,.24,.224,cream)
     blob(.31*s,9.37,1.62,.58,.101,.19,pale,-s*.11)
     blob(.48*s,9.01,1.74,.59,.36,.24,cream,s*.09)
     for(let j=0;j<3;j++)blob((.29-j*.031)*s-.07,8.52-j*.338,1.71-j*.022,.34,.27,.117,cream)
     blob(s*1.32,4.74,.03,.78,1.27,.56,granite,-s*.29)
     blob(.61*s,6.27,1.67,.49,.99,.52,cream,s*.24)
     for(let i=0;i<9;i++){
       const u=i/8
       blob(s*(1.18+3.57*u),5.62+.68*u,.84,.32+.28*u,1.14,.38,cream,-s*(.84+.59*u))
       blob(s*(1.38+2.98*u),5.31+.83*u,.97,.245,1.08,.29,cream,-s*(.54+.67*u))
       leaf(s*(1.17+3.54*u),5.57+.64*u,1.17,.27,1.66,.177,-s*(.84+.59*u),pale)
       blob(s*(2.65+i*.33),-1.13-1.22*sin(u*pi*.8),2.01,.32,.28,.28,cream)
       leaf(s*(2.65+i*.33),-1.19-1.26*sin(u*pi*.8),2.23,.48,.83,.32,s*(1.4-u*2))
     }
     wreath(s*5.37,-1.82,1.93,.42,.46)
     const X=s>0?2.77:-3.49
     blob(X,9.88,1.57,.31,.24,.26,cream)
     for(let i=-2;i<3;i++)limb(X+.064*i,9.87,1.62+i*.062,X+s*(.28+i*.037),10.13+.04*i,1.68+i*.07,.056)
   }
   profile(-.1,0,1.38,[[6.1,.52,.56,.4],[6.73,.96,.76],[7.19,.93,.73],[7.49,.66,.61]],granite,14)
   for(let j=0;j<5;j++)blob(.06*j,6.67+j*.122,2.02,.86,.113,.19,cream,.33-.07*j)
   blob(-.54,3.78,1.97,.307,.82,.33,cream)
   blob(-.57,2.6,2.22,.21,.23,.44,cream)
   blob(1.58,4.44,1.88,.242,.731,.312,cream,.39)
   blob(2.07,3.17,1.73,.24,.33,.28,cream)
   blob(-.98,5.17,1.61,.44,.46,.42,cream)
   leaf(-1.17,4.91,2.03,.34,.49,.27,.3,granite)
   blob(-1.17,5.24,1.97,.047,.061,.051,deep)
   // Mercury's caduceus and raised serpents.
   limb(1.56,7.11,1.53,3.17,10.46,1.69,.069,shadow)
   for(let i=0;i<3;i++)arch(2.42+.21*i,9.16+.44*i,1.87,.296,.32,.075,.16,granite,12,0,tau)
   // Hercules looking up to Mercury, outstretched arm and club.
   profile(-4.41,0,.96,[[1.48,.82,.51,.43],[2.14,.74,.58,.12],[2.52,.73,.66],[3.19,1.17,.61,-.08],[3.73,.86,.48,-.13],[3.92,.44,.36,-.39]],cream,14)
   for(const s of side){
     blob(-4.49+.5*s,3.17,1.45,.65,.39,.25,cream,.27)
     for(let j=0;j<3;j++)blob(-4.24+.26*s,2.7-j*.281,1.46-j*.022,.31,.248,.093,cream)
   }
   limb(-3.75,3.64,1,-2.28,3.19,1.01,.32)
   limb(-2.28,3.19,1.01,-1.26,4.53,.73,.25)
   blob(-2.29,3.23,1.09,.34,.31,.29,cream)
   blob(-3.38,3.59,1,.47,.38,.42,cream)
   blob(-5.29,3.36,.95,.47,.43,.44,cream)
   blob(-6.78,2.72,1.29,.22,.26,.21,cream)
   for(let i=0;i<24;i++){
     const a=i/23
     blob(-3.69+.61*a+.11*cos(i*2),1.32+1.64*a,1.52+.18*sin(i*2),.19,.21,.21,cream)
   }
   limb(-5.25,3.24,.8,-6.23,2.29,1.14,.26)
   limb(-6.23,2.29,1.14,-6.81,2.73,1.29,.21)
   limb(-6.67,2.92,1.32,-7.64,-.92,1.59,.102,granite)
   for(const j of [0,1]){
     const X=-5.06-j*1.58
     blob(X+.46,1.39,1.22,.96,.4,.52,cream,-.25)
     limb(X,1.43,1.21,X-.95,.11-j*.64,1.29,.28)
   }
   // Minerva's gathered robe, bent knee, writing hand, tablet and globe.
   blob(4.51,2.71,.91,1.13,1.43,.79,cream,-.34)
   blob(5.62,3.94,1.36,.22,.17,.17,cream)
   blob(5.47,3.22,1.01,.48,.57,.48,cream)
   blob(2.94,2.49,1.16,.29,.28,.24,cream)
   blob(1.91,2.91,1.73,.23,.164,.23,cream)
   for(let i=0;i<7;i++){
     blob(4.18+i*.108,2.42+i*.163,1.62,.86,.188,.18,cream,-.54+i*.182)
     blob(3.51+i*.076,1.84+i*.072,1.63,.94,.121,.171,cream,.08+i*.062)
   }
   limb(3.82,3.31,.97,2.97,2.48,1.14,.27)
   limb(2.97,2.48,1.14,1.81,2.91,1.77,.19)
   box(2.29,2.61,1.33,1.31,.14,.91,granite,0,0,-.33)
   limb(5.31,3.21,.96,6.25,2.51,1.24,.27)
   limb(6.25,2.51,1.24,5.69,3.92,1.45,.18)
   blob(6.35,1.61,1.14,.59,.93,.76,cream)
   for(let j=0;j<7;j++)blob(4.82+.55*j,1.75-.21*j,1.49,.25,.72,.31,cream,.28+.16*j)
   blob(7.61,1.56,.08,.84,.84,.84,granite)
   arch(7.61,1.56,.83,.79,.79,.09,.26,cream,16,0,tau)
 }
 phase(function awning(){
   rail=near?mat('viaduct',128,112,c=>{
     c.lineCap='round'
     for(let j=0;j<2;j++){
       c.lineWidth=j?3:7;c.strokeStyle=j?'#c6bd9f':'#594e3d'
       c.strokeRect(4,4,120,104)
       for(let r of [38,46]){
         c.beginPath();c.arc(64,56,r,0,tau);c.stroke()
       }
       for(let i=0;i<10;i++){
         c.save();c.translate(64,56);c.rotate(tau*i/10)
         c.beginPath();c.moveTo(-2,0);c.bezierCurveTo(-35,26,36,51,0,0);c.stroke();c.restore()
       }
       for(const x of [16,112])for(const y of [17,95]){
         c.beginPath();c.arc(x,y,7,0,tau);c.stroke()
       }
       c.translate(-1,-1)
     }
   },{alphaTest:.38,side:T.DoubleSide},1.06,.98):granite
   shop=near?mat('parlor',512,256,(c,w,h)=>{
     const rand=k.rng(471),g=c.createLinearGradient(0,0,0,h)
     ;['#3d3026','#887255','#765336','#272f33','#373135'].forEach((s,i)=>g.addColorStop(i*.25,s))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let i=0;i<15;i++){
       const x=i*36
       c.fillStyle='#48372c';c.fillRect(x,24,4,h)
       for(let y=0;y<4;y++){
         c.fillStyle='#48372c';c.fillRect(x,y*29+76,38,3)
         c.fillStyle='#d99050';c.fillRect(x+4,y*29+79,32,1)
         for(let a=0;a<4;a++){
           c.fillStyle=['#8b703f','#e4c493','#b0a88c','#69584a'][Math.floor(rand()*4)]
           c.fillRect(x+6+a*7,y*29+61+rand()*5,5,14)
         }
       }
       if(i%2){
         const u=c.createRadialGradient(x,52,0,x,52,56)
         u.addColorStop(0,'#ffeccc');u.addColorStop(.17,'#efa74799');u.addColorStop(1,'#e1b86600')
         c.fillStyle=u;c.fillRect(x-56,0,112,110)
       }
     }
     c.fillStyle='#222321';c.fillRect(0,157,512,51)
     c.fillStyle='#d8af77';c.fillRect(0,157,512,2)
     for(let i=0;i<9;i++){
       c.fillStyle='rgba(157,189,211,.17)';c.fillRect(57*i,19+rand()*77,50,147)
       c.fillStyle='rgba(68,104,143,.13)';c.fillRect(i*57,0,22,256)
     }
   },{emissive:0x1a1208,roughness:.34}):glass
 })
 phase(function shopfront(){
   lobby=near?mat('lobby',512,256,(c,w,h)=>{
     // A warm reflected vestibule beyond the brass leaves.
     const band=(a,b,C)=>{c.fillStyle=C;c.fillRect(0,a,w,b-a)}
     band(0,165,'#91724a');band(165,256,'#67503e')
     for(let i=0;i<6;i++){
       const x=i*86-1
       c.fillStyle='#b38e56';c.fillRect(x,0,85,185)
       c.fillStyle='#735538';c.fillRect(x+6,0,65,168)
       c.fillStyle='#452f21';c.fillRect(x+9,44,59,132)
       for(let j=0;j<4;j++){
         c.fillStyle='#82603b';c.fillRect(x+11+j*14,47,2,125)
         c.fillStyle='#ba9159';c.fillRect(x+10+j*14,47,1,125)
         for(let k=0;k<8;k++){
           c.fillStyle=k<2?'#f5bf77':'#67503d'
           c.fillRect(x+14+j*14,52+k*12,9,9)
         }
       }
       const g=c.createRadialGradient(x+42,84,1,x+42,84,68)
       g.addColorStop(0,'#fffce5');g.addColorStop(.09,'#ffdc8d')
       g.addColorStop(.29,'#e39b4266');g.addColorStop(1,'#ffae4700')
       c.fillStyle=g;c.fillRect(x-25,0,135,155)
       c.fillStyle='#faecdc';c.fillRect(x+27,83,29,4)
       c.fillStyle='#ce925345';c.fillRect(x+24,178,31,76)
     }
     for(const j of [12,23,33,169,192,209,233])band(j,j+2,'#35281b66')
     for(let j=0;j<16;j++){
       const x=(j*153)%504,y=(j*137)%16+129
       c.save();c.translate(x,y);c.scale(1+(j%4)*.08,.93+(j%5)*.04)
       c.fillStyle=['#49322799','#171614aa','#60574688','#362a1daa'][j%4]
       c.beginPath();c.ellipse(0,0,3.1,4,.14,0,tau);c.fill()
       c.beginPath();c.moveTo(-5,6);c.quadraticCurveTo(-3,-1,5,5)
       c.lineTo(7,23);c.lineTo(-6,23);c.closePath();c.fill()
       c.fillRect(-4,22,3,14);c.fillRect(2,22,3,14)
       c.restore()
     }
     band(38,246,'#19252d4f')
   },{roughness:.27}):glass
   if(near&&!lobby.emissiveMap){lobby.emissiveMap=lobby.map;lobby.emissive.set(0xffdfa4);lobby.emissiveIntensity=.67}
 })
 phase(function cafe(){
   // Café lights, the counter, booth seats, white table linens and dark wood
   // return. Texture remains occluded behind the physical door frames.
   bistro=near?mat('cafe',512,256,(c,w,h)=>{
     const gradient=c.createLinearGradient(0,0,0,h)
     ;['#39281b','#6c462d','#8b5d39','#362423','#543125','#372c2a'].forEach((s,i)=>gradient.addColorStop(i/5,s))
     c.fillStyle=gradient;c.fillRect(0,0,w,h)
     const r=k.rng(412)
     for(let i=0;i<9;i++){
       const x=4+57*i
       c.fillStyle='#211b18';c.fillRect(x,32,6,169);c.fillRect(x+7,72,50,68)
       for(let j=0;j<4;j++)for(let p=0;p<3;p++){
         c.fillStyle=r()>.41?'#5d6652':'#914126'
         c.fillRect(x+j*12+9,82+20*p,8,14)
         c.fillStyle='#efb96e';c.fillRect(x+j*12+9,86+20*p,7,5)
       }
       c.fillStyle='#352218';c.fillRect(x,9,57,12);c.fillRect(x+21,0,1,76)
       const a=c.createRadialGradient(x+22,81,0,x+22,81,46)
       a.addColorStop(0,'#fff3e4');a.addColorStop(.32,'#ffb562ae');a.addColorStop(1,'#ff822100')
       c.fillStyle=a;c.fillRect(x-24,35,92,92)
       c.fillStyle='#ffe4ad';c.beginPath();c.arc(x+22,81,5.5,0,tau);c.fill()
     }
     for(let i=0;i<5;i++){
       const x=101*i+9,y=171+r()*3
       const seat=(px,s)=>{
         c.save();c.translate(px,y);c.scale(s,1)
         c.fillStyle='#382219';c.fillRect(-10,-19,8,65)
         c.fillStyle='#6e4834';c.fillRect(-8,4,19,5)
         c.fillStyle='#3b241b';c.fillRect(5,7,5,31)
         if(r()<.7){
           c.fillStyle=['#746255','#353837','#39291d','#85482d','#272226'][Math.floor(r()*5)]
           c.beginPath();c.moveTo(-6,7);c.quadraticCurveTo(-13,-21,-4,-29);c.lineTo(4,-30)
           c.lineTo(14,-11);c.lineTo(32,-4);c.lineTo(31,.7);c.lineTo(5,-8);c.lineTo(11,6);c.fill()
           c.fillStyle=['#945c40','#b88765','#855435'][Math.floor(r()*3)]
           c.beginPath();c.ellipse(3,-35,7.5,9,.13,0,tau);c.fill()
           c.fillStyle=r()>.7?'#443528':'#231d1a'
           c.beginPath();c.ellipse(.1,-39,8,7,.4,0,tau);c.fill()
           c.fillRect(-5,-41,5,8+r()*10)
         }
         c.restore()
       }
       c.fillStyle='#68251d';c.fillRect(x-17,y-22,91,28)
       seat(x+1,1);seat(x+79,-1)
       c.fillStyle='#261b16';c.fillRect(x+36,y+4,6,31)
       c.beginPath();c.ellipse(x+39,y+32,19,3,0,0,tau);c.fill()
       c.fillStyle='#b68c65';c.fillRect(x+10,y,59,15)
       for(let j=0;j<11;j++){
         c.fillStyle=r()>.5?'#78442766':'#ffdec655';c.fillRect(x+10+r()*56,y,1+r()*2,14)
       }
       c.fillStyle='#ebd1a6';c.beginPath();c.ellipse(x+39,y,30,3.5,0,0,tau);c.fill()
       c.fillStyle='#ffebd4';c.fillRect(x+17,y-3,13,2);c.fillRect(x+51,y-3,13,2)
       for(const j of [27,51]){
         c.fillStyle='#fae5bb99';c.fillRect(x+j,y-11,4,5);c.fillRect(x+j+2,y-8,1,7)
       }
       c.fillStyle='#ad7946';c.fillRect(x+37,y-18,3,17)
       c.fillStyle='#ef9255';c.fillRect(x+32,y-21,12,8)
       const halo=c.createRadialGradient(x+39,y-14,0,x+39,y-14,19)
       halo.addColorStop(0,'#ffeaabc7');halo.addColorStop(1,'#ff9b3300')
       c.fillStyle=halo;c.fillRect(x+19,y-34,40,40)
     }
     const shade=c.createLinearGradient(0,0,0,h)
     ;['#432a19','#36221165','#381c1a55','#30120b88','#1b1a1b'].forEach((s,i)=>shade.addColorStop(.25*i,s))
     c.fillStyle=shade;c.fillRect(0,0,w,h)
   },{roughness:.35}):glass
   if(near&&!bistro.emissiveMap){
     bistro.map.wrapS=T.RepeatWrapping
     bistro.emissiveMap=bistro.map;bistro.emissive.set(0xffd8ae);bistro.emissiveIntensity=.41
   }
   // Reuse the Manhattan height field for the street reflected in the glazing.
   // A small fixed deflection per leaded pane breaks up the roofline.
   for(const m of [tracery,shop,lobby,bistro])if(m.isMaterial&&!m.userData.stationGlass){
      m.userData.stationGlass=true
      m.customProgramCacheKey=()=> m===bistro?'stationCafe':m===tracery?'stationLeadedGlass':'stationGlass'
      m.onBeforeCompile=sh=>{
        window.CityTowerGlazing?.environment(k,sh)
        if(m===bistro){
           sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
             vec3 cafeV=normalize(vViewPosition);
             vec3 cafeDir=inverseTransformDirection(cafeV,viewMatrix);
             // The view-space face normal is available ahead of normal maps.
             vec3 cafeNormal=inverseTransformDirection(normalize(vNormal),viewMatrix);
             float slide=dot(cafeDir,vec3(cafeNormal.z,0.,-cafeNormal.x));
             vec2 boothUV=vMapUv-vec2(.177*slide,.224*cafeDir.y);
             vec3 tableLight=texture2D(map,boothUV).rgb;
             diffuseColor.rgb*=tableLight;`)
             .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=tableLight;')
        }
        sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 cV=normalize(vViewPosition);
          vec3 cN=inverseTransformDirection(normal,viewMatrix);
          vec3 cR=inverseTransformDirection(reflect(-cV,normal),viewMatrix);
          vec3 cP=cameraPosition-inverseTransformDirection(cV,viewMatrix)*length(vViewPosition);
          vec2 cPane=fract(vMapUv*16.)-.5;
          cR=normalize(cR+.007*(vec3(cN.z,0.,-cN.x)*cPane.x+vec3(0.,cPane.y,0.)));
          float cEdge=pow(1.-clamp(dot(cV,normal),.0,1.),3.);
          #ifdef TOWER_OPTICS
            vec3 glazing=tgVista(cP,cN,cR,.85,.36,vec2(length(fwidth(cP)),length(fwidth(cV))));
          #else
            vec3 glazing=mix(vec3(.078,.095,.127),vec3(.47,.67,.95),smoothstep(0.,.57,cR.y));
          #endif
          ${m===tracery?`
            {
            float f=clamp(inverseTransformDirection(cV,viewMatrix).y*.51+.492,.0,1.);
            vec3 cool=mix(vec3(.684,.727,.717),vec3(.74,.812,.79),f);
            float pshade=1.-.218*smoothstep(.39,.47,abs(vMapUv.x-.5));
            pshade*=1.-.25*smoothstep(.78,.987,vMapUv.y);
            outgoingLight=(outgoingLight*(.797-.17*cEdge)+glazing*cool*(.113+.167*cEdge)+vec3(.048,.052,.043))*pshade;
            }
          `:`
            outgoingLight=outgoingLight*(.89-.28*cEdge)+glazing*vec3(.84,.91,.95)*(.192+.34*cEdge);
          `}
          #include <opaque_fragment>`)
      }
   }
 })
 function label(label,x,y,z,w,h,ink='#f2deac',bg='#343533'){
   if(!near)return
   const m=mat(label+bg,512,64,c=>{
     c.fillStyle=bg;c.fillRect(0,0,512,64)
     lettering(c,label,256,35,463,29,ink)
   },{emissive:0x160f06})
   sign(x,y,z,w,h,m)
 }
 function doors(x,w,z,h,entry=false,display=0){
   const bistroPane=entry===3
   if(bistroPane)entry=false
   const n=entry?6:5
   if(!near){plane(x,h/2,z,w,h,glass);return}
   if(bistroPane){
     const g=new T.PlaneGeometry(w,h)
     const u=g.attributes.uv
     for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*.862+x*.0763)
     k.add(g,bistro,new T.Matrix4().setPosition(x,h/2,z))
   }else{
     // Display cases along Vanderbilt and the wings below the viaduct
     // share the street's existing parallax painting.
     let live=false
     if(!entry&&display){
       const salon=[6,21,8,4,2,7,1,11,9][Math.abs(display)%9]
       live=window.CityShopDepth?.bay?.(k,x,h/2,z,w,h,{x,w,h,salon,seed:display*131+152339,entrySide:0})
     }
     if(!live)sign(x,h/2,z,w,h,entry===true?lobby:entry===2?bistro:shop)
   }
   for(let j=0;j<=n;j++){
     const X=x+(j/n-.5)*w
     box(X,h/2,z+.055,.099,h,.15,iron)
     if(entry&&j<n){
       const xx=X+w/n*.5
       for(const s of side){
         box(xx+s*(w/n*.5-.072),1.4,z+.14,.047,2.72,.05,gold)
         box(xx+s*(w/n*.5-.19),1.34,z+.19,.032,.68,.065,0xd9b668)
       }
       box(xx,1.1,z+.137,w/n-.02,.11,.065,gold)
     }
   }
   for(const y of [.21,2.74,h-.06]){
     box(x,y,z+.106,w,y<1?.41:.122,.11,iron)
     box(x,y+(y<1?.04:.013),z+.171,w,.019,.02,gold)
   }
   if(entry){
     box(x,3.06,z+.12,w,.56,.12,iron)
     if(entry===2){
       const title=mat('pershing',512,64,c=>{
         c.fillStyle='#22211b';c.fillRect(0,0,512,64)
         c.shadowColor='#169657';c.shadowBlur=11
         lettering(c,'PERSHING SQUARE',256,35,462,34,'#6dff86','Arial')
         c.fillStyle='#965030';c.fillRect(11,4,490,2);c.fillRect(11,59,490,2)
       })
       title.emissive.set(0xc9ffe2);title.emissiveMap=title.map;title.emissiveIntensity=1.32
       sign(x,3.06,z+.191,5.59,.572,title)
     }else label('GRAND CENTRAL TERMINAL',x,3.06,z+.191,w*.87,.48)
     for(let i=-1;i<=1;i++){
       box(x+i*w*.33,3.68,z+.115,.52,.189,.062,bulb)
       box(x+i*w*.33,3.91,z+.118,.036,.31,.035,iron)
     }
   }
 }
 function storefront(x,z,w,awning=false,entry=false,display=0){
   box(x,2.49,z-1.06,w-.036,5.18,1.78,stone)
   box(x,2.16,z-.13,w-.62,4.42,.15,iron)
   doors(x,w-.84,z-.025,4.22,entry,display)
   if(!near)return
   for(const s of side){
     box(x+s*(w/2-.15),2.29,z,.3,4.68,.5,stone)
     box(x+s*(w/2-.15),.42,z,.34,.84,.58,granite)
   }
   box(x,4.46,z+.07,w-.5,.54,.27,zinc)
   for(let j=0;j<8;j++){
     box(x+(j-3.5)*(w-.64)/8,4.46,z+.21,(w-.64)/8-.053,.41,.065,deep)
     box(x+(j-3.5)*(w-.64)/8,4.46,z+.246,(w-.64)/8-.104,.33,.043,zinc)
   }
   box(x,4.82,z+.11,w-.36,.115,.54,iron)
   if(awning){
     const red=0x8b2430
     box(x,3.76,z+.58,w-.59,.057,1.54,red,0,.574)
     box(x,3.221,z+1.21,w-.59,.26,.065,red)
     for(let i=0;i<32;i++){
       box(x+(i-15.5)*(w-.59)/32,3.795,z+.608,.026,.016,1.51,pale,0,.574)
     }
     label('BANANA REPUBLIC',x,3.225,z+1.251,2.92,.238,'#fff4ce','#811c29')
   }
 }
 // A limestone balustrade runs above the shops. The exposed bridge has
 // bronze railings with circular ornaments instead.
 let turnedShaft,shaftPose
 function balustrade(x,w,z){
   box(x,6.165,z,w,.33,.45,granite)
   box(x,7.114,z,w,.17,.49,cream)
   if(!near)return
   if(!turnedShaft){
     // The upper cap begins at 6.941. The last bevel already dies
     // inside the stone, so there is no further hidden course.
     const rows=[[.147,6.316],[.147,6.414],[.086,6.461],[.101,6.529],[.148,6.592],[.139,6.711],[.063,6.861],[.079,6.916],[.149,6.96]]
     turnedShaft=new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),4,pi/4)
     shaftPose=new T.Matrix4()
   }
   const count=Math.floor(w/3.1),step=w/count
   box(x,6.316,z,w,.078,.491,cream)
   box(x,6.985,z,w,.088,.421,0xb4a593)
   for(let j=0;j<=count;j++){
     const X=x-w*.5+step*j
     box(X,6.62,z,.519,.943,.486,stone)
     section(X,6.671,z+.249,.402,.473,.025,granite,31)
     section(X,6.671,z+.267,.336,.409,.018,cream,31)
     if(!j)continue
     const n=Math.max(4,Math.round((step-.498)/.398))
     for(let i=0;i<n;i++)k.add(turnedShaft,0xc7baaa,shaftPose.makeTranslation(X-.249-(i+.5)*(step-.498)/n,0,z))
   }
   // Continuous drip ledge and the narrow drip shadow under the curb.
   box(x,5.987,z+.076,w+.036,.106,.757,cream)
   box(x,5.737,z+.163,w,.072,.607,granite)
   box(x,5.676,z+.159,w,.063,.556,shadow)
 }
 // Use the old arch and six direction boards as two printed pages.
 // No new material or image. The bridge still carries the lettering on
 // the long webs. These leaves face the people passing under them.
 let plates
 function arcadePlates(){
   if(plates)return plates
   const gun=0x382f26,edge=0xa6814f
   const nameplate=mat('archtext',1024,128,c=>{
     const enamel=c.createLinearGradient(0,0,0,70)
     ;['#171611','#443c31','#1d201e','#2c2d25','#121410'].forEach((s,i)=>enamel.addColorStop(i/4,s))
     c.fillStyle=enamel;c.fillRect(0,0,1024,128)
     const a='GRAND CENTRAL TERMINAL'
     for(const [d,y,color] of [[2,39,'#0d0d0c'],[0,36,'#ad8554'],[-.7,34,'#fff3c4']])
       lettering(c,a,512+d,y,918,34,color,'Garamond')
     for(let y of [5,62]){
       c.fillStyle='#ba935d';c.fillRect(7,y,1010,2)
       c.fillStyle='#664e31';c.fillRect(7,y+2,1010,1)
     }
     for(const x of [30,994]){
       c.strokeStyle='#d2ac76';c.lineWidth=2;c.beginPath();c.arc(x,34,14,0,tau);c.stroke()
       c.fillStyle='#c5945c'
       for(let j=0;j<8;j++){
          c.save();c.translate(x,34);c.rotate(j*pi/4)
          c.beginPath();c.ellipse(0,-7,1.7,5.2,0,0,tau);c.fill();c.restore()
       }
     }
     // Pressed foliate panels. Arced lobes are lit from the projecting lip.
     const bronze=c.createLinearGradient(0,73,0,127)
     ;['#3c342b','#a38c67','#674f36','#322d26'].forEach((s,i)=>bronze.addColorStop(i/3,s))
     c.fillStyle=bronze;c.fillRect(0,73,262,55)
     for(let x=23;x<260;x+=43){
       for(let k=0;k<2;k++){
         c.save();c.translate(x+k,122-3*k)
         c.fillStyle=k?'#d6b77b':'#2a211b'
         for(let j=-2;j<=2;j++){
            c.save();c.rotate(j*.379)
            c.beginPath();c.moveTo(0,-1)
            const h=39-6*Math.abs(j)
            c.bezierCurveTo(-4,-15,-7,-h+4,0,-h)
            c.bezierCurveTo(8,-h+7,2,-22,0,-1);c.fill();c.restore()
         }
         c.restore()
       }
     }
     c.fillStyle='#0f1416';c.fillRect(265,72,544,56)
     c.fillStyle='#fffdf3';c.fillRect(268,76,535,1.6)
     c.font='bold 24px Arial';c.textBaseline='middle';c.textAlign='left'
     c.fillText('Main Concourse',314,103,192);c.fillText('Subway',545,103,95)
     c.font='bold 36px Arial'
     c.fillText('↑',278,102);c.fillText('↑',514,102)
     routes(c,663,101,29,13.1)
     c.fillStyle='#232922';c.fillRect(810,72,214,56)
     c.fillStyle='#f9e6b8';c.font='bold 25px Georgia';c.textAlign='center'
     c.fillText('42nd STREET',916,100,193)
   },{alphaTest:.23,emissive:0x20190e})
   function routes(c,x,y,pitch,r){
      c.save();c.textAlign='center';c.textBaseline='middle'
      for(const [i,line] of [...'4567S'].entries()){
         const X=x+i*pitch
         c.fillStyle='#25525b';c.fillRect(X-.92*r,y-.94*r,1.84*r,1.88*r)
         c.font='bold '+r*1.53+'px Arial';c.fillStyle='#ffffff';c.fillText(line,X,y+.9)
      }
      c.restore()
   }
   const way=mat('wayfinding',192,512,c=>{
      c.fillStyle='#1e2021';c.fillRect(0,0,192,512)
      for(let j=0;j<2;j++){
         c.save();c.translate(j*96+1,1);c.textAlign='left'
         const g=c.createLinearGradient(0,0,38,184)
         g.addColorStop(0,'#383b3b');g.addColorStop(.27,'#0f1518');g.addColorStop(1,'#18232a')
         c.fillStyle=g;c.fillRect(0,0,94,188)
         c.fillStyle='#fbf7ea';c.fillRect(6,7,82,2)
         c.font='bold 21px Arial';c.fillText('↑',5,32)
         c.font='bold 12px Arial'
         c.fillText(j?'Vanderbilt':'Main',24,23,65);c.fillText(j?'Hall':'Concourse',24,36,66)
         for(const [i,text] of (j?['Tickets','Dining','Shops','Subway']:['Regional Rail','East','Tickets','Subway']).entries()){
            let y=52+28*i
            c.fillStyle='#798280';c.fillRect(5,y-6,84,1)
            c.fillStyle=['#86b9ef','#efca52','#efeee1','#fdfaea'][i]
            c.fillRect(6,y+1,4,15)
            c.fillStyle='#fffdf9';c.font='bold 13px Arial';c.fillText(text,15,y+13,73)
         }
         routes(c,14,166,16.3,7.5)
         c.restore()
      }
      // Original travel notices take their colours from the Harlem,
      // Hudson and New Haven services. No operator artwork is embedded.
      for(let j=0;j<2;j++){
         c.save();c.translate(j*96,194)
         const g=c.createLinearGradient(0,0,0,183)
         g.addColorStop(0,j?'#792d23':'#163e53');g.addColorStop(.68,j?'#ce6745':'#318186')
         g.addColorStop(1,j?'#2a1412':'#0c2726')
         c.fillStyle=g;c.fillRect(0,0,96,184)
         c.fillStyle='#ece4c4';c.textAlign='center';c.font='bold 8px Georgia';c.fillText('REGIONAL',48,17,78)
         c.font='bold 17px Georgia';c.fillText(j?'NEW HAVEN':'HUDSON',48,37,80)
         c.fillStyle='#f2cf85';c.beginPath();c.arc(53,85,32,0,tau);c.fill()
         c.fillStyle=j?'#692b1f':'#2a5966'
         c.beginPath();c.moveTo(0,62);c.lineTo(36,92);c.lineTo(96,74);c.lineTo(96,116);c.lineTo(0,125);c.fill()
         c.fillStyle=j?'#ac5635':'#409394';c.fillRect(0,100,96,40)
         c.fillStyle='#d7cb91'
         for(let i=0;i<9;i++)c.fillRect(19+(i*9)%39,107+i*3,19+i*.5,1)
         c.fillStyle=j?'#2f1a14':'#102e32'
         for(let t=0;t<11;t++){
           const x=t*10,h=18+21*(1+cos(t*.644))
           c.beginPath();c.moveTo(x-12,147);c.lineTo(x,150-h);c.lineTo(x+12,147);c.fill()
         }
         c.fillRect(0,144,96,40)
         c.fillStyle='#f4efcc';c.font='italic 11px Georgia';c.fillText(j?'The Sound':'The River',48,159,76)
         c.font='8px Arial';c.fillText('FROM GRAND CENTRAL',48,173,80)
         c.restore()
      }
      c.fillStyle='#393a33';c.fillRect(0,381,192,131)
      // A ribbed bronze grille, with a painted acorn between
      // two sprays of leaves. Reuse its straight ribs at the sill.
      for(let i=2;i<190;i+=7){
        c.fillStyle='#191f1d';c.fillRect(i,386,4,121)
        c.fillStyle='#947546';c.fillRect(i+4,386,1.5,121)
      }
      for(const d of [-1,1]){
         c.save();c.translate(96,485);c.scale(d,1)
         c.strokeStyle='#bb9c63';c.lineWidth=3;c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(73,-3,75,-69);c.stroke()
         for(let j=0;j<8;j++){
            c.save();c.translate(19+7.5*j,2-.88*j*j)
            c.rotate(.48-.084*j)
            for(const t of [-1,1]){
               c.fillStyle=t<0?'#a88958':'#dfc78e'
               c.beginPath();c.ellipse(5,t*10,3.7,11,t*.48,0,tau);c.fill()
            }
            c.restore()
         }
         c.restore()
      }
      c.fillStyle='#422b13';c.beginPath();c.ellipse(96,447,23,31,0,0,tau);c.fill()
      c.fillStyle='#d2ad68';c.beginPath();c.ellipse(95,448,20,28,0,0,tau);c.fill()
      c.fillStyle='#806239';c.beginPath();c.ellipse(96,430,25,13,0,0,tau);c.fill()
      c.strokeStyle='#ceaf73';c.lineWidth=3;c.beginPath();c.moveTo(96,418);c.lineTo(102,407);c.stroke()
      for(let i=0;i<8;i++)for(let j=0;j<2;j++){
         c.fillStyle='#ddc388';c.fillRect(76+i*5+(j?2:0),426+j*6,2,2)
      }
   })
   const faces=[
     [nameplate,3,3,1018,63],[nameplate,2,76,258,49],[nameplate,267,74,537,52],[nameplate,813,76,207,47],
     [way,3,3,90,184],[way,99,3,90,184],[way,3,196,90,180],[way,99,196,90,180],[way,3,384,186,124]
   ].map(([material,x,y,w,h])=>{
     const panel=new T.PlaneGeometry(),uv=panel.attributes.uv
     const image=material.map.image
     for(let i=0;i<4;i++)uv.setXY(i,(x+(i&1)*w)/image.width,1-(y+(i>1?h:0))/image.height)
     return {panel,material}
   })
   function print(i,x,y,z,w,h,angle=0){
      const {panel,material}=faces[i]
      k.add(panel,material,signMatrix.makeRotationY(angle).scale(signSize.set(w,h,1)).setPosition(x,y,z))
   }
   return plates={print,gun,edge}
 }
 function arcadeStone(x,z){
   const {print,gun,edge}=arcadePlates()
   const band=(y,h,w,d,col,mask=63)=>section(x,y,z,w,h,d,col,mask)
   const skin=51 // four sides between plinth and cornice
   // The recesses, letters and lamp returns fit inside the old foot
   // envelope to standing height. The acorn is repeated in the frieze.
   band(2.902,3.211,1.114,1.242,stone,skin)
   band(.623,1.159,1.375,1.533,0x70685f,skin)
   band(.098,.164,1.429,1.579,deep,55)
   band(.214,.095,1.419,1.551,0x938574,55)
   band(.633,.751,1.397,1.542,stone,skin)
   band(1.017,.133,1.437,1.573,shadow)
   band(1.126,.104,1.463,1.608,0xb2a28e)
   band(1.208,.098,1.514,1.671,0xcebfaa)
   band(1.275,.061,1.279,1.39,zinc,55)
   band(1.351,.116,1.213,1.326,0xc6b298,55)
   band(4.232,.146,1.25,1.331,0x817769)
   band(4.321,.108,1.377,1.48,cream)
   band(4.584,.44,1.487,1.533,gun,59)
   band(4.838,.144,1.633,1.714,granite)
   band(5.077,.405,1.576,1.641,stone,skin)
   band(5.322,.245,1.619,1.683,shadow)
   band(5.51,.191,1.481,1.555,zinc,skin)
   // Front and side friezes wrap the steel saddle. Keep backing metal
   // between the abacus and the first course at every joint.
   for(let s of side){
      print(1,x+s*.754,4.572,z,1.487,.323,s*pi*.5)
      print(1,x,4.572,z+s*.778,1.419,.323,s>0?0:pi)
      section(x+s*.477,2.801,z+.638,.09,2.777,.068,0xb8ac97,19)
      section(x+s*.544,2.815,z-.549,.081,2.708,.112,0xb8ac97,s>0?49:50)
      // Metalwork mounts at the side of the shaft. The bottom acorn
      // is held by the basket, with light visible all the way round.
      const a=x+s*.826
      section(x+s*.574,3.4,z,.09,1.306,.268,gun,63^(s>0?2:1))
      section(x+s*.699,3.882,z,.338,.085,.154,gun,63)
      section(a,3.374,z,.288,.691,.304,bulb,skin)
      for(let y of [3.034,3.711])bandLamp(y,.097,.419,.427,gun)
      function bandLamp(y,h,w,d,col){box(a,y,z,w,h,d,col)}
      for(let t of side)for(let r of side)
         section(a+r*.144,3.371,z+t*.152,.029,.628,.031,gun,skin)
      bandLamp(3.355,.054,.346,.362,edge)
      bandLamp(2.944,.087,.246,.269,edge)
      bandLamp(2.883,.046,.133,.157,gun)
      bandLamp(3.809,.101,.242,.252,edge)
   }
   // Direction boards flank the entrance. A pair of travel prints at the
   // next row distinguishes the middle bay at pedestrian height.
   const inner=z<46,idx=z>55?(x<0?4:5):inner?(x<0?5:4):(x<0?6:7)
   const y=2.536
   section(x,y,z+.678,.832,1.738,.144,gun,31)
   print(idx,x,y,z+.76,.727,1.508)
   for(const d of side){
      section(x+d*.39,y,z+.738,.046,1.579,.057,edge,19)
      section(x,y+d*.793,z+.733,.872,.067,.117,edge,31)
   }
   section(x,y+.87,z+.727,.947,.085,.193,gun,31)
   plane(x,y+.822,z+.779,.749,.078,bulb,0,pi*.5)
   print(8,x,3.817,z+.635,.758,.531)
   if(!inner){
      print(8,x,2.319,z-.634,.84,.559,pi)
      print(3,x,2.839,z-.636,.922,.224,pi)
   }
   for(let s of side)print(8,x+s*.57,1.94,z,.85,.561,s*pi*.5)
 }
 function arrivals(){
   const {print,gun,edge}=arcadePlates()
   const bevel=0x71614a,green=0x373e36
   // Suspended from the first transverse member, below the lowest rivet
   // heads. Lift the name off the old arch face behind the longitudinal
   // bridge ribs, where several letters were cut off when viewed from the walk.
   const z=58.237,h=3.449
   box(0,h,z,7.925,.585,.36,gun)
   print(0,0,h,z+.197,7.77,.496)
   print(3,0,h,z-.196,2.17,.433,pi)
   for(let s of side){
      box(0,h+s*.298,z,8.035,.07,.445,bevel)
      box(0,h+s*.335,z+.061,8.082,.033,.418,edge)
      box(s*3.93,h,z+.054,.084,.538,.357,edge)
      print(1,s*2.593,h,z-.199,2.479,.397,pi)
      const x=s*4.316
      box(x,h+.066,z-.48,.107,.204,1.462,green)
      box(x,h+.046,z,.755,.299,.215,bevel)
      box(x,h+.051,z-.281,.103,.106,.958,edge,0,-.542)
      box(s*4.855,h+.054,57.457,.502,.172,.249,gun)
      box(s*4.73,h+.052,57.865,.072,.084,.892,edge)
   }
   for(let x of [-3.257,3.257]){
      box(x,3.971,z+.08,.064,.506,.078,gun)
      box(x,4.121,z+.311,.088,.069,.531,green)
   }
   plane(0,3.086,z+.083,7.771,.105,bulb,0,pi/2)
   // An overhead transfer board within the arcade. Only the room-facing
   // side points to the street. Its rods are anchored to the paired beams.
   const v=49.177,y=3.919
   box(0,y,v,5.703,.59,.183,0x171a1b)
   print(2,0,y,v+.102,5.563,.526)
   print(3,0,y,v-.106,2.072,.469,pi)
   for(let a of [-1,1]){
      box(a*2.273,4.79,v,.051,1.25,.055,green)
      box(a*2.273,5.407,v,.169,.169,.27,gun)
      box(0,y+a*.306,v,5.764,.046,.222,bevel)
      box(a*2.851,y,v,.048,.601,.23,edge)
   }
 }
 // The elevated roadway and its land mask project beyond the south
 // edge of the apron west of centre. Span the two service covers with
 // a single flush grate, easing down to the flags at 42nd Street.
 function arcadeThreshold(){
   const l0=-24.362,L=8.455-l0,mid=l0+.5*L,d=.272,z0=61.849,fall=.028
   const tilt=Math.atan(fall/d),cosine=cos(tilt)
   const y=z=>.0308-fall*(z-z0)/d
   const z1=z0+d,metal=0x534b3e
   section(mid,.0168-.024*cosine,z0+d/2-.024*sin(tilt),L,.048,d/cosine,metal,55,0,tilt)
   const bar=(z,w,color)=>plane(mid,y(z)+.0036,z,L,w/cosine,color,0,tilt-pi/2)
   bar(z0+.023,.019,0x9e8d71);bar(z1-.023,.019,0x887c68)
   const a=z0+.05,b=z1-.05,p=[],uv=[],idx=[]
   for(let j=0;j<112;j++){
      const l=l0+L*j/112,r=l0+L*(j+1)/112,i=4*j
      p.push(l,y(a)+.004,a,l,y(b)+.004,b,r,y(a)+.004,a,r,y(b)+.004,b)
      uv.push(.009,.224,.009,.09,.186,.224,.186,.09)
      idx.push(i,i+1,i+2,i+2,i+1,i+3)
   }
   geom(p,idx,uv,cache.wayfinding)
 }
 function arcadeCeiling(){
   // The two glowing banks retain their original positions, dimensions
   // and night sources. Use one periodic panel per exposed underside.
   const ironwork=0x3b4037,brass=0xa18762,web=0x65533f
   const marquee=mat('bulbRibbon',256,64,(c,w,h)=>{
      c.fillStyle='#2e281f';c.fillRect(0,0,w,h)
      for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){
        const grad=c.createRadialGradient(x,y,0,x,y,8)
        for(const [p,t] of [[0,'#fffffc'],[.377,'#fffce2'],[.448,'#ffe9b4'],[.525,'#cd995e'],[.619,'#5a4431'],[.742,'#855e35'],[1,'#312a24']])grad.addColorStop(p,t)
        c.fillStyle=grad;c.fillRect(x-8,y-8,16,16)
      }
   },{roughness:.51,emissive:0xffddaa,emissiveIntensity:1.72},2.637,.721)
   marquee.emissiveMap=marquee.map
   for(let j=0;j<2;j++){
      const z=55.38-j*3.1
      section(0,5.18,z,8.16,.217,1.614,ironwork,59)
      plane(0,5.064,z,7.89,1.442,marquee,0,pi*.5)
      k.night?.canopy(0,4.931,z,7.968,1.468,0xffd28d,1.14)
      for(const t of side){
         section(0,5.088,z+t*.779,8.087,.18,.076,brass,59)
         section(t*4.019,5.073,z,.134,.163,1.471,brass,59)
         for(let i=1;i<=3;i++)section(t*i*.989,5.036,z,.052,.089,1.453,web,11)
      }
      section(0,5.038,z,.081,.088,1.445,brass,11)
   }
   // Separate the dropped beam, its lower flange and the deep returns.
   // Recess the strip fixtures in a dark bronze trough with brass fillets.
   for(let j=0;j<6;j++){
      const z=41.46+j*3.1
      section(0,5.326,z,19.934,.327,.242,ironwork,56)
      section(0,5.153,z,19.88,.064,.36,web,60)
      section(0,5.105,z,19.824,.062,.294,brass,56)
   }
   for(const t of side){
      section(t*4.86,5.253,49.13,.442,.459,16.143,ironwork,11)
      section(t*4.86,5.026,49.13,.546,.076,16.145,web,15)
      section(t*9.688,4.954,48.371,.231,.393,13.827,ironwork,11)
      section(t*9.632,4.793,48.371,.294,.057,13.827,brass,11)
   }
   for(let i=-4;i<=4;i++)for(let j=0;j<5;j++){
       if(j>=3&&Math.abs(i)<2)continue
       const x=i*2.1,z=42.89+3.1*j
       section(x,5.396,z,.328,.16,2.511,web,59)
       section(x,5.312,z,.266,.071,2.388,brass,59)
       plane(x,5.266,z,.171,2.205,bulb,0,pi*.5)
   }
 }
 function bridgePier(x,z){
   if(near&&z<60)return arcadeStone(x,z)
   box(x,2.65,z,1.07,5.67,1.21,stone)
   box(x,-.051,z,1.38,2.432,1.54,granite)
   box(x,4.83,z,1.57,.62,1.62,granite)
   if(!near)return
   for(const y of [1.19,4.58,5.11])box(x,y,z,1.64,.169,1.7,cream)
   for(let j=-1;j<=1;j++)box(x+j*.23,2.94,z+.626,.103,3.21,.09,granite)
 }
 function railing(w){
   if(far)return
   box(0,6.038,0,near&&w===36?w-.035:w,.164,.2,granite)
   box(0,7.048,0,w,.078,.16,zinc)
   plane(0,6.57,0,w,.98,rail)
   if(!near)return
   const n=Math.ceil(w/3.3)
   for(let i=0;i<=n;i++)box(w*(i/n-.5),6.57,0,.083,1.14,.164,iron)
 }
 // Over 42nd the station name is repeated either side of the crown
 // splice. Text and rivet lines follow the actual lower flange.
 function plateGirder(len,bank){
   const girder=mat(len>32?'letteredPlate'+bank:'plate',1024,64,(c,w,h)=>{
     const r=k.rng(1919),g=c.createLinearGradient(0,0,0,h)
     ;['#4c4d48','#a39f8f','#b4b2a2','#a7a395','#676759'].forEach((a,i)=>g.addColorStop([0,.13,.38,.87,1][i],a))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let i=0;i<1300;i++){
       c.fillStyle=r()>.5?'#352c2110':'#fefff209';c.fillRect(r()*w,r()*h,r()*1.81,r()*21)
     }
     for(let j=0;j<80;j++){
       const x=j*12.8
       for(const y of [6,56]){
         c.fillStyle='#514f47';c.fillRect(x,y+2,2.4,2)
         c.fillStyle='#d1d2c5';c.fillRect(x,y,2.4,2)
       }
     }
     for(let j=0;j<5;j++){
       c.fillStyle='#655e4d';c.fillRect(17*j-4,1,5,62)
       c.fillStyle='#cec5b5';c.fillRect(17*j-4,1,2,62)
     }
     if(len>32)for(const x of [288,736]){
       const text=(x<512)===(bank<0)?'GRAND CENTRAL TERMINAL':'PERSHING SQUARE PLAZA'
       lettering(c,text,x+.75,34.4,368,31,'#dfdcc8','Garamond')
       lettering(c,text,x,33,368,31,'#272722','Garamond')
     }
   },{roughness:.67,emissive:0x191810})
   const p=[],uv=[],I=[]
   for(let i=0;i<=28;i++){
     const a=pi*i/28,X=-len/2*cos(a),h=3.287+1.639*sin(a),u=.5+X/len
     for(const [y,v] of [[h,0],[h+.769,1]]){p.push(X,y,.284);uv.push(u,v)}
     const j=i*2
     if(j)I.push(j-2,j,j-1,j-1,j,j+1)
   }
   geom(p,I,uv,girder)
   // Chord, crown splice and vertical web stiffeners.
   box(0,5.872,.185,len>32?len-.05:len,.123,.24,0x787769)
   box(0,5.438,.316,.25,.963,.122,0x555345)
   for(let j=-7;j<=7;j++)if(j){
     const h=3.96+1.639*sqrt(1-j*j/64)
     box(j*len/16,(5.863+h)/2,.192,.061,5.883-h,.113,0x777669)
   }
 }
 const road=0x4a4946
 function bridgeFurnishings(len,bank){
   const bronze=0x545448,patina=0x82806e,ebony=0x303532
   // Crown splice, riveted brass outline and viaduct nameplate.
   const signboard=mat('viaduct-nameplate',256,128,c=>{
     c.fillStyle='#282d29';c.fillRect(0,0,256,128)
     c.strokeStyle='#bdaa7d';c.lineWidth=3;c.strokeRect(3,3,250,122)
     c.fillStyle='#f2e7bc';c.textAlign='center'
     c.font='bold 27px Georgia';c.fillText('PARK AVENUE',128,43,215)
     c.font='bold 38px Georgia';c.fillText('VIADUCT',128,93,219)
   },{roughness:.66})
   box(0,5.296,.404,1.068,.601,.124,ebony)
   sign(0,5.296,.473,.993,.531,signboard)
   box(0,5.648,.408,1.133,.058,.189,patina)
   for(const x of [-.553,.553]){
     box(x,5.288,.453,.053,.678,.071,bronze)
     for(const y of [5.051,5.268,5.502])disk(x,y,.498,.024,.024,patina,7)
   }
   // Slender street lantern and projecting Grand Central district banner.
   const flag=mat('pershing-banner',128,256,(c,w,h)=>{
     c.fillStyle='#293134';c.fillRect(0,0,w,h)
     c.strokeStyle='#a89a75';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)
     c.fillStyle='#90283b';c.fillRect(8,8,112,87)
     c.fillStyle='#c2394a';c.fillRect(8,194,112,51)
     c.strokeStyle='#e5dac3';c.beginPath();c.arc(64,51,28,0,tau);c.stroke()
     c.beginPath();c.moveTo(54,33);c.lineTo(65,52);c.lineTo(83,43);c.stroke()
     c.textAlign='center';c.fillStyle='#f6f0db';c.font='bold 25px Georgia'
     c.fillText('GRAND',64,128,105);c.fillText('CENTRAL',64,162,105)
     c.font='bold 17px Arial';c.fillText('MIDTOWN',64,227,101)
   },{roughness:.8,side:T.DoubleSide})
   const x=bank<0?-.026:.026
   profile(x,6.014,-.073,[[0,.172],[.086,.182],[.168,.133],[1.337,.106],[1.421,.08],[4.811,.043]],bronze,8)
   rod(x,10.801,-.073,x,11.238,-.212,.032,bronze,6)
   rod(x,11.238,-.212,x,11.447,-.739,.034,bronze,6)
   rod(x,11.447,-.739,x,11.462,-1.16,.032,bronze,6)
   box(x,11.457,-1.2,.288,.119,.554,patina)
   box(x,11.387,-1.185,.235,.032,.486,bulb)
   for(const y of [8.078,9.391]){
     rod(x,y,-.048,x+bank*.81,y,-.048,.029,bronze,6)
     blob(x+bank*.806,y,-.048,.057,.057,.057,patina)
   }
   sign(x+bank*.426,8.734,-.05,.644,1.296,flag)
   for(const dir of side){
     const n=Math.round(len/2.12)
     for(let i=1;i<n;i++){
       const at=len*(i/n-.5)
       box(at,6.589,dir*.066,.039,.934,.044,patina)
     }
   }
   box(0,7.114,.002,len,.066,.203,bronze)
   box(0,7.157,.001,len,.046,.166,patina)
   box(0,6.158,.006,len,.054,.183,bronze)
 }
 function span(z,len){
   box(0,5.787,z,10.143,.412,len,zinc)
   box(0,5.994,z,9.52,.027,near&&len>32?len-.031:len,road)
   if(far)return
   for(const s of side){
     group(s*4.99,0,z,s*pi/2,()=>{
       arch(0,3.287,.15,len/2,1.639,0,.37,0x878679,near?28:12,5.812)
       arch(0,3.275,.303,len/2,1.639,.077,.526,0x72736b,near?28:12)
       railing(len)
       if(near){
         plateGirder(len,s)
         if(len>32)bridgeFurnishings(len,s)
       }
     })
     box(s*.104,6.016,z,.086,.014,len,0xd69a35)
   }
   if(near){
     for(const s of [-3,-1,1,3])group(s*1.078,0,z,pi/2,()=>{
       arch(0,3.413,.053,len/2,1.665,0,.106,iron,12,5.612)
       arch(0,3.4,.096,len/2,1.666,.062,.192,0x585446,12)
     })
     const count=Math.round(len/3.1)
     for(let j=0;j<count;j++){
       const p=(j+.5)/count-.5,Z=z+len*p,h=3.437+1.662*sqrt(1-4*p*p)
       box(0,h+.14,Z,9.74,.211,.119,0x4e4942)
       box(0,h+.036,Z,9.749,.044,.216,0x74736b)
       box(0,h-.032,Z,1.41,.092,.415,iron)
       box(0,h-.073,Z,1.241,.068,.34,bulb)
     }
   }
 }
 function vanderbilt(){
   box(0,.73,0,1.72,1.46,1.51,granite)
   box(0,1.44,0,1.86,.24,1.67,shadow)
   if(!near){box(0,3.04,0,.7,3,.65,iron);return}
   const bronze=0x343334
   box(0,.84,.768,1.37,.84,.03,bronze)
   label('VANDERBILT',0,.89,.791,1.24,.17)
   for(const s of side){
     rod(s*.25,1.52,.16,s*.14,2.99,0,.16,bronze)
     blob(s*.254,1.59,.249,.166,.129,.29,iron)
   }
   profile(0,0,0,[[1.88,.6,.29,0,-.22],[2.48,.46,.32],[3.21,.37,.32],[3.86,.54,.34],[4.04,.22,.22]],bronze)
   rod(-.43,3.77,.04,-.56,2.86,.28,.125,bronze)
   rod(.48,3.77,.04,.45,3.2,.24,.124,bronze)
   rod(.45,3.2,.24,-.021,3.49,.38,.103,bronze)
   blob(0,4.24,.055,.211,.302,.229,bronze)
   blob(-.05,4.21,.27,.067,.046,.074,iron)
   leaf(-.1,3.7,.31,.18,.6,.081,.23,zinc)
 }
 // Salvaged iron eagle at Vanderbilt Avenue. The second bird is over
 // Grand Central Market, outside the footprint of this landmark.
 function eagle(){
   box(0,.51,0,1.58,1.02,1.58,stone)
   box(0,1.04,0,1.72,.14,1.72,cream)
   box(0,1.24,0,1.22,.31,1.22,granite)
   if(!near){blob(0,2.17,0,.66,1.24,.66,granite);box(0,3.21,0,3.91,.48,.41,iron);return}
   k.sphere(0,1.88,0,.551,.551,.551,cream)
   const feather=0x413d3e
   blob(0,2.83,0,.39,.64,.48,feather)
   for(const s of side){
     blob(.228*s,2.51,.069,.136,.296,.183,iron,s*.41)
     for(let i=0;i<3;i++)rod(s*.28,2.45,.09,s*(.24+.042*i),2.32,.3,.043,gold,5)
     blob(s*.74,3.27,.016,.79,.324,.282,feather,.37*s)
     blob(s*1.42,3.46,0,.66,.161,.22,iron,-.113*s)
     for(let i=0;i<15;i++){
       const t=i/14,x=s*(.27+1.52*t),y=2.96+.36*sin(t*2.9)
       blob(x,y,.04,.111,.452-.182*t,.235,i%2?iron:feather,s*(.24+.99*t))
       leaf(x,y,.207,.217,.62-.24*t,.088,s*(.24+.99*t),0x51494a)
     }
   }
   blob(0,3.27,.27,.228,.377,.283,granite,-.22)
   for(let i=-3;i<=3;i++)leaf(i*.056,3.25,.484,.107,.37,.087,-i*.224,cream)
   blob(.093,3.55,.366,.237,.213,.298,cream)
   blob(.242,3.57,.521,.049,.052,.067,iron)
   blob(.187,3.519,.674,.099,.082,.158,gold)
   leaf(.197,3.467,.763,.099,.182,.067,.16,gold)
 }
 function terminal(){
   const merchant=near?terminalBoutiques(k,b,cache,stone,bulb):null
   const pocket=merchant?1.912:0
   const wings=[]
   if(near)wings.push(arcadePlates)
   // Recessed arcade through to the south entrance. No solid core inside.
   for(const s of side){
     wings.push(function arcade(){
       if(s<0&&passage){
         box(-22.477-pocket/2,2.546,47.52,24.955-pocket,5.21,15.81,stone)
         box(-41.643,2.546,44.525,2.676,5.21,9.812,stone)
       }else box(s*(26.5+pocket/2),2.546,47.52,33.01-pocket,5.21,15.81,stone)
       if(merchant){
         // Recesses on the two flanks of the south vestibule. Preserve the
         // outer faces at the street corner and the measured side clearance.
         box(s*10.887,2.541,40.576,2.078,5.217,1.951,stone)
         box(s*10.899,2.536,55.342,2.036,5.191,.173,stone)
         box(s*9.937,2.524,56.304,.143,5.051,1.91,stone)
         box(s*9.929,.387,56.277,.175,.704,1.891,granite)
         box(s*9.914,.744,56.277,.217,.071,1.916,zinc)
       }
       if(s<0&&passage){
         box(-24.186,5.32,49.1,28.469,1.34,16.34,stone)
         box(-40.725,5.32,46.81,4.62,1.34,11.76,stone)
         box(-24.201,5.85,57.17,28.397,.299,.69,cream)
       }else{
         box(s*26.5,5.32,49.1,33.08,1.34,16.34,stone)
         box(s*26.5,5.85,57.17,33.2,.299,.69,cream)
       }
       if(s<0&&passage)balustrade(-22.438,24.88,57.03)
       else balustrade(s*26.5,33,57.03)
       if(!far)for(let i=0;i<(s<0&&passage?3:4);i++){
         if(!merchant||(s<0?i>=3:i===0)){
           const x=s*(14.125+i*8.25)
           storefront(x,57.32,8.25,s<0&&i<3,s>0?i===0:i===3)
           if(!near&&(s<0?i<3:i>0)){
             const cloth=s<0?0x9b0c1d:0x223c53
             box(x,3.828,58.29,7.646,.071,1.769,cloth,0,.496)
             box(x,3.221,59.071,7.638,.379,.061,cloth)
           }
         }
       }
       for(let i=0;i<3&&!far;i++)bridgePier(s*4.86,56.77-6.51*i)
       if(!far){
         if(!near||!window.CentralHall)group(s*4.8,0,40.95,0,()=>storefront(0,0,9.5,false,true))
         group(s*7.64,0,57.18,0,()=>{
           arch(0,3.48,.12,2.36,1.81,0,.77,granite,14,5.81)
           railing(4.74)
         })
       }
       // Queue the vitrines after all immediate arcade geometry. In both
       // staged and atomic builds this preserves the same material pages.
       if(merchant)for(let i=0;i<3;i++)phase(function displayBay(){merchant(i,s)})
     })
   }
   box(0,5.734,48.83,20.11,.524,16.96,stone)
   // The side decks approach from 200 Park. Their two lanes pass above
   // the curved arcade, through openings in the old straight parapets.
   if(!far)for(const s of side){
      const edge=(x,z)=>[x*s,6.016,z]
      const pts=[edge(42.64,46.344),edge(45.65,46.344),edge(44.89,50.865),edge(42.64,53.141)]
      const deck=new T.BufferGeometry()
      deck.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
      deck.setIndex(s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3])
      deck.computeVertexNormals();k.add(deck,0x535457)
      for(let j=1;j<=2;j++){
         const [x,,z]=pts[j],[u,,v]=pts[(j+1)%4]
         const a=Math.atan2(z-v,u-x),l=Math.hypot(x-u,z-v)
         box((x+u)*.5,5.694,(z+v)*.5,l+.084,.612,.318,zinc,a)
      }
   }
   if(passage){
     box(2.277,6.018,51.76,81.31,.025,9.41,0x47484a)
     box(-40.662,6.018,49.872,4.53,.025,5.635,0x47484a)
   }else if(!far)box(0,6.018,51.76,85.87,.025,9.41,0x47484a)
   if(near){
     // Cover the beam and carry the road across the width of the arcade.
     box(0,5.887,56.856,9.705,.259,.972,zinc)
     box(0,6.022,56.856,9.673,.02,.956,road)
   }
   if(!far){
     arch(0,3.92,57.21,4.74,1.28,0,.61,0x928f81,24,5.85)
     arch(0,3.92,57.315,4.718,1.254,.166,.72,cream,24)
     if(near)wings.push(arrivals)
     group(0,6.01,44.79,0,vanderbilt)
     if(!passage)group(-41.88,6.02,56.26,-.61,eagle)
     if(near){
       if(!passage){
       box(-44.21,4.946,58.51,2.38,.204,2.35,iron)
       box(-44.21,5.01,59.63,2.35,.37,.14,granite)
       box(-45.37,5.01,58.77,.14,.37,1.73,granite)
       box(-44.21,5.25,59.62,2.35,.113,.26,cream)
       box(-45.36,5.25,58.77,.26,.113,1.73,cream)
       box(-44.13,4.81,58.49,1.51,.042,1.5,bulb)
       for(let i=0;i<2;i++){
         group(i?-43:-38.96,0,i?53.92:57.26,i?-pi/2:0,()=>{
           box(0,4.95,1.16,8.31,.21,2.41,iron)
           box(0,5.01,2.37,8.47,.37,.14,granite)
           box(0,5.25,2.36,8.53,.113,.26,cream)
           for(let j=-4;j<=4;j++){
             box(.89*j,4.83,1.19,.088,.13,2.37,zinc)
             if(j%2)box(.89*j,4.84,1.24,.54,.053,1.51,bulb)
           }
         })
       }
       }
       wings.push(function entranceFlags(){merchant.landing(passage)})
       for(const s of side){
         wings.push(function returnSuite(){merchant.gallery(s)})
         wings.push(function storefronts(){
           group(s*43.02,0,48.71,s*pi/2,()=>{
             if(s<0&&passage){
               storefront(-6.912,.08,4.997,false,false,87)
               storefront(-1.951,.08,4.871,false,false,88)
               group(-4.28,0,0,0,()=>railing(8.58))
             }else{
               for(let j=-1;j<=1;j++)storefront(j*5.23,.08,5.19,false,j===1&&s<0,35+j)
               group(s*4.238,0,0,0,()=>railing(7.91))
             }
           })
         })
       }
       wings.push(arcadeCeiling)
       if(passage)wings.push(arcadeThreshold)
       for(const s of side)for(const x of [3.32,16.14,29.6,39.4]){
         const X=s*x
         rod(X,7.05,46,X,9.578,46,.078,iron)
         rod(X,6.01,46,X,7.12,46,.18,iron)
         for(let j=-1;j<=1;j++){
           // Opal glass seated between the arm and spun bronze hat.
           // The centre lamp stands directly on the standard.
           const a=X+j*.46,h=9.51+.31*(j===0)
           if(j)rod(X,8.83,46,a,9.27,46,.046,iron,6)
           profile(a,h,46,[[-.309,.034],[-.028,.178],[.205,.151]],bulb,7)
           profile(a,h,46,[[.174,.141],[.205,.253],[.381,.001]],iron,7)
         }
       }
     }
   }
   for(const task of wings)phase(task)
 }
 function viaduct(){
   const spans=[]
   // The Pershing Square Café occupies its own tiny BIN beneath the central span.
   spans.push(function northBridge(){
     span(75.25,36)
   })
   spans.push(function southBridge(){
     span(160.06,21.54)
   })
   const openCafe=window.PershingCafe&&!far
   if(!openCafe){
     box(0,1.943,121.27,9.86,7.414,56.04,stone)
     box(0,-.841,121.243,9.965,1.939,56.172,granite)
     box(0,-.026,121.244,10.04,.182,56.232,shadow)
   }
   box(0,5.79,121.27,10.24,.42,56.04,shadow)
   box(0,6.006,121.27,9.676,.026,56.04,road)
   if(!far){
     if(!openCafe)group(0,0,93.2,pi,()=>{
       storefront(0,0,9.76,false,2)
       if(near)for(let i=-11;i<=11;i++)box(.355*i,3.573-.17*(i/11)**2,.33,.093,.108,.085,bulb)
       if(near){
         for(let j=0;j<3;j++)box(0,-.093*j,.47+.267*j,6.5,.134,.3,granite)
       }
     })
     for(const s of side){
       spans.push(function pershingSquare(){
         group(s*4.97,0,121.27,s*pi/2,()=>{
           railing(56.04)
           if(near&&!openCafe)for(let j=-3;j<=3;j++){
             const x=j*7.81
             doors(x,6.77,.03,3.93,3)
             box(x,.407,.175,6.851,.089,.285,granite)
             for(let t of side)box(x+t*3.532,1.898,.021,.268,4.053,.228,granite)
             box(x+.02,4.24,.38,7.06,.091,1.08,0x903333,0,.429)
             box(x,3.91,.87,7.06,.31,.11,0x79332c)
             label('PERSHING SQUARE',x,3.92,.932,2.74,.283,'#fbe0b9','#8f2820')
           }
         })
         for(const Z of [93.56,148.72,171.12])bridgePier(s*4.63,Z)
         box(s*.112,6.018,121.27,.081,.024,56.04,gold)
       })
     }
   }
   // The crossing deck meets a sloping approach. Sample the world grade
   // explicitly so a change in local terrain doesn't bury the last lane.
   const floor=k.height?.(b.x,b.z)||0
   const grade=(x,z)=>(k.height?.(b.x+x*cos(b.ry)+z*sin(b.ry),b.z+z*cos(b.ry)-x*sin(b.ry))??floor)-floor
   const y0=6.01, y1=Math.min(grade(-4.85,228.83),grade(4.85,228.83))-.016
   const theta=Math.atan((y0-y1)/58),L=58/cos(theta),my=(y0+y1)/2
   box(0,my-.244,199.83,10.18,.49,L,road,0,theta)
   if(far){for(const task of spans)phase(task);return}
   for(const s of side){
     group(s*4.93,0,199.83,s*pi/2,()=>{
       const d=29*s,l=Math.min(-1,grade(s*4.93,170.83)-.5)
       geom([-d,l,0,d,l,0,d,y0-.16,0,-d,y1-.16,0],s===1?[0,1,2,0,2,3]:[0,2,1,0,3,2],[0,l,58,l,58,y0,0,y1],stone)
     })
     for(const y of [.17,.99])box(s*4.96,my+y,199.83,.18,.19,L,zinc,0,theta)
     if(near)for(let i=0;i<=20;i++)box(s*4.95,.466+y0+(y1-y0)*i/20,170.83+i*2.9,.12,1.08,.11,iron)
     box(s*.112,my+.029,199.83,.086,.016,L,gold,0,theta)
     if(near){
       box(s*4.485,my+.03,199.83,.109,.016,L,0xcebfa5,0,theta)
       box(s*4.485,6.054,114.06,.109,.016,113.468,0xcebfa5)
       box(s*4.634,6.111,114.06,.174,.189,113.468,granite)
       box(s*22.4,6.048,51.79,40.51,.016,.08,gold)
       for(let j=0;j<6;j++)box(s*(7.23+j*6.59),6.048,56.299,6.43,.017,.112,0xd9cbb4)
       box(s*3.604,6.05,55.438,.105,.015,4.83,0xd9cbb4,-s*.744)
       for(const z of [68,103,139,161]){
          const x=2.3*s
          box(x,6.055,z,.168,.014,3.78,0xc4b69e)
          for(const j of side)box(x+j*.348,6.054,z-1.346*s,.158,.013,1.442,0xc4b69e,s*j*.528)
       }
     }
   }
   for(const task of spans)phase(task)
 }
 function roof(){
   if(far||!window.CentralHall)box(0,30.36,-10.08,88.12,3.46,66.38,stone)
   else {
     // Leave the barrel volume unobstructed above the main hall.
     for(const s of side){
       box(0,30.25,-10+s*24.85,87.95,3.85,16.45,stone)
       box(0,33.47,-10+s*14.74,87.39,.5,8.68,copper,0,s*.51)
       box(0,37.05,-10+s*7.84,87.39,.52,8.69,copper,0,s*.415)
     }
     box(0,38.56,-10,87.51,.47,8.21,copper)
     for(const s of side){
       box(43.23*s,32,-10,2.36,12.73,33.51,copper)
       box(43.23*s,38.418,-10,2.61,.311,33.89,0x789789)
       box(0,38.55,-10+s*4.21,49.78,.33,8.62,granite,0,s*.173)
       box(0,39.03,-10+s*2.61,49.66,.33,5.42,cream,0,s*.163)
       if(near)for(let j=-20;j<=20;j++){
         box(j*1.23,39.19,-10+s*2.61,.071,.068,5.41,0x948f83,0,s*.163)
         box(j*1.23,38.34,-10+s*6.83,.089,.065,3.28,0x8d8c80,0,s*.173)
       }
     }
     if(near)for(let j=-7;j<=7;j++){
       const x=j*4.64
       box(x,32.93,14.36,3.72,1.61,4.87,granite)
       box(x,33.84,14.36,3.81,.21,5.19,pale)
       rod(x,33.94,14.36,x,34.17,14.36,1.47,iron,10)
       for(let i=-3;i<=3;i++)box(x+i*.361,34.19,14.36,.042,.036,2.71,zinc)
       box(x,32.63,17.36,3.24,.7,1.78,0x898778)
     }
   }
   box(0,30.51,31.02,85.904,5.29,20.49,stone)
   for(const s of side){
     box(0,34.6,31+s*5.11,85.43,.34,10.99,copper,0,s*.334)
     if(far||!window.CentralHall){
       box(0,33.42,-10.1+s*11.33,63,.38,23.01,copper,0,s*.129)
       box(0,34.53,-10.1+s*6.54,48,.38,13.42,granite,0,s*.146)
       box(s*37.81,33.81,-10,13.61,.58,66.57,copper,0,0,-s*.087)
     }
     if(!far){
       if(!window.CentralHall)box(s*32.21,34.54,-10,.42,.54,65.12,copper)
       if(s>0)for(let j=-2;j<=2;j++){
         const x=j*11.5
         box(x,32.76,-37,8.71,1.83,5.28,granite)
         box(x,33.7,-37,8.79,.24,5.42,cream)
         if(near)for(const t of side)rod(x+t*2.1,33.7,-37,x+t*2.1,34.02,-37,1.74,iron,12)
       }
     }
   }
   if(near)for(let j=-42;j<=42;j++){
     box(j,34.78,36.11,.058,.118,10.86,0x59786e,0,.334)
   }
 }
 group(b.x,0,b.z,b.ry,()=>{
   if(near){
     phase(function streetLight(){group(19.766,0,67.071,0,eastPendant)})
     phase(curbHardware)
   }
   phase(function southFace(){
     group(.12,0,41.24,0,()=>facade(85.86,true))
   })
   for(const s of side){
     phase(function eastWestFace(){
       group(44.69*s,0,-10,s*pi/2,()=>{
         box(0,3.24,-1.31,66.79,6.55,2.45,stone)
         if(!far)for(let i=-3;i<=3;i++)storefront(i*9.49,.18,9.49,false,i%3===0,101+s*15+i)
       })
       box(s*41.68,15.88,31.78,2.61,31.76,17.08,stone)
       if(!far)group(42.99*s,0,31.78,s*pi/2,()=>{
         for(const x of [-4.14,4.14]){
           storefront(x,.09,8.25,false,true)
           sign(x,17.22,.03,4.36,13.98,tracery)
         }
         for(const y of [5.69,8.72,25.28,27.63,30.2])box(0,y,.09,17.14,.38,.72,cream)
       })
       group(44.69*s,0,-10,s*pi/2,()=>facade(66.81,false))
     })
   }
   phase(function mainHall(){
     if(near&&window.CentralTracks){
       // The train shed continues below the base of the next tower.
       // Keep the upper wall and cornice continuous over the covered neck.
       box(0,18.429,-42.38,89.41,26.302,2.22,stone)
       for(const s of side){
         box(s*26.524,2.62,-42.38,36.362,5.287,2.22,stone)
         box(s*8.609,2.572,-44.752,.689,5.764,3.987,granite)
       }
       box(0,5.367,-44.773,17.952,.257,4.108,granite)
     }else box(0,15.79,-42.38,89.41,31.58,2.22,stone)
     if(near)for(let j=-8;j<=8;j++)sign(j*5,18.2,-43.516,3.26,16.3,tracery,pi)
     // Webs connecting the main hall with the setback wings.
     if(near&&window.CentralHall){
       box(0,22.03,22.98,84.81,14.38,.6,stone)
       window.CentralHall.build(k,b)
       window.CentralTracks?.build(k,b)
     }else box(0,14.61,22.98,84.81,29.22,.6,stone)
   })
   phase(function copperRoof(){
     roof()
   })
   phase(function tiffany(){
     group(.12,36.99,42.59,0,statue)
   })
   phase(function entry(){
     terminal()
   })
   if(passage)phase(function vanderbiltEntrance(){
     window.CentralArcade.build(k,b,{mat,stone,bronze:gold,granite,cream,iron,pale,shadow,sign,label,arch,rail,bulb})
   })
   phase(function bridge(){
     group(.37,0,0,0,viaduct)
   })
 })
}}
// The two window suites on East 42nd are recessed into the 1.895 m
// reveal below the terrace. Their glass is in front of the fixtures.
// Both sets of shop windows and the lit plinths share one 1k artwork page.
function* terminalTextiles(c,k){
 const r=k.rng(19780508)
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 const type=(s,x,y,font,w,col)=>{c.font=font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)}
 const glaze=(x,y,w,h,a,b)=>{const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)}
 const ward=[['#b99176','#392a20','#ead4b9','#e3d3bd','#765344','#f4e5dc','#36393c','#715b57','#334251','#ab8b56'],
             ['#fff3d5','#dbe5e7','#235588','#33679c','#91c7d7','#eb6d52','#eab665','#9f2033','#4d7a71','#292850']]
 for(let j=0;j<2;j++){
   c.save();c.translate(0,384*j)
   rect(0,0,1024,384,j?'#c7c1aa':'#6a533d')
   for(let i=0;i<640;i++)rect(1024*r(),0,.36+1.7*r(),384,i%3?'#251e1217':'#f3c99818')
   glaze(0,0,1024,123,'#130f0f','#32201100')
   for(let i=0;i<8;i++){
     const x=i*128,base=j?'#ebe0c7':'#997557'
     c.save();c.translate(x,0)
     rect(0,35,128,308,base)
     rect(6,45,116,283,j?'#796547':'#4a3322')
     rect(9,46,111,278,j?'#beb398':'#846347')
     for(const a of [8,115])glaze(a,48,6,274,'#4a2b1e5c','#18151550')
     for(const y of [49,121,212,313]){
       rect(6,y,116,6,'#342318');rect(6,y-2,116,4,base)
       glaze(14,y+3,99,35,'#ffe1a29e','#e3993b00')
       rect(13,y+2,102,2,'#fff4c0')
     }
     for(let t=0;t<3;t++){
       const col=ward[j][(i*3+2*t)%10]
       for(let h=0;h<3+Math.floor(r()*4);h++){
          const a=12+34*t+r(),b=113-6*h+r()
          rect(a,b,31,6,col)
          rect(a+1,b,29,1.3,'#fff5ee88');rect(a,b+4.4,31,1.6,'#200b0777')
          rect(a+14,b+1,4,2,'#f0e5d955')
       }
     }
     for(const y of [128,220]){
       const a=(i*3+(y===128?4:2))%10
       rect(10,y+14,108,2,'#574739')
       if((i+(y>>5))%4===1){
         for(let t=0;t<2;t++){
           const cell=19+t*48
           rect(cell+16,y+13,2,9,'#211c19')
           c.fillStyle=ward[j][(a+t)%10];c.beginPath()
           for(const [xx,yy] of [[0,0],[11,0],[23,6],[28,38],[20,40],[16,21],[18,60],[-12,60],[-8,21],[-12,40],[-19,39],[-13,6]]){
             c.lineTo(cell+11+xx,y+18+yy)
           }
           c.fill()
           rect(cell+15,y+20,2,58,'#1821214f')
           rect(cell+23,y+43,4,31,'#06090c22')
           rect(cell+4,y+50,26,1,'#f8fbff77')
           rect(cell,y+78,38,2,'#0606065b')
         }
       }else{
         for(let q=0;q<14;q++){
           const a0=11+7*q+r()*1.7,top=y+19+r()*3,length=42+r()*18
           rect(a0+3,y+13,1,10,'#432e26')
           rect(a0-1,top,8,length,ward[j][(a+Math.floor(q/4))%10])
           rect(a0+4,top,3,length,'#180e10a1');rect(a0,top+1,1.4,length-1,'#fffadf68')
           if(j&&a%2)for(let v=4;v<length-2;v+=6)rect(a0-1,v+top,6,1.24,'#fff7d79c')
           rect(a0+2,top+6,3,5,'#fffff9a1')
         }
       }
     }
     glaze(0,190,128,164,'#12111100','#151314af')
     c.restore()
     if(i%2===1)yield
   }
   rect(0,340,1024,44,'#4f4131')
   for(let i=0;i<7;i++){
     const x=89+148*i
     const g=c.createRadialGradient(x,54,7,x,55,122)
     g.addColorStop(0,'#ffc574a6');g.addColorStop(1,'#ffc57400')
     rect(x-122,0,244,176,g)
     rect(x-16,9,32,10,'#382d21');oval(x,19,11,2,'#fff8c3')
   }
   glaze(0,341,1024,42,'#160f07','#90705d')
   c.restore()
   yield
 }
 // Door labels and display artwork, with gutters to isolate the mip chain.
 for(const j of [0,1]){
   const y=768+64*j
   rect(0,y,512,64,j?'#193456':'#9b0c1d')
   type(j?'vineyard vines':'B A N A N A   R E P U B L I C',256,y+33,j?'bold 53px Georgia':'bold 29px Times New Roman',471,'#fff1d6')
   rect(0,y+128,246,64,j?'#193456':'#55131e')
   type(j?'M A R I N E':'N E W    Y O R K',123,y+151,'bold 16px Arial',220,'#fce6bf')
   type(j?'CLASSIC COLLECTION':'F I F T H    E D I T I O N',123,y+175,'14px Arial',213,'#f9f1e1')
 }
 for(let i=0;i<2;i++){
   const x=518+169*i
   c.save();c.translate(x,770)
   c.beginPath();c.rect(0,0,160,250);c.clip()
   glaze(0,0,160,250,i?'#668dad':'#f1c59c',i?'#fffade':'#efe2ba')
   oval(i?113:54,112,32,32,'#fff5ca')
   if(!i)for(let j=0;j<4;j++){
     c.fillStyle=['#d39858','#bc5531','#79352b','#542925'][j];c.beginPath();c.moveTo(0,255)
     for(let t=0;t<=160;t+=3)c.lineTo(t,140+18*j+Math.sin(t*.028+j*4)*18)
     c.lineTo(160,255);c.fill()
   }else{
     rect(0,153,160,106,'#264873')
     for(let l=0;l<124;l++)rect(r()*158,154+r()*100,r()*25,2,l%2?'#d1fcff66':'#171e526c')
     c.fillStyle='#ffedbe';c.beginPath()
     c.moveTo(73,77);c.lineTo(73,157);c.lineTo(24,157);c.fill()
     c.fillStyle='#de462a';c.beginPath();c.moveTo(78,87);c.lineTo(78,155);c.lineTo(116,155);c.fill()
     rect(34,161,83,7,'#fce4c8')
   }
   const ink=i?'#fffef4':'#352120'
   type(i?'Harbor':'THE',80,28,'bold 21px Georgia',144,ink)
   type(i?'WEEKEND':'EDIT',80,55,'bold 29px Georgia',144,ink)
   type(i?'vineyard vines':'BANANA REPUBLIC',80,225,'bold 13px Georgia',140,'#fffdf5')
   for(let j=0;j<500;j++)rect(r()*160,r()*250,r()+.42,r()*3,'#26152626')
   c.restore()
 }
 rect(262,901,205,120,'#1b1b1c')
 type('W E L C O M E',364,927,'bold 19px Arial',174,'#eee6d3')
 type('EAST 42ND STREET',364,956,'14px Arial',180,'#fff9ed')
 type('•   NYC   •',364,974,'bold 15px Arial',180,'#fff9ed')
 type('GRAND CENTRAL TERMINAL',364,996,'13px Arial',180,'#fff9ed')
 rect(866,777,154,121,'#eee9dc')
 c.lineWidth=1.8
 c.strokeStyle='#2d4766';c.strokeRect(874,785,138,103)
 type('F I N A L',943,805,'bold 16px Arial',132,'#9d1a21')
 type('SALE',943,844,'bold 39px Georgia',132,'#ab1728')
 type('SELECT STYLES',943,872,'bold 12px Arial',130,'#80232c')
 rect(879,917,136,91,'#ffffff')
}
function terminalBoutiques(k,b,cache,stone,bulb){
 const {T,box,rod,group}=k
 const sides=[-1,1],phase=k.phases||(fn=>fn())
 const bronze=0x503e2b,frame=0x30332f,shadow=0x1a1b1b,gilt=0xb08a55,tau=2*Math.PI
 let stock,clear
 function surfaces(){
   if(!cache.wardrobe){
     const paint=c=>terminalTextiles(c,k)
     const map=k.paintSteps?k.paintSteps(1024,1024,paint,true):k.tex(1024,1024,c=>{for(const _ of paint(c)){}},true)
     stock=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.765})
     stock.userData.noShadow=true
     stock.name='42nd Street • lit window inventory'
     const origin=k.frame().clone().invert()
     stock.customProgramCacheKey=()=> 'gct-display-2'
     stock.onBeforeCompile=shader=>{
       shader.uniforms.merchantFrame={value:origin}
       shader.vertexShader='uniform mat4 merchantFrame; varying vec3 gctPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         gctPlace=(merchantFrame*modelMatrix*vec4(position,1.)).xyz;
       `)
       shader.fragmentShader='uniform mat4 merchantFrame; varying vec3 gctPlace;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         bool landing=abs(gctPlace.x)<10.014&&gctPlace.y<.105&&N.y>.986&&gctPlace.z<57.46;
         if(landing){
            // Inside the porte cochere the stone picks up a broken
            // reflection of the two long bulb banks and the strip lights.
            vec2 p=gctPlace.xz;
            float px=max(.001,length(fwidth(p)));
            vec2 bay=(p-vec2(.0,40.578))/vec2(1.189,.912);
            vec2 cell=floor(bay);
            vec2 d=abs(fract(bay+.5)-.5)*vec2(1.189,.912);
            float seed=fract(sin(dot(cell,vec2(17.41,67.88)))*2158.74);
            float joint=min(d.x,d.y);
            float cut=(1.-smoothstep(.001,.005+.56*px,joint))*(1.-smoothstep(.057,.236,px));
            float grit=fract(sin(dot(floor(p*113.),vec2(16.25,25.76)))*4396.719)-.5;
            float pores=fract(sin(dot(floor(p*34.),vec2(13.53,77.38)))*2913.19)-.5;
            float veil=.92+.115*seed+.147*grit+.164*pores;
            float dx=abs(abs(p.x)-4.86),dz=abs(mod(p.y-40.495,6.51)-3.255);
            float foot=length(max(vec2(dx-.632,dz-.707),vec2(0.)));
            float aisle=1.-smoothstep(7.213,10.,abs(p.x));
            float daylight=smoothstep(52.108,58.003,p.y);
            float contact=(.447+.553*smoothstep(.0,.648,foot))*(.662+.338*aisle);
            vec3 diffuse=(outgoingLight*.696+diffuseColor.rgb*vec3(.143,.137,.128))*(veil-.513*cut);
            vec3 R=mat3(merchantFrame)*reflect(-inverseTransformDirection(normalize(vViewPosition),viewMatrix),N);
            vec2 hit=p+R.xz*min(29.,4.99/max(.12,R.y));
            float bar=abs(fract((hit.x+1.05)/2.1)-.5);
            float strip=abs(fract((hit.y-41.34)/3.1)-.5);
            float lamp=(1.-smoothstep(.026,.121,bar))*(1.-smoothstep(.22,.519,strip));
            float grid=(1.-smoothstep(.151,.454,strip))*(1.-smoothstep(2.744,4.228,abs(hit.x)));
            float fres=pow(1.-clamp(R.y,0.,1.),3.);
            // The inner strip fixtures stop at the doors. Beyond that
            // ray the paving picks up the softer light of the entrance.
            float ceiling=smoothstep(38.747,41.667,hit.y)*(1.-smoothstep(55.108,57.47,hit.y));
            float bloom=mix(lamp,grid*2.,smoothstep(50.82,52.217,hit.y))*ceiling;
            float t=max(0.,p.y-40.644)/max(.08,-R.z);
            vec2 rear=vec2(p.x+R.x*t,R.y*t)+vec2(pores*.169,grit*.143);
            float gate=1.-smoothstep(1.761,2.982,abs(rear.x));
            gate+=.57*(1.-smoothstep(.711,1.669,abs(abs(rear.x)-6.97)));
            float spill=gate*(1.-smoothstep(2.417,3.559,rear.y))*(1.-smoothstep(39.81,41.447,hit.y));
            diffuse+=vec3(.064,.045,.026)*(bloom+.714*spill)*(.513+fres)*(.745+.451*pores);
            diffuse+=vec3(.058,.077,.108)*daylight*fres;
            float drain=max(abs(p.y-56.638)-.083,abs(p.x)-9.673);
            float slot=smoothstep(.112,.216+2.043*px,abs(fract(p.x/.047)-.5));
            diffuse=mix(diffuse,vec3(.064,.061,.053)*(.94-.704*slot+.27*grit),1.-smoothstep(-px,px,drain));
            float matDist=max(abs(abs(p.x)-4.741)-4.347,abs(p.y-41.85)-.76);
            float rib=abs(fract(p.y/.04)-.5);
            float thread=smoothstep(.122,.264+px*3.4,rib);
            vec3 textile=vec3(.036,.037,.034)*(.749+.447*thread+.231*grit);
            diffuse=mix(diffuse,vec3(.16,.132,.09),1.-smoothstep(.018-px,.018+px,matDist));
            diffuse=mix(diffuse,textile,1.-smoothstep(-px,px,matDist));
            outgoingLight=diffuse*contact;
         }else{
         bool arcade=abs(gctPlace.x)<12.164&&gctPlace.z<55.42;
         vec3 local=gctPlace-vec3(0.,0.,57.32);
         float rx=mod(abs(local.x)-10.,8.25);
         if(arcade){
            float bank=sign(gctPlace.x);
            local=vec3((gctPlace.z-48.417)*bank,gctPlace.y,9.949-abs(gctPlace.x));
            N=vec3(bank*N.z,N.y,-bank*N.x);
            rx=(mod(local.x+2.279,4.558)/4.558)*8.25;
         }
         float px=abs(rx-4.125);
         float edge=1.-smoothstep(3.09,3.86,px);
         float rim=smoothstep(.143,1.0,local.y)*(1.-smoothstep(2.73,3.46,local.y));
         float s=mod(rx+.678,1.379)-.6895;
         float hit=dot(vec2(s,local.z+.71),vec2(s,local.z+.71));
         float spot=.504/(.385+hit)*(1.-smoothstep(2.84,3.45,local.y));
         float warmth=.648+.238*N.y+.26*N.z;
         float shade=(.45+.55*edge)*(.62+.38*rim);
         vec3 lamp=vec3(1.,.829,.622)*(spot+rim*.22);
         vec3 reflected=vec3(.111,.1,.096);
         float outer=smoothstep(-.07,.015,local.z);
         vec3 windowLight=diffuseColor.rgb*(lamp*warmth+reflected)*shade;
         float wash=.837+.163*smoothstep(.14,.994,local.y);
         vec2 st=local.xy;
         float fleck=fract(sin(dot(floor(st*134.),vec2(9.146,23.72)))*43818.);
         float grain=(fleck-.5)*.15*(1.-smoothstep(.012,.071,length(fwidth(st))));
         float blend=smoothstep(.065,.497,-local.z);
         outgoingLight=mix((outgoingLight*.326+windowLight)*wash,outgoingLight+diffuseColor.rgb*.17,outer)*(1.+grain);
         outgoingLight*=1.-.27*blend*smoothstep(1.11,1.808,-local.z);
         }
         #include <opaque_fragment>
       `)
     }
     clear=new T.MeshStandardMaterial({color:0x162023,roughness:.19,metalness:.165,transparent:true,opacity:.23,depthWrite:false})
     clear.userData.noShadow=true
     clear.name='42nd Street • bronze-framed plate glass'
     clear.customProgramCacheKey=()=> 'gct-clear-2'
     clear.onBeforeCompile=shader=>{
       shader.vertexShader='varying vec2 gcSt; varying vec3 gcPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         gcSt=uv;
         gcPos=(modelMatrix*vec4(position,1.)).xyz;
       `)
       shader.uniforms.gctFrame={value:origin}
       shader.fragmentShader='uniform mat4 gctFrame; varying vec2 gcSt; varying vec3 gcPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 view=normalize(cameraPosition-gcPos);
          vec3 n=inverseTransformDirection(normal,viewMatrix);
          vec3 side=vec3(n.z,0.,-n.x);
          float head=clamp(dot(view,n),.08,1.);
          vec3 ray=reflect(-view,n);
          vec2 tangent=vec2(dot(ray,side),ray.y)/head;
          float fres=pow(1.-head,2.7);
          vec2 p=fract(gcSt);
          float fillet=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
          tangent+=(p-.5)*.0091;
          vec3 street=mix(vec3(.074,.09,.13),vec3(.31,.345,.415),smoothstep(-.13,.157,ray.y));
          #ifdef CITY_LOCAL_GLASS
            street=mirrorVista(gcPos,n,tangent,street,vec3(.482,.662,.931),.78);
          #endif
          #ifdef CITY_INTERIOR
            street=nxOutside(street);
          #endif
          vec3 local=(gctFrame*vec4(gcPos,1.)).xyz;
          bool gallery=abs(local.x)<10.38&&local.z<55.48;
          if(gallery){
             // With the viaduct above the arcade, the opposing bronze
             // storefront, stone piers and ceiling strips replace the sky.
             vec3 r=mat3(gctFrame)*ray;
             float span=19.86/max(.1,abs(r.x));
             vec3 hit=local+r*span;
             bool top=hit.y>5.35;
             if(top||hit.y<.04)hit=local+r*((top?5.35:.04)-local.y)/r.y;
             float cap=1.-smoothstep(.076,.152,abs(fract((hit.x+1.05)/2.1)-.5));
             float run=1.-smoothstep(.271,.388,abs(fract((hit.z-41.34)/3.1)-.5));
             float edge=1.-smoothstep(.053,.118,abs(fract((hit.z-41.58)/1.522)-.5));
             vec3 band=vec3(.138,.091,.058)*(.427+.59*smoothstep(.1,1.48,hit.y));
             band*=1.-.614*edge;
             band+=vec3(.223,.186,.138)*(1.-smoothstep(.041,.137,abs(hit.y-3.251)));
             if(top)band=vec3(.043,.044,.046)+vec3(.329,.251,.161)*cap*run;
             vec3 col=local+r*(5.119/max(.047,abs(r.x)));
             float pillar=abs(mod(col.z-40.495,6.51)-3.255);
             float post=(1.-smoothstep(.626,.788,pillar))*smoothstep(.0,.181,col.y)*(1.-smoothstep(4.67,5.33,col.y));
             band=mix(band,vec3(.115,.109,.097)*(.8+.5*smoothstep(1.25,3.45,col.y)),post);
             street=mix(band,street*.517,smoothstep(55.57,58.417,hit.z));
          }
          float dirty=1.-smoothstep(.0,.082,fillet);
          float wet=fract(sin(dot(floor(gcPos.xy*89.),vec2(53.43,25.15)))*31.2);
          outgoingLight=street*vec3(.872,.94,.98)+outgoingLight*.145+vec3(.009,.01,.015)+.017*wet*dirty;
          diffuseColor.a=(gallery?.259:.316)+.587*fres+.051*dirty;
          #include <opaque_fragment>
       `)
       window.CityLocalGlass?.(k,shader,true)
       k.night?.emission?.(shader)
     }
     phase(function merchantSigns(){
       cache.wardrobe={stock,clear}
       k.prepare?.queueTexture?.(map)
     })
   }else({stock,clear}=cache.wardrobe)
 }
 phase(surfaces)
 const mat=new T.Matrix4(),V=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
 const glassPane=new T.PlaneGeometry(),card=new T.PlaneGeometry(),cube=new T.BoxGeometry(),oval=new T.SphereGeometry(1,k.eco?5:8,5)
 const shade=new T.Color()
 for(const g of [card,cube,oval])g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*g.attributes.position.count),3))
 function add(g,color,x,y,z,w,h,d,a=0,tilt=0,roll=0,uv=null){
   const {color:tints,uv:page}=g.attributes
   shade.setHex(color)
   for(let i=0;i<tints.count;i++){
     shade.toArray(tints.array,i*3)
     if(uv)page.setXY(i,(uv[0]+(i%2?uv[2]:0))/1024,1-(uv[1]+(i>1?uv[3]:0))/1024)
     else page.setXY(i,.924,.06)
   }
   mat.compose(V.set(x,y,z),q.setFromEuler(e.set(tilt,a,roll,'YXZ')),scale.set(w,h,d))
   k.add(g,stock,mat)
 }
 function block(x,y,z,w,h,d,color,a=0,tilt=0,roll=0){add(cube,color,x,y,z,w,h,d,a,tilt,roll)}
 function bead(x,y,z,w,h,d,color,a=0,tilt=0,roll=0){add(oval,color,x,y,z,w,h,d,a,tilt,roll)}
 function panel(x,y,z,w,h,...uv){add(card,0xffffff,x,y,z,w,h,1,0,0,0,uv)}
 // Tapered cross-sections give shoulders, hems, lapels and trouser cuffs
 // a silhouette even at raking angles. Rings use a periodic cloth ripple.
 function tailor(layers,color,steps=k.eco?6:9){
   const geo=new T.BufferGeometry(),P=[],uv=[],idx=[],C=[]
   const fabric=new T.Color(color)
   for(let row=0;row<layers.length;row++){
     let [x,y,z,w,d,tone=1]=layers[row]
     for(let j=0;j<steps;j++){
       const a=tau*j/steps,c=Math.cos(a),s=Math.sin(a)
       P.push(x+w*c,y,z+s*d)
       uv.push(.924,.06)
       const fade=tone*(j%2?.917:1)
       C.push(fabric.r*fade,fabric.g*fade,fabric.b*fade)
       if(row){
         const l=row*steps+j,r=row*steps+(j+1)%steps
         idx.push(l-steps,l,r,r,r-steps,l-steps)
       }
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   k.add(geo,stock)
 }
 function mannequin(x,y,z,a,jacket,pants,cut){
   const skin=0xc4ad8d,boot=0x362119,cream=0xffe7cb
   const shirt=cut===1?0x233a42:cream
   group(x,y,z,a,()=>{
     block(0,.019,0,.504,.038,.31,0x755336)
     for(const s of sides){
       const x0=s*.147,d=s*.071,xx=s*.102
       bead(x0,.075,d+.044,.066,.056,.143,boot,-s*.13)
       block(x0,.044,d+.034,.109,.032,.227,0x1b1110,-s*.13)
       tailor([[x0,.099,d,.062,.062,.48],[x0,.183,d,.071,.073,.81],
         [s*.131,.45,d*.6,.071,.075,.68],[s*.126,.537,d*.57,.082,.084,.81],
         [xx,.859,d*.19,.084,.098],[xx,.962,0,.078,.09,.72]],pants)
     }
     const long=cut===2
     const coat=cut!==0
     if(coat){
       tailor([[0,long?.651:.844,0,.224,.173,.79],[0,.982,0,.211,.167,.81],[0,1.113,0,.18,.107],
        [0,1.31,0,.229,.138],[0,1.399,0,.22,.116],[0,1.458,0,.099,.073],[0,1.461,0,.039,.03]],jacket)
       block(0,1.351,.136,.082,.184,.018,shirt,0,-.08)
       block(0,1.18,.126,.009,.248,.015,0x382422)
     }else{
       tailor([[0,.931,0,.203,.123,.83],[0,1.138,0,.19,.119,.87],[0,1.336,0,.224,.14],[0,1.407,0,.211,.103],[0,1.459,0,.05,.06]],jacket)
       block(0,1.344,.144,.186,.043,.009,cream)
       block(0,1.267,.144,.272,.022,.011,pants)
     }
     for(let s of sides){
       const X=.264*s
       tailor([[X,.849,.082,.049,.048],[X,.901,.077,.056,.055,.74],
          [s*.256,1.099,.026,.074,.071,.86],[s*.23,1.353,0,.084,.09],
          [s*.211,1.404,0,.048,.05,.93],[s*.204,1.42,0,.005,.005]],jacket,6)
       if(coat){
         block(s*.053,1.338,.142,.052,.224,.022,jacket,0,-.006,-s*.379)
         block(s*.111,1.032,.126,.079,.023,.013,jacket,0,0,-s*.046)
       }
       if(!k.eco)bead(X,.797,.084,.034,.088,.047,skin,0,.038,s*.1)
     }
     tailor([[0,1.426,0,.057,.057,.78],[0,1.521,0,.051,.047],[0,1.556,0,.036,.041]],skin,6)
     tailor([[0,1.53,.053,.054,.038,.67],[0,1.583,.027,.079,.09,.85],[0,1.66,0,.101,.11],
       [0,1.74,-.012,.088,.096],[0,1.79,-.012,.043,.046],[0,1.797,-.01,.004,.002]],skin)
     if(coat&&!k.eco){
       for(let i=0;i<3;i++)bead(.021,1.209-i*.081,.14-i*.004,.009,.009,.006,0xa17343)
     }
   })
 }
 function handbag(x,y,z,a,t){
   group(x,y,z,a,()=>{
     tailor([[0,0,0,.141,.075,.57],[0,.024,0,.146,.077],[0,.18,0,.132,.065],[0,.197,0,.119,.044]],t)
     block(0,.154,.063,.202,.064,.018,t)
     block(0,.128,.081,.034,.025,.013,0xf0cf89)
     for(const s of sides){
       block(s*.064,.231,.029,.011,.098,.018,0x7b4e2c)
       block(s*.062,.159,.067,.013,.084,.024,0x6c4a37)
     }
     block(0,.278,.029,.136,.013,.018,0x82512e)
   })
 }
 function merchandise(i,s){
   const east=s>0
   const fabrics=east?[0xceb998,0x4d789d,0x284768,0xc07663,0xa8afbd]:[0x4d2b20,0x887151,0xdbb485,0x484a45,0x302d2c]
   const d=i===1,seed=k.rng(41224+125*s+97*i)
   const honey=east?0xc8a471:0x916644,ivory=east?0xf0e6d5:0xc6a474
   // Turned reveals and a painted rear aisle one shop window behind the glass.
   block(0,.129,-.942,7.476,.173,1.811,honey)
   block(0,3.932,-.972,7.477,.056,1.761,0x5b503e)
   panel(0,2.044,-1.811,7.512,3.802,3,384*(east?1:0)+3,1018,377)
   for(const b of sides){
     block(3.741*b,2.045,-.925,.106,3.844,1.869,ivory)
     block(3.676*b,1.774,-.614,.047,2.958,1.144,honey)
   }
   // Lit rails, staged campaign panels and the articulated ceiling track.
   for(const v of [-1.352,-.474])block(0,3.769,v,7.371,.053,.048,frame)
   for(let j=-2;j<=2;j++){
     const q=.411+1.317*j
     const rot=(j%2)*.225
     block(q,3.668,-.454,.203,.211,.177,frame,0,.18,rot)
     box(q,3.555,-.472,.142,.039,.145,bulb,0,.18,rot)
   }
   for(const t of sides){
     const img=518+(east?169:0),a=t*(d?2.677:2.214)
     if((i===2?t>0:i===1?false:t<0)){
       block(a,1.953,-1.41,1.834,2.903,.081,bronze)
       if(i===2){
         panel(a,1.953,-1.363,1.779,2.848,img+3,774,154,242)
       }else{
         for(let t=0;t<7;t++){
           const x=a+(t-3)*.239
           block(x,1.952,-1.362,.216,2.758,.033,t%2?ivory:honey)
           block(x-.061,1.951,-1.342,.014,2.686,.017,ivory)
         }
         panel(a,2.516,-1.306,1.617,.247,4,772+(east?64:0),504,56)
         block(a,1.78,-1.146,1.597,.061,.428,ivory)
         block(a,1.164,-1.146,1.597,.061,.428,ivory)
         handbag(a-.271,1.815,-1.17,.212,east?0x436987:0xad6533)
         handbag(a+.244,1.815,-1.159,-.121,east?0xba5258:0x422d26)
       }
       for(const h of sides)block(a+.802*h,3.571,-1.42,.011,.385,.011,bronze)
     }else{
       block(a,2.312,-1.279,1.693,.033,.031,ivory)
       for(const h of sides)block(a+.786*h,1.3,-1.279,.025,2.208,.025,ivory)
       const n=k.eco?8:14
       for(let u=0;u<n;u++){
         const x=a+(u/(n-1)-.5)*1.43,m=fabrics[(i+Math.floor(u/3))%5],y=.82+seed()*.314
         block(x,2.227,-1.279,.016,.169,.012,ivory)
         block(x,2.082,-1.283,.084,.149,.341,m,.092,0,.091)
         block(x,2.046-y*.5,-1.27,.079,y,.453,m,.123,0,0)
         if(!k.eco)block(x+.022,1.929,-1.033,.051,.077,.014,0xcfc6a0,.123)
       }
     }
   }
   // Two tables or a pair of stepped dress forms. Alternating heights,
   // poses and light/dark swatches keep adjacent windows distinct.
   const perch=i===2?1:-1
   const nx=d?2.28:.647
   const cx=-perch*nx
   block(cx,.253,-.702,d?1.563:2.412,.116,.899,honey)
   block(cx,.325,-.698,d?1.632:2.483,.047,.928,ivory)
   const y=.35
   if(!d){
     const looks=east?[[0x295581,0xd5c09e],[0xc47f65,0xf8e5bd],[0xe8cfaa,0x283845],[0x8ba3ac,0x222834]]:[[0xb97b49,0x58463f],[0xf5e1c4,0x3b3835],[0x363d41,0xb98c61],[0xd4c5ac,0x1d2122]]
     const pair=i===2?2:0
     for(let j=0;j<2;j++){
       const t=j?1:-1,x=cx+t*.501
       const dy=j?.0:.139
       if(!j)block(x,y+dy/2,-.702,.683,dy,.547,honey)
       mannequin(x,y+dy,-.677+t*.098,-.174*t+.087,...looks[pair+j],east&&j?0:j?1:2)
     }
   }else mannequin(cx,y,-.679,.069,...(east?[0xa43135,0xf4ebde]:[0xeee0c1,0x744332]),1)
   const shelf=perch*(d?2.113:2.324)
   block(shelf,.53,-.771,1.461,.518,.69,honey)
   block(shelf,.744,-.778,1.568,.103,.754,ivory)
   block(shelf,.579,-.425,1.441,.048,.061,bronze)
   if(!d)block(shelf+.313,.963,-.73,.674,.332,.458,honey)
   if(!k.eco){
     handbag(shelf+.335,d?.8:1.13,-.696,-.25,east?0x3e677b:0x784626)
     for(let t=0;t<6;t++){
       const w=.408+seed()*.07
       block(shelf-.373,.826+t*.064,-.733,w,.051,.345,fabrics[(t+i)%5],seed()*.149-.085)
       block(shelf-.354,.836+t*.064,-.551,.067,.022,.006,0xede2c8)
     }
     if(i===0)return
     const sx=shelf-.442
     block(sx,.528,-.39,.69,.161,.02,bronze)
     panel(sx,.528,-.375,.67,.147,3,900+64*(east?1:0),240,56)
     if(d)return
     block(cx-.43,.698,-.244,.03,.727,.027,gilt)
     block(cx-.43,1.118,-.24,.52,.398,.027,frame)
     panel(cx-.43,1.118,-.218,.498,.378,868,779,149,117)
   }
 }
 function streetFrame(i,s){
   const west=s<0,d=i===1
   const painted=west?0x344239:0x25333b
   // A mild variation in cast stone between adjoining portals. The rolled
   // leaves line up with the exterior position of the old dummy shop wall.
   for(const v of sides){
     let x=v*3.976
     box(x,2.364,-.798,.297,4.722,2.069,stone)
     box(x,.445,-.786,.316,.903,2.159,0x857e72)
     box(x,.898,.156,.335,.055,.293,0xb7afa0)
     box(x,3.063,.096,.32,.164,.394,stone)
     box(v*3.761,2.154,-.009,.202,4.352,.27,painted)
     box(v*3.68,2.158,.123,.055,4.26,.045,gilt)
   }
   box(0,4.517,-.711,7.994,.662,1.988,stone)
   box(0,4.857,.044,7.953,.093,.531,0x5c5e55)
   box(0,4.732,.231,7.812,.116,.151,painted)
   box(0,4.505,.297,7.581,.276,.034,shadow)
   for(let v=0;v<4;v++)box(0,4.389+v*.073,.321,7.657,.024,.053,painted,0,.214)
   for(let j=-4;j<=4;j++)box(j*.943,4.488,.328,.056,.371,.073,painted)
   const cols=d?[-3.687,-2.251,-.976,0,.976,2.251,3.687]:[-3.687,-2.243,-.742,.742,2.243,3.687]
   for(let l=1;l<cols.length;l++){
     const a=cols[l-1],b=cols[l],x=(a+b)/2,w=b-a
     const door=d&&Math.abs(x)<1
     box(a,2.135,.014,.09,4.233,.168,painted)
     box(a,2.135,.101,.034,4.182,.027,bronze)
     k.add(glassPane,clear,mat.makeScale(w,4.221,1).setPosition(x,2.127,-.067))
     if(door){
       for(const u of sides)box(x+u*(w*.5-.056),1.377,.033,.052,2.66,.149,bronze)
       box(x,.173,.059,w-.052,.256,.168,frame)
       box(x,.151,.153,w-.153,.126,.021,0x9d844c)
       box(x,.986,.072,w-.096,.129,.126,bronze)
       const xx=x*.314
       rod(xx,.981,.173,xx,1.6,.173,.023,gilt)
       for(const y of [1.011,1.58])rod(xx,y,.087,xx,y,.166,.015,gilt,6)
       box(x,2.627,.093,w-.087,.094,.115,bronze)
       box(x,.036,.021,w-.039,.065,.338,0x756951)
       if(x>0)panel(x,1.587,.023,.498,.288,265,904,198,114)
     }else{
       box(x,.208,.043,w-.031,.423,.168,painted)
       box(x,.209,.128,w-.149,.293,.036,shadow)
       box(x,.213,.162,w-.213,.236,.045,frame)
       box(x,.402,.164,w-.067,.057,.064,gilt)
     }
   }
   for(const y of [2.741,3.081,4.159]){
     box(0,y,.066,7.568,.112,.147,painted)
     box(0,y-.033,.148,7.563,.022,.031,gilt)
   }
   if(d){
     box(0,2.911,.084,4.546,.301,.136,painted)
     panel(0,2.913,.166,west?2.372:1.996,.26,4,772+(west?0:64),504,56)
   }
   // Suspended canvas and valance. The diagonal threads, full-depth
   // gussets and brace rods read particularly well along the sidewalk.
   const fabric=west?0x9b0c1d:0x223c53
   const R=.496,depth=1.769
   box(0,3.828,.97,7.646,.071,depth,fabric,0,R)
   box(0,3.221,1.751,7.638,.379,.061,fabric)
   box(0,3.023,1.764,7.643,.031,.082,0xe8c7a5)
   box(0,3.407,1.769,7.672,.035,.075,0xdfc298)
   for(const v of sides){
     const x=v*3.812
     box(x,3.828,.98,.032,.074,depth,0xe2c8a5,0,R)
     rod(x,3.21,.151,x,3.412,1.73,.021,frame)
     rod(x,3.506,.151,x,3.368,1.378,.023,bronze)
     box(x,3.368,.131,.095,.514,.182,gilt)
     box(x,3.239,.973,.033,.321,1.54,fabric)
     const cap=new T.BufferGeometry()
     cap.setAttribute('position',new T.Float32BufferAttribute([x,4.236,.181,x,3.378,.181,x,3.378,1.722],3))
     cap.setIndex(v>0?[0,2,1]:[0,1,2]);cap.computeVertexNormals()
     k.add(cap,fabric)
   }
   const n=west?8:29
   for(let j=1;j<n;j++){
     const a=(j/n-.5)*7.641
     box(a,3.865,.994,west?.021:.06,.011,depth,west?0xbc4557:0xfff1de,0,R)
     if(!west&&Math.abs(a)>1.343)box(a,3.218,1.789,.059,.347,.014,0xe4d6ba)
   }
   panel(0,3.211,1.792,west?3.021:2.592,.331,4,772+(west?0:64),504,56)
 }
 function passageCase(j,s){
   const east=s>0,entry=j===0
   const body=east?0x273640:0x333730
   const oak=east?0xc7a776:0x745239,wall=east?0xe5d2b4:0xbe996a
   const c=east?[0x6a8fa3,0xf4dfc4,0xc46158,0x244b79]:[0x615949,0xb68a57,0xebcd9a,0x533627]
   // Three broad glazed bays under each side of the viaduct. The central
   // pair of doors remains a display, with its own transom and brass pulls.
   const cuts=entry?[-2.121,-1.128,0,1.128,2.121]:[-2.121,-.853,.853,2.121]
   box(0,4.586,-.812,4.541,.789,2.036,stone)
   box(0,4.891,.162,4.548,.103,.497,frame)
   box(0,4.482,.196,4.334,.533,.117,body)
   box(0,4.472,.254,4.227,.387,.042,shadow)
   for(let i=0;i<4;i++)box(0,4.328+i*.09,.278,4.16,.047,.054,frame,0,.217)
   for(let i=-3;i<=3;i++)box(.57*i,4.469,.293,.058,.398,.073,body)
   for(let t of sides){
      box(t*2.206,2.37,-.711,.125,4.741,1.824,stone)
      box(t*2.198,.315,-.512,.146,.651,1.484,0x706557)
      box(t*2.187,.645,.14,.158,.067,.173,bronze)
      block(t*2.129,2.207,-.997,.071,4.457,1.711,oak)
   }
   block(0,.139,-.974,4.373,.161,1.764,oak)
   block(0,3.913,-.996,4.376,.093,1.723,shadow)
   panel(0,1.989,-1.812,4.319,3.818,158+81*j,east?387:3,648,377)
   for(let x of cuts){
      box(x,2.107,-.011,.086,4.223,.137,body)
      box(x,2.117,.069,.019,4.183,.027,bronze)
   }
   for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i],w=hi-lo,x=(lo+hi)*.5
      k.add(glassPane,clear,mat.makeScale(w,4.202,1).setPosition(x,2.119,-.07))
      if(entry&&Math.abs(x)<1.123){
         box(x,.171,.021,w-.037,.263,.17,bronze)
         box(x,.174,.113,w-.113,.171,.027,body)
         box(x,1.055,.012,w-.065,.119,.151,bronze)
         box(x,2.521,.019,w-.064,.076,.164,bronze)
         for(const t of sides)box(x+t*(w/2-.08),1.372,.042,.047,2.69,.128,bronze)
         const h=x*.367
         rod(h,.921,.171,h,1.739,.171,.023,gilt)
         for(let y of [.993,1.654])rod(h,y,.067,h,y,.161,.016,gilt,6)
         if(x<0)panel(x-.014,1.837,.016,.492,.289,265,904,198,114)
      }else{
         box(x,.238,.019,w-.046,.418,.151,body)
         box(x,.249,.108,w-.156,.256,.066,bronze)
         box(x,.244,.142,w-.209,.213,.046,shadow)
         box(x,.446,.104,w-.016,.047,.133,gilt)
      }
   }
   for(let y of [2.771,3.547,4.133]){
      box(0,y,.049,4.299,.117,.148,body)
      box(0,y-.046,.125,4.274,.016,.032,gilt)
   }
   if(entry){
      box(0,3.147,.05,4.298,.68,.163,frame)
      box(0,3.135,.127,3.787,.519,.087,shadow)
      panel(0,3.139,.181,3.551,.408,4,east?836:772,504,56)
      for(const t of sides){
         block(1.673*t,1.606,-1.11,.788,2.735,.203,oak)
         const tone=east?0x54748f:0x6c4a35
         for(let j=0;j<3;j++){
            const y=.896+.613*j
            block(1.677*t,y,-.846,.754,.05,.427,wall)
            if(j===1)handbag(1.677*t,y+.027,-.845,.17*t,tone)
            else for(let r=0;r<3;r++)
              block(1.684*t,y+.067+r*.088,-.864,.494,.077,.34,c[(j+r)%4],.154*Math.sin(3.74*(j-r)))
         }
         block(1.677*t,2.648,-.927,.736,.215,.099,frame)
         panel(1.677*t,2.651,-.864,.683,.164,3,east?964:900,240,56)
      }
   }else{
      // Campaign fabric, illuminated inset and different ensembles on
      // the northern and southern plinths, also visible in profile.
      const dir=j*s
      block(1.369*dir,1.98,-1.136,1.259,2.751,.137,frame)
      panel(1.369*dir,2.05,-1.053,1.187,2.496,east?689:521,774,154,242)
      for(const t of sides)block((1.369+t*.467)*dir,3.587,-1.151,.021,.59,.017,bronze)
      block(-.674*dir,.337,-.843,2.21,.255,1.073,wall)
      block(-.674*dir,.462,-.851,2.224,.046,1.119,oak)
      mannequin(-.338*dir,.491,-.776,-dir*.331,c[j>0?1:3],c[j>0?3:0],east?0:1)
      if(!k.eco&&j>0)mannequin(-1.182*dir,.491,-.947,dir*.172,c[2],c[1],2)
      else{
         block(-1.267*dir,.732,-.841,.684,.501,.636,wall)
         handbag(-1.269*dir,.99,-.85,-dir*.17,c[3])
      }
      block(1.261*dir,.588,-.62,1.292,.748,.672,oak)
      block(1.261*dir,.967,-.624,1.364,.063,.721,wall)
      for(let r=0;r<5;r++){
         block(1.408*dir,1.034+.071*r,-.62,.566,.063,.376,c[(r+2)%4],dir*.11*Math.cos(2.9*r))
         block(1.426*dir,1.039+.071*r,-.414,.062,.031,.017,0xebdfbd)
      }
      block(.861*dir,1.2,-.557,.338,.393,.132,frame,0,-.081)
      panel(.861*dir,1.204,-.465,.318,.264,868,779,149,117)
   }
   for(let u=-1;u<=1;u++){
      block(1.439*u,3.77,-.594,.218,.234,.196,shadow,0,.25)
      box(1.439*u,3.654,-.629,.18,.052,.132,bulb,0,.25)
      block(1.439*u,3.128,-.183,.071,.719,.113,frame)
   }
 }
 function bay(i,s){
   group(s*(14.125+(s>0?i+1:i)*8.25),0,57.32,0,()=>{
     streetFrame(i,s)
     phase(()=>merchandise(i,s))
   })
 }
 // The wearing strip spans the open 13 mm seam against the return
 // of CentralArcade. Both decks finish at y=33.5 mm in this frame.
 bay.landing=passage=>{
   block(0,-.047,passage?49.021:49.32,20.074,.161,passage?16.762:17.36,0xaba59a)
   if(passage)k.section(0,.029,57.408,20.065,.021,.051,0x62533d,55)
 }
 bay.gallery=s=>{
   group(s*9.949,0,48.417,-s*Math.PI/2,()=>{
      for(let i=-1;i<=1;i++)phase(function returnWindow(){
         group(i*4.558,0,0,0,()=>passageCase(i,s))
      })
   })
 }
 return bay
}
})()
