// Pershing Square · summer 2025. The former Central Café is set up for
// breakfast beneath the Park Avenue Viaduct. See research/pershing.md.
;(()=>{
'use strict'
const {abs,min,max,sin,cos,atan2,hypot,sqrt,PI}=Math,S=[-1,1],P=PI*.5,tau=2*PI
const red=0x9a251f,bright=0xc23226,ox=0x782e26,fawn=0xc48745,teak=0x65351f,walnut=0x3b1c13,oak=0x80421e,
 pewter=0x5a5248,tin=0x93938a,steel=0x424137,gilt=0xdeac5a,bronze=0xa6753d,black=0x241a15,glass=0x6c807d,
 brass=0xc09a61,cherry=0x542719,amber=0xffd18c,linen=0xfff4dd,marble=0xd3beb1,chalk=0xddd2c0,stone=0xa7998a,
 burgundy=0x813129,cream=0xffebbc,forest=0x274333,base=-.011
const chairs=[],tables=[],stools=[],circles=[],bench=[]
for(let j=0;j<9;j++){
   const z=-21.607+j*2.447
   tables.push([-3.476,z,-1],[-.59,z,0])
   if(j>=7)tables.push([3.462,z,1])
}
for(let j=0;j<4;j++){
   const z=3.119+j*2.402
   tables.push([-3.476,z,-1],[-.951,z,0],[1.117,z,0],[3.461,z,1])
}
for(const [x,z,s] of tables){
   circles.push([x,z,.608])
   if(s){
      chairs.push([x-.76*s,z,s*P])
      bench.push([x+.821*s,z,-s*P])
   }else for(const t of S)chairs.push([x,z+t*.699,t>0?PI:0])
}
for(let j=0;j<14;j++)stools.push([1.961,-20.573+j*1.048,P])
for(const [x,z] of chairs)circles.push([x,z,.373])
for(const [x,z] of stools)circles.push([x,z,.335])
window.PershingCafe={
 chairs,tables,stools,bench,
 walk(x,z,grade){
   if(x< -4.902&&z>-.084&&z<1.574)return base
   if(z< -28.725&&abs(x)<4.282)return grade+(base-grade)*min(1,max(0,(z+30.823)/2.098))
   if(abs(x)<4.96&&z<28.029&&z>= -28.725)return base
   return null
 },
 block(x,z){
   const a=abs(x)
   if(z>27.955)return false
   if(z< -28.616){
      if(z> -29.837&&a<2.349)return true
      return a>4.064&&a<4.497&&z> -29.541
   }
   if(z>11.713)return a<5.067
   if(z< -27.286)return a<2.402||a>3.906&&a<5.028
   if(x< -4.686||x>4.691)return a<5.089&&!(x<0&&z>-.043&&z<1.403)
   if(z< -24.627&&a<2.373)return true
   if(z> -25.31&&z< -23.927&&a<.717)return true
   if(x>2.395&&z> -22.415&&z< -5.295)return true
   if(x< -3.884&&((z> -22.62&&z< -1.024)||z>2.109))return true
   if(x>3.831&&z> -5.25)return true
   for(let j=0;j<circles.length;j++){
      const [u,v,r]=circles[j]
      if(abs(x-u)<r&&abs(z-v)<r&&(x-u)**2+(z-v)**2<r*r)return true
   }
   return false
 },
 build(k,b,set,g,lod,phase){
   const {T}=k
   if(lod){
      const {box:B}=k
      B(0,2.104,.137,9.958,7.267,55.819,stone)
      for(const s of S){
         B(4.995*s,1.733,-6.11,.149,3.79,41.057,0x343e38)
         B(4.976*s,3.623,-6.11,.129,2.506,33.079,0x5a584f)
      }
      B(0,1.529,-28.072,8.474,3.074,.945,red)
      B(0,2.011,-28.623,6.061,1.621,.176,black)
      return
   }
   phase(function cafeAtlas(){
      set.cafeArt ||= artwork(k)
      set.cafeShade ||= occlusion(k)
   })
   phase(function ironArch(){
      const H=window.PlazaLobby.kit(k,b,set,0,set.cafeArt,finish)
      shell(k,H,b,set,g,phase)
   })
 }
}
function arcY(z){let u=(z+6.793)/19.615;return 2.584+2.312*max(.0,1.-u*u)}
function artwork(k){
   const rng=k.rng(409070)
   return k.tex(1024,1024,(c,w,h)=>{
      c.textAlign='center';c.textBaseline='middle'
      // Lettering and rows of green incandescent bulbs. The fascia sits
      // behind these shapes as separate geometry.
      c.font='900 94px Arial';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#01291d'
      c.strokeText('PERSHING SQUARE',512,63,983)
      c.fillStyle='#009750';c.fillText('PERSHING SQUARE',512,63,983)
      c.save()
      c.globalCompositeOperation='source-atop'
      for(let j=0;j<13;j++)for(let i=0;i<119;i++){
         const x=i*8.7,y=j*9.6,v=1.871+rng()*.876
         c.fillStyle='#22ff88';c.beginPath();c.arc(x,y,v,0,tau);c.fill()
         c.fillStyle='#61ffab';c.beginPath();c.arc(x+.37,y-.45,v*.522,0,tau);c.fill()
      }
      c.restore()
      c.strokeStyle='#b50304';c.lineWidth=4;c.shadowColor='#ff320a';c.shadowBlur=11
      function neon(word,x,y,font){
         c.font=font+'px Georgia'
         c.strokeStyle='#f21805';c.lineWidth=5.6;c.strokeText(word,x,y)
         c.strokeStyle='#ffd2aa';c.lineWidth=1.65;c.strokeText(word,x,y)
      }
      for(let j=0;j<7;j++){
         const a=(j-3)*.228
         c.save();c.translate(218+195*sin(a),389-192*cos(a));c.rotate(a)
         neon('CENTRAL'[j],0,0,43);c.restore()
      }
      neon('CAFE',218,314,97);c.shadowBlur=0
      c.fillStyle='#1e392a';c.fillRect(443,142,581,174)
      c.lineWidth=2;c.strokeStyle='#ac996e';c.strokeRect(451,151,565,155)
      c.fillStyle='#ded6ab';c.font='31px Georgia';c.fillText('P A R K    A V E N U E',731,193)
      c.font='bold 44px Georgia';c.fillText('V I A D U C T',731,256)
      c.fillStyle='#ffdf93';c.font='60px Georgia';c.fillText('90',538,376)
      for(const [j,name] of ['BREAKFAST','LUNCH','CENTRAL CAFE'].entries()){
         c.font='23px Georgia';c.fillText(name,812,343+29*j)
      }
      // Sepia advertising panels, starburst window roundel, painting and
      // back bar mirror. Graphic content is drawn locally for this room.
      c.fillStyle='#6d472a';c.fillRect(0,435,1024,266)
      const grad=c.createLinearGradient(0,449,0,693)
      grad.addColorStop(0,'#94735b');grad.addColorStop(.34,'#b69266');grad.addColorStop(.68,'#8a6042');grad.addColorStop(1,'#503528')
      c.fillStyle=grad;c.fillRect(7,442,1010,252)
      for(let i=0;i<1600;i++){
         const x=11+rng()*998,y=448+rng()*234
         c.fillStyle=['#35211616','#cfad7d0c','#c2633112'][i%3]
         c.fillRect(x,y,5+rng()*93,1+rng()*4)
      }
      for(let j=0;j<72;j++){
         const x=13+j*14,h=36+rng()*49+(j===39||j===37?57:0)
         c.fillStyle='#3d312acc';c.fillRect(x,673-h,14,h)
         c.fillRect(x+4,673-h*1.21,5,h*.338)
         for(let i=0;i<12;i++){
            c.fillStyle=rng()>.78?'#e4bc85a9':'#201b1536';c.fillRect(x+3+rng()*6,666-h*rng()*.86,2,4)
         }
      }
      c.fillStyle='#4b3226';c.font='italic 49px Georgia';c.fillText('Grand Central',490,505)
      c.font='26px Georgia';c.fillText('N E W     Y O R K',497,552)
      for(let j=0;j<2;j++){
         const x=166+j*337
         c.fillStyle=j?'#ac805a':'#decda9';c.fillRect(x-151,712,302,298)
         c.fillStyle=j?'#733f2a':'#5f4a34'
         for(let t=0;t<37;t++){
            const a=x-141+t*7.64,h=59+rng()*70+(t===27?56:0)
            c.fillRect(a,960-h,7.47,h)
         }
         c.font='bold 21px Georgia';c.fillText(j?'CENTRAL TERMINAL':'PARK AVENUE',x,748,260)
         c.font='16px Georgia';c.fillText('NEW YORK CITY',x,987)
      }
      c.save();c.translate(850,865)
      c.strokeStyle='#d6b079'
      for(let j=0;j<44;j++){c.rotate(tau/44);c.lineWidth=3;c.beginPath();c.moveTo(0,-120);c.lineTo(0,-142);c.stroke()}
      c.lineWidth=6;c.beginPath();c.arc(0,0,110,0,tau);c.stroke()
      c.fillStyle='#e1c595';c.font='bold 51px Georgia';c.fillText('P S',0,0);c.restore()
   },true)
}
function occlusion(k){
   const m=k.tex(256,1024,c=>{
      c.fillStyle='white';c.fillRect(0,0,256,1024)
      c.translate(128,512);c.scale(25.6,1024/44);c.translate(0,9.264)
      const w=c.createRadialGradient(0,0,0,0,0,1)
      w.addColorStop(0,'#000f');w.addColorStop(.481,'#0c0a077d');w.addColorStop(1,'#0000')
      c.fillStyle=w
      for(const [x,z,r] of circles){
         c.save();c.translate(x,z);c.scale(r*1.618,r*1.773);c.globalAlpha=r>.5?.693:.873;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(let j=-20;j<12;j++){
         for(const x of [-4.191,j < -5?3.373:4.219]){
            c.save();c.translate(x,j);c.scale(x>0&&j< -5?1.413:1.047,2.737);c.fillRect(-1,-1,2,2);c.restore()
         }
      }
   })
   if(k.T.NoColorSpace!=null)m.colorSpace=k.T.NoColorSpace
   return m
}


const shade=`
  float pcHash(vec2 p){
     vec3 v=fract(vec3(p.xyx)*vec3(.1019,.1073,.1031));
     v+=dot(v,v.zyx+31.31);return fract((v.x+v.y)*v.z);
  }
  float pcWave(vec2 p){vec2 t=fract(p),q=floor(p);t=t*t*(3.-2.*t);
    return mix(mix(pcHash(q),pcHash(q+vec2(1.,0)),t.x),mix(pcHash(q+vec2(0,1)),pcHash(q+vec2(1)),t.x),t.y);}
  float pcFall(vec2 p){return 1./(1.+dot(p,p));}
  float pcPulse(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
  float pcRound(float a){return abs(fract(a+.5)-.5);}
  vec3 pcGlow(vec3 p,vec3 n,vec3 ray){
     float h=p.y;
     float t=clamp(h*.2,0.,1.);
     float side=abs(p.x);
     float cool=pcPulse(side-4.86,3.82)*(.77-.55*max(0.,n.x*sign(p.x)));
     float door=pcPulse(p.z+28.53,5.1)*max(0.,.63-n.z*.35);
     vec2 chain=vec2(p.x*1.031,pcRound((p.z+21.52)/5.91)*5.91);
     float spot=pcFall(chain*.61)*(.493+max(0.,n.y)*.896);
     float spill=pcFall(vec2((p.x-3.83)*.61,max(0.,abs(p.z+13.981)-6.9)))*(.89+n.x*.159);
     float floor=clamp(.51+.46*h,.32,1.);
     vec3 focus=vec3(.812,.442,.185);
     return (.313+.062*n.x+.171*n.y)*vec3(1.05,.82,.67)
         +vec3(.734,.769,.794)*(cool+door)*.49
         +focus*(spot*(.726+t*.774)+spill*.718)*floor;
  }
  vec3 pcRoom(vec3 p,vec3 r){
     float d=(4.78-sign(r.x)*p.x)/max(abs(r.x),.011);
     vec2 a=p.zy+d*r.zy;
     float open=step(abs(a.x+7.),18.7)*smoothstep(.6,1.1,a.y)*(1.-smoothstep(3.5,4.8,a.y));
     float g=smoothstep(.013,.044,pcRound((a.x+7.)/1.98));
     float hot=pcPulse(pcRound((p.z+r.z*2.81+21.51)/5.91),.074)*pcPulse(r.y-.426,.303);
     return vec3(.147,.076,.031)*(.5+.5*max(0.,r.y))+
         open*g*vec3(.514,.53,.52)+vec3(1.41,.832,.304)*hot;
  }
  vec3 pcShade(vec3 p,vec3 n,vec3 v,vec3 color,float finish){
     vec3 r=reflect(-v,n);float fres=1.-abs(dot(n,v));
     vec2 st=abs(n.y)>.625?p.xz:vec2(abs(n.z)>.58?p.x:p.z,p.y);
     vec3 light=pcGlow(p,n,r),outColor=color*light;
     float grain=pcHash(floor(st*227.))-.5;
     if(finish<.5){
        outColor*=1.+grain*.103;
     }else if(finish<1.5){
        vec2 uv=mat2(.7071,.7071,-.7071,.7071)*p.xz/.251;
        vec2 e=abs(fract(uv)-.5);
        float a=pcHash(floor(uv));
        float seam=smoothstep(.478,.499,max(e.x,e.y));
        float speck=pcWave(p.xz*31.)-.5;
        float edge=smoothstep(.62,.72,e.x+e.y);
        vec3 tile=mix(color,vec3(.104,.039,.014),edge*.772);
        tile*=1.-.21*seam+grain*.163+speck*.181+(a-.5)*.122;
        outColor=tile*light+pcRoom(p,r)*(.031+fres*fres*.164);
     }else if(finish<2.5){
        float dark=pcWave(st*vec2(3.1,113.)+pcWave(st*2.463)*5.);
        float grain2=pcWave(st*vec2(2.21,64.));
        outColor*=.735+.248*dark+.221*grain2+.077*grain;
        outColor+=pcRoom(p,r)*(.048+.143*fres*fres);
     }else if(finish<3.5){
        outColor*=.873+.237*pcWave(st*118.);outColor+=vec3(.091,.045,.024)*fres;
     }else if(finish<4.5){
        outColor+=color*(.264+pcRoom(p,r)*1.442+pcPulse(r.y-.13,.084)*.632+fres*fres*.478);
     }else if(finish<5.5){
        outColor=color*(2.183+.264*pcWave(st*13.));
     }else if(finish<6.5){
        float stipple=pcWave(st*9.542);
        outColor=color*(.713+.22*n.y+.097*n.z)*(.839+.219*stipple+.136*grain);
     }else if(finish<7.5){
        outColor=.123*color+pcRoom(p,r)*(.773+.136*fres);
     }else if(finish<8.5){
        outColor+=pcRoom(p,r)*(.211+.422*fres*fres);
     }else if(finish<9.5){
        outColor=color*(1.581+.281*pcPulse(v.x,.52));
     }else{
        outColor=color*(.971+.151*fres)+pcRoom(p,r)*.042;
     }
     float contact=texture2D(pcShadeMap,vec2(p.x/10.+.5,.5-(p.z+9.264)/44.)).r;
     if(p.z<12.&&p.z>-30.)outColor*=mix(max(contact,.178),1.,smoothstep(.0,.65,p.y));
     return outColor;
  }
`
function finish(k,b,set,room,map){
   const key=map?'cafeMap':'cafeSurface'
   if(set[key])return set[key]
   const {T}=k
   const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:true,alphaTest:map?.284:0})
   m.userData.localOrigin=true
   m.customProgramCacheKey=()=>map?'central-cafe-letter':'central-cafe-grain'
   m.onBeforeCompile=s=>{
      s.uniforms.pcFrame={value:set.inv}
      s.uniforms.pcShadeMap={value:set.cafeShade}
      const vars='uniform mat4 pcFrame;varying vec3 pcRoomP;varying vec3 pcNormal;varying float pcFinish;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 pcObject=pcFrame*modelMatrix;
        #ifdef USE_INSTANCING
           pcObject=pcObject*instanceMatrix;
        #endif
        pcRoomP=(pcObject*vec4(position,1.)).xyz;
        pcNormal=mat3(pcObject)*normal;
        #ifdef USE_MAP
           pcFinish=color.r;
        #else
           pcFinish=uv.x;
        #endif
      `)
      s.fragmentShader='uniform sampler2D pcShadeMap;\n'+vars+shade+s.fragmentShader
         .replace('#include <color_fragment>',map?'':'#include <color_fragment>')
         .replace('#include <opaque_fragment>',`
           vec3 pcView=normalize((pcFrame*vec4(cameraPosition,1.)).xyz-pcRoomP);
           outgoingLight=pcShade(pcRoomP,normalize(pcNormal)*(gl_FrontFacing?1.:-1.),pcView,diffuseColor.rgb,pcFinish);
           #include <opaque_fragment>
         `)
   }
   return set[key]=m
}
function glazing(k,set){
   if(set.cafeWindows)return set.cafeWindows
   const m=new k.T.MeshBasicMaterial({color:0xb1aea1,side:k.T.DoubleSide,transparent:true,depthWrite:false,opacity:.173})
   m.forceSinglePass=true;m.userData.localOrigin=true
   m.customProgramCacheKey=()=> 'pershing-window-2'
   m.onBeforeCompile=s=>{
      s.uniforms.pcFrame={value:set.inv}
      window.CityLocalGlass?.(k,s)
      const vars='uniform mat4 pcFrame;varying vec3 pcRoomP;varying vec3 pcNormal;varying vec3 pcPoint;varying vec3 pcFace;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         pcPoint=(modelMatrix*vec4(position,1.)).xyz;pcFace=mat3(modelMatrix)*normal;
         pcRoomP=(pcFrame*vec4(pcPoint,1.)).xyz;pcNormal=mat3(pcFrame)*pcFace;
      `)
      s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 v=normalize((pcFrame*vec4(cameraPosition,1.)).xyz-pcRoomP);
         vec3 n=normalize(pcNormal);vec3 r=reflect(-v,n);
         float d=abs(r.x)>.18?(18.-pcRoomP.x*sign(r.x))/abs(r.x):33.;
         vec3 p=pcRoomP+d*r;
         vec2 f=abs(fract(vec2(p.x+p.z,p.y)*vec2(.412,.227))-.5);
         float cell=(1.-smoothstep(.314,.371,f.x))*(1.-smoothstep(.324,.35,f.y));
         vec3 blocks=mix(vec3(.274,.264,.224),vec3(.073,.078,.079),cell);
         float fres=pow(1.-clamp(abs(dot(v,n)),.0,1.),2.53);
         vec3 sky=vec3(.363,.518,.678);
         vec3 street=mix(vec3(.098,.112,.124),blocks*.704,smoothstep(0.,4.,p.y));
         #ifdef CITY_LOCAL_GLASS
            if(gl_FrontFacing&&abs(n.x)>.89){
               vec3 N=normalize(pcFace);
               vec3 bounce=reflect(normalize(pcPoint-cameraPosition),N);
               vec2 tilt=vec2(dot(bounce.xz,vec2(N.z,-N.x)),bounce.y)/max(.081,dot(bounce,N));
               street=mirrorVista(pcPoint,N,tilt,street,sky,.86);
            }
         #endif
         // Nearby umbrellas span the terrace. Reflect their timber posts
         // and alternating canvas on the plate-glass side of the café.
         if(pcRoomP.x< -4.736&&r.x<-.083){
            vec2 hit=pcRoomP.zy+r.zy*(-8.98-pcRoomP.x)/r.x;
            float bay=floor((hit.x+13.94)/2.926+.5);
            float edge=abs((hit.x+13.94)-bay*2.926);
            if(bay>=0.&&bay<=10.&&abs(bay-5.)>.53){
               float awning=1.-smoothstep(.038,.074,abs(hit.y-(2.768-.378*edge)));
               awning*=1.-smoothstep(1.281,1.374,edge);
               awning=max(awning,(1.-smoothstep(.031,.108,abs(hit.y-2.114)))*step(1.146,edge)*step(edge,1.319));
               float post=(1.-smoothstep(.018,.052,edge))*step(.754,hit.y)*step(hit.y,2.76);
               vec3 cloth=mix(vec3(.472,.398,.322),vec3(.42,.037,.028),step(5.4,bay));
               street=mix(street,cloth,awning*.764);
               street=mix(street,vec3(.115,.061,.032),post*.712);
            }
         }
         float grime=1.-smoothstep(.38,.78,pcRoomP.y);
         outgoingLight=street*vec3(.873,.957,.982)+.174*sky*smoothstep(.167,.461,r.y);
         diffuseColor.a=gl_FrontFacing?.322+fres*.429+grime*.073:.131+fres*.263;
         #include <opaque_fragment>
      `)
   }
   return set.cafeWindows=m
}


function shell(k,H,b,set,g,phase){
   const {T,B,G,F,R,sphere,panel,strip,frame}=H
   const windowGlass=glazing(k,set),panelGeo=new T.PlaneGeometry(),pose=new T.Matrix4(),scale=new T.Vector3()
   const pane=(x,y,z,w,h,a=0)=>k.add(panelGeo,windowGlass,pose.makeRotationY(a).scale(scale.set(w,h,1)).setPosition(x,y,z))
   // The opening of the restaurant is under the north arch. The upper
   // deck and end piers continue to be part of the terminal structure.
   B(0,-.2495,-8.041,9.774,.477,41.368,0x978778,1)
   B(0,-.953,-7.083,9.951,1.131,39.139,stone,6)
   B(0,1.963,20.192,9.923,7.341,15.447,stone,6)
   B(0,5.367,-7.746,9.969,.612,39.226,pewter,6)
   for(const s of S){
      const x=s*4.996
      for(const [a,d] of s<0?[[-26.408,-.329],[1.453,12.44]]:[[-26.408,12.44]]){
         const z=(a+d)*.5
         B(x,-.576,z,.097,1.831,d-a,0x918377,6)
         B(x,.337,z,.174,.137,d-a+.009,stone,6)
         B(x,.452,z,.151,.127,d-a+.011,steel,6)
      }
      B(x,3.562,12.559,.318,4.061,1.421,0xab9e86,6)
      B(x,2.191,20.426,.12,6.716,14.224,0xb19e83,6)
      for(let j=-1;j<8;j++){
         const y=.428+.612*j
         B(x+s*.046,y,20.667,.053,.027,13.87,0x70655a,6)
         for(let t=0;t<7;t++)B(x+s*.049,y+.311,14.321+t*1.941+(j%2)*.521,.032,.571,.022,pewter,6)
      }
      G(x+s*.089,0,21.121,s*P,()=>{
         B(0,1.157,.019,5.796,3.544,.151,steel,6)
         for(let j=0;j<21;j++)B(0,-.398+j*.153,.142,5.699,.122,.078,0x767269,6,0,.287)
         for(let j=-2;j<=2;j++)B(1.319*j,1.182,.181,.078,3.399,.121,0x47483f,6)
         frame(0,1.189,.229,5.726,3.314,.103,.156,pewter,6)
      })
      // Each long arch has slim dark verticals, broad plate girders,
      // bolted splices and three projecting flange runs.
      for(let i=0;i<40;i++){
         const a=-26.408+i*39.23/40,c=a+39.23/40,h=arcY(a),q=arcY(c)
         const point=(z,t,d=0)=>[x+s*d,t,z]
         F(point(a,h),point(c,q),point(c,5.849),point(a,5.849),0x989076,6)
         for(const [u,v,d,tint] of [[0,.146,.243,pewter],[.143,.48,.189,0xb1a788],[.478,.609,.221,0x756d5a]]){
            F(point(a,h+u,d),point(c,q+u,d),point(c,q+v,d),point(a,h+v,d),tint,6)
            F(point(a,h+u),point(c,q+u),point(c,q+u,d),point(a,h+u,d),steel,6)
         }
         if(i%4===0){
            B(x+s*.063,(h+6.135)*.5,a,.178,5.406-h,.121,pewter,6)
            for(let j=0;j<5;j++)sphere(x+s*.217,h+.199,a+j*.107,.027,.027,.027,steel,4)
         }
         if(i%4===0&&i>0&&i<39){
            const u=x+s*.22
            // Riveted steel returns and a low pair of polished stops,
            // with cast brass lights clear of the through routes.
            for(let y of [.678,h-.212]){
               B(u-s*.062,y,a,.087,.182,.154,steel,6)
               for(let v of S)sphere(u-s*.006,y+.044*v,a,.018,.018,.018,tin,4)
            }
            if(i%8===0||s<0&&i===12){
               const y=2.653
               B(u-s*.033,y+.171,a,.129,.534,.166,steel,6)
               R(u,y+.331,a,u+s*.369,y+.331,a,.029,gilt,4,8)
               R(u,y+.162,a,u+s*.219,y+.323,a,.016,bronze,4,6)
               R(u+s*.354,y+.182,a,u+s*.354,y+.337,a,.023,brass,4,9)
               G(u+s*.354,y,a,s*P,()=>{
                  R(0,.117,0,0,.22,0,.151,brass,4,10,.053)
                  R(0,-.129,0,0,.129,0,.117,amber,5,10,.109)
                  for(let n=0;n<4;n++){
                     let t=n*P
                     R(.116*sin(t),-.148,.116*cos(t),.112*sin(t),.129,.112*cos(t),.012,steel,4,5)
                  }
                  R(0,-.173,0,0,-.129,0,.117,bronze,4,10,.134)
                  R(0,-.212,0,0,-.172,0,.039,gilt,4,7,.077)
               })
            }
         }
         const opening=s<0&&i>=26&&i<29
         if(!opening){
            pane(x-s*.083,(.312+(h+q)*.5)*.5,(a+c)/2,c-a+.004,(h+q)*.5-.31,s*P)
         }
         if(!(s<0&&(i===27||i===28))){
            B(x-s*.069,(h+.338)*.5,a,.184,h-.17,.073,steel,4)
            B(x+s*.034,(h+.39)*.5,a,.039,h-.312,.026,0x837b67,4)
         }
      }
      panel(x+s*.26,5.067,-6.793,1.769,.572,[446,144,571,168,10],s*P)
      B(x+s*.211,5.067,-6.793,.097,.678,1.858,brass,6)
      for(let z of [-15.673,3.72])panel(x+s*.062,2.559,z,1.222,1.222,[687,709,322,310,9],s*P)
   }
   // South wall to the covered crossing at 41st Street.
   B(0,1.92,27.933,8.825,7.027,.237,0x988773,6)
   B(0,1.063,28.087,4.16,3.419,.159,steel,6)
   for(let i=0;i<15;i++)B(0,-.489+i*.215,28.194,4.058,.087,.098,0x574e3e,6,0,.194)
   B(0,1.837,11.983,9.611,4.036,.362,walnut,2)
   B(0,4.188,12.023,9.796,1.775,.223,ox,3)
   panel(0,2.335,11.772,7.619,1.766,[8,444,1004,248,0],PI)
   G(0,2.335,11.771,PI,()=>{
      frame(0,0,0,7.673,1.827,.049,.07,gilt,4)
   })
   B(0,.952,11.573,9.463,.879,.259,burgundy,3)
   B(0,1.415,11.563,9.463,.086,.32,teak,2)
   // The side door opens flush onto the raised patio, between two
   // regular dining bays in the broad western plate arch.
   phase(function terraceDoors(){
      G(-4.992,0,.562,-P,()=>{
         for(const s of S){
            B(s*.932,1.482,.029,.128,3.206,.239,teak,2)
            B(s*1.042,1.582,.065,.041,3.166,.184,brass,4)
            G(s*.821,0,-.388,-s*1.571,()=>{
               frame(0,1.27,.009,.799,2.531,.078,.087,red,2)
               pane(0,1.472,.017,.719,1.951)
               B(0,.271,.011,.789,.528,.13,red,2)
               R(.268,.814,.076,.268,1.188,.076,.018,gilt,4)
            })
         }
         B(0,2.589,.021,1.961,.164,.19,teak,2)
         pane(0,3.481,-.056,1.89,1.741)
         for(const s of S){
            pane(s*1.195,2.439,-.078,.551,4.133)
            B(s*1.204,.316,.019,.499,.569,.157,teak,2)
         }
      })
   })
   phase(function marquee(){portal(H,pane,g)})
   phase(function rivetedCeiling(){ceiling(H)})
   phase(function mahoganyBar(){bar(k,H)})
   phase(function diningRoom(){dining(H)})
}
function portal(H,pane,g){
   const {B,F,G,R,panel,frame,sphere}=H
   const left=-4.233,right=4.234
   for(let j=0;j<18;j++){
      const x=left+(right-left)*j/18,u=left+(right-left)*(j+1)/18
      const y=g(x,-30.823),v=g(u,-30.823)
      F([x,y+.003,-30.823],[x,base,-28.725],[u,base,-28.725],[u,v+.003,-30.823],0x978e83,6)
      if(j===0||j===17){
         const q=j?u:x
         F([q,y,-30.823],[q,base,-28.725],[q,y-.219,-28.725],null,stone,6)
      }
   }
   B(0,4.375,-27.545,9.476,2.473,1.399,0x9d743c,6)
   for(let i=-7;i<=7;i++)B(i*.574,4.328,-28.262,.572,2.147,.11,i%2?0xbd4627:0xe3a43e,6)
   B(0,3.138,-28.46,6.714,.197,3.561,teak,2)
   B(0,3.232,-30.192,6.762,.084,.222,bronze,4)
   B(0,3.194,-30.318,6.812,.119,.098,red,2)
   B(0,3.586,-30.096,5.779,.618,.118,forest)
   panel(0,3.586,-30.162,5.737,.671,[4,4,1017,117,5],PI)
   for(const s of S){
      for(let i=0;i<5;i++)sphere(s*(2.955+.106*i),3.362,-30.213,.037,.037,.037,amber,5)
      B(s*3.045,3.044,-28.228,1.998,.169,.968,red,2)
      B(s*3.283,2.672,-28.158,1.795,.492,.307,red,2)
      panel(s*3.293,2.672,-28.32,1.056,.298,[657,321,337,95,9],PI)
      for(const x of [2.206,4.038]){
         B(x*s,1.543,-28.246,.128,3.126,.168,red,2)
         B(x*s,1.503,-28.342,.031,2.99,.029,brass,4)
      }
      G(s*3.933,0,-27.748,s*1.56,()=>{
         frame(0,1.192,0,.956,2.406,.072,.124,red,2)
         pane(0,1.389,.034,.831,1.812)
         B(0,.254,0,.941,.519,.143,red,2)
         R(.284,.91,-.12,.284,1.342,-.12,.02,brass,4)
      })
      B(s*4.486,1.582,-27.858,.754,3.449,.387,teak,2)
      B(s*4.674,4.324,-27.072,.434,2.521,1.508,pewter,6)
      B(s*4.74,.837,-26.716,.393,2.523,1.527,teak,2)
      B(s*4.921,2.418,-26.718,.073,1.051,1.515,steel)
   }
   // Curved display bay projecting under the striped canopy.
   const path=[[-2.202,-28.046],[-2.197,-29.149],[-2.022,-29.557],[-1.671,-29.737],[-.917,-29.737],[.917,-29.737],[1.671,-29.737],[2.022,-29.557],[2.197,-29.149],[2.202,-28.046]]
   for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],d=hypot(x-u,z-v),a=atan2(v-z,x-u)
      G((x+u)*.5,0,(z+v)*.5,a,()=>{
         B(0,.245,.003,d+.009,.651,.103,red,2)
         B(0,.542,.056,d+.011,.058,.085,bronze,4)
         B(0,.021,.031,d+.008,.077,.059,walnut,2)
         B(0,2.559,.048,d+.006,.089,.071,teak,2)
         B(d*.5,1.512,.034,.066,3.089,.069,red,2)
         pane(0,1.814,.014,d,2.486)
         if(j===4||j===6)panel(0,.316,.067,d*.582,.251,[479,342,122,68,9])
      })
   }
   for(let j=-2;j<=2;j++)R(j*1.23,3.036,-29.646,j*1.23,2.997,-29.646,.087,amber,5,10)
   B(0,1.491,-28.532,3.642,.164,.661,walnut,2)
   B(0,1.501,-28.859,3.649,.054,.048,brass,4)
   panel(0,1.657,-29.688,1.85,1.141,[2,129,427,264,5],PI)
   for(let j=-2;j<=2;j++){
      const x=j*.577
      R(x,1.578,-28.574,x,1.863,-28.574,.087,0x538681,8,10,.047)
      for(let i=0;i<8;i++){
         const a=i*2.399,X=x+sin(a)*.139,Y=2.081+.183*cos(a),D=-28.541+cos(a)*.138
         R(x,1.84,-28.562,X,Y,D,.007,forest,0,4)
         sphere(X,Y,D,.053,.039,.052,i%2?bright:linen)
      }
   }
   B(0,1.182,-25.969,4.314,2.684,1.86,teak,2)
   B(0,3.573,-25.948,4.397,2.353,1.934,ox,2)
   B(0,1.617,-24.961,3.568,1.273,.219,brass,4)
   panel(0,1.637,-24.841,3.403,1.196,[9,441,1007,247,0])
   B(0,.531,-24.473,1.279,1.093,.833,walnut,2)
   B(0,1.091,-24.474,1.341,.097,.857,marble,8)
   B(.184,1.157,-24.396,.422,.035,.325,linen,0,.024)
}


function ceiling(H){
   const {B,R,F,G,instances}=H
   // The deck girders have deep painted-red infill bays with narrower
   // riveted plates, bronze returns and darkened web members.
   B(0,4.834,-7.273,9.728,.444,39.421,0x8d3025,3)
   B(0,4.722,-26.677,9.731,.182,1.11,0x68271b,3)
   const heads=[]
   for(let j=0;j<14;j++){
      const z=-26.276+j*2.932
      B(0,4.352,z,9.828,.521,.126,pewter,4)
      B(0,4.086,z,9.907,.118,.342,steel,4)
      B(0,4.613,z,9.882,.093,.324,steel,4)
      for(const s of S){
         B(s*3.041,4.342,z+.094,.346,.418,.072,steel,4)
         B(s*4.475,3.874,z,.325,1.393,.199,steel,4,0,0,-s*.763)
         B(s*4.714,3.445,z,.282,.719,.231,pewter,4)
         for(let i=0;i<10;i++)R(s*(.177+i*.473),4.187,z-.077,s*(.177+i*.473),4.187,z+.077,.029,bronze,4,5)
      }
      if(j%2===0&&j>0)heads.push([0,3.117,z,0])
   }
   for(const t of [-3,-1,1,3]){
      B(t*1.219,4.465,-7.257,.167,.309,38.924,pewter,4)
      B(t*1.219,4.274,-7.253,.221,.117,39.046,steel,4)
   }
   // The radial branches are cast once and instanced along the axis.
   instances('Pershing · chandeliers',heads,({R,lathe,sphere})=>{
      R(0,.129,0,0,.934,0,.021,gilt,4)
      lathe(0,0,0,[[.009,-.21],[.061,-.169],[.033,-.122],[.147,-.069],[.161,.039],[.101,.092],[.035,.124],[.031,.226],[.086,.242],[.029,.297]],brass,4,12)
      for(let i=0;i<8;i++){
         const a=i*PI/4,x=sin(a),z=cos(a)
         R(.065*x,-.04,.065*z,.288*x,-.044,.288*z,.013,gilt,4,5)
         R(.288*x,-.044,.288*z,.437*x,.044,.437*z,.014,gilt,4,5)
         R(.437*x,.044,.437*z,.437*x,.121,.437*z,.019,gilt,4,6)
         R(.437*x,.115,.437*z,.437*x,.174,.437*z,.057,brass,4,8,.041)
         R(.437*x,.169,.437*z,.437*x,.337,.437*z,.094,amber,5,8,.051)
         R(.437*x,.341,.437*z,.437*x,.355,.437*z,.058,gilt,4,7)
      }
   })
}
function bar(k,H){
   const {B,G,R,F,sphere,lathe,panel,frame,instances}=H
   const r=k.rng(20722)
   // Amber island counter, brass rail, paneled return and reflected
   // diamond pattern across the glass behind the bottles.
   B(3.302,.384,-13.922,.941,.875,16.172,cherry,2)
   B(2.731,.627,-13.946,.124,.869,16.326,oak,2)
   for(let j=0;j<14;j++){
      const z=-21.466+j*1.156
      B(2.658,.558,z,.072,.676,.937,walnut,2)
      B(2.613,.584,z,.031,.55,.822,teak,2)
      R(2.642,.176,z,2.365,.186,z,.02,brass,4)
   }
   B(2.989,1.034,-13.958,1.208,.115,16.484,walnut,2)
   B(2.889,1.116,-13.966,1.15,.068,16.475,0x985231,2)
   R(2.357,.175,-22.026,2.357,.175,-5.863,.036,gilt,4)
   R(2.314,1.107,-22.031,2.314,1.107,-5.898,.038,brass,4)
   for(const z of [-22.163,-5.837]){
      B(3.663,.504,z,2.515,1.071,.267,cherry,2)
      B(3.659,1.102,z,2.603,.117,.356,teak,2)
   }
   B(4.522,.634,-13.951,.709,1.556,16.063,teak,2)
   for(const z of [-20.151,-17.116,-14.081,-11.046,-8.011]){
      G(4.653,2.491,z,-P,()=>{
         B(0,0,0,2.994,2.471,.193,walnut,2)
         panel(0,0,.111,2.851,2.341,0xe6dfbc,0,7)
         frame(0,0,.126,2.894,2.399,.042,.041,brass,4)
         for(let i=-6;i<=6;i++)for(const s of S){
            const lo=max(-1.124,(-1.364-i*.321)/.593),hi=min(1.124,(1.364-i*.321)/.593)
            if(hi<=lo)continue
            R(i*.321+lo*.593,lo*s,.136,i*.321+hi*.593,hi*s,.136,.008,bronze,4,4)
         }
         B(0,1.078,.154,2.922,.083,.292,amber,5)
         B(-1.472,0,.187,.089,2.488,.176,teak,2)
         for(const y of [-1.071,-.492,.129]){
            B(0,y,.317,2.964,.059,.411,teak,2)
            B(0,y+.031,.511,2.933,.029,.037,brass,4)
         }
      })
   }
   const bottles=[]
   for(let i=0;i<77;i++){
      const z=-21.552+i*.198
      for(let j=0;j<3;j++){
         if(r()>.826||i%15===0)continue
         const colors=[0xb08134,0x275439,0x72431d,0x38705a,0x462314,0x8e4123,0xb3b591]
         const scale=.787+r()*.364
         bottles.push([4.304,1.464+j*.597,z,0,.97,scale,1,colors[Math.floor(r()*colors.length)]])
      }
   }
   instances('Pershing · back bar',bottles,({R,lathe})=>{
      lathe(0,0,0,[[.046,0],[.057,.022],[.055,.268],[.023,.303],[.023,.397],[.024,.409],[0,.41]],0xffffff,8,7)
      R(0,.082,0,0,.203,0,.057,0xf8ecd6,10,7)
      R(0,.385,0,0,.421,0,.026,0xffffbc,4,7)
   })
   instances('Pershing · swivel stools',stools.map(([x,z,a])=>[x,base,z,a]),({lathe,R})=>{
      lathe(0,0,0,[[.224,-.022],[.239,.035],[.108,.073],[.056,.131],[.044,.628],[.094,.651],[.184,.689],[.233,.701],[.233,.737],[0,.737]],bronze,4,9)
      lathe(0,0,0,[[.208,.733],[.22,.754],[.224,.796],[.177,.811],[0,.818]],ox,3,12)
      for(let i=0;i<8;i++){
         const a=i*PI/4,b=a+PI/4
         R(.189*cos(a),.303,.189*sin(a),.189*cos(b),.303,.189*sin(b),.013,gilt,4,4)
      }
   })
   for(let j=0;j<10;j++){
      let z=-20.823+j*1.535
      B(2.743,1.153,z,.313,.012,.299,linen,0,j*.008)
      R(2.681,1.164,z,2.681,1.313,z,.034,0xc6c9bc,8,8,.044)
      R(2.901,1.162,z+.132,2.901,1.491,z+.132,.019,brass,4)
      R(2.901,1.466,z+.132,2.901,1.583,z+.132,.094,amber,5,8,.04)
   }
}
function dining(H){
   const {B,G,R,panel,instances}=H
   for(const [x,z0,z1] of [[-4.267,-22.543,-.979],[-4.267,1.984,11.472],[4.262,-5.185,11.518]]){
      const z=(z0+z1)*.5,d=z1-z0,a=Math.sign(x)
      B(x,.159,z,.767,.446,d,cherry,2)
      B(x,.418,z,.731,.142,d,burgundy,3)
      B(x+a*.284,.808,z,.174,.892,d-.045,ox,3)
      B(x+a*.29,1.263,z,.224,.066,d+.026,teak,2)
      R(x+a*.194,1.157,z0,x+a*.194,1.157,z1,.023,brass,4)
      const n=Math.floor(d/.486)
      for(let j=0;j<n;j++){
         const p=z0+(j+.5)*d/n
         B(x+a*.193,.809,p,.084,.618,d/n-.018,burgundy,3)
         R(x+a*.152,.833,p,x+a*.145,.833,p,.024,cherry,4,6)
      }
   }
   const seat=chairs.map(([x,z,a],j)=>[x,base,z,a+sin(j*1.189)*.052])
   instances('Pershing · dining chairs',seat,({B,R})=>{
      for(const s of S){
         B(s*.214,.223,.191,.041,.463,.044,walnut,2)
         B(s*.211,.437,-.207,.051,.892,.053,walnut,2,0,-.035)
         R(s*.213,.232,-.193,s*.213,.232,.206,.017,teak,2,5)
      }
      B(0,.411,0,.487,.069,.461,oak,2)
      B(0,.461,0,.45,.067,.431,burgundy,3)
      B(0,.772,-.211,.383,.147,.047,0x743024,3)
      B(0,.86,-.218,.486,.059,.078,teak,2)
      B(0,.674,-.213,.436,.027,.049,bronze,4)
   })
   const leaves=[],settings=[]
   for(let j=0;j<tables.length;j++){
      const [x,z,s]=tables[j]
      leaves.push([x,base,z,s?P:0])
      for(const t of S)settings.push([x+(s?.208*t:0),base+.792,z+(s?0:.209*t),s?t*P:t>0?0:PI])
   }
   instances('Pershing · marble dining tops',leaves,({B,R,lathe})=>{
      lathe(0,0,0,[[.297,-.018],[.327,.031],[.179,.051],[.094,.131],[.079,.625],[.138,.685],[.284,.706]],steel,4,9)
      B(0,.722,0,.823,.076,.837,cherry,2)
      B(0,.767,0,.867,.042,.889,marble,8)
      B(.345,.819,0,.038,.135,.132,walnut,2)
      B(.345,.881,0,.044,.11,.094,linen,0)
   })
   instances('Pershing · place settings',settings,({B,F,R,lathe})=>{
      B(0,.001,.01,.522,.007,.349,linen)
      lathe(0,.006,0,[[.115,0],[.14,.013],[.133,.021],[.095,.012],[0,.011]],0xfdf8eb,8,11)
      F([-.113,.028,.061],[.099,.027,.061],[.036,.179,-.027],null,linen)
      F([.098,.026,.059],[.071,.029,-.064],[.036,.179,-.027],null,0xe7decb)
      F([-.112,.027,.057],[.036,.179,-.027],[-.084,.022,-.078],null,linen)
      for(const s of S)B(s*.171,.01,.013,.014,.009,.218,tin,4)
      B(.186,.01,.027,.018,.009,.195,steel,4)
      R(.216,.008,-.091,.216,.129,-.091,.027,0xbbc6b3,8,7,.032)
      R(-.228,.012,-.095,-.228,.084,-.095,.041,linen,8,8,.043)
      R(-.228,.082,-.095,-.228,.086,-.095,.038,walnut,0,8)
   })
}
})()

