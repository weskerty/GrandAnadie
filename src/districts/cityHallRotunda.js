// City Hall · Central public rooms. The rotunda uses one local system
// shared by every tread, handrail, arch and the walking controller.
// See research/cityHallRotunda.md for sources and interpretive choices.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,hypot,atan2,sqrt,ceil,round,PI:pi}=Math
const both=[-1,1],tau=pi*2,H=pi*.5,bay=tau/10
const floorY=2.63,upper=5.391,center=-4.842
const lowerCount=7,turnCount=24,stepHeight=upper/(lowerCount+turnCount),landing=lowerCount*stepHeight
const a0=.362,a1=pi-.374,inner=3.093,outer=4.871,middle=(inner+outer)*.5
const start=.358,run=2.238,back=5.382,cap=start+run,backEnd=back+run
const arcR=5.223,galleryR=7.731
const level=y=>y-floorY-1.655
const turn=(s,a,r)=>[s*r*sin(a),center-r*cos(a)]
const angle=(x,z)=>atan2(abs(x),center-z)
function height(t,n){
   return stepHeight*min(n,max(0,ceil(t*n-1e-7)))
}
function axisHeight(t){
   return t<cap?height((t-start)/run,lowerCount):t<back?landing:landing-height((t-back)/run,lowerCount)
}
function turnHeight(a){
   return landing+height((a-a0)/(a1-a0),turnCount)
}
// A continuous landing above the entrance is shared between both
// stair heads. Beneath that landing the colonnade is open at grade.
function roomHeight(x,z,y){
   const u=abs(x),t=center-z,r=hypot(x,t),a=angle(x,z),q=level(y)
   if(q>upper-.819&&(r>=outer-.012||a>a1))return upper
   if(r>inner-.096&&r<outer+.031&&q>landing-.326){
      if(a>a1)return upper
      if(a>=a0)return turnHeight(a)
   }
   if(t>start&&t<=backEnd&&u<1.765)return axisHeight(t)
   return 0
}
function roomBlock(x,z,y){
   const u=abs(x),t=center-z,r=hypot(x,t),a=angle(x,z),q=level(y)
   const high=q>upper-.819
   if(high&&t<0&&r>4.657&&r<5.232&&u>.954)return true
   // Open head and rear landings, with real margins for the ironwork.
   if(r<outer+.056){
      if(q>landing-.326&&r>inner-.083){
         if(a<a0){
            if(high)return true
            if(t>4.303&&u>1.018)return true
            if(r<inner+.234&&u>.919)return true
            return false
         }
         if(high&&a<a1-.674)return true
         if(a>a1&&r>4.431)return u>1.103
         return r<inner+.209||r>outer-.394
      }
      if(q>2.07)return true
      if(r>arcR-.836&&abs(a/bay-round(a/bay))>.266)return true
      if(t>start-.243&&t<cap+.772){
         if(u<1.086)return false
         if(u<1.739)return true
      }
      if(t>=cap&&u<1.793)return u>1.269
      if(a<1.379&&r>inner-.199)return true
      // Visitors can pass under both completed flights and across the
      // front. A pier and the low underside close each back corner.
      if(r>outer-.224&&a<1.748)return true
      return false
   }
   const entry=u<1.103&&t<0
   if(high&&r<5.239&&!entry)return true
   if(!high&&t>4.202&&t<backEnd+.151&&u<1.739)return u>1.001
   if(!high&&r<5.418&&a<1.723)return true
   if(r<5.864){
      const q=abs(a/bay-round(a/bay))
      if(high&&(q>.356&&abs(r-arcR)<.559))return true
      if(!high&&(q>.277&&abs(r-arcR)<.651))return true
   }
   if(high){
      if(z>1.928&&u<1.052)return z>2.192&&!window.CityHallRooms?.governor
      if(x>6.844&&abs(t)<.863)return x>7.193&&!window.CityHallRooms?.chamber
      return r>6.959
   }
   if(t>6.283&&u<1.101)return t>10.844
   if(z>1.479&&u>=1.227&&u<2.339||z>1.163&&u>3.721)return true
   if(z>1.406&&u<1.214||z>1.062&&u>2.483&&u<3.615)return false
   return r>7.149
}
function floor(x,z,y){
   if(abs(x)>32.98||z< -17.811||z>11.039&&!(level(y)>upper-.819&&z<=14.991&&abs(x)<9.141))return
   const q=level(y)-upper
   if(q>-.819&&x>7.241&&z<=2.222&&window.CityHallRooms?.chamberDeck){
      return floorY+upper+window.CityHallRooms.chamberDeck(x,z,q)
   }
   return floorY+roomHeight(x,z,y)
}
function boundary(x,z,y){
   const u=abs(x),high=level(y)>upper-.819
   if(abs(u-8.434)<.183&&z>14.969&&z<19.637)return true
   if(u>33.231||z< -17.94||z>17.943)return false
   if(high&&z>2.222&&z<15.029&&u<20.983){
      const rooms=window.CityHallRooms
      return !rooms?.governor||rooms.governorBlock(x,z)
   }
   if(z>11.432){
      const leaf=abs(x-round(x/3.28)*3.28)
      if(z<12.279&&u<8.572&&leaf>.724&&(leaf<1.214||z<11.734))return true
      return u>20.868||u>=8.572&&z<11.591
   }
   if(z< -14.54&&u>9.215)return false
   if(u>8.589&&z>11.08)return u>20.85||z<11.591
   if(high){
      const suites=window.CityHallRooms
      if(z>2.222)return !suites?.governor||suites.governorBlock(x,z)
      if(x>7.241)return !suites?.chamber||suites.chamberBlock(x,z,level(y)-upper)
      return roomBlock(x,z,y)
   }
   if(z>=2.122){
      if(u>8.044)return true
      if(z>10.376)return abs(x-3.28*round(x/3.28))>.734||u>7.322
      if(z>7.556&&z<8.479)return abs(x-3.28*round(x/3.28))>.941||u>7.66
      if(z<4.071){
         if(u<1.139)return false
         return u<2.494||u>3.611
      }
      return false
   }
   return roomBlock(x,z,y)
}
function prepareView(g,eye,o){
   const d=g.userData
   if(!d.hallPartition)return
   if(!d.hallSections){
      const parts=[[],[],[],[]]
      for(let i=0;i<g.children.length;i++){
         const mesh=g.children[i],part=mesh.material?.userData?.hallBand
         const band=part||(mesh.name?.startsWith('City Hall ')&&mesh.name.endsWith('reflected visitors')?1:0)
         parts[band].push(i)
      }
      d.hallSections=parts
   }
   const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y-floorY
   const near=z>-18.277&&z<15.225&&abs(x)<33.376&&y<15.401
   const approach=z>=10&&z<62&&abs(x)<8.626+.683*(z-10)&&y<6.047
   const visible=near||approach
   const upperRooms=near&&y>upper-1.839&&z<15.178
   const governor=upperRooms&&(x<7.121||z>1.582)
   const council=upperRooms&&z<2.081
   if(d.hallVisible===visible&&d.hallRooms===upperRooms&&d.hallGovernor===governor&&d.hallCouncil===council)return
   d.hallVisible=visible;d.hallRooms=upperRooms;d.hallGovernor=governor;d.hallCouncil=council
   const mask=[true,visible,governor,council]
   for(let n=1;n<=3;n++)for(const i of d.hallSections[n])g.children[i].visible=mask[n]
}
function attach(object){
   const outsideWalk=object.walk,outsideBlock=object.block,wall=object.walls
   object.phased=true;object.phaseMid=true;object.nearRange=146
   object.init=function(){
      if(!window.CityHallArt?.materials||!window.CityHallRotunda?.build){
         this.walls=wall;this.walk=outsideWalk;this.block=outsideBlock
         delete this.prepareView
         return
      }
      this.walls=[]
      this.prepareView=prepareView
      this.walk=(x,z,y)=>floor(x,z,y)??outsideWalk(x,z)
      this.block=(x,z,y)=>outsideBlock(x,z)||boundary(x,z,y)
   }
}
const plan={floorY,upper,center,lowerCount,turnCount,stepHeight,landing,a0,a1,inner,outer,middle,start,run,back,cap,backEnd,arcR,galleryR,turn,turnHeight,axisHeight,angle,bay}
function atelier(k,m){
   const {T,box:B,plane:P,group:G,rod:R}=k
   const C=k.eco,mat=new T.Matrix4(),scale=new T.Vector3()
   const diskG=new T.CircleGeometry(1,40),pane=new T.PlaneGeometry(1,1)
   const low=new T.IcosahedronGeometry(1,0),pearl=new T.SphereGeometry(1,C?6:9,C?4:6)
   const torus=new T.TorusGeometry(1,.173,4,C?9:13)
   const plate=(key,x,y,z,w,h,rot=0,slope=0,tilt=0,sign=m.paint)=>{
      const [u,v,a,b]=m.atlas[key],uv=pane.attributes.uv
      const l=(u+2)/m.width,r=(u+a-2)/m.width,A=1-(v+2)/m.height,D=1-(v+b-2)/m.height
      uv.setXY(0,l,A);uv.setXY(1,r,A);uv.setXY(2,l,D);uv.setXY(3,r,D)
      k.add(pane,sign,mat.makeRotationFromEuler(new T.Euler(slope,rot,tilt,'YXZ')).scale(scale.set(w,h,1)).setPosition(x,y,z))
   }
   const orb=(x,y,z,w,h,d,col,angle=0,shape=false)=>{
      k.add(shape?low:pearl,col,mat.makeRotationZ(angle).scale(scale.set(w,h,d)).setPosition(x,y,z))
   }
   function disc(x,y,z,r,col,flat=true){
      k.add(diskG,col,mat.makeRotationX(flat?H:0).scale(scale.set(r,r,1)).setPosition(x,y,z))
   }
   function hoop(x,y,z,r,col,flat=false){
      k.add(torus,col,mat.makeRotationX(flat?H:0).scale(scale.set(r,r,r)).setPosition(x,y,z))
   }
   function lathe(x,z,y,profile,col,n=12){
      const g=new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),n)
      k.add(g,col,mat.makeTranslation(x,y,z))
   }
   const wire=(x,y,X,Y,z,r,col,d=r)=>B((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y),r,d,col,0,0,atan2(Y-y,X-x))
   function net(n,r,surface,col){
      const p=[],uv=[],index=[]
      for(let j=0,h=0;j<=r;j++)for(let i=0;i<=n;i++,h++){
         const u=i/n,v=j/r
         const [x,y,z,U=u,V=v]=surface(u,v,i,j)
         p.push(x,y,z);uv.push(U,V)
         if(i&&j)index.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(index);k.add(g,col)
   }
   function turn(a,r,fn,y=0){
      G(r*sin(a),y,center+r*cos(a),a+pi,fn)
   }
   function ring(r,R,y,a,b,col,n=24){
      net(n,1,(u,v)=>{
         const t=a+(b-a)*u,q=r+(R-r)*v
         return [sin(t)*q,y,center+cos(t)*q,t*q,q]
      },col)
   }
   function drum(r,y,Y,a,b,col,n=24){
      net(n,1,(u,v)=>{
         const t=a+(b-a)*u,h=y+v*(Y-y)
         return [sin(t)*r,h,center+cos(t)*r,t*r,h]
      },col)
   }
   function strip(x,y,z,w,h,d,col,r=.071){
      for(let s of both){
         B(x+s*w*.5,y,z,r,h+r,d,col)
         B(x,y+s*h*.5,z,w-r,r,d,col)
      }
   }
   function arc(x,y,z,r,h,t,d,col,n=16){
      const s=(u,q)=>[x+cos(u*pi)*(r+q),y+sin(u*pi)*(h+q)]
      net(n,1,(u,v)=>[...s(u,t*(.5-v)),z+d*.5],col)
      if(d>0){
         net(n,1,(u,v)=>[...s(u,t*(v-.5)),z-d*.5],col)
         for(let q of both)net(n,1,(u,v)=>[...s(u,q*t*.5),z+d*(v-.5)],col)
      }
   }
   function fan(x,y,z,r,h,col,n=20){
      net(n,1,(u,v)=>[x+r*cos(u*pi),y+h*v*sin(u*pi),z],col)
   }
   function opening(x,y,z,r,h,H,col,n=20){
      net(n,1,(u,v)=>{
         const a=(1-u)*pi
         return [x+r*cos(a),(y+h*sin(a))*(1-v)+H*v,z]
      },col)
   }
   function key(x,y,z,col,w=.287){
      B(x,y,z,w,.371,.253,col)
      B(x,y+.188,z+.025,w+.106,.105,.286,m.ivory)
      for(let s of both){
         orb(x+s*w*.336,y+.043,z+.116,w*.18,.106,.09,m.stone,.081*s)
         B(x+s*w*.337,y-.069,z+.153,.029,.201,.035,m.recess,0,.26)
      }
      B(x,y-.121,z+.121,w*.454,.086,.087,m.light)
   }
   function shadow(x,y,z,w,d){
      if(m.shadow)P(x,y,z,w,d,m.shadow,0,-H)
   }
   const f={k,m,T,C,B,G,P,R,plate,orb,disc,hoop,lathe,wire,net,turn,ring,drum,strip,arc,fan,opening,key,shadow}
   return Object.assign(f,{
      pillar:(...a)=>pillar(f,...a),leaf:(...a)=>leaf(f,...a),pendant:(...a)=>pendant(f,...a),
      door:(...a)=>door(f,...a),frame:(...a)=>frame(f,...a),blossom:(...a)=>blossom(f,...a)
   })
}
function leaf(f,x,y,z,w,h,d,rot,color,tilt=0){
   const {net,C}=f
   net(2,C?2:4,(u,v)=>{
      const a=2*u-1,b=h*v
      const t=a*w*(.163+.336*sin(v*pi))
      const q=d*(v*v*(3.-v*1.987)-abs(a)*.277)
      return [x+t*cos(rot)+q*sin(rot)+b*tilt,y+b-.041*abs(t),z-t*sin(rot)+q*cos(rot)]
   },color)
}
function blossom(f,x,y,z,r,col,flat=true,n=10){
   const {B,P,R,orb,disc,m,C}=f
   if(flat)disc(x,y+.007,z,r,col)
   else disc(x,y,z,r,col,false)
   for(let i=0;i<n;i++){
      const a=tau*i/n,c=cos(a),s=sin(a)
      const l=.566*r
      if(flat){
         B(x+l*s,y-.018,z+l*c,.272*r,.061*r,.617*r,i%2?m.plaster:m.ivory,a,.127,0)
      }else orb(x+l*c,y+l*s,z+r*.07,.366*r,.162*r,.116*r,i%2?m.plaster:m.ivory,a,true)
   }
   if(flat)orb(x,y-.026,z,.267*r,.207*r,.267*r,m.cornice)
   else orb(x,y,z+r*.12,.217*r,.232*r,.177*r,m.cornice)
}
// Twenty-four regular strokes cut each upper shaft, then open the
// capitals into two staggered rings of leaves and curled volutes.
function pillar(f,x,y,z,r,h,wall=false){
   const {B,P,G,orb,R,lathe,net,hoop,leaf,C,m}=f
   const top=h-r*2.361,N=C?48:72
   G(x,y,z,0,()=>{
      B(0,.081,0,r*2.771,.162,r*2.771,m.base)
      lathe(0,0,0,[[.148,r*1.337],[.211,r*1.343],[.253,r*1.167],[.306,r*1.233],[.364,r*1.146],[.412,r],[.451,r*1.033]],m.stone,C?12:24)
      net(N,2,(u,v,i)=>{
         const a=u*tau,scale=1-.079*v+.037*sin(v*pi)
         const w=r*scale*(i%(C?2:3)? .949:1.007)
         return [sin(a)*w,.448+(top-.448)*v,cos(a)*w]
      },wall?m.light:m.pillar)
      if(!C)for(let i=0;i<24;i++){
         const a=(i+.515)*tau/24
         G(0,0,0,a,()=>B(0,(top+.436)*.5,r*.927,.0176,top-.503,.011,m.stone,0,-.006))
      }
      lathe(0,0,top-.023,[[0,.962*r],[.052,1.076*r],[.113,.982*r],[r*1.191,1.147*r],[r*1.801,r*1.391],[r*1.878,r*1.318]],m.cornice,16)
      for(let j=0;j<2;j++){
         const n=C?8:12
         for(let i=0;i<n;i++){
            const a=(i+j*.5)*tau/n
            if(wall&&cos(a)<-.47)continue
            G(0,top,0,a,()=>{
               const v=j*r*.762+.08
               leaf(0,v,r*(.953+j*.071),r*.613,r*1.174,r*.487,0,j?m.light:m.marble)
               orb(0,v+r*.994,r*1.369,r*.156,r*.228,r*.193,m.light,0,true)
               if(!C){
                  B(0,v+r*.658,r*1.191,r*.049,.638*r,.05*r,m.cornice,0,.392)
                  for(let t of both)leaf(t*r*.174,v+r*.196,r*1.109,r*.202,r*.673,r*.211,0,m.ivory,.041*t)
               }
            })
         }
      }
      for(let j=0;j<4;j++)G(0,h-.269,0,j*H,()=>{
         B(0,.096,r*1.244,r*2.718,.067,.139,m.marble)
         B(0,.158,r*1.329,r*2.907,.064,.146,m.light)
         for(let s of both){
            hoop(s*r*.969,.017,r*1.349,r*.273,m.light)
            orb(s*r*.969,.017,r*1.418,r*.149,r*.143,r*.121,m.stone,0,true)
         }
      })
      B(0,h-.042,0,r*3.074,.104,r*3.074,m.ivory)
   })
}
function pendant(f,x,y,z,drop=.98,scale=1,glow=true){
   const {B,G,P,R,orb,lathe,disc,m,C}=f
   G(x,y,z,0,()=>{
      const r=.161*scale
      R(0,-.056,0,0,-drop+.096,0,.013,m.bronze,6)
      lathe(0,0,-.128,[[.003,.031],[.057,.086],[.12,.193],[.147,.207]],m.gold,10)
      lathe(0,0,-drop,[[0,r*.851],[.044,r*.923],[.076,r*.603],[.116,r*.295]],m.bronze,10)
      orb(0,-drop-r*.596,0,r,r*1.044,r,m.lamp)
      if(glow){
         P(0,-drop-r*.666,0,r*5.358,r*5.358,m.halo)
         P(0,-drop-r*.669,0,r*5.315,r*5.315,m.halo,H)
      }
   })
}
function frame(f,x,y,z,w,h,work='regent',color=f.m.gold){
   const {B,P,G,R,plate,strip,orb,m,C}=f
   B(x,y,z,w+.219,h+.218,.142,m.dark)
   plate(work,x,y,z+.084,w,h)
   for(let [q,d,r,col] of [[0,.12,.039,m.edge],[.071,.146,.063,m.bronze],[.154,.196,.118,color],[.251,.161,.034,m.edge]])
      strip(x,y,z+d-.033,w+q,h+q,.081,col,r)
   for(let s of both)for(let t of both){
      const X=x+s*(w+.153)*.5,Y=y+t*(h+.153)*.5
      B(X,Y,z+.193,.141,.144,.087,m.gold,0,0,pi*.25)
      orb(X,Y,z+.246,.043,.067,.043,m.edge,0,true)
   }
}
function door(f,x,y,z,w,h,open=false,wood=false,peak=1){
   const {B,P,G,plate,wire,orb,strip,net,m,C}=f
   const rim=wood?m.oak:m.plaster,raised=wood?m.mahogany:m.ivory
   G(x,y,z,0,()=>{
      for(let s of both){
         const X=s*(w*.5+.104)
         B(X,h*.5,0,.209,h,.291,rim)
         B(X+s*.091,h*.5,.162,.072,h,.087,raised)
         B(X-s*.081,h*.5,.164,.051,h,.074,raised)
         B(X,.191,.023,.316,.382,.333,raised)
         B(X,h-.076,.037,.306,.128,.373,raised)
         const half=w*.5-.037
         G(s*(w*.5-.012),0,-.017,open?s*open*1.376:0,()=>{
            const u=-s*half*.5
            B(u,h*.497,0,half,h-.044,.102,wood?m.mahogany:m.wash)
            for(let [a,b] of [[.243,.344],[.661,.379]]){
               const ww=half-.211,hh=h*b
               B(u,a*h,.047,ww,hh,.053,wood?m.dark:m.celadon)
               strip(u,a*h,.077,ww+.039,hh+.034,.053,raised,.061)
               strip(u,a*h,.09,ww-.062,hh-.062,.037,rim,.037)
               if(open)strip(u,a*h,-.071,ww+.039,hh+.034,.057,raised,.061)
            }
            B(u-s*half*.361,1.123,.083,.086,.238,.077,m.bronze)
            orb(u-s*half*.361,1.126,.151,.045,.049,.053,m.gold)
         })
      }
      B(0,h+.116,0,w+.421,.265,.289,rim)
      B(0,h+.237,.053,w+.622,.091,.384,raised)
      B(0,h+.326,.017,w+.701,.081,.439,rim)
      if(peak){
         net(2,1,(u,v)=>[(u-.5)*(w+.613),h+.339+.427*(1-abs(2*u-1))*v,0],rim)
         for(let s of both){
            wire(0,h+.817,s*(w*.5+.382),h+.364,.116,.101,raised,.443)
            wire(0,h+.717,s*(w*.5+.368),h+.247,.154,.061,rim,.202)
         }
      }
   })
}
function shell(k,m){
   const B=k.box
   // Retain the full survey outline. The attic is hollow below the
   // restored coffered dome, and the lower porch cuts through the wall.
   for(let s of both){
      B(s*33.063,6.83,-1.7,.224,14.02,25.43,m.chalk)
      B(s*21.215,6.83,10.908,23.889,14.02,.214,m.chalk)
      B(s*20.711,13.633,-1.703,24.716,.414,25.236,m.chalk)
      B(s*17.323,6.83,-14.298,31.338,14.02,.234,m.chalk)
      B(s*8.887,6.393,10.909,.871,13.341,.229,m.chalk)
      B(s*8.779,6.611,-15.617,.265,13.713,2.438,m.chalk)
   }
   B(0,13.614,11.048,17.813,.347,1.476,m.chalk)
   B(0,13.723,-13.514,17.822,.336,1.682,m.chalk)
}
// Five doors align with the porch columns and the first interior arcade.
function portico(k,m){
   const f=atelier(k,m)
   const {B,G,P,R,arc,fan,opening,strip,wire,orb,key}=f
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   G(0,floorY,0,0,()=>{
      for(let j=-2;j<=2;j++)stage(function porchDoor(){
         const x=j*3.28
         G(x,0,0,0,()=>{
            for(let s of both){
               B(s*1.381,2.424,-.141,.501,4.867,.447,m.marble)
               B(s*1.203,1.441,.023,.161,2.907,.293,m.base)
               B(s*1.204,2.745,.086,.231,.121,.353,m.light)
               B(s*1.191,.264,.101,.239,.522,.376,m.marble)
               G(s*1.104,0,-.131,s*1.503,()=>{
                  // The leaves are folded outward clear of the aisle.
                  const u=-s*.514
                  B(u,1.319,0,1.029,2.637,.103,m.mahogany)
                  for(let t of both){
                     B(u,1.455,t*.066,.837,1.856,.037,m.haze)
                     strip(u,1.457,t*.104,.843,1.913,.064,m.oak,.081)
                     B(u,.244,t*.062,.816,.284,.056,m.dark)
                     strip(u,.237,t*.117,.799,.296,.05,m.mahogany,.038)
                     for(let yy of [.937,1.392,1.884,2.314])B(u,yy,t*.099,.819,.034,.054,m.mahogany)
                     B(u,1.445,t*.103,.033,1.871,.044,m.mahogany)
                     R(2*u+s*.104,.994,.151*t,2*u+s*.104,1.34,.151*t,.025,m.gold,7)
                     B(2*u+s*.104,1.046,.118*t,.076,.195,.065,m.bronze)
                  }
               })
            }
            B(0,2.734,-.084,2.201,.176,.324,m.mahogany)
            fan(0,2.807,-.135,1.117,1.092,m.haze)
            for(let s of both){
               const z=s<0?-.345:.109
               arc(0,2.813,z,1.198,1.179,.181,.316,m.marble,22)
               arc(0,2.813,z+.071*s,1.079,1.058,.072,.171,m.mahogany,22)
               for(let q=1;q<10;q++)wire(0,2.81,1.082*cos(q*pi/10),2.81+1.062*sin(q*pi/10),z,.043,m.oak,.073)
               arc(0,2.812,z,.424,.424,.061,.072,m.gold,12)
            }
            opening(0,2.81,-.068,1.135,1.118,4.979,m.marble)
            opening(0,2.81,-.289,1.135,1.118,4.979,m.light)
            key(0,4.022,.189,m.light)
         })
      })
      for(let i=0;i<=5;i++){
         stage(function doorSurround(){
         const x=3.28*(i-2.5)
         B(x,2.38,.033,.204,4.818,.314,m.stone)
         B(x,2.431,.236,.092,4.87,.121,m.marble)
         B(x,.301,.103,.497,.653,.483,m.base)
         B(x,4.068,.124,.469,.239,.443,m.light)
         })
      }
   })
}
function entranceHall(f,stage){
   const {B,G,P,arc,opening,wire,disc,orb,key,strip,door,pendant,blossom,net,m,C}=f
   // The raking stairs outside and the first marble interior surface
   // meet at the inner edge of the doors. The black runner leads north.
   B(0,-.117,-1.849,17.866,.234,25.698,m.floor)
   B(0,-.117,-15.804,3.481,.234,2.212,m.floor)
   B(0,.005,5.487,1.937,.011,10.877,m.runner)
   B(0,4.893,7.051,17.803,.424,8.191,m.plaster)
   for(let s of both){
      G(8.641*s,0,7.143,-s*H,()=>{
         B(0,2.417,-.131,7.841,5.12,.263,m.marble)
         for(let t of both){
            G(t*1.929,0,0,0,()=>{
               door(0,0,.091,1.657,2.761,false,true,1)
               arc(0,2.723,.116,1.468,1.443,.163,.249,m.stone)
               arc(0,2.723,.191,1.341,1.326,.071,.158,m.light)
               key(0,4.221,.191,m.marble)
               for(let q of both){
                  B(q*1.481,1.376,.096,.218,2.752,.297,m.stone)
                  B(q*1.479,2.715,.148,.336,.128,.334,m.marble)
                  B(q*1.48,.216,.151,.342,.437,.367,m.base)
               }
            })
         }
      })
   }
   // Vault the transverse entrance corridor in front of the rotunda.
   for(let j=-2;j<=2;j++)stage(function lobbyChandeliers(){
      const x=j*3.28
      G(x,0,8.028,0,()=>{
         G(0,0,1.396,0,()=>{
            B(0,4.719,0,3.154,.147,2.679,m.light)
            strip(0,4.566,0,3.082,.121,2.664,m.cornice,.091)
            B(0,4.553,0,2.799,.193,2.519,m.plaster)
            blossom(0,4.449,0,.429,m.light,true,12)
            if((j+2)%2===0)pendant(0,4.467,0,1.004,1.17)
         })
         for(let t of both){
            const z=.246*t
            arc(0,2.832,z,1.303,1.268,.221,.157,m.stone,20)
            arc(0,2.832,z+.081*t,1.319,1.289,.072,.056,m.light,20)
            opening(0,2.832,z,1.31,1.271,4.712,m.marble)
            G(0,0,z+.044*t,t<0?pi:0,()=>key(0,4.178,.078,m.light))
         }
         net(24,1,(u,v)=>[1.192*cos(pi*u),2.816+1.172*sin(pi*u),.356*(v*2-1)],m.stone)
         const X=j===2?1.651:-1.651
         for(let q of j===2?[X,-X]:[X]){
            B(q,1.392,0,.683,2.805,.716,m.marble)
            B(q,3.781,0,.782,1.919,.514,m.marble)
            B(q,.185,0,.842,.37,.863,m.base)
            B(q,.409,0,.796,.092,.834,m.light)
            B(q,2.712,0,.843,.243,.859,m.light)
            B(q,2.921,0,.977,.143,.932,m.stone)
            for(let t of both){
               B(q,1.547,t*.351,.444,2.129,.178,m.light)
               B(q,1.584,t*.429,.328,2.119,.044,m.marble)
               for(let s of both)orb(q+s*.185,2.641,t*.437,.091,.099,.043,m.cornice,0,true)
            }
         }
      })
      G(x,0,5.756,0,()=>{
         // Groins meet at shared radial fan edges, centered on a rose.
         const radius=1.641
         for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
            const length=i%2?1.641:2.106
            net(9,6,(u,v)=>{
               let z=radius*sin((.002+.998*v)*H),x=z*(2*u-1)
               const h=2.895+sqrt(max(0,radius*radius-x*x))*.927
               return [x*(i%2?2.106/radius:1),h,z*length/radius]
            },m.plaster)
         })
         blossom(0,4.397,0,.311,m.cornice)
         if(j%2!==0)pendant(0,4.412,0,.947,1.053)
         for(let q of both)B(q*1.578,4.596,0,.096,.151,4.184,m.cornice)
      })
   })
   stage(function centralRoute(){G(0,0,3.514,0,()=>{
      B(0,4.836,-1.799,9.716,.236,3.142,m.plaster)
      B(0,4.733,-1.868,4.111,.157,2.113,m.wash)
      G(0,0,-1.766,0,()=>blossom(0,4.666,0,.296,m.light))
      for(let q of both){
         B(q*4.099,2.362,-1.198,.267,4.818,1.771,m.marble)
         B(q*4.083,.169,-1.21,.313,.351,1.787,m.base)
         B(q*4.093,2.677,-1.22,.341,.147,1.748,m.light)
         B(q*4.539,2.348,-2.237,1.25,4.781,.211,m.marble,q*.625)
         B(q*4.527,.153,-2.271,1.267,.324,.294,m.base,q*.625)
         B(q*4.521,2.641,-2.269,1.282,.124,.331,m.light,q*.625)
         B(q*1.853,2.363,-1.086,.546,4.861,1.455,m.marble)
         B(q*1.841,.177,-1.091,.589,.364,1.468,m.base)
         B(q*1.846,2.693,-1.088,.624,.139,1.477,m.light)
      }
      for(let x of [0,-3.053,3.053]){
         const w=x?.929:1.438
         opening(x,2.744,.008,w,1.419,4.942,m.marble)
         opening(x,2.744,-.434,w,1.419,4.942,m.marble)
         arc(x,2.744,.117,w,1.383,.153,.297,m.marble)
         arc(x,2.744,.241,w+.036,1.436,.056,.075,m.light)
         key(x,4.198,.286,m.light)
         net(18,1,(u,v)=>[x+(w-.075)*cos(u*pi),2.744+1.337*sin(u*pi),.214-.694*v],m.stone)
      }
      for(let q of both){
         B(q*1.821,2.37,-.196,.821,4.908,.463,m.marble)
         B(q*6.408,2.369,-.213,4.917,4.902,.416,m.marble)
         for(let x of [1.827,4.216,8.18]){
            B(q*x,1.337,.027,.591,2.683,.383,m.light)
            B(q*x,.182,.056,.724,.377,.441,m.base)
            B(q*x,2.73,.078,.767,.21,.464,m.light)
         }
         door(q*6.118,0,.052,1.817,2.688,false,true)
         B(q*5.096,1.583,.109,.133,.411,.116,m.gold)
      }
   })})
}
function picket(f,x,y,z,large=false,paint=false){
   const {B,R,orb,lathe,m,C}=f
   const beam=large?.041:.021,col=paint?m.milk:m.stone
   R(x,y,z,x,y+.933,z,beam,col,C?5:8)
   for(let d of [.179,.773])R(x,y+d,z,x,y+d+.048,z,beam*1.441,m.milk,6)
   if(large){
      lathe(x,z,y,[[0,.087],[.092,.087],[.152,.062],[.232,.039]],m.base,8)
      orb(x,y+.916,z,.069,.073,.069,m.iron)
      orb(x,y+.99,z,.046,.056,.046,m.gold,0,true)
   }
}
function rail(f,A,D,ornate=true,count=1){
   const {B,G,P,R,net,orb,m,C}=f
   const [x,y,z]=A,[X,Y,Z]=D
   R(x,y+.979,z,X,Y+.979,Z,.037,m.iron,8)
   R(x,y+.906,z,X,Y+.906,Z,.027,m.milk,5)
   R(x,y+.174,z,X,Y+.174,Z,.024,m.light,6)
   if(ornate)net(count,1,(u,v)=>[x+(X-x)*u,y+(Y-y)*u+.173+.736*v,z+(Z-z)*u,u*count,v],m.rail)
   if(!C&&ornate)R(x,y+.976,z,X,Y+.976,Z,.024,m.dark,6)
}
function railScroll(f,s,x,y,z){
   const {orb,B,R,hoop,m,C}=f
   const point=i=>{
      const t=tau*i/17,r=.218*(1-i/29)
      return [x+s*.189-s*r*cos(t),y+.961+.018*sin(t),z+r*sin(t)]
   }
   for(let j=0;j<16;j++)R(...point(j),...point(j+1),.037,m.iron,7)
   orb(x+s*.201,y+.959,z,.087,.037,.079,m.gold)
   picket(f,x+s*.198,y,z,true)
}
function axialStair(f,rear=false){
   const {G,B,P,R,net,orb,wire,strip,m,C}=f
   const first=rear?back:start,width=rear?2.372:2.626
   const t=run/lowerCount
   for(let j=0;j<lowerCount;j++){
      const r=first+(j+.5)*t,y=axisHeight(r)
      if(y>.01){
         B(0,.5*y,center-r,width,y,t,m.marble)
         B(0,y-.074,center-r+(rear?-1:1)*t*.5,width-.086,.053,.016,m.stone)
         B(0,y-.023,center-r+(rear?-1:1)*(t*.5+.006),width+.012,.043,.036,m.light)
         if(!rear)for(let s of both){
            const x=s*(width*.5+.044)
            B(x,(y+.102)*.5,center-r,.151,y+.102,t,m.marble)
            B(x,y+.126,center-r,.181,.062,t,m.light)
         }
      }
   }
   const a=rear?landing:0,b=rear?0:landing
   for(let s of both){
      const x=s*(width*.5+.015)
      for(let j=0;j<7;j++){
         const u=j/7,v=(j+1)/7
         const A=[x,a+(b-a)*u+.173,center-first-u*run]
         const D=[x,a+(b-a)*v+.173,center-first-v*run]
         picket(f,...A,j===0)
         rail(f,A,D)
      }
      if(!rear){
         railScroll(f,s,x,.134,center-start-.114)
         rail(f,[x,landing+.173,center-cap],[s*inner*sin(a0),landing+.173,center-inner*cos(a0)])
      }
   }
}
function platform(f){
   const {G,B,rod,P,R,ring,drum,net,m,C}=f
   B(0,landing*.5,center-(back+cap)*.5,3.488,landing,back-cap,m.marble)
   B(0,landing-.092,center-cap-.029,3.501,.083,.137,m.light)
   B(0,.199,center-cap-.063,3.506,.401,.116,m.base)
   for(let s of both){
      B(s*1.728,landing*.5,center-4.672,.154,landing,1.368,m.stone)
      B(s*1.749,landing-.131,center-4.761,.191,.089,1.172,m.light)
      B(s*1.518,landing+.091,center-4.713,.329,.201,.371,m.marble)
      picket(f,s*1.386,landing,center-4.731,true)
   }
   ring(inner,outer,upper,-(pi-a1),pi-a1,m.marble,18)
   ring(inner,outer,upper-.329,-(pi-a1),pi-a1,m.stone,18)
   drum(inner,upper-.329,upper,-(pi-a1),pi-a1,m.marble,18)
   for(let j=-4;j<4;j++){
      const point=j=>turn(j>0?1:-1,a1+(pi-a1)*(1-abs(j)*.25),inner+.031)
      const [x,z]=point(j),[X,Z]=point(j+1)
      rail(f,[x,upper,z],[X,upper,Z])
      picket(f,x,upper,z)
   }
}
function roundFlight(f,s){
   const {B,G,P,R,net,orb,wire,drum,ring,hoop,m,C}=f
   const theta=j=>a0+(a1-a0)*j/turnCount
   const coord=(j,r)=>turn(s,theta(j),r)
   for(let j=0;j<turnCount;j++){
      const a=theta(j),b=theta(j+1)
      const upperY=landing+stepHeight*(j+1),bottom=upperY-stepHeight
      const q=pi-b,p=pi-a
      ring(inner,outer,upperY,s*p,s*q,m.marble,3)
      drum(inner,bottom-.197,upperY,s*p,s*q,m.light,3)
      drum(outer,bottom-.197,upperY,s*p,s*q,m.stone,3)
      net(1,1,(u,v)=>{
         const [x,z]=turn(s,a,inner+(outer-inner)*u)
         return [x,bottom-.026+v*(stepHeight+.026),z]
      },m.marble)
      const [x,z]=coord(j,inner),[X,Z]=coord(j,outer)
      R(x,upperY-.029,z,X,upperY-.029,Z,.021,m.light,6)
      const [x1,z1]=coord(j+.5,inner-.009)
      G(x1,upperY-.116,z1,-s*(a+b)*.5,()=>{
         if(!C){
            for(let t of both){
               wire(0,0,.116*t,.027,.014,.032,m.cornice,.031)
               orb(.089*t,.017,.024,.054,.029,.018,m.ivory,.48*t,true)
            }
            hoop(0,0,.046,.039,m.base)
         }
         orb(0,0,.043,.023,.026,.016,m.ivory,0,true)
      })
      for(let r of [inner+.064,outer-.052]){
         const [xx,zz]=coord(j,r),[XX,ZZ]=coord(j+1,r)
         picket(f,xx,bottom+.113,zz,j===0||j===turnCount-1)
         rail(f,[xx,bottom+.113,zz],[XX,upperY+.113,ZZ])
         if(r>middle)continue
         R(xx,upperY-.296,zz,XX,upperY-.128,ZZ,.049,m.stone,6)
      }
   }
   // Continuous cantilever underside. The discrete risers remain visible
   // edge-on and both contact curves use exactly the same winding.
   net(turnCount*2,1,(u,v)=>{
      const a=a0+(a1-a0)*u,[x,z]=turn(s,a,inner+(outer-inner)*v)
      return [x,landing+(upper-landing)*u-.176,z]
   },m.stone)
}
function lowerGallery(f,j){
   const {B,G,P,R,turn,net,arc,opening,fan,door,key,pendant,orb,strip,m,C}=f
   const angle=j*bay
   const rear=j===5,front=j===0
   const Y=rear?landing:0,top=upper-.307,span=arcR*cos(.5*bay)
   const width=arcR*sin(.5*bay)
   turn(angle,span,()=>{
      const spring=rear?2.604:2.988,r=rear?1.187:1.226,h=rear?.981:1.14
      for(let q of both){
         const onFlight=q>0&&!front&&!rear
         const z=onFlight?.018:q*.329
         arc(0,Y+spring,z,r,h,.132,.213,m.light,18)
         arc(0,Y+spring,z+q*.093,r+.074,h+.085,.047,.031,m.base,18)
         opening(0,Y+spring,z,r,h,top,m.marble)
         B(0,(top+Y+spring+h)*.5,z,r*2,top-Y-spring-h,.039,m.marble)
         if(!onFlight)G(0,Y+spring+h,z+.038*q,q<0?pi:0,()=>key(0,.094,.068,m.light,.218))
      }
      net(18,1,(u,v)=>[(r-.052)*cos(u*pi),Y+spring+(h-.059)*sin(u*pi),.397*(2*v-1)],m.stone)
      B(0,top-.074,0,r*2+.051,.184,.755,m.marble)
      for(let s of both){
         B(s*(r+width)*.5,(top+Y)*.5,0,width-r,top-Y,.642,m.marble)
         B(s*(r+.102),Y+.146,0,.293,.327,.747,m.base)
         B(s*(r+.122),Y+spring-.023,0,.391,.136,.823,m.light)
      }
      if(rear){
         // Shelf and a blind arch on either side of the rear opening.
         B(0,landing-.091,-.18,2.481,.179,.365,m.marble)
      }
   })
   turn(angle+.5*bay,arcR,()=>{
      const y=j===4||j===5?landing:0
      const h=top-y
      for(let i=0;i<10;i++){
         const u=h/10
         B(0,y+(i+.5)*u,.014,.758,u-.018,.958,m.marble)
         B(0,y+i*u,.011,.719,.019,.934,m.base)
      }
      B(0,y+.168,.03,.889,.314,1.037,m.base)
      B(0,y+.38,.031,.843,.114,1.054,m.light)
      B(0,top-.162,.011,.963,.371,1.124,m.marble)
      B(0,top-.358,.021,.991,.082,1.168,m.light)
   })
   // Curved barrel over the public walk outside the stair.
   const far=galleryR+.068,lo=5.404
   net(10,14,(u,v)=>{
      const a=angle+bay*(u-.5),r=lo+(far-lo)*(.5-.5*cos(pi*v))
      return [sin(a)*r,3.796+1.103*sin(pi*v),center+r*cos(a)]
   },m.wash)
   if(front||rear)return
   if(j===1||j===9){
      const q=j===1?1:-1
      // The two shoulder arches run into the transverse hall through
      // a short wedge of cut-away outer wall.
      turn(angle,7.472,()=>{
         B(-q*1.476,2.169,-.038,2.161,4.583,.114,m.light)
         B(-q*1.393,.147,.084,1.861,.304,.147,m.base)
      })
   }else{
      turn(angle,7.476,()=>{
         B(0,2.357,-.088,4.961,5.122,.191,m.light)
         B(0,.145,.044,4.812,.323,.158,m.base)
         if(j===4||j===6){
            B(0,1.931,.121,2.657,3.311,.215,m.stone)
            fan(0,2.431,.252,1.224,1.082,m.wash)
            B(0,1.398,.232,2.475,2.107,.058,m.wash)
            arc(0,2.429,.313,1.253,1.142,.118,.092,m.light)
            key(0,3.596,.313,m.ivory)
         }else door(0,0,.134,1.738,2.645,false,true)
      })
   }
   turn(angle+.5*bay,6.391,()=>pendant(0,4.791,0,.767,.816,false))
}
function rear(f){
   const {B,G,door,arc,fan,opening,strip,plate,wire,pendant,m}=f
   G(0,0,center-11.298,0,()=>{
      B(0,2.404,-.177,3.846,5.073,.352,m.marble)
      door(0,0,.091,1.88,2.673,false,true)
      for(let j of both){
         B(j*1.467,2.324,2.417,.457,5.117,4.998,m.marble)
         B(j*1.217,.169,1.801,.246,.323,3.55,m.stone)
      }
      B(0,4.587,2.513,3.17,.311,4.936,m.plaster)
      pendant(0,4.462,2.274,.893)
      arc(0,2.791,.249,1.227,1.245,.154,.181,m.light)
   })
}
function gallery(f){
   const {k,B,G,P,R,ring,drum,net,turn,arc,door,hoop,orb,m,C}=f
   ring(outer,galleryR,upper,0,tau,m.floor,160)
   ring(outer,galleryR,upper-.291,0,tau,m.stone,160)
   drum(outer,upper-.291,upper,0,tau,m.marble,160)
   for(let j=0;j<10;j++){
      const a=j*bay,b=a+bay*.5
      // Cast rail with a single interruption at the stair landing.
      for(let i=0;i<6;i++){
         const p=a+(i-3)*bay/6,q=p+bay/6,r=4.926
         if(j===0&&i>0&&i<5)continue
         const x=r*sin(p),z=center+r*cos(p)
         rail(f,[x,upper,z],[r*sin(q),upper,center+r*cos(q)])
         picket(f,x,upper,z,i===0)
      }
      // Molded cornice beneath the balcony.
      for(let [r,h,t,c] of [[outer-.081,.182,.124,m.plaster],[outer-.109,.077,.041,m.ivory],[outer-.023,.312,.076,m.base]]){
         drum(r,upper-h-t*.5,upper-h+t*.5,a,a+bay,c,16)
         ring(r,outer+.011,upper-h-t*.5,a,a+bay,c,16)
      }
   }
}
function drumBay(f,j){
   const {turn,drum,B,G,P,R,orb,arc,ring,hoop,pillar,pendant,net,plate,door,strip,m,C}=f
   const a=j*bay,b=a+bay*.5,high=upper+5.132
   const suites=window.CityHallRooms
   const chamber=!!suites?.chamber&&(j===2||j===3)
   const governor=!!suites?.governor&&j===0
   turn(b,arcR,()=>pillar(0,upper,0,.286,5.196))
   if(!(suites?.chamber&&j===2))turn(b,7.502,()=>{
      B(0,upper+2.561,-.081,.929,5.182,.362,m.plaster)
      B(0,upper+2.543,.063,.604,5.127,.297,m.ivory)
      B(0,upper+.157,.162,.767,.321,.344,m.stone)
      B(0,upper+.393,.211,.694,.146,.303,m.ivory)
      for(let i=-3;i<=3;i++)B(i*.069,upper+2.557,.216,.033,4.152,.036,m.cornice)
      B(0,high-.526,.192,.689,.073,.211,m.cornice)
      B(0,high-.098,.224,.924,.243,.342,m.plaster)
      for(let i=-2;i<=2;i++)orb(i*.112,high-.351,.243,.071,.194,.089,m.light,-i*.192,true)
      hoop(-.278,high-.236,.347,.079,m.ivory)
      hoop(.278,high-.236,.347,.079,m.ivory)
   })
   turn(a,galleryR*cos(.5*bay),()=>{
      const H=high-upper
      if(chamber){
         const sign=j===2?-1:1
         B(-sign*.583,upper+H*.5,-.167,3.61,H,.259,m.celadon)
         B(sign*1.862,upper+4.51,-.181,1.171,1.437,.271,m.plaster)
         B(-sign*.605,upper+.198,-.024,3.447,.417,.154,m.stone)
         B(-sign*.377,upper+2.558,-.014,1.826,2.474,.156,m.wash)
         strip(-sign*.377,upper+2.552,.115,1.86,2.572,.129,m.ivory)
      }else{
         if(governor){
            for(let s of both)B(s*1.83,upper+2.561,-.163,1.184,5.462,.273,m.celadon)
            B(0,upper+4.397,-.162,2.543,1.918,.259,m.celadon)
         }else B(0,upper+2.527,-.165,4.814,5.493,.266,m.celadon)
         for(let s of both){
            B(s*1.728,upper+.159,.027,1.272,.329,.218,m.plaster)
            B(s*1.728,upper+.367,.065,1.274,.079,.217,m.ivory)
         }
         if(j===5){
            B(0,upper+1.791,.026,2.217,3.579,.257,m.light)
            plate('casement',0,upper+1.777,.168,1.939,3.283,0,0,0,m.screen)
            strip(0,upper+1.815,.229,2.002,3.385,.147,m.ivory,.095)
            B(0,upper+1.796,.21,.081,3.333,.161,m.ivory)
            B(0,upper+2.226,.217,1.996,.105,.151,m.plaster)
            B(0,upper+3.548,.176,2.481,.134,.296,m.ivory)
            for(let d of both){
               R(0,upper+4.091,.214,d*1.288,upper+3.609,.214,.07,m.ivory,6)
            }
         }else door(0,upper,.022,governor?2.436:1.79,governor?3.292:2.917,governor?-1:0,false)
      }
   })
   // Shallow, radially stretched bays of the upper corridor vault.
   net(16,6,(u,v)=>{
      const d=(u-.5)*bay
      const r=5.241+v*2.614
      return [r*sin(a+d),upper+4.728+.467*cos(pi*(u-.5))+.039*sin(v*pi),center+r*cos(a+d)]
   },m.ivory)
   turn(a,6.246,()=>pendant(0,high+.016,0,1.752,.872))
}
function coffer(f,j){
   const {B,P,R,net,turn,orb,ring,drum,wire,m,C}=f
   const y0=12.398,low=1.534,high=5.167
   const height=r=>y0+2.581*(high*high-r*r)/(high*high-low*low)
   const n=C?30:36,angle=tau/n
   const rows=[1.533,2.002,2.535,3.103,3.742,4.429,5.167]
   const r0=rows[j],r1=rows[j+1],w=r1-r0
   for(let i=0;i<n;i++){
      const a=angle*i
      function block(u,v,s,q){
         const t=a+(u-.5)*(angle-2*s)
         const r=r0+s*4.887+(w-9.774*s)*v
         return [sin(t)*r,height(r)+q,center+r*cos(t)]
      }
      // The coffer returns follow the true curved ceiling rather than a
      // stack of radial boxes. A smaller rosette occupies every recess.
      const a0=.0097
      net(3,2,(u,v)=>block(u,v,a0,.081),m.wash)
      for(let n=0;n<4;n++){
         const st=t=>n===0?[t,0]:n===1?[1,t]:n===2?[1-t,1]:[0,1-t]
         net(3,1,(u,v)=>block(...st(u),v*a0,.081*v),n%2?m.plaster:m.cornice)
      }
      const r=(r0+r1)*.5,y=height(r)+.061
      const size=min(w,r*angle)*.332
      const x=r*sin(a),z=center+r*cos(a)
      const count=C?5:8
      for(let p=0;p<count;p++){
         const b=p*tau/count,u=sin(b)*size*.493,v=cos(b)*size*.493
         const h=height(r+v)+.049
         B(x+u*cos(a)+v*sin(a),h,z+v*cos(a)-u*sin(a),size*.298,.036,size*.598,p%2?m.ivory:m.plaster,a+b,.487*cos(b))
      }
      orb(x,y-.029,z,size*.304,.041,size*.305,m.cornice,0,true)
   }
}
function dome(f,stage){
   const {B,G,P,R,lathe,net,hoop,turn,disc,drum,ring,orb,m,C}=f
   // Warm entablature above the ten full-height columns.
   const top=upper+5.163
   lathe(0,center,top,[[0,4.928],[.132,4.971],[.173,4.907],[.217,4.911],[.273,5.012],[.517,5.006],[.574,4.939],[.641,4.916],[.682,4.831],[.741,4.821],[.838,4.73],[.865,4.724]],m.plaster,96)
   ring(4.923,7.832,top,0,tau,m.stone,96)
   ring(4.721,7.717,top+.866,0,tau,m.ivory,96)
   drum(7.665,top+.857,12.579,0,tau,m.celadon,96)
   ring(5.151,7.727,12.411,0,tau,m.ivory,96)
   if(!C)for(let i=0;i<80;i++){
      const a=i*tau/80
      turn(a,5.016,()=>{
         orb(0,top+.389,.036,.061,.064,.044,m.ivory,0,true)
         for(let s of both){
            B(s*.124,top+.373,.036,.189,.041,.049,m.cornice,0,0,-s*.352)
            orb(.17*s,top+.344,.051,.064,.038,.057,m.light,s*.73,true)
         }
      })
   }
   for(let i=0;i<96;i++)turn(i*tau/96,4.917,()=>{
      B(0,11.851,0,.053,.917,.082,m.stone)
      B(0,10.991,.171,.073,.071,.068,m.ivory)
      if(i%6===0)B(0,11.887,.02,.129,.947,.149,m.marble)
   })
   for(let h of [11.51,12.225]){
      drum(4.841,h,h+.092,0,tau,m.ivory,96)
      ring(4.842,5.009,h,0,tau,m.stone,96)
   }
   lathe(0,center,12.316,[[0,4.799],[.032,4.872],[.054,4.92],[.077,5.169]],m.plaster,96)
   for(let j=0;j<6;j++)stage(function steppedCoffers(){coffer(f,j)})
   stage(function glassEye(){
      lathe(0,center,14.807,[[0,1.694],[.044,1.609],[.06,1.526],[.14,1.511],[.183,1.411],[.232,1.409]],m.ivory,72)
      disc(0,15.036,center,1.444,m.lightwell)
      for(let j=0;j<24;j++){
         const a=tau*j/24
         R(0,14.997,center,1.401*sin(a),15.017,center+1.401*cos(a),.012,m.bronze,5)
      }
      for(let r of [.458,1.061]){
         drum(r,14.993,15.021,0,tau,m.bronze,64)
         ring(r-.01,r+.016,14.994,0,tau,m.bronze,64)
      }
   })
}
function reflect(f){
   const {k}=f,F=k.frame().elements,c=F[0],s=F[8],X=F[12],Z=F[14]
   for(let t of [0,1])window.OculusHall?.visitorReflections?.(k,{
      aisle:'cityHall',title:t?'City Hall gallery':'City Hall rotunda',x:X,z:Z,floor:F[13]+upper*t,range:29,gloss:.357,
      inside(x,z){
         const a=(x-X)*c-(z-Z)*s,b=(x-X)*s+(z-Z)*c
         return b<11.044&&b> -14.684&&abs(a)<19.768&&!boundary(a,b,floorY+t*upper+1.655)
      }
   })
}
// Independent material bins allow the kit to finish its normal bounded
// page queue. A forced flush between floors stalls the main thread on
// dense approaches. The three bands share texture pages and shaders.
function section(k,m,id){
   const key='cityHall.finish.'+id
   if(!k.shared[key]){
      const band={...m}
      for(const [name,mat] of Object.entries(m))if(mat?.isMaterial){
         const copy=mat.clone()
         copy.onBeforeCompile=mat.onBeforeCompile
         copy.customProgramCacheKey=mat.customProgramCacheKey
         copy.userData.hallBand=id
         band[name]=copy
      }
      k.shared[key]=band
   }
   return atelier(k,k.shared[key])
}
function build(k,m,stage){
   const f=section(k,m,1)
   stage(function cityEntranceHall(){entranceHall(f,stage)},
      function landingFlights(){platform(f);axialStair(f);axialStair(f,true);rear(f)})
   for(let s of both)stage(function marbleHelix(){roundFlight(f,s)})
   for(let j=0;j<10;j++)stage(function lowerArcade(){lowerGallery(f,j)})
   stage(function upperWalk(){gallery(f)})
   for(let j=0;j<10;j++)stage(function corinthianRing(){drumBay(f,j)})
   stage(function oculusLight(){dome(f,stage)},function reflectedGuests(){reflect(f)})
   if(window.CityHallRooms?.build)stage(function galleryRooms(){
      window.CityHallRooms.build(f,plan,stage,section)
   })
}
if(window.Landmarks?.cityHall)attach(window.Landmarks.cityHall)
window.CityHallRotunda={plan,attach,atelier,portico,shell,build,boundary,floor,roomHeight,roomBlock,prepareView}
})()
