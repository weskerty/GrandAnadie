// Jumel Terrace Historic District. Local x follows Sylvan Terrace east.
;(()=>{
'use strict'
const {sin,cos,PI:pi,atan2,hypot,max,min,abs,floor}=Math,H=pi/2,S=[-1,1]
const wood=0x533128,dark=0x30211f,bronze=0x9e7641,iron=0x252624,milk=0xf0e3c4,ivory=0xefece4,
      pine=0x193d36,slate=0x565452,base=0xa1735c,stone=0x958d83
// Edge vertices sampled from NYC footprints. End lots stop obliquely at St Nicholas.
const bins=[1062573,1062553,1062572,1062554,1062571,1062555,1062570,1062556,1062569,1062557,1062568,1062558,1062567,1062559,1062566,1062560,1062565,1062561,1062564,1062562,1084189].map(String)
const edges=[[-71.23,-64.62,-58.22,-51.96,-45.64,-39.27,-33.02,-26.65,-20.56,-13.76,-7.16],
             [-69.72,-61.44,-55.49,-49.61,-43.7,-37.66,-31.72,-25.8,-20.05,-13.87,-7.22]]
const clamp=q=>min(1,max(0,q)),ground=-3.68,west=-70.52,start=west-3.84,end=-3.36
const pavement=x=>-1.58+1.704*clamp((x-west)/46.15)-.073*clamp((x+24.37)/21.01)
const mx=35.435,mz=1.295,ma=.3465
const row=[]
for(const [j,r] of edges.entries())for(let n=0;n<10;n++){
 const sign=j?-1:1,x=(r[n]+r[n+1])/2,z=j?11.31+.00381*(x+7.22):2.64-.00295*(x+7.16),w=r[n+1]-r[n]
 const no=2*n+j+1,s=(n===9?-1:1),entry=s*(w/2-(n===9?1.16:1.08)),run=2.46,join=1.58
 // The wood thresholds follow each flight. Floors are level from there.
 const foot=x+sign*(entry-s*(run+join/2)),y=pavement(foot)+.131
 row.push({x,z,w,no,s,entry,run,join,sign,y,h:9.408+.038*(n%2),n})
}
function local(x,z,ox,oz,a){return [(x-ox)*cos(a)-(z-oz)*sin(a),(x-ox)*sin(a)+(z-oz)*cos(a)]}
const deck=2.11,gx=48.56,gz=-18.54
const gardenR=(x,z)=>max(abs((x-gx)/8.8),abs((z-gz)/9.5),(abs((x-gx)/8.8)+abs((z-gz)/9.5))/1.4142)
const fence=9.23,gate=7.21
const trees=[[13.2,3.42,8.25],[15.72,13.41,12.31],[24.65,19.89,13.85],[15.72,-12.31,12],[11.64,-21.26,16.1],[36.8,29.51,13.71],[54.95,18.54,14.311],[56.7,-1.653,10.922],[33.51,-26.4,14.7],[21.5,-7.4,11.628],[54.1,29.7,16.2]]
function approach(x,z,block){
 if(x<start-1||x>62||z< -31||z>37)return block?false:null
 if(x>8.8){
   if(block&&trees.some(([u,v,h])=>(u+.068-x)**2+(v-z)**2<(.12+h*.018)**2))return true
   if(block&&abs(x-gx)<9.22&&abs(z-gz)<9.91){
      const a=abs(x-gx),d=abs(z-gz)
      if((a*a+d*d)<.21||min(a,d)>1.22&&abs(gardenR(x,z)-1)<.033)return true
   }
   if(block&&abs(x-fence)<.175&&abs(z-gate)>1.722&&z> -28&&z<34)return true
   if(block&&x>9.3&&x<11.75&&abs(abs(z-gate)-1.78)<.13)return true
   const [u,v]=local(x,z,mx,mz,ma),a=abs(u)
   if(a<5.09&&v>6.11&&v<10.21){
     if(block)return a>1.88&&v<8.85&&v>7.35&&min(abs(a-2.03),abs(a-4.51))<.45
     if(v<8.56)return 1.16
     if(a<1.935)return max(.121,1.16-(v-8.56)*.66)
   }
   if(block)return (z> -29&&z<35&&abs(x-58.91)<.153)||(x>9&&x<59&&(abs(z+28.94)<.163||abs(z-34.95)<.166))
   if(abs(x-gx)<9.1&&abs(z-gz)<10&&gardenR(x,z)<1)return .149
   return x>9.35&&x<59&&z> -29&&z<35?.112:null
 }
 const d=abs(z-6.98)
 if(x<start||x>end+.04||d>5.05)return block?false:null
 if(x<west){
   if(block)return d>1.045&&d<1.44
   return d<=1.15?ground+2.1*clamp((x-start+.12)/3.84):null
 }
 if(block&&x<west+.43&&d>1.06&&d<4.31)return true
 for(const o of row){
   const u=(x-o.x)*o.sign,v=(z-o.z)*o.sign
   if(abs(u)>o.w/2||v>1.24||v<0)continue
   const a=(o.entry-u)*o.s,low=o.run+o.join/2
   if(a>=-o.join/2&&a<=low){
      if(block)return v>1.046||a<-.69
      return o.y+deck*clamp((low-a)/o.run)
   }
 }
 if(block)return false
 return d<4.3?pavement(x)+(d>2.085?.132:.028-.013*d):null
}
const walk=(x,z)=>approach(x,z,false),block=(x,z)=>approach(x,z,true)
function materials(k,near){
 const T=k.T,m=k.shared.sylvan||={}
 const paint=(name,w,h,fn,extras={},size=1)=>{
    if(m[name])return m[name]
    const rnd=k.rng(1903+w+h)
    const map=k.tex(w,h,(g,w,h)=>{
       const fill=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)}
       const grit=(c=16)=>{
          let p=g.getImageData(0,0,w,h)
          for(let i=0;i<p.data.length;i+=4){let n=(rnd()-.5)*c;for(let j=0;j<3;j++)p.data[i+j]+=n}
          g.putImageData(p,0,0)
       }
       fn(g,w,h,fill,rnd,grit)
    },true)
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/size,1/size)
    return m[name]=new T.MeshStandardMaterial({map,roughness:.82,...extras})
 }
 paint('boards',512,512,(g,w,h,f,r,grit)=>{
    for(let y=0;y<h;y+=32){
       let a=g.createLinearGradient(0,y,0,y+32)
       for(let [u,c] of [[0,'#695d50'],[.058,'#ac9f86'],[.166,'#d9c9ae'],[.94,'#eedfbd'],[1,'#fffbdb']])a.addColorStop(u,c)
       f(0,y,w,32,a)
       for(let i=0;i<96;i++)f(r()*w,y+r()*32,r()*151,1,r()<.6?'#ffefdb16':'#3c281116')
    }
    grit(12)
 },{},2.304)
 paint('brick',512,512,(g,w,h,f,r,grit)=>{
   f(0,0,w,h,'#b19780')
   for(let y=0;y<h;y+=16)for(let x=(y%32?-22:0);x<w;x+=512/12){
     const b=(r()-.5)*35
     f(x,y,41.2,14.6,'rgb('+(155+b)+','+(75+b*.8)+','+(55+b*.65)+')')
     f(x,y+14,41,1,'#6530249c')
     f(x,y+1,41,1,'#f8ba9085')
   }
   grit(42)
 },{},2.53)
 paint('glass',960,384,(g,w,h,f,r,grit)=>{
   for(let j=0;j<6;j++){
      const p=j===5?'#e1dfd5':'#682c29',t=j*160
      g.save();g.translate(t,0)
      f(0,0,160,h,'#291919')
      let sky=g.createLinearGradient(0,0,71,390)
      sky.addColorStop(0,'#93a6b2');sky.addColorStop(.55,'#535d61');sky.addColorStop(.67,'#41464a');sky.addColorStop(1,'#1d191b')
      f(8,8,144,h-16,sky)
      for(let i=-1;i<=1;i++){
         let x=18+75*i,y=68+i*8
         f(x,y,76,h-y,'#523d363d')
         for(let q=0;q<4;q++)f(x+15,y+83*q+14,41,57,'#14181b66')
         f(x,y,76,12,'#22161369')
      }
      if(j===1||j===3||j===4){
         const d=j===1?101:j===3?297:340
         f(11,9,138,d,'#d6ccbaaf')
         for(let i=15;i<d;i+=6)f(11,i,138,1,'#38302c88')
      }
      if(j<3)for(let i=0;i<21;i++)for(let x of [i+8,147-i])f(x,9,4,359,'#e5ddd216')
      for(let i=0;i<148;i++){
         g.fillStyle=i%2?'#24332828':'#2831192e';g.beginPath();g.arc(r()*160,112+r()*274,r()*13,0,pi*2);g.fill()
      }
      for(let y of [4,h-12,187])f(4,y,152,10,p)
      for(let x of [4,148])f(x,9,8,h-18,p)
      f(10,199,140,4,'#241a1880')
      f(14,12,3,362,'#d3dfed60')
      if(j===5){
          for(let x of [54,103])f(x,11,4,362,p)
          for(let i=1;i<6;i++)f(12,i*60+12,138,4,p)
      }
      g.restore()
   }
   grit(10)
 },{roughness:.29})
 if(!near)return m
 paint('shutter',128,512,(g,w,h,f,r,grit)=>{
   f(0,0,w,h,'#11211e')
   f(3,2,122,506,'#26483c')
   for(let x of [3,15,113])f(x,5,2,501,'#659082')
   for(let j=0;j<2;j++)for(let y=17+j*248;y<244+j*248;y+=7){
      f(17,y,94,7,'#0e2422');f(18,y+3,92,3,'#255043');f(19,y+6,91,1,'#668578')
   }
   grit(23)
 })
 paint('numbers',768,768,(g,w,h,f,r,grit)=>{
   const t=192,b=150
   for(let i=0;i<20;i++){
      let x=i%4*t,y=floor(i/4)*b
      f(x,y,t,b,'#17242a')
      g.fillStyle='#d6b86e';g.textAlign='center';g.font='italic 67px Georgia,serif';g.fillText(i+1,x+95,y+98)
   }
   grit(6)
 })
 paint('cobbles',1024,1024,(g,w,h,f,r,grit)=>{
    f(0,0,w,h,'#776e60')
    for(let j=0;j<24;j++){
       let y=j*1024/24,x=-floor(r()*95)
       while(x<1024){
          const d=64+floor(r()*39),v=136+(r()-.5)*54
          for(let wrap of [0,1024]){
           if(x>=0&&wrap)continue
           const l=x+wrap,round=(i,j,a,b,c)=>{
             g.fillStyle=c;g.beginPath();g.roundRect(l+i,y+j,a,b,5);g.fill()
           }
           round(0,0,d-1,41,'#c9baa3')
           round(2,1,d-3,40,'#534e44')
           round(3,3,d-5,36,'rgb('+(v+6)+','+(v+3)+','+(v-3)+')')
           for(let i=0;i<20;i++)f(l+6+r()*(d-15),y+6+r()*30,r()*8,r()*5,i%2?'#d0c7af26':'#27232822')
          }
          x+=d
       }
    }
    grit(61)
 },{roughness:.78},3.63)
 m.cobbles.bumpMap=m.cobbles.map;m.cobbles.bumpScale=.028
 paint('walkway',512,512,(g,w,h,f,r,grit)=>{
   f(0,0,w,h,'#716c62')
   for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256){
      f(x+1,y+1,254,254,['#a9a397','#b2ab9d','#b8b0a3','#a29d94'][floor(r()*4)])
      f(x+2,y+2,251,2,'#d7cdb8')
      for(let i=0;i<68;i++)f(x+r()*251,y+r()*250,r()*7,r()*7,'#58473734')
   }
   grit(42)
 },{},2.16)
 paint('ironwork',256,256,(g,w,h,f)=>{
   for(let x=16;x<256;x+=32){
     f(x-3,15,6,240,'#252624');f(x-2,15,1,230,'#584e4b')
     g.fillStyle='#252624';g.beginPath();g.moveTo(x,0);g.lineTo(x+7,21);g.lineTo(x-7,21);g.fill()
   }
   f(0,28,256,6,'#252624');f(0,228,256,6,'#252624')
 },{alphaTest:.47,side:T.DoubleSide})
 paint('path',384,384,(g,w,h,f,r,grit)=>{
    f(0,0,w,h,'#776b5e')
    for(let x=0;x<w;x+=24)for(let y=(x%48?-24:0);y<h;y+=48){
       const a=(r()-.5)*36
       f(x,y,22,46,'rgb('+(146+a)+','+(84+a)+','+(61+a)+')')
       f(x,y+45,22,1,'#e6a279')
    }
    grit(42)
 },{},1.76)
 paint('grass',384,384,(g,w,h,f,r,grit)=>{
    f(0,0,w,h,'#6e823a')
    for(let i=0;i<9950;i++)f(r()*384,r()*384,1+r()*10,r()*19,r()<.51?'#2137203b':'#cad26f31')
    grit(29)
 },{},3.14)
 paint('plate',512,288,(g,w,h,f)=>{
   f(0,0,w,h,'#201f1d');f(6,6,500,101,'#d1c7aa');f(9,9,494,95,'#5c2e28')
   g.fillStyle='#f7edcf';g.font='bold 56px Arial';g.textAlign='center'
   g.fillText('SYLVAN TER',250,78)
   f(0,128,512,160,'#234339');f(8,136,496,144,'#e0dbbf');f(14,142,484,132,'#234339')
   g.font='bold 40px Georgia';g.fillStyle='#fff9e0';g.fillText('MORRIS-JUMEL',256,204);g.font='32px Georgia';g.fillText('MANSION',256,248)
 })
 paint('stone',512,512,(g,w,h,f,r,grit)=>{
   f(0,0,w,h,'#8f8171')
   for(let i=0;i<8;i++){
      let y=i*64,x=-62*r()
      while(x<w){
        let a=70+floor(r()*76),b=145+r()*44
        g.beginPath();g.roundRect(x,y,a-3,60,r()*12);g.fillStyle='rgb('+b+','+(b-13)+','+(b-32)+')';g.fill()
        f(x+7,y+1,a-16,4,'#fff3df90')
        f(x+3,y+55,a-9,6,'#39362b7c')
        for(let i=0;i<34;i++)f(x+r()*(a-20),y+4+r()*51,17*r(),4*r(),i%2?'#442d1d55':'#fae6c447')
        x+=a
      }
   }
   grit(67)
 },{},2.41)
 paint('crown',512,512,(g,w,h,f,r,grit)=>{
   for(let j=0;j<105;j++){
      const a=r()*pi*2,d=Math.sqrt(r())*191,x=256+cos(a)*d,y=256+sin(a)*d
      const q=42+r()*52-(y-256)*.099
      for(let i=0;i<88;i++){
          const a=r()*pi*2,d=Math.sqrt(r())*56,l=q+r()*29-14-sin(a)*d*.31
          g.beginPath();g.ellipse(x+cos(a)*d,y+sin(a)*d,3+r()*7,5+r()*9,r()*pi,0,pi*2)
          g.fillStyle='rgb('+l*.746+','+l+','+l*.393+')';g.fill()
      }
   }
 },{alphaTest:.497,side:T.DoubleSide})
 return m
}

function build(k,b,lod=0){
 const {T,box:B,plane:P,rod:R,group:G}=k,near=!lod,far=lod>1,r=k.rng(1882)
 const m=far?{}:materials(k,near)
 const geom=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(12),3),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',pos);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function quad(c,a,d,e,f,u=0,v=0,w=1,h=1){
    pos.setXYZ(0,...a);pos.setXYZ(1,...d);pos.setXYZ(2,...e);pos.setXYZ(3,...f)
    uv.setXY(0,u,v);uv.setXY(1,u+w,v);uv.setXY(2,u+w,v+h);uv.setXY(3,u,v+h)
    geom.computeVertexNormals();k.add(geom,c)
 }
 function face(c,x,y,z,w,h,u=0,v=0,du=1,dv=1){
    quad(c,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],u,v,du,dv)
 }
 const glass=(x,y,z,w,h,i)=>face(m.glass,x,y,z,w,h,(i+.002)/6,.002,.166,.996)
 function beam(x,y,X,Y,z,h,d,c){B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x))}
 function street(){
   for(let [a,b] of [[west,-24.37],[-24.37,end]]){
      const y=pavement(a),Y=pavement(b),w=b-a,x=(a+b)/2
      B(x,(y+Y)/2-1.883,6.98,w+.007,3.7,8.64,stone,0,0,atan2(Y-y,w))
      if(far)continue
      for(let s of S){
         let z=6.98+s*2.097
         const c=near?m.cobbles:stone
         const line=(x,y)=>[[x,y+.033,6.98],[x,y+.006,z]]
         // Longitudinal rise and a shallow crown between the two gutters.
         let [l,L]=line(a,y),[t,U]=line(b,Y)
         if(s>0)quad(c,U,t,l,L,-z,a,2.097,w)
         else quad(c,t,U,L,l,-6.98,a,2.097,w)
         const angle=atan2(Y-y,w)
         B(x,(y+Y)/2-.036,z+s*1.12,w+.034,.336,2.24,near?m.walkway:0xb3a99e,0,0,angle)
         B(x,(y+Y)/2+.047,z+s*.074,w+.042,.171,.158,0xafa99e,0,0,angle)
      }
   }
   for(let s of S){
      let z=6.98+s*2.754
      B(west+.024,-2.635,z,.524,2.193,3.296,near?m.stone:stone)
      B(start+1.93,-2.615,6.98+s*1.285,4.23,2.243,.387,near?m.stone:stone)
      B(start+1.93,-1.457,6.98+s*1.285,4.25,.111,.417,stone)
   }
   if(far)return
   for(let i=0;i<12;i++){
      let h=(i+1)*.175,x=start+.16+.32*i
      B(x,ground+h/2,6.98,.324,h,2.19,0x9e998f)
      B(x-.023,ground+h-.02,6.98,.34,.04,2.198,0xb3ad9e)
   }
   if(!near)return
   for(let s of S){
      const z=6.98+s*1.006
      R(start-.06,-2.713,z,west+.117,-.498,z,.033,iron)
      for(let i=0;i<4;i++){
         let x=start+1.28*i
         R(x,-2.68+i*.7,z,x,-2.933+i*.7,z+s*.124,.021,iron)
      }
      for(let i=0;i<4;i++){
         let x=start+i*1.383
         R(x,-1.41,z+s*.287,x,-.377,z+s*.287,.034,iron)
      }
      P(start+2.073,-.9,z+s*.29,4.146,1.014,m.ironwork)
      const X=west+.17*(s*4.43)
      B((west+X)*.5,-2.614,6.98+s*2.86,.79,2.238,3.13,m.stone,.17)
      B((west+X)*.5,-1.439,6.98+s*2.86,.836,.127,3.155,stone,.17)
      P((west+X)*.5,-.89,6.98+s*2.86,3.17,1.12,m.ironwork,-H+.17)
      R(west-.08,-.32,6.98+s*1.261,X,-.32,6.98+s*4.38,.036,iron)
   }
   G(-7.159,0,2.182,H,()=>{
      B(0,3.492,.176,1.244,.313,.084,wood)
      face(m.plate,0,3.492,.223,1.229,.301,0,.61,1,.388)
   })
   for(let x of [-59.4,-30.7,-8.56])for(let s of S){
      const z=6.98+s*1.958,y=pavement(x)
      R(x,y+.11,z,x,y+3.444,z,.052,iron)
      R(x,y+.11,z,x,y+.722,z,.098,iron)
      for(let h of [.16,.62,3.284,3.378,3.464])R(x,y+h,z,x,y+h+.056,z,.129,iron)
      k.add(new T.CylinderGeometry(.211,.108,.422,6),0xffeed4,new T.Matrix4().makeTranslation(x,y+3.694,z))
      k.add(new T.CylinderGeometry(.056,.253,.168,6),iron,new T.Matrix4().makeTranslation(x,y+3.99,z))
      for(let i=0;i<6;i++)R(x+.108*sin(i*pi/3),y+3.482,z+.108*cos(i*pi/3),x+.211*sin(i*pi/3),y+3.905,z+.211*cos(i*pi/3),.016,iron,4)
      R(x,y+4.04,z,x,y+4.21,z,.031,iron,5)
   }
 }
 function window(x,y,w,h,j,closed=false){
    const paint=j%2?dark:wood
    if(near){
       B(x,y,.046,w+.176,h+.155,.106,paint)
       B(x,y-h/2-.073,.109,w+.296,.096,.187,wood)
       B(x,y+h/2+.115,.117,w+.289,.101,.192,wood)
       B(x,y+h/2+.189,.158,w+.362,.049,.219,dark)
       for(let s of S){
          B(x+s*w*.428,y-h/2-.18,.126,.084,.171,.13,wood)
          B(x+s*(closed?w*.25:w*.75+.071),y,.131,w*.49,h+.027,.068,pine)
          face(m.shutter,x+s*(closed?w*.25:w*.75+.071),y,.168,w*.488,h+.029)
       }
    }else{
       face(pine,x,y,.05,1.95*w,h)
    }
    if(!closed)glass(x,y,near?.109:.058,w,h,j%5)
 }
 function stoop(o){
    const {s,entry:x,run,join,no}=o,u=join/2,t=x-s*u,b=t-s*run
    B(x,deck/2-.06,.547,join,deck+.12,1.093,milk)
    quad(milk,...(s===1?[[b,-.086,1.091],[t,-.086,1.091],[t,deck-.115,1.091],[b,.062,1.091]]:
      [[t,-.086,1.091],[b,-.086,1.091],[b,.062,1.091],[t,deck-.115,1.091]]))
    if(!near){
      beam(b,.077,t,deck-.083,.553,.167,1.143,wood)
      beam(b,.076,t,deck-.083,.057,.163,.119,dark)
    }
    B(x,deck-.076,.569,join+.096,.15,1.143,wood)
    beam(b,.077,t,deck-.083,1.068,.145,.109,wood)
    B(x,deck+.927,1.079,join+.071,.079,.087,wood)
    beam(b,1.031,t,deck+.929,1.079,.082,.084,wood)
    B(x,deck+1.258,.046,1.42,2.56,.093,dark)
    B(x,deck+1.248,.101,1.239,2.453,.036,milk)
    B(x,deck+2.693,.625,1.686,.26,1.28,wood)
    if(!near)return
    for(let j=1;j<17;j++){
       const t0=j/17,h=deck*t0-.118
       face(0xbeb49f,b+s*t0*run,h*.5,1.093,.011,h)
    }
    for(let i=0;i<11;i++){
       const X=b+s*(i+.5)*run/11,h=(i+1)*deck/11
       B(X,h-.14,.555,run/11+.006,.226,1.07,wood)
       B(X-.019*s,h-.022,.57,run/11+.049,.048,1.158,no%3?0x6e4839:wood)
       B(X,h+.445,1.084,.042,.91,.042,wood)
       for(let q of [.137,.677])B(X,h+q,1.084,.066,.091,.066,wood)
    }
    for(let i=0;i<=8;i++){
       let X=t+s*join*i/8,z=1.08
       B(X,deck+.449,z,.052,.914,.056,wood)
       for(let q of [.134,.71])B(X,deck+q,z,.081,.144,.08,wood)
    }
    for(let [X,Y] of [[b,.14],[t,deck],[x+s*u,deck]]){
       B(X,Y+.426,1.077,.097,1.016,.097,wood)
       B(X,Y+.955,1.077,.136,.114,.136,wood)
       B(X,Y+1.039,1.077,.09,.056,.09,dark)
    }
    // Low service door opens under the upper landing.
    B(x,.931,1.109,1.029,2.036,.059,dark)
    B(x,.911,1.144,.863,1.905,.026,wood)
    for(let i=0;i<7;i++)face(dark,x-.329+i*.11,.94,1.159,.008,1.78)
    B(x,1.34,1.169,.394,.326,.042,dark)
    face(0x586362,x,1.34,1.192,.326,.264)
    B(x,.918,1.171,.268,.047,.044,bronze)
    R(x-.329,.872,1.166,x-.329,.872,1.229,.036,bronze)
    for(let a of S)for(let i=0;i<2;i++)face(0xbeb49f,x+(i*.102+.593)*a,.963,1.095,.011,1.918)
    B(x,.057,1.165,.857,.145,.021,bronze)
    for(let a of S){
       const X=x+.307*a
       B(X,deck+1.263,.126,.553,2.391,.023,0xe1d1ae)
       B(X,deck+1.423,.139,.356,1.071,.018,0x493b32)
       face(no%4?0x283134:0x958a73,X,deck+1.423,.153,.313,1.022)
       B(X,deck+2.198,.145,.376,.321,.021,dark)
       if(a===1)face(m.numbers,X,deck+2.198,.162,.346,.276,((no-1)%4)/4,1-(floor((no-1)/4)+1)*150/768,.25,150/768)
       else face(0x283131,X,deck+2.198,.162,.346,.276)
       B(X,deck+.49,.136,.362,.523,.019,0xbaa584)
       B(X,deck+.49,.157,.321,.473,.013,milk)
       const p=x+.713*a
       beam(p,deck+2.23,p,deck+2.52,.168,.137,.21,wood)
       R(p,deck+2.227,.161,p,deck+2.612,.905,.061,wood,5)
       B(p,deck+2.528,.574,.126,.091,.938,dark)
    }
    R(x+.081,deck+1.128,.141,x+.081,deck+1.128,.213,.042,bronze)
    B(x,deck+2.591,.624,1.76,.068,1.331,dark)
    B(x,deck+2.848,.642,1.848,.07,1.386,dark)
    B(x,deck+2.924,.622,1.81,.086,1.347,wood)
    B(x,deck+2.537,.643,1.282,.037,1.061,milk)
    for(let i=-6;i<=6;i++)B(x+.123*i,deck+2.794,1.281,.057,.106,.071,wood)
 }
 function home(o){
    const {x,z,y,w,n,s,no,sign,h}=o,d=8.33
    G(x,y,z,sign===1?0:pi,()=>{
       const top=h-.574
       B(0,-.496,-d/2,w+.008,5.11,d,near?m.brick:0x93473b)
       B(0,(top+2.01)/2,-d/2,w+.007,top-2.01,d,far?milk:m.boards)
       B(0,top+.088,-d/2,w,.201,d+.033,slate)
       B(0,top+.049,.161,w+.02,.39,.491,wood)
       if(far)return
       for(let j=0;j<3;j++){
          const W=min(1.004,(w/3-.035)*.492),X=s*(j-1)*w*.332
          window(X,6.847,W,1.997,no+j+1)
          if(j<2)window(X,3.603,W,2.063,no+j)
       }
       stoop(o)
       if(near){
          if(n===0){
             const side=-sign
             G(side*w/2,0,-d/2,H*side,()=>{
                B(0,-.817,.02,d,2.682,.134,m.stone)
                B(0,.546,.04,d+.081,.134,.184,stone)
             })
          }
          B(0,2.024,.029,w+.01,.11,.133,wood)
          B(0,top+.272,.194,w+.02,.117,.585,dark)
          B(0,top-.124,.264,w+.02,.113,.417,dark)
          B(0,top+.019,.416,w,.207,.026,0xa68868)
          for(let j=0;j<5;j++){
             let X=(j-2)*w/5
             B(X,top-.094,.246,.111,.52,.5,wood)
             B(X,top-.368,.136,.095,.164,.221,dark)
             B(X,top-.279,.353,.123,.14,.15,dark)
          }
          for(let a of S)B(w*.486*a,(top+2.038)/2,.044,.108,top-2.017,.097,milk)
          const X=-s*w*.347
          B(X,.95,.049,1.176,1.7,.104,dark)
          glass(X,.959,.114,.966,1.492,no%5)
          for(let i=-4;i<=4;i++)B(X+i*.12,.94,.178,.023,1.6,.029,iron)
          B(X,.861,.175,1.116,.042,.043,iron)
          if(no%3){
            const X=-s*(w*.5-.239)
            R(X,-.063,.834,X,.387,.834,.176,no%2?base:0x655f53)
            R(X,.348,.834,X,.419,.834,.203,base)
            tuft(X,.616,.837,.346,.538,2)
          }
          B(s*.73,top+.64,-6.98,.622,1.07,.73,m.brick)
          B(s*.73,top+1.179,-6.98,.71,.076,.812,stone)
       }
       G(0,0,-d,pi,()=>{for(let j=-1;j<=1;j++)for(let a=0;a<2;a++)glass(j*w*.309,3.501+3.174*a,.02,1.11,1.84,no%5)})
       if(n===0||n===9){
          const side=n===9?sign:-sign
          G(side*w/2,0,-d/2,H*side,()=>{
             B(0,top+.086,.157,d+.25,.394,.449,wood)
             for(let j=-1;j<2;j++)for(let q of [0,1])window(j*2.878,3.603+3.244*q,.983,1.948,no+j,n===9&&j!==0)
          })
       }
    })
 }

 function mansion(){
    const W=8.48,D=6.176,A=8.6,white=0xece8dd,edge=0xdcd5c3,sock=0x9b7460
    function block(x,z,w,d,top){
       B(x,.482,z,w,1.156,d,sock)
       B(x,(1.06+top)/2,z,w-.06,top-1.06,d-.06,white)
       B(x,top+.181,z,w+.48,.364,d+.48,edge)
       if(!far){
          B(x,1.049,z,w+.082,.134,d+.082,edge)
          B(x,4.776,z,w+.092,.176,d+.092,edge)
          B(x,top+.362,z,w+.634,.093,d+.634,white)
       }
    }
    function pane(x,y,h=1.97){
       if(near){
          B(x,y,.027,1.224,h+.131,.111,edge)
          B(x,y,.092,1.145,h+.039,.04,white)
          B(x,y-h/2-.067,.128,1.292,.114,.212,white)
          B(x,y+h/2+.069,.114,1.298,.079,.193,edge)
       }
       glass(x,y,.117,1.112,h,5)
    }
    function trim(w,top,front=false){
       for(let a of S)for(let j=0;j<19;j++){
         const d=j%2?.412:.74
         B(a*(w/2-d/2),1.31+j*.389,.032,d,.314,.134,ivory)
       }
       for(let j=0;j<floor(w/.332);j++)B(-w/2+.196+j*.332,top+.024,.159,.157,.193,.238,white)
       for(let i=1;i<35;i++)face(0xbcbab3,0,1.097+i*.204,.001,w,.009)
       if(!front){
          for(let t of w>6?[-w*.29,w*.29]:[0]){
             B(t,.565,.046,.833,.529,.099,dark)
             for(let a of S)B(t+a*.147,.565,.10,.036,.507,.015,edge)
          }
       }
    }
    function roofline(x,z,w,d,top,lift){
       const y=top+.403,Y=y+lift
       for(let s of S){
          G(x,y,z,s===1?0:pi,()=>{
            quad(slate,[-w/2,.001,d/2],[w/2,.001,d/2],[w*.321,lift,d*.186],[-w*.321,lift,d*.186])
          })
          G(x,y,z,s*H,()=>{
            quad(slate,[-d/2,.001,w/2],[d/2,.001,w/2],[d*.186,lift,w*.321],[-d*.186,lift,w*.321])
          })
       }
       P(x,Y,z,w*.642,d*.372,slate,0,-H)
       if(far)return
       for(let [a,b,t,l] of [[0,d*.186,0,w*.642],[0,-d*.186,pi,w*.642],[w*.321,0,H,d*.372],[-w*.321,0,-H,d*.372]])G(x+a,Y,z+b,t,()=>{
          B(0,.83,0,l,.088,.121,ivory)
          B(0,.1,0,l,.094,.127,edge)
          const segments=Math.round(l/.579)
          for(let i=0;i<segments;i++){
             const u=-l/2+l*i/segments,v=u+l/segments
             if(i%3===0)B(u,.472,0,.132,1.072,.12,white)
             if(near){
                beam(u,.12,v,.835,0,.047,.049,white)
                beam(u,.835,v,.12,0,.047,.049,white)
             }
          }
       })
    }
    function fan(x,y,z,w,h){
       const n=22
       for(let i=0;i<n;i++){
          const a=pi*i/n,b=pi*(i+1)/n
          const u=x+w*cos(a),v=y+h*sin(a),U=x+w*cos(b),V=y+h*sin(b)
          quad(0x465053,[x,y,z],[u,v,z],[U,V,z],[x,y,z])
          beam(u,v,U,V,z+.044,.121,.09,white)
          if(i%3===2)beam(x,y,u,v,z+.014,.031,.062,edge)
       }
       B(x,y,z+.052,2*w+.135,.117,.115,white)
    }
    block(0,0,2*W,2*D,8.163)
    roofline(0,0,2*W+.63,2*D+.63,8.163,1.346)
    // Octagonal north saloon. Diagonal ends are cut away at the stair wing.
    const annex=[[3.52,-D],[3.52,-13.22],[1.61,-16.03],[-1.61,-16.03],[-3.52,-13.22],[-3.52,-D]]
    for(let n=1;n<annex.length;n++){
       const [u,v]=annex[n-1],[U,V]=annex[n],w=hypot(U-u,V-v),x=(U+u)*.5,z=(V+v)*.5
       G(x,0,z,-atan2(V-v,U-u),()=>{
          B(0,.502,-.079,w+.041,1.057,.164,sock)
          B(0,4.703,-.082,w+.045,7.394,.164,white)
          B(0,8.536,-.046,w+.294,.268,.473,edge)
          if(far)return
          for(let j=0;j<(w>4?2:1);j++){
             const t=w>4?(j?1.756:-1.756):0
             pane(t,2.949)
             pane(t,6.493,1.768)
          }
          if(near)trim(w,8.355)
       })
       quad(slate,[u,8.67,v],[U,8.67,V],[.66*U,9.75,(V+11)*.65-11],[.66*u,9.75,(v+11)*.65-11])
       quad(slate,[.66*u,9.75,(v+11)*.65-11],[.66*U,9.75,(V+11)*.65-11],[0,9.75,-9],[0,9.75,-9])
    }
    P(0,9.751,-8.677,4.647,4.9,slate,0,-H)
    if(!far)roofline(0,-11.514,6.48,11.72,8.47,.955)
    for(let a of S){
       B(a*6.61,9.981,-.86,1.22,3.311,1.32,near?m.brick:sock)
       B(a*6.61,11.644,-.86,1.36,.147,1.496,edge)
       if(far)continue
       G(W*a,0,0,H*a,()=>{
          if(near)trim(D*2,8.16)
          for(let x of [-4.256,.723,2.376]){
             pane(x,2.937)
             pane(x,6.46,1.759)
          }
       })
       G(a*6.09,0,-D,pi,()=>{
          pane(0,2.957)
          pane(0,6.46,1.759)
          B(0,8.932,-1.278,1.221,1.257,1.194,white)
          glass(0,8.912,-.664,.837,.96,5)
          B(0,9.62,-1.278,1.4,.145,1.378,slate)
       })
    }
    // Raised sandstone portico. Four double-height columns under the gable.
    B(0,.553,7.337,10.118,1.214,2.446,sock)
    B(0,1.114,7.342,10.319,.111,2.513,edge)
    B(0,8.214,7.278,10.757,.40,2.939,white)
    B(0,8.451,7.426,11.203,.164,3.213,edge)
    for(let a of S){
       quad(white,[-5.575*a,8.539,9.007],[5.575*a,8.539,9.007],[0,11.28,9.007],[0,11.28,9.007])
       const cap=[[5.74*a,8.542,9.162],[5.74*a,8.542,3.013],[0,11.44,2.163],[0,11.44,9.162]]
       quad(slate,...(a===1?cap:cap.reverse()))
       beam(a*5.74,8.578,0,11.444,9.04,.185,.295,white)
       for(let X of [2.132,4.628]){
          const x=a*X
          B(x,1.26,8.05,.811,.315,.836,base)
          k.add(new T.CylinderGeometry(.212,.293,6.332,far?7:13),ivory,new T.Matrix4().makeTranslation(x,4.719,8.05))
          if(!far){
             B(x,1.444,8.05,.832,.108,.849,edge)
             B(x,7.95,8.05,.743,.145,.75,white)
             for(let y of [1.577,1.718,7.704,7.781,7.849])R(x,y,8.05,x,y+.093,8.05,y>2?.323:.352,white,11)
          }
       }
    }
    if(far)return
    for(let i=0;i<6;i++)B(0,.156+i*.174,9.949-i*.264,3.766,.231,.317,sock)
    B(0,1.128,8.551,3.839,.087,.278,sock)
    for(let a of S){
       R(a*1.784,1.021,10.059,a*1.784,2.055,8.431,.023,iron)
       for(let q of [0,1])R(a*1.784,.167+q,10-q*1.55,a*1.784,1.045+q,10-q*1.55,.023,iron)
    }
    G(0,0,D,0,()=>{
       for(let a of S)for(let t of [3.72,6.252]){
          pane(a*t,2.919,2.059)
          pane(a*t,6.692,1.738)
       }
       if(near)trim(2*W,8.16,true)
       B(0,2.524,.045,2.973,2.73,.089,edge)
       B(0,2.539,.132,1.368,2.736,.111,white)
       for(let a of S){
          glass(a*.976,2.952,.158,.542,1.622,5)
          for(let j=0;j<3;j++)B(a*.305,1.724+.811*j,.201,.517,.642,.073,edge)
          for(let y of [1.144,4.796])B(a*1.416,y+1.323,.161,.14,2.583,.232,white)
       }
       fan(0,3.963,.089,1.39,.399)
       B(0,3.941,.136,3.298,.13,.296,white)
       B(.276,2.139,.296,.101,.232,.042,bronze)
       B(.273,2.164,.347,.058,.056,.095,bronze)
       for(let x of [-1,1])B(x*1.261,2.593,.219,.05,2.55,.201,white)
       B(0,4.772,.793,6.804,.189,1.764,white)
       for(let i=-11;i<=11;i++){
          const x=.275*i
          B(x,5.231,1.538,.058,.821,.074,white)
          B(x,5.231,1.538,.112,.211,.107,white)
          if(near)for(let a of S)beam(x,5.229,x+a*.104,5.572,1.531,.046,.057,ivory)
       }
       B(0,5.647,1.549,6.57,.113,.127,white)
       for(let x of [-1.018,0,1.018])glass(x,6.181,.088,x===0?1.139:.689,2.407,5)
       fan(0,7.34,.083,.711,.495)
    })
    fan(0,9.027,9.029,1.182,.879)
    B(0,8.581,9.049,11.167,.141,.193,white)
    if(near){
       for(let i=-16;i<=16;i++)B(i*.311,8.318,8.939,.121,.132,.169,white)
       for(let s of S)for(let i=0;i<17;i++)B(s*(i+.41)*.295,11.076-i*.148,9.061,.123,.122,.157,edge)
    }
 }

 function tuft(x,y,z,w,h,n=4){
    if(!near)return
    for(let j=0;j<n;j++)quadLeaf(x,y,z,w,h,j,n)
 }
 function quadLeaf(x,y,z,w,h,j,n){
   const a=j*pi/n+.819*x+.123*z+.031*y,angle=cos(x+z)*.141
   P(x,y,z,w*2.14,h,m.crown,a,j%2?.282:-.152,angle)
 }
 function tree(x,z,h){
   if(far)return
   const y=h*.518
   R(x,.08,z,x+.25,y,z+.08,h*.018,0x534337,7)
   if(!near){
      k.add(new T.IcosahedronGeometry(h*.271,0),0x4c662f,new T.Matrix4().makeTranslation(x,y*1.371,z))
      return
   }
   const f=k.rng(123512*x+9339)
   for(let j=0;j<8;j++){
      const a=j*2.399,q=j/8,v=(.19-.089*q)*h
      const u=x+cos(a)*v,Z=z+sin(a)*v,Y=h*(.492+.363*q+.046*f())
      R(x+.167,y*(.577+.39*q),z+.056,u,Y,Z,.097,0x564738,5)
      tuft(u,Y,Z,h*(.148+f()*.035),h*.336,4)
      for(let i=0;i<4;i++){
         const b=a+i*H
         tuft(u+h*.08*cos(b),Y+h*(f()-.368)*.15,Z+h*.08*sin(b),h*.107,h*(.157+.07*f()),2)
      }
   }
 }
 function park(){
    B(34.13,-2.237,3,49.887,4.652,64,near?m.stone:stone)
    P(34.13,.098,3,49.885,64,near?m.grass:0x728549,0,-H)
    if(far)return
    function strip(x,z,X,Z,w,c,h=.108){
       const d=hypot(x-X,z-Z)
       P((x+X)/2,h,(z+Z)/2,d+.048,w,c,-atan2(Z-z,X-x),-H)
    }
    const path=near?m.path:base
    for(let p of [[9.27,gate,19.45,gate],[19.45,gate,26.521,12.45],[26.521,12.45,37.95,14.734],[37.95,14.734,51.34,9.87],[51.34,9.87,53.461,2.35],[53.461,2.35,48.69,-7.82],[20.02,6.79,20.02,-14.04],[20.02,-14.04,37.34,-18.51]])strip(...p,2.313,path,.116)
    G(mx,0,mz,ma,()=>{
       P(0,.139,13.44,13.994,7.83,near?m.walkway:stone,0,-H)
       for(let a of S)for(let i=0;i<8;i++)tuft(a*(2.313+i*.395),.483,9.066+sin(i*1.58)*.21,.49,.826+.464*r())
    })
    for(let x of [fence,58.91])for(let [a,b] of x===fence?[[-28.94,gate-1.922],[gate+1.922,34.94]]:[[-28.94,34.94]]){
       const d=b-a,z=(a+b)*.5
       B(x,.253,z,.292,.355,d,stone)
       if(!near)continue
       P(x,1.139,z,d,1.455,m.ironwork,H)
       for(let i=0;i<d;i+=3.341)B(x,1.04,a+i,.088,1.697,.088,iron)
       B(x,1.684,z,.044,.056,d,iron)
    }
    for(let z of [-28.94,34.94]){
       B(34.102,.254,z,49.65,.355,.292,stone)
       if(near){
          P(34.102,1.139,z,49.65,1.455,m.ironwork)
          B(34.102,1.684,z,49.65,.058,.051,iron)
       }
    }
    for(let a of S){
      let z=gate+2.081*a
      B(fence,1.184,z,.569,2.353,.576,near?m.stone:stone)
      B(fence,2.411,z,.691,.138,.696,stone)
      B(fence,2.551,z,.572,.172,.573,stone)
      if(!near)continue
      P(fence+.916,1.083,gate+a*1.786,1.811,1.821,m.ironwork)
      B(fence+1.828,1.131,gate+a*1.786,.064,1.94,.061,iron)
      B(fence+.93,1.943,gate+a*1.786,1.862,.061,.053,iron)
      B(fence-.291,1.428,z,.058,.597,.379,0x373331)
      B(fence-.322,1.461,z,.015,.384,.246,bronze)
      if(a===1)G(fence-.378,1.71,z+.621,-H,()=>{
         B(0,0,0,1.419,.479,.051,iron)
         face(m.plate,0,0,.032,1.39,.449,0,0,1,.552)
      })
    }
    for(let pos of trees)tree(...pos)
    if(!near)return
    // Octagonal beds, stepping stones and a sundial in a sheltered garden.
    G(gx,0,gz,0,()=>{
       const rim=Array.from({length:8},(_,j)=>{
          let a=pi/8+j*pi/4
          return [8.8*cos(a)/cos(pi/8),9.5*sin(a)/cos(pi/8)]
       })
       for(let j=0;j<8;j++){
          const [x,z]=rim[j],[u,v]=rim[(j+1)%8],d=hypot(u-x,v-z),t=-atan2(v-z,u-x)
          for(let s of S){
             const D=d*.5-(j%2?1.29:0)
             G((x+u)/2,0,(z+v)/2,t,()=>{
                const X=s*(d-D)*.5
                B(X,.418,0,D,.651,.339,m.stone)
                B(X,.756,0,D,.074,.429,stone)
                for(let i=0;i<8;i++)tuft(X+(i/8-.5)*D,.521,.582,.757,.947+sin(j*4+i)*.32,3)
             })
          }
       }
       for(let i=-9;i<=9;i++)for(let a of S){
          B(.424*a,.123,i,.75,.064,.855,stone)
          if(abs(i)>1&&abs(i)<9)B(i,.129,.424*a,.855,.067,.74,stone)
       }
       for(let [y,w,h] of [[.21,.774,.114],[.336,.547,.135],[.719,.334,.643],[1.035,.528,.08],[1.104,.651,.065]])B(0,y,0,w,h,w,0xb6b2a5)
       R(0,1.147,0,0,1.18,0,.278,bronze,16)
       B(0,1.273,0,.03,.159,.289,bronze,0,.55)
       for(let a of S)for(let s of S)for(let i=0;i<17;i++){
          let x=(1.84+r()*3.925)*a,z=(2.26+r()*3.876)*s
          tuft(x,.469,z,.54,.982,3)
       }
    })
    for(let j=0;j<5;j++)G(51.84,0,2.71-j*1.981,.721,()=>{
       B(0,.178,0,1.51,.143,1.73,base)
       for(let t=0;t<6;t++){
          let x=r()-.5,z=(r()-.5)*1.24,y=.692+r()*.251
          tuft(x,y*.688,z,.447,.878,3)
          for(let i=0;i<3;i++){
             const q=new T.Matrix4().makeTranslation(x+(r()-.5)*.324,y,z+r()*.32)
             k.add(new T.IcosahedronGeometry(.094,0),[0xc53036,0xda8073,0xdb4947,0xf6cb99][floor(r()*4)],q)
          }
       }
    })
    for(let x of [13.7,20.7,25.61,52.5])for(let i=0;i<13;i++)tuft(x+(r()-.5)*1.86,.579,26+i*.531,.768,1.168,3)
 }


 G(b.x,0,b.z,b.ry,()=>{
    street()
    for(let o of row)home(o)
    G(mx,0,mz,ma,mansion)
    park()
 })
}
window.Landmarks||={}
window.Landmarks.sylvan={
 bins,lon:-73.93894,lat:40.834603,north:29,w:153,depth:73,h:14,build,walk,block,
 ignoreBins:[1084189],
 walls:[
  [[25.36,-1.51],[41.31,-7.28],[45.51,4.34],[29.56,10.1]],
  [[30.17,-3.25],[27.12,-11.7],[28.67,-14.95],[31.78,-16.02],[34.12,-14.48],[36.93,-5.7]]
 ]
}
})()
