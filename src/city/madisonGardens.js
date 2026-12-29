'use strict'
;(()=>{
const {sin,cos,min,max,abs,sqrt,hypot,PI}=Math,tau=PI*2
// Coordinates in the rotated Madison Square frame. The district supplies
// grade, local geometry helpers and shared materials at each level of detail.
window.MadisonGardenMask=function(x,z){
 if(x< -296||x> -148||z< -2538||z> -2321)return false
 const [u,v]=window.Landmarks.madisonSquare.park.local(x,z)
 return u>=-12&&u<=113&&v>=-269&&v<=-65
}

const cultivar=[0xfff7f1,0xfccfdb,0xf199b6,0xd89bcd,0xb2a7ea,0x96b8ee,0xcadcf9,0xfff8ea,0xf7f6dc,0xe8f2ca]
const spikes=[0xdd8ca9,0xb34a60,0xe9adc2,0xbc89b2,0xf0e9da,0xf5edd2]
const annuals=[0xdd6179,0xb94d61,0xd5a06e,0xd5c4e4,0xeabcd4,0xdf7461,0xe4dfc7,0xcd98cc]
// Local accents from the Conservancy's June 2024 planting notes.
// https://madisonsquarepark.org/community/news/2024/06/summer-blooms-in-madison-square-park/
function flowers(x,z,kind,c,wave){
 if(kind===0&&wave>.84)return [4,wave>.95?0xf3d5bd:0xf8f1d9]
 if(kind<2)return [kind,c]
 if((x-50.55)**2+(z+221.55)**2<17**2&&wave<.47)return [2,0xf2ede8,'silver']
 if((x-58.6)**2+(z+115.8)**2<19**2&&wave<.71)return [5,wave<.32?0xf74389:0xef689d,'gold']
 if((x-104)**2+(z+70)**2<16**2)return [5,wave<.53?0x8245bd:0x7230a0]
 if((x-33)**2+(z+80)**2<16**2)return [5,wave<.49?0xf15c34:0xf79f35]
 return [kind,c]
}
const tables=[[39,-220],[62,-225],[45,-211],[61,-216],[42,-226],[55,-211],[57,-230]]
function borders(ctx){
 const {k,beds,origin,fixed,apron}=ctx
 const garden=window.CityBotanical(k,{name:'Madison',world:true}),laurels=[],rnd=k.rng(1123884)
 function reserved(i,x,z){
   if(z>-110&&z<-91&&x>38&&x<56)return true
   if(z>-116&&z<-75&&x>52&&x<88)return true
   if(x>77&&x<97&&z< -215&&z>-250)return true
   if(window.MadisonBedAccess?.(i,x,z))return true
   if(z< -204&&tables.some(p=>(x-p[0])**2+(z-p[1])**2<1.04))return true
   if(z> -114&&CityGeo.contains(apron,x,z))return true
   for(let j=0;j<fixed.length;j++){
     const q=fixed[j]
     if((x-q[0])**2+(z-q[1])**2<(q[2]+.42)**2)return true
   }
   return false
 }
 const centers=new Map(),corner=k.rng(1357),stages=[]
 for(let i=1;i<beds.length;i++){
   const ring=beds[i]
   if(!ring)continue
   const norm=ring.map(([x,z],j)=>{
     const [X,Z]=ring[(j+1)%ring.length],w=hypot(X-x,Z-z)
     return {x,z,w,dx:(X-x)/w,dz:(Z-z)/w}
   })
   let arc=0,from=0
   for(let j=0;j<norm.length;j++){
     const e=norm[j]
     e.arc=arc;arc+=e.w
     if(j+1<norm.length&&arc-norm[from].arc<38)continue
     const start=from,end=j+1
     stages.push(function plantBorder(){
       for(let q=start;q<end;q++)edge(norm[q])
     })
     from=end
   }
   function edge({x,z,w,dx,dz,arc}){
     // Every bed has clockwise winding. Keep lawn access wide and
     // retain the main green as an open field, with border planting
     // only in pockets nearest the two fountains and select corners.
     for(let band=0;band<2;band++){
       const count=Math.ceil(w/(band?.928:.527))
       for(let j=0;j<count;j++){
         const t=(j+.3+.4*rnd())*w/count,s=arc+t
         const b=x+dx*t,a=z+dz*t
         const arch=.5+.5*sin(.205*s+4*i)+.22*sin(.55*s+.82*i)
         if(i===4&&a< -137&&a> -201&&(arch<.65||band))continue
         if(i===4&&a< -139&&a> -201&&band===0&&arch<.89)continue
         const r=band?1.245+.257*rnd()+.20*arch:.598+.142*rnd()
         const u=b+r*dz,v=a-r*dx
         if(reserved(i,b,a)||reserved(i,u,v)||!CityGeo.contains(ring,u,v))continue
         let clearance=r
         for(let q=0;q<norm.length;q++){
           const e=norm[q]
           const px=u-e.x,pz=v-e.z,l=min(e.w,max(0,e.dx*px+e.dz*pz))
           clearance=min(clearance,sqrt((px-e.dx*l)**2+(pz-e.dz*l)**2))
         }
         if(clearance<(band?.96:.51))continue
         const kind=band?(sin(.29*s+i*2)+.65*sin(.083*s)>.062?0:1):(cos(.62*s+2*i)+rnd()*.53>0?2:3)
         const width=min((clearance-.15)/.725,band?1.39+.44*rnd():.664+.176*rnd())
         const key=Math.floor(u/2)+128*Math.floor(v/2)
         let collision=false
         for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
           const bucket=centers.get(key+du+128*dv)
           if(!bucket)continue
           for(let p of bucket)if((p.x-u)**2+(p.z-v)**2<((band===p.band?.241:.169)*(width+p.w))**2)collision=true
         }
         if(collision)continue
         let here=centers.get(key)
         if(!here)centers.set(key,here=[])
         here.push({x:u,z:v,w:width,band})
         const [X,Z]=origin(u,v)
         const y=(k.height?.(X,Z)??0)+min(0,max(-.173,k.world?.measure?.(X,Z)??-.173))
         const h=band?.92+.34*arch+.401*rnd():(kind===3?.555:.399)+.144*arch+.236*rnd()
         const colors=band?cultivar:kind===2?annuals:spikes
         const c=colors[Math.floor(i*3.51+s*.167+.62*rnd())%colors.length]
         const wave=.5+.35*sin(.813*s+i)+.15*sin(.369*s+1.31*i)
         const [form,bloom,foliage]=flowers(u,v,kind,c,wave)
         const tall=form===5?.87:foliage==='silver'?.72:1
         garden.add(form,X,y,Z,width,h*tall,bloom,{foliage,aspect:.82+.18*rnd(),yaw:rnd()*tau,phase:rnd()*5})
         if(kind===1)laurels.push({x:X,z:Z})
         // The northern entrances lead through a second, taller belt.
         // Keep their public gate axes free even behind the rail ends.
         // https://patch.com/new-york/midtown-nyc/photo-tribute-madison-square-park-pristine-urban-oasis
         if(!band||a> -241||b>=38&&b<=70||i!==1&&i!==2&&i!==10)continue
         const radius=2.56+.61*corner()
         const xx=b+radius*dz,zz=a-radius*dx
         if(reserved(i,xx,zz)||!CityGeo.contains(ring,xx,zz))continue
         if(norm.some(e=>{
           const t=min(e.w,max(0,e.dx*(xx-e.x)+e.dz*(zz-e.z)))
           return (xx-e.x-e.dx*t)**2+(zz-e.z-e.dz*t)**2<3.65
         }))continue
         const [wx,wz]=origin(xx,zz),wy=(k.height?.(wx,wz)??0)-.173
         const size=2.05+.49*corner()
         if(laurels.some(p=>(wx-p.x)**2+(wz-p.z)**2<.867))continue
         laurels.push({x:wx,z:wz})
         garden.add('laurel',wx,wy,wz,size,1.55+.79*corner(),c,{aspect:.92,yaw:corner()*tau,phase:corner()*4})
       }
     }
   }
 }
 // Keep the placement RNG and overlap grid alive across ordered stages.
 // The batch is only published once every segment has contributed.
 stages.push(function finishGarden(){garden.flush()})
 if(k.phases)k.phases(...stages)
 else for(const step of stages)step()
}
window.MadisonGardens=function(ctx){
 const {near,G,B,iron,pine,sign}=ctx
 function planting(){
   if(!near)return
   borders(ctx)
   const S=[-1,1]
   for(let [x,z,a] of [[23,-69.77,-.828],[9,-128,-1.31],[108,-74,.868],[99,-261,-2.241],[-5,-214,-1.26],[111,-204,1.63]]){
     G(x,0,z,a,()=>{
      for(let s of S)B(.935*s,.747,0,.101,1.874,.125,iron)
      B(0,1.37,0,2.326,.568,.139,pine)
      sign(4,0,1.374,.082,2.274,.31)
     })
   }
 }
 return {planting}
}
})()
