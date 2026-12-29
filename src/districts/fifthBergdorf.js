// 754 Fifth Avenue. The seven original parcels share an eight-level store.
// Local +x faces Fifth, -z looks toward Grand Army Plaza. The CityMap
// footprint follows a bearing of 29.24 degrees, slightly off the avenue.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2
const avg=(a,b)=>(a+b)*.5,fit=(t,a=0,b=1)=>min(max(t,a),b),S=[-1,1]
const E=-13.735,N=-30.064,Z=30.763,W=-55.102,WS=-52.19,WR=-51.151
const x0=-468.436012917,z0=-5065.418571497,turn=.058557782934
const bx=[N,-18.576,-11.472,-4.375,4.961,12.058,19.162,Z]
const L=[-3.953,.498,6.514,11.291,15.114,18.937,22.76,26.583,30.137,33.79]
const top=f=>L[f+1]-.294,grade=L[1],eye=1.655
const gift=-21.316,slot=-8.374,high=32.691
const escX=-39.574,escW=1.476,escA=3.892,escB=-7.779,escV=.513,escN=34
const well=[escX-escW,escX+escW,escB,escA],X=-45.968,Q=-12.716
const ends=['Beauty Level','Handbags & Jewelry','Designer Shoes','Designer Collections','Evening & Bridal','5F Contemporary','Modern Collections','Home & BG Restaurant']
const liftYaws=[1.166,1.545,1.87,1.126,1.327,1.831,1.241,1.179]
const lifts=ends.flatMap((title,f)=>ends.flatMap((name,j)=>f===j?[]:[{
 bank:'Bergdorf Goodman',building:'Bergdorf Goodman',x:X,z:Q,y:L[f],r:1.253,fromFloor:f,toFloor:j,name,
 deckLabel:'Bergdorf Goodman · '+title,landingLabel:'Bergdorf Goodman · '+title,duration:1.823+.318*abs(f-j),
 to:{x:X,z:Q,y:L[j],yaw:liftYaws[j],pitch:.008,fov:69}
}]))
const northX=-34.416,southX=-38.131,mainZ=10.584,vcaZ=24.964,origZ=avg(N,bx[1])
// [face x,z,turn,clear width,sill,vestibule depth,outer arch,style]
const doors=[
 [E,mainZ,H,2.464,.294,3.337,4.776,0],
 [E,origZ,H,1.39,.099,3.791,1.842,1],
 [E,vcaZ,H,1.431,.536,2.332,1.591,2],
 [northX,N,PI,1.826,.183,3.301,3.118,3],
 [southX,Z,0,1.907,.762,3.318,3.827,4]
]
// The raster city mesh can end as much as one cell inside the sidewalk.
// Dedicated stone aprons bridge to surveyed sidewalk grade at each door.
const aprons=[[.878,.212],[1.226,-.067],[.871,.419],[.819,.061],[1.552,.655]]
const landings=doors.map(([x,z,a,w,y,d])=>a===H?[E-d,E,z-w/2,z+w/2]:
 [x-w/2,x+w/2,a===0?Z-d:N,a===0?Z:N+d])
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function remove(rects,[x,X,z,Z]){
 const out=[]
 for(let [a,b,c,d]of rects){
    if(a>=X||b<=x||c>=Z||d<=z){out.push([a,b,c,d]);continue}
    if(a<x)out.push([a,x,c,d])
    if(b>X)out.push([X,b,c,d])
    if(c<z)out.push([max(a,x),min(b,X),c,z])
    if(d>Z)out.push([max(a,x),min(b,X),Z,d])
 }
 return out
}
const cut=[-50.978,-14.116,-29.57,30.21],base=[-50.351,-14.811,-28.926,29.667]
const blocks=Array.from({length:8},()=>[]),decor=Array.from({length:8},()=>[])
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.154,options=0){
 decor[f].push({kind,x,z,w,d,rot,n,options})
 if(clear!==false){
    const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+clear
    const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+clear
    blocks[f].push([x-dx,x+dx,z-dz,z+dz])
 }
}
const trimWest=z=>z<.052?W:z<3.61?WR:WS
function level(y){
 let i=0
 while(i<7&&y>avg(L[i],L[i+1]))i++
 return i
}
function inFoot(x,z,r=0){
 return x>E+r||z<N-r||z>Z+r||x<trimWest(z)-r?false:true
}
function belt(x,z,y){
 if(z<escB||z>escA||abs(x-escX)>escW+.131)return null
 if(abs(x-escX)<.203||abs(x-escX)>escW-.196)return NaN
 const t=fit((z-escA)/(escB-escA))
 for(let f=0;f<7;f++){
   const h=L[f]+t*(L[f+1]-L[f])
   if(abs(y-h)<.81)return h
 }
 return NaN
}
function walk(x,z,h=grade+eye){
 const y=h-eye,f=level(y)
 if(!inFoot(x,z,.051)){
    if(f!==1||!inFoot(x,z,1.577))return
    for(let j=0;j<doors.length;j++){
       const [u,v,a,w,lo]=doors[j],[length,target]=aprons[j]
       const across=(x-u)*cos(a)-(z-v)*sin(a),out=(x-u)*sin(a)+(z-v)*cos(a)
       if(abs(across)<w*.5+.172&&out>0&&out<=length)return lo+(target-lo)*out/length
    }
    return
 }
 const vc=f===1||f===2?stair(x,z,y):null
 if(vc!==null)return Number.isFinite(vc)?vc:undefined
 const q=belt(x,z,y)
 if(q!==null)return Number.isFinite(q)?q:undefined
 if(f===1)for(let i=0;i<doors.length;i++)if(inside(landings[i],x,z,.056)){
    const [u,v,a,w,lo,d]=doors[i],t=fit(((u-x)*sin(a)+(v-z)*cos(a))/d)
    return lo+(grade-lo)*t
 }
 return L[f]
}
function block(x,z,h=grade+eye){
 if(!inFoot(x,z,.251)){
   if(h<3.9&&inFoot(x,z,1))for(let i of [1,3,4]){
     const [u,v,a,,,,w]=doors[i]
     const out=(x-u)*sin(a)+(z-v)*cos(a),x1=abs((x-u)*cos(a)-(z-v)*sin(a))
     if(abs(out-.56)<.343&&abs(x1-w*.5-(i===1?.487:1.217))<.367)return true
   }
   return false
 }
 const y=h-eye,f=level(y)
 if(f===1){
   for(let i=0;i<doors.length;i++){
      if(!inside(landings[i],x,z,.261))continue
      const [u,v,a,w]=doors[i]
      return abs((x-u)*cos(a)-(z-v)*sin(a))>w*.5-.152
   }
   if(x>E-1.758||z<N+1.668||z>Z-1.696)return true
   if(inside([-23.668,E,19.092,Z],x,z,.217)){
      if(x< -23.297||z<19.478)return true
   }
 }else if(!f){
   if(!inside(base,x,z,-.304))return true
 }else if(x>E-.558||z<N+.559||z>Z-.559)return true
 if(f===1||f===2){
    if(f===2&&inside(vcRoom,x,z,.191)&&(x< -23.292||z<19.478))return true
    const vc=stair(x,z,y)
    if(vc!==null)return !Number.isFinite(vc)
 }
 if(x<trimWest(z)+.531||f===7&&x>gift-.459&&z>bx[1]-.43&&z<bx[6]+.427)return true
 if(x< -47.317&&abs(z-Q)<5.556)return true
 const q=belt(x,z,y)
 if(q!==null)return !Number.isFinite(q)
 for(let r of blocks[f])if(inside(r,x,z))return true
 return false
}
function drive(k,b){
 if(k.preview||k.shared.bgBelt)return
 k.shared.bgBelt=true
 const C=cos(b.ry),S=sin(b.ry),origin=k.height(b.x,b.z)+eye
 ;(k.escalators||=[]).push(function rideBergdorf(x,z,y,dt,translate){
   const dx=x-b.x,dz=z-b.z
   if(abs(dx+39)>4||abs(dz+2)>10||y<origin-4.443||y>origin+27.41)return false
   const u=dx*C-dz*S-escX,v=dx*S+dz*C
   if(abs(u)<.196||abs(u)>escW-.175)return false
   const up=u>0
   if(up?v>escA||v<escB-.339:v>escA+.339||v<escB)return false
   const t=fit((v-escA)/(escB-escA))
   for(let f=0;f<7;f++){
      if(abs(y-origin-L[f]-t*(L[f+1]-L[f]))>.411)continue
      const step=(up?-1:1)*escV*min(dt,.124)
      translate(S*step,C*step);return true
   }
   return false
 })
}
window.BergdorfOpening=world=>`{
 vec2 bgD=(${world})+vec2(468.436013,5065.418571);
 if(abs(bgD.x+32.)<23.&&abs(bgD.y)<34.){
   vec2 bgP=mat2(.99828599,.05852432,-.05852432,.99828599)*bgD;
   if(bgP.x>-50.978&&bgP.x< -14.116&&bgP.y> -29.57&&bgP.y<30.21)discard;
 }
}`

// The corner boutique has its own two-storey circuit. The outside edge
// of the spiral empties onto a bridge at right angles to the first tread.
const vcX=-21.382,vcZ=24.964,inner=.639,outer=1.693,radius=avg(inner,outer)
const vcN=40,endAngle=PI*3.5,flight=(L[2]-L[1])/vcN
const opening=[-23.261,-16.694,22.941,27.009],bridge=[vcX,-16.694,22.941,vcZ-inner]
const vcRoom=[-23.641,E,19.154,Z]
function stair(x,z,y){
 if(x< -23.827||z<18.959||y<L[1]-.674||y>L[2]+1.208)return null
 const u=x-vcX,v=z-vcZ,r=hypot(u,v)
 const ground=abs(y-L[1])<.489,gallery=abs(y-L[2])<.489
 if(gallery&&u>=0&&v< -inner-.141&&v> -outer+.088)return L[2]
 if(r<=outer+.127){
   if(ground&&v<0&&u>inner+.122)return L[1]
   if(r<inner+.135||r>outer-.138)return NaN
   const bearing=atan2(v,u)
   for(let t=bearing<0?bearing+tau:bearing;t<=endAngle+.00001;t+=tau){
      const h=L[1]+min(vcN,floor(t/endAngle*vcN)+1)*flight
      if(abs(h-y)<.712)return h
   }
   return NaN
 }
 if(gallery&&inside(opening,x,z,.142)&&!inside(bridge,x,z,-.147))return NaN
 return null
}
// Retail aisles, alcoves and vitrines are laid out once. The same catalogue
// drives the room geometry, contact shade and walking boundaries.
const labels=['Bergdorf Goodman','BERGDORF','GOODMAN','VAN CLEEF','& ARPELS','Van Cleef & Arpels','744','754','BG','5F',
 'BG  RESTAURANT','CAFÉ  GINORI','HOME','CHINA','BRIDAL','FINE JEWELRY','DESIGNER SHOES','HANDBAGS','EVENING','BEAUTY',
 'COLLECTIONS','FRAGRANCE','MODERN','ACCESSORIES','SALON','ARTS','FIFTH  AVENUE','57TH  STREET','58TH  STREET',
 'ELEVATORS','ESCALATORS','WOMEN','LL','1','2','3','4','5','6','7','↑','↓','‹','›',...ends]
const columns=[-44.281,-36.302,-28.667,-20.336]
const columnZ=[-19.215,-9.122,.526,8.269,17.074,26.419]
for(let f=0;f<8;f++){
 const put=(...args)=>item(f,...args)
 for(let x of columns)for(let z of columnZ){
   if(f===7&&(x>gift||z< -18.5)||(f===1||f===2)&&x> -24&&z>19||!f&&z>18||f===4&&x> -30&&z< -16)continue
   if(f===1&&x> -30&&z>6&&z<12)continue
   put('column',x,z,.54,.54,0,f)
 }
 for(let z of [-22.53,-4.058,4.784,13.568,22.167]){
   const x=z<0?-53.921:z<6?-50.248:-51.218
   if(!f)continue
   put('alcove',x,z,6.592,.572,H,round(z+47))
 }
 for(let z of [-25.719,-16.529,-6.125,10.394,23.762]){
   if(f===1&&z>6||f===2&&z>19||f===7&&z< -16)continue
   if(!f&&z>18)continue
   const x=f===7&&z> -18&&z<19?gift-.858:f===1?-15.953:f?-14.731:-15.653
   if(f===1&&z< -20)continue
   put('alcove',x,z,5.543,.598,-H,round(z+37))
 }
 if(f===1){
   for(let x of [-46.91,-29.329,-21.081]){
      for(let z of [-26.506,-21.543])put('handbag',x,z,4.711,1.157,0,round(abs(x+z)))
      put('shelf',x,-28.032,5.451,.633,0,1)
   }
   for(let x of [-28.911,-21.797])for(let z of [-16.591,-7.129,-3.387,3.512]){
      if(z===-7.129&&x< -24)continue
      put('handbag',x,z,4.213,1.264,0,round(abs(x*3+z)))
   }
   put('arch',-34.416,-18.228,31.953,.436,0,0,false,[-13.656,1.302,9.214])
   put('arch',-25.577,6.814,18.972,.386,0,1,false,[-7.903,.343,6.072])
   for(let x of [-44.204,-32.117,-25.418,-18.782]){
      for(let z of [7.802,14.082])if(x> -44||z>12)put('jewel',x,z,3.482,1.031,0,1)
   }
   put('crown',-27.996,10.567,5.117,2.578)
   put('jewel',-41.251,10.567,2.388,1.217)
   for(let x of [-32.142,-25.413,-21.061])for(let z of [17,23.338,27.515]){
      if(x> -22||x< -31&&z>27)continue
      put('jewel',x,z,2.742,1.172,0,0)
   }

   put('shelf',-43.437,28.166,5.655,.677,PI,3)
   put('shelf',-31.028,28.174,4.765,.646,PI,2)
 }else if(!f){
   for(let x of [-45.997,-29.667,-20.281])for(let z of [-24.626,-17.417,-6.647,-1.538,5.615,13.524]){
      if(x< -40&&z===-17.417)continue
      put('beauty',x,z,4.151,1.635,0,round(-x-z))
   }
   for(let x of [-45.549,-35.212,-23.815])put('shelf',x,-28.217,8.291,.673,0,2)
   for(let z of [20.174,23.366,26.559])for(let x of [-42.611,-36.783,-30.678,-25.007]){
     if(x< -40&&z>24)continue
     put('cafeTable',x,z,1.661,2.161,0,round(x*z))
   }
   put('ginger',-33.293,17.731,26.816,.377,0,0,false,[-12.66,-1.123,11.628])
   put('bar',-48.113,23.394,7.576,1.455,H)
 }else if(f===7){
   put('dining',-32.172,-18.874,28.146,.601,0,0,false,[-8.874,-2.244,6.381])
   for(let z of [-27.584,-21.127])for(let j=0;j<9;j++){
     const x=-42.341+3.153*j
     if(z> -24&&[0,2,3,6].includes(j))continue
     put('table',x,z,2.146,1.45,0,j)
   }
   for(let x of [-41.292,-31.638,-22.301])put('vase',x,-24.354,3.437,1.217,0,1)
   put('bar',-49.462,-24.467,7.526,1.78,H)
   for(let z of [-6.562,2.056,10.349,15.444,24.541]){
      for(let x of [-45.724,-30.342,-24.655]){
        if(z<0&&x< -40)continue
        put('home',x,z,3.482,1.431,0,round(-x*.33+z))
      }
   }
   put('shelf',-26.941,29.516,9.82,.728,PI,4)
 }else{
   for(let x of [-45.644,-28.547,-20.493])for(let j=0;j<6;j++){
      const z=[-23.372,-16.562,-5.899,2.378,13.297,22.994][j]
      if(j===1&&x< -40||f===2&&x> -23&&z>19||f===4&&j<2&&x> -35)continue
      const n=f*41+round(-x*3.813+j*2.209)
      if(f===2)put(j===3&&x> -27?'seat':'shoe',x,z,4.421,1.447,0,n)
      else if((j+round(-x)+f)%4===0)put('seat',x,z,3.644,1.422,0,n)
      else if((j+f)%3===1)put('figure',x,z,2.951,1.572,0,n)
      else put('rack',x,z,4.243,1.224,(j%3===1&&x> -31?H:0),n)
   }
   if(f===4){
      put('salon',-24.378,-19.661,16.822,.554,0,0,false,[-6.162,0,6.163])
      for(let x of [-29.815,-24.403,-18.979])put('gown',x,-25.223,2.671,2.631,0,round(-x))
      put('seat',-24.493,-21.89,3.296,1.125,0,4)
   }
   for(let x of [-44.213,-33.519,-21.946]){
      if(f!==4||x< -35)put('shelf',x,-28.837,7.317,.716,0,f===2?8:4)
      if(f!==2||x< -24)put('shelf',x,29.612,7.467,.764,PI,f===2?7:1)
   }
   put('seat',-28.036,6.847,3.616,1.364,0,f)
 }
}
for(let f of [1,2]){
 for(let [x,z]of [[-17.791,20.851],[-21.694,20.94],[-17.882,28.064],[-21.597,28.123],...(f===1?[[-17.011,23.303],[-16.959,26.563]]:[])]){
    blocks[f].push([x-.565,x+.565,z-.565,z+.565])
 }
}
for(let f=2;f<7;f++)for(let [j,x]of [-44.109,-28.41,-20.267].entries()){
 if(f===2&&j===2||f===4&&j===0)continue
 const north=f===4?17.984:-20.063
 blocks[f].push([x-2.343,x+2.343,north-.376,north+.376])
}
blocks[7].push([-51.939,-15.019,-29.621,-28.594])
// The moulded screens have real archways with a common set of thresholds.
for(let f=0;f<8;f++)for(let it of decor[f]){
 if(!it.options)continue
 const {x,z,w,d,options}=it
 const half=it.kind==='arch'?1.747:1.55
 let a=x-w/2
 for(let v of [...options,w/2+half]){
   let b=x+v-half
   if(b>a+.025)blocks[f].push([a-.18,b+.18,z-d/2-.158,z+d/2+.158])
   a=x+v+half
 }
}

// Original paper-theatre backdrops for the deep Fifth Avenue showcases.
// A single alpha atlas includes the separate metal lettering and eight
// miniature stages. No street photography is mapped onto the building.
const theater=[
 ['#091a40','#0c72ac','#92eafa','#fff8d4'],
 ['#390416','#b30e42','#fc5f6d','#fbc176'],
 ['#150133','#4c1555','#f13b27','#fca84f'],
 ['#130d09','#66452a','#bc9562','#ffecb0'],
 ['#01201d','#125d4e','#21b3a2','#ffcd6a'],
 ['#271436','#592758','#cf6882','#fbdab5'],
 ['#071b36','#294056','#a5bac4','#ccffff'],
 ['#29241c','#a09580','#e3d7bc','#fff6d6']
]
function illustration(c,i,rnd){
 c.save();c.translate(384*(i%4),768+384*floor(i/4))
 c.beginPath();c.rect(0,0,384,384);c.clip();c.translate(192,192)
 const [dark,shade,paper,light]=theater[i]
 const halo=c.createRadialGradient(0,12,5,0,5,248)
 halo.addColorStop(0,paper);halo.addColorStop(.633,shade);halo.addColorStop(1,dark)
 c.fillStyle=halo;c.fillRect(-192,-192,384,384)
 function path(fill,edge,w=1){
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function gem(x,y,a,b,n=8,rot=0,col=light){
   c.beginPath()
   for(let r=0;r<2*n;r++){
     const d=(r%2?b:a),t=PI*r/n+rot
     c.lineTo(x+cos(t)*d,y+sin(t)*d)
   }
   c.closePath();path(col,light,.56)
 }
 function ring(x,y,r,e,w=1,fill=null){
   c.beginPath();c.arc(x,y,r,0,tau);path(fill,e,w)
 }
 function strand(x,y,X,Y,col,w){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 for(let j=0;j<79;j++){
    c.globalAlpha=.171+.264*rnd()
    const a=tau*rnd(),t=a+.033+rnd()*.118
    c.beginPath();c.lineTo(0,0);c.lineTo(cos(a)*291,sin(a)*291);c.lineTo(cos(t)*291,sin(t)*291)
    path(j%2?dark:paper)
 }
 c.globalAlpha=1
 for(let j=0;j<74;j++){
    const x=350*rnd()-175,y=304*rnd()-127,r=1.51+5.17*rnd()
    c.globalAlpha=.25+.543*rnd()
    if(j%2)gem(x,y,r,r*.192,4,0,light)
    else ring(x,y,r*.66,paper,.56,light)
 }
 c.globalAlpha=1
 if(i===0||i===6){
   for(let j=0;j<13;j++){
     const x=rnd()*304-152,y=rnd()*284-142,n=14+rnd()*35
     c.save();c.translate(x,y);c.rotate(tau*rnd())
     for(let k=0;k<6;k++){
        strand(0,0,0,-n,light,1.6)
        for(let q=0;q<3;q++)for(let s of S)strand(0,-n*(.34+q*.217),s*n*.122,-n*(.517+q*.218),light,1.21)
        c.rotate(tau/6)
     }
     c.restore()
   }
   for(let j=0;j<11;j++){
      const x=(j-5)*32.3,y=-165+51*rnd()
      strand(x,-199,x,y,light,.79);gem(x,y,9,2.3,6,.07,paper)
   }
 }else if(i===1||i===7){
   for(let s of S)for(let j=0;j<4;j++){
     const x=s*(62+j*33),h=7+round(4*rnd())
     for(let l=0;l<h;l++){
        const y=157-l*24,w=21+rnd()*12,col=[shade,paper,light,'#bcc95c','#ffe3c4','#44cbb1'][floor(6*rnd())]
        c.fillStyle=col;c.fillRect(x-w/2,y-13,w,24)
        c.strokeStyle=dark;c.lineWidth=.74;c.strokeRect(x-w/2,y-13,w,24)
        for(let q=0;q<5;q++)ring(x-w*.439+q*w*.219,y-10,3.05,shade,.55,light)
        strand(x-w/2,y+6,x+w/2,y+6,dark,1.36)
        gem(x,y,5.72,2.11,5,0,paper)
     }
     for(let r of [22,18,12,7,4])ring(x,154-h*24,r,light,2.11,r%2?paper:shade)
   }
   for(let j=0;j<4;j++){
     const y=-124+j*15,w=61-j*11
     for(let u=0;u<16;u++){
       const a=tau*u/16
       strand(w*cos(a),y+6*sin(a),w*cos(a),y+17,light,.8)
       gem(w*cos(a),y+16,5,2,4,0,light)
     }
   }
 }else if(i===2){
   for(let r=196;r>60;r-=13){
      c.beginPath();c.lineTo(-r,205);c.lineTo(-r,-109+r*.23)
      c.lineTo(-r*.314,-128-r*.061);c.quadraticCurveTo(0,-223+r*.11,r*.314,-128-r*.061)
      c.lineTo(r,-109+r*.23);c.lineTo(r,205)
      c.strokeStyle=[shade,light,'#2873c2','#991f32','#f38c38'][r%5];c.lineWidth=r>135?6:2;c.stroke()
   }
   c.save();c.translate(0,34)
   gem(0,0,136,63,15,.07,'#cc1b27')
   gem(0,0,111,49,15,.07,'#720b1d')
   gem(0,0,78,31,15,.07,'#277aa8')
   c.restore()
   for(let j=-6;j<=6;j++)for(let s of S)ring(s*172,j*21+34,3,light,2,light)
 }else{
   for(let j=0;j<7;j++)for(let s of S){
      const x=s*(62+93*rnd()),y=rnd()*334-167,r=13+24*rnd()
      c.save();c.translate(x,y);c.rotate(rnd()*tau)
      for(let q=0;q<9;q++){
         c.beginPath();c.ellipse(r*.54,0,r*.64,r*.237,0,0,tau)
         path(q%3?shade:dark,light,.813)
         strand(2,0,r,0,paper,.832);c.rotate(tau/9)
      }
      ring(0,0,r*.364,light,1.55,paper);ring(0,0,r*.171,light,1.113,dark)
      c.restore()
   }
   for(let r of [63,65,77])ring(0,-84,r,light,r===65?3:1)
   if(i===3){
     for(let q=0;q<60;q++){
       const a=tau*q/60
       strand(68*cos(a),-84+68*sin(a),(q%5?71:75)*cos(a),-84+(q%5?71:75)*sin(a),light,1.5)
     }
     strand(0,-84,-38,-115,light,3.776);strand(0,-84,39,-132,light,2.117)
   }
 }
 for(let u of [5,11,14,25]){
    c.lineWidth=u===11?3:.9;c.strokeStyle=u===11?dark:light;c.strokeRect(u-192,u-192,384-u*2,384-u*2)
 }
 c.restore()
}
function assets(k,a){
 if(a.prints)return
 const {T}=k,rng=k.rng(1928054),coords=new Map()
 const board=k.tex(1536,1536,c=>{
   for(let j=0;j<labels.length;j+=9)k.phases(function metalLettering(){
     c.fillStyle='#ffffff';c.textBaseline='middle'
     for(let i=j;i<min(j+9,labels.length);i++){
        const x=(i%3)*512,y=floor(i/3)*42,t=labels[i]
        c.font=i>=40&&i<44?'bold 35px Arial':i===5?'38px Georgia':i===9?'bold 41px Arial':'bold 41px Times New Roman'
        const w=min(488,c.measureText(t).width)
        c.fillText(t,x+9,y+22,488)
        coords.set(t,[x+4,y+1,w+13,40])
     }
   })
   for(let i=0;i<8;i++)k.phases(function windowPrint(){illustration(c,i,rng)})
 })
 board.anisotropy=8
 const noise=k.tex(256,256,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   for(let j=0;j<256;j+=32)k.phases(function satinGrain(){
     for(let i=j;i<j+32;i++)for(let u=0;u<256;u++){
        const at=(i*256+u)*4,x=u*PI/128,z=i*PI/128
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*99))+13*sin(x*27)
        buf[at+2]=118+54*d+11*sin(21*x-9*z)+17*sin(x*3+2*z)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace
 const shade=k.tex(1024,640,c=>{
    for(let f=0;f<8;f++)k.phases(function ceilingLight(){
       c.save();c.translate((f%4)*256,floor(f/4)*320)
       c.fillStyle='#dedede';c.fillRect(0,0,256,320)
       c.beginPath();c.rect(0,0,256,320);c.clip()
       const mark=(x,z,w,d,dark)=>{
         c.save();c.translate((x+58)*5,(z+32)*5);c.scale(w*5,d*5)
         const halo=c.createRadialGradient(0,0,.01,0,0,1)
         halo.addColorStop(0,dark?'rgba(0,0,0,.74)':'rgba(255,239,218,.69)')
         halo.addColorStop(.486,dark?'rgba(0,0,0,.52)':'rgba(255,245,230,.42)')
         halo.addColorStop(1,dark?'rgba(0,0,0,0)':'rgba(255,246,234,0)')
         c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
       }
       for(let x of [-45,-35,-25,-17.6])for(let z of [-24,-14,-5,5,15,25])mark(x,z,5.916,5.288,false)
       for(let {x,z,w,d,rot,options}of decor[f]){
         if(options)continue
         const r=abs(sin(rot))>.5
         mark(x,z,.76+(r?d:w)*.814,.76+(r?w:d)*.811,true)
       }
       mark(escX,avg(escA,escB),2.891,8.774,true)
       c.restore()
    })
 })
 shade.colorSpace=T.NoColorSpace
 k.phases(function publish(){
   board.needsUpdate=shade.needsUpdate=noise.needsUpdate=true
   a.prints=board;a.locations=coords;a.noise=noise;a.shade=shade
 })
}
// Low numbered finishes apply across the gallery, furniture and textiles.
// Exteriors use the scene sun and the shared shadow cascade.
const cream=0xe1d8c8,white=0xf5f1e9,panelIvory=0xe7dfd2,lime=0xb3a294
const ink=0x221e22,pearl=0xd5cbbc,coal=0x303036
const bronze=[0x806440,1],gilt=[0xd2a86e,1],silver=[0xb8b9b6,1],mirror=[0xcebfb5,9]
const luminous=[0xfff5eb,2],light=[0xffebc7,3],cool=[0xebfbff,3],ice=[0xabccd2,4],marble=[0xdcd6ca,5]
const dusty=[0x6d575a,8],oak=[0xb48a6c,8],fold=[0xdab68e,10]
const dyes=[0x184954,0x42606c,0xdbbfb2,0xf3e9e4,0x193452,0x8a2039,0x222227,0x4a5644,0x867063,0xd38347,0x522b4f]
const interior=`
uniform sampler2D bgNoise,bgLight,bgAtlas;
float bgGap(vec2 q,float r){
 vec2 f=fwidth(q)+.000001;
 vec2 m=(1.-smoothstep(vec2(r*.57),r+f*.94,abs(fract(q+.5)-.5)))*(1.-smoothstep(vec2(.111),vec2(.5),f));
 return max(m.x,m.y);
}
float bgCone(vec2 p){return exp(-dot(p,p));}
vec3 bgFinish(vec3 rgb){
 vec3 p=vBG,n=normalize(vBGN+vec3(.00001));
 if(!gl_FrontFacing)n=-n;
 float mat=floor(rgb.r*.5);
 rgb.r-=2.*mat;
 vec3 view=normalize(bgBasis*(cameraPosition-bgOrigin)-p),r=reflect(-view,n);
 float edge=1.-clamp(dot(view,n),0.,1.);
 vec2 q=abs(n.y)>.5?p.xz:vec2(abs(n.x)>.5?p.z:p.x,p.y);
 float f=bgLevel.x,y=p.y-bgLevel.y,h=bgLevel.z;
 vec2 cell=vec2(mod(f,4.),floor(f*.25));
 vec2 uv=clamp((p.xz+vec2(58.,32.))/vec2(51.2,64.),vec2(.002),vec2(.998));
 vec2 u=(cell+uv)*vec2(.25,.5);
 vec3 field=texture2D(bgLight,vec2(u.x,1.-u.y)).rgb;
 vec3 grain=texture2D(bgNoise,q*.794).rgb-.5;
 float fleck=texture2D(bgNoise,q*.132).z-.5;
 float floorFade=1.-smoothstep(.03,1.06,y);
 float glass=1.-smoothstep(.9,8.54,min(-13.7-p.x,30.-abs(p.z)));
 float lift=bgCone((p.xz-vec2(-46.486,-12.716))/vec2(3.951,4.677));
 vec2 tile=(p.xz-vec2(-44.281,-19.215))/vec2(7.981,9.653);
 vec2 tileP=sin(3.141593*tile);
 float wash=bgCone(tileP*1.66);
 vec3 front=vec3(1.011,.969,.934)*(.864+.227*wash+.197*lift);
 float pocket=smoothstep(17.84,19.52,p.z);
 if(f<.5)front*=mix(vec3(.93,1.,1.04),vec3(.968,.755,.621),pocket);
 if(f>6.5&&p.z< -18.)front*=vec3(.966,1.013,1.071);
 if(f>.5&&f<1.5){
    front*=mix(vec3(1.,.938,.927),vec3(.908,.754,.567),pocket*smoothstep(-24.41,-23.244,p.x));
 }
 if(f>.5)front+=vec3(.163,.213,.304)*glass;
 float ao=mix(1.,.122+1.134*field.y*field.y,floorFade);
 float falloff=.766+.187*n.y+.072*n.x-.051*n.z;
 float cone=.93+.21*pow(max(0.,cos((q.x+1.721)*2.47)),8.)*bgCone(vec2(0.,.661*(y-2.031)));
 vec3 shade=front*falloff*ao*cone;
 float bright=pow(max(0.,dot(normalize(r),vec3(.436,.821,.366))),32.);
 float floorSpec=smoothstep(.644,.969,abs(r.y));
 float stripe=cos(23.244*r.x+13.478*r.z+1.814*r.y+1.071*q.x+grain.z*.37+.068*fleck);
 float ripple=cos(43.42*r.y+18.311*r.x+4.672*r.z+grain.x*.184);
 float spec=pow(abs(stripe),10.)*(.36+.424*abs(r.y))+.199*pow(abs(ripple),6.);
 float sheen=pow(edge,3.);
 if(mat<.5)return rgb*shade*(1.+.027*grain.x+.034*fleck)+.022*sheen;
 if(mat<1.5){
   float window=smoothstep(.46,.89,abs(sin(4.2*r.x+7.7*r.z+1.93*p.y+.26*grain.y))); 
   window+=.217*cos(9.374*r.y+grain.y*.132)+.2*sin(p.y*2.474+r.y*11.462);
   return rgb*front*(.386+.307*window+.839*spec+1.914*bright+.419*sheen+grain.x*.083)+vec3(.274,.248,.215)*spec;
 }
 if(mat<2.5)return rgb*(1.143+.061*fleck);
 if(mat<3.5)return rgb*(2.986+1.349*sin(dot(view,vec3(23.,17.,32.))));
 if(mat<4.5)return rgb*front*(.665+.13*grain.z+.338*spec+.31*edge)+vec3(.303,.302,.295)*bright;
 float vein=sin(q.x*3.81+q.y*4.91+fleck*3.4+grain.z*.45);
 if(mat<5.5)return rgb*shade*(1.+.087*grain.z+.099*fleck+.06*grain.x-.119*pow(abs(vein),15.))+.12*sheen;
 if(mat<6.5){
   vec2 tub=abs(fract(tile+.5)-.5);
   float recess=.022-max(tub.x-.177,tub.y-.215);
   float ring=1.-smoothstep(.007,.043,abs(recess));
   return rgb*front*(.821+.18*wash+.658*ring+.261*pow(max(0.,1.-abs(recess)*5.23),3.)-.12*step(.0,recess));
 }
 if(mat<7.5)return rgb*shade*(.946+.179*grain.x+.11*grain.z)+.182*sheen*sqrt(rgb);
 if(mat<8.5)return rgb*shade*(.931+.24*grain.y+.173*fleck)+.124*sheen;
 if(mat<9.5){
   vec3 m=rgb*(.489+.321*sheen+.197*floorSpec);
   float wall=step(.7,cos(10.*r.x+4.*p.z+3.*r.z));
   m+=vec3(.144,.131,.111)*(wall+spec);
   return m+vec3(.193,.176,.16)*bright;
 }
 if(mat<10.5){
   float pleats=sin(95.*q.x+7.47*grain.z+3.255*q.y+fleck);
   return rgb*shade*(1.065+.162*pleats+.129*grain.x)+.245*sheen*sqrt(rgb)+vec3(.062)*bright;
 }
 if(mat<11.5)return texture2D(bgAtlas,vBGU).rgb*rgb*(1.13+.143*grain.x);
 if(mat<12.5){
   vec2 weave=sin(p.xz*vec2(63.,101.));
   float dotty=weave.x*weave.y;
   vec2 wave=sin(p.xz*vec2(1.337,1.83)+vec2(.3,4.57)+grain.z*.079);
   float knot=1.-smoothstep(.037,.086,abs(wave.x-wave.y));
   return rgb*shade*(.811+.293*grain.x+.175*grain.z+.14*fleck+.113*vein+.078*dotty+.149*knot);
 }
 if(mat<13.5){
   vec2 uv=fract(q*vec2(.932,.728));
   vec2 p=(uv-.5)*vec2(2.1,2.67);
   float bloom=length(p)-.327-.193*cos(7.*atan(p.y,p.x)+fleck);
   float bot=1.-smoothstep(.05,.1,abs(bloom));
   return rgb*shade*(.973-.26*bot-.112*step(bloom,0.)+.112*grain.x);
 }
 if(mat<14.5){
   float tread=smoothstep(-.301,.18,sin(p.x*514.))*(1.-smoothstep(.002,.021,fwidth(p.x)));
   float rim=smoothstep(.466,.493,abs(fract((p.z+7.779)/.343265)-.5));
   return rgb*front*(.452+.366*tread+.072*spec)+rim*vec3(.047,.038,.03);
 }
 // Polished Verona in the entrance. The diamond at the crossing is a
 // dark marble insert. The upper galleries use parquet and turned rugs.
 float outline=0.;
 float edgeFloor=1.-smoothstep(.05,.953,min(-14.934-p.x,28.972-abs(p.z)));
 ao*=1.-edgeFloor*.38;
 float color=.992+.114*fleck+.071*grain.x;
 if(mat<15.5&&!(f<.5&&p.z>17.764)){
   vec2 q1=mat2(.7071,.7071,-.7071,.7071)*q/1.431;
   float d=dot(abs(fract(q1+.5)-.5),vec2(1.));
   outline=(1.-smoothstep(.064,.067+fwidth(d)*.41,d))*.791;
   color+=.153*grain.z-.152*pow(abs(vein),11.)-.183*bgGap(q1,.0019);
 }else{
   vec2 t=q*vec2(5.113,.71);
   t.y+=floor(t.x)*.338;
   color+=grain.y*.199+.074*sin(floor(t.x)*8.39)-.203*bgGap(t,.006);
   if(f<.5)rgb*=vec3(.651,.397,.211);
 }
 vec2 where=p.xz+r.xz*h/max(.04,r.y);
 vec2 reflection=abs(fract((where-vec2(-44.281,-19.215))/vec2(7.981,9.653)+.5)-.5);
 float light=bgCone((reflection-vec2(.13,.196))*7.221);
 float specFloor=(.041+.142*light+.111*sheen)*(.247+.884*field.x);
 return rgb*front*ao*(color-outline)*(.765+.019*n.y)+front*specFloor;
}
`
function palette(d){
 const {T,k,a,near}=d
 if(a.tiles)return
 const basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 const origin=new T.Vector3(x0,15.293539366,z0)
 const pipe='uniform mat3 bgBasis;uniform vec3 bgOrigin,bgLevel;uniform float bgTime;varying vec3 vBG,vBGN;varying vec2 vBGU;\n'
 function layer(f,part){
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   paint.userData.noShadow=true
   paint.userData.bgDeck=[f,part]
   paint.customProgramCacheKey=()=>'bergdorf.gallery.4'
   paint.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{bgOrigin:{value:origin},bgBasis:{value:basis},bgLight:{value:a.shade},bgNoise:{value:a.noise},
        bgAtlas:{value:a.prints},bgLevel:{value:new T.Vector3(f,L[f],L[f+1]-L[f])},bgTime:k.time||{value:0}})
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
        vec4 bgPosition=vec4(position,1.);
        vec3 bgNormal=normal;
        #ifdef USE_INSTANCING
           bgPosition=instanceMatrix*bgPosition;
           bgNormal=mat3(instanceMatrix)*bgNormal;
        #endif
        vBG=bgBasis*((modelMatrix*bgPosition).xyz-bgOrigin);
        vBGN=bgBasis*mat3(modelMatrix)*bgNormal;
        vBGU=uv;
        if(abs(floor(color.r*.5)-14.)<.1){
           float move=fract(bgTime*1.49447346)*(vBG.x>-39.574?1.:-1.);
           vec3 change=vec3(0.,move*bgLevel.z/34.,-move*.3432647);
           transformed+=change*bgBasis;vBG+=change;
        }
        #include <project_vertex>`)
     s.fragmentShader=pipe+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=bgFinish(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return paint
 }
 function text(f){
   const m=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.236})
   m.userData.noShadow=true
   m.userData.bgDeck=[f,2]
   return m
 }
 a.tiles=ends.map((_,f)=>({frame:layer(f,0),objects:layer(f,1),letter:text(f)}))
 a.tiles[1].theater=layer(1,3)
 a.tiles[1].title=text(1)
 a.tiles[1].title.userData.bgDeck=[1,3]
}

function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,8,5)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    layer=a.tiles[f];paint=detail===2?layer.theater:detail?layer.objects:layer.frame
    letter=detail===2?layer.title:layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.bgColor===col&&g.bgFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.bgColor=col;g.bgFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(n),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)
    image(x,y,z,w,h,u/1536,v/1536,(u+L)/1536,(v+H)/1536,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0){
    const u=(i%4)*.25+.003,v=.5+floor(i/4)*.25+.003
    image(x,y,z,w,h,u,v,u+.244,v+.244,[0xffffff,11],ry)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
function exterior(d){
 const {a,T,k}=d
 if(a.outer)return
 a.outer=true
 const pipe='varying vec3 vG,vGN; varying vec2 vGU;\n'
 function stone(color,course=1){
   const m=new T.MeshStandardMaterial({color,roughness:.826,metalness:.007})
   m.customProgramCacheKey=()=>'bergdorf.marble.'+course
   m.onBeforeCompile=s=>{
     s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
      const mat3 basis=mat3(.998286,0.,.058524,0.,1.,0.,-.058524,0.,.998286);
      vG=basis*((modelMatrix*vec4(position,1.)).xyz-vec3(-468.436013,15.293539,-5065.418571));
      vGN=basis*mat3(modelMatrix)*normal;vGU=uv;
      #include <project_vertex>`)
     s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q=abs(vGN.y)>.6?vG.xz:vec2(abs(vGN.x)>.5?vG.z:vG.x,vG.y);
       vec2 cell=q/vec2(${course===1?'1.656,.642':course===2?'2.116,.995':'.309,.227'});
       cell.x+=mod(floor(cell.y),2.)*.5;
       vec2 edge=abs(fract(cell+.5)-.5),slope=fwidth(cell)+.00001;
       slope.x=min(slope.x,slope.y*3.);
       vec2 groove=(1.-smoothstep(vec2(.006),slope*.74+.012,edge))*(1.-smoothstep(vec2(.1),vec2(.57),slope));
       float split=max(groove.x,groove.y);
       float tone=fract(sin(dot(mod(floor(cell),vec2(94.)),vec2(43.741,14.443)))*5153.512);
       vec2 t=q*vec2(3.216,3.537);
       float a=cos(t.x+sin(t.y*1.66)+cos(t.x*.72+t.y*.814));
       float r=sin(t.y*.41+t.x*.848+.672*a+.177*sin(t.y*6.43-t.x*3.37));
       float det=1.-smoothstep(.006,.147,length(fwidth(q)));
       float fleck=det*(.071*pow(abs(r),14.)+.039*a);
       float amount=${course===1?'.504':course===2?'.164':'.418'};
       float tint=${course===3?'.826+.163*tone':'.99+.041*tone-fleck'};
       outgoingLight*=tint*(1.-split*amount);
       vec3 n=normalize(vGN);
       bool reverseWall=(vG.x> -14.47&&n.x<-.993)||(vG.z>30.11&&n.z<-.993)||(vG.z< -29.53&&n.z>.993);
       if(reverseWall&&vG.y>6.49&&vG.y<29.985){
          vec3 q=vec3(.594,.525,.463);
          if(vG.y>26.527&&vG.z< -18.45)q=vec3(.418,.566,.578);
          float y=mod(vG.y-11.291,3.823);
          float lower=1.-smoothstep(.39,.62,y);
          float edge=1.-smoothstep(.044,.209,min(y,3.82-y));
          float accent=.078*sin(vG.z*3.72+vG.x*.782)+.09*cos(vG.x*1.116-vG.z*.274);
          outgoingLight=q*(.918-.121*lower-.256*edge+accent+.035*r);
       }
       #include <opaque_fragment>`)
   }
   return m
 }
 a.masonry=stone(0xd5cfc2);a.upper=stone(0xd6d0c3,2);a.slate=stone(0x3d424a,3)
 a.green=new T.MeshStandardMaterial({color:0x43534d,metalness:.46,roughness:.367,side:T.DoubleSide})
 a.frame=new T.MeshStandardMaterial({color:0x3b3734,metalness:.31,roughness:.452,side:T.DoubleSide})
 a.pale=new T.MeshStandardMaterial({color:0xd8d1c0,roughness:.745,side:T.DoubleSide})
 a.brass=new T.MeshStandardMaterial({color:0xbba072,metalness:.515,roughness:.302})
 a.bulb=new T.MeshBasicMaterial({color:0xffebc4})
 function pane(t){
   const m=new T.MeshBasicMaterial({color:0xffffff,transparent:t===1,depthWrite:t!==1,side:t===2?T.BackSide:T.FrontSide})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'Bergdorf.sash.2.'+t
   m.onBeforeCompile=s=>{
      // Only the street-facing sheets see Fifth and 57th Street. The
      // reverse mask inside the store carries bars and stays unreflected.
      if(t!==2)window.CityLocalGlass?.(k,s,true)
      s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',`
         vG=(modelMatrix*vec4(position,1.)).xyz;
         vGN=mat3(modelMatrix)*normal;vGU=uv;
         #include <project_vertex>`)
      s.fragmentShader=pipe+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(vGN),v=normalize(cameraPosition-vG),r=reflect(-v,n);
         vec2 p=vec2(abs(n.x)>.6?vG.z:vG.x,vG.y-15.29354);
         vec2 fac=p+vec2(abs(n.x)>.6?r.z:r.x,r.y)*28./(.51+abs(dot(r,n)));
         float height=52.+18.*sin(floor(fac.x/26.)*13.212);
         vec2 grid=abs(fract(fac/vec2(3.39,4.031)+.5)-.5);
         float window=(1.-smoothstep(.221,.26,grid.x))*(1.-smoothstep(.245,.296,grid.y));
         vec3 ref=mix(vec3(.123,.113,.112),vec3(.047,.064,.085),window);
         ref=mix(ref,vec3(.438,.609,.803),smoothstep(height-.39,height+1.437,fac.y));
         float fres=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
         #ifdef CITY_LOCAL_GLASS
            vec2 slope=vec2(dot(r.xz,vec2(n.z,-n.x)),r.y)/max(.085,dot(r,n));
            vec3 sky=mix(vec3(.84,.917,1.021),vec3(.217,.419,.721),sqrt(max(.0,r.y)));
            ref=mirrorVista(vG,n,slope,ref,sky,.875);
         #endif
         if(${t===1?'true':'false'}){
            #ifndef CITY_LOCAL_GLASS
               ref=mix(ref,vec3(.26,.267,.278),1.-smoothstep(-7.,1.,fac.y));
            #endif
            outgoingLight=ref*.81;
            diffuseColor.a=clamp(.129+.46*fres+.048*window,.12,.52);
         }else{
            vec2 uv=vGU;
            float value=fract(sin(floor(p.x-1.)*14.248+floor((p.y-3.)*.25)*12.541)*1584.);
            float blind=smoothstep(.523,.533,uv.y-value*.431)*.29;
            vec3 room=mix(vec3(.017,.022,.031),vec3(.188,.147,.119),step(.811,value));
            room+=blind*vec3(.093,.096,.112);
            float lamp=smoothstep(.958,.981,cos(8.2*uv.x+3.151*r.x))*smoothstep(.857,.91,uv.y);
            vec3 reflection=mix(room,ref,.274+.45*fres)+vec3(.345,.244,.149)*lamp;
            vec2 mull=abs(fract(uv*vec2(2.,4.)+.5)-.5);
            vec2 dd=fwidth(uv)*vec2(2.,4.);
            vec2 lines=1.-smoothstep(vec2(.019),vec2(.041)+dd*.426,mull);
            float edge=max(lines.x,lines.y);
            edge=max(edge,1.-smoothstep(.017,.032+dd.y*.062,abs(uv.y-.5)));
            vec3 sash=vec3(.017,.015,.016)+.042*vec3(1.,.91,.81)*step(.004,uv.y-.5)*lines.y;
            outgoingLight=mix(reflection,sash,edge*.886);
            ${t===2?'if(edge<.481)discard;':''}
         }
         #include <opaque_fragment>`)
   }
   return m
 }
 a.shop=pane(1);a.sash=pane(0);a.sashIn=pane(2)
 a.clear=new T.MeshBasicMaterial({color:0x8da5ad,transparent:true,depthWrite:false,opacity:.157,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
 a.litGlass=new T.MeshBasicMaterial({color:0xbcd3d4,transparent:true,depthWrite:false,opacity:.213,side:T.DoubleSide,forceSinglePass:true})
 a.litGlass.userData.noShadow=true
}

// E. J. Kahn's original order along Fifth is pavilion – A B C B A –
// pavilion. The central houses keep their own roof ridges and setbacks.
const front=[
 {side:0,x:E,z:0,a:H,l:-Z,r:-N,ys:[
   [-24.964,11.601,3],[-15.61,7.104,0],[-8.51,7.097,1],[-.293,9.336,2],
   [7.923,7.097,1],[15.024,7.104,0],[24.32,11.488,3]
 ]},
 {side:1,x:0,z:N,a:PI,l:-E,r:-W,ys:[
   [17.149,1.487,4],[22.678,3.922,5],[28.565,3.922,5],[34.416,3.922,5],
   [40.272,3.922,5],[46.149,3.922,5],[51.755,1.49,4]
 ]},
 {side:2,x:0,z:Z,a:0,l:WS,r:E,ys:[
   [-48.458,3.837,5],[-43.026,3.96,5],[-38.131,2.772,6],[-33.068,3.965,5],
   [-25.815,3.965,5],[-18.559,3.962,5]
 ]}
]
// x, clear width, overall height, arch, backdrop, facing. Doors use -1.
const openings=[
 [[-28.419,2.047,4.712,1,4],[-24.964,1.626,3.461,0,-1,2],[-21.543,2.074,4.712,1,4],
  [-18.389,1.081,2.519,1,5],[-16.032,2.514,4.257,0,3],[-13.684,1.061,2.519,1,6],
  [-mainZ,4.776,5.501,1,-1,0],[-7.469,1.053,2.519,1,0],[-4.802,3.287,4.273,0,2],
  [-1.739,1.031,2.537,1,4],[1.443,3.538,4.241,0,1],[4.937,1.024,2.519,1,6],
  [8.051,3.526,4.241,0,0],[11.44,1.03,2.519,1,5],[15.055,3.543,4.241,0,3],
  [18.31,1.03,2.519,1,6],[20.897,2.744,4.002,0,5],[-origZ,1.842,3.242,0,-1,1],[27.777,2.779,4.002,0,6]],
 [[17.143,3.183,3.955,0,6],[22.659,3.644,3.949,0,0],[28.563,3.663,3.953,0,7],[-northX,3.118,4.815,1,-1,3],
  [40.283,3.663,3.966,0,4],[46.181,3.608,3.957,0,5],[50.521,2.273,3.213,1,8],[53.225,2.111,3.49,0,8]],
 [[-48.459,3.492,3.872,0,8],[-43.053,3.466,3.882,0,7],[southX,3.827,5.235,1,-1,4],
  [-32.524,3.189,3.688,0,6],[-26.321,3.271,3.723,0,3],[-21.331,2.032,3.327,0,4],[-17.164,3.831,3.571,0,4]]
]
const extBase=[.362,.122,.655]
function foot(side,x){
 if(side===0)return .101+.463*fit((18.223-x)/47.717)
 return side===1?.129:.642+.0031*(-x-13)
}
function groundFace(d,F){
 const {k,a,near,far,Y}=d,{box:B,plane:P,group:G}=k
 const {side,l,r}=F
 G(F.x,0,F.z,F.a,()=>{
    const holes=openings[side]
    let left=l
    // Adjacent corner runs finish against the east wall instead of
    // overlapping entire slabs across both window reveals.
    if(side===1)left+=.461
    const end=side===2?r-.461:r
    function part(x,u,h,y,m,depth=.461,off=-.2305){
      if(u>x+.0006&&h>0)B(avg(x,u),y,off,u-x,h,depth,m)
    }
    const lintel=L[2]+.03
    function pier(a0,a1){
      const h=foot(side,avg(a0,a1))+.511
      part(a0,a1,lintel-h,avg(h,lintel),a.masonry)
      part(a0,a1,h+1.036,avg(h,-1.036),0x5a5657,.494,-.214)
    }
    for(let [x,w,t,curve,i,n]of holes){
      const u=x-w/2,v=x+w/2
      pier(left,u)
      const base=foot(side,x),hi=base+t
      if(i!==-1){
        const lo=base+(i===8?.015:side===2&&x> -23?.729:.423)
        part(u,v,lo+1.039,avg(lo,-1.039),0x5e5b5b)
      }
      part(u,v,lintel-hi,avg(lintel,hi),a.masonry)
      if(!near){
        part(u,v,t,base+.5*t,i===-1?0x2c2522:0x615645,.083,-.069)
        if(i!==-1)B(x,base+.433,-.011,w,.574,.076,0x575252)
      }else if(curve){
         const D=d.c
         for(let s of S)for(let j=0;j<9;j++){
            const p=j*H/9,q=(j+1)*H/9,r=w*.5
            const point=(t,a,z)=>[x+s*w*.5*cos(t),a?hi:hi-r+r*sin(t),z]
            for(let z of [0,-.461])D.slab(point(p,false,z),point(p,true,z),point(q,true,z),point(q,false,z),a.pale)
            D.slab(point(p,false,0),point(q,false,0),point(q,false,-.461),point(p,false,-.461),a.pale)
         }
      }
      left=v
    }
    pier(left,end)
 })
}
function sashLayout(F,f){
 const out=[],{side}=F
 for(let [c,w,t]of F.ys){
   if(!side&&f>=7&&t<3)continue
   const group=(offsets,dx,ratio=1)=>{
      for(let j of offsets)out.push([c+j,dx*(abs(j)<.231?ratio:1),t,c])
   }
   if(t===3)group([-3.58,-1.31,0,1.31,3.58],f===2?1.017:.945)
   if(t===0&&f>2&&f<6)group([-1.986,0,1.986],1.027,1.692)
   if(t===0&&(f===2||f===6)||t===1){
      if(f===2&&c<0){if(t===0)group([0],3.071);continue}
      group([-1.924,0,1.924],1.046)
   }
   if(t===2){
     if(f===2)group([-3.413,0,3.413],.986,3.252)
     else group([-3.419,-1.379,0,1.379,3.419],.989)
   }
   if(t===4)group([0],1.401)
   if(t===5){
      if(f===2&&side===1)group([0],abs(c+northX)<1?1.845:4.061)
      else if(f===2&&side===2&&c> -37)group([0],4.392)
      else if(side===2&&c> -30&&f>2){
        if(c< -22)group([-1.984,1.984],1.186)
        else group([-2.58,0,2.58],1.138)
      }else group([-1.399,0,1.399],1.087)
   }
   if(t===6)group([-.751,.751],1.18)
 }
 return out
}
function wallStory(d,F,f){
 const {a,k,near}=d,{box:B,plane:P}=k
 const {side}=F
 const bottom=f===2?L[2]+.03:L[f],height=f===8?33.746:L[f+1]
 let low=bottom+(f===2?.355:f===3?.126:.563)
 const high=low+(f===2?2.572:f===8?1.999:2.139)
 const windows=sashLayout(F,f),m=f===2?a.masonry:a.upper
 const pieces=side===0&&f>=7?[[F.l,-bx[6]],[-bx[1],F.r]]:[[F.l+(side===1?.461:0),F.r-(side===2?.461:0)]]
 for(let [l,r]of pieces){
   let u=l
   function part(x,X,b,Bt,mat=m,z=-.2305,dep=.461){
      if(X-x>.002&&Bt-b>.002)B(avg(x,X),avg(b,Bt),z,X-x,Bt-b,dep,mat)
   }
   part(l,r,bottom,low)
   part(l,r,high,height)
   for(let [x,w,t,c]of windows){
      if(x<l||x>r)continue
      const a0=x-w/2,b=x+w/2,h=high-low,y=avg(high,low)
      part(u,a0,low,high)
      P(x,y,-.13,w,h,a.sash)
      if(near){
         P(x,y,-.144,w,h,a.sashIn)
         for(let v of [a0+.027,b-.027])B(v,y,-.111,.057,h,.109,a.frame)
         B(x,low-.054,.027,w+.184,.105,.193,0xddd7cc)
         if(w>1.457){
           let n=w>3.7?3:w>2.418?2:1
           for(let j=1;j<=n;j++)B(a0+w*j/(n+1),y,-.071,.054,h,.083,a.frame)
         }
         if(f===6&&side===0&&t<3&&abs(x-c)<1.59){
            const rad=min(.694,w*.486)
            d.c.arc(x,high-.011,.048,rad,rad+.119,.124,a.pale,12)
            d.c.fan(x,high,.006,rad,a.upper)
         }
      }
      if(t===0&&f===3)part(a0,b,high+.014,L[4]+.54,a.frame,.047,.054)
      u=b
   }
   part(u,r,low,high)
   const prominent=f===3||f===8||f===6&&side===0
   if(prominent){
      const y=bottom+(f===6?.071:-.053)
      part(l,r,y-.092,y+.089,a.pale,.091,.368)
      if(f===8){
         part(l,r,y-.316,y-.224,a.pale,.139,.47)
         if(near)for(let x=l+.134;x<r-.078;x+=.336)B(x,y-.154,.193,.137,.118,.139,a.pale)
      }
   }
 }
 
}
function upper(d,F){
 const {k,a,near}=d,{box:B,group:G}=k
 G(F.x,0,F.z,F.a,()=>{
   for(let f=2;f<=8;f++)k.phases(function sashRow(){wallStory(d,F,f)})
   if(!F.side)k.phases(function capitals(){
      for(let [x,w,t]of F.ys){
         if(t===3)continue
         for(let s of S){
           B(x+s*w*.451,16.746,.019,.296,10.489,.227,a.upper)
           B(x+s*w*.451,21.934,.164,.487,.245,.336,a.pale)
           if(t===0)B(x+s*w*.401,16.993,.104,.371,10.145,.261,a.pale)
         }
         B(x,L[6]+.221,.243,w,.189,.351,a.pale)
         if(t<2){
            B(x,L[7]-.095,.167,w,.168,.352,a.pale)
            d.c.arc(x,L[7]-1.328,.054,2.081,2.318,.255,a.pale,15,.691,PI-.691)
            if(near)d.c.arc(x,L[7]-1.327,.131,2.335,2.403,.267,a.pale,14,.695,PI-.695)
         }else if(near)balcony(d,x,L[6]+.488,4.144)
      }
   })
 })
}
function balcony(d,x,y,w){
 const {k,a}=d,{box:B,rod:R}=k
 B(x,y,.412,w+.126,.163,.953,a.pale)
 for(let s of S)B(x+s*(w/2-.431),y-.434,.277,.294,.756,.329,a.pale,0,.238)
 B(x,y+.983,.798,w,.053,.079,a.frame)
 B(x,y+.224,.798,w,.057,.056,a.frame)
 for(let j=0;j<=18;j++){
    const X=x-w/2+j*w/18
    B(X,y+.544,.798,.019,.883,.023,a.frame)
    if(j%3===0)for(let s of S)R(X,y+.307,.781,X+s*.123,y+.681,.781,.014,a.frame,4)
 }
}

function roof(d){
 const {k,a,c,near,far}=d,{box:B,group:G}=k
 const roof=0x777978,warm=0xb3aa9b,copper=0x58615a
 function bed(x,X,z,V,b,h,m){if(X>x&&V>z)B(avg(x,X),avg(b,h),avg(z,V),X-x,h-b,V-z,m)}
 function face(p,q,s,t,m=a.slate){c.slab(p,q,s,t,m)}
 function slope(x,X,z,Z,b,t,inset,m=a.slate){
    face([x,b,Z],[X,b,Z],[X-inset,t,Z-inset],[x+inset,t,Z-inset],m)
    face([X,b,z],[x,b,z],[x+inset,t,z+inset],[X-inset,t,z+inset],m)
    face([x,b,z],[x,b,Z],[x+inset,t,Z-inset],[x+inset,t,z+inset],m)
    face([X,b,Z],[X,b,z],[X-inset,t,z+inset],[X-inset,t,Z-inset],m)
    bed(x+inset,X-inset,z+inset,Z-inset,t-.184,t,roof)
 }
 // Mansards on West 58th and 57th. Lower slate roofs on the five
 // townhouse fronts allow a seventh-floor glazed set-back gallery.
 const foot=33.741
 slope(W,E,N,bx[1],foot,41.994,2.456)
 slope(WS,E,bx[6],Z,foot,40.922,2.267)
 for(let [x,z,X,V]of [[W,N,E,bx[1]],[WS,bx[6],E,Z]])bed(x+.132,X-.162,z+.127,V-.142,foot-.297,foot-.071,0x98999a)
 for(let j=1;j<6;j++){
    let l=bx[j],r=bx[j+1],b=L[7]-.018,t=j===3?30.749:30.171
    face([E,b,r],[E,b,l],[E-1.833,t,l],[E-1.833,t,r])
    face([E,b,l],[gift,b,l],[gift,t,l],[E-1.833,t,l],a.upper)
    bed(gift,E-1.827,l,r,t-.129,t,roof)
    const h=t-b
    B(E-.923,avg(b,t),l,.201,hypot(1.834,h)+.118,.197,a.pale,0,0,atan2(1.839,h))
    if(near){
       const n=round((r-l)/.481)
       for(let i=1;i<n;i++)B(E-.911,avg(b,t),l+i*(r-l)/n,.032,hypot(1.833,h),.032,copper,0,0,atan2(1.833,h))
    }
 }
 face([gift,L[7],bx[6]],[E,L[7],bx[6]],[E-1.833,30.17,bx[6]],[gift,30.17,bx[6]],a.upper)
 bed(W,WR,bx[1],.053,30.021,32.556,0xa7a093)
 bed(WS,WR,3.611,bx[6],30.021,33.125,0xb8ad9f)
 bed(WR,gift,bx[1],bx[6],30.138,32.511,0x908d82)
 bed(-52.194,-37.613,3.748,15.192,32.377,37.208,0x8e8476)
 bed(-54.918,-41.774,-17.033,-6.996,32.513,37.356,0xa8a198)
 bed(-51.046,-40.287,-6.836,4.731,32.475,41.653,0x8d8582)
 bed(-49.383,-40.135,-6.55,1.022,40.978,47.982,0x908b85)
 bed(-49.456,-40.051,-6.654,1.101,47.834,48.299,0x686762)
 // North side of the southern pavilion, and a long service wall at
 // each elbow of the irregular western lot line.
 bed(W+.02,W+.391,N+.377,.049,-.911,30.112,0xa09c93)
 bed(W,WR+.271,-.204,.052,-.912,30.024,0xa59f96)
 bed(WR,WR+.233,.049,3.617,-.991,30.111,0x999c97)
 bed(WS,WR+.291,3.608,3.979,-.934,30.024,0x9b9486)
 bed(WS+.018,WS+.356,3.631,Z-.371,-1.014,30.109,0xadaba3)
 for(let [z,V,Lx]of [[N,bx[1],W],[bx[6],Z,WS]]){
    const zz=z===N?V-.331:z
    bed(gift,E-.461,zz,zz+.331,L[7],33.745,0xbeb6ab)
    bed(Lx,gift,zz,zz+.331,L[8],33.749,0xbeb6aa)
    bed(Lx+.021,Lx+.245,z+.217,V-.219,30.112,33.746,0xa89c8d)
 }
 bed(gift-.229,gift,bx[1],bx[6],L[7],30.138,0xc6c1b5)
 if(far)return
 for(let F of front)G(F.x,0,F.z,F.a,()=>{
    function dormer(x,w,arch,split){
       const y=33.789,r=w/2,h=1.977
       B(x,y+.018,.102,w+.551,.198,.41,a.pale)
       B(x,y+1.244,-.247,w+.48,2.443,.46,a.pale)
       B(x,y+1.219,.018,w,h,.089,a.frame)
       k.plane(x,y+1.236,.064,w-.095,h-.084,a.sash)
       if(split)B(x,y+1.267,.13,.101,h,.085,a.pale)
       for(let s of S)B(x+s*(r+.087),y+1.243,.037,.183,2.309,.288,a.pale)
       B(x,y+2.389,.006,w+.63,.236,.448,a.pale)
       if(arch){
         c.fan(x,y+2.471,-.013,r+.253,a.pale)
         c.arc(x,y+2.387,.063,r+.209,r+.413,.387,a.pale,14)
         if(near)for(let s of S)B(x+s*.313,y+2.758,.103,.711,.097,.228,0xc0b8a6,0,0,-s*.222)
       }else for(let s of S)B(x+s*.572,y+2.681,.092,1.326,.172,.487,a.pale,0,0,-s*.46)
    }
    if(!F.side)for(let c of [origZ,vcaZ])dormer(-c,2.107,true,true)
    if(F.side===1)for(let [x,w,t]of F.ys)dormer(x,t===5?2.113:1.416,t===5,t===5)
    if(F.side===2){
       for(let x of [-38.101,-43.148,-48.132]){
         B(x,34.154,.014,3.821,.867,.297,a.pale)
         B(x,34.122,.19,3.293,.39,.136,0xb5ab9d)
         if(near)k.sphere(x,34.903,-.022,.243,.427,.249,a.pale)
       }
       if(near)balcony(d,-44.247,L[7]+.378,7.411)
    }
 })
 for(let i=0;i<6;i++){
    const z=-12.664+i*5.121
    B(-29.648,33.564,z,9.013,2.039,4.841,0x746f69)
    B(-29.615,34.707,z,8.539,.314,4.411,0x727a81)
    if(!near)continue
    for(let j=0;j<7;j++)B(-29.643,34.899,z+(j-3)*.618,8.876,.091,.047,0x9a9893)
    for(let s of S)B(-29.656+s*4.458,34.273,z,.115,1.363,4.691,0x969491)
 }
 if(near){
   for(let i=0;i<3;i++){
      const x=-37.677+i*3.594
      B(x,42.153,-24.147,2.782,.669,2.457,0x928b83)
      for(let j of S)B(x,42.273,-24.137+j*1.24,2.551,.419,.042,0x49484a)
   }
   for(let i of [-12,-8,6,10]){
      k.rod(-44.116,37.238,i,-44.116,37.919,i,1.374,0x787572,16)
      k.rod(-44.116,37.891,i,-44.116,37.949,i,1.201,0x343437,16)
      for(let j=0;j<5;j++)G(-44.116,37.997,i,tau*j/5,()=>B(.569,0,0,.972,.061,.216,0xb4aea8,.199))
   }
   k.rod(-46.391,48.17,-4.416,-46.391,53.765,-4.416,.038,copper,6)
 }
}

function flag(d,x,y,z,angle){
 const {k,T,a,c}=d
 k.group(x,y,z,angle,()=>{
   k.rod(0,.009,.017,0,1.728,3.578,.051,a.green,7)
   k.sphere(0,1.751,3.608,.076,.084,.076,a.brass)
   if(!a.flag){
      const map=k.tex(256,144,(g,w,h)=>{
         g.fillStyle='#e9dfcf';g.fillRect(0,0,w,h)
         for(let j=0;j<13;j+=2){
            g.fillStyle='#ad2839';g.fillRect(0,j*h/13,w,h/13+.132)
         }
         g.fillStyle='#233656';g.fillRect(0,0,w*.4,h*7/13)
         for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
            const u=(i+.547+.5*(j%2))*w/15,v=(j+.51)*h*7/117
            g.fillStyle='#f0eddf';g.beginPath()
            for(let l=0;l<10;l++){
              const a=l*PI/5-H,r=l%2?1.313:2.983
              g.lineTo(u+r*cos(a),v+r*sin(a))
            }
            g.closePath();g.fill()
         }
      })
      const m=a.flag=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.924})
      m.customProgramCacheKey=()=>'bergdorf.flags.1'
      m.onBeforeCompile=s=>{
         s.uniforms.bgTime=k.time||{value:0}
         s.vertexShader='uniform float bgTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
            float wave=uv.x*(.121*sin(8.61*uv.x+uv.y-bgTime*2.211)+.051*cos(12.611*uv.x+bgTime*.716));
            transformed+=wave*vec3(.951,.431,.637);
            #include <project_vertex>`)
      }
   }
   const g=new T.PlaneGeometry(1,1,12,7)
   for(let i=0;i<g.attributes.position.count;i++){
      let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
      let q=u*(.163*sin(u*7.16+.72*v)+.123*cos(u*16.325-1.362*v))
      g.attributes.position.setXYZ(i,.026+u*1.466+q,.992+.692*v-2.197*u+.15*q,2.166+1.344*v-.362*u+.83*q)
   }
   g.computeVertexNormals();k.add(g,a.flag)
 })
}
function entrance(d,i){
 const {k,c,a}=d,{box:B,group:G,rod:R}=k
 const [x,z,yaw,w,lo,len,out,style]=doors[i]
 const main=i===0,little=i===1,south=i===4,jewels=i===2
 const spring=[3.113,3.247,3.461,3.262,3.312][i]
 const arch=main||south||i===3,bay=out/2
 const eY=foot(yaw===H?0:i===3?1:2,yaw===H?-z:x)
 c.use(1,true)
 G(x,eY,z,yaw,()=>{
    if(arch){
       c.fan(0,spring,-.408,bay-.019,a.shop,22)
       for(let [r,p]of [[.968,.11],[.777,.043],[.558,.052]])
          c.arc(0,spring,-.243,bay*r-p,bay*r,.102,a.frame,24)
       for(let j=1;j<8;j++)R(0,spring,-.204,(bay-.079)*cos(j*PI/8),spring+(bay-.079)*sin(j*PI/8),-.204,.026,a.frame,5)
       for(let j=0;j<13;j++){
          const u=(j+.5)*PI/13
          const h=j===6?.666:.398
          B((bay+h*.5)*cos(u),spring+(bay+h*.5)*sin(u),.027,bay*PI/13+.037,h,.082,a.masonry,0,0,u-H)
       }
       if(main){
          B(0,spring+bay+.832,.143,.755,.917,.322,a.pale)
          B(0,spring+bay+1.231,.221,1.029,.165,.314,a.pale)
       }
    }
    if(little){
       c.arc(0,3.311,.114,1.046,1.224,.477,a.pale,20)
       c.fan(0,3.314,.166,1.023,a.pale)
       B(0,3.269,.198,2.316,.186,.37,a.pale)
       for(let s of S){
          B(s*1.051,1.602,.092,.218,3.214,.284,a.pale)
          for(let n=0;n<4;n++){
             const t=.34+n*.114
             k.sphere(s*(.428+t*.572),3.61+.095*n,.245,.233-.024*n,.067,.053,0xb0a798)
          }
       }
       for(let n=0;n<7;n++){
          const u=n*tau/7
          k.sphere(.261*cos(u),3.805+.377*sin(u),.299,.11,.116,.074,0xcdc5b4)
       }
       k.sphere(0,3.799,.231,.22,.308,.156,0x978e80)
       for(let s of S)k.sphere(s*.093,3.823,.376,.031,.053,.031,0x574a41)
       B(0,3.753,.389,.049,.19,.058,a.pale)
    }
    if(jewels){
       B(0,3.444,.129,1.982,.146,.271,a.pale)
       for(let s of S)for(let j=0;j<8;j++)B(s*(.764+.138*sin(j*.674)),3.528+j*.259,.099,.143,.298,.237,a.pale,0,0,s*(j-4)*.174)
       for(let t=0;t<2;t++)G(0,4.672,.191+t*.035,0,()=>{
          for(let j=0;j<34;j++){
             const u=tau*j/34,U=tau*(j+1)/34,r=.54-t*.136
             R(r*cos(u),r*1.474*sin(u),0,r*cos(U),r*1.474*sin(U),0,.052,t?0x695d4c:a.pale,4)
          }
       })
       k.sphere(0,4.671,.139,.362,.605,.117,0x7b817a)
       c.text(5,0,3.089,.048,1.387,.134,0,0xd6af73)
    }
    const doorHeight=jewels?2.711:little?2.392:2.655
    for(let s of S){
       const a0=w*.5,extra=bay-a0
       if(extra>.083){
          B(s*(a0+extra*.5),1.471,-.538,extra,2.951,.074,0x3f332a)
          B(s*(a0+extra*.5),1.481,-.172,extra,2.957,.036,a.shop)
          B(s*(a0+extra*.5),.26,-.119,extra,.565,.086,a.frame)
          B(s*(a0+extra*.5),1.467,-.103,extra,.077,.093,a.brass)
          B(s*(bay-.048),1.58,-.137,.078,3.17,.195,a.frame)
       }
       // Two open leaves rest against the inner jambs. Clear space
       // through the middle remains navigable from each direction.
       B(s*(a0+.039),1.375,-.241,.108,2.863,.477,a.frame)
       B(s*(a0+.016),1.39,-.043,.051,2.823,.034,a.brass)
       B(s*(a0-.016),1.359,-1.05,.022,2.688,1.274,a.clear)
       for(let h of [.186,2.605])B(s*(a0-.016),h,-.993,.076,.157,1.233,a.frame)
       B(s*(a0-.016),1.363,-1.598,.072,2.676,.073,a.frame)
       R(s*(a0-.082),.857,-1.472,s*(a0-.082),1.481,-1.472,.023,a.brass,7)
       c.B(s*(a0+.107),1.951,-len*.527,.216,3.955,len*.861,bronze)
       c.B(s*(a0+.088),1.997,-len+.032,.213,4.063,.141,gilt)
       c.B(s*(a0-.014),1.288,-len*.615,.036,.075,len*.722,gilt)
    }
    B(0,doorHeight,-.26,out,.205,.423,a.frame)
    B(0,doorHeight-.117,-.112,out,.027,.073,a.brass)
    B(0,avg(doorHeight,spring),-.221,out,spring-doorHeight,.025,a.shop)
    B(0,spring,-.178,out,.117,.31,a.frame)
    c.B(0,4.295,-len*.543,w+.332,2.697,len*.823,[0x574435,1])
    c.B(0,4.383,-.617,out,2.857,.093,[0x403735,9])
    c.B(0,2.939,-len*.611,w*.765,.032,.273,light)
    if(main){
       const sw=3.993,h=7.986
       B(0,h,.095,sw,2.063,.169,a.frame)
       B(0,h,.186,sw-.278,1.883,.061,a.pale)
       c.arc(0,h-1.888,.085,3.191,3.353,.164,a.frame,20,.941,2.201)
       for(let j=0;j<12;j++){
          const X=(j-5.5)*.282,u=sqrt(3.241**2-X**2)-1.888
          B(X,h+avg(.878,u),.157,.28,u-.878,.082,a.pale)
       }
       for(let s of S){
          const x=s*3.568
          k.rod(x,h,-.006,x,h,.108,.656,a.pale,18)
          k.rod(x,h,.097,x,h,.149,.514,a.frame,18)
          B(x,h+.616,.197,.401,.764,.363,a.pale)
          B(x,h-.593,.169,.201,.514,.321,a.pale)
       }
    }
    if(main||little){
       const y=main?7.985:5.434,t=main?.25:.169,w=main?3.137:1.733,h=main?.533:.302
       for(let l=0;l<2;l++){
          const h0=y+(1-l*2)*t
          c.text(1+l,.017,h0-.019,main?.243:.015,w,h,0,0x91826c)
          c.text(1+l,0,h0,main?.264:.034,w,h,0,0x2d2926)
       }
    }else if(jewels){
       for(let s of S){
          c.text(s<0?3:4,s*2.259,6.214,.148,2.993,.57,0,0x413323)
          c.text(s<0?3:4,s*2.243,6.236,.188,2.993,.57,0,0x936936)
          c.text(6,s*1.711,2.381,.114,.463,.266,0,0x49392d)
          B(s*1.711,1.791,.032,.652,.441,.118,0x5a5044)
       }
    }else{
       for(let s of S)for(let j=0;j<2;j++){
          const x=s*(i===3?3.932:4.785),y=5.868-j*.531
          c.text(1+j,x+.019,y-.021,.027,3.224,.447,0,0x473f35)
          c.text(1+j,x,y,.048,3.224,.447,0,0xa28958)
       }
       balcony(d,0,6.727-eY,i===3?4.232:4.37)
    }
    if(!main)for(let s of S){
       const x=s*(bay+(little?.487:jewels?.862:1.217)),y=little?3.066:jewels?3.481:3.453
       B(x,y-.089,.142,.129,.471,.293,a.green)
       B(x,y,.497,.352,.591,.351,a.bulb)
       for(let u of S)for(let v of S)B(x+.192*u,y,.49+.192*v,.043,.667,.043,a.green)
       B(x,y-.369,.491,.428,.087,.429,a.green)
       B(x,y+.351,.491,.569,.112,.573,a.green)
       B(x,y+.476,.491,.316,.175,.316,a.green)
       R(x,y-.653,.491,x,y+.725,.491,.044,a.green,6)
       if(!jewels){
          const greens=[0x3c502d,0x364832,0x66824d,0x56713b]
          B(x,.285,.56,.459,.512,.473,0x342d29)
          R(x,.394,.56,x,1.791,.56,.036,0x594531,5)
          const rng=k.rng(161+i)
          for(let l=0;l<21;l++){
             let t=l*2.4,y=.444+.057*l
             let radius=.064+.118*(1-(y-.444)/1.45)
             k.sphere(x+.131*cos(t),y,.56+.131*sin(t),radius,.131,radius,greens[floor(rng()*4)])
          }
       }
    }
 })
 if(i===2||i===3||i===4)flag(d,x,8.852,z,yaw)
}
function merchandise(c){
 const {B,R,O,G,jewel,arc,band,mat,T,add}=c
 const cache=new Map()
 // Ruled, fluted rings. Shared sections keep handbags, vases and
 // garments rounded at eye level with a very small mesh per design.
 function loft(profile,s,n=10,key='',flute=0){
   if(key&&cache.has(key))return add(cache.get(key),s,mat.identity())
   const p=[],uv=[],idx=[]
   for(let l=0;l<profile.length;l++){
     const [y,w,d,cx=0,cz=0,r=0]=profile[l]
     for(let j=0;j<n;j++){
        const a=j*tau/n+r,scale=1+(j%2===0?1:-1)*flute*(1-.93*l/profile.length)
        p.push(cx+w*cos(a)*scale,y,cz+d*sin(a)*scale)
        uv.push(j/n,l/(profile.length-1))
        if(l){
          const a=(l-1)*n+j,b=(l-1)*n+(j+1)%n
          idx.push(a,a+n,b,b,a+n,b+n)
        }
     }
   }
   for(let j=1,i=n*(profile.length-1);j<n-1;j++)idx.push(0,j,j+1,i,i+j+1,i+j)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   if(key)cache.set(key,g)
   add(g,s,mat.identity())
 }
 function bag(x,y,z,i,ry=0){
    G(x,y,z,ry,()=>{
       const leather=[dyes[i%dyes.length],7]
       loft([[.004,.159,.057],[.038,.17,.072],[.201,.176,.044],[.221,.147,.036]],leather,8,'satchel')
       B(0,.177,.048,.226,.082,.017,leather)
       B(0,.141,.067,.051,.038,.018,gilt)
       arc(0,.204,0,.072,.087,.022,leather,7)
    })
 }
 function bust(x,y,z,i){
    G(x,y,z,0,()=>{
       loft([[0,.102,.066],[.034,.129,.081],[.201,.179,.121],[.262,.098,.064],[.322,.064,.062]],i%2?0x24262b:0xd2c9b8,8,'bust')
       for(let s of S)R(s*.117,.26,.061,0,.127,.13,.009,gilt,4)
       jewel(0,.117,.135,.039,.047,.024,i%3?[0x9ddcbf,2]:cool)
    })
 }
 function dress(i,s,fancy=false){
    const train=fancy||i%3===0
    const color=Array.isArray(s)?s:[s,10],w=fancy?.717:train?.471:.298
    const y=train?.128:.486
    loft([[y,w,w*.883,0,-w*.148],[y+.084,w*1.01,w*.821,0,-w*.108,.104],
       [.746,w*.519+.021,.197,0,-.028,.074],[.972,.193,.15,0,0,.117],
       [1.154,.138,.112,0,.011],[1.352,.184,.177,0,.012],[1.472,.209,.106],[1.531,.098,.101]],
       color,fancy?28:16,'gown'+(fancy?2:train?1:0),fancy?.113:.079)
    if(fancy){
       loft([[.066,.892,.942,-.016,-.194],[.263,.721,.746,0,-.192,.119],[.746,.469,.492,0,-.082],
          [1.041,.171,.164]],s,26,'tulle',.178)
    }
    for(let j of S){
       const h=i%2===0?1.127:1.043,x=j*.326,z=.025+.048*j
       R(j*.189,1.437,.012,x,h,z,.052,0xcbbcaf,7)
       R(x,h,z,j*.282,.841,.126,.041,0xddcbbb,6)
       jewel(j*.282,.831,.122,.039,.086,.048,0xcfbfad,false)
       if(i%3===1)R(j*.217,1.376,.013,x,1.193,z,.079,color,8)
       if(!train){
          R(j*.098,.517,0,j*.093,.111,-.013,.051,0xdbcbbb,6)
          B(j*.097,.093,.071,.097,.089,.213,0x2e2626)
       }
       R(j*.167,1.483,.066,0,1.295,.197,.009,gilt,5)
    }
    jewel(0,1.273,.205,.047,.065,.024,light)
    band(0,1.151,.008,.167,.035,gilt,14)
    loft([[1.493,.054,.047],[1.586,.05,.053],[1.639,.072,.081,0,.012],[1.748,.1,.105,0,.009],[1.821,.061,.073]],0xe4d2c3,9,'head')
    if(!fancy){
      const color=i%2?0x37272d:0xa29479
      band(-.041,1.797,-.005,.222,.037,color,16)
      band(-.061,1.852,-.007,.112,.091,color)
    }else{
      O(.005,1.792,-.038,.116,.091,.116,0xc5a27c)
      for(let i=0;i<5;i++)jewel((i-2)*.052,1.838-.016*abs(i-2),.015,.037,.061,.031,cool)
    }
 }
 function bouquet(x,y,z,tone=0){
   G(x,y,z,0,()=>{
      loft([[0,.142,.142],[.333,.182,.18],[.463,.12,.121],[.527,.168,.168]],tone===2?gilt:[0x96acaa,4],11,'ewer')
      const flowers=[0xede6d9,0xf1d1c3,0xbda6bd,0xf5e7dd]
      for(let j=0;j<24;j++){
        const t=j*2.398,r=sqrt(j/23)*.428,q=.989-r*.871
        const x=r*cos(t),z=r*sin(t)
        if(j%3===0)R(0,.431,0,x,q,z,.017,0x405636,4)
        if(j%2===0)jewel(x*1.154,q-.144,z*1.154,.131,.091,.163,0x3d5b36)
        jewel(x,q,z,.104,.091,.127,flowers[(j+tone)%4],false)
      }
   })
 }
 function pump(x,y,z,i){
    G(x,y,z,-.612,()=>{
       const s=[dyes[(i+2)%dyes.length],7]
       loft([[.012,.051,.056,0,.094],[.054,.058,.103,0,.072],[.11,.041,.063,0,-.048],[.151,.04,.053,0,-.088]],s,7,'stiletto')
       R(0,.01,-.081,0,.127,-.09,.009,gilt,4)
       B(0,.154,-.086,.066,.006,.075,0x9f7655)
    })
 }
 function star(x,y,z,r,arms=23){
   G(x,y,z,0,()=>{
      const col=arms===23?gilt:bronze
      jewel(0,0,0,r*.103,r*.103,r*.103,light,false)
      for(let j=0;j<arms;j++){
        const t=j*2.398,scale=r*(.681+.289*abs(sin(t*3.249))),h=.053+sin(t*.658)*.347
        const x=scale*cos(t),z=scale*sin(t),y=scale*h
        R(0,0,0,x,y,z,.013,col,4)
        jewel(x,y,z,.042,.063,.041,j%3?light:cool)
      }
   })
 }
 return {bag,bust,dress,loft,bouquet,pump,star}
}

function windowScene(d,F,row,j){
 const {c,a,k,A}=d
 const {G,B,text,R,O,jewel,arc,band,print}=c
 const {side}=F
 const [x,w,t,curved,i]=row
 if(i<0)return
 c.use(1,2)
 const jewelBox=side===2&&x> -23||side===0&&x< -20,slit=w<1.594
 const y=foot(side,x),low=i===8?.015:side===2&&x> -23?.729:.423
 const height=t-low,spring=height-(curved?w/2:0),back=-1.392,frame=.076
 const dark=jewelBox?bronze:[0x332c2d,1]
 const rng=k.rng(754+j*31+side*321)
 G(F.x,0,F.z,F.a,()=>G(x,y+low,0,0,()=>{
    if(i===8){
       k.box(0,height*.5,-.168,w,height,.233,a.frame)
       for(let k=0;k<7;k++)B(0,height*(k+.5)/7,-.042,w-.091,.029,.043,0x594f46)
       B(0,1.417,.004,.381,.232,.053,a.brass)
       text(7,0,1.42,.046,.281,.161,0,0x392f26)
       return
    }
    // Foreground layers move in parallax with the observer.
    // Keep the set, spot fixtures, figures and polished cover separate.
    B(0,height*.5,back-.041,w,height,.063,coal)
    B(0,height-.057,back*.5-.041,w,.086,-back-.09,coal)
    B(0,.055,back*.5,w,.097,-back,dark)
    for(let s of S){
       B(s*(w*.5-.037),height*.5,back*.521,.064,height,-back*.921,dark)
       B(s*(w*.5-.051),spring*.5,-.069,.085,spring,.079,a.frame)
       B(s*(w*.5-.111),spring*.5,-.152,.027,spring,.028,gilt)
       B(s*(w*.5-.142),spring*.53,-1.184,.045,spring*.887,.035,light)
    }
    k.plane(0,spring*.5,-.049,w-frame,spring-.021,a.shop)
    if(curved){
      c.fan(0,spring,-.049,w*.48,a.shop,14)
      arc(0,spring,-.108,w/2-.08,w/2,.105,dark,14)
      B(0,spring,-.105,w,.082,.09,dark)
      B(0,t-.193,.099,.306,.542,.178,a.pale)
    }else B(0,height-.056,-.086,w,.086,.081,dark)
    if(slit||jewelBox){
       const col=jewelBox?[0x846e45,1]:[0x85625e,1]
       const Y=slit?.454:1.299
       print(0,Y+.331,back+.016,w-.111,1.364,4)
       B(0,Y+.002,-.617,w-.148,.128,.969,col)
       B(0,Y*.5,-.624,w-.233,Y-.059,.848,[0x3d3a35,7])
       B(0,Y+.089,-.647,w-.244,.067,.84,luminous)
       A.bust(0,Y+.123,-.616,j+1)
       if(!slit)for(let s of S){
          band(s*w*.271,Y+.22,-.622,.136,.19,gilt,8)
          jewel(s*w*.271,Y+.369,-.621,.071,.082,.078,cool)
       }
       B(0,spring-(slit?.132:.391),-.163,w-.071,slit?.227:.665,.097,col)
       B(0,spring-(slit?.255:.739),-.639,w-.087,.043,1.065,light)
       if(!slit)text(5,0,spring-.364,-.099,min(2.333,w-.163),.239,0,0x241c16)
       if(curved){
          c.fan(0,spring,-.487,w*.464,gilt,16)
          for(let j=-4;j<=4;j++){
             const u=j*w/10,h=sqrt(max(.024,(w*.478)**2-u*u))
             B(u,spring+h*.459,-.368,.021,h*.921,.048,bronze)
          }
       }
    }else{
       print(0,height*.5,back+.031,w-.128,height-.16,i)
       const theme=[[0x58899f,0xcbe1f1],[0xd73a61,0xedd99c],[0x643266,0xf1d095],[0x74583a,0xe7c289],
                    [0x476054,0xe5d09d],[0x87446b,0xdfbea3],[0x3a5678,0xecf5ef],[0x8e7c6e,0xece2c4]][i]
       const actor=(side===0&&i===1?-.17:0)*w,y=height*.237
       for(let j=0;j<3;j++)band(actor,.217+j*y*.34,-.779,.482-j*.049,y*.37,[theme[j%2],j===2?1:7],13)
       G(actor,.184+y*.842,-.74,.161+.623*(rng()-.5),()=>A.dress(i,[theme[1],10]))
       if(i===0||i===2||i===3){
          arc(actor,y+1.531,-1.08,.86,.908,.092,gilt,29,0,tau)
          for(let n=0;n<26;n++){
             const u=n*tau/26
             jewel(actor+.889*cos(u),y+1.53+.889*sin(u),-1.01,.032,.042,.034,i===0?cool:light)
          }
       }
       for(let s of S){
          const x=s*w*.345
          const h=.435+.739*rng()
          B(x,h*.5+.121,-.821,.541,h,.531,[theme[0],7])
          B(x,h+.151,-.821,.571,.046,.563,gilt)
          if(s<0)A.bag(x,h+.194,-.781,i+4,.355)
          else A.bust(x,h+.191,-.747,i)
          for(let n=0;n<5;n++){
             const u=x+(rng()-.5)*.607,z=-.227-.774*rng(),top=height-.095,t=top-rng()*1.662-.223
             if(i===1||i===7){
               band(x,h+.391+.13*n,-1.151,.197-.019*n,.119,[n%2?0x8fb388:0xa83442,7],8)
             }else{
               R(u,top,z,u,t,z,.004,gilt,3)
               jewel(u,t,z,.048+.116*rng(),.073+.177*rng(),.056,n%2?[theme[1],1]:light,n%3!==1)
             }
          }
       }
       B(0,height-.162,-.629,w-.411,.042,.249,light)
       if(j%3===1)A.star(-actor,height-.765,-.491,.462,12)
    }
    B(0,.039,-.041,w,.082,.129,dark)
    if(side===2&&i!==8||side===1&&i===7){
      const h=height+.083
      B(0,h,.417,w+.166,.073,1.06,[0x665d58,7],0,.345)
      B(0,h-.227,.899,w+.156,.162,.057,coal)
      text(jewelBox?5:0,0,h-.219,.933,1.453,.117,0,0xf5e9d4)
      for(let s of S)R(s*w*.465,h+.498,.016,s*w*.465,h-.149,.871,.012,bronze,5)
    }
 }))
}

const surfaces=[0xc9d2cb,0xddd2c8,0xd8d0c5,0x9a6849,0xe9e1db,0x9d7960,0x89654f,0xddc2a1]
const facings=[0xd5ded7,0xdfd5cd,0xe1d8cf,0xa69382,0xeae2db,0xc9b7aa,0xb9b0a4,0xbad0cc]
function makeRoom(d,f){
 const {k,c}=d,{B,G,panel,incline}=c
 c.use(f,false)
 const y=L[f],h=top(f),rise=h-y
 let rects=!f?[base]:[[W+.156,E-.124,N+.124,.049],[WR+.124,E-.124,.049,3.614],[WS+.136,E-.124,3.614,Z-.127]]
 if(f===7)rects=remove(rects,[gift,E,bx[1],bx[6]])
 const floorColor=[surfaces[f],[3,5,6,7].includes(f)?16:f===2?12:15]
 for(let r of rects){
   if(f===7){
      panel(r,h+.15,.293,[0xe0dfd7,6])
   }else{
      for(let s of (f===1?remove(remove([r],well),opening):remove([r],well)))panel(s,h+.061,.119,[0xefe7de,6])
   }
 }
 if(f===7)panel([gift,E-.105,bx[1],bx[6]],y-.21,.168,[0xd1c6b3,6])
 if(f)rects=remove(rects,well)
 if(f===2)rects=remove(rects,opening)
 if(f===1)for(let r of landings)rects=remove(rects,r)
 for(let r of rects)panel(r,y-.079,.158,floorColor)
 function wall(x,X,z,V,col=facings[f]){
    if(x>X||z>V)return
    panel([x,X,z,V],avg(y,h),rise+.009,col)
 }
 if(!f){
   const [x,X,z,V]=base
   wall(x,X,z,z+.201);wall(x,X,V-.201,V)
   wall(x,x+.201,z+.201,V-.201)
   wall(X-.201,X,z+.201,V-.201)
 }else{
   wall(W+.408,W+.484,N+.467,-.31)
   wall(W+.476,WR+.401,-.314,-.117)
   wall(WR+.35,WR+.454,-.221,3.978)
   wall(WS+.381,WR+.35,3.991,4.108)
   wall(WS+.408,WS+.499,4.108,Z-.466)
 }
 if(f===1){
   const depth=1.581,n=N+depth,s=Z-depth,west=E-depth
   let x=W+.489
   for(let [a,b]of [landings[3],[west,west]]){wall(x,a,n-.093,n);x=b}
   x=WS+.509
   for(let [a,b]of [landings[4],[west,west]]){wall(x,a,s,s+.093);x=b}
   let z=n
   for(let [,,a,b]of [landings[1],landings[0],landings[2],[0,0,s,s]]){
      wall(west,west+.083,z,a)
      z=b
   }
   for(let i=0;i<doors.length;i++){
      const [x,z,a,w,lo,len]=doors[i]
      G(x,0,z,a,()=>{
        const [length,target]=aprons[i],pitch=atan2(lo-target,length)
        B(0,avg(lo,target)-.065*cos(pitch),length*.5-.065*sin(pitch),w+.334,.13,hypot(length,target-lo),[0x7b7167,5],0,pitch)
        const angle=atan2(grade-lo,len)
        B(0,avg(lo,grade)-.055*cos(angle),-len*.5-.055*sin(angle),w,.11,hypot(len,lo-grade),[0xa1988e,5],0,angle)
        B(0,lo+.009,-.063,w-.068,.018,.146,gilt)
      })
   }
   // Van Cleef has its own door and a separate shop on the corner.
   wall(-23.642,-23.455,19.154,s,0xe5d5bd)
   wall(-23.455,west,19.154,19.314,0xdec7a9)
   c.text(5,-19.678,3.171,19.325,4.229,.482,0,0x5e4933)
 }else if(f===2){
   wall(-23.642,-23.455,19.154,Z-.457,0xe5d5bd)
   wall(-23.455,E-.456,19.154,19.314,0xdec7a9)
 }else if(f===7){
   wall(gift-.323,gift-.26,bx[1]-.281,bx[6]+.279,0xc8c3b9)
   wall(gift-.301,E-.472,bx[1]-.395,bx[1]-.346,0xc5d1d0)
   wall(gift-.301,E-.472,bx[6]+.346,bx[6]+.387,0xd3c6b6)
 }
 c.use(f,true)
 const mat=[0xe8e1db,6]
 // Shallow coves running the long axes. The pods provide local pools
 // of light without adding per-frame point lights to the city.
 for(let x of [-46.212,-38.975,-31.267,-23.712,-17.722]){
   if(f===7&&x>gift)continue
   const lanes=x===-38.975?[[N+2.64,escB-.456],[escA+.561,Z-2.777]]:[[N+2.62,f===1&&x> -23.926?18.542:Z-2.779]]
   for(let [u,v]of lanes){
     B(x,h-.099,avg(u,v),.473,.177,v-u,mat)
     B(x,h-.192,avg(u,v),.103,.028,v-u-.313,luminous)
   }
   for(let z of [-25.966,-21.216,-16.463,-11.697,-6.914,-2.124,2.66,7.448,12.229,17.013,21.788,26.612]){
      if(f===1&&x> -24&&z>19)continue
      if(x===-38.975&&z>escB-.612&&z<escA+.323)continue
      B(x+.487,h-.083,z,.154,.125,.18,bronze)
      B(x+.487,h-.154,z,.121,.034,.137,light)
   }
 }
 if(f===1){
    B(-27.683,y+.011,10.545,17.336,.021,7.067,[0xb5a89c,12])
    B(-20.999,y+.013,24.642,4.669,.022,8.473,[0x9e896a,12])
 }else if(f===7){
    B(-31.563,y+.011,-24.334,31.679,.021,9.739,[0xb9b7aa,12])
 }
}
function elevator(d,f){
 const {c}=d,{B,G,text,R}=c
 c.use(f,true)
 const Y=L[f],h=top(f)-Y
 G(-47.584,Y,Q,H,()=>{
    B(0,h*.5,-.45,10.949,h,.891,[0x9d8067,8])
    B(0,.154,.061,10.945,.303,.174,bronze)
    for(let j=-1;j<=1;j++){
       const x=3.413*j
       B(x,1.296,.051,2.08,2.597,.081,ink)
       for(let s of S){
          B(x+s*.459,1.235,.116,.895,2.467,.087,[0x927050,1])
          B(x+s*.459,1.273,.181,.637,1.981,.044,[0xb8996d,1])
          B(x+s*.459,1.279,.223,.588,1.906,.046,[0x82654b,1])
          B(x+s*.972,1.311,.205,.115,2.644,.188,gilt)
          B(x+s*1.152,1.328,.143,.24,2.65,.117,marble)
       }
       B(x,2.679,.238,2.552,.13,.263,bronze)
       B(x,2.783,.176,2.711,.076,.252,gilt)
       text(8,x,1.548,.288,.419,.264,0,0xffedbc)
       for(let s of S)text(s>0?41:40,x+.253*s,2.913,.177,.173,.211,0,j?0xcbaa7a:0xffeba9)
    }
    for(let s of S){
       B(s*1.764,1.418,.133,.261,.538,.073,ink)
       for(let j of S)R(s*1.764,1.415+j*.129,.169,s*1.764,1.415+j*.129,.202,.041,light,7)
       B(s*1.764,2.211,.056,.421,.389,.148,bronze)
       text(32+f,s*1.764,2.216,.148,.221,.239,0,0xfff0c4)
       B(s*4.972,1.735,.114,.221,2.479,.114,luminous)
    }
    const px=3.117
    B(px+1.811,1.69,.41,1.557,1.981,.114,[0x342823,1])
    B(px+1.811,1.69,.478,1.481,1.913,.05,panelIvory)
    for(let i=0;i<8;i++){
       const x=px+1.277,y=2.397-i*.194
       text(39-i,x,y,.516,.105,.118,0,0x534330)
       text(51-i,x+.631,y,.52,1.043,.127,0,0x342923)
    }
    text(29,0,h-.257,.034,1.612,.183,0,0xead7b8)
 })
}
function conveyors(d,f){
 const {k,c,a}=d,{B,G,slab,text,incline}=c
 c.use(f,false)
 const y=L[f],Y=L[f+1],rise=Y-y,s=escA,t=escB,x=escX,w=escW
 const dz=(t-s)/escN,h=rise/escN
 incline(x,y-.187,s,x,Y-.187,t,2*w-.018,.289,[0x564e42,1])
 for(let j of [-1,0,1]){
    const u=x+w*j
    incline(u,y+.063,s,u,Y+.063,t,.144,.313,silver)
    incline(u,y+.94,s,u,Y+.94,t,.074,.219,bronze)
    incline(u,y+1.083,s,u,Y+1.083,t,.125,.094,ink)
    slab([u,y+.166,s],[u,Y+.166,t],[u,Y+1.044,t],[u,y+1.044,s],a.clear)
    for(let n of [0,1]){
       const h=n?Y:y,v=n?t:s,q=n?-1:1
       B(u,h+.115,v+q*.218,.147,.259,.527,silver)
       B(u,h+.632,v+q*.116,.057,.882,.266,[0xd2bb8e,1])
       B(u,h+1.076,v+q*.152,.131,.096,.382,ink)
    }
 }
 for(let j of S)for(let i=0;i<escN;i++){
    const X=x+j*w*.5,v=s+dz*(i+.5),z=y+(i+.5)*h
    B(X,z-.092,v,w-.149,.197,-dz-.004,[0x746e62,14])
 }
 for(let j of S){
   for(let i of [0,1]){
      const h=i?Y:y,z=(i?t:s)+(i?-1:1)*.451
      B(x+j*w*.5,h+.015,z,w-.163,.023,.826,silver)
      B(x+j*w*.5,h+.031,z+(i?.262:-.262),w-.189,.014,.096,0xd9ba42)
   }
 }
 // Each return is a closed well on the very top and bottom only.
 if(!f){
   B(x,avg(y,Y),t+.091,2*w+.031,rise-.252,.173,[0x776454,1])
   for(let u of [x-w,x+w])slab([u,y,s],[u,y,t],[u,Y-.224,t],[u,y+.051,s-.183],bronze)
 }
 if(f===6)for(let u of [x-w,x+w]){
   slab([u,y+1.065,s],[u,Y+1.065,t],[u,Y+1.065,s],[u,y+1.269,s],a.clear)
   B(u,Y+1.083,avg(s,t),.097,.104,s-t,bronze)
 }
 if(f===6){
    B(x,Y+.556,s-.008,w*2,1.065,.073,a.clear)
    B(x,Y+1.072,s-.008,w*2,.09,.102,bronze)
 }
 if(!f){
    B(x,y+.552,t-.042,w*2,1.103,.103,marble)
 }
 c.use(f,true)
 const y0=top(f)-.349
 B(x,y0,s+1.574,2*w-.213,.431,.121,ink)
 text(40,x-.955,y0,s+1.652,.201,.23,0,0xe8c796)
 text(45+f,x+.1,y0,s+1.659,1.914,.207,0,0xfff5dc)
}
function screen(d,it){
 const {c,k}=d,{B,arc,text,G}=c
 const {w,d:dep,kind,x,z,options}=it
 const f=kind==='arch'?1:kind==='ginger'?0:kind==='dining'?7:4
 const half=kind==='arch'?1.747:1.55,base=f===1?2.8:f===7?1.472:1.833
 const head=top(f)-L[f]
 let a=-w/2
 const col=f===7?0xacc3c2:f===0?[0xd99988,13]:[0xe2d7c9,5]
 for(let u of [...options,w/2+half]){
   let b=u-half
   if(b>a+.028){
      B(avg(a,b),head*.5,0,b-a,head,dep,col)
      B(avg(a,b),.16,.008,b-a,.317,dep+.131,bronze)
      B(avg(a,b),head-.144,.018,b-a,.116,dep+.149,gilt)
      if(b-a>2.2){
         const s=[1,-1][+(f===7||f===0)]
         const id=f===7?10:f===4?14:f===1?15:11
         text(id,avg(a,b),1.973,s*(dep*.5+.027),min(2.76,b-a-.488),.253,s===1?0:PI,0x513f2d)
      }
   }
   if(u<w/2){
      const r=min(half+.029,head-base-.093)
      for(let j of S){
         B(u+j*(half+.017),base*.5,.006,.127,base,dep+.124,gilt)
         for(let n=0;n<8;n++){
            const p=n*H/8,q=(n+1)*H/8
            const P=(t,h,v)=>[u+j*half*cos(t),h?head:base+r*sin(t),v]
            for(let v of S)c.slab(P(p,0,dep*v*.5),P(p,1,dep*v*.5),P(q,1,dep*v*.5),P(q,0,dep*v*.5),col)
         }
      }
      arc(u,base,.012,r-.037,r+.069,dep+.123,gilt,13)
   }
   a=u+half
 }
}
function casework(d,it,f){
 const {k,c,A,a}=d,{B,G,band,jewel,R}=c
 const {w,d:l,n,kind,x,z}=it
 const handbag=kind==='handbag',makeup=kind==='beauty',home=kind==='home',shoe=kind==='shoe'
 const peak=makeup?1.012:shoe?.913:home?.827:.866
 const color=makeup?[0x92b8b0,4]:home?oak:handbag?dusty:[0xc6b7a3,9]
 const width=w-.063
 B(0,.101,0,w-.119,.186,l-.121,bronze)
 B(0,.438,0,w-.216,.674,l-.216,color)
 if(makeup)B(0,.551,0,w-.206,.057,l-.207,luminous)
 B(0,peak-.036,0,w,.078,l,[0xe8e2d7,5])
 B(0,peak-.104,0,w+.015,.034,l+.015,gilt)
 for(let j of S)for(let i of S){
   B(j*(w/2-.069),peak*.5,i*(l/2-.069),.054,peak,.063,bronze)
   if(handbag)B(j*(w/2-.451),.478,i*(l/2-.102),.521,.051,.053,gilt)
 }
 if(!home&& !shoe && !handbag && !makeup){
   const v=peak+.304
   B(0,peak+.017,0,width-.167,.031,l-.224,luminous)
   for(let u of S){
      B(0,v,u*(l*.5-.037),width,.048,.063,bronze)
      B(u*(width/2-.03),v,0,.058,.046,l-.069,bronze)
      for(let p of S)B(u*(width/2-.037),peak+.143,p*(l*.5-.037),.036,.314,.038,gilt)
   }
   B(0,peak+.154,0,w-.082,.312,l-.064,a.litGlass)
   for(let j=-2;j<=2;j++){
      const x=w*.169*j
      B(x,peak+.072,.017,w*.146,.048,l*.556,0xe6d4be)
      for(let j of S)jewel(x,peak+.137,.171*j,.055,.044,.069,j<0?cool:[0x3e8c7d,1])
   }
   return
 }
 if(handbag||shoe){
    const holder=handbag?[0xcdb690,1]:[0x957f63,1]
    for(let j=0;j<6;j++){
       const u=(j-2.5)*w*.153,q=(j%2?1:-1)*l*.183,h=peak+(j%3)*.165
       if(j%3){
         B(u,avg(peak,h),q,.041,h-peak,.063,holder)
         B(u,h,q,.456,.048,.318,holder)
       }
       if(handbag)A.bag(u,h+.037,q,n+j,j%2?.241:-.314)
       else{
         A.pump(u-.097,h+.037,q,n+j);A.pump(u+.059,h+.037,q,n+j)
       }
    }
 }else if(makeup){
    B(0,peak+.159,0,w*.847,.308,.286,[0xccdbce,4])
    for(let s of S)for(let j=0;j<12;j++){
       const x=(j-5.5)*w*.078,z=s*.376,h=.111+.032*(j%4)
       const col=[[0xf5cda8,4],[0xca8a7c,4],[0x9e682f,4],[0xcacac3,4]][(n+j)%4]
       B(x,peak+h*.5,z,.106,h,.096,col)
       B(x,peak+h+.021,z,.073,.053,.069,j%2?bronze:silver)
    }
    for(let j of [-2,-1,0,1,2]){
       const x=j*.641
       B(x,peak+.384,0,.118,.136,.097,ice)
       B(x,peak+.482,0,.076,.075,.068,gilt)
    }
 }else{
    const col=[0x969a99,0x7196a2,0xca996f,0x948090]
    for(let j of [-1,0,1]){
       G(j*.978,peak,.151,0,()=>{
          if(!j&&n%2)A.bouquet(0,0,0,1)
          else A.loft([[0,.182,.182],[.144,.224,.224],[.373,.261,.261],[.52,.113,.113],[.641,.14,.14]],[col[(n+4+j)%4],4],8,'celadon')
       })
       for(let q=0;q<3;q++)band(j*.917,peak+.023+.045*q,-.367,.168,.041,q===1?gilt:white,9)
    }
 }
}
function furniture(d,it,f){
 const {k,c,A,a}=d,{B,G,band,jewel,R,arc,text,O}=c
 const {x,z,w,d:l,rot,n,kind}=it
 c.use(f,true)
 G(x,L[f],z,rot,()=>{
    if(it.options)return screen(d,it)
    if(kind==='column'){
       const h=top(f)-L[f]
       const stem=f===3?oak:f===5?0xcfbba2:f===7?[0xbfd0cc,9]:marble
       B(0,h*.5,0,w,h,l,stem)
       B(0,.163,0,w+.124,.333,l+.124,bronze)
       B(0,h-.119,0,w+.198,.241,l+.198,panelIvory)
       B(0,h-.329,0,w+.089,.184,l+.089,cream)
       if(f===1||f===7)for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
          B(0,h*.5,w*.5+.014,w-.093,h-.863,.036,bronze)
          B(0,h*.5,w*.5+.046,w-.164,h-.927,.04,mirror)
          if(f===1)B(0,h*.5,w*.5+.079,.104,.791,.076,luminous)
       })
       return
    }
    if(kind==='alcove'||kind==='shelf'){
       const width=w,h=min(top(f)-L[f]-.143,3.192)
       const col=f===6?[0x6e5642,8]:f===7?[0x9fbcbb,13]:f===0?[0xc9d8d3,4]:marble
       B(0,h*.5,-.242,width,h,.193,col)
       B(0,.251,0,width,.479,.621,[0x85705a,8])
       B(0,h-.136,.021,width+.102,.208,.674,bronze)
       for(let j of [-1,0,1])B(j*(width/2-.069),h*.5,.072,.089,h-.041,.368,gilt)
       for(let q of [0,1,2]){
          const y=.631+q*.715
          B(0,y,.102,width,.077,.494,f===6?oak:gilt)
          B(0,y+.052,.151,width-.075,.035,.124,luminous)
          for(let j of [-1,1]){
             const x=width*.261*j
             if(f===2)A.pump(x,y+.084,.213,n+q+2+j)
             else if(f===1&&n%2)A.bust(x,y+.084,.158,n+q+2+j)
             else if(f===1||f===3||f===5)A.bag(x,y+.084,.167,n+q+2+j,-.127*j)
             else if(f===0){
                for(let v=-1;v<=1;v++)B(x+v*.431,y+.205,.139,.135,.311,.124,v?ice:gilt)
             }else if(f===7){
                R(x,y+.279,.084,x,y+.279,.122,.233,q===0?ice:white,14)
                R(x,y+.279,.121,x,y+.279,.142,.192,q===1?bronze:gilt,12)
             }else for(let v=0;v<3;v++)B(x,y+.114+v*.083,.164,.571,.08,.311,[dyes[(n+v+2+j)%dyes.length],7])
          }
       }
       return
    }
    if(kind==='rack'){
       const h=1.965
       B(0,.103,0,w,.191,l-.203,f===6?oak:marble)
       for(let j of S)B(j*(w/2-.151),h*.5,0,.051,h,.049,bronze)
       B(0,h,0,w-.217,.044,.057,gilt)
       for(let i=0;i<12;i++){
          const x=(i-5.5)*w*.0715,v=i%3
          G(x,h-.186,.01,H-.189,()=>{
             const color=[dyes[(n+floor(i*.36)+f*2)%dyes.length],10]
             R(0,.19,0,0,.047,0,.009,gilt,4)
             A.loft([[-1.366+.182*v,.29,.141],[-.882,.241,.132],[-.397,.169,.074],
                [-.098,.264,.083],[0,.096,.042]],color,8,'hanger'+v,.18)
             for(let j of S)B(j*.241,-.411,0,.096,.581,.096,color,0,0,.124*j)
          })
       }
       return
    }
    if(kind==='figure'||kind==='gown'){
       let bridal=kind==='gown'
       band(0,.134,0,bridal?1.149:.773,.251,marble,16)
       band(0,.267,0,bridal?1.15:.776,.026,gilt,17)
       G(0,.289,0,.067*(n%9)-.33,()=>A.dress(n,bridal?[0xfff7e6,10]:[dyes[n%dyes.length],10],bridal))
       if(bridal){
           arc(0,1.784,-1.089,1.064,1.135,.132,bronze)
           for(let s of S)B(s*1.098,.881,-1.089,.09,1.793,.121,bronze)
           B(0,1.172,-1.143,2.092,2.305,.072,mirror)
       }
       return
    }
    if(kind==='seat'){
       const silk=[f===4?0xb99795:f===6?0x7e5a42:0x737f80,7]
       B(0,.158,0,w-.246,.207,l-.197,bronze)
       B(0,.354,0,w,.294,l,silk)
       B(0,.651,-l*.408,w-.114,.519,.276,silk,0,-.149)
       for(let s of S)B(s*(w*.5-.213),.531,.114,.392,.241,l-.254,silk)
       for(let j=-2;j<=2;j++)jewel(j*w*.151,.651,-l*.408+.158,.032,.038,.017,gilt)
       return
    }
    if(kind==='vase'||kind==='crown'){
       const main=kind==='crown'
       B(0,.47,0,w*.861,.89,l*.679,mirror)
       B(0,.933,0,w*.932,.105,l*.772,bronze)
       B(0,.994,0,w*.904,.063,l*.743,marble)
       A.bouquet(0,1.03,0,2)
       if(main){
          const h=top(f)-L[f]
          B(0,h-.516,0,.052,.973,.051,gilt)
          A.star(0,h-1.172,0,w*.246)
       }
       if(w>3)for(let j of S)G(j*(w*.38),.977,0,0,()=>{
          A.bust(0,.015,.119,2)
          if(main)B(0,.183,0,.677,.388,.618,a.litGlass)
       })
       return
    }
    if(kind==='bar'||kind==='table'||kind==='cafeTable')return dining(d,it,f)
    casework(d,it,f)
 })
}
function dining(d,it,f){
 const {a,k,c,A}=d,{B,G,O,R,band,jewel,slab,text}=c
 const {kind,w,d:l,n}=it
 const pale=f===7,china=[0xe9dfd2,4],cover=pale?[0xc4d6d2,7]:[0x844f4a,7]
 if(kind==='bar'){
   B(0,.498,0,w,.962,l,[0x766353,8])
   B(0,1.013,0,w+.142,.106,l+.103,marble)
   B(0,.195,l*.5,.867*w,.052,.122,bronze)
   B(0,1.658,-l*.5-.819,w,3.313,.138,mirror)
   for(let q of [0,1,2]){
     const y=1.271+.637*q
     B(0,y,-l*.5-.552,w,.065,.486,bronze)
     B(0,y+.042,-l*.5-.422,w-.051,.027,.044,luminous)
     for(let j=-4;j<=4;j++){
        const x=j*.779
        B(x,y+.167,-l*.5-.526,.117,.244,.091,[j%2?0x477668:0x714932,4])
        B(x,y+.323,-l*.5-.524,.047,.082,.044,gilt)
     }
   }
   A.bouquet(-1.328,1.069,0,2)
   text(pale?10:11,0,.619,l*.5+.021,3.057,.321,0,0xe7d6b2)
   for(let j of S)for(let i=0;i<3;i++){
      const x=j*(.868+i*.817)
      R(x,0,1.317,x,.573,1.317,.057,bronze)
      band(x,.639,1.317,.262,.142,cover,12)
   }
   return
 }
 const chair=pale?[0x8fb0b3,7]:[0xae7564,7]
 const bird=pale&&n%2===0
 G(0,0,0,pale?H:0,()=>{
    B(0,.093,0,.432,.064,.423,bronze)
    R(0,.056,0,0,.739,0,.062,gilt,7)
    B(0,.744,0,1.165,.059,1.034,pale?white:oak)
    B(0,.781,0,1.114,.021,.987,pale?panelIvory:[0x774642,8])
    for(let j of S)G(0,0,0,j===-1?PI:0,()=>{
       const x=.096,z=.253
       band(x,.806,z,.145,.023,gilt,13)
       band(x,.821,z,.136,.019,china,14)
       band(x,.836,z,.071,.016,white,12)
       B(x,.859,z,.181,.024,.131,[pale?0xe4e1d4:0xb89a8e,7],.196)
       for(let i of S)B(x+i*.189,.816,z,.014,.015,.236,silver)
       R(-.232,.792,.134,-.232,.923,.134,.008,silver,4)
       band(-.232,.965,.134,.044,.085,ice,7)
       for(let s of S)for(let p of S)R(s*.264,.021,.799+p*.241,s*.219,.442,.791+p*.192,.024,pale?cream:bronze,5)
       B(0,.468,.837,.56,.14,.573,chair)
       if(bird){
          for(let r=0;r<8;r++){
             const a=.067+r*(PI-.134)/8,b=.067+(r+1)*(PI-.134)/8
             const q=(u,v,r,h)=>[r*cos(u),h,v+r*sin(u)]
             slab(q(a,.826,.321,.481),q(b,.826,.321,.481),q(b,.813,.348,1.208),q(a,.813,.348,1.208),cover)
             slab(q(a,.813,.348,1.208),q(b,.813,.348,1.208),q(b,.791,.207,1.479),q(a,.791,.207,1.479),cover)
             slab(q(a,.791,.207,1.479),q(b,.791,.207,1.479),[0,1.544,.792],[0,1.55,.797],cover)
             R(...q(a,.827,.326,.51),...q(a,.813,.354,1.208),.009,cream,4)
          }
       }else{
          for(let s of S)R(s*.196,.476,1.048,s*.262,.976,1.094,.035,pale?cream:oak,5)
          c.arc(0,.971,1.092,.234,.289,.091,pale?white:oak,10)
          for(let s of S)R(0,.531,1.061,s*.154,1.177,1.087,.037,pale?panelIvory:oak,4)
       }
    })
    band(0,.886,0,.048,.177,mirror,7)
    for(let j=0;j<6;j++)jewel(.036*cos(j),1+.049*sin(j),.045*sin(j),.044,.042,.063,j%2?0x8c2943:0xd6b8ad,false)
 })
}
function diningSkin(d,f){
 const {c,A}=d,{B,G,print,band,arc,R,text}=c
 c.use(f,true)
 if(f===7){
    const h=top(f)-L[f]
    G(-30.931,L[f],-24.335,0,()=>{
       for(let x of [-11.79,-3.233,5.128,12.571]){
          B(x,h-.11,0,.056,.213,.056,gilt)
          A.star(x,h-.298,0,1.213,31)
       }
       for(let i=0;i<6;i++){
          const x=-17.886+5.869*i
          for(let s of S)for(let k=0;k<3;k++)B(x+s*(2.361+k*.124),h*.5,-4.747,.132,h-.042,.269,[0xa6b8b7,10])
          B(x,h-.126,-4.688,5.238,.226,.314,cream)
       }
       for(let j of [3.211,-5.622,10.991]){
          B(j,1.732,4.914,.097,.377,.087,bronze)
          for(let s of S){
             R(j,1.726,4.913,j+s*.31,1.986,4.542,.013,gilt,5)
             band(j+s*.31,2.117,4.542,.177,.252,luminous,12)
          }
       }
    })
    return
 }
 G(-33.5,L[0],23.583,0,()=>{
    for(let z of [5.833]){
       B(0,2.019,z,32.824,4.066,.121,[0xc28e84,13])
       for(let j of [-1,0,1]){
          B(j*7.001,1.954,z-.116,4.222,1.788,.232,0x462a23)
          B(j*7.001,1.918,z-.243,4.197,.092,.379,gilt)
          for(let i=-2;i<=2;i++)for(let q of S){
             let x=j*7.001+i*.759,y=1.918+q*.363
             R(x,y,z-.215,x,y,z-.323,.304,[i%2?0xddd8bc:0x95afb4,4],14)
             R(x,y,z-.312,x,y,z-.334,.238,i%2?luminous:gilt,14)
          }
       }
    }
    B(0,3.967,0,26.943,.131,3.701,[0x825f39,1])
    for(let j=-2;j<=2;j++){
       const x=j*5.377
       R(x,3.964,0,x,3.083,0,.018,gilt,5)
       G(x,2.676,0,0,()=>A.loft([[0,.112,.112],[.178,.397,.397],[.654,.411,.411],[.892,.112,.112]],luminous,10,'flute'))
       band(x,2.881,0,.413,.048,gilt,12)
    }
 })
}

// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items){
 const item=items[0]
 d.k.instanceSet('Bergdorf · '+ends[f]+' · '+item.kind,items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.A=merchandise(model.c)
   furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['column','beauty','table','cafeTable','shoe','rack'])
function cabinets(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=it.kind+(it.kind==='table'?it.n%2:'')
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())k.phases(function caseCopies(){copies(d,f,items)})
 for(let j=0;j<others.length;j+=7)k.phases(function salon(){
   for(let m=j;m<min(others.length,j+7);m++)furniture(d,others[m],f)
 })
}

function boutique(d){
 const {c,A,a}=d,{B,G,R,band,text,slab}=c
 const skin=[0xbea67f,1],satin=[0xc3a476,8],stone=[0xd9c7a1,5]
 c.use(1,true)
 const world=(theta,r,h)=>[vcX+r*cos(theta),h,vcZ+r*sin(theta)]
 G(vcX,0,vcZ,0,()=>{
    const edge=(r,t,h)=>[r*cos(t),h,r*sin(t)]
    for(let i=0;i<vcN;i++){
       const u=i*endAngle/vcN,v=(i+1)*endAngle/vcN
       const h=L[1]+(i+1)*flight,b=h-flight
       const lo=(r,t)=>edge(r,t,b),hi=(r,t)=>edge(r,t,h)
       slab(hi(inner,u),hi(inner,v),hi(outer,v),hi(outer,u),satin)
       slab(lo(inner,u),lo(outer,u),hi(outer,u),hi(inner,u),skin)
       slab(lo(inner,u),lo(inner,v),lo(outer,v),lo(outer,u),stone)
       R(...edge(inner,u,h+.001),...edge(outer,u,h+.001),.013,luminous,5)
       for(let r of [inner,outer]){
          slab(edge(r,u,b-.146),edge(r,v,h-.146),edge(r,v,h+.097),edge(r,u,b+.097),gilt)
          slab(edge(r,u,b+.068),edge(r,v,h+.068),edge(r,v,h+.926),edge(r,u,b+.926),a.clear)
          R(...edge(r,u,b+1.022),...edge(r,v,h+1.022),.048,skin,6)
          if(i%2===0)R(...edge(r,u,b),...edge(r,u,b+1.022),.024,skin,6)
       }
    }
    // A light termination below a circular ceiling boss.
    const h=top(2)
    band(0,h-.092,0,1.046,.183,gilt,23)
    for(let i=0;i<11;i++){
       const t=i*2.418,r=.399
       const y=h-.757-i*.206,x=r*cos(t),z=r*sin(t)
       R(x,h-.164,z,x,y,z,.008,bronze,4)
       c.jewel(x,y,z,.071,.332,.073,i%3?light:cool,false)
    }
 })
 // The upper landing projects into one corner of the well.
 c.panel(bridge,L[2]-.143,.28,stone)
 function rail(x,z,u,v){
    const h=L[2]
    slab([x,h,z],[u,h,v],[u,h+.988,v],[x,h+.988,z],a.clear)
    R(x,h+1.023,z,u,h+1.023,v,.047,gilt,6)
    R(x,h-.14,z,u,h-.14,v,.089,skin,6)
    const n=Math.ceil(hypot(x-u,z-v)/1.268)
    for(let j=0;j<n;j++){
       let a=x+(u-x)*j/n,b=z+(v-z)*j/n
       R(a,h-.222,b,a,h+1.023,b,.028,gilt,5)
    }
 }
 const [x,X,z,V]=opening
 rail(vcX,vcZ-inner,X,vcZ-inner)
 rail(X,vcZ-inner,X,V)
 rail(X,V,x,V)
 rail(x,V,x,z)
 rail(x,z,vcX,z)
 // The five independent bell cases use curved shells and a metallic
 // plinth with a raised necklace form visible from all four sides.
 function bell(x,z,f,i){
    c.use(f,true)
    G(x,L[f],z,0,()=>{
       band(0,.048,0,.431,.089,bronze,14)
       band(0,.543,0,.196,.989,skin,12)
       band(0,1.018,0,.404,.134,gilt,18)
       band(0,1.108,0,.376,.048,luminous,15)
       A.bust(0,1.147,0,i)
       const glass=a.clear
       for(let j=0;j<12;j++){
          const u=tau*j/12,v=tau*(j+1)/12
          const p=(t,l,y)=>[l*cos(t),y,l*sin(t)]
          slab(p(u,.327,1.112),p(v,.327,1.112),p(v,.327,1.54),p(u,.327,1.54),glass)
          slab(p(u,.327,1.54),p(v,.327,1.54),p(v,.146,1.749),p(u,.146,1.749),glass)
          if(j%3===0)R(...p(u,.327,1.111),...p(u,.327,1.547),.007,light,4)
       }
       band(0,1.751,0,.156,.028,gilt,13)
    })
 }
 for(let f of [1,2]){
    c.use(f,true)
    const y=L[f],h=top(f)-y
    G(0,y,0,0,()=>{
       const center=avg(-23.455,-15.321)
       for(let s of S){
          const z=s<0?19.325:f===1?29.153:30.19
          B(center,h*.5,z,7.983,h-.011,.028,satin)
          B(center,h-.247,z-s*.091,7.99,.197,.21,skin)
          B(center,h-.393,z-s*.069,7.99,.071,.091,luminous)
          for(let j=-1;j<=1;j++){
             const x=center+j*2.538
             B(x,1.655,z-s*.084,1.491,1.821,.097,gilt)
             B(x,1.655,z-s*.14,1.364,1.706,.068,0x362e2a)
             B(x,1.655,z-s*.222,1.138,1.482,.119,[0x504037,7])
             B(x,1.211,z-s*.283,1.113,.078,.266,luminous)
             G(x,1.259,z-s*.334,s<0?0:PI,()=>A.bust(0,0,0,j+2))
          }
       }
       B(-23.408,h*.5,vcZ,.058,h-.03,9.605,stone)
       for(let j=0;j<7;j++){
          const z=20.883+j*1.343
          B(-23.355,h*.5,z,.062,h-.046,.051,gilt)
          B(-23.345,h-.409,z+.531,.079,.061,.962,luminous)
       }
       text(5,-23.253,h-.871,vcZ,4.186,.441,H,0x524635)
    })
    for(let [n,[x,z]]of ([[ -17.791,20.851],[-21.694,20.94],[-17.882,28.064],[-21.597,28.123]]).entries())bell(x,z,f,n)
 }
 c.use(1,true)
 bell(-17.011,23.303,1,2)
 bell(-16.959,26.563,1,1)
}
function galleryDetails(d,f){
 const {c,A}=d,{B,text,G,band,R,jewel,arc}=c
 const h=top(f)-L[f]
 c.use(f,true)
 G(0,L[f],0,0,()=>{
   // Directory plaques at the crossing, aligned with the elevator doors.
   const accent=[0x527368,0x534537,0x8d6967,0x7f5039,0xa68e83,0x182938,0x4a3930,0x7b7c63][f]
   G(-44.272,0,-9.121,0,()=>{
      B(0,1.697,-.332,.46,.668,.073,[accent,1])
      text(32+f,0,1.79,-.391,.261,.284,PI,0xf9f3dd)
      text(29,0,1.516,-.392,.341,.086,PI,0xffebcb)
   })
   // Paired vitrines with recessed spotlights on the main arcade.
   if(f===1){
      const h0=4.478
      for(let x of [-20.874,-27.996,-35.118]){
         G(x,h0,10.554,0,()=>{
            const r=x===-27.996?2.162:1.932
            band(0,.813,0,r,.161,[0xe3dbd1,6],31)
            band(0,.757,0,r*.963,.153,luminous,31)
            band(0,.663,0,r*.907,.086,marble,31)
            if(x===-27.996)return
            B(0,.376,0,.041,.606,.041,gilt)
            A.star(0,-.016,0,.637,17)
         })
      }
      for(let x of [-44.723,-40.823,-35.241,-26.761,-22.975]){
         B(x,h-.531,-24.336,.054,.82,.054,gilt)
         band(x,h-.987,-24.336,.361,.409,[0xf0e1ca,2],16)
         for(let j of S)band(x,h-.987+j*.191,-24.336,.374,.04,gilt,16)
      }
   }
   if(f>=2&&f<7){
      const north=f===4?17.984:-20.063
      const skins=[[0x78574d,8],[0x99836c,7],[0xbba791,13],[0x243545,8],[0x926855,8]]
      for(let [j,x]of [-44.109,-28.41,-20.267].entries()){
         if(f===2&&j===2||f===4&&j===0)continue
         const l=f===4?4.306:4.118
         const surface=skins[f-2]
         B(x,h*.5,north,l,h,.139,surface)
         B(x,.266,north,l+.016,.39,.186,bronze)
         for(let t of S){
            B(x+t*(l/2-.067),h*.5,north,.097,h,.217,gilt)
            const Z=north+t*.083,face=t<0?PI:0
            B(x,1.769,Z,l-.383,2.341,.047,surface)
            c.print(x,1.855,Z+t*.046,1.639,1.742,(f+j)%8,face)
            for(let q of S)B(x+q*.847,1.854,Z+t*.063,.036,1.802,.067,gilt)
            B(x,2.751,Z+t*.084,1.873,.081,.192,gilt)
            B(x,2.691,Z+t*.101,1.537,.033,.067,luminous)
            text(f===2?16:f===3?20:f===4?18:f===5?9:22,x,.671,Z+t*.053,f===5?.555:2.231,.232,face,0xefe6cf)
         }
      }
      if(f===4){
         for(let x of [-29.815,-24.403,-18.979]){
            G(x,h-.373,-25.223,0,()=>{
               band(0,.269,0,.66,.139,gilt,17)
               band(0,.174,0,.609,.085,luminous,17)
               for(let i=0;i<10;i++)jewel(.572*cos(i*tau/10),-.047,.572*sin(i*tau/10),.056,.241,.071,light)
            })
         }
      }
      // Indirect perimeter lighting and narrow picture rails replace the
      // flat backing visible between the tall windows and the boutiques.
      for(let [x,z,w,r]of [[-34.592,N+.577,39.821,0],[-33.138,Z-.567,36.82,PI],[E-.569,.404,58.892,-H]]){
         G(x,0,z,r,()=>{
            B(0,h-.104,0,w,.222,.209,marble)
            B(0,h-.274,.013,w,.106,.18,[accent,8])
            B(0,h-.331,.037,w,.033,.098,luminous)
            B(0,.119,0,w,.181,.167,[accent,8])
         })
      }
   }
   if(f===0){
      for(let x of [-42.611,-36.783,-30.678,-25.007]){
         for(let z of [20.174,23.366,26.559]){
            B(x,.018,z,2.767,.033,2.742,[0x8d5341,12])
         }
      }
      for(let x of [-45.997,-29.667,-20.281]){
         for(let z of [-24.626,-6.647,5.615]){
            B(x,h-.237,z,.048,.396,.049,bronze)
            band(x,h-.543,z,.904,.243,ice,13)
            band(x,h-.711,z,.832,.064,luminous,13)
         }
      }
   }
   if(f===7){
      for(let x of [-41.292,-31.638,-22.301]){
         for(let j of S){
            B(x+.236*j,.523,-24.792,.329,.583,.056,mirror)
            for(let i=0;i<5;i++)B(x+.236*j,.309+i*.098,-24.833,.281,.019,.023,cream,0,0,j*.188)
         }
      }
      for(let j=0;j<6;j++){
         const x=-48.912+j*5.782
         B(x,.422,-29.109,5.684,.809,.473,[0xc9d9d0,7])
         B(x,.829,-29.099,5.762,.103,.578,panelIvory)
         for(let i=-2;i<=2;i++){
            B(x+i*1.059,.426,-28.829,.932,.597,.073,cream)
            B(x+i*1.059,.431,-28.781,.861,.519,.063,[0xadbfbc,7])
         }
      }
   }
 })
}
function rooftopDetails(d){
 const {k,a}=d,{box:B,group:G}=k
 for(let [x,l,r,z,y,w]of [[-34.416,-52.64,-16.183,-24.311,42.003,6.416],[-32.967,-49.973,-16.143,24.971,40.931,6.918]]){
    const u=avg(l,r),length=r-l
    for(let s of S){
       B(u,y+.093,z+s*(w*.5-.105),length,.213,.156,a.green)
       B(x+s*(length*.5-.093),y+.086,z,.162,.222,w,0x5c6359)
    }
    if(!d.near)continue
    for(let j=0;j<19;j++){
       const X=l+(j+.5)*length/19
       B(X,y+.039,z,.035,.083,w-.177,0x686a6d)
       if(j%4===0){
          k.rod(X,y+.014,z+.519,X,y+.412,z+.519,.104,0x91908b,5)
          k.rod(X,y+.397,z+.519,X,y+.476,z+.519,.161,0x565453,6)
       }
    }
    B(u,y+.137,z+1.304,length-.371,.163,.221,0xa1a1a0)
    for(let j=0;j<3;j++){
       const X=l+3.947+j*9.655,Z=z+.516
       B(X,y+.296,Z,1.949,.588,2.674,0xaaa99f)
       B(X,y+.621,Z,2.089,.097,2.811,0xcccac0)
       for(let q=-2;q<=2;q++)B(X,y+.681,Z+q*.481,1.859,.04,.417,0x596768)
    }
 }
 if(d.near){
   for(let [x,z,y,w,h,l]of [[-44.889,9.459,37.298,14.251,4.146,11.444],[-48.347,-12.024,37.429,13.139,4.882,9.881],[-44.729,-2.74,48.331,9.127,7.384,7.319]]){
      for(let r of S){
         B(x,y,z+r*l*.5,w+.157,.196,.168,0xb1b1ac)
         B(x+r*w*.5,y,z,.182,.228,l+.142,0xa5a49e)
         for(let j=0;j<4;j++){
            const v=z-l*.36+j*l*.24
            B(x+r*(w*.5+.095),y-h*.453,v,.113,h*.543,l*.188,0x49484a)
            for(let n=0;n<5;n++)B(x+r*(w*.5+.18),y-h*.674+n*h*.109,v,.057,.066,l*.197,0x95928a)
         }
      }
   }
 }
}

function prepareView(group,eyePoint,site){
 if(site.current!==0)return
 const [x,z]=site.toLocal(eyePoint.x,eyePoint.z)
 const h=eyePoint.y-site.Y-eye,f=level(h)
 const insideStore=inFoot(x,z,.519)&&h<30.006
 const stairs=insideStore&&abs(x-escX)<6.733&&z>escB-4.223&&z<escA+4.252
 const corner=insideStore&&f>0&&f<3&&x> -25.738&&z>17.826
 const portal=insideStore&&(x>E-6.675||z<N+6.661||z>Z-6.691)
 const street=!insideStore&&h<16.751&&x> -97.662&&x<55.622&&abs(z)<81.622
 let mask=0
 for(let i=0;i<8;i++){
    if(insideStore&&(i===f||abs(i-f)===1&&stairs||corner&&(i===1||i===2))||i===1&&street)mask|=1<<i
 }
 if(street||insideStore&&f===1&&portal)mask|=256
 if(group.bgVisible===mask)return
 group.bgVisible=mask
 for(let child of group.children){
   const code=child.material?.userData?.bgDeck
   if(!code)continue
   const [i,part]=code
   child.visible=!!(mask&(part===3?256:1<<i))
 }
}
function farShell(d){
 const {k,a}=d
 for(let F of front)k.group(F.x,0,F.z,F.a,()=>{
   const l=F.l+(F.side===1?.418:0),r=F.r-(F.side===2?.418:0)
   k.box(avg(l,r),12.801,-.209,r-l,27.587,.418,a.upper)
   k.box(avg(l,r),11.201,.037,r-l,.252,.271,a.pale)
   for(let [x,w,t]of F.ys){
      if(!F.side&&t<3)continue
      if(!F.side){
        k.box(x,30.124,-.208,w,.001+7.105,.414,a.upper)
        k.box(x,30.107,.122,w,.318,.302,a.pale)
      }
      for(let j=0;j<(F.side?7:t===3?7:5);j++){
         let y=j===0?8.11:12.462+(j-1)*3.755
         k.plane(x,y,.01,w*(F.side?.875:.564),1.864,a.sash)
      }
   }
   if(F.side)k.box(avg(l,r),30.152,-.209,r-l,7.181,.412,a.upper)
 })
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.bergdorf||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 d.A=merchandise(d.c)
 exterior(d)
 k.phases(function women(){
   k.group(b.x,0,b.z,b.ry,()=>{
     k.phases(function slateRoofs(){roof(d)})
     if(!d.far)k.phases(function eaves(){rooftopDetails(d)})
     if(d.far)return k.phases(function distant(){farShell(d)})
     for(let F of front)k.phases(function stones(){groundFace(d,F)},function facing(){upper(d,F)})
     if(!d.near)return
     k.phases(function scenery(){assets(k,d.a)},function materials(){palette(d)})
     k.phases(function spiral(){boutique(d)})
     for(let i=0;i<doors.length;i++)k.phases(function portal(){entrance(d,i)})
     for(let F of front)for(let [j,row]of openings[F.side].entries()){
        if(row[4]<0)continue
        k.phases(function showWindow(){windowScene(d,F,row,j)})
     }
     for(let f=0;f<8;f++){
        k.phases(function galleries(){makeRoom(d,f);elevator(d,f)})
        if(f<7)k.phases(function escalators(){conveyors(d,f)})
        cabinets(d,f)
        k.phases(function galleryAccents(){galleryDetails(d,f)})
        if(f===0||f===7)k.phases(function cover(){diningSkin(d,f)})
     }
   })
 })
}
const bins=['1081141','1081142']
;(window.Landmarks||={}).bergdorf={
 bins,ignoreBins:bins,north:29.24,lon:-73.973719571,lat:40.763340849,w:115,depth:66,h:48.3,
 label:'Bergdorf Goodman',phased:true,phaseMid:true,phaseFar:true,init:drive,
 build,block,walk,lifts,prepareView
}
})()
