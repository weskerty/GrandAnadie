'use strict'
// First-person court on the summer deck at Wollman. Geometry is local to
// the existing court frame. Ordinary travel never ticks an invisible match.
;(()=>{
 const {abs,min,max,sin,cos,atan2,hypot,exp,PI}=Math
 const clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const ease=n=>(n=clamp(n),n*n*(3-2*n))
 const angle=(a,b,r)=>a+atan2(sin(b-a),cos(b-a))*r
 // Perforated moulding. Each dual cell on the icosphere has a rolled lip,
 // a darker short bore and an inner surface. The two end caps are solid.
 function matchBall(T,mat){
   const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position
   const vertices=new Map(),list=[],normals=[],colors=[],v=new T.Vector3()
   const key=p=>[p.x,p.y,p.z].map(c=>Math.round(c*1e4)).join('.')
   const read=i=>v.fromBufferAttribute(p,i).clone().normalize()
   for(let j=0;j<p.count;j+=3){
     const pts=[read(j),read(j+1),read(j+2)]
     const middle=pts[0].clone().add(pts[1]).add(pts[2]).normalize()
     for(const c of pts){
       const id=key(c)
       if(!vertices.has(id))vertices.set(id,{c,ring:[]})
       vertices.get(id).ring.push(middle)
     }
   }
   g.dispose()
   const body=new T.Color(0xebfa36).multiplyScalar(1.78),lip=new T.Color(0xbccb29),inside=new T.Color(0x53611c)
   function point(v,n,c){
     list.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b)
   }
   function strip(a,b,c,d,l,h,inside=false){
     const P=(p,col)=>point(p,inside?p.clone().negate().normalize():p.clone().normalize(),col)
     P(a,l);P(b,l);P(c,h);P(a,l);P(c,h);P(d,h)
   }
   for(const {c,ring}of vertices.values()){
     const x=ring[0].clone().addScaledVector(c,-ring[0].dot(c)).normalize()
     const y=c.clone().cross(x),theta=p=>atan2(p.dot(y),p.dot(x))
     ring.sort((a,b)=>theta(a)-theta(b))
     const hole=abs(c.y)<.999
     const at=t=>c.clone().multiplyScalar(.9967).addScaledVector(x,.0808*cos(t)).addScaledVector(y,.0808*sin(t)).normalize()
     for(let i=0;i<ring.length;i++){
       const a=ring[i],b=ring[(i+1)%ring.length],A=theta(a),B=theta(b)+(i===ring.length-1?2*PI:0)
       if(!hole){
         point(a,a,body);point(b,b,body);point(c,c,body)
         continue
       }
       for(let k=0;k<3;k++){
         const r=a.clone().lerp(b,k/3).normalize(),s=a.clone().lerp(b,(k+1)/3).normalize()
         const m=at(A+(B-A)*k/3),n=at(A+(B-A)*(k+1)/3)
         const l=m.clone().multiplyScalar(.94),h=n.clone().multiplyScalar(.94)
         strip(r,s,n,m,body,body)
         strip(m,n,h,l,lip,inside)
         strip(h,l,r.clone().multiplyScalar(.94),s.clone().multiplyScalar(.94),inside,inside,true)
       }
     }
   }
   const shell=new T.BufferGeometry()
   for(const [name,a] of [['position',list],['normal',normals],['color',colors]])
     shell.setAttribute(name,new T.Float32BufferAttribute(a,3))
   const mesh=new T.Mesh(shell,mat)
   mesh.name='Wollman · forty-port ball'
   mesh.receiveShadow=true;mesh.visible=false
   return mesh
 }
 function court(k,space,ground){
   const {T}=k,group=new T.Group()
   group.position.set(space.x,ground,space.z);group.rotation.y=space.a
   const ball=matchBall(T,k.pigments)
   const shadow=new T.Mesh(new T.CircleGeometry(1,20),
     new T.MeshBasicMaterial({color:0x091527,transparent:true,opacity:.54,depthWrite:false}))
   const ring=new T.Mesh(new T.RingGeometry(.29,.338,40),
     new T.MeshBasicMaterial({color:0xfdff9b,transparent:true,opacity:.82,depthWrite:false}))
   shadow.rotation.x=ring.rotation.x=-PI/2
   shadow.name='Wollman · ball shadow';ring.name='Wollman · aim'
   shadow.visible=ring.visible=false
   group.add(ball,shadow,ring);k.scene.add(group)
   function place(s){
     const [u,h,v]=s.ball
     const visible=s.size>.005
     ball.visible=shadow.visible=visible
     if(visible){
       ball.position.set(u,h,v)
       ball.rotation.set(s.t*10.31,u*2,-v*2.1)
       ball.scale.setScalar(.037*s.size)
       const sun=k.sun?.position,at=k.sun?.target?.position
       const a=at&&sun?h/max(1,sun.y-at.y):0
       const x=a?a*(at.x-sun.x):0,z=a?a*(at.z-sun.z):0
       shadow.position.set(u+space.C*x-space.S*z,.005,v+space.S*x+space.C*z)
       const r=(.046+.018*h)*s.size
       shadow.scale.set(r,1.12*r,r)
       shadow.material.opacity=.55/(1+.58*h)
     }
     ring.visible=s.phase==='feed'||s.phase==='in'||s.phase==='out'&&s.elapsed<.53
     if(ring.visible){
       const p=s.swing?.target||s.target
       ring.position.set(p[0],.006,p[1])
       ring.material.opacity=s.phase==='out'?.78*(1-ease(s.elapsed/.53)):.78
     }
   }
   return {place,clear(){ball.visible=shadow.visible=ring.visible=false},
     dispose(){group.removeFromParent();for(const m of group.children){m.geometry.dispose();if(m!==ball)m.material.dispose()}}}
 }
 window.CityRally=function(k){
   const anchorX=-788.744,anchorZ=-5446.807
   let space,ground=11.213,cards,gear,hands,hud,game,waiting,shown=false,serial=0
   const events=[],view={x:0,z:0,eye:0,pitch:0,yaw:0,fov:70}
   let xAim=0,zAim=0,side=0,depth=0,joining=0,initial,step=0,idleTime=0
   const local=(x,z)=>[(x-space.x)*space.C-(z-space.z)*space.S,(x-space.x)*space.S+(z-space.z)*space.C]
   function init(){
     if(space)return true
     const site=k.world?.marks?.places.find(o=>o.name==='parkSouth')
     if(!site||!window.CityPickleball?.frame||!window.CityRallyGame)return false
     space=CityPickleball.frame(site,1,2)
     ground=k.height(space.x,space.z)+.053
     cards=CityRallyKit(k)
     return true
   }
   function near(x,y,z){
     if(abs(x-anchorX)>10||abs(z-anchorZ)>10||!init()||abs(y-ground-1.655)>.45)return false
     const [u,v]=local(x,z)
     return abs(u)<3.98&&v>1.08&&v<8.55
   }
   function rest(u=-.42,v=-6.94,wave=false){
     waiting={row:1,lane:2,t:idleTime,u,v,du:0,dv:0,age:2,gesture:wave?'bye':'rest',
       feed:false,miss:false,ball:[0,1,3]}
     waiting.since=idleTime
   }
   function watch(x,y,z,foot){
     const h=abs(y-ground)
     const dx=abs(x-anchorX),dz=abs(z-anchorZ)
     const wake=dx<52&&dz<52&&h<20
     if(!space&&!wake)return
     if(!game&&!init())return
     if(!game&&(h>65||dx>85||dz>85)){
       cards.dispose();gear?.dispose();hands?.dispose()
       space=cards=gear=hands=waiting=null
       hud?.draw(null,false);shown=false
       return
     }
     if(!game){
       if(wake){
         if(!waiting)rest()
         cards.show(space,ground,0,0,false)
       }else if(h>31||dx>66||dz>66){
         waiting=null;cards.hide()
       }
     }
     const offer=!game&&foot&&wake&&!!api.prompt?.()
     if(shown||game||offer){
       hud??=CityRallyHud(k,api)
       hud.draw(game?.state,offer)
       shown=!!(game||offer)
     }
   }
   function idle(dt){
     if(!waiting||game)return
     idleTime+=dt;waiting.t=idleTime
     if(waiting.gesture==='bye'&&idleTime-waiting.since>1.66)waiting.gesture='rest'
   }
   function avoid(x,z,Y){
     if(game||!waiting||abs(ground-Y)>1.24)return
     const [u,v]=local(x,z)
     for(const [a,b,m] of [[waiting.u,waiting.v,.72],[3.26,-7.71,.51],[-3.64,.01,.48]]){
       const dx=u-a,dz=v-b,d=hypot(dx,dz)
       if(d<m&&d>1e-5)return space.xy(a+dx*m/d,b+dz*m/d)
     }
   }
   function start(x,z,yaw,pitch,eye){
     if(!init()||game)return
     hands??=CityRallyHand(k)
     gear??=court(k,space,ground+.01)
     game=CityRallyGame(CityPickleball.gather,734312+ ++serial*2479)
     const [u,v]=local(x,z)
     joining=clamp(hypot(u+.28,v-7.07)/4,.24,1.95)
     initial={u,v,yaw,pitch,eye,fov:k.camera.fov,duration:joining}
     if(waiting){
       const s=game.state.rival
       s.u=waiting.u;s.v=waiting.v
       // Return to the feed position from a previous interrupted point.
       joining=initial.duration=max(joining,hypot(s.u+.42,s.v+6.94)/3.1)
       initial.returning=CityRallyGame.motion.run(s,-.42,-6.94,0,joining+.78)
     }
     xAim=zAim=side=depth=step=0
     waiting=null
     return move(0,null)
   }
   function stop(){
     if(!game)return
     const s=game.state.rival
     idleTime=s.t;rest(s.u,s.v,true)
     game=null;initial=null;joining=0
     hands.hide();gear.clear();events.length=0
     shown=false;hud?.draw(null,false)
   }
   function press(){
     if(game&&!joining&&!k.menu?.open&&!k.directory?.open&&!k.photo?.active&&!k.arrival?.active)
       return game.press()
   }
   function look(dx,dy){
     if(!game)return
     xAim=clamp(xAim+dx*2.44,-1,1);zAim=clamp(zAim-dy*2.58,-1,1)
   }
   function key(e,keys){
     const code=e.code
     if(['KeyM','KeyG','KeyF','KeyH','Escape'].includes(code)||/^Digit[1-8]$/.test(code))return false
     if(code==='Space'||code==='KeyR'&&game?.state.phase==='over'){
       if(!e.repeat)press()
     }else if(['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))keys.add(code)
     return true
   }
   function move(dt,keys){
     dt=clamp(dt,0,.066)
     const q=initial
     const pad=window.CityPad,stick=pad?.motion&&pad.context==='sport'&&(pad.lx||pad.ly)
     // The left stick picks a landing point. On release return to centre
     // instead of reviving a stale mouse aim on the unoccupied axis.
     if(stick)xAim=zAim=0
     const dx=+(keys?.has('KeyD')||keys?.has('ArrowRight')||0)- +(keys?.has('KeyA')||keys?.has('ArrowLeft')||0)||(stick?pad.lx:0)
     const dz=+(keys?.has('KeyW')||keys?.has('ArrowUp')||0)- +(keys?.has('KeyS')||keys?.has('ArrowDown')||0)||(stick?-pad.ly:0)
     if(dx)xAim=0
     if(dz)zAim=0
     side+=((dx||xAim)-side)*(1-exp(-17.4*dt))
     depth+=((dz||zAim)-depth)*(1-exp(-16*dt))
     game.aim(side,depth)
     const remain=max(0,dt-joining)
     joining=max(0,joining-dt)
     const s=game.step(remain),a=s.user,weight=ease(1-joining/q.duration)
     if(q.returning){
       q.returning.place(q.duration-joining+s.t)
       if(!joining&&s.t>=.78)q.returning=null
     }
     for(const [kind,u,h,v,level] of s.events){
       if(events.length>=14)break
       const [x,z]=space.xy(u,v)
       events.push({kind,level,x,z,y:h+ground,at:performance.now()})
     }
     s.events.length=0
     const u=q.u+(a.u-q.u)*weight,v=q.v+(a.v-q.v)*weight
     const [x,z]=space.xy(u,v)
     const aspect=k.camera.aspect,portrait=1-ease((aspect-.65)/.58)
     const sent=s.phase==='out'||s.phase==='score'&&(s.result==='Late swing'||s.result==='Early swing')
     const contact=s.phase==='in'?ease((s.elapsed-.18)/max(1,s.length-.45)):sent?1-ease(s.elapsed/.66):0
     const assist=portrait*(.04+.31*contact)
     const face=atan2(s.rival.u-u,v-s.rival.v)
     const heading=-space.a+face*(.8-.8*contact)+assist
     const speed=hypot(a.du,a.dv)
     step+=dt*speed*4.68
     const pitch=-.152-.093*contact
     view.x=x;view.z=z
     view.yaw=angle(q.yaw,heading,weight)
     view.pitch=q.pitch+(pitch-q.pitch)*weight
     view.eye=q.eye+(ground+1.48+.014*sin(step)*min(1,speed)-q.eye)*weight
     view.fov=q.fov+(70+15*portrait-q.fov)*weight
     gear.place(s)
     if(weight>.58)hands.show(space,u,v,ground+.01,a.age,s.t,s.power)
     cards.show(space,ground,s.home,s.away,true)
     return view
   }
   const api={watch,idle,near,avoid,start,move,stop,press,key,look,events,
     get state(){return game?.state},get actor(){return game?.state.rival||waiting},
     get active(){return !!game},get awake(){return !!space},get joining(){return joining>0}}
   return api
 }
})()
