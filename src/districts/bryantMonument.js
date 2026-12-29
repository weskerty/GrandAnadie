// William Cullen Bryant Memorial, 1911. +Z looks west across the lawn.
// https://nycgovparks.org/parks/bryant-park/monuments/189
// https://bryantpark.org/the-park/the-grounds
// https://commons.wikimedia.org/wiki/File:William_Cullen_Bryant_Memorial_by_Herbert_Adams_-_DSC06445.JPG
// https://commons.wikimedia.org/wiki/File:William_Cullen_Bryant_statue_2024.jpg
// https://commons.wikimedia.org/wiki/File:William_Cullen_Bryant_statue.jpg
;(()=>{
// The curved masonry and the sculpture are new meshes. One stone sheet
// carries the engraved lines, garlands, egg mouldings and recessed coffers.
function ornament(g,w,h){
 const PI=Math.PI,TAU=2*PI
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,c,tilt=0)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,tilt,0,TAU);g.fill()
 }
 const leaf=(x,y,r)=>{
    oval(x+1,y+r*.42,r*.23,r*.59,'#897e69')
    oval(x-1,y+r*.37,r*.21,r*.56,'#e4dfcd')
    oval(x-1,y+r*.42,r*.076,r*.4,'#bfb39c')
 }
 const rosette=(x,y,r,n)=>{
   g.save();g.translate(x,y)
   oval(0,0,r,r,'#a09987')
   oval(-1,-2,r*.91,r*.91,'#d0c6b0')
   for(let j=0;j<n;j++){g.rotate(TAU/n);leaf(0,r*.216,r*.73)}
   oval(0,1,r*.29,r*.29,'#978972');oval(0,-1,r*.247,r*.247,'#eee7d5')
   oval(1,1,r*.151,r*.151,'#c5b99f');g.restore()
 }
 const frame=(x,y,w,h)=>{
   for(const [d,c] of [[0,'#dcd3be'],[4,'#8f8573'],[7,'#bdb19b'],[10,'#e9e3d3'],[14,'#b2a58c'],[18,'#9a907d'],[24,'#c4bba5']])
     rect(x+d,y+d,w-d*2,h-d*2,c)
 }
 rect(0,0,w,h,'#d6cdbb')
 // Inscription follows the line breaks on the mounted stone. The poem
 // is indicated by engraved strokes at the base of the legible heading.
 rect(0,0,512,336,'#dcd4c7')
 function type(msg,y,h,w){
   g.textAlign='center';g.textBaseline='middle';g.font=h+'px Georgia, serif'
   const dx=w/msg.length
   for(let i=0;i<msg.length;i++){
     const x=256+dx*(i-(msg.length-1)*.5)
     g.fillStyle='#fff8e5';g.fillText(msg[i],x+.7,y+1.55,dx)
     g.fillStyle='#796f62';g.fillText(msg[i],x,y,dx)
   }
 }
 type('WILLIAM CULLEN BRYANT',56,31,418)
 type('1794–1878',96,23,144)
 type('YET LET NO EMPTY GUST',131,18,235)
 type('OF PASSION FIND AN UTTERANCE IN THY LAY',153,18,395)
 // Hairline incisions suggest the remaining smaller verse without stretching
 // miniature text around the sides of the base.
 for(let j=0;j<5;j++){
   const s=[267,391,424,394,223][j]
   for(let i=0;i<s;i+=5){
     if((i+j*2)%23<3)continue
     const x=256-s/2+i,y=168+22*j
     rect(x,y,3.8,10,'#ada291');rect(x+1,y+1,2,8,'#c9beac')
   }
 }
 frame(4,346,150,158);rosette(79,425,49,14)
 for(let j=0;j<7;j++){
   const a=TAU*j/7
   oval(203+Math.cos(a)*18,379+Math.sin(a)*14,8,14,'#807760',a)
   oval(202+Math.cos(a)*18,377+Math.sin(a)*14,7,12,'#efe3ca',a)
 }
 for(let i=0;i<6;i++){
   rect(193,401+i*14,21,12,'#9c9280');rect(192,399+i*14,19,10,'#dcd3b9')
 }
 rosette(203,453,18,9)
 frame(262,348,244,151)
 for(let j=0;j<11;j++){
   const a=PI*(.05+.09*j)
   g.save();g.translate(384+96*Math.cos(a),381+71*Math.sin(a));g.rotate(a-PI*.5)
   leaf(-5,2,18);rosette(5,-2,9,6);g.restore()
 }
 rosette(384,399,23,10)
 // Wide radial ribs, two alternate ornaments for the return of the arch.
 rect(512,0,512,512,'#c6bba6')
 for(let i=0;i<2;i++){
   const x=512+i*256
   frame(x+4,4,248,504)
   frame(x+25,38,206,436)
   rosette(x+128,254,i===0?58:76,12)
   if(i===0)for(let j=0;j<2;j++)rosette(x+128,135+j*233,27,10)
   else for(let j=0;j<2;j++){
     g.save();g.translate(x+128,238);if(j)g.rotate(PI)
     for(let m=-2;m<=2;m++){g.save();g.rotate(m*.183);leaf(0,116,63);g.restore()}
     g.restore()
   }
 }
 for(let i=0;i<2;i++){
   const x=i*256
   frame(x+3,516,250,248)
   if(!i)rosette(x+128,640,84,15)
   else for(let j=0;j<7;j++)for(let m=0;m<7;m++){
     const a=x+31+28.1*m,b=544+28.1*j
     rect(a,b,24,24,'#8c806a');rect(a+3,b+2,17,15,'#e5dbc4')
   }
 }
 rosette(768,766,247,25)
 for(let j=0;j<16;j++){
   rect(j*32,768,31,76,'#ded5c5')
   rect(j*32+3,778,28,61,'#998b78')
   oval(j*32+16,801,11.5,25,'#e8dfcf')
   oval(j*32+15,801,8.5,22,'#c9c0ac')
 }
 for(let j=0;j<8;j++){
   rect(j*64,852,62,64,'#9d917b')
   rect(j*64+3,852,58,51,'#e2daca')
   rect(j*64+8,853,49,44,'#cfc3ad')
 }
 for(let j=0;j<5;j++){
   rosette(51+j*102.4,965,42,11)
 }
}
function build(k,{mesh,lathe,texture,outer,dot,cache},lod=0){
 const {sin,cos,PI:pi}=Math,{box:B,rod:R,group:G}=k,tau=pi*2,side=[-1,1]
 const near=lod===0,far=lod===2,rich=near&&!k.eco
 const pale=0xe0d9ca,ivory=0xeee6d9,warm=0xd3c9b6,base=0xbab09f,shadow=0x908374
 const patina=0x223731,br=0x182a29,black=0x142121,polish=0x3c5449
 let seed=715931
 const patinate=p=>{
   for(let i=0;i<p.length;i+=4){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const v=(seed>>>28)-7
     p[i]+=v;p[i+1]+=v;p[i+2]+=v
   }
 }
 const sheet=!near?null:k.paintedSurface?k.paintedSurface(cache,'bryantRelief',1024,1024,ornament,patinate):
   texture('bryantRelief',1024,1024,ornament,{roughness:.9},true)
 const lath=(x,y,z,r,c,n=12)=>lathe(x,y,z,r,c,outer,n)
 const ball=(x,y,z,r,h,d,c)=>dot(x,y,z,r,h,d,c,outer)
 // Each patch shares vertices along its curves. Keep a common set of
 // stone texture coordinates for both the curved and the planar panels.
 function patch(w,h,surface,color,tile,reverse=false){
   const p=[],idx=[],uv=[],d=w+1
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const u=i/w,v=j/h,n=j*d+i
     p.push(...surface(u,v))
     if(tile)uv.push((tile[0]+u*tile[2])/1024,1-(tile[1]+(1-v)*tile[3])/1024)
     if(i&&j){
       if(reverse)idx.push(n-d-1,n-1,n-d,n-d,n-1,n)
       else idx.push(n-d-1,n-d,n-1,n-d,n,n-1)
     }
   }
   mesh(p,idx,uv,color,tile&&sheet?sheet:outer)
 }
 function print(x,y,z,w,h,tile){
   patch(1,1,(u,v)=>[x+(u-.5)*w,y+(v-.5)*h,z],pale,tile)
 }
 function podium(){
   if(!near){
     B(0,.136,.159,7.219,.278,5.884,base)
     B(0,.368,.195,6.637,.227,4.643,pale)
     return
   }
   // Three chamfered steps with overhanging rounded noses and a broad
   // top stone. Only the uppermost slab needs a complete top surface.
   const plan=(x,rear,f)=>[[-x,rear],[x,rear],[x,f-.71],[x-.71,f],[-x+.71,f],[-x,f-.71]]
   const ring=[]
   for(let i=0;i<3;i++){
     const y=(i+1)*.163,x=3.62-i*.27,f=3.085-i*.301
     ring.push([plan(x,.11,f),y-.177],[plan(x,.11,f),y-.054],
       [plan(x+.037,.11,f+.045),y-.038],[plan(x+.039,.11,f+.043),y-.012],[plan(x+.022,.11,f+.03),y])
   }
   for(let j=1;j<ring.length;j++){
     const [a,y]=ring[j-1],[b,h]=ring[j],p=[],idx=[]
     for(let i=0;i<6;i++){
       const k=(i+1)%6,t=p.length/3
       p.push(a[i][0],y,a[i][1],b[i][0],h,b[i][1],b[k][0],h,b[k][1],a[k][0],y,a[k][1])
       idx.push(t,t+1,t+2,t,t+2,t+3)
     }
     mesh(p,idx,[],[pale,base,shadow,ivory,warm][j%5],outer)
   }
   mesh(ring[14][0].flatMap(([x,z])=>[x,.489,z]),[0,2,1,0,3,2,0,4,3,0,5,4],[],pale,outer)
   if(near)for(let i=0;i<3;i++)for(const s of side)B(s*(.96+i*.48),.164+i*.163,2.958-i*.301,.009,.004,.274,base)
   B(0,.232,-1.033,6.69,.492,2.31,warm)
   B(0,.221,-2.559,3.774,.506,1.094,base)
   B(0,.899,-2.477,3.197,.899,1.008,warm)
   B(0,1.351,-2.477,3.26,.159,1.104,pale)
 }
 function urn(x){
   B(x,.566,.162,1.802,1.194,1.792,warm)
   B(x,1.129,.162,1.846,.164,1.836,pale)
   B(x,1.34,.162,1.462,.266,1.463,base)
   if(!near){lath(x,1.468,.162,[[.32,0],[.811,.814],[.816,1.325],[.016,1.783]],warm,7);return}
   lath(x,1.468,.162,[[.453,0],[.463,.071],[.284,.17],[.26,.24],[.561,.362],[.807,.756],
     [.813,.882],[.881,.906],[.786,.96],[.793,1.337],[.848,1.393],[.689,1.531],[.49,1.671],[.113,1.752],[.01,1.763]],pale,near?18:10)
   if(near){
     lath(x,3.171,.162,[[.133,0],[.165,.067],[.077,.143],[.146,.249],[.071,.362],[.002,.386]],base,9)
     for(let i=0;i<12;i++){
       const a=i*tau/12
       patch(2,1,(u,v)=>[x+.81*sin(a+(u-.5)*.521),2.424+.386*v,.162+.81*cos(a+(u-.5)*.521)],pale,[6,347,146,154])
     }
     for(let i=0;i<16;i++){
       const a=i*tau/16
       R(x+.51*sin(a),1.815,.162+.51*cos(a),x+.785*sin(a),2.213,.162+.785*cos(a),.049,warm,4)
     }
   }
 }
 function column(x,z,rear){
   const r=rear?.295:.347,h=rear?5.64:5.922
   B(x,.623,z,.956,1.312,.961,warm)
   B(x,.111,z,1.089,.226,1.075,base)
   B(x,1.33,z,.985,.165,.991,pale)
   if(near)lath(x,0,z,[[r*1.34,1.402],[r*1.33,1.458],[r*1.191,1.499],[r*1.16,1.563],
     [r,1.62],[r*.893,h-.347],[r*.976,h-.322],[r*.971,h-.159],[r*1.217,h-.072],[r*1.288,h]],ivory,14)
   else R(x,1.407,z,x,h,z,r,ivory,7)
   B(x,h+.082,z,r*2.872,.17,r*2.872,pale)
   if(near)for(let j=0;j<3;j++)patch(6,1,(u,v)=>{
     const a=(j+u)*tau/3
     return [x+.999*r*sin(a),h-.321+.161*v,z+.999*r*cos(a)]
   },pale,[3,771,505,71])
 }
 function wings(){
   for(const s of side){
     urn(6.44*s)
     B(4.543*s,.206,.094,2.212,.441,.913,warm)
     B(4.547*s,1.213,.094,2.199,.191,1.043,pale)
     for(let j=0;j<6;j++){
       const x=s*(3.604+j*.364)
       if(near)lath(x,.425,.094,[[.144,0],[.139,.06],[.071,.149],[.114,.424],[.073,.602],[.149,.697]],pale,6)
       else B(x,.798,.094,.142,.727,.164,warm)
     }
     const x=s*2.711
     B(x,.702,-.651,1.865,1.414,3.025,warm)
     B(x,.095,-.654,1.925,.212,3.081,base)
     B(x,1.409,-.654,1.926,.157,3.09,pale)
     B(x,3.979,-.622,1.713,5.01,2.748,warm)
     B(x,6.374,-.517,1.838,.92,2.812,pale)
     B(x,6.817,-.485,1.943,.191,3.027,ivory)
     B(s*2.177,3.735,.732,.673,4.555,.639,pale)
     B(s*2.177,5.963,.732,.735,.192,.722,ivory)
     B(s*3.006,6.347,.835,.856,.596,.83,pale)
     if(near){
       print(s*3.006,6.335,1.26,.761,.524,[3,851,306,63])
       for(let j=0;j<4;j++)B(s*(2.707+j*.204),6.345,1.275,.101,.452,.08,warm)
       print(s*2.177,5.824,1.065,.646,.119,[2,771,508,67])
     }
     column(s*3.006,1.028,false)
     column(s*.997,-2.393,true)
   }
 }
 function roof(){
   const z=-.082,Y=6.048,N=near?36:18
   // The opening is through to the stacks, with just two rear shafts.
   // Layers follow the same arch so the soffit meets both spring blocks.
   function sweep(list,c){
     for(let j=1;j<list.length;j++){
       const [r,d]=list[j-1],[R,D]=list[j]
       patch(N,1,(u,v)=>{
         const a=u*pi,rho=r+(R-r)*v
         return [rho*cos(a),Y+rho*sin(a),d+(D-d)*v]
       },Array.isArray(c)?c[j-1]:c,null,true)
     }
   }
   sweep([[2.104,z],[1.841,z],[1.841,1.064],[2.185,1.064],[2.24,1.21],
     [2.656,1.32],[2.789,1.379],[2.914,1.315],[2.927,.18],[2.989,.18]],
     [warm,base,pale,shadow,warm,ivory,pale,warm,ivory])
   if(near){
     sweep([[2.139,1.071],[2.185,1.193],[2.215,1.199],[2.249,1.232],[2.291,1.247]],ivory)
     sweep([[2.656,1.323],[2.661,1.417],[2.72,1.43],[2.758,1.384]],0xd3cfc5)
     for(let j=0;j<21;j++){
       patch(2,1,(u,v)=>{
          const a=(u+j)*pi/21,r=2.322+.319*v
          return [r*cos(a),Y+r*sin(a),1.267+.071*v]
       },pale,[4+(j%2)*256,519,248,241],true)
     }
     for(let i=0;i<9;i++)patch(4,1,(u,v)=>{
       const a=(i+u)*pi/9,r=2.061+.096*v
       return [r*cos(a),Y+r*sin(a),1.093]
     },pale,[3,853,505,66],true)
     for(let j=1;j<13;j++){
       const a=pi*j/13
       B(1.993*cos(a),Y+1.993*sin(a),1.071,.292,.011,.017,base,0,0,a)
     }
   }
   // From front, span the upper spandrels with matching stone cornice.
   patch(N,1,(u,v)=>{
     const a=u*pi
     return [2.927*cos(a),Y+(v?2.973:2.927*sin(a)),.172]
   },warm,null,true)
   for(let s of side){
     B(s*3.103,7.758,-.304,.369,2.481,.941,warm)
     B(s*2.959,7.792,.196,.642,2.317,.181,pale)
     B(s*3.025,8.998,-.348,.857,.144,1.305,pale)
     if(near)print(s*3.035,7.873,.303,.409,1.925,[162,344,85,151])
   }
   B(0,9.077,-.524,6.821,.134,1.765,ivory)
   B(0,8.964,-.415,6.593,.104,1.445,base)
   B(0,8.537,-.378,5.906,.816,.923,warm)
   // The rim projects on both sides of the drum. Partial disks close
   // the top so the mortared shell is solid when seen from above.
   function band(r,y,R,h,c){
     patch(N,1,(u,v)=>{
       const a=(u-.5)*pi,q=r+(R-r)*v
       return [q*sin(a),y+(h-y)*v,z-q*cos(a)]
     },c,null,true)
   }
   band(2.055,Y,2.061,5.788,warm)
   band(2.061,5.788,2.938,5.788,base)
   band(2.938,5.788,2.938,Y,pale)
   band(2.938,Y,3.002,6.168,base)
   band(3.002,6.168,2.943,6.668,pale)
   band(2.943,6.668,3.055,6.813,ivory)
   band(3.055,6.813,2.945,6.963,base)
   // Sloping exterior and lantern cap.
   patch(N,6,(u,v)=>{
     const a=(u-.5)*pi,b=v*pi*.5
     return [2.953*cos(b)*sin(a),6.951+2.094*sin(b),z-2.953*cos(b)*cos(a)]
   },warm,null,true)
   for(const s of side)B(s*2.299,7.895,-.191,1.23,1.951,.391,base)
   // Avoid a second dome mesh. One tessellated inner lining carries the
   // coffers, with a moulded band supporting it and a rosette at the apex.
   const wedges=near?11:9
   const shellPoint=(u,v)=>{
     const a=(u-.5)*pi,b=v*pi*.5
     return [2.106*cos(b)*sin(a),Y+2.073*sin(b),z-2.106*cos(b)*cos(a)]
   }
   for(let j=0;j<wedges;j++){
     patch(near?3:2,near?6:3,(u,v)=>shellPoint((j+u)/wedges,.106+.728*v),base,
       near?[517+(j%2)*256,4,246,501]:null)
     patch(near?3:2,1,(u,v)=>shellPoint((j+u)/wedges,.106*v),warm,
       near?[264,349,241,151]:null)
   }
   patch(N,2,(u,v)=>shellPoint(u,.834+.166*v),warm)
   if(near){
     band(2.087,Y+.05,2.035,Y+.069,pale)
     band(2.035,Y+.069,2.049,Y+.122,base)
     band(2.049,Y+.122,2.077,Y+.133,ivory)
     patch(24,1,(u,v)=>{
       const a=(u-.5)*pi
       return [.562*v*sin(a),8.045,z-.562*v*cos(a)]
     },pale,[516,517,504,498])
   }
 }
 function plinth(){
   if(!near){
     B(0,.938,.3,3.389,.913,3.002,base)
     B(0,2.184,.158,2.159,1.665,2.132,ivory)
     return
   }
   // The face of the stone is slightly curved. Each letter follows it.
   const panel=(w,h,y,radius,z,c,tile)=>{
     patch(12,1,(u,v)=>{
       const x=(u-.5)*w
       return [x,y+v*h,z-x*x/radius]
     },c,tile)
   }
   B(0,.934,.149,3.181,.909,2.563,base)
   lath(0,.489,.369,[[1.702,0],[1.713,.072],[1.685,.306],[1.617,.363],[1.588,.801],[1.611,.864],[1.569,.896]],warm,20)
   for(let t of side){
     B(t*1.494,.931,.649,.515,.899,2.009,pale)
     if(near)print(t*1.494,1.09,1.665,.473,.459,[5,347,149,154])
   }
   if(near)for(let i=-5;i<=5;i++){
     const a=i*.42*.5
     G(1.588*sin(a),.489,.369+1.588*cos(a),a,()=>{
       print(0,.581,.012,i%2?.229:.444,.432,i%2?[157,344,87,162]:[5,348,147,151])
     })
   }
   B(0,1.591,.162,2.351,.439,2.318,pale)
   B(0,1.799,.162,2.161,.168,2.119,ivory)
   B(0,2.395,.165,1.861,1.091,1.917,pale)
   B(0,2.952,.165,1.939,.132,1.989,ivory)
   panel(1.711,1.04,1.874,4.92,1.271,pale,near?[4,4,503,326]:null)
   for(let s of side){
     B(s*.854,2.391,1.084,.124,1.047,.214,ivory)
     B(s*1.093,1.601,1.089,.214,.404,.509,warm)
   }
 }
 function figure(){
   // The seated bronze is six feet high, with the book across his knees,
   // his right hand over the scrolled arm and a foot below the falling folds.
   B(0,.064,0,1.349,.129,1.513,br)
   B(0,.075,.743,1.207,.111,.124,patina)
   B(0,.748,-.506,.782,.947,.133,br)
   B(0,.473,-.088,.891,.11,.846,black)
   const rows=(levels,col,n=rich?14:10)=>{
     patch(n,levels.length-1,(u,v)=>{
       const [y,x,z,w,d]=levels[Math.round(v*(levels.length-1))]
       return [x+w*sin(tau*u),y,z+d*cos(tau*u)]
     },col)
   }
   // Back, coat and shoulders.
   rows([[.342,0,-.178,.325,.221],[.601,0,-.222,.369,.267],
     [.887,0,-.214,.304,.248],[1.097,0,-.199,.339,.255],
     [1.274,0,-.195,.393,.233],[1.354,.008,-.192,.25,.192],
     [1.388,.012,-.171,.151,.144]],br)
   // A single flowing surface over both knees, with folds drawn back
   // toward the chair at the hem. The two knees sit at different heights.
   const skirt=(u,v)=>{
     const t=2*u-1,a=t*pi*.618,knee=Math.exp(-38*(Math.abs(t)-.347)**2)
     const pleat=.043*sin(22*t-4*v+.67*sin(7*v))+.028*cos(13*t+v*8.)
     const lift=.233*Math.exp(-24*(t-.412)**2)*(1-v)**4
     const x=(.594-.167*v)*sin(a),y=.119+.621*v+.081*knee*v*v+lift+.077*t*v
     const z=-.236+.92*cos(a)-.127*v+pleat*(1-.48*v)+.115*knee+.083*sin(t*4.+v*2.32)*(1-v)
     return [x,y,z]
   }
   patch(rich?30:18,rich?10:6,skirt,patina)
   patch(rich?30:18,3,(u,v)=>{
     const [x,y,z]=skirt(u,1)
     return [x,y+.061*v-.031*sin(v*pi),z+(-.371-z)*v]
   },br)
   patch(18,1,(u,v)=>{
     const [x,y,z]=skirt(u,0)
     return [x,.113+(y-.113)*v,z-.094*(1-v)]
   },black)
   ball(-.199,.147,.623,.119,.091,.152,polish)
   if(!near){
     ball(.012,1.563,-.155,.171,.239,.168,patina)
     for(let s of side)R(s*.283,1.232,-.173,s*.476,.902,.24,.113,br,5)
     return
   }
   // Rolled arms, Greek chair and bronze shoes.
   for(const s of side){
     const x=.444*s
     R(x,.187,-.47,s*.382,1.284,-.546,.043,patina,5)
     R(x,.12,.292,x,.431,.142,.057,black,5)
     for(let i=0;i<4;i++){
       const a=i*.373,b=(i+1)*.373
       R(x,.977-.511*cos(a),-.059+.431*sin(a),x,.977-.511*cos(b),-.059+.431*sin(b),.054,br,6)
     }
     R(.371*s,.964,.379,.541*s,.964,.379,.073,patina,8)
     for(let j=0;j<2;j++)R(s*(.511+.044*j),.964,.379,s*(.528+.044*j),.964,.379,.087,br,9)
     // Sleeves taper from shoulders to elbows, then to cuffs.
     const left=s===1
     ball(.346*s,1.186,-.169,.121,.167,.157,patina)
     R(.328*s,1.253,-.189,.457*s,.938,-.042,.115,br,8)
     ball(.457*s,.936,-.04,.111,.107,.123,br)
     const h=left?.928:1.037
     R(.454*s,.936,-.042,left?.241:-.43,h,.276,.087,patina,8)
     R(left?.281:-.431,h-.017,.237,left?.227:-.432,h,.301,.095,br,8)
     ball(left?.18:-.435,h-.007,.343,.089,.046,.105,polish)
     for(let i=0;i<4;i++){
       const x=(left?.152:-.488)+i*.032
       R(x,h-.006,.393,x-.031*s,h-(left?.039:.095),.457-.006*i,.017,patina,5)
     }
     // High standing collar, coat lapels and vest.
     patch(1,3,(u,v)=>{
       const [x,y,z,w]=[[.106,.826,.121,.025],[.177,1.144,.061,.058],
         [.116,1.253,.055,.114],[.103,1.379,-.091,.025]][Math.round(v*3)]
       return [s*(x+(u-.5)*w),y,z-.063*u]
     },polish,null,s<0)
     ball(.061*s,1.324,.042,.088,.042,.068,black)
   }
   for(let j=0;j<4;j++)ball(0,.924+.083*j,.071,.016,.02,.021,polish)
   // Open leaves in bronze rest on the lap.
   for(let j=0;j<3;j++){
     patch(6,1,(u,v)=>{
       const t=2*u-1
       return [.363*t,.841+.061*Math.abs(t)+.041*v+j*.009,.478-.368*v]
     },j===1?black:polish)
   }
   rows([[1.288,0,-.164,.109,.085],[1.495,0,-.137,.093,.121]],br,9)
   // Sloped temples, pronounced brow, moustache and swept beard.
   G(.004,1.589,-.112,.044,()=>{
     rows([[-.136,0,.014,.085,.103],[-.063,0,.0,.139,.152],[.034,0,0,.149,.158],
       [.104,0,-.009,.135,.148],[.169,0,-.02,.121,.132],
       [.207,0,-.029,.085,.089],[.222,0,-.032,.036,.033],[.226,0,-.032,.002,.002]],patina)
     for(let s of side){
       ball(.144*s,.015,-.006,.033,.058,.038,patina)
       ball(.149*s,.071,-.051,.029,.046,.062,black)
       ball(.058*s,.051,.143,.046,.018,.022,black)
       R(.015*s,.064,.166,.102*s,.079,.113,.019,polish,5)
       ball(.048*s,.048,.162,.02,.009,.009,patina)
       R(.015*s,-.033,.183,.082*s,-.061,.146,.018,br,5)
     }
     R(.0,.071,.139,0,-.009,.189,.027,polish,6)
     ball(0,-.016,.171,.042,.025,.031,patina)
     ball(0,-.07,.151,.049,.016,.028,polish)
     for(let j=-3;j<=3;j++){
       const a=j*.392
       R(.129*sin(a),-.043,.142*cos(a),.081*sin(a),-.181+.041*Math.abs(sin(a)),.151*cos(a),.037,br,5)
       if(rich)ball(.089*sin(a),-.154,.178*cos(a),.026,.064,.026,patina)
     }
   })
 }
 if(far){
   // At skyline range the wide stepped silhouette, open arch and bronze
   // remain distinct. Keep the whole landmark in the shared trim batch.
   B(0,.241,.113,7.271,.497,5.931,warm)
   B(0,1.726,.118,2.037,2.531,2.177,pale)
   B(0,3.773,.202,.925,1.562,.988,br)
   B(0,4.611,.09,.364,.483,.33,br)
   for(const s of side){
     B(s*2.778,3.36,-.461,1.894,6.765,2.959,pale)
     B(s*5.487,.615,.133,3.828,1.257,1.312,warm)
     lath(s*6.44,1.229,.177,[[.32,0],[.807,1.037],[.801,1.617],[.02,2.019]],warm,6)
   }
   B(0,8.582,-.347,6.681,1.124,1.727,warm)
   B(0,6.617,-1.984,4.877,1.934,1.631,base)
   patch(10,1,(u,v)=>[1.89*cos(u*pi),v?8.052:6.0+1.892*sin(u*pi),1.126],pale,null,true)
   patch(10,1,(u,v)=>[1.89*cos(u*pi),6.0+1.892*sin(u*pi),1.126-2.42*v],base)
   return
 }
 const phases=k.phases||((...parts)=>parts.forEach(fn=>fn()))
 phases(function portico(){podium();wings()},roof,
   function statueBase(){plinth();G(0,3.018,.207,0,figure)})
}
window.BryantMonument={build}
})()
