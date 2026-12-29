'use strict'
// One optional court. All other recreation tiles keep their existing
// geometry. Origin and yaw come from the fitted West Fourth playing area.
;(()=>{
 const X=-486.84,Z=-816.18,A=.06552,C=Math.cos(A),S=Math.sin(A)
 const {abs}=Math
 function scorePanel(T,group,rim){
   // Retained segment geometry. The fixed board behind it belongs to
   // CityAmenities. One short draw handles the three fields and clock.
   const g=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(500*3),3)
   const colors=new T.BufferAttribute(new Float32Array(500*3),3)
   const mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
   positions.setUsage(T.DynamicDrawUsage);colors.setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',positions);g.setAttribute('color',colors)
   const digits=new T.Mesh(g,mat)
   digits.name='West Fourth · score and clock'
   digits.position.set(0,rim,-9.39);digits.visible=false
   g.boundingSphere=new T.Sphere(new T.Vector3(0,2.39,0),1.93)
   group.add(digits)
   let n=0
   const red=new T.Color(0xff5843).multiplyScalar(2),gold=new T.Color(0xffad2a).multiplyScalar(2)
   const codes=[63,6,91,79,102,109,125,7,127,111]
   function bar(x,y,w,h,color){
     const a=w/2,b=h/2
     positions.setXYZ(n++,x-a,y-b,0);positions.setXYZ(n++,x+a,y-b,0)
     positions.setXYZ(n++,x+a,y+b,0);positions.setXYZ(n++,x-a,y+b,0)
     positions.setXYZ(n++,x-a,y-b,0);positions.setXYZ(n++,x+a,y+b,0)
     for(let i=n-6;i<n;i++)colors.setXYZ(i,color.r,color.g,color.b)
   }
   function num(v,x,y,d,tone){
     const w=.287*d,u=.089*d,h=.445*d,f=codes[v]
     if(f&1)bar(x,y+h,2*w-u,u,tone)
     if(f&2)bar(x+w,y+h*.5,u,h-u*.6,tone)
     if(f&4)bar(x+w,y-h*.5,u,h-u*.6,tone)
     if(f&8)bar(x,y-h,2*w-u,u,tone)
     if(f&16)bar(x-w,y-h*.5,u,h-u*.6,tone)
     if(f&32)bar(x-w,y+h*.5,u,h-u*.6,tone)
     if(f&64)bar(x,y,2*w-u,u,tone)
   }
   function pair(v,x,y,h,color){
     num(Math.floor(v/10)%10,x-.404*h,y,h,color)
     num(v%10,x+.404*h,y,h,color)
   }
   function board(score,record,period,clock){
     digits.visible=score>=0
     if(!digits.visible)return
     n=0
     pair(record,-1.185,2.255,.433,gold)
     pair(score,1.185,2.255,.433,gold)
     pair(Math.floor(clock/60),-.275,2.574,.264,red)
     pair(clock%60,.275,2.574,.264,red)
     for(const v of [-.052,.052])bar(0,2.574+v,.031,.038,red)
     num(period,0,1.996,.155,red)
     g.setDrawRange(0,n);positions.needsUpdate=colors.needsUpdate=true
   }
   return {board,dispose(){digits.removeFromParent();g.dispose();mat.dispose()}}
 }
 window.CityHoops=function(k){
   const {T}=k,name='manhattan.west4.v1',nearby={x:0,z:0},view={x:0,z:0,yaw:0,pitch:0,eye:0}
   let root,origin=0,gear,player,hands,panel,hud,play,shown=false,record=0,loaded=false
   const events=[]
   function floor(x,z){return k.height(X+C*x+S*z,Z-S*x+C*z)+.033-origin}
   function local(x,z){
     nearby.x=C*(x-X)-S*(z-Z);nearby.z=S*(x-X)+C*(z-Z)
     return nearby
   }
   function world(q){
     view.x=X+C*q.x+S*q.z;view.z=Z-S*q.x+C*q.z
     view.yaw=q.yaw-A;view.eye=origin+q.eye;view.pitch=q.pitch
     return view
   }
   function near(x,y,z){
     if(abs(x-X)>6.1||abs(z-Z)>10||!k.world||!k.height||abs(y-k.height(x,z)-1.655)>.34)return false
     const p=local(x,z)
     return abs(p.x)<5.17&&abs(p.z)<8.58
   }
   function noise(kind,level,p){
     if(events.length<12&&level>0)events.push({kind,level,x:X+C*p.x+S*p.z,z:Z-S*p.x+C*p.z,at:performance.now()})
   }
   function best(){
     if(!loaded){
       try{const v=Number(localStorage.getItem(name));if(Number.isInteger(v)&&v>0&&v<=15)record=v}catch{}
       loaded=true
     }
     return record
   }
   function save(value){
     record=value
     try{localStorage.setItem(name,String(value))}catch{}
   }
   function assemble(){
     origin=k.height(X,Z)+.033
     const rim=floor(0,-7.2)+3.05
     const group=root=new T.Group()
     group.name='West Fourth · The Cage'
     group.position.set(X,origin,Z);group.rotation.y=A
     gear=CityHoopGear(k);hands=CityHoopHands(k);player=CityHoopPlayer(k)
     gear.net.position.set(0,rim,-7.2)
     player.group.visible=hands.group.visible=gear.ball.visible=false
     group.add(gear.ball,gear.net,hands.group,player.group)
     panel=scorePanel(T,group,rim)
     play=CityHoopPlay({T,floor,gear,hands,player,noise,best:best(),record:save,board:panel.board})
     k.hoopFans=window.CityHoopFans?.(k,group,play.q,gear.ball)
     play.idle(0,0,-2.95)
     k.scene.add(group)
     if(k.prepare)k.prepare.swap(group,()=>{group.visible=true},()=>root===group)
   }
   function retire(){
     const g=root
     if(!g)return
     root=null;g.removeFromParent();k.hoopFans=null
     play.stop();gear.dispose();hands.dispose();player.dispose();panel.dispose()
     gear=hands=player=panel=play=null
     events.length=0
   }
   function watch(x,y,z,foot){
     const active=api.active
     const close=abs(x-X)<30&&abs(z-Z)<33&&k.world&&abs(y-k.height(X,Z))<18
     if(!root&&close)assemble()
     if(root&&!active&&(abs(x-X)>92||abs(z-Z)>95||abs(y-origin)>90))retire()
     const offer=close&&!active&&!!api.prompt?.()
     if(active||offer||shown){
        hud??=CityHoopHud(k,api)
        hud.draw(active?play.q:null,offer)
        shown=!!(active||offer)
     }
   }
   function idle(dt,x,z){
     if(!root||api.active||abs(x-X)>54||abs(z-Z)>57)return
     const p=local(x,z)
     play.idle(Math.min(.066,Math.max(0,dt)),p.x,p.z)
   }
   function avoid(x,z,height){
     if(!play||!root.visible||abs(height-origin)>1.46)return
     const p=local(x,z),r=play.person
     const dx=p.x-r.x,dz=p.z-r.z,d2=dx*dx+dz*dz
     if(d2>.68*.68||d2<.00001)return
     const m=.68/Math.sqrt(d2)-1
     return [x+m*(C*dx+S*dz),z+m*(C*dz-S*dx)]
   }
   function start(x,z,yaw,pitch){
     if(!root)assemble()
     if(!root.visible)return null
     const p=local(x,z)
     return world(play.start(p.x,p.z,yaw+A,pitch,record))
   }
   function stop(){
     if(!api.active)return
     play.stop(true);events.length=0
     shown=false;hud?.draw(null)
   }
   function move(dt,keys){
     play.tick(Math.max(0,Math.min(.066,dt)),keys,k.camera.aspect)
     return world(play.q)
   }
   function press(input){if(api.active)play.press(input)}
   function release(input,cancelled){if(cancelled)api.cancel();else play?.release(input)}
   function key(e,keys){
     const code=e.code
     if(code==='Space'){
       if(!e.repeat)press(code)
       return true
     }
     if(code==='Escape'||code==='KeyG')api.cancel()
     if(code==='KeyM'||code==='KeyG'||code==='KeyF'||code==='KeyH'||code==='Escape'||/^Digit[1-8]$/.test(code))return false
     if(code==='KeyR'&&play.q.phase==='final'&&!e.repeat)press(code)
     if(code==='KeyW'||code==='KeyS'||code==='ArrowDown'||code==='ArrowUp'){play.q.aim=play.q.lift=0}
     if(code==='KeyW'||code==='KeyA'||code==='KeyS'||code==='KeyD'||code.startsWith('Arrow'))keys.add(code)
     return true
   }
   const api={watch,idle,avoid,near,start,stop,move,press,release,key,events,
     cancel(){play?.cancel()},
     look(dx,dy){play?.look(dx,dy)},
     get state(){return play?.q},
     get best(){return best()},
     get awake(){return !!root||shown},
     get active(){return !!play&&play.q.phase!=='off'}}
   return api
 }
})()
