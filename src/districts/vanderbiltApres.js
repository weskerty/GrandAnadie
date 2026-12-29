// Terrace, après lounge, boutique and exterior glass-car rides.
;(()=>{
'use strict'
const {PI,abs,sin,cos,hypot,ceil,round}=Math,Q=PI/2,tau=2*PI,S=[-1,1]
const ash=0xb58363,oat=0xc9b8a4,pale=0xeeeeea,pine=0x557945,fern=0x758855,soil=0x423529,
      copper=0xa16441,coral=0xd5856d,wine=0x813334,amber=0xffc16b,coal=0x2e2521
const tables=[[.916,13.161],[3.599,13.162],[9.611,13.823],[12.467,13.71],[18.448,13.501]]
const bench=[[-15.812,-6.763],[-15.812,-5.415],[-15.812,-4.067],[-15.812,2.813],[-15.812,4.161],[-15.812,5.509]]
const chairs=[],beds=[[-15.184,-7.011,5.907],[-15.184,3.393,6.167]]
for(const [x,z] of tables){
   for(let s of S)chairs.push([x+.716*s,z+.031*s,-s*Q-.072])
}
const hearth=[15.567,14.369]
function block(x,z){
   const D=window.VanderbiltSummit
   if(z< -13.183){
      if(z> -13.712&&x> -14.251&&x<4.011)return true
      if(z< -18.84||x< -15.926||x>5.289)return true
      if(z> -16.931&&z< -15.598&&[ -11.639,-6.973,-2.222,2.164].some(t=>abs(t-x)<1.411))return true
      return false
   }
   if(x<D.U){
      for(let [a,b,l] of beds)if(abs(x-a)<1.338&&abs(z-b)<l*.5+.127)return true
      if(z>9.853&&z<14.082&&x> -17.633&&x< -13.492)return true
      return false
   }
   if(z<9.178)return false
   if(x< -11.39&&z<13.896)return true
   if(x> -10.529&&x< -2.096&&z<13.956){
      const d=Math.min(...D.pods.map(q=>abs(q-x)))
      if(z<10.627||d>1.567||z>13.006&&d>.841)return true
      return false
   }
   if(z<11.427&&x> -.541&&x<8.073)return true
   if(z<11.067&&x>13.816&&x<17.663)return true
   if(x> -1.638&&x<6.894&&z>14.145&&z<15.668)return true
   if(x> -1.724&&x<.083&&z<14.767)return true
   if(x> -1.602&&abs(z-15.164)<.172&&abs(x-7.823)>1.073)return true
   if(hypot(x-hearth[0],z-hearth[1])<.864)return true
   for(let [a,b] of tables)if(hypot(x-a,z-b)<.507)return true
   for(let [a,b] of chairs)if(hypot(x-a,z-b)<.336)return true
   return false
}
const AP=window.VanderbiltApres={chairs,bench,tables,block,build(d){
   const {phase}=d
   enclosure(d)
   phase(function terracePlanters(){planting(d)})
   phase(function barService(){service(d)})
   phase(function loungeChairs(){furniture(d)})
   phase(function souvenirs(){boutique(d)})
   phase(function gantry(){tracks(d)})
   for(let i=0;i<2;i++)phase(function ascentCar(){capsule(d,i)})
}}
function enclosure({kit,pane,D}){
   const {W,E,N,B,WX,NX,SX,WZ,EZ,SZ,U,V,A,Z,top:y,steel,chrome,silver,joint,white}=D
   const {B:bar,G,F}=kit(11)
   const side=(x,z,X,T,h=3.284,inside=false)=>{
      const w=hypot(X-x,T-z),n=Math.max(1,round(w/1.713)),a=Math.atan2(z-T,X-x)
      G((x+X)*.5,y,(z+T)*.5,a,()=>{
         pane(11,0,h*.5,0,w,h)
         for(let j=0;j<=n;j++){
            const u=w*(j/n-.5)
            bar(u,h*.5,.004,.074,h,.117,chrome,2)
            bar(u,h*.5,-.085,.048,h,.076,joint,2)
            if(j%3===0&&!inside)bar(u,h*.5,.139,.129,h,.211,white,2)
         }
         bar(0,.126,0,w,.247,.234,silver,2)
         bar(0,h-.027,0,w,.121,.176,chrome,2)
         if(!inside){
            bar(0,1.081,-.166,w,.05,.043,steel,2)
            for(let j=0;j<n;j++){
               bar((j/n-.5)*w,1.076,-.098,.112,.09,.162,silver,2)
            }
         }
      })
   }
   side(W,B,W,WZ,3.719)
   side(W,WZ,WX,WZ,3.731)
   side(WX,WZ,WX,N,4.614,true)
   side(WX,N,NX,N,4.636,true)
   side(NX,N,NX,EZ,4.63,true)
   side(NX,EZ,E,EZ,4.839,true)
   side(E,EZ,E,SZ,4.916,true)
   side(E,SZ,SX,SZ,4.847,true)
   side(SX,SZ,SX,B,3.822)
   side(SX,B,W,B,3.797)
   side(-1.581,15.188,6.711,15.188,4.567,true)
   side(8.926,15.188,SX,15.188,4.572,true)
   side(-1.583,9.294,-1.583,15.188,4.536,true)
   side(U,-9.699,U,9.126,4.713,true)
   // Opaque enclosure of the lounge, corridor to the boutique and the
   // lower band of the mechanical crown. Keep the terrace open to sky.
   bar(2.642,y+4.874,-2.081,36.581,.427,22.461,0x6a777a,2)
   bar(-5.331,y+4.631,-16.358,22.492,.349,7.032,steel,2)
   bar(12.96,y+4.746,-14.129,16.071,.287,4.193,steel,2)
   bar(9.703,y+4.634,12.153,22.614,.343,6.086,0xbcb9b2,8)
   bar(9.712,y+4.484,15.216,22.657,.104,.199,joint,2)
   bar(2.016,y+4.57,-11.712,35.653,.283,3.298,steel,2)
   for(let j=0;j<10;j++){
      bar(-1.109+j*2.368,y+4.421,12.181,.078,.099,5.374,0xfffbef,4)
   }
   // Vestibule between the interior stair and the outdoor terrace.
   for(let z of [-12.736,-9.787])bar(-15.322,y+2.116,z,2.614,4.318,.126,silver,2)
   for(let z of [-12.719,-9.821])bar(-16.574,y+1.741,z,.126,3.617,.092,chrome,2)
   bar(-16.519,y+3.74,-11.269,.197,1.421,2.824,joint,2)
   bar(-16.613,y+3.084,-11.269,.087,.066,2.823,D.light,4)
}


function planting({k,kit,D}){
   const {B,F,R,instances}=kit(11),y=D.top,r=k.rng(3441)
   const seeds=[],blossoms=[],oats=[]
   // Deep terrace troughs and an ash bench on each side of the west exit.
   // The planter at the lounge doubles as the outer sill.
   for(let [x,z,w,d,a] of [...beds.map(([x,z,l])=>[x,z,.891,l,0]),[2.682,14.951,.656,8.163,Q]]){
      const px=(u,v)=>x+cos(a)*u+sin(a)*v,pz=(u,v)=>z-sin(a)*u+cos(a)*v
      B(x,y+.454,z,w,.914,d,D.pearl,8,a)
      B(x,y+.958,z,w+.072,.082,d+.074,pale,8,a)
      B(x,y+1.002,z,w-.108,.016,d-.141,soil,3,a)
      if(a===0){
         B(x-.973,y+.197,z,.576,.419,d-.023,D.steel,2)
         for(let j=0;j<6;j++)B(x-.641-j*.102,y+.452,z,.089,.074,d-.089,ash,14)
         for(let j=0;j<3;j++)B(x-.534,y+.521+j*.119,z,.075,.105,d-.095,ash,14)
      }
      for(let j=0;j<d*13;j++){
         const u=(r()-.5)*(w-.186),v=(r()-.5)*(d-.204),q=px(u,v),t=pz(u,v),f=.521+r()*.624
         seeds.push([q,y+1.017,t,r()*tau,f,f,f,[0x75a951,0x6d9842,0x6b8d56,0xa2b77e,0x8d9967][j%5]])
         if(r()>.729)blossoms.push([q,y+1.027,t,r()*tau,f,f,f,[0xff9e93,0xe495ba,0xedbbdb,0xfef9e1][j%4]])
         if(r()>.861)oats.push([q,y+1.026,t,r()*tau,f,f,f])
      }
   }
   instances('SUMMIT · terrace grasses',seeds,({F})=>{
      for(let j=0;j<11;j++){
         const a=j*2.441,u=sin(a),v=cos(a),h=.204+.193*r(),d=.089+.137*r()
         F([0,0,0],[.051*v+u*d*.57,h*.66,-.051*u+v*d*.57],[u*d,h,d*v],
           [u*d*.58-.034*v,h*.64,v*d*.58+.034*u],0xd4e6b7,3)
      }
   })
   instances('SUMMIT · flower heads',blossoms,({F,R})=>{
      R(0,0,0,.064,.38,0,.008,pine,0,4)
      for(let j=0;j<5;j++){
         const a=j*tau/5
         F([.061,.372,0],[.081+.073*sin(a),.401,.063*cos(a)],[.091+.083*sin(a+.611),.458,.084*cos(a+.611)],
            [.061+.073*sin(a+1.223),.416,.073*cos(a+1.223)],0xffffff,0)
      }
   })
   instances('SUMMIT · feather reed',oats,({R})=>{
      for(let j=0;j<3;j++){
         R(0,0,0,(j-1)*.099,.454,0,.007,fern,0,4)
         R((j-1)*.099,.454,0,(j-1)*.191,.647,0,.026,oat,0,5,.004)
      }
   })
}
function service({k,kit,D,label}){
   const {B,R,F,panel,G,lathe,instances}=kit(11),y=D.top,r=k.rng(384)
   G(-15.603,y,11.969,-Q,()=>{
      B(0,1.844,-.086,3.979,3.716,2.887,D.joint,6)
      B(0,3.464,.082,4.162,.648,3.199,D.white,8)
      B(0,3.451,1.717,4.142,.679,.131,D.ink,6)
      panel(0,3.449,1.799,3.942,.481,label(6))
      B(0,.518,1.539,3.854,1.063,.916,ash,14)
      B(0,1.045,1.535,3.966,.108,1.011,pale,8)
      B(0,3.101,1.537,3.832,.068,.237,D.light,4)
      for(let j of [0,1,2])B(0,1.229+j*.518,1.386,3.724,.077,.333,D.silver,2)
      for(let s of S)B(s*1.894,1.914,1.697,.131,3.843,.13,D.chrome,2)
   })
   const glass=[],bottles=[]
   for(let j=0;j<10;j++)for(let i=0;i<3;i++){
      bottles.push([-17.022,y+1.267+i*.518,10.476+j*.337,0,1,1,1,[0xffcea5,0x8bdeb2,0xeab0bb][(j+i)%3]])
   }
   // Curved service island in the lounge with a ribbed warm timber skirt.
   B(3.798,y+.521,9.889,8.234,1.076,1.279,ash,14)
   B(3.778,y+1.104,9.898,8.493,.131,1.349,pale,8)
   B(3.814,y+2.042,9.399,7.677,1.802,.185,D.onyx,6)
   panel(3.814,y+2.389,9.526,4.923,.561,label(6))
   panel(3.814,y+1.93,9.526,3.838,.351,label(14))
   for(let j=0;j<=28;j++)B(.009+j*.276,y+1.521,9.541,.079,.68,.128,ash,14)
   for(let j=0;j<27;j++){
      if(j%4===0)bottles.push([.323+j*.252,y+1.19,9.826,0])
      else glass.push([.326+j*.254,y+1.19,9.825,0])
   }
   for(let j=0;j<26;j++){
      const a=j/25*PI
      const p=(h,t,w=1)=>[3.799+4.058*w*cos(t),y+h,10.306+.927*w*sin(t)]
      if(j===25)break
      const b=(j+1)/25*PI,c=(a+b)*.5
      F(p(.049,a),p(.049,b),p(1.041,b),p(1.041,a),ash,14)
      F(p(1.14,a,.39),p(1.14,a,1.041),p(1.14,b,1.041),p(1.14,b,.39),pale,8)
      F(p(1.038,a,1.041),p(1.038,b,1.041),p(1.14,b,1.041),p(1.14,a,1.041),pale,8)
      R(...p(.067,c,1.019),...p(.984,c,1.019),.046,0xb1835f,14,6)
      R(...p(.969,a,1.027),...p(.969,b,1.027),.021,D.warm,4,5)
   }
   for(let j=0;j<7;j++){
      const x=.557+1.069*j
      R(x,y+2.651,10.431,x,y+4.623,10.431,.014,D.steel,2,5)
      lathe(x,y+2.423,10.431,[[.211,0],[.227,.071],[.172,.176],[.039,.291]],copper,14)
      R(x,y+2.418,10.431,x,y+2.464,10.431,.201,D.warm,4,12)
   }
   instances('SUMMIT · bar stock',bottles,({lathe})=>{
      lathe(0,0,0,[[.067,.006],[.069,.227],[.031,.263],[.019,.326],[.024,.361],[.003,.363]],0x998463,18,8)
      lathe(0,0,0,[[.072,.061],[.072,.183]],0xffedca,0,8)
   })
   instances('SUMMIT · tumblers',glass,({lathe})=>{
      lathe(0,0,0,[[.044,0],[.057,.151],[.042,.153],[.039,.023]],0xd4e2ed,2,8)
   })
   G(hearth[0],y,hearth[1],0,()=>{
      // Suspended white fireplace with a small bed of glowing coals.
      lathe(0,0,0,[[.681,.018],[.733,.103],[.745,.199],[.641,.331],[.011,.335]],pale,8,31)
      lathe(0,0,0,[[.603,.34],[.761,.447],[.811,.629],[.798,.738],[.73,.931],[.384,1.486],[.191,1.846],[.166,4.601]],0xece9e1,8,36)
      panel(0,.678,-.831,.983,.416,D.ink,PI,6)
      for(let i=0;i<27;i++){
         const x=(r()-.5)*.824
         R(x,.492,-.878,x+.058,.483+r()*.281,-.877,.042,i%3?amber:coral,19,5,.003)
      }
      B(0,.459,-.856,.972,.071,.128,D.joint,2)
   })
   B(15.744,y+.439,9.986,3.998,.773,1.601,copper,14)
   B(15.743,y+.832,10.034,4.086,.139,1.607,oat,0)
   B(15.745,y+1.147,9.531,4.064,.781,.31,coral,14)
}


function furniture({k,kit,D}){
   const {B,R,lathe,instances}=kit(11),y=D.top,r=k.rng(57281)
   const place=[],cups=[],drinks=[],tarts=[]
   for(let [x,z] of tables){
      lathe(x,y,z,[[.294,.013],[.322,.025],[.321,.051],[.194,.069],[.057,.091],[.047,.657],[.195,.673]],D.joint,2,14)
      lathe(x,y,z,[[.008,.689],[.419,.689],[.429,.702],[.427,.736],[.402,.752],[.001,.752]],oat,18,25)
      R(x,y+.761,z,x,y+.912,z,.066,D.white,8,9)
      for(let i=0;i<6;i++){
         const u=x+(r()-.5)*.09,v=z+(r()-.5)*.086
         R(x,y+.908,z,u,y+1.056,v,.006,fern,0,4)
         R(u,y+1.054,v,u,y+1.123,v,.017,coral,0,4,.033)
      }
      for(let s of S){
         const a=s>0?Q:-Q
         const pose=[x+.238*s,y+.762,z+.04*s,a]
         place.push(pose)
         if(r()>.444)drinks.push([x+.103*s,y+.762,z+.291*s,a])
         else cups.push([x+.103*s,y+.762,z+.291*s,a])
         if(r()>.351)tarts.push([pose[0],y+.784,pose[2],a])
      }
   }
   instances('SUMMIT · leather chairs',chairs.map(([x,z,a])=>[x,y,z,a]),({R,F,B})=>{
      R(0,.399,0,0,.479,0,.269,ash,14,14)
      B(0,.417,0,.419,.071,.427,copper,14)
      for(let s of S)for(let t of S){
         R(s*.209,.018,t*.207,s*.149,.427,t*.146,.014,D.joint,2,6)
         R(s*.211,.008,t*.209,s*.208,.031,t*.207,.018,D.onyx,6,6)
      }
      for(let i=-5;i<5;i++){
         const a=i*.289,b=a+.289,p=(t,h,d=.249)=>[sin(t)*d,h,-cos(t)*d-(h-.44)*.124]
         F(p(a,.443),p(b,.443),p(b,.861),p(a,.861),ash,14)
         F(p(a,.443,.276),p(b,.443,.276),p(b,.861,.276),p(a,.861,.276),copper,14)
         F(p(a,.861),p(b,.861),p(b,.861,.276),p(a,.861,.276),oat,14)
      }
   })
   instances('SUMMIT · side plates',place,({lathe,B})=>{
      lathe(0,0,0,[[.002,.001],[.091,.001],[.126,.013],[.123,.025],[.107,.021],[.092,.014],[.001,.014]],pale,8,14)
      B(.021,.009,.152,.194,.013,.024,D.silver,2)
      B(-.046,.019,-.153,.151,.009,.018,D.silver,2)
   })
   instances('SUMMIT · cortados',cups,({R,lathe})=>{
      lathe(0,0,0,[[.031,.002],[.041,.026],[.049,.094],[.041,.093],[.039,.058]],pale,8,12)
      R(0,.072,0,0,.084,0,.041,coal,14,11)
      R(0,.083,0,0,.089,0,.019,oat,0,8)
      R(.043,.035,0,.069,.061,0,.007,pale,8,5)
      R(.069,.061,0,.045,.079,0,.007,pale,8,5)
   })
   instances('SUMMIT · stem glasses',drinks,({lathe})=>{
      lathe(0,0,0,[[.001,.002],[.041,.002],[.039,.011],[.006,.017],[.005,.142],
         [.031,.162],[.053,.221],[.052,.236],[.042,.244],[.046,.218]],D.chrome,2,9)
      lathe(0,0,0,[[.017,.161],[.042,.209],[.004,.212]],wine,18,9)
   })
   instances('SUMMIT · fruit pastry',tarts,({R,sphere})=>{
      R(0,0,0,0,.022,0,.074,0xb97f44,14,11)
      R(0,.02,0,0,.037,0,.069,0xffdc9c,0,11)
      for(let j=0;j<5;j++)sphere(.034*cos(j*1.257),.047,.039*sin(j*1.257),.021,.017,.021,j%2?wine:coral,8)
   })
}
function boutique({kit,D,pane,label}){
   const {B,G,R,panel,instances}=kit(11),y=D.top
   B(-5.221,y+1.732,-19.222,21.991,3.436,.581,D.onyx,6)
   B(-5.231,y+3.592,-19.184,22.013,.396,.474,D.white,8)
   B(-5.143,y+1.991,-13.494,17.987,3.924,.204,D.joint,2)
   panel(-5.127,y+2.264,-13.365,6.432,.738,label(7))
   panel(-5.137,y+1.972,-13.629,6.429,.738,label(0),PI)
   B(-5.127,y+3.731,-13.368,17.624,.075,.092,D.warm,4)
   const models=[],packs=[]
   for(let j=0;j<11;j++){
      const x=-15.223+j*1.941
      B(x-.974,y+1.677,-18.972,.067,3.35,.697,ash,14)
      B(x,y+4.314,-16.637,.073,.057,5.697,D.light,4)
      for(let i=0;i<5;i++){
         const h=y+.354+i*.573
         B(x,h,-18.734,1.805,.082,.632,D.white,8)
         B(x,h-.059,-18.609,1.796,.034,.146,D.warm,4)
         for(let a=0;a<5;a++)packs.push([x-.681+a*.331,h+.044,-18.699,0,.91,.91,.91,[0xffcbc0,0xcfe2f3,0xd0ecb9][(a+i+j)%3]])
      }
   }
   for(let x of [-11.639,-6.973,-2.222,2.164]){
      B(x,y+.451,-16.282,2.484,.921,1.074,ash,14)
      B(x,y+.929,-16.282,2.581,.113,1.113,D.white,8)
      for(let j=0;j<5;j++)models.push([x-.96+j*.483,y+.993,-16.31,.192])
   }
   instances('SUMMIT · architectural models',models,({B,R})=>{
      B(0,.023,0,.306,.042,.281,D.joint,6)
      B(0,.154,0,.141,.223,.147,D.chrome,2)
      B(-.014,.296,0,.098,.079,.112,D.silver,2)
      B(-.026,.367,0,.061,.088,.092,D.chrome,2)
      R(-.044,.411,0,-.044,.529,0,.007,D.white,2,5)
   })
   instances('SUMMIT · boxed prints',packs,({B})=>{
      B(0,.151,0,.209,.296,.181,0xc4d6e9,0)
      B(0,.116,.094,.204,.082,.022,D.joint,6)
      B(0,.124,.109,.124,.023,.009,D.white,0)
   })
}


function tracks({kit,pane,label,D}){
   const {B,R,panel}=kit(11),y=D.top,cap=D.TH+4.874,h=cap-y
   for(let x of [-10.364,-6.295,-2.234]){
      B(x,y+h*.5,9.929,.229,h,.738,D.joint,2)
      B(x,y+h*.5,10.299,.154,h,.095,D.chrome,2)
      for(let j=0;j<14;j++){
         B(x,y+j*3.096+.362,9.254,.239,.243,1.596,D.steel,2)
         B(x,y+j*3.096+.356,10.361,.371,.139,.121,D.silver,2)
      }
   }
   B(-6.296,cap,9.575,8.439,.794,1.992,D.joint,2)
   B(-6.294,cap+.436,9.561,8.496,.127,2.112,D.chrome,2)
   for(let x of D.pods){
      for(let s of S){
         R(x+s*1.742,y,10.171,x+s*1.742,cap,10.171,.056,D.chrome,2,7)
         R(x+s*1.671,y,10.113,x+s*1.671,cap,10.113,.027,D.steel,2,6)
         B(x+s*1.071,y+1.529,13.864,.168,3.062,.176,D.silver,2)
         B(x+s*.998,y+1.356,13.976,.055,2.699,.058,D.light,4)
         B(x+s*1.506,y+.153,13.783,.908,.291,.122,D.steel,2)
         pane(11,x+s*1.536,y+1.721,13.79,.833,3.044)
      }
      B(x,y+3.112,13.772,4.058,.614,.237,D.joint,6)
      panel(x,y+3.112,13.929,3.054,.357,label(13))
      B(x,y+2.814,13.891,2.094,.043,.122,D.light,4)
      B(x,y+.024,13.649,1.976,.063,.492,D.steel,2)
   }
   for(let x of [-10.467,-6.296,-2.125]){
      pane(11,x,y+1.657,11.506,4.507,3.278,Q)
      B(x,y+3.324,11.527,.141,.159,4.609,D.silver,2)
      B(x,y+.123,11.507,.178,.246,4.581,D.steel,2)
   }
}
function capsule({kit,pane,D},i){
   const id=12+i,{B,G,R,panel}=kit(id),y=D.top
   G(D.pods[i],y,D.pz,0,()=>{
      B(0,.019,0,3.514,.119,2.998,D.silver,2)
      B(0,.083,0,3.418,.031,2.879,0x484f52,6)
      B(0,3.247,0,3.611,.211,3.063,D.steel,2)
      B(0,3.368,0,3.664,.068,3.104,D.white,2)
      B(0,3.119,0,3.396,.067,2.863,D.white,2)
      B(0,3.476,-.936,2.417,.206,.781,D.joint,2)
      for(let s of S){
         B(s*1.152,3.049,0,.074,.076,2.581,D.light,4)
         B(s*1.185,.123,0,.019,.052,2.668,D.silver,2)
         for(let t of S){
            B(s*1.697,1.634,t*1.428,.128,3.147,.134,D.chrome,2)
            B(s*1.734,1.54,t*1.438,.092,2.887,.082,D.steel,2)
            B(s*1.476,.284,t*1.454,.159,.387,.107,D.steel,2)
         }
         pane(id,s*1.684,1.591,0,2.881,2.991,s*Q)
         R(s*1.556,1.081,-1.304,s*1.556,1.081,1.319,.037,D.chrome,2,7)
         B(s*1.701,.199,0,.119,.271,2.856,D.joint,2)
         B(s*1.701,3.007,0,.124,.272,2.896,D.joint,2)
         B(s*1.292,1.564,-1.453,.089,2.969,.068,D.steel,2)
         B(s*.858,1.592,1.429,.074,3.044,.091,D.chrome,2)
         pane(id,s*1.273,1.616,1.419,.786,3.014)
         B(s*1.291,.207,1.431,.817,.252,.076,D.steel,2)
         B(s*1.273,1.339,1.447,.212,.462,.113,D.joint,6)
         B(s*1.272,1.391,1.364,.058,.087,.058,D.light,4)
         B(s*1.484,2.93,-1.481,.232,.294,.272,D.silver,2)
      }
      pane(id,0,1.592,-1.428,3.412,3.048,PI)
      pane(id,0,1.624,1.42,1.674,2.961)
      R(-1.556,1.081,-1.323,1.556,1.081,-1.323,.037,D.chrome,2,7)
      B(0,.226,-1.434,3.444,.271,.139,D.steel,2)
      B(0,2.962,-1.451,3.464,.292,.122,D.steel,2)
      B(0,3.014,1.428,3.444,.239,.118,D.chrome,2)
      B(0,2.936,1.438,2.786,.057,.117,D.light,4)
   })
}
})()
