// Fifth Avenue faces local +Z, 89th Street is at local −X. See
// research/guggenheim.md for measured anchors and interpreted geometry.
;(()=>{
window.Landmarks ||= {}
const {PI:pi,sin,cos,min,max,abs,hypot,sqrt,floor,round}=Math,tau=2*pi
const cx=11.44,cz=.57,g=.522,street=.041,pitch=3.64,turns=70/12
const mx=-22.16,mz=7.76,top=26.71
const sculptures=[4,18,28,44,52,64],niches=[11,23,35,47,59,69]
const clamp=t=>max(0,min(1,t))
const angle=t=>pi+t*tau
const phase=(x,z)=>((Math.atan2(-z,-x)/tau)+1)%1
const shell=t=>min(19.04,15.25+t*.616)
const ramp=t=>g+t*pitch
const inside=t=>8.63-.111*t-1.03*clamp((cos(angle(t)-3.82)-.903)/.097)**2
const outside=t=>shell(t)-.67
const radial=(a,r,y)=>[cx+r*cos(a),y,cz+r*sin(a)]
const level=(x,z,y)=>{
 const p=phase(x,z)
 return p+round((y-1.655-g)/pitch-p)
}
function walk(x,z,y=1.655){
 if(x< -31.03||x>31.15||z< -20||z>26.65)return null
 const transfer=window.GuggenheimWing?.walk(x,z,y)
 if(transfer!=null)return transfer
 const u=x-cx,v=z-cz,r=hypot(u,v),t=level(u,v,y)
 if(r<19.4&&t>=0&&t<=turns&&r>=inside(t)-.17&&r<outside(t)+.2)return ramp(t)
 if(r<=15.26||x> -7.71&&x<4.16&&z>=4.46&&z<=15.16)return g
 if(x> -7.71&&x<4.16&&z>15.16&&z<17.18)return g-(g-street)*clamp((z-15.16)/2.02)
 return street
}
function block(x,z,y=1.655){
 if(x< -31.5||x>31.25||z< -20.4||z>26.7)return false
 const wing=window.GuggenheimWing?.block(x,z,y)
 if(wing!=null)return wing
 const u=x-cx,v=z-cz,r=hypot(u,v),t=level(u,v,y),above=y-1.655-g
 if(t>=0&&t<=turns&&r>inside(t)-.22&&r<outside(t)+.41){
  if(r>outside(t)-.67||t>turns-.0025)return true
  if(t>.027&&r<inside(t)+.29)return true
  const bay=floor(t*12)
  if(niches.includes(bay)&&abs(r-outside(t)+1.96)<1.4&&abs(t*12-bay-.1044)*tau/12*r<.486)return true
  if(sculptures.includes(bay)&&abs(r-outside(t)+2.78)<.64&&abs(t*12-bay-.5)*tau/12*r<.64)return true
  const gap=abs(t*12-round(t*12))*tau/12*r
  return r>outside(t)-3.36&&gap<.28&&t>.025
 }
 if(above>.66)return true
 // The entrance is below the first coil. The north side of the floor
 // crosses the ramp at its low end, where the parapet deliberately opens.
 if(x> -7.64&&x<4.15&&z>5&&z<17.55){
  if(z<14.2&&x< -4.93)return true
  if(abs(z-13.78)<.34&&(x< -2.72||x>.46))return true
  if(abs(x+5.1)<.28&&z<13.86)return true
  if(x>3.33&&z<14.49&&z>13.5)return true
  if(abs(x+7.36)<.32&&z>14.91&&z<17.42)return true
  if(abs(x-3.85)<.29&&z>14.91&&z<17.42)return true
  if(hypot(x-2.21,z-10.21)<1.214)return true
  return false
 }
 if(r<15.56){
  const p=phase(u,v)
  if(r>14.35||p>.685&&p<.823&&r>13.315)return true
  if(r>inside(p)-.29&&p>.024&&p<.655)return true
  const fx=u+5.45,fz=v-1.35
  if(hypot((fx*.984-fz*.179)/1.28,(fz*.984+fx*.179)/1.936)<1)return true
  if(hypot(u-4.89,v-4.52)<1.28)return true
  return false
 }
 if(x> -30.64&&x< -5&&z> -14.96&&z<5.95)return true
 if(hypot(x-mx,z-mz)<6.43)return true
 if(x> -24&&x< -4.92&&z<13.98&&z>4.31)return true
 if(x> -3.2&&x<19.39&&z<0&&z> -19.78)return true
 if(x>18&&x<30.78&&z> -16.19&&z<4.79)return true
 if(x>=17.39&&x<28.41&&z>4.33&&z<14.52)return true
 if(x>4.175&&x<17.685&&z>12.51&&z<15.665)return true
 if(hypot(x-19.97,z-16.25)<.88||hypot(x+24.4,z-14.64)<.89)return true
 if(abs(abs(x+1.02)-7.97)<.53&&abs(z-20.29)<.34)return true
 return false
}
const sets=new WeakMap()
function materials(k,near,jobs){
 const shared=sets.get(k.shared)
 if(shared&&(!near||shared.art))return shared
 const T=k.T,r=k.rng(54177)
 const paint=(w,h,fn,lit=0,count=0)=>{
  let c
  const map=k.tex(w,h,ctx=>c=ctx),mat=new T.MeshStandardMaterial({map,roughness:.73})
  if(count){
   for(let j=0;j<count;j+=7)jobs.push(function drawBays(){
    fn(c,w,h,j,min(j+7,count))
    if(j+7>=count)map.needsUpdate=true
   })
  }else jobs.push(function drawFinish(){fn(c,w,h);map.needsUpdate=true})
  if(lit){mat.emissive.setHex(0xffffff);mat.emissiveIntensity=lit;mat.emissiveMap=map}
  return mat
 }
 function speckle(c,n,d,colors,w,h){
  for(let i=0;i<n;i++){
   if(!(i%94))c.fillStyle=colors[floor(r()*colors.length)]
   c.fillRect(w*r(),h*r(),.5+r()*d,.5+r()*d)
  }
 }
 const surface=shared?.surface||paint(512,512,(c,w,h)=>{
  // Fine sprayed aggregate under off-white paint. Avoid repeating
  // rectangular stripes around the outer spiral and entrance ribbon.
  c.fillStyle='#e5e3da';c.fillRect(0,0,w,h)
  speckle(c,4600,2,['#f2eee4','#d9d7ce','#efece1','#d1cec6'],w,h)
  speckle(c,260,.4,['#928e87','#acaba3'],w,h)
  c.fillStyle='#94877607'
  for(let i=0;i<147;i++)c.fillRect(w*r(),0,.9+5.2*r(),h)
 })
 surface.map.wrapS=surface.map.wrapT=T.RepeatWrapping
 surface.map.repeat.set(.176,.176)
 // The name is modeled in relief. Reuse a quarter of its old canvas
 // for the dark metal faces and the two small admission decals.
 const title=shared?.title||paint(512,128,(c,w,h)=>{
  const finish=c.createLinearGradient(0,0,0,60)
  finish.addColorStop(0,'#4a4941');finish.addColorStop(.4,'#262928')
  finish.addColorStop(.76,'#222222');finish.addColorStop(1,'#363734')
  c.fillStyle=finish;c.fillRect(0,0,w,h)
  for(let i=0;i<57;i+=2){
   c.fillStyle=i%6?'#9b9d8e14':'#11131524';c.fillRect(0,i,w,1)
  }
  c.fillStyle='#1e282c';c.fillRect(0,64,w,64)
  c.font='bold 25px Arial';c.textBaseline='middle';c.textAlign='center'
  c.fillStyle='#f4f1e8';c.fillText('ENTRANCE',128,97);c.fillText('EXIT',384,97)
 })
 title.alphaTest=.39;title.userData.noShadow=true
 const dome=shared?.dome||new T.MeshStandardMaterial({color:0xcddde3,emissive:0xc4e1f8,emissiveIntensity:1.24,roughness:.37,side:T.DoubleSide})
 dome.userData.noShadow=true
 // Delay the interior texture atlas until the player reaches the block.
 const m={surface,title,dome}
 function inside(){
  const r=k.rng(67221)
  const terrazzo=paint(384,384,(c,w,h)=>{
   c.fillStyle='#bcb3a2';c.fillRect(0,0,w,h)
   speckle(c,11220,2.21,['#c7bfb1','#807567','#958b80','#d6cbbb','#dbd4c6'],w,h)
   speckle(c,460,.84,['#625e51','#6c6558','#504338'],w,h)
  },.105)
  terrazzo.map.wrapS=terrazzo.map.wrapT=T.RepeatWrapping
  
  // The upper and lower floors share the same local frame. Estimate the soft
  // reflection of the skylight and the annular coves analytically. No second
  // camera, cube map or screen-space reflection pass.
  const back=new T.Matrix4()
  const finish=(m,key,f)=>{
   m.customProgramCacheKey=()=>key
   m.onBeforeCompile=q=>{
    q.uniforms.gugBack={value:back}
    if(key==='Guggenheim pool')q.uniforms.gugTime=k.time||{value:0}
    const header='uniform float gugTime;uniform mat4 gugBack;varying vec3 hallP;\n'
    q.vertexShader=header+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hallP=(gugBack*vec4(position,1.)).xyz;')
    q.fragmentShader=header+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+f)
   }
  }
  finish(terrazzo,'Guggenheim terrazzo',`
   vec2 v=hallP.xz-vec2(11.44,.57);
   float r=length(v);
   vec3 eye=(gugBack*vec4(cameraPosition,1.)).xyz-hallP;
   float floorLevel=hallP.y-.522;
   float a=atan(v.y,v.x);
   float d=abs(fract(a*1.909859+.5)-.5)*.523599*r;
   float edge=14.58+.1692*floorLevel-r;
   float center=1.-smoothstep(6.5,12.,r);
   float contact=1.;
   if(floorLevel<.035){
    float pool=length((v-vec2(-5.45,1.35))*vec2(1.18,.728));
    contact*=.42+.58*smoothstep(1.,1.66,pool);
    contact*=.41+.59*smoothstep(1.08,1.61,distance(v,vec2(4.89,4.52)));
    contact*=.42+.58*smoothstep(.78,1.59,distance(hallP.xz,vec2(2.21,10.21)));
    contact*=.57+.43*smoothstep(0.,1.,abs(r-8.62)+3.*smoothstep(-.3,4.,v.y));
   }else{
    contact*=.618+.382*smoothstep(.1,.71,r-8.63+.0305*floorLevel);
   }
   float endwall=length(vec2(d,max(0.,edge-3.2)));
   float pad=.49+.51*smoothstep(.02,.88,edge);
   pad*=.526+.474*smoothstep(.01,.85,endwall);
   if(floorLevel>.035||v.y<0.&&v.x<-8.)contact*=pad;
   vec2 view=-eye.xz/max(.44,eye.y);
   vec2 mirror=v+view*max(2.,27.7-hallP.y);
   float R=length(mirror);
   float sky=(1.-smoothstep(8.4,10.,R))*center;
   float k=abs(fract(atan(mirror.y,mirror.x)*1.909859+.5)-.5)*.523599*R;
   float shine=sky*(.3+.7*smoothstep(.02,.55,k));
   float curve=length(v+3.33*view);
   float band=1.-smoothstep(.23,1.52,abs(curve-8.88));
   float lit=1.-smoothstep(.42,1.76,abs(curve-14.18-.1692*floorLevel));
   float strength=.8+.51*center+.153*floorLevel/21.;
   vec3 gleam=vec3(.245,.262,.291)*shine+vec3(.083,.078,.074)*band+.066*lit;
   diffuseColor.rgb=contact*(strength*diffuseColor.rgb*vec3(1.067,1.,.904)+gleam);
  `)
  const water=new T.MeshBasicMaterial({color:0x578080})
  finish(water,'Guggenheim pool',`
   vec2 p=hallP.xz-vec2(5.99,1.92);
   float r=length(p);
   vec2 eye=(gugBack*vec4(cameraPosition,1.)).xz-hallP.xz;
   float wave=sin(r*48.1-5.2*gugTime+.7*sin(p.x*9.+gugTime));
   float glass=sin(p.x*44.+wave*3.47+p.y*7.32)+sin(p.y*57.-wave*3.68+eye.x*.3);
   float sheen=smoothstep(1.06,1.92,glass);
   float glint=smoothstep(.88,.984,wave)*smoothstep(-.15,.41,glass);
   diffuseColor.rgb=vec3(.059,.116,.118)+vec3(.41,.473,.47)*(.098*wave+.36*sheen+glint+.104*smoothstep(1.,6.,length(eye)));
  `)
  water.userData.noShadow=true
  terrazzo.roughness=.315
  terrazzo.map.wrapS=terrazzo.map.wrapT=T.RepeatWrapping
  terrazzo.map.repeat.set(.426,.426)
  const notice=paint(256,512,(c,w,h)=>{
   c.fillStyle='#1e252a';c.fillRect(0,0,w,h)
   c.fillStyle='#f6f2e8';c.textAlign='center';c.font='bold 26px Arial';c.fillText('GUGGENHEIM',128,54,227)
   c.fillRect(20,82,216,2);c.font='25px Arial';c.fillText('Entrance',128,201);c.font='72px Arial';c.fillText('↑',128,309)
   c.font='17px Arial';c.fillText('FIFTH AVENUE',128,461)
  },.17)
  const guide=paint(1024,512,(c,w,h)=>{
   c.fillStyle='#efece3';c.fillRect(0,0,w,h)
   c.save();c.translate(256,256);c.fillStyle='#b19b75'
   c.beginPath();c.arc(0,0,256,0,tau);c.fill()
   c.strokeStyle='#574936'
   for(let radius of [251,244,197,192,58,49]){
    c.lineWidth=3;c.beginPath();c.arc(0,0,radius,0,tau);c.stroke()
   }
   const line='LET EACH MAN EXERCISE THE ART HE KNOWS   •   ARISTOPHANES   •   '
   c.fillStyle='#332b1c';c.font='bold 24px Georgia';c.textAlign='center'
   for(let glyph of line){c.fillText(glyph,0,-211);c.rotate(tau/line.length)}
   for(let j=0;j<12;j++){
    c.rotate(pi/6);c.beginPath()
    c.moveTo(0,56);c.quadraticCurveTo(-6,123,0,192)
    c.moveTo(0,56);c.quadraticCurveTo(32,111,86,168);c.stroke()
   }
   c.font='bold 46px Georgia';c.fillText('G',0,15)
   c.restore()
   const chapters=['Lines of arrival','A river in motion','Forms of stone','After the sun','Under the trees','Light returning']
   for(let i=0;i<6;i++){
    const y=85*i
    c.fillStyle='#a55d3e';c.font='bold 53px Arial';c.fillText('0'+(i+1),525,y+62)
    c.fillRect(611,y+17,2,53)
    c.fillStyle='#25241f';c.font='bold 15px Arial'
    c.fillText('L I N E    /    T I D E    /    S T O N E',634,y+28)
    c.font='32px Georgia';c.fillText(chapters[i],633,y+63)
   }
  },.15)
  // Line • Tide • Stone. An invented six-part exhibition, with a different
  // colour family on each coil. Source drawings, wall text, labels, display
  // cards and book covers live together in one texture.
  const art=paint(1920,1728,(c,w,h,start,end)=>{
   const palettes=[
    ['#efe4cd','#0b2938','#aa3725','#cb833b','#f8f2e3','#6d9587','#2c2626'],
    ['#c7c9b7','#14444d','#376e77','#efb963','#e7e4cf','#a74336','#183040'],
    ['#e7e4dc','#242728','#835248','#505447','#f7f5ea','#c18e49','#393432'],
    ['#f5c1a4','#213045','#c34538','#fb9038','#f9f1de','#93323a','#452530'],
    ['#d2ddcf','#175348','#537557','#e49457','#f6f2df','#d7a044','#15262b'],
    ['#2c354c','#638d95','#d78e60','#faddae','#f3eed4','#edb6a3','#10192a']]
   const works=['Soundings','Threshold','An open hand','Confluence','Towards evening','Wind on the water','Afterimage','Interval','Reflection','Still life','Study of leaves','Counterpoint']
   const mediums=['Pigment on canvas','Oil on linen','Ink and gouache','Painted paper collage','Oil on canvas','Acrylic on panel','Ink on rice paper','Cut paper','Watercolour and ink','Tempera on board','Ink on paper','Oil and chalk']
   function dot(x,y,a,b,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill()
   }
   function patch(...points){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fill()
   }
   function stroke(width,...points){
    c.beginPath();c.lineWidth=width
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
   }
   function text(t,x,y,size,width,weight='',font='Arial'){
    c.font=weight+' '+size+'px '+font;c.fillText(t,x,y,width)
   }
   const serial=i=>String(i+1).padStart(2,'0')
   for(let i=start;i<end;i++){
    const ch=floor(i/12),p=palettes[ch],part=(i*5+ch*3)%12,s=256
    c.save();c.translate(i%10*192,floor(i/10)*192)
    c.scale(.75,.75);c.beginPath();c.rect(0,0,s,s);c.clip()
    c.fillStyle=p[0];c.fillRect(0,0,s,s)
    if(part===0||part===8){
     // Copper sun, far ridge and broken wet reflections.
     const grad=c.createLinearGradient(0,0,0,256),sun=51+137*r(),water=128+40*r()
     for(let [t,v] of [[0,1],[.41,0],[.62,3],[.631,0],[1,2]])grad.addColorStop(t,p[v])
     c.fillStyle=grad;c.fillRect(0,0,s,s)
     c.fillStyle=p[4];dot(sun,103,part===0?32:20,32)
     for(let j=0;j<4;j++){
      c.fillStyle=p[[3,5,2,1][j]];c.globalAlpha=.42+j*.15
      let d=water-(4-j)*12
      c.beginPath();c.moveTo(0,water)
      for(let x=0;x<=260;x+=4)c.lineTo(x,d-14*sin(.036*x+j*1.64)-10*r())
      c.lineTo(256,water);c.fill()
     }
     c.globalAlpha=1
     for(let j=0;j<360;j++){
      const x=r()*254,y=water+r()*(256-water)
      c.fillStyle=p[abs(x-sun)<22&&r()>.31?4:floor(r()*7)]
      c.globalAlpha=.23+.5*r();c.fillRect(x,y,2+r()*24,.62+r()*2.35)
     }
     c.fillStyle=p[6];c.globalAlpha=.91
     for(let j=0;j<22;j++){
      const x=r()*257,h=6+r()**3*64
      c.fillRect(x,water-h,3+r()*9,h)
      c.fillRect(x+1.5,water-h*1.16,.73,h*.19)
     }
    }else if(part===1||part===11){
     // Impasto studies with bristles of uneven length.
     c.translate(128,129);c.rotate((r()-.5)*.96)
     for(let j=0;j<26;j++){
      const x=r()*301-150,y=r()*240-125,w=10+60*r(),h=17+r()*108
      c.fillStyle=p[floor(r()*7)];c.globalAlpha=.56+.42*r()
      patch(x,y,x+w,y+3*r(),x+w-5,y+h,x+2,y+h-3)
      c.globalAlpha=.2
      for(let n=0;n<9;n++)c.fillRect(x+r()*w,y-r()*10,.3+r()*6,h+r()*22)
     }
    }else if(part===2||part===10){
     // Branching harvest, silhouettes over an off-centre disc.
     c.fillStyle=p[part===10?5:2];dot(145,98,77,85,.31)
     c.strokeStyle=c.fillStyle=p[6]
     for(let j=0;j<6;j++){
      const u=50+151*r(),v=(r()-.5)*116,h=112+r()*133
      let x=u,y=260
      for(let m=1;m<=10;m++){
       const X=u+v*m*m/100,Y=260-m*h/10
       stroke(3.116-.236*m,x,y,X,Y)
       if(m>2)for(let d of [-1,1]){
        c.fillStyle=m<7&&r()>.49?p[1]:p[6]
        dot(X+d*9,Y-11,12+17*r(),1.4+r()*4.7,d*.83)
       }
       x=X;y=Y
      }
     }
    }else if(part===3||part===7){
     c.translate(125,129);c.rotate(.2+r()*pi)
     for(let j=0;j<15;j++){
      c.rotate(.17+r()*.94)
      const u=r()*60,x=6+33*r()
      c.fillStyle=p[(j+2)%7];c.globalAlpha=.43+.56*r()
      patch(-x,-u,x,-u+11,x*.4,130,0,28,-x,83)
     }
     c.globalAlpha=1;c.strokeStyle=p[6]
     for(let n=0;n<5;n++)stroke(.3+r()*2,-140,8+n*4,130,80-8*n)
     c.fillStyle=p[3];dot(38,-53,14,14)
    }else if(part===4||part===5){
     for(let j=0;j<10;j++){
      c.fillStyle=p[(j+1)%7];const y=17+j*27
      c.beginPath();c.moveTo(0,y)
      c.bezierCurveTo(82,y-116*r(),172,y+134*r(),256,y-37*r())
      c.lineTo(s,s);c.lineTo(0,s);c.fill()
     }
     c.fillStyle=p[4];dot(192,41,19,19)
     for(let j=0;j<26;j++){
      c.strokeStyle=p[4];c.lineWidth=.76;c.beginPath()
      c.moveTo(0,139+3*j);c.bezierCurveTo(78,25+5*j,94,211+2*j,s,95+6*j);c.stroke()
     }
    }else if(part===6){
     for(let j=0;j<9;j++){
      c.strokeStyle=p[(j+2)%7];c.lineWidth=.8+13*r()
      c.beginPath();c.moveTo(r()*255,20+r()*200)
      for(let t=0;t<4;t++)c.bezierCurveTo(300*r(),272*r(),242*r(),336*r(),233*r(),240*r())
      c.stroke()
     }
     for(let n=0;n<48;n++){c.fillStyle=p[n%7];dot(256*r(),256*r(),.7+2*r(),1+4*r())}
    }else{
     c.fillStyle=p[5];c.fillRect(0,141,s,115)
     c.fillStyle=p[6];dot(147,193,81,14,.1)
     for(let j=0;j<3;j++){
      const x=46+j*62+r()*18,y=186+j*7,h=103*r()+25,w=24+r()*26
      c.fillStyle=p[[2,1,3][j]]
      c.fillRect(x-w*.5,y-h,w,h)
      dot(x,y,w*.5,8);dot(x,y-h,w*.5,6)
      c.fillRect(x-w*.29,y-h-15,w*.58,17)
      c.fillStyle=p[6];dot(x,y-h-16,w*.31,3)
      c.fillStyle=p[4];c.fillRect(x-w*.38,y-h+5,2,h*.84)
     }
    }
    c.globalAlpha=.127;speckle(c,70,2.11,['#242321','#faf6f2'],s,s)
    c.restore()
    // Label keyed to the piece and the room.
    const x=i%10*192,y=1344+floor(i/10)*48
    c.fillStyle='#eae7df';c.fillRect(x,y,192,48)
    c.fillStyle='#242323'
    text(serial(i)+'   '+works[part],x+6,y+17,14,174,'bold')
    text(mediums[part],x+6,y+30,10,174)
    text('LINE   /   TIDE   /   STONE      •      '+serial(ch),x+6,y+41,8,174)
   }
   if(end!==70)return
   const tags=['MUSEUM STORE','GUGGENHEIM','ADMISSIONS   /   i','GALLERIES  →','5TH AVENUE   ↓','TICKETS','INFORMATION','THE ROTUNDA','BAG CHECK','EXIT']
   for(let i=0;i<10;i++){
    c.fillStyle=i%2?'#1c2125':'#f1efe8';c.fillRect(i*192,1680,192,48)
    c.fillStyle=i%2?'#eeeae2':'#1c2125';c.textAlign='center'
    text(tags[i],96+192*i,1711,i===1?21:18,170,'bold')
    c.textAlign='left'
   }
  },.293,70)
  // Bake the spill of two spotlights and contact shadows per bay into a
  // repeating plaster finish, so there are no moving per-gallery lights.
  const gallery=paint(512,256,(c,w,h)=>{
   const occlusion=c.createLinearGradient(0,0,0,h)
   for(let [v,o] of [[0,'#aca89e'],[.09,'#ddd8ca'],[.68,'#e7e1d4'],[.94,'#cec5b4'],[1,'#948671']])occlusion.addColorStop(v,o)
   c.fillStyle=occlusion;c.fillRect(0,0,w,h)
   for(let x of [193,319]){
    c.save();c.translate(x,72);c.scale(.507,1)
    const spot=c.createRadialGradient(0,0,3,0,0,168)
    spot.addColorStop(0,'rgba(255,255,251,.92)');spot.addColorStop(.62,'rgba(255,251,220,.59)');spot.addColorStop(1,'rgba(255,238,203,0)')
    c.fillStyle=spot;c.fillRect(-180,-170,360,341);c.restore()
   }
   const sides=c.createLinearGradient(0,0,w,0)
   for(let [v,o] of [[0,.45],[.033,.14],[.21,0],[.79,0],[.967,.14],[1,.45]])sides.addColorStop(v,'rgba(81,64,53,'+o+')')
   c.fillStyle=sides;c.fillRect(0,0,w,h)
  },.218)
  gallery.map.wrapS=T.RepeatWrapping
  gallery.map.repeat.set(12/89,1/hypot(pitch-.193,.366))
  const face=paint(64,128,(c,w,h)=>{
   const shade=c.createLinearGradient(0,0,0,h)
   for(let [v,o] of [[0,'#fffefa'],[.05,'#f3efe3'],[.86,'#e7e3de'],[1,'#bfbebb']])shade.addColorStop(v,o)
   c.fillStyle=shade;c.fillRect(0,0,w,h)
  },.181)
  face.map.repeat.set(1,1/1.174)
  const light=new T.MeshBasicMaterial({color:0xfff3d7})
  const walls=new T.MeshStandardMaterial({color:0xece6d9,emissive:0xc0bcad,emissiveIntensity:.16,roughness:.61})
  const returnWall=new T.MeshStandardMaterial({color:0xd6d2c9,emissive:0xfff9f5,emissiveIntensity:.104,roughness:.8})
  finish(returnWall,'Guggenheim coves',`
    vec2 v=hallP.xz-vec2(11.44,.57);
    float r=length(v);
    float d=abs(fract(atan(v.y,v.x)*1.909859+.5)-.5)*.523599*r;
    float edge=14.58+.1692*(hallP.y-.522)-r;
    float bright=smoothstep(.2,1.7,edge)*(1.-smoothstep(1.7,5.32,edge));
    float lip=1.-smoothstep(.04,.65,abs(r-8.88+.0305*hallP.y));
    float occl=.58+.42*smoothstep(.08,.96,length(vec2(d,max(0.,edge-3.55))));
    diffuseColor.rgb*=occl*(.69+.59*bright+.83*lip+.26*smoothstep(11.,23.,hallP.y))*vec3(.88,.967,1.126);
  `)
  Object.assign(m,{back,water,guide,terrazzo,walls,returnWall,notice,art,light,gallery,face})
 }
 if(near)inside()
 jobs.push(function keepFinishes(){sets.set(k.shared,m)})
 return m
}
function build(k,b,lod=0){
 const T=k.T,{box:B,rod:R}=k,near=lod===0,far=lod===2,rnd=k.rng(1959)
 const wing=near&&window.GuggenheimWing,stages=k.phases||((...jobs)=>jobs.forEach(fn=>fn())),jobs=[]
 const mat=far?{}:materials(k,near,jobs),ivory=0xe4dfd2,cream=0xd2cbbc,plaster=far?ivory:mat.surface,shadow=0x88877e
 const metallic=near?k.finish('steel'):0x837f75,glass=near?k.finish('glass'):0x27383d
 const black=0x292a2b,brass=0xa8844f,stone=far?0xbaafa1:k.finish('ashlar')
 function mesh(pos,idx,uv,m){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(uv)geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(idx);geom.computeVertexNormals();k.add(geom,m)
 }
 function panel(x,y,z,w,h,a,m){
  const geo=new T.PlaneGeometry(w,h)
  k.add(geo,m,new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
 }
 function post(x,z,lo,hi,r,m,n=12){R(x,lo,z,x,hi,z,r,m,n)}
 // Positive winding produces an upward face for a strip going outward
 // or a face into the atrium for a strip going upward.
 function strip(a,b,n,point,m,scale=1){
  const P=[],I=[],U=[]
  for(let i=0;i<=n;i++){
   const t=a+(b-a)*i/n,[u,v]=point(t),j=i*2
   P.push(...u,...v)
   U.push(t*scale,0,t*scale,hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]))
   if(i)I.push(j-2,j,j-1,j-1,j,j+1)
  }
  mesh(P,I,U,m)
 }
 function ring(x,z,ri,ro,y,m,n=64,down=false,a=0,b=tau){
  const R=down?ro:ri,S=down?ri:ro
  strip(a,b,n,t=>[[x+R*cos(t),y,z+R*sin(t)],[x+S*cos(t),y,z+S*sin(t)]],m,(ri+ro)*.5)
 }
 function drum(x,z,r,y,Y,m,n=48,a=0,b=tau,inward=false){
  strip(a,b,n,t=>[[x+r*cos(t),inward?y:Y,z+r*sin(t)],[x+r*cos(t),inward?Y:y,z+r*sin(t)]],m,r)
 }
 function cylinder(x,z,r,y,Y,m,n=48){
  drum(x,z,r,y,Y,m,n)
  ring(x,z,0,r,Y,m,n)
  ring(x,z,0,r,y,m,n,true)
 }
 function prism(p,y,Y,m,curve=0){
  const shape=new T.Shape(p.map(([u,v])=>new T.Vector2(u,-v)))
  const geometry=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:Y-y})
  geometry.rotateX(-pi/2);geometry.translate(0,y,0)
  // Keep the sharp parapet and drip edges but not the facets around
  // the curved wall. ExtrudeGeometry splits all of its side normals.
  if(curve){
   const {normal:n,position:v}=geometry.attributes,lookup=new Map()
   for(let i=0;i<curve;i++){
    const [x,z]=p[i],[u,a]=p[max(0,i-1)],[w,b]=p[min(i+1,curve-1)]
    const d=hypot(w-u,b-a)
    lookup.set(round(x*1000)*1e5+round(z*1000),[(a-b)/d,(w-u)/d])
   }
   for(let i=0;i<v.count;i++)if(abs(n.getY(i))<.01){
    const a=lookup.get(round(v.getX(i)*1000)*1e5+round(v.getZ(i)*1000))
    if(a&&a[0]*n.getX(i)+a[1]*n.getZ(i)>.72)n.setXYZ(i,a[0],0,a[1])
   }
  }
  k.add(geometry,m)
 }
 function ribbon(t0,t1,n,section,m){
  strip(t0,t1,n,t=>{
   const [r1,y1,r2,y2]=section(t),a=angle(t)
   return [radial(a,r1,y1),radial(a,r2,y2)]
  },m,89)
 }
 function wallRibbon(t0,t1,n,section,m){
  if(!wing){ribbon(t0,t1,n,section,m);return}
  const [a,b]=wing.cuts
  ribbon(t0,a,round(n*(a-t0)/(t1-t0)),section,m)
  ribbon(b,t1,round(n*(t1-b)/(t1-t0)),section,m)
 }
 function outsideBowl(){
  // Five turns of exposed outer concrete, recessed dark clerestories and
  // undersides of the overhanging flared lips.
  const n=far?14:near?84:38
  if(far){
   ribbon(1,6,5*n,t=>[shell(t)+.57,ramp(t)+pitch-.3,shell(t),ramp(t)+.32],ivory)
   ribbon(1,6,5*n,t=>[shell(t),ramp(t)+.32,shell(t)-.12,ramp(t)-.33],shadow)
   ribbon(5,6,n,t=>[19.04,top,shell(t)+.57,ramp(t)+pitch-.28],ivory)
   cylinder(cx,cz,15.5,.04,7.78,cream,18)
   ring(cx,cz,0,19.04,top,0xc9c8bd,18)
   return
  }
  wallRibbon(0,6,n*6,t=>[shell(t)+.58,ramp(t)+pitch-.255,shell(t),ramp(t)+.29],plaster)
  wallRibbon(0,6,n*6,t=>[shell(t)-.38,ramp(t)+.29,shell(t)-.47,ramp(t)-.255],0x484943)
  wallRibbon(0,6,n*6,t=>[shell(t),ramp(t)+.29,shell(t)-.38,ramp(t)+.29],shadow)
  wallRibbon(0,6,n*6,t=>[shell(t)-.47,ramp(t)-.257,shell(t)-.03,ramp(t)-.257],0xacaa9d)
  ribbon(5,6,n,t=>[19.04,top,shell(t)+.58,ramp(t)+pitch-.26],plaster)
  // A vertical seam in the north-side core closes the spiral at the roof.
  B(cx-18.34,24.14,cz,.88,5.16,.38,plaster)
  for(const [start,stop] of near?[[0,.687],[.821,.826],[.94,1]]:[[0,.826],[.94,1]]){
   const steps=Math.ceil(n*(stop-start))
   ribbon(start,stop,steps,t=>[15.24,ramp(t)+.28,15.16,-.06],plaster)
   if(near)ribbon(start,stop,steps,t=>[14.53,.01,14.53,ramp(t)-.25],mat.walls)
  }
  if(near){
   wallRibbon(0,6,n*6,t=>[shell(t)+.598,ramp(t)+pitch-.183,shell(t)+.587,ramp(t)+pitch-.268],0xaaa99c)
   for(let i=0;i<6*36;i++){
    const t=i/36,a=angle(t)
    if(wing&&t>=wing.cuts[0]&&t<=wing.cuts[1])continue
    R(...radial(a,shell(t)-.425,ramp(t)-.198),...radial(a,shell(t)-.382,ramp(t)+.289),.027,metallic,4)
   }
  }
  // Top parapet and service rim surround an independently framed dome.
  ring(cx,cz,18.72,19.04,top,ivory,n)
  drum(cx,cz,18.72,25.38,top,cream,n,0,tau,true)
  ring(cx,cz,9.34,18.72,25.41,0xb2b1a8,n)
  for(let r of [9.5,13.4,17.11])ring(cx,cz,r,r+.12,25.44,0x797b76,n)
  for(let i=0;i<12;i++){
   const t=i*pi/6
   B(cx+13.94*cos(t),25.52,cz+13.94*sin(t),8.62,.19,.16,0xcccabf,-t)
  }
 }
 function tower(){
  // Lower inside corner follows the rotunda. The old platform, later
  // office floors and blind wall remain a separate volume above the roof.
  const path=[[-30.38,-14.63],[-.24,-14.63]]
  for(let z=-14.5;z<=-3.5;z+=1){
   const r=19.29,u=cx-sqrt(r*r-(z-cz)**2)
   path.push([min(u,-.28),z])
  }
  path.push([-30.38,-3.5])
  if(!wing)prism(path,-.22,27.15,stone)
  else{
   prism(path,-.22,4.032,stone);prism(path,7.713,27.15,stone)
   const segment=(x,z,X,Z)=>{
    const a=Math.atan2(X-x,Z-z)
    B((x+X)/2,5.8725,(z+Z)/2,.113,3.681,hypot(x-X,z-Z)+.051,stone,a)
   }
   segment(-30.38,-14.63,-30.38,-3.5)
   segment(-30.38,-3.5,-15.038,-3.5)
   for(let j=1;j<path.length-1;j++)if(path[j][1]< -5.31)segment(...path[j-1],...path[j])
  }
  B(-15.31,34.38,-9.12,30.14,14.5,11.02,stone)
  B(-15.31,41.76,-9.12,30.51,.32,11.36,0xc9c6ba)
  B(2.62,30.71,-15.27,6.28,8.93,8.08,cream)
  B(2.62,14.39,-18.91,6.28,29.11,1.12,cream)
  B(12.68,9.66,-18.97,12.87,19.82,1.09,cream)
  if(far)return
  B(-15.31,42,-9.12,28.9,.29,9.64,0x929792)
  B(-21.86,42.58,-9.51,11.23,1.05,6.18,0xa7a69d)
  for(let i=0;i<5;i++)post(-25.74+i*2.02,-9.62,43.12,43.41,.79,0x565956,10)
  for(let i=0;i<3;i++){
   const y=32.24+i*2.19
   B(-15.38,y,-3.531,18.66,.57,.27,0x222829)
   B(-23,y,-14.69,11,.7,.24,0x343d40)
   if(near)for(let j=0;j<9;j++)B(-23.53+j*2.038,y,-3.348,.061,.61,.06,shadow)
  }
  for(let i=0;i<4;i++)B(-30.46,12.32+i*5.94,-8.56,.23,.66,6.5,0x313936)
  if(!near)return
  // Limestone grid, bronze entrance and loading dock on East 89th.
  for(let i=0;i<=20;i++){
    const y=1.4+i*1.942
    B(-30.39,y,-9.12,.038,.024,10.91,0x867e73)
    if(wing&&y>4.032&&y<7.713)B(-22.709,y,-3.48,15.342,.023,.055,0x8c877f)
    else B(y<27?-19.23:-15.31,y,-3.48,y<27?22.32:30.14,.023,.055,0x8c877f)
  }
  for(let i=0;i<=7;i++)B(-30.409,20.95,-14.55+i*1.56,.049,41.71,.027,0x978e81)
  B(-30.44,2.22,-9.28,.22,4.68,6.09,darkSteel)
  for(let j=0;j<22;j++)B(-30.558,.37+j*.177,-9.26,.04,.055,5.83,shadow)
  B(-30.65,4.73,-9.31,.53,.21,6.63,black)
  for(let i=0;i<4;i++)post(-31.18,-12.66+i*2.23,.03,1.04,.089,0x61635f,8)
 }
 const darkSteel=0x474d4d
 function monitor(){
  const n=far?12:near?64:32
  for(let [r,lo,hi,gap] of [[6.25,-.21,4.14,1.872],[7.46,3.91,9.13,2.126]]){
   if(wing){
    const a=Math.asin((gap+.216)/r)
    drum(mx,mz,r,lo,hi,plaster,n,a,tau-a)
    ring(mx,mz,0,r,hi,plaster,n)
    ring(mx,mz,0,r,lo,plaster,n,true)
   }else cylinder(mx,mz,r,lo,hi,plaster,n)
  }
  cylinder(mx,mz,6.92,9.14,16.22,glass,n)
  cylinder(mx,mz,7.76,16.17,17.23,0x303132,n)
  B(-21.84,12.23,7.63,15.74,2.46,15.39,plaster)
  if(wing){
   B(-18.86,13.219,1.46,4.11,11.002,4.32,plaster,pi*.25)
   B(-14.16,10.744,.42,17.36,6.052,7.73,stone)
   B(-12.64,11.854,3.36,11.42,8.272,6.42,plaster)
   B(-10.66,1.995,.42,10.36,4.098,7.73,stone)
   B(-19.326,1.994,-3.34,6.998,4.099,.21,stone)
  }else{
   B(-18.86,10.74,1.46,4.11,15.96,4.32,plaster,pi*.25)
   B(-14.16,6.86,.42,17.36,13.82,7.73,stone)
   B(-12.64,9.9,3.36,11.42,12.18,6.42,plaster)
  }
  if(!far){
   for(let y of [9.17,14.07]){
    ring(mx,mz,6.7,7.39,y,0x474846,n)
    for(let i=0;i<26;i++){
     const a=i*tau/26,u=mx+6.946*cos(a),v=mz+6.946*sin(a)
     B(u,y+1.04,v,.14,2.23,.111,metallic,-a)
    }
   }
   ring(mx,mz,0,7.47,17.28,0xbfc0b6,n)
   ring(mx,mz,0,5.07,17.37,0x69777a,12)
   for(let i=0;i<6;i++){
    const a=i*pi/3
    B(mx+2.52*cos(a),17.56,mz+2.52*sin(a),5.2,.32,.29,lead,-a)
   }
   cylinder(mx,mz,1.65,17.56,18.44,0xe0ddd3,12)
   B(-13.64,14,5.51,6.72,.35,9.45,cream)
   B(-13.96,9.62,5.32,6.76,.3,9.51,cream)
  }
  if(near){
   for(let i=0;i<24;i++){
    const a=i*tau/24,b=(i+1)*tau/24,A=[mx+7.79*cos(a),17.18,mz+7.79*sin(a)]
    R(...A,mx+7.79*cos(b),16.28,mz+7.79*sin(b),.035,0x767b79,4)
   }
   for(let i=0;i<12;i++){
    const a=i*pi/12+.02,b=(i+1)*pi/12-.02
    let from
    for(let j=0;j<=6;j++){
     const t=a+(b-a)*j/6,P=[mx+6.98*cos(t),10.85-.65*sin(j*pi/6),mz+6.98*sin(t)]
     if(from)R(...from,...P,.032,cream,5)
     from=P
    }
   }
   B(-29.31,2.33,-.11,1.12,4.76,6.62,glass)
   for(let i=0;i<5;i++)B(-29.91,2.34,-3.27+i*1.56,.12,4.65,.11,metallic)
   B(-29.25,.44,-.34,2.07,.91,6.79,plaster)
  }
 }
 const lead=0x858783
 // Raised geometric caps follow the full sweep of the loggia. Use
 // one front mesh and the existing solid batch for the metal returns.
 // Contours are in cap heights. The counters of O and R remain open.
 function dedication(wall){
  const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
    const t=(a+(b-a)*i/n)*pi/180
    return [x+r*cos(t),y+r*sin(t)]
  }).flat()
  const circle=r=>arc(.5,.5,r,0,342,19)
  const glyphs={
   T:[[0,1,.68,1,.68,.875,.406,.875,.406,0,.274,0,.274,.875,0,.875]],
   H:[[0,0,.131,0,.131,.469,.606,.469,.606,0,.737,0,.737,1,.606,1,.606,.591,.131,.591,.131,1,0,1]],
   E:[[0,0,.576,0,.576,.123,.132,.123,.132,.466,.554,.466,.554,.587,.132,.587,.132,.875,.576,.875,.576,1,0,1]],
   S:[[.651,.845,.565,.938,.447,.992,.323,1.01,.208,.988,.11,.93,.05,.845,.027,.756,
       .047,.654,.102,.577,.212,.51,.448,.406,.526,.351,.549,.28,.526,.195,.46,.137,
       .361,.113,.268,.119,.19,.155,.116,.25,0,.189,.084,.075,.188,.012,.342,-.01,
       .467,.009,.578,.07,.653,.163,.678,.288,.657,.39,.58,.481,.466,.544,.238,.646,
       .174,.705,.165,.778,.205,.841,.287,.88,.391,.88,.474,.849,.54,.779]],
   O:[circle(.508),circle(.376)],
   L:[[0,1,.131,1,.131,.124,.546,.124,.546,0,0,0]],
   M:[[0,0,.165,1.019,.531,.285,.897,1.019,1.062,0,.924,0,.835,.605,.531,-.017,.227,.605,.138,0]],
   N:[[0,0,0,1.022,.692,.277,.692,1,.824,1,.824,-.022,.132,.717,.132,0]],
   R:[[0,0,0,1,...arc(.346,.71,.29,90,-82,10),.702,0,.54,0,.241,.416,.13,.416,.13,0],
      [.13,.541,...arc(.331,.709,.168,-90,90,9),.13,.877]],
   G:[[...arc(.5,.5,.508,42,360,19),.565,.5,.565,.377,...arc(.5,.5,.377,-19,-316,17)]],
   U:[[0,1,...arc(.395,.385,.395,180,360,12),.79,1,.657,1,...arc(.395,.385,.262,360,180,12),.133,1]],
   I:[[0,0,.132,0,.132,1,0,1]]
  }
  const parts={},P=[],I=[],U=[],sides=[],edges=[]
  const metal=x=>{
   let i=1
   while(x>wall[i][0])i++
   const [a,h]=wall[i-1],[b,v]=wall[i]
   return h+(v-h)*(x-a)/(b-a)
  }
  function blank(ch){
   const loops=glyphs[ch].map((coords,i)=>{
    const path=[]
    for(let n=0;n<coords.length;n+=2)path.push(new T.Vector2(coords[n],coords[n+1]))
    if(T.ShapeUtils.isClockWise(path)!==Boolean(i))path.reverse()
    return path
   })
   const width=max(...loops[0].map(p=>p.x))
   return {loops,width,faces:T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))}
  }
  let x=-17.94
  for(const ch of 'THE SOLOMON R GUGGENHEIM MUSEUM'){
   if(ch===' '){x+=.594;continue}
   const glyph=parts[ch]||=blank(ch)
   const {loops,faces,width}=glyph,first=P.length/3,base=sides.length/3
   for(const loop of loops)for(const p of loop){
     const X=x+p.x*1.016,Y=4.594+p.y*1.016,Z=metal(X)
     P.push(X,Y,Z+.116);U.push(.21+.6*p.x,.601+.333*p.y)
     sides.push(X,Y,Z+.021)
   }
   for(const [a,b,c] of faces){
     I.push(first+a,first+b,first+c);edges.push(base+c,base+b,base+a)
   }
   let i=first
   for(const loop of loops){
    for(let j=0;j<loop.length;j++){
     const a=3*(i+j),b=3*(i+(j+1)%loop.length),n=sides.length/3
     sides.push(P[a],P[a+1],P[a+2]-.095,P[b],P[b+1],P[b+2]-.095,
                P[b],P[b+1],P[b+2],P[a],P[a+1],P[a+2])
     edges.push(n,n+1,n+2,n,n+2,n+3)
    }
    i+=loop.length
   }
   x+=1.016*width+.285
  }
  mesh(sides,edges,null,0x47463e)
  mesh(P,I,U,mat.title)
 }
 // The two planted edges stay inside the existing sill and the long
 // handrail. Separate seed so gallery art and planter geometry do not
 // change when a visitor comes within range of the door details.
 function ledges(){
  const r=k.rng(107188),p=[],c=[],idx=[],n=[]
  const hues=[0x869745,0x527133,0xa1b548,0x6f8c32,0x92a342,0x5b762e,0x7a9c43].map(x=>new T.Color(x))
  for(const [lo,hi,y,z,d] of [[-15.93,-8.02,1.24,14.145,.19],[4.37,17.45,.924,15.248,.506]]){
   const x=(lo+hi)*.5,w=hi-lo
   if(x>0)B(x,.437,z,w,.958,d,plaster)
   B(x,y+.019,z,w,.064,d,0xc6beb0)
   B(x,y+.065,z,w-.092,.047,d-.06,0x252822)
   B(x,y+.137,z,w-.137,.122,d-.07,0x354f2b)
   const strands=round(w*17)
   for(let j=0;j<strands;j++){
    const X=lo+.17+(w-.34)*(j+r())/strands,Z=z+(r()-.5)*d*.41
    const side=r()>.5?1:-1,dx=side*(.025+.113*r()),dz=d*(r()-.5)*.486
    const width=.048+.055*r(),h=.244+.217*r()+.052*sin(2.28*X)
    const a=p.length/3,col=hues[floor(r()*hues.length)]
    p.push(X-width,y+.089,Z,X+width,y+.089,Z,
           X+dx*.53-width*.86,y+h*.82,Z+dz*.5,X+dx*.53+width*.86,y+h*.82,Z+dz*.5,
           X+dx,y+h,Z+dz)
    for(const f of [.43,.55,.99,1.21,1.62]){
     n.push(-side*.252,.755,.605);c.push(col.r*f,col.g*f,col.b*f)
    }
    idx.push(a,a+1,a+2,a+2,a+1,a+3,a+2,a+3,a+4)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [name,list] of [['position',p],['normal',n],['color',c]])geo.setAttribute(name,new T.Float32BufferAttribute(list,3))
  geo.setIndex(idx);k.add(geo,k.pigments)
 }
 function threshold(){
  // Silver rails and narrow dark door stops against the glass. Keep
  // both centre leaves open along the original pedestrian corridor.
  const rubber=0x222624
  for(const [a,b] of [[-4.94,-3.79],[-3.79,-2.808],[.568,1.82],[1.82,3.1]]){
   const x=(a+b)/2,w=b-a
   for(const [y,h] of [[.669,.222],[2.963,.096],[3.659,.177]]){
    B(x,y,13.904,w-.065,h+.045,.102,rubber)
    B(x,y,13.972,w-.086,h,.078,metallic)
   }
   for(const s of [-1,1]){
    B(x+s*(w*.5-.078),1.845,13.923,.035,2.166,.143,rubber)
    B(x+s*(w*.5-.108),1.846,13.974,.024,2.151,.076,metallic)
   }
   B(x,1.651,13.944,w-.18,.097,.071,rubber)
   R(a+.098,1.65,14.091,b-.098,1.65,14.091,.026,metallic,7)
   for(let s of [-1,1])R(x+s*(w*.5-.146),1.65,13.957,x+s*(w*.5-.146),1.65,14.088,.024,metallic,6)
   B(x,3.315,13.883,w-.104,.534,.069,0x53636a)
  }
  const grip=k.finish('brass')
  for(const middle of [-3.79,1.82])for(const s of [-1,1]){
   const x=middle+s*.187
   post(x,14.163,1.277,2.076,.023,grip,7)
   for(const y of [1.349,2.004])B(x,y,14.009,.039,.039,.316,grip)
  }
  // Reuse the bronze face atlas for enamel wayfinding plates.
  for(const [x,y,z,exit] of [[-1.12,3.054,13.964,0],[-3.79,3.314,13.991,1],[1.82,3.314,13.991,1]]){
   const w=exit?.877:1.298,h=w*.201
   B(x,y,z,w+.051,h+.045,.103,rubber)
   const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,.5*exit+.02+.46*uv.getX(i),.052+.376*uv.getY(i))
   k.add(geo,mat.title,new T.Matrix4().makeTranslation(x,y,z+.063))
  }
  // Door track and slotted threshold sit on top of the landing.
  B(-1.12,g-.003,13.981,3.162,.023,.283,metallic)
  for(let j=0;j<5;j++)B(-1.12,g+.009,13.881+.047*j,3.122,.012,.013,0x4e514b)
  for(let x of [-7.37,3.87]){
   post(x,15.03,g-.024,g+.037,.109,metallic,12)
   post(x,17.21,street-.022,street+.038,.095,metallic,12)
   R(x,1.45,15.03,x,1.421,14.968,.043,metallic,8)
   R(x,.99,17.21,x,.99,17.369,.043,metallic,8)
   R(x,1.037,15.03,x,.577,17.21,.022,metallic,7)
  }
 }
 function forecourt(){
  // The 2022 LPC plan shows two staggered rows of inlaid circles.
  // The pale apron stays within the museum's existing level sidewalk.
  B(0,street-.14,21.67,57.32,.28,8.98,k.finish('concrete'))
  const p=[],idx=[],y=street+.006
  function joint(x,z,w,d){
   const i=p.length/3
   p.push(x-w,y,z-d,x-w,y,z+d,x+w,y,z+d,x+w,y,z-d)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  joint(0,22,28.644,.012)
  for(const row of [0,1]){
   for(let j=0;j<8-row;j++){
    const x=(j-3.5+.5*row)*7.04
    ring(x,row?23.994:20.006,1.909,1.946,y,0x776b57,36)
   }
   for(let j=0;j<7+row;j++)joint((j-3-.5*row)*7.04,row?24.08:19.59,.009,row?2.063:2.391)
  }
  mesh(p,idx,null,0x746f67)
 }
 function promenade(){
  // The white second-floor loggia doubles as the entrance canopy. Its
  // centre is behind the ribbon while the south corner sweeps out again.
  const a=[[-22.17,15.21],[-11.13,15.36],[-1.85,15.436],[.29,15.57],[2.22,15.813],
           [5.5,16.38],[10.1,17.43],[15.9,18.25]]
  const n=far?5:20
  for(let i=1;i<=n;i++){
   const t=pi*.5*(1-i/n)
   a.push([19.96+8.11*cos(t),10.97+8.11*sin(t)])
  }
  const curve=a.push([28.07,4.44])
  a.push([27.58,4.44])
  for(let i=n-1;i>=0;i--){
   const t=pi*.5*(1-i/n)
   a.push([19.96+7.62*cos(t),10.97+7.62*sin(t)])
  }
  a.push([15.9,17.75],[10.1,16.94],[5.5,15.89],[1.5,14.95],[-11.13,14.88],[-22.17,14.72])
  prism(a,3.93,9.11,plaster,far?0:curve)
  if(!far){
   const arc=[[1.5,15.26],[5.5,16.17],[10.1,17.2],[15.9,18.06]]
   for(let i=0;i<=n;i++){
    const t=pi*.5*(1-i/n)
    arc.push([19.96+7.87*cos(t),10.97+7.87*sin(t)])
   }
   arc.push([27.83,4.54])
   for(let i=0;i<=n;i++){
    const t=.248+1.993*i/n
    arc.push([cx+15.59*cos(t),cz+15.59*sin(t)])
   }
   prism(arc,3.904,4.19,cream)
   prism(arc,8.791,9,0xbcbeb3)
  }
  prism([[-22,15.16],[1.61,15.39],[3.1,14.59],[.03,10.61],[-3.89,5.69],[-20.8,6.17]],3.86,4.19,cream)
  prism([[-22,15.06],[1.53,15.23],[3.31,14.74],[.12,10.63],[-4.13,5.81],[-20.8,6.17]],8.77,9.04,0xbbbdb1)
  if(!near)B(-11.2,2.03,9.54,12.14,4.19,8.61,glass)
  else if(!wing)B(-11.2,2.138,13.854,12.14,3.59,.031,k.finish('shopglass'))
  B(23.72,2.06,14.14,7.01,4.32,.29,glass)
  B(27.14,2.06,10.23,.22,4.32,7.8,glass)
  B(27.77,2.06,5.8,1.61,4.32,1.69,plaster)
  B(29.71,8.88,-8.19,1.47,18.3,15.38,plaster)
  B(28.74,2.19,2.29,3.73,4.53,5.38,cream)
  B(26.51,3.41,-14.19,6.66,7.08,3.16,cream)
  B(19.45,8.36,16.36,6.41,.44,2.65,0xadaea6)
  cylinder(19.97,16.25,.79,-.2,4.98,plaster,far?7:17)
  if(!near)B(10.76,1.01,14.56,13.52,1.99,.4,plaster)
  if(far)return
  if(!near)B(-14.03,2.17,13.879,4.62,3.6,.081,0x344143)
  // A true opening between the two stationary leaves.
  B(-3.925,2.16,13.809,2.18,3.65,.04,near?k.finish('shopglass'):glass)
  B(2.07,2.17,13.809,3.01,3.63,.04,near?k.finish('shopglass'):glass)
  for(let j of [-1,1]){
   B(-1.12+j*1.688,2.15,13.88,.139,3.49,.18,metallic)
   B(-1.12+j*1.683,2,13.41,.063,2.83,.97,0x4d5753)
   B(-1.12+j*1.619,1.9,13.15,.05,1.49,.059,brass)
  }
  B(-1.14,3.53,13.778,3.57,.55,.29,glass)
  B(-1.14,3.24,13.942,3.62,.09,.17,metallic)
  B(-1.14,3.87,13.942,3.62,.14,.21,metallic)
  if(wing){
   for(let [a,b] of [[4.885,8.66],[11.23,14.135]])B(-5.17,2.08,(a+b)/2,.23,4.39,b-a,cream)
   B(-5.17,3.714,9.945,.23,1.122,2.57,cream)
  }else B(-5.17,2.08,9.51,.23,4.39,9.25,cream)
  B(-1.16,g-.23,9.12,12.16,.44,12.14,near?mat.terrazzo:cream)
  // Carry the level landing under the left rail to the shop return.
  B(-7.477,g-.263,14.694,.468,.5,.95,near?mat.terrazzo:cream)
  B(-3.486,g-.233,2.846,3.138,.44,.57,cream)
  B(-10.59,.61,14.03,11.49,1.26,.43,plaster)
  for(let i=0;i<3;i++){
   const h=g-(i+.5)*(g-street)/3
   const z=15.16+(i+.5)*2.02/3
   if(near){
    B(-1.775,h-.139,z,11.853,.161,.652,0x827d72)
    const width=11.87/10
    for(let j=0;j<10;j++)B(-7.71+(j+.5)*width,h-.062,z,width-.007,.124,.668,
      [0xb4aea4,0xbcb5a9,0xb7b1a6,0xbab4a9,0xb8b3a9][(j+3*i)%5])
   }else B(-1.775,h-.31,z,11.87,.62,2.02/3,0xbfb6a7)
   B(-1.775,h-.019,15.17+(i+1)*2.02/3,11.88,.042,.046,0x605f58)
  }
  if(!near)B(0,street-.14,21.67,57.32,.28,8.98,0xa49d91)
  for(let x of [-7.37,3.87]){
   post(x,15.03,.39,1.45,.04,metallic,7)
   post(x,17.21,.042,.99,.041,metallic,7)
   R(x,1.45,15.03,x,.99,17.21,.044,metallic,8)
  }
  stages(function nameplate(){dedication(a)})
  if(!near)return
  stages(ledges,threshold,forecourt,storefront)
 }
 function storefront(){
  foyer()
  for(let i=0;i<9;i++){
   const x=-16.14+i*1.415
   B(x,2.42,13.964,.106,3.14,.17,metallic)
   B(x,2.84,13.957,1.36,.083,.16,metallic)
  }
  for(let x of [-4.94,-3.79,.55,1.82,3.1]){
   B(x,2.07,13.957,.119,3.51,.16,metallic)
  }
  for(let i=0;i<5;i++){
   const x=20.78+i*1.37
   B(x,2.06,14.339,.12,4.31,.118,metallic)
   B(x,1.05,14.322,1.33,.13,.17,metallic)
   B(27.26,2.06,7.22+i*1.6,.11,4.3,.118,metallic)
  }
  for(let s of [-1,1]){
   const x=-1.02+s*7.97
   B(x,.054,20.29,1.1,.09,.72,black)
   B(x,1.13,20.29,.78,2.17,.11,black)
   panel(x,1.29,20.377,.759,1.76,0,mat.notice)
  }
  for(let x=-11;x<3;x+=2.8)post(x,14.57,3.788,3.89,.138,mat.light,12)
  for(let i=0;i<11;i++){
   const x=5.07+i*1.24
   B(x,.419,15.538,.039,1.011,.054,metallic)
  }
  B(11.29,.61,15.53,12.58,.043,.07,metallic)
  B(11.29,.92,15.53,12.58,.043,.07,metallic)
 }
 // Vertically oriented canvases on steel stand-offs. The side returns and
 // thin pale inserts cast actual shadows, even during oblique approaches.
 function atlas(i,x,y,z,w,h,mode=0,rx=0){
  const row=mode===2?1680:mode?1344+floor(i/10)*48:floor(i/10)*192
  const col=i%10*192,sz=mode?48:192
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
  for(let n=0;n<4;n++)uv.setXY(n,(col+2.5+187*uv.getX(n))/1920,1-(row+sz-2.5-(sz-5)*uv.getY(n))/1728)
  k.add(geo,mat.art,new T.Matrix4().makeRotationX(rx).setPosition(x,y,z))
 }
 function artwork(i,t,sz,dx=0){
  const a=angle(t),h=sz===1?1.1:1.42+.6*rnd(),w=sz===1?.94:sz===2?1.17:sz===3?3.31:1.31+rnd()*1.426
  const trim=[0x765735,0x393632,0xb99e6e,0x392b26,0x15171a][i%5]
  const mount=sz===1?.085:i%4===2?.106:.012
  const metal=i%3===1?0x867c6b:0x68645b
  const relocated=sz!==1&&wing&&wing.mount(i)
  k.group(...(relocated||[...radial(a,outside(t)-.186,ramp(t)+1.533+dx),-pi/2-a]),()=>{
   for(let s of [-1,1])B(s*w*.347,-h*.185,-.17,.026,.043,.428,metal)
   B(0,0,-.007,w+.089,h+.089,.093,trim,0,-pi/120)
   B(0,0,.045,w+.019,h+.022,.022,mount>.023?ivory:metal,0,-pi/120)
   atlas(i,0,0,.064,w-mount*2,h-mount*2,0,-pi/120)
   if(sz===1&&dx<0)return
   B(w*.5+.369,-.31,-.009,.371,.109,.049,ivory)
   atlas(i,w*.5+.369,-.31,.021,.365,.103,1)
  })
 }
 function sculpture(i){
  const a=angle((i+.5)/12),u=(i+.5)/12,S=sculptures.indexOf(i)
  // Six original bronze, stone and vitreous enamel studies.
  const hue=[0x9d4a28,0x137578,0x292622,0xc44b27,0xa28b5b,0x52536b][S]
  k.group(...radial(a,outside(u)-2.78,ramp(u)),-pi/2-a,()=>{
   B(0,.347,0,.77,.79,.762,mat.walls)
   B(0,.76,0,.794,.04,.79,mat.returnWall)
   B(0,.812,0,.591,.062,.59,black)
   const curve=new T.CatmullRomCurve3(Array.from({length:35},(_,j)=>{
    const n=j*tau/35,r=.394+.159*sin((S+2)*n)
    return new T.Vector3(r*sin(n*2),1.433+.582*cos(n),.223*sin(n)+.09*cos((S+2)*n))
   }),true)
   k.add(new T.TubeGeometry(curve,46,.077,6,true),S===2||S===4?k.finish('bronze'):hue)
   B(.186,.588,.398,.332,.092,.039,ivory)
   atlas(i,.186,.588,.422,.322,.087,1)
  })
 }
 function display(i,t){
  const u=t+1/24,A=angle(u),pair=i%8===3
  if(pair){
   artwork((i+35)%70,u-.009,1,-.038);artwork(i,u+.009,1,.135)
  }else artwork(i,u,i%6===2?2:i%4===0?3:0)
  if(sculptures.includes(i))sculpture(i)
  k.group(...radial(A,outside(u)-.204,ramp(u)+1.573),-pi/2-A,()=>{
   B(0,1.68,1.64,3.67,.061,.073,0x464846)
   for(let s of [-1,1]){
    const track=i<58?.12:25.24-ramp(u)-3.24
    B(s*1.46,1.68+track*.5,1.64,.031,track,.03,0x686b66)
    B(s*.84,1.591,1.661,.15,.16,.157,0x7f786e,0,.5)
    B(s*.84,1.528,1.607,.127,.031,.136,mat.light,0,.5)
   }
  })
 }
 function foyer(){
  const {guide,walls,light,returnWall}=mat,glaze=k.finish('shopglass'),brassTone=k.finish('brass')
  // Read as a circle beneath the low canopy before the void opens up.
  const u=-1.18,v=10.02
  for(let a of [1.05,1.28,2.28,2.42,2.52,3.36,3.47]){
   ring(u,v,a,a+.016,g-.005,0x97744c,64)
  }
  const seal=new T.CircleGeometry(.757,64).rotateX(-pi/2),uv=seal.attributes.uv
  for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getX(n)*.5,uv.getY(n))
  k.add(seal,guide,new T.Matrix4().makeTranslation(u,g-.001,v))
  cylinder(u,v,3.68,3.085,3.19,returnWall,54)
  ring(u,v,2.72,2.81,3.066,light,54,true)
  for(let i=0;i<12;i++){
   const x=u+2.26*cos(i*pi/6),z=v+2.26*sin(i*pi/6)
   post(x,z,3.05,3.09,.112,0x676866,8)
   post(x,z,3.042,3.07,.082,light,8)
  }
  B(-1.12,g+.003,12.51,3.18,.017,2.16,0x454641)
  for(let i=0;i<16;i++)B(-1.12,g+.014,11.53+i*.131,3.17,.006,.012,0x6b6b60)
  for(let s of [-1,1]){
   const x=-1.12+s*1.576
   B(x,1.829,13.218,.036,2.518,1.235,glaze)
   for(let y of [.632,3.066])B(x,y,13.217,.074,.109,1.31,metallic)
   B(x,1.85,12.582,.078,2.496,.092,metallic)
   B(x-s*.095,1.763,12.786,.048,.906,.05,brassTone)
   for(let y of [1.377,2.153])B(x-s*.056,y,12.783,.121,.045,.053,brassTone)
  }
  B(-1.123,3.427,13.974,2.06,.377,.035,black)
  atlas(1,-1.123,3.427,14,2.046,.363,2)
  // Passage wall and circular stainless elevator returns.
  B(-3.774,1.994,4.971,2.63,3.04,.245,walls,-.11)
  B(-4.971,1.958,5.858,.157,2.951,1.966,walls)
  B(3.827,2.058,14.284,.667,3.814,.197,metallic,-.81)
  if(wing){
   for(let [a,b] of [[6.78,8.66],[11.23,13.46]])B(-4.971,1.85,(a+b)/2,.157,2.68,b-a,walls)
  }else B(-4.971,1.85,10.12,.157,2.68,6.68,walls)
  if(!wing)k.group(-4.863,1.59,10.29,pi/2,()=>{
   B(0,.161,0,2.59,2.243,.043,0x393e3e)
   B(0,.167,.03,2.46,2.199,.035,0x95613f)
   for(let i=0;i<6;i++){
    B(-1.178+i*.477,.14,.058,.018,2.078,.017,0x7f452b)
    B(-1.178+i*.477,.146,.081,.063,1.05,.018,0xbe9264)
   }
   B(0,.117,.105,1.355,1.684,.081,0xeeeade)
   atlas(0,0,.211,.151,1.247,1.235)
   atlas(1,0,-.526,.153,1.245,.194,2)
  })
  k.group(2.21,1.781,10.21,-1.08,()=>{
   const y=-.063
   B(0,y,.778,1.33,2.369,.402,0x323630)
   for(let s of [-1,1]){
    B(s*.302,y,.984,.581,2.302,.044,brassTone)
    B(s*.631,y,.998,.058,2.363,.054,metallic)
    B(s*.573,y,1.014,.018,2.306,.017,0x504d48)
   }
   B(0,1.174,.992,1.337,.132,.096,brassTone)
   B(0,1.174,1.046,.276,.057,.023,light)
  })
  if(wing)return
  B(-17.444,2.19,12.25,.33,3.876,3.588,mat.walls)
  B(-17.601,2.09,14.016,1.271,3.851,.205,mat.walls)
  B(-16.766,2.177,13.904,.994,3.689,.05,glaze)
  B(-16.917,2.187,13.803,.164,3.586,.386,metallic)
  // Museum Store, street display behind the curved entrance loggia.
  B(-11.42,1.93,10.67,12.23,3.876,.31,0x68503d)
  B(-11.27,3.685,12.023,12.22,.231,3.404,returnWall)
  B(-11.08,.532,12.061,12.01,1.36,3.65,walls)
  for(let i=0;i<7;i++){
   const x=-15.337+i*1.422
   B(x,3.526,12.498,1.273,.064,.077,light)
   B(x,2.361,11.049,1.308,1.945,.145,0x2d211b)
   atlas(1+(i*7)%70,x,2.36,11.14,1.194,1.715)
   B(x,1.648,12.992,1.32,.831,.625,0xba9671)
   B(x,2.071,12.979,1.361,.049,.69,0xf1ddc5)
   for(let j=0;j<9;j++){
    const X=x-.46+.048*j,h=.215+.114*rnd()
    B(X,2.094+h*.5,13.104,.045,h,.236,[0xe4b848,0x222930,0xe1d9c9,0xd0552f,0x545c4c][(i*2+j)%5])
    B(X,2.241,13.227,.031,.026,.011,0xece1ce)
   }
   B(x+.232,2.329,13.067,.354,.462,.064,ivory,0,-.119)
   atlas(i*4+2,x+.232,2.33,13.104,.327,.441,0,-.119)
  }
  B(-9.146,3.15,13.508,3.51,.566,.103,black)
  atlas(0,-9.146,3.15,13.57,3.48,.54,2)
 }
 function chapter(i,t){
  // Each turn starts with an exhibition section marker.
  const geo=new T.PlaneGeometry(2.361,.389),uv=geo.attributes.uv
  for(let n=0;n<4;n++)uv.setXY(n,.505+.488*uv.getX(n),1-(i*85+82-79*uv.getY(n))/512)
  const a=angle(t),y=ramp(t)+1.649
  k.group(...radial(a,outside(t)-1.67,y),pi-a,()=>{
    k.add(geo,mat.guide,new T.Matrix4().makeTranslation(0,0,.102))
  })
 }
 function visitorServices(){
  // The stair/telephone side of the main gallery. A low segmental seat
  // and fluted bronze rail follow the arc of the building.
  const start=.687,end=.821
  function turn(a,b,r,y,R,Y,m){
   strip(angle(a),angle(b),24,u=>[radial(u,r,y),radial(u,R,Y)],m)
  }
  turn(start,end,13.573,g,13.573,g+.405,mat.returnWall)
  turn(start,end,13.513,g+.41,14.633,g+.41,mat.walls)
  turn(start,end,13.513,g+.38,13.513,g+.412,brass)
  turn(start,end,13.666,g+.422,14.599,g+.422,0xc5b299)
  turn(start,end,14.358,g+.41,14.358,g+1.947,k.finish('shopglass'))
  turn(start,end,14.358,g+1.947,14.358,g+4,mat.walls)
  turn(start,end,14.72,g+.399,14.72,-.12,plaster)
  turn(start,end,14.528,g+.407,14.72,g+.407,mat.returnWall)
  turn(start,end,14.735,g+4,14.735,g+1.949,plaster)
  turn(start,end,14.735,g+1.949,14.33,g+1.949,shadow)
  turn(start,end,14.381,g+1.933,14.381,g+.41,k.finish('shopglass'))
  turn(start,end,14.27,g+1.962,14.629,g+1.962,mat.returnWall)
  for(let i=0;i<10;i++){
   const t=start+(end-start)*(i+.5)/10,a=angle(t)
   k.group(...radial(a,14.306,g+1.185),-pi/2-a,()=>{
     for(let s of [-1,1])B(0,s*.741,0,1.225,.064,.091,metallic)
     B(-.598,0,0,.063,1.495,.098,metallic)
     if(i<3){
      B(0,0,.051,1.108,1.419,.051,0x855b3b)
      B(0,.043,.086,.764,1.26,.038,black)
      atlas(27+i,0,.14,.117,.704,.935)
      atlas(1,0,-.422,.117,.694,.168,2)
     }
   })
  }
  for(let t of [start,end]){
   const a=angle(t)
   B(...radial(a,14.047,g+.209),1.044,.41,.115,mat.walls,-a)
   B(...radial(a,14.38,g+1.19),.283,1.586,.101,metallic,-a)
   B(...radial(a,14.944,1.845),.993,3.764,.162,mat.walls,-a)
  }
  for(let t of [.735,.801]){
   k.group(...radial(angle(t),14.02,g+.412),-pi/2-angle(t),()=>{
    cylinder(0,0,.311,.02,.324,mat.walls,18)
    ring(0,0,0,.254,.33,0x493a20,18)
    plant(0,.318,0,.869,21)
   })
  }
  // Alcove benches with planted tips at the broad end of the web walls.
  for(let i of niches){
   const t=i/12+.0087,a=angle(t)
   k.group(...radial(a,outside(t)-1.96,ramp(t)), -a,()=>{
    B(0,.183,0,2.14,.399,.416,mat.returnWall)
    B(0,.393,0,2.443,.098,.563,mat.walls)
    B(.312,.451,0,1.748,.029,.474,0xc7ac88)
    if(i<37){
     cylinder(-.921,0,.288,.436,.584,mat.walls,14)
     ring(-.921,0,0,.237,.591,0x504132,14)
     plant(-.921,.58,0,.57,17)
    }
   })
  }
 }
 function rotunda(){
  const {walls,light,returnWall}=mat,dark=k.finish('bronze')
  const x=cx+4.89,z=cz+4.52
  // Admissions. A band of walnut flutes alternates with fine brass lines.
  cylinder(x,z,1.081,g,g+.139,dark,48)
  cylinder(x,z,1.127,g+.101,g+.932,0x79462a,56)
  drum(x,z,1.139,g+.838,g+.852,brass,56)
  drum(x,z,1.143,g+.878,g+.928,0x452c20,56)
  cylinder(x,z,1.215,g+.923,g+.983,0x9b7150,56)
  ring(x,z,.36,1.18,g+.987,0xd7b98b,56)
  for(let i=0;i<88;i++){
   const a=i*tau/88
   B(x+1.129*cos(a),g+.485,z+1.129*sin(a),.023,.68,.063,[0x673e25,0x814c29,0x6d4026][i%3],-a)
  }
  for(let s of [-1,1]){
   k.group(x+s*.47,g+.988,z-.455,s*.47,()=>{
    B(0,.012,0,.34,.021,.241,black)
    B(0,.119,0,.048,.223,.053,metallic)
    B(0,.25,0,.39,.231,.035,black,0,-.13)
    B(0,.25,.02,.366,.203,.016,0x46535a,0,-.13)
    B(0,.24,-.024,.137,.046,.024,black)
    B(0,.022,.233,.317,.034,.117,0x33332d)
    for(let j=0;j<4;j++)B(0,.042,.189+j*.026,.291,.008,.011,0x808080)
   })
  }
  k.group(x-.368,g+.972,z+.436,-1.824,()=>{
   B(0,.221,0,.886,.26,.039,0x343533)
   B(0,.069,0,.047,.151,.024,brass)
   atlas(2,0,.221,.026,.857,.233,2)
   for(let i=0;i<3;i++){
    B(-.118+i*.175,.056,.253,.151,.092,.242,0xdcd9cc)
    atlas(9+i,-.118+i*.175,.11,.253,.145,.235,0,-pi/2)
   }
  })
  // A low leaf-shaped basin between the ramp and the entry. The lens and
  // paired planter share the arc formed where their circular walls meet.
  const fx=cx-5.45,fz=cz+1.35
  k.group(fx,g,fz,.18,()=>{
   const lens=(a,f,y)=>[f*1.135*cos(a)*abs(cos(a)),y,f*1.759*sin(a)]
   const leaf=(r,y,R,Y,m)=>strip(0,tau,64,a=>[lens(a,r,y),lens(a,R,Y)],m)
   leaf(.928,.463,.928,-.008,0xb8ac96)
   leaf(1,.52,1,.388,returnWall)
   leaf(1,.39,.914,.39,shadow)
   leaf(.758,.52,1,.52,walls)
   leaf(.758,.356,.758,.52,0x77928e)
   leaf(.009,.427,.769,.427,mat.water)
   // Fine fountain nozzle, arcs and beads above the glazed floor.
   post(0,0,.401,.582,.073,dark,12)
   for(let i=0;i<8;i++){
    const a=i*pi/4
    let p=[0,.558,0]
    for(let n=1;n<=7;n++){
     const t=n/7,q=[.26*cos(a)*t,.558+.733*t*(1-t)-.137*t,.26*sin(a)*t]
     R(...p,...q,.009,n%2?0x93b4b5:0xc7e5dc,4);p=q
    }
   }
   // One planted tip, with curved retaining wall.
   const half=(a,y)=>[a*.48,y,-.776+.164*cos(a*1.59)]
   strip(-1,1,12,a=>[half(a,.518),half(a,.395)],walls)
   strip(-1,1,12,a=>[half(a,.516),[.48*a,.516,-.865]],cream)
   k.add(new T.CircleGeometry(1,17).rotateX(-pi/2),0x4c3925,new T.Matrix4().makeScale(.355,1,.477).setPosition(0,.49,-1.014))
   plant(0,.504,-1.052,.717,52)
  })
  cylinder(2.21,10.21,.91,g,3.457,walls)
  drum(2.21,10.21,.927,g,g+.165,shadow)
 }
 function plant(x,y,z,h,count){
  const P=[],I=[],C=[],Tones=[0x23654e,0x709842,0x485f2f,0x244936,0x507d40,0x517449,0x96ad5a].map(j=>new T.Color(j))
  for(let j=0;j<count;j++){
   const a=2.39996*j,b=h*(.45+.773*rnd()),r=.105+.35*rnd(),w=h*(.023+.026*rnd())
   const v=P.length/3,col=Tones[j%Tones.length]
   for(let n=0;n<5;n++){
    const s=n*.25,d=r*(.278+s*1.26),Y=y+b*s*(1.49-1.961*s*r)
    for(let l of [-1,1]){
     const W=l*w*(.052+sin(pi*s))
     P.push(x+cos(a)*d+sin(a)*W,Y,z+sin(a)*d-cos(a)*W)
     const f=(.416+.81*s)*(l>0?1.152:.827)
     C.push(col.r*f,col.g*f,col.b*f)
    }
    const q=v+2*n
    if(n)I.push(q-2,q-1,q,q,q-1,q+1,q-2,q,q-1,q,q+1,q-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  // The same green blade is visible from above and below.
  geo.setIndex(I.filter((v,i)=>i%12<6));geo.computeVertexNormals();geo.setIndex(I);k.add(geo,k.pigments)
 }
 function interior(){
  const {walls,light,returnWall,terrazzo}=mat
  // The floor and parapet are swept along the collision helix. Thick
  // walls alternate with skylight troughs between the concrete blades.
  const n=70*9
  ribbon(0,turns,n,t=>[inside(t),ramp(t),outside(t)+.36,ramp(t)],terrazzo)
  ribbon(0,turns,n,t=>[outside(t)+.53,ramp(t)-.261,inside(t),ramp(t)-.261],returnWall)
  ribbon(.027,turns,n,t=>[inside(t),ramp(t)-.266,inside(t),ramp(t)+.908],mat.face)
  ribbon(.027,.655,68,t=>[inside(t),g-.02,inside(t),ramp(t)-.26],returnWall)
  B(...radial(angle(.655),11.62,1.59),6.35,2.174,.145,walls,-angle(.655))
  ribbon(.027,turns,n,t=>[inside(t),ramp(t)+.908,inside(t)+.167,ramp(t)+.908],walls)
  ribbon(.027,turns,n,t=>[inside(t)+.167,ramp(t)+.908,inside(t)+.167,ramp(t)-.013],returnWall)
  ribbon(.027,turns,n,t=>[inside(t)+.018,ramp(t)+.912,inside(t)+.15,ramp(t)+.912],0xcdc6b9)
  ribbon(.027,turns,n,t=>[inside(t)+.181,ramp(t)+.103,inside(t)+.181,ramp(t)+.002],0x827363)
  wallRibbon(0,turns,n,t=>[outside(t),ramp(t)-.017,outside(t)+.366,ramp(t)+pitch-.21],mat.gallery)
  if(wing)ribbon(...wing.cuts,3,t=>[outside(t),ramp(t)+2.716,outside(t)+.36,ramp(t)+pitch-.21],walls)
  wallRibbon(0,turns,n,t=>[outside(t)-.028,ramp(t),outside(t)-.028,ramp(t)+.123],0x69665e)
  ribbon(0,turns,n,t=>[outside(t)-.26,ramp(t)-.302,outside(t)-1.083,ramp(t)-.302],light)
  ribbon(0,turns,n,t=>[outside(t)-1.14,ramp(t)-.301,outside(t)-1.22,ramp(t)-.301],0x686b66)
  ribbon(0,turns,n,t=>[inside(t)+.39,ramp(t)-.308,inside(t)+.28,ramp(t)-.308],light)
  ribbon(turns,turns+1,108,t=>[shell(t)-.52,ramp(t)-.52,18.59,25.26],walls)
  ring(cx,cz,9.28,18.72,25.24,walls,96,true)
  ring(cx,cz,9.814,10.11,25.173,shadow,96,true)
  ring(cx,cz,17.25,18.29,25.20,light,96,true)
  drum(cx,cz,9.29,25.02,25.55,walls,96,0,tau,true)
  const [px,py,pz]=radial(angle(.027),inside(.027)+.081,ramp(.027)+.36)
  B(px,py,pz,.165,1.08,.072,walls,-angle(.027))
  function bay(i){
   const t=i/12,y=ramp(t),a=angle(t),r=outside(t)
   if(i>0){
    if(i%12===1)chapter(floor(i/12),t)
    const low=i===70?inside(t):r-3.21,high=i>58?25.24:y+pitch-.21
    B(...radial(a,(low+r+.4)*.5,(y+high)*.5),r+.4-low,high-y,.166,walls,-a)
    B(...radial(a,r-1.38,y+3.27),3.96,.16,.187,returnWall,-a)
   }
   if(i<70)display(i,t)
  }
  stages(...Array.from({length:15},(_,j)=>function showBays(){
   for(let i=j*5;i<min(j*5+5,71);i++)bay(i)
  }),court)
 }
 function court(){
  const {terrazzo}=mat,bronze=0x926942
  // Circular metal divider strips set in the terrazzo.
  const disc=new T.CircleGeometry(14.69,108).rotateX(-pi/2),uv=disc.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*29.38,uv.getY(i)*29.38)
  k.add(disc,terrazzo,new T.Matrix4().makeTranslation(cx,g,cz))
  for(let j=1;j<=6;j++)ring(cx,cz,j*1.38,j*1.38+.022,g+.005,bronze,96)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   B(...radial(a,6.64,g+.005),10.5,.005,.016,bronze,-a)
  }
  stages(rotunda,visitorServices)
 }
 function dome(){
  const n=near?72:36,r=9.4,cap=29.14
  const Y=r=>cap-3.88*(r/9.4)**2
  const count=near?7:3
  ring(cx,cz,0,1.14,Y(1.14),mat.dome,n)
  if(near)ring(cx,cz,0,1.14,Y(1.14)-.022,mat.dome,n,true)
  for(let i=0;i<count;i++){
   const a=1.14+(r-1.14)*i/count,b=1.14+(r-1.14)*(i+1)/count
   strip(0,tau,n,t=>[radial(t,a,Y(a)),radial(t,b,Y(b))],mat.dome)
   ring(cx,cz,a-.057,a+.057,Y(a)+.064,lead,n)
   if(near){
    ring(cx,cz,a-.054,a+.054,Y(a)-.066,metallic,n,true)
    drum(cx,cz,a-.054,Y(a)-.066,Y(a)+.064,lead,n,0,tau,true)
    drum(cx,cz,a+.054,Y(a)-.066,Y(a)+.064,lead,n)
   }
   for(let j=0;j<(near?24:12);j++){
    const t=j*tau/(near?24:12)
    R(...radial(t,a,Y(a)),...radial(t,b,Y(b)),near&&j%2?.055:.096,lead,4)
   }
  }
  drum(cx,cz,1.13,28.72,29.29,cream,36)
  ring(cx,cz,.88,1.18,28.71,ivory,36,true)
  if(near){
   for(let j=0;j<12;j++){
    const t=j*pi/6
    for(let s of [-1,1]){
     const q=t+s*.165
     B(...radial(q,9.972,25.025),.211,.4,.218,0x6b685f,-q)
     B(...radial(q,9.898,24.863),.31,.218,.258,0x3a3a39,-q,0,.57)
     B(...radial(q,9.791,24.793),.162,.166,.197,mat.light,-q,0,.57)
    }
    B(...radial(t,13.38,25.055),9.59,.402,.298,mat.walls,-t)
    // The paired ribs meet at the oculus and spread to the outer rim.
    let last
    for(let i=0;i<=10;i++){
     const f=i/10,Ri=1.06+f*8.36,a=t+(j%2?-1:1)*.226*(1-f)**1.7
     const P=radial(a,Ri,Y(Ri)-.305)
     if(last)R(...last,...P,.202,mat.walls,6)
     last=P
    }
   }
  }
 }
 k.group(b.x,0,b.z,b.ry,()=>{
  if(near)mat.back.copy(k.frame()).invert()
  jobs.push(outsideBowl,tower,monitor,promenade)
  if(!far)jobs.push(dome)
  if(near)jobs.push(interior)
  if(wing)jobs.push(function galleries(){
    wing.build({k,mat,stages,ring,drum,cylinder,post,mesh,atlas})
  })
  stages(...jobs)
 })
}
window.Landmarks.guggenheim={bins:['1046946'],ignoreBins:['1046946'],north:119,h:41.6,label:'Solomon R. Guggenheim Museum',walk,block,build,phased:true,phaseMid:true,
 prepareView(group,eye,site){window.GuggenheimWing?.prepareView(group,eye,site)},
 init(){this.lifts=window.GuggenheimWing?.lifts}}
})()
