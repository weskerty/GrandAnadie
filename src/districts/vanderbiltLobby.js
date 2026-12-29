// Street podium of One Vanderbilt. Public 43rd Street and 42nd Street
// portals flank the office lobby. Both stairways lead to the basement.
;(()=>{
'use strict'
const {PI,abs,cos,sin,hypot,atan2,min,max,floor,round}=Math,S=[-1,1],Q=PI/2,tau=2*PI
const steel=0x6d665b,bronze=0x5a4632,brass=0xb5935e,gilded=0xd7b06c,gold=0xf6d388,white=0xf1f0e9,bright=0xfff5d9,
  marble=0xeae7df,pearl=0xd4d0c4,ledge=0xb5b2ab,onyx=0x242221,iron=0x343534,tin=0xa9aba7,black=0x161817,
  amber=0xffce7e,copper=0xc98656,russet=0xa5663d,light=0xfffdec,smoke=0x5b6666,green=0x144a2d
const E=-4.973,flight=[-23.791,13.679],top=24.892,end=13.256,fall=5.882,nStairs=36
const stairZ=z=>abs(z-flight[0])<3.351?flight[0]:abs(z-flight[1])<3.351?flight[1]:null
const skew=x=>25.473-(x-1)*4.983/30.84,side=z=>z<1.43?30.44:31.84
const foot=(x,z)=>x>=-32.57&&x<=side(z)&&z>=-30.26&&z<=(x< -22?29.87:x<1?29.87-(x+22)*4.397/23:skew(x))
function opening(z){
   const t=abs(z-E)
   if(t<1.149||abs(t-5.076)<.79)return true
   if(abs(z+22.972)<1.291||abs(z-13.729)<1.291)return true
   return false
}
function surface(x,z,y){
   if(x>33.371||x< -32.93||z>30||z< -30.543)return null
   if(y< -1.142&&window.VanderbiltPassage){
      const q=window.VanderbiltPassage.walk(x,z,y)
      if(q!=null)return q
   }
   const f=stairZ(z)
   if(f!=null&&x>end-.02&&x<top+.02&&window.VanderbiltPassage)return -fall*max(0,min(1,(top-x)/(top-end)))
   if(x>end-.124&&x<side(z)+.09&&z> -30.302&&z<skew(x)+.109)return 0
   if(x>1.09&&x<end+.014&&z> -30.233&&z<skew(x)+.104)return 0
   if(x>side(z)&&z> -29.214&&z<20.826)return 0
   return null
}
function block(x,z,y){
   if(x< -32.59||x>33.318||z< -30.321||z>29.89)return false
   if(y< -1.142&&window.VanderbiltPassage){
      const result=window.VanderbiltPassage.block(x,z,y)
      if(result!=null)return result
   }
   if(!foot(x,z)){
      if(x>=side(z)&&x<side(z)+1.389){
         if(abs(z-E)<5.933&&!opening(z))return true
         if(abs(abs(z-E)-6.208)<.224)return true
      }
      return false
   }
   if(x<1.032)return true
   const f=stairZ(z)
   if(f!=null&&x>end-.041&&x<top+.218&&window.VanderbiltPassage){
      const a=z-f
      return abs(a)>3.116||abs(a+.214)<.144||abs(a+1.707)<.172||abs(a-1.466)<.092
   }
   if(z< -29.827)return true
   if(z>skew(x)-.244)return true
   if(x>side(z)-.234)return !opening(z)
   for(const Z of [-17.236,7.218])if(abs(z-Z)<.216&&abs(x-27.661)>1.021)return true
   if(z> -17.236&&z<7.218){
      if(x<7.632)return true
      if(x<13.732&&abs(abs(z-E)-4.576)<3.182)return true
      if(x>15.763&&x<17.041&&abs(z-E)<3.785)return true
      if(x>15.711&&x<17.093&&abs(z-E)>6.426){
         const a=abs(z-E)-6.84
         if(a>=-.217&&a<4.721&&abs(a-1.112*round(a/1.112))<.226)return true
      }
      if(hypot(x-19.169,abs(z-E)-4.922)<1.021)return true
      if(hypot(x-30.191,abs(z-E)-2.986)<1.459)return true
   }else{
      if(x<1.872)return true
      if(hypot(x-26.842,z+27.893)<.918||hypot(x-26.993,z+18.341)<.918)return true
      if(hypot(x-26.799,z-8.894)<.899||hypot(x-26.799,z-18.621)<.919)return true
      if(x>24.989&&x<25.473&&flight.some(t=>abs(z-t-4.111)<1.017))return true
      if(x>12.893&&x<25.223&&f!=null&&abs(z-f)>3.071)return true
      if(x>12.973&&x<13.441&&f!=null&&abs(z-f)<3.343)return true
   }
   return false
}
window.VanderbiltOpening=world=>!window.VanderbiltPassage?'':'{'+
   'vec2 vb=mat2(.998032074,.06270541,-.06270541,.998032074)*(('+world+')-vec2(-191.636385,-3875.658838));'+
   'if(vb.x>12.871&&vb.x<25.122&&(abs(vb.y+23.791)<3.389||abs(vb.y-13.679)<3.389))discard;}'
const L=window.VanderbiltLobby={walk:surface,block,fall,flight,top,end,nStairs,stairZ,finish,glass,build,madison:madisonBranch,
 prepareView(rows,x,y,z){
   const close=x> -30&&x<33&&z> -30&&z<28
   const upper=y>108||y>43&&!close
   const below=y< -1.073&&close
   const byStep=x>3.21&&x<33&&flight.some(a=>abs(z-a)<6.564)
   for(const m of rows[1])m.visible=!upper&&!below
   for(const m of rows[2])m.visible=!upper
   for(const m of rows[3])m.visible=!upper&&close&&(below||byStep||y<.87)
   for(const m of rows[4])m.visible=!upper&&close&&y<.855
 }
}
function build(k,b,set){
   const phase=k.phases||((f)=>f())
   phase(function entranceArt(){
      if(!set.lobbyArt)k.sharedSheets('vanderbiltEntrance',artwork,()=>{
         set.lobbyArt=k.shared.vanderbiltEntrance
      })
   })
   phase(function westernArt(){
      if(set.branchArt)return
      const map=madisonArt(k)
      const release=()=>{
         if(set.branchArt===map||!map.image.width)return
         map.dispose()
         map.image.width=0
      }
      k.onStageCancel?.(release)
      phase(function finishedBank(){
         if(set.branchArt)return release()
         set.branchArt=map
         k.prepare?.queueTexture?.(map)
      })
   })
   phase(function eastFront(){
      const H=window.PlazaLobby.kit(k,b,set,1,set.lobbyArt,finish),shell=window.PlazaLobby.kit(k,b,set,2,set.lobbyArt,finish)
      const {T}=k,gl=glass(k,set),geo=new T.PlaneGeometry(),m=new T.Matrix4(),v=new T.Vector3()
      function pane(x,y,z,w,h,a=0){
         k.add(geo,gl,m.makeRotationY(a).scale(v.set(w,h,1)).setPosition(x,y,z))
      }
      const d={k,b,set,H,shell,pane,phase}
      walls(d)
      phase(function westernWing(){madisonBranch(d)})
      phase(function glazing(){curtain(d)})
      phase(function publicWay(){plazaSigns(H)})
      phase(function office(){officeHall(d)})
      phase(function goldWall(){mobile(d)})
      for(const i of [0,1])phase(function stationEntry(){portal(d,i)})
      if(window.VanderbiltPassage)phase(function trainHall(){window.VanderbiltPassage.build(d)})
   })
}


// Madison at East 42nd. The bank looks through the corner, above
// counters and suspended light cubes. Le Pavillon looks south from
// the mezzanine. These rooms are only visible through the outer glass.
function madisonArt(k){
   return k.paintSteps(1024,1024,function* paintBranch(c){
     const r=k.rng(11420)
     const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
     const type=(v,x,y,a,w,col='#ffffff',font='Arial',weight='bold')=>{
       c.fillStyle=col;c.font=weight+' '+a+'px '+font;c.textAlign='center';c.textBaseline='middle'
       c.fillText(v,x,y,w)
     }
     const emerald='#035a36',mint='#45c76b',pine='#0e482c',cream='#f5efde',ash='#23221f',teak='#44392d'
     // Linked stencil on a translucent green box.
     const g=c.createLinearGradient(0,0,376,376)
     g.addColorStop(0,'#078a37');g.addColorStop(.48,'#00a842');g.addColorStop(1,'#008136')
     rect(0,0,376,376,g);rect(10,10,356,356,'#00c4400c')
     rect(53,105,110,34,'#fff');rect(94,124,35,151,'#fff')
     c.fillStyle='#fff'
     c.beginPath();c.moveTo(153,105);c.lineTo(250,105)
     c.bezierCurveTo(298,105,321,137,321,184)
     c.bezierCurveTo(321,235,297,271,249,271)
     c.lineTo(215,271);c.lineTo(215,239);c.lineTo(244,239)
     c.bezierCurveTo(269,239,282,222,282,187)
     c.bezierCurveTo(282,154,267,139,244,139);c.lineTo(153,139);c.fill()
     rect(154,130,36,142,'#fff')
     for(let i=0;i<650;i++)rect(r()*372,r()*372,.8,1+r()*3,'#fff9cf15')
     rect(383,0,641,148,ash)
     type('Le Pavillon',705,65,91,527,'#f8e7c2','Georgia','italic')
     type('D A N I E L     B O U L U D',705,124,18,381,'#ceb68b')
     rect(383,153,641,79,'#262420')
     type('O N E    V A N D E R B I L T',705,194,39,579,'#ffebc8')
     rect(383,238,311,135,pine)
     type('ATM',537,287,69,165)
     type('One Vanderbilt',537,345,21,269,'#a2efbd')
     rect(700,238,324,135,'#206042')
     type('TD Bank',862,288,48,267)
     type('WELCOME',862,338,25,241,'#86e3ae')
     yield
     for(let j=0;j<3;j++){
       const x=j*342,t=[emerald,'#eaf4f1',teak][j],d=j===1?pine:cream
       rect(x,383,336,304,t)
       type(j===2?'Le Pavillon':'TD',x+167,423,j===2?42:32,292,d,j===2?'Georgia':'Arial')
       if(j===0){
         type('Welcome to',x+169,487,33,276,d)
         type('New York.',x+169,533,46,288,d)
         rect(x+28,597,281,6,'#62cc74')
         type('ONE  VANDERBILT',x+169,646,20,269)
       }
       if(j===1){
         type('How can we help?',x+169,469,28,314,d)
         for(let i=0;i<3;i++){
           rect(x+42,506+i*48,248,39,i===0?emerald:mint)
           type(['Get started','Everyday banking','Find an advisor'][i],x+164,528+i*48,19,234)
         }
       }
       if(j===2){
         rect(x+28,458,281,2,'#baa57e')
         for(let n=0;n<3;n++){
           type(['La Carte','Le Déjeuner','Les Desserts'][n],x+168,483+n*64,20,216,'#efdfa8','Georgia','italic')
           for(let i=0;i<3;i++){
             const w=97+r()*104
             rect(x+168-w/2,504+n*64+i*6,w,2,'#c7b698')
           }
         }
       }
     }
     yield
     // Back-lit sketched Manhattan skyline and a high bank of summer leaves.
     const sky=c.createLinearGradient(0,694,0,1024)
     sky.addColorStop(0,'#a4e3e7');sky.addColorStop(.68,'#f4dec0');sky.addColorStop(1,'#bfdfbe')
     rect(0,694,609,330,sky)
     for(let n=0;n<3;n++){
       for(let j=0;j<22;j++){
         const x=3+j*27,y=769+n*74+r()*85,w=21+r()*14
         rect(x,y,w,1024-y,['#5a9697','#36656b','#19454b'][n])
         if(j%3===0)rect(x+w*.35,y-18,w*.34,23,'#4b7677')
         for(let u=x+3;u<x+w-1;u+=6)for(let v=y+7;v<1023;v+=12)
            rect(u,v,3,5,r()<.26?'#88baae':'#254954')
       }
       yield
     }
     for(let j=0;j<5;j++)rect(384+6*j,798+j*29,81-12*j,223-29*j,'#164e4b')
     for(let j=0;j<6;j++)rect(384+j*5,798-j*13,81-j*10,17+j*19,'#164e4b')
     rect(424,696,2,62,'#164e4b')
     rect(15,715,108,53,emerald);type('TD',68,744,38,83)
     for(let i=0;i<10;i++){
       const x=823+sin(.623*i)*110,y=862+cos(.623*i)*82
       for(let j=0;j<71;j++){
         const a=r()*tau,d=r()*64,u=x+sin(a)*d,v=y+cos(a)*d*.753
         c.strokeStyle=['#346937','#215d3a','#518133','#64964b','#133c27'][i%5]
         c.lineWidth=2;c.beginPath();c.moveTo(x,y+32);c.lineTo(u,v);c.stroke()
         c.fillStyle=['#629338','#2d613a','#638c43','#92a641','#244734'][j%5]
         c.beginPath();c.ellipse(u,v,3+r()*6,6+r()*13,-a*.739,0,tau);c.fill()
       }
       if(i%4===0)yield
     }
   },true)
}

function madisonBranch({k,b,set,pane,phase}){
   const H=window.PlazaLobby.kit(k,b,set,2,set.branchArt,finish)
   const {B,G,R,F,panel,lathe}=H
   const west=-32.57,north=-30.26,south=29.87,join=-22,back=9.056,side=-13.108
   const height=11.316,shop=8.141,lean=x=>south-max(0,x-join)*4.397/23
   const swivel=atan2(4.397,23),station=lean(side)
   const green=0x078242,forest=0x124430,bluegreen=0x317d77,oak=0xb38559,deep=0x171918
   const plate=0x77838a,face=0x526167,edge=0x46413c,beige=0xe4dfd3,concrete=0xbeb9ae
   const sprout=[628,699,390,321,0],identity=[3,3,370,370,10],pav=[388,3,632,141,10]
   const address=[389,156,629,72,10],atm=[387,243,303,126,10],sign=[705,242,315,125,10]
   const leaflet=n=>[n*342+3,388,330,294,n===2?11:10]
   const ny=[2,697,604,324,10]
   const origin=set.inv.clone().invert().elements
   const at=(x,z)=>(k.height?.(origin[12]+origin[0]*x+origin[8]*z,origin[14]+origin[2]*x+origin[10]*z)??origin[13])-origin[13]
   const pole=(x,z,y,Y,r,c,m=2,n=7)=>R(x,y,z,x,Y,z,r,c,m,n)
   const bar=(x,z,y,w,h,c,m=5)=>B(x,y,z,w,h,.084,c,m)
   const bank=[west,back,west,south,9],corner=[west,south,join,south,4],
         diagonal=[join,south,side,station,4],dining=[side,station,1,lean(1),6]
   function sheet(x,z,X,Z,Y,color,m=8){
     F([x,Y,z],[x,Y,Z],[X,Y,Z],[X,Y,z],color,m)
   }
   function indoorTree(x,f,z,d=.78,high=2.47){
     const r=d*.441
     lathe(x,f,z,[[r*.78,0],[r*.83,.089],[r,.658],[r,.715],[r*.89,.728]],edge,3,9)
     pole(x,z,f+.671,f+.695,r*.9,0x362819,0,8)
     for(let j=0;j<5;j++){
       const a=2.398*j+x+cos(z),X=x+d*.29*sin(a),Z=z+d*.29*cos(a)
       const Y=f+high-.291+.187*sin(a)
       R(x,f+.616,z,X,Y-.091,Z,.028,0x4d3929,0,5,.007)
       panel(X,Y,Z,d*.886,d*1.081,sprout,a)
       panel(X+.061,Y-.062,Z+.024,.921*d,1.038*d,sprout,a+1.463)
     }
   }
   function seat(x,y,z,angle,c){
     G(x,y,z,angle,()=>{
       B(0,.117,0,.651,.155,.608,edge,0)
       B(0,.307,0,.744,.288,.692,c,0)
       B(0,.599,-.296,.742,.589,.187,c,0,0,-.117)
       for(const t of S)B(t*.34,.463,.036,.119,.369,.586,c,0)
     })
   }
   // A standing display is lit from both sides. Keep the rear of each
   // image sealed even where the display is seen through the adjacent return.
   function board(x,y,z,w,h,img,yaw=0){
     G(x,y,z,yaw,()=>{
       B(0,0,0,w+.091,h+.093,.132,face,2)
       panel(0,0,.071,w,h,img)
       B(0,-h*.501-.049,0,w+.072,.013,.146,plate,3)
     })
   }
   function curtain(ax,az,bx,bz,n,entry,mode){
     const angle=atan2(az-bz,bx-ax),L=hypot(bx-ax,bz-az),step=L/n
     const food=mode==='dining',office=mode==='office'
     G(ax,0,az,angle,()=>{
       B(L*.5,11.38,-.057,L,.68,.299,bronze,3)
       B(L*.5,11.701,-.013,L,.114,.506,iron,7)
       const frame=food?bronze:plate
       for(let j=0;j<n;j++){
         const t=(j+.5)/n,x=(j+.5)*step
         const y=office?min(-.015,at(ax+(bx-ax)*t,az+(bz-az)*t)+.057):0
         B(x,y-1.713,-.182,step-.0004,3.517,.353,face,7)
         B(x,y+.152,-.076,step,.174,.206,frame,2)
         const toe=y+.224
         const upper=food?5.312:shop
         for(let h of [4.168,upper,11.044]){
           B(x,h,-.09,step,.088,.213,frame,2)
         }
         for(let h of [4.068,11.004])B(x,h,-.081,step-.12,.017,.081,deep,7)
         const Y=11.026
         // Thin structural silicone joints through the wraparound display
         // above the transom. Lower stiles carry the wider metal hardware.
         const joint=mode==='bank'&&ax===west&&(bx===west?j===n-1:j<2)
         const stile=joint?4.162:Y
         B(x-.5*step,(stile+y)*.5,-.044,.103,stile-y+.049,.211,frame,2)
         B(x-.5*step,(stile+y)*.5,.064,.047,stile-y,.021,iron,7)
         if(joint)B(x-step*.5,(Y+4.162)*.5,-.056,.074,Y-4.161,.046,face,3)
         if(j===entry){
            for(const s of S){
               B(x+s*step*.468,2.098+y/2,-.173,.108,4.14-y,.479,frame,2)
               B(x+s*.038,(3.446+y)*.5,-.206,.067,3.342-y,.128,frame,2)
               B(x+s*.151,y+1.308,-.072,.046,1.37,.051,food?gold:plate,3)
               for(let h of [.713,1.894])B(x+s*.151,y+h,-.129,.051,.057,.104,frame,3)
            }
            B(x,3.386,-.221,step,.128,.195,frame,3)
            B(x,.171+y,-.148,step-.199,.296,.079,frame,2)
            pane(x,(3.332+toe)*.5,-.252,step-.212,3.332-toe)
            pane(x,3.809,-.228,step-.19,.697)
            B(x,.036+y,.021,step-.136,.076,.37,steel,2)
         }else pane(x,(toe+4.126)*.5,-.058,step-.066,4.126-toe)
         pane(x,(upper+4.168)*.5,-.056,step-.067,upper-4.168-.044)
         pane(x,(Y+upper)*.5,-.056,step-.071,Y-upper-.057)
         if(j%2===0&&!joint){
            B(x-step*.5,7.624,-.284,.061,6.828,.478,frame,3)
            B(x-step*.5,8.629,-.664,.05,.044,1.213,plate,3)
         }
       }
       if(food)B(L-.046,5.536,-.029,.091,11.219,.217,frame,3)
       if(entry<0)return
       const axis=(entry+.5)*step
       if(food||office){
         const w=food?8.377:9.571
         B(axis,4.092,.754,w,.261,2.338,deep,7)
         B(axis,4.224,.727,w+.244,.081,2.531,bronze,3)
         B(axis,3.984,1.81,w-.211,.045,.067,gold,5)
         for(let t of S){
           R(axis+t*w*.451,5.821,.081,axis+t*w*.451,4.258,1.784,.028,bronze,3,6)
           for(let j=0;j<4;j++)B(axis+t*(j+.5)*.935,3.952,1.138,.123,.043,.123,bright,5)
         }
         B(axis,3.749,1.774,w*.636,.65,.215,0x221f1b,7)
         panel(axis,3.749,1.889,food?2.644:5.219,.592,food?pav:address)
       }else{
         B(axis,3.793,-.012,step-.166,.697,.067,green,0)
         panel(axis,3.788,.034,1.711,.627,sign)
         panel(axis+.519,1.326,-.198,.277,.267,leaflet(1))
       }
     })
   }
   phase(function podiumBelow(){
     // A thin podium lining sits behind each shop. North of the bank the
     // granite plinth steps down towards 43rd along the Madison sidewalk.
     for(const y of [0,height]){
       const c=y===0?concrete:beige,m=y===0?8:9
       sheet(west,back,join,south,y,c,m)
       F([join,y,back],[join,y,south],[1,y,lean(1)],[1,y,back],c,m)
     }
     sheet(west,north,-24.75,back,height,beige,4)
     B(-15.83,-1.746,-30.01,33.4,3.325,.388,face,7)
     B(-15.801,5.021,back,33.127,12.748,.215,concrete,1)
     B(side,5.133,(back+station)*.5,.269,12.371,station-back-.187,edge,6)
     B(.887,5.12,(back+lean(1))*.5,.282,12.541,lean(1)-back-.067,edge,4)
     B(-24.874,4.277,-9.114,.22,14.293,36.621,beige,1)
     B(-15.9,-.341,back+.057,33.23,.865,.086,steel,3)
     // A green reveal runs over ribbed woodwork towards the ATM gallery.
     bar(-23.117,back+.173,4.194,18.593,.185,green)
     B(-23.161,6.968,back+.247,18.477,5.283,.199,forest,6)
     B(-22.421,7.267,back+.369,10.928,5.06,.066,beige,0)
     panel(-22.421,7.267,back+.418,10.863,5.012,ny)
     B(side-.177,5.12,17.863,.139,11.27,17.304,oak,4)
     B(side-.24,4.215,18.241,.094,.085,17.82,green,5)
     for(let i=0;i<6;i++){
       const x=west+1.426+i*3.346,d=lean(x)-back-2.276
       B(x,11.071,back+1.111+d*.5,.111,.121,d,white,5)
       B(x+.259,11.134,back+1.111+d*.5,.101,.066,d,smoke,0)
     }
   })
   phase(function front42(){
     curtain(...corner,2,'bank')
     curtain(...diagonal,-1,'bank')
     curtain(...dining,3,'dining')
   })
   phase(function madisonAvenue(){
     curtain(...bank,3,'bank')
     curtain(west,north,west,back,17,10,'office')
   })
   phase(function logo(){
     // One diagonal light box is visible from both streets. Its return
     // thickness, cable hangers and seam catch the afternoon reflections.
     G(-28.708,6.824,25.736,-.766,()=>{
        B(0,0,0,4.784,4.784,.593,0x0a933e,0)
        panel(0,0,.308,4.773,4.773,identity)
        for(let t of S){
           B(0,t*2.384,0,4.761,.024,.638,bluegreen,2)
           pole(t*1.53,.083,2.18,4.428,.033,face)
           B(t*1.53,2.401,.083,.173,.058,.181,plate,3)
        }
     })
     const a=k.rng(45150),colors=[white,0x78be70,0x17ac60,0x98ded9]
     for(let j=0;j<24;j++){
       const u=j%6,v=floor(j/6),x=-27.11+u*2.218+.519*a(),z=13.644+v*2.499+.576*a()
       const h=5.381+2.106*a(),w=.464+.785*a(),c=colors[(j+v)%4]
       pole(x,z,h+w*.497,11.309,.013,iron,0,4)
       B(x,h,z,w,w,w,c,5)
       B(x,h-w*.494,z,w+.019,.021,w+.019,face,3)
     }
     for(const [x,z] of [[-28.319,13.22],[-17.026,24.038]]){
       B(x,5.43,z,1.19,11.771,1.19,white,9)
       B(x,.214,z,1.38,.434,1.38,face,3)
       B(x,5.006,z,1.248,.349,1.248,forest,3)
       for(const t of S){
          B(x+.594*t,2.621,z,.057,4.43,.958,green,5)
          B(x,2.621,z+.594*t,.958,4.423,.057,0xa8e8c1,5)
       }
       for(let q of [0,-Q])G(x,0,z,q,()=>panel(0,3.843,.638,.718,.718,identity))
     }
   })
   phase(function floorBank(){
     const service=(x,z,angle,w)=>{
       G(x,0,z,angle,()=>{
         B(0,.543,0,w,.837,1.098,oak,4)
         B(0,.079,0,w-.251,.152,.958,smoke,3)
         B(0,.985,0,w+.168,.103,1.157,beige,1)
         B(0,.771,.556,w-.143,.038,.062,green,5)
         for(let j=-1;j<=1;j+=2){
           const a=j*w*.271
           B(a,1.22,-.107,.082,.379,.083,deep,2)
           B(a,1.359,-.046,.628,.387,.092,iron,7,0,-.09)
           B(a,1.068,.132,.468,.061,.298,black,0)
           B(a,1.354,-.097,.447,.196,.015,bluegreen,5,0,-.09)
           B(a+.348,1.147,.274,.147,.249,.082,green,0)
         }
         panel(-.126,.446,.563,.483,.483,identity)
       })
     }
     service(-23.414,10.713,0,10.278)
     service(-21.493,22.214,-.691,4.826)
     // Facing west into the gallery, visible in silhouette along Madison.
     G(side-.657,0,16.57,-Q,()=>{
       B(0,1.987,0,6.678,4.083,.634,beige,0)
       B(0,3.445,.446,6.914,1.061,.911,forest,0)
       panel(0,3.445,.921,2.161,.908,atm)
       for(let j of [-1,0,1]){
         const x=2.119*j
         B(x,1.248,.363,1.492,2.351,.591,face,2)
         B(x,1.39,.684,1.153,.849,.228,deep,0)
         panel(x,1.383,.809,.474,.421,leaflet(1))
         B(x,.958,.773,1.114,.096,.467,iron,7)
         B(x,2.485,.615,1.522,.035,.078,light,5)
       }
     })
     board(-26.563,2.221,28.876,1.511,1.357,leaflet(0))
     board(-15.58,2.227,27.898,1.617,1.44,leaflet(1),swivel)
     board(-31.496,2.128,20.34,1.533,1.388,leaflet(1),-Q)
     for(let [x,z] of [[-26.563,28.876],[-15.58,27.898],[-31.496,20.34]]){
       pole(x,z,.017,1.591,.058,face,2)
       B(x,.056,z,.751,.113,.697,steel,3)
     }
     for(let [x,z,a] of [[-28.53,24.686,-.61],[-23.316,16.762,1.15],[-19.74,26.672,-1.123]]){
       G(x,0,z,a,()=>{
         for(let s of S)seat(s*1.188,0,0,-s*1.332,s===1?bluegreen:green)
         pole(0,0,0,.572,.087,iron,3,7)
         pole(0,0,.51,.595,.525,oak,4,12)
         B(.224,.607,.031,.246,.019,.317,beige,0,-.252)
       })
     }
     for(let [x,z] of [[-29.416,28.511],[-15.982,11.474],[-31.189,11.671],[-19.37,17.41]]){
       indoorTree(x,0,z,.859,2.434+.288*sin(z))
     }
   })
   phase(function lePavillon(){
     // The dining room on the mezzanine presents a double-height lit garden.
     const mezz=5.44
     F([side,mezz,back],[side,mezz,station-.188],[1,mezz,lean(1)-.188],[1,mezz,back],edge,4)
     G(side,0,station,swivel,()=>{
       B(7.127,5.241,-.414,14.307,.401,.437,bronze,6)
       B(7.111,5.096,-.184,14.221,.047,.059,gold,5)
       B(6.23,.693,-4.276,3.371,1.184,.887,bronze,6)
       B(6.23,1.318,-4.276,3.582,.113,.928,marble,1)
       B(6.23,.105,-4.276,3.329,.21,.839,gold,3)
       B(6.883,1.503,-4.331,.437,.294,.083,onyx,3,0,.381)
       panel(6.255,.831,-3.821,2.228,.478,pav)
       board(6.221,1.471,-.454,.66,.608,leaflet(2))
       pole(6.221,-.454,.077,1.277,.032,brass)
       pole(6.221,-.454,.026,.124,.292,bronze,3)
       for(const x of [1.608,3.417,11.776]){
         indoorTree(x,0,-2.072,1.27,3.522)
         indoorTree(x+1.235,mezz,-2.823,1.38,3.368)
       }
       for(let x of [4.291,6.871,9.916]){
         pole(x,-1.526,mezz,mezz+.703,.094,brass)
         pole(x,-1.526,mezz+.691,mezz+.773,.662,white,0,12)
         pole(x,-1.526,mezz+.141,mezz+.725,.611,white,0,12,.663)
         for(let s of S)seat(x+s*.949,mezz,-1.594,-s*Q,copper)
         for(const a of [-.234,.237])pole(x+a,-1.494,mezz+.776,mezz+1.006,.047,bright,3,7)
       }
       for(let i=0;i<19;i++){
          const a=i*2.396,y=3.881-.334*cos(a)+.061*sin(2.223*i)
          const x=7.377+2.496*sin(a),z=-4.279+1.446*cos(a)
          pole(x,z,y,5.436,.012,brass,2,4)
          pole(x,z,y-.32,y,.088,bright,5)
       }
     })
     B(-6.141,5.498,18.137,13.301,11.409,.318,bronze,6)
     board(-5.575,2.913,18.448,4.96,1.161,pav)
     for(let x of [-11.774,-4.546,-1.728]){
       B(x,7.299,21.546,.47,8.103,.49,edge,3)
       B(x,2.085,21.546,.68,4.169,.676,bronze,6)
     }
     for(let i=0;i<13;i++){
       const x=side+1.04+i*.957
       B(x,10.974,22.264,.111,.348,7.69,oak,4)
       B(x+.291,10.948,22.287,.058,.068,7.386,light,5)
     }
   })
   phase(function madisonLobby(){
     const step=(back-north)/17,level=j=>min(-.015,at(west,north+(j+.5)*step)+.057)
     const y=level(10),axis=north+10.5*step
     // The quieter west lobby has a flush threshold. The adjacent
     // granite pilasters bridge the fall from 42nd to 43rd.
     for(let i=0;i<17;i++){
       const f=i>=9&&i<=11?y:level(i),z=north+i*step
       B(-28.694,f-1.357,z+step*.5,7.417,2.721,step,concrete,8)
       if(i%2===1){
         B(-25.366,4.383,z,.719,14.004,.771,edge,6)
         B(-25.741,4.394,z,.059,13.855,.081,gold,5)
       }
       B(-28.641,11.054,z,6.918,.104,.067,white,5)
     }
     B(-25.377,4.436,axis,.468,7.774,8.434,onyx,6)
     board(-25.681,3.074,axis,6.147,.698,address,-Q)
     B(-28.404,y+.694,axis,.964,1.436,5.229,edge,6)
     B(-28.409,y+1.429,axis,1.092,.081,5.324,beige,1)
     B(-28.893,y+.744,axis,.068,.093,4.877,gold,5)
     for(let j of [2,7,12,14]){
       const x=-29.362,z=north+(j+.5)*step,f=level(j)
       indoorTree(x,f,z,.926,3.101)
       if(j===7||j===12)seat(-28.57,f,z+.83,-Q,bronze)
     }
   })
}

function artwork(k,phase,texture,raster){
   return texture(1536,1280,c=>{
      phase(function letters(){
         c.fillStyle='#ffdb95';c.font='bold 100px Arial';c.textBaseline='middle';c.textAlign='center'
         for(let j=0;j<14;j++){
            c.fillText('ONE VANDERBILT'[j],66+j*108,72,84)
         }
         raster(c)
      })
      phase(function subway(){
         c.fillStyle='#282822';c.fillRect(0,145,1536,127)
         c.fillStyle='#fffdf1';c.font='bold 63px Arial';c.fillText('Grand Central Terminal',668,208,937)
         c.font='bold 69px Arial';c.fillText('↘',83,207)
         const line=(x,y,name,tint)=>{
            c.fillStyle='#25525b';c.fillRect(x-33,y-33,66,66);c.fillStyle='#fffdeb';c.font='bold 51px Arial';c.fillText(name,x,y+3)
         }
         for(let i=0;i<5;i++)line(1144+i*86,207,'4567S'[i],i<3?'#00964d':i===3?'#b1309c':'#797a7d')
         raster(c)
      })
      function face(x,y,w,h,ink,bg,text,style='bold'){
         if(bg){c.fillStyle=bg;c.fillRect(x,y,w,h)}
         c.fillStyle=ink;c.font=style+' '+Math.floor(h*.639)+'px Arial'
         c.fillText(text,x+w*.5,y+h*.546,w*.944)
      }
      phase(function stationNames(){
         face(0,284,1024,77,'#232320',null,'GRAND CENTRAL TERMINAL')
         face(0,363,1024,77,'#232320',null,'REGIONAL RAIL')
         face(0,443,1024,77,'#232320',null,'VANDERBILT PASSAGE')
         face(0,522,1024,77,'#232320',null,'SUMMIT ONE VANDERBILT')
         raster(c)
      })
      phase(function summit(){
         face(0,616,768,102,'#f9f7f4','#161616','S U M M I T')
         face(770,616,766,102,'#161613','#f4f3ef','S U M M I T')
         face(0,725,768,71,'#f6f6f0','#161615','TICKETS     ·     WELCOME')
         face(770,725,766,71,'#dfdfdd','#1b1b1a','RISE     ◆     LEVEL 91')
         raster(c)
      })
      phase(function directions(){
         face(0,801,768,66,'#f6f6f0','#141515','←   43rd Street')
         face(770,801,766,66,'#f6f6f0','#141515','42nd Street   →')
         face(0,874,768,69,'#fefdf2','#1b1c19','ONE VANDERBILT  •  43RD STREET')
         face(770,874,766,69,'#ece3d4','#433526','GRAND CENTRAL TERMINAL')
         raster(c)
      })
      phase(function observation(){
         face(0,949,768,69,'#fbf9f4','#15181a','OBSERVATION DECK')
         face(770,949,766,69,'#f8f6eb','#15181a','SUMMIT STORE   →')
         raster(c)
      })
      // All public-way lettering lives on one sheet. The last row carries
      // the small freestanding maps and the two transit hall signs visible
      // through the 42nd Street glazing.
      phase(function hallWayfinding(){
         c.save();c.translate(0,1026)
         const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
         const txt=(x,y,size,line,color='#fffcf2',width=171,font='bold')=>{
            c.fillStyle=color;c.font=font+' '+size+'px Arial';c.fillText(line,x,y,width)
         }
         c.textAlign='left'
         const lines=(x,y,r)=>{
            for(let i=0;i<5;i++){
               const u=x+i*r*2.2
               c.fillStyle='#25525b';c.fillRect(u-.92*r,y-.94*r,1.84*r,1.88*r)
               c.textAlign='center';txt(u,y+1,round(1.43*r),'4567S'[i],'#fffdf5',r*1.34)
               c.textAlign='left'
            }
         }
         rect(0,0,171,251,'#171d21');rect(11,9,149,2,'#d2a877')
         txt(10,30,22,'Transit Hall','#f7e1b6',150)
         txt(10,51,14,'Grand Central Terminal','#ffffff',151)
         rect(11,64,150,1,'#b9bfc1')
         txt(11,81,13,'↘  Regional Rail','#e6edf3',152)
         txt(11,103,13,'↘  Eastern Rail','#e6edf3',152)
         txt(11,128,17,'↘  Subway')
         lines(26,154,13)
         rect(11,181,149,1,'#b9bfc1')
         txt(11,201,13,'↓  Vanderbilt Passage')
         txt(11,222,13,'↓  SUMMIT')
         txt(11,240,8,'ONE VANDERBILT','#debd8e',131)
         c.translate(177,0)
         rect(0,0,173,250,'#171a1c')
         txt(10,21,13,'VA N D E R B I LT','#e8ca83',135)
         txt(10,44,23,'PLAZA','#fffdfa',145)
         rect(11,61,149,1,'#d2a877')
         txt(10,79,14,'Public seating','#ffffff',145)
         for(let [j,str] of ['Please share the plaza.','Keep walkways clear.','Use the bins provided.','No smoking or cycling.'].entries()){
            txt(10,105+j*18,11,str,'#c7c9c9',150,'normal')
         }
         rect(11,182,149,1,'#d2a877')
         txt(10,205,13,'Grand Central Terminal')
         lines(23,230,10)
         c.translate(177,0)
         rect(0,0,174,250,'#184162')
         const sky=c.createLinearGradient(0,0,0,229)
         sky.addColorStop(0,'#17385a');sky.addColorStop(.442,'#69acca');sky.addColorStop(.754,'#f8d0a1');sky.addColorStop(1,'#cf786a')
         rect(0,0,174,250,sky)
         const r=k.rng(14888)
         c.fillStyle='#ffddaf';c.beginPath();c.arc(109,112,32,0,tau);c.fill()
         for(let j=0;j<3;j++){
            const tone=['#998f91','#445d70','#1d334b'][j]
            for(let x=0;x<174;){
               let w=7+r()*25,h=106+j*36+r()*59
               rect(x,h,min(174-x,w),250-h,tone)
               if(x<150&&r()>.562)rect(x+2,h-5,w*.53,6,tone)
               x+=w-1
            }
         }
         for(let j=0;j<5;j++)rect(39+j*2.5,142-j*11,25-j*5,83,'#142c43')
         rect(50,71,2,34,'#142c43')
         rect(0,198,174,52,'#132837')
         c.textAlign='center';txt(87,20,14,'S  U  M  M  I  T','#fffdf6',143)
         txt(87,37,9,'ONE VANDERBILT','#fffdf6',135)
         txt(87,217,18,'SEE THE CITY','#fffdf6',152)
         txt(87,236,11,'Entrance below  ↓','#efe1c9',132)
         c.translate(179,0);c.textAlign='left'
         rect(0,0,999,116,'#101519');rect(0,0,999,4,'#eadfbe')
         txt(20,61,51,'↘  Grand Central Terminal','#fffef4',612)
         lines(687,58,33)
         rect(0,121,999,65,'#11171b')
         txt(15,154,28,'Regional Rail','#efede3',282)
         txt(315,154,28,'Eastern Rail','#efede3',302)
         txt(670,154,28,'Vanderbilt Passage','#efede3',295)
         rect(0,191,999,60,'#282823')
         txt(19,221,24,'↓  SUMMIT ONE VANDERBILT','#feeac2',381)
         txt(514,221,24,'↘  TRANSIT HALL','#feeac2',392)
         c.restore();raster(c)
      })
      phase(function departures(){
         c.fillStyle='#282a22';c.fillRect(1041,287,481,316)
         const r=k.rng(991)
         for(let i=0;i<605;i++){
            const x=1046+469*r(),y=291+303*r()
            c.fillStyle=r()>.58?'#294060':'#486a8f';c.fillRect(x,y,2+r()*4,2)
         }
         c.fillStyle='#f6e7a7';c.font='bold 28px Arial';c.fillText('DEPARTURES',1280,315)
         c.font='16px Arial';c.textAlign='left'
         for(let [j,t] of ['HUDSON','NEW HAVEN','HARLEM','HUDSON','NEW HAVEN','HARLEM','HUDSON','NEW HAVEN'].entries()){
            c.fillStyle=['#91dd9c','#ffaca1','#b1d8ff'][j%3];c.fillText(t,1067,354+j*31)
            c.fillStyle='#f4f0cd';c.fillText(['POUGHKEEPSIE','STAMFORD','WHITE PLAINS'][j%3],1226,354+j*31)
            c.fillStyle='#f1e880';c.fillText(String(18+j*3),1468,354+j*31)
         }
         raster(c)
      })
   },true)
}
const vhead='uniform float vbTime; uniform mat4 vbFrame; varying vec3 vbP; varying vec3 vbN; varying float vbID;\n'
const vertex=`
  #include <begin_vertex>
  mat4 vbObject=vbFrame*modelMatrix;
  #ifdef USE_INSTANCING
     vbObject=vbObject*instanceMatrix;
  #endif
  vbP=(vbObject*vec4(position,1.)).xyz;vbN=mat3(vbObject)*normal;
  #ifdef USE_MAP
     vbID=color.r;
  #else
     vbID=uv.x;
     if(vbID>14.5&&vbID<18.5){
        float dx=(fract(vbTime*.574/.323222222)-.5)*.323222222;
        dx*=mod(vbID,2.)>.5?-1.:1.;
        vec3 moveStep=vec3(dx,dx*.505500172,0.);
        transformed+=moveStep*mat3(vbObject);
        vbP+=moveStep;
     }
  #endif
`
const formula=`
  float vbHash(vec2 p){
     vec3 v=fract(p.xyx*vec3(.1213,.1179,.0967));v+=dot(v,v.zyx+17.314);
     return fract((v.x+v.y)*v.z);
  }
  float vbWave(vec2 p){
     vec2 q=floor(p),v=fract(p);v=v*v*(3.-2.*v);
     return mix(mix(vbHash(q),vbHash(q+vec2(1,0)),v.x),mix(vbHash(q+vec2(0,1)),vbHash(q+vec2(1)),v.x),v.y);
  }
  float vbPeak(float d,float w){return 1.-smoothstep(.0,w,abs(d));}
  float vbRound(float a){return abs(fract(a+.5)-.5);}
  float vbPool(vec2 p){return 1./(1.+dot(p,p));}
  float vbSoft(float d,float w){return 1.-smoothstep(w,w+.043,abs(d));}
  vec3 vbStation(vec3 p,vec3 r){
     float d=(67.-p.x)/max(r.x,.014);vec2 v=p.zy+r.zy*d;
     if(d>140.)return vec3(.292,.317,.343)+max(r.y,0.)*vec3(.261,.302,.389);
     float grid=vbRound(v.x/4.47);
     float arch=length(vec2(vbRound((v.x+2.)/18.44)*3.97,max(0.,v.y-18.)*.23));
     vec3 block=vec3(.417,.371,.316)*(.835+.179*vbPeak(grid,.321));
     block*=.719+.243*smoothstep(.014,.091,vbRound(v.y/1.81));
     if(v.y>7.&&v.y<24.&&arch<1.)block=mix(block,vec3(.117,.143,.165),smoothstep(.03,.124,vbRound(v.x/.54)));
     if(v.y<5.67)block=mix(vec3(.127,.099,.064),vec3(.208,.217,.213),step(.14,grid));
     if(v.y<0.)block=vec3(.186,.191,.184);
     if(v.y>33.||abs(v.x+36.)>55.)block=vec3(.324,.402,.482)+.246*max(0.,r.y);
     return block;
  }
  vec3 vbReflection(vec3 p,vec3 ray){
     if(p.y<-.623){
        float dist=(.989-ray.y*.36)/max(abs(ray.x)+abs(ray.z),.062);
        vec2 point=p.xz+ray.xz*dist;
        float strip=vbPeak(vbRound(point.x*.678),.097);
        float gloss=vbPeak(ray.y-.411,.182);
        vec3 tint=p.x>7.92?vec3(.543,.493,.441):vec3(.077,.106,.151);
        return tint*(.467+gloss*.453)+strip*gloss*vec3(.683,.768,.996);
     }
     vec3 col=vbStation(p,ray);
     #ifdef CITY_LIGHT_CLOCK
       col*=mix(vec3(1.),vec3(.117,.12,.143),nxCycle.y);
     #endif
     float dx=(13.56-p.x)/min(ray.x,-.031);
     vec2 t=p.zy+ray.zy*dx;
     float art=vbPeak(t.x+4.974,14.892)*vbPeak(t.y-7.043,4.804);
     float metal=vbPeak(vbRound(t.x*1.433+t.y*1.344),.091);
     vec3 wall=vec3(.491,.427,.344)+art*vec3(1.,.865,.568)*(.687+metal*.982);
     if(t.y<3.74)wall=vec3(.348,.245,.136)*(.919+.421*metal);
     if(ray.x<-.128&&dx>0.&&abs(t.x+4.97)<14.19&&t.y<11.813)col=wall;
     float h=(11.23-p.y)/max(ray.y,.009);
     vec2 u=p.xz+ray.xz*h;
     if(h>0.&&h<26.&&u.x<30.7&&abs(u.y+5.)<11.937){
        float strip=vbPeak(vbRound(u.x/1.364),.068);
        col=vec3(.712,.423,.236)*(.713+1.262*strip);
     }
     return col;
  }
  vec3 vbBranchLight(vec3 p,vec3 n){
     // Western gallery, bank and restaurant use different sources.
     // Mix daylight through the two glass walls with the warm pools
     // beneath the brass pendants and cooler task lamps at the teller line.
     float depth=min(p.x+32.57,29.87-max(0.,p.x+22.)*.191174-p.z);
     float wash=.31*vbPeak(depth,8.84)+.253*max(0.,-n.x)+.163*max(0.,n.z);
     float floorAO=1.-smoothstep(.0,1.013,p.y);
     float angle=.723+.232*n.y+.113*n.z;
     float spot=vbPeak(vbRound((p.x+31.144)/3.346),.39);
     float office=1.-step(8.963,p.z);
     float dinner=step(-13.108,p.x);
     float column=min(length(p.xz-vec2(-28.319,13.22)),length(p.xz-vec2(-17.026,24.038)));
     float dark=1.-floorAO*(.379*vbPeak(depth,.473)+.32*vbPeak(column,1.96));
     vec3 sky=vec3(.63,.769,.894)*wash;
     vec3 base=vec3(.404,.442,.434)*(.922+.302*spot);
     base=mix(base,vec3(.357,.302,.241)*(.733+.396*vbPeak(vbRound(p.z/2.311),.427)),office);
     base=mix(base,vec3(.786,.529,.269)*(.618+.532*spot),dinner);
     base+=vec3(.035,.128,.052)*vbPeak(column,3.967);
     #ifdef CITY_LIGHT_CLOCK
        sky*=1.-.878*nxCycle.y;
     #endif
     return (base*angle+sky)*dark;
  }
  vec3 vbHallLight(vec3 p,vec3 n){
     float a=abs(p.z+4.973),h=p.y;
     float ceiling=.735+.216*n.y;
     float fill=vbPeak(p.x-28.,17.64)*(.588+.181*n.x);
     float desk=vbPool(vec2((p.x-14.)*.294,(p.y-6.21)*.224))*vbPeak(a,14.421);
     float edge=vbPeak(abs(p.x-13.957),.532)+vbPeak(abs(a-12.213),1.728);
     float pool=vbPeak(vbRound((p.z+4.93)/2.47),.33)*vbPeak(p.x-15.52,6.243);
     vec3 outputValue=vec3(.934,.884,.838)*ceiling+fill*vec3(.406,.463,.581)+
       vec3(1.,.786,.511)*(desk*.873+pool*.169+edge*.118);
     #ifdef CITY_LIGHT_CLOCK
       // Keep the desk and bronze mobile under their downlights, losing
       // the cool fill entering from Vanderbilt Avenue after sunset.
       outputValue-=nxCycle.y*(fill*vec3(.408,.451,.526)+ceiling*vec3(.113,.145,.174));
     #endif
     float low=vbPeak(vbRound(p.z/2.766),.347)*.179;
     if(h<-.175)outputValue=vec3(.764,.719,.644)*(.79+.138*n.y+low);
     float contact=1.;
     if(h<1.674&&h>-.374){
        contact*=.417+.583*smoothstep(1.,1.439,length(vec2(p.x-19.169,a-4.922)));
        contact*=.513+.487*smoothstep(.131,.929,distance(vec2(max(abs(p.x-16.432)-.528,0.),max(a-3.555,0.)),vec2(0.)));
        contact*=.614+.386*smoothstep(.06,.66,abs(a-12.233));
        contact*=.628+.372*smoothstep(.076,.782,abs(p.x-30.42));
        outputValue*=mix(contact,1.,smoothstep(0.,1.465,h));
     }
     if(p.x<16.544&&a<12.249&&h>-.04&&h<4.319)outputValue*=.436+.564*smoothstep(7.618,16.68,p.x);
     // Deep setback from glass to core. A cool sky wash reaches the
     // transit door and dies away over the escalator landings. Keep
     // overhead lights distinct against the shaded, recessed soffit.
     if(h>-.06&&a>12.14){
        float face=smoothstep(14.35,33.,p.x);
        float rim=1.-smoothstep(.13,3.61,abs(a-12.247));
        float ceilingFalloff=smoothstep(7.35,11.37,h);
        float northLight=.5+.5*n.x;
        float fromGlass=smoothstep(1.5,7.,a-12.)*(.73+.27*northLight);
        vec3 white=vec3(.313,.337,.362)*(.81+.29*northLight);
        white+=vec3(.397,.439,.489)*(.63*face+.53*fromGlass);
        white+=vec3(.296,.207,.117)*vbPeak(vbRound(p.x*.367512-.888),.435)*vbPeak(h-8.532,3.445);
        white*=1.-.29*ceilingFalloff-.12*rim;
        float topOcclusion=smoothstep(.0,.628,11.251-h);
        if(n.y<-.65)white*=vec3(.514,.491,.461);
        else white*=.653+.347*topOcclusion;
        float stairWall=length(max(abs(vec2(p.x-19.074,a-18.745))-vec2(5.839,3.335),vec2(0.)));
        float post=length(vec2(p.x-26.798,abs(a-18.658)-4.849));
        float shadow=(.63+.37*smoothstep(.03,.68,stairWall))*(.599+.401*smoothstep(.81,1.685,post));
        white*=mix(shadow,1.,smoothstep(0.,1.238,h));
        #ifdef CITY_LIGHT_CLOCK
          white*=mix(vec3(1.),vec3(1.274,1.198,1.044),nxCycle.y);
        #endif
        outputValue*=white;
     }
     return outputValue;
  }
  vec3 vbLight(vec3 p,vec3 n){
     bool branch=p.x<=1.004&&p.y> -3.173&&(p.x< -24.703||p.z>8.978);
     return branch?vbBranchLight(p,n):vbHallLight(p,n);
  }
  vec3 vbShade(vec3 p,vec3 n,vec3 v,float f,vec3 dye){
     vec3 r=reflect(-v,n);
     float fr=pow(1.-abs(dot(v,n)),2.);
     vec2 st=abs(n.y)>.67?p.xz:vec2(abs(n.z)>.657?p.x:p.z,p.y);
     float salt=vbHash(floor(st*307.))-.5;
     vec3 base=dye*vbLight(p,n);
     if(f<.5)return base*(.979+.078*salt);
     if(f<1.5){
        vec2 s=vec2(st.x+st.y*.786,st.y*.471);
        float b=vbWave(s*.832),c=vbWave(s*3.63+2.35*b);
        float wave=vbPeak(c-.447,.124);
        float vein=vbPeak(vbWave(s*vec2(3.,9.)+1.52*c)-.184,.08);
        // Individual book-matched slabs with fine bronze-lined joints.
        vec2 offset=st*vec2(.509,.814)+vec2(.231,.004);
        vec2 joint=min(fract(offset),1.-fract(offset));
        vec2 aa=clamp(fwidth(offset),vec2(.001),vec2(.062));
        vec2 cut=(1.-smoothstep(vec2(0.),.0025+aa*.792,joint))*min(vec2(1.),.006/aa);
        float seam=max(cut.x,cut.y)*(1.-step(.976,abs(n.y)));
        float rain=vbWave(st*vec2(3.44,.297));
        base*=.852-.248*wave*b-.241*vein+.044*salt+.077*b+.067*rain+.080*vbHash(floor(offset));
        base*=1.-.509*seam;
        base+=vbReflection(p,r)*(.022+.095*fr);
     }else if(f<3.5){
        float u=vbWave(st*113.);
        float rough=f<2.5?.22:.031;
        vec3 dir=normalize(r+rough*vec3(u-.5,salt,vbHash(floor(st*93.))-.5));
        float hot=vbPeak(dir.y-.21,.117)+vbPeak(dir.z+.383,.072);
        base*=.521+.182*u;
        base+=dye*(vbReflection(p,dir)*(.829+.597*fr)+.619*hot+.148);
     }else if(f<4.5){
        vec2 a=vec2(st.x/1.364,st.y/1.734);
        float edge=smoothstep(.006,.018,min(vbRound(a.x),vbRound(a.y)));
        float line=vbPeak(vbRound(a.x),.092);
        base*=.891+.066*salt+.169*vbHash(floor(a));
        base=base*(.421+.579*edge)+vec3(.518,.241,.086)*line;
     }else if(f<5.5){
        base=dye*(2.348+.218*salt);
     }else if(f<6.5){
        float v=st.x/.156;
        float shift=sin(v*6.2831853);
        float fade=1.-smoothstep(.136,.48,fwidth(v));
        base*=.816+fade*(shift*.362-.495*vbPeak(vbRound(v),.21));
        base+=dye*vbReflection(p,normalize(r+vec3(.257*shift*fade,.024,.057)))*.52;
     }else if(f<7.5){
        base=base*.682+vbReflection(p,r)*(.041+.171*fr);
     }else if(f<9.5){
        vec2 grid=vec2(st.x/1.411,st.y/1.822);
        float gap=min(vbRound(grid.x),vbRound(grid.y));
        float line=vbPeak(gap,.002+min(.009,fwidth(gap)));
        float terrazzo=vbHash(floor(st*138.))-.5;
        base*=.943+.127*salt+.142*terrazzo+.043*vbHash(floor(grid));
        if(f<8.5){
           base*=1.-.268*line;
           base+=vbReflection(p,r)*(.071+.137*fr);
        }else base*=.931+.263*terrazzo;
     }else if(f<10.5)base=dye*1.131;
     else if(f<11.5)base=dye*(.954+.114*vbPeak(vbRound(st.y*.648),.093));
     else if(f<12.5)base=dye*(.801+.143*salt);
     else if(f<13.5)base=dye*vec3(.659,.709,.761)*(.829+.19*n.y);
     else if(f>14.5&&f<18.5){
        float rib=vbRound(st.y*66.);
        float bias=(abs(n.y)>.7?.253:.058)*(1.-smoothstep(.08,.49,fwidth(st.y*66.)));
        base*=.811+bias*vbPeak(rib,.212);
     }else if(f>18.5){
        float wave=vbWave(p.xz*.646+vec2(vbTime*.071,0.));
        float band=vbPeak(st.y+4.207+.578*sin((p.x+p.z)*.649+vbTime*.481+wave),.332);
        float star=step(.972,vbHash(floor(st*4.)))*vbPeak(length(fract(st*4.)-.5),.139);
        base=dye*(.478+1.782*wave)+vec3(.496,.847,1.)*(star+.769*band);
     }else base*=.637+.296*vbWave(st*6.131);
     return base;
  }
`
function finish(k,b,set,id,map){
   const key='vf'+id+(map?(map===set.branchArt?'Madison':'Text'):'')
   if(set[key])return set[key]
   const {T}=k
   const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,alphaTest:map?.297:0,vertexColors:true})
   Object.assign(m.userData,{localOrigin:true,vanderbilt:id,noShadow:true})
   m.customProgramCacheKey=()=>map?'vanderbilt-script-2':'vanderbilt-plaster-2'
   m.onBeforeCompile=s=>{
      s.uniforms.vbFrame={value:set.inv};s.uniforms.vbTime=k.time||{value:0}
      s.vertexShader=vhead+s.vertexShader.replace('#include <begin_vertex>',vertex)
      s.fragmentShader=vhead+formula+s.fragmentShader
          .replace('#include <color_fragment>',map?'':'#include <color_fragment>')
          .replace('#include <opaque_fragment>',`
            vec3 vbEye=normalize((vbFrame*vec4(cameraPosition,1.)).xyz-vbP);
            outgoingLight=vbShade(vbP,normalize(vbN)*(gl_FrontFacing?1.:-1.),vbEye,vbID,diffuseColor.rgb);
            #include <opaque_fragment>
          `)
      k.night?.clock(s)
   }
   return set[key]=m
}
// Reflect a local street section in the angled curtain wall. The three
// boundaries correspond to the terminal arcade, the opposite street wall,
// and the planted center of Vanderbilt Avenue. Moving along the façade
// changes relative parallax without allocating per-window render targets.
const frontage=`
vec3 vbStreet(vec3 p,vec3 r){
   bool south=r.z>.0;
   float gct=(67.546-p.x)/max(.026,r.x);
   float opposite=(south?61.78-p.z:51.01+p.z)/max(.026,abs(r.z));
   float madison=p.x<1.01?(p.x+58.012)/max(.026,-r.x):1e4;
   float t=min(madison,min(gct,opposite));
   vec3 q=p+t*r;
   vec3 sky=vec3(.522,.666,.861)+vec3(.242,.241,.197)*(1.-max(.0,r.y));
   vec3 block;
   if(madison<=t){
      // Madison's mirrored blue office curtain across from the bank.
      // At a shallow angle its reflection gives way to the masonry south
      // of 42nd and the narrow strip of sky above the traffic lane.
      vec2 grid=q.zy/vec2(1.784,3.916);
      vec2 part=abs(fract(grid)-.5);
      float shade=vbHash(floor(grid));
      float rib=vbPeak(.5-part.x,.044);
      float rail=vbPeak(.5-part.y,.114);
      vec3 panes=sky*(.177+.228*shade);
      panes+=vec3(.089,.086,.052)*step(.611,shade)*step(.318,part.y);
      block=mix(panes,vec3(.102,.156,.193),max(rib,rail*.748));
      if(q.y<8.83){
         float ceiling=vbPeak(vbRound(q.z/1.147),.047)*vbPeak(q.y-7.315,.654);
         block=vec3(.092,.116,.131)*(.84+.163*shade)+vec3(.573,.461,.287)*ceiling;
         block+=vec3(.031,.214,.854)*vbPeak(q.y-4.831,.63)*vbPeak(q.z-19.36,11.415);
         block*=1.-.726*vbPeak(.5-part.x,.084);
      }
      if(q.z>32.56){
         vec3 neighbor=mix(vec3(.087,.109,.136),vec3(.279,.242,.186),smoothstep(.307,.413,part.x));
         block=mix(block,neighbor,.66+.217*shade);
         block+=.081*vbPeak(.5-part.y,.11);
      }
      block=mix(block,sky,smoothstep(64.,76.,q.y));
   }else if(opposite<=gct){
      vec2 coord=vec2(q.x,q.y);
      vec2 unit=vec2(2.631,3.697);
      vec2 index=coord/unit,part=abs(fract(index)-.5);
      float shade=vbHash(floor(index));
      float angle=step(.163,shade);
      float spandrel=max(smoothstep(.386,.413,part.x),smoothstep(.321,.359,part.y));
      float iron=max(vbPeak(part.x,.017),vbPeak(part.y-.094,.017));
      vec3 glassColor=mix(vec3(.066,.081,.106),vec3(.247,.321,.395),.27+.604*shade);
      glassColor+=vec3(.435,.401,.331)*step(.74,shade)*step(.24-part.y,.337*shade-.192);
      vec3 stone=mix(vec3(.462,.334,.248),vec3(.596,.558,.513),step(17.65,q.x));
      stone*=.642+.237*shade+.172*angle;
      stone*=.524+.476*smoothstep(.0,.045,.5-part.y);
      block=mix(glassColor*(1.-.692*iron),stone,spandrel);
      // Broken party lines and differently glazed storefront levels.
      if(q.x<11.723){
         float vertical=vbPeak(vbRound(q.x/1.731),.086);
         float band=vbPeak(vbRound((q.y+.993)/3.806),.144);
         vec3 curtain=mix(vec3(.122,.172,.211),sky*.441,.69*shade);
         block=mix(curtain,vec3(.408,.398,.364),max(vertical*.83,band*.61));
      }
      if(q.x>66.843&&q.x<83.413)block=sky*(.71+.23*shade);
      if(q.x< -29.412&&q.x> -46.652)block=mix(sky,block,.283);
      if(q.y<5.052){
         float mullion=vbPeak(vbRound(q.x*.708),.075);
         vec3 shop=(.171+.45*vbPeak(q.y-2.96,.135))*vec3(.716,.622,.438);
         block=mix(shop,vec3(.033,.038,.041),mullion+.144*step(3.41,q.y));
      }
      block=mix(block,sky,smoothstep(81.,82.,q.y));
   }else{
      float stone=vbRound(q.z/3.914);
      float pillar=vbRound((q.z+9.817)/17.48);
      float arch=length(vec2(3.556*pillar,.183*max(0.,q.y-19.)));
      float frame=min(vbRound(q.z/.497),vbRound(q.y/1.766));
      block=vec3(.491,.481,.465)*(.655+.328*vbPeak(stone,.331));
      block*=.644+.356*smoothstep(.012,.045,vbRound(q.y/1.291));
      block*=.843+.157*vbHash(floor(q.zy/vec2(3.914,1.291)));
      if(q.y>7.06&&arch<1.){
         vec3 window=vec3(.132,.172,.217)*(.611+.354*smoothstep(.021,.078,frame));
         block=mix(window,block,smoothstep(.92,1.,arch));
      }
      if(q.y<=5.63){
         float door=vbRound(q.z/1.088);
         float lamp=vbPeak(q.y-4.442,.092)*vbPeak(door,.362);
         float detail=vbPeak(door,.073)+vbPeak(q.y-3.07,.138);
         vec3 shelter=mix(vec3(.241,.187,.119),vec3(.056,.038,.025),min(1.,detail));
         shelter+=vec3(1.78,1.33,.776)*lamp;
         block=mix(shelter,block,vbPeak(stone,.144));
      }
      block=mix(block,sky,smoothstep(32.,32.7,q.y));
   }
   if(q.y<0.){
      vec2 road=p.xz-r.xz*p.y/min(-.0001,r.y);
      float axis=abs(road.y)>35.?1.:0.;
      float strip=vbPeak(vbRound(road.y/1.423),.064);
      block=mix(vec3(.166,.189,.217),vec3(.093,.106,.127),axis)+.057*strip;
   }
   if(r.x>.062){
      float tree=(47.551-p.x)/r.x;
      if(tree<t){
         vec2 val=p.zy+r.zy*tree;
         float dx=vbRound((val.x+.875)/10.884)*10.884;
         float trunk=vbPeak(dx,.247)*step(0.,val.y)*step(val.y,5.441);
         float crown=length(vec2(dx*.276,(val.y-6.171)*.309));
         block=mix(block,vec3(.116,.079,.058),trunk*.701);
         if(crown<1.24&&abs(val.x)<27.8){
            float leaf=.326*vbWave(val*1.62)+.441*vbWave(val*6.383)+.233*vbWave(val*15.52);
            float mask=1.-smoothstep(.46,.737,crown-.769*leaf);
            block=mix(block,vec3(.181,.245,.091)*(.626+.518*leaf),mask*(.506+.474*leaf));
         }
      }
   }
   #ifdef CITY_LIGHT_CLOCK
     block*=mix(vec3(1.),vec3(.131,.164,.237),nxCycle.y);
   #endif
   return block;
}
`
function glass(k,set){
   if(set.vGlass)return set.vGlass
   const T=k.T,m=new T.MeshBasicMaterial({color:0x97acae,transparent:true,depthWrite:false,side:T.DoubleSide})
   m.forceSinglePass=true
   Object.assign(m.userData,{vanderbilt:2,localOrigin:true,noShadow:true})
   m.customProgramCacheKey=()=> 'vanderbilt-crystal-2'
   m.onBeforeCompile=s=>{
      s.uniforms.vbFrame={value:set.inv}
      s.vertexShader=vhead+s.vertexShader.replace('#include <begin_vertex>',vertex)
      s.fragmentShader=vhead+formula+frontage+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 v=normalize((vbFrame*vec4(cameraPosition,1.)).xyz-vbP);
        vec3 n=normalize(vbN);
        float fr=pow(1.-clamp(abs(dot(v,n)),.0,1.),2.18);
        vec3 p=vbP;
        bool bank=p.x<1.003;
        bool west=bank&&p.x< -32.014;
        float facing=west?-v.x:p.z< -30.13?-v.z:p.x>30.354?v.x:dot(v.xz,vec2(.1595,.9872));
        bool exterior=bank?(p.y> -3.&& (west||p.z>29.47-max(.0,p.x+22.)*.191174)):
           p.y>.034&&(p.x>30.354||p.z< -30.13||p.z>25.50-(p.x-1.)*.1621-.124);
        if(exterior&&facing>.001){
           float u=abs(n.x)>.92?p.z:p.x;
           vec2 st=vec2(u,p.y);
           vec2 flaw=vec2(vbWave(st*.392),vbWave(st*.481+4.93))-.5;
           vec3 dir=reflect(-v,normalize(n+vec3(flaw.x,flaw.y,flaw.x)*.007));
           vec3 pane=vbStreet(p,dir);
           float hatch=vbPeak(p.y-1.022,.022)+vbPeak(p.y-1.584,.017);
           float mark=hatch*(.612+.268*step(.22,vbRound(u*13.26)));
           float grime=vbWave(st*vec2(13.3,.367))*(1.-smoothstep(.023,.433,p.y));
           outgoingLight=mix(pane*vec3(.666,.772,.797),vec3(.028,.066,.087),.212-.174*fr);
           outgoingLight+=vec3(.453,.471,.464)*mark+vec3(.044,.039,.034)*grime;
           float tint=(bank?.378:.397)+.085*smoothstep(.537,4.78,p.y)+.356*fr;
           #ifdef CITY_LIGHT_CLOCK
              tint*=1.-.42*nxCycle.y;
           #endif
           diffuseColor.a=clamp(tint+.258*mark+.13*grime,.016,.91);
        }else{
           vec3 dir=reflect(-v,n);
           outgoingLight=mix(vec3(.143,.179,.176),vbReflection(vbP,dir),.813);
           diffuseColor.a=(gl_FrontFacing?.173:.089)+fr*.426;
        }
        #include <opaque_fragment>
      `)
      k.night?.clock(s)
   }
   return set.vGlass=m
}


function walls({shell:H,pane}){
   const {B,F,R,strip,panel}=H
   function floor(x,a,X,b,c=0xd3d0c9,f=8,y=0){
      if(X<=x||b<=a)return
      F([x,y,a],[x,y,b],[X,y,b],[X,y,a],c,f)
   }
   const cuts=[-30.26,flight[0]-3.351,flight[0]+3.351,1.43,flight[1]-3.351,flight[1]+3.351,20.49]
   for(let j=0;j<cuts.length-1;j++){
      const z=cuts[j],v=cuts[j+1],X=side(z)
      if(window.VanderbiltPassage&&(j===1||j===4)){
         floor(1,z,end,v);floor(top,z,X,v)
      }else floor(1,z,X,v)
      floor(1,z,X,v,marble,1,11.316)
   }
   F([1,0,20.49],[1,0,skew(1)],[31.84,0,20.49],null,0xd3d0c9,8)
   F([1,11.316,20.49],[1,11.316,skew(1)],[31.84,11.316,20.49],null,marble,1)
   for(let [x,z,w,d] of [[30.44,-14.415,.18,31.65],[31.84,10.95,.18,19.08],[15.74,-30.26,29.479,.14]]){
      B(x,-1.377,z,w,2.611,d,smoke,13)
   }
   strip(1,25.473,31.84,20.49,-1.376,2.615,.15,smoke,13)
   B(1.32,4.806,-2.519,.582,12.317,54.471,marble,1)
   B(4.497,5.526,E,5.964,11.132,24.462,marble,1)
   B(13.69,7.768,E,.532,6.91,24.441,marble,1)
   B(10.28,7.835,E,7.124,6.89,24.471,marble,1)
   for(let z of [-17.236,7.218]){
      B(13.786,5.592,z,25.536,11.285,.215,marble,1)
      B(27.652,7.516,z,2.271,7.483,.24,marble,1)
      B((28.761+side(z))*.5,5.632,z,side(z)-28.761,11.291,.208,marble,1)
      for(let x of [26.532,28.776])B(x,1.941,z,.132,3.924,.365,bronze,3)
      B(27.654,3.726,z,2.136,.141,.366,bronze,3)
      B(13.804,.061,z,25.612,.109,.246,bronze,3)
      for(let s of S)B(20.211,10.836,z+s*.241,11.787,.076,.132,bright,5)
   }
   // Portal edges project from the sloped, 40-foot cantilever.
   for(const [x,z,a,w] of [[30.44,-14.415,Q,31.69],[31.84,10.96,Q,19.06],[31.14,1.43,PI,1.40],
      [15.72,-30.26,PI,29.44],[16.42,22.981,.160194,31.238]]){
      B(x,11.371,z,w-.018,.689,.349,bronze,3,a)
      B(x,11.697,z,w,.113,.557,iron,7,a)
   }
   B(31.14,5.506,1.43,1.4,11.204,.181,bronze,6)
   // Joint at the plaza paving. Keep the marble itself continuous across
   // the three sets of doors, including the two recessed side doors.
   floor(30.44,-29.214,32.854,1.43,0xbfc3c3,13,-.013)
   floor(31.84,1.43,32.854,20.49,0xbfc3c3,13,-.013)
}
function curtain({H,pane,k}){
   const {G,B,R,panel,frame,lathe}=H
   function wall(x,z,X,Z,n){
      const a=atan2(z-Z,X-x),length=hypot(x-X,z-Z),step=length/n
      G((x+X)*.5,0,(z+Z)*.5,a,()=>{
         pane(0,5.552,0,length,10.992)
         if(length>2.21){
            const pools=Math.ceil(length/5.38)
            for(let i=0;i<pools;i++)k.night?.light(length*((i+.5)/pools-.5),3.72,.234,0xffdfb7,2.362,'store')
         }
         for(let i=0;i<=n;i++){
            const u=(i-n*.5)*step
            B(u,5.523,-.078,.091,11.121,.238,iron,7)
            B(u,5.489,.072,.058,11.045,.071,bronze,3)
            for(let y of [.377,3.86,6.76,10.497]){
               B(u,y,-.253,.195,.141,.085,steel,3)
               B(u,y,-.507,.064,.048,.434,steel,3)
            }
         }
         for(let y of [.077,4.294,7.774])B(0,y,-.012,length,.079,.116,bronze,3)
      })
   }
   wall(1,-30.26,30.44,-30.26,12)
   wall(1,skew(1),31.84,20.49,14)
   for(const [x,a,b,n] of [[30.44,-30.26,-24.341,3],[30.44,-21.603,-10.891,5],[30.44,.945,1.43,1],
      [31.84,1.43,12.366,5],[31.84,15.092,20.49,3]])wall(x,b,x,a,n)
   // Opening into the office lobby, deep bronze marquee and two drums.
   G(30.44,0,E,Q,()=>{
      for(const s of S){
         B(s*6.092,3.135,.261,.337,6.303,.926,brass,6)
         B(s*6.093,3.136,.746,.262,6.212,.064,gilded,3)
         B(s*6.074,.21,.248,.428,.462,1.013,bronze,3)
      }
      B(0,6.126,.826,12.687,.614,2.784,bronze,3)
      B(0,5.891,2.273,12.758,.131,.157,gilded,3)
      B(0,6.272,2.245,12.782,.587,.068,iron,7)
      panel(0,6.267,2.296,9.751,.629,[0,0,1536,140,10])
      B(0,5.766,1.976,12.336,.056,.093,bright,5)
      for(const x of [-4.126,0,4.126])k.night?.light(x,5.579,1.96,0xffdb9b,2.892,'store')
      pane(0,8.672,0,11.963,4.651)
      pane(0,4.667,0,11.766,2.187)
      for(let j=-2;j<=2;j++)B(j*2.213,8.731,-.071,.081,4.776,.162,bronze,3)
      for(let u of [-5.819,-4.217,-1.223,1.223,4.217,5.819]){
         B(u,1.772,.057,.073,3.541,.124,brass,3)
         B(u,1.138,.152,.052,.723,.071,gilded,3)
      }
      B(0,3.585,.021,11.892,.193,.171,brass,3)
      for(const s of S){
         const u=s*2.986
         lathe(u,3.276,-.249,[[.001,0],[1.386,0],[1.479,.064],[1.479,.261],[1.42,.297],[.001,.297]],brass,3,32)
         lathe(u,.015,-.249,[[.007,0],[1.388,0],[1.417,.027],[1.385,.04],[.008,.04]],iron,7,32)
         R(u,.019,-.249,u,3.341,-.249,.063,brass,3,9)
         for(const t of S){
            for(let j=0;j<=9;j++){
               const a=(j/9-.5)*1.797+(t>0?Q:-Q),x=u+sin(a)*1.407,z=-.249+cos(a)*1.407
               if(!j||j===9)B(x,1.612,z,.062,3.287,.118,brass,3,a)
               if(j===9)continue
               const b=a+.09983,y=u+sin(b)*1.4,v=-.249+cos(b)*1.4
               pane(y,1.657,v,.279,3.241,b)
               B(y,.084,v,.288,.11,.053,brass,3,b)
            }
         }
         for(let j=0;j<3;j++){
            const a=j*tau/3-.221*s,x=u+.695*sin(a),z=-.249+.695*cos(a)
            pane(x,1.627,z,1.318,3.128,a+Q)
            B(x,1.091,z,1.311,.055,.043,brass,3,a+Q)
            B(u+1.341*sin(a),1.613,-.249+1.341*cos(a),.042,3.141,.061,brass,3,a)
         }
      }
   })
}


function officeHall({H,pane}){
   const {B,G,R,sphere,panel,lathe,instances}=H
   B(22.322,11.201,E,16.508,.209,24.208,0xb47852,4)
   for(let j=0;j<12;j++){
      const x=14.674+j*1.364
      B(x,11.041,E,.049,.161,24.163,bronze,3)
      if(j%2===0)B(x+.137,11.084,E,.021,.046,24.062,gold,5)
   }
   for(let j=-6;j<=6;j++){
      B(22.206,11.037,E+j*1.734,16.164,.062,.064,russet,2)
      if(j%2)for(let i=0;i<5;i++)B(15.374+i*3.234,11.006,E+j*1.734,.346,.047,.168,light,5)
   }
   B(13.379,4.258,E,1.262,.177,24.097,marble,1)
   B(13.96,4.359,E,.067,.049,24.104,gold,5)
   B(14.113,10.973,E,.089,.078,24.116,gold,5)
   B(10.404,4.213,E,5.816,.14,24.226,white,1)
   const gates=[]
   for(const s of S){
      const z=E+s*4.922
      lathe(19.169,0,z,[[1.021,.007],[1.021,.056],[.997,.091],[.997,10.966],[.977,11.063]],white,1,38)
      for(let y of [2.362,4.662,6.963,9.264])lathe(19.169,y,z,[[1,-.004],[1,.004]],ledge,9,38)
      B(10.474,2.087,E+s*4.576,5.974,4.184,6.115,0xa28f76,6)
      for(let j=0;j<7;j++){
         const v=E+s*(1.562+j*1.021)
         B(13.536,2.084,v,.151,4.158,.056,bronze,3)
         B(13.629,2.098,v,.063,4.11,.037,gilded,3)
      }
      for(let y of [.115,3.626,4.082])B(13.538,y,E+s*4.591,.166,.061,6.012,gilded,3)
      for(let j=0;j<5;j++){
         const v=E+s*(6.84+j*1.112)
         gates.push([16.387,0,v,0])
         if(j<4)pane(16.358,.661,v+s*.377,.526,.754,Q)
      }
      B(10.208,4.114,E+s*1.254,5.441,.042,.067,light,5)
      B(10.085,.121,E+1.468*s,5.137,.193,.092,bronze,3)
      for(let j=0;j<3;j++){
         const x=8.619+j*1.518
         B(x,1.643,E+1.46*s,1.194,3.291,.103,bronze,3)
         B(x,1.606,E+1.389*s,1.111,3.196,.069,brass,3)
         B(x,1.619,E+1.328*s,.026,3.212,.041,bronze,7)
      }
      B(7.528,2.062,E+s*9.841,.163,4.127,4.194,0xc6b385,6)
      for(let j=0;j<3;j++)for(let t=0;t<4;t++)B(8.606+j*1.947,4.126,E+s*(8.202+t*1.09),.119,.072,.119,light,5)
   }
   instances('Vanderbilt · card readers',gates,({B})=>{
      for(let s of S){
         B(s*.518,.483,0,.135,.989,.198,0x44362c,3)
         B(s*.524,.053,0,.163,.092,.224,bronze,3)
         B(s*.524,.811,0,.167,.247,.217,brass,3)
      }
      B(0,.995,0,1.236,.064,.221,bronze,3)
      B(0,1.048,0,1.237,.054,.232,onyx,7)
      B(.377,1.077,0,.213,.024,.137,0x303438,7)
      B(.431,1.093,0,.043,.012,.094,0x39c7a4,5)
   })
   B(7.506,2.117,E,.123,4.16,2.918,0x35383c,7)
   B(7.611,2.067,E,.112,4.029,.094,gilded,3)
   for(let j=-4;j<=4;j++){
      B(12.441,4.098,E+j*2.692,.082,.064,.085,light,5)
      B(11.262,4.118,E+j*2.692,.084,.093,.077,light,5)
   }
   // Hammered bronze reception island and two potted cascading phalaenopsis.
   B(16.432,.071,E,1.034,.153,7.217,onyx,7)
   B(16.432,.512,E,1.126,.815,7.362,0xa18d70,2)
   B(16.432,.994,E,1.168,.167,7.384,0x282124,7)
   for(let j of [-1,1])B(17.003,.514,E+j*1.264,.027,.804,.021,bronze,3)
   for(const s of S){
      const z=E+s*3.224
      lathe(16.571,1.084,z,[[.096,0],[.109,.047],[.121,.342],[.131,.369],[.132,.393],[.114,.395],[.111,.377],[.001,.376]],brass,3,13)
      for(let j=0;j<7;j++){
         const a=2.397*j,u=16.571+.107*cos(a),v=z+.093*sin(a)
         sphere(u,1.505,v,.193,.033,.089,j%2?0x1c552c:green,0,-a,.005,.208)
      }
      for(let j=-1;j<=1;j++){
         const u=16.579+j*.061,h=1.919+.044*j,v=z+j*.128
         R(16.579,1.403,z,u,h,v,.008,green,0,4)
         R(u,h,v,u+.028,h+.026,v-.198*s,.009,green,0,4)
         for(let t=0;t<6;t++){
            const a=v-s*t*.039,b=h+.042-.007*(t-2)**2
            sphere(u+.049,b,a,.054,.061,.048,0xeee9df,0,.147*t)
            if(t%2)sphere(u+.093,b-.014,a,.031,.028,.028,gold,0)
         }
      }
      B(16.119,1.226,E+s*1.898,.061,.321,.524,iron,7,.046*s,0,.119)
      B(16.119,1.135,E+s*1.898,.182,.078,.171,bronze,3)
   }
}
function mobile({H,k}){
   // The 540 bronze elements in the wall installation catch the roof
   // lights on their folded edges. Wires and shadows share one mesh.
   const plates=[],chains=[],r=k.rng(9982)
   for(let i=0;i<30;i++)for(let j=0;j<18;j++){
      const x=14.183+r()*.271,z=E+(i-14.5)*.758+(j%2?.188:-.181),y=4.779+j*.333+.107*sin(.802*i+.769*j)
      const sz=.948+r()*.117
      plates.push([x,y,z,.018+r()*.317,sz,sz,sz,[0xcfaa7b,0xd8b065,0xe5c798,0xb49365][floor(r()*4)]])
      if(j===17)chains.push([x,y,z,0,.009,max(.063,10.931-y),.009])
   }
   H.instances('Vanderbilt · folded bronze frieze',plates,({B,F})=>{
      B(0,0,0,.112,.094,.494,0xe2c897,3,0,.374)
      F([.069,-.047,.236],[.069,.148,-.231],[.069,.097,-.249],[.069,-.093,.224],0xe7bc76,3)
      B(-.141,-.026,.044,.201,.032,.038,bronze,3)
   })
   H.instances('Vanderbilt · suspension',chains,({B})=>B(0,.5,0,1,1,1,brass,3))
}
function plazaSigns(H){
   // Existing approach signposts share the entrance lettering sheet. Place
   // the plaques between the posts, leaving the gaps in the bollards clear.
   const {B,G,panel}=H
   for(let z of [-28.556,28.573])for(let s of S){
      panel(38.731,1.448,z+s*.053,.565,.808,[177,1026,173,249,10],s<0?PI:0)
      panel(38.731+s*.568,1.448,z+s*.053,.012,.799,brass,s<0?PI:0,3)
      panel(38.731-s*.568,1.448,z+s*.053,.012,.799,brass,s<0?PI:0,3)
      for(let t of S)panel(38.731+t*.421,1.446,z+s*.054,.228,.792,0x171a1c,0,0)
   }
}
function portal({H,pane,k},i){
   const {G,B,lathe,frame,panel}=H,x=i?31.84:30.44,z=i?13.729:-22.972
   G(x,0,z,Q,()=>{
      for(let s of S){
         B(1.392*s,2.151,0,.171,4.354,.262,iron,7)
         B(1.384*s,2.125,.157,.137,4.252,.099,brass,3)
         B(1.392*s,7.616,0,.096,6.752,.115,bronze,3)
         G(1.267*s,0,-.641,.122*s,()=>{
            pane(0,1.747,0,1.245,3.435,Q)
            for(let y of [.115,3.417])B(0,y,0,.077,.154,1.235,brass,3)
            B(0,1.791,-.583,.079,3.217,.069,bronze,3)
            B(-.084*s,1.283,-.398,.054,.671,.042,gilded,3)
         })
      }
      // Flush directional and observation-deck cases mounted to either
      // side of each opening. The passenger path stays at its full width.
      for(let s of S){
         const u=s*(i&&s>0?2.284:2.467),v=s>0?[354,1026,174,250,10]:[0,1026,171,251,10]
         B(u,1.39,.069,.852,1.482,.118,onyx,7)
         B(u,.802,.154,.756,.214,.081,iron,7)
         B(u,1.517,.142,.828,1.234,.053,bronze,3)
         frame(u,1.517,.187,.829,1.239,.022,.057,brass,3)
         panel(u,1.521,.192,.771,1.163,v)
         for(let y of [.611,2.157])B(u,y,.081,.921,.029,.049,bronze,3)
         for(let y of [1.126,1.773]){
            B(s*1.396,y,.231,.097,.124,.06,steel,3)
            B(s*1.397,y,.277,.05,.09,.043,bright,2)
         }
         B(s*1.389,.201,.226,.18,.392,.048,bronze,3)
      }
      B(0,3.621,0,2.824,.21,.278,bronze,3)
      B(0,4.131,.713,7.001,.152,2.211,iron,7)
      k.night?.light(0,3.94,1.533,0xffefc3,2.213,'store')
      B(0,4.072,1.869,7.079,.145,.11,brass,3)
      B(0,3.734,1.756,6.751,.602,.192,black,7)
      panel(0,3.733,1.882,6.669,.554,[0,145,1536,126,10])
      B(0,3.246,1.742,6.749,.362,.187,iron,7)
      panel(0,3.248,1.855,5.224,.339,[533,1147,997,64,10])
      for(let j of [-2,-1,0,1,2]){
         B(j*1.348,4.018,.788,.067,.071,1.475,steel,3)
         B(j*1.348,3.975,.857,.034,.019,1.023,bright,5)
      }
      B(0,4.016,1.598,6.562,.023,.041,bright,5)
      pane(0,7.569,0,2.678,6.827)
      pane(0,3.858,0,2.534,.267)
      B(0,7.771,-.011,2.669,.086,.121,bronze,3)
      B(0,.012,-1.773,2.401,.022,3.357,0x42423e,7)
   })
   for(let [u,v] of i?[[26.799,8.894],[26.799,18.621]]:[[26.842,-27.893],[26.993,-18.341]]){
      lathe(u,0,v,[[.883,0],[.887,.029],[.844,.097],[.844,11.062],[.887,11.102],[.89,11.234]],0xf1efea,1,27)
   }
   const f=flight[i],n=i?1:-1
   // Where the station runs along the street, reinforce the railing at
   // the lip and give the stair a visible destination from outside.
   const rear=i?7.218:-17.236
   G(14.213,0,rear+n*.147,i?0:PI,()=>{
      B(0,2.718,.002,18.014,.168,.068,steel,3)
      B(0,2.79,.054,18.001,.025,.062,brass,3)
      B(0,2.63,.077,18.001,.023,.023,bright,5)
      for(let j=-3;j<=3;j++)B(j*2.573,.398,.041,.031,.737,.049,steel,3)
      B(0,.191,.026,18.058,.122,.061,iron,7)
      panel(0,4.127,.043,13.974,.987,[0,284,1024,77,0])
      panel(0,3.338,.05,9.657,.526,[0,443,1024,77,0])
      for(let s of S){
         B(s*8.783,3.801,.083,.138,1.559,.176,bronze,3)
         B(s*8.784,3.805,.192,.079,1.271,.048,bright,5)
      }
   })
   G(23.041,0,f,Q,()=>{
      B(0,3.221,0,6.227,.908,.134,0x141c1c,7)
      panel(0,3.364,.086,5.146,.597,[533,1026,998,115,10])
      panel(0,2.921,.086,4.109,.261,[533,1147,998,64,10])
      panel(0,3.223,-.085,5.934,.514,[i?770:0,801,766,66,10],PI)
      for(let s of S){
         B(s*2.415,7.453,0,.062,7.545,.068,steel,3)
         B(s*2.415,3.689,0,.183,.131,.163,bronze,3)
      }
      B(0,2.758,0,5.986,.017,.092,bright,5)
   })
   // Hemmed bronze return, dark casing, and a reflected light line just
   // below each frosted cylindrical capital.
   for(let [u,v] of i?[[26.799,8.894],[26.799,18.621]]:[[26.842,-27.893],[26.993,-18.341]]){
      lathe(u,0,v,[[.895,.012],[.898,.134],[.849,.152]],bronze,3,28)
      lathe(u,0,v,[[.851,10.82],[.898,10.835],[.899,10.972],[.854,10.994]],brass,3,28)
      lathe(u,0,v,[[.861,10.783],[.857,10.811]],bright,5,28)
   }
   B(28.559,11.228,f,5.601,.126,11.101,copper,4)
   if(i){
      H.F([25.739,11.154,19.146],[31.826,11.154,19.146],[31.826,11.154,20.476],[25.739,11.154,skew(25.739)],copper,4)
   }
   for(let j=-4;j<=4;j++)B(28.859,11.121,f+j*1.113,5.721,.048,.053,amber,5)
   for(let j=0;j<10;j++){
      const u=1.634+j*2.547,v=i?skew(u): -30.26
      const w=abs(v-rear)
      B(u,11.224,(v+rear)*.5,.055,.149,w-.392,steel,3)
      if(j>0&&j%2===0)B(u+.082,11.208,(v+rear)*.5,.034,.083,w-.678,bright,5)
   }
   for(let t=-1;t<=1;t++){
      B(13.462,11.191,f+t*4.362,22.647,.211,.331,iron,7)
      B(13.47,11.067,f+t*4.362,22.596,.032,.072,light,5)
   }
   for(let j=0;j<9;j++)for(let t=-2;t<=2;t++){
      const u=2.417+j*2.721,v=f+t*2.553
      B(u,11.275,v,.099,.086,.103,bright,5)
   }
   panel(27.644,2.869,i?7.374:-17.392,1.814,.479,[770,874,766,69,10],i?0:PI)
}
})()

