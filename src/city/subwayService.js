// The Nassau Street Line. One detailed R160-style car and one cheap
// seven-car mesh travel in train space. Neither station owns the train.
// The city only clips the sidewalk at the open Bowery stair.
;(()=>{
'use strict'
const {abs,cos,sin,max,min,PI}=Math
const sat=x=>min(1,max(0,x)),ramp=x=>(x=sat(x),x*x*(3-2*x))
function opening(site){
   const [x0,x1,z0,z1]=site.p.portalCut
   const ox=site.b.x,oz=site.b.z,c=cos(site.b.ry),s=sin(site.b.ry)
   // Four local half-planes represented in world space. Keep the other
   // side of each boundary exactly once, even for district-sized faces.
   const planes=[[c,-s,x0],[-c,s,-x1],[s,c,z0],[-s,-c,-z1]]
   const cx=ox+(x0+x1)*.5*c+(z0+z1)*.5*s,cz=oz-(x0+x1)*.5*s+(z0+z1)*.5*c
   const xLow=cx-4.16,xHigh=cx+4.16,zLow=cz-2.14,zHigh=cz+2.14
   const blend=(a,b,f)=>[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
   function cut(poly,emit){
      if(!poly.length)return
      let l=true,r=true,u=true,d=true
      for(const [x,z] of poly){
         if(x>xLow)l=false
         if(x<xHigh)r=false
         if(z>zLow)u=false
         if(z<zHigh)d=false
      }
      if(l||r||u||d){emit(poly);return}
      let q=poly
      for(const [nx,nz,k] of planes){
         let a=q[q.length-1],da=(a[0]-ox)*nx+(a[1]-oz)*nz-k
         const inside=[],outside=[]
         for(const b of q){
            const db=(b[0]-ox)*nx+(b[1]-oz)*nz-k
            if((da<0)!==(db<0)){
               const w=blend(a,b,da/(da-db))
               inside.push(w);outside.push(w)
            }
            ;(db<0?outside:inside).push(b)
            a=b;da=db
         }
         if(outside.length>2)emit(outside)
         if(inside.length<3)return
         q=inside
      }
   }
   function edge(a,b,emit){
      let first=0,last=1
      for(const [nx,nz,k] of planes){
         const da=(a[0]-ox)*nx+(a[1]-oz)*nz-k,db=(b[0]-ox)*nx+(b[1]-oz)*nz-k
         if(da<=0&&db<=0){emit(a,b);return}
         if(da<0)first=max(first,da/(da-db))
         else if(db<0)last=min(last,da/(da-db))
      }
      if(last<=first){emit(a,b);return}
      if(first>0)emit(a,blend(a,b,first))
      if(last<1)emit(blend(a,b,last),b)
   }
   return {cut,edge,append(){}}
}
// The train winds between stations below the street mesh. The windows
// see a short lined tunnel. Structural piers, live cables and signal
// lamps move past in track metres supplied by the motion integrator.
function lining(T,phase,seal){
   const mat=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,transparent:true})
   mat.name='Chrystie Street · tunnel lining'
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>'j-line-lining-1'
   mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{jDistance:phase,jAmount:seal})
      s.vertexShader='varying vec3 jPosition;varying vec3 jRay;\n'+s.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n jPosition=position;jRay=position-(transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz));')
      s.fragmentShader='uniform float jDistance;uniform float jAmount;varying vec3 jPosition;varying vec3 jRay;\n'+s.fragmentShader.replace('#include <color_fragment>',`
         // Keep the opaque lining inside the platform clearance envelope.
         // Intersect the eye ray with the more distant cable wall.
         vec3 p=jPosition+jRay*(1.34/max(.22,abs(jRay.z)));
         float s=p.x+jDistance+(p.z>0.?7.54:.0);
         float y=p.y+1.3;
         float u=mod(s+2.29,4.58)-2.29;
         float bay=floor((s+2.29)/4.58);
         vec2 cell=floor(vec2(s*5.6,y*7.61));
         float salts=fract(sin(dot(cell,vec2(81.21,17.32)))*1281.4);
         float sky=fract(sin(bay*135.14)*7482.1);
         float lamp=mod(s+20.61,27.48)-13.74;
         float endWall=1.-smoothstep(9.14,12.81,abs(p.x));
         float glow=1./(1.+.73*lamp*lamp+1.83*(y-1.99)*(y-1.99));
         float grime=.41+.268*sky+.16*salts+.12*cos(5.*s+1.47*p.y);
         float brick=1.-step(.045,fract(y*4.9));
         float beam=1.-smoothstep(.11,.159,abs(u));
         float edge=1.-smoothstep(.006,.045,abs(u+.091));
         float wires=step(.438,y)*step(y,1.328)*(1.-smoothstep(.016,.04,abs(mod(y+.04*cos(u*1.31),.125)-.0625)));
         vec3 wall=vec3(.133,.117,.114)*grime*(1.-.285*brick);
         wall=mix(wall,vec3(.091,.094,.082)*(.63+2.1*edge),beam);
         wall=mix(wall,vec3(.028,.029,.027),wires);
         float tube=(1.-smoothstep(.038,.096,abs(lamp)))*(1.-smoothstep(.27,.32,abs(y-1.99)));
         float marker=(1.-smoothstep(.075,.109,abs(u)))*(1.-smoothstep(.072,.096,abs(y-1.488)))*step(.972,sky);
         wall*=.119+1.69*glow;
         wall+=glow*vec3(.136,.135,.105)+tube*vec3(2.19,2.32,1.95);
         wall+=marker*vec3(.087,.784,.398);
         diffuseColor=vec4(mix(vec3(.008,.008,.009),wall,endWall),smoothstep(.015,.868,jAmount));
      `)
   }
   const mesh=new T.Mesh(new T.BoxGeometry(25.46,4.12,3.36),mat)
   mesh.name='Nassau Street Line · interstation'
   mesh.position.set(0,1.3,1.524)
   mesh.renderOrder=-18
   return mesh
}
window.CitySubwayService=function(k,marks){
   const {T}=k,sites={subway:marks.station,bowery:marks.bowery}
   const coords={subway:[18,4.88,4.127,72.04],bowery:[0,0,2.887,84.35]}
   const vector=()=>({value:new T.Vector4()})
   const stations={subway:vector(),bowery:vector()}
   const frames={}
   for(const id of ['subway','bowery']){
      const site=sites[id],[x,z,side,ends]=coords[id]
      const [cx,cz]=site.toWorld(x,z)
      const y=site.Y+site.p.platformY+.014
      for(const from of ['subway','bowery']){
         const dir=from==='subway'?1:-1
         const a=site.b.ry+(dir<0?PI:0),c=cos(a),s=sin(a)
         frames[id+from]={id,from,site,dir,a,c,s,cx,cz,ends,y,
            x:cx+c*9.16+s*side,z:cz-s*9.16+c*side}
      }
   }
   const doors={value:0},sealed={value:0},reverse={value:0},station={value:0},metres={value:0}
   const u={doors,sealed,reverse,station,axis:{value:new T.Vector3()},origin:{value:new T.Vector3()},ends:{value:72}}
   let body=null,upload=null,assembly=null,tube=null,leaves=[]
   // The arriving car and the train on the opposite side of the island
   // share buffers and sheets. Only their uniforms and transforms differ.
   let other=null,waiting=null,tailTime=null
   const second={doors:{value:1},reverse:{value:0},station:{value:0},sealed:{value:0},ends:{value:72},
      axis:{value:new T.Vector3()},origin:{value:new T.Vector3()}}
   const standing={pose:{},d:0,id:'',from:'',doors:0,sealed:0,phase:0}
   const mirrorLeaves=[]
   let current=null,ride=false,origin=null,alarm=null,lastTick=-1,rate=0
   const record={pose:{},d:0,id:'',from:'',doors:0,sealed:0,phase:0}
   // Local X is measured from the centre of car four, in the direction
   // of service. The opposite train uses the same pair turned through π.
   function cabins(q,uniforms){
      const pair=new T.Group()
      const rear=window.CitySubwayCar(q,{...uniforms,car:3})
      rear.position.x=-18.32
      pair.add(window.CitySubwayCar(q,uniforms),rear)
      return pair
   }
   function warm(){
      if(body||upload)return
      if(!assembly){
         const q=makeKit(T,new T.Scene(),[])
         q.eco=k.eco
         const owner=assembly={q,room:null}
         owner.job=q.stageGroup('J · Canal Street – Bowery',()=>{
            const stock=owner.stock=window.CitySubwayStock(q,u)
            window.CitySubwayCar.prepare?.(q,q.phases)
            q.phases(function cabin(){
               owner.room=cabins(q,stock)
            })
         })
      }
      const job=assembly
      k.phases(function buildJ(){
         if(body||upload||assembly!==job)return
         const root=job.job.step()
         if(!root){k.phases(buildJ);return}
         assembly=null
         other=new T.Group()
         other.name='Nassau Street · opposite service'
         const m=job.stock.m,trim=m.clone()
         trim.customProgramCacheKey=m.customProgramCacheKey
         trim.onBeforeCompile=s=>{
            m.onBeforeCompile(s)
            Object.assign(s.uniforms,{stOrigin:second.origin,stAxis:second.axis,
               stReverse:second.reverse,stDoors:second.doors,stEnds:second.ends})
         }
         for(const mesh of root.children)if(mesh.material===m)other.add(new T.Mesh(mesh.geometry,trim))
         const saloon=cabins(job.q,second)
         saloon.traverse(o=>{if(o.userData.leaf)mirrorLeaves.push(o)})
         other.add(saloon)
         other.visible=false
         root.add(job.room)
         job.room.traverse(o=>{if(o.userData.leaf)leaves.push(o)})
         tube=lining(T,metres,sealed)
         root.add(tube)
         root.visible=false
         upload=root
         const show=()=>{
            if(upload!==root)return
            body=root;upload=null
            k.scene.add(body);k.scene.add(other)
         }
         if(k.prepare?.swap)k.prepare.swap(root,show,()=>upload===root)
         else show()
      })
   }
   function platform(id,from=id){return frames[id+from]||null}
   function ready(id){
      const o=sites[id]
      return !!(o&&body&&o.current===0&&o.group&&o.group.visible&&o.group===o.cache.get(0))
   }
   function hide(){
      waiting=null;tailTime=null
      if(other)other.visible=false
      if(current){
         stations[current.id].value.set(0,0,0,0)
         if(body)body.visible=false
         current=null
      }
      return null
   }
   function opposite(id,from,phase){
      const base=platform(id,from)
      const p=standing.pose,closed=ramp((phase-46)/1.74),s=max(0,phase-50)
      const d=.35*s*s
      if(d>base.ends+74){
         waiting=null;tailTime=null;other.visible=false
         return
      }
      if(p.id!==id||p.from!==from){
         Object.assign(p,base)
         second.axis.value.set(p.c,0,-p.s)
         second.origin.value.set(p.cx,p.y,p.cz)
         second.ends.value=p.ends
         second.reverse.value=from==='bowery'?1:0
      }
      p.x=base.x+d*base.c;p.z=base.z-d*base.s
      second.station.value=d<.45?(id==='subway'?0:2):from==='subway'?1:3
      second.doors.value=1-closed
      for(const leaf of mirrorLeaves)leaf.position.x=.68*(1-closed)*leaf.userData.leaf
      other.position.set(p.x,p.y,p.z);other.rotation.y=p.a
      other.visible=true;other.updateMatrixWorld(true)
      standing.id=id;standing.from=from;standing.d=d
      standing.phase=phase;standing.doors=1-closed
      waiting=standing
   }
   // All displacement, the passenger path and the sliding leaves share
   // this exact transform. A switch during travel takes place while the
   // tunnel is opaque, including when the next tile is still streaming.
   function place(id,d,open,veil,t,distance,phase){
      if(!body)return null
      const from=origin||id,base=platform(id,from)
      if(!base)return null
      if(current&&id!==current.id)stations[current.id].value.set(0,0,0,0)
      const pose=record.pose
      if(pose.id!==id||pose.from!==from){
         Object.assign(pose,base)
         u.axis.value.set(base.c,0,-base.s)
         u.origin.value.set(base.cx,base.y,base.cz)
         u.ends.value=base.ends
         reverse.value=from==='bowery'?1:0
      }
      pose.x=base.x+d*base.c
      pose.z=base.z-d*base.s
      const active=phase??(open>.5?26:52)
      const gap=sat(open)
      const under=sat(veil)
      doors.value=gap
      sealed.value=under
      metres.value=distance??abs(d)
      station.value=abs(d)<.45?(id==='subway'?0:2):from==='subway'?1:3
      if(ride&&id!==from){
         tailTime=null
         opposite(id,id,26)
      }else if(tailTime!=null&&id===tailTime.id)opposite(id,tailTime.from,41.75+max(0,t-tailTime.t))
      else if(waiting){
         waiting=null;tailTime=null;other.visible=false
      }
      const lit=waiting&&base.dir<0?waiting:record
      stations[id].value.set(lit===record?base.dir:1,lit===record?d:lit.d,lit===record?gap:lit.doors,lit===record?active:lit.phase)
      tube.visible=under>.014
      for(const leaf of leaves)leaf.position.x=.68*gap*leaf.userData.leaf
      body.position.set(pose.x,pose.y,pose.z)
      body.rotation.y=pose.a
      body.visible=true
      body.updateMatrixWorld(true)
      record.id=id;record.from=from;record.d=d
      record.doors=gap;record.sealed=under;record.phase=active
      lastTick=t
      current=record
      return pose
   }
   const serviceIds=['subway','bowery']
   function nearby(){
      const p=k.eye
      if(k.flying||!p)return null
      for(const id of serviceIds){
         const o=sites[id]
         if(p.y>o.Y-1.86||abs(p.x-o.b.x)>113||abs(p.z-o.b.z)>113||!ready(id))continue
         return id
      }
      return null
   }
   function summon(id){
      if(!sites[id]||ride)return
      alarm=id;lastTick=-1
   }
   function at(t=k.time.value){
      if(ride)return current
      if(!body)return null
      if(t===lastTick&&current&&!alarm)return current
      const id=nearby()
      if(!id){
         origin=null;lastTick=-1
         return hide()
      }
      if(!current||current.id!==id||alarm===id||lastTick>t){
         origin=id;tailTime=null
         // The direct station links should give a player the whole
         // boarding window, even if the opening screen took a minute.
         rate=t-(alarm===id?25.1:14.7)
         if(!k.coveredTransit||alarm!==id)alarm=null
      }
      let phase=t-rate
      // An alighted traveler watches the arriving set pull off before the
      // next train approaches on the island's other face.
      if(phase>=72){
         origin=id;phase=phase%72;rate=t-phase
      }
      const a=min(22,max(0,phase-50))-min(22,max(0,22-phase))
      const d=.35*a*abs(a),open=ramp((phase-23)/1.45)-ramp((phase-46)/1.74)
      place(id,d,open,0,t,d,phase)
      return current
   }
   function begin(from,t,car=4){
      const q=at(t)
      if(ride||!q||q.id!==from||q.from!==from||q.phase<24.45||q.phase>=44.35||q.doors<.999)return false
      tube.position.x=car===3?-18.32:0
      origin=from;ride=true;alarm=null
      return true
   }
   function release(t,cancel=false){
      if(!ride)return
      ride=false;lastTick=-1
      if(cancel||!current){
         origin=null;hide()
      }else{
         const {id,from}=current
         tailTime={id,from,t}
         origin=id;rate=t-25.1
         place(id,0,1,0,t,0,25.1)
      }
   }
   return {warm,ready,here:id=>stations[id],platform,at,place,begin,release,summon,
      opening:opening(sites.bowery),
      get active(){return ride},
      get model(){return body},
      get current(){return current},get secondary(){return waiting}}
}
})()
