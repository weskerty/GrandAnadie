// Grand Central Terminal · Suburban / Dining Concourse. Metres in the
// terminal frame. The concourse is just beneath the Main Concourse.
// The descending Oyster Bar passage reaches this floor at z = 3.34.
;(()=>{
 const floor=-5.244, head=4.72, north=-25.94, south=3.34, end=39.81, C=-9.41
 const tracks=Array.from({length:9},(_,i)=>[(i-4)*8.684,117-i*2])
 const side=[-1,1],sites=[],seats=[],pillars=[],kiosks=[],walls=[]
 const square=(x,z,w,d)=>walls.push([x-w/2,z-d/2,x+w/2,z+d/2])
 for(const s of side){
   for(const z of [-16.18,-2.64])for(const u of [6.72,17.63,28.54,38.66]){
     const x=u*s
     pillars.push([x,z]);square(x,z,1.878,1.89)
   }
   kiosks.push([s*12.21,C,s>0?'TARTINERY':'LUKE’S LOBSTER'])
   for(const u of [18.4,22.42,26.44,30.46,34.48]){
     for(const z of [-13.46,C,-5.36]){
       const x=u*s
       seats.push([x,z]);square(x,z,2.49,1.758)
     }
   }
 }
 // Shops sit around the southern and east perimeters, with a clear line
 // of approach between the Oyster Bar incline and the information column.
 for(const [x,w,name,colour] of [
   [-34.28,8.314,'CHIRPING CHICKEN','#8c3920'],[-25.591,8.444,'CENTRAL MARKET','#38332c'],
   [-16.889,8.444,'DOUGHNUT PLANT','#594237'],[-8.216,8.267,'JOE COFFEE','#2b5590'],
   [11.484,14.634,'SHAKE SHACK','#292b23'],[22.098,6.258,'DIRTY TACO','#16676a'],
   [28.785,6.574,'MAGNOLIA BAKERY','#648e85'],[35.447,6.342,'PROVA PIZZABAR','#8b2d23']
 ]){
   sites.push([x,w,name,colour]);square(x,2.447,w+.66,2.849)
 }
 for(const [x] of tracks)for(const t of side)square(x+3.24*t,-23.85,2.368,4.75)
 square(0,C+2.431,1.497,.82)
 function walk(x,z){
   if(Math.abs(x)<end&&z>north&&z<=south)return floor
 }
 function block(x,z){
   const u=Math.abs(x),v=Math.abs(z-C)
   if(u>end-.374||z<=north+.435||z>=south+.012)return true
   if(u<2.464&&v<2.464&&u+v<3.523)return true
   if(z< -21.38&&(u>36.706||z< -25.05))return true
   if(z>1.063&&u>3.356)return true
   if(u>37.143&&z>-14.026&&z< -4.784)return true
   const a=Math.abs(u-12.21)
   if(a<3.831&&v<4.476&&a+v<6.75)return true
   for(const o of walls)if(x>o[0]&&z>o[1]&&x<o[2]&&z<o[3])return true
   return false
 }
 function build(k,H,common){
   const {T,group}=k,{box,face,add,mesh,pose,rod,dot,material,trim,glowing,ivory,lamp}=H
   const {marble,oak,porcelain,glass}=common
   const pi=Math.PI,tau=pi*2,{cos,sin,sqrt,abs}=Math,phase=k.phases||(f=>f())
   const pearl=0xf1dfbf,pale=0xfff4dc,buff=0xcab494,base=0x967f66,umber=0x695443,
     black=0x1b2024,iron=0x444639,bronze=0xb6874d,gold=0xd5ac69,walnut=0x7a3426,deep=0x49251a
   const skylight=new T.Color(1.04,1.221,1.214)
   const cache=k.shared.gctDining||={}
   const ground=material('diningTerrazzo',`
     vec2 u=gctP.xz;
     float dz=abs(u.y+9.41);
     float tileNoise=gctNse(u*88.71);
     float coarse=gctNse(u*1.34);
     float band=1.-smoothstep(.131,.153,abs(ax-6.113));
     band=max(band,1.-smoothstep(.118,.136,abs(ax-6.543)));
     band=max(band,1.-smoothstep(.142,.166,abs(dz-7.312)));
     float ring=max(max(ax,dz),.7071*(ax+dz));
     band=max(band,1.-smoothstep(.042,.063,abs(ring-3.23)));
     vec2 uv=u*.812;
     float seam=min(abs(fract(uv.x+.5)-.5),abs(fract(uv.y+.5)-.5));
     float grain=.837+.104*tileNoise+.077*coarse+.043*gctHash(floor(uv));
     grain*=1.-.147*(1.-smoothstep(.0,.006,seam));
     vec3 pigment=mix(vec3(.729,.616,.477),vec3(.214,.154,.108),band);
     vec3 light=vec3(.475,.368,.283);
     float halfBay=mod(u.x+1.272,2.544)-1.272;
     float crossRow=mod(u.y+1.825,3.65)-1.825;
     float can=radial(vec2(halfBay*.92,crossRow*.91));
     light+=vec3(.133,.117,.089)*can;
     float bistro=radial(vec2((ax-12.2)*.31,dz*.34));
     light+=vec3(.32,.283,.221)*bistro;
     vec2 gates=vec2(mod(u.x+4.342,8.684)-4.342,u.y+23.145);
     float portal=radial(gates*vec2(.58,.46));
     light+=vec3(.123,.201,.215)*portal;
     float o=max(abs(ax-12.21)-2.85,dz-3.71);
     float walkShade=smoothstep(.08,.87,min(o,min(ring-2.12,1.335-u.y)));
     walkShade=max(walkShade,(1.-smoothstep(3.26,3.97,ax))*step(.26,u.y));
     float rib=min(min(abs(ax-6.72),abs(ax-17.63)),min(abs(ax-28.54),abs(ax-38.66)));
     float edge=length(max(vec2(rib,abs(dz-6.77))-.671,vec2(0.)));
     float tables=length(vec2(mod(ax-16.39,4.02)-2.01,mod(dz+2.025,4.05)-2.025));
     float chairs=smoothstep(16.85,17.16,ax)*(1.-smoothstep(5.14,5.584,dz));
     float occ=(.46+.54*walkShade)*(.31+.69*smoothstep(.01,1.01,edge));
     occ*=1.-.665*chairs*(1.-smoothstep(.456,1.61,tables));
     vec3 r=reflected+vec3(tileNoise-coarse,coarse-.5,tileNoise-.5)*.016;
     vec2 spot=u+r.xz*(4.271/max(.052,r.y));
     vec2 delta=vec2(mod(spot.x+1.272,2.544)-1.272,mod(spot.y+1.825,3.65)-1.825);
     vec2 axis=normalize(r.xz+vec2(.00001));
     vec2 dv=vec2(dot(vec2(-axis.y,axis.x),delta),dot(axis,delta));
     float glint=radial(dv*vec2(8.54,2.52));
     float streak=radial(dv*vec2(3.62,1.03));
     float sideView=smoothstep(.098,.283,r.y)*smoothstep(.01,.41,1.-abs(eyeRay.y));
     vec2 distantSpot=u+r.xz*(min(.2,sign(r.z))*17.-u.y)/(r.z+.00001);
     float reflectPlace=radial(vec2(mod(distantSpot.x+4.342,8.684)-4.342,distantSpot.y+17.)*.68);
     float gateGlow=radial(vec2(gates.x*.92,(u.y+20.)*.42));
     vec3 shine=vec3(1.,.843,.636)*(glint*.443+.09*streak);
     shine+=vec3(.17,.225,.249)*reflectPlace*gateGlow;
     outgoingLight=grain*(pigment*light+shine*sideView)*occ;
   `)
   const wall=material('diningMarble',`
     vec2 X=abs(N.x)>.714?gctP.zy:abs(N.y)>.714?gctP.xz:gctP.xy;
     float n=gctNse(X*3.1),fine=gctNse(X*37.);
     float vein=1.-smoothstep(.011,.061,abs(gctNse(X*vec2(.91,.61)+n*.123+fine*.014)-.33));
     vec2 joint=X*vec2(.84,1.554);
     vec2 gap=abs(fract(joint+.5)-.5);
     float seam=1.-smoothstep(.003,.009,min(gap.x,gap.y));
     float high=gctP.y+5.244;
     float rib=abs(mod(gctP.x+1.272,2.544)-1.272);
     float coffer=1.-smoothstep(.78,1.27,rib);
     float fall=radial(vec2(rib*1.64,(mod(gctP.z+1.825,3.65)-1.825)*1.64));
     vec3 light=vec3(.47,.356,.294)*(.917+N.y*.22+N.z*.05);
     light*=1.-.31*(1.-coffer)*smoothstep(3.78,4.66,high);
     light+=vec3(1.217,.867,.547)*fall*smoothstep(2.,4.68,high);
     float bottom=.58+.42*smoothstep(-.07,.77,high);
     float gloss=.764+.147*n+.092*gctHash(floor(joint))+.136*fine-.096*vein-.193*seam;
     outgoingLight*=light*gloss*bottom;
     vec3 r=reflected+vec3(n-.5,fine-.5,vein)*.019;
     vec2 h=gctP.xz+r.xz*max(.065,(4.28-high)/max(r.y,.075));
     float reflection=radial(vec2(mod(h.x+1.272,2.544)-1.272,mod(h.y+1.825,3.65)-1.825)*3.71);
     outgoingLight+=vec3(1.,.84,.668)*reflection*.137*bottom*smoothstep(.02,.32,r.y);
   `)
   // Balanced atlas shelf classes. Every clock, board and carved insert
   // has a single immutable rect even when a new tile re-enters the LOD.
   const W=1536,D=768
   let atlas=cache.atlas
   if(!atlas){
     let g
     const map=k.tex(W,D,c=>g=c,true),mat=new T.MeshBasicMaterial({map,alphaTest:.31})
     mat.userData.noShadow=true
     atlas=cache.atlas={g,mat,cells:new Map(),shelves:[],row:2}
   }
   function rect(id,w,h,draw){
     let q=atlas.cells.get(id)
     if(q)return q
     let s=atlas.shelves.find(s=>s.h===h&&s.x+w<W-2)
     if(!s){
       s={x:2,y:atlas.row,h};atlas.shelves.push(s);atlas.row+=h+4
       if(atlas.row>D)throw Error('Dining atlas full at '+id)
     }
     const x=s.x,y=s.y,c=atlas.g
     c.save();c.translate(x,y);c.beginPath();c.rect(-1,-1,w+2,h+2);c.clip();draw(c,w,h);c.restore()
     s.x+=w+4
     q={x,y,w,h};atlas.cells.set(id,q);atlas.mat.map.needsUpdate=true
     return q
   }
   function picture(q,x,y,z,w,h,ry=0,rx=0){
     if(!q.plane){
       const g=q.plane=new T.PlaneGeometry(),uv=g.attributes.uv
       for(let i=0;i<4;i++)uv.setXY(i,(q.x+q.w*uv.getX(i))/W,1-(q.y+q.h*(1-uv.getY(i)))/D)
     }
     k.add(q.plane,atlas.mat,pose(x,y,z,w,h,1,ry,rx,0))
   }
   function sign(text,paper='#242221',ink='#f2e3bd',wide=208){
     return rect(text,wide,36,(c,W,H)=>{
       c.fillStyle=paper;c.fillRect(-1,-1,W+2,H+2);c.fillStyle=ink
       c.textAlign='center';c.textBaseline='middle';c.font=text.startsWith('TRACK')?'bold 23px Arial':'bold 23px Georgia'
       c.fillText(text,W/2,H/2+1,W-11)
     })
   }
   function faces(x,y,z,a,seat=0,role='diner'){
     if(!k.parent?.userData||!k.frame)return
     const m=k.frame().elements,people=k.parent.userData.diners??=[]
     people.push([m[12]+x*m[0]+z*m[8],m[14]+x*m[2]+z*m[10],a+Math.atan2(m[8],m[10]),m[13]+y,
       seat,!!seat,.11*sin(z+a),true,role])
   }

   function crest(){
     return rect('bronze grille',178,172,(c,w,h)=>{
       c.fillStyle='#2c231d';c.fillRect(-1,-1,w+2,h+2)
       for(let j=-7;j<14;j++){
         c.strokeStyle='#7f694f';c.lineWidth=1.61;c.beginPath()
         c.moveTo(j*21,-1);c.lineTo(j*21+181,h);c.moveTo(j*21+181,-1);c.lineTo(j*21,h);c.stroke()
       }
       for(let y=26;y<h-18;y+=41)for(let x=25;x<w-17;x+=42){
         c.fillStyle='#3c2c23';c.strokeStyle='#ae8c61';c.lineWidth=2.05
         c.beginPath();c.arc(x,y,12,0,tau);c.fill();c.stroke()
         for(let j=0;j<5;j++){
           c.fillStyle='#856840';c.beginPath();c.arc(x+6*cos(j*tau/5),y+6*sin(j*tau/5),3.7,0,tau);c.fill()
         }
       }
       c.strokeStyle='#ac8553';c.strokeRect(3,3,w-6,h-6)
     })
   }
   function ornament(){
     return rect('pier scroll',296,64,(c,w,h)=>{
       const tone=c.createLinearGradient(0,0,0,h)
       tone.addColorStop(0,'#836746');tone.addColorStop(.12,'#c4ab84');tone.addColorStop(.3,'#877459')
       tone.addColorStop(.7,'#b99b74');tone.addColorStop(.84,'#cfb594');tone.addColorStop(.98,'#725e48')
       c.fillStyle=tone;c.fillRect(-1,-1,w+2,h+2);c.fillStyle='#876e55'
       for(let i=0;i<6;i++){
         const x=(i+.5)*w/6,y=h*.506
         c.strokeStyle='#715536';c.lineWidth=4.2;c.beginPath();c.ellipse(x,y,18,14,0,0,tau);c.stroke()
         for(let j=0;j<8;j++){
           c.beginPath();c.fillStyle=j<4?'#e0c9a0':'#ac8d64'
           c.ellipse(x+11*cos(j*pi/4),y+9*sin(j*pi/4),6.31,3.61,j*pi/4,0,tau);c.fill()
         }
         c.beginPath();c.arc(x,y,4.147,0,tau);c.fillStyle='#f6e7be';c.fill()
       }
     })
   }
   function departures(side){
     return rect('departures'+side,223,172,(c,w,h)=>{
       c.fillStyle='#080f14';c.fillRect(-1,-1,w+2,h+2)
       c.fillStyle='#fbf4de';c.textAlign='center';c.font='bold 17px Georgia';c.fillText('DEPARTURES',w/2,22)
       c.textAlign='left';c.font='bold 10px Arial'
       const towns=side?['New Haven','Stamford','New Canaan','Mt Vernon East']:['Croton-Harmon','White Plains','Poughkeepsie','Southeast']
       for(let i=0;i<10;i++){
         const y=31+12*i
         c.fillStyle=(i>6)!==side?'#11679a':'#9c3542';c.fillRect(5,y,w-10,11)
         c.fillStyle='#e4eff4';c.fillText('10:'+(13+i*4),9,y+9)
         c.fillText(towns[i%4],55,y+9);c.fillText(String(100+((i*3+(side?5:0))%17)),139,y+9)
         c.fillStyle=i<2?'#91ffbc':'#ebfdfe';c.fillText(i<2?'BOARD':'ON TIME',168,y+9)
       }
       c.fillStyle='#e4f6fb';c.fillRect(5,153,w-10,12);c.fillStyle='#193e55';c.fillText('REGIONAL RAILROAD',55,162)
     })
   }
   function clock(){
     return rect('clock',172,172,(c,w,h)=>{
       c.translate(w/2,h/2)
       for(const [r,c0] of [[84,'#4f341d'],[81,'#b48746'],[77,'#442e1b'],[73,'#ffe6b1']]){
         c.fillStyle=c0;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
       }
       c.fillStyle='#382515';c.textAlign='center';c.textBaseline='middle'
       for(let i=0;i<60;i++){
         const a=i*pi/30
         c.save();c.rotate(a);c.fillRect(-1.21,-71,2.42,i%5===0?7:4.18);c.restore()
         if(i%5===0){c.font='bold 18px Georgia';c.fillText(String(i/5||12),53*sin(a),-53*cos(a))}
       }
       for(const [a,w,L] of [[-.889,6,41],[.936,4,61]]){
         c.save();c.rotate(a);c.fillRect(-w/2,-L,w,L+13);c.restore()
       }
       c.beginPath();c.arc(0,0,6,0,tau);c.fill()
     })
   }
   function directory(){
     return rect('route map',133,172,(c,w,h)=>{
       c.fillStyle='#f1e7d3';c.fillRect(-1,-1,w+2,h+2)
       c.fillStyle='#51402f';c.font='bold 10px Georgia';c.textAlign='center'
       c.fillText('GRAND CENTRAL',w/2,13)
       c.fillStyle='#cdbfaa';c.fillRect(7,24,w-14,54);c.fillRect(7,94,w-14,42)
       for(let j=0;j<8;j++){
         c.fillStyle=j%2?'#e8e0d2':'#19785d';c.fillRect(12+j*14,27,10,19)
         c.fillStyle='#47627e';c.fillRect(12+j*14,49,10,11);c.fillRect(12+j*14,97,11,18)
         c.fillStyle='#6a4f40';c.fillRect(12+j*14,63,10,9);c.fillRect(12+j*14,117,11,14)
       }
       c.fillStyle='#fff5e5';c.fillRect(46,38,41,33);c.fillRect(55,101,23,24)
       c.fillStyle='#62452e';c.font='bold 8px Arial';c.fillText('MAIN CONCOURSE',w/2,89)
       c.fillText('DINING CONCOURSE',w/2,146)
       c.fillStyle='#a4271b';c.beginPath();c.arc(w/2,112,4,0,tau);c.fill()
     })
   }
   function information(){
     for(let i=0;i<8;i++)group(0,0,C,i*pi/4,()=>{
       const h=2.101
       box(0,2.207,h-.159,1.773,4.423,.301,pearl,wall)
       box(0,.519,h-.017,1.786,1.048,.064,pearl,wall)
       box(0,.117,h+.041,1.842,.194,.092,buff,wall)
       box(0,3.067,h+.019,1.359,.608,.117,buff,wall)
       picture(crest(),0,3.077,h+.087,1.243,.526)
       if(i%2===0)picture(clock(),0,3.077,h+.111,.494,.494)
       for(const s of side){
         box(s*.671,1.371,h+.013,.083,2.813,.155,pale,wall)
         box(s*.623,1.871,h+.077,.036,1.658,.052,bronze,trim)
       }
       if(i%4===0){
         box(0,1.299,h+.021,1.228,2.612,.071,bronze,trim)
         box(0,1.38,h+.079,1.133,2.196,.036,0x615749,trim)
         for(const x of [-.398,-.163,.121,.397])box(x,1.393,h+.102,.033,2.198,.037,gold,trim)
         box(0,2.024,h+.122,1.131,.038,.034,gold,trim)
         picture(sign('INFORMATION','#c8ae8b','#352517',214),0,2.711,h+.093,1.221,.213)
       }else{
         box(0,1.916,h+.033,1.163,1.648,.097,bronze,trim)
         box(0,2.422,h+.089,1.076,.494,.027,0xe7e3d9,glowing)
         for(let j=-2;j<3;j++)box(j*.201,2.424,h+.131,.029,.519,.045,bronze,trim)
         box(0,2.451,h+.13,1.085,.026,.046,bronze,trim)
         box(0,1.613,h+.082,1.084,.827,.041,black,trim)
         picture(departures(i<4),0,1.609,h+.115,.991,.762)
         box(0,1.072,h+.128,1.345,.121,.291,pearl,wall)
       }
       for(const [y,z,a,b,c] of [[3.59,.047,1.849,.135,buff],[3.722,.103,1.896,.114,pearl],
         [3.887,.174,1.945,.225,buff],[4.112,.292,2.068,.204,pale],[4.369,.493,2.19,.331,pearl]]){
         box(0,y,h+z*.5-.042,a,b,z+.037,c,wall)
       }
       picture(ornament(),0,3.887,h+.161,1.887,.192)
     })
     box(0,.926,C+2.506,1.017,1.863,.276,black,trim)
     box(0,.073,C+2.517,1.155,.158,.619,bronze,trim)
     picture(directory(),0,.897,C+2.66,.831,1.265)
     picture(sign('TERMINAL MAP','#154839','#f9f1d6'),0,1.683,C+2.668,.838,.173)
   }
   function cornicedPier(x,z){
     box(x,2.253,z,1.323,4.512,1.317,pearl,wall)
     box(x,.176,z,1.489,.331,1.507,buff,wall)
     box(x,.359,z,1.373,.147,1.418,base,wall)
     box(x,2.107,z,1.377,.123,1.396,buff,wall)
     box(x,3.881,z,1.478,.151,1.486,buff,wall)
     box(x,4.068,z,1.751,.239,1.74,pale,wall)
     for(let i=0;i<4;i++)group(x,0,z,i*pi/2,()=>{
       picture(crest(),0,3.104,.681,1.134,1.237)
       picture(ornament(),0,3.932,.757,1.391,.158)
       if(!(i%2)){
         box(0,1.416,.697,.927,1.177,.099,bronze,trim)
         picture(directory(),0,1.42,.764,.834,1.078)
       }
     })
   }
   function shell(){
     box(0,-.089,(north+south)/2,end*2+.051,.178,south-north,pearl,ground)
     box(0,head+.069,(north+south)/2,end*2+.127,.138,south-north+.051,pale,wall)
     box(0,2.413,north-.17,end*2+.515,4.977,.287,pearl,wall)
     for(const s of side){
       box(s*(end+.084),2.441,(north+south)/2,.171,4.954,south-north+.39,pearl,wall)
       box(s*21.903,2.424,south+.13,36.291,5.305,.284,buff,wall)
       box(s*3.807,2.148,south-.289,.326,4.412,.613,pale,wall)
       box(s*3.804,.164,south-.267,.381,.343,.652,base,wall)
       rod(s*3.571,.921,south+.035,s*3.571,.939,south-.684,.041,bronze,trim,6)
       rod(s*3.571,.939,south-.684,s*3.854,.939,south-.684,.041,bronze,trim,6)
       rod(s*3.854,.939,south-.684,s*3.854,.238,south-.684,.042,bronze,trim,6)
     }
     box(0,4.481,south+.007,7.856,.914,.446,pearl,wall)
     box(0,4.093,south-.125,8.171,.177,.493,buff,wall)
     picture(sign('OYSTER BAR   ↑   MAIN CONCOURSE','#322d25','#f4ebcb',324),0,3.999,south-.394,4.284,.365,pi)
     box(0,3.991,south-.285,4.371,.428,.19,bronze,trim)
     for(const z of [-16.18,-2.64]){
       box(0,4.372,z,79.628,.424,.807,pearl,wall)
       box(0,4.177,z,79.666,.128,.948,buff,wall)
     }
   }
   function joists(from,to){
     const shade=rect('fluted opal',155,172,(c,w,h)=>{
       const g=c.createRadialGradient(77,86,2,77,86,71)
       g.addColorStop(0,'#fffbdc');g.addColorStop(.32,'#fff5ae');g.addColorStop(.44,'#fbdf85')
       g.addColorStop(.53,'#fffcef');g.addColorStop(.61,'#7a5432');g.addColorStop(.7,'#b08958')
       g.addColorStop(.79,'#a6835e');g.addColorStop(.91,'#654d32');g.addColorStop(.952,'#dec8a4')
       g.addColorStop(1,'#876841')
       c.fillStyle=g;c.beginPath();c.arc(77,86,71,0,tau);c.fill()
       for(let i=0;i<16;i++){
         c.fillStyle='#49372a';c.beginPath();c.arc(77+59*cos(i*pi/8),86+59*sin(i*pi/8),3,0,tau);c.fill()
       }
     })
     for(let j=from;j<to;j++){
       const x=j*2.544
       if(j!==15){
         box(x+1.272,4.562,-11.28,.332,.387,29.181,pearl,wall)
         box(x+1.272,4.48,-11.28,.415,.102,29.221,buff,wall)
         box(x+1.272,4.382,-11.28,.376,.067,29.186,pale,wall)
       }
       for(let a=-6;a<=0;a++){
         const z=a*3.65
         if(abs(x)<2.423&&abs(z-C)<2.51)continue
         picture(shade,x,4.696,z,.758,.764,0,pi/2)
         rod(x,4.7,z,x,4.625,z,.156,lamp,glowing,5)
       }
     }
   }

   function trackCell(number){
     return sign('TRACK '+number,'#171b1d','#fff1ce',124)
   }
   function trackPortal(x,n){
     group(x,0,-21.681,0,()=>{
       // Travertine portal and ornamental iron tympanum with a lit
       // passage disappearing into a screened train platform.
       const r=1.534,step=pi/16,p=[],idx=[]
       for(let i=0;i<=16;i++){
         const a=i*step
         p.push(r*cos(a),2.306+1.327*sin(a),0,(r+.32)*cos(a),2.306+1.656*sin(a),.09,r*cos(a),2.306+1.327*sin(a),-.49)
         if(i){
           const j=3*i
           idx.push(j-3,j-2,j,j,j-2,j+1,j-3,j,j-1,j-1,j,j+2)
         }
       }
       mesh(p,idx,[],pale,wall)
       box(0,3.861,-.478,8.679,1.76,.463,buff,wall)
       box(0,3.154,-.497,3.328,1.743,.142,iron,trim)
       const vent=rect('fanlight',269,172,(c,w,h)=>{
         c.fillStyle='#503e2e';c.fillRect(-1,-1,w+2,h+2)
         c.save();c.translate(w/2,h*.968);c.scale(1,.88)
         for(let j=0;j<14;j++){
           c.save();c.rotate(pi*(j/13-.5));c.strokeStyle='#cf9c63';c.lineWidth=5
           c.beginPath();c.moveTo(0,-24);c.lineTo(0,-168);c.stroke()
           for(let r=49;r<137;r+=28){
             c.beginPath();c.fillStyle='#bd9667';c.ellipse(r/26,-r,r*.072,9,.57,0,tau);c.fill()
           }
           c.restore()
         }
         c.strokeStyle='#916f48';c.lineWidth=5
         for(const r of [39,79,128]){c.beginPath();c.arc(0,0,r,pi,tau);c.stroke()}
         c.restore()
       })
       picture(vent,0,2.993,-.371,3.016,1.311)
       box(0,2.321,.016,3.63,.173,.33,pearl,wall)
       box(0,3.826,.157,.429,.596,.538,pale,wall)
       picture(clock(),0,3.504,.469,.547,.547)
       box(0,4.047,.099,4.179,.138,.377,pale,wall)
       for(const s of side){
         box(s*2.93,2.221,-.633,2.764,4.642,1.22,pearl,wall)
         box(s*1.715,1.164,.012,.453,2.386,.349,pale,wall)
         box(s*1.74,.124,.049,.536,.267,.404,base,wall)
         box(s*2.782,3.678,.061,1.539,.628,.193,bronze,trim)
         picture(trackCell(s<0?n:n-1),s*2.782,3.675,.176,1.436,.482)
         box(s*2.871,2.065,.027,1.077,2.303,.122,iron,trim)
         picture(crest(),s*2.871,2.059,.097,.895,2.071)
         if(n%4===1){
           box(s*2.885,1.728,.223,.932,1.449,.282,bronze,trim)
           picture(departures(s>0),s*2.88,1.874,.381,.781,.63)
           picture(sign('TICKETS','#174832','#eaddbd',129),s*2.88,2.304,.38,.792,.189)
         }
         box(s*1.592,1.205,-2.429,.191,2.515,3.403,0x6c827e,wall)
         rod(s*1.422,.81,-4.141,s*1.422,.81,-.164,.042,bronze,trim,6)
         // Historic illuminated blades read while walking across the hall.
         box(s*2.931,3.126,.809,.188,.44,1.267,black,trim)
         for(const a of side)
           picture(trackCell(s<0?n:n-1),s*2.931+a*.106,3.131,.813,1.184,.376,a*pi/2)
       }
       box(0,2.437,-2.483,3.252,.267,3.515,pearl,wall)
       for(const z of [-1.37,-2.75,-3.85])box(0,2.291,z,2.741,.079,.243,skylight,glowing)
       box(0,1.194,-3.914,3.036,2.44,.092,0x628986,glowing)
       for(let i=-5;i<=5;i++)box(.283*i,1.157,-3.815,.027,2.446,.086,iron,trim)
       box(0,.963,-3.761,3.039,.082,.122,bronze,trim)
     })
   }
   function waitingClock(){
     group(0,0,-19.537,0,()=>{
       rod(0,3.612,0,0,4.706,0,.056,bronze,trim,8)
       box(0,3.275,0,1.132,1.112,.946,iron,trim)
       for(let j=0;j<4;j++){
         group(0,0,0,j*pi/2,()=>{
           const z=j%2?.588:.504
           picture(clock(),0,3.309,z,.99,1.014)
           box(0,2.669,z-.162,1.166,.107,.441,bronze,trim)
         })
       }
     })
   }
   function endWall(s){
     group(s*39.76,0,C,-s*pi/2,()=>{
       box(0,2.305,.721,9.51,4.671,1.431,pearl,wall)
       box(0,3.832,1.491,9.678,.289,.334,pale,wall)
       box(0,3.702,1.532,8.63,.078,.507,bronze,trim)
       const name=s>0?'EAST  RESTROOMS':'WEST  RESTROOMS'
       picture(sign(name,'#c3a682','#453122',251),0,3.257,1.479,4.742,.493)
       for(const a of side){
         box(2.25*a,1.396,1.452,3.376,2.822,.291,buff,wall)
         box(2.25*a,1.221,1.704,2.203,2.459,.438,iron,trim)
         box(2.25*a,2.453,1.896,2.4,.095,.221,pearl,wall)
         for(const b of side){
           box(2.25*a+b*.949,1.224,1.924,.059,2.463,.085,gold,trim)
           box(2.25*a+b*.263,.937,2.01,.421,.034,.057,bronze,trim)
         }
         picture(sign(a>0?'WOMEN':'MEN','#24423a','#e7d6ab',101),2.25*a,1.687,1.959,.647,.227)
       }
       for(const x of [-6.917,7.221]){
         box(x,1.974,.149,4.178,3.922,.278,buff,wall)
         box(x,1.321,.377,2.911,2.645,.323,iron,trim)
         picture(crest(),x,1.322,.558,2.767,2.514)
         picture(ornament(),x,3.233,.314,3.927,.482)
       }
     })
   }
   function compactMenu(){
     return rect('daily board',236,172,(c,w,h)=>{
       c.fillStyle='#211e18';c.fillRect(-1,-1,w+2,h+2)
       c.fillStyle='#e3cba8';c.font='bold 13px Arial';c.textAlign='center';c.fillText('COUNTER   •   MENU',118,21)
       c.textAlign='left';c.font='11px Georgia'
       for(const [j,label] of ['House Special','Soup of the Day','Salad','Sandwiches','Seasonal Sides','Sweets','Coffee & Tea','Cold Drinks'].entries()){
         const y=42+j*17;c.fillStyle='#f8ecc9';c.fillText(label,16,y)
         c.fillStyle='#a48a60';c.fillRect(135,y-3,51,1);c.fillText('•',203,y)
       }
       c.strokeStyle='#bda074';c.strokeRect(6,6,w-12,h-12)
     })
   }
   function market(x,w,name,colour){
     group(x,0,3.31,pi,()=>{
       box(0,4.102,.789,w,.876,1.612,pearl,wall)
       box(0,3.59,.967,w-.062,.144,1.941,buff,wall)
       box(0,3.372,1.643,w-.41,.487,.479,iron,trim)
       box(0,1.756,.131,w-.519,3.376,.176,deep,oak)
       const logo=sign(name,colour,'#f9f3e6',name==='SHAKE SHACK'?297:208)
       picture(logo,0,3.378,1.895,Math.min(w-.485,5.703),.446)
       for(const s of side){
         box(s*(w/2-.079),1.981,1.059,.333,4.236,2.135,pearl,wall)
         box(s*(w/2-.082),.179,1.121,.412,.376,2.222,base,wall)
         picture(crest(),s*(w/2-.082),2.904,2.142,.263,.962)
         box(s*w*.239,2.513,.907,w*.371,.967,.18,black,trim)
         picture(compactMenu(),s*w*.239,2.513,1.012,w*.357,.905)
       }
       box(0,.486,1.609,w-.477,.969,.645,name==='MAGNOLIA BAKERY'?buff:walnut,oak)
       box(0,1.014,1.604,w-.349,.102,.797,pearl,porcelain)
       box(0,.169,1.943,w-.394,.122,.077,bronze,trim)
       for(let j=-1;j<=1;j++){
         const X=w*.273*j
         box(X,3.109,1.787,.714,.114,.121,ivory,glowing)
         box(X,.563,1.943,w*.262,.48,.057,deep,oak)
         box(X,.563,1.982,w*.243,.41,.028,walnut,oak)
       }
       box(w*.223,1.199,1.669,.318,.243,.283,iron,trim)
       box(w*.223,1.413,1.669,.583,.411,.074,black,trim,0,-.152)
       box(w*.223,1.413,1.727,.502,.332,.018,0xaae1ea,glowing,0,-.152)
       box(-w*.178,1.328,1.613,w*.351,.583,.528,0xdfdad5,glass)
       for(const s of side)box(-w*.178,1.343+s*.279,1.623,w*.362,.045,.543,bronze,trim)
       for(let i=0;i<6;i++){
         box(-w*.317+i*w*.058,1.133,1.683,.293,.111,.229,i%2?0xb27a38:0x9f5429,porcelain)
       }
       faces(w*.176,0,.741,-.173,0,'register')
       if(w>8.3)faces(-w*.192,0,.729,.261,0,'deli')
     })
   }

   function barista(x,z,name){
     group(x,0,z,0,()=>{
       const Luke=x<0,panel=Luke?0xb66f3c:0x83573b
       const logo=sign(name,Luke?'#714226':'#18251f','#fff2d7',218)
       for(let i=0;i<8;i++)group(0,0,0,i*pi/4,()=>{
         box(0,.494,2.638,2.373,.979,.612,panel,oak)
         box(0,.088,2.792,2.514,.153,.394,base,wall)
         box(0,1.017,2.707,2.521,.108,.744,pearl,porcelain)
         box(0,.56,2.956,2.24,.647,.047,deep,oak)
         for(let t=-3;t<=3;t++)box(t*.312,.557,2.982,.283,.604,.027,panel,oak)
         if(i%2){
           box(0,1.198,2.737,1.971,.286,.453,0x786247,trim)
           for(let j=-1;j<=1;j++){
             rod(j*.422,1.333,2.779,j*.422,1.551,2.779,.107,j%2?pearl:bronze,porcelain,7)
           }
         }else{
           box(0,2.61,2.718,2.192,.491,.311,iron,trim)
           picture(logo,0,2.613,2.886,2.122,.422)
           for(const s of side){
             box(s*1.011,1.978,2.666,.057,1.881,.057,bronze,trim)
             box(s*.68,1.537,2.735,.399,.878,.133,buff,wall)
             picture(compactMenu(),s*.68,1.541,2.815,.387,.755)
           }
           box(0,1.216,2.745,.41,.204,.266,iron,trim)
           box(0,1.406,2.762,.573,.376,.102,black,trim,0,-.229)
           if((i===0||i===4)&&x<0||i===2||i===6)faces(.338,0,1.926,-.105,0,'market')
         }
         box(0,2.966,2.588,2.399,.111,.638,deep,oak)
         box(0,2.891,2.866,1.981,.037,.056,ivory,glowing)
         box(0,3.06,2.352,2.228,.057,1.087,bronze,trim)
       })
       box(0,3.071,0,4.125,.086,4.191,walnut,oak)
       for(const s of side)for(const t of side){
         const X=s*2.887,Z=t*2.565
         rod(X,.006,Z,X,.13,Z,.199,bronze,trim,7)
         rod(X,.129,Z,X,2.924,Z,.07,deep,trim,7)
         box(X,1.851,Z,.314,1.822,.311,ivory,glowing)
         for(const a of side)box(X+a*.157,1.851,Z,.037,1.883,.353,bronze,trim)
         for(const y of [.924,1.836,2.789])box(X,y,Z,.391,.072,.399,bronze,trim)
       }
       for(const s of side){
         box(0,.433,s*3.693,4.626,.863,.366,buff,wall)
         box(0,.911,s*3.693,4.714,.092,.417,pearl,wall)
         rod(-2.22,1.094,s*3.693,2.22,1.094,s*3.693,.037,bronze,trim,7)
         for(const j of [-1,0,1])rod(2.19*j,.926,s*3.693,2.19*j,1.095,s*3.693,.036,bronze,trim,5)
       }
     })
   }
   function bistro(x,z){
     const yaw=.04*sin(x*.553+z),east=x>0
     group(x,0,z,yaw,()=>{
       rod(0,.007,0,0,.059,0,.296,iron,trim,8)
       rod(0,.03,0,0,.741,0,.061,iron,trim,6)
       box(0,.726,0,.934,.058,1.017,deep,oak)
       box(0,.761,0,.923,.029,1.016,0xe1cfaa,porcelain)
       for(const s of side)group(s*.699,0,.073*sin(x*z*s),s*pi/2+.107*cos(x+z*s),()=>{
         box(0,.439,0,.431,.058,.452,east?0x674333:0x54362f,oak)
         box(0,.71,.199,.412,.224,.064,walnut,oak,0,.078)
         for(const t of side){
           box(t*.202,.386,.213,.026,.785,.027,0x999589,trim,0,.123)
           box(t*.203,.219,-.182,.025,.457,.028,0xb5ae9f,trim,0,-.164)
         }
         if(sin(x*.81+z*1.821+s)>.192)faces(0,0,-.013,pi+.018*s,.475)
       })
       if(sin(x+z*1.72)>.13){
         box(0,.804,.031,.363,.066,.304,0xe2c993,porcelain)
         rod(.247,.781,-.248,.247,.972,-.248,.053,pearl,porcelain,5)
       }
     })
   }
   function wingDetails(){
     // Enamel notices between the columns and bronze-slat bins at the
     // mouths of the aisles. Both east and west track runs stay clear.
     for(const s of side)for(const z of [-16.181,-2.63]){
       const x=s*17.631
       group(x,0,z,s>0?pi/2:-pi/2,()=>{
         rod(0,.031,.812,0,.94,.812,.331,iron,trim,8)
         rod(0,.83,.812,0,.879,.812,.353,gold,trim,8)
         rod(0,.943,.812,0,.958,.812,.217,black,trim,8)
       })
     }
     for(const s of side){
       group(5.68*s,0,-19.44,0,()=>{
         box(0,3.482,0,3.292,.377,.154,bronze,trim)
         picture(sign(s<0?'← TRACKS 109 TO 117':'TRACKS 100 TO 108 →','#1d372c','#eee6d1',268),0,3.481,.092,3.211,.319)
         for(const t of side)rod(t*1.217,3.676,0,t*1.217,4.726,0,.022,bronze,trim,5)
       })
     }
   }
   group(0,floor,0,0,()=>{
     phase(function diningHallShell(){shell()})
     phase(function diningDirectionBoards(){information();waitingClock()})
     for(let i=-15;i<=15;i+=5){
       phase(function cofferedDiningCeiling(){joists(i,Math.min(16,i+5))})
     }
     for(const s of side){
       phase(function endGrilles(){endWall(s)})
       for(const z of [-16.18,-2.64])phase(function stationPiers(){
         for(const [x,v] of pillars)if(s*x>0&&z===v)cornicedPier(x,v)
       })
     }
     for(const pair of tracks)phase(function metroNorthPortal(){trackPortal(...pair)})
     for(let i=0;i<sites.length;i+=2)phase(function takeoutCounters(){
       market(...sites[i]);market(...sites[i+1])
     })
     for(const pod of kiosks)phase(function foodKiosk(){barista(...pod)})
     for(let j=0;j<seats.length;j+=6)phase(function diningChairs(){
       for(let i=j;i<Math.min(seats.length,j+6);i++)bistro(...seats[i])
     })
     phase(function diningFixtures(){wingDetails()})
   })
 }
 window.DiningConcourse={walk,block,build}
})()
