'use strict'
// East River South. Retain each surveyed podium, roof plate and shop aperture.
// CitySurvey binds those to city materials, terrain and the navigation index.
;(()=>{
 const {sin,cos,PI,min,max,abs,hypot,round,floor,ceil}=Math,S=[-1,1],half=PI*.5
 const W=0xffffff,black=0x242321,oak=0x774229,rose=0x5c2d21,brass=0xbc9154,bone=0xe9d6ad,
   ivory=0xffedcd,lead=0x555454,cream=0xe9dfc3,iron=0x3e403e,brown=0x754734,tan=0xb19373
 const sites=[
   [1080800,"PETE’S TAVERN","IRVING PLACE   •   1864",0x345441,0x732923,0xe5cca3],
   [1004265,"CLINTON ST.","BAKING COMPANY",0xb42f23,0x902b20,0xf8e7c8],
   [1004413,"CASA ADELA","COMIDA CRIOLLA",0x286474,0xa13628,0xffeed2],
   [1079701,"PIANOS","158  LUDLOW   •   LIVE",0x932821,0x562326,0x70443a],
   [1005121,"THE RABBIT","BOOKS  &  BAR",0x355044,0x434935,0xdfd0b0]
 ]
 const which=id=>sites.findIndex(v=>v[0]===Number(id))
 function prepare(k){
   if(k.shared.riverKit)return k.shared.riverKit
   const {T}=k,uv=[],rng=k.rng(3117)
   const map=k.tex(1024,1024,g=>{
     const box=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)}
     const label=(s,x,y,w,n,c,font='Georgia',weight='bold')=>{
       g.fillStyle=c;g.font=weight+' '+n+'px '+font;g.textAlign='center';g.textBaseline='middle'
       g.fillText(s,x,y,w)
     }
     const dot=(x,y,r,t)=>{g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=t;g.fill()}
     const gold='#fad99d',ink='#241f1b'
     function cell(idx,x,y,w,h,draw){
       g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
       uv[idx]=[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024]
       draw();g.restore()
     }
     for(let i=0;i<5;i++){
       cell(i,i%2*512,floor(i/2)*128,512,128,()=>{
         const [,name,sub,c]=sites[i]
         box(0,0,512,128,'#'+c.toString(16));box(7,7,498,114,gold);box(9,9,494,110,'#'+c.toString(16))
         label(name,256,55,462,i===3?82:60,'#fff5df',i===1||i===3?'Arial':'Georgia')
         label(sub,256,99,433,22,gold,'Arial')
       })
     }
     cell(5,512,256,512,128,()=>{
       box(0,0,512,128,'#104e7c')
       label('NYCHA',87,55,137,40,'white','Arial')
       label('NEW YORK CITY',87,88,135,14,'white','Arial')
       box(175,12,2,104,'white')
       label('RESIDENTS',341,48,300,40,'white','Arial')
       label('AND GUESTS',341,91,310,31,'white','Arial')
     })
     const lines=[
       ['ON DRAFT','Lager','Amber ale','Pale ale','Porter','Bitter'],
       ['BREAKFAST','Blueberry pancakes','Maple butter','Buttermilk biscuit','Eggs Benedict','Fresh orange juice'],
       ['ESPECIALES','Pollo asado','Mofongo','Pernil','Arroz con gandules','Pasteles'],
       ['LUDLOW','LIVE','DJs','UPSTAIRS','TONIGHT','Lower East Side'],
       ['THE RABBIT','Book club','Fiction','New arrivals','In translation','Wine by the glass']
     ]
     for(let i=0;i<5;i++)cell(6+i,192*i,384,192,222,()=>{
       box(0,0,192,222,i===2?'#273760':'#253231')
       box(5,5,182,1,gold);box(5,216,182,1,gold)
       lines[i].forEach((s,j)=>label(s,96,j*33+28,173,j?18:26,j?'#f4ebd2':gold,'Georgia',j?'italic':'bold'))
     })
     cell(11,960,384,64,64,()=>box(0,0,64,64,'white'))
     for(let i=0;i<24;i++)cell(i+12,128*(i%8),610+136*floor(i/8),128,136,()=>{
       box(0,0,128,136,'#a89e94')
       if(i===0||i===1){
         for(let n=0;n<8;n++)for(let j=-1;j<5;j++){
           const x=j*32+(i?n%2*16:0),y=n*17
           box(x,y,31.1,16,i?'#f8f7f1':'#e5ddd0')
           if(i===0){
             box(x+15,y,1,17,'#9e9990');box(x+12,y+4,7,7,ink)
           }else box(x+1,y+1,29,1,'white')
         }
       }else if(i===2){
         for(let n=0;n<4;n++)for(let j=0;j<4;j++){
           const x=j*32,y=n*34
           box(x,y,31,33,'#e8dfcd')
           for(let r of [12,10,8,6,4])dot(x+15,y+16,r,r%4?'#ededdb':'#bcb4ac')
         }
       }else if(i===3){
         for(let j=0;j<24;j++){
           const x=j*5.333
           box(x,0,5,136,['#f4ce9e','#ecc48a','#edad62','#e7b97d'][j%4])
           box(x,floor(rng()*128),6,1,'#846443')
           for(let h=0;h<4;h++)box(x+rng()*4,rng()*120,.5,12,'#ad8050')
         }
       }else if(i===4){
         for(let n=0;n<14;n++)for(let j=-1;j<6;j++)box(j*24+n%2*12,n*9.7,23,8.9,['#965437','#6a372a','#bb744f','#864128','#8b4830'][floor(rng()*5)])
       }else if(i===5){
         for(let i=0;i<5;i++)box(0,i*27.2,128,28,i%2?'#f8efda':'#bc1b22')
         g.beginPath();g.moveTo(0,0);g.lineTo(73,68);g.lineTo(0,136);g.fillStyle='#23579a';g.fill()
         g.beginPath()
         for(let j=0;j<10;j++){let a=j*PI*.2,r=j%2?8:19;g.lineTo(24+r*sin(a),68-r*cos(a))}
         g.fillStyle='white';g.fill()
       }else if(i===6||i===7){
         box(0,0,128,136,i===7?'#674034':'#1d2b32')
         for(let j=0;j<4;j++)for(let l=0;l<18;l++){
           const x=l*7.1,y=j*34,t=rng()*12
           box(x,y+t,6.3,32-t,['#cd885c','#efe0c8','#35616d','#873441','#956146','#6a7740','#ccab7e'][floor(rng()*7)])
           box(x+1,y+3+t,4,1,gold);box(x+3,y+6+t,.8,14,'#ded8be')
           box(x,y+32,8,3,'#b58551')
         }
       }else if(i===8){
         box(0,0,128,136,'#634337')
         for(let j=0;j<10;j++)for(let n=0;n<3;n++){
           let x=1+j*12.8,y=n*45
           box(x+1,y+11,9,31,ink);box(x+4,y+3,4,13,ink);box(x+4,y+2,4,3,gold)
           box(x+1,y+22,9,11,n%2?gold:'#b0482d');box(x+3,y+25,5,1,'#fffdfa')
           box(0,y+41,128,4,'#aa704e')
         }
       }else if(i===9){
         box(0,0,128,136,'#751909')
         for(let j=0;j<4;j++){
           let y=j*32+20
           box(0,y,128,2,'#f8bb62')
           for(let n=0;n<5;n++){const x=n*25+13;dot(x,y,12,'#dc651d');dot(x+4,y-3,6,'#fea032');dot(x-3,y+5,5,'#aa4015')}
         }
       }else if(i<=15){
         const a=['JAZZ','LIVE','POETRY','LES','BEATS','NOISE'][i-10],c=['#924528','#40717a','#aea05e','#423652','#903d5c','#b42d23'][i-10]
         box(0,0,128,136,c);dot(76,75,39,ink);dot(76,75,22,gold);dot(76,75,9,ink)
         label(a,64,28,117,42,'white','Arial')
         label('NEW YORK',64,119,108,16,'white','Arial')
       }else{
         box(0,0,128,136,'#c8bba3')
         for(let j=0;j<10;j++){
           const x=j*14,y=12+floor(rng()*55)
           box(x,y,14,126,['#776754','#98907e','#433930'][j%3]);box(x-2,y,17,3,ink)
           for(let q=0;q<5;q++)box(x+4,y+8+q*12,5,7,rng()<.24?gold:'#c7b999')
         }
         box(0,100,128,37,'#8b7861')
         for(let j=0;j<6;j++){const x=rng()*116,y=94+rng()*22;dot(x,y,3,ink);box(x-3,y+3,6,13,ink)}
       }
     })
     for(let i=0;i<19259;i++)box(floor(rng()*1024),floor(rng()*1024),1,1,i%2?'rgba(32,10,10,.16)':'rgba(251,247,238,.072)')
   })
   return k.shared.riverKit={uv,baked:new T.MeshBasicMaterial({map,vertexColors:true}),paint:new T.MeshStandardMaterial({map,vertexColors:true,roughness:.68})}
 }

 // Shop-specific geometry and furniture collision share a single plan.
 function enter(k,p){
   let i=which(p.id)
   if(i<0)return
   const a=p.w*.5,D=p.depth,F=D-1.96,pub=i===0||i===3,books=i===4
   p.manual=true
   p.walls=[[-a,-D,a,-F]]
   p.staff=[{x:-.31,z:-D+.75,ry:.157,y:0}]
   p.suite=[]
   for(const s of S){
     const type=books&&s<0?'shelf':pub&&s>0?'bar':'booth'
     const wide=type==='shelf'?.56:type==='bar'?1.85:1.99
     const l=F-1.14,m=type==='booth'?max(1,floor(l/1.41)):ceil(l/.729)
     p.suite.push([type,s,m,l])
     p.walls.push([s>0?a-wide:-a,-F+.04,s>0?a:wide-a,-1.06])
     p.walls.push([s>0?a-1.36:-a,-1.02,s>0?a:-a+1.36,-.136])
     if(s===-1&&!books)p.staff.push({x:-a+.418,y:0,seat:.476,ry:half,z:-1.116-l*.5/m,role:'seat'})
     if(books&&s<0)p.staff.push({x:-a+1.043,z:-2.482,y:0,ry:-1.49,role:'browse'})
   }
 }
 function room(k,p){
   if(!p.suite)return false
   const i=which(p.id),[,,,paint,seat,wall]=sites[i]
   const {T}=k,{baked,uv}=prepare(k),A=p.w*.5,H=p.h,D=p.depth,F=D-1.96
   const saloon=i===0,bake=i===1,casa=i===2,music=i===3,books=i===4
   const trim=saloon?rose:music?black:casa?paint:oak,rng=k.rng(+p.id)
   const warm=saloon||music,light=music?.79:saloon?.88:1
   const xyz=[],ix=[],tex=[],C=[],color=new T.Color()
   function quad(a,b,c,d,col,index=11,f=1){
     const n=xyz.length/3,[u,v,U,V]=uv[index]
     xyz.push(...a,...b,...c,...d)
     ix.push(n,n+1,n+2,n,n+2,n+3);tex.push(u,v,U,v,U,V,u,V)
     color.setHex(col)
     for(let [x,y,z] of [a,b,c,d]){
       const h=max(0,min(1,1+z*.277))
       const edge=min(1,max(.31,(A-abs(x)+.39)*1.38),max(.35,(D+z+.33)*1.26))
       const base=.48+.246*max(0,1-abs(1.86-y))+.36*h
       const floorLight=min(.821,.37+max(0,F+z)*.273,.34+.21*(A-abs(x)))
       const u=light*f*base*edge*(y<.044?floorLight:y>H-.08?.82:1)
       C.push(color.r*u,color.g*u*(.885+.1*h),color.b*u*((music?.92:.735)+.24*h))
     }
   }
   function face(x,y,z,w,h,col,index=11,r=0,f=1){
     let c=cos(r)*w*.5,s=sin(r)*w*.5,b=y-h*.5,t=b+h
     quad([x-c,b,z+s],[x+c,b,z-s],[x+c,t,z-s],[x-c,t,z+s],col,index,f)
   }
   function flat(x,y,z,w,d,col,index=11,f=1){
     let u=x-w*.5,v=z+d*.5,U=u+w,V=v-d
     quad([u,y,v],[U,y,v],[U,y,V],[u,y,V],col,index,f)
   }
   function box(x,y,z,w,h,d,col,I=11,f=1){
     face(x,y,z+d*.5,w,h,col,I,0,f)
     face(x,y,z-d*.5,w,h,col,I,PI,.79*f)
     face(x+w*.5,y,z,d,h,col,I,half,.84*f)
     face(x-w*.5,y,z,d,h,col,I,-half,.73*f)
     flat(x,y+h*.5,z,w,d,col,I,f*1.45)
     flat(x,y-h*.5,z,w,-d,col,I,f*.49)
   }
   function pot(x,y,z,r,h,col,t=r,n=8,f=1){
     for(let j=0;j<n;j++){
       let a=j*2*PI/n,b=(j+1)*2*PI/n,c=sin(a),s=cos(a),u=sin(b),v=cos(b)
       let l=[x+t*c,y+h,z+t*s],m=[x+t*u,y+h,z+t*v]
       quad([x+r*c,y,z+r*s],[x+r*u,y,z+r*v],m,l,col,11,f*(.97+.28*c+.12*s))
       if(j>0&&j<n-1)quad([x,y+h,z+t],l,m,m,col,11,1.4*f)
     }
   }
   function lamp(x,z,y,shade){
     pot(x,y+.06,z,.009,H-y-.06,black,.009,5)
     pot(x,y,z,.219,.131,shade,.083,12,1.84)
     pot(x,y-.082,z,.075,.086,ivory,.115,9,3.7)
     pot(x,y+.114,z,.034,.065,brass,.046)
   }
   function plate(x,z,h= .806){
     pot(x,h,z,.11,.021,cream,.138,11)
     pot(x,h+.022,z,.092,.032,bake?0xbb773f:casa?0xdc8338:0xba753c,.077,10)
     pot(x,h+.049,z,.046,.016,bake?bone:casa?0x773818:0x8e321d,.044)
     pot(x,h,z+.217,.04,.113,bake?W:brass,.046)
     pot(x,h+.114,z+.217,.039,.003,bake?0x532f18:0xcc8a44)
     box(x+.189,h+.006,z,.017,.012,.179,0xbcc0bb)
   }
   const floorMap=saloon?12:casa||bake?13:15
   const nx=ceil(A),nz=ceil(D*.58),dx=2*A/nx,dz=D/nz
   for(let x=0;x<nx;x++)for(let z=0;z<nz;z++){
     flat((x+.5)*dx-A,0,-(z+.5)*dz,dx,dz,music?0xa38b78:ivory,floorMap)
     flat((x+.5)*dx-A,H,-(z+.5)*dz,dx,-dz,music?0x6f6258:ivory,saloon?14:13)
   }
   box(0,.014,.016,1.514,.029,.154,lead)
   flat(0,.005,-.612,1.392,.901,black)
   for(let n=-4;n<=4;n++)flat(0,.009,-.576+n*.081,1.291,.033,lead,11,.637)
   face(0,(H+p.head)*.5,-.009,2*A,H-p.head,wall,11,PI)
   for(const s of S){
     for(let q=0;q<nz;q++){
       for(let y=0;y<2;y++)face(s*A,(y+.5)*H/2,-(q+.5)*dz,dz,H/2,wall,music||books?16:casa||bake?13:11,-s*half,1.76)
     }
     box(s*(A-.038),H-.068,-D*.5,.108,.139,D-.01,trim)
     box(s*(A-.029),.633,-D*.5,.068,1.242,D-.01,trim,saloon?15:11)
     box(s*(A-.064),1.28,-D*.5,.088,.045,D,brass)
     box(s*(A-.653),.389,-.54,1.25,.749,.792,trim)
     box(s*(A-.653),.795,-.54,1.281,.055,.847,bone)
     if(!books)plate(s*(A-.884),-.622,.824)
     else face(s*(A-.651),1.274,-.53,1.257,.903,W,s===1?18:19)
     lamp(s*(A-1.07),-.52,2.339,brass)
   }
   for(const [type,s,n,l] of p.suite){
     if(type==='shelf'){
       let h=H-.32
       box(-A+.24,h*.5,-F+l*.5+.063,.423,h,l,oak)
       for(let j=0;j<3;j++){
         face(-A+.454,h*.5,-F+l*(j+.5)/3+.063,l/3,h,W,j%2?18:19,half,1.94)
         box(-A+.484,h*.5,-F+l*j/3+.063,.1,h,.061,oak)
       }
       for(let j=0;j<5;j++)box(-A+.473,j*h*.25,-F+l*.5+.063,.125,.041,l+.06,oak)
       for(let j=0;j<27;j++){
         const x=-A+.48,z=-F+.176+(l-.254)*rng(),h0=.256+rng()*.122
         box(x,.793+h0*.5,z,.083,h0,.051,[paint,seat,ivory,oak,brass][j%5])
       }
       continue
     }
     const center=-1.115-l*.5
     if(type==='bar'){
       box(A-.483,.507,center,.893,1.011,l,trim,15)
       box(A-.56,1.056,center,1.021,.087,l,saloon?rose:lead)
       box(A-1.065,1.029,center,.032,.047,l,brass)
       box(A-1.134,.249,center,.046,.047,l,brass)
       for(let j=0;j<ceil(l*.65);j++){
         const w=l/ceil(l*.65),z=-1.115-(j+.5)*w
         box(A-.182,1.854,z,.253,1.33,w-.02,trim)
         face(A-.316,1.86,z,w-.124,1.234,W,20,-half,2.03)
         box(A-.342,2.461,z,.139,.047,w,brass)
         box(A-.342,1.229,z,.139,.047,w,brass)
       }
       for(let j=0;j<n;j++){
         const z=-1.115-(j+.5)*l/n,x=A-1.477
         pot(x,.012,z,.216,.047,black,.144)
         pot(x,.052,z,.044,.649,brass)
         pot(x,.69,z,.199,.082,seat,.21)
         pot(x+.663,1.102,z,.043,.176,0xb17942,.064,7,1.42)
         if(j%2===0)lamp(A-.893,z,2.209,music?paint:brass)
       }
     }else{
       const m=l/n
       box(s*(A-.343),.231,center,.633,.469,l,seat)
       box(s*(A-.161),.77,center,.224,.581,l,seat)
       box(s*(A-.167),1.081,center,.265,.064,l,trim)
       for(let j=0;j<n;j++){
         const z=-1.115-m*(j+.5),x=s*(A-1.077)
         box(s*(A-.291),.782,z,.041,.528,m-.016,seat,11,1.16)
         box(s*(A-.859),.571,z+m*.5-.056,1.628,1.119,.089,trim)
         box(s*(A-.859),1.129,z+m*.5-.056,1.661,.047,.102,brass)
         box(x,.76,z,.864,.088,.814,warm?oak:ivory)
         box(x,.362,z,.097,.72,.122,iron)
         box(x,.027,z,.499,.049,.383,black)
         plate(x,z-.065)
         lamp(x,z,2.056,saloon?0x305844:casa?0xf5e0b9:paint)
         const count=saloon||music?3:1
         for(let q=0;q<count;q++){
           const w=min(.612,m*.901/count),v=z+(q-(count-1)*.5)*w
           box(s*(A-.102),1.85,v,.078,.669,w-.019,trim)
           const key=saloon?28+(j*3+q)%8:music?22+(j*3+q)%6:casa&&s<0&&j===0?17:books?24:28+(j*3+q+(s+1))%8
           face(s*(A-.148),1.851,v,w-.062,.607,W,key,-s*half,2.391)
         }
       }
     }
   }
   // A specific rear wall rather than distant glass. Staff occupy the aisle
   // behind the service counter independently of scene entry and exit.
   for(let j=0;j<4;j++)face((j-1.5)*A*.5,H*.5,-D,A*.5,H,wall,casa||bake?13:saloon?15:16,0,1.86)
   box(0,.474,-F-.348,2*A-.042,.924,.714,trim,11,1.34)
   box(0,.995,-F-.33,2*A-.037,.109,.795,warm?oak:bone)
   box(0,.889,-F+.031,2*A-.05,.031,.035,brass)
   box(0,.097,-F+.031,2*A-.044,.136,.043,black)
   for(let j=-3;j<4;j++){
     box(j*A*.269,.479,-F+.032,A*.241,.574,.038,trim,11,1.431)
     box(j*A*.269,.479,-F+.056,A*.219,.481,.027,trim,11,.831)
   }
   box(0,2.531,-D+.112,2*A-.07,.076,.204,trim)
   face(0,2.904,-D+.084,min(2.972,A),.682,W,i,0,3.71)
   for(let n=0;n<6;n++)box(.98,1.064+n*.029,-F-.182,.138,.023,.203,n%2?bone:ivory)
   for(const s of S){
     const x=s*(A-.717)
     face(x,1.536,-D+.115,1.279,1.88,W,casa?s<0?13:21:books?19:bake?13:20,0,2.35)
     for(let j=0;j<4;j++){
       const y=.615+.468*j
       box(x,y,-D+.171,1.29,.042,.286,trim)
       if(casa||books)continue
       for(let n=0;n<7;n++){
         let v=x+(n-3)*.162
         if(bake){
           pot(v,y+.024,-D+.216,.071,.063,0xdf9758,.053,6,1.39)
           pot(v,y+.087,-D+.216,.041,.029,ivory,.026)
         }else{
           const h=.236+rng()*.092
           pot(v,y+.025,-D+.216,.053,h,n%2?0x225043:0x94623e,.049,6,1.65)
           pot(v,y+h,-D+.216,.021,.099,oak,.026,6,1.29)
           face(v,y+.165,-D+.158,.067,.118,ivory,11,0,1.91)
         }
       }
     }
     const q=min(.899,(A-1.49)*.593)
     box(s*q,1.791,-D+.026,q*1.947,1.357,.061,trim)
     face(s*q,1.791,-D+.065,q*1.87,1.282,W,s===1?6+i:music?26:books?18:casa?17:bake?29:20,0,3.26)
     lamp(s*A*.67,-F-.03,2.342,paint)
   }
   box(.524,1.159,-F-.305,.391,.213,.259,black)
   face(.524,1.179,-F-.17,.277,.098,0x68aa97,11,0,2.5)
   if(bake||books||casa){
     for(let n=0;n<3;n++){
       const y=1.06+n*.202
       box(-1.63,y,-F-.281,1.826,.028,.587,books?oak:lead)
       for(let j=0;j<6;j++){
         const x=-1.63+(j-2.5)*.273
         if(casa||bake){
           pot(x,y+.022,-F-.175,.088,.092,bake?0xd88e36:0xc7742f,.074,8,1.52)
           pot(x,y+.113,-F-.175,.058,.036,bake?W:0xdca761,.031)
         }else box(x,y+.091,-F-.174,.237,.149,.068,[brass,paint,brown,ivory][(n+j)%4])
       }
     }
     for(let j of [-1,0,1])box(-1.63+.892*j,1.323,-F-.021,.031,.556,.038,brass)
   }
   if(music){
     for(const s of S)for(let j=0;j<5;j++)pot(1.717*s,H-.259,-1.434-j*1.453,.059,.24,j%2?0xff3344:0x9964ff,.059,8,7.8)
   }
   for(let j=0;j<4;j++){
     const x=(j-1.5)*A*.475
     box(x,H-.088,-D*.5,.124,.142,D-.02,trim)
   }
   const g=new T.BufferGeometry()
   for(let [name,data,n] of [['position',xyz,3],['color',C,3],['uv',tex,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
   g.setIndex(ix)
   k.group(p.x,p.y,p.z,p.ry,()=>{
     k.add(g,baked)
     const {box:B,plane:P,rod:R}=k
     const glass=k.shared.riverKit.glass??=new T.MeshStandardMaterial({color:0x668885,side:T.DoubleSide,roughness:.142,opacity:.153,transparent:true,depthWrite:false,forceSinglePass:true})
     const H=p.head,L=2.229,A=p.w*.5,W=A-.789
     B(0,L,.048,1.449,.069,.177,trim)
     B(0,H-.02,.058,2*A,.078,.159,paint)
     B(0,H+.009,.236,2*A+.032,.099,.117,trim)
     P(0,(L+H)*.5,.029,1.43,H-L,glass)
     const side=((p.seed*2654435761^p.sign)&1)?1:-1
     B(side*.717,L*.5,-.892,.071,L,.062,trim)
     for(const y of [.082,1.192,L-.027])B(side*.717,y,-.427,.077,y<.1?.169:.053,.932,trim)
     P(side*.717,L*.5,-.432,.892,L,glass,half)
     R(side*.657,.991,-.798,side*.657,1.392,-.798,.021,brass)
     for(let s of S){
       const x=s*(A-W*.5),panes=round(W/1.67)
       B(s*.75,H*.5,.039,.08,H,.201,trim)
       B(s*(A-.032),H*.5,.027,.076,H,.178,trim)
       B(x,.164,.071,W+.04,.336,.179,paint)
       B(x,.338,.098,W+.02,.043,.158,trim)
       B(x,L,.039,W,.053,.137,trim)
       for(let j=1;j<panes;j++)B(x+W*(j/panes-.5),(L+.338)*.5,.051,.051,L-.338,.099,trim)
       P(x,(H+.348)*.5,.038,W,H-.348,glass)
       if(s===-side&&music)board(k,22,x,.959,.073,.411,.541)
     }
     const d=max(.25,p.gap+.145)
     if(!p.stairs){
       k.box(0,-.228,.031+d*.5,1.691,.436,d,0x96918c)
       for(const s of S)k.box(s*.806,-.005,.028+d*.5,.028,.007,d-.025,lead)
     }
   })
   if(p.stairs)CityPortals.stepMesh(k,p)
   g.dispose()
   return true
 }

 // Tax-lot clusters grouped by the NYCHA project and address guide.
 const blocks=[[1077523,1077520,1077524,1077526,1077522,1077521,1077527,1077525,1077529,1077528],[1083392,1083393,1083394,1083388,1083391,1083390,1083389,1083395],[1083399,1083396,1083398,1083397],[1078031,1078030,1078029,1078028,1078040,1078042,1078041,1078034,1078033,1088001],[1078053,1078054,1078059,1078045,1078057,1085575,1078047,1078048,1078046,1078056,1078055,1077896,1078051,1082815,1078052,1078049,1078050,1078058],[1077554,1077507,1077551,1077552,1077555,1077553],[1077540,1077539,1077504,1077538,1077541,1088942],[1077545,1077543,1077546,1077547,1077549,1077548,1077550,1077544]]
 const estates=new Map(blocks.flatMap((ids,j)=>ids.map(id=>[id,j])))
 const plant=1022553
 function board(k,index,x,y,z,w,h){
   const {T}=k,{paint,uv}=prepare(k),g=new T.PlaneGeometry(w,h),m=new T.Matrix4().makeTranslation(x,y,z)
   const [l,b,r,t]=uv[index]
   g.setAttribute('uv',new T.Float32BufferAttribute([l,t,r,t,l,b,r,b],2))
   g.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(1),3))
   k.add(g,paint,m);g.dispose()
 }
 // Service entrances and continuous brick piers. Tall generating hall bays
 // align vertically even where survey plates split a wall at each terrace.
 // 59 Fourth Avenue. Demolition of the corner building left an irregular
 // party wall visible from the subway. The two separate survey returns have
 // the same bonding courses but very different infill and fenestration.
 function loft59(k,f,near){
   if(f.room||f.upperOnly)return false
   const west=f.ry< -1,first=f.w>14,neighbor=+f.id===1008956
   if(!west&&!(f.ry>.35&&f.ry<.41&&!neighbor))return false
   const {w,h,ground:g}=f,{T,box:B,plane:P,rod:R}=k
   if(west&&near)CityShops(k,f)
   if(!k.shared.fourthBrick){
     const rng=k.rng(8955)
     const map=k.tex(1024,1024,c=>{
       const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
       rect(0,0,1024,1024,'#99745b')
       for(let j=0;j<164;j++)for(let i=-1;i<64;i++){
         const x=(i+(j%2)*.5)*16,y=j*1024/164,t=(rng()-.5)*31,q=rng()*10
         rect(x,y,15.46,5.68,'rgb('+(174+t)+','+(135+t-q)+','+(108+t*.7)+')')
         if(rng()<.4)rect(x,y,14,.68,'#45271588')
       }
       for(let j=0;j<560;j++){
         const x=rng()*1014,y=rng()*1210-190
         const s=c.createLinearGradient(x,y,x,y+141)
         s.addColorStop(0,rng()>.4?'#431f1433':'#fef4bf26');s.addColorStop(1,'#572e1400')
         rect(x,y,2+rng()*32,141,s)
       }
       for(let j=0;j<6500;j++)rect(rng()*1024,rng()*1024,1,1+rng()*6,rng()>.21?'#3f200952':'#e1c19563')
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.repeat.set(.064,.066)
     k.shared.fourthBrick=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.91})
     const playbill=k.tex(256,512,c=>{
       c.fillStyle='#2d2737';c.fillRect(0,0,256,512)
       const wash=c.createLinearGradient(0,0,206,395)
       wash.addColorStop(0,'#faecb2');wash.addColorStop(1,'#e75821')
       c.fillStyle=wash
       c.save();c.translate(165,300)
       for(let q=0;q<15;q++){c.rotate(PI*2/15);c.fillRect(24,-6,150,16)}
       c.restore()
       c.fillStyle='#fff4d2';c.textAlign='center'
       c.font='900 63px Arial';c.fillText('THE',128,74);c.fillText('PUBLIC',128,131,226)
       c.font='bold 18px Arial';c.fillText('T H E A T E R',128,159)
       c.fillStyle='#21181e';c.fillRect(0,440,256,77)
       c.fillStyle='#faf0cd';c.font='bold 18px Arial';c.fillText('425 LAFAYETTE ST',128,483)
     })
     k.shared.fourthBanner=new T.MeshStandardMaterial({map:playbill,roughness:.86})
     const lime=k.tex(768,256,c=>{
        const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
        rect(0,0,768,256,'#a0998d')
        for(let j=0;j<56;j++)for(let i=-1;i<64;i++){
           const x=(i+j%2*.5)*12,y=j*256/56,t=180+floor(rng()*37)
           rect(x,y,11.7,4.24,'rgb('+(t+12)+','+(t+3)+','+(t-17)+')')
           rect(x,y,11.7,.662,'#8a847c63')
        }
        for(let j=0;j<850;j++){
          const x=rng()*768,y=rng()*270-26
          rect(x,y,2+rng()*5,12+rng()*30,rng()<.6?'#92826e29':'#fcefdc33')
        }
        c.font='bold 12px Arial';c.fillStyle='#658079';c.fillText('59   FOURTH',119,52)
        c.fillRect(119,57,68,2)
        c.lineWidth=1.2
        for(let j=0;j<23;j++){
           c.strokeStyle=j%2?'#734441':'#32645f'
           c.beginPath();c.ellipse(110+j*4,98+12*sin(j*.6),3+rng()*12,8+rng()*15,rng(),0,2*PI);c.stroke()
        }
        const g=c.createLinearGradient(0,113,0,244)
        g.addColorStop(0,'#4d393100');g.addColorStop(1,'#4733229f');rect(0,113,768,143,g)
     })
     k.shared.fourthLime=new T.MeshStandardMaterial({map:lime,roughness:.94})
   }
   k.front(f,()=>{
     const cut=0xd1bb96,ink=0x25272a,weather=0x967960,step=(h-g)/(neighbor?5:7)
     const sheet=new T.PlaneGeometry(1,1),mx=new T.Matrix4()
     const tx=c=>sheet.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill(new T.Color(c).toArray()).flat(),3))
     function brick(x,y,z,W,H,col){
       tx(col);k.add(sheet,k.shared.fourthBrick,mx.makeScale(W,H,1).setPosition(x,y,z),W,H)
     }
     function sash(x,v,span,H,j,s){
        const dark=j%4===0?0x34414a:j%3===1?0x43454a:0x2b3139
        B(x,v,.144,span+.125,H+.121,.216,ink)
        P(x,v,.261,span,H,dark)
        P(x,v+H*.219,.265,span-.03,H*.474,0x4d5760)
        B(x,v-.047,.283,span+.038,.072,.089,0x4d4339)
        B(x,v-H*.5-.085,.219,span+.239,.098,.279,s)
        if(near){
          if(j%5<3){
             const t=.321+(j%5)*.312
             P(x,v+H*.5-t*.5,.274,span-.062,t,j%2?0x958678:0x696055)
          }
          if(j%7===0&&span>1){
            B(x,v-H*.5+.178,.431,.717,.379,.396,0xaaa69d)
            for(let k=0;k<5;k++)P(x,v-H*.5+.08+k*.052,.638,.631,.022,ink)
            for(let s of S)R(x+s*.284,v-H*.5-.281,.198,x+s*.284,v-H*.5,.584,.017,lead,5)
          }
        }
     }
     if(west){
       const ht=h-g,W=w/3
       if(neighbor)brick(0,h-ht*.5,.038,w-.046,ht,0xc68a72)
       else{
         B(0,h-ht*.5,.074,w+.025,ht,.074,cut)
         for(let j=1;j<38;j++)P(0,g+j*ht/38,.122,w-.027,.027,weather)
         for(let q of S)B(q*(w*.5-.135),h-ht*.5,.124,.236,ht,.233,0xe2cda7)
       }
       for(let j=0;j<(neighbor?5:7);j++)for(let t=-1;t<=1;t++){
         const u=t*W*.886,Y=g+step*(j+.504),crown=j===(neighbor?4:6)
         sash(u,Y,W*.59,step*.659,12+j*3+t,neighbor?brown:cut)
         if(crown){
           for(let m=0;m<11;m++){
             const a=(m+.5)*PI/11
             B(u+cos(a)*W*.325,Y+step*.18+sin(a)*W*.325,.279,.174,W*.111,.209,neighbor?brown:cut,0,0,a)
           }
           B(u,Y+step*.18+W*.348,.361,.279,.334,.199,neighbor?tan:bone)
         }
       }
       const lip=neighbor?0x4e382a:0x67594b
       for(let v of [h-.368,h-2*step,g+.041])B(0,v,.214,w-.007,.214,.623,lip)
       B(0,h-.191,.303,w-.012,.095,.892,neighbor?lead:cut)
       for(let j=0;j<12;j++)B((j-5.5)*w/12,h-.596,.272,.18,.321,.366,lip)
       if(neighbor&&near)for(let j=0;j<4;j++){
         const y=g+j*step+.121,d=j%2?1:-1
         B(0,y,.738,w*.782,.086,1.075,ink)
         for(let k=0;k<21;k++)P((k-10)*w*.0387,y+.457,1.284,.031,.906,ink)
         for(let v of [.174,.944])B(0,y+v,1.304,w*.787,.058,.067,ink)
         if(j<3)for(let z of [.54,1.116])B(0,y+step*.5,z,.096,hypot(3.91,step),.151,ink,0,0,d*Math.atan2(3.91,step))
       }
       return
     }
     brick(0,h*.5-.612,.058,w+.027,h+1.219,first?0xd8ba9e:0xdcbcaa)
     if(first)P(0,g*.5-.39,.094,w-.019,g+.757,k.shared.fourthLime)
     else{
       const cast=new T.PlaneGeometry(),uv=cast.attributes.uv
       for(let i=0;i<4;i++)uv.setX(i,.212+.784*(i%2))
       k.add(cast,k.shared.fourthLime,mx.makeScale(w-.019,g+.757,1).setPosition(0,g*.5-.39,.094))
     }
     if(!first){
       for(let j=0;j<3;j++){
         const x=-w*.5+2.12+j*3.88
         B(x,g*.624,.129,.987,1.985,.043,0x202f63)
         for(let q=0;q<6;q++)B(x+(q%2-.5)*.54,g*.624-.731+.302*q,.162,.248,.035,.016,0x979898,0,0,-.582)
       }
     }
     if(first){
       brick(0,g+step*1.787,.076,w-.031,step*3.58,0xcd987c)
       for(let j=0;j<7;j++)brick((j-3)*w/7,g+step*3.738,.088,w/7-.003,step*(.45+.06*(j*3%8)),0xd29b7d)
       const U= -w*.5+2.858,V=h-6.125
       B(U,V,.298,4.961,10.481,.301,ink)
       P(U,V,.472,4.812,10.312,k.shared.fourthBanner)
       for(let t of S)B(U,V+t*5.248,.418,4.998,.101,.284,lead)
       for(let j=0;j<7;j++)for(let u of (j===1?[.911]:j===0?[-4.189,-.526,5.485]:j===2?[-4.189,-.526,1.143]:j===3?[-4.189,-.526,1.143,5.485]:[-.526,5.485])){
         sash(u,g+step*(j+.501),j===1?.562:j===3?.821:.997,step*(j===1?.377:.591),j*13+round(u)+10,weather)
       }
       R(w*.5-.194,.22,.24,w*.5-.194,h-.342,.24,.073,lead,6)
     }else for(let j=0;j<7;j++)for(let q=0;q<3;q++){
       sash((q-1)*w*.349,g+step*(j+.501),1.157,step*.628,16+j*7+q,weather)
     }
     B(0,h-.173,.041,w-.013,.121,.259,lead)
   })
   return true
 }
 function custom(k,f,near){
   if(window.BoweryBallroom?.front(k,f,near))return true
   const id=Number(f.id),h=f.h,w=f.w,B=k.box
   if((id===1008955||id===1008956)&&loft59(k,f,near))return true
   if(estates.has(id)&&near&&!f.room&&f.type===1&&!window.CityStyle?.verified?.(f.id,w,2,f.ry)){
     // A freestanding postwar wing has short returns every few metres.
     // No tenement fire escapes or repetitive shop bays on these returns.
     if(!f.upperOnly&&w>=4.2)CityShops(k,f)
     dress(k,f,near)
     if(w>4.2&&f.floors>1)k.front(f,()=>{
       const n=window.CityBays(1,w,f.seed,2),step=(h-f.ground)/(f.floors-1),pitch=w/n
       for(let row=0;row<min(f.floors-1,k.eco?1:3);row++){
         const y=f.ground+(row+.195)*step
         for(let m=0;m<n;m++){
           const x=(m+.5)*pitch-w*.5
           B(x,y-.043,.092,pitch*.544,.093,.215,0xb1a38f)
           if((m+3*row+f.seed)%7===1&&!k.eco){
             B(x,y+.186,.168,.647,.334,.411,0xafa99c)
             k.plane(x,y+.19,.378,.557,.227,iron)
             for(let j=0;j<4;j++)k.plane(x,y+.116+j*.05,.382,.53,.014,0x8d8b83)
           }
         }
       }
     })
     return true
   }
   if(id!==plant&&id!==1004351)return false
   if(w<1.23)return true
   k.front(f,()=>{
     const n=max(1,round(w/6.57)),pitch=w/n
     if(!f.upperOnly||f.base<13){
       B(0,h*.5-.384,.191,w-.021,h+.768,.496,0x8f472f)
       B(0,h-.167,.376,w+.023,.263,.184,0x58392f)
       for(let j=0;j<n;j++){
         const x=(j+.5)*pitch-.5*w
         B(x-pitch*.5+.263,h*.5,.505,.486,h,.365,0xb16b47)
         if(h<2.39)continue
         B(x+.148,h*.5+.166,.481,pitch*.71,h-.869,.121,0x354242)
         if(near){
           for(let y=1.14;y<h-.45;y+=.683)B(x+.148,y,.561,pitch*.738,.061,.063,0x766762)
           for(const s of [-1,0,1])B(x+.148+pitch*.213*s,h*.5+.19,.589,.081,h-.806,.054,0x918275)
         }
       }
     }
   })
   return true
 }
 function dress(k,f,near){
   const {w,h,ground:g,type,upperOnly,kind,year}=f,id=+f.id
   if(w<2.15||h<2.339)return
   const ny=estates.get(id),project=ny!==undefined
   const old=year<1940&&year>0&&type!==5,church=/^M[1-4]/.test(kind)
   const school=kind?.startsWith('W'),v=f.variant,seed=f.seed
   const classic=old&&(!project||church||school),left=w*.5
   const doc=window.CityStyle?.lookup(f.id),color=window.CityStyle?.trim(f.id,doc,v)
   const trim=color||(classic?[0xb29579,0xc5a788,0xc9b395,0xbda98e][id%4]:0x8b847c)
   const body=window.CityPalette[v]??brown
   const B=k.box,P=k.plane,R=k.rod,l=f.floors-1,step=l?(h-g)/l:0
   const detail=near&&!k.eco
   k.front(f,()=>{
     if(!f.skipCrown){
       const dark=project?0x696563:classic&&seed%3===0?0x3b4843:iron
       // Stand proud of the .32 m pressed-metal office crown, leaving
       // the upper drip edge and lower stone course readable separately.
       B(0,h-.062,.14,w-.038,project?.192:.293,.388,project?trim:dark,0,.043)
       if(classic&&near){
         B(0,h-.271,.097,w-.04,.163,.193,body)
         B(0,h+.116,.195,w+.015,.087,.511,dark)
         B(0,h-.409,.187,w-.068,.075,.297,trim,0,.069)
         if(detail&&h>6.3&&w<32){
           const N=min(24,max(3,round(w/(church?.77:1.349))))
           for(let j=0;j<N;j++){
             const x=w*((j+.5)/N-.5)
             B(x,h-.237,.23,.171,.429,.264,dark)
             B(x,h-.104,.314,.215,.118,.169,trim)
           }
         }
       }
     }
     if(!upperOnly&&h>g+.441&&(classic||project||school)){
       B(0,g+.133,.181,w-.021,.193,.404,project?body:trim)
       if(detail&&classic)B(0,g+.256,.284,w-.021,.054,.219,iron)
     }
     if(!near)return
     const estimate=window.CityBays(type,w,seed,2),n=window.CityStyle?.verified?.(f.id,w,2,f.ry)?.n||estimate,pitch=w/n
     if(project){
       // Contact plinths, expansion seams and service conduits.
       if(!upperOnly&&w>4.861){
         for(let s of S)B(s*(left-.176),g*.498,.242,.283,g,.207,body)
         if(w>10.6&&detail){
           B(-left+.313,2.003,.389,.449,.202,.054,iron)
           board(k,5,-left+.313,2.003,.42,.414,.171)
           R(left-.501,.119,.249,left-.501,g,.249,.039,lead,6)
           B(left-.501,1.37,.315,.294,.458,.148,iron)
         }
       }
       return
     }
     if(step<1.75||step>6||pitch<1.339)return
     if((school||church||(!old&&h>26))&&n>=3){
       const count=min(8,max(2,round(n/2)))
       for(let j=0;j<=count;j++){
         const x=(round(n*j/count)-n*.5)*pitch
         const xx=max(-left+.226,min(left-.226,x))
         B(xx,(g+h)*.5,.231,old?.318:.164,h-g-.32,.331,old?trim:lead,xx<0?.055:-.055)
         if(detail&&old){
           B(xx,g+.43,.311,.373,.317,.299,trim)
           B(xx,h-.694,.329,.493,.417,.347,body)
           B(xx,h-.694,.569,.251,.251,.149,trim,0,0,PI*.25)
         }
       }
     }
     if(upperOnly||!classic||project||!detail||w<3.896)return
     if(l>1&&w<17.21&&id%4){
       const y=g+step+.236
       for(let j=0;j<n;j++){
         const x=pitch*(j+.5)-left,d=min(pitch*.691,1.485)
         B(x,y,.261,d,.232,.217,trim)
         B(x,y,.382,d*.774,.138,.065,body)
         B(x,y,.442,.168,.168,.076,trim,0,0,PI*.25)
         if(seed%2===1)for(const s of S)B(x+s*d*.45,y,.387,.092,.262,.082,trim)
       }
     }
     if(l>2&&h>9.11&&w<23&&id%3!==2){
       const sign=seed%2?1:-1,x=sign*(left-.167)
       R(x,g+.251,.327,x,h-.581,.327,.051,iron,6)
       for(let j=1;j<l;j++)B(x,g+step*j+.141,.31,.162,.071,.221,lead)
     }
   })
 }
 function after(k,lots,near,lod){
   for(const lot of lots)if(+lot.id===plant)station(k,lot,lod)
 }
 function station(k,lot,lod){
   const B=k.box,R=k.rod,far=lod===2,c=.0635
   k.group(1693.095,lot.base,-1771.38,c,()=>{
     // Two pairs, pale metal sleeves, soot-black openings. The higher pair
     // rises from the lower eastern roof. Each shaft is one cylinder.
     for(const [x,z,base,top,r] of [[73,8,37.5,128,5.28],[35,8,42,121,5.15],[-43,12,63.5,108,4.63],[-99,12,63.5,101,4.62]]){
       const n=far?12:22
       R(x,base-.6,z,x,top,z,r,0xd2c9b1,n)
       R(x,top-.651,z,x,top+.18,z,r+.108,0x56524b,n)
       if(far)continue
       R(x,top+.181,z,x,top+.248,z,r-.225,0x272725,n)
       R(x,base-.257,z,x,base+1.93,z,r+.736,0x77716b,n)
       B(x,base+.41,z,r*2.64,1.13,r*2.63,0x6a6962)
       for(let y=top-8.86;y>base+5;y-=16.238){
         R(x,y-.199,z,x,y+.186,z,r+.571,0x615f57,n)
         if(lod)continue
         for(let j=0;j<n;j++){
           let a=2*PI*j/n,b=a+2*PI/n
           const u=x+(r+.48)*sin(a),v=z+(r+.48)*cos(a)
           if(lod===0)R(u,y,v,u,y+1.19,v,.043,lead,4)
           R(u,y+1.19,v,x+(r+.48)*sin(b),y+1.19,z+(r+.48)*cos(b),.051,lead,4)
         }
       }
       for(let s of S)B(x+s*.293,(top+base)*.5,z+r+.128,.116,top-base,.129,0x716458)
       B(x,top+.792,z+r-.168,.25,1.316,.286,lead)
       B(x,top+1.567,z+r-.168,.361,.345,.37,0xd8331e)
     }
     if(far)return
     // Mill windows behind full-height buttresses along East 14th Street.
     for(let [x,X,y,Y,z] of [[-120,-16,5.77,63.5,30.89],[-16,6,5.82,57.8,30.84],[7,49.95,4.76,41.95,30.45],[50,125,4.79,37.5,30.43]]){
       const span=X-x,center=x+span*.5,n=round(span/6.655)
       B(center,(Y+y)*.5,z-1.699,span,Y-y,3.84,0x833c2e)
       B(center,Y-.245,z+.198,span,.571,.674,tan)
       for(let j=0;j<n;j++){
         const X=x+(j+.5)*span/n,d=span/n
         // Drop the pier under the coping, keeping both ends off the brick backing planes.
         B(X-d*.5+.474,(Y+y)*.5-.018,z+.531,.798,Y-y,.863,0x995541)
         B(X+.357,(Y+y)*.5,z+.376,d*.683,Y-y-3.21,.448,0x464b49)
         for(let b=y+4;b<Y-2;b+=4.376)B(X+.35,b,z+.629,d*.734,.581,.293,0xa86c4b)
         if(!lod)for(let s of S)B(X+.357+d*.119*s,(Y+y)*.5,z+.624,.143,Y-y-2.277,.174,lead)
       }
     }
     for(let x of [-96,-65,-26,8,31,76,105]){
       B(x,38.03,-9.81,9.65,4.417,6.286,0x797570)
       for(let y=0;y<3;y++)R(x-6,38.32+y*.635,-9,x+5,38.32+y*.635,-9,.26,0x999997,8)
     }
   })
 }

 // St. George's. In facade coordinates +Z is Rutherford Place.
 // The fire-damaged original openwork spires were removed in 1889.
 function george(k,b,lod=0){
   const {T,box:B,rod:R,plane:P,group:G}=k
   const near=lod===0,far=lod===2
   const cut=0xb68b68,rust=0x7c503b,slate=0x4e544f,glass=0x283637
   function brownstone(){
     if(k.shared.stGeorgeStone)return k.shared.stGeorgeStone
     const map=k.tex(512,512,g=>{
       const r=k.rng(5992)
       g.fillStyle='#704737';g.fillRect(0,0,512,512)
       for(let j=0;j<16;j++)for(let q=-1;q<7;q++){
         const off=j%2*.5,x=(q+off)*512/7,y=j*32
         let m=round(18*r())
         g.fillStyle='rgb('+(145+m)+','+(98+m)+','+(75+m)+')'
         g.fillRect(x+.99,y+.81,72.08,31.09)
         g.fillStyle='rgba(255,230,203,.31)';g.fillRect(x+1,y+.95,70.6,.84)
         g.fillStyle='rgba(38,21,15,.16)';g.fillRect(x+1,y+30.6,71,.94)
       }
       const p=g.getImageData(0,0,512,512)
       for(let j=0;j<p.data.length;j+=4){
         const m=round((r()+r()-1)*19)
         p.data[j]+=m;p.data[j+1]+=m;p.data[j+2]+=m
       }
       g.putImageData(p,0,0)
     },true)
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/6.9,1/6.4)
     return k.shared.stGeorgeStone=new T.MeshStandardMaterial({map,roughness:.85,bumpMap:map,bumpScale:.052})
   }
   const stone=near?brownstone():0x9a6a52
   function disk(x,y,z,r,c,n=24){
     R(x,y,z-.053,x,y,z,r,c,n)
   }
   function frame(x,y,z,r,a=0,end=PI,th=.094,color=cut,n=12){
     if(!near)n=max(6,round(n*.55))
     let X=x+r*cos(a),Y=y+r*sin(a)
     for(let j=1;j<=n;j++){
       const t=a+(end-a)*j/n,u=x+r*cos(t),v=y+r*sin(t)
       R(X,Y,z,u,v,z,th,color,5);X=u;Y=v
     }
   }
   function arch(x,y,z,w,h,door=false){
     const r=w*.5,top=y+h-r,bottom=door?0:y
     disk(x,top,z+.092,r,glass,near?16:9)
     B(x,(top+bottom)*.5,z+.063,w,top-bottom,.091,door?0x4d2b1d:glass)
     frame(x,top,z+.158,r,0,PI,.138,cut,12)
     for(const s of S)B(x+r*s,(top+bottom)*.5,z+.129,.225,top-bottom,.302,cut)
     if(!near)return
     frame(x,top,z+.162,r+.176,0,PI,.087,rust)
     frame(x,top,z+.176,r-.127,0,PI,.042,lead)
     for(const s of S){
       B(x+s*(r+.049),top,z+.218,.443,.253,.448,cut)
       B(x+s*r,y+.337,z+.232,.411,.669,.458,cut)
       if(door)B(x+s*.121,1.159,z+.194,.056,.49,.076,brass)
     }
     B(x,(top+bottom)*.5,z+.168,.094,top-bottom,.068,door?rust:lead)
     for(let n=1;n<6;n++){
       const t=PI*n/6
       R(x,top,z+.136,x+(r-.079)*cos(t),top+(r-.079)*sin(t),z+.136,.036,lead,5)
     }
     if(!door){
       B(x,y,z+.155,w+.487,.257,.474,cut)
       for(let i=y+.76;i<top;i+=1.021)B(x,i,z+.156,w-.153,.042,.073,lead)
       for(let s of S)B(x+s*r*.497,(top+y)*.5,z+.15,.053,top-y,.068,lead)
     }else{
       B(x,top,z+.18,w,.197,.155,rust)
       for(let s of S)for(let j=0;j<3;j++){
         B(x+s*.49*r,(j+.5)*top/3,z+.132,.733*r,top*.287,.044,0x683c2b)
         B(x+s*.49*r,(j+.5)*top/3,z+.164,.617*r,top*.226,.026,0x45261c)
       }
     }
   }
   function roseWindow(){
     disk(0,13.63,.093,4.539,rust,40)
     disk(0,13.63,.167,4.121,glass,40)
     frame(0,13.63,.291,4.257,0,2*PI,.235,cut,36)
     frame(0,13.63,.305,3.773,0,2*PI,.122,stone,36)
     frame(0,13.63,.303,.819,0,2*PI,.095,cut,16)
     disk(0,13.63,.221,.612,0x5d645a)
     for(let j=0;j<14;j++){
       const a=PI*j/7,c=cos(a),s=sin(a)
       R(c*.787,13.63+s*.787,.294,c*3.706,13.63+s*3.706,.294,.111,cut,6)
       if(near){
         const u=cos(a+PI/14),v=sin(a+PI/14)
         frame(3.048*u,13.63+3.048*v,.291,.571,0,2*PI,.066,cut,10)
         disk(3.048*u,13.63+3.048*v,.194,.416,j%2?0x4f464a:0x46515a,12)
       }
     }
   }
   function turret(){
     B(0,16.697,-3.47,6.906,34.611,6.933,stone)
     B(0,33.79,-3.476,7.328,.562,7.248,cut)
     B(0,34.222,-3.476,7.271,.282,7.179,slate)
     if(far)return
     for(let n=0;n<4;n++){
       let a=n*half
       G(3.467*sin(a),0,-3.47+3.467*cos(a),a,()=>{
         for(let s of S){
           B(s*3.177,15.95,.076,.682,32.778,.642,rust)
           B(s*3.177,12.339,.309,.391,25.37,.593,stone)
         }
         for(let y of [7.332,18.772,27.958,32.913])B(0,y,.185,7.219,.317,.487,cut)
         if(n!==2){
           disk(0,30.611,.112,1.726,rust)
           disk(0,30.611,.219,1.517,cream)
           B(.402,30.741,.264,.923,.108,.076,black,0,0,.302)
           B(-.491,30.986,.273,1.294,.094,.077,black,0,0,-.646)
           if(near)for(let j=0;j<12;j++){
             const ang=j*PI/6
             B(1.291*sin(ang),30.611+1.291*cos(ang),.319,.113,.247,.069,black,0,0,-ang)
           }
         }
         if(n===0||n===3||n===1){
           for(let s of S){
             arch(s*1.029,20.326,.006,1.42,6.771)
             if(near)for(let t=0;t<11;t++)B(s*1.029,20.73+t*.459,.186,1.172,.124,.173,iron,.002,.24)
           }
           if(n!==1||near)arch(0,9.12,.01,2.119,8.262)
           if(!n)arch(0,.164,.003,1.68,5.415)
         }
       })
     }
   }
   G(489.035,0,-1842.065,1.6360894189,()=>{
     B(0,10.433,-24.949,25.088,21.997,36.127,stone)
     B(0,10.389,-3.473,13.376,21.889,6.948,stone)
     B(0,10.179,-45.211,21.656,21.484,4.427,rust)
     R(0,-.411,-44.82,0,20.893,-44.82,6.705,stone,16)
     R(0,20.883,-44.82,0,21.282,-44.82,6.895,slate,16)
     B(13.798,3.695,-41.79,6.088,8.49,26.474,rust)
     B(13.798,8.06,-41.79,6.182,.265,26.546,slate)
     const pitch=Math.atan2(9.347,12.592)
     for(let s of S){
       G(s*10.102,0,0,0,turret)
       B(s*6.293,25.818,-21.528,15.813,.364,43.295,slate,0,0,-s*pitch)
       R(s*6.621,25.58,.168,0,30.509,.168,.264,cut,6)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute([-12.56,21.084,-.015,12.56,21.084,-.015,0,30.53,-.015,12.56,21.084,-42.996,-12.56,21.084,-42.996,0,30.53,-42.996],3));g.setIndex([0,1,2,3,4,5]);g.setAttribute("uv",new T.Float32BufferAttribute([0,0,25.12,0,12.56,9.446,0,0,25.12,0,12.56,9.446],2));k.add(g,stone);g.dispose()
     if(far)return
     B(0,31.497,-.017,.201,2.087,.281,cut)
     B(0,31.811,-.017,1.336,.191,.264,cut)
     roseWindow()
     arch(0,20.007,.058,1.662,4.002)
     for(let s of S)arch(s*1.976,20.007,.058,1.346,2.965)
     B(0,19.581,.237,7.617,.253,.613,cut)
     for(let j=0;j<17;j++)B((j-8)*.731,8.611,.176,.278,.783,.382,rust)
     for(let j=-1;j<=1;j++)arch(j*3.822,.157,.033,3.123,6.918,true)
     B(0,7.882,.162,13.476,.438,.611,cut)
     B(0,8.171,.138,13.416,.158,.431,rust)
     for(let s of S){
       for(let j=0;j<8;j++){
         const x=s*(.457+j*.763)
         B(x,29.434-abs(x)*.741,.146,.403,.879,.422,cut)
       }
       G(s*12.549,0,-24.975,s*half,()=>{
         for(let j=0;j<=7;j++){
           let x=(j-3.5)*5.091
           B(x,9.992,.244,.865,21.027,.827,rust)
           B(x,20.629,.337,.923,.316,.969,cut)
           B(x,3.797,.527,1.045,8.732,.648,stone)
           if(j<7)arch(x+2.546,5.152,.022,3.46,13.207)
         }
         B(0,20.908,.092,36.061,.453,.751,cut)
         if(near)for(let j=0;j<42;j++)B((j-20.5)*.855,20.317,.193,.29,.91,.524,cut)
       })
     }
   })
 }
 function install(){
   const ids=window.CityRowIds?.eastRiverSouth
   if(!ids?.length)return
   // Stream the long hospital setbacks and the two dense East 23rd Street
   // frontages independently of the low buildings behind them.
   const detached=new Set([1081661,1019731,1082129,1082128,1019656,1019658,1089843,
     1018066,1018067,1018068,1018069,1018070,1018071,1018089,1018090,1089380,1090533])
   for(let part of [false,true]){
     const opts={ids:ids.filter(id=>+id!==1019538&&(!window.StuyvesantSquare||+id!==1019532&&+id!==1020417)&&detached.has(+id)===part),prefix:part?'eastRiverSouthTall':'eastRiverSouth',label:'East River',dress,after,room,enter,custom}
     if(window.CitySurvey)window.CitySurvey.register(opts)
     else (window.registerSurveys??=[]).push(opts)
   }
   window.Landmarks||={}
   if(!window.GeorgeNave)window.Landmarks.eastRiverSouthGeorge={bins:['1019538'],h:35,build:george}
 }
 install()
})()
