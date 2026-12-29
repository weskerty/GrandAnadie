// Liberty Enlightening the World. Pedestal gallery and double helix.
// Site-local metres. The crown frame follows the head's slight turn.
// See research/libertyAscent.md for the measured and interpreted details.
;(()=>{
'use strict'
const {sin,cos,atan2,PI:pi,hypot,max,min,abs,floor,ceil,round,sqrt}=Math
const tau=2*pi,both=[-1,1],eyeHeight=1.655
const entrance=18.16,deck=41.21,crown=77.779
const angle=-.128,C=cos(angle),S=sin(angle)
const centerX=-.71-.22*S,centerZ=-.08-.22*C
const straightSteps=16,coils=7,turnSteps=146
const turn=tau*coils/turnSteps,rise=(crown-deck)/(straightSteps+turnSteps)
const helixBase=deck+straightSteps*rise,axis=.65,tread=.238,run=straightSteps*tread
const q=(u,h,v)=>[centerX+u*C+v*S,h,centerZ-u*S+v*C]
const local=(x,z)=>[(x-centerX)*C-(z-centerZ)*S,(x-centerX)*S+(z-centerZ)*C]
const phase=(s,n)=>s*pi*.5+turn*n
const flightHeight=n=>helixBase+rise*n
const arc=(s,n,r=axis)=>[r*sin(phase(s,n)),flightHeight(n),r*cos(phase(s,n))]
const straight=(s,n)=>[s*axis,deck+rise*n,s*(run-n*tread)]
// Public guide points are ordered in the direction of travel. Each row
// holds X, foot height and Z. The second way descends to the other door.
const ways=both.map(s=>{
   const a=[q(s*axis,deck,s*(run+.47))]
   for(let n=0;n<=straightSteps;n++)a.push(q(...straight(s,n)))
   for(let n=1;n<=turnSteps;n++)a.push(q(...arc(s,n)))
   a.push(q(.915*s,crown,-.095*s),q(1.305*s,crown,-.178*s))
   return s>0?a.reverse():a
})
const helix=()=>ways
const lx=-4.923,lz=-4.228
const lifts=both.map(s=>{
   const up=s<0,label=up?'6P observation deck':'Pedestal entrance'
   return {x:lx,z:lz,y:up?entrance:deck,r:1.203,
      fromFloor:up?1:6,toFloor:up?6:1,duration:4.78,name:label,
      building:'Statue of Liberty',landingLabel:up?'Pedestal entrance':'6P observation deck',
      deckLabel:'Statue of Liberty · '+label,
      to:{x:lx,z:lz,y:up?deck:entrance,yaw:up?1.716:.963,pitch:up?.045:-.058,fov:68}}
})

// The crown stop uses the view through a real opening in the shell.
// The pedestal binoculars are an interpretive game feature.
const [cx,,cz]=q(1.367*sin(.907),crown,1.367*cos(.907))
const [vx,,vz]=q(2.126*sin(1.2416),crown,2.126*cos(1.2416))
const scopes=[
   {x:cx,y:crown,z:cz,r:.269,aimX:vx,aimY:79.541,aimZ:vz,yaw:1.4467,pitch:.054,title:'Lower Manhattan'},
   {x:7.781,y:deck,z:-1.364,r:.674,aimX:9.386,aimY:42.728,aimZ:-2.517,yaw:.9519,pitch:-.023,title:'Ellis Island'}
]

// Eight return flights complete the 215-tread game approach. Each stair
// lane keeps its own surface so the flight overhead never grabs the eye.
const first=2.361,second=4.228,end=2.148,half=3.868
const bay=[1.429,5.157],total=111,flightRise=(deck-entrance)/total
const baseOf=i=>entrance+min(total,14*i)*flightRise
const lane=i=>i%2?second:first
const zSign=i=>i%2?-1:1
const rests=[[44,2.208,'4S'],[64,2.064,'5S'],[85,1.963,'6S'],[106,1.831,'8S']]
const fold=a=>atan2(sin(a),cos(a))
const waypoints=()=>{
   const path=[[0,entrance,-10.323],[0,entrance,-4.724],[first,entrance,-4.724],[first,entrance,-end]]
   for(let i=0;i<8;i++){
      const x=lane(i),z=zSign(i),n=i===7?13:14
      for(let j=1;j<=n;j++)path.push([x,baseOf(i)+flightRise*j,z*end*(2*j/n-1)])
      path.push([x,baseOf(i+1),z*(end+.733)])
      if(i<7)path.push([lane(i+1),baseOf(i+1),z*(end+.733)],[lane(i+1),baseOf(i+1),z*end])
   }
   path.push([second,deck,-4.732],[0,deck,-4.732])
   return path
}
function stair(x,z,h,stop){
   if(abs(z)>=end){
      const side=z>0?1:0
      let best=Infinity,index
      for(let i=side;i<=8;i+=2){
         const d=abs(h-baseOf(i))
         if(d<best){best=d;index=i}
      }
      if(!stop)return baseOf(index)
      if(best>.684||x<bay[0]+.145||x>bay[1]-.145)return true
      if(index===0||index===8){
         if(z< -half+.251&&abs(x-(index===0?first:second))>.748)return true
      }else if(abs(z)>half-.207)return true
      return abs(z)<end+.198&&abs(x-first)>.741&&abs(x-second)>.741
   }
   const side=x>(first+second)*.5?1:0
   if(stop)return abs(x-lane(side))>.741
   const t=(1+z*zSign(side)/end)*.5
   let match=entrance,delta=Infinity
   for(let i=side;i<8;i+=2){
      const step=baseOf(i)+(baseOf(i+1)-baseOf(i))*t,d=abs(step-h)
      if(d<delta){delta=d;match=step}
   }
   return match
}
// The helix shares the same XZ footprint up to 14 times. Unwrap the
// polar angle around the nearest tread on each of the two stairways.
// The continuous height makes keyboard movement comfortable between
// the discrete nosings and also runs in reverse down both flights.
function high(x,z,h,stop){
   const [u,v]=local(x,z),r=hypot(u,v),theta=atan2(u,v)
   if(stop&&abs(h-deck)<.68)for(let t of both){
      if(abs(u-1.596*t)<.482&&abs(v-t*(run-.663))<.182)return true
   }
   if(h>=crown-.58&&r>.996){
      if(!stop)return crown
      return r>1.553||r<1.141&&abs(v)>.341
   }
   if(h>helixBase+1&&r>.991){
      for(let [n,d] of rests)if(abs(h-flightHeight(n))<.59){
         if(!stop)return flightHeight(n)
         const w=abs(fold(theta-phase(1,n)))
         return r>d-.124||r<1.179&&min(w,pi-w)>.347
      }
   }
   const turnPeriod=turnSteps/coils
   let result=null,difference=Infinity,blocked=true
   if(r<=1.092&&h>helixBase-.716){
      for(let s of both){
         const guess=(theta-s*pi/2)/turn
         const n=guess+turnPeriod*round(((h-helixBase)/rise-guess)/turnPeriod)
         if(n<-.006||n>turnSteps+.897)continue
         const y=flightHeight(max(0,min(turnSteps,n))),dy=abs(h-y)
         if(dy>=difference)continue
         difference=dy;result=y;blocked=r<.314||r>.957
         if(n>turnSteps-.752&&abs(v)<.329&&r<1.092)blocked=r<.341
         if(blocked&&r>.94&&rests.some(([i])=>abs(n-i)<1.157))blocked=false
      }
   }
   if(h<helixBase+.719){
      for(let s of both){
         const d=s*v,g=abs(u-s*axis)
         if(g>.552||d<-.003||d>run+.136)continue
         const y=deck+max(0,min(straightSteps,(run-d)/tread))*rise,dy=abs(y-h)
         if(dy>=difference)continue
         difference=dy;result=y;blocked=g>.396
      }
   }
   if(difference<.681)return stop?blocked:result
   if(h>deck+.68)return stop?true:deck
   if(stop){
      for(let s of both)if(abs(u-s*axis)<.575&&v*s>=0&&v*s<run+.081)return true
      if(abs(abs(u)-.65)<.459&&abs(v)<.25)return true
   }
   return null
}
function surface(x,z,eye,stop){
   const a=abs(x),b=abs(z),d=max(a,b)
   if(d>9.912)return null
   const h=Number.isFinite(eye)?eye-eyeHeight:entrance
   const lower=h<deck-.684
   if(h>deck+.68)return high(x,z,h,stop)
   if(lower&&z< -6.162&&a<1.017)return stop?a>.881:entrance
   if(lower&&d>6.313)return stop?true:entrance
   if(!lower&&(d>6.04||a+b>11.179)){
      if(!stop)return deck
      if(d>8.543)return true
      if(b>5.812&&a<.87)return false
      return d<6.977&&a+b<12.322
   }
   if(!lower){
      const stairway=high(x,z,h,stop)
      if(stairway!==null)return stairway
   }
   if(x>bay[0]-.129&&x<bay[1]+.129&&abs(z)<half+.049){
      if(x<bay[0]||x>bay[1])return stop?true:lower?entrance:deck
      return stair(x,z,h,stop)
   }
   if(stop){
      if(x< -5.963&&abs(z-lz)<1.292)return true
      if(h>entrance+.68&&h<deck-.68)return true
      if(abs(x+4.558)<.413&&abs(z-2.517)<.401)return true
      if(lower&&abs(x+3.924)<1.48&&abs(z-.079)<.711)return true
   }
   return stop?false:lower?entrance:deck
}
const walk=(x,z,eye)=>surface(x,z,eye,false)
const block=(x,z,eye)=>surface(x,z,eye,true)

const signs=[
   ['STATUE OF LIBERTY','Fort Wood  ·  Pedestal'],['6P','Observation deck'],['ELEVATOR','Pedestal  /  6P'],['STAIRS  ↗','Observation deck  ·  6P'],
   ['↑  CROWN','162 steps'],['↓  EXIT','Pedestal  ·  6P'],['CROWN','146 spiral steps'],['EXIT  ↓','Fort Wood'],
   ['4S','Rest landing'],['5S','Rest landing'],['6S','Rest landing'],['8S','Rest landing'],
   ['OBSERVATION DECK','Harbor view'],['6P','Pedestal'],['CROWN','Statue of Liberty'],['↑   UP','To the crown'],
   ['↓   DOWN','To the pedestal'],['1','Pedestal entrance'],['STAIRS  ↘','Fort Wood'],['EXIT','Observation gallery']
]
const measurements=['THE  STATUE','46.05 m','Height from base','to tip of torch','THE  PEDESTAL','46.93 m','Height of pedestal','and its foundation','THE  CROWN','25','Windows in','the diadem']
const charcoal=0x222523,black=0x161919,lead=0x3a4243,white=0xe2ded1,light=0xd9cfc0
const urn=0x90897d,brass=0x9b763b,stone=0xb8afa1,old=0x4e4741
const background=0x252927,sage=0x54675e,blue=0x214778
function finishes(k){
 const m=k.shared.libertyAscent??={},T=k.T
 const stage=k.phases||((...steps)=>steps.forEach(fn=>fn()))
 function metal(color,tint,shine=.32,cast=.342){
    return new T.MeshStandardMaterial({color,emissive:tint,roughness:shine,metalness:cast})
 }
 function brushed(mat,key){
   mat.customProgramCacheKey=()=>'Liberty • '+key
   mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float haze=pow(max(.0,1.-abs(R.y)*.968),3.);
        float shine=pow(max(.0,dot(R,normalize(vec3(.32,.93,-.15)))),9.);
        float strip=.5+.5*cos(8.*atan(R.x,R.z)+.61*sin(R.y*7.));
        vec3 steel=vec3(.117,.132,.161)*haze*(.83+.39*strip);
        steel+=vec3(.758,.671,.557)*shine*(.4+.5*strip);
        outgoingLight=outgoingLight*.741+steel+vec3(.032,.034,.031);
        #include <opaque_fragment>`)
   }
   return mat
 }
 function tile(map,x,y,color,tint,r=.749,metalness=.07){
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y)
    return new T.MeshStandardMaterial({map,color,emissiveMap:map,emissive:tint,roughness:r,metalness})
 }
 function print(){
    if(m.label)return
    const map=k.tex(768,720,(g,w,h)=>{
       g.textAlign='center'
       for(let i=0;i<signs.length;i++){
          g.save();g.translate((i%2)*384,floor(i*.5)*72)
          g.fillStyle=i===4||i===6||i===15?'#183461':i===5||i===7||i===16?'#245145':'#242725';g.fillRect(0,0,384,72)
          g.fillStyle='#fbf6e9';g.font='bold 30px Arial';g.fillText(signs[i][0],192,34,347)
          g.fillStyle='#d9dbdb';g.font='19px Arial';g.fillText(signs[i][1],192,59,346)
          g.restore()
       }
    })
    m.label=new T.MeshBasicMaterial({map})
    m.label.userData.noShadow=true
    const panels=k.tex(768,384,(g,w,h)=>{
       g.fillStyle='#2e3938';g.fillRect(0,0,w,h);g.textAlign='center'
       for(let i=0;i<3;i++){
          g.save();g.translate(i*256,0)
          g.fillStyle='#d3b476';g.fillRect(19,22,218,4)
          g.font='bold 19px Arial';g.fillText(measurements[4*i],128,65)
          g.fillStyle='#ecdfc3';g.font='bold 45px Georgia';g.fillText(measurements[4*i+1],128,134,216)
          g.font='19px Georgia'
          for(let j=0;j<2;j++)g.fillText(measurements[4*i+2+j],128,179+j*26,219)
          g.fillStyle='#a4cabc';g.strokeStyle='#a4cabc';g.lineWidth=2
          if(i===0){
             g.beginPath();g.moveTo(101,351);g.lineTo(112,303);g.lineTo(122,291);g.lineTo(128,268);g.lineTo(136,294);g.lineTo(161,266)
             g.lineTo(144,304);g.lineTo(159,351);g.fill()
             for(let j=-3;j<=3;j++){
                g.beginPath();g.moveTo(128,281);g.lineTo(128+j*6,248+4*abs(j));g.stroke()
             }
          }else if(i===1){
             for(let j=0;j<6;j++)g.fillRect(91+j*4.4,342-15*j,74-8.8*j,12)
             g.fillRect(95,255,66,6)
          }else{
             g.beginPath();g.arc(128,350,49,pi,tau);g.stroke()
             for(let j=-3;j<=3;j++){
                const t=j*.464
                g.beginPath();g.moveTo(128+52*sin(t),350-52*cos(t));g.lineTo(128+97*sin(t),350-97*cos(t));g.stroke()
             }
          }
          g.restore()
       }
    })
    m.story=new T.MeshBasicMaterial({map:panels});m.story.userData.noShadow=true
 }
 function hardware(){
    if(m.rail)return
    m.rail=brushed(metal(0xadb4b1,0x292925,.237,.536),'polished handrail')
    m.shell=brushed(metal(0x696965,0x23201f,.414,.234),'painted stringer')
    m.dull=metal(0x3b3934,0x202020,.72,.19)
    m.flange=metal(0x565654,0x34312e,.571,.141)
    m.rivet=metal(0x777572,0x3a3b3c,.49,.26)
    m.frame=metal(0x90928d,0x4a4945,.44,.238)
    m.beam=metal(0xa6a7a4,0x575656,.521,.21)
    m.brass=metal(0xcca358,0x624014,.321,.421)
    m.stair=metal(0x315281,0x172f55,.444,.245)
    m.trim=metal(0xc8b481,0x684922,.415,.312)
    m.ivory=metal(0xe8dfc3,0x85806f,.679,.091)
    m.bronze=metal(0x595747,0x383127,.513,.369)
    m.glow=new T.MeshBasicMaterial({color:0xffebc2})
    m.rise=new T.MeshBasicMaterial({color:0xece6ca})
    m.green=new T.MeshBasicMaterial({color:0x65b685})
    m.amber=new T.MeshBasicMaterial({color:0xf7c86a})
    m.inner=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    m.inner.userData.noShadow=true
    m.glass=new T.MeshStandardMaterial({color:0xb5ced1,roughness:.173,metalness:.129,transparent:true,opacity:.121,depthWrite:false,side:T.DoubleSide})
    m.glass.userData.noShadow=true
 }
 function steel(){
    if(m.tread)return
    const rng=k.rng(1986)
    const map=k.tex(288,288,(g,w,h)=>{
       g.fillStyle='#918d82';g.fillRect(0,0,w,h)
       for(let i=0;i<384;i++){
          g.fillStyle='rgba(251,250,238,'+(.016+.078*rng())+')';g.fillRect(0,h*rng(),w,1.36)
       }
       for(let i=0;i<12;i++)for(let j=0;j<12;j++){
          g.save();g.translate(12+i*24,12+j*24);g.rotate((i+j)%2?.785:-.785)
          g.fillStyle='#545051';g.beginPath();g.ellipse(0,1.1,10,3.023,0,0,tau);g.fill()
          g.fillStyle='#c6c6be';g.beginPath();g.ellipse(0,-1.08,9.498,2.521,0,0,tau);g.fill()
          g.fillStyle='#ebe6d4';g.fillRect(-6,-2.47,11.33,1.53)
          g.restore()
       }
    })
    m.tread=tile(map,1.61,1.61,0xe3e1dd,0x8e867c,.482,.168)
    const mesh=k.tex(128,128,(g,w,h)=>{
       for(let i=0;i<4;i++){
          g.fillStyle='#262725';g.fillRect(i*32,0,4,w);g.fillRect(0,i*32,w,4)
          g.fillStyle='#786d59';g.fillRect(i*32,0,2,w);g.fillRect(0,i*32,w,2)
       }
    })
    m.mesh=tile(mesh,3.26,3.26,0xa8a89f,0x767265)
    m.mesh.alphaTest=.257;m.mesh.side=T.DoubleSide;m.mesh.userData.noShadow=true
 }
 function marble(){
    if(m.wall)return
    const rng=k.rng(1886)
    const map=k.tex(384,256,(g,w,h)=>{
       for(let j=0;j<4;j++)for(let i=0;i<4;i++){
          const tone=174+floor(rng()*18),x=96*i,y=64*j
          g.fillStyle='rgb('+[tone+9,tone+1,tone-13].join(',')+')';g.fillRect(x,y,96,64)
          g.fillStyle='#655b4c';g.fillRect(x,y,96,1.02);g.fillRect(x,y,1.04,64)
          g.fillStyle='#e3dbca';g.fillRect(x+1,y+1,95,.934)
       }
       for(let i=0;i<5807;i++){
          g.fillStyle=rng()<.48?'rgba(80,62,48,.235)':'rgba(245,245,228,.381)'
          g.fillRect(w*rng(),h*rng(),.4+1.7*rng(),1.11)
       }
    })
    m.wall=tile(map,.184,.263,0xf4ecdc,0x78736b,.722)
    m.granite=tile(map.clone(),.317,.423,0x8f877c,0x554f4c,.66)
    m.paving=tile(map.clone(),.248,.317,0xe2e2d6,0x918476,.509)
    const light=k.tex(128,128,(g,w,h)=>{
       const c=g.createRadialGradient(64,64,0,64,64,64)
       c.addColorStop(0,'#f8d091c6');c.addColorStop(.392,'#f4d8a674');c.addColorStop(1,'#f5dba100')
       g.fillStyle=c;g.fillRect(0,0,w,h)
    })
    m.pools=new T.MeshBasicMaterial({map:light,transparent:true,opacity:.577,depthWrite:false,blending:T.AdditiveBlending})
    m.pools.userData.noShadow=true
 }
 function panel(){
    if(m.case)return
    const rng=k.rng(191105)
    const skin=k.tex(384,448,(g,w,h)=>{
       const finish=g.createLinearGradient(0,0,0,h)
       for(let [t,c] of [[0,'#3a2d1f'],[.031,'#715331'],[.173,'#714b28'],[.224,'#8e6638'],[.315,'#6d492b'],[.53,'#593c24'],[.85,'#5f4023'],[.99,'#382718'],[1,'#1e1814']])finish.addColorStop(t,c)
       g.fillStyle=finish;g.fillRect(0,0,w,h)
       for(let i=0;i<1473;i++){
          g.fillStyle=rng()<.29?'rgba(255,228,167,.046)':'rgba(36,17,8,.066)'
          g.fillRect(rng()*w,rng()*h,11+rng()*307,.29+rng()*.55)
       }
       const patina=g.createLinearGradient(0,0,w,0)
       for(let [t,c] of [[0,'#281806c9'],[.018,'#1c150f88'],[.029,'#fbba4501'],[.3,'#efca7e25'],[.722,'#eeeecc01'],[.919,'#ebc0621f'],[.982,'#2616095e'],[1,'#1f150ac9']])patina.addColorStop(t,c)
       g.fillStyle=patina;g.fillRect(0,0,w,h)
    })
    m.case=new T.MeshStandardMaterial({map:skin,emissiveMap:skin,emissive:0xc8b193,roughness:.326,metalness:.548})
    m.case.customProgramCacheKey=()=>'Statue of Liberty bronze doors'
    m.case.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float t=R.x*.738+R.z*.675;
          float high=pow(max(0.,1.-abs(R.y-.284)),7.);
          float bar=pow(.5+.5*sin(18.19*t),9.)*.62+pow(.5+.5*cos(5.07*t),11.);
          float shadow=pow(max(0.,1.-abs(R.y-.067)),11.);
          float down=pow(max(0.,1.-abs(R.y+.724)),6.);
          vec3 shimmer=vec3(.269,.177,.074)*(bar*(.267+high)-.114*shadow+.21*down);
          outgoingLight+=shimmer*vec3(smoothstep(.0,.128,diffuseColor.r))+
             vec3(1.,.786,.361)*.293*pow(max(0.,dot(R,normalize(vec3(-.839,.565,.317)))),10.);
          #include <opaque_fragment>`)
    }
    const map=k.tex(256,128,(g,w,h)=>{
       g.fillStyle='#493928';g.fillRect(0,0,w,h)
       g.fillStyle='#fbefdf';g.strokeStyle='#fbefdf';g.lineWidth=6
       g.beginPath();g.arc(37,31,8,0,tau);g.fill()
       g.beginPath();g.arc(38,75,21,.13,pi*1.358);g.stroke()
       g.beginPath();g.moveTo(38,44);g.lineTo(43,66);g.lineTo(64,66);g.lineTo(74,86);g.lineTo(84,82)
       g.moveTo(41,53);g.lineTo(61,53);g.stroke()
       g.textAlign='center';g.font='bold 41px Arial'
       g.fillText('1',172,46);g.fillText('6P',172,109)
       for(let s of both){
          const u=221,y=s<0?32:95
          g.beginPath();g.moveTo(u-12,y-7*s);g.lineTo(u,y+9*s);g.lineTo(u+12,y-7*s);g.stroke()
       }
    })
    m.button=new T.MeshBasicMaterial({map});m.button.userData.noShadow=true
 }
 stage(print,hardware,steel,marble,panel)
 return m
}
function tools(k,m){
 const {T,box:B,plane:P,rod:R,group:G,add}=k
 const full=!k.eco
 const plate=(x,z,w,d,y,mat)=>P(x,y,z,w,d,mat,0,-pi*.5)
 const sign=(id,x,y,z,w,a=0)=>{
    const h=w*72/384
    G(x,y,z,a,()=>{
       B(0,0,0,w+.061,h+.057,.073,m.dull)
       const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
       for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+id%2)/2,(uv.getY(j)+9-floor(id/2))/10)
       add(g.translate(0,0,.043),m.label);g.dispose()
    })
 }
 function geometry(pos,idx,mat,uv,colors){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(idx);g.computeVertexNormals();add(g,mat);g.dispose()
 }
 const upright=(x,y,z,h,r,mat,n=8)=>R(x,y,z,x,y+h,z,r,mat,n)
 const hrod=(p,q,r,mat,n=6)=>R(...p,...q,r,mat,n)
 const line=(x,y,z,X,Y,Z,r,mat,n=6)=>R(x,y,z,X,Y,Z,r,mat,n)
 function path(a,b,n,sample){
    const p=[]
    for(let i=0;i<=n;i++)p.push(sample(a+(b-a)*i/n))
    return p
 }
 function rail(points,r,mat=m.rail,n=full?7:5){
    // Parallel sections keep the handrail continuous between posts.
    const pos=[],idx=[]
    for(let j=0;j<points.length;j++){
       const [x,y,z]=points[j],[x0,y0,z0]=points[max(j-1,0)],[x1,y1,z1]=points[min(j+1,points.length-1)]
       const dx=x1-x0,dy=y1-y0,dz=z1-z0,d=hypot(dx,dz)||1,L=hypot(d,dy)
       for(let i=0;i<n;i++){
          const t=i*tau/n,h=r*cos(t),v=r*sin(t)
          pos.push(x+h*dz/d-v*dx*dy/(d*L),y+v*d/L,z-h*dx/d-v*dz*dy/(d*L))
          if(j){
             const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
             idx.push(a,b,a+n,b,b+n,a+n)
          }
       }
    }
    geometry(pos,idx,mat)
 }
 return {k,m,T,B,P,R,G,add,full,plate,sign,geometry,upright,line,hrod,rail,path}
}

// Replace solid sections only in the detailed model. The same stone,
// entrance elevation and gallery coping remain visible from outside.
function shell(k,y,Y,r,mat){
    const cut=6.458,t=(r-cut)/2
    if(Y<=entrance){
       k.box(0,(y+Y)/2,0,2*r,Y-y,2*r,mat)
       return
    }
    for(let s of both)k.box(s*(cut+t),(y+Y)/2,0,2*t,Y-y,2*cut,mat)
    k.box(0,(y+Y)/2,cut+t,2*r,Y-y,2*t,mat)
    if(y>=20.951)k.box(0,(y+Y)/2,-cut-t,2*r,Y-y,2*t,mat)
    else{
       for(let s of both)k.box(s*(r+1.096)/2,(y+Y)/2,-cut-t,r-1.096,Y-y,2*t,mat)
       if(Y>20.951)k.box(0,(Y+20.951)/2,-cut-t,2.192,Y-20.951,2*t,mat)
    }
}
function collar(k,p,y,h,r,mat){
    const {T}=k
    const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
    const opening=new T.Path()
    opening.absarc(centerX,-centerZ,3.18,0,tau,false)
    shape.holes.push(opening)
    const g=new T.ShapeGeometry(shape,18)
    k.add(g.rotateX(-pi/2).translate(0,y+h,0),mat);g.dispose()
    for(let i=0;i<p.length;i++){
       const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
       if(y<41.9&&abs(z-v)<.001&&abs(z)>6){
          const w=(abs(x)-1.091),a=z>0?0:pi
          for(let s of both)k.plane(s*(1.091+w/2),y+h/2,z,w,h,mat,a)
          k.plane(0,(43.745+y+h)/2,z,2.182,y+h-43.745,mat,a)
       }else k.plane((x+u)/2,y+h/2,(z+v)/2,hypot(u-x,v-z),h,mat,atan2(z-v,u-x)+pi)
    }
}
function panelDoor(k,panel,i,high){
   const {box:B}=k
   if(!high){
      for(let s of both)panel(s*5.285,19.84,9.495,8.378,3.486,1.02,.833,17*i)
      panel(0,21.286,9.495,2.192,.589,1.02,.833,17*i)
   }else{
      for(let s of both)panel(s*3.1885,43.113,6.632,4.134,3.799,.964,.855,17*i)
      panel(0,44.398,6.632,2.242,1.218,.964,.855,17*i)
      for(let s of both){
         B(s*1.213,42.449,6.779,.216,2.489,.329,0xa89472)
         B(s*.993,42.498,6.472,.113,2.581,.754,0x433f32)
         B(s*.947,42.307,6.871,.069,.754,.113,0x95804d)
      }
      B(0,43.795,6.712,2.726,.214,.509,0xb8aa91)
   }
}
function framedOpening(f,top,side){
   const {m,B,P,G,sign}=f,y=top?deck:entrance,d=top?6.14:6.291
   G(0,y,side*d,side>0?pi:0,()=>{
      B(0,3.276,0,2.302,top?1.383:1.18,.186,m.wall)
      for(let s of both){
         B(s*1.139,1.356,.108,.289,2.717,.361,m.granite)
         B(s*1.028,1.337,-.119,.102,2.672,.583,m.bronze)
         B(s*.949,1.338,-.367,.119,2.663,.063,m.brass)
         if(!top){
            B(s*1.091,1.366,-1.699,.14,2.728,3.042,m.wall)
            B(s*1.017,.189,-1.749,.154,.342,3.067,m.granite)
            B(s*1.044,.971,-1.723,.121,.107,3.197,m.trim)
         }
      }
      if(!top){
         B(0,2.742,-1.759,2.193,.131,3.059,m.granite)
         B(0,2.644,-1.668,1.101,.096,.213,m.glow)
         B(0,.012,-1.877,2.171,.036,3.69,m.paving)
      }
      B(0,2.636,.07,2.426,.147,.41,m.granite)
      sign(top?12:7,0,2.966,.195,2.22)
      if(!top)sign(0,0,2.427,-3.465,2.112,pi)
      else sign(13,0,2.91,-.769,1.917,pi)
   })
}
function liftLobby(f,y){
   const {m,B,G,P,sign,T,add}=f
   G(-6.174,y,lz,pi/2,()=>{
      const image=(x,y,z,w,h,u,v,r,t)=>{
         const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
         for(let i=0;i<4;i++)uv.setXY(i,u+r*uv.getX(i),v+t*uv.getY(i))
         add(g.translate(x,y,z),m.button);g.dispose()
      }
      B(0,1.433,0,2.534,2.873,.214,m.dull)
      for(let s of both){
         B(s*1.128,1.354,.114,.147,2.703,.234,m.rail)
         B(s*1.163,1.343,.241,.037,2.686,.028,m.trim)
         B(s*1.081,1.34,.239,.059,2.682,.027,m.brass)
         B(s*.486,1.277,.144,.962,2.513,.057,m.bronze)
         const g=new T.PlaneGeometry(.959,2.511)
         add(g.translate(s*.486,1.277,.174),m.case);g.dispose()
         B(s*.034,1.281,.183,.024,2.501,.013,m.rail)
         B(s*.011,1.267,.182,.008,2.523,.012,m.brass)
         B(s*.939,1.264,.188,.019,2.509,.021,m.brass)
         B(s*.511,2.431,.178,.929,.016,.042,m.brass)
         B(s*.511,.143,.173,.942,.084,.046,m.rail)
      }
      B(0,2.588,.121,2.122,.117,.237,m.rail)
      B(0,2.619,.246,2.244,.037,.019,m.trim)
      B(0,2.748,.124,.452,.184,.074,black)
      B(0,.037,.129,2.298,.057,.418,m.rail)
      for(let j=0;j<4;j++)B(0,.073,.145+.054*j,2.173,.011,.023,m.dull)
      sign(2,0,3.128,.169,2.31)
      B(-1.47,1.687,.087,.351,.354,.063,m.rail)
      image(-1.47,1.687,.124,.317,.316,0,0,.406,1)
      B(-1.473,1.177,.087,.286,.472,.109,m.rail)
      B(-1.473,1.201,.147,.233,.391,.031,m.bronze)
      for(let i of both)for(let j of both)B(-1.473+i*.094,1.201+j*.165,.166,.013,.013,.017,m.trim)
      const button=(d,r,c)=>{
         const g=new T.CylinderGeometry(r,r,.029,20).rotateX(pi/2).translate(-1.473,1.097,d)
         add(g,c);g.dispose()
      }
      button(.179,.061,m.rail);button(.196,.049,m.amber);button(.205,.037,m.case)
      for(let j=0;j<2;j++)B(-1.473,1.298+j*.033,.165,.088,.009,.007,m.brass)
      image(0,2.748,.164,.398,.143,.443,y===deck?.018:.508,.527,.479)
   })
}
function pedestalRoom(f){
   const {k,m,B,G,P,T,add,plate,sign,upright,full}=f
   plate(0,0,12.802,12.773,entrance+.013,m.paving)
   for(let i=0;i<4;i++)G(0,entrance,0,i*pi/2,()=>{
      for(let j=0;j<6;j++){
         const h=3.819
         if(j===0&&i===2){
            for(let s of both)B(s*3.732,h/2,6.348,5.356,h,.15,m.wall)
         }else B(0,h*(j+.5),6.348,12.69,h-.014,.166,m.wall)
         B(0,h*(j+1)-.097,6.193,12.529,.175,.247,m.granite)
         if(full)B(0,h*(j+1)-.281,6.114,12.511,.038,.071,m.brass)
         if(j===0&&i===2)continue
         for(let s of both){
            B(s*3.098,h*(j+.3),6.233,.319,.563,.14,m.rivet)
            B(s*3.099,h*(j+.318),6.135,.237,.318,.107,m.glow)
            P(s*3.097,h*(j+.299),6.195,2.168,2.423,m.pools,pi)
         }
      }
      for(let x of [-1,1]){
         const u=x*5.767
         B(u,11.446,5.883,.636,22.892,.601,m.granite)
         B(u,11.437,5.531,.483,22.868,.141,m.wall)
      }
      if(i!==2)B(0,.183,6.234,12.509,.334,.141,m.granite)
      else for(let s of both)B(s*3.743,.183,6.234,5.284,.334,.14,m.granite)
   })
   framedOpening(f,false,-1)
   liftLobby(f,entrance)
   // A bronze orientation medallion, columns and a desk sit to the
   // left. The entrance-to-stair and entrance-to-lift aisles remain free.
   upright(-.083,entrance+.016,-3.841,.013,1.194,m.bronze,36)
   upright(-.083,entrance+.031,-3.841,.012,1.057,m.trim,36)
   upright(-.083,entrance+.046,-3.841,.013,1.01,m.granite,36)
   for(let j=0;j<16;j++){
      const t=j*pi/8
      B(-.083+.813*sin(t),entrance+.066,-3.841+.813*cos(t),.047,.012,j%4===0?.299:.124,m.brass,t)
   }
   B(-3.924,entrance+.532,-.079,2.779,1.058,1.12,m.granite)
   B(-3.924,entrance+1.103,-.079,2.926,.126,1.238,m.wall)
   B(-3.924,entrance+.318,-.652,2.641,.211,.073,m.bronze)
   B(-4.557,entrance+11.482,2.517,.696,22.873,.711,m.wall)
   B(-4.557,entrance+.261,2.517,.851,.526,.814,m.granite)
   stairPortal(f,false)
   entryFurniture(f)
   sign(17,-6.201,entrance+1.961,-1.823,1.1,pi/2)
   for(let j=0;j<3;j++){
      const x=-3.72+j*1.471
      B(x,entrance+1.788,6.167,1.383,2.137,.131,m.bronze)
      const g=new T.PlaneGeometry(1.29,1.937),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setX(i,(uv.getX(i)+j)/3)
      add(g.rotateY(pi).translate(x,entrance+1.784,6.087),m.story);g.dispose()
   }
   for(let x of [-3.839,-.372])for(let z of [-3.711,2.915]){
      B(x,entrance+4.234,z,1.157,.171,.289,m.frame)
      B(x,entrance+4.122,z,1.111,.044,.217,m.glow)
      for(let s of both)B(x+s*.459,entrance+5.236,z,.024,1.979,.028,m.dull)
      plate(x,z,4.069,4.07,entrance+.074,m.pools)
   }
   B(-2.696,entrance+6.253,.06,7.617,.112,12.426,m.wall)
   for(let y of [entrance+10.261,entrance+14.279,entrance+18.21,deck-.526]){
      B(-2.737,y,0,7.56,.342,12.433,m.granite)
      B(-2.792,y+.122,0,7.209,.123,12.339,m.wall)
      for(let z of [-3.811,-.533,3.204]){
         B(-1.915,y-.21,z,3.571,.079,.354,m.rivet)
         B(-1.911,y-.277,z,3.373,.064,.261,m.glow)
      }
   }
}

function switchback(f,i){
   const {m,B,G,P,T,add,plate,sign,upright,line,full}=f
   const y=baseOf(i),Y=baseOf(i+1),z=zSign(i)
   const n=i===7?13:14,run=2*end/n
   const x=lane(i),w=1.728
   for(let j=0;j<n;j++){
      const v=z*(-end+(j+.5)*run),base=y+(j-.5)*flightRise
      B(x,base+.096,v,w,.185,run-.002,m.granite)
      B(x,base+flightRise-.018,v,w,.041,run-.002,m.wall)
      B(x,base+flightRise+.006,v-z*(run/2-.027),w-.017,.014,.052,m.trim)
      if(full)B(x,base+flightRise+.006,v-z*(run/2-.081),w-.084,.009,.008,m.dull)
   }
   const dz=Y-y,slope=hypot(2*end,dz),tilt=-z*atan2(dz,2*end)
   B(x,(y+Y)/2-.172,0,w,.164,slope+.122,m.granite,0,tilt)
   for(let s of both){
      const u=x+s*.798
      B(u,(y+Y)/2+.055,0,.118,.257,slope+.113,m.rail,0,tilt)
      for(let d of [.42,.776,1.038])line(u,y+d,-z*end,u,Y+d,z*end,.034,d>1?m.brass:m.rivet,6)
      for(let j=0;j<=5;j++){
         const t=j*.2
         upright(u,y+t*dz-.031,z*(2*t-1)*end,1.109,.034,m.rail,6)
      }
   }
   const cy=(bay[0]+bay[1])/2,depth=half-end
   if(i<7){
      B(cy,Y-.113,z*(end+depth/2),bay[1]-bay[0],.216,depth-.016,m.granite)
      plate(cy,z*(end+depth/2),bay[1]-bay[0],depth-.006,Y,m.paving)
      if(full)B(cy,Y-.262,z*(end+depth/2),2.13,.041,.229,m.glow)
   }
   if(i<7){
      for(let dy of [.275,.536,.781,1.034])B(cy,Y+dy,z*3.786,3.691,.044,.045,dy>1?m.brass:m.flange)
      for(let j=-2;j<=2;j++)B(cy+.874*j,Y+.528,z*3.786,.047,1.083,.043,m.rail)
   }
   if(i===0||i===7){
      const sx=i===0?second:first,sy=i===0?y:Y
      for(let dy of [.292,.642,1.04])B(sx,sy+dy,-3.818,1.79,.061,.044,m.flange)
      for(let t of both)B(sx+t*.847,sy+.513,-3.818,.071,1.037,.069,m.rail)
   }
   if(full){
      const u=x-z*.798
      P(u,(y+Y)/2+.651,0,slope,.676,m.mesh,-z*pi/2,0,atan2(Y-y,end*2))
   }
}
function observation(f){
   const {m,B,G,P,T,add,plate,sign,upright,line,full}=f
   // Deck opening over only the last flight. The opposite half is
   // walkable over the previous descent and separated by a guard.
   const left=bay[0],right=bay[1]
   for(let [a,b,c,d] of [[-6.45,-6.448,left,6.448],[right,-6.448,6.45,6.448],[left,-6.448,right,-half],[left,half,right,6.448]]){
      const x=(a+c)/2,z=(b+d)/2,w=c-a,l=d-b
      B(x,deck-.143,z,w,.266,l,m.flange)
      plate(x,z,w,l,deck,m.tread)
   }
   plate((left+right)/2,-(end+half)/2,right-left,half-end,deck,m.tread)
   B((left+right)/2,deck-.146,-(end+half)/2,right-left,.254,half-end,m.flange)
   for(let x of bay){
      B(x,deck+.548,.018,.088,1.146,2*half,m.flange)
      for(let z of [-half,0,half])B(x,deck+1.282,z,.107,2.612,.101,m.dull)
      B(x,deck+1.16,0,.136,.114,2*half,m.brass)
   }
   for(let dy of [.38,.719,1.096])B((left+right)/2,deck+dy,half,right-left,.081,.062,m.rail)
   for(let j=0;j<4;j++)B(left+(right-left)*j/3,deck+.532,half,.063,1.092,.071,m.flange)
   stairPortal(f,true)
   for(let s of both)framedOpening(f,true,s)
   for(let i=0;i<4;i++)G(0,deck,0,i*pi/2,()=>{
      const cut=i%2===0
      B(0,3.547,6.191,10.621,.532,.141,m.wall)
      B(0,3.264,6.162,10.787,.074,.213,m.trim)
      for(let t of both){
         const w=cut?4.267:5.364,x=t*(5.364-.5*w)
         B(x,1.579,6.219,w,3.34,.13,m.wall)
         B(x,.208,6.111,w,.321,.157,m.granite)
         B(x,1.014,6.125,w,.129,.082,m.brass)
         if(i===1&&t===1)continue
         B(t*3.657,2.511,6.119,.341,.679,.139,m.rivet)
         B(t*3.657,2.564,6.038,.269,.487,.089,m.glow)
         P(t*3.657,2.31,6.116,2.497,2.814,m.pools,pi)
      }
      B(5.679,1.846,5.679,1.571,3.726,.649,m.granite,pi/4)
      if(full){
         B(5.416,.941,5.416,1.701,.071,.176,m.brass,pi/4)
         B(5.424,2.911,5.424,1.632,.129,.138,m.rivet,pi/4)
      }
      B(0,3.559,5.392,10.978,.237,.254,m.flange)
      B(0,3.42,5.309,10.638,.043,.053,m.trim)
   })
   liftLobby(f,deck)
   B(-4.558,deck+1.871,2.517,.696,3.733,.711,m.frame)
   B(-4.558,deck+.255,2.517,.82,.51,.823,m.granite)
   sign(1,-4.558,deck+1.967,2.145,1.45,pi)
   for(let t of both){
      B(-4.558+t*.318,deck+1.144,2.135,.037,1.728,.054,m.brass)
      B(-4.558+t*.253,deck+3.37,2.178,.062,.139,.166,m.flange)
   }
   // The central opening in the ceiling exposes the armature above 6P.
   // Its circular return meets the lining under the statue's sandals.
   const rim=new T.Shape([[-6.327,-6.327],[6.327,-6.327],[6.327,6.327],[-6.327,6.327]].map(([x,z])=>new T.Vector2(x,z)))
   const hole=new T.Path()
   hole.absarc(centerX,centerZ,2.864,0,tau,false)
   rim.holes.push(hole)
   const ceiling=new T.ShapeGeometry(rim,28)
   add(ceiling.rotateX(pi/2).translate(0,deck+3.541,0),m.granite)
   ceiling.dispose()
   for(let r of [2.882,2.995,3.106]){
      const trim=new T.TorusGeometry(r,.054,5,74)
      add(trim.rotateX(pi/2).translate(centerX,deck+3.491,centerZ),r>3?m.rivet:m.flange)
      trim.dispose()
   }
   for(let j=-3;j<=3;j++){
      const x=j*1.463
      if(abs(j)>1){
         B(x,deck+3.514,0,.129,.157,10.879,m.beam)
         B(x,deck+3.461,0,.143,.041,10.907,m.flange)
      }
      if(abs(j)>2){
         B(0,deck+3.515,x,10.961,.167,.127,m.beam)
         B(0,deck+3.461,x,10.979,.044,.142,m.flange)
      }
   }
   for(let t of both){
      plate(t*1.882,0,.817,3.841,deck+3.504,m.glass)
      B(t*3.349,deck+3.381,-.036,.489,.061,2.755,m.glow)
   }
}

function stairPortal(f,top){
   const {m,G,B,sign,full}=f
   const y=top?deck:entrance,x=top?second:first
   const framemat=top?m.flange:m.granite
   G(0,y,-half,0,()=>{
      for(let u of [bay[0],(first+second)*.5,bay[1]]){
         B(u,1.53,.071,.241,3.052,.279,framemat)
         B(u,.209,.053,.324,.408,.344,m.granite)
         B(u,1.738,-.087,.149,2.593,.076,top?m.rivet:m.wall)
         B(u,2.716,-.077,.271,.159,.14,m.brass)
      }
      B(3.293,2.939,.093,3.977,.65,.306,framemat)
      B(3.297,2.628,.019,4.034,.081,.343,m.rivet)
      B(3.297,3.237,.018,4.02,.088,.353,m.trim)
      B(3.297,3.32,.047,4.112,.093,.358,framemat)
      sign(top?18:3,x,2.958,-.115,1.951,pi)
      B(x,2.542,.017,1.147,.061,.144,m.glow)
      // Glazed side light adjacent to the open stair.
      const sx=top?first:second
      B(sx,1.511,.076,1.587,2.114,.041,m.glass)
      for(let i of [-1,0,1])B(sx+.372*i,1.492,.05,.024,2.144,.037,m.flange)
      B(sx,1.61,.03,1.631,.056,.049,m.rivet)
      if(!top){
         for(let u of bay){
            B(u,1.57,1.091,.211,3.098,1.928,framemat)
            B(u,4.684,1.23,.34,3.032,2.431,m.wall)
         }
         B(3.264,4.717,.131,4.001,3.039,.234,m.wall)
         B(3.261,3.701,-.043,3.941,.069,.122,m.bronze)
      }
   })
}
function entryFurniture(f){
   const {m,B,G,P,k,full}=f
   // A desk lamp and fan of museum brochures give the desk a working
   // scale without moving its existing collision edge.
   G(-3.924,entrance+1.173,-.079,0,()=>{
      B(-.741,.053,-.137,.323,.073,.249,m.bronze)
      B(-.733,.297,-.141,.044,.429,.042,m.brass)
      B(-.727,.487,-.157,.441,.118,.183,sage,0,-.13)
      B(-.727,.453,-.242,.388,.045,.083,m.glow)
      for(let i=0;i<4;i++){
         B(.511+i*.127,.123,-.238,.111,.233,.11,i%2?blue:sage,0,-.164)
         B(.511+i*.127,.194,-.302,.094,.066,.011,m.ivory,0,-.164)
      }
      B(.693,.063,-.329,.616,.087,.041,m.rail)
      B(.031,.083,.171,.424,.047,.292,urn,.16)
      B(.023,.114,.174,.357,.019,.278,m.ivory,.16)
      if(full)for(let i=0;i<5;i++)B(.021,.128,.101+.032*i,.267,.006,.009,lead,.16)
   })
}
function initialStair(f,s){
   const {m,B,P,R,G,sign,plate,upright,line,full}=f
   const x=s*axis,span=helixBase-deck,tilt=s*atan2(span,run),len=hypot(run,span)
   for(let j=1;j<=straightSteps;j++){
      const [,y,z]=straight(s,j)
      B(x,y-rise*.5,z,.951,rise-.004,tread-.002,m.stair)
      plate(x,z,.941,tread-.006,y+.007,m.tread)
      B(x,y-.013,z+s*(tread/2-.017),.963,.053,.041,m.rail)
      if(full)B(x,y+.015,z+s*(tread/2-.051),.936,.006,.014,m.trim)
   }
   B(x,deck+span*.5-.15,s*run*.5,.951,.162,len+.261,m.dull,0,tilt)
   for(let t of both){
      const u=x+t*.473
      B(u,deck+span*.5+.149,s*run*.5,.071,.535,len+.142,m.flange,0,tilt)
      P(u,deck+span*.5+.651,s*run*.5,len,.573,m.mesh,pi/2,0,s*atan2(span,run))
      line(u,deck+.977,s*run,u,helixBase+.977,0,.044,m.brass)
      line(u,deck+1.109,s*run,u,helixBase+1.109,0,.021,m.rail)
      for(let j=0;j<=4;j++)upright(u,deck+.102+span*j/4,s*run*(1-j/4),1.022,.032,m.rail,6)
      B(u,deck+.503,s*(run+.038),.136,1.044,.116,m.flange)
      B(u,deck+1.041,s*(run+.038),.139,.047,.144,m.brass)
   }
   // Like the small direction panels at 7P, these sit beside the
   // flight. The middle of the stair remains unobstructed overhead.
   const sx=x+s*.946,sz=s*(run-.663)
   for(let t of both){
      B(sx+t*.287,deck+1.055,sz,.034,2.103,.041,m.rivet)
      B(sx+t*.287,deck+.034,sz,.109,.063,.132,m.flange)
   }
   B(sx,deck+1.886,sz,.883,.579,.091,m.flange)
   B(sx,deck+1.887,sz+s*.054,.805,.506,.044,s<0?m.stair:sage)
   sign(s===-1?4:5,sx,deck+1.942,sz+s*.115,.782,s===-1?pi:0)
   for(let t of both)B(sx+t*.046,deck+1.771,sz+s*.091,.033,.152,.031,m.rise,0,0,t*s*.679)
   B(x+s*.478,deck+1.227,s*(run-.27),.408,.51,.078,m.rail)
   B(x+s*.478,deck+1.226,s*(run-.268)+s*.052,.341,.402,.041,m.stair)
   for(let t of both)B(x+s*.478+t*.044,deck+1.267,s*(run-.27+.083),.038,.144,.023,m.rise,0,0,t*s*.698)
   B(x+s*.478,deck+1.193,s*(run-.27+.084),.036,.157,.022,m.rise)
   // Contrasting chevrons are visible even while looking down.
   for(let j=1;j<16;j+=5){
      const [,y,z]=straight(s,j)
      for(let t of both)B(x+t*.071,y+.021,z,.173,.011,.033,m.rise,-.466*t)
   }
}
function ribbons(f,s,lo,hi){
   const {m,geometry,line,upright,full,rail,path}=f
   const p=path(lo,hi,max(1,ceil((hi-lo)*1.43)),n=>arc(s,n,1.047))
   const band=(r,a,b,mat,rev=false)=>{
      const pos=[],idx=[],uv=[]
      for(let j=0;j<p.length;j++){
         const [x,h,z]=p[j]
         for(let y of [a,b]){
            pos.push(x*r/1.047,h+y,z*r/1.047)
            uv.push(j*.221,h+y)
         }
         if(j>0){
            const u=2*j
            if(rev)idx.push(u-2,u-1,u,u,u-1,u+1)
            else idx.push(u-2,u,u-1,u-1,u,u+1)
         }
      }
      geometry(pos,idx,mat,uv)
   }
   band(1.061,-.352,.394,m.shell);band(1.034,-.272,.384,m.flange,true)
   const tube=(r,y,w,mat)=>rail(p.map(([x,h,z])=>[x*r/1.047,h+y,z*r/1.047]),w,mat,full?6:4)
   tube(1.048,.39,.023,m.rail)
   tube(1.047,-.346,.024,m.rivet)
   tube(1.03,1.023,.034,m.rail)
   tube(1.022,.764,.018,m.rail)
   if(full)tube(1.028,.546,.018,m.rail)
   for(let j=lo;j<hi;j+=3.771){
      const [x,h,z]=arc(s,j,1.04)
      upright(x,h+.378,z,.658,.02,m.rail,5)
   }
   const [x,h,z]=arc(s,hi,1.04)
   upright(x,h+.369,z,.681,.021,m.rail,6)
}
function coil(f,s,start,end){
   const {m,B,full,geometry,rail,path,line}=f
   const pos=[],idx=[],uv=[],risers=[],ri=[],base=[],bi=[]
   const vertex=(n,r,h)=>[sin(phase(s,n))*r,h,cos(phase(s,n))*r]
   for(let i=start;i<=end;i++){
      const left=i-.5,right=i+.5,y=flightHeight(i),j=pos.length/3
      for(let a of [left,right])for(let r of [.197,1.052]){
         const p=vertex(a,r,y)
         pos.push(...p);uv.push(p[0],p[2])
         base.push(...vertex(a,r,y-.231))
      }
      idx.push(j,j+1,j+2,j+2,j+1,j+3)
      bi.push(j,j+2,j+1,j+2,j+3,j+1)
      const k=risers.length/3
      for(let h of [y-rise-.001,y])for(let r of [.197,1.052])risers.push(...vertex(left,r,h))
      ri.push(k,k+1,k+2,k+1,k+3,k+2)
      const t=phase(s,left)
      B(.621*sin(t),y+.009,.621*cos(t),.029,.018,.843,m.rail,t)
      if(i%10===7){
         for(let a of both)B((.703+a*.067)*sin(phase(s,i)),y+.018,(.703+a*.067)*cos(phase(s,i)),.038,.012,.174,m.rise,phase(s,i)+a*.497)
      }
   }
   geometry(pos,idx,m.tread,uv);geometry(risers,ri,m.flange);geometry(base,bi,m.flange)
   const from=start===1?0:start-.5,to=end===turnSteps?turnSteps:end+.5
   rail(path(from,to,max(2,ceil((to-from)*1.4)),n=>{
      const [x,y,z]=arc(s,n,.212)
      return [x,y+.964,z]
   }),.031,m.rail,5)
   for(let i=start+1;i<end;i+=5){
      const [x,y,z]=arc(s,i,.224)
      line(x,y+.019,z,x,y+.952,z,.017,m.flange,5)
   }
}
function ringPlate(f,y,inner,outer,mat,top=true,a=-pi,b=pi,count=56){
   const pos=[],idx=[],uv=[]
   for(let j=0;j<=count;j++){
      const t=a+j*(b-a)/count,i=j*2
      for(let r of [inner,outer]){
         const x=r*sin(t),z=r*cos(t)
         pos.push(x,y,z);uv.push(x,z)
      }
      if(i>0){
         if(top)idx.push(i-2,i-1,i,i,i-1,i+1)
         else idx.push(i-2,i,i-1,i,i+1,i-1)
      }
   }
   f.geometry(pos,idx,mat,uv)
}
function landing(f,i){
   const {m,B,G,sign,rail,path,line,upright,full}=f
   const [n,r]=rests[i],y=flightHeight(n)
   ringPlate(f,y,1.042,r,m.tread)
   ringPlate(f,y-.141,1.042,r,m.dull,false)
   const circle=(a,b,d,h,w,count)=>rail(path(a,b,count,t=>[d*sin(t),h,d*cos(t)]),w,m.rail,full?6:4)
   for(let h of [.049,.513,1.042])circle(-pi,pi,r-.04,y+h,h===1.042?.032:.022,41)
   for(let j=0;j<15;j++){
      const t=tau*j/15
      G(0,y,0,t,()=>{
         B(0,.514,r-.036,.033,1.027,.042,m.rail)
         B(0,-.069,r-.031,r*.416,.132,.064,m.flange)
         B(0,-.093,(r+1.041)*.5,.067,.117,r-1,m.flange)
      })
   }
   for(let s of both){
      const a=phase(s,n),b=a+pi
      for(let h of [.074,.46,.945])circle(a+.434,b-.434,1.073,y+h,h>.7?.032:.017,23)
      for(let j=0;j<7;j++){
         const t=a+.434+j*(pi-.868)/6
         upright(1.076*sin(t),y,1.076*cos(t),.943,.023,m.rail,6)
      }
      const t=a+.878
      sign(s<0?15:16,(r-.088)*sin(t),y+.727,(r-.088)*cos(t),.812,t+pi)
   }
   const t=phase(-1,n)
   sign(8+i,(r-.044)*sin(t),y+1.063,(r-.044)*cos(t),1.061,t+pi)
}
function doubleHelix(f){
   const {k,m,upright}=f,stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   upright(0,helixBase-1.317,0,crown-helixBase+2.401,.182,m.shell,14)
   for(let s of both){
      stage(function startStair(){initialStair(f,s)})
      for(let i=1;i<=turnSteps;i+=31){
         stage(function castTreads(){coil(f,s,i,min(turnSteps,i+30))})
      }
      let begin=0
      for(let [n] of rests.concat([[turnSteps+.073]])){
         const from=begin,to=n-1.244
         stage(function handrails(){ribbons(f,s,from,to)})
         begin=n+1.244
      }
   }
   for(let i=0;i<rests.length;i++)stage(function restStop(){landing(f,i)})
}

// A separate inward-facing lining fits the statue's changing section.
// The visitor sees visible seams, fluted folds, ribs, armature straps
// and the central lattice, with varied reflected light in each bay.
const torso=[
   [44.343,3.055,3.01,.046],[46.96,3.871,3.654,.311],
   [49.36,4.341,3.712,.66],[53.74,4.121,3.926,.783],[56.91,4.271,3.856,.917],
   [61.84,4.67,3.799,.513],[65.414,4.484,3.718,.051],[68.924,4.018,3.831,.121],
   [71.241,3.752,3.263,.221],[73.546,3.313,2.448,.044],[74.749,2.349,1.876,-.034],
   [75.917,1.612,1.487,.014],[76.918,1.734,1.705,-.041],[78.842,1.837,1.912,.058]
]
function radius(y){
   let j=1
   while(j<torso.length-1&&y>torso[j][0])j++
   const [a,x,z,c]=torso[j-1],[b,X,Z,C]=torso[j],t=(y-a)/(b-a)
   return [x+(X-x)*t,z+(Z-z)*t,c+(C-c)*t]
}
function backplate(y,t,inset=0){
   const [w,d,dx]=radius(y)
   const flutes=.103*sin(13*t+y*.373)+.071*sin(18*t-.297*y)+.086*cos(7*t+.539*y)
   const r=flutes*min(1,max(.18,(77-y)*.269))-inset
   return [dx+(w+r)*sin(t),y,(d+r)*cos(t)]
}
function lining(f,a,b){
   const {m,full,geometry,line,path,rail}=f
   const pos=[],idx=[],colors=[],n=full?116:76,count=ceil((b-a)/.426)
   for(let j=0;j<=count;j++)for(let i=0;i<=n;i++){
      const t=tau*i/n,y=a+(b-a)*j/count
      const [x,,z]=backplate(y,t)
      const glint=.84+.14*sin(t*22+y*.441)+.12*sin(t*9-y*.489)+.068*cos(y*5.113-t*14)
      const h=sin(.727*y+3.07*t)
      const tone=(y<75.2?.041:.111)+.021*h+.013*sin(y*.712)*cos(t*3)
      const s=max(.011,tone*glint)
      pos.push(x,y,z)
      colors.push(s*1.23,s*1.042,s*.912)
      if(i&&j){
         const k=j*(n+1)+i
         idx.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1)
      }
   }
   geometry(pos,idx,m.inner,null,colors)
   for(let i=0;i<24;i++){
      const t=i*tau/24
      const stripe=path(a,b,max(5,count-1),h=>backplate(h,t,.041))
      rail(stripe,i%3?.027:.058,i%3?m.flange:m.rivet,4)
   }
   for(let y=a+.237;y<b;y+=1.571){
      const pts=path(0,tau,91,t=>backplate(y,t,.042))
      rail(pts,.036,m.dull,4)
   }
}
const cage=[
  [45.073,2.261],[47.616,2.489],[51.044,2.482],[flightHeight(44),2.397],
  [flightHeight(64),2.238],[flightHeight(85),2.151],[flightHeight(106),2.007],
  [71.421,1.811],[73.767,1.468],[75.298,1.178]
]
function armature(f,j){
   const {m,B,G,line,upright,full,sign}=f
   const [y,d]=cage[j],[Y,D]=cage[j+1]
   const h=Y-y,z=(d+D)*.5,L=hypot(h,D-d),tilt=atan2(D-d,h)
   for(let i=0;i<4;i++)G(0,0,0,i*pi/2,()=>{
      const slope=hypot(L,D+d),roll=atan2(d+D,L)
      const x1=(d-D)*.5,x2=(D-d)*.5
      const height=(y+Y)/2
      // Slightly staggered angles have readable flanges at arm's length.
      for(let t of both){
         B(t*x1,height,z-.026*t,.157,slope,.087,m.frame,0,tilt,t*roll)
         if(full)B(t*x1+.082,height,z-.026*t,.041,slope,.142,m.beam,0,tilt,t*roll)
      }
      line(d,y,d,D,Y,D,.144,m.frame,6)
      B(0,y,d,2*d-.071,.228,.172,m.beam)
      B(0,y+.124,d,2*d-.022,.045,.258,m.frame)
      B(0,y-.12,d,2*d-.016,.054,.244,m.frame)
      B(d-.069,y,d-.151,.509,.58,.047,m.rivet)
      B(.014,height,z-.117,.26,.27,.047,m.flange)
      if(full){
         for(let t of both)for(let a of both){
            line(d-.068+t*.134,y+.167*a,d-.161,d-.068+t*.134,y+.167*a,d-.217,.034,m.beam,6)
            line(.081*t+.013,height+.087*a,z-.131,.081*t+.013,height+.087*a,z-.176,.024,m.beam,5)
         }
      }
      if(j<8){
         // Tensile ties leave the central stair cylinders unobstructed.
         for(let t of both){
            const target=backplate(y,i*pi/2+t*.462,.095)
            const tx=target[0]*cos(i*pi/2)-target[2]*sin(i*pi/2),tz=target[0]*sin(i*pi/2)+target[2]*cos(i*pi/2)
            line(t*(d-.29),y,d,tx,y,tz,.047,m.rivet,5)
            line(t*(d-.21),y+.591,d,tx,y,tz,.036,m.rivet,5)
         }
      }
      if(i===j%4||full&&i===(j+2)%4){
         B(0,y+.337,d-.207,.693,.251,.297,m.dull)
         B(0,y+.309,d-.37,.526,.152,.051,m.glow,0,-.218)
         B(0,y+.189,d-.248,.673,.034,.329,m.flange)
      }
   })
}
function shellHardware(f){
   const {k,m,rail,path,upright,G,line,full}=f
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   for(let [a,b] of [[44.343,53.74],[53.74,65.414],[65.414,73.546],[73.546,77.621]])stage(function drapery(){lining(f,a,b)})
   for(let j=0;j<cage.length-1;j++)stage(function truss(){armature(f,j)})
   stage(function boltedShaft(){
      for(let i=0;i<4;i++)G(0,0,0,i*pi/2,()=>{
         const p=cage.map(([y,d])=>[d-.129,y,d-.137])
         rail(p,.058,m.dull,5)
         if(full){
            for(let j=1;j<cage.length;j++){
               const [y,d]=cage[j-1],[Y,D]=cage[j]
               for(let t of [.61,.82]){
                  const z=d+(D-d)*t,h=y+(Y-y)*t
                  line(z,h,z-.07,z-.147,h,z-.206,.034,m.beam,5)
               }
            }
         }
      })
      for(let t of [-2.138,-.673,1.163,2.912]){
         const p=path(45.613,75.437,56,y=>backplate(y,t,.219))
         rail(p,.059,m.dull,6)
         if(full)for(let j=1;j<p.length;j+=4){
            const [x,y,z]=p[j]
            upright(x,y,z,.111,.077,m.frame,6)
         }
      }
   })
}

function crownGlass(k){
   const T=k.T,r=k.rng(1886)
   const map=k.tex(224,368,(g,w,h)=>{
      const back=g.createLinearGradient(0,0,w,h)
      back.addColorStop(0,'#b5c9d1b3');back.addColorStop(.38,'#afc3c744')
      back.addColorStop(.691,'#8a9ea55d');back.addColorStop(1,'#878573a9')
      g.fillStyle=back;g.fillRect(0,0,w,h)
      for(let x=0;x<w;x++){
         const f=Math.min(x,w-1-x)
         g.fillStyle='rgba(112,105,82,'+(.61*Math.exp(-f*.188))+')'
         g.fillRect(x,0,1,h)
      }
      for(let i=0;i<373;i++){
         const x=w*r(),y=h*r()
         g.fillStyle='rgba(250,242,215,'+(.14+r()*.35)+')'
         g.fillRect(x,y,.43+r()*1.168,.6+8*r()**5)
      }
      g.strokeStyle='#d7e5ee55';g.lineWidth=1.13
      for(let j=0;j<7;j++){
         const a=7+r()*12
         g.beginPath();g.moveTo(a,0);g.lineTo(a+1,h);g.stroke()
      }
   })
   const m=new T.MeshStandardMaterial({map,color:0xb2c7c9,transparent:true,opacity:.264,
      side:T.DoubleSide,depthWrite:false,metalness:.119,roughness:.263})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'Liberty crown • brushed glass'
   m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 dir=normalize(vViewPosition);
         vec3 R=inverseTransformDirection(reflect(-dir,normal),viewMatrix);
         float f=pow(max(0.,1.-abs(dot(dir,normal))),3.);
         float light=pow(max(0.,dot(R,normalize(vec3(.1,.92,-.162)))),19.);
         float ribs=pow(.5+.5*cos(13.*atan(R.x,R.z)),14.);
         outgoingLight=mix(outgoingLight,vec3(.67,.762,.783),.17+.51*f);
         outgoingLight+=vec3(.31,.26,.193)*light+vec3(.084,.077,.061)*ribs;
         diffuseColor.a*=.73+1.87*f;
         #include <opaque_fragment>`)
   }
   return m
}
function diadem(f){
   f.m.crownGlass??=crownGlass(f.k)
   const {k,m,B,G,P,T,R,add,geometry,rail,path,sign,full,line,upright}=f
   const y0=79.15,tilt=.098,p=cos(tilt),q=sin(tilt)
   const at=(t,y,r)=>[r*sin(t),y0+y*p-r*cos(t)*q,y*q+r*cos(t)*p]
   const circle=(a,b,r,y,w,mat,n)=>rail(path(a,b,n,t=>at(t,y,r)),w,mat,full?7:5)
   const opening=1.94,angle=2*opening/25
   // A compact diamond-plate platform with openings on opposite sides
   // of the central shaft. Rails curve away from the arriving visitor.
   ringPlate(f,crown,1.046,1.896,m.tread)
   ringPlate(f,crown-.149,1.046,1.891,m.dull,false)
   for(let s of both){
      const a=s*pi*.5
      const b=a+.427,c=a+pi-.428
      ringPlate(f,crown,.303,1.057,m.tread,true,a+.154,a+.406,7)
      for(let h of [.099,.481,.756,1.035]){
         rail(path(b,c,31,t=>[1.029*sin(t),crown+h,1.029*cos(t)]),h>1?.032:.019,m.rail)
      }
      for(let j=0;j<=7;j++){
         const t=b+j*(c-b)/7
         upright(1.028*sin(t),crown-.089,1.028*cos(t),1.147,.024,m.rail,6)
      }
      const x=s*.797
      rail([[s*.203,crown+1.006,0],[x,crown+1.012,-s*.267],[s*.938,crown+1.023,-s*.43]],.028,m.rail,6)
   }
   // Each of the 25 apertures looks out into the live harbor.
   // Grooved sheet copper wraps the ceiling behind the windows.
   const pos=[],colors=[],idx=[]
   function span(fn,n,count){
      let start=pos.length/3
      for(let j=0;j<=count;j++)for(let i=0;i<=n;i++){
         const [x,y,z,value,r=1.083,g=1.018,b=.881]=fn(i/n,j/count)
         pos.push(x,y,z);colors.push(value*r,value*g,value*b)
         if(i&&j){
            const k=start+j*(n+1)+i
            idx.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k)
         }
      }
   }
   span((u,v)=>{
      const t=u*tau,[x,y,z]=at(t,.155,1.92)
      const tint=.233+.171*v+.017*cos(t*25)+.039*cos(t*6)
      return [x,77.297+v*(y-77.297),z,tint]
   },130,4)
   span((u,v)=>{
      const t=opening+u*(tau-2*opening)
      return [...at(t,.132+v*.754,1.943),.186+.03*sin(41*t)+.058*sin(pi*v)]
   },84,3)
   span((u,v)=>{
      const t=tau*u,a=v*pi/2
      const wave=cos(48*a+1.046*sin(t*11)+1.13*sin(t*3.42))
      const h=.811*sin(a)+.034*wave
      const tint=.188+.136*(1-v)+.077*wave+.044*cos(t*6)+.017*sin(t*53)
      return [...at(t,.851+h,2.015*cos(a)),tint]
   },full?126:84,full?64:38)
   geometry(pos,idx,m.inner,null,colors)
   for(let j=0;j<13;j++){
      const t=tau*j/13
      const p=path(0,pi/2,21,v=>at(t,.799+sin(v)*.758,1.976*cos(v)))
      rail(p,j%3?.027:.043,m.rivet,6)
      if(j%2===1)continue
      for(let i=2;i<=14;i+=4){
         const [x,y,z]=p[i]
         upright(x,y-.048,z,.054,.036,m.flange,5)
      }
   }
   for(let [r,h,w,mat] of [[1.903,.109,.061,m.rivet],[1.924,.158,.026,m.rail],[1.982,.809,.066,m.flange],[2.008,.883,.034,m.beam],[1.646,1.317,.024,m.frame]]){
      circle(0,tau,r,h,w,mat,93)
   }
   for(let i=0;i<=25;i++){
      const t=-opening+i*angle
      const a=at(t,.136,1.921),b=at(t,.822,1.991)
      line(...a,...b,.032,m.dull,8)
      line(...at(t,.178,1.897),...at(t,.789,1.957),.013,m.flange,7)
      // Small strap plates, seal channels and countersunk fasteners.
      for(let [h,r] of [[.211,1.874],[.751,1.943]]){
         const [x,y,z]=at(t,h,r)
         B(x,y,z,.084,.109,.029,m.rivet,t,-.101)
         B(...at(t,h-.008,r-.019),.048,.056,.016,m.flange,t,-.101)
         line(...at(t,h-.008,r-.025),...at(t,h-.008,r-.043),.014,m.rail,8)
      }
      if(i%2===0){
         line(...at(t,-1.311,1.852),...at(t,.129,1.899),.023,m.rivet,6)
         for(let j=0;j<5;j++)line(...at(t,-1.011+.237*j,1.875),...at(t,-1.011+.237*j,1.835),.012,m.beam,6)
      }
      if(i===25)continue
      const u=t+angle*.5
      rail(path(0,1,9,v=>at(t+v*angle,.723+.084*sin(pi*v),1.965)),.017,m.dull,5)
      line(...at(t,.193,1.909),...at(t+angle,.193,1.909),.016,m.dull,5)
      for(let v of [t+.018,t+angle-.018])line(...at(v,.191,1.928),...at(v,.764,1.986),.009,m.dull,4)
      // Recessed clasp on every fourth pane.
      if(i%4===2){
         B(...at(u,.184,1.852),.123,.048,.079,m.flange,u)
         B(...at(u,.215,1.833),.049,.064,.046,m.rivet,u)
         B(...at(u,.251,1.806),.112,.019,.056,m.rail,u,0,.126)
      }
      const pts=[at(t,.181,1.931),at(t+angle,.181,1.931),at(t,.829,2.003),at(t+angle,.829,2.003)]
      geometry(pts.flat(),[0,1,2,1,3,2],m.crownGlass,[0,0,1,0,0,1,1,1])
      if(!full)continue
      for(let u of [.127,.911]){
         const a=t+u*angle
         line(...at(a,.161,1.913),...at(a,.161,1.857),.013,m.rivet,6)
      }
   }
   for(let i=0;i<23;i++){
      const t=opening+(tau-2*opening)*i/22
      line(...at(t,-1.119,1.828),...at(t,.825,1.909),i%4===0?.037:.021,m.frame,5)
   }
   // Rail sockets, a cap with a bolted lip and a recessed lamp rose.
   upright(0,crown+.982,0,.046,.196,m.flange,24)
   upright(0,crown+1.059,0,.044,.211,m.rail,24)
   upright(0,crown+1.109,0,.026,.183,m.dull,24)
   upright(0,crown+1.132,0,.015,.137,m.rivet,24)
   for(let j=0;j<8;j++){
      const t=tau*j/8
      upright(.158*sin(t),crown+1.133,.158*cos(t),.014,.012,m.rail,6)
   }
   for(let s of both){
      for(let h of [.33,.691,1.013])line(0,crown+h,0,.182*s,crown+h,-.036*s,.041,m.rail,7)
      const a=s*pi/2+.427
      upright(1.028*sin(a),crown-.003,1.028*cos(a),.066,.057,m.rivet,8)
   }
   upright(0,80.433,0,.247,.103,m.flange,11)
   upright(0,80.227,0,.405,.042,m.dull)
   upright(0,80.166,0,.087,.102,m.rivet)
   upright(0,80.214,0,.024,.119,m.bronze,14)
   k.sphere(0,80.083,0,.088,.113,.087,m.glow)
   sign(14,0,79.282,-1.826,1.243)
   for(let t of both)B(.514*t,79.246,-1.876,.049,.378,.18,m.flange)
}
function finders(f){
   const {m,G,B,P,upright,line,k,T,add,full}=f
   const v=scopes[1],x=8.377,z=-1.795,a=pi-v.yaw
   if(!m.optic){
      const map=k.tex(192,192,(g,w,h)=>{
         const d=g.createRadialGradient(82,72,1,94,93,102)
         for(let [t,c] of [[0,'#173244'],[.477,'#123344'],[.751,'#0a2028'],[.822,'#081623'],[.913,'#37717c'],[.983,'#101817']])d.addColorStop(t,c)
         g.fillStyle=d;g.fillRect(0,0,w,h)
         const r=k.rng(1965)
         const sky=g.createLinearGradient(0,18,0,123)
         sky.addColorStop(0,'#98dfe4a5');sky.addColorStop(.65,'#75b5c3ab');sky.addColorStop(1,'#3a617b6e')
         g.fillStyle=sky;g.beginPath()
         g.moveTo(14,88);g.quadraticCurveTo(36,16,108,15);g.lineTo(176,53);g.lineTo(176,84)
         g.quadraticCurveTo(72,66,14,109);g.fill()
         for(let i=0;i<26;i++){
            const x=12+i*6.5,y=68+r()*23
            g.fillStyle='rgba(8,12,32,'+(.3+.4*r())+')';g.fillRect(x,y,7,106-y)
         }
         g.strokeStyle='#b9dbef91';g.lineWidth=1.81;g.beginPath();g.arc(96,96,78,3.362,4.713);g.stroke()
         g.fillStyle='#ecf5efcd';g.beginPath();g.ellipse(52,41,16,4,-.602,0,tau);g.fill()
         g.fillStyle='#c4f5efab';g.beginPath();g.arc(69,30,2.58,0,tau);g.fill()
         g.fillStyle='#a464937a';g.beginPath();g.arc(136,147,8.626,0,tau);g.fill()
      })
      m.optic=new T.MeshBasicMaterial({map})
      const name=k.tex(384,104,(g,w,h)=>{
         g.fillStyle='#413f36';g.fillRect(0,0,w,h)
         g.lineWidth=3;g.strokeStyle='#b5965e';g.strokeRect(5,5,w-10,h-10)
         g.fillStyle='#e6d7aa';g.textAlign='center'
         g.font='bold 36px Georgia';g.fillText('ELLIS  ISLAND',192,49)
         g.font='23px Arial';g.fillText('N E W   Y O R K   H A R B O R',192,83)
      })
      m.badge=new T.MeshBasicMaterial({map:name})
      m.rubber=new T.MeshStandardMaterial({color:0x26282a,roughness:.704,metalness:.112})
      m.powder=new T.MeshStandardMaterial({color:0x476360,roughness:.361,metalness:.335})
   }
   G(x,deck,z,a,()=>{
      const ring=(x,y,z,r,w,mat,n=30)=>{
         const g=new T.TorusGeometry(r,w,full?7:5,n)
         add(g.translate(x,y,z),mat);g.dispose()
      }
      upright(0,.007,0,.066,.226,m.powder,19)
      upright(0,.079,0,.071,.147,m.bronze,16)
      upright(0,.147,0,1.047,.083,m.powder,16)
      upright(0,.153,0,.096,.099,m.rail,16)
      upright(0,1.181,0,.164,.136,m.brass,19)
      upright(0,1.338,0,.051,.159,m.powder,18)
      B(0,1.416,0,.47,.068,.161,m.frame)
      B(0,1.501,.012,.377,.253,.351,m.powder)
      B(0,1.641,.09,.273,.056,.162,m.powder)
      B(0,1.423,-.188,.352,.113,.054,m.brass)
      P(0,1.422,-.22,.323,.088,m.badge,pi)
      for(let s of both){
         const u=.096*s,y=1.584
         B(.211*s,1.502,0,.061,.226,.148,m.frame)
         line(u,y,-.184,u,y,.244,.091,m.bronze,18)
         line(u,y,.211,u,y,.309,.093,m.powder,20)
         line(u,y,.307,u,y,.337,.097,m.dull,20)
         line(u,y,-.208,u,y,-.177,.091,m.rivet,24)
         line(u,y,-.229,u,y,-.204,.079,m.rail,24)
         line(u,y,-.266,u,y,-.225,.073,m.rubber,26)
         line(u,y,-.268,u,y,-.26,.066,m.powder,24)
         ring(u,y,-.266,.069,.0081,m.rubber)
         ring(u,y,-.269,.055,.0032,m.brass)
         ring(u,y,-.271,.0477,.0039,m.rail)
         ring(u,y,-.211,.077,.0046,m.brass)
         const lens=new T.CircleGeometry(.0445,32)
         add(lens.rotateY(pi).translate(u,y,-.2717),m.optic);lens.dispose()
         if(full)for(let i=0;i<25;i++){
            const a=i*tau/25
            B(u+sin(a)*.0725,y+cos(a)*.0725,-.243,.0039,.0041,.028,m.dull,0,0,-a)
         }
         line(.183*s,1.551,.026,.29*s,1.551,.026,.072,m.brass,16)
         line(.259*s,1.551,.026,.311*s,1.551,.026,.063,m.rail,16)
         line(.279*s,1.422,.022,.285*s,1.292,-.089,.027,m.rail,11)
         line(.284*s,1.319,-.069,.287*s,1.119,-.191,.035,m.rubber,13)
         B(s*.182,1.424,-.205,.025,.112,.027,m.powder)
         for(let t of both)line(s*.182,1.423+t*.038,-.226,s*.182,1.423+t*.038,-.213,.007,m.rail,6)
      }
      B(0,1.01,-.092,.131,.239,.053,m.rivet)
      B(0,1.083,-.127,.088,.014,.019,black)
   })
}
function prepareView(group,eye,site){
   const d=group.userData
   if(d.statueStart==null||d.stairEnd==null)return
   const [x,z]=site.toLocal(eye.x,eye.z),h=eye.y-site.Y
   const r=hypot(x-centerX,z-centerZ)
   const body=h>44.081&&h<80.73&&r<3.071
   const inside=h>16.52&&h<46.927&&max(abs(x),abs(z))<11.1
   const entry=h>13&&h<24.9&&z< -8&&z> -39.433&&abs(x)<.542-.23*z
   const front=h>34.9&&h<53.481&&abs(z)<20.022&&abs(x)<12.54
   const lower=inside||entry||front
   const upper=body||inside&&h>35.166||front
   const visibility=Number(body)+Number(lower)*2+Number(upper)*4
   if(visibility===d.libertyVisibility)return
   d.libertyVisibility=visibility
   for(let i=d.statueStart;i<d.statueEnd;i++)group.children[i].visible=!body
   for(let i=d.stairStart;i<d.stairEnd;i++){
      const item=group.children[i]
      item.visible=i<d.topStart?lower:upper
   }
}
function build(k){
   const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const m=finishes(k),f=tools(k,m)
   stage(function begin(){
      k.flush();k.parent.userData.stairStart=k.parent.children.length
   },function entranceHall(){pedestalRoom(f)})
   for(let i=0;i<8;i++)stage(function pedestalStairs(){switchback(f,i)})
   stage(function gallery(){observation(f);finders(f)},function enterStatue(){
      k.flush();k.parent.userData.topStart=k.parent.children.length
   })
   k.group(centerX,0,centerZ,angle,()=>{
      stage(function helixFrame(){shellHardware(f)},function climb(){doubleHelix(f)},function crownInterior(){diadem(f)})
   })
   stage(function finishClimb(){
      k.flush();k.parent.userData.stairEnd=k.parent.children.length
   })
}
window.LibertyAscent={helix,lifts,scopes,waypoints,walk,block,prepareView,shell,collar,panelDoor,build}
})()
