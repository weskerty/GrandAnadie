// The St Marks Place entrance, adjoining lawns and the two western play
// areas. The local origin is the old Avenue A gate centre. Positive X
// points into the park and Z follows Avenue A south. See research/tompkins.
;(()=>{
'use strict'
const {sin,cos,sqrt,hypot,min,max,round,ceil,floor,abs,atan2,PI}=Math
const S=sin(.06274657313916199),C=cos(.06274657313916199),X=1072.32221262442,Z=-1208.33017053704
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
const world=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
const tau=2*PI
let ground=()=>0
const grade=(x,z)=>ground(X+x*C+z*S,Z-x*S+z*C)
const iron=0x302f2e,ink=0x252626,metal=0x666963,cap=0x544c47
// Existing survey stems on rubber paving and narrow ground strips left
// out by the borough road checks. X, Z, diameter, survey species,
// neighbourhood return in quarter metres, estimated ground offset.
const stems=[
 [1.49,-65.44,.279,5,46,-.19],[1.40,-56.88,.33,5,49,-.19],
 [30.97,-56.31,.711,0,73],[22.26,-53.12,.127,0,55],
 [31.39,-52.27,.711,6,76],[28.47,-48.89,.66,3,77],
 [16.8,-44.94,.457,6,69],[10.03,-43.95,.584,6,70],
 [26.45,-43.31,.127,0,70],[1.39,-38.38,.076,10,50,-.19],
 [14.03,-34.81,.152,0,38],[40.44,-34.64,.584,1,65],
 [24.43,-32.57,.178,0,23],[1.04,-28.51,.076,10,69,-.19],
 [11.98,-27.44,.305,10,53],[18.29,-27.02,.127,0,56],
 [23.48,-21.68,.178,0,66],[1.66,-20.84,.737,6,87,-.19],
 [15.81,-19.76,.61,5,67],[4.70,-19.48,1.27,6,85],
 [16.53,-18.09,.178,0,68],[9.51,-14.18,.254,0,84],
 [6.69,-13.98,.254,0,84],[22.54,-13.75,.66,12,65],
 [12.95,-13.69,.152,52,70],[.47,-7.76,.229,0,84,-.19],
 [1.55,18.49,.33,5,55,-.19]
]
function coversPlay(x,z){
 return abs(x-1101.47)<.06&&abs(z+1241.93)<.06||
        abs(x-1077.97)<.06&&abs(z+1243.58)<.06
}
// These path edges are rounded in plan. Irregular gate intervals and
// missing lengths leave the sidewalks and mapped paths connected.
const rails=[
 [0,[[0,-68],[0,-56.2],[0,-34],[0,-17.4],[0,-11],[0,-4.49]]],
 [0,[[0,3.45],[0,16.5],[0,33],[0,46],[0,58.7]]],
 [1,[[.08,-4.47],[3.89,-4.28],[7.66,-5.76],[9.38,-7.01],[12.92,-8.62],[15.69,-8.88],[19.75,-9.13],[25.82,-12.58],[31.44,-16.47],[35.02,-19.59],[38.71,-24.52],[41.22,-30.29],[42.07,-33.74],[41.95,-41.52],[40.63,-46.31]]],
 [1,[[38.89,-50.36],[35.39,-54.92],[32.12,-57.66],[29.6,-59.21],[25.25,-61.03],[18.92,-56.17],[3.43,-56.05],[.09,-55.91]]],
 [1,[[3.48,-56.07],[3.14,-44.17],[3.02,-33.58],[2.88,-24.02],[2.72,-10.27],[2.71,-4.29]]],
 [2,[[.09,3.38],[4.13,4.64],[7.89,6.32],[9.34,7.78],[9.84,14.32],[10.28,20.49],[11.39,25.33],[13.54,31.9],[16.66,39.53],[19.64,46.43],[18.62,49.02],[12.98,52.29],[9.42,54.44],[4.57,58.89]]],
 [2,[[.05,58.7],[3.79,58.79]]],
 [2,[[27.43,43.58],[24.44,39.08],[21.48,34.97],[19.17,30.37],[17.56,25.17],[16.41,19.47],[15.77,14.92],[16.07,7.24],[17.21,2.86],[18.59,.13],[20.58,-1.19],[29.43,-3.06],[33.51,-5.11],[37.17,-7.37],[38.97,-7.32],[40.31,-6.45],[41.01,-5.37],[41.61,.09],[42.26,4.93],[43.82,10.38],[46.26,16.81],[50.05,23.31],[54.51,28.89],[55.16,31.63],[54.06,33.5],[45.17,40.17],[40.53,43.49],[36.94,44.77],[33.49,45.17],[29.79,44.55]]],
 [2,[[47.59,9.11],[48.06,1.83],[47.03,-4.73],[46.96,-11.88],[47.97,-19.03],[49.63,-23.36],[51.73,-25.43],[55.74,-26.79],[59.4,-25.71],[61.86,-22.91],[63.01,-18.07],[63.01,-6.83],[63.92,-.34],[66.43,7.56],[70.24,14.04],[70.85,17.12],[69.54,20.73],[64.61,25.63],[62.9,26.41],[60.48,25.85],[59.49,24.91],[52.47,13.87],[49.68,7.46],[48.07,1.94]]]
]
// Seat positions follow the longer tangent sections on the hard side
// of the edges. The back is on local -Z and the open side faces +Z.
const seats=[
 [4.26,3.91,-.34,2.1],[12.43,-7.51,.39,2.22],[15.34,-7.84,.11,2.22],
 [17.38,.53,-2.16,1.925],[21.24,-2.144,-2.91,2.06],[24,-2.86,-2.91,2.08],
 [10.72,11.36,PI/2-.069,2.18],[10.98,14.13,PI/2-.069,2.18],
 [14.52,13.37,-PI/2+.02,2.17],[12.81,25.79,1.836,2.26],
 [21.32,44.77,1.944,2.2],[23.96,41.38,-1.047,2.22],
 [29.88,46.14,-.19,2.15],[36.77,46.16,.178,2.11],
 [44.59,8.27,1.821,2.23],[45.28,10.87,1.88,2.18],
 [46.12,-8.46,-PI/2,2.14],[46.17,-11.13,-PI/2,2.12],
 [50.7,-20.9,PI/2,2.13],[42.65,-26.59,1.12,2.16],
 [42.67,-39.56,PI/2,2.15],[16.76,-34.48,-2.09,1.91],
 [24.52,-38.78,-PI/2,2.03],[24.41,-36.13,-PI/2,2.03]
]
const lamps=[[6.46,6.29],[19.6,-.63],[33.32,-14.31],[11.21,26.36],[26.96,44.29],[35.91,-6.48],[50.7,21.31],[56.09,-26.35],[34.74,-56.73]]
const gateEnds=[-4.183,3.137]
// The extended leaf swings inside the gate along the paving.
const leaves=[[[.2,-3.801],[3.49,-3.604]],[[.2,2.766],[3.34,3.682]]]
const solids=[]
function barrier(x,z,u,v,r){
 const dx=u-x,dz=v-z
 solids.push({x,z,dx,dz,r:r*r,a:min(x,u)-r,b:min(z,v)-r,c:max(x,u)+r,d:max(z,v)+r,l:1/(dx*dx+dz*dz||1)})
}
function point(x,z,r){barrier(x,z,x,z,r)}
for(const [,p] of rails)for(let j=1;j<p.length;j++)barrier(...p[j-1],...p[j],.105)
for(const p of leaves)barrier(...p[0],...p[1],.089)
for(const z of gateEnds)point(0,z,.347)
for(const [x,z,d] of stems)point(x,z,.46*d+.04)
// Light understory in the shaded opening and two replacements
// suggested by the public spring 2023 photographs. These accents
// are inferred and are kept separate from the registered trunks.
const young=[
 [1.85,-6.87,-.061,4.72,1.818,.094,10,1.541],
 [1.31,-12.18,-.061,3.66,1.381,.083,0,2.23],
 [4.976,7.615,-.061,4.825,1.973,.106,10,1.1],
 [18.983,4.206,-.173,6.421,2.911,.145,10,3.83],
 [36.17,-3.343,-.173,4.987,2.263,.111,10,1.614]
]
const cans=[[7.42,5.01],[9.48,-5.07],[14.764,18.62],[31.03,46.39],[29.64,-12.69],[48.48,-12.01]]
for(let [x,z] of cans)point(x,z,.278)
for(let [x,z] of young)point(x,z,.075)
const guarded=[stems[2],stems[6],stems[11],stems[18],stems[19],stems[23]]
for(let [x,z,d] of guarded){
   const radius=.713+d*.623
   for(let s of [-1,1]){
     barrier(x-radius,z+s*radius,x+radius,z+s*radius,.039)
     barrier(x+s*radius,z-radius,x+s*radius,z+radius,.039)
   }
}
for(const [x,z] of lamps)point(x,z,.114)
for(const [x,z,a,w] of seats){
 const d=.5*w-.202
 barrier(x-cos(a)*d,z+sin(a)*d,x+cos(a)*d,z-sin(a)*d,.25)
}
function block(u,z){
 const x=u+30
 if(x< -1||z< -69||z>60||x>73)return false
 for(const s of solids){
   if(x<s.a||x>s.c||z<s.b||z>s.d)continue
   const dx=x-s.x,dz=z-s.z,t=min(1,max(0,(dx*s.dx+dz*s.dz)*s.l))
   if((dx-t*s.dx)**2+(dz-t*s.dz)**2<s.r)return true
 }
 return false
}
function trees(k){
 const rows=stems.map(([x,z,d,s,q,a=.012],i)=>{
    // Thin returns can include the next crown. Preserve subordinate
    // stems under the mature planes and bound their share of that height.
    const mature=min(1,max(0,(d-.126)*2.68))
    const h=min(4.15+25.1*d,(q*.25+1.15)*(.61+.39*mature))
    const r=min(1.042+13.73*d,h*(.382+.186*mature))*(.959+.079*cos(i*10))
    return [x,grade(x,z)+a,z,h,r,d,s,1.274+i*2.401]
 })
 for(const [x,z,q,h,r,d,s,a] of young)rows.push([x,grade(x,z)+q,z,h,r,d,s,a])
 k.world?.motion?.t?.planted?.(rows,{name:'Tompkins · west playground'})
}

function paintSigns(k){
 const r=k.rng(3157)
 return k.paintedSurface(k.shared,'tpkPlates',384,640,(c,w,h)=>{
   c.fillStyle='#3e413b';c.fillRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle'
   function line(s,x,y,face,color='#f3f2e5'){
     c.font=face;c.fillStyle=color;c.fillText(s,x,y)
   }
   function frame(x,y,w,h,r){
     c.lineWidth=5;c.strokeStyle='#f3f2e5'
     c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()
   }
   function circle(x,y,q,width){
     c.beginPath();c.arc(x,y,q,0,tau);c.lineWidth=width;c.stroke()
   }
   frame(11,11,362,362,7)
   line('TOMPKINS',192,63,'bold 47px Georgia')
   line('SQUARE',192,128,'bold 47px Georgia')
   line('PARK',192,193,'bold 47px Georgia')
   circle(192,290,62,6)
   const branch=[[0,-45],[8,-31],[15,-34],[12,-17],[28,-24],[28,-16],[42,-14],[33,-6],[36,0],[24,4],[31,12],[20,14],[21,22],[8,20],[4,23]]
   c.beginPath()
   for(let i=0;i<=branch.length*2-2;i++){
      const d=i<branch.length?1:-1,[x,y]=branch[d===1?i:2*branch.length-2-i]
      c.lineTo(192+d*x,293+y)
   }
   c.lineJoin='round';c.closePath();c.lineWidth=5;c.stroke()
   c.beginPath();c.moveTo(192,312);c.lineTo(191,330);c.stroke()
   c.fillStyle='#34382f';c.fillRect(0,384,384,256)
   frame(11,395,362,234,7)
   circle(181,430,15,3)
   c.beginPath();c.moveTo(170,419);c.lineTo(192,441);c.moveTo(172,433);c.lineTo(188,433);c.stroke()
   line('i',212,431,'bold 26px Georgia')
   line('No smoking within the park',192,467,'bold 22px Georgia')
   line('No fumar dentro del parque',192,499,'bold 21px Georgia')
   line('公园范围内禁止吸烟',192,535,'bold 19px sans-serif')
   circle(192,578,17,3)
   line('NYC PARKS',192,609,'bold 9px sans-serif')
   for(let i=0;i<80;i++){
     c.fillStyle=r()<.6?'#181d1c32':'#ecdec339'
     c.fillRect((r()<.5?0:376)+r()*8,r()*h,r()*1.8,r()*6)
   }
 },pixels=>{
   for(let i=0;i<pixels.length;i+=4){
     let w=(r()-.5)*10
     for(let j=i;j<i+3;j++)pixels[j]+=w
   }
 },.59)
}
function gate(k,lod){
 const {box:B,rod:R,T}=k,r=k.rng(24736)
 const plate=lod?null:paintSigns(k)
 function label(x,y,w,h,id){
    B(x,y,.108,w+.008,h+.008,.022,0x9b9b8e)
    B(x,y,.122,w,h,.012,0x333730)
    if(lod)return
    const g=new T.PlaneGeometry(w-.006,h-.006),uv=g.getAttribute('uv')
    const bottom=id?.002:.402,top=id?.398:.998
    for(let i=0;i<4;i++)uv.setY(i,bottom+(top-bottom)*uv.getY(i))
    g.translate(x,y,.13)
    k.add(g,plate)
    for(let a of [-1,1])for(let b of [-1,1]){
       const X=x+a*w*.393,Y=y+b*h*.296
       R(X,Y,.129,X,Y,.142,.0081,0xadaca6,6)
    }
 }
 for(const [j,z] of gateEnds.entries()){
   const q=j?1:-1
   k.group(-.008,grade(0,z),z,-PI/2,()=>{
     B(0,.774,0,.61,1.759,.575,lod?0x54443f:0x413735)
     if(!lod){
       // Recessed mortar in a staggered bond. Preserve uneven coats
       // of brown paint above the reddish exposed joints at the top.
       const shades=[0x514439,0x483d36,0x453932,0x59493e,0x4b4038,0x53443e,0x5c4c42]
       for(let i=0;i<21;i++){
          const y=.036+i*.07873
          for(let a=0;a<4;a++)k.group(0,0,0,a*PI/2,()=>{
            const w=a%2?.572:.622,span=w/3,n=(i+a)%2?4:3
            let cursor=-w*.5
            for(let m=0;m<n;m++){
               const dx=n===4&&(m===0||m===3)?span*.5:span
               const x=cursor+dx*.5,tint=i>17&&r()<.31?0x825746:shades[floor(r()*shades.length)]
               const plane=a%2?.304:.286
               B(x,y,plane,dx-.004,.071+r()*.003,.009+r()*.0038,tint)
               if(i>16&&r()<.43||i<4&&r()<.127){
                 const f=(r()-.5)*dx*.67
                 B(x+f,y-.026,plane+.0062,.01+.042*r(),.013,.0028,0x8f5941)
               }
               cursor+=dx
            }
          })
       }
       B(0,1.667,0,.622,.033,.595,0x342f2c)
     }
     B(0,1.722,0,.643,.094,.61,0x463e38)
     B(0,1.775,0,.626,.019,.596,0x685c50)
     for(let a of [-1,1])B(.339*q,.881+a*.52,.076,.063,.055,.184,0x332d27)
     // Face the Avenue A approach. Keep the iron behind the plate.
     label(q*1.061,.816,.694,.694,0)
     if(!j)label(q*1.061,1.385,.513,.336,1)
   })
 }
 for(const [[x,z],[u,v]] of leaves){
   const l=hypot(u-x,v-z),n=round(l/.147),yaw=atan2(z-v,u-x)
   k.group(x,grade(x,z),z,yaw,()=>{
     for(let e of [0,l]){
       B(e,.786,0,.061,1.39,.071,ink)
       if(!lod)B(e,.827,.004,.067,.073,.082,metal)
     }
     for(let y of [.131,1.211,1.452])B(l*.5,y,0,l,.044,.054,iron)
     if(!lod){
       for(let a=1;a<n;a++)B(l*a/n,.792,0,.019,1.315,.022,a%7?iron:ink)
       for(let y of [.27,1.38]){
         R(.009,y-.051,.015,.009,y+.051,.015,.056,0x504337,8)
         R(-.19,y,.026,-.01,y,.026,.031,iron,6)
       }
       B(l-.065,.827,.033,.17,.09,.045,0x4a4841)
       R(l-.104,.812,-.084,l-.104,.812,.126,.022,0x7d766d,7)
       B(l-.112,.952,-.06,.03,.371,.028,0x77675a)
     }
   })
 }
}
// Narrow bars beyond the entrance keep a shadow and a continuous
// silhouette in both axial views. The foreground gate uses solid iron.
function rods(k){
 const {T}=k,p=[],n=[],idx=[]
 function bar(x,y,z,h,d,a){
   const c=cos(a)*d*.582,s=sin(a)*d*.582
   for(let j=0;j<2;j++){
     const u=j?s:c,v=j?c:-s,i=p.length/3
     p.push(x-u,y,z-v,x+u,y,z+v,x+u,y+h,z+v,x-u,y+h,z-v)
     for(let t=0;t<4;t++)n.push(-v/d*1.718,0,u/d*1.718)
     idx.push(i,i+1,i+2,i,i+2,i+3)
   }
 }
 function finish(){
   if(!p.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setIndex(idx)
   const mat=k.shared.tpkSpindles??=new T.MeshStandardMaterial({color:0x2e302e,side:T.DoubleSide,roughness:.713})
   k.add(g,mat)
 }
 return {bar,finish}
}
function rail(k,[kind,pts],lod,batch){
 const {box:B}=k,eco=k.eco
 const street=!kind,play=kind===1,h=street?1.521:play?1.552:1.028
 const spacing=street?.148:play?.132:.136
 const step=lod?.778:eco&&kind?.201:spacing
 const c=street?0x3c3732:play?0x28292a:0x2d3130
 const r=k.rng(232+floor(103*pts[0][1]))
 let current=0
 function post(x,z,y,a){
    const w=street?.043:kind===1?.046:.039
    B(x,y+.5*h-.022,z,w,h+.108,w,c,a)
    if(!lod&&!eco&&x<24&&abs(z)<30){
      B(x,y+.131,z,w+.022,.07,w+.022,ink,a)
      B(x,y+h+.025,z,w+.009,.016,w+.009,0x4a4843,a)
    }
 }
 for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[u,v]=pts[i],dx=u-x,dz=v-z
   const y=grade(x,z),l=hypot(dx,dz),rise=grade(u,v)-y,yaw=atan2(-dz,dx)
   function beam(y0,w,t,col,shift=0){
      B(x+dx*.5+sin(yaw)*shift,y+rise*.5+y0,z+dz*.5+cos(yaw)*shift,hypot(l,rise)+.006,t,w,col,yaw,0,atan2(rise,l))
   }
   if(street||play||!lod){
      const edge=street?.121:play?.061:.033
      beam(edge-.177,street?.22:play?.142:.089,.35,street?0x837e70:0x756e62)
      if(!lod)beam(edge,.012+(street?.22:play?.142:.089),.029,street?0xbab3a0:0xa89b82)
   }
   const top=h-(play?.195:.029),w=street?.039:.032
   beam(top,w+.009,.031,c)
   if(!lod&&street)beam(h-.28,.032,.028,iron)
   beam(street?.206:play?.126:.103,w,.034,c)
   if(!lod&&play)beam(top-.167,.033,.032,iron)
   const bays=max(1,round(l/(lod?3.747:2.14))),n=max(2,round(l/bays/step))
   for(let a=0;a<bays;a++){
     const t=a/bays
     post(x+dx*t,z+dz*t,y+rise*t,yaw)
     if(lod&&kind)continue
     for(let b=1;b<n;b++){
       const t=(a+b/n)/bays,X=x+dx*t,Z=z+dz*t,Y=y+rise*t
       const d=lod?.031:street?.024:play?.019:.016
       const material=lod?iron:r()>.889?0x46413c:c
       const base=street?.199:play?.122:.092
       const cap=play&&!lod?(current++%2?h-.09:h):top+.013
       if((X>17||abs(Z)>16||eco&&abs(Z)>8)&&!lod){
         batch.bar(X,Y+base,Z,cap-base,d,yaw)
         continue
       }
       B(X,Y+(base+cap)*.5,Z,d,cap-base,d,material,yaw)
       if(!lod&&!eco&&play&&cap===h)B(X,Y+cap-.021,Z,.025,.043,.025,c,yaw,0,.16)
     }
   }
   if(i===pts.length-1)post(u,v,y+rise,yaw)
 }
}

const playing=[[14.3,-8.17],[15.85,-8.36],[20.26,-8.69],[26.69,-12.15],[29.76,-14.26],[32.99,-16.85],[35.31,-19.07],[37.36,-21.54],[39.12,-24.23],[40.56,-27.11],[41.68,-30.2],[42.44,-33.4],[42.6,-36.24],[42.47,-39.37],[42.17,-41.7],[40.99,-46.24],[39.11,-50.55],[37.18,-53.37],[35.72,-55.06],[34.1,-56.59],[32.39,-57.94],[29.66,-59.65],[26.7,-60.97],[25.13,-61.48],[18.84,-56.56],[3.5,-56.36],[2.73,-3.28],[3.67,-3.48],[5.39,-4.04],[7.02,-4.82],[8.53,-5.82],[11.26,-7.24],[12.77,-7.79]]
function outline(x,z,w,d,n=14,a=0){
 return Array.from({length:n},(_,j)=>[x+w*cos(j*tau/n+a),z+d*sin(j*tau/n+a)])
}
// Triangulate against the same local relief as the streamed mesh.
// Subdivide long edges so tiny elevation changes stay below the inlay.
function patch(k,poly,y,paint,w=1,d=w){
 const {T}=k,p=[],uv=[],ix=[]
 const points=poly.map(([x,z])=>new T.Vector2(x,z))
 const faces=T.ShapeUtils.triangulateShape(points,[])
 function span(a,b){return (a.x-b.x)**2+(a.y-b.y)**2}
 function vertex(a){
   p.push(a.x,grade(a.x,a.y)+y,a.y)
   uv.push(a.x/w,-a.y/d)
 }
 function tri(a,b,c,level){
   const L=span(a,b),M=span(b,c),N=span(c,a)
   if(level<11&&max(L,M,N)>8.5){
     if(M>L&&M>=N)[a,b,c]=[b,c,a]
     else if(N>L&&N>M)[a,b,c]=[c,a,b]
     const m=new T.Vector2((a.x+b.x)*.5,(a.y+b.y)*.5)
     tri(a,m,c,level+1);tri(m,b,c,level+1);return
   }
   const q=p.length/3
   vertex(a);vertex(b);vertex(c)
   if((b.x-a.x)*(c.y-a.y)>(c.x-a.x)*(b.y-a.y))ix.push(q,q+2,q+1)
   else ix.push(q,q+1,q+2)
 }
 for(const [a,b,c] of faces)tri(points[a],points[b],points[c],0)
 if(!ix.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();k.add(g,paint)
}
// The two mineral grains have integer periods per repeat. Cache the
// phases to keep cold surface generation under the walking frame budget.
const wave=Float32Array.from({length:256},(_,j)=>sin(tau*j/256))
function surface(k,kind){
 const r=k.rng(7824+kind),hex=kind===0
 const mat=k.paintedSurface(k.shared,'tompkinsGround'+kind,hex?384:256,hex?332:256,(c,w,h)=>{
   c.fillStyle=['#7f776e','#466361','#b7a98b','#695039','#827e72'][kind]
   c.fillRect(0,0,w,h)
   if(hex){
     for(let i=-1;i<=8;i++)for(let j=-1;j<=6;j++){
        const x=i*48,z=(j+.5*(i&1))*h/6,v=floor(134+r()*28)
        c.fillStyle='rgb('+v+' '+(v-4)+' '+(v-10)+')'
        c.beginPath()
        for(let n=0;n<6;n++)c.lineTo(x+31.2*cos(n*PI/3),z+31.2*sin(n*PI/3))
        c.closePath();c.fill()
        c.lineWidth=.72;c.strokeStyle='#decfbf';c.stroke()
     }
   }
   const count=hex?530:1358
   for(let i=0;i<count;i++){
     const x=r()*w,z=r()*h,t=kind===3?1.3:.63
     c.fillStyle=r()>.56?'#fffad21c':'#1717132b'
     c.fillRect(x,z,r()*5*t+.31,r()*3*t+.34)
   }
   if(kind===1){
     for(let u of [0,64,128,192]){
       for(let z of [0,64,128,192]){
          c.fillStyle=r()<.58?'#181a2410':'#fdfaeb09'
          c.fillRect(u,z,64,64)
       }
       c.fillStyle='#162a2b63'
       c.fillRect(u,0,1.13,h);c.fillRect(0,u,w,1.14)
       c.fillStyle='#b5c4b024'
       c.fillRect(u+1,0,1,h);c.fillRect(0,u+1,w,1)
     }
     // Worn rubber chips interrupt the cast paving seams.
     for(let i=0;i<1345;i++){
       c.fillStyle=i%7?'#1720215b':'#cdc6a566'
       c.fillRect(w*r(),h*r(),.68+r()*1.24,.61+r()*1.37)
     }
   }
 },(p,y)=>{
   const w=hex?384:256
   for(let i=0;i<p.length;i+=4){
     const x=(i>>2)%w,z=y+floor((i>>2)/w)
     const q=(r()-.5)*(hex?23:kind===3?51:kind===1?49:33)+
         2.27*wave[(x*4+64+round(40.74*wave[(z*6)&255]))&255]+2.43*wave[(z*3+x*6)&255]
     p[i]+=q;p[i+1]+=q;p[i+2]+=q
   }
 },.938)
 mat.map.wrapS=mat.map.wrapT=k.T.RepeatWrapping
 return mat
}
function entrancePavers(k,lod){
 if(lod)return
 const mat=surface(k,0)
 patch(k,[[-4.31,-9.85],[-.04,-9.85],[-.04,9.71],[-4.31,9.71]],.012,mat,1.316,1.141)
 const B=k.box
 for(let [x,z,w,d] of [[-4.398,-.07,.176,19.56],[-2.21,-9.933,4.51,.164],[-2.21,9.792,4.51,.164]]){
   const n=max(1,ceil(max(w,d)/.775))
   for(let i=0;i<n;i++){
     const t=(i+.5)/n-.5,X=x+(w>d?t*w:0),Z=z+(d>w?t*d:0)
     B(X,grade(X,Z)-.024,Z,w>d?w/n-.007:w,.081,d>w?d/n-.007:d,i%5?0xa49f93:0xa8a191)
   }
 }
}
function yardGround(k,lod){
 const structural=lod?0x566b66:surface(k,1)
 patch(k,playing,.033,structural,3.464)
 if(lod)return
 const stone=surface(k,4)
 // A central paved spine opens out around the drinking fountain.
 patch(k,[[3.53,-34.39],[12.45,-34.48],[15.15,-35.91],[19.89,-38.63],
     [20.51,-40.43],[22.31,-44.73],[23.86,-49.35],[23.87,-55.08],[24.96,-60.49],
     [30.07,-58.55],[35.81,-53.54],[30.52,-48.97],[26.09,-43.2],[25.48,-37.52],
     [25.08,-32.71],[22.1,-28.37],[20.21,-25.36],[19.58,-21.54],
     [23.17,-13.83],[20.1,-9.29],[14.37,-8.76],[8.9,-6.39],[3.15,-4.63]],.052,stone,3.97)
 // The steel chute finishes on a separate dark shock pad. The
 // smaller yellow slide terminates directly on the green rubber.
 const a=.914,c=cos(a),s=sin(a)
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
   const X=34.17+i*.796*c+(j-.5)*.866*s,Z=-20.72-i*.796*s+(j-.5)*.866*c
   k.box(X,grade(X,Z)+.033,Z,.787,.044,.862,(i+j)%2===0?0x43494a:0x3c4245,a)
 }
}
function collar(k,rows,lod,material){
 if(lod)return
 for(let [x,z,d,s,q,y=.012] of rows){
   if(y<0)continue
   const small=d<.41
   const R=small?.354+d*.741:.594+d*.596
   const L=small?8:12
   patch(k,outline(x,z,R,R*.99,L,.013),.077,material,1.787)
   if(!small||!k.eco){
     for(let i=0;i<L;i++){
       const a=tau*(i+.5)/L+.013,X=x+R*cos(a),Z=z+R*sin(a)
       k.box(X,grade(X,Z)+.039,Z,2*R*Math.tan(PI/L)-.006,.112,.114,i%4?0xa39984:0x948878,-PI/2-a)
     }
   }
 }
}

function seating(k,rows,lod){
 const {box:B,rod:R}=k,eco=lod||k.eco
 for(const [x,z,a,w] of rows){
   const y=grade(x,z)+(x<42&&z< -30?.051:0)
   k.group(x,y,z,a,()=>{
     if(lod){
       B(0,.44,0,w,.079,.435,0x514631)
       B(0,.722,-.267,w,.279,.083,0x514631,0,-.19)
     }else{
       const material=[0x494133,0x5c4e3c,0x51432e,0x584f40,0x514a39,0x524333]
       for(let i=0;i<6;i++){
         B(0,.445+.012*abs(i-1.91),-.186+i*.077,w,.034,.07,material[(i+round(x))%6],0,-.048+.018*i)
         if(i<4)B(0,.607+i*.082,-.235-i*.018,w,.073,.036,material[(i+round(z)+60)%6],0,-.19)
       }
     }
     for(let s of [-1,1]){
       const u=s*(w*.5-.186)
       B(u,.026,-.02,.145,.063,.465,0x474944)
       B(u,.226,-.158,.055,.405,.064,ink,0,-.16)
       B(u,.221,.134,.053,.408,.063,ink,0,.166)
       B(u,.394,-.005,.068,.058,.494,iron)
       B(u,.634,-.275,.056,.532,.053,iron,0,-.19)
       if(!lod){
          R(u,.468,.149,u,.605,.102,.023,ink,5)
          R(u,.605,.102,u,.658,.023,.023,ink,5)
          R(u,.658,.023,u,.66,-.239,.023,iron,6)
          if(!eco){
            for(let i=0;i<4;i++){
              const y=.606+i*.082,z=-.216-i*.018
              R(u,y,z-.007,u,y,z+.009,.008,0x898773,5)
            }
            R(u,.437,.15,u,.467,.15,.038,0x43433b,7)
          }
       }
     }
   })
 }
}
function lighting(k,lod){
 const {T,rod:R,box:B}=k
 const glass=k.shared.tpkLamp??=new T.MeshStandardMaterial({color:0xd5d3bd,roughness:.53,emissive:0x282421})
 k.night?.tint(glass,'lantern',1.16)
 for(const [x,z] of lamps){
   const y=grade(x,z)
   k.night?.light(x,y+4.134,z,0xffdfb0,1.091,'globe')
   function shaft(a,b,r,c,n=8){R(x,y+a,z,x,y+b,z,r,c,n)}
   shaft(-.198,.18,.175,ink)
   shaft(.171,.845,.119,iron)
   shaft(.81,3.59,.067,0x30322f)
   shaft(3.56,3.78,.126,ink)
   shaft(3.73,3.92,.167,iron)
   if(lod){
      shaft(3.91,4.26,.191,glass)
      shaft(4.26,4.33,.189,iron)
      continue
   }
   const profile=[[.142,3.91],[.185,3.96],[.217,4.067],[.223,4.153],[.197,4.255],[.133,4.329],[.075,4.359]]
   const bulb=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),k.eco?8:12)
   bulb.translate(x,y,z);k.add(bulb,glass)
   for(let [h,r,l] of [[.144,.168,.057],[.778,.139,.037],[.864,.114,.056],[3.49,.079,.039],[3.674,.142,.043],[3.855,.192,.039],[4.315,.159,.024],[4.347,.095,.052],[4.385,.061,.061],[4.44,.031,.071]])shaft(h,h+l,r,0x41423c)
   if(k.eco)continue
   for(let side=0;side<8;side++){
      const a=side*PI/4,c=cos(a),s=sin(a)
      B(x+c*.117,y+.464,z+s*.117,.023,.512,.02,0x434540,-a)
      if(!(side%2)){
        for(let j=0;j<3;j++){
          const [r,u]=profile[2*j],[m,v]=profile[2*j+2]
          R(x+1.06*r*c,y+u,z+1.06*r*s,x+1.06*m*c,y+v,z+1.06*m*s,.013,ink,4)
        }
      }
   }
   const pn=Math.abs(round(x+z))%3
   B(x,y+1.431+pn*.173,z,.148,.11,.136,0x555652)
   B(x,y+1.431+pn*.173,z+.069,.047,.076,.009,0xb9b19b)
 }
 for(const [x,z] of cans){
   const y=grade(x,z)
   R(x,y-.013,z,x,y+.871,z,.268,0x26312f,lod?7:12)
   R(x,y+.886,z,x,y+.924,z,.293,ink,lod?7:12)
   R(x,y+.872,z,x,y+.938,z,.202,0x161815,10)
   if(lod)continue
   for(let h of [.083,.615,.753])R(x,y+h,z,x,y+h+.039,z,.293,0x374741,12)
   const n=k.eco?10:18
   for(let j=0;j<n;j++){
      const a=tau*j/n
      B(x+.263*cos(a),y+.425,z+.263*sin(a),.039,.878,.036,0x365047,-a)
   }
   B(x,y+.651,z+.301,.218,.082,.015,0xd0d1ba)
   B(x,y+.651,z+.31,.167,.031,.011,0x4a674b)
 }
}

// The public walk edge carries low, irregular groups of impatiens and
// unsheared dark shrubs. Keep the roses below the plate and the stems
// inside the rails. Yellow-green grass breaks up the bare soil margin.
const bedEdges=[
 [[.08,-55.95],[3.36,-55.95],[2.58,-5.1],[1.42,-4.43],[.08,-4.47]],
 [[.11,3.56],[3.63,4.73],[7.82,6.62],[9.16,8.4],[9.76,13.2],[9.93,20.43],[11.35,25.79],[7.19,23.82],[4.91,20.17],[3.66,12.25],[.16,10.08]],
 [[.16,10.08],[3.66,12.25],[2.8,21.83],[2.27,34.09],[1.79,56.81],[.08,58.44]]
]
function garden(k,lod,soil){
 if(lod||!window.CityBotanical)return
 const r=k.rng(212123),eco=k.eco
 for(let p of bedEdges)patch(k,p,-.061,soil,1.932)
 const g=window.CityBotanical(k,{name:'Tompkins · front garden',seed:48103,fine:!eco})
 function plant(x,z,w,h,kind='laurel',color,opt,y=-.061){
   g.add(kind,x,grade(x,z)+y-.032,z,w,h,color,opt)
 }
 for(let z=-5.45;z> -55;z-=.822+r()*.674){
   let tall=.683+r()*.838+.246*sin(z*.62)+(z> -16?.481:0)
   plant(1.57+r()*.392,z,1.11+r()*.527,tall)
   if(r()<.69)plant(.63+r()*.275,z-.324,.848+r()*.254,tall*.815)
   if(r()<(eco?.183:.502))plant(.46+r()*.253,z+.16,.57,.413+r()*.4,'grass')
 }
 for(let z=5.88;z<57.14;z+=.769+r()*.713){
   if(z<23)plant(2.41+r()*.457,z,1.268+r()*.826,.83+r()*.986,z<8?'hydrangea':'laurel',0xdee3bf)
   if(z>26&&z<40&&r()<.36)continue
   plant(1.071+r()*.311,z,1.08+r()*.658,.653+r()*.667)
   if(r()<.49)plant(.503,z-.277,.53,.296+r()*.36,'grass')
 }
 for(let [x,z,w,h] of [[4.07,6.34,1.53,1.31],[5.71,7.39,2.06,1.86],[7.19,8.05,1.67,1.19],
  [7.85,9.43,1.93,1.36],[8.27,11.21,1.75,1.52],[7.42,14.24,2.11,1.26],
  [5.69,14.29,2.76,1.14],[5.31,16.09,1.89,.89],[6.48,17.24,1.67,1.2],
  [8.94,19.92,1.27,.86],[9.34,22.33,1.31,1.12],[8.56,22.94,1.17,.72]])plant(x,z,w,h)
 const colors=[0xc74769,0xf6e0dc,0xde5377,0xffedcd]
 for(let j of [-1,1])for(let i=0;i<(eco?17:29);i++){
   const x=.344+r()*.312,z=j*(5.356+.284*i+r()*.407)
   plant(x,z,.453+r()*.224,.339+r()*.394,'annual',colors[floor(i/4)%4])
 }
 for(let i=0;i<(eco?25:45);i++){
   const u=r(),x=17.75+10.41*u+2.3*r(),z=3.96-4.81*u+r()*2.93
   const w=.486+r()*.73
   plant(x,z,w,.49+r()*.834,i%7===0?'hydrangea':i%3===0?'grass':'laurel',0xece4bf,null,-.173)
 }
 // Newly mown lawn corner and planted shoulders around the west paths.
 for(let i=0;i<35;i++){
   const j=i/34,Z=11.44+j*22.35,X=17.19+sqrt(max(0,(Z-18)))*1.72+r()*2.06
   if(Z>30)continue
   plant(X,Z,.646+r()*.898,.416+r()*.724,i%3?'laurel':'grass',0xd2dcc5,null,-.173)
 }
 g.flush()
}
// Ground light falls away directly under the seat frames, iron shoes,
// lamp bases, tree guards and the low lip of the gate. The taper is
// carried in vertex alpha so these contacts need no extra shadow maps.
function contacts(k,lod){
 if(lod)return
 const {T}=k,pos=[],rgba=[],faces=[]
 function spot(x,z,a,w,d,y,opacity){
   const n=k.eco?7:10,b=pos.length/3
   function v(u,t,alpha){
     const X=x+cos(a)*u+sin(a)*t,Z=z-sin(a)*u+cos(a)*t
     pos.push(X,grade(X,Z)+y+.004,Z)
     rgba.push(.021,.014,.006,alpha)
   }
   v(0,0,opacity)
   for(let j=0;j<n;j++){
     const angle=tau*j/n
     v(w*cos(angle),d*sin(angle),0)
     faces.push(b,b+1+(j+1)%n,b+1+j)
   }
 }
 for(let [x,z,a,w] of seats){
    const y=x<42&&z< -30?.052:0
    spot(x,z,a,w*.798,.624,y,.307)
    for(let s of [-1,1])spot(x+s*cos(a)*(w*.5-.186),z-s*sin(a)*(w*.5-.186),a,.206,.43,y,.461)
 }
 for(let z of gateEnds)spot(-.228,z,0,1.03,.916,.012,.459)
 for(let [x,z] of lamps)spot(x,z,0,.627,.537,0,.674)
 for(let [x,z] of cans)spot(x,z,0,.642,.571,0,.711)
 for(let [x,z,d,s,t,y=.012] of stems){
    if(y<0){spot(x,z,0,d*1.4+.467,d*1.19+.484,-.061,.56);continue}
    const r=(d<.41?.354+d*.741:.594+d*.596)
    spot(x,z,0,r*.989,r*.972,.077,.774)
    spot(x,z,0,r*1.9,r*1.756,.033,.46)
 }
 for(let [x,z,a,,l] of modules){
   spot(x,z,a,1.917,1.05,.033,.352)
   spot(x+(l+.59)*sin(a),z+(l+.59)*cos(a),a,.617,.914,l>3?.055:.033,.49)
   for(let u of [-.58,.58,1.33,2.12,2.877])for(let v of [-.517,.517]){
     spot(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a),a,.267,.244,.033,.691)
   }
 }
 for(let [kind,pts] of rails){
   if(kind===1)continue
   for(let j=1;j<pts.length;j++){
     const [x,z]=pts[j-1],[u,v]=pts[j],a=atan2(z-v,u-x)
     const L=hypot(u-x,v-z),n=Math.ceil(L/1.47)
     for(let i=0;i<n;i++){
       const X=x+(u-x)*(i+.5)/n,Z=z+(v-z)*(i+.5)/n
       spot(X,Z,a,L/n*1.34,.532,kind?0:abs(Z)<10?.012:0,.229)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 geo.setIndex(faces)
 const m=k.shared.tpkContact??=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const batch=new T.Mesh(geo,m)
 batch.matrix.copy(k.frame());batch.matrixAutoUpdate=false
 batch.name='Tompkins · ambient contact'
 k.parent.add(batch)
}
function litter(k){
 const {T}=k,r=k.rng(370),p=[],c=[],u=[],t=[]
 const colors=[0x867142,0x915c31,0xaa8947,0xc6aa61,0x786339,0x9c7739,0x918558].map(q=>new T.Color(q))
 function vertex(x,y,z,col,l){p.push(x,y,z);c.push(col.r*l,col.g*l,col.b*l);u.push(0,0)}
 function scatter(x,z,h){
   const y=grade(x,z)+h+.009,w=.014+r()*.026,d=.018+r()*.051,a=r()*tau,col=colors[floor(r()*colors.length)]
   const j=p.length/3,U=cos(a),V=sin(a)
   vertex(x-U*d,y,z-V*d,col,.62)
   vertex(x-V*w,y+.004+r()*.01,z+U*w,col,.83)
   vertex(x+U*d,y+.009,z+V*d,col,.86)
   vertex(x+V*w,y+.013,z-U*w,col,.7)
   vertex(x,y+.001,z,col,.69)
   t.push(j,j+1,j+4,j+1,j+2,j+4,j+2,j+3,j+4,j+3,j,j+4)
 }
 for(let i=0;i<(k.eco?171:394);i++){
   const z=r()*16.86-8.61
   scatter(-.142-r()**2*3.863,z,.012)
   if(i%3===1)scatter(r()*9.16+.33,-2.96+r()*5.37,0)
   if(i%2===1)scatter(29+r()*4.12,-30.51+r()*6.42,.033)
   if(i%2===0)scatter(.29+r()*1.96,-5.11-r()*15.91,-.061)
 }
 // Gather small windrows along the west fence and under the platforms.
 for(let j=0;j<(k.eco?148:416);j++){
   const a=r()*tau,q=.347+2.656*r()**1.3
   if(j%4===0)scatter(3.218+1.173*r()**2,-28.2+14.02*r(),.033)
   else if(j%4===1)scatter(33.48+3.09*cos(a)*r(),-36.97+1.65*sin(a)*r(),.055)
   else scatter(19.83+q*cos(a),-47.37+q*sin(a),.033)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(t);g.computeVertexNormals()
 k.add(g,k.shared.tpkLeaves??=new T.MeshStandardMaterial({vertexColors:true,roughness:.913}))
}

const modules=[[30.18,-23.88,.914,1.886,4.1],[18.84,-49.42,.253,1.031,2.77]]
for(const [x,z,a,h,l] of modules){
 const c=cos(a),s=sin(a)
 point(x,z,.744)
 barrier(x,z,x+2.927*c,z-2.927*s,.351)
 barrier(x-l*.012*c+.46*s,z+l*.012*s+.46*c,x+l*s,z+l*c,.257)
}
// Playground structures are placed within the city's existing safety
// surfacing. A yellow moulded chute curves away from a low platform.
// The older children's slide has a brushed steel trough and blue panels.
function chute(k,h,L,low,silver,gold,lod){
 const T=k.T,p=[],uv=[],ix=[]
 const rings=lod?7:k.eco?13:21
 const cross=low?[[-.265,.203],[-.285,.161],[-.26,.082],[-.209,.027],[-.154,.006],[.154,.006],[.209,.027],[.26,.082],[.285,.161],[.265,.203]]:
 [[-.328,.181],[-.306,.192],[-.286,.178],[-.273,.032],[-.248,0],[.248,0],[.273,.032],[.286,.178],[.306,.192],[.328,.181]]
 for(let i=0;i<=rings;i++){
   const t=i/rings,u=min(1,t*1.131),v=u*u*(3-2*u)
   const x=low?.416*sin(2.94*t):-.108*sin(3.83*t),z=.579+t*L
   const a=atan2((low?1.223*cos(t*2.94):-.414*cos(t*3.83)),L)
   const y=(1-v)*h+v*(low?.253:.286)
   for(let j=0;j<cross.length;j++){
     const [w,d]=cross[j],a0=p.length/3
     p.push(x+w*cos(a),y+d,z-w*sin(a));uv.push(.5+w,t)
     if(i&&j){
       const b=a0-cross.length
       ix.push(b-1,a0-1,a0,b-1,a0,b)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();k.add(g,low?gold:silver)
 for(let s of [-1,1]){
   const station=1-.355/L
   const X=(low?.416*sin(2.94*station):-.108*sin(3.83*station))+.136*s
   k.rod(X,-.039,.224+L,X,low?.263:.291,.224+L,.03,ink,7)
   if(!lod)k.rod(.297*s,h-.012,.481,.322*s,h+.476,.414,.026,silver,7)
 }
}
function tower(k,[x,z,a,h,d],lod){
 const {T,box:B,rod:R}=k,cheap=lod||k.eco,low=h<1.4
 const blue=0x235079,navy=0x1f3853,rubber=0x24292a,teal=0x236258,bolt=0xb6b4a9
 const silver=k.shared.tpkSteel??=new T.MeshStandardMaterial({color:0xc1c6c2,metalness:.42,roughness:.267,side:T.DoubleSide})
 const gold=k.shared.tpkYellow??=new T.MeshStandardMaterial({color:0xe9a92e,roughness:.46,side:T.DoubleSide})
 function post(x,z,y){
    R(x,0,z,x,y,z,.061,rubber,cheap?6:9)
    if(lod)return
    for(let u of [.117,h+.018,y-.139,y-.029]){
       if(u+.035>y+.011)continue
       R(x,u,z,x,u+.033,z,.067,0x858984,7)
    }
 }
 function shield(x,y,z,w,h,color,angle=0,rot=0){
    if(cheap||rot||h>1){
      B(x,y,z,w,h,.043,color,angle,0,rot)
      if(cheap)return
    }else{
      // The moulded panels have a curved head and punched grips.
      const path=new T.Shape(),u=w*.5,v=h*.5
      path.moveTo(-u+.031,-v)
      path.lineTo(u-.031,-v);path.quadraticCurveTo(u,-v,u,-v+.031)
      path.lineTo(u,v-.088);path.quadraticCurveTo(u,v-.021,u-.074,v)
      path.quadraticCurveTo(0,v+.099,-u+.064,v)
      path.quadraticCurveTo(-u,v-.018,-u,v-.089)
      path.lineTo(-u,-v+.031);path.quadraticCurveTo(-u,-v,-u+.031,-v)
      path.closePath()
      const hole=new T.Path()
      hole.absarc(-.107,0,low?.068:.079,0,tau,true)
      path.holes.push(hole)
      const g=new T.ExtrudeGeometry(path,{depth:.043,bevelEnabled:false,curveSegments:4})
      g.translate(0,0,-.0215);g.rotateY(angle);g.translate(x,y,z)
      k.add(g,color)
    }
    for(let s of [-1,1])for(let t of [-1,1]){
      const X=(w*.5-.094)*s,Y=(h*.5-.079)*t
      const u=X*cos(rot)-Y*sin(rot),v=X*sin(rot)+Y*cos(rot)
      R(x+u*cos(angle)-.034*sin(angle),y+v,z-u*sin(angle)-.034*cos(angle),
        x+u*cos(angle)+.034*sin(angle),y+v,z-u*sin(angle)+.034*cos(angle),.023,bolt,5)
    }
 }
 function canopy(x,y,z){
   // A dark red rolled cap above each tall climbing station.
   const shade=0x943a38,w=.629,L=.362
   for(const s of [-1,1]){
     const X=(z> -1?.583:.32)*s,Y=z> -1?h+1.068:1.895
     R(X,Y,z> -1?-.562:-2.016,x+w*s*.75,y-.231,z-.209,.024,silver,6)
     R(x+w*s*.75,y-.231,z-.209,x+w*s*.584,y,z-.143,.025,silver,6)
     R(X,Y,z> -1?.555:-2.016,x+w*s*.584,y,z+.143,.023,silver,6)
   }
   let X=-w,Y=y-.134
   for(let i=1;i<=8;i++){
     const u=w*(i*.25-1),v=y+.085-.219*(u/w)**2
     B(x+(u+X)*.5,(v+Y)*.5,z,hypot(u-X,v-Y)+.003,.037,L*2,shade,0,0,atan2(v-Y,u-X))
     X=u;Y=v
   }
 }
 k.group(x,grade(x,z)+.033,z,a,()=>{
   B(0,h-.058,0,1.248,.1,1.205,rubber)
   for(let u of [-.583,.581])for(let v of [-.562,.555])post(u,v,h+(low?.866:1.098))
   shield(-.59,h+.409,-.01,.882,.648,low?teal:0x39444a,PI/2)
   shield(-.019,h+.413,-.564,1.066,.625,navy)
   if(!lod){
     for(let s of [-1,1]){
       const w=.544*s
       R(w,h+.853,-.533,w,h+1.051,.292,.023,silver,7)
       R(w,h+1.051,.292,w,h+.873,.557,.023,silver,7)
       if(!cheap)for(let j=0;j<4;j++){
          const x=w+j*.024*s
          R(x,h+.298,.579,x,h+.322,.579,.013,metal,6)
       }
     }
   }
   chute(k,h,d,low,silver,gold,lod)
   if(low){
     // Walk-up deck and two little round stepping platforms.
     for(let j=0;j<3;j++){
       const X=1.064+j*.757,Y=h-.242*(j+1)
       for(let s of [-1,1]){
          post(X+.32,s*.496,Y+.721)
          const tone=j===0?blue:j===1?teal:navy
          shield(X,Y+.416,s*.496,.705,.481,tone)
       }
       B(X,Y,0,.765,.086,.987,rubber)
       B(X+.352,Y-.098,0,.05,.159,.959,0xb28a36)
       if(!cheap)for(const t of [-1,1])R(X+.38,Y-.106,t*.361,X+.393,Y-.106,t*.361,.029,bolt,6)
     }
     R(2.773,.23,0,2.773,.332,0,.493,0x847b6b,16)
     R(3.18,.041,.045,3.18,.148,.045,.438,0x998d7f,15)
     R(3.18,.027,.045,3.18,.059,.045,.326,iron,12)
     if(!cheap){
       // Curved grab rails rise a little above the toddler platform.
       for(let s of [-1,1]){
         R(s*.583,h+.846,-.562,s*.481,h+1.141,-.315,.022,silver,6)
         R(s*.481,h+1.141,-.315,s*.481,h+1.246,-.172,.022,silver,6)
         R(s*.481,h+1.246,-.172,s*.481,h+1.218,.158,.022,silver,6)
         R(s*.481,h+1.218,.158,s*.481,h+1.117,.291,.022,silver,6)
         R(s*.481,h+1.117,.291,s*.583,h+.846,.555,.022,silver,6)
       }
       for(let i=0;i<6;i++){
          const t=tau*i/6
          R(3.18+.281*cos(t),.148,.045+.281*sin(t),3.18+.281*cos(t),.154,.045+.281*sin(t),.017,bolt,5)
       }
       for(let j=0;j<4;j++)R(-.595,h-.038,-.385+.247*j,-1.316,.022,-.385+.247*j,.02,rubber,5)
     }
   }else{
     // Two flights onto the high deck. Each change in level carries
     // its own safety handrail, stepped panels and landing posts.
     for(let j=0;j<9;j++){
       const X=.759+j*.276,Y=h-(j+1)*.196
       B(X,Y,0,.283,.078,.901,rubber)
       if(!lod)B(X+.136,Y-.082,0,.028,.126,.887,0x848784)
     }
     for(let s of [-1,1]){
       for(let j=0;j<3;j++){
         const X=1.057+j*.829,Y=h+.083-j*.588
         post(X+.416,.49*s,Y+.151)
         shield(X,Y+.075,.49*s,.956,.594,j===1?navy:blue,0,-.61)
         R(X-.412,Y+.593,.444*s,X+.414,Y+.004,.444*s,.031,silver,6)
       }
     }
     // Rope ladder beside the sliding board, vertical climbing wall
     // at the back and a second raised platform under open rails.
     for(let s of [-1,1])R(-.94+.229*s,0,.568,-.746+.151*s,h,.564,.014,0x4a4538,5)
     for(let i=1;i<7;i++){
       const x=-.942+.032*i,y=h*i/7
       R(x-.245,y,.569,x+.235,y,.569,.019,0xb4aa88,6)
     }
     for(let s of [-1,1])post(.32*s,-2.016,1.926)
     B(0,1.042,-1.664,1.02,.105,.849,iron)
     shield(.018,1.711,-2.021,.721,.414,0x9b463d)
     shield(.018,.728,-2.021,.716,1.331,0x385360)
     for(let s of [-1,1]){
       const U=.472*s
       R(U,1.903,-1.98,U,1.796,-2.479,.027,silver,5)
       R(U,1.796,-2.479,U,.84,-3.79,.027,silver,5)
       R(U,.84,-3.79,U,.03,-3.79,.027,silver,5)
       R(U,1.91,-1.972,s*.551,h+.638,-.514,.028,silver,6)
     }
     for(let j=0;j<6;j++)R(-.398,.983-j*.164,-2.1-j*.272,.398,.983-j*.164,-2.1-j*.272,.036,silver,6)
     if(!lod){
       canopy(0,h+1.707,-.176)
       canopy(0,2.463,-1.819)
     }
     if(!cheap){
       for(let j=0;j<9;j++){
         const v=.189+.117*j,x=.199*cos(j*1.58)
         R(x,v,-2.041,x+.015,v+.011,-2.108,.053,j%2?0x834f3e:0x758485,6)
       }
       for(let m of [-.411,.411])R(m,h+.851,-.543,m,h+1.46,-.304,.024,silver,7)
       R(-.411,h+1.46,-.304,.411,h+1.46,-.304,.024,silver,7)
     }
   }
 })
}
const pit=[[3.74,-43.21],[9.17,-43.21],[10.83,-42.63],[10.47,-41.96],[10.34,-40.81],[10.61,-39.48],[11.62,-37.43],[12.81,-36.22],[13.52,-35.73],[11.11,-35.31],[3.74,-35.31]]
for(let j=0;j<pit.length;j++)if(j!==9)barrier(...pit[j],...pit[(j+1)%pit.length],.119)
function sandbox(k,lod){
 const {rod:R,box:B}=k
 patch(k,pit,.077,lod?0xbeaa83:surface(k,2),2.39)
 for(let i=0;i<pit.length;i++){
    const [x,z]=pit[i],[u,v]=pit[(i+1)%pit.length],L=hypot(u-x,v-z)
    const count=ceil(L/(lod?3.11:1.178)),yaw=atan2(z-v,u-x)
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,X=x+(u-x)*t,Z=z+(v-z)*t,y=grade(X,Z)
      const h=i===9&&j<3?.148:.42
      B(X,y+h/2,Z,L/count-.006,h,.277,j%2?0xb49569:0xb49265,yaw)
      if(!lod)B(X,y+h+.006,Z,L/count-.009,.033,.262,j%3?0xd1b482:0xc8ac7b,yaw)
    }
 }
 if(lod)return
 // Damp sand and grit at the edge of the splash area. A low row
 // of flush nozzles and two strainers share the coloured paving.
 const r=k.rng(8470)
 for(let i=0;i<(k.eco?27:82);i++){
    const x=4.04+5.879*r(),z=-42.91+7.369*r(),w=r()*.161+.037
    B(x,grade(x,z)+.076,z,w,.017,w*.354,i%3?0xaf966f:0xb39668,r()*PI)
 }
 for(let [x,z] of [[14.17,-41.32],[14.23,-38.76],[17.09,-40.29],[17.84,-42.17],[18.02,-37.86]]){
   let y=grade(x,z)
   R(x,y+.028,z,x,y+.06,z,.086,0xada88e,9)
   R(x,y+.06,z,x,y+.068,z,.029,ink,7)
 }
 for(let [x,z] of [[13.52,-37.42],[19.06,-40.5]]){
   let y=grade(x,z)
   B(x,y+.052,z,.404,.03,.391,0x524f45)
   for(let j=-4;j<=4;j++)B(x+.039*j,y+.072,z,.021,.013,.361,0x8a8879)
 }
}
for(let s of [-1,1])for(let j of [-1,1])point(33.47+j*1.983,-36.96+s*.829,.087)
function swing(k,lod){
 const {box:B,rod:R}=k
 const yellow=0xf2b935,chain=0x6f7069,steel=0x898576
 const X=33.47,Z=-36.96
 patch(k,[[X-3.17,Z-1.83],[X+3.17,Z-1.83],[X+3.17,Z+1.83],[X-3.17,Z+1.83]],.055,0x525859)
 k.group(X,grade(X,Z)+.055,Z,0,()=>{
   // Bent steel hoops and a three-point suspension meet over the
   // horizontal tyre. Model the triangular chain junctions separately.
   for(let j of [-1,1]){
     let x=j*1.983
     for(let s of [-1,1]){
       R(x,0,.829*s,x,2.25,.68*s,.062,yellow,8)
       let u=.68*s,v=2.25
       for(let i=1;i<=5;i++){
         let a=i*PI/10,y=2.25+.687*sin(a),z=.68*s*cos(a)
         R(x,v,u,x,y,z,.065,yellow,lod?5:8)
         v=y;u=z
       }
     }
   }
   R(-2.031,2.924,0,2.031,2.924,0,.064,yellow,8)
   B(0,2.857,0,.198,.181,.126,0x7f7043)
   R(0,2.84,.038,0,2.687,.038,.042,steel,6)
   for(let n=0;n<3;n++){
     const a=n*tau/3+.324,x=.356*cos(a),z=.356*sin(a)
     R(x,.572,z,0,2.687,.038,.015,chain,lod?4:6)
     if(!k.eco&&!lod)for(let i=1;i<14;i++){
        let t=i/14
        B(x*(1-t),.572+t*2.115,z*(1-t)+t*.038,.036,.065,.032,i%2?0x373b39:steel,a)
     }
   }
   // Rounded tyre shoulders meet a continuous bead around the hole.
   const profile=[[.224,.421],[.245,.392],[.347,.374],[.404,.402],[.421,.437],
     [.421,.489],[.404,.526],[.358,.551],[.252,.547],[.226,.516],[.224,.421]]
   const ring=new k.T.LatheGeometry(profile.map(p=>new k.T.Vector2(...p)),lod?10:25)
   k.add(ring,0x212323)
   if(!lod){
     for(let i=0;i<3;i++){
       const a=i*tau/3+.324,x=.356*cos(a),z=.356*sin(a)
       R(x,.539,z,x,.593,z,.026,steel,7)
     }
     if(!k.eco)for(let i=0;i<36;i++){
       const a=tau*i/36
       B(.419*cos(a),.465,.419*sin(a),.012,.082,.031,0x303332,-a,.322*(i%2?1:-1))
     }
   }
 })
}
function guards(k,lod){
 const {rod:R,box:B}=k
 for(let [x,z,d] of guarded){
   const radius=.713+d*.623
   for(let j=0;j<4;j++){
      const a=j*PI/2,c=cos(a),s=sin(a),w=radius*2,n=max(1,ceil(w/.123))
      k.group(x+radius*s,grade(x,z)+.034,z+radius*c,a,()=>{
         B(-radius,.476,0,.053,.952,.053,iron)
         B(0,.931,0,w,.028,.039,iron)
         B(0,.056,0,w,.029,.033,ink)
         if(!lod)for(let i=1;i<n;i++)B(-radius+w*i/n,.496,0,.016,.879,.019,ink)
      })
   }
 }
}
function play(k,lod){
 k.phases(function bigSlide(){tower(k,modules[0],lod)},
   function smallSlide(){tower(k,modules[1],lod)},
   function playSand(){sandbox(k,lod)},
   function tireSwing(){swing(k,lod)},
   function yardGrilles(){guards(k,lod)})
}

// Ground-only local paths, sampled as walking routes in city metres.
const paths=[
 [[1,-.41],[8.9,.06],[13.98,-.763],[18.05,-3.41],[23.65,-5.286],[29.64,-7.89],[35.71,-11.36],[41.18,-15.83],[44.31,-21.37],[47.72,-28.69],[51.39,-34.28],[59.82,-34.832],[65.72,-34.49],[73.63,-36.63]],
 [[13.26,1.17],[12.81,8.32],[12.942,15.26],[13.69,21.2],[16.33,30.17],[19.67,38.51],[23.17,44.43],[28.95,48.025],[33.375,48.245],[39.37,46.994],[46.58,43.029],[52.22,38.944],[58.1,31.5]],
 [[4.39,62.46],[9.85,56.83],[15.66,53.12],[21.17,49.34],[24.72,46.449]],
 [[41.07,-16.39],[43.35,-10.337],[44.44,-3.73],[45.13,3.45],[46.391,9.48],[49.91,16.85],[53.36,23.495],[58.09,30.813],[64.365,31.196],[68.94,24.332],[71.33,21.839],[74.616,18.726]]
]
function route(pts){
 const result=[]
 for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],[x,z]=pts[j],n=ceil(hypot(x-a,z-b)/2.87)
   for(let i=0;i<n;i++)result.push(world(a+(x-a)*i/n,b+(z-b)*i/n))
 }
 result.push(world(...pts.at(-1)))
 return result
}
const routes=paths.map(route)
function build(k,b,lod=0){
 if(lod>1)return
 k.group(X,0,Z,b.ry,()=>{
   const soil=lod?null:surface(k,3),batch=rods(k)
   k.phases(
     function planes(){trees(k)},
     function frontGate(){gate(k,lod)},
     ...rails.map(row=>function parkRailing(){rail(k,row,lod,batch)}),
     function infillBars(){batch.finish()},
     function avenuePavers(){entrancePavers(k,lod)},
     function playgroundSurface(){yardGround(k,lod)},
     function rootsNorth(){collar(k,stems.slice(0,14),lod,soil)},
     function rootsSouth(){collar(k,stems.slice(14),lod,soil)},
     function westBenches(){seating(k,seats.slice(0,12),lod)},
     function playgroundBenches(){seating(k,seats.slice(12),lod)},
     function lampPosts(){lighting(k,lod)},
     function gardenBeds(){garden(k,lod,soil)},
     function softContacts(){contacts(k,lod)},
     function fallenLeaves(){if(!lod)litter(k)},
     function equipment(){play(k,lod)}
   )
 })
}
const L=window.Landmarks||={}
L.tompkinsSquare={
 label:'Tompkins Square Park · Avenue A',lon:-73.98264986023003,lat:40.726475730691035,north:29,
 w:84,depth:140,h:24,bins:[],absoluteY:true,nearRange:132,midRange:458,phased:true,phaseMid:true,
 gate:true,coversPlay,routes,block,build,stems,park:{turf:[1080,-1283,1150,-1122],local,grass(x,z){return x>16&&!(x<26&&z>1&&z<8)}},
 init(k){ground=k.height||ground}
}
})()
