// Public SUMMIT floors. Coordinates share One Vanderbilt's lobby frame.
// The visibility paths and the stairs use a common authored plate. See
// research/vanderbilt.md for the official access map and photo sources.
;(()=>{
'use strict'
const {PI,abs,min,max,round,ceil,sin,cos,hypot,atan2}=Math,S=[-1,1],Q=PI/2,tau=2*PI
const white=0xf0f3f0,pearl=0xc6ccc9,silver=0x939fa1,chrome=0xd7dbdb,steel=0x646967,
   joint=0x283336,ink=0x101314,onyx=0x222522,warm=0xffdda4,light=0xeafaff,blue=0xaccfe6
const W=-22.627,E=21.015,N=-19.854,B=18.507,WX=-16.54,NX=5.804,SX=11.582,
      WZ=-14.441,EZ=-16.248,SZ=15.239,U=-14.31,V=18.617,A=-9.703,Z=9.178
const levels=[319.4,326.136,332.72],TH=368.808,top=levels[2],L0=levels[0],L1=levels[1]
const pods=[-8.346,-4.252],pz=11.812,rides=pods.map(x=>({x,z:pz,y:top,call:null,doors:0}))
const col=[[-18.104,12.742],[15.374,12.742]]
const ledges=[-9.074,-4.894],platform=-24.664
const flights={west:14.578,east:18.617,mid:16.598,base:-9.779,turn:-2.929,back:-1.009,n:21}
const lozenge=(x,z)=>x>flights.west&&x<flights.east&&z>flights.base&&z<flights.back
const inPlate=(x,z,r=0)=>x>W+r&&x<E-r&&z>N+r&&z<B-r&&!(x<WX+r&&z<WZ+r)&&
   !(x>NX-r&&z<EZ+r)&&!(x>SX-r&&z>SZ-r)
const inside=(x,z,u,v,w,d)=>x>u&&x<w&&z>v&&z<d
const which=y=>y>(top+L1)*.5?2:y>(L0+L1)*.5?1:0
const slide=x=>max(0,min(1,x))
function stair(x,z,feet){
   const {base,turn,mid}=flights
   const t=slide((z-base)/(turn-base)),q=(x>mid?t:2-t)*.5
   const a=L0+q*(L1-L0),b=L1+q*(top-L1)
   return abs(feet-a)<=abs(feet-b)?a:b
}
// The glazed east side rises alongside the Chrysler Building. The stair
// and accessible lift remain available beside the moving escalator.
const transit={x:19.785,from:-8.662,to:4.811,speed:.692,n:41}
const transitPitch=z=>L0+(L1-L0)*slide((z-transit.from)/(transit.to-transit.from))
function init(k,P){
   if(k.preview||!k.shared||k.shared.summitSteps)return
   k.shared.summitSteps=true
   const c=cos(P.A),s=sin(P.A),t=transit
   ;(k.escalators||=[]).push(function summitSteps(x,z,eye,dt,translate){
      const h=eye-P.Y-1.655
      if(h<L0-.136||h>L1+.167)return false
      const a=x-P.X,b=z-P.Z,u=a*c-b*s,v=a*s+b*c
      if(abs(u-t.x)>.742||v<t.from-.111||v>t.to+.187||abs(transitPitch(v)-h)>.354)return false
      const d=min(.116,dt)*t.speed
      translate(s*d,c*d)
      return true
   })
}
function glazedSteps({kit,pane,label}){
   const {B,F,panel,R,instances}=kit(10),{x,from,to,n}=transit,run=to-from,step=run/n,h=(L1-L0)/n
   const treads=[],u=(L0+L1)*.5,v=(from+to)*.5
   for(let i=0;i<n;i++){
      const z=from+(i+.5)*step
      treads.push([x,transitPitch(z),z,0])
   }
   instances('SUMMIT · east escalator',treads,({B})=>{
      B(0,-h*.581,0,1.599,h*1.159,step,0x454f53,24)
      B(0,.007,-step*.5+.014,1.557,.014,.017,0xe1ba63,25)
      for(let t of S)B(t*.778,.008,0,.033,.016,step,0xc6b280,25)
   })
   const a=Math.atan2(L0-L1,run),length=hypot(L1-L0,run)
   B(x,u-.348,v,1.891,.389,length,0x27333a,2,0,a)
   for(let s of S){
      const q=x+.895*s
      B(q,u+.471,v,.133,1.227,length+.167,0x67747d,2,0,a)
      B(q,u+.111,v,.247,.257,length+.167,joint,2,0,a)
      B(q,u+.98,v,.159,.074,length+.047,light,4,0,a)
      R(q,L0+1.096,from,q,L1+1.096,to,.071,ink,6,9)
      for(let [z,y,t] of [[from,L0,-1],[to,L1,1]]){
         B(q,y+.498,z+t*.229,.165,1.107,.511,silver,2)
         R(q,y+1.096,z,q,y+1.096,z+t*.437,.071,ink,6,9)
         let p=a=>[q,y+.591+.505*cos(a),z+t*(.437+.502*sin(a))]
         for(let j=0;j<12;j++){
            const a=j*PI/12,b=a+PI/12
            R(...p(a),...p(b),.073,ink,6,8)
            F(p(a),p(b),[q,y+.591,z+t*.439],null,silver,2)
         }
         B(q,y+.202,z+t*.849,.131,.276,.172,onyx,6)
         B(q,y+.218,z+t*.953,.077,.104,.052,t===1?0xe94a37:0x61ef98,4)
      }
   }
   for(let [z,y,t] of [[from,L0,-1],[to,L1,1]]){
      B(x,y+.013,z+t*.714,1.604,.039,1.428,joint,6)
      B(x,y+.036,z+t*.153,1.636,.113,.339,steel,2)
      B(x,y+.103,z+t*.169,1.477,.023,.034,0xe6c36a,3)
   }
   B(x,L0+3.075,to+.172,2.289,6.126,.174,0x1d2932,6)
   panel(x,L0+2.126,to+.278,2.021,.281,label(0))
   pane(10,x,L1+.592,from-.059,2.201,1.143)
   B(x,L1+1.171,from-.062,2.211,.071,.067,silver,2)
   B(x,L1+.121,from-.047,2.222,.159,.139,steel,2)
   B(x,L0+3.241,from-.462,2.106,.417,.131,ink,6)
   panel(x,L0+3.239,from-.545,1.934,.256,label(8),PI)
   for(let s of S)B(x+s*.907,L0+4.816,from-.476,.034,2.998,.043,silver,2)
}

// The west and south sides of Après are open to the sky. The outside
// glazed lifts also keep rain out along their full travel. Read only
// the architectural plate here so a survey cannot call an elevator.
function rainRoof(x,z){
   if(abs(x)>42||abs(z)>39)return null
   if(x<W&&x>=platform-.1&&ledges.some(a=>abs(z-a)<1.808))return L1+3.309
   if(!inPlate(x,z,-.093))return L0-17
   if(x> -10.476&&x< -2.129&&z>9.111&&z<13.891)return TH+3.514
   if(x> -15.67&&z<9.162&&z> -13.347)return TH+4.97
   if(x> -16.614&&z< -9.691)return top+4.937
   if(x> -1.622&&z<15.212)return top+4.816
   return top
}
function walk(x,z,h){
   const feet=h-1.655
   if(feet>top+2.102){
      const i=pods.findIndex(a=>abs(x-a)<2.134&&abs(z-pz)<2.083)
      if(i<0)return null
      const car=rides[i]
      if(!car.call)car.y=TH
      return car.y
   }
   if(x<platform-.05||x>E+.037||z<N-.11||z>B+.09)return null
   if(lozenge(x,z))return stair(x,z,feet)
   const f=which(feet)
   if(f<2&&x>V&&z>=transit.from&&z<=transit.to)return transitPitch(z)
   if(f===1&&x<W&&ledges.some(a=>abs(a-z)<1.782))return L1
   if(!inPlate(x,z,-.016))return null
   return levels[f]
}
function block(x,z,h){
   const feet=h-1.655,f=which(feet)
   if(feet>top+2.102){
      for(const c of rides)if(abs(x-c.x)<1.557&&abs(z-c.z)<1.321)return false
      return true
   }
   if(f===1&&x<W+.36&&ledges.some(a=>abs(a-z)<1.518))return x<platform+.164
   if(!inPlate(x,z,.164))return true
   if(lozenge(x,z)){
      const {west,east,mid,base,turn,back}=flights
      if(x<west+.164||x>east-.17||z>back-.171)return true
      if(z<turn+.133&&abs(x-mid)<.136)return true
      return abs(stair(x,z,feet)-feet)>.628
   }
   if(z<A){
      if(x>5.985&&z< -12.613)return true
      if(x>WX&&x<NX&&abs(z+13.352)<.218&&x> -14.516&&x<4.536)return true
      if(z< -12.481&&abs(x-WX)<.168)return true
      if(z< -12.151&&abs(x-NX)<.169)return true
      if(f===2&&z< -13.181&&window.VanderbiltApres?.block(x,z))return true
      return false
   }
   if(z>Z){
      if(f===2)return !!window.VanderbiltApres?.block(x,z)
      if(f===1&&x> -13.923&&x<9.997&&z>10.857)return true
      if(f===1)for(const [a,t] of col)if(hypot(x-a,z-t)<1.349)return true
      return false
   }
   if(x<U){
      if(f===2)return !!window.VanderbiltApres?.block(x,z)
      if(f===0&&inside(x,z,-20.931,-6.492,-16.418,4.558))return true
      if(f===1&&abs(x+16.566)<.173&&z<3.871)return true
      if(f===1&&abs(x+16.967)<.512&&abs(z+3.286)<5.537)return true
      if(f===1&&abs(z-3.844)<.168&&x> -16.632)return true
      if(abs(z-(f===0?6.984:5.061))<.168&&x< -16.822)return true
      return false
   }
   if(x>V){
      if(f===0&&abs(z-transit.to-.204)<.179)return true
      if(f===1&&abs(z-transit.from+.092)<.149)return true
      return f<2&&z>transit.from-.97&&z<transit.to+1.015&&abs(x-transit.x)>.719
   }
   if(f===0){
      // Light tunnel. Two parallel halves turn around a single curved core.
      if(x>12.114){
         const d=hypot(x-12.114,z-4.802)
         return d<1.691||d>4.019
      }
      if(x>3.213&&z>.764&&z<3.131)return false
      if(x>6.048&&z>6.492&&z<8.809)return false
      return !(x>6.048&&x<8.285&&z>7.176)
   }
   if(f===1){
      if(z>1.844&&z<3.713&&x<18.225)return false
      if(z>2.451&&x>15.689&&x<18.226)return false
   }
   return true
}
const ordinal={91:'91st',92:'92nd',93:'93rd'}
const title={91:'Air · Transcendence',92:'Air · Levitation',93:'Après terrace'}
function lifts(local){
   const name='SUMMIT One Vanderbilt',calls=[]
   function add(a,b,from,to,bank,duration,landingLabel){
      const q=local(...a),dest=local(...b)
      calls.push({...q,r:1.287,bank,building:name,cabin:'summit',fromFloor:from,toFloor:to,
         name:to===-1?'B1 · SUMMIT Store':ordinal[to]+' floor · '+title[to],
         landingLabel:landingLabel||(from===-1?'B1 · Rise':ordinal[from]+' floor · '+title[from]),
         deckLabel:from===-1?'B1 · Rise':ordinal[from]+' floor · '+title[from],
         duration,to:dest})
   }
   const entry=[4.784,2.625,-5.882,PI,.024,67],returning=[5.833,2.648,-5.882,.065,.02,68]
   const arrival=[4.784,1.958,L0,Q,.042,69],second=[4.784,2.666,L1,PI,0,68]
   add(entry,arrival,-1,91,null,8.835)
   add(arrival,returning,91,-1,null,8.835)
   add(second,returning,92,-1,null,8.835,'92nd floor · Exit corridor')
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
      const q=f=>[2.441,-10.948,levels[f],-Q,.042,67]
      add(q(i),q(j),91+i,91+j,'SUMMIT',3.662+1.131*abs(i-j))
   }
   for(const c of rides)for(let up of [true,false]){
      const y=up?top:TH,H=up?TH:top
      const call={...local(c.x,c.z,y,PI,-.129,74),r:1.404,building:name,name:up?'Ascent':'Ascent to terrace',
         fromFloor:up?93:105,toFloor:up?105:93,landingLabel:up?'93rd floor · Ascent':'Ascent · 1,210 ft',
         deckLabel:up?'93rd floor · Terrace':'Ascent · 1,210 ft',
         openAir:true,glassCabin:true,turns:0,duration:9.829,
         to:local(c.x,c.z,H,PI,up?-.217:-.089,74),
         progress(t){
            c.call=call;c.y=y+t*(H-y);c.doors=up?min(1,t*29):min(1,(1-t)*29)
         },
         leave(arrived){
            if(c.call!==call)return
            c.y=arrived?H:y;c.doors=c.y===TH?1:0;c.call=null
         }}
      calls.push(call)
   }
   return calls
}
function prepareView(rows,x,y,z){
   const show=y>202
   const near=show&&y>295&&y<387&&x> -36&&x<33&&abs(z)<32,mid=near&&y>311&&y<345
   const air=mid&&(z> -2.4||x< -12.4||y>330)
   for(const o of rows[5])o.visible=show
   for(const o of rows[14])o.visible=!show
   for(const o of rows[6])o.visible=air||show&&!near
   for(const o of rows[7])o.visible=mid&&x< -8.72
   for(const o of rows[8])o.visible=mid&&z< -4.4&&y<327.388
   for(const o of rows[9])o.visible=mid&&z< -4.4&&y>325.211
   for(const o of rows[10])o.visible=mid
   for(const o of rows[11])o.visible=show&&(y>328||!near)
   for(let i=0;i<2;i++){
      const c=rides[i],o=rows[12+i]
      if(!c.call&&y<top+2.984&&c.y>top+1.084&&abs(x-c.x)<3.044&&z>8.321&&z<16.71){
         c.y=top;c.doors=0
      }
      for(const m of o){
         m.visible=show
         if(!show)continue
         m.userData.ascentOrigin??=m.position.y
         const h=m.userData.ascentOrigin+c.y-top
         if(abs(m.position.y-h)>.00001){m.position.y=h;m.updateMatrix()}
      }
   }
   window.VanderbiltAir?.prepareView?.(rows,x,y,z)
}
const D=window.VanderbiltSummit={walk,block,levels,init,transit,top,TH,pods,pz,rides,lifts,prepareView,build,flights,rainRoof,
    W,E,N,B,WX,NX,SX,WZ,EZ,SZ,U,V,A,Z,col,ledges,platform,
    white,pearl,silver,chrome,steel,joint,ink,onyx,warm,light,blue}


function lettering(k){
   return k.tex(1024,512,c=>{
      c.textAlign='center';c.textBaseline='middle';c.font='bold 51px Arial'
      const line=(j,t,light=false)=>{
         const x=(j%2)*512,y=(j>>1)*64
         c.fillStyle=light?'#e6e8eb':'#11171b';c.fillRect(x,y,512,64)
         c.fillStyle=light?'#12191c':'#fcfcf6';c.fillText(t,x+256,y+34,469)
      }
      for(let [j,t] of ['S U M M I T','R I S E','AIR   •   REFLECT','A F F I N I T Y','L E V I T A T I O N','U N I T Y','APRÈS','BOUTIQUE',
         '←   LEVEL 92','←   LEVEL 93','EXIT   →','TERRACE','ELEVATORS','A S C E N T','CAFÉ  &  LOUNGE','EXIT  •  B1'].entries())line(j,t,j===0)
   },true)
}
function label(j){return [(j%2)*512+2,(j>>1)*64+2,508,60,10]}
function build(k,b,set){
   const Air=window.VanderbiltAir,After=window.VanderbiltApres
   if(!Air||!After)return
   const {T}=k,phase=k.phases||((f)=>f()),kits=[]
   const geo=new T.PlaneGeometry(),m=new T.Matrix4(),e=new T.Euler(),v=new T.Vector3()
   function kit(id){
      return kits[id]||=window.PlazaLobby.kit(k,b,set,id,set.skyText,Air.finish)
   }
   function pane(id,x,y,z,w,h,a=0,r=0){
      m.makeRotationFromEuler(e.set(r,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z)
      k.add(geo,Air.glass(k,set,id),m)
   }
   function tile(id,x,z,X,T,y,c=white,u=1){
      if(x>=X||z>=T)return
      kit(id).F([x,y,z],[x,y,T],[X,y,T],[X,y,z],c,u)
   }
   const d={k,b,set,D,phase,kit,pane,tile,label}
   phase(function skyProbe(){Air.appearance(k,set);set.skyText||=lettering(k)})
   phase(function mirroredFloors(){plates(d);below(d)})
   for(let i of [0,1])phase(function beveledCurtain(){curtain(d,i)})
   phase(function riseExits(){liftDoors(d)})
   phase(function lightTunnel(){lightHall(d)})
   for(let i of [0,1])phase(function upperFlights(){stairway(d,i)})
   phase(function movingSteps(){glazedSteps(d)})
   phase(function eastCore(){core(d)})
   phase(function airOne(){transcendence(d)})
   phase(function glassLedges(){levitation(d)})
   phase(function polishedWater(){Air.reflect(d)})
   phase(function affinity(){Air.affinity(d)})
   phase(function unity(){Air.unity(d)})
   phase(function upperGallery(){After.build(d)})
}
// From street level only the continuous skin is visible. Retain its
// silhouette when the interior and individual handrails are culled.
function below({kit}){
   const {B:bar,panel}=kit(14)
   const crown=338.063,w=E-W,d=B-N
   for(const [x,z,q,a] of [[(W+E)*.5,B,w,0],[(W+E)*.5,N,w,PI],[W,(N+B)*.5,d,-Q],[E,(N+B)*.5,d,Q]]){
      panel(x,(L0+crown)*.5,z,q,crown-L0+.733,0x85949a,a,26)
      for(let h of [L0,L1,top])bar(x,h-.024,z,q,.477,.28,chrome,2,a)
   }
   bar(-23.641,L1+1.482,-6.995,2.166,3.116,7.836,0x83949b,26)
   for(let x of pods){
      bar(x,top+1.713,pz,3.512,3.431,2.914,silver,26)
      for(let s of S)bar(x+s*1.858,351.844,10.224,.294,40.343,.364,steel,2)
   }
}
function plates({kit,tile}){
   // A two-story void above Transcendence. The access flight shares a
   // second void in the elevator core and is never capped by a slab.
   const {B:bar}=kit(5)
   const {west,east,base,back}=flights
   // The circular portals pass through OB2, leaving a continuous glass
   // floor on OB1. Cut the actual two surfaces rather than drawing dark
   // circles on them, so the view into the other room remains live.
   function perforated(id,u,v,z,q,h,c,kind,x,t){
      const ring=[],pieces=52,r=1.206
      for(let i=0;i<pieces;i++)ring.push(i*tau/pieces)
      for(let i of [u,v])for(let j of [z,q])ring.push((atan2(j-t,i-x)+tau)%tau)
      ring.sort((a,b)=>a-b)
      const radial=(a,outer)=>{
         const dx=cos(a),dz=sin(a)
         const d=outer?min((dx>=0?v-x:u-x)/(dx||.000001),(dz>=0?q-t:z-t)/(dz||.000001)):r
         return [x+d*dx,h,t+d*dz]
      }
      for(let i=0;i<ring.length;i++){
         const a=ring[i],b=ring[(i+1)%ring.length]
         kit(id).F(radial(a,false),radial(b,false),radial(b,true),radial(a,true),c,kind)
      }
   }
   const cuts=[N,EZ,WZ,-13.352,base,A,transit.from,back,transit.to,5.061,6.984,Z,11.033,SZ,B]
   for(let f=0;f<3;f++){
      const h=levels[f],y=h-(f===0?.367:.324)
      for(let i=1;i<cuts.length;i++){
         const z=cuts[i-1],q=cuts[i]
         const a=z<WZ?WX:W,r=z<EZ?NX:z<SZ?E:SX
         const split=(u,v,kind,tint)=>{
            if(v<=u||f===1&&u>=V&&z>=transit.from&&q<=transit.to)return
            const active=f===2?5:kind===1?6:kind===22||kind===23?5:10
            const portal=f===1&&z===11.033&&col.find(([x])=>x>u&&x<v)
            if(portal)perforated(active,u,v,z,q,h,tint,kind,...portal)
            else tile(active,u,z,v,q,h,tint,kind)
            const bright=z>=Z||u>=V||f===2&&v<=U
            const ceiling=bright?1:z< -13.352?f===1?22:23:0
            if(portal)perforated(5,u,v,z,q,y,white,ceiling,...portal)
            else tile(5,u,z,v,q,y,bright?white:pearl,ceiling)
         }
         if(z< -13.352){
            split(a,r,f===0?22:f===1?23:8,f===2?pearl:white)
         }else if(z>=Z){
            if(f===1&&z>=11.033){split(a,-13.74,1,white);split(9.813,r,1,white)}
            else split(a,r,f===2?7:1,f===2?pearl:white)
         }else if(z>=base&&z<back){
            split(a,U,f===0?8:f===1?1:7,f===0?0x8e9597:white)
            split(U,west,6,0x202529)
            if(f===0)split(west,east,8,silver)
            split(east,r,f===2?7:1,white)
         }else if(z>=back){
            split(a,U,f===0&&z<6.984?8:f===2?7:1,f===0&&z<6.984?0x909899:white)
            split(U,V,6,0x242728)
            split(V,r,f===2?7:1,white)
         }else split(a,r,8,pearl)
      }
   }
   bar(-1.963,L1-.165,11.026,23.591,.329,.082,silver,2)
   for(const x of [-13.74,9.813])bar(x,L1-.166,14.776,.087,.336,7.498,silver,2)
   for(let y of [L0,L1,top]){
      for(let [x,z,X,T] of [[W,WZ,W,B],[W,WZ,WX,WZ],[WX,WZ,WX,N],[WX,N,NX,N],[NX,N,NX,EZ],
         [NX,EZ,E,EZ],[E,EZ,E,SZ],[E,SZ,SX,SZ],[SX,SZ,SX,B],[SX,B,W,B]]){
         if(y===L1&&z===B){
            bar((W-13.74)*.5,y-.169,z,-13.74-W,.354,.132,steel,2)
            bar((SX+9.813)*.5,y-.169,z,SX-9.813,.354,.132,steel,2)
         }else bar((x+X)*.5,y-.166,(z+T)*.5,max(.11,abs(X-x)),.364,max(.11,abs(T-z)),steel,2)
      }
   }
}
function curtain({kit,pane},f){
   const {B:bar,G}=kit(5),y=levels[f],h=levels[f+1]-.329-y
   // Glass fields between polished stainless fins. Each entire bay uses
   // a single translucent face with a reflected highlight at grazing angles.
   function side(x,z,X,T,step=1.831){
      const w=hypot(X-x,T-z),angle=atan2(z-T,X-x),n=max(1,round(w/step))
      G((x+X)*.5,y,(z+T)*.5,angle,()=>{
         pane(5,0,h*.5,0,w,h,0)
         for(let j=0;j<n;j++){
            const u=(j/n-.5)*w
            bar(u,h*.5,-.027,.117,h+.083,.149,chrome,2)
            bar(u,h*.5,.098,.061,h-.068,.075,0x3e5057,2)
            bar(u,h*.5,-.115,.081,h-.096,.048,0xc5d8e1,2)
            if(j%3===0){
               bar(u,h*.5,-.168,.214,h-.156,.116,chrome,1)
               bar(u+.134,h*.5,-.184,.032,h-.212,.046,light,4)
            }
         }
         for(let v of [.071,h-.074]){
            bar(0,v,-.003,w,.115,.168,joint,2)
            bar(0,v,-.116,w-.106,.061,.093,chrome,2)
         }
      })
   }
   // Clockwise viewed from above. The levitation portals interrupt the
   // west line on OB2. The south glass spans the central double height.
   if(f===0)side(W,B,W,WZ,1.918)
   else{
      const [a,b]=ledges
      side(W,B,W,b+1.718,1.939)
      side(W,b-1.718,W,a+1.718,.98)
      side(W,a-1.718,W,WZ,1.818)
   }
   side(W,WZ,WX,WZ)
   side(WX,WZ,WX,N)
   side(WX,N,NX,N,1.862)
   side(NX,N,NX,EZ)
   side(NX,EZ,E,EZ)
   side(E,EZ,E,SZ,1.943)
   side(E,SZ,SX,SZ)
   side(SX,SZ,SX,B,1.746)
   if(f===0)side(SX,B,W,B,1.914)
   else{
      side(SX,B,9.813,B,1.831)
      side(-13.74,B,W,B,1.831)
      const w=23.553,u=(-13.74+9.813)*.5
      pane(5,u,y+h*.5,B,w,h+.361)
      for(let j=0;j<=13;j++)bar(-13.74+j*w/13,y+h*.5-.154,B,.104,h+.34,.158,chrome,2)
      bar(u,y+h-.087,B,w,.136,.166,joint,2)
   }
}


function liftDoors({kit,label}){
   const {B,G,panel}=kit(10)
   function doors(x,y,z,yaw,t){
      G(x,y,z,yaw,()=>{
         B(0,1.614,.046,2.739,3.292,.076,0x30363a,6)
         for(let s of S){
            B(.499*s,1.267,.137,.987,2.521,.113,0xafb9bf,2)
            B(.983*s,1.283,.183,.032,2.543,.046,0x4a5053,2)
            B(1.141*s,1.368,.15,.078,2.764,.079,chrome,1)
            B(1.034*s,1.321,.152,.039,2.646,.048,light,4)
            B(.561*s,.064,.209,.933,.049,.069,silver,2)
         }
         B(0,2.631,.147,2.098,.045,.043,light,4)
         B(0,2.717,.158,2.337,.073,.091,chrome,2)
         B(0,3.014,.164,2.342,.407,.126,ink,6)
         panel(0,3.014,.243,2.212,.281,label(t))
         B(-1.246,1.302,.145,.111,.461,.094,silver,2)
         for(let h of [1.216,1.377])B(-1.247,h,.206,.06,.06,.049,light,4)
      })
   }
   doors(4.784,L0,3.322,PI,15)
   doors(4.784,L1,3.837,PI,15)
   for(let y of levels){
      doors(2.441,y,A-.083,PI,12)
      B(3.976,y+1.676,A-.118,.148,3.271,.068,chrome,2)
      B(5.011,y+1.665,A-.121,1.766,.434,.085,ink,6)
      panel(5.013,y+1.666,A-.182,1.711,.232,label(y===top?11:y===L1?4:3),PI)
   }
}
function lightHall({kit,label}){
   const {B,F,strip,panel}=kit(10),u=12.114,v=4.802
   for(let r of [1.532,4.174]){
      const p=(a,y,d=r)=>[u+d*cos(a),L0+y,v+d*sin(a)]
      for(let j=0;j<29;j++){
         const a=j*PI/29-Q,b=a+PI/29
         F(p(a,0),p(b,0),p(b,4.019),p(a,4.019),white,r>3?17:16)
         for(let y of [.068,3.782]){
            const t=r>3?r-.024:r+.024
            F(p(a,y,t),p(b,y,t),p(b,y+.053,t),p(a,y+.053,t),light,4)
         }
         if(r>3&&j%2===0){
            F(p(a,0,r-.021),p(a+.0021,0,r-.021),p(a+.0021,3.917,r-.021),p(a,3.917,r-.021),steel,2)
         }
      }
   }
   for(let [a,z,c,f] of [[3.081,.633,white,17],[3.081,3.278,white,16],[5.889,6.331,white,16],[8.342,8.982,white,17]]){
      B((a+u)*.5,L0+2.007,z,u-a,4.019,.081,c,f)
      for(let h of [.098,3.792])B((a+u)*.5,L0+h,z,u-a,.052,.154,light,4)
   }
   B(3.086,L0+2.021,1.921,.084,4.114,2.784,white,17)
   B(5.919,L0+2.011,7.799,.089,4.069,2.886,white,17)
   B(8.363,L0+2.006,9.059,.071,4.018,.287,white,16)
   B(9.975,L0+4.012,4.771,13.861,.097,8.762,0xd2d9de,8)
   B(7.145,L0+3.391,9.037,2.507,1.566,.293,joint,2)
   for(let s of S){
      B(7.141+s*1.214,L0+1.399,9.046,.084,2.798,.119,chrome,1)
      B(7.142+s*1.143,L0+1.309,8.973,.039,2.643,.04,light,4)
   }
   B(7.129,L0+3.037,8.863,2.166,.49,.089,ink,6)
   panel(7.121,L0+3.043,8.802,2.11,.252,label(0),PI)
}
function stairway({kit,label},i){
   const {B,R,panel,instances}=kit(10)
   const {base,turn,back,west,east,mid,n}=flights,low=levels[i],high=levels[i+1]
   const run=turn-base,dt=run/n,h=(high-low)/(2*n),landing=(high+low)*.5,steps=[]
   for(let s of S){
      const x=mid+s*.976
      const z=s===1?base:turn,t=s===1?turn:base,y=s===1?low:landing
      for(let j=0;j<n;j++){
         steps.push([x,y+h*(j+.5),z+(j+.5)*s*dt,s===1?0:PI])
      }
      for(let a of S){
         const u=x+a*.893
         R(u,y+.973,z,u,y+n*h+.973,t,.035,chrome,2,7)
         R(u,y+.891,z,u,y+n*h+.891,t,.016,light,4,6)
         for(let j=0;j<=7;j++){
            B(u,y+j*n*h/7+.459,z+(t-z)*j/7,.033,1.076,.047,steel,2)
         }
      }
   }
   instances('SUMMIT · landings '+(i+91),steps,({B})=>{
      B(0,-h*.66,0,1.971,h*1.32,dt,0x79858b,8)
      B(0,.003,-dt*.5+.047,1.954,.009,.043,0x262c2c,6)
      B(0,-h*.5,-dt*.5-.009,1.856,.046,.027,0xe3edf1,4)
   })
   B(mid,landing-.099,(turn+back)*.5,east-west,.198,back-turn,pearl,8)
   B(mid,landing+.97,back-.211,3.794,.071,.07,chrome,2)
   for(let x of [west+.125,mid,east-.125])B(x,landing+.481,back-.209,.053,.961,.056,silver,2)
   for(let s of S){
      B(mid+s*.978,low+3.217,base+.472,1.787,.437,.072,ink,6)
      panel(mid+s*.978,low+3.219,base+.39,1.687,.224,label(s===1?(i===0?8:9):(i===0?10:8)),PI)
   }
}
function core({kit,label}){
   const {B:bar,panel}=kit(5),{west,east,base,turn,back,mid}=flights
   // The rear core supports two stacked, enclosed switchback flights.
   bar((U+west)*.5,L0+6.679,A+.024,west-U,13.339,.159,joint,2)
   bar((U+west)*.5,top+2.039,A+.024,west-U,4.092,.159,steel,2)
   bar(V+.019,L0+8.958,-5.251,.139,18.071,9.111,chrome,1)
   bar(west-.058,L0+8.897,-5.342,.131,17.923,8.986,white,8)
   bar(mid,L0+8.871,back+.036,4.058,17.866,.124,pearl,8)
   bar((NX+E)*.5,L0+8.802,-12.804,E-NX,17.842,.321,silver,2)
   for(let [i,y] of levels.entries()){
      const h=i===2?4.166:levels[i+1]-y-.318
      for(let j=0;j<6;j++)bar(6.117+j*2.754,y+h*.5,-12.588,.061,h,.129,steel,2)
      bar((E+NX)*.5,y+.113,-12.603,E-NX,.184,.106,light,4)
      bar((E+NX)*.5,y+h-.126,-12.592,E-NX,.182,.106,chrome,2)
      for(let j=0;j<2;j++){
         const x=9.484+j*4.068
         bar(x,y+1.279,-12.508,2.174,2.552,.096,0x48525a,2)
         bar(x,y+1.263,-12.441,.069,2.394,.053,joint,6)
      }
      if(i<2){
         bar((U+4.369)*.5,y+h*.5,-13.351,4.369-U,h+.047,.172,steel,2)
         bar(-5.017,y+h-.182,-13.198,17.253,.072,.096,light,4)
         bar(-5.011,y+.193,-13.214,17.272,.057,.068,light,4)
         bar(WX,y+h*.5,-13.429,.167,h,2.211,steel,2)
         bar(NX,y+h*.5,-13.456,.168,h,2.751,steel,2)
      }
      for(let j=0;j<8;j++)bar(-13.536+4.218*j,y+3.074,-11.481,.066,.055,3.139,light,4)
      bar(-.293,y+3.153,-11.466,32.276,.114,3.471,joint,6)
      bar(V,y+h*.5,(back+Z)*.5,.131,h+.068,Z-back,chrome,1)
      if(i===0){
         bar(U,y+h*.5,(A+Z)*.5,.146,h+.063,Z-A,pearl,8)
         bar(-19.761,y+h*.5,6.992,5.768,h+.061,.113,white,8)
      }else if(i===1){
         bar(-16.577,y+h*.5,-2.924,.129,h+.083,13.556,chrome,1)
         bar(-19.747,y+h*.5,5.061,5.736,h+.071,.128,chrome,1)
         bar(U,y+h*.5,-4.068,.124,h+.057,11.254,joint,2)
         bar(-15.453,y+h*.5,3.845,2.367,h+.033,.135,joint,2)
         bar(U,y+h*.5,6.502,.126,h+.099,5.442,chrome,1)
         bar(.861,y+h*.5,3.845,30.342,h+.112,.127,joint,6)
         bar(1.969,y+h*.5,1.713,32.685,h+.073,.14,steel,2)
         bar(15.553,y+h*.5,6.491,.123,h+.071,5.354,joint,2)
         bar(2.051,y+3.013,2.786,32.622,.117,2.143,ink,6)
         bar(17.019,y+3.042,6.426,2.993,.139,6.198,ink,6)
         for(let s of S)bar(1.966,y+2.963,2.773+s*.891,32.324,.051,.057,light,4)
         bar(16.986,y+2.895,9.081,3.102,.517,.218,joint,6)
         panel(17.005,y+2.891,9.206,2.421,.282,label(15))
      }else{
         bar(U,y+h*.5,-.254,.166,h+.044,18.766,steel,2)
         bar(2.101,y+h*.5,Z-.045,32.924,h+.082,.181,silver,2)
      }
   }
   const stairTop=(top+4.02)
   bar(mid,stairTop,-5.273,4.161,.132,9.125,white,8)
}


function transcendence({kit,pane}){
   const {B:bar,R,lathe,panel,instances}=kit(6),h=top-L0-.322
   // A continuous two-story mirrored south wall with two door apertures.
   const wall=(a,b,y,H)=>{
      panel((a+b)*.5,y+H*.5,Z,b-a,H,white,0,1)
   }
   for(let [a,b] of [[U,5.918],[8.34,V]])wall(a,b,L0,L1-L0)
   wall(5.918,8.34,L0+2.673,L1-L0-2.673)
   wall(U,15.575,L1,top-L1-.322)
   wall(15.575,V,L1+3.147,top-L1-3.469)
   for(let x of [-12.608,-5.942,1.459,12.663]){
      bar(x,L0+h*.5,Z+.071,.141,h,.111,silver,2)
      bar(x,L0+h*.5,Z+.146,.07,h-.085,.061,light,4)
   }
   for(let [x,z] of col){
      lathe(x,L1,z,[[1.236,-.329],[1.196,-.316],[1.196,.018],[1.242,.049]],chrome,12,52)
      lathe(x,L1,z,[[1.249,.011],[1.267,.011],[1.267,.054],[1.245,.078],[1.222,.047]],steel,2,52)
      lathe(x,L1,z,[[1.218,1.093],[1.213,1.129],[1.224,1.149],[1.264,1.136],[1.267,1.092]],chrome,2,52)
      for(let j=0;j<36;j++){
         const a=(j+.5)*tau/36
         pane(6,x+1.232*sin(a),L1+.576,z+1.232*cos(a),.216,1.068,a)
         if(j%4===0){
            const b=j*tau/36
            bar(x+1.239*sin(b),L1+.58,z+1.239*cos(b),.025,1.092,.042,silver,2,b)
         }
      }
   }
   for(let y of [L0,L1]){
      bar(2.154,y+.009,Z+.473,32.728,.016,.807,0x6d7683,8)
      bar(2.154,y+.016,Z+.901,32.706,.024,.037,silver,2)
   }
   const rim=(x,z,X,T)=>{
      const len=hypot(X-x,T-z),n=ceil(len/1.267),a=atan2(z-T,X-x)
      pane(6,(x+X)*.5,L1+.621,(z+T)*.5,len,1.223,a)
      R(x,L1+1.232,z,X,L1+1.232,T,.032,chrome,2,7)
      R(x,L1+.084,z,X,L1+.084,T,.059,joint,2,6)
      for(let j=0;j<n;j++){
         const u=x+(X-x)*j/n,v=z+(T-z)*j/n
         bar(u,L1+.639,v,.015,1.189,.019,silver,2,a)
         bar(u,L1+.161,v,.112,.201,.088,steel,2,a)
      }
   }
   rim(-13.766,B,-13.766,11.001)
   rim(-13.766,11.001,9.862,11.001)
   rim(9.862,11.001,9.862,B)
   for(let x of [-13.766,9.862])bar(x,L1+.613,11.001,.058,1.237,.059,chrome,2)
   // Bright polished reveals on either side of the two-story openings.
   for(let y of [L0,L1]){
      const x=y===L0?7.13:17.053,w=y===L0?2.431:3.064
      for(let s of S)bar(x+s*w*.5,y+1.364,Z+.059,.064,2.711,.106,chrome,2)
   }
}
function levitation({kit,pane,label}){
   const {B:bar,panel}=kit(7)
   bar(-16.873,L1+.217,-3.286,.478,.426,10.733,pearl,8)
   bar(-16.959,L1+.447,-3.286,.686,.111,10.838,white,8)
   bar(-17.111,L1+.106,-3.286,.086,.046,10.609,light,4)
   for(let z of ledges){
      const h=3.097,u=(W+platform)*.5,w=W-platform,d=3.44
      pane(7,u,L1,z,w,d,0,-Q)
      pane(7,u,L1+h,z,w,d,0,Q)
      pane(7,platform,L1+h*.5,z,d,h,-Q)
      pane(7,W,L1+4.731,z,d,3.386,-Q)
      bar(u,L1+h+.103,z,w+.169,.243,d+.282,0x505e60,2)
      for(let s of S){
         const a=z+s*d*.5
         pane(7,u,L1+h*.5,a,w,h)
         bar(u,L1-.042,a,w+.261,.154,.137,chrome,2)
         bar(u,L1+.043,a,.643,.046,.062,silver,2)
         bar(W+.062,L1+1.641,a,.371,3.489,.233,joint,2)
         bar(W,L1+4.831,a,.145,3.393,.147,chrome,2)
         bar(platform,L1+h*.5,a,.061,h,.082,silver,2)
         bar(platform,L1+.077,z+s*.778,.056,.034,.127,chrome,2)
      }
      bar(platform,L1-.044,z,.107,.123,d,chrome,2)
      bar(W+.149,L1+3.175,z,.239,.274,d+.177,onyx,6)
      panel(W+.289,L1+3.187,z,2.592,.213,label(4),Q)
   }
}
})()
