'use strict'
// Palm Court. A single shared porcelain-and-silver batch per tray. The
// table reservation is 350 mm wide. All dimensions here are in metres.
;(()=>{
const {PI,sin,cos,hypot,atan2,max,min,abs,floor}=Math
const both=[-1,1],tau=PI*2
function teaSet(T){
 const pos=[],nor=[],colors=[],ids=[],c=new T.Color(),p=new T.Vector3()
 const silver=0xaab1ab,porcelain=0xffeed3,cream=0xffdfa5,gold=0xc29343,teal=0x416266
 function part(g,x,y,z,dye,roll=0,yaw=0){
   const start=pos.length/3,e=new T.Euler(0,yaw,roll,'YXZ')
   const a=g.attributes.position,n=g.attributes.normal
   c.setHex(dye)
   for(let j=0;j<a.count;j++){
     p.fromBufferAttribute(a,j).applyEuler(e);pos.push(p.x+x,p.y+y,p.z+z)
     p.fromBufferAttribute(n,j).applyEuler(e);nor.push(p.x,p.y,p.z)
     const f=.83+.16*p.y+.024*sin(46*x+53*y)
     colors.push(c.r*f,c.g*f,c.b*f)
   }
   if(g.index)for(const i of g.index.array)ids.push(start+i)
   else for(let i=0;i<a.count;i++)ids.push(start+i)
   g.dispose()
 }
 function spin(x,z,rows,color,n=18){
   part(new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n),x,0,z,color)
 }
 function band(x,z,r,y,h,c){spin(x,z,[[r,y],[r,y+h]],c)}
 function ring(x,y,z,r,w,c,v=1,yaw=0){
   part(new T.TorusGeometry(r,w,5,19).scale(1,v,1),x,y,z,c,0,yaw)
 }
 spin(0,0,[[0,.003],[.113,.003],[.135,.011],[.144,.017],[.141,.022],[.133,.021],[.116,.008],[0,.008]],silver,34)
 spin(0,0,[[.138,.022],[.143,.023],[.144,.021]],gold,32)
 for(const d of both){
   ring(d*.148,.03,0,.024,.0041,gold,.815)
   band(d*.135,0,.003,.01,.035,gold)
 }
 // A gilt pot, curved spout with a cut lip, lid knob and green band.
 const x=-.039,z=.033
 spin(x,z,[[.019,.009],[.027,.01],[.032,.018],[.043,.027],[.047,.049],[.044,.063],[.033,.085],[.032,.092],[.027,.094],[.019,.093]],porcelain)
 band(x,z,.033,.088,.006,gold)
 band(x,z,.0477,.045,.012,teal)
 spin(x,z,[[.035,.095],[.033,.1],[.014,.107],[.007,.109],[.003,.11]],porcelain)
 spin(x,z,[[.004,.108],[.009,.116],[.008,.12],[0,.123]],gold,11)
 ring(x-.042,.056,z,.029,.0043,porcelain,1.167)
 const spout=new T.CatmullRomCurve3([new T.Vector3(.033,.039,0),new T.Vector3(.057,.056,0),new T.Vector3(.064,.082,0),new T.Vector3(.079,.097,0)])
 part(new T.TubeGeometry(spout,9,.0067,7,false),x,0,z,porcelain)
 part(new T.CylinderGeometry(.009,.007,.006,9),x+.079,.097,z,gold,-.88)
 // Teacup and saucer, liquid, handle and a spoon. Two small plates of
 // layered petits fours and butter biscuits fill the other half.
 const u=.068,v=.008
 spin(u,v,[[.021,.009],[.039,.014],[.041,.017],[.039,.018],[.016,.012],[0,.012]],porcelain)
 band(u,v,.041,.016,.002,gold)
 spin(u,v,[[.013,.013],[.014,.018],[.023,.026],[.029,.046],[.029,.055],[.027,.055],[.026,.038],[0,.038]],porcelain)
 band(u,v,.0296,.052,.003,gold)
 spin(u,v,[[.026,.048],[0,.048]],0x743718)
 ring(u+.031,.038,v,.0095,.0028,cream,1.15)
 part(new T.BoxGeometry(.073,.0025,.0046),.049,.023,-.039,silver,0,-.174)
 part(new T.SphereGeometry(.009,8,4).scale(1.37,.195,.76),.095,.024,-.032,silver)
 spin(.001,-.072,[[.021,.009],[.042,.012],[.046,.016],[.042,.017],[.024,.014],[0,.014]],porcelain)
 for(const side of both){
   for(const [y,h,dye] of [[.022,.013,0xa36737],[.031,.005,0xffdda1],[.038,.009,0xdd9953],[.044,.004,side===1?0xe0ab8f:0xe4d598]])
     part(new T.BoxGeometry(.029,h,.032),.017*side,y,-.067,dye,0,-.14)
   part(new T.SphereGeometry(.0068,8,5),.016*side,.05,-.067,0x8b2534)
 }
 const g=new T.BufferGeometry()
 for(const [n,b] of [['position',pos],['normal',nor],['color',colors]])g.setAttribute(n,new T.Float32BufferAttribute(b,3))
 g.setIndex(ids);g.computeBoundingSphere()
 return g
}
const fade=(a,b,v)=>{const p=max(0,min(1,(v-a)/(b-a)));return p*p*(3-2*p)}
const clamp=v=>max(0,min(1,v))
function course(points){
 const legs=[]
 let total=0
 for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[X,Z]=points[j],d=hypot(X-x,Z-z)
   if(d<.001)continue
   legs.push({x,z,dx:(X-x)/d,dz:(Z-z)/d,start:total,end:total+d})
   total+=d
 }
 // Extend the tangent at the two doors, but keep all body centres on
 // the measured route. Turn toward the next corridor just before a bend.
 const point=(d,at)=>{
   let i=0
   while(i+1<legs.length&&legs[i].end<d)i++
   const l=legs[i]
   at.x=l.x+(d-l.start)*l.dx;at.z=l.z+(d-l.start)*l.dz
 }
 return {point,total,legs}
}
function arrival(t){
 const e=.87,d=11.5,a=max(0,min(d,t))
 return (a<e?.5*a*a/e:a>d-e?d-e-.5*(d-a)*(d-a)/e:a-.5*e)/(d-e)
}
function waiter(k,site,guest,style,g,m,s){
 const {T}=k,u=s===1?5.05:-5.25
 const tableY=site.Y+.945
 const toWorld=(a,b)=>site.toWorld(...style.toSite(a,b))
 const route=course(style.route(s).map(([a,b])=>toWorld(a,b)))
 const [destX,destZ]=toWorld(u-s*.49,.75)
 const last=route.legs[route.legs.length-1],lastAngle=atan2(last.dx,last.dz)
 const tray=new T.Mesh(g,m)
 tray.name='Palm Court · '+(s===1?'east':'west')+' tea service'
 tray.visible=false;tray.matrixAutoUpdate=false;tray.receiveShadow=true;k.scene.add(tray)
 const o=k.walkers.create(s>0?271289311:7712463,0)
 o.scale=s>0?1.012:.987;o.width=o.scale*.952;o.poise*=.08;o.drape*=.17
 o.fixedFloor=o.enclosed=o.putAway=true
 o.aisle='palmCourtTea';o.look=(o.look|1280)&~512
 o.role='attendant';o.stance=.058*s;o.walkWeight=1;o.stride=1.168
 const tint=new T.Color()
 for(const [i,dye] of [[8,0x25292e],[12,0x242427],[16,0x362d2b],[24,0xedede6]]){
    tint.setHex(dye);o.colors.set([tint.r,tint.g,tint.b],i)
 }
 o.colors[11]=13
 const carry=o.tray={model:tray,dx:0,dz:0,x:0,y:0,z:0,give:0,bend:0,lift:0,free:0}
 const eat=[]
 for(const a of (s<0?[0,1.12,-1.12,2.16,-2.16]:[0,-1.12,2.16])){
   const [x,z]=toWorld(u+s*.984*cos(a),.75+.984*sin(a))
   const [X,Z]=toWorld(u,.75)
   const j=eat.length,n=2114726+s*678549+j*162871
   const w=guest({n,x,z,a:atan2(X-x,Z-z),role:'diner',seat:.471,ground:tableY,dining:true,
     talk:true,lookTo:(j%2?.23:-.273)*s})
   w.putAway=w.fixedFloor=w.enclosed=true
   w.pairPhase=j*2.74+s*.712;w.aisle='palmCourtGuests';w.look|=256
   eat.push(w)
 }
 const left={},right={}
 function sample(t){
   const lap=t/36.7,serve=floor(lap)%2===0,phase=(lap-floor(lap))*36.7
   const p=arrival(phase),b=arrival(phase-17.46)
   const fraction=p-b,d=route.total*fraction
   route.point(d,o)
   route.point(d-.309,left);route.point(d+.351,right)
   const spin=fade(15.836,17.356,phase)-fade(32.11,34.086,phase)
   const heading=atan2(right.x-left.x,right.z-left.z)
   const entry=route.legs.at(-2)
   const startTurn=atan2(entry.dx,entry.dz)
   const lastTurn=atan2(sin(lastAngle-startTurn),cos(lastAngle-startTurn))
   const theta=(d<route.total-1.141?heading:startTurn+lastTurn*fade(route.total-1.14,route.total-.026,d))+s*spin*PI
   o.dir=theta
   o.platform=tableY-k.height(o.x,o.z)
   o.walkWeight=fade(0,.61,phase)-fade(10.645,11.5,phase)+fade(17.46,18.07,phase)-fade(28.105,28.96,phase)
   o.pace=o.walkWeight*route.total/10.63
   const pivot=4*spin*(1-spin)
   o.walkWeight+=.367*pivot
   o.gait=(route.total*(p+b)/o.stride+.113+1.334*spin)%1
   // A return trip collects this same tray. The china transfers at the
   // horizontal tabletop, with the fingers free before either walk starts.
   const approach=fade(11.865,13.402,phase),back=fade(13.98,15.53,phase)
   const release=fade(13.381,13.997,phase)
   const carried=serve?1-release:release
   const bend=approach-back,rest=clamp(serve?approach:1-back)
   const breath=sin(.77*t+.661*s)
   const reach=.367+.006*breath*(1-rest)+.263*rest
   carry.lift=carried;carry.bend=bend;carry.give=rest
   carry.grip=clamp(max(carried,bend))
   carry.dx=sin(theta);carry.dz=cos(theta)
   carry.x=o.x+carry.dx*(.367+.263*bend+.006*breath*(1-bend))
   carry.z=o.z+carry.dz*(.367+.263*bend+.006*breath*(1-bend))
   carry.y=tableY+.764+(1-bend)*(.303+.007*breath)
   carry.angle=theta;carry.phase=phase
   if(rest>=.999999){tray.position.set(destX,tableY+.764,destZ);tray.rotation.y=lastAngle}
   else{
      tray.position.set(o.x+carry.dx*reach,tableY+.764+(1-rest)*(.303+.007*breath),o.z+carry.dz*reach)
      tray.rotation.y=theta
   }
   tray.updateMatrix()
   tray.visible=true
   return o
 }
 return {s,t:sample,o,tableY,route,tray,eat,destX,destZ}
}
window.CityTeaService=function(k,guest){
 const style=window.PlazaPalmCourt
 const site=k.world?.marks?.places.find(o=>o.name==='plaza')
 if(!site||!style?.route||!style?.toSite)return
 const {T}=k,anchor=site.toWorld(...style.toSite(0,0))
 let g,m,team
 function open(){
   g=teaSet(T)
   m=new T.MeshStandardMaterial({vertexColors:true,metalness:.23,roughness:.34,side:T.DoubleSide})
   m.name='Palm Court · china and gilt';k.inMotion?.(m)
   team=both.map(s=>waiter(k,site,guest,style,g,m,s))
 }
 function collect(t,offer,stats){
   if(team)for(const a of team)a.tray.visible=false
   if(site.current!==0||!site.group?.visible||abs(k.eye.x-anchor[0])>37||abs(k.eye.z-anchor[1])>37||
       abs(k.eye.y-site.Y-2.6)>5.612)return
   if(!team)open()
   for(const a of team){
     const server=a.t(t+(a.s>0?31.144:8.886))
     offer(server)
     for(const q of a.eat){stats.seated++;stats.tables++;offer(q)}
   }
 }
 function dispose(){
   if(team)for(const a of team)a.tray.removeFromParent()
   g?.dispose();m?.dispose()
 }
 return {collect,dispose,get team(){return team}}
}
})()
