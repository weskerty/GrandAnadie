;(()=>{
'use strict'
const ft=.3048, base=186*ft, deck=1368*ft, tip=1776*ft
const R=31, peak=150*ft/Math.SQRT2, pi=Math.PI, tau=2*pi
const steel=0x9ba5b0, rail=0x626e76, nickel=0xd2d4d1, dark=0x27323b

// Main Observatory level, measured above the sidewalk. The top section of the
// shaft is an octagon. Its long sides slope in and its short sides slope out.
// Interpolate both limits from the actual vertices of the eight glass planes.
const level100=1254*ft,highRatio=(level100-base)/(deck-base)
const shortEnd=R*(1-highRatio),outside=shortEnd+peak*highRatio
const longEnd=(outside+shortEnd)/Math.SQRT2,ceiling=3.58,vault=7.694
const heart=10.81,coreEnd=8.38,porch=.068
const up={x:0,z:-14.06,y:level100,yaw:.008,pitch:-.058,fov:69,id:'oneworld100'}
const exit={x:-28.41,z:0,y:porch,yaw:-pi/2,pitch:-.051,fov:69,id:'oneworld-entry'}
const express={building:'One World Trade Center',deckLabel:'One World Observatory · 100th floor',duration:7.8}
const lifts=[
  {...express,fromFloor:1,toFloor:100,x:-26.86,z:0,y:porch,r:1.42,to:up,name:'100th floor · One World Observatory'},
  {...express,fromFloor:100,toFloor:1,x:0,z:-11.971,y:level100,r:1.57,to:exit,name:'West Street · Street level'}
]
function atObservatory(x,z,eye){
  return eye>level100-1&&eye<level100+8&&Math.abs(x)<34&&Math.abs(z)<34
}
// Clip precipitation to the same octagon as the 100th-floor glazing.
// The two different sill slopes leave the corners well inside the
// broad square footprint of the tower base.
function rainRoof(x,z){
  const u=Math.abs(x),v=Math.abs(z)
  if(Math.max(u,v)>48||u+v>57)return null
  return Math.max(u,v)<outside+.24&&u+v<(longEnd+.24)*Math.SQRT2?deck:level100-28
}
function walk(x,z,eye=1.655){
  if(atObservatory(x,z,eye))return level100
  if(x< -25.416&&x> -35.036&&Math.abs(z)<4.349)
    return porch*Math.min(1,(35.036+x)*2.38)
  return null
}
function block(x,z,eye=1.655){
  const u=Math.abs(x),v=Math.abs(z)
  if(atObservatory(x,z,eye)){
    // Walk to the full sill on every face. The deeper columns, stage
    // and elevator projection occupy their own footprints on this floor.
    const along=Math.abs(u-v)/Math.SQRT2,normal=(u+v)/Math.SQRT2
    if(Math.max(u,v)>outside-.738||normal>longEnd-.738)return true
    if(Math.max(u,v)<heart+.338&&u+v<heart+coreEnd+.492)return true
    if(normal>longEnd-1.224&&(Math.abs(along-6.096)<.734||Math.abs(along-16.764)<.734))return true
    if(normal>longEnd-1.14&&Math.max(u,v)>outside-1.292)return true
    if(z<0&&z> -11.482&&z< -9.5&&u<2.754)return true
    if((x/2.698)**2+((z-27.476)/2.285)**2<1)return true
    return false
  }
  if(eye<3.05&&Math.max(u,v)>31.14&&forecourtBlock(x,z))return true
  if(u>36.7||v>36.7)return false
  if(x< -25.52&&v<4.392){
    if(x< -31.04)return x< -31.2&&x> -35.017&&Math.abs(v-3.45)<.243
    if(x> -26.485||v>3.987||x> -27.856&&v>2.822)return true
    if(x> -31.218&&x< -28.716&&v>1.036)return true
    return false
  }
  if(u<31.169&&v<31.169)return true
  // Actual bollard centers along the north and south canopy aprons.
  if(Math.abs(v-35.9)<.339&&u<(z<0?10.784:14.589))
    return Math.abs(u-(Math.floor(u/1.9)+.5)*1.9)<.333
  return false
}

const outlines={
   A:'M1 46L17 0L33 46M7 30H27',
   B:'M4 0V46H19C37 46 37 22 19 22H4M4 0H18C34 0 34 22 18 22',
   C:'M31 11C28 -6 2 -7 2 23C2 52 28 51 31 35',
   D:'M3 0H15C38 0 38 46 15 46H3Z',
   E:'M31 0H5V46H31M5 22H27',
   L:'M5 0V46H31',
   N:'M4 46V0L30 46V0',
   O:'M2 23C2 -9 32 -9 32 23C32 55 2 55 2 23Z',
   R:'M4 46V0H19C36 0 36 23 19 23H4M19 23L33 46',
   S:'M31 9C29 -4 4 -5 4 11C4 25 31 20 31 35C31 50 4 51 2 37',
   T:'M1 0H33M17 0V46',
   V:'M1 0L17 46L33 0',
   W:'M-3 0L6 46L17 4L28 46L37 0',
   Y:'M2 0L17 23L32 0M17 23V46',
   F:'M31 0H5V46M5 22H27',
   G:'M31 11C28 -6 2 -7 2 23C2 48 19 51 31 42V25H19',
   H:'M4 0V46M30 0V46M4 22H30',
   I:'M17 0V46',
   J:'M26 0V34C26 51 5 51 5 36',
   K:'M3 0V46M31 0L3 28M15 18L32 46',
   M:'M2 46V0L17 32L32 0V46',
   P:'M4 46V0H18C36 0 36 24 18 24H4',
   Q:'M2 23C2 -9 32 -9 32 23C32 55 2 55 2 23ZM21 34L33 47',
   U:'M3 0V32C3 52 31 52 31 32V0',
   X:'M2 0L32 46M32 0L2 46',
   Z:'M3 0H31L3 46H31',
   0:'M5 23C5 -9 29 -9 29 23C29 55 5 55 5 23Z',
   1:'M8 8L19 0V46M9 46H29',
   '/':'M27 -1L7 47',
   '↑':'M17 46V0M2 16L17 0L32 16',
   '↓':'M17 0V46M2 30L17 46L32 30',
   '←':'M35 23H0M15 8L0 23L15 38',
   '→':'M0 23H35M20 8L35 23L20 38'
}
let strokes
function characters(){
   return strokes??=Object.fromEntries(Object.entries(outlines).map(([key,path])=>[key,new Path2D(path)]))
}
function letterRun(g,text,x,y,size,col='#f1f5fd',weight='500',align='left'){
   const glyph=characters(),letters=new Path2D(),M=new DOMMatrix()
   const height=size*.738,scale=height/46
   let width=0
   for(let i=0;i<text.length;i++){
      const key=text[i],advance=key===' '?20:key==='I'?21:key==='M'||key==='W'?48:42
      M.e=width+advance*.5-17
      if(glyph[key])letters.addPath(glyph[key],M)
      width+=advance
   }
   g.save()
   g.translate(x-width*scale*(align==='center'?.5:align==='right'?1:0),y-height*.5)
   g.scale(scale,scale)
   g.lineWidth=weight==='500'?5.21:6.67;g.lineJoin='round';g.lineCap='square'
   g.strokeStyle=col;g.stroke(letters)
   g.restore()
}

// One texture holds the in-world wayfinding at both lift stops, the floor
// compass and the twelve City Pulse panels. All graphics are drawn here.
function deckGraphics(k){
 const T=k.T
 const map=k.tex(1024,1024,(g,w,h)=>{
    g.fillStyle='#162539';g.fillRect(0,0,w,h)
    const label=(...args)=>letterRun(g,...args)
    const strip=(i,txt,left,right)=>{
       const y=64*i,blend=g.createLinearGradient(0,y,0,y+64)
       blend.addColorStop(0,'#293b50');blend.addColorStop(1,'#0a111e')
       g.fillStyle=blend;g.fillRect(0,y,w,64)
       label(txt,512,y+34,34,'#fcfcfe','500','center')
       label(left,33,y+34,35,'#89dbff','600')
       label(right,990,y+34,35,'#89dbff','600','right')
    }
    strip(0,'O N E   W O R L D   O B S E R V A T O R Y','↑   100','↑')
    strip(1,'E X I T    /    W E S T   S T R E E T','↓','↓   1')
    strip(2,'S K Y   P O R T A L','←   EXIT','CITY PULSE   →')
    strip(3,'C I T Y   P U L S E','←   SKY PORTAL','EXIT   →')
    strip(4,'O N E    W O R L D    O B S E R V A T O R Y','←   CITY PULSE','EXIT   →')
    strip(5,'1 0 0   /   M A I N    O B S E R V A T O R Y','←   HARBOR','MIDTOWN   →')
    strip(6,'C I T Y     P U L S E','100','NYC')
    strip(7,'S K Y     P O R T A L','100','NYC')
    function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
    circle(192,704,192,'#131820')
    circle(192,704,184,'#e3d4ab');circle(192,704,174,'#756653')
    circle(192,704,163,'#d4bb8b');circle(192,704,157,'#212125')
    g.strokeStyle='#fff0dc';g.lineWidth=3.7
    g.beginPath();g.moveTo(192,561);g.lineTo(248,646);g.lineTo(136,646);g.closePath()
    g.fillStyle='#d72c50';g.fill();g.stroke()
    label('N',192,740,168,'#f2be69','600','center')
    label('N E W   Y O R K',192,837,15,'#f2dfaf','500','center')
    const sites=['LOWER MANHATTAN','CENTRAL PARK','EAST RIVER','BROOKLYN','FINANCIAL DISTRICT','THE HARBOR','TIMES SQUARE','SOHO','HUDSON RIVER','MIDTOWN','LIBERTY ISLAND','DOWNTOWN']
    const rng=k.rng(59911)
    for(let j=0;j<12;j++){
       const x=388+j%3*212,y=512+(j/3|0)*128
       g.save();g.translate(x,y);g.beginPath();g.rect(0,0,211,126);g.clip()
       const b=g.createLinearGradient(0,5,0,120)
       b.addColorStop(0,['#42719c','#836355','#175074','#617885'][j%4]);b.addColorStop(.58,'#f6d4a8');b.addColorStop(1,'#446887')
       g.fillStyle=b;g.fillRect(0,0,211,126)
       for(let i=0;i<52;i++){
          const X=rng()*218,Y=69-rng()*42
          g.fillStyle=i<33?'#51647b':'#263747';g.fillRect(X,Y,5+rng()*12,82-Y)
          g.fillStyle='#f8ca9899';if(i>33)for(let n=Y+4;n<74;n+=4)g.fillRect(X+2,n,5,1)
       }
       g.fillStyle='#112535';g.fillRect(0,80,211,47)
       label(sites[j],106,99,15,'#eff7fc','600','center')
       g.restore()
    }
    for(let i=0;i<2;i++){
       const x=i*191
       g.fillStyle='#0d1827';g.fillRect(x,898,190,125)
       label(i?'↓  1':'↑ 100',x+94,962,54,'#f8d39c','600','center')
    }
 },true)
 map.anisotropy=4
 const signs=new T.MeshBasicMaterial({map})
 signs.userData.noShadow=true
 return signs
}
function placards(k,m){
 const plane=new k.T.PlaneGeometry(),uv=plane.attributes.uv,M=new k.T.Matrix4(),S=new k.T.Vector3()
 return (id,x,y,z,w,h,a=0,roll=0)=>{
    let X=2,Y=id*64+2,W=1020,H=60
    if(id>=8&&id<20){X=390+(id-8)%3*212;Y=514+((id-8)/3|0)*128;W=207;H=122}
    if(id>=20){X=2+(id-20)*191;Y=900;W=186;H=121}
    for(let i=0;i<4;i++)uv.setXY(i,(X+(i%2?W:0))/1024,1-(Y+(i>1?H:0))/1024)
    M.makeRotationFromEuler(new k.T.Euler(0,a,roll,'YXZ')).scale(S.set(w,h,1)).setPosition(x,y,z)
    k.add(plane,m.signs,M)
 }
}
function fittings(k){
 const T=k.T
 return k.shared.oneDeck??={
   signs:deckGraphics(k),
   ivory:new T.MeshStandardMaterial({color:0xecdfcc,emissive:0x735f50,roughness:.39,metalness:.07}),
   glow:new T.MeshBasicMaterial({color:new T.Color(1.72,1.43,1.08)}),
   blue:new T.MeshBasicMaterial({color:new T.Color(.115,.53,1.96)}),
   satin:new T.MeshStandardMaterial({color:0x959da3,emissive:0x302e2c,metalness:.32,roughness:.33})
 }
}
function skyPod(k,upper){
 const m=fittings(k),sign=placards(k,m)
 const amber=0xa89373,coal=0x17222b
 k.box(0,1.58,.051,5.04,3.113,.102,coal)
 for(let s of [-1,1]){
   // Recess, door, rubber meeting stile, brushed reveal and jamb.
   k.box(.548*s,1.257,.111,1.086,2.514,.043,m.satin)
   k.box(.031*s,1.257,.134,.036,2.514,.013,steel)
   k.box(1.145*s,1.274,.212,.108,2.548,.353,rail)
   k.box(1.185*s,1.288,.395,.125,2.576,.023,amber)
   k.box(1.799*s,1.508,.208,1.126,2.973,.074,0x273543)
   k.box(2.407*s,1.508,.223,.067,2.973,.103,steel)
   k.box(2.472*s,1.508,.164,.039,2.973,.202,m.blue)
   k.box(1.453*s,1.278,.259,.177,.513,.033,dark)
   k.box(1.453*s,1.418,.283,.108,.022,.019,m.blue)
   for(let y of [1.144,1.273]){
     k.rod(s*1.453,y,.272,s*1.453,y,.292,.045,m.satin,14)
     k.rod(s*1.453,y,.292,s*1.453,y,.303,.033,y>1.17?m.blue:dark,14)
   }
   const X=1.853*s
   k.box(X,1.728,.277,.515,.37,.086,rail)
   sign(upper?21:20,X,1.728,.327,.481,.329)
   k.box(X,.151,.296,1.09,.23,.093,rail)
   k.box(X,2.427,.261,1.09,.009,.021,nickel)
 }
 k.box(0,2.555,.212,2.486,.09,.347,rail)
 k.box(0,2.478,.345,2.137,.019,.021,m.glow)
 k.box(0,2.827,.325,5.02,.415,.15,coal)
 sign(upper?1:0,0,2.826,.406,4.917,.317)
 k.box(0,.016,.344,2.417,.032,.456,m.satin)
 for(let i=0;i<3;i++)k.box(0,.034,.235+.099*i,2.32,.004,.018,dark)
}

function openGate(k,w,f,m){
 // Pair of glazed turnstiles set to either side of an accessible clear
 // opening. The observatory ticketing route is compressed into this lobby.
 const wall=-5.21
 k.group(0,.055,wall,0,()=>skyPod(k,false))
 k.box(0,1.591,wall-.091,w-.164,3.181,.142,m.interior)
 k.box(0,.047,-4.646,w-.178,.071,2.749,m.threshold)
 k.box(0,3.148,wall+.506,5.094,.145,1.06,m.metal)
 k.box(0,3.058,wall+.794,4.93,.045,.093,m.lamps)
 k.box(0,1.637,wall+.029,5.17,3.036,.069,dark)
 const lamps=fittings(k)
 for(const s of [-1,1]){
    const X=s*2.245,r=.937
    k.box(s*3.377,1.545,wall+.013,1.625,3.09,.108,m.metal)
    k.box(s*2.639,1.577,wall+.104,.044,3.011,.082,m.lamps)
    k.box(s*3.377,.184,wall+.091,1.625,.239,.086,rail)
    k.box(s*1.259,1.499,f,.074,2.903,.18,m.metal)
    k.box(s*1.236,1.422,f+.096,.044,.521,.034,lamps.blue)
    k.box(s*3.247,1.473,f,.082,2.853,.167,m.metal)
    k.box(s*3.721,1.482,f+.021,.92,2.826,.075,m.interior)
    k.box(s*3.721,1.044,f+.101,.878,.076,.092,nickel)
    k.box(s*3.719,2.207,f+.082,.953,.036,.034,nickel)
    for(const h of [2.829,.094])k.rod(X,h-.031,f,X,h+.043,f,r,m.metal,24)
    k.rod(X,.122,f,X,.146,f,r-.071,0x282f36,24)
    k.rod(X,.131,f,X,2.831,f,.067,nickel)
    k.rod(X,2.712,f,X,2.787,f,r-.052,rail,24)
    for(let j=0;j<4;j++)k.group(X,0,f,j*pi/2+.22,()=>{
       k.plane(0,1.442,r*.5,r-.053,2.578,m.glass,pi/2)
       k.box(0,1.436,r-.026,.061,2.627,.057,m.metal)
       for(const y of [.252,1.044,2.68])k.box(0,y,r*.474,.05,y<1?.122:.047,r-.044,rail)
       k.box(.044,1.113,r*.53,.079,.05,r*.61,nickel)
    })
    for(let j=0;j<3;j++){
       k.rod(s*3.45,.062,.64+j*1.55,s*3.45,1.01,.64+j*1.55,.043,dark,9)
       k.rod(s*3.45,.062,.64+j*1.55,s*3.45,.096,.64+j*1.55,.17,rail,10)
    }
    // Blue belts continue these stanchions in visitorsEntrance().
    k.box(s*3.445,1.052,-3.789,.771,.107,.417,m.metal)
    k.box(s*3.445,.548,-3.789,.394,.886,.309,rail)
    k.box(s*3.445,1.308,-3.824,.353,.406,.139,dark)
    k.box(s*3.445,1.367,-3.745,.261,.199,.036,lamps.blue)
 }
 // Stainless grilles and a charcoal walk-off mat below the canopy.
 k.box(0,.063,.81,5.546,.016,2.492,0x333942)
 for(let j=0;j<11;j++)k.box(0,.073,.045*j,5.521,.009,.016,steel)
 k.box(0,.073,2.048,5.543,.008,.029,m.metal)
}

// Reflection rays terminate against the local eight-sided curtain wall,
// ceiling and service core. The full city is rendered once by the main eye.
// No mirrored scene, secondary camera or per-frame texture readback.
function terrazzo(k,b){
 const T=k.T
 const noise=k.tex(256,256,(c,w,h)=>{
    const rng=k.rng(4094),pixels=c.createImageData(w,h),d=pixels.data
    for(let i=0;i<d.length;i+=4){
       d[i]=rng()*255;d[i+1]=rng()*255;d[i+2]=rng()*255;d[i+3]=255
    }
    c.putImageData(pixels,0,0)
 },true)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.anisotropy=4
 const m=new T.ShaderMaterial({
   name:'One World · polished terrazzo and coffered ceiling',
   uniforms:{grit:{value:noise},site:{value:new T.Vector4(b.x,b.z,Math.cos(b.ry),Math.sin(b.ry))}},
   vertexShader:`
     varying vec3 world;
     varying float side;
     #include <common>
     #include <logdepthbuf_pars_vertex>
     void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        side=normal.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
     }`,
   fragmentShader:`
     varying vec3 world;
     varying float side;
     uniform sampler2D grit;
     uniform vec4 site;
     #include <logdepthbuf_pars_fragment>
     const float mainHeight=${ceiling.toFixed(4)};
     const float facet=${longEnd.toFixed(6)};
     const float tip=${outside.toFixed(6)};
     const float core=${heart.toFixed(4)};
     const float root=.70710678118;
     // Fold diagonal faces onto a square for the reflected intersection.
     vec2 diagonal(vec2 p){return root*vec2(p.x+p.y,p.y-p.x);}
     float nearEdge(vec2 p,float limit){p=abs(p);return limit-max(p.x,p.y);}
     float edgeRay(vec2 p,vec2 d,float L){
       vec2 time=(L-p*sign(d))/max(vec2(.00001),abs(d));
       return min(time.x,time.y);
     }
     float seam(vec2 p,float width){
        vec2 q=abs(fract(p+.5)-.5);
        vec2 d=max(vec2(.00018),fwidth(p));
        vec2 score=(1.-smoothstep(vec2(width)-d*.5,vec2(width)+d*.5,q))*min(vec2(1.),width*1.7/d);
        return max(score.x,score.y);
     }
     float mullion(float x,float width,float blur){
       float p=abs(fract(x/1.524+.5)-.5)*1.524;
       return (1.-smoothstep(width-blur,width+blur,p))*min(1.,width/blur);
     }
     float jamb(float x,float width){
       float col=min(abs(x-6.096),abs(x-16.764));
       return 1.-smoothstep(.37-width,.37+width,col);
     }
     vec3 interiorBelow(vec2 point,float ao){
       vec2 cell=mod(point+vec2(1.458,1.988),vec2(2.916,3.976))-vec2(1.458,1.988);
       float lamp=length(cell);
       float pin=1.-smoothstep(.061,.111,lamp);
       float trim=1.-smoothstep(.121,.148,lamp);
       float profile=seam((point+vec2(.729,.497))/vec2(1.458,.994),.0024);
       float bounce=.74+.19*ao+.046*cos(point.x*.47+point.y*.08);
       vec3 col=vec3(.246,.226,.209)*bounce*(1.-profile*.59)*(1.-trim*.85);
       col+=vec3(1.,.805,.581)*(.009/(.021+lamp*lamp)+pin*1.24);
       return col;
     }
     void main(){
       #include <logdepthbuf_fragment>
       mat2 inv=mat2(site.z,site.w,-site.w,site.z);
       vec2 q=inv*(world.xz-site.xy);
       vec2 dg=diagonal(q);
       float outsideD=min(nearEdge(q,tip),nearEdge(dg,facet));
       float insideD=max(-nearEdge(q,core),-nearEdge(dg,13.57));
       float ao=smoothstep(.19,6.,outsideD);
       vec3 color;
       if(side<0.){
          if(length(q+vec2(20.7,0.))<2.74)discard;
          color=interiorBelow(q,ao)*(.65+.35*smoothstep(-.03,1.7,insideD));
       }else{
          vec3 V=normalize(world-cameraPosition);
          vec2 d=inv*V.xz;
          float up=max(.0001,-V.y);
          vec2 e=diagonal(d);
          float tA=edgeRay(q,d,tip-.265);
          float tB=edgeRay(dg,e,facet-.265);
          float t=max(.03,min(tA,tB));
          vec2 h=q+t*d;
          bool major=tB<tA;
          vec2 face=abs(major?diagonal(h):h);
          float along=min(face.x,face.y);
          float top=h.y>22.62?7.694:mainHeight;
          vec2 ir=1./(d+vec2(.0000021));
          vec2 a=(-core-q)*ir,b=(core-q)*ir;
          vec2 lo=min(a,b),hi=max(a,b);
          float into=max(lo.x,lo.y),away=min(hi.x,hi.y);
          bool hides=away>max(.0,into)&&into<t&&into*up<mainHeight;
          vec3 grain=texture2D(grit,q*1.286).rgb;
          vec3 chip=texture2D(grit,q*.343).rgb;
          float grit0=dot(grain-.5,vec3(.46,.34,.18));
          float blur=.026+min(.145,t*.008)+(chip.r-.5)*.025;
          float coord=along+grit0*blur*.72;
          float height=t*up;
          float frame=mullion(coord+(major?0.:.762),.049,blur);
          float pillar=major?jamb(coord,blur):0.;
          float bright=(1.-.78*frame)*(1.-.916*pillar);
          bright*=smoothstep(.064,.296,height)*(1.-smoothstep(top-.23,top+.08,height));
          if(hides)bright=0.;
          vec3 sky=mix(vec3(.81,.95,1.12),vec3(.27,.51,.87),smoothstep(.02,.65,up));
          vec3 R=vec3(V.x,up,V.z);
          float beam=max(0.,dot(R,normalize(vec3(-.395,1.18,.84))));
          sky+=vec3(1.,.813,.60)*(.41*pow(beam,7.)+6.7*pow(beam,145.));
          vec2 lamp=q+d*(mainHeight/up);
          vec2 cell=mod(lamp+vec2(1.458,1.988),vec2(2.916,3.976))-vec2(1.458,1.988);
          float dist=length(cell);
          float gleam=(1.-smoothstep(.008,.138+blur,dist))*smoothstep(mainHeight-.06,mainHeight+.27,height);
          float blue=1.-smoothstep(.0,.208,abs(length(lamp+vec2(20.7,0.))-2.598));
          vec3 environment=mix(vec3(.056,.049,.047),sky,bright);
          environment+=vec3(1.,.741,.469)*gleam+vec3(.049,.171,.88)*blue*.75;
          float fres=.146+.433*pow(1.-up,4.);
          float dust=.058*smoothstep(.77,.93,grain.x)+.136*smoothstep(.666,.948,chip.x);
          float dark=.019+grit0*.024+dot(chip-.35,vec3(.021,.012,.008))+dust;
          float join=seam(q/vec2(1.22,1.22),.0019);
          color=vec3(dark*.974,dark,dark*1.056)+environment*fres;
          color*=1.-.47*join;
          color*=.4+.60*smoothstep(.246,.95,outsideD);
          color*=.52+.48*smoothstep(.005,1.28,insideD);
          // Faint blue wash below the ring of the recessed ceiling display.
          color+=vec3(.009,.021,.075)*(1.-smoothstep(.0,.64,abs(length(q+vec2(20.7,0.))-2.5)));
       }
       gl_FragColor=vec4(color,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 m.userData.noShadow=true
 return m
}

// A very light interior reflection remains on the clear side of the skin.
// The nearby jambs and all scenery beyond the glass are real scene geometry.
function insideGlass(k){
 const T=k.T
 const m=new T.ShaderMaterial({
  name:'One World · inner laminate',
  transparent:true,depthWrite:false,
  vertexShader:`
    varying vec3 world,N;
    varying vec2 panel;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      N=mat3(modelMatrix)*normal;
      panel=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`
    varying vec3 world,N;
    varying vec2 panel;
    #include <logdepthbuf_pars_fragment>
    void main(){
      #include <logdepthbuf_fragment>
      vec3 e=normalize(world-cameraPosition),n=normalize(N);
      float fresnel=pow(1.-abs(dot(e,n)),3.);
      vec3 r=reflect(e,n);
      vec2 a=world.xz+r.xz*(3.58-panel.y)/max(.001,r.y);
      float cone=smoothstep(.06,.41,r.y);
      float hit=length(mod(a+vec2(1.458,1.988),vec2(2.916,3.976))-vec2(1.458,1.988));
      float lamp=(1.-smoothstep(.06,.117+length(fwidth(a)),hit))*cone;
      float edge=min(abs(panel.y),abs(3.58-panel.y));
      float tint=(1.-smoothstep(.041,.143,edge))*.114;
      vec3 shade=mix(vec3(.044,.129,.163),vec3(.39,.335,.315),cone);
      gl_FragColor=vec4(shade+vec3(1.,.709,.511)*lamp,.043+.216*fresnel+tint+lamp*.102);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 k.weather?.glazing?.(m,'oneworld')
 m.userData.noShadow=true
 return m
}
const slopeA=(peak-R)/(deck-base),slopeB=(peak-2*R)/((deck-base)*Math.SQRT2)
const soffit=22.62
function section(y,inset){
 const a=outside+slopeA*y-inset
 const h=longEnd+slopeB*y-inset
 return [a,Math.SQRT2*h-a,h,(Math.SQRT2*a-h)]
}
function plate(k,y,m,lo=-40,hi=40,down=false){
 const T=k.T,[a,c]=section(y,.037),v=[
   [c,a],[a,c],[a,-c],[c,-a],[-c,-a],[-a,-c],[-a,c],[-c,a]
 ]
 const pts=[],faces=[]
 for(let i=0;i<v.length;i++){
   const [x,z]=v[i],[u,w]=v[(i+1)%v.length]
   if(z>=lo&&z<=hi)pts.push(x,y,z)
   for(const b of [lo,hi])if((z-b)*(w-b)<0)pts.push(x+(u-x)*(b-z)/(w-z),y,b)
 }
 for(let i=1;i+1<pts.length/3;i++)
    if(down)faces.push(0,i+1,i)
    else faces.push(0,i,i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setIndex(faces);k.add(g,m)
}
function windows(k,m,i){
 const T=k.T,wide=i%2===1,offset=wide?2:0
 const A=wide?longEnd:outside,rate=wide?slopeB:slopeA
 const D=section(0,0)[offset+1],angle=Math.atan(rate),height=Math.hypot(rate,1)
 const laminated=m.inner??=insideGlass(k)
 function course(bottom,top){
    const upper=bottom>0
    function limits(y){
       const s=section(y,.095),span=s[offset+1]-.09
       const f=s[offset],stop=f-soffit*Math.SQRT2
       return [upper&&i===7?-stop:-span,upper&&i===1?stop:span,f]
    }
    const [l,r,f]=limits(bottom),[L,R,F]=limits(top)
    const p=[l,bottom,f,L,top,F,R,top,F,r,bottom,f]
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute([l,bottom,L,top,R,top,r,bottom],2))
    g.setIndex([0,1,2,0,2,3]);k.add(g,laminated)
    const y=(top+bottom)/2,H=(top-bottom)*height,a=A+y*rate,x=(l+r+L+R)*.25
    // Double gasket and silver pressure plate at each 5 foot division.
    for(let j=-13;j<=13;j++){
       const u=1.524*(wide?j:j+.5)
       if(u<l+.097||u>r-.097)continue
       k.box(u,y,a-.147,.092,H,.125,dark,0,angle)
       k.box(u,y,a-.248,.073,H,.082,rail,0,angle)
       k.box(u,y,a-.296,.057,H,.016,m.satin,0,angle)
       if(wide&&(Math.abs(j)===4||Math.abs(j)===11)){
          k.box(u,y,a-.542,.821,H,.832,m.ivory,0,angle)
          k.box(u,y,a-.962,.687,H-.084,.018,0xe1ded6,0,angle)
          if(!upper){
             k.box(u,.152,A-.556,.835,.303,.882,rail)
             k.box(u,.277,A-.555,.841,.026,.883,nickel)
             k.box(u,1.352,A+1.352*rate-.991,.139,.24,.038,m.satin)
             k.box(u,1.398,A+1.352*rate-1.014,.076,.021,.016,dark)
          }
       }
    }
    k.box((L+R)/2,top-.082,F-.076,R-L,.165,.196,rail)
    if(upper){
       k.box(x,bottom+.049,(f+F)/2-.121,r-l,.234,.394,m.ivory)
    }else{
       k.box(0,.128,A-.291,D*2-.116,.256,.463,dark)
       k.box(0,.257,A-.318,D*2-.103,.025,.472,m.satin)
       for(let q=0;q<7;q++)
          k.box(0,.274,A-.266-q*.036,D*2-.122,.014,.019,rail)
       for(let j=wide?-12:-1;j<=(wide?12:1);j++)
          k.box(j*1.524,.273,A-.391,.052,.024,.262,nickel)
    }
 }
 course(0,ceiling)
 if(i===0||i===1||i===7)course(ceiling,vault)
 if(!wide){
    const H=i===0?vault:ceiling,[,L]=section(H,.16)
    for(let s of [-1,1]){
       const x=s*(shortEnd+L-.68)/2
       k.box(x,H/2,A-.53,.816,H,.733,m.ivory,0,0,s*Math.atan((shortEnd-L)/H))
       k.box(x,H/2,A-.891,.699,H,.053,m.satin,0,0,s*Math.atan((shortEnd-L)/H))
    }
 }
}

function exhibition(k,m){
 const sign=placards(k,m)
 const ink=0x19232e,pewter=0x8494a0,ash=0x554d49
 const edge=(heart+coreEnd)/Math.SQRT2
 const half=(heart-coreEnd)/Math.SQRT2
 for(let i=0;i<4;i++)k.group(0,0,0,pi*.5*i,()=>{
   k.group(0,0,heart,0,()=>{
      k.box(0,ceiling*.5,-.147,2*coreEnd,ceiling,.294,ink)
      k.box(0,.201,.028,coreEnd*2,.214,.089,rail)
      k.box(0,3.295,.082,coreEnd*2,.41,.212,0x766d62)
      k.box(0,3.091,.146,coreEnd*2,.029,.061,m.glow)
      for(let s of [-1,1]){
         for(let n=0;n<4;n++){
            const x=s*(3.412+n*1.376)
            k.box(x,1.692,.029,1.362,2.755,.049,(i+n)%3===0?ash:0x5a544e)
            k.box(x+s*.677,1.693,.063,.017,2.743,.028,pewter)
            k.box(x,1.391,.064,1.356,.018,.016,0x242a30)
         }
         k.box(s*2.625,1.63,.064,.114,3.047,.134,m.satin)
         k.box(s*2.517,1.569,.118,.039,2.913,.038,m.blue)
         k.box(s*5.816,1.425,.157,2.86,.078,.183,m.satin)
         k.box(s*5.816,1.435,.251,2.787,.032,.018,0x33363b)
         for(let j of [4.59,7.042])k.box(s*j,1.447,.098,.059,.206,.127,steel)
      }
      if(i===2)skyPod(k,true)
      else{
         k.box(0,1.421,.058,4.981,2.383,.128,ink)
         for(let j=0;j<3;j++){
           const which=(i===3?2:i)*3+j
           sign(which+8,(j-1)*1.616,1.67,.154,1.575,.937)
         }
         k.box(0,2.62,.094,4.877,.066,.13,m.satin)
         sign([3,4,1,2][i],0,2.852,.191,5.001,.314)
         k.box(0,.614,.07,4.84,.474,.136,rail)
         k.box(0,.825,.151,4.837,.033,.097,nickel)
      }
   })
   k.group(0,0,0,pi*.25,()=>{
      k.box(0,ceiling*.5,edge-.097,half*2,ceiling,.195,0x323944)
      k.box(0,.172,edge+.041,half*2,.23,.098,rail)
      for(let n=-2;n<=2;n++){
         k.box(.643*n,1.693,edge+.024,.629,2.733,.025,0x76818c)
         k.box(.643*n,1.693,edge+.043,.041,2.723,.026,m.satin)
      }
      k.box(0,3.118,edge+.063,half*2,.019,.073,m.glow)
      k.box(0,3.288,edge+.043,half*2,.283,.098,0x5d5551)
      sign(5,0,2.608,edge+.086,3.064,.196)
   })
 })
 // Gallery overlook above the two-story City Pulse bay.
 const width=section(ceiling,.118)[2]*Math.SQRT2-soffit
 k.box(0,ceiling+.227,soffit-.148,width*2,.479,.277,m.ivory)
 k.box(0,ceiling+.469,soffit-.124,width*2,.083,.296,m.satin)
 k.box(0,ceiling+.521,soffit-.105,width*2,.024,.234,m.blue)
 k.box(0,(vault+ceiling)*.5,soffit-.364,(width-.368)*2,vault-ceiling,.223,dark)
 k.box(0,vault-.382,soffit-.104,(width-.255)*2,.771,.224,m.ivory)
 for(let j=-6;j<=6;j++){
    k.box(1.865*j,5.655,soffit-.063,.112,2.931,.097,steel)
    if(Math.abs(j)<6)k.box(1.865*j,6.803,soffit-.134,1.481,.036,.047,m.glow)
 }
 for(let y of [4.978,5.062])k.box(0,y,soffit-.019,2*width,.034,.047,nickel)
 // Vent slots and flanged return grilles. Recessed downlights follow the
 // panel grid in the coffer material at one third of the ceiling pitch.
 for(let x=-24.784;x<25;x+=5.832)for(let z=-24.353;z<26;z+=5.964){
    const u=Math.abs(x),v=Math.abs(z)
    if(Math.max(u,v)<12||u+v>32.623||Math.hypot(x+20.7,z)<3.37)continue
    const y=z<soffit?ceiling:vault
    k.box(x,y-.014,z,.892,.027,.626,rail)
    k.box(x,y-.029,z,.777,.021,.511,dark)
    for(let n=-2;n<=2;n++)k.box(x,y-.045,z+.086*n,.716,.019,.042,m.satin)
 }
}
function cityPulse(k,m){
 const sign=placards(k,m),T=k.T
 k.group(0,0,27.476,pi,()=>{
    const black=0x131820,r=1.81,H=2.352
    k.add(new T.CylinderGeometry(2.38,2.424,.129,48).scale(1,1,.824),0x272b31,new T.Matrix4().makeTranslation(0,.064,0))
    k.add(new T.CylinderGeometry(2.417,2.419,.022,48).scale(1,1,.824),m.blue,new T.Matrix4().makeTranslation(0,.076,0))
    for(let x of [-1.068,1.068]){
       k.box(x,.493,0,.182,.812,.456,rail)
       k.box(x,.36,.146,.512,.429,.233,dark)
    }
    for(let i=0;i<12;i++){
       const a=i*pi/6,x=r*Math.sin(a),y=H+r*Math.cos(a)
       k.box(x,y,0,.921,.597,.21,black,0,0,-a)
       k.box(x,y,-.131,.977,.621,.068,m.satin,0,0,-a)
       const angle=i<4||i>8?-a:pi-a
       sign(8+i,x,y,.113,.874,.519,0,angle)
    }
    k.box(0,2.132,-.122,.079,3.931,.127,rail)
    k.box(0,1.003,.327,.622,1.77,.475,black)
    k.box(0,1.618,.578,.502,.276,.038,m.satin)
    k.box(0,1.876,.361,.785,.051,.569,rail,0,.086)
    k.box(0,.277,.68,3.852,.277,.224,black)
    sign(6,0,.285,.803,3.738,.222)
 })
}

// Sky Portal is a video floor in the real observatory. Here the urban
// background is drawn once in meters. Project the simulation's actual
// West Street drivers onto it, including their heading, length and paint.
function skyDisplay(k,b,radius){
 const {T}=k,cap=16
 const data=k.shared.oneDisplay??=(()=>{
   const asphalt=k.tex(512,512,(c,w,h)=>{
      const rand=k.rng(76301)
      c.translate(w/2,h/2);c.scale(w/100,h/100);c.rotate(-.301)
      function rect(x,z,s,d,col){c.fillStyle=col;c.fillRect(x,z,s,d)}
      rect(-75,-75,150,150,'#aeacab')
      for(let x=-67;x<67;x+=2)for(let z=-65;z<65;z+=2){
         rect(x+.038,z+.035,1.916,1.93,rand()>.41?'#c8c6bd':'#c3c0b8')
      }
      for(const s of [-1,1]){
         c.save();c.scale(s,1)
         rect(4.48,-75,15.279,150,'#66696d')
         for(let x=5;x<19;x+=3.72){
            rect(x+.948,-74,1.563,148,'#626466')
            if(x>5)for(let z=-69;z<61;z+=8.28)rect(x,z,.125,3.165,'#c3c6c6')
         }
         rect(4.718,-75,.129,150,'#d0ad64')
         rect(19.41,-75,.173,150,'#ded9ce')
         rect(19.87,-75,.372,150,'#756f66')
         rect(4.209,-75,.243,150,'#eee7d8')
         rect(3.895,-75,.227,150,'#777674')
         for(let z=-57;z<57;z+=12.602){
            rect(19.266,z,.451,.941,'#272b31')
            rect(3.71,z,.164,.264,'#65615b')
         }
         c.restore()
      }
      rect(-72,-56.3,144,14.2,'#656869')
      for(let x=-62;x<62;x+=4.531)rect(x,-48.986,2.6,.18,'#d2ba89')
      for(let x=4.98;x<19.5;x+=1.142)rect(x,-40.849,.613,3.862,'#e2e4df')
      rect(4.865,-35.23,14.634,.539,'#deddda')
      for(let x=-67;x<67;x+=2.1)rect(x,-53.47,.638,.224,'#aeb0b1')
      for(let n=0;n<3;n++){
         const z=-26+n*31.82
         rect(-25.127,z-2,1.616,4.528,'#686663')
         rect(-25.346,z-1.943,1.633,4.723,'#4d653c')
         for(let j=0;j<117;j++){
            const a=rand()*tau,r=rand()*2.949
            rect(-25.365+Math.sin(a)*r,z+Math.cos(a)*r,.65,.69,rand()>.56?'#758053':'#4e6234')
         }
      }
      c.rotate(.301)
      function tile(points,col){
         c.fillStyle=col;c.beginPath()
         for(const p of points)c.lineTo(...p)
         c.closePath();c.fill()
      }
      tile([[-66,-35],[-28,-24],[-24,23],[-47,64],[-68,54]],'#687077')
      for(let j=0;j<17;j++)rect(-51+j*1.6,-22,.419,55,'#c4c2be')
      tile([[-56,3],[19,-6],[37,61],[-57,58]],'#14273f7d')
      tile([[-51,-51],[6,-51],[-43,32],[-51,25]],'#14203254')
   },true)
   const rows=()=>new Float32Array(4*cap)
   const cars=rows(),colors=rows(),sizes=rows(),count={value:0}
   const m=new T.ShaderMaterial({
      name:'One World · West Street live traffic table',
      uniforms:{asphalt:{value:asphalt},grain:k.shared.oneDeck.polish.uniforms.grit,
        cars:{value:cars},colors:{value:colors},sizes:{value:sizes},count},
      vertexShader:`
        varying vec2 st;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main(){
           st=uv;
           gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
           #include <logdepthbuf_vertex>
        }`,
      fragmentShader:`
        varying vec2 st;
        uniform sampler2D asphalt,grain;
        uniform vec4 cars[${cap}],colors[${cap}],sizes[${cap}];
        uniform int count;
        #include <logdepthbuf_pars_fragment>
        void main(){
           #include <logdepthbuf_fragment>
           vec2 q=(st-.5)*vec2(100.,-100.);
           vec3 c=texture2D(asphalt,st).rgb*(.856+.42*texture2D(grain,st*2.).r);
           for(int j=0;j<${cap};j++){
              if(j>=count)break;
              vec4 pose=cars[j],size=sizes[j];
              vec2 delta=q-pose.xy;
              if(dot(delta,delta)>size.w)continue;
              vec2 local=abs(vec2(dot(delta,pose.wz*vec2(1.,-1.)),dot(delta,pose.zw)))/size.xy;
              float d=max(local.x,local.y);
              c*=.62+.38*smoothstep(.99,1.374,d);
              float body=1.-smoothstep(.914,1.081,d+max(.0,local.x+local.y-1.724)*.46);
              vec3 paint=colors[j].rgb*mix(.54,1.28,smoothstep(-.51,.51,delta.x))+.008;
              float wind=(1.-smoothstep(.084,.162,abs(local.y-.546)))*(1.-smoothstep(.681,.868,local.x));
              paint=mix(paint,vec3(.033,.067,.106),wind);
              paint+=vec3(.13,.16,.18)*smoothstep(.722,.96,local.x);
              c=mix(c,paint,body);
           }
           // Three-by-three panel divisions underneath laminated glass.
           vec2 tile=abs(fract(st*3.+.002)-.5);
           float bar=max(tile.x,tile.y);
           float dark=smoothstep(.462,.479,bar);
           c=c*vec3(.81,1.,1.13)+vec3(.056,.070,.089);
           c=mix(c,vec3(.018,.029,.041),.88*dark);
           c+=vec3(.13)*(1.-smoothstep(.0,.005,abs(bar-.491)));
           c+=vec3(.043,.076,.082)*smoothstep(.12,.82,st.y*.66+st.x*.31);
           gl_FragColor=vec4(c,1.);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
        }`
   })
   m.userData.noShadow=true
   return {m,cars,colors,sizes,count}
 })()
 const screen=new T.Mesh(new T.CircleGeometry(radius,80),data.m)
 screen.matrixAutoUpdate=false
 screen.matrix.copy(k.frame()).multiply(new T.Matrix4().makeRotationX(-pi*.5).setPosition(0,.013,0))
 screen.name='One World · Sky Portal'
 const {cars,colors,sizes,count}=data,c=Math.cos(b.ry),s=Math.sin(b.ry)
 screen.onBeforeRender=()=>{
    let n=0
    const carsBelow=k.world?.motion?.v?.drivers
    if(carsBelow&&Math.abs(k.eye.y-screen.matrix.elements[13])<9)for(const q of carsBelow){
       const X=q.x-b.x,Z=q.z-b.z
       const x=c*X-s*Z+77.103,z=c*Z+s*X
       if(x*x+z*z>2916||!q.tint)continue
       const j=n*4
       cars[j]=x;cars[j+1]=z;cars[j+2]=q.dx*c-q.dz*s;cars[j+3]=q.dz*c+q.dx*s
       colors[j]=q.tint.r;colors[j+1]=q.tint.g;colors[j+2]=q.tint.b
       sizes[j]=q.width*.536;sizes[j+1]=q.len*.529;sizes[j+3]=(q.len*.697+1.18)**2
       if(++n===cap)break
    }
    count.value=n
    data.m.uniformsNeedUpdate=true
 }
 k.parent.add(screen)
}

// Recessed blue cove above the video floor. Cap and lining share one
// atlas lookup. The real cutout also shows at oblique angles on approach.
function blueCove(k,m){
 const T=k.T
 const glow=m.cove??=new T.ShaderMaterial({
   name:'One World · recessed Sky Portal lights',
   side:T.DoubleSide,uniforms:{signs:{value:m.signs.map}},
   vertexShader:`
     varying vec2 st;
     varying float cap;
     #include <common>
     #include <logdepthbuf_pars_vertex>
     void main(){
       st=uv;
       cap=abs(normal.y);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       #include <logdepthbuf_vertex>
     }`,
   fragmentShader:`
     uniform sampler2D signs;
     varying vec2 st;
     varying float cap;
     #include <logdepthbuf_pars_fragment>
     void main(){
       #include <logdepthbuf_fragment>
       vec3 light;
       if(cap>.71){
          float r=2.*length(st-.5);
          float beam=smoothstep(.46,1.,r);
          light=vec3(.063,.074,.102)+vec3(.018,.047,.192)*beam;
          light+=vec3(.042,.069,.312)*pow(max(0.,r),19.);
       }else{
          float bloom=exp(-st.y*4.78);
          light=vec3(.048,.061,.102)+vec3(.024,.127,1.672)*bloom;
          float u=(fract((1.-st.x)*4.+.5)-.5)*1.38+.5;
          float v=.5-(st.y-.614)*1.98;
          vec2 decal=vec2(.188+u*.624,1.-(7.*64.+4.+v*56.)/1024.);
          float lettering=smoothstep(.091,.58,texture2D(signs,decal).r);
          if(u>.0&&u<1.&&v>.0&&v<1.)light+=vec3(.601,.666,.753)*lettering;
       }
       gl_FragColor=vec4(light,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 glow.userData.noShadow=true
 k.add(new T.CylinderGeometry(2.694,2.723,.537,88,1,true),glow,new T.Matrix4().makeTranslation(0,ceiling+.248,0))
 k.add(new T.CircleGeometry(2.71,88).rotateX(pi*.5),glow,new T.Matrix4().makeTranslation(0,ceiling+.512,0))
 k.add(new T.RingGeometry(2.714,2.799,88).rotateX(pi*.5),rail,new T.Matrix4().makeTranslation(0,ceiling-.022,0))
 k.add(new T.TorusGeometry(2.711,.022,6,88).rotateX(pi*.5),m.blue,new T.Matrix4().makeTranslation(0,ceiling+.007,0))
}
function portal(k,b,m){
 const T=k.T
 const disk=new T.CircleGeometry(.558,56),uv=disk.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)*380+2)/1024,1-(894-380*uv.getY(j))/1024)
 k.add(disk,m.signs,new T.Matrix4().makeRotationY(29.2*pi/180).multiply(new T.Matrix4().makeRotationX(-pi*.5)).setPosition(0,.008,-24.449))
 k.group(-20.7,0,0,0,()=>{
    const radius=7*ft
    // Very shallow concentric stainless bands inlaid in the terrazzo.
    const ring=(a,b,y,mat)=>{
      k.add(new T.RingGeometry(a,b,80).rotateX(-.5*pi),mat,new T.Matrix4().makeTranslation(0,y,0))
    }
    ring(radius,2.214,.012,0x232d39)
    ring(2.214,2.396,.012,m.satin)
    ring(2.396,2.442,.012,0x292c39)
    ring(2.442,2.481,.012,nickel)
    for(let i=0;i<32;i++){
       const x=Math.sin(i*tau/32)*2.304,z=Math.cos(i*tau/32)*2.304
       k.rod(x,.012,z,x,.017,z,.013,dark,7)
    }
    // Walkable glass over a tiled display looking toward West Street.
    skyDisplay(k,b,radius)
    blueCove(k,m)
 })
}

function observatory(k,b){
 const phase=k.phases||(f=>f())
 const m=fittings(k)
 k.group(0,level100,0,0,()=>{
   phase(function floorPlates(){
     const polish=m.polish??=terrazzo(k,b)
     plate(k,0,polish)
     plate(k,ceiling,polish,-40,soffit,true)
     plate(k,vault,polish,soffit,40,true)
   })
   for(let j=0;j<8;j++)k.group(0,0,0,j*pi*.25,()=>phase(function windowBays(){windows(k,m,j)}))
   phase(function gallery(){exhibition(k,m)})
   phase(function presentation(){cityPulse(k,m)})
   phase(function videoFloor(){portal(k,b,m)})
   phase(function reflectedCrowd(){
      const floor=k.frame().elements[13]
      window.OculusHall?.visitorReflections?.(k,{x:b.x,z:b.z,aisle:'oneworld',floor})
   })
 })
}

// Analytical reflections keep the eight faces continuous as the eye moves.
// Project nearby NYC building envelopes onto the reflected rays in world space.
function skin(k,b,lobby=false){
 const T=k.T
 const material=new T.ShaderMaterial({
   transparent:lobby,depthWrite:!lobby,fog:true,side:lobby?T.DoubleSide:T.FrontSide,
   forceSinglePass:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),originXZ:{value:new T.Vector2(b.x,b.z)}},
   defines:lobby?{PORTAL:1}:{},
   vertexShader:`
    varying vec3 pos,norm;
    varying vec2 panel;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    #include <fog_pars_vertex>
    void main(){
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      pos=(modelMatrix*vec4(position,1.)).xyz;
      norm=mat3(modelMatrix)*normal;
      panel=uv;
      #include <fog_vertex>
    }`,
   fragmentShader:`
    varying vec3 pos,norm;
    varying vec2 panel;
    uniform vec2 originXZ;
    #include <logdepthbuf_pars_fragment>
    #include <fog_pars_fragment>
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise2(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    // Exact box integral of a repeated mullion, even when a pixel
    // straddles two successive floors. Each axis minifies separately.
    float seam(float p,float w,float dx){
      vec2 ends=p+vec2(-.5,.5)*dx+w*.5;
      vec2 area=floor(ends)*w+min(fract(ends),vec2(w));
      return clamp((area.y-area.x)/dx,0.,1.);
    }
    float zone(float y,float a,float b,float pixel){
      float w=max(.19,pixel*.6);
      return smoothstep(a-w,a+w,y)-smoothstep(b-w,b+w,y);
    }
    vec3 sky(vec3 r){
      vec3 sun=normalize(vec3(-.395,1.18,.84));
      float a=max(dot(r,sun),0.);
      vec2 p=r.xz*vec2(2.,5.)/max(.08,r.y);
      float haze=noise2(p)*.58+noise2(p*2.2)*.28+noise2(p*5.5)*.14;
      vec3 air=mix(vec3(1.22,1.42,1.56),vec3(.064,.27,.72),pow(smoothstep(-.04,.86,r.y),.34));
      air=mix(air,vec3(1.2,1.32,1.47),.46*smoothstep(.52,.85,haze)*smoothstep(.03,.34,r.y));
      #ifdef NY_SKY_AVAILABLE
        // Keep the solar flare from the original glass while bringing the
        // high triangular faces into the same cloud field as the skyline.
        air=mix(air,nySky(r,air,1.85),.795)*vec3(.948,.974,1.);
      #endif
      return air+vec3(1.,.89,.64)*(.57*pow(a,9.)+6.*pow(a,165.)+35.*pow(a,2200.));
    }
    void facade(vec4 block,vec3 p,vec3 r,inout vec3 hit){
      vec2 axis=normalize(block.xy);
      float ray=dot(r.xz,axis);
      float t=dot(block.xy-p.xz,axis)/max(.001,ray);
      vec3 q=p+t*r;
      float x=dot(q.xz,vec2(-axis.y,axis.x));
      if(ray>.0 && t<hit.x && t>0. && abs(x)<block.z && q.y<block.w && q.y>0.)
        hit=vec3(t,x,q.y);
    }
    void main(){
      #include <logdepthbuf_fragment>
      vec3 n=normalize(norm),eye=normalize(cameraPosition-pos);
      vec3 p=vec3(pos.x-originXZ.x,pos.y,pos.z-originXZ.y);
      vec2 cell=panel/vec2(1.524,4.064);
      #ifdef PORTAL
        cell=panel/vec2(1.524,2.02);
      #endif
      vec2 d=max(fwidth(cell),vec2(.0001)),f=fract(cell)-.5;
      float detail=1.-smoothstep(.25,1.8,max(d.x,d.y));
      float floors=1.-smoothstep(.51,1.18,d.y);
      float panes=1.-smoothstep(.48,1.53,d.x);
      float rand=hash(floor(cell)),row=hash(vec2(floor(cell.y),41.));
      vec3 r=reflect(-eye,n);
      // Slight bow and optical offset across individual insulating glass units.
      r.y+=floors*((row-.5)*.0051+.022*f.y*f.y*f.y)+detail*(rand-.5)*.0074;
      r.xz+=vec2(n.z,-n.x)*detail*(.002*(row-.5)+.035*f.x*f.x*f.x);
      #ifdef TRADE_SHAFT
      // The survey roof field keeps the full slab at all heights. Clear
      // the taper on the leaning faces so the ray cannot hit its own lot.
      float retreat=max(0.,n.y)*329.*clamp(panel.y/360.27,0.,1.);
      vec3 env=tradeVista(pos,n,r,sky(r),max(d.x*1.524,d.y*4.064),retreat);
      #else
      vec3 hit=vec3(2000.,0.,0.);
      facade(vec4(20.,-86.,42.,147.),p,r,hit);
      facade(vec4(93.,-45.,36.,227.),p,r,hit);
      facade(vec4(-109.,-189.,53.,226.),p,r,hit);
      facade(vec4(-145.,-63.,40.,225.),p,r,hit);
      facade(vec4(-171.,-9.,37.,197.),p,r,hit);
      facade(vec4(-188.,89.,60.,197.),p,r,hit);
      facade(vec4(-206.,263.,54.,175.),p,r,hit);
      facade(vec4(102.,300.,38.,298.),p,r,hit);
      facade(vec4(129.,225.,42.,324.),p,r,hit);
      facade(vec4(341.,20.,24.,280.),p,r,hit);
      vec3 env=sky(r);
      vec2 pane=hit.yz/vec2(1.68,3.95);
      vec2 grid=abs(fract(pane)-.5);
      vec2 bars=smoothstep(vec2(.41,.29),vec2(.49,.42),grid);
      float cityDetail=1.-smoothstep(.4,2.,length(fwidth(pane)));
      if(hit.x<1800.){
        float shade=hash(floor(pane));
        env=mix(vec3(.10,.165,.22),vec3(.38,.41,.43),.19+cityDetail*(.57*max(bars.x,bars.y)+.27*shade));
        env*=.74+.35*abs(r.x)+.39*smoothstep(0.,165.,hit.z);
      }
      env=mix(vec3(.18,.18,.16),env,smoothstep(-.36,-.035,r.y));
      #endif
      #ifdef CITY_LOCAL_GLASS
        if(dot(n,eye)<0.)n=-n;
        vec2 raySlope=vec2(dot(r.xz,vec2(n.z,-n.x)),r.y)/max(.083,dot(n,r));
        env=mirrorVista(pos,n,raySlope,env,sky(r),.712);
      #endif
      float glancing=pow(1.-clamp(dot(eye,n),0.,1.),3.);
      vec2 edge=.5-abs(f);
      vec2 bead=(1.-smoothstep(vec2(0.),d*.92+vec2(.021,.010),edge))*min(vec2(1.),vec2(.033,.015)/d);
      vec3 c;
      float alpha=1.;
      #ifdef PORTAL
        c=env*vec3(.57,.69,.78)*(.34+.66*smoothstep(2.6,5.6,p.y));
        #ifdef CITY_INTERIOR
          c=nxOutside(c);
        #endif
        alpha=.27+.46*glancing+.04*rand;
      #else
        // A vertical face looks across the Hudson or the street grid.
        // The four chamfers incline toward a higher, more polarized patch
        // of sky. West-facing rays pick up the brighter, warmer solar half.
        float slope=smoothstep(.014,.044,n.y);
        float west=clamp(.5-.52*r.x+.32*r.z,0.,1.);
        float strength=.229+.148*west+.051*(1.-slope)+.387*glancing;
        vec3 tint=mix(vec3(.716,.884,1.014),vec3(.902,.951,.954),west);
        float silver=.857+.261*(1.-slope)+.068*west;
        c=env*tint*strength*silver+vec3(.015,.026,.035);
        // Preserve grouped strips of light and dark offices after the
        // five-foot module is smaller than a pixel in the ferry view.
        float facade=panel.x/6.096;
        float macro=1.-smoothstep(.54,1.33,d.x*.25);
        float stack=noise2(vec2(facade,cell.y*.0994));
        float ribbon=noise2(vec2(facade*.62,cell.y*.64));
        float suite=hash(vec2(floor(cell.x/5.),floor(cell.y)));
        float shade=(.21*(row-.5)*floors+.24*(rand-.5)*panes+.247*(suite-.5)*macro*floors);
        float survey=1.-smoothstep(.29,1.24,max(d.x,d.y));
        c*=1.+(.62+.38*survey)*shade+.177*(stack-.5)*macro+.105*(ribbon-.5);
        c+=vec3(.072,.057,.041)*step(.921,rand)*detail*step(f.y,.13);
        float plate=smoothstep(.65,.927,suite);
        float blind=1.-smoothstep(-.039,.041+d.y,.117-f.y-.41*plate);
        c=mix(c,c*.683+vec3(.078,.086,.086),blind*plate*detail*(1.-glancing)*.726);
        float glassEdge=seam(cell.x,.047,d.x);
        float transom=seam(cell.y,.038,d.y);
        float spandrel=seam(cell.y+.165,.216,d.y);
        c*=1.-.237*spandrel-.413*max(glassEdge,transom);
        c+=vec3(.119,.137,.148)*seam(cell.y+.041,.021,d.y);
        // The plant floors either side of the observatory have narrower
        // lites, open vertical slots and recessed louvers 5 ft behind.
        float h=panel.y+56.6928,px=d.y*4.064;
        float lower=zone(h,345.62,377.19,px),upper=zone(h,395.26,414.13,px);
        float vents=max(lower,upper);
        float observation=zone(h,377.19,395.26,px);
        float grate=seam(cell.x,.249,d.x);
        float louvers=seam((h-1.524*eye.y/max(.16,dot(n,eye)))*5.,.435,px*5.);
        vec3 voids=vec3(.019,.035,.052)*(.716+.856*louvers);
        vec3 back=c*(.611+.139*upper)+vec3(.006,.014,.019);
        c=mix(c,mix(back,voids,grate*.91),vents);
        c*=1.-.208*observation;
        float flashing=max(zone(h,344.16,345.62,px),zone(h,377.19,378.65,px));
        flashing=max(flashing,max(zone(h,394.07,395.5,px),zone(h,414.38,417.01,px)));
        c=mix(c,vec3(.663,.702,.731)*(.42+.58*west),flashing*(.166+.225*survey));
        // Both triangles meet exactly on the chamfer. Integrate the
        // satin-metal fascia across either half of the shared edge rather
        // than projecting a subpixel cylinder over the blue glass.
        float halfWidth=mix(31.*(1.-panel.y/360.2736),22.86*(panel.y/360.2736),slope);
        float e=halfWidth-abs(panel.x);
        float span=max(fwidth(e),.004);
        float fascia=1.-smoothstep(.263,.457+.553*span,e);
        c=mix(c,vec3(.752,.797,.822)*(.44+.68*west),fascia*(.046+.794*min(1.,.413/span)));
        #ifdef CITY_INTERIOR
          c=nxOutside(c);
          if(nxCycle.x>.0){
            // The eight facets have distinct vertical neighbours. Keep
            // working suites behind the glass, out of the plant bands.
            float side=floor(n.x*4.+.5)*11.+floor(n.z*4.+.5);
            vec3 office=nxTenancy(cell+vec2(27.*side,0.),418.,1.,d);
            float work=1.-max(max(vents,flashing),observation);
            float cover=(1.-.92*max(glassEdge,transom))*(1.-.971*spandrel)*(1.-fascia);
            float line=seam(cell.y+.464+.149*eye.y,.055,d.y);
            float ceiling=(.483+line*.651+.121*ribbon)*(1.-blind*plate*detail*.467);
            c+=office*work*cover*ceiling*(1.-.546*glancing);
            vec3 deck=mix(vec3(.087,.152,.234),vec3(.444,.342,.226),row);
            c+=nxCycle.x*deck*observation*cover*(.46+.33*suite+.55*line);
            c+=nxCycle.x*vec3(.056,.112,.21)*flashing*(.43+.56*upper);
            c+=nxCycle.x*vec3(.074,.113,.165)*fascia*min(1.,.49/span);
          }
        #endif
      #endif
      gl_FragColor=vec4(c,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
 })
 if(lobby)window.CityLocalGlass?.(k,material,true)
 else {
   if(window.CityTradeGlass&&k.roofField?.tex&&!k.eco){
     material.uniforms.mirrorRoofs={value:k.roofField.tex}
     material.uniforms.mirrorGrid={value:k.roofField.grid}
     material.fragmentShader=`
       #define TRADE_SHAFT
       uniform sampler2D mirrorRoofs;
       uniform vec4 mirrorGrid;
       ${window.CityTradeGlass}
     `+material.fragmentShader
   }
   k.skyProbe?.(material)
 }
 k.night?.emission(material)
 return material
}

// Four upright and four inverted triangular faces share exact seam vertices.
function shell(k,b,lod){
 const T=k.T, glass=skin(k,b),phase=lod===0&&k.phases||(f=>f())
 function triangle(points,uv){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   k.add(g,glass)
 }
 const rise=deck-base,a=150*ft/2
 // Each collar joint spans 32 mm along a 4 m module. An axial strip
 // filters that subpixel bevel when the whole shaft fits on screen.
 const length=Math.hypot(R,peak-R,rise)
 const edge=!lod&&new T.CylinderGeometry(.326,.326,length,14,1,true).translate(0,length*.5,0)
 const collars=!lod&&(k.shared.oneCollars??=(()=>{
   const map=k.tex(4,512,(ctx,w,h)=>{
      ctx.fillStyle='#d2d4d1';ctx.fillRect(0,0,w,h)
      for(const [y,col] of [[0,'#68777d'],[1,'#89969c'],[2,'#ebf3ef'],[509,'#b2bcbf'],[510,'#f7f7ea'],[511,'#68777d']]){
         ctx.fillStyle=col;ctx.fillRect(0,y,w,1)
      }
   },true)
   map.wrapT=T.RepeatWrapping;map.repeat.y=89
   return new T.MeshStandardMaterial({map,roughness:.32,metalness:.31})
 })())
 for(let i=0;i<4;i++)k.group(0,0,0,i*pi/2,()=>phase(function chamfer(){
    const L=[-R,base,R],A=[R,base,R],B=[peak,deck,0],C=[0,deck,peak]
    triangle([L,A,C],[-R,0,R,0,0,rise])
    triangle([A,B,C],[0,0,a,rise,-a,rise])
    for(let e of [B,C]){
      if(lod===1)k.rod(...A,...e,.326,nickel,5)
      if(!lod){
        const axis=new T.Vector3(...e).sub(new T.Vector3(...A))
        const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
        k.add(edge,collars,m.setPosition(...A))
      }
    }
 }))
 phase(function cap(){
   k.box(0,deck-.20,0,150*ft,.42,150*ft,nickel,pi/4)
   k.box(0,deck+.025,0,150*ft-.72,.05,150*ft-.72,0x47484b,pi/4)
 })
}

// Each podium panel has a ribbed steel backing and a separate inclined blade.
// The minified texture carries the same vertical rhythm at skyline LOD.
function fluting(k,lod){
 const key=lod?'wtcFins':'wtcSlats'
 if(k.shared[key])return k.shared[key]
 const T=k.T,map=k.tex(128,512,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h/32)
    for(const [s,c] of [[0,'#576067'],[.08,'#e1e7e8'],[.48,'#babfc5'],[.62,'#70767a'],[.68,'#3d4b52'],[.94,'#303436'],[1,'#1d2226']])g.addColorStop(s,c)
    for(let i=0;i<32;i++){
      ctx.save();ctx.translate(0,i*h/32);ctx.fillStyle=g;ctx.fillRect(0,0,w,h/32);ctx.restore()
    }
    const l=ctx.createLinearGradient(0,0,w,0)
    l.addColorStop(0,'#35434cb8');l.addColorStop(.18,'#56697537');l.addColorStop(.86,'#edf4f888');l.addColorStop(1,'#212f38bc')
    ctx.fillStyle=l;ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#31383a';ctx.fillRect(0,0,3,h);ctx.fillRect(0,0,w,8)
    if(lod){
      ctx.fillStyle='#c5d7e996';ctx.fillRect(16,0,79,h)
      ctx.fillStyle='#f7ffffa8';ctx.fillRect(90,0,5,h)
    }
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(80/(2*R),14/(base-.7))
 const panel=new T.MeshStandardMaterial({map,color:lod?0xdbedff:0xb6c6d5,metalness:.22,roughness:.44})
 k.night?.wash(panel,'WTC fins',`
   float panel=floor(vMapUv.x);
   float rib=.53+.37*cos(panel*.659)+.115*cos(panel*.189);
   // A slow sweep of neighbouring LEDs through the glass fins.
   float phase=.064*nxStone.y-.074*panel;
   float band=.676+.235*sin(phase)+.11*cos(phase*.81-wtcClock*.188);
   vec3 wtcTint=mix(vec3(.128,.328,.695),vec3(.179,.451,.662),.5+.5*sin(phase+wtcClock*.213));
   nxLamp=diffuseColor.rgb*wtcTint*(.27+.61*rib)*band;
 `,s=>{
   s.uniforms.wtcClock=k.time||{value:0}
   s.fragmentShader='uniform float wtcClock;\n'+s.fragmentShader
 })
 return k.shared[key]=panel
}
function dichroic(k){
 const m=new k.T.MeshBasicMaterial({color:0xffffff})
 m.customProgramCacheKey=()=> '1 WTC • lobby interlayer'
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 wtcRay;varying float wtcHeight;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n wtcRay=position-cameraPosition;wtcHeight=position.y;')
   s.fragmentShader='varying vec3 wtcRay;varying float wtcHeight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 direction=normalize(wtcRay);
     float shift=direction.x*.41-direction.z*.56;
     float cyan=.5+.5*sin(wtcHeight*.377+5.4*shift);
     vec3 upper=mix(vec3(.627,.365,.751),vec3(.541,.836,.929),cyan);
     vec3 lower=mix(vec3(.426,.606,.627),vec3(.676,.808,.721),cyan);
     outgoingLight=mix(lower,upper,smoothstep(6.7,10.4,wtcHeight))*(.91+.27*shift);
     #include <opaque_fragment>
   `)
 }
 return m
}
function podium(k,b,lod){
 const T=k.T, backing=fluting(k,lod),pitch=R/40,phase=lod===0&&k.phases||(f=>f())
 const finishes=lod===2?{}:{
   metal:k.mat(0xc6c7c5,.31,.31),interior:k.mat(0x314451,.5,.15),
   glass:skin(k,b,true),interlayer:k.shared.wtcInterlayer??=dichroic(k),
   lamps:new T.MeshBasicMaterial({color:0xffebc9}),
   canopy:new T.MeshStandardMaterial({color:0xc0c8c7,roughness:.21,emissive:0x737e80,metalness:.18}),
   threshold:k.shared.wtcThreshold??=threshold(k),
   office:k.shared.wtcSign??=nameplate(k,'ONE WORLD TRADE CENTER'),
   view:k.shared.wtcDeck??=nameplate(k,'ONE WORLD OBSERVATORY')
 }
 const front=!lod&&new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.24,side:T.DoubleSide,
   transparent:true,opacity:.61,depthWrite:false,forceSinglePass:true})
 const sides=!lod&&new T.MeshStandardMaterial({color:0x709093,roughness:.25,metalness:.20,side:T.DoubleSide})
 k.box(0,base*.5,0,2*R-15,base,2*R-15,dark)
 k.box(0,base-.11,0,2*R,.22,2*R,steel)
 for(let face=0;face<4;face++)k.group(0,0,0,pi/2*face,()=>phase(function wallBase(){
   const bays=[14,6,10,6][face],H=(face===2?68:63)*ft,W=(bays*5-1)*ft
   const D=R-(lod?.04:.40),edge=(R-W/2)
   for(let s of [-1,1]){
      k.box(s*(R-edge/2),H/2,D-.40,edge,H,.8,backing)
      k.box(s*(R-edge/2),.38,D+.08,edge,.76,.23,nickel)
   }
   k.box(0,(base+H)/2,D-.40,2*D+.10,base-H,.8,backing)
   k.box(R-.24,(base-.25)/2,R-.24,.49,base-.25,.49,steel)
   if(!lod)for(let start=0;start<80;start+=20)phase(function fins(){
     // Reuse the tangent on a complete blade. Each face has four vertices
     // and an analytic normal, including the right return and underside.
     const make=(capacity,tinted=false)=>({
        p:new Float32Array(capacity*12),n:new Float32Array(capacity*12),
        c:tinted?new Float32Array(capacity*12):null,
        idx:new Uint16Array(capacity*6),count:0
     })
     const panels=make(280,true),edges=make(560)
     function quad(group,x,y,z,X,Y,Z,A,B,C,U,V,W,nx,ny,nz,light=1){
       const {p,n,c,idx}=group,q=group.count++,v=q*4,h=v*3,j=q*6
       p[h]=x;p[h+1]=y;p[h+2]=z
       p[h+3]=X;p[h+4]=Y;p[h+5]=Z
       p[h+6]=A;p[h+7]=B;p[h+8]=C
       p[h+9]=U;p[h+10]=V;p[h+11]=W
       idx[j]=v;idx[j+1]=v+1;idx[j+2]=v+2
       idx[j+3]=v;idx[j+4]=v+2;idx[j+5]=v+3
       for(let i=0;i<4;i++){
         const a=h+i*3
         n[a]=nx;n[a+1]=ny;n[a+2]=nz
         if(c){
           const tint=light*(i===0||i===3?.80:1.08)
           c[a]=.71*tint;c[a+1]=.83*tint;c[a+2]=.91*tint
         }
       }
     }
     for(let i=start;i<start+20;i++)for(let j=0;j<14;j++){
       const cx=(i-39.5)*pitch
       let y0=.76+j*(base-.97)/14+.016,y1=.76+(j+1)*(base-.97)/14-.016
       if(Math.abs(cx)<W/2+.2)y0=Math.max(y0,H+.11)
       if(y1<=y0)continue
       const tilt=Math.sin((j+.7)*1.08)*.41+.069*Math.sin(i*.15+j*.5)
       const c=Math.cos(tilt),s=Math.sin(tilt),span=ft*c,dz=ft*s
       const l=cx-span,r=cx+span,a=D+.212+dz,b=D+.212-dz
       quad(panels,l,y0,a,r,y0,b,r,y1,b,l,y1,a,s,0,c,.59+tilt*.24+.055*Math.sin(i*12.51))
       quad(edges,r,y0,b,r,y0,b-.032,r,y1,b-.032,r,y1,b,1,0,0)
       quad(edges,l,y0,a,r,y0,b,r,y0,D-.01,l,y0,D-.01,0,1,0)
     }
     for(const [buff,mat] of [[panels,front],[edges,sides]]){
       const g=new T.BufferGeometry(),len=buff.count*12
       g.setAttribute('position',new T.BufferAttribute(buff.p.subarray(0,len),3))
       g.setAttribute('normal',new T.BufferAttribute(buff.n.subarray(0,len),3))
       if(buff.c)g.setAttribute('color',new T.BufferAttribute(buff.c.subarray(0,len),3))
       g.setIndex(new T.BufferAttribute(buff.idx.subarray(0,buff.count*6),1))
       k.add(g,mat)
     }
   })
   if(lod===2)k.box(0,H/2,D-.1,W,H,.18,0x667c87)
   else k.group(0,0,R,0,()=>phase(function doors(){entry(k,face,W,H,bays,finishes,lod)}))
 }))
}
function threshold(k){
 const T=k.T
 const map=k.tex(256,256,(ctx,w,h)=>{
   const rng=k.rng(5345)
   const pixels=ctx.createImageData(w,h),d=pixels.data
   for(let i=0;i<d.length;i+=4){
     const grit=(rng()-.5)*28
     d[i]=171+grit;d[i+1]=167+grit;d[i+2]=159+grit;d[i+3]=255
   }
   ctx.putImageData(pixels,0,0)
   ctx.fillStyle='#787674';ctx.fillRect(0,0,2,h);ctx.fillRect(0,0,w,2)
   ctx.fillStyle='#d6d6d6';ctx.fillRect(2,2,w-2,1);ctx.fillRect(2,2,1,h-2)
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(.84,1.6)
 return new T.MeshStandardMaterial({map,roughness:.68})
}
// Plot the brushed aluminum capitals as paths. No font discovery or
// per-letter strokeText rasterization on a cold jump to the tower.
function nameplate(k,text){
 const T=k.T,map=k.tex(1536,80,(g,w,h)=>{
    const glyph=characters()
    const letters=new Path2D(),M=new DOMMatrix()
    for(let i=0;i<text.length;i++){
       const outline=glyph[text[i]]
       if(!outline)continue
       M.e=(i+.5)*w/text.length-17;M.f=(h-46)*.5
       letters.addPath(outline,M)
    }
    const grad=g.createLinearGradient(0,12,0,68)
    grad.addColorStop(0,'#ffffff');grad.addColorStop(.47,'#f1f3ea');grad.addColorStop(.5,'#aeb7c2');grad.addColorStop(1,'#dde3ea')
    g.lineJoin='round';g.lineCap='square'
    g.strokeStyle='#35383a';g.lineWidth=8.9;g.stroke(letters)
    g.strokeStyle=grad;g.lineWidth=5.59;g.stroke(letters)
 },true)
 return new T.MeshBasicMaterial({map,alphaTest:.36,side:T.DoubleSide})
}
// The Observatory queue runs on the West Street side. All setouts
// are in the tower's frame. The public route stays open through x=-26.86.
const apronTrees=[
  [-41.515,-23.31],[-41.515,-16.015],[-41.515,-8.72],[-41.515,8.72],
  [-41.515,16.015],[-41.515,23.31],[-41.515,30.605],[-48.81,-23.31],
  [-48.81,-16.015],[-48.81,-8.72],[-48.81,8.72],[-48.81,16.015],
  [-48.81,23.31],[-29.24,40.824],[-22.36,40.824],[-14.68,40.824],
  [14.68,40.824],[22.36,40.824],[29.24,40.824],[42.22,32.98],
  [42.22,25.685],[42.22,18.39],[42.22,11.095],[42.22,-11.095],
  [42.22,-18.39],[42.22,-25.685],[-38.715,-7.201],[-38.715,7.201]
]
const apronBenches=[
  [-41.515,-19.66,1],[-41.515,-12.367,1],[-41.515,12.367,1],[-41.515,26.958,1],
  [-48.81,-12.367,1],[-48.81,19.665,1],[-25.8,40.824,0],[25.8,40.824,0],
  [42.22,29.33,1],[42.22,14.745,1],[42.22,-14.745,1]
]
const apronDecks=[
  [-36.83,4.768,3,0],[-36.83,-4.768,3,0],[-43.12,6.04,3,1],[-43.12,-6.04,3,0],
  [-8.533,33.91,0,2],[8.533,33.91,0,2],[34.822,3.758,1,2],[-33.77,36.55,0,3],
  [37.124,38.78,0,3],[-49.431,-25.599,3,3]
]
const apronLights=[
  [-44.974,-19.638],[-44.974,19.638],[-44.974,30.511],[-18.884,40.824],
  [18.884,40.824],[42.22,22.051],[42.22,-22.051],[42.22,7.185],
  [-52.743,-6.817]
]
function forecourtBlock(x,z){
  if(x< -54||x>43||z< -26.3||z>41.5)return false
  const u=Math.abs(z)
  if(x< -32.78&&x> -40.82&&Math.abs(u-1.477)<.091)return true
  if(x< -34.61&&x> -40.82&&Math.abs(u-3.45)<.091)return true
  for(const [a,b] of apronTrees)if((x-a)**2+(z-b)**2<.064)return true
  for(const [a,b] of apronLights)if((x-a)**2+(z-b)**2<.039)return true
  for(const [a,b,i] of apronBenches)if(Math.abs(x-a)<(i?.363:1.416)&&Math.abs(z-b)<(i?1.416:.363))return true
  for(const [a,b,i] of apronDecks)if(Math.abs(x-a)<(i?.29:.424)&&Math.abs(z-b)<(i?.424:.29))return true
  return false
}
const apronPoly=[
  [-61.42,-26.95],[-61.32,-11.87],[-46.49,39.03],[-45.72,41.72],
  [-41.29,42.6],[47.41,48],[47.51,30.4],[49.16,26.77],
  [50.49,-26.95],[30.1,-26.95],[30.1,30.25],[-30.1,30.25],
  [-30.1,-26.95]
]

function apronFinish(k){
  const T=k.T,slab=k.shared.citySlabMap
  if(!slab)return k.shared.wtcThreshold
  const material=new T.MeshStandardMaterial({roughness:.67})
  material.name='1 WTC · flamed granite'
  material.customProgramCacheKey=()=> '1 WTC courtyard, joints and grilles'
  material.onBeforeCompile=s=>{
    s.uniforms.wtcStone={value:slab}
    s.vertexShader='varying vec2 wtcSite;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wtcSite=vec2(uv.x,-uv.y);
    `)
    s.fragmentShader=`
      uniform sampler2D wtcStone;
      varying vec2 wtcSite;
      float wtcJoint(float line,float h,float aa){
         return clamp((h+.5*aa-abs(line))/aa,0.,min(1.,2.*h/aa));
      }
      float wtcSeed(vec2 s){
         vec3 t=fract(s.xxy*vec3(.1717,.1635,.2437));
         t+=dot(t,t.yzx+37.34);
         return fract((t.x+t.y)*t.z);
      }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 wtP=wtcSite;
      vec2 wtQ=abs(wtP.x)>wtP.y?vec2(wtP.y,abs(wtP.x)):wtP;
      vec2 wtPx=max(vec2(.0005),fwidth(wtQ));
      vec2 wtDim=vec2(1.2192,.6096);
      vec2 wtCell=(wtQ+vec2(.6096,-31.316))/wtDim;
      wtCell.x+=.5*mod(floor(wtCell.y),2.);
      float wtTone=wtcSeed(floor(wtCell));
      vec2 wtBody=texture2D(wtcStone,wtP*.159).rg;
      vec2 wtHone=texture2D(wtcStone,wtP*.624+wtBody*.011).rg;
      vec2 wtEdge=(.5-abs(fract(wtCell)-.5))*wtDim+.0076*(wtHone-.22);
      float wtBed=max(wtcJoint(wtEdge.x,.0048,wtPx.x),wtcJoint(wtEdge.y,.0048,wtPx.y));
      float wtWear=max(wtcJoint(wtEdge.x,.017,wtPx.x),wtcJoint(wtEdge.y,.017,wtPx.y));
      float wtFoot=1.-smoothstep(.12,.982,wtQ.y-30.86);
      float wtDrain=abs(wtQ.y-36.1928);
      float wtDust=1.-smoothstep(.09,.565,wtDrain);
      vec3 wtRock=mix(vec3(.336,.326,.299),vec3(.215,.228,.241),wtTone);
      wtRock*=clamp(.981+.43*(wtBody.x-.22)+.778*(wtHone.y-.213),.764,1.36);
      wtRock*=max(.146,.997-.622*wtBed-.166*wtWear-.428*wtFoot-.182*wtDust);
      float wtBand=wtcJoint(wtQ.y-40.46,.268,wtPx.y)+wtcJoint(wtQ.y-40.995,.069,wtPx.y);
      wtRock*=1.-wtBand*.371;
      float wtCheek=wtcJoint(wtDrain,.071,wtPx.y);
      float wtInlet=wtcJoint(wtDrain,.043,wtPx.y);
      float wtBar=wtcJoint((fract(wtQ.x/.079)-.5)*.079,.013,wtPx.x);
      vec3 wtHardware=vec3(.172,.184,.19)*(.831+.754*wtHone.r);
      diffuseColor.rgb=mix(wtRock,wtHardware,wtCheek)*(1.-.864*wtInlet*(1.-wtBar));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.587+.162*wtTone+.24*wtHone.y+.174*wtWear-.217*wtCheek,.351,.95);
    `)
    k.weather?.bind(s,'stone')
    k.night?.ground(s)
  }
  return material
}
function forecourtStone(k){
  const T=k.T,shape=new T.Shape(apronPoly.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ShapeGeometry(shape)
  geo.rotateX(-pi*.5).translate(0,.023,0)
  k.add(geo,k.shared.wtcPaving??=apronFinish(k))
}

// A single atlas for the street-level graphics. The painted band is
// an original study in cold blue, ochre and vermilion for the long
// wall behind the reception desk, without reproducing the real artwork.
function southWall(k){
 const T=k.T,rng=k.rng(285)
 const map=k.tex(1024,1024,c=>{
    function panel(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
    function word(s,x,y,h,w,col='#f6f6f2',bold=0){
       c.fillStyle=col;c.font=(bold?'bold ':'')+h+'px Arial'
       c.fillText(s,x,y,w)
    }
    function gradient(x,y,w,h,A,B){
       const g=c.createLinearGradient(x,y,x,y+h)
       g.addColorStop(0,A);g.addColorStop(1,B)
       panel(x,y,w,h,g)
    }
    panel(0,0,1024,1024,'#171d24')
    c.save();c.beginPath();c.rect(0,0,1024,205);c.clip()
    gradient(0,0,1024,205,'#23517c','#728988')
    const paint=['#283d5f','#212938','#b54b38','#875437','#f1b554','#eedabc','#ead482','#368499','#8cabbe','#9b372a','#aa6c2f','#b58d82']
    for(let i=0;i<511;i++){
       const x=rng()*1051-22,y=rng()*224-11
       c.lineWidth=i<181?4+30*rng():.571+6*rng()
       c.globalAlpha=i<181?.34:.73;c.strokeStyle=paint[Math.floor(rng()*paint.length)]
       c.beginPath();c.moveTo(x,y)
       c.bezierCurveTo(x-59+139*rng(),y-149+291*rng(),x+5+137*rng(),y-108+180*rng(),x+53*rng(),y-91+153*rng())
       c.stroke()
    }
    c.restore()
    for(let i=0;i<2;i++){
       const x=7+252*i
       gradient(x,215,242,716,'#121f34','#135598')
       word('ONE WORLD',x+19,265,33,207,'#fffdf8',1)
       word('O B S E R V A T O R Y',x+21,293,19,205)
       gradient(x+4,323,234,271,'#205681','#c88a68')
       for(let d=0;d<3;d++){
          const tint=['#747688','#3d536c','#233b57'][d]
          for(let j=0;j<24;j++){
             const q=x+6+j*9.32,h=9+(4-d)*rng()*15
             panel(q,594-h,9.84,h,tint)
             if(rng()<.416)panel(q+3,587-h,3,7,tint)
          }
       }
       panel(x+115,327,2,103,'#4e6271')
       panel(x+108,380,17,147,'#32455a')
       c.fillStyle='#294b66';c.beginPath()
       c.moveTo(x+84,594);c.lineTo(x+102,403);c.lineTo(x+135,403);c.lineTo(x+149,594);c.fill()
       c.fillStyle='#a5d7e7';c.beginPath()
       c.moveTo(x+84,594);c.lineTo(x+102,403);c.lineTo(x+121,594);c.fill()
       panel(x+4,594,234,3,'#eed5a2')
       word(i?'Tickets':'Entrance',x+18,664,49,206,'#fff',1)
       word(i?'Visitor information':'Ticket holders',x+19,705,24,206)
       panel(x+18,744,206,2,'#9eb3c8')
       c.lineWidth=6;c.strokeStyle='#fff';c.beginPath()
       c.moveTo(x+82,825);c.lineTo(x+119,788);c.lineTo(x+156,825);c.stroke()
       panel(x+116,789,6,82,'#fff')
    }
    gradient(511,214,238,716,'#1a2332','#344256')
    word('1',572,457,253,144,'#e3e6e0')
    panel(536,493,189,2,'#879597')
    word('ONE WORLD',533,549,36,194,'#fff',1)
    word('TRADE CENTER',534,583,29,194)
    word('285 Fulton Street',533,647,23,198)
    panel(536,695,189,2,'#879597')
    word('Visitor',536,781,35,193)
    word('check-in',536,827,35,193)
    gradient(760,214,257,716,'#11283c','#213848')
    word('WORLD',779,281,39,218,'#fff',1)
    word('TRADE',779,327,39,218,'#fff',1)
    word('CENTER',779,373,39,218,'#fff',1)
    panel(780,403,215,2,'#aec1c6')
    word('One World',780,459,34,214)
    word('Observatory',780,494,29,214)
    word('9/11 Memorial',780,567,30,212)
    word('Museum',780,600,28,212)
    word('Oculus',780,679,34,214)
    word('Shops · Dining',780,711,22,210)
    word('Transit',780,793,31,211)
    word('RAIL · Subway',780,826,23,209)
    panel(780,859,215,2,'#65b5d9')
    word('LOWER MANHATTAN',784,889,16,210)
    panel(0,945,1024,79,'#162944')
    word('O N E    W O R L D    O B S E R V A T O R Y',22,1004,51,971)
 },true)
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.47,emissiveMap:map,emissive:0xb7cbde,emissiveIntensity:.271})
}
function entrancePrint(k){
 const T=k.T,ink=k.shared.wtcSouthArt??=southWall(k)
 const g=new T.PlaneGeometry(),A=new T.Matrix4(),scale=new T.Matrix4()
 const rects=[[8,215,247,930],[261,215,499,930],[512,215,747,930],[762,215,1014,930],[2,2,1022,203],[3,947,1021,1021]]
 return (x,y,z,w,h,index,a=0,r=0)=>{
    const [x0,y0,x1,y1]=rects[index]
    g.attributes.uv.array.set([x0/1024,1-y0/1024,x1/1024,1-y0/1024,x0/1024,1-y1/1024,x1/1024,1-y1/1024])
    A.makeRotationY(a).multiply(scale.makeRotationX(r)).multiply(scale.makeScale(w,h,1)).setPosition(x,y,z)
    k.add(g,ink,A)
 }
}

function groundGuest(k,x,z,a,y=.023,h=0,role='view'){
  const list=k.parent?.userData
  if(!list)return
  const f=k.frame().elements
  ;(list.bistro??=[]).push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],
     a+Math.atan2(f[8],f[10]),f[13]+y,h,false,.051,false,role])
}
function apronShadow(k){
 return k.shared.wtcSoftEdge??=new k.T.MeshBasicMaterial({map:k.tex(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#0c0c10cb');g.addColorStop(.43,'#11111578');g.addColorStop(1,'#12121a00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
 },true),transparent:true,depthWrite:false,opacity:.633})
}
function courtyardTrees(k,lod){
 const planted=k.world?.motion?.t?.planted
 const rows=apronTrees.map(([x,z],i)=>[x,.033,z,8.42+.85*Math.cos(i*5.793),
    2.992+.195*Math.sin(7.323*i),.271+.045*Math.cos(i*5.31),16,1.177*i])
 if(planted)planted(rows,{name:'One World',far:!!lod})
 if(lod)return
 const B=k.box,P=k.plane,rng=k.rng(72),ao=apronShadow(k)
 const mat=k.shared.wtcIron??=new k.T.MeshStandardMaterial({
   map:k.tex(256,256,c=>{
      c.fillStyle='#393735';c.fillRect(0,0,256,256)
      for(let i=0;i<8300;i++){
         c.fillStyle=i%3?'#17190d2a':'#c7c0a530';c.fillRect(rng()*256,rng()*256,2.6,3.7)
      }
      for(let i=0;i<8;i++){
         c.save();c.translate(128,128);c.rotate(i*pi*.25)
         for(let j=0;j<13;j++){
            c.strokeStyle=j%2?'#6c6b64':'#53534b';c.lineWidth=4
            c.beginPath();c.arc(0,0,32+j*8,i*.021,i*.021+pi*.25-.017);c.stroke()
         }
         c.fillStyle='#575a58';c.fillRect(-2.4,28,4.8,104)
         c.fillStyle='#272b28';c.fillRect(-1.8,28,1.3,99)
         c.restore()
      }
      c.strokeStyle='#353636';c.lineWidth=14;c.strokeRect(0,0,256,256)
      c.strokeStyle='#8b8a80';c.lineWidth=2;c.strokeRect(5,5,246,246)
   },true),roughness:.82
 })
 for(const [x,,z] of rows){
    P(x,.038,z,1.94,1.94,mat,0,-pi*.5)
    P(x,.068,z,5.91,5.01,ao,0,-pi*.5)
    for(const s of [-1,1]){
       B(x+s*.967,.034,z,.032,.029,1.958,0x4b5050)
       B(x,.034,z+s*.965,1.896,.029,.029,0x5c605e)
    }
 }
}
function plazaFurniture(k){
 const B=k.box,P=k.plane,R=k.rod,G=k.group,ao=apronShadow(k)
 const stone=0x878782,shadow=0x313737,lit=0xe5e5d9
 const print=entrancePrint(k)
 for(const [j,[x,z,side]] of apronBenches.entries())G(x,0,z,side*pi*.5,()=>{
    P(0,.047,0,4.91,1.792,ao,0,-pi*.5)
    B(0,.135,0,2.43,.219,.514,0x3a4142)
    B(0,.32,0,2.807,.269,.717,stone)
    B(0,.456,0,2.786,.029,.702,0x979891)
    B(0,.205,0,2.815,.021,.721,0x696e6d)
    for(let s of [-1,1]){
       B(s*.71,.468,0,.019,.014,.703,0x505154)
       B(s*.71,.43,.356,.018,.076,.014,0x505154)
       B(s*.71,.43,-.356,.018,.076,.014,0x505154)
    }
    const occupied=j!==3&&j!==7
    if(occupied)groundGuest(k,j%2?.572:-.371,.142,.115,.023,.445,null)
    if(j%4===2)groundGuest(k,.79,.143,-.144,.023,.445,null)
 })
 for(const [x,z,side,page] of apronDecks)G(x,0,z,side*pi*.5,()=>{
    const foot=side===0&&Math.abs(x)<10||side===1?.058:.023
    P(0,foot+.028,0,1.705,.93,ao,0,-pi*.5)
    B(0,foot+.042,0,.831,.079,.564,shadow)
    B(0,foot+.098,0,.781,.036,.478,0x616765)
    B(0,foot+1.192,0,.761,2.163,.136,0x29353f)
    for(const d of [-1,1])G(0,foot,0,d>0?0:pi,()=>{
       B(.374,1.192,0,.023,2.163,.151,0x74828a)
       B(0,2.246,.074,.731,.031,.024,0x57676c)
       B(0,1.16,.062,.727,2.042,.031,0x1f2d3e)
       print(0,1.182,.081,.692,2.013,page)
       B(0,2.192,.089,.707,.016,.019,lit)
       B(0,2.243,.092,.698,.026,.052,0x435462)
    })
 })
 for(const [x,z] of apronLights){
    P(x,.046,z,1.481,1.197,ao,0,-pi*.5)
    R(x,.019,z,x,.46,z,.136,shadow,8)
    R(x,.38,z,x,6.711,z,.081,rail,8)
    R(x,6.325,z,x,6.812,z,.103,shadow,7)
    for(const s of [-1,1]){
       B(x+s*.27,6.595,z,.375,.126,.338,shadow,0,0,-s*.13)
       B(x+s*.285,6.53,z,.307,.032,.288,lit,0,0,-s*.13)
    }
    k.night?.light(x,6.4,z,0xffeacc,.817,'lamp')
 }
 for(const [x,z,a] of [
   [-43.033,7.431,-2.932],[-42.48,7.748,-2.947],[-44.533,-6.821,1.113],
   [-44.168,-1.87,1.667],[-45.123,-1.992,1.595],[-46.231,-8.427,2.07],
   [-40.309,7.38,2.394],[-40.27,-5.902,.866],[-52.78,-1.028,1.654],
   [-52.036,-1.297,1.417],[-51.68,9.487,1.8],[-30.88,38.278,2.073],
   [-33.769,37.889,3.193],[32.666,34.226,-.986],[37.189,40.195,3.126],
   [40.492,6.8,-1.911],[39.51,6.247,-2.099],[40.438,-4.25,-1.012]
 ])groundGuest(k,x,z,a)
}

function drums(k,x,f,r,m){
 // Curved fixed side lights wrap each rotor. Leave the front and rear
 // portals open. The fixed frame and the reflected glass have depth.
 const h=2.533,q=pi/20,R=r-.022
 for(const sign of [-1,1]){
    const centre=sign*pi*.5
    for(let i=-4;i<4;i++){
       const a=centre+q*(i+.5),u=x+Math.sin(a)*R,z=f+Math.cos(a)*R
       const w=2*R*Math.tan(q*.5)
       k.plane(u,1.478,z,w,h,m.glass,a)
       k.box(u,1.142,z,w+.005,.034,.026,nickel,a)
    }
    for(let j of [-4,4]){
       const a=centre+q*j,u=x+Math.sin(a)*R,z=f+Math.cos(a)*R
       k.box(u,1.457,z,.032,2.578,.034,rail,a)
       k.box(u,1.58,z,.053,.117,.054,0x83989c,a)
    }
 }
}
function visitorsEntrance(k,f,m){
 const B=k.box,R=k.rod,print=entrancePrint(k),ao=apronShadow(k)
 const belt=0x234982,ring=0x79868c
 // The ticket queue flanks the accessible doorway. The grilles run
 // across the walk-off mat. Keep a generous clear approach to the lift.
 B(0,.069,2.589,5.546,.019,1.047,0x192d49)
 print(0,.082,2.545,4.166,.411,5,0,-pi*.5)
 B(0,.081,3.077,5.548,.015,.027,m.metal)
 for(let sign of [-1,1]){
    print(sign*3.718,1.576,f+.13,.681,1.957,sign>0?0:1)
    B(sign*3.716,2.597,f+.109,.704,.028,.087,m.lamps)
    B(sign*3.714,.578,f+.115,.705,.037,.079,ring)
    B(sign*3.45,.919,2.19,.023,.093,3.103,belt)
    for(const line of [1.477,3.45]){
       const x=line*sign,start=line<2?1.79:3.74
       const n=line<2?5:4,end=9.78,step=(end-start)/n
       for(let j=line<2?0:1;j<=n;j++){
          const z=start+step*j,Y=z<4?.059:.023
          k.plane(x,Y+.032,z,.88,.73,ao,0,-pi*.5)
          R(x,Y-.008,z,x,Y+.046,z,.191,dark,10)
          R(x,Y+.033,z,x,Y+.101,z,.097,ring,7)
          R(x,Y+.082,z,x,.979,z,.036,dark,6)
          R(x,.901,z,x,1.033,z,.059,ring,7)
          R(x,1.026,z,x,1.052,z,.061,belt,8)
          if(j>0)B(x,.923,z-step*.5,.018,.093,step-.044,belt)
          if(j===n){
             B(x,1.287,z,.287,.476,.037,dark)
             print(x,1.282,z+.024,.257,.437,line<2?0:1)
          }
       }
    }
 }
 for(const [x,z,a] of [
   [-2.17,1.329,3.28],[-2.811,2.47,3.01],[-2.012,2.814,3.443],
   [-2.45,4.716,3.192],[-2.811,5.929,3.17],
   [2.561,.811,3.082],[2.104,1.932,3.58],[2.821,2.018,2.775],
   [2.63,4.369,3.423],[2.278,5.411,3.015],[2.817,6.211,3.164],
   [1.931,7.515,2.9],[2.585,7.728,3.167]
 ])groundGuest(k,x,z,a,z<3.18?.076:z<4?.057:.023)
 groundGuest(k,3.991,.047,.186,.055,0,'desk')
 groundGuest(k,-3.421,-4.231,-.38,.077,0,'desk')
 for(let s of [-1,1])drums(k,2.245*s,f,.937,m)
}
function officeLobby(k,face,w,bays,m,span){
 const B=k.box,print=entrancePrint(k)
 const broad=face===0,wi=w*.899
 B(0,3.256,-5.181,wi+.417,5.829,.221,0xc7beb2)
 B(0,.714,-4.948,wi,.886,.139,0x887b6d)
 B(0,5.66,-4.862,wi,.139,.451,rail)
 B(0,5.584,-4.781,wi-.343,.031,.144,m.lamps)
 if(broad){
    print(0,3.425,-4.985,wi,3.914,4)
    B(0,1.461,-4.917,wi,.082,.126,nickel)
 }else{
    // Distinct travertine wall and two lit directory boards on Vesey
    // and the eastern entry. Retain the clear coloured fins above.
    for(let i=0;i<bays;i++)B((i+.5-bays*.5)*wi/bays,3.428,-5.051,.031,4.248,.089,0x827f79)
    for(let s of [-1,1]){
       const x=wi*s*.25
       B(x,2.238,-4.896,1.261,3.268,.133,dark)
       print(x,2.28,-4.822,1.119,3.073,2)
    }
 }
 const desk=broad?4.772:3.273
 B(0,.511,-3.344,desk,.861,.579,0xbeb7ac)
 B(0,.246,-3.048,desk,.106,.033,0x514e49)
 B(0,.976,-3.344,desk+.271,.105,.736,0x635e57)
 B(0,.913,-2.979,desk+.137,.036,.041,m.lamps)
 for(const s of [-1,1]){
    const u=s*.241*desk
    B(u,1.232,-3.423,.53,.302,.085,dark)
    B(u,1.111,-3.387,.093,.17,.064,rail)
    B(u,1.245,-3.47,.459,.245,.031,0x617986)
    B(u+.378*s,1.114,-3.175,.173,.188,.088,steel)
    if(broad||s>0)groundGuest(k,u,-4.152,-.138*s,.06,0,'desk')
    for(let j=0;j<(broad?5:bays===10?3:1);j++){
       const a=s*(desk*.5+.944+j*1.249)
       B(a,.547,-3.657,.311,.944,1.422,0x535b60)
       B(a,1.044,-3.66,.304,.037,1.453,m.metal)
       B(a,1.096,-3.131,.202,.068,.241,dark)
       B(a,1.13,-3.037,.147,.021,.062,0x82b3a9)
       B(a+.203*s,.687,-3.112,.217,.683,.111,m.glass)
    }
 }
 if(!broad){
    if(face===1){
       groundGuest(k,2.793,1.28,-.468,.056,0,'desk')
       groundGuest(k,-2.812,2.795,2.923,.056)
    }
    return
 }
 const ao=apronShadow(k)
 for(const s of [-1,1]){
    B(6.749*s,.065,1.197,4.106,.014,.957,0x343941)
    B(6.749*s,.079,1.674,4.12,.02,.032,steel)
    B(6.749*s,.079,.728,4.12,.02,.029,steel)
 }
 for(const [x,z,a,guard] of [[-9.311,1.351,.61,true],[9.486,1.281,-.31,true],
   [-6.262,1.76,3.326],[7.353,2.291,2.61],[6.649,2.448,2.775],
   [2.843,1.366,.57],[3.953,2.159,-2.149],[-4.133,3.928,-1.146],
   [-5.138,4.344,1.684],[10.289,5.909,-1.871],[-14.521,2.95,2.101],
   [16.922,2.551,-.644],[-18.486,4.336,1.067],[-18.61,5.075,1.244]])
    groundGuest(k,x,z,a,Math.abs(x)>10.52||z>4?.023:z<1.751?.071:.058,0,guard?'desk':'view')
 for(let j=-bays/2;j<=bays/2;j++){
    const x=(j+.5)*1.9
    k.plane(x,.043,4.9,.684,.586,ao,0,-pi*.5)
    k.rod(x,.022,4.9,x,.062,4.9,.181,dark,9)
    k.rod(x,.852,4.9,x,.881,4.9,.119,rail,10)
    k.rod(x,1.014,4.9,x,1.031,4.9,.106,nickel,10)
 }
}

function entry(k,face,w,h,bays,m,lod){
 const T=k.T, f=-1.1, count=bays/2-1
 const publicGate=face===3&&!lod
 const span=(w-.48)/bays
 // Recessed clerestory, back-lit marble and vertical dichroic glazing.
 k.box(0,h/2,-6.45,w,h,.35,m.interior)
 k.box(0,h/2,-5.96,w*.87,h*.95,.25,m.metal)
 const frame=k.frame().elements
 const grade=(x,z)=>k.height?k.height(frame[12]+x*frame[0]+z*frame[8],frame[14]+x*frame[2]+z*frame[10])-frame[13]:0
 if(face===2&&!lod){
   // Return the Vesey threshold gently to the sloping pavement.
   k.box(0,.023,-2.929,w,.065,6.232,m.threshold)
   const p=[],uv=[],ix=[]
   for(let j=0;j<=4;j++){
      const z=.187+j*.954
      for(let i=0;i<=8;i++){
         const x=w*(i/8-.5),y=.0555+(grade(x,z)-.034)*j/4
         p.push(x,y,z);uv.push(x,-z)
         if(i&&j){const n=i+j*9;ix.push(n-10,n-1,n,n-10,n,n-9)}
      }
   }
   const ramp=new T.BufferGeometry()
   ramp.setAttribute('position',new T.Float32BufferAttribute(p,3))
   ramp.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   ramp.setIndex(ix);k.add(ramp,m.threshold)
 }else k.box(0,.023,-1.02,w,.065,10.05,m.threshold)
 k.box(0,h-.08,-3,w+.28,.2,6,m.metal)
 for(let side of [-1,1]){
   k.box(side*(w/2-.06),h/2,-3,.14,h,6,m.metal)
   k.box(side*(w/2+.02),h/2,-.15,.26,h,.46,m.metal)
 }
 for(let i=0;i<bays;i++){
   const x=(i+.5-bays*.5)*span
   if(!lod){
     k.box(x,h*.444,-5.714,.936,h*.884,.218,face===3?m.metal:m.interlayer)
     k.box(x-.49,h*.457,-5.598,.14,h*.854,.082,m.lamps)
     k.box(x+.36,h*.461,-5.426,.073,h*.869,.106,rail)
     if(face===3)k.box(x+.106,4.206,-5.178,.127,2.914,.041,m.interlayer)
     k.box(x,2.993,-5.51,span+.01,.097,.224,m.metal)
     k.box(x,h-1.04,-4.85,span*.8,.06,.26,m.lamps)
   }
   if(i){
      const bottom=publicGate&&i===bays/2?2.99:0
      k.box(x-.5*span,(h+bottom)/2,f-.025,.045,h-bottom,.04,rail)
   }
 }
 k.box(0,h+.03,-.14,w+.48,.23,.47,m.metal)
 if(publicGate){
    k.plane(0,(h+2.96)/2,f,w-.17,h-2.96,m.glass)
    const half=(w-.17)/2
    for(const s of [-1,1])k.plane(s*(half+1.24)*.5,1.48,f,half-1.24,2.96,m.glass)
 }else if(!lod){
    k.plane(0,(h+2.86)*.5,f,w-.17,h-2.86,m.glass)
    for(let j=0;j<=count;j++){
       const width=j===0||j===count?span*.988:span*.354
       const x=(2*j-count)*span+(j===0?-.304*span:j===count?.304*span:0)
       k.plane(x,1.464,f,width,2.794,m.glass)
    }
 }else k.plane(0,h/2,f,w-.17,h,m.glass)
 for(let j=1;j<9;j++){
   const y=2.98+(h-2.98)*j/8
   k.box(0,y,f-.025,w-.17,.027,.045,rail)
   if(!lod)for(let i=1;i<bays;i++){
      const x=(i-bays*.5)*span
      for(let ang of [-pi*.25,pi*.25])k.box(x,y,f+.013,.38,.038,.042,m.metal,0,0,ang)
      k.box(x,y,f+.032,.082,.082,.058,nickel)
   }
 }
 // Laminated canopy with a field of downlights and raised lettering.
 const y=5.12,d=4.6,beamN=bays
 const pools=Math.ceil(w/4.39)
 for(let i=0;i<pools;i++){
   const x=w*((i+.5)/pools-.5)
   k.night?.light(x,y-.33,d*.721+f,0xffe7ca,2.471,'store')
 }
 k.box(0,y,d/2+f,w+.32,.103,d,m.canopy)
 k.box(0,y,d+f,w+.4,.13,.046,0x7d9996)
 for(let j=0;j<=beamN;j++){
   let x=(j/beamN-.5)*(w+.03)
   k.box(x,y-.134,d/2+f,.165,.204,d,rail)
   if(!lod){
      k.box(x,y-.225,d/2+f,.205,.04,d,m.metal)
      for(let a=1;a<=4;a++)k.box(x,y-.25,a*d/5+f,.082,.018,.11,m.lamps)
   }
 }
 const labelW=w*.91,labelH=Math.min(.77,labelW*.068)
 const sign=new T.PlaneGeometry(labelW,labelH)
 k.add(sign,face===3?m.view:m.office,new T.Matrix4().makeTranslation(0,y+labelH*.56,d+f+.05))
 // Revolving doors, paired panic bars and framing beneath the canopy.
 k.box(0,2.96,f,w-.2,.14,.47,m.metal)
 if(publicGate){
    openGate(k,w,f,m)
    visitorsEntrance(k,f,m)
    return
 }
 if(!lod)officeLobby(k,face,w,bays,m,span)
 k.box(0,.127,f-1.48,w-.24,.244,.13,dark)
 k.box(0,2.717,f-1.39,w-.24,.101,.18,m.metal)
 for(let i=0;i<=bays;i++){
   let x=(i-bays*.5)*span
   k.box(x,1.443,f-1.563,.039,2.891,.092,rail)
   if(i<bays)k.box(x+span*.5,1.008,f-1.559,span,.063,.075,m.metal)
 }
 for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*span*2,r=span*.82
    if(lod){k.box(x,1.43,f,.12,2.86,.19,m.metal);continue}
    for(let z of [2.82,.13])k.rod(x,z-.06,f,x,z+.06,f,r,m.metal,24)
    k.rod(x,2.735,f,x,2.76,f,r-.075,rail,24)
    k.rod(x,.19,f,x,.199,f,r-.065,0x33373a,24)
    k.rod(x,2.351,f,x,2.363,f,.133,m.metal,8)
    k.rod(x,2.787,f,x,2.804,f,r+.005,dark,24)
    for(let u=0;u<4;u++){
       k.group(x,0,f,u*pi/2+.24,()=>{
         k.box(0,1.44,r-.08,.063,2.67,.06,m.metal)
         k.box(0,1.19,r/2,.077,.052,r-.16,rail)
         k.box(0,.31,r/2,.045,.20,r-.14,m.metal)
         k.box(0,2.68,r/2,.045,.046,r-.11,rail)
         k.box(.063,1.15,r*.61,.049,.053,r*.61,nickel)
         k.box(0,2.72,r*.67,.18,.042,.065,m.lamps)
         k.box(0,1.59,r*.7,.019,.14,.14,dark)
         k.box(.011,1.59,r*.7,.005,.021,.076,nickel)
         k.plane(0,1.44,r*.49,r-.12,2.62,m.glass,pi/2)
       })
    }
    drums(k,x,f,r,m)
    k.rod(x,.12,f,x,2.88,f,.079,steel)
    for(let side of [-1,1]) k.box(x+side*r,1.43,f,.071,2.86,.22,m.metal)
 }
 for(let side of [-1,1]){
   const x=(w*.5-.55)*side
   k.box(x,1.47,f-.4,.94,2.89,.11,0x263235)
   k.box(x+.38*side,1.4,f,.05,2.79,.13,m.metal)
   k.box(x,1.09,f+.06,.78,.05,.052,m.metal)
 }
 if(lod)return
 // Narrow rubber mat and steel grating at the joint between stone and glass.
 k.box(0,.058,.51,w-.52,.012,.32,rail)
 for(let i=0;i<8;i++) k.box(0,.065,.39+i*.037,w-.57,.006,.014,steel)
 for(let side of [-1,1]){
    k.box(side*(w*.5-.27),1.24,-.37,.24,.44,.062,dark)
    k.box(side*(w*.5-.27),1.24,-.33,.17,.25,.025,0x40627e)
    k.box(side*(w*.5-.27),1.42,-.33,.11,.022,.025,m.lamps)
 }
 if(face===0||face===2){
   for(let j=-bays/2;j<=bays/2;j++){
     let x=(j+.5)*1.9
     const deck=face===2?grade(x,4.9)+.007:.023
     k.rod(x,deck,4.9,x,deck+.976,4.9,.117,m.metal,12)
     k.rod(x,deck+.94,4.9,x,deck+.999,4.9,.118,rail,12)
     k.rod(x,deck,4.9,x,deck+.066,4.9,.145,rail,12)
   }
 }
}

// Communications decks sit above a steel parapet. Eight paired guy lines
// converge on the lowest collar of the exposed mast.
function crown(k,lod){
 const T=k.T, near=lod===0, far=lod===2
 const mast=k.shared.wtcMast??=new T.MeshStandardMaterial({color:0xbdc3c7,roughness:.49,metalness:.269})
 k.night?.wash(mast,'WTC mast',`
   float h=nxStone.y;
   float band=.59+.41*smoothstep(.226,.971,fract((h-452.)/14.8));
   float edge=.71+.29*nxNormal.z;
   nxLamp=mix(vec3(.087,.317,1.14),vec3(.66,.884,1.57),smoothstep(476.,540.,h))*band*edge;
 `)
 k.night?.light(0,tip-.214,0,0xff472a,3.46,'beacon')
 const phase=near&&k.phases||((fn)=>fn())
 const gunmetal=0x404d56,weathered=0x677582,flange=0x84919a
 const cyl=(y,h,a,b,m,n=far?7:near?24:12)=>{
   k.add(new T.CylinderGeometry(b,a,h,n),m,new T.Matrix4().makeTranslation(0,y+h*.5,0))
 }
 const circle=(y,R,r,m,n=near?56:26)=>{
    const g=new T.TorusGeometry(R,r,near?5:3,n).rotateX(pi*.5)
    k.add(g,m,new T.Matrix4().makeTranslation(0,y,0))
 }
 if(far){
    // Broadcast screens sit well inside the open circular decks.
    // From the water the silhouette is three thin dark rings, with
    // flashes of sky between the supporting webs at either end.
    cyl(deck+.36,10.16,16.28,15.47,gunmetal,14)
    for(let i=0;i<3;i++){
      const y=deck+.69+i*4.73
      cyl(y,1.23,21.51,21.51,i===2?gunmetal:0x52606b,16)
      if(i===2)cyl(y+1.23,.394,21.57,21.57,weathered,16)
    }
    for(let j=0;j<16;j++)k.group(0,0,0,tau*j/16,()=>{
       k.box(0,deck+5.649,20.43,.69,10.47,.822,gunmetal)
       k.rod(0,deck+1.73,20.35,7.779,deck+10.495,18.8,.28,weathered,4)
    })
 } else {
    for(let level=0;level<3;level++){
       const y=deck+1.5+level*4.52
       const slab=new T.RingGeometry(15.3,21.45,40).rotateX(-pi/2)
       k.add(slab,steel,new T.Matrix4().makeTranslation(0,y,0))
       circle(y-.19,21.13,.39,weathered)
       circle(y+.94,21.38,.081,nickel)
       if(near){
          circle(y-.18,15.48,.28,rail)
          circle(y+.48,21.38,.036,rail)
       }
    }
    const n=near?36:18
    for(let start=0;start<n;start+=9)phase(function radioTrusses(){
     for(let i=start;i<start+9;i++)k.group(0,0,0,tau*i/n,()=>{
       k.box(0,deck+5.46,20.16,.34,10.88,.58,flange)
       const X=20.16*Math.sin(tau/n),Z=20.16*Math.cos(tau/n)
       for(let j=0;j<2;j++){
          const y=deck+1.5+j*4.52
          k.rod(0,y,20.16,X,y+4.52,Z,near?.105:.132,gunmetal,4)
          if(near)k.rod(0,y+4.52,20.16,X,y,Z,.078,weathered,4)
       }
       if(near){
          k.box(0,deck+5.42,15.6,.35,10.8,.63,rail)
          for(let level=0;level<3;level++){
             const y=deck+1.5+level*4.52
             k.box(0,y-.41,18.4,.27,.41,6,steel)
             k.box(0,y-.341,21.23,.533,.48,.216,gunmetal)
             for(let u of [-1,1])k.box(u*.85,y+.41,21.35,.058,1.1,.066,nickel)
          }
       }
       if(i%3===0)k.box(0,deck+4.5,19.54,1.24,6.05,.27,0xe7e0d4)
     })
    })
    phase(function radialSteel(){
    for(let i=0;i<8;i++)k.group(0,0,0,i*pi/4,()=>{
       k.box(0,deck+2.7,10,1.67,1.45,14,rail)
       k.rod(0,deck+.32,6,0,deck+5.7,15.2,.27,steel)
    })
    })
 }
 const levels=[deck,452,467.8,482.6,497.4,512.1,526.6,tip]
 const radii=[2.135,1.74,1.47,1.37,1.24,1.1,.71,.13]
 for(let i=0;i<7;i++)phase(function antenna(){
    const y=levels[i],h=levels[i+1]-y,r=radii[i]
    const thick=far&&i<6?.22:0
    cyl(y,h,r+thick,radii[i+1]+thick,k.night?mast:i===6?nickel:i%2?gunmetal:weathered)
    if(i){
       const size=i===1?5.28:4.27-.28*i
       cyl(y-.74,.74,size,size,far?weathered:rail)
       cyl(y,far?.82:.4,size+.15,size+.15,far?nickel:flange)
       if(!far)circle(y+1.36,size,.09,nickel,18)
       if(near)for(let j=0;j<10;j++)k.group(0,0,0,j*tau/10,()=>{
          k.box(0,y+.56,size,.07,1.51,.07,steel)
          k.rod(0,y-2.9,r,0,y-.62,size-.18,.093,rail,4)
          if(j%3===1)k.box(0,y+.81,size-.409,.414,1.823,.409,weathered)
       })
    }
    if(!far)for(let j=0;j<6;j++)k.group(0,0,0,j*tau/6,()=>{
        k.rod(0,y,r,0,y+h-(i===6?.65:0),radii[i+1],i<2?.15:.077,nickel,5)
        if(near){
          const slots=i===0?12:5
          for(let s=0;s<slots;s++){
            const z=r+(radii[i+1]-r)*s/slots,y0=y+s*h/slots
            k.rod(0,y0,z,.86*z,y0+h/slots-(i===6&&s===slots-1?.65:0),z*.5,.068,steel,4)
          }
        }
    })
 })
 phase(function stays(){
 for(let i=0;i<8;i++)k.group(0,0,0,i*tau/8,()=>{
   for(let j of (near?[-1,1]:[0])){
     k.rod(.44*j,deck+10.7,17.7,j*.27,451.43,3.83,far?.25:.092,gunmetal,5)
     if(near)k.rod(.44*j,deck+10.7,17.7,j*.44,deck+12.62,16.61,.22,nickel,7)
   }
 })
 cyl(tip-1.18,1.18,.54,.46,new T.MeshBasicMaterial({color:0xffd098}))
 })
}

window.Landmarks ||= {}
window.Landmarks.oneworld={
 bins:['1088469'],north:29.2,keepFar:true,phased:true,
 ignoreBins:['1088469'],lifts,walk,block,rainRoof,
 build(k,b,lod=0){
  k.group(b.x,0,b.z,b.ry,()=>{
    const phase=lod===0&&k.phases||(f=>f())
    phase(function facade(){shell(k,b,lod)})
    // Keep the mast, street doors and upper gallery in separate bounds.
    // A single mixed batch spans the eye at every altitude of the tower.
    if(!lod){
       phase(function sealFacade(){k.flush()})
       phase(function thresholdStone(){k.shared.wtcThreshold??=threshold(k)})
       phase(function podiumLetters(){k.shared.wtcSign??=nameplate(k,'ONE WORLD TRADE CENTER')})
       phase(function observatoryLetters(){k.shared.wtcDeck??=nameplate(k,'ONE WORLD OBSERVATORY')})
       phase(function deckSigns(){fittings(k)})
       phase(function wallArt(){k.shared.wtcSouthArt??=southWall(k)})
       phase(function granite(){forecourtStone(k)})
       phase(function benches(){plazaFurniture(k)})
    }
    if(lod<2)phase(function plazaTrees(){courtyardTrees(k,lod)})
    phase(function cladding(){podium(k,b,lod)})
    if(!lod)phase(function sealLobby(){k.flush()})
    phase(function broadcast(){crown(k,lod)})
    if(!lod){
       phase(function sealCrown(){k.flush()})
       phase(function publicLevel(){observatory(k,b)})
    }
  })
 }
}
})()
