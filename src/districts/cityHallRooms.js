// Public interpretation of City Hall's historic reception suite
// and the Council Chamber. See research/cityHallRotunda.md.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,hypot,atan2,sqrt,ceil,floor,round,PI:pi}=Math
const both=[-1,1],tau=pi*2,H=pi*.5
// South suite. The public rooms follow the American furniture and
// decorative vocabulary of the Federal era. The paintings are studies
// made for this scene. The flanking rooms share the portico wall line.
const span=8.539,wing=19.537,north=5.318,south=14.699,side=10.541,gate=7.358
const axis=(south+north)*.5,leaf=2.048,cornice=5.066
const portrait=['merchant','diplomat','regent','clerk']
function governorBlock(x,z){
   const u=abs(x)
   if(z<north+.299)return u>.777
   if(u<span-.338){
      if(z>south-.846)return true
      if(z<north+1.132)return u>1.136
      if(u>span-.783&&abs(z-gate)>.793)return true
      if(z>south-1.533&&(abs(u-4.824)<.956||abs(u-1.639)<.526||abs(u-7.343)<.552))return true
      if(abs(z-axis)<1.367&&u>span-1.176)return true
      return false
   }
   if(u<span+.573)return abs(z-gate)>.757
   if(u>wing-.879||z>side-.781||z<north+.516)return true
   // Keep both end rooms connected around the long writing table.
   if(x>0){
      if(abs(u-14.013)<2.903&&abs(z-8.219)<1.197)return true
      if(u>wing-1.058)return true
   }else{
      if(abs(u-14.216)<2.338&&z<north+1.624)return true
      if(abs(u-13.497)<2.194&&z>side-1.429)return true
      if((abs(u-17.117)<.641||abs(u-10.513)<.625)&&z>9.346)return true
   }
   return false
}
function bridge(f,P,northEnd){
   const {B,G,net,door,strip,pendant,m}=f
   const half=northEnd?1.087:1.201,southward=northEnd?10.617:north-P.center
   const finish=northEnd?m.red:m.parquet
   // Use exactly the vertices of the upper rotunda's floor for a
   // seamless join. A tangent box leaves a thin wedge by each jamb.
   G(0,0,P.center,northEnd?H:0,()=>{
      const a=P.galleryR,angle=tau/160
      net(10,1,(u,v,i)=>{
         const t=(i-5)*angle,b=a*cos(t)
         return [a*sin(t),0,b+(southward-b)*v]
      },finish)
      const width=southward-a+.53
      for(let s of both){
         B((half+.109)*s,2.253,southward-width*.5-.023,.241,4.647,width-.046,m.celadon)
         B((half-.033)*s,.165,southward-width*.5,.125,.366,width-.083,m.light)
         B((half-.024)*s,4.119,southward-width*.5,.149,.108,width-.104,m.ivory)
         B((half-.026)*s,4.221,southward-width*.5,.231,.094,width-.093,m.plaster)
      }
      B(0,4.427,southward-width*.5,2*half+.452,.288,width+.101,m.plaster)
      pendant(0,4.301,southward-width*.473,1.029,.83)
      if(northEnd)G(0,0,a-.035,pi,()=>door(0,0,0,2.173,3.451,-1.127,true))
   })
}
function roomBand(f,w,plain=false){
   if(w>4.344)w-=.054
   const {B,P,R,m,C}=f
   B(0,.609,.046,w,1.233,.077,m.wash)
   B(0,.126,.094,w+.002,.247,.107,m.plaster)
   B(0,.256,.117,w-.008,.052,.083,m.ivory)
   B(0,1.229,.139,w+.006,.073,.131,m.ivory)
   B(0,1.297,.171,w+.011,.064,.158,m.plaster)
   B(0,4.329,.063,w,.103,.197,m.plaster)
   B(0,4.531,.038,w,.327,.145,m.ivory)
   B(0,4.696,.126,w,.113,.261,m.plaster)
   B(0,4.912,.218,w,.176,.501,m.plaster)
   B(0,4.997,.314,w,.114,.752,m.ivory)
   if(!plain){
      const n=round(w/1.661)
      for(let i=0;i<n;i++)B(w*((i+.5)/n-.5),4.535,.134,w/n-.284,.157,.046,m.blue)
      if(!C){
         const n=round(w/.293)
         for(let i=0;i<n;i++)B(w*((i+.5)/n-.5),4.789,.208,.156,.154,.217,m.cornice)
      }
   }
}
function glazedSilk(f,w,arch=true){
   const {B,P,R,net,wire,plate,orb,arc,fan,strip,m,C}=f
   const r=w*.473,h=arch?3.021:3.451,peak=arch?.91:.281
   B(0,2.099,.097,w+.186,4.149,.198,m.plaster)
   B(0,2.163,.174,w-.016,3.986,.131,m.ivory)
   plate('casement',0,2.095,.247,w-.263,3.772,0,0,0,m.screen)
   B(0,2.164,.278,.073,3.741,.064,m.ivory)
   B(0,2.238,.286,w-.224,.077,.082,m.plaster)
   B(0,h,.297,w-.167,.082,.088,m.ivory)
   B(0,.128,.199,w+.317,.182,.392,m.stone)
   if(arch){
      arc(0,h,.248,r+.027,peak+.116,.127,.211,m.plaster)
      arc(0,h,.291,r+.136,peak+.208,.067,.153,m.ivory)
      for(let i=1;i<6;i++)wire(0,h,r*.953*cos(i*pi/6),h+peak*sin(i*pi/6),.31,.039,m.ivory,.045)
      arc(0,h,.339,.337,.309,.048,.046,m.plaster,10)
   }else B(0,4.102,.134,w+.412,.122,.352,m.plaster)
   // Two pleated falls gathered by a pair of gilt rope ties. The
   // projecting folds, upper swag and tails are one woven atlas.
   const [X,Y,W,D]=m.atlas.silk
   const silk=(n,r,fn)=>net(n,r,(u,v)=>{
      const [x,y,z,U=u,V=v]=fn(u,v)
      return [x,y,z,(X+3+(W-6)*U)/m.width,1-(Y+3+(D-6)*(1-V))/m.height]
   },m.paint)
   const width=y=>.358+.062*cos(y*1.617)-.133*Math.exp(-((y-1.981)**2)*5.3)
   for(let s of both){
      B(s*(r+.067),2.086,.203,.101,3.921,.277,m.plaster)
      silk(C?6:12,14,(u,v)=>{
         const y=.136+3.92*v,t=width(y)
         return [s*(r+.136-u*t),y+.042*cos(u*8.341),.383+.061*sin(u*23.722)+.096*(1-v)]
      })
      R(s*(r-.128),1.97,.452,s*(r+.161),2.031,.461,.032,m.edge,6)
      orb(s*(r-.011),1.881,.491,.041,.113,.048,m.gold,0,true)
      orb(s*r,3.979,.451,.099,.122,.113,m.edge,0,true)
      orb(s*r,3.978,.548,.063,.081,.049,m.gold,0,true)
   }
   silk(C?12:20,5,(u,v)=>{
      const bow=sin(pi*u)
      return [(2*u-1)*r,3.993-.503*bow+v*(.141+.325*bow),.437+.037*sin(v*13.255)+.046*bow,v,u]
   })
   const n=C?7:15
   for(let i=0;i<n;i++){
      const u=(i+.5)/n
      orb((2*u-1)*r,3.94-.506*sin(pi*u),.522,.033,.082,.025,m.edge,0,true)
   }
}
function lustre(f,x,z,y,major=true){
   const {B,G,P,R,orb,lathe,hoop,disc,net,wire,blossom,m,C}=f
   G(x,y,z,0,()=>{
      const lift=cornice-y
      blossom(0,lift-.03,0,.437,m.light,true,12)
      R(0,.238,0,0,lift-.053,0,.027,m.bronze,6)
      for(let j=0;j<5;j++)orb(0,.173+j*.104,0,.046,.053,.046,m.edge,0,true)
      lathe(0,0,0,[[-.354,.016],[-.273,.097],[-.195,.114],[-.106,.292],[-.069,.351],[-.024,.352],[.018,.318],[.073,.362],[.114,.363],[.136,.286],[.266,.173],[.312,.071],[.422,.049]],m.gold,16)
      lathe(0,0,0,[[-.079,.359],[-.039,.357],[.017,.336],[.024,.329]],m.bronze,16)
      disc(0,.112,0,.347,m.edge)
      const candle=(r,y,g,outer)=>{
         const a=r*.574
         wire(.181,y+.081,a,y-.094,0,.026,m.gold)
         wire(a,y-.094,r-.047,y-.037,0,.023,m.edge)
         wire(r-.043,y-.041,r,y+.076,0,.027,m.gold)
         wire(r-.07,y+.051,r+.074,y+.051,0,.018,m.edge,.067)
         B(r,y+.101,0,.047,.093,.047,m.bronze)
         R(r,y+.139,0,r,y+.226,0,.026,m.ivory,5)
         orb(r,y+.301,0,.037,.091,.038,m.lamp,.033,true)
         if(g)P(r,y+.307,0,.487,.527,m.halo)
         if(outer&&!C){
            R(a,y-.093,0,a,y-.221,0,.006,m.gold,3)
            orb(a,y-.247,0,.022,.064,.023,m.edge,0,true)
         }
      }
      const n=major?12:8
      for(let i=0;i<n;i++)G(0,0,0,tau*i/n,()=>{
         candle(major?.873:.666,.054,i%2===0,true)
         if(major&&i%2===0)candle(.578,.496,true,false)
         if(i%2===0)R(.279,.089,0,.076,.934,0,.009,m.edge,4)
         orb(.342,.071,0,.038,.05,.055,m.edge,0,true)
      })
      if(major){
         lathe(0,0,0,[[.443,.049],[.509,.217],[.577,.215],[.641,.109],[.683,.061],[.747,.069]],m.bronze,12)
         orb(0,.749,0,.086,.091,.085,m.edge,0,true)
      }
      for(let a of [0,H])P(0,.084,0,2.968,1.478,m.halo,a)
   })
}
function chair(f,x,z,a,cloth=null,wide=false){
   const {B,G,P,R,orb,plate,strip,wire,shadow,m,C}=f
   G(x,0,z,a,()=>{
      const d=wide?.343:.255,c=cloth||m.leather
      B(0,.417,.009,2*d,.091,.495,m.dark)
      B(0,.486,.016,2*d-.011,.069,.474,c)
      B(0,.759,-.224,2*d-.039,.467,.072,c,0,-.117)
      B(0,1.019,-.259,2*d+.017,.058,.069,m.mahogany)
      B(0,.963,-.202,2*d-.067,.012,.021,m.gold)
      for(let s of both){
         const u=s*(d-.024)
         B(u,.497,-.219,.044,1.016,.051,m.dark,0,-.09)
         B(u,.216,.219,.052,.428,.056,m.mahogany,0,.071,0)
         B(u,.066,.235,.059,.046,.056,m.bronze)
         if(wide){
            B(u,.654,0,.056,.047,.501,m.mahogany,0,.093)
            B(u,.576,.203,.039,.136,.038,m.dark)
            orb(u,.683,.237,.041,.037,.038,m.gold,0,true)
         }
      }
      shadow(0,.016,0,d*6.819,1.543)
   })
}
function sofa(f,x,z,a,width=2.094){
   const {B,G,P,orb,arc,strip,shadow,plate,m,C}=f
   G(x,0,z,a,()=>{
      const w=width
      B(0,.377,0,w,.203,.624,m.mahogany)
      B(0,.511,.027,w-.172,.108,.575,m.linen)
      B(0,.748,-.289,w-.053,.51,.093,m.dark,0,-.081)
      B(0,.751,-.215,w-.203,.401,.106,m.linen,0,-.066)
      B(0,.973,-.304,w+.016,.044,.107,m.gold)
      for(let s of both){
         const x=s*(w*.5-.077)
         B(x,.704,.026,.106,.076,.659,m.mahogany,0,.041)
         B(x,.598,.286,.072,.164,.071,m.dark)
         orb(x,.637,.359,.039,.055,.027,m.edge,0,true)
         for(let t of both)B(x,.163,t*.253,.07,.321,.087,m.dark,0,0,-s*.073)
      }
      shadow(0,.017,0,w*1.864,2.047)
   })
}
function desk(f,x,z,w,d,a,h=.824,cabinet=false){
   const {B,G,orb,plate,strip,shadow,m,C}=f
   G(x,0,z,a,()=>{
      B(0,h-.038,0,w,.076,d,m.mahogany)
      B(0,h-.096,0,w-.043,.041,d-.026,m.oak)
      B(0,h-.151,0,w-.123,.127,d-.103,m.dark)
      for(let s of both)for(let t of both){
         const X=s*(w*.5-.113),Z=t*(d*.5-.094)
         B(X,.336,Z,.078,h-.164,.074,m.mahogany)
         B(X,h-.267,Z,.094,.111,.096,m.oak)
         B(X,.044,Z,.081,.089,.076,m.bronze)
      }
      if(cabinet){
         const H=h+.329
         B(0,H,-d*.252,w-.086,.657,d*.432,m.dark)
         B(0,H+.337,-d*.251,w-.016,.051,d*.451,m.mahogany)
         for(let i=-1;i<=1;i++){
            const u=i*(w-.161)/3
            B(u,H,.017,(w-.24)/3,.562,.069,m.mahogany)
            strip(u,H,.066,(w-.433)/3,.523,.051,m.oak,.024)
            orb(u,H-.047,.113,.027,.022,.03,m.gold,0,true)
         }
      }
      shadow(0,.019,0,w*1.779,d*2.296)
   })
}
function hearth(f,s){
   const {B,G,orb,plate,strip,shadow,frame,blossom,door,wire,m,C}=f
   G(span*s,0,axis,-s*H,()=>{
      B(0,.689,.093,2.837,1.391,.191,m.plaster)
      B(0,.427,.198,1.88,.872,.089,m.onyx)
      B(0,.122,.279,1.983,.245,.186,m.dark)
      B(0,.806,.273,2.032,.051,.07,m.gold)
      B(0,1.291,.271,2.891,.133,.404,m.ivory)
      B(0,1.398,.259,3.065,.082,.551,m.light)
      B(0,.04,.377,2.056,.081,.617,m.base)
      for(let j of both){
         B(1.172*j,.631,.232,.344,1.173,.219,m.light)
         B(1.186*j,.673,.348,.214,1.131,.067,m.plaster)
         B(1.18*j,.142,.315,.376,.289,.283,m.ivory)
         B(1.179*j,1.107,.321,.384,.147,.217,m.ivory)
         blossom(1.185*j,1.133,.471,.091,m.stone,false,6)
         B(.703*j,.247,.457,.041,.423,.042,m.bronze)
         orb(.703*j,.467,.456,.056,.069,.059,m.gold,0,true)
         B(.737*j,.116,.407,.073,.076,.34,m.iron)
      }
      frame(0,2.836,.078,2.178,2.503,s>0?'merchant':'regent')
      shadow(0,.017,.294,4.796,1.911)
      for(let t of both){
         const u=(gate-axis)*t*s
         if(t>0){
            const h=3.19
            B(u,h+.158,.13,leaf+.435,.281,.292,m.plaster)
            B(u,h+.289,.218,leaf+.620,.099,.387,m.ivory)
            for(let j of both){
               B(u+j*(leaf*.5+.082),h*.5,.067,.163,h,.251,m.ivory)
               B(u+j*(leaf*.5+.164),h*.5,.15,.064,h,.321,m.plaster)
            }
         }else{
            B(u,1.716,.236,leaf+.333,3.437,.274,m.plaster)
            door(u,0,.393,leaf,3.188,false,false,0)
            frame(u,3.899,.143,.689,.648,'diplomat')
         }
         if(t>0)frame(u,3.887,.061,.689,.668,'clerk')
      }
   })
}
function gilt(f,study=true){
   const {B,G,R,disc,net,hoop,orb,leaf,wire,frame,lathe,blossom,plate,shadow,m,C}=f
   // Convex mirror, chased leaves and Federal eagle.
   G(0,3.184,.174,0,()=>{
      hoop(0,0,0,.479,m.bronze)
      disc(0,0,.049,.451,m.haze,false)
      orb(0,.003,.069,.397,.386,.062,m.haze)
      hoop(0,0,.086,.471,m.gold)
      for(let i=0;i<24;i++){
         const t=i*tau/24
         orb(.478*cos(t),.477*sin(t),.157,.028,.024,.026,m.edge,t,true)
      }
      for(let s of both){
         wire(s*.042,.644,s*.433,.811,.092,.076,m.gold)
         for(let j=0;j<7;j++){
            const x=(.119+j*.048)*s
            wire(x,.661+j*.021,x+s*.087,.539+j*.032,.139,.047,m.edge)
         }
         for(let i=0;i<4;i++)leaf((.19+i*.035)*s,-.568+.011*i,.136+.013*i,.096,.232,.051,(.238+i*.191)*s,i%2?m.gold:m.edge,s*(.384+i*.271))
         wire(.172*s,-.441,.086*s,-.661,.108,.041,m.gold)
      }
      orb(0,.582,.106,.108,.162,.091,m.gold,0,true)
      orb(.041,.732,.129,.054,.058,.069,m.edge)
      orb(.091,.727,.128,.062,.027,.044,m.gold,0,true)
      orb(0,-.659,.113,.081,.099,.076,m.edge,0,true)
   })
   for(let s of both)frame(1.521*s,2.74,.049,1.633,2.377,portrait[(s>0?1:0)+(study?0:2)])
   // A small anonymous bust in pale marble.
   G(0,0,.319,0,()=>{
      B(0,.094,0,.623,.181,.557,m.stone)
      B(0,.644,0,.456,.931,.426,m.light)
      B(0,1.132,0,.586,.138,.516,m.ivory)
      B(0,1.238,0,.626,.076,.56,m.light)
      lathe(0,0,1.261,[[0,.159],[.093,.116],[.171,.159]],m.stone,9)
      orb(0,1.557,-.016,.276,.163,.141,m.ivory)
      orb(0,1.657,.023,.151,.191,.13,m.light)
      orb(.004,1.893,.055,.114,.181,.117,m.ivory,-.097)
      orb(-.016,1.946,.023,.129,.144,.116,m.marble,-.091)
      orb(.016,1.877,.157,.022,.046,.047,m.light,0,true)
      for(let s of both){
         B(s*.117,1.601,.141,.085,.312,.031,m.marble,0,0,-s*.541)
         orb(s*.046,1.904,.152,.024,.012,.029,m.stone,.093*s,true)
      }
      shadow(0,.019,0,1.267,1.22)
   })
}
function salon(f,s,stage){
   const {B,G,P,plate,strip,frame,wire,shadow,m,C}=f
   const w=wing-span,d=side-north,x=.5*(span+wing),z=.5*(north+side)
   B(s*x,-.149,z,w,.298,d,m.parquet)
   B(s*x,cornice+.119,z,w,.238,d,m.plaster)
   G(s*x,0,north,0,()=>{
      B(0,2.556,-.062,w,5.147,.127,m.blue)
      roomBand(f,w)
      for(let j=0;j<4;j++){
         const X=w*((j+.5)/4-.5)
         frame(X,2.791,.062,1.559,2.136,portrait[(j+(s>0?1:0))%4])
      }
   })
   G(s*x,0,side,pi,()=>{
      B(0,2.553,-.076,w,5.155,.16,m.blue)
      roomBand(f,w)
   })
   G(s*wing,0,z,-s*H,()=>{
      B(0,2.536,-.101,d+.111,5.124,.202,m.blue)
      roomBand(f,d)
   })
   G(s*span,0,gate,s*H,()=>{
      for(let t of both){
         B(t*(leaf*.5+.113),1.628,.098,.204,3.274,.267,m.ivory)
         B(t*(leaf*.5+.221),1.621,.121,.046,3.283,.299,m.plaster)
      }
      B(0,3.339,.076,leaf+.52,.227,.334,m.ivory)
      B(0,3.49,.102,leaf+.703,.086,.433,m.plaster)
      B(0,4.784,.065,2.831,.274,.231,m.ivory)
      G((gate-side+1.051)*s,0,.056,0,()=>frame(0,2.567,0,1.033,1.236,s>0?'merchant':'diplomat'))
   })
   for(let j=0;j<3;j++)stage(function salonCurtain(){
      G((10.647+j*2.9725)*s,0,side,pi,()=>glazedSilk(f,1.871,false))
   })
   stage(function carvedMirror(){G(s*wing,0,z,-s*H,()=>gilt(f,s>0))})
   stage(function salonFurniture(){
      if(s>0){
         desk(f,14.013,8.219,4.347,1.258,0,.801)
         for(let j=-2;j<=2;j++)for(let t of both)chair(f,14.015+j*.857,8.219+.852*t,t>0?pi:0,m.vermilion)
         for(let t of both)chair(f,14.015+2.417*t,8.214,-t*H,m.vermilion,true)
         desk(f,18.991,6.273,1.46,.512,-H,.721,true)
         desk(f,18.991,9.481,1.46,.512,-H,.721,true)
      }else{
         sofa(f,-14.265,5.89,0,2.715)
         for(let x of [-16.086,-12.381])chair(f,x,5.949,-.057,null,true)
         desk(f,-13.476,9.944,3.596,.717,pi,.843,true)
         for(let x of [-17.12,-10.512])chair(f,x,9.873,pi,.0,true)
         desk(f,-19.003,9.567,1.364,.574,H,.818)
      }
   })
   stage(function salonCandles(){lustre(f,s*x,z,3.406,false)})
}
function suiteShell(f,P){
   const {B,G,P:plane,net,plate,shadow,wire,door,frame,strip,arc,blossom,m,C}=f
   const d=south-north,w=span*2
   B(0,-.153,axis,w,.306,d,m.parquet)
   B(0,cornice+.136,axis,w,.272,d,m.plaster)
   B(0,.007,axis,14.567,.014,4.641,m.ochre)
   for(let s of both){
      B(s*7.143,.017,axis,.081,.008,4.483,m.linen)
      B(0,.017,axis+s*2.194,14.217,.008,.076,m.linen)
      B(s*7.047,.019,axis,.024,.009,4.252,m.bronze)
      B(0,.019,axis+s*2.114,14.046,.009,.028,m.bronze)
      B(s*(span+1.182)*.5,2.541,north-.086,span-1.182,5.172,.174,m.blue)
      G(s*(span+1.184)*.5,0,north,0,()=>roomBand(f,span-1.183))
      G(s*span,0,gate,-s*H,()=>{
         B(0,4.144,0,leaf,1.917,.252,m.blue)
         for(let t of both){
            const w=t>0?south-gate-leaf*.5:gate-north-leaf*.5
            const x=s*t*(leaf*.5+w*.5)
            B(x,2.531,0,w,5.137,.251,m.blue)
            G(x,0,.123,0,()=>roomBand(f,w,w<2))
         }
      })
   }
   B(0,4.257,north-.091,2.389,1.854,.217,m.blue)
   B(0,4.329,north+.063,2.379,.103,.197,m.plaster)
   B(0,4.531,north+.038,2.379,.327,.145,m.ivory)
   B(0,4.535,north+.133,2.01,.157,.046,m.blue)
   B(0,4.696,north+.126,2.393,.113,.261,m.plaster)
   B(0,4.912,north+.218,2.394,.176,.501,m.plaster)
   B(0,4.997,north+.314,2.396,.114,.752,m.ivory)
   for(let s of both){
      B(s*1.291,1.672,north,.185,3.36,.267,m.plaster)
      B(s*1.394,1.711,north+.073,.113,3.438,.253,m.ivory)
      B(s*1.147,1.672,north+.11,.076,3.37,.182,m.ivory)
      wire(0,4.072,1.509*s,3.661,north+.143,.102,m.ivory,.217)
      wire(0,3.991,1.466*s,3.589,north+.143,.067,m.cornice,.19)
   }
   B(0,3.477,north,2.871,.311,.315,m.plaster)
   B(0,3.641,north+.062,3.064,.076,.422,m.ivory)
   net(2,1,(u,v)=>[(u-.5)*2.911,3.569+v*.467*(1-abs(2*u-1)),north+.168],m.ivory)
   G(0,0,south,pi,()=>{
      B(0,2.536,-.056,w,5.179,.143,m.blue)
      roomBand(f,w)
   })
   for(let t of [0,1]){
      const r=t?.719:.496
      for(let s of both){
         B(0,5.025,axis+s*(d*.5-r),w-2*r,.085,.094,t?m.ivory:m.cornice)
         B(s*(span-r),5.023,axis,.091,.086,d-2*r+.093,t?m.ivory:m.cornice)
      }
   }
}
function governor(f,P,stage){
   const {G,B,P:plane,frame,shadow,m,C}=f
   stage(function suiteRoom(){bridge(f,P,false);suiteShell(f,P)})
   for(let s of both){
      stage(function suiteFireplace(){hearth(f,s)})
      stage(function suitePaintings(){
         for(let j=0;j<3;j++)frame(s*(2.704+2.273*j),2.75,north+.093,1.474,2.327,portrait[(j+(s>0?0:2))%4])
         for(let j=0;j<2;j++)chair(f,s*(2.131+.693*j),north+.523,0,null,true)
         sofa(f,s*4.639,north+.511,0,2.089)
         for(let j=0;j<2;j++)chair(f,s*(6.019+.682*j),north+.495,0,null,true)
         for(let j of [-1,1])chair(f,s*(4.883+.361*j),south-.627,pi,null,true)
         for(let x of [1.639,7.343])chair(f,s*x,south-.659,pi)
      })
      stage(function sideReception(){salon(f,s,stage)})
   }
   for(let j=-2;j<=2;j++)stage(function drapery(){G(3.28*j,0,south,pi,()=>glazedSilk(f,2.148))})
   for(let j=-1;j<=1;j++)stage(function ballroomCandles(){lustre(f,5.154*j,axis,3.293,true)})
}
function governorPaths(P){
   const y=P.floorY+P.upper
   const q=[[[0,1.182,y],[0,13.551,y]],[[0,7.05,y],[0,7.037],[4.293,7.038],[7.071,7.434],[7.063,12.969],[-7.133,12.975],[-7.147,7.39],[0,7.051,y]]]
   for(let t of both){
      q.push([[.533*t,1.211,y],[.533*t,6.722],[.524*t,axis],[6.811*t,axis,y]])
      q.push([[.109,1.117,y],[.107,gate],[t*10.105,gate],[t*10.138,t<0?7.211:6.333],[t*17.981,t<0?7.257:6.341],[t*18.039,8.178,y]])
   }
   q.push([[10.351,6.692,y],[10.356,9.621],[17.953,9.625],[18.006,6.542,y]])
   q.push([[-10.393,gate,y],[-10.387,8.605],[-18.231,8.592],[-18.269,7.281,y]])
   return q
}
// East suite. All dimensions below use a single room-local frame.
// The east wall is v=0. The painted gallery, desks, paired stairs,
// upholstery, aisle checks and usable balcony share these offsets.
const vestibule=10.617,daisX=30.623,depth=daisX-vestibule
const half=6.893,seatZ=9.379,seatPitch=.941,seatRows=8
const stairInner=4.186,stairOuter=5.474,stairAxis=(stairInner+stairOuter)*.5
const stairBegin=13.033,stairEnd=17.287,stairCount=17,tier=2.856
const flight=(stairEnd-stairBegin)/stairCount,rise=tier/stairCount,sideEnd=9.142
const daisHalf=4.517,daisEnd=2.723,riser=.168
function chamberDeck(x,z,y){
   const u=abs(z-window.CityHallRotunda.plan.center),v=daisX-x
   if(v<daisEnd+.27&&u<daisHalf+.27)return v<daisEnd&&u<daisHalf?riser*2:riser
   if(u>stairInner&&u<stairOuter&&v>stairBegin&&v<=stairEnd){
      return rise*min(stairCount,max(0,ceil((v-stairBegin)/flight-1e-7)))
   }
   if(y>tier-.51&&(v>=stairEnd||u>=stairOuter&&v>sideEnd))return tier
   return 0
}
function chamberBlock(x,z,y){
   const u=abs(z-window.CityHallRotunda.plan.center),v=daisX-x
   if(y>tier-.528&&!(u>stairInner-.081&&u<stairOuter+.087&&v<stairEnd+.267&&v>stairBegin)){
      if(v>depth-.689||u>half-.342)return true
      if(v>=stairEnd+.233){
         if(v>depth-.961&&u>1.411)return true
         return false
      }
      return v<sideEnd+.298||u<stairOuter+.291
   }
   if(v>depth-.522)return u>.79
   if(u>half-.531||v<.593)return true
   if(v>stairBegin+.354&&v<stairEnd+.271&&u>stairInner-.173&&u<stairOuter+.183&&
      y<tier-.521&&v-stairBegin>(y/rise+1.634)*flight)return true
   if(v>=stairBegin-.127&&v<stairEnd+.157&&u>stairInner-.186&&u<stairOuter+.199)
      return u<stairInner+.236||u>stairOuter-.222
   if(u>stairOuter-.216&&u<stairOuter+.253){
      if(abs(v-sideEnd)<.288||abs(v-12.672)<.229||abs(v-stairEnd)<.282)return true
   }
   if(v>seatZ-.507&&v<seatZ+seatPitch*(seatRows-1)+.534&&u>.674&&u<4.074)return true
   if(v<daisEnd-.124&&u<3.264)return true
   if(v<3.109&&u>5.462)return true
   if(v>3.112&&v<4.719&&u<4.138)return true
   if(v>5.113&&v<6.837&&u<4.955)return true
   if(v>4.562&&v<5.696&&u>4.075&&u<4.956)return true
   return false
}
function fold(f,x,z){
   const {B,G,R,orb,shadow,m,C}=f
   B(x,.463,z,.469,.06,.453,m.linen)
   B(x,.774,z+.233,.458,.212,.056,m.linen,0,.076)
   B(x,.889,z+.241,.457,.022,.038,m.ochre)
   for(let s of both){
      const X=x+.226*s
      B(X,.265,z,.029,.681,.027,m.ochre,0,-.653)
      B(X,.268,z,.029,.677,.027,m.linen,0,.677)
      B(X,.616,z+.219,.031,.559,.031,m.ochre,0,.082)
   }
   if(!C)B(x,.126,z+.127,.434,.024,.024,m.linen)
   shadow(x,.014,z,1.264,1.148)
}
function councilFloor(f){
   const {B,G,P,R,arc,plate,strip,door,m,C}=f
   B(0,-.136,depth*.5,2*half,.272,depth,m.red)
   B(0,5.251,depth*.5,2*half+.032,.236,depth+.03,m.plaster)
   // Central doorway below the spectator balcony.
   for(let s of both){
      const w=half-1.106,x=s*(1.106+.5*w)
      B(x,2.566,depth+.109,w,5.172,.218,m.blue)
      B(x,1.466,depth-.089,w,2.969,.187,m.mahogany)
      B(x,.158,depth-.214,w,.319,.12,m.dark)
      B(x,1.067,depth-.207,w,.142,.133,m.oak)
      B(s*1.189,1.366,depth-.173,.236,2.746,.239,m.oak)
      B(s*1.173,1.402,depth-.294,.196,2.719,.109,m.dark)
      for(let i=0;i<5;i++)plate('panel',s*(1.936+.994*i),1.826,depth-.202,.749,.985,pi)
   }
   B(0,3.818,depth+.089,2.237,2.837,.19,m.mahogany)
   B(0,2.409,depth-.213,2.659,.186,.322,m.oak)
   B(0,2.506,depth-.181,2.862,.072,.396,m.dark)
   B(0,2.469,depth-.251,1.682,.049,.321,m.gold)
   for(let i=0;i<3;i++)G((i-1)*2.932,0,depth,pi,()=>{
      plate('panel',0,3.962,.038,1.84,1.531)
      strip(0,3.958,.089,1.87,1.569,.117,m.mahogany,.117)
      strip(0,3.963,.116,1.693,1.399,.064,m.oak,.049)
   })
}
function councilCornice(f,w){
   const {B,P,wire,orb,m,C}=f
   B(0,4.817,.074,w,.268,.181,m.dark)
   B(0,4.698,.127,w,.073,.222,m.gold)
   B(0,4.974,.141,w,.117,.311,m.mahogany)
   B(0,5.021,.183,w,.039,.403,m.edge)
   B(0,5.061,.223,w,.044,.311,m.cream)
   const n=round(w/.496)
   for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      B(x,4.821,.198,.111,.183,.13,m.gold)
      B(x,4.749,.242,.166,.051,.097,m.bronze)
      if(!C){
         orb(x,4.867,.289,.104,.071,.053,m.edge,.067,true)
         B(x,4.922,.26,.189,.044,.127,m.gold)
      }
   }
}
function councilWall(f,w){
   const {B,P,plate,strip,net,m,C}=f
   B(0,2.573,-.104,w,5.221,.208,m.blue)
   B(0,.721,.06,w,1.469,.139,m.mahogany)
   B(0,.147,.136,w,.327,.147,m.dark)
   B(0,.294,.174,w,.064,.152,m.oak)
   B(0,1.513,.136,w,.151,.261,m.dark)
   B(0,1.437,.123,w,.057,.184,m.oak)
   const n=round(w/.717)
   for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      B(x,.881,.148,w/n-.139,.901,.069,m.dark)
      B(x,.897,.193,w/n-.252,.719,.072,m.mahogany)
      B(x,.899,.231,w/n-.32,.534,.013,m.oak)
   }
   councilCornice(f,w)
}
function councilWindow(f,x,tall=true){
   const {B,G,P,R,orb,disc,hoop,plate,arc,fan,wire,strip,m,C}=f
   G(x,0,0,0,()=>{
      const r=tall?.737:.622,h=tall?3.326:3.271
      B(0,1.847,.17,2*r+.136,h-.376,.214,m.dark)
      B(0,1.867,.291,2*r-.155,h-.487,.063,m.wash)
      B(0,1.637,.351,2*r-.161,.027,.081,m.oak)
      for(let s of both){
         B(s*r,1.916,.267,.178,h-.383,.317,m.mahogany)
         B(s*(r-.037),1.903,.437,.106,h-.391,.078,m.dark)
         B(s*(r-.083),1.901,.469,.032,h-.388,.044,m.oak)
         wire(0,h+.536,s*(r+.212),h+.211,.347,.111,m.mahogany,.332)
         wire(0,h+.631,s*(r+.224),h+.301,.421,.061,m.oak,.221)
      }
      B(0,h+.139,.288,2*r+.531,.163,.377,m.mahogany)
      B(0,h+.236,.339,2*r+.587,.087,.396,m.oak)
      B(0,h+.313,.243,2*r-.063,.271,.218,m.dark)
      disc(0,4.068,.263,.502,m.plaster,false)
      hoop(0,4.068,.25,.529,m.mahogany)
      hoop(0,4.068,.258,.452,m.dark)
      orb(0,h+.495,.458,.086,.094,.062,m.gold,0,true)
   })
}
// Freely draped flags flanking the carved chair. The stripe boundaries
// meet at one shared edge without overlapping surfaces.
function standard(f,s){
   const {B,G,R,net,lathe,orb,plate,m,C}=f
   G(1.179*s,0,.729,-.216*s,()=>{
      lathe(0,0,0,[[0,.19],[.052,.194],[.092,.124],[.151,.071],[.224,.04]],m.bronze,10)
      R(0,.151,0,0,2.893,0,.018,m.gold,7)
      orb(0,2.927,0,.041,.097,.044,m.edge,.091,true)
      const at=(u,v)=>{
         const b=1-v,t=u*22.753+b*3.316
         return [s*(u*(.526+.246*b)+.19*b+.066*sin(7.821*b)),.716+1.982*v-.197*u-.093*sin(t)*b,.13+.091*sin(t)+.233*b+.137*u]
      }
      for(let i=0;i<(s>0?3:13);i++){
         const col=s>0?[m.flagBlue,m.ivory,m.flagOrange][i]:i%2?m.ivory:m.vermilion
         net(s>0?7:2,C?4:8,(u,v)=>at((i+u)/(s>0?3:13),v),col)
      }
      if(s<0){
         net(12,6,(u,v)=>{
            const [x,y,z]=at(u*.526,.539+v*.461)
            return [x,y,z+.027]
         },m.flagBlue)
         for(let i=0;i<7;i++)for(let j=0;j<5;j++){
            const [x,y,z]=at((j+.71)*.089,.574+i*.061)
            orb(x,y,z+.034,.009,.015,.011,m.ivory,0,true)
         }
      }
   })
}
function reader(f,x,y,z){
   const {B,G,R,P,orb,strip,m,C}=f
   G(x,y,z,0,()=>{
      B(0,.014,0,.409,.029,.268,m.leather)
      B(0,.033,0,.361,.012,.227,m.ivory)
      B(0,.041,.093,.353,.009,.019,m.linen)
      B(.242,.037,.021,.012,.017,.184,m.bronze,.221)
      B(-.279,.037,.161,.108,.067,.092,m.dark)
      if(!C){
         R(-.277,.054,.161,-.292,.144,.153,.009,m.bronze,4)
         R(-.292,.144,.153,-.29,.216,.056,.008,m.bronze,4)
         R(-.29,.216,.056,-.292,.233,.023,.017,m.iron,6)
      }
   })
}
function dais(f){
   const {B,G,R,P,orb,disc,net,frame,plate,strip,wire,arc,leaf,shadow,m,C}=f
   B(0,.08,(daisEnd+.27)*.5,daisHalf*2+.54,.176,daisEnd+.27,m.mahogany)
   B(0,.241,daisEnd*.5,daisHalf*2,.154,daisEnd,m.dark)
   B(0,.318,daisEnd*.5,daisHalf*2-.037,.036,daisEnd-.028,m.parquet)
   B(0,.157,daisEnd+.27,daisHalf*2+.54,.026,.024,m.gold)
   B(0,.327,daisEnd,daisHalf*2,.018,.026,m.oak)
   // Overhead canopy and thistle-carved crest above the rostrum.
   B(0,3.845,.436,4.858,.29,.876,m.mahogany)
   B(0,3.71,.411,4.616,.08,.967,m.oak)
   B(0,3.943,.452,4.942,.118,.993,m.dark)
   B(0,4.039,.482,4.831,.073,.927,m.mahogany)
   B(0,3.738,.833,4.718,.021,.146,m.edge)
   arc(0,4.027,.884,2.433,.317,.127,.236,m.dark)
   arc(0,3.949,.894,2.331,.312,.05,.184,m.oak)
   net(14,1,(u,v)=>[2.413*cos(pi*u),4.037+.26*sin(pi*u)*v,.858],m.mahogany)
   for(let i=-6;i<=6;i++){
      B(i*.325,3.811,.924,.048,.103,.118,m.dark)
      if(!C)orb(i*.325,3.827,.999,.026,.027,.019,m.gold,0,true)
   }
   plate('seal',0,2.752,.063,1.629,1.446)
   strip(0,2.754,.086,1.666,1.473,.097,m.gold,.052)
   plate('shield',0,4.339,1.043,.503,.579)
   for(let s of both){
      const x=s*2.113
      B(x,2.116,.362,.308,3.521,.724,m.mahogany)
      B(x,2.041,.718,.369,3.211,.121,m.dark)
      B(x,2.032,.784,.264,3.163,.043,m.oak)
      B(x,.587,.46,.489,.676,.791,m.dark)
      B(x,3.568,.427,.491,.294,.877,m.oak)
      B(x,3.669,.433,.574,.081,.956,m.dark)
      for(let j=-2;j<=2;j++)B(x+j*.049,2.179,.8,.019,2.342,.046,m.dark)
      for(let i=0;i<7;i++)leaf(.211*s,4.074,.997,.111,.28,.094,.616*s,i%2?m.oak:m.bronze,s*(.529+i*.21))
      wire(.258*s,4.543,.628*s,4.361,1.029,.06,m.mahogany,.133)
      wire(.173*s,4.605,.573*s,4.469,1.036,.043,m.oak,.095)
   }
   G(0,riser*2,0,0,()=>{
      B(0,.492,2.031,5.941,.968,.721,m.mahogany)
      B(0,.972,2.031,6.068,.096,.821,m.oak)
      B(0,1.021,2.014,6.113,.04,.892,m.dark)
      B(0,.137,2.069,5.991,.237,.799,m.dark)
      B(0,.861,2.409,5.862,.064,.091,m.oak)
      for(let j=-3;j<=3;j++){
         const x=j*.828
         plate('panel',x,.548,2.421,.692,.583)
         strip(x,.541,2.424,.721,.633,.036,m.dark,.051)
      }
      for(let j=-2;j<=2;j++)reader(f,j*1.173,1.044,2.044)
      chair(f,0,1.211,0,m.leather,true)
      B(0,1.189,.947,.689,.793,.153,m.mahogany)
      B(0,1.238,1.043,.514,.646,.064,m.leather)
      B(0,1.601,.953,.778,.098,.183,m.oak)
      arc(0,1.651,.96,.349,.167,.073,.186,m.mahogany,8)
      orb(0,1.734,1.078,.081,.096,.042,m.gold,0,true)
      for(let s of both)standard(f,s)
      for(let s of both)for(let j of [1,2])chair(f,s*j*1.182,1.279,0,m.leather)
      shadow(0,.019,1.723,8.587,1.757)
   })
   shadow(0,.017,2.473,13.726,2.919)
}
function councilDesk(f,z,width,n,wing=false){
   const {B,G,P,R,orb,plate,strip,shadow,m,C}=f
   G(0,0,z,0,()=>{
      B(0,.741,0,width,.084,.668,m.mahogany)
      B(0,.684,0,width-.043,.035,.633,m.oak)
      B(0,.581,0,width-.093,.174,.474,m.dark)
      B(0,.763,.299,width+.044,.063,.097,m.oak)
      B(0,.657,.274,width-.028,.027,.054,m.bronze)
      const pitch=(width-.26)/n
      const leg=i=>{
         for(let s of both){
            const x=i*pitch
            B(x,.237,s*.242,.081,.526,.087,m.mahogany)
            B(x,.461,s*.242,.119,.176,.129,m.oak)
            B(x,.081,s*.242,.114,.106,.111,m.dark)
         }
      }
      leg(-n*.5);leg(n*.5)
      for(let i=0;i<n;i++){
         const t=(i+.5-n*.5),x=pitch*t
         if(i&&i%3===0)leg(t-.5)
         chair(f,x,-.451,0,m.leather)
         reader(f,x,.784,0)
         B(x,.631,.279,pitch-.127,.184,.091,m.mahogany)
         B(x,.616,.331,.263,.074,.03,m.bronze)
         B(x,.815,.314,.223,.064,.024,m.dark)
         B(x,.812,.337,.193,.041,.017,m.gold)
      }
      if(wing)for(let s of both){
         G((width*.5-.336)*s,0,-.777,-s*H,()=>{
            B(0,.744,0,.892,.079,.657,m.mahogany)
            B(0,.496,.279,.891,.461,.083,m.dark)
            for(let t of both)B(.366,.29,t*.282,.074,.597,.073,m.mahogany)
            reader(f,.046,.786,.067)
            chair(f,.053,.626,pi,m.leather)
         })
      }
      shadow(0,.017,-.189,width*1.391,2.06)
   })
}
function councilCeiling(f){
   const {B,G,plate,net,orb,wire,blossom,disc,m,C}=f
   // A new painted scene of the harbor, in three canted gilt reveals.
   const mid=9.817
   G(0,5.111,mid,0,()=>{
      B(0,-.036,0,5.298,.12,2.36,m.dark)
      plate('mural',0,-.116,0,5.187,2.216,0,H)
      for(let j=0;j<4;j++){
         const a=.079*j,w=5.27+a*2,d=2.309+a*2
         for(let s of both){
            B(w*.5*s,-.094-j*.013,0,.083,.11,d+.063,j%2?m.gold:m.mahogany)
            B(0,-.094-j*.013,d*.5*s,w-.089,.11,.083,j%2?m.gold:m.mahogany)
         }
      }
      for(let s of both){
         for(let t of both){
            B(s*2.948,-.117,t*1.359,.313,.178,.316,m.bronze,pi*.25)
            orb(s*2.941,-.216,t*1.353,.106,.139,.11,m.edge,0,true)
         }
         if(!C)for(let i=-13;i<=13;i++)orb(i*.189,-.177,1.309*s,.035,.046,.038,m.edge,0,true)
      }
   })
   for(let s of both)for(let t of both){
      const x=4.56*s,z=mid+5.411*t
      G(x,5.087,z,.612*s*t,()=>{
         blossom(0,0,0,.675,m.cornice,true,14)
         for(let j=0;j<7;j++){
            const a=j*tau/7
            G(0,0,0,a,()=>{
               orb(0,-.044,.944,.18,.07,.267,m.plaster,0,true)
               B(0,-.059,.874,.071,.049,.883,m.ivory)
               orb(0,-.038,1.342,.114,.067,.117,m.ivory,0,true)
               for(let r of both)B(.148*r,-.049,.879,.111,.063,.548,m.ivory,.386*r)
            })
         }
      })
   }
   for(let i=-5;i<=5;i++)for(let j=-7;j<=7;j++){
      const x=1.049*i,z=mid+j*1.133
      if(abs(i)<3&&abs(j)<2||abs(i)>=3&&abs(abs(j)-5)<2)continue
      B(x,5.107,z,.089,.059,.092,m.cornice,pi*.25)
      if((i+j)%3===0)orb(x,5.069,z,.057,.025,.062,m.lamp,0,true)
   }
}
function councilRail(f,x,z,X,Z,first=tier,last=tier){
   const {B,P,R,orb,net,shadow,m,C}=f
   const n=ceil(hypot(X-x,Z-z)/.437)
   net(n,1,(u,v)=>[x+(X-x)*u,first+(last-first)*u+.137+.735*v,z+(Z-z)*u,u*n,v],m.councilRail)
   R(x,first+.137,z,X,last+.137,Z,.036,m.mahogany,5)
   R(x,first+.913,z,X,last+.913,Z,.041,m.dark,7)
   R(x,first+.857,z,X,last+.857,Z,.019,m.gold,5)
   for(let i=0;i<=n;i+=2){
      const u=i/n,a=x+(X-x)*u,b=z+(Z-z)*u,h=first+(last-first)*u
      B(a,h+.446,b,.048,.883,.055,m.bronze)
      if(!C&&i%4===0)orb(a,h+.916,b,.047,.063,.048,m.gold,0,true)
   }
}
function balconySide(f,s){
   const {B,G,R,P,orb,lathe,strip,shadow,m,C}=f
   const w=half-stairOuter,x=(half+stairOuter)*.5*s,z=.5*(stairEnd+sideEnd),d=stairEnd-sideEnd
   B(x,tier-.146,z,w,.262,d,m.mahogany)
   B(x,tier-.02,z,w,.04,d,m.red)
   B((stairOuter+.021)*s,tier-.147,z,.148,.278,d,m.dark)
   B((stairOuter-.048)*s,tier-.193,z,.067,.052,d,m.gold)
   B(x,tier-.161,sideEnd+.061,w,.316,.161,m.dark)
   B(x,tier-.164,sideEnd-.034,w,.047,.071,m.gold)
   councilRail(f,s*stairOuter,sideEnd,s*stairOuter,stairEnd)
   councilRail(f,s*stairOuter,sideEnd,s*(half-.127),sideEnd)
   for(let Z of [sideEnd,12.672,stairEnd]){
      const X=s*stairOuter
      lathe(X,Z,0,[[0,.137],[.103,.143],[.247,.117],[.303,.092],[2.249,.069],[2.306,.107],[2.421,.138],[2.465,.142],[2.582,.186]],m.mahogany,8)
      B(X,2.487,Z,.313,.118,.342,m.oak)
      B(X,2.548,Z,.357,.081,.403,m.dark)
      shadow(X,.013,Z,.972,.966)
   }
   const X=s*stairAxis,W=stairOuter-stairInner
   for(let i=0;i<stairCount;i++){
      const Z=stairBegin+flight*(i+.5),top=rise*(i+1)
      B(X,top*.5-.014,Z,W,top-.012,flight,m.mahogany)
      B(X,top-.019,Z,W-.051,.038,flight,m.red)
      B(X,top-.041,Z-flight*.5,W+.032,.06,.039,m.oak)
      B(X,top-.028,Z-flight*.5-.022,W-.189,.016,.021,m.gold)
      if(!C)B(X,top-.118,Z-flight*.5-.01,W-.237,.037,.024,m.dark)
   }
   for(let a of [stairInner+.009,stairOuter-.046]){
      const x=a*s
      councilRail(f,x,stairBegin,x,stairEnd,.079,tier+.039)
      B(x,.519,stairBegin,.089,1.031,.112,m.mahogany)
      orb(x,1.068,stairBegin,.081,.093,.071,m.bronze,0,true)
   }
}
function balcony(f){
   const {B,G,P,R,plate,strip,orb,shadow,m,C}=f
   const d=depth-stairEnd,v=.5*(depth+stairEnd)
   B(0,tier-.165,v,half*2,.293,d,m.mahogany)
   B(0,tier-.017,v,half*2,.034,d,m.red)
   B(0,tier-.207,stairEnd+.028,stairInner*2,.367,.166,m.dark)
   B(0,tier-.091,stairEnd-.011,stairInner*2,.131,.16,m.oak)
   B(0,tier-.238,stairEnd-.061,stairInner*2,.047,.067,m.edge)
   councilRail(f,-stairInner,stairEnd,stairInner,stairEnd)
   for(let i=-3;i<=3;i++){
      B(i*1.097,tier-.329,stairEnd-.009,.204,.099,.211,m.mahogany)
      B(i*1.091,2.514,v,.162,.097,d,m.oak)
      if(i%2===0){
         B(i*1.09,2.456,v,.214,.071,.222,m.bronze)
         orb(i*1.091,2.417,v,.073,.037,.073,m.lamp,0,true)
      }
   }
   G(0,tier,19.583,pi,()=>{
      for(let s of both)for(let j=0;j<7;j++){
         const x=s*(1.701+j*.663)
         B(x,.166,0,.56,.309,.429,m.dark)
         B(x,.396,0,.587,.147,.478,m.red)
         B(x,.687,-.211,.587,.537,.111,m.red,0,-.069)
         B(x,.96,-.231,.617,.047,.137,m.mahogany)
      }
   })
}
function council(f,P,stage){
   const {B,G,orb,plate,frame,strip,disc,shadow,m,C}=f
   bridge(f,P,true)
   G(daisX,0,P.center,-H,()=>{
      stage(function chamberSurround(){councilFloor(f);councilWall(f,half*2)})
      for(let s of both){
         stage(function easternBlinds(){
            councilWindow(f,3.334*s)
            councilWindow(f,5.584*s,false)
         })
         G(half*s,0,depth*.5,-s*H,()=>{
            stage(function councilPanels(){councilWall(f,depth)})
            stage(function councilPortraits(){
               for(let q of [1.721,4.164])councilWindow(f,s*(q-depth*.5),false)
               frame(s*(6.974-depth*.5),3.021,.036,1.886,2.516,s<0?'merchant':'diplomat')
               for(let j=0;j<3;j++){
                  const x=s*(10.922+j*3.197-depth*.5)
                  plate('panel',x,3.914,.046,1.697,1.277)
                  strip(x,3.915,.097,1.731,1.309,.133,m.mahogany,.111)
                  B(x,2.031,.073,1.284,.771,.153,m.dark)
                  B(x,2.044,.139,1.119,.609,.073,m.oak)
               }
            })
         })
      }
      stage(function chamberRostrum(){dais(f)})
      stage(function committeeTable(){councilDesk(f,4.041,7.747,8)})
      stage(function reportersTable(){councilDesk(f,6.154,9.257,10,true)})
      for(let i=0;i<seatRows;i++)stage(function publicSeating(){
         for(let s of both)for(let j=0;j<5;j++)fold(f,s*(1.081+.642*j),seatZ+i*seatPitch)
      })
      stage(function ceilingReliefs(){councilCeiling(f)})
      for(let s of both)stage(function visitorStairs(){balconySide(f,s)})
      stage(function spectatorSeats(){balcony(f)})
   })
}
function chamberPaths(P){
   const a=P.floorY+P.upper
   const pt=(x,z,u=0)=>[daisX-z,P.center+x,a+u]
   const q=[[[6.228,P.center,a],pt(0,18.327),pt(0,7.886)]]
   for(let s of both){
      q.push([[6.268,P.center+s*.572,a],pt(s*.572,18.539),pt(s*5.969,18.359),pt(s*5.973,3.649),pt(s*5.106,3.476),pt(s*5.045,1.859),pt(s*3.659,1.859,2*riser)])
      q.push([pt(0,7.968),pt(s*5.929,7.967),pt(s*5.931,12.094),pt(s*stairAxis,12.11)])
      for(let t of [-.227,0,.225]){
         const u=(stairAxis+t)*s
         q.push([pt(u,12.139),pt(u,18.032,tier),pt(s*6.017,18.152,tier),pt(s*6.015,9.819,tier)])
      }
   }
   q.push([pt(-6.119,18.618,tier),pt(6.101,18.621,tier)],[pt(-6.074,18.679),pt(6.138,18.684)])
   return q
}
function paths(P){return [...governorPaths(P),...chamberPaths(P)]}
function build(f,P,stage,section=()=>f){
   f.G(0,P.upper,0,0,()=>{
      stage(function governorReception(){governor(section(f.k,f.m,2),P,stage)},
            function publicChamber(){council(section(f.k,f.m,3),P,stage)})
   })
}
window.CityHallRooms={governor:true,governorBlock,chamber:true,chamberBlock,chamberDeck,paths,build}
})()
