'use strict'
// Midtown industrial lofts, West Side rows, theatres and setback towers.
// Ground setbacks, rear wings, stair towers and alley returns come from
// CityRows. All new ornament and lettering is built locally at run time.
;(()=>{
const {min,max,abs,sin,cos,hypot,round,ceil,floor,atan2,PI}=Math
const S=[-1,1],clamp=(x,a,b)=>max(a,min(b,x)),tau=2*PI
const iron=0x313235,bronze=0x725337,gilt=0xc29a59,ivory=0xe1d9c5,limestone=0xc6b99e,
 slate=0x494e51,shadow=0x252728,chrome=0x9da4a3,smoke=0x283136,terracotta=0xa46746
const theatres={
 1024739:'LUNT–FONTANNE',1024728:'RICHARD RODGERS',1024747:'LENA HORNE',1024755:'ETHEL BARRYMORE',
 1024772:'WALTER KERR',1024762:'LONGACRE',1024783:'EUGENE O’NEILL',1024792:'AMBASSADOR',
 1022630:'BELASCO',1022679:'JAMES EARL JONES',1024826:'AUGUST WILSON',1024820:'NEIL SIMON',
 1024660:'NEW AMSTERDAM',1023391:'NEW YORK CITY CENTER'
}
// Address, survey edge, sign id, food group, label and nominal shop depth.
// Deliberately restrict to single-tenant fronts with a clear through aisle.
const stores={
 1015914:['58 West 36th Street',3,9931,3,'Pio Bagel',7.26],
 1022623:['158 West 44th Street',3,9121,0,'Times Deli & Cafe',7.85],
 1036077:['16 East 58th Street',3,8908,3,'Liberty Bagels',7.53],
 1012999:['535 9th Avenue',2,2926,0,'Hell’s Kitchen Deli',6.83],
 1017195:['238 Madison Avenue',3,799,3,'Rico Bagel',8.42]
}
function portal(k,rec,row){
 const id=rec.id,spec=stores[id]
 if(!spec)return
 const [address,i,sign,j,label,depth]=spec,a=row[10],b=i*2,d=(b+2)%a.length
 const dx=(a[d]-a[b])*.01,dz=(a[d+1]-a[b+1])*.01
 const edgeX=(a[b]+a[d])*.005,edgeZ=(a[b+1]+a[d+1])*.005
 const edgeW=hypot(dx,dz),ry=atan2(-dz,dx),s=sin(ry),c=cos(ry)
 const offset=(+id%2?-.735:.735),w=edgeW-1.83
 const x=edgeX+offset*c,z=edgeZ-offset*s,H=k.height
 const base=H(edgeX+s*.22,edgeZ+c*.22)
 // The surveyed sidewalk ends 0.56–2.16 m short of three doors.
 // Extend their stone treads past the bare lot instead of forcing a
 // step down to the land mesh followed immediately by a step back up.
 const gap=({1015914:1.091,1017195:2.17,1012999:.588})[id]||0
 const y=id==='1015914'?H(x,z)+.048:max(H(x,z),H(x+.74*c,z-.74*s),H(x-.74*c,z+.74*s))+.079
 const g=min(row[6]*.01+H(rec.x,rec.z)-base,row[1]*.01)
 const h=min(3.94,g+base-y-.143),head=g+base-y-.154-min(g*.188,.78)
 const p={id,sign,j,label,name:label,address,title:label,num:parseInt(address,10),street:address.replace(/^\d+ /,''),
   kind:j===3?'bakery':'deli',edgeW,edgeX,edgeZ,ry,s,c,offset,x,z,y,w,depth,h,head,gap,base,seed:+id%65536,slot:0,n:1}
 if(head<2.29||w<4.41||row[11][i]<0)return
 ;(k.landmarkRetail??=[]).push(p)
 return p
}
// The door bank describes the maximum surveyed one-tenant shell. Restore
// the pre-existing upstairs door strip on the same side as CityShops
// before indexing the room. Key by local BIN suffix, so a signs.bin
// reordering never moves a layout to a different address. References
// for these single-shop public fronts include https://ninos46.com/,
// https://www.pizzafoto.online/about, https://www.pave46.com/our-story,
// https://stpatsbar.com/, https://www.ps-kitchen.com/, https://www.pigpubnyc.com/,
// https://www.local42bar.com/, https://toasties49.com/location and
// https://www.mercatonyc.com/. Floor plans and furnishings are inferred.
const fronts=new Map([
 [34322,'trattoria'],[34325,'slice'],[34269,'brasil'],[34257,'bakery'],[34258,'pub'],
 [24766,'bistro'],[34499,'pub'],[34505,'slice'],[24930,'pub'],[22698,'deli'],
 [13653,'trattoria'],[15954,'wine']
])
function enter(k,p){
 const use=fronts.get(+p.id-1e6)
 if(use)window.MidtownBay(p,use)
}
window.MidtownBay=function(p,use){
 if(p.n!==1||p.slot||p.stairs||p.w<5.8||p.w>7.1||abs(p.offset)>.001)return false
 // Only the two-storey all-commercial parcel has no separate lobby.
 const strip=use==='vegan'?0:1.47*(+p.id%2?-1:1)
 p.offset=strip/2
 p.w-=abs(strip)
 p.x=p.edgeX+p.c*p.offset
 p.z=p.edgeZ-p.s*p.offset
 // At Pizza Foto the offset threshold meets a slightly oblique walk.
 if(p.name==='PIZZA FOTO')p.gap=max(2.4375,p.gap)
 if(p.w>=5)return true
 const A=p.w*.5,D=p.depth,side=p.seed%2?1:-1
 const wine=use==='wine',pub=use==='pub',slice=use==='slice',juice=use==='juice'
 const quick=juice||slice||use==='deli',dining=!quick&&!wine&&!pub
 const run=D-3.18,n=clamp(floor(run/1.24),2,5),pieces=[]
 const put=(name,x,z,w,d)=>pieces.push({name,x,z,w,d})
 // A minimum 1.44 m clear axis between the door and till. Each seat is
 // on a wall bench or a stool at a counter, away from the through route.
 put('rear',0,-D+1,p.w,2)
 p.staff=[{x:side*.45,z:-D+.68,ry:-side*.128}]
 for(const s of S){
   const W=A-.91
   put('window',s*(A-W/2),-.47,W,.752)
   if(wine||quick&&side===s)put('wall',s*(A-.241),-1.10-run/2,.482,run)
   else if(dining||pub&&s!==side){
     put('bench',s*(A-.287),-1.10-run/2,.574,run)
     for(let j=0;j<n;j++){
       const x=s*(A-1.016),z=-1.1-(j+.5)*run/n
       put('table',x,z,.703,min(.745,run/n-.192))
       if(s===side&&j===1)p.staff.push({x:s*(A-.337),z,ry:-s*1.571,seat:.485,role:'seat'})
     }
   }else{
     put(quick?'case':'bar',s*(A-.405),-1.10-run/2,.81,run)
     if(pub)for(let j=0;j<n;j++){
       const x=s*(A-1.146),z=-1.1-(j+.5)*run/n
       put('stool',x,z,.394,.394)
       if(s===side&&j===1)p.staff.push({x,z,ry:s*1.571,seat:.735,role:'seat'})
     }
   }
 }
 if(quick||wine)p.staff.push({x:side*(A-.962),z:-D*.542,ry:side*1.51,role:'browse'})
 p.walls=pieces.map(({x,z,w,d})=>[x-w/2,z-d/2,x+w/2,z+d/2])
 p.fitOut=(k,p,near,kit)=>narrow(p,use,pieces,kit,near)
 return true
}
function narrow(p,use,pieces,kit,near){
 const {box:B,face:F,flat:R,pot:V,text:T,plant,cup,bottle,register,pane}=kit
 const A=p.w/2,D=p.depth,H=p.h,W=0xffffff,light=0xffe9bc,half=PI/2
 const pub=use==='pub',wine=use==='wine',pizza=use==='slice',juice=use==='juice'
 const quick=juice||pizza||use==='deli',wood=pub?0x573320:0x976241
 const ink=0x241f1b,shop=pub?[0x254234,0x5a2631,0x24323d][p.seed%3]:juice?0x5d8635:
   pizza?0x9f281f:wine?0x4c1d2d:quick?0x235377:use==='brasil'?0x315c48:use==='bistro'?0x53666a:0x7e392b
 const cut=pub||wine?0x6a4330:quick?0xe2e0d6:0xdbb999
 const Y=min(H-.43,2.432)
 if(!near){
   for(let j=0;j<4;j++){
     const light=i=>i===0?1.24:i===4?.59:.97
     R(0,0,-D*(j+.5)/4,p.w,D/4,quick?0xeaded3:0xc59870,juice?3:quick?2:1,[light(j),light(j),light(j+1),light(j+1)])
   }
   R(0,.008,-.52,1.36,.848,W,54)
   R(0,H,-D/2,p.w,D,pub?0x7a5a43:ivory,6,.83)
   for(let s of S){
     const t=-s*half
     for(let j=0;j<4;j++){
       const z=-D*(j+.5)/4,x=s*(A-.093)
       F(s*A,H/2,z,D/4,H,cut,pub||wine?7:quick?5:4,[.54,.54,1,1],t)
       B(x,H-.108,z,.192,.208,D/4,wood,7)
       if(!wine&&!quick&&(!pub||s!==(p.seed%2?1:-1))&&j<3){
         B(x,1.678,z,.053,.841,.723,ink)
         F(x-s*.031,1.678,z,.654,.764,W,36+(j+(s<0?2:0)+p.seed)%6,1.225,t)
       }
     }
     const x=s*(A-1.009)
     for(let j=0;j<3;j++){
       const z=-1.606-(D-3.522)*j/2
       if(quick||wine)R(x,H-.023,z,.217,1.004,W,0,5.7)
       else{
         B(x,(Y+H)/2,z,.019,H-Y,.019,iron)
         V(x,Y-.096,z,.198,.224,shop,9,.089,1.14,false)
         V(x,Y-.104,z,.181,.016,light,9,.179,4.9)
       }
     }
   }
   F(0,H/2,-D,p.w,H,cut,7)
   B(0,Y-.027,-D+.095,p.w,.39,.178,shop,7)
   T(p.name,0,Y-.036,-D+.189,p.w-.356,.223,light)
   B(0,Y-.239,-D+.129,p.w-.17,.021,.11,light,0,3.7)
   const rear=pub?[17,13,18]:wine?[18,17,18]:juice?[22,15,22]:pizza?[46,10,46]:
     quick?[49,14,23]:[18,12,18]
   for(let j=-1;j<=1;j++)F(j*p.w*.31,Y-1.011,-D+.023,p.w*.302,1.377,W,rear[j+1],1.135)
   B(0,p.head-.127,-.167,.535,.194,.062,0x2b4837)
   T('EXIT',0,p.head-.126,-.205,.398,.114,light,PI)
 }
 function labels(x,z,n,y=.96){
   for(let i=0;i<n;i++){
     const j=i+p.seed
     bottle(x+.16*(i-(n-1)/2),y,z,.267+(j%5)*.021,[0x394729,0x672734,0x955732,0x282e1b][j%4],j%8,i%3===0)
   }
 }
 function pie(x,y,z){
   V(x,y,z,.269,.024,chrome,13)
   V(x,y+.022,z,.252,.027,0xb36525,13)
   V(x,y+.048,z,.221,.013,0xffc159,13)
   for(let j=0;j<7;j++)V(x+.143*cos(j*2.693),y+.061,z+.143*sin(j*2.693),.042,.011,0xac2b19,6)
 }
 for(let {name,x,z,w,d} of pieces){
   const s=x<0?-1:1,theta=-s*half
   if(name==='rear'){
     if(!near){
       B(0,.481,z+.678,p.w-.043,.962,.602,shop,7)
       B(0,.98,z+.657,p.w-.025,.069,.712,quick?ivory:wood,quick?165:1)
       B(0,.151,z+.994,p.w-.073,.056,.049,bronze)
       if(wine)B(0,1.018,-D+.213,p.w-.087,.056,.33,wood,7)
     }else{
       register(-.65,1.016,z+.573,1)
       if(wine||pub)labels(.882,z+.733,6,1.016)
       else if(pizza)pie(1.049,1.016,z+.658)
       else plant(1.042,1.016,z+.739,1.12)
       if(wine)for(let j=-1;j<=1;j++)labels(1.24*j,-D+.213,6,1.047)
     }
   }else if(name==='window'){
     if(!near){
       B(x,.318,z,w-.052,.63,d,shop,7)
       B(x,.652,z,w,.056,d,wood,1)
       if(wine||pub||pizza){
         B(x,1.493,z,w-.086,.051,.34,wood,1)
         T(wine?'WINE':pizza?'SLICES':'DRAFT',x,1.841,z+.182,w-.12,.184,light)
       }
     }else if(wine||pub)labels(x,z+.076,6,.685)
     else if(pizza)pie(x,.688,z)
     else plant(x,.686,z,juice?1.45:1.13)
   }else if(name==='bench'){
     if(near)continue
     B(x,.231,z,w,.443,d,wood,7)
     B(x,.452,z,w+.004,.067,d,shop)
     B(s*(A-.084),.781,z,.162,.751,d,shop)
     B(s*(A-.094),1.182,z,.181,.057,d,wood,7)
     for(let j=1;j<d/.284;j++)B(s*(A-.166),.844,z-d/2+.284*j,.015,.614,.015,ink)
   }else if(name==='table'){
     if(near){
       V(x,.809,z,.156,.022,ivory,10)
       R(x,.834,z,.241,.241,W,use==='trattoria'?56:57,1.2)
       cup(x,.813,z+.236)
     }else{
       B(x,.772,z,w,.072,d,use==='bistro'?ivory:wood,1)
       V(x,.063,z,.052,.681,iron)
       V(x,.001,z,.19,.064,iron)
     }
   }else if(name==='stool'){
     if(!near){
       V(x,.001,z,.176,.072,iron)
       V(x,.071,z,.04,.592,bronze)
       V(x,.655,z,.19,.081,shop,9)
     }
   }else if(name==='wall'){
     if(!near){
       B(x,1.064,z,w-.073,2.128,d,ink)
       for(let i=0;i<5;i++){
         const display=wine?i%2?18:17:juice?22:pizza?i===1?10:46:i%2?49:23
         F(x-s*.21,1.162,z+d*(i-2)/5,d/5-.021,1.722,W,display,1.315,theta)
       }
       for(let j=0;j<5;j++)B(x,.274+.45*j,z,w,.049,d,wood,7)
     }
   }else{
     const bar=name==='bar',u=x-s*w*.45
     if(!near){
       B(x,.479,z,w-.098,.95,d,shop,7)
       B(x,1.009,z,w,.097,d,bar?wood:ivory,bar?1:165)
       B(u,.807,z,.071,.071,d,gilt)
       const menu=bar?[17,18,13,17,18]:pizza?[46,10,10,46,10]:juice?[22,15,15,15,22]:[49,14,8,14,21]
       for(let i=0;i<5;i++)F(s*(A-.044),1.653,z+d*(i-2)/5,d/5-.024,1.062,W,menu[i],1.539,theta)
       if(!bar){
         F(u,1.34,z,d,.554,W,0,1,theta,pane)
         B(x,1.626,z,w,.044,d,chrome)
         for(let j of S)B(u,1.333,z+j*(d/2-.032),.054,.54,.052,chrome)
       }
     }else for(let i=0;i<4;i++){
       const Z=z+d*(i-1.5)/4
       if(pizza)pie(x,1.064,Z)
       else if(bar)cup(u+s*.117,1.064,Z)
       else if(juice){
         B(x,1.079,Z,.465,.042,.539,wood)
         for(let j=0;j<9;j++)V(x+.136*(j%3-1),1.091,Z+.139*(floor(j/3)-1),.061,.122,[0xeabe37,0x95c637,0xf98a18,0xda4232][i],7,.049,1.44)
       }else labels(x,Z,3,1.064)
     }
   }
 }
}
// A synchronous frontage may join the staged survey painting on a
// neighbouring block. Both receive the same completed texture.
function atlas(k,defer=false){
 return k.shared.garmentPanels||k.sharedSheets('garmentPanels',paintPanels,()=>k.shared.garmentPanels,defer&&k.isStaging())
}
function paintPanels(k,phase,texture,raster){
 const T=k.T,frame=new T.Matrix4(),quads=new Map()
 const jobs=[]
 const tex=texture(1024,1024,c=>{
   function chip(id,x,y,w,h){
     const q=new T.PlaneGeometry(),uv=q.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,(x+1.5+(w-3)*uv.getX(i))/1024,1-(y+1.5+(h-3)*(1-uv.getY(i)))/1024)
     quads.set(String(id),q)
     c.setTransform(1,0,0,1,x,y)
   }
   function type(name,x,y,w,size,fill,font='Georgia'){
     c.fillStyle=fill;c.font='bold '+size+'px '+font;c.textAlign='center'
     c.fillText(name,x,y,w)
   }
   const house=['#2b1e22','#151f2c','#441a1d','#263532','#16171b']
   function border(w,h,col='#c49b55'){
     c.strokeStyle=col;c.lineWidth=1.8;c.strokeRect(4,4,w-8,h-8)
   }
   let n=0
   for(const [id,name] of Object.entries({...theatres,1024926:'McGRAW-HILL',1014460:'512   SEVENTH   AVENUE'})){
    jobs.push(()=>{
     chip(id,(n%2)*512,floor(n/2)*68,512,68)
     const press=id==='1024926'
     c.fillStyle=press?'#33696e':house[+id%5];c.fillRect(0,0,512,68)
     if(!press)border(512,68)
     const font=press||n%3===2?'Arial':'Georgia'
     type(name,258,55,480,press?61:45,'#160e0e',font)
     type(name,255,51,480,press?61:45,press?'#b4cac9':'#fff0bc',font)
     n++
    })
   }
   for(let i=0;i<8;i++){
    jobs.push(()=>{
     chip('band'+i,i%2*512,544+floor(i/2)*62,512,62)
     const fill=['#bc9d72','#c59f71','#d2b697','#b4865e','#bd8261','#b19a6c','#4d9294','#846759'][i]
     c.fillStyle=['#614337','#453438','#84715b','#754939','#69362e','#252b2e','#254e56','#44362d'][i]
     c.fillRect(0,0,512,62)
     c.fillStyle=fill
     for(let y of [4,55])c.fillRect(0,y,512,3)
     for(let j=0;j<12;j++){
       c.save();c.translate(512*(j+.5)/12,31)
       c.lineWidth=2.8;c.strokeStyle=fill
       if(i===0||i===2||i===4){
          for(let a=0;a<8;a++){
           c.rotate(PI/4);c.beginPath();c.ellipse(0,11,3.8,8,0,0,tau);c.fill()
          }
          c.fillRect(-3,-3,6,6)
       }else if(i===6){
          for(let a=-2;a<=2;a++)c.fillRect(-21,a*8,42,6.6)
       }else{
          c.rotate(PI/4);c.strokeRect(-13,-13,26,26)
          c.fillRect(-6,-6,12,12)
       }
       c.restore()
     }
    })
   }
   for(let i=0;i<8;i++){
    jobs.push(()=>{
     chip('cloth'+i,i*128,792,128,232)
     c.fillStyle=['#bba786','#76373c','#1c343f','#242f3c','#874f34','#968069','#3b3c39','#526764'][i]
     c.fillRect(0,0,128,232)
     for(let j=0;j<128;j++){
       c.fillStyle='rgba(10,6,5,'+(.27+.154*sin(j*.183)+.116*cos(j*.27)+.037*sin(j*3.6))+')'
       c.fillRect(j,0,1,232)
     }
     for(let j=4;j<232;j+=i%2?12:25){
       c.fillStyle=i%3?'#ecd9a742':'#20191a45'
       if(i!==5)c.fillRect(0,j,128,1.7)
       if(i!==1)c.fillRect(j,0,1.55,232)
     }
     if(i===2||i===7)for(let j=0;j<210;j+=19)for(let x=10;x<124;x+=22){
       c.fillStyle=i===2?'#a88052':'#dbc1a2'
       c.beginPath();c.ellipse(x+j%7,j+9,4.7,2.1,j+x,0,tau);c.fill()
     }
    })
   }
   // Split two of the fabric swatches into lobby playbills and drapery.
   for(let i=0;i<2;i++){
    jobs.push(()=>{
     chip('show'+i,768+128*i,792,128,232)
     c.fillStyle=i?'#221b2f':'#6b1822';c.fillRect(0,0,128,232)
     border(128,232)
     type('BROADWAY',64,32,109,18,'#ebc46d')
     type('PRESENTS',64,46,79,10,'#ffedbf')
     c.save();c.translate(64,119)
     for(let j=0;j<15;j++){
       c.rotate(tau/15)
       c.fillStyle=j%2?'#c58546':'#936040'
       c.beginPath();c.moveTo(0,0);c.lineTo(-3,53);c.lineTo(3,53);c.fill()
     }
     c.fillStyle=i?'#598293':'#e3af54'
     c.beginPath();c.arc(0,0,35,0,tau);c.fill()
     c.fillStyle=i?'#282c34':'#711f21'
     for(let j=0;j<5;j++)c.fillRect(j*10-24,14-(j%3)*8,8,14+8*(j%3))
     c.restore()
     type(i?'NOCTURNE':'UPTOWN',64,86,109,18,'#fff2ca')
     type('NEW YORK',64,200,99,14,'#ffedbf')
     type('BOX OFFICE',64,217,90,11,'#e9bf62')
    })
   }
   for(let begin=0;begin<jobs.length;begin+=4)phase(function playbills(){
     for(let i=begin;i<min(jobs.length,begin+4);i++)jobs[i]()
     raster(c)
   })
 })
 const m=new T.MeshStandardMaterial({map:tex,roughness:.739})
 const add=(id,x,y,z,w,h,a=0)=>{
   frame.makeRotationY(a)
   const e=frame.elements;e[0]*=w;e[2]*=w;e[5]*=h
   k.add(quads.get(String(id)),m,frame.setPosition(x,y,z))
 }
 return add
}
function marquee(k,f,near){
 const {id,w,ground:g,seed}=f,B=k.box
 const span=min(w-.94,id==='1024660'?6.13:9.6+seed%8),m=span/2
 const y=min(4.68,g-.633),depth=id==='1024660'?2.12:2.41
 const col=seed%3===2?bronze:iron
 B(0,y,depth*.5,span,.861,depth,col)
 B(0,y+.479,depth*.5,span+.197,.127,depth+.169,gilt)
 B(0,y-.479,depth*.5,span+.237,.112,depth+.152,gilt)
 if(!near)return
 const tile=atlas(k)
 tile(id,0,y,depth+.019,span-.164,.813)
 for(let s of S){
   tile(id,s*(m+.015),y,depth*.5,depth-.073,.778,s*PI/2)
   for(let j=0;j<3;j++)B(s*(m-.17),y+.589+j*.217,depth*.51,.142,.135,depth-.223,col)
   k.rod(s*(m-.668),y+.427,depth-.297,s*(m-.668),y+2.53,.114,.036,iron,6)
   for(let j=0;j<3;j++)B(s*(m-.19),y-.541,.491+.617*j,.164,.049,.229,ivory)
 }
 B(0,y-.444,depth*.5,span-.391,.049,depth-.133,0xe8d9b3)
 // Recessed brass-framed entrance leaves and show cases. Only theatre
 // facades without a reserved doorway have this ornamental bank.
 if(!f.room&&span>8){
   const width=min(span-3.41,7.83),d=width/8
   B(0,1.963,.369,width+.391,3.961,.283,col)
   B(0,1.565,.519,width,3.202,.084,smoke)
   for(let i=0;i<8;i++){
     const x=d*(i-3.5)
     B(x,.291,.567,d-.076,.458,.044,bronze)
     B(x,2.566,.573,d-.061,.071,.039,gilt)
     B(x+(i%2?-.32:.32)*d,1.192,.611,.029,.627,.048,gilt)
     if(i)B(x-d*.5,1.624,.574,.058,3.125,.061,gilt)
     if(!k.eco)B(x,3.404,.536,d-.13,.241,.067,0xcdb281)
   }
   for(let s of S){
     const x=s*(width*.5+.952)
     B(x,1.916,.416,1.46,3.813,.259,col)
     B(x,1.841,.569,1.241,2.11,.134,gilt)
     tile('show'+((s+1)/2),x,1.841,.652,1.141,2.012)
     B(x,3.087,.667,1.338,.124,.445,col)
     B(x,3.003,.81,.797,.046,.122,0xf5d898)
   }
 }
 if(!k.eco)for(let j=0;j<min(32,round(span/.291));j++){
   const x=(j+.5)*(span-.21)/min(32,round(span/.291))-m+.105
   B(x,y-.465,depth+.087,.077,.073,.043,0xffedbc)
   B(x,y+.478,depth+.097,.081,.062,.037,0xffe8b6)
 }
}
function pressDoor(k,f,near){
 const B=k.box
 B(0,3.14,.411,7.52,6.32,.512,smoke)
 for(let s of S){
    B(2.907*s,3.15,.687,1.023,6.265,.601,0x21434a)
    B(2.907*s,3.14,1.019,.868,6.227,.116,0x34676c)
    for(let j=0;j<5;j++)B(2.907*s,3.24+(j-2)*.294,1.088,.874,.087,.052,gilt)
 }
 B(0,1.762,.699,4.936,3.471,.128,0x25383d)
 B(0,4.267,1.031,7.595,.39,1.614,0x236574)
 B(0,4.42,1.047,7.715,.063,1.724,0x9cc4b9)
 if(!near)return
 atlas(k)(f.id,0,5.265,.707,4.72,.821)
 for(let j=-3;j<=3;j++){
   B(j*.788,1.734,.801,.074,3.43,.111,chrome)
   if(j<3){
     B((j+.5)*.788,.234,.796,.708,.296,.067,bronze)
     B((j+(j%2?.21:.79))*.788,1.163,.851,.054,.741,.072,gilt)
   }
 }
 for(let y of [2.738,3.17,3.411])B(0,y,.841,4.806,.084,.069,chrome)
 for(let s of S){
   for(let j=0;j<7;j++)B(2.507*s+.121*s*j,3.111,1.079,.029,6.049,.031,0x528d8b)
   B(s*1.861,4.034,1.417,2.493,.117,.42,0xede4ca)
 }
}
function dress(k,f,near){
 const {id,w,h,seed,year,ground:g,floors,variant:v,upperOnly:upper,kind}=f
 if(w<2.16||h<2.72||w>179)return
 const B=k.box,m=w/2,n=window.CityStyle?.verified?.(id,w,2,f.ry)?.n||window.CityBays(f.type,w,seed,2)
 const old=year<1954||f.type===4
 const gothic=/Gothic|Tudor/.test(f.style)||id==='1022577'
 const deco=/Deco|Moderne/.test(f.style)||old&&year>=1926&&year<=1941
 const garment=f.z>-3730&&f.z< -3100&&f.x> -1510&&f.x< -570&&old&&f.type===4
 const west=f.x< -1420&&old
 const tower=f.type===7||f.type===6
 const press=id==='1024926',navarre=id==='1014460'
 const house=theatres[id]&&!upper&&(id==='1024660'?w<7&&f.ry< -2:id==='1023391'?f.ry>.01:w>13)
 const wall=window.CityPalette[v]||0xa38b76
 const dark=press?0x1a414b:gothic?0x644841:old&&seed%2?0x634e43:slate
 const trim=press?0x458083:navarre?0xc3ae8b:tower?chrome:
   /Limestone|White|Glaze/.test(f.mat)?ivory:west&&seed%3===0?terracotta:[0xc7b599,0xa69682,0xb79978,0xcfc4ab,0x997965][seed%5]
 k.front(f,()=>{
   if(house)marquee(k,f,near)
   if(press&&!upper&&f.ry< -2)pressDoor(k,f,near)
   if(!f.skipCrown&&!press){
     // A slight outward fall keeps rain off the projecting drip face.
     // A tower jamb at each side ends 20 mm inside the parcel line.
     // Keep the two chrome end faces behind those returns.
     B(0,h-.115,.124,w-(tower?.073:.041),tower?.238:.369,.411,trim,0,.041)
     if(old&&near){
       // The shared office cornice projects .263 m. Leave its lower
       // return exposed and carry our contrasting fascia just beyond it.
       B(0,h-.357,.14,w-.054,.123,.278,dark,0,.062)
       B(0,h+.065,.304,w-.048,.106,.219,trim)
     }
   }
   if(upper||g>=h-.377)return
   const height=h-g
   if(!tower&&near&&w>3.4&&height>.82){
     const count=clamp(round(w/6.38),1,k.eco?3:8)
     const tile=atlas(k),index=press?6:deco?5:gothic?3:seed%5
     for(let i=0;i<count;i++)tile('band'+index,(i+.5)*w/count-m,g+.201,.479,w/count-.024,.317)
     B(0,g+.406,.193,w-.052,.085,.668,trim)
   }else if(!tower||!near)B(0,g+.117,.14,w-.091,.168,.377,trim)
   if(press)return
   const special=garment||deco||gothic||tower||house
   if(!near&&!special||height<2.52)return
   const count=clamp(round(n/(tower?4:2)),1,near?9:4)
   if(w>3.8&&(special||west&&f.type===1)){
     for(let i=0;i<=count;i++){
       let x=(round(n*i/count)/n-.5)*w
       x=clamp(x,-m+.203,m-.203)
       const D=navarre?.32:gothic?.294:tower?.141:.201
       // Shallow mirrored flutes, turned in towards the centre bays.
       // A square return otherwise cuts straight through the jamb caps.
       B(x,g+height*.5,.174,D,height-.277,.273,trim,x<0?.055:-.055)
       if(!near||k.eco)continue
       if(!tower)B(x,g+height*.5,.317,D*.38,height-.296,.058,wall)
       B(x,g+.621,.282,D+.083,.457,.261,dark)
       if(!f.skipCrown){
         B(x,h-.45,.298,D+.098,.721,.282,trim)
         if(deco||gothic){
           B(x,h+.121,.172,D+.219,.654,.531,trim)
           B(x,h+.493,.185,D+.061,gothic?.962:.306,.327,dark)
         }
       }
     }
   }
   if(!near||height<3.32)return
   if(navarre&&f.ry>1)atlas(k)(id,0,g+.228,.52,6.16,.526)
   const pitch=height/max(1,floors-1)
   if((garment||gothic||house)&&pitch>2.5&&height>5.6){
     // The pattern-shop windows carrying swatches face the numbered
     // streets above the shipping lobby, clear of the actual shop bays.
     B(0,g+pitch-.118,.243,w-.096,.174,.558,trim)
     B(0,g+pitch-.257,.342,w-.12,.054,.196,dark)
     const tile=atlas(k)
     for(let i=0;i<n;i+=max(1,ceil(n/14))){
       const x=w*((i+.5)/n-.5)
       B(x,g+pitch+.113,.276,min(1.207,w/n*.68),.273,.196,trim)
       if(!k.eco)B(x,g+pitch+.113,.39,.196,.196,.093,deco?bronze:dark,0,0,PI*.25)
       if(garment&&seed%3===1&&i%3!==2&&w/n>1.84){
          const width=min(1.39,.49*w/n)
          tile('cloth'+((i+seed)%6),x,g+pitch*.519,.251,width,min(2.154,pitch*.581))
       }
     }
   }
   if(west&&!tower&&w>4.9&&w<19&&floors>=3&&pitch>2.41&&seed%3===0&&!k.eco&&!f.room){
     // Side-wall downpipe tucked against the masonry pier.
     const x=m-.171
     B(x,h*.49,.359,.093,h*.978,.087,slate)
     for(let j=0;j<min(6,floors-1);j++)B(x,g+.317+j*pitch,.408,.136,.083,.044,iron)
   }
 })
}

// The high masonry setbacks and the office slabs often sit tens of metres
// back from the tax-lot street face. Work directly on each upper survey
// contour rather than extruding ornament up from the shops.
const whiteSlabs=new Set(['1022678','1022693','1022706'])
const seventh=new Set(['1014460','1017601','1015235','1024656','1014413'])
const redBands=new Set(['1023157','1084455'])
// The cross-park sightline from 42nd Street. Keep each surveyed stage,
// including stepped rears and the skewed chamfers of the Radiator Building.
// Exact addresses, image references and modeled limits in research/garment.md.
const southRows=new Set([1016047,1016048,1016049,1090404,1016053,1016055,1080745,1080744,1016057,1016058,1016059,1016060,1017602])
function southKit(k,defer=false){
 return k.shared.bryantSouthArt||k.sharedSheets('bryantSouthArt',paintSouth,()=>k.shared.bryantSouthArt,defer&&k.isStaging())
}
function paintSouth(k,phase,texture,raster){
 const T=k.T,rects={},r=k.rng(402389),M=new T.Matrix4()
 const legends=[
   ['BRYANT PARK HOTEL','#181818','#f6eedb'],['Célon','#351d19','#f0c487'],['KOI','#2b2120','#efe2cb'],
   ['GUTTMAN','#1a5290','#ffffff'],['CUNY','#095494','#ffffff'],['Community College','#005fa2','#ffffff'],
   ['BLUE BOTTLE COFFEE','#f1e6d4','#382f28'],['LE PAIN QUOTIDIEN','#442827','#f4dcb4'],
   ['BRYANT PARK PLACE','#26312d','#e6c892'],['2 4   B R Y A N T   P A R K','#363630','#edddba'],
   ['LA PECORA BIANCA','#42533a','#fff7d2'],['P A R K   T E R R A C E','#2b302b','#ded6b5'],
   ['T H E  B R Y A N T','#4b4237','#ddd2af'],['8  WEST  40TH','#272b2c','#e3ceb1'],['1 0   B R Y A N T','#343331','#d6c7a3'],
   ['HERITAGE  GRAND  BAKERY','#68453a','#eee6d3'],['S T U D I O S','#283235','#d5c295'],['B R Y A N T   P A R K','#303433','#e6d2ae'],
   ['THE NEW YORK PUBLIC LIBRARY','#8c2e24','#fffaee'],['Stavros Niarchos Foundation Library','#313736','#fffff4'],['455 FIFTH AVENUE','#323331','#ffefcc'],
   ['5 4   W E S T   4 0','#292b28','#e4d3b6'],['6 0   W E S T   4 0','#383639','#e1cea6'],['7 0   W E S T   4 0','#353739','#e8daba'],
   ['TALEA','#d2a18c','#722c28'],['1924     RAYMOND HOOD','#725230','#f7e9b4'],['W 40 STREET','#113829','#f1ebd9'],
   ['ADVENTIST CENTER','#402f24','#efe8da'],['Ole & Steen','#193433','#ece7cf']
 ]
 const tex=texture(1024,1024,c=>{
   const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const chip=(n,x,y,w,h)=>{
     c.setTransform(1,0,0,1,x,y)
     const g=rects[n]=new T.PlaneGeometry(),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,(x+2.5+(w-5)*uv.getX(j))/1024,1-(y+2.5+(h-5)*(1-uv.getY(j)))/1024)
   }
   for(let start=0;start<legends.length;start+=5)phase(function fascia(){
     for(let j=start;j<min(legends.length,start+5);j++){
       const [title,bg,fg]=legends[j]
       chip(j,j%3*341,floor(j/3)*46,341,46);box(0,0,341,46,bg)
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg
       c.font=(j===1?'italic ':'')+(j===11||j===12?'':'bold ')+'36px '+([3,4,5,6,15,18,19,24,26].includes(j)?'Arial':'Georgia')
       c.save();c.translate(170,25);c.scale(313/c.measureText(title).width,.91);c.fillText(title,0,0);c.restore()
     }
     raster(c)
   })
   phase(function shopGlass(){
     for(let j=0;j<8;j++){
       chip('win'+j,j*128,469,128,216)
       const grad=c.createLinearGradient(0,0,55,213)
       grad.addColorStop(0,j===2?'#c2ab87':'#869292');grad.addColorStop(.45,j%2?'#414f57':'#566268');grad.addColorStop(1,'#17232c')
       box(0,0,128,216,'#16171a');box(7,7,114,199,grad)
       for(let t=0;t<7;t++)box(7+t*16,104-47*r(),15,105,r()>.6?'#30333454':'#19272939')
       if(j>3){
         let v=19+floor(82*r())
         box(8,8,112,v,'#d1c7b2a3')
         for(let s=0;s<v;s+=4)box(9,10+s,111,1,'#514b4658')
       }
       box(7,105,114,7,'#1f1d1c');box(7,110,114,2,'#56524b')
       box(10,12,3,188,'#eef5f336');box(7,199,114,4,'#171e29')
     }
     raster(c)
   })
   // Black tile, tumbled limestone, green copper, full black brick.
   for(let id=0;id<4;id++)phase(function tile(){
      chip('stone'+id,id*256,686,256,337)
      box(0,0,256,337,['#08090a','#8f8274','#364944','#151513'][id])
      let H=[56,42,337,7][id],W=[128,93,21,21][id]
      for(let j=0;j<337;j+=H)for(let i=-1;i*W<256;i++){
        const x=(i+(id===3||id===1?j/H%2*.5:0))*W,col=['#212127','#d0c6b7','#53776c','#292625'][id]
        box(max(0,x),j,min(256-max(0,x),W+min(x,0))-.65,min(H,337-j)-.72,col)
        c.globalAlpha=.02+r()*.057;box(max(0,x),j,min(256-max(0,x),W+min(x,0)),min(H-1,337-j),r()>.4?'#eee8cc':'#713413');c.globalAlpha=1
      }
      for(let i=0;i<1900;i++)box(r()*253,r()*327,1+r()*1.7,1+r()*7,r()>.49?'#e5e6dc0d':'#1a100810')
      raster(c)
   })
 })
 const surface=new T.MeshStandardMaterial({map:tex,roughness:.63})
 const light=new T.MeshBasicMaterial({map:tex})
 const gold=new T.MeshStandardMaterial({color:0xdcaa54,metalness:.22,roughness:.41})
 const pad=(j,x,y,z,w,h,a=0,rx=0)=>{
    const g=rects[j]
    M.makeRotationFromEuler(new T.Euler(rx,a,0,'YXZ')).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
    k.add(g,typeof j==='number'?light:surface,M)
 }
 const pane=new T.PlaneGeometry()
 pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 const display=(x,y,z,w,h,j,seed)=>{
   const depth=k.shared.shopDepth
   if(!depth?.userData?.encode)return k.plane(x,y+h*.5,z,w,h,smoke)
   depth.userData.encode(pane,0,0,h,w,0,{x:0,w,h,j,seed})
   k.add(pane,depth,M.makeScale(w,h,1).setPosition(x,y+h*.5,z))
 }
 return {pad,display,gold}
}
function along(k,a,base,fn){
 for(let j=0;j<a.length;j+=2){
   const m=(j+2)%a.length,x=a[j]*.01,z=a[j+1]*.01,dx=a[m]*.01-x,dz=a[m+1]*.01-z
   if(abs(dx)+abs(dz)<.111)continue
   const w=hypot(dx,dz)
   k.group(x+dx*.5,base,z+dz*.5,atan2(-dz,dx),()=>fn(w,j/2,x+dx*.5,z+dz*.5,dx/w,dz/w))
 }
}
function radFace(k,near,w,g,annex){
 const {box:B,plane:P,rod:R}=k,{pad,gold,display}=southKit(k)
 const ebony=0x16151a,antique=0x836238,sand=0xccb490
 const half=w*.5,door=annex?3.18:1.696,aw=annex?4.792:4.258
 const a=annex?6.123:5.621,t=9.26
 // Ground showroom, bronze divisions and deep round entrance.
 B(0,g+t*.5-.254,.092,w+.081,t+.653,.289,ebony)
 for(let s of S){
    const side=half-door-.57,X=s*(door+side*.5)
    if(near)display(X,g+.476,.266,side,a-.62,annex?8:s<0?9:42,41+s*13)
    else P(X,g+a*.5,.249,side,a-.447,smoke)
    const n=annex?7:4
    B(X,g+.195,.281,side,.502,.272,0x4e2822)
    pad('stone0',X,g+(t+a)*.5,.261,side,t-a)
    for(let j=0;j<=n;j++){
      const U=X+(j/n-.5)*side
      B(U,g+a*.497,.326,.069,a-.025,.129,antique)
      if(near)B(U+.025,g+a*.498,.407,.017,a,.021,gold)
    }
    for(let Y of [a-.145,a*.754])B(X,g+Y,.341,side,.079,.127,bronze)
    B(s*(half-.285),g+t*.5,.294,.558,t,.277,ebony)
    if(near){
       pad('stone0',s*(half-.286),g+t*.5,.436,.55,t)
       if(annex){
          const q=s*7.683
          R(q,g+a+.572,.406,q,g+8.758,2.775,.043,chrome,7)
          pad(s===1?3:4,q,g+7.503,1.789,1.979,1.01,PI*.5,.0)
          pad(s===1?3:4,q-.021,g+7.503,1.789,1.979,1.01,-PI*.5,.0)
       }else{
          pad(s===1?1:2,X,g+a*.621,.426,1.402,.43)
          B(s*(door+.105),g+2.132,.495,.216,4.468,.33,ebony)
       }
    }
 }
 const arcY=g+3.497,rad=door*.911
 if(!annex){
   for(let j=0;j<20;j++){
     const a=PI*(j+.5)/20
     B(rad*cos(a),arcY+rad*sin(a),.353,.149,rad*.163,.19,antique,0,0,a)
     if(near)B((rad+.106)*cos(a),arcY+(rad+.106)*sin(a),.472,.048,.274,.116,gold,0,0,a)
   }
   for(let j=-4;j<=4;j++){
      const x=j*.303,H=Math.sqrt(max(.004,rad*rad-x*x))
      P(x,arcY+H*.46,.276,.275,H*.919,0xb9642e)
   }
   B(0,arcY+.611,.384,rad*1.798,.052,.085,ebony)
   for(let q of [-1,1])for(let j=0;j<3;j++){
      const x=q*(door+j*.09)
      B(x,g+3.257,.371+j*.051,.073,6.638+j*.36,.106,bronze)
      R(x,g+6.375+j*.18,.398,x,g+6.911+j*.18,.398,.065,gold,5)
   }
   if(near)pad(25,door+.134,g+1.659,.675,.284,.25)
 }else{
   B(0,g+4.42,.317,door*2,2.412,.117,0x0b4a88)
   pad(3,0,g+4.802,.386,4.271,.696)
   pad(5,0,g+4.186,.385,3.126,.423)
 }
 const width=annex?4.086:2.584
 B(0,g+1.573,.151,width+.066,3.443,.163,bronze)
 if(near)display(0,g+.143,.268,width,2.962,annex?8:9,319104)
 else P(0,g+1.635,.259,width,2.988,smoke)
 for(let q of [-1,0,1])B(q*width*.493,g+1.647,.376,.078,3.081,.182,antique)
 for(let q of S){
   B(q*width*.25,g+.186,.381,width*.453,.267,.117,bronze)
   B(q*width*.25,g+1.217,.379,width*.46,.097,.16,antique)
   R(q*.171,g+.836,.523,q*.171,g+1.836,.523,.028,gold,7)
   R(q*(aw*.5-.151),g+3.334,.637,q*(aw*.5-.151),g+3.062,2.421,.022,bronze,6)
 }
 B(0,g+3.23,1.293,aw,.335,2.378,annex?0x084d8d:ebony)
 pad(annex?4:0,0,g+3.243,2.496,aw-.196,.306)
 B(0,g+3.044,1.461,aw-.117,.038,1.736,antique)
 const num=annex?12:7
 for(let j=0;j<num;j++){
   const u=((j+.5)/num-.5)*w
   pad('win'+j%6,u,g+7.738,.288,1.368,1.843)
   if(near)B(u,g+7.765,.312,.052,1.841,.128,ebony)
 }
 B(0,g+t-.363,.341,w+.13,.311,.627,ebony)
 B(0,g+t-.161,.489,w+.186,.188,.788,gold)
 for(let j=0;j<=num;j++){
    const u=(j/num-.5)*(w-.592)
    B(u,g+t-.481,.534,.433,.493,.626,antique)
    B(u,g+t-.657,.623,.364,.439,.471,gold,0,0,PI*.25)
    if(near){
      R(u,g+t-.962,.674,u,g+t-.64,.713,.107,bronze,5)
      for(let s of S)B(u+s*.163,g+t-.536,.912,.146,.266,.127,gold,0,0,s*.464)
    }
 }
}
function radiator(k,lot,near,lod){
 const {id,shape,base}=lot,annex=id==='1080744',src=k.cityRows.get(id),far=lod===2
 const {box:B,plane:P,rod:R}=k,ebony=0x171618,brass=0xb9883e
 const {pad,gold}=far?{gold:0xc69752}:southKit(k)
 const rows=src[16]||[[Math.round(lot.h*100),src[10],[],0]]
 // Gold terracotta piers terminate at the actual terraces. On the upper
 // cuts give both broad faces and the corners a stepped crest, including
 // the thin survey drum above the fluted main crown.
 for(let [t,p,,l] of rows){
   const low=(l||0)*.01,high=t*.01,rise=high-low
   const attic=low>=92.4,top=low>=78.1,crown=low>=62.23
   along(k,low?p:src[10],base+low,(w,i,x,z,c,s)=>{
     const front=c<-.926&&z< -3631.8&&w>9
     const cheek=abs(c)<.874&&abs(s)>.52&&abs(s)<.92&&w<3.71
     const cased=front||crown||!annex&&w>2
     if(!cased)return
     const depth=.111
     const mid=attic?brass:ebony
     if(far){
       if(!crown&&annex&&!front)return
       P(0,rise*.5,.155,w+.047,rise+.062,mid)
       if(crown||high>59||annex)P(0,rise-.692,.246,w+.143,1.475,gold)
       return
     }
     const grade=(k.height(x-s*.64,z+c*.64)-base)
     const length=w-.012
     if(!low&&front)radFace(k,near,w,grade,annex)
     const sill=!low&&front?9.108+grade:0
     const H=rise-sill
     if(H<.06)return
     // Draw opaque backings just above the city shell. A single dark layer
     // covers all of its default window positions even on thin bevels.
     B(0,sill+H*.5-.036,depth,w+.057,H+.121,.12,mid)
     if(!low&&!front)B(0,-.239,depth,w-.011,.432,.131,ebony)
     if(!low&&cheek){
       pad('stone0',0,grade+4.651,.233,w+.023,9.442)
       B(0,grade+9.148,.328,w+.123,.215,.52,gold)
     }
     const nb=annex?12:front?6:cheek?1:max(1,round(w/(crown?2.164:2.815)))
     const count=annex?3:crown?max(1,round(H/4.612)):max(1,round(H/3.932))
     const gap=H/count,pitch=w/nb
     if(!attic&&w>1.283&&H>2.1){
       for(let j=0;j<nb;j++){
         const u=(j+.5-nb*.5)*pitch
         if(!crown&&front&&nb===6&&j%2===0){
            const x=(j+1-nb*.5)*pitch
            pad('stone3',x,sill+H*.5,.187,pitch*2-.013,H-.033)
         }else if(!front||annex||crown)pad('stone3',u,sill+H*.5,.193,pitch-.014,H-.038)
         for(let row=!low&&cheek?2:0;row<count;row++){
           const v=sill+gap*(row+.51),W=min(pitch*.683,1.449),h=min(gap*.669,2.731)
           pad('win'+(i+row*3+j*11)%8,u,v,.204,W,h)
           if(near&&(front||cheek)&&low<45){
              B(u,v+h*.037,.226,W,.071,.078,0x151514)
              B(u,v-h*.5-.027,.244,W+.193,.096,.228,ebony)
           }
         }
       }
     }
     if(w<.566)return
     if(front||crown||w>4){
       const n=attic?max(1,round(w/1.449)):front&&nb>=6?nb/2:nb,step=length/n
       for(let j=0;j<=n;j++){
         const u=(j/n-.5)*(length-.261),q=H<3?.259:.374
         B(u,sill+H*.5,.242,q,H-.064,.312,attic?gold:ebony)
         if(crown||attic||high>62&&high<63){
            const h=min(H*.42,attic?3.476:crown?2.087:1.092)
            B(u,rise-h*.5+.113,.368,q+.125,h,.382,gold)
            B(u,rise+.096,.263,q*.744,.788,.446,brass)
            if(!attic&&H>3.26){
              B(u,rise-h*.31,.58,.138,h*.502,.093,ebony)
              B(u,rise-h*.711,.57,.307,.361,.13,gold,0,0,PI*.25)
            }
         }
       }
     }
     if(crown||abs(high-62.3)<.1||annex){
       B(0,rise-.221,.249,w+.034,.184,.476,gold)
       B(0,rise-.542,.289,w-.051,.213,.336,brass)
       if(crown&&H>3.4){
          const n=max(1,round(w/2.73))
          for(let j=0;j<n;j++){
             const x=(j+.5-n/2)*w/n,W=min(w/n*.636,1.473)
             if(attic)P(x,rise-2.314,.185,W*.441,1.718,shadow)
             if(w<1.5)continue
             for(let s of S)B(x+s*W*.271,rise-.876,.337,W*.66,.201,.365,gold,0,0,-s*.523)
          }
       }
     }
     if(low===0&&front){
       const stride=w/nb
       for(let j=0;j<nb;j++){
          const u=(j+.5-nb*.5)*stride
          B(u,sill+.344,.351,stride-.118,.518,.227,0x3e443f)
          B(u,sill+gap-.405,.291,stride-.156,.543,.319,gold)
          if(near)for(let t=-2;t<=2;t++){
             B(u+t*.222,sill+.337,.486,.039,.323,.028,brass)
             B(u+t*.201,sill+gap-.398,.477,.139,.217,.062,bronze,0,0,.425)
          }
       }
       B(0,sill+gap+.015,.398,w+.144,.103,.677,brass)
     }
   })
 }
}
function fortyStore(k,f,near){
 const id=+f.id,B=k.box,P=k.plane,R=k.rod,{pad,gold,display}=southKit(k)
 const {w,ground,h}=f,sn=id===1017602,cafe=id===1016057,lpq=id===1016059,ole=id===1016060
 const engineers=id===1016055,bryant=id===1090404,heritage=id===1016048,chapel=id===1016049
 const ny=id===1016047,style=ny?0xd3c6b3:chapel?0xa39377:bryant?0xb8b1a2:engineers?0xe7dcd0:sn?0xe4e0d5:ole?0xb99076:limestone
 const G=ny?8.71:sn?6.499:engineers?5.531:chapel?5.016:ground,facade=ole?0x183535:bryant?0x4a5740:lpq?0x472922:smoke
 const center=1016053===id,west=sin(f.ry)<-.92
 const distance=(u,z=.27)=>k.height(f.x+u*cos(f.ry)+z*sin(f.ry),f.z-u*sin(f.ry)+z*cos(f.ry))-f.base
 k.front(f,()=>{
    // Each storefront is closed. The two traversable stores on this block
    // use the index and the original portal geometry, including their offsets.
    B(0,G*.5-.411,.118,w-.012,G+.837,.227,facade)
    function frontage(x,width,caption,cat,door,metal,hang,interior=cat,level=G){
       const depth=width*.5,n=max(2,round(width/1.656)),y=distance(x),tall=level-y-.746
       if(near)display(x,y+.166,.269,width-.124,tall,cat,id+round(72*x))
       else P(x,y+tall*.5+.158,.265,width-.136,tall,smoke)
       for(let j=0;j<=n;j++) {
         const u=x+(j/n-.5)*(width-.133)
         B(u,y+tall*.519,.348,j&&j<n?.054:.124,tall+.381,.127,metal)
       }
       B(x,y+2.842,.305,width-.107,.086,.144,metal)
       B(x,y+.073,.289,width-.065,.328,.156,metal)
       B(x,level-.331,.314,width-.064,.715,.204,metal)
       const textW=min(width-.144,caption===18?6.904:caption===7?4.175:caption===11?5.31:3.187)
       const onCanopy=hang&&[7,10,11,15,19,28].includes(caption)
       if(caption!==null&&!(near&&onCanopy))pad(caption,x,level-.311,.433,textW,.438)
       if(door!==null){
          const u=x+door,Y=distance(u)
          B(u,Y+1.449,.367,2.001,2.927,.116,metal)
          if(near)display(u,Y+.123,.443,1.846,2.602,interior,319+id)
          else P(u,Y+1.4,.436,1.846,2.621,0x2e3a42)
          for(let q of [-1,0,1])B(u+q*.914,Y+1.407,.481,.062,2.751,.118,metal)
          for(let s of S){
            B(u+s*.456,Y+.181,.51,.879,.197,.077,bronze)
            R(u+s*.077,Y+.909,.563,u+s*.077,Y+1.492,.563,.023,gold,5)
          }
          B(u,Y+.051,.34,2.165,.129,.661,chrome)
       }
       if(hang){
         const Y=min(level-.951,y+3.603),awning=hang>0
         const extent=(awning?width-.211:min(5.382,width-.221))
         const u=awning?x:x+(door||0)
         B(u,Y+.249,.913,extent,.127,1.485,metal,0,awning?.34:0)
         B(u,Y+(awning?-.104:.245),1.662,extent+.038,.31,.15,metal)
         if(onCanopy&&near)pad(caption,u,Y+(awning?-.109:.246),1.747,min(extent-.099,textW*.871),.215)
         if(near)for(let s of S)R(u+s*(extent*.5-.092),Y+.819,.356,u+s*(extent*.5-.092),Y+.147,1.626,.017,bronze,5)
       }
    }
    function post(u,W,y,g,color){
      B(u,(g+y)*.5,.302,W,g-y,.454,color)
      B(u,y+.263,.359,W+.066,.659,.472,slate)
      B(u,g-.17,.356,W+.084,.253,.504,style)
    }
    function books(x,y,z,W){
       if(!near)return
       const n=clamp(floor(W/.14),4,14)
       for(let row=0;row<4;row++){
         B(x,y+.44*row,z,W,.051,.149,bronze)
         for(let j=0;j<n;j++){
            const h=.17+.179*abs(sin(26*j+row*11+x))
            B(x+W*((j+.5)/n-.5),y+row*.44+h*.5,z,W/n-.013,h,.113,[0xa34035,0xd3b27b,0x6c7874,0x785340,0x384649][(row*7+j*3)%5])
         }
       }
    }
    if(sn){
       const N=west?7:10,pitch=w/N
       B(0,G*.5,.184,w-.021,G,.088,style)
       for(let j=0;j<N;j++){
         const u=(j+.5-N*.5)*pitch,entry=west?j===3:j===6,side=west&&(j===2||j===4)
         frontage(u,pitch-.509,entry?19:null,8,entry?0:null,0x302b2c,entry?-1:0,8,5.663)
         if(!entry&&near&&j%2===0&&!side)books(u,1.032,.419,pitch*.442)
         if(side){
            B(u,2.497,.453,1.532,3.366,.103,0xb5392d)
            pad(18,u,2.887,.523,1.436,.282)
            for(let t=0;t<5;t++)P(u,2.468-t*.144,.519,1.122-t*.079,.044,ivory)
         }
         post(u-pitch*.5+.067,.622,-.229,G,style)
       }
       post(w*.5-.071,.526,-.263,G,style)
       B(0,G-.239,.294,w-.014,.814,.516,style)
       B(0,G+.205,.363,w+.162,.259,.743,limestone)
       return
    }
    if(bryant){
       const span=w/5
       // The two hotel approaches flank the entrance to the residential
       // tower. Restaurants use their separate awnings and glazed returns.
       for(let j=0;j<5;j++){
         const u=(j-2)*span,cap=[12,11,10,10,24][j]
         frontage(u,span,cap, j===0?8:j===1?42:j===4?17:31,j===3?null:0,j===4?0x7d3e34:j>=2?0x435640:0x37372f,j===0?0:j===1?-1:1)
         // The east end shares its lot line with the chapel return.
         // Keep even the projecting plinth inside the surveyed hotel.
         if(j===0)post(u-span*.5+.236,.314,-.143,G,style)
         else post(u-span*.5+.041,.429,-.143,G,style)
         if(near&&j>=2){
           for(let s of S){
             const x=u+s*2.176
             B(x,.481,.507,1.146,.842,.382,0x6c583a)
             for(let q=0;q<11;q++){
               const l=x+sin(q*19)*.48,a=.621+.409*sin(q*8)
               R(l,.827,.515,l+.183*sin(q),a+.787,.528,.058,q%2?0x486030:0x27432f,5)
             }
           }
         }
       }
       post(w*.5-.111,.305,-.212,G,style)
       B(0,(G+h)*.5,.067,w-.051,h-G,.105,0x394249)
       const N=9,n=30,dx=w/N,dy=(h-G)/n
       for(let j=0;j<N;j++)for(let a=0;a<n;a++){
         const u=(j+.5-N*.5)*dx,y=G+(a+.5)*dy
         pad('win'+(a*11+j*7+floor(j*a/6))%8,u,y,.151,dx-.327,dy-.306)
         if(near&&a<8)B(u,y,.163,.061,dy-.322,.182,slate)
       }
       for(let j=0;j<=N;j++)B((j-N*.5)*(w-.389)/N,(G+h)*.5,.23,.393,h-G,.483,style)
       for(let a=0;a<=n;a++)B(0,G+dy*a,.261,w-.02,a===5?.706:.366,.476,style)
       B(0,G+5*dy+.265,.491,w-.171,.062,.504,slate)
       return
    }
    if(ny){
       const n=west?3:7,pitch=w/n
       for(let j=0;j<n;j++){
         const u=(j+.5-n*.5)*pitch,entry=j===(n-1)/2
         frontage(u,pitch-.414,entry?14:null,entry?42:8,entry?0:null,0x332f29,entry?-1:0,42,5.425)
         if(!entry&&(j===0||j===n-1||j===2||j===4)){
            pad('stone1',u,2.11,.425,pitch-.614,4.112)
            for(let t=0;t<8;t++)B(u+pitch*((t-3.5)*.091),2.281,.481,.107,3.77,.194,bronze)
            B(u,.17,.497,pitch-.425,.451,.211,style)
         }
         B(u,G-1.827,.253,pitch-.369,3.109,.26,0x292e2d)
         if(near)for(let t=-2;t<=2;t++)B(u+t*pitch*.162,G-1.87,.43,.082,3.07,.263,bronze)
       }
       for(let j=0;j<=n;j++)post((j/n-.5)*(w-.415),.696,-.307,G,style)
       B(0,G+.113,.258,w-.019,.521,.671,style)
       return
    }
    if(heritage){
       frontage(-3.167,w-6.333,15,3,1.513,0x542e22,1)
       frontage(w*.5-3.167,6.294,13,8,0,0x393835,-1)
       post(w*.5-6.319,.501,-.175,G,style)
    }else if(engineers){
       frontage(0,w-.436,null,8,0,0x26312d,0)
       const postY=10.967
       B(0,(postY+G)*.5,.136,w-.039,postY-G,.217,style)
       for(let u of [-5.932,-3.288,0,3.288,5.932])pad('win'+(2+round(abs(u)))%8,u,7.57,.253,2.003,3.56)
       for(let s of S){
          post(s*(w*.5-.535),1.05,-.175,postY,style)
          for(let x of [1.714,2.332]){
             R(x*s,.214,.596,x*s,5.155,.596,.269,ivory,10)
             for(let y of [.245,.762,4.913,5.163])B(x*s,y,.601,.634,.178,.618,limestone)
          }
          B(s*1.723,4.778,1.089,.054,.063,1.603,bronze,0,.318)
       }
       B(0,4.401,.939,5.836,.651,1.875,0x2a3731)
       pad(8,0,4.396,1.899,4.632,.482)
       B(0,5.478,.557,6.087,.287,1.061,ivory)
       for(let row of [10.742,11.26,h-3.628,h-.219])B(0,row,.41,w-.082,.247,.88,style)
       for(let a=0;a<31;a++)B((a-15)*.475,10.342,.574,.117,.434,.357,limestone)
    }else if(chapel){
       frontage(0,w-.15,27,8,0,0x6a5544,0)
       B(0,(h+G)*.5,.141,w-.033,h-G,.256,style)
       for(let n=-1;n<=1;n++){
          const x=n*1.616
          pad('win'+(3+n),x,9.997,.302,1.392,5.825)
          for(let j=0;j<9;j++){
            const a=(j+.5)*PI/9
            B(x+.736*cos(a),12.338+.736*sin(a),.349,.119,.292,.266,ivory,0,0,a)
          }
          B(x,10.328,.373,.037,4.291,.073,bronze)
       }
       for(let s of S)post(s*(w*.5-.334),.573,-.201,h,style)
       B(0,5.267,.313,w-.022,.443,.571,ivory)
    }else if(cafe||lpq||ole){
       const label=cafe?6:lpq?7:28,door=cafe?6:lpq?4.662:5.37
       const W=w-door
       frontage(-W*.5,door,cafe?21:lpq?23:16,8,0,slate,-1)
       frontage(door*.5,W-.15,label,3,0,facade,cafe?0:1)
       if(cafe){
          const x=door-w*.5+1.197
          B(x,3.372,.773,.082,.078,1.279,iron)
          B(x,2.933,1.144,.071,.765,.707,ivory)
          for(let s of S){
             P(x+s*.055,2.909,1.143,.246,.361,0x008ed1,s*PI*.5)
             P(x+s*.056,3.118,1.143,.119,.129,0x008ed1,s*PI*.5)
          }
       }
       if(near){
         const u=door*.5+W*.295
         B(u,1.086,.418,1.811,.097,.184,bronze)
         B(u,1.681,.407,1.802,.077,.178,bronze)
         for(let j=0;j<9;j++)for(let y of [1.179,1.77]){
            const q=u+(j-4)*.182
            R(q,y,.425,q,y+.191,.428,.064,cafe?ivory:j%2?0xc29a60:0xa98453,7)
         }
       }
       post(door-w*.5,.558,-.173,G,style)
       if(ole){
         // North light glazing of the 1900–01 artist studios.
         B(0,G+19,.026,w-.047,37.921,.062,0x9d5742)
         for(let t=0;t<5;t++){
            let u=(t-2)*w/5
            for(let j=0;j<4;j++){
              const Y=G+(j+.5)*9.445
              B(u,Y,.105,w/5-.417,8.482,.187,0x202524)
              for(let l of [-1,0,1])pad('win'+(t*3+j*5+l+8)%8,u+l*w*.051,Y,.221,w*.049,8.288)
              B(u,Y-.405,.285,w*.167,.188,.166,0x26332f)
            }
            B(u,G+37.991,.282,w/5-.073,.423,.765,limestone)
         }
       }
    }else if(center||id===1016058){
       frontage(0,w-.405,center?9:22,8,0,0x313438,-1)
       for(let s of S)for(let j of [.172,.41])post(s*j*w,.493,-.217,G,style)
       if(!center)for(let j=0;j<8;j++)B((j-3.5)*w/8,8.116,.227,.372,4.051,.599,limestone)
    }
    for(let s of S)post(s*(w*.5-.24),.452,-.243,G,style)
    B(0,G+.117,.276,w-.028,.343,.619,style)
 })
}
// Mecanoo / Beyer Blinder Belle, 455 Fifth. The 1914 structure remains
// in the survey but its rooftop reading room and folded metal enclosure
// are missing. Use the Fifth Avenue corner as a local origin.
function circulatingRoof(k,lot,lod){
 const {T,box:B,plane:P,rod:R}=k,near=lod===0,far=lod===2
 const roofY=lot.base+lot.h,alloy=0x609288,teal=0x46746f,blue=0x3c6365,steel=0x747777
 const art=far?null:southKit(k),row=k.cityRows.get(lot.id)
 if(!far)along(k,row[10],lot.base,(w,i,x,z,c,s)=>{
   if(i>1)return
   const N=i?7:10,pitch=w/N,height=lot.h
   const g=6.81
   B(0,(height+g)*.5,.074,w+.012,height-g+.079,.109,0xd8d2c8)
   for(let j=0;j<N;j++){
     const u=(j+.5-N*.5)*pitch
     for(let z=0;z<5;z++)for(let q of S){
        const y=g+2.311+z*4.724
        art.pad('win'+(i+5*j+7*z+q+1)%8,u+q*pitch*.176,y,.161,pitch*.299,3.339)
        if(near&&z<4)B(u+q*pitch*.176,y+.683,.176,pitch*.301,.091,.09,iron)
     }
     if(near)for(let a=1;a<4;a++){
       const y=g+a*4.724
       B(u,y,.174,pitch*.716,.657,.076,0xc2bdb0)
       B(u,y,.233,pitch*.648,.493,.063,0xe3e0d9)
     }
   }
   for(let j=0;j<=N;j++){
     const x=(j/N-.5)*(w-.361)
     B(x,18.19,.205,.782,14.632,.392,0xdedbd6)
     if(near)for(let q of S)B(x+q*.329,18.316,.432,.058,14.441,.126,limestone)
   }
   for(let y of [11.462,25.82,height-.741])B(0,y,.312,w+.094,.318,.668,ivory)
   B(0,height-.227,.471,w+.326,.571,1.04,0x495653)
   B(0,height+.093,.523,w+.37,.133,1.219,iron)
 })
 k.group(-362.75,roofY,-3647.11,.06542,()=>{
    const L=5.773,F=5.561,W=39.26,D=21.71,A=4.696
    const X=L+W*.5,Z=F+D*.5
    B(X,A*.5,Z,W,A,D,0x375659)
    B(X,A+.189,Z,W+1.197,.491,D+.938,teal)
    if(!far){
       for(let j=0;j<4;j++){
          const side=j%2,n=side?12:21,w=side?D:W
          const [x,z]=[[X,F],[L+W,Z],[X,F+D],[L,Z]][j]
          k.group(x,0,z,(2-j)*PI*.5,()=>{
             for(let t=0;t<n;t++){
                const u=w*((t+.5)/n-.5)
                art.pad('win'+(t+3*j)%8,u,A*.491,.062,w/n-.096,A-.24)
                B(u-w/(2*n),A*.51,.078,.08,A,.191,chrome)
             }
          })
       }
       for(let side of [0,1]){
          const len=side?33.91:50.59,n=ceil(len/1.61)
          k.group(1.029,0,1.06,-side*PI*.5,()=>{
            for(let j=0;j<=n;j++)B(j*len/n,.649,0,.061,1.213,.068,chrome)
            for(let y of [.331,1.197])B(len*.5,y,0,len,.056,.066,steel)
          })
       }
    }
    // Folded ridge with a plated mechanical screen behind it. The long
    // rake rises eastward and the short side is chamfered towards Fifth.
    const p=[L-.524,A+.443,F-.436],q=[L+W+.512,A+.443,F-.436],r=[q[0],q[1],F+D+.436],s=[p[0],p[1],r[2]]
    const t=[L+9,7.928,F+6.69],u=[L+31.65,11.078,F+6.69],v=[u[0],11.078,F+17.131],w=[t[0],7.928,v[2]]
    const high=[L+34.374,17.053,F+11.095],peak=[high[0],15.781,v[2]],low=[L+.882,A+.782,F+13.307]
    function panel(color,...points){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
       const idx=[]
       for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1)
       g.setIndex(idx);g.computeVertexNormals()
       g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length*2),2))
       k.add(g,color,new T.Matrix4())
    }
    panel(alloy,p,t,u,q);panel(blue,q,u,high);panel(teal,high,peak,r,q)
    panel(blue,r,peak,v,w,s);panel(teal,p,s,low,t)
    panel(alloy,t,low,high,u);panel(blue,low,w,v,peak,high);panel(teal,s,w,low)
    if(!far){
       for(let [a,b,c,d,count] of [[p,q,t,u,51],[t,high,low,high,27],[q,r,high,peak,23]]){
         for(let j=0;j<count;j++){
           const m=(j+.5)/count,x=a.map((v,i)=>v*(1-m)+b[i]*m),z=c.map((v,i)=>v*(1-m)+d[i]*m)
           R(...x,...z,.039,0x47756d,4)
         }
       }
       B(X,A+.401,F-.464,W+.974,.085,.144,chrome)
    }
 })
}
// A folded metal panel above the wire service entrance. The reporters,
// rolled sheets and camera are an original arrangement of fan facets.
// Each patch has its own raised ridge. Face normals carry the light when
// the camera walks past. No sign texture, artwork or separate render pass.
function pressMetal(k){
 const T=k.T
 let g=k.shared.rockMetal
 if(!g){
   const p=[],c=[],rgb=new T.Color()
   function facet(z,rise,tint,pts){
     let X=0,Y=0,n=pts.length
     for(const [x,y] of pts){X+=x/n;Y+=y/n}
     for(let i=0;i<n;i++){
       let [x,y]=pts[i],[u,v]=pts[(i+1)%n]
       if((u-x)*(Y-y)-(v-y)*(X-x)<0){const a=x,b=y;x=u;y=v;u=a;v=b}
       p.push(x,y,z,u,v,z,X,Y,z+rise)
       rgb.set(tint).multiplyScalar([1.615,.872,1.89,1.123,1.35][i%5])
       for(let j=0;j<3;j++)c.push(rgb.r,rgb.g,rgb.b)
     }
   }
   const nickel=0xccd6da,silver=0xf1f4ed,steel=0x8b959b,graphite=0x475660
   function line(x,y,u,v,r,z,t=nickel,relief=.066){
     const f=r/hypot(v-y,u-x),a=(v-y)*f,b=(x-u)*f
     facet(z,relief,t,[[x+a,y+b],[u+a,v+b],[u-a,v-b],[x-a,y-b]])
   }
   function disc(x,y,r,ry,z,t,rise=.111){
     const pts=[]
     for(let j=0;j<18;j++)pts.push([x+r*cos(tau*j/18),y+ry*sin(tau*j/18)])
     facet(z,rise,t,pts)
   }
   for(let j=0;j<21;j++){
     const Y=3.79+j*.269
     line(-2.59,Y-.565,2.59,Y+.462,.043,.077,j%4?steel:graphite,.026)
   }
   for(let j=0;j<16;j++)line(-.63,6.615,-2.591+j*.345,9.54,.044,.117,nickel)
   for(let j=0;j<6;j++)line(.34,5.337+j*.11,2.56,8.003+j*.226,.039,.138,silver,.06)
   for(let j=0;j<5;j++)line(-2.465+j*.139,3.195,-2.461+j*.145,9.48,.043,.151,steel)
   function figure(x,y,s,d,h,reach,drop){
     const X=a=>x+d*s*a,Y=b=>y+s*b
     const F=(z,t,lo,pts)=>facet(h+z,lo,t,pts.map(([a,b])=>[X(a),Y(b)]))
     const L=(a,b,e,f,r,z,t)=>line(X(a),Y(b),X(e),Y(f),r*s,h+z,t,.117*s)
     F(0,steel,.101,[[-.94,-1.69],[-.88,-.751],[-.281,-.369],[.13,-.38],[.416,-1.038],[.269,-1.82]])
     F(.019,nickel,.104,[[-.42,-.299],[.05,-.419],[.183,-1.225],[-.313,-.768]])
     F(.024,graphite,.076,[[-.402,-.005],[-.166,.354],[.313,.308],[.32,.146],[-.113,-.367],[-.402,-.306]])
     F(.059,silver,.159,[[-.223,.109],[.123,.259],[.288,.122],[.355,-.055],[.209,-.327],[.05,-.43],[-.247,-.19]])
     L(.026,.013,.241,.056,.036,.177,graphite)
     F(.185,silver,.048,[[.215,.123],[.386,-.084],[.218,-.124]])
     L(-.445,.113,.264,.233,.072,.196,nickel)
     L(-.228,-.311,-.192,-.502,.142,.077,steel)
     L(-.516,-.73,-.091,-1.231,.2,.083,nickel)
     L(-.139,-1.212,reach,-1+drop,.127,.133,silver)
     L(-.166,-1.353,reach,-1.13+drop,.032,.163,steel)
     L(reach-.027,-1+drop,reach+.23,-.931+drop,.108,.18,nickel)
     for(let i=0;i<4;i++)L(reach+.147,-.876+drop-.049*i,reach+.379-.029*i,-.79+drop-.046*i,.018,.224,0xe6e9e1)
     for(let i=0;i<3;i++)L(-.65+i*.071,-1.67,-.793+i*.103,-.879,.022,.135,i?graphite:nickel)
   }
   figure(-.21,8.691,1.08,1,.213,.87,.401)
   figure(-1.574,7.349,1.02,1,.315,.854,-.108)
   figure(1.499,7.034,1.058,-1,.291,1.23,-.497)
   figure(-.591,5.492,1.185,1,.426,1.123,.186)
   figure(1.895,5.258,.788,-1,.413,.73,-.333)
   for(let j=0;j<4;j++)line(-2.37,4.009+j*.169,-1.16,5.302+j*.187,.061,.503+j*.012,j%2?nickel:steel)
   for(let j=0;j<3;j++)line(-1.712,3.228+j*.157,1.839,3.691+j*.143,.059,.581+j*.01,silver)
   for(let j=0;j<6;j++)line(.723,5.958+j*.132,1.741,6.293+j*.142,.042,.464,steel)
   for(const [x,y,r] of [[-.756,6.137,.474],[.191,6.149,.42],[1.484,3.953,.478]]){
     disc(x,y,r,r,.546,steel,.064);disc(x,y,r*.801,r*.801,.619,nickel,.027)
     disc(x,y,r*.643,r*.643,.651,graphite,.023);disc(x,y,r*.268,r*.268,.695,silver,.075)
   }
   g=k.shared.rockMetal=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.computeVertexNormals()
 }
 k.add(g,k.pigments)
}
// Two distinct granite forecourts. Keep local survey coordinates on the
// mesh, so the brass lines, darker entrance slab, running bond and drain
// slots all follow the skew of this block. Reuse the city aggregate scan.
function forecourt(k,f,fifty){
 const T=k.T,shared=k.shared
 const plane=shared.citySlabMap
 if(!plane||!k.height?.polygon)return
 let mat=shared.plazaForecourt
 if(!mat){
   mat=shared.plazaForecourt=new T.MeshStandardMaterial({roughness:.714})
   mat.name='Rockefeller Plaza · entrance walks'
   mat.customProgramCacheKey=()=>'Rockefeller Plaza honed strip and channel'
   mat.onBeforeCompile=s=>{
     s.uniforms.rpGrit={value:plane}
     s.vertexShader='varying vec2 rpCourt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       rpCourt=uv;
     `)
     s.fragmentShader=`
       varying vec2 rpCourt;
       uniform sampler2D rpGrit;
       float rpSeed(vec2 p){
         vec3 q=fract(p.xyx*vec3(.13271,.3567,.1768));
         q+=dot(q,q.zxy+27.41); return fract((q.x+q.y)*q.z);
       }
       float rpLine(float x,float r,float d){
          return clamp((r+d*.5-abs(x))/d,0.,min(1.,2.*r/d));
       }
     `+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 rp=vec2(rpCourt.x,abs(rpCourt.y));
       vec2 rpDx=dFdx(rp),rpDy=dFdy(rp);
       vec2 rpAa=max(abs(rpDx)+abs(rpDy),vec2(.00068));
       float rpFifty=step(0.,rpCourt.y);
       float rpSouth=mix(0.,5.15*step(13.222,abs(rp.x)),rpFifty);
       float rpDepth=mix(17.348,23.958,rpFifty);
       vec2 rpPitch=vec2(1.722,.861);
       vec2 rpBlock=rp/rpPitch;
       rpBlock.x+=mod(floor(rpBlock.y),2.)*.5;
       float rpR=rpSeed(floor(rpBlock));
       vec2 rpEdge=(.5-abs(fract(rpBlock)-.5))*rpPitch;
       vec2 rpWeather=texture2D(rpGrit,rp*.114).rg;
       vec2 rpStone=textureGrad(rpGrit,rp*.452+rpR*7.13,rpDx*.452,rpDy*.452).rg;
       vec2 rpCuts=max(vec2(0.),rpEdge+.006*(rpStone.y-.18));
       float rpMortar=max(rpLine(rpCuts.x,.005,rpAa.x),rpLine(rpCuts.y,.0057,rpAa.y));
       float rpLip=max(rpLine(rpCuts.x-.012,.005,rpAa.x),rpLine(rpCuts.y-.012,.006,rpAa.y));
       vec3 rpColor=mix(vec3(.327,.331,.326),vec3(.431,.413,.384),rpR);
       float rpGrain=clamp(.981+.733*(rpWeather.x-.211)+1.243*(rpStone.x-.232),.579,1.426);
       // Dark granite runner under the main entry. Stop the framing bands
       // at the shopfront and turn them onto the north/south promenade.
       float rpPerp=abs(abs(rp.x)-mix(3.452,3.067,rpFifty));
       float rpCross=abs(rp.y-mix(10.332,8.61,rpFifty));
       float rpInlay=max(rpLine(rpPerp,.29,rpAa.x),rpLine(rpCross,.263,rpAa.y));
       float rpFrame=max(rpLine(rpPerp-.331,.028,rpAa.x),rpLine(rpCross-.303,.028,rpAa.y));
       float rpOuter=rpLine(rp.y-rpDepth+.561,.562,rpAa.y);
       float rpDirt=(1.-smoothstep(.045,1.973,rp.y-rpSouth))*(.247+.455*rpWeather.y);
       float rpShade=(1.-smoothstep(.161,1.4,abs(abs(rp.x)-4.52)))*(1.-smoothstep(.02,.907,rp.y-rpSouth));
       rpColor*=1.-.299*rpInlay-.173*rpOuter-.536*rpMortar+.118*rpLip-.184*rpShade;
       rpColor=mix(rpColor,vec3(.407,.268,.138),rpFrame);
       float rpLineY=rpDepth-rp.y-.964;
       float rpGrate=rpLine(rpLineY,.076,rpAa.y);
       float rpTeeth=rpLine((fract(rp.x*19.)-.5)/19.,.008,rpAa.x);
       float rpRail=rpLine(abs(rpLineY)-.083,.007,rpAa.y);
       rpColor=mix(rpColor,vec3(.033+.147*rpTeeth),rpGrate)+.187*rpRail;
       diffuseColor.rgb=rpColor*rpGrain*max(.419,1.-rpDirt);
     `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.59+.341*rpStone.g+.238*rpMortar-.245*rpFrame-.175*rpInlay,.281,.926);
     `)
   }
 }
 const id=fifty?'rp50':'rp10'
 let g=shared[id]
 if(!g){
   const verts=[],uv=[],idx=[]
   const S=sin(f.ry),C=cos(f.ry)
   const world=(u,v)=>[f.x+C*u+S*v,f.z-S*u+C*v]
   function patch(w,a,b){
     k.height.polygon([world(-w,a),world(-w,b),world(w,b),world(w,a)],points=>{
       const i=verts.length/3
       for(const [x,z] of points){
         const u=(x-f.x)*C-(z-f.z)*S,v=(x-f.x)*S+(z-f.z)*C
         verts.push(u,k.height(x,z)-f.base+.017,v)
         uv.push(u,fifty?v:-v)
       }
       for(let n=2;n<points.length;n++)idx.push(i,i+n-1,i+n)
     })
   }
   if(fifty){
     patch(13.224,.013,5.146)
     patch(30.349,5.146,23.958)
   }else patch(30.364,.013,17.348)
   g=shared[id]=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
 }
 k.add(g,mat)
}
// Rockefeller Plaza north and south ends. Both addresses change section
// at the first setback. The retail corners at 10 continue up to 32.5 m
// even though the surveyed podium splits at absolute elevation 26 m.
function rockReservations(k,f,near){
 const fifty=+f.id===1083859
 if(f.room||f.w<10)return false
 if(f.upperOnly)return !fifty&&abs(f.base-26)<.05&&abs(f.h-6.5)<.08
 const {beam,P,B,lite,entry,write,rich,stone,market}=window.CityShops.hall(k,f,near)
 const W=f.w*.5,east=f.ry>1,north=f.ry< -1,Z=sin(f.ry),X=cos(f.ry)
 const grade=x=>k.height(f.x+x*X+.27*Z,f.z-x*Z+.27*X)-f.base
 const cream=0xd2c9b8,ash=0xb2a999,edge=0xe4dccd,base=0x535053
 const black=0x212328,warm=0x564439,rim=0xac885c,trim=0xd6b281,silk=0xeee5ca
 const random=k.rng(f.seed+round(f.w*17))
 function slab(x,w,lo,hi,z,d,col,mask=28){beam(x,(lo+hi)*.5,z,w,hi-lo,d,col,mask)}
 function strip(x,y,w,h,z,c,d=.131){beam(x,y,z,w,h,d,c,28)}
 function cornice(x,w,H){
   strip(x,H-.289,w-.026,.43,.19,cream,.356)
   if(!near)return
   strip(x,H-.491,w-.047,.089,.195,ash,.301)
   strip(x,H-.091,w-.012,.096,.238,edge,.428)
   P(x,H-.451,.377,w-.065,.037,0x514c49)
 }
 function door(x,lo,t,w=2.08,metal=warm,bar=trim,code=1){
   if(near)entry(x,lo,t,w,metal,bar,code)
   else P(x,(lo+t)*.5,.281,w,t-lo,0x393738)
 }
 function gild(name,x,y,z,w,h,face=3,t=trim){
   if(near&&name)write(name,x,y,z,w,h,face,t)
 }
 function lights(x,y,z,w,col,power=.686){
   if(near&&k.night?.shop)k.night.shop(x,y,z,w,col,power)
 }
 function windowGrid(x,w,a,b,n,j,slot,col=black,cross=.63,z=.103){
   lite(x,a,b,w,j,slot,z)
   if(!near)return
   for(let i=1;i<n;i++)beam(x+(i/n-.5)*w,(a+b)*.5,z+.059,.078,b-a,.14,col,19)
   if(cross>0)strip(x,a+cross*(b-a),w-.038,.083,z+.061,col,.19)
 }
 function jamb(x,w,l,h,flutes){
   const mid=(l+h)*.5
   beam(x,mid,.162,w,h-l,.251,cream,19)
   if(!near)return
   stone(x,l,h,w-.032,cream,11,.309)
   for(const s of S){
     beam(x+s*(w*.5-.045),mid,.309,.083,h-l,.144,ash,19)
     P(x+s*(w*.5-.048),mid,.388,.055,h-l-.04,s<0?ivory:cream)
   }
   slab(x,w+.016,l,l+.57,.218,.369,base,23)
   if(!rich||!flutes)return
   for(const s of S){
     const u=x+s*(w*.5-.194)
     market?.(32,u,mid+.355,.33,.177,h-l-.767)
     P(u-s*.149,mid+.302,.335,.049,h-l-.647,0x968d7b)
   }
 }
 // Clipped shrubs planted in bronze tubs. The normal row stays inside
 // the facade projection. The patio uses only the recessed north court.
 function garden(x,y,z,width,color=0x393d39,d=.407,h=.424){
   if(!near)return
   B(x,y+h*.5,z,width,h,d,color)
   B(x,y+h+.017,z,width+.035,.049,d+.032,slate)
   if(!rich||!market){B(x,y+h+.241,z,width-.08,.473,d-.055,0x3f5339);return}
   const n=ceil(width/.192)
   for(let j=0;j<n;j++){
     const u=x+((j+.5)/n-.5)*width
     const a=(j&1?1:-1)*(.24+random()*.411),H=.591+random()*.253
     market(j%3?45:46,u,y+h+.032+H*.408,z+.095*random(),.398,H,a,0,(random()-.5)*.302)
     if(j%3===1)market(44,u,y+h-.041,z+d*.5+.058,.569,.366,-a*.19)
   }
 }
 function pressDoor(){
   P(0,6.451,.063,5.681,6.996,near?0x526069:0x949a97)
   if(near)pressMetal(k)
   lite(0,-.01,2.69,5.633,-1,7)
   for(let i=-1;i<=1;i++){
     const u=i*1.843
     door(u,0,2.641,1.735,0x967038,trim,0)
     if(near){
       beam(u,.369,.273,1.623,.491,.211,0xb28643,28)
       for(let v of S)P(u+v*.401,.368,.393,.721,.346,0x886027)
     }
   }
   for(const s of S){
     jamb(s*4.791,3.8,-.09,10.052,true)
     beam(s*2.916,5.023,.256,.183,10.114,.426,0x736352,19)
     if(!near)continue
     P(s*2.898,5.185,.484,.039,9.47,trim)
     const u=s*5.295
     k.rod(u,2.003,.293,u,2.003,.473,.623,black,21)
     k.rod(u,2.003,.47,u,2.003,.497,.586,warm,21)
     k.rod(u,2.003,.492,u,2.003,.521,.552,black,21)
     gild('BANK OF AMERICA',u,2.041,.534,.931,.097,0,silk)
     for(let n=0;n<3;n++)P(u,1.857+n*.03,.547,.236-.022*n,.012,trim,0,0,.22)
     garden(s*4.788,0,.534,2.839)
     for(const a of S){
       const X=s*4.787+a*1.353
       beam(X,2.548,.479,.178,1.355,.287,black,31)
       P(X,2.548,.634,.134,1.08,0xffedbc)
       for(let dy of [-.512,0,.512])P(X,2.548+dy,.649,.141,.029,warm)
     }
   }
   strip(0,2.859,5.832,.412,.243,black,.459)
   gild('50 ROCKEFELLER PLAZA',0,2.86,.489,4.21,.224)
   lights(0,2.274,.382,5.62,0xffda9b,.763)
 }
 function fashion(x,w,y,side=false){
   if(!rich)return
   const mannequin=window.CityFifthAtelier?.(k)
   if(side){
     const u=x+w*.187
     beam(u,y+.262,.309,w*.548,.51,.427,0xa58260,31)
     if(mannequin){
       mannequin.outfit(u,y+.526,.313,.461,'cocktail',0x558379,0xcc804f,1.034)
       for(let n=0;n<3;n++){
         const X=x-w*(.181+.106*n),h=1.13-.356*n
         beam(X,y+.5*h,.313,.383,h,.386,n%2?0x8b6544:ivory,31)
         mannequin.bag(X,y+h,.321,-.263,[0x484033,0xd69a48,0x976245][n],trim,.358,.242,.148)
       }
     }
     for(let j=0;j<7;j++)market?.(8+j%3,x-w*(.221+.036*j),y+1.833+.067*sin(j*1.468),.168+j*.023,.438,.969,-.047+j*.014,0,.522-j*.18)
     market?.(44,x-w*.169,y+3.336,.213,w*.613,1.053)
     return
   }
   for(let j=-1;j<2;j++){
     const u=x+w*j*.27,H=.187+(j+1)*.132
     beam(u,y+H*.5,.354,1.065,H,.467,j===1?0xb18155:ivory,31)
     if(mannequin)mannequin.outfit(u,y+H,.368,-.31*j,['gown','jacket','trench'][1+j],[0xbe703d,0xf0e3cb,0x364553][1+j],[0x83726d,0x394651,0x733d35][1+j],.959+.061*j)
     else market?.(8+j+1,u,y+H+.523,.37,.76,1.073)
     for(let a=0;a<3;a++)market?.(45+(j+a+2)%2,u+.561*j+.117*a,y+.592+.237*(a%2),.225,.591,1.219+.303*(a%2),.24*a,0,-.311*j+.154*a)
   }
   for(const s of S)market?.(44,x+w*.428*s,y+3.605,.231,w*.236,.81,s*.11)
 }
 function patio(){
   if(!near)return
   const T=k.T,m=new T.Matrix4(),seat=0x7b4739
   const cap=k.shared.rockUmbrella??=new T.CylinderGeometry(.084,.198,1.551,12)
   const top=k.shared.rockTable??=new T.CylinderGeometry(.382,.392,.055,16)
   for(const s of S){
     const a=9.579+s*1.501,z=2.311
     k.rod(a,.02,z,a,2.957,z,.028,black,7)
     k.add(cap,0x873135,m.makeTranslation(a,2.06,z))
     k.add(top,silk,m.makeTranslation(a,.776,z))
     if(!rich)continue
     k.rod(a,.026,z,a,.122,z,.294,black,10)
     for(let j=0;j<8;j++){
       const x=cos(j*PI*.25),v=sin(j*PI*.25)
       k.rod(a+.193*x,1.302,z+.193*v,a+.079*x,2.856,z+.079*v,.012,0x4e2327,4)
     }
     k.rod(a,1.855,z,a,1.938,z,.173,0x542328,10)
     for(let side of S){
       const X=a+side*.623,Y=z+side*.074
       k.group(X,0,Y,-side*1.673,()=>{
         B(0,.456,0,.469,.062,.465,seat)
         for(const q of S){
           k.rod(.197*q,.008,.207,.194*q,.441,.142,.017,black,5)
           k.rod(.206*q,.008,-.183,.195*q,.827,-.241,.019,black,5)
         }
         for(let j=0;j<3;j++)B(0,.66+.088*j,-.231,.463,.068,.042,seat)
       })
     }
   }
   for(const s of S)garden(9.572+1.309*s,.004,3.215,2.501,0x3a3630,.425)
 }
 function pressPane(x,w,j,slot,name,enter,main,face=3){
   const glass=w-.24
   slab(x,glass+.215,-.087,10.052,.072,.047,black,16)
   windowGrid(x,glass,.094,4.569,main?4:3,j,slot,0x473f39,0,.134)
   windowGrid(x,glass,6.943,9.859,3,-2,slot+7,black,.635,.113)
   if(!near)return
   strip(x,.103,w-.057,.203,.208,base,.339)
   strip(x,4.327,w-.089,.545,.242,0x26292c,.37)
   strip(x,4.663,w-.076,.088,.236,warm,.396)
   strip(x,6.911,w-.069,.115,.248,rim,.37)
   if(enter)door(x,.01,2.681,min(2.176,glass*.391))
   gild(name,x,4.328,.455,min(w-.759,name.length*.347),main?.333:.29,main&&j===26?1:face,main&&j!==31?silk:trim)
   // Tripartite ventilation grille, cast coves and a polished bar across
   // the top of the retail windows. Leave a continuous lintel for letters.
   for(let i=-1;i<=1;i++){
     const u=x+glass*i/3,slotW=glass/3-.094
     if(rich){
       write.badge(44,u,5.226,.158,slotW,1.016,4)
       write.badge(44,u,6.317,.161,slotW,1.012,4)
       if(!enter)market?.(36,u,2.884,.214,slotW,.297)
     }else write.badge(44,u,5.749,.16,slotW,2.122,4)
   }
   for(const s of S){
     beam(x+s*glass/6,5.747,.182,.086,2.204,.161,warm,19)
     beam(x+s*(glass*.5+.04),5.024,.195,.108,9.991,.244,warm,19)
     if(rich){
       P(x+s*(glass*.5+.023),5.022,.327,.027,9.944,rim)
       P(x,4.327+s*.239,.442,w-.193,.026,rim)
     }
   }
   if(!enter)strip(x,2.711,w-.149,.111,.192,black,.158)
   if(main&&j===26)fashion(x,glass,.21)
   if(main&&j===31&&rich){
     // Amber sconces, menu frames and flanking greeters' stands.
     for(const s of S){
       const u=x+s*(glass*.5-.452)
       beam(u,1.371,.297,.677,.849,.135,black,31)
       P(u,1.372,.376,.612,.79,silk)
       market?.(3,u,1.366,.389,.568,.734)
       beam(u,2.776,.417,.185,.501,.235,bronze,31)
       P(u,2.777,.548,.133,.387,0xffce79)
     }
     patio()
   }
   lights(x,2.419,.254,w,j===31||j===42?0xffba76:0xffdfa8)
 }
 function pressReturn(s){
   const depth=s<0?5.159:5.139
   // The two short court returns in the survey were receding wall faces,
   // so the regular street pass never visits them. Inset the metal frame
   // from the projecting jambs of both adjacent bays.
   k.group(s*W,0,depth*.5,-s*PI*.5,()=>{
     const w=depth-1.012
     stone(0,-.102,13.2,depth-.023,cream,13)
     windowGrid(0,w,.087,4.352,3,s===1?31:24,51,black,.64,.103)
     windowGrid(0,w,6.93,9.867,2,-2,54,black,.656)
     windowGrid(0,w*.516,10.475,12.716,2,-2,56,black,.63)
     strip(0,4.62,w,.513,.195,black,.267)
     slab(0,w,4.891,6.93,.082,.048,black,16)
     strip(0,6.878,w,.131,.179,ash,.263)
     strip(0,10.224,w,.279,.171,cream,.312)
     if(!near)return
     write.badge(44,0,5.864,.161,w-.133,1.824,4)
     if(rich){
       market?.(36,0,4.589,.346,w-.083,.349)
       if(s<0){
        fashion(0,w,.163,true)
       }else{
         for(const v of S){
           const u=v*w*.313
           B(u,2.316,.193,.144,.524,.235,black)
           P(u,2.316,.322,.109,.423,0xffcf8b)
         }
       }
     }
     lights(0,2.426,.239,w,0xffcb8f)
   })
 }
 function wireService(){
   const main=east&&W>10,south=east&&f.z> -4489
   const n=main?3:east?2:8,pitch=f.w/n
   stone(0,-.15,13.206,f.w-.019,cream)
   if(main){
     pressDoor()
     for(let s of S){
       pressReturn(s)
       jamb(s*(W-.386),.751,-.069,10.055,false)
       pressPane(9.57*s,5.754,s<0?26:31,s<0?4:8,s<0?'ANTHROPOLOGIE':"DEL FRISCO'S GRILLE",s>0,true,s<0?3:1)
     }
   }else{
     const post=east?1.863:1.419
     for(let j=0;j<=n;j++){
       const edge=j===0||j===n,m=edge?post*.5-.016:post
       jamb(-W+j*pitch+(j===0?1:j===n?-1:0)*post*.25,m,-.061,10.049,east)
     }
     for(let j=0;j<n;j++){
       const u=-W+(j+.5)*pitch,w=pitch-post+.014
       const key=j+(north?24:east?40:0)
       // The south boutique wraps W 50th. The north dining room returns
       // to W 51st, with a separate business entrance on the plaza side.
       const job=east?(south?25:j===0?42:31):north?(j<3?31:j<5?42:-1):(j>4?24:j>2?28:-1)
       const name=east?(south?j===1?'ANTHROPOLOGIE':'':j===0?"DEL FRISCO'S GRILLE":''):north?(j===1?"DEL FRISCO'S GRILLE":j===6?'50 ROCKEFELLER PLAZA':''):(j===6?'ANTHROPOLOGIE':j===1?'50 ROCKEFELLER PLAZA':'')
       pressPane(u,w,job,key,name,!!name,false,name[0]==='D'?1:3)
       if(east&&south&&j===0)fashion(u,w-.271,.214)
       if(east&&!south&&j===1)garden(u,0,.448,w-.821)
     }
   }
   slab(0,f.w-.047,9.994,10.267,.119,.151,ash)
   strip(0,10.332,f.w-.071,.13,.245,edge,.421)
   const bays=main?8:east?5:16,step=f.w/bays
   for(let j=0;j<bays;j++){
     const u=(j+.5)*step-W,w=step*.543
     windowGrid(u,w,10.466,12.716,2,-2,j+17,black,.647)
     if(!near)continue
     strip(u,10.479,w+.204,.103,.167,ash,.236)
     for(const s of S)beam(u+s*(w*.5+.063),11.596,.122,.117,2.177,.168,cream,19)
   }
   cornice(0,f.w,13.197)
 }
 const led=0xe31a22,milk=0xf6f2de,alloy=0xb6babe,auburn=0x943531
 const deck=26-f.base,crown=deck+6.5
 function boxLight(u,y,w,h,z,color,text='',t=milk,scale=.55){
   slab(u,w,y-h*.5,y+h*.5,z,.139,color,31)
   if(near&&text)gild(text,u,y,z+.084,w*.858,h*scale,0,t)
 }
 function yew(x,w,H){
   strip(x,H-.074,w-.047,.149,.205,cream,.321)
   beam(x,H+.212,.015,w-.108,.508,.513,0x394d36,31)
   if(!rich||!market)return
   let n=round(w/.507)
   for(let j=0;j<n;j++){
     const u=x+w*((j+.5)/n-.5)
     market(45+j%2,u,H+.282,.324+random()*.032,.912,.808+random()*.276,(random()-.5)*.358)
   }
 }
 // A little island of department merchandise under each luminous strip.
 // The console graphics are colour fields and skyline studies of our own.
 function merchandise(x,y,w,a){
   if(!rich)return
   const n=15,pitch=w/n,u=a%2?x-.116:x+.116
   const wrap=[0x257c9d,0xba3026,0x537b49,0xffbb1e,0xdfe2d2,0x4e488b]
   beam(x,y+.384,.263,w,.722,.297,edge,19)
   for(let j=0;j<n;j++){
     const r=(random()*10)|0,H=.174+r*.012
     const X=x+(j+.5-n*.5)*pitch
     beam(X,y+.752+H*.5,.284,pitch*.862,H,.185,wrap[(j+a+r)%6],23)
     P(X,y+.771+H*.675,.388,pitch*.671,.073,r%2?milk:led)
     if(j%4===1)P(X,y+.823,.39,pitch*.694,.021,black)
   }
   strip(x,y+.333,w-.109,.058,.395,led,.059)
   B(u,y+1.52,.239,.152,1.178,.107,alloy)
   monitor(u,y+1.874,.397,w*.775,false)
 }
 function monitor(x,y,z,w,news){
   const h=w*9/16,l=x-w*.5,b=y-h*.5
   beam(x,y,z-.061,w+.064,h+.064,.097,black,31)
   P(x,y,z,w,h,news?0xe69e52:0x4261a8)
   if(!rich)return
   for(let i=0;i<14;i++){
     const H=h*(.195+random()*.385),u=l+(i+.5)*w/14
     P(u,b+h*.104+H*.5,z+.014,w*.0713,H,i%2?0x303e6b:0x232d51)
     for(let j=0;j<3;j++)P(u,b+h*.09+H*(.2+j*.24),z+.03,w*.032,h*.023,i%3?0xe3c68d:0x739ecd)
   }
   P(x,b+.117*h,z+.044,w,.145*h,news?milk:led)
   if(news)gild('NEW YORK',x,y+h*.164,z+.025,w*.751,h*.251,0,milk)
   else{
     P(x-w*.22,b+.814*h,z+.018,w*.354,h*.116,led)
     P(x-w*.21,b+.813*h,z+.029,w*.303,h*.035,milk)
   }
 }
 function broadcast(x,y,scale){
   // Tripod, lens hood, focusing ring, viewfinder and tally.
   const A=(u,v,d,w,h,D,col)=>B(x+u*scale,y+v*scale,.303+d*scale,w*scale,h*scale,D*scale,col)
   for(let j=0;j<3;j++){
     const a=(j-1)*tau/3
     k.rod(x+.347*sin(a)*scale,y,.316+.241*cos(a)*scale,x,y+1.186*scale,.305,.024,slate,5)
   }
   A(0,1.21,0,.282,.093,.229,black)
   A(-.055,1.437,-.062,.449,.336,.277,0x384247)
   A(.067,1.478,.193,.311,.291,.296,black)
   A(-.112,1.69,-.037,.166,.124,.111,iron)
   k.rod(x+.067*scale,y+1.478*scale,.303+.338*scale,x+.067*scale,y+1.478*scale,.303+.397*scale,.115*scale,slate,10)
   k.rod(x+.067*scale,y+1.478*scale,.303+.389*scale,x+.067*scale,y+1.478*scale,.303+.415*scale,.083*scale,black,10)
   A(.162,1.661,.156,.058,.044,.053,led)
 }
 function sunrise(x,y,z,r){
   if(!near)return
   for(let i=0;i<(rich?4:2);i++){
     const R=r*(1-i*.215),count=18-i*3,d=PI/count
     for(let j=0;j<count;j++){
       const a=d*(j+.5)
       P(x+R*cos(a),y+R*sin(a),z,2*R*Math.tan(d*.5)+.002,.147*r,[0xe45321,0xf07328,0xeb9635,0xf3b13d][i],0,0,a-PI*.5)
     }
   }
 }
 function gameCase(u,y,w,i,mid){
   const lamp=0xfff3d3
   if(i===0||i===mid+1){
     // Upright arcade kiosks with control shelves.
     beam(u,y+.621,.266,w*.711,1.195,.338,0x224a64,31)
     monitor(u,y+1.888,.388,w*.743,false)
     beam(u,y+1.212,.393,w*.743,.145,.277,0x2c2c2e,31,0,-.137)
     for(const s of S){
       B(u+s*w*.358,y+1.885,.304,.078,1.118,.191,i===0?led:0x1e8497)
       B(u+s*w*.214,y+1.318,.492,.097,.061,.082,led)
     }
     P(u,y+.991,.453,w*.571,.043,lamp)
   }else if(i===mid-1||i===mid+3){
     const dress=window.CityFifthAtelier?.(k)
     beam(u,y+.158,.26,w*.734,.321,.401,ivory,31)
     if(dress)dress.outfit(u,y+.322,.303,i<mid?.162:-.198,i<mid?'puffer':'jacket',i<mid?0x9b1a17:0x44585a,0x2a3047,1.047)
     else market?.(31,u,y+1.229,.352,w*.57,1.338)
     for(let j=0;j<4;j++){
       const X=u+(j-1.5)*.285
       B(X,y+2.635+j*.035,.22,.154,.154,.151,0xd8a820,j*.384,0,-.195)
       k.rod(X,y+2.771,.22,X,y+3.603,.22,.009,black,4)
     }
   }else{
     // Small bags stacked under a floating product rail.
     beam(u,y+.411,.225,w*.827,.783,.233,i===mid+2?auburn:alloy,31)
     for(let j=0;j<3;j++){
       const Y=y+.799+j*.321
       B(u,Y,.302,w*.83,.032,.261,alloy)
       for(let q=-2;q<=2;q++){
         const X=u+q*w*.156
         const shade=[0xcc4936,0x749db1,0xf2c66d,0xe1dcc5,0x363946,0x29558a][(i+q+2+j*3)%6]
         B(X,Y+.163,.293,w*.129,.264,.157,shade)
         P(X,Y+.106,.389,.184,.033,ivory)
         P(X,Y+.214,.387,.091,.07,(i+j)%2?0x293453:milk)
       }
     }
     boxLight(u,y+2.037,w*.707,.266,.269,i===1?led:0x293453,i===1?'ACCESSORIES':'NEW ARRIVALS',milk,.61)
   }
 }
 function corner(l,r,news){
   const x=(l+r)*.5,w=r-l,n=round(w/2.11),pitch=w/n
   const style=news?0x2c3134:0x1a1c1f,paint=news?0x361f1a:led,g=grade(x)
   const a=min(grade(l),grade(r),g)-.211,h=crown-(news?1.698:1.12)
   const podium=deck-(news?.922:.503),belt=deck+(news?.746:.291)
   const bay= news?1:14
   // Coherent room depth per pair of modules instead of repeating an
   // identical ray-box under each mullion. Both corners wrap the return.
   const groups=max(2,round(w/6.4))
   for(let i=0;i<groups;i++){
     const L=round(i*n/groups),R=round((i+1)*n/groups)
     const u=l+pitch*(L+R)*.5,m=(R-L)*pitch-.003
     lite(u,a,podium,m,news?-1:i%2?28:16,bay+i,.107)
     lite(u,belt,h,m,news?-2:i%2?1:25,bay+i+12,.117)
   }
   stone(x,h,crown-.049,w-.022,edge,11,.266)
   strip(x,h+.041,w-.018,.117,.231,iron,.222)
   if(news){
     // Backlit ribbon behind the studio mullions and flanking black metal
     // head. The bronze roof inscription faces both the plaza and W 49th.
     slab(x,w-.013,podium,belt,.132,.106,0xcd332a,19)
     strip(x,belt+.728,w-.044,1.291,.149,0xdee1d6,.086)
     strip(x,belt+1.439,w-.054,.123,.189,black,.163)
     gild('NBC NEWS',x+.437,h+.77,.319,6.48,.883,0,0x543e31)
     if(near){
       sunrise(x-2.752,h+.426,.342,.624)
       gild('TODAY',x,deck-.064,.215,5.45,1.027,0,0xfff3df)
       for(const s of S)gild(s<0?'NEW YORK':'STUDIO 1A',x+s*w*.349,deck-.055,.215,w*.271,.543,0,0xfff3df)
     }
   }else{
     strip(x,deck-.093,w-.012,.861,.169,milk,.239)
     boxLight(x,deck-.112,5.019,1.04,.36,led,'NINTENDO',0xfff8f5,.641)
     if(near){
       for(let s of S)P(x,deck-.112+s*.411,.456,4.719,.025,milk)
       for(let s of S)P(x+s*2.349,deck-.112,.457,.02,.835,milk)
     }
   }
   yew(x,w,crown)
   if(!near)return
   strip(x,g+.012,w-.023,.411,.167,iron,.197)
   strip(x,podium-.236,w-.061,.153,.189,paint,.131)
   strip(x,h-.349,w-.083,.164,.201,paint,.121)
   strip(x,h-.178,w-.077,.074,.188,milk,.103)
   strip(x,belt+.068,w-.046,.161,.196,style,.195)
   for(let i=0;i<=n;i++){
     const u=i===0?l+.059:i===n?r-.059:l+i*pitch
     const dx=i===0||i===n?.161:.098
     if(news)beam(u,(belt+podium)*.5,.235,dx,belt-podium,.237,style,19)
     for(const [lo,hi] of [[a,podium],[belt,h]]){
       beam(u,(lo+hi)*.5,.235,dx,hi-lo,.237,style,19)
       if(rich)P(u-.021,(lo+hi)*.5,.369,.019,hi-lo-.014,chrome)
     }
   }
   const em=news?(east?0:n-1):floor(n/2)
   const X=l+pitch*(em+.5),Y=grade(X)
   if(!news||east){
     door(X,Y,Y+2.814,pitch-.214,alloy,chrome)
     if(!news)boxLight(X,Y+3.012,pitch+.144,.368,.343,led,'NEW YORK',milk,.6)
   }
   for(let i=0;i<n;i++){
     if(i===em)continue
     const u=l+pitch*(i+.5),y=grade(u)+.182
     if(rich){
       if(news){
         if(i%3===0)broadcast(u,y,.935)
         if(i===floor(n*.345))monitor(u,y+1.591,.328,pitch*.758,true)
       }else gameCase(u,y,pitch-.217,i,em)
       if(news&&i===floor(n*.54))monitor(u,belt+2.07,.353,pitch-.438,true)
       else if(!news&&(i===1||i===n-2)){
         for(let side of S){
           const t=u+side*pitch*.227
           k.rod(t,belt+.561,.19,t,belt+2.694,.19,.038,chrome,6)
           beam(t,belt+.779,.25,.741,.43,.207,i===1?0xa83332:0x384969,19)
           P(t,belt+.836,.369,.273,.067,ivory)
         }
         B(u,belt+.517,.264,pitch-.124,.097,.321,alloy)
       }
       for(let side of S){
         const t=u+side*pitch*.293
         beam(t,podium-.617,.214,.254,.136,.193,news?iron:alloy,19)
         P(t,podium-.674,.323,.198,.036,0xffeeb7)
       }
     }
   }
   if(news){
     for(const s of S)garden(x+s*w*.226,g,.495,w*.273,0x4a4641,.549,.636)
   }
   for(const s of S)lights(x+w*s*.245,g+2.284,.328,w*.46,news?0xf8cc9f:0xffe7c6,.691)
 }
 function littleBakery(x,y,w){
   if(!rich)return
   // Pastry display set away from the brass push rail.
   const d=k.shared.rockPastry??=new k.T.TorusGeometry(.069,.039,5,10)
   const m=new k.T.Matrix4()
   for(const s of S){
     const u=x+s*(w*.5-.754)
     B(u,y+.63,.254,1.176,1.19,.301,ivory)
     for(let j=0;j<2;j++){
       const a=y+1.256+j*.214
       B(u,a,.276,1.132,.049,.327,bronze)
       for(let i=0;i<4;i++){
         const b=u+(i-1.512)*.268,t=[0xb1622d,0xe6b66d,0x542e1b,0xd2927a]
         k.add(d,t[(i+j+(s<0?1:0))%4],m.makeRotationX(-.981).setPosition(b,a+.103,.281))
       }
     }
     market?.(s>0?2:0,u,y+2.183,.316,.551,.716)
   }
 }
 function decoPort(x,g,w,primary){
   const h=deck-.904
   windowGrid(x,w-.271,g+.036,h,3,-1,71,0x564431,0,.093)
   if(primary){
     const span=min(5.827,w)
     door(x,g,h-.359,span*.491,0x5a4836,trim)
     slab(x,w,h-.224,h+.445,.238,.376,0x342f2b,31)
     gild('10 ROCKEFELLER PLAZA',x,h+.139,.439,w-.639,.279)
     for(const s of S){
       const u=x+(w*.5-.324)*s
       beam(u,(g+h)*.5,.272,.346,h-g,.412,bronze,19)
       if(near){
         market?.(33,u,(h+g)*.5,.495,.311,h-g-.124)
         P(u,g+1.787,.51,.192,1.41,0xffdda1)
       }
     }
   }else{
     door(x,g,g+2.692,2.185,slate,rim)
     boxLight(x,h-.206,w-.297,.563,.281,0x3a3836,'10 ROCKEFELLER PLAZA',trim,.374)
   }
   lights(x,h-.999,.269,w-.666,0xffdd9e)
 }
 function passage(l,r,primary){
   const w=r-l,x=(l+r)*.5,H=primary?deck:crown
   const g0=min(grade(l),grade(r),grade(x))-.271
   const N=primary?5:round(w/7.37),pitch=w/N,post=primary?.443:.788
   const head=deck-.569
   stone(x,g0,H-.013,w-.033,cream,11)
   if(!primary){
     // A mezzanine of broad divided lights above the loading and gallery
     // entrances along West 48th and 49th. Align every bay to the sill.
     for(let i=0;i<N;i++){
       const u=l+(i+.5)*pitch
       for(let j=-1;j<=1;j++){
         const a=u+(pitch-post)*j/3
         windowGrid(a,(pitch-post)*.281,deck+1.022,H-1.019,3,-2,13*i+j+11,iron,.772)
       }
     }
     strip(x,deck+.841,w-.082,.199,.192,ash,.271)
     strip(x,deck+.31,w-.108,.419,.166,cream,.241)
   }
   cornice(x,w,H-.017)
   for(let i=0;i<=N;i++){
     const m=i===0||i===N?.5:1
     jamb(l+pitch*i+(i===0?.25:i===N?-.25:0)*post,m*post-.031,g0,head+.025,primary&&m===1)
   }
   for(let i=0;i<N;i++){
     const a=l+i*pitch,u=a+pitch*.5,m=pitch-post,lo=grade(u)
     if((primary&&i===2)||(!primary&&i===round(N*.54))){
       decoPort(u,lo,m,primary)
       continue
     }
     // The east street directory places Dough immediately to the right
     // of the public entrance, against the studio corner.
     const dough=primary&&i===4,store=primary&&i===0
     const service=!primary&&i===(north?N-1:0)
     const y=min(grade(a),grade(a+pitch),lo)-.113
     if(service){
       slab(u,m,y,head,.164,.256,slate,19)
       if(near){
         for(const s of S)write.badge(44,u+s*m*.243,(head+y)*.5,.316,m*.472,head-y-.084,4)
         boxLight(u,head-.392,m*.415,.423,.404,black,'DELIVERIES',silk,.452)
       }
       continue
     }
     const job=dough?34:store?16:primary?i===1?13:37:north?i<3?-2:-1:i<N-3?-1:28
     lite(u,y,head,m,job,i+53,.094)
     slab(u,m,y-.184,lo+.228,.179,.237,base,20)
     strip(u,head-.273,m,.598,.179,dough?0x463323:store?led:black,.278)
     if(!near)continue
     if(primary||i%3===0){
       const t=min(head-.629,lo+2.833)
       door(u,lo,t,2.082,dough?bronze:iron,trim,0)
       for(const s of S)beam(u+s*m*.435,(head+lo)*.5,.184,.078,head-lo,.176,iron,19)
       if(dough){
         gild('DOUGH DOUGHNUTS',u,head-.273,.336,3.502,.296,0,silk)
         littleBakery(u,lo+.122,m)
       }else if(store){
         gild('NINTENDO',u,head-.265,.352,2.316,.319,0,milk)
         for(const s of S)merchandise(u+s*m*.347,lo+.188,1.157,3)
       }
     }else{
       for(let j=-1;j<=1;j++)beam(u+m*j*.25,(head+y)*.5,.159,.081,head-y,.152,black,19)
       strip(u,head-1.372,m-.062,.087,.167,black,.196)
     }
     if(primary)lights(u,lo+2.096,.275,m,0xffddaa)
   }
 }
 function eastern(){
   if(east){
     corner(-W,-W+15.59,false)
     passage(-W+15.59,W-16.02,true)
     corner(W-16.02,W,true)
   }else if(north&&W>24){
     corner(-W,-W+16.788,true)
     passage(-W+16.788,W,false)
   }else if(!north){
     passage(-W,W-15.646,false)
     corner(W-15.646,W,false)
   }else passage(-W,W,false)
 }
 k.front(f,()=>{
   if(east&&(!fifty||W>10))forecourt(k,f,fifty)
   if(fifty)wireService()
   else eastern()
 })
 return true
}
// One illustrated sheet for the historic windows at the former department
// store. Hand-drawn peonies, vine curls and a winter skyline occupy three
// separate panels. Queue each bouquet independently during block streaming.
function fifthCases(k,pending=false){
 return k.shared.fifthCases||k.sharedSheets('fifthCases',drawFifthCases,()=>k.shared.fifthCases,pending&&k.isStaging())
}
function drawFifthCases(k,phase,texture,raster){
 const T=k.T,panels=[],M=new T.Matrix4()
 const map=texture(768,256,c=>{
   function petal(x,y,length,width,angle,fg,spine){
     c.save();c.translate(x,y);c.rotate(angle)
     c.fillStyle=fg;c.beginPath();c.moveTo(0,0)
     c.bezierCurveTo(width,-length*.259,width*.638,-length*.851,0,-length)
     c.bezierCurveTo(-width*.819,-length*.713,-width*.738,-length*.328,0,0)
     c.fill()
     if(spine){
       c.strokeStyle=spine;c.lineWidth=.75;c.beginPath()
       c.moveTo(0,-1);c.quadraticCurveTo(width*.216,-length*.411,0,-length*.954);c.stroke()
       for(let j=1;j<5;j++){
         const y=-length*.138*j
         c.beginPath();c.moveTo(width*.064,y);c.lineTo(width*.324,y-length*.126);c.stroke()
       }
     }
     c.restore()
   }
   for(let i=0;i<3;i++){
     const g=new T.PlaneGeometry(),uv=g.attributes.uv,r=k.rng(424+i*3422)
     for(let j=0;j<4;j++)uv.setXY(j,(i+.011+uv.getX(j)*.978)/3,.014+uv.getY(j)*.972)
     panels.push(g)
     const begin=()=>{
       c.save();c.setTransform(1,0,0,1,i*256,0)
       c.beginPath();c.rect(0,0,256,256);c.clip()
     }
     phase(function foliage(){
       begin()
       const wash=c.createLinearGradient(48,0,191,256)
       wash.addColorStop(0,['#faf2d3','#e8ac74','#203d42'][i])
       wash.addColorStop(1,['#7ab6ac','#174d59','#ae4960'][i])
       c.fillStyle=wash;c.fillRect(0,0,256,256)
       if(i===1){
         c.fillStyle='#ffe8c5';c.beginPath();c.ellipse(167,101,59,95,0,0,tau);c.fill()
         for(let j=0;j<13;j++){
           const height=70+r()*88
           c.fillStyle=['#276566','#4d9090','#173b4a'][j%3]
           const x=j*21-6
           c.fillRect(x,256-height,24,height);c.fillRect(x+4,238-height,16,24)
           c.fillRect(x+10,218-height,1.2,24)
           c.fillStyle='#f8db8e'
           for(let p=0;p<3;p++)for(let m=2;m<height*.12;m++)if(r()>.35)c.fillRect(x+3+6*p,256-height+m*6,1.6,3.7)
         }
       }else{
         for(let j=0;j<51;j++){
           const x=j%2?249-r()*56:r()*51+6,y=r()*311
           petal(x,y,31+r()*101,9+r()*21,(j%2?-1:1)*r()*1.66,
             ['#256255','#6b9b73','#204d47','#97b478','#4a794a'][j%5],'#d2d9a870')
         }
       }
       c.restore();raster(c)
     })
     phase(function roses(){
       begin()
       if(i!==1)for(let k=0;k<8;k++){
         const x=(k%2===1?183:5)+r()*77,y=round(k*.5)*58+r()*34
         for(let n=24;n>0;n--){
           const angle=n*2.387+k,radius=9+1.3*n
           petal(x+cos(angle)*n*.21,y+sin(angle)*n*.41,radius,7+n*.465,angle,
             (i===0?['#de6370','#fee1cf','#ca3a42','#f4a193']:['#f7b58e','#f8dfae','#d36650','#f7c772'])[n%4])
         }
         c.fillStyle='#805528'
         for(let t=0;t<25;t++){const a=t*2.419;c.fillRect(x+cos(a)*t*.265,y+sin(a)*t*.345,1.68,1.8)}
       }
       c.fillStyle='#fff2dc38'
       for(let j=0;j<489;j++)c.fillRect(r()*256,r()*256,r()*1.772,r()*1.63)
       c.strokeStyle='#dfbe77';c.lineWidth=1.533;c.strokeRect(12,16,232,224)
       c.strokeStyle='#efe8bb';c.lineWidth=.8;c.strokeRect(16,22,224,212)
       c.restore();raster(c)
     })
   }
 })
 const mat=new T.MeshStandardMaterial({map,roughness:.759})
 mat.name='Fifth Avenue · botanical screens'
 return (id,x,y,z,w,h)=>k.add(panels[id],mat,M.makeScale(w,h,1).setPosition(x,y,z))
}
// Thin lattice bars, archivolts and soffits on the existing pigment pass.
// Faces follow the front datum. Keep the individual gold strands proud of
// the transom glass, including at the curved head.
function fiveTrim(k,rich){
 const T=k.T,V=[],I=[],C=[],tone=new T.Color()
 function quad(x,y,X,Y,u,v,U,V2,z,Z,c){
   const a=V.length/3,d=(X-x)*(v-y)-(Y-y)*(u-x)
   V.push(x,y,z,X,Y,z,u,v,Z,U,V2,Z)
   tone.set(c)
   for(let j=0;j<4;j++)C.push(tone.r,tone.g,tone.b)
   if(d>=0)I.push(a,a+1,a+2,a+2,a+3,a)
   else I.push(a+2,a+1,a,a,a+3,a+2)
 }
 function line(x,y,X,Y,z,r,c){
   const d=hypot(X-x,Y-y)
   if(d<.006)return
   const dx=(Y-y)*r/d,dy=(x-X)*r/d
   quad(x-dx,y-dy,X-dx,Y-dy,X+dx,Y+dy,x+dx,y+dy,z,z,c)
 }
 function arch(x,y,r,h,Z,width,col,d=.064,fill=null){
   let a=x-r,b=y,A=x-r-width,D=y
   const n=rich?22:11
   for(let i=1;i<=n;i++){
     const t=i*PI/n,q=-cos(t),v=sin(t)
     const L=x+r*q,H=y+h*v,u=x+(r+width)*q,G=y+(h+width)*v
     quad(a,b,L,H,u,G,A,D,Z,Z,col)
     if(d>.002)quad(a,b,L,H,L,H,a,b,Z-d,Z,0x756758)
     if(fill!==null)quad(a,b,L,H,L,y,a,y,Z-d-.021,Z-d-.021,fill)
     if(rich)line(a,b,A,D,Z+.009,.009,0x928371)
     a=L;b=H;A=u;D=G
   }
 }
 function grille(x,w,l,h,z,rise=0){
   const n=max(3,round(w/.524)),step=w/n,row=max(2,round((h-l)/.534)),pitch=(h-l)/row
   const tint=0xcb9a50,shadow=0x84613d
   const ceilAt=u=>h+rise*Math.sqrt(max(0,1-4*u*u/(w*w)))
   for(let i=0;i<=n;i++){
     const u=(i-n/2)*step,H=ceilAt(u)
     line(x+u,l,x+u,H,z,.026,tint)
     if(rich)line(x+u-.016,l,x+u-.016,H,z+.012,.006,0xeecc87)
     if(i===n||!rich)continue
     const hi=min(H,ceilAt(u+step))+.012
     for(let m=l;m+pitch<hi+.004;m+=pitch){
       line(x+u+.029,m+.034,x+u+step-.029,m+pitch-.034,z-.025,.014,tint)
       line(x+u+.029,m+pitch-.034,x+u+step-.029,m+.034,z-.041,.016,0xbe904d)
       if(i%2===0&&m+pitch<h-.01){
         const t=x+u+step*.5
         line(t-.041,m+pitch*.5,t+.041,m+pitch*.5,z-.01,.052,0xedd396)
       }
     }
   }
   for(let i=0;i<=row+floor(rise/pitch);i++){
     const Y=l+i*pitch,R=Y<=h?w*.5:w*.5*Math.sqrt(max(0,1-((Y-h)/rise)**2))
     line(x-R,Y,x+R,Y,z+.022,.029,tint)
     if(rich)line(x-R,Y-.019,x+R,Y-.019,z+.032,.007,shadow)
   }
 }
 function flush(){
   if(!I.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(V,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(I);g.computeVertexNormals()
   k.add(g,k.pigments)
 }
 return {line,arch,grille,flush}
}

// The two addresses below the library have a continuous two-storey
// public front. Retain the office renderer and survey plate above it.
function librarySouth(k,f,near){
 if(f.room||f.upperOnly||f.floors<3||f.w<1.6)return false
 const store=+f.id===1016004,w=f.w,m=w*.5,normal=f.ry,east=normal>1.4,north=normal< -2.8
 const fine=near&&!k.eco,principal=east&&w>39,corner=store&&normal>.5&&normal<1.35
 const C=cos(normal),S=sin(normal)
 const foot=x=>k.height(f.x+C*x+.331*S,f.z-S*x+.331*C)-f.base
 const F=(f.h-f.ground)/(f.floors-1),G=f.ground+F
 const {beam,P,B,lite,entry,write,stone,market}=window.CityShops.hall(k,f,near)
 const {line,arch,grille,flush}=fiveTrim(k,fine)
 const cream=store?0xe1d8c9:0xcfcac1,gesso=0xeee5d5,reveal=0x978771,patina=0x3f7772
 const gold=0xb88843,pale=0xe9c781,port=0x4f3e32,granite=store?0x8c7772:0x918780,black=0x262729
 const end=min(foot(-m),foot(m),0)-.204
 const casing=(x,y,z,width,h,d,col,mask=31)=>beam(x,y,z,width,h,d,col,mask)
 const belt=(u,Y,z,W,h,d,col)=>beam(u,Y,z,W,h,d,col,28)
 const text=(name,x,y,z,W,h,col=pale,face=3)=>{if(name)write?.(name,x,y,z,W,h,face,col)}
 const lit=(x,y,W,c)=>{if(near)k.night?.shop?.(x,y,.236,W,c,.635)}
 const wrap=near&&store&&fifthCases(k)
 function frame(x,W,lo,hi,z,t,d,c){
   for(const s of [-1,1]){
     beam(x+s*(W-t)*.5,(lo+hi)*.5,z,t,hi-lo,d,c,19)
     belt(x,s<0?lo+t*.5:hi-t*.5,z+.013,W-2*t,t,d,c)
   }
 }
 function crystal(x,W,lo,hi,j,key,divisions,depth=.119){
   lite(x,lo,hi,W,j,key,depth)
   if(near){
     frame(x,W,lo,hi,depth+.08,.104,.163,j===26?port:black)
     for(let i=1;i<divisions;i++)
       beam(x+W*(i/divisions-.5),(lo+hi)*.5,depth+.068,.072,hi-lo-.117,.135,black,19)
   }
 }
 function sill(x,W,y){
   belt(x,y,.198,W+.114,.132,.318,cream)
   if(near){
     P(x,y+.031,.371,W+.093,.031,gesso)
     P(x,y-.021,.369,W+.071,.017,reveal)
   }
 }
 function label(x,W,y,name,col){
   belt(x,y,.257,W,.363,.322,col)
   if(!near)return
   for(const s of [-1,1])belt(x,y+s*.156,.398,W+.011,.042,.133,gold)
   text(name,x,y,.447,W-.281,.247)
 }
 function crest(x,y,z,w,h,t){
   if(!fine)return
   // Paired scrolls, a small raised shield, central boss and cresting.
   for(const s of [-1,1]){
     const u=x+s*w*.167
     line(x,y-h*.348,u,y-h*.048,z,.052,t)
     line(u,y-h*.048,u,y+h*.214,z+.01,.046,t)
     line(u,y+h*.214,x,y+h*.141,z+.014,.056,gesso)
     for(let j=0;j<5;j++){
       const a=u+s*j*w*.059
       line(a,y-h*(.256-.031*j),a+s*.131*w,y+h*(.021+.041*j),z+.022*j,.027,t)
     }
   }
   casing(x,y,z-.026,w*.226,h*.359,.143,t)
   P(x,y,z+.059,w*.161,h*.256,t===gold?port:reveal)
   text('L T',x,y,z+.076,w*.152,h*.139,gesso,1)
   arch(x,y+h*.267,w*.106,h*.081,z+.111,.042,t)
 }
 function flag(x,y,reach,size,angle){
   if(!near)return
   k.rod(x,y,.12,x,y+1.716,reach,.043,0x695b4a,7)
   k.rod(x,y-1.109,.268,x,y+1.541,reach-.178,.012,0x58514b,5)
   casing(x,y,.488,.349,.319,.625,cream)
   k.sphere(x,y+1.716,reach,.072,.088,.072,pale)
   if(window.CityParkFlag)window.CityParkFlag(k,x,y+1.651,reach-.073,size,0,angle)
 }
 function boutique(x,W,g,n,kind=0){
   const lo=g+.269,head=f.ground-1.756,cap=f.ground-.366,top=G-.783
   const y=(lo+head)*.5,half=(cap+head)*.5
   P(x,(top+lo)*.5,.056,W+.271,top-lo+.219,0x756659)
   crystal(x,W,lo,head,kind===1?19:26,n+31,1)
   P(x,half,.104,W,cap-head,0x3f342e)
   crystal(x,W+.071,cap+.737,top,-2,n+99,1)
   belt(x,cap+.305,.17,W+.21,.74,.276,cream)
   sill(x,W,cap+.643)
   if(!near)return
   sill(x,W,lo)
   frame(x,W+.217,lo-.076,head,.222,.139,.323,gold)
   grille(x,W-.129,head+.048,cap-.038,.255)
   if(kind===1){
     entry(x,g,g+2.922,2.119,port,gold,0)
     label(x,W-.029,head-.208,'CHICK CHICK',0x56362e)
     if(fine)for(const s of [-1,1]){
       const u=x+s*W*.343
       market?.(s<0?3:0,u,g+1.705,.289,.639,.794)
       beam(u,g+.587,.233,1.164,.947,.243,0xa1714e,31)
     }
   }else{
     // Three-quarter backdrops leave reflected glass at each end. The
     // flower vases and merchandise are on a nearer plane than the wrap.
     const centre=x+(n%2?-.431:.438)
     const short=W<3,box=short?W-.29:W*.701
     const a=short?x:centre
     wrap(n%3,a,y,.174,box,head-lo-.219)
     if(fine){
       for(const s of [-1,1]){
         const u=x+s*(W*.5-.315)
         casing(u,g+.593,.265,.311,.57,.243,s===1?cream:bronze)
         market?.(8+(n+(s<0?1:2))%4,u,g+1.053,.302,.572,.741)
       }
       for(const s of [-1,1])P(a+s*box*.5,y,.205,.037,head-lo-.189,0xb38344)
       if(!short&&n!==3){
         const X=x+(n%2?.372:-.372)*W
         window.CityFifthAtelier?.(k)?.outfit(X,lo+.156,.339,n%2?-.237:.146,
           n%2?'suit':'trench',n%2?0x314855:0xb3653e,0x28353d,.978)
         belt(X,lo+.053,.318,.928,.209,.394,0xb99a70)
       }
     }
   }
   belt(x,head,.322,W+.202,.119,.224,gold)
   if(fine){
     belt(x,head+.101,.327,W+.241,.066,.251,pale)
     for(let i=-1;i<=1;i++)market?.(42,x+i*W*.339,head-.066,.322,.144,.144,0,PI*.5)
   }
   lit(x,g+2.435,W,0xffd5a1)
 }
 function grandArch(){
   const floor=foot(0),rise=2.626,radius=2.709,spring=G-3.612
   const head=f.ground-1.995
   P(0,(spring+floor)*.5,.085,radius*2+.062,spring-floor+.054,0x3c322a)
   lite(0,floor,head,radius*2,-1,88,.131)
   arch(0,spring,radius,rise,.487,.294,cream,.353,0x493924)
   for(const s of [-1,1]){
     const u=s*(radius+.156)
     beam(u,(spring+floor)*.5,.274,.311,spring-floor,.408,cream,19)
     casing(u,spring,.312,.426,.214,.501,cream)
   }
   if(!near)return
   arch(0,spring,radius-.116,rise-.117,.277,.104,0x81603e,.125)
   arch(0,spring,radius+.286,rise+.293,.493,.159,gesso,.108)
   grille(0,radius*2-.238,head+.154,spring,.248,rise-.131)
   const doorW=1.771
   for(let i=-1;i<=1;i++){
     const u=doorW*i
     entry(u,floor,floor+2.677,doorW-.137,gold,pale,1)
     for(const v of [-1,1])P(u+v*.357,(head+floor+2.653)*.5,.29,.039,head-floor-2.677,gold)
   }
   label(0,5.528,head-.032,'424   FIFTH AVENUE',0x876033)
   for(let j=-13;j<=13;j++){
     const x=j*.195
     line(x,head+.188,x,head+(j%2?.329:.257),.317,j%2?.018:.029,pale)
   }
   crest(0,head+.226,.348,.896,.573,gold)
   casing(0,G-.649,.397,.456,.713,.493,cream)
   for(let i=0;i<3;i++)belt(0,G-.783+.183*i,.546,.264+.109*i,.069,.299,gesso)
   const left=4.726
   for(const s of [-1,1]){
     const x=s*left,W=1.74,lower=foot(x)+.433,Y=(head+lower)*.5
     frame(x,W,lower,head,.289,.133,.42,gold)
     wrap(s<0?0:2,x,Y,.177,W-.224,head-lower-.209)
     label(x,W-.201,Y+.043,'424',port)
     crest(x,head+.135,.365,.976,.627,gold)
     crest(x,spring+.65,.344,1.936,2.36,cream)
     for(const t of [-1,1])P(x+t*.711,Y,.496,.045,head-lower-.248,pale)
     const u=s*6.435
     casing(u,head+.543,.36,.214,.23,.317,black)
     P(u,head+.5,.536,.159,.078,0xffe4af)
   }
   flag(0,G-.028,4.246,3.892,-.88)
   for(const s of [-1,1])flag(s*14.397,G-.021,3.844,3.456,-.76)
   lit(0,2.486,5.812,0xffd895)
 }
 function department(){
   if(principal){
     grandArch()
     for(const s of [-1,1]){
       boutique(10.397*s,5.885,foot(10.397*s),s<0?3:2,s<0?1:0)
       boutique(17.536*s,5.907,foot(17.536*s),s<0?0:1)
       if(near){
         for(const a of [6.926,13.965,21.091]){
           const x=a*s
           P(x,(G+end)*.5,.072,.062,G-end-.027,0xc9bda9)
           casing(x,f.ground-1.244,.262,.228,.237,.371,slate)
           P(x,f.ground-1.296,.459,.196,.065,0xffdda2)
         }
         // Recessed bronze card cases at the ends of the elevation.
         const u=21.483*s,g=foot(u)
         frame(u,1.043,g+.71,g+2.814,.248,.091,.163,gold)
         wrap(s<0?1:2,u,g+1.762,.179,.927,1.975)
       }
     }
   }else if(corner||w<5){
     if(w>=2.79)boutique(0,w-.441,foot(0),f.z< -3506?0:2)
   }else if(east){
     // The recessed remnant at West 39th has its own small entrance.
     for(let s of [-1,1])boutique(s*w*.245,w*.388,foot(s*w*.245),s<0?1:2)
   }else{
     const n=round(w/6.63),pitch=w/n
     for(let i=0;i<n;i++){
       const x=(i+.5)*pitch-m,order=north?i:n-1-i
       const lower=min(foot(x-pitch*.5),foot(x+pitch*.5)),g=foot(x)
       const a=order>3?.64:.229,H=f.ground-.958
       const W=pitch-(order>4?1.532:.947)
       if(order===0||order===2){
         boutique(x,W,g,north?1:order===0?2:0)
         continue
       }
       crystal(x,W,lower+a,H,order>6?-2:order===1?-1:24,order+34,order===1?1:3)
       crystal(x,W-.081,H+.658,G-.921,-2,i+8,order>5?3:2)
       sill(x,W,H+.586)
       if(!near)continue
       if(order===1||order===7){
         const labelY=g+3.466
         entry(x,g,g+3.01,2.173,port,pale,1)
         label(x,W+.028,labelY,'424  FIFTH',0x6d4c32)
         if(fine)for(const s of [-1,1]){
           const u=x+s*W*.383
           market?.(i%2?46:45,u,g+.932,.303,.793,1.529)
           casing(u,g+.369,.31,.529,.678,.429,bronze)
         }
       }else{
         belt(x,lower+a,.169,W+.037,.186,.242,granite)
         if(order>6)write.badge(44,x,H-.491,.264,W-.374,.54,4)
         if(order<5&&fine)wrap(order%3,x,(g+H)*.5,.263,W*.539,H-g-.826)
       }
       belt(x,H+.122,.219,W+.312,.286,.302,cream)
       if(order<5)lit(x,g+2.366,W,0xffd8a5)
     }
   }
   // Distinct pressed copper crown on the long face and its chamfer.
   // Retain the complete shared office grid between the two cornices.
   if(!north&&(!east||principal)){
     const tall=f.h-F*2-.297
     belt(0,f.h-.088,.513,w-.059,.469,.972,patina)
     belt(0,tall,.251,w-.044,.264,.486,cream)
     if(near){
       belt(0,f.h-.334,.435,w-.083,.192,.795,0x244847)
       belt(0,f.h+.191,.639,w-.065,.173,1.182,0x548b7a)
       belt(0,f.h+.334,.547,w-.077,.128,1.017,0x245453)
       const N=window.CityBays(f.type,w,f.seed,2)
       for(let j=0;j<=N;j++){
         const x=-m+j*w/N
         if(j<N&&fine)casing(x+.5*w/N,f.h-.525,.604,.216,.247,.632,patina)
         if(j%2!==0||j===0||j===N||w<4)continue
         beam(x,(tall+f.h-.439)*.5,.316,.513,f.h-tall-.466,.288,gesso,19)
         casing(x,f.h-.725,.378,.691,.46,.442,cream)
         casing(x,tall+.299,.385,.667,.387,.436,cream)
       }
     }
   }
   if(!fine||!principal)return
   const N=window.CityBays(f.type,w,f.seed,2),pitch=w/N
   const bal=f.ground+4*F+.066
   belt(0,bal,.457,pitch*6.143,.173,.843,cream)
   belt(0,bal+.121,.524,pitch*6.003,.089,.821,gesso)
   belt(0,bal-.161,.341,pitch*5.965,.19,.478,reveal)
   for(let j=-3;j<=3;j++)casing(j*pitch,bal-.386,.361,.316,.41,.497,cream)
 }
 function bankPier(x,W){
   beam(x,(G+end)*.5,.174,W,G-end,.202,cream,19)
   if(!near)return
   const n=round((G-end)/.578)
   for(let j=0;j<n;j++){
     const y=end+(G-end)*(j+.5)/n
     P(x,y,.294,W-.018,.026,reveal)
     if(fine)P(x,y+.024,.296,W-.018,.017,gesso)
   }
   for(const s of [-1,1]){
     beam(x+s*(W*.5-.073),(G+end)*.5,.317,.126,G-end,.101,0xb9aea0,19)
     if(fine)P(x+s*(W*.5-.078),(G+end)*.5,.383,.032,G-end-.03,gesso)
   }
 }
 function banking(){
   const n=max(1,round(w/5.778)),pitch=w/n
   const H=f.ground-.592,cap=G-1.14
   const post=w<5?.392:1.401
   for(let i=0;i<=n;i++){
     const u=-m+i*pitch+(i===0?.25:i===n?-.25:0)*post
     bankPier(u,i===0||i===n?post*.5-.044:post-.044)
   }
   for(let i=0;i<n;i++){
     const x=(i+.5)*pitch-m,g=foot(x),W=pitch-post
     const cornerBay=principal&&i===0||!east&&!north&&i===n-1
     const business=principal&&i===n-2
     const door=business||principal&&i===0||!east&&i===floor(n*.535)
     const lo=min(g,foot(x-W*.5),foot(x+W*.5))+.161
     crystal(x,W,lo,H-.117,-1,i+63,door?1:2)
     crystal(x,W,H+.744,cap,-2,i+5,1)
     arch(x,cap,W*.5,.391,.324,.143,cream,.235,0x3c4144)
     if(!near)continue
     const transom=H-1.451
     belt(x,transom,.239,W,.184,.198,black)
     for(const t of [-1,1]){
       beam(x+W*.227*t,(transom+H)*.5,.266,.144,H-transom-.082,.159,black,19)
       if(fine){
         P(x+W*.227*t,(transom+H)*.5,.357,.038,H-transom-.119,chrome)
         const u=x+t*(W*.5-.275)
         P(u,H+.761,.256,.079,.328,black)
       }
     }
     if(door){
       entry(x,g,g+3.019,2.322,black,0xb49362,1)
       const title=business?'452  FIFTH AVENUE':cornerBay?'HSBC':'1 WEST 39TH'
       if(cornerBay||business){
         const h=g+3.478,reach=business?1.107:1.622
         belt(x,h,.5*reach,W+.049,.105,reach,0x455860)
         belt(x,h+.014,reach,W+.113,.143,.098,black)
         for(const s of [-1,1]){
           k.rod(x+W*s*.398,h+.029,reach-.071,x+W*s*.431,h+.982,.19,.028,slate,6)
           casing(x+W*s*.437,g+1.636,.326,.434,.295,.131,black)
           text(cornerBay?'HSBC':'452',x+W*s*.437,g+1.636,.409,.342,.105,gesso,0)
         }
         for(let n=0;n<6;n++)casing(x+W*(n-2.5)/6,h-.079,reach*.5,.054,.078,reach+.026,iron)
       }
       text(title,x,H+.106,.693,W-.321,.286,0x41352d,0)
     }else{
       const y=lo+.306
       belt(x,y,.181,W-.132,.537,.219,black)
       if(fine)for(let q=-1;q<=1;q++)P(x+W*q*.293,y,.303,W*.259,.396,slate)
     }
     if(cornerBay&&!door)text('HSBC',x,H+.106,.693,W-.546,.286,0x45372e,0)
     if(fine){
       // Radiating voussoirs above each shallow arch and a cast key.
       casing(x,cap+.449,.288,.341,.573,.245,cream)
       for(let j=-3;j<=3;j++){
         const dx=j*.231,W0=dx*W*.5
         line(x+W0,cap+.551*Math.sqrt(1-dx*dx),x+W0*1.15,cap+.781,.162,.014,reveal)
       }
       if(i%3===1)market?.(46,x+W*.357,g+.748,.229,.641,1.337)
     }
     lit(x,g+2.631,W,0xffce8a)
   }
   belt(0,H+.162,.33,w-.087,.589,.644,cream)
   if(near){
     belt(0,H-.097,.336,w-.058,.113,.694,0x8d7e70)
     belt(0,H+.484,.461,w-.061,.146,.856,0xbdb3a3)
     belt(0,H+.572,.508,w-.064,.047,.955,gesso)
   }
 }
 k.front(f,()=>{
   stone(0,end,G+.006,w-.026,cream,10)
   belt(0,end+.171,.132,w-.047,.526,.215,granite)
   if(store)department()
   else banking()
   belt(0,G-.289,.421,w-.062,.318,.802,cream)
   if(near){
     belt(0,G-.456,.277,w-.051,.091,.467,reveal)
     belt(0,G-.087,.506,w-.063,.107,.942,gesso)
     belt(0,G-.038,.572,w-.039,.049,1.067,0xb8ab9b)
     if(fine){
       const n=max(1,round(w/.673))
       for(let i=0;i<n;i++){
         casing((i+.5)*w/n-m,G-.473,.517,.189,.177,.464,cream,27)
       }
     }
   }
   flush()
 })
 if(near)window.CityOffices(k,{...f,ground:G,floors:f.floors-1,storey:(f.storey||0)+1})
 return true
}
// East side of Fifth from the Alvin Building to 36th. The shared row
// mesh supplies the backing and the upper sash. All nine public faces
// use the original glass, shop printing and stone sheets.
const alvinNumbers={1017116:373,1017117:375,1017118:377,1017119:379,1080792:381,1080793:383,1017134:385}
// The East 52nd walk from Fifth to Madison. Keep each ground plane on
// its CityRows edge. The two Berkshire parcels share their stonework.
function club52(k,f){
 if(f.room||f.upperOnly||abs(cos(f.ry))<.97||!window.CityShops?.hall)return false
 const id=+f.id,hotel=id===1081151,bar=id===1081152,acf=id===1035710
 const restaurant=id===1035478,twelve=id===1035477,ramirez=id===1035476,offices=id===1035475
 if(!(hotel||bar||acf||restaurant||twelve||ramirez||offices))return false
 const {beam,P,B,lite,entry,stone,write,market,rich}=CityShops.hall(k,f,true)
 const {line,arch,flush}=fiveTrim(k,rich)
 const W=f.w,m=W*.5,h=f.ground,level=h+(f.h-h)/(f.floors-1),T=k.T,R=k.rod
 const C=cos(f.ry),A=sin(f.ry),grade=x=>k.height(f.x+x*C+.194*A,f.z-x*A+.194*C)-f.base
 const low=min(0,grade(-m),grade(m))-.29
 const black=0x171b1f,ink=0x272623,coal=0x3c4549,
  putty=0xaaa18f,milk=0xe2d8c5,bone=0xd7c6ac,brass=0xa27640,honey=0xddb36b,
  brassDark=0x59432c,copper=0xbe8052,silver=0xa9afac,frost=0xd4d9d8,
  shade=0x665952,lamp=0xffe5af,ruby=0x8e1820
 const rail=(x,y,d,w,h,b,c)=>beam(x,y,d,w,h,b,c,28)
 const post=(x,y,d,w,h,b,c)=>beam(x,y,d,w,h,b,c,19)
 const tile=(x,y,d,w,h,b,c)=>beam(x,y,d,w,h,b,c,31)
 const copy=(t,x,y,z,w,h,c=milk,face=0)=>write(t,x,y,z,w,h,face,c)
 const shine=(x,w,c=0xffd093,power=.715)=>k.night?.shop?.(x,2.33,.307,w,c,power)
 const mid=(a,b)=>(a+b)*.5
 function limestonePier(x,w,H,tone=bone,d=.24){
   const plinth=min(.56,max(.241,grade(x)+.325))
   post(x,mid(low,H),d*.49,w,H-low,d,tone)
   stone(x,plinth,H-.114,w-.016,tone,11,d+.009)
   rail(x,mid(low,plinth),d*.5,w+.033,plinth-low,d+.074,shade)
   rail(x,plinth,d*.5+.046,w+.044,.084,d+.037,putty)
   if(rich){
      const n=round((H-plinth)/.619)
      for(let i=1;i<n;i++)P(x,plinth+i*(H-plinth)/n,d+.016,w-.012,.012,0x958674)
      for(let s of S)P(x+s*(w*.5-.046),mid(plinth,H),d+.025,.019,H-plinth-.03,milk)
   }
 }
 function sill(u,w,b,tone=ink){
   rail(u,mid(low,b),.107,w,b-low,.207,tone)
   rail(u,b,.13,w-.014,.046,.313,putty)
 }
 function pane(l,r,b,top,type,slot,metal=black){
   const x=mid(l,r),w=r-l
   lite(x,b-.016,top+.018,w+.021,type,slot,.071)
   sill(x,w,b,metal)
   for(let s of S){
     const u=x+s*(w-.078)*.5
     post(u,mid(b,top),.124,.079,top-b,.147,metal)
     if(rich)P(u+s*.017,mid(b,top),.204,.013,top-b-.038,silver)
   }
   rail(x,top-.026,.137,w,.068,.182,metal)
 }
 function lampCase(x,y,z,tone=brassDark){
   tile(x,y,z-.079,.307,.849,.132,tone)
   tile(x,y,z+.061,.177,.657,.214,lamp)
   for(let s of S){
      tile(x,y+s*.361,z+.027,.279,.09,.334,tone)
      if(rich){
         tile(x,y+s*.402,z+.019,.303,.018,.371,honey)
         post(x+s*.082,y,z+.188,.023,.696,.051,brass)
      }
   }
   if(rich)P(x,y,z+.203,.021,.658,brassDark)
 }
 function vestibule(x,b,cap,w,gold=false){
   const jamb=gold?brassDark:coal,rim=gold?honey:frost
   entry(x,b,cap,w,jamb,rim,1)
   for(let s of S){
      const u=x+s*(w*.5+.089)
      post(u,mid(b,cap),.194,.086,cap-b,.265,jamb)
      P(u,mid(b,cap),.337,.024,cap-b-.097,rim)
      if(rich){
         P(u,b+1.117,.349,.071,.23,rim)
         P(u,b+1.163,.362,.051,.063,black)
      }
   }
   rail(x,cap+.059,.154,w+.251,.076,.327,jamb)
   if(rich)P(x,cap+.043,.329,w+.201,.019,rim)
 }
 function valance(x,w,y,d,colour,piping,fall=.446){
   const slope=Math.atan2(fall,d-.189),len=hypot(fall,d-.189)
   beam(x,y+fall*.5+.161,(d+.189)*.5,w,.064,len,colour,63,0,slope)
   tile(x,y,d,w,.355,.073,colour)
   rail(x,y-.174,d+.025,w-.013,.019,.056,piping)
   rail(x,y+.193,d,w+.021,.023,.118,ink)
   for(let s of S)R(x+s*(w*.5-.071),y-.232,.211,x+s*(w*.5-.071),y-.086,d-.03,.021,iron,5)
   if(rich)for(let i=1,n=ceil(w/1.085);i<n;i++){
      beam(x+w*(i/n-.5),y+fall*.5+.198,(d+.189)*.5,.015,.012,len-.057,shade,20,0,slope)
   }
 }
 function cornice(y,w=W-.049,x=0){
   rail(x,y-.232,.148,w,.428,.287,bone)
   rail(x,y-.423,.186,w-.012,.051,.424,putty)
   rail(x,y-.139,.223,w+.016,.129,.482,milk)
   rail(x,y-.079,.277,w+.021,.059,.519,stoneDark)
   if(rich)for(let i=0,n=round(w/.339);i<n;i++)P(x+w*((i+.5)/n-.5),y-.299,.317,.159,.09,0xb09b80)
 }
 const stoneDark=0x675946
 // Assemble waving flags on the existing opaque colour batch. The staff
 // pitches up over the public walk and no fabric reaches below 3.2 m.
 function pennant(x,base,scale,american,wind=1){
   const M=x+wind*.143*scale,d=.373+scale*1.611,y=base+scale*1.277
   R(x,base,.191,M,y,d,.027,brass,6)
   tile(x,base,.283,.176,.21,.179,brassDark)
   if(rich)tile(M,y,d,.087,.088,.087,honey)
   const p=[],idx=[],colors=[],color=new T.Color()
   const point=(t,u)=>{
      const z=d-.943*scale*u
      return [M+scale*wind*(1.572*t-.084*u),y-scale*(.7475*u+.196*t+.131*sin(t*PI)),z+scale*(min(t*3,1)*.112*sin(8*t+u*2.4)-.133*t)]
   }
   const cell=(a,b,c,d,ink)=>{
      const n=p.length/3
      p.push(...a,...b,...c,...d,...d,...c,...b,...a)
      color.setHex(ink)
      for(let j=0;j<8;j++)colors.push(color.r,color.g,color.b)
      idx.push(n,n+1,n+2,n,n+2,n+3,n+7,n+5,n+6,n+7,n+4,n+5)
   }
   // Tiny stitches sit on both sides of the actual creased cloth. Each
   // star follows the triangle containing its centre. Reuse the batch.
   function canton(j,a,b,c,d){
      const n=rich?9:5,m=rich?6:4,size=rich?.018:.024
      for(let r=0;r<n;r++){
         const v=(r+1)*7/(n+1)-j
         if(v<0||v>=1)continue
         for(let i=0;i<m-r%2;i++){
            const u=(i+.5+.5*(r%2))/m
            const x=u>=v?b:c,y=u>=v?c:d
            const X=u>=v?a:d,Y=u>=v?b:a
            const Ux=x[0]-X[0],Uy=x[1]-X[1],Uz=x[2]-X[2]
            const Vx=y[0]-Y[0],Vy=y[1]-Y[1],Vz=y[2]-Y[2]
            const nx=Uy*Vz-Uz*Vy,ny=Uz*Vx-Ux*Vz,nz=Ux*Vy-Uy*Vx
            const lift=.005/hypot(nx,ny,nz)
            for(let s of S){
               const t=p.length/3
               for(let k=-1;k<=1;k++){
                  const U=u+k*size*1.67,V=v+(k===0?-2:1)*size*6.31
                  p.push(a[0]+U*Ux+V*Vx+nx*s*lift,a[1]+U*Uy+V*Vy+ny*s*lift,a[2]+U*Uz+V*Vz+nz*s*lift)
                  colors.push(1,.978,.91)
               }
               idx.push(t+1-s,t+1,t+1+s)
            }
         }
      }
   }
   const cols=rich?3:2,rows=american?13:3,steps=rich?[0,.397,.657,1]:[0,.397,1]
   for(let j=0;j<rows;j++){
      const v=j/rows,V=(j+1)/rows
      for(let i=0;i<cols;i++){
         const u=steps[i],U=steps[i+1],c=american?(j<7&&i===0?0x1d3353:j%2?0xeae6dc:0xb42b38):j===1?0xbc9456:0x303c53
         const a=point(u,v),b=point(U,v),e=point(U,V),f=point(u,V)
         cell(a,b,e,f,c)
         if(american&&j<7&&i===0)canton(j,a,b,e,f)
      }
   }
   const g=new T.BufferGeometry
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,k.pigments)
 }
 function topiary(x,y,d){
   const pot=0x49443a
   tile(x,y+.236,d,.574,.473,.477,pot)
   tile(x,y+.467,d,.647,.101,.551,0x5b5141)
   P(x,y+.446,d+.287,.591,.025,honey)
   const v=[],c=[],ix=[],tone=new T.Color(),N=rich?38:21
   for(let i=0;i<N;i++){
      const t=i*2.401,u=(i+.5)/N,z=d+.244*cos(t)*u
      const L=x+.334*sin(t)*u,H=y+.712+.42*(1-u)+.117*sin(i*18.46)
      const j=v.length/3,a=sin(t)*.046
      v.push(x,y+.484,d,L+.093,H-.204,z+a,L+.023,H,z+.084,L-.091,H-.173,z-a)
      tone.setHex([0x3e583a,0x6c7639,0x4b6234,0x344531,0x7d863f][i%5])
      for(let n=0;n<4;n++)c.push(tone.r,tone.g,tone.b)
      ix.push(j,j+1,j+2,j,j+2,j+3)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
   k.add(g,k.pigments)
 }
 function suite(a,b,top,slot,bar=false){
   const x=mid(a,b),w=b-a,base=max(grade(a),grade(b))+.442
   pane(a,b,base,top,bar?18:-2,slot,brassDark)
   rail(x,base-.194,.176,w,.207,.209,shade)
   rail(x,base-.051,.195,w,.083,.372,milk)
   for(let s of S){
      const u=x+s*w*.243
      post(u,mid(base,top),.142,.061,top-base,.137,brassDark)
      if(rich)P(u,mid(base,top),.217,.014,top-base-.079,0xc6a471)
   }
   rail(x,top-.73,.131,w,.093,.184,brassDark)
   rail(x,top-.669,.171,w,.019,.143,honey)
   if(rich)for(let i=-3;i<=3;i++)if(i%2)P(x+i*w*.121,top-.347,.165,.029,.643,brassDark)
   if(bar){
      const y=base+.71
      rail(x,y-.176,.117,w-.087,.453,.073,0x602622)
      rail(x,y+.053,.154,w-.065,.039,.121,0xc5ae8b)
      for(let s of S){
         const u=x+s*w*.128
         P(u,y+.17,.161,.206,.312,0x63382b)
         P(u,y+.468,.169,.164,.217,0x824437)
         P(u,top-1.119,.115,.016,.681,brass)
         P(u,top-1.51,.12,.234,.198,lamp)
         if(rich){
            line(u-.105,y+.317,u+.093,y+.317,.168,.013,brass)
            for(let n of [-.068,0,.068])P(u+n,y+.398,.175,.033,.136,0xbead84)
         }
      }
   }
 }
 function stoneAttic(a,b,lo,top,n){
   const width=b-a,step=width/n,high=top-.466,base=lo+.421
   stone(mid(a,b),lo,top,width-.014,bone,11,.046)
   for(let i=0;i<n;i++){
      const x=a+(i+.5)*step,w=step*.67
      lite(x,base,high,w,-1,90+i,.081)
      for(let s of S){
         const u=x+s*w*.5
         post(u,mid(base,high),.146,.118,high-base,.159,black)
         post(u+s*.114,mid(base,high),.19,.171,high-base+.109,.252,milk)
      }
      P(x,mid(base,high),.207,.074,high-base,coal)
      P(x,high-.612,.218,w,.056,black)
      rail(x,base-.017,.191,w+.442,.141,.347,putty)
      if(rich){
         rail(x,high,.196,w+.573,.176,.412,bone)
         P(x,high+.123,.16,.309,.177,putty)
      }
   }
   cornice(top,width-.081,mid(a,b))
 }
 function hotelFront(){
   const x=-4.436,b=grade(x),left=x-4.391,right=x+4.391
   // Three brass-framed glazed wings trace the revolving entry arc.
   pane(left+.231,right-.231,b+.039,4.773,-2,39,brassDark)
   const start=-1.19,dz=.133,dx=1.217
   for(let j=0;j<9;j++){
      const a=start+(j+.5)*2.38/9,q=2*dx*sin(1.19/9),X=x+dx*sin(a),Z=dz+.477*cos(a),Y=b+2.711
      const angle=Math.atan2(.477*sin(a),dx*cos(a))
      const w=q*hypot(cos(a),.392*sin(a))
      beam(X,Y,Z,w+.014,.271,.118,brass,63,angle)
      beam(X+.019*sin(angle),Y+.149,Z+.019*cos(angle),w+.011,.031,.164,honey,63,angle)
      beam(X,b+.134,Z,w+.003,.103,.101,brassDark,63,angle)
      if(j===0||j===2||j===6||j===8){
         const U=start+(j+(j===0||j===6?0:1))*2.38/9
         post(x+dx*sin(U),b+1.389,dz+.477*cos(U),.053,2.49,.077,brass)
      }
   }
   for(let s of S){
      const u=x+s*2.274
      vestibule(u,grade(u),b+2.767,1.603,true)
      post(x+s*1.349,b+1.543,.188,.164,3.006,.241,brass)
      P(x+s*1.372,b+1.549,.322,.03,3.006,honey)
      limestonePier(x+s*3.786,1.033,5.472,putty,.312)
      lampCase(x+s*3.779,b+1.973,.42)
      if(rich)topiary(x+s*3.752,grade(x+s*3.752),.51)
      P(x+s*.298,b+1.367,.218,.048,2.294,honey)
      P(x+s*.516,b+1.159,.226,.351,.035,brass)
   }
   rail(x,b+2.893,.169,6.38,.181,.28,brassDark)
   for(let i=-2;i<=2;i++)post(x+1.111*i,3.827,.154,.079,1.893,.142,brassDark)
   stone(x,4.789,5.876,8.522,milk,11,.149)
   copy('21',x,b+2.733,.702,.559,.247,milk,1)
   // Folded bronze bullnose, light slots, coffers and polished returns.
   const w=8.921,d=2.923,y=b+3.539
   B(x,y-.033,d*.5,w,.436,d,brassDark)
   tile(x,y,d+.004,w-.022,.758,.221,0x926632)
   for(let s of S){
      rail(x,y+s*.348,d+.041,w+.063,.073,.237,copper)
      rail(x,y+s*.302,d+.121,w+.041,.032,.085,0xedc571)
      rail(x,y+s*.385,d+.056,w+.092,.026,.346,brassDark)
      const X=x+s*(w*.5-.038)
      B(X,y,d*.5,.157,.732,d+.086,brass)
      for(let t of S)B(X+s*.081,y+t*.307,d*.5,.037,.061,d+.073,honey)
      write('OMNI',X+s*.113,y,d*.518,1.951,.584,1,0xffedc0,s*PI/2)
      R(x+s*3.634,y+.311,d-.423,x+s*3.634,5.149,.266,.027,brassDark,6)
      const u=x+s*3.829
      pennant(u,5.184,1.034,s<0,.82)
      if(rich){
         P(x+s*3.597,y,d+.147,.43,.43,brassDark,0,0,.7854)
         P(x+s*3.597,y,d+.167,.266,.266,honey,0,0,.7854)
         P(x+s*3.597,y,d+.185,.149,.149,0x8c5329,0,0,.7854)
      }
   }
   copy('OMNI BERKSHIRE PLACE',x,y+.018,d+.18,6.348,.547,0xffebbe,1)
   for(let i=-4;i<5;i++){
      const X=x+i*.91
      beam(X,y-.271,d*.486,.034,.066,d-.179,0x866639,31)
      for(let z of [.541,1.472,2.391]){
         const u=X+.287
         P(u,y-.27,z,.132,.145,0xffedc0,0,PI*.5)
      }
   }
   shine(x,7.92,0xffd289,.864)
   function windows(a,b,n){
      const step=(b-a)/n,H=4.415
      for(let j=0;j<n;j++){
         const l=a+j*step,r=l+step
         suite(l+.237,r-.239,H,14+j,false)
         limestonePier(l+.022,.498,5.416,milk,.294)
         rail(mid(l,r),4.952,.149,step-.464,1.084,.258,bone)
         const m=mid(l,r)
         P(m,4.905,.294,step-.698,.734,putty)
         P(m,4.918,.311,step-.756,.664,bone)
         if(rich)for(let s of S)P(m+s*.083,4.903,.334,.219,.219,0xac9a7a,0,0,.7854)
      }
      limestonePier(b-.039,.426,5.45,milk,.295)
   }
   windows(-m+.224,left-.162,1)
   windows(right+.174,m-.211,3)
   cornice(h)
 }
 function westBar(){
   const count=6,pitch=(W-.422)/count,y=h-.417
   for(let i=0;i<count;i++){
      const l=-m+.211+i*pitch,a=l+.264,b=l+pitch-.26
      limestonePier(l,.544,h,milk,.257)
      if(i===0){
         pane(a,b,grade(mid(a,b))+.012,y,-2,78,coal)
         vestibule(mid(a,b),grade(mid(a,b)),2.688,2.06)
         copy('21',mid(a,b),3.071,.224,1.003,.318,brass,1)
      }else suite(a,b,y,19+i,true)
      if(i>0&&!(i%2))lampCase(l,2.222,.355)
      if(i===1||i===4)shine(l,8.819,0xffbc6c,.718)
   }
   limestonePier(m-.227,.458,h,bone,.287)
   cornice(h)
   for(let i=0;i<2;i++){
      const x=-m+.211+(1.5+i*3)*pitch
      valance(x,pitch*3-.762,2.914,1.129,0x262a2a,brass,.463)
      copy(i?'BERK\'S BAR':'OMNI BERKSHIRE PLACE',x,2.91,1.193,pitch*2.78,.357,0xead1a5,1)
   }
 }
 function acForum(){
   // Abraham's narrow envelope turns an exhibition poster, knife edges
   // and a vertical inscription into a street entrance. Keep the front
   // aligned to the real support wall at each shaft setback.
   const blue=0x40535e,metal=0x768489,red=0xb02b31
   const left=-m+.169,right=m-.167
   stone(0,low,4.373,W-.015,0x797a76,7,.048)
   pane(-2.977,3.392,-.041,4.191,-2,46,metal)
   vestibule(1.418,grade(1.418),2.853,2.334)
   for(let x of [left+.136,right-.08,.052]){
      post(x,4.56,.184,.224,9.85,.314,blue)
      post(x+.037,4.56,.356,.034,9.676,.065,frost)
   }
   tile(-1.763,2.011,.312,3.086,3.973,.213,coal)
   // Original exhibition design in red, ink and white.
   P(-1.797,2.016,.437,2.874,3.811,frost)
   P(-1.816,2.376,.461,2.711,2.922,0x172127)
   for(let j=0;j<13;j++){
      const u=-3.153+j*.205
      line(u,.937,u+.182,3.812,.48,.043,j%3===0?silver:blue)
   }
   for(let j=0;j<10;j++){
      line(-2.97+j*.197,3.753,-1.266+j*.064,.923,.487+.0027*j,.038,j%3?0x9ca4a5:0xe4e2d8)
   }
   P(-1.718,2.316,.523,2.218,1.848,red)
   copy('A C F',-1.733,2.711,.539,1.973,.854,0xf3f0e8)
   copy('NEW YORK',-1.738,2.166,.538,1.787,.319,milk,3)
   copy('EXHIBITIONS',-1.726,1.731,.541,1.823,.285,0xfffaf6,0)
   copy('ART  /  MUSIC  /  FILM',-1.769,.629,.474,2.414,.222,ink,0)
   copy('11 EAST 52 STREET',-1.778,.333,.477,2.035,.193,black,3)
   tile(2.973,2.141,.283,.563,4.336,.227,0x35404a)
   k.group(2.982,2.179,.426,0,()=>{
     k.frame().multiply(new T.Matrix4().makeRotationZ(PI*.5))
     write('AUSTRIAN CULTURAL FORUM NY',0,0,0,3.766,.249,0,0xf2ede5)
   })
   P(1.401,3.557,.253,2.063,.588,0x1d2931)
   copy('11',1.401,3.579,.275,.977,.631,frost,3)
   // Black shadow under the tilted entry canopy, edged in metal.
   B(1.394,3.248,.785,2.806,.149,1.48,metal,0,.071)
   rail(1.394,3.205,1.509,2.876,.189,.127,blue)
   rail(1.394,3.253,1.577,2.812,.026,.024,silver)
   for(let x of [.221,2.619])R(x,3.192,1.287,x,4.714,.306,.033,iron,6)
   rail(0,4.284,.199,W-.018,.273,.412,coal)
   rail(0,4.453,.217,W-.028,.077,.526,frost)
   for(let x of [-3.438,-.083,3.377])post(x,7.066,.281,.137,5.053,.374,silver)
   shine(1.41,3.313,0xc0ddff,.61)
 }
 function forumFace(){
   const shadow=0x213439,al=0x78838b,lip=0xadb8b9,caseTint=0x58616a
   const base=4.341,top=f.h-.118,step=(top-base)/7
   for(let j=0;j<7;j++){
      const y=base+j*step,Y=y+step
      const l=j<2?-m+.204:-m+.351,r=m-.353
      for(let i=0;i<3;i++){
         const x=mid(l,r)+(i-1)*(r-l)/3
         lite(x,y+.06,Y-.067,(r-l)/3-.014,-1,j*3+i,.053,W)
         post(x-(r-l)/6,mid(y,Y),.141,.069,step,.098,shadow)
         if(rich)P(x,mid(y,Y),.195,.046,step-.211,al)
      }
      rail(0,y+.067,.136,W-.118,.273,.189,shadow)
      rail(0,y+.222,.184,W-.131,.061,.177,lip)
      if(j>1){
         const pitch=.283-.027*j
         const colour=j%2?caseTint:al
         beam(-1.073,mid(y,Y)+.157,.519,3.535,step-.139,.178,colour,63,0,pitch)
         beam(-1.073,y+.231,.519-sin(pitch)*step*.43,3.573,.139,.243,lip,31)
         if(rich)for(let n=-3;n<=3;n++)beam(-1.073+.473*n,mid(y,Y)+.157,.628,.012,step-.211,.018,shadow,19,0,pitch)
      }
   }
   for(let t of S){
      post(t*(m-.161),mid(top,base),.238,.299,top-base,.308,caseTint)
      post(t*(m-.229),mid(top,base),.412,.073,top-base,.072,lip)
   }
   rail(0,top,.226,W-.041,.219,.491,al)
   post(1.203,mid(top,base),.307,.426,top-base,.438,shadow)
   post(1.348,mid(top,base),.561,.073,top-base,.134,lip)
   // Cantilevered aluminum face and recessed slit above the gallery.
   const y=8.654
   B(-1.489,y,.649,3.814,2.277,1.159,caseTint)
   P(-1.483,y+.067,1.24,3.689,1.872,al)
   for(let i=-3;i<=3;i++)P(-1.47+.526*i,y+.063,1.257,.013,1.883,shadow)
   rail(-1.489,y-1.066,.827,3.843,.155,1.189,shadow)
   for(let t of S)R(-1.49+t*1.617,y-1.151,.988,-1.368+t*.453,4.457,.299,.084,lip,6)
   if(rich)for(let j=0;j<7;j++){
      const u=2.068+j*.192
      post(u,8.722,.399,.097,6.493,.212,caseTint)
   }
 }
 function philippe(){
   const side=-m+.191,x=.284
   const face=0x262529,stoneDark=0x302f31
   pane(side,m-.227,.022,4.077,17,176,face)
   for(let i of [-1,1]){
      const u=m*i-i*.214
      post(u,mid(h,low),.147,.398,h-low,.303,stoneDark)
      post(u-.058*i,mid(h,low),.314,.121,h-low-.051,.128,0x594640)
      P(u-.107*i,mid(h,low),.391,.017,h-low-.107,copper)
      const v=x+i*1.282
      post(v,1.82,.186,.182,3.934,.255,black)
      lampCase(v,1.873,.387,0x49332c)
      const w=i>0?2.297:2.705,midpt=i>0?2.944:-2.684
      rail(midpt,.46,.128,w,.911,.09,0x552329)
      rail(midpt,.914,.126,w,.112,.111,0x791e2a)
      for(let j=-1;j<2;j++){
        const u=midpt+j*w*.317
        post(u,1.855,.154,.033,3.847,.073,0x534a41)
        if(rich){
           // Tiny shaded sconces and table settings behind the window.
           P(u+.113,1.14,.119,.147,.091,0xc08656)
           P(u+.113,1.207,.124,.092,.031,lamp)
           P(u+.018,.981,.121,.434,.118,0xe8e3d3)
        }
      }
      rail(midpt,2.378,.146,w,.081,.112,black)
   }
   const base=grade(x)
   vestibule(x,base,2.751,1.956,true)
   rail(0,3.151,.181,W-.227,.671,.323,black)
   tile(0,4.376,.141,W-.045,2.106,.219,face)
   for(let i=0,n=rich?39:23;i<n;i++){
      const u=(i+.5-n*.5)*(W-.736)/n
      P(u,4.361,.298,rich?.068:.097,2.037,0x484348)
      if(rich)for(let j=0;j<3;j++)P(u,3.645+.577*j,.319,.032,.133,0x271f24)
   }
   // Neon script over a charcoal return and a black projecting awning.
   const lampRed=0xff4035,name='PHILIPPE'
   tile(0,4.409,.409,6.715,1.431,.145,0x242125)
   copy(name,.014,4.394,.513,6.157,1.117,0x761721,2)
   copy(name,0,4.422,.526,6.116,1.062,lampRed,2)
   P(0,3.983,.507,4.834,.021,ruby)
   valance(0,W-.208,3.017,1.742,0x16181b,0x826659,.575)
   copy('RESTAURANT',0,3.025,1.817,3.981,.366,milk,3)
   copy('10',-3.738,3.027,1.811,.498,.313,milk,1)
   rail(.006,h-.014,.194,W-.06,.144,.486,black)
   for(let t of S){
      const u=t*2.763
      R(u,3.18,1.579,u,3.809,.353,.026,bronze,5)
   }
   shine(0,7.768,0xffa97b,.792)
 }
 function vault(x,y,top,w,label,numeral){
   const apex=top-.366,sy=apex-w*.366,l=x-w*.5,r=x+w*.5
   pane(l,r,y+.022,apex,-2,52,brassDark)
   vestibule(x,y,y+2.672,min(2.59,w-.566),true)
   // Fill the spandrel above the half-ellipse with stone. Retain a
   // bright fanlight above the double door and a cast number roundel.
   for(let i=0,n=rich?28:14;i<n;i++){
      const q=(i+.5)*2/n-1,u=x+q*w*.5
      const c=sy+(apex-sy)*Math.sqrt(max(0,1-q*q))
      P(u,mid(c,top),.192,w/n+.003,top-c,bone)
   }
   arch(x,sy,w*.5,apex-sy,.329,.087,brassDark,.116)
   arch(x,sy,w*.5+.088,apex-sy+.088,.369,.124,milk,.051)
   if(rich)arch(x,sy,w*.5-.091,apex-sy-.091,.267,.027,honey,.011)
   for(let i=1;i<12;i++){
      const t=i*PI/12
      line(x,sy,x+cos(t)*(w*.5-.038),sy+sin(t)*(apex-sy-.033),.189,.024,brass)
   }
   rail(x,sy,.139,w,.069,.194,brassDark)
   tile(x,sy-.248,.254,w-.271,.424,.145,0x362e24)
   copy(label,x,sy-.243,.346,w-.471,.39,0xf2d193,1)
   for(let s of S){
      const u=x+s*w*.5
      post(u,mid(sy,y),.247,.283,sy-y,.2,putty)
      post(u,mid(sy,y),.338,.135,sy-y,.141,milk)
      tile(u,sy-.091,.286,.381,.231,.367,milk)
   }
   R(x,apex,.262,x,apex,.427,.248,brassDark,rich?14:8)
   R(x,apex,.427,x,apex,.45,.22,milk,rich?14:8)
   copy(numeral,x,apex+.004,.466,.376,.294,brassDark,1)
 }
 function townhouse(){
   const x=0,b=grade(0)
   stone(0,low,h,W-.02,milk,11,.052)
   vault(x,b,h-.254,5.596,'12 EAST 52 STREET','12')
   for(let s of S){
      const u=s*(m-.816)
      limestonePier(u,W*.5-2.981,h,milk)
      lampCase(u,2.674,.378)
      if(rich){
         for(let j of [-1,1])post(u+j*.416,2.578,.298,.064,4.416,.067,bone)
         tile(u,4.941,.292,.647,.591,.093,putty)
         P(u,4.941,.358,.323,.323,bone,0,0,.785)
      }
   }
   cornice(h)
   shine(x,5.562)
 }
 // The old retail townhouse now houses the Ramirez offices. Retain the
 // surveyed structural envelope and the light, full-height glazed front.
 function officeGlass(){
   const rim=0x89918e,bay=(W-.478)*.25,bottom=h-.013
   for(let j=0;j<f.floors-1;j++){
      const lo=bottom+j*(level-h),hi=lo+level-h
      for(let i=0;i<4;i++){
         const u=(i-1.5)*bay
         lite(u,lo+.013,hi-.036,bay-.011,-1,104+i+4*j,.068,W)
         if(i>0)post(u-bay*.5,mid(hi,lo),.12,.05,hi-lo,.11,coal)
         if(rich&&i===3){
            for(let p=-3;p<=3;p++){
               const X=u+p*.289
               P(X,mid(hi,lo),.112,.049,hi-lo-.114,0x646c69)
               P(X-.032,mid(hi,lo),.116,.017,hi-lo-.126,0xb0aba1)
            }
         }
      }
      rail(0,hi-.179,.138,W-.435,.326,.189,0x394449)
      P(0,hi-.214,.244,W-.46,.153,0x4f5a5b)
      rail(0,hi-.032,.156,W-.414,.06,.226,rim)
      if(rich)P(-.5*bay,hi-.392,.094,2.912,.022,0xd2c6aa)
   }
   for(let t of S){
      const x=t*(m-.121)
      post(x,mid(f.h,h),.131,.226,f.h-h,.261,0x4f524f)
      post(x-t*.071,mid(f.h,h),.281,.053,f.h-h,.074,rim)
   }
   rail(0,f.h-.104,.154,W-.023,.206,.371,0x757d7c)
 }
 function finance(){
   const frame=0x403735,oak=0x76513a,d=m-1.322
   pane(-m+.263,d-1.172,.108,h-.541,-2,42,frame)
   pane(d-1.145,m-.182,grade(d)+.031,h-.541,-2,47,frame)
   for(let s of S)limestonePier(s*(m-.19),.347,h,putty)
   vestibule(d,grade(d),2.684,1.739)
   rail(0,h-.429,.183,W-.173,.511,.327,frame)
   rail(0,h-.134,.139,W-.023,.149,.449,bone)
   copy('14   EAST   52',.148,h-.428,.363,4.111,.421,milk,3)
   copy('14',d,3.194,.193,.615,.409,brass,1)
   // Slatted oak behind the stone reception counter and a tree motif.
   const x=-1.083
   tile(x,1.858,.114,3.295,3.609,.065,oak)
   for(let j=-9;j<=9;j++){
      P(x+j*.17,1.863,.155,.019,3.446,0x3f2e24)
      if(rich)P(x+j*.17-.023,1.863,.163,.015,3.446,0x9c7256)
   }
   copy('RAMIREZ',x,1.846,.201,2.371,.433,0xf1e4c4,1)
   copy('SINCE  1971',x,1.512,.202,1.539,.151,milk,3)
   line(x,2.209,x,2.921,.196,.031,milk)
   for(let s of S){
      for(let i=0;i<4;i++){
         const v=x+s*(.595-i*.133),y=2.444+i*.153
         line(x,2.337+.115*i,v,y+.097,.193,.022,milk)
         line(v-s*.08,y+.058,v,y+.213,.193,.035,milk)
      }
      const u=x+s*1.854
      post(u,1.882,.178,.054,3.492,.176,coal)
      P(u+s*.029,1.89,.277,.012,3.377,frost)
      if(rich&&market)market(s>0?45:46,x+s*2.582,1.335,.184,1.113,1.826)
      rail(x+s*2.582,.466,.167,.698,.633,.173,0x555449)
   }
   stone(x,.073,1.081,3.183,milk,11,.241)
   rail(x,.151,.246,3.211,.211,.089,shade)
   rail(x,1.111,.221,3.32,.086,.176,bone)
   P(x,1.069,.298,3.216,.022,lamp)
   P(x+.871,1.271,.181,.451,.233,0x343235)
   rail(x,3.339,.166,2.849,.054,.243,brass)
   P(x,3.301,.267,2.664,.029,lamp)
 }
 function sixteen(){
   const x=0,b=grade(0),top=h-.558
   pane(-2.327,2.327,b+.041,4.794,-2,393,brassDark)
   vestibule(x,b,2.729,2.329,true)
   for(let t of S){
      const u=t*2.846
      limestonePier(u,1.154,h-.073,milk,.314)
      post(1.627*t,mid(b,4.321),.176,.131,4.389-b,.196,brassDark)
      for(let j=-2;j<=2;j++)post(u+j*.162,2.123,.355,.058,3.462,.059,putty)
      rail(u,3.884,.198,1.152,.139,.559,bone)
      rail(u,4.093,.206,1.09,.109,.478,putty)
      lampCase(u,4.503,.439)
      if(rich){
         tile(u,.316,.193,1.069,.299,.418,putty)
         for(let s of S)P(u+s*.508,3.866,.48,.091,.099,milk)
      }
      pennant(u,5.267,.869,true,-.868)
   }
   stone(0,4.121,top+.211,4.701,milk,11,.126)
   rail(0,4.114,.177,4.624,.134,.373,putty)
   rail(0,4.173,.201,4.646,.086,.453,milk)
   for(let t of S){
      rail(0,4.688+t*.367,.163,4.171,.056,.217,putty)
      post(2.106*t,4.681,.152,.077,.797,.214,putty)
   }
   copy('16 EAST 52',0,4.71,.223,3.794,.687,0x4b4134,1)
   rail(0,2.904,.142,4.571,.084,.151,brass)
   rail(0,3.791,.154,4.591,.071,.188,brass)
   for(let i=-4;i<=4;i++){
      const u=i*.493
      post(u,3.472,.157,.038,1.144,.101,brassDark)
      if(rich)for(let s of S)line(u,3.682,u+s*.221,3.126,.238,.019,honey)
   }
   cornice(h)
   shine(0,4.39)
 }
 function courier(l,r,cafe){
   const x=mid(l,r),w=r-l,y=3.698,metal=cafe?black:0x4d545f,coffee=0x155143
   const door=cafe?r-1.519:l+1.519,H=grade(door)
   pane(l,r,H+.053,y-.202,cafe?11:4,cafe?77:103,metal)
   const u=cafe?door-1.146:door+1.146,win=cafe?mid(l,u):mid(u,r),screen=abs(cafe?l-u:r-u)
   post(u,1.77,.178,.224,3.649,.221,metal)
   vestibule(door,H,2.772,1.832)
   rail(x,.181,.126,w,.247,.189,metal)
   rail(x,y,.176,w,.647,.261,cafe?0x181c1a:0xe2ded6)
   rail(x,y-.342,.224,w,.071,.376,metal)
   rail(x,y+.324,.227,w+.021,.061,.374,metal)
   for(let j=-1;j<=1;j++){
      const X=win+j*screen*.329
      post(X+screen*.156,1.76,.139,.073,3.247,.154,metal)
      if(cafe){
         rail(X,.668,.162,screen*.319,.784,.133,0x694736)
         P(X,.683,.245,screen*.293,.512,0x997552)
         for(let v of S){
            const L=X+.362*v
            P(L,1.192,.146,.607,.087,milk)
            for(let n=-1;n<=1;n++)P(L+.181*n,1.309,.159,.137,.131,n===1?0xaf7038:0x966833)
         }
         rail(X,1.431,.187,screen*.31,.044,.148,silver)
         if(rich&&market)market(j+1,X,2.208,.171,1.146,.942)
      }else{
         // Pale shopfront, boxed die-cut packages and printed window copy.
         tile(X,.803,.166,screen*.3,1.114,.129,0xd5cdc0)
         P(X,.878,.244,screen*.273,.492,j===0?0xe05f24:0x4b2c71)
         copy(['PACK','PRINT','SHIP'][j+1],X,.885,.259,screen*.239,.279,0xfaf7ed,0)
         for(let v of S){
            const u=X+.288*v
            P(u,1.544,.13,.479,.311,0xb79369)
            P(u,1.561,.142,.056,.312,0xc8b38c)
            P(u-.13,1.619,.154,.111,.066,milk)
         }
      }
   }
   rail(win,2.779,.211,screen-.039,.063,.173,metal)
   for(let j=0;j<4;j++){
      const u=l+(j+.5)*w*.25
      lite(u,y+.337,h-.392,w*.25-.013,-1,j+136,.063)
      post(u-w*.125,h-.848,.131,.093,.999,.127,black)
   }
   if(cafe){
      copy('ISADORA\'S CAFE',x,y+.009,.327,w-.927,.643,0xff5336)
      for(let t of S)P(x,y+.279*t,.328,w-.323,.032,0x89c6a5)
      rail(win,3.071,.203,screen-.099,.398,.101,coffee)
      copy('BREAKFAST   LUNCH   COFFEE',win,3.094,.271,screen-.461,.234,lamp,3)
      if(rich)copy('MIANO VIEL   SALON AND SPA',x,4.682,.218,w-.83,.268,0xe7dac7,3)
   }else{
      copy('FED',x-1.72,y+.007,.323,1.502,.704,0x4c2876)
      copy('EX',x-.612,y+.005,.323,.892,.704,0xde581e)
      copy('OFFICE',x+1.445,y,.323,2.544,.469,0x4c2876,3)
      copy('PRINT   /   SHIP',door,3.077,.205,1.919,.218,milk,3)
   }
   limestonePier(cafe?l-.127:r+.127,.337,h-.091,bone)
   shine(win,5.046,cafe?0xffbe74:0xd5e4ff)
 }
 function roof(){
    if(acf)return k.front(f,forumFace)
    if(ramirez)return k.front(f,officeGlass)
    if(bar||hotel){
       const top=bar?f.h:level
       k.front(f,()=>stoneAttic(-m+.042,m-.042,h,top,bar?6:7))
       if(hotel)k.group(0,top,0,0,()=>CityOffices(k,{...f,h:f.h-top,ground:0,base:f.base+top,
          storey:(f.storey||0)+1,floors:f.floors-1,upperOnly:true}))
       return
    }
    if(f.type===4)CityOffices(k,f)
    else CityUpper(k,f)
 }
 // Cap the exposed returns of the first office sill. The inset and the
 // shadow under each stone keep the bond within the surveyed lot line.
 function quoins(){
    const H=(level-h)*.19+.136,w=offices?.414:.343
    for(let t of S){
       const x=t*(m-w*.5-.003)
       tile(x,h+H*.51,.203,w,H,.446,bone)
       rail(x,h+H-.072,.217,w-.009,.098,.489,putty)
       P(x,h+H*.436,.437,w-.074,H*.575,milk)
       if(offices)tile(x,f.h-.199,.183,w,.546,.419,bone)
    }
 }
 // Queue the custom floor in the established frame of the survey. Each
 // end of the hotel and each shop row has its own bounded phase.
 roof()
 k.front(f,()=>{
    const front=hotel?hotelFront:bar?westBar:acf?acForum:restaurant?philippe:twelve?townhouse:ramirez?finance:sixteen
    const steps=[front]
    if(offices||twelve||restaurant)steps.push(quoins)
    if(offices){
       steps.push(function counter(){courier(-m+.314,-3.483,true)},
                  function printOffice(){courier(3.483,m-.314,false)})
    }
    steps.push(flush)
    if(k.phases)k.phases(...steps)
    else for(const fn of steps)fn()
 })
 return true
}

function alvinRow(k,f,num){
 if(f.room||f.upperOnly||f.floors<2||f.w<6.8||!window.CityShops?.hall)return false
 const fifth=sin(f.ry)<-.93
 if(!fifth&&!(num===385&&cos(f.ry)<-.95||num===373&&cos(f.ry)>.95))return false
 const {beam,P,lite,entry,stone,write,market,rich}=CityShops.hall(k,f,true)
 const {line,arch,flush}=fiveTrim(k,rich)
 const W=f.w,M=.5*W,S=sin(f.ry),C=cos(f.ry),roof=f.ground,H=roof+(f.h-roof)/(f.floors-1)
 const coffee=0x154839,black=0x171c21,night=0x192339,scarlet=0x9e1f20,blue=0x14396b,
       ink=0x302e2e,trim=0x62656a,milk=0xf7f2df,foil=0xc2c2be,limestone=0xd7cabb,
       pale=0xf1dbaa,copper=0x7c5437,brass=0xbf8a4c,sand=0xb8aa98,red=0xdf372b
 const grade=u=>k.height(f.x+C*u+.218*S,f.z-S*u+.218*C)-f.base
 const bottom=min(0,grade(-M),grade(M))-.276
 const stoneTint=({373:0xe0d9ca,375:0xc4b6a0,377:0xaf9e8a,379:0x856555,381:0xccb791,383:0xccb791,385:0xb7ac99})[num]
 const rail=(x,y,d,w,h,b,c)=>beam(x,y,d,w,h,b,c,28)
 const post=(x,y,d,w,h,b,c)=>beam(x,y,d,w,h,b,c,19)
 const text=(t,x,y,z,w,h,col=milk,font=0)=>write(t,x,y,z,w,h,font,col)
 const center=(l,r)=>(l+r)*.5
 const sideIndex=fifth?0:10
 function card(i,x,y,w,h,z=.151){
   if(market&&rich){
     rail(x,y,z-.024,w+.043,h+.047,.032,ink)
     market(i,x,y,z,w,h)
   }
 }
 function caseBay(l,r,j,slot,door,paint=black,height=3.28,step=0){
   const x=center(l,r),w=r-l,open=door!==null
   const y=grade(open?door:x),lo=open?y+.02:min(grade(l),grade(r))+.142
   const d=.079+step
   lite(x,lo,height,w-.009,j,sideIndex+slot,d)
   rail(x,(bottom+lo)*.5,.106+step,w,lo-bottom,.164,paint)
   for(let u of [l+.053,r-.053])post(u,center(lo,height),.163+step,.102,height-lo,.187,paint)
   if(open){
     const bw=min(1.876,w-.435),top=min(y+2.546,height-.063)
     entry(door,y,top,bw,paint,0xb3a17e,slot%2)
     if(rich){
        P(door,top-.235,.193,bw-.182,.023,0xc3b69a)
        P(door+.301,y+1.153,.122,.163,.173,milk)
        text('PULL',door+.301,y+1.155,.138,.156,.071,ink)
     }
   }
   for(let u of [l,r])if(!open||abs(u-door)>1.051){
      const v=open?door+Math.sign(u-door)*.97:x
      const count=ceil(abs(v-u)/1.838)
      for(let i=1;i<count;i++)post(u+i*(v-u)/count,center(lo,height),.136+step,.057,height-lo,.114,paint)
   }
   rail(x,height-.03,.149+step,w,.067,.154,paint)
   // One source per active entrance. Keep adjoining secondary vestibules
   // out of the light registry, including the returns on 35th and 36th.
   if(open&&j!==6&&j!==-2&&(rich||j===4||j===9||j===42||num===377||num===381))
     k.night?.shop?.(x,lo+2.225,.319,min(w,5.24),j===4?0xc3e6ff:j===42?0xffbd71:0xffda9d,.699)
 }
 function fascia(x,w,l,r,colour,edge=trim,z=.263){
    const depth=z-.067
    beam(x,center(l,r),z-depth*.5,w,r-l,depth,colour,31)
    for(let y of [l+.043,r-.043])rail(x,y,z+.027,w-.015,.077,.131,edge)
    if(rich)P(x,r-.097,z+.023,w-.052,.023,foil)
 }
 function corrugated(x,w,y,Y,colour=ink,count=5){
    if(Y-y<.064)return
    P(x,center(y,Y),.081,w,Y-y,colour)
    if(rich)for(let j=0;j<count;j++)P(x,y+(j+.5)*(Y-y)/count,.095,w-.067,.027,trim)
 }
 function grain(l,r,colour=limestone){
    const w=r-l,x=center(l,r)
    post(x,center(bottom,roof),.161,w,roof-bottom,.239,colour)
    rail(x,.222,.213,w+.019,.717,.213,0x766e64)
    if(rich){
       for(let t of [-1,1])P(x+t*w*.352,roof*.5+.144,.288,.017,roof-.543,0x96846e)
       for(let j=1;j<=6;j++)P(x,.398+(roof-.676)*j/7,.298,w-.012,.016,0x8e8071)
    }
 }
 function officeDoor(l,r,address,y=3.027){
    const u=center(l,r),w=r-l,v=grade(u)
    lite(u,v+.071,y,w-.045,-2,90+address,.075)
    rail(u,center(v,bottom),.08,w,v-bottom+.132,.136,ink)
    for(let t of [-1,1])post(u+t*(w-.088)*.5,center(v,y),.133,.086,y-v,.179,ink)
    rail(u,y-.168,.129,w,.311,.163,ink)
    P(u-.21*w,v+1.259,.124,.177,.346,brass)
    P(u-.21*w,v+1.201,.136,.139,.124,copper)
    text(String(address),u,y-.182,.228,w-.349,.248,pale,1)
    if(rich){
       post(u+.26*w,v+1.06,.188,.031,.648,.065,foil)
       for(let j=0;j<3;j++)P(u-.21*w,v+1.318+j*.037,.138,.127,.013,ink)
    }
 }
 // A folded chromed sloping valance, with a real underside and shoes.
 function shade(l,r,y,drop,reach,paint,edge){
    const u=(l+r)*.5,w=r-l,depth=reach-.12,H=hypot(depth,drop)
    const tilt=-atan2(depth,drop)
    beam(u,y+drop*.5,reach-depth*.5,w,H,.047,paint,63,0,tilt)
    rail(u,y-.081,reach-.022,w,.204,.077,paint)
    P(u,y-.166,reach+.028,w-.021,.021,edge)
    if(rich)for(let x of [l+.052,r-.052]){
       k.rod(x,y-.027,.163,x,y-.035,reach-.012,.028,ink,5)
       k.rod(x,y+.447,.206,x,y-.104,reach-.105,.014,trim,4)
    }
 }
 function attic(){
    // A real joint between 381's two setback surveys and the adjacent
    // facade. The upper outline projects a centimetre past the lower one.
    if(num===381){
       const u=M-.027
       post(u,H+4.341,.153,.117,8.806,.184,limestone)
       P(u,H+4.328,.257,.026,8.781,sand)
       return
    }
    if(!raised)return
    const deco=num===385,step=H-roof,rows=f.floors-2,n=CityBays(f.type,W,f.seed,2)
    const pitch=W/n,body=deco?0x73614a:stoneTint,top=f.h
    // Cast transom panels keep to the window pitch encoded in the
    // original survey shell. Ornament stops short of the sash edge.
    rail(0,H+.112,.204,W-.061,.198,.291,body)
    rail(0,H+.223,.253,W-.048,.071,.363,stoneTint)
    for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*pitch,w=.617*pitch
       for(let row=1;row<(rich?min(5,rows):min(3,rows));row++){
         const y=H+row*step
         P(x,y-.095,.213,w,.802,body)
         P(x,y-.086,.224,w-.113,.681,deco?0x3d3933:0x948779)
         P(x,y-.084,.234,w-.203,.577,deco?0x77614a:limestone)
         if(!rich)continue
         if(deco){
           P(x,y-.077,.246,.292,.292,brass,0,0,.7854)
           P(x,y-.077,.259,.176,.176,0x5d4f41,0,0,.7854)
           P(x,y-.077,.273,.081,.081,pale,0,0,.7854)
           for(let t of [-1,1])P(x+t*w*.287,y-.084,.248,w*.146,.046,brass)
         }else{
           P(x,y-.065,.254,w-.284,.449,sand)
           P(x,y-.063,.267,w-.319,.364,stoneTint)
         }
       }
       if(!rich)continue
       if(!deco){
         rail(x,top-.474,.172,w+.127,.117,.321,limestone)
         for(let t of [-1,1])post(x+t*w*.424,top-.655,.216,.097,.27,.179,sand)
       }
    }
    if(!f.skipCrown)rail(0,top-.238,.249,W-.035,.131,.367,stoneTint)
 }
 function upper(){
    // The closely spaced stair windows, steel sash and paired arched
    // mezzanine cover only one storey. The setback grid starts above it.
    stone(0,bottom,H-.011,W-.015,stoneTint,num%8,.034)
    const pair=num===381||num===383,hotel=num===373,corner=num===385
    const n=fifth?(pair?2:corner?4:num===375?1:3):corner?9:7
    const pitch=(W-.39)/n,bar=hotel?0x655849:pair?0x493727:corner?0x634c3d:ink
    const y=roof+.16,Y=H-.16,step=Y-y
    const split=pair?.57*step:0,bay=pair?.345:.39
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*pitch,w=pitch-2*bay
       const t=pair?y+split:Y-.048
       lite(x,y,t,w,-1,31+j,.061)
       if(pair){
         const rise=Y-t-.114
         arch(x,t,w*.5,rise,.217,.147,limestone,.098,0x524737)
         if(rich){
           for(let i=1;i<8;i++){
              const a=i*PI/8
              line(x,t,x+.481*w*cos(a),t+.96*rise*sin(a),.134,.024,brass)
           }
         }
         beam(x,Y-.122,.213,.233,.396,.163,limestone,31)
       }
       for(let u of [x-w*.5,x+w*.5])post(u,center(y,t),.104,.084,t-y,.133,bar)
       const bars=num===375?5:hotel&&fifth?1:2
       for(let i=1;i<=bars;i++)post(x+(i/(bars+1)-.5)*w,center(y,t),.111,.054,t-y,.088,bar)
       rail(x,t-.05,.106,w,.089,.138,bar)
       if(!pair)rail(x,t-step*.278,.119,w,.069,.123,bar)
       if(rich){
         rail(x,y+.034,.127,w+.141,.113,.148,stoneTint)
         P(x,t-.096,.188,w,.028,foil)
       }
    }
    for(let i=0;i<=n;i++){
       const x=(i/n-.5)*(W-.383)
       if(pair&&(num===381?i===0:i===n))continue
       post(x,center(roof,H),.137,i===0||i===n?.346:.297,H-roof,.228,stoneTint)
       if(!rich)continue
       if(corner){
           P(x,center(roof,H),.269,.242,H-roof-.046,0x887763)
           for(let t of [-1,1])P(x+t*.072,center(roof,H),.282,.037,H-roof-.166,brass)
       }else if(num===377||hotel||pair){
           rail(x,Y-.062,.209,.425,.178,.243,limestone)
           P(x,Y-.298,.273,.134,.269,sand)
           for(let u of [-.057,.057])P(x+u,y+.39*step,.277,.026,step*.676,0x8c7e6d)
       }
    }
    rail(0,roof+.042,.203,W-.044,.124,.319,stoneTint)
    rail(0,H-.072,.187,W-.029,.129,.249,num===377?copper:stoneTint)
    if(rich&&num===375){
       P(0,y+.334,.195,W-1.4,.594,night)
       text('FIFTH  AVENUE',0,y+.341,.212,3.035,.398,milk,3)
    }
 }
 // Lightweight dimensional stock in front of the shared shop rooms. A
 // flat tray, seam and neck for each shirt, and individually lit letters.
 let jersey
 function stock(x,y,size,c,code,club=false){
    if(!jersey){
       const p=[-.362,.442,-.135,.497,0,.413,.135,.497,.362,.442,.494,.194,.343,.12,
               .279,.228,.293,-.5,-.293,-.5,-.279,.228,-.343,.12,-.494,.194]
       const xyz=[],idx=[],normals=[]
       for(let i=0;i<13;i++){
          const u=p[2*i]
          xyz.push(u,p[2*i+1],-.04*Math.abs(u))
          normals.push(u*.817,.097,1)
       }
       xyz.push(0,-.037,.04);normals.push(0,.057,1)
       for(let i=0;i<13;i++)idx.push(13,(i+1)%13,i)
       const t=k.T
       jersey=new t.BufferGeometry()
       jersey.setAttribute('position',new t.Float32BufferAttribute(xyz,3))
       jersey.setAttribute('normal',new t.Float32BufferAttribute(normals,3))
       jersey.setIndex(idx)
    }
    const pale=c===milk||c===0xddd6c8,print=pale?night:milk
    k.add(jersey,c,new k.T.Matrix4().makeScale(size,size,size).setPosition(x,y,.186))
    text(code,x,y+.128*size,.238,.452*size,.215*size,print,club?1:0)
    if(rich){
       P(x,y-.403*size,.227,.522*size,.023,print)
       for(let t of [-1,1])line(x,y+.401*size,x+t*size*.128,y+.487*size,.209,.022,print)
       if(club)text('NEW YORK',x,y-.096*size,.235,.404*size,.087,print)
    }
 }
 function pack(x,y,size,c){
   const h=.651*size,w=.49*size
   beam(x,y,.159,w,h,.125,c,31)
   P(x,y+.083,.231,.613*w,.127,0x2c2a29)
   P(x,y+.098,.238,.426*w,.024,foil)
   if(!rich)return
   for(let i of [-1,1]){
      P(x+i*w*.376,y,.233,.029,h-.04,0x554537)
      P(x+i*.111,y+.506*h,.129,.024,.185,foil)
      P(x+i*.32*w,y-.5*h,.151,.075,.089,ink)
   }
   rail(x,y+.5*h+.091,.131,.244,.05,.079,black)
 }
 function hangingSale(x,y,w,kind){
   rail(x,y,.187,w,.628,.054,kind===1?blue:scarlet)
   P(x,y+.011,.227,w-.064,.557,kind===1?blue:red)
   text(kind===0?'SUMMER SALE':kind===1?'NYC GIFTS':'LUGGAGE',x,y+.103,.238,w-.152,.273,milk)
   text(kind===1?'NEW YORK   CITY':'HALF PRICE',x,y-.13,.239,w-.189,.151,pale,1)
 }
 function retail(){
    const bucket=num===375,small=num===377,gift=num===381,luggage=num===379
    const cream=0xead4aa,paper=0xffefcb,bright=0xf2c86e,paint=bucket?night:small?scarlet:gift?blue:ink
    const left=-M+.132,right=M-.133
    const door=num===377?-.793:0
    const aisle=small?right-1.135:right
    const top=small?3.181:gift?3.403:bucket?3.777:3.479
    const sign=small?'NY SOUVENIRS':gift?'NYC GIFTS':bucket?'YANKEES CLUBHOUSE':luggage?'NEW YORK BAGS':'TESAK   PARIS'
    caseBay(left,aisle,bucket?33:small?25:gift?26:luggage?24:28,1,door,ink,top)
    if(small)officeDoor(aisle+.032,right,num)
    grain(-M+.019,left+.122,sand);grain(right-.122,M-.02,sand)
    for(let s of [-1,1]){
       const edge=(s<0?left:aisle)-s*.247
       post(edge,top*.5,.185,.197,top,.214,paint)
       P(edge,top*.488,.299,.045,top-.233,foil)
    }
    const mid=center(left,aisle),w=aisle-left
    const barH=luggage?.664:small?.774:gift?.913:bucket?.87:.989
    fascia(mid,w,top,top+barH,paint,bucket?0x373c4a:ink,.333)
    if(gift){
       const dx=w*.338
       for(let s of [-1,1]){
          post(mid+s*dx,top+.44,.367,.027,.785,.03,paper)
          text(s<0?'NYPD':'FDNY',mid+s*(dx+.477),top+.457,.388,.85,.338,milk)
       }
    }
    // In the navy shop the fluted jambs overlap the ends of the fascia.
    // Leave the end letters clear at an oblique sidewalk view as well.
    const lettering=bucket?W-1.609:w*(gift?.619:.938)
    text(sign,mid,top+barH*.516,.357,lettering,barH*.845,paper,bucket||!small&&!gift?1:0)
    if(small){
       P(mid,top-.256,.216,w-.117,.437,0xe7dbbc)
       text('NY T-SHIRTS  10.99',mid,top-.253,.244,w-.893,.404,scarlet,0)
    }
    if(bucket){
       corrugated(0,w-.242,top+barH,roof-.092,night,5)
       for(let s of [-1,1]){
         const u=s*(M-.45)
         post(u,2.283,.308,.328,4.471,.155,night)
         for(let n=0;n<3;n++)P(u+(n-1)*.098,2.27,.393,.019,4.344,foil)
         text('NY',u,.554,.409,.317,.163,pale,1)
       }
    }else if(gift||num===383){
       // The transom plates connect the matching arched second-storey
       // windows. Alternate bronze and wood stops under the common sill.
       const h=roof-.206-top-barH,w=W-.662,t=top+barH+.026
       lite(0,t,t+h,w,-1,5,.077)
       for(let i=0;i<=6;i++)post(w*(i/6-.5),t+.5*h,.15,.062,h,.114,copper)
       rail(0,roof-.116,.172,W-.033,.199,.266,limestone)
       if(rich)for(let i=0;i<13;i++)P((i/12-.5)*(w-.29),roof-.091,.319,.142,.089,copper)
    }else{
       const t=top+barH+.024,h=roof-t-.229
       if(luggage){
          // The dark plain aluminium cladding is distinct from its
          // neighbours. Keep one empty leasing panel along the rail.
          corrugated(0,w-.263,t,roof-.07,0x4b4c4e,7)
          P(-.672,t+.513*h,.146,3.533,h*.74,night)
          text('FULL FLOOR',-.672,t+.627*h,.158,3.296,.409,milk)
          text('AVAILABLE',-.672,t+.37*h,.158,3.168,.307,pale)
          P(1.753,t+h*.5,.15,1.114,h*.73,0xede6d4)
          text('379',1.75,t+h*.502,.17,1.023,.523,ink,1)
       }else{
          lite(0,t,t+h,W-.697,-1,4,.065)
          for(let i=-2;i<=2;i++)post(i*(W-.663)*.24,t+h*.5,.124,.062,h,.124,black)
          rail(0,roof-.143,.22,W-.031,.191,.293,limestone)
          for(let t of [-1,1]){
            const x=t*(M-.511)
            post(x,4.712,.192,.253,1.438,.291,sand)
            rail(x,5.166,.279,.398,.171,.247,limestone)
          }
       }
    }
    for(let s of [-1,1]){
       const l=s<0?left+.426:door+1.029,r=s<0?door-1.029:aisle-.426
       const u=center(l,r),v=r-l,lo=grade(u),width=min(1.99,v-.1)
       if(width<.44)continue
       rail(u,lo+.423,.18,v-.026,.247,.186,paint)
       rail(u,lo+.557,.177,v-.019,.058,.187,foil)
       if(luggage||num===383){
          if(luggage)hangingSale(u,lo+2.432,width,0)
          else if(s>0)card(31,u,lo+1.98,.734,.936)
          const styles=luggage?[0x763938,0x395254,0x946b3a]:[0x3d302d,0x95523a,0x415053]
          pack(u-.302,lo+.984,1.094,styles[0]);pack(u+.313,lo+.922,.818,styles[1])
          if(rich)pack(u+.28,lo+1.582,.823,styles[2])
          if(!luggage&&s<0){
             P(u,lo+2.382,.226,width,.632,0xe2d3af)
             text('LEATHER GOODS',u,lo+2.389,.239,width-.143,.251,ink,1)
          }
       }else{
          const jerseys=bucket?[milk,0x263e63]:gift?[0xad292d,milk]:[0xddd6c8,night]
          stock(u-.318,lo+1.325,.718,jerseys[0],bucket?'99':'NYC',bucket)
          stock(u+.342,lo+1.224,.647,jerseys[1],'NY',bucket)
          if(rich){
             rail(u,lo+1.762,.193,v-.017,.033,.091,0x8f8a82)
             const count=width>1.4?5:3
             for(let j=0;j<count;j++){
                const x=u+(j-(count-1)*.5)*width/count
                P(x,lo+1.891,.184,.194,.153,j%2?scarlet:night)
                P(x+.018,lo+1.817,.207,.25,.026,j%2?cream:foil)
                text('NY',x,lo+1.878,.212,.154,.083,milk,1)
             }
          }
          if(gift){
            const t=s>0?'T-SHIRTS 10.99':'HATS 5.99'
            P(u,lo+2.616,.247,width,.369,red)
            text(t,u,lo+2.614,.269,width-.084,.283,milk)
          }else if(bucket){
            text('NEW YORK',u,lo+2.929,.173,width-.068,.317,milk,1)
            P(u,lo+2.717,.176,width*.723,.021,brass)
          }
       }
    }
 }
 function hotel(){
   const bronze=0x535146,left=-M+.126,right=M-.116
   const a=fifth?left+1.872:left,b=fifth?right:left+12.244
   const t=3.874+grade(0),p=(a+b)*.5,w=b-a
   caseBay(a,b,9,0,fifth?p+.053:null,black,t)
   fascia(p,w,t,t+.709,0x193b2e,bronze,.344)
   text('STARBUCKS COFFEE',p,t+.351,.359,min(5.932,w-.067),.608,0xfcf7e6,0)
   const lo=t+.71,h=roof-lo-.12
   lite(p,lo,lo+h,w-.036,-1,4,.119)
   const n=fifth?3:6
   for(let i=0;i<=n;i++)post(a+.057+i*(w-.114)/n,lo+h*.5,.185,.091,h,.142,trim)
   rail(p,roof-.089,.211,w-.014,.177,.342,limestone)
   for(let u of [a+.161,b-.161])post(u,t*.5,.221,.237,t+.081,.236,bronze)
   rail(p,t-.457,.191,w-.245,.075,.179,bronze)
   function roundel(x,y){
      // Enamel café medallion with an original cup and steam motif.
      const rod=(z,r,c)=>k.rod(x,y,z,x,y,z+.034,r,c,rich?16:10)
      rod(.261,.357,milk);rod(.307,.316,0x116449)
      P(x,y-.034,.355,.278,.199,milk)
      P(x,y-.176,.355,.319,.027,milk)
      for(let i of [-1,0,1])line(x+i*.068-.019,y+.076,x+i*.068+.012,y+.186,.36,.015,milk)
      if(rich)arch(x+.126,y-.056,.066,.076,.368,.021,milk,.002)
   }
   if(fifth){
      const u=center(left,a)
      officeDoor(left,a-.022,373,t-.264)
      post(left+.081,roof*.5,.122,.135,roof,.164,black)
      rail(u,center(t-.263,roof-.122),.14,a-left-.087,roof-t+.132,.175,0x282d2e)
      text('U  HOTEL',u,t+.21,.253,a-left-.216,.314,milk,3)
      text('FIFTH  AVENUE',u,t-.059,.253,a-left-.294,.125,pale,3)
      text('373',u,roof-.491,.264,a-left-.408,.771,milk,2)
      roundel(p+1.758,2.788)
      card(0,p-1.657,1.523,.719,.931,.268)
      rail(p-1.651,.421,.174,1.018,.316,.193,copper)
   }else{
      for(let i=1;i<4;i++){
         const x=a+i*w*.25
         post(x,t*.5,.189,.079,t,.181,bronze)
         if(rich)P(x+.024,t*.5,.288,.021,t-.184,foil)
      }
      for(let i of [0,3])roundel(a+(i+.5)*w*.25,2.763)
      card(2,p-1.614,1.725,.639,.817,.167)
      card(24,p+1.407,1.512,.719,.911,.171)
      // The glazed corner steps into a light stone service frontage.
      const sink=b+8.872
      for(let i=0;i<3;i++){
         const l=b+i*2.957,r=l+2.948
         caseBay(l+.146,r-.141,i===2?6:37,i+1,i===2?center(l,r):null,bronze,3.213)
         grain(l+.012,l+.247,stoneTint)
         const x=(l+r)*.5
         rail(x,3.39,.201,r-l-.041,.331,.261,bronze)
         lite(x,3.571,roof-.336,r-l-.327,-1,7+i,.072)
         post(x,center(3.57,roof-.337),.104,.056,roof-3.907,.147,black)
         if(i===2)text('U  HOTEL',x,3.393,.349,1.792,.262,milk,3)
      }
      grain(sink,sink+.319,stoneTint)
      corrugated(center(sink,right),right-sink-.433,grade(M),3.417,0x413e39,26)
      rail(center(sink,right),3.46,.11,right-sink-.201,.227,.145,ink)
      P(center(sink,right),1.732,.117,.78,.268,milk)
      text('SERVICE',center(sink,right),1.732,.139,.719,.143,ink,3)
      grain(right-.191,right+.013,stoneTint)
   }
 }
 function chain(l,r,door,n,side){
   const h=3.093+grade(center(l,r)),w=(r-l)/n
   for(let j=0;j<n;j++){
      const x=l+(j+.5)*w,a=door&&j===0
      caseBay(x-w*.5,x+w*.5,4,j,a?x:null,black,h)
      if(j){
         post(x-w*.5,center(bottom,h),.206,.149,h-bottom,.201,0x484245)
         if(rich)P(x-w*.5-.038,h*.5,.318,.024,h-.032,foil)
      }
      if(!a){
         const lo=grade(x)
         rail(x,lo+.272,.208,w-.182,.416,.206,blue)
         if(j%2===0){
            card(28,x,lo+1.523,.832,1.127,.184)
            if(rich)text('WELLNESS',x,lo+2.533,.211,w-.987,.195,milk,3)
         }else{
            P(x,lo+1.696,.134,min(1.653,w-.49),.583,0x1b507d)
            text('VITAMINS',x,lo+1.817,.148,1.401,.242,pale)
            text('HEALTH / BEAUTY',x,lo+1.585,.148,1.417,.144,milk,3)
         }
      }
      if(rich){
         const d=grade(x)+.621
         for(let i=0;i<5&&!a;i++){
            const u=x+(i-2)*.278,y=d+(i%2?.032:0)
            P(u,y,.152,.151,.241,i%2?0xa08a3a:0x36553e)
            P(u,y+.112,.171,.123,.058,foil)
            P(u,y-.013,.179,.161,.082,i%2?0xd39e3f:milk)
         }
      }
      lite(x,h+.812,roof-.439,w-.216,-1,29+j,.074)
      post(x,h+.812+(roof-h-1.251)*.5,.149,.057,roof-h-1.251,.157,black)
   }
   const mid=center(l,r)
   shade(l+.026,r-.026,h,.526,1.042,0x1f497d,0xc9d0bc)
   fascia(mid,r-l,h+.513,h+.879,0x17293d,brass,.269)
   for(let j=0;j<(side?2:1);j++){
      const u=side?l+(j+.5)*(r-l)*.5:mid
      text('THE VITAMIN SHOPPE',u,h+.695,.297,min(5.571,r-l-.137),.297,milk,0)
      text('THE VITAMIN SHOPPE',u,h-.067,1.077,min(4.661,r-l-.329),.142,0xf5edd9,3)
   }
 }
 function entrance385(a,b){
    const x=center(a,b),w=b-a,y=grade(x),H=y+3.196
    const brown=0x50341f
    caseBay(a+.14,b-.14,-2,14,x,black,H)
    for(let u of [a+.243,b-.243]){
       post(u,center(bottom,H+.22),.159,.439,H+.22-bottom,.23,black)
       post(u,H*.5,.306,.097,H,.092,brass)
       post(u,H*.5,.329,.029,H,.071,pale)
       if(rich)for(let j=0;j<8;j++){
          const y0=y+.292+j*.337
          line(u-.134,y0,u-.017,y0+.142,.306,.026,brass)
          line(u-.017,y0+.142,u-.142,y0+.276,.306,.026,brass)
       }
    }
    fascia(x,w,H-.049,H+.851,brass,brown,.314)
    P(x,H+.391,.337,w-.216,.531,brown)
    P(x,H+.399,.351,w-.493,.481,pale)
    text('385 FIFTH AVENUE',x,H+.396,.376,w-.527,.406,brown,1)
    const L=H+.851,Y=roof-.356
    corrugated(x,w-.192,L,Y,ink,8)
    arch(x,L+.116,w*.381,Y-L-.284,.327,.084,brass,.1,black)
    const n=rich?15:7
    for(let j=0;j<n;j++){
       const t=PI*(j+.5)/n
       line(x+.181*cos(t),L+.136,x+w*.357*cos(t),L+.117+(Y-L-.414)*sin(t),.282,.021,brass)
    }
    for(let sign of [-1,1])for(let j=0;j<3;j++){
       const u=x+sign*(w*.5-.212-j*.116)
       line(u,H+.629,u+sign*.116,H+.953,.362,.029,pale)
    }
 }
 function dillons(l,r){
    const green=0x17362f,berry=0x571d24,shade=0x1e332d
    const t=3.036+grade(center(l,r)),w=r-l,u=center(l,r)
    const bays=[l,l+w*.389,l+w*.612,r]
    for(let i=0;i<3;i++){
       const a=bays[i],b=bays[i+1],x=center(a,b)
       caseBay(a,b,42,61+i,i===1?x:null,green,t)
       if(i===1)continue
       const g=grade(x)
       rail(x,g+.425,.161,b-a-.088,.776,.189,green)
       rail(x,g+.846,.262,b-a-.117,.085,.171,brass)
       rail(x,t-.439,.174,b-a-.123,.076,.136,green)
       for(let j=0;j<4;j++){
          const v=a+(j+.5)*(b-a)/4
          P(v,g+.427,.262,(b-a)*.25-.102,.571,0x112620)
          if(rich)P(v,g+.423,.278,(b-a)*.25-.155,.506,0x1c3c31)
       }
       text(i===0?"DILLON'S":'PUBLIC HOUSE',x,g+2.11,.172,b-a-.541,.299,pale,1)
       if(rich){
          card(i===0?25:20,x+(i===0?.72:-.72),g+1.432,.449,.622,.186)
          for(let s of [-1,1])post(x+s*(b-a)*.175,center(t-.414,t),.132,.053,.417,.114,green)
       }
    }
    for(let a of bays){
       post(a,t*.5,.221,.205,t,.245,green)
       rail(a,.427,.238,.281,.754,.249,shade)
       P(a,t*.526,.355,.058,t-.371,0x54705a)
       rail(a,t-.112,.245,.298,.174,.294,brass)
    }
    fascia(u,w+.169,t,t+.734,green,0x534129,.372)
    P(u,t+.369,.398,w-.325,.473,shade)
    text("PETER DILLON'S",u,t+.383,.419,min(5.591,w-.719),.493,0xf4c769,1)
    for(let i of [-1,1]){
       const x=u+i*(w*.5-.493)
       line(x-.082,t+.416,x+.082,t+.416,.427,.035,brass)
       line(x,t+.342,x,t+.498,.427,.034,brass)
    }
    const h=t+.744,Y=roof-.278
    lite(u,h,Y,w-.268,-1,49,.087)
    for(let j=1;j<8;j++)post(l+w*j/8,center(h,Y),.153,.079,Y-h,.143,green)
    rail(u,h+.131,.362,w+.341,.187,.567,green)
    for(let j=0;j<4;j++){
       const x=l+w*(j+.5)*.25
       k.rod(x,h+.225,.352,x,h+.584,.821,.039,black,6)
       beam(x,h+.518,.843,.393,.111,.24,black,31)
       P(x,h+.461,.978,.314,.058,pale)
    }
    if(!rich)return
    // Two slim drooping tricolours, well above head height.
    for(let side of [-1,1]){
       const x=u+side*w*.382
       k.rod(x,h+.263,.217,x,h+1.739,1.457,.034,copper,6)
       let px=x,pz=1.422
       for(let j=0;j<6;j++){
          const a=1.313+.381*sin(j*1.631),dx=.18*cos(a),dz=.18*sin(a)
          const col=(side<0?[0xe48437,0xe5e3da,0x008252]:[berry,milk,blue])[floor(j/2)]
          beam(px+.5*dx,h+1.087-j*.108,pz-.5*dz,.186,.994,.021,col,48,a)
          px+=dx;pz-=dz
       }
    }
 }
 function north(){
    const l=-M+.148,r=M-.158
    if(fifth){
       const edge=l+W*.586
       chain(l,edge,true,2,false)
       grain(edge-.063,edge+.314,stoneTint)
       // The optical tenant shares its Art Deco casing with the corner.
       // Keep the separately glazed outer door and a sunglass card.
       const a=edge+.312,x=center(a,r)
       caseBay(a,r,36,11,x-.231,black,3.487)
       fascia(x,r-a,3.484,4.424,black,0x62594f,.344)
       text("COHEN'S",x,4.077,.362,r-a-.271,.572)
       text('FASHION OPTICAL',x,3.702,.362,r-a-.718,.241,milk,3)
       card(29,r-.943,1.673,.744,1.12,.243)
       if(rich)for(let i=0;i<4;i++){
          const u=a+.895,y=.688+i*.349
          rail(u,y,.184,1.221,.032,.137,foil)
          for(let v of [-1,1]){
             P(u+.133*v,y+.112,.206,.226,.119,0x121924)
             P(u+.133*v,y+.144,.217,.193,.041,0x435361)
          }
          P(u,y+.13,.214,.052,.02,brass)
       }
       lite(x,4.463,roof-.414,r-a-.155,-1,12,.081)
       for(let t of [-1,1])post(x+t*(r-a)*.236,center(4.45,roof-.408),.124,.091,roof-4.844,.165,ink)
       grain(r-.167,r+.111,stoneTint)
    }else{
       const a=l+5.118,b=a+4.295,c=b+10.291
       corrugated(center(l,a),a-l-.437,grade(l),3.543,0x444746,27)
       rail(center(l,a),3.754,.163,a-l,.39,.196,black)
       lite(center(l,a),3.96,roof-.33,a-l-.569,-1,8,.093)
       grain(l,l+.255);grain(a-.115,a+.121)
       entrance385(a+.117,b-.146)
       dillons(b+.121,c-.154)
       grain(b-.051,b+.054);grain(c-.103,c+.226)
       chain(c+.217,r,false,4,true)
    }
    const x=fifth?l:r
    grain(x-.139,x+.13,stoneTint)
    rail(0,roof-.167,.164,W-.031,.316,.319,0x655442)
    if(rich)for(let i=0;i<round(W/.562);i++){
       const u=((i+.5)/round(W/.562)-.5)*W
       P(u,roof-.189,.336,.191,.142,brass,0,0,.789)
    }
 }
 const raised=num===375||num===383||num===385
 if(f.floors>2){
    const rest={...f,ground:H,floors:f.floors-1,storey:(f.storey||0)+1}
    if(raised)k.group(0,H,0,0,()=>CityOffices(k,{...rest,h:f.h-H,ground:0,base:f.base+H,upperOnly:true}))
    else CityOffices(k,rest)
 }
 k.front(f,()=>{
    const glass=()=>{if(num===373)hotel();else if(num===385)north();else retail();flush()}
    if(k.phases)k.phases(attic,upper,glass)
    else{attic();upper();glass()}
 })
 return true
}
function bryantFront(k,f,near){
 if(near&&f.z< -4610&&f.z> -4637&&f.x> -372&&f.x< -302&&club52(k,f))return true
 if(near&&alvinNumbers[f.id]&&alvinRow(k,f,alvinNumbers[f.id]))return true
 if((+f.id===1016004||+f.id===1016046)&&window.CityShops?.hall&&librarySouth(k,f,near))return true
 if((+f.id===1083859||+f.id===1077284)&&window.CityShops?.hall&&rockReservations(k,f,near))return true
 if(+f.id===1083268&&window.CityShops?.terminal?.(k,f,near))return true
 if((+f.id===1015226||+f.id===1080606)&&window.HeraldNorth?.front(k,f,near)){
   // Preserve the shared 1350 office grid above the 35th Street shops.
   // At 1333 the next setback has a separate upper-only survey face.
   if(+f.id===1080606){
     dress(k,f,near)
     if(near)window.CityOffices(k,f)
   }
   return true
 }
 if(window.Theatre42?.front(k,f,near))return true
 if(window.DuffyNorth?.front(k,f,near))return true
 if(window.East52Madison?.front(k,f,near))return true
 const id=+f.id
 if(f.room||!southRows.has(id))return false
 if(id===1080745||id===1080744&&f.z< -3628)return true
 const north=cos(f.ry)<-.984,west=sin(f.ry)<-.922
 if(id===1016047&&f.upperOnly&&north&&f.z< -3637&&f.w>30&&f.base<27)return true
 if(f.upperOnly||(!north&&!((id===1016047||id===1017602)&&west))||f.w<5.6)return false
 if(id===1080744||id===1017602&&f.z> -3622)return false
 fortyStore(k,f,near)
 return true
}
function after(k,lots,near,lod){
 const far=lod===2,B=k.box,P=k.plane,rich=near&&!k.eco
 for(const lot of lots){
   const {id,h,base,year,type}=lot
   if(+id===1017602){circulatingRoof(k,lot,lod);continue}
   if(+id===1080745||+id===1080744){radiator(k,lot,near,lod);continue}
   if(h<31)continue
   const press=id==='1024926',spire=id==='1076177',carnegie=id==='1084455'
   const navarre=seventh.has(id),slab=whiteSlabs.has(id),time=id==='1022709'
   const bands=redBands.has(id),hero=press||spire||bands||navarre||slab||time
   if(!hero&&(far||h<62||!lot.roof))continue
   if(!hero){
     // Place profiles only on a handful of long upper terrace edges,
     // away from curb canopies, adjacent towers and rooftop equipment.
     if(!near&&h<99)continue
     const frame=lot.roof,cap=base+h
     const tone=type===7||year>1955?slate:year>1926?limestone:0x896950
     for(let j=0;j<frame.length;j++){
       const [x,z]=frame[j],[u,v]=frame[(j+1)%frame.length],w=hypot(u-x,v-z)
       if(w<13)continue
       const angle=atan2(z-v,u-x)
       B((x+u)*.5,cap-.448,(z+v)*.5,w-.09,.218,.387,tone,angle)
       if(rich&&h>78&&year<1941){
         // Sloped coping on the upstands keeps their underside clear of
         // the office crown return, including at tall setback edges.
         for(let t of [.069,.931])B(x+(u-x)*t,cap+.042,z+(v-z)*t,.563,1.57,.619,tone,angle,.044)
       }
     }
     continue
   }
   const row=k.cityRows.get(id),steps=row[16]
   if(!steps?.length)continue
   if(spire){
     // The last surveyed octagon is the drum at 241.6 m. Finish the
     // missing upper 6.5 m with a ribbed curved cap on its actual centre.
     const top=steps.reduce((a,b)=>b[0]>a[0]?b:a)[1]
     let x=0,z=0
     for(let i=0;i<top.length;i+=2){x+=top[i];z+=top[i+1]}
     x*=.02/top.length;z*=.02/top.length
     const y=base+h
     k.sphere(x,y-.11,z,7.502,6.414,7.502,0x486b6d)
     k.rod(x,y+5.979,z,x,y+6.511,z,1.284,0x9c9d8c,12)
     if(!far)for(let j=0;j<16;j++){
       const a=tau*(j+.5)/16+.062,c=cos(a),s=sin(a)
       let u=x+7.619*c,v=z+7.619*s,level=y
       for(let i=1;i<=5;i++){
          const t=i*.283,rad=7.619*cos(t)
          const X=x+rad*c,Z=z+rad*s,Y=y+6.473*sin(t)
          k.rod(u,level,v,X,Y,Z,.078,0xc6c1a4,5)
          u=X;v=Z;level=Y
       }
     }
   }
   for(let j=0;j<steps.length;j++){
     const [top,raw,,bottom]=steps[j]
     const low=(bottom||0)*.01,high=top*.01
     // On the first stage the survey envelope may be a few cm inside
     // the base contour. The latter is what the common wall skin uses.
     const a=low?raw:row[10],rise=high-low
     if(!press&&!spire&&!low||rise<.85)continue
     if(far&&!press&&!spire&&high<h-19)continue
     for(let i=0;i<a.length;i+=2){
       const u=(i+2)%a.length,x=a[i]*.01,z=a[i+1]*.01
       const dx=a[u]*.01-x,dz=a[u+1]*.01-z,w=hypot(dx,dz)
       if(w<(spire?3.91:press?5.83:7.97))continue
       if(!low&&(row[11][i/2]<0||spire))continue
       const ry=atan2(-dz,dx),mx=x+dx*.5,mz=z+dz*.5
       k.group(mx,base+low,mz,ry,()=>{
         const m=w*.5
         if(press){
           const ledge=high>139.5,sky=high>146
           const turq=high>125?0x629e9c:high>80?0x518e8f:0x337e86
           B(0,rise-.239,.092,w-.034,.529,.414,turq)
           if(sky){
             B(0,rise*.5,.172,w-.056,rise-.078,.238,0x326666)
             if(w>18){
               if(!far)atlas(k)(id,0,rise*.52,.369,w-.9,4.36)
               for(let y of [.683,rise-.653])B(0,y,.279,w-.082,.232,.487,0x8cb9ad)
               for(let s of S)B(s*(m-.419),rise*.5,.327,.436,rise-.791,.594,0x477e7b)
             }
             return
           }
           const y=low?.034:6.57,n=clamp(round((rise-y)/4.31),1,26)
           if(rise<=y+1)return
           const d=(rise-y)/n
           for(let a=0;a<n;a++){
             const sy=y+(a+.15)*d
             P(0,sy,low?.194:.573,w-.05,.287*d,turq)
             if(far)continue
             B(0,sy+d*.154,low?.161:.329,w-.072,.129,low?.371:.721,0x7ab0aa)
             B(0,sy-d*.138,low?.133:.341,w-.073,.07,low?.271:.649,0x22444b)
             if(near&&w>20&&a%2===0){
               const count=clamp(round(w/5.661),2,9)
               for(let j=0;j<count;j++)atlas(k)('band6',(j+.5)*w/count-m,sy,low?.211:.588,w/count-.041,.445)
             }
           }
           if(!far){
              const count=clamp(round(w/5.56),1,9)
              for(let j=0;j<=count;j++)B((w-.372)*(j/count-.5),(rise+y)*.5,.106,.277,rise-y-.048,.141,ledge?ivory:turq)
           }
         }else if(spire){
           if(high>229.5){
             const bars=max(3,round(w/.852))
             B(0,rise-.168,.215,w-.12,.348,.519,0x58837b)
             if(low>228)P(0,rise*.5,.077,w-.052,rise-.045,0x477a76)
             if(!far||low>228)for(let i=0;i<bars;i++){
               const X=(i+.5)*w/bars-m
               B(X,rise*.5,.132,.099,rise-.061,.243,0xb9b69e)
             }
           }else if(!far&&rise>9){
              for(let s of S)B(s*(m-.171),rise*.5,.094,.315,rise-.022,.321,0xd1c3ad)
              B(0,rise-.303,.104,w-.031,.514,.339,0xb69c85)
           }
         }else if(slab||time){
           if(high>h-10.63){
             B(0,rise-.48,.093,w-.029,.794,.384,time?iron:ivory)
             if(rise>1.89)B(0,rise-1.018,.107,w-.053,.193,.243,shadow)
           }
           if(rise<7.93||w<13||far&&rise<68)return
           // The X/Y/Z towers are fine limestone blades flanking darker
           // ribbons of reflective glass. TIME uses dark aluminium instead.
           const n=round(w/(time?1.56:1.529)),d=w/n
           const col=time?0x414c50:id==='1022678'?0xbab6aa:id==='1022693'?0xc4beb1:0xcfcabf
           for(let i=0;i<n;i++){
             const x=d*(i+.5)-m
             if(!near)P(x,rise*.5,.209,time?.18:.607,rise-.017,col)
             else B(x,rise*.5,.086,time?.16:.551,rise-.024,.412,col)
           }
           if(!far&&rise>30)for(let s of S)B(s*(m-.352),rise*.5,.166,.687,rise-.031,.288,col)
         }else if(bands){
           const last=high>h-8
           const trim=carnegie?0x7e4131:0x87514d
           if(!far){
             const n=round(w/(carnegie?3.2:4.36))
             for(let j=0;j<=n;j++)B((w-.458)*(j/n-.5),rise*.5,.119,
                carnegie?.41:.373,rise-.02,.336,trim)
             const cnt=round(rise/(carnegie?3.637:4.069))
             for(let j=1;j<cnt;j++){
               const y=j*rise/cnt
               P(0,y,.312,w-.075,.694,trim)
               if(j%4===0)B(0,y+.31,.205,w-.072,.123,.251,carnegie?ivory:0xc0a79a)
             }
           }
           if(last){
             B(0,rise-.29,.306,w-.064,.681,1.201,carnegie?iron:trim)
             if(carnegie&&high>h-.05){
                B(0,rise-1.66,.116,w-.093,2.13,.469,0x342d2c)
                B(0,rise+.189,.966,w+.82,.283,1.84,iron)
                const count=ceil(w/1.969)
                for(let j=0;j<=count;j++){
                   const x=(w-.361)*(j/count-.5)
                   B(x,rise-.742,.826,.148,.242,2.388,iron,.0,-.881)
                   if(!far)B(x,rise-1.46,.659,.12,2.476,.129,bronze)
                }
             }
           }
         }else if(navarre){
           const trim=id==='1014460'?0xcab99c:0xb6a087
           B(0,rise-.259,.134,w-.045,.384,.449,trim)
           if(rise<4.69)return
           const count=clamp(round(w/4.821),2,9)
           for(let j=0;j<=count;j++){
             const x=(w-.494)*(j/count-.5)
             if(far&&j&&j<count)continue
             B(x,rise*.5,.177,.349,rise-.043,.314,trim)
             if(!far)B(x,rise*.5,.36,.081,rise-.094,.082,0x806346)
             if(high>h-15)B(x,rise-.449,.187,.511,1.497,.535,trim)
           }
         }
       })
     }
   }
 }
}
// Kiosks belong to the 42nd Street plaza. The three upper-terrace
// footprints are modeled alongside the library, grille and café.
// Five and Seven Times Square own their entire 42nd Street parcels.
// The Art Deco arch at 6 East 57th spans the final two lots.
// The EDITION tower and 47th Street walk-in have their own survey in duffy.js.
// Carnegie Hall and both annexes use the measured public performance rooms.
const reserved=new Set([1023449,1090962,1090172,1091074,1091076,1089784,1090168,1090169,1024656,1086069,1035791,1035790,1083718,1085493,1035744,1081153,1081154,1035745,1035746,1035764])
// The east side of Times Square has its own display boards and rooms.
// Keep the survey row in packs where a particular frontage isn't loaded.
for(const name of ['broadway1540','millerBroadway','havanaCentral','lyceumBroadway']){
 for(const id of window.Landmarks?.[name]?.bins||[])reserved.add(+id)
}
const gracePavilion=new Set(['1089022'])
const parkNewsstand=new Set(['1090963',...(window.Landmarks?.bryantCourt?.bins||[]),
  ...(window.Landmarks?.bushTower?.bins||[]),...(window.Landmarks?.marshCourt?.bins||[]),
   ...(window.Landmarks?.newsCourt?.bins||[]),...(window.Landmarks?.durst1133?.bins||[]),
   ...(window.Landmarks?.durst1155?.bins||[]),...(window.Landmarks?.americasTower?.bins||[]),
   ...(window.Landmarks?.sixth1185?.bins||[]),...(window.Landmarks?.plaza1221?.bins||[]),
   ...(window.Landmarks?.simon1230?.bins||[])])
const parkAndGrace=new Set([...gracePavilion,...parkNewsstand])
const opts={ids:window.CityRowIds?.garment?.filter(id=>!reserved.has(+id)),prefix:'garmentWest',label:'Midtown · Fashion District',
 // The Grace Plaza pavilion and the Bryant Park newsstand have
 // dedicated detail. Exclude after grouping to preserve survey IDs.
 get excludeBins(){
   const grace=window.Landmarks?.gracePlaza
   const kiosk=window.Landmarks?.fortySecond?.bins.includes('1090963')
   const prior=kiosk?(grace?parkAndGrace:parkNewsstand):grace?gracePavilion:null
   const reservedFifth=window.FifthLibrary?.exclude?.(prior)??prior
   return window.Midriver?.exclude(reservedFifth)??reservedFifth
 },
 // Prepare artwork only for the blocks which display it. The 40th
 // Street shop windows and bands share their chips with the upper walls.
 phasePrepare(k,near,list,fronts){
   const bands=near&&fronts?.some(f=>!f.upperOnly&&f.type!==6&&f.type!==7&&f.w>3.4&&f.h-f.ground>.82)
   if(bands||list.some(o=>o.id==='1024926'||near&&(theatres[o.id]||o.id==='1024741')))atlas(k,true)
   if(!k.shared.bryantSouthArt&&list.some(o=>southRows.has(+o.id)))southKit(k,true)
   if(near&&!k.shared.fifthCases&&list.some(o=>+o.id===1016004))fifthCases(k,true)
   window.Theatre42?.prepare(k,near,list)
   window.DuffyNorth?.prepare(k,near,list)
   window.HeraldNorth?.prepare(k,list)
 },
 phaseMid:list=>!!window.East52Madison?.district(list)||!!window.Theatre42?.district?.(list)||!!window.DuffyNorth?.district(list)||!!window.HeraldNorth?.district(list)||list.some(o=>southRows.has(+o.id)||o.id==='1024926'||+o.id===1083268||+o.id===1083859||+o.id===1077284||+o.id===1016004||+o.id===1016046),
 access(k,b,site){
   window.Theatre42?.access?.(k,b,site)
   window.DuffyNorth?.access?.(k,b,site)
 },
 // Keep the measured survey and the distance tier on the same stone.
 // The LPC designation records white brick above the Brill Building’s third floor.
 palette:bin=>+bin===1024793||+bin===1016004?18:(+bin===1024904||+bin===1036055)?window.CityEnvelopes?.get(+bin)?.[1]:undefined,
 nearRange:k=>k.eco?46:69,midRange:k=>k.eco?189:269,portal,enter,dress,after,custom:bryantFront,dedicatedRoof:new Set([1080745,1017602,1024946])}
if(opts.ids?.length){
 if(window.CitySurvey)window.CitySurvey.register(opts)
 else (window.registerSurveys??=[]).push(opts)
}
})()
