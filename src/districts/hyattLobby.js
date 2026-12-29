// Hyatt Grand Central. Occupied parts of the main public room, the
// entrance landing beneath the fountain and the glass dining cantilever.
// Coordinates and elevations are shared with chryslerStreet.js.
;(()=>{
'use strict'
const {cos,sin,PI,hypot,abs,min,max,atan,pow,exp}=Math,Q=PI/2,S=[-1,1],tau=PI*2
const ink=0x161716,iron=0x2a2929,black=0x0c0e10,bronze=0x785c3f,brass=0xc49a61,tin=0x8d897e,steel=0xadaea9,
   white=0xf4eee2,ivory=0xe8ddcc,chalk=0xf4f6f1,sky=0x8daab6,blue=0x54646f,taupe=0xa5907a,brown=0x53331d,
   granite=0x887765,dark=0x362d28,carpet=0xa6a096,copper=0xa36036,slate=0x4d5254,wood=0x70452e,
   cherry=0x782415,water=0x2a3639,leaf=0x476940,cream=0xffeec5,bright=0xfff5d9,amber=0xffce78
const lower=17.061,main=20.756,upper=23.329
const foot=6.127,back=12.477,rise=main-lower,tread=.3175,run=back-foot,fast=.559571
const liftZ=53.046,half=1.819,front=59.961,entry=56.364
const base=48.635,top=53.437,center=20.429,arm=1.843
const wells=49.716,marketZ=28.017
const clamp=t=>min(1,max(0,t))
const lobbyY=x=>lower+rise*clamp((abs(x)-foot)/run)
const diningY=z=>main+(upper-main)*clamp((z-base)/(top-base))
const bridges=(x,z)=>abs(abs(x)-center)<arm&&z>base-.012&&z<top+.019
const first=(x,z)=>abs(x)<foot&&z>wells&&z<60.841
const high=(z,h)=>z>=top-.05&&h>upper+.72
const stairs=(x,z)=>abs(x)>=foot-.016&&abs(x)<=back+.018&&abs(z-liftZ)<half+.072
const tables=[],seats=[],footstools=[]
const sofa=[],columns=[]
for(let s of S){
   for(let i=0;i<6;i++){
      const x=s*(4.23+i*3.725)
      tables.push([x,61.187])
      for(let t of S)seats.push([x+t*.871,61.21,-Q*t,upper,.469,'diner'])
   }
   for(let j=0;j<2;j++){
      const x=17.123*s,z=55.986+j*2.573
      tables.push([x,z])
      for(let t of S)seats.push([x+t*.871,z,-Q*t,upper,.469,'diner'])
   }
}
for(let i=-3;i<=3;i++){
   const x=i*4.689
   for(let [z,a]of [[33.536,0],[40.954,PI]]){
      sofa.push([x,z,a])
      for(let s of S)seats.push([x+s*.586,z,a,main,.461,'bench'])
      footstools.push([x,z+cos(a)*1.449])
   }
}
for(let i=-5;i<=5;i++)for(const z of [28.523,47.607])if(z<40||abs(i)>1)columns.push([i*4.689,z])
const queues=[]
for(let j=-1;j<=1;j++)for(let d of [-1,1])queues.push([-18.763+d*1.143,37.453+j*3.062])
const staff=[[-23.524,32.681,Q,main],[-23.531,38.553,Q,main],[6.58,57.506,0,upper]]
const aisles=[[[2.634,30.482],[-16.447,30.482],[-16.44,35.82],[-21.172,35.85]],
   [[14.403,37.194],[-13.472,37.194]],
   [[-15.179,43.949],[15.327,43.955],[15.327,50.276]],
   [[-12.051,59.753],[12.809,59.753]]]
function ramp(k,x,z){
   const start=(k.height?.(...window.ChryslerStreet.world(x,60.115))||16.052)+.043
   return start+(lower-start)*clamp((60.192-z)/(60.192-entry))-.188*clamp((z-60.192)/.638)
}
let context
function walk(x,z,h){
   if(abs(x)>27.16||z<24.71||z>62.883)return null
   if(bridges(x,z))return diningY(z)
   if(high(z,h))return upper
   if(first(x,z))return z>entry?ramp(context,x,z):lower
   if(stairs(x,z))return lobbyY(x)
   if(z<49.845||abs(x)>back-.019&&z<56.726)return main
   return null
}
function block(x,z,h){
   const U=abs(x)
   if(U>26.886||z<24.918||z>62.517)return true
   if(x< -5.362&&x> -13.217&&abs(z-liftZ)<2.087&&h<upper+.73){
      const dz=abs(z-liftZ)
      if(dz<.178||abs(dz-1.778)<.175)return true
   }
   if(bridges(x,z))return abs(U-center)>arm-.198
   if(high(z,h)){
      if(z<56.751&&U<14.733)return true
      if(z<top+.218&&abs(U-center)>arm-.22)return true
      if(z<58.942&&U<13.214)return true
      for(let [u,v]of tables)if(abs(x-u)<1.226&&abs(z-v)<.615)return true
      if(U>24.796&&z<60.278)return true
      return false
   }
   if(z>=wells&&U<foot+.089){
      if(z>59.113)return !window.ChryslerStreet.open(x)
      if(z<50.093)return true
      if(U>5.841&&abs(z-liftZ)>half-.153)return true
      if(z>56.053&&U>5.601)return true
      if(z<50.916&&U<4.235)return true
      return false
   }
   if(U>=foot-.251&&U<back+.429&&z>wells-.035){
      if(abs(z-liftZ)>half-.185)return true
      if(x<0&&abs(z-liftZ)<.178)return true
      return false
   }
   if(z>56.108||z<25.416||U>25.544)return true
   if(z>48.431){
      if(U<12.849||abs(U-center)<arm+.21&&abs(U-center)>arm-.199||U>23.906)return true
      if(z>51.998&&U>15.892)return true
   }
   if(z>44.816&&U<9.042||x< -13.975&&x> -19.924&&z>44.906&&z<47.081)return true
   if(z>48.272&&z<wells+.076&&U<12.79)return true
   for(let [u,v]of columns)if(hypot(x-u,z-v)<.529)return true
   if(z<29.785){
      if(U<12.481&&z<28.951)return true
      if(z<29.146&&U>12.689)return true
   }
   if(x< -21.781||x>22.51&&z<45.714)return true
   if(x< -17.256&&x> -20.187&&abs(z-37.453)<3.348&&[34.391,37.453,40.515].some(q=>abs(z-q)<.226))return true
   for(let [u,v]of sofa)if(abs(x-u)<1.522&&abs(z-v)<.704)return true
   for(let [u,v]of footstools)if(abs(x-u)<.873&&abs(z-v)<.577)return true
   return false
}
function init(k){
   context=k
   const {X,Z,A}=window.ChryslerStreet,c=cos(A),s=sin(A)
   ;(k.escalators||=[]).push(function hyattSteps(x,z,eye,dt,translate){
      const dx=x-X,dz=z-Z,h=eye-1.655
      if(dx*dx+dz*dz>3860||h>main+.177||h<lower-.176)return false
      const u=dx*c-dz*s,v=dz*c+dx*s
      if(u> -foot+.146||u< -back-.147||abs(v-liftZ)>half-.151||abs(v-liftZ)<.146||abs(h-lobbyY(u))>.425)return false
      const d=(v<liftZ?-1:1)*fast*min(.127,dt)
      translate(c*d,-s*d)
      return true
   })
}
function build(d){
   const {k,b,set,phase}=d,C=window.ChryslerStreet
   const kit=id=>window.PlazaLobby.kit(k,b,set,id,set.art,C.finish)
   const W={...d,E:d.H,H:kit(2),D:kit(3),tags:C.labels}
   publicFloor(W)
   phase(function upperLanding(){upperEntry(W)},function wallPanels(){partitions(W)},function eastSteps(){streetStairs(W)},function upDown(){movingLane(W)},
      function mezzanine(){diningSteps(W)},function stoneHeads(){heads(W)},function cascade(){fountain(W)},
      function lightPanels(){screenWall(W)},function reception(){desk(W)},function sofas(){sitting(W)},
      function provisions(){market(W)},function dining(){newYorkCentral(W)},function wineBar(){wine(W)})
}


function publicFloor({E:{B,F,R,G},k,pane}){
   const slab=(a,b,z,v,y,c,u,h=.159)=>B((a+b)*.5,y-h*.5,(z+v)*.5,b-a,h,v-z,c,u)
   slab(-25.845,25.845,24.761,wells,main,granite,1)
   slab(-foot,foot,wells,entry,lower,taupe,1)
   // The grade across the twelve-metre entrance varies by more than a
   // metre. A fan of precisely graded slabs bridges to the flat vestibule.
   const y=(x,z)=>ramp(k,x,z)
   for(let i=0;i<22;i++){
      const a=-foot+i*foot/11,b=a+foot/11
      F([a,lower,entry],[a,y(a,60.192),60.192],[b,y(b,60.192),60.192],[b,lower,entry],taupe,1)
      F([a,y(a,60.192),60.192],[a,y(a,60.83),60.83],[b,y(b,60.83),60.83],[b,y(b,60.192),60.192],granite,1)
      if(i%2===0)R(a,lower+.002,entry,a,y(a,60.192)+.002,60.192,.004,brass,3,4)
   }
   for(let s of S){
      const ext=s<0?-back:25.845,start=s<0?-25.845:back
      slab(start,ext,wells,56.613,main,granite,1)
      // Open the shadow box below the escalators and stairs, but cap the
      // upper landings. The lower water wall faces the foot of both.
      for(const [z,v]of [[wells,liftZ-half-.012],[liftZ+half+.012,56.638]]){
         const x=s*(foot+back)*.5
         B(x,main-.141,(z+v)*.5,run,.282,v-z,granite,1)
         B(x,main-1.963,(z+v)*.5,run-.054,3.956,v-z-.046,dark,1)
      }
      B(s*foot,18.126,58.033,.198,7.743,3.938,dark,1)
      B(s*foot,18.719,50.502,.193,4.487,1.615,granite,1)
      B(s*foot,18.722,55.895,.212,4.463,2.079,granite,1)
      B(s*6.195,21.582,54.109,.416,1.65,11.982,slate,2)
      B(s*24.512,27.246,49.736,4.097,13.473,.288,iron,3)
      B(s*15.096,26.911,54.178,.282,11.999,5.164,slate,3)
      B(s*15.619,21.951,54.09,.794,2.687,5.076,blue,1)
      B(s*18.002,21.927,54.727,4.047,2.788,3.654,blue,1)
      B(s*23.668,21.899,54.715,3.821,2.726,3.729,blue,1)
      B(s*25.894,25.612,52.34,.248,13.798,6.638,iron,3)
      B(s*19.617,21.979,56.601,13.319,2.519,.176,blue,1)
   }
   // Deep glazed room above the awning and over the public entry.
   slab(-27.061,27.061,56.684,62.722,upper,blue,1,.269)
   for(let s of S){
      const left=s<0?-27.061:14.439,right=s<0?-14.439:27.061
      slab(left,right,top,56.684,upper,blue,1,.24)
      B(s*14.391,23.389,55.057,.174,2.107,3.473,blue,1)
      pane(s*14.411,24.687,54.986,3.316,.839,Q)
      R(s*14.386,25.128,53.356,s*14.386,25.128,56.671,.031,tin,3,8)
   }
   B(0,25.592,56.686,28.779,4.482,.101,black,3)
   B(0,23.303,56.664,29.289,.477,.351,blue,1)
   B(0,27.855,56.518,28.974,.359,.747,tin,3)
   B(0,31.006,46.411,54.762,.274,27.123,slate,2)
   B(0,30.912,28.287,54.778,.414,9.117,ink,2)
   B(0,24.065,24.778,51.982,14.286,.276,dark,1)
   B(0,31.467,42.961,56.444,.366,36.48,ink)
   for(const s of S){
      B(s*25.857,23.379,37.184,.222,15.342,24.766,iron,3)
      B(s*26.831,25.787,56.075,.289,9.883,13.926,iron,2)
   }
}
function partitions({H:{B,R,F,panel},pane}){
   // An ivory plane in each coffer, supported on a broad black spine.
   for(let j=-5;j<=5;j++){
      const x=j*4.689
      B(x,30.496,37.877,.603,.92,22.864,iron,3)
      for(let z of [28.513,47.607]){
         if(z>40&&abs(j)<2)continue
         R(x,main-.04,z,x,30.864,z,.419,0x2a211f,12,18)
         R(x,main,z,x,main+.177,z,.433,bronze,3,18)
         R(x,29.833,z,x,30.189,z,.473,iron,3,18)
      }
      if(j!==5){
         B(x+2.345,30.903,38.134,4.117,.261,18.743,0xe6dfd2,6)
         B(x+2.329,30.746,37.744,4.083,.073,.296,ink,3)
         for(let i=0;i<4;i++){
            const u=x+.79+i*1.016
            B(u,30.729,37.747,.144,.076,.136,black)
            R(u,30.663,37.734,u,30.701,37.734,.036,bright,5,8)
         }
      }
   }
   B(0,30.675,37.739,48.438,.145,.416,black,3)
   for(const [z,s]of [[47.588,1],[28.563,-1]]){
      B(0,25.233,z,51.473,.563,.596,iron,3)
      B(0,25.617,z,51.479,.194,.619,slate,2)
      B(0,25.768,z,51.453,.046,.667,steel,3)
      pane(0,26.163,z+.053*s,48.974,.994,0)
      R(-24.713,26.685,z+.064*s,24.713,26.685,z+.064*s,.036,steel,3,9)
      for(let i=-15;i<=15;i++)B(i*1.568,26.21,z+.067*s,.027,1.016,.037,steel,3)
      for(let j=-5;j<5;j++){
         const x=j*4.689+2.345
         B(x,27.963,z+1.834*s,3.964,4.364,.079,dark,12)
         B(x,28.776,z+1.693*s,3.681,1.874,.148,0x5c4931,12)
         B(x,29.447,z+1.575*s,3.409,.082,.347,cream,5)
         for(let i=-1;i<=1;i++)B(x+i*.957,27.794,z+1.551*s,.034,4.112,.052,brass,3)
      }
   }
   // The transverse panels continue above the east and west arcades.
   for(let s of S){
      B(s*23.492,25.361,38.06,.754,.702,19.596,iron,3)
      B(s*23.374,25.776,38.074,.692,.093,19.594,steel,3)
      for(let i=0;i<7;i++){
         const z=29.836+i*2.712
         B(s*24.795,27.861,z,.289,4.417,2.749,wood,12)
         B(s*24.566,28.736,z,.211,2.187,2.618,dark,12)
         B(s*24.378,29.662,z,.188,.063,2.483,bright,5)
         for(let j=-4;j<=4;j++)B(s*24.194,27.926,z+j*.297,.113,4.38,.071,brass,2)
      }
   }
}

function upperEntry({H:{B,R,panel},tags}){
   // The lower hall looks into the back of the balcony, so continue
   // the light screens and bladed ceiling across that viewing axis.
   for(let j=-3;j<=3;j++){
      const x=j*3.136
      B(x,28.987,52.729,.26,.953,7.861,iron,3)
      if(j===3)continue
      B(x+1.57,29.427,53.042,2.905,.155,7.266,0xe7ded1,6)
      for(let i of [50.92,54.438]){
         B(x+1.586,29.302,i,2.933,.111,.159,ink,2)
         for(let t of S)B(x+1.573+1.058*t,29.229,i,.157,.044,.089,white,5)
      }
   }
   B(0,28.251,49.394,18.152,.377,.674,ink,3)
   B(0,27.197,49.499,18.557,2.207,.097,iron,2)
   B(0,26.454,49.573,17.979,.118,.124,cream,5)
   for(let j=-3;j<=3;j++){
      const x=j*3.136
      B(x,24.946,47.001,2.113,.197,.408,ink,3)
      B(x,22.654,46.927,2.023,.116,.146,0x4a453b,3)
      for(let i=-5;i<=5;i++){
         const u=x+.179*i
         B(u,26.407,46.892,.039,4.292,.054,0xa89677,3)
         B(u,24.428,46.934,.061,3.512,.057,0xc7ba9d,6)
      }
   }
   for(let s of S){
      const x=k=>s*k
      // Side soffits finish high enough to clear the upper handrails.
      for(let j=0;j<5;j++){
         const u=x(6.559+j*1.756)
         B(u,25.491,liftZ,1.634,.129,3.858,ivory,6)
         B(u-x(.867),25.17,liftZ,.179,.742,3.931,iron,3)
         B(u,25.398,liftZ,.088,.071,1.788,ink,3)
         B(u,25.35,liftZ,.036,.045,1.643,bright,5)
      }
      for(let t of S){
         const z=liftZ+t*(half+.103)
         R(x(6.333),17.269,z,x(6.333),25.59,z,.252,0x241f20,3,11)
         B(x(9.652),23.068,z,6.303,4.691,.199,0x101114,3)
         B(x(9.663),23.628,z-.128*t,6.225,.108,.072,0x738eb6,6)
         B(x(9.641),22.946,z-.113*t,5.734,.497,.021,0x252933,2)
      }
      // Illuminated panel on the short return of the landing.
      B(x(14.357),22.071,53.318,.176,2.827,3.261,0x3c3932,2)
      B(x(14.241),22.16,53.342,.042,1.916,2.479,ink,3)
      B(x(14.205),23.035,53.351,.049,.023,2.341,bright,5)
      panel(x(14.197),22.606,53.334,1.573,.367,tags.host,-s*Q)
      panel(x(14.195),22.099,53.398,1.844,.179,tags.restaurant,-s*Q)
      panel(x(14.191),21.658,53.33,.477,.279,s<0?tags.right:tags.left,-s*Q)
   }
}

function streetStairs({H:{B,R,instances},pane}){
   const n=22,t=run/n,r=rise/n,theta=atan(r/t)
   const steps=[]
   for(let i=0;i<n;i++)steps.push([foot+(i+.5)*t,lower+r*(i+1),liftZ,0])
   instances('Hyatt · illuminated stairs',steps,({B})=>{
      B(0,-r*.511,0,t,r*1.022,half*2-.078,granite,1)
      B(-t*.5+.027,.003,0,.037,.008,half*2-.118,bronze,3)
      B(-t*.5-.006,-.037,0,.019,.039,half*2-.193,cream,5)
   })
   const len=hypot(run,rise),x=(foot+back)*.5,y=(lower+main)*.5
   B(x,y-.247,liftZ,len,.437,half*2-.049,slate,1,0,0,theta)
   for(let s of S){
      const z=liftZ+s*(half-.041)
      R(foot,lower+1.092,z,back,main+1.092,z,.038,steel,3,9)
      R(foot,lower+.057,z,back,main+.057,z,.054,iron,3,8)
      for(let j=0;j<=5;j++)R(foot+run*j/5,lower+rise*j/5,z,foot+run*j/5,lower+rise*j/5+1.1,z,.018,steel,3,6)
      for(let j=0;j<5;j++){
         const x0=foot+run*(j+.5)/5
         pane(x0,lobbyY(x0)+.541,z,run/5-.032,.327)
      }
      B(x,y+.117,z,len+.097,.257,.161,black,3,0,0,theta)
   }
}
function movingLane({H:{B,R,G,instances},pane}){
   const h=rise/20,len=hypot(run,rise),angle=-atan(rise/run)
   const x=-(foot+back)*.5,y=(lower+main)*.5
   B(x,y-.267,liftZ,len,.44,half*2,slate,1,0,0,angle)
   for(let [j,s]of S.entries()){
      const z=liftZ+s*.914,positions=[]
      for(let i=0;i<20;i++)positions.push([-foot-(i+.5)*tread,lower+(i+.572)*h,z,0])
      instances('Hyatt · escalator '+(s<0?'up':'down'),positions,({B})=>{
         B(0,-h*.57,0,tread,h*1.14,1.638,iron,18+j)
         B(tread*.5-.016,.008,0,.021,.017,1.625,0xecc053,20+j)
         for(let t of S)B(0,.01,t*.791,tread,.017,.029,0xd09d23,20+j)
      })
      for(let [u,v,a]of [[-foot,lower,1],[-back,main,-1]]){
         B(u+a*.511,v+.018,z,1.196,.032,1.664,slate,2)
         B(u+a*.132,v+.045,z,.231,.042,1.674,steel,3)
         for(let i=-5;i<=5;i++)B(u+a*.254,v+.047,z+i*.142,.413,.021,.094,iron)
         B(u+a*.134,v+.067,z,.051,.025,1.622,amber,5)
      }
   }
   for(let dz of [-1.78,0,1.78]){
      const z=liftZ+dz
      B(x,y+.44,z,len+.183,1.153,.164,slate,2,0,0,angle)
      B(x,y+.737,z-.008,len+.053,.714,.179,steel,3,0,0,angle)
      R(-foot,lower+1.031,z,-back,main+1.031,z,.073,black,3,9)
      for(let [u,v,a]of [[-foot,lower,1],[-back,main,-1]]){
         B(u+.18*a,v+.482,z,.448,.913,.128,tin,2)
         R(u,v+1.031,z,u+.263*a,v+1.031,z,.073,black,3,8)
         R(u+.264*a,v+.583,z-.077,u+.264*a,v+.583,z+.077,.411,slate,3,18)
         let pt=[u+.263*a,v+1.031,z]
         for(let j=1;j<=11;j++){
            const angle=PI*j/11
            const q=[u+a*(.263+.448*sin(angle)),v+.583+.448*cos(angle),z]
            R(...pt,...q,.073,black,3,7)
            R(u+.261*a,v+.583,z,...q,.047,steel,2,5)
            pt=q
         }
         R(u+.263*a,v+.136,z,u,v+.136,z,.072,black,3,8)
      }
   }
}
function diningSteps({H:{B,R,G,instances}}){
   const n=15,t=(top-base)/n,r=(upper-main)/n,positions=[]
   for(let s of S){
      const x=s*center
      for(let j=0;j<n;j++)positions.push([x,main+(j+1)*r,base+(j+.5)*t,0])
      for(let u of [x-arm,x+arm]){
         const z=(base+top)*.5,y=(main+upper)*.5
         B(u,y-.911,z,.136,1.806,top-base,blue,1)
         R(u,main+1.055,base,u,upper+1.055,top,.038,steel,3,8)
         for(let j=0;j<=4;j++)R(u,main+(upper-main)*j/4,base+(top-base)*j/4,
               u,main+(upper-main)*j/4+1.054,base+(top-base)*j/4,.019,tin,3,7)
      }
      const u=s*(center-2.927)
      B(u,21.97,52.991,1.922,2.719,.772,blue,1)
   }
   instances('New York Central · blue granite',positions,({B})=>{
      B(0,-r*.51,0,arm*2-.069,r*1.02,t,0x626671,1)
      B(0,.003,-t*.5+.021,arm*2-.093,.008,.029,steel,2)
      B(0,-.063,-t*.5-.008,arm*2-.159,.023,.016,white,5)
   })
}


// Two original veined marble figures. The faces are shaped in the surface
// itself. Eye hollows, bridge, nostrils, chin and cheeks remain legible in
// profile from the stairs as well as in silhouette across the room.
function heads({H:{T,B,R,shape,make}}){
   const profile=[[0,.342,.371,-.134],[.128,.374,.431,-.147],[.178,.401,.438,-.087],[.225,.431,.473,-.027],
      [.294,.477,.496,.014],[.389,.546,.534,.027],[.498,.593,.568,.018],[.602,.604,.603,.011],
      [.672,.592,.601,.018],[.753,.531,.558,.03],[.864,.416,.454,.029],[.922,.329,.345,.019],
      [.973,.211,.226,.008],[.994,.107,.119,.0],[1,.007,.007,0]]
   function profileAt(y){
      let i=0
      while(i+2<profile.length&&y>profile[i+1][0])i++
      const a=profile[i],b=profile[i+1],p=profile[max(0,i-1)],n=profile[min(profile.length-1,i+2)]
      const t=clamp((y-a[0])/(b[0]-a[0]))
      return [1,2,3].map(k=>{
         const m0=(b[k]-p[k])*(b[0]-a[0])/(b[0]-p[0])
         const m1=(n[k]-a[k])*(b[0]-a[0])/(n[0]-a[0])
         return (1-t)*(1-t)*((1+2*t)*a[k]+t*m0)+t*t*((3-2*t)*b[k]-(1-t)*m1)
      })
   }
   const fall=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))
   function stoneHead(rows,cols){
      const p=[],idx=[],t=new T.BufferGeometry()
      for(let i=0;i<=rows;i++){
         const h=i/rows,[w,d,off]=profileAt(h)
         for(let j=0;j<cols;j++){
            const a=j*tau/cols,c=cos(a),s=sin(a)
            const x=s*w,u=abs(x)
            const eye=h-.561-.022*(u-.211)
            let f=.033*fall(u-.293,h-.466,.134,.047)-.056*fall(u-.193,eye,.128,.049)
            f+=.069*fall(u-.201,eye-.048,.191,.024)+.019*fall(u-.208,eye+.004,.109,.021)
            f-=.029*fall(u-.201,eye+.009-.007*cos((u-.204)*23.),.136,.0059)
            f+=.136*fall(x,h-.492,.071,.092)+.173*fall(x,h-.426,.081,.026)
            f+=.079*fall(u-.083,h-.412,.044,.016)-.053*fall(u-.066,h-.408,.027,.007)
            f-=.037*fall(x,h-.381,.036,.027)
            f+=.047*fall(x,h-.344,.171,.037)
            const lips=h-.333+.0058*cos(u*17.147)
            f+=.043*fall(u-.063,lips-.011,.084,.012)+.061*fall(x,lips+.014,.133,.011)
            f-=.047*fall(x,lips,.178,.0065)
            f+=.083*fall(x,h-.237,.179,.034)
            f-=.087*fall(x,h-.168,.367,.042)
            const ear=.057*fall(a<Q*2?a-Q:a-3*Q,h-.456,.138,.071)
            p.push(x+s*ear,h*3.898,off+c*d+(c>0?c*f:0))
            if(i<rows){
               const u0=i*cols+j,u1=i*cols+(j+1)%cols
               idx.push(u0,u1,u0+cols,u1,u1+cols,u0+cols)
            }
         }
      }
      t.setAttribute('position',new T.Float32BufferAttribute(p,3))
      t.setIndex(idx);t.computeVertexNormals()
      return make(t)
   }
   const g=stoneHead(77,56)
   shape(g,0,21.397,49.008,1.178,1.103,1.127,ivory,10,.047)
   shape(g,-16.907,21.183,45.983,.883,.818,.822,white,10,1.051)
   B(-16.907,20.965,45.983,5.847,.424,1.493,ivory,1)
   for(let i=0;i<12;i++){
      const a=tau*i/12
      R(-16.907+.391*sin(a),21.167,45.983+.517*cos(a),-16.907+.391*sin(a),21.209,45.983+.517*cos(a),.029,cream,5,7)
   }
}
function fountain({H:{F,B,R,G,panel,sphere,instances},tags,pane}){
   // Ribbed black cascade facing the street entrance, landing pool and
   // corresponding reflecting tank in the upper public lobby.
   B(0,18.893,46.934,17.692,4.823,5.492,ink,3)
   B(0,19.234,49.682,17.716,4.173,.226,iron,2)
   B(0,19.391,49.806,17.568,3.956,.092,blue,9)
   B(0,21.392,49.799,17.624,.071,.231,ink,3)
   B(0,21.353,46.939,17.299,.084,5.273,water,22)
   B(0,21.081,44.521,17.53,.614,.086,blue,15)
   panel(0,19.793,49.866,3.545,2.018,tags.water)
   B(0,17.347,50.194,10.502,.537,.937,black,3)
   B(0,17.628,50.182,10.37,.027,.886,water,22)
   B(0,17.364,50.698,8.114,.477,.208,leaf,7)
   for(let s of S){
      B(8.848*s,21.076,46.955,.133,.682,5.816,iron,3)
      B(8.731*s,21.323,46.966,.096,.062,5.734,sky,5)
      B(8.611*s,21.424,46.925,.047,.074,5.749,steel,3)
      pane(8.964*s,21.377,47.082,5.942,1.162,Q)
      R(8.982*s,21.982,44.111,8.982*s,21.982,50.056,.026,steel,3,8)
   }
   for(let j=-16;j<=16;j++){
      const x=j*.513
      B(x,17.657,49.881,.061,.082,.085,sky,5)
      B(x,21.47,49.714,.053,.046,.159,sky,5)
   }
   const heads=[],leaves=[]
   for(let i=0;i<53;i++){
      const x=(i-26)*.149
      const rise=.162+1.161*exp(-pow((abs(x)-3.191)/.49,2))+.169*sin(i*.532)*sin(i*.532)
      for(let j=0;j<6;j++){
         const a=i*2.404+j*3.496
         const hh=rise*(.234+.766*j/5)
         const pos=[x+.094*cos(a),17.542+hh,50.711+.115*sin(a),a]
         heads.push([...pos,.81+.266*sin(a),1,1,[0xc96057,0xf3c362,0xffdd9a,0xe5caca,0xe9e7cf][(i+j*2)%5]])
         leaves.push([x+.03*sin(a),17.421+hh*.919,50.771+.091*cos(a),a])
      }
   }
   instances('Grand Central · cascade flowers',heads,({sphere})=>{
      sphere(0,.018,.023,.041,.023,.031,amber,6)
      for(let i=0;i<5;i++){
         const a=i*tau/5
         sphere(.042*sin(a),.037*cos(a),.009-.017*sin(a*3),.04,.059,.024,white,14,a*.213,.237,-a)
      }
   })
   instances('Grand Central · foliage',leaves,({sphere})=>{
      sphere(0,0,0,.043,.117,.049,0x4b7146,7,.431,.734)
   })
}
function screenWall({H:{B,R,G,instances},D,tags}){
   const wires=[],pickets=[]
   for(let i=-4;i<=4;i++){
      const x=i*4.689
      B(x,20.882,28.553,1.924,.284,.554,iron,3)
      B(x,21.034,28.589,1.882,.063,.368,bright,5)
      for(let j=-5;j<=5;j++)wires.push([x+.161*j,21.018,28.908,0])
   }
   instances('Hyatt · light screens',wires,({B})=>{
      B(0,4.754,0,.082,9.523,.077,0xf1e9dc,6)
      B(.019,.736,.041,.032,1.444,.008,0xf4d8ad,5)
      B(.019,8.984,.041,.043,1.059,.008,ivory,5)
   })
   for(let i=-5;i<=5;i++){
      const x=i*4.689
      if(abs(i)<3)continue
      B(x,22.962,28.193,4.635,4.412,.262,iron,3)
      B(x,22.452,28.377,2.668,3.397,.228,steel,3)
      for(let s of S){
         B(x+s*.633,22.425,28.503,1.242,3.318,.058,slate,2)
         B(x+s*.623,22.406,28.547,1.17,3.145,.032,0x5b564e,2)
      }
      B(x,24.346,28.377,1.256,.383,.116,ink,2)
      B(x,24.346,28.462,.338,.079,.045,cream,5)
   }
   for(let i=0;i<6;i++){
      const x=24.784,z=31.389+i*2.754
      B(x,22.981,z,1.786,4.385,2.614,0x433930,12)
      B(x-.931,23.264,z,.282,3.931,2.423,0x514534,1)
      B(x-1.076,24.916,z,.246,.142,2.291,cream,5)
      for(let j=0;j<9;j++)pickets.push([23.441,main,z+(j-4)*.257,0])
   }
   instances('Hyatt · bronze room dividers',pickets,({B})=>B(0,2.076,0,.047,4.153,.039,bronze,3))
}
function desk({D:{B,R,G,panel,lathe,instances},tags}){
   const objects=[]
   for(let j=0;j<4;j++){
      const z=32.671+j*2.923
      B(-24.686,22.962,z,1.341,4.446,2.928,iron,3)
      B(-23.981,22.813,z,.164,4.167,2.719,granite,1)
      B(-23.862,24.751,z,.216,.088,2.574,cream,5)
      for(let i=-5;i<=5;i++)B(-23.727,22.829,z+i*.202,.046,4.073,.039,brass,3)
      B(-22.364,21.292,z,.911,1.051,2.812,dark,12)
      B(-22.299,21.851,z,.986,.095,2.863,granite,1)
      B(-21.878,21.285,z,.032,.956,2.644,0x756b58,1)
      B(-21.814,21.795,z,.037,.039,2.626,cream,5)
      R(-22.391,21.864,z,-22.391,22.194,z,.029,steel,2,8)
      B(-22.441,22.233,z,.061,.398,.612,ink,2)
      panel(-22.476,22.233,z,.562,.349,tags.screen,-Q)
      panel(-21.847,21.432,z,1.084,.176,tags.host,Q)
      B(-22.186,21.954,z+.639,.212,.103,.173,black,3)
      B(-22.069,21.956,z+.639,.018,.073,.152,sky,5)
      if(j%2===0)objects.push([-22.219,21.905,z-.83,0])
   }
   instances('Hyatt · reception lamps',objects,({lathe})=>{
      lathe(0,0,0,[[.15,0],[.141,.04],[.021,.063],[.021,.329],[.167,.331]],brass,3,10)
      lathe(0,0,0,[[.167,.288],[.153,.491],[0,.493]],cream,5,12)
   })
   for(let [x,z]of queues){
      lathe(x,main,z,[[.177,.001],[.173,.021],[.126,.049],[.036,.074],[.027,.844],[.044,.847],[.049,.934],[0,.935]],black,3,10)
   }
   for(let i=0;i<queues.length-1;i++){
      const [x,z]=queues[i],[u,v]=queues[i+1]
      if(x!==u&&z!==v)continue
      B((x+u)*.5,21.612,(z+v)*.5,abs(x-u)+.016,.068,abs(z-v)+.019,iron)
   }
   B(22.961,21.353,37.468,.852,1.187,14.544,wood,12)
   B(22.955,21.974,37.461,.882,.108,14.639,taupe,1)
   for(let j=0;j<6;j++){
      const z=31.213+j*2.496
      G(22.901,22.024,z,0,()=>{
         lathe(0,0,0,[[.19,0],[.201,.075],[.165,.266],[.17,.319],[.14,.332]],white,1,12)
         for(let j=0;j<8;j++)R(0,.263,0,.187*cos(j*2.39),.571+.113*sin(j*1.75),.183*sin(j*2.39),.084,leaf,7,6,.023)
      })
   }
}
function sitting({D:{instances,B,F}}){
   // Broad low charcoal couches and the short matching leather ottomans.
   B(0,20.774,37.072,42.86,.034,15.664,carpet,8)
   instances('Hyatt · atrium couches',sofa.map(([x,z,a])=>[x,main+.029,z,a]),({B,R})=>{
      for(let s of S)for(let t of S)R(s*1.098,.022,t*.327,s*1.098,.129,t*.327,.022,steel,3,8)
      B(0,.188,0,2.518,.162,.886,ink,11)
      B(0,.299,0,2.568,.038,.897,bronze,3)
      for(let s of S){
         B(s*.627,.37,.021,1.248,.177,.838,0x574f4b,11)
         B(s*.632,.68,-.328,1.257,.579,.228,0x4d4945,11,0,-.085)
         R(.626*s,.936,-.369,1.241*s,.936,-.369,.053,0x4c453e,11,7)
         B(s*1.213,.569,.02,.144,.31,.739,0x433c36,11)
      }
   })
   instances('Hyatt · low tables',footstools.map(([x,z])=>[x,main+.035,z,0]),({B,lathe})=>{
      B(0,.148,0,1.174,.184,.666,iron,3)
      B(0,.241,0,1.192,.041,.683,brass,3)
      B(0,.312,0,1.207,.096,.663,0x746b64,11)
      lathe(0,0,0,[[.038,.352],[.041,.496],[.36,.498],[.369,.517],[.355,.533],[0,.533]],ivory,1,14)
   })
}


function market({D:{B,R,G,panel,instances,lathe},tags,pane}){
   // A deep illuminated service bay viewed through the light screens.
   B(0,22.931,25.864,23.728,4.531,.382,white,16)
   B(.043,24.618,27.171,23.671,.601,2.548,granite,2)
   B(.043,24.712,28.473,23.261,.643,.119,iron,2)
   panel(0,24.706,28.545,4.938,.467,tags.market)
   for(let x of [-10.76,-7.436,-4.112,4.112,7.436,10.76]){
      B(x,22.574,26.162,3.136,3.646,.96,ink,3)
      B(x,22.414,26.592,2.834,3.212,.234,taupe,0)
      for(let i=0;i<5;i++){
         const y=21.238+i*.563
         B(x,y,26.739,2.778,.066,.644,tin,3)
         B(x,y-.04,26.947,2.758,.017,.021,cream,5)
      }
   }
   const jars=[],boxes=[]
   for(let j=0;j<6;j++){
      const x=(j<3?-10.76:.788)+j*3.324
      for(let row=0;row<4;row++)for(let i=-5;i<=5;i++){
         const p=[x+i*.237,21.275+row*.563,26.786,0,1,1,1,[0xcb9f58,0x903926,0x7eacb1,0xe8d5cb,0x60774b][(j*i+33+row)%5]]
         if(row===1||row===2)jars.push(p);else boxes.push(p)
      }
   }
   instances('Market · glass jars',jars,({R})=>{
      R(0,0,0,0,.217,0,.088,white,3,7)
      R(0,.196,0,0,.232,0,.091,ink,2,7)
   })
   instances('Market · wrapped goods',boxes,({B})=>{
      B(0,.151,0,.193,.302,.178,white,0)
      B(0,.168,.092,.125,.149,.014,cream,6)
   })
   B(0,21.339,27.894,19.017,1.107,.972,wood,12)
   B(0,21.921,27.926,19.123,.099,1.11,taupe,1)
   for(let x of [-6.972,-2.241,2.351,6.918]){
      for(let h of [22.089,22.517]){
         B(x,h,28.057,3.692,.038,.727,iron,2)
         B(x,h+.042,28.204,3.423,.029,.056,cream,5)
      }
      pane(x,22.339,28.416,3.591,.512)
      B(x+.626,23.578,26.927,1.631,1.136,.091,iron,3)
      panel(x+.626,23.583,26.986,1.529,1.068,tags.screen)
   }
}
function newYorkCentral({E:{B,G,R,panel,instances,lathe},D,H,tags,pane}){
   // Glazed bays and stepped blue-stone side walls of New York Central.
   for(let s of S){
      const x=s*17.139
      B(x,24.031,53.481,2.627,1.974,.392,blue,1)
      B(x,24.764,53.471,2.669,.096,.432,steel,2)
      G(x,24.179,53.221,PI,()=>panel(0,0,.031,1.102,1.092,tags.medal))
      R(s*17.072,25.62,53.416,s*19.064,25.62,53.416,.031,steel,3,9)
      pane(s*17.149,25.205,53.427,2.693,.772)
      B(s*25.62,24.354,56.913,1.493,2.134,6.353,granite,1)
      B(s*25.597,25.437,56.895,1.541,.093,6.458,steel,3)
      B(s*25.767,24.44,61.224,.527,2.149,2.343,dark,12)
   }
   // Long catenary of suspended tubular lights and individual forked arms.
   const lamps=[]
   for(let i=0;i<78;i++){
      const x=(i-38.5)*.624,z=59.594+.488*sin(i*.278),y=25.969+.467*cos(i*.223)
      const h=30.743-y
      lamps.push([x,y,z,i*.618])
      R(x,y+.477,z,x,30.776,z,.006,tin,3,5)
   }
   instances('NY Central · suspended lights',lamps,({R})=>{
      for(let t of S){
         R(0,.536,0,.139*t,.127,.078*t,.018,iron,3,6)
         R(.139*t,.129,.078*t,.178*t,.016,.102*t,.021,bright,5,7)
      }
   })
   // Tables, wire-frame dining chairs, individual glass and china places.
   const positions=tables.map(([x,z])=>[x,upper,z,0])
   const chairs=[],settings=[]
   for(let [x,z]of tables)for(let s of S){
      chairs.push([x+.871*s,upper,z+.023,s*Q])
      settings.push([x+s*.371,upper+.772,z,s*Q])
   }
   instances('NY Central · café tables',positions,({B,R})=>{
      B(0,.737,0,1.242,.07,.805,0xe0d1b4,1)
      for(let s of S){
         R(s*.403,.012,0,s*.403,.733,0,.038,steel,3,8)
         B(s*.403,.027,0,.243,.038,.485,iron,3)
      }
   })
   instances('NY Central · leather chairs',chairs,({B,R})=>{
      for(let s of S)for(let t of S)R(.177*s,.014,.167*t,.161*s,.443,.157*t,.016,steel,3,7)
      B(0,.418,0,.436,.102,.423,0x9a7248,11)
      B(0,.709,.198,.441,.519,.096,0x895b39,11,.01,.113)
      R(-.196,.932,.212,.197,.932,.212,.034,taupe,11,8)
   })
   H.instances('NY Central · place settings',settings,({R,lathe,B})=>{
      lathe(0,0,0,[[.101,.001],[.153,.017],[.155,.027],[.13,.024],[.094,.013],[0,.013]],chalk,0,14)
      R(.164,.02,.182,.164,.023,-.082,.007,steel,3,6)
      R(-.174,.014,.115,-.174,.016,-.112,.005,steel,3,6)
      lathe(-.186,0,-.24,[[.047,0],[.031,.008],[.009,.014],[.008,.12],[.04,.135],[.043,.172],[.038,.213]],steel,15,10)
      B(.009,.037,.013,.109,.027,.206,white,0,.173)
   })
}
function wine({E:{B,G,R,instances,panel},tags}){
   B(0,23.882,58.194,25.398,1.039,1.034,dark,12)
   B(0,24.43,58.229,25.582,.095,1.176,blue,1)
   B(0,24.362,58.768,25.274,.042,.046,amber,5)
   B(0,24.201,56.913,26.797,1.718,.385,granite,1)
   B(0,25.914,56.87,26.727,2.446,.237,iron,3)
   panel(0,26.563,57.118,5.25,.522,tags.restaurant)
   const bottles=[]
   for(let i=-3;i<=3;i++){
      const x=i*3.677
      B(x,24.546,57.146,3.541,.068,.437,steel,3)
      B(x,25.123,57.073,3.529,.066,.416,ink,3)
      B(x,25.692,57.081,3.52,.069,.426,bronze,3)
      B(x,25.632,57.211,3.427,.033,.061,amber,5)
      B(x,25.064,57.216,3.419,.026,.081,cream,5)
      for(let j=0;j<2;j++)for(let n=-7;n<=7;n++){
         if((n+j*7+i+47)%13===0)continue
         bottles.push([x+n*.212,24.579+j*.576,57.153,0,1,.907+.138*sin(5*n+i),1,[0x575c25,0x45291a,0x85472a,0x3f4933][(j+n+i+24)%4]])
      }
      G(x+1.46,24.488,58.146,.207,()=>{
         B(0,.065,0,.353,.077,.219,ink)
         R(0,.08,0,0,.315,0,.031,tin,3,8)
         B(0,.329,0,.456,.324,.061,iron,2)
         panel(0,.337,.037,.413,.273,tags.screen)
      })
      B(x-.782,24.564,58.432,.232,.171,.161,bronze,3)
      panel(x-.781,24.57,58.516,.207,.144,tags.card)
   }
   instances('New York Central · wine library',bottles,({lathe,R})=>{
      lathe(0,0,0,[[.076,0],[.077,.196],[.07,.239],[.031,.287],[.027,.357],[.031,.374],[0,.379]],chalk,15,8)
      R(0,.089,0,0,.181,0,.079,ivory,6,8)
      R(0,.309,0,0,.384,0,.032,cherry,3,7)
   })
}
window.HyattLobby={init,walk,block,build,seats,staff,aisles,lower,main,upper,lobbyY,diningY}
})()
