// Fuller Building, Block 851 Lot 1. Elevation conventions and sources in research/flatiron.md.
// Additional visual references for the unscaffolded composite, all geometry
// and graphics drawn here. Entrance hall and elevator-bank layout after
// https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20201020/175-Fifth-Avenue.pdf#page=15
// https://cubitts.com/blogs/journal/new-york-in-the-frame
// https://michaelminn.net/newyork/areas/downtown/flatiron-building/2008-02-14_12-20-46.jpg
// https://newyorkyimby.com/wp-content/uploads/2021/03/image00005-3.jpeg
// https://www.rokkorfiles.com/photos/AR%20Flatiron%20detail.jpg
// https://cdn.viewing.nyc/assets/media/3a9c75f0f98a760745dfd8cd218fa7e4/elements/dfd52cfb5b833f24fc51b257362b0708/582f541d-f4b4-4b6e-b660-92251d18b374.jpg
;(()=>{
const PI=Math.PI,tau=PI*2,{sin,cos}=Math
const storeys=[0,5.57,10.38,14.94,19.33,23.10,26.87,30.64,34.41,38.18,41.95,45.72,49.49,53.26,57.03,60.80,64.87,69.26,73.62,78.22,82.51,86.87]
const cache=new WeakMap()
// In the rectified city plan each rounded corner is a circle. Construct all three
// common tangents, so each offset cornice meets the next arc at exactly the same point.
function outline(corners,seed){
 const line=corners.map(([x,z,r],i)=>{
   const [X,Z,R]=corners[(i+1)%corners.length]
   let a=seed[i],dx=X-x,dz=Z-z
   for(let j=0;j<4;j++)a-=(dx*sin(a)+dz*cos(a)+R-r)/(dx*cos(a)-dz*sin(a))
   return {x:x+r*sin(a),z:z+r*cos(a),a,len:dx*cos(a)-dz*sin(a)}
 })
 return line.flatMap((side,i)=>{
   const [x,z,r]=corners[(i+1)%corners.length]
   let stop=line[(i+1)%line.length].a;if(stop<side.a)stop+=tau
   return [side,{x,z,r,a:side.a,len:r*(stop-side.a)}]
 })
}
const plan=outline([[-11.22,27.68,3.19],[11.22,27.78,3.19],[-10.59,-20.66,3.75]],[0,1.97,4.71])
const pavilionPlan=outline([[-12.74,-21.82,.48],[-9.23,-22.70,.48],[-12.54,-30.14,.86]],[.25,1.97,4.68])
const pos=(edge,u,y,d=0)=>{
 const {x,z,a,r}=edge
 if(!r)return [x+u*cos(a)+d*sin(a),y,z-u*sin(a)+d*cos(a)]
 const yaw=a+u/r
 return [x+(r+d)*sin(yaw),y,z+(r+d)*cos(yaw)]
}
const yaw=(s,u)=>s.a+(s.r?u/s.r:0)
// Lobby datum. The 1985 plan joins the two street doors in a straight
// run with the lift bank branching toward 22nd Street. The tangent faces
// are oblique, so each jamb intersects the vault at its own chainage.
const [ax,,az]=pos(plan[4],plan[4].len/2,0)
const [bx,,bz]=pos(plan[2],plan[2].len/2,0)
const H=Math.atan2(ax-bx,az-bz),C=cos(H),S=sin(H)
const length=Math.hypot(ax-bx,az-bz)
const startSlope=Math.tan(plan[4].a-H),stopSlope=Math.tan(plan[2].a-H)
const entryT=q=>q*startSlope,exitT=q=>length+q*stopSlope
const floorY=.074
const lateral=(x,z)=>C*(x-ax)-S*(z-az)
const along=(x,z)=>-S*(x-ax)-C*(z-az)
const doors=[4,2].map(i=>{
   const s=plan[i],[x,,z]=pos(s,s.len/2,0)
   return [x,z,cos(s.a),sin(s.a)]
})
function perimeter(edges,d){
   const poly=[]
   for(let s of edges){
     const n=s.r?Math.ceil(s.len/.51):1
     for(let j=0;j<n;j++){
       const [x,,z]=pos(s,j*s.len/n,0,d)
       poly.push([x,z])
     }
   }
   return poly
}
const shell=perimeter(plan,.272),kiosk=perimeter(pavilionPlan,.185)
function block(x,z){
   if(x< -15.7||x>15.7||z< -31.48||z>31.5)return false
   const q=lateral(x,z),t=along(x,z)
   // Keep both glass doors parked open. The walls hug the bowed
   // sidelights rather than occupying an invisible rectangle in the street.
   if(Math.abs(q)<4.04){
      for(const [X,Z,c,s] of doors){
         const u=Math.abs((x-X)*c-(z-Z)*s),d=(x-X)*s+(z-Z)*c
         if(u>2.866||d< -1.27||d>1.28)continue
         if(u>1.51&&d> -1.27&&d<.715)return true
         if(d>.914)return false
         if((u-.866)**2+Math.max(0,Math.abs(d+.167)-.591)**2<.181**2)return true
         if(d> -.299&&d<.276&&u>.714)return true
      }
   }
   if(q> -1.681&&q<1.681&&t>entryT(q)-.693&&t<exitT(q)+.813){
      if(q>1.051&&t>13.148&&t<15.812)return true
      if((q+1.571)**2+(t-7.409)**2<.126)return true
      return false
   }
   if(q>1.54&&q<9.902&&t>9.693&&t<12.462)return false
   return CityGeo.contains(shell,x,z)||(z< -21.02&&CityGeo.contains(kiosk,x,z))
}
function walk(x,z){
   if(x< -15.74||x>5.17||z< -1.01||z>13.415)return null
   const q=lateral(x,z),t=along(x,z)
   if(q>=1.623&&q<10.192&&t>9.368&&t<12.8)return floorY
   if(Math.abs(q)>1.991)return null
   if(t<entryT(q)-.717||t>exitT(q)+.746)return null
   return floorY*Math.min(1,Math.max(0,1+Math.min(t-entryT(q),exitT(q)-t)/.719))
}
function phases(k,...steps){
 if(k.phases)k.phases(...steps)
 else for(const part of steps)part()
}
// The occupied storefronts are a second period alongside the old open
// gallery and the restored cornices. Store order follows the photographs
// published with the 2020 LPC filing, pp. 35–37. The window campaigns and
// merchandise are original. All four shops share a single 1024² sheet.
function storefrontSheet(g){
 const ink='#16171b',paper='#fffaf0',sun='#ffcb16',tea='#ffb428',red='#db174a'
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const grad=(h,a,b)=>{
   const c=g.createLinearGradient(0,0,0,h)
   c.addColorStop(0,a);c.addColorStop(1,b)
   return c
 }
 const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const title=(word,x,y,w,h,c,font='bold Arial')=>{
   const i=font.lastIndexOf(' ')
   g.font=font.slice(0,i+1)+h+'px '+font.slice(i+1)
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
   g.fillText(word,x,y,w)
 }
 const leaf=(x,y,a,r,c)=>{
   g.save();g.translate(x,y);g.rotate(a)
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.43,-r*.44,-r*.15,-r*.83,0,-r)
   g.bezierCurveTo(r*.32,-r*.56,r*.32,-r*.19,0,0);g.fillStyle=c;g.fill()
   g.restore()
 }
 function slot(x,y,w,h,fn){
   g.save();g.translate(x,y)
   g.beginPath();g.rect(0,0,w,h);g.clip();fn();g.restore()
 }
 for(let j=0;j<4;j++){
    const light=[sun,'#a2c797','#e1c0b8',tea][j]
    slot((j%2)*512,(j>>1)*128,512,128,()=>{
       rect(0,0,512,128,grad(128,['#252632','#1d302a','#141312','#37231e'][j],['#0a0a10','#132221','#090808','#160e0b'][j]))
       if(!j){
          title('Sprint',228,67,288,90,paper)
          for(let i=0;i<5;i++)rect(369,78-i*9,56-9*i,5,sun)
       }else if(j===1){
          title('O R I G I N S',256,69,420,76,paper,'Georgia')
       }else if(j===2)title('M · A · C',256,67,386,83,paper,'Arial')
       else title('argo  tea',256,65,393,85,tea,'bold Georgia')
    })
    // The large prints share an aspect ratio, irrespective of the wall
    // behind them. Dark rails sit proud of the print for real parallax.
    for(let i=0;i<2;i++)slot(j*256,256+i*316,256,316,()=>{
       const pale=i===1
       if(j===0){
          rect(0,0,256,316,pale?'#f7eee4':ink)
          title(pale?'Unlimited.':'Sprint',128,42,227,pale?39:51,pale?ink:paper)
          title(pale?'EVERY  DAY    /    NYC':'FLATIRON    •    NEW  YORK',128,77,226,14,pale?ink:sun)
          for(let n=0;n<9;n++)rect(n*33,179-47*cos(n*2.41),31,211,pale?'#ec9c2a':'#48353c')
          g.save();g.translate(128,206);g.rotate(i?.19:-.13)
          rect(-54,-106,108,209,pale?ink:paper)
          rect(-48,-95,96,187,grad(187,pale?'#00a7ce':sun,pale?'#002e67':'#ff6d33'))
          for(let n=-1;n<=1;n++)for(let m=0;m<3;m++)dot(n*30,18+m*30,10,m===1?ink:paper)
          rect(-14,-102,28,3,'#948a7b');g.restore()
       }else if(j===1){
          rect(0,0,256,316,pale?'#eddfc3':'#bccbad')
          for(let q of [-1,1])for(let n=0;n<8;n++){
             const x=128+q*122,y=309-n*23
             leaf(x,y,-q*(.28+n%4*.32),85-26*sin(n*1.9),['#1a4c33','#829f5c','#305030'][n%3])
          }
          if(pale){
             for(let r of [61,53,5])dot(121,245,r,r===53?'#eea532':'#fff7c7')
             for(let s=0;s<11;s++){
               g.save();g.translate(121,245);g.rotate(s*tau/11);rect(-1,-54,2,54,paper);g.restore()
             }
          }
          rect(91,144,74,139,pale?'#d98e3a':'#1f4634');rect(96,144,6,139,'#d6e3ca')
          rect(107,110,42,34,'#564639');rect(94,174,68,64,paper)
          title('ORIGINS',128,190,64,14,ink,'Georgia')
          title(pale?'CITRUS':'GREEN',128,217,64,9,ink)
          title('ORIGINS',128,46,230,42,'#113426','Georgia')
          title(pale?'C I T R U S':'B O T A N I C A L S',128,81,200,17,'#285734')
       }else if(j===2){
          rect(0,0,256,316,pale?'#e8a394':ink)
          title('M · A · C',128,44,223,48,pale?ink:paper,'Arial')
          if(!pale){
             for(let i=0;i<5;i++)for(let j=0;j<5;j++)
               dot(38+i*45,100+j*45,21,'hsl('+(352+j*8)+' '+(85-i*13)+'% '+(26+i*9)+'%)')
          }else{
             for(let n=0;n<4;n++){
                g.save();g.translate(n*62+19,200+n%2*43);g.rotate(.199)
                rect(-19,-93,38,94,n%2?red:'#812d41');dot(0,-95,19,n%2?red:'#812d41')
                rect(-21,-33,42,34,'#bfb3a1');rect(-24,0,48,155,ink)
                rect(-18,9,3,128,'#727574');g.restore()
             }
          }
       }else{
          rect(0,0,256,316,pale?'#503733':'#ffc865')
          title(pale?'TEA  BAR':'argo tea',128,39,215,43,pale?paper:ink,'Georgia')
          if(pale){
             for(let i=0;i<8;i++){
                title(['Earl Grey','Mint','Jasmine','Chai','Oolong','Hibiscus','Matcha','Sencha'][i],103,84+i*28,140,17,paper,'Georgia')
                title('0'+(1+i),205,84+i*28,45,12,light)
                rect(21,97+i*28,211,1,'#ae8371')
             }
          }else{
             dot(128,208,99,'#f0b348');dot(128,208,82,paper);dot(128,208,67,'#8c3b1f')
             rect(209,197,39,22,paper)
             for(let n=0;n<8;n++)leaf(11+n*26,312,-.6-.4*sin(n*2.3),53+23*cos(n*.7),'#547236')
          }
       }
    })
    slot(j*256,888,256,136,()=>{
       rect(0,0,256,136,ink);rect(9,12,238,3,light)
       title(['Sprint','O R I G I N S','M · A · C','argo tea'][j],128,44,205,36,paper,'Georgia')
       title('N E W   Y O R K',128,81,215,16,light)
       title('F L A T I R O N',128,110,215,13,paper)
    })
 }
}
function supplies(k,lod){
 // A partially painted set belongs to the in-flight model. Only commit
 // its textures after every painter has completed, including on a reload
 // after crossing the detail threshold while a model was still building.
 const bank=cache.get(k)||{},m={...bank}
 const {T}=k
 function paint(name,w,h,draw,opts){
   if(m[name])return m[name]
   // Small 2D relief maps should not synchronize with a pending GPU frame.
   const map=k.tex(w,h,(ctx,W,H)=>{
      const part=()=>draw(ctx,W,H)
      Object.defineProperty(part,'name',{value:'Flatiron '+name})
      phases(k,part)
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping
   const mat=new T.MeshStandardMaterial({map,roughness:.76,...opts});mat.name='Flatiron '+name
   m[name]=mat;return mat
 }
 if(lod){
   // One repeat is an entire paired module with the same floor datums as LOD0.
   paint('bays',96,1024,(c,w,h)=>{
     let rnd=k.rng(98765)
     c.fillStyle='#d1c2ac';c.fillRect(0,0,w,h)
     for(let j=0;j<20;j++){
       const y=h*(1-storeys[j+1]/82.51),dy=h*(storeys[j+1]-storeys[j])/82.51
       const one=j<2||j===17||j===18
       c.fillStyle='#ab9980';c.fillRect(0,y,w,3)
       c.fillStyle='#f9ecd6';c.fillRect(0,y+3,w,1.5)
       for(let i=0;i<(one?1:2);i++){
         const x=one?10:11+42*i,bw=one?76:28
         c.fillStyle='#e9dac1';c.fillRect(x-2,y+dy*.14,bw+4,dy*.75)
         c.fillStyle='#2a2622';c.fillRect(x,y+dy*.15,bw,dy*.7)
         c.fillStyle=rnd()>.72?'#645c52':'#41454a';c.fillRect(x+2,y+dy*.2,bw-4,dy*.61)
         c.fillStyle='#292520';c.fillRect(x,y+dy*.5,bw,1.9)
         if(one)for(let n=1;n<4;n++)c.fillRect(x+bw*n/4,y+dy*.17,2,dy*.68)
       }
     }
   })
   // A dedicated three-light version is needed for the curved point.
   // A fraction of the planar two-window repeat cut a mullion in half.
   paint('point',156,1024,(g,w,h)=>{
      const R=k.rng(1902)
      const rect=(x,y,W,H,t)=>{g.fillStyle=t;g.fillRect(x,y,W,H)}
      rect(0,0,w,h,'#d9cab3')
      for(let f=0;f<20;f++){
         let top=storeys[f+1],low=storeys[f],y=h*(1-top/82.51),H=(top-low)*h/82.51
         const joint=f===3||f===16
         rect(0,y,w,4,'#8b7c6e');rect(0,y+3,w,2,'#eedbbc')
         for(let j=0;j<7;j++){
            const Y=y+6+j*H*.118
            rect(0,Y,w,1.2,'#85775f')
            rect(0,Y+1.5,w,1.6,'#eee1cd')
         }
         for(let side of [-1,0,1]){
            const x=w/2+side*w*.301,W=(f<2?.211:side?.123:.182)*w
            rect(x-W/2-1,y+H*.131,W+3,H*.766,'#433125')
            rect(x-W/2+1,y+H*.164,W-1,H*.701,R()<.4?'#3e4247':'#4a5c6c')
            if(R()<.421)rect(x-W/2+1,y+H*.188,W-1,H*(.09+R()*.27),'#95897e')
            rect(x-W/2,y+H*.473,W,1.65,'#3d3028')
            rect(x-W/2-2,y+H*.88,W+4,1.8,'#ead7b9')
         }
         if(joint)for(let x of [54,102]){
            g.fillStyle='#877867';g.beginPath();g.arc(x,y+H*.518,9.67,0,tau);g.fill()
            g.fillStyle='#dfceb0';g.beginPath();g.arc(x,y+H*.501,7.11,0,tau);g.fill()
         }
      }
   })
   for(let tile of [m.point,m.bays])tile.map.anisotropy=4
   return m
 }
 // Hand-drawn moulded ornament with a dropped edge shadow, also used as relief.
 paint('rosette',192,192,(c,w,h)=>{
   c.fillStyle='#c1ae94';c.fillRect(0,0,w,h);c.translate(w/2,h/2)
   const ring=(r,w,clr)=>{c.strokeStyle=clr;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
   c.shadowColor='#6c5848';c.shadowOffsetY=4;c.shadowBlur=3
   ring(82,5,'#eee0c7');ring(70,10,'#dac7ac')
   for(let j=0;j<16;j++){
     c.rotate(PI/8);c.fillStyle='#e1ceb0';c.beginPath();c.ellipse(0,-34,6,24,0,0,tau);c.fill()
   }
   ring(17,9,'#eadac1');ring(6,7,'#f1dfbf')
 })
 paint('scroll',256,96,(c,w,h)=>{
   c.fillStyle='#b6a48c';c.fillRect(0,0,w,h);c.shadowColor='#695746';c.shadowOffsetY=3;c.shadowBlur=2
   for(let n=0;n<4;n++){
     c.save();c.translate(n*64+32,48)
     for(let s of [-1,1]){
       c.save();c.scale(s,1)
       c.fillStyle='#eadbc1';c.beginPath();c.moveTo(0,27);c.bezierCurveTo(2,-7,40,13,27,-24)
       c.bezierCurveTo(29,-2,0,-22,0,27);c.fill()
       c.lineWidth=3;c.strokeStyle='#ebd9ba';c.beginPath();c.arc(21,15,9,.1,5.2);c.stroke();c.restore()
     }
     c.fillStyle='#f2e3c5';c.beginPath();c.moveTo(0,8);c.lineTo(-6,-13);c.lineTo(0,-27);c.lineTo(6,-13);c.fill();c.restore()
   }
   for(let y of [2,9,82,89]){c.fillStyle='#f2e1c5';c.fillRect(0,y,w,4)}
 })
 paint('vermiculated',256,128,(c,w,h)=>{
   const rnd=k.rng(24853);c.fillStyle='#d4c4aa';c.fillRect(0,0,w,h)
   c.lineCap='round';c.lineWidth=4
   for(let n=0;n<355;n++){
     let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+14,y+5,x-15,y+14,x+3,y+16)
     c.strokeStyle='#b8a78e';c.stroke();c.save();c.translate(0,-2);c.strokeStyle='#e7d5bd';c.stroke();c.restore()
   }
 })
 // Terra cotta panel patterns are locally drawn for this building. Each
 // raised leaf has an incised lower edge and a small contact shadow.
 paint('wreath',256,384,(c,w,h)=>{
   c.fillStyle='#cebfa9';c.fillRect(0,0,w,h);c.translate(w/2,h/2)
   c.shadowColor='#423529';c.shadowOffsetY=5;c.shadowBlur=5
   function ellipse(x,y,r,s,fill,angle=0){
     c.beginPath();c.ellipse(x,y,r,s,angle,0,tau);c.fillStyle=fill;c.fill()
   }
   const ivory='#f1e3cb',base='#dfceb6',dull='#95836e'
   for(let i of [-1,1]){
     c.save();c.translate(0,i*156)
     c.fillStyle=base;c.fillRect(-126,-31,252,62)
     for(let j=-2;j<=2;j++)for(let t of [-1,1])ellipse(64*t,j*10,48,4,ivory,j*t*.116)
     ellipse(0,0,28,28,base);ellipse(0,0,20,20,ivory);ellipse(0,0,10,10,base);c.restore()
   }
   ellipse(0,0,106,106,dull);ellipse(0,0,99,99,base);ellipse(0,0,68,68,'#73634f')
   c.save()
   for(let j=0;j<36;j++){
     c.rotate(PI/18)
     ellipse(-1,-91,13,7,ivory,-.63);ellipse(-1,-76,12,7,base,.68)
   }
   c.restore()
   // Small mascaron with waved hair, brows, nose and chin.
   for(let j=0;j<15;j++)ellipse(48*cos(j*PI/14),-46*sin(j*PI/14)-7,11,14,base)
   ellipse(0,5,36,52,base)
   for(let i of [-1,1]){
     ellipse(i*14,-6,12,4,dull,-i*.23);ellipse(i*15,-2,6,3,ivory)
     ellipse(i*21,9,10,8,base);ellipse(i*23,-34,23,8,ivory,i*.57)
   }
   ellipse(0,4,6,18,ivory);ellipse(0,29,10,3,dull);ellipse(0,40,10,5,base)
 })
 paint('flowers',192,320,(c,w,h)=>{
   c.fillStyle='#b9a88e';c.fillRect(0,0,w,h)
   c.shadowColor='#6e6052';c.shadowOffsetY=3;c.shadowBlur=3
   for(let j=0;j<5;j++){
     c.save();c.translate(w/2,j*64+30)
     c.fillStyle='#ebdec7';c.fillRect(-94,-29,188,58);c.fillStyle='#bead96';c.fillRect(-91,-25,182,50)
     for(let i of [-1,1]){
       c.save();c.scale(i,1)
       for(let q=-2;q<=2;q++){
         c.fillStyle='#dfd0b8';c.beginPath();c.ellipse(51,q*8,30,4,q*.125,0,tau);c.fill()
       }
       c.restore()
     }
     c.fillStyle='#e7d9c0';c.beginPath();c.arc(0,0,15,0,tau);c.fill();c.restore()
   }
 })
 // Three courses visible at the point of the building. Rather than
 // repeating the same foliate scroll, use the egg moulding, sunken key
 // course and incised blocks visible on the actual oriel returns.
 function relief(ctx,w,h){
   const c=ctx,rng=k.rng(229)
   c.fillStyle='#cbbda8';c.fillRect(0,0,w,h)
   const edge='#564f49',shine='#fcf4e2',buff='#d6cab7',soil='#928476'
   const bead=(x,y,w,h,color,s=0)=>{c.beginPath();c.ellipse(x,y,w,h,s,0,tau);c.fillStyle=color;c.fill()}
   const rim=(x,y,w,h,r=3)=>{
      c.fillStyle=edge;c.fillRect(x,y,w,h)
      c.fillStyle=shine;c.fillRect(x,y,w-r,h-r)
      c.fillStyle=buff;c.fillRect(x+r,y+r,w-r*2,h-r*2)
      c.fillStyle=soil;c.fillRect(x+r*2,y+r*2,w-r*4,h-r*4)
      c.fillStyle=buff;c.fillRect(x+r*3,y+r*3,w-r*5,h-r*5)
   }
   const rosette=(x,y,r)=>{
      bead(x,y+2,r,r,edge)
      for(let j=0;j<8;j++){
         const a=j*PI/4,X=x+cos(a)*r*.59,Y=y+sin(a)*r*.59
         bead(X,Y,r*.43,r*.20,buff,a)
         bead(X,Y-1,r*.39,r*.098,shine,a)
      }
      bead(x,y+1,r*.308,r*.308,soil);bead(x,y-1,r*.223,r*.223,shine)
   }
   const weather=()=>{
      const count=Math.ceil(w*h*.056),step=1280
      for(let j=0;j<count;j+=step)phases(k,function freckles(){
         for(let i=j;i<Math.min(j+step,count);i++){
            const x=rng()*w,y=rng()*h
            c.fillStyle=i%3?'#280c0014':'#ffffdd28'
            c.fillRect(x,y,rng()*3,rng()*3+.94)
         }
         if(j+step>=count){
            c.fillStyle='#361a0912'
            for(let i=0;i<44;i++)c.fillRect(rng()*w,-5,rng()*6,rng()*h*.84)
            // Dark undercut and oxide streaks sit on the stone, and
            // therefore don't swim with a moving sun or camera.
            const shade=c.createLinearGradient(0,0,0,h)
            shade.addColorStop(0,'rgba(31,19,13,.30)')
            shade.addColorStop(.061,'rgba(66,38,20,.127)')
            shade.addColorStop(.211,'rgba(48,46,43,.0)')
            shade.addColorStop(.92,'rgba(48,46,43,.0)')
            shade.addColorStop(1,'rgba(112,94,80,.166)')
            c.fillStyle=shade;c.fillRect(0,0,w,h)
         }
      })
   }
   // Alternating palmette and paired-egg tiles. The narrow pair lies
   // on the outside arris of each window surround, where it splits in
   // two as it wraps around onto the reveal.
   const stamp=(x,y,w,leaf)=>{
      const X=x+w*.5
      rim(x,y,w,64,2.25)
      if(!leaf){
         for(let s of [-1,1]){
           const r=X+s*w*.206
           bead(r,y+35,w*.181,20,edge,-s*.053)
           bead(r,y+33,w*.167,19,shine,-s*.053)
           bead(r,y+35,w*.121,15,soil,-s*.093)
           bead(r,y+33,w*.097,14,buff,-s*.093)
           bead(r-1,y+29,w*.066,9,shine,-s*.093)
         }
         bead(X,y+30,w*.036,11,soil)
         bead(X-1,y+26,w*.031,9,shine)
         return
      }
      for(let j=-2;j<3;j++){
        const a=j*.647
        const xx=X+w*.192*sin(a),yy=y+38-10*cos(a)
        bead(xx,yy+3,w*.083,17,edge,a)
        bead(xx,yy,w*.086,17,buff,a)
        bead(xx-2,yy,w*.051,15,shine,a)
        bead(xx+1,yy+1,w*.022,12,soil,a)
      }
      for(let s of [-1,1]){
        bead(X+s*w*.189,y+46,w*.136,5,edge,-s*.313)
        bead(X+s*w*.189,y+43,w*.13,4,buff,-s*.313)
      }
      bead(X,y+45,w*.095,6,edge)
      bead(X,y+43,w*.086,5,shine)
   }
   return {edge,shine,buff,soil,bead,rim,rosette,weather,stamp}
 }
 paint('key',384,128,(c,w,h)=>{
   const {edge,shine,soil,bead,rosette,weather}=relief(c,w,h)
   for(let i=0;i<8;i++){
      let x=i*48+24
      rosette(x,20,13)
      bead(x,107,13,13,edge)
      bead(x-1,105,12,11,shine)
      bead(x-1,106,9,9,soil)
      bead(x-2,104,7,8,'#eadac2')
      for(let t of [-1,1])bead(x+17*t,106,3,11,shine,t*.349)
   }
   for(let y of [1,34,40,86,93,123]){
      c.fillStyle=edge;c.fillRect(0,y,w,3)
      c.fillStyle=shine;c.fillRect(0,y+3,w,2)
   }
   for(let n=0;n<6;n++){
      const x=n*64
      for(let [clr,y] of [[edge,0],[shine,-2]]){
         c.beginPath();c.moveTo(x,79+y)
         for(let [u,v] of [[8,79],[8,48],[43,48],[43,68],[29,68],[29,58],[21,58],[21,79],[55,79],[55,48],[64,48]])c.lineTo(x+u,y+v)
         c.lineWidth=clr===edge?6:3;c.strokeStyle=clr;c.stroke()
      }
   }
   weather()
 })
 paint('dressed',256,448,(c,w,h)=>{
   const {stamp,weather}=relief(c,w,h)
   for(let i=0;i<7;i++){
      for(let j=0;j<3;j++)stamp(j*w/3,64*i,w/3,i%2===j%2)
   }
   weather()
 })
 paint('banded',256,448,(c,w,h)=>{
   const {edge,shine,soil,rim,stamp,weather}=relief(c,w,h)
   for(let i=0;i<7;i++){
      let y=i*64
      if(i%2===0){
         c.fillStyle='#ddcfb9';c.fillRect(0,y,256,60)
      }
      for(let j=0;j<6;j++){
         c.fillStyle='#a48e7e5c';c.fillRect(0,y+9.8*j,256,1)
         c.fillRect((j%2?22:84)+i*1.071,y+9.8*j,1,9.8)
         c.fillRect((j%2?147:219)+i*1.123,y+9.8*j,1,9.8)
      }
      c.fillStyle=edge;c.fillRect(0,y,256,4);c.fillStyle=shine;c.fillRect(0,y+4,256,2)
      c.fillStyle=soil;c.fillRect(0,y+61,256,3)
      for(let x of [0,252]){
         c.fillStyle=soil;c.fillRect(x,y,4,63)
         c.fillStyle=shine;c.fillRect(x+2,y+4,2,56)
      }
      // Molded returns and small bosses sit across the running brick bond.
      for(let x of [3,189])stamp(x,y,64,i%2)
      if(!(i%3))rim(68,y+2,120,60,2)
   }
   weather()
 })
 paint('roundel',256,128,(c,w,h)=>{
   const {bead,weather}=relief(c,w,h)
   c.fillStyle='#ad9c86';c.fillRect(0,0,w,h)
   for(let i=0;i<2;i++){
      const x=64+i*128
      for(let side of [-1,1])for(let t of [-1,1]){
         const z=x+side*52,v=64+t*43
         bead(z,v+3,19,7,'#715d4a',side*t*.687)
         bead(z,v,18,6,'#e8d6bc',side*t*.687)
      }
      for(const [r,d,t] of [[59,2,'#645645'],[58,-1,'#efe3ce'],[53,0,'#92816d'],[51,1,'#ded1bb'],
        [46,-1,'#665a48'],[44,2,'#c5b399'],[39,5,'#756251'],[37,-2,'#f6e8cd'],[34,0,'#d8cab1']])
         bead(x,64+d,r,r,t)
   }
   for(const y of [0,120]){
      c.fillStyle='#e4d8be';c.fillRect(0,y,256,6)
      c.fillStyle='#5a5144';c.fillRect(0,y+5,256,3)
   }
   weather()
 })
 paint('teeth',128,64,c=>{
   c.fillStyle='#524739';c.fillRect(0,0,128,64)
   for(let j=0;j<4;j++)for(const [u,y,w,h,clr] of [[0,0,22,64,'#876f56'],[2,3,18,57,'#e7d6ba'],[6,4,15,53,'#c9b399'],[2,54,19,5,'#ffeacc']]){
      c.fillStyle=clr;c.fillRect(32*j+u,y,w,h)
   }
 })
 paint('sunburst',256,144,(c,w,h)=>{
   const {rim,rosette,bead,shine,soil,edge,buff,weather}=relief(c,w,h)
   rim(0,0,w,h,4)
   bead(128,77,95,58,soil)
   for(let j=0;j<26;j++){
     let a=j*PI/13,x=128+cos(a)*75,y=72+sin(a)*41
     bead(x,y+3,18,9,edge,a+.377)
     bead(x,y,18,9,buff,a+.377)
     bead(x,y-2,17,3,shine,a+.377)
   }
   rosette(128,71,40)
   for(let x of [31,225])for(let y of [31,113])rosette(x,y,13)
   weather()
 })
 for(let mat of [m.key,m.dressed,m.banded,m.sunburst,m.roundel,m.teeth])if(!k.eco){
   mat.bumpMap=mat.map;mat.bumpScale=mat===m.banded?.024:.033
   mat.map.anisotropy=4
 }
 for(let mat of [m.wreath,m.flowers,m.scroll,m.vermiculated,m.rosette]){
   if(!k.eco){
     mat.bumpMap=mat.map
     mat.bumpScale=mat===m.vermiculated?.012:.028
   }
 }
 // The glass wedge hosted temporary exhibitions for several years.
 // Signage follows the early gallery layout. The display graphics are
 // new drawings, not reproductions of the works in photographs.
 paint('sponsor',768,128,(g,w,h)=>{
   g.clearRect(0,0,w,h)
   g.fillStyle='#ebe7dd';g.textAlign='left';g.textBaseline='alphabetic'
   const write=(str,x,y,size,fw,w0)=>{g.font=fw+' '+size+'px Arial';g.fillText(str,x,y,w0)}
   write('Flatiron',7,106,76,600,268)
   write('Prow',288,61,32,600,73);write('Art',363,66,74,700,116)
   write('Space',474,68,33,600,113);write('powered by',566,62,13,400,68);write('Sprint',642,62,32,600,95)
   // Two exhibit cards use otherwise clear glass below the wordmark.
   g.fillStyle='#efe8d8';g.fillRect(308,82,234,44);g.fillRect(544,82,210,44)
   g.fillStyle='#442e23';write('PAPER  CITY',319,109,22,700,146)
   write('PROW   ART',468,101,11,700,64);write('SPACE',468,116,11,700,63)
   g.fillStyle='#24504c';g.fillRect(554,89,4,29)
   write('PAPER  CITY',565,100,13,700,170)
   write('Paper, ink and suspended wire',565,114,11,400,181)
 },{alphaTest:.318,roughness:.47})
 // A set of original paper cup wraps for the temporary installation.
 // Each row can be painted on a separate frame when approaching on foot.
 paint('cups',768,512,(g,w,h)=>{
   const rnd=k.rng(241511)
   const paper=['#faf4d8','#e9c47c','#f5efe1','#ede6d1','#e6dfce','#eee4dc']
   const ink=['#2c4850','#334576','#473429','#7f3544','#60372a','#167675']
   const dye=['#df722d','#94cadd','#b04b41','#ce9a3d','#468b8c','#d3aa40']
   const pick=a=>a[Math.floor(rnd()*a.length)]
   for(let row=0;row<4;row++)phases(k,function ceramicArt(){
     for(let j=0;j<4;j++){
       const dark=pick(ink),pale=pick(paper),mark=pick(dye)
       g.save();g.translate(192*j,128*row);g.beginPath();g.rect(0,0,192,128);g.clip()
       g.fillStyle=pale;g.fillRect(0,0,192,128);g.strokeStyle=dark;g.lineWidth=2.5
       if(!row){
         g.fillStyle=mark;g.fillRect(0,15,192,72)
         g.fillStyle=pale;g.beginPath();g.arc(18+j*42,36,16+j*3,0,tau);g.fill()
         for(let i=-1;i<20;i++){
           let x=i*11,y=27+rnd()*56,H=114-y
           g.fillStyle=dark;g.fillRect(x,y,11,H);g.fillRect(x+2,y-6,7,7)
           g.fillStyle=pale
           for(let t=4;t<H-3;t+=7)for(let u of [1,6])if(rnd()>.23)g.fillRect(x+u,y+t,2.4,3.4)
         }
       }else if(row===1){
         g.fillStyle=mark;g.fillRect(0,0,192,128)
         for(let y=22;y<130;y+=26)for(let b of [0,30,60,90,120,150,180,210]){
           g.beginPath();g.arc(b-(y%52?15:0),y,19,PI,2*PI);g.strokeStyle=dark;g.stroke()
           g.beginPath();g.arc(b-12,y+3,10,PI,2*PI);g.strokeStyle=pale;g.stroke()
         }
       }else if(row===2){
         for(let i=0;i<38;i++){
           const x=rnd()*192,y=rnd()*128
           g.beginPath();g.ellipse(x,y,rnd()*24+4,8+rnd()*8,rnd()*tau,0,tau)
           g.fillStyle=pick([mark,pale,dark]);g.fill();g.stroke()
         }
       }else{
         g.fillStyle=dark;g.fillRect(0,28,192,71)
         g.fillStyle=pale;g.font='bold 42px Georgia';g.textAlign='center'
         g.fillText(['CITY','BROADWAY','23RD','FIFTH'][j],96,79,169)
         g.fillStyle=mark
         for(let k=0;k<18;k++)for(let y of [19,109])g.fillRect(k*11,y,7,4)
       }
       g.fillStyle=pale;g.fillRect(0,0,192,12);g.fillRect(0,116,192,12)
       g.fillStyle='#b59d83';g.fillRect(0,9,192,4);g.fillRect(0,116,192,3)
       g.fillStyle='#fffaf0';g.fillRect(0,3,192,5);g.restore()
     }
   })
 },{roughness:.79,side:T.DoubleSide,emissive:0x3e3120,emissiveIntensity:.33})
 // Vein field for the polished entrance hall. One periodic grayscale
 // tile also supplies the brushed-metal grain and the finer ceiling wash.
 paint('veins',256,256,(c,w,h)=>{
   const R=k.rng(175949),grit=Float32Array.from({length:256*256},R)
   const img=c.createImageData(w,h)
   const n=(u,v,s)=>{
      let x=u*s,y=v*s
      const i=Math.floor(x),j=Math.floor(y),r=i&(s-1),l=(i+1)&(s-1),a=(j&(s-1))<<8,b=((j+1)&(s-1))<<8
      x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
      return (grit[a+r]*(1-x)+grit[a+l]*x)*(1-y)+(grit[b+r]*(1-x)+grit[b+l]*x)*y
   }
   for(let start=0;start<h;start+=32)phases(k,function veinField(){
      for(let j=start;j<start+32;j++)for(let i=0;i<w;i++){
         const u=i/w,v=j/h
         const stain=n(u,v,8)
         const distort=stain*.041+n(u,v,4)*.162+n(u,v,32)*.023+n(u,v,128)*.005
         const tap=n(u+distort,v+distort*.739,8)
         const dark=Math.max(0,1-17*Math.abs(tap-.653))
         const bright=Math.max(0,1-13*Math.abs(tap-.746))
         const o=(i+j*w)*4
         img.data[o]=206+42*(tap-.57)+23*(stain-.54)+16*(n(u,v,64)-.5)+13*(R()-.5)-42*dark+31*bright
         img.data[o+1]=Math.floor(64+120*n(u,v,64)+58*R())
         img.data[o+2]=Math.floor(67+66*tap+77*R())
         img.data[o+3]=255
      }
      if(start===h-32)c.putImageData(img,0,0)
   })
 })
 // One clipped atlas for the paired numbers, fanlight lettering, lobby
 // runner, directional plaques and small labels inside the lift bank.
 paint('lobbyType',1024,512,(g,w,h)=>{
   const label=(text,x,y,bw,bh,color,f='Georgia',sz=.753)=>{
     g.save();g.beginPath();g.rect(x,y,bw,bh);g.clip()
     g.textBaseline='middle';g.textAlign='center';g.font=Math.floor(bh*sz)+'px '+f
     if(y===128){
       g.strokeStyle='#322e26';g.lineWidth=5
       g.strokeText(text,x+bw*.5,y+bh*.531,bw*.923)
     }
     g.fillStyle=color;g.fillText(text,x+bw*.5,y+bh*.531,bw*.923);g.restore()
   }
   g.clearRect(0,0,w,h)
   label('175',0,0,256,124,'#392d25')
   label('949',256,0,256,124,'#392d25')
   label('F L A T I R O N   B U I L D I N G',0,128,1024,96,'#f4eee3')
   label('EXIT',544,0,206,106,'#cf452d','Arial',.82)
   label('1',768,0,88,105,'#fbe3bd')
   label('STAIR',852,0,172,104,'#f5d69c')
   label('175    FIFTH   AVENUE',0,232,512,67,'#f7d790')
   label('949    BROADWAY',512,232,512,67,'#f7d790')
   label('F L A T I R O N',0,310,640,94,'#eed3a3')
   label('B   U   I   L   D   I   N   G',0,405,640,74,'#c5ac88')
   for(let j=0;j<6;j++){
     label('ABCDEF'[j],640+(j%3)*128,310+Math.floor(j/3)*100,128,94,'#ead0a1')
   }
 },{alphaTest:.39,metalness:.19,roughness:.293,emissive:0x543c27,emissiveIntensity:.365})
 paint('silk',304,160,g=>{
   for(let j=0;j<13;j++){
     g.fillStyle=j%2?'#e4e1d4':'#a52230';g.fillRect(0,160*j/13,304,160/13+1)
   }
   g.fillStyle='#29385a';g.fillRect(0,0,121.6,160*7/13)
   g.fillStyle='#f8f4e9'
   for(let i=0;i<9;i++)for(let j=i%2;j<=10;j+=2){
     const x=121.6*(j+1)/12,y=160*7*(i+1)/130
     g.beginPath()
     for(let t=0;t<10;t++){
       const r=t%2?1.53:3.802
       g.lineTo(x+r*sin(t*tau/10),y-r*cos(t*tau/10))
     }
     g.fill()
   }
 },{side:T.DoubleSide,roughness:.97})
 const shops=paint('storefronts',1024,1024,storefrontSheet,{roughness:.58,emissive:0xfffbeb,emissiveIntensity:.418})
 shops.emissiveMap=shops.map;shops.map.anisotropy=4
 paint('guide',768,384,(g,w,h)=>{
   const label=(str,x,y,size,clr='#f1e9c6',font='Georgia')=>{g.fillStyle=clr;g.font='bold '+size+'px '+font;g.fillText(str,x,y,221)}
   for(let j=0;j<3;j++){
      g.save();g.translate(256*j,0)
      g.beginPath();g.rect(0,0,256,384);g.clip()
      const pale='#eadbbe',ink='#302d27',tint=['#913c27','#235954','#34546e'][j]
      g.fillStyle=j===1?pale:tint;g.fillRect(0,0,256,390)
      g.fillStyle=j===1?tint:pale
      g.fillRect(11,12,233,1);g.fillRect(11,369,233,1)
      g.textAlign='center'
      label(['FLATIRON','175  FIFTH','NEW YORK'][j],128,56,36,j===1?ink:pale)
      label(['ART    •    ARCHITECTURE','THE   FULLER   BUILDING','A  WALK  ON  BROADWAY'][j],128,81,13,j===1?ink:pale,'Arial')
      g.translate(101,102);g.transform(.84,-.128,.18,.98,0,0)
      g.fillStyle=j===1?ink:'#18212b'
      g.fillRect(-12,0,114,228)
      g.fillStyle=j===1?tint:pale;g.fillRect(-62,0,57,228)
      for(let y=0;y<20;y++)for(let x=0;x<12;x++){
         g.fillStyle=x<4?ink:pale
         g.fillRect(-53+x*13,5+y*11,5.8,7.5)
      }
      for(let y of [0,5,30,52,188,223]){
         g.fillStyle=j===1?tint:'#bf854d';g.fillRect(-69,y-3,177,4)
      }
      g.restore()
      label(j===0?'PROW   ART   SPACE':j===1?'1902    •    MANHATTAN':'THE  DISTRICT',128+j*256,357,14,j===1?ink:pale,'Arial')
   }
 })
 for(let label of ['175  FIFTH','BROADWAY']){
   paint(label,512,64,(c,w,h)=>{
     c.clearRect(0,0,w,h);c.fillStyle='#f2eee4'
     c.textAlign='center';c.textBaseline='middle';c.font='bold 38px Arial'
     c.fillText(label,w*.5,h*.5,w*.94)
   },{alphaTest:.44,metalness:.18})
 }
 return m
}
// All the lobby finishes share one draw call and the same optical model.
// Tracing the two fanlights on the polished floor avoids another camera,
// reflection target or extra pass through the city. Lamp positions here
// match the ribs and luminaires below. p.x spans the hall, p.z runs east.
function hallMaterial(k,m){
 if(m.hall)return m.hall
 const frame=k.frame().clone().invert()
 const mat=m.hall=new k.T.MeshBasicMaterial({map:m.veins.map,vertexColors:true})
 mat.name='Fuller Building · inlaid hall'
 mat.userData.noShadow=true
 mat.customProgramCacheKey=()=>'FullerHall1'
 mat.onBeforeCompile=pr=>{
   pr.uniforms.hallInv={value:frame}
   const head='uniform mat4 hallInv; varying vec3 hallP; varying vec3 hallN; varying float hallFinish;\n'
   pr.vertexShader=head+pr.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      hallP=(hallInv*modelMatrix*vec4(position,1.)).xyz;
      hallN=mat3(hallInv*modelMatrix)*normal;
      hallFinish=uv.x;`)
   pr.fragmentShader=head+pr.fragmentShader.replace('#include <map_fragment>','').replace('#include <opaque_fragment>',`
      vec3 flipHall=vec3(1.,1.,-1.);
      vec3 p=hallP*flipHall,n=normalize(hallN)*flipHall;
      vec3 cam=(hallInv*vec4(cameraPosition,1.)).xyz*flipHall;
      float finishKind=floor(hallFinish+.5);
      float liftSide=step(2.13,p.x);
      float bay=abs(fract((p.z-1.36)/2.82+.5)-.5)*2.82;
      float lamp=abs(fract((p.z-1.36)/1.41+.5)-.5)*1.41;
      float edgeWall=mix(2.041-abs(p.x),1.67-abs(p.z-11.07),liftSide);
      float openSide=step(9.37,p.z)*step(p.z,12.78)*step(.0,p.x);
      if(openSide>.5&&liftSide<.5)edgeWall=max(edgeWall,min(p.z-9.37,12.78-p.z));
      float d=min(p.z+.07623*p.x,17.9188+.35135*p.x-p.z);
      float skyDoor=1./(1.+max(.0,d)*max(.0,d)*.213);
      float baseShade=.64+.36*smoothstep(.025,.534,p.y);
      float lowWall=.552+.448*smoothstep(.031,.461,edgeWall);
      vec2 st=abs(n.y)>.724?p.xz:vec2(abs(n.x)>.66?p.z:p.x,p.y);
      vec3 grain=texture2D(map,st*.483).rgb;
      float vein=.774+.339*grain.r;
      vec3 bounce=vec3(.448,.363,.273)+vec3(.637,.728,.806)*skyDoor;
      bounce+=vec3(.646,.397,.174)*(1.-smoothstep(.0,.694,abs(p.y-3.361)))*exp(-2.493*bay);
      float glow=(1.-liftSide)/(1.+lamp*lamp*3.5+p.x*p.x*1.86);
      bounce+=vec3(.321,.234,.143)*glow;
      float liftBay=abs(fract((p.x-3.567)/2.541+.5)-.5)*2.541;
      float liftLight=exp(-liftBay*liftBay*1.73);
      bounce+=vec3(.201,.135,.069)*liftSide*liftLight*(.621+.379*n.y);
      float border=abs(edgeWall-.422);
      float axis=abs(p.x);
      vec3 tint=outgoingLight;
      vec3 r=reflect(normalize(p-cam),n);
      // Project the reflected sight line to the correct avenue. The east
      // end of the barrel vault is cut obliquely by the Broadway wall.
      float tilt=r.z<0.?-.07623:.35135;
      float run=(r.z<0.?.0:17.9188)+tilt*p.x-p.z;
      float dist=run/(r.z-r.x*tilt+.000119);
      vec2 windowHit=p.xy+r.xy*clamp(dist,.0,50.);
      vec2 win=vec2(abs(windowHit.x),windowHit.y);
      float upperR=length(vec2(win.x,max(.0,win.y-3.53)));
      float glare=0.;
      if(dist>0.&&dist<44.&&liftSide<.5&&windowHit.y>0.){
         float soft=.032+.011*dist;
         glare=1.-smoothstep(1.73-soft,1.77+soft,upperR);
         float mullions=1.-smoothstep(.033,.047+soft,abs(win.x-1.016));
         float steel=1.-smoothstep(.171,.223+soft,abs(win.y-2.832));
         glare*=1.-.737*max(mullions,steel);
      }
      vec3 lightFromStreet=vec3(.695,.817,1.036)*glare;
      if(finishKind<.5){
        // Warm polished limestone above the gray-green kick plate.
        float cut=1.-smoothstep(.0,.061,abs(p.y-3.021));
        float seam=(1.-smoothstep(.0,.281,bay))*smoothstep(1.89,2.044,axis);
        float dado=1.-smoothstep(.0,.086,abs(p.y-2.183));
        float wallTrim=1.-smoothstep(.0,.073,abs(p.y-.711));
        float picture=(1.-smoothstep(.41,.753,abs(bay-1.41)))*(1.-smoothstep(.64,.872,abs(p.y-1.486)))*smoothstep(1.903,2.032,axis);
        float wax=exp(-3.491*abs(bay-1.41))*exp(-2.371*abs(p.y-1.99));
        vec3 lampGlow=vec3(.711,.456,.173)*wax;
        outgoingLight=tint*(bounce+lampGlow)*baseShade*mix(1.,vein,.619)
          *(.926-.276*cut-.316*seam-.187*dado-.24*wallTrim-.292*picture+.167*n.y);
        outgoingLight+=.061*lightFromStreet;
      }else if(finishKind<1.5){
        vec2 grid=fract((p.xz+vec2(.357,1.151))/.704+.5)-.5;
        vec2 space=max(vec2(.0019),fwidth(st)*.387);
        float grout=1.-smoothstep(.0,.011,min(abs(grid.x),abs(grid.y)));
        float ruby=1.-smoothstep(.0,.031,abs(border-.185));
        float inlay=1.-smoothstep(.039,.046,border);
        vec3 shineTint=mix(vec3(1.),vec3(.252,.184,.139),inlay);
        shineTint*=1.-.291*ruby;
        float patina=.944+.064*grain.g;
        float footDoor=min(abs(p.z+.07623*p.x),abs(17.9188+.35135*p.x-p.z));
        float doorShade=1.-smoothstep(.042,.42,footDoor);
        float desk=length(max(vec2(.0),abs(p.xz-vec2(1.851,14.483))-vec2(.64,1.135)));
        float flag=distance(p.xz,vec2(-1.571,7.409));
        float shadow=.534+.466*smoothstep(.012,.61,min(desk,flag*1.37));
        shadow*=1.-.266*doorShade;
        float gloss=.133+.226*pow(1.-abs(r.y),3.);
        float tiles=1.-.323*grout*(1.-smoothstep(.004,.074,max(space.x,space.y)));
        outgoingLight=(tint*bounce*(.893+.107*vein)*vein*shineTint*lowWall*.905
                  +lightFromStreet*gloss*(.76+.448*grain.r))*tiles*shadow*patina;
        vec2 ceilingHit=p.xz+r.xz*(5.183-p.y)/max(.017,r.y);
        vec2 spot=vec2(ceilingHit.x,abs(fract((ceilingHit.y-1.36)/1.41+.5)-.5)*1.41);
        float ceilingLight=1.-smoothstep(.025,.244,length(spot));
        if(ceilingHit.y>.861&&ceilingHit.y<17.317&&r.y>.132)outgoingLight+=vec3(.757,.547,.264)*ceilingLight*.422*shadow;
        if(liftSide>.5&&r.y>.071){
          vec2 hit=p.xz+r.xz*3.155/r.y;
          float square=max(abs(hit.y-11.071),abs(fract((hit.x-3.567)/2.541+.5)-.5)*2.541);
          if(hit.x>2.41&&hit.x<9.793)outgoingLight+=vec3(.319,.207,.107)*(1.-smoothstep(.18,.652,square));
        }
      }else if(finishKind<2.5){
        // Plaster above the cornice, with grazing warm uplight and
        // short contact shadows where the plaster meets the ribs.
        float shadow=1.-.299*(1.-smoothstep(.062,.211,bay));
        float lightwell=1.-smoothstep(.0,.652,abs(p.y-3.38));
        vec3 shade=vec3(.51,.326,.167)*lightwell*exp(-bay*1.641);
        float lip=1.-smoothstep(.0,.191,abs(axis-.774));
        outgoingLight=tint*(bounce+shade)*shadow*(.904+.109*vein-.272*lip);
      }else if(finishKind<3.5){
        // Brushed stainless and bronze. Long bands read across both door
        // leaves but the grain changes from the jamb to the transom.
        vec3 brush=texture2D(map,st*vec2(.311,4.123)).rgb;
        float sheen=.598+.23*brush.g+.083*grain.b;
        float lampStripe=1.-smoothstep(.06,.514,abs(r.y-.792));
        float flank=1.-smoothstep(.041,.257,abs(r.x+.387));
        float vertical=1.-smoothstep(.0,.401,abs(fract((p.x+3.*r.x)*.485)-.5));
        outgoingLight=tint*bounce*sheen*baseShade*(.473+.928*lampStripe+.393*flank+.31*n.y+.786*vertical)
                    +tint*lightFromStreet*.535+.042*tint;
      }else{
        outgoingLight=tint*(.863+.118*grain.g+.096*grain.r)*bounce*baseShade;
      }
      #include <opaque_fragment>`)
 }
 return mat
}
// The prow curves continuously from the Broadway wall into Fifth.
// Keep that bend legible below the two-storey arcade and the projecting
// cornice. The lower courses receive a little light from the shop roofs.
const prowWash=`
   float h=nxStone.y;
   vec3 n=normalize(nxNormal);
   float nose=1.-smoothstep(4.2,18.,length(nxStone.xz-vec2(-10.59,-20.66)));
   float broad=smoothstep(-.64,.73,n.x);
   float along=abs(n.z)>.74?nxStone.x:nxStone.z;
   float spread=.52+.48*pow(.5+.5*cos(1.16*along),1.67);
   spread=mix(spread,.921,nose);
   float base=smoothstep(5.48,10.31,h)*(1.-smoothstep(10.44,19.52,h));
   float wall=smoothstep(14.,21.,h)*(1.-smoothstep(56.,68.8,h));
   float arcade=smoothstep(63.,69.36,h)*(1.-smoothstep(70.,81.54,h));
   float rim=smoothstep(77.3,80.89,h)*(1.-smoothstep(82.57,82.66,h));
   float faceLight=.56+.371*broad+.147*nose;
   float facet=faceLight*(1.-.872*max(.0,n.y))+.217*max(.0,-n.y);
   float beam=.018+.142*base+(.017+.083*nose)*wall;
   beam+=.256*arcade*spread+.397*rim*(.731+.269*spread);
   nxLamp=diffuseColor.rgb*vec3(1.173,.813,.516)*beam*facet;
`
// Two distinct painted window layouts cover the medium and distant
// tiers. Use their actual storey heights and pane widths, including the
// three narrower sashes across the rounded prow and the tall arcade.
const prowRooms=`
   float height=82.51*vMapUv.y;
   float row=height<5.57?height/5.57:
     height<10.38?1.+(height-5.57)/4.81:
     height<14.94?2.+(height-10.38)/4.56:
     height<19.33?3.+(height-14.94)/4.39:
     height<60.8?4.+(height-19.33)/3.77:
     height<64.87?15.+(height-60.8)/4.07:
     height<69.26?16.+(height-64.87)/4.39:
     height<73.62?17.+(height-69.26)/4.36:
     height<78.22?18.+(height-73.62)/4.6:19.+(height-78.22)/4.29;
   bool point=textureSize(map,0).x==156;
   bool one=row<2.||(row>=17.&&row<19.);
   float scale=point?3.32226:one?1.:2.285714;
   float u=fract(vMapUv.x)-.5;
   float shift=point?1.5:one?.5:1.02381;
   float col=floor(vMapUv.x)*(point?3.:one?1.:2.)+u*scale+shift;
   float width=point?(row<2.?.687:abs(u)<.15?.578:.392):one?.75:.571;
   vec2 cell=vec2(col,row+(point?.015:.005));
   vec2 delta=vec2(fwidth(vMapUv.x)*scale,fwidth(row));
   vec2 mask=nxOpening(cell,vec2(width,point?.678:.609),delta);
   float bar=nxOpening(cell-vec2(.0,point?.028:.0),vec2(1.,.047),delta).y;
   float glazing=mask.x*max(.0,mask.y-bar*.854);
   float faceId=point?7.:step(.46,n.x)*19.+step(.58,n.z)*53.;
   vec3 room=nxTenancy(cell+vec2(faceId,0.),74.,.728,delta);
   nxLamp=nxLamp*(1.-.897*glazing)+room*glazing*.749;
`
function build(k,b,lod=0){
 const {T,box,rod}=k,m=supplies(k,lod),close=lod===0,far=lod>1
 const glass=k.finish('glass'),metal=0x2a2928,bronze=0x52463c,gold=0xc2a075,deep=0x67594e
 let stone=k.finish('limestone'),cream=k.finish('cream'),light=0xe2d3bc
 function lighting(){
   if(!k.night)return
   const copy=material=>{
     const m=material.clone()
     m.onBeforeCompile=material.onBeforeCompile
     m.customProgramCacheKey=material.customProgramCacheKey
     return m
   }
   stone=m.prowStone||=copy(stone)
   cream=m.prowCream||=copy(cream)
   light=m.prowTrim||=new T.MeshStandardMaterial({color:light,roughness:.726})
   for(const mat of [stone,cream,light,m.key,m.dressed,m.banded,m.sunburst,m.roundel,m.teeth,m.wreath,m.scroll])
     k.night.wash(mat,'Fuller mouldings',prowWash)
   for(const mat of [m.bays,m.point])
     k.night.wash(mat,'Fuller tiled windows',prowWash+prowRooms,k.night.emission)
 }
 if(close&&!m.smoke){
   const shop=k.finish('shopglass')
   m.smoke=shop.clone();m.smoke.onBeforeCompile=shop.onBeforeCompile;m.smoke.customProgramCacheKey=shop.customProgramCacheKey
   m.smoke.transparent=true;m.smoke.depthWrite=false;m.smoke.opacity=.424;m.smoke.userData.noShadow=true
   // Retail glass has a slightly softer return than the metallic vestibule.
   // Keep oblique street reflections, lift the eye-level sight line in shade.
   m.store=shop.clone();m.store.name='Flatiron display windows';m.store.userData.shopGlass=true
   m.store.customProgramCacheKey=()=>shop.customProgramCacheKey()+'Flatiron-plate'
   m.store.onBeforeCompile=(program,r)=>{
      shop.onBeforeCompile(program,r)
      program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a*=.681;\n#include <opaque_fragment>')
   }
   m.warm=new T.MeshStandardMaterial({color:0xffebc4,roughness:.4,emissive:0xffd5a1,emissiveIntensity:.69})
   m.cups.onBeforeCompile=program=>{
      program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',
       '#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb=vec3(.621,.544,.427);')
   }
   m.cups.customProgramCacheKey=()=>'Prow cup interior'
 }
 // Use the district reflection shader, but distinguish the two sashes,
 // recessed wood, roller shades, folded curtains and the shadow in each
 // reveal. UV.x packs a stable even integer seed plus the real pane U.
 if(close&&!m.pane){
   const pane=m.pane=glass.clone()
   pane.name='Flatiron double hung oak'
   pane.userData.nightPanes=false
   pane.customProgramCacheKey=()=>glass.customProgramCacheKey()+'Fuller-pane-5'+(k.night?'n':'')
   pane.onBeforeCompile=(program,r)=>{
     program.fragmentShader='#define NYC_LOCAL_TENANCY\n'+program.fragmentShader
     glass.onBeforeCompile(program,r)
     if(program.fragmentShader.includes('vec3 gaReflectDistrict'))window.CityLocalGlass?.(k,program,true)
     k.night?.emission?.(program)
     program.vertexShader='varying vec2 fullerUV;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fullerUV=uv;')
     program.fragmentShader='varying vec2 fullerUV;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
       float tenancy=floor(fullerUV.x*.5);
       float tag=mod(tenancy,512.);
       vec2 st=vec2(fullerUV.x-2.*tenancy,fullerUV.y);
       float sand=fract(.7139*tag+.387);
       float tune=fract(.387117*tag+.038);
       float hue=fract(.119837*tag);
       vec2 nearEdge=min(st,1.-st);
       float dim=1.-smoothstep(.0,.154,min(nearEdge.x,1.-st.y));
       vec3 oak=mix(vec3(.084,.024,.013),vec3(.178,.079,.032),sand);
       vec3 reflection=min(outgoingLight,vec3(.681,.731,.796));
       vec2 slope=vec2(.0);
       #ifdef CITY_LOCAL_GLASS
          vec2 facing=vec2(N.z,-N.x);
          vec3 law=mix(reflect(-V,N),R,.213);
          slope=vec2(dot(law.xz,facing),law.y)/max(.08,dot(N,law));
          slope+=vec2((sand-.5)*.019,(tune-.5)*.014);
          vec3 vista=mirrorVista(gaPos,N,slope,reflection,reflection,.82);
          #ifdef CITY_INTERIOR
            vista=nxOutside(vista);
          #endif
          reflection=mix(reflection,vista,.697);
       #endif
       // Office boxes behind the timber. The first side, floor, ceiling or
       // far partition hit by the sight line sets the transmitted colour.
       // This also lets a viewer see overhead strip fittings from below.
       vec2 px=fwidth(st);
       vec2 openSize=vec2(1.42,2.49);
       vec2 origin=(st-.5)*openSize+vec2(.0,.133);
       vec2 extent=vec2(1.328,1.61);
       vec2 depth=(extent-sign(slope)*origin)/max(abs(slope),vec2(.001));
       float officeDepth=3.174+1.33*tune;
       float rayLength=min(min(depth.x,depth.y),officeDepth);
       vec2 hit=origin+slope*rayLength;
       float roof=step(1.60,hit.y);
       float back=step(officeDepth-.01,rayLength);
       float above=smoothstep(-1.52,-.87,hit.y);
       float brightness=smoothstep(.005,.88,rayLength)*(1.-.64*smoothstep(.626,4.4,rayLength));
       float power=step(.758,sand)*(.225+.51*step(.845,hue));
       vec3 partitionHue=mix(vec3(.031,.026,.017),vec3(.019,.03,.038),hue);
       vec3 room=partitionHue*brightness*(.36+.70*above)*(1.-back*.524+roof*.825+power*2.25);
       float aa=min(.273,.02+length(px)*.5);
       vec2 beam=abs(vec2(hit.x,rayLength-1.986));
       beam.x=abs(beam.x-.637);
       float lamp=1.-smoothstep(.0,aa,max(beam.x-.105,beam.y-.672));
       float casework=step(.4,hue)*step(hit.y,-.37);
       room*=1.-.67*casework;
       room+=vec3(1.,.871,.639)*roof*lamp*(.014+power);
       reflection*=mix(.231,.784,tune)*mix(.927,1.057,smoothstep(.524,.58,st.y));
       float shadow=mix(.975,.239,dim);
       float roll=.233+fract(tag*.54389)*.719;
       float rlen=1.-smoothstep(.0,.14,px.y);
       vec2 shade=st+slope*(.108/openSize);
       float slats=.917+.126*sin(shade.y*338.)*(1.-smoothstep(.005,.018,px.y));
       float blind=step(.539,hue)*smoothstep(roll,roll+aa*.55,shade.y);
       float hem=1.-smoothstep(.007,.008+aa,abs(shade.y-roll));
       float ripple=.72+.22*sin(shade.x*71.+shade.y*tune)*(1.-smoothstep(.013,.057,px.x));
       float fold=step(.685,tune)*(1.-smoothstep(.091,.133,min(shade.x,1.-shade.x)+st.y*.051-.091*hue));
       float inset=1.-smoothstep(.498,.561,max(abs(shade.x-.5),abs(shade.y-.5)));
       vec3 fill=mix(vec3(.134,.143,.152),vec3(.342,.279,.222),hue);
       float covered=inset*max(blind*slats*(1.-.66*hem),fold*ripple);
       float sill=1.-smoothstep(.0,.12,st.y);
       float jamb=(1.-smoothstep(.029,.046,nearEdge.x))*rlen;
       vec3 interior=mix(room,fill*.627,covered);
       #ifdef CITY_INTERIOR
         vec2 officeID=vec2(tag,floor(tenancy/512.));
         float grazing=1.-inversesqrt(1.+dot(slope,slope));
         interior=nxInterior(interior,st,officeID,175.,.89,px,grazing);
       #endif
       outgoingLight=shadow*mix(reflection*(1.-.526*covered)
             +interior+oak*sill*.247,oak,jamb);
       #include <opaque_fragment>
     `)
   }
 }
 const rnd=k.rng(1016278)
 // Custom surfaces have real reveals, returned soffits, normalized label UVs,
 // and no duplicated backs. This little buffer is consumed synchronously by k.add.
 const face=new T.BufferGeometry(),v=new Float32Array(12),uv=new Float32Array(8),nn=new Float32Array(12)
 face.setAttribute('position',new T.BufferAttribute(v,3));face.setAttribute('uv',new T.BufferAttribute(uv,2));face.setIndex([0,1,2,0,2,3])
 face.setAttribute('normal',new T.BufferAttribute(nn,3))
 const quadrangle=face.index,triangle=new T.Uint16BufferAttribute([0,1,2],1)
 const n1=new T.Vector3(),n2=new T.Vector3()
 function quad(a,b,c,d,mat,lo=0,hi=1,v0=0,v1=1,arc0,arc1){
   face.setIndex(c===d?triangle:quadrangle)
   v.set(a);v.set(b,3);v.set(c,6);v.set(d,9)
   if(arc0!==undefined){
     // Bent glass is continuous. Keep arrises sharp between two sashes.
     n1.set(sin(arc0),0,cos(arc0));n2.set(sin(arc1),0,cos(arc1))
     n1.toArray(nn,0);n2.toArray(nn,3);n2.toArray(nn,6);n1.toArray(nn,9)
   }else{
     n1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
     n2.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
     n1.cross(n2).normalize()
     for(let i=0;i<12;i+=3)n1.toArray(nn,i)
   }
   uv[0]=uv[6]=lo;uv[2]=uv[4]=hi;uv[1]=uv[3]=v0;uv[5]=uv[7]=v1
   k.add(face,mat)
 }
 function strip(s,u0,u1,y0,y1,z0,z1,mat,n=1,repeat=1,bias=0){
   for(let i=0;i<n;i++){
     const l=u0+(u1-u0)*i/n,r=u0+(u1-u0)*(i+1)/n
     quad(pos(s,l,y0,z0),pos(s,r,y0,z0),pos(s,r,y1,z1),pos(s,l,y1,z1),mat,bias+repeat*i/n,bias+repeat*(i+1)/n)
   }
 }
 function wall(s,l,r,y,Y,d,mat,n=1,repeat=1){strip(s,l,r,y,Y,d,d,mat,n,repeat)}
 function fit(s,u,d,fn){const [x,,z]=pos(s,u,0,d);k.group(x,0,z,yaw(s,u),fn)}
 function ribbon(edges,profile,quality=1){
   for(let s of edges){
     const n=s.r?Math.ceil(s.len*quality/(far?2:close?.59:1.27)):1
     for(let j=1;j<profile.length;j++){
       const [y,d]=profile[j-1],[Y,D,mat]=profile[j]
       const unit=mat===m.scroll?2:mat===m.roundel?1.186:mat===m.teeth ? .592 : 0
       strip(s,0,s.len,y,Y,d,D,mat,n,unit?Math.round(s.len/unit):1)
     }
   }
 }
 function lid(edges,y,mat,center){
   for(let s of edges){
     const n=s.r?Math.ceil(s.len/(far?1.8:.54)):1
     const a=[center[0],y,center[1]]
     for(let j=0;j<n;j++){
       const b=pos(s,s.len*j/n,y),c=pos(s,s.len*(j+1)/n,y)
       quad(b,c,a,a,mat)
     }
   }
 }
 function cornices(){
   const shelves=[[10.38,.71],[14.94,.38],[19.33,.58],[26.87,.31],[64.87,.46],[69.26,.74],[78.22,.46]]
   for(let [y,d] of shelves){
     if(far&&d<.55)continue
     const frieze=d*.8
     if(close)phases(k,function ledge(){
       const mould=y===19.33||y===69.26?m.roundel:m.scroll
       ribbon(plan,[[y-frieze-.27,-.06],[y-frieze-.22,.193,cream],[y-.23,.193,mould],[y-.19,.24,light],[y-.18,d,deep],[y-.05,d,stone],[y-.047,d+.055,cream],[y+.025,d+.055,light],[y+.06,-.04,cream]])
       if(y===14.94||y===64.87||y===10.38)ribbon(plan,[[y-.391,.211],[y-.35,d-.096,deep],[y-.194,d-.096,m.teeth],[y-.183,d-.021,stone]])
     })
     else ribbon(plan,[[y-.25,0],[y-.21,d,deep],[y+.04,d,stone],[y+.05,0,cream]])
   }
   // The wide cantilever and its dark bed are especially important to the silhouette.
   if(close){
     phases(k,function roofBed(){ribbon(plan,[[80.77,0],[80.84,.19,stone],[81.023,.19,m.teeth],[81.08,.52,cream],[81.43,.52,stone],
       [81.56,1.49,deep],[81.64,1.49,cream],[81.68,1.58,light],[81.89,1.58,cream],[81.96,1.70,stone],[82.09,1.70,light],
       [82.15,1.25,cream],[82.43,1.25,m.scroll],[82.51,1.4,stone],[82.577,1.405,light],[82.589,1.455,0x495647],[82.646,1.455,0x5e7d70],[82.65,0,cream]],1.28)})
     phases(k,function consoles(){for(let s of plan){
       const n=Math.round(s.len/(k.eco?1.76:.88))
       for(let j=0;j<n;j++)fit(s,s.len*(j+.5)/n,.43,()=>{
         box(0,81.31,.37,.32,.43,.88,cream);box(0,81.45,.46,.4,.18,.99,light)
         if(!k.eco)box(0,81.11,.15,.26,.29,.5,stone)
         if(!k.eco&&s.r){
           box(0,81.002,.28,.219,.077,.552,deep)
           box(0,81.081,.433,.218,.127,.654,stone,0,-.307)
           box(0,81.319,.802,.253,.164,.161,light)
         }
       })
     }})
   }else ribbon(plan,[[81.04,0],[81.55,1.69,deep],[82.11,1.69,stone],[82.13,1.28,cream],[82.58,1.28,cream],[82.66,0,stone]])
   phases(k,function coping(){lid(plan,82.65,0x777067,[-3,10])})
 }
 function lion(s,u,h,d){
   // The keystone lions above the top-floor arcades project beyond the
   // lintel. A ridged mane and a narrowed muzzle throw distinct shadows.
   const dark=0x635247,base=0xbca891,pale=0xe6d8bc
   fit(s,u,d,()=>{
      const rings=[[.453,.462,.012,.034],[.342,.388,.189,.043],[.235,.251,.284,-.011],[.161,.117,.374,-.08]]
      const N=16
      function p(i,j){
         const [w,r,z,y]=rings[i],a=j*tau/N,l=i===0&&j%2?1.172:1
         return [w*cos(a)*l,h+y+r*sin(a)*l,z-(i===1&&j%2?.047:0)]
      }
      for(let j=0;j<N;j++)for(let i=0;i<3;i++)quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),i===1?stone:j%2?pale:base)
      box(0,h-.076,.317,.261,.196,.115,light)
      for(let side of [-1,1]){
         box(.119*side,h+.088,.281,.12,.052,.042,dark,0,0,side*.164)
         box(.137*side,h+.144,.278,.212,.066,.084,pale,0,0,side*.336)
         box(.334*side,h+.234,.087,.141,.194,.173,light,0,0,-side*.61)
      }
      box(0,h,.368,.113,.139,.099,pale)
      box(0,h-.062,.425,.108,.071,.079,base)
      box(0,h-.137,.39,.241,.03,.037,dark)
      box(0,h-.205,.311,.221,.1,.081,stone)
   })
 }
 function prowDetails(){
   const s=plan[3],u=s.len/2
   for(let [y,Y,d] of [[10.465,10.736,.187],[15.018,15.262,.186],[19.449,19.814,.188],[64.98,65.228,.187],[69.438,69.753,.236],[76.451,77.441,.223]]){
      wall(s,.074,s.len-.074,y,Y,d,m.key,32,6)
   }
   // Dressed stone courses wrap the outside jambs of the three windows.
   for(let f=4;f<16;f++){
      const y=storeys[f],Y=storeys[f+1],H=Y-y
      for(let t of [-1,1]){
         const x=u+1.713*t,W=1.29
         for(let j=0;j<7;j++){
            const y0=y+.427+j*(H-1.039)/7,y1=y+.427+(j+1)*(H-1.039)/7
            strip(s,x-W/2,x+W/2,y0,y0+.021,.151,.219,deep,3)
            strip(s,x-W/2,x+W/2,y1-.034,y1-.007,.219,.145,light,3)
         }
      }
      strip(s,0,s.len,y+.263,y+.279,.157,.244,deep,25)
      strip(s,0,s.len,y+.281,y+.345,.244,.159,light,25)
   }
   for(let t of [-1,1]){
      const x=u+t*1.485
      for(let j=0;j<9;j++)fit(s,x,.183,()=>{
         const y=70.02+j*.669
         rod(0,y,0,0,y+.121,0,.367,j%2?light:stone,12)
      })
      fit(s,x,.217,()=>{
         rod(0,72.644,0,0,73.115,0,.447,cream,12)
         rod(0,73.105,0,0,73.266,0,.509,light,12)
      })
   }
   wall(s,u-1.195,u+1.195,72.31,73.99,.444,m.sunburst,11)
   strip(s,u-1.295,u+1.295,72.293,72.347,.098,.509,deep,11)
   strip(s,u-1.295,u+1.295,73.963,74.031,.509,.114,stone,11)
   for(let t of [-1,1]){
      const x=u+t*1.507
      wall(s,x-.383,x+.383,72.319,73.951,.68,m.wreath,5)
   }
   for(let t of [-1,1])lion(s,u+t*2.94,76.931,.176)
 }
 function upper(s,id){
   const curve=!!s.r,n=id===0?4:id===3?1:curve?1:9,step=s.len/n
   if(!close){
     wall(s,0,s.len,-.15,82.52,0,id===3?m.point:m.bays,curve?(far?7:14):1,n)
     if(id===3&&!far){
       for(let t of [-1,1])fit(s,s.len*.5+t*1.485,.099,()=>{
          rod(0,69.456,0,0,76.475,0,.293,stone,7)
          box(0,73.116,.134,.781,1.011,.536,cream)
          box(0,76.461,.115,.82,.423,.589,light)
       })
       wall(s,s.len*.5-1.118,s.len*.5+1.118,72.381,73.821,.354,light,4)
     }
     if(!far&&!curve){
       for(let j=0;j<n;j++){
         let u=step*(j+.5)
         if(id!==0&&(j===1||j===4||j===7)){
           let l=u-step*.19,r=u+step*.19
           quad(pos(s,l,26.87,.94),pos(s,r,26.87,.94),pos(s,r,57.03,.94),pos(s,l,57.03,.94),m.bays,0,1,26.87/82.51,57.03/82.51)
           for(let side of [-1,1]){
             let a=pos(s,u+step*.37*side,26.87,.01),b=pos(s,u+step*.19*side,26.87,.94)
             if(side===1)[a,b]=[b,a]
             quad(a,b,[b[0],57.03,b[2]],[a[0],57.03,a[2]],m.bays,0,.5,26.87/82.51,57.03/82.51)
           }
           fit(s,u,0,()=>box(0,57.06,.42,step*.77,.2,.92,stone))
         }
         arch(s,u,75.51,step*.335,.26,.09,8)
         for(let h=0;h<8;h++){
           const a=PI*h/8,b=PI*(h+1)/8
           const p=(t,r)=>pos(s,u+r*cos(t),75.51+r*sin(t),.046)
           quad(p(a,step*.335),p(b,step*.335),p(b,.015),p(a,.015),0x455059)
         }
         wall(s,u-step*.335,u+step*.335,69.74,75.51,.046,0x455059)
         wall(s,u-step*.335,u+step*.335,73.24,73.87,.063,bronze)
         wall(s,u-step*.335,u+step*.335,75.42,75.54,.063,metal)
         for(let x of [-.146,.146])wall(s,u+x*step-.071,u+x*step+.071,69.74,75.52,.076,metal)
         fit(s,u-step*.5+.14,0,()=>box(0,73.5,.08,.45,8.44,.2,cream))
       }
     }
     return
   }
   phases(k,function shopFront(){base(s,id,n,step)})
   // Group floors, keeping the exact order of the sash and display seeds.
   const count=curve?5:2
   for(let start=2;start<=19;start+=count)
     phases(k,function floorRun(){upperFloors(start,Math.min(20,start+count))})
   function upperFloors(start,end){
   for(let f=start;f<end;f++){
     const y=storeys[f],Y=storeys[f+1],top=f===19,arcade=f===17||f===18
     const ns=curve?Math.ceil(s.len/(k.eco?.73:.43)):1
     if(arcade&&f===18)continue
     const y0=y+(top?.33:arcade?.44:.52),y1=top?80.77:arcade?75.31:Y-(f===3||f===16?.99:.72)
     const ashlar=f===2,transition=f===3||f===16
     const material=ashlar?stone:cream
     wall(s,0,s.len,y-.004,arcade?78.22:Y,0,material,ns)
     if(arcade&&curve){
       wall(s,0,s.len,75.32,77.577,.164,m.dressed,ns,Math.ceil(s.len/1.13))
       wall(s,0,s.len,77.473,77.893,.186,m.key,ns,Math.ceil(s.len/1.468))
     }
     if(!arcade){
       wall(s,0,s.len,y,y0-.09,.157,material,ns)
       wall(s,0,s.len,y1+.1,Y,.157,material,ns)
       if(f>3&&f<16){
         const course=f%2===0||curve?m.key:m.scroll
         wall(s,0,s.len,y1+.18,Y-.05,.165,course,ns,Math.ceil(s.len/1.93))
         wall(s,0,s.len,y+.045,y+.34,.166,m.scroll,ns,Math.ceil(s.len/1.29))
       }
     }
     for(let j=0;j<n;j++){
       const u=step*(j+.5)
       if(!curve&&id!==0&&(j===1||j===4||j===7)&&f>=6&&f<=13){
         oriel(s,u,step,y,Y,f);continue
       }
       if(arcade&&!curve){
         let r=step*.335
         sash(s,u,2*r,y0,y1,.04,f)
         // Glass fan in the tympanum, bronze transom and matching archivolt.
         for(let a=0;a<12;a++){
           const t=PI*a/12,h=t+PI/12
           const q=(r,a)=>pos(s,u+r*cos(a),y1+r*sin(a),.065)
           quad(q(r,t),q(r,h),q(.04,h),q(.04,t),glass)
         }
         fit(s,u,.125,()=>{
           box(0,y1,0,2*r,.11,.11,bronze)
           box(0,73.6,0,2*r,.81,.12,bronze)
           for(let x of [-r*.44,r*.44])box(x,(y0+y1)/2,0,.116,y1-y0,.12,bronze)
           for(let t of [-1,1]){
             const x=t*r*.44,h=r*.897
             box(x,y1+h/2,.008,.085,h,.089,metal)
             box(0,73.6+.391*t,.049,2*r,.067,.095,0x80674a)
           }
         })
         wall(s,u-r+.035,u+r-.035,73.293,73.907,.203,m.scroll,1,3)
         arch(s,u,y1,r,.32,.18,14)
         if(!k.eco)lion(s,u,75.546+r,.234)
         fit(s,u+step*.5-.3,0,()=>{
           box(0,72.58,.13,.63,6.2,.32,stone);box(0,75.31,.24,.86,.44,.42,light)
           box(0,75.71,.29,.99,.23,.55,cream);box(0,69.7,.18,.85,.36,.47,cream)
         })
         wall(s,u+step*.5-.56,u+step*.5-.04,75.07,75.57,.48,m.rosette)
         wall(s,u+step*.5-.57,u+step*.5-.03,70.041,75.034,.301,m.dressed)
         continue
       }
       const qty=id===3?3:2
       let left=u-step/2
       function pier(right){
         const width=right-left
         if(width<=0)return
         const segs=curve?Math.ceil(width/.33):1
         let mat=material
         if(transition)mat=width>.81?m.wreath:m.flowers
         else if(f>=4&&f!==15&&f!==19)mat=curve||f<6?m.dressed:m.banded
         if(!k.eco&&!curve&&(mat===m.banded||mat===m.dressed)){
           // The coursed returns stand well forward of the stretcher bond.
           // Reveal the outer edges from below even when the relief map
           // itself has become too small to resolve on the screen.
           const bottom=y0-.09,top=y1+.1
           const q=(x,y,d)=>pos(s,left+width*x,y,d)
           function profile(l,r,z,Z,material=mat){
              quad(q(l,bottom,z),q(r,bottom,Z),q(r,top,Z),q(l,top,z),material,l,r)
           }
           if(width<.84||mat===m.dressed){
             const bevel=.024/width
             profile(0,bevel,.22,.245,stone)
             profile(bevel,1-bevel,.245,.245)
             profile(1-bevel,1,.245,.22,deep)
           }else{
             profile(0,.258,.22,.22)
             profile(.258,.29,.22,.116,deep)
             profile(.29,.71,.116,.116)
             profile(.71,.742,.116,.22,stone)
             profile(.742,1,.22,.22)
           }
           strip(s,left,right,bottom,bottom+.017,.125,.22,deep)
           strip(s,left,right,top-.015,top,.213,.112,light)
         }else wall(s,left,right,y0-.09,y1+.1,.157,mat,segs)
         if(!k.eco&&transition&&curve&&width>.81){
           // Raised rim, returned reveals and a projecting weather cap
           // bring out the wreaths when viewed almost tangentially.
           for(let x of [left+.03,right-.03]){
             wall(s,x-.027,x+.027,y0-.094,y1+.108,.214,light)
             quad(pos(s,x-.027,y0-.094,.156),pos(s,x-.027,y0-.094,.214),
                  pos(s,x-.027,y1+.108,.214),pos(s,x-.027,y1+.108,.156),deep)
           }
           strip(s,left,right,y1+.084,y1+.084,.151,.252,deep,segs)
           wall(s,left,right,y1+.084,y1+.173,.252,light,segs)
           strip(s,left,right,y1+.173,y1+.186,.252,.142,cream,segs)
         }
         if(ashlar){
           for(let q=0;q<6;q++){
             const yb=y0-.09+(y1-y0+.19)*q/6,yt=yb+(y1-y0+.19)/6
             wall(s,left,right,yb,yt-.029,.205,q%2?m.vermiculated:cream,segs)
             strip(s,left,right,yb,yb+.018,.144,.207,deep,segs)
           }
         }
       }
       for(let j2=0;j2<qty;j2++){
         const unit=step/qty,xc=u+(j2-(qty-1)*.5)*unit*(curve?.90:.84)
         const width=unit*(curve?(id===3?(j2===1?.53:.34):.50):top?.48:.565)
         pier(xc-width*.5-.094);left=xc+width*.5+.094
         sash(s,xc,width,y0,y1,.055,f)
         if(f===15&&!curve)arch(s,xc,y1-.34,width/2,.17,.216,8)
         if(arcade){
           wall(s,xc-width/2,xc+width/2,73.35,73.88,.098,bronze,4)
           wall(s,xc-width/2,xc+width/2,73.44,73.79,.113,m.scroll,4)
           wall(s,xc-width/2,xc+width/2,75.31,76.48,.177,glass,4)
           wall(s,xc-width/2,xc+width/2,75.28,75.4,.102,bronze,4)
         }
       }
       pier(u+step/2)
       if(!curve&&transition&&j<n-1){
         const cx=u+step/2,radius=step*.141
         wall(s,cx-radius,cx+radius,y0-.09,y1+.1,.187,m.wreath)
         if(!k.eco){
           // The frieze alternates portrait masks with uninscribed panels.
           // Project a raised label over every second medallion.
           if(j%2===1)fit(s,cx,.202,()=>{
              const yy=(y0+y1)*.5
              box(0,yy,0,radius*1.015,.635,.11,deep)
              box(0,yy,.089,radius*.985,.558,.094,light)
              for(const t of [-1,1])box(0,yy+t*.301,.101,radius*1.149,.063,.172,stone)
           })
           strip(s,cx-radius,cx+radius,y0-.081,y0-.045,.181,.342,deep)
           wall(s,cx-radius,cx+radius,y0-.045,y0+.078,.342,stone)
           strip(s,cx-radius,cx+radius,y0+.078,y0+.103,.342,.184,light)
         }
       }
       if(top)fit(s,u,0,()=>box(0,79.58,.13,.49,2.03,.24,stone))
       if(id===3&&arcade){
         for(let side of [-1,1])fit(s,u+side*1.485,.18,()=>{
           rod(0,69.5,0,0,76.44,0,.32,stone,12)
           for(let [Y,r] of [[69.75,.41],[76.37,.43],[76.53,.50]])rod(0,Y-.095,0,0,Y+.095,0,r,cream,12)
         })
       }
     }
   }
   }
 }
 function sash(s,u,w,y,Y,d,f){
   const l=u-w/2,r=u+w/2,n=s.r?(k.eco?2:4):1
   // Shade frame, reveal, two glazed sashes, meeting rail and projected stone sill.
   wall(s,l-.094,r+.094,y-.09,Y+.1,d-.021,0x593927,n)
   // Keep a single tenancy over the whole bent pane. Reserve the high
   // bits of the even UV offset for the floor, leaving daytime detail alone.
   const tag=Math.floor(rnd()*506)*2,tenant=tag+1024*f
   for(let j=0;j<n;j++){
      const x=l+w*j/n,X=l+w*(j+1)/n
      quad(pos(s,x,y,d),pos(s,X,y,d),pos(s,X,Y,d),pos(s,x,Y,d),m.pane,tenant+j/n,tenant+(j+1)/n,0,1,s.r?yaw(s,x):undefined,s.r?yaw(s,X):undefined)
   }
   if(f!==17){
     const h=y+(Y-y)*(.523+rnd()*.077)
     wall(s,l,r,h-.041,h+.041,d+.021,0x4d3428,n)
     if(!k.eco){
        strip(s,l,r,h+.041,h+.057,d+.025,d+.003,0x90775e,n)
        wall(s,l,r,h-.061,h-.037,d+.016,0x35251e,n)
     }
   }
   const edge=d+.102
   if(!k.eco&&(s.r||f===3||f===16)){
      for(let a of [l-.072,r+.029]){
         wall(s,a,a+.043,y-.072,Y+.074,d+.014,0x774229)
         wall(s,a+.028,a+.039,y-.072,Y+.074,d+.031,0xb98a64)
      }
      wall(s,l-.075,r+.076,Y+.018,Y+.057,d+.017,0x97644a,n)
   }
   if(!s.r&&f>2&&f<17&&w>1.13&&tag%48===0){
      fit(s,u+.153,d+.206,()=>{
         box(0,y+.213,0,.727,.424,.53,0xb3a998)
         box(0,y+.203,.272,.644,.306,.027,0x45484a)
         if(!k.eco)for(let j=0;j<6;j++)box(0,y+.086+j*.046,.299,.581,.017,.021,0x858282)
         box(0,y-.005,-.014,.765,.044,.611,deep)
      })
   }
   const sideDepth=!k.eco&&!s.r&&f>=4&&f<15&&d===.055?.22:edge
   for(let [X,D,E] of [[l-.094,d-.021,sideDepth],[r+.094,sideDepth,d-.021]]){
     quad(pos(s,X,y-.09,D),pos(s,X,y-.09,E),pos(s,X,Y+.1,E),pos(s,X,Y+.1,D),deep)
   }
   strip(s,l-.094,r+.094,Y+.098,Y+.098,d-.021,edge,deep,n)
   wall(s,l-.154,r+.154,y-.18,y-.094,edge+.071,light,n)
   strip(s,l-.154,r+.154,y-.094,y-.092,edge+.071,0,stone,n)
 }
 function arch(s,u,y,r,h,d,n){
   for(let j=0;j<n;j++){
     let a=PI*j/n,b=PI*(j+1)/n
     const p=(a,r,z)=>pos(s,u+r*cos(a),y+r*sin(a),z)
     quad(p(a,r+h,d),p(b,r+h,d),p(b,r,d),p(a,r,d),j%2?stone:cream)
     if(close){
       quad(p(a,r,d),p(b,r,d),p(b,r,.038),p(a,r,.038),deep)
       quad(p(a,r+h,.03),p(b,r+h,.03),p(b,r+h,d),p(a,r+h,d),stone)
     }
   }
 }
 function oriel(s,u,w,y,Y,f){
   const halves=[[-.37,0],[-.187,.96],[.187,.96],[.37,0]]
   for(let j=0;j<3;j++){
     let [l,d]=halves[j],[r,D]=halves[j+1]
     let x=(r-l)*w,z=D-d
     const [X,,Z]=pos(s,u+l*w,0,d)
     const e={x:X,z:Z,a:s.a-Math.atan2(z,x),len:Math.hypot(x,z)}
     wall(e,0,e.len,y,Y,0,stone)
     sash(e,e.len/2,e.len-.36,y+.43,Y-.65,.07,f)
     wall(e,0,e.len,Y-.537,Y-.08,.027,m.key)
     strip(e,0,e.len,Y-.1,Y-.06,0,.13,cream)
     wall(e,0,e.len,Y-.06,Y,.13,light)
   }
   if(f===6||f===13){
     const y1=f===6?y:Y
     let p=halves.map(([x,d])=>pos(s,u+x*w,y1,d))
     if(f===6)p.reverse()
     quad(...p,cream)
     fit(s,u,.44,()=>box(0,y1,0,w*.57,.21,1.17,cream))
   }
 }
 function column(s,u,top,r,d){
   fit(s,u,d,()=>{
     const rings=top>8?16:8,segments=k.eco?8:16
     const rise=(top-1.1)/rings
     box(0,.21,0,r*2.32,.42,r*2.18,cream)
     rod(0,.42,0,0,.61,0,r*1.12,light,16)
     for(let j=0;j<rings;j++){
       const R=r*(1-.08*j/rings)*(j%2?1:1.05)
       rod(0,.61+j*rise,0,0,.6+(j+1)*rise,0,R,j%2?m.vermiculated:stone,segments)
     }
     rod(0,top-.49,0,0,top-.31,0,r*1.11,m.scroll,16)
     rod(0,top-.31,0,0,top-.16,0,r*1.18,light,16)
     box(0,top-.08,0,r*2.47,.16,r*2.47,cream)
     // Banded stone courses retain their actual projection on the two
     // avenue doors and on the pair behind the Prow Art Space glazing.
     for(let j=1;j<rings;j+=2){
        const height=.613+j*rise,cap=height+rise-.025
        const rad=r*(1-.08*j/rings),angle=top>8?tau:4.342
        const shaft={x:0,z:0,r:rad,a:-angle/2,len:angle*rad}
        const n=k.eco?9:top>8?22:14
        strip(shaft,0,shaft.len,height-.028,height+.017,-.008,.041,deep,n)
        strip(shaft,0,shaft.len,height+.017,height+.087,.041,.041,m.teeth,n,top>8?10:6)
        if(k.eco)wall(shaft,0,shaft.len,height+.087,cap,.027,m.vermiculated,n,2)
        else for(let i=0;i<n;i++){
           const x=shaft.len*i/n,X=shaft.len*(i+1)/n
           const point=(u,y)=>pos(shaft,u,y,.027)
           quad(point(x,height+.087),point(X,height+.087),point(X,cap),point(x,cap),m.dressed,
             i/4,(i+1)/4,.002,.142)
        }
        strip(shaft,0,shaft.len,cap,cap+.023,.039,-.012,cream,n)
     }
     if(!k.eco)for(let j=0;j<12;j++){
        const a=PI*j/6,X=r*sin(a),Z=r*cos(a)
        rod(X*.806,top-.721,Z*.806,X*1.132,top-.384,Z*1.132,.076,j%2?cream:light,5)
     }
   })
 }
 function inscription(x,y,z,w,h,l,t,W,H){
   quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
     m.lobbyType,l/1024,(l+W)/1024,(512-t-H)/512,(512-t)/512)
 }
 function hall(){
   k.group(ax,0,az,H,()=>{
     const mat=hallMaterial(k,m),color=new T.Color(),blocks=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4()
     const wallColor=0xe1d7c3,shaded=0x867967,belt=0xb8a991,white=0xfaf2df,edge=0xf5e8cc,soot=0x3a332f
     const brass=0xc6a16c,steel=0xbdb5a6,bronze=0x705134,walnut=0x82432b,grain=0x522c20
     // Painting the shape once per element keeps identical surfaces in one
     // batch. The first UV component identifies the physical finish.
     function tone(g,c,kind){
       const n=g.attributes.position.count
       if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n),3))
       const attr=g.attributes.color
       color.setHex(c)
       for(let j=0;j<n;j++)attr.setXYZ(j,color.r,color.g,color.b)
       if(g===blocks)for(let j=0;j<n;j++)g.attributes.uv.setX(j,kind)
     }
     function slab(x,y,z,w,h,d,c,kind=0){
       if(c.isMaterial){box(x,y,z,w,h,d,c);return}
       tone(blocks,c,kind)
       k.add(blocks,mat,matrix.makeScale(w,h,d).setPosition(x,y,z))
     }
     function panel(a,b,c,d,hue,kind=0){
       tone(face,hue,kind)
       quad(a,b,c,d,mat,kind,kind)
     }
     const R=2.049,datum=3.37,rise=1.821
     const roomStart=9.37,roomEnd=12.78,liftEnd=10.213
     const piers=[1.36,4.18,7.,9.37,12.78,15.46,16.842]
     const floor=(x,t,y=floorY)=>[x,y,-t]
     const bound=(a,b,c,d,material=0xe7d6ba)=>panel(floor(...a),floor(...b),floor(...c),floor(...d),material,1)
     const ceilingPt=(a,t,offset=0)=>[-(R-offset)*cos(a),datum+(rise-offset)*sin(a),-t]
     function pave(){
       bound([-R,entryT(-R)],[R,entryT(R)],[R,exitT(R)],[-R,exitT(-R)])
       bound([R,roomStart],[liftEnd,roomStart],[liftEnd,roomEnd],[R,roomEnd])
       for(let i of [0,1]){
         const at=i?exitT:entryT
         let L=i?-1:1
         bound([L*-1.6,at(L*-1.6)-L*.72,.013],[L*1.6,at(L*1.6)-L*.72,.013],
             [L*1.6,at(L*1.6)],[L*-1.6,at(L*-1.6)],0xa7947b)
       }
       for(let s of [-1,1]){
         function wall(t,u){
           let a=[s*R,0,-t],b=[s*R,0,-u]
           if(s===1)[a,b]=[b,a]
           panel(a,b,[b[0],datum,b[2]],[a[0],datum,a[2]],wallColor)
         }
         if(s>0){
           wall(entryT(s*R),roomStart);wall(roomEnd,exitT(s*R))
         }else wall(entryT(-R),exitT(-R))
         // Splayed recesses leading into the two doorway drums.
         for(let j of [0,1]){
           const at=j?exitT:entryT,t0=at(s*R)+(j?-1:1)*.236
           const q0=j?1.852:1.791,t1=at(s*q0)
           let a=[s*R,0,-t0],b=[s*q0,0,-t1]
           if((s<0)!==!!j)[a,b]=[b,a]
           panel(a,b,[b[0],3.629,b[2]],[a[0],3.629,a[2]],belt)
         }
       }
     }
     function ceiling(){
       const N=k.eco?14:26
       for(let j=0;j<N;j++){
         const a=j*PI/N,b=(j+1)*PI/N
         function p(a,t){
           const x=-R*cos(a)
           return ceilingPt(a,t?exitT(x):entryT(x))
         }
         panel(p(a,0),p(a,1),p(b,1),p(b,0),white,2)
       }
       for(let s of [-1,1]){
         const x=s*.697,y=datum+rise*Math.sqrt(1-(x/R)**2)
         const t=entryT(x),u=exitT(x)
         slab(x,y-.044,-(t+u)/2,.257,.151,u-t,edge,2)
         for(let j of [-1,0,1])slab(x+j*.054,y-.125,-(t+u)/2,.017,.018,u-t,soot,3)
       }
       for(let i=0;i<12;i++){
         const t=1.36+i*1.41,y=datum+rise-(i%2?.021:.133)
         rod(0,y-.025,-t,0,y+.056,-t,.135,bronze,12)
         rod(0,y-.041,-t,0,y-.024,-t,.104,m.warm,12)
       }
     }
     function vault(t){
       const N=k.eco?16:28
       for(let j=0;j<N;j++){
         const a=j*PI/N,b=(j+1)*PI/N
         const p=(a,dir,off)=>ceilingPt(a,t+.095*dir,off)
         panel(p(a,-1,.123),p(a,1,.123),p(b,1,.123),p(b,-1,.123),white,2)
         for(let s of [-1,1]){
           let u=s<0?a:b,v=s<0?b:a
           panel(p(u,s,.123),p(v,s,.123),p(v,s,-.005),p(u,s,-.005),belt,2)
         }
       }
     }
     function pier(s,t){
       const x=s*(R-.065)
       slab(x,1.684,-t,.145,3.268,.278,edge)
       slab(x,.184,-t,.199,.244,.354,shaded)
       slab(x,.368,-t,.172,.132,.312,belt)
       if(!k.eco)for(let i=-2;i<=2;i++){
         slab(x-s*.071,1.765,-t+i*.049,.027,2.628,.027,wallColor)
         slab(x-s*.084,1.782,-t+i*.049+.009,.014,2.62,.011,white)
       }
       for(let [h,d,w,v,c] of [[3.072,.183,.324,.117,belt],[3.139,.222,.358,.041,white],[3.236,.237,.365,.167,edge],[3.346,.306,.385,.074,white]]){
          slab(x,h,-t,d,v,w,c)
       }
       slab(x-s*.063,3.393,-t,.121,.043,.26,m.warm)
     }
     function wainscot(s,t,u,index){
       const h=(t+u)*.5,D=u-t,x=s*R
       for(let [y,dep,height,paint,kind] of [[.154,.074,.189,shaded,0],[.28,.059,.037,belt,0],[.751,.046,.049,brass,3],
           [2.221,.048,.039,belt,0],[2.926,.053,.064,edge,0],[3.112,.079,.122,white,0],[3.221,.097,.092,belt,0],[3.289,.119,.061,white,0]]){
           slab(x-s*dep/2,y,-h,dep,height,D-.022,paint,kind)
       }
       // Shallow moulded wall panels with an image in the centre of
       // alternate fields. They stop at the capital of the next pilaster.
       const W=D-.437
       if(W<.282)return
       for(let j of [-1,1]){
          slab(x-s*.027,1.494,-h+j*W/2,.04,1.284,.048,white)
          slab(x-s*.027,1.494+j*.627,-h,.036,.041,W-.043,white)
          slab(x-s*.035,1.494,-h+j*(W-.083)/2,.019,1.194,.012,shaded)
       }
       if(W>1.42&&(s<0||index===1)){
          const j=(index+(s===1?1:0))%3
          k.group(x-s*.046,1.486,-h,-s*PI/2,()=>{
             slab(0,0,.019,.912,1.221,.06,bronze,3)
             slab(0,0,.063,.864,1.174,.049,brass,3)
             slab(0,0,.091,.817,1.139,.017,white)
             quad([-.328,-.478,.108],[.328,-.478,.108],[.328,.478,.108],[-.328,.478,.108],m.guide,(j+.01)/3,(j+.99)/3)
             for(let d of [-1,1])slab(.26*d,.642,.079,.018,.026,.151,bronze,3)
             slab(0,.626,.154,.734,.046,.059,brass,3)
             slab(0,.602,.142,.694,.019,.047,m.warm)
          })
       }
     }
     function elevatorCorridor(){
       // This secondary corridor ends at the stair door. The three
       // elevator pairs are architectural detail at ground level.
       const center=(roomStart+roomEnd)/2,w=roomEnd-roomStart,D=liftEnd-R
       const mid=(R+liftEnd)/2
       for(let s of [-1,1]){
          const t=s===1?roomEnd:roomStart
          slab(mid,1.751,-t-s*.071,D,3.596,.136,wallColor)
          slab(mid,.187,-t+s*.026,D,.226,.068,shaded)
          slab(mid,3.147,-t+s*.081,D,.132,.179,belt)
          slab(mid,3.24,-t+s*.133,D,.064,.282,white)
          slab(mid,3.281,-t+s*.181,D,.022,.163,m.warm)
       }
       slab(mid,3.474,-center,D,.202,w+.196,edge,2)
       for(let i=0;i<3;i++){
          const x=3.567+i*2.541
          slab(x,3.368,-center,2.31,.058,2.738,belt,2)
          slab(x,3.329,-center,2.205,.035,2.644,white,2)
          const r=.417
          for(let t of [-1,1]){
             slab(x+t*r,3.295,-center,.051,.127,r*2,brass,3)
             slab(x,3.296,-center+t*r,r*2,.128,.042,brass,3)
          }
          slab(x,3.253,-center,.793,.031,.785,m.warm)
          for(let j of [-1,0,1])slab(x+.213*j,3.225,-center,.015,.041,.843,brass,3)
       }
       k.group(liftEnd,0,-center,-PI/2,()=>{
          slab(0,1.72,-.098,w,3.484,.196,belt)
          slab(0,1.293,.063,1.45,2.477,.164,bronze,3)
          slab(0,1.293,.155,1.28,2.369,.06,walnut,4)
          for(let y of [.63,1.80]){
             slab(0,y,.184,1.126,.961,.039,grain,4)
             slab(0,y,.211,1.007,.848,.034,walnut,4)
          }
          slab(-.457,1.147,.219,.092,.263,.09,brass,3)
          slab(-.371,1.157,.282,.209,.049,.061,steel,3)
          slab(0,2.73,.038,.471,.229,.096,soot,3)
          inscription(0,2.73,.091,.456,.193,852,0,172,104)
          slab(0,3.147,.048,w,.102,.092,white)
       })
     }
     function liftDoors(i,s){
       const q=3.567+i*2.541,t=s===1?roomEnd:roomStart
       k.group(q,0,-t,s===1?0:PI,()=>{
         // Recessed thresholds and a pair of satin metal leaves, an etched
         // letter at the head, selector lantern and call station.
         const id=i+(s<0?3:0)
         slab(0,1.348,.053,1.604,2.562,.119,soot,3)
         slab(0,.079,.248,1.548,.036,.373,bronze,3)
         slab(0,.097,.253,1.422,.017,.269,steel,3)
         for(let j of [-1,1]){
           slab(j*.346,1.301,.119,.677,2.383,.036,0xad9069,3)
           slab(j*.346,1.287,.139,.563,2.201,.019,bronze,3)
           slab(j*.346,1.287,.154,.527,2.169,.019,0xb59469,3)
           slab(j*.814,1.378,.124,.215,2.638,.232,belt)
           slab(j*.736,1.319,.194,.078,2.434,.207,brass,3)
           slab(j*.916,1.37,.082,.067,2.612,.173,white)
           if(!k.eco)for(let y of [.28,.34,2.227,2.287]){
             slab(j*.343,y,.165,.478,.012,.016,brass,3)
           }
           for(let x of [.142,.547])slab(j*x,1.307,.169,.013,1.876,.011,brass,3)
           if(!k.eco)for(let j2 of [-1,1]){
             box(j*.346+j2*.073,1.302,.186,.021,.228,.013,brass,0,0,-.659*j2)
             box(j*.346+j2*.073,1.481,.186,.021,.228,.013,brass,0,0,.659*j2)
             box(j*.346+j2*.043,1.324,.188,.011,.162,.011,brass,0,0,-.563*j2)
             box(j*.346+j2*.043,1.458,.188,.011,.162,.011,brass,0,0,.563*j2)
           }
         }
         slab(0,2.62,.119,1.937,.197,.279,edge)
         slab(0,2.751,.128,2.012,.064,.31,white)
         slab(0,2.697,.262,1.934,.031,.021,brass,3)
         slab(0,2.611,.256,.223,.189,.042,bronze,3)
         inscription(0,2.609,.287,.198,.16,640+i*128,310+(s<0?1:0)*100,128,94)
         slab(0,2.918,.062,.465,.226,.153,brass,3)
         slab(0,2.918,.148,.426,.181,.036,soot,3)
         inscription(0,2.918,.178,.095,.151,768,0,88,105)
         for(let t of [-1,1]){
           const x=t*.127,y=2.916
           quad([x-.052,y-t*.041,.173],[x+.052,y-t*.041,.173],[x,y+t*.041,.173],[x-.052,y-t*.041,.173],t===1&&i===0?m.warm:0x85725d)
         }
         slab(1.106,1.205,.067,.164,.432,.127,bronze,3)
         slab(1.106,1.205,.143,.136,.384,.049,steel,3)
         for(let j of [-1,1]){
           rod(1.106,1.203+j*.086,.163,1.106,1.203+j*.086,.185,.044,soot,9)
           rod(1.106,1.203+j*.086,.182,1.106,1.203+j*.086,.193,.028,brass,9)
         }
       })
     }
     function desk(){
       // A small security desk faces Fifth and turns the corner toward
       // the lift hall, with stone tops, a cut-back base and bronze trim.
       k.group(1.583,0,-14.48,-PI/2,()=>{
         slab(0,.534,0,2.079,.936,.782,walnut,4)
         slab(0,.138,0,2.122,.141,.813,bronze,3)
         slab(0,.626,.399,1.955,.687,.029,grain,4)
         slab(0,.626,.423,1.918,.648,.029,walnut,4)
         for(let y of [.256,.982])slab(0,y,.402,2.113,.029,.049,brass,3)
         for(let s of [-1,1])slab(s*1.018,.625,.407,.036,.719,.054,brass,3)
         slab(0,1.012,0,2.176,.069,.867,shaded)
         slab(0,1.064,0,2.123,.053,.849,0x393331,4)
         // PC terminal, foot, rear vents, dial pad and visitor book.
         slab(.526,1.11,-.108,.306,.031,.237,soot,3)
         slab(.526,1.259,-.122,.062,.297,.057,soot,3)
         slab(.526,1.426,-.115,.516,.361,.078,soot,3)
         for(let j=-2;j<=2;j++)slab(.526,1.475+j*.019,-.067,.31,.008,.017,0x1c2020,3)
         slab(-.728,1.143,.205,.342,.083,.226,grain,4)
         slab(-.728,1.188,.207,.322,.031,.218,white)
         for(let j=0;j<3;j++)slab(-.728,1.207,.151+j*.043,.233,.006,.006,shaded)
         slab(-.207,1.111,.307,.447,.031,.134,0x40322a,3)
         slab(-.207,1.173,.302,.366,.127,.037,0x433424,3)
         inscription(-.207,1.176,.326,.353,.074,0,232,512,67)
         slab(0,.604,.453,1.167,.379,.047,grain,3)
         inscription(0,.602,.486,1.061,.312,0,310,640,169)
       })
       k.group(-1.571,0,-7.409,PI*.64,()=>{
         for(let [y,h,r] of [[.077,.051,.204],[.128,.067,.121],[.195,.071,.071],[.266,2.61,.019]])rod(0,y,0,0,y+h,0,r,brass,12)
         k.sphere(0,2.867,0,.052,.066,.052,brass)
         const point=(u,v)=>[.023+u*(.298+.105*v)+.046*sin(v*9+u*4),2.748-v*1.322-u*.377,.089*sin(u*15+v*2.3)+.032*cos(u*11+v*3.1)]
         const N=k.eco?8:18
         for(let i=0;i<N;i++)for(let j=0;j<6;j++){
            let a=i/N,b=(i+1)/N,v=j/6,V=(j+1)/6
            quad(point(a,V),point(b,V),point(b,v),point(a,v),m.silk,v,V,a,b)
         }
       })
     }
     phases(k,pave,ceiling,elevatorCorridor,desk)
     for(let i=0;i<3;i++)for(let s of [-1,1])phases(k,function lift(){liftDoors(i,s)})
     for(let i=0;i<piers.length;i++)phases(k,function hallBay(){
       const t=piers[i]
       vault(t)
       for(let s of [-1,1]){
         pier(s,t)
         if(i!==3||s<0)wainscot(s,t,i===piers.length-1?exitT(s*R):piers[i+1],i)
         if(!i)wainscot(s,entryT(s*R),t,-1)
       }
     })
     phases(k,function disposeHall(){blocks.dispose()})
   })
 }
 function portal(s,u,step){
   const w=step*.68,r=w/2,fifth=s===plan[4]
   // The 1985 stainless frames and overhead drum are retained on both
   // avenues. Their glazed leaves are modelled parked to the sides so the
   // two entrances read as open all the way through from the sidewalk.
   const steel=0xaaa69d,chrome=0xd1cabe,dark=0x474744,smoked=0x282b2c
   const rad=.994,cx=-.061,top=3.413
   const xy=(a,y,d)=>pos(s,u+sin(a)*d,y,cx+cos(a)*d)
   for(let i=0;i<32;i++){
      const a=tau*i/32,b=tau*(i+1)/32
      for(let [y,Y,d,col] of [[2.551,2.592,rad+.028,dark],[2.592,2.654,rad,chrome],[2.654,2.999,rad,steel],[2.999,3.051,rad+.024,chrome]]){
         quad(xy(a,y,d),xy(b,y,d),xy(b,Y,d),xy(a,Y,d),col)
      }
      const roof=xy(0,3.051,0),soffit=xy(0,2.556,0)
      quad(xy(a,3.051,rad+.024),xy(b,3.051,rad+.024),roof,roof,steel)
      quad(xy(b,2.556,rad+.028),xy(a,2.556,rad+.028),soffit,soffit,dark)
   }
   fit(s,u,cx,()=>{
     k.night?.light(0,2.68,.813,0xffd997,1.645,'store')
     k.night?.light(0,2.57,-1.571,0xffd498,1.23,'store')
      for(let i of [-1,1]){
         const x=i*(r+1)/2,W=r-1
         box(x,1.299,.032,W,2.495,.018,m.smoke)
         box(i*(r-.037),1.731,.011,.109,3.414,.168,chrome)
         box(x,2.801,.013,W+.016,.447,.124,steel)
         box(x,1.106,.028,W,.073,.076,chrome)
         box(x,.147,.016,W,.161,.086,steel)
         box(i*.996,1.326,.059,.084,2.683,.105,steel)
         box(i*.858,1.329,-.116,.027,2.446,1.168,m.smoke)
         for(let z of [-.697,.484]){
            box(i*.861,1.329,z,.068,2.464,.058,chrome)
            rod(i*.828,.979,z,i*.828,1.384,z,.018,dark,6)
         }
         for(let y of [.161,1.087,1.202,2.51])box(i*.866,y,-.106,.068,.051,1.188,y<.5?steel:chrome)
         for(let j of [-1,1])rod(.511*i,2.528,j*.499,.511*i,2.559,j*.499,.086,m.warm,10)
         const marker=(r+.989)*.5
         box(i*marker,2.799,-.068,.528,.235,.072,0xe0d8ca)
         k.group(i*marker,2.797,-.11,PI,()=>inscription(0,0,0,.369,.182,544,0,206,106))
         // Bright linear returns hold against the dark glazing from inside.
         for(let j of [-1,1]){
            box(i*(r+.141),1.788,j*.091,.282,3.598,.111,cream)
            box(i*(r+.157),2.914,j*.083,.323,.091,.201,light)
         }
      }
      box(0,top,0,w,.061,.113,steel)
      box(0,3.224,-.033,w,.431,.025,m.smoke)
      for(let i of [-1,1])box(i*.973,3.227,0,.051,.398,.083,steel)
      inscription(0,2.829,rad+.028,.535,.272,fifth?0:256,0,256,124)
      inscription(0,3.717,.062,2.523,.217,0,128,1024,96)
      // A half-round fanlight, its narrow concentric steel ring and two
      // radial stays. The deep masonry embrasure is also visible indoors.
      const outer=Math.min(r,1.917)
      for(let j=0;j<24;j++){
         const a=j*PI/24,b=a+PI/24
         const p=(t,r,z)=>[r*cos(t),top+r*.922*sin(t),z]
         const center=[0,top,-.037]
         quad(p(a,outer,-.037),p(b,outer,-.037),center,center,m.smoke)
         quad(p(b,outer,-.047),p(a,outer,-.047),center,center,m.smoke)
         const reach=j%3===0?.233:.199
         quad(p(b,outer,reach),p(a,outer,reach),p(a,outer+.371,reach),p(b,outer+.371,reach),j%2?cream:stone)
         quad(p(a,outer,.207),p(b,outer,.207),p(b,outer,-.163),p(a,outer,-.163),0x938675)
         if(j%3===0){
           quad(p(a,outer+.371,.191),p(a,outer+.371,reach),p(a,outer,reach),p(a,outer,.193),deep)
           quad(p(b,outer+.371,reach),p(b,outer+.371,.191),p(b,outer,.193),p(b,outer,reach),stone)
         }
         // Close the plaster above the two oblique doorway heads.
         const x=outer*cos(a),X=outer*cos(b)
         quad(p(a,outer,-.114),p(b,outer,-.114),[X,5.375,-.114],[x,5.375,-.114],cream)
         quad(p(b,outer,.141),p(a,outer,.141),[x,5.334,.141],[X,5.334,.141],stone)
         rod(...p(a,1.051,.017),...p(b,1.051,.017),.024,chrome,5)
         if(j===6||j===18)rod(...p(a,1.051,.017),...p(a,outer,.017),.027,steel,5)
         rod(...p(a,outer,.017),...p(b,outer,.017),.037,dark,5)
      }
      for(let i of [-1,1])box(i*1.051,top-.198,.017,.052,.397,.056,steel)
      for(let i of [-1,1])box(i*(outer+.176),4.445,.011,.364,1.911,.245,stone)
   })
   for(let side of [-1,1])column(s,u+side*(r+.35),5.37,.385,.18)
   fit(s,u,.13,()=>{
     box(0,5.38,0,step+.17,.17,1.33,light)
     box(0,5.73,.08,step+.11,.55,1.14,cream)
     box(0,6.02,.16,step+.31,.13,1.42,light)
     box(0,6.16,.16,step+.58,.15,1.51,stone)
     box(0,7.8,-.47,step*.86,3.22,.37,stone)
   })
   for(let j=-5;j<=5;j++){
     let x=u+j*step*.085
     wall(s,x-.191,x+.191,5.53,5.93,.793,j%2?m.sunburst:m.rosette)
   }
   for(let j=0;j<32;j++){
     const a=tau*j/32,b=tau*(j+1)/32
     const point=(r,t,z)=>pos(s,u+r*cos(t),7.79+r*sin(t),z)
     quad(point(1.18,a,-.078),point(1.18,b,-.078),point(.015,b,-.078),point(.015,a,-.078),glass)
     const rr=j%4===1?1.731:1.431,D=j%4===1?.291:.194
     quad(point(rr,a,D),point(rr,b,D),point(1.13,b,D),point(1.13,a,D),j%2?stone:cream)
     quad(point(1.13,a,.19),point(1.13,b,.19),point(1.13,b,-.09),point(1.13,a,-.09),deep)
     quad(point(rr,a,-.22),point(rr,b,-.22),point(rr,b,D),point(rr,a,D),stone)
     if(j%4===1)for(let t of [a,b]){
         const c=t===a?1.131:rr,d=t===a?rr:1.131
         quad(point(c,t,.188),point(d,t,.188),point(d,t,D),point(c,t,D),deep)
     }
     quad(point(1.16,a,D+.036),point(1.16,b,D+.036),point(1.12,b,D+.014),point(1.12,a,D+.014),light)
     quad(point(1.12,b,D+.014),point(1.12,a,D+.014),point(1.12,a,.188),point(1.12,b,.188),deep)
   }
   fit(s,u,.017,()=>{
     for(let i of [-1,1]){
       box(i*1.94,7.18,0,.55,1.86,.47,cream)
       box(i*1.94,8.2,.11,.716,.21,.59,stone)
       box(i*1.94,7.674,.219,.592,.54,.303,stone)
       box(i*1.94,6.371,.144,.78,.211,.543,cream)
       box(i*1.94,6.602,.141,.681,.255,.47,light)
       for(let j=-2;j<=2;j++)box(i*1.94+.096*j,7.012,.308,.068,.601,.162,stone,.0,-.097)
       for(let j=-3;j<=3;j++)rod(i*1.94+j*.077,7.974-.064*cos(j*.52),.391,i*1.94+(j+1)*.077,7.974-.064*cos((j+1)*.52),.391,.042,light,5)
     }
     box(0,7.79,-.023,.085,2.33,.087,bronze);box(0,7.79,-.023,2.33,.085,.088,bronze)
   })
   for(let t of [-1,1])wall(s,u+t*1.94-.264,u+t*1.94+.264,7.476,7.887,.397,m.sunburst)
   for(const side of [-1,1]){
     let x=u+side*step*.5
     fit(s,x,.259,()=>{
       box(0,1.61,0,.61,.395,.072,bronze);box(0,1.61,.045,.567,.347,.029,gold)
       box(0,1.61,.068,.538,.324,.026,metal)
       box(0,2.84,.016,.188,.417,.124,metal)
       rod(0,2.88,.02,0,2.88,.392,.029,bronze)
       rod(0,2.78,.364,0,3.29,.364,.118,m.warm,8)
       for(let y of [2.76,3.31])rod(0,y-.035,.364,0,y+.035,.364,.168,bronze,8)
       for(let i=0;i<4;i++)rod(.123*cos(PI*i/2),2.78,.364+.123*sin(PI*i/2),.123*cos(PI*i/2),3.28,.364+.123*sin(PI*i/2),.014,metal,5)
     })
     wall(s,x-.268,x+.268,1.485,1.734,.386,s===plan[2]?m.BROADWAY:m['175  FIFTH'])
   }
 }
 // The northmost window on each avenue belongs to the Prow Art Space.
 // 0 = mobile, 1 = botanical, 2 = cosmetics, 3 = tea. The centre of each
 // long run remains the open arched entrance and through lobby.
 function storefront(s,id,j,u,w,brand,door){
   const cut=k.section,ink=0x14151b,lacquer=0x302e30,paper=0xe4decf
   const rim=[0xffc624,0x93ab6e,0xd19496,0xe19e4d][brand]
   const board=[0x27242d,0x30463c,0x171617,0x463329][brand]
   const wood=[0x82786b,0xad8461,0x443639,0x9a6241][brand]
   const turn=(id===4?1:-1)*(j%2?1:-1),end=id===4&&j===8
   // Plane on a cropped region of the shared sheet. Two pixels of inset
   // stay inside the printed bleed, even when approaching along the walk.
   function print(x,y,z,W,H,U,V,A,B){
      const a=x-W*.5,b=x+W*.5,c=y-H*.5,d=y+H*.5
      quad([a,c,z],[b,c,z],[b,d,z],[a,d,z],m.storefronts,
        (U+3)/1024,(U+A-3)/1024,1-(V+B-3)/1024,1-(V+3)/1024)
   }
   const badge=(x,y,z,W)=>print(x,y,z,W,W*.51,brand*256,888,256,136)
   function ad(x,y,W,style){
      const H=W*1.24
      cut(x,y,-.871,W+.078,H+.078,.198,board,31)
      cut(x,y,-.764,W+.016,H+.015,.042,metal,31)
      print(x,y,-.735,W,H,256*brand,256+style*316,256,316)
      for(let a of [-1,1])cut(x+a*(W*.5+.027),y,-.747,.021,H,.027,m.warm,31)
   }
   function pocket(x,y,z,index){
      // Pocket phones on security posts, two rows of plant-extract flasks,
      // lip colour columns or tins and cups. Distant renders skip this pass.
      if(brand===0){
         const black=index%2
         cut(x,y+.049,z-.016,.136,.098,.122,black?paper:lacquer,23)
         cut(x,y+.164,z+.031,.131,.218,.03,black?ink:0xefe6ce,31,0,-.219)
         cut(x,y+.167,z+.049,.114,.179,.012,[0xe78b37,0x4a84a6,0x808e6d,0x974b54][index%4],31,0,-.219)
         cut(x,y+.007,z+.116,.104,.014,.059,0xfee8bb,23)
      }else if(brand===1){
         const height=[.176,.227,.127][index%3],c=[0x3c5839,0xd6b06e,0x81391e][index%3]
         cut(x,y+height/2,z,.098,height,.093,c,23)
         cut(x,y+.512*height,z+.047,.091,.47*height,.011,paper,16)
         cut(x,y+height+.019,z,.072,.039,.069,index%2?ink:rim,23)
      }else if(brand===2){
         cut(x,y+.041,z,.054,.082,.054,ink,23)
         cut(x,y+.099,z,.044,.035,.044,gold,23)
         cut(x,y+.151,z,.038,.072,.038,[0xaf193f,0xd05245,0x971830,0x861844,0xec8a58][index%5],23,0,0,-.09)
      }else{
         cut(x,y+.118,z,.161,.236,.16,[0x7c5c3e,0x9a9856,0x812d24][index%3],23)
         cut(x,y+.113,z+.081,.142,.082,.01,light,16)
         cut(x,y+.245,z,.17,.023,.17,steel,23)
      }
   }
   const steel=0xa1a59a
   function display(){
     const W=w*.72,X=.056*w*turn,Y=brand===2?.852:.936
     // Recessed feet and under-counter light recess. A back bar of shelving
     // on one side leaves the print visible from a passing bicycle.
     cut(X,.537,-.47,W-.15,.249,.39,ink,23)
     cut(X,(Y+.6)*.5,-.486,W,Y-.599,.547,wood,23)
     cut(X,Y+.046,-.486,W+.078,.101,.62,brand===2?ink:paper,31)
     cut(X,Y+.015,-.173,W+.029,.024,.013,rim,16)
     cut(X,Y-.173,-.199,.366,.242,.058,board,31)
     badge(X,Y-.172,-.162,.34)
     const U=X-turn*W*.241
     ad(U,2.349,1.566,(Math.floor(j*.5)+(id===2?1:0))%2)
     const V=X+turn*W*.269,F=W*.378
     for(let i=0;i<3;i++){
       const y=1.312+.487*i
       cut(V,y,-.803,F,.068,.286,brand===0?steel:wood,31)
       cut(V,y-.041,-.712,F*.94,.015,.016,m.warm,28)
       for(let h=0;h<5;h++){
          const H=.265+.056*cos(j*3+i+h),C=[board,rim,paper,wood,bronze][(j*7+i*3+h)%5]
          cut(V+(h-2)*F*.187,y+.034+H/2,-.845,F*.153,H,.197,C,23)
          if(!k.eco)cut(V+(h-2)*F*.187,y+.204,-.741,F*.105,.077,.016,paper,16)
       }
     }
     const count=brand===0?5:brand===1?7:brand===2?9:6
     const c=Y+.096,dx=brand===2?.095:brand===1?.145:.252
     const gap=W*.175
     for(let side of [-1,1]){
        const M=X+side*gap,N=Math.ceil(count*.5),height=side===turn?.07:.168
        cut(M,c+.5*height,-.383,dx*N+.117,height,.281,brand===2?board:paper,23)
        for(let a=0;a<N;a++)pocket(M+dx*(a-(N-1)*.5),c+height,-.386,a+j+(side===1?3:0))
     }
     // Small hanging pendants and dimmer tracks at the head of the window.
     for(let a of [-1,1]){
        const p=a*w*.32,y=3.098+a*.111*turn
        cut(p,(y+3.57)/2,-.51,.015,3.57-y,.015,ink,19)
        cut(p,y,-.51,.134,.18,.137,lacquer,27)
        cut(p,y-.096,-.51,.122,.021,.125,m.warm,27)
     }
   }
   function entry(){
      const side=w*.333
      // The doors here belong to the stores. Only the big arched pair
      // farther along the façade leads into the playable through hall.
      // A three-metre reveal continues past the lock stile. Flare the
      // back room after the plate-glass returns to leave a central aisle,
      // with lit shelf bands and a sign at the rear. This depth fits both
      // sides at the tight northern end, short of the vaulted hall.
      cut(0,.055,-1.827,1.791,.11,3.508,0x898174,23)
      cut(0,.118,-.957,1.482,.018,1.42,0x292729,23)
      cut(0,1.518,-3.601,3.256,3.032,.101,board,16)
      cut(0,2.85,-2.366,3.227,.134,2.498,0x655c56,8)
      cut(0,2.85,-.659,1.83,.134,1.117,metal,8)
      cut(0,1.254,-3.339,2.715,1.488,.39,0x231f20,31)
      cut(0,2.319,-3.518,2.753,.561,.119,board,31)
      badge(0,2.34,-3.446,.94)
      for(let i=0;i<4;i++){
         const Y=.623+i*.424
         cut(0,Y,-3.038,2.667,.044,.33,wood,31)
         cut(0,Y-.034,-2.89,2.546,.017,.046,m.warm,24)
         for(let n=0;n<8;n++){
           const x=(n-3.5)*.313,h=.173+.139*(.5+.5*cos(n*11.5+j+i*4))
           cut(x,Y+.022+h*.5,-3.032,.273,h,.214,[board,rim,paper,wood,0x86705f][(n+3*i+j)%5],23)
           if(!k.eco)cut(x,Y+.16,-2.917,.176,.057,.021,i%2?steel:paper,16)
         }
      }
      for(let a of [-1,1]){
        cut(a*(w*.25+.441),1.858,-1.072,w*.5-.882,3.56,.096,board,19)
        cut(a*.917,1.501,-.705,.072,2.905,1.019,board,19)
        cut(a*1.58,1.507,-2.315,.113,2.969,2.39,wood,3)
        cut(a*1.212,.055,-2.32,.633,.11,2.418,0x756657,4)
        cut(a*1.297,.506,-2.081,.49,.818,1.989,wood,23)
        cut(a*1.281,.965,-2.081,.556,.117,2.063,paper,31)
        cut(a*.634,2.775,-2.311,.147,.037,2.069,m.warm,27)
        cut(a*1.484,1.857,-2.244,.148,1.497,2.183,board,19)
        for(let i=0;i<4;i++){
           const z=-1.44-i*.399
           cut(a*1.241,1.123,z,.201,.204,.217,[rim,paper,steel,lacquer][(i+j)%4],23)
           cut(a*1.411,1.905,z,.099,1.163,.307,i%2?rim:wood,31)
        }
        ad(a*side,1.964,.997,a===turn?1:0)
        cut(a*side,.371,-.579,w*.265,.588,.753,wood,23)
        cut(a*side,.685,-.579,w*.272,.044,.769,light,31)
        for(let i=0;i<3;i++)pocket(a*side+(i-1)*.24,.707,-.44,i+j)
        cut(a*.902,1.482,-.047,.096,2.967,.211,metal,31)
        cut(a*.876,1.352,.067,.014,2.49,.026,gold,16)
        cut(a*.438,.196,-.031,.804,.226,.144,bronze,31)
        for(let y of [.832,1.397])cut(a*.119,y,.059,.052,.052,.213,gold,31)
        rod(a*.119,.747,.174,a*.119,1.498,.174,.022,gold,6)
        cut(a*.386,2.632,.021,.373,.113,.101,steel,31)
      }
      cut(0,1.386,-.023,.059,2.772,.165,bronze,31)
      cut(0,2.805,-.02,1.803,.172,.219,metal,31)
      cut(0,2.757,.105,1.757,.022,.045,gold,31)
      cut(0,3.166,-.687,1.988,.568,.233,board,31)
      cut(0,3.051,-.547,1.467,.049,.085,m.warm,31)
      badge(.457,1.745,-.098,.501)
   }
   fit(s,u,0,()=>{
      k.night?.light(0,2.55,.239,[0xffd39a,0xffdfa7,0xffddcd,0xffbf73][brand],1.1,'store')
      if(!door)cut(0,1.858,-1.072,w,3.56,.096,board,16)
      cut(0,3.546,-.568,w,.124,.954,lacquer,24)
      if(!door)cut(0,.358,-.593,w,.114,.952,wood,20)
      for(let a of [-1,1])cut(a*(w*.5-.064),1.793,-.594,.108,3.38,.942,bronze,19)
      if(!end){
        // Box signage bridges the glazing bars at the transom. Its lower
        // return, brass drip lip and inked margin read from either sidewalk.
        cut(0,4.331,.036,w-.111,1.246,.173,ink,31)
        cut(0,3.735,.095,w-.147,.064,.198,board,31)
        cut(0,3.723,.206,w-.177,.027,.031,gold,31)
        print(0,4.342,.129,w-.216,1.095,(brand%2)*512,(brand>>1)*128,512,128)
      }else{
        cut(0,4.32,-.219,w-.072,1.178,.14,board,16)
        for(let i=0;i<7;i++)cut(0,3.843+.167*i,-.153,w-.092,.092,.054,wood,24)
      }
      if(door)entry()
      else display()
   })
 }
 function securityGate(s,u,w){
    fit(s,u,0,()=>{
       const cut=k.section
       cut(0,1.808,-.17,w,3.466,.222,0x36393d,16)
       for(let i=0;i<35;i++){
         cut(0,.165+i*.096,-.046,w-.102,.071,.054,i%4?0x43484b:0x484947,24)
       }
       for(let a of [-1,1])cut(a*(w*.5-.049),1.794,.022,.114,3.438,.142,metal,19)
       cut(0,.112,.028,w,.121,.127,bronze,23)
       cut(0,3.403,.016,w,.263,.25,0x41403e,27)
       cut(0,1.701,-.014,.05,3.246,.061,0x6c6864,19)
       cut(0,.196,.055,.228,.19,.115,metal,31)
    })
 }
 function officeFan(s,u,w,j){
    fit(s,u,0,()=>{
       const cut=k.section,x=.208*w*(j%2?1:-1)
       cut(x,6.292,-.046,1.154,.637,.472,0xb3ad9f,31)
       cut(x,6.304,.195,1.039,.526,.038,0x484847,31)
       cut(x,5.98,.013,1.267,.068,.471,0x776959,31)
       for(let i=-4;i<5;i++)cut(x,6.311+.053*i,.226,.957,.018,.043,0x999792,24)
       for(let a of [-1,1])cut(x+a*.406,6.293,.248,.04,.537,.018,0xc9c4b6,19)
    })
 }
 function gallery(s,u,w,index){
   // Two different archival prints sit just south of the curved point.
   fit(s,u,-.6,()=>{
     k.night?.light(0,2.86,.797,index%2?0xffcf86:0xffe4ac,1.1,'store')
     box(0,2.503,-.48,w-.044,5.04,.074,index%2?0x765945:0x483f36)
     box(0,.37,0,w,.092,.99,cream)
     box(0,4.94,0,w,.087,.99,metal)
     for(let side of [-1,1]){
       box(side*(w*.5-.04),2.59,0,.093,4.68,.94,bronze)
       box(side*w*.271,4.83,.01,w*.34,.04,.074,m.warm)
     }
     const j=index===0?0:2
     box(0,2.336,.15,2.093,3.108,.071,metal)
     box(0,2.336,.216,2.011,3.026,.081,light)
     quad([-.962,.887,.26],[.962,.887,.26],[.962,3.785,.26],[-.962,3.785,.26],m.guide,(j+.006)/3,(j+.994)/3)
     box(0,.626,.082,2.861,.412,.673,0x554940)
     for(let t of [-1,1])rod(t*.892,3.864,.128,t*.892,4.892,.128,.017,bronze,5)
     for(let t of [-1,1])box(t*1.424,2.429,-.219,.076,4.041,.066,m.warm)
   })
 }
 // The two columns at 23rd Street stand in front of the storefront,
 // uninterrupted by the stone fascia along either side of the building.
 // Keep the rear arc inside the leaded sash. Each band shares its final
 // edge with the first edge of the following course.
 function pointColumn(s,x){
   fit(s,x,-.24,()=>{
     // Clip the two aisle corners of the foot to stay behind the
     // display glass. A square plinth pierced both sides of the kiosk.
     const w=.619,h=.267,corners=[[-h,w],[h,w],[w,h],[w,-h],[h,-w],[-h,-w],[-w,-h],[-w,h]]
     const centre=[0,.42,0]
     for(let j=0;j<8;j++){
        const [x,z]=corners[j],[X,Z]=corners[(j+1)%8],a=[x,.42,z],b=[X,.42,Z]
        quad([x,0,z],[X,0,Z],b,a,cream)
        quad(a,b,centre,centre,cream)
     }
     // Reuse one strip around the exposed part of the shaft. The seam
     // falls behind the glass and every course has its own UV rectangle.
     const ns=k.eco?8:16,arc=new T.BufferGeometry(),count=(ns+1)*2
     const points=new T.BufferAttribute(new Float32Array(count*3),3)
     const normals=new T.BufferAttribute(new Float32Array(count*3),3)
     const uv=new T.BufferAttribute(new Float32Array(count*2),2)
     const dx=[],dz=[],indices=[]
     for(let i=0;i<=ns;i++){
       const a=5.006*(i/ns-.5),j=2*i
       dx.push(sin(a));dz.push(cos(a))
       if(i<ns)indices.push(j,j+2,j+3,j,j+3,j+1)
     }
     arc.setAttribute('position',points);arc.setAttribute('normal',normals)
     arc.setAttribute('uv',uv);arc.setIndex(indices)
     function lap(y,Y,r,R,mat,repeat=1,V=0,W=1){
       const slope=(r-R)/(Y-y),k0=1/Math.hypot(1,slope)
       for(let j=0;j<=ns;j++){
         const i=j*2,u=repeat*j/ns,tx=dx[j],tz=dz[j]
         points.setXYZ(i,r*tx,y,r*tz);points.setXYZ(i+1,R*tx,Y,R*tz)
         normals.setXYZ(i,k0*tx,k0*slope,k0*tz);normals.setXYZ(i+1,k0*tx,k0*slope,k0*tz)
         uv.setXY(i,u,V);uv.setXY(i+1,u,W)
       }
       k.add(arc,mat)
     }
     lap(.415,.511,.612,.616,stone)
     lap(.511,.596,.616,.537,light)
     lap(.596,.637,.537,.511,deep)
     for(let j=0;j<16;j++){
        const y=.637+j*.524,Y=y+.524,r=.511-j*.00236,R=r-.00236
        if(j%2){
           lap(y,y+.037,r,r+.052,deep)
           if(!k.eco)lap(y+.037,y+.108,r+.052,r+.052,m.teeth,8)
           lap(y+(k.eco?.037:.108),Y-.039,r+.052,R+.044,k.eco?m.vermiculated:m.dressed,
               k.eco?2:4,.002,k.eco?.998:.142)
           lap(Y-.039,Y,R+.044,R,light)
        }else lap(y,Y,r,R,stone)
     }
     lap(9.021,9.083,.47324,.552,cream)
     lap(9.083,9.316,.552,.587,m.scroll,2)
     lap(9.316,9.394,.587,.613,light)
     box(0,9.464,0,1.308,.14,1.308,cream)
     if(!k.eco)for(let i=-4;i<=4;i++){
        const a=PI*i/6,X=sin(a),Z=cos(a)
        rod(X*.464,8.849,Z*.464,X*.602,9.249,Z*.602,.082,i%2?cream:light,5)
     }
   })
 }
 // Three bent lights replace the undivided mirror. Use the same
 // double-hung timber and glass as the upper storeys. Explicit seeds
 // keep every office above this one unchanged.
 function pointedSashes(s,l,r,c){
   const ns=k.eco?15:22,ink=0x28231f,brass=0xac9072
   const points=[l,c-1.37,c+1.37,r]
   wall(s,l,r,-.131,9.552,-.69,ink,ns)
   strip(s,l,r,.073,.151,-.69,-.364,deep,ns)
   wall(s,l,r,.151,.428,-.364,0x443e36,ns)
   strip(s,l,r,.428,.474,-.364,-.59,bronze,ns)
   // Dark bronze panels, recessed behind both stone drums.
   wall(s,l,r,4.536,5.776,-.488,0x42392f,ns)
   wall(s,l,r,5.827,5.991,-.453,metal,ns)
   strip(s,l,r,9.246,9.311,-.516,-.356,deep,ns)
   wall(s,l,r,9.311,9.545,-.356,m.teeth,ns,21)
   for(let y of [4.547,5.655,5.796]){
     strip(s,l,r,y-.064,y-.05,-.567,-.403,ink,ns)
     wall(s,l,r,y-.05,y+.018,-.403,bronze,ns)
     wall(s,l,r,y+.018,y+.046,-.399,brass,ns)
     strip(s,l,r,y+.046,y+.082,-.399,-.513,0x675449,ns)
   }
   function jamb(x,f,h,d,a,b,mat){
      fit(s,x,d,()=>k.section(0,(f+h)*.5,0,a,h-f,b,mat,19))
   }
   function pane(a,b,lo,hi,d,tag,n){
     for(let i=0;i<n;i++){
       const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
       quad(pos(s,p,lo,d),pos(s,q,lo,d),pos(s,q,hi,d),pos(s,p,hi,d),
         m.pane,tag+i/n,tag+(i+1)/n,0,1,yaw(s,p),yaw(s,q))
     }
   }
   for(let j=0;j<3;j++){
      const a=points[j],b=points[j+1],w=b-a,h=(a+b)/2,n=k.eco?3:5
      const cells=j===1?1:2,v=w/cells
      for(let i=0;i<cells;i++){
         const p=a+i*v,q=p+v
         pane(p,q,.445,3.132,-.573,132+78*j+34*i,n)
         pane(p,q,3.208,4.511,-.569,152+78*j+34*i,n)
         pane(p,q,5.933,9.274,-.547,1024+122+166*j+42*i,n)
         wall(s,p,q,7.418,7.497,-.469,metal,n)
         strip(s,p,q,7.497,7.512,-.469,-.533,brass,n)
         if(i){
            jamb(p,.439,4.51,-.505,.093,.154,metal)
            jamb(p,5.916,9.297,-.484,.096,.153,metal)
            jamb(p,5.949,9.281,-.394,.021,.018,brass)
         }
      }
      // Raised fields with small roundels under the curved meeting rail.
      const left=a+(j?.651:.171),right=b-(j===2?.171:.651),span=right-left
      wall(s,left,right,4.746,5.467,-.467,0x211f1e,n+1)
      for(let y of [4.736,5.497])wall(s,left,right,y-.019,y+.019,-.447,brass,n+1)
      for(let p of [left,right])jamb(p,4.739,5.498,-.423,.043,.088,bronze)
      const middle=(left+right)*.5
      fit(s,middle,-.348,()=>{
         k.section(0,5.123,-.047,span-.14,.517,.069,bronze,31)
         k.plane(0,5.123,.001,span-.181,.477,0x322e27)
         quad([-.214,4.909,.012],[.214,4.909,.012],[.214,5.337,.012],[-.214,5.337,.012],m.rosette)
         if(!k.eco)for(let side of [-1,1]){
            const size=.5*span-.449
            k.plane(side*(.277+.5*size),5.122,.019,size,.035,brass)
         }
      })
      wall(s,a,b,3.089,3.221,-.436,metal,n+3)
      wall(s,a,b,3.191,3.218,-.413,brass,n+3)
      wall(s,a,b,8.638,8.719,-.458,bronze,n+3)
      wall(s,a,b,8.694,8.72,-.437,brass,n+3)
      if(!k.eco){
         // Separate straight iron glazing bars behind the columns, and
         // thin rolled stops grouping the clerestory panes.
         for(let i=1;i<4;i++)jamb(a+i*w/4,8.718,9.264,-.469,.039,.067,bronze)
         for(let t of [-1,1])jamb(h+t*w*.252,3.224,4.512,-.491,.046,.067,bronze)
      }
   }
   for(let p of [l+.382,r-.382]){
      jamb(p,.038,9.529,-.399,.128,.402,metal)
      jamb(p,.391,9.386,-.181,.051,.038,bronze)
   }
 }

 function base(s,id,n,step){
   const curve=!!s.r,ns=curve?Math.ceil(s.len/.32):1
   const shopDoor=j=>id===0&&(j===0||j===n-1)||id===2&&(j===1||j===6)||id===4&&(j===2||j===6)
   if(curve)wall(s,0,s.len,-.16,10.38,-1.17,0x2d2721,ns)
   else{
      // Retain the original structural backing along both lobby jambs.
      // Each closed glass store door now looks into a separate aisle.
      let last=0
      for(let j=0;j<n;j++){
         const hall=id!==0&&j===4
         if(!hall&&!shopDoor(j))continue
         const u=step*(j+.5),half=hall?step*.352:.896
         wall(s,last,u-half,-.16,10.38,-1.17,0x2d2721)
         wall(s,u-half,u+half,hall?5.214:2.815,10.38,-1.17,0x2d2721)
         last=u+half
      }
      wall(s,last,s.len,-.16,10.38,-1.17,0x2d2721)
   }
   strip(s,0,s.len,9.54,9.58,-1.17,.03,cream,ns)
   wall(s,0,s.len,9.58,10.38,.03,stone,ns)
   const pier=curve?.47:.63
   for(let j=0;j<=n;j++){
     let u=step*j
     if(!curve)fit(s,u,-.147,()=>{
       box(0,4.8,0,2*pier-.06,9.6,.36,deep)
       box(0,.29,.017,2*pier+.15,.58,.66,0x948674)
       for(let i=0;i<16;i++){
         const w=2*pier+(i%2?0:.063),d=i%2?.574:.675
         // Return both tangent piers behind the bronze corner frame.
         // Keep the tip of each rough block inside the bowed boundary.
         const returnPier=id===2&&j===n||id===4&&j===0,depth=returnPier?.29:0
         const trim=returnPier&&i%2===0?.036:0
         box(0,.865+i*.562,.039-(depth+trim)*.5,w,.54,d+depth-trim,i%2?stone:m.vermiculated)
       }
     })
   }
   for(let j=0;j<n;j++)phases(k,function displayBay(){
     const u=(j+.5)*step,l=u-step/2+pier-.05,r=u+step/2-pier+.05,w=r-l
     if(!curve&&id!==0&&j===4){portal(s,u,step);return}
     if(id===3){
       phases(k,function eastColumn(){pointColumn(s,u-1.37)},function westColumn(){pointColumn(s,u+1.37)},
         function leadedGlass(){pointedSashes(s,l,r,u)})
       return
     }
     const closed=id===2&&j===3
     const door=shopDoor(j)
     const art=id===2&&j===8||id===4&&j===0
     const div=curve?4:door?1:3
     const label=id===0?(j<2?1:2):id===4?(j<4?0:1):j===0?2:j<3?3:0
     if(closed)securityGate(s,u,w)
     else if(art)gallery(s,u,w,j)
     else if(!curve)storefront(s,id,j,u,w,label,door)
     wall(s,l,r,closed?3.39:.01,5.42,-.118,curve||closed?glass:art?m.smoke:m.store,ns)
     if(!closed)wall(s,l,r,0,door?.085:.39,-.065,metal,ns)
     wall(s,l,r,3.49,3.74,-.05,bronze,ns)
     wall(s,l,r,3.704,3.733,-.043,gold,ns)
     wall(s,l,r,4.93,5.55,-.062,metal,ns)
     for(let i=0;i<=div;i++)fit(s,l+i*w/div,-.068,()=>{
       const low=closed?3.566:0,h=5.38-low
       box(0,low+h/2,0,.086,h,.15,metal);box(0,low+h/2,.081,.022,h-.02,.018,bronze)
     })
     if(id===5){
       // Carved wood enclosure of the Southwest revolving entrance.
       wall(s,u-1.32,u+1.32,0,3.74,.062,bronze,8)
       for(let i=-1;i<=1;i++){
         let x=u+i*.8
         wall(s,x-.34,x+.34,.32,2.61,.081,glass,4)
         wall(s,x-.34,x+.34,.89,.958,.113,gold,4)
         wall(s,x-.34,x+.34,2.33,2.384,.112,bronze,4)
         wall(s,x-.31,x+.31,.068,.26,.091,m.scroll,4)
         for(let k of [-1,1])fit(s,x+k*.356,.113,()=>{
           rod(0,.2,0,0,2.64,0,.023,bronze,6)
           rod(0,.85,.061,0,1.26,.061,.021,gold,6)
         })
       }
       wall(s,u-1.29,u+1.29,2.79,3.32,.095,m.scroll,8)
       strip(s,u-1.35,u+1.35,3.29,3.34,.016,.29,bronze,12)
       wall(s,u-1.35,u+1.35,3.34,3.46,.29,bronze,12)
       strip(s,u-1.35,u+1.35,3.46,3.52,.29,.04,gold,12)
     }
     wall(s,l,r,5.46,9.64,-.31,stone,ns)
     if(curve)wall(s,l,r,5.87,9.24,-.245,glass,ns)
     else for(let j2=0;j2<4;j2++){
        const x=l+j2*w*.25
        strip(s,x,x+w*.25,5.87,9.24,-.245,-.245,m.pane,1,1,1024+id*128+j*8+j2*2)
     }
     for(let y of [5.95,7.56,9.24])wall(s,l,r,y-.05,y+.05,-.209,metal,ns)
     for(let x of [l,u,r])fit(s,x,-.154,()=>box(0,7.68,0,.145,3.67,.195,bronze))
     if(!curve){
        // Double-hung outer sash and a few period sleeve air conditioners.
        for(let a of [-1,1])fit(s,u+a*w*.25,-.203,()=>{
           k.section(0,7.546,0,.059,3.328,.065,bronze,19)
        })
        if(id===2&&(j===0||j===3||j===6)||id===4&&(j===2||j===5||j===7)||id===0&&j===1)
          officeFan(s,u,w,j)
     }
   })
 }
 function pavilion(){
   const edges=pavilionPlan
   // Only the outer glazing and returned corners are visible. The rear wall intersects
   // the recessed podium behind the pavilion and is left out deliberately.
   const outside=edges.slice(2,5)
   const pane=close?m.smoke:glass
   // Pierced cast-bronze gallery crest. One indexed section is stamped
   // between the rolled rails. The ring centres stay open to the sky.
   const crest=k.eco?7:12,frame=close?new T.Matrix4():null
   function cresting(){
     const pp=[],ii=[]
     const point=(x,y,z=0)=>{pp.push(x,y,z);return pp.length/3-1}
     for(let i=0;i<crest;i++){
        const a=i*tau/crest,c=cos(a),s=sin(a)
        const j=point(.32*c,.422+.307*s,.016),n=(j+2)%(2*crest)
        point(.411*c,.422+.401*s,-.004)
        ii.push(j,j+1,n,n,j+1,n+1)
     }
     // Lanced trefoils and the small leaf at the crown of each hoop.
     function leaf(a,y,w,h){
        const j=point(a-w,y+.37*h),b=point(a,y,.003),c=point(a+w,y+.37*h)
        const d=point(a,y+h,.005)
        if(k.eco){ii.push(j,b,d,d,b,c);return}
        const e=point(a,y+.37*h,.021)
        ii.push(j,b,e,e,b,c,j,e,d,e,c,d)
     }
     leaf(0,.733,.099,.26)
     leaf(-.5,.04,.086,.694)
     if(!k.eco){
        for(let t of [-1,1]){
           const x=.426*t,j=point(x,.497,.011)
           point(.366*t,.693,.016);point(.484*t,.748,.013);point(.241*t,.757,-.002)
           if(t>0)ii.push(j,j+2,j+1,j,j+1,j+3)
           else ii.push(j,j+1,j+2,j,j+3,j+1)
        }
     }
     const shape=new T.BufferGeometry()
     shape.setAttribute('position',new T.Float32BufferAttribute(pp,3))
     shape.setIndex(ii);shape.computeVertexNormals()
     return shape
   }
   const stamping=close?cresting():null
   function casework(s){
     const east=s===edges[2],west=s===edges[4],n=s.r?2:4
     const a=east?.634:0,b=west?s.len-.691:s.len
     const count=Math.ceil((b-a)/(k.eco?.291:.267)),pitch=(b-a)/count
     const patina=0x495049,fascia=0x362e2a,brass=0xa88a60
     for(let j=0;j<count;j++)fit(s,a+(j+.5)*pitch,.062,()=>{
        k.add(stamping,patina,frame.makeScale(pitch,.266,1).setPosition(0,4.059,0))
     })
     // End muntins are shared by the side wall and curved tip. Return
     // the last frame directly to the tangent of the bowed shopfront.
     for(let j=0;j<(west?n+1:n);j++){
       const p=j===0?a:j===n?b:s.len*j/n
       fit(s,p,0,()=>{
         k.section(0,2.05,0,.088,3.61,.116,metal,19)
         k.section(0,2.05,.065,.031,3.61,.019,0x6d5c47,19)
         for(let h of (k.eco?[2.755,4.122]:[.382,2.755,3.659,4.122])){
            const upper=h>4,z=upper?.05:.033
            k.section(0,h,z,upper?.078:.126,upper?.251:.088,upper?.083:.129,fascia,31)
            if(!k.eco)k.section(0,h+.027,z+(upper?.042:.069),upper?.086:.135,.019,.018,brass,21)
         }
         if(!k.eco){
           k.section(0,.452,.029,.111,.12,.106,0x584e42,19)
           k.section(0,.47,.086,.068,.072,.019,0x927e5e,19)
           k.section(0,4.254,.05,.108,.046,.109,patina,23)
           rod(0,4.265,.05,0,4.402,.05,.036,0x61594c,5)
         }
       })
     }
     const seg=s.r?12:1
     wall(s,a,b,.044,.087,.039,0x534b3d,seg)
     wall(s,a,b,.25,.279,.038,0x917a5b,seg)
     wall(s,a,b,2.783,2.804,.061,0x8b7256,seg)
     wall(s,a,b,3.77,3.875,.126,0x453d36,seg)
     wall(s,a,b,3.836,3.862,.141,0x77604b,seg)
     wall(s,a,b,3.984,4.002,.218,0x93805d,seg)
     wall(s,a,b,4.267,4.299,.044,0x423d36,seg)
     strip(s,a,b,4.266,4.269,.028,.044,metal,seg)
     if(s.r)return
     const start=east?1.309:.151,end=s.len-(west?.912:.151)
     const decal=(x,y,X,Y)=>{
        const left=start+x*(end-start)/768,right=start+X*(end-start)/768
        const hi=3.69-y*.963/128,lo=3.69-Y*.963/128
        quad(pos(s,left,lo,.087),pos(s,right,lo,.087),pos(s,right,hi,.087),pos(s,left,hi,.087),
          m.sponsor,x/768,X/768,1-Y/128,1-y/128)
     }
     decal(1,1,278,126);decal(278,1,766,75)
     // A print in the rear bay and a low label under the installation.
     // Both face the street through the glass, behind the bronze rails.
     fit(s,east?1.117:s.len-1.211,-.097,()=>{
       box(0,1.712,-.019,.521,.881,.035,0x261e19)
       k.plane(0,1.712,.011,.502,.86,0xf8f2e8)
       quad([-.223,1.446,.022],[.223,1.446,.022],[.223,2.114,.022],[-.223,2.114,.022],
         m.guide,1.006/3,1.994/3,.004,.996)
       quad([-.227,1.335,.023],[.227,1.335,.023],[.227,1.411,.023],[-.227,1.411,.023],
         m.sponsor,311/768,539/768,5/128,43/128)
       for(let t of [-1,1]){
          box(.18*t,2.441,0,.006,.593,.007,0xab9774)
          box(.18*t,2.147,.017,.035,.039,.024,brass)
       }
     })
     if(k.eco)return
     fit(s,east?s.len-1.311:1.153,-.034,()=>{
        k.section(0,.918,-.025,.461,.108,.02,0x58534c,31)
        quad([-.221,.876,0],[.221,.876,0],[.221,.96,0],[-.221,.96,0],
          m.sponsor,547/768,751/768,5/128,43/128)
     })
     for(let j=0;j<n;j++){
       const left=j===0?a:s.len*j/n,right=j===n-1?b:s.len*(j+1)/n,w=right-left-.188
       fit(s,(left+right)/2,.029,()=>{
          k.section(0,.166,.006,w,.121,.019,0x181b1b,31)
          for(let t=0;t<3;t++)k.section(0,.128+t*.037,.024,w-.031,.021,.018,0x3e3a37,24)
          for(let t of [-1,1])k.section(t*(w*.5-.038),.168,.04,.021,.108,.02,fascia,19)
       })
     }
   }
   for(let s of outside){
     wall(s,0,s.len,.26,3.83,0,pane,s.r?12:1)
     if(!close)continue
     casework(s)
   }
   ribbon(edges,[[-.08,.018],[.28,.018,metal],[.33,.054,bronze],[.36,-.04,metal]],2.4)
   ribbon(edges,[[2.72,-.05],[2.73,.044,metal],[2.82,.044,metal],[2.83,-.04,metal]],2.4)
   ribbon(edges,[[3.66,-.04],[3.74,.11,metal],[3.92,.11,metal],[3.96,.21,bronze],[4.05,.21,metal],[4.07,0,metal]],2.4)
   lid(edges,4.07,metal,[-11.88,-25])
   lid(edges,.34,cream,[-11.88,-25])
   if(close){
     // An original temporary exhibit. Individual paper cups, with artwork
     // drawn above, hang on wires under the light tracks. Keep open space
     // at each end so there are clear views through both sets of glass.
     const warm=m.warm
     // Small zinc study of the Fuller Building on a stepped gallery plinth.
     // It stands in the wider end of the display, just shy of the main wall.
     if(!k.eco)k.group(-11.514,0,-25.296,.045,()=>{
       box(0,.663,0,.816,.63,1.217,stone)
       box(0,.995,0,.889,.047,1.272,bronze)
       function miniature(y,h,w,d,c){
         let p=[[-w,d],[w,d],[-w,-d]]
         for(let i=0;i<3;i++){
           let [x,z]=p[i],[u,v]=p[(i+1)%3]
           quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],c)
         }
         const apex=[-w,y+h,-d]
         quad([-w,y+h,d],[w,y+h,d],apex,apex,c)
       }
       miniature(1.02,1.496,.248,.534,light)
       for(let j=1;j<20;j++){
         const y=1.02+.0181*storeys[j]
         miniature(y,.013,.255,.547,bronze)
         if(j===2||j===4||j===16)miniature(y+.013,.014,.265,.553,cream)
       }
       miniature(2.508,.032,.278,.571,gold)
       miniature(2.54,.092,.196,.463,stone)
       for(let j=0;j<5;j++)box(-.24,1.756,j*.185-.366,.034,1.472,.021,bronze)
       box(0,.838,.618,.331,.117,.019,gold)
     })
     const R=k.rng(1902007)
     // The miniature paper walls share their two rims. Keep a split at
     // the print seam, plus a separate flat underside for a crisp fold.
     // Build the die once per installation. The batch copies its arrays
     // immediately, so each cup can select its original printed wrapper.
     const N=k.eco?6:9,die=new T.BufferGeometry(),xyz=[],normals=[],indices=[]
     const centre=3*(N+1),pitch=(.056-.082)/.186,rad=1/Math.hypot(1,pitch)
     for(let j=0;j<=N;j++){
        const a=tau*j/N,x=sin(a),z=cos(a),i=j*3
        xyz.push(.056*x,-.093,.056*z,.082*x,.093,.082*z,.056*x,-.093,.056*z)
        normals.push(rad*x,rad*pitch,rad*z,rad*x,rad*pitch,rad*z,0,-1,0)
        if(j<N)indices.push(i,i+3,i+4,i,i+4,i+1,i+5,i+2,centre)
     }
     xyz.push(0,-.093,0);normals.push(0,-1,0)
     die.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     die.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
     die.setIndex(indices)
     const wrappers=[],turns=new T.Euler(),size=new T.Vector3(),xf=new T.Matrix4()
     function hang(x,y,z){
       const index=Math.floor(R()*16),scale=.8+.52*R(),turn=R()*tau,lean=(R()-.5)*1.58
       if(!wrappers[index]){
          const v=(3-(index>>2))*.25,u=(index%4)*.25,uv=[]
          for(let j=0;j<=N;j++){
             const w=u+.005+.24*j/N
             uv.push(w,v+.006,w,v+.244,u+.126,v+.008)
          }
          uv.push(u+.126,v+.008)
          wrappers[index]=new T.Float32BufferAttribute(uv,2)
       }
       die.setAttribute('uv',wrappers[index])
       xf.makeRotationFromEuler(turns.set(0,turn,lean,'YXZ')).scale(size.setScalar(scale)).setPosition(x,y,z)
       k.add(die,m.cups,xf)
     }
     const chains=k.eco?18:46
     for(let start=0;start<chains;start+=10)phases(k,function cupStrings(){
       for(let i=start;i<Math.min(start+10,chains);i++){
         const t=i/chains,z=-30.049+4.755*t
         const q=(i*.38197)%1
         const x=-13.012+t*.184+(.893+t*1.617)*q
         if(!k.eco&&z> -26.17&&Math.abs(x+11.514)<.63)continue
         const count=3+Math.floor(R()*4)
         const base=.622+R()*.361+.612*(1+cos(t*7.76+q*1.9))*.5
         rod(x,base,z,x,3.886,z,.0021,0x9b9081,4)
         for(let n=0;n<count;n++){
           const y=base+n*(3.331-base)/(count-1)+.138*(R()-.5)
           hang(x,y,z)
         }
       }
     })
     phases(k,function displayTrack(){
       k.night?.light(-12.413,2.64,-29.833,0xffce84,1.45,'store')
       k.night?.light(-11.483,2.72,-25.327,0xffdfaa,1.27,'store')
       for(let i=0;i<5;i++){
         let z=-30.08+i*1.042,x=-12.47+i*.216,l=1.207+i*.334
         box(x,3.863,z,l,.062,.071,metal)
         if(!k.eco)for(let s of [-1,1]){
           const p=x+l*s*.223
           rod(p,3.663,z,p,3.848,z,.071,metal,8)
           rod(p,3.645,z,p,3.677,z,.069,warm,8)
         }
       }
       const display=outline([[-12.726,-25.064,.247],[-10.482,-25.07,.247],[-12.437,-29.817,.347]],[0,1.96,4.71])
       ribbon(display,[[.331,0],[.392,0,bronze],[.412,.02,warm],[.453,.029,cream]],2)
       lid(display,.453,cream,[-12.271,-26.112])
       for(let s of [edges[2],edges[4]])fit(s,s.len/2,-.27,()=>box(0,3.69,0,s.len-.2,.038,.154,warm))
     })
   }
 }
 function crest(){
   // Large cartouche and paired volutes on the original northern parapet.
   const s=plan[3],u=s.len/2,iv=0xd7ceba,cut=0x9d9081
   fit(s,u,.35,()=>{
     box(0,83.32,-.317,4.126,1.132,.764,cream)
     box(0,83.812,-.281,3.877,.177,.817,iv)
     for(let side of [-1,1])box(1.332*side,84.59,-.269,1.069,2.341,.749,stone,0,0,.368*side)
     const seal=[[-.898,.656],[-.374,.748],[0,.956],[.374,.748],[.898,.656],[.74,-.382],[.401,-.763],[0,-1.006],[-.401,-.763],[-.74,-.382]]
     const center=[0,84.999,.49]
     for(let j=0;j<seal.length;j++){
        const [x,y]=seal[j],[X,Y]=seal[(j+1)%seal.length]
        const p=[x,84.999+y,.415],q=[X,84.999+Y,.415]
        quad(q,p,center,center,cut)
        quad(p,q,[X,84.999+Y,-.262],[x,84.999+y,-.262],stone)
        if(close)rod(...p,...q,.105,iv,6)
     }
     box(0,84.91,-.461,1.256,1.816,.764,stone)
     if(!close)return
     // Circular seal and narrow foliate border cast into the stone field.
     rod(0,85.123,.444,0,85.123,.543,.569,0xb5a992,18)
     rod(0,85.123,.546,0,85.123,.582,.469,light,18)
     rod(0,85.123,.581,0,85.123,.612,.394,0xbcb09c,18)
     for(let i=0;i<24;i++){
       const t=tau*i/24,q=tau*(i+1)/24
       rod(.516*sin(t),85.123+.516*cos(t),.574,.516*sin(q),85.123+.516*cos(q),.574,.042,cream,5)
     }
     for(let side of [-1,1]){
        for(let i=0;i<5;i++)rod((.407-i*.077)*side,84.913-i*.104,.564,(.583-i*.092)*side,84.974-i*.112,.596,.049,iv,5)
        for(let j=0;j<17;j++){
           const pt=t=>{
              let r=.577-.029*t
              return [side*(1.279-r*cos(.415*t-.358)),85.452+r*sin(.415*t-.358),.172+.023*t]
           }
           rod(...pt(j),...pt(j+1),.141,j%3?iv:light,6)
        }
        for(let i=0;i<9;i++)box(side*(.28+i*.123),83.79+Math.sin(i*.212)*.784,.242,.249,.57,.216,i%2?iv:light,0,0,-side*(i*.104-.14))
        for(let i=0;i<5;i++)box(side*(1.802+i*.074),83.711+.247*i,-.185,.394,.832,.563,i%2?stone:cream,0,0,-side*.385)
     }
     for(let i=-2;i<=2;i++)box(i*.168,85.999-.117*Math.abs(i),.412,.175,.404,.191,iv,0,0,-i*.194)
     k.sphere(0,86.249,.311,.164,.163,.133,iv)
     // Two seated allegorical figures flank the rooftop escutcheon.
     // Give each a turned head, braced arm, folded mantle and bent legs.
     // Successive elliptical sections model each carved mass in local space.
     if(!k.eco)for(const s of [-1,1]){
        function carve(rows,hue=iv,n=8){
           const p=[],ids=[]
           for(let i=0;i<rows.length;i++){
              const [u,y,z,w,d,ripple=0]=rows[i]
              for(let j=0;j<n;j++){
                 let a=tau*j/n,u1=w*sin(a),z1=cos(a)*(d+ripple*(j%2?-.45:.55))
                 p.push(s*u+u1,83+y,z+z1)
                 if(i){
                    const b=i*n+j,a=i*n+(j+1)%n
                    ids.push(b-n,a-n,b,b,a-n,a)
                 }
              }
           }
           const g=new T.BufferGeometry()
           g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ids)
           g.computeVertexNormals();k.add(g,hue);g.dispose()
        }
        // A folded robe turns over the outside knee at the spring of the base.
        carve([[1.427,.089,.513,.299,.14],[1.405,.433,.524,.376,.21,.114],
         [1.488,.933,.58,.455,.243,.156],[1.518,1.228,.725,.474,.243,.116],
         [1.528,1.439,.628,.39,.234,.152],[1.573,1.589,.429,.38,.283,.084]],0xb1a78f,14)
        carve([[1.521,1.224,.422,.36,.212],[1.58,1.565,.432,.368,.33,.108],
         [1.586,1.742,.416,.268,.236],[1.561,2.018,.438,.298,.236],
         [1.536,2.238,.452,.409,.287],[1.498,2.426,.425,.418,.225],
         [1.468,2.499,.438,.185,.178],[1.438,2.643,.444,.13,.151]],iv,10)
        carve([[1.401,2.537,.581,.081,.103],[1.403,2.628,.554,.175,.217],
         [1.422,2.821,.512,.214,.224],[1.436,2.981,.496,.203,.191],
         [1.453,3.112,.451,.119,.143],[1.47,3.152,.441,.023,.027]],light,10)
        carve([[1.461,2.739,.392,.216,.159],[1.437,2.955,.404,.251,.245,.108],
         [1.443,3.082,.462,.228,.246,.074],[1.49,3.166,.435,.146,.133],
         [1.516,3.186,.439,.027,.031]],0xc5b99f,12)
        for(let j=0;j<7;j++){
          const a=j*PI/6
          rod(s*(1.423+.202*cos(a)),86+.056*sin(a),.473+.173*sin(a),
            s*(1.46+.18*cos(a)),85.916+.067*sin(a),.523+.153*sin(a),.053,iv,5)
        }
        for(const t of [-1,1]){
           rod(s*(1.37+.033*t),85.865,.721,s*(1.378+.153*t),85.847,.663,.036,iv,5)
           rod(s*(1.371+.051*t),85.812,.711,s*(1.373+.116*t),85.809,.678,.021,deep,5)
           rod(s*(1.429+.185*t),85.824,.599,s*(1.449+.197*t),85.703,.561,.046,cut,5)
        }
        rod(s*1.365,85.821,.724,s*1.341,85.712,.77,.044,iv,5)
        rod(s*1.315,85.641,.754,s*1.421,85.647,.757,.016,cut,5)
        const limb=(p,q,r,h=iv)=>rod(s*p[0],83+p[1],p[2],s*q[0],83+q[1],q[2],r,h,7)
        limb([1.817,2.341,.376],[1.991,1.926,.48],.153)
        k.sphere(s*1.828,85.313,.404,.169,.159,.178,iv)
        k.sphere(s*1.978,84.934,.489,.138,.134,.136,iv)
        limb([1.991,1.958,.479],[1.836,1.587,.818],.117)
        limb([1.841,1.606,.806],[1.698,1.371,.888],.098,light)
        limb([1.22,2.347,.428],[.929,2.375,.49],.159)
        limb([.955,2.363,.483],[.763,2.575,.536],.103,light)
        limb([.763,2.565,.544],[.624,2.518,.677],.083)
        for(let j=0;j<4;j++){
           limb([1.179+j*.055,2.362,.594],[1.501,2.088+j*.038,.688],.042,j===1?cut:iv)
           limb([1.501,2.088+j*.038,.688],[1.786,1.759+j*.071,.646],.042,j===1?cut:iv)
           limb([1.792,1.716+j*.082,.642],[1.424+j*.055,1.489,.878],.036,light)
           limb([1.682+.067*j,1.404,.881],[1.555+.092*j,1.008,.972],.047,j===1?cut:iv)
           limb([1.555+.092*j,1.008,.972],[1.496+.068*j,.328,.812],.039,iv)
        }
        carve([[1.352,.063,.847,.091,.111],[1.339,.274,.798,.105,.117],
         [1.263,.775,.903,.177,.143],[1.208,1.06,.939,.181,.184],
         [1.25,1.252,.918,.213,.218],[1.342,1.413,.781,.191,.127],
         [1.41,1.439,.649,.061,.032]],light)
        carve([[1.839,.197,.782,.069,.085],[1.817,.422,.798,.106,.114],
         [1.843,.838,.896,.18,.171],[1.732,1.199,.979,.164,.136],
         [1.714,1.312,.95,.178,.174],[1.624,1.454,.719,.148,.149],
         [1.554,1.479,.633,.035,.042]],iv)
        limb([1.34,.125,.877],[1.259,.084,1.143],.099)
        limb([1.855,.214,.774],[1.943,.16,.997],.102)
     }
   })
 }
 function plant(pent){
    // Opaque zinc coping and returned upstand. Every plan remains inside
    // the measured terrace and below the height of the lift overrun.
    const grey=0x858986,dull=0x494e4d,zinc=0x9faba9,blue=0x5a6a6d
    ribbon(pent,[[86.777,-.026],[87.02,.167,grey],[87.163,.167,grey],[87.153,-.281,zinc],[86.866,-.281,dull]])
    if(!close)return
    // Dark louvres, framing and the zinc standing seams of the overrun.
    for(let side of [-1,1]){
       const x=-2+side*4.967
       box(x,88.604,17,.16,2.987,11.569,dull)
       for(let j=-4;j<=4;j++)box(x+.083*side,88.63,17+1.273*j,.094,3.137,.091,zinc)
       for(let i=0;i<11;i++)box(x+.076*side,87.268+i*.243,17,.126,.062,11.381,grey)
       for(let j=-3;j<=3;j++)rod(-2+side*4.887,90.438,17+1.534*j,-2+side*2.881,91.479,17+.556*j,.035,dull,5)
       for(let j=-4;j<=4;j++)rod(-2+j*1.058,90.438,17+5.824*side,-2+j*.614,91.479,17+2.024*side,.035,dull,5)
    }
    const fan=(X,Z,h,w)=>{
       let y=86.903+h
       box(X,86.96,Z,w+.33,.19,w+.33,dull)
       box(X,y-h*.5,Z,w,h,w,grey)
       box(X,y-.092,Z,w+.143,.241,w+.143,zinc)
       rod(X,y,Z,X,y+.092,Z,w*.39,0x292c2b,14)
       for(let j=0;j<6;j++){
          let a=PI*j/3
          box(X+w*.205*sin(a),y+.105,Z+w*.205*cos(a),.17,.052,w*.321,blue,a+.369)
       }
       rod(X,y+.087,Z,X,y+.151,Z,w*.108,dull,8)
       for(let j=0;j<4;j++)k.group(X,y,Z,j*PI/2,()=>{
          box(0,-h*.55,w*.501,w*.842,h*.654,.04,dull)
          for(let i=1;i<6;i++)box(0,-h*(.21+i*.116),w*.526,w*.841,.056,.078,grey)
       })
    }
    for(let [x,z,h,w] of [[5.352,24.684,1.643,2.296],[5.342,21.782,1.492,2.318],[5.331,18.921,1.477,2.298],
         [-3.269,8.847,.993,1.572],[-8.87,25.074,1.391,1.763],[-7.56,-6.612,.792,1.248]])fan(x,z,h,w)
    // Filter cabinets, vibration pads, running conduits and pipe supports.
    for(let [x,z,w,d] of [[-1.363,7.661,1.84,4.74],[-7.36,-8.247,1.966,.976],[7.526,26.414,1.118,2.653]]){
       box(x,87.39,z,w,.979,d,zinc)
       box(x,87.894,z,w+.093,.133,d+.181,grey)
       for(let s of [-1,1])box(x+.344*s*w,87.456,z,w*.153,1.082,d+.212,blue)
    }
    for(let i=0;i<3;i++){
       const x=3.221+.263*i
       rod(x,87.561,24.884,x,87.561,12.353,.081,i===0?blue:zinc,7)
       rod(x,87.561,12.353,2.654,87.561,12.353,.082,grey,7)
       for(let j=0;j<3;j++)rod(x,87.561,23.832-j*2.53,5.178,87.561,23.832-j*2.53,.092,grey,7)
    }
    for(let i=0;i<5;i++)box(3.481,87.119,12.772+2.748*i,1.134,.61,.133,dull)
    for(let i=0;i<6;i++)box(-8.893,87.031,6.87+2.815*i,1.52,.263,.16,grey)
    for(let i=0;i<7;i++){
       const x=-10.718+i*1.794,L=38.46-i*4.014
       box(x,86.887,27.965-L*.5,.021,.037,L,grey)
    }
    for(let i=0;i<4;i++){
       const x=-10.267+.525*i,z=17.917
       rod(x,86.964,z,x,88.038,z,.124,grey,8)
       rod(x,88.013,z,x,88.146,z,.198,zinc,8)
    }
    for(let i=0;i<7;i++){
       box(-6.83,87.23+i*.297,-2.807,5.118,.092,.109,dull)
       box(-6.83,87.23+i*.297,6.381,5.118,.092,.109,dull)
    }
    box(-5.672,88.016,-2.905,1.133,2.237,.137,grey)
    box(-5.297,87.974,-2.982,.186,.073,.094,dull)
    for(let j=-2;j<=2;j++)box(-2,91.497,17+j*.754,5.644,.034,.045,grey)
 }
 function penthouse(){
   // Setback and continuous balustrade return around the pointed roof terrace.
   const pent=outline([[-10.72,26.97,1.76],[10.71,27.01,1.76],[-9.65,-16.56,2.06]],[0,1.97,4.71])
   ribbon(pent,[[82.57,0],[86.77,0,cream],[86.87,0,stone]])
   lid(pent,86.87,0xacaaa3,[-3,10])
   phases(k,function plantRoom(){plant(pent)},crest,function parapet(){
   if(far)for(let s of pent){
      const n=Math.max(2,Math.round(s.len/2.545))
      for(let i=0;i<n;i++)wall(s,s.len*i/n+.32,s.len*(i+1)/n-.32,83.32,86.26,.076,0x383b39,s.r?3:1)
   }
   if(!far){
     for(let s of pent){
       const n=Math.ceil(s.len/2.57)
       for(let i=0;i<n;i++){
          const l=s.len*i/n+.37,r=s.len*(i+1)/n-.37,N=s.r?3:1
          if(r<=l)continue
          const tenant=close?1024*21+2*(i+32*pent.indexOf(s)):0
          strip(s,l,r,83.28,86.18,.044,.044,close?m.pane:glass,N,1,tenant)
          if(close){
             wall(s,l,r,84.711,84.814,.071,bronze,N)
             fit(s,(l+r)/2,.083,()=>box(0,84.737,0,.086,2.918,.07,metal))
             fit(s,(l+r)/2,0,()=>box(0,86.235,.045,r-l+.177,.147,.221,light))
          }
       }
     }
     ribbon(plan,[[82.63,.25],[83.522,.25,0x9a9082],[83.532,.628,stone],[83.555,-.035,stone],[82.628,-.035,deep]])
     if(close)for(let edge of plan){
        const n=Math.floor(edge.len/2.131)||1
        wall(edge,0,edge.len,82.728,83.32,.288,m.sunburst,edge.r?12:1,n)
     }
     ribbon(plan,[[83.28,.37],[83.31,.63,cream],[83.51,.63,light],[83.52,.22,cream]])
     for(let s of plan){
       const n=Math.ceil(s.len/(close?.59:1.96))
       for(let j=0;j<n;j++)fit(s,s.len*j/n,.49,()=>box(0,82.99,0,j%5?.17:.41,.73,j%5?.19:.42,stone))
     }
   }
   box(-2,88.56,17,9.86,3.39,11.82,0x9c9085)
   box(-2,90.335,17,10.14,.18,12.1,0x6c665f)
   const roofLow=[[-6.9,90.42,22.83],[2.9,90.42,22.83],[2.9,90.42,11.17],[-6.9,90.42,11.17]]
   const ridge=close?91.483:91.514
   const roofHigh=[[-4.9,ridge,19.05],[.9,ridge,19.05],[.9,ridge,14.95],[-4.9,ridge,14.95]]
   for(let i=0;i<4;i++)quad(roofLow[i],roofLow[(i+1)%4],roofHigh[(i+1)%4],roofHigh[i],0x736d65)
   quad(...roofHigh,0x635c59)
   if(!far){
     box(-6.81,88.29,1.8,5.8,2.85,9.13,0xa5988a)
     box(-6.81,89.74,1.8,5.99,.16,9.34,deep)
     for(let j=0;j<7;j++)box(-2,87.71+.284*j,11.052,9.49,.12,.145,deep)
     for(let i=0;i<3;i++){
       box(-6.21+2.43*i,87.49,25.04,2.22,1.35,1.75,0x776e65)
       rod(-6.21+2.43*i,88.15,25.04,-6.21+2.43*i,88.27,25.04,.59,0x433e37,12)
     }
     if(close){
       for(let i=0;i<7;i++)box(-2,87.59+i*.32,22.97,9.03,.18,.18,0x5d584f)
       for(let i=0;i<3;i++)rod(-9.23+i*.34,87.13,6.45,-9.23+i*.34,87.13,22.97,.125,deep)
       for(let i=0;i<18;i++){
         const w=14.41+i*.406
         box(-11.22+w/2,86.883,8.75+i*1.13,w,.041,.032,0x695f57)
       }
     }
     rod(-10.67,86.87,-12,-10.67,89.27,-12,.066,bronze)
     k.sphere(-10.67,89.31,-12,.12,.12,.12,gold)
   }
   })
 }
 k.group(b.x,0,b.z,b.ry,()=>{
   lighting()
   phases(k,function commitMaterials(){cache.set(k,m)})
   for(let i=0;i<plan.length;i++)phases(k,function elevation(){upper(plan[i],i)})
   phases(k,function moulding(){
      if(close){
         const profile=[[5.21,0],[5.3,.35,stone],[5.47,.35,m.scroll],[5.53,.46,cream],[5.61,.46,light],[5.68,-.31,stone]]
         const s=plan[3]
         ribbon(plan.filter(e=>e!==s),profile)
         // Return each fascia at its tangent pier, including the cut ends.
         for(let side of [-1,1]){
            const u=side<0?.624:s.len-.624
            const l=side<0?0:u,r=side<0?u:s.len
            for(let j=1;j<profile.length;j++){
              const [y,d]=profile[j-1],[Y,D,mat]=profile[j]
              strip(s,l,r,y,Y,d,D,mat,3)
              const a=pos(s,u,y,-.326),b=pos(s,u,Y,-.326),c=pos(s,u,Y,D),e=pos(s,u,y,d)
              if(side<0)quad(a,b,c,e,stone)
              else quad(e,c,b,a,stone)
            }
         }
      }
      if(close&&!k.eco)prowDetails()
   },cornices,penthouse,pavilion,function throughLobby(){if(close)hall()},function release(){face.dispose()})
 })
}
window.Landmarks||={}
window.Landmarks.flatiron={bins:['1016278'],ignoreBins:['1016278'],north:29,build,walk,block,phased:true,phaseMid:true}
})()
