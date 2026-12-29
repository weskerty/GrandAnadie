'use strict'
// NYPL reading rooms above Bryant Park. The lighting, finish studies,
// joinery and engraved plaster are built here in the coordinates of each
// room. Reference photographs and measured proportions in research/roseBooks.md.
;(()=>{
const {abs,sin,cos,PI,atan2,hypot}=Math,S=[-1,1],tau=PI*2
const pewter=0x796042,gilt=0xc59445,brass=0xc78e42,bronze=0x54351c
const oak=0x7e4723,wax=0xab652e,deep=0x381e13,smoke=0x211511,cream=0xedd9b9
function fixturePaint(k,b){
 const {T}=k,m=new T.MeshBasicMaterial({vertexColors:true})
 m.name='Rose · burnished bronze, spun brass and reading oak'
 m.userData.noShadow=m.userData.libraryRoom=m.userData.localOrigin=true
 m.defines={TERRAIN_DEPTH:1}
 const origin=new T.Matrix4().makeRotationY(b.ry)
 origin.setPosition(b.x,(k.height?.(b.x,b.z)||0)+17.27,b.z)
 origin.invert()
 m.customProgramCacheKey=()=> 'SASB-light-1'
 m.onBeforeCompile=q=>{
    q.uniforms.rhAxes={value:origin}
    const head='uniform mat4 rhAxes;varying vec3 rhPlace;varying vec3 rhNorm;varying float rhClass;\n'
    q.vertexShader=head+q.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 deskVertex=vec4(position,1.);
      vec3 deskNormal=normal;
      #ifdef USE_INSTANCING
       deskVertex=instanceMatrix*deskVertex;
       deskNormal=mat3(instanceMatrix)*normal;
      #endif
      rhPlace=(rhAxes*modelMatrix*deskVertex).xyz;
      rhNorm=mat3(rhAxes*modelMatrix)*deskNormal;
      rhClass=uv.x;
    `)
    q.fragmentShader=head+`
      float rhSq(float x){return x*x;}
      float rhSpot(float x){return 1./(1.+x*x);}
      float rhHash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.11369,.13787,.08777));a+=dot(a,a.yzx+19.19);
        return fract((a.x+a.y)*a.z);
      }
      float rhGrain(vec2 p){
         vec2 h=floor(p),u=fract(p);u=u*u*(3.-2.*u);
         return mix(mix(rhHash(h),rhHash(h+vec2(1.,0.)),u.x),
                    mix(rhHash(h+vec2(0.,1.)),rhHash(h+1.),u.x),u.y);
      }
    `+q.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=rhPlace,N=normalize(rhNorm);
      vec3 eye=normalize((rhAxes*vec4(cameraPosition,1.)).xyz-p);
      vec3 r=reflect(-eye,N);
      float ax=abs(p.x),az=abs(p.z+30.);
      float fres=pow(max(0.,1.-abs(dot(eye,N))),3.);
      if(rhClass<.5){
         // Honey maple catches the light along the chair rails. The
         // bent crest and pierced splat deepen in shade under the table.
         vec2 v=abs(N.y)>.56?p.xz:vec2(abs(N.x)>.64?p.z:p.x,p.y);
         float g=rhGrain(v*vec2(73.,4.7)+rhGrain(v*3.1)*1.3);
         float light=.38+.49*smoothstep(.0,.94,p.y)+.22*N.y;
         if(p.y>1.4)light=.64+.37*N.y;
         float rim=rhSpot((abs(r.z)-.8)*11.)*smoothstep(.0,.48,r.y);
         outgoingLight*=vec3(.98,.836,.652)*light*(.68+.44*g);
         outgoingLight+=vec3(.083,.073,.059)*(fres*.63+rim);
      }else if(rhClass<1.5){
         // The polished shades mirror the tall slots of arched glazing,
         // bright tabletop pools, the ceiling rails and the opposite wall.
         float u=abs(r.z),v=abs(r.x);
         float band=.06+.22*rhSpot((r.y+.64)*4.)+.11*rhSpot(r.y*14.);
         float daylight=rhSpot((u-.781)*18.)+.79*rhSpot((u-.988)*43.);
         float lamp=rhSpot((v-.545)*43.)+.58*rhSpot((v-.947)*47.);
         float soft=rhSpot((r.y-.62)*5.)+rhSpot((r.y+.86)*8.);
         float brush=rhGrain(vec2(p.y*310.,(p.z+p.x)*13.));
         outgoingLight*=vec3(.99,.888,.697)*(.767+.305*brush)*(band+.45*daylight+lamp+.36*soft+.27*fres);
         outgoingLight+=vec3(.758,.779,.818)*pow(daylight*.895,3.)+
           vec3(1.27,.893,.462)*pow(lamp*.88,4.)+vec3(.202,.132,.076)*fres;
      }else if(rhClass<2.5){
         outgoingLight=vec3(5.84,3.71,1.889)*(.743+.21*abs(dot(N,eye))-.09*N.y);
      }else if(rhClass<3.5){
         float direct=.51-.36*N.y+.18*N.x+.19*N.z;
         float glow=.63+.43*rhSpot((az-6.21)*.74);
         float bright=pow(max(0.,dot(r,normalize(vec3(.47,-.37,.85)))),8.);
         outgoingLight*=vec3(1.11,.886,.719)*max(.21,direct)*glow;
         outgoingLight+=vec3(.156,.114,.068)*(bright+.19*fres);
      }else if(rhClass<4.5){
         float a=rhGrain(p.xz*3.62)+.51*rhGrain(p.xz*18.);
         float fall=.697+.213*rhSpot((ax-7.239)*2.13);
         outgoingLight*=vec3(.868,.791,.69)*fall*(.84+.22*a)+vec3(.15,.169,.217)*fres;
      }else if(rhClass<5.5){
         // Burnished high points pick up the nearby frosted light.
         vec2 f=p.zy;
         float d=rhGrain(f*38.54)+.27*rhGrain(f*93.6);
         float grain=rhGrain(f*251.6);
         float lith=dot(normalize(vec3(-sign(p.x),1.135,-.711)),N);
         vec3 lamp=normalize(vec3(-sign(p.x)*.498,.791,-.467));
         float source=pow(clamp(dot(r,lamp),0.,1.),6.);
         float edge=rhSpot((r.y-.313)*8.812);
         float reflected=pow(max(0.,dot(N,normalize(lamp+eye))),13.);
         float patina=smoothstep(.539,1.08,d+.122*grain);
         outgoingLight*=vec3(.922,.828,.717)*(.162+.564*max(.0,lith)+.179*N.y+.237*patina);
         outgoingLight+=vec3(.046,.063,.057)*patina*(.58+.41*N.y);
         outgoingLight+=(vec3(.281,.206,.153)*(source+.331*edge+.67*reflected)+vec3(.136,.154,.176)*fres)*(.41+.43*grain);
      }else if(rhClass<6.5){
         vec2 f=vec2(p.x+p.z,p.y*1.122);
         float stain=.82+.346*rhGrain(vec2(49.,2.73)*f+rhGrain(f*1.473));
         float light=rhSpot((p.y-3.042)*1.061)*rhSpot((ax-3.1)*.78);
         outgoingLight*=vec3(.691,.547,.412)*stain*(.396+.233*N.y+.672*light);
         outgoingLight+=vec3(.042,.032,.024)*(fres+.56*rhSpot((r.y-.37)*6.18));
      }else{
         vec2 q=p.zy*5.153;
         float v=.723+.241*rhGrain(q+.718*rhGrain(q*4.7));
         outgoingLight*=vec3(1.816,1.674,1.542)*v*(.924+.317*fres);
      }
      #include <opaque_fragment>
    `)
 }
 return m
}
// The 4-tier bronze rings are open air. Every bulb is separate, with
// darkness above it and a brass cup, and the cables meet high at the cap.
function gasolier({lathe,B,F,R,shape,T,make}){
 const globe=make(new T.SphereGeometry(1,5,3))
 for(let [r,y,n] of [[1.09,0,37],[.82,-.192,28],[.565,-.404,19],[.302,-.592,11]]){
   lathe(0,y,0,[[r-.045,.077],[r+.042,.077],[r+.054,.097],[r+.052,.131],
      [r+.041,.146],[r+.041,.236],[r+.067,.244],[r+.069,.282],[r-.043,.282],[r-.043,.077]],bronze,1,n)
   lathe(0,y,0,[[r+.047,.157],[r+.052,.193],[r+.046,.231]],gilt,1,n)
   for(let j=0;j<n;j++){
      const a=tau*j/n,x=sin(a)*r,z=cos(a)*r
      shape(globe,x,y,z,.065,.082,.065,cream,2)
      B(x,y+.074,z,.086,.043,.089,gilt,1,a)
      B(sin(a)*(r+.058),y+.194,cos(a)*(r+.058),.053,.123,.035,brass,1,a,0,.687)
   }
 }
 for(let j=0;j<6;j++){
   const a=tau*j/6,x=sin(a),z=cos(a)
   R(x*.306,-.368,z*.306,x*1.09,.249,z*1.09,.031,bronze,1,5)
   R(x*1.09,.257,z*1.09,x*.284,4.177,z*.284,.012,bronze,1,4)
   R(x*.277,4.161,z*.277,0,4.74,0,.019,pewter,1,4)
   R(x*.793,-.041,z*.793,.49*x,2.953,.49*z,.008,pewter,1,4)
 }
 lathe(0,0,0,[[0,-.912],[.066,-.872],[.085,-.735],[.153,-.668],[.14,-.568],[.087,-.479],[.059,-.359],[.028,.228]],brass,1,13)
 R(0,.193,0,0,5.76,0,.023,bronze,1,6)
 lathe(0,4.163,0,[[.041,-.173],[.101,-.057],[.322,.005],[.323,.057],[.118,.115],[.04,.29]],bronze,1,15)
 lathe(0,5.363,0,[[.061,-.113],[.145,.037],[.271,.08],[.351,.162],[.356,.488]],gilt,1,15)
}
// Flared rolled rim, darker strip over the inner reflector and stepped
// threaded finial. Only this small template is stored for all 178 lamps.
function readingLamp({lathe,R,B}){
 lathe(0,0,0,[[.107,0],[.119,.007],[.118,.019],[.093,.028],[.082,.045],[.038,.059],[.029,.084],[.017,.096],
   [.017,.289],[.023,.307],[.023,.462],[.036,.474],[.044,.492],[.024,.501],[.023,.536],[.014,.546],[0,.547]],gilt,1,12)
 lathe(0,0,0,[[.203,.238],[.211,.241],[.212,.253],[.201,.256],[.092,.462],[.081,.467],[.075,.49],[.021,.495]],brass,1,22)
 lathe(0,0,0,[[.032,.446],[.195,.25]],cream,2,14)
 lathe(0,0,0,[[.021,.341],[.058,.276],[.06,.25],[.038,.223],[0,.218]],cream,2,10)
 R(.046,.314,0,.046,.208,0,.003,bronze,1,4)
 B(.046,.206,0,.014,.025,.013,gilt,1)
 B(0,.043,.062,.042,.022,.037,smoke,0)
}
// Actual reading chairs have an open back on either side of the splat.
// The small changing rail widths are the outline, not a painted texture.
function chair({B,F}){
 const C=0x8b4926
 B(0,.449,0,.459,.061,.454,C)
 B(0,.402,0,.456,.038,.417,0x694222)
 for(const s of S){
    B(-.164,.207,.18*s,.046,.408,.044,C,0,.0,s*.068,.04)
    B(.189,.424,.188*s,.042,.831,.047,C,0,s*.023,-s*.032,-.031)
    B(.023,.268,.178*s,.363,.032,.043,0x6e4029)
 }
 // Curved top rail with rounded shoulders, in five physical facets.
 for(let t=-3;t<3;t++){
    const u=t/3,v=(t+1)/3
    const A=.283-.065*u*u,B=.283-.065*v*v
    const l=.968-.076*u**4,h=.968-.076*v**4
    const pt=(u,x,y)=>[x,y,.226*u]
    F(pt(u,A,l-.079),pt(u,A,l),pt(v,B,h),pt(v,B,h-.079),C)
    F(pt(v,B-.043,h-.079),pt(v,B-.043,h),pt(u,A-.043,l),pt(u,A-.043,l-.079),C)
    F(pt(u,A,l),pt(u,A-.043,l),pt(v,B-.043,h),pt(v,B,h),0xa16138)
    F(pt(v,B,h-.079),pt(v,B-.043,h-.079),pt(u,A-.043,l-.079),pt(u,A,l-.079),C)
 }
 for(const s of S)B(.215,.817,s*.196,.046,.145,.049,C,0,s*.276,s*.064,-.249)
 const rib=[[.195,.45,.074],[.201,.621,.052],[.243,.827,.084],[.258,.919,.112]]
 for(let j=1;j<rib.length;j++){
    const [x,y,w]=rib[j-1],[X,Y,W]=rib[j]
    F([x,y,-w],[X,Y,-W],[X,Y,W],[x,y,w],C)
    F([x-.033,y,w],[X-.033,Y,W],[X-.033,Y,-W],[x-.033,y,-w],C)
    for(const s of S){
       let a=[[x-.033,y,w*s],[x,y,w*s],[X,Y,W*s],[X-.033,Y,W*s]]
       if(s<0)a.reverse()
       F(...a,0x743819)
    }
 }
}

// Painted details occupy repeated moldings on top of stepped physical
// coffers. A single tile contains the rosette, vent, ribbon, curled
// acanthus, egg-and-dart band, carved rail and dentil courses.
function ornament(k){
 const t=k.tex(1024,768,c=>{
   const tau=PI*2
   const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   function oval(x,y,w,h,a,color){
      c.beginPath();c.ellipse(x,y,w,h,a,0,tau)
      c.fillStyle=color;c.fill()
   }
   function foliate(x,y,r){
      c.save();c.translate(x,y);c.scale(r,r)
      oval(-3,5,79,79,0,'#120907')
      for(let j=0;j<4;j++){
        c.rotate(PI/2)
        oval(6,53,35,52,.09,'#190c06')
        oval(0,51,33,52,0,'#8a5029')
        oval(-2,49,32,51,.027,'#d69649')
        oval(-4,50,27,47,.024,'#67381c')
        oval(2,48,23,38,-.04,'#b67735')
        oval(6,55,15,29,.15,'#dd9c46')
        oval(19,63,3,21,.15,'#ffdd87')
        oval(-27,43,2,27,.022,'#f5c579')
        c.save()
        c.rotate(PI/4)
        for(let u=-1;u<=1;u++){
           oval(11*u,42+6*abs(u),7,34,.21*u,'#714620')
           oval(11*u-2,42+5*abs(u),4,29,.22*u,'#bb904c')
           oval(11*u-1,62,2,12,.21*u,'#f6d790')
        }
        c.restore()
      }
      for(let j=0;j<12;j++){
        c.rotate(PI/6)
        oval(-3,25,9,17,-.23,'#482716');oval(0,25,6,13,-.22,'#ffcb75')
      }
      oval(0,0,19,19,0,'#5a3017');oval(-3,-3,13,13,0,'#e6af5c');oval(-5,-6,6,5,.56,'#ffe8ac')
      c.restore()
   }
   function rect(x,y,w,h,tone){
      for(let [u,C] of [[0,'#18100d'],[5,'#c38c51'],[9,'#4c2c19'],[15,'#7c4c2a'],[22,'#d49e69'],[26,tone]]){
        block(x+u,y+u,w-2*u,h-2*u,C)
      }
   }
   function roundel(x,y,r){
      oval(x,y,r,r,0,'#29130a')
      oval(x-5,y-6,r-7,r-8,0,'#bc863e')
      oval(x,y,r-17,r-17,0,'#482410')
      oval(x-1,y-1,r-23,r-23,0,'#715132')
      oval(x-7,y-5,r-31,r-31,0,'#936b40')
      oval(x,y,r-37,r-37,0,'#5d432d')
   }
   block(0,0,1024,768,'#321911')
   rect(0,0,256,256,'#251810')
   foliate(128,128,.884)
   rect(256,0,256,256,'#4b2c1b');roundel(384,128,102)
   c.save();c.translate(384,128);c.rotate(PI/4)
   oval(0,0,71,71,0,'#110e0c');c.clip()
   for(let i=-72;i<74;i+=14){
      block(-95,i,190,3,'#926139');block(i,-95,3,190,'#946137')
      block(-95,i,190,1,'#c7884b');block(i,-95,1,190,'#ba8a58')
   }
   c.restore()
   rect(512,0,256,256,'#4f2a18');roundel(640,128,107);foliate(640,128,.59)
   rect(768,0,256,256,'#99652d')
   for(let i=0;i<7;i++)for(let j=0;j<7;j++){
      const x=805+i*30,y=38+j*30
      oval(x,y,13,9,.7,'#633718');oval(x-1,y,9,4,.7,'#e8b06a')
   }
   rect(0,256,1024,256,'#49311e')
   for(let s of S){
      c.save();c.translate(512,384);c.scale(s,1)
      for(let j=0;j<2;j++){
         c.save();c.translate(130+j*215,j?-16:0);c.scale(1,j?-1:1)
         for(const [dy,w,color] of [[5,18,'#22140f'],[1,11,'#895429'],[-2,5,'#e8b96c']]){
           c.beginPath();c.moveTo(-109,55+dy);c.bezierCurveTo(-41,18+dy,-84,-119+dy,76,-47+dy)
           c.bezierCurveTo(142,-17+dy,66,78+dy,14,24+dy);c.bezierCurveTo(2,8+dy,44,-26+dy,43,6+dy)
           c.strokeStyle=color;c.lineWidth=w;c.stroke()
         }
         for(let i=0;i<6;i++){
            const x=-66+i*24,y=57-12*sin(i*.74)
            oval(x,y,12,42,-1.01,'#27150b')
            oval(x-3,y-4,10,38,-1.05,'#a1713b')
            oval(x-4,y-6,4,36,-.98,'#49311e')
            oval(x-6,y-13,3,24,-1.09,'#d3a054')
         }
         c.restore()
      }
      c.restore()
   }
   roundel(512,384,91);foliate(512,384,.562)
   for(let i=0;i<8;i++)foliate(i*128+64,576,.527)
   for(let i=0;i<21;i++){
      const x=25+i*48.5
      oval(x+3,678,16,25,.32,'#1e0f09')
      oval(x,672,15,26,.32,'#975627')
      oval(x-4,667,10,22,.29,'#d29953')
      oval(x-5,664,5,18,.28,'#e6bc81')
      oval(x+19,681,2,17,.372,'#a77645')
   }
   block(0,704,1024,64,'#76624d')
   for(let j=0;j<16;j++){
      const x=j*64
      block(x,706,49,47,'#382b1f')
      block(x+2,714,46,36,'#bba58a')
      block(x+2,745,46,7,'#e4cfaf')
      block(x+2,714,8,35,'#d5c1a7')
      block(x,754,64,7,'#877868')
   }
 },true)
 t.anisotropy=8
 return t
}
function emboss(k,atlas){
 const T=k.T,m=new T.MeshBasicMaterial({map:atlas})
 m.name='Rose · modeled plaster relief and bronze grilles'
 m.defines={TERRAIN_DEPTH:1}
 m.userData.noShadow=m.userData.libraryRoom=m.userData.localOrigin=true
 m.customProgramCacheKey=()=> 'SASB-relief'
 m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 toLight=vec2(-1.52,2.01)/vec2(1024.,768.);
      float grain=texture2D(map,clamp(vMapUv+toLight,.001,.999)).r;
      float shadow=texture2D(map,clamp(vMapUv-toLight,.001,.999)).r;
      float slope=clamp(grain-shadow,-.4,.6);
      outgoingLight*=vec3(.913,.815,.737)*(.79+1.86*slope);
      outgoingLight+=vec3(.353,.176,.061)*smoothstep(.04,.51,slope);
      #include <opaque_fragment>
   `)
 }
 return m
}
const rosette=[1,1,254,254],grille=[257,1,254,254],roundel=[513,1,254,254],quilt=[769,1,254,254]
const folio=[1,257,1022,254],beads=[1,513,1022,126],braid=[1,641,1022,62],dentils=[1,705,1022,62]
function ceiling({B,F,G},face,panel,catalog=false){
 const X=(catalog?7.766:8.984),Z=(catalog?3.876:4.38)
 const Y=15.783
 function tile(x,z,y,w,h,name,side=false){
    let a=[[x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y,z+h/2],[x-w/2,y,z+h/2]]
    if(side)a.push(a.shift())
    F(...a,name)
 }
 function rim(h,t,offset,thick,col){
   const u=X+offset,v=Z+offset
   for(const s of S){
     B(0,Y-h+t*.5,s*v,2*u+thick,t,thick,col,3)
     B(s*u,Y-h+t*.5,0,thick,t,v*2-thick-.005,col,3)
   }
 }
 function strip(offset,cross,h,count,sideCount,img){
    const u=X+offset,v=Z+offset
    for(const s of S){
       const w=(2*u-cross)/count,d=(2*v-cross)/sideCount
       for(let j=0;j<count;j++)tile(((j+.5)/count-.5)*(2*u-cross),s*v,Y-h,w+.0002,cross,img)
       for(let j=0;j<sideCount;j++)tile(s*u,((j+.5)/sideCount-.5)*(2*v-cross),Y-h,cross,d+.0002,img,true)
       for(const t of S)tile(s*u,t*v,Y-h-.002,cross,cross,cross>.64?grille:rosette)
    }
 }
 face(0,Y-.05,0,X*2+.14,Z*2+.14,panel,0,PI/2)
 // The painted fields are notched at each corner. Deep cast ventilation
 // grilles and clustered rosettes sit under the reveal.
 for(const sx of S)for(const sz of S){
    const x=sx*(X-.396),z=sz*(Z-.396)
    B(x,Y-.144,z,1.137,.214,1.137,deep,3)
    tile(x,z,Y-.259,1.105,1.105,grille)
    B(x,Y-.229,z-sz*.554,1.208,.094,.084,gilt,3)
    B(x-sx*.556,Y-.23,z,.103,.101,1.023,gilt,3)
 }
 rim(.264,.197,.066,.157,bronze)
 rim(.295,.143,.192,.09,gilt)
 strip(.351,.24,.215,5,2,braid)
 rim(.257,.209,.502,.077,bronze)
 rim(.202,.129,.975,.861,smoke)
 strip(.975,.861,.211,6,2,folio)
 rim(.239,.146,1.443,.071,gilt)
 rim(.288,.271,1.588,.226,deep)
 strip(1.593,.212,.296,7,3,braid)
 rim(.369,.217,1.77,.126,gilt)
 rim(.472,.28,1.921,.185,bronze)
 rim(.402,.31,2.358,.688,smoke)
 strip(2.358,.674,.409,5,2,beads)
 rim(.521,.312,2.776,.156,gilt)
 rim(.633,.441,2.961,.214,deep)
 strip(2.961,.204,.642,7,3,braid)
 rim(.512,.409,3.712,1.266,bronze)
 strip(3.712,1.237,.524,6,3,folio)
 rim(.652,.398,4.401,.152,bronze)
 rim(.681,.46,4.507,.062,gilt)
 // Shared high-relief golden beams between the three painted fields.
 // A curving cartouche sits over the middle of each long return.
 for(const s of S){
    const z=s*(Z+.979)
    B(0,Y-.318,z,.983,.264,.991,bronze,3)
    tile(0,z,Y-.458,.941,.943,roundel)
    for(const t of S)tile(t*1.357,z,Y-.332,1.722,.416,braid)
    if(catalog)continue
    const x=s*14.195
    B(x,Y-.333,0,1.286,.381,17.779,deep,3)
    for(let t of S)B(x+t*.648,Y-.366,0,.084,.536,17.761,gilt,3)
    tile(x,0,Y-.54,1.228,1.24,rosette)
    for(let t of S){
       for(let j=0;j<5;j++)tile(x,t*(1.319+j*1.379),Y-.541,1.231,1.371,quilt)
       tile(x,t*8.161,Y-.547,1.226,1.207,roundel)
       B(x,Y-.477,t*7.558,1.192,.443,.102,gilt,3)
       B(x,Y-.484,t*.629,1.188,.392,.104,gilt,3)
    }
    B(s*14.981,Y-.401,0,.114,.552,17.686,bronze,3)
 }
 const len=catalog?24.521:30.11,r=catalog?9.271:10.0,l=catalog?1.267:1.972
 for(let s of S){
    for(let j=0;j<12;j++){
       const x=((j+.5)/12-.5)*len
       B(x,Y-.245,s*r,len/12-.016,.359,l,deep,3)
       tile(x,s*r,Y-.434,len/12-.111,l-.094,j%3?roundel:quilt)
       B(x-len/24+.019,Y-.353,s*r,.096,.649,l+.035,bronze,3)
    }
    B(0,Y-.46,s*(r+l/2+.148),len-.009,.447,.303,bronze,3)
    for(let j=0;j<5;j++)tile((j-2)*len/5,s*(r+l/2+.149),Y-.695,len/5-.009,.292,braid)
 }
}

// Sixteen additional readers occupy the aisle halves of staggered
// tables. Both the animated person and open book resolve this exact seat.
const readers=[]
for(const s of S)for(let [j,t,side,row] of [
  [1,-1,-1,4],[2,-1,-1,2],[4,-1,1,1],[4,1,-1,3],
  [5,1,1,3],[7,-1,-1,2],[8,1,-1,4],[9,1,-1,2]
]){
  const dir=s*side
  readers.push([s*(8.44+3.73*j)+dir*.929,-30+5.52*t+(row-2.5)*1.127,dir])
}
// LOD close lamps and seats are relatively low in the sight line.
// Assemble them by north/south ranges. The delivery desk and end walls
// then hide the distant opposite readers before any vertex work.
const rowsByGroup=new WeakMap()
function prepare(group,x,z,y){
   const items=rowsByGroup.get(group)
   if(!items)return
   const near=y>15&&y<34.98&&abs(x)<47.1&&z> -43.78&&z<16.75
   for(let j=0;j<items.length;j++){
      const {mesh,section}=items[j]
      let visible=near
      if(visible){
         if(section===3)visible=z> -24.53||abs(x)<9.59
         else if(section===0)visible=z< -12.4||abs(x)<7.1&&z< -2.96
         else visible=z< -13.27&&(abs(z+30)>7.56||x*section> -6.8||abs(z+30)<2.17&&abs(x)<12)
      }
      mesh.visible=visible
   }
}
function make(k,b,tools){
 const {cache,face,panel,box,trim,stone}=tools
 const fixtures=cache.rhMetal ||= fixturePaint(k,b)
 const print=cache.rhEmboss ||= emboss(k,ornament(k))
 const A=PlazaLobby.kit(k,b,cache,0,print.map,(k,b,S,room,t)=>t?print:fixtures)
 const {B,F,G,instances}=A
 const chairs=[],lamps=[],pendants=[]
 const queue=k.phases||((...f)=>f.forEach(x=>x()))
 function instance(label,positions,draw,section){
    if(!positions.length)return
    instances(label,positions,draw)
    const m=k.parent.children.at(-1)
    m.name='NYPL · '+label
    let rows=rowsByGroup.get(k.parent)
    if(!rows)rowsByGroup.set(k.parent,rows=[])
    rows.push({mesh:m,section})
 }
 function furniture(){
   for(let sign of S){
      queue(function bentwoodChairs(){
         instance('Pierced back reading chairs',chairs.filter(p=>p[0]*sign>0),chair,sign)
      })
      queue(function brassShades(){
         instance('Spun brass reading lamps',lamps.filter(p=>p[0]*sign>0),readingLamp,sign)
      })
   }
   queue(function chandelierRings(){
      instance('Rose · 18 tiered chandeliers',pendants,gasolier,0)
      glow(k,cache,pendants)
      rowsByGroup.get(k.parent).push({mesh:k.parent.children.at(-1),section:0})
   })
 }
 function catalog(){
    const here=[]
    for(let s of S)for(let t of S)here.push([s*5.343,9.553,t*5.833,0,1,1.039,1])
    instance('Catalog · four bronze chandeliers',here,gasolier,3)
    glow(k,cache,here)
    rowsByGroup.get(k.parent).push({mesh:k.parent.children.at(-1),section:3})
    const seats=[]
    for(let j=0;j<6;j++)for(let t=-1;t<2;t++)seats.push([-5.889+t*1.301,.8665,-8.536+j*1.961+3.91,t*1.11])
    instance('Catalog · lamps',seats,readingLamp,3)
    G(0,0,0,PI/2,()=>ceiling(A,face,panel,true))
 }
 function deskLamps(x,z){
   for(let i=0;i<4;i++)lamps.push([x,.8625,z+(i-1.5)*1.693,(i+1)*.722])
   // Recessed round ports appear between lamp bases. A few associated
   // studs share this template, while every table retains its own finish.
   for(let i=-1;i<=1;i++){
      const Z=z+i*1.693
      tools.rod(x,.8626,Z,x,.866,Z,.067,0x392b19,trim,12)
      tools.rod(x,.8659,Z,x,.868,Z,.056,0x151311,trim,10)
      for(let t of S)box(x+.019*t,.869,Z,.018,.003,.056,bronze,trim)
   }
   for(let t of S){
      box(x,.824,z+t*3.517,1.103,.043,.018,0x744121,trim)
      box(x,.814,z+t*3.531,.151,.037,.014,bronze,trim)
      box(x,.814,z+t*3.54,.134,.021,.006,gilt,trim)
      box(x,.814,z+t*3.544,.089,.005,.004,deep,trim)
   }
 }
 function seated(X,Z,s,c){
   chairs.push([X,0,Z,s>0?0:PI,1,1,1,c===0x663b1e?0xe4c8af:0xffead8])
 }
 function hasReader(x,z,s){
   for(let i=0;i<readers.length;i++){
      const a=readers[i]
      if(a[2]===s&&abs(a[0]-x)<.151&&abs(a[1]-z-30)<.07)return true
   }
   return false
 }
 function ceilingBays(){
   for(let j=-1;j<=1;j++)queue(function plasterCeiling(){
      G(j*30.117,0,0,0,()=>ceiling(A,face,panel))
   })
   queue(function ceilingDentils(){
   for(let s of S){
      for(let j=-4;j<=4;j++)pendants.push([j*9.81,9.367,s*6.76,.217*j,1.044,1.074,1.044])
      for(let n=0;n<15;n++){
         const x=6.024*(n-7)
         G(x,0,s*11.254,s===1?PI:0,()=>{
            A.panel(0,14.829,.308,6.024,.272,dentils)
            A.panel(0,15.096,.339,6.024,.169,dentils)
         })
      }
      box(0,14.98,s*11.209,90.413,.078,1.066,0xdecab0,stone)
      box(0,15.252,s*11.27,90.477,.145,.915,0xd5bf9a,stone)
      G(45.13*s,0,0,-s*PI/2,()=>{
         for(let t=-2;t<=2;t++)A.panel(t*4.298,14.623,.513,4.298,.178,dentils)
         box(0,15.069,.308,22.608,.172,.748,0xb69e7f,stone)
      })
   }
   })
 }
 function door(){
   const {box,trim,stone}=tools
   // Dark central doorway set inside a pale lintel and walnut pediment.
   // Keep the entire contour behind the corridor at local x ±44.49.
   for(let s of S){
      box(s*1.05,2.04,.614,2.061,3.881,.163,0x2c211d,trim)
      for(let y of [.591,1.682,3.138]){
         box(s*1.05,y,.712,1.894,y===3.138?1.363:.929,.069,0x5e331b,trim)
         box(s*1.05,y,.758,1.683,y===3.138?1.215:.758,.035,deep,trim)
      }
      box(s*2.267,2.14,.681,.267,4.268,.363,0xf4e2be,stone)
      box(s*2.469,2.238,.667,.162,4.539,.337,0x422515,trim)
      box(s*2.725,2.276,.476,.263,4.581,.411,oak,trim)
      for(let a of [-1,1])box(s*2.694+a*.079,2.23,.69,.027,4.262,.051,0xb6793e,trim)
      box(s*2.669,4.442,.678,.613,.214,.471,oak,trim)
      box(s*1.373,5.694,.667,2.922,.239,.761,0x613119,trim,0,0,-s*.275)
      box(s*1.377,5.818,.874,2.974,.064,.414,0xa06332,trim,0,0,-s*.275)
      box(2.953*s,7.602,.235,.093,4.109,.481,0xd6c09e,stone)
   }
   F([-2.684,5.278,.697],[2.684,5.278,.697],[0,5.963,.697],null,0x4f2918)
   box(0,4.004,.717,4.675,.236,.317,cream,stone)
   box(0,5.307,.531,5.949,.291,.991,0x502b1b,trim)
   box(0,5.172,.667,5.861,.094,.811,0xad7841,trim)
   box(0,5.417,.584,6.052,.131,.751,0x9a5a28,trim)
   tools.arch(0,9.67,.439,2.936,3.012,.091,.198,0xb5a693)
   tools.arch(0,9.668,.471,3.31,3.393,.105,.226,0xd8c1a4)
 }
 return {catalog,deskLamps,seated,hasReader,ceilingBays,furniture,door}
}

// A hazy, distant curtain-wall study. Sample in the direction of the
// sight line past the masonry, so the view drifts behind the foreground
// glazing during a walk. The far court is intentionally schematic.
function windows(k,b){
 const {T}=k
 const t=k.tex(896,448,(c,w,h)=>{
    const r=k.rng(1813)
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#91b6da');sky.addColorStop(.44,'#d4e6f4');sky.addColorStop(1,'#f6e8dc')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let row=0;row<2;row++){
       let x=0,j=0
       while(x<w){
          const a=row?68+r()*88:48+r()*48,h0=row?157+r()*181:r()*153
          const light=(j+row)%2,dy=row?16:10
          const dx=light?12:9
          c.fillStyle=light?'#c8c6ba':row?'#95a8ba':'#93aac5'
          c.fillRect(x,h0,a,h)
          c.fillStyle='#d6dfdb'
          if(r()<.66)c.fillRect(x+13,h0-16,a*.54,17)
          c.fillRect(x,h0,a,3)
          const pane=light?'#698296':'#627c95'
          for(let y=h0+5;y<h;y+=dy){
            c.fillStyle=light?'#8e9fa8':'#71849a';c.fillRect(x,y-3,a,2)
            for(let X=x+3;X<x+a-6;X+=dx){
               c.fillStyle=r()<.12?'#9dadb2':pane;c.fillRect(X,y,dx-3,dy-6)
               if(r()<.21){c.fillStyle='#cdcbbd';c.fillRect(X,y,dx-3,dy*.26)}
            }
          }
          c.fillStyle='#e1e1d9';c.fillRect(x,h0,3,h)
          c.fillStyle='#edf5ff4e';c.fillRect(x+a*.64,h0,a*.36,h)
          x+=a+.6;j++
       }
    }
    const fog=c.createLinearGradient(0,0,0,h)
    fog.addColorStop(0,'#e7f6ffaf');fog.addColorStop(.46,'#eff3fb63');fog.addColorStop(1,'#feefda19')
    c.fillStyle=fog;c.fillRect(0,0,w,h)
 },true)
 t.wrapS=T.RepeatWrapping
 const m=new T.MeshBasicMaterial({map:t,color:0xffffff})
 m.name='Rose · court daylight'
 m.userData.noShadow=m.userData.libraryRoom=m.userData.localOrigin=true
 m.defines={TERRAIN_DEPTH:1}
 const origin=new T.Matrix4().makeRotationY(b.ry)
 origin.setPosition(b.x,(k.height?.(b.x,b.z)||0)+17.27,b.z)
 origin.invert()
 m.customProgramCacheKey=()=> 'SASB-daylight'
 m.onBeforeCompile=s=>{
    const head='uniform mat4 courtAxes;varying vec3 rhWindow;\n'
    s.uniforms.courtAxes={value:origin}
    s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       rhWindow=(courtAxes*modelMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader=head+s.fragmentShader.replace('#include <map_fragment>',`
       vec3 p=rhWindow;
       vec3 sight=normalize(p-(courtAxes*vec4(cameraPosition,1.)).xyz);
       bool longSide=p.z< -17.;
       float U=longSide?p.x:p.z;
       float side=longSide?sight.z:sight.x;
       float angular=atan(longSide?sight.x:sight.z,max(.07,abs(side)));
       vec2 courtUv=vec2(.41+sign(side)*.14+U*.0061+angular*.301,.209+.0141*p.y+.352*sight.y);
       vec3 distanceTone=texture2D(map,courtUv).rgb;
       float glare=1.-smoothstep(0.,.57,abs(side));
       float edge=1.-smoothstep(.0,.08,min(vMapUv.x,1.-vMapUv.x));
       float streak=.055*sin(14.*U+6.1*p.y);
       diffuseColor.rgb*=distanceTone*vec3(1.98,2.04,2.246)*(1.-.226*edge);
       diffuseColor.rgb+=vec3(.163,.181,.229)*(.72+glare*.58+streak);
    `)
 }
 return m
}
// Keep the shared shader callbacks outside the lifetime of the current
// instanced mesh. Its disposal listener must not pin the library on exit.
function glowMaterial(k,cache){
 const {T}=k
 let mat=cache.ringLight
 if(!mat){
    const t=k.tex(96,96,c=>{
      const g=c.createRadialGradient(48,48,0,48,48,48)
      g.addColorStop(0,'rgba(255,185,99,.226)')
      g.addColorStop(.298,'rgba(255,194,111,.173)')
      g.addColorStop(.51,'rgba(255,173,89,.056)')
      g.addColorStop(.70,'rgba(255,160,63,.019)')
      g.addColorStop(1,'rgba(255,176,64,0)')
      c.fillStyle=g;c.fillRect(0,0,96,96)
    },true)
    mat=cache.ringLight=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    mat.name='Rose · chandelier halation'
    mat.userData.libraryRoom=mat.userData.noShadow=true
    mat.customProgramCacheKey=()=> 'SASB-halation'
    mat.onBeforeCompile=s=>{
       s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
          vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          mvPosition.xyz+=vec3(position.xy,1.33);
          gl_Position=projectionMatrix*mvPosition;
       `)
    }
 }
 return mat
}
function glow(k,cache,poses){
 const {T}=k,mat=glowMaterial(k,cache)
 const g=new T.PlaneGeometry(5.069,4.748)
 const m=new T.InstancedMesh(g,mat,poses.length),a=new T.Matrix4()
 m.name='NYPL · brass light scatter'
 m.matrixAutoUpdate=false;m.matrix.copy(k.frame())
 for(let j=0;j<poses.length;j++){
    const [x,y,z]=poses[j]
    m.setMatrixAt(j,a.makeTranslation(x,y-.136,z))
 }
 m.computeBoundingSphere()
 g.addEventListener('dispose',()=>m.dispose())
 k.parent.add(m)
}


// The six standing candelabra line the opposite marble faces of the
// lobby. The center is kept open from the portico through the west arch.
const lobbyLamps=[]
for(const s of S)for(const [x,z] of [[2.677,34.047],[8.172,33.987],[4.403,24.991]])
 lobbyLamps.push([s*x,4.61,z,s*.278])
const landingLamps=[]
for(const s of S)for(const z of [11.062,15.122])landingLamps.push([s*2.916,17.27,z,-s*.271,.817,.879,.817])
function block(x,z){
   if(z>23.95&&z<35.24){
      const a=abs(x)
      if(abs(a-5.395)<.593&&(abs(z-29.49)<.486||abs(z-35.01)<.53))return true
      if(abs(a-4.13)<1.127&&abs(z-34.872)<.47)return true
      if(abs(a-2.039)<.521&&abs(z-35.361)<.42)return true
      for(const [X,,Z] of lobbyLamps)if((x-X)**2+(z-Z)**2<.3025)return true
   }
   if(z>10&&z<16&&abs(abs(x)-2.916)<.527&&abs(z-13.092)>1.542)return true
   return false
}
function standard({R,B,F,lathe,make,shape,T}){
 const V=0xe4d8c4
 B(0,.123,0,.647,.246,.647,V,4)
 B(0,.281,0,.563,.085,.563,0xbfae96,4)
 lathe(0,0,0,[[.319,.297],[.34,.363],[.281,.411],[.258,.499],[.234,.523],[.229,.848],[.247,.879],[.258,.981],[.212,1.184],[.138,1.27],[.169,1.337],[.117,1.39],[.089,2.872],[.123,2.897],[.151,3.067]],V,4,12)
 for(let j=0;j<4;j++){
    const a=PI*.5*j+PI/4,x=sin(a),z=cos(a)
    R(.217*x,.311,.217*z,.131*x,1.169,.131*z,.072,0xd7ccb5,4,6,.053)
    B(.17*x,.649,.17*z,.093,.426,.054,0x9d8d7b,4,a)
    B(.178*x,.664,.178*z,.061,.371,.077,cream,4,a)
 }
 lathe(0,0,0,[[.139,2.841],[.14,2.942],[.213,2.983],[.265,3.031],[.299,3.098],[.281,3.169],
     [.319,3.206],[.198,3.226],[.127,3.309],[.114,3.522],[.147,3.597],[.077,3.702],[.046,3.862]],pewter,1,16)
 const bead=make(new T.SphereGeometry(1,7,4))
 for(const [n,r,h] of [[12,.519,3.417],[7,.287,3.619],[1,0,3.857]]){
   for(let j=0;j<n;j++){
      const a=j*tau/n+.213*n,x=sin(a)*r,z=cos(a)*r
      if(r>0){
         R(x*.416,h-.226,z*.416,x*.783,h-.357,z*.783,.035,pewter,1,6)
         R(x*.783,h-.357,z*.783,x,h-.256,z,.028,gilt,1,6)
         R(x,h-.256,z,x,h-.066,z,.025,pewter,1,6)
         shape(bead,x*.768,h-.334,z*.768,.067,.078,.067,gilt,1)
      }
      R(x,h-.118,z,x,h-.051,z,.057,brass,1,8,.091)
      R(x,h-.05,z,x,h+.036,z,.062,bronze,1,8,.041)
      R(x,h+.031,z,x,h+.302,z,.035,cream,2,8)
      R(x,h+.285,z,x,h+.321,z,.042,brass,1,7)
      shape(bead,x,h+.403,z,.049,.088,.049,cream,2)
   }
 }
}
// The amber glow is a narrow envelope local to each lamp cluster. The
// polished floor receives a separate, view-dependent reflection below.
function hallLightMaterial(k,cache){
 const {T}=k
 let mat=cache.astorGlow
 if(!mat){
    const t=k.tex(96,96,c=>{
       const r=c.createRadialGradient(48,48,0,48,48,48)
       r.addColorStop(0,'rgba(255,205,150,.541)')
       r.addColorStop(.15,'rgba(255,190,103,.391)')
       r.addColorStop(.37,'rgba(255,158,66,.127)')
       r.addColorStop(.68,'rgba(255,151,47,.044)')
       r.addColorStop(1,'rgba(255,167,83,0)')
       c.fillStyle=r;c.fillRect(0,0,96,96)
    },true)
    mat=cache.astorGlow=new T.MeshBasicMaterial({map:t,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
    mat.name='Astor Hall · candlelight'
    mat.userData.noShadow=mat.userData.libraryRoom=true
    mat.customProgramCacheKey=()=> 'SASB-astor-glow'
    mat.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
       vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
       mvPosition.xyz+=vec3(position.xy,.497);
       gl_Position=projectionMatrix*mvPosition;
    `)
 }
 return mat
}
function hallLight(k,cache,lights){
 const {T}=k,mat=hallLightMaterial(k,cache)
 const g=new T.PlaneGeometry(3.672,3.275)
 const m=new T.InstancedMesh(g,mat,lights.length),M=new T.Matrix4()
 m.name='NYPL · candle light'
 m.matrixAutoUpdate=false;m.matrix.copy(k.frame())
 for(const [i,[x,y,z,,w,h]] of lights.entries())m.setMatrixAt(i,M.makeTranslation(x,y+3.852*(h||1),z))
 m.computeBoundingSphere()
 g.addEventListener('dispose',()=>m.dispose())
 k.parent.add(m)
}
function alabaster(k){
 const t=k.tex(768,384,c=>{
   const base='#ccbda6',gleam='#fff5e0',low='#8c775f',line='#a18e78',cream='#e5d6bd'
   const B=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,a,f)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=f;c.fill()}
   function flower(x,y,d){
      c.save();c.translate(x,y);c.scale(d,d)
      oval(0,5,76,76,0,low)
      for(let j=0;j<9;j++){
         c.rotate(tau/9)
         oval(2,48,17,39,.056,line)
         oval(0,46,15,38,.019,cream)
         oval(4,47,8,31,.032,base)
         oval(-6,47,3,28,.031,gleam)
         oval(4,52,2,21,.012,low)
      }
      oval(1,1,16,16,0,line);oval(-2,-1,14,12,0,gleam);oval(0,0,9,11,0,base)
      c.restore()
   }
   B(0,0,768,384,base)
   for(const [w,f] of [[0,line],[7,gleam],[12,low],[18,base],[25,cream],[32,line],[35,gleam],[41,base]]){
      B(w,w,256-2*w,256-2*w,f)
      B(w+256,w,512-2*w,256-2*w,f)
   }
   flower(128,128,.998)
   for(const s of S){
      c.save();c.translate(512,128);c.scale(s,1)
      for(let j=0;j<12;j++){
        const t=j*15,x=24+t,y=53*sin(j*.341)-56
        oval(x+3,y+5,7,28,-.8,low);oval(x,y,7,27,-.81,cream)
        oval(x-2,y,3,25,-.78,gleam);oval(x+11,y+17,8,21,.53,line)
        oval(x+12,y+15,7,22,.55,cream)
      }
      c.restore()
   }
   flower(512,100,.616)
   for(let t of [256,288,352])for(const [i,f] of [[0,low],[4,gleam],[8,base],[13,line],[17,cream]])B(0,t+i,768,5,f)
   for(let j=0;j<24;j++){
      const x=16+j*32
      oval(x+2,323,13,26,.27,low);oval(x,322,12,24,.27,gleam);oval(x-1,321,8,21,.27,base)
   }
 },true)
 const m=new k.T.MeshBasicMaterial({map:t})
 m.color.setRGB(.491,.382,.257)
 m.name='Astor Hall · plaster relief'
 m.defines={TERRAIN_DEPTH:1}
 m.userData.localOrigin=m.userData.noShadow=m.userData.libraryRoom=true
 return m
}
function entrance(k,b,tools){
 const {cache,box,face,trim,stone,dot,rod,arch}=tools
 const metal=cache.rhMetal ||= fixturePaint(k,b)
 const cast=cache.astorArt ||= alabaster(k)
 const A=PlazaLobby.kit(k,b,cache,0,cast.map,(k,b,u,m,t)=>t?cast:metal)
 const {B,G,F,instances}=A
 const queue=k.phases||((...f)=>f.forEach(fn=>fn()))
 const ivory=0xe2d9ca,white=0xf3eee2,sand=0xbaa68d
 function coin(x,y,z,r,rx=0){
    const w=r*.5
    F([x-w,y-w*cos(rx),z-w*sin(rx)],[x+w,y-w*cos(rx),z-w*sin(rx)],[x+w,y+w*cos(rx),z+w*sin(rx)],[x-w,y+w*cos(rx),z+w*sin(rx)],[1,1,254,254])
 }
 function pillar(x,z,floor=4.61,H=6.03,r=.252){
   const h=floor+H
   rod(x,floor+.312,z,x,h-.31,z,r,0xe8dbc8,stone,14)
   for(const [y,rad,tone] of [[floor+.123,r+.107,sand],[floor+.237,r+.079,ivory],[floor+.364,r+.052,white],[h-.414,r+.042,sand],[h-.348,r+.092,white],[h-.152,r+.163,ivory]]){
      rod(x,y-.057,z,x,y+.063,z,rad,tone,stone,16)
   }
   box(x,h-.039,z,r*2+.257,.111,r*2+.219,white,stone)
 }
 function westernClerestory(){
   for(let j=-1;j<=1;j++){
      const x=j*3.132
      G(x,0,23.381,0,()=>{
         arch(0,11.437,.247,1.32,1.221,.153,.317,sand,stone,22)
         arch(0,11.437,.291,1.459,1.341,.115,.302,white,stone,22)
         const p=[]
         for(let n=0;n<=20;n++)p.push([1.291*cos(PI*n/20),11.39+1.176*sin(PI*n/20),.039])
         for(let n=0;n<20;n++)F([0,11.39,.037],p[n],p[n+1],null,0xf6ddb1,4)
         for(let i=-7;i<=7;i++){
            rod(i*.167,11.225,.163,i*.167,11.658,.163,.032,0xa68554,trim,6)
            box(i*.167,11.48,.172,.097,.131,.044,gilt,trim,0,0,.75)
         }
         box(0,11.677,.188,2.557,.083,.123,pewter,trim)
         for(let s of S){
            for(let y of [9.435,10.11]){
               box(1.464*s,y,.131,.091,.487,.13,sand,stone)
            }
            coin(1.278*s,10.448,.387,.308)
         }
      })
   }
   for(let s of S){
      for(let h of [5.124,5.316,8.814,9.159])box(s*7.636,h,23.398,4.712,.139,.413,ivory,stone)
      pillar(s*5.166,23.545,4.61,4.54,.213)
   }
 }
 function westBalcony(){
   for(let s of S)G(s*5.395,0,32.168,-s*PI/2,()=>{
      for(let [d,z,h,w,c] of [[2.423,.389,2.419,.246,ivory],[2.667,.467,2.661,.151,white],[2.352,.471,2.354,.079,sand]]){
          arch(0,10.984,z,d,h,w,z+.431,c,stone,27)
      }
      for(let t of S){
         const x=t*2.732
         box(x,7.744,.026,.598,6.261,.898,ivory,stone)
         for(let [y,w,h,d,c] of [[4.935,.761,.617,1.087,sand],[5.271,.83,.116,1.179,white],[10.581,.633,.228,.985,ivory],[10.822,.832,.206,1.191,white],[11.052,.778,.161,1.055,sand]]){
            box(x,y,.021,w,h,d,c,stone)
         }
         box(x,7.94,.502,.455,4.804,.07,0xe8ddcc,stone)
      }
   })
 }
 function easternPortals(){
    for(let s of S)G(4.134*s,0,35.443,PI,()=>{
       for(let t of S){
          pillar(t*1.62,.519,4.61,5.826,.204)
          box(t*.802,9.281,.833,1.757,.208,.719,ivory,stone,0,0,-.328*t)
          box(t*.836,9.42,.887,1.853,.093,.806,white,stone,0,0,-.328*t)
          B(t*1.279,6.694,.442,.163,4.146,.192,pewter,1)
       }
       box(0,9.051,.804,3.59,.238,.688,sand,stone)
       B(0,8.761,.448,2.654,.199,.222,gilt,1)
       B(0,8.465,.473,2.415,.371,.193,deep,1)
       B(0,6.53,.505,.098,3.921,.126,brass,1)
       B(0,4.788,.611,2.551,.375,.16,pewter,1)
       B(0,7.326,.594,2.518,.149,.131,brass,1)
       for(let t of S)B(t*.249,6.003,.682,.063,.816,.079,gilt,1)
       for(let i=-4;i<=4;i++){
          const a=i*.321
          A.R(.13*sin(a),10.519+.136*cos(a),.585,1.713*sin(a),10.552+2.041*cos(a),.585,.027,bronze,1,5)
       }
    })
    for(const s of S){
       for(let j=0;j<3;j++){
          const x=s*(2.039+j*4.14)
          pillar(x,35.006,4.61,5.716,.241)
          G(x,0,34.67,PI,()=>coin(0,10.842,.041,.474))
       }
    }
 }
 function relief(){
   G(0,0,29.395,PI/2,()=>{
     for(let i=-2;i<2;i++){
        const z=(i+.5)*23.676*.233
        for(let j=3;j<9;j++){
           const a=PI*(j+.5)/12
           const u=6.012*cos(a),v=11.331+3.371*sin(a)
           const dx=6.253*sin(a),dy=3.613*cos(a),l=hypot(dx,dy)
           const p=(x,d)=>[u+x*dx/l,v-x*dy/l,z+d]
           const w=l*.091
           for(let t of S){
              const d=2.137*t
              F(p(-w,d-.129),p(w,d-.129),p(w,d+.129),p(-w,d+.129),[2,257,764,124])
           }
           if(j===3||j===8)F(p(-w,-1.879),p(w,-1.879),p(w,1.879),p(-w,1.879),[257,1,510,254])
           else if(j===5||j===6){
              const d=j===5?1:-1
              F(p(-.424,.524*d-.41),p(.424,.524*d-.41),p(.424,.524*d+.41),p(-.424,.524*d+.41),[1,1,254,254])
           }
        }
     }
   })
 }
 queue(function lampStandards(){
    const poses=[...lobbyLamps,...landingLamps]
    instances('Danby marble standards',poses,standard)
    k.parent.children.at(-1).name='NYPL · bronze candle standards'
    hallLight(k,cache,poses)
 },westernClerestory,westBalcony,easternPortals,relief)
}


// Portrait studies of the two architects. The north figure wears a
// high collar and long necktie, the southern one a dinner jacket. The
// head is one contiguous surface from the neck to the hairline.
function portrait(k,b,s,cache){
   const coat=s>0?0x47382b:0x5d4b38,metal=s>0?0x66513d:0x73614c
   const shine=0x8d765a,dark=0x2e251f,shirt=0x705f49
   const A=PlazaLobby.kit(k,b,cache,0,null,()=>cache.rhMetal ||= fixturePaint(k,b))
   const {B,G,F,shape,R,sphere,T,make,lathe}=A
   function loft(profile,n,warp,color){
      const P=[],I=[]
      for(let i=0;i<profile.length;i++){
         const [y,w,d,z]=profile[i]
         for(let j=0;j<n;j++){
            const a=tau*j/n
            const p=[w*sin(a),y,z+d*cos(a)]
            P.push(...(warp?warp(p,a):p))
            if(i){
               const q=i*n+j,e=i*n+(j+1)%n
               I.push(q-n,e-n,e,e,q,q-n)
            }
         }
      }
      const g=make(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)))
      g.setIndex(I);g.computeVertexNormals()
      shape(g,0,0,0,1,1,1,color,5)
   }
   G(0,12.803,.407,.137*s,()=>{
      B(0,.051,0,.611,.1,.411,0x947d65,4)
      B(0,.108,0,.514,.045,.389,0xdac8ac,4)
      B(0,.196,0,.439,.156,.351,dark,5)
      B(0,.279,0,.459,.034,.365,coat,5)
      loft([[.264,.007,.008,0],[.281,.238,.165,.002],[.322,.307,.199,.005],
           [.396,.399,.209,.013],[.484,.473,.219,.009],[.596,.533,.242,.003],
           [.658,.574,.239,.002],[.734,.589,.22,-.004],[.798,.579,.193,-.009],
           [.859,.527,.172,-.017],[.923,.383,.163,-.024],[.964,.246,.154,-.018],
           [1.003,.164,.148,-.023],[1.027,.101,.116,-.025],[1.028,.004,.005,-.015]],32,
        ([x,y,z],a)=>[x+.0021*sin(7*a+14*y),y+.014*cos(a*4)*sin(y*9)-.009*x,z+.005*sin(11*a+y*17)],coat)
      for(let t of S){
         const front=(a,b,c,d,tone,style)=>t>0?F(a,b,c,d,tone,style):F(d,c,b,a,tone,style)
         front([0,.623,.262],[t*.178,.849,.188],[t*.145,1.013,.117],[0,.97,.143],shirt,5)
         front([0,.527,.269],[t*.34,.813,.133],[t*.254,.881,.149],[0,.695,.25],metal,5)
         R(t*.365,.812,.126,t*.213,.956,.096,.018,metal,5)
         R(t*.221,.943,.102,.018*t,.582,.246,.012,shine,5)
         R(.038*t,.291,.182,.04*t,.632,.248,.011,metal,5)
         R(.418*t,.542,.147,.512*t,.781,.085,.014,dark,5)
         for(let j=0;j<2;j++)R(.474*t,.654+j*.07,.108,.558*t,.716+j*.043,.036,.007,metal,5)
         if(s>0)R(t*.139,.995,.108,t*.043,.863,.199,.029,shirt,5,7,.018)
         else sphere(t*.067,.893,.198,.076,.043,.026,dark,5,.21*t,0,.113*t)
      }
      if(s>0){
         B(0,.813,.197,.067,.213,.042,dark,5,0,-.341)
         B(0,.92,.182,.064,.066,.054,metal,5,0,-.28,.72)
      }else sphere(0,.894,.208,.037,.044,.022,metal,5)
      for(let j=0;j<3;j++)sphere(.009,.37+j*.098,.217+j*.017,.018,.018,.011,shine,5)
      G(0,1.03,.023,-s*.098,()=>{
         const rows=[
           [-.11,.135,.112,-.043],[-.043,.143,.127,-.041],[.018,.133,.134,-.032],
           [.051,.12,.128,-.017],[.062,.117,.163,.023],[.084,.132,.182,.037],
           [.11,.147,.191,.033],[.133,.162,.191,.022],[.154,.168,.196,.018],
           [.175,.174,.198,.009],[.196,.177,.196,.006],[.21,.183,.203,.004],
           [.229,.188,.208,0],[.248,.189,.214,-.007],[.266,.188,.213,-.009],
           [.283,.184,.211,-.012],[.299,.182,.216,-.012],[.312,.182,.22,-.012],
           [.329,.177,.221,-.013],[.356,.172,.215,-.015],[.38,.168,.207,-.017],
           [.406,.159,.197,-.023],[.43,.15,.179,-.026],[.453,.128,.153,-.031],
           [.474,.098,.119,-.034],[.487,.066,.071,-.031],[.496,.004,.005,-.03]
         ]
         function profile([x,y,z],a){
            const envelope=Math.max(0,cos(a))**.92
            const chip=(u,h,w,d)=>Math.exp(-((abs(x)-u)**2/w+(y-h)**2/d))
            const cheeks=.043*chip(.102,.228,.0021,.002)-.017*chip(.123,.171,.0013,.0027)
            const eyes=-.033*chip(.077,.271,.0021,.00082)+.018*chip(.076,.309,.0031,.00039)
            const brow=.024*chip(.032,.327,.0039,.0029)-.009*chip(.009,.336,.00012,.0026)
            const nose=.053*chip(.002,.25,.00044,.0049)+.043*chip(.004,.213,.00041,.00056)
            const mouth=.018*chip(.052,.161,.0031,.0016)-.008*chip(.014,.132,.0028,.00023)
            const patina=.002*sin(7*a+y*47)+.0014*sin(a*13-y*33)
            return [x*(s>0?1:.926),y,z+envelope*(cheeks+eyes+brow+nose+mouth)+patina]
         }
         loft(rows,44,profile,metal)
         for(let t of S){
            sphere(t*.179,.212,-.004,.038,.068,.036,metal,5,.241*t,-.296,.091*t)
            sphere(t*.188,.214,.018,.023,.046,.019,coat,5,.244*t,-.297)
            sphere(t*.034,.205,.237,.033,.017,.031,metal,5)
            sphere(t*.023,.197,.252,.014,.009,.015,dark,5)
            sphere(t*.077,.268,.184,.04,.011,.015,shine,5,.313*t,0,.011*t)
            sphere(t*.072,.268,.198,.009,.008,.005,coat,5,.313*t)
            R(t*.031,.278,.194,t*.077,.282,.188,.006,metal,5,6,.011)
            R(t*.077,.282,.188,t*.119,.272,.159,.011,metal,5,6,.005)
            R(t*.036,.293,.21,t*.094,.302,.191,.008,dark,5)
            R(t*.094,.302,.191,t*.124,.287,.156,.008,coat,5)
            R(0,.149,.224,t*.057,.144,.215,.006,dark,5)
            if(s>0){
               R(.007*t,.173,.229,t*.061,.164,.213,.013,dark,5,8,.023)
               R(t*.061,.164,.213,.105*t,.137,.19,.023,coat,5,8,.009)
            }
            sphere(.144*t,.353,-.068,.054,.093,.155,dark,5,.208*t,-.127)
            for(let i=0;i<11;i++){
               const j=i/10
               const u=.086+.079*j
               R(.068*t,.463-j*.019,-.09+j*.086,u*t,.416-j*.076,.166-.049*j,.018,coat,5,6,.012)
               R(u*t,.415-j*.076,.167-.049*j,.178*t,.325-j*.039,.025-.077*j,.011,dark,5,6,.009)
            }
         }
      })
   })
}


// Danby marble flights, brass posts and raised mahogany center handrail.
// The lower gallery ceiling, upper stair and two main landings share
// the original stair datums. The rail stops clear of both turns.
function stairs(k,b,s,cache,tools){
 const {arch,stone,box,rod,trim}=tools
 const {rhMetal:metal,astorArt:cast}=cache
 const A=PlazaLobby.kit(k,b,cache,0,cast.map,(k,b,u,m,t)=>t?cast:metal)
 const {B,R,G,F,lathe,panel,frame,instances,sphere}=A
 const alabaster=0xddd6c7,warm=0xb0a08a,white=0xf3e9d9,brushed=0xb4884e
 const queue=k.phases||((...f)=>f.forEach(fn=>fn()))
 function staircase(){
    const slope=6.33/12.2
    function grade(x){return 17.27-(x-5.6)*slope}
    function rail(z,r,a,c){
       R(s*5.984,grade(5.984)+a,z,s*17.455,grade(17.455)+a,z,r,c,c===brushed?1:6,12)
    }
    rail(19.285,.046,.992,deep)
    rail(19.285,.031,.944,brushed)
    const legs=[],balusters=[]
    for(let i=0;i<=28;i++){
       const x=6.036+i*11.343/28
       const street=grade(x)
       legs.push([s*x,street,19.285,0])
    }
    for(let t of S){
       rail(19.234+t*2.309,.048,.983,deep)
       for(let i=1;i<40;i+=2){
          const x=5.6+i*12.2/40
          const h=4.61+(x-5.6)*slope
          balusters.push([s*x,h,26.719+t*2.42,0])
       }
       for(let i=1;i<20;i++)if(i%5){
          const x=5.6+i*12.2/20
          balusters.push([s*x,4.61+(x-5.6)*slope,26.719+t*2.42,0])
       }
    }
    instances('upper stair rail',legs,({R,lathe})=>{
       lathe(0,0,0,[[.041,-.081],[.044,.166],[.037,.207],[.022,.218],[.021,.836],[.033,.861],[.036,.901],[.028,.944]],brushed,1,9)
    })
    k.parent.children.at(-1).name='Astor · brass handrail sockets'
    instances('carved marble balusters',balusters,({B,lathe})=>{
       lathe(0,0,0,[[.09,.156],[.09,.235],[.071,.249],[.083,.268],[.093,.316],[.092,.361],[.051,.497],
          [.055,.538],[.069,.557],[.072,.647],[.094,.672],[.097,.834]],0xd7c4a7,4,8)
       B(0,.236,0,.181,.091,.184,white,4)
       B(0,.703,0,.197,.076,.189,white,4)
    })
    k.parent.children.at(-1).name='Astor · urn balusters'
 }
 function cornice(){
    for(let t of S){
       G(11.716*s,0,19.232+t*2.922,t>0?PI:0,()=>{
          for(let [y,h,d,c] of [[19.759,.171,.239,alabaster],[19.882,.039,.191,white],[19.99,.118,.24,warm],
                [20.083,.062,.312,white],[20.171,.066,.241,alabaster]]){
             box(0,y,d*.443,12.646,h,d,c)
          }
          for(let j=0;j<6;j++)panel((j-2.5)*2.027,19.985,.245,1.976,.111,[2,257,764,124])
          for(let j=0;j<3;j++){
             const x=(j-1)*3.823
             panel(x,18.616,.281,1.991,.466,[259,4,505,246])
             for(let t of S){
                box(x+1.779*t,19.257,.199,.228,.267,.227,white)
                box(x+1.779*t,19.419,.174,.317,.09,.288,warm)
             }
          }
       })
    }
    // Revealed inner coffer faces in the high arch. The marble rosette
    // is inset with a stepped rim on both sides of the throat.
    G(s*5.283,0,19.25,-s*PI/2,()=>{
        for(let i=0;i<13;i++){
           const a=PI*(i+.5)/13,dx=2.308*sin(a),dy=1.681*cos(a),l=hypot(dx,dy)
           const p=(x,z)=>[2.361*cos(a)+x*dx/l,20.179+1.694*sin(a)-x*dy/l,z]
           const w=l*.1072
           F(p(-w,-.426),p(w,-.426),p(w,.198),p(-w,.198),[2,2,252,252])
        }
        for(let t of S){
           box(2.564*t,18.744,.171,.527,3.266,.516,white)
           box(2.563*t,17.465,.197,.671,.393,.683,warm)
           box(2.575*t,17.734,.188,.688,.107,.738,alabaster)
           box(2.557*t,19.983,.206,.646,.196,.734,alabaster)
        }
        arch(0,20.186,.438,2.415,1.731,.081,.127,alabaster)
        arch(0,20.186,.487,2.533,1.812,.048,.129,white)
        arch(0,20.186,.515,2.611,1.882,.041,.093,warm)
    })
    G(s*19.54,0,22.58,0,()=>{
       arch(0,15.62,.077,1.432,1.691,.167,.246,alabaster)
       for(let t of S){
          box(1.584*t,13.356,0,.218,4.65,.369,white)
          box(1.566*t,11.163,0,.314,.498,.512,warm)
          box(1.566*t,15.624,0,.397,.243,.538,white)
       }
    })
 }
 function glazedWindow(){
    G(s*5.442,0,12.907,-s*PI/2,()=>{
       // Dark walnut and panelled doors tie the end of the gallery to
       // the adjacent cases. The fanlight sits in its own deep reveal.
       B(0,20.264,0,6.912,6.103,.134,0x6b432f,6)
       for(let y of [17.409,17.662,22.309,22.73,22.931]){
          B(0,y,.079,6.833,.151,.209,oak,6)
          B(0,y+.072,.194,6.821,.031,.098,gilt,1)
       }
       for(let t of S){
          const x=t*2.554
          B(x,19.819,.143,1.303,4.96,.161,deep,6)
          frame(x,19.839,.251,1.207,4.768,.083,.108,oak,6)
          for(let j=-3;j<=3;j++)R(x+.118*j,17.708,.294,x+.118*j,21.998,.294,.048,bronze,6,7)
          B(x,22.111,.225,1.403,.296,.267,oak,6)
          B(x,22.259,.256,1.407,.115,.319,brass,1)
       }
       // A blind central opening marks the limit of the current visit.
       B(0,18.848,.147,3.163,3.137,.199,pewter,6)
       B(0,17.65,.26,3.221,.749,.148,deep,6)
       for(let t of S){
          B(t*1.602,19.169,.288,.267,3.817,.283,warm,4)
          B(t*1.668,19.177,.454,.085,3.903,.094,alabaster,4)
          B(t*.719,18.997,.242,1.411,3.276,.131,bronze,6)
          for(let j=0;j<4;j++){
             frame(t*.708,17.892+.728*j,.336,1.18,.554,.048,.076,oak,6)
             B(t*.708,17.892+.728*j,.334,.966,.387,.082,deep,6)
          }
          R(t*.163,18.231,.421,t*.163,18.836,.421,.022,brushed,1)
       }
       B(0,20.734,.321,3.642,.259,.369,alabaster,4)
       panel(0,21.408,.241,2.921,1.077,[258,2,507,252])
       A.arch(0,20.777,.441,1.453,1.589,1.259,.141,brushed,1,25)
       B(0,23.696,.092,6.58,1.077,.201,bronze,6)
       const band=(r,h,n)=>A.arch(0,23.388,.312,r,r+.132,h,.242,n,6,27)
       band(2.298,1.694,deep);band(2.478,1.858,oak);band(2.633,2.054,bronze)
       for(let i=0;i<32;i++){
          const a=PI*i/32,u=a+PI/32
          F([0,23.301,.259],[2.321*cos(a),23.387+1.711*sin(a),.259],
              [2.321*cos(u),23.387+1.711*sin(u),.259],null,0xe8e4dc,7)
       }
       B(0,23.339,.319,5.029,.141,.129,bronze,6)
       for(let j=-8;j<=8;j++){
          const x=j*.26,H=1.718*Math.sqrt(1-(x/2.308)**2)
          B(x,23.351+H*.5,.312,j%3?.026:.081,H,.065,bronze,6)
       }
       for(let j=1;j<=5;j++){
          const y=j*.282,W=4.59*Math.sqrt(1-(y/1.718)**2)
          B(0,23.387+y,.327,W,.022,.055,brushed,1)
       }
    })
 }
 function landingLantern(){
    G(s*19.523,0,19.65,0,()=>{
       // Eight stepped diagonals of the second landing vault.
       for(let j=0;j<8;j++)G(0,0,0,j*PI/4,()=>{
          for(let m=0;m<3;m++)B(0,20.548+.088*m,1.924-.024*m,1.635,.084,.143,bronze,6)
          for(let m=-3;m<=3;m++)B(m*.217,20.653,1.833,.114,.133,.114,brass,1,0,.144)
          for(let m=0;m<4;m++){
             const z=1.681-m*.357
             B(0,21.93-z*.698,z,.091,.112,.449,gilt,1,0,.609)
             B(.108,21.879-z*.692,z,.079,.074,.433,deep,6,0,.609)
          }
       })
       for(let j=0;j<8;j++){
          const a=j*PI/4,x=sin(a),z=cos(a)
          R(.366*x,17.687,.366*z,.367*x,18.653,.367*z,.018,bronze,1,5)
          R(.374*x,18.64,.374*z,.104*x,19.043,.104*z,.027,brushed,1,5)
          R(.385*x,18.486,.385*z,.411*x,18.737,.411*z,.035,gilt,1,5,.019)
          sphere(.416*x,18.723,.416*z,.057,.058,.061,brass,1)
       }
       for(let y of [17.613,18.679]){
          lathe(0,y,0,[[.312,0],[.421,0],[.44,.022],[.425,.048],[.392,.087],[.311,.087]],bronze,1,14)
          lathe(0,y,0,[[.425,.037],[.437,.043],[.428,.053]],brushed,1,14)
       }
       lathe(0,18.776,0,[[.395,0],[.369,.071],[.31,.159],[.226,.229],[.115,.26],[.063,.41],[.141,.467],[.073,.556],[.013,.599]],brass,1,18)
       for(let j=0;j<16;j++)R(0,19.31+j*.159,0,.032,19.383+j*.159,.005,.023,bronze,1,4)
    })
 }
 queue(staircase,cornice,glazedWindow,landingLantern)
}

window.RoseHall={make,prepare,readers,windows,entrance,block,portrait,stairs}
})()
