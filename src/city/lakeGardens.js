// The Lake, the Pond and Turtle Pond • summer bank planting. The survey and its island
// rings come from CityPonds. Distances are in world metres. See research/lakeGardens.md.
;window.CityLakeGardens=function CityLakeGardens(k,group,raster){
 const {T,eco}=k,{PI,cos,sin,abs,hypot,floor,sqrt,max,min}=Math,TAU=PI*2
 const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const clamp=v=>max(0,min(1,v)),height=(x,z)=>k.height(x,z)-.173
 const stats={cells:0,triangles:0,trees:0,stones:0,shrubs:0,ferns:0,pickerel:0}
 const viable=['The Lake','The Pond','Turtle Pond']
 const bins=new Map(),ready=new Map(),key=(x,z)=>floor(x/160)*1000+floor(z/160)
 const land=new Map()
 // Marked structures are static. Cull the complete 44k-footprint list
 // once in small pieces instead of walking Manhattan for every cell.
 let footprints,indexing
 function* limits(){
   let north=Infinity,south=-Infinity,left=Infinity,right=-Infinity,n=0
   const entries=[]
   for(const b of bins.values()){
     left=min(left,b.x-12);right=max(right,b.x+172)
     north=min(north,b.z-12);south=max(south,b.z+172)
   }
   for(const p of k.world.marks.places){
     if(p.name==='gapstow'||p.name==='bethesda'||p.name==='bowBridge')continue
     for(const {box:a} of p.cover||[]){
       if(a[0]<right&&a[2]>left&&a[1]<south&&a[3]>north)entries.push(a)
       if(!(++n%512))yield
     }
   }
   return entries
 }
 function measure(x,z){
   const id=key(x,z)
   let mask=land.get(id)
   if(!mask){
     let g
     for(const c of k.world.live.values())if(!c.dead&&c.data?.g&&key(c.x,c.z)===id){g=c.data.g;break}
     if(!g)return 0
     mask=new Uint8Array(320*320)
     for(let [s,v,i] of g)if(s===3)raster(mask,1,v,i)
     for(let [s,v,i] of g)if(s!==3&&s!==2)raster(mask,s===6?2:0,v,i)
     land.set(id,mask)
   }
   return mask[(floor(2*x)%320+320)%320+320*((floor(2*z)%320+320)%320)]
 }
 function survey(){
   for(const body of k.ponds?.bodies||[]){
     if(!viable.includes(body.name))continue
     const pond=body.name==='The Pond',turtle=body.name==='Turtle Pond'
     for(const [j,R] of body.rings.entries()){
       let area=0
       for(let i=0;i<R.length;i++)area+=R[i][0]*R[(i+1)%R.length][1]-R[(i+1)%R.length][0]*R[i][1]
       const side=Math.sign(area)*(j?-1:1)
       // Keep the spacing independent of the density of survey vertices.
       // The signed perpendicular points into dry ground for all rings.
       let advance=.65
       for(let i=0;i<R.length;i++){
         const [x,z]=R[i],[u,v]=R[(i+1)%R.length]
         const dx=u-x,dz=v-z,L=hypot(dx,dz)
         if(!L)continue
         const nx=dz*side/L,nz=-dx*side/L
         for(;advance<L;advance+=1.745){
           const a=x+dx*advance/L,b=z+dz*advance/L,id=key(a,b)
           if(!bins.has(id))bins.set(id,{x:160*floor(a/160),z:160*floor(b/160),list:[],pond,turtle,id})
           bins.get(id).list.push([a,b,nx,nz,j])
         }
         advance-=L
       }
     }
   }
 }
 // Seven plant silhouettes and two solid natural materials. No
 // composites from photos or map textures.
 function* paint(){
   const S=eco?128:192,W=3*S,c=document.createElement('canvas')
   c.width=c.height=W
   const g=c.getContext('2d'),r=rng(3943)
   g.scale(S/192,S/192)
   const col=(a,b,c,f)=>'rgb('+floor(a*f)+','+floor(b*f)+','+floor(c*f)+')'
   function twig(x,y,X,Y,w,color){
     g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke()
   }
   function leaf(x,y,w,h,t,color){
     g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,t,0,TAU);g.fill()
   }
   // A curved blade with separate sun and shade surfaces. Both halves
   // share their midrib, so they still register as foliage at distance.
   function lance(x,y,u,v,w,light,dark){
     const X=(x+u)*.5,Y=(y+v)*.5,L=w/(hypot(u-x,v-y)||1)
     const nx=(v-y)*L,ny=(x-u)*L
     g.fillStyle=dark;g.beginPath();g.moveTo(x,y)
     g.quadraticCurveTo(X-nx,Y-ny,u,v);g.lineTo(x,y);g.fill()
     g.fillStyle=light;g.beginPath();g.moveTo(x,y)
     g.quadraticCurveTo(X+nx,Y+ny,u,v);g.lineTo(x,y);g.fill()
   }
   for(let i=0;i<9;i++){
     g.save();g.translate((i%3)*192,floor(i/3)*192)
     g.beginPath();g.rect(1,1,190,190);g.clip()
     if(i===1){
       // A leafy bough. Each leaf belongs to a branching shoot rather
       // than a disc of independent leaf stamps. The ends taper to
       // daylight inside the cell, so an atlas edge cannot cut a crown.
       const q=rng(111981)
       for(let j=0;j<10;j++){
         const a=(j-4.5)*.529-.196+.364*q(),p=79+21*q()-22*abs(sin(a))-26*max(0,-cos(a))
         const s=sin(a),c=cos(a)
         const X=96+s*p,Y=121-c*p,midX=96+s*p*.53+c*(q()-.5)*18,midY=121-c*p*.53+s*(q()-.5)*17
         twig(96,121,midX,midY,1.714,'#514431')
         twig(midX,midY,X,Y,.854,'#685939')
         const glow=.695+.324*q()+.084*c
         for(let l=0;l<9;l++){
           const f=.126+.097*l+.031*q(),sign=l%2?-1:1
           const x=f<.53?96+(midX-96)*f/.53:midX+(X-midX)*(f-.53)/.47
           const y=f<.53?121+(midY-121)*f/.53:midY+(Y-midY)*(f-.53)/.47
           const d=a+(.641+.693*q())*sign,lift=(9+18*q())*(1.-.349*f)
           const u=x+sin(d)*lift,v=y-cos(d)*lift
           twig(x,y,u,v,.627,'#716b39')
           const cap=max(.21,min(1,u/16,(192-u)/16,v/16,(192-v)/16))
           const value=(.873+.19*q()+.064*f)*glow
           for(let arm=0;arm<5;arm++){
             const b=d+2.397*arm+(q()-.5)*.734,reach=cap*(6.17+9.77*q())
             const dx=sin(b)*reach,dy=-cos(b)*reach
             twig(u,v,u+dx,v+dy,.438,'#5a6037')
             const lum=value*(.83+.414*q())
             for(let n=0;n<6;n++){
               const t=.128+.173*n,theta=b+(n===5?-.03:(n%2?1:-1)*(.691+.713*q()))
               const X=u+t*dx,Y=v+t*dy,h=cap*(2.946+3.474*q()),w=h*(.423+.312*q())
               const sun=lum*(.844+.158*t+.248*q())
               lance(X,Y,X+h*sin(theta),Y-h*cos(theta),w,col(101,132,75,sun),col(71,103,59,sun))
             }
           }
         }
         yield
       }
     }else if(i===0||i===7){
       const dense=i===7
       for(let j=0;j<(dense?73:48);j++){
         const a=j*2.4,f=sqrt(r())*(.796+.256*cos(a*4+.5)*sin(a*3.23)+r()*.194),dx=f*cos(a),dy=f*sin(a)
         const X=96+dx*69,Y=88+dy*66
         const tint=(.762+.429*r())*(.909-.106*dy)
         twig(96,191,X,Y,1.9-f,'#514630')
         for(let n=0;n<18;n++){
           const s=n*2.4,D=sqrt(r())*17,v=tint*(.778+.621*r())
           const x=X+cos(s)*D,y=Y+sin(s)*D,b=1.43+2.64*r()
           const light=dense?col(84,111,52,v):col(102,129,63,v)
           lance(x,y,x+cos(s)*b*3.14,y+sin(s)*b*3.14,b*1.948,light,col(66,91,46,v))
         }
         if(!(j%13))yield
       }
     }else if(i===2){
       // The pendulous twigs that fringe a willow crown.
       for(let j=0;j<18;j++){
         const x=23+148*r(),w=6+12*r(),l=76+107*r(),c=r()*6
         let a=96,b=0
         for(let t=1;t<24;t++){
           const f=t/23,u=96+(x-96)*(1-(1-f)**3)+sin(7*f+c)*w*.44,y=l*f
           twig(a,b,u,y,1.52-f,'#555c2d')
           for(let s of [-1,1])leaf(u+s*2.7,y+4,1.22+1.04*r(),5+3*r(),.4*s,col(108,134,54,(.623+.646*r())*(1-.28*f)))
           a=u;b=y
         }
         if(!(j%8))yield
       }
     }else if(i===3||i===4||i===8){
       // Recurved sedge blades and alternating fern pinnae. Different
       // origins, lengths and arcs leave daylight beneath the tips.
       const fern=i===4,bloom=i===8
       for(let j=0;j<(fern?9:bloom?31:82);j++){
         if(!(j%(fern?2:11)))yield
         const side=j%2?1:-1,x=side*(4+76*r()),base=96+side*r()*21
         const l=(bloom?98:184)*(.67+.34*r()),arc=abs(x)*(.87+r()*.63)
         const bright=.49+.71*r(),thick=2.63+3.61*r()
         let X=base,Y=191
         const L=fern?21:10
         for(let t=1;t<=L;t++){
           const q=t/L,u=base+(96+x-base)*q**1.63,y=191-l*q+arc*q**2.7
           const v=bright*(.52+q*.66)
           twig(X,Y,u,y,fern?2.56-q:thick*(1-q)+.38,col(131,151,65,v))
           if(fern&&t>3){
             const A=Math.atan2(y-Y,u-X)
             for(let s of [-1,1]){
               const a=A+s*(1.35-.51*q),d=3+17.21*sin(PI*q)**.682
               const xx=u+(s<0?.38:0)*(X-u),yy=y+(s<0?.38:0)*(Y-y)
               lance(xx,yy,xx+cos(a)*d,yy+sin(a)*d,3.18+.231*d,col(114,157,64,v),col(72,117,48,v))
             }
           }
           X=u;Y=y
         }
       }
       if(bloom)for(let j=0;j<7;j++){
         const bx=96+(r()-.5)*53,tip=26+136*r(),h=106+r()*70,bright=.7+.35*r()
         const stem=col(99,119,46,bright)
         twig(bx,191,tip,191-h,1.76,stem)
         for(let n=0;n<19;n++){
           const f=n/19,s=n%2?1:-1,u=bx+(tip-bx)*f,v=191-f*h
           if(f<.69)lance(u,v,u+s*(12+14*r()),v-16-r()*13,6.6,col(114,145,56,bright),stem)
           else {
             const t=bright*(.63+r()*.47)
             for(let p=0;p<4;p++)leaf(u+s*r()*6,v-7*r(),1.83,2.79,s*.64,
               j%3?col(218,146,145,t):col(225,210,157,t))
           }
         }
       }
     }else{
       g.fillStyle=i===5?'#695346':'#797369'
       g.fillRect(-2,-2,196,196)
       for(let j=0;j<1360;j++){
         const x=192*r(),y=192*r(),l=5+31*r(),v=.57+.76*r()
         if(i===5)twig(x,y,x+sin(x*2.42)*2,y-l,r()*3,col(93,79,63,v))
         else{
           const s=sin(.25*y+.077*x+.6*cos(.114*x))
           twig(x,y,x+l*.33,y-2.5+.169*l,.7+r()*3.4,col(101,100,85,v*(.89+.241*s)))
           leaf(x,y,.81,1.02,.21,col(64,64,61,v))
         }
         if(!(j%152))yield
       }
     }
     g.restore();yield
   }
   const map=new T.CanvasTexture(c)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const mat=new T.MeshLambertMaterial({map,alphaTest:eco?.302:.253,alphaToCoverage:!eco,
     vertexColors:true,side:T.DoubleSide,emissive:0x0b0e04})
   mat.onBeforeCompile=s=>{
     const season=window.CityCrownLayout?.season
     s.uniforms.fringeSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
     s.uniforms.fringeAutumn=k.autumn||{value:0}
     s.uniforms.fringeSpring=k.spring||{value:0}
     s.vertexShader='attribute vec3 shoreAxis; varying float shorePhase,shoreFacing;\n'+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       shoreFacing=abs(dot(shoreAxis,normalize(cameraPosition-position)));
       shorePhase=sin(dot(position.xz,vec2(.171,.149)))+.341*sin(dot(position.xz,vec2(.879,-.097)));
     `)
     if(!eco){
       s.uniforms.fringeClock=k.time||{value:0}
       s.uniforms.fringeWind=k.wind||{value:1}
       s.vertexShader='uniform float fringeClock,fringeWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         // Anchor the pendulous sprays at the top, the reeds and
         // smaller shrubs at the roots. Exclude the rock and bark tiles.
         float cell=floor(3.*uv.x)+3.*floor(3.*(1.-uv.y));
         if(abs(cell-5.5)>1.){
           float stem=fract(uv.y*3.);
           if(cell==2.)stem=1.-stem;
           float flex=smoothstep(.063,.942,stem)*(1.-smoothstep(34.,103.,distance(position,cameraPosition)));
           float wind=sin(.894*fringeClock-dot(position.xz,vec2(.2376,.1056)));
           float flutter=sin(1.73*fringeClock-dot(position.xz,vec2(.424,.297))+.38*position.y);
           transformed.xz+=vec2(.031*wind+.013*flutter,.014*wind-.009*flutter)*flex*clamp(fringeWind,0.,2.35);
         }
       `)
     }
     s.fragmentShader=(season?.pigment||'')+'uniform float fringeAutumn,fringeSpring;uniform vec3 fringeSky;varying float shorePhase,shoreFacing;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       // Backlit foliage transmits a little daylight to the observer.
       if(vMapUv.y>.668 || (vMapUv.y>.334 ? vMapUv.x<.666 : vMapUv.x>.334)){
         // Both faces share radial normals across the crown. A face
         // reversal within one spray would draw black triangular wedges
         // through the sunlit foliage every time the viewer moved.
         if(vMapUv.y>.668){
           normal*=faceDirection;
           vec3 sky=mat3(viewMatrix)*vec3(0.,1.,0.);
           normal=normalize(normal+sky*.066);
           float age=.42+.211*shorePhase+.324*fract(vMapUv.y*3.);
           vec3 tint=mix(vec3(.781,.852,1.118),vec3(1.047,1.029,.946),age);
           diffuseColor.rgb*=tint*(1.+.276*(1.-diffuseColor.a));
         }
         ${season?`
         if(max(fringeAutumn,fringeSpring)>.001){
           float tile=floor(3.*vMapUv.x)+3.*floor(3.*(1.-vMapUv.y));
           float family=tile==2.?2.:tile==3.||tile==4.?1.:shorePhase<-.53?5.:3.;
           float autumn=fringeAutumn*(tile>6.5?.673:.943);
           diffuseColor.rgb=forestColour(diffuseColor.rgb,family,autumn,.384*shorePhase,fract(vMapUv.y*3.)-.46);
           if(fringeSpring>.001)diffuseColor.rgb=mix(diffuseColor.rgb,
              forestSpring(diffuseColor.rgb,family,0.,.384*shorePhase,fract(vMapUv.y*3.)-.46,vec4(-1.)),fringeSpring);
         }`:''}
         totalEmissiveRadiance+=diffuseColor.rgb*(.148-.036*faceDirection)*fringeSky;
       }
     `)
     if(window.CityBotanical?.shootMap)
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',window.CityBotanical.shootMap+`
         // Let an edge-on shoot disappear into its neighbours as it
         // bends away. A flat cut through a dark canopy leaves a line.
         vec2 h=dFdx(vMapUv),v=dFdy(vMapUv);
         if(vMapUv.y>.667||vMapUv.y<.333&&vMapUv.x>.333){
           // Preserve area when individual leaves share a mip texel.
           float span=3.*max(length(h),length(v));
           diffuseColor.a=min(1.,diffuseColor.a*(1.+.506*smoothstep(.038,.129,span)));
         }
         if(vMapUv.x>.3334&&vMapUv.x<.6666&&vMapUv.y>.667){
           // Use the normal of the whole bent spray. UV derivatives
           // differ across its folds and can cut out one triangle of a
           // sunlit branch while turning the camera.
           diffuseColor.a*=smoothstep(.036,.253,shoreFacing);
         }
       `)
   }
   mat.customProgramCacheKey=()=> 'cpLakeBranches9'+eco
   mat.name='Lake • shoreline fringe'
   return mat
 }
 function geometry(){
   const P=[],N=[],U=[],C=[],I=[],shoots=[]
   function pt(x,y,z,t,u,v,b,nx,ny,nz,tint=1){
     const l=1/(hypot(nx,ny,nz)||1)
     P.push(x,y,z);N.push(nx*l,ny*l,nz*l);C.push(b*tint,b,b*(2-tint))
     U.push((t%3+.028+.944*u)/3,1-(floor(t/3)+.972-.944*v)/3)
   }
   function emit(x,y,z,s,t,b,nx,ny,nz){
     const i=P.length/3,l=1/hypot(nx,ny,nz)
     P.push(x,y,z);N.push(nx*l,ny*l,nz*l);C.push(b,b,b)
     U.push(s,.676+.314*t)
     return i
   }
   // Folded fans carry radial normals. Their seed anchors never follow
   // the camera. An inward fold gives each top a band of direct light.
   function fan(x,y,z,w,h,a,t,lean,bright,tint=1){
     const begin=P.length/3,dx=cos(a),dz=sin(a)
     const s=sin(4.71*x-2.33*z+3.1*a),flip=s<0?-1:1
     const drift=s*(t===3||t===4?.297:t===2?.035:.13)
     if(t===1){
       // A shallow asymmetrical rosette. Rotate the spread around
       // its own joint and vary the heights of its four terminals.
       // This separates the inner spray from the outer hanging tips.
       const angle=.914*sin(1.876*a+x*1.304+z*2.327),c=cos(angle),d=sin(angle)
       const cant=.329*sin(1.72*x+3.379*a+2.651*z)
       const nx=-dz-cant*dx,ny=cant*drift-lean,nz=dx-cant*dz
       const gain=127/hypot(nx,ny,nz)
       shoots.push(begin*3,Math.round(nx*gain),Math.round(ny*gain),Math.round(nz*gain))
       for(let i=0;i<5;i++){
         const u=i===4?0:i===1||i===2?.5:-.5,v=i===4?.049:i>1?.5:-.5
         const U=u*c-v*d,F=u*d+v*c
         const X=U+drift*F
         const depth=lean*(F+.412)+(i===4?.216:.032+cant*U)
         const Y=F+.496+U*drift-.249*U*U+(i===4?.119:.0)
         pt(x+w*(X*dx-depth*dz),y+h*Y,z+w*(X*dz+depth*dx),t,
            .5+flip*u,.5+v,bright*(.891+.264*F+.166*s),
            dx*U-dz*(.26+.24*cant),.455+.58*F,dz*U+dx*(.26+.24*cant),tint)
       }
       for(let i=0;i<4;i++)I.push(begin+i,begin+(i+1)%4,begin+4)
       return
     }
     for(let i=0;i<5;i++){
       const u=i===4?0:i===1||i===2?.5:-.5,v=i===4?.55:i>1?1:0
       const bend=lean*v+(i===4?.112:0),U=u+drift*v
       pt(x+w*(U*dx-bend*dz),y+v*h*(1-u*drift),z+w*(U*dz+bend*dx),t,.5+flip*u,v,
         bright*(.732+.413*v),dx*u-dz*.29,.391+v*.472,dz*u+dx*.29,tint)
     }
     for(let i=0;i<4;i++)I.push(begin+i,begin+(i+1)%4,begin+4)
   }
   function verge(x,y,z,w,h,a,r){
     // Short ascending stems with smaller lateral sprays break up the
     // outline of the dense bramble backs at the Cherry Hill outlook.
     const n=eco?4:7
     for(let j=0;j<n;j++){
       const t=a+j*2.4,Q=.31+.21*r(),W=w*(.354+.239*r())
       const u=sin(t)*w*.26,v=cos(t)*w*.26,H=h*(1-j*.62/n)*(.87+.18*r())
       const type=j<3?7:j%2?0:4
       fan(x+u*.266,y,z-v*.266,W,H,t,type,-Q,.81+.34*r(),.913+.21*r())
       if(j===1||j===3)fan(x+u,y+.532*H,z-v,W*.83,.548*H,t+1.51,0,-Q*.78,.86+r()*.45,.976)
     }
     // Trace a separate, arching cane along the outer fringe at Cherry
     // Hill. Its tip and paired leaves fit inside the .66 m site check.
     const d=min(.407,w*.401)
     const H=h*(1.097+.089*cos(a*7))+.069
     window.CityBotanical?.shoot?.(I,emit,x,y,z,d*cos(a),H,d*sin(a),a*5.218+x,1.134,eco)
   }
   function wood(x,y,z,a,b,c,w,d){
     const n=eco?4:5,s=P.length/3,dx=a-x,dy=b-y,dz=c-z,q=hypot(dx,dz)
     const ux=q?-dz/q:1,uz=q?dx/q:0,l=1/(hypot(dx,dy,dz)||1)
     for(let i=0;i<n;i++){
       const ca=cos(i*TAU/n),sa=sin(i*TAU/n)
       const X=ca*ux+sa*dy*uz*l,Y=sa*(-dx*uz+dz*ux)*l,Z=ca*uz-sa*dy*ux*l
       pt(x+w*X,y+w*Y,z+w*Z,5,i/n,0,.71,X,Y,Z)
       pt(a+d*X,b+d*Y,c+d*Z,5,i/n,1,.95,X,Y,Z)
       const j=s+2*i,k=s+2*((i+1)%n)
       I.push(j,j+1,k,k,j+1,k+1)
     }
   }
   function rock(x,y,z,w,h,a,r){
     const s=P.length/3,n=eco?5:7
     for(let i=0;i<n;i++){
       const t=i*TAU/n,f=.828+.151*r(),u=cos(t)*w*f,v=sin(t)*w*f*.69
       const dx=u*cos(a)-v*sin(a),dz=u*sin(a)+v*cos(a)
       const rise=(.565+.221*r()+.313*cos(t))*h,cap=.498+.433*r()
       pt(x+dx,y-.344,z+dz,6,i/n,0,.224,dx,.07,dz)
       pt(x+dx*cap,y+rise,z+dz*cap,6,i/n,.79,.53+r()*.48,dx*.79,w*.67,dz*.79)
       const j=s+2*i,k=s+2*((i+1)%n)
       I.push(j,j+1,k,j+1,k+1,k,j+1,s+2*n,k+1)
     }
     pt(x+.17*w*cos(a),y+h,z+.17*w*sin(a),6,.46,.991,1.025,.03,1,.62)
   }
   // A rolled leaf caught in the gravel. Reuse a narrow strip of the
   // stone tile for its surface and hold both tips above the wet edge.
   function fall(x,z,w,a,r,wet){
     const h=height(x,z)+(wet?.042:.006),dx=cos(a)*w,dz=sin(a)*w
     const light=.661+r()*.913,red=.894+.982*r(),blue=.153+.344*r(),base=P.length/3
     function v(u,t,y,c){
       pt(x+u*dx-dz*t,h+w*y,z+u*dz+dx*t,6,.53+.116*u,.466+.24*t,light*c,
         .007,1,.74*t,red)
       C[C.length-1]=light*c*blue
     }
     v(-.94,0,.19,.82);v(.04,-.471,.062,.83);v(0,0,.027,.64)
     v(.912,0,.087,.946);v(.11,.362,.163,1.11)
     I.push(base,base+2,base+1,base+1,base+2,base+3,base+3,base+2,base+4,base+4,base+2,base)
   }
   // Curved blades rise from a single crown. A folded upper edge and
   // a darker reverse give even the leading tufts a solid silhouette
   // when a walker looks straight down the shoreline.
   function sedges(x,y,z,h,a,r,blossom){
     const n=eco?6:10
     for(let j=0;j<n;j++){
       const angle=a+j*2.39996+.47*r(),dx=cos(angle),dz=sin(angle)
       const H=h*(.647+r()*.55),spread=H*(.385+.479*r()),w=(.007+.011*r())*(.713+.359*h)
       const ox=x+dx*spread*.143,oz=z+dz*spread*.143
       const dry=j<2,red=dry?1.52:.728+.219*r(),blue=dry?.573:.188+.166*r()
       const light=(.965+.533*r())*(dry?.885:1)
       const start=P.length/3
       const edge=(f,q,factor)=>{
         const d=spread*(.139*f+.861*f*f),curl=spread*f*f*f*.412
         const u=ox+dx*d-q*dz*w,v=oz+dz*d+q*dx*w
         pt(u,y+H*f-curl,v,6,.39+.33*q,.264+.536*f,light*factor,
           -dx-.73*dz*q,.342+1.191*f,-dz+.73*dx*q,red)
         C[C.length-1]=light*factor*blue
       }
       edge(0,-.49,.237);edge(0,.49,.299)
       edge(.619,-.89,.829);edge(.547,1,.663);edge(1,0,1.39)
       I.push(start,start+1,start+2,start+2,start+1,start+3,start+2,start+3,start+4)
     }
     if(!blossom)return
     // Several tiny pink corollas over a branching upright stem.
     const X=x+.07*h*cos(a),Y=y+h*1.246,Z=z+.07*h*sin(a)
     wood(x,y,z,X,Y,Z,.005,.003)
     const width=min(.089,.113*h),bright=.862+.35*r()
     for(let j=0;j<(eco?7:15);j++){
       const f=sqrt(j/15),q=a+j*2.39996,dx=cos(q),dz=sin(q),w=width*(.16+.076*r())
       const u=X+width*f*dx,v=Y+width*(1.048-f*f+.174*r()),l=Z+width*f*dz
       const start=P.length/3
       for(let b=0;b<4;b++){
         const t=q+b*TAU/3,top=b<3
         const k=bright*(top?1.39:.576)
         pt(u+w*cos(t)*(+top),v-(top?0:width*.731),l+w*sin(t)*(+top),6,
           .53+.19*cos(t),.484+.22*sin(t),k,dx,top?.71:-.12,dz,2.248)
         C[C.length-1]=k*1.42
       }
       I.push(start,start+2,start+1,start,start+1,start+3,start+1,start+2,start+3,start+2,start,start+3)
     }
   }
   // Pontederia cordata. The standing, glossy heart-shaped leaves cup
   // the midrib. Their petioles rise through the actual water sheet.
   // The blue heads spiral independently of the turn of each leaf.
   function pickerel(x,y,z,h,a,light,r){
     const v=(X,Y,Z,u,t,nx,ny,nz,R,G,B)=>{
       pt(X,Y,Z,6,.42+.287*u,.16+.681*t,light*G,nx,ny,nz)
       C[C.length-3]=light*R
       C[C.length-1]=light*B
     }
     const count=eco?4:7
     for(let j=0;j<count;j++){
       const turn=a+j*2.39996+.416*r(),dx=cos(turn),dz=sin(turn)
       const H=h*(.713+.319*r()-.243*j/count)
       const width=H*(.081+.079*r()),reach=H*(.168+.241*r()+.517*j/count)
       const length=H*(.423+.15*r()),gain=.737+.438*r(),young=j<2
       const start=P.length/3
       function blade(pos,q,t,tone){
         const side=q*width,lift=length*pos
         const along=reach*(.347+.653*pos)+.054*h
         const X=x+along*dx-side*dz,Z=z+along*dz+side*dx
         const Y=y+H-length+lift*(1.1-.1*pos)+side*q*.234
         const L=tone*gain
         v(X,Y,Z,q*.93,max(0,t),-dx-.532*q*dz,.294+1.221*pos,-dz+.532*q*dx,
           L*(young?.518:.389),L,L*(young?.109:.237))
       }
       const red=gain*.42,green=gain*.613
       v(x-.006*dz,y-.09,z+.006*dx,-.81,0,-dx,.1,-dz,red*.34,green*.29,.057)
       v(x+.006*dz,y-.09,z-.006*dx,.81,0,-dx,.1,-dz,red*.34,green*.29,.057)
       blade(0,-.093,0,.58)
       blade(0,.093,0,.63)
       blade(-.099,-.693,.04,.59)
       blade(-.115,.667,.09,.84)
       blade(.264,-1,.29,.93)
       blade(.379,0,.342,1.34)
       blade(.256,.912,.26,1.279)
       blade(1,0,.899,1.561)
       // A strip around the stalk and two independent halves of the blade.
       for(const p of [1,0,2,2,0,3,4,2,6,6,2,7,2,3,7,3,8,7,3,5,8,6,7,9,7,8,9])I.push(start+p)
     }
     if(r()>.563)return
     const dx=cos(a),dz=sin(a),height=h*(1.041+.328*r()),radius=.019+.016*r()
     const X=x+.189*h*dx,Y=y+height,Z=z+.189*h*dz
     // Use the small continuous stem in the woody atlas, with a
     // cooler green lower bud cluster at the base of the spike.
     wood(x,y-.104,z,X,Y,Z,.0081,.0048)
     const groups=eco?4:7,step=h*(.221+.071*r())/groups
     for(let i=0;i<groups;i++){
       const place=i/groups,shade=(.614+.423*r())*(.762+.559*place)
       const w=radius*sqrt(1.-place),u=X+dx*step*i*.26,level=Y+step*i,l=Z+dz*step*i*.26
       const royal=shade*(i?1:.51)
       const start=P.length/3
       v(u,level-.006,l,0,.17,dx,.53,dz,.418*shade,.671*shade,.816*shade)
       for(let j=0;j<5;j++){
         const angle=a+TAU*j/5+i*2.31,f=cos(angle),g=sin(angle)
         const size=w*(.85+.286*r())
         v(u+f*size,level+step*(.574+.87*r()),l+g*size,.714*f,.41+.274*g,
           f,.737,g,royal*1.93,royal*1.192,royal*4.928)
         I.push(start,start+(j+1)%5+1,start+1+j)
       }
     }
   }
   function* finish(){
     if(!I.length)return
     const g=new T.BufferGeometry()
     for(const [id,b,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])
       g.setAttribute(id,new T.Float32BufferAttribute(b,n))
     const axis=new Int8Array(P.length)
     for(let i=0;i<shoots.length;i+=4){
       const p=shoots[i]
       for(let j=p;j<p+15;j+=3){
         axis[j]=shoots[i+1];axis[j+1]=shoots[i+2];axis[j+2]=shoots[i+3]
       }
     }
     g.setAttribute('shoreAxis',new T.BufferAttribute(axis,3,true))
     g.setIndex(I);yield
     g.computeBoundingSphere()
     if(!eco)g.boundingSphere.radius+=.121 // include the leaf-tip displacement
     return g
   }
   return {fan,rock,wood,verge,fall,sedges,pickerel,finish}
 }
 // Landmark trees placed by hand on unoccupied turf. The bridge photo
 // from Cherry Hill needs an open foreground between the two low hedges.
 // The two shore willows frame the view from the Bethesda overlook.
 const crowns=[
   // The tall west-side fork behind the iron and two lower spreading
   // crowns frame the crossing without narrowing either path.
   [-1061.28,-6299.73,17.55,8.24,-2.46,0],[-1051.78,-6313.98,11.83,6.11,-2.21,0],
   [-1088.33,-6333.13,15.28,7.07,1.96,0],
   [-1109,-6321,12.8,7.6,-.37,1],[-1098.5,-6317,7.6,5.24,.05,0],
   [-1082,-6339.4,15.9,8.32,1.51,0],[-1057,-6351,13.6,7.4,.48,0],
   [-1031,-6357,9,6.6,.51,0],[-998,-6363,13,7.2,.35,1],
   [-1060.1,-6305.1,11.9,5.72,-1.12,0],[-1041.1,-6310.7,10.8,6.46,2.71,0],
   [-1125.1,-6314,7.32,5.5,.58,0],[-1010,-6302.7,9.8,6.4,-2.59,0],
   [-979.8,-6280.7,8.7,5.04,1.82,1],[-965.3,-6258.2,15.1,7.39,2.08,0],
   [-893.1,-6273.8,14.46,7.64,-1.98,1],[-885.1,-6287.1,11.1,5.53,-1.48,0],
   // Keep the island and the Point's crowns on the surveyed turf.
   // Their original four roots fell on the water or the path buffers.
   [-938.9,-6314.5,11.56,7.41,.09,0],[-920.8,-6312.7,9.2,5.42,-.11,1],
   [-939.5,-6339,16.8,8.38,.69,0],[-912.1,-6368.9,11.86,8.1,-2.77,0],
   [-1105.1,-6253.2,11.9,6.13,2.91,0],[-1125,-6229.7,8.53,6.49,2.42,1]
 ]
 function broadleaf(m,x,y,z,h,w,yaw,weeping,r){
   const {wood,fan}=m,limbs=eco?6:9
   const a=x+sin(yaw)*w*.184,b=y+h*.243,c=z+cos(yaw)*w*.184
   const d=min(.475,w*.065),tint=.916+.183*r()
   wood(x,y-.23,z,a,b,c,d,.59*d)
   for(let j=0;j<limbs;j++){
     const s=j/limbs,t=yaw+j*2.39996+r()*.37,radius=w*(.607+.232*r())*(1-.492*s)
     const X=a+sin(t)*radius,Y=y+h*(.409+.406*s+.062*r()),Z=c+cos(t)*radius
     const u=a+(X-a)*.367,v=b+(Y-b)*.786,l=c+(Z-c)*.367
     wood(a,b-.075,c,u,v,l,.393*d,.19*d)
     wood(u,v,l,X,Y,Z,.188*d,.05*d)
     for(let bough=0;bough<(eco?2:3);bough++){
         const q=t+bough*2.293,p=w*(.228+.194*r())
       const x=X+sin(q)*.317*p,z=Z+cos(q)*.317*p
       const h=Y-p*(.371+.34*r()),W=p*(1.69+.43*r())
       const shade=.618+.298*s+.25*r()
       // Overlapping smaller offshoots nest along one bent woody bough.
       // The crown forms a ridge over the wood. Sparse outer twigs
       // curve down, with a little more air overhead than underneath.
       const a0=yaw+t*2.81+bough*.728,curl=.161*sin(2.291*a0)
       const u=x+p*.44*sin(q),v=h+p*(.997+curl),l=z+p*.44*cos(q)
       wood(X,Y,Z,u,v,l,.041*d,.016*d)
       const leaves=eco?5:10
       for(let i=0;i<leaves;i++){
         const az=q+2.391*i+.217*sin(a0+i),s=sin(az),c=cos(az)
         const rise=sin(a0+i*4.27),power=(i===0?.218:.411+.192*rise)*p
         const L=.163+.281*sin(i*2.92+a0)
         const W1=(eco?.778:.542)*W*(.959+.244*cos(3.34*i+a0))
         const H1=p*((eco?.831:.751)+.229*sin(1.37*i-2.12*a0))
         const Y1=v-.62*H1-p*(i===0?.009:.37+.302*rise)
         fan(u-s*power,Y1,l+c*power,W1,H1,az,1,L,shade*(.913-.132*rise),tint)
       }
       if(weeping&&bough<2){
         for(let n=0;n<(eco?3:6);n++){
           const q=t+(n-2.5)*.626
           const top=Y+.24*p,fall=min(top-y-.781,(1.06+1.189*r())*p)
           fan(x+.45*p*sin(q),top-fall,z+.45*p*cos(q),p*.931,fall,q,
             2,.167+r()*.558,shade*.961,1.046)
         }
       }
     }
   }
 }
 function* assemble(b){
   const {world:w}=k,{pond,turtle}=b,m=geometry(),stems=[],cells=new Map(),posts=[]
   const sum={trees:0,ferns:0,stones:0,shrubs:0,pickerel:0},key=(x,z)=>floor(x*.25)*5000+floor(z*.25)
   const gap=w.marks.places.find(p=>p.name==='gapstow')
   const vista=turtle&&w.marks.places.find(p=>p.name==='belvedere')
   function vistaClear(x,z,r){
     if(!vista)return true
     // Leave the crossing, court, exposed schist, boardwalk and the
     // natural east-shore opening free. The island has its own wetland.
     const [u,v]=vista.toLocal(x,z)
     if(u>-60-r&&u< -9+r&&v>-7-r&&v<27+r)return false
     if(u>-39-r&&u< -10+r&&v>-62-r&&v< -22+r)return false
     if(u>-19-r&&u< -9+r&&v>-84-r&&v< -62+r)return false
     if((u-42.429)**2+(v+80.646)**2<(4.29+r)**2)return false
     return !vista.p.block?.(u,v,height(x,z))&&vista.p.walk?.(u,v,32.1)==null
   }
   function hold(x,z,r){
     const id=key(x,z)
     if(!cells.has(id))cells.set(id,[])
     cells.get(id).push([x,z,r])
   }
   function clear(x,z,r){
     const id=key(x,z)
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       const near=cells.get(id+5000*i+j)
       if(near)for(let [u,v,a] of near)if((u-x)**2+(v-z)**2<(r+a)**2)return false
     }
     return true
   }
   for(let c of w.live.values()){
     if(!c.data?.d||abs(c.x-b.x)>166||abs(c.z-b.z)>166)continue
     const inside=(x,z)=>abs(x-b.x-80)<104&&abs(z-b.z-80)<104
     for(let [x,z,d] of c.data.d.t||[])if(inside(x,z))hold(x,z,.198+d*.5)
     for(let [x,z] of c.data.d.f||[])if(inside(x,z))hold(x,z,1.38)
     yield
   }
   for(const [x,z,u,v] of footprints)
     if(x<b.x+172&&u>b.x-12&&z<b.z+172&&v>b.z-12)posts.push([x-2,z-2,u+2,v+2])
   yield
   // Build the landing tile's ground mask before the first paths or
   // plants can force its full raster and geometry in a single slice.
   measure(b.x+80,b.z+80)
   yield
   function site(x,z,r,tall=false){
     if(measure(x,z)!==1||turtle&&!vistaClear(x,z,r))return false
     if(!pond&&!turtle){
       if(window.Landmarks?.bowBridge?.landingClearance?.(x,z,r))return false
       if(window.Landmarks?.cherryHill?.landingClearance?.(x,z,r)||
          window.Landmarks?.hernshead?.landingClearance?.(x,z,r))return false
       const u=x+1074.057,v=z+6315.582
       if(abs(.446*u-.895*v)<4.63+r&&abs(.895*u+.446*v)<31+r)return false
       if((x+920)**2+(z+6224)**2<(46.1+r)**2)return false
       if(x> -882&&z< -6309&&z> -6452)return false
       if((x+1080.6)**2+(z+6268.61)**2<(2.24+r)**2)return false
       if(tall&&x> -1093&&x< -1062&&z> -6314&&z< -6268)return false
     }else if((x+691.338)**2+(z+5395.546)**2<(24+r)**2)return false
     if(!clear(x,z,min(1.8,r*.663)))return false
     for(let [u,v,a,d] of posts)if(x+r>u&&x-r<a&&z+r>v&&z-r<d)return false
     const y=height(x,z)
     // Unlike the surveyed Lake, the paths through the south Pond have
     // authored grade and pins. Query their walk plane too.
     for(let j=0;j<8;j++){
       const a=x+r*cos(j*PI/4),c=z+r*sin(j*PI/4)
       if(!measure(a,c)||abs(height(a,c)-y)>.17+r*.306)return false
       if(pond&&gap&&gap.p.walk(...gap.toLocal(a,c))!=null)return false
       if(turtle&&!vistaClear(a,c,0))return false
     }
     return true
   }
   if(!pond)for(const [x,z,h,width,yaw,willow] of crowns){
     if(x<b.x||x>=b.x+160||z<b.z||z>=b.z+160||!site(x,z,2.416,true)||!clear(x,z,2.1))continue
     const y=height(x,z)
     broadleaf(m,x,y,z,h,width,yaw,willow,rng(floor(x*238014+z*62789)))
     const radius=min(.475,width*.065)
     hold(x,z,radius);stems.push([x,z,radius]);sum.trees++;yield
   }
   let iteration=0
   for(const [x,z,nx,nz,island] of b.list){
     if((iteration++%7)===0)yield
     const r=rng(Math.imul(floor(x*26),731203)^Math.imul(floor(z*26),258317))
     const scale=sin(x*.192+z*.17)+.77*cos(z*.317-x*.14)+.38*sin(.51*z+x*.39)
     const open=clamp((.68+scale)*.63)
     const dense=!pond&&(island||z< -6315&&x< -882||x< -1120)
     const tidy=!dense&&(!pond||(x+691)**2+(z+5395)**2<62**2)
     const edge=clamp(.717+.124*scale+.127*cos(.472*x+.45*z))
     const a=Math.atan2(nz,nx)
     // Exposed banks opposite Bethesda have a second, low thicket
     // between the canopy and the rocks. It sits on dry ground and is
     // screened against the same paths and abutments as the taller row.
     // Keep this seed separate from the surveyed wetland sequence.
     if((turtle&&!island)||(!pond&&x< -881&&x> -1027&&z< -6292&&z> -6428)){
       const leaf=rng(floor(17*x+3281*z)^5)
       const depth=1.546+1.897*leaf(),slip=.775*(leaf()-.5)
       const u=x+nx*depth-nz*slip,v=z+nz*depth+nx*slip
       const dense=.616+.167*sin(.437*u+.134*v)+.231*cos(.115*u-.297*v)
       const W=1.762+1.542*dense+.921*leaf()
       if(site(u,v,.551*W,true)){
         const H=1.21+2.533*dense+1.166*leaf()
         const y=height(u,v)-.156,light=.722+.297*leaf()
         // Ascending fans overlap in three tiers and lean toward
         // the water. Their top sprays remain separate at oblique views.
         for(let j=0;j<(eco?4:7);j++){
           const t=j/(eco?3:6),az=a+2.419*j+.44*leaf()
           const w=W*(.871-.347*t),h=H*(.726-.249*t+.157*leaf())
           const fold=.144+.274*leaf(),maturity=.777+.321*t
           const lift=.565*t*H,reach=(.107+.122*t)*W
           const U=u+sin(az)*reach-t*.106*nx,V=v+cos(az)*reach-t*.106*nz
           m.fan(U,y+lift,V,w,h,az,j<2?7:j>4?1:0,fold,light*maturity,.867+.176*leaf())
         }
         sum.shrubs++
       }
     }
     // Scattered bedrock noses and mossy boulders on sheltered coves.
     if((scale<-.32||r()<.151)&&!pond){
       const h=(.181+.33*r()+.61*dense*r())*(turtle?.536:1)
       const w=.339+.86*h+.353*r()
       const X=x+nx*.63,Z=z+nz*.63
       if(site(X,Z,w+.143)){
         m.rock(X,height(X,Z),Z,w,h,a+1.48+.17*r(),r)
         sum.stones++;hold(X,Z,.364*w)
       }
     }
     // Short sedges and ferns form intermittent colonies nearest water.
     const fans=eco?1:2
     for(let f=0;f<fans;f++){
       const d=.37+r()*.783,q=(f?-.69:.23)+r()*.6
       const X=x+nx*d-nz*q,Z=z+nz*d+nx*q
       if(r()>edge||!site(X,Z,.653))continue
       const y=height(X,Z)-.062,H=(.45+.514*r())*(tidy?.926:1.16),w=H*(.96+r()*.52)
       const fern=scale<.356||r()<.16
       const bloom=!pond&&sin(X*1.762+Z*.687)+cos(X*.461-Z*.831)>1.22
       for(let j=0;j<(eco?2:3);j++){
         const t=a+j*2.4,L=.12+r()*.214
         const type=bloom&&j===1?8:fern?4:3
         m.fan(X,y,Z,w,H*(type===8?1.21:.93+.17*sin(t+Z*3.19)),t,type,L,.803+.401*r(),.971+.197*r())
       }
       sum.ferns++
     }
     // Shrubby shore, shade-tolerant thickets behind, then overhanging
     // underwood. Raise the third storey only on the wooded banks.
     const layers=pond?2:dense?4:3
     for(let j=0;j<layers;j++){
       const woody=j>1,depth=[1.53,3.54,6.71,11.85][j]+(r()-.44)*(.91+j*.81)
       const offset=(r()-.5)*(woody?3.88:1.407)
       const u=x+nx*depth-nz*offset,v=z+nz*depth+nx*offset
       if(r()>(woody?.334+.346*open:.673+.443*open)*(pond?.631:1))continue
       const field=clamp(.484+.34*cos(u*.297-v*.171)+.29*scale)
       const H=(.597+.371*r()+field*.66)*(woody?2.78+.61*j:j?1.45:.917)*(tidy?.87:1.32)
       const W=H*(.98+.467*r())
       if(!site(u,v,.151+.55*W,H>1.17))continue
       const y=height(u,v)-.166,bright=.627+.34*r()+.123*field
       const type=woody?1:j?7:scale<.298?7:0
       const count=woody?(eco?4:6):eco?3:4
       const tint=.871+.202*r()+.072*field
       if(woody)m.wood(u,y,v,u+.084,y+H*.585,v+.13,.042+.01*H,.032)
       const top=woody?.24*H:0
       for(let n=0;n<count;n++){
         const t=a+n*2.394+r()*.4,d=W*(woody?.125:.184)
         const L=.09+.26*r()
         m.fan(u+sin(t)*d,y+top,v-cos(t)*d,W*(woody?.876:.769),
           (H-top)*(.876+.287*r()),t,type,L,bright*(.774+.46*r()),tint)
       }
       if(woody)m.fan(u,y+.037,v,W*.821,H*.712,a+1.48,7,-.084,bright*.796,tint)
       sum.shrubs++
     }
   }
   // Clumps below the rushes. Positions are distances from the survey
   // edge. Preserve the footpath, boat clearances, quays and open water.
   // The main beds grow around the low, sunlit inlets below Cherry Hill
   // and the eastern shoulder of the Pond, in pockets between the rocks.
   const wet=pond?.054:.038
   const outcrops=pond?[[-654,-5377,14],[-688,-5391,7],[-683,-5405,6],[-665,-5330,14],
      [-751,-5296,17],[-745,-5311,18]]:[
      [-1079,-6271,16],[-1066,-6300,12],[-1089,-6333,12],[-1018,-6332,16],
      [-997,-6287,11],[-941,-6324,24],[-841,-6320,18],[-993,-6409,12],
      [-1161,-6282,13],[-1191,-6240,18],[-1114,-6393,21]]
   for(const [x,z,nx,nz] of b.list){
     const pocket=outcrops.find(([u,v,d])=>(x-u)**2+(z-v)**2<=d*d)
     if(!pocket)continue
     if(!pond&&(window.Landmarks?.bowBridge?.landingClearance?.(x,z,.781)||
       window.Landmarks?.cherryHill?.landingClearance?.(x,z,.781)||
       window.Landmarks?.hernshead?.landingClearance?.(x,z,.781)))continue
     const r=rng(Math.imul(floor(x*4187),734319)^Math.imul(floor(z*1381),791971))
     const d=hypot(x-pocket[0],z-pocket[1])/pocket[2]
     const wetness=clamp(1.-.734*d+.366*sin(x*.631+z*1.37)+.376*cos(x*1.12-z*.577))
     const scale=.263+.427*wetness
     const n=floor((eco?4:8)*wetness+r()*1.38)
     for(let j=0;j<n;j++){
       const q=(r()-.52)*1.944,depth=.449+r()*(.214+1.031*wetness)
       const u=x-nx*depth-nz*q,v=z-nz*depth+nx*q
       if(measure(u,v)!==2||!clear(u,v,.351))continue
       // A low gap between the two sides lets the light off the water.
       const local=pond?hypot(u+651.293,v+5372.604):hypot(u+1080.6,v+6268.61)
       if(local<2.08)continue
       if(pond&&hypot(u+691.338,v+5395.546)<2.212)continue
       const h=scale*(.647+.506*r())*(.96-.179*depth)
       const slope=(r()-.5)*2.581
       m.pickerel(u,height(u,v)+wet,v,h,slope,.756+r()*.512,r)
       sum.pickerel++
       if(sum.pickerel%5===0)yield
     }
   }
   // The far shore beyond the Bow Bridge path has a continuous
   // understory. Do not close the crossed paths above the landing.
   if(b.x===-1120&&(b.z===-6400||b.z===-6560)){
     const high=b.z===-6560,r=rng(high?114828:2311081)
     for(let j=0;j<(high?466:659);j++){
       if(j%19===0)yield
       const x=high?-1107+102*r():-1114+148*r(),z=high?-6442+42*r():-6399.9+62*r()
       const h=.58+(r()+.13)*(high?2.09:1.51)+.74*max(0,sin(.275*x+.421*z))
       const w=h*(1.06+.669*r())
       if(!site(x,z,w*.495+.182,true))continue
       const y=height(x,z)-.167,t=r()*TAU,shade=.56+.311*r()
       for(let s=0;s<(eco?2:3);s++)m.fan(x,y,z,w,h,t+2.33*s,s===1?0:7,.241,shade)
       sum.shrubs++
     }
   }
   if(b.x===-1120&&b.z===-6400){
     // Follow the actual water ring at the Cherry Hill opening. The two
     // diagonals frame Bow Bridge, with a low strip at the camera ray and
     // a broader, greener patch in the little hollow to its right.
     for(const [x,z,nx,nz] of b.list){
       if(hypot(x+1080.6,z+6268.61)>20.6)continue
       yield
       const r=rng(Math.imul(floor(x*260),731203)^Math.imul(floor(z*260),258317))
       const side=.99*(x+1080.6)+.1415*(z+6268.61)
       const d=clamp((abs(side)-.517)/1.617)
       const hedge=.613+.273*cos(x*.687+z*.084)+.116*sin(.384*z)
       const H=.156+d*(.234+.514*hedge),a=Math.atan2(nz,nx)
       for(let j=0;j<(eco?3:6);j++){
         const t=(r()-.5)*1.969,off=-.136+.373*r()
         const u=x+nx*off-nz*t,v=z+nz*off+nx*t
         if(!measure(u,v)||!clear(u,v,.109))continue
         const h=H*(.567+.821*r()),scale=.563+h*.491
         m.sedges(u,height(u,v)-.047,v,h,a+r()*2.41,r,false)
         sum.ferns++
         if(j%2===0)m.fan(u,height(u,v)-.068,v,scale,h*.921,a-.818,3,-.152,.745+r()*.278,.91)
       }
       if(!eco&&abs(side)<12.18){
         const debris=rng(Math.imul(floor(x*381),303283)^Math.imul(floor(z*199),481921))
         const scatter=6+floor(13*hedge)
         for(let i=0;i<scatter;i++){
           const t=(debris()-.5)*1.844,wet=debris()<.48
           const off=wet?-.326-.297*debris():.112+.937*debris()
           const u=x+nx*off-nz*t,v=z+nz*off+nx*t
           if(!measure(u,v)||wet&&measure(u,v)!==2)continue
           m.fall(u,v,.022+.047*debris(),debris()*TAU,debris,wet)
         }
       }
       for(let j=0;j<(eco?1:4);j++){
         const t=(r()-.5)*1.754,off=.36+.797*r()
         const u=x+nx*off-nz*t,v=z+nz*off+nx*t
         if(!site(u,v,.171)||hypot(u+1080.6,v+6268.61)<1.553)continue
         const bloom=d>.68&&j===0&&sin(.642*x-.306*z)>.01
         const h=H*(.422+.342*r()+(bloom?.329:0)),y=height(u,v)-.039
         m.sedges(u,y,v,h,a,r,bloom)
         const type=j%2===0?4:7
         m.fan(u,y,v,.322+.436*h,h*.981,a+1.417,type,-.181,.794+r()*.291,1.063)
         sum.ferns++
       }
     }
     const r=rng(609477)
     // The photographed Cherry Hill approach is an opening between
     // masses of bramble. Vary leaf and stem height along both sides.
     for(let i=0;i<(eco?491:652);i++){
       if(!(i%21))yield
       const x=-1092+r()*34,z=-6289+r()*31
       const density=.46+.35*sin(.764*x+.243*z)+.32*cos(.485*z-.52*x)
       if(density<r()*.61||!site(x,z,.66))continue
       const y=height(x,z)-.078,a=r()*TAU
       const h=.32+.593*r()+.248*density,w=.794+.472*r()
       m.verge(x,y,z,w,h,a,r)
       const u=x+.632*cos(a),v=z+.632*sin(a)
       const flower=sin(.433*u-.563*v)+cos(.578*v+.627*u)>1.04
       if(site(u,v,.445))for(let j=0;j<3;j++)
         m.fan(u,height(u,v)-.034,v,.674,h*(j===2&&flower?1.016:.737),a+j*2.4,
           j===2?(flower?8:3):4,.096+.246*r(),.738+.27*r())
       sum.shrubs++
     }
   }
   yield
   const g=yield* m.finish()
   if(!g)return {sum,stems,mesh:null}
   const obj=new T.Mesh(g,material)
   obj.name='Lake • '+b.id;obj.matrixAutoUpdate=false;obj.castShadow=!eco;obj.receiveShadow=true
   group.add(obj)
   return {mesh:obj,stems,sum}
 }
 let material,build,active,delay=0,lastX=1e7,lastZ=1e7,checked=false
 function drop(id){
   const {mesh,sum}=ready.get(id)
   if(mesh){
     stats.triangles-=mesh.geometry.index.count/3
     mesh.removeFromParent();mesh.geometry.dispose()
   }
   for(let name in sum)stats[name]-=sum[name]
   ready.delete(id);stats.cells--
 }
 function release(){
   for(const id of ready.keys())drop(id)
   active=null;build=null;checked=false
   if(material){material.map.dispose();if(k.retire)k.retire(material);else material.dispose();material=null}
   bins.clear();land.clear()
 }
 const reach=eco?241:286
 function update(){
   const {x,z,y}=k.eye
   // The northernmost Turtle Pond cell is centred at -6960. Allow the
   // usual ring of cells to drain on the walk toward the Great Lawn.
   if(y>294||x< -1640||x> -127||z< -7390||z> -4820||
      z> -5800&&z< -5670){
     if(material||bins.size)release()
     return
   }
   const now=performance.now()
   if(!bins.size&&k.ponds?.bodies)survey()
   if(!bins.size)return
   const moved=abs(x-lastX)+abs(z-lastZ)>12
   if(moved||!checked){
     if(abs(z-lastZ)>570)land.clear()
     for(let [id] of ready){
       const b=bins.get(id)
       if(hypot(x-b.x-80,z-b.z-80)>reach+129)drop(id)
     }
     if(active&&hypot(x-active.b.x-80,z-active.b.z-80)>reach+129)active=null
     lastX=x;lastZ=z;checked=true
   }
   if(!active){
     let d=Infinity,closest=null
     if(!moved&&delay-->0)return
     for(let b of bins.values()){
       if(ready.has(b.id))continue
       const l=hypot(x-b.x-80,z-b.z-80)
       if(l>=d||l>reach+88)continue
       let loaded=false
       for(let c of k.world.live.values())if(c.x===b.x&&c.z===b.z&&c.data?.g&&!c.dead){loaded=true;break}
       if(!loaded)continue
       closest=b;d=l
     }
     if(!closest){delay=4;return}
     active={b:closest,steps:assemble(closest)}
   }
   // At most one completed GPU batch per frame. A jump always scans the
   // closest cell first, so the foreground doesn't wait on distant sites.
   const budget=eco?1.06:1.45
   if(!material)build||=paint()
   while(performance.now()-now<budget){
     if(!footprints){
       const q=(indexing??=limits()).next()
       if(q.done){footprints=q.value;indexing=null}
       continue
     }
     if(!material){
       const q=build.next();if(q.done){material=q.value;build=null}
       continue
     }
     const q=active.steps.next()
     if(!q.done)continue
     const result=q.value
     ready.set(active.b.id,result)
     stats.cells++;stats.triangles+=(result.mesh?.geometry.index.count||0)/3
     for(const n in result.sum)stats[n]+=result.sum[n]
     active=null;break
   }
 }
 function blocked(x,z){
   if(!ready.size)return false
   const id=key(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const cell=ready.get(id+i*1000+j)
     if(!cell)continue
     for(let [u,v,r] of cell.stems)if((x-u)**2+(z-v)**2<(r+.123)**2)return true
   }
   return false
 }
 return {update,dispose:release,stats,blocked}
}
