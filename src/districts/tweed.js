// Public architectural interpretation of 52 Chambers Street.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,ceil,round,sqrt,hypot,atan2,PI:pi,SQRT1_2:C}=Math
const H=pi/2,turn=pi/4,span=Math.tan(turn/2),both=[-1,1]
// Local +z runs away from Chambers Street. Names identify the public
// historical floors. The original main entrance is on the second floor.
const center=-3.47,wall=8.53,half=wall*span
const first=.107,entry=4.56,third=10.695,fourth=15.765,ceiling=21.423
const well=4.53,gallery=6.47
const start=12.184,end=17.307,run=end-start,back=19.472
const lower=(first+entry)*.5,upper=(entry+third)*.5
const treads=[14,18],levels=[first,entry,third],landings=[lower,upper]
const near=(h,a,b)=>abs(h-a)<abs(h-b)?a:b
const base=h=>near(h,near(h,first,entry),third)
const edge=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*C)
const step=(s,n)=>min(1,max(0,ceil(s*n-1e-7)/n))
function stairs(u,t,h){
   if(u<start)return base(h)
   if(u>=end)return near(h,lower,upper)
   const out=t<1.44,s=out?(u-start)/run:(end-u)/run
   const a=(out?first:lower)+(lower-first)*step(s,treads[0])
   const b=(out?entry:upper)+(upper-entry)*step(s,treads[1])
   return near(h,a,b)
}
// The surveyed sidewalk dips along the west side of the restored
// stairs. A short piecewise granite sill spans the cut in the sidewalk.
const apron=x=>min(1,x)*.021-.009
function walk(x,z,y=entry+1.655){
   const u=abs(x),t=abs(z-center)
   if(z< -27.36){
      if(u>7.86||z<= -36.02)return
      return z<= -35.48?apron(x):entry*step((z+35.19)/7.83,26)
   }
   if(z< -22.17)return u<8.62?entry:null
   if(u>back+.03||z>9.96)return
   const h=y-1.655
   return t<3.858&&u>=start?stairs(u,t,h):base(h)
}
function block(x,z,y=entry+1.655){
   const u=abs(x),t=abs(z-center),h=y-1.655
   if(u>38.812||z>28.521||z< -35.5)return false
   if(u>gardenStart-.121&&u<gardenEnd+.123&&abs(z-borderZ)<.118)return true
   if(abs(u-gardenEnd)<.117&&z>borderZ&&z<borderZ+4.069)return true
   if(z< -27.36){
      if(u>19.327&&z> -28.642)return true
      if(u>8.791)return false
      return u>7.534&&z> -35.337||z>= -27.891&&min(abs(u-2.41),abs(u-7.23))<1.096
   }
   if(z< -22.693&&u>8.734)return u>19.327
   if(z>13.943)return z<19.868&&u>19.323||abs(x-.25)<8.987
   if(u>back-.22)return true
   const b=base(h)
   if(z< -20.786){
      if(abs(h-entry)>.587||u>7.967)return true
      if(z< -25.638&&min(abs(u-2.41),abs(u-7.23))<1.096)return true
      if(z>= -23.166)return u>6.074||abs(u-4.82*round(u/4.82))>.937
      return false
   }
   if(u>wall-.439){
      if(t>=3.231)return true
      const f=stairs(u,t,h)
      if(abs(h-f)>.584)return true
      if(u>start-.257&&u<end+.32){
         if(abs(t-1.44)<.255)return true
         if(u<start&&((b===first&&t>1.44)||(b===third&&t<1.44)))return true
      }
      if(u>wall+.857)return false
   }
   const q=edge(u,t)
   if(t>wall+.867){
      if(b===third)return u>3.092||t>12.23
      if(z>center)return b!==entry||u>3.27||z>9.166
      if(b!==entry)return true
      return u>6.927||t<wall+1.577&&u>3.323
   }
   if(b===first){
      if(hypot(max(u,t)-well-.133,min(u,t)-1.942)<.631)return true
   }else if(q<(b===entry?well+.337:gallery+.331))return true
   // Only the cardinal bays continue to the stair halls and vestibules.
   if(q<wall-.697)return false
   if(q>max(u,t)+.004)return true
   const side=u>t,v=side?t:u
   if(!side&&b===first)return true
   if(b===third)return abs(v-2.136*round(v/2.136))>.629||v>2.759
   return v>(b===entry?1.483:1.644)
}
function prepareView(g,eye,o){
   const d=g.userData
   if(!d.tweedPartition)return
   if(!d.tweedSections){
      d.tweedSections=[[],[],[],[]]
      for(const child of g.children){
         const section=child.material?.userData?.tweed
         if(section)d.tweedSections[section].push(child)
         else if(child.name?.startsWith('Tweed '))d.tweedSections[1].push(child)
      }
   }
   const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y
   const inside=abs(x)<19.889&&z> -22.91&&z<10.167&&y<21.571
   const porch=z< -21&&z> -89&&abs(x)<12.517+(-z-21)*.991&&y<18.677
   const show=inside?2:porch?1:0
   if(d.tweedVisible===show)return
   d.tweedVisible=show
   for(let i=1;i<=2;i++)for(const child of d.tweedSections[i])child.visible=show>=i
   for(const child of d.tweedSections[3])child.visible=!show
}
const plan={center,wall,half,span,first,entry,third,fourth,ceiling,well,gallery,start,end,run,back,lower,upper,treads,levels,landings,turn,edge,stairs}

// Build one side of the octagon at a time. Positive local z points
// into the lightwell, including on the four diagonal faces.
function bay(f,j,fn,r=wall){
   const a=j*turn
   f.G(r*sin(a),0,center+r*cos(a),pi+a,fn)
}
function face(f,r,y,R,Y,mat){
   f.net(1,1,(a,b)=>{
      const d=r+(R-r)*b
      return [(a*2-1)*d*span,y+b*(Y-y),wall-d]
   },mat)
}
function octBand(f,r,R,y,h,mat){
   face(f,r,y,r,y+h,mat)
   face(f,r,y+h,R,y+h,mat)
   face(f,R,y,r,y,mat)
   face(f,R,y+h,R,y,mat)
}
function floor(f,r,Y,h,cap,sill){
   face(f,r,Y,wall,Y,cap)
   face(f,wall,Y-h,r,Y-h,sill)
   if(r>0)face(f,r,Y-h,r,Y,sill)
}
function sphereLight(f,x,y,z,d){
   const {orb,B,P,m}=f
   orb(x,y,z,d,d*1.08,d,m.lamp)
   B(x,y-d*.859,z,d*.942,d*.398,d*.943,m.bronze)
   P(x,y,z,6.27*d,6.27*d,m.halo)
   P(x,y,z,6.27*d,6.27*d,m.halo,H)
}
function pendant(f,x,y,z,length,n=6){
   const {m,R,orb,lathe,G}=f
   G(x,y,z,0,()=>{
      R(0,.17,0,0,length,0,.019,m.bronze)
      lathe(0,0,0,[[-.357,.024],[-.317,.074],[-.213,.071],[-.166,.125],[-.089,.129],[.046,.071],[.157,.063],[.222,.123],[.323,.047],[.398,.041]],m.bronze,9)
      lathe(0,0,length,[[-.129,.034],[-.094,.123],[-.039,.149],[.01,.197]],m.gold,12)
      for(let i=0;i<n;i++)G(0,0,0,2*pi*i/n,()=>{
         R(.051,-.098,0,.302,-.176,0,.016,m.gold,5)
         R(.302,-.176,0,.446,-.037,0,.018,m.bronze,5)
         R(.446,-.037,0,.455,.077,0,.022,m.bronze,5)
         sphereLight(f,.455,.166,0,.117)
      })
      orb(0,-.334,0,.045,.059,.045,m.gold)
   })
}
// Curved texture coordinates preserve the voussoir spacing around the
// arch. The jamb and extrados have their own depths and cast shadows.
function bricks(f,x,y,z,r,h,w,n=21){
   const {m,net}=f
   net(n,1,(u,v)=>{
      const a=pi*(1-u),o=w*v
      return [x+(r+o)*cos(a),y+(h+o)*sin(a),z,(2+1020*u)/1024,1-(350-92*v)/768]
   },m.paint)
}
function moulding(f,x,y,z,r,h,w,d,count=19){
   const {m,arc}=f
   arc(x,y,z,r+w*.5,h+w*.5,w,d,m.brick,count)
   bricks(f,x,y,z+d*.5+.006,r,h,w,count)
   arc(x,y,z+d*.5,r-.021,h-.021,.067,.048,m.ivory,count)
}
function board(f,x,y,z,w,h,deep=false){
   const {m,plate,strip,B}=f
   B(x,y,z,w,h,.126,deep?m.dark:m.oak)
   for(let s of both){
      const q=x+s*w*.242,a=w*.406
      B(q,y,z+.077,a,h*.949,.047,m.dark)
      for(let j of [0,1]){
         const b=y+(j?.182:-.277)*h,d=(j?.507:.306)*h
         B(q,b,z+.118,a*.882,d,.033,m.oak)
         strip(q,b,z+.132,a*.89,d,.052,m.dark,.043)
         B(q,b,z+.146,a*.639,d*.751,.035,m.dark)
         strip(q,b,z+.171,a*.664,d*.773,.026,m.oak,.024)
      }
      B(x+s*.087,y-.206,z+.171,.064,.279,.04,m.bronze)
      B(x+s*.087,y-.206,z+.21,.051,.186,.082,m.gold)
   }
   strip(x,y,z+.073,w,h,.158,m.dark,.113)
   strip(x,y,z+.14,w+.133,h+.13,.057,m.oak,.036)
}
function marbleDoor(f,x,y,z,width,height){
   const {m,B,strip}=f
   f.G(x,y,z,0,()=>{
      board(f,0,height*.5,0,width,height)
      strip(0,height*.5,-.034,width+.326,height+.36,.31,m.light,.273)
      B(0,height+.193,.058,width+.71,.113,.359,m.cornice)
      B(0,height+.276,.066,width+.865,.074,.399,m.ivory)
   })
}
function bench(f,x,y,z,w){
   const {m,B,P,shadow}=f
   shadow(x,y+.012,z,w*1.272,.872)
   for(let l of both){
      B(x+l*w*.381,y+.204,z,.107,.379,.317,m.dark)
      B(x+l*w*.381,y+.046,z,.149,.078,.362,m.dark)
      B(x+l*w*.381,y+.677,z-.192,.051,.485,.074,m.dark,0,-.077)
   }
   for(let j=-1;j<=1;j++){
      B(x,y+.429,z+.139*j,w,.074,.129,m.oak)
      B(x,y+.764+j*.12,z-.176-.011*j,w,.107,.06,m.dark,0,-.077)
   }
   B(x,y+.362,z+.158,w-.112,.132,.056,m.dark)
}
function sconce(f,x,y,z){
   const {m,B,R,orb}=f
   B(x,y,z,.166,.589,.094,m.bronze)
   orb(x,y+.173,z+.081,.083,.106,.064,m.gold)
   for(let s of both){
      R(x,y-.058,z+.053,x+s*.152,y-.17,z+.192,.018,m.bronze)
      R(x+s*.152,y-.17,z+.192,x+s*.218,y+.078,z+.317,.016,m.gold)
      sphereLight(f,x+s*.218,y+.181,z+.317,.091)
   }
}
function pedestal(f,x,y,z,r,h,high=false){
   const {m,B,C,lathe,leaf,orb,plate,shadow}=f
   const c=high?m.granite:m.light,a=high?m.base:m.cornice
   shadow(x,y+.01,z,r*6.22,r*6.21)
   B(x,y+r*.404,z,r*2.684,r*.819,r*2.684,a)
   if(high){
      B(x,y+r*1.067,z,r*2.416,r*.639,r*2.416,c)
      B(x,y+r*1.547,z,r*2.644,r*.319,r*2.644,c)
   }
   const b=y+r*(high?1.54:.723),t=y+h
   lathe(x,z,0,[[b,r*1.31],[b+.066,r*1.31],[b+.121,r*1.099],[b+.179,r*1.143],[b+.22,r],[t-r*2.415,r*.934],[t-r*2.257,r*1.051],[t-r*2.126,r*.981],[t-r*.513,r*1.33]],c,C?8:12)
   B(x,t-r*.341,z,r*2.823,r*.693,r*2.823,a)
   B(x,t-r*.113,z,r*3.013,r*.245,r*3.013,c)
   for(let i=0;i<(high?4:8);i++){
      const angle=(i+.5)*pi/(high?2:4),d=r*(high?1.016:.971)
      leaf(x+sin(angle)*d,t-2.154*r,z+cos(angle)*d,r*1.117,r*1.346,r*.776,angle,c)
      if(!high||sin(angle)>.687)orb(x+sin(angle)*r*1.333,t-r*1.119,z+cos(angle)*r*1.333,r*.264,r*.36,r*.264,a,0,true)
   }
}
function baluster(f,x,y,z,h,rich=true){
   const {m,C,lathe,B}=f
   const p=rich?[[0,.078],[.119,.074],[.172,.051],[.302,.091],[.429,.088],[.52,.056],[.757,.033],[.813,.056],[1,.071]]:
      [[0,.048],[.202,.051],[.29,.036],[.823,.029],[.914,.047],[1,.041]]
   lathe(x,z,y,p.map(([v,r])=>[v*h,r]),m.light,rich&&!C?8:4)
   if(rich&&!C)B(x,y+.025,z,.16,.069,.16,m.plaster)
}
function parapet(f,r,y,tall){
   const {B,P,m,C}=f,a=r+.083,z=wall-a,b=a*span
   octBand(f,r-.043,r+.246,y,.111,m.cornice)
   octBand(f,r-.036,r+.247,y+.111,.033,m.ivory)
   const n=tall?20:13
   for(let i=1;i<n;i++)baluster(f,(2*i/n-1)*b,y+.144,z,.749,tall)
   B(-b,y+.537,z,.248,1.047,.247,m.light)
   B(-b,y+.921,z,.296,.073,.284,m.cornice)
   octBand(f,r-.045,r+.208,y+.885,.083,m.plaster)
   octBand(f,r-.068,r+.229,y+.968,.068,tall?m.light:m.dark)
   octBand(f,r-.037,r+.217,y+1.036,.035,tall?m.cornice:m.oak)
   if(!tall){
      // The lower handrail has a fitted buff guard inside its ironwork.
      B(0,y+.465,z-.092,b*2,.684,.023,m.amber)
      B(0,y+.826,z-.101,b*2,.043,.033,m.bronze)
   }
}
function archway(f,r,spring,rise,Y,H,brick){
   const {B,G,m,P,net,opening,arc}=f,d=.638,col=brick?m.brick:m.plaster
   const w=half-r
   for(let s of both)B(s*(half+r)*.5,(H+Y)*.5,-d*.5,w,H-Y,d,col)
   opening(0,spring,0,r,rise,H,col)
   opening(0,spring,-d,r,rise,H,col)
   net(20,1,(u,v)=>[r*cos(u*pi),spring+rise*sin(u*pi),-d*v],col)
   for(let s of both){
      B(s*(r+.019),(Y+spring)*.5,-d*.467,.077,spring-Y,d+.126,m.stone)
      B(s*(r+.057),spring,-d*.496,.29,.159,d+.194,m.granite)
      B(s*(r+.083),Y+.191,-d*.49,.324,.383,d+.142,m.granite)
   }
   for(let e of [0,1])G(0,0,-d*e,pi*e,()=>{
      if(brick)moulding(f,0,spring,.025,r,rise,.287,.082,25)
      else arc(0,spring,.043,r+.063,rise+.075,.168,.144,m.light)
   })
}
function pier(f,x,y,z,h,wide=false){
   const {m,B,P,plate,strip}=f
   const w=wide?.974:.671
   B(x,y+h*.5,z,w,h,.189,m.plaster)
   B(x,y+.216,z+.051,w+.143,.431,.291,m.stone)
   B(x,y+.481,z+.084,w+.089,.094,.268,m.light)
   B(x,y+.602,z+.069,w+.072,.116,.218,m.cornice)
   B(x,y+h-.409,z+.052,w+.104,.223,.296,m.cornice)
   B(x,y+h-.223,z+.087,w+.251,.155,.367,m.light)
   B(x,y+h-.123,z+.117,w+.34,.101,.463,m.plaster)
   strip(x,y+h*.551,z+.106,w-.146,h-1.751,.046,m.ivory,.043)
   for(let j=0;j<3;j++){
      const v=y+h*.551+(j-1)*(h-1.924)/3
      plate(j===1?'flower':'acanthus',x,v,z+.115,w-.246,min(j===1?w-.224:1.227,(h-2.191)/3))
   }
}
function firstBay(f,j){
   const {m,P,B,plate}=f
   floor(f,0,first,.1,m.floor,m.granite)
   if(j===2||j===6){
      archway(f,1.969,first+2.637,.717,first,entry-.386,false)
      for(let s of both)pier(f,s*2.757,first,.003,entry-.386-first)
   }else{
      P(0,(entry+first-.386)*.5,0,half*2,entry-.386-first,m.plaster)
      B(0,first+.792,.047,half*2,1.579,.132,m.amber)
      B(0,first+1.579,.129,half*2,.139,.094,m.cornice)
      B(0,first+.184,.111,half*2,.376,.195,m.stone)
      if(j%2){
         for(let s of both)pier(f,s*2.719,first,.013,entry-.386-first)
         sconce(f,0,first+2.423,.044)
         for(let s of both)bench(f,s*1.131,first,.348,1.887)
      }else marbleDoor(f,0,first,.14,2.28,3.307)
   }
   octBand(f,wall-.323,wall,entry-.631,.196,m.cornice)
   octBand(f,wall-.467,wall,entry-.477,.087,m.ivory)
   const r=well+.133
   pedestal(f,-r*span,first,wall-r,.236,entry-first-.381)
   for(let q of both)plate('panel',q*1.167,entry-.397,wall-6.384,1.793,2.688,0,H)
}
function entranceBay(f,j){
   const {m,B,P,G,net,plate,wire,fan,arc,strip}=f
   floor(f,well,entry,.386,m.floor,m.plaster)
   octBand(f,well-.174,well+.175,entry-.357,.103,m.cornice)
   octBand(f,well-.192,well+.137,entry-.257,.069,m.ivory)
   octBand(f,well-.109,well+.045,entry-.169,.076,m.light)
   parapet(f,well,entry,false)
   if(j%2===0){
      const spring=entry+2.936,r=1.774
      archway(f,r,spring,1.745,entry,third-.398,true)
      for(let s of both){
         B(s*2.719,entry+.171,.097,1.576,.341,.212,m.granite)
         for(let l of [0,1,2,3]){
            const y=spring-.136+l*.137
            if(l===0||l===3)B(s*2.787,y,.024,1.47,.071,.071,m.red)
         }
         B(s*(r+.111),entry+1.327,.137,.311,2.258,.218,m.granite)
         B(s*(r+.217),entry+2.758,.12,.546,.193,.246,m.base)
      }
      plate('frieze',0,third-.883,.034,half*2-.06,.671)
      for(let t of [-1,1])B(0,third-.883+t*.397,.041,half*2-.077,.068,.103,m.red)
   }else{
      const height=third-entry-.398
      P(0,entry+height*.5,0,half*2,height,m.plaster)
      B(0,entry+.186,.126,half*2,.38,.261,m.granite)
      B(0,entry+.423,.13,half*2,.094,.217,m.cornice)
      for(let s of both){
         pier(f,2.413*s,entry,.062,height,true)
         strip(1.401*s,entry+2.708,.049,.61,3.97,.078,m.ivory,.079)
         B(s*3.143,entry+2.606,.042,.308,4.033,.127,m.cornice)
      }
      B(0,entry+2.119,.066,2.022,3.327,.216,m.stone)
      B(0,entry+2.21,.193,1.784,2.926,.079,m.ivory)
      for(let s of both){
         B(s*.978,entry+2.409,.226,.285,3.389,.166,m.light)
         B(s*.978,entry+3.939,.266,.406,.282,.241,m.cornice)
         boardPost(f,s*.978,entry+.804,.311)
      }
      fan(0,entry+2.776,.246,.669,.587,m.recess)
      P(0,entry+1.854,.249,1.336,1.85,m.recess)
      arc(0,entry+2.776,.303,.696,.638,.144,.161,m.light)
      plate('grille',0,entry+2.039,.261,1.047,1.709)
      B(0,entry+3.924,.278,2.577,.158,.358,m.cornice)
      B(0,entry+4.054,.337,2.819,.117,.404,m.ivory)
      B(0,entry+.811,.317,2.357,.146,.292,m.ivory)
      net(2,1,(a,b)=>[(a*2-1)*1.31,entry+4.11+.62*(1-abs(2*a-1))*b,.251],m.plaster)
      for(let s of both)wire(s*1.426,entry+4.121,0,entry+4.805,.345,.124,m.light,.381)
      plate('flower',0,entry+4.321,.289,.402,.402)
      for(let s of both)plate('medal',s*1.407,entry+4.965,.084,.543,.543)
      octBand(f,wall-.317,wall,third-.689,.211,m.cornice)
   }
   // Small consoles, recessed ceiling panels and moulded drips under
   // the upper balcony. Every edge shares the exact circumferential cut.
   octBand(f,wall-.23,wall,third-.528,.141,m.ivory)
   for(let s of both){
      plate('panel',s*1.414,third-.407,wall-7.44,2.331,1.493,0,H,pi*.5)
      B(s*2.667,third-.551,.587,.282,.281,.861,m.plaster)
      B(s*2.667,third-.681,.38,.195,.331,.441,m.cornice)
   }
}
function boardPost(f,x,y,z){
   const {m,B}=f
   B(x,y,z,.413,.214,.178,m.plaster)
   B(x,y+.132,z,.307,.075,.139,m.cornice)
}
function triple(f,y,Y,open,high){
   const {m,B,P,G,plate,opening,net,arc}=f
   const w=2.136,r=.849,d=.549,spring=y+(high?2.343:2.763)
   const top=Y-(high?.322:.392)
   for(let i=-1;i<=1;i++){
      const x=w*i
      opening(x,spring,0,r,r*.893,top,m.brick,12)
      net(12,1,(u,v)=>[x+r*cos(pi*u),spring+.893*r*sin(pi*u),-.624*v],m.brick)
      moulding(f,x,spring,.019,r,r*.893,.218,.112,17)
      if(open){
         opening(x,spring,-d,r,r*.893,top,m.brick,12)
         if(high){
            B(x,y+.112,-.231,w,.223,.21,m.granite)
            B(x,y+.939,-.192,w,.097,.132,m.granite)
            for(let l=0;l<4;l++){
               const u=x-.69+l*.46
               B(u,y+.519,-.151,.036,.781,.041,m.light)
            }
            for(let l=0;l<3;l++){
               const u=x-.69+l*.46
               for(let a of [0,1])f.wire(u,y+.171+.698*a,u+.46,y+.869-.698*a,-.189,.032,m.light)
            }
         }
      }else if(!high)bench(f,x,y,.188,1.417)
   }
   for(let s of both){
      const v=half-w-r
      B(s*w*.5,(top+spring)*.5,-d*.5,w-2*r,top-spring,d,m.brick)
      B(s*(half-v*.5),(top+y)*.5,-d*.5,v,top-y,d,m.brick)
      B(s*(half-v*.5),spring,-.16,v+.131,.147,.796,m.granite)
   }
   if(!open){
      P(0,(spring+y)*.5,-.632,half*2+.081,spring-y,m.brick)
      for(let i=-1;i<=1;i++)f.fan(i*w,spring,-.632,r,r*.893,m.brick,12)
   }
   for(let j=-1.5;j<=1.5;j++){
      const x=w*j
      pedestal(f,x,y,.119,.175,spring-y,true)
      if(open)B(x,(spring+y)*.5,-.227,.314,spring-y,.597,m.granite)
      B(x,spring-.043,.113,.58,.12,.61,m.granite)
   }
   if(open&&high){
      B(0,(y+top)*.5,-4.531,8.21,top-y,.094,m.recess)
      B(0,y-.176,-2.276,8.043,.357,4.576,m.stone)
      B(0,top-.041,-2.319,8.19,.094,4.663,m.cornice)
      for(let s of both)B(s*3.962,(top+y)*.5,-2.29,.134,top-y,4.731,m.cornice)
      P(0,y+1.964,-4.452,4.721,2.179,m.cream)
      for(let s=-2;s<=2;s++)B(s*.816,y+1.954,-4.399,.087,2.313,.084,m.granite)
      B(0,y+1.793,-4.313,4.87,.088,.098,m.iron)
   }
}
function upperBay(f,j){
   const {P,B,G,m,plate,arc,fan}=f
   floor(f,gallery,third,.398,m.floor,m.plaster)
   octBand(f,gallery-.125,gallery+.146,third-.354,.134,m.cornice)
   octBand(f,gallery-.187,gallery+.122,third-.219,.071,m.ivory)
   octBand(f,gallery-.116,gallery+.177,third-.138,.091,m.light)
   parapet(f,gallery,third,true)
   triple(f,third,fourth,j%2===0,false)
   triple(f,fourth,19.906,j%2===0,true)
   // Two courses of patterned brick bind the lower and upper arcades.
   P(0,fourth-.196,0,half*2,.392,m.brick)
   plate('frieze',0,fourth-.522,.119,2*half-.085,.633)
   octBand(f,wall-.142,wall,fourth-.939,.121,m.red)
   octBand(f,wall-.194,wall,fourth-.203,.193,m.granite)
   octBand(f,wall-.117,wall,fourth-.011,.05,m.stone)
   octBand(f,wall-.277,wall,19.361,.253,m.granite)
   P(0,20.524,0,half*2,1.88,m.brick)
   for(let i=-1;i<=1;i++){
      const u=i*2.103,y=19.857
      P(u,19.737,.031,1.453,.253,m.blue)
      fan(u,y,.031,.726,.606,m.blue,10)
      moulding(f,u,y,.078,.79,.669,.183,.073,13)
      arc(u,y,.1,.738,.621,.085,.056,m.plaster,13)
   }
   for(let j=0;j<21;j++){
      const x=(j-10)*.324
      B(x,19.287,.072,.168,.197,.121,m.red)
      B(x,19.213,.043,.116,.138,.113,m.red)
   }
   plate('red',0,21.006,.033,half*2-.043,.529)
   octBand(f,wall-.166,wall,20.693,.076,m.blue)
   octBand(f,wall-.239,wall,21.261,.154,m.red)
   octBand(f,wall-.364,wall,21.339,.087,m.blue)
}
function laylight(f,j){
   const {m,B,R,P,G,net}=f
   const y=ceiling,r=2.21,R0=7.411
   face(f,R0,y,wall,y,m.red)
   face(f,0,y,r,y,m.cream)
   for(let q of [r,R0,R0+.079,R0+.369])octBand(f,q-.034,q+.034,y-.147,.164,m.iron)
   for(let i=0;i<3;i++){
      net(1,1,(u,v)=>{
         const t=r+(R0-r)*v
         return [t*span*((u+i)*2/3-1),y,wall-t,u,v]
      },m.opal)
      const a=span*(i*2/3-1)
      R(r*a,y-.061,wall-r,R0*a,y-.061,wall-R0,i?.036:.059,m.iron,6)
      if(i===0)R(r*a,y-.116,wall-r,R0*a,y-.116,wall-R0,.013,m.bronze,5)
   }
   if(j<4)B(0,y-.071,wall,4.425,.123,.069,m.cornice,pi*.5)
}
function monitor(site,stage){
   const {k,mid,hi,m,box:B,group:G,plane:P,rod:R}=site
   const f=window.CityHallRotunda.atelier(k,m),r=7.699
   const zinc=0x90918c,cap=0xe2ded4,lead=0x515451,skylight=0x748590
   for(let j=0;j<8;j++)stage(function tweedSkylight(){
      bay(f,j,()=>{
         if(hi){
            // Fill the square outside the octagon at the roof corners.
            if(j%2){
               const point=wall*(Math.SQRT2-1)
               f.net(1,1,(u,v)=>[(2*u-1)*half*(1-v),21.137,-point*v],zinc)
            }
            face(f,wall,21.133,wall,21.572,cap)
         }
         face(f,wall,21.554,r,21.798,cap)
         face(f,r,21.795,r,23.714,mid?m.glass:skylight)
         face(f,r+.381,23.677,r-.499,24.069,zinc)
         face(f,r+.381,23.614,r+.381,23.679,lead)
         face(f,r+.381,23.616,r,23.61,cap)
         face(f,r-.497,24.063,r-.497,24.202,lead)
         face(f,r-.498,24.201,1.627,25.838,mid?m.glass:skylight)
         face(f,1.627,25.838,0,25.931,zinc)
         if(mid){
            const h=r*span
            B(0,21.91,wall-r-.016,h*2,.339,.193,cap)
            B(0,23.392,wall-r-.022,h*2,.441,.239,cap)
            B(0,23.589,wall-r-.063,h*2,.107,.354,cap)
            for(let i=0;i<=4;i++){
               const x=(i/2-1)*h
               B(x,22.644,wall-r-.029,i===0||i===4?.288:.229,1.758,.238,cap)
               if(i<4&&hi){
                  B(x+h*.25,22.644,wall-r-.041,.043,1.347,.062,lead)
                  B(x+h*.25,22.841,wall-r-.032,h*.487,.043,.062,lead)
               }
            }
            for(let i=0;i<6;i++){
               const a=(i/3-1)*span
               R(a*(r-.489),24.237,wall-r+.488,a*1.627,25.874,wall-1.627,i?.029:.057,zinc,5)
            }
            for(let t of [.343,.637])face(f,1.627+t*5.575,25.871-1.637*t,1.671+t*5.575,25.847-1.637*t,lead)
         }
      })
   })
}
function roof(site,stage){
   const {k,m,mid,hi,box:B,group:G}=site
   const f=window.CityHallRotunda.atelier(k,m)
   const zinc=0xaaaaa4,metal=0x777a77,cap=0xd9d6cd
   function hip(x,z,w,d,h,Y=21.172){
      const e=min(w,d),R=e*.5
      G(x,Y,z,0,()=>{
         for(let q of both){
            const width=t=>w-e*t,depth=t=>d-e*t
            f.net(1,1,(u,t)=>[(u-.5)*width(t),h*t,q*depth(t)*.5],zinc)
            f.net(1,1,(u,t)=>[q*width(t)*.5,h*t,(u-.5)*depth(t)],zinc)
            if(hi){
               const angle=atan2(h,R),W=hypot(h,R)
               const a=ceil(w/.79),b=ceil(d/.883)
               for(let i=1;i<a;i++){
                  const u=w*(i/a-.5),l=min(1,(w*.5-abs(u))/R)
                  B(u,h*l*.5+.021,q*(d*.5-R*l*.5),.031,.046,l*W,metal,0,q*angle)
               }
               for(let i=1;i<b;i++){
                  const v=d*(i/b-.5),l=min(1,(d*.5-abs(v))/R)
                  B(q*(w*.5-R*l*.5),h*l*.5+.021,v,l*W,.046,.031,metal,0,0,-q*angle)
               }
               for(let j of both)f.R(w*.5*q,.036,d*.5*j,(w-e)*.5*q,h+.039,(d-e)*.5*j,.048,cap,6)
            }
         }
         B(0,h+.023,0,w-e+.143,.099,d-e+.143,cap)
      })
   }
   for(let s of both)stage(function courthouseRoof(){
      hip(s*29.04,-4.29,17.166,45.552,2.141)
      if(!mid)return
      hip(s*13.37,-17.693,10.138,7.856,1.242)
      hip(s*13.37,9.279,10.138,6.758,1.221)
      G(s*13.663,21.149,center,0,()=>{
         B(0,.418,0,6.128,.834,8.352,zinc)
         B(0,.902,0,6.351,.184,8.556,metal)
         for(let j=-1;j<=1;j++)B(0,.979,j*2.348,5.66,.114,2.118,m.glass)
         for(let j=-3;j<=3;j++)B(.871*j,1.069,0,.063,.057,7.032,cap)
         for(let q of both)for(let i=-3;i<=3;i++)B(3.071*q,.396,i,.051,.479,.533,metal)
      })
   })
   stage(function courthouseSouthRoof(){hip(.25,21.01,15.916,12.711,2.067)})
}
function shell(site){
   const {m,box:B}=site
   // Keep the survey outline and existing flanking pavilions. Only the
   // Chambers vestibule, central lightwell and paired stair halls are cut.
   const marble=m.chalk
   const shellBox=(a,b,c,d,y,Y,color)=>B((a+c)*.5,(y+Y)*.5,(b+d)*.5,c-a,Y-y,d-b,color)
   const L=19.81
   for(let s of both){
      const spanX=(a,b)=>s<0?[-b,-a]:[a,b]
      function fill(a,b,t,v,y,Y,color){
         const [x,X]=spanX(a,b)
         shellBox(x,t,X,v,y,Y,color)
      }
      fill(8.293,L,-22.405,center-4.069,-.218,21.136,marble)
      fill(8.312,L,-22.454,center-4.054,-.227,4.315,m.ashlar)
      fill(8.10,L,center+4.085,13.725,-.216,21.137,marble)
      fill(8.12,L,center+4.047,13.812,-.239,4.315,m.ashlar)
      fill(wall,L,center-4.063,center+4.083,20.762,21.129,marble)
      fill(19.476,L,center-4.114,center+4.119,-.241,21.132,marble)
   }
   shellBox(-8.299,-22.405,8.299,center-wall,-.213,4.156,m.ashlar)
   function hallOver(t,v,w,y,Y,north){
      shellBox(-w,t,w,v,y,10.623,marble)
      shellBox(-w,t,w,v,19.667,Y,marble)
      for(let s of both)B(s*(w+4.093)*.5,15.149,(v+t)*.5,w-4.093,9.072,v-t-.021,marble)
      if(north)shellBox(-4.096,t,4.096,center-wall-4.671,10.619,19.671,marble)
   }
   hallOver(-22.405,center-wall,8.305,10.528,21.128,true)
   shellBox(-8.299,center+wall+.006,8.299,13.725,-.212,4.16,m.ashlar)
   shellBox(-8.119,9.863,8.119,13.725,4.13,21.131,marble)
   hallOver(center+wall,9.874,8.14,10.58,21.13,false)
   for(let s of both){
      B(8.386*s,20.846,-17.191,.35,.583,10.425,marble)
      B(8.299*s,20.841,9.347,.506,.582,8.671,marble)
   }
}
function doors(f,ext){
   const {m,B,P,G,R,plate,net,opening,wire,arc,fan,strip}=f
   const outer=-10.585,inner=-10.057,r=1.43,h=entry+4.256,Y=10.529
   const trim=ext.chalk,sill=ext.ashlar
   for(let sign of both){
      for(let e of [0,1]){
         const u=e?7.287:2.41,w=e?2.079:1.96
         B(u*sign,(entry+Y)*.5,(outer+inner)*.5,w,Y-entry,inner-outer,trim)
         B(u*sign,(entry+Y)*.5,inner+.016,w-.005,Y-entry,.082,m.plaster)
         B(u*sign,(entry+h)*.5,outer-.147,.547,h-entry,.341,trim)
         B(u*sign,entry+.31,outer-.168,.788,.618,.391,sill)
         B(u*sign,h-.309,outer-.174,.803,.557,.462,sill)
         B(u*sign,h-.639,outer-.15,.709,.103,.416,trim)
         pier(f,u*sign,entry,inner+.093,Y-entry)
         if(!e)sconce(f,u*sign,entry+2.786,inner+.382)
      }
   }
   for(let i=-1;i<=1;i++){
      const x=i*4.82
      G(x,0,outer,pi,()=>{
         opening(0,h,0,r,r,Y,trim)
         arc(0,h,.119,r+.084,r+.084,.188,.301,sill)
         arc(0,h,.245,r+.224,r+.222,.096,.167,trim)
         B(0,h+r+.182,.27,.331,.402,.297,sill)
         B(0,h+r+.369,.305,.449,.103,.318,trim)
         for(let s of both){
            B(s*(r+.103),(h+entry)*.5,.121,.172,h-entry,.273,sill)
            B(s*(r+.139),h,.185,.404,.193,.346,trim)
         }
      })
      opening(x,h,inner,r,r,Y,m.plaster)
      arc(x,h,inner+.117,r+.061,r+.063,.164,.288,m.light)
      net(20,1,(a,b)=>[x+r*cos(a*pi),h+r*sin(a*pi),outer+(inner-outer)*b],m.stone)
      const z=outer+.218,lintel=entry+3.548
      B(x,lintel,z,2*r,.189,.177,m.dark)
      B(x,lintel+.151,z,2*r,.111,.219,m.bronze)
      B(x,h-.104,z,2*r,.204,.253,m.dark)
      B(x,(h+lintel)*.5,z,2*r,h-lintel-.013,.121,m.blue)
      for(let j=-3;j<=3;j++)B(x+j*.372,(h+lintel)*.5,z,.067,h-lintel,.182,m.oak)
      for(let s of both){
         B(x+s*(r-.048),entry+1.841,z,.116,3.688,.324,m.oak)
         B(x,lintel+.017,z+.11*s,2*r-.097,.046,.049,m.gold)
         B(x+s*(r-.08),entry+1.867,inner,.119,3.73,.118,m.dark)
         G(x+s*(r-.108),0,inner-.047,-H,()=>{
            const w=1.259
            B(w*.5,entry+1.734,0,w,3.467,.129,m.dark)
            for(let a of both)G(w*.5,entry,0,a===1?0:pi,()=>{
               strip(0,1.742,.087,w-.151,3.297,.064,m.oak,.123)
               for(let j=0;j<3;j++){
                  const y=[.518,1.767,2.991][j],d=j===1?1.354:.568
                  B(0,y,.079,w-.312,d,.063,m.oak)
                  strip(0,y,.114,w-.424,d-.111,.044,m.dark,.062)
                  B(0,y,.128,w-.623,d-.217,.051,m.dark)
                  if(j===1){
                     B(0,y,.154,w-.734,d-.296,.018,m.oak)
                     B(0,y,.178,.267,.267,.044,m.dark,0,0,turn)
                  }
               }
               B(w*.348*a,1.178,.179,.075,.963,.057,m.bronze)
               B(w*.348*a,1.181,.243,.049,.795,.082,m.gold)
            })
         })
      }
      fan(x,h,z,r,r,m.blue)
      for(let s of both){
         arc(x,h,z+.054*s,r*.487,r*.487,.063,.067,m.bronze)
         arc(x,h,z+.066*s,r-.066,r-.066,.133,.094,m.dark)
         for(let j=1;j<=9;j++)wire(x,h,x+cos(j*pi*.1)*r,yFan(j),z+.057*s,.054,m.bronze)
      }
      function yFan(j){return h+sin(j*pi*.1)*r}
   }
}
// A gallery-level return behind each of the cardinal openings above
// the main doorway. The private rooms beyond the walnut doors stay shut.
function alcove(f){
   const {m,B,G,P,plate,strip,arc,fan}=f
   const Y=third,top=fourth-.395,h=top-Y,w=3.919,d=4.566
   B(0,Y-.055,-d*.5,w*2,.11,d,m.floor)
   B(0,top+.094,-d*.5,w*2,.193,d,m.plaster)
   B(0,Y+h*.5,-d-.012,w*2,h,.078,m.plaster)
   B(0,Y+.294,-d+.073,w*2,.594,.189,m.stone)
   B(0,Y+.687,-d+.126,w*2,.183,.163,m.light)
   marbleDoor(f,0,Y,-d+.166,2.268,3.184)
   for(let s of both){
      pier(f,s*2.927,Y,-d+.213,h)
      sconce(f,s*2.931,Y+2.217,-d+.436)
      G(w*s,Y,-d*.5,-s*H,()=>{
         B(0,h*.5,-.083,d+.133,h,.168,m.plaster)
         B(0,.177,.032,d,.36,.192,m.granite)
         B(0,1.466,.024,d,.071,.096,m.cornice)
         strip(0,2.582,.033,2.988,2.833,.089,m.ivory,.128)
         plate('acanthus',0,2.582,.079,1.188,2.343)
         bench(f,0,0,.357,2.563)
      })
   }
   B(0,top-.164,-d*.5,w*2-.349,.351,d-.283,m.cornice)
   B(0,top-.361,-d*.5,6.201,.092,d-.663,m.ivory)
   for(let j of [-1,0,1])plate('panel',2.092*j,top-.412,-d*.5,1.881,3.348,0,H)
   pendant(f,0,top-1.037,-d*.5,.641,5)
}
function foyer(f,north,ext){
   const {m,B,G,P,R,plate,strip}=f
   const w=north?7.563:3.617,d=north?10.286:4.693,roof=10.268
   B(0,entry-.192,-d*.5,2*w,.384,d,m.floor)
   B(0,roof+.132,-d*.5,2*w,.264,d,m.plaster)
   if(north){
      doors(f,ext)
      for(let s of both){
         const breadth=w-half
         B((half+.5*breadth)*s,(roof+entry)*.5,-.38,breadth,roof-entry,.829,m.plaster)
         B((half+.5*breadth)*s,entry+.256,-.848,breadth,.522,.157,m.stone)
         G(s*5.623,0,-.915,pi,()=>{
            strip(0,entry+2.343,.011,3.229,3.516,.106,m.light,.093)
            plate('panel',0,entry+2.35,.027,2.843,3.132)
            bench(f,0,entry,.345,2.735)
         })
      }
   }else{
      P(0,(roof+entry)*.5,-d,2*w,roof-entry,m.plaster)
      marbleDoor(f,0,entry,-d+.023,2.721,3.749)
      for(let s of both){
         pier(f,s*2.453,entry,-d+.015,roof-entry,true)
         sconce(f,s*2.431,entry+2.72,-d+.286)
      }
   }
   for(let s of both)G(w*s,0,-d*.5,-s*H,()=>{
      B(0,(entry+roof)*.5,-.108,d+.13,roof-entry,.219,m.plaster)
      B(0,entry+.93,.073,d,1.86,.162,m.amber)
      B(0,entry+.166,.117,d,.34,.206,m.stone)
      B(0,entry+1.847,.139,d,.097,.208,m.light)
      B(0,roof-.171,.113,d,.216,.277,m.cornice)
      B(0,roof-.047,.157,d,.124,.445,m.light)
      if(north){
         for(let j=-1;j<=1;j+=2){
            pier(f,3.117*j,entry,.201,roof-entry,true)
            sconce(f,j*3.117,entry+2.96,.453)
         }
         marbleDoor(f,0,entry,.167,2.783,3.866)
      }else sconce(f,0,entry+2.413,.233)
   })
   const n=north?3:1
   for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*4.82
      for(let j=0;j<(north?2:1);j++){
         const z=-2.627-j*4.27
         B(x,roof-.071,z,4.632,.143,4.199,m.cornice)
         B(x,roof-.142,z,4.517,.127,4.007,m.ivory)
         plate('panel',x,roof-.211,z,3.961,3.7,0,H)
      }
      pendant(f,x,entry+3.669,north?-5.121:-2.494,roof-entry-3.669,5)
   }
}
function newel(f,x,y,z,lamp=false){
   const {m,B,lathe,orb,G,P,R}=f
   B(x,y+.143,z,.283,.303,.282,m.cornice)
   B(x,y+.311,z,.244,.12,.237,m.ivory)
   B(x,y+.601,z,.167,.52,.175,m.light)
   for(let s of both){
      B(x+s*.087,y+.592,z,.032,.469,.078,m.cornice)
      B(x,y+.592,z+s*.089,.083,.469,.039,m.cornice)
   }
   B(x,y+.873,z,.227,.093,.224,m.cornice)
   B(x,y+.959,z,.256,.093,.252,m.plaster)
   B(x,y+1.034,z,.277,.064,.271,m.oak)
   if(lamp){
      lathe(x,z,y,[[1.054,.115],[1.093,.119],[1.141,.059],[1.218,.071],[1.267,.033],[1.632,.027],[1.687,.067],[1.721,.051],[1.783,.127]],m.bronze,9)
      B(x,y+1.196,z,.127,.026,.124,m.gold)
      sphereLight(f,x,y+1.886,z,.149)
   }else{
      lathe(x,z,y,[[1.034,.082],[1.084,.086],[1.133,.036]],m.bronze,8)
      orb(x,y+1.165,z,.064,.069,.064,m.gold)
   }
}
function castRail(f,Y,Z,z,n){
   const {m,B,wire}=f,d=(Z-Y)/n
   const a=start+.083,b=end-.088
   wire(a,Y+d*.386,b,Z+d*.386,z,.126,m.plaster,.117)
   wire(a,Y+.949+d*.355,b,Z+.949+d*.355,z,.117,m.light,.105)
   wire(a,Y+1.037+d*.333,b,Z+1.037+d*.333,z,.074,m.dark,.133)
   wire(a,Y+1.08+d*.333,b,Z+1.08+d*.333,z,.022,m.oak,.086)
   for(let i=1;i<n;i++){
      const t=i/n,y=Y+(Z-Y)*t
      baluster(f,a+(b-a)*t,y+d*.342,z,.932,false)
   }
}
function flight(f,n,q){
   const {m,B,plate,wire,C}=f
   const main=q===0,z=main?0:q*2.535,width=main?2.889:2.139
   const h=levels[n],mezz=landings[n],upper=levels[n+1]
   const direction=main?1:-1,N=treads[n],r=(mezz-h)/N,d=run/N
   const X=main?start:end,Y=main?h:mezz
   for(let i=0;i<N;i++){
      const x=X+direction*(i+.5)*d,y=Y+(i+1)*r
      B(x,y-r*.518-.046,z,d,r*1.037+.078,width,m.granite)
      B(x,y-.034,z,d,.068,width+.004,m.stone)
      B(x-direction*(d*.5-.015),y-.051,z,.029,.036,width-.017,m.dark)
      B(x-direction*(d*.5-.029),y-.012,z,.039,.017,width-.076,m.light)
   }
   const lo=main?h:upper,hi=mezz,bottom=main?1:-1
   const mid=(hi+lo)*.5,slope=atan2(hi-lo,run),hyp=hypot(run,hi-lo)
   const u=(start+end)*.5,angle=slope
   B(u,mid-.186,z,hyp,.313,width,m.cornice,0,0,angle)
   for(let s of both){
      wire(start,lo-.236,end,hi-.236,z+s*(width*.5-.016),.31,m.plaster,.087)
      wire(start,lo-.327,end,hi-.327,z+s*(width*.5-.032),.061,m.light,.137)
   }
   // Recessed rosettes on the soffits, visible from the return runs.
   const cells=C?4:6
   for(let i=0;i<cells;i++){
      const t=(i+.5)/cells
      const x=start+t*run+.364*sin(angle),y=lo+t*(hi-lo)-.364*cos(angle)
      // Local plate x follows the stair. Rotate around global z by
      // changing the orthogonal basis rather than stacking Euler angles.
      const a=hyp/cells*.465,b=width*.407
      f.net(1,1,(v,w)=>{
         const p=a*(2*v-1)
         return [x+p*cos(angle),y+p*sin(angle),z+(2*w-1)*b,(722+300*v)/1024,1-(354+412*w)/768]
      },m.paint)
   }
   if(main){
      for(let s of both)castRail(f,h,mezz,s*1.364,N)
   }else{
      castRail(f,upper,mezz,q*1.538,N)
      castRail(f,upper,mezz,q*3.524,N)
   }
}
function stairLanding(f,j){
   const {m,B,G,P,R,strip,plate}=f
   const y=levels[j],a=start-wall
   B((wall+start)*.5,y-.196,0,a,.392,7.571,m.floor)
   if(j>0){
      B((wall+start)*.5,y-.428,0,a,.091,7.553,m.plaster)
      for(let i=-1;i<=1;i++)plate('panel',(wall+start)*.5,y-.484,2.397*i,2.036,3.175,0,H,pi*.5)
   }
   for(let s of both){
      newel(f,start+.016,y,s*1.442,true)
      newel(f,start+.006,y,s*3.474)
      if(j===0){
         B(start+.054,(y+entry)*.5,s*2.536,.126,entry-y,2.159,m.plaster)
         B(start-.029,y+.208,s*2.561,.109,.422,2.098,m.stone)
         G(start-.048,0,s*2.526,-H,()=>plate('panel',0,y+1.83,.046,1.391,2.691))
      }
   }
   if(j===2){
      B(start,y+.106,0,.193,.219,2.867,m.stone)
      B(start,y+.957,0,.171,.117,2.859,m.ivory)
      B(start,y+1.045,0,.182,.081,2.878,m.dark)
      for(let i=-5;i<=5;i++)baluster(f,start,y+.212,i*.237,.693,true)
   }else{
      const lift=landings[j],d=back-end
      B(end+.5*d,lift-.199,0,d,.398,7.634,m.floor)
      B(end+.5*d,lift-.439,0,d+.021,.094,7.619,m.light)
      for(let s of both){
         newel(f,end-.019,lift,s*1.458,true)
         newel(f,end-.03,lift,s*3.474)
      }
   }
}
function stairHall(f,stage){
   const {m,B,P,G,plate,shadow,wire,strip}=f
   const x=(back+wall)*.5,d=back-wall,w=3.789,Y=14.921
   B(x,first-.383,0,d,.227,w*2,m.amber)
   for(let s of both)B(wall-.147,Y*.5,s*3.664,.301,Y+.239,.34,m.plaster)
   B(x,Y+.218,0,d,.26,w*2,m.plaster)
   for(let s of both)G(x,0,s*w,s===1?pi:0,()=>{
      B(0,Y*.5,-.166,d+.022,Y+.317,.337,m.plaster)
      for(let y of [first,entry,third]){
         const row=y===third?1.171:1.374
         B(0,y+row*.5,.042,d,row,.087,m.amber)
         B(0,y+row,.078,d,.071,.113,m.cornice)
         B(0,y+.136,.063,d,.282,.131,m.stone)
      }
      for(let j of [0,1])sconce(f,s*.236,levels[j]+3.492,.022)
      B(0,Y-.553,.122,d,.267,.259,m.cornice)
      B(0,Y-.419,.176,d,.144,.376,m.light)
      for(let j=0;j<9;j++)B(d*((j+.5)/9-.5),Y-.761,.081,.517,.239,.184,m.light)
   })
   G(back,0,0,-H,()=>{
      B(0,Y*.5,-.099,w*2+.382,Y+.721,.209,m.plaster)
      for(let j=0;j<2;j++){
         const y=landings[j]
         B(0,y+.164,.047,w*2,.337,.114,m.cornice)
         B(0,y+1.073,.028,w*2,1.57,.051,m.amber)
         B(0,y+1.881,.058,2*w,.093,.128,m.cornice)
         for(let s of both)sconce(f,s*1.852,y+2.587,.011)
         strip(0,y+2.164,.091,1.927,2.949,.151,m.light,.077)
         plate('panel',0,y+2.194,.069,1.742,2.773)
      }
      B(0,Y-.53,.124,2*w,.354,.247,m.cornice)
   })
   // The skylight over each half-space is independent of the central
   // octagon. A shallow curved edge closes onto the side-wall cornice.
   P(x,Y+.058,0,d,2*w,m.cream,0,H)
   for(let j=-2;j<=2;j++)B(x,Y+.026,j*1.431,d,.082,.057,m.cornice)
   for(let j=0;j<=8;j++){
      const l=wall+d*j/8
      B(l,Y+.036,0,.049,.104,2*w,m.cornice)
      for(let s of both)B(l,Y-.214,s*3.534,.067,.687,.079,m.light,0,-s*.76)
   }
   for(let j=0;j<=2;j++)stage(function tweedLandings(){stairLanding(f,j)})
   for(let n of [0,1])for(let q of [0,-1,1])stage(function tweedCastIron(){flight(f,n,q)})
   stage(function staircasePendants(){
      for(let l of [0,1]){
         const y=l?entry:first,h=levels[l+1]-y-.541
         pendant(f,10.434,y+h-.94,0,.94,5)
      }
      pendant(f,10.918,13.328,0,Y-13.328,5)
   })
}
function reflect(f){
   const {k}=f,F=k.frame().elements,c=F[0],s=F[8],X=F[12],Z=F[14]
   for(let j=0;j<3;j++)window.OculusHall?.visitorReflections?.(k,{
      aisle:'tweed',title:'Tweed level '+(j+1),x:X,z:Z,floor:F[13]+levels[j],range:31,gloss:.274,
      inside(x,z){
         const a=(x-X)*c-(z-Z)*s,b=(x-X)*s+(z-Z)*c
         return b> -22.231&&b<9.393&&abs(a)<start&&!block(a,b,levels[j]+1.655)
      }
   })
}
function build(site,m,stage){
   const {k}=site,f=window.CityHallRotunda.atelier(k,m)
   k.parent.userData.tweedPartition=true
   // Leave an inexpensive opaque door reveal when the interior is
   // culled. Its quad never appears across an open threshold in play.
   for(let [a,b] of [[-7.97,1],[1,7.97]]){
      const z=-35.4815,d=.5385
      f.net(1,1,(u,v)=>{
         const x=a+(b-a)*u
         return [x,apron(x),z-v*d,x,v*d]
      },site.m.ashlar)
      for(let dz of [z-d,z])f.net(1,1,(u,v)=>{
         const x=a+(b-a)*(dz===z?u:1-u),y=apron(x)-.371*(1-v)
         return [x,y,dz,x,y]
      },site.m.ashlar)
      const X=a===1?b:a
      f.net(1,1,(u,v)=>{
         const y=apron(X)-.371*(1-v),Z=z-d*(X>0?u:1-u)
         return [X,y,Z,Z,y]
      },site.m.ashlar)
   }
   const dormant=k.shared.tweedDoor||=new k.T.MeshBasicMaterial({color:0x2e241f,side:k.T.DoubleSide})
   dormant.userData.tweed=3
   stage(function apertureShade(){f.P(0,7.41,-21.778,15.78,5.817,dormant)})
   for(let j=0;j<8;j++){
      bay(f,j,()=>{
         stage(function tweedLower(){firstBay(f,j)},function tweedMiddle(){entranceBay(f,j)},
               function tweedArcade(){upperBay(f,j)},function tweedLaylight(){laylight(f,j)})
      })
   }
   for(let s of both){
      bay(f,s===1?4:0,()=>stage(function tweedVestibule(){foyer(f,s===1,site.m)},function tweedAlcove(){alcove(f)}))
      f.G(0,0,center,s>0?0:pi,()=>stage(function tweedStairHall(){stairHall(f,stage)}))
   }
   stage(function tweedGuests(){reflect(f)})
   for(let sign of both)stage(function chambersLawn(){lawn(site,sign)})
}
// Reconstructed entry portico. The engaged columns behind the freestanding
// shafts share the upper acanthus rings, with real grooves in the marble.
const milk=0xe9e2d5,limestone=0xd8d1c5,ash=0xb7afa1,grey=0xa29b8c
function corinthian(f,x,wallSide){
   const {k,B,P,net,orb,lathe,leaf,C}=f
   const z=wallSide?-4.981:-.59,r=wallSide?.647:.699
   const N=C?48:96,y=wallSide?10.81:5.545
   if(!wallSide){
      B(x,4.737,z,1.873,.691,1.873,ash)
      B(x,5.048,z,1.881,.112,1.882,limestone)
      B(x,5.124,z,1.797,.067,1.795,milk)
      lathe(x,z,0,[[5.137,.878],[5.204,.903],[5.249,.898],[5.276,.817],
         [5.347,.775],[5.386,.819],[5.451,.812],[5.496,.716],[5.578,.691]],limestone,C?16:24)
   }else B(x,10.709,z,1.564,.515,1.351,ash)
   net(N,3,(u,v,i)=>{
      const a=u*pi*2,h=y+(17.637-y)*v
      const t=1-v*.097+.016*sin(v*pi)
      const d=r*t*(1-.061*sqrt(abs(sin(u*pi*24))))
      return [x+sin(a)*d,h,z+cos(a)*d]
   },milk)
   lathe(x,z,0,[[17.544,.597],[17.577,.708],[17.698,.701],[17.745,.637],
      [18.041,.721],[18.582,.773],[18.886,.934],[19.004,.923]],limestone,C?12:20)
   const n=C?8:12
   for(let i=0;i<n;i++){
      const a=i*pi*2/n
      if(wallSide&&cos(a)<-.19)continue
      for(let j=0;j<2;j++){
         const A=a+j*pi/n,d=j?.729:.663,h=17.71+.387*j
         leaf(x+sin(A)*d,h,z+cos(A)*d,.463,.713+j*.14,.327,A,j?milk:limestone)
         orb(x+sin(A)*(d+.307),h+.718,z+cos(A)*(d+.307),.103,.078,.112,ash,0,true)
      }
   }
   for(let a of both)for(let b of both){
      if(wallSide&&b<0)continue
      orb(x+a*.729,18.893,z+b*.717,.239,.223,.241,ash,0,C)
      orb(x+a*.747,18.887,z+b*.862,.163,.149,.157,milk,0,true)
   }
   B(x,19.035,z,1.884,.183,1.863,limestone)
   B(x,19.179,z,1.972,.114,1.979,ash)
   B(x,19.311,z,2.047,.197,2.057,milk)
}
function portico(site,stage){
   const {k,m,group:G,box:B,plane:P}=site
   const f=window.CityHallRotunda.atelier(k,m)
   for(let j=0;j<=3;j++)stage(function acanthusColumn(){
      const u=(j-1.5)*4.82
      corinthian(f,u,false)
      corinthian(f,u,true)
      B(u,19.31,-2.654,1.824,.163,4.677,m.chalk)
      if(j<3){
         const x=u+2.41
         B(x,19.322,-2.717,2.793,.119,3.394,ash)
         B(x,19.264,-2.717,2.486,.059,3.112,grey)
         B(x,19.239,-2.717,2.317,.097,2.731,m.chalk)
      }
   })
   stage(function chamberCornice(){
      B(0,19.577,.583,17.821,.11,.368,limestone)
      B(0,19.703,.597,17.827,.078,.274,ash)
      B(0,19.951,.577,17.911,.127,.326,milk)
      B(0,20.183,.598,17.983,.216,.479,limestone)
      B(0,20.317,.693,18.047,.091,.541,milk)
      B(0,20.614,.609,18.087,.541,.236,grey)
      B(0,20.898,.834,18.333,.199,.757,milk)
      for(let i=-30;i<=30;i++)B(i*.287,20.051,.767,.146,.186,.175,milk)
      for(let i=-13;i<=13;i++){
         const x=i*.661
         B(x,20.639,.888,.324,.342,.532,limestone)
         B(x,20.571,1.044,.293,.306,.261,ash)
         B(x,20.615,1.147,.357,.288,.127,milk)
         B(x,20.792,1.091,.408,.091,.239,limestone)
      }
      // A real gabled roof closes the triangular front and back.
      const a=atan2(3.827,9.072),length=hypot(3.827,9.072)
      for(let s of both){
         B(4.536*s,23.018,-2.251,length,.226,6.654,0xb0ada8,0,0,-s*a)
         B(4.536*s,23.024,.937,length,.187,.681,milk,0,0,-s*a)
         B(4.099*s,22.945,.931,length*.893,.091,.321,limestone,0,0,-s*a)
         for(let j=0;j<14;j++)B(4.536*s,23.131,.857-j*.477,length,.047,.049,grey,0,0,-s*a)
         for(let j=1;j<=12;j++){
            const x=j*.667
            B(s*x,24.515-x*.422,.828,.281,.286,.429,milk,0,0,-s*a)
            B(s*x,24.498-x*.422,1.031,.166,.148,.103,ash,0,0,-s*a)
         }
      }
      B(0,24.984,-2.243,.277,.183,6.729,ash)
      G(0,0,-5.384,pi,()=>site.form([[-9.048,21.023],[9.048,21.023],[0,24.89]],0,limestone))
      B(0,11.448,-4.833,8.641,1.171,.38,m.chalk)
      B(0,11.977,-4.716,9.204,.147,.634,milk)
      B(0,10.872,-4.681,9.114,.119,.574,ash)
      site.panel(0,11.184,-4.573,3.098,.461,m.court)
   })
}
const borderZ=-33.417,gardenStart=8.773,gardenEnd=37.168
function lawn(site,sign){
   const {k,box:B,rod:R,T}=site,m=k.frame().elements
   const f=window.CityHallRotunda.atelier(k,site.m)
   const grade=(x,z)=>(k.height?.(m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z)??m[13])-m[13]-.173
   const iron=0x242830
   let last
   function pin(x,z){
      const y=grade(x,z)
      R(x,y-.11,z,x,y+.678,z,.038,iron,6)
      R(x,y-.029,z,x,y+.123,z,.071,iron,7)
      R(x,y+.54,z,x,y+.604,z,.069,iron,7)
      f.orb(x,y+.689,z,.067,.081,.069,iron,0,true)
      if(last){
         const [u,h,v]=last
         let a=last
         for(let j=1;j<=7;j++){
            const t=j/7
            const b=[u+(x-u)*t,h+(y-h)*t+.617-.141*sin(pi*t),v+(z-v)*t]
            R(a[0],a[1]+(j===1?.617:0),a[2],...b,.012,iron,4)
            a=b
         }
      }
      last=[x,y,z]
   }
   for(let j=0;j<=15;j++)pin(sign*(gardenStart+j*(gardenEnd-gardenStart)/15),borderZ)
   for(let j=1;j<=2;j++)pin(sign*gardenEnd,borderZ+1.982*j)
   const rng=k.rng(187283+sign),p=[],colors=[],q=new T.Color()
   const sizes=k.eco?89:187
   for(let j=0;j<sizes;j++){
      const x=sign*(8.844+rng()*27.99),z=borderZ+.09+4.274*rng(),y=grade(x,z)
      const h=.079+rng()*.15
      for(let i=0;i<6;i++){
         const a=2*pi*rng(),d=rng()*.079,u=x+sin(a)*d,v=z+cos(a)*d
         const w=.014+rng()*.028
         q.set([0x687538,0x788446,0x486128,0x83934a,0x41562d][(i+j)%5])
         p.push(u-cos(a)*w,y-.041,v+sin(a)*w,u+cos(a)*w,y-.041,v-sin(a)*w,
            u+sin(a)*.071,y+h*(.49+rng()*.51),v+cos(a)*.071)
         for(let t of [.427,.523,1.164])colors.push(t*q.r,t*q.g,t*q.b)
      }
   }
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const mat=k.shared.tweedLawn||=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.988})
   k.add(geom,mat)
}
window.TweedHall={build,portico,roof,monitor,shell,plan,prepareView,walk,block}
})()
