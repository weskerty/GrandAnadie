'use strict'
;(()=>{
// Warren & Wetmore's 1919–21 addition. The folding doors of the Palm
// Court face east. The seven-bay balcony lies along the south wall.
const {cos,sin,PI,abs,min,max,floor,hypot}=Math,Q=PI/2,S=[-1,1]
const marble=0xe8d6b9,ivory=0xf6e6c8,gilt=0xd3a35c,light=0xffdfa1,bronze=0x6e4423
const wood=0x623725,rust=0x98472b,ochre=0xbe7541,dark=0x442918
const low=.495,mid=.815,high=1.295,bal=2.145,east=4.215,west=-22.96
const levels=[[-6.37,low,2],[-15.184,mid,3]]
const bays=Array.from({length:7},(_,j)=>-9.37+(j-3)*2.938)
const exits=[-16.019,-11.684,-7.545,-3.202]
const clamp=x=>min(1,max(0,x))
function step(x,z){
   const a=abs(z)
   if(a<1.224&&x>east&&x<5.235)return low*clamp((5.235-x)/1.02)
   if(z>12.479&&z<16.154&&x> -18.134&&x<=8.2)return bal*clamp((8.2-x)/4.16)
   if(z>5.959&&z<=12.479&&x>west&&x<=east)return bal
   if(x>east||x<west||a>5.959)return null
   if(x>2.091&&z>2.599)return low+(bal-low)*clamp((z-2.599)/3.36)
   if(x< -20.91&&a>4.259)return high+(bal-high)*clamp((a-4.259)/1.7)
   return low+.32*clamp((-6.37-x)/.66)+.48*clamp((-15.184-x)/.99)
}
function block(x,z){
   if(x<west+.226||z< -5.584)return true
   if(z>10.338){
      if(x< -17.89||z>15.914)return true
      if(x>2.041&&z<12.772)return true
      if(x>3.996&&(z<12.982||z>15.673))return true
      return false
   }
   if(z>9.563)return !exits.some(X=>abs(X-x)<.971)
   if(z>6.276)return x>3.876||x< -22.571
   if(z>5.674)return !(x>2.323&&x<3.774||x< -21.216&&x> -22.604)
   if(x>3.873&&abs(z)>1.013)return true
   if(x>2.221&&z>2.533)return x>3.774
   if(abs(x-2.134)<.206&&z>2.261)return true
   if(abs(x+20.959)<.204&&abs(z)>3.935)return true
   if(x< -20.96&&abs(z)>4.031)return x< -22.553||x> -21.172
   if(x< -22.486&&abs(z)>1.432)return true
   if(hypot(x+22.312,z)<1.396)return true
   if(hypot(x+21.612,abs(z)-2.824)<.528)return true
   if(abs(z)>1.084&&levels.some(([X,y,n])=>x<X+.272&&x>X-.33*n-.282))return true
   return false
}
function ambient(spot){
   spot(-22.067,0,1.947,2.073,.943)
   for(let s of S){
      for(let x of [-6.774,-15.688])spot(x,3.656*s,1.787,4.481,.796)
      spot(-21.612,2.824*s,.768,.797,.798)
      for(let x of bays)spot(x,5.943*s,1.432,1.388,.781)
   }
}


function ground(k,H,art){
 const {R,B,F,G,frame,panel,rug,lathe,instances}=H
 const balusters=[]
 function rails(x,z,n,y,length,turn=0){
    G(x,y,z,turn,()=>{
       for(let [h,w,d,c,t] of [[.061,.122,.282,marble,3],[.152,.074,.204,ivory,0],
         [.663,.069,.165,ivory,0],[.731,.084,.251,marble,3],[.787,.027,.271,gilt,1]]){
          B(0,h,0,length,w,d,c,t)
       }
       for(let s of S){
          B(s*(length*.5-.124),.338,0,.241,.679,.241,ivory)
          B(s*(length*.5-.122),.833,0,.267,.101,.264,marble,3)
       }
    })
    for(let i=0;i<n;i++){
       const a=(length-.521)*((i+.5)/n-.5)
       balusters.push([x+a*cos(turn),y,z-a*sin(turn),turn])
    }
 }
 function flight(){
    // The first three marble risers are on the Palm Court side. A pair of
    // balustrades separates each subsequent change in level, with a clear
    // central path through both and matching staircases to the balcony.
    for(let [x,X,y] of [[east,-6.37,low],[-7.03,-15.184,mid],[-16.174,west,high]]){
       rug(.5*(x+X),y,0,x-X,11.918,art.arabesque,Math.round((x-X)/1.222),10)
       for(let s of S){
          B((x+X)*.5,y+.002,5.369*s,x-X-.027,.016,.107,0x79432c,6)
          B((x+X)*.5,y+.004,5.261*s,x-X-.026,.018,.044,0xd8b46b,1)
       }
    }
    for(let [x,y,n] of levels){
       const Y=y+n*.16
       for(let i=0;i<n;i++){
          const h=y+(i+1)*.16
          B(x-(i+.5)*.33,h-.157,0,.33,.314,2.524,0xab673d,6)
          B(x-.33*i-.024,h-.019,0,.054,.046,2.654,gilt,1)
       }
       for(let s of S){
          const width=.33*n,X=x-width*.5
          B(X,(y+Y)*.5-.099,3.615*s,width,Y-y+.198,4.701,marble,3)
          B(X,Y+.048,3.616*s,width+.066,.095,4.708,ivory)
          B(x+.012,Y-.045,3.651*s,.059,.113,4.619,0xd5b98d)
          rails(X,3.597*s,12,Y+.083,4.591,Q)
          for(let j of S){
             B(X+j*(width*.5-.096),Y+.19,1.317*s,.134,.383,.18,marble,3)
          }
       }
    }
    for(const [x,z,y,n,run,rise,s] of [[3.041,2.599,low,10,.336,.165,1],[-21.908,4.259,high,5,.34,.17,1],[-21.908,-4.259,high,5,.34,.17,-1]]){
       const edge=x>0?x-.919:x+.947
       for(let j=0;j<n;j++){
          const Z=z+j*run*s,h=y+(j+1)*rise
          B(x,(h+y-.017)*.5,Z+run*.5*s,1.864,h-y+.017,run,0xc5a379,3)
          B(x,h-.024,Z,1.882,.063,.038,gilt,1)
       }
       const Z=z+run*n*s
       R(edge,y+.84,z,edge,bal+.84,Z,.059,bronze,1,8)
       R(edge,y+.178,z,edge,bal+.178,Z,.038,gilt,1,6)
       for(let j=0;j<=n;j++){
          const a=z+run*s*j,Y=y+rise*j
          R(edge,Y-.157,a,edge,Y+.824,a,.023,bronze,1,5,.033)
          R(edge,Y+.628,a,edge,Y+.681,a,.049,gilt,1,6)
       }
    }
    instances('Terrace balusters',balusters,({lathe})=>{
       lathe(0,0,0,[[.095,.177],[.089,.22],[.058,.259],[.086,.327],[.043,.49],[.049,.541],[.069,.596],[.087,.632]],ivory,0,8)
    })
 }
 function corridor(){
    // The staircase from the south passage continues up to the four
    // double doors of the mezzanine. Its slope is mirrored in step().
    rug(-9.372,bal,7.977,27.175,4.036,art.arabesque,19,3)
    F([4.04,bal,16.23],[-18.143,bal,16.23],[-18.143,bal,9.995],[4.04,bal,9.995],marble,4)
    rug(-7.177,bal+.014,13.146,20.329,4.972,art.carpet,13,3)
    for(let i=0;i<13;i++){
       const x=8.2-.32*i,h=(i+1)*.165
       B(x-.16,h-.19,14.276,.32,.38,3.548,marble,3)
       B(x-.012,h-.02,14.272,.046,.054,3.563,gilt,1)
    }
    for(let z of [12.717,15.892]){
       R(8.2,.925,z,4.04,bal+.925,z,.051,wood,5,8)
       R(8.2,.186,z,4.04,bal+.186,z,.036,gilt,1,6)
       for(let j=0;j<=13;j++){
          const x=8.2-.32*j,h=.165*j
          R(x,h-.091,z,x,h+.916,z,.022,bronze,1,6)
          R(x,h+.561,z,x,h+.656,z,.049,gilt,1,6,.031)
       }
    }
    B(2.794,3.167,16.311,10.882,6.414,.261,ivory)
    B(6.107,3.215,12.489,4.212,6.438,.186,0xe4d8bb)
    B(-10.422,4.218,16.331,15.702,4.284,.264,ivory)
    B(-18.21,4.215,13.134,.186,4.297,6.514,marble,3)
    B(3.153,4.219,12.372,2.007,4.281,.212,ivory)
    B(2.019,4.209,11.175,.234,4.239,2.579,marble,3)
    B(-20.588,4.017,10.044,4.949,4.668,.212,marble,3)
    B(3.168,4.159,10.016,2.286,4.569,.257,marble,3)
    for(let j=0;j<=4;j++){
       const A=j===0?-18.172:exits[j-1]+1.158
       const Bx=j===4?2.118:exits[j]-1.158
       if(Bx>A)B((A+Bx)*.5,4.119,10.086,Bx-A,4.078,.258,0xe4cead,3)
    }
    for(let X of exits){
       B(X,5.552,10.078,2.316,1.123,.273,ivory)
       for(let s of S)G(X,bal,10.086+s*.131,s>0?0:PI,()=>{
          for(let t of S){
             B(t*1.171,1.422,.044,.146,2.872,.119,gilt,1)
             B(t*1.126,1.412,.103,.066,2.812,.083,light,1)
          }
          B(0,2.883,.086,2.531,.172,.178,0xb98549)
          panel(0,2.869,.194,2.427,.158,art.band)
          panel(0,3.344,.025,2.215,.74,art.spandrel)
       })
    }
    for(let i=-2;i<=2;i++){
       const x=-7.168+i*4.127
       panel(x,4.414,16.145,3.261,2.443,0xeedec6,PI,8)
       frame(x,4.42,16.092,3.419,2.631,.069,.131,gilt,1)
       panel(x,3.069,16.081,3.431,.239,art.band,PI)
    }
    F([8.211,6.311,12.457],[8.211,6.311,16.548],[-18.31,6.311,16.548],[-18.31,6.311,12.457],ivory)
    F([2.15,6.311,9.921],[2.15,6.311,12.457],[-18.31,6.311,12.457],[-18.31,6.311,9.921],ivory)
    for(let i=-2;i<=2;i++){
       const x=-7.826+i*4.031
       H.coffer(x,6.281,13.106,3.897,5.856)
       if(i%2===0)H.light(x,6.17,13.32,.59,8)
    }
 }
 k.phases(flight,corridor)
}


function arcade(k,H,art){
 const {R,B,F,G,frame,arch,panel,rug,coffer,border}=H
 function sides(s){
    G(-9.37,0,s*5.959,s===1?PI:0,()=>{
       const start=s===1?-11.542:-13.614
       const end=s===1?11.548:13.618
       const w=end-start,x=(start+end)*.5
       // Cut openings above the south stairs. The matching north side
       // is closed by its mirror recesses and false doors.
       if(s<0)B(0,3.831,-.39,27.217,7.229,.237,0x9a6c4b,3)
       B(x,1.169,-.088,w,1.989,.338,marble,3)
       for(let i=0;i<4;i++){
          const y=.687+i*.395
          B(x,y,.084,w-.018,.018,.013,0xa6896e)
          const n=15
          for(let j=0;j<n;j++){
             const X=start+(j+.315+.45*(i%2))*w/n
             B(X,y+.196,.086,.017,.382,.016,0x997d5d)
          }
       }
       B(x,2.102,.105,w-.036,.149,.242,ivory)
       B(x,2.21,.152,w-.031,.046,.161,0xb99353,1)
       B(0,6.891,-.052,27.111,1.301,.371,rust)
       const span=2.938,r=1.146,h=4.911
       for(let i=-3;i<=3;i++){
          const X=span*i
          for(let j=0;j<14;j++){
             const a=j*PI/14,b=(j+1)*PI/14
             const p=X+(r+.251)*cos(a),q=X+(r+.251)*cos(b)
             const Y=h+(r+.237)*sin(a),Z=h+(r+.237)*sin(b)
             F([p,Y,.082],[q,Z,.082],[q,6.326,.082],[p,6.326,.082],ochre)
          }
          arch(X,h,.19,r,r+.112,r,.414,ivory,0,16)
          arch(X,h,.207,r+.101,r+.201,r+.105,.11,gilt,1,16)
          arch(X,h,.176,r+.181,r+.267,r+.183,.087,0xe5bc83,0,16)
          if(s<0){
             panel(X,4.182,-.253,2.611,4.219,0xf4d9b1,0,8)
             B(X,2.38,.049,2.316,.046,.096,bronze,1)
          }
          B(X,3.004,.042,2.336,.063,.078,dark,5)
          B(X,3.049,.039,2.343,.035,.098,gilt,1)
          for(let j=-2;j<=2;j++){
             panel(X+j*.444,2.588,.057,.441,.736,art.rail)
             B(X+j*.444,2.609,.076,.023,.752,.029,bronze,1)
          }
       }
       for(let j=-4;j<4;j++){
          const X=span*(j+.5)
          B(X,3.517,-.025,.701,2.887,.41,0xc0874f)
          B(X,2.315,.104,.751,.219,.54,marble,3)
          B(X,4.869,.132,.804,.151,.496,light)
          B(X,4.979,.145,.757,.079,.498,gilt,1)
          for(let t of S){
             B(X+t*.31,3.586,.179,.051,2.427,.091,gilt,1)
             B(X+t*.242,3.592,.166,.037,2.357,.069,light)
          }
          for(let i=0;i<3;i++)panel(X,2.849+.764*i,.201,.446,.721,art.spandrel)
          panel(X,5.524,.151,.559,.719,art.sun)
       }
       for(let t of S){
          B(t*10.937,3.623,-.056,.779,2.937,.451,marble,3)
          B(t*12.489,5.67,-.041,2.41,1.266,.424,0xaf7443)
          B(t*13.465,3.596,-.098,.44,2.917,.417,0xd09c58)
          if(s<0)panel(t*12.254,3.581,-.211,1.902,2.941,art.lifts)
          panel(t*12.231,5.468,.183,1.776,.691,art.spandrel)
          for(let u of S)B(t*12.242+u*.998,3.661,.171,.106,2.951,.203,gilt,1)
       }
    })
 }
 function gallery(){
    // The mezzanine is seen through the full depth of the seven arches.
    // Raised ribs articulate the barrel vault all the way to the doors.
    const p=(x,a,r)=>[x,4.741+r*sin(a)*.753,7.983+r*cos(a)]
    for(let j=0;j<14;j++){
       const a=j*PI/14,b=(j+1)*PI/14
       F(p(west,a,2.167),p(east,a,2.167),p(east,b,2.167),p(west,b,2.167),ivory)
       for(let i=0;i<9;i++){
          const X=west+.569+i*3.244
          F(p(X,a,2.116),p(X+.166,a,2.116),p(X+.166,b,2.116),p(X,b,2.116),i%2?0xd1bd97:0xe1c491)
          F(p(X+.061,a,2.098),p(X+.094,a,2.098),p(X+.094,b,2.098),p(X+.061,b,2.098),gilt,1)
       }
    }
    for(let i=-2;i<=2;i++){
       const x=-9.37+i*5.088
       H.light(x,6.249,8.001,.503,7)
    }
    for(let x of [west,east]){
       B(x,4.279,8.191,.157,4.564,4.712,marble,3)
       panel(x+(x===east?-.124:.123),3.472,7.932,2.008,2.616,art.lifts,x===east?-Q:Q)
       G(x,0,7.937,x===east?-Q:Q,()=>border(0,3.522,.145,2.229,2.832))
    }
 }
 function ceiling(){
    // The cove springs above shoulder height at the raised balcony.
    for(let s of S){
       const cove=(x,a)=>[x,5.734+1.829*sin(a),s*(3.518+2.474*cos(a))]
       for(let j=0;j<8;j++){
          const a=Q*j/8,b=a+Q/8
          for(let i=0;i<9;i++){
             const X=-22.953+3.019*i,U=X+3.019
             const paint=[art.ceiling[0],art.ceiling[1]+j*63,504,63]
             F(cove(X,a),cove(U,a),cove(U,b),cove(X,b),paint)
          }
       }
       B(-9.371,7.412,s*3.464,27.279,.203,.261,rust)
       B(-9.371,7.246,s*3.462,27.251,.141,.295,gilt,1)
       B(-9.371,7.181,s*3.459,27.232,.067,.178,light)
    }
    F([west,7.523,3.629],[east,7.523,3.629],[east,7.523,-3.629],[west,7.523,-3.629],rust)
    for(let j=0;j<9;j++){
       const x=-21.433+j*3.017
       for(let n=-1;n<=1;n++){
          const z=n*2.21
          rug(x,7.481,z,2.809,2.073,art.ceiling)
          for(let s of S){
             B(x,7.397,z+s*1.056,2.913,.088,.066,gilt,1)
             B(x+s*1.464,7.39,z,.082,.081,2.117,0xb17b39,1)
             B(x+s*1.377,7.405,z,.038,.055,2.126,0xe4b06f,1)
          }
       }
    }
    for(let x of [-17.817,-9.37,-.924]){
       H.light(x,7.334,0,1.027,12,true)
       rug(x,7.31,0,1.433,1.493,art.sun)
    }
 }
 k.phases(function northMirrors(){sides(-1)},function arcadeOpenings(){sides(1)},gallery,ceiling)
}


function ends(k,H,art){
 const {G,B,R,F,lathe,sphere,frame,arch,panel,portal,fluted,border}=H
 function entry(){
    G(4.036,low,0,-Q,()=>{
       B(0,5.962,-.068,12.028,2.327,.232,ochre)
       B(0,4.946,.037,11.889,.216,.331,ivory)
       B(0,5.113,.125,11.927,.117,.274,gilt,1)
       for(let i=-1;i<=1;i++){
          const x=i*3.86
          portal(x,.133,1.578,3.091,4.976,.169,i!==0)
          panel(x,5.847,.072,3.333,1.217,art.spandrel)
          arch(x,5.15,.143,1.666,1.761,1.434,.123,gilt,1,14)
          if(i){
             B(x,1.519,.121,2.726,3.025,.057,wood,5)
             for(let s of S){
                frame(x+s*.661,1.533,.173,1.226,2.747,.044,.072,0x966c48,1)
                panel(x+s*.644,1.661,.177,.872,1.841,art.rail)
             }
          }
       }
       for(let s of S){
          B(s*1.944,2.419,-.014,.648,4.921,.191,marble,3)
          B(s*5.744,2.466,-.016,.603,4.999,.222,0xd5af79)
          B(s*1.377,1.561,.037,.444,3.186,.213,wood,5)
          B(s*1.161,1.54,.101,.061,3.111,.119,gilt,1)
          fluted(s*1.919,.085,.469,4.759)
          for(let j=0;j<3;j++)B(s*1.368,.94+j*.639,.167,.282,.462,.038,gilt,1)
       }
    })
 }
 function fountain(){
    G(-22.856,high,0,Q,()=>{
       B(0,3.003,-.224,11.937,6.59,.289,rust)
       B(0,5.276,-.044,11.904,1.911,.225,ochre)
       B(0,4.472,.022,11.871,.139,.328,light)
       panel(0,5.167,.086,2.949,1.114,art.spandrel)
       panel(0,2.184,-.033,2.574,3.546,art.mural)
       arch(0,3.149,.33,1.318,1.448,1.175,.232,ivory,0,16)
       for(let j=0;j<14;j++){
          const a=j*PI/14,b=(j+1)*PI/14
          F([0,3.149,.017],[1.299*cos(a),3.149+1.164*sin(a),.017],
             [1.299*cos(b),3.149+1.164*sin(b),.017],null,artRed,5)
       }
       for(let i=1;i<=5;i++){
          const r=i*.244
          arch(0,3.137,.05,r,r+.014,r*.883,.022,gilt,1,12)
          for(let s of S)R(s*i*.224,3.115,.092,s*i*.118,4.009,.094,.014,gilt,1,5)
       }
       // A shallow stone basin with a carved lip and a smaller tazza.
       const p=(a,r,y)=>[r*cos(a),y,.056+r*sin(a)]
       const tiers=[[.884,.014],[.973,.107],[.856,.147],[.702,.364],[.699,.667],[.794,.747],
          [1.038,.819],[1.053,.923],[.921,.963],[.844,.892]]
       for(let j=0;j<26;j++){
          const a=j*PI/26,b=(j+1)*PI/26
          for(let i=0;i<tiers.length-1;i++){
             const l=tiers[i],u=tiers[i+1]
             F(p(a,...l),p(b,...l),p(b,...u),p(a,...u),i===5?0xe6c987:marble,i===5?1:3)
          }
          F([0,.9,.059],p(a,.876,.9),p(b,.876,.9),null,0x5e937e,8)
          if(j%2===1)R(...p(a,.73,.311),...p(a,.749,.705),.039,ivory,3,6,.022)
       }
       lathe(0,.898,.352,[[.162,.01],[.192,.081],[.071,.301],[.241,.354],[.371,.479],[.378,.562],[.277,.564]],ivory,3,12)
       for(let j=-2;j<=2;j++){
          const x=j*.109
          R(x,1.441,.612,x,1.277,.702,.011,0xe6e6cb,9,5,.007)
          R(x,1.278,.701,x,.9,.779,.007,0xdaf4e7,9,5,.013)
       }
       for(let s of S){
          const x=2.836*s
          portal(x,.192,1.116,2.919,4.39,.179,true)
          fluted(s*1.521,.092,.319,4.207)
          fluted(s*4.232,.082,.448,4.232)
          panel(s*5.197,2.232,.051,1.21,2.523,art.lifts)
          border(s*5.198,2.173,.117,1.367,2.771)
          panel(x,5.212,.142,2.089,.857,art.spandrel)
          lathe(x,.017,1.214,[[.295,0],[.294,.17],[.119,.258],[.073,1.212],[.173,1.387],[.106,1.617]],bronze,1,9)
          for(let j=0;j<6;j++){
             const a=j*PI/3,X=x+.27*sin(a),Z=1.214+.27*cos(a)
             R(x,1.272,1.214,X,1.604,Z,.024,gilt,1,6)
             R(X,1.585,Z,X,1.651,Z,.064,gilt,1,6,.11)
             R(X,1.657,Z,X,1.901,Z,.075,0xffdeab,2,7,.049)
          }
          sphere(x,1.939,1.214,.117,.138,.117,light,2)
       }
    })
 }
 const artRed=0x8b432b
 k.phases(entry,fountain)
}
function build(k,room,art){
   const H=room(3)
   ground(k,H,art)
   arcade(k,H,art)
   ends(k,H,art)
}
window.PlazaTerrace={step,block,ambient,build}
})()

