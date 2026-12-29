// Woolworth Building. Measured first-floor and gallery proportions from
// the LPC plates. The main axis points along +X to 233 Broadway.
// See research/woolworth.md for references, adjustments and tests.
;(()=>{
'use strict'
const {abs,min,max,cos,sin,PI:pi,hypot,floor,ceil,atan2,sqrt,round}=Math
const H=pi/2,tau=pi*2,both=[-1,1]
const floorY=.926,upper=4.572,cross=9.914,sideX=19.571
const mainRun=9.673,mainX=-2.127,sideRun=8.032,sideZ=2.317
const flights={grand:[mainRun,1.147,26],side:[sideRun,.602,26]}
const exitSteps=[[1,-.241,7],[-1,.427,3]]
const west=mainX-mainRun,south=sideZ+sideRun
const rise=(n,t,d)=>max(0,min(1,ceil(t*n/d-.000001)/n))
function tread(t,[distance,middle,count]){
   const u=(distance-middle)*.5
   return upper*.5*(rise(count*.5,t,u)+rise(count*.5,t-u-middle,u))
}
function walk(x,z,y){
   const v=abs(z),d=abs(x-cross)
   if(x< -29.37||x>34.21||v>24.131)return
   if(x>29.222){
      if(v>5.36||x>33.863)return
      return floorY
   }
   if(v>21.81){
      if(d>3.141||v>23.984)return
      return z>0?-.241:.427
   }
   if(d<3.084&&v>18.173){
      const [,h,n]=exitSteps[z>0?0:1]
      const factor=rise(n,21.81-v,3.637)
      return h+(floorY-h)*factor
   }
   const high=y-floorY-1.655>2.518
   if(abs(x-sideX)<1.08&&v>=sideZ&&v<south)return floorY+tread(v-sideZ,flights.side)
   if(x<=mainX&&x>west&&v<1.875)return floorY+tread(mainX-x,flights.grand)
   if(high&&(x<=west&&x> -14.921&&v<3.818||x>6.647&&x<21.143&&v>=3.54))return floorY+upper
   if(x>=-28.961&&x<29.379)return floorY
}
function block(x,z,y){
   const v=abs(z),d=abs(x-cross)
   if(x< -29.384||x>30.368||v>23.276)return false
   const high=y-floorY-1.655>2.518
   if(x>=29.179){
      if(x<29.647&&v>1.557&&v<21.979)return true
      return false
   }
   if(v>21.728){
      if(v<22.394&&d>1.366)return true
      return false
   }
   if(x< -27.118)return true
   if(x< -.317){
      if(v>3.371)return true
      if(x<west&&high)return x< -14.178||v>1.077
      if(x<west)return x>west-1.461&&v<1.848
      if(x<mainX+.172&&v<1.939){
         if(v>1.269||v<.163)return true
      }
      return false
   }
   if(x<.029&&v>2.152)return true
   if(x>=21.08)return v>(x>26.826?1.311:1.923)
   if(x>17.981&&v>2.077&&v<south){
      return abs(x-sideX)>.734
   }
   if(high&&v>3.51){
      if(v>=south-.023&&v<12.414&&x>8.017&&x<20.843)return false
      return v<4.058||v>14.48||d>2.012
   }
   if(v>15.087)return d>(v>20.513?1.109:1.355)
   if(v>2.489&&d>2.038)return true
   if(v>2.137&&d>2.077)return true
   if(v>1.771&&d>2.021&&d<2.764)return true
   if(v>1.862&&x<2.123)return true
   if(x>=20.627&&v>2.01)return true
   return false
}
function prepareView(group,eye,site){
   const m=group.userData
   if(m.woolStart==null)return
   m.woolEnd??=group.children.length
   const [x,z]=site.toLocal(eye.x,eye.z),v=abs(z),y=eye.y-site.Y-floorY
   const visible=(x>=-29.56&&x<30.391&&v<22.663&&y<14.911)||
      y<8.31&&(x>28.42&&x<74&&v<3.919+(x-28.42)*.836||
      v>19.73&&v<64&&abs(x-cross)<3.124+(v-19.73)*.865)
   if(m.woolVisible===visible)return
   m.woolVisible=visible
   for(let j=m.woolStart;j<m.woolEnd;j++)group.children[j].visible=visible
}
const R=2.483,spring=8.592,peak=spring+R,bankWall=3.794
function chisels(k,m){
   const {T,box:B,plane:P,group:G,rod:rod,sphere:sphere}=k
   const M=new T.Matrix4(),U=new T.Vector3(),V=new T.Vector3()
   const plane=new T.PlaneGeometry(1,1),uv=plane.attributes.uv
   const ball=new T.SphereGeometry(1,k.eco?6:8,k.eco?4:5),shape=new T.IcosahedronGeometry(1,0)
   const C=k.eco
   const face=(name,x,y,z,w,h,rx=0,ry=0,rz=0)=>{
      const [a,b,c,d]=m.chart[name],n=m.size
      const height=m.height||n
      const u=(a+2)/n,v=1-(b+d-2)/height,right=(a+c-2)/n,top=1-(b+2)/height
      uv.setXY(0,u,top);uv.setXY(1,right,top);uv.setXY(2,u,v);uv.setXY(3,right,v)
      const mx=M.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      k.add(plane,m.sheet,mx.scale(U.set(w,h,1)).setPosition(x,y,z))
   }
   const orb=(x,y,z,w,h,d,col,tilt=0,rough=false)=>k.add(rough?shape:ball,col,M.makeRotationZ(tilt).scale(U.set(w,h,d)).setPosition(x,y,z))
   function wire(x,y,X,Y,z,r,col,d=r){
      B((X+x)*.5,(Y+y)*.5,z,hypot(X-x,Y-y),r,d,col,0,0,atan2(Y-y,X-x))
   }
   function net(X,Y,fn,col){
      const pos=[],uv=[],index=[]
      let n=0
      for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++,n++){
         const u=i/X,v=j/Y,[x,y,z,p=u,q=v]=fn(u,v,i,j)
         pos.push(x,y,z);uv.push(p,q)
         if(i&&j)index.push(n-X-2,n-X-1,n,n-X-2,n,n-1)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(index);k.add(g,col)
   }
   // The same analytic profile trims both the daylight and archivolts,
   // so recessed reveals survive an oblique camera and the mezzanine.
   function arc(x,y,z,r,h,t,d,col,n=18,point=0){
      const profile=(i,q)=>{
         const a=i*pi
         return [x+r*cos(a)*(1+q/r),y+sin(a)*(h+q)*(1-point*abs(cos(a)))]
      }
      net(n,1,(u,v)=>[...profile(u,t*(.5-v)),z+.5*d],col)
      if(d>0){
         net(n,1,(u,v)=>[...profile(u,t*(v-.5)),z-.5*d],col)
         for(let a of both)net(n,1,(u,v)=>[...profile(u,a*t*.5),z+a*(v-.5)*d],col)
      }
   }
   function tymp(x,y,z,r,h,col,point=0,n=20){
      net(n,1,(u,v)=>{
         const a=u*pi
         return [x+r*cos(a),y+.012*(1-v)+v*h*sin(a)*(1-point*abs(cos(a))),z,cos(a)*.5+.5,v*sin(a)]
      },col)
   }
   function archGap(x,y,z,r,h,top,col,point=0,n=20){
      net(n,1,(u,v)=>{
         const a=(1-u)*pi
         const s=y+h*sin(a)*(1-point*abs(cos(a)))
         return [x+r*cos(a),s*(1-v)+v*top,z,x+r*cos(a),s*(1-v)+v*top]
      },col)
   }
   function disk(x,y,z,r,t,col,n=12){
      const g=new T.CylinderGeometry(r,r,t,n).rotateX(H)
      k.add(g,col,M.makeTranslation(x,y,z))
   }
   function trim(x,y,z,w,h,d,col,r=w*.04){
      for(let s of both){
         B(x+s*w*.5,y,z,r,h+r,d,col)
         B(x,y+s*h*.5,z,w-r,r,d,col)
      }
   }
   function king(x,y,z,w,d,col){
      B(x,y,z,w*.862,w*.862,d,col,0,0,pi/4)
      B(x,y,z+d*.45,w*.706,w*.706,d*.39,m.bright,0,0,pi/4)
      disk(x,y,z+d*.87,w*.277,d*.53,m.dark,8)
   }
   function hollow(x,y,z,w,h,post,col){
      B(x,y+h*.48,z,post,h*.96,post,col)
      for(let [v,s,a,r] of [[.14,1.17,.048,col],[.931,1.44,.08,col],[.808,1.09,.043,m.gold]]){
         B(x,y+h*v,z,post*s,a*h,post*s,r)
      }
      orb(x,y+h,z,post*.795,post*1.18,post*.795,m.gold,0,true)
   }
   return {k,T,B,G,P,rod,orb,disk,arc,archGap,hollow,trim,tymp,face,wire,net,king,m,C}
}
// Corbel masks. The allegorical tools are deliberately small and kept
// close to the capitals. They use a head, tilted shoulders, brow, hands,
// distinct hair and either coins, plans, a steel beam or a tiny tower.
function corbel(f,x,y,z,g,index,outside=false){
   const {B,G,orb,rod,disk,C,m}=f
   const white=outside?0xe0d9c8:m.stone,shadow=outside?0xac9b80:m.shade,high=outside?0xe7e2d4:m.edge
   const a=index%4
   G(x,y,z,0,()=>{
      B(0,-.023*g,.032*g,.379*g,.721*g,.324*g,shadow)
      B(0,.301*g,.152*g,.441*g,.102*g,.511*g,white)
      B(0,.357*g,.159*g,.549*g,.052*g,.599*g,high)
      orb(0,-.127*g,.215*g,.189*g,.256*g,.173*g,white,.14*cos(index),C)
      orb(0,.124*g,.286*g,.121*g,.157*g,.125*g,high)
      orb(0,.212*g,.275*g,.136*g,.081*g,.141*g,white,.329*cos(index))
      B(.021*g*sin(index),.117*g,.411*g,.042*g,.076*g,.036*g,white,0,.162)
      for(let s of both){
         B(s*.049*g,.149*g,.396*g,.071*g,.023*g,.021*g,shadow,0,0,s*.163)
         orb(s*.18*g,-.08*g,.253*g,.059*g,.152*g,.061*g,white,s*.283,true)
         B(s*.178*g,-.191*g,.32*g,.083*g,.07*g,.224*g,shadow,0,-.226)
         orb(s*.142*g,-.159*g,.416*g,.061*g,.067*g,.055*g,high,0,true)
         if(!C&&!outside){
            orb(s*.093*g,.211*g,.354*g,.046*g,.073*g,.066*g,white)
            B(s*.074*g,.174*g,.389*g,.083*g,.025*g,.057*g,high,0,0,s*.232)
            orb(s*.055*g,-.018*g,.354*g,.059*g,.125*g,.057*g,white,s*.253,true)
         }
      }
      if(a===0){
         B(0,-.177*g,.396*g,.341*g,.065*g,.108*g,high)
         for(let j=0;j<4;j++)disk((j-1.5)*.074*g,-.119*g,.441*g,.033*g,.043*g,white,7)
      }else if(a===1){
         B(0,-.137*g,.404*g,.168*g,.254*g,.094*g,shadow)
         B(.03*g,.011*g,.418*g,.077*g,.201*g,.095*g,white)
         orb(.03*g,.128*g,.414*g,.047*g,.061*g,.045*g,high,0,true)
      }else if(a===2){
         B(0,-.124*g,.405*g,.451*g,.034*g,.077*g,white,0,0,.324)
         B(0,-.145*g,.411*g,.444*g,.054*g,.049*g,shadow,0,0,.324)
      }else{
         B(0,-.144*g,.419*g,.259*g,.214*g,.039*g,high,0,-.323,.071)
      }
      orb(0,-.385*g,.103*g,.088*g,.126*g,.111*g,white,0,true)
   })
}
// The municipal envelope extends to LOT lines, rather than to the
// inner face of each entrance. Set the large Tudor frame at the curb,
// the thinner window one reveal back and the revolving drum just inside.
function streetPortal(f,front){
   const {k,B,G,P,arc,tymp,archGap,wire,rod,net,face,orb,trim,disk,m,C}=f
   const w=front?10.326:7.742,r=w*.5,band=front?9.832:8.651,H=front?3.625:3.141
   const depth=front?1.249:.476
   const lintel=front?14.264:13.038
   const clay=m.terra,white=0xe6e1d7,rose=0xc4b5a2,shade=0x968775
   const mid=0xbeb39f,cold=0x8b8581,slate=0x62574e
   const shine=m.shine,filigree=0x49351f
   const opened=front?1.548:1.392
   const win=front?2.652:2.384
   const profile=.243,height=band+H,cap=17.243
   archGap(0,band,-.069,r,H,cap,clay,profile,32)
   B(0,(height+cap)*.5,-.294,w,cap-height,.348,white)
   const niche=(i,X,Y,z,turn)=>{
      G(X,Y,z,0,()=>{
         B(0,0,.167,.367,.553,.149,rose,0,0,turn)
         B(0,0,.241,.284,.441,.058,shade,0,0,turn)
         if(i===11){
            for(let s of both){
               B(s*.108,.031,.33,.178,.082,.143,white,0,0,.417*s)
               for(let j=0;j<4;j++)B(s*(.085+j*.037),.004-j*.012,.392,.05,.147,.081,clay,0,0,.22*s)
               orb(s*.038,.081,.421,.038,.038,.027,shade,0,true)
            }
            orb(0,-.015,.338,.076,.132,.113,white)
            B(0,.026,.471,.042,.067,.043,mid,0,0,.198)
         }else if(i===0||i===22){
            for(let j=-1;j<=1;j++)B(.05*j,0,.346,.047,.513,.072,white,0,0,j*.037)
         }else{
            orb(0,-.027,.341,.104,.143,.095,clay,.13*sin(i),true)
            orb(0,.122,.368,.064,.083,.068,white,0,true)
            for(let s of both)B(s*.078,-.053,.378,.049,.184,.079,white,0,0,s*.483)
         }
         B(0,-.238,.319,.303,.051,.197,white,0,0,turn)
      })
   }
   const turnR=r+.057
   for(const [inc,t,d,z,col] of [[.467,.581,.398,.129,white],[.133,.169,.428,.222,clay],[-.261,.271,.315,.164,rose],[-.092,.123,.612,.136,clay]]){
      arc(0,band,z,turnR+inc,H+inc,t,d,col,32,profile)
      for(let s of both)B((turnR+inc)*s,band*.5,z,t,band,d,col)
   }
   // Curved masonry soffit across the full depth and facing stone below it.
   net(32,1,(u,v)=>{
      const a=u*pi
      return [(r-.372)*cos(a),band+(H-.375)*sin(a)*(1-profile*abs(cos(a))),.014-v*(depth+.282)]
   },clay)
   for(let s of both){
      B(s*(r-.237),band*.5,-depth*.5,.29,band,depth+.108,white)
      B(s*(r-.826),band*.5,-depth-.172,1.266,band,.326,white)
      B(s*(r-.768),1.31,-depth-.006,1.083,2.652,.108,cold)
      for(let j=0;j<3;j++)B(s*(r-.274-j*.197),band*.5,-depth-.044,.094,band,.165,clay)
      for(let a of [2.65,2.738,3.062,5.793,8.38])B(s*(r-.994),a,-depth+.047,1.83,.095,.168,white)
      B(s*(r+.412),band*.56,.382,.475,band*1.149,.572,mid,pi/4)
      B(s*(r+.413),band*.57,.751,.091,band*1.169,.074,white)
      if(front)for(let j=0;j<10;j++){
         const y=3.247+j*.582
         niche(s<0?j:22-j,s*(r-.036),y,-.056,0)
      }
   }
   const qty=front?23:C?11:15
   for(let i=0;i<qty;i++){
      const a=pi*(i+.5)/qty
      niche(i+((23-qty)>>1),turnR*cos(a),band+H*sin(a)*(1-profile*abs(cos(a))),-.027,a-pi*.5)
   }
   const innerZ=-depth-.164
   for(let s of both){
      const width=r-.372-win
      // These narrow returns complete the reveal between the two
      // different radii. The corners remain closed from sidewalk obliques.
      B(s*(win+.5*(r-win)),(height+band)*.5,innerZ-.158,r-win+.012,H+.047,.273,clay)
      for(let t=0;t<3;t++)B(s*(win+.313+t*.228),band+.634,innerZ+.015,.096,1.372,.179,mid)
      B(s*(win+.5*width),band*.5,innerZ+.074,width,band,.217,white)
      B(s*(win+.5*width),1.078,innerZ+.198,width,2.17,.092,0x847e79)
      B(s*(win+.5*width),2.367,innerZ+.182,width,.127,.186,white)
      for(let j=0;j<4;j++){
         const x=s*(win+.241)
         B(x,3.043+1.681*j,innerZ+.219,.177,.177,.121,j%2?0xc79058:0x4d6477,0,0,pi*.25)
         if(front){
            const y=2.848+j*1.752
            B(s*(win+1.063),y+.193,innerZ+.314,.35,1.618,.114,rose)
            for(let i=0;i<2;i++)niche(i+j*2,s*(win+1.064),y+i*.636,innerZ+.192,0)
         }
      }
   }
   archGap(0,band,innerZ-.043,win,1.952,height+.332,clay,.171,24)
   P(0,(band+4.304)*.5,innerZ+.007,2*win,band-4.291,m.pale)
   tymp(0,band-.027,innerZ+.009,win,1.986,m.pale,.171,24)
   for(let [j,r,d,col] of [[0,.206,.301,filigree],[.164,.17,.184,mid],[.29,.103,.253,clay],[.453,.172,.196,rose]]){
      arc(0,band,innerZ+.152,win+j,1.952+j,r,d,col,24,.171)
      for(let s of both)B(s*(win+j),(band+4.302)*.5,innerZ+.17,r,band-4.302,d,col)
   }
   for(let j=-12;j<=12;j++){
      const x=win*j/12,y=band+1.934*sqrt(1-(j/12)**2)*(1-.171*abs(j/12))
      const col=j%4?0x9e8a66:filigree
      B(x,(4.588+y)*.5,innerZ+.058,j%4?.017:.092,y-4.588,j%4?.046:.169,col)
   }
   for(let j=0;j<=17;j++)B(0,4.627+j*(band-4.627)/17,innerZ+.049,2*win,j%5?.015:.069,.057,filigree)
   for(let [y,h,z,col] of [[3.977,.894,.19,0x372921],[4.486,.097,.259,filigree],[3.662,.081,.289,shine],[4.002,.063,.311,mid]]){
      B(0,y,innerZ+z,win*2+.083,h,.317,col)
   }
   for(let j=-2;j<=2;j++){
      face('rail',win*j*.399,4.247,innerZ+.389,win*.397,.388)
      face('trace',win*j*.399,3.856,innerZ+.37,win*.397,.256)
   }
   P(0,3.189,innerZ+.083,2*win,.963,m.black)
   face(front?'name':'seal',0,3.167,innerZ+.239,front?3.41:1.331,.726)
   for(let s of both){
      const x=s*(opened+win)*.5,width=win-opened
      B(x,1.39,innerZ+.063,width,2.78,.192,m.ext)
      trim(x,1.355,innerZ+.212,width-.122,2.651,.143,shine,.109)
      B(x,.165,innerZ+.268,width-.18,.295,.072,shine)
      B(x,1.319,innerZ+.283,width-.147,.084,.093,shine)
      B(x-s*width*.279,1.226,innerZ+.335,.042,.331,.065,shine)
      for(let j=0;j<3;j++)B(x+s*(.245+j*.146),3.18,innerZ+.139,.061,.835,.103,shine)
      B(s*opened,1.327,innerZ+.271,.129,2.859,.338,shine)
      B(s*opened,1.326,innerZ+.462,.052,2.68,.049,mid)
   }
   const drum=innerZ+.361
   for(let [h,r,t,col] of [[2.65,opened+.21,.156,m.dark],[2.732,opened+.271,.083,shine],[2.811,opened+.258,.034,mid],[2.852,opened+.213,.042,shine]]){
      const base=new k.T.CylinderGeometry(r,r,t,20)
      k.add(base,col,new k.T.Matrix4().makeScale(1,1,front?.69:.429).setPosition(0,h,drum))
   }
   for(let s of both){
      // Hold the wings folded against each cheek for a clear route.
      for(let j=-1;j<2;j++){
         const col=j<0?m.bronze:shine
         B(s*(opened+.029-j*.039),1.332,drum+j*.468,.073,2.565,.104,col)
         B(s*(opened+.018-j*.039),1.232,drum+j*.464,.071,.076,.53,col)
      }
      B(s*opened,1.373,drum,.053,2.468,1.416,m.ext)
      B(s*opened,.117,drum,.126,.234,1.49,shine)
      B(s*opened,.267,drum,.131,.027,1.44,mid)
   }
   for(let j=-2;j<=2;j++)P(.504*j,2.566,drum,.293,.064,m.lamp,0,-pi*.5)
   for(let j=0;j<3;j++)B(0,lintel+.273*j,.227,w+.629,j===1?.214:.109,j===1?.648:.539,j===1?mid:clay)
   const n=front?15:11
   for(let j=0;j<n;j++){
      const a=w*((j+.5)/n-.5),q=w/n
      arc(a,lintel-.083,.366,q*.475,.316,.063,.095,white,8,.244)
      B(a-q*.48,lintel-.168,.341,.083,.239,.179,mid)
      if(j%2===0){
         B(a,15.861,.136,q*.918,1.86,.428,rose)
         B(a,15.746,.361,q*.766,1.375,.126,white)
         B(a,15.968,.478,q*.451,.473,.139,clay,0,0,pi*.25)
         for(let s of both)wire(a,15.726,a+s*q*.361,15.09,.489,.091,mid,.127)
      }
   }
}
function frontage(k,{i,L,m:base,art:m,rows,band}){
   const f=chisels(k,m),{B,G,P,rod,arc,wire,trim,orb,face}=f
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const front=i===1,u=front?0:i===0?9.909:-9.909
   const half=front?5.163:3.871,y=front?floorY:i===0?-.241:.427
   const stone=0xdfd8cc,ash=0xa8967c,cream=0xe6dccc,frame=0x352d26
   // Coplanar surrounds touch at their silhouette, never overlap.
   for(const s of both){
      const width=L*.5-s*u-half,c=u+s*(half+width*.5)
      const n=front?2:round(width/7.693)
      const left=u+s*half
      G(c,y,0,0,()=>{
         stage(function shopBase(){
           B(0,7.269,-.479,width,18.92,.825,base.chalk)
           B(0,-.515,.054,width,1.538,.191,0x756e68)
           B(0,.279,.097,width,.166,.343,0xc4b8a6)
         })
         for(let j=0;j<n;j++)stage(function woolworthStorefront(){
            const step=width/n,x=(j+.5)*step-width*.5,w=step-1.114
            const panes=front?5:3
            B(x,3.071,.017,w,5.554,.156,frame)
            for(let a=0;a<panes;a++){
               const q=w/panes,X=x+(a-(panes-1)*.5)*q
               P(X,2.114,.136,q-.148,3.392,m.ext)
               P(X,4.628,.139,q-.137,1.357,m.ext)
               B(X-q*.5,3.074,.176,.095,5.442,.173,frame)
               B(X-q*.5,3.073,.284,.029,5.443,.064,m.shine)
               B(X,.628,.213,q-.131,.297,.118,0x3e3931)
               if(a%3===1){
                  B(X,1.269,.228,q-.159,.074,.062,m.shine)
                  B(X-q*.241,1.327,.287,.033,.369,.058,m.shine)
               }
               face('rail',X,5.603,.189,q-.074,.396)
            }
            for(let a of [3.86,5.31,5.87])B(x,a,.168,w,a===5.87?.117:.078,.255,frame)
            for(let t of both){
               const X=x+t*(w+.462)*.5
               B(X,7.136,.122,.507,16.312,.673,stone,pi*.25)
               B(X,7.711,.513,.081,15.271,.099,cream)
               B(X,.764,.274,.581,1.859,.568,ash)
               B(X,1.736,.289,.701,.184,.613,cream)
               B(X,5.724,.287,.652,.228,.607,stone)
            }
            const upper=17-y-6.093
            rows(x,6.093,.043,w,upper,3,3,1)
            for(let j=0;j<=3;j++){
               B(x+w*(j/3-.5),6.093+upper*.5,.179,.181,upper,.375,stone)
               if(j<3)for(let a=0;a<3;a++){
                  let X=x+w*((j+.5)/3-.5),Y=6.009+a*upper/3
                  B(X,Y+.319,.183,w/3-.217,.598,.203,ash)
                  for(let q of [-1,0,1]){
                     let p=X+q*(w/3-.248)/3
                     for(let d of both)wire(p,Y+.547,p+d*(w/3-.257)/6,Y+.097,.318,.062,stone,.092)
                  }
               }
            }
            bandAt(x,5.983,w+.739)
            function bandAt(x,y,width){
               B(x,y,.302,width,.145,.451,cream)
               B(x,y+.087,.368,width+.114,.076,.216,ash)
            }
         })
      })
   }
   G(u,y,0,0,()=>{
      stage(function woolworthSill(){
      if(front){
         B(0,-.109,2.127,10.516,.218,4.254,base.ashlar)
         B(0,-.052,4.456,10.507,.106,.421,base.ashlar)
         for(let j=-5;j<=5;j++)B(j*.926,-.017,2.111,.016,.042,4.227,0x796f60)
      }else{
         B(0,-.162,1.027,6.273,.324,2.199,base.ashlar)
         B(0,-.047,2.14,6.275,.091,.138,base.ashlar)
      }
      })
      stage(function woolworthPortal(){streetPortal(f,front)})
   })
}
function court(k,m){
   const {box:B,plane:P,rod}=k
   // The enclosed first floor bridges the open west-facing light court.
   B(-22.071,6.26,-.101,14.283,.341,11.797,m.ashlar)
   B(-7.605,13.175,-.097,14.664,.415,11.764,m.ashlar)
   B(-14.889,9.689,-.132,.373,7.020,11.771,m.chalk)
   B(-29.142,2.94,-.131,.35,6.932,11.779,m.chalk)
   B(-7.416,13.431,0,11.182,.175,5.247,0x899592)
   for(let i=-5;i<=5;i++)B(-7.416+i*.98,13.549,0,.079,.097,5.325,0x4c6965)
}
// Fold the four arms into the crossing. The greater of the two barrel
// heights is the surface of a groin vault. Four fans share their diagonal
// boundaries, while the rosette uses a single continuous UV field.
function vaults(f,stage){
   const {B,G,P,net,arc,rod,m,C}=f
   for(let j=0;j<4;j++)stage(function vaultArm(){G(cross,0,0,j*H,()=>{
      const c=cos(j*H),s=sin(j*H)
      net(C?10:18,C?5:9,(u,v)=>{
         const z=R*sin((.01+.99*v)*H)
         const x=z*(u*2-1)
         return [x,spring+sqrt(max(0,R*R-x*x)),z,.5+(x*c+z*s)/(2*R),.5+(z*c-x*s)/(2*R)]
      },m.cross)
      const t=j===1?21.151-cross:j===3?cross+.367:14.964
      const n=j===1?17.969-cross:j===3?cross-.012:10.282
      const ribs=j%2?[(R+n)*.5,n,t-.102]:[4.279,8.144,11.611,t-.081]
      net(34,1,(u,v)=>{
         const a=pi*u
         return [R*cos(a),spring+R*sin(a),R+v*(t-R),u*1.363,v*(t-R)*.178]
      },m.vault)
      for(let z of [R+.096,...ribs]){
         const last=abs(z-t)<.372
         arc(0,spring,z,R-.063,R-.063,.194,last?.311:.246,m.stone,28)
         arc(0,spring,z,R-.167,R-.167,.054,.157,m.edge,28)
         if(!C)for(let s of both)arc(0,spring,z+.13*s,R-.059,R-.059,.074,.041,m.bright,26)
      }
      for(let s of both){
         const w=t-R
         B(s*(R-.046),spring-.042,R+w*.5,.206,.106,w,m.stone)
         B(s*(R-.073),spring+.026,R+w*.5,.144,.034,w,m.lamp)
         B(s*(R-.025),spring-.217,R+w*.5,.177,.128,w,m.shade)
      }
   })})
   // A small round cap closes the mathematical singularity at the crown.
   stage(function rosetteBoss(){G(cross,peak-.018,0,0,()=>{
      B(0,.007,0,.083,.043,.082,m.bright,pi*.25)
      B(0,-.029,0,.047,.061,.047,m.gold)
   })})
}
// A run of cream crockets, paired cusps and slender colonnettes at the
// springing of every vault. The silhouette is visible against the cove.
function cornice(f,x,y,z,length,depth=.122){
   const {B,G,orb,wire,face,C,m}=f
   const n=max(2,round(length/.436)),w=length/n
   G(x,y,z,0,()=>{
      for(let [v,h,d,col] of [[.018,.156,.171,m.shade],[.263,.361,.079,m.stone],[.455,.079,.166,m.edge],[.523,.058,.225,m.light]]){
         B(0,v,depth*.5,length,h,d,col)
      }
      for(let j=0;j<n;j++){
         const x=(j-(n-1)*.5)*w
         B(x,.209,.125,.111,.437,.113,m.edge)
         for(const s of both)wire(x,.149,x+s*w*.5,.349,.163,.065,m.stone,.127)
         if(C&&j%2)continue
         orb(x,.046,.17,.064,.104,.056,m.shade,0,true)
         B(x,.406,.157,.087,.319,.09,m.light,0,0,.09)
         B(x,.536,.171,.125,.116,.111,m.edge,0,0,pi*.25)
      }
   })
}
function pier(f,x,y,z,h,r,n=0){
   const {B,rod,orb,trim,face,king,m,C}=f
   B(x,y+h*.5,z,r,h,.241,m.marble)
   for(let s of both){
      B(x+s*(r*.5-.032),y+h*.5,z+.127,.072,h,.096,m.light)
      B(x+s*(r*.5-.064),y+h*.5,z+.167,.019,h,.048,m.base)
   }
   B(x,y+.202,z+.032,r+.107,.419,.326,m.grey)
   B(x,y+.44,z+.061,r+.128,.069,.344,m.light)
   B(x,y+h-.463,z+.039,r+.104,.282,.269,m.edge)
   B(x,y+h-.298,z+.046,r+.167,.119,.345,m.light)
   B(x,y+h-.184,z+.069,r+.213,.126,.397,m.shade)
   if(h>6&&n>0){
      const a=y+.827,b=y+h-.727
      B(x,(a+b)*.5,z+.125,r*.342,b-a,.032,m.shade)
      B(x,(a+b)*.5,z+.146,r*.215,b-a-.124,.032,m.black)
      for(let s of both)rod(x+s*r*.119,a,z+.186,x+s*r*.119,b,z+.186,.015,m.gold,5)
      for(let v of [a,b])B(x,v,z+.187,r*.342,.081,.111,m.gold)
      if(n>1)mail(f,x,y+.666,z+.199,r)
   }
}
function mail(f,x,y,z,r){
   const {B,G,face,trim,king,rod,m}=f
   G(x,y,z,0,()=>{
      const w=min(.459,r*.798)
      B(0,.647,0,w,1.306,.193,m.gold)
      trim(0,.65,.111,w-.044,1.274,.055,m.bright,.034)
      for(let j of [-1,1])rod(w*.487*j,.054,.144,w*.487*j,1.39,.144,.023,m.bronze,6)
      B(0,.439,.108,w*.604,.527,.028,m.bronze)
      B(0,.487,.129,w*.492,.293,.018,m.light)
      face('seal',0,1.001,.116,w*.757,.226)
      B(0,.759,.128,w*.563,.052,.037,m.black)
      B(0,1.292,.099,w+.109,.047,.213,m.bronze)
      B(0,1.365,.094,w+.138,.063,.253,m.gold)
      king(0,1.448,.111,.097,.087,m.bright)
   })
}
function lift(f,x,y,z,w,num=0,full=true){
   const {B,G,P,face,wire,rod,orb,arc,trim,king,tymp,m,C}=f
   G(x,y,z,0,()=>{
      const a=w*.5,b=a-.151,H=2.234
      B(0,1.436,0,w,2.877,.134,m.bronze)
      B(0,H*.5,.069,w-.246,H,.043,m.black)
      face('door',0,H*.5,.098,w-.284,H-.051)
      B(0,H*.5,.119,.019,H,.031,m.dark)
      B(0,.159,.146,w-.221,.296,.063,m.gold)
      B(0,.325,.151,w-.229,.038,.057,m.bright)
      B(0,.035,.165,w-.248,.051,.043,m.bronze)
      B(0,2.306,.154,w-.163,.136,.149,m.dark)
      B(0,2.443,.151,w-.071,.146,.127,m.gold)
      face('fan',0,2.592,.234,w-.188,.377)
      B(0,2.287,.241,w*.388,.089,.019,m.gold)
      if(!C)face('seal',0,2.284,.253,w*.172,.069)
      for(let s of both){
         B(s*(a-.076),1.364,.138,.123,2.749,.166,m.gold)
         B(s*(a-.109),1.368,.241,.029,2.673,.036,m.bright)
         B(s*(b-.012),1.276,.168,.046,2.602,.061,m.bronze)
         B(s*(a-.071),.227,.216,.141,.453,.107,m.bronze)
         B(s*(a-.071),.471,.227,.142,.053,.119,m.gold)
         rod(s*(a-.035),.506,.232,s*(a-.035),3.021,.232,.021,m.bronze,6)
         if(!C)rod(s*(a-.023),.501,.244,s*(a-.023),2.991,.244,.012,m.bright,5)
         B(s*a,1.131,.167,.086,.216,.083,m.bright)
         orb(s*a,1.121,.218,.027,.029,.019,m.dark,0,true)
         B(s*a,1.384,.224,.096,.873,.051,m.gold)
         orb(s*a,1.306,.256,.018,.019,.018,m.bright,0,true)
      }
      arc(0,2.388,.249,a-.06,.572,.082,.102,m.gold,12,.369)
      if(!C)arc(0,2.396,.263,a-.109,.491,.031,.101,m.bright,14,.318)
      B(0,2.899,.061,w,.071,.075,m.bright)
      B(0,2.992,.052,w,.046,.075,m.gold)
      for(let j=-3;j<=3;j++){
         const a=j*w*.137
         if(C&&j%2)continue
         B(a,3.023,.147,.032,.291,.042,m.bronze)
         B(a,3.156,.152,.049,.051,.067,m.bright,0,0,pi*.25)
         for(let s of both)wire(a,3.094,a+s*w*.067,2.953,.119,.021,m.gold,.028)
      }
      B(0,3.071,.217,.081,.304,.096,m.bronze)
      B(0,3.199,.213,.126,.092,.142,m.gold,0,0,pi*.25)
      if(full){
         const x=(num%2===0?1:-1)*a
         B(x,2.764,.356,.143,.458,.485,m.bronze)
         B(x,2.763,.532,.51,.251,.134,m.gold)
         face('indicator',x,2.763,.607,.468,.197)
         B(x,2.936,.365,.052,.166,.129,m.bright)
      }else{
         B(0,3.525,-.035,w*.885,.682,.141,m.bronze)
         face('screen',0,3.513,.049,w*.861,.59)
         trim(0,3.514,.074,w*.855,.595,.045,m.gold,.049)
      }
   })
}
function directory(f,x,y,z,w){
   const {B,G,face,wire,trim,rod,king,m}=f
   G(x,y,z,0,()=>{
      B(0,1.385,0,w,2.818,.149,m.marble)
      B(0,1.397,.128,w-.067,1.987,.194,m.bronze)
      face('guide',0,1.419,.236,w-.178,1.864)
      trim(0,1.423,.239,w-.144,1.915,.054,m.gold,.062)
      B(0,.362,.161,w,.116,.34,m.light)
      B(0,2.453,.186,w+.054,.112,.336,m.bronze)
      B(0,2.501,.203,w+.124,.058,.443,m.gold)
      B(0,2.388,.361,w-.031,.026,.091,m.lamp)
      B(0,2.676,.194,w*.573,.309,.099,m.bronze)
      face('name',0,2.671,.257,w*.535,.251)
      for(let s of both){
         rod(s*(w*.5-.052),.457,.292,s*(w*.5-.052),2.487,.292,.029,m.bright,7)
         for(let j=0;j<5;j++)king(s*(j+.5)*w*.096,2.538,.253,.066,.071,m.gold)
      }
   })
}
function arcadeWall(f,s,left){
   const {k,m,C,B,G,P,face,wire,rod,arc,tymp,trim,orb,king}=f
   const x1=left?-.177:cross+R,x2=left?cross-R:17.996
   const length=x2-x1,mid=(x1+x2)*.5
   G(mid,0,s*(R+.106),s<0?0:pi,()=>{
      const w=length*.5
      B(0,4.198,-.166,length,8.619,.396,m.marble)
      B(0,7.064,.064,length-.141,2.392,.116,m.light)
      B(0,.21,.113,length,.452,.176,m.grey)
      B(0,.457,.136,length,.052,.191,m.light)
      for(let v of both){
         const x=v*w*.5
         const ww=w-.402,hh=.47*ww
         const isDirectory=left&&v===s
         B(x,3.274,.103,ww,6.27,.087,m.light)
         B(x,6.283,.189,ww,.114,.169,m.gold)
         B(x,3.087,.161,ww,.136,.197,m.bronze)
         B(x,3.164,.197,ww,.064,.171,m.gold)
         arc(x,6.293,.266,ww*.5,hh,.148,.134,m.light,18)
         arc(x,6.261,.294,ww*.5-.088,hh-.041,.055,.096,m.edge,18)
         for(let u of both){
            B(x+u*ww*.5,3.162,.246,.106,6.477,.171,m.gold)
            B(x+u*ww*.5,3.186,.336,.039,6.049,.086,m.bright)
         }
         const count=left?6:4
         for(let j=0;j<count;j++){
            const xx=x+ww*((j+.5)/count-.5)
            face('trace',xx,5.582,.196,ww/count-.061,.682)
            B(xx,5.993,.198,ww/count-.057,.083,.12,m.bronze)
            B(xx,5.117,.219,ww/count-.076,.082,.12,m.gold)
            const a=xx-ww*.5/count
            B(a,4.661,.228,.061,2.978,.097,m.bronze)
            if(!C)rod(a,3.23,.288,a,6.261,.288,.017,m.bright,6)
            B(a,4.138,.292,.096,.253,.127,m.gold)
            B(a,3.508,.241,.086,.437,.126,m.bronze)
            B(a,5.911,.266,.091,.236,.118,m.bronze)
            king(xx,4.749,.243,.111,.081,m.gold)
         }
         if(isDirectory)directory(f,x,0,.224,ww-.123)
         else{
            const n=left?2:1
            for(let j=0;j<n;j++){
               const width=min(1.653,ww/n-.025)
               lift(f,x+ww*((j+.5)/n-.5),0,.206,width,(v+1)*3+j,true)
            }
         }
      }
      pier(f,0,0,.121,8.173,.298)
      for(let v of both)pier(f,v*(length*.5-.107),0,.166,8.183,.449)
      cornice(f,0,spring-.715,.181,length)
   })
}
function crossing(f){
   const {B,G,P,arc,rod,face,wire,orb,m,C}=f
   for(let s of both)for(let t of both){
      const x=cross+t*(R+.052),z=s*(R+.033)
      G(x,0,z,atan2(-t,-s),()=>{
         const w=.828
         B(0,4.264,-.14,w+.325,8.595,.689,m.marble)
         pier(f,0,0,.176,8.121,w,2)
         B(0,7.716,.336,w+.167,.521,.343,m.stone)
         for(let d of both){
            B(d*.358,7.75,.522,.088,.532,.058,m.shade)
            B(d*.321,7.886,.586,.169,.142,.141,m.edge,0,0,pi*.25)
         }
         cornice(f,0,7.924,.389,1.157)
      })
   }
}
// The glazed ends of the two galleries sit behind a continuous
// balcony and an open central viewing rail above the lower halls.
function gallery(f,s){
   const {k,G,B,P,rod,face,trim,m,C,arc,wire,orb,king,net}=f
   G(cross,0,s*14.977,s>0?pi:0,()=>{
      // Wall and lower bank passage, with a broad painted triptych
      // in the semicircle. Face mask is supplied by the groin vault.
      B(0,6.626,-.147,2*R+.092,4.373,.286,m.marble)
      B(0,10.018,-.223,2*R+.199,3.212,.339,m.dark)
      // The curved edge uses the same atlas, with no rectangular corners.
      const [x,y,w,h]=m.chart[s>0?'trade':'labor']
      net(32,1,(u,v)=>{
         const a=(1-u)*pi,r=R-.169
         return [r*cos(a),spring-.028+v*r*sin(a),.102,
            (x+2+(w-4)*(.5+.5*cos(a)))/m.size,1-(y+h-3-(h-6)*v*sin(a))/(m.height||m.size)]
      },m.sheet)
      arc(0,spring-.019,.155,R-.091,R-.091,.126,.138,m.gold,32)
      for(let t of both){
         B(t*.869,spring+.934,.133,.088,1.89,.134,m.gold)
         B(t*1.181,spring+.812,.138,.068,1.672,.124,m.gold)
         B(t*.871,spring+.166,.203,.124,.335,.137,m.bright)
      }
      for(let x of [-1.352,0,1.352]){
         B(x,6.307,.043,.997,3.284,.109,m.dark)
         P(x,6.253,.107,.811,2.795,m.pale)
         for(let j=-1;j<=1;j++)B(x+j*.201,6.248,.151,.024,2.856,.047,m.bronze)
         B(x,6.61,.139,.837,.131,.082,m.bronze)
         trim(x,6.273,.163,.838,2.894,.137,m.gold,.068)
         for(let d of both)wire(x,8.129,x+d*.573,7.681,.207,.091,m.gold,.167)
         king(x,8.132,.191,.135,.121,m.gold)
      }
      B(0,8.336,.108,4.86,.205,.221,m.bronze)
      B(0,8.461,.166,4.903,.072,.244,m.gold)
      face('screen',0,8.023,.225,4.632,.466)
   })
   // Raised viewing rail and bronze fascia, punctuated by robed corbels.
   G(cross,upper,s*3.778,s>0?pi:0,()=>{
      const w=2*R
      B(0,-.221,0,w+.178,.441,.267,m.bronze)
      B(0,.062,.027,w+.129,.127,.353,m.gold)
      B(0,.972,.019,w+.224,.091,.169,m.bright)
      B(0,.903,.011,w+.138,.061,.118,m.wood)
      for(let j=0;j<7;j++){
         const x=w*((j+.5)/7-.5)
         B(x,.505,.036,w/7-.052,.736,.042,m.bronze)
         face('crest',x,.511,.065,w/7-.084,.629)
         B(x,.514,.088,w*.041,.213,.127,m.gold,0,0,pi*.25)
         B(x-w/14,.495,.086,.059,.932,.116,m.gold)
         face('rail',x,-.204,.151,w/7-.043,.321)
         if(!C)B(x,-.366,.168,.139,.116,.144,m.gold,0,0,pi*.25)
      }
      for(let t of both){
         corbel(f,2.103*t,-.674,.188,.826,(t+s+4)%4)
         B(2.103*t,-.412,.179,.39,.139,.413,m.stone)
      }
      // Limestone lantern centered over the lower passage.
      B(0,-.652,-1.214,.593,.219,1.489,m.bronze)
      B(0,-.779,-1.212,.423,.062,1.368,m.cream)
   })
}
function sideWall(f,s,q,high){
   const {k,m,B,G,face,P,trim,rod,arc,king,C}=f
   const y=high?upper:0
   // q is the sign of the side of the hall, positive toward Broadway.
   // Local X follows +Z only on the east wall.
   const d=s*q
   G(cross+q*(R+.077),y,0,q===1?-H:H,()=>{
      const start=R,stop=15.143,h=high?4.031:4.336
      const wall=(a,b)=>{
         B(d*(a+b)*.5,h*.5,-.128,b-a,h,.225,m.marble)
         B(d*(a+b)*.5,.151,.031,b-a,.331,.139,m.base)
         B(d*(a+b)*.5,.346,.063,b-a,.039,.157,m.light)
      }
      if(q>0&&high){
         wall(start,10.009);wall(12.784,stop)
         B(d*11.404,3.725,-.128,2.814,.604,.225,m.light)
      }else wall(start,stop)
      if(high)cornice(f,d*(start+stop)*.5,spring-upper-.706,.08,stop-start)
      for(let j=0;j<4;j++){
         const pitch=1.579,x=3.761+(j+.5)*pitch
         lift(f,d*x,0,.053,1.438,j,false)
         if(j)pier(f,d*(x-pitch*.5),0,.028,3.903,.141)
      }
      if(!high)pier(f,d*3.202,0,.084,4.181,.704,0)
      if(q<0||!high){
         for(let j=0;j<2;j++){
            const x=d*(11.261+2.395*j)
            shop(f,x,.061,2.138,3.467,j?(q+s+4)%4+1:0)
         }
      }else{
         for(let x of [10.013,12.771])pier(f,d*x,0,.061,3.521,.243)
         B(d*11.388,3.215,.073,3.039,.197,.198,m.stone)
         B(d*11.388,3.079,.031,2.969,.081,.139,m.gold)
         face(s>0?'ceramic':'detail',d*13.917,1.649,.027,1.213,1.213)
         trim(d*13.917,1.649,.059,1.293,1.293,.068,m.bronze,.071)
      }
   })
}
function shop(f,x,z,w,h,type=0){
   const {B,P,face,trim,rod,orb,wire,m,C}=f
   B(x,h*.5,z,w,h,.142,m.bronze)
   P(x,h*.532,z+.101,w-.281,h-.486,type%2?m.pale:m.glass)
   B(x,.216,z+.097,w-.054,.313,.128,m.gold)
   trim(x,h*.5,z+.158,w-.115,h-.137,.193,m.wood,.11)
   B(x,h-.577,z+.193,w-.131,.087,.103,m.gold)
   face('rail',x,h-.337,z+.128,w-.232,.359)
   for(let s of both){
      B(x+s*w*.5,h*.5,z+.189,.063,h,.086,m.bright)
      if(!type)wire(x+s*(w*.5-.158),h-.805,x+s*(w*.5-.375),h-.536,z+.216,.052,m.gold,.065)
   }
   if(type===0){
      B(x,h*.45,z+.155,.079,h*.843,.092,m.bronze)
      for(let d of both){
         rod(x+d*.122,.956,z+.269,x+d*.122,1.444,z+.269,.016,m.gold,8)
         B(x+d*.128,.971,z+.206,.069,.104,.143,m.bronze)
         B(x+d*.128,1.442,z+.206,.069,.104,.143,m.bronze)
         B(x+d*w*.238,.438,z+.181,w*.376,.113,.044,m.bronze)
      }
      if(w<1.861){
         B(x,1.802,z+.168,w*.414,.209,.053,m.bronze)
         face('name',x,1.804,z+.204,w*.386,.153)
      }else{
         B(x,2.437,z+.171,w-.23,.071,.122,m.gold)
         face('screen',x,2.591,z+.172,w-.323,.211)
      }
   }else{
      const n=['plan','elevation','detail','ceramic'][(type-1)%4]
      const size=min(1.329,w*.625)
      // Recessed brass shadowbox with a shallow shelf. Layer the frame
      // around the architectural study instead of text floating on glass.
      B(x,h*.496,z+.113,w*.833,h*.626,.076,m.dark)
      B(x,h*.507,z+.16,size+.119,size+.127,.063,m.bronze)
      face(n,x,h*.507,z+.201,size,size)
      trim(x,h*.507,z+.215,size+.059,size+.059,.074,m.gold,.059)
      B(x,.672,z+.219,w-.334,.098,.166,m.wood)
      B(x,.723,z+.241,w-.416,.057,.128,m.gold)
      B(x,h-.689,z+.235,w-.291,.064,.211,m.bronze)
      B(x,h-.734,z+.252,w-.454,.031,.048,m.cream)
      if(!C)for(let d of both){
         rod(x+d*w*.342,h-.718,z+.206,x+d*w*.342,h-.967,z+.206,.011,m.bright,6)
         B(x+d*w*.338,.64,z+.318,.117,.123,.052,m.gold,0,0,pi*.25)
      }
   }
}
// Common two-flight stair. Each nose is centred on its actual physical
// step. Never ramp the floor beneath a player standing on a landing.
function flight(f,kind){
   const {B,G,face,orb,rod,wire,trim,arc,m,C}=f
   const spec=flights[kind],[run,landing,count]=spec,big=kind==='grand'
   const half=count/2,l=(run-landing)*.5,pitch=l/half,h=upper/count,r=big?1.578:.991
   for(let i=0;i<count;i++){
      const z=i*pitch+(i>=half?landing:0),y=h*(i+1)
      const a=big&&i<2?(2-i)*.139:0
      B(0,y*.5,z+pitch*.5,2*(r+a),y,pitch,m.tread)
      B(0,y-.117,z-.009,2*(r+a),.063,.013,m.shade)
      B(0,y-.029,z-.011,2*(r+a)+.003,.052,.028,m.stone)
      if(big&&i<2)for(let s of both){
         orb(s*(r+a-.037),y*.5,z+.178,.133,y*.495,.166,m.light)
      }
   }
   B(0,upper*.25,l+landing*.5,2*r,upper*.5,landing,m.light)
   for(let j=0;j<2;j++){
      const y=upper*j*.5,z=j*(l+landing)
      const a=atan2(upper*.5,l)
      const post=(x,y,z)=>{
         rod(x,y,z,x,y+.915,z,big?.026:.022,m.gold,8)
         for(const d of [.087,.779])rod(x,y+d-.025,z,x,y+d+.025,z,.042,m.bright,8)
      }
      if(big){
         rod(0,y+1.021,z,0,y+1.021+upper*.5,z+l,.032,m.gold,10)
         for(let q=0;q<4;q++)post(0,y+h*(1+4*q),z+pitch*(.423+4*q))
         if(!j){
            rod(0,y+1.021+upper*.5,z+l,0,y+1.021+upper*.5,z+l+landing,.032,m.bright,10)
            rod(0,0,.028,0,1.017,.028,.037,m.gold,8)
            orb(0,1.033,.026,.041,.043,.041,m.bright)
         }
      }
      for(let s of both){
         const x=s*r
         if(big){
            const t=hypot(l,upper*.5)
            for(let i=0;i<half;i++){
               const a=i*pitch,b=y+(i+1)*h+.287
               B(x,b*.5,z+a+pitch*.5,.321,b,pitch,m.marble)
            }
            B(x,y+upper*.25+.385,z+l*.5,.329,.162,t,m.light,0,-a)
            B(x,y+upper*.25+.979,z+l*.5,.311,.157,t,m.light,0,-a)
            B(x,y+upper*.25+1.061,z+l*.5,.371,.051,t,m.edge,0,-a)
            for(let b=0;b<5;b++){
               const Y=y+.721+(b+.5)*upper*.1,Z=z+(b+.5)*l*.2
               B(x,Y,Z,.148,.44,t*.2-.021,m.bronze,0,-a)
               for(let v of both)G(x+v*.076,Y,Z,v*H,()=>{
                  face('rail',0,0,.004,t*.2-.037,.426,0,0,-v*a)
               })
            }
            if(!j){
               const y=upper*.5
               B(x,(y+.29)*.5,l+landing*.5,.322,y+.29,landing,m.marble)
               B(x,y+.661,l+landing*.5,.142,.684,landing,m.bronze)
               B(x,y+1.061,l+landing*.5,.367,.13,landing,m.light)
            }
         }else{
            rod(x*.873,y+1.035,z,x*.873,y+upper*.5+1.035,z+l,.032,m.gold,8)
            for(let q=0;q<4;q++){
               const Y=y+(q+.5)*upper/8+.981,Z=z+(q+.5)*l/4
               rod(x*.87,Y,Z,x*1.061,Y-.072,Z,.019,m.bronze,7)
            }
            if(!j)rod(x*.873,y+upper*.5+1.035,z+l,x*.873,y+upper*.5+1.035,z+l+landing,.032,m.bright,8)
         }
      }
   }
   if(big){
      for(let s of both){
         for(let [z,y] of [[.461,.295],[run*.5,upper*.5],[run-.057,upper]]){
            const x=s*r
            B(x,y+.518,z,.389,1.141,.417,m.light)
            B(x,y+.16,z,.433,.081,.467,m.grey)
            B(x,y+1.068,z,.457,.098,.501,m.edge)
            B(x,y+1.149,z,.427,.093,.444,m.light)
            if(z<1)face('crest',x,y+.663,z-.212,.317,.337,0,pi)
         }
      }
   }
}
function coffer(f,x,y,z,w,d,n,r,pattern='coffer',every=1){
   const {B,P,G,orb,face,m,C}=f
   const width=w/n,depth=d/r
   B(x,y+.135,z,w,.239,d,m.dark)
   for(let i=0;i<=n;i++){
      const X=x+(i-n*.5)*width
      B(X,y-.082,z,.09,.193,d,m.bronze)
      B(X,y-.185,z,.039,.023,d,m.gold)
   }
   for(let j=0;j<=r;j++){
      const Z=z+(j-r*.5)*depth
      B(x,y-.071,Z,w,.165,.09,m.bronze)
      B(x,y-.162,Z,w,.021,.035,m.gold)
   }
   for(let i=0;i<n;i++)for(let j=0;j<r;j++){
      const X=x+(i-(n-1)*.5)*width,Z=z+(j-(r-1)*.5)*depth
      face(pattern,X,y,Z,width-.088,depth-.083,H)
      if((i*r+j)%every||C&&every===1&&(i+j)%2)continue
      const l=min(.113,width*.154,depth*.143)
      orb(X,y-.097,Z,l+.057,.079,l+.057,m.dark)
      orb(X,y-.151,Z,l,.049,l,m.lamp)
   }
}
function sideStair(f,s){
   const {B,G,P,m,C,orb,rod,arc,face,trim,net}=f
   G(sideX,0,s*sideZ,s>0?0:pi,()=>{
      flight(f,'side')
      for(let q of both){
         B(q*1.211,4.103,sideRun*.5,.287,8.357,sideRun,m.marble)
         B(q*1.017,4.228,sideRun-.073,.138,8.353,.196,m.light)
         B(q*1.051,4.166,.192,.247,8.541,.399,m.light)
         G(q*.883,3.237,-.015,pi,()=>corbel(f,0,0,0,.883,2+q))
      }
      B(0,6.459,.214,2.374,4.096,.375,m.light)
      B(0,4.224,.043,2.396,.148,.356,m.stone)
      B(0,4.11,.232,2.139,.163,.261,m.light)
      for(let j=0;j<10;j++){
         const z=(j+.5)*sideRun/10,y=4.451+j*.421
         B(0,y+.069,z,2.132,.332,sideRun/10+.117,m.dark,0,-.457)
         for(let q of [-1,0,1]){
            face('brass',q*.693,y-.131,z,.683,sideRun/10+.029,H-.457)
            if(!q&&j%2===0)orb(0,y-.149,z,.108,.063,.099,m.lamp)
         }
      }
      for(let q of both)B(q*1.037,6.226,sideRun*.5,.096,.149,9.103,m.gold,0,-.471)
   })
   const x0=cross+R,x1=20.931,w=x1-x0,z0=10.028,z1=12.847,z=s*(z0+z1)*.5
   const x=(x0+x1)*.5,d=z1-z0
   B(x,upper-.121,z,w,.242,d,m.floor)
   B(x,upper+1.911,s*(z1+.041),w,4.076,.164,m.light)
   B(x1,upper+1.997,z,.153,4.172,d,m.marble)
   B((x0+18.465)*.5,upper+1.941,s*(z0-.061),18.465-x0,4.037,.158,m.marble)
   B(20.836,upper+1.916,s*(z0-.039),.273,4.011,.176,m.marble)
   coffer(f,x,8.332,z,w,d,7,3,'brass',3)
   G(x,upper,s*(z1-.076),s>0?pi:0,()=>{
      for(let j of [-1,0,1]){
         const X=j*w*.31
         shop(f,X,.035,2.141,3.175,j===0?0:(1+s+j+3)%4+1)
         pier(f,X-1.223,0,.117,3.558,.293)
      }
   })
   G(15.483,upper,s*(z0+.073),s>0?0:pi,()=>{
      for(let j of both){
         B(j*1.377,1.778,0,1.968,2.773,.112,m.base)
         B(j*1.377,1.78,.063,1.819,2.621,.09,m.light)
         face(j>0?'elevation':'plan',j*1.377,1.824,.121,1.396,1.396)
         trim(j*1.377,1.824,.146,1.467,1.467,.074,m.bronze,.079)
      }
   })
}
function thresholds(f,s){
   const {B,G,P,arc,rod,orb,face,trim,wire,m,C}=f
   const [,ground,count]=exitSteps[s>0?0:1]
   const y0=ground-floorY,start=21.81,run=3.637,end=start-run
   G(cross,0,s*start,s>0?pi:0,()=>{
      const pitch=run/count,w=3.373
      for(let j=0;j<count;j++){
         const y=y0*(1-(j+1)/count)
         B(0,y-.241,pitch*(j+.5),w,.482,pitch,m.light)
         B(0,y-.061,j*pitch-.007,w,.071,.021,m.grey)
         B(0,y-.018,j*pitch-.014,w-.063,.03,.037,m.edge)
      }
      B(0,-.124,run+1.632,w,.248,3.264,m.floor)
      for(let q of both){
         const x=q*(w*.5+.079)
         B(x,1.197,3.785,.199,5.353,5.441,m.marble)
         B(x,1.193,.403,.207,5.361,1.363,m.bronze)
         B(q*2.026,1.137,.081,.638,5.192,.116,m.bronze)
         B(x*.925,1.976,3.189,.137,4.896,.189,m.light)
         rod(q*1.501,y0+1.088,.091,q*1.501,1.088,run,.035,m.bright,8)
         for(let j of [.067,.519,.944])
            rod(q*1.497,1.065+y0*(1-j),j*run,x,1.02+y0*(1-j),j*run,.025,m.bronze,6)
      }
      B(0,3.259,.857,w,1.579,.247,m.marble)
      B(0,2.573,.998,w,.142,.311,m.gold)
      B(0,3.266,1.002,1.029,.724,.092,m.gold)
      face('seal',0,3.265,1.06,.928,.612)
      for(let j=0;j<3;j++)face('screen',(j-1)*1.081,2.868,1.028,1.046,.248)
      B(0,3.937,6.599,5.063,.194,.411,m.marble)
      for(let q of both){
         B(2.227*q,1.827,6.578,1.116,3.827,.399,m.marble)
         B(1.714*q,1.852,6.793,.129,3.684,.176,m.light)
         B(1.667*q,3.601,6.779,.297,.263,.269,m.gold)
      }
      coffer(f,0,3.853,3.192,w,6.499,3,6,'brass',4)
   })
}
function entry(f){
   const {B,G,P,rod,face,trim,arc,tymp,archGap,king,m,C}=f
   // Broadway vestibule is deliberately low. Rising stairs, the arcade
   // and then the open bank hall are revealed in sequence on entry.
   G(21.018,0,0,-H,()=>{
      B(0,3.698,.056,5.321,.337,.547,m.stone)
      B(0,3.494,.154,5.417,.083,.469,m.gold)
      B(0,3.946,.157,5.312,.217,.376,m.bronze)
      B(0,4.139,.124,5.362,.071,.339,m.gold)
      B(0,7.366,-.159,5.309,6.978,.217,m.dark)
      P(0,6.127,.033,4.644,3.785,m.fanlight)
      tymp(0,8.011,.031,2.322,2.331,m.fanlight,.169,26)
      arc(0,8.036,.123,2.386,2.372,.103,.167,m.gold,26,.169)
      for(let j=-11;j<=11;j++){
         const x=2.302*j/11,y=8.031+2.319*sqrt(1-(j/11)**2)*(1-.169*abs(j/11))
         B(x,(4.199+y)*.5,.126,j%4?.021:.092,y-4.199,.087,m.bronze)
      }
      for(let j=1;j<20;j++){
         const y=4.208+.302*j
         B(0,y,.159,y<8.011?4.629:4.57*sqrt(max(.016,1-((y-8.011)/2.271)**2)),j%6?.016:.083,.079,m.gold)
      }
      for(let q of both){
         pier(f,2.286*q,0,.219,8.178,.448)
         corbel(f,2.125*q,3.16,.379,1.018,1+q)
      }
      for(let j=-2;j<=2;j++)face('rail',j*.842,3.873,.374,.822,.292)
   })
   for(let q of both){
      G(24.47,0,q*2.317,q>0?pi:0,()=>{
         B(0,1.913,-.091,7.21,4.318,.192,m.light)
         for(let j of both){
            shop(f,1.651*j,.011,2.764,3.296,0)
            arc(j*1.651,2.731,.286,1.241,.669,.106,.169,m.stone,16,.317)
            arc(j*1.651,2.731,.311,1.153,.561,.044,.159,m.gold,16,.314)
         }
         for(let a of [-1,0,1])pier(f,a*3.171,0,.066,3.59,.274)
      })
   }
   B(26.698,3.01,0,.223,.931,4.72,m.bronze)
   B(26.576,2.746,0,.057,.103,4.834,m.gold)
   for(let q of both){
      B(26.669,1.403,q*1.897,.167,2.817,.691,m.dark)
      B(26.594,1.39,q*1.767,.079,2.84,.051,m.bright)
      B(26.472,1.208,q*1.443,.431,2.627,.123,m.gold)
   }
   coffer(f,24.213,3.655,0,6.511,4.67,6,4,'brass',3)
   G(26.579,0,0,-H,()=>face('name',0,3.112,.037,3.049,.537))
}
// The marble stair hall. Light from the laylight, the upper windows
// and the perimeter coffers is balanced against the darker west hall.
function bankArch(f,x,y,z,w,clock=false){
   const {B,G,P,rod,orb,face,arc,tymp,wire,trim,disk,m,C}=f
   const r=w*.5,a=2.904
   G(x,y,z,0,()=>{
      B(0,a*.5,0,w,a,.112,m.bronze)
      tymp(0,a-.016,.081,r,.992,m.pale)
      P(0,a*.5,.068,w-.117,a-.138,clock?m.glass:m.pale)
      for(let s of both){
         B(s*(r+.039),a*.5,.099,.163,a,.211,m.light)
         B(s*(r-.046),a*.5,.111,.072,a,.161,m.gold)
         B(s*r,a,.118,.199,.16,.207,m.stone)
         B(s*r,a+.151,.152,.301,.072,.206,m.light)
      }
      arc(0,a,.133,r+.023,1.071,.166,.225,m.light,24)
      arc(0,a,.173,r-.072,.974,.077,.131,m.gold,24)
      for(let x of [-.329,.329]){
         B(x*w,1.306,.179,.069,2.669,.113,m.bronze)
         B(x*w,3.213,.157,.052,.747,.078,m.bronze)
      }
      if(clock){
         B(0,1.309,.139,1.924,2.591,.165,m.bronze)
         for(let s of both){
            const X=s*.444
            P(X,1.363,.23,.824,2.227,m.pale)
            for(let i=-2;i<=2;i++)B(X+i*.148,1.261,.263,.018,2.224,.037,m.bronze)
            B(X,.275,.271,.819,.307,.048,m.bronze)
            B(X,2.445,.267,.837,.119,.034,m.gold)
            rod(s*.111,.978,.381,s*.111,1.389,.381,.026,m.bright,8)
         }
         B(0,1.301,.277,.058,2.392,.086,m.bronze)
         B(0,2.61,.155,w,.137,.226,m.dark)
         B(0,2.732,.147,w+.181,.059,.302,m.gold)
         tymp(0,a-.139,.233,r-.081,1.053,m.black)
         disk(0,3.199,.248,.583,.151,m.dark,32)
         disk(0,3.199,.349,.541,.095,m.bright,32)
         face('clock',0,3.199,.407,1.081,1.081)
         for(let s of both){
            wire(.331*s,2.788,r*.938*s,3.049,.247,.064,m.gold,.064)
            face('fan',s*.757,2.954,.297,.38,.242)
         }
      }else{
         B(0,a-.293,.174,w-.19,.162,.143,m.dark)
         face('screen',0,a-.493,.21,w-.17,.491)
         B(0,2.312,.249,w-.137,.044,.059,m.bright)
         B(0,1.996,.122,.069,3.731,.139,m.bronze)
         B(0,.003,.193,w+.243,.171,.453,m.light)
         B(0,-.098,.141,w+.207,.048,.413,m.base)
         if(!C)for(let s of both)B(s*.287*w,1.437,.189,.024,2.778,.043,m.gold)
      }
   })
}
function bankWallRun(f,s){
   const {G,B,P,face,wire,arc,orb,rod,king,m,C}=f
   const L=14.391
   G(-7.391,0,s*bankWall,s>0?pi:0,()=>{
      B(0,5.467,-.189,L,11.16,.371,m.marble)
      B(0,.199,.063,L,.39,.139,m.grey)
      for(let j=0;j<5;j++){
         const a=L*((j+.5)/5-.5),w=L/5
         shop(f,a,.038,w-.438,3.389,j%2?1+(j+2*s+(s<0?1:0)+8)%4:0)
         bankArch(f,a,upper+.228,.039,w-.744)
         if(j){
            pier(f,a-w*.5,0,.031,3.763,.284)
            corbel(f,a-w*.5,4.013,.184,.719,j+(s<0?2:1))
            B(a-w*.5,6.773,.095,.123,4.161,.189,m.light)
         }
      }
      for(let [y,h,d,mat] of [[3.579,.221,.219,m.base],[3.738,.123,.271,m.light],[4.31,.086,.19,m.gold],[4.467,.154,.291,m.stone],[4.659,.081,.348,m.light],[8.953,.164,.419,m.stone],[9.113,.047,.513,m.bright],[9.362,.181,.216,m.base]]){
         B(0,y,.083,L,h,d,mat)
      }
      for(let j=0;j<11;j++){
         const x=L*((j+.5)/11-.5),w=L/11
         face('rail',x,4.061,.096,w-.031,.488)
         B(x,4.077,.137,.263,.317,.086,m.stone)
         B(x,4.107,.187,.187,.176,.126,m.shade,0,0,pi*.25)
         if(!C){
            B(x,4.212,.231,.289,.057,.094,m.edge)
            orb(x,4.034,.241,.056,.067,.041,m.edge,0,true)
         }
         face('brass',x,9.794,.024,w-.052,.591)
      }
   })
}
function landings(f){
   const {k,B,P,G,rod,orb,face,arc,archGap,tymp,trim,net,wire,m,C}=f
   G(-14.607,upper,0,H,()=>{
      B(0,3.168,-.123,7.692,6.391,.197,m.marble)
      B(0,2.307,.027,2.921,4.691,.136,m.grey)
      bankArch(f,0,.021,.119,2.317,true)
      for(let t of both){
         bankArch(f,t*2.454,.238,.061,1.859)
         pier(f,t*1.386,0,.099,4.522,.271)
         corbel(f,t*1.448,3.548,.269,.594,2+t)
         B(t*1.498,.638,1.493,.319,1.247,2.807,m.light)
         B(t*1.498,1.272,1.493,.381,.094,2.872,m.edge)
         B(t*1.502,.419,1.491,.324,.116,2.798,m.base)
      }
      B(0,4.638,.11,7.641,.257,.196,m.light)
      B(0,4.807,.162,7.688,.083,.356,m.gold)
   })
   B(-13.213,upper-.191,0,2.828,.382,7.681,m.floor)
   B(-12.402,2.108,0,1.219,4.38,3.209,m.marble)
   G(-13.059,0,0,-H,()=>{
      trim(0,2.002,.058,2.639,3.192,.088,m.base,.121)
      B(0,2.117,.086,2.289,2.416,.092,m.light)
      face('notice',0,2.164,.153,1.589,.782)
   })
   for(let q of both){
      B(-.222,5.469,q*3.211,.191,11.164,1.522,m.light)
      B(-.342,4.321,q*2.583,.178,8.669,.193,m.marble)
      B(-.412,4.119,q*2.516,.142,8.352,.106,m.edge)
      corbel(f,-.411,7.77,3.122*q,.961,3+q)
   }
   G(-.227,0,0,-H,()=>{
      archGap(0,spring,.106,R,R,11.376,m.light)
      arc(0,spring,.174,R+.022,R+.022,.194,.249,m.stone,32)
      arc(0,spring,.268,R+.117,R+.117,.089,.193,m.light,32)
   })
   G(mainX,0,0,-H,()=>flight(f,'grand'))
}
function skyLight(f){
   const {B,P,G,rod,orb,m}=f
   const x=-7.371,y=10.916,w=10.811,d=4.829
   P(x,y,0,w,d,m.opal,0,H,pi)
   for(let s of both){
      const a=x+s*(w*.5+.839)
      coffer(f,a,y+.014,0,1.661,7.581,1,6,'coffer')
      coffer(f,x,y-.008,s*(d*.5+.677),w,1.379,9,1,'coffer')
      B(a+s*.833,10.351,0,.167,1.073,7.612,m.dark)
      B(x,10.379,s*3.769,14.221,1.191,.171,m.bronze)
      for(let [u,t,dz,c] of [[0,.174,.166,m.dark],[.083,.115,.276,m.bronze],[.144,.051,.417,m.gold]]){
         B(x,y-.118-u,s*(d*.5+u),w+.276,dz,t,c)
         B(x+s*(w*.5+u),y-.118-u,0,t,dz,d+.172,c)
      }
   }
   for(let q of [-2,-1,0,1,2])B(x+q*1.692,y-.029,0,.033,.037,d-.033,m.bronze)
}
function westHall(f){
   const {B,G,P,arc,face,wire,rod,orb,m,C}=f
   const L=12.963,x=-21.047
   for(let q of both)G(x,0,q*3.775,q>0?pi:0,()=>{
      B(0,2.054,-.139,L+.247,4.773,.291,m.marble)
      for(let j=0;j<4;j++){
         const x=L*((j+.5)*.25-.5)
         shop(f,x,.052,2.67,3.421,j%2?1+(j+(q>0?1:0))%4:0)
         if(j){
            pier(f,x-L*.125,0,.079,3.946,.387)
            corbel(f,x-L*.125,3.742,.191,.638,j)
         }
      }
      B(0,3.911,.13,L,.172,.217,m.gold)
      B(0,4.036,.11,L,.121,.256,m.stone)
   })
   G(-27.617,0,0,H,()=>{
      B(0,2.236,-.037,7.759,4.829,.296,m.marble)
      B(0,1.999,.134,2.793,3.198,.127,m.base)
      B(0,1.973,.207,2.403,2.961,.116,m.light)
      arc(0,2.511,.273,1.164,1.174,.167,.142,m.stone)
      B(0,.337,.223,2.714,.42,.285,m.grey)
      face('notice',0,1.671,.284,1.711,.877)
      for(let s of both){
         B(s*1.174,1.491,.258,.171,2.134,.338,m.light)
         B(s*1.174,2.45,.354,.237,.102,.311,m.edge)
         shop(f,s*2.546,.137,1.803,3.381,0)
      }
   })
   coffer(f,x,4.268,0,L,7.581,9,5,'coffer',4)
   for(let j=0;j<8;j++){
      const X=x+L*((j+1)/9-.5)
      for(let q of both){
         B(X,4.019,2.691*q,.146,.113,.156,m.gold)
         orb(X,3.946,2.691*q,.114,.128,.102,m.bronze,0,true)
      }
   }
}
function pavements(f){
   const {G,B,P,rod,orb,trim,m,C}=f
   // Join broad surfaces edge-to-edge rather than stacking multiple
   // decorative floors. The dark inset lozenges are in the material.
   B(-14.069,-.109,0,27.714,.218,7.796,m.floor)
   B(14.514,-.109,0,29.452,.218,30.649,m.floor)
   for(let s of both){
      B(cross,upper-.124,s*9.408,2*R,.248,11.242,m.floor)
      // Backing above the last elevator on the lower hall.
      B(cross,4.216,s*14.908,2*R,.312,.795,m.bronze)
      // Marble panels and tray, below the gallery walk.
      coffer(f,cross,4.189,s*9.273,2*R,10.702,3,8,'brass',5)
      // Cove return between each side stair and the Broadway entrance.
      B(20.829,4.171,s*2.452,.581,8.527,.409,m.light)
      B(18.176,4.253,s*2.451,.484,8.636,.433,m.light)
      // Threshold strips, flush with the paving on both sides.
      B(25.773,.004,s*1.079,3.519,.009,.032,m.gold)
      B(cross,.003,s*14.638,3.344,.008,.041,m.bronze)
      // Close the exterior spandrel behind the two side vestibules.
      B(cross,6.779,s*20.041,5.164,5.791,.269,m.dark)
   }
   for(let x of [21.044,25.379,27.56])B(x,.005,0,.03,.011,3.591,m.bronze)
   for(let j=0;j<5;j++)B(27.621+j*.272,.01,0,.118,.018,2.736,m.base)
   B(-.341,.004,0,.081,.01,4.388,m.base)
}
function reflection(k){
   const F=k.frame().elements,c=F[0],s=F[8],X=F[12],Z=F[14]
   for(let gallery of [0,1])window.OculusHall?.visitorReflections?.(k,{
      aisle:'woolworth',title:gallery?'Woolworth gallery':'Woolworth Building',x:X,z:Z,floor:F[13]+upper*gallery,range:32,gloss:.43,
      inside(X1,Z1){
         const u=(X1-X)*c-(Z1-Z)*s,v=(X1-X)*s+(Z1-Z)*c
         return !block(u,v,2.591+upper*gallery)&&u> -27.113&&u<28.18&&abs(v)<14.632
      }
   })
}
function build(k,m,stage){
   const f=chisels(k,m)
   stage(function marbleFloor(){pavements(f)},function cofferedEntry(){entry(f)},
      function groins(){vaults(f,stage)},function mailBanks(){crossing(f)})
   for(let s of both){
      for(let left of [true,false])stage(function arcadeElevators(){arcadeWall(f,s,left)})
      for(let side of both)for(let high of [false,true])stage(function mezzanineBank(){sideWall(f,s,side,high)})
      stage(function laborAndCommerce(){gallery(f,s)},
         function sideStaircase(){sideStair(f,s)},function sidePortal(){thresholds(f,s)},
         function storefronts(){bankWallRun(f,s)})
   }
   stage(function stairHall(){landings(f)},function glassCeiling(){skyLight(f)},
      function lowerGallery(){westHall(f)},function reflectedVisitors(){reflection(k)})
}
window.WoolworthArcade={floorY,upper,cross,walk,block,prepareView,frontage,court,build}
})()
