'use strict'
;(()=>{
const {sin,cos,min,max,abs,sqrt,hypot,PI}=Math,tau=PI*2
const library=new WeakMap(),printing=new WeakMap(),warming=new WeakMap()
// One batch per landmark or streamed parent, created only at walking LOD.
// Positions in metres are transformed through k.frame() at add time.
// Example: const g=CityBotanical(k,{name:'Park',seed:19})
// g.add('hydrangea',x,soilY,z,1.4,1.15,0xf0dce3); g.flush()
// Species: hydrangea, laurel, perennial, grass, oakleaf, annual, rose,
// lilac, drift, meadow and azalea. Supply stem
// position, nominal width and height, then optional bloom color. The
// optional final object accepts {yaw,aspect,phase,foliage}. Foliage
// accepts 'silver' or 'gold' for accent cultivars. Use world:true if
// positions, including Y, already use the city's global coordinates.
// Only put plants in identified beds, allowing 0.75*width on all sides.
// Width, depth and height are positive metres, up to 10 m per plant.
// Use a row of plants for a long hedge and CityTrees for taller species.
// Draw actual sprigs, serrated leaves and four-sepal florets. The luma
// atlas is linear; species and flower hues are supplied by the mesh.
// References: https://madisonsquarepark.org/horticulture/plant-collections/hydrangea/
// https://madisonsquarepark.org/community/news/2024/06/summer-blooms-in-madison-square-park/
function page(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function foliage({k},canvas=page){
 const rnd=k.rng(95821),side=k.eco?128:192
 const c=canvas(side*4,side*4)
 let g=c.getContext('2d',{willReadFrequently:true})
 const shade=(v,q=1)=>'rgb('+Math.round(v*q)+','+Math.round(v)+','+Math.round(v/q)+')'
 function twig(x,y,u,v,w,color){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function leaf(x,y,a,length,width,value,n=0){
   g.save();g.translate(x,y);g.rotate(a);g.scale(width,length)
   let skew=(rnd()-.5)*.18,spine=(rnd()-.5)*.12
   for(let s of [-1,1]){
     const tight=n===1,light=value*(s<0?.84:1)
     g.beginPath();g.moveTo(0,0)
     for(let i=1;i<=14;i++){
       const t=i/14,edge=sin(t*PI)**(tight?.72:n===2?.51:.77)
       const lobes=n===3?.68+.35*cos(t*PI*7.8):1
       const u=s*edge*(.51+.21*(.5-t))*lobes+skew*t
       if(i>1&&!tight&&i<14)g.lineTo(u+s*.044,.023-t)
       g.lineTo(u,-t)
     }
     g.quadraticCurveTo(spine,-.51,0,0)
     let grad=g.createLinearGradient(0,0,s*.32,-.84)
     grad.addColorStop(0,shade(.48*light,.91));grad.addColorStop(.64,shade(.893*light))
     grad.addColorStop(1,shade(1.09*light,1.08))
     g.fillStyle=grad;g.fill()
     if(n===2||length>55){
       g.save();g.clip()
       for(let j=1;j<=8;j++){
         const h=j*.099
         const start=spine*2*h*(1-h)+skew*h*h,l=s*.53*sin((h+.115)*PI)
         for(let t=0;t<2;t++){
           const offset=t?0:.018
           g.lineWidth=t?.0076:.032;g.strokeStyle=t?'rgba(255,255,204,.52)':'rgba(32,50,8,.296)'
           g.beginPath();g.moveTo(start,-h+offset);g.quadraticCurveTo(s*.21+skew*h,-h-.056+offset,l+skew*(h+.135),-h-.145+offset);g.stroke()
         }
         // The outer rib branches twice on the broad serrated leaves.
         // Draw a finer network only where a close-up resolves it.
         if(length>171&&n!==1){
           g.lineWidth=.0049
           for(let k=0;k<4;k++){
             const t=.39+.158*k,x=start*(1-t)+(l+skew*h)*t,y=-h-.13*t
             g.strokeStyle='rgba(184,198,133,.248)'
             g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.067*s,y-.074,x+.139*s,y-.058-.017*sin(13*h+3*k));g.stroke()
           }
         }
       }
       g.restore()
     }
   }
   g.lineWidth=.021;g.strokeStyle='rgba(246,247,199,.52)'
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(spine,-.51,skew,-1);g.stroke()
   g.restore()
 }
 function flower(x,y,r,v,count=4){
   g.save();g.translate(x,y);g.rotate(rnd()*tau)
   for(let i=0;i<count;i++){
     g.rotate(tau/count);let l=r*(.83+.16*rnd())
     g.beginPath();g.moveTo(0,0)
     if(count===4){
       // Hydrangea sepals taper to a lightly folded point.
       g.bezierCurveTo(-l*.26,-l*.23,-l*.69,-l*.57,l*.084,-l)
       g.bezierCurveTo(l*.584,-l*.62,l*.541,-l*.302,0,0)
     }else{
       // Rounded bedding annual, with a notch in the outer margin.
       g.bezierCurveTo(-l*.83,-l*.42,-l*.37,-l*1.041,.022*l,-l*.934)
       g.bezierCurveTo(l*.382,-l*1.083,l*.76,-l*.583,0,0)
     }
     const grad=g.createLinearGradient(0,-l*.03,l*.14,-l)
     grad.addColorStop(0,shade(v*.38));grad.addColorStop(.56,shade(v*(.77+.213*rnd())));grad.addColorStop(1,shade(v*1.30))
     g.lineWidth=.064*l;g.strokeStyle='rgba(46,32,28,.32)';g.stroke()
     g.fillStyle=grad;g.fill()
     if(r>16){
       twig(0,0,0,-l*.73,r*.022,'rgba(70,45,30,.32)')
       twig(0,0,-l*.22,-l*.6,r*.013,'rgba(255,255,229,.53)')
       twig(0,0,l*.21,-l*.59,r*.014,'rgba(255,255,229,.53)')
     }
   }
   g.beginPath();g.arc(0,0,r*.141,0,tau);g.fillStyle='#745331';g.fill()
   if(r>11)for(let s=0;s<6;s++){
     const a=s*tau/6
     g.beginPath();g.arc(.098*r*cos(a),.098*r*sin(a),r*.046,0,tau);g.fillStyle='#ffe586';g.fill()
   }
   g.restore()
 }
 // Break up the root shadows on the lawn. Paint in strips so even the
 // first garden can yield before the next pattern or foliage layer.
 const patch=g.createImageData(side,side),noise=k.rng(8471)
 function mulch(from,to){
   for(let v=from;v<to;v++){
     const z=v*2/side-1,phase=sin(z*7)*5+z*17
     for(let u=0;u<side;u++){
       const x=u*2/side-1,r=x*x+z*z,n=(v*side+u)*4
       const w=sin(x*27+phase)+sin(x*14-z*22)
       const burr=sin(x*71+z*79+w)*sin(47*z+4*x)+.53*sin(x*93-z*52)
       const b=(.24+.691*r+.129*w+.147*burr+.398*noise())*182
       patch.data[n]=b;patch.data[n+1]=b;patch.data[n+2]=b
       const edge=1.148-1.53*r+.105*w+.151*burr+.34*(noise()-.5)
       patch.data[n+3]=r<.94?255*edge:0
     }
   }
   if(to===side)g.putImageData(patch,3*side,2*side)
 }
 function* paint(j){
   const x0=(j%4)*side,y0=Math.floor(j/4)*side
   g.save();g.translate(x0,y0);g.scale(side/192,side/192)
   g.beginPath();g.rect(5,5,182,182);g.clip()
   if(j===0||j===1||j===15){
     const fine=j===1,count=j===15?6:3
     for(let i=0;i<count;i++){
       const d=i===0?0:i===1?-.92:i===2?.92:(rnd()-.5)*1.6
       const span=fine?6:4,x0=96,y0=190,l=i?100+rnd()*13:132
       let u=x0,v=y0
       for(let n=1;n<=span;n++){
         const t=n/span,x=96+d*61*t+sin(t*PI)*d*9,y=186-l*t
         twig(u,v,x,y,3.6-2*t,shade(107+46*t,1.12))
         for(let s of [-1,1]){
           if(d*s>0&&n===span)continue
           const len=(fine?29:44)*(.69+.35*rnd())*(1-.18*abs(d))
           leaf(x,y,s*(.57+rnd()*.82)+d*.18,len,len*(fine?.39:.633),85+103*t+56*rnd(),+fine)
         }
         u=x;v=y
         if(n%3===0)yield
       }
       leaf(u,v,.28*d,i?29:45,fine?16:24,219,+fine)
     }
   }else if(j===2||j===3){
     const grass=j===3
     for(let p=0;p<(grass?43:17);p++){
       const a=(rnd()-.5)*2,x=96+a*14,y=185
       if(grass){
         const v=12+111*abs(a)+16*rnd(),u=x+a*72
         let l=g.createLinearGradient(0,185,0,v)
         l.addColorStop(0,shade(36));l.addColorStop(.65,shade(115+100*rnd()));l.addColorStop(1,shade(221,1.08))
         g.fillStyle=l;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((u+x)*.48,16,u,v)
         g.quadraticCurveTo((u+x)*.48+8,16,x+3,y);g.fill()
       }else leaf(x,y,a*1.25,72+59*(1-abs(a))+35*rnd(),19+23*rnd(),125+126*rnd(),2)
       if(grass?p%15===14:p%3===2){
         // Chrome may defer every path until relief reads the cell. This
         // single texel resolves the finished stems before yielding, so
         // all seventeen clipped and veined leaves never flush together.
         g.getImageData(x0+(side>>1),y0+(side>>1),1,1)
         yield
       }
     }
   }else if(j===4){
     // Tapering air between sprays, short paired side shoots and
     // clusters of tiny buds. The stem is neutral under the bloom tint.
     for(let a of [-1,.91,-.45,.26]){
       const x=96+a*69,y=6+87*a*a
       twig(96,188,x,y,1.9,'#878467')
       for(let n=0;n<11;n++){
         const w=n*.029,t=sin(w*4.9)*18*(n%2?1:-1)
         const u=x+(96-x)*w,v=y+(188-y)*w
         twig(u,v,u+t,v-8,1.43,shade(137))
         for(let b=0;b<4;b++){
           const l=b/3
           const X=u+t*l+5*rnd()-2.5,Y=v-8*l+3*rnd()-1.5
           g.beginPath();g.arc(X,Y,1.6+2.39*rnd(),0,tau);g.fillStyle=shade(149+103*rnd());g.fill()
         }
       }
       yield
     }
   }else if(j===14)leaf(96,185,0,177,134,243,3)
   else if(j===5||j===6||j===7)leaf(96,185,0,178,[114,79,146][j-5],245,j-5)
   else if(j===8||j===13){
     let blooms
     if(j===8){
       // Draw the tiny florets once at their eight useful brightness
       // levels. Stamping them at different sizes avoids hundreds of
       // gradient and vein paths in the first visit to a park.
       const main=g
       blooms=canvas(256,128)
       g=blooms.getContext('2d',{willReadFrequently:true})
       for(let i=0;i<8;i++){
         flower(32+64*(i%4),32+64*(i>>2),29,123+i*19)
         if(i%3===2)yield
       }
       g=main
       g.beginPath();g.arc(96,96,66,0,tau)
       g.fillStyle=shade(116);g.fill()
     }
     const count=j===8?78:7
     for(let n=count;n>0;n--){
       const d=sqrt(n/count),a=n*2.4,u=96+cos(a)*d*(j===8?72:52),v=96+sin(a)*d*(j===8?68:52)
       const radius=(j===8?21:36)*(.72+.434*rnd())
       const value=(143+56*(1-d)+62*rnd())*(1+.124*cos(a)*d)
       if(blooms){
         const i=max(0,min(7,Math.round((value-123)/19))),s=radius*32/29
         g.save();g.translate(u,v);g.rotate(a)
         g.drawImage(blooms,64*(i%4),64*(i>>2),64,64,-s,-s,s*2,s*2)
         g.restore()
       }else flower(u,v,radius,value)
       if(n%(blooms?26:3)===1){
         if(blooms&&n>1)g.getImageData(x0+(side>>1),y0+(side>>1),1,1)
         yield
       }
     }
     if(j===13)flower(95,96,29,237)
   }else if(j===9)flower(96,96,86,232,5)
   else if(j===10){
     // Open-faced summer annuals tucked between the broad leaves.
     for(let i=0;i<10;i++){
       const a=i*2.4,d=sqrt((i+.1)/10)*63
       flower(96+cos(a)*d,96+sin(a)*d,17+11*rnd(),211+43*rnd(),5)
       if(i%3===2)yield
     }
   }else if(j!==11){
     g.fillStyle='#f4f4f4';g.fillRect(5,5,182,182)
     for(let i=0;i<38;i++){let x=7+177*rnd();twig(x,184,x+2*rnd(),32*rnd(),1.2+rnd()*5,shade(125+116*rnd()))}
   }
   g.restore()
 }
 // A single filtered RGBA sheet. A green channel stores the diffuse
 // value. The red and blue channels describe the slopes of each drawn
 // vein or sepal. Resolve each cell before drawing the next. Transparent
 // texels carry the typical tissue value so thin leaves retain colour.
 const size=side*4,sheet=new Uint8Array(size*size*4)
 function* relief(cell){
   const row=cell>>2,x0=(cell%4)*side,y0=row*side,stride=side*4
   const raw=g.getImageData(x0,y0,side,side).data
   yield
   for(let j=0;j<side;j++){
    if(j%16===0&&j)yield
    for(let i=0,n=j*stride,out=((y0+j)*size+x0)*4;i<side;i++,n+=4,out+=4){
     const a=raw[n+3],y=raw[n+1]
     let x=128,z=128
     if(a>0&&i>2&&i<side-3&&j>2&&j<side-3){
       // A narrow fold across the rib and the broader cup it supports.
       const u=n-stride,v=n+stride,h=n-3*stride,k=n+3*stride
       x+=.58*(raw[n-3]-raw[n+5])+.287*(raw[n-11]-raw[n+13])
       z+=.58*(raw[v+1]-raw[u+1])+.287*(raw[k+1]-raw[h+1])
     }
     // Reserve a small corner of the vector encoding for pollen.
     const pollen=row>1&&raw[n+2]<.688*y&&raw[n]>1.05*y
     sheet[out]=pollen?253:max(24,min(232,x))
     sheet[out+1]=a?y:132
     sheet[out+2]=pollen?9:max(24,min(232,z))
     sheet[out+3]=a
    }
   }
 }
 function* print(){
   // Keep the first unoptimised scanlines short. putImageData is
   // deliberately ahead of all queued gradient and clipping commands.
   for(let i=0;i<side;i+=8){mulch(i,i+8);yield}
   for(let j=0;j<16;j++){
      yield* paint(j)
      yield
      yield* relief(j)
   }
 }
 return {work:print(),sheet,side}
}
// Both sheets are deterministic for the lifetime of a city. Draw them
// once while the skyline loads. No scene, driver or texture is handed
// to the worker. A restricted browser can still run the generators in
// bounded stages when the first garden or woodland comes into view.
function nursery(garden,woodland,eco,rng){
 const canvas=(w,h)=>new OffscreenCanvas(w,h)
 const {sheet,side,work}=garden({k:{eco,rng}},canvas)
 while(!work.next().done){}
 self.postMessage({sheet,side},[sheet.buffer])
 if(woodland){
   const draw=woodland(canvas,eco,rng)
   let next
   do next=draw.next();while(!next.done)
   const plants=next.value
   self.postMessage({plants},[plants.buffer])
 }
}
function prepare(k,woodland,receive){
 if(warming.has(k))return warming.get(k)
 if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return
 let worker,url,timer
 const job={pending:true,close(){
   if(!job.pending)return
   job.pending=false
   clearTimeout(timer);worker?.terminate();worker=null
   if(url)URL.revokeObjectURL(url)
   url=null
 }}
 try{
   const source=[
     "'use strict';const {sin,cos,min,max,sqrt,hypot,abs,floor,PI}=Math,tau=2*PI,TAU=tau;\n",
     '(',nursery.toString(),')(',foliage.toString(),',',woodland?.toString()||'null',',',
     String(!!k.eco),',',k.rng.toString(),');'
   ]
   url=URL.createObjectURL(new Blob(source,{type:'text/javascript'}))
   worker=new Worker(url,{name:'Park planting'})
   worker.onerror=event=>{event.preventDefault();job.close()}
   worker.onmessageerror=job.close
   worker.onmessage=({data})=>{
     if(!job.pending)return
     if(data.sheet){
       if(!library.has(k))printing.set(k,data)
       if(!woodland)job.close()
     }else{
       job.close()
       receive?.(data.plants)
     }
   }
   timer=setTimeout(job.close,4400)
   warming.set(k,job)
 }catch{job.close()}
 return job
}
// A persistent skeleton, including the contact mulch, plus a second
// near-field pass for the forks, individual arching leaves and florets.
// Both passes advance an identical generator, so even the small terminal
// leaves and buds remain attached to the same stem as their parent spray.
function form({k,T},kind,detail){
 const rnd=k.rng(157+9287*kind),pos=[],normal=[],uv=[],rgb=[],idx=[]
 let pass=0,bulb
 const tint=new T.Color()
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 function pt(p,n,u,t,m,c,ao){
   const a=m===12?.12:.021
   pos.push(p.x,p.y,p.z)
   const l=1/n.length()
   normal.push(n.x*l,n.y*l,n.z*l)
   uv.push(((m%4)+a+(1-2*a)*u)*.25,1-(Math.floor(m/4)+1-a-(1-2*a)*t)*.25)
   if(bulb){
     // Retain the scape attachment for each floret. The same rounded
     // umbel can become a taller flower spike without a second template.
     const tag=kind===9?(m===12?7:3):kind===10||kind===7?5:1
     rgb.push(p.x-bulb.x-tag,p.y-bulb.y,p.z-bulb.z-1)
   }else{
     tint.setHex(c<0?-c:c).multiplyScalar(ao)
     rgb.push(tint.r,tint.g,c<0?-tint.b:tint.b)
   }
 }
 function blades(a,b,w,m,c,ao,tilt=0,twist=0,curve=0){
   if(pass!==detail)return
   const d=b.clone().sub(a),p=atan(d)+twist,dx=sin(p),dz=-cos(p)
   const side=v(dx,tilt,dz).normalize().multiplyScalar(w*.5)
   const i=pos.length/3,nn=v(cos(p)*.54-tilt*dx,.89,sin(p)*.54-tilt*dz)
   const steps=curve===0?1:2
   for(let j=0;j<=steps;j++){
     const u=j/steps,mid=a.clone().addScaledVector(d,u)
     mid.y+=4*curve*u*(1-u)
     const gain=ao*(.58+.49*u)
     for(let sign of [-1,1]){
       const n=nn.clone().addScaledVector(side,sign*.77/w)
       if(curve){n.x+=cos(p)*(u-.5)*1.3;n.z+=sin(p)*(u-.5)*1.3}
       pt(mid.clone().addScaledVector(side,sign),n,sign>0?1:0,u,m,c,gain)
     }
     if(j){const t=i+(j-1)*2;idx.push(t,t+1,t+2,t+1,t+3,t+2)}
   }
 }
 function atan(p){return Math.atan2(p.z,p.x)}
 function cane(a,b,w,c){
   if(pass!==detail)return
   let i=pos.length/3
   for(let j=0;j<3;j++){
     const t=j*tau/3,dir=v(cos(t),0,sin(t))
     pt(a.clone().addScaledVector(dir,w),dir,.77,.1,12,c,.48)
     pt(b.clone().addScaledVector(dir,w*.53),dir,.21,.9,12,c,.87)
     const l=i+j*2,h=i+(j+1)%3*2
     idx.push(l,l+1,h,h,l+1,h+1)
   }
 }
 function tuft(a,w,h,m,c,light,phi,slope){
   if(pass!==detail)return
   let i=pos.length/3
   for(let j=0;j<4;j++){
     const x=(j%2?1:-1),z=(j<2?-1:1)
     const n=v(x*cos(phi)-z*sin(phi)*cos(slope),z*sin(slope),x*sin(phi)+z*cos(phi)*cos(slope))
     const p=v(a.x+x*w*.5*cos(phi)-z*h*.5*sin(phi)*cos(slope),a.y+z*h*.5*sin(slope),a.z+x*w*.5*sin(phi)+z*h*.5*cos(phi)*cos(slope))
     n.y+=m===11?1.8:1.07
     pt(p,n,x>0?1:0,z>0?1:0,m,c,light*(1+.29*z*sin(slope)))
   }
   idx.push(i,i+1,i+2,i+1,i+2,i+3)
 }
 // A common continuous head carries the interior carpet of four-sepal
 // florets. The lower and upper rings are offset half a bay. Only a
 // handful of little flowers need independent leaves around its edge.
 function umbels(a,tip,w,phi,cone){
   if(pass!==detail)return
   const lower=[],upper=[],axis=tip.clone().sub(a)
   const base=cone?-.163:-.733,top=cone?.92:.93
   const flower=(node,normal,level,c)=>({node,normal,level,c})
   const pole0=flower(a.clone().addScaledVector(axis,base),v(0,-.28,0),cone?.543:.473,0xfff2de)
   const pole1=flower(a.clone().addScaledVector(axis,top),v(0,1,0),1.15,0xf5f7eb)
   for(let j=0;j<5;j++)for(let band=0;band<2;band++){
     const t=phi+(j+band*.5)*tau/5,r=sin(6.61*t+phi)
     const y=(cone?(band?.64:.13):band?.51:-.22)+.052*r
     const d=(cone?(band?.49:.89):band?.716:.76)+.052*sin(9.1*t)
     const x=cos(t),z=sin(t),node=a.clone().addScaledVector(axis,y).add(v(x*w*d,0,z*w*d))
     const normal=v(x,(cone?.59:band?.86:.08)+.13*r,z)
     ;(band?upper:lower).push(flower(node,normal,(cone?.63:.68)+.34*band+.09*r,band?0xfffdf2:0xfff0f4))
   }
   let n=0
   function petal(p,q,r){
     const at=pos.length/3
     // Offset each UV triangle to avoid putting the same central floret
     // at every intersection of a ring. The atlas has an opaque heart.
     const turn=2.4*n+phi,dx=.077*cos(5*turn),dy=.077*sin(3*turn)
     let j=0
     for(const t of [p,q,r]){
       const u=turn+tau*j++/3
       pt(t.node,t.normal,.5+dx+.231*cos(u),.5+dy+.231*sin(u),8,-t.c,t.level)
     }
     idx.push(at,at+1,at+2)
     n++
   }
   for(let j=0;j<5;j++){
     const k=(j+1)%5
     petal(pole0,lower[j],lower[k])
     petal(lower[j],upper[j],lower[k])
     petal(upper[j],upper[k],lower[k])
     petal(upper[j],pole1,upper[k])
   }
   // Anchor the centre of each exposed floret to a point on a face.
   // An outward tilt pushes only the tips of its sepals clear of it.
   // Even an edge-on flower remains in contact with the blossom.
   function spread(anchor,t,width,slope,kind,light){
     const p=anchor.clone().lerp(a,.036)
     tuft(p,width,width*.958,kind,-0xfffaf3,light,t+PI/2,slope)
   }
   for(let j=0;j<5;j++){
     const tone=sin(j*7.1+phi),d=cos(5.3*j+phi)
     const t=phi+j*tau/5,u=t+PI/5,base=(cone?1.29:.86)*w
     spread(lower[j].node,t+.39*d,base*(.866+.107*tone),1.17+.24*tone,13,.911+.116*d)
     spread(upper[j].node,u+.25*tone,base*(cone?.758:.862)*(1.+.11*d),.796+.18*d,13,1.086+.092*tone)
     if(!k.eco||j%2===1){
       const mid=lower[j].node.clone().lerp(upper[j].node,.56+.16*d)
       spread(mid,t+.356,base*(tone>.6?.44:.84),1.238-.173*d,tone>.6?9:13,1.+.088*tone)
     }
   }
   // Wrap the tip in two small angled florets. A horizontal terminal
   // used to look like a flat disc just above the tip of a panicle.
   const crown=pole1.node.clone().lerp(a,cone?.048:.069)
   spread(crown,phi,.685*w,.877,13,1.071)
   spread(crown.clone().lerp(upper[1].node,.22),phi+1.78,.64*w,1.17,13,1.193)
   if(cone)spread(tip,phi+3.32,.477*w,.92,13,1.039)
 }
 function bouquet(a,w){
   pass=0
   const phi=rnd()*tau
   const loft=.94+.12*cos(phi*4.6),lean=.18*sin(3*phi)
   tuft(a,w*1.36,w*1.35,8,-0xf5f3e8,.71,phi,.33+lean)
   tuft(a,w*1.4,w*1.47*loft,8,-0xfdfcf8,.76,phi+1.7,1.39)
   pass=1
   umbels(a,a.clone().add(v(lean*w,loft*w*.933,lean*w*.46)),w*.943,phi,false)
 }
 // Open five-petal shrub roses with a raised central boss. The
 // at-distance flower uses the existing five-sepal alpha cell. Fold
 // independent petals around it at walking distance in the same mesh.
 function rosette(anchor,az,r,hue){
   const center=anchor.clone().add(v(.041*cos(az),.068,.041*sin(az)))
   pass=0
   blades(anchor,center,.028,6,0x708133,1.1,.17,0)
   tuft(center,2.26*r,2.38*r,9,-0xffe6d6,hue,az+PI/2,.48)
   pass=1
   if(pass!==detail)return
   cane(anchor,center,.0036,0x6d7939)
   const point=(angle,radius,h)=>{
     const x=radius*cos(angle),z=radius*sin(angle)
     return center.clone().addScaledVector(v(x*sin(az)-z*.875*cos(az)+h*.484*cos(az),
        h*.875+z*.484,-x*cos(az)-z*.875*sin(az)+h*.484*sin(az)),r)
   }
   const petal=(a,d,h,u,w,shade,c=-0xffefed)=>{
     const n=v(cos(az)*.52-sin(a)*.36,1.-d*.24,sin(az)*.52+cos(a)*.34)
     pt(point(a,d,h),n,u,w,9,c,hue*shade)
   }
   for(let j=0;j<5;j++){
     const i=pos.length/3,t=j*tau/5+az*.6,h=.334+.092*sin(az*2.+4.6*j)
     petal(t,.135, .052,.503,.404,.523)
     petal(t-.667,.743,h,.287,.587,.937)
     petal(t-.228,1.,h+.125,.359,.814,1.25)
     petal(t+.242,.994,h+.118,.614,.824,1.24)
     petal(t+.617,.709,h-.044,.702,.579,.86)
     petal(t,.496,.156,.498,.627,.76)
     idx.push(i,i+1,i+5,i+1,i+2,i+5,i+5,i+2,i+3,i+3,i+4,i+5,i+5,i+4,i)
   }
   const base=pos.length/3
   petal(0,0,.268,.486,.516,1.03,0xffc44b)
   for(let j=0;j<5;j++){
     const t=j*tau/5+.6*az
     petal(t,.241,.162,.5+.136*cos(t),.5+.136*sin(t),.921,0xecaa2f)
     idx.push(base,base+1+j,base+1+(j+1)%5)
   }
 }
 const lilac=kind===7,rose=kind===6,annual=kind===5,oak=kind===4,hydro=kind===0||oak,wood=kind<2||oak||rose,sedge=kind===3
 const base=hydro?0x568041:rose?0x48683b:wood?0x557c4f:sedge?0x83923a:0x617c3c
 const dark=hydro?0x3a5c37:rose?0x263f22:wood?0x38552a:sedge?0x616b38:0x476331
 const young=hydro?0x869e57:wood?0x769144:sedge?0x9ba852:0x8faf55
 // Fine mulch at the root collar, softly irregular under the rosette.
 if(!lilac&&kind<9)tuft(v(0,.008,0),.99,1.14,11,0x645037,1.28,0,0)
 for(let j=0;j<(lilac||kind>=9?0:wood?7:4);j++){
    const a=j*2.395
    const start=v(.11*cos(a),.018,.1*sin(a)),tip=v(.605*cos(a),wood?.15:.22,.61*sin(a))
    blades(start,tip,.545,wood?1:2,wood?0x3a5321:0x647a2d,1.17,.42*sin(a),0)
 }
 if(kind===9){
   // The Dene trail. Grasses give way to tight groups of three flowering
   // stems with irregular, tilted heads. The flower disk, rays and seed
   // head share a scape so changes in season keep the attachment still.
   for(let i=0;i<7;i++){
     const a=i*2.398,r=.219+.186*rnd(),u=cos(a),w=sin(a)
     const p=v(.044*u,-.056,.044*w),tip=v(r*u,.209+.254*rnd(),r*w)
     pass=0
     blades(p,tip,.297,i%3?2:3,i%3?base:dark,1.166,.734*rnd()-.37,.71*rnd()-.36)
     pass=1
     blades(p,tip,.137,6,i%3?base:young,1.087,.73*rnd()-.37,.43*rnd(),.142)
   }
   for(let i=0;i<3;i++){
     const a=i*2.017+.263,u=cos(a),w=sin(a),d=[.226,.257,.149][i]
     const p=v(.067*u,-.043,.067*w),tip=v(u*d,[.766,.639,.931][i],w*d)
     pass=0
     blades(p,tip,.012,12,0x78933b,1.19,.041,.467)
     pass=1
     cane(p,tip,.0049,0x718738)
     for(const hand of [-1,1]){
       const ax=p.clone().lerp(tip,.381+.143*hand)
       blades(ax,ax.clone().add(v(.146*hand*w,.09,-.146*hand*u)),.084,6,young,.977,-.474*hand,0,.036)
     }
     bulb=tip
     const radius=.067+.023*rnd()
     pass=0
     tuft(tip,1.75*radius,1.68*radius,9,-0xfff6dd,1.16,a,.386)
     tuft(tip,1.77*radius,1.49*radius,13,-0xfffaf1,1.07,a+1.03,.921)
     if(!detail){
       // A raised dark eye remains visible from beside the path.
       const offset=pos.length/3
       pt(tip.clone().add(v(.004,.048,.002)),v(0,1,0),.5,.53,12,0x482f22,1)
       for(let j=0;j<6;j++){
         const t=a+j*PI/3,c=cos(t),s=sin(t)
         pt(tip.clone().add(v(radius*.352*c,.009,radius*.352*s)),v(c,.68,s),.5+.21*c,.51+.22*s,12,0x39240e,1)
         idx.push(offset,offset+1+(j+1)%6,offset+1+j)
       }
     }
     pass=1
     for(let j=0;j<(k.eco?6:9);j++){
       const t=a+j*tau/(k.eco?6:9),r=radius*(.887+.239*rnd())
       const end=tip.clone().add(v(r*cos(t),.034*sin(t-a)-.019,r*sin(t)))
       blades(tip,end,r*.467,6,-0xfff5ea,1,.163*sin(t),0,.024)
     }
     bulb=null
   }
 }else if(kind===10){
   // The Ramble thickets retain their spreading evergreen branches
   // when the pale pink and violet clusters have finished flowering.
   const n=k.eco?7:9
   for(let i=0;i<n;i++){
     const a=i*2.387+.118*rnd(),u=cos(a),w=sin(a),reach=Math.sqrt((i+.51)/n)
     const r=.479*reach,h=(.788+.241*rnd())*(1.-.45*reach*reach)
     const p=v(.047*u,-.058,.047*w),base=v(.61*r*u,.421*h,.61*r*w)
     const top=v(r*u,h,r*w),color=i%3?0x476d32:0x5e7f36
     pass=0
     blades(p,top,.476,1,0x385b31,1.16,.193*sin(a),.413*cos(a))
     blades(base,top,.448,0,color,1.16,.488*cos(a),.729*sin(a))
     pass=1
     cane(p,base,.012,0x70442a);cane(base,top,.0081,0x7a6832)
     for(let j=0;j<3;j++){
       const t=a+2.242*j,start=base.clone().lerp(top,.179+.342*j)
       const tip=start.clone().add(v(.129*cos(t),.094,.129*sin(t)))
       blades(start,tip,.216,1,color,1.17,.514*sin(t),0,.026)
       blades(start,tip,.12,6,j===2?0x88aa4a:color,1.067,.371*cos(t),.476,.039)
     }
     if(i%5===4)continue
     bulb=top
     const r0=.099+.078*rnd()
     pass=0
     tuft(top,r0*1.51,r0*1.41,13,-0xfff6ed,1.13,a,.548)
     tuft(top,r0*1.41,r0*1.49,13,-0xffe7e1,1.1,a+1.17,1.115)
     pass=1
     for(let j=0;j<6;j++){
       const t=a+2.411*j,d=j?(.324+.189*rnd())*r0:.061*r0
       const centre=top.clone().add(v(d*cos(t),j?.024*sin(t):.047,d*sin(t)))
       tuft(centre,r0*.48,r0*.467,9,-0xfff1ec,1.067,t+1.57,.251+.827*rnd())
     }
     bulb=null
   }
 }else if(kind===8){
   // A low, many-leafed herbaceous crown. Long, tapering leaves arc
   // beneath upright scapes. Keep the silhouette open above the basal
   // rosette and put the two flowers at different levels.
   for(let j=0;j<10;j++){
     const a=j*2.399,h=.19+.31*rnd(),r=.256+.271*rnd(),u=cos(a),w=sin(a)
     const root=v(u*.087,.003,w*.087),tip=v(r*u,h,w*r)
     pass=0
     blades(root,tip,.391,2,j%3?base:dark,1.088,rnd()-.5,(rnd()-.5)*1.43)
     pass=1
     const d=a+.351,rim=v(cos(d)*r*1.12,h*.79,sin(d)*r*1.12)
     blades(root,rim,.117+.071*rnd(),7,j%3?base:young,1.04,rnd()-.5,0,.122)
   }
   for(let j=0;j<2;j++){
     const angle=j?2.735:.016,u=cos(angle),w=sin(angle)
     const root=v(u*.074,.008,w*.034),tip=v(u*(j?.21:.147),j?.752:.934,w*.187)
     const r=j?.075:.089
     pass=0
     blades(root,tip,.015,12,0x789140,1.12,0,angle)
     pass=1
     cane(root,tip,.005,0x718639)
     for(const sign of [-1,1]){
       const bud=root.clone().lerp(tip,.386+.089*sign)
       const end=bud.clone().add(v(u*.149*sign,.081+.067*rnd(),w*.149*sign))
       blades(bud,end,.074,5,young,.871,.584*sign,0,.053)
     }
     bulb=tip
     pass=0
     tuft(tip,r*1.57,r*1.58,8,-0xfffaf3,1,angle,.32)
     tuft(tip,r*1.67,r*1.58,8,-0xfffaf3,1,angle+1.43,1.386)
     pass=1
     umbels(tip,tip.clone().add(v(.005,r,.006)),r,angle,false)
     bulb=null
   }
 }else if(lilac){
   // Multi-stem lilacs arch into separate, irregular sprays. Keep the
   // mature canes visible below loose branch forks, with low suckers on
   // just one flank. Short opposing shoots and a few pale panicles finish
   // the crown without scaling the leaf texture to the whole shrub.
   // A tapered panicle inside the smaller florets. Adjacent sides
   // share a ridged edge. The silhouette remains round as the close
   // layer fades, even in the long view along the walk.
   function panicle(foot,tip,w,a){
     if(pass!==detail)return
     const steps=k.eco?4:5,n=pos.length/3
     pt(foot,v(0,-1,0),.5,.489,8,-0xffece1,.641)
     const axis=tip.clone().sub(foot)
     pt(foot.clone().addScaledVector(axis,.963),v(0,1,0),.528,.586,8,-0xfdfaf6,1.16)
     for(let i=0;i<steps;i++){
       const t=a+i*tau/steps,u=cos(t),d=sin(t)
       const r=w*(.961+.121*cos(5.4*t))
       const node=foot.clone().addScaledVector(axis,.255+.066*sin(4.27*t))
       node.x+=r*u;node.z+=r*d
       pt(node,v(u,.207,d),.5+.304*u,.5+.307*d,8,-0xfff7fe,.816+.121*sin(a+1.72*t))
       const p=n+2+i,q=n+2+(i+1)%steps
       idx.push(n,p,q,n+1,q,p)
     }
   }
   const stems=[
     [ .12,.29,.69,.87],[1.41,.41,.51,.66],
     [2.32,.18,.78,.93],[3.79,.43,.42,.59],
     [4.19,.25,.65,.74],[5.33,.39,.56,.61],
     [2.69,.46,.36,.44]
   ]
   for(let i=0;i<(k.eco?6:7);i++){
     const [a,r,h,y]=stems[i],dx=cos(a),dz=sin(a)
     const root=v(.031*dx,-.059,.039*dz)
     const fork=v(.243*r*cos(a+.29),h*.51,.224*r*sin(a+.29))
     const elbow=v(.572*r*cos(a-.17),.875*h,.593*r*sin(a-.17))
     const leader=v(r*dx,y,r*dz)
     const tone=[0x5e8233,0x537f35,0x65873b,0x547034][i%4]
     pass=0
     cane(root,fork,.00944,0x544332)
     cane(fork,elbow,.00672,0x64513e)
     cane(elbow,leader,.00454,0x6c5b3b)
     blades(elbow,leader,.252,1,tone,1.129,.42*rnd()-.21,.16,k.eco?0:.033)
     if(i%3!==2){
       // Early opening panicles sit at the tips of the leaders. They
       // collapse into small green buds as the later side sprays open.
       // Attach both tiers to the same bud without consuming another
       // random value from the stem and leaf sequence.
       const u=a+.772,dy=.082+.013*sin(3.83*a)
       const head=leader.clone().add(v(.042*cos(u),dy,.042*sin(u)))
       bulb=leader
       panicle(leader,head,.029+.004*cos(a),u)
       pass=1
       umbels(leader,head,.029+.004*cos(a),u,true)
       bulb=null
     }
     for(let j=0;j<4;j++){
       const p=a+j*2.411+.77*rnd()
       const L=.083+.127*rnd()
       const A=j===0?fork.clone().lerp(elbow,.46):elbow.clone().lerp(leader,.19+.227*(j-1))
       const B=A.clone().add(v(L*cos(p),.045+.171*rnd()-.081*(j===0),L*sin(p)))
       const T=B.clone().add(v(.091*cos(p-.31),.088+.129*rnd(),.093*sin(p-.31)))
       pass=0
       cane(A,B,.00314,0x746141)
       blades(A,B,.196,15,0x445f30,.831,.512*(rnd()-.5),.294*(rnd()-.5))
       blades(B,T,.207,1,tone,1.261,(rnd()-.5)*.918,.728*(rnd()-.5),k.eco?0:.027)
       const cap=i%3===1&&j===2
       if(cap||i===2&&j===0){
         const crown=T.clone().add(v(.027*cos(p),.065+.043*rnd(),.025*sin(p)))
         panicle(T,crown,.025+.003*cos(a),p)
         pass=1
         cane(T,crown,.00146,0x84904c)
         umbels(T,crown,.025+.005*rnd(),p,true)
       }
       pass=1
       for(let s of [-1,1]){
         const ang=p+s*(.773+.521*rnd()),d=.064+.066*rnd()
         const U=B.clone().lerp(T,.347+.267*s)
         const V=U.clone().add(v(d*cos(ang),.113*(rnd()-.4),d*sin(ang)))
         const color=s<0?tone:0x7a9a3a
         blades(U,V,.121,0,color,1.143,.845*(rnd()-.5),.283*s)
         for(let m=0;m<2;m++){
           const a=ang+(m?1:-1)*(.62+.37*rnd()),l=.024+.022*rnd()
           const tip=V.clone().add(v(l*cos(a),.039*(rnd()-.58),l*sin(a)))
           blades(V,tip,l*.747,5,color,1.189,.51*s,0,.0061)
         }
       }
     }
   }
   // Low suckers emerge from the same root on one side of the plant.
   // Keep gaps between the canes instead of filling in their full width.
   for(let i=0;i<(k.eco?2:3);i++){
     const a=1.513+i*.968,u=cos(a),w=sin(a),h=[.183,.32,.223][i]
     const foot=v(.041*u,-.046,.049*w)
     const top=v((.12+.039*i)*u,h,(.12+.039*i)*w)
     pass=0
     cane(foot,top,.00476,0x67523f)
     for(let j=0;j<4;j++){
       const p=a+j*2.39,start=foot.clone().lerp(top,.477+.161*j)
       const end=start.clone().add(v(.108*cos(p),.061+.037*sin(p),.093*sin(p)))
       blades(start,end,.133,j%2?15:1,j%2?0x5f8338:0x54742e,1.056,.328*cos(p),.12)
       pass=1
       blades(start,end,.079,6,0x789439,1.052,.25+.34*sin(a),.42,.024)
       pass=0
     }
   }
 }else if(wood){
   const count=hydro?11:10
   for(let i=0;i<count;i++){
     const a=2.395*i,dist=sqrt((i+.3)/count),d=dist*(.43+.07*rnd()),h=(1-.42*dist*dist)*(.86+.19*rnd())
     const root=v(cos(a)*.07,-.021,sin(a)*.07)
     const bend=v(cos(a-.24*rnd())*d*.57,h*.45,sin(a-.24*rnd())*d*.57)
     const apex=v(cos(a)*d,h,sin(a)*d)
     pass=1
     cane(root,bend,.009,0x76542d);cane(bend,apex,.0047,0x798034)
     pass=0
     const mid=apex.clone().lerp(bend,.26)
     blades(root,mid,.49,hydro?15:1,dark,.95,.84*rnd()-.42,(rnd()-.5)*1.3)
     blades(bend,apex,.42,oak?0:rose?1:kind,base,1.17,.86*rnd()-.43,(rnd()-.5)*1.7)
     for(let j=0;j<3;j++){
       const t=(j+.18)/3,ang=a+j*2.1-.62
       const ax=apex.clone().lerp(bend,1-t),tip=ax.clone().add(v(.158*cos(ang),.143,.158*sin(ang)))
       pass=1
       cane(ax,tip,.003,0x76853a)
       blades(ax,tip,.242,oak?0:rose?1:kind,base,.8+.29*t,.39*rnd()-.2,(rnd()-.5)*1.36)
       for(let s of [-1,1]){
         const angle=ang+s*(.44+.56*rnd()),l=(hydro?.114:.094)*(1+.52*rnd())
         const from=tip.clone().lerp(ax,.24+.41*rnd()),to=from.clone().add(v(l*cos(angle),l*(.79*rnd()-.42),l*sin(angle)))
         blades(from,to,l*(hydro?.83:.69),oak?14:rose?6:5+kind,rnd()>.76?young:base,.68+.49*t+.26*rnd(),(rnd()-.5)*1.29,0,l*(.085+.171*rnd()))
       }
     }
      if(rose&&i!==7){
        rosette(apex,a,.032+.014*rnd(),1.03+.24*rnd())
        if(i%3===0)rosette(mid,a+.717,.025+.011*rnd(),.941+.203*rnd())
      }else if(oak&&i%3!==2){
       // Tapered late-summer oakleaf panicles above broad lobed leaves.
       const crown=apex.clone().add(v(.072*cos(a),.149,.072*sin(a)))
       cane(apex,crown,.0035,0x7b843d)
       pass=0
       const mid=apex.clone().lerp(crown,.41)
       tuft(mid,.118,.169,8,-0xfff7ed,.83,a,1.16)
       tuft(mid,.094,.167,8,-0xfff5df,.86,a+1.58,1.22)
       pass=1
       umbels(apex,crown,.073,a,true)
     }else if(!oak&&hydro&&i%4!==2)bouquet(apex,.082+.049*rnd())
     else{
       const tip=apex.clone().add(v(.067*cos(a+.58),.057,.067*sin(a+.58)))
       blades(apex,tip,.063,hydro?5:6,young,.96,.1,0,.022)
     }
   }
 }else{
   const n=sedge?11:14
   for(let i=0;i<n;i++){
     const a=i*2.399,dist=sqrt((i+.6)/n)
     const d=.516*dist*(.86+.23*rnd()),h=(1-.78*dist*dist)*(.81+.22*rnd())*(annual?.71:1)
     const st=v(cos(a)*.086,.002,sin(a)*.086),end=v(cos(a)*d,h,sin(a)*d)
     pass=0
     blades(st,end,.42,sedge?3:2,i%4?base:dark,1.18,.67*rnd()-.33,(rnd()-.5)*1.67)
     pass=1
     for(let j=0;j<(sedge?7:3);j++){
       const angle=a+(rnd()-.5)*1.14,f=.84+.37*rnd(),l=d*f
       const tip=v(cos(angle)*l,h*f,sin(angle)*l)
       blades(st,tip,sedge?.008+.024*rnd():.127+rnd()*.138,sedge?6:7,rnd()>.6?young:base,.66+.67*rnd(),(rnd()-.5)*1.08,0,sedge?.183:.123)
     }
     if(annual&&i%2===0){
       // Upright soft-stemmed bedding annuals. Attach a fan of
       // individual florets above each mound, facing up and outward.
       const yy=.947-.27*dist+.14*sin(4.64*i),stalk=v(.79*d*cos(a),yy,.79*d*sin(a))
       const spread=.228+.043*sin(2.01*i)
       pass=0
       tuft(stalk,spread,spread,10,-0xfff4ed,1.13,a+PI/2,.77)
       blades(st,stalk,.008,12,0x6b8d3c,.95,0,1.28*i)
       pass=1
       cane(st,stalk,.008,0x719545)
       for(const side of [-1,1]){
         const bud=stalk.clone().lerp(st,.33+.14*side),theta=a+.68*side
         const tip=bud.clone().add(v(.117*cos(theta),.06,.117*sin(theta)))
         blades(bud,tip,.117,5,young,1.19,side*.4,0,.025)
       }
       for(let p=0;p<4;p++){
         const t=a+p*PI*.5,tip=stalk.clone().add(v(.076*cos(t),.035+.033*sin(p),.076*sin(t)))
         const h=.068+.059*(.5+.5*cos(3*p+i))
         blades(stalk,tip,.005,12,0x768139,1.04,0,.76*p)
         tuft(tip,h,h,9,-0xfffaf3,1.18,t+PI/2,.46+.51*sin(i+p))
       }
     }else if(!sedge&&!annual&&i%5===1){
       const top=v(.67*d*cos(a),max(.62,h-.05),.67*d*sin(a))
       cane(st,top,.0048,0x69852f)
       const f=.158+.021*sin(a)
       tuft(top,f,f,10,-0xffede6,1.12,a,.85)
       tuft(top,f,f,10,-0xfff2df,1.06,a-.87,.52)
     }
     if(sedge&&i%5===0){
       const top=v(d*.86*cos(a+.35),h+.29+.12*sin(i+1),d*.86*sin(a+.35))
       pass=0
       blades(st,top,.32,4,-0xfff5e9,1.31,.1,(rnd()-.5)*1.24)
       pass=1
       blades(st,top,.295,4,-0xfff9ed,1.24,.17,1.4)
     }
   }
 }
 let g=new T.BufferGeometry()
 for(const [name,buf,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(buf,n))
 g.setIndex(idx)
 return g
}
function resources(ctx,sheet,side){
 const {k,T}=ctx
 if(library.has(k))return library.get(k)
 const breeze={value:0},map=new T.DataTexture(sheet,4*side,4*side,T.RGBAFormat,T.UnsignedByteType)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=2;map.generateMipmaps=true;map.flipY=true;map.needsUpdate=true
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,
   alphaTest:k.eco?.325:.247,alphaToCoverage:!k.eco})
 const depth=new T.MeshDepthMaterial({map,side:T.DoubleSide,vertexColors:true,depthPacking:T.RGBADepthPacking,alphaTest:.386})
 mat.name='Manhattan • summer foliage'
 mat.customProgramCacheKey=()=> 'nyc-perennial-9'+(k.eco?'e':'')
 depth.customProgramCacheKey=()=> 'nyc-perennial-depth-5'
 // Cast the same bent stems and crowns seen from the walk.
 function deform(shader){
   shader.uniforms.breeze=breeze
   shader.uniforms.bedWind=k.wind||{value:1}
   shader.uniforms.bedAutumn=k.autumn||{value:0}
   shader.uniforms.bedSpring=k.spring||{value:0}
   shader.vertexShader='uniform float breeze,bedWind,bedAutumn,bedSpring;\n'+shader.vertexShader
   shader.vertexShader=shader.vertexShader.replace('void main() {',`
     void main() {
     vec2 rz=instanceMatrix[3].xz;
     float grow=sin(rz.x*15.61+rz.y*8.29);
     float form=sin(rz.y*27.27+rz.x*14.21);
     float side=sin(6.9*position.x-3.42*position.z+4.8*form);
     float slope=sin(3.71*position.x+6.*position.z+5.2*grow);
   `).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if(color.r<0.){
       // Alliums in May, then betony or skullcap spikes and the
       // flatter yellow daisies. The stem remains under their centre.
      float tag=color.r< -6.?7.:color.r< -4.?5.:color.r< -2.?3.:1.;
      vec3 radial=color+vec3(tag,0.,1.);
       bool disc=instanceColor.r>.69;
       float aspect=instanceMatrix[1].y/max(.01,length(instanceMatrix[0].xz));
       vec3 head=disc?vec3(.869,.39,.869):vec3(.39,1.59,.39);
       head.y/=max(.69,aspect);
       if(!disc)head.xz*=1.-1.98*radial.y;
       head=mix(head,vec3(.942,.924/max(.69,aspect),.942),bedSpring);
      if(tag==5.)head=vec3(.243+1.03*bedSpring);
      else if(tag>2.){
        // Dene Slope. Rudbeckia and yarrow spread, hyssop tapers to a
        // spike and the butterfly weed carries compact rounded umbels.
        head=disc?vec3(1.063,instanceColor.g<.341?.951:.598,1.063):vec3(.54,1.986,.54);
        head.y/=max(.718,aspect);
        head*=1.-bedSpring*(disc?.086:.472);
      }
       head*=1.-.201*bedAutumn;
       transformed+=radial*(head-1.);
     }
     float up=max(0.,position.y);
     // The same low-frequency bend deforms both layers continuously.
     // Adjacent bloom heads and leaf fans do not line up in ranks.
     transformed.y+=up*(position.x*grow*.19+position.z*form*.17+.025*side+.022*slope);
     transformed.xz+=up*vec2(slope,side)*.019;
     // Flexible terminal growth. Uniform across adjacent stems,
     // with only a centimetre of movement at the flower heads.
     float wind=sin(.894*breeze-dot(rz,vec2(.2376,.1056)));
     float rustle=sin(2.72*breeze-rz.y*.68+dot(position.xyz,vec3(4.,3.,2.)));
     vec2 axis=vec2(.914,.406);
     vec2 drift=vec2(dot(axis,instanceMatrix[0].xz),dot(axis,instanceMatrix[2].xz));
     drift*=inversesqrt(max(.0001,dot(drift,drift)));
     transformed.xz+=(vec2(form,grow)*.066+drift*(wind*.013+rustle*.0047)*bedWind)*up*up;
   `).replace('#include <color_vertex>',`
    vColor.rgb=abs(color.rgb);
    if(color.b<0.) {
      float bud=sin(12.*position.x+16.*position.y+instanceMatrix[3].z);
      vec3 flower=abs(instanceColor);
      if(instanceColor.b<0.)flower.b=(fract(-instanceColor.b)-.125)*(4./3.);
       if(color.r<0.){
         // Display named beds as one stand. Individual new heads
         // remain lighter than the lower, more developed florets.
         bool disc=instanceColor.r>.69;
         float cluster=sin(rz.x*.657+rz.y*.453+grow*.411);
         vec3 bulb=disc?vec3(.969,.901,.769):
           mix(vec3(.337,.118,.721),vec3(.873,.419,.732),.48+.318*cluster);
         vec3 late=disc?vec3(.462,.296,.681):cluster>.372?
           vec3(.409,.041,.092):vec3(.278,.147,.039);
         if(color.r< -2.){
           if(color.r< -4.&&color.r> -6.){
             flower=mix(vec3(.078,.191,.027),flower,bedSpring);
           }else{
             if(color.r< -6.&&disc&&instanceColor.g>.341&&instanceColor.g<.689)flower=vec3(.034,.019,.006);
             else flower=mix(flower,vec3(.266,.337,.054),bedSpring*(disc?.08:.611));
             flower=mix(flower,vec3(.337,.17,.033),bedAutumn*(.689+.206*cluster));
           }
         }else flower=mix(mix(flower,bulb,bedSpring),late,bedAutumn);
         vColor.rgb=vec3(.872+.323*normal.y+.81*color.g);
       }else if(bedSpring>.001){
         float tile=floor(uv.x*4.)+4.*floor((1.-uv.y)*4.);
         // Cool-season bedding flowers. Neighbouring plants share
         // a palette, while individual heads retain their own shade.
         float strain=sin(dot(instanceMatrix[3].xz,vec2(.941,.694))+side*.436);
         vec3 early=strain<-.48?vec3(.421,.183,.731):
                    strain<.142?vec3(.963,.819,.518):
                    strain<.714?vec3(.951,.317,.478):vec3(.969,.588,.172);
         // The larger hydrangea cones have just started to open.
         if(tile==8.||tile==13.)early=vec3(.467,.673,.254);
         float amount=tile==9.||tile==10.?.743:tile==4.?.04:.538;
         flower=mix(flower,early,amount*bedSpring);
       }
      vColor.rgb*=mix(flower,vec3(.94,.91,.74),.094+.082*side)*(1.+.16*bud);
      // Faded flower heads retain a little of their original pigment.
      if(color.r>=0.)vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(.851,.683,.487)+vec3(.104,.052,.016),bedAutumn);
    }
    else {
      vec3 root=instanceMatrix[3].xyz;
      float hue=sin(dot(root.xz,vec2(.51,.33)));
      vColor.rgb*=vec3(.94+hue*.24,1.+hue*.05,1.-hue*.21)*(.92+.13*sin(root.z*8.8+root.x));
      float edge=smoothstep(.11,.38,length(position.xz));
      vColor.rgb*=1.+.21*edge*(.3+cos(14.*position.x+11.*position.y+root.x)*sin(11.*position.z+root.z));
      if(instanceColor.r<0.){
        // Velvety silvery leaves, retaining the original occlusion.
        vColor.rgb=vColor.g*vec3(2.54,2.79,2.59);
      }else if(instanceColor.g<0.){
        vColor.rgb*=mix(vec3(.81,.83,.72),vec3(3.15,1.82,.73),smoothstep(-.22,.59,slope));
      }else if(uv.y<.749&&uv.y>.5&&uv.x>.75){
        float wine=smoothstep(.79,.96,sin(root.x*.67+.45*root.z));
        vColor.rgb=mix(vColor.rgb,vColor.grb*vec3(.57,.63,1.39),.59*wine);
      }
      float tile=floor(uv.x*4.)+4.*floor((1.-uv.y)*4.);
       if(bedSpring>.001&&tile!=11.&&tile!=12.){
         float tip=smoothstep(.038,.91,position.y+.17*side);
         vColor.rgb*=mix(vec3(1.),vec3(1.199,1.247,.896),bedSpring*(.192+.748*tip));
       }
      if(bedAutumn>.001&&tile!=11.&&tile!=12.){
        float leaf=smoothstep(.09,.92,position.y+.17*side+.13*grow);
        // Woody evergreen laurel retains its green. Grass heads dry
        // to straw. The lobed oakleaf hydrangeas develop red tips.
        vec3 tone=tile==14.?vec3(2.31,.341,.681):tile==2.||tile==3.?
             vec3(1.723,1.086,.892):vec3(1.497,.953,.809);
        float change=tile==1.||tile==6.?.173:1.;
        vColor.rgb*=mix(vec3(1.),tone,bedAutumn*(.256+.673*leaf)*change);
      }
    }`)
 }
 depth.onBeforeCompile=deform
 mat.onBeforeCompile=shader=>{
   deform(shader)
   // Fade only the supplemental surfaces. Preserve the stems and the
   // underlying flowers at every radius. Each individual leaf or sepal
   // has a slightly different range inside its host plant's cutoff.
   shader.vertexShader='varying float bedLod;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     bedLod=1.;
     if(instanceColor.b<0.){
       float reach=.25*floor(-instanceColor.b);
       float farSide=distance(cameraPosition,instanceMatrix[3].xyz);
       farSide+=.67+.508*slope+.319*position.y;
       bedLod=1.-smoothstep(max(1.12,reach-5.16),reach-.941,farSide);
     }
   `)
   shader.fragmentShader='varying float bedLod;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
     diffuseColor.a*=bedLod;
     #include <alphatest_fragment>
   `)
   shader.uniforms.bedSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
   shader.uniforms.bedWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
   shader.fragmentShader='uniform vec3 bedSky;uniform vec4 bedWeather;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // Retain the original value even as a small petal approaches
     // the coverage threshold. Only alpha controls edge visibility.
     diffuseColor.rgb=sampledDiffuseColor.ggg;
     vec2 ua=dFdx(vMapUv),ub=dFdy(vMapUv);
     vec3 va=-dFdx(vViewPosition),vb=-dFdy(vViewPosition);
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal*=faceDirection;
     float row=floor((1.-vMapUv.y)*4.);
     float tile=row*4.+floor(vMapUv.x*4.);
     bool flower=tile==8.||tile==9.||tile==10.||tile==13.;
     bool wood=tile==11.||tile==12.;
     float relief=0.;
     if(!wood&&vViewPosition.z<${k.eco?'7.':'13.'}){
       vec2 slope=sampledDiffuseColor.rb-.502;
       float pollen=smoothstep(.876,.964,slope.x+.502)*(1.-smoothstep(.048,.146,slope.y+.502));
       float d=max(dot(ua,ua),dot(ub,ub));
       float gain=(1.-smoothstep(.000017,.00049,d))*
           (1.-smoothstep(${k.eco?'4.,7.':'8.,13.'},vViewPosition.z));
       vec3 tangent=va*ub.y-vb*ua.y;
       vec3 bitangent=vb*ua.x-va*ub.x;
       float g=sign(ua.x*ub.y-ua.y*ub.x)*
         inversesqrt(1.e-19+max(dot(tangent,tangent),dot(bitangent,bitangent)));
       normal=normalize(normal+(tangent*slope.x+bitangent*slope.y)*g*gain*(flower?1.43:2.21)*(1.-pollen));
       relief=clamp((slope.x-.36*slope.y)*gain,-.29,.33);
       if(flower){
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.507,.106),pollen*gain*.84);
         diffuseColor.rgb*=1.+relief*.63;
       }else{
         diffuseColor.rgb*=1.+relief*.42;
       }
     }
     // Diffuse light bouncing up between broad leaves in the shade.
     // A warm component offsets the blue sky seen by the smooth normals.
     vec3 sky=flower?vec3(.173,.161,.164):vec3(.258,.239,.193);
     diffuseColor.rgb*=1.-bedWeather.x*(flower?.074:wood?.164:.109);
     totalEmissiveRadiance+=diffuseColor.rgb*(wood?vec3(.063):sky)*bedSky;
   `).replace('#include <lights_lambert_pars_fragment>',`
     #include <lights_lambert_pars_fragment>
     void gardenLight(const in IncidentLight light, const in vec3 eye,
             const in vec3 n,const in vec3 v,const in vec3 cn,
             const in LambertMaterial material, inout ReflectedLight result) {
       RE_Direct_Lambert(light,eye,n,v,cn,material,result);
       float d=dot(n,light.direction);
       vec3 halfDir=normalize(v+light.direction);
       float sheen=max(0.,dot(n,halfDir));
       sheen*=sheen;sheen*=sheen;sheen*=sheen;
       float gloss=sheen*sheen*sheen;
       vec3 thin=material.diffuseColor*vec3(.11,.1,.055)*(.66-.54*d);
       vec3 wax=vec3(.024,.026,.023)*gloss*(.1+.89*max(0.,d));
       wax+=vec3(.038*bedWeather.x*gloss*gloss*max(0.,d));
       result.directDiffuse+=light.color*(thin+wax);
     }
     #undef RE_Direct
     #define RE_Direct gardenLight
   `)
   if(!k.eco)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float coverage=.33+.67*smoothstep(.213,.543,diffuseColor.a);
     #include <opaque_fragment>
     gl_FragColor.a=coverage;
   `)
 }
 const res={mat,depth,active:new Set(),forms:[]}
 // Keep exactly one registration per kit on district revisits. Dispose
 // the old district's instance buffers with their geometry on eviction.
 k.animate(time=>{if(!k.eco&&Number.isFinite(time))breeze.value=time;for(const update of res.active)update()})
 library.set(k,res)
 return res
}
function layer(ctx,plants){
 const {k,T,group,name,fine}=ctx,res=library.get(k),{mat}=res
 const bounds=new T.Box3()
 const edges=[],rot=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3(),tint=new T.Color()
 const high=ctx.close??(fine?16:11)
 let px=Infinity,py=Infinity,pz=Infinity
 function refine(){
   if(!group.visible)return
   const {x,y,z}=k.eye
   if((x-px)**2+(y-py)**2+(z-pz)**2<.58)return
   px=x;py=y;pz=z
   const range=bounds.distanceToPoint(k.eye)
   for(const [core,m,list,ids] of edges){
     core.visible=range<(fine?217:152)
     if(range>high+6){m.visible=false;continue}
     let n=0,changed=false
     for(let j=0;j<list.length;j++){
       const p=list[j]
       const d2=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2
       if(d2>(high+p.phase)**2)continue
       // Keep the common part of the visible list. Many steps past a
       // long hedge do not change its nearby stems or require a transfer.
       if(ids[n]===j+1){n++;continue}
       ids[n]=j+1;changed=true
       core.getMatrixAt(j,matrix)
       core.getColorAt(j,tint)
       // Blue is nonnegative in the core. In the close layer the
       // magnitude stores a quarter-metre range and the original pigment.
       tint.b=-(Math.floor(4*(high+p.phase))+.125+.75*tint.b)
       m.setMatrixAt(n,matrix);m.setColorAt(n++,tint)
     }
     if(n<m.count)ids.fill(0,n,m.count)
     m.count=n;m.visible=!!n
     // The high-detail layer is a short, dense prefix of the full bed.
     // Do not re-upload hundreds of unused transforms as the eye moves.
     if(n&&changed)for(const attr of [m.instanceColor,m.instanceMatrix]){
       attr.clearUpdateRanges?.()
       attr.addUpdateRange?.(0,n*attr.itemSize)
       attr.needsUpdate=true
     }
   }
 }
 function batch(i){
   const list=plants[i]
   const meshes=[]
   for(let d=0;d<2;d++){
      // Clone the BufferAttribute wrappers, sharing CPU arrays. A landmark
      // can evict its geometry without disposing another site's GPU state.
      const shape=res.forms[i*2+d]??=form(ctx,i,d)
      const geometry=new T.BufferGeometry()
      for(const [key,{array,itemSize}] of Object.entries(shape.attributes)){
        geometry.setAttribute(key,new T.BufferAttribute(array,itemSize))
      }
      geometry.setIndex(new T.BufferAttribute(shape.index.array,1))
      const m=new T.InstancedMesh(geometry,mat,list.length)
      m.name=name+' • '+['Hydrangea','Mountain laurel','Foliage','Fountain grass','Oakleaf hydrangea','Annuals','Shrub roses','Lilac','Perennial drift','Wildflowers','Azalea'][i]+(d?' • near':'')
      m.castShadow=!d&&fine;m.receiveShadow=true;m.matrixAutoUpdate=false
      if(m.castShadow)m.customDepthMaterial=res.depth
      geometry.addEventListener('dispose',()=>{m.dispose();res.active.delete(refine)})
      meshes.push(m);group.add(m)
   }
   const [core,detail]=meshes,box=new T.Box3()
   let extent=0
   for(let j=0;j<list.length;j++){
     const p=list[j]
     rot.setFromAxisAngle(axis,p.yaw)
     scale.set(p.w,p.h,p.w*p.v)
     position.set(p.x,p.y,p.z);box.expandByPoint(position)
     extent=max(extent,p.h,p.w,p.w*p.v)
     core.setMatrixAt(j,matrix.compose(position,rot,scale))
     tint.setHex(p.c)
     if(p.foliage==='silver')tint.r*=-1
     if(p.foliage==='gold')tint.g*=-1
     core.setColorAt(j,tint)
   }
   bounds.union(box)
   core.boundingSphere=box.getBoundingSphere(new T.Sphere())
   core.boundingSphere.radius+=1.71*extent
   detail.boundingSphere=core.boundingSphere.clone()
   detail.setColorAt(0,tint)
   detail.instanceMatrix.setUsage(T.DynamicDrawUsage)
   detail.instanceColor.setUsage(T.DynamicDrawUsage)
   detail.count=0;detail.visible=false
   edges.push([core,detail,list,new Uint32Array(list.length)])
 }
 function finishBeds(){
   res.active.add(refine)
   refine()
 }
 // Keep cold instance uploads and placement separate. Register the live
 // refinement loop only if the complete group survives a camera jump.
 if(k.phases&&plants.some(row=>row.length>260)){
   const steps=[]
   for(let i=0;i<plants.length;i++)if(plants[i].length)steps.push(function plantVariety(){batch(i)})
   k.phases(...steps,finishBeds)
 }else{
   for(let i=0;i<plants.length;i++)if(plants[i].length)batch(i)
   finishBeds()
 }
}
const species=['hydrangea','laurel','perennial','grass','oakleaf','annual','rose','lilac','drift','meadow','azalea']
// Fail before writing a batch. A missing argument can shift a world
// coordinate or a numeric colour into the scale and swamp a whole site.
function invalid(reason,name,kind,x,y,z,w,h,c,opt){
 throw new RangeError('CityBotanical.add ['+name+'] '+kind+' '+reason+
   '. Expected kind, x, y, z, width, height, color, options. Received ('+
   [kind,x,y,z,w,h,c].map(String).join(', ')+'), aspect='+opt?.aspect+
   ', yaw='+opt?.yaw+', phase='+opt?.phase)
}
window.CityBotanical=function(k,{name='Garden',seed=81,world=false,group=k.parent,fine=!k.eco,close}={}){
 const plants=species.map(()=>[]),rnd=k.rng(seed)
 let flushed=false
 // Cached plant or facade materials can outlive their builder. Keep the
 // scene owner only until a flush hands it to the private planting job.
 k.onStageCancel?.(()=>{group=null})
 return {
   add(kind,x,y,z,w,h,c=0xfff4de,opt){
     const id=typeof kind==='number'?kind:species.indexOf(kind)
     if(flushed||!plants[id])invalid(flushed?'after flush':'unknown species',name,kind,x,y,z,w,h,c,opt)
     const depth=opt?.aspect??1
     if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||
        !Number.isFinite(c)||!Number.isFinite(opt?.yaw??0)||!Number.isFinite(opt?.phase??0))
       invalid('nonfinite position, color, yaw or phase',name,kind,x,y,z,w,h,c,opt)
     if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(depth)||
        !(w>0&&h>0&&depth>0&&w<=10&&h<=10&&w*depth<=10))
       invalid('width, height and depth must be in (0, 10] metres',name,kind,x,y,z,w,h,c,opt)
     if(!world){
       const m=k.frame().elements,X=x,Y=y
       x=m[0]*X+m[4]*Y+m[8]*z+m[12]
       y=m[1]*X+m[5]*Y+m[9]*z+m[13]
       z=m[2]*X+m[6]*Y+m[10]*z+m[14]
     }
     if(!Number.isFinite(x+y+z))invalid('nonfinite transformed position',name,kind,x,y,z,w,h,c,opt)
     plants[id].push({x,y,z,w,h,c,foliage:opt?.foliage,yaw:opt?.yaw??rnd()*tau,v:opt?.aspect??(.82+.18*rnd()),phase:opt?.phase??rnd()*5})
   },
   flush(){
     if(flushed)return
     flushed=true
     const ctx={k,T:k.T,name,group,fine,close}
     group=null
     if(!plants.some(p=>p.length))return
     if(library.has(k)&&plants.every((p,i)=>!p.length||library.get(k).forms[2*i+1]))return layer(ctx,plants)
     // A fast camera jump can interrupt the first garden. Its sheet is
     // kit-local and independent of the district, so a second garden can
     // finish the same print. Only the complete material enters library.
     function gardenAtlas(){
       if(!library.has(k)){
         const staged=k.phases&&k.isStaging?.()!==false
         const until=staged?performance.now()+.81:Infinity
         let task=printing.get(k)
         if(!task){task=foliage(ctx);printing.set(k,task)}
         while(task.work&&!task.work.next().done){
           if(staged&&performance.now()>=until){k.phases(gardenAtlas);return}
         }
         resources(ctx,task.sheet,task.side)
         printing.delete(k)
       }
       const steps=[],forms=library.get(k).forms
       for(let i=0;i<plants.length;i++)if(plants[i].length){
         for(let d=0;d<2;d++)if(!forms[i*2+d])steps.push(function stems(){
           forms[i*2+d]??=form(ctx,i,d)
         })
       }
       steps.push(function plantBeds(){layer(ctx,plants)})
       if(k.phases)k.phases(...steps)
       else for(const run of steps)run()
     }
     if(k.phases)k.phases(gardenAtlas)
     else gardenAtlas()
   }
 }
}
window.CityBotanical.prepare=prepare
// Both the Met beds and the clinging leaves at Gapstow tilt their
// normals toward the open sky. Keep their different pigment and tilt
// values on each Lambert material, leaving a single shader source.
window.CityBotanical.skyTilt=function(m,tilt,r=1,g=1,b=1){
 const light=new Float32Array([r,g,b,tilt])
 m.customProgramCacheKey=()=>'ParkSkyTilt1'
 m.onBeforeCompile=s=>{
   s.uniforms.parkLeafLight={value:light}
   s.fragmentShader='uniform vec4 parkLeafLight;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal=normalize(normal+(viewMatrix*vec4(0.,parkLeafLight.w,0.,0.)).xyz);
     diffuseColor.rgb*=parkLeafLight.rgb;
   `)
 }
}

// Lateral shoots extend beyond the painted mass of a low hedge. The
// receiving bank already owns a double-sided, wind-bent mesh. Append to
// its buffers and keep the bend coordinate in its usual vertical range.
// A negative horizontal coordinate marks the solid twig and folded leaf.
window.CityBotanical.shootMap=`
  vec4 bladeBase=diffuseColor;
  #include <map_fragment>
  if(vMapUv.x<0.){
    float edge=abs(vMapUv.x+1.)*2.;
    vec3 skin=mix(vec3(.109,.183,.033),vec3(.088,.136,.024),edge);
    skin+=vec3(.034,.048,.024)*(1.-smoothstep(.023,.096,edge));
    if(vMapUv.x< -1.8)skin=vec3(.112,.092,.033);
    diffuseColor=vec4(skin*bladeBase.rgb,bladeBase.a);
  }
`
window.CityBotanical.shoot=function(indices,write,x,y,z,dx,h,dz,phase,light,eco){
 const nx=cos(phase),nz=sin(phase),w=.0041+.0019*h
 const u=.312*dx-.061*nz,v=.312*dz+.061*nx
 // Taper the basal cane to a fine tip. The leaves grow from the
 // upper section, so their joints use the same linear interpolation.
 for(let j=0;j<3;j++){
   const t=j===2?1:.496*j,a=x+(j===2?dx:u*j),b=z+(j===2?dz:v*j)
   const Y=y+h*t,r=w*(1.-.665*t),c=light*(.49+t*.64)
   const i=write(a-r*nx,Y,b-r*nz,-2,t,c,-nz,.56,nx)
   write(a+r*nx,Y,b+r*nz,-2,t,c,-nz,.56,nx)
   if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
 }
 const n=eco?3:4
 for(let j=0;j<n;j++){
   const f=j/(n-1),t=.496+.504*f
   const a=phase+2.398*j,C=cos(a),S=sin(a)
   const U=x+u*(1-f)+dx*f,Y=y+h*t,V=z+v*(1-f)+dz*f
   const L=(.108+.037*sin(2.81*a)+.033*h)*(1.-.199*f)
   const wide=.283+.057*sin(1.673*a)
   const incline=.083+.338*f+.219*cos(1.807*a),tilt=.112*sin(1.273*a)
   function blade(d,q,ao){
     const r=d*L,s=q*wide*L,rise=d*incline+q*tilt-.118*abs(q)
     return write(U+C*r-S*s,Y+L*rise,V+S*r+C*s,-1+.5*q,
       min(1,t+L*rise/h),ao*light*(.815+.281*f),C*.463-S*q*.51,1,S*.463+C*q*.51)
   }
   const i=blade(0,0,.727)
   blade(.44,-1,.913);blade(1,0,1.287);blade(.392,1,1.055)
   // Upward winding matches the explicit sky normals on the Lake bank.
   indices.push(i,i+2,i+1,i,i+3,i+2)
 }
}

// The Battery's shade gardens follow the gravel aprons. Bearings are
// 1/96 turns, measured in each kiosk's own frame (see batteryPavilions).
// Preserve the approach, main paths, two terraces and trunk clearance.
// These are designed sweeps, not an inventory of individual perennials.
const batteryBeds=[
 [[18.8,27.53,2.64],[66.8,72,1.64],[1.71,4.02,2.36]],
 [[6.19,20.88,4.32],[84.91,95.97,3.64],[35.69,38.78,1.61]],
 [[2.39,23.43,2.87],[24.23,42.38,2.34],[54.23,69.66,2.58],[70.15,90.19,3.01]]
]
const batteryTrunks=[
 [],
 [[240.2,2611.9],[247.2,2609.7],[232,2605.4],[242.1,2608.3]],
 [[250.7,2523.3],[248.1,2553.9],[254.7,2554.4],[262.1,2551.5],[266.7,2548.4]]
]
window.CityBotanical.battery=function(k,id,X,Z,angle,A,B){
 const seed=28521+1517*id,r=k.rng(seed),C=cos(angle),S=sin(angle)
 const name=['Battery • West Bosque','Battery • East Bosque','Battery • SeaGlass'][id]
 const garden=window.CityBotanical(k,{name,world:true,seed})
 for(const [start,end,width] of batteryBeds[id]){
   const arc=(end-start)*tau/96*((A+B)*.5+.41*width)
   const columns=Math.ceil(arc/.763),rows=Math.ceil((width-.37)/.682)
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
     const phase=(i+.5+(r()-.5)*.74+.215*(j%2-.5))/columns
     const u=start+(end-start)*phase,a=u*tau/96
     const bank=.699+.211*sin(phase*PI)+.18*sin(1.47*u)+.083*cos(4.91*u)
     const d=.754+j*.697+.28*(r()-.5),height=r(),hue=r(),retain=r()
     if(d>width*bank||k.eco&&retain<.407)continue
     const x=(A+d)*sin(a),z=(B+d)*cos(a)
     const U=X+x*C+z*S,V=Z+z*C-x*S
     if(batteryTrunks[id].some(([x,z])=>(U-x)**2+(V-z)**2<.82))continue
     const g=sin(u*.865+.46*j)+.713*cos(u*.21+j*.86)+.49*hue
     const grass=id!==2&&g<-.53
     const dock=id!==2&&g>1.044
     const color=grass?0xdcb579:dock?0xffbc27:id===2?
       (g>.137?0xad387f:0x823697):(g>.236?0x725aac:0x883875)
     const h=(grass?.74:dock?1.36:id===2?.62:.87)*(.767+.344*height+.124*j)
     const w=(grass?1:.822)*(.985+.18*hue)*(k.eco?1.127:1)
     garden.add(grass?'grass':'drift',U,k.height(U,V)-.179,V,w,h,color,
       {yaw:a+tau*height,phase:5*retain,aspect:.81+.184*hue})
   }
 }
 garden.flush()
}

// Hanging planting on the 34th Street shopping corridor. The Partnership
// uses its own lightpoles. Where those are missing, use a clear inland
// quadrant of a corner post. No new posts, sidewalk obstacles or lights.
// https://34thstreet.org/the-neighborhood/streetscape
const basketForms=new WeakMap()
function annuals(T,fine){
 let variants=basketForms.get(T)
 if(!variants)basketForms.set(T,variants=[])
 if(variants[+fine])return variants[+fine]
 // Opaque, indexed faces for the curbside batch. Their size and viewing
 // distance don't warrant a separate foliage shader or texture upload.
 const groups=Array.from({length:6},()=>({p:[],i:[]}))
 let seed=3496
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function leaf(a,radius,height,reach,drop,width,shade,curl=0){
   const {p,i}=groups[shade],n=p.length/3,s=sin(a),c=cos(a)
   const bank=(r()-.5)*width
   const point=(u,v,w=0)=>p.push(s*u+c*w,v,c*u-s*w)
   point(radius,height)
   if(curl){
     point(radius+reach*.39+.012,height-drop*.237+bank,width+curl)
     point(radius+reach*.89+.019,height-drop*.593+bank*.43,width*.804+curl)
     point(radius+reach,height-drop)
     point(radius+reach*.52,height-drop*.358-bank,-width+curl)
     i.push(n,n+3,n+2,n,n+2,n+1,n,n+4,n+3)
     return
   }
   point(radius+reach*.54,height-drop*.31+bank,width)
   point(radius+reach,height-drop)
   point(radius+reach*.43,height-drop*.28-bank,-width)
   i.push(n,n+2,n+1,n,n+3,n+2)
 }
 // Mound with pendant lime vines, short upper shoots and outward-facing
 // five-lobed trumpets. Each floret leans according to its radial position.
 for(let j=0;j<(fine?10:6);j++){
   const a=j*2.4+.31*r(),l=.125+r()*.082
   const count=fine?2+(j%3):2
   let radius=.221,height=.096
   for(let t=0;t<count;t++){
     const drop=.104+.044*r(),reach=t?.018:.117
     const curl=fine?((t+j)%2?-.029:.029):0
     leaf(a,radius,height,reach,drop,.036+.021*r(),j%4===1||t%3===2?1:2,curl)
     height-=drop;radius+=reach
   }
   leaf(a+.16,.102,.067,.156,-l,.059,j%3?1:2)
   leaf(a-.21,.121,.078,.188,.063,.067,0)
 }
 for(let j=0;j<(fine?24:12);j++){
   const {p,i}=groups[3+(j%5===2?2:j%3===1?1:0)]
   const a=j*2.39996,s=sin(a),c=cos(a)
   const pendant=j%3===0
   const h=pendant?-.128+.175*r():.078+.221*r(),d=pendant?.348:.309-h*h*1.57
   const u=pendant?-.37+1.69*h:Math.min(.96,.068+2.83*h),v=sqrt(1-u*u)
   const radius=.046+.024*r(),rot=r()*tau,n=p.length/3,k=fine?10:6
   if(pendant)leaf(a,.272,.063,d-.272,.063-h,.033,j%2)
   else leaf(a,d*.59,h*.49,d*.41,-h*.51,.027,j%2)
   p.push(s*d,h,c*d)
   for(let t=0;t<k;t++){
     const q=rot+t*tau/k,l=radius*(t%2?.776:1)
     const x=l*cos(q),y=l*sin(q),z=d+radius*.47*v-y*u
     p.push(s*z+c*x,h+radius*.47*u+y*v,c*z-s*x)
     i.push(n,n+t+1,n+(t+1)%k+1)
   }
 }
 const result=groups.map(({p,i},j)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
   g.setIndex(i);g.computeVertexNormals()
   if(j<3)g.setIndex(i.concat(i.slice().reverse()))
   return g
 })
 variants[+fine]=result
 return result
}
function corridor(x,z){
 const d=z+.062*x+3199
 return x>=-1510&&x<=-31&&abs(d)<16||
        x>=-1235&&x<=-331&&abs(abs(d)-80)<20||
        x>=-954&&x<=-525&&abs(d-160)<20
}
function inward(x,z,rot,m,lamp,{records,arm,bracket,measure}){
 if(!corridor(x,z)||!lamp&&(m[9]==='midblock'||m[9]?.drive))return
 // Prefer the lamp on a shared corner. Avoid repeated pairs at short
 // intervals and long, identical runs of baskets on adjacent blocks.
 if(!lamp&&records.some(([u,v,kind])=>kind==='lamp'&&(u-x)**2+(v-z)**2<3.3**2))return
 if(!lamp&&abs(z+.062*x+3199)>16&&cos(x*.989-z*1.26)<-.54)return
 const heads=[]
 let prev
 if(!lamp)for(const face of m[0]){
   if(arm?.dir===face)continue
   prev=bracket(x,z,face,m[3],m[4],rot,prev)
   heads.push([face,prev[2]])
 }
 const b=lamp?rot+PI:Math.atan2(sin(m[3])+sin(m[4]),cos(m[3])+cos(m[4]))
 next:for(const turn of [0,.32,-.32,.597,-.597]){
   const a=b+turn,X=x+.886*sin(a),Z=z+.886*cos(a)
   if(cos(a-rot)>-.34)continue
   // Reserve the entire sight line in front of each lens, and the
   // hinge and its support if the pole carries an overhead indication.
   for(const [dir,u] of heads){
     const side=.886*sin(a-dir),fore=.886*cos(a-dir)
     const edge=max(0,abs(side-u)-.192),behind=max(0,-.123-fore)
     if(edge*edge+behind*behind<.443**2)continue next
     if(side*u>0&&abs(fore)<.239)continue next
   }
   if(arm&&sin(a-arm.dir)*arm.span+cos(a-arm.dir)*arm.fore>4.86)continue
   for(const [u,v,kind] of records){
     if(u===x&&v===z||abs(u-X)>1.5||abs(v-Z)>1.5)continue
     if((kind==='lamp'||kind==='signal'||kind==='shelter'||kind==='subway')&&
        (u-X)**2+(v-Z)**2<1.38**2)continue next
   }
   if(measure&&measure(X,Z)===-.145)continue
   return a
 }
}
function hanging(x,z,rot,m,lamp,seed,ctx){
 const a=inward(x,z,rot,m,lamp,ctx)
 if(a===undefined)return
 const {T,local,cyl,item,rod,geom,fine}=ctx
 const iron=0x404942,edge=0x646958
 const colors=[0x3e6728,0x679832,0xa3be43,
   [0xe63555,0xd82d62,0xd43449][seed%3],seed%2?0xf68476:0xef6fa3,0xffedd7]
 local(0,lamp?4.449:4.182,0,a-rot,()=>{
   // Two pole bands carry a bent cast arm and a bowl with a rolled lip.
   for(const h of [-.488,-.258])item(geom.o8,0,h,0,.119,.077,.119,iron)
   rod(0,-.488,.094,0,-.452,.274,.032,iron)
   rod(0,-.452,.274,0,-.258,.507,.032,iron)
   rod(0,-.258,.094,0,-.258,.902,.036,iron)
   cyl(0,-.241,.886,.121,.068,iron,8)
   item(geom.globe,0,-.018,.886,.294,.227,.294,iron)
   cyl(0,-.019,.886,.308,.038,edge,12)
   if(fine){
     item(geom.o10,0,-.073,.886,.293,.017,.293,edge)
     item(geom.o10,0,-.184,.886,.211,.016,.211,edge)
   }
   item(geom.cap,0,0,.886,.297,.137,.297,0x315324)
   item(geom.cap,0,.031,.886,.24,.229,.24,0x527b2b)
   local(0,0,.886,seed*.731,()=>{
     const parts=annuals(T,fine)
     for(let j=0;j<parts.length;j++)item(parts[j],0,0,0,1,1,1,colors[j])
   })
 })
}
window.CityBotanical.hanging={corridor,inward,place:hanging}
})()
