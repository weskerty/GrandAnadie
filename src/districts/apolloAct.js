'use strict'
// An original revue for the Historic Theater. u increases to the right
// from the seats, v recedes upstage. The musicians, the house, and all the
// backline gear share one local floor datum and the same performance clock.
;(()=>{
 const {PI,cos,sin,hypot,abs,max}=Math
 const center=-17.31,floor=1.445,tempo=104,dia=2*PI,sides=[-1,1]
 const chart=[
   ['vocal',0,7.409,1,1.011,0xbe3a55],
   ['guitar',-2.625,9.967,0,1.018,0xeee5d8,.32],
   ['electricBass',2.834,9.925,0,1.013,0x38587f,.74],
   ['keys',4.563,11.72,1,.987,0xe58b53,1.91],
   ['drums',0,12.724,0,1.022,0xe3b17b],
   ['vocal',-1.35,10.697,1,.983,0x49779d,2.86],
   ['vocal',1.35,10.697,0,1.035,0x775091,4.17]
 ]
 function visible(site,eye){
   if(site.current!==0)return false
   const [x,z]=site.toLocal(eye.x,eye.z)
   return x> -17.26&&x<17.36&&z> -30.43&&z< -4.298&&eye.y-site.Y<20.12
 }
 // One translucent batch shares the actual lamp axes. Integrate the
 // visible cross-section through the thin stage haze, fading to zero
 // where the cone meets the floor and at the open top of the fly tower.
 function shafts(k,x0,y0,z0){
   const {T}=k
   let mat=k.shared.apolloShaft
   if(!mat){
     mat=k.shared.apolloShaft=new T.ShaderMaterial({
       uniforms:{clock:k.time},vertexColors:true,transparent:true,depthWrite:false,
       blending:T.AdditiveBlending,side:T.DoubleSide,
       vertexShader:`
         #include <common>
         #include <logdepthbuf_pars_vertex>
         uniform float clock;
         varying vec4 light;
         varying vec3 ray;
         varying vec3 wall;
         void main(){
           float t=clock*.316+uv.x;
           vec3 q=position;
           float u=uv.y;
           if(uv.x<9.5){
             q.xz+=u*vec2(.61*cos(t*.681),.88*sin(t));
           }
           vec4 hit=modelViewMatrix*vec4(q,1.);
           wall=normalMatrix*normal;
           ray=hit.xyz;
           light=vec4(color*(.84+.14*cos(t*2.81)),u);
           gl_Position=projectionMatrix*hit;
           #include <logdepthbuf_vertex>
         }
       `,
       fragmentShader:`
         #include <logdepthbuf_pars_fragment>
         varying vec4 light;
         varying vec3 ray;
         varying vec3 wall;
         void main(){
           #include <logdepthbuf_fragment>
           float u=light.w;
           float h=abs(dot(normalize(wall),normalize(ray)));
           float feather=smoothstep(.03,.917,h);
           float fall=(1.-smoothstep(.693,1.,u))/(1.+6.7*u);
           float amount=(.18+.82*h)*feather*fall;
           gl_FragColor=vec4(light.rgb,amount*.148);
         }
       `
     })
     mat.userData.noShadow=true;mat.userData.apollo=2
     mat.forceSinglePass=true;mat.name='Historic Theater · spot haze'
   }
   const pos=[],norm=[],idx=[],shade=[],uv=[]
   function shaft(u,y,z,x,h,v,r,lit,cue){
     const start=new T.Vector3(x0+u,y0+y,z0+z),end=new T.Vector3(x0+x,y0+h,z0+v),line=end.clone().sub(start)
     const axis=line.clone().normalize()
     const p=axis.clone().cross(new T.Vector3(0,0,1)).normalize(),q=axis.clone().cross(p)
     const base=pos.length/3,col=new T.Color(lit)
     const sides=16
     for(let i=0;i<sides;i++){
       const a=i*dia/sides
       const normal=p.clone().multiplyScalar(cos(a)).addScaledVector(q,sin(a))
       for(let j of [0,1]){
         const w=(j?end:start).clone().addScaledVector(normal,j?r:.105)
         pos.push(w.x,w.y,w.z)
         norm.push(normal.x,normal.y,normal.z)
         shade.push(col.r,col.g,col.b);uv.push(cue,j)
       }
       const l=base+i*2,n=base+((i+1)%sides)*2
       idx.push(l,n,n+1,l,n+1,l+1)
     }
   }
   for(const s of sides){
     for(let n=0;n<3;n++){
       const x=1.94+n*1.766
       shaft(s*x,.398,13.498,s*(x-1.84),8.969,9.166,.694+n*.245,n%2?0x6ab5ff:0x9d74ed,.9+n*1.41+s*.78)
     }
     shaft(s*5.338,.405,10.274,s*3.149,8.86,6.329,1.106,0x539fff,5+s)
     shaft(s*3.49+.103,9.087-floor,9.066,s*2.756,0,9.991,1.83,0xffb78d,12+s)
   }
   shaft(.103,9.087-floor,9.066,.048,.008,7.466,1.598,0xffc484,15)
   const geo=new T.BufferGeometry()
   for(const [n,data,num] of [['position',pos,3],['normal',norm,3],['color',shade,3],['uv',uv,2]])
     geo.setAttribute(n,new T.Float32BufferAttribute(data,num))
   geo.setIndex(idx);k.add(geo,mat)
 }
 function build(k,b,lod){
   const house=window.ApolloHouse
   if(lod||!house)return
   const {METAL,LIGHT,WOOD,WOOL,FELT,DIFFUSER}=house.M
   const carbon=0x14161b,black=0x0b0b0e,nickel=0xadaeb4,iron=0x403f45,enamel=0x22222c,
    shell=0x922f29,brass=0xcca963,skin=0xfff1d5,rim=0xd2cfc5,platinum=0xbac2d2
   k.group(0,0,center,PI*.5,()=>{
     const g=house.tools(k,k.frame().clone(),2)
     const {X,L,R,ring,lathe,group}=g
     const at=(u,v,fn,a=0,y=0)=>group(u,y+floor,v,a,fn)
     function cable(points,r=.01,c=0x100f12){
       for(let j=1;j<points.length;j++)R(...points[j-1],...points[j],r,c,METAL,5,.8)
     }
     function shadow(u,y,v,w,d){
       L(u,y+.002,v,w,.007,d,0x22171c,FELT,.335)
       L(u,y+.004,v,w*.696,.008,d*.686,0x0b0a0e,FELT,.41)
     }
     function legs(u,v,h,r,c=iron){
       R(u,.03,v,u,h,v,.0136,c)
       L(u,.231,v,.023,.022,.023,nickel,METAL)
       for(let n=0;n<3;n++){
         const a=dia*n/3,x=u+r*cos(a),z=v+r*sin(a)
         R(u,.228,v,x,.019,z,.0095,c)
         R(u,.08,v,(u+x)*.5,.125,(v+z)*.5,.0053,nickel)
         L(x,.018,z,.026,.016,.022,black,FELT,.61)
       }
     }
     function mic(scale,lead){
       const y=scale*1.554
       const wire=lead?0x3d2b30:carbon
       shadow(0,0,-.368,.232,.257)
       R(0,.009,-.367,0,.044,-.367,.167,black,METAL,16)
       R(0,.044,-.367,0,.843,-.367,.012,lead?brass:nickel)
       R(0,.843,-.367,0,y-.095,-.367,.0087,nickel)
       for(const h of [.114,.806,y-.174])R(0,h,-.367,0,h+.053,-.367,.021,iron)
       R(0,y-.145,-.367,0,y-.048,-.256,.016,iron)
       R(0,y-.128,-.453,0,y-.01,-.212,.0254,lead?nickel:enamel)
       L(0,y,-.175,.044,.044,.067,platinum,METAL,1.36,0,.39)
       R(0,y-.012,-.212,0,y-.005,-.197,.0432,black,METAL,10)
       cable([[0,y-.128,-.453],[.039,y-.265,-.501],[.03,y-.365,-.396],[.013,1.068,-.368],
         [.016,.672,-.368],[.036,.118,-.356],[.082,.016,-.194],[.32,.009,-.103],[.472,.013,.077],[.649,.013,.164],
         [.373,.013,.307],[.824,.01,.53],[1.154,.011,.693]],.006,wire)
     }
     function keyboard(){
       // X frame, sustain pedal, two stacked manuals with exposed gaps
       // between the sharps. The top manual meets both wrist targets.
       for(const s of sides){
         R(.51*s,.042,-.434,-.475*s,.969,-.434,.026,iron)
         for(const y of [.037,.956])R(.47*s,y,-.624,.47*s,y,-.251,.027,carbon)
         R(.475*s,.981,-.547,.475*s,1.113,-.733,.016,iron)
         R(.465*s,1.113,-.742,.465*s,1.113,-.372,.016,iron)
       }
       R(0,.49,-.469,0,.49,-.371,.071,black,METAL,9)
       X(.088,.049,-.266,.131,.058,.19,carbon,METAL)
       R(.091,.073,-.309,.091,.105,-.133,.022,nickel)
       cable([[.141,.018,-.299],[.25,.015,-.493],[.675,.091,-.618],[.68,.796,-.657],[.68,.959,-.639],[.744,1.016,-.578]])
       for(const row of [0,1]){
         const n=row?36:43,p=.0239,w=n*p+.239,y=.96+row*.167,z=-.314-.153*row
         X(0,y+.034,z-.117,w,.092,.364,row?0xaf3021:carbon,METAL)
         X(0,y+.106,z-.168,w-.056,.071,.162,black,METAL,.88,0,-.147)
         for(let i=0;i<n;i++){
           const u=(i-n*.5+.5)*p
           X(u,y+.089,z-.003,p-.0014,.023,.152,skin,METAL)
           if(i<n-1&&![2,6].includes(i%7))X(u+p*.5,y+.107,z-.032,p*.663,.022,.095,carbon,METAL)
         }
         X(.031,y+.146,z-.173,.122,.013,.057,0x88cfff,LIGHT,2.31)
         for(let i=0;i<14;i++){
           const u=i<7?-.437+i*.042:.177+(i-7)*.046
           R(u,y+.135,z-.184,u,y+.156,z-.184,.0128,iron,METAL,6)
           X(u,y+.151,z-.12,.019,.007,.025,i%3?nickel:0x63ee73,i%3?METAL:LIGHT,2.11)
         }
       }
       shadow(0,0,-.408,.716,.237)
     }
     function cymbal(u,z,h,r,a){
       legs(u,z,h+.06,.337,nickel)
       lathe(u,h,z,[[.011,.052],[r*.24,.04],[r*.41,.019],[r*.94,.003],[r,0],[r,-.005],
         [.083,.008],[.05,.024],[.011,.041]],brass,METAL,29,1.285,0,a)
       L(u,h+.06,z,.022,.017,.021,black,METAL)
     }
     function small(u,y,z,r,h,c,a){
       group(u,y,z,0,()=>{
         R(0,-.5*h,0,0,.5*h,0,r,c,METAL,17,1.2)
         for(const s of sides)R(0,s*h*.49,0,0,s*(h*.5+.018),0,r+.012,rim,METAL,18)
         R(0,h*.5+.019,0,0,h*.5+.022,0,r-.008,skin,FELT,17)
         for(let i=0;i<8;i++){
           const u=(r+.011)*cos(i*PI/4),v=(r+.011)*sin(i*PI/4)
           R(u,-h*.438,v,u,h*.438,v,.009,nickel,METAL,6)
         }
       },a)
     }
     function drums(){
       // Road case platform, varnished kit and foot controls. The deck
       // is at the same height as the drummer's root and the stool.
       X(0,.205,.025,2.795,.41,2.526,carbon,FELT)
       X(0,.416,.025,2.812,.011,2.543,0x3e252c,WOOL,.67)
       X(0,.38,-1.246,2.79,.047,.023,iron,METAL)
       for(const i of [-1.22,-.39,.39,1.22]){
         X(i,.21,-1.245,.205,.142,.023,black,METAL)
         X(i,.217,-1.262,.155,.028,.031,iron,METAL)
       }
       group(0,.4215,0,0,()=>{
         shadow(0,0,-.347,.91,.593)
         legs(0,.05,.463,.312)
         R(0,.44,.054,0,.546,.054,.184,carbon,FELT,15)
         R(0,.354,-.941,0,.354,-.442,.329,shell,METAL,28,1.22)
         for(const z of [-.94,-.451]){
           R(0,.354,z-.023,0,.354,z+.022,.352,platinum,METAL,28)
           R(0,.354,z-.026,0,.354,z+.025,.326,black,WOOL,28)
         }
         R(0,.354,-.97,0,.354,-.967,.294,0x171820,WOOL,28)
         // A small inlaid sunburst on the resonant head.
         for(let i=0;i<21;i++){
           const a=dia*i/21,r=i%3?.123:.167
           R(.061*cos(a),.354+.061*sin(a),-.976,r*cos(a),.354+r*sin(a),-.976,.005,brass,METAL,5,1.35)
         }
         for(let j=0;j<10;j++){
           const u=.339*cos(j*PI/5),h=.354+.339*sin(j*PI/5)
           R(u,h,-.938,u,h,-.439,.01,nickel)
         }
         for(const s of sides){
           R(s*.259,.25,-.722,s*.406,.012,-.942,.011,nickel)
           small(s*.203,.808,-.693,s<0?.171:.187,.23,shell,0)
           R(s*.173,.667,-.478,s*.12,.471,-.673,.013,iron)
         }
         small(.518,.482,-.147,.219,.38,shell,0)
         for(const a of [0,2.06,4.21])R(.518+.202*cos(a),.437,-.147+.202*sin(a),
           .518+.283*cos(a),.01,-.147+.283*sin(a),.01,nickel)
         legs(.272,-.394,.547,.207)
         small(.276,.613,-.394,.164,.158,platinum,0)
         cymbal(-.443,-.542,.831,.176,.052)
         cymbal(-.443,-.542,.797,.176,.035)
         cymbal(-.801,-.407,1.247,.286,.15)
         cymbal(.749,-.628,1.115,.247,.28)
         cymbal(-.406,-.996,1.317,.219,.107)
         for(const s of sides){
           legs(s*1.164,.39,1.75, .23)
           R(s*1.164,1.68,.39,s*.62,2.292,-.416,.009,iron)
           R(s*.62,2.299,-.416,s*.6,2.132,-.45,.021,black)
         }
       })
     }
     function amp(bass){
       const c=bass?0x272224:0x58433a
       const top=bass?1.385:.835
       shadow(0,0,0,.575,.335)
       X(0,top/2+.021,0,.949,top,.479,c,FELT,.955)
       X(0,top/2-.044,-.258,.875,top-.208,.057,black,METAL)
       for(let i=0;i<(bass?2:1);i++)for(let s of sides){
         const u=.197*s,y=.312+.454*i
         R(u,y,-.283,u,y,-.295,.184,0x363338,FELT,19)
         R(u,y,-.295,u,y,-.298,.157,0x17181d,FELT,17)
         L(u,y,-.306,.055,.055,.021,0x454045,METAL)
       }
       for(let i=0;i<16;i++){
         const x=(i-7.5)*.0513
         X(x,top/2-.044,-.322,.007,top-.211,.009,iron,METAL,.542)
       }
       for(const s of sides)X(.449*s,.502*top,-.261,.018,top,.044,nickel,METAL,.679)
       X(0,top-.069,-.265,.87,.109,.058,brass,METAL,.872)
       for(let i=0;i<9;i++)R(i*.074-.364,top-.059,-.274,i*.074-.364,top-.059,-.338,.019,carbon)
       L(.373,top-.057,-.299,.016,.016,.007,0xff512e,LIGHT,4.23)
       for(const s of sides)for(const d of sides)L(.397*s,.055,.17*d,.054,.054,.061,black,METAL)
     }
     function light(){
       X(0,.05,0,.576,.1,.391,carbon,METAL)
       for(const s of sides)X(.176*s,.237,0,.051,.294,.144,iron,METAL)
       R(0,.119,.081,0,.387,-.083,.169,black,METAL,12)
       R(0,.391,-.085,0,.402,-.092,.145,iron,METAL,12)
       R(0,.402,-.092,0,.406,-.094,.112,0x8aafff,LIGHT,12,5.48)
     }
     shafts(k,0,floor,0)
     at(0,12.724,drums)
     at(4.563,11.72,keyboard)
     at(-3.314,12.467,()=>amp(false),-.079)
     at(2.787,12.867,()=>amp(true),.22)
     at(-4.373,12.452,()=>amp(true),-.114)
     for(const [role,u,v,,scale] of chart){
       if(role==='drums')continue
       at(u,v,()=>{
         shadow(.054,0,.07,.306,.179)
         if(role==='vocal')mic(scale,!u)
         if(role==='guitar'||role==='electricBass'){
           X(0,.031,-.501,.551,.052,.303,black,METAL)
           for(let i=-2;i<=2;i++){
             X(i*.104,.072,-.501,.088,.042,.162,[0x346793,0x934c47,carbon,0x60378b,0xb45a35][i+2],METAL)
             X(i*.104,.103,-.453,.067,.014,.083,nickel,METAL)
             L(i*.104,.093,-.546,.012,.008,.012,i%2?0xd43831:0x79d074,LIGHT,1.536)
           }
           const d=Math.sign(u)
           cable([[d*.275,.042,-.518],[d*.376,.013,-.386],[d*.792,.015,-.422],[d*.81,.014,-.217],
             [d*.616,.012,.084],[d*.53,.013,.181],[d*.517,.013,.712],[d*.397,.014,1.13],[d*.448,.016,2.114]])
         }
       })
     }
     for(const s of sides){
       for(let n=0;n<3;n++)at(s*(1.94+n*1.766),13.594,light,s*.18)
       at(s*5.338,10.364,light,s*-.319)
       at(s*5.446,9.492,()=>{
         X(0,.316,0,.787,.632,.55,black,FELT)
         X(0,.681,0,.803,.14,.571,carbon,METAL)
         for(const d of sides)X(.382*d,.339,-.283,.023,.649,.024,nickel,METAL,.744)
         for(let j=-3;j<=3;j++)X(j*.097,.652,-.282,.024,.012,.012,0xb33a2c,LIGHT,3)
       })
     }
   })
 }
 window.ApolloAct={chart,visible,build,floor,center,tempo}
})()

