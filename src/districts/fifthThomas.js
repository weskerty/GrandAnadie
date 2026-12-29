// Saint Thomas Church and Parish House, 1 West 53rd Street.
// See research/fifthThomas.md for survey notes, plans and view comparisons.
'use strict'
;(()=>{
 const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,H=PI*.5,S=[-1,1]
 // x increases north. d measures from the Fifth Avenue landing into the nave.
 const LEVEL=1.159,D=32,N=11.537,SOUTH=18.578,L=65.571
 const PIER=7.286,FIRST=8.929,BAY=6.291,FONT=10.455
 const TREAD=.336,FIFTH=-3.469,DROP=.157
 const CH=17.183
 const PEWS=[
    [1.268,5.392,FONT,41,.847],
    [6.526,8.242,11.715,39,.846],
    [9.972,10.983,15.363,35,.854],
    [-8.242,-6.526,15.961,32,.848],
    [-5.392,-1.268,FONT,41,.847],
    [-17.472,-14.851,CH,19,.998],
    [-13.333,-10.923,CH,19,.998]
 ]
 const bay=i=>FIRST+i*BAY
 const near=(x,d,u,v,r)=>((x-u)**2+(d-v)**2)<r*r
 function skipped(lo,d){
    if(abs(lo)>5.9&&abs(lo)<9){
       const nearest=bay(Math.round((d-FIRST)/BAY))
       if(abs(nearest-d)<.927)return true
    }
    return false
 }
 function blockedSeats(x,d){
    for(let [lo,hi,start,count,step] of PEWS){
       if(x<lo-.207||x>hi+.207||d<start-.551||d>start+(count-1)*step+.471)continue
       if(skipped(lo,d)){
          let k=Math.round((d-start)/step)
          if(k>=0&&k<count&&skipped(lo,start+k*step))continue
       }
       return true
    }
    return false
 }
 function level(x,d){
    const a=abs(x)
    if(d<FIFTH&&d>=FIFTH-.356&&a<4.327)return LEVEL-1.609
    if(d<FIFTH||d>L||x< -SOUTH||x>N)return null
    if(d<.021){
       if(a<4.327)return LEVEL-DROP*max(0,9-Math.floor((d-FIFTH)/TREAD))
       if(x>7.669&&x<10.792)return LEVEL-.169*max(0,10-Math.floor((d-FIFTH)/.308))
       if(x< -7.542&&x> -11.069)return LEVEL-.154*max(0,9-Math.floor((d-FIFTH)/.34))
       return null
    }
    if(d<2.669){
       if(a<3.294&&a>.412)return LEVEL
       if(x>7.633&&x<10.781&&d<1.323||x< -7.528&&x> -10.889&&d<1.218)return LEVEL
       return null
    }
    if(d>47.368||x>10.46)return null
    if(d<8.599){
       if(x< -9.692||x>10.081)return null
       if(d>7.651&&abs(x)>1.963&&abs(a-4.581)>1.028)return null
       return LEVEL
    }
    if(x< -9.827){
       if(d<11.384||d>38.388)return null
       if(x< -17.64){
          if(d<12.923||d>15.763)return null
          return LEVEL-.151*max(0,7-Math.floor((x+SOUTH)/.218))
       }
       if(x< -16.348&&d>12.266&&d<16.002){
          return LEVEL-.151*max(0,7-Math.floor((x+SOUTH)/.218))
       }
       if(x> -16.747&&x< -15.994&&d>12.1&&d<16.603)return null
       if(x< -17.421&&d>16.017)return null
    }
    return LEVEL
 }
 function solid(x,d){
    const a=abs(x)
    if(x>N+.016||x< -SOUTH-.114||d>74.607||d<FIFTH)return false
    if(d<0){
       if(d< -3.411&&a>4.438)return false
       if(x< -11.176)return false
    }
    if(d<8.625&&x< -16.518)return false
    if(x>5.214&&d>66.638||x>.236&&d>70.366)return false
    const floor=level(x,d)
    if(floor===null)return true
    if(d<.244)return a<.216||a>4.038&&a<7.716
    if(d<2.682)return a<.731||a>2.926&&a<7.551
    if(d<8.627)return a<.694&&d<2.961
    if(d>46.156&&a<6.811)return true
    if(d>45.551&&a>6.732)return true
    for(let j=0;j<=6;j++){
       const v=bay(j)
       if(near(a,d,PIER,v,.984))return true
       if(j>0&&j<=5&&near(x,d,-10.398,v,.741))return true
    }
    if(near(x,d,-5.962,44.617,1.391)||near(x,d,5.711,44.843,.853))return true
    if(near(x,d,-8.533,10.623,.881))return true
    if(near(x,d,-9.082,14.497,.618))return true
    if(x< -10.119&&d>36.489)return true
    return blockedSeats(x,d)
 }
 const church={
    lon:-73.97620759938813,lat:40.76087349979714,north:-61,w:42,depth:92,h:46.8,
    bins:['1034531'],ignoreBins:['1034531'],phased:true,phaseMid:true,
    walk:(x,z)=>level(x,D-z),
    block:(x,z)=>solid(x,D-z),
    prepareView(group,eye,site){
       if(site.current!==0)return
       const [x,z]=site.toLocal(eye.x,eye.z)
       const d=D-z,y=eye.y-site.Y-LEVEL
       const visible=d>=.023?x> -SOUTH-.047&&x<N+.319&&d<67.138&&y<29.03:
          abs(x)<5.217-d*1.227&&y<6.152-d*.67
       if(visible===group.saintThomas)return
       group.saintThomas=visible
       for(let m of group.children)if(m.material?.userData.stThomas)m.visible=visible
    },
    build(k,b,lod=0){
       k.group(b.x,0,b.z,b.ry,()=>k.group(0,LEVEL,D,0,()=>fabric(k,b,lod)))
    }
 }
 window.Landmarks||={}
 window.Landmarks.saintThomas=church
 function mineral(k,cache){
    if(cache.mineral)return
    const rand=k.rng(1909)
    const sheet=k.tex(256,256,(g,w,h)=>{
       const pixels=g.createImageData(w,h),p=pixels.data
       for(let a=0;a<h;a+=32)k.phases(function limestone(){
          for(let j=a;j<min(a+32,h);j++)for(let i=0;i<w;i++){
             const x=2*PI*i/w,y=2*PI*j/h,t=4*(j*w+i)
             const seam=sin(6*y+sin(x*6+.99*sin(y*3.83))+2*sin(3*x+cos(4*y)))
             const vein=sin(11*x+sin(y*4)+.33*cos(y*9+x))
             const chip=rand()-.5,m=202+chip*31+(rand()-.5)*41+5*seam+3*vein-19*max(0,vein)**18
             p[t]=m+6;p[t+1]=m+2;p[t+2]=m-3+chip*6;p[t+3]=255
          }
       })
       k.phases(function grain(){g.putImageData(pixels,0,0)})
    })
    sheet.wrapS=sheet.wrapT=k.T.RepeatWrapping
    k.phases(function prepareStone(){sheet.needsUpdate=true;cache.mineral=sheet})
 }
 function axes(k,b,c){
    const {T}=k
    c.origin??=new T.Vector3(b.x+D*sin(b.ry),(k.height?.(b.x,b.z)||0)+LEVEL,b.z+D*cos(b.ry))
    c.basis??=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-b.ry))
 }
 function compile(s,c,kind){
    Object.assign(s.uniforms,{stBasis:{value:c.basis},stOrigin:{value:c.origin},stVein:{value:c.mineral},stLayer:{value:kind}})
    const header='uniform vec3 stOrigin;uniform mat3 stBasis;varying vec3 vST,vSN;\n'
    s.vertexShader=header+s.vertexShader.replace('#include <project_vertex>',
       'vST=stBasis*(position-stOrigin);vSN=stBasis*normal;\n#include <project_vertex>')
    s.fragmentShader=header+`
       uniform float stLayer;
       uniform sampler2D stVein;
       float toneST(vec2 cell){
          vec3 p=fract(cell.xyx*vec3(.1043,.1067,.1137));
          p+=dot(p,p.yzx+61.11);
          return fract((p.x+p.z)*p.y);
       }
       float gridST(vec2 uv,float width){
          vec2 a=abs(fract(uv+.5)-.5),foot=fwidth(uv)+.00001;
          vec2 g=(1.-smoothstep(vec2(width),foot*.687+1.891*width,a))*
             (1.-smoothstep(vec2(.043),vec2(.189),foot));
          return max(g.x,g.y);
       }
       vec2 faceST(vec3 p,vec3 n){
          return abs(n.y)>.699?p.xz:vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);
       }
    `+s.fragmentShader
 }
 function outer(k,c,mode=0){
    const {T}=k
    const m=new T.MeshStandardMaterial({color:[0xd9d9d6,0xe6e3dc,0x9c998f,0x6c706e][mode],side:T.DoubleSide,roughness:mode===3?.477:.847})
    m.customProgramCacheKey=()=>'thomas.exterior.1'
    m.onBeforeCompile=s=>{
       compile(s,c,mode)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       {
          vec3 p=vST,n=normalize(vSN+.000001);
          vec2 q=faceST(p,n);
          vec3 stone=texture2D(stVein,q*.374).rgb;
          float noise=texture2D(stVein,q*vec2(.177,.091)).g;
          vec2 uv=q/(stLayer>2.5?vec2(.496,1.244):vec2(1.113,.428));
          uv.x+=.5*mod(floor(uv.y),2.);
          float variance=.929+.123*toneST(floor(uv));
          float seam=gridST(uv,.0038);
          float drip=texture2D(stVein,q*vec2(.71,.036)).x;
          float heel=.613+.387*smoothstep(-.75,1.691,p.y+noise*.831);
          float facing=clamp(1.-abs(n.y),0.,1.);
          float wash=heel*(.816+.361*noise-.117*drip*facing);
          float grout=(stLayer<.5||stLayer>2.5)?.361:.126;
          float ambient=1.;
          if(stLayer<.5){
             float edge=min(abs(p.x-5.341),abs(p.x+5.341));
             float protectedStone=1.-smoothstep(.14,2.211,edge);
             float aisle=1.-smoothstep(-2.274,-.739,p.z);
             ambient-=.247*protectedStone*aisle;
          }
          vec3 tint=mix(vec3(1.081,1.011,.941),vec3(.941,.973,1.062),toneST(floor(uv)+17.239)*.646);
          outgoingLight*=tint*wash*variance*(1.-grout*seam)*(.783+.462*stone)*ambient;
          outgoingLight+=.037*diffuseColor.rgb;
       }
       #include <opaque_fragment>`)
    }
    return m
 }
 function roomMaterials(k,c){
    const {T}=k
    function coat(m){
       m.userData.stThomas=m.userData.noShadow=true
       return m
    }
    function basic(rgb,power=1){
       return coat(new T.MeshBasicMaterial({side:T.DoubleSide,color:new T.Color(rgb).multiplyScalar(power)}))
    }
    function surface(color,mode){
       const m=basic(color)
       m.customProgramCacheKey=()=>'thomas.inner.1'
       m.onBeforeCompile=s=>{
          compile(s,c,mode)
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          {
             vec3 p=vST,n=normalize(vSN+.0001);
             vec3 eye=normalize(stBasis*(cameraPosition-stOrigin)-p);
             if(dot(eye,n)<0.)n=-n;
             vec3 reflected=reflect(-eye,n);
             vec2 q=faceST(p,n);
             float x=p.x,a=abs(x),y=p.y,d=-p.z;
             float piers=6.291;
             float u=mod(d-8.929+piers*.5,piers)-piers*.5;
             float column=length(vec2(a-7.286,u));
             float aisle=1.-smoothstep(5.1,9.34,a);
             float side=1.-smoothstep(1.044,5.,abs(x+14.392));
             float lamp=exp(-.276*u*u-.154*pow(abs(a-5.016),2.)-.151*pow(abs(y-5.624),2.));
             float slit=1.-smoothstep(.112,6.614,abs(x));
             float entry=(1.-smoothstep(.913,14.818,d))*slit;
             float east=1.-smoothstep(4.2,11.121,d);
             float altar=smoothstep(41.,64.45,d);
             float reredos=smoothstep(60.4,64.413,d)*aisle;
             float halo=(1.-smoothstep(2.692,11.881,abs(u)*2.13+abs(y-16.011)))*.111;
             float direct=.371+.629*max(0.,dot(n,normalize(vec3(-x,4.013-y,.461))));
             vec3 glow=vec3(1.219,.851,.539)*(.063+.153*direct+.067*side+.151*east+.926*lamp);
             glow+=vec3(.81,.927,1.18)*(.047+.692*entry+.119*halo+.032*aisle);
             float crest=exp(-.0096*pow(abs(y-9.413),2.)-.017*x*x);
             glow+=vec3(1.277,.933,.532)*(altar*.117+reredos*(.138+.833*crest));
             float archSide=1.-smoothstep(4.861,7.937,a);
             glow*=1.-.289*archSide*(1.-smoothstep(.06,.771,abs(d-8.867)));
             float vaultBands=1.-smoothstep(.091,.881,abs(u));
             float corner=smoothstep(5.864,7.273,a);
             glow*=1.-.362*vaultBands*smoothstep(7.,26.,y);
             glow*=1.-.167*corner*(1.-smoothstep(.06,.659,abs(u)));
             float sideLight=exp(-.516*pow(abs(x+15.214),2.)-.371*pow(abs(u-.924),2.));
             glow+=vec3(.153,.208,.269)*sideLight;
             float foot=.618+.382*smoothstep(.074,.916,y);
             float high=1.-.416*smoothstep(10.3,28.881,y);
             float crevice=.73+.27*smoothstep(.042,.775,abs(a-6.512));
             vec3 grain=texture2D(stVein,q*.491).rgb;
             if(stLayer<.5){
                vec2 cell=q/vec2(1.097,.471);
                cell.x+=.5*mod(floor(cell.y),2.);
                float variation=.924+.117*toneST(floor(cell));
                float seams=1.-.401*gridST(cell,.0041);
                outgoingLight*=glow*(.716+.486*grain)*variation*seams*foot*high*crevice;
             }else if(stLayer<1.5){
                outgoingLight*=glow*(.823+.312*grain)*(foot*.816+.184)*(.771+.228*max(0.,n.y)+.293*max(0.,n.z));
             }else if(stLayer<2.5){
                vec2 cell=vec2(q.x*.96+q.y*.31,q.y*.997-q.x*.211)*vec2(2.214,4.413);
                cell.x+=.5*mod(floor(cell.y),2.);
                float toe=1.-.326*gridST(cell,.011);
                float band=.76+.24*abs(cos((d-8.929)*.49939));
                outgoingLight*=glow*toe*high*band*(.661+.437*grain)*(.913+.211*toneST(floor(cell)));
             }else if(stLayer<3.5){
                vec2 cell=vec2(x,d)/vec2(.614,.817);
                vec3 marble=vec3(.491,.407,.353)+.097*grain+.123*texture2D(stVein,q*.121).rgb;
                if(d<8.771){
                   cell=vec2(x+d,x-d)/1.339;
                   marble=mix(vec3(.543,.482,.392),vec3(.129,.124,.113),mod(floor(cell.x)+floor(cell.y),2.));
                }else if(a<1.23&&d<47.171){
                   marble=vec3(.397,.246,.174)+.108*grain;
                   if(abs(a-1.086)<.046)marble*=.338;
                }else if(d>45.396&&d<61.884){
                   marble=vec3(.321,.200,.183)+.139*grain;
                }
                float contact=(.341+.659*smoothstep(.641,1.681,column));
                float nearRow=1.-smoothstep(1.943,2.584,abs(a-3.334));
                contact*=1.-.46*nearRow*smoothstep(8.,11.42,d)*(1.-smoothstep(44.,46.4,d));
                float back=max(.051,reflected.y);
                vec2 mirror=p.xz+reflected.xz*5.516/back;
                vec2 LL=vec2(abs(mirror.x)-5.136,mod(-mirror.y-8.929+piers*.5,piers)-piers*.5);
                float lampSpec=exp(-.704*dot(LL,LL))*smoothstep(.046,.162,reflected.y);
                float altarSpec=exp(-.193*mirror.x*mirror.x)*smoothstep(30.,60.,-mirror.y)*.107;
                float doorSpec=exp(-.267*mirror.x*mirror.x)*(1.-smoothstep(-5.,3.,-mirror.y))*.251;
                vec3 flare=vec3(1.243,.866,.559)*(lampSpec*.201+altarSpec)+vec3(.872,1.024,1.177)*doorSpec;
                outgoingLight=contact*(marble*glow*(1.-.378*gridST(cell,.007))+flare*(.682+.539*grain));
             }else{
                float metal=step(4.5,stLayer);
                float fibre=texture2D(stVein,q*vec2(.162,2.461)).x;
                float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),2.);
                float polish=abs(cos(2.97*reflected.x+5.73*reflected.y+8.29*reflected.z));
                vec3 sky=mix(vec3(.163,.091,.056),vec3(1.319,1.162,.991),pow(polish,9.));
                outgoingLight*=glow*(.841+.44*fibre-.109*sin(q.y*113.4+13.62*fibre))*(.728+.493*abs(n.y));
                outgoingLight+=sky*(.019+.077*fresnel+metal*.413)*(.277+glow);
             }
          }
          #include <opaque_fragment>`)
       }
       return m
    }
    return {
       stone:surface(0xc7b7a3,0),ash:surface(0xe8dacc,0),shell:surface(0xc2b4a7,2),ivory:surface(0xe4d3bb,1),
       edge:surface(0x8e7a67,1),shade:surface(0x4e3d33,1),floor:surface(0xb4a696,3),cloth:surface(0x783a42,1),
       oak:surface(0x71402c,4),walnut:surface(0x3d271f,4),gold:surface(0xcd9548,5),silver:surface(0xaaa9aa,5),
       iron:surface(0x252130,4),vellum:surface(0x9d8b6c,1),lantern:basic(0xffcd84,3.15),lit:basic(0xffe8ab,2.033),
       void:basic(0x131219),honey:surface(0xc47b35,4),indigo:surface(0x233363,1)
    }
 }
 function windows(k,c){
    if(c.glass)return
    const {T}=k,rnd=k.rng(1938)
    const colors=['#1f3283','#165b98','#b33127','#a02838','#266d72','#7d4b84','#534597','#cd7f35','#d7a14d','#efd39d','#974147']
    const map=k.tex(768,768,(g,w,h)=>{
       g.fillStyle='#171832';g.fillRect(0,0,w,h)
       function jewel(x,y,r,ink){
          g.save();g.translate(x,y)
          g.beginPath();g.arc(0,0,r,0,PI*2);g.fillStyle=ink;g.fill()
          g.lineWidth=r*.068;g.strokeStyle='#bda965';g.stroke()
          g.beginPath();g.moveTo(0,-.841*r)
          for(let i=1;i<=12;i++){
             const a=i*PI/6,t=i%2?.339:.842
             g.lineTo(r*t*sin(a),-r*t*cos(a))
          }
          g.fillStyle='#e5cb8e';g.fill();g.strokeStyle='#634731';g.stroke()
          g.beginPath();g.arc(0,0,r*.213,0,2*PI);g.fillStyle='#fff8ba';g.fill()
          g.restore()
       }
       function figure(x,y,scale,i){
          g.save();g.translate(x,y);g.scale(scale,scale);g.lineWidth=1.841
          g.shadowBlur=0
          g.beginPath();g.arc(0,-24,16,0,2*PI);g.fillStyle='#edd08e';g.fill()
          g.strokeStyle='#a77442';g.stroke()
          const robe=new Path2D('M-9 -12 Q-18 -9 -19 6 L-12 9 L-17 43 Q2 51 19 44 L11 9 L18 5 Q15 -7 8 -12Z')
          g.fillStyle=colors[(i*7+1)%colors.length];g.fill(robe)
          g.strokeStyle='#f7db9d';g.stroke(robe)
          for(let s of S){
             g.beginPath();g.moveTo(s*9,-7);g.quadraticCurveTo(s*3,3,s*11,39);g.stroke()
             g.beginPath();g.moveTo(s*11,-4);g.lineTo(0,9);g.stroke()
          }
          g.beginPath();g.ellipse(0,-21,7,10,0,0,2*PI);g.fillStyle='#edd5af';g.fill()
          g.strokeStyle='#552e30';g.stroke()
          g.fillStyle='#743d27';g.fillRect(-3,-22,1.7,1.8);g.fillRect(1,-22,1.7,1.8)
          g.beginPath();g.moveTo(-11,4);g.lineTo(12,-2);g.lineTo(8,17);g.lineTo(-8,18)
          g.fillStyle='#976832';g.fill();g.strokeStyle='#eac371';g.stroke()
          g.restore()
       }
       for(let row=0;row<6;row++)k.phases(function jewels(){
          for(let j=row*8;j<row*8+8;j++)for(let i=0;i<48;i++){
             const x=i*16,y=j*16
             const v=colors[Math.floor(rnd()*colors.length)]
             g.strokeStyle='#171c30';g.lineWidth=1.613;g.fillStyle=v
             g.beginPath();g.moveTo(x,y-8);g.lineTo(x+8,y);g.lineTo(x,y+8);g.lineTo(x-8,y);g.closePath()
             g.fill();g.stroke()
             if((i+j)%3===1){
                g.fillStyle=colors[1+Math.floor(9*rnd())]
                g.fillRect(x+6,y+6,5,5)
             }
          }
       })
       k.phases(function wheel(){
          g.save();g.translate(192,192)
          for(let i=0;i<16;i++){
             g.fillStyle=colors[i%4];g.strokeStyle='#e0bf72';g.lineWidth=2.176
             const petal=new Path2D('M0 -18 Q-45 -85 0 -146 Q45 -86 0 -18Z')
             g.fill(petal);g.stroke(petal)
             jewel(0,-152,18,colors[(i+3)%9])
             jewel(0,-84,11,colors[(i+1)%9])
             if(i%2)figure(0,-94,.423,i)
             g.rotate(PI/8)
          }
          jewel(0,0,33,'#8b212b');g.restore()
       })
       for(let i=0;i<6;i++)k.phases(function lights(){
          const x=(i%4)*192+(i>3?384:0),y=i>3?0:384
          g.save();g.translate(x,y)
          if(i>=4){g.fillStyle='rgba(24,45,125,.687)';g.fillRect(0,0,192,384)}
          g.strokeStyle='#d3a962';g.lineWidth=4.732;g.strokeRect(8,8,176,368)
          g.strokeStyle='#501c2b';g.lineWidth=6.215;g.strokeRect(16,17,160,351)
          for(let j=0;j<3;j++){
             const x=95,y=69+j*119
             g.save();g.translate(x,y)
             g.beginPath();g.ellipse(0,0,50,56,0,0,2*PI);g.fillStyle=i>=4?'#173699':i%2?'#193472':'#225694';g.fill()
             g.strokeStyle='#d7ab60';g.lineWidth=3.316;g.stroke()
             figure(0,0,.978,i+j)
             for(let u of S)jewel(65*u,0,15,colors[(i+j+4)%7])
             g.restore()
          }
          for(let dy=39;dy<375;dy+=44){
             g.fillStyle='#25202a';g.fillRect(4,dy,184,2.167)
          }
          g.restore()
       })
    })
    k.phases(function color(){
       map.needsUpdate=true
       c.glass=new T.MeshBasicMaterial({map,color:new T.Color(1.781,2.231,4.576),side:T.DoubleSide})
       c.glass.userData.stThomas=c.glass.userData.noShadow=true
       c.rose=c.glass.clone();c.rose.color.setRGB(.604,.753,1.772)
       const m=new T.MeshStandardMaterial({map,color:0x817e83,roughness:.348,metalness:.133,side:T.DoubleSide})
       m.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 n=inverseTransformDirection(normal,viewMatrix);
             vec3 r=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
             float v=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
             float drapes=step(.471,fract(atan(r.x,r.z)*8.1));
             vec3 pale=mix(vec3(.094,.131,.177),vec3(.351,.436,.533),smoothstep(.421,.617,r.y));
             outgoingLight=outgoingLight*.794+pale*(.271+.443*v+.126*drapes);
             #include <opaque_fragment>`)
       }
       c.lead=m
    })
 }
function carverSheet(g){
   // Reuse the existing 384 px frieze sheet. Retain the old full-height
   // panel on the upper left. Upper right is the exterior grille seen
   // from Fifth. The windows behind it still light the original interior.
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const oval=(x,y,a,b,c,d=0)=>{g.beginPath();g.ellipse(x,y,a,b,d,0,2*PI);g.fillStyle=c;g.fill()}
   const line=(p,color,size)=>{
      g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])
      g.strokeStyle=color;g.lineWidth=size;g.stroke()
   }
   function relief(p,size){
      const shift=(dy)=>p.map(([x,y])=>[x,y+dy])
      line(shift(1.8),'#50493f',size*1.49);line(p,'#a09586',size);line(shift(-.97),'#ddd0b8',size*.36)
   }
   g.save();g.translate(192,0)
   fill(0,0,192,224,'#202329')
   for(let j=0;j<19;j++)for(let i=0;i<19;i++){
      const fog=.5+.5*cos((j*17+i*93)*43.543)
      const c=fog<.12?'#3a444a':fog<.39?'#252c34':fog<.69?'#2e3436':'#393835'
      fill(1+i*10,1+j*10,9.4,9.4,c)
      fill(1+i*10,1+j*10,8.1,.89,'#535456')
   }
   for(let j=8;j<188;j+=16){
      fill(2,j,188,1.27,'#1b1c1f');fill(2,j-1,188,.7,'#545355')
      fill(j,2,1.09,188,'#202024')
   }
   for(let i=0;i<16;i++){
      const a=i*PI/8
      line([[96,96],[96+92*cos(a),96+92*sin(a)]],'#171819',.83)
   }
   g.restore()

   // Carved narrative panels over the lintel. Group the procession under
   // pointed canopies, with individual drapery folds and light on the trim.
   g.save()
   fill(0,224,384,160,'#aba090')
   g.lineCap='round';g.lineJoin='round'
   for(let i=0;i<4;i++){
      g.save();g.translate(96*i,224)
      fill(1,2,94,110,'#675e51')
      fill(5,7,87,97,'#7a7060')
      for(let s of S){
         relief([[48,6],[48+19*s,13],[48+36*s,26],[48+43*s,41],[48+43*s,107]],5)
         relief([[48+39*s,15],[48+34*s,9],[48+21*s,9],[48+39*s,21]],2)
         oval(48+28*s,31,10,13,'#554c3f')
         relief([[48+21*s,35],[48+21*s,26],[48+28*s,23],[48+35*s,28],[48+35*s,35]],2)
      }
      for(let j=-1;j<=1;j++){
         const x=47+26*j,y=36+Math.abs(j)*12+sin(i*73+j)*4
         g.save();g.translate(x,y);g.scale(.97,(99-y)/62)
         oval(0,35,14,30,'#4c463d')
         oval(0,31,11,26,'#a09686')
         for(let s of S){
            relief([[s*3,9],[s*10,14],[s*9,34],[s*13,60]],4.1)
            relief([[s*10,21],[s*7,27],[s,24]],4)
            relief([[s*4,32],[s*3,47],[s*5,57]],2.3)
         }
         oval(0,.8,9.4,10.1,'#d7cab3');oval(0,1.6,8.6,9.2,'#7f725e')
         oval(.6,3.1,6.4,8.7,'#b8aa96')
         relief([[-4,2],[.4,2],[.4,5]],1.5);line([[1,2],[4,2]],'#594d41',.89)
         g.restore()
      }
      for(let j=0;j<3;j++)fill(2,101+4*j,92,2.6,['#605647','#baa996','#ddd4c0'][j])
      g.restore()
   }
   fill(0,339,384,45,'#a99b86')
   for(let i of [0,1])fill(0,341+i*37,384,2,'#5e5447')
   g.font='bold 19px Georgia';g.textAlign='center';g.textBaseline='middle'
   for(const [x,words] of [[82,'My house shall be called'],[302,'of all nations the house of prayer']]){
      g.fillStyle='#e9dbc3';g.fillText(words,x,363,152)
      g.fillStyle='#392f27';g.fillText(words,x,361,152)
   }
   g.restore()
}
 function details(k,c){
    if(c.plaque)return
    const {T}=k
    const reg=(map,lit=1)=>new T.MeshBasicMaterial({map,side:T.DoubleSide,color:new T.Color(lit,lit,lit)})
    const map=k.tex(512,256,(g,w,h)=>{
       g.fillStyle='#1d2025';g.fillRect(0,0,w,h)
       g.textAlign='center';g.textBaseline='middle'
       for(let j=0;j<2;j++){
          const x=j*256
          g.fillStyle='#efe9d6';g.font='bold 12px Georgia'
          g.fillText('S A I N T   T H O M A S   C H U R C H',x+128,22,218)
          g.fillStyle='#93908a';g.fillRect(x+16,34,224,1)
          for(let i=0;i<2;i++){
             const u=x+13+i*117
             g.fillStyle=j===0?'#d1cfbf':i?'#2c3738':'#412b21'
             g.fillRect(u,45,111,197)
             g.fillStyle=j===0?'#544d42':'#ddbf76'
             g.font='bold 12px Georgia'
             g.fillText([['Worship','Visitors'],['Music','Choral Evensong']][j][i],u+54,67,101)
             g.fillStyle=j===0?'#77736b':'#ddd2c5'
             if(j){
                for(let a=0;a<8;a++){
                   g.fillStyle=['#71372e','#624232','#284342','#191c22'][a%4]
                   g.fillRect(u+3+a*13,87+a%3*4,11,89)
                }
                g.strokeStyle='#c09951';g.lineWidth=3;g.beginPath();g.arc(u+54,133,32,0,2*PI);g.stroke()
                for(let a=0;a<12;a++){
                   g.save();g.translate(u+54,133);g.rotate(a*PI/6)
                   g.fillStyle='#d6ba77';g.fillRect(-.745,0,1.49,32);g.restore()
                }
                g.font='9px Georgia';g.fillStyle='#ede6d0';g.fillText('FIFTH AVENUE',u+54,212)
             }else for(let t=0;t<21;t++){
                g.fillRect(u+11,88+t*6,89-(t*37%26),1.779)
             }
          }
       }
    })
    c.plaque=reg(map,.847)
    c.flag=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.871,map:k.tex(384,448,(g,w,h)=>{
       g.fillStyle='#f2ede6';g.fillRect(0,0,w,h)
       g.fillStyle='#a41f36'
       for(let i=0;i<13;i+=2)g.fillRect(0,i*224/13,w,224/13)
       g.fillRect(132,224,36,224);g.fillRect(0,317,w,37)
       g.fillStyle='#1d315f';g.fillRect(0,0,159,224*7/13)
       g.fillStyle='#437fab';g.fillRect(0,224,132,93)
       g.fillStyle='#fff2db'
       for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
          const x=12+27*i+13*(j%2),y=11.5+12.111*j
          g.beginPath()
          for(let t=0;t<10;t++){
             const a=t*PI/5-H,r=t%2?2.713:5.734
             g.lineTo(x+r*cos(a),y+r*sin(a))
          }
          g.fill()
       }
       for(let i=-2;i<=2;i++)for(let s of S){
          let x=66+23*i,y=270+16*i*s
          g.fillRect(x-2,y-7,4,14);g.fillRect(x-7,y-2,14,4)
       }
    })})
    const stone=k.tex(384,384,(g,w,h)=>{
       g.save();g.beginPath();g.rect(0,0,192,224);g.clip();g.scale(.5,224/384)
       g.fillStyle='#938778';g.fillRect(0,0,w,h)
       function path(d,t){
          g.lineCap='round';g.lineJoin='round'
          const p=new Path2D(d)
          for(let [y,n,ink] of [[3,1.43,'#6d675f'],[1,1,'#aea9a1'],[-2,.417,'#e5ded0']]){
             g.save();g.translate(0,y)
             g.lineWidth=n*t;g.strokeStyle=ink;g.stroke(p)
             g.restore()
          }
       }
       g.save();g.translate(192,193)
       for(let s of S){
          g.save();g.scale(s,1)
          path('M3 180 C34 152 13 11 30 -67 Q28 -138 13 -187',8)
          path('M29 -97 Q48 -27 93 -33 Q136 -39 131 -93 Q102 -147 77 -106 Q65 -78 99 -76',12)
          path('M71 184 L71 82 Q70 44 118 21 Q162 43 160 83 L160 184',12)
          path('M97 181 L97 117 Q97 102 119 93 Q133 98 133 121 L133 181',8)
          path('M52 182 Q48 13 121 5 Q181 19 181 183',8)
          path('M50 -187 Q41 -140 104 -156 Q175 -169 172 -99 Q167 -15 158 -4',10)
          for(let j=0;j<7;j++){
             g.save();g.translate(20,j*43-135)
             path('M-9 14 Q-21 -19 0 -18 Q17 -18 14 4 Q7 16 0 2',4.9)
             g.restore()
          }
          g.restore()
       }
       g.restore()
       g.restore()
       carverSheet(g)
    })
    c.frieze=new T.MeshStandardMaterial({map:stone,color:0xf7f1eb,side:T.DoubleSide})
    c.inlay=reg(k.tex(384,384,(g,w,h)=>{
       g.translate(192,192)
       g.fillStyle='#625b4b';g.fillRect(-192,-192,384,384)
       const colors=['#af8d48','#38455a','#96513b','#aa9a71','#354d47']
       for(let j=1;j<13;j++){
          const count=j*12
          for(let i=0;i<count;i++){
             g.rotate(PI*2/count);g.fillStyle=colors[(i+3*j)%5]
             g.fillRect(-3.41,j*14.71,6.826,13.563)
          }
       }
       g.fillStyle='#315972';g.beginPath();g.arc(0,0,118,0,PI*2);g.fill()
       g.save()
       for(let i=-2;i<=2;i++){
          g.strokeStyle='#ac925d';g.lineWidth=1.871
          g.beginPath();g.ellipse(0,0,41+35*abs(i),118,0,0,2*PI);g.stroke()
          g.beginPath();g.ellipse(0,0,118,38+35*abs(i),0,0,2*PI);g.stroke()
       }
       g.restore();g.fillStyle='#d9ba78'
       g.fillRect(-11,-131,22,262);g.fillRect(-83,-71,166,21)
       g.globalAlpha=.25
       for(let j=-192;j<191;j+=4){
          g.fillStyle='#140f0f';g.fillRect(j,-192,1,384);g.fillRect(-192,j,384,1)
       }
    }),.736)
    c.inlay.userData.stThomas=c.inlay.userData.noShadow=true
 }
 function carving(k,c){
    if(c.filigree)return
    const {T}=k
    const sheet=k.tex(256,256,(g,w,h)=>{
       g.fillStyle='#716658';g.fillRect(0,0,w,h)
       function emboss(p,r){
          const shape=new Path2D(p)
          for(let [x,y,a,color] of [[3,5,1.511,'#544f4b'],[-2,1,1.081,'#aca89d'],[-2,-2,.537,'#dfdacd']]){
             g.save();g.translate(x,y);g.lineWidth=a*r;g.strokeStyle=color
             g.stroke(shape);g.restore()
          }
       }
       g.lineJoin='round';g.lineCap='round'
       emboss('M-3 13 L260 13 M-3 245 L260 245',12)
       g.translate(128,128)
       for(let j=0;j<4;j++){
          g.rotate(H)
          emboss('M0 -7 C-31 -27 -51 -52 -37 -88 C-15 -109 16 -86 4 -65 Q-8 -55 -19 -71',12)
          emboss('M-37 -88 Q-53 -120 -82 -91 Q-92 -63 -65 -62 Q-48 -64 -56 -79',9)
          emboss('M3 -22 Q13 -58 44 -52 Q47 -28 36 -17 Q27 -6 3 -22',8)
          emboss('M-14 -5 L2 -24 L17 -1',7)
       }
       g.beginPath();g.arc(0,0,13,0,2*PI);g.fillStyle='#f0ebda';g.fill()
    })
    sheet.wrapS=T.RepeatWrapping
    c.filigree=new T.MeshStandardMaterial({color:0xeeeae4,map:sheet,bumpMap:sheet,bumpScale:.016,
       roughness:.851,side:T.DoubleSide})
 }
 function fabric(k,b,lod){
    const {T,box:B,plane:P,rod:R,group:G,sphere:E}=k
    const c=k.shared.saintThomas||={},fine=lod===0,far=lod>=2
    const IVORY=0xe2ded4,CUT=0xc6c1b6,SHADE=0x918e86,DARK=0x4b4a49
    const SOOT=0x1e1c1a,WOOD=0x4e3423,DOVE=0xd1cec9,BRASS=0xb39156,IRON=0x393a38,COPPER=0x698076
    const DEPTH=0x24282e,LEAD=0x595d60,CHALK=0xf0eadf,TRIM=0xaba698
    const shapes=new Map(),M=new T.Matrix4()
    function mesh(p,idx,uv){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.setIndex(idx);g.computeVertexNormals()
       return g
    }
    function patch(p,m){
       k.add(mesh(p.flat(),p.length===3?[0,1,2]:[0,1,2,2,3,0]),m)
    }
    function sheet(points,z,m,uv){
       let s=points.map(([x,y])=>new T.Vector2(x,y))
       const idx=T.ShapeUtils.triangulateShape(s,[]).flat()
       k.add(mesh(points.flatMap(([x,y])=>[x,y,z]),idx,uv),m)
    }
    function image(x,y,z,w,h,u,v,U,V,m){
       const a=x-w*.5,b=x+w*.5,f=y-h*.5,t=y+h*.5
       k.add(mesh([a,f,z,b,f,z,b,t,z,a,t,z],[0,1,2,2,3,0],[u,v,U,v,U,V,u,V]),m)
    }
    function cone(x,y,z,r,h,m,n=6){
       let key='cone:'+n
       if(!shapes.has(key))shapes.set(key,new T.ConeGeometry(1,1,n))
       k.add(shapes.get(key),m,M.makeScale(r,h,r).setPosition(x,y+h*.5,z))
    }
    function ring(x,y,z,r,t,m,n=13){
       const key='loop:'+n+':'+r+':'+t
       if(!shapes.has(key))shapes.set(key,new T.TorusGeometry(r,t,4,n))
       k.add(shapes.get(key),m,M.makeTranslation(x,y,z))
    }
    function beam(x,y,X,Y,z,r,d,m){
       B((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y)+.002,r,d,m,0,0,atan2(Y-y,X-x))
    }
    function mould(line,w,m,n=4){
       const p=[],idx=[]
       let previous=null
       for(let i=0;i<line.length;i++){
          const q=new T.Vector3(...line[i])
          const tangent=new T.Vector3(...line[min(i+1,line.length-1)])
             .sub(new T.Vector3(...line[max(0,i-1)])).normalize()
          const up=previous||new T.Vector3(0,0,1)
          if(abs(tangent.dot(up))>.968)up.set(0,1,0)
          const a=new T.Vector3().crossVectors(tangent,up).normalize()
          const d=new T.Vector3().crossVectors(a,tangent).normalize()
          previous=d
          for(let j=0;j<n;j++){
             let u=w*cos(j*PI*2/n),v=w*sin(j*PI*2/n)
             p.push(q.x+u*a.x+v*d.x,q.y+u*a.y+v*d.y,q.z+u*a.z+v*d.z)
             if(i){
                let l=i*n+j,r=i*n+(j+1)%n
                idx.push(l-n,l,r,r,r-n,l-n)
             }
          }
       }
       k.add(mesh(p,idx),m)
    }
    function arch(x,y,w,h,n=fine?6:4){
       const line=[]
       for(let i=-n;i<=n;i++){
          const u=sin(H*i/n)
          line.push([x+u*w*.5,y+h*Math.sqrt(max(0,(1-abs(u))*(1+.389*abs(u))))])
       }
       return line
    }
    function arc(x,y,z,w,h,r,m,n=fine?6:4){
       mould(arch(x,y,w,h,n).map(([u,v])=>[u,v,z]),r,m)
    }
    function recess(x,y,z,w,rise,top,back,m,n=fine?8:4){
       const line=arch(x,y,w,rise,n)
       for(let i=1;i<line.length;i++){
          const [u,v]=line[i-1],[q,h]=line[i]
          if(z!==back)patch([[u,v,z],[q,h,z],[q,h,back],[u,v,back]],m)
          patch([[u,v,z],[q,h,z],[q,top,z],[u,top,z]],m)
          if(z!==back)patch([[u,top,back],[q,top,back],[q,h,back],[u,v,back]],m)
       }
    }
    function light(x,y,z,w,h,i,interior=false){
       const rise=min(h*.518,w*.656)
       const points=[[x-w*.5,y],[x+w*.5,y],...arch(x,y+h-rise,w,rise,5).reverse()]
       const l=i>=4?384+(i-4)*192:i*192,t=i>=4?0:384
       const uv=points.flatMap(([u,v])=>[(l+3+186*((u-x)/w+.5))/768,1-(t+381-378*(v-y)/h)/768])
       sheet(points,z,interior?c.glass:c.lead,uv)
    }
    function head(x,y,z,w,h,m,mode=0){
       const n=fine?8:5
       const key='figure:'+n+':'+mode
       if(!shapes.has(key)){
          const p=[],idx=[]
          const body=[[.013,.461,.351],[.23,.388,.32],[.484,.282,.304],[.686,.457,.289],
             [.749,.361,.297],[.773,.122,.118],[.804,.155,.182],[.872,.192,.237],[.963,.161,.155],[1,.029,.027]]
          for(let [j,[v,r,d]] of body.entries())for(let i=0;i<n;i++){
             const angle=PI*2*i/n
             const fold=j<6&&i%2?.782:1
             p.push(sin(angle)*r*fold+sin(mode*.77)*v*.081,v,cos(angle)*d*fold+(j>5?.099:.007))
             if(j){
                let l=j*n+i,q=j*n+(i+1)%n
                idx.push(l-n,q-n,q,q,l,l-n)
             }
          }
          shapes.set(key,mesh(p,idx))
       }
       k.add(shapes.get(key),m,M.makeScale(w,h,w).setPosition(x,y,z))
       if(!fine||h<1.21)return
       for(let s of S){
          const u=x+s*w*.362
          R(u,y+.634*h,z+.049*w,u,y+h*.507,z+w*.32,w*.112,m,5)
          R(u,y+.509*h,z+.321*w,x+s*w*.117,y+h*(mode===2&&s<0?.689:.559),z+w*.383,w*.099,m,5)
       }
       if(mode===1)B(x+w*.039,y+h*.599,z+w*.393,w*.386,h*.15,w*.081,m)
    }
    function stonework(){
       axes(k,b,c)
       c.ashlar??=outer(k,c)
       c.carved??=outer(k,c,1)
       c.grey??=outer(k,c,2)
       c.zinc??=outer(k,c,3)
    }

    // Continuous mouldings built as ruled surfaces. Masons turn each
    // profile through the spring, then run the same order down to its base.
    const tall=!k.eco
    const mortar=0x796e60,groove=0x544c42,honey=0xc9bca8,lip=0xddd4c4
    function relief(u,v,z,w,h){
       image(u,v,z,w,h,2/384,163/384,190/384,382/384,c.frieze)
    }
    function faced(u,v,z,w,h,y0,y1,x0=2,x1=382){
       image(u,v,z,w,h,x0/384,1-y1/384,x1/384,1-y0/384,c.frieze)
    }
    function sprig(x,y,z,w,l,a,stone){
       // A raised midrib divides three unevenly lobed leaves. The small
       // hooked side lobes follow the direction of the arch, not world up.
       const g='sprig'
       if(!shapes.has(g)){
          const q=[[-.49,0],[-.23,-.26],[.018,-.51],[.217,-.447],[.128,-.204],
             [.41,-.16],[.5,.026],[.313,.158],[.081,.19],[.168,.462],[-.037,.467],[-.211,.213]]
          const p=[-.126,0,.392,.214,.013,.339],idx=[]
          for(let i=0;i<q.length;i++){
             const [X,Y]=q[i]
             p.push(X,Y,i%3===2?.156:.013)
             const j=i>=4&&i<8?1:0
             idx.push(i+2,(i+1)%q.length+2,j)
          }
          idx.push(6,1,0,10,0,1)
          shapes.set(g,mesh(p,idx))
       }
       k.add(shapes.get(g),stone,M.makeRotationZ(a).scale(stamp.set(w,l,l*.786)).setPosition(x,y,z))
    }
    const stamp=new T.Vector3()
    // The small mouldings terminate in stone and need no hidden end
    // faces. Reuse an open sleeve at all the shaft and capital heights.
    const up=new T.Vector3(0,1,0),axis=new T.Vector3()
    function spindle(x,y,z,X,Y,Z,r,mat,sides=5){
       const id='shaft:'+sides
       if(!shapes.has(id))shapes.set(id,new T.CylinderGeometry(1,1,1,sides,1,true))
       const len=axis.set(X-x,Y-y,Z-z).length()
       if(len<.001)return
       M.makeRotationFromQuaternion(pivot.setFromUnitVectors(up,axis.normalize()))
       k.add(shapes.get(id),mat,M.scale(stamp.set(r,len,r)).setPosition((x+X)*.5,(y+Y)*.5,(z+Z)*.5))
    }
    const pivot=new T.Quaternion()
    function cutOrders(throat,n){
       const track=(u,depth)=>{
          const [w,y,r,z]=throat(5*u)
          return [[-w*.5,.141,z+depth],...arch(0,y,w,r,n).map(([x,v])=>[x,v,z+depth]),[w*.5,.141,z+depth]]
       }
       let last=track(-.084,-.177)
       function seam(t,d,m){
          const run=track(t,d),p=[],idx=[],uv=[]
          let a=0
          for(let j=0;j<run.length;j++){
             const [x,y,z]=run[j]
             if(j>0)a+=hypot(x-run[j-1][0],y-run[j-1][1])/.413
             p.push(...last[j],x,y,z);uv.push(a,.016,a,.984)
             if(j)idx.push(2*j-2,2*j-1,2*j+1,2*j+1,2*j,2*j-2)
          }
          k.add(mesh(p,idx,uv),m)
          last=run
       }
       seam(-.076,.096,c.grey);seam(-.031,.132,c.carved)
       seam(-.018,.023,groove)
       for(let row=0;row<5;row++){
          const t=row*.2,rich=row%2===0
          // Under-cut throat, outward bevel, bead and the carved face.
          seam(t,-.029,c.grey)
          seam(t+.029,.059,c.carved)
          seam(t+.051,.036,mortar)
          seam(t+.063,-.038,groove)
          seam(t+.087,.049,c.grey)
          seam(t+.178,.103,rich?c.filigree:c.carved)
          seam(t+.186,-.041,c.grey)
          if(row<4)seam(t+.192,-.046,groove)
          const line=track(t+.027,.092).slice(1,-1)
          mould(line,.052,c.carved,4)
          const [w,y,h,z]=throat((t+.132)*5)
          if(!rich)arc(0,y,z+.082,w,h,.096,c.carved,n)
          for(let s of S){
             const x=s*w*.5
             // Clustered jambs and separate foliate capitals follow
             // the splay. Different drops keep the spring line legible.
             spindle(x,.248,z+.075,x,y-.239,z+.075,.094,c.carved,tall?8:6)
             const X=s*(w*.5+.126),Z=z+.306
             spindle(X,.146,Z,X,y+.114,Z,.045,c.grey,5)
             for(let [Y,d,r,m]of [[.009,.24,.153,c.grey],[.231,.264,.124,c.carved],[.447,.092,.145,CUT],
                [y-.376,.119,.116,c.grey],[y-.275,.176,.148,c.carved],[y-.112,.077,.172,CUT]]){
                R(x,Y,z+.072,x,Y+d,z+.072,r,m,tall?6:5)
             }
             sprig(x-.037*s,y-.181,z+.22,.235,.168,H+s*.23,c.carved)
          }
          if(rich){
             // Projecting carved bosses pick up the sun over the
             // vine strip. Alternate their pitch across the crown.
             const count=row===0?29:row===2?25:17
             const bend=u=>.5*w*u,up=u=>y+h*Math.sqrt(max(0,(1-abs(u))*(1+.389*abs(u))))
             for(let i=0;i<count;i++){
                if(!tall&&row===4)break
                const u=sin(PI*((i+.5)/count-.5)),a=atan2(up(u+.002)-up(u-.002),bend(u+.002)-bend(u-.002))
                sprig(bend(u),up(u),z+.131,(i%2?.256:.309),row===0?.193:.168,a+(i%2?.44:-.36),
                   i%3===1?TRIM:c.carved)
             }
          }
       }
       seam(1,-.009,mortar)
       // Two jamb figures sit between the larger outer shafts.
       for(const s of S){
          B(s*4.173,2.067,-2.172,1.442,4.328,1.052,c.ashlar)
          G(3.995*s,0,-.171,-s*.865,()=>niche(0,1.313,0,.622,2.777,s+2))
       }
    }

    // Folded chasubles, hood, hands and attributes. Carve these in
    // local coordinates at the jambs and in the two figures' galleries.
    function statuette(x,y,z,w,h,id,hero=false){
       const near=hero||tall&&y<10,n=near?14:9
       const robe=id%3===0?0xc6bca9:id%3===1?0xd3c8b4:0xc3baab
       const pale=id%2?0xdcd1bb:0xe0d5be,patina=0x918475
       const hand=id%2?1:-1,dx=.046*sin(id*3.432)
       const point=(u,v,d)=>[x+w*u,y+h*v,z+w*d]
       function small(u,v,d,a,b,q,m){
          const name='alabaster'
          if(!shapes.has(name))shapes.set(name,new T.SphereGeometry(1,6,3))
          k.add(shapes.get(name),m,M.makeScale(w*a,h*b,w*q).setPosition(...point(u,v,d)))
       }
       const shaft=(a,b,r,m,sides=5)=>spindle(...point(...a),...point(...b),w*r,m,sides)
       const form=(rows,m,fold=0)=>{
          const p=[],idx=[]
          for(let i=0;i<rows.length;i++){
             const [v,r,d,a,lift=0]=rows[i]
             for(let j=0;j<n;j++){
                const angle=2*PI*j/n+.081*sin(id+v*3)
                const u=sin(angle),q=cos(angle)
                const crease=fold*(1-v*.9)*sin(angle*(n/2-1)+.45*hand+v*1.4)
                p.push(...point(a+u*r*(1+crease),v+.019*crease,lift+d*q*(1+crease)))
                if(i){
                   const b=i*n+j,t=i*n+(j+1)%n
                   idx.push(b-n,t-n,t,t,b,b-n)
                }
             }
          }
          k.add(mesh(p,idx),m)
       }
       form([[.018,.351,.249,-dx],[.055,.389,.258,-dx],
          [.218,.322,.244,.009],[.491,.273,.221,dx],
          [.581,.297,.236,.004],[.733,.388,.23,-dx],
          [.792,.338,.214,-dx],[.818,.147,.136,0]],robe,.276)
       // The stole drops towards the hands and then splits in the folds.
       for(let s of S){
          const u=s*.34-dx
          shaft([s*.137,.795,.057],[s*.216,.547,.213],.032,pale)
          shaft([u,.751,.018],[s*.351,.556,.104],.106,robe)
          shaft([s*.359,.568,.108],[s*.117,.654+hand*s*.048,.283],.091,pale)
          small(s*.093,.661+hand*s*.042,.305,.067,.036,.064,robe)
          if(near){
             shaft([s*.114,.515,.205],[s*.194,.047,.243],.022,pale,4)
             shaft([s*.135,.543,.201],[s*.254,.041,.199],.013,patina,4)
             small(s*.143,.021,.163,.124,.025,.134,patina)
          }
       }
       // A shallow halo is detached from the arch around it. Its rim
       // and the coif catch the light over a recessed, planar face.
       if(near)ring(...point(0,.894,-.057),w*.241,w*.034,patina,11)
       small(dx,.909,-.004,.191,.098,.182,id%3===0?0x9b917e:0xb3a998)
       small(dx,.896,.105,.154,.074,.142,pale)
       if(near){
          for(let s of S){
             shaft([dx+s*.021,.915,.235],[dx+s*.101,.914,.201],.021,TRIM,4)
             shaft([dx+s*.026,.906,.236],[dx+s*.104,.906,.201],.014,groove,4)
             shaft([dx+s*.118,.949,.152],[dx+s*.139,.849,.068],.051,patina)
          }
          shaft([dx,.917,.23],[dx,.881,.277],.031,honey)
          shaft([dx-.049,.861,.219],[dx+.052,.861,.218],.011,groove,4)
          if(id%3!==1)shaft([dx,.843,.147],[dx+.014,.795,.187],.068,patina)
       }
       if(hero){
          shaft([-.315,.089,.241],[.199,1.121,.292],.021,patina,6)
          cone(...point(.201,1.113,.29),w*.055,h*.064,honey)
          B(...point(.155,.619,.304),w*.279,h*.136,w*.067,honey,.187,0,.151)
          B(...point(.156,.622,.353),w*.184,h*.087,w*.034,patina,.187,0,.151)
          B(...point(.154,.622,.378),w*.041,h*.056,w*.019,pale)
          B(...point(.154,.63,.384),w*.122,h*.014,w*.023,pale)
       }else if(id%2){
          B(...point(-.037,.658,.35),w*.311,h*.098,w*.056,honey,.105,0,-.168)
       }else shaft([-.283,.333,.244],[.193,.837,.313],.024,honey,5)
    }
    function niche(x,y,z,w,h,id,hero=false){
       const stem=w*.452,low=y+.104*h,high=y+.848*h
       const cove=hero?.318:.196
       B(x,y+.442*h,z-.083*w,w*.921,h*.834,w*.198,0x6a6257)
       B(x,y+.052*h,z+.144*w,w*1.091,.105*h,.731*w,c.carved)
       B(x,low-.004,z+.192*w,w*.992,.041*h,.676*w,TRIM)
       const top=high-.132*h
       B(x,high+.006*h,z+.161*w,w*1.123,h*.043,w*.674,c.carved)
       for(let s of S){
          const u=x+s*stem
          spindle(u,low,z+.231*w,u,top+.096,z+.231*w,.044*w,c.carved,5)
          spindle(u,low+.034,z+.132*w,u,top+.064,z+.132*w,.081*w,mortar,5)
          B(u,top+.029,z+.277*w,.147*w,.042*h,.223*w,CUT)
          cone(u,high-.026*h,z+.274*w,.116*w,.168*h,c.carved,5)
       }
       arc(x,top,z+w*.354,w*.892,.128*h,.053*w,c.carved,4)
       // Canted projecting cusps give each canopy a dark soffit.
       arc(x,top-.018,z+.418*w,w*.871,.108*h,.024*w,groove,4)
       for(let j=-1;j<=1;j++){
          const u=x+w*j*.307
          B(u,high+.047*h,z+.371*w,.094*w,.129*h,.146*w,TRIM)
          cone(u,high+.058*h,z+.345*w,.141*w,h*(j?.089:.142),c.carved,5)
          sprig(u,high+.022*h,z+.519*w,.193*w,.216*w,H,c.carved)
       }
       statuette(x,low+.022*h,z+cove*w,.887*w,.651*h,id,hero)
    }

    function shallowHead(x){
       const w=2.527,y=2.941,z=-1.573
       const crown=(a,b)=>{
          const pts=[]
          for(let j=-10;j<=10;j++){
             const u=sin(j*PI/20)
             pts.push([x+.5*u*a,y+b*(1-.438*abs(u))*Math.sqrt(max(0,1-u*u))])
          }
          return pts
       }
       const edge=crown(w,.538)
       for(let i=1;i<edge.length;i++){
          const [a,b]=edge[i-1],[u,v]=edge[i]
          patch([[a,b,z],[u,v,z],[u,3.841,z],[a,3.841,z]],c.carved)
          patch([[a,b,z],[u,v,z],[u,v,z-.238],[a,b,z-.238]],c.grey)
       }
       for(let t of [0,.074,.197]){
          mould(crown(w+t,.567+t).map(([a,b])=>[a,b,z+.038+t*.387]),t?.041:.057,t===0?groove:t>.1?lip:honey,4)
       }
       for(let s of S){
          const u=x+s*1.061
          sprig(u,3.624,-1.397,.213,.248,s*.506,c.carved)
          for(let i=0;i<2;i++){
             const v=x+s*(1.285+i*.082)
             R(v,.141,-1.496-.023*i,v,y,-1.496-.023*i,.038,i?c.grey:honey,7)
             R(v,2.808,-1.489-.012*i,v,y+.033,-1.489-.012*i,.066,c.carved,7)
          }
       }
    }
    function grille(x,y,z,w,h){
       const rise=w*.615
       const pts=[[x-w*.5,y],[x+w*.5,y],...arch(x,y+h-rise,w,rise,5).reverse()]
       const uv=pts.flatMap(([u,v])=>[(288+181*(u-x)/w)/384,1-(187-181*(v-y)/h)/384])
       sheet(pts,z,c.frieze,uv)
       arc(x,y+h-rise,z+.036,w+.036,rise+.047,.052,c.carved,5)
       for(let s of S)B(x+s*(w*.5+.023),y+(h-rise)*.5,z+.051,.057,h-rise+.031,.096,CUT)
       for(let t of [.304,.73])B(x,y+h*t,z+.015,w,.029,.025,DARK)
       if(h>1.16)B(x,y+h*.486,z+.028,.019,h*.946,.023,LEAD)
    }
    function sculptedLintel(){
       for(let s of S)shallowHead(s*1.809)
       // Above the two lower Tudor arches, a cut inscription and an
       // eight-scene strip flanked by decorated stone stops.
       for(let [y,z,h,w,m]of [[3.783,-1.336,.106,6.093,c.grey],
          [3.859,-1.323,.066,6.155,c.carved],[3.996,-1.218,.232,6.117,c.carved],
          [4.171,-1.225,.114,6.397,TRIM],[4.258,-1.167,.061,6.454,c.carved],
          [5.205,-1.298,.117,6.228,c.carved],[5.297,-1.339,.054,6.294,honey]]){
          B(0,y,z,w,h,.318,m)
       }
       faced(0,3.991,-1.047,6.041,.217,341,382)
       for(let j=0;j<8;j++){
          const x=(j-3.5)*.746,i=j%4
          faced(x,4.736,-1.284,.741,.856,226,333,96*i+2,96*i+94)
          B(x-.371,4.722,-1.248,.047,.881,.131,c.carved)
          B(x,4.369,-1.249,.682,.051,.102,CUT)
          for(let s of S)beam(x+s*.004,5.141,x+s*.309,4.988,-1.226+s*.007,.061,.101,c.carved)
          if(tall){
             for(let i=-1;i<=1;i+=2){
                const y=4.638+.062*cos(i*2.489+j*1.466)
                spindle(x+i*.181,4.431,-1.243,x+i*.167,y,-1.185,.061,CUT,5)
                R(x+i*.167,y,-1.185,x+i*.167,y+.083,-1.18,.043,honey,5)
             }
          }
       }
       for(let s of S){
          const x=s*3.115
          B(x,4.715,-1.233,.21,.874,.318,c.grey)
          R(x,4.216,-1.002,x,5.349,-1.002,.061,CUT,7)
          cone(x,5.279,-.996,.144,.331,c.carved,5)
          for(let j=0;j<6;j++)sprig(x,4.409+j*.129,-.934,.111,.104,H,c.carved)
       }
       // Three recessed niches alternate with dark iron lancets.
       // The tall center canopy meets the inner point of the archivolt.
       for(let s of S){
          grille(s*.856,5.327,-1.498,.531,1.731)
          grille(s*2.361,5.349,-1.496,.463,.986)
          niche(1.59*s,5.268,-1.42,.731,1.948,s+1)
          for(let [u,top] of [[.528,7.721],[1.217,7.029],[2.023,6.413],[2.693,5.941]]){
             B(s*u,(top+5.246)*.5,-1.372,.081,top-5.246,.199,c.carved)
             B(s*u,top-.051,-1.298,.134,.073,.172,TRIM)
             cone(s*u,top,-1.326,.091,.354,c.carved,5)
          }
       }
       niche(0,5.24,-1.404,.828,2.849,3)
       niche(0,.742,-.92,.896,3.031,2,true)
    }
    function saintsGallery(){
       // Stepped benches support the line of principal statues below
       // the rose. Dark lancets and deep cavities give it its silhouette.
       B(0,13.189,.287,10.054,4.448,.397,c.grey)
       B(0,11.134,.501,9.909,.234,.246,c.carved)
       B(0,15.682,.281,10.203,.131,.713,TRIM)
       for(let s of S){
          for(let [j,x] of [1.569,2.988,4.371].entries()){
             const h=[3.852,3.623,3.711][j]
             niche(s*x,11.637,.567,.874,h,5+j+s)
             const u=s*[.831,2.277,3.687][j]
             grille(u,11.733,.527,.437,2.946)
             B(u,14.813,.611,.544,.138,.279,c.carved)
             cone(u,14.879,.596,.179,.676,c.carved,5)
             relief(s*x,11.454,.661,.974,.548)
          }
          for(let j=0;j<4;j++){
             const u=s*(.597+j*1.426)
             R(u,11.017,.651,u,14.622,.651,.062,c.carved,5)
             sprig(u,11.313,.715,.227,.219,H,c.carved)
          }
          for(let j=0;j<4;j++){
             const u=s*(1.28+j*1.027),low=archY(u)+.461
             if(low>10.746)continue
             const h=10.927-low
             relief(u,low+h*.5,.463,.961,h)
             for(let t of S)B(u+t*.46,low+h*.5,.496,.079,h+.117,.201,c.carved)
             arc(u,10.364,.509,.826,.521,.059,c.carved,5)
             if(j>1)ring(u,10.176,.524,.158,.038,honey,9)
          }
       }
       niche(0,10.886,.597,1.176,4.912,11)
       function archY(x){
          const u=abs(x)/4.532
          return 5.027+5.823*Math.sqrt(max(0,(1-u)*(1+.389*u)))
       }
    }
    function roseRebate(r){
       // Outer reveal only. The interior rose and its glass are unchanged.
       const n=tall?48:36
       for(const [lo,hi,z,m] of [[.984,1.107,.008,groove],[1.095,1.212,.047,mortar]]){
          const g=new T.RingGeometry(lo*r,hi*r,n)
          k.add(g,m,M.makeTranslation(0,0,z))
       }
       ring(0,0,.192,r*1.039,.079,mortar,n)
       for(let j=0;j<16;j++){
          const a=j*PI/8,u=cos(a),v=sin(a)
          beam(.171*u,.171*v,r*u,r*v,.039,.044,.053,0x282929)
          if(j%2===0)sprig(r*1.072*u,r*1.072*v,.361,.289,.333,a,c.carved)
       }
    }
    function carvingDetail(){
       // Water tables turn into the deep reveals of the east buttresses.
       // Keep the climbing surface and the bulletin cases clear.
       for(let s of S){
          const x=5.894*s
          for(let [y,w,z] of [[1.037,3.066,3.174],[4.477,2.877,2.921],[9.186,2.53,2.442],[14.163,2.052,1.638]]){
             B(x,y-.273,z+.02,w-.022,.055,.078,c.grey)
             B(x,y-.214,z+.055,w+.036,.062,.192,c.carved)
             B(x,y+.187,z-.072,w-.02,.214,.384,CUT,0,-.461)
             for(const d of S){
                B(x+d*(w*.5+.029),y-.251,z*.5,.071,.078,z+.142,c.grey)
                B(x+d*(w*.5+.039),y-.191,z*.5,.085,.056,z+.174,honey)
             }
          }
          const u=x-s*1.099
          B(u,6.697,2.46,.149,3.918,.184,c.carved)
          R(u,4.689,2.593,u,8.957,2.593,.067,CUT,6)
          for(let i=0;i<3;i++){
             const u=x+(i-1)*.211
             B(u,13.493,1.809,.079,2.566,.128,c.carved)
             pinnacle(u,14.766,1.816,.126,i===1?1.216:.976)
          }
          const x0=s*5.973
          B(x0,7.214,2.491,.251,.433,.093,LEAD)
          R(x0,7.076,2.505,x0+s*.216,8.314,3.263,.037,IRON,6)
          for(let a of S)for(let d of S)R(x0+.082*a,7.214+.159*d,2.532,x0+.082*a,7.214+.159*d,2.569,.026,TRIM,6)
       }
    }

    function staircase(){
       // A broad, split stone climb between the flanking bulletin cases.
       B(0,-1.78,-FIFTH+.174,8.811,.342,.367,c.grey)
       for(let [x,w,n,run,h] of [[0,8.654,10,TREAD,DROP],[9.231,3.261,11,.308,.169],[-9.303,3.651,10,.34,.154]]){
          for(let i=0;i<n;i++){
             const v=(i+1-n)*h,d=FIFTH+run*(i+.5)
             B(x,v-.227,-d,w,.454,run,c.grey)
             if(fine){
                B(x,v-.034,-d+run*.451,w+.031,.06,.091,CUT)
                B(x,v-.089,-d+run*.501,w-.043,.021,.029,SHADE)
             }
          }
          const d=FIFTH+n*run
          B(x,-.421,-(2.713+d)*.5,w,.842,2.713-d,c.grey)
       }
       for(let u of [-4.073,0,4.073]){
          R(u,.924,.117,u,-.537,3.262,.037,IRON,7)
          R(u,.934,-.342,u,.931,.115,.037,IRON,7)
          for(let j=0;j<=4;j++){
             const x=.117+j*.786,y=.901-j*.366
             R(u,y-.921,x,u,y+.023,x,.032,IRON,7)
             if(fine){
                R(u,y-.901,x,u,y-.854,x,.071,IRON,8)
                E(u,y-.17,x,.053,.077,.053,BRASS)
             }
          }
       }
       if(!fine)return
       const y0=-1.189
       for(let i of [0,1]){
          const x=i===0?-5.912:5.904
          B(x,y0+.883,3.243,1.516,1.336,.124,IRON)
          B(x,y0+.867,3.319,1.447,1.26,.036,SOOT)
          image(x,y0+.858,3.343,1.383,1.196,i*.5+.002,.003,(i+1)*.5-.003,.998,c.plaque)
          for(let s of S)beam(x,y0+1.817,x+s*.792,y0+1.529,3.307,.08,.174,IRON)
          patch([[x-.77,y0+1.52,3.283],[x+.77,y0+1.52,3.283],[x,y0+1.761,3.283]],SOOT)
       }
    }
    function oakDoors(x,y,z,w,h,open=false){
       G(x,y,z,0,()=>{
          for(let s of S){
             const u=s*(w/2+.023)
             B(u,h*.5,.014,.114,h,.336,WOOD)
             B(u+s*.116,h*.5,-.008,.139,h+.042,.431,CUT)
             G(u,0,-.034,open?-s*H:0,()=>{
                const a=-s*w*.251
                for(let t of S)B(a+t*w*.232,h*.5,0,.092,h,.134,WOOD)
                B(a,.287,.009,w*.477,.518,.101,WOOD)
                B(a,h-.239,.011,w*.47,.487,.133,WOOD)
                for(let m of [.593,1.313,2.266,h-.475])B(a,m,.008,w*.49,.089,.166,WOOD)
                if(open){
                   B(a,h*.5,-.024,w*.454,h-.519,.028,c.door)
                }else B(a,h*.5,-.063,w*.479,h-.024,.117,0x301e1a)
                if(!fine)return
                for(let t of S)B(a+w*t*.076,h*.5,.012,.043,h-.471,.088,WOOD)
                R(-s*w*.421,.981,.147,-s*w*.421,1.477,.147,.023,BRASS,7)
                for(let b of [.982,1.477])R(-s*w*.421,b,.028,-s*w*.421,b,.184,.023,BRASS,6)
                if(!open)for(let y of [.241,1.362,h-.301])B(a,y,.093,w*.489,.047,.049,IRON)
             })
          }
          B(0,h+.136,.008,w+.333,.316,.389,c.carved)
          B(0,h+.231,.181,w+.406,.096,.326,IVORY)
       })
    }
    function saint(x,y,z,w,h,m,index=0){
       const depth=.589*w
       B(x,y+.504*h,z-.13*w,w*.944,h,depth,DARK===m?SOOT:c.grey)
       B(x,y+.033*h,z+.159*w,w*1.183,h*.092,w*.973,m)
       B(x,y+.13*h,z+.319*w,w*.823,h*.099,w*.626,m)
       head(x,y+.136*h,z+.426*w,w*.804,h*.711,m,index%3)
       for(let s of S){
          const u=x+w*.489*s
          B(u,y+.484*h,z+.221*w,.102*w,.761*h,.387*w,m)
          cone(u,y+.821*h,z+.22*w,.149*w,.228*h,m)
       }
       B(x,y+.856*h,z+.381*w,w*1.186,h*.041,w*.887,m)
       if(fine&&h>1.961){
          for(let i=-1;i<=1;i++){
             const u=x+w*.333*i
             cone(u,y+.877*h,z+.566*w,w*.194,h*(i?.143:.209),m,4)
             B(u,y+.865*h,z+.666*w,.126*w,.166*h,.091*w,m)
          }
          arc(x,y+h*.741,z+.418*w,w*.845,h*.089,.039,m,3)
       }
    }
    function lantern(x,y,z){
       if(!fine)return
       B(x,y,z,.118,.879,.193,IRON)
       R(x,y-.492,z+.163,x,y+.492,z+.163,.142,0xa5b5b3,7)
       for(let s of S){
          R(x,y+.456*s,z+.163,x,y+.525*s,z+.163,.158,IRON,8)
          B(x+s*.107,y,z+.247,.025,.967,.026,IRON)
       }
       cone(x,y+.508,z+.163,.143,.198,IRON,6)
    }
    function portal(){
       const n=fine?(tall?13:10):4
       const opening=fine?5:2
       const throat=(i)=>{
          let t=i/opening
          return [9.064-2.344*t,5.027-.996*t,5.823-1.302*t,.417-1.967*t]
       }
       const [w,y,h,z]=throat(0)
       recess(0,y,z,w,h,13.329,-2.719,c.ashlar,n)
       if(fine)cutOrders(throat,n)
       else for(let a=0;a<=opening;a++){
          const [w,y,h,z]=throat(a)
          arc(0,y,z,w,h,a===0?.179:.122,a%2?c.carved:c.grey,n)
          for(let s of S){
             const u=s*w*.5
             R(u,.092,z,u,y,z,.109,a%2?c.grey:c.carved,8)
             B(u,.21,z,.321,.433,.324,c.carved)
             B(u,y-.021,z,.316,.224,.331,CUT)
          }
          if(!a)continue
          const [W,Y,H0,Z]=throat(a-1),line=arch(0,y,w,h,n),outer=arch(0,Y,W,H0,n)
          for(let i=1;i<line.length;i++){
             patch([[...line[i-1],z],[...line[i],z],[...outer[i],Z],[...outer[i-1],Z]],a%2?c.grey:c.carved)
          }
          for(let s of S){
             const v=s*(W+w)*.25
             B(v,max(y,Y)*.5,(z+Z)*.5,.579,max(Y,y),Z-z+.002,a%2?c.grey:c.carved)
          }
       }
       for(let s of S){
          B(s*3.531,2.067,-2.204,.882,4.301,1.284,c.ashlar)
          oakDoors(s*1.809,.007,-1.809,2.525,3.514,fine)
          lantern(4.605*s,3.419,.534)
       }
       B(0,1.986,-1.852,1.023,4.207,1.674,c.carved)
       B(0,6.394,-1.961,6.751,5.639,.817,c.ashlar)
       B(0,4.047,-1.402,6.829,.294,.353,c.carved)
       if(!fine)return
       B(0,.752,-.428,.683,.443,.617,TRIM)
       R(0,.047,-.352,0,.501,-.352,.297,0x797260,8)
       for(let i=0;i<11;i++){
          let t=i*2.391
          R(0,.414,-.349,.271*cos(t),.569+.201*sin(t),-.342+.263*sin(t),.072,i%2?0x3b5434:0x526b44,5)
       }
       B(.404,.751,-.389,.052,1.534,.051,BRASS)
       B(.394,1.442,-.328,.528,.674,.087,BRASS)
       B(.395,1.442,-.271,.449,.596,.031,0xe4dec9)
       for(let i=0;i<9;i++)B(.394,1.631-i*.043,-.252,.308,.008,.006,SHADE)
    }
    function rosette(x,y,z,r,inside=false){
       G(x,y,z,inside?PI:0,()=>{
          const stone=inside?c.room.ivory:c.carved,shadow=inside?c.room.edge:c.grey
          const outside=fine&&!inside
          const p=[0,0,0],uv=outside?[.75,.75]:[.25,.75],idx=[]
          const n=fine?64:24
          for(let i=0;i<n;i++){
             const a=PI*2*i/n
             p.push(r*cos(a),r*sin(a),0)
             uv.push((outside?.75:.25)+.242*cos(a),.75+.242*sin(a))
             idx.push(0,i+1,(i+1)%n+1)
          }
          k.add(mesh(p,idx,uv),inside?c.rose:outside?c.frieze:c.lead)
          if(outside)roseRebate(r)
          for(let [rad,t,v,mat] of [[.061,.061,.121,shadow],[1.009,.117,.101,stone],[1.054,.091,.172,shadow],[1.114,.163,.235,stone]]){
             ring(0,0,v,rad*r,t,mat,n)
          }
          if(fine)ring(0,0,.246,1.189*r,.091,shadow,64)
          const point=(a,u,v,q)=>[r*(u*cos(a)+v*sin(a)),r*(v*cos(a)-u*sin(a)),q]
          for(let i=0;i<8;i++){
             const a=i*PI*.25
             for(let s of S){
                const pts=[[0,.063],[.041,.159],[.131,.226],[.196,.421],[.184,.53],[.11,.731],[.103,.807],[0,1.028]]
                mould(pts.map(([u,v])=>point(a,s*u,v,.164)),.068,stone)
                if(!fine)continue
                const line=[[0,.179],[.054,.248],[.071,.341],[.049,.402],[0,.459]]
                mould(line.map(([u,v])=>point(a,u*s,v,.179)),.043,stone)
                const curl=[[.183,.395],[.218,.514],[.301,.569],[.358,.66],[.371,.803],[.302,.899],[.281,.906],[.243,.897],[.217,.867],[.227,.821]]
                mould(curl.map(([u,v])=>point(a,u*s,v,.139)),.049,stone)
                const eye=[[0,.493],[.046,.607],[.093,.649],[.12,.721],[.094,.821],[.051,.847],[.019,.836],[0,.779]]
                mould(eye.map(([u,v])=>point(a,u*s,v,.181)),.048,stone)
                const bud=[[.036,.831],[.042,.925],[.065,.949],[.131,.951],[.196,.887],[.176,.813],[.136,.821]]
                mould(bud.map(([u,v])=>point(a,u*s,v,.152)),.039,stone)
             }
             if(!fine)continue
             const q=point(a+PI*.125,0,.813,.176)
             ring(...q,r*.143,.052,stone,13)
             ring(...point(a+PI*.125,0,.631,.161),r*.057,.036,shadow,9)
          }
          if(fine){
             R(0,0,.149,0,0,.316,.179,shadow,11)
             for(let j=0;j<8;j++){
                const a=j*PI*.25
                R(.05*cos(a),.05*sin(a),.223,.241*cos(a),.241*sin(a),.258,.046,stone,6)
             }
          }
       })
    }
    function pinnacle(x,y,z,w,h,n=5){
       B(x,y+h*.214,z,w*.747,h*.428,w*.731,c.carved)
       B(x,y+h*.426,z,w,.158,w,IVORY)
       cone(x,y+h*.436,z,w*.527,h*.513,c.carved,n)
       R(x,y+h*.931,z,x,y+h,z,w*.114,c.grey,5)
       if(!fine||h<1.231)return
       for(let j=0;j<4;j++){
          const d=(.351-.072*j)*w
          B(x,y+h*(.503+j*.107),z,d*2.436,.137,d*2.401,c.carved)
       }
    }
    function centralElevation(){
       const w=10.988
       B(0,19.957,-.633,w,13.391,1.443,c.ashlar)
       B(0,27.172,-.671,w,.944,1.483,c.carved)
       for(let y of [15.791,16.102,25.672,26.471,27.292])B(0,y,.096,w+.317,.177,.463,y<20?CUT:IVORY)
       rosette(0,20.896,.141,3.885)
       if(fine){
          for(const d of S){
             B(d*5.314,20.109,.126,.316,8.605,.386,c.grey)
             for(const y of [17.221,24.566])relief(d*4.614,y,.119,1.14,1.417)
          }
       }else{
          for(let x of [-3.881,-2.32,2.32,3.881]){
             light(x,11.916,.484,.637,3.018,x>0?5:4)
             arc(x,14.311,.548,.703,.699,.082,c.carved)
          }
          for(let j=-4;j<=4;j++){
             const x=j===0?0:j*.771+Math.sign(j)*1.436
             if(j%2===1||j%2===-1)continue
             const h=j===0?5.542:3.816
             saint(x,j===0?10.781:11.697,.599,j===0?1.084:.878,h,c.carved,j+5)
          }
          for(let s of S){
             saint(s*1.563,11.787,.607,.824,3.676,c.carved,s+3)
             for(let j=0;j<5;j++){
                const x=s*(.507+j*1.086)
                B(x,13.171,.522,.146,5.559,.293,c.carved)
                pinnacle(x,14.734,.547,.213,1.651)
             }
   
             B(s*5.314,20.109,.126,.316,8.605,.386,c.grey)
          }
       }
       // Parapet openwork and the tier of figures above the inscription.
       B(0,26.979,-.583,10.984,.211,2.584,TRIM)
       B(0,27.257,.199,11.189,.143,.841,IVORY)
       for(let j=-4;j<=4;j++){
          const x=j*1.104
          if(!j){
             saint(0,26.574,.109,.993,5.041,c.carved,1)
             pinnacle(0,30.884,.282,.677,2.468)
             continue
          }
          head(x,27.344,.16,.641,1.926,c.carved,j+5)
          for(let s of S){
             beam(x,30.314,x+.511*s,29.189,.247,.178,.428,c.carved)
             B(x+.502*s,28.238,.241,.116,2.218,.227,c.grey)
          }
          pinnacle(x,30.053,.278,.281,.83)
       }
       if(fine)for(let j=-9;j<=9;j++){
          let x=j*.569
          B(x,26.104,.194,.524,.492,.161,c.grey)
          relief(x,26.112,.286,.512,.433)
       }
    }
    function fifthWings(){
       for(let s of S){
          const x=s*5.894
          const rows=[[-2.131,1.037,3.066,3.174],[1.037,4.477,2.877,2.921],
             [4.477,9.186,2.53,2.442],[9.186,14.163,2.052,1.638],[14.163,22.179,1.897,1.149],[22.179,26.351,1.686,.967]]
          for(let [lo,hi,w,z] of rows){
             B(x,(lo+hi)*.5,(z-2.766)*.5,w,hi-lo,z+2.766,c.ashlar)
             B(x,hi-.082,(z-1.739)*.5,w+.179,.177,z+2.059,c.carved)
             if(fine)B(x,hi+.104,(z-2.087)*.5,w+.047,.118,z+2.323,CUT)
          }
          B(s*4.864,7.614,-.721,.733,10.996,2.267,c.ashlar)
          B(s*8.973,14.395,-2.838,4.911,18.483,1.653,c.ashlar)
          B(s*9.169,4.467,-2.037,4.508,12.899,.859,c.ashlar)
          B(s*9.173,13.722,-2.124,4.217,.236,.883,c.carved)
          const u=s*9.284
          for(let a of S){
             const p=u+a*1.34
             B(p,2.052,-1.736,1.024,8.461,1.546,c.ashlar)
             B(p,3.792,-1.089,.748,.177,.989,c.carved)
          }
          G(u,0,-1.191,0,()=>oakDoors(0,.024,-.145,1.618,2.959,false))
          B(u,4.987,-1.861,2.17,3.306,1.314,c.ashlar)
          arc(u,3.208,-.972,1.882,.501,.094,c.carved)
          for(let j=-1;j<=1;j++){
             const a=u+j*.464
             B(a,4.469,-1.131,.377,1.095,.141,SHADE)
             if(fine)relief(a,4.535,-1.042,.421,1.239)
             pinnacle(a,4.466,-1.027,.245,j===0?1.482:.917)
          }
          R(x,25.489,.074,x,33.268,.074,.968,c.ashlar,8)
          for(let j=0;j<4;j++)G(x,0,0,j*H,()=>{
             B(0,29.255,.984,.194,7.994,.205,c.carved)
             B(0,27.096,.988,.419,.822,.196,c.grey)
             if(fine){
                saint(.431,30.814,.911,.442,2.052,c.carved,j)
                pinnacle(-.444,31.667,.993,.436,2.916)
             }
          })
          R(x,33.144,.074,x,33.651,.074,1.087,c.carved,8)
          pinnacle(x,33.614,.075,.941,1.781,8)
          if(fine){
             saint(x,12.09,1.173,.832,3.649,c.carved,s+2)
             saint(x,22.032,.828,.913,3.479,c.carved,s+1)
             for(let j=0;j<3;j++){
                B(x,17.779+2.037*j,1.138,.163,.477,.121,DARK)
                for(let v of S)pinnacle(x+v*.681,15.421+j*2.204,1.178,.147,.975)
             }
          }
       }
       B(11.101,3.783,-.261,.854,11.699,3.857,c.ashlar)
       B(10.942,.277,1.611,.762,.521,3.61,c.carved,0,.376)
       beam(9.191,23.679,11.531,19.077,-2.201,.277,1.286,c.carved)
       B(9.528,10.786,-2.007,.242,.989,.088,DEPTH)
       B(10.936,11.773,-1.994,.174,1.13,.088,DEPTH)
    }
    function flags(){
       for(let s of S){
          const x=s*5.973,y=7.243,z=2.422,dx=s*.833,dy=4.153,dz=3.571
          R(x,y,z-.294,x+dx,y+dy,z+dz,.052,LEAD,8)
          B(x,y,z,.291,.302,.218,IRON)
          E(x+dx,y+dy,z+dz,.094,.146,.087,BRASS)
          const p=[],idx=[],uv=[]
          for(let i=0;i<=13;i++)for(let j=0;j<=7;j++){
             const u=i/13,v=j/7,t=.967-.511*v
             const flutter=.278*u*sin(10.416*u+2.393*v+s)
             p.push(x+t*dx-3.276*u+flutter*.214,y+t*dy-1.204*u+.211*u*sin(6.799*u-2.986*v+s),
                z+t*dz+.737*u+flutter+.126*u*cos(15.13*u+v*1.973))
             uv.push(.003+.994*u,(s<0?.997:.497)-v*.492)
             if(i*j){
                const q=i*8+j
                idx.push(q-9,q-8,q,q,q-1,q-9)
             }
          }
          k.add(mesh(p,idx,uv),c.flag)
       }
    }
    function belfry(){
       const x=-11.272,d=-4.788
       B(x,23.153,d,9.411,36.759,9.539,c.ashlar)
       B(-13.475,3.232,d,5.196,10.755,9.626,c.ashlar)
       for(let j=0;j<4;j++)G(x,0,d,H*j,()=>{
          for(let [y,h,v] of [[11.693,.185,4.948],[14.318,.289,5.036],[26.438,.267,5.137],[40.849,.321,5.207],[41.314,.243,5.334]]){
             B(0,y,4.761,9.776,h,(v-4.761)*2,c.carved)
          }
          const tall=j===0||j===2
          for(let s of S){
             let a=s*1.409
             B(a,20.212,4.783,2.131,8.258,.219,c.grey)
             light(a,17.329,4.924,1.842,7.817,4)
             arc(a,23.931,5.031,2.186,1.532,.139,c.carved)
             B(a,30.583,4.823,2.387,4.631,.231,DARK)
             light(a,28.412,4.992,2.428,10.331,5)
             B(a,33.614,5.032,2.32,7.307,.134,SOOT)
             arc(a,37.437,5.097,2.592,1.976,.207,c.carved)
             for(let [v,w] of [[29.093,2.385],[29.776,2.318],[31.072,2.314],[32.847,2.373],[33.586,2.422],
                [34.359,2.389],[35.077,2.328],[35.821,2.262]]){
                B(a,v,5.211,w,.143,.548,CUT,0,.294)
             }
             B(a,33.644,5.169,.143,8.617,.234,c.carved)
             if(fine){
                for(let t of S){
                   B(a+t*1.268,33.459,5.118,.167,9.807,.312,c.carved)
                   B(a+t*.603,37.428,5.197,.145,3.023,.309,c.carved)
                   arc(a+t*.584,37.552,5.212,1.072,.931,.091,c.carved,4)
                   for(let i of [-1,1])B(a+t*.609+i*.246,31.654,5.134,.062,1.18,.258,c.carved)
                }
                ring(a,38.401,5.227,.338,.074,IVORY,10)
                for(let k=-1;k<=1;k++){
                   B(a+k*.614,26.116,5.022,.392,.612,.548,c.grey)
                   B(a+k*.614,26.195,5.074,.439,.284,.667,c.carved)
                }
             }
             for(let i=0;i<2;i++){
                light(a+(i-.5)*.969,12.039,4.852,.58,1.969,5)
                arc(a+(i-.5)*.969,13.671,4.893,.677,.493,.071,c.carved,4)
             }
          }
          for(let t of S){
             const x=t*4.119
             for(let [lo,hi,w,v] of [[j===1||j===2?5.181:1.211,15.614,1.799,5.477],[15.614,27.603,1.547,5.297],[27.603,40.563,1.289,5.182]]){
                B(x,(lo+hi)*.5,4.735,w,hi-lo,(v-4.735)*2,c.ashlar)
                B(x,hi-.082,4.785,w+.178,.238,(v-4.735)*2+.196,c.carved)
             }
          }
          B(0,41.84,4.851,9.615,1.047,.409,c.grey)
          for(let i=-3;i<=3;i++){
             B(i*1.379,42.481,4.816,.763,.771,.494,c.carved)
             if(fine)relief(i*1.379,42.117,5.071,.698,1.123)
          }
          if(!tall)return
          for(let s of S){
             const x=s*4.032
             R(x,37.133,4.168,x,43.142,4.168,1.128,c.ashlar,8)
             R(x,42.803,4.168,x,43.277,4.168,1.245,c.carved,8)
             for(let i=0;i<5;i++){
                const a=i*PI*.4
                pinnacle(x+.877*cos(a),42.973,4.168+.877*sin(a),.382,i%2?2.283:2.812)
             }
             pinnacle(x,43.016,4.168,.839,2.996)
          }
       })
       B(x,41.651,d,8.836,.179,8.768,c.zinc)
       if(fine){
          B(x-1.796,41.933,d+.991,1.684,.473,2.942,LEAD)
          B(x-1.819,42.209,d+.973,1.816,.134,3.117,TRIM)
          for(let j=-4;j<=4;j++)B(x+j*.954,41.776,d,.04,.089,7.905,LEAD)
       }
       B(-15.474,4.381,-1.157,2.017,12.477,2.928,c.ashlar)
       B(-15.47,10.609,-1.154,2.054,.441,2.977,c.carved)
       cone(-15.473,10.727,-1.152,1.587,1.948,c.ashlar,4)
    }
    function tracery(x,y,z,w,h,panes,interior,index){
       const m=interior?c.room.ivory:c.carved,base=interior?c.room.shade:c.grey
       const rise=min(h*.571,w*.638),body=h-rise,p=w/panes
       const pt=(t)=>y+body+rise*Math.sqrt(max(0,(1-abs(t))*(1+.389*abs(t))))
       light(x,y,z,w,h,index%4,interior)
       B(x,y-.039,z+.113,w+.393,.197,.423,m)
       arc(x,y+body,z+.119,w+.104,rise+.054,.124,base)
       for(let s of S)B(x+s*(w*.5+.087),y+body*.5,z+.093,.199,body+.044,.271,m)
       if(!fine)return
       arc(x,y+body,z+.108,w+.447,rise+.312,.113,m)
       for(let j=0;j<panes;j++){
          const X=x+p*(j+.5-panes/2),t=((j+.5)/panes-.5)*2
          const h0=(pt(t)-y)*.933
          const high=h0-min(.311,w*.134)
          arc(X,y+high-p*.531,z+.127,p-.062,p*.523,.053,m,4)
          if(w>2.396)ring(X,y+high+.106,z+.104,p*.18,.048,m,8)
          if(j>0){
             const v=pt(t-1/panes)-y
             B(X-p*.5,y+v*.5,z+.092,.108,v,.216,m)
          }
       }
       for(let i=1;i<=3;i++)B(x,y+body*i*.262,z+.067,w,.047,.053,interior?c.room.iron:IRON)
    }
    function sideEntry(){
       const h=.151
       for(let j=0;j<8;j++){
          const u=18.578-(j+.5)*.218
          B(-u,(j-7)*h-.241,-14.344,.219,.482,2.972,c.grey)
       }
       B(-16.701,-.296,-14.351,.576,.592,3.154,c.grey)
       G(-18.407,0,-14.351,-H,()=>{
          B(0,9.351,-.341,6.473,5.273,.671,c.ashlar)
          for(let s of S){
             B(s*2.071,2.779,-.977,1.044,9.584,1.963,c.ashlar)
             B(s*2.787,3.332,-.241,.971,10.283,.644,c.ashlar)
             B(s*.789,3.628,-1.876,1.631,1.953,.364,c.ashlar)
             B(s*.801,1.321,-1.971,1.614,2.941,.22,c.grey)
             B(s*1.873,3.761,-.016,.199,8.625,.347,c.carved)
             R(s*1.337,-.059,.006,s*1.337,.953,-1.542,.029,BRASS,6)
             B(s*1.362,-.394,-.763,.063,1.107,.055,IRON)
          }
          for(let i=0;i<=3;i++){
             const t=i*.153
             arc(0,3.134,-.083-t*1.431,4.331-t*1.916,2.417-t*.427,.112,i%2?c.grey:c.carved)
             for(let s of S)B((2.177-.907*t)*s,1.396,-.086-t*1.431,.147,3.672,.219,c.carved)
          }
          recess(0,3.162,.021,4.27,2.568,7.306,-.912,c.ashlar,8)
          B(0,5.175,-1.451,3.929,3.496,.811,c.ashlar)
          oakDoors(0,0,-1.838,2.348,2.899,false)
          for(let s of S)tracery(s*.674,3.239,-.989,1.018,1.353,2,false,2)
          if(fine){
             for(let s of S)saint(s*1.75,1.026,-.447,.353,2.092,c.carved,2)
             R(0,4.987,-.884,0,5.598,-.884,.022,IRON,6)
             R(0,4.739,-.881,0,5.094,-.881,.151,LEAD,7)
          }
       })
    }
    function chantry(i){
       const v=14.351+i*BAY
       G(-SOUTH,0,-v,-H,()=>{
          if(i!==0){
             B(0,3.411,-.386,BAY,10.873,.792,c.ashlar)
             B(0,2.433,-.031,BAY,.207,.342,c.carved)
             B(0,6.947,.013,BAY,.132,.218,c.carved)
             tracery(0,3.214,.052,2.041,3.502,3,false,i)
             arc(0,5.163,.029,5.932,2.283,.137,c.grey)
             if(fine){
                for(let a of S)B(a*1.281,1.52,.201,.116,5.646,.533,c.carved)
             }
          }
          B(0,8.039,-.271,BAY,.871,.633,c.ashlar)
          B(0,8.477,-.264,BAY,.218,.838,c.carved)
          B(0,13.271,-1.449,BAY,10.309,1.016,c.ashlar)
          B(0,9.294,-1.089,BAY,.314,.533,c.carved)
          tracery(0,9.826,-.879,4.471,6.609,4,false,2*i+1)
          B(0,17.432,-.717,BAY,.217,.672,c.carved)
          B(0,18.521,-.691,BAY,.299,.863,c.grey)
          for(let a of i===0?S:[-1]){
             const x=a*BAY*.5
             B(x,2.763,-.183,.954,9.877,1.199,c.ashlar)
             B(x,7.696,-.192,1.048,.217,1.339,c.carved)
             B(x,8.414,-.389,.951,2.146,1.508,c.ashlar)
             B(x,9.493,-.387,1.056,.151,1.591,c.carved)
             for(let s of S){
                beam(x,10.062,x+.529*s,9.457,-.387,.134,1.741,c.carved)
                B(x+s*.262,9.76,-.397,.773,.67,1.451,c.ashlar,0,0,-s*.83)
             }
             B(x,13.464,-1.067,.719,9.147,1.461,c.ashlar)
             B(x,18.121,-.962,.898,.161,1.425,c.carved)
             B(x,18.567,-.973,.786,.919,1.403,c.ashlar)
             if(fine){
                pinnacle(x,18.973,-.759,.498,1.623)
                B(x,10.993,-.231,.514,2.927,.201,c.grey)
             }
          }
       })
    }
    function clerestory(i){
       const d=bay(i)+BAY*.5
       for(let s of S){
          G(s*7.671,0,-d,s*H,()=>{
             B(0,21.751,-.344,BAY,12.577,.639,c.ashlar)
             B(0,27.563,.019,BAY,.249,.331,c.carved)
             B(0,27.991,.034,BAY,.364,.411,c.grey)
             if(s<0)tracery(0,16.823,.016,5.152,9.476,5,false,i+1)
             const x=BAY*.5*s
             B(x,22.174,.143,.691,12.819,1.272,c.ashlar)
             B(x,28.537,.172,.881,.273,1.462,c.carved)
             if(s<0&&fine)pinnacle(x,28.671,.188,.524,1.46)
          })
       }
    }
    function parish(){
       // Western parish house and the octagonal turret beside the chantry.
       B(-4.244,8.227,-70.129,7.611,20.597,8.871,c.ashlar)
       B(2.684,9.551,-68.001,6.414,22.979,3.921,c.ashlar)
       B(-14.412,9.217,-58.485,7.843,22.512,32.043,c.ashlar)
       B(-13.216,20.536,-59.171,10.34,.438,30.735,c.zinc)
       G(-18.383,0,-58.732,-H,()=>{
          for(let j=0;j<8;j++){
             const x=(j-3.5)*3.842
             for(let y of [5.408,8.682,11.967,15.282]){
                B(x,y,.006,2.086,2.336,.148,DARK)
                B(x,y-.021,.089,1.911,2.166,.093,DEPTH)
                if(fine){
                   for(let s of S)B(x+s*.348,y,.121,.086,2.258,.172,CUT)
                   B(x,y+.44,.134,1.913,.069,.101,TRIM)
                }
             }
             if(j===0)oakDoors(x,-.842,.377,2.107,3.293,false)
             else if(j>3){
                const v=arch(x,1.781,3.12,1.621,6)
                sheet([[x-1.56,-1.449],[x+1.56,-1.449],...v.reverse()],.061,c.grey)
                arc(x,1.781,.312,3.272,1.787,.184,c.carved)
                B(x,1.137,.164,2.142,3.883,.171,DEPTH)
                for(let s of S)B(x+s*1.548,.313,.231,.256,3.013,.347,c.carved)
             }else B(x,1.666,.091,2.107,2.708,.184,DEPTH)
             for(let i of S)B(x+i*1.14,11.057,.056,.139,13.896,.201,c.carved)
          }
          for(let y of [3.761,17.678,19.441])B(0,y,.169,31.695,.231,.643,c.carved)
       })
       R(-17.473,-2.083,-42.274,-17.473,19.599,-42.274,1.918,c.ashlar,8)
       for(let h of [9.437,14.701,18.317,19.216])R(-17.472,h,-42.274,-17.472,h+.193,-42.274,2.063,c.carved,8)
       for(let i=0;i<8;i++)G(-17.473,0,-42.274,H*(.25+i*.5),()=>{
          B(0,12.121,1.786,.511,3.001,.14,DEPTH)
          arc(0,13.587,1.881,.614,.567,.071,c.carved,4)
          if(fine){
             saint(0,14.891,1.704,.568,3.153,c.carved,i)
             pinnacle(.632,18.335,1.777,.31,1.871)
          }
       })
       cone(-17.473,19.631,-42.274,1.921,1.841,COPPER,8)
       R(-17.473,21.421,-42.274,-17.473,22.118,-42.274,.062,LEAD,7)
    }
    function roof(){
       for(let s of S){
          B(s*3.851,29.236,-35.453,8.093,.284,61.224,c.zinc,0,0,-s*.306)
          if(fine)for(let j=0;j<47;j++){
             B(s*3.882,29.387,-5.66-j*1.283,8.091,.072,.062,CUT,0,0,-s*.306)
          }
       }
       B(0,30.536,-35.537,.347,.27,61.141,LEAD)
       B(-12.724,18.291,-26.798,8.084,.183,31.971,c.zinc)
       B(-11.377,8.139,-43.293,6.467,.319,12.076,c.zinc)
       B(9.249,16.203,-35.991,4.337,.387,60.894,c.zinc)
       B(11.311,7.876,-33.739,.564,20.873,66.056,c.ashlar)
       B(4.584,10.451,-65.653,12.979,24.323,.481,c.ashlar)
       B(-3.191,14.963,-65.643,15.778,30.651,.423,c.ashlar)
       B(-9.172,15.017,-57.772,2.944,10.153,29.952,c.ashlar)
       if(!fine)return
       for(let i=0;i<4;i++){
          let z=-49.888-i*6.549
          B(-12.937,21.136,z,4.983,.988,4.453,c.zinc)
          for(let s of S){
             let x=-12.9+s*1.211
             R(x,21.655,z,x,21.761,z,.866,IRON,11)
             for(let r=-3;r<=3;r++)B(x,21.771,z+r*.201,1.527-r*r*.036,.027,.047,TRIM)
          }
       }
    }
    function vault(x,z,w,d,base,top,drop,large=false){
       const m=c.room
       const point=(u,v,dy=0)=>{
          const t=min(abs(u),abs(v))
          const f=Math.sqrt(max(0,(1-t)*(1+.413*t)))
          return [x+w*u,base+(top-base-drop*u**4)*f+dy,z+d*v]
       }
       const p=[],idx=[],n=large?7:5
       for(let sx of S)for(let sz of S)for(let flip of [false,true]){
          let a=p.length/3
          for(let i=0;i<=n;i++){
             const r=sin(H*i/n)
             for(let j=0;j<=i;j++){
                const t=sin(H*j/n)
                p.push(...point(sx*(flip?r:t),sz*(flip?t:r)))
                const v=a+j
                if(j)idx.push(v-1,v,v-i-1)
                if(j&&j<i)idx.push(v-i-1,v,v-i)
             }
             a+=i+1
          }
       }
       k.add(mesh(p,idx),m.shell)
       const rib=(u,v,e,f,w,m)=>{
          const line=[]
          for(let i=0;i<=7;i++){
             const t=1-cos(i*H/7)
             line.push(point(u+t*(e-u),v+t*(f-v),-.034))
          }
          mould(line,w,m,5)
       }
       for(let a of S)for(let b of S){
          rib(a,b,0,0,large?.123:.083,m.edge)
          if(b>0)rib(a,b,0,b,large?.203:.117,m.ivory)
          if(large)rib(a,b,a,0,.126,m.edge)
       }
       R(x,top-.244,z,x,top-.041,z,large?.272:.171,m.edge,8)
       R(x,top-.31,z,x,top-.239,z,large?.161:.086,m.gold,7)
    }
    function pendant(x,y,z,up,scale=1,n=8){
       const m=c.room
       R(x,y,z,x,up,z,.02,m.iron,5)
       R(x,y+.269,z,x,y+.673,z,.084*scale,m.gold,7)
       R(x,y-.166,z,x,y+.414,z,.11*scale,m.iron,7)
       const radius=.632*scale
       for(let j=0;j<n;j++){
          const a=j*PI*2/n,q=a+PI*2/n
          const u=x+radius*cos(a),v=z+radius*sin(a)
          R(u,y,v,x+radius*cos(q),y,z+radius*sin(q),.057*scale,m.gold,6)
          if(j%2===0){
             R(x,y+.701*scale,z,u,y,v,.017,m.iron,4)
             R(x,y,z,u,y,v,.022,m.gold,4)
          }
          R(u,y-.307*scale,v,u,y+.129*scale,v,.103*scale,m.lantern,6)
          R(u,y+.091*scale,v,u,y+.191*scale,v,.128*scale,m.gold,6)
          R(u,y-.343*scale,v,u,y-.296*scale,v,.089*scale,m.gold,6)
       }
    }
    function pier(x,z,index){
       const m=c.room,t=x<0?1:-1
       B(x,.126,z,1.703,.252,1.713,m.edge)
       B(x,.311,z,1.533,.133,1.568,m.ivory)
       R(x,.312,z,x,.713,z,.892,m.edge,8)
       R(x,.651,z,x,8.447,z,.71,m.stone,12)
       R(x,8.299,z,x,8.521,z,.81,m.ivory,10)
       R(x,8.528,z,x,8.712,z,.956,m.edge,10)
       for(let s of S){
          R(x,.46,z+s*.632,x,8.567,z+s*.632,.161,m.ash,7)
          R(x+t*.496,.654,z+s*.312,x+t*.496,21.674,z+s*.312,.142,m.stone,8)
          B(x+t*.46,21.456,z+s*.298,.456,.34,.421,m.ivory)
       }
       R(x+t*.677,.487,z,x+t*.677,21.476,z,.152,m.ash,8)
       if(index>0&&index<8){
          G(x+t*.829,2.478,z,t*H,()=>{
             B(0,0,0,.536,.726,.046,m.walnut)
             for(let i=0;i<4;i++)B(0,.213-i*.122,.026,.306-i*.024,.021,.016,m.gold)
          })
       }
    }
    function arcade(s,i){
       const m=c.room,v=bay(i)+BAY*.5,x=PIER*s
       const width=BAY-1.139
       G(x,0,-v,-s*H,()=>{
          recess(0,8.348,.452,width,3.681,12.832,-.396,m.stone)
          for(let k=0;k<=2;k++){
             const w=width+.248*k
             arc(0,8.341,.472+k*.083,w,3.668+.171*k,.094,k===1?m.edge:m.ivory)
          }
          B(0,14.586,-.207,BAY,3.626,.801,m.stone)
          for(let y of [12.691,12.877,15.911,16.146]){
             B(0,y,.236,BAY,.161,.848,y<14?m.edge:m.ivory)
          }
          B(0,14.381,.208,5.712,2.579,.123,m.shade)
          for(let j=-2;j<=2;j++){
             let u=1.047*j
             B(u,14.133,.307,.871,2.076,.106,m.void)
             arc(u,14.887,.411,.982,.634,.105,m.ivory,4)
             B(u-.51,14.012,.343,.161,2.052,.322,m.stone)
             B(u-.519,14.871,.347,.267,.169,.413,m.ivory)
             if(j%2===0)ring(u,15.314,.426,.117,.032,m.edge,7)
          }
          B(0,21.956,.193,BAY,11.622,.491,m.stone)
          tracery(0,16.411,.468,5.176,9.636,5,true,i*2+(s>0?1:0))
          if(i<6){
             B(0,12.387,-2.011,BAY,.279,4.119,m.shell)
             vault(0,-2.035,BAY*.5,1.891,8.078,12.096,.489)
          }
       })
       if(i>0&&i<=6)pendant(s*5.471,5.633,-bay(i),26.612,.913)
       if(i<6&&s>0||s<0&&i===5){
          const u=s*(s<0?10.781:10.999)
          B(u,6.835,-v,.467,14.177,BAY,m.stone)
          B(u-s*.176,.402,-v,.289,.804,BAY,m.edge)
          if(i>0&&i<5){
             B(u-s*.263,4.069,-v,.224,3.573,2.467,m.edge)
             B(u-s*.391,4.087,-v,.109,3.417,2.317,m.ash)
             for(let j=-3;j<=3;j++)B(u-s*.462,4.716+j*.179,-v,.049,.047,1.533-abs(j)*.103,m.edge)
          }
       }
    }
    function naveBay(i){
       const z=-bay(i)-BAY*.5
       vault(0,z,6.876,BAY*.5,21.081,27.441,1.081,true)
       for(let s of S){
          pier(PIER*s,-bay(i),i)
          arcade(s,i)
       }
    }
    function chantryRoom(i){
       const m=c.room,v=14.351+i*BAY
       if(i>0){
          G(-18.103,0,-v,H,()=>{
             B(0,4.658,.449,BAY,9.411,.268,m.stone)
             tracery(0,3.186,.61,2.228,3.621,3,true,i)
             B(0,2.698,.617,BAY,.134,.314,m.ivory)
             B(0,.431,.631,BAY,.849,.296,m.edge)
          })
       }
       G(-10.327,0,-bay(i)-BAY*.5,H,()=>{
          recess(0,3.677,.008,5.19,2.672,6.943,-.417,m.stone)
          arc(0,3.673,.075,5.293,2.704,.084,m.ivory,5)
          B(0,10.339,-.192,BAY,6.967,.513,m.stone)
          for(let j=-1;j<=1;j++){
             const x=1.218*j
             B(x,7.852,.107,1.116,2.016,.146,m.void)
             arc(x,8.419,.208,1.206,.581,.081,m.edge,4)
          }
          R(BAY*.5,.112,-.149,BAY*.5,7.061,-.149,.417,m.ash,9)
          R(BAY*.5,.036,-.149,BAY*.5,.637,-.149,.603,m.edge,9)
          R(BAY*.5,3.517,-.149,BAY*.5,3.711,-.149,.556,m.ivory,9)
       })
       vault(-14.229,-v,3.621,BAY*.5,6.117,9.047,.367)
       pendant(-14.29,4.737,-v,9.062,.612,6)
       if(i===0){
          B(-14.251,4.841,-11.263,7.628,9.693,.209,m.stone)
          B(-10.354,5.341,-10.212,.536,10.639,2.268,m.stone)
       }
    }
    function chantryAltar(){
       const m=c.room
       B(-14.161,4.497,-39.961,7.826,9.434,.846,m.stone)
       B(-14.196,.092,-38.127,7.273,.184,2.899,m.edge)
       B(-14.196,.296,-38.371,6.567,.224,2.447,m.ivory)
       B(-14.193,1.106,-38.258,4.274,1.396,.813,m.stone)
       B(-14.191,1.847,-38.266,4.573,.143,.912,m.ivory)
       B(-14.189,1.288,-37.796,3.973,.911,.14,m.cloth)
       for(let j=-2;j<=2;j++){
          let x=-14.171+j*.972
          saintInside(x,2.327,-39.269,.891,3.693-.259*abs(j),m.ivory,j+3)
          R(x,1.919,-38.145,x,2.482,-38.145,.033,m.gold,7)
          R(x,2.439,-38.145,x,2.616,-38.145,.027,m.lantern,7)
       }
       cross(-14.196,1.953,-37.905,1.129,m.gold)
       B(-10.455,5.344,-43.557,.719,10.781,8.107,m.stone)
    }
    function cross(x,y,z,h,m){
       B(x,y+h*.5,z,h*.085,h,h*.093,m)
       B(x,y+h*.681,z,h*.584,h*.087,h*.097,m)
    }
    function marble(x,y,z,w,h,m){
       B(x,y+h*.5,z,w,h,.119,m)
       for(let s of S){
          B(x+s*(w*.5+.044),y+h*.5,z+.044,.079,h+.181,.186,c.room.edge)
          B(x,y+h*.5+s*h*.5,z+.047,w+.196,.119,.207,c.room.ivory)
       }
    }
    function narthex(){
       const m=c.room
       B(-.077,-.223,-24.935,21.968,.446,44.444,m.floor)
       B(-14.651,-.227,-25.621,7.181,.454,28.692,m.floor)
       G(0,0,-5.044,0,()=>{
          B(0,4.923,-.416,21.77,.381,5.572,m.walnut)
          for(let j=-6;j<=6;j++)B(j*1.593,4.629,-.459,.133,.247,5.539,m.oak)
          for(let i=-2;i<=2;i++)B(0,4.679,i*1.213-.412,20.568,.201,.161,m.oak)
          for(let x of [-7.161,-2.389,2.389,7.161])pendant(x,3.33,.051,4.639,.613,6)
          P(0,.017,.041,4.196,4.196,c.inlay,0,-H)
       })
       for(let s of S){
          B(s*6.875,2.421,-2.549,7.472,5.099,.367,m.stone)
          B(s*10.342,2.403,-5.319,.536,5.233,6.183,m.stone)
          B(s*8.236,2.637,-8.081,5.337,5.597,.627,m.stone)
          B(s*2.759,2.089,-8.147,1.422,4.542,.539,m.stone)
          B(s*2.759,.417,-8.131,1.528,.779,.672,m.edge)
          G(s*10.046,0,-5.436,-s*H,()=>{
             marble(0,1.234,0,3.421,2.709,m.ash)
             B(0,.727,.118,3.448,1.301,.342,m.stone)
             B(0,1.441,.257,3.597,.161,.677,m.ivory)
             cross(0,2.349,.103,1.339,m.gold)
             for(let a of S){
                head(a*.987,1.543,.177,.546,1.638,m.ivory,a+1)
                for(let i=0;i<3;i++)B(a*(.613+i*.242),3.438,.103,.122,.122,.074,m.gold)
             }
          })
          G(s*5.576,0,-2.837,PI,()=>{
             marble(0,.883,0,2.077,2.701,m.ivory)
             for(let j=0;j<14;j++){
                B(0,3.078-j*.143,.078,j%4===1?1.176:1.526,.026,.041,j%4===1?m.gold:m.edge)
             }
          })
       }
       B(0,4.171,-8.133,14.276,1.726,.477,m.stone)
       for(let [x,w] of [[0,4.213],[-4.581,2.212],[4.581,2.212]]){
          for(let s of S){
             B(x+w*.506*s,1.723,-8.106,.114,3.561,.877,m.walnut)
             B(x+w*.532*s,1.728,-8.106,.07,3.479,.922,m.oak)
             B(x+w*.552*s,3.278,-8.106,.305,.239,.937,m.walnut)
          }
          B(x,3.436,-8.106,w+.218,.184,.978,m.oak)
          B(x,3.609,-8.106,w+.491,.124,.961,m.walnut)
          B(x,3.918,-8.107,w,.463,.384,m.shade)
          for(let j=-2;j<=2;j++)B(x+j*w*.184,3.924,-8.108,.078,.542,.622,m.oak)
       }
       B(0,4.264,-2.551,6.441,.992,.327,m.walnut)
       B(0,1.861,-2.671,.859,3.721,.643,m.stone)
       for(let s of S)B(s*.392,1.684,-2.944,.083,3.464,.102,m.edge)
       B(-10.471,2.438,-9.496,.693,4.929,1.872,m.stone)
       B(10.346,2.489,-9.624,.73,4.985,1.817,m.ash)
    }
    function benched(j){
       const m=c.room,[lo,hi,start,count,step]=PEWS[j]
       const w=hi-lo,x=(hi+lo)*.5
       for(let i=0;i<count;i++){
          const d=start+i*step
          if(skipped(lo,d))continue
          const trim=i%4===0?m.oak:m.walnut
          B(x,.477,-d+.287,w,.947,.103,trim,0,.073)
          B(x,.957,-d+.32,w+.023,.112,.128,m.oak)
          B(x,.439,-d,w,.094,.517,m.walnut)
          B(x,.493,-d,w-.097,.028,.458,m.cloth)
          B(x,.674,-d+.396,w-.05,.083,.129,m.oak)
          for(let s of S){
             const u=x+s*(w*.5-.019)
             B(u,.429,-d+.037,.11,.836,.681,m.oak)
             B(u,.857,-d+.073,.121,.05,.638,m.walnut)
             if(w>1.7&&i%2===0){
                B(u,.482,-d+.067,.123,.431,.347,m.walnut)
                B(u,.711,-d+.116,.125,.079,.289,m.oak)
             }
          }
          if(w<2.5)continue
          for(let t of [-1,0,1]){
             if((i+3*t+j)%4===0)continue
             const a=x+t*w*.271
             B(a,.839,-d+.382,.122,.276,.073,t===0?m.cloth:m.walnut,0,.114)
             B(a,.846,-d+.449,.14,.249,.041,m.vellum,0,.114)
          }
       }
    }
    function organ(){
       const m=c.room
       G(0,0,-8.617,PI,()=>{
          B(0,16.319,-.247,14.913,23.571,.341,m.stone)
          for(let s of S)B(8.527*s,8.192,-.248,4.667,6.926,.643,m.stone)
          B(0,5.123,.863,12.757,.786,2.178,m.edge)
          B(0,5.226,1.933,13.297,.232,.379,m.ivory)
          B(0,5.656,1.807,12.704,.821,.497,m.oak)
          B(0,6.103,1.831,13.117,.171,.531,m.walnut)
          for(let j=-8;j<=8;j++){
             const x=j*.721
             B(x,5.687,2.011,.61,.519,.123,m.walnut)
             B(x,5.688,2.101,.481,.437,.062,m.oak)
             B(x,5.694,2.139,.067,.367,.037,m.gold)
             B(x,4.687,1.712,.183,.381,.456,m.walnut)
          }
          B(0,7.663,.511,2.973,3.257,1.174,m.honey)
          for(let j=-3;j<=3;j++)B(j*.397,7.22,1.117,.343,1.664,.068,m.oak)
          B(0,7.681,1.231,1.122,.719,.198,m.lit)
          B(0,7.213,1.383,1.312,.221,.344,m.walnut)
          for(let j=0;j<=13;j++)B((j-6.5)*.083,7.371,1.447,.073,.084,.302,m.vellum)
          for(let s of S){
             beam(s*1.369,8.241,s*2.096,9.177,.694,.361,1.179,m.honey)
             B(s*1.467,7.488,1.24,.133,2.363,.184,m.honey)
          }
          B(0,9.274,.602,4.864,.333,1.431,m.oak)
          B(0,9.448,.609,4.927,.151,1.478,m.gold)
          B(0,11.573,.537,4.596,4.298,1.076,m.walnut)
          for(let j=-3;j<=3;j++){
             const x=j*.643,h=j===0?4.712:3.978+.166*(abs(j)%2)
             const z=1.316+.13*(j===0||abs(j)===3?1:0)
             for(let i=-2;i<=2;i++){
                const u=x+i*.117,a=h-.189-.119*abs(i)*.614,b=z+.096*cos(i*.619)
                R(u,9.514,b,u,9.514+a,b,.051,m.silver,7)
                R(u,9.772,b,u,9.917,b,.054,m.shade,7)
                if(abs(j)===2){
                   R(u,11.171,b,u,11.231,b,.053,m.gold,7)
                   R(u,11.239,b,u,11.31,b,.051,m.shade,7)
                }
             }
             for(let s of S){
                B(x+s*.313,9.486+h*.497,z,.072,h,.149,m.honey)
                beam(x+s*.304,9.481+h,x,9.341+h,z+.101,.046,.094,m.gold)
                beam(x+s*.304,9.51,x,9.819,z+.084,.069,.099,m.gold)
             }
             B(x,9.541+h,z-.327,.774,.171,.893,m.oak)
             B(x,9.666+h,z-.296,.801,.071,.903,m.gold)
             if(j===0||abs(j)===3){
                const b=9.708+h
                for(let i=0;i<5;i++){
                   const u=x+.284*cos(PI*i*.4),v=z-.216+.277*sin(PI*i*.4)
                   R(u,b,v,u,b+.802,v,.033,m.honey,6)
                }
                R(x,b+.81,z-.217,x,b+.917,z-.217,.341,m.gold,8)
                cone(x,b+.91,z-.217,.341,.509,m.oak,8)
                E(x,b+1.536,z-.219,.067,.094,.068,m.gold)
             }
          }
          for(let s of S)G(s*2.29,9.492,1.196,-s*.318,()=>{
             const w=2.013
             B(s*w*.5,2.056,0,w,4.113,.159,m.indigo)
             for(let i of [0,1]){
                B(i*s*w,2.062,.026,.094,4.196,.176,m.gold)
                B(s*w*.5,i*4.114,.036,w+.069,.074,.157,m.gold)
             }
             B(s*w*.717,2.687,.089,.193,2.692,.056,m.silver)
             for(let v of [3.872,.229])for(let u of [.244,w-.244])ring(s*u,v,.106,.123,.021,m.gold,8)
          })
          B(0,6.747,1.912,6.817,.064,.066,m.gold)
          for(let j=-11;j<=11;j++){
             B(j*.306,6.403,1.909,.033,.682,.041,m.walnut)
          }
          for(let s of S){
             B(5.517*s,11.127,.133,.276,9.446,.386,m.ivory)
             pendant(5.146*s,8.417,1.371,15.869,.814,8)
          }
          B(0,15.846,.054,12.923,.217,.559,m.ivory)
          // Two thinner doors complete the group of five under the loft.
          for(let x of [-2.748,2.748]){
             B(x,1.584,-.063,1.448,3.149,.097,m.walnut)
             for(let j of S){
                B(x+j*.318,1.384,.004,.589,2.531,.068,m.oak)
                B(x+j*.312,2.053,.053,.482,.956,.039,m.shade)
                B(x+j*.073,1.191,.083,.029,.417,.077,m.gold)
             }
          }
          for(let [x,w] of [[0,4.164],[-2.748,1.433],[2.748,1.433],[-4.581,2.287],[4.581,2.287]]){
             const y=x===0?3.316:3.061,h=x===0?.947:1.089
             const row=arch(x,y,w,h)
             sheet(row,.148,m.shade)
             arc(x,y,.197,w,h,.093,m.ivory)
             for(let [u,v] of row.slice(1,-1))R(x,y,.181,u,v,.179,.026,m.gold,5)
          }
       })
       rosette(0,21.017,-8.742,3.867,true)
    }
    function saintInside(x,y,z,w,h,m,id){
       const r=c.room
       B(x,y+.481*h,z-.073,w,h,.142,r.shade)
       B(x,y+.131*h,z+.022,w*.947,h*.146,.239,r.edge)
       head(x,y+.165*h,z+.219,w*.79,h*.601,m,id%3)
       B(x,y+.819*h,z+.105,w*1.117,h*.054,.508,m)
       for(let s of S){
          B(x+w*.489*s,y+.476*h,z+.154,.101*w,h*.926,.283,m)
          cone(x+w*.476*s,y+.89*h,z+.167,w*.125,.316*h,m)
       }
       cone(x,y+.832*h,z+.151,w*.433,.349*h,m)
       arc(x,y+.679*h,z+.251,w*.918,h*.126,.043,m,3)
    }
    function screen(){
       const m=c.room
       const z=-63.817
       B(0,13.321,z-.841,13.861,27.112,1.309,m.ash)
       B(0,10.327,z-.119,13.469,19.382,.293,m.edge)
       for(let i=-1;i<=1;i++){
          const h=i===0?6.657:5.69,w=i===0?2.797:1.877,y=i===0?17.219:16.086,x=i*3.695
          B(x,y+h*.404,z-.193,w+.319,h,.542,m.edge)
          tracery(x,y,z+.12,w,h,i===0?3:2,true,5)
          arc(x,y+h-w*.626,z+.32,w+.602,w*.761,.105,m.ivory)
          const peak=y+h+.363
          for(let s of S){
             beam(x,peak+.879,x+s*(w*.5+.337),peak-.317,z+.284,.09,.136,m.ivory)
             cone(x+s*(w*.427),peak-.812,z+.262,.146,1.483,m.ivory)
          }
       }
       for(let [y,w,t] of [[1.684,13.691,.538],[4.313,13.622,.336],[7.109,7.411,.272],[11.555,6.339,.221],[15.622,13.446,.269]]){
          B(0,y,z+.242,w,.169,t,m.ivory)
          B(0,y+.132,z+.213,w-.263,.074,t+.062,m.gold)
       }
       B(0,4.312,z+.411,7.618,5.211,.618,m.stone)
       for(let j=-3;j<=3;j++){
          const x=j*1.018
          B(x,5.338,z+.733,.796,2.313,.259,m.shade)
          arc(x,6.006,z+.892,.873,.724,.049,m.ivory,4)
          B(x-.489,5.394,z+.792,.087,2.529,.238,m.ivory)
       }
       B(0,7.009,z+.708,7.571,.182,.681,m.ivory)
       B(0,8.824,z+.738,3.63,3.343,.499,m.ivory)
       for(let j=-3;j<=3;j++){
          const x=j*.482
          B(x,8.832,z+.997,.053,3.184,.081,m.gold)
          for(let y of [7.416,10.312])ring(x,y,z+1.032,.186,.033,m.gold,9)
       }
       B(0,10.753,z+.797,3.837,.137,.711,m.gold)
       for(let t of S){
          B(t*1.93,8.856,z+.771,.214,4.377,.456,m.ivory)
          cone(t*1.93,10.841,z+.771,.247,1.318,m.ivory)
       }
       cross(0,7.423,z+1.24,3.371,m.lit)
       cross(0,7.601,z+1.411,2.976,m.gold)
       for(let s of S){
          for(let j=0;j<7;j++){
             const x=s*(.541+j*.936)
             const tall=j===0||j===3||j===5
             const h=tall?22.53-abs(x)*.412:14.114
             B(x,h*.5+1.613,z+.191,.097,h,.387,m.ash)
             cone(x,h+1.61,z+.177,.146,1.651,m.ivory)
             if(j<2)continue
             const y0=j===2?7.612:3.336
             for(let y=y0;y<15.003;y+=3.572){
                saintInside(x-.434*s,y,z+.343,.728,3.011,m.ivory,j+Math.round(y))
             }
          }
          for(let j=0;j<3;j++){
             const x=s*(2.167+j*.422)
             B(x,17.099,z+.303,.099,8.083,.111,m.ivory)
             cone(x,21.146,z+.312,.097,2.279,m.ivory)
          }
          saintInside(s*2.116,16.738,z+.262,.698,3.628,m.ivory,2)
          saintInside(s*5.681,16.029,z+.297,.831,3.972,m.ivory,1)
       }
       for(let j=-1;j<=1;j++)saintInside(j*1.146,11.329,z+.432,.972,4.627,m.ivory,j+1)
       for(let i=-5;i<=5;i++){
          const x=i*1.137,y=26.307-abs(i)*.663
          cone(x,y-.627,z-.271,.143,.919,m.ivory,5)
          B(x,y-1.481,z-.26,.112,2.041,.137,m.ivory)
       }
       // High altar and the embroidered frontal.
       B(0,2.131,-60.489,5.747,1.283,1.676,m.stone)
       B(0,2.741,-60.468,6.063,.217,1.812,m.ivory)
       B(0,2.137,-59.586,5.722,1.063,.112,m.cloth)
       for(let i=-4;i<=4;i++){
          cross(i*.603,1.803,-59.498,.626,m.gold)
          if(!i||i%2===0)continue
          R(.69*i,2.774,-60.462,.69*i,3.634,-60.462,.043,m.gold,7)
          R(.69*i,3.587,-60.462,.69*i,3.964,-60.462,.038,m.vellum,7)
          E(.69*i,4.002,-60.462,.032,.097,.031,m.lantern)
       }
       cross(0,2.821,-60.598,1.617,m.gold)
    }
    function choir(s){
       const m=c.room
       G(6.192*s,0,-54.197,-s*H,()=>{
          B(0,6.139,-1.201,14.851,12.607,2.116,m.stone)
          B(0,5.402,.073,13.619,6.407,.792,m.walnut)
          for(let j=-4;j<=4;j++){
             const x=1.421*j
             const h=4.071+1.236*cos(j*1.381)
             B(x,7.286,.144,1.361,4.242,.749,m.oak)
             for(let i=-3;i<=3;i++){
                const u=x+i*.16
                R(u,7.108,.561,u,7.168+h-.099*abs(i),.561,.068,m.silver,7)
                R(u,7.634,.561,u,7.766,.561,.077,m.shade,6)
             }
             B(x,6.828,.326,1.526,.244,.633,m.gold)
             B(x,7.142+h,.326,1.379,.224,.614,m.oak)
             for(let a of S)B(x+a*.642,6.263+h*.5,.483,.083,h+1.579,.319,m.walnut)
             cone(x,7.188+h,.345,.467,.774,m.walnut,4)
          }
          for(let i=0;i<2;i++){
             const z=1.608+i*1.341,y=1.432-i*.284
             B(0,y+.331,z,10.319,.647,1.194,m.walnut)
             B(0,y+1.471,z-.463,10.283,2.181,.147,m.oak)
             B(0,y+.747,z+.541,10.218,1.181,.11,m.walnut)
             B(0,y+1.363,z+.509,10.428,.09,.357,m.oak)
             for(let j=-5;j<=5;j++)B(j*1.003,y+1.17,z,.147,1.196,1.176,m.oak)
          }
          for(let j=-2;j<=2;j++){
             const x=j*2.321
             arc(x,4.571,.512,2.207,1.637,.083,m.walnut,4)
             B(x-1.095,3.013,.529,.231,3.313,.29,m.oak)
             cone(x-1.094,4.669,.537,.218,1.883,m.walnut)
          }
       })
    }
    function chancel(){
       const m=c.room
       for(let j=0;j<5;j++){
          const h=(j+1)*.156
          B(0,h-.146,-47.37-j*.348,13.067,.292,.349,m.ash)
          B(0,h-.033,-47.203-j*.348,13.116,.067,.111,m.ivory)
       }
       B(0,.362,-52.481,13.839,.836,7.091,m.floor)
       for(let i=0;i<4;i++)B(0,.796+i*.197,-56.151-i*.368,11.993,.392,.369,m.ivory)
       B(0,1.114,-60.836,13.621,.926,6.579,m.floor)
       for(let s of S){
          B(8.736*s,2.623,-45.941,4.091,5.269,.291,m.walnut)
          for(let j=0;j<4;j++){
             const x=s*(7.262+j*.947)
             B(x,2.362,-45.737,.797,4.586,.174,m.oak)
             arc(x,4.167,-45.496,.872,.61,.043,m.gold,4)
          }
       }
       for(let j=-3;j<=3;j++){
          const x=j*2.243
          R(x,.036,-46.445,x,.898,-46.445,.033,m.gold,7)
          R(x,.003,-46.445,x,.088,-46.445,.168,m.gold,8)
          E(x,.928,-46.445,.073,.073,.073,m.gold)
          if(j===3)break
          const line=[]
          for(let i=0;i<=8;i++)line.push([x+2.243*i/8,.882-.207*sin(PI*i/8),-46.445])
          mould(line,.021,m.cloth,5)
       }
       // Stepped octagonal pulpit and an inlaid lectern.
       G(-5.962,0,-44.617,0,()=>{
          R(0,.142,0,0,1.863,0,.367,m.stone,8)
          for(let [y,r] of [[.133,1.146],[.361,.747],[1.645,.743],[1.901,1.026],[2.174,1.132],[3.253,1.173]]){
             R(0,y-.086,0,0,y+.091,0,r,m.oak,8)
          }
          R(0,2.128,0,0,3.279,0,1.043,m.walnut,8)
          for(let i=0;i<8;i++)G(0,0,0,i*PI*.25+.3927,()=>{
             B(0,2.719,.991,.588,.918,.147,m.oak)
             head(0,2.227,1.124,.363,.841,m.walnut,i)
             arc(0,2.969,1.158,.73,.213,.041,m.gold,4)
          })
       })
       G(5.711,0,-44.843,.457,()=>{
          R(0,.148,0,0,1.487,0,.154,m.oak,8)
          R(0,.063,0,0,.26,0,.563,m.walnut,8)
          B(0,1.431,0,1.241,.162,.722,m.oak,0,.412)
          B(0,1.546,.024,.881,.088,.711,m.vellum,0,.412)
          cross(0,.608,.191,.562,m.gold)
       })
       G(-8.533,0,-10.623,0,()=>{
          R(0,.019,0,0,.779,0,.356,m.ivory,8)
          R(0,.671,0,0,.866,0,.626,m.stone,8)
          R(0,.853,0,0,.971,0,.691,m.ivory,8)
          R(0,.952,0,0,.983,0,.532,m.iron,11)
       })
       G(-9.082,0,-14.497,0,()=>{
          R(0,.051,0,0,.974,0,.061,m.iron,7)
          R(0,.038,0,0,.093,0,.386,m.iron,8)
          R(0,.972,0,0,1.061,0,.392,m.iron,8)
          for(let j=0;j<8;j++)R(.26*cos(j*PI*.25),1.068,.26*sin(j*PI*.25),.26*cos(j*PI*.25),1.233,.26*sin(j*PI*.25),.053,m.lit,6)
       })
    }
    function elevation(){
       // Trapezoidal side returns meet the sloping nave roof.
       B(0,14.256,-5.093,15.562,18.422,5.958,c.ashlar)
       B(0,25.311,-4.191,15.292,3.711,6.212,c.ashlar)
       B(0,5.111,-5.486,21.289,.563,5.527,c.grey)
       B(0,27.104,-4.386,13.591,.623,7.193,c.zinc)
       B(8.912,13.682,-5.549,4.818,16.701,5.312,c.ashlar)
       B(-17.348,5.539,-9.798,2.378,14.224,3.144,c.ashlar)
    }
    if(far){
       B(0,12.963,-33.634,15.364,29.961,64.127,CUT)
       B(8.916,7.379,-33.421,4.912,19.749,64.683,SHADE)
       B(-11.409,18.641,-5.218,10.015,42.191,9.949,CUT)
       B(-13.011,8.144,-41.618,10.573,21.494,65.273,CUT)
       B(0,11.823,.129,13.711,27.722,1.328,IVORY)
       R(0,20.283,.444,0,20.283,1.01,4.075,DARK,16)
       for(let s of S){
          B(s*5.802,13.448,1.148,2.052,30.801,3.346,CUT)
          B(s*5.802,29.878,.041,1.293,5.636,1.311,CUT)
       }
       return
    }
    mineral(k,c)
    windows(k,c)
    k.phases(stonework)
    if(fine)k.phases(function fittings(){
       details(k,c);carving(k,c)
       c.door??=new T.MeshStandardMaterial({color:0x473d35,metalness:.387,roughness:.183,
          side:T.DoubleSide,transparent:true,opacity:.511,depthWrite:false})
       c.door.userData.noShadow=true
       c.room??=roomMaterials(k,c)
    })
    k.phases(roof,elevation,belfry,fifthWings,staircase,portal,centralElevation,sideEntry,parish)
    for(let j=0;j<5;j++)k.phases(function elevation53(){chantry(j)})
    for(let j=0;j<9;j++)k.phases(function highWindows(){clerestory(j)})
    if(!fine)return
    k.phases(sculptedLintel,saintsGallery,carvingDetail,flags,narthex,organ,chantryAltar,chancel,screen)
    for(let i=0;i<9;i++)k.phases(function stoneVault(){naveBay(i)})
    for(let i=0;i<5;i++)k.phases(function chapel(){chantryRoom(i)})
    for(let i=0;i<PEWS.length;i++)k.phases(function benches(){benched(i)})
    for(let s of S)k.phases(function stalls(){choir(s)})
 }
})()
