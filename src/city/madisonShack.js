// Coordinates in the rotated Madison Square frame. The district supplies
// grade, local geometry helpers and shared materials at each level of detail.
// Visual references for the kiosk windows and public edge
// https://www.corner.inc/place/8587
// https://gastronomyblog.com/2007/06/08/shake-shack/
// https://www.pentagram.com/work/shake-shack
window.MadisonShack=function({k,paintAtlas=k.tex,phases=(...steps)=>steps.forEach(f=>f()),b,lod,near,far,fine,m,rnd,T,B,G,R,pose,flat,front,temp,vec,drop,sign,cap,card,face,ring,lathe,column,seam,fixed,origin,dogrun,apron,beds,plazaPoles,X,Z,A,greyPlanter,iron,black,blue,onyx,red,bronze,copper,gold,khaki,bronzed,granite,gray,light,buff,pale,bone,slate,pewter,lime,wood,soil,leaf,pine,board,sky}){
 const {PI,cos,sin,atan2,floor,round,min,max,abs,hypot,sqrt}=Math,tau=2*PI,S=[-1,1]
 // Original Madison Square pavilion. SITE's roof sweeps down over a
 // wraparound zinc fascia. Keep the section legible at all three distances.
 // Counter and canopy follow the same rigid frame as the queue actors.
 const dark=0x232828,zin=0x676866,rail=0x95958c,alu=0xb4b3a8,smoke=0x373b38,
 warm=0xe8dcc1,stove=0x373b3c,coffee=0x4b3025,cream=0xf5f2da,ash=0x515753,
 tile=0xd4d3c7,graySteel=0x767979,paper=0xf0ddbd,sauce=0xa93223,green=0x76a13e
 // Freeze the geometry seed at the end of the paint pass. A jump back
 // to a cached station must produce the same vines and paper trays.
 let seed=55039
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[floor(rng()*a.length)]
 const nameLine='SHAKES  BURGERS  HOT DOGS  FRIES  SUNDAES  SHAKES'
 function make(){
   if(m.station){seed=m.station.seed;return m.station}
   // A single reusable sheet for illuminated legends, typed menu panels,
   // pass equipment labels, cards, background mise-en-place and foliage.
   const rect={},chip=new Map()
   const atlas=paintAtlas(1024,1024,function shackMenu(g){
     const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
     function place(id,x,y,w,h,draw){
       rect[id]=[x,y,w,h];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
       draw(w,h);g.restore()
     }
     const font=(t,x,y,w,h,c='#252924',weight=500,align='center')=>{
       g.font=weight+' '+h+'px Arial';g.textAlign=align;g.textBaseline='middle'
       g.fillStyle=c;g.fillText(t,x,y,w)
     }
     const bar=(x,y,w,h,...colors)=>{
       const grad=g.createLinearGradient(x,y,x+w,y)
       colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
       fill(x,y,w,h,grad)
     }
     const light='#ebefe4',dk='#252926',ink='#242522'
     function icon(x,y,s,c='#6f973b'){
       g.save();g.translate(x,y);g.scale(s,s)
       g.strokeStyle=c;g.lineWidth=2.9;g.lineCap='round';g.lineJoin='round'
       g.beginPath();g.moveTo(-21,-5);g.bezierCurveTo(-21,-20,21,-20,21,-5);g.closePath();g.stroke()
       g.beginPath();g.moveTo(-21,7);g.lineTo(21,7);g.quadraticCurveTo(20,15,15,15);g.lineTo(-14,15);g.quadraticCurveTo(-20,15,-21,7);g.stroke()
       g.beginPath()
       for(let i=-21;i<22;i++)g[i===-21?'moveTo':'lineTo'](i,1+1.8*sin(i*.336))
       g.stroke();g.restore()
     }
     const lines=[
      ['BURGERS',['ShackBurger','SmokeShack','Shack Stack','Hamburger','Cheeseburger','Shroom Burger','Double ShackBurger','Add bacon']],
      ['CHICKEN',['Chicken Shack','Chicken Bites','Avocado Bacon Chicken','Hot Chicken','Hot Dog','Cheese Dog','Bacon Cheese Dog','Crinkle Cut Fries']],
      ['SHAKES & CUSTARD',['Vanilla','Chocolate','Black & White','Strawberry','Cookies and Cream','Vanilla Custard','Chocolate Custard','Root Beer Float']],
      ['DRINKS',['House Lemonade','Iced Tea','Fifty / Fifty','Fountain Soda','Cold Brew','ShackMeister Ale','House Wine','Bottled Water']]
     ]
     function menus(){
     for(let n=0;n<4;n++)place('panel'+n,n*256,0,256,270,(w,h)=>{
       fill(0,0,w,h,'#dfdfd6');fill(10,10,w-20,2,'#555b50')
       const [title,items]=lines[n]
       font(title,13,31,209,21,'#142216',700,'left');icon(235,31,.6)
       for(let i=0;i<8;i++){
          const y=59+i*24
          font(items[i],14,y,184,14,'#121512',600,'left')
          fill(14,y+10,228,.83,'#c7caba')
          fill(222,y-2,12,3,'#55923b')
          for(let j=0;j<4;j++)fill(198+j*5,y,2,1.45,'#65705a')
       }
       fill(10,246,w-20,15,'#91b656')
       font('M A D I S O N   S Q U A R E   P A R K',128,254,205,9,light,600)
     })
     }
     function lettering(){
     place('valence',0,272,1024,48,(w,h)=>{
       const legend=nameLine
       // The projecting cream faces cast a thin dark shadow on the metal fascia.
       const delta=(w-20)/legend.length
       for(let i=0;i<legend.length;i++){
          font(legend[i],12+(i+.5)*delta,27,delta-.25,38,'#242b2d',600)
          font(legend[i],10+(i+.5)*delta,24,delta-.25,38,'#f2ead8',500)
       }
     })
     place('name',0,322,656,92,(w,h)=>{
       font('SHAKE SHACK',328,46,644,92,light,500)
     })
     for(let i=0;i<2;i++)place('text'+i,656,322+i*46,232,46,(w,h)=>{
       fill(0,0,w,h,'#5d9231')
       font(i?'PICK UP HERE':'ORDER HERE',116,24,202,27,light,700)
     })
     place('sack',888,322,82,92,()=>{
       fill(0,0,82,92,'#c7a97e')
       fill(0,8,82,4,'#8e754e')
       icon(41,47,1.29,'#382d1d')
       font('SHAKE SHACK',41,79,72,8,ink,700)
     })
     place('buns',970,322,54,92,()=>{
       fill(0,0,54,92,'#f0eee7');icon(27,48,.91)
     })
     }
     function menuStrip(){
       for(let n=0;n<4;n++)place('header'+n,n*256,768,256,118,(w,h)=>{
         fill(0,0,w,h,'#fffbed')
         fill(0,0,w,6,'#ddd8c8')
         const [,items]=lines[n],name=['BURGERS','CHICKEN  &  FRIES','SHAKES  &  CUSTARD','DRINKS'][n]
         font(name,11,20,208,16,dk,700,'left');icon(233,19,.534)
         fill(11,33,234,1,'#9a9c95')
         for(let i=0;i<8;i++){
           const x=i<4?11:133,y=45+i%4*15
           font(items[i],x,y,103,11,ink,600,'left')
         }
         fill(10,104,236,9,'#698846')
         font(['100% ANGUS BEEF','CRINKLE CUT','HAND SPUN','HOUSE LEMONADE'][n],128,108,215,7,light,700)
       })
     }
     function wrappers(){
       // Order slips are printed on the same paper stock at both pickup bays.
       for(let n=0;n<3;n++)place('order'+n,n*99,888,98,134,(w,h)=>{
         fill(0,0,w,h,'#fff7de')
         font('SHAKE SHACK',48,13,82,11,dk,700)
         fill(9,22,79,1,dk)
         font('# '+[102,107,112][n],48,44,81,27,ink,800)
         font(n===2?'CHICKEN SHACK':'SHACKBURGER',9,69,75,9,dk,700,'left')
         font('FRIES     1',9,81,72,9,dk,600,'left')
         font(n?'SHAKE     1':'SODA      1',9,93,73,9,dk,500,'left')
         for(let i=0;i<29;i++)fill(9+2.74*i,108,1+(i%3)*.471,16,ink)
       })
       place('wrap',298,888,194,134,(w,h)=>{
         fill(0,0,w,h,'#f5ead9')
         for(let i=-1;i<5;i++)for(let j=0;j<4;j++)icon(i*42+21*(j%2),j*35+16,.625,'#88ad60')
       })
       place('pos',494,888,192,134,(w,h)=>{
         fill(0,0,w,h,'#23312f');fill(3,4,w-6,22,'#435340')
         font('MADISON SQUARE PARK',95,15,172,12,'#f6f9f2',700)
         font('ShackBurger',8,42,116,15,'#ffffff',500,'left')
         font('Crinkle Cut Fries',8,64,129,15,'#ffffff',500,'left')
         font('Lemonade',8,86,121,15,'#ffffff',500,'left')
         for(let i=0;i<3;i++)font('× 1',167,42+i*22,27,13,'#c6e3a7')
         fill(4,103,184,25,'#86bd47');font('Tap or insert card',96,116,169,15,dk,700)
       })
       rect.prep=[494,888,192,100]
       for(let j=0;j<2;j++)place('tap'+j,688+86*j,888,84,134,(w,h)=>{
         fill(0,0,w,h,j?'#943227':'#2d5f32')
         font(j?'ICED':'HOUSE',42,24,72,15,light,700)
         font(j?'TEA':'LEMONADE',42,45,72,15,light,800)
         g.fillStyle=j?'#d88641':'#e7c331';g.beginPath();g.arc(42,89,26,0,tau);g.fill()
         g.fillStyle=j?'#8c3c1c':'#f5d75d';g.beginPath();g.arc(42,89,23,0,tau);g.fill()
         g.strokeStyle='#fff7c2';g.lineWidth=2
         for(let i=0;i<7;i++){g.beginPath();g.moveTo(42,89);g.lineTo(42+23*cos(i*tau/7),89+23*sin(i*tau/7));g.stroke()}
       })
       place('advert',861,888,162,134,(w,h)=>{
         fill(0,0,w,h,'#e8e3c7')
         font('FROZEN CUSTARD',81,19,146,17,dk,800)
         fill(13,34,136,1,ink)
         for(let i=0;i<3;i++){
           let u=36+i*45
           fill(u-3,39,4,51,'#86a355')
           g.fillStyle=['#fffef3','#67361f','#d29188'][i]
           g.beginPath();g.moveTo(u-18,60);g.lineTo(u+17,60);g.lineTo(u+11,112);g.lineTo(u-11,112);g.fill()
           g.fillStyle='#e8cd90';g.beginPath();g.ellipse(u,60,18,5,0,0,tau);g.fill()
           icon(u,85,.39,i?'#eee8ba':'#55913b')
         }
       })
     }
     function shackKitchen(){
     place('line',0,416,608,218,(w,h)=>{
       fill(0,0,w,h,'#343535')
       for(let j=0;j<11;j++)for(let i=-1;i<18;i++){
         let x=i*36+(j%2)*18
         fill(x,j*20,35,19,pick(['#c0b8a1','#c9c6b6','#a2a597','#c2bdaf']))
         fill(x,j*20,35,1,'#ebe9dc')
       }
       for(let i=0;i<9;i++){
         let x=i*68
         bar(x,0,66,49,'#514f46','#d2caba','#4e514a','#979580')
         for(let u=0;u<11;u++)fill(x+5+u*5.4,5,3,35,'#333631')
         const r=4+floor(rng()*6)
         for(let j=0;j<r;j++)bar(x+4,108-j*4,56,4,'#a8937f',light,'#676860')
         bar(x+1,151,65,67,'#525550','#d9d5c5','#5a5c55')
         fill(x+4,155,57,5,ink)
         for(let j=0;j<5;j++)fill(x+5+j*10,166,7,8,j%3?'#272722':'#a93a22')
         fill(x+10,186,44,32,'#222622')
       }
       fill(0,49,w,7,'#fff9db');fill(0,111,w,6,'#615d51');fill(0,118,w,3,'#fff5b0')
       fill(0,0,w,h,'#e4822424')
     })
     place('display',608,416,174,122,()=>{
       fill(0,0,174,122,'#e5ebda')
       fill(0,0,174,22,'#486026')
       font('SHAKE SHACK',85,11,143,13,light,600)
       icon(87,57,1.4)
       fill(21,88,132,22,'#62862d')
       font('Tap or insert card',87,99,123,13,light,600)
     })
     place('badge',608,540,174,94,()=>{
       fill(0,0,174,94,'#252b25')
       font('MOBILE',87,28,145,26,light,700)
       font('PICK UP',87,64,139,21,'#bddc91',600)
     })
     place('stock',784,416,240,218,()=>{
       fill(0,0,240,218,'#202323')
       for(let j=0;j<3;j++){
          for(let i=0;i<9;i++){
             const x=i*26+5,y=(j+1)*72-5,h=34+rng()*24
             bar(x,y-h,21,h,'#776956',j===1?'#fef5df':'#cbad79','#74644f')
             for(let l=1;l<h;l+=4)fill(x,y-l,20,1,'#5e5239')
             if(j===1)icon(x+10,y-17,.37)
          }
          fill(0,67+j*72,240,4,'#a6a89b')
       }
     })
     }
     function shackIvy(){
     for(let n=0;n<4;n++)place('ivy'+n,256*n,636,256,132,()=>{
       const colors=['#2d3b20','#425222','#566b2e','#697f42','#b4b143','#8a993d','#637432','#454f25']
       for(let i=0;i<23;i++){
         const x0=rng()*256,bend=73*rng()-36,length=53+rng()*72
         g.strokeStyle='#6d7042';g.lineWidth=1.7;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+bend,length);g.stroke()
         for(let j=0;j<14;j++){
           const v=j/14,x=x0+v*bend+(j%2?4:-4),y=length*v,a=.66*(j%2?-1:1)+rng()-.48
           g.save();g.translate(x,y);g.rotate(a)
           g.fillStyle=colors[floor((n%2?2:0)+rng()*6)]
           g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(13,-4,1,12);g.quadraticCurveTo(-10,0,0,0);g.fill()
           fill(0,0,.84,8,'#d8e8808a')
           g.restore()
         }
       }
     })
     }
     phases(menus,lettering,shackKitchen,shackIvy,menuStrip,wrappers)
   })
   atlas.anisotropy=k.eco?2:4
   const lit=new T.MeshBasicMaterial({map:atlas,alphaTest:.47,side:T.DoubleSide})
   lit.userData.noShadow=true
   const zinc=paintAtlas(128,256,function zincPatina(g){
      for(let y=0;y<256;y++){
        const v=126+19*cos(tau*y/32)+7*cos(tau*y/16)-19*sin(tau*y/32)
        const q=round(v)
        g.fillStyle='rgb('+q+','+(q+3)+','+(q+2)+')';g.fillRect(0,y,128,1)
      }
      for(let i=0;i<1450;i++){
        g.fillStyle=rng()<.6?'#d8d6cc27':'#25272823'
        g.fillRect(rng()*128,rng()*256,rng()*8,.79)
      }
   })
   zinc.wrapS=zinc.wrapT=T.RepeatWrapping;zinc.repeat.set(.79,1.641);zinc.anisotropy=4
   const ripple=new T.MeshStandardMaterial({map:zinc,roughness:.45,metalness:.268,side:T.DoubleSide})
   if(!k.eco){ripple.bumpMap=zinc;ripple.bumpScale=.0135}
   const milk=new T.MeshStandardMaterial({vertexColors:true,color:0xf2eee2,emissive:0x393734,metalness:.175,roughness:.363})
   const strip=new T.MeshBasicMaterial({color:0xfff1c5})
   const gradient=paintAtlas(128,128,function brushedSteel(g){
      const f=g.createLinearGradient(0,0,128,0)
      ;['#948779','#b8b5a8','#eee9d8','#a5988c','#cbbfb1','#8e897e','#d8d0c2','#948779'].forEach((c,i)=>f.addColorStop(i/7,c))
      g.fillStyle=f;g.fillRect(0,0,128,128)
      for(let j=0;j<780;j++){
        g.fillStyle=rng()<.5?'#4c423b14':'#ffffff17'
        g.fillRect(128*rng(),128*rng(),rng()*53,.74)
      }
   })
   gradient.wrapS=gradient.wrapT=T.RepeatWrapping
   gradient.repeat.set(.37,1.1)
   const stainless=new T.MeshStandardMaterial({map:gradient,roughness:.317,metalness:.48,emissive:0x463119,emissiveMap:gradient})
   const pane=new T.MeshStandardMaterial({
     transparent:true,opacity:.29,depthWrite:false,roughness:.168,metalness:.36,envMapIntensity:.69,color:0xacc6c2,side:T.DoubleSide
   })
   pane.forceSinglePass=true
   pane.userData.noShadow=true
   if(k.viewGlass){
     // The court is open to the sky, with branches at the near range
     // and sunlit offices beyond. Keep the kitchen visible at normal
     // incidence and strengthen the mirrored court on oblique returns.
     pane.customProgramCacheKey=()=> 'shack-return-3'
     pane.onBeforeCompile=s=>{
       k.viewGlass.bind(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 viewPane=normalize(vViewPosition)*mat3(viewMatrix);
         vec3 normalPane=normal*mat3(viewMatrix);
         vec3 paneWorld=cameraPosition-vViewPosition*mat3(viewMatrix);
         float rim=pow(1.-clamp(dot(viewPane,normalPane),.0,1.),3.);
         vec3 ray=reflect(-viewPane,normalPane);
         vec3 foliage=viewReflect(paneWorld,normalPane,ray,17.3,outgoingLight);
         vec3 terrace=viewReflect(paneWorld,normalPane,ray,31.,foliage);
         outgoingLight=mix(foliage,terrace,.51)*vec3(.974,1.03,1.04);
         diffuseColor.a=clamp(.325+.41*rim+.052*max(.0,ray.y),.0,.79);
         #include <opaque_fragment>
       `)
     }
   }
   strip.userData.noShadow=true
   const letters=new Map()
   const ready={lit,atlas,rect,chip,ripple,milk,strip,letters,stainless,pane}
   phases(function shackMaterials(){ready.seed=seed;m.station=ready})
   return ready
 }
 const station=far?null:make()
 function sheet(id,x,y,z,w,h,yaw=0,rx=0,rz=0,material=station.lit){
    const {rect,lit,chip}=station
    if(!chip.has(id)){
       const [l,u,W,V]=rect[id],q=flat.clone(),a=q.attributes.uv
       for(let i=0;i<4;i++)a.setXY(i,(l+1.24+(W-2.48)*a.getX(i))/1024,1-(u+1.24+(V-2.48)*(1-a.getY(i)))/1024)
       chip.set(id,q)
    }
    pose.makeRotationFromEuler(new T.Euler(rx,yaw,rz,'YXZ'))
    pose.scale(vec.set(w,h,1));pose.setPosition(x,y,z)
    k.add(chip.get(id),material,pose)
 }
 // Freestanding built-up channel letters, with actual counters and returns.
 // One cached outline per glyph serves both the crest and canopy.
 function glyph(l){
   if(station.letters.has(l))return station.letters.get(l)
   let q=new T.Shape()
   const poly=(p,a=q)=>{p.forEach(([x,y],i)=>a[i?'lineTo':'moveTo'](x,y));a.closePath()}
   if(l==='H')poly([[0,0],[.108,0],[.108,.453],[.689,.453],[.689,0],[.796,0],[.796,1],[.689,1],[.689,.555],[.108,.555],[.108,1],[0,1]])
   if(l==='A'){
     poly([[-.043,0],[.077,0],[.181,.232],[.636,.232],[.743,0],[.863,0],[.414,1.028],[.4,1.028]])
     const a=new T.Path()
     poly([[.22,.329],[.411,.766],[.598,.329]],a);q.holes.push(a)
   }
   if(l==='K')poly([[0,0],[.109,0],[.109,.474],[.638,0],[.803,0],[.243,.506],[.777,1],[.626,1],[.109,.531],[.109,1],[0,1]])
   if(l==='E')poly([[0,0],[.679,0],[.679,.099],[.11,.099],[.11,.454],[.584,.454],[.584,.555],[.11,.555],[.11,.9],[.663,.9],[.663,1],[0,1]])
   if(l==='C'){
      q.moveTo(.812,.891);q.bezierCurveTo(.465,1.198,0,.94,0,.5)
      q.bezierCurveTo(0,.053,.465,-.192,.812,.11);q.lineTo(.749,.193)
      q.bezierCurveTo(.487,-.024,.11,.143,.11,.5)
      q.bezierCurveTo(.11,.85,.481,1.031,.749,.807);q.closePath()
   }
   if(l==='S'){
      q.moveTo(.705,.839);q.bezierCurveTo(.491,1.154,.021,1.021,.049,.713)
      q.bezierCurveTo(.072,.442,.564,.477,.587,.268)
      q.bezierCurveTo(.615,.078,.278,-.006,.096,.233);q.lineTo(.011,.158)
      q.bezierCurveTo(.239,-.152,.737,-.025,.697,.281)
      q.bezierCurveTo(.662,.563,.183,.532,.156,.747)
      q.bezierCurveTo(.132,.936,.468,.987,.624,.77);q.closePath()
   }
   if(l==='U'){
     q.moveTo(.003,1);q.lineTo(.003,.37);q.bezierCurveTo(.003,-.15,.818,-.15,.818,.37)
     q.lineTo(.818,1);q.lineTo(.714,1);q.lineTo(.714,.384)
     q.bezierCurveTo(.714,-.005,.106,-.005,.106,.384);q.lineTo(.106,1);q.closePath()
   }
   if(l==='O'||l==='D'){
     let a=new T.Path()
     if(l==='O'){
       q.absellipse(.413,.5,.432,.513,0,tau,false)
       a.absellipse(.413,.5,.325,.416,0,tau,true)
     }else{
       q.moveTo(0,0);q.lineTo(.245,0);q.bezierCurveTo(1.001,0,1.001,1,.245,1);q.lineTo(0,1);q.closePath()
       a.moveTo(.112,.093);a.lineTo(.112,.911);a.lineTo(.246,.911);a.bezierCurveTo(.85,.911,.85,.093,.246,.093);a.closePath()
     }
     q.holes.push(a)
   }
   if(l==='R'||l==='B'){
     q.moveTo(0,0);q.lineTo(0,1);q.lineTo(.419,1)
     q.bezierCurveTo(.844,1,.803,.53,.56,.48)
     if(l==='B')q.bezierCurveTo(.877,.44,.833,0,.441,0)
     else{q.lineTo(.818,0);q.lineTo(.687,0);q.lineTo(.419,.437);q.lineTo(.112,.437);q.lineTo(.112,0)}
     q.closePath()
     for(let y of l==='R'?[.539]:[.092,.55]){
       let a=new T.Path()
       a.moveTo(.112,y);a.lineTo(.419,y);a.bezierCurveTo(.69,y,.69,y+.354,.419,y+.354);a.lineTo(.112,y+.354);a.closePath();q.holes.push(a)
     }
   }
   if(l==='T')poly([[.343,0],[.448,0],[.448,.901],[.811,.901],[.811,1],[0,1],[0,.901],[.343,.901]])
   if(l==='I')poly([[.284,0],[.411,0],[.411,1],[.284,1]])
   if(l==='N')poly([[0,0],[.103,0],[.103,.751],[.774,0],[.79,0],[.79,1],[.683,1],[.683,.252],[.011,1],[0,1]])
   if(l==='F')poly([[0,0],[.109,0],[.109,.424],[.598,.424],[.598,.531],[.109,.531],[.109,.897],[.694,.897],[.694,1],[0,1]])
   if(l==='G'){
     q.moveTo(.812,.891);q.bezierCurveTo(.465,1.198,0,.94,0,.5)
     q.bezierCurveTo(0,.053,.465,-.192,.812,.11)
     q.lineTo(.812,.498);q.lineTo(.411,.498);q.lineTo(.411,.404);q.lineTo(.711,.404);q.lineTo(.711,.167)
     q.bezierCurveTo(.472,-.024,.11,.143,.11,.5)
     q.bezierCurveTo(.11,.85,.481,1.031,.749,.807);q.closePath()
   }
   const mesh=new T.ExtrudeGeometry(q,{depth:.117,bevelEnabled:false,curveSegments:'SC'.includes(l)?5:3})
   // Individual aluminum returns flank a very lightly rolled white face.
   const normals=mesh.attributes.normal,shade=new Float32Array(normals.count*3)
   for(let j=0;j<normals.count;j++){
     const front=Math.max(0,normals.getZ(j)),under=Math.max(0,-normals.getY(j))
     const light=.363+.628*front-.17*under
     shade[j*3]=light;shade[j*3+1]=light;shade[j*3+2]=light*.958
   }
   mesh.setAttribute('color',new T.BufferAttribute(shade,3))
   station.letters.set(l,mesh)
   return mesh
 }
 function title(){
   const z=-4.251,base=6.927
   for(let x of [-4.53,-2.44,-.1,2.199,4.56]){
      B(x,base-.151,z,.047,.611,.087,alu)
      R(x,base+.034,z,x,base-.584,z+.922,.023,alu,5)
   }
   B(0,base-.077,z,9.913,.07,.116,rail)
   B(0,base-.134,z+.124,9.819,.031,.069,ash)
   if(!near){sheet('name',0,base+.491,z+.05,9.641,1.174);return}
   let x=-4.738
   for(let letter of 'SHAKE SHACK'){
      if(letter===' '){x+=.298;continue}
      k.add(glyph(letter),station.milk,pose.makeScale(1,1.148,1).setPosition(x,base,z))
      const u=x+.336
      B(u,base-.019,z-.009,.073,.157,.102,graySteel)
      x+=({A:.987,E:.828,S:.844,H:.929,K:.94,C:.921})[letter]
   }
 }
 const roofY=z=>4.896-.397*z
 function roof(){
   const top=roofY(-5.021),bottom=roofY(4.732),d=9.753
   const mat=far?ash:station.ripple
   B(0,(bottom+top)*.5,-.144,10.075,.148,hypot(d,top-bottom),far?leaf:pine,0,atan2(top-bottom,d))
   B(0,top-.067,-5.008,10.156,.267,.166,zin)
   B(0,(top-.191)*.5,-5.031,9.948,top+.184,.106,mat)
   for(let s of S){
     // Corrugated end panel triangular in elevation.
     const a=4.945*s
     if(far)B(a,1.501,-.153,.119,3.333,9.672,smoke)
     const pts=[[a,2.846,-5.037],[a,2.846,4.749],[a,bottom,4.749],[a,top,-5.037]]
     let f=new T.BufferGeometry()
     f.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
     f.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(([x,y,z])=>[z,y]),2))
     f.setIndex(s<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);f.computeVertexNormals()
     k.add(f,mat)
     B(5.012*s,(top+bottom)*.5,-.144,.169,.198,hypot(d,top-bottom)+.051,rail,0,atan2(top-bottom,d))
   }
   if(far)return
   title()
   // Five T-shaped lamp heads sit above the planted slope. Their support
   // rails and the gutter follow the pitch, clear of the leaf cards.
   if(near){
     const r=atan2(top-bottom,d)
     for(let i=-2;i<=2;i++){
       const x=i*1.953,z=2.43,h=roofY(z)
       B(x,h+.152,z,.174,.149,.21,graySteel,0,r)
       R(x,h+.16,z,x,h+1.072,z-.059,.024,alu,6)
       R(x,h+1.071,z-.059,x,h+1.096,z-.186,.026,alu,6)
       B(x,h+1.122,z-.201,.429,.069,.147,alu,0,r)
       B(x,h+1.084,z-.217,.389,.021,.126,station.milk,0,r)
       B(x,h+1.135,z-.194,.079,.129,.136,smoke,0,r)
     }
     for(let s of S){
       B(s*4.856,roofY(-.144)+.151,-.144,.128,.131,hypot(d,top-bottom),alu,0,r)
       for(let j=0;j<5;j++){
         const z=-4.79+1.42*j
         R(s*5.047,roofY(z)-.427,z,s*5.099,roofY(z)-.427,z,.042,ash,7)
       }
     }
     B(0,3.483,4.78,10.123,.153,.139,graySteel)
     B(0,3.555,4.799,10.184,.039,.172,alu)
   }
   for(let j=0;j<6;j++){
      const z=-4.308+j*1.528
      B(0,roofY(z)+.086,z,9.951,.082,.131,zin)
      for(let n=0;n<(near?9:6);n++){
         let x=((n+.5)/(near?9:6)-.5)*9.65
         const at=z-.316+rng()*.47,h=roofY(at)
         let w=near?1.673:2.097
         sheet('ivy'+(j+n)%4,x,h+.169,at,w,1.987,0,-1.192,rng()*.132)
         if(near)card(x,h+.257,z+.023,1.452,.18+rng()*.391,m.bloom,rng()*.588,26)
      }
   }
 }
 function canopy(){
   const w=12.787
   B(0,3.051,4.631,w,.144,3.039,smoke)
   B(0,3.211,6.143,w,.339,.116,alu)
   if(far)return
   for(let s of S){
     B(5.639*s,3.051,-.817,1.468,.156,7.722,ash)
     B(6.311*s,3.21,.669,.116,.347,10.81,rail)
     sheet('valence',s*6.386,3.218,.661,10.723,.362,PI*.5*s)
     B(6.324*s,3.396,.641,.163,.033,10.884,rail)
     B(6.315*s,3.027,.641,.162,.047,10.876,alu)
     for(let j=0;j<8;j++)B(5.613*s,2.917,-4.404+j*1.147,1.397,.139,.056,zin)
   }
   if(fine){
      const step=(w-.199)/nameLine.length
      for(let j=0;j<nameLine.length;j++){
         const letter=nameLine[j]
         if(letter===' ')continue
         const x=(j-nameLine.length*.5+.066)*step
         k.add(glyph(letter),station.milk,pose.makeScale(step*1.003,.281,.42).setPosition(x,3.071,6.227))
      }
   }else sheet('valence',0,3.216,6.224,w-.111,.361)
   for(let j of S)B(0,3.212+.19*j,6.156,w+.033,.049,.164,rail)
   for(let j=0;j<5;j++){
      const x=(j-2)*2.624
      R(x,4.662,.939,x,3.372,5.024,.019,rail,6)
      if(near){
         B(x,3.334,5.017,.089,.372,.077,graySteel)
         R(x-.042,3.326,5.026,x+.042,3.326,5.026,.043,alu,7)
      }
   }
   for(let j=-7;j<=7;j++)B(j*.873,2.942,5.648,.047,.105,.934,rail)
   if(!near)return
   // Fixed pickup eyes for the two festoons in madisonCafe.lights.
   for(let x of [-5.91,1.698]){
      B(x,3.481,6.15,.049,.293,.053,zin)
      R(x,3.594,6.136,x,3.594,6.257,.017,rail,6)
   }
   for(let j=-7;j<=7;j++){
      const x=j*.849
      B(x,3.201,6.194,.019,.341,.021,graySteel)
      if(j%2===0){
         B(x,2.918,5.799,.071,.089,.476,ash)
         B(x,2.874,5.799,.059,.025,.452,station.strip)
      }
   }
   for(let j=-6;j<=6;j++)if(j%4)
      sheet('ivy'+(j+10)%4,j*.94,2.982,6.246,.736+.474*rng(),.144+.233*rng())
 }
 function sideWalls(){
   for(let s of S)G(4.946*s,0,-.093,PI*.5*s,()=>{
      B(0,.496,0,9.773,1.096,.099,station.ripple)
      B(0,2.698,0,9.756,.63,.102,station.ripple)
      B(0,.137,.059,9.764,.193,.097,smoke)
      B(0,1.055,.062,9.755,.088,.154,alu)
      B(s*1.9,1.693,0,5.911,1.394,.126,station.ripple)
      card(-s*2.895,1.709,.036,3.639,1.265,station.pane)
      for(let i of [1.069,2.283,3.49,4.747])B(-s*i,1.745,.054,.061,1.449,.087,rail)
      for(let i=0;i<3;i++)B((i*1.823-.022)*s,1.735,.049,.034,3.435,.041,ash)
      B(0,2.361,.065,9.784,.065,.128,rail)
      for(let i=0;i<2;i++){
         let x=s*(.764+1.376*i)
         B(x,1.747,.13,1.319,1.235,.109,smoke)
         sheet('panel'+(i+(s>0?2:0)),x,1.752,.201,1.235,1.178)
         if(near)B(x,2.382,.132,1.332,.051,.287,rail)
      }
      if(!near)return
      B(s*3.462,1.192,.103,1.184,2.361,.074,ash)
      B(s*3.462,1.186,.151,1.074,2.291,.06,zin)
      B(s*3.462,1.615,.191,.468,.632,.04,black)
      B(s*3.462,1.615,.222,.409,.579,.018,blue)
      B(s*3.076,1.135,.238,.031,.373,.092,alu)
      B(s*3.462,.277,.207,1.037,.271,.047,rail)
      for(let j=0;j<3;j++)sheet('ivy'+(j+1),s*(1.032+j*1.046),.78,.151,1.45,.446+rng()*.33)
   })
   if(!near)return
   for(let j=-4;j<=4;j++){
      let x=j*1.109
      B(x,1.725,-5.109,.043,3.507,.092,smoke)
      B(x,4.957,-5.109,.043,2.879,.092,smoke)
   }
   for(let s of S){
      B(s*2.845,2.051,-5.129,2.134,1.643,.144,ash)
      for(let j=0;j<14;j++)B(s*2.845,1.329+j*.109,-5.234,2.044,.047,.161,rail,0,-.412)
   }
   B(0,1.282,-5.181,1.641,2.476,.143,ash)
   for(let s of S){
      B(s*.394,1.268,-5.259,.747,2.386,.043,zin)
      B(s*.098,1.164,-5.321,.031,.476,.084,alu)
   }
 }
 function kitchen(){
    // The line is physically separated from the pass. Clear staff corridor
    // is z=2.68..4.48. All appliances stand behind this working space.
    B(0,.021,0,9.879,.074,9.553,gray)
    B(0,1.488,-.079,9.854,3.052,.112,tile)
    B(0,2.914,2.323,9.838,.129,4.778,0x888777)
    for(let s of S){
       sheet('line',2.42*s,1.596,.021,4.795,2.398)
       B(4.762*s,1.738,.531,.252,2.146,1.116,ash)
       B(4.762*s,2.572,2.12,.281,.193,3.44,stove)
       sheet('stock',s*4.629,1.641,.691,1.359,1.767,-s*PI*.5)
    }
    B(0,.513,1.617,9.43,.937,1.14,ash)
    B(0,.983,1.703,9.637,.084,1.319,station.stainless)
    B(0,2.454,1.287,9.715,.497,1.866,station.stainless)
    B(0,2.369,2.241,9.602,.233,.167,station.stainless)
    B(0,2.237,2.297,9.616,.054,.098,station.strip)
    B(0,1.714,2.036,9.507,.074,.576,station.stainless)
    B(0,1.661,2.251,9.489,.029,.1,station.strip)
    if(near)for(let j=0;j<7;j++){
       let x=-3.964+j*1.303
       column(x,2.004,.012,2.121,2.239,black,5)
       lathe(x,2.004,[[.146,2.052],[.054,2.134],[.034,2.156]],8,0x795239)
       column(x,2.004,.132,2.039,2.057,station.strip,7)
    }
    for(let j of [-2,-1,0,1,2]){
       let u=j*2.261
       B(u,1.408,2.181,.054,.718,.068,ash)
       if(j<2)B(u+.503,2.423,2.341,.847,.017,.023,smoke)
    }
    if(!near)return
    for(let j=0;j<3;j++){
       const x=(j-1)*2.648
       B(x,2.817,3.606,1.524,.085,.286,smoke)
       B(x,2.761,3.606,1.426,.058,.239,station.strip)
       for(let i of S){
         let u=x+i*.664
         if(u>1||u< -3){
            // Separate custard machine and cold beverage dispenser from
            // the central stainless grill. No appliance enters the staff bay.
            B(u,1.489,1.381,1.174,.931,.687,station.stainless)
            B(u,1.505,1.734,1.059,.556,.053,black)
            for(let l of [-1,0,1]){
              const x=u+.331*l
              B(x,1.744,1.81,.251,.166,.074,u>1?l===0?sauce:0x355942:cream)
              B(x,1.626,1.835,.192,.132,.126,smoke)
              B(x,1.496,1.941,.047,.164,.062,ash,0,.208)
              column(x,1.882,.034,1.431,1.571,alu,7)
            }
            B(u,1.164,1.902,1.009,.076,.419,rail)
            B(u,.526,2.196,1.124,.737,.044,station.stainless)
            continue
         }
         B(u,1.173,1.742,1.123,.286,.623,stove)
         B(u,1.329,1.723,1.177,.045,.727,graySteel)
         B(u,1.194,2.073,1.104,.176,.054,station.stainless)
         for(let l=0;l<4;l++)R(u-.397+l*.257,1.197,2.111,u-.397+l*.257,1.197,2.158,.047,l%3?black:sauce,7)
         for(let l=0;l<5;l++)B(u-.449+l*.208,1.364,1.724,.031,.031,.553,smoke)
         B(u,.526,2.193,1.124,.737,.044,zin)
         B(u,.842,2.249,.739,.029,.104,alu)
       }
    }
    for(let s of S){
       B(4.392*s,1.625,1.969,.872,1.193,.547,smoke)
       sheet('stock',4.392*s,1.671,2.254,.815,1.073)
       B(4.392*s,2.193,2.264,.814,.023,.034,station.strip)
    }
    for(let j=0;j<15;j++){
       let x=(j-7)*.487
       if(j%4===2){
          for(let t of S){
             let u=x+t*.095
             column(u,2.092,.065,1.754,1.963,t<0?sauce:0xcf9d39,7)
             column(u,2.092,.036,1.965,2.027,bone,6)
          }
          continue
       }
       if(j%3===1){
          B(x,1.807,2.037,.344,.108,.392,rail)
          B(x,1.882,2.037,.319,.034,.353,cream)
          continue
       }
       B(x,1.873,2.032,.294,.237,.278,paper)
       sheet('sack',x,1.877,2.181,.271,.225)
       if(j%2===0)B(x,1.707,2.335,.144,.191,.016,bone,0,-.181)
    }
 }
 function passDetails(){
   // Keep the signed service bays and the central cook's working space.
   // Tickets print just in front of the stainless warming shelf.
   B(0,1.733,2.344,8.669,.053,.036,ash)
   for(let i=0;i<11;i++){
     const u=-3.674+i*.733+sin(i*3.63)*.192
     if(i===6||i===9)continue
     const q=i%3
     B(u,1.71,2.371,.061,.068,.038,q?rail:sauce,0,-.094)
     B(u,1.603,2.374,.108,.174,.006,cream,0,-.117)
     sheet('order'+q,u,1.604,2.383,.103,.159,0,-.117)
   }
   for(let x of [-1.982,-.681,.631]){
     for(let i=0;i<3;i++){
       const X=x+(i-1)*.297
       column(X,1.855,.094,1.373,1.413,i%2?0x61341d:0x8c5130,8)
       if(i!==1)B(X,1.423,1.852,.141,.008,.144,0xeaae39,.339)
     }
     B(x+.169,1.376,2.043,.109,.018,.207,station.stainless,.421)
     B(x+.251,1.404,2.184,.031,.033,.162,coffee,.421,-.154)
   }
   for(let i=0;i<3;i++){
     const u=[-3.312,2,3.312][i]
     for(let s of S)sheet('tap'+((i+s+1)%2),u+s*.33,1.734,1.852,.132,.133)
   }
   for(let i=0;i<9;i++){
     const u=(i-4)*1.042
     B(u,2.543,2.239,.776,.183,.093,graySteel)
     for(let a=-6;a<=6;a++)B(u+.052*a,2.544,2.289,.011,.149,.01,smoke,0,0,.19)
   }
   for(let i of [-1,0,1]){
     const x=i*2.614
     B(x,2.738,2.866,.646,.422,.064,black,0,-.22)
     sheet('prep',x,2.736,2.914,.59,.369,0,-.22)
     for(let s of S)B(x+s*.201,2.801,2.851,.028,.073,.242,ash)
   }
 }
 function drinksBay(){
   // Side windows were blank despite the open, enclosed staff passage.
   // Put the cold wells against the glass on the two returns. Leave the
   // same clear route behind the order and pickup windows.
   for(const s of S)G(s*4.66,0,3.249,PI*.5*s,()=>{
     B(0,.513,-.103,2.482,.923,.661,ash)
     B(0,.969,-.106,2.513,.073,.716,station.stainless)
     B(0,.757,.223,2.346,.056,.027,rail)
     for(const q of S){
       B(.579*q,.494,.242,1.116,.763,.046,graySteel)
       B(.579*q,.782,.28,.564,.044,.064,alu)
     }
     B(0,1.012,-.233,2.396,.055,.376,smoke)
     B(0,1.906,-.287,2.416,.163,.196,station.stainless)
     B(0,1.817,-.212,2.251,.021,.05,station.strip)
     for(let j=-2;j<=2;j++){
       const u=j*.489
       B(u,1.488,-.344,.032,.943,.051,ash)
       B(u,1.87,-.341,.044,.211,.067,alu)
     }
     for(let i=0;i<10;i++){
       let u=(i-4.5)*.208,n=i<4?0:1
       if(s===-1||i<7){
         const y=1.293+.022*cos(i*2.576)
         lathe(u,-.131,[[.059,1.043],[.069,1.072],[.063,y],[.034,y+.035],[.031,y+.084]],9,n?0x9a4b22:0xe7cb65)
         column(u,-.131,.033,y+.081,y+.112,n?sauce:green,7)
         sheet('tap'+n,u,1.158,-.058,.091,.144)
       }else{
         B(u,1.197,-.151,.164,.313,.165,paper)
         sheet('sack',u,1.197,-.062,.153,.242)
       }
       if(i%3!==1)column(u,-.163,.074,1.429,1.603+.119*sin(i*1.229)**2,i%2?cream:paper,8)
     }
     B(0,1.415,-.183,2.317,.028,.419,rail)
     B(0,1.142,.113,2.431,.043,.026,alu)
     B(.837*s,1.793,.142,.476,.397,.029,iron)
     sheet('advert',.837*s,1.793,.169,.45,.372)
     for(const q of S)column(.837*s+q*.13,.133,.006,1.981,2.362,graySteel,5)
   })
 }
 // The pass uses asymmetric paper boats so the customer actually sees
 // a browned patty, wrinkled lettuce, tomato slices and ridged fries.
 function food(x,z,{B,column,lathe,sheet,fry,sesame,lettuce}){
   const y=1.109,u=x-.073
   B(x,y+.013,z,.387,.026,.254,coffee)
   B(x,y+.027,z,.379,.014,.245,paper)
   sheet('wrap',x,y+.036,z,.366,.229,0,-PI*.5)
   for(const s of S){
     B(x+s*.193,y+.038,z,.014,.053,.252,paper,0,0,-s*.138)
     B(x,y+.035,z+s*.123,.378,.04,.009,paper,0,s*.228)
   }
   lathe(u,z,[[.056,y+.037],[.077,y+.045],[.076,y+.066],[.059,y+.071]],13,0xcc833d)
   column(u,z,.075,y+.066,y+.101,0x5d2a13,13)
   for(let n=0;n<10;n++){
     const a=n*tau/10
     B(u+.071*sin(a),y+.084,z+.072*cos(a),.041,.028+.003*sin(n),.017,n%2?0x54240d:0x783f26,a,.23)
   }
   B(u,y+.103,z,.137,.009,.135,0xffb500,.351)
   for(let j of S){
     B(u+j*.047,y+.095,z+.064,.041,.006,.039,0xe79612,.316,.721)
     column(u+j*.028,z+.021,.051,y+.109,y+.124,sauce,10)
   }
   for(let n=0;n<13;n++)lettuce(u,y+.126,z,n)
   lathe(u,z,[[.074,y+.126],[.079,y+.137],[.076,y+.155],[.066,y+.166],[.04,y+.174],[0,y+.177]],16,0xe49b38)
   column(u,z,.076,y+.132,y+.143,0xf2c869,12)
   for(let j=0;j<(fine?32:12);j++){
     const a=j*2.399,r=.008+sqrt((j+.5)/(fine?32:12))*.055
     const height=r<.04?.17742-r*.075:.17442-(r-.04)*.3077
     sesame(u+sin(a)*r,y+height,z+cos(a)*r,j%2?0xeebc6d:paper,a*2.23)
   }
   const F=x+.106
   B(F,y+.065,z,.127,.059,.122,bone)
   for(let s of S){
     B(F+s*.068,y+.101,z,.009,.092,.123,cream,0,0,-.105*s)
     B(F,y+.088,z+s*.061,.141,.072,.009,cream,0,s*.063)
   }
   sheet('buns',F,y+.089,z+.068,.076,.061)
   for(let j=0;j<13;j++){
     const u=F+((j%4)-1.5)*.027,v=z+floor(j/4)*.029-.037,h=.08+.051*(.5+.5*sin(j*7.84)),a=sin(j*3.93)*.318
     const tint=j%3?0xffbe40:0xe59527
     fry(u,y+.112+h*.5,v,h,a,j*.291,tint,j)
   }
 }
 function drink(x,z,h=.182,straw=false){
   const y=1.106
   lathe(x,z,[[.036,y],[.052,y+h],[0,y+h]],12,0xf3f0e8)
   sheet('buns',x,y+h*.484,z+.048,.071,min(h-.031,.126))
   column(x,z,.055,y+h-.007,y+h+.009,pewter,11)
   if(straw){
     column(x,z,.052,y+h+.008,y+h+.024,x<3.46?0x865334:paper,10)
     R(x,y+h+.013,z,x+.032,y+h+.119,z+.019,.0055,0x83a437,6)
   }else for(let i=1;i<6;i++)column(x,z,.054,y+h-.009-i*.014,y+h-.014*i,alu,9)
 }
 function till(x){
   B(x,1.148,5.032,.286,.063,.283,black)
   B(x,1.264,5.013,.073,.216,.083,black)
   B(x,1.353,5.052,.435,.304,.093,black,0,-.188)
   if(x< -2)sheet('display',x,1.361,5.106,.394,.264,0,-.188)
   B(x-.332,1.179,5.129,.152,.112,.182,smoke,0,-.446)
   B(x-.332,1.243,5.128,.117,.026,.169,0x2f594a,0,-.446)
   for(let j=-1;j<=1;j++)B(x-.332+j*.036,1.234,5.194,.024,.014,.034,j===1?green:pewter,0,-.446)
   B(x+.32,1.192,5.026,.153,.189,.198,ash)
   if(x< -2)B(x+.32,1.321,5.045,.11,.083,.011,pale,0,-.27)
 }
 function counterDetails(){
    // These use the same contact falloff already made for the café tables.
    // All shadows sit on the counter, clear of the pass and the path.
    if(m.cafe?.ao){
       const shade=(x,z,w,d)=>k.plane(x,1.109,z,w,d,m.cafe.ao,0,-PI*.5)
       for(const x of [-2.808,-.691]){
          shade(x,5.026,.612,.497)
          shade(x-.332,5.116,.268,.292)
          shade(x+.32,5.023,.292,.315)
       }
       for(const x of [2.01,2.436,3.961])shade(x,5.026,.443,.32)
       for(const x of [4.547,-1.929,-1.528,-1.169,-.091,2.811])shade(x,5.038,.42,.318)
       for(const x of [3.353,3.503,.327,.471,.615,-4.178,-4.034,-3.89])shade(x,5.127,.177,.169)
       // The tray carries its own two contact shadows.
    }
    // Window hardware and pull-down tracks. Open portions stay clear.
    for(let i=-2;i<=2;i++){
      const x=i*2.434
      for(let y of [1.212,1.569,2.071])R(x,y,4.926,x,y,4.943,.011,station.stainless,6)
      B(x,2.137,4.933,.082,.11,.051,rail)
    }
    for(let x of [-3.442,-2.295,-1.893,-.49,.49,1.965,2.618,3.469]){
      B(x,2.167,4.839,.057,.032,.068,smoke)
      column(x,4.849,.023,2.142,2.155,station.strip,7)
    }
    for(let x of [-1.929,4.547]){
      B(x,1.193,5.063,.228,.176,.167,station.stainless)
      B(x,1.282,5.056,.17,.01,.072,black)
      for(let i=0;i<4;i++)B(x+.009*i,1.32-i*.008,5.069+.013*i,.136,.093,.006,warm,0,-.196+.063*i)
      B(x,1.203,5.151,.132,.036,.009,smoke)
    }
    // Folded menu and a tray of pagers on the ordering side.
    B(-1.528,1.133,5.057,.287,.049,.241,smoke)
    for(let j=0;j<5;j++){
      const y=1.169+j*.026
      B(-1.537,y,5.057,.161,.022,.138,j%2?black:ash,.012*j)
      B(-1.536,y,5.129,.099,.009,.005,j===4?green:sauce)
    }
    B(-1.535,1.292,5.057,.102,.006,.071,green)
    sheet('order0',-1.535,1.296,5.057,.075,.057,0,-PI/2)
    B(-1.169,1.191,4.964,.191,.17,.016,black,0,-.186)
    sheet('advert',-1.169,1.191,4.978,.177,.149,0,-.186)
    B(-1.169,1.112,4.947,.206,.015,.137,black)
    for(let j=0;j<3;j++){
      const x=[2.01,2.436,3.961][j]
      B(x,1.501,5.082,.238,.031,.105,paper,0,-.12)
      B(x,1.486,5.134,.174,.022,.012,coffee)
      sheet('order'+j,x+.052,1.418,5.153,.093,.128,0,0,.061*(1-j))
      B(x+.054,1.48,5.16,.035,.009,.009,alu)
    }
    for(let x of [2.811,-.091]){
      for(let i of S){
        const u=x+.051*i
        column(u,5.02,.043,1.109,1.289,i>0?sauce:0xe1a132,9)
        column(u,5.02,.039,1.288,1.317,cream,8)
        column(u,5.02,.011,1.311,1.373,pale,6)
        B(u,1.19,5.065,.067,.059,.006,cream)
        B(u,1.204,5.069,.044,.016,.004,i>0?sauce:0x586b27)
      }
    }
 }
 function facade(){
   B(0,.513,4.809,9.971,1.092,.288,far?ash:station.ripple)
   B(0,.139,4.967,9.944,.209,.118,smoke)
   B(0,2.609,4.77,9.942,.764,.266,far?zin:station.ripple)
   B(0,1.067,4.934,9.977,.076,.827,far?alu:station.stainless)
   if(far){
     B(0,1.651,4.811,9.929,1.273,.163,dark)
     return
   }
   for(let j=-2;j<=2;j++){
      B(j*2.434,1.66,4.796,.097,3.296,.176,rail)
      if(near)B(j*2.434,1.686,4.901,.031,3.173,.059,alu)
   }
   for(let z of [4.591,4.844])B(0,2.209,z,9.955,.097,.084,rail)
   B(0,1.014,5.349,9.914,.045,.037,zin)
   if(near){
     for(let j=-4;j<=4;j++){
       let X=j*1.066
       B(X,.576,4.959,.014,.776,.018,graySteel)
       for(let i of [0,1])R(X,.229+.649*i,4.962,X,.229+.649*i,4.989,.014,alu,6)
     }
     // A shallow shadow cast below the worktop against the corrugations.
     for(let j=0;j<3;j++)B(0,.985-j*.041,4.967,9.945,.039,.039,[smoke,ash,graySteel][j])
   }
   for(let j=0;j<4;j++){
      const x=[-2.92,-1.08,1.29,3.12][j],s=j<2?-1:1
      const type=j<2?'text0':'text1'
      B(x,2.336,5.01,1.071,.218,.094,smoke)
      sheet(type,x,2.336,5.066,1.033,.193)
      if(!near)continue
      B(x,2.46,5.011,1.123,.029,.106,alu)
      B(x,2.501,4.986,.019,.067,.05,zin)
      // Fixed side lights and the stack of retracted sliding panels. The
      // centre of each service opening is intentionally clear from sill up.
      const a=s*(j===0||j===3?4.15:.239)
      const w=abs(a)>1?1.214:.374
      card(a,1.653,4.788,w,1.104,station.pane)
      for(let t of S){
        B(a+t*w*.5,1.643,4.844,.037,1.104,.072,alu)
        B(a+t*(w*.5-.033),1.639,4.734,.017,1.103,.08,zin)
      }
      B(a,1.94,4.821,w,.028,.043,graySteel)
      B(a,1.094,4.841,w,.036,.071,rail)
      B(a,2.137,4.867,w,.043,.035,alu)
      if(j<2)till(x+(j===0?.112:.389))
      if(j===0||j===2){
         for(let i=0;i<3;i++)drink((j===0?-4.178:.327)+i*.144,5.127,.299-.033*i)
      }
   }
   if(near){
     for(let x of [-4.455,-3.819,3.808,4.441]){
        B(x,1.693,4.97,.631,.819,.103,ash)
        sheet('panel'+[-4.455,-3.819,3.808,4.441].indexOf(x),x,1.692,5.037,.593,.763)
        B(x,2.121,4.963,.622,.021,.192,alu)
     }
     for(let i=0;i<4;i++){
        const x=(i-1.5)*1.274
        B(x,2.727,4.973,1.251,.492,.081,smoke)
        sheet('header'+i,x,2.725,5.024,1.205,.455)
        B(x,2.457,4.992,1.173,.018,.131,alu)
        B(x,2.438,4.993,1.091,.013,.107,station.strip)
     }
     for(let x of [2.01,2.436,3.961]){
        B(x,1.297,5.041,.254,.381,.182,0xc3a679)
        sheet('sack',x,1.301,5.145,.237,.36)
        B(x,1.484,5.039,.265,.059,.159,paper,0,-.11)
     }
     B(2.43,1.685,4.972,.382,.285,.089,smoke)
     // The active number screen shares the changing till texture.
      drink(3.353,5.163,.174,true)
      drink(3.503,5.161,.179,true)
      if(fine){
       for(let i=0;i<5;i++){
         const x=-4.332+.157*i
         column(x,4.59,.047,1.106,1.318,i%2?0xd39e34:sauce,7)
         column(x,4.59,.02,1.32,1.367,pale,6)
       }
     }
   }
 }
 function toGo(){
   const board=window.MadisonOrder
   const d=board.prepare(k,station,m,origin,A)
   const unit=new T.BoxGeometry(),rgb=new T.Color(),mat=new T.Matrix4()
   function paint(g,tone,matrix){
      const a=g.attributes
      if(!a.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(a.position.count*3),3))
      const data=a.color.array
      rgb.set(tone)
      for(let i=0;i<data.length;i+=3)rgb.toArray(data,i)
      k.add(g,d.meal,matrix)
   }
   function rot(x,y,z,w,h,b,ry=0,rx=0,rz=0){
      mat.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      return mat.scale(vec.set(w,h,b)).setPosition(x,y,z)
   }
   const box=(x,y,z,w,h,b,c,ry,rx,rz)=>paint(unit,c,rot(x,y,z,w,h,b,ry,rx,rz))
   function spin(x,z,profile,n,c){
      const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
      paint(g,c,mat.makeTranslation(x,0,z))
   }
   function post(x,z,r,lo,hi,c,n=10){
      const g=new T.CylinderGeometry(r,r,hi-lo,n)
      paint(g,c,mat.makeTranslation(x,(lo+hi)*.5,z))
   }
   const print=(id,x,y,z,w,h,yaw,rx,rz)=>sheet(id,x,y,z,w,h,yaw,rx,rz,d.liner)
   // A crinkle-cut face changes width and height along the fry. Use a
   // bevelled section so the salted ridges catch light as the tray moves.
   function fry(x,y,z,h,slope,twist,tint,index){
      const p=[],ix=[],segments=fine?17:9,n=fine?8:4
      for(let j=0;j<=segments;j++){
         const t=j/segments,bevel=j===0||j===segments?.733:1
         const ridge=1+sin(t*PI*(fine?14:6)+index*.151)*.17
         const bend=sin(t*PI)*sin(index*9.554)*.0034
         for(let l=0;l<n;l++){
            const angle=tau*(l+.5)/n
            p.push(.009622*bevel*cos(angle)+bend,h*(t-.5),.01052*bevel*ridge*sin(angle))
            if(j){
               const a=j*n+l,b=j*n+(l+1)%n
               ix.push(a-n,a,b-n,b-n,a,b)
            }
         }
      }
      for(let l=1;l<n-1;l++){
         let v=segments*n
         ix.push(0,l,l+1,v,v+l+1,v+l)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setIndex(ix)
      paint(g,tint,rot(x,y,z,1,1,1,twist,.121,slope))
   }
   const seed=new T.SphereGeometry(1,6,4)
   function sesame(x,y,z,hue,a){
      paint(seed,hue,rot(x,y,z,.00148,.000739,.00354,a,.041,.117))
   }
   // Curled, leaves around the outer edge of the patty.
   function lettuce(x,y,z,j){
      const u=[],f=[],n=6
      for(let i=0;i<=n;i++)for(let row=0;row<=2;row++){
         const a=j*tau/13+(i/n-.5)*.766
         const r=.044+row*.022+.0041*sin((i+1)*(j+1))
         const drop=.0056*row*sin(i*3.839+j)+.0041*cos(i+j*7.32)
         u.push(x+r*sin(a),y+drop,z+r*cos(a))
         if(i&&row){
            const t=i*3+row
            f.push(t-4,t-3,t-1,t-1,t-3,t)
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(u,3))
      g.setIndex(f)
      paint(g,[0x71952b,0xa8c64a,0x518626,0x3c651c][j%4],mat.identity())
   }
   food(1.18,5.142,{B:box,column:post,lathe:spin,sheet:print,fry,sesame,lettuce})
   if(d.shade){
      k.plane(1.18,1.108,5.142,.646,.396,d.shade,0,-PI*.5)
      k.plane(1.18,1.109,5.142,.486,.297,d.shade,0,-PI*.5)
   }
   board.printout(d,flat,k)
 }
 function shack(){
    G(78.04,0,-100.84,-.772,()=>{
       if(!near){
         roof();canopy();facade()
         if(!far){sideWalls();kitchen()}
         return
       }
       phases(roof,canopy,facade,sideWalls,kitchen,passDetails,drinksBay,counterDetails,toGo)
    })
 }
 return {shack}
}

// A guest order shares one till, a thermal printout and a single physical
// tray. The geometry stays resident in the near park group. Only the tray
// and its liner change frame when picked up and set on a café table.
window.MadisonOrder=(()=>{
 const {abs,min,max,sin,cos,hypot,atan2,PI}=Math
 const service=new WeakMap(),batches=new WeakMap()
 const approach=.409,wait=3.893,slide=.586,dine=2.66
 const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
 const trayside=1.18,pass=5.142,height=1.109
 let chair
 function init(offset){
    const cafe=window.MadisonCafe,table=cafe?.tables[14]
    if(!table)return
    // The first south-facing table to the left of the return lane.
    // The guest enters from its side. Both chairs are clear of diners.
    const [x,z,,h]=cafe.seats[28],dx=x-offset[0],dz=z-offset[1]
    chair={site:'madisonSquare',name:'Shake Shack',x:dx,z:dz,eye:h+.773,
       gate:[dx-.388,dz-.876,.032],yaw:atan2(table.x-x,z-table.z),pitch:-.377,fov:76}
 }
 function prepare(k,station,m,origin,A){
    let d=service.get(k.shared||k)
    if(d)return d
    const {T}=k
    const index=window.MadisonCafe
    const tables=[]
    for(const table of index?.tables||[]){
       if(table.y!==.032||index.occupied?.(table.i))continue
       const [x,z]=origin(table.x,table.z)
       tables.push({x,z,y:table.y+.764,a:A+table.a,i:table.i})
    }
    const meal=new T.MeshStandardMaterial({vertexColors:true,roughness:.717}),liner=station.lit.clone()
    const shade=m.cafe?.ao?.clone()
    meal.name='Shake Shack · lunch';liner.name='Shake Shack · tray liner'
    k.inMotion?.(meal);k.inMotion?.(liner)
    const pos=new T.Matrix4(),reverse=new T.Matrix4(),plate=new T.Matrix4()
    let pen
    const map=k.tex(512,256,c=>{pen=c})
    const display=new T.MeshBasicMaterial({map})
    const receipt=new T.MeshStandardMaterial({map,roughness:.915,side:T.DoubleSide})
    display.name='Shake Shack · order board';display.userData.noShadow=true
    receipt.name='Shake Shack · receipt'
    d={k,meal,liner,shade,pos,reverse,plate,map,display,receipt,pen,tables,
       n:23,state:0,start:-300,picked:-300,atTable:-300,finished:-300,boost:0,
       lastDraw:'',prompt:{label:'',trigger:()=>press(d)},hover:null,target:null,
       bill:new T.Matrix4(),slot:new T.Matrix4(),home:new T.Matrix4(),
       anchor:new T.Vector3(),paper:new T.Vector3(),tray:new T.Vector3(),
       u:0,v:0,px:0,pz:0}
    service.set(k.shared||k,d)
    stamp(d)
    return d
 }
 function stamp(d){
    // Reserve the strip on the right for the receipt. Both service
    // windows use the same display and only redraw on a state change.
    const {pen:g,state,n}=d,t=d.k.time?.value||0
    const remain=max(0,Math.ceil(wait-t+d.start))
    const count=state===1?remain:0
    const key=n+'/'+state+'/'+count
    if(key===d.lastDraw||!g)return
    d.lastDraw=key
    const id=String(n).padStart(3,'0')
    const ready=state===2,hot=state===1,idle=!state
    const green='#a6d45f',dark='#193129',paper='#fbf5e4',white='#f6fff2',ink='#2a2825'
    function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
    function text(s,x,y,size,color,w,align='center',family='Arial',weight=700){
       g.font=weight+' '+size+'px '+family;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,w)
    }
    rect(0,0,512,256,dark)
    rect(3,3,260,28,green)
    text('MADISON SQUARE PARK',133,18,17,dark,251)
    let names=idle?['ShackBurger','Crinkle Cut Fries','Pickup on right']:['ShackBurger','Crinkle Cut Fries','Order  #'+id]
    for(let i=0;i<3;i++){
       text(names[i],14,51+31*i,21,i===2?green:white,218,'left','Arial',i===2?700:500)
       if(i<2)text('× 1',252,51+31*i,20,green,52,'right')
    }
    rect(4,136,258,35,hot?'#ffcd75':green)
    text(idle?'ORDER HERE':hot?'ON THE GRILL':ready?'READY AT PICKUP':'THANK YOU',133,155,21,dark,249)
    rect(270,0,242,174,hot?'#39312a':dark)
    text(idle?'PICK UP':hot?'COOKING':ready?'READY':'ENJOY!',391,25,28,hot?'#ffcd75':green,217)
    text(idle?'→':hot?count+' s':'#'+id,391,84,idle?88:78,white,225)
    text(idle?'ORDER ON THE LEFT':hot?'#'+id+'  ·  PLEASE WAIT':ready?'COLLECT HERE':'MADISON SQUARE',391,147,18,white,222)
    rect(0,180,512,76,paper)
    // The printed receipt lies across this horizontal strip. Rotate into
    // its long axis as it feeds upwards from the printer.
    g.save();g.translate(0,256);g.rotate(-PI/2)
    text('SHAKE SHACK',38,13,9,ink,70,'center','monospace')
    text('MADISON SQ',38,25,8,ink,70,'center','monospace')
    text('#'+id,38,49,24,ink,69,'center','monospace')
    text('1 BURGER',7,72,9,ink,65,'left','monospace')
    text('1 FRIES',7,84,9,ink,65,'left','monospace')
    for(let j=0;j<25;j++)rect(8+j*2.48,94,1+j%3*.427,17,ink)
    text('PICK UP  →',38,119,9,ink,68,'center','monospace')
    g.restore()
    d.map.needsUpdate=true
 }
 function printout(d,plane,k){
    function label(material,x,y,z,w,h,u,v,sw,sh,pitch=0,rot=false){
       const g=plane.clone(),uv=g.attributes.uv
       for(let j=0;j<4;j++){
         const a=uv.getX(j),b=uv.getY(j)
         uv.setXY(j,(u+sw*(rot?b:a))/512,1-(v+sh*(rot?1-a:1-b))/256)
       }
       const m=d.plate.makeRotationX(pitch).scale(d.tray.set(w,h,1)).setPosition(x,y,z)
       k.add(g,material,m)
    }
    const p=-.691
    label(d.display,p,1.361,5.106,.394,.264,2,2,261,170,-.188)
    label(d.display,2.43,1.686,5.033,.363,.256,272,3,237,166)
    // A real narrow slot keeps the hidden portion of the moving ticket
    // behind the casing. At full travel its lower edge remains inside.
    k.box(p+.32,1.289,5.037,.142,.009,.024,0x181d1f)
    label(d.receipt,p+.32,1.364,5.037,.092,.156,1,181,128,73,0,true)
    d.home.copy(k.frame()).multiply(d.pos.makeTranslation(trayside,height,pass))
    d.reverse.copy(d.home).invert()
    d.anchor.setFromMatrixPosition(d.home)
    d.bearing=atan2(d.home.elements[8],d.home.elements[10])
    d.slot.copy(k.frame()).multiply(d.pos.makeTranslation(p+.32,1.287,5.037))
    d.paper.setFromMatrixPosition(d.slot)
    if(k.parent)batches.set(k.parent,{d,parts:null})
 }
 function advance(d,t){
    if(d.state===1&&t>=d.start+wait)d.state=2
    if(d.state===5&&t>d.finished+dine)d.state=0
    if(d.state&&t-d.start>246)d.state=0
 }
 function press(d){
    const t=d.k.time.value
    advance(d,t)
    if(t-d.lastPress<.29)return
    d.lastPress=t
    if(!d.state){
       d.n=d.n%99+1;d.start=t;d.state=1
       d.target=null
    }else if(d.state===1||d.state===2&&d.u<.06){
       if(d.v>7.13||d.u<.06){d.state=0;return}
       d.start=min(d.start,t-wait+.36)
    }else if(d.state===2){
       d.picked=t;d.state=3
    }else if(d.state===3&&d.hover){
       d.target=d.hover;d.atTable=t;d.state=4
       d.fromX=d.px;d.fromY=d.py;d.fromZ=d.pz;d.fromA=d.pa
    }else{
       d.finished=t;d.state=5
    }
 }
 function carrying(k){return service.get(k.shared||k)?.state===3}
 function stop(k,x,z,y){
    const d=service.get(k.shared||k)
    if(!d||abs(x+206)>32||abs(z+2357)>25||abs(y-d.anchor.y-.578)>.58)return null
    const now=k.time.value
    advance(d,now)
    if(d.state===5)return null
    const a=d.bearing,c=cos(a),s=sin(a),p=x-d.anchor.x,q=z-d.anchor.z
    d.u=p*c-q*s+trayside;d.v=p*s+q*c+pass
    const register=d.u<.06&&d.u> -2.332,pickup=d.u>=.06&&d.u<2.521
    const counter=(register||pickup)&&d.v>5.237&&d.v<7.046
    if(!d.state&&!counter)return null
    if(d.state<3&&!counter)return null
    if(d.state===3){
       d.hover=null
       let nearest=1.753
       for(let table of d.tables){
          const r=hypot(table.x-x,table.z-z)
          if(r<nearest){nearest=r;d.hover=table}
       }
    }
    if(d.state===4&&(!d.target||hypot(d.target.x-x,d.target.z-z)>2.34))return null
    const id='#'+String(d.n).padStart(3,'0')
    const label=!d.state?'Order a ShackBurger & fries':
       d.state<3&&register?'Cancel '+id+' · pick up on right':
       d.state===1?'Check '+id+' · '+max(1,Math.ceil(wait-now+d.start))+' s':
       d.state===2?'Pick up '+id:
       d.state===3?(d.hover?'Set lunch on table':'Eat here · or find an empty table'):'Finish lunch'
    d.prompt.label=label
    return d.prompt
 }
 function draw(group,eye,site){
    const rec=batches.get(group)
    if(!rec)return
    const {d}=rec,t=d.k.time.value
    advance(d,t)
    if(!rec.parts){
       rec.parts=group.children.filter(o=>o.material===d.meal||o.material===d.liner||o.material===d.shade)
       rec.paper=group.children.find(o=>o.material===d.receipt)
    }
    const {parts,paper}=rec
    if(d.state===3&&(abs(eye.x+206)>32||abs(eye.z+2357)>25||abs(eye.y-d.anchor.y-.578)>.68))d.state=0
    if(rec.cold&&d.state===0)return
    rec.cold=d.state===0
    stamp(d)
    const elapsed=t-d.start
    if(paper){
       paper.visible=d.state>0&&d.state<3
       if(paper.visible){
          const f=smooth((elapsed-.197)/.757)
          paper.matrix.makeTranslation(0,-.153*(1-f),0)
          paper.matrixWorldNeedsUpdate=true
       }
    }
    let x=d.anchor.x,y=d.anchor.y,z=d.anchor.z,a=d.bearing,visible=true
    const blend=(u,v,w,b,r)=>{
       x+=(u-x)*r;y+=(v-y)*r;z+=(w-z)*r
       a+=atan2(sin(b-a),cos(b-a))*r
    }
    if(d.state===1){
       const f=smooth((elapsed-wait+slide)/slide)
       visible=f>0
       x-=sin(a)*.492*(1-f);z-=cos(a)*.492*(1-f)
       y+=.044*sin(PI*f)
    }
    const standing=d.state===3||d.state===5&&!d.target
    if(standing){
       const yaw=-d.k.camera.rotation.y,f=smooth((t-d.picked)/approach)
       const reach=.43,drop=.373+.008*sin(t*4.21)
       blend(eye.x+sin(yaw)*reach,eye.y-drop,eye.z-cos(yaw)*reach,-yaw,f)
    }else if(d.state>=4&&d.target){
       const r=smooth((t-d.atTable)/.433),table=d.target
       x=d.fromX;y=d.fromY;z=d.fromZ;a=d.fromA
       const target=table.a,face=cos(target-a)<0?target+PI:target
       blend(table.x,site.Y+table.y,table.z,face,r)
       y+=.067*sin(r*PI)
    }
    if(d.state===5){
       const r=smooth((t-d.finished)/.719)
       visible=r<1
       if(standing)y-=.521*r
    }
    d.px=x;d.py=y;d.pz=z;d.pa=a
    const m=d.pos.makeRotationY(a).setPosition(x,y,z).multiply(d.reverse)
    for(const part of parts){
       const shade=part.material===d.shade
       part.visible=visible&&(!shade||!standing&&d.state!==1&&(d.state!==4||t-d.atTable>.433))
       if(!part.visible)continue
       part.matrix.copy(m);part.matrixWorldNeedsUpdate=true
       part.castShadow=!standing&&!shade&&part.material===d.meal
    }
 }
 return {get seat(){return chair},init,prepare,service,batches,draw,carrying,printout,stop}
})()
