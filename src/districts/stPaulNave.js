// St. Paul's Chapel. Positive X points from the churchyard towards Broadway.
// See research/stPaulNave.md for the references and playable clearances.
;(()=>{
'use strict'
const {PI:pi,abs,sin,cos,sqrt,asin,hypot,max,min,atan2,floor,ceil,round}=Math
const tau=pi*2,H=pi/2,both=[-1,1],piers=[-12.443,-6.29,0,6.29,12.443]
const windows=[-14.422,-9.3665,-3.145,3.145,9.3665,14.422],sideAxis=6.185
const base=.364,seatCenter=-1.26
const seats=[],partition=Array.from({length:22},()=>[])
for(let s of both){
   for(let row=0;row<3;row++){
      const a=6.682+.911*row,b=3.116+.977*row
      const arc=Math.acos(1.824/b)
      let x0=Infinity,z0=Infinity
      for(let i=0;i<=280;i++){
         const q=arc*(2*i/280-1),x=seatCenter+a*sin(q),z=b*cos(q)
         if(hypot(x-x0,z-z0)<.657||abs(x+3.174)<.891)continue
         if(piers.some(v=>hypot(x-v,z-sideAxis)<1.11))continue
         const yaw=atan2(z*s,-(x-seatCenter))
         const seat=[x,z*s,yaw]
         seats.push(seat)
         for(let n=0;n<partition.length;n++)if(abs(n-10.5-x)<1.029)partition[n].push(seat)
         x0=x;z0=z
      }
   }
}
const railZ=z=>11.237+.058*z*z
function grade(x,z){
   const d=abs(z)
   if(x<11.179||d>5.91)return 0
   if(x<11.542||d>5.581)return .182
   return base
}
function block(x,z){
   const v=abs(z)
   if(v>10.445)return true
   for(let i=1;i<piers.length;i++)if(abs(x-piers[i])<.735&&abs(v-sideAxis)<.737)return true
   if(x< -11.978&&v>4.779){
      // The southern corner room opens onto the south gallery walk.
      if(z<4.95||x< -16.151||z>9.64||z<5.959)return true
      if(x< -15.351&&z>6.616&&z<8.94)return true
      if(x> -12.525&&abs(z-7.941)>.683)return true
   }
   if(x< -15.956&&v>1.431)return true
   if(abs(x+13.128)<.302&&abs(v-2.499)<.277)return true
   if(hypot(x+11.612,z+3.414)<.621)return true
   if(v>9.437&&x> -8.756&&x<7.059)return true
   if(abs(x-14.134)<1.135&&v<1.873||x>15.178&&v<3.51)return true
   if(x>10.713&&x<12.749&&v>1.172&&v<4.137&&abs(x-railZ(v))<.273)return true
   if(x>8.969&&x<11.36&&z< -3.391&&z> -5.788)return true
   if(x>9.147&&x<10.889&&z>3.056&&z<5.106)return true
   if(v<1.264||v>5.717||x< -10.68||x>8.936)return false
   for(const [u,w] of partition[floor(x+11)])if((u-x)**2+(w-z)**2<.469**2)return true
   return false
}
function prepareView(group,eye,o){
   const d=group.userData
   if(d.paulRoom==null)return
   d.paulEnd??=group.children.length
   const [u,v]=o.toLocal(eye.x,eye.z),h=eye.y-d.paulY
   const z=abs(v),a=abs(u)
   const interior=a<18.64&&z<11.834&&h<16.414
   const visible=interior||h<6.422+max(0,a-21)*.14&&(
      u< -15&&u> -74&&z<3.658+(-15-u)*.872||
      u>15&&u<69&&abs(z-4.806)<1.839+(u-15)*.836)
   if(visible===d.paulVisible)return
   d.paulVisible=visible
   for(let i=d.paulRoom;i<d.paulEnd;i++)group.children[i].visible=visible
}
function workshop(k,t,m){
   const {T,B,G,P,R,col,solid,line,ball}=t,full=t.fine
   function shape(p,i,mat,uv=null,normals=null){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(i)
      if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      else g.computeVertexNormals()
      k.add(g,mat)
      g.dispose()
   }
   function net(n,l,point,mat,normal=null){
      const normals=normal?[]:null
      const p=[],idx=[],uv=[]
      for(let j=0;j<=l;j++)for(let i=0;i<=n;i++){
         const [x,y,z,U,V]=point(i/n,j/l)
         p.push(x,y,z);uv.push(U??i/n,V??j/l)
         if(normal)normals.push(...normal(x,y,z))
         if(!i||!j)continue
         const a=p.length/3-1,b=a-n-1
         idx.push(b-1,b,a,b-1,a,a-1)
      }
      shape(p,idx,mat,uv,normals)
   }
   // Model turned objects with one continuous profile to avoid seams
   // where adjacent closed cylinders meet on their flat ends.
   function lathe(x,z,y,path,mat,n=12,scale=1){
      const p=[],idx=[]
      for(let j=0;j<path.length;j++){
         const [v,r]=path[j]
         for(let i=0;i<n;i++){
            const a=tau*i/n
            p.push(x+scale*r*sin(a),y+scale*v,z+scale*r*cos(a))
            if(j){
               const u=n*(j-1)+i,w=(j-1)*n+(i+1)%n
               idx.push(u,w,u+n,w,w+n,u+n)
            }
         }
      }
      shape(p,idx,mat)
   }
   const diamond=new T.OctahedronGeometry(1),q=new T.Matrix4(),scale=new T.Vector3()
   function drop(x,y,z,w,h,d,col,a=0){
      k.add(diamond,col,q.makeRotationZ(a).scale(scale.set(w,h,d)).setPosition(x,y,z))
   }
   function wheel(x,y,z,r,t,mat,n=15){
      const g=new T.TorusGeometry(r,t,4,n)
      k.add(g.translate(x,y,z),mat);g.dispose()
   }
   function trim(x,y,z,w,h,d,mat){
      for(let s of both){
         B(x+s*(w-d)*.5,y,z,d,h,d*1.09,mat)
         B(x,y+s*(h-d)*.5,z,w-2*d,d,d*1.09,mat)
      }
   }
   function arch(x,y,z,r,t,d,mat,n=full?24:14,rise=r){
      const p=[],idx=[]
      for(let i=0;i<=n;i++){
         const a=i*pi/n
         for(let [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]])p.push(x+cos(a)*(r+u*t*.5),y+sin(a)*(rise+u*t*.5),z+d*.5*v)
         if(!i)continue
         for(let j=0;j<4;j++){
            const a=i*4+j,b=i*4+(j+1)%4
            idx.push(a-4,a,b,b,b-4,a-4)
         }
      }
      shape(p,idx,mat)
   }
   function light(x,y,z,w,h,a=0){
      if(full)P(x,y,z,w,h,m.bloom,a)
   }
   function tile(x,y,z,w,h,mat,l,b,r,t,rx=0){
      const p=[],uv=[]
      for(let j of [-1,1])for(let i of [-1,1]){
         p.push(x+i*w*.5,y+j*h*.5*cos(rx),z+j*h*.5*sin(rx))
         uv.push(i<0?l:r,j<0?b:t)
      }
      shape(p,[0,1,3,0,3,2],mat,uv)
   }
   return {...t,k,m,full,shape,net,lathe,drop,wheel,trim,arch,light,tile}
}

// One shader serves plaster, wood, brass, glass and the patterned floor.
// Highlights and window reflections are driven by camera rays in room
// coordinates. No shadow cameras or second scene pass are needed.
function finishes(k,stage){
   if(k.shared.paulNave)return k.shared.paulNave
   const m={},T=k.T,local=k.frame().clone().invert()
   const solid=(color,glow=1,map=null)=>{
      const mat=new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
      mat.color.multiplyScalar(glow);mat.userData.noShadow=true
      return mat
   }
   function paint(color,gloss=0,kind=0,map=null){
      const mat=solid(color,1,map)
      mat.customProgramCacheKey=()=>'St Paul • chapel light 2'
      mat.onBeforeCompile=s=>{
         s.uniforms.chapelFrame={value:local}
         s.uniforms.chapelFinish={value:new T.Vector2(gloss,kind)}
         s.uniforms.chapelContact={value:m.contact}
         const head='uniform mat4 chapelFrame; varying vec3 pAve; varying vec3 nAve;\n'
         s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            pAve=(chapelFrame*vec4(position,1.)).xyz;
            nAve=mat3(chapelFrame)*normal;
         `)
         s.fragmentShader=head+`
            uniform vec2 chapelFinish;
            uniform sampler2D chapelContact;
            float paulRandom(vec2 p){
               vec3 q=fract(vec3(p.xyx)*vec3(.11371,.10727,.09733));
               q+=dot(q,q.yzx+31.47);
               return fract((q.x+q.y)*q.z);
            }
            float paulBay(float x){
               float u=abs(x);
               return min(min(abs(u-3.145),abs(u-9.3665)),abs(u-14.422));
            }
            float paulColumn(float x){return 6.24*abs(fract(x/6.24+.5)-.5);}
            float paulSide(vec2 uv){
               float high=smoothstep(-.1,.3,uv.y-1.)*(1.-smoothstep(3.51,4.01,uv.y));
               high+=smoothstep(6.,6.63,uv.y)*(1.-smoothstep(9.87,11.16,uv.y));
               return high*(1.-smoothstep(.837,1.581,paulBay(uv.x)));
            }
            float paulEast(vec2 p){
               float r=abs(p.x),lower=smoothstep(2.047,3.59,p.y);
               float t=(1.-smoothstep(1.28,2.01,r))*(1.-smoothstep(10.91,12.12,p.y));
               t+=smoothstep(2.19,2.59,r)*(1.-smoothstep(3.311,3.792,r))*(1.-smoothstep(8.54,9.87,p.y));
               return t*lower;
            }
            vec3 paulStone(vec2 p){
               vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/.388;
               vec2 pix=max(fwidth(q),vec2(.0001));
               vec2 v=fract(q),e=min(v,1.-v);
               float noise=paulRandom(floor(q));
               float grout=1.-smoothstep(.004,.014+pix.x*.55,e.x)*smoothstep(.004,.014+pix.y*.55,e.y);
               float vein=cos(p.x*16.3+p.y*6.07+sin(p.y*18.+sin(p.x*12.+noise)*2.41)+noise*4.51);
               vec3 ash=mix(vec3(.159,.146,.149),vec3(.265,.237,.212),noise);
               vec3 shell=mix(vec3(.479,.398,.29),vec3(.814,.723,.607),noise);
               vec3 tile=mix(ash,shell,mod(floor(q.x)+floor(q.y),2.));
               tile*=.977+.053*vein-.044*step(.696,vein);
               tile*=1.-.589*grout;
               return mix(tile,(ash+shell)*.441,smoothstep(.342,.89,length(pix)));
            }
            vec3 paulOak(vec2 p){
               float row=floor(p.y/.117),n=paulRandom(vec2(row,0.));
               vec2 v=vec2(p.x/2.81+4.2*n,p.y/.117);
               float seam=smoothstep(.005,.024,min(fract(v.y),1.-fract(v.y)));
               seam*=smoothstep(.0004,.003,min(fract(v.x),1.-fract(v.x)));
               float grade=paulRandom(floor(v));
               float grain=sin(v.y*13.+sin(v.x*6.26+grade)*1.771+sin(v.y*3.07));
               float bound=mix(.847+.124*seam+.09*grain,1.,smoothstep(.15,1.,fwidth(v).y));
               return mix(vec3(.055,.022,.011),vec3(.169,.083,.039),grade)*bound;
            }
         `+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec3 p=pAve,n=normalize(nAve);
            if(!gl_FrontFacing)n=-n;
            vec3 eye=(chapelFrame*vec4(cameraPosition,1.)).xyz;
            vec3 V=normalize(eye-p),D=reflect(-V,n);
            float shine=chapelFinish.x,kind=chapelFinish.y;
            float u=abs(p.x),z=abs(p.z),h=p.y;
            float bay=paulBay(p.x),post=paulColumn(p.x);
            float upper=smoothstep(5.22,9.25,h);
            float window=1.-smoothstep(.12,2.744,bay);
            float wall=smoothstep(5.88,10.848,z);
            float nave=1.-smoothstep(5.723,6.816,z);
            float cold=smoothstep(10.12,16.271,p.x);
            float warm=smoothstep(-14.18,-11.219,p.x)*(1.-smoothstep(11.033,13.464,p.x));
            float front=smoothstep(12.91,16.58,-p.x);
            float crest=exp(-.287*post*post-1.451*abs(z-6.185));
            float fall=smoothstep(11.023,15.34,h);
            float white=.517+.119*upper+.193*n.y+.112*abs(n.z);
            vec3 light=white*vec3(.967,.87,.726);
            light+=vec3(.356,.362,.387)*wall*window*(.654+.834*upper);
            light+=vec3(.217,.229,.268)*cold*(1.-smoothstep(3.742,5.322,z));
            light+=vec3(.201,.163,.118)*exp(-.248*(h-7.11)*(h-7.11))*nave*(1.-.83*front);
            light*=1.-.386*fall;
            light*=1.-.269*smoothstep(10.24,15.51,-p.x)*upper;
            light+=vec3(.539,.379,.221)*front*(1.-smoothstep(2.818,4.848,h));
            float sky=paulBay(p.x-.304*p.z+.256*h);
            float width=1.-smoothstep(.571,1.513,sky);
            float rays=.026+.399*width*(.681+.319*sin(4.933*sky));
            rays*=.593+.407*smoothstep(-6.,6.,p.z);
            light+=vec3(1.,.866,.706)*rays*(.625+.372*n.y)*(1.-smoothstep(7.81,11.766,h));
            float under=(1.-smoothstep(3.65,5.284,h))*wall*warm;
            light+=vec3(.805,.609,.346)*under*(.319+.681*exp(-.879*post*post));
            float deck=(1.-nave)*exp(-.684*abs(h-4.64));
            float occ=1.-.208*exp(-1.113*max(.0,h))-.301*deck;
            occ*=1.-.169*front-.089*smoothstep(10.2,10.742,z);
            occ*=1.-.309*crest-.233*exp(-1.064*abs(h-10.296))*wall;
            occ*=1.-.285*smoothstep(8.329,9.352,h)*(1.-smoothstep(9.561,10.784,h))*crest;
            occ*=1.-.196*smoothstep(11.42,15.69,-p.x)*(1.-smoothstep(3.,4.718,h));
            vec3 glint=vec3(0.);
            if(kind>.5&&kind<1.5){
               bool oak=p.x> -10.787&&p.x<8.803&&z>1.121&&z<5.836;
               bool remembrance=p.x< -12.155&&p.z>4.846;
               diffuseColor.rgb=oak||remembrance?paulOak(p.xz):paulStone(p.xz);
               if(oak||remembrance){
                  shine*=.973;
                  if(oak){
                     float rim=min(min(z-1.121,5.836-z),min(p.x+10.787,8.803-p.x));
                     diffuseColor.rgb*=.417+.613*smoothstep(.137,.158,rim);
                  }
               }
               vec2 st=vec2(p.x/34.+.5,p.z/22.+.5);
               occ*=texture2D(chapelContact,st).g;
               occ*=1.-.521*exp(-2.012*post*post-1.137*(z-6.185)*(z-6.185));
               occ*=1.-.327*smoothstep(8.944,10.34,z);
            }
            if(kind>1.5&&kind<2.5){
               float r=sin(118.*p.y+37.*p.z+3.731*sin(p.x*8.121+.133*p.y)+1.811*sin(p.z*18.2));
               diffuseColor.rgb*=1.+.129*r*(1.-smoothstep(.1,.314,fwidth(p.y)));
            }
            if(shine>.001){
               float ax=(sign(D.x)*16.18-p.x)/(abs(D.x)>.001?D.x:.001);
               float az=(sign(D.z)*10.52-p.z)/(abs(D.z)>.001?D.z:.001);
               vec2 east=p.zy+ax*D.zy,side=p.xy+az*D.xy;
               float pane=paulSide(side)*step(0.,az)*(1.-smoothstep(15.83,17.3,abs(side.x)));
               float fromEast=paulEast(east)*step(0.,D.x);
               float door=step(D.x,0.)*(1.-smoothstep(.897,1.912,abs(east.x)))*(1.-smoothstep(3.,4.62,east.y));
               glint+=vec3(.892,.904,1.063)*(.824*pane+1.055*fromEast+.536*door);
               vec2 glow=p.xz+D.xz*(7.41-h)/max(.043,D.y);
               float lamps=8.278*abs(fract(glow.x/8.278+.5)-.5);
               glint+=vec3(1.,.744,.421)*.73*exp(-.298*lamps*lamps-.379*glow.y*glow.y);
               glint+=vec3(.161,.119,.096)*pow(max(.0,1.-abs(dot(n,V))),2.);
               if(kind>2.5){
                  float wave=.5+.5*cos(5.14*atan(D.x,D.z)+.283);
                  float bright=pow(wave,9.)+.611*pow(1.-wave,5.);
                  vec3 c=kind<3.5?vec3(.893,.892,.867):vec3(1.,.671,.273);
                  glint=glint*.371+c*(.031+1.137*bright)*(.789+.186*sin(2.671*p.y));
               }
            }
            diffuseColor.rgb=(diffuseColor.rgb*light+glint*shine)*occ;
         `)
      }
      return mat
   }
   stage(function contacts(){
      m.contact=k.tex(640,448,(c,w,h)=>{
         c.fillStyle='#fff';c.fillRect(0,0,w,h)
         function soft(x,z,a,b,opacity){
            c.save();c.translate((x/34+.5)*w,(z/22+.5)*h);c.scale(a*w/34,b*h/22)
            const g=c.createRadialGradient(0,0,.026,0,0,1)
            g.addColorStop(0,'rgba(0,0,0,'+opacity+')');g.addColorStop(1,'#00000000')
            c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
         }
         for(let [x,z] of seats)soft(x,z,.753,.769,.592)
         for(let x of piers)for(let s of both)soft(x,s*sideAxis,1.81,1.76,.652)
         soft(10.18,-4.47,2.218,2.17,.515)
         soft(10,4.164,1.579,1.692,.489)
         soft(-11.612,-3.414,1.022,1.058,.681)
         soft(-14.302,9.861,2.433,1.373,.441)
      })
      m.bloom=solid(0xffc480,1,k.tex(96,96,c=>{
         const g=c.createRadialGradient(48,48,0,48,48,48)
         g.addColorStop(0,'#fff8efcc');g.addColorStop(.176,'#ffc75c69');g.addColorStop(.466,'#ffd69128');g.addColorStop(1,'#ffe2a300')
         c.fillStyle=g;c.fillRect(0,0,96,96)
      }))
      m.bloom.transparent=true;m.bloom.opacity=.556;m.bloom.depthWrite=false;m.bloom.blending=T.AdditiveBlending
   })
   m.plaster=paint(0xfff6e9)
   m.light=paint(0xfffcf9,.019)
   m.trim=paint(0xe4dacc,.022)
   m.shade=paint(0xb1a497)
   m.marble=paint(0xd8cdbd,.149)
   m.sand=paint(0xcbb9a1,.041)
   m.floor=paint(0xffffff,.204,1)
   m.step=paint(0x787575,.192)
   m.seam=paint(0x454244,.127)
   m.oak=paint(0x623b26,.072,2)
   m.mahogany=paint(0x47271b,.059,2)
   m.black=paint(0x241915,.081,2)
   m.walnut=paint(0x281815,.047,2)
   m.cane=paint(0xc6995e,.092)
   m.honey=paint(0x9d633b,.167,2)
   m.white=paint(0xfffbf4,.176)
   m.gilding=paint(0xd09e45,.333,4)
   m.brass=paint(0x9d722e,.209,4)
   m.candle=solid(0xffdea5,4.631)
   m.wick=solid(0xfff5e6,7.231)
   m.lit=solid(0xffeec7,1.348)
   m.crystal=solid(0xfff9f0,1.731)
   m.amber=solid(0xffdead,1.466)
   m.steel=paint(0x6e6458,.231,3)
   m.silver=paint(0xd8cfc4,.391,3)
   m.pewter=paint(0x776e59,.182,3)
   m.iron=paint(0x2b2424,.081)
   m.claret=paint(0x752223,.027)
   m.red=paint(0xa22225)
   m.rust=paint(0xa24c31)
   m.blue=paint(0x244561)
   m.green=paint(0x364426)
   m.leaf=paint(0x546530)
   m.yellow=paint(0xc5963f)
   m.violet=paint(0xb27288)
   m.tan=paint(0xc28d57)
   m.rose=paint(0xe7b492)
   m.blackGlass=paint(0x24212a,.237)
   m.smoke=solid(0x527699,.833)
   m.day=solid(0xf6fcff,1.932)
   m.paper=solid(0xf6ecdc,.851)
   stage(function paintedGlass(){
      const r=k.rng(1766)
      const glass=k.tex(320,512,(c,w,h)=>{
         const g=c.createLinearGradient(0,0,0,h)
         g.addColorStop(0,'#cce2fc');g.addColorStop(.61,'#dfe9f5');g.addColorStop(1,'#e6d8cc')
         c.fillStyle=g;c.fillRect(0,0,w,h)
         for(let j=0;j<14;j++)for(let i=0;i<6;i++){
            const x=i*w/6,y=j*h/14
            c.fillStyle=['#82a0b942','#8d8a9721','#ffdbbd44','#eff4f768'][floor(r()*4)];c.fillRect(x,y,w/6-2,h/14-1)
            c.strokeStyle='#4b524861';c.lineWidth=.77;c.strokeRect(x,y,w/6,h/14)
         }
         for(let i=0;i<1087;i++){
            c.fillStyle=i%2?'#ffffff87':'#41568022'
            c.fillRect(r()*w,r()*h,r()*4.568,1.17)
         }
      })
      m.glass=solid(0xffffff,1.741,glass)
   })
   stage(function portraits(){m.labels=labels(k,solid)},function captions(){m.rail=history(k,solid)})
   stage(function cornerCase(){
      m.offerings=offerings(k,solid)
      m.caseGlass=paint(0x494b52,.51)
      m.caseGlass.transparent=true;m.caseGlass.depthWrite=false;m.caseGlass.opacity=.103
   })
   stage(function publish(){k.shared.paulNave=m})
   return m
}

// Small inlaid shapes suggest the stitched outlines and varied colours of
// the patches without reproducing any organisation's badge or text.
function offerings(k,solid){
   return solid(0xffffff,.941,k.tex(576,576,c=>{
      const rnd=k.rng(225144),tones=['#8790a0','#b7aea0','#79242a','#b94223','#192538','#33415a','#e2dbc0','#b07946','#294464','#9f9156','#2d493d','#454047']
      const tone=()=>tones[floor(rnd()*tones.length)]
      function patch(x,y,r){
         c.save();c.translate(x,y);c.rotate(.68*rnd()-.34)
         const n=floor(rnd()*4),side=r*(.762+rnd()*.25)
         c.beginPath()
         if(!n)c.arc(0,0,r,0,tau)
         if(n===1)c.rect(-side,-r,2*side,r*2)
         if(n>=2){
            c.moveTo(-side,-r*.791);c.lineTo(0,-r);c.lineTo(side,-r*.791);c.lineTo(side*.911,.414*r)
            c.quadraticCurveTo(side*.721,r*.894,0,r*1.053)
            c.quadraticCurveTo(-side*.721,r*.894,-side*.911,.414*r);c.closePath()
         }
         c.lineWidth=r*.22;c.strokeStyle='#251f1d';c.stroke()
         c.fillStyle=tone();c.fill();c.lineWidth=r*.116;c.strokeStyle=rnd()<.45?'#e4cf94':'#cdc7b7';c.stroke()
         c.fillStyle=tone()
         c.beginPath();c.arc(0,.093*r,.494*r,0,tau);c.fill()
         c.lineWidth=.078*r;c.strokeStyle='#f4dcac';c.stroke()
         c.fillStyle=tone();c.fillRect(-.113*r,-.258*r,.226*r,.752*r)
         c.fillStyle='#d5cdba'
         for(let i=-2;i<3;i++)c.fillRect(i*.254*r,-.66*r+.036*r*i*i,.11*r,.16*r)
         c.restore()
      }
      for(let n=0;n<4;n++){
         c.save()
         c.translate(288*(n%2),288*floor(n/2))
         const g=c.createLinearGradient(0,0,0,288)
         g.addColorStop(0,'#f3ecdb');g.addColorStop(.5,'#dad3c5');g.addColorStop(1,'#a7a39c')
         c.fillStyle=g;c.fillRect(0,0,288,288)
         if(n===0){
            for(let i=0;i<273;i++){
               const x=24+rnd()*240,y=29+rnd()*222
               if(y>166&&abs(x-144)>(250-y)*.797+38||y<43&&abs(x-144)<21)continue
               patch(x,y,6.671+rnd()*10.11)
            }
         }else if(n===1){
            for(let j=0;j<9;j++)for(let i=0;i<8;i++){
               const x=27+i*33.3+rnd()*6,y=27+j*28.91
               if(i%3===2){
                  c.save();c.translate(x,y);c.rotate(rnd()*.27-.146)
                  c.fillStyle='#f1ede6';c.fillRect(-15,-13,28,27)
                  c.fillStyle=tone();c.fillRect(-12,-9,22,15)
                  c.fillStyle='#aaa5a0';c.fillRect(-11,9,19,2);c.restore()
               }else patch(x,y,7.17+rnd()*6.73)
            }
         }else if(n===2){
            for(let i=0;i<114;i++)patch(26+241*rnd(),18+rnd()*250,7+10*rnd())
         }else{
            for(let i=0;i<19;i++){
               c.save();c.translate(17+i*14,12+6*rnd());c.rotate(.157*rnd()-.078)
               for(let j=0;j<19;j++){
                  c.fillStyle=tone()
                  c.beginPath();c.moveTo(-7,j*13.7);c.lineTo(7,j*13.7+6);c.lineTo(12,j*13.7-4);c.lineTo(1,j*13.7+16)
                  c.lineTo(-5,j*13.7+9);c.fill()
               }
               c.restore()
            }
         }
         c.restore()
      }
   }))
}

function labels(k,solid){
   return solid(0xffffff,.88,k.tex(768,768,c=>{
      function label(j,paint){
         c.save()
         c.translate(j%3*256,floor(j/3)*256)
         c.beginPath();c.rect(0,0,256,256);c.clip()
         paint();c.restore()
      }
      const text=(p,size,y,font='Georgia',col='#332924',w=230)=>{
         c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.font=size+'px '+font
         c.fillText(p,128,y,w)
      }
      const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
      label(0,()=>{
         box(0,0,256,256,'#e8d8b8')
         text('St. Paul’s',33,61);text('Chapel',27,92)
         box(46,118,164,1.5,'#9c7333')
         text('TRINITY CHURCH',15,147,'Arial')
         text('NEW YORK',14,173,'Arial')
         text('1766',27,211)
      })
      // Freely drawn emblems in the positions of the historic paintings.
      for(let j of [1,2])label(j,()=>{
         const r=k.rng(1787+j)
         const wash=c.createRadialGradient(117,137,16,136,110,164)
         wash.addColorStop(0,j===1?'#e1d19e':'#919273');wash.addColorStop(1,'#251f19')
         box(0,0,256,256,wash)
         if(j===1){
            circle(128,51,37,'#c38d4a');circle(128,51,31,'#21293a')
            for(let i=0;i<13;i++)circle(128+sin(i*tau/13)*24,51+cos(i*tau/13)*24,2,'#e3dbad')
            for(let s of both){
               for(let i=0;i<12;i++){
                  c.save();c.translate(128+s*(24+5*i),139-3*i)
                  c.rotate(-.421*s-i*.018);box(-5,-72,11,63,'#513b2c');box(0,-69,1,57,'#846442');c.restore()
               }
               box(128+s*26,121,4,54,'#382a22')
            }
            circle(128,109,28,'#735535');circle(118,94,16,'#e0d5b6')
            box(99,90,16,4,'#dda33f')
            box(98,122,60,48,'#f7edd3')
            for(let i=0;i<7;i++)box(98+i*9,137,5,32,'#963829')
            box(96,118,64,19,'#273658')
         }else{
            circle(128,61,21,'#c89e5b');circle(128,76,11,'#292720')
            box(82,98,92,85,'#466070')
            circle(127,122,20,'#bd8a3f');box(83,136,90,37,'#5a6040')
            for(let t of both){
               const x=127+t*68
               circle(x,89,14,'#b79262')
               for(let i=0;i<12;i++)box(x-9-i,102+i*6,18+2*i,7,t<0?'#ae5945':'#938565')
               box(x+t*19,66,3,124,'#271c19')
            }
         }
         box(36,196,184,23,'#bea871');text(j===1?'E PLURIBUS UNUM':'EXCELSIOR',13,208,'Georgia','#271b14')
         for(let i=0;i<1630;i++)box(r()*256,r()*256,2+r()*3,r()*3.5,i%2?'#f5e3a71b':'#12071231')
      })
      label(3,()=>{
         box(0,0,256,256,'#f3ebdb')
         text('Hall of',24,53);text('Remembrance',27,88)
         box(52,121,152,1.7,'#ad8859')
         text('September 11',19,151);text('2001',26,192)
      })
      label(4,()=>{
         box(0,0,256,256,'#f7f1e8')
         text('A place to rest',23,41)
         for(const [i,p] of ['After September 11, the','chapel opened its doors','to workers from the','World Trade Center site.','','Volunteers brought food,','clothing and care.'].entries())text(p,15,85+19*i,'Arial')
      })
      label(5,()=>{
         box(0,0,256,256,'#e8dcc3');text('ST. PAUL’S',23,58)
         box(43,86,170,2,'#92714e')
         text('In remembrance',19,112);text('and thanksgiving',19,139)
         text('New York',17,191,'Georgia','#776152')
      })
      label(6,()=>{
         box(0,0,256,256,'#d09538')
         c.direction='rtl'
         text('יהוה',74,126,'Times New Roman','#6f351e',202)
      })
      label(7,()=>{
         box(0,0,256,256,'#472418')
         text('NOACK',49,85,'Georgia','#ffeac0')
         text('OPUS   161',32,163,'Georgia','#ecd19a')
      })
      label(8,()=>{
         box(0,0,256,256,'#291d19')
         for(let side of [0,1]){
            c.save();c.translate(side*128,0);c.scale(.5,1)
            for(let j=0;j<5;j++){
               text((side?['VI','VII','VIII','IX','X']:['I','II','III','IV','V'])[j],16,13+47*j,'Georgia','#dbc18e')
               for(let i=0;i<3;i++)for(let q=0;q<6;q++){
                  const w=17+13*sin(i*4.22+q*2.61+j*.634)
                  box(23+36*q,23+47*j+i*5.74,w,1.281,'#b78c51')
               }
            }
            c.restore()
         }
      })
   }))
}
function sign(f,i,x,y,z,w,h,rx=0){
   const col=i%3,row=floor(i/3)
   f.tile(x,y,z,w,h,f.m.labels,(col+.008)/3,1-(row+.992)/3,(col+.992)/3,1-(row+.008)/3,rx)
}
const stories=[
   ['1764','A chapel of ease','Trinity Parish begins a second','church farther up Broadway.'],
   ['1766','The doors open','Worshippers enter from the west,','across the churchyard.'],
   ['1769','Broadway','The new east porch frames the','large Palladian window.'],
   ['1776','The Great Fire','St. Paul’s survives the fire that','destroys the first Trinity Church.'],
   ['1789','From Federal Hall','After his inauguration, George','Washington comes here to pray.'],
   ['1790','Trinity returns','The rebuilt parish church opens','again on Wall Street.'],
   ['1794–96','The steeple','A spire rises above the western','end of the chapel.'],
   ['1802','Light in glass','The parish orders fourteen','Waterford chandeliers.'],
   ['1804','The gallery','A mahogany organ case faces','the entire length of the nave.'],
   ['1950','Restoration','Conservators return to the','chapel’s colonial design.'],
   ['2001','September 11','Recovery workers find shelter','inside the chapel.'],
   ['2001–02','Volunteer care','Neighbors bring food and clothing','and offer a place to rest.'],
   ['2016','250 years','The parish celebrates 250 years','of worship and service.'],
   ['2016','An open floor','Movable chairs allow the nave','to host many kinds of gatherings.'],
   ['2017–18','A new instrument','The Noack organ takes its place','inside the historic case.'],
   ['TODAY','A living chapel','Music, prayer and public programs','continue on Broadway.']
]
function history(k,solid){
   return solid(0xffffff,1.021,k.tex(1080,960,c=>{
      for(const [i,[year,name,l1,l2]] of stories.entries()){
         c.save();c.translate(i%3*360,floor(i/3)*160)
         const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
         const text=(p,size,x,y,color='#251716')=>{c.font=size+'px Georgia';c.fillStyle=color;c.fillText(p,x,y,201)}
         rect(0,0,360,160,i%2?'#eee9dc':'#f4f1e6')
         const oxide=i<5?'#8e4b38':i<10?'#936c33':i<12?'#3f464a':'#235466'
         rect(0,0,360,6,oxide);rect(0,154,360,2,'#afa38f')
         text(year,22,16,39,oxide);text(name,20,16,68)
         text(l1,13,16,103);text(l2,13,16,121)
         rect(226,19,118,121,'#d8c9ae')
         rect(231,24,108,112,oxide)
         if(i===6||i===0||i===1||i===2||i===5||i===9||i===12||i===15){
            for(let j=0;j<4;j++)rect(247+j*23,79,6,46,'#f0e2c3')
            rect(242,72,88,6,'#e7d6b5');rect(237,124,97,5,'#e4d4bf')
            rect(279,39,15,29,'#dfc59c')
            for(let j=0;j<30;j++)rect(285-j*1.44,43+j,3+j*2.88,1.594,'#d3bd96')
            for(let j=0;j<21;j++)rect(286-j*.301,26+j,1+j*.627,1.371,'#f2e9cf')
         }else if(i===7||i===8||i===14){
            for(let j=-5;j<=5;j++){
               const h=73+12*cos(j*2.72)
               rect(282+j*8,118-h,6,h,'#ccb287')
               rect(283+j*8,117-h,2,h,'#f7e5b7')
               rect(282+j*8,105,6,4,'#7a5a37')
            }
         }else{
            for(let j=-4;j<=4;j++){
               const h=18+59*(.5+.5*sin(j*1.79+i*.497))
               rect(281+j*11,118-h,8,h,'#d0c1a6')
               for(let n=0;n<h-12;n+=9)rect(284+j*11,121-h+n,2,4,'#6b624d')
            }
            if(i===10||i===11)for(let j of both)rect(281+j*6,34,10,84,'#eee2c9')
            rect(238,119,97,2,'#e0d6bf')
         }
         c.restore()
      }
   }))
}

// The larger barrel and each transverse vault share the same intersection
// curve. The central plaster never covers the upper lights in the gallery.
function vault(f,a,b){
   const {m,net,full,B}=f,y=9.831,r=sideAxis,h=5.514,u=(a+b)*.5,w=(b-a)*.5
   for(const s of both){
      const n=full?21:12
      function arch(t){return [u-w*cos(pi*t),min(3.075,w)*sin(pi*t)]}
      // Beyond the top of the transverse arch, use a common angular
      // grid. The long barrel stays smooth above the plaster returns.
      net(n,full?20:12,(t,q)=>{
         const [x,H]=arch(t),a=asin(H/h)
         const p=q<.5?a+(.615-a)*q*2:.615+(.5*pi-.615)*(q*2-1)
         return [x,y+h*sin(p),s*r*cos(p)]
      },m.plaster,(X,Y,Z)=>[0,s*(Y-y)/(h*h),s*Z/(r*r)])
      const radius=min(3.075,w)

      net(n,3,(t,q)=>{
         const [x,H]=arch(t),edge=r*sqrt(1-(H/h)**2)
         return [x,y+H,s*(edge+q*(10.795-edge))]
      },m.light,(X,Y,Z)=>[-s*(X-u)/(w*w),-s*(Y-y)/(radius*radius),0])

      for(let x of [a]){
         B(x,9.656,s*10.553,.82,.421,.604,m.trim)
         B(x,9.851,s*10.491,1.041,.142,.733,m.light)
         if(full)for(let i=-3;i<=3;i++)B(x+.113*i,9.486,s*10.259,.078,.234,.131,m.light)
      }
   }
}
function pillar(f,s,i){
   const {B,G,lathe,full,drop,wheel,R,m,shape}=f
   G(piers[i],0,sideAxis*s,0,()=>{
      for(const [y,h,w,mat] of [
         [.065,.121,1.305,m.trim],[.164,.118,1.221,m.light],[.713,1.03,1.049,m.plaster],
         [1.24,.05,1.115,m.trim],[1.284,.084,1.168,m.light],[1.351,.071,1.232,m.plaster],
         [9.169,.173,1.195,m.light],[9.294,.086,1.394,m.light],[9.453,.231,1.283,m.plaster],
         [9.625,.166,1.454,m.light],[9.764,.129,1.591,m.trim],[9.863,.071,1.762,m.light]
      ])if(i||y>4)B(0,y,0,w,h,w,mat)
      if(i)lathe(0,0,0,[[1.372,.543],[1.419,.563],[1.456,.532],[1.469,.493],[1.512,.485],[1.534,.512],[1.566,.467],[1.612,.442],[1.657,.419]],m.light,full?30:16)
      const p=[],idx=[],n=full?24:15,split=full?4:3
      for(let j=0;j<4;j++)for(let i=0;i<n*split;i++){
         const t=tau*i/n/split,r=[.42,.42,.342,.341][j]*(.979+.025*cos(tau*i/split))
         p.push(r*sin(t),[i?1.633:4.669,i?2.016:5.042,8.097,8.188][j],r*cos(t))
         if(j){
            const a=(j-1)*n*split+i,b=(j-1)*n*split+(i+1)%(n*split)
            idx.push(a,b,a+n*split,b,b+n*split,a+n*split)
         }
      }
      shape(p,idx,m.light)
      lathe(0,0,0,[[8.169,.341],[8.188,.391],[8.246,.393],[8.266,.363],[8.368,.397],[8.599,.457],[8.821,.466],[9.051,.559],[9.146,.581]],m.plaster,full?24:12)
      for(let j=0;j<(full?16:8);j++)G(0,0,0,tau*j/(full?16:8),()=>{
         drop(0,8.551,.453,.138,.251,.103,m.trim)
         drop(0,8.787,.52,.133,.159,.108,m.light)
         if(full){
            R(0,8.379,.414,0,8.779,.584,.029,m.light,5)
            drop(.062,8.849,.497,.071,.183,.091,m.light,.326)
         }
      })
      for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
         for(let t of both){
            wheel(t*.435,8.988,.579,.095,.032,m.light,9)
            R(t*.201,8.75,.463,t*.414,8.989,.535,.058,m.light,6)
         }
         if(full)for(let i=-5;i<=5;i++)B(i*.122,9.318,.663,.078,.159,.067,m.trim)
      })
   })
}
function sideWall(f,s){
   const {G,B,P,R,arch,trim,m,full}=f
   G(0,0,s*10.874,s>0?pi:0,()=>{
      B(0,6.631,.034,33.424,13.38,.128,m.plaster)
      B(0,.197,.156,33.393,.391,.133,m.trim)
      B(0,.427,.192,33.418,.077,.172,m.light)
      B(0,.091,.239,33.35,.184,.187,m.light)
      for(let x of windows){
         // Deep jambs support the gallery. Separate lower openings light
         // the exhibition rail, and curved fanlights sit over each bay.
         const corner=s===1&&x>12
         if(!corner){
            B(x,2.671,.108,2.359,3.328,.076,m.shade)
            P(x,2.631,.161,2.019,3.142,m.glass)
            trim(x,2.643,.204,2.155,3.181,.09,m.light)
            for(let i=-2;i<=2;i++)B(x+i*.334,2.641,.197,.026,3.103,.042,m.trim)
            for(let i=1;i<9;i++)B(x,1.09+i*.344,.201,2.02,.026,.048,m.light)
            B(x,1.08,.216,2.409,.173,.307,m.light)
         }
         B(x,7.568,.114,2.616,4.047,.078,m.shade)
         P(x,7.501,.166,2.469,4.19,m.glass)
         const y=9.56,r=1.244
         f.net(full?22:12,1,(u,q)=>[x-r*cos(u*pi),y+.026+r*q*sin(u*pi),.173],m.day)
         arch(x,y,.202,r,.105,.153,m.trim)
         arch(x,y,.217,r+.114,.067,.169,m.light)
         for(let j=-3;j<=3;j++)B(x+j*.301,7.452,.206,.035,4.238,.043,m.shade)
         for(let j=0;j<11;j++)B(x,5.588+j*.398,.218,2.411,.031,.057,m.trim)
         for(let j=1;j<8;j++){
            const t=j*pi/8
            R(x,y,.213,x+r*cos(t),y+r*sin(t),.213,.019,m.shade,5)
         }
         arch(x,y,.222,r*.483,.046,.046,m.shade,14)
         for(let a of both)B(x+a*1.276,7.502,.224,.11,4.19,.162,m.light)
      }
      for(let x of [-10.823,-5.52,0,5.52,10.823]){
         if(abs(x)<.1){
            B(x,2.832,.204,2.535,2.148,.17,m.black)
            trim(x,2.832,.321,2.398,2.045,.093,m.gilding)
            sign(f,s>0?1:2,x,2.831,.316,2.267,1.878)
            B(x,1.531,.244,.641,.222,.088,m.brass)
         }else{
            const h=abs(x)>9?1.216:1.604
            B(x,2.643,.143,1.278,h+.126,.149,m.iron)
            B(x,2.634,.239,1.131,h,.073,m.light)
            for(let a of both)B(x+a*.638,2.619,.21,.067,h+.31,.172,m.blackGlass)
            arch(x,2.702+h*.481,.192,.537,.098,.154,m.iron,14,.347)
            sign(f,5,x,2.651,.285,1.031,h-.141)
            B(x,2.39-h*.5,.263,.436,.154,.061,m.gilding)
         }
      }
   })
}
function gallery(f,s){
   const {B,G,m,full}=f
   B(-2.05,4.838,s*8.573,29.224,.3,4.817,m.light)
   B(-2.056,5.056,s*8.556,29.231,.172,4.739,m.black)
   B(-.053,4.68,s*6.166,24.992,.194,.327,m.mahogany)
   B(12.508,4.811,s*8.48,.273,.453,4.614,m.trim)
   G(12.436,0,s*8.616,H,()=>galleryPanel(f,4.437,3))
   for(let n=0;n<4;n++){
      const z=s*(7.286+n*.966)
      B(-.411,5.298+.236*n,z,23.862,.351,.963,m.walnut)
      B(-.411,5.592+.236*n,z+s*.374,23.777,.405,.126,m.walnut)
      if(full)B(-.411,5.799+.236*n,z+s*.367,23.819,.084,.147,m.oak)
   }
   for(let i=0;i<piers.length-1;i++){
      const a=piers[i],b=piers[i+1],l=b-a-.309
      G((a+b)*.5,0,s*6.317,s>0?pi:0,()=>galleryPanel(f,l,4))
   }
   for(let j=0;j<5;j++){
      const x=-10.827+j*5.411
      B(x,4.648,s*8.495,.147,.107,2.758,m.trim)
      B(x,4.578,s*8.495,.043,.049,2.64,m.shade)
   }
}
function galleryPanel(f,l,n){
   const {m,B,trim,full}=f
   B(0,5.213,0,l,1.292,.257,m.walnut)
   B(0,4.568,.038,l,.1,.37,m.black)
   B(0,4.486,.061,l,.086,.417,m.oak)
   B(0,4.714,.099,l,.13,.314,m.mahogany)
   for(let v of [4.821,5.733,5.892])B(0,v,.072,l,.073,.27,m.oak)
   B(0,5.989,.031,l+.01,.111,.427,m.black)
   for(let i=0;i<n;i++){
      const x=l*((i+.5)/n-.5)
      B(x,5.264,.142,l/n-.124,.786,.067,m.black)
      B(x,5.264,.179,l/n-.236,.618,.038,m.mahogany)
      trim(x,5.264,.214,l/n-.174,.711,.048,m.walnut)
   }
   if(full)for(let j=0,n=ceil(l/.119);j<n;j++)B(l*((j+.5)/n-.5),4.633,.237,.061,.093,.098,m.oak)
}
function exhibition(f,s){
   const {m,B,G,tile}=f
   G(-.864,0,s*10.61,s>0?pi:0,()=>{
      const length=15.24,each=length/8
      B(0,.412,.48,length,.766,.927,m.plaster)
      B(0,.093,.426,length-.131,.128,.898,m.shade)
      B(0,.798,.941,length,.128,.114,m.light)
      B(0,1.154,.086,length,.123,.121,m.light)
      const a=-1.164
      B(0,.958,.531,length,.998,.113,m.lit,0,a)
      for(let i=0;i<8;i++){
         const x=-length*.5+each*(i+.5)
         const ix=(s>0?8:0)+i,col=ix%3,row=floor(ix/3)
         tile(x,1.022,.557,each-.019,.917,m.rail,(col+.004)/3,1-(row+.994)/6,(col+.996)/3,1-(row+.006)/6,a)
      }
   })
}
function chair(f,p){
   const {G,B,R,m,full}=f,[x,z,yaw]=p
   G(x,0,z,yaw,()=>{
      B(.019,.457,0,.427,.06,.479,m.cane)
      B(.213,.419,0,.054,.081,.557,m.mahogany)
      B(-.197,.426,0,.068,.095,.56,m.oak)
      for(let s of both){
         const z=s*.252
         B(.024,.423,z,.431,.078,.051,m.mahogany)
         B(.213,.211,z,.051,.438,.048,m.oak,0,0,.087)
         B(-.209,.214,z,.055,.436,.054,m.mahogany,0,0,-.063)
         B(-.213,.689,z,.055,.553,.053,m.oak,0,0,.129)
         B(-.189,.834,z*.58,.062,.062,.282,m.walnut,0,.049*s)
      }
      for(let i=0;i<3;i++)B(-.217-.019*i,.674+i*.119,0,.048,.061,.504,m.mahogany,0,0,.129)
      B(-.259,.962,0,.081,.047,.57,m.oak,0,0,.123)
      if(full){
         for(let s of both){
            R(-.213,.198,.249*s,.209,.229,.249*s,.016,m.oak,6)
            R(-.191,.442,.213*s,.196,.442,.213*s,.014,m.honey,5)
         }
         for(let n=-2;n<=2;n++)B(.003,.49,.08*n,.379,.006,.011,m.tan)
         B(.014,.204,0,.057,.053,.495,m.walnut)
      }
   })
}

function east(f){
   const {G,B,R,m,P,arch,trim,full,net,solid,wheel,drop}=f
   B(16.664,6.468,0,.251,12.943,7.268,m.light)
   B(16.688,9.884,0,.237,11.452,12.619,m.plaster)
   G(16.466,0,0,-H,()=>{
      // Tripartite Palladian opening with a central round head, pillared
      // reveals and projecting cornice, all seen through the chancel arch.
      for(let j of [-1,0,1]){
         const w=j?1.486:3.248,x=j*2.808,t=j?9.276:9.651
         const y=2.889,h=t-y,n=j?4:8
         B(x,y+h*.5,.016,w+.255,h+.167,.126,m.shade)
         P(x,y+h*.5,.102,w,h,m.glass)
         trim(x,y+h*.5,.151,w+.051,h+.091,.079,m.trim)
         for(let i=1;i<n;i++)B(x+(i/n-.5)*w,y+h*.5,.159,.033,h,.043,m.shade)
         for(let i=0;i<=14;i++)B(x,y+i*h/14,.166,w,.033,.041,m.trim)
         for(let i of both){
            B(x+i*(w*.5-.053),y+h*.5,.169,.064,h,.049,m.smoke)
            B(x+i*(w*.5-.13),y+h*.5,.179,.032,h,.053,m.lit)
         }
         B(x,y-.026,.142,w+.239,.152,.363,m.light)
      }
      net(26,1,(u,q)=>[-1.619*cos(u*pi),9.642+1.619*q*sin(u*pi),.14],m.day)
      for(let i=0;i<15;i++){
         const a=i*pi/14
         R(0,9.64,.172,1.619*cos(a),9.64+1.619*sin(a),.172,.019,m.trim,6)
      }
      arch(0,9.64,.192,1.21,.04,.055,m.shade)
      arch(0,9.64,.201,1.662,.117,.119,m.smoke)
      arch(0,9.64,.268,1.788,.17,.219,m.light)
      for(let s of both)for(let x of [1.833,3.776]){
         B(x*s,5.271,.182,.311,8.576,.502,m.light)
         B(x*s,1.683,.273,.504,2.529,.576,m.light)
         for(let y of [1.013,2.925,8.858,9.284,9.497])B(x*s,y,.269,.541,.123,.64,m.trim)
         if(full)for(let j=-2;j<=2;j++)B(x*s+.061*j,5.889,.441,.031,5.767,.071,m.light)
      }
      for(let s of both){
         B(2.971*s,9.433,.284,2.37,.181,.357,m.light)
         B(2.961*s,9.556,.302,2.44,.078,.453,m.trim)
         B(4.107*s,4.274,.095,1.095,.24,.517,m.plaster)
         B(s*4.294,6.912,.095,.913,4.953,.274,m.plaster)
         B(s*5.638,7.611,.101,.741,6.911,.537,m.light)
         B(s*5.643,10.684,.104,1.128,.391,.655,m.trim)
         B(s*5.643,10.977,.1,1.181,.185,.716,m.light)
      }
      arch(0,10.922,.107,5.648,.401,.662,m.trim,32,2.953)
      arch(0,10.922,.439,5.743,.087,.116,m.light,32,3.132)
      arch(0,10.922,.459,5.526,.107,.183,m.light,32,2.841)
      for(let i=0;i<19;i++){
         const t=pi*i/18
         drop(1.042*cos(t),11.769+.719*sin(t),.441,.083,.194,.106,m.gilding,t-H)
      }
      B(0,11.811,.421,.917,.671,.16,m.brass)
      wheel(0,11.811,.524,.393,.074,m.gilding,18)
      sign(f,6,0,11.82,.526,.614,.393)
   })
   G(11.687,0,0,-H,()=>{
      arch(0,9.816,.063,6.159,.482,.641,m.trim,36,5.493)
      arch(0,9.816,.398,6.056,.097,.153,m.light,36,5.297)
      arch(0,9.816,.409,5.961,.071,.095,m.shade,36,5.247)
      B(0,15.202,.453,.876,.688,.213,m.light)
      for(let s of both){
         B(6.063*s,7.352,.118,.682,4.866,.724,m.light)
         B(6.147*s,9.75,.137,.988,.446,.961,m.light)
      }
   })
}
function glory(f){
   const {m,B,G,ball,R,arch,wheel,S,fine,full,drop,shape}=f
   G(16.109,0,0,-H,()=>{
      B(0,1.563,.258,6.875,2.367,.583,m.plaster)
      for(let [y,h,w] of [[.522,.197,7.14],[.827,.135,7.02],[2.033,.157,2.163],[2.211,.114,2.426]])B(0,y,.471,w,h,.427,m.light)
      // The Glory has two dark tablets under carved clouds, narrowing
      // rays and the smaller triangular motif at its summit.
      for(let s of both){
         const x=.373*s
         B(x,2.992,.609,.673,1.371,.168,m.blackGlass)
         R(x,3.679,.567,x,3.679,.711,.338,m.blackGlass,19)
         arch(x,3.672,.729,.363,.047,.053,m.brass,17)
         B(x,2.306,.683,.724,.052,.107,m.brass)
         const left=(s<0?2:2.5)/3
         f.tile(x,3.01,.72,.619,1.176,m.labels,left+.004,.004,left+.163,.329)
         for(let j=0;j<12;j++){
            const a=j/11
            ball(s*(.772+.241*sin(a*pi)),2.299+1.848*a,.646,.169+.111*sin(1.28*j)**2,.266,.236,m.light)
            drop(s*(1.136-.673*a),4.134+2.323*a,.458,.097,.511,.161,m.trim,-s*.518)
         }
         for(let j=0;j<8;j++)drop(s*(.151+j*.159),4.311-.057*j,.808,.149,.441-j*.026,.152,m.light,-s*(.501+.092*j))
      }
      // Fanning gilt rays, broader and darker at the tablets.
      for(let j=-11;j<=11;j++){
         const x=.092*j,h=3.121-.072*abs(j)
         const y=7.058-h
         const p=[.11*x,7.056,.563,x-.049,y,.589,x+.049,y,.589,x,y,.741]
         shape(p,[0,1,3,0,3,2,1,2,3],j%2?m.brass:m.gilding)
      }
      for(let j=0;j<17;j++){
         const a=tau*j/17
         ball(.776*sin(a),7.076+.763*cos(a),.469,.292,.272,.174,m.light)
      }
      for(let j=0;j<32;j++){
         const t=tau*j/32
         drop(.565*sin(t),7.087+.565*cos(t),.662,.067,j%2?.257:.358,.093,j%3?m.brass:m.gilding,-t)
      }
      R(0,7.093,.574,0,7.093,.735,.513,m.gilding,24)
      shape([0,7.578,.76,-.485,6.829,.76,.485,6.829,.76],[0,1,2],m.brass)
      sign(f,6,0,7.056,.774,.477,.249)
      wheel(0,7.089,.734,.524,.027,m.gilding,19)
      // The slender cross is independent of the tablets behind it.
      R(0,1.79,1.024,0,4.068,1.024,.027,m.brass,8)
      B(0,3.719,1.027,.613,.064,.069,m.gilding)
      for(let s of both){
         ball(s*.302,3.717,1.025,.063,.084,.074,m.gilding)
         B(2.788*s,3.167,.398,.927,.768,.823,m.iron)
         for(let j=0;j<(full?66:27);j++){
            const t=j*2.399,h=3.645+.557*sin(j*1.267)+.007*j
            const u=2.79*s+.793*sin(t)*sin(j*2.62),d=.716+.459*cos(t)
            R(s*2.806,3.042,.537,u,h,d,.013,m.green,4)
            drop(u,h,d,.14,.322,.123,j%3?m.leaf:m.green,sin(t)*1.087)
            if(j%3)ball(u,h+.164,d+.111,.105,.128,.116,j%7?j%5?m.red:m.violet:m.white)
         }
      }
   })
}
function platform(f){
   const {G,B,R,lathe,full,m,trim,col,ball}=f
   B(13.966,.085,0,5.574,.194,11.82,m.step)
   B(14.107,.268,0,5.13,.192,11.162,m.step)
   B(11.221,.153,0,.094,.054,11.767,m.seam)
   B(11.592,.328,0,.098,.067,11.102,m.seam)
   G(14.084,base,0,-H,()=>{
      B(0,.081,0,3.416,.169,1.642,m.seam)
      B(0,.169,0,3.343,.076,1.557,m.light)
      B(0,.596,0,3.021,.804,1.224,m.white)
      B(0,.582,.617,2.374,.672,.033,m.gilding)
      trim(0,.565,.653,2.348,.621,.036,m.lit)
      B(0,1.023,.026,3.286,.138,1.487,m.light)
      B(0,.931,.766,3.199,.281,.042,m.white)
      for(let i=-8;i<=8;i++)B(.176*i,.779,.765,.063,.074,.029,m.light)
      B(0,.568,.665,.059,.449,.022,m.light)
      B(0,.647,.675,.273,.048,.019,m.light)
      for(let s of both){
         const x=s*1.177
         lathe(x,-.227,1.104,[[0,.141],[.056,.173],[.109,.072],[.22,.051],[.296,.092],[.364,.061],[.481,.039],[.508,.154],[.537,.158]],m.gilding)
         col(x,-.227,1.624,2.056,.042,m.white,9)
         ball(x,2.095,-.227,.032,.084,.025,m.candle)
      }
   })
   // Paired curved handrails leave the central passage clear. Each
   // baluster meets the same curve used for collision.
   for(let s of both){
      const n=full?16:12
      for(let i=0;i<=n;i++){
         const z=s*(1.203+i*2.859/n),x=railZ(z)
         const edge=i===0||i===n
         if(edge){
            B(x,.812,z,.193,.991,.197,m.light)
            B(x,1.324,z,.269,.112,.239,m.oak)
            ball(x,1.427,z,.086,.093,.091,m.brass)
         }else lathe(x,z,base,[[0,.081],[.074,.078],[.13,.048],[.262,.061],[.321,.053],[.431,.034],[.563,.076],[.646,.052],[.732,.027],[.756,.063],[.858,.074]],m.light,full?8:5)
         if(i){
            const b=z-s*2.859/n
            R(x,1.234,z,railZ(b),1.234,b,.061,m.mahogany,9)
            R(x,1.145,z,railZ(b),1.145,b,.041,m.light,6)
            R(x,.387,z,railZ(b),.387,b,.056,m.trim,5)
         }
      }
   }
}
function pulpit(f){
   const {G,B,R,lathe,trim,drop,m,ball,solid}=f
   G(10.16,0,-4.523,-H,()=>{
      B(0,.443,0,1.859,.886,1.734,m.plaster)
      B(0,.945,0,1.972,.144,1.839,m.walnut)
      B(0,.947,.059,1.883,.042,1.827,m.brass)
      for(let t of [0,H,-H])G(0,0,0,t,()=>{
         trim(0,.443,.919,1.529,.619,.058,m.trim)
         B(0,.673,.961,.481,.064,.049,m.gilding)
         for(let j=0;j<7;j++)drop(.269*(j-3),.624,.959,.067,.106,.037,m.brass,.21*(j-3))
      })
      lathe(0,-.182,1.003,[[0,.476],[.117,.44],[.255,.212],[.468,.233],[.613,.441],[.777,.799],[.842,.813],[.916,.775],[1.641,.831],[1.779,.88],[1.824,.93],[1.882,.882]],m.light,10)
      for(let i=0;i<8;i++)G(0,0,-.182,i*pi*.25,()=>{
         B(0,2.293,.759,.584,.694,.076,m.plaster)
         trim(0,2.292,.806,.497,.546,.048,m.trim)
         ball(0,2.301,.846,.073,.11,.046,m.gilding)
      })
      B(0,3.554,-.891,.944,2.474,.189,m.trim)
      for(let y of [4.701,4.842,5.031])solid(0,-.194,y,.157,1.123,1.197,m.light,8)
      for(let j=0;j<14;j++){
         const a=tau*j/14
         R(.13*cos(a),4.678,-.194+.13*sin(a),.511*cos(a),4.678,-.194+.511*sin(a),.028,m.gilding,5)
      }
      solid(0,-.211,5.146,.271,.411,.493,m.gilding,10)
      for(let i=0;i<6;i++){
         const a=tau*i/6
         G(0,0,-.181,a,()=>{
            R(0,5.292,.174,0,6.081,.55,.024,m.brass,6)
            for(let s of both)for(let j=0;j<5;j++){
               const r=.263+j*.064,y=5.431+j*.137
               const w=.118-.014*j
               drop(s*w*.643,y,r,w,.154,.072,m.light,-s*.583)
            }
         })
      }
      for(let j=0;j<5;j++)B(-.8,.122+j*.232,-.712+j*.181,.574,.249,.245,m.claret)
   })
   // The small reading desk on the opposite side is free-standing.
   G(10.021,0,4.149,-H,()=>{
      B(0,.494,0,1.187,.986,.567,m.light)
      B(0,.943,0,1.291,.123,.682,m.walnut)
      trim(0,.51,.327,1.025,.777,.074,m.trim)
      B(0,1.068,.027,.722,.152,.313,m.mahogany)
      B(0,1.16,.026,.811,.046,.521,m.mahogany,0,-.283)
      B(0,1.201,.03,.631,.051,.471,m.paper,0,-.283)
      R(.477,.967,0,.466,1.587,.073,.019,m.iron,6)
      R(.466,1.587,.073,.128,1.494,.181,.017,m.iron,6)
   })
}

function vestibule(f){
   const {G,B,R,P,arch,m,trim,full,col,lathe,wheel,light}=f
   B(-16.298,9.806,0,.171,11.79,12.68,m.plaster)
   B(-14.414,4.487,0,4.694,.143,11.971,m.plaster)
   for(let s of both){
      B(-16.384,2.18,s*3.958,.204,4.716,4.875,m.plaster)
      B(-16.627,6.671,s*8.399,.276,13.609,4.898,m.plaster)
      B(16.574,6.539,s*8.346,.236,13.44,4.853,m.plaster)
      B(16.526,7.614,s*4.721,.157,6.886,3.255,m.light)
      B(16.458,4.066,s*4.83,.223,.173,2.441,m.trim)
      B(-13.127,4.613,s*2.499,.289,.122,.338,m.trim)
      lathe(-13.128,s*2.499,0,[[.026,.186],[.189,.172],[.228,.141],[.281,.1],[4.181,.081],[4.219,.153],[4.427,.193]],m.light)
   }
   G(-16.18,0,0,H,()=>{
      B(0,3.792,.034,3.254,.344,.397,m.light)
      for(let s of both){
         B(s*1.544,1.884,.029,.144,3.821,.439,m.trim)
         B(s*1.667,1.83,.146,.084,3.699,.421,m.light)
         B(s*1.496,1.887,-1.596,.158,3.71,3.163,m.light)
         B(s*1.423,.584,-.714,.127,1.157,1.559,m.trim)
         B(s*1.396,1.221,-.715,.198,.122,1.618,m.light)
         // Tablet and arched monuments flank the entrance.
         for(let j=0;j<2;j++){
            const x=s*(2.578+j*1.798),h=1.673-.241*j
            B(x,2.138,.059,1.394,h,.172,m.iron)
            B(x,2.144,.182,1.183,h-.213,.124,m.marble)
            trim(x,2.145,.23,1.294,h-.105,.063,m.shade)
            sign(f,5,x,2.133,.251,1.119,h-.277)
            B(x,2.136-h*.5,.176,1.503,.154,.224,m.trim)
            B(x,2.157+h*.5,.165,1.534,.131,.259,m.trim)
            if(j===0){
               f.shape([x-.656,2.931,.217,x+.656,2.931,.217,x,3.921,.217],[0,1,2],m.iron)
               wheel(x,3.27,.263,.156,.052,m.marble,14)
            }else arch(x,2.851,.196,.601,.118,.162,m.iron,14,.374)
         }
      }
      B(0,3.766,-1.517,3.465,.217,3.389,m.plaster)
      B(0,3.909,.106,3.626,.149,.527,m.trim)
      for(let j=-2;j<=2;j++)B(j*.569,3.57,-1.512,.034,.044,3.342,m.trim)
   })
   // The portable font is off the central sight line for a clear entrance.
   lathe(-11.612,-3.414,.026,[[0,.379],[.128,.421],[.193,.372],[.291,.201],[.668,.171],[.787,.29],[.93,.442],[1.016,.479],[1.083,.436],[1.077,.342],[.968,.299]],m.marble,18)
   col(-11.612,-3.414,.974,.996,.328,m.silver,17)
   for(let s of both)G(16.514,0,4.817*s,-H,()=>{
      for(let j of both){
         B(j*1.097,2.188,.096,.161,3.698,.334,m.trim)
         B(j*1.183,2.185,.141,.147,3.715,.392,m.light)
      }
      B(0,4.072,.172,2.677,.218,.389,m.light)
      B(0,4.197,.227,2.833,.104,.479,m.trim)
   })
   G(-19.584,0,0,-H,()=>{
      for(let s of both){
         B(s*1.724,1.924,.166,.211,3.796,.242,m.oak)
         B(s*1.714,.106,.234,.278,.214,.292,m.brass)
         B(s*1.749,3.752,.251,.369,.108,.274,m.oak)
         // The opening is read from both the organ gallery and the
         // churchyard. Three raised panels nest into the face of each leaf.
         G(s*1.362,0,-.951,-s*H,()=>{
            B(0,1.884,0,1.727,3.757,.126,m.mahogany)
            B(0,.193,.069,1.641,.257,.042,m.brass)
            for(let j=0;j<3;j++){
               const y=.944+j*1.062
               B(0,y,.071,1.413,.837,.041,m.oak)
               trim(0,y,.094,1.481,.92,.037,m.honey)
               B(0,y,.115,1.295,.716,.056,m.mahogany)
               if(full)trim(0,y,.143,1.177,.616,.024,m.walnut)
               B(s*.815,.768+j*1.057,.053,.059,.297,.037,m.brass)
            }
            const x=-s*.763
            B(x,1.276,.085,.125,.591,.043,m.brass)
            for(let y of [1.076,1.486]){
               R(x,y,.073,x,y,.176,.033,m.gilding,7)
               R(x,y,.109,x,y,.116,.055,m.gilding,10)
            }
            R(x,1.064,.173,x,1.492,.173,.027,m.gilding,7)
            B(x,1.286,.184,.041,.302,.027,m.walnut)
         })
         light(s*2.352,2.206,.479,1.275,1.67)
      }
   })
}
function organPipes(f,x,z,w,y,h,n,crown=false){
   const {B,G,m,full,lathe}=f,r=.438*w/n
   for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5,u=x+t*w,d=z+(crown?.334*cos(t*pi):0)
      const len=h*(crown?.976-.216*abs(t):.949-.179*t)
      const toe=.36,base=y+toe,mouth=base+r*2.028
      G(u,0,d,crown?t*.834:0,()=>{
         const w=full?10:7
         lathe(0,0,y,[[0,r*.164],[toe-.081,r*.784],[toe-.069,r*1.06],[toe,r],[len-.118,r],[len-.106,r*.932],[len-.047,r]],m.steel,w)
         B(0,mouth,r*.965,1.35*r,r*.811,r*.253,m.black)
         B(0,mouth+r*.568,r*.972,1.361*r,r*.266,r*.463,m.gilding,0,.261)
         if(full){
            B(0,mouth-.526*r,r,1.476*r,.222*r,.312*r,m.brass)
            lathe(0,0,y+len-.209,[[0,r*1.067],[.039,r*1.061],[.061,r*1.051]],m.brass,w)
         }
      })
   }
}
function organ(f){
   const {G,m,R,B,trim,lathe,drop,wheel,full,solid}=f
   G(-16.076,0,0,H,()=>{
      B(0,4.777,1.813,12.267,.48,3.822,m.trim)
      B(0,5.064,1.719,12.296,.117,3.786,m.walnut)
      G(0,0,3.582,0,()=>galleryPanel(f,12.156,6))
      B(0,6.477,.398,8.857,2.836,1.278,m.oak)
      B(0,9.128,.441,8.746,4.336,.915,m.black)
      B(0,11.861,.44,5.313,2.611,.938,m.walnut)
      for(let i=-4;i<=4;i++){
         const x=i*.955
         B(x,6.38,1.071,.854,2.116,.082,m.walnut)
         trim(x,6.387,1.121,.741,1.951,.031,m.honey)
         B(x,6.371,1.151,.664,1.839,.067,m.mahogany)
      }
      for(let y of [5.692,7.127,7.255,7.342])B(0,y,1.191,8.863,.092,.338,y>7?m.mahogany:m.oak)
      const bay=[[-3.88,1.056,4.327],[-2.9,.854,4.709],[-2.008,.977,5.593],[-1.036,.938,5.674],
         [0,1.143,6.904],[1.036,.938,5.674],[2.008,.977,5.593],[2.9,.854,4.709],[3.88,1.056,4.327]]
      for(let [j,[x,w,h]] of bay.entries()){
         const round=j%2===0,y=7.288
         B(x,y+h*.5,.941,w,h,.39,m.black)
         for(let s of both)B(x+s*w*.463,y+h*.5,1.241,.081,h+.071,.448,m.mahogany)
         if(round){
            const center=abs(x)<.02
            organPipes(f,x,1.488,w*.886,y+.159,h-.438,center?7:5,true)
            lathe(x,1.287,y+h,[[ -.39,w*.598],[-.247,w*.661],[-.162,w*.669],[-.113,w*.747],[0,w*.75],[.083,w*.659]],m.mahogany,16)
            lathe(x,1.282,y,[[ -.561,w*.239],[-.249,w*.561],[-.121,w*.648],[.071,w*.67],[.109,w*.738],[.187,w*.69]],m.walnut,16)
            wheel(x,y-.249,1.844,w*.139,.042,m.gilding,11)
            for(let j=-2;j<3;j++)drop(x+j*.07,y-.208-.018*j*j,1.876,.058,.163,.064,m.gilding,j*.22)
            if(full)for(let i=-4;i<=4;i++){
               const t=i*.32
               B(x+w*.692*sin(t),y+h-.203,1.287+w*.692*cos(t),.049,.154,.068,m.oak,t)
            }
         }else{
            if(abs(x)<1.5){
               organPipes(f,x,1.219,w*.84,y+.199,2.081,7)
               organPipes(f,x,1.244,w*.84,y+2.503,h-2.667,7)
               B(x,y+2.342,1.267,w,.151,.364,m.mahogany)
            }else organPipes(f,x,1.223,w*.858,y+.193,h-.397,8)
            B(x,y+h-.124,1.237,w-.012,.18,.419,m.mahogany)
            B(x,y+.29,1.239,w,.128,.563,m.oak)
            for(let i=-2;i<=2;i++)drop(x+.141*i,y+h-.292,1.354,.098,.264-.032*abs(i),.053,m.gilding,i*.394)
         }
      }
      B(0,5.959,1.459,1.884,1.775,.614,m.walnut)
      B(0,6.178,1.861,1.64,1.115,.212,m.mahogany)
      sign(f,7,0,6.57,1.982,.473,.151)
      for(let j=0;j<3;j++){
         B(0,5.892+.114*j,2.224-.083*j,1.256,.052,.232,m.white)
         if(full)for(let i=0;i<38;i++)if(i%7!==2&&i%7!==6)B((i-18.5)*.032,5.932+.114*j,2.178-.083*j,.016,.033,.113,m.black)
      }
      for(let s of both)for(let i=0;i<4;i++)for(let j=0;j<5;j++)f.ball(s*(.693+.051*i),5.909+j*.092,1.983,.025,.023,.037,m.white)
   })
}

function crystal(f,x,y,z,roof,scale,hero){
   const {m,G,R,B,lathe,drop,full,ball,light}=f
   const q=scale,s=hero&&full
   const pearl=(u,v,w,r,h,mat)=>drop(u*q,v*q,w*q,r*q,h*q,r*q,mat)
   const rod=(x,y,z,u,v,w,r,mat=m.silver)=>R(q*x,q*y,q*z,q*u,q*v,q*w,q*r,mat,5)
   G(x,y,z,0,()=>{
      R(0,q*2.541,0,0,roof-y,0,.021*q,m.pewter,6)
      lathe(0,0,0,[[-.449,.015],[-.272,.093],[-.226,.164],[-.172,.061],[-.035,.337],[.083,.412],
         [.16,.183],[.312,.231],[.478,.12],[.704,.158],[.889,.084],[1.098,.133],[1.216,.289],[1.311,.117],
         [1.607,.089],[1.791,.226],[1.933,.164],[2.176,.063],[2.371,.09],[2.55,.027]],m.silver,s?12:8,q)
      for(let v of [.306,1.193,1.734,2.136])ball(0,v*q,0,.107*q,.157*q,.107*q,m.crystal)
      const arms=hero?full?12:8:6
      for(let j=0;j<arms;j++)G(0,0,0,tau*j/arms,()=>{
         const d=1.151
         rod(0,.084,0,.513,-.027,0,.037)
         rod(.513,-.027,0,.969,.047,0,.033)
         rod(.969,.047,0,d,.326,0,.027)
         rod(d,.316,0,d,.479,0,.021)
         function candle(r,h,small=false){
            pearl(r,h,0,.107,.114,m.silver)
            rod(r,h+.043,0,r,h+.291,0,.03,m.amber)
            pearl(r,h+.373,0,.052,.107,m.candle)
            if(s&&!small)pearl(r,h+.419,0,.031,.062,m.wick)
         }
         candle(d,.478)
         if(hero){
            rod(0,1.126,0,.433,.89,0,.033)
            rod(.433,.89,0,.754,1.042,0,.029)
            rod(.754,1.042,0,.789,1.236,0,.022)
            candle(.789,1.25,true)
         }
         const count=s?14:full?7:5
         for(let i=0;i<count;i++){
            const t=i/(count-1),u=1.129*t
            const y=1.873-1.448*t-.696*sin(t*pi)
            pearl(u,y,0,.034+s*.012,.061,i%3?m.crystal:m.silver)
         }
         if(s){
            for(let i=0;i<8;i++){
               const a=tau*i/8/arms
               pearl(1.118*cos(a),.369-.332*sin(a*arms*.5),1.118*sin(a),.047,.067,i%3?m.amber:m.silver)
            }
            for(let i=0;i<6;i++){
               const t=i/5
               pearl(.149+1.017*t,.106-.523*sin(t*pi)+.16*t,0,.041,.069,m.silver)
            }
         }
         for(let r of hero?[.29,.671,.935,1.119]:[.741,1.101]){
            const v=.359*r-.421*(1-r)
            rod(r,v,0,r,v-.283,0,.009,m.crystal)
            pearl(r,v-.334,0,.043,.138,r<1?m.crystal:m.silver)
         }
      })
      if(hero){
         for(let a=0;a<4;a++)light(0,.821*q,0,4.051*q,4.116*q,H*a*.5)
      }else if(full)light(0,.756*q,0,2.891*q,2.872*q,z<0?0:pi)
   })
}
function aisleLamps(f,s){
   const {G,m,B,col,R,full,ball,light}=f
   for(let x of [-8.881,-2.911,3.017,8.879]){
      G(x,0,8.403*s,0,()=>{
         col(0,0,3.423,4.814,.017,m.iron,5)
         ball(0,3.396,0,.115,.182,.119,m.brass)
         const n=full?5:4
         for(let j=0;j<n;j++)G(0,0,0,j*tau/n,()=>{
            R(0,3.378,0,.312,3.269,0,.018,m.brass,5)
            R(.312,3.269,0,.433,3.464,0,.018,m.brass,5)
            col(.433,0,3.443,3.631,.028,m.lit,5)
            ball(.433,3.657,0,.037,.081,.038,m.candle)
         })
         light(0,3.541,0,1.743,1.588,s<0?0:pi)
      })
   }
}

function remembrance(f){
   const {G,m,B,full,trim,R,wheel,P,light}=f
   // The corner room opens off the gallery walk. A discreet passage
   // passes between the white casework, the recovered pew and the altar.
   // No invented victims' names, messages or insignia.
   B(-14.278,2.269,4.728,4.316,4.546,.213,m.light)
   B(-14.171,4.347,7.783,4.609,.211,5.911,m.plaster)
   B(-12.182,2.206,5.967,.208,4.469,2.721,m.light)
   B(-12.181,2.201,9.769,.21,4.457,1.933,m.light)
   B(-12.178,3.877,8.061,.214,1.112,1.703,m.plaster)
   B(-12.161,2.212,-7.841,.204,4.465,5.874,m.light)
   B(-14.298,2.303,-4.777,4.211,4.637,.201,m.light)
   for(let s of both){
      const z=8.05+.854*s
      B(-12.154,1.681,z,.402,3.374,.151,m.light)
      B(-12.761,1.681,z,.939,3.324,.118,m.light)
      B(-12.71,1.287,z-s*.094,.14,.069,.169,m.brass)
   }
   B(-12.161,3.346,8.068,.417,.185,2.012,m.light)
   B(-12.218,1.074,-7.487,.294,1.996,1.291,m.trim)
   for(let y of [.79,1.558])B(-12.057,y,-7.487,.051,.684,1.079,m.light)
   B(-12.018,1.131,-7.073,.072,.088,.073,m.brass)
   G(-12.034,0,6.604,H,()=>{
      B(0,1.771,.078,1.076,1.084,.091,m.sand)
      sign(f,3,0,1.771,.132,.999,.986)
      B(0,1.016,.261,.793,.089,.354,m.mahogany)
      B(0,1.132,.289,.413,.256,.053,m.black,0,-.411)
      B(0,1.138,.327,.377,.213,.033,m.smoke,0,-.411)
   })
   G(-16.333,0,7.806,H,()=>{
      B(0,2.047,.029,4.912,4.168,.121,m.light)
      P(0,2.341,.132,1.493,2.321,m.day)
      trim(0,2.34,.158,1.627,2.457,.094,m.light)
      B(0,1.134,.258,1.747,.174,.493,m.plaster)
      B(0,.489,.577,1.923,.966,.827,m.light)
      B(0,1.023,.572,2.061,.109,.892,m.oak)
      trim(0,.496,1.018,1.693,.743,.036,m.brass)
      for(let s of both)for(let j=0;j<7;j++)f.drop(s*(.107+j*.099),.816-.076*sin(j*.61),1.049,.051,.065,.038,m.gilding,j*.571)
      B(0,1.114,.683,.337,.088,.269,m.mahogany)
      R(0,1.113,.677,0,1.591,.677,.018,m.iron,6)
      R(-.214,1.452,.671,.21,1.452,.671,.02,m.iron,5)
      sign(f,4,1.527,2.041,.133,1.167,1.246)
   })
   G(-14.366,0,10.573,pi,()=>{
      B(0,1.731,.011,3.982,3.661,.196,m.plaster)
      P(0,2.579,.137,1.961,1.879,m.glass)
      trim(0,2.591,.171,2.039,1.973,.083,m.light)
      B(0,1.639,.218,2.259,.164,.295,m.light)
      B(0,.837,.376,2.537,.627,.129,m.mahogany,0,-.074)
      B(0,.481,.592,2.571,.129,.551,m.oak)
      B(0,.592,.607,2.519,.082,.449,m.claret)
      B(0,1.179,.331,2.639,.079,.183,m.honey)
      B(0,.963,.494,2.291,.259,.064,m.walnut)
      for(let s of both){
         B(s*1.318,.432,.547,.134,.876,.712,m.mahogany)
         B(s*1.299,.912,.584,.161,.104,.718,m.oak)
      }
   })
   G(-14.256,0,5.21,0,()=>{
      B(0,2.068,.029,3.886,4.173,.519,m.light)
      B(0,2.041,.319,3.494,3.872,.101,m.trim)
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
         const x=i*1.079,y=2.116+j*1.207
         B(x,y,.398,1.051,1.184,.082,m.paper)
         B(x,y-.574,.513,1.079,.066,.409,m.light)
         B(x,y+.533,.524,.897,.026,.089,m.lit)
         light(x,y+.483,.611,.988,.614)
      }
      for(let x of [-1.656,-.537,.537,1.656])B(x,2.138,.499,.047,3.746,.421,m.light)
      for(let x of [-1.743,1.743])B(x,2.039,.461,.134,4.081,.658,m.light)
      B(0,.134,.594,3.613,.234,.741,m.trim)
      B(0,.279,.611,3.743,.064,.796,m.light)
      B(0,4.031,.499,3.691,.388,.649,m.light)
      const colors=[m.rust,m.blue,m.brass,m.iron,m.claret,m.lit,m.tan,m.green]
      // Four smaller panels recede into the back of the vitrine.
      for(const [x,y,slot] of [[0,.91,0],[-1.079,.904,1],[1.079,2.122,2],[0,3.309,2],[0,2.127,3]]){
         const l=(slot%2)*.5,b=.5-floor(slot/2)*.5
         f.tile(x,y,.452,.987,1.079,m.offerings,l+.004,b+.003,l+.497,b+.496)
      }
      if(full)for(let i=0;i<39;i++){
         const a=i*2.399,r=.392*sqrt((i+.5)/39)
         const x=r*cos(a),y=.991+r*sin(a)
         f.drop(x,y,.478,.038,.046,.016,colors[(i*3+2)%8],.447*i)
         if(!(i%3))f.wheel(x,y,.497,.041,.006,m.brass,7)
      }
      for(let j=0;j<17;j++){
         const x=.054*(j-8),y=2.557+.059*sin(j*2.367)
         R(x,y,.509,x-.011,y-.569-.247*sin(j*2.49),.581,.007,colors[(j*3)%8],4)
         if(full)for(let q=0;q<5;q++){
            const u=x+.032*sin(q*j*1.83),v=y-q*.127
            const tone=colors[(3*j+q)%8]
            f.shape([u-.038,v+.041,.517,u+.041,v+.017,.546,u-.028,v-.053,.584,u+.045,v-.033,.604],[0,1,2,1,3,2],tone)
         }
      }
      for(let x of [-1.079,0,1.079]){
         f.solid(x,.591,3.792,.034,.083,.086,m.iron,9)
         f.solid(x,.591,3.789,.012,.061,.069,m.wick,8)
      }
      for(let s of both){
         for(let j=-1;j<=1;j++){
            const x=1.083*s+j*.289
            const h=.166+.036*sin((j*3+s)*.311)
            const tone=colors[(j+3+s*2)%8]
            f.lathe(x,.531,3.053,[[0,.054],[.042,.085],[h,.102],[h+.012,.093],[h+.008,.086],[.024,.058]],tone,10)
            f.solid(x,.531,3.052,.013,.082,.083,m.iron,9)
            wheel(x+.101,3.155,.531,.052,.013,m.pewter,8)
            R(x-.139,3.452,.494,x+.051,3.13,.553,.012,m.iron,6)
            B(x,3.148,.633,.093,.071,.009,m.paper)
         }
      }
      B(-1.274,2.129,.513,.054,.698,.068,m.mahogany)
      B(-1.274,2.292,.517,.428,.052,.07,m.mahogany)
      f.solid(-1.276,.542,1.702,.123,.114,.109,m.sand,10)
      f.solid(-.866,.561,1.742,.176,.064,.089,m.pewter,12)
      f.solid(-.866,.561,1.662,.078,.087,.069,m.iron,10)
      f.lathe(1.074,.55,.473,[[0,.186],[.033,.191],[.261,.138],[.412,.084],[.674,.093],[.751,.104]],m.pewter,10)
      for(let i=-2;i<=2;i++){
         const x=1.074+.063*i
         R(1.061,.839,.574,x,1.287+.121*cos(i),.597,.012,m.oak,6)
         f.drop(x,1.278+.122*cos(i),.599,.039,.063,.044,colors[(i+4)%8],i)
      }
      if(full)for(let i of [-1,0,1])P(i*1.079,2.108,.727,1.063,3.645,m.caseGlass)
   })
}

function reflect(f){
   const {k}=f,F=k.frame().elements,a=F[0],b=F[8],X=F[12],Z=F[14]
   window.OculusHall?.visitorReflections?.(k,{
      aisle:'stpaul',title:'St. Paul’s Chapel',x:X,z:Z,floor:F[13],range:27,gloss:.29,
      inside(x,z){
         const u=(x-X)*a-(z-Z)*b,v=(x-X)*b+(z-Z)*a
         return abs(v)<10.416&&u> -17.82&&u<11.061
      }
   })
}
function build(k,t){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const m=finishes(k,stage),f=workshop(k,t,m)
   stage(function chapelFloor(){
      k.flush()
      const d=k.parent.userData
      d.paulY=k.frame().elements[13]
      d.paulRoom=k.parent.children.length
      f.B(0,-.092,0,33.431,.184,21.467,m.floor)
      f.B(-18.247,-.093,0,3.07,.181,3.07,m.floor)
   })
   const ends=[-16.412,...piers,16.688]
   for(let i=0;i<ends.length-1;i++)stage(function lunette(){vault(f,ends[i],ends[i+1])})
   for(let s of both){
      stage(function chapelWindows(){sideWall(f,s)},function galleryFront(){gallery(f,s)},function archiveRail(){exhibition(f,s);aisleLamps(f,s)})
      for(let j=0;j<piers.length;j++)stage(function corinthian(){pillar(f,s,j)})
   }
   for(let i=0;i<seats.length;i+=13)stage(function foldingChairs(){
      for(let j=i;j<min(i+13,seats.length);j++)chair(f,seats[j])
   })
   stage(function chancel(){east(f)},function altar(){glory(f)},function communionRail(){platform(f);pulpit(f)},
      function entrance(){vestibule(f)},function galleryOrgan(){organ(f)},function cornerRoom(){remembrance(f)})
   for(let x of [-8.278,0,8.278])stage(function waterford(){crystal(f,x,7.376,0,15.411,1,true)})
   stage(function altarPendant(){crystal(f,14.012,8.983,0,15.379,.42,false)})
   for(let s of both)for(let x of [-10.498,-5.247,0,5.247,10.498]){
      stage(function galleryLight(){crystal(f,x,7.923,s*8.039,13.051,.517,false)})
   }
   stage(function visitors(){reflect(f)})
}
window.StPaulNave={build,prepareView,block,grade,workshop}
})()
