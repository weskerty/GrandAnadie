'use strict'
// The moving street crowd shares one palette texture. Only contacts get
// a short lived articulated simulation. No additional meshes or draw calls.
window.CityRoadActors=function(k,data,seedPose){
 const {T}=k,{min,max,abs,hypot,sin,cos,exp,atan2,PI}=Math
 const sat=x=>min(1,max(0,x)),ease=(a,b,x)=>{let u=sat((x-a)/(b-a));return u*u*(3-2*u)}
 const V=()=>new T.Vector3(),M=()=>new T.Matrix4(),Q=()=>new T.Quaternion()
 const A=V(),B=V(),C=V(),E=V(),F=V(),G=V(),rot=Q(),base=Q(),delta=M(),bone=M(),euler=new T.Euler()
 const step=1/120,stride=72*4,cap=8
 const active=[],owners=new WeakMap(),sounds=[]
 const stats={people:0,cycles:0,landings:0,frames:0,peak:0,active:0}
 let serial=0
 // One pre-cull shortlist, populated by the normal crowd submission.
 // Keep the player's feet as the origin even when the chase camera is
 // behind a wall. A candidate has to be offered afresh on every tick.
 function footContacts(){
   const near=[],reactions=[]
   const info={near:0,checks:0,touches:0,falls:0,resumed:0,responding:0}
   let bike=null,fx=0,fz=0,speed=0
   const foot={locate,begin,sense,rideContact,riding:false,step,reset,rejoin,room,info,dx:0,dz:0,weight:0,active:false,x:0,z:0,y:0}
   let X=0,Z=0,Y=0,dt=0,placed=false,valid=null,n=0,loadX=0,loadZ=0,loadSide=0
   function locate(x,z,y,allowed){
      foot.x=X=x;foot.z=Z=z;foot.y=Y=y;placed=true;valid=allowed
   }
   function rejoin(o,src){
      if(o.shoulderHit){
         src.shoulderHit=o.shoulderHit
         src.shoulderHit.o=src
      }
      for(let i=0;i<n;i++)if(near[i].o===o)near[i].o=src
   }
   function release(i){
      const b=reactions[i]
      b.o.shoulderHit=null
      reactions[i]=reactions[reactions.length-1]
      reactions.pop()
   }
   function reset(){
      for(let i=reactions.length-1;i>=0;i--)release(i)
      near.length=n=info.near=info.responding=0
      foot.active=foot.riding=placed=false;bike=valid=null;foot.weight=0
   }
   function begin(elapsed){
      dt=elapsed
      foot.active=!!(placed||foot.active&&!dt)&&!k.flying&&!k.playerCar?.active
      const ride=k.bikeRide
      bike=!foot.active&&ride?.riding&&!ride.changing&&!k.flying&&!k.playerCar?.active?ride.bike:null
      foot.riding=!!(dt&&bike&&!bike.bridge&&!bike.dismount&&(abs(bike.speed)>.217||reactions.length)&&
         Number.isFinite(bike.x+bike.z+bike.ground+bike.speed+bike.yaw))
      if(foot.riding){
         speed=abs(bike.speed)
         const sign=bike.speed<0?-1:1
         fx=sign*sin(bike.yaw);fz=-sign*cos(bike.yaw)
      }
      placed=false
      foot.weight=foot.active?max(0,foot.weight-dt):0
      for(let i=0;i<n;i++)near[i].o=null
      info.near=n=0
      // Only actual contacts carry a pose envelope. The base path,
      // timetable, lane reservations and chair data remain untouched.
      for(let i=reactions.length-1;i>=0;i--){
         const b=reactions[i]
         b.age+=dt;b.quiet+=dt
         if(!foot.active&&!bike||b.quiet>1.21||owners.has(b.o)){release(i);continue}
         const t=b.age
         b.lean=b.force*ease(0,.082,t)*(1-ease(.107,.562,t))
         b.catch=b.force*ease(.025,.176,t)*(1-ease(.231,.704,t))
         b.look=ease(.079,.226,t)*(1-ease(.443,1.03,t))
         const quiet=b.o.rest?min(b.quiet,b.age-.149):b.quiet
         b.back=max(0,quiet-.212)
         if(!b.back){b.holdX=b.x;b.holdZ=b.z}
         else{
            const amount=exp(-dt*4.86*ease(.212,.413,quiet))
            b.x*=amount;b.z*=amount
         }
      }
      info.responding=reactions.length
   }
   function respond(o,nx,nz,side,power){
      if(o.courier)power*=.639
      let b=o.shoulderHit
      if(!b){
         b=o.shoulderHit={o,x:0,z:0,side,age:2,lean:0,catch:0,look:0,quiet:1}
         reactions.push(b)
         info.responding=reactions.length
      }
      if(b.age>.83&&b.quiet>.311){
         const u=sin(o.dir),v=cos(o.dir)
         b.side=side;b.force=power;b.age=0
         b.front=nx*u+nz*v
         b.flank=nx*v-nz*u
         b.lead=Math.sign(b.flank+.94*side*b.front)||side
         const impact=abs(b.flank)>.16?Math.sign(b.flank):side
         b.twist=impact*(.49+.51*abs(b.front))
         b.turn=atan2(-b.flank-.141*impact,-b.front)
         info.touches++
      }
      if(b.age<.119)b.force=max(b.force,power)
      b.quiet=b.back=0
      return b
   }
   function free(x,z){
      return !valid||valid(x,z)
   }
   // The character controller already has the right height context for
   // this patch of sidewalk. After leaving on foot, probe the terrain.
   function room(x,z,y){
      return foot.active&&abs(y-Y)<.94?free(x,z):k.world?.valid?.(x,z,true,y)!==false
   }
   function hand(b,o,nx,nz,preferred){
      // A body beside a shop wall has only one safe catch foot. Commit
      // to that side while touching, even as the normal rotates past it.
      if(b&&b.quiet<.176)return b.side
      // A person ordering faces the counter. Keep the open side for
      // the player, even when the customer's check step is blocked.
      if(o.pavementGuest==='order'){
         const front=nz*sin(o.dir)-nx*cos(o.dir)
         if(abs(front)>.316)return front>0?1:-1
      }
      const x=nz*preferred*.364,z=-nx*preferred*.364
      return free(o.x+x,o.z+z)||!free(o.x-x,o.z-z)?preferred:-preferred
   }
   function give(b,dx,dz,pass=true){
      // At full extension, keep the usable sideways part of a step.
      let x=b.x+dx,z=b.z+dz
      if(x*x+z*z>.718*.718){
         const r=.718/hypot(x,z)
         x*=r;z*=r;dx=x-b.x;dz=z-b.z
         if(dx*dx+dz*dz<.000001)return false
      }
      const tx=b.o.x+x,tz=b.o.z+z
      if(!(foot.riding?room(tx,tz,bike.ground):free(tx,tz)))return false
      // A packed row at a red light can take one small shared step.
      // Limit the transfer to the immediate neighbour, never the crowd.
      if(n>1)for(let j=0;j<n;j++){
         const q=near[j],other=q.o
         if(!other||other===b.o||abs(q.y-(b.o.ground??Y))>.61)continue
         const hit=other.shoulderHit,u=other.x+(hit?.x||0)-tx,v=other.z+(hit?.z||0)-tz
         const d2=u*u+v*v
         if(d2>=.414*.414||d2<.0001||u*dx+v*dz<=0)continue
         if(!pass){
            if(d2<.327*.327)return false
            continue
         }
         const d=Math.sqrt(d2),amount=min(.414-d,hypot(dx,dz))
         const next=respond(other,u/d,v/d,b.side,.293)
         if(!give(next,u*amount/d,v*amount/d,false)&&d<.351)return false
      }
      b.x=x;b.z=z
      return true
   }
   function sense(o){
      const dx=o.x-X
      if(dx>2.42||dx< -2.42)return
      const dz=o.z-Z
      if(dz>2.42||dz< -2.42||dx*dx+dz*dz>5.84)return
      return include(o,dx,dz)
   }
   function walker(o,onFoot=false){
      // A fare, mounted rider or attached prop has its own controller.
      // Keep seated and behind-counter occupants out of the walking lane.
      if(o.fall&&(!o.fall.foot||o.fall.stand<1.27)||o.bike||o.seat||o.dining||o.voyage||o.pier||o.meadow||
         o.athlete||o.volley||o.softball||o.shop||o.tray||o.parkWork||
         o.stairReach||o.stepRow||o.shopFade<.24||o.visibility<.24)return false
      if(!o.courier&&!o.taxiArrival&&(o.fare||o.load||o.boarding||
         o.role&&o.role!=='photo'&&o.role!=='view'&&o.role!=='browse'&&
         // Only authored customers out on the sidewalk. Workers, shop
         // patrons, and scripted service poses retain their exclusions.
         !(onFoot&&o.role==='order'&&o.pavementGuest==='order')))return false
      return true
   }
   // The bell and pavement forecast have had their chance to clear a
   // path. Test the remaining overlap at the tyre, bars and rider, on
   // the *final* path only. No new people lists, forecasts or wheel casts.
   function rideContact(o){
      let x=o.x-bike.x
      if(!(abs(x)<1.88))return
      let z=o.z-bike.z
      if(!(abs(z)<1.88)||o.fall&&o.fall.stand<=1.45||!walker(o))return
      const b=o.shoulderHit
      if(b){x+=b.x;z+=b.z}
      else if(speed<=.217)return
      const along=x*fx+z*fz
      if(along<(b?-.685:-.22)||along>1.047)return
      const across=x*fz-z*fx,d=abs(across),width=min(1.19,max(.8,o.width||o.scale||1))
      const span=.213*width+min(.245,.036+.51*(1.047-along))
      if(d>=span){
         // If the rider brakes beside someone, keep the catch foot
         // planted until their original lane clears the frame.
         if(b&&d<span+.057&&b.quiet<.212&&abs(across-b.x*fz+b.z*fx)<span)b.quiet=0
         return
      }
      const y=(k.height?.(o.x,o.z)||0)+(o.platform||0)
      if(abs(bike.ground-y)>.606||!b&&!room(bike.x+x*.64,bike.z+z*.64,y))return
      const rate=speed-(o.rest?0:(o.pace||0))*(sin(o.dir)*fx+cos(o.dir)*fz)
      if(rate<.083&&!b)return
      let side=b&&b.quiet<.176?b.side:abs(across)>.032?Math.sign(across):o.id%2?1:-1
      if(!b&&d<.07&&!room(o.x+fz*side*.397,o.z-fx*side*.397,y))side=-side
      const sx=fz*side,sz=-fx*side
      // A direct, fast impact gets the existing shoulder tumble, walk
      // recovery and source handoff. The parcel and taxi exit stay bound
      // to their scripted walk and use the upright catch below.
      const fall=!o.fall&&speed>4.13&&rate>3.41&&along>0&&along+dt*rate>.528&&d<.244*width&&active.length<cap&&
         !o.courier&&!o.taxiArrival&&!o.lead&&!o.roller&&!o.stairs?.amount&&!o.enclosed&&
         room(o.x+fx*.685+sx*.28,o.z+fz*.685+sz*.28,y)&&
         room(o.x+fx*1.541+sx*.46,o.z+fz*1.541+sz*.46,y)&&
         hit(o,{kind:'foot',speed:min(6.6,.63*speed+.37*rate),side,nx:fx,nz:fz,
            vx:speed*fx,vz:speed*fz,x:bike.x+x,z:bike.z+z,y})
      // Reuse the fork and body weight shift without changing steering,
      // velocity or controls. Never mask a stronger road impact.
      if((fall||!b)&&speed>.51&&k.bikeImpact!==false&&(!bike.brace||bike.brace.age>.33)){
         const pulse=bike.brace??={brake:0}
         pulse.side=side*min(.775,.18+1.37*d);pulse.age=0
         pulse.load=min(fall?.526:.274,(.036+.056*speed)*(fall?1:.57))
         pulse.lost=pulse.load*2.36
      }
      if(fall){info.falls++;return true}
      const s=respond(o,fx,fz,side,min(1,.31+.125*speed))
      const move=min(.191,dt*(1.43+.388*speed),.213*width+.279-d)
      if(!give(s,move*(sx+.17*fx),move*(sz+.17*fz)))give(s,move*sx,move*sz)
   }
   function include(o,dx,dz){
      if(!walker(o,true))return
      const y=(k.height?.(o.x,o.z)||0)+(o.platform||0)
      if(Y<y-.59||Y>y+1.04)return
      const q=near[n]||(near[n]={})
      q.o=o;q.y=y;q.width=min(1.19,max(.8,o.width||o.scale||1))
      info.near=++n
      const b=o.shoulderHit,x=dx+(b?.x||0),z=dz+(b?.z||0)
      // An oncoming pedestrian may enter the capsule between two input
      // ticks. Give on the pedestrian's side. Never move an idle player.
      if(!dt||x*x+z*z>.48*.48||!b&&!free(X+x*.61,Z+z*.61))return true
      const dist=hypot(x,z),u=sin(o.dir),v=cos(o.dir),prefer=o.id%2?1:-1
      const nx=dist>.006?x/dist:prefer*v,nz=dist>.006?z/dist:-prefer*u
      const cross=nz*u-nx*v,r=.234+q.width*(.194+.072*abs(cross))
      if(dist>=r)return true
      const side=hand(b,o,nx,nz,abs(cross)>.104?Math.sign(cross):prefer)
      const s=respond(o,nx,nz,side,.39),amount=min(dt*1.91,r+.005-dist)
      const slip=min(dt*1.38,amount*.991)
      // In a squeeze either shoulder can be pinned by the next row.
      if(!give(s,nx*amount+nz*side*slip,nz*amount-nx*side*slip)&&
         !give(s,nz*side*slip,-nx*side*slip)&&dist<.396&&
         !give(s,nx*amount,nz*amount))
         give(s,nx*amount-nz*side*slip,nz*amount+nx*side*slip)
      return true
   }
   // Resolve the displacement already accepted by the wall solver. Each
   // call covers at most 10.4 cm, retaining a tangent along either arm.
   // Returning a correction asks the caller to run the wall solver again.
   function step(x,z,endX,endZ,y,h){
      if(!foot.active||h<=0)return false
      let dx=endX-x,dz=endZ-z,adjusted=false
      const len=hypot(dx,dz)
      if(len<.00001||len>.178)return false
      // Carry the lost impulse over part of the stride. Resist only
      // motion into that shoulder. A stop or a retreat is immediate.
      if(foot.weight>0){
         const loss=max(0,dx*loadX+dz*loadZ)*.583*ease(0,.211,foot.weight)
         if(loss>0){
            dx-=loss*(loadX+loadZ*loadSide*.386)
            dz-=loss*(loadZ-loadX*loadSide*.386)
            adjusted=true
         }
      }
      const speed=min(5.9,(adjusted?hypot(dx,dz):len)/h)
      for(let i=0;i<n;i++){
         const q=near[i],o=q.o
         if(!o||y<q.y-.59||y>q.y+1.04)continue
         const prior=o.shoulderHit,ax=o.x+(prior?.x||0),az=o.z+(prior?.z||0)
         const X=ax-x-dx,Z=az-z-dz,rr=X*X+Z*Z
         if(rr>.59*.59)continue
         info.checks++
         const d=hypot(ax-x,az-z)
         if(d<.001)continue
         const nx=(ax-x)/d,nz=(az-z)/d
         const closing=nx*dx+nz*dz
         if(closing<=.00001)continue
         const u=sin(o.dir),v=cos(o.dir)
         const r=.239+q.width*(.194+.072*abs(nx*v-nz*u))
         if(rr>=r*r||!prior&&!free(x+(ax-x)*.61,z+(az-z)*.61))continue
         const advance=min(speed,closing/h),relative=advance-(o.rest?0:(o.pace??o.v??o.speed??0))*(u*nx+v*nz)
         const cross=(nx*dz-nz*dx)/len
         const side=hand(prior,o,nx,nz,abs(cross)>.061?Math.sign(cross):o.id%2?1:-1)
         const overlap=min(closing,r-Math.sqrt(rr))
         const direct=closing/len
         if(foot.weight<.027&&speed>4.26&&advance>3.67&&relative>3.19&&active.length<cap&&
            abs(cross)*d<.331*q.width&&!o.lead&&!o.roller&&!o.stairs?.amount&&!o.enclosed&&
            // A customer at a counter gives way upright, even on a sprint.
            !o.courier&&!o.taxiArrival&&o.role!=='order'&&(!o.fall||o.fall.rest>.42)&&free(ax+nx*.685+nz*side*.28,az+nz*.685-nx*side*.28)&&
            free(ax+nx*1.541+nz*side*.46,az+nz*1.541-nx*side*.46)){
            const power=min(6.6,.63*advance+.37*relative)
            if(hit(o,{kind:'foot',speed:power,side,nx,nz,vx:dx/h,vz:dz/h,x:ax,z:az,y:q.y})){
               foot.weight=.236;loadX=nx;loadZ=nz;loadSide=side
               dx-=overlap*(nx+nz*side*.386)*.583
               dz-=overlap*(nz-nx*side*.386)*.583
               q.o=null;info.falls++;adjusted=true;continue
            }
         }
         const b=respond(o,nx,nz,side,min(1,.38+.117*advance+.104*speed))
         const yieldBy=overlap*(speed>3.7?.57:.45),slide=overlap*direct*.679
         const sx=nz*side,sz=-nx*side
         if(!give(b,nx*yieldBy+sx*slide,nz*yieldBy+sz*slide))give(b,sx*slide,sz*slide)
         // Solve on the *new* normal. Cap the inward part, never add a
         // backwards step. Turn some lost travel into a tangent instead.
         const ex=o.x+b.x-x,ez=o.z+b.z-z,gap=hypot(ex,ez)
         if(gap<.001)continue
         const px=ex/gap,pz=ez/gap,along=dx*px+dz*pz,across=dx*pz-dz*px
         const open=max(0,gap-Math.sqrt(max(0,r*r-across*across)))
         const stop=max(0,along-open),slip=stop*.657*direct*direct*side
         dx-=px*stop+pz*slip;dz-=pz*stop-px*slip
         adjusted=true
      }
      if(adjusted){
         // A tangent chosen late in a crowd can point back into an
         // earlier shoulder. Project that final stride against the hard
         // core without triggering a second gesture, shove or impact.
         if(n>1)for(let i=0;i<n;i++){
           const q=near[i],o=q.o
           if(!o||abs(y-q.y)>.61)continue
           const u=o.x+(o.shoulderHit?.x||0)-x,v=o.z+(o.shoulderHit?.z||0)-z
           const d2=u*u+v*v
           if(d2>.525*.525||d2<1e-6)continue
           const r=.228+.152*q.width,ex=u-dx,ez=v-dz
           if(ex*ex+ez*ez>=r*r||!o.shoulderHit&&!free(x+u*.61,z+v*.61))continue
           const loss=(dx*u+dz*v-max(0,d2-r*Math.sqrt(d2)))/d2
           if(loss>0){dx-=u*loss;dz-=v*loss}
         }
         // Opposed shoulders may consume a step, never reverse it.
         const u=endX-x,v=endZ-z,back=min(0,(dx*u+dz*v)/(len*len))
         dx-=u*back;dz-=v*back
         const gain=min(1,len/max(.00001,hypot(dx,dz)))
         foot.dx=dx*gain;foot.dz=dz*gain
      }
      return adjusted
   }
   return foot
 }
 const foot=footContacts()
 function sound(a,kind,speed,x=a.o.x,z=a.o.z){
   if(sounds.length>=10)sounds.shift()
   sounds.push({id:++serial,kind,x,z,speed,age:0})
 }
 function read(row,id){
   const i=id*12
   return M().set(row[i],row[i+1],row[i+2],row[i+3],row[i+4],row[i+5],row[i+6],row[i+7],row[i+8],row[i+9],row[i+10],row[i+11],0,0,0,1)
 }
 function put(j,m){
   const e=m.elements
   for(let i=0;i<3;i++)for(let v=0;v<4;v++)data[j+4*i+v]=e[i+4*v]
 }
 function basis(points,rest,out){
   const key=rest?'bind':'p'
   A.subVectors(points[7][key],points[6][key]).normalize()
   B.subVectors(points[2][key],points[0][key]).normalize()
   C.crossVectors(A,B).normalize();A.crossVectors(B,C)
   return out.setFromRotationMatrix(delta.makeBasis(A,B,C)).normalize()
 }
 // Bind coordinates match the pedestrian and cycle skin. Joint positions
 // come from the last submitted pose, including scale, gait and grip.
 function capture(a,row){
   a.row=row
   const {o,v,cycle}=a
   const bind=a.bind=Array.from({length:17},(_,i)=>read(row,i))
   const points=a.points=[],links=a.links=[],map=a.map=[]
   const lateral=a.side,force=min(23,v.speed),r=force/23
   const u=a.foot?sin(o.dir):0,w=a.foot?cos(o.dir):0,front=v.nx*u+v.nz*w
   if(a.foot)a.catch=Math.sign(v.nx*w-v.nz*u+.45*v.side*front)||1
   function point(j,b,x,y,z,radius,weight,kick=1){
     const p=V().set(x,y,z).applyMatrix4(bind[b])
     // A shoulder hit loads the chest and the near arm first. Shoes have
     // ground friction and lag the hips. No bonnet lift on a foot contact.
     let move=force*kick*.83,lift=(cycle?.94:.35)+r*3.43,spread=0
     if(a.foot){
        const side=j%2?1:-1,catching=side===a.catch
        const hand=j===14||j===15||j>=18,elbow=j===12||j===13
        if(j===8||j===9)move=force*(catching?.16:.09)
        else if(j===10||j===11||j===16||j===17)move=force*(catching?.226:.017)
        else if(hand||elbow){
           // Throw out both arms to brace. On a backward stumble the
           // hands lag the chest. On a forward one they break the fall.
           move=force*((hand?.136:.376)+(hand?.644:.226)*max(0,front))
           spread=side*(hand?1.061:.813)
        }else if(j===6||j===7)move=force*(catching?.722:.516)
        else move=force*(j<2||j===4||j===5?.337:.626)
        lift=hand?.398:catching&&(j===10||j===11||j===16||j===17)?.691:.067
     }
     const carry=a.foot?.027:.63
     const vx=v.vx*carry+v.nx*move-v.nz*lateral+w*spread
     const vz=v.vz*carry+v.nz*move+v.nx*lateral-u*spread
     const old=p.clone().sub(A.set(vx,lift*(.59+.47*kick),vz).multiplyScalar(step))
     points[j]={p,old,bind:p.clone(),x,y,z,r:radius*o.scale,w:weight}
   }
   function link(i,j,low=1,high=1){
     const len=points[i].p.distanceTo(points[j].p)
     links.push({i,j,min:len*low,max:len*high})
   }
   function segment(b,i,j){map.push({b,i,j,axis:j<0?null:V().subVectors(points[j].p,points[i].p).normalize()})}
   point(0,0,0,.924,0,.154,.56,1.08)
   point(1,0,0,1.076,0,.14,.51)
   point(2,1,0,1.506,.022,.133,.56,.76)
   point(3,2,0,1.653,.027,.119,.94,.64)
   segment(0,0,1);segment(1,1,2);segment(2,2,3)
   for(let i=0;i<2;i++){
     const side=i?1:-1,b=i?10:3,x=.094*side
     const arm=side*.19*(cycle?(o.type===0?1:.933):o.type%2||o.type===6?.933:o.type===2?1.064:1)
     const hand=arm+.026*side
     point(4+i,0,x,.924,0,.098,.68,1.08)
     point(6+i,1,arm,1.43,0,.101,.81,.81)
     point(8+i,b,x,.494,0,.087,1.12,cycle?.82:1.28)
     point(10+i,b+1,x,.064,0,.065,1.04,cycle?.73:.43)
     point(12+i,b+3,hand,1.177,0,.073,1.12,.77)
     point(14+i,b+4,hand,.906,0,.048,1.15,.62)
     point(16+i,b+2,x,.044,.151,.041,1.3,.39)
     point(18+i,b+5,hand,.791,.01,.043,1.38,.57)
     segment(b,4+i,8+i);segment(b+1,8+i,10+i);segment(b+2,10+i,16+i)
     segment(b+3,6+i,12+i);segment(b+4,12+i,14+i);segment(b+5,14+i,18+i)
     if(!cycle)segment(b+6,18+i,-1)
     link(4+i,8+i);link(8+i,10+i);link(10+i,16+i)
     link(6+i,12+i);link(12+i,14+i);link(14+i,18+i)
     link(8+i,16+i,.86,1.12);link(12+i,18+i,.83,1.19)
     // Elbows and knees can fold but never extend beyond a straight limb.
     links.push({i:4+i,j:10+i,min:o.scale*.25,max:o.scale*.857},
                {i:6+i,j:14+i,min:o.scale*.14,max:o.scale*.535})
   }
   const torso=[0,1,2,4,5,6,7]
   for(let i=0;i<torso.length;i++)for(let j=0;j<i;j++)link(torso[i],torso[j])
   link(2,3);link(1,3,.958,1.008);link(6,3,.88,1.14);link(7,3,.88,1.14)
   for(let i of [8,10,16,12,14]){
     links.push({i,j:i+1,min:i===12||i===14?.225:.148,max:i===8?.774:1.32})
   }
   a.inverse=basis(points,true,Q()).invert()
   if(cycle){
     const sign=a.side>0?-1:1
     const f=bind[9],e=f.elements
     a.bike={x:e[12],y:e[13],z:e[14],u:v.vx*.72+v.nx*force*.78-v.nz*lateral*.96,
       w:v.vz*.72+v.nz*force*.78+v.nx*lateral*.96,vy:.67+r*2.35,
       yaw:atan2(e[8],e[10]),tilt:0,roll:0,side:sign,turn:sign*(.94+force*.13),
       spin:row[192],rpm:hypot(v.vx,v.vz)/.337+force*1.24,
       pitch:sign*(.12+r*.46),base:f.clone(),land:false}
   }
 }
 function height(x,z,prior){
   let h=k.height?.(x,z)
   if(!Number.isFinite(h))return prior
   const ground=k.world?.measure?.(x,z)
   h+=Number.isFinite(ground)&&ground>=-.29?ground:-.145
   return abs(h-prior)<.56?h:prior
 }
 // Only nearby vehicles take part in a fall. Cache their actual oriented
 // extents once per frame, including both sections of an articulated bus.
 const boxes=[]
 let count=0
 function solid(x,z,u,w,l,r,speed,y,kind){
   if(kind==='cycle')return
   const b=boxes[count]??(boxes[count]={})
   b.x=x;b.z=z;b.u=u;b.w=w;b.l=l;b.r=r;b.y=y;b.player=kind==='driver'
   b.parked=abs(speed)<.65
   count++
 }
 function nearby(a){
   count=0
   const car=k.playerCar||k.parkedCar,b=a.bike
   if(car?.active||car?.parked)solid(car.x,car.z,car.fx,car.fz,2.435,.979,car.speed,car.y,'driver')
   const r=b?max(3.2,hypot(a.o.x-b.x,a.o.z-b.z)+2.2):3.2
   k.world?.motion?.v?.nearCars?.(a.o.x,a.o.z,r,solid)
 }
 let pushX=0,pushZ=0,depth=0
 function contact(b,x,z,r){
   const dx=x-b.x,dz=z-b.z
   if(abs(dx)>b.l+b.r+r||abs(dz)>b.l+b.r+r)return false
   const f=dx*b.u+dz*b.w,l=dz*b.u-dx*b.w
   const a=b.l+r-abs(f),c=b.r+r-abs(l)
   if(a<=0||c<=0)return false
   depth=min(a,c)
   if(a<c){pushX=f<0?-b.u:b.u;pushZ=f<0?-b.w:b.w}
   else {pushX=l>0?-b.w:b.w;pushZ=l>0?b.u:-b.u}
   return true
 }
 function frameContacts(m,side){
   const u=sin(m.yaw),w=cos(m.yaw)
   for(let i=0;i<count;i++){
     const b=boxes[i]
     if(abs(b.y-m.y)>1.78)continue
     for(let j=0;j<3;j++){
       // A circle at each hub and a smaller one for the tipped handlebar.
       const x=-(j===2?1.04:.337)*side*m.side,z=j===2?.412:j===1?.533:-.533
       if(!contact(b,m.x+u*z+w*x,m.z+w*z-u*x,j===2?.175:.335))continue
       const vn=m.u*pushX+m.w*pushZ
       if(vn<0){
         m.u-=1.07*pushX*vn;m.w-=1.07*pushZ*vn
         m.turn+=max(-1.5,min(1.5,vn*.31*(z*(w*pushX-u*pushZ)-x*(u*pushX+w*pushZ))))
       }
       const d=min(depth,.12)
       m.x+=pushX*d;m.z+=pushZ*d
     }
   }
 }
 function avoidParked(pts){
   for(let i=0;i<count;i++){
     const b=boxes[i],root=pts[0].p
     if(!b.parked||abs(b.y-root.y)>1.65||b.player&&inside(root,k.playerCar||k.parkedCar,-.02))continue
     if(abs(root.x-b.x)>b.l+b.r+1.44||abs(root.z-b.z)>b.l+b.r+1.44)continue
     for(let j=0;j<pts.length;j++){
       const {p,old,r}=pts[j]
       if(p.y-b.y>1.48||!contact(b,p.x,p.z,r))continue
       const d=min(.076,depth),vn=min(0,(p.x-old.x)*pushX+(p.z-old.z)*pushZ)
       p.x+=pushX*d;p.z+=pushZ*d
       old.x+=pushX*(d+vn);old.z+=pushZ*(d+vn)
     }
   }
 }
 function bikeStep(a,dt){
   const m=a.bike
   const floor=height(m.x,m.z,a.floor)
   m.x+=m.u*dt;m.z+=m.w*dt;m.y+=(m.vy-=9.81*dt)*dt
   m.yaw+=m.turn*dt;m.spin+=m.rpm*dt;m.rpm*=exp(-dt*1.43)
   m.roll=min(1.374,m.roll+dt*(2.41+a.speed*.104))
   m.tilt=m.pitch*sin(min(PI,a.t*4.4))*(1-ease(.48,.9,a.t))
   // Account for both wheels and the end of the handlebar as the
   // frame tips towards the road about its long axis.
   const side=sin(m.roll),upright=cos(m.roll)
   frameContacts(m,side)
   const low=floor+max(.015,.259*side-1.104*upright,.145*side-.321*upright)+.532*abs(sin(m.tilt))
   if(m.y<low){
     if(!m.land&&m.vy<-.6){m.land=true;sound(a,'frame',abs(m.vy),m.x,m.z)}
     m.y=low;m.vy=max(0,-m.vy*.183)
     const f=exp(-dt*(2.6+side*1.26))
     m.u*=f;m.w*=f;m.turn*=f
   }
   m.base.makeRotationFromEuler(euler.set(m.tilt,m.yaw,m.roll*m.side,'YXZ')).setPosition(m.x,m.y,m.z)
 }
 function constrain(points,c){
   const a=points[c.i],b=points[c.j]
   A.subVectors(a.p,b.p)
   const length=A.length()
   if(length<.00001||length>=c.min&&length<=c.max)return
   const over=(length-(length<c.min?c.min:c.max))/(length*(a.w+b.w))
   a.p.addScaledVector(A,-over*a.w);b.p.addScaledVector(A,over*b.w)
 }
 function inside(p,s,margin){
   const dx=p.x-s.x,dz=p.z-s.z
   return abs(dx*s.fx+dz*s.fz)<2.46+margin&&abs(dz*s.fx-dx*s.fz)<.982+margin&&abs(s.y-p.y)<2.3
 }
 // Encourage the knee to fold toward the front of the body as the
 // trailing heel skids. Keep wrists out of the chest and beside the ribs.
 function brace(a,pts){
   A.subVectors(pts[7].p,pts[6].p).normalize()
   B.subVectors(pts[2].p,pts[0].p).normalize()
   C.crossVectors(A,B).normalize()
   const t=ease(.052,.353,a.t),scale=a.o.scale
   for(let j=0;j<2;j++){
      const side=j?1:-1,leg=pts[8+j]
      E.addVectors(pts[4+j].p,pts[10+j].p).multiplyScalar(.5)
      const arch=F.subVectors(leg.p,E).dot(C)
      const goal=(side===a.catch?.242:.091)*scale*t
      if(arch<goal&&C.y>-.39){
         const gain=min(.019,(goal-arch)*.093)
         leg.p.addScaledVector(C,gain);leg.old.addScaledVector(C,gain*.86)
      }
      for(let i=12;i<=18;i+=2){
         if(i===16)continue // toes
         const n=pts[i+j],elbow=i===12
         E.subVectors(n.p,pts[6+j].p)
         const outward=max(0,(elbow?.132:.218)*t*scale-side*E.dot(A))
         const high=max(0,E.dot(B)+(elbow?.126:.263)*t*scale)
         F.copy(A).multiplyScalar(side*outward).addScaledVector(B,-high)
         n.p.addScaledVector(F,.097);n.old.addScaledVector(F,.085)
      }
   }
 }
 function bodyStep(a,dt){
   if(a.stand>1.45)return
   const pts=a.points,root=pts[0].p,car=k.playerCar||k.parkedCar
   const close=car?.active&&inside(root,car,.99)
   const stand=a.stand
   const rise=ease(0,1.31,stand)
   const bend=sin(PI*rise)
   const u=sin(a.o.dir),w=cos(a.o.dir)
   const prior=a.floor
   a.floor+=max(-.025,min(.025,height(root.x,root.z,prior)-prior))
   if(!a.land&&a.t>.128&&root.y-a.floor<.284){
     sound(a,'fall',a.speed);a.land=true;stats.landings++
   }
   if(stand===0&&(!close||!inside(root,car,.352))&&a.t>(a.foot?1.14+.046*a.speed:2.43+min(a.speed*.08,1.95))){
     a.homeX=root.x;a.homeZ=root.z
     // If the runner stopped right over the body, plant on the clear
     // side as the legs tuck in. Never shove the player during recovery.
     if(a.foot&&foot.active&&abs(foot.y-a.floor)<.63){
        const x=root.x-foot.x,z=root.z-foot.z,d=hypot(x,z)
        if(d<.491){
           const u=d>.013?x/d:a.v.nx,v=d>.013?z/d:a.v.nz
           const px=foot.x+.491*u,pz=foot.z+.491*v
           if(foot.room(px,pz,a.floor)){a.homeX=px;a.homeZ=pz}
        }
     }
     if(a.foot){
        a.down=basis(pts,false,Q())
        for(const node of pts)node.start=node.p.clone()
     }
     a.stand=.001
   }else if(stand>0)a.stand+=dt
   // Roll the chest into a low crouch, then stand. A spring aimed
   // at the final pose alone lifts the head before the feet are set.
   const rising=a.foot&&stand>0
   if(rising){
      const press=ease(.046,.673,stand),up=ease(.659,1.26,stand)
      const low=press*(1-up),scale=a.o.scale
      rot.setFromEuler(euler.set(.524*low,a.o.dir,-.12*low*a.catch,'YXZ'))
      base.slerpQuaternions(a.down,rot,press)
      G.set(a.homeX,a.floor+scale*(.154+.246*ease(.126,.683,stand)+.525*up),a.homeZ)
      E.set(0,.507*scale,0).applyQuaternion(base)
      a.chest=G.y+E.y
   }
   // A moving bonnet supports the torso only until the car passes.
   // Let the lower legs fold and trail, then solve against street level.
   for(let j=0;j<pts.length;j++){
     const node=pts[j],{p,old}=node
     const floor=a.floor+node.r
     A.subVectors(p,old).multiplyScalar(.995)
     if(p.y<=floor+.005){
       const drag=max(0,1-.00085/max(.00001,hypot(A.x,A.z)))
       A.x*=drag;A.z*=drag
       if(A.y<0)A.y*=-.168
     }
     if(close&&rise===0&&p.y-car.y>.44&&inside(p,car,.022)){
        const d=(p.x-car.x)*car.fx+(p.z-car.z)*car.fz
        const lid=.792+.692*ease(2.23,.91,abs(d-.12))
        const target=car.y+lid+node.r*.78
        if(p.y<target){
          A.y=max(A.y,min(.052,(target-p.y)*.21))
          const side=(a.v.side>=0?1:-1)*dt*1.06
          A.x-=car.fz*side*.134;A.z+=car.fx*side*.134
        }
     }
     if(A.lengthSq()>.24*.24)A.setLength(.24)
     old.copy(p);p.add(A);p.y-=9.81*dt*dt
     if(rising){
       const side=j%2===1?1:-1,scale=a.o.scale
       if(j<8){
         E.set(node.x*a.o.width,(node.y-.924)*scale,node.z*scale).applyQuaternion(base).add(G)
         E.lerp(node.start,1-ease(0,.204,stand))
       }else{
         const leg=j<12||j===16||j===17,knee=j===8||j===9,elbow=j===12||j===13
         const lead=side===a.catch
         const down=1-ease(.589,1.27,stand)
         const x=node.x*a.o.width+side*(leg?.042:.041+(elbow?.124:.075)*down)
         const y=leg?node.y*scale-(knee?(lead?.104:.193):0)*down:
           a.chest-a.floor-(elbow?.206:j>=18?.635:.519)*scale
         const z=(node.z+down*(leg?knee?(lead?.402:.271):lead?.17:-.13:elbow?-.078:.112))*scale
         E.set(a.homeX+w*x+u*z,a.floor+max(node.r,y),a.homeZ-u*x+w*z)
         E.lerp(node.start,1-ease(leg&&lead?.09:.02,leg?.613:.489,stand))
       }
       const weight=ease(0,.204,stand)
       old.lerp(p,.61*weight);p.lerp(E,.257*weight)
     }else if(rise>0){
       // Plant the shoes and hands, pull the knees under the hips and
       // straighten the back last, with a different catch on either side.
       const legs=j>=8&&j<=11||j===16||j===17
       const knee=j===8||j===9,arm=j>=12&&j<=15||j>=18
       const scale=a.o.scale,side=j%2===1?1:-1
       const x=node.x*a.o.width+(legs?.047:arm?.06:0)*side
       const z=(node.z+(knee?.31:legs?side*.193:arm?.33:.147)*bend)*scale
       const drop=(knee?.117:legs?0:arm?.41:.324)*bend
       const h=a.floor+max(node.r,node.y*scale-drop+.008)
       const weight=ease(0,legs?.46:arm?.69:1.08,stand)
       E.set(a.homeX+w*x+u*z,h,a.homeZ-u*x+w*z)
       old.lerp(p,.235*weight);p.lerp(E,weight*.115)
     }
   }
   if(a.foot&&!stand)brace(a,pts)
   // A modest Gauss-Seidel solve only for active contacts. Reversing
   // link order avoids favouring the first side of the skeleton.
   const links=a.links,n=links.length
   for(let pass=0;pass<6;pass++){
     for(let j=0;j<n;j++)constrain(pts,links[pass%2?n-j-1:j])
     for(let j=0;j<pts.length;j++){
       const {p,r}=pts[j]
       p.y=max(p.y,a.floor+r)
     }
     if(pass===2||pass===5)avoidParked(pts)
   }
   // An angled footfall can glance past a corner even if the initial
   // landing was clear. Preserve the solved posture and kill wall drift.
   if(a.foot&&(a.stand>1.45||abs(root.x-a.safeX)>.056||abs(root.z-a.safeZ)>.056)){
      if(foot.room(root.x,root.z,a.floor)){a.safeX=root.x;a.safeZ=root.z}
      else{
         const x=a.safeX-root.x,z=a.safeZ-root.z
         for(const {p,old} of pts){
            p.x+=x;p.z+=z;old.x=p.x;old.z=p.z
         }
      }
   }
   const o=a.o
   o.x=root.x;o.z=root.z;o.ground=a.floor
   o.platform=a.floor-(k.height?.(root.x,root.z)||0)
 }
 // Hand the same actor back to the normal skin and stride once both
 // feet are planted. A short, clear route to the sidewalk keeps recovered
 // people out of the traffic queue. Dismounted riders check their bike.
 function clear(x,z,h){
   for(let j=0;j<count;j++){
     const b=boxes[j]
     if(abs(b.y-h)<1.6&&contact(b,x,z,.308))return false
   }
   return true
 }
 // Keep a short trace of the real sidewalk path while its owner is down.
 // A moving source can round a corner before the rig is back on its feet.
 // A straight pursuit then runs into the shop wall every frame. Follow the
 // trace only for bends or an obstructed shortcut, including a fresh hit
 // during recovery. No history is allocated for the rest of the crowd.
 function followPath(a){
   const s=a.src
   let p=a.trail
   if(!p)p=a.trail={x:s.x,z:s.z,head:0,n:0,data:new Float32Array(96)}
   const dx=s.x-p.x,dz=s.z-p.z
   if(dx*dx+dz*dz<.26*.26)return
   if(!p.n){p.u=dx;p.v=dz}
   else if(p.u*dx+p.v*dz<0||
      abs(p.u*dz-p.v*dx)>.26*hypot(p.u,p.v)*hypot(dx,dz))p.bend=true
   const i=((p.head+p.n)%48)*2
   p.data[i]=p.x;p.data[i+1]=p.z
   p.x=s.x;p.z=s.z
   if(p.n<48)p.n++
   else p.head=(p.head+1)%48
 }
 function waypoint(a,o){
   const p=a.trail
   if(!p.bend)return false
   while(p.n){
     const j=p.head*2,dx=p.data[j]-o.x,dz=p.data[j+1]-o.z
     // A bend can first appear *during* the jog. Discard points
     // already overtaken along this stretch, never run back to them.
     const d2=dx*dx+dz*dz,i=(j+2)%96
     const u=p.data[i]-o.x,v=p.data[i+1]-o.z
     if(d2>.49*.49&&(p.n===1||u*u+v*v>=d2)){
       p.dx=dx;p.dz=dz
       return true
     }
     p.head=(p.head+1)%48;p.n--
   }
   return false
 }
 // A runner brushes past a pedestrian in the street frame. The routine
 // route keeps ticking while the visible rig falls. Once the feet are
 // under the hips, step back toward that route and hand it the same gait.
 function resumeWalk(a,dt){
   const o=a.o,s=a.src
   a.rest=(a.rest||0)+dt
   let dx=s.x-o.x,dz=s.z-o.z
   const r=hypot(dx,dz),bend=r>.32&&waypoint(a,o)
   if(bend){dx=a.trail.dx;dz=a.trail.dz}
   const ready=a.rest>.163
   const angle=r>.154?atan2(dx,dz):s.dir
   const diff=atan2(sin(angle-o.dir),cos(angle-o.dir))
   o.dir+=max(-dt*4.163,min(dt*4.163,diff))
   if(ready&&r<.151&&abs(diff)<.241){
      // Settle into the moving stride before the normal walker takes
      // ownership. A stationary visitor transfers their weight first.
      const pace=s.rest?0:(s.pace??s.v??s.speed??0)
      const t=min(1,dt*(12+pace/max(.01,r)))
      const next=o.gait+dt*pace/(s.stride||1.39),d=s.gait-next
      const phase=d-Math.round(d)
      o.x+=dx*t;o.z+=dz*t;o.catchup=false;o.rest=s.rest
      if(!o.rest){
         o.gait=(1+next+max(-dt*.35,min(dt*.35,phase*min(1,dt*12))))%1
         o.v=o.pace=pace;o.walkWeight=s.walkWeight??1;o.stride=s.stride
      }
      const aligned=(o.rest||abs(phase)<.021)&&r*(1-t)<.024&&abs((a.clip||0)-(s.rest?0:1))<.012
      if(aligned||a.age-a.lastSeen>.42){
         o.gait=s.gait;o.x=s.x;o.z=s.z;o.dir=s.dir
         s.lastDir=o.dir;s.lastPose=-Infinity
         foot.info.resumed++
         return true
      }
      return false
   }
   // Follow a moving walker briskly for the missed metres. A stationary
   // visitor takes a slower step back to the group and turns to face them.
   const pace=s.rest?0:(s.pace??s.v??s.speed??0)
   const limit=min(3.12,max(1.42,pace+(pace>.52?1.58:1.1))),speed=min(limit,max(0,.44+3.31*(a.rest-.16)),pace+.11+r*2.82)
   const reach=bend?hypot(dx,dz):r
   const step=ready&&abs(diff)<.946?min(reach,speed*dt):0
   const x=o.x+step*dx/(reach||1),z=o.z+step*dz/(reach||1)
   const walk=step>0&&clear(x,z,a.floor)&&foot.room(x,z,a.floor)
   o.rest=!walk;o.v=o.pace=walk?speed:0;o.walkWeight=walk?min(1,speed/.994):0
   o.catchup=walk&&speed>(o.catchup?1.88:2.21)
   if(!walk){
      if(step>0)a.trail.bend=true
      return false
   }
   o.stride=(s.stride||1.39)*(1+.32*ease(1.58,3.06,speed))
   o.x=x;o.z=z
   const next=o.gait+step/o.stride,d=s.gait-next
   const correct=s.rest?0:(d-Math.round(d))*ease(1.84,.151,r)*min(1,dt*6)
   o.gait=(1+next+max(-dt*.29,min(dt*.29,correct)))%1
   a.floor+=max(-dt*1.19,min(dt*1.19,height(x,z,a.floor)-a.floor))
   o.platform=a.floor-(k.height?.(x,z)||0);o.ground=a.floor
   return false
 }
 function recover(a,dt){
   const o=a.o,b=a.bike
   a.rest=(a.rest||0)+dt
   if(!a.route){
     let aim=o.dir,reach=0
     if(b){
       aim=atan2(b.x-o.x,b.z-o.z)
       reach=max(0,hypot(b.x-o.x,b.z-o.z)-1.21)
     }else if(k.world?.measure?.(o.x,o.z,true)===-.145){
       let best=Infinity
       for(let j=0;j<12;j++){
         const dir=o.dir+(j%2?-1:1)*Math.ceil(j/2)*PI/6,dx=sin(dir),dz=cos(dir)
         for(let d=.39;d<12&&d<best;d+=.39){
           const x=o.x+dx*d,z=o.z+dz*d,h=k.world.measure(x,z,true)
           if(h==null||h<-.3||!clear(x,z,a.floor))break
           if(h===-.145)continue
           const cost=d+j*.36
           if(cost<best&&h>-.11&&h<.21&&k.world.valid?.(x,z,true)){
             best=cost;aim=dir;reach=d+.64
           }
           break
         }
       }
     }
     a.route={aim,reach};o.rest=true;o.walkWeight=0
   }
   const q=a.route,angle=atan2(sin(q.aim-o.dir),cos(q.aim-o.dir))
   o.dir+=max(-dt*2.4,min(dt*2.4,angle))
   if(a.rest<.23||abs(angle)>.41||q.reach<.006)return
   const v=min(1.19,.19+2.42*(a.rest-.23),.14+q.reach*2.19)
   const d=min(q.reach,v*dt),u=sin(o.dir),w=cos(o.dir)
   const x=o.x+u*d,z=o.z+w*d
   const free=clear(x+u*.11,z+w*.11,a.floor)&&k.world?.valid?.(x,z,true)
   o.rest=!free;o.pace=free?v:0;o.walkWeight=min(1,o.pace/.962)
   if(!free)return
   q.reach-=d;o.gait=(o.gait+d/(o.stride||1.44))%1
   o.x=x;o.z=z
   a.floor+=max(-dt*1.02,min(dt*1.02,height(x,z,a.floor)-a.floor))
   o.ground=a.floor;o.platform=a.floor-(k.height?.(x,z)||0)
   if(q.reach<.006){o.rest=true;o.pace=o.walkWeight=0}
 }
 function hit(src,v){
   const prior=src.fall
   if(owners.has(src)||prior&&prior.stand<=1.45)return false
   const cycle=v.kind==='cycle',foot=v.kind==='foot',speed=v.speed
   const o={...src,rest:true,pace:0,speed:0,visibility:1,shopFade:1,
     floorProbe:null,flatCourt:true,ground:v.y,putAway:false,d:1,role:null}
   const sign=abs(v.side)>.13?Math.sign(v.side):src.id%2?1:-1
   const a={src,o,v,cycle,foot,speed,t:0,stand:0,floor:v.y,age:0,acc:0,
     safeX:v.x,safeZ:v.z,side:sign*(foot?-.872:.44+min(2.64,speed*.158)),land:false,lastSeen:0}
   // Preserve the actual last completed pose even if it is about to be
   // culled. A rear contact may have no previous visible texture row.
   const crowd=k.walkers,j=crowd?.active?.indexOf(src)??-1
   let row
   if(j>=0&&j<crowd.stats.drawn&&abs(data[j*stride+252]-src.x)<1.2&&abs(data[j*stride+254]-src.z)<1.2){
     row=data.slice(j*stride,(j+1)*stride)
   }else{
     const save=data.slice(0,stride)
     try{seedPose(o,0,1,!!prior);row=data.slice(0,stride)}
     finally{data.set(save)}
   }
   if(!row.every(Number.isFinite)||row[253]<.25)return false
   capture(a,row)
   if(prior){
     if(prior.bike){
       a.bike=prior.bike
       a.bike.pitch=0
       row[194]=prior.row[194];row[195]=prior.row[195]
     }
     a.src=prior.src
     if(foot&&prior.foot)a.trail=prior.trail
     const j=active.indexOf(prior)
     if(j>=0)active.splice(j,1)
   }
   o.crosswalk=false;o.putAway=true;o.seat=null;o.lightLoad=true;o.shoulderHit=null
   Object.defineProperty(o,'fall',{value:a,writable:true})
   if(active.length===cap)drop(0)
   active.push(a);owners.set(a.src,a)
   stats[cycle?'cycles':'people']++;stats.active=active.length
   stats.peak=max(active.length,stats.peak)
   sound(a,v.kind,speed)
   return true
 }
 function drop(i){
   const a=active[i]
   owners.delete(a.src);a.o.fall=null
   active.splice(i,1)
 }
 function update(dt,offer){
   for(let i=sounds.length-1;i>=0;i--)if((sounds[i].age+=dt)>.39)sounds.splice(i,1)
   for(let i=active.length-1;i>=0;i--){
     const a=active[i],o=a.o
     a.age+=dt
     if(a.foot)followPath(a)
     const range=hypot(o.x-k.eye.x,o.z-k.eye.z)
     if(range>78||a.age>6&&range>17&&a.age-a.lastSeen>.94||a.age>18&&a.age-a.lastSeen>1.1){
       drop(i);continue
     }
     const car=k.playerCar||k.parkedCar
     const movingBike=a.bike&&(a.t<5.33||car?.active&&inside(a.bike,car,1.48))
     if(a.stand<=1.45||!a.route||a.route.reach>.006||movingBike)nearby(a)
     a.acc=min(.113,a.acc+dt)
     while(a.acc>=step){
       a.t+=step;a.acc-=step
       bodyStep(a,step);if(a.ro)a.stand=0
       if(movingBike)bikeStep(a,step)
     }
     if(a.stand>1.45){
        if(a.foot){
           // This frame has already filtered the original actor. Submit
           // the recovered one one last time, then release its source.
           const done=resumeWalk(a,dt)
           const target=o.rest?0:o.catchup?2:1,clip=a.clip||0
           a.clip=clip+max(-dt*6.93,min(dt*6.93,target-clip))
           offer(o)
           if(done){foot.rejoin(o,a.src);drop(i)}
           continue
        }
        recover(a,dt)
     }
     offer(o)
   }
   stats.active=active.length
 }
 const handoff=new Float32Array(stride)
 // Blend the two adjacent clips at the same gait and position. This
 // avoids a wrist or heel snapping from the catch-up jog into a walk.
 // Only a recovered, visible person spends any time between clips.
 function blendStride(o,j,alpha,off,clip){
   const rest=o.rest,run=o.catchup
   const weight=clip<1?ease(0,1,clip):ease(1,2,clip)
   o.rest=clip<1;o.catchup=false
   seedPose(o,j,alpha,true)
   handoff.set(data.subarray(off,off+stride))
   o.rest=false;o.catchup=clip>=1
   seedPose(o,j,alpha,true)
   o.rest=rest;o.catchup=run
   for(let n=0;n<204;n++)data[off+n]+=(handoff[n]-data[off+n])*(1-weight)
   for(let n=256;n<276;n++)data[off+n]+=(handoff[n]-data[off+n])*(1-weight)
 }
 function write(o,j,alpha){
   const a=o.fall,off=j*stride,i=off+252,points=a.points,row=a.row
   a.lastSeen=a.age
   stats.frames++
   const blend=ease(1.08,1.45,a.stand)
   if(blend<1)writeFall(a,off,o,alpha,i,row,points)
   if(a.foot&&blend===1&&a.clip%1>0)blendStride(o,j,alpha,off,a.clip)
   else if(blend>0){
     if(blend<1)handoff.set(data.subarray(off,off+stride))
     seedPose(o,j,alpha,true)
     if(blend<1){
       for(let n=0;n<204;n++)data[off+n]+=(handoff[n]-data[off+n])*(1-blend)
     }
   }
   if(a.bike){
     put(off+9*12,a.bike.base)
     data[off+192]=a.bike.spin
     data[off+193]=row[193]+.18*(a.bike.spin-row[192])
     data[off+194]=row[194];data[off+195]=row[195]
   }
 }
 function writeFall(a,off,o,alpha,i,row,points){
   data.set(row,off)
   basis(points,false,base).multiply(a.inverse)
   for(let n=0;n<a.map.length;n++){
      const {i,j,b,axis}=a.map[n],pt=points[i]
      if(axis){
        E.copy(axis).applyQuaternion(base)
        F.subVectors(points[j].p,pt.p).normalize()
        rot.setFromUnitVectors(E,F).multiply(base)
      }else rot.copy(base)
      delta.makeRotationFromQuaternion(rot)
      G.copy(pt.bind).applyQuaternion(rot).negate().add(pt.p)
      delta.setPosition(G)
      put(off+b*12,bone.multiplyMatrices(delta,a.bind[b]))
   }
   data[i]=o.x;data[i+2]=o.z;data[i+3]=alpha
   data[i+24]=a.floor;data[i+25]=data[i+26]=0
   for(let m=1;m<=5;m++){
     const p=points[m===1?3:m<4?m+8:m+4].p
     const q=i+4*m
     data[q]=p.x-o.x;data[q+1]=p.y-a.floor;data[q+2]=p.z-o.z
   }
   // Hands release a carried accessory instead of swinging it through
   // a bicycle. Preserve the current wardrobe, hairstyle and blink state.
   data[i+35]=4+(row[287]%1)
 }
 return {active,stats,sounds,hit,hidden:o=>owners.has(o)||!!window.__FP?.has(o),update,write,foot,
    clear(){foot.reset();for(let i=active.length-1;i>=0;i--)drop(i);sounds.length=0;stats.active=0}}
}
