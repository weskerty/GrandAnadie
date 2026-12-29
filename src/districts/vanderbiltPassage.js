// Lower public concourse and SUMMIT entry. The stair and moving stair
// profiles, collision and carry use one pitch and the same landing levels.
;(()=>{
'use strict'
const {PI,abs,min,max,round,sin,cos,hypot,atan2}=Math,Q=PI/2,tau=2*PI,S=[-1,1]
const brass=0xae8c5b,gold=0xfedb9b,bronze=0x6e5233,onyx=0x20201e,ink=0x151715,steel=0x676866,
    grey=0x929592,silver=0xbbbdb9,marble=0xf1efe8,pearl=0xd6d5cf,bright=0xfff6d4,white=0xf7f5ef,
    indigo=0x151c2d,blue=0x49728f,cyan=0x99daed
const side=7.961,back=13.256,pier=24.892,ground=-5.882,speed=.574,n=36
const tread=(pier-back)/n,rise=-ground/n,tilt=atan2(-ground,pier-back),ceiling=ground+3.313
const qx=-14.312,qz=7.244,roundX=-11.816,roundZ=16.293
const pitch=x=>ground*max(0,min(1,(pier-x)/(pier-back)))
const walk=(x,z,y)=>{
   if(z< -27.842||z>20.928||x< -22.047||x>back)return null
   if(x<side&&z< -10.187)return null
   return ground
}
function block(x,z,y){
   if(x>back-.002&&x<pier+.028&&window.VanderbiltLobby.stairZ(z)!=null)return null
   if(x>back-.214){
      if(x<=back&&window.VanderbiltLobby.stairZ(z)!=null){
         const a=z-window.VanderbiltLobby.stairZ(z)
         return abs(a)>3.121||abs(a+.214)<.142||abs(a+1.707)<.169||abs(a-1.466)<.095
      }
      return true
   }
   if(x>side+.132){
      if(z< -27.401||z>20.271)return true
      if(x>12.511&&abs(z+3.972)<4.996)return true
      return false
   }
   if(x>side-.158)return abs(z-16.476)>1.594&&abs(z+5.156)>1.411
   if(x> -1.173&&z<1.613){
      if(z< -9.926||x<-.814)return true
      if(z>.824)return abs(x-6.171)>1.039
      if(z< -7.922||x<.021)return true
      if(x>1.426&&x<4.884&&abs(z+4.676)<.731)return true
      return false
   }
   if(x< -21.685||z< -1.687||z>20.246)return true
   if(x>7.447&&z>3.692&&z<11.842)return true
   if(x> -8.457&&z<11.693){
      if(z<1.611)return true
      if(z>3.693)return true
      return x>7.314
   }
   if(x> -8.457){
      if(x< -6.67&&abs(z-16.293)>1.051)return true
      if(z<12.656)return true
      if(x> -4.016&&x<1.61&&z<14.863)return true
      if(z>19.344)return true
      return false
   }
   if(z>12.351){
      const dx=x-roundX,dz=z-roundZ,d=hypot(dx,dz)
      if(d<3.219)return false
      if(abs(dz)<1.049&&dx>0)return false
      if(abs(dx)<1.174&&dz<0)return false
      return true
   }
   if(z>11.905)return abs(x-roundX)>1.173
   if(z<-.965)return true
   if(z<3.731&&z>1.075&&abs(x+10.393)<1.306)return false
   if(x> -9.267&&abs(z-2.633)>1.047)return true
   if(x< -20.847)return true
   // Three open semicircular belts. The gaps on alternate ends form
   // a bypass as well as a winding route through the waiting area.
   if(z>qz-.107){
      const a=atan2(z-qz,x-qx),d=hypot(x-qx,z-qz)
      for(let i=0;i<3;i++)if(abs(d-(1.462+i*1.389))<.134&&a>(i===1?.478:0)&&a<(i===1?PI:PI-.443))return true
   }
   return false
}
function init(k,V){
   if(k.preview||!k.shared||k.shared.vbEscalators)return
   k.shared.vbEscalators=true
   const c=cos(V.A),s=sin(V.A)
   ;(k.escalators||=[]).push(function vanderbiltSteps(x,z,eye,dt,translate){
      const dx=x-V.X,dz=z-V.Z,h=eye-V.Y-1.655
      if(dx*dx+dz*dz>1444||h> .186||h<ground-.174)return false
      const u=dx*c-dz*s,v=dz*c+dx*s,f=window.VanderbiltLobby.stairZ(v)
      if(f==null||u<back-.094||u>pier+.096||abs(h-pitch(u))>.357)return false
      const a=v-f
      if(a< -3.082||a>-.391||abs(a+1.707)<.177)return false
      const d=(a< -1.707?-1:1)*speed*min(.127,dt)
      translate(c*d,-s*d)
      return true
   })
}
window.VanderbiltPassage={walk,block,init,ground,pitch,build(d){
   const {k,b,set,phase}=d,kit=id=>window.PlazaLobby.kit(k,b,set,id,set.lobbyArt,window.VanderbiltLobby.finish)
   const H=kit(3),B1=kit(4)
   publicHall(H)
   for(const f of window.VanderbiltLobby.flight)phase(function movingStairs(){stair(d,H,f)})
   phase(function ticketDesk(){reception(B1)})
   phase(function airQueue(){queue(B1)})
   phase(function summitRise(){riseHall(B1)})
   phase(function gifts(){shop(B1)})
}}
function publicHall(H){
   const {B,G,panel,F}=H
   const u=(side+back)*.5,w=back-side,z=-3.571,l=48.326
   B(u,ground-.092,z,w,.184,l,0xdad9d2,9)
   B(u,ceiling+.067,z,w,.134,l,marble,1)
   for(let j=0;j<19;j++){
      const v=-26.426+j*2.531
      for(let s of S){
         B(u+s*1.627,ceiling-.021,v,.118,.054,2.407,bright,5)
         B(u+s*.911,ceiling-.016,v,.029,.041,2.518,steel,7)
      }
      if(j%2===0)B(u,ceiling-.039,v,.122,.071,.116,silver,3)
   }
   function flank(x,a,b){
      B(x,ground+1.648,(a+b)/2,.213,3.396,b-a,marble,1)
      B(x,ground+.078,(a+b)/2,.237,.152,b-a,steel,7)
   }
   for(let [a,b] of [[-27.732,-6.711],[-3.619,14.732],[18.227,20.589]])flank(side-.066,a,b)
   for(let [a,b] of [[-27.732,-27.142],[-20.44,10.328],[17.03,20.589]])flank(back+.081,a,b)
   for(let [a,b] of [[-27.68,-6.88],[-3.634,14.475],[18.23,20.234]]){
      for(let v=a+.296;v<b;v+=1.506)B(side+.047,ground+1.714,v,.022,3.029,.017,grey,9)
   }
   for(let [a,b] of [[-6.712,-3.619],[14.732,18.227]]){
      B(side,ground+3.039,(a+b)*.5,.247,.601,b-a,ink,7)
      panel(side+.146,ground+3.012,(a+b)*.5,b-a-.112,.347,a>0?[0,616,768,102,10]:[770,949,766,69,10],Q)
      for(let v of [a,b])B(side+.094,ground+1.376,v,.291,2.846,.103,steel,3)
   }
   // Granite and bronze transit doors face the Vanderbilt connection.
   B(13.121,ground+1.658,-3.972,.239,3.263,9.856,0x714822,7)
   for(let j=-2;j<=2;j++){
      const v=-3.972+j*1.802
      B(12.956,ground+1.364,v,.119,2.712,1.766,brass,3)
      for(let t of S){
         B(12.873,ground+1.565,v+t*.417,.073,1.897,.732,0x4e4541,7)
         B(12.802,ground+1.141,v+t*.417,.088,.105,.756,gold,3)
      }
      B(12.813,ground+1.422,v,.037,2.513,.042,bronze,3)
   }
   B(12.777,ground+2.939,-3.972,.421,.604,9.8,brass,3)
   panel(12.528,ground+2.92,-3.972,7.913,.493,[770,874,766,69,10],-Q)
   for(let [v,a] of [[-27.682,0],[20.572,PI]]){
      B(u,ground+1.692,v,w,3.396,.221,marble,1)
      G(u,ground,v,a,()=>{
         B(0,1.236,.142,2.489,2.469,.133,bronze,3)
         for(let s of S){
            B(.592*s,1.203,.219,1.145,2.378,.052,0x998362,6)
            B(.121*s,1.141,.287,.039,.517,.061,gold,3)
         }
         B(0,2.722,.146,3.713,.369,.129,ink,7)
         panel(0,2.721,.229,3.63,.311,[0,874,768,69,10])
      })
   }
   for(let v of [-19.745,-8.289,3.77,9.638,17.863]){
      const u=10.626
      B(u,ground+2.781,v,4.121,.611,.132,ink,7)
      B(u,ground+3.186,v,3.424,.273,.027,steel,3)
      panel(u,ground+2.777,v+.079,4.031,.408,v<5?[0,801,768,66,10]:[770,949,766,69,10])
      panel(u,ground+2.777,v-.079,4.031,.408,v<0?[0,616,768,102,10]:[770,801,766,66,10],PI)
   }
   for(let v of [-13.879,6.811]){
      B(13.172,ground+1.82,v,.271,1.672,2.312,steel,3)
      panel(13.017,ground+1.816,v,2.237,1.569,[1041,287,481,316,10],-Q)
   }
}


function stair({shell,pane},H,f){
   const {B,G,F,R,instances}=H
   for(let s of S){
      const z=f+s*3.423
      B((pier+back)/2,ground*.5,z,pier-back+.317,-ground+.073,.147,marble,1)
      for(let j=0;j<8;j++){
         const x=back+.372+j*1.478
         B(x,pitch(x)*.5,z-s*.081,.013,abs(pitch(x))+.042,.023,0xb6b3ac,9)
      }
      // Under the approach slab, the cut aperture ends at a covered
      // rear landing. The upper balustrade wraps the stair on three sides.
      const t=f+s*3.31
      pane((pier+back)*.5,.55,t,pier-back,1.053)
      shell.B((pier+back)*.5,.053,t,pier-back+.097,.112,.076,steel,3)
      shell.B((pier+back)*.5,1.088,t,pier-back+.099,.046,.062,brass,3)
      for(let j=0;j<=8;j++)shell.B(back+j*(pier-back)/8,.574,t,.056,1.085,.047,steel,3)
      shell.B(back-.021,1.092,f+s*1.646,.087,.059,3.332,brass,3)
      shell.B(back-.018,.063,f+s*1.646,.103,.112,3.334,steel,3)
      pane(back,.548,f+s*1.645,3.302,1.058,Q)
   }
   B(back-.079,(ceiling+.026)*.5,f,.212,-ceiling+.047,6.727,marble,1)
   B(back+.047,ceiling+.013,f,.177,.128,6.664,steel,7)
   for(let j=-3;j<=3;j++){
      B(back+.053,ceiling*.5,f+j*.836,.022,-ceiling-.073,.023,pearl,9)
      B(back+.075,ceiling+.103,f+j*.836,.023,.044,.605,bright,5)
   }
   B(pier+.042,ground*.5,f,.129,-ground-.063,6.696,ink,7)
   const regular=[],down=[],up=[]
   for(let j=0;j<n;j++){
      const x=back+(j+.5)*tread,y=pitch(x)
      regular.push([x,y,f+1.563,0])
      down.push([x,y,f-2.491,0])
      up.push([x,y,f-.956,0])
   }
   instances('Vanderbilt · cut limestone steps',regular,({B})=>{
      B(0,-rise*.55,0,tread,rise*1.099,3.576,0xd5d3cb,9)
      B(-tread*.5+.036,.003,0,.049,.008,3.557,0x5d5b55,7)
      B(-tread*.5+.009,-.013,0,.042,.021,3.511,brass,3)
   })
   for(const [i,poses] of [down,up].entries()){
      instances('Vanderbilt · escalator '+(i?'up':'down'),poses,({B})=>{
         B(0,-rise*.529,0,tread,rise*1.054,1.404,0x434648,15+i)
         B(-tread*.5+.014,.008,0,.026,.016,1.356,0xc8a842,17+i)
         for(let s of S)B(0,.009,s*.686,tread,.021,.026,0xb4ada1,17+i)
      })
   }
   // The landing combs and handrail heads remain visible through the
   // street curtain wall even while the B1 hall and moving steps are culled.
   shell.B(pier+.859,.013,f-1.791,1.717,.025,3.21,0x292926,7)
   B(back-.853,ground+.013,f-1.791,1.706,.026,3.207,0x292926,7)
   for(let [x,y,s] of [[back,ground,-1],[pier,0,1]]){
      const {B}=s>0?shell:H
      B(x+s*.279,y+.01,f-1.795,.601,.076,3.14,steel,3)
      B(x+s*.157,y+.064,f-1.795,.037,.034,3.107,0xffcc5f,2)
      for(let z of [f-2.491,f-.956]){
         for(let j=-3;j<=3;j++)B(x+s*.242,y+.049,z+j*.169,.326,.019,.096,0x393d3b,7)
      }
   }
   for(let a of [-3.234,-1.707,-.214]){
      const z=f+a,{R,B}=shell
      B((back+pier)*.5,ground*.5+.488,z,hypot(pier-back,-ground)+.147,1.017,.103,0x525554,7,0,0,tilt)
      B((back+pier)*.5,ground*.5+.681,z,hypot(pier-back,-ground),.466,.127,0x92938f,3,0,0,tilt)
      for(let s of S){
         R(back,ground+.931,z+s*.067,pier,.931,z+s*.067,.024,bright,5,6)
      }
      R(back,ground+1.019,z,pier,1.019,z,.067,onyx,7,8)
      R(back,ground+.093,z,pier,.093,z,.105,steel,3,8)
      for(let [x,y,s] of [[back,ground,-1],[pier,0,1]]){
         const {B,R,F}=s>0?shell:H
         B(x+s*.314,y+.489,z,.673,.921,.149,steel,3)
         B(x+s*.332,y+.808,z,.628,.302,.161,0x9b9e93,3)
         R(x,y+1.019,z,x+s*.566,y+1.019,z,.067,onyx,7,8)
         for(let j=0;j<10;j++){
            const a=j*PI/10,b=a+PI/10,p=t=>[x+s*(.566+.442*sin(t)),y+.577+.442*cos(t),z]
            R(...p(a),...p(b),.068,onyx,7,7)
            F(...[p(a),p(b),[x+s*.563,y+.567,z]],null,silver,3)
         }
         B(x+s*.923,y+.15,z,.204,.24,.127,ink,7)
         B(x+s*1.037,y+.162,z,.03,.086,.085,a===-1.707?0xff3817:0x53e572,5)
      }
   }
   for(let a of [1.466,3.187]){
      const z=f+a,{R}=shell
      R(back,ground+.932,z,pier,.932,z,.042,bronze,3,8)
      R(back,ground+.072,z,pier,.072,z,.025,steel,3,5)
      for(let j=0;j<=9;j++){
         const x=back+j*(pier-back)/9,y=pitch(x),{B}=j>=7?shell:H
         B(x,y+.412,z,.045,1.025,.041,bronze,3)
         B(x,y+.021,z,.101,.072,.088,steel,3)
      }
      for(let [x,y,s] of [[back,ground,-1],[pier,0,1]]){
         const {B}=s>0?shell:H
         B(x+s*.211,y+.925,z,.431,.065,.074,bronze,3)
         B(x+s*.414,y+.472,z,.055,.928,.051,bronze,3)
      }
   }
   // Black transit lettering silkscreened on the top glass rail.
   const z=f+4.111
   pane(pier+.281,.526,z,1.811,1.004,Q)
   shell.B(pier+.273,.059,z,.075,.103,1.917,ink,7)
   shell.B(pier+.273,1.032,z,.057,.043,1.917,steel,3)
   shell.B(pier+.274,.549,z+.928,.052,.967,.046,bronze,3)
   shell.panel(pier+.301,.558,z,1.786,.641,[0,284,1024,315,10],Q)
}


function box(H,x,z,X,Z,c,u=8,h=3.32,ceilingTone=marble){
   const {B}=H,w=X-x,d=Z-z
   B((x+X)*.5,ground-.082,(z+Z)*.5,w,.164,d,c,u)
   B((x+X)*.5,ground+h+.074,(z+Z)*.5,w,.148,d,ceilingTone,0)
}
function partition(H,x,z,X,Z,c,u=0,h=3.32){
   const {strip}=H
   strip(x,z,X,Z,ground+h*.5,h,.146,c,u)
   strip(x,z,X,Z,ground+.083,.135,.176,0x3d4140,7)
}
function riseHall(H){
   const {B,F,G,panel,instances}=H
   box(H,-8.742,1.449,7.539,3.867,0x1b1b19,7,3.154,ink)
   for(let [x,X] of [[-8.803,4.956],[7.381,7.693]])partition(H,x,1.43,X,1.43,indigo,7)
   partition(H,-8.78,3.865,7.414,3.865,indigo,7)
   partition(H,7.495,1.276,7.495,3.855,indigo,7)
   // Sequential aluminum tape lights sink into the risers leading from
   // Launch toward the obsidian walls of the elevator vestibule.
   for(let s of S){
      const z=2.648+s*1.092
      for(let j=0;j<=10;j++){
         const x=-8.011+j*1.474
         if(s===-1&&x>4.799)continue
         B(x,ground+.167,z,1.426,.023,.046,0x89aecb,5)
         B(x,ground+2.901,z,1.391,.021,.052,0x96acc1,5)
         if(s===1&&x>1)continue
         B(x,ground+1.523,z,.035,2.649,.052,j%4===3?0xc2e2e9:0x374659,j%4===3?5:3)
      }
   }
   G(4.784,ground,3.718,PI,()=>{
      B(0,1.468,.012,2.418,2.956,.174,0x535558,7)
      for(let s of S){
         B(s*.45,1.14,.123,.883,2.297,.063,0x2f3540,7)
         B(s*.966,1.248,.172,.048,2.524,.045,0xc5e9ff,5)
         B(s*1.114,1.454,.137,.046,2.834,.033,0x4b6a76,3)
      }
      B(0,2.443,.191,1.948,.041,.051,0xc1ebff,5)
      B(0,2.734,.132,2.136,.292,.067,ink,7)
      panel(0,2.731,.182,2.073,.187,[770,725,766,71,10])
      B(-1.318,1.419,.163,.138,.447,.121,grey,3)
      B(-1.317,1.476,.231,.055,.046,.028,cyan,5)
      B(0,.054,.172,1.851,.078,.044,silver,3)
   })
   panel(7.381,ground+1.74,2.661,1.994,.352,[0,616,768,102,10],-Q)
   for(let j=0;j<7;j++){
      const x=-7.793+j*2.286
      B(x,ground+3.113,2.682,.121,.091,.114,0x88a0ca,5)
   }
   // Canted facets form the bright/dark transitional archway at Launch.
   for(let j=0;j<7;j++){
      const x=-11.891+j*.479
      for(let s of S){
         const z=2.648+s*1.221
         B(x,ground+1.516,z,.421,3.069,.107,j%2?0x1f385f:0x6c8a99,3,s*.147)
         B(x+.206,ground+1.516,z-s*.102,.037,3.033,.043,0xbfdde8,5,s*.147)
      }
      B(x,ground+3.061,2.628,.438,.116,2.419,j%2?blue:indigo,7)
      B(x+.19,ground+2.996,2.628,.041,.046,2.384,0xa0cee8,5)
   }
}


function reception(H){
   const {B,G,F,R,panel,instances}=H
   const wall=(x,z,X,Z,c=pearl,u=1)=>partition(H,x,z,X,Z,c,u)
   box(H,-8.457,11.695,side,20.516,pearl,8)
   wall(-8.404,11.708,side,11.708)
   wall(-8.414,20.516,side,20.516)
   wall(-6.879,11.709,-6.879,15.117,ink,7)
   wall(-6.879,17.477,-6.879,20.476,ink,7)
   B(-6.841,ground+2.967,roundZ,.297,.738,2.414,ink,7)
   panel(-6.682,ground+2.901,roundZ,2.28,.246,[0,949,768,69,10],Q)
   for(let s of S){
      B(-6.761,ground+1.357,roundZ+1.183*s,.171,2.649,.045,0xdce9fa,5)
      B(side+.079,ground+1.415,16.472+1.608*s,.037,2.821,.037,0xbce6ea,5)
   }
   B(-1.301,ground+.472,14.186,5.278,1.054,.977,0x9d9d98,6)
   B(-1.301,ground+1.037,14.186,5.458,.129,1.129,white,1)
   B(-1.301,ground+.139,14.699,5.221,.042,.057,cyan,5)
   B(-1.302,ground+1.742,11.871,8.73,2.876,.215,0x24272b,7)
   panel(-1.304,ground+2.164,12.016,6.827,.91,[0,616,768,102,10])
   panel(-1.304,ground+1.516,12.016,3.947,.397,[0,725,768,71,10])
   for(let j=0;j<3;j++){
      const x=-3.144+j*1.81
      B(x,ground+1.338,14.221,.568,.379,.039,onyx,7,0,-.087)
      B(x,ground+1.156,14.221,.061,.221,.072,steel,3)
      B(x,ground+1.119,14.221,.275,.071,.125,silver,3)
      B(x+.494,ground+1.188,14.567,.117,.174,.122,ink,7,0,.194)
      B(x+.494,ground+1.225,14.635,.083,.08,.025,blue,5,0,.194)
   }
   // Backlit screens set into the opposite wall, and the staffed threshold.
   B(.477,ground+1.586,19.937,14.417,3.181,.967,ink,7)
   for(let j=0;j<4;j++){
      const x=-4.91+j*3.547
      B(x,ground+1.628,19.394,3.288,2.081,.127,steel,3)
      B(x,ground+1.629,19.313,3.201,1.994,.046,j%2?0x6ea6c8:0x3e6998,19)
      panel(x,ground+1.826,19.246,2.149,.284,[770,616,766,102,10],PI)
      panel(x,ground+1.293,19.246,2.179,.209,[0,949,768,69,10],PI)
   }
   for(let j=0;j<8;j++){
      const x=-6.017+j*1.867
      B(x,ground+3.297,15.807,.071,.071,7.006,bright,5)
   }
   for(let s of S){
      const z=16.297+s*1.096
      B(-7.807,ground+1.526,z,1.907,3.065,.066,ink,7)
      B(-7.806,ground+3.019,z-s*.059,1.893,.047,.046,0xb9d2ee,5)
   }
   // Celebrate alcove and panoramic welcome film. The ground and soffit
   // are continuous to the north aperture into the screening queue.
   box(H,-15.469,12.187,-8.457,20.413,0x222526,7,3.29,ink)
   const arc=64,p=(a,y,r=3.393)=>[roundX+r*sin(a),ground+y,roundZ+r*cos(a)]
   for(let j=0;j<arc;j++){
      const a=j*tau/arc,b=(j+1)*tau/arc,m=(a+b)*.5
      if(abs(m-Q)<.327||abs(m-PI)<.373)continue
      F(p(a,0),p(b,0),p(b,3.341),p(a,3.341),0x7d97b7,19)
      F(p(a,.077,3.371),p(b,.077,3.371),p(b,.123,3.371),p(a,.123,3.371),cyan,5)
      F(p(a,2.991,3.361),p(b,2.991,3.361),p(b,3.049,3.361),p(a,3.049,3.361),bright,5)
   }
   for(let s of S)B(roundX+s*1.216,ground+1.638,12.671,.129,3.301,1.284,indigo,7)
   panel(roundX-3.107,ground+1.87,roundZ,2.138,.324,[0,616,768,102,10],Q)
}
function queue(H){
   const {B,R,F,panel,instances}=H
   box(H,-21.582,-1.171,-8.742,12.187,0x535660,9,3.231,0x4f5460)
   box(H,-8.742,3.865,-8.213,11.686,0x535660,9,3.231,0x4f5460)
   box(H,-8.742,-1.171,-8.213,1.449,0x535660,9,3.231,0x4f5460)
   for(let [x,z,X,Z] of [[-21.486,-1.143,-8.371,-1.143],[-21.414,-1.143,-21.414,12.154],
      [-8.392,-1.145,-8.392,1.486],[-8.389,3.811,-8.389,12.161],
      [-21.434,12.113,roundX-1.243,12.113],[roundX+1.249,12.113,-8.351,12.113]])partition(H,x,z,X,Z,0x313942,7)
   B(-21.119,ground+1.605,5.551,.414,3.274,12.816,0x425d85,19)
   panel(-20.887,ground+1.632,5.524,6.117,.78,[0,616,768,102,10],Q)
   B(-15.227,ground+1.637,-.967,11.574,3.221,.227,0x456080,19)
   panel(-15.312,ground+1.812,-.811,6.842,.824,[0,616,768,102,10])
   const posts=[]
   for(let i=0;i<3;i++){
      const r=1.462+i*1.389,a=i===1?.478:0,b=i===1?PI:PI-.443,n=Math.ceil(r*(b-a)/1.027)
      const p=j=>[qx+r*cos(a+j*(b-a)/n),ground,qz+r*sin(a+j*(b-a)/n)]
      for(let j=0;j<=n;j++){
         const [x,y,z]=p(j)
         posts.push([x,y,z,0])
         if(j===n)continue
         const [X,Y,Z]=p(j+1)
         H.strip(x,z,X,Z,y+.916,.077,.013,0x111213,7)
      }
   }
   instances('SUMMIT · queue posts',posts,({R})=>{
      R(0,.013,0,0,.048,0,.184,ink,7,10,.147)
      R(0,.036,0,0,.935,0,.034,steel,3,8)
      R(0,.868,0,0,.982,0,.052,ink,7,8)
   })
   for(let z of [10.921,7.687,4.456,1.22]){
      B(-15.044,ground+3.194,z,11.487,.091,.072,0xb5c7e8,5)
      for(let j=-2;j<=2;j++)B(-14.821+j*2.156,ground+3.139,z-.607,.124,.123,.124,0xd5deed,5)
   }
   // Thin azimuth lights identify the opening to the mirrored vestibule.
   for(let s of S){
      B(-12.148,ground+1.51,2.658+s*1.24,.117,3.092,.153,ink,7)
      B(-12.245,ground+1.499,2.658+s*1.237,.047,3.013,.071,cyan,5)
   }
   B(-12.173,ground+3.122,2.658,.151,.225,2.588,ink,7)
   panel(-12.263,ground+3.103,2.658,2.423,.184,[770,725,766,71,10],-Q)
}


function shop(H){
   const {B,R,instances,panel}=H
   box(H,-.829,-9.134,side,1.449,0xccc9c1,9,3.189,pearl)
   for(let [x,z,X,Z] of [[-.771,-9.071,-.771,1.392],[-.764,-9.071,side,-9.071]])partition(H,x,z,X,Z,marble,1)
   B(3.167,ground+.457,-4.637,3.316,.928,1.082,0xa18d73,6)
   B(3.167,ground+.966,-4.637,3.394,.132,1.163,marble,1)
   B(3.588,ground+1.517,-8.525,8.421,3.068,1.066,indigo,7)
   B(-.459,ground+1.488,-3.584,.634,2.989,9.783,ink,7)
   for(let y of [.234,.734,1.235,1.747,2.273]){
      B(3.792,ground+y,-7.913,7.861,.111,.441,white,1)
      B(.019,ground+y,-3.386,.493,.109,8.397,white,1)
   }
   const cups=[],books=[],toys=[]
   for(let j=0;j<14;j++)for(let i=0;i<4;i++){
       const y=ground+.298+i*.506
       if((i+j)%4===0)books.push([.122,y,-7.239+j*.587,PI*.42])
       else if((i+j)%4===1)toys.push([.081,y,-7.251+j*.594,Q])
       else cups.push([.084,y,-7.249+j*.59,Q])
       if((i+j)%3===0)books.push([.583+j*.489,y,-7.891,.064])
       else cups.push([.593+j*.487,y,-7.848,0])
   }
   for(let j=0;j<5;j++)toys.push([1.998+j*.586,ground+1.043,-4.617,.091])
   instances('SUMMIT · gift counter',toys,({B,R})=>{
      B(0,.019,0,.196,.035,.157,indigo,7)
      B(0,.11,0,.084,.171,.082,silver,3)
      B(-.014,.212,-.008,.055,.067,.06,white,3)
      R(-.023,.221,-.012,-.023,.316,-.012,.009,gold,3,4)
   })
   instances('SUMMIT · city prints',books,({B})=>{
      for(let j=-2;j<=2;j++)B(j*.049,.128,0,.043,.256,.178,[white,blue,indigo,cyan,ink][j+2],0)
      B(0,.038,.095,.238,.021,.012,gold,3)
   })
   instances('SUMMIT · ceramics',cups,({R})=>{
      for(let s of S){
         R(s*.076,0,0,s*.076,.181,0,.058,s===1?marble:blue,1,7,.064)
         R(s*.076,.178,0,s*.076,.193,0,.065,steel,3,7)
      }
   })
   panel(3.895,ground+2.672,-7.964,4.476,.439,[0,616,768,102,10])
   panel(.122,ground+2.638,-3.371,4.476,.439,[0,616,768,102,10],Q)
   for(let j=0;j<5;j++)B(.467+j*1.671,ground+3.121,-3.794,.101,.071,8.923,bright,5)
}
})()

