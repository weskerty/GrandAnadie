// Dinkins Municipal Building · Chambers Street and Centre Street.
// Historical sources and site fit in research/municipalVaults.md.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,hypot,atan2,sqrt,ceil,floor,round,PI:pi}=Math
const both=[-1,1],tau=pi*2,H=pi*.5
// Upper landing and stair fingers sit about the City's BMT easement.
// Site Z follows the arcade. Stair-local +X runs south, +Z points west.
const x0=-14.5644,z0=46.4561
const north=32.51,south=59.1,west=-26.942,east=-.46
const floorY=.052,rise=.168,N=22,lower=floorY-rise*N
const width=7.746,run=7.481,bridge=1.365,tread=(run-bridge)/N
const rail=[2.986,5.359]
const side=width+3.286
const cols=[-26.194,x0-8.142,x0,x0+8.148,-.996]
const rows=[33.212,z0-8.321,z0+8.327,58.427]
const spring=4.973
const southColumns=[-25.783,-17.683,-9.689,-1.538]
const westColumns=[33.462,41.64,50.021,58.203]
function viewPortal(f,x,z,yaw,a,single=false){
   const {B,P,G,R,lathe,tag,arc,arch,net,hoop,orb,strip,light,pillar,sash,stage,m,hi,mid}=f
   G(x,0,z,yaw,()=>{
      const w=a.at(-1)-a[0]+2.297,midpoint=(a.at(-1)+a[0])*.5
      const h=5.354
      B(midpoint,12.999,-.384,w,9.211,1.169,m.ashlar)
      B(midpoint,16.307,.056,w+.339,.477,1.337,m.trim)
      B(midpoint,17.439,.144,w+.173,1.986,1.448,m.wall)
      for(let j=0;j<a.length;j++){
         const u=a[j]
         B(u,4.277,-.373,2.591,8.675,1.241,m.ashlar)
         B(u,.518,-.118,2.798,1.044,1.497,m.granite)
         B(u,1.089,-.143,2.684,.167,1.556,m.trim)
         B(u,h-.111,-.282,2.853,.249,1.765,m.trim)
         if(mid)B(u,h+.078,-.261,2.919,.135,1.865,m.cap)
      }
      if(mid){
         B(midpoint,8.782,.084,w+.116,.269,.668,m.trim)
         B(midpoint,8.576,.097,w+.039,.169,.801,m.cap)
         B(midpoint,12.291,.148,w,.279,.418,m.limestone)
         B(midpoint,16.641,.108,w+.413,.218,1.616,m.cap)
         B(midpoint,18.362,.223,w+.253,.298,1.723,m.trim)
      }
      for(let j=0;j<a.length;j++)stage(function civicColumn(){
         if(single&&j===0)return
         if(yaw===-H&&j===a.length-1)return
         pillar(a[j],.346,16.156,.882,true)
         if(mid)window.MunicipalVaults.shield(f,a[j],17.393,.827,.813)
      })
      for(let j=0;j<a.length-1;j++)stage(function vaultedOpening(){
         const u=(a[j]+a[j+1])*.5,r=(a[j+1]-a[j]-2.563)*.5
         const height=min(2.721,r)
         const top=8.478,n=hi?20:mid?12:8
         for(let a of [-.994,.255])arch(u,h,a,r,height,top,m.ashlar,n)
         net(n,1,(v,t)=>[u+r*cos(pi*v),h+height*sin(pi*v),.255-1.249*t,v*pi*r,t*1.249],m.tile)
         arc(u,h,.296,r+.087,height+.087,.184,.218,m.trim,n)
         if(!mid)return
         arc(u,h,.333,r+.238,height+.231,.129,.259,m.limestone,n)
         f.key(u,h+height+.083,.408,.473,.443)
         if(hi)for(let s of both){
            const v=u+r*.754*s
            R(v,7.815,.238,v,7.815,.337,.317,m.trim,20)
            hoop(v,7.815,.341,.307,m.limestone)
            for(let n=0;n<7;n++){
               const a=n*tau/7
               orb(v+.183*sin(a),7.819+.183*cos(a),.364,.056,.093,.037,m.cap,-a,true)
            }
         }
         for(let y of [10.481,14.337]){
            sash(u,y,.231,r*1.407,2.71,true)
            for(let s of both)B(u+(r*.771)*s,y,.312,.151,3.141,.32,m.trim)
         }
         if(hi){
            const w=2.142
            B(u,17.408,.884,w,.924,.123,m.shade)
            strip(u,17.409,.963,w,.903,.091,.188,m.trim)
            for(let j=-2;j<=2;j++)for(let k of both)orb(u+j*.362,17.409+k*.207,.958,.135,.147,.092,m.cap,0,true)
         }
      })
   })
}
function arcadeEnvelope(f){
   const {B,P,G,R,tag,key,arc,shield,fan,strip,light,sash,site,m,stage,hi,mid}=f
   const size=width*2
   function patch(x,z,X,Z,c){
      B((x+X)*.5,floorY-.186,(z+Z)*.5,X-x,.372,Z-z,c)
   }
   patch(west,north,east,z0-width,m.paver)
   patch(west,z0+width,east,south,m.paver)
   patch(west,z0-width,x0-run,z0+width,m.granite)
   patch(x0+run,z0-width,east,z0+width,m.granite)
   if(!mid)patch(x0-run,z0-width,x0+run,z0+width,m.dark)
   B(-13.861,12.871,45.791,26.384,9.662,26.308,m.trim)
   B(-8.647,8.837,33.022,16.633,17.703,1.124,m.ashlar)
   B(-.979,8.771,45.862,1.155,17.694,26.711,m.ashlar)
   G(-1.546,0,z0,-H,()=>{
      B(0,1.112,.027,24.506,2.237,.231,m.granite)
      B(0,2.256,.036,24.411,.077,.258,m.base)
      B(0,4.891,.083,24.524,.277,.456,m.trim)
      if(!mid)return
      const h=3.068,r=1.141
      P(0,1.589,.158,2*r,3.092,site.m.glass)
      fan(0,h,.158,r,r,site.m.glass)
      strip(0,1.586,.241,2.189,3.171,.151,.168,m.brass)
      arc(0,h,.233,r,r,.127,.189,m.brass,17)
      B(0,2.492,.222,2.146,.151,.215,m.copper)
      B(0,1.353,.269,.154,2.537,.167,m.brass)
      for(let s of both){
         B(s*.23,1.304,.395,.056,.693,.058,m.gold)
         if(hi)light(2.17*s,3.841,.107,.713)
         for(let j=0;j<3;j++){
            const u=s*(4.45+j*2.449)
            f.grate(u,1.842,.229,.941,1.694)
         }
      }
   })
   stage(function southPortal(){viewPortal(f,0,south,0,southColumns)})
   stage(function westPortal(){viewPortal(f,west,0,-H,westColumns)})
   stage(function northPortal(){viewPortal(f,0,north,pi,[17.733,25.782],true)})
}
function support(f,x,z){
   const {B,G,tag,contact,light,m,hi,mid}=f
   G(x,0,z,0,()=>{
      B(0,1.206,0,1.092,2.421,1.072,m.granite)
      B(0,3.562,0,1.044,2.361,1.021,m.wall)
      B(0,.182,0,1.147,.367,1.154,m.dark)
      B(0,4.739,0,1.195,.163,1.201,m.trim)
      B(0,4.889,0,1.306,.146,1.312,m.limestone)
      B(0,4.993,0,1.443,.102,1.411,m.shade)
      if(!hi)return
      for(let i=0;i<4;i++)G(0,0,0,H*i,()=>{
         B(0,2.366,.529,1.083,.055,.061,m.base)
         B(0,4.623,.527,1.153,.068,.092,m.limestone)
         B(0,4.941,.623,1.398,.045,.127,m.base)
      })
      if(abs(x-x0)>1||abs(z-z0)>1)contact(0,.063,0,2.968,2.914)
   })
}
// Four curved triangles share each groin and exactly meet their
// neighbours. Each tile strip uses its own unrolled seam coordinates.
function oyster(f,i,j){
   const {net,B,G,R,orb,hoop,m,hi,mid,eco}=f
   const x=(cols[i]+cols[i+1])*.5,z=(rows[j]+rows[j+1])*.5
   const a=(cols[i+1]-cols[i])*.5,b=(rows[j+1]-rows[j])*.5
   const y=1.941,crown=.713,h=spring+y+crown
   const n=hi?(eco?10:14):mid?8:4,l=hi?(eco?6:9):mid?5:2
   const curve=t=>sqrt(max(0,1-t*t))
   for(let k=0;k<4;k++){
      const w=k%2?b:a,d=k%2?a:b,angle=k*H
      G(x,0,z,angle,()=>{
         net(n,l,(u,v)=>{
            const t=sin(.5*pi*v),q=(2*u-1)*t
            const U=w*q+(Math.asin(q)-q)*min(w,y)
            const V=d*t+(Math.asin(t)-t)*min(d,crown)
            return [q*w,spring+y*curve(q)+crown*curve(t),d*t,U,V]
         },m.tile)
         if((k===0&&j===2)||(k===1&&i===3)||(k===2&&j===0)||(k===3&&i===0)){
            net(n,1,(u,v)=>{
               const q=u*2-1,h=spring+y*curve(q)
               return [w*q,h+v*(8.159-h),d,w*q,v*(8.159-h)]
            },m.tile)
         }
         if(hi){
            net(1,l,(u,v)=>{
               const t=sin(.5*pi*v),e=.039*u
               return [(w-e)*t,spring-.028+(y+crown)*curve(t),(d-.039+e)*t,t*d*1.174,u*.053]
            },m.shade)
         }
      })
   }
   if(!mid)return
   R(x,h+.059,z,x,h-.081,z,.146,m.iron,10)
   R(x,h-.073,z,x,h-.197,z,.047,m.brass,6)
   orb(x,h-.256,z,.127,.148,.127,m.lamp,0,!hi)
   if(hi){
      R(x,h-.147,z,x,h-.168,z,.087,m.copper,8)
      G(x,h-.083,z,0,()=>hoop(0,0,0,.112,m.brass,.112,true))
   }
}
function stairFinger(f,s){
   const {B,G,R,net,line,tag,m,hi,mid,stage}=f
   for(let n=0;n<N;n++){
      const y=floorY-(n+1)*rise
      const z=run-(n+.5)*tread
      const last=n===N-1
      B(0,y-.096,s*z,width*2,.192,tread,last?m.dark:m.granite)
      if(!hi)continue
      const front=z-.5*tread
      B(0,y-.088,(front-.004)*s,width*2-.003,.172,.015,n===N-2?m.yellow:m.dark)
      B(0,y+.002,(front+.032)*s,width*2-.006,.009,.067,last?m.yellow:m.stainless)
      if(n===0||n===N-2)B(0,y+.004,(front+.117)*s,width*2-.021,.011,.079,m.yellow)
      if(n===0||n===4||n===14)for(let a of both)B(4.217*a,y+.005,(front+.046)*s,.546,.017,.086,m.yellow)
   }
   B(0,floorY-.079,s*run,width*2,rise,.023,m.granite)
   B(0,floorY+.004,s*(run+.091),2*width,.008,.189,m.yellow)
   for(let i of both){
      const x=(width+.103)*i
      B(x,-1.655,(run+bridge)*.5*s,.221,3.403,run-bridge+.014,m.white)
      R(x-.25*i,lower+.939,s*bridge,x-.25*i,1.014,s*run,.037,m.stainless,8)
      if(hi){
         for(let j=0;j<=5;j++){
            const z=bridge+(run-bridge)*j/5,y=lower+.873+rise*N*j/5
            R(x-.127*i,y,z*s,x-.258*i,y,z*s,.018,m.stainless,6)
            R(x-.258*i,y,z*s,x-.258*i,y+.081,z*s,.018,m.stainless,6)
         }
      }
   }
   if(!mid)return
   for(let x of [0,...rail.map(p=>-p),...rail])stage(function stairRail(){
      const r=hi?.033:.048,n=hi?8:5
      function stick(y,a,Y,b,w=r){R(x,y,a*s,x,Y,b*s,w,m.stainless,n)}
      const d=run-bridge-.078
      const end=run+.129,foot=bridge+.207,reach=.447
      stick(lower+.967,foot,1.024,end)
      stick(1.024,end,1.024,end+reach)
      stick(1.024,end+reach,.438,end+reach)
      stick(.438,end+reach,.438,end)
      stick(.438,end,lower+.425,foot)
      for(let i=0;i<4;i++){
         const t=i/3,z=foot+t*d,h=lower+rise*t*N
         stick(h-.191,z,h+.955,z,.037)
      }
      if(hi){
         stick(lower+.967,foot,lower+.967,foot-.394)
         stick(lower+.967,foot-.394,lower+.424,foot-.394)
         stick(lower+.424,foot-.394,lower+.424,foot)
         stick(.69,end,lower+.643,foot,.021)
         stick(.69,end,.69,end+reach,.021)
      }
   })
}
function guard(f,x,z,yaw,w,sign=false){
   const {B,G,R,tag,strip,line,hoop,orb,m,stage,mid,hi}=f
   G(x,0,z,yaw,()=>{
      B(0,.174,0,w,.274,.182,m.iron)
      B(0,1.339,0,w,.081,.121,m.iron)
      B(0,1.277,0,w,.054,.174,m.copper)
      B(0,.811,0,w,.037,.061,m.iron)
      const count=sign?4:2,n=hi?7:4
      for(let i=0;i<=count;i++){
         const u=(i/count-.5)*w
         B(u,.831,0,.106,1.571,.123,m.iron)
         B(u,1.557,0,.144,.158,.16,m.copper)
         B(u,.252,0,.142,.397,.19,m.iron)
         if(hi)orb(u,1.656,0,.057,.072,.063,m.copper,0,true)
      }
      if(sign){
         for(let s of both){
            const u=w*.251*s
            const W=w*.216
            B(u,1.614,0,W*2,.557,.119,m.iron)
            strip(u,1.614,.054,W*2,.559,.031,.067,m.brass)
            tag('sub',u,1.628,.067,W*2,.524,0,0,m.lit)
         }
         B(0,.971,.096,2.783,.654,.088,m.black)
         tag('station',0,.974,.144,2.749,.623,0,0,m.lit)
         for(let i of both)B(1.397*i,.982,.104,.029,.689,.048,m.stainless)
      }
      if(!mid)return
      for(let i=0;i<count;i++)stage(function crossPattern(){
         for(let j=0;j<n;j++){
            const d=w/(count*n),u=d*(i*n+j)-w*.5
            B(u,.796,.012,.031,.966,.037,m.iron)
            for(let k=0;k<(hi?2:1);k++){
               const base=.339+(hi?k*.466:0),height=hi?.487:.93
               line(u,base,u+d,base+height,.007,.024,m.iron,.019)
               line(u,base+height,u+d,base,-.006,.024,m.iron,.021)
               if(hi)orb(u,base,.039,.031,.033,.026,m.brass,0,true)
            }
         }
      })
   })
}
function landingBridge(f){
   const {B,G,R,orb,tag,strip,light,hoop,lathe,m,stage,hi,mid}=f
   B(0,-.119,0,2*width,.341,2*bridge,m.granite)
   if(!mid)return
   R(0,lower,0,0,-.143,0,.581,m.white,24)
   R(0,lower,0,0,lower+.137,0,.623,m.iron,24)
   R(0,-.476,0,0,-.209,0,.614,m.stainless,24)
   for(let s of both){
      B(0,-.221,bridge*s,2*width+.091,.539,.193,m.iron)
      B(0,-.458,(bridge-.003)*s,2*width+.116,.109,.293,m.black)
      tag('lower',0,-.243,(bridge+.109)*s,3.001,.396,s>0?0:pi,0,m.lit)
      for(let j of both){
         const u=4.01*j
         B(u,-.321,1.089*s,5.411,.064,.143,m.stainless)
         B(u,-.368,1.089*s,5.36,.041,.063,m.lamp)
         B(u,-.308,.293*s,5.754,.122,.069,m.iron)
      }
   }
   for(let s of both){
      stage(function entranceSign(){guard(f,0,bridge*s,s>0?0:pi,width*2,true)})
      stage(function landingGuard(){guard(f,width*s,0,s*H,bridge*2)})
      for(let a of both)stage(function lateralGuard(){
         guard(f,width*s,a*(bridge+run)*.5,s*H,run-bridge)
      })
   }
}
function ticketEnd(f,s){
   const {B,G,P,R,orb,tag,strip,light,hoop,lathe,m,site,hi,mid}=f
   const d=side-width+.208
   G((side+.114)*s,lower,0,-s*H,()=>{
      B(0,1.699,-.094,5.841,3.431,.201,m.white)
      B(0,3.151,d*.5,5.727,.569,d+.193,m.granite)
      B(0,.121,.067,5.911,.248,.239,m.iron)
      B(0,2.538,.029,5.953,.371,.115,m.dark)
      B(0,2.638,.103,5.912,.034,.084,m.brass)
      for(let j of both){
         B(2.824*j,1.633,d*.5,.18,3.264,d+.193,m.white)
         B(2.783*j,.137,d*.5,.187,.268,d+.099,m.black)
         B(2.77*j,2.632,d*.5,.167,.129,d+.142,m.copper)
         B(2.749*j,2.516,d*.5,.159,.066,d+.111,m.brass)
         B(2.047*j,1.558,d-.167,1.442,3.133,.172,m.white)
         if(hi){
            tag('tile',2.671*j,1.881,1.709,1.154,.785,-H*j)
            strip(1.812*j,1.462,.164,.533,1.237,.038,.095,m.stainless)
            tag('tile',1.812*j,1.468,.191,.548,.984)
         }
      }
      B(0,2.729,1.517,3.61,.092,.181,m.stainless)
      B(0,2.686,1.526,3.467,.058,.123,m.lamp)
      B(0,2.389,2.271,3.141,.404,.149,m.black)
      tag('upper',0,2.391,2.354,3.068,.371,0,0,m.lit)
      tag('lower',0,2.391,2.189,3.079,.371,pi,0,m.lit)
      for(let i of both)B(1.391*i,2.738,2.284,.027,.467,.029,m.iron)
      if(!hi)return
      if(s<0){
         B(0,1.109,.274,2.358,2.211,.486,m.iron)
         B(0,1.087,.362,2.129,2.171,.364,m.brass)
         B(0,1.498,.496,1.931,.923,.171,m.dark)
         P(0,1.497,.589,1.834,.799,site.m.glass)
         B(0,1.041,.522,2.391,.061,.617,m.stainless)
         strip(0,1.496,.619,1.878,.838,.049,.133,m.iron)
         for(let i=-3;i<=3;i++)B(i*.231,1.502,.701,.013,.764,.021,m.stainless)
         B(0,2.119,.413,2.328,.416,.369,m.black)
         tag('fare',0,2.106,.616,1.841,.401,0,0,m.lit)
         B(0,1.05,.827,.444,.101,.17,m.brass)
      }else{
         for(let a of both){
            const u=.616*a
            B(u,1.02,.336,1.157,2.044,.613,m.iron)
            B(u,1.079,.622,1.073,1.859,.099,m.stainless)
            B(u,1.298,.666,.789,.781,.119,m.black)
            B(u,1.306,.723,.534,.351,.071,m.copper)
            B(u,1.212,.757,.396,.079,.021,m.white)
            B(u,.708,.631,.846,.131,.161,m.black)
            tag('fare',u,1.848,.687,.871,.248,0,0,m.lit)
            for(let i=0;i<3;i++)B(u+.321,1.399-.124*i,.73,.039,.043,.035,m.yellow)
         }
      }
   })
}
function undercroft(f){
   const {B,G,R,P,tag,m,stage,hi,mid}=f
   B(0,lower-.168,0,2*side,.336,2*bridge+.098,m.paver)
   for(let a of both){
      B(0,lower-.086,a*(bridge+.171),2*width,.153,.441,m.granite)
      for(let s of both){
         B((side+width+.023)*.5*s,lower-.126,a*(bridge+.686),side-width+.061,.252,1.376,m.paver)
         B((width+.013)*s,lower+1.619,a*(bridge+.738),.218,3.221,1.531,m.white)
      }
   }
   for(let s of both)stage(function fareVestibule(){ticketEnd(f,s)})
}
function region(x,z){
   return z>=32.038&&z<=60.987&&x>=-29.239&&x<=.144
}
function landing(u,v,y){
   return y<-.672&&v<=2.817&&u<=side+.309&&(u>=width-.081||v<=bridge)
}
function step(v){
   const depth=min(N,max(0,ceil((run-v)/tread-1e-6)))
   return floorY-depth*rise
}
function walk(x,z,y){
   const u=abs(z-z0),v=abs(x-x0)
   if(landing(u,v,y))return lower
   if(u<width&&v<run)return step(v)
   if(x<=west||x<=east&&z<=south)return floorY
   return null
}
function block(x,z,y){
   const u=abs(z-z0),v=abs(x-x0)
   if(landing(u,v,y)){
      if(u>side-.913||v>2.427||hypot(u,v)<.811)return true
      if(abs(u-width)<.269&&v>bridge-.213)return true
      if(v>bridge-.337){
         if(u<.253)return true
         for(const x of rail)if(abs(u-x)<.251)return true
      }
      return false
   }
   if(u<width+.242&&v<run+.804){
      if(u>width-.276&&v<=run+.263)return true
      if(v<bridge-.28)return hypot(u,v)<.811
      if(v<run+.804){
         if(u<.253)return true
         for(const x of rail)if(abs(u-x)<.251)return true
      }
   }
   if(z>57.262&&abs(x-west+.346)<1.695)return true
   if(abs(z-south+.262)<1.973){
      for(const a of southColumns)if(abs(x-a)<1.589)return true
      if(abs(x+.865)<.924&&z<south+.253)return true
   }
   if(z>south+.205)return false
   if(abs(x-west+.346)<1.816){
      for(const a of westColumns)if(abs(z-a)<1.582)return true
   }
   if(x<west-.274)return false
   if(x> -1.949)return true
   if(z<33.921){
      if(x> -19.474||x< -24.162)return true
   }
   if(z<33.431&&x< -23.934)return true
   if(x> -25.672&&x< -1.655){
      for(let i=1;i<4;i++)if(abs(x-cols[i])<.802&&
         (abs(z-rows[1])<.813||abs(z-rows[2])<.813))return true
   }
   return false
}
function build(f,stage){
   stage(function arcadeEntrances(){arcadeEnvelope(f)})
   for(let i=1;i<4;i++)for(let j=1;j<3;j++)stage(function graniteBase(){support(f,cols[i],rows[j])})
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)stage(function timbrel(){oyster(f,i,j)})
   if(!f.mid)return
   f.G(x0,0,z0,-H,()=>{
      stage(function crosswalk(){landingBridge(f)})
      for(let s of both)stage(function broadStair(){stairFinger(f,s)})
      stage(function stationLanding(){undercroft(f)})
   })
}
// This projection is the inverse of o.toWorld about the recorded easement.
// Both terrain and pavement layers compose the same cut, with 8 mm of bleed.
window.MunicipalOpening=world=>window.MunicipalVaults?.build?`{
   vec2 stationBMT=mat2(.9987848254,-.0492835924,.0492835924,.9987848254)*
       ((${world})-vec2(399.177999,1055.475412));
   if(abs(stationBMT.x)<7.489&&abs(stationBMT.y)<7.754)discard;
}`:''
window.MunicipalArcade={build,region,walk,block,plan:{x0,z0,north,south,west,east,width,run,bridge,rise,rail,tread,step,lower,side,cols,rows}}
})()
