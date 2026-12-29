'use strict'
;(()=>{
// The official events plan has east at the top. Here +u runs towards
// 58th Street, +v goes west from the colonnade to the Four Seasons.
const {PI,sin,cos,abs,hypot,atan2,min,max,floor}=Math,Q=PI/2,S=[-1,1]
const gold=0xdcb465,ivory=0xf1e6cb,cream=0xfaf1df,bronze=0x714c25,wood=0x774821
const dark=0x402918,leaf=0x52653d,trellis=0xa9ab74,velvet=0x514f40,straw=0xb08758
function toSite(u,v){return window.PlazaLobby.toSite(12.55-v,u)}
// Independent of streamed meshes so the walker and staff follow the same
// tables even before all of the china has reached the GPU.
const chairs=[],stools=[],tables=[],booths=[],places=[],trays=[],obstacles=[]
const foliage=[],small=[],square=[]
const cells=Array.from({length:26*18},()=>[])
function stop(u,v,r,shade=.58){
   const q=[u,v,r,shade]
   obstacles.push(q)
   for(let y=max(0,floor(v-r+9));y<=min(17,floor(v+r+9));y++)
      for(let x=max(0,floor(u-r+13));x<=min(25,floor(u+r+13));x++)cells[x+26*y].push(q)
}
function chair(x,z,a){
   chairs.push([x,0,z,a])
   stop(x,z,.319,.589)
}
function china(x,z,a,r){
   places.push([x+r*sin(a),.767,z+r*cos(a),a])
}
function table(x,z,r,angles,served=false){
   tables.push([x,0,z,0,r/.52,1,r/.52])
   stop(x,z,r+.127,.714)
   for(let a of angles){
      const d=r+(served ? .279:.273)
      chair(x+d*sin(a),z+d*cos(a),a)
      china(x,z,a,r-.161)
   }
   if(!served)trays.push([x,.768,z,.371*x+.17*z])
}
const islands=[[-5.193,-3.116],[5.193,-3.116],[-5.465,4.857],[4.819,4.857]]
for(const [x,z] of islands){
   stop(x,z,.891,.81)
   for(let j=0;j<4;j++){
      const a=PI*.25+j*Q
      const pt=(r,t)=>[x+r*sin(a)+t*cos(a),z+r*cos(a)-t*sin(a)]
      booths.push([x,0,z,a])
      for(let s of S){
         const [u,v]=pt(1.172,.397*s)
         square.push([u,0,v,a])
         stop(u,v,.521,.711)
         china(u,v,a,.196)
         china(u,v,a+PI,.196)
         chair(...pt(1.831,.397*s),a)
      }
   }
}
for(const s of S){
   const x=s<0?-5.25:5.05
   table(x,.75,.705,[0,1.12,-1.12,2.16,-2.16].map(a=>atan2(s*cos(a),sin(a))),true)
   const u=s*10.123
   for(let v of [-5.296,-3.923,.045,1.446]){
      table(u,v,.522,[s*Q,-s*Q,v< -4||v>-.688&&v<1?PI:0])
   }
   const v1=-6.822
   for(let X of s<0?[-6.525,-5.193]:[4.201,5.981]){
      table(X,v1,.52,[0,PI,X===-6.525||X===4.201?-Q:Q])
   }
   for(let v of s<0?[-2.824,-.419,3.546]:[-5.31,-2.549,-.348,2.634]){
      table(s<0?-8.086:7.923,v,.494,[0,PI,...(v>2?[Q]:[])])
   }
   table(s*1.389,6.477,.507,[0,s*Q,-s*Q])
   for(let j=-1;j<=1;j++){
      const u=s*9.376+.968*j,v=7.297
      square.push([u,0,v,0])
      stop(u,v,.538,.685)
      for(let r of S)china(u,v,r<0?PI:0,.203)
      chair(u,v-.716,PI)
   }
   const pos=[[1.054,-2.996],[1.619,-2.429],[2.304,-1.831],[2.774,-.946],[2.872,-.117],
      [2.872,.771],[2.82,1.611],[2.378,2.519],[1.652,3.397]]
   for(const [u,v] of pos){
      if(s<0&&u===1.054)continue
      stools.push([s*u,0,v,atan2(s*u/.782,(v-.376)*.705)])
      stop(s*u,v,.337)
   }
   for(const [u,v,r,h] of [[2.071,-8.639,.384,2.319],[2.086,-7.386,.423,2.723],[3.688,-7.981,.278,2.019],
      [10.721,-6.977,.368,2.319],[11.42,-1.862,.388,2.434],[11.151,3.92,.317,2.287],[7.368,6.461,.362,2.446]]){
      small.push([u*s,v,r,h])
      stop(u*s,v,r+.17,.718)
   }
   for(const [u,v] of [[2.929,-5.586],[7.061,1.51],[7.132,-4.929],[8.1,5.726]]){
      foliage.push([s*u,v])
      stop(s*u,v,.412,.688)
   }
}
stools.push([0,0,-3.423,PI]);stop(0,-3.423,.337)
function block(u,v){
   const a=abs(u)
   if(v< -7.716)return a>1.423
   if(v>7.756)return a>1.037
   if(a>11.825)return u>0||abs(v-5.398)>1.134
   if(a>7.727&&v>7.651)return true
   const du=(v-.385)
   if(hypot(u/2.454,du/3.417)<1&&hypot(u/1.467,du/2.273)>1&&!(a<.325&&du>1.97))return true
   if(hypot(u,du)<.771)return true
   for(const [x,y,r] of cells[floor(u+13)+26*floor(v+9)])if((x-u)**2+(y-v)**2<r*r)return true
   return false
}
function ambient(spot){
   for(let [u,v,r,shade] of obstacles)spot(12.55-v,u,r*1.557,r*1.557,shade)
   spot(12.165,0,4.72,3.779,.899)
   for(let s of S){
      for(let u of [2.56,7.512,12.214])spot(20.879,u*s,1.184,1.127,.795)
      for(let v of [-7.196,-1.691,3.576])spot(12.55-v,12.231*s,1.137,1.118,.781)
   }
}


function structure(k,H,art){
 const {B,G,F,R,strip,frame,arch,panel,fluted,rug,portal,coffer,lathe,border,sphere}=H
 function columns(){
    rug(0,0,.019,24.866,16.54,art.tea,15,10)
    for(let s of S){
       for(const u of [2.56,7.512,12.204])fluted(u*s,-8.236,.827,5.881,true)
       for(let j=0;j<2;j++){
          const x=(5.032+j*4.855)*s
          B(x,.486,-8.28,4.082,.965,.443,0x3f3825,5)
          B(x,1.018,-8.28,4.146,.142,.531,gold,1)
          G(x,0,-8.561,PI,()=>{
             for(let q=-1;q<=1;q++)panel(q*1.327,.512,.009,1.277,.881,art.fan)
             for(let q=-1.5;q<=1.5;q++)B(q*1.326,.526,.037,.058,.938,.079,trellis)
          })
          B(x,.724,-7.887,3.978,.689,.322,velvet,6)
          B(x,.424,-7.627,4.016,.149,.427,0x7e7053,6)
       }
       B(s*3.777,.314,-8.69,1.947,.596,.752,0x707644)
       B(s*3.777,.639,-8.69,2.004,.099,.812,trellis,1)
       for(let j=-.5;j<=.5;j++)panel(s*3.777+j*.882,.331,-9.075,.854,.454,art.fan)
       for(let j=0;j<7;j++)B(s*(2.959+j*.274),.058,-9.012,.113,.069,.192,trellis)
    }
    B(0,6.501,-8.267,24.687,.991,.731,ivory)
    B(0,5.989,-8.284,24.618,.155,.796,0xd4bd92)
    B(0,6.103,-8.259,24.674,.08,.831,gold,1)
    for(let j=-2;j<=2;j++)panel(4.869*j,6.338,-7.884,4.867,.305,art.band)
    G(-1.67,0,-8.963,PI,()=>{
       B(0,.571,0,.589,1.131,.399,0x493821,5)
       B(0,1.131,0,.657,.112,.491,gold,1)
       panel(0,.86,.217,.529,.132,art.palm)
       B(0,1.193,.028,.47,.026,.321,0xfaf6e8,0,0,.094)
    })
 }
 function sidewalls(){
    for(let s of S)G(s*12.52,0,0,s<0?Q:-Q,()=>{
       if(s<0){
          // The north aisle leads straight to the 59th Street lobby.
          // Preserve a double-leaf opening in the west bay of the arcade.
          for(const [x,X] of [[-8.289,-6.773],[-4.023,8.289]]){
             B((x+X)/2,3.258,-.183,X-x,6.784,.284,ivory)
             B((x+X)/2,.117,.104,X-x,.211,.346,0x7e705a,3)
          }
          B(-5.398,5.079,-.183,2.751,3.167,.284,ivory)
          panel(-5.398,4.197,.014,2.689,1.536,0xf5e0be,0,8)
          B(-5.398,-.041,-.114,2.779,.099,.917,ivory,3)
       }else{
          B(0,3.264,-.183,16.578,6.784,.284,ivory)
          B(0,.116,.089,16.42,.208,.354,0x7e705a,3)
       }
       B(0,5.947,.095,16.454,.192,.383,0xd9c8a3)
       B(0,6.106,.161,16.46,.136,.468,gold,1)
       for(let i=-1;i<=1;i++){
          const X=i*5.398
          const open=s<0&&i===-1
          portal(X,.191,1.778,3.55,5.942,.175,!open)
          G(X,0,-.467,PI,()=>{
             portal(0,0,1.63,3.561,5.956,.117,!open)
             for(let t of S)fluted(t*2.194,-.061,.489,5.531)
             B(0,5.827,.082,5.388,.131,.208,ivory)
             B(0,5.943,.121,5.381,.065,.237,gold,1)
          })
          for(let t of S){
             fluted(X+t*2.346,.141,.358,5.868)
             if(open){
                B(X+t*1.365,1.729,.006,.111,3.443,.941,wood,5)
                B(X+t*1.323,1.769,.01,.061,3.395,.896,gold,1)
                R(X+t*1.247,.988,.396,X+t*1.247,1.394,.396,.027,gold,1,6)
             }else{
                B(X+t*.921,1.765,.152,.039,3.446,.062,brownGold,1)
                R(X+t*.096,1.042,.341,X+t*.096,1.37,.341,.024,gold,1,6)
             }
             panel(X+t*1.973,5.337,.152,.589,.604,art.sun)
          }
          panel(X,5.673,.098,3.871,.306,art.band)
       }
    })
 }
 function figures(){
    // Caryatids flank the folding mirrors. Individual limestone folds,
    // girdles, draped forearms and hair, under square scalloped abaci.
    for(let j of [-1.5,-.5,.5,1.5])G(4.115*j,0,7.877,PI,()=>{
       const pale=0xf2eddf,light=0xfff7e9,fold=0xb6ad9d,t=j<0?-1:1
       B(0,.159,0,.659,.303,.544,0xccbfab,3)
       B(0,.367,0,.589,.163,.502,light,3)
       B(0,.604,0,.467,.369,.474,pale)
       B(0,.812,0,.552,.097,.535,light)
       lathe(0,.841,0,[[.212,0],[.189,.302],[.173,.762],[.226,1.009],[.19,1.388],[.143,1.587],
           [.229,1.884],[.248,2.013],[.097,2.099]],pale,0,12)
       for(let i=-3;i<=3;i++){
          const a=i*.471,x=sin(a)*.189,z=.178*cos(a)
          R(x,.916,z,x-.021*t,1.875,z+.027,.032,light,0,5,.044)
          R(x-.021*t,1.875,z+.027,.736*x,2.31,.683*z,.044,pale,0,5,.022)
       }
       for(let i=0;i<5;i++){
          const y=1.984+i*.097
          R(-.166*t,y+.174,.157,.163*t,y,.151,.034,i%2?light:0xdddbd1,0,6,.046)
       }
       sphere(0,2.96,0,.117,.193,.137,fold)
       sphere(.026*t,3.171,.012,.165,.199,.173,0xc8bfac)
       sphere(.027*t,3.129,.082,.137,.175,.156,light)
       sphere(.031*t,3.113,.232,.03,.044,.039,pale)
       sphere(-.084*t,3.251,-.064,.111,.105,.113,fold)
       for(let s of S){
          sphere(.027*t+s*.061,3.136,.222,.034,.014,.016,fold)
          const y=s===t?2.398:2.329
          R(s*.172,2.809,.057,s*.257,y,.098,.082,pale,0,7,.062)
          R(s*.257,y,.098,-s*.122,y+.176,.199,.056,light,0,7,.048)
          sphere(-s*.122,y+.176,.205,.044,.081,.048,pale)
          R(s*.115,3.238,.056,s*.177,2.882,.112,.071,0xe1dacc,0,6,.051)
       }
       B(0,3.423,0,.454,.158,.419,ivory)
       B(0,3.57,0,.594,.134,.556,light)
       panel(0,3.479,.267,.474,.169,art.band)
    })
 }
 const brownGold=0xa27a40
 function west(){
    G(0,0,8.239,PI,()=>{
       for(let s of S){
          B(s*9.57,3.266,-.09,5.938,6.833,.204,ivory)
          B(s*6.274,3.237,-.141,.753,6.689,.198,ivory)
          B(s*2.061,2.899,-.077,.645,5.916,.207,ivory)
          for(let x of [7.311,11.564])fluted(x*s,.095,.672,5.856)
          B(s*9.452,.741,.328,3.653,1.482,.517,velvet,6)
          B(s*9.452,.463,.696,3.521,.135,.464,0x8e7456,6)
          panel(s*9.452,4.018,.023,3.11,2.911,art.fan)
          border(s*9.452,4.019,.073,3.367,3.142)
          B(s*9.452,2.013,.043,3.357,.072,.112,giltMetal,1)
       }
       for(let i=-1;i<=1;i++){
          const x=i*4.115
          portal(x,.174,1.716,3.617,5.969,.231,i!==0)
          if(!i){
             for(let s of S){
                B(s*1.465,1.753,.024,.493,3.505,.267,brownGold,5)
                panel(s*1.461,2.112,.169,.381,2.243,0xf8e5cd,0,8)
                B(s*1.364,1.991,.175,.041,2.816,.045,gold,1)
                R(s*1.219,1.526,.192,s*1.219,1.939,.192,.028,giltMetal,1,6)
             }
             for(let j=0;j<20;j++){
                const a=j*PI/20,b=(j+1)*PI/20
                F([0,3.58,.043],[1.655*cos(a),3.58+1.514*sin(a),.043],
                  [1.655*cos(b),3.58+1.514*sin(b),.043],null,0xf2e6cc,8)
             }
          }
       }
       B(0,6.189,-.081,24.888,.546,.299,ivory)
       B(0,5.908,.143,24.875,.192,.354,0xdcc9ae)
       B(0,6.058,.23,24.819,.092,.39,gold,1)
       for(let x of [-6.173,-2.057,2.057,6.173]){
          panel(x,5.212,.102,.743,.763,art.sun)
          for(let s of S){
             R(x+s*.131,4.91,.118,x+s*.411,5.315,.117,.027,cream,0,5)
             R(x+s*.411,5.315,.117,x+s*.51,5.39,.114,.027,cream,0,5)
          }
       }
    })
    for(let j=0;j<3;j++){
       const z=7.315+j*.34
       B(0,.165*(j+1)-.137,z+.17,2.379,.274,.34,0xf0dfc6,3)
       B(0,.165*(j+1)-.04,z+.011,2.385,.067,.048,gold,1)
    }
 }
 const giltMetal=0xbf9147
 function skylight(){
    // An open coffered frame surrounds the luminous diamond-patterned
    // glass. The arched ribs are continuous from spring to opposite spring.
    const w=7.561,d=5.381,f=v=>6.969+2.327*(1-v*v/(d*d)),g=(u,v)=>[u,f(v),v]
    for(let s of S){
       B(s*10.063,6.961,0,4.882,.196,16.692,ivory)
       B(0,6.943,s*6.928,15.246,.217,3.036,ivory)
       for(let j=0;j<7;j++){
          const u=(j-3)*3.395
          coffer(u,6.84,s*7.064,3.349,2.586)
          F([u-1.203,6.787,s*7.436],[u+1.203,6.787,s*7.436],[u+1.203,6.787,s*6.741],[u-1.203,6.787,s*6.741],0x2c312a)
       }
       for(let j=-1;j<=1;j++){
          coffer(s*10.098,6.829,3.597*j,4.462,3.514)
          F([s*9.349,6.775,j*3.597+1.291],[s*10.78,6.775,j*3.597+1.291],[s*10.78,6.775,j*3.597-1.291],[s*9.349,6.775,j*3.597-1.291],0x32362f)
       }
       for(let [y,t,c,u] of [[6.302,.153,ivory,0],[6.449,.246,0xd2b993,0],[6.587,.116,cream,0],[6.663,.071,gold,1]]){
          B(0,y,s*(8.244-t*.72),24.927-t*.5,t,.218+t, c,u)
          B(s*(12.435-t*.68),y-.019,0,.195+t,t,15.654-t*.36,c,u)
       }
       for(let j=-5;j<=5;j++)panel(j*2.197,6.29,s*7.857,2.197,.237,art.band,s<0?0:PI)
       for(let j=-3;j<=3;j++)panel(s*12.138,6.317,j*2.214,2.22,.24,art.band,s<0?Q:-Q)
       B(s*(w+.035),6.741,0,.233,.474,10.884,0x806237,1)
       B(0,6.737,s*(d+.021),15.122,.512,.263,0x79603d,1)
       B(0,6.497,s*d,15.147,.065,.369,cream)
       B(s*w,6.486,0,.391,.081,10.952,ivory)
    }
    for(let j=0;j<12;j++){
       const a=-d+j*d/6,b=a+d/6
       for(let i=0;i<6;i++){
          const u=-w+2*w*i/6,U=u+w/3
          F(g(u,a),g(U,a),g(U,b),g(u,b),art.glass)
          R(...g(u,a),...g(u,b),i%3===0 ? .077:.047,0x453d24,1,6)
       }
       R(...g(w,a),...g(w,b),.083,0x49351e,1,7)
       for(let s of S)F([s*w,6.921,a],[s*w,6.921,b],g(s*w,b),g(s*w,a),art.glass)
       if(j%3===0)R(...g(-w,a),...g(w,a),.021,0x403421,1,5)
    }
    for(let i=-2;i<=2;i++)for(let s of S){
       const v=d*i/3
       R(s*w,6.922,v,s*w,f(v),v,.039,0x312a1b,1,6)
    }
 }
 k.phases(columns,sidewalls,west,figures,skylight)
}


function service(k,H,art){
 const {F,B,R,G,panel,lathe,sphere,instances,urn,flowers}=H
 const rand=k.rng(1914)
 function oval(){
    const z=.385,da=(PI*2-.463)/46
    const p=(a,r,y)=>[sin(a)*(2.291+r),y,z+cos(a)*(3.253+r)]
    const tiers=[[-.142,.012],[-.122,.071],[-.081,.12],[-.101,.166],[-.127,.203],[-.123,.859],
        [-.072,.951],[.019,.981],[.025,1.061],[-.008,1.09],[-.591,1.09],[-.646,1.06],[-.653,.961],[-.622,.834],[-.62,.058]]
    for(let i=0;i<46;i++){
       const a=.2315+da*i,b=a+da
       for(let j=0;j<tiers.length-1;j++){
          const r=tiers[j],t=tiers[j+1]
          const c=[bronze,wood,0xb6894f,dark,0x404126,0x978850,0xffcb63,0x966934,0xe0b97b,
             0xe7cc99,0xbaa276,0x6e4931,dark,0x604427][j]
          F(p(a,...r),p(b,...r),p(b,...t),p(a,...t),c,j===6?2:j===9?7:j===4?0:j===13?5:1)
       }
       for(const t of [0,1]){
          const start=a+t*da*.5
          if(i>0&&i<45){
             R(...p(start,-.079,.178),...p(start+.215,-.079,.933),.032,trellis,0,5)
             R(...p(start+.215,-.061,.178),...p(start,-.061,.933),.031,0x939758,1,5)
          }
       }
       R(...p(a,.157,.311),...p(b,.157,.311),.026,gold,1,6)
       if(i%4===0)R(...p(a,-.053,.191),...p(a,.155,.301),.019,bronze,1,6)
       if(i===0||i===45){
          const t=i===0?a:b
          F(p(t,-.615,.011),p(t,-.116,.011),p(t,-.093,.961),p(t,-.611,.961),wood,5)
          F(p(t,-.653,.961),p(t,.026,.961),p(t,.027,1.091),p(t,-.649,1.091),0xcc9657,1)
       }
    }
    for(let [x,y,w,d] of [[0,.148,1.407,.911],[0,.628,1.103,.789],[0,.963,1.473,1.067]]){
       B(x,y,z,w,y===.628 ? .991:.072,d,y===.628?wood:gold,1)
    }
    for(let i=0;i<11;i++){
       const a=i*2.4,r=.18+.377*rand(),x=sin(a)*r,Z=z+cos(a)*r,h=.297+rand()*.153
       lathe(x,.988,Z,[[.056,.013],[.063,.191],[.039,.241],[.028,h]],i%2?0x403121:0x253725,7,8)
       R(x,1.044,Z,x,1.143,Z,.069,0xd9c893,0,7)
       R(x,1.013+h-.066,Z,x,1.011+h,Z,.034,gold,1,6)
    }
    R(0,.995,z,0,1.227,z,.296,trellis,1,12,.241)
    lathe(0,1.18,z,[[.291,0],[.296,.071],[.223,.153],[.209,.478],[.31,.644],[.464,.702],[.468,.783],
        [.411,.838],[.509,1.126],[.516,1.198],[.426,1.211]],0x7d8059,7,18)
    for(let i=0;i<17;i++){
       const a=i*2*PI/17
       for(let s of S){
          R(.241*cos(a),1.341,z+.241*sin(a),.326*cos(a+.538*s),1.839,z+.326*sin(a+.538*s),.018,trellis,0,5)
          R(.436*cos(a),1.986,z+.436*sin(a),.527*cos(a+.409*s),2.305,z+.527*sin(a+.409*s),.019,0xdfcb8b,0,5)
       }
    }
    for(let h of [1.844,1.917,2.334])R(0,h,z,0,h+.037,z,h>2 ? .534:.48,gold,1,18)
    // Coral lilies and broad leaves on long stems above the champagne well.
    for(let j=0;j<81;j++){
       const a=j*2.397,X=cos(a),Z=sin(a),r=.103+.591*rand(),y=3.446-r*.864+rand()*.389
       const x=X*r,v=z+Z*r
       R(X*.223,2.293,z+Z*.223,x,y,v,.012,0x526333,0,4)
       for(let t of [-1,1]){
          const U=x-.062*t*Z,V=v+.062*t*X
          F([x*.417,2.304,z+Z*r*.417],[U,y-.384,V],[x+.227*X,y-.281,v+.227*Z],null,t>0?0x506235:0x254322,13)
       }
       const bloom=[0xf47d56,0xee9169,0xffecbe,0xf4694d,0xfff1e4][j%5]
       for(let n=0;n<5;n++){
          const A=n*PI*.4+a,C=cos(A),D=sin(A)
          F([x,y-.057,v],[x+.034*C-.053*D,y+.036,v+.034*D+.053*C],
            [x+.121*C,y+.081+.045*sin(n),v+.121*D],[x+.034*C+.049*D,y+.034,v+.034*D-.049*C],bloom)
       }
       R(x,y-.029,v,x,y+.069,v,.027,0xffd77f,0,4,.016)
    }
 }
 function highstools(){
    instances('eighteen bar stools',stools,({B,R})=>{
       for(let s of S)for(let t of S){
          R(.209*s,.024,.196*t,.172*s,.703,.163*t,.023,wood,5,5,.032)
       }
       for(let s of S){
          B(s*.181,.267,0,.024,.029,.381,gold,1)
          B(0,.258,s*.191,.39,.033,.027,gold,1)
          B(.184*s,.946,.201,.03,.522,.038,wood,5,0,.053)
       }
       B(0,.689,0,.419,.072,.369,wood,5)
       B(0,.761,-.021,.452,.102,.419,0xcfa766,6)
       B(0,1.037,.206,.361,.298,.046,0xb38253,5,0,.058)
       B(0,1.212,.226,.421,.047,.057,wood,5)
    })
    const service=stools.filter((_,i)=>i%2===1).map(([u,y,v,a])=>[u-.836*sin(a),1.098,v-.836*cos(a),a])
    instances('bar glasses',service,({R,B})=>{
       B(0,.003,0,.168,.005,.19,0xfff4dd,6)
       R(0,.008,0,0,.036,0,.038,0xd2bf9f,9,8,.041)
       R(0,.036,0,0,.135,0,.04,0xe4bc72,9,8,.058)
       R(0,.13,0,0,.141,0,.059,0xf0d69a,1,8)
    })
 }
 k.phases(oval,highstools)
}


function dining(k,H,art,tea){
 const {B,G,F,R,panel,sphere,lathe,instances,urn,fern,flowers}=H
 function furniture(){
    instances('walnut chairs',chairs,({B,R})=>{
       for(let s of S){
          R(.197*s,.019,-.201,.168*s,.409,-.162,.017,wood,5,4,.031)
          R(.193*s,.012,.204,.167*s,.422,.165,.019,wood,5,4,.033)
          B(s*.172,.649,.194,.038,.537,.044,wood,5,0,.091)
          B(s*.174,.244,-.179,.022,.043,.038,gold,1)
       }
       B(0,.374,0,.402,.077,.403,wood,5)
       B(0,.429,-.008,.448,.084,.426,0xbe965b,6)
       B(0,.724,.197,.327,.323,.039,straw,6,0,.091)
       B(0,.913,.214,.411,.041,.058,wood,5)
       B(0,.524,.183,.367,.037,.045,wood,5)
       B(0,.899,.187,.333,.009,.014,gold,1)
    })
    instances('orchid banquettes',booths,({B,R})=>{
       B(0,.215,.54,1.434,.417,.487,0x50301e,5)
       B(0,.427,.543,1.515,.104,.516,0x827359,6)
       B(0,.702,.374,1.457,.571,.194,velvet,6,0,-.091)
       B(0,.988,.343,1.471,.042,.206,0x76522d,5)
       B(0,.973,.436,1.441,.019,.022,gold,1)
       for(let s of S){
          B(s*.716,.691,.386,.031,.629,.183,0x936c3f,5)
          B(s*.466,.647,.516,.357,.324,.106,0x594f3e,6,0,.139,s*.158)
          B(s*.737,.574,.587,.05,.076,.433,0x71502d,5)
       }
    })
    for(let [x,z] of islands){
       B(x,.543,z,.597,.921,.599,0x695738,5,PI*.25)
       B(x,.944,z,.477,.13,.487,0x424720,0,PI*.25)
       flowers(x,.971,z,.827,.643)
       for(let i=0;i<9;i++){
          const a=i*2.39
          F([x,1.006,z],[x+.184*cos(a)-.063*sin(a),1.124,z+.184*sin(a)+.063*cos(a)],
            [x+.347*cos(a),1.055,z+.347*sin(a)],[x+.178*cos(a)+.052*sin(a),1.089,z+.178*sin(a)-.052*cos(a)],leaf,13)
       }
    }
    instances('round tea tables',tables,({R})=>{
       R(0,.013,0,0,.087,0,.269,bronze,1,10,.163)
       R(0,.083,0,0,.646,0,.068,wood,5,8,.055)
       R(0,.636,0,0,.711,0,.091,gold,1,9,.189)
       R(0,.717,0,0,.749,0,.501,wood,5,20,.529)
       R(0,.743,0,0,.762,0,.526,0xc99658,1,20,.524)
       R(0,.758,0,0,.764,0,.502,0xb68c61,7,20)
    })
    instances('banquette tables',square,({B,R})=>{
       B(0,.053,0,.397,.075,.329,bronze,1)
       B(0,.379,0,.064,.696,.068,brownWood,5)
       B(0,.711,0,.69,.044,.636,wood,5)
       B(0,.742,0,.765,.039,.735,0xb18a4f,1)
       B(0,.758,0,.726,.012,.699,0xad8967,7)
    })
 }
 const brownWood=0x61402c
 function service(){
    // The attender sets down the final pieces on the inboard side of the
    // two large tables. Preserve that 35 cm square for the animated tray.
    tea.instances('porcelain and flatware',places,({B,R})=>{
       B(0,.002,0,.411,.004,.239,0x533e2b,6)
       B(.029,.005,-.001,.176,.007,.184,0xe8decb,6)
       B(.018,.014,.002,.081,.016,.167,0xfff5df,6,0,.018)
       for(let s of S){
          B(s*.141,.012,.019,.014,.009,.168,0xe3dccc,1)
          B(s*.142,.017,-.069,.022,.008,.032,0xefece0,9)
       }
       R(-.066,.014,.006,-.066,.029,.006,.078,cream,10,10,.093)
       R(-.066,.03,.006,-.066,.033,.006,.084,0x6f8d78,1,10)
       R(-.066,.033,.006,-.066,.036,.006,.077,ivory,10,10)
       R(-.066,.036,.006,-.066,.099,.006,.031,0xfff9ec,10,10,.049)
       R(-.066,.099,.006,-.066,.104,.006,.051,0x669070,0,10)
       R(-.066,.104,.006,-.066,.106,.006,.043,0x813c16,7,10)
       B(-.017,.071,.006,.036,.029,.012,0xf0e3c9,10)
       R(.184,.013,-.117,.184,.102,-.117,.029,0xc9ae95,9,7,.033)
    })
    tea.instances('gilded tea stands',trays,({B,R})=>{
       R(0,.038,0,0,.474,0,.009,0xb08438,1,6)
       R(0,.007,0,0,.045,0,.05,bronze,1,7,.038)
       for(let i=0;i<3;i++){
          const y=.069+.142*i,r=.149-.019*i
          R(0,y,0,0,y+.018,0,r-.021,0xf4e7cd,10,12,r)
          R(0,y+.017,0,0,y+.021,0,r,gold,1,12)
          for(let j=0;j<5;j++){
             const a=2*PI*j/5+i*.7,x=(r-.041)*sin(a),z=(r-.041)*cos(a)
             if(i===0){
                B(x,y+.05,z,.048,.048,.078,0xe8ca88,0,a)
                B(x,y+.044,z,.052,.008,.079,0x758640,0,a)
             }else{
                const hue=[0xeac481,0xaabd77,0x8e4e35,0xf1a5aa,0xd29b48][(i+j)%5]
                R(x,y+.022,z,x,y+.068,z,.026,hue,0,6,.022)
                R(x,y+.041,z,x,y+.048,z,.028,cream,0,6)
             }
          }
       }
       R(0,.467,0,0,.496,0,.022,gold,1,7,.012)
    })
 }
 function palms(){
    // Giant palms at the four corners of the bar, kentias in glazed
    // jardinieres beside the columns. Fronds bend out above the aisles.
    for(const [x,z] of foliage){
       urn(x,.011,z,.348,.816)
       for(let j=0;j<6;j++){
          const a=j*2.48
          R(x+.09*cos(a),.686,z+.09*sin(a),x+.21*cos(a),3.142,z+.21*sin(a),.036,0x594834,0,5,.029)
       }
       fern(x,2.369,z,1.714,2.967,x)
       fern(x,2.291,z,1.431,2.131,z+1)
       fern(x,.777,z,1.196,2.237,z+2)
    }
    for(const [x,z,r,h] of small){
       urn(x,.012,z,r,r*1.818)
       fern(x,r*1.749,z,h*.491,h*1.212,x)
       if(z< -6.88)fern(x,r*1.743,z,h*.489,h*.866,z)
    }
    for(let s of S)for(let z of [-2.317,3.062]){
       const x=s*11.084
       R(x,.012,z,x,.049,z,.244,bronze,1,10)
       R(x,.05,z,x,1.819,z,.031,gold,1,7)
       R(x,1.571,z,x,1.648,z,.075,gold,1,9,.134)
       R(x,1.649,z,x,2.114,z,.359,0xffecd8,2,16,.249)
       R(x,1.631,z,x,1.652,z,.366,0xd8b589,1,16)
    }
 }
 k.phases(furniture,service,palms)
}
function route(s){
   return [[s*.87,-7.96],[s*1.4,-5.09],[s*2.661,-3.22],[s*2.947,-1.91],
      [s*3.612,-.924],[s*3.67,.75],[s<0?-4.13:3.93,.75]]
}
function build(k,room,art){
   k.group(12.55,0,0,-Q,()=>{
      const shell=room(2),china=room(5)
      structure(k,shell,art)
      service(k,shell,art)
      dining(k,china,art,room(6))
   })
}
window.PlazaPalmCourt={block,toSite,ambient,route,build}
})()

