'use strict'
// W 32nd between Fifth and Broadway. Room coordinates are in metres from
// each surveyed entrance, facing out to the street. Negative z goes in.
;(()=>{
const L=window.Landmarks||={},bins=[1015843,1015844,1015845,1015846,1015847,1015848,1015849,1083631,1015850,1015851,1015852,
  1015806,1015832,1015831,1015830,1015829,1015828,1015827,1015826,1015825,1015824,1015823]
const {floor,round,abs,hypot,min,max,sin,cos,atan2,PI:pi}=Math,half=pi/2,sides=[-1,1],TAU=2*pi
const BOOKS=1015846,COURT=1015850,MUSIC=1015829
const ink=0x16171a,night=0x0d0e12,zinc=0x807f7c,steel=0x999898,alloy=0xb6b2aa,cream=0xddd5c7,paper=0xf9f5e9,brass=0xcd9550,
      ash=0xa29a8d,brick=0x9e5649,wood=0x74422b,bone=0xe2d4ac,reed=0xaea77e,stone=0x9e8d7c,oak=0xca955a,jet=0x21232a,claret=0x912432
const service=new WeakMap(),artCache=new WeakMap(),roomCache=new WeakMap()
const steps=(k,...jobs)=>{if(k.phases)k.phases(...jobs);else for(const fn of jobs)fn()}
const lerp=(a,b,t)=>a+(b-a)*t
const world=(d,x,z)=>[d.x+d.c*x+d.s*z,d.z-d.s*x+d.c*z]
function register(k,rows){
   let data=service.get(k.shared)
   if(!data)service.set(k.shared,data={plots:new Map(),k})
   for(let d of rows)if(bins.includes(+d.id))data.plots.set(+d.id,d)
}
function street(d,j){
   if(!bins.includes(d.id))return false
   const [x,z]=d.p[j],[X,Z]=d.p[(j+1)%d.p.length]
   return abs(.06196*(x+X)+.99808*(z+Z)+6062)<27&&abs(X-x)>3.45
}
const lower=3.68,upper=2*lower,balcony=3.497
const stairA=2.184,stairB=8.463,foodA=9.327,foodB=15.941
const path=(a,b,count,h,u)=>h*min(count,max(0,1+floor(count*(u-a)/(b-a))))/count
function inside(walls,x,z){
   for(const [l,b,r,f] of walls)if(x>l-.165&&x<r+.165&&z>b-.165&&z<f+.165)return true
   return false
}
function layout(d){
   const A=d.w/2,id=+d.id
   if(id===BOOKS){
      d.depth=19.174
      const walls=[[-A,-18.533,-2.814,-.868],[-A,-19.174,A,-18.569],
         [2.802,-18.688,A,-7.671],[1.596,-7.788,A,-2.215],[.706,-1.083,A,0],[-A,-.528,-.777,0]]
      for(let q of [-3.966,-8.848,-14.813])walls.push([-1.441,q-1.773,-.39,q+1.773])
      walls.push([1.257,-16.41,2.758,-13.043])
      d.walls=walls
      d.staff=[{x:2.59,z:-4.352,ry:-half},{x:-2.364,z:-8.171,ry:-half,role:'browse'},
         {x:1.119,z:-4.364,ry:half,role:'order'},{x:2.291,z:-10.315,ry:half,role:'browse'}]
   }else if(id===COURT){
      d.depth=24.683
      // A gallery runs around an open central well. Stopping on a tread
      // is supported. There is no teleport or trigger at the landings.
      d.walls=[[-A,-16.234,-2.773,-.501],[2.806,-16.271,A,-.512],[-A,-24.683,A,-22.415],
         [-5.4,-22.388,-4.669,-15.916],[4.703,-22.437,5.4,-15.926]]
      const deck=[[-4.027,-15.782,-2.971,-3.702],[3.037,-15.836,4.053,-3.711],
         [-2.891,-3.277,2.879,-2.28],[-A,-.471,A,0],[-A,-24.69,A,-23.906]]
      for(let s of sides)for(let z of [-1.18,-6.613,-12.214,-16.162]){
         const x=s*2.799
         for(let set of [d.walls,deck])set.push([x-.259,z-.259,x+.259,z+.259])
      }
      for(let s of sides)for(let z of [-17.949,-20.729])for(let set of [d.walls,deck]){
         const x=s*2.994
         set.push([x-1.103,z-.653,x+1.103,z+.653])
      }
      for(let s of sides)for(let z of [-4.237,-7.671]){
         const x=s*1.328
         d.walls.push([x-.602,z-1.109,x+.602,z+1.109])
      }
      d.upstairs=deck
      d.staff=[{x:-3.871,z:-8.726,ry:half},{x:-2.202,z:-8.482,ry:-half,role:'order'},
         {x:3.881,z:-6.782,ry:-half},{x:2.207,z:-6.465,ry:half,role:'order'},
         {x:1.336,z:-3.469,ry:pi,role:'seat',seat:.74},{x:-2.171,z:-17.947,ry:-half,role:'seat',seat:.691},
         {x:3.733,z:-12.717,ry:-half,seat:.715,y:balcony,role:'seat'}]
      d.roomHeight=(x,z,feet)=>{
         if(x>.981&&x<2.638&&z< -foodA&&z> -foodB)return d.y+path(foodA,foodB,21,balcony,-z)
         return d.y+(feet>balcony-.58?balcony:0)
      }
      d.roomBlock=(x,z,feet)=>{
         if(x>.737&&x<2.871&&z< -foodA+.104&&z> -foodB-.137){
            if(x<=.981||x>=2.638)return true
            const y=path(foodA,foodB,21,balcony,-z)
            return abs(feet-y)>.58
         }
         const up=feet>balcony-.57
         if(up&&x> -2.953&&x<2.949&&z< -3.192&&z> -16.157&&!(z<= -foodB&&x>.981&&x<2.638))return true
         return inside(up?deck:d.walls,x,z)
      }
   }else if(id===MUSIC){
      d.depth=21.693
      // Public stair rises straight, turns right on floor two, and returns
      // toward the front windows. The room is behind the third-floor desk.
      d.walls=[[-A,-stairB,-.956,-.151],[1.027,-stairB,A,-.151]]
      const deck=[[-A,-21.7,A,-20.562],[-A,-20.567,-2.542,-12.638],[2.537,-20.567,A,-12.647],
         [-A,-12.32,-.846,-11.814],[.854,-12.32,A,-11.819],
         [-A,-5.829,-1.317,-1.609],[-A,-11.937,-2.929,-5.709],[2.935,-11.976,A,-8.566],
         [1.116,-8.586,A,-2.065],[-A,-.39,A,.11]]
      for(let side of sides)for(let z of [-15.327,-18.243])deck.push([side*1.636-.433,z-1.12,side*1.636+.433,z+1.12])
      d.upstairs=deck
      d.roomHeight=(x,z,feet)=>{
         if(feet>upper-.582&&(x<1.181||z> -stairA||z< -stairB))return d.y+upper
         if(z<=-stairB)return d.y+lower
         if(x>1.181&&feet>lower-.59)return d.y+lower+path(-stairB,-stairA,22,lower,z)
         return d.y+path(stairA,stairB,22,lower,-z)
      }
      d.roomBlock=(x,z,feet)=>{
         if(feet>upper-.56){
            if(x>1.419&&x<3.027&&z> -stairA-1.47&&z< -stairA+.47)return false
            return inside(deck,x,z)
         }
         if(z<= -stairB){
            if(feet<lower-.59||feet>lower+.59)return true
            return z< -11.731||x< -1.017||x>3.053
         }
         if(feet>=lower-.59&&x>1.419&&x<3.027)return false
         if(z> -1.673&&feet<.59)return abs(x)>.733
         return x<-.72||x>.798
      }
      d.staff=[{x:-2.372,z:-4.741,ry:half,y:upper},
         {x:-.855,z:-4.512,ry:-half,role:'order',y:upper},
         {x:2.837,z:-18,ry:-half,seat:.482,y:upper,role:'seat'},
         {x:2.821,z:-15.243,ry:-half,seat:.482,y:upper,role:'seat'},
         {x:-2.79,z:-14.685,ry:half,seat:.482,y:upper,role:'seat'},
         {x:-2.815,z:-16.127,ry:half,seat:.482,y:upper,role:'seat'}]
   }
}

// Signs are original vector lettering. A single paint page is shared by
// both midtown plates. Pixel guards are left between adjacent tenants.
const strips=[
 ['udon','udon lab','242621','ebeadd','light'],['udon2','うどん　 •　43 W 32','c5903c','18151d'],
 ['jong','J O N G R O   B B Q','35271f','fff6de'],['ayce','KOREAN BBQ   •   MARKET   •   AYCE','2c241f','ffc993'],
 ['antoya','A N T O Y A','1f2225','f6e0ad','serif'],['antoya2','안토야    KOREAN BARBECUE','272628','f3d5b3'],
 ['koryo','고 려 서 적','4e423c','f5eee6','books'],['kTop','Korean Books & K–POP Music','964c2c','eee7dc'],
 ['kos','k o s e t t e     Beauty Market','292929','f9f3e7','light'],['nature','NATURE REPUBLIC','657131','fffffa'],
 ['bread','TOUS les JOURS','214532','f1eccc','serif'],['bread2','뚜레쥬르    BAKERY   •   CAFÉ','234334','e3d7c1'],
 ['bbq','bb.q   CHICKEN','302c2a','f5e9e0','bbq'],['beer','CHIMAEK    •    CHICKEN   &   BEER','20201f','fff4ed'],
 ['anytime','ANYTIME','352c43','fff1dd','light'],['late','노래방   KARAOKE','392944','ff73ab','tube'],
 ['grace','G R A C E   S T R E E T','f3eee8','b83527'],['thanks','THANK YOU   •   감사합니다','ede5d9','312a28'],
 ['pil','P I L G R I M','272225','c8b89e','serif'],['food','FOOD   ●   GALLERY 32','e72e1f','fffaf0','food'],
 ['kung','KUNG FU  TEA   功夫茶','251e23','f24f57','inline'],['jian','煎 饼 侠  JIAN BING MAN','ffb816','fff6df','rays'],
 ['five','FIVE SENSES','252123','ffedce'],['bcd','BCD TOFU HOUSE','3a3532','ffffff'],['bcd2','북창동순두부','212226','f2dccb'],
 ['corner','THE  MARTINIQUE','282323','d7bd8c','serif'],['mart','H  MART','34302f','fffdf8','mart'],
 ['bar','5  BAR   KARAOKE','272438','ffc0fc','tube'],['bar2','Karaoke    •    Lounge','12223b','be76ff','tube'],
 ['pocha','P O C H A   3 2','191518','ffeeb6'],['grill','KOREAN BBQ    •   24 HRS','ad2d22','ffebd4'],
 ['kun','더 큰 집','472318','fff5e7'],['kun2','THE  KUNJIP   KOREAN RESTAURANT','c31818','fff7ec'],
 ['maze','THE      M A Z E','1b1d21','f8cf57','maze'],['silver','SILVER TREE HAIR','343729','eddbc4'],
 ['shanghai','SHANGHAI MONG','211d1e','ffefdf','mong'],['spa','SPA 32','d95325','fff3e1','serif'],
 ['spa2','MASSAGE  SPA   •   3rd FL','faeecb','B64223'],['hair','SY    HAIR   CUTTING','18191b','f0ece5'],
 ['wabar','WABar       와 바','f7f7f4','15171a'],['gbar','Itaewon Pocha    이태원','171d28','ffe2df','inline'],
 ['g1','GAGOPA','291c20','ff8851','inline'],['g2','ガ ゴ パ','19151b','ff5438','tube'],
 ['g3','가고파 노래방    カラオケ ボックス','253d62','efdbb0'],['g4','カラオケボックス','19141a','65ff83','tube'],
 ['g5','가고파    KARAOKE      3F','701c31','fff5bc'],['g6','KARAOKE    ↱   3F','151623','fb92c5','tube'],
 ['g7','Gagopa Karaoke','b53230','2f1a1f','script'],['g8','Welcome to','b53230','2f1a1f','script'],
 ['g9','01    •    가고파','181923','f0b090'],['g10','SONG BOOK    ◉    01','171723','efcc7a'],
 ['g11','28  W  32 ST      •      3 F','18121c','f9e8c1'],['g12','Gagopa  Karaoke','211825','ffa4b2','tube'],
 ['g13','EXIT   →','b31b2a','fff5db'],['jon2','종로상회','403331','f3dfb7','serif'],
 ['jon3','JONGRO    B B Q','171919','fff1d6'],['dolls','THE   SHOP   AT   K–TOWN','e5d6c4','51342e'],
 ['hotel','H O T E L   N E W  Y O R K','302e32','eddebe','serif'],['gong','Gong cha  貢茶','e5d9c2','852327','serif'],
 ['mui','M U I','192427','f0dec3','light'],['paris','PARIS     BAGUETTE','132d54','fffcf5'],
 ['koku','KOKU  RAMEN','c4211e','f8e7d8'],['koku2','濃くラーメン','201d1c','fff5da'],
 ['jib','우리집    W O O R I J I P','191a21','f9ece1'],['special','GAME   DAY   SPECIAL','b72326','fff0d1'],
 ['authentic','AUTHENTIC   KOREAN   FOOD','95171b','fffdf0'],['web','INTERNET    •    CAFÉ','162533','9cdafa','tube'],
 ['hours','OPEN   EVERY DAY','1d2328','fff4dc'],['delivery','PICK UP   •   픽업','212526','eeeeee'],
 ['kshop','KORYO BOOKS','1d1f1e','f5d7a0','serif'],['kart','K – POP   ALBUMS','fcf2e6','3b3131'],
 ['kmusic','MUSIC   •   GOODS','282832','fee69d'],['ktext','한국 문학     FICTION','db9767','fff3db'],
 ['kzone','ART    DESIGN    CULTURE','324956','f8edd7'],['knew','NEW    •    신간','de6351','fef7eb'],
 ['kdesk','발매일    •    PREORDER','dc6694','fff7fa'],['kback','한국어     CHILDREN’S BOOKS','e2b680','4d311d'],
 ['banner','Korean Books & K–POP Music','ddd7ca','312720'],['gifts','GIFT WRAP     •     선물','f4b75e','3d2524'],
 ['hall1','KOBEQUE','944020','231d20','script'],['hall2','B U N N','ca5738','fffbe5'],
 ['hall3','KOREA  HOUSE','faf2de','382c2b','serif'],['hall4','Seoul  Kitchen','ffc114','342223','script'],
 ['hall5','PEL I C A N A','213832','fff3cf'],['hall6','ROLL  &  KATSU','589e36','f7f4ef'],
 ['hall7','D U M P L I N G S    •    만두','bf3123','fef7cb'],['hall8','MAMA   K','282327','ffe8c5'],
 ['hall9','BUN GE O  •  붕어빵','f4eccc','622523'],['hall10','떡볶이     •     SNACK BAR','d23a26','fff8f5'],
 ['hall11','ORDER HERE','f8b725','241a1a'],['hall12','PICK UP HERE','25272b','fadfbf'],
 ['hall13','SEATING   ↑    2 F','627745','f6f0cb'],['hall14','FOOD  GALLERY   32','212326','ffe9cf'],
 ['hall15','CHICKEN    •    BEER   •    SOJU','44221b','ffeeab'],
 ['hall16','RESTROOMS      →','252921','f8eedf'],['hall17','BUS  YOUR  TABLE','453936','fff6d7']
]
const blades=[
 ['bU','우동','222421','f0eace'],['bJ','종로상회','18191d','ffb755'],['bA','안토야','F7D1AB','1f2829'],
 ['bB','비비큐','bc1b1e','fff8ee'],['bD','노래방','2f1c39','ff8fce','tube'],['bC','카페','162223','b2fbfa'],
 ['bF','FOOD GALLERY 32','1b2638','e0ab50','rotate'],['b5','오감','151d1b','fff0d7'],
 ['bBCD','북창동순두부','532121','fff6dc'],['bK','더큰집','be1515','fff7ed'],
 ['bS','상하이몽','f2ece4','b92220'],['bG','노래방','f8f4ee','be222c'],
 ['bSpa','SPA 32','e4642a','fff0df','rotate'],['bW','WABar','191a27','ebeaec','rotate'],
 ['bO','KITCHEN & LOUNGE','17191a','fcce35','rotate'],['bE','당구장','181b22','fb9bfa','tube'],
 ['b5a','KARAOKE','2c172b','ff8aa2','rotate'],['bP','포차','281719','ffc065','tube'],
 ['bM','HAIR STUDIO 4F','f7f2f3','dd3573','rotate'],['bMid','한식','2e3839','fff0ba'],
 ['bV','가라오케','3e225d','fff6ef'],['bN','한의원','243367','edecde'],
 ['bY','제과점','8f281f','fff0d5'],['bQ','공차','84192b','ffefe3'],
 ['bParis','BAKERY','202e4c','f4ead4','rotate'],['bMo','뮤이','903323','f1f0e0'],
 ['bT','라멘','d22320','fffbef'],['bSY','C  HAIR','1e874c','ecffe7','rotate'],
 ['bX','H MART','fefefd','c22322','rotate'],['bWa','우리집','19171a','fff3ee'],
 ['bZen','24 時間','f3d766','a52e1d'],['bNew','BAR • 2F','141d23','d7ccab','rotate']
]
const squares=[
 ['bcdIcon','BCD','258b37','fffbf9','bcd'],['lunch','OPEN','191d1f','f7b749','tube'],
 ['arrow','↱','281b2f','ff539d','tube'],['record','♪','411741','ff5a98','tube'],
 ['mark','A','f6f5ef','2c5991'],['number','28','15181d','f2cb94','serif'],
 ['phone','2F','171619','fbe1b4'],['stairs','3F','d65a23','ffffff'],
 ['seal','서적','bd2824','fbf5e8'],['spaCard','SPA','fcead1','3e347a','spa'],
 ['soup','순두부','cb271c','fffaef'],['rice','밥','212027','fcf3d5'],
 ['mart24','24','f7f3f0','e72135'],['hot','辣','e12116','f9b631'],['redTea','茶','991228','f9efed','serif'],
 ['bb','bb.q','e71b2f','fff6de'],['kpop','K–POP','e27baa','fff7fa'],
 ['kgift','MUSIC','d7d1c1','222636'],['booktag','NEW','f4c85a','5e3b32'],
 ['hours24','OPEN','1c202e','61fe85','tube'],['shiny','✦','daa66e','fef5d6'],
 ['sale','SALE','e33126','ffefdd'],['side','2 F','13191d','f7c78e'],['tax','TAX FREE','313532','fff3d5'],
 ['court','32','b7211c','fef5db'],['brew','TEA','261a1e','fc9c9b','tube'],['meal','만두','f3f3e6','a12a21'],
 ['meal2','라면','ed5825','fff7ef'],['disc','◉','23212b','ff6fa9','tube'],['spot','B 1','dd7838','fffdca'],
 ['cafe','CAFÉ','222537','eee8d4'],['booth','01','20141e','efa1c5','tube']
]
const names=Object.create(null)
for(let [items,start,col,w,h] of [[strips,0,6,338,72],[blades,1152,16,126,312],[squares,1776,16,127,134]]){
   items.forEach(([key,title,base,tint,type],i)=>{
      names[key]={x:i%col*w,y:start+floor(i/col)*h,w,h,key,title,base,tint,type}
   })
}
function lettering(c,t,x,y,w,h,color,font='Arial',weight=700,stroke=0){
   c.save();c.textAlign='center';c.textBaseline='middle'
   c.font=weight+' '+h+'px '+font+', "Malgun Gothic", sans-serif'
   const ratio=min(1,w/max(1,c.measureText(t).width))
   c.translate(x,y);c.scale(ratio,1)
   c.fillStyle=c.strokeStyle=color
   if(stroke){c.lineWidth=stroke;c.strokeText(t,0,0)}else c.fillText(t,0,0)
   c.restore()
}
function signArt(c,slot){
   let {x,y,w,h,key,title,base,tint,type}=slot
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   let fg='#'+tint,bg='#'+base
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   if(type==='rotate'){
      c.translate(w,0);c.rotate(pi/2);[w,h]=[h,w]
   }
   if(type==='bcd'){
      c.fillStyle='#ee6d1b';c.fillRect(w*.5,0,w*.5,h)
   }
   if(type==='rays'){
      c.fillStyle='#ea6d1f'
      for(let i=0;i<24;i++){
         c.beginPath();c.moveTo(w*.53,h*1.074)
         for(let j of [i,i+.43])c.lineTo(w*.53+252*cos(j*pi/24),h*1.074-252*sin(j*pi/24))
         c.closePath();c.fill()
      }
   }
   const gloss=c.createLinearGradient(0,0,0,h)
   gloss.addColorStop(0,'rgba(0,0,0,.36)');gloss.addColorStop(.107,'rgba(48,32,42,.032)')
   gloss.addColorStop(.66,'rgba(255,255,240,.062)');gloss.addColorStop(.981,'rgba(0,0,0,.166)')
   c.fillStyle=gloss;c.fillRect(0,0,w,h)
   if(type==='maze'){
      c.fillStyle='#2a2928'
      for(let i=0;i<28;i++)c.fillRect(7+12*i,6,2,h-11)
   }
   if(type==='spa'){
      c.fillStyle='#ea9223';c.fillRect(0,0,w,h*.37)
      lettering(c,'3F',w/2,h*.21,w*.82,h*.239,'#fcf6d5')
      lettering(c,'OPEN   24',w/2,h*.539,w*.78,h*.196,'#db402a')
      lettering(c,'MASSAGE',w/2,h*.779,w*.83,h*.199,'#3459ac')
      c.restore();return
   }
   const light=type==='tube'||type==='inline'
   const font=type==='serif'?'Georgia':type==='script'?'"Segoe Script"':type==='books'?'"Malgun Gothic"':'Arial'
   const weight=type==='light'?400:type==='maze'?900:700
   function print(t,x,y,w,h){
      if(light){
         c.save();c.shadowColor=fg;c.shadowBlur=12
         lettering(c,t,x,y,w,h,fg,font,weight,5)
         c.shadowBlur=3
         lettering(c,t,x,y,w,h,fg,font,weight)
         c.restore()
         if(type==='inline')lettering(c,t,x,y,w,h,bg,font,weight)
         lettering(c,t,x,y,w,h,'#fff2d6',font,weight,type==='inline'?1.3:.89)
      }else{
         if(type!=='light'){
            lettering(c,t,x+.8,y+2,w,h,'rgba(8,4,0,.33)',font,weight)
         }
         lettering(c,t,x,y,w,h,fg,font,weight)
      }
   }
   if(w<h*.573){
      const step=(h-21)/title.length
      for(let i=0;i<title.length;i++)print(title[i],.5*w,12+step*(i+.5),w*.793,min(w*.771,step*.91))
   }else if(type==='books'){
      const colors=['#f8df60','#c93340','#3584ba','#396aad']
      c.fillStyle='#f7eddb';c.fillRect(18,18,30,36)
      for(let i=0;i<4;i++){
         c.fillStyle=colors[i];c.beginPath()
         const Y=18+i*8;c.moveTo(20,Y);c.lineTo(46,Y+5);c.lineTo(46,Y+12);c.lineTo(20,Y+7);c.fill()
      }
      print(title,w*.517,h*.502,w*.61,h*.741)
      c.fillStyle='#c3393d';c.fillRect(w-53,22,31,30)
      lettering(c,'書',w-37,h*.516,29,23,'#fff5ef')
   }else if(type==='mong'){
      print(title,w*.5,h*.394,w*.922,h*.504)
      print('AUTHENTIC   ASIAN   CUISINE',w*.505,h*.799,w*.882,h*.202)
   }else if(type==='bbq'){
      print('bb.q',w*.339,h*.48,w*.287,h*.776)
      c.fillStyle='#ba2716';c.fillRect(w*.024,h*.07,w*.469,h*.85)
      lettering(c,'bb.q',w*.263,h*.47,w*.399,h*.74,'#ffc4ae')
      print('CHICKEN',w*.741,h*.54,w*.422,h*.377)
   }else if(type==='mart'){
      c.fillStyle='#168349';c.fillRect(0,h*.679,w,h*.4)
      c.fillStyle='#eb0b21';c.fillRect(w*.155,h*.071,44,41)
      print('H',w*.219,h*.364,37,h*.569)
      print('M A R T',w*.577,h*.373,w*.495,h*.526)
      print('A S I A N   S U P E R M A R K E T',w*.5,h*.828,w*.81,h*.211)
   }else if(type==='food'){
      print('FOOD',w*.178,h*.51,w*.23,h*.539)
      print('GALLERY 32',w*.669,h*.51,w*.532,h*.539)
      c.fillStyle=fg;c.beginPath();c.arc(w*.349,h*.494,13.5,0,TAU);c.fill()
      c.fillStyle=bg;c.fillRect(w*.355,h*.407,3,4);c.fillRect(w*.362,h*.559,14,1.6)
   }else {
      print(title,w*.5,h*.514,w*.914,h*(h>96?.534:type==='light'?.553:type==='script'?.497:.611))
   }
   c.restore()
}
// Four independent near builders can reach this block on one frame.
// One paint cursor owns all three canvases. Materials can be batched
// immediately, but no geometry leaves its stage before publication.
function streetArt(k){
   if(k.shared.koreaStreet)return k.shared.koreaStreet
   if(!k.sharedSheets)return k.shared.koreaStreet=streetMaterials(k,k.tex,fn=>fn())
   k.sharedSheets('koreaStreet',(k,phase,texture)=>{
      const value=streetMaterials(k,texture,phase)
      artCache.set(k.shared,value)
      return value
   },()=>artCache.delete(k.shared))
   const value=k.shared.koreaStreet||artCache.get(k.shared)
   if(!k.shared.koreaStreet)k.onStageCancel?.(()=>{
      if(artCache.get(k.shared)===value&&!value.labels.map?.image?.width)artCache.delete(k.shared)
   })
   return value
}
// A pending image may finish after one of the builders has gone away.
// Accept the print while the sheet is still owned by another builder.
function sheetPrint(strip,map,rows){
   if(!strip||!map)return
   if(strip.ready||!strip.loaded)strip.print(map,rows)
   else strip.loaded.then(ok=>{if(ok&&map.image?.width)strip.print(map,rows)})
}
function streetMaterials(k,texture,phase){
   const queue=(...jobs)=>jobs.forEach(phase)
   const T=k.T,map=typeof document==='undefined'?null:texture(2048,2048,g=>{
      const table=Object.values(names)
      for(let i=0;i<table.length;i+=8)queue(function illuminate(){for(let row of table.slice(i,i+8))signArt(g,row)})
   },true)
   const labels=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xfff4e5,emissiveIntensity:.453,roughness:.51})
   labels.name='Korea Way · enamel'
   const tubes=new T.MeshBasicMaterial({map,color:0xffffff});tubes.name='Korea Way · luminous lettering'
   tubes.userData.noShadow=true
   const glass=new T.MeshStandardMaterial({color:0x607481,roughness:.208,metalness:.081,opacity:.167,transparent:true,depthWrite:false,side:T.DoubleSide})
   glass.name='Korea Way · plate glass'
   glass.forceSinglePass=true
   glass.onBeforeCompile=p=>{
      window.CityLocalGlass?.(k,p,true)
      p.fragmentShader=p.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 r=reflect(-normalize(vViewPosition),normal);
         vec3 ray=inverseTransformDirection(r,viewMatrix);
         float edge=1.-abs(dot(normal,normalize(vViewPosition)));
         float f=fract((ray.x+.063*ray.z)*10.1),v=fract(ray.y*6.4);
         float mullion=smoothstep(.032,.081,min(f,1.-f))*smoothstep(.043,.116,min(v,1.-v));
         float upward=smoothstep(.405,.847,ray.y);
         outgoingLight+=vec3(.132,.141,.164)*(1.-mullion)+vec3(.171,.256,.372)*upward;
         outgoingLight+=vec3(.213,.181,.144)*(1.-smoothstep(.053,.143,abs(ray.y)));
         #ifdef CITY_LOCAL_GLASS
         vec3 nf=inverseTransformDirection(normal,viewMatrix);
         vec3 pos=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
         if(abs(nf.y)<.35){
            vec2 slopes=vec2(dot(ray.xz,vec2(nf.z,-nf.x)),ray.y)/max(.148,1.-edge);
            vec3 sky=mix(vec3(.055,.067,.097),vec3(.386,.477,.583),upward);
            vec3 image=mirrorVista(pos,nf,slopes,sky,sky,.943);
            outgoingLight=outgoingLight*.127+image*vec3(.87,.963,.982)+vec3(.012,.014,.017);
         }
         #endif
         diffuseColor.a+=.374*edge*edge+.09*upward;
         #include <opaque_fragment>`)
   }
   glass.customProgramCacheKey=()=>k.eco?'Korea Entry eco':'Korea Entry Reflection 2'
   const lamp=new T.MeshBasicMaterial({color:0xffe2a4})
   lamp.color.multiplyScalar(1.37);lamp.userData.noShadow=true
   const geom=new T.PlaneGeometry()
   const pos=new T.Vector3(),axis=pos.clone(),quat=new T.Quaternion(),eul=new T.Euler(),matrix=new T.Matrix4()
   function paint(mat,mapW,mapH,left,top,width,height,x,y,z,w,h,ry=0,rx=0,rz=0){
      const l=left/mapW,t=1-top/mapH,r=(left+width)/mapW,b=1-(top+height)/mapH
      const u=geom.attributes.uv
      u.setXY(0,l,t);u.setXY(1,r,t);u.setXY(2,l,b);u.setXY(3,r,b)
      matrix.compose(pos.set(x,y,z),quat.setFromEuler(eul.set(rx,ry,rz,'YXZ')),axis.set(w,h,1))
      k.add(geom,mat,matrix)
   }
   function label(name,x,y,z,w,h,ry=0,rx=0,rz=0,lit=false){
      const slot=names[name]
      if(!slot)throw Error('Korea Way sign '+name)
      paint(lit||slot.type==='tube'||slot.type==='inline'?tubes:labels,2048,2048,
         slot.x+3,slot.y+3,slot.w-6,slot.h-6,x,y,z,w,h,ry,rx,rz)
   }
   const a={k,paint,label,labels,tubes,glass,lamp,B:k.box,P:k.plane,R:k.rod,G:k.group}
   decorate(k,a,texture,queue)
   return a
}

// The west and east end signs share the existing signal masts. A second
// small page also carries fascia text for the hotel and alley displays.
const plates=[
 ['odd','West 32ⁿᵈ St','51 - 1'],['even','West 32ⁿᵈ St','50 - 2'],
 ['korea','Korea Way','한 국 타 운'],['bway','Broadway','1260 - 1280'],['bway2','Broadway','1250'],['fifth','Fifth Ave','316 - 320'],
 ['hotel','M A R T I N I Q U E'],['welcome','NEW  YORK   •   ON   BROADWAY'],['reception','R E C E P T I O N'],
 ['cafe','B A E K J E O N G   B L A C K'],['eat','CARNEGIE  DINER'],['diner','Y A N G B A N'],['shop','SOUVENIRS'],
 ['lounge','T H E   L O U N G E'],['concierge','C O N C I E R G E'],['coffee','COFFEE   •   PASTRY'],
 ['south','1250     B R O A D W A Y'],['store','M A R K E T'],['optical','OPTICAL   •    안경'],['market','FRESH  FRUIT'],
 ['store2','N E W    Y O R K'],['korean','K O R E A     T O W N'],['twenty','OPEN   24   HOURS'],
 ['broth','NOODLE    SHOP'],['lifts','E L E V A T O R S'],['rooms','G U E S T   R O O M S'],
 ['fine','F I F T H    A V E N U E'],['nomad','NŌMAD   TOWER'],['bakery','PASTRY   •   BREAD'],
 ['deli','DELI    •   GROCERY'],['counter','C A F É     B A R'],['bakery2','Freshly Baked'],
 ['pharm','P H A R M A C Y'],['records','R E C O R D S'],['beauty','B E A U T Y'],['open','O P E N']
]
const plateLayout=Object.create(null)
// The two street-sign rows keep their full 88 px height. Reclaim the
// margins on the thin lettering bands for handbills and shop-window art.
plates.forEach(([key,title,sub],i)=>{
   const y=i<6?floor(i/3)*88:176+floor((i-6)/3)*56
   plateLayout[key]={x:i%3*384,y,key,title,sub,i}
})
const notices={
   branch:[0,-80,315,80],tower:[315,-80,110,80],spa:[425,-80,309,80],
   vestibule:[734,-80,173,80],east:[907,-80,245,80],
   ship:[0,0,224,114],welcome:[0,114,224,126],collection:[224,0,192,121],parcel:[224,121,192,119],
   preorder:[416,0,160,240],jacket:[576,0,150,240],serum:[726,0,150,240],latte:[876,0,138,240],bread:[1014,0,138,240]
}
function shopNotices(g,queue){
   for(const [key,[x,y,w,h]] of Object.entries(notices))queue(function leaflet(){
      g.save();g.translate(x,816+y)
      g.beginPath();g.rect(0,0,w,h);g.clip()
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
      const line=(v,y,size,color='#2a2322',face='Arial',weight=700)=>lettering(g,v,w/2,y,w-22,size,color,face,weight)
      rect(0,0,w,h,'#f8f6ee')
      if(key==='branch'){
         const blue=g.createLinearGradient(0,0,0,80)
         blue.addColorStop(0,'#1685be');blue.addColorStop(1,'#074274')
         rect(0,0,315,80,blue)
         lettering(g,'citibank',158,46,239,56,'#f5feff','Arial',700)
         g.beginPath();g.arc(106,43,33,3.511,5.913);g.strokeStyle='#f5434b';g.lineWidth=4.5;g.stroke()
      }else if(key==='tower'){
         rect(0,0,w,h,'#17191b');line('22',43,64,'#d4b277','Georgia',400)
      }else if(key==='spa'){
         rect(0,0,w,h,'#153878')
         line('THE   SPA   CLUB',29,29,'#fbfaff')
         line('찜질방    •    SAUNA     4F',59,18,'#6ed2ff')
      }else if(key==='vestibule'){
         rect(0,0,w,h,'#0f5385')
         line('ATM',30,37,'#f0fdff');line('24  HOUR  ACCESS',58,14,'#edffff')
      }else if(key==='east'){
         rect(0,0,w,h,'#9c2920')
         line('종로상회',27,32,'#fff4e1')
         line('JONGRO   BBQ      2F',59,18,'#ffdfa5')
      }else if(key==='ship'){
         lettering(g,'Fed',88,42,97,58,'#432182','Arial',900)
         lettering(g,'Ex',165,42,61,58,'#e55a17','Arial',900)
         line('Authorized ShipCenter',83,18,'#291a43')
         rect(12,99,w-24,4,'#58427b')
      }else if(key==='welcome'){
         rect(0,0,w,h,'#17161e')
         g.shadowBlur=8;g.shadowColor='#ff4088'
         line('OPEN',54,66,'#ff788f')
         g.shadowBlur=0;line('매일   •   EVERY DAY',96,16,'#ffe1c6')
         g.strokeStyle='#c84464';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18)
      }else if(key==='collection'){
         rect(0,0,w,43,'#132438');line('K O R Y O    B O O K S',26,14,'#ffecc4')
         line('매장 픽업',63,21);line('PICK UP AT REGISTER',89,13)
         rect(20,103,w-40,4,'#be5948')
      }else if(key==='parcel'){
         line('배송 접수   /   DROP OFF',20,14);rect(12,34,w-24,2,'#132438')
         for(let i=12;i<w-13;i+=4)rect(i,43,(i*13)%3+1,39,'#191e25')
         line('NYC    |    35    W    32   ST',98,12)
      }else if(key==='preorder'){
         rect(0,0,w,h,'#bd385a');rect(6,8,w-12,h-16,'#e5859b')
         line('K–POP',25,28,'#fff9f6');line('NEW  RELEASES',194,16,'#37152a')
         line('예약 주문   •   PREORDER',216,13,'#fff5f0')
      }else if(key==='jacket'){
         rect(0,0,w,h,'#20222c')
         line('새로운   시작',22,13,'#e3dbca')
         line('한 강 의  밤',192,23,'#f9f2d9','Georgia')
         line('S E O U L    •    0 7',217,12,'#bfc2c9')
      }else if(key==='serum'){
         rect(0,0,w,h,'#eaf2d8');line('NATURE REPUBLIC',18,13,'#5b6837')
         line('ALOE VERA',43,19,'#1f4a27','Georgia')
         for(const [u,v,l,j]of [[49,105,59,76],[82,131,47,51],[34,151,56,32]]){
            const q=g.createLinearGradient(u,0,u+l,0)
            for(const [f,c]of [[0,'#427644'],[.3,'#cce3a7'],[.48,'#6aa754'],[1,'#22502c']])q.addColorStop(f,c)
            rect(u,v,l,j,q);rect(u,v,l,j*.2,'#6c963e');rect(u+4,v+j*.41,l-8,j*.383,'#ecf4d0')
            lettering(g,'92%',u+l/2,v+j*.612,l*.69,j*.217,'#41794a')
         }
         line('수딩   앤   모이스처',202,15,'#35552b');line('S O O T H I N G   G E L',221,10,'#367437')
      }else{
         const latte=key==='latte',fg=latte?'#32241c':'#f4e0c1'
         rect(0,0,w,h,latte?'#ebcfaa':'#27372b')
         line(latte?'Coffee bar':'Boulangerie',26,22,fg,'Georgia')
         line(latte?'오늘의 커피':'오늘 구운 빵',190,17,fg)
         line(latte?'E S P R E S S O':'FRESHLY  BAKED',217,13,fg)
      }
      g.restore()
   })
}
function paintedBlades(k,texture,queue){
   if(typeof document==='undefined')return null
   const fashion=window.CityFashionStrip?.(k),cafe=window.CityCafeStrip?.(k),leaves=window.CityBotanicals?.(k)
   const map=texture(1152,1056,g=>{
      for(let row of Object.values(plateLayout))queue(function streets(){
         const {x,y,title,sub,key,i}=row
         g.save();g.translate(x,y)
         if(!sub)g.scale(1,56/88)
         g.fillStyle=sub?'#151c29':i<9?'#171722':['#252725','#143329','#293135','#211a1b','#1c2325'][i%5]
         g.fillRect(0,0,384,88)
         if(sub){
            g.fillStyle='#203b80';g.fillRect(6,6,372,76)
            g.fillStyle='#24438e';g.fillRect(10,9,364,68)
            const co=key==='korea'
            lettering(g,title,192,co?34:52,337,co?43:46,'#fffef2')
            lettering(g,sub,192,co?67:17,242,co?18:15,'#fffdee')
            g.fillStyle='#a6b3c1'
            for(let x of [15,366]){g.beginPath();g.arc(x,43,2.6,0,TAU);g.fill()}
         }else{
            const thin=['hotel','lounge','lifts','rooms','reception','concierge','fine','south','welcome'].includes(key)
            const face=['cafe','eat','shop','coffee','records','bakery2'].includes(key)?'Georgia':'Arial'
            lettering(g,title,192,46,354,key==='hotel'?57:thin?38:46,'#171418',face,thin?400:700)
            lettering(g,title,191,44,354,key==='hotel'?57:thin?38:46,key==='hotel'?'#fbf9f1':'#f5dfae',face,thin?400:700)
         }
         g.restore()
      })
      shopNotices(g,queue)
   },true)
   queue(function windowPrints(){
      sheetPrint(fashion,map,[[1,428,859,136,133],[4,585,854,132,130]])
      sheetPrint(cafe,map,[[0,884,863,122,119],[1,1022,863,122,119]])
      sheetPrint(leaves,map,[[3,734,866,133,67,.77,true]])
   })
   return map
}
function decorate(k,atlas,texture,queue){
   const T=k.T,map=paintedBlades(k,texture,queue),enamel=new T.MeshStandardMaterial({map,roughness:.692,emissiveMap:map,emissive:0xe2dfdc,emissiveIntensity:.364})
   enamel.name='Korea Way · street blades'
   atlas.nameplate=(key,x,y,z,w,h,ry=0,rx=0,rz=0)=>{
      const row=plateLayout[key]
      if(!row)throw Error('Unknown plate '+key)
      atlas.paint(enamel,1152,1056,row.x+3,row.y+3,378,row.sub?82:50,x,y,z,w,h,ry,rx,rz)
   }
   atlas.poster=(key,x,y,z,w,h,ry=0,rx=0,rz=0)=>{
      const [l,t,W,H]=notices[key]
      atlas.paint(enamel,1152,1056,l+3,819+t,W-6,H-6,x,y,z,w,h,ry,rx,rz)
   }
   const windows=windowScenes(k,texture,queue)
   atlas.retail=(id,x,y,z,w,h,ry=0)=>{
      const edit=max(0,floor(id))%12
      atlas.paint(windows,1,1,edit+.001,.001-max(1,round(h*20)),.998,.998,x,y,z,w,h,ry)
   }
}
function windowScenes(k,texture,queue){
   const T=k.T
   const map=typeof document==='undefined'?null:texture(1536,1536,c=>{
      for(let i=0;i<12;i++){
         const r=k.rng(8831+i*117)
         const x=i%4*384,y=floor(i/4)*512
         const palette=[['#573128','#b77c5e','#eeac76'],['#536450','#98945c','#ded6a7'],['#452934','#9e6665','#d5a8af'],
           ['#403328','#725d46','#a3937e'],['#42351d','#b78956','#f1db8b'],['#4c2b2b','#a95f52','#d0957e'],
           ['#243638','#4a6876','#b1ced6'],['#564636','#ae8b72','#eab673'],['#292539','#43325f','#cd739b'],
           ['#414f50','#5b726c','#9fafa3'],['#463e38','#837363','#bcaa8a'],['#393a3d','#8e7062','#d2ae92']][i]
         const [bg,wood,light]=palette
         const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
         function disk(x,y,dx,dy,color){
            c.fillStyle=color;c.beginPath();c.ellipse(x,y,dx,dy,0,0,TAU);c.fill()
         }
         function stock(u,v,l,h,n){
            const step=l/n
            rect(u,v,l,h,'#332c28')
            for(let j=0;j<n;j++){
               const w=step*(.67+.243*r()),H=h*(.45+r()*.421),x=u+step*(j+.133),y=v+h-H
               let colors=['#d4835b','#896c55','#64745c','#a54233','#d2b582','#82627a','#e1c4b0','#ded2b3','#57666b']
               rect(x,y,w,H,colors[floor(r()*colors.length)])
               rect(x,y+H*.266,w,H*.453,'rgba(243,232,189,.5)')
               rect(x+.613*w,y+.099*H,w*.113,H*.667,'rgba(255,255,255,.39)')
               rect(x,y-1,w,2,'#69574a')
               if((i+j)%4>1){
                  rect(x+.17*w,y-3,w*.66,3,colors[(i+j)%colors.length])
                  rect(x+.25*w,y-5,w*.53,2,'#705b45')
               }
               if(j%2===1)rect(x+w*.434,y+H*.37,w*.403,H*.205,'rgba(44,39,32,.57)')
               rect(x+.081*w,y,.231*w,H,'rgba(37,21,20,.36)')
               rect(x,y+H*.84,w,H*.196,'rgba(52,28,21,.64)')
            }
            rect(u,v+h-3,l,4,wood)
            rect(u,v+h-3,l,1,light)
         }
         queue(function windowBack(){
            c.save();c.translate(x,y);c.beginPath();c.rect(0,0,384,256);c.clip()
            rect(0,0,384,256,bg)
            rect(0,0,384,33,i===8?'#14101b':'#30251f')
            rect(0,199,384,57,wood)
            const beam=c.createLinearGradient(0,34,0,218)
            beam.addColorStop(0,wood);beam.addColorStop(.7,bg);beam.addColorStop(1,'#2b1f1b')
            c.fillStyle=beam;c.fillRect(0,38,384,159)
            for(let j=0;j<20;j++)rect(j*19.29,39,1,162,'rgba(39,22,22,.24)')
            for(let j=0;j<6;j++){
               const u=j*64,h=20+r()*14
               rect(u,39,4,170,bg)
               disk(u+28,h*.53,13,2.9,light)
               rect(u+2,42,55,2,light)
            }
            if(i%3===1){
               for(let j=0;j<5;j++)stock(6,57+j*24,372,24,i===4?27:42)
            }else if(i===6||i===3){
               for(let j=0;j<4;j++){
                  const u=j*96
                  rect(u+14,67,72,106,'#201d1a')
                  rect(u+18,72,63,91,light)
                  rect(u+23,76,51,80,'#353139')
                  disk(u+48,103,19,17,wood);disk(u+44,98,11,12,bg)
                  rect(u+26,133,41,4,light);rect(u+34,141,19,3,light)
               }
            }else{
               const eat=i===0||i===5
               for(let j=0;j<3;j++){
                  const u=j*121+11
                  rect(u,56,115,42,'#171717')
                  lettering(c,[['MENU','LUNCH','DINNER'],['사이드','순두부찌개','콤보']][+eat][j],u+45,64,69,8,light)
                  disk(u+94,78,14,12,'#dfcfb8')
                  disk(u+94,77,12,10,'#6c4f32')
                  for(let n=0;n<18;n++){
                     const a=r()*TAU,d=3+6*r()
                     disk(u+94+cos(a)*d,77+sin(a)*d,2+r()*2,1+r()*1.7,['#ae6632','#86683c','#c83619','#6b7539','#e6c49e'][n%5])
                  }
                  for(let g=0;g<5;g++)rect(u+13,76+g*4,67+r()*14,1.25,'#d7c4a8')
                  rect(u,103,111,64,'#463733')
                  rect(u+5,108,101,57,wood)
                  stock(u+10,119,91,19,13);stock(u+10,143,91,17,11)
               }
            }
            for(let j=0;j<16;j++){
               const x=j*24
               rect(x,208,1.8,46,'rgba(52,32,24,.41)')
               rect(x+4,206,16,39,'rgba(149,135,118,.39)')
            }
            if(i%3!==1||i===1)for(let j=0;j<2;j++){
               const u=43+r()*68+j*171,v=106+r()*11
               const jacket=['#252325','#837b73','#63514a','#303539'][(i+j)%4]
               disk(u+1,v+49,20,29,jacket)
               disk(u-11,v+52,10,24,jacket);disk(u+13,v+52,10,24,jacket)
               rect(u-5,v+7,10,13,'#784430')
               disk(u+4,v+4,10,14,'#9e6548')
               disk(u,v-1,11,12,'#1a191a')
               disk(u-4,v+5,8,10,'#241e1a')
               if(j===1)rect(u-9,v-13,27,6,'#261f23')
               rect(u+9,v+4,6,3,'rgba(47,31,21,.4)')
               rect(u-12,v+32,23,31,'#41302b')
               rect(u-11,v+21,1.6,13,'#272027')
            }
            rect(0,177,384,15,'#211c18');rect(0,177,384,4,light)
            rect(0,166,384,12,bg)
            for(let j=0;j<5;j++){
               const u=j*79.5+28
               rect(u,11,1.7,31+5*(j%3),'#181719')
               disk(u,43+j%3*5,8,4,light)
            }
            c.restore()
         },function windowDisplay(){
            c.save();c.translate(x,y+256);c.beginPath();c.rect(0,0,384,256);c.clip()
            c.clearRect(0,0,384,256)
            if(i%3===1||i===6){
               for(let j=0;j<3;j++){
                  const u=26+121*j,v=152-j%2*18
                  stock(u,v,111,35,8+j)
                  if(i!==6)stock(u,v-39,111,36,8)
                  rect(u,v+35,111,42,wood);rect(u,v+36,111,3,bg)
                  for(let s=0;s<20;s++)rect(u+s*5.48,v+40,1.2,38,'rgba(51,35,26,.39)')
                  for(let k=0;k<(i===4?3:4);k++)rect(u+6+k*26,v+37,12,6,'#d2bc97')
               }
            }else{
               for(let j=0;j<3;j++){
                  const u=j*133+17
                  rect(u,182,97,7,wood);rect(u+8,189,73,4,bg)
                  for(let s of [0,1]){
                     rect(u+47*s+11,188,4,52,'#201d1a')
                     rect(u+81*s,161,19,6,bg);rect(u+81*s+3,165,9,47,wood)
                  }
                  rect(u+32,168,15,12,light)
                  rect(u+51,164,7,16,'#bb341a')
                  rect(u+71,165,5,14,light)
               }
            }
            for(let j=0;j<4;j++){
               const u=j*93+45,H=29+(i+2*j)%5*8
               rect(u,0,2,H,'#201c1a')
               c.shadowColor=light;c.shadowBlur=12
               disk(u,H,9,7,'#ffedc6');c.shadowBlur=0
               if(i%2===0)rect(u-12,H-7,24,7,bg)
            }
            c.restore()
         })
      }
   },true)
   const walls=window.CityRetailWalls?.(k)
   if(map&&walls)queue(function restaurantWalls(){
      // The lower halves of these cells keep their transparent counter
      // layers. Stamp the walls without erasing lamps and shelf fronts.
      const rooms=[3,6,0,10,1,4,10,0,5,8,7,9]
      sheetPrint(walls,map,rooms.map((r,i)=>[r,i%4*384,floor(i/4)*512+2,384,252,.952]))
      sheetPrint(walls,map,[[7,2*384+26,2*512+370,319,76,.726],
         [1,22,512+369,328,75,.794],[6,410,373,322,61,.745]])
   })
   const mat=new T.MeshBasicMaterial({map})
   mat.name='Korea Way · shop displays'
   mat.customProgramCacheKey=()=>k.eco?'Korea Retail eco 5':'Korea Retail 5'
   mat.onBeforeCompile=p=>{
      window.CityLocalGlass?.(k,p,true)
      p.uniforms.kTownHour={get value(){return k.atmosphere?.hour??14.5}}
      const head='varying vec3 krPos; varying vec3 krNorm; varying vec2 krCoord;\n'
      p.vertexShader=head+p.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        krPos=(modelMatrix*vec4(position,1.)).xyz;krNorm=normalize(mat3(modelMatrix)*normal);krCoord=uv;`)
      p.fragmentShader=head+'uniform float kTownHour;\n'+p.fragmentShader.replace('#include <map_fragment>','').replace('#include <opaque_fragment>',`
         float slot=floor(krCoord.x);
         // Pane height is in twentieths of a metre. Use it to set true
         // shelving scale even on double-height showroom frontages.
         vec2 uv=fract(krCoord);
         float H=floor(krCoord.y)*.05;
         vec3 n=normalize(krNorm),v=normalize(cameraPosition-krPos);
         vec3 t=vec3(n.z,0.,-n.x);
         float front=clamp(dot(n,v),.18,1.);
         vec2 view=vec2(dot(t,v),v.y)/max(.268,front);
         vec2 tile=vec2(mod(slot,4.)*384.,floor(slot/4.)*512.);
         float u=dot(krPos,t)+slot*1.381;
         float bar=1.-step(.5,abs(slot-8.));
         float cafe=1.-step(.5,min(abs(slot-2.),abs(slot-7.)));
         float shop=1.-step(.5,min(abs(slot-1.),abs(slot-10.)));
         float foyer=1.-step(.5,min(abs(slot-3.),abs(slot-6.)));
         float scale=4.361-1.023*bar-.947*cafe+.796*foyer;
         float foot=.247+.579*bar+.439*cafe-.091*shop;
         float D=1.712+.436*foyer-.199*bar-.412*shop;
         vec2 point=vec2(u,uv.y*H);
         vec2 rear=point-view*D;
         vec2 back=vec2(rear.x,2.*(rear.y-foot))/scale;
         vec2 middle=(point-view*.542)/vec2(5.778,3.148);
         vec2 p1=tile+vec2(4.,4.)+vec2(fract(back.x),1.-clamp(back.y,.017,.983))*vec2(376.,248.);
         vec2 p2=tile+vec2(4.,260.)+vec2(fract(middle.x),1.-clamp(middle.y,.017,.983))*vec2(376.,248.);
         vec2 pix=vec2(376.,248.)/1536.;
         vec4 fog=textureGrad(map,vec2(p1.x,1536.-p1.y)/1536.,dFdx(back)*pix,dFdy(back)*pix);
         vec4 layer=textureGrad(map,vec2(p2.x,1536.-p2.y)/1536.,dFdx(middle)*pix,dFdy(middle)*pix);
         float trim=abs(back.y-.5);
         float edge=1.-smoothstep(.461,.496,trim);
         float seam=abs(fract(rear.x/.437)-.5);
         float panel=1.-smoothstep(.437,.496,seam);
         vec3 wall=mix(vec3(.078,.051,.043),vec3(.107,.127,.132),foyer)*(.724+.276*panel);
         wall+=vec3(.219,.114,.044)*(1.-smoothstep(.474,.519,trim));
         // Wall image, pilasters and shadow where it meets the ceiling.
         vec3 inside=mix(wall,fog.rgb*.89,edge);
         inside*=.588+.412*smoothstep(0.,.323,H-rear.y);
         float skirt=smoothstep(-.123,.051,rear.y);
         vec3 floorTint=mix(vec3(.078,.049,.041),vec3(.115,.124,.128),foyer);
         inside=mix(floorTint,inside,skirt);
         // Above the soffit line cast the view onto a horizontal ceiling.
         // Recessed downlights and joists get the same parallax as the
         // rear wall without stretching a strip of shelf across the head.
         float depth=clamp((H-.094-point.y)/max(.009,-view.y),0.,D);
         vec2 ceiling=vec2((u-view.x*depth)/1.633,(depth-.61)/1.143);
         vec2 cellTop=abs(fract(ceiling)-.5);
         float aa=min(.077,length(fwidth(ceiling))*.5);
         float light=1.-smoothstep(.044-aa,.053+aa,length(cellTop));
         float joist=smoothstep(.441-aa,.457+aa,max(cellTop.x,cellTop.y));
         vec3 top=mix(vec3(.091,.069,.055),vec3(.134,.151,.173),foyer);
         top*=.723-.311*joist+.182*min(depth+.09,1.);
         top+=vec3(.298,.148,.065)*exp(-length(cellTop)*9.)+vec3(1.3,.913,.61)*light;
         inside=mix(inside,top,smoothstep(H-.168,H-.108,rear.y));
         // Lower layer is the counter and the nearest ceiling pendant.
         float overlay=layer.a*(1.-smoothstep(.463,.497,abs(middle.y-.5)));
         vec3 glass=mix(inside,layer.rgb*.674,overlay*(.571-.132*foyer));
         float bottomFade=smoothstep(.0,.241,uv.y);
         glass*=.463+.065*uv.y+.112*bottomFade+smoothstep(.431,.849,max(glass.r,glass.g))*.382;
         vec2 rim=abs(uv-.5);
         float reach=1.-smoothstep(.411,.49,max(rim.x,rim.y));
         vec3 ray=reflect(-v,n);
         float lateral=dot(t,ray);
         vec2 cell=fract((vec2(lateral,ray.y)/max(.333,front)+vec2(u,krPos.y)*.04)*vec2(7.51,5.27));
         float tower=(1.-smoothstep(.151,.207,abs(cell.x-.5)))*(1.-smoothstep(.226,.311,abs(cell.y-.5)));
         vec3 sky=mix(vec3(.052,.064,.083),vec3(.27,.336,.41),smoothstep(-.23,.671,ray.y));
         sky*=1.-tower*.674*smoothstep(-.09,.243,ray.y);
         float glazing=.136+.466*pow(1.-front,3.);
         float night=smoothstep(4.828,7.048,abs(kTownHour-12.484));
         #ifdef CITY_LOCAL_GLASS
         vec2 slope=vec2(lateral,ray.y)/max(.169,front);
         vec3 block=mirrorVista(krPos,n,slope,sky,sky,.943);
         sky=block*vec3(.898,.957,.981)+vec3(.009,.013,.015);
         glazing=.226+.611*pow(1.-front,2.645);
         #endif
         outgoingLight=mix(glass*(.707+.289*reach+.143*night),sky*(1.-.628*night),glazing*(1.-.419*night));
         #include <opaque_fragment>`)
   }
   return mat
}

// Local axes at each street edge, independent of whether it is a retail
// portal. The neighbouring tenant sometimes shares the same ground BIN.
function wallKit(lib){
   const {k,B,G,R,face,pier,band,quad,masonry,matGlass,sash,door}=lib
   const a=streetArt(k),{label,P,glass,lamp}=a
   function plaque(name,x,y,z,w,h,trim=ink,lit=false){
      B(x,y,z-.078,w,h,.154,trim)
      label(name,x,y,z+.008,w-.047,h-.033,0,0,0,lit)
   }
   function blade(name,x,y,w,h,offset=.422,c=ink){
      const Z=offset+w*.5,D=.229
      for(let k of [-.341,.344]){
         const Y=y+h*k
         B(x,Y,.177,.129,.362,.334,zinc)
         B(x,Y,Z*.517,.114,.089,Z+.078,c)
      }
      B(x,y,Z,D,h,w,c)
      B(x,y+h/2+.015,Z,D+.04,.047,w+.143,zinc)
      for(let s of sides)G(x,y,Z,s*half,()=>{
         label(name,0,0,D/2+.008,w-.062,h-.062)
         if(h>2.267)for(let t of sides)B(t*(w*.5-.036),0,D*.5+.011,.031,h-.027,.036,c)
      })
   }
   function cover(name,x,y,w,c,p=1.342,drop=.367,h=.298){
      const d=hypot(p,drop)
      B(x,y-drop/2,p*.5+.122,w,.069,d,c,0,atan2(drop,p))
      B(x,y-drop-h*.5,p+.12,w,h+.041,.088,c)
      label(name,x,y-drop-h*.5,p+.173,w*.986,h)
      for(let s of sides)quad(c,[x+s*w/2,y,.122],[x+s*w/2,y-drop,p+.12],
         [x+s*w/2,y-drop-h,p+.12],[x+s*w/2,y-drop-h,.139])
      for(let s of sides)B(x+s*(w*.5-.134),y-drop-.19,p*.46,.047,.067,p+.085,ink)
   }
   function marquees(x,y,w,n=3,c=ink,depth=.93){
      for(let j=0;j<n;j++){
         const X=x+w*((j+.5)/n-.5)
         B(X,y-.098,depth*.5,.041,.053,depth,c,0,.116)
         B(X,y-.134,depth,.213,.077,.24,c,0,.364)
         P(X,y-.187,depth+.012,.173,.163,lamp,0,1.167)
      }
   }
   function pane(x,y,w,h,c,v=1,flat=false){
      const n=max(1,round(w/2.896)),l=w/n
      face(ink,x,y,.018,w,h)
      for(let i=0;i<n;i++){
         const u=x+(i+.5-n*.5)*l
         a.retail(v,u,y,.048,l-.061,h-.038)
         if(!flat)face(c,u,y+h*.185,.177,l-.089,.066)
         if(i>0)pier(u-l*.5,y,h,.19,.079,c)
         if(i===0&&!flat&&h>2.84&&w>2.481){
            const Y=y-h/2
            for(let s of sides){
               B(u+s*.541,Y+1.349,.172,.061,2.692,.084,c)
               B(u+s*.032,Y+1.143,.215,.017,.804,.055,brass)
            }
            B(u,Y+2.694,.159,1.149,.096,.096,c)
         }
      }
      for(let s of sides)pier(x+s*(w*.5-.065),y,h,.199,.129,c)
      band(y-h*.5+.157,w-.036,.274,.219,c,x)
   }
   // Dress the shallow window returns rather than stamping a billboard
   // across the door. All fixtures sit forward of the moving room image
   // and stay within the original pier depth below head height.
   function dress(key,x,w,y,H,c){
      const cosmetics=key==='nature',bar=key==='bar2',bakery=key==='bread'||key==='coffee'
      const bistro=key==='jon3'||key==='pocha'||key==='jib',tea=key==='gong'||key==='grace'
      const n=max(1,round(w/2.896)),l=w/n,door=x-(n-1)*l*.5
      if(w<2.55||H<2.714)return
      const trim=bar?0xb08563:bakery?0x957655:cosmetics?0x7e8846:bistro?0x634633:0x433729
      if(w>3.28){
         // Door closers, security strike, a pair of brass D-pulls and
         // small printed collection instructions at the entrance.
         B(door,y+2.649,.213,1.139,.063,.084,c)
         for(let s of sides){
            const u=door+s*.083
            for(let j of [.802,1.454])B(u,y+j,.228,.031,.035,.094,trim)
            B(u,y+1.128,.287,.029,.684,.026,trim)
         }
         B(door-.371,y+2.58,.223,.246,.064,.082,trim)
         P(door-.226,y+.143,.234,.447,.142,zinc)
         P(door+.232,y+.143,.234,.439,.142,zinc)
         if(bakery||bar||cosmetics||bistro||tea){
            const k=cosmetics?'sale':bar?'record':bistro?'lunch':bakery?'hours':'brew'
            label(k,door-.327,y+1.705,.125,.308,k==='hours'?.126:.308)
            label(bar?'late':bistro?'delivery':'hours',door+.294,y+1.483,.127,.356,.124)
         }
      }
      if(!(bakery||cosmetics||bar||bistro||tea))return
      const right=x+w*.5,last=right-l*.5
      band(y+H-.097,w-.061,.132,.284,trim,x)
      face(0x251f1d,x,y+H-.189,.239,w-.126,.035)
      for(let i=0;i<=n;i++){
         const u=right-(i===0?.101:i===n?w-.101:i*l)
         face(trim,u,y+H*.5,.221,.026,H-.063)
      }
      if(bar){
         const valance=y+H*.685
         face(0x362b32,x,valance,.204,w-.126,.126)
         for(let v of sides)face(brass,x,valance+v*.067,.227,w-.158,.017)
         for(let i=0;i<n;i++){
            const u=right-(i+.5)*l
            const trans=H*.315-.236
            for(let j of sides){
               const p=u+j*l*.303
               pier(p,valance+.03+trans*.5,trans,.182,.057,trim,.063)
            }
            for(let j=-1;j<=1;j++){
               const p=u+j*l*.291
               B(p,valance+.127,.188,.126,.104,.054,trim)
               B(p,valance+.126,.237,.072,.074,.039,0x785632)
            }
         }
         if(n>1){
            plaque('late',last,valance+.315,.318,min(2.038,l*.737),.344,0x291e2d,true)
            B(last,y+.557,.144,l-.147,.471,.166,0x472735)
            face(0x2d1d25,last,y+.536,.244,l-.26,.322)
            for(let j=0;j<round((l-.2)/.169);j++)face(0x74434a,last-(l-.357)*.5+j*.169,y+.533,.258,.031,.306)
            B(last,y+.801,.172,l-.135,.074,.245,0x976744)
            B(last,y+.964,.154,l-.191,.051,.132,0x2f2931)
            for(let s of sides){
               const u=last+s*(l*.5-.353)
               B(u,y+.893,.163,.053,.175,.108,0x56442e)
               B(u,y+2.193,.142,.392,.542,.084,ink)
               label(s===1?'g6':'disc',u,y+2.19,.204,.354,s===1?.164:.354)
            }
            // Padded bench and a fluted bar top behind the latch stile.
            for(let j=-3;j<=3;j++)B(last+j*(l-.82)/7,y+1.059,.111,(l-.918)/7,.391,.068,0x522d3d)
            B(last,y+1.173,.201,l-.569,.058,.174,0x725548)
            for(let j=0;j<3;j++){
               const u=last+(j-1)*.444
               B(u,y+1.294,.155,.117,.173,.107,0x2a3234)
               B(u,y+1.401,.153,.077,.071,.068,brass)
               P(u,y+1.299,.221,.091,.096,lamp)
            }
         }
      }else if(cosmetics&&n>=2){
         // Display a run of real product silhouettes below a photo
         // of the shop's back wall. A planting strip hides the base.
         B(last,y+.498,.132,l-.16,.786,.152,0xa0a45e)
         face(0x384832,last,y+.466,.228,l-.218,.598)
         const plants=window.CityBotanicals?.(k)
         for(let i=0;i<8;i++){
            const U=last+(i-3.5)*.315
            plants?.spray([4,3,3,4,4,3,4,3][i],U,y+.132,.287,.736,.423+((i*3)%5)*.059,.276*sin(i*1.247),1,i%2?0xf8f4df:0xdadfd5)
         }
         for(let s of sides)B(last+s*(l*.5-.137),y+1.426,.146,.063,1.397,.126,0x8d9060)
         for(let t=0;t<2;t++){
            const v=y+.891+.413*t
            B(last,v,.16,l-.163,.054,.199,0xc9c88c)
            face(0xeeddb6,last,v,.273,l-.212,.029)
            for(let j=-6;j<=6;j++){
               if(t&&j>=2)continue
               const U=last+j*.177,h=.117+((j+7+3*t)%5)*.037
               const jars=[0x6f9043,0xb8bc7f,0xeee2b7,0xd8ad89,0xe3e3e1]
               B(U,v+.027+h*.5,.149,.125,h,.119,jars[floor((j+7+t*2)/3)%5])
               B(U,v+.044+h,.15,.095,.031,.093,t?0x81864c:0xc2ae77)
               face(cream,U,v+.039+h*.49,.221,.093,h*.442)
               face(0x637635,U,v+.055+h*.49,.234,.068,.019)
            }
         }
         B(last+.733,y+1.907,.153,.719,1.137,.094,0x546040)
         a.poster('serum',last+.733,y+1.904,.22,.665,1.079)
         a.poster('serum',door-.874,y+1.316,.126,.535,.816)
      }else if(bakery||tea){
         if(n>1){
            const U=last+l*.206
            B(U,y+1.659,.156,.722,1.153,.105,0x392d27)
            a.poster(key==='bread'?'bread':'latte',U,y+1.653,.223,.652,1.081)
            B(U,y+2.283,.131,.811,.071,.172,0x725839)
            B(U,y+2.241,.184,.493,.019,.061,lamp)
            for(let s of sides)B(U+.266*s,y+2.508,.129,.022,.409,.015,0x785632)
            B(last,y+.589,.148,l-.163,.589,.137,0x70523b)
            for(let i=0;i<14;i++)face(i%3===1?0x996943:0x87644b,last+(i-6.5)*(l-.278)/14,y+.591,.23,(l-.44)/14,.493)
            B(last,y+.914,.159,l-.161,.083,.217,0xcca67b)
            for(let j=0;j<3;j++){
               const p=last-.44+j*.236,h=j===1?.243:.181
               B(p,y+.956+h/2,.137,.138,h,.128,j===1?0xb37855:0xe9d0a7)
               B(p,y+.963+h,.139,.164,.035,.146,0x49362a)
               face(0x6d5237,p,y+1.046,.216,.082,.043)
            }
         }
      }else if(bistro){
         for(let i=0;i<n-1;i++){
            const u=right-(i+.5)*l
            B(u,y+.458,.144,l-.138,.524,.169,0x472e2d)
            for(let j=-2;j<=2;j++)B(u+j*(l-.156)/5,y+.712,.127,(l-.242)/5,.421,.123,0x643732)
            B(u,y+.901,.146,l-.191,.072,.185,0x855949)
            for(let s of sides){
               const U=u+l*.371*s
               B(U,y+1.431,.122,.322,.427,.076,0x422c24)
               label(s===1?'soup':'meal',U,y+1.436,.182,.291,.386)
            }
         }
      }
   }
   function display(x,w,bottom,head,y,theme){
      let [key,c,v=1]=theme
      if(w<.082)return
      if(!key||w<1.424){
         masonry(x,(bottom+head)/2,.111,w,head-bottom,c||zinc,true)
         return
      }
      masonry(x,(y+bottom)/2,.023,w,y-bottom,c,true)
      const H=head-y
      const type={mart:1,paris:4,gong:2,grace:3,bcd:5,bcd2:5,hotel:6,corner:6,dolls:9,pocha:8,bar2:8,pil:9,bread:7,nature:10,jib:11,jon3:5,thanks:4,coffee:7,cafe:0,broth:5,market:1,store:9,optical:3,twenty:8,bakery:4,store2:6,korean:8,diner:11,beauty:10,counter:7,records:3}[key]
      pane(x,y+H*.5,w,H,c,type??v)
      dress(key,x,w,y,H,c)
      if(w>2.04){
         const offset=(key==='bcd'||key==='mart')?.087:0
         if(plateLayout[key]){
            B(x,head+.412,.352,w-.045,.741,.179,c)
            a.nameplate(key,x,head+.411,.456,w-.094,.708)
         }else plaque(key,x,head+.413+offset,.449,w-.045,.743+offset,c)
         if(w>3.553&&key!=='bcd'&&key!=='mart')marquees(x,head+1.096,w,round(w/2.7),c)
      }
   }
   function grill(x,y,h,w,k){
      const n=round(h/.195)
      face(ink,x,y,.129,w,h)
      for(let i=0;i<n;i++)face(k,x,y-h*.5+h/n*(i+.5),.157,w-.031,.074)
   }
   return {...a,lib,plaque,blade,cover,marquees,pane,display,grill}
}
function upperWindows(a,d,j,w,y,H,count,theme={}){
   const {lib,B,P,grill}=a,{masonry,sash,cornice,face,m,band,pier,frieze,matGlass}=lib
   const n=max(1,count),height=H-y,stone=theme.tone??d.color,classic=theme.classic??d.mode===7
   if(height<.35)return
   const bays=max(1,theme.bays||round(w/2.976)),l=w/bays
   const levels=theme.show??min(n,n>7?3:n)
   const dy=height/n
   masonry(0,(H+y)/2,.011,w,height,stone,classic)
   if(n>levels){
      const lo=y+levels*dy
      face(d.mode===1?m.tier1:m.tier0,0,(H+lo)/2,.051,w,height-dy*levels,(d.id%5)/8,(d.id%7)/8,bays/8,(n-levels)/8,stone)
      band(lo,w,.161,.281,theme.trim??ash)
      if(classic){
         for(let i=1;i<bays;i++){
            const x=l*(i-bays/2)
            if(i%3===0||i===1||i===bays-1)pier(x,(H+lo)/2,H-lo,.154,.234,stone)
         }
         band(H-dy,w,.122,.218,theme.trim??bone)
      }
   }
   for(let i=0;i<levels;i++){
      const base=y+i*dy
      const storefront=theme.market&&i<theme.market
      const tone=theme.trim??(classic?bone:ironTrim(d.id))
      const lH=dy*(classic?.803:.83)
      const tr=theme.metal??(classic?jet:0x27221e)
      const v=base+dy*.493
      for(let t=0;t<bays;t++){
         const x=(t+.5-bays/2)*l
         const W=l*(storefront?.91:classic?.756:.739)
         const code=(d.id+i*11+t*7)%75
         if(storefront){
            a.retail(({1015844:5,1015847:0,1015848:3,1015806:5,1015832:3,1015825:0})[d.id]??6,x,v,.089,W,lH)
            face(tr,x,v+lH*.25,.128,W,.089)
            face(tr,x,v,.137,.064,lH)
            band(v-lH/2,l-.018,.166,.267,tr,x)
         }else{
            sash(x,v,.063,W,lH,classic&&i===0?0:1,theme.frame??tone,code)
            band(v-lH/2+.093,W*.948,.131,.221,tone,x)
            if(classic&&i===0&&W>1.219){
               band(v+lH/2,W*.947,.119,.24,tone,x)
               if(W>1.572)face(tr,x,v,.106,.057,lH*.805)
            }
            if(i<3&&code%6===4&&W>1.036){
               B(x,v-lH*.236,.273,.612,.392,.527,ash)
               grill(x,v-lH*.234,.329,.553,jet)
               for(let g=0;g<5;g++)face(0x615e56,x,v-lH*.276+.051*g,.545,.504,.033)
            }
         }
      }
      if(classic&&i===0&&height>4.39)frieze(0,base+dy-.089,.194,w,.191,theme.frieze??tone)
      if(i<levels-1)band(base+dy+.076,w-.043,.117,.219,theme.trim??stone)
   }
   if(!theme.open)cornice(H-.293,w,.642,theme.trim??stone,.446)
}
function ironTrim(id){return [0x716352,0x9f8b72,0xac9480,0x746857][id%4]}

// A narrow shipping counter occupies the west pier at 35 W 32.
// Keep the passage on the original shop axis. The return of the door,
// exterior pull and threshold are distinct from the solid display case.
function bookPier(a,left,len,x,top){
   const {B,P,R,label,poster,glass,lamp}=a,bronze=0x584638
   B(x,top/2,.082,len,top,.201,0x58463e)
   for(let i=0;i<8;i++)P(x,i*.466+.321,.194,len-.029,.013,0x302a27)
   for(let i of [1,2])P(-.788-.752*i,1.772,.211,.014,3.54,0x332c27)
   B(x,.133,.221,len+.028,.266,.094,0x393331)
   B(x,.282,.232,len,.035,.066,0x8a7361)
   B(left+.079,1.413,.206,.113,2.826,.112,bronze)
   B(-.716,1.329,.216,.081,2.656,.145,0x39312b)
   B(-.741,1.352,.289,.026,2.644,.021,0xa28061)
   const X=-2.368
   B(X,1.445,.247,1.217,1.673,.092,0x37281f)
   B(X,1.446,.291,1.109,1.573,.045,0x75573e)
   for(let i of sides){
      B(X+.576*i,1.441,.328,.038,1.652,.062,0x98724f)
      B(X,1.442+i*.799,.321,1.127,.04,.059,0xb69b73)
   }
   poster('preorder',X-.236,1.551,.329,.544,.879,0,0,-.031)
   poster('jacket',X+.297,1.662,.334,.413,.642,0,0,.025)
   label('kart',X,2.112,.332,.961,.165)
   label('kgift',X+.316,1.206,.338,.388,.179,0,0,.036)
   for(const [i,x0]of [-.317,0,.321].entries()){
      const u=X+x0,w=.278,h=i===0?.312:.263
      B(u,.767+h*.5,.335,w,h,.059,[0xd8bc9c,0xac7961,0xc29465][i])
      P(u,.767+h*.5,.379,.028,h,0xb88a55)
      poster(i===1?'collection':'parcel',u+.044,.852,.393,.132,.089,0,0,(i-1)*.061)
   }
   B(X,.747,.348,1.149,.051,.181,0xbe9568)
   for(let u of [X-.449,X+.462]){
      R(u,2.366,.208,u,2.449,.533,.017,bronze,6)
      B(u,2.447,.529,.179,.076,.148,bronze)
      B(u,2.408,.542,.128,.018,.106,lamp)
   }
   B(-1.198,1.529,.235,.886,1.519,.104,0x302723)
   B(-1.196,1.53,.295,.859,1.488,.042,0x847566)
   B(-1.197,1.529,.321,.823,1.46,.034,0x1d1e22)
   poster('ship',-1.196,1.989,.354,.789,.416)
   poster('welcome',-1.197,1.513,.354,.785,.467)
   poster('collection',-1.332,1.056,.351,.467,.308)
   poster('parcel',-.938,1.116,.354,.218,.159,0,0,.049)
   P(-1.196,1.529,.372,.819,1.427,glass)
   for(let i of sides)for(let j of sides)B(-1.186+i*.38,1.532+j*.713,.399,.019,.02,.016,alloy)
   B(-1.198,.768,.316,.936,.047,.203,bronze)
   for(let j=0;j<2;j++){
      B(-1.402+.443*j,.537,.263,.356,.171,.113,0x352d29)
      for(let t=0;t<4;t++)B(-1.401+.443*j,.484+t*.036,.326,.317,.011,.019,0x88796c)
   }
   B(-1.374,2.417,.254,.218,.118,.097,0x352e29)
   R(-1.39,2.415,.302,-1.39,2.443,.478,.023,steel,6)
   B(-1.388,2.448,.472,.216,.096,.126,bronze)
   B(-1.388,2.397,.481,.171,.024,.088,lamp)
}

// The independent plates below frame the three public entrances. Their
// real corner columns and clerestories continue over the double-height
// rooms, without leaving a second generic wall through the stairwell.
function reveal(a,d,shop,W,lo,H){
   const {B,P,G,R,label,lib,lamp,glass,plaque,marquees}=a
   const w=shop.w,A=w*.5,y=shop.y-d.base,o=shop.offset,id=d.id
   const K=id===BOOKS,M=id===MUSIC,F=id===COURT
   const side=K?0x544437:M?jet:alloy,tone=F?cream:K?0xbca893:0x453641
   const top=F?7.942:K?4.006:3.675,head=F?2.62:K?2.23:2.32
   const trim=K?0x241e1b:F?alloy:ink,L=shop.depth
   G(o,y,.006,0,()=>{
      B(0,-.215,-L/2,w,.357,L+.011,ash)
      B(0,(lo-y)/2-.015,.018,w,y-lo-.022,.119,zinc)
      for(let s of sides){
         const X=s*(A-.102)
         B(X,top/2,-.061,.207,top,.436,side)
         B(X,top/2,.147,.109,top,.086,trim)
      }
      for(let side of sides){
         const gate=F?.729:.679
         if(K&&side<0){
            const len=A-gate-.137,x=-(A+gate-.137)*.5
            bookPier(a,-A,len,x,top)
            continue
         }
         const len=A-gate-.112,x=side*(gate+len/2)
         const opening=M?2.539:K?2.699:F?2.64:head
         const h=K?.67:M?.413:.092
         const width=K?len-.198:len
         const depth=M?.043:.078
         B(x,h/2-.064,.036,len,h+.106,.208,side===1&&K?0x473a34:trim)
         B(x,h+.025,.099,len,.091,.219,trim)
         P(x,(opening+h)/2,depth,width,opening-h-.036,glass)
         B(side*(gate+.014),opening/2,.063,.108,opening,.131,trim)
         if(F){
            for(let i=1;i<4;i++){
               const u=side*(gate+len*i/4)
               B(u,opening/2,.081,.044,opening,.119,trim)
               if(i===1)B(u-.083*side,1.223,.183,.033,.678,.037,zinc)
            }
         }else if(M){
            B(x,opening/2,.106,.061,opening,.139,trim)
            if(side<0)label('phone',x,1.845,.153,.531,.513)
            else label('number',x,1.64,.157,.568,.401)
         }else {
            B(1.164,.379,.146,.368,.191,.06,0x302f31)
            for(let n=0;n<5;n++)P(1.165,.312+n*.033,.186,.323,.013,0x130f0e)
            for(let n=0;n<3;n++)B(1.78+n*.161,.424,.196,.121,.122,.171,zinc)
            label('tax',2.709,2.313,.102,.556,.291)
            label('kgift',2.713,1.986,.104,.557,.277)
            label('kdesk',2.651,1.711,.103,.628,.211)
            label('kTop',1.928,.819,.121,2.213,.195)
         }
         for(let y of [.841,1.49])B(side*(gate-.064),y,.145,.059,.039,.134,trim)
         B(side*(gate-.064),1.166,.224,.031,.699,.044,K?brass:steel)
      }
      if(K){
         P(0,2.458,.061,1.238,.417,glass)
         B(0,2.255,.072,1.372,.117,.147,trim)
         label('kshop',0,2.439,.097,.968,.217)
         B(.006,.009,.053,1.429,.023,.314,zinc)
         for(let j=0;j<4;j++)B(.004,.022,-.043+.063*j,1.33,.013,.024,0x594c44)
         B(.028,2.231,.157,1.283,.058,.107,0x726153)
         B(-.439,2.171,.091,.391,.067,.171,0x40352b)
         for(let i=0;i<3;i++)B(-.663,.412+i*.778,.231,.063,.119,.059,brass)
         B(-.61,1.159,.254,.039,.654,.051,brass)
         for(let j of [.848,1.464])B(-.648,j,.198,.129,.034,.088,0xaf8c54)
         B(1.899,.627,.165,2.458,.039,.104,0x8c7256)
         B(1.903,.123,.159,2.466,.222,.083,0x342b27)
         for(let i of sides){
            B(1.899+i*1.178,1.69,.125,.072,1.996,.11,0x392c24)
            B(1.899+i*1.18,1.688,.187,.019,1.986,.035,brass)
         }
         for(let i=0;i<3;i++){
            const u=.994+.432*i
            R(u,2.637,.013,u,2.399-i*.052,.013,.005,steel,4)
            const v=2.277-i*.052
            B(u,v,.018,.24,.265,.033,0xefd5ad)
            a.poster(i%2?'preorder':'jacket',u,v,.047,.201,.238,0,0,(i-1)*.041)
         }
         B(.962,2.66,.051,4.094,.121,.221,trim)
         B(.892,3.287,.079,4.553,1.21,.189,side)
         for(let i=0;i<4;i++)B(-.519+1.143*i,2.684,.248,.143,.034,.166,lamp)
         for(let i=0;i<3;i++)P(.89,2.794+i*.406,.181,4.491,.013,0x352c29)
      }else{
         P(0,(head+top)*.5,.083,w-.192,top-head-.081,glass)
         B(0,head,.119,w-.116,.127,.158,trim)
         if(F){
            for(let x of [-3.56,-1.38,1.379,3.557])B(x,5.192,.089,.047,5.113,.091,alloy)
            for(let x of [-4.17,4.17])R(x,.005,-.56,x,7.889,-.56,.207,cream,12)
            B(0,4.608,.177,w,.114,.244,trim)
            plaque('food',0,4.862,.64,w+.078,1.192,0xcc251a)
            B(0,4.865,.28,w,1.137,.468,0xb82119)
            plaque('kung',0,3.647,.127,2.635,.677,jet,true)
            plaque('jian',0,3.012,.17,2.637,.596,oak,true)
            label('brew',-2.859,3.383,.171,1.14,1.106)
            label('meal',3.287,3.393,.176,1.261,1.157)
            label('soup',-3.61,1.309,.122,.76,.812)
            label('side',3.597,5.967,.185,.732,.721)
            label('court',-3.612,5.951,.183,.761,.739)
         }else{
            plaque('gbar',-1.666,2.944,.319,3.204,.71,ink,true)
            plaque('g5',1.671,2.957,.332,3.053,.597,0x8f2a27)
            label('g11',0,2.151,.229,1.337,.244)
            for(let x of [-2.109,2.397])B(x,3.387,.413,.211,.071,.396,lamp,0,.218)
         }
      }
      if(!F){
         // Open leaf on the inside of the left jamb.
         G(-.697,0,-.593,half,()=>{
            for(let y of [.078,head-.081])B(0,y,0,1.069,.112,.055,trim)
            B(.527,head/2,0,.06,head,.071,trim)
            B(-.528,head/2,0,.053,head,.074,trim)
            P(0,head/2,-.019,1.043,head-.123,glass)
            B(.416,1.208,.056,.037,.662,.063,steel)
         })
      }
   })
}
function booksFront(a,d,j,w,h,n,y,lo,active){
   const {B,P,lib,marquees,display,plaque,blade,G,cover}=a
   const H=active.y-d.base+3.992,x=active.offset,W=active.w
   const top=H+.091
   upperWindows(a,d,j,w,top,h,2,{classic:true,tone:0x88725f,bays:9,frame:0x493d31,trim:0x987e64})
   const {pier,face,band,masonry}=lib
   for(let i=0;i<=9;i++){
      const X=w*(i/9-.5)
      pier(X,(top+h)/2,h-top,.254,.368,0x826a56)
      band(h-.662,.517,.195,.324,0x96795d,X)
   }
   const r=x+W/2,p=w/2
   display((-p+x-W/2)/2,p+x-W/2,lo,H-.626,y,[null,0x55473f])
   // One shared reveal at the west joint.
   B(-p+.738,H*.337,.069,1.413,H*.653,.183,ink)
   a.lib.matGlass(-p+.742,H*.331,.17,1.28,H*.601,0)
   plaque('kos',-p+.638,H-.912,.291,1.834,.333,ink)
   display(r+2.815,5.63,lo,H-.752,y,['nature',0x69703d,0])
   display(r+10.033,8.806,lo,H-.752,y,['bread',0x27332a])
   display((r+14.436+p)/2,p-r-14.436,lo,H-.752,y,['pil',0x392f2a])
   reveal(a,d,active,w,lo,h)
   B(0,H-.009,.217,w,.136,.423,0x332e2b)
   B(0,H+.084,.31,w,.067,.513,0x28272c)
   P(0,H+.167,.417,w,.073,0x4b4743)
   B(x+.611,H-.853,.222,4.683,.831,.114,0x372b25)
   plaque('koryo',x+.611,H-.856,.344,4.53,.738,0x4f423a)
   for(let t of sides){
      B(x+.616,H-.854+t*.381,.34,4.633,.034,.066,0x886f59)
      B(x+.615+t*2.292,H-.855,.343,.047,.765,.046,0x887564)
      B(x+.292,H-.232+t*.173,.552,W-.114,.022,.038,0x4f3323)
   }
   B(x+.412,H-.413,.243,W-.411,.058,.499,0x483727)
   B(x+.681,H-1.286,.277,4.527,.087,.468,0x473831)
   for(let i=0;i<4;i++)B(x-1.408+1.311*i,H-1.346,.336,.21,.048,.117,a.lamp)
   plaque('kTop',x+.292,H-.235,.553,W-.127,.341,0x805437)
   cover('bread2',r+10.041,H-.723,8.65,0x283f31,1.196,.198,.281)
   blade('bY',r+5.874,H+1.936,.71,2.596,.356,0x601f24)
   return true
}
function courtFront(a,d,j,w,h,n,y,lo,active){
   const {B,R,label,lib,plaque,blade,G}=a
   const {pier,band,masonry,sash,door,frieze}=lib
   reveal(a,d,active,w,lo,h)
   const H=active.y-d.base+7.942,W=active.w
   const r=active.offset+W/2,l=active.offset-W/2,p=w/2
   upperWindows(a,d,j,w,H,h,n-2,{tone:0xb7ab99,trim:0xb4a894,bays:5,frame:0x444143})
   for(let [u,v] of [[-p,l],[r,p]]){
      const width=v-u,x=(u+v)/2
      masonry(x,(lo+H)/2,.092,width,H-lo,0xb3a899,true)
      pier(x,H/2,H,.31,width-.091,0xb4a68e)
      for(let k=0;k<16;k++)band((k+.581)*H/16,width-.013,.037,.328,0x776857,x)
      if(width>1.834){
         door(x,y,.344,width-.418,3.599,10,11)
         sash(x,6.483,.393,width*.608,2.416,1,0xb7af9d,9)
         plaque('side',x,3.946,.454,.618,.376,0x332e2b)
      }
   }
   for(let g of [r+.313,l-.282]){
      pier(g,12.359,8.394,.361,.517,0xafa38d)
      blade(g===r?'bF':'b5',g,6.379,.897,3.897,.541,0x26313d)
   }
   band(H-.206,w,.239,.456,0x948779)
   band(H-.077,w,.114,.538,cream)
   frieze(0,H+.217,.366,w,.294,0xaa967e)
   band(4.489,p-r,.239,.652,stone,(p+r)/2)
   return true
}

// Pair of brass guardian lions in shallow relief at the restaurant.
// Each is a few low-poly castings baked into the ordinary paint batch.
function doorGuardians(a,x,y){
   const {k,B,G,R}=a,{T}=k,facet=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
   const gold=0xb58139,glint=0xdfad59,bronze=0x704624,dark=0x422414
   function stud(x,y,z,r,h,d,c){
      M.makeScale(r,h,d);M.setPosition(x,y,z)
      k.add(facet,c,M)
   }
   for(let facing of sides)G(x+facing*.938,y,.219,0,()=>{
      B(0,.225,0,.382,.446,.257,0x413737)
      B(0,.421,.037,.417,.081,.263,0x976337)
      B(0,.468,.037,.436,.041,.29,0xb28555)
      B(0,.076,.033,.413,.096,.23,0x695143)
      B(0,.236,.131,.208,.164,.039,bronze)
      stud(0,.239,.167,.072,.065,.023,glint)
      stud(0,.683,.029,.171,.253,.137,gold)
      for(let side of sides){
         stud(side*.123,.609,.014,.087,.117,.094,bronze)
         stud(side*.082,.654,.103,.043,.151,.06,glint)
         stud(side*.087,.532,.149,.078,.052,.076,gold)
         for(let j=-1;j<=1;j++)stud(side*.085+.034*j,.524,.193,.023,.033,.034,glint)
         stud(side*.123,.968,.036,.071,.078,.056,bronze)
      }
      stud(0,.861,.037,.188,.198,.154,bronze)
      for(let j=0;j<10;j++)stud(.154*sin(.628*j),.869+.159*cos(.628*j),.102,.064,.068,.053,j%3?gold:glint)
      stud(0,.893,.137,.15,.141,.084,gold)
      for(let side of sides){
         stud(.067*side,.92,.209,.047,.036,.027,bronze)
         stud(.067*side,.92,.234,.021,.02,.014,dark)
         stud(.059*side,.951,.21,.065,.022,.024,glint)
         stud(.039*side,.855,.222,.062,.044,.052,glint)
      }
      stud(0,.882,.256,.043,.032,.031,dark)
      stud(0,.807,.223,.08,.038,.034,bronze)
      stud(0,.792,.251,.037,.049,.048,glint)
      R(.096*facing,.545,.199,.147*facing,.565,.216,.045,gold,7)
   })
}

// Three adjacent narrow upper-floor businesses are the most recognizable
// section of Korea Way. Their mullions span storeys, unlike the older
// industrial window system on either side of this group.
function nightRow(a,d,j,w,h,n,y,lo,active){
   const {B,P,R,lib,label,plaque,blade,pane,marquees,lamp,retail}=a
   const {masonry,band,pier,sash,matGlass,face,frieze}=lib
   const g=d.id===MUSIC,k=d.id===1015831,p=w/2
   const tone=g?0xb09573:k?0x986153:0xa69881
   const trim=g?0x312f2b:k?0x262627:0x463937
   const base=g?3.515:k?active.head+active.y-d.base:3.341
   if(g)reveal(a,d,active,w,lo,h)
   else if(k){
      for(let s of sides)pier(s*(p-.078),base*.5,base+.144,.253,.151,0x833325)
      face(ink,0,(active.y-d.base+lo)/2,.048,active.w,active.y-d.base-lo)
   }else{
      face(0x34251a,0,(y+lo)/2,.017,w,y-lo)
      pane(.488,(base+y)/2,w-1.084,base-y,0x392628,5)
      const door=.488-(w-1.084)*.25
      doorGuardians(a,door,y)
      B(door,2.892,.258,2.198,.162,.287,0x4d2520)
      for(let q of [-1,1]){
         const X=door+q*.866
         B(X,2.794,.272,.348,.071,.457,0x60422f)
         R(X,2.772,.414,X,2.624,.414,.016,brass,6)
         lib.frustum(X,2.318,.414,.098,.181,.147,0xb53a22,9)
         lib.frustum(X,2.465,.414,.181,.098,.147,0xcf5833,9)
         lib.frustum(X,2.286,.414,.113,.113,.042,brass,9)
         lib.frustum(X,2.59,.414,.113,.113,.042,brass,9)
         R(X,2.213,.414,X,2.294,.414,.036,0xb58139,6)
      }
      label('delivery',door-.327,1.349,.141,.312,.116)
      label('hours',door+.31,1.573,.142,.344,.122)
      label('meal',door+.674,1.71,.131,.347,.367)
      label('mark',door-.696,1.749,.136,.276,.292)
      B(1.438,.623,.184,2.179,.557,.104,0x30211d)
      face(0x7b4536,1.438,.611,.252,2.101,.432)
      for(let j=-3;j<=3;j++)face(0xad8760,1.437+.287*j,.607,.279,.047,.419)
      lib.door(-p+.579,y,.18,.981,2.81,10,30)
      B(-p+.12,1.693,.139,.221,3.39,.384,0x595149)
   }
   masonry(0,(base+h)/2,.028,w,h-base,tone,!k)
   for(let s of sides){
      const x=s*(p-.218)
      pier(x,(base+h)/2,h-base,.372,.41,tone)
      for(let i=0;i<14;i++)face(k?0x66392c:0x776047,x,base+i*(h-base)/14,.384,.388,.018)
      if(s>0&&!g)B(x-.096,(base+h)*.5,.444,.082,h-base,.119,0x4e4a42)
   }
   const span=w-.841
   function loft(a,b,night=false,glow=false){
      const y=(a+b)/2,l=span/3
      face(0x13151a,0,y,.058,span,b-a)
      for(let i=-1;i<=1;i++){
         const X=i*l
         if(!night)retail(g?8:k?3:6,X,y,.107,l-.121,b-a-.141)
         else {
            // Behind the narrow signs the upper bars stay inhabited even
            // in daylight. Deep timber rails hide adjacent floor edges.
            retail(g?a<6?8:a<8?0:5:8,X,y,.103,l-.135,b-a-.192)
            face(trim,X,b-.528,.149,l-.121,.076)
            face(0x29252a,X,y,.152,.061,b-a-.234)
            face(0x422a29,X,a+.391,.132,l-.143,.314)
            face(0x785a47,X,a+.571,.161,l-.126,.055)
            for(let j=0;j<3;j++){
               const u=X+(j-1)*(l-.224)*.303,H=.19+((i+1)*3+j)%4*.073
               face(j===0?0x391d25:0x543531,u,a+.597+H/2,.141,.247,H)
               face(0x97694c,u,a+.592+H,.158,.229,.028)
            }
            if(glow)for(let m=0;m<4;m++)B(X+(m-1.48)*.42,b-.68-(m%2)*.244,.148,.039,.095,.032,lamp)
         }
         // The retail shader already reflects the whole street. Add
         // narrow projecting bars and inner shoulders around the lights.
         for(let j of sides)face(trim,X+j*(l*.5-.108),y,.193,.046,b-a-.152)
         if(!night){
            face(0x242429,X,b-.419,.176,l-.127,.049)
            face(0x69564d,X,a+.214,.202,l-.115,.051)
         }
      }
      for(let j=0;j<=3;j++)pier((j/3-.5)*span,y,b-a,.297,.109,trim)
      band(a+.094,span,.174,.313,trim)
      band(b-.124,span,.237,.337,trim)
   }
   if(g){
      loft(3.437,6.694,true)
      loft(6.778,10.077,true)
      loft(10.182,13.867,true)
      loft(14.217,16.927)
      for(let i of [-1,1]){
         plaque('wabar',i*1.833,5.273,.314,.857,.259,0x261e1d)
         label(i===1?'disc':'record',i*2.382,12.081,.231,.621,.587)
      }
      for(let i=0;i<5;i++){
         const u=(i-2)*1.076
         B(u,3.474,.352,.031,.029,.637,0x604844,0,.144)
         B(u,3.406,.68,.198,.073,.198,0x483439)
         B(u,3.365,.684,.148,.039,.154,lamp)
      }
      plaque('g1',0,12.091,.476,3.89,1.629,0x27191c)
      plaque('web',-1.576,15.711,.406,2.744,.594,0x24303b,true)
      plaque('g12',1.68,14.873,.412,2.472,.563,0x271a23,true)
      plaque('g2',0,8.877,.496,3.951,1.134,0x1a171a)
      plaque('g4',0,7.947,.489,3.914,.492,ink)
      plaque('g3',0,10.447,.617,span+.249,.876,0x22334c)
      plaque('wabar',0,6.713,.695,span+.318,.926,0xdadad8,true)
      for(let i=0;i<4;i++)B(-2.884+i*1.922,6.71,.707,.029,.867,.033,0x727675)
      blade('bG',-p+.192,8.317,.762,2.474,.441,0x5f5951)
      blade('bW',-p+.31,5.235,.707,2.719,.438,0x212125)
      blade('bE',p-.171,14.763,.813,3.209,.362,0x4b3037)
      frieze(0,17.261,.359,w,.311,0xb39877)
   }else if(k){
      loft(base+.492,7.483)
      loft(7.543,10.843,true,true)
      loft(10.966,14.921)
      upperWindows(a,d,j,w,14.867,h,2,{tone,trim:stone,bays:3,classic:true})
      for(let z of [3.73,7.65]){
         B(0,z,.283,w,.458,.267,0xb22a22)
         plaque('kun2',0,z,.471,w-.213,.391,0x98180f)
      }
      a.cover('authentic',0,3.476,span+.23,0x902321,1.069,.267,.283)
      for(let t of sides){
         B(t*(p-.337),2.932,.625,.035,.037,1.151,0x5a4946)
         B(t*(p-.334),3.209,.529,.027,.041,.794,0x865335,0,.435)
         B(t*(p-.339),2.913,1.104,.153,.043,.156,lamp)
      }
      plaque('kun',0,6.967,.491,span+.107,.896,0x492c22)
      plaque('maze',0,10.66,.525,span+.256,.971,ink,true)
      plaque('silver',0,11.624,.451,span+.179,.607,cream)
      blade('bK',-p+.171,7.749,.829,2.492,.522,0x95201d)
      blade('bO',p-.287,9.43,.847,3.234,.486,0x14161b)
      blade('bM',p-.148,13.92,.959,3.903,.586,cream)
      plaque('lunch',-2.056,9.636,.183,.749,.413)
      for(let i=-5;i<=5;i++)B(i*.552,4.666+(i%2)*.129,.199,.051,.059,.06,lamp)
   }else{
      loft(3.791,7.017)
      loft(7.217,10.359)
      upperWindows(a,d,j,w,10.606,h,3,{tone,trim:stone,bays:3,classic:true})
      plaque('shanghai',-.284,3.388,.506,w-.739,.681,0x211c1b)
      plaque('hair',0,6.945,.491,span+.354,.829,0x1a181a)
      plaque('spa',0,10.396,.541,span+.431,.973,0xcf5125)
      plaque('spa2',0,9.152,.312,4.186,.886,0xc3c1b2)
      plaque('spaCard',1.886,8.309,.326,1.151,1.234,cream,true)
      plaque('spaCard',-1.842,8.34,.329,1.18,1.249,cream,true)
      blade('bSpa',-p+.219,9.734,.812,3.547,.51,0xb94b20)
      blade('bSY',p-.17,11.786,.758,3.633,.599,0x27442a)
      blade('bS',p-.353,5.793,.81,3.218,.483,cream)
      blade('bN',-p+.151,15.06,.736,3.646,.559,0x1c304e)
      blade('bNew',-p+.216,4.537,.526,2.711,.557,ink)
      for(let i=0;i<2;i++)plaque(i?'meal2':'soup',1.973+i*.613,1.314,.239,.536,.647)
      marquees(0,3.957,span,4)
   }
   return true
}

// NYC BIN 1015828 is 22 W 32, with a dark office entrance between
// storefronts. The bank faces the western half. The barbecue floor and
// sauna occupy the second and fourth levels respectively.
function twentyTwo(a,w,H,head,y,lo){
   const {lib,B,P,R,G,lamp,poster,label,display,pane,retail,plaque,marquees}=a
   const {pier,band,frieze,masonry,face,m}=lib
   const p=w/2,flank=3.073,l=p-flank,x=(flank+p)/2,base=0x363234
   const black=0x252529,metal=0x665f58,marble=0x343538,blue=0x165485
   const brass=0xb49156
   display(-x,l,lo,head,y,['dolls',0x6c5547,9])
   for(let j=0;j<2;j++){
      const X=-x+.514+j*1.529
      B(X,y+.588,.13,1.394,.518,.137,0x685044)
      B(X,y+.867,.15,1.461,.073,.186,0xc3a689)
      B(X+.057,y+1.153,.124,.539,.489,.098,j?0x643c38:0xb49979)
      face(j?0xb57652:0x795043,X+.057,y+1.221,.187,.524,.039)
      label('sale',X+.056,y+1.102,.208,.242,.22)
   }
   // Brushed frames, colored ribbon, recessed glass line and the ATM
   // vestibule. No doorway is cut through the authoritative shop wall.
   masonry(x,(y+lo)/2,.028,l,y-lo,metal,true)
   pane(x,y+(head-y)*.5,l,head-y,metal,6)
   B(x,head+.372,.279,l-.051,.823,.296,blue)
   poster('branch',x-.057,head+.337,.444,3.254,.792)
   for(let t of [-1,1]){
      band(head+.368+t*.426,l,.059,.481,0x3b4349,x)
      B(x+t*(l*.5-.156),y+1.926,.182,.256,3.911,.255,0x52606a)
      B(x+t*(l*.5-.162),y+1.911,.31,.119,3.871,.037,0x849199)
   }
   for(let j=0;j<3;j++){
      const u=x+(j-1)*l/3
      face(0x919794,u,y+2.724,.221,l/3-.195,.044)
      for(let z of [1.05,1.379])face(blue,u,y+z,.167,l/3-.19,.054)
      for(let n=0;n<3;n++){
         const X=u+(n-1)*.661
         face(0x6281a0,X,y+1.228,.154,.394,.067)
      }
      if(j===0){
         B(u+.733,y+1.38,.207,.257,.471,.137,0x44484b)
         P(u+.733,y+1.47,.296,.188,.122,0x7195aa)
         B(u+.733,y+1.341,.276,.193,.029,.054,zinc)
         for(let t of sides){
            B(u+t*.09,y+1.091,.274,.036,.657,.053,alloy)
            for(let v of [.783,1.407])B(u+t*.089,y+v,.237,.036,.042,.087,alloy)
         }
         poster('vestibule',u,y+2.316,.178,.746,.316)
      }else if(j===2){
         B(u,y+1.207,.156,1.758,1.866,.193,0x274761)
         for(let i of sides){
            const X=u+.411*i
            B(X,y+1.069,.247,.719,1.539,.145,0x767f83)
            B(X,y+1.313,.319,.605,.459,.067,black)
            P(X,y+1.314,.365,.492,.332,0x95bdd4)
            P(X,y+1.337,.379,.486,.107,0x315177)
            B(X,y+1.045,.341,.461,.066,.138,0x485056)
            B(X,y+.907,.349,.494,.084,.067,ink)
            B(X,y+.916,.384,.413,.027,.036,steel)
            B(X,y+1.628,.345,.63,.027,.036,lamp)
         }
         poster('vestibule',u,y+1.997,.279,.656,.24)
      }
   }
   // Deep black surround and brass house number. The three fixed
   // panels step back towards the revolving door.
   masonry(0,(H+lo)/2,.047,flank*2,H-lo,black,true)
   for(let t of sides){
      const X=t*2.308
      B(X,2.177,.251,1.503,4.601,.376,marble)
      for(let i=0;i<5;i++){
         const u=.44+i*.879
         face(i%2?0x28282a:0x202123,X,u,.454,1.432,.848)
         face(0x4f4b48,X,u-.423,.467,1.411,.019)
      }
      B(t*1.577,1.773,.339,.128,3.551,.278,brass)
      B(t*2.991,2.229,.477,.074,4.644,.052,metal)
      B(X,1.663,.485,.889,1.223,.088,black)
      B(X,1.663,.542,.828,1.183,.042,0x986e48)
      B(X,1.667,.566,.803,1.149,.039,0x222025)
      poster(t>0?'spa':'east',X,2.036,.603,.742,.307)
      label(t>0?'spa2':'jon3',X,1.694,.604,.728,.178)
      a.nameplate('lifts',X,1.416,.604,.738,.154)
      for(let i of [-1,1])B(X+i*.268,2.367,.493,.049,.09,.133,brass)
      B(X,2.408,.555,.772,.076,.12,black)
      B(X,2.367,.584,.678,.018,.075,lamp)
   }
   retail(6,0,1.726,.081,3.103,3.461)
   for(let u of [-1.432,-.668,0,.668,1.432]){
      B(u,1.73,.213,.064,3.47,.162,black)
      face(brass,u,1.732,.311,.027,3.457)
   }
   for(let t of sides){
      B(.078*t,1.116,.328,.033,.751,.039,brass)
      for(let v of [.769,1.451])B(.078*t,v,.275,.041,.042,.135,brass)
      B(.321*t,.174,.201,.602,.296,.134,metal)
   }
   B(0,2.589,.221,3.098,.141,.198,black)
   B(0,3.942,.347,5.93,1.261,.383,black)
   face(0x151518,0,3.966,.554,5.879,1.178)
   poster('tower',0,3.964,.588,1.592,1.046)
   for(let t of sides)face(brass,t*1.821,3.948,.586,1.963,.018)
   B(0,3.307,.538,5.961,.105,1.012,black)
   B(0,3.307,1.037,5.871,.049,.053,brass)
   for(let t=-2;t<=2;t++)P(t*1.083,3.239,.872,.171,.136,lamp,0,half)
   // Stone string courses have real soffits and side returns.
   band(H+.027,w-.098,.134,.597,0x948069)
   band(H+.152,w-.191,.117,.668,0xc5aa88)
   frieze(0,H+.363,.522,w-.233,.276,0x9d886e)
   band(H+.516,w-.047,.062,.58,0xb6a182)
   for(let i=0;i<=6;i++){
      const u=(i-3)*(w-.417)/6
      pier(u,H+2.17,3.154,.333,.319,0x927a62)
      for(let t of sides)face(0x665649,u+t*.104,H+2.184,.353,.038,2.943)
      band(H+3.642,.479,.259,.416,0xb29778,u)
      band(H+.698,.426,.261,.445,0xab957b,u)
   }
   for(let i=0;i<6;i++){
      const X=(i-2.5)*w/6
      retail(5,X,H+2.047,.226,2.662,2.814)
      for(let j=-1;j<=1;j++){
         face(black,X+j*.874,H+2.051,.269,.046,2.833)
         B(X+j*.874,H+3.066,.268,.128,.197,.049,0x695545)
      }
      face(black,X,H+2.512,.29,2.7,.086)
      if(i===1||i===4){
         B(X,H+1.503,.362,2.762,.989,.154,0x7b2721)
         poster('east',X,H+1.511,.464,2.634,.914)
      }
   }
   plaque('jon3',0,H+2.934,.481,5.908,.773,0x502723)
   marquees(0,H+3.573,5.789,3,0x534433,.886)
   for(let i of [-1,1]){
      const u=i*1.88
      B(u,14.063,.296,3.092,1.933,.181,0x193a60)
      poster('spa',u,14.066,.416,3.018,1.85)
      B(u,13.058,.354,3.141,.096,.203,0x272d3d)
   }
}

// Each cell is tied to a named building. A section edge without a
// registered walk-in gets a display return, never a collision-free void.
const tenants={
 1015843:{bays:6,fill:[['udon',0x282e2a,.386],['pil',0x2b2926,.235],['bar2',0x241c25,.379]],head:3.607,
    blades:[['bU',-.344,5.512,.77,2.943],['bJ',.404,6.414,.768,3.847]]},
 1015844:{bays:4,primary:'jong',tone:0x56362e,right:['grill',0x451e1b],blades:[['bJ',-.419,7.311,.86,3.931],['bZen',.406,6.737,.695,2.433]]},
 1015845:{bays:3,primary:'antoya',tone:0x212321,right:[null,0x4a413e],blades:[['bA',-.389,6.777,.742,3.632]]},
 1015847:{bays:4,primary:'bbq',tone:0x322928,left:['bar2',0x765441],right:[null,0xa39177],
    blades:[['bB',.371,6.937,.882,2.598],['b5a',-.409,7.594,.998,3.52]]},
 1015848:{bays:3,primary:'anytime',tone:0x282533,blades:[['bD',.4,6.239,.84,3.201],['bV',-.375,9.677,.711,3.547]]},
 1015849:{bays:7,head:3.612,fill:[['thanks',0x9c9f94,.269],['grace',0xeedfc4,.233],['gong',0xbca890,.211],['pil',0x2e3033,.287]],
    blades:[['bC',-.178,6.196,.593,2.575],['bQ',.211,5.42,.581,2.172]]},
 1083631:{bays:4,fill:[['bcd',0x46362c,.52],['hours',0x333437,.181],['bcd2',0x3b3833,.299]],head:3.924,
    blades:[['bBCD',.33,6.385,.754,4.351]]},
 1015851:{bays:3,fill:[['five',0x242427,1]],head:3.628,blades:[['b5',.342,5.735,.755,3.266]]},
 1015852:{bays:10,fill:[['beauty',0x57514c,.368],['optical',0x715c49,.281],['shop',0x242322,.351]],head:4.288,blades:[]},
 1015806:{bays:4,primary:'bar',tone:0x302728,right:['mart',0x3c3b36,0],blades:[['b5a',-.407,8.412,.734,4.713],['bX',.364,6.94,.773,2.879]]},
 1015832:{bays:5,fill:[['pocha',0x2b2427,.427],['grill',0xb12321,.352],['hours',0x222320,.221]],head:3.44,
    blades:[['bP',-.372,7.548,.882,3.719],['bZen',.241,5.679,.89,2.354],['bMid',-.081,10.677,.803,4.35]]},
 1015828:{bays:6,head:3.861,
    blades:[['bJ',-.208,6.947,.711,3.868],['bN',.141,11.231,.794,3.594]]},
 1015827:{bays:6,fill:[['broth',0x23222a,.324],['gong',0xc5b598,.281],['coffee',0x55352c,.395]],head:3.731,
    blades:[['bQ',.081,5.841,.67,2.685],['bMid',.42,9.141,.776,4.102]]},
 1015826:{bays:3,fill:[['jib',0x222223,.759],['hours',0x241f21,.241]],head:3.336,
    blades:[['bWa',.391,5.421,.864,2.923]]},
 1015825:{bays:3,fill:[['mui',0x201d20,1]],head:3.71,blades:[['bMo',-.411,6.952,.749,3.532]]},
 1015824:{bays:5,fill:[['paris',0x25323e,.499],['bar2',0x17181c,.214],['counter',0x3a342f,.287]],head:3.963,blades:[['bParis',-.441,5.877,.712,2.489]]},
 1015823:{bays:5,primary:'koku',tone:0xb2291c,left:['koku2',0x211c21],right:[null,0xb9a487],
    blades:[['bT',.423,6.173,.776,3.101]]}
}
function frontage(lib,d,j,w,h,n,y,lo,active){
   if(!street(d,j))return false
   const a=wallKit(lib),id=d.id
   if(id===BOOKS&&active)return booksFront(a,d,j,w,h,n,y,lo,active)
   if(id===COURT&&active)return courtFront(a,d,j,w,h,n,y,lo,active)
   if(id===MUSIC&&active||id===1015831&&active||id===1015830)return nightRow(a,d,j,w,h,n,y,lo,active)
   let conf=tenants[id]
   if(!conf)return false
   if(id===1083631&&j===5)conf={fill:[['pil',0x413737,1]],head:3.753,bays:3,blades:[['bMid',-.398,5.474,.651,3.164]]}
   const {plaque,blade,cover,marquees,display,B,P,R,G,label,lamp}=a
   const {masonry,band,pier,bayArch,frieze,face}=lib
   const p=w/2,head=active?active.head+active.y-d.base:y+min(4.823,conf.head||3.813)
   const H=head+.817
   upperWindows(a,d,j,w,H,h,n-1,{bays:conf.bays,market:[1015844,1015847,1015848,1015806,1015832,1015825].includes(id)?1:0})
   B(0,head+.423,.054,w-.03,.892,.159,conf.tone||jet)
   band(H-.012,w-.067,.136,.348,conf.tone??ash)
   if(id===1015828)twentyTwo(a,w,H,head,y,lo)
   else if(active){
      const W=active.w,x=active.offset
      for(let s of sides){
         const width=(w-W)*.5-s*x
         display(x+s*(W+width)*.5,width,lo,head,y,(s===1?conf.right:conf.left)||[null,d.color])
      }
      face(0x493c32,x,(lo+active.y-d.base)/2,.032,W,active.y-d.base-lo)
      plaque(conf.primary,x,head+.385,.496,W-.013,.788,conf.tone)
      marquees(x,H+.257,W,3)
      for(let s of sides){
         const X=x+s*(W*.5-.078)
         B(X,head*.49,.087,.144,head,.247,conf.tone)
      }
      if(id===1015845){
         cover('antoya2',x,head-.017,W-.17,0x222325,1.246,.27)
         lib.matGlass(p-.819,1.341,.13,1.407,2.582,0)
         for(let s of sides)B(p-.824+s*.746,1.447,.172,.088,2.893,.119,ink)
      }
      if(id===1015844)cover('ayce',x,head-.022,W-.12,0x342623,1.166,.357)
      if(id===1015806){
         const pos=(x+W*.5+p)/2
         label('sale',pos+.881,1.291,.211,.419,.589)
         label('mart24',pos-.793,1.419,.217,.594,.755)
         marquees(pos,H+.611,p-x-W/2,4,ink,.867)
      }
      if(id===1015847){
         plaque('beer',x,head-.174,.427,W-.221,.307,jet)
         label('bb',x-W/2+.552,head+.489,.518,.668,.641)
         for(let s of sides){
            const u=x+s*2.128,near=s<0
            B(u,1.683,.186,.798,1.098,.121,ink)
            B(u,1.682,.257,.741,1.046,.038,near?0x752328:0x262625)
            for(let n of sides)R(u+n*.224,2.213,.205,u+n*.224,head-.229,.202,.009,zinc,5)
            B(u,2.268,.225,.833,.053,.156,0x473938)
            B(u,2.232,.254,.584,.025,.089,lamp)
            label(near?'special':'beer',u,2.054,.292,.685,.192)
            label('bb',u,1.692,.298,.443,.432)
            label(near?'delivery':'hours',u,1.33,.293,.646,.153)
            B(u,1.12,.203,.822,.047,.112,0x473938)
         }
      }
      if(id===1015848)plaque('late',0,H+1.117,.408,3.856,.731,0x261934,true)
   }else{
      let left=-p
      for(let [key,c,f] of conf.fill){
         const width=w*f,x=left+width/2
         display(x,width,lo,head,y,[key,c,key==='dolls'?0:1])
         if(key==='bcd'){
            label('bcdIcon',x,H+.469,.198,.788,.798)
            for(let i=0;i<2;i++){
               const X=x+(i-.5)*width*.471
               for(let s of sides)B(X+s*.098,1.419,.274,.042,1.614,.04,brass)
            }
            label('lunch',x-width*.373,1.734,.2,.76,.372)
         }else if(key==='grace'){
            B(x,head-.314,.177,width-.194,.633,.155,cream)
            label('grace',x,head-.281,.266,width-.257,.517)
            for(let s of sides)pier(x+s*(width/2-.085),head/2,head,.289,.171,paper)
         }else if(key==='jib'){
            cover('jib',x,head+.107,width-.143,jet,1.319,.513,.347)
         }else if(key==='paris'){
            label('paris',x,head-.458,.23,width-.556,.589)
            for(let s of sides){
               const X=x+s*(width/2-.194)
               B(X,2.359,.341,.216,.671,.329,ink)
               B(X,2.372,.426,.163,.527,.272,lamp)
            }
         }else if(key==='pocha')cover('grill',x,head+.018,width-.189,0x582523,1.163,.382)
         else if(key==='jon3'){
            plaque('jon2',x,H+2.316,.352,width*.602,.79,0x433027)
            for(let j=-1;j<=1;j++)B(x+j*2.821,head*.5,.216,.191,head,.214,0x33282a)
         }
         left+=width
      }
   }
   for(let [key,x,y,width,h] of conf.blades)blade(key,x*w,y,width,h,.517,ink)
   return true
}

// The interior layer is instanced per room. Each public room uses its own
// local basis for light pools, floor reflections and merchandise slots.
// Queue whole shelves instead of stopping the city for a synchronous build.
const COVER=11,MENU=12,ENAMEL=13,NEON=14,STRIPE=15,STOCK=16
function roomShader(k,shop,atlas,paper,light){
   const T=k.T,mat=new T.MeshBasicMaterial({map:paper.noise})
   mat.name='Korea Way · '+shop.name
   mat.userData.noShadow=true
   const room=+shop.id===BOOKS?0:+shop.id===COURT?1:2
   mat.customProgramCacheKey=()=>'Korea Interior v6'
   mat.onBeforeCompile=p=>{
      p.uniforms.kwLocal={value:new T.Matrix4().makeRotationY(shop.ry).setPosition(shop.x,shop.y,shop.z).invert()}
      p.uniforms.kwDecal={value:atlas.labels.map}
      p.uniforms.kwPaper={value:paper.ink}
      p.uniforms.kwRoom={value:room}
      p.uniforms.kwClock=k.time||{value:0}
      p.uniforms.kwMix=light
      const common=`
        uniform mat4 kwLocal;
        varying vec3 kwNorm; varying vec3 kwPos; varying vec2 kwCoords;
        varying vec3 kwTone; varying vec2 kwType; varying vec4 kwPlate;
      `
      p.vertexShader=common+`
         attribute vec2 kwItem; attribute vec4 kwInk;
      `+p.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat3 axes=mat3(instanceMatrix);
         vec3 scaleSquared=max(vec3(.000001),vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2])));
         kwNorm=normalize(mat3(kwLocal*modelMatrix)*axes*(normal/scaleSquared));
         kwPos=(kwLocal*modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
         kwTone=normal;
         kwCoords=uv;kwType=kwItem;kwPlate=kwInk;
      `)
      p.fragmentShader=common+`
         uniform sampler2D kwDecal;
         uniform sampler2D kwPaper;
         uniform float kwClock,kwRoom,kwMix;
         float hashSquare(vec2 a){return fract(dot(fract(a*vec2(.34339,.52157)),vec2(17.1081,42.287)));}
         vec2 kwCell(vec2 p,vec2 stepSize){return abs(fract(p/stepSize+.5)-.5)*stepSize;}
         float disco(vec2 uv,float speed,float phase){
            float a=speed*kwClock+phase,c=cos(a),s=sin(a);
            vec2 p=mat2(c,s,-s,c)*uv;
            vec2 ring=kwCell(p+vec2(.417*s,.513*c),vec2(1.331,.928));
            return 1.-smoothstep(.036,.139,length(ring*vec2(.758,1.267)));
         }`+p.fragmentShader.replace('#include <map_fragment>','')
      .replace('#include <opaque_fragment>',`
         vec3 p=kwPos,n=normalize(kwNorm);
         vec3 eye=(kwLocal*vec4(cameraPosition,1.)).xyz;
         vec3 ray=normalize(p-eye),r=reflect(ray,n);
         vec3 pigment=outgoingLight;
         // Instance selectors arrive as interpolated floats in WebGL.
         // Quantize before the material switch even on coplanar faces.
         float mode=floor(kwType.x+.5),tag=floor(kwType.y+.5);
         float falloff=1.-smoothstep(8.,21.,length(p-eye));
         float edge=1.-abs(dot(ray,n));
         float fresnel=.02+.78*edge*edge*edge;
         vec2 uv=abs(n.y)>.698?p.xz:vec2(abs(n.x)>.667?p.z:p.x,p.y);
         vec3 fine=texture2D(map,uv*.731).rgb;
         vec3 broad=texture2D(map,uv*.064).rgb;
         bool songs=kwRoom>1.5,food=kwRoom>.5&&!songs;
         float deck=songs?7.36*step(7.266,p.y):food?3.497*step(3.477,p.y):0.;
         float y=p.y-deck;
         float ceiling=food?mix(7.82,3.267,step(2.729,abs(p.x))):songs?3.212:3.691;
         float wall=food?5.316:songs?3.37:3.204;
         float toward=max(0.,wall-abs(p.x));
         float toe=smoothstep(.011,.912,y);
         float bounce=1.-smoothstep(.8,6.731,-p.z);
         float aisle=1.-smoothstep(.33,2.133,abs(p.x));
         float fade=1.-smoothstep(.1,.889,toward);
         vec2 grid=kwCell(p.xz-vec2(0.,.67),vec2(2.453,2.571));
         float pool=1.-smoothstep(.137,1.311,length(grid));
         float ceilingTint=.819+.19*n.y+.094*n.z+.056*n.x;
         float gain=.735+.325*pool+.087*aisle;
         vec3 sky=vec3(.191,.227,.296)*bounce;
         vec3 fill=gain*vec3(1.131,1.019,.909)+sky;
         if(food){
            fill=(.969+.222*pool)*vec3(1.108,.981,.812)+sky;
            if(abs(p.x)>2.91&&y<3.48)fill+=.258*vec3(.771,.913,1.144);
         }else if(songs){
            float lit=smoothstep(7.361,7.541,p.y)*(1.-smoothstep(-13.317,-11.826,p.z));
            vec3 stage=mix(vec3(.517,.318,.394),vec3(.362,.392,.587),smoothstep(0.,2.931,y));
            stage+=vec3(.642,.23,.18)*(1.-smoothstep(.5,3.383,toward));
            stage+=vec3(.116,.18,.391)*(1.-smoothstep(1.,6.,p.z+21.693));
            fill=mix(vec3(.61,.474,.458)+pool*vec3(.19,.181,.122)+sky,stage,lit);
            if(lit>.02){
               vec2 spot=uv*.718;
               vec3 discoLight=vec3(disco(spot,.153,1.523),disco(spot,-.085,.753),disco(spot,.116,-.411));
               fill+=discoLight*mix(.874,2.376,kwMix);
            }
         }
         float glint=1.-smoothstep(.008,.198,abs(r.y-.236));
         float rail=1.-smoothstep(.02,.149,abs(fract((r.x+r.z)*2.415)-.5));
         float gloss=.008;
         float foot=.789+.211*toe-.168*fade*(1.-toe);
         fill*=foot*ceilingTint;
         if(mode==1.||mode==5.){
            float grain=texture2D(map,uv*vec2(.219,2.193)).r;
            pigment*=.73+.352*grain+.197*broad.g+.098*fine.g;
            gloss=.067;
         }else if(mode==2.||mode==8.){
            float brush=texture2D(map,uv*vec2(.305,6.662)).g;
            pigment*=.357+smoothstep(-.32,.851,r.y)*.717+.737*glint+.281*rail+.189*brush;
            gloss=mode==2.?.398:.137;
         }else if(mode==3.){
            fill=vec3(2.173,1.973,1.862);
            gloss=.015;
         }else if(mode==6.){
            pigment*=.767+.474*fine.b+.278*broad.g;
            gloss=.031+.016*fine.r;
         }else if(mode==7.){
            pigment*=.863+.143*fine.b+.085*broad.b;
            gloss=.156;
         }else if(mode==9.){
            // Shallow reflection in the karaoke mirror. Image geometry
            // is doubled in the wall recess, the pane carries glints.
            float h=clamp(p.y-7.36+2.7*r.y,.01,3.165);
            vec3 room=h<.953?vec3(.438,.045,.036):vec3(.193,.156,.19);
            if(h<.29)room*=.25;
            if(h>2.79)room*=.453;
            pigment=mix(room,pigment,.173);
            gloss=.21;
         }else if(mode==11.||mode==12.||mode==15.||mode==16.){
            vec2 tile=vec2(mod(tag,12.)*128.,floor(tag/12.)*160.);
            vec2 q=kwCoords;
            if(mode==15.)q.x*=.237;
            vec2 pixel=tile+vec2(3.,3.)+vec2(q.x,1.-q.y)*vec2(122.,154.);
            vec3 ink=texture2D(kwPaper,vec2(pixel.x/1536.,1.-pixel.y/1280.)).rgb;
            float front=mode==16.?step(.6,kwTone.y):step(.56,kwTone.z);
            pigment=mix(pigment,ink,front);
            gloss=mode==11.?.038:.087;
            if(mode==12.)fill=mix(fill,vec3(1.448,1.362,1.306),front);
         }else if(mode==13.||mode==14.){
            vec2 q=kwPlate.xy+kwCoords*kwPlate.zw;
            pigment=mix(pigment,texture2D(kwDecal,q).rgb,step(.6,kwTone.z));
            if(mode==14.)fill=vec3(1.837,1.671,1.642);
            gloss=.021;
         }
         if(mode==4.||mode==5.||mode==10.){
            vec2 size=mode==5.?vec2(1.213,.129):mode==4.?vec2(.641):vec2(1.23,.494);
            vec2 puv=uv/size;
            puv.x+=mod(floor(puv.y),mode==4.?1.:3.)*.311;
            vec2 line=abs(fract(puv+.5)-.5)*size;
            float joint=falloff*(1.-smoothstep(.0006,.005,min(line.x,line.y)));
            float change=hashSquare(floor(puv));
            pigment*=.862+.149*change+.087*fine.g+.062*broad.r-.311*joint;
            vec2 hit=p.xz+r.xz*ceiling/max(.053,r.y);
            vec2 light=kwCell(hit,vec2(2.453,2.571));
            float dot1=1.-smoothstep(.014,.178,length(light));
            float tube=1.-smoothstep(.221,.51,abs(hit.x));
            float width=1.-smoothstep(2.,wall,abs(hit.x));
            vec3 ceilingLight=vec3(.281,.278,.255)*width+vec3(1.106,.992,.917)*(dot1+.411*tube);
            vec2 floorHit=p.xz+r.xz*.713/max(.043,r.y);
            float divs=1.-smoothstep(.317,.613,abs(fract((floorHit.y+1.182)/4.94)-.5));
            float fixture=1.-smoothstep(.476,.772,abs(floorHit.x+.871));
            if(food)fixture=smoothstep(2.1,3.04,abs(floorHit.x));
            if(songs)fixture=smoothstep(1.9,2.571,abs(floorHit.x));
            if(mode==5.)ceilingLight*=vec3(.447,.161,.366);
            pigment+=ceilingLight*(.069+.224*fresnel)*smoothstep(.067,.18,r.y);
            fill*=1.-.397*fixture*divs;
            gloss=.037;
         }
         vec3 flash=vec3(.063,.053,.055)+(.326*glint+.217*rail+.333*fresnel)*vec3(1.,.94,.9);
         outgoingLight=pigment*fill+flash*gloss;
         #include <opaque_fragment>`)
   }
   return mat
}
function roomKit(k,d,shared){
   const T=k.T,{atlas,paper,rooms}=shared
   const mode=+d.id,near=!k.eco
   let material=rooms.get(mode)
   if(!material){
      material=roomShader(k,d,atlas,paper,shared.mix)
      rooms.set(mode,material)
   }
   const base=new T.Matrix4(),M=new T.Matrix4(),pos=new T.Vector3(),axis=pos.clone(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0)
   const eul=new T.Euler(),tint=new T.Color()
   const page=224,batches=new Map()
   const G=k.group
   function item(form,x,y,z,w,h,depth,color,style=0,tag=-1,ry=0,rx=0,rz=0,q=null){
      const mat=base.multiplyMatrices(k.frame(),M.compose(pos.set(x,y,z),q||quat.setFromEuler(eul.set(rx,ry,rz,'YXZ')),axis.set(w,h,depth)))
      let batch=batches.get(form)
      if(!batch)batches.set(form,batch={chunks:[],size:0})
      const n=batch.size++%page
      if(!n)batch.chunks.push({M:new Float32Array(page*16),C:new Float32Array(page*3),D:new Float32Array(page*2),U:new Float32Array(page*4)})
      const out=batch.chunks.at(-1)
      mat.toArray(out.M,n*16);tint.set(color).toArray(out.C,n*3)
      out.D[n*2]=style
      if(typeof tag==='string'){
         const u=names[tag]
         if(!u)throw Error('Korea Way · missing panel '+tag)
         out.U[n*4]=(u.x+3)/2048;out.U[n*4+1]=1-(u.y+u.h-3)/2048
         out.U[n*4+2]=(u.w-6)/2048;out.U[n*4+3]=(u.h-6)/2048
         tag=-1
      }
      out.D[n*2+1]=tag
   }
   const box=(x,y,z,w,h,d,c,m=0,ry=0,rx=0,rz=0)=>item('box',x,y,z,w,h,d,c,m,-1,ry,rx,rz)
   const pill=(x,y,z,w,h,d,c,m=0,ry=0,rx=0,rz=0)=>item('cyl',x,y,z,w,h,d,c,m,-1,ry,rx,rz)
   const ball=(x,y,z,w,h,d,c,m=0,ry=0,rx=0,rz=0)=>item('bead',x,y,z,w,h,d,c,m,-1,ry,rx,rz)
   function rod(x,y,z,X,Y,Z,r,c,m=2){
      const L=axis.set(X-x,Y-y,Z-z).length()
      if(L>.0001)item('cyl',(x+X)/2,(y+Y)/2,(z+Z)/2,2*r,L,2*r,c,m,-1,0,0,0,quat.setFromUnitVectors(up,axis.normalize()))
   }
   const print=(tag,x,y,z,w,h,d=.037,c=ink,lit=false,ry=0,rx=0,rz=0)=>item('box',x,y,z,w,h,d,c,lit?NEON:ENAMEL,tag,ry,rx,rz)
   function deliver(){
      for(let [form,{chunks,size}] of batches)steps(k,function deliverShelf(){
         let g
         if(form==='cyl')g=new T.CylinderGeometry(.5,.5,1,near?9:7)
         else if(form==='bead')g=new T.SphereGeometry(.5,near?9:7,near?5:4)
         else if(form==='cup')g=new T.CylinderGeometry(.5,.353,1,near?8:6)
         else if(form==='bottle')g=new T.LatheGeometry([[0,-.5],[.484,-.5],[.481,.164],[.199,.232],[.164,.5],[0,.5]].map(v=>new T.Vector2(...v)),near?9:7)
         else g=d.geometry?.(form,T,near)||new T.BoxGeometry()
         const attrs=(n)=>new T.InstancedBufferAttribute(new Float32Array(size*n),n)
         const mesh=new T.InstancedMesh(g,material,size)
         g.setAttribute('kwItem',attrs(2));g.setAttribute('kwInk',attrs(4));mesh.instanceColor=attrs(3)
         mesh.name=d.name+' · '+form;mesh.userData.koreaShop=mode
         let offset=0
         for(let chunk of chunks){
            const n=min(page,size-offset)
            mesh.instanceMatrix.array.set(chunk.M.subarray(0,n*16),offset*16)
            mesh.instanceColor.array.set(chunk.C.subarray(0,n*3),offset*3)
            g.attributes.kwItem.array.set(chunk.D.subarray(0,n*2),offset*2)
            g.attributes.kwInk.array.set(chunk.U.subarray(0,n*4),offset*4)
            offset+=n
         }
         chunks.length=0
         g.addEventListener('dispose',()=>mesh.dispose())
         k.parent.add(mesh)
      })
      batches.clear()
   }
   return {k,d,G,box,pill,ball,rod,item,print,deliver,near,shared}
}

// Book jackets, album artwork, menu boards and rice-bowl displays are
// drawn here, with no photographs or texture assets from other projects.
function roomPrint(k){
   if(typeof document==='undefined')return {noise:null,ink:null}
   const r=k.rng(321817)
   const noise=k.tex(256,256,g=>{
      const p=g.createImageData(256,256),wave=new Float64Array(256),fleck=new Float64Array(256)
      for(let x=0;x<256;x++){wave[x]=4*cos(TAU*x/256);fleck[x]=sin(TAU*x/16)}
      // Drain the same seed in scanline order before the first jacket.
      // Yield only between complete strips, publishing the canvas once.
      let row=0
      steps(k,function grain(){
         const until=performance.now()+.65
         do{
            const end=row+8
            for(;row<end;row++){
               const lift=13*sin(TAU*row/16),band=27*cos(TAU*row/32)
               for(let x=0,i=row*1024;x<256;x++,i+=4){
                  p.data[i]=floor(139+72*r()+lift+wave[x])
                  p.data[i+1]=floor(129+98*r())
                  p.data[i+2]=floor(131+64*r()+band*fleck[x])
                  p.data[i+3]=255
               }
            }
         }while(row<256&&performance.now()<until)
         if(row<256)steps(k,grain)
         else g.putImageData(p,0,0)
      })
   },true)
   noise.wrapS=noise.wrapT=k.T.RepeatWrapping
   const jackets=['겨울의 책','첫눈','Seoul','다시, 봄','The River','서울의 시간','하늘','여름 편지','먼 곳','Night Bus','맑은 날','사계절',
       'A Flora','한강의 밤','바람의 길','여기, 지금','창문','달과 별','Seasons','Korea','푸른 밤','고요한 숲','우리 사이','서울 산책']
   const albums=['A U R A','M O R N I N G','반짝','CLOUD','여운','인연','S E V E N','첫 별','B L U E','소리','EVER','사랑']
   const meals=['비빔밥','만두','라면','김밥','잡채','떡볶이','김치찌개','순두부','불고기','된장찌개','갈비','닭강정']
   const english=['BIBIMBAP','DUMPLINGS','RAMYEON','GIMBAP','JAPCHAE','TTEOKBOKKI','KIMCHI JJIGAE','SOFT TOFU','BULGOGI','SOYBEAN SOUP','GALBI','FRIED CHICKEN']
   const eggs=['#518448','#ac5e2d','#bf3423','#d8841e','#923323','#e8d99e','#628342','#d3bc97']
   const colors=['#872434','#d56749','#c19456','#392943','#1a526d','#62939c','#da5999','#d7c7ce','#1c3133','#50596a','#7c8872','#978158']
   const ink=k.tex(1536,1280,c=>{
      function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
      function disc(x,y,w,h,t,ang=0){
         c.beginPath();c.ellipse(x,y,w,h,ang,0,TAU);c.fillStyle=t;c.fill()
      }
      for(let i=0;i<96;i++)steps(k,function printEdition(){
         const t=i%12,col=colors[(i*7+floor(i/12)+t%2)%12],bg=i%3?col:'#e9dfce',fg=i%3?'#fff4df':col
         const x=t*128,y=floor(i/12)*160
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,128,160);c.clip()
         rect(0,0,128,160,bg)
         if(i<48){
            const name=jackets[(i*7+floor(i/24))%jackets.length]
            const font=i%2?'Georgia':'Arial'
            const kind=i%6
            if(kind<2){
               disc(83,73,23,23,i%2?'#eee8d6':'#e8926b')
               for(let j=0;j<63;j++){
                  const a=r()*128,b=sin(a*.066+.421*i+j*.017)
                  rect(a,74+b*14+32*r(),4+r()*14,15+r()*32,colors[(j%3+i+6)%12])
               }
            }else if(kind<4){
               for(let j=0;j<5;j++){
                  c.beginPath();c.moveTo(0,90+j*9)
                  for(let k=0;k<130;k+=3)c.lineTo(k,80-j*11+11*sin(k*.066-j*1.43)+r()*3)
                  c.lineTo(128,111);c.lineTo(0,111);c.closePath();c.fillStyle=colors[(i+j)%12];c.fill()
               }
               disc(89,52,11,11,fg)
            }else{
               rect(23,42,86,73,i%2?'#2a3135':'#f9eece')
               for(let j=0;j<8;j++){
                  const a=.663*j
                  disc(67+sin(a)*21,78+cos(a)*21,13,4,colors[(i+j)%12],a)
               }
            }
            rect(3,4,24,150,col)
            for(let m=0;m<name.length;m++)lettering(c,name[m],15,19+m*14,21,12,'#fffff3',font)
            lettering(c,name,76,24,89,i%2?19:16,fg,font)
            lettering(c,(i%3?'소설':'ESSAY')+'    •    0'+(i+1),66,127,79,8,fg,font)
            lettering(c,'서울문고',70,146,86,7,fg,font)
            rect(9,135,11,6,fg);rect(5,6,5,149,'rgba(255,255,255,.115)')
         }else if(i<72){
            const name=albums[t],wash=c.createLinearGradient(0,0,84,153)
            wash.addColorStop(0,col);wash.addColorStop(.63,colors[(i+6)%12]);wash.addColorStop(1,'#252731')
            c.fillStyle=wash;c.fillRect(0,0,128,160)
            for(let j=0;j<26;j++)disc(r()*124,12+r()*126,2+r()*9,2+r()*11,'rgba(239,211,232,.15)',r())
            const series=(i*5+floor(i/12))%8
            const dark=series===1||series===3
            if(dark)rect(0,0,128,160,'#ecdcc6')
            const tint=dark?'#211d29':'#ffefdf'
            c.lineWidth=1.4;c.strokeStyle=tint
            if(series===0){
               for(let j=0;j<6;j++){
                  c.beginPath();c.ellipse(67,81,44,13,j*pi/6,0,TAU);c.stroke()
               }
            }else if(series===1){
               rect(20,43,92,83,'#212331')
               for(let j=0;j<17;j++)rect(24+j*5,49+6*sin(j*.89),3,64,colors[(i+floor(j/5))%12])
            }else if(series===2||series===4){
               const bg=series===2?'#1c2329':'#d09660'
               disc(68,78,47,46,bg)
               disc(68,78,23,23,'#a64636');disc(68,78,8,8,tint)
               for(let n=0;n<7;n++){
                  c.beginPath();c.arc(68,78,26+n*3,.18+i,1.934+i);c.stroke()
               }
            }else if(series===3){
               rect(0,44,128,77,'#dac1c6')
               for(let j=0;j<6;j++)disc(17+j*18,74,16,21,colors[(i+j*2)%12])
               lettering(c,name,65,103,97,27,tint,'Georgia')
            }else{
               for(let j=0;j<5;j++)lettering(c,name,66,52+j*16,98,16,j<2?'#e6d1ab':'#fff4fd','Georgia',400)
            }
            lettering(c,name,66,22,103,18,tint,series%2?'Georgia':'Arial')
            lettering(c,'No. '+(i-46)+'   •   MINI ALBUM',68,138,109,9,tint)
            rect(6,0,4,160,'rgba(25,17,35,.41)');rect(12,0,1.5,160,'rgba(255,250,237,.67)')
            rect(89,146,29,7,'rgba(242,232,215,.61)')
            for(let n=92;n<116;n+=3)rect(n,147,n%2+1,5,'#1e1a1a')
         }else{
            const dark=i>=84,fore=dark?'#f9e8ca':'#34251c'
            rect(0,0,128,160,dark?'#1e2328':'#dfd6c0')
            const top=t%3===2?'#be4222':t%3===1?'#957d57':'#ecddc4'
            disc(65,83,56,44,'#181513')
            disc(63,78,55,41,'#f6f0e5')
            disc(62,77,50,38,top)
            for(let j=0;j<111;j++){
               const A=TAU*r(),lo=Math.sqrt(r())
               const x=64+44*cos(A)*lo,y=78+31*sin(A)*lo
               disc(x,y,1+6*r(),1+3*r(),eggs[(t+floor(A*1.278))%8],r()*pi)
            }
            if(t%3===0){
               disc(64,78,21,15,'#efead9');disc(63,77,11,8,'#ffb527');disc(59,75,3,1,'#fffad1')
            }
            lettering(c,meals[t],62,19,91,16,fore)
            lettering(c,english[t],64,132,104,11,fore)
            lettering(c,'NO. '+(t+1)+'   •   '+(11+t%6)+'.50',64,147,91,8,fore)
         }
         c.restore()
      })
   },true)
   const fashion=window.CityFashionStrip?.(k),plants=window.CityBotanicals?.(k)
   steps(k,function specialEditions(){
      const print=(n,slot,jacket=false)=>{
         const x=slot%12*128,y=floor(slot/12)*160
         return jacket?[n,x+29,y+38,92,72]:[n,x+15,y+34,105,94]
      }
      fashion?.print(ink,[[4,48],[0,50],[2,53],[5,57],[1,59],[3,63],[2,65],[0,68],[5,17,true],[4,30,true],[0,43,true]].map(args=>print(...args)))
      plants?.print(ink,[[0,52],[3,55],[2,61],[4,66],[1,71],[2,12,true],[3,35,true]].map(args=>print(...args)))
   })
   return {noise,ink}
}

// An original 16-bar cue, "32번가의 밤". The highlighted words, synth
// sequence, TV meters and reflected club light all use simulation time.
// Observers are silent until the nearest console has been activated.
const beat=60/108,duration=beat*64
const lines=['불빛이 번진 골목','작은 별들이 내리네','걸음에 맞춘 노래','창가에 피는 우리 밤',
             '달리는 기차 너머','웃음소리가 번지네','손을 잡아 줄래요','서른두 번째 거리에서']
const harmony=[[50,57,61,66],[49,56,59,64],[47,54,57,62],[45,52,56,61],[43,50,54,59],[42,49,52,57],[40,47,50,55],[45,52,55,61]]
const melody=[[69,73,74,76,74,69,66],[68,69,71,73,76,73,68],[66,69,71,74,78,76,74],[73,69,64,66,68,69,73],
              [71,74,78,81,76,74,71],[73,71,69,66,64,61,66],[67,71,74,76,79,78,76],[73,71,69,68,64,69,74]]
function playback(k){
   const store=service.get(k.shared)
   if(!k.world||!store)return null
   const d=store.plots.get(MUSIC)?.shop
   if(!d)return null
   if(store.console)return store.console
   const [x,z]=world(d,.071,-19.226)
   let start=-1e8,next=-1,out=null,hiss=null
   const time=()=>k.time?.value??0
   const elapsed=()=>time()-start
   const active=()=>elapsed()>=0&&elapsed()<duration
   function silence(){
      if(!out)return
      const t=out.context.currentTime
      out.gain.cancelScheduledValues(t)
      out.gain.setTargetAtTime(0,t,.018)
      // The last oscillator disconnects the private output after the
      // short release. The city owns the shared listener and mix bus.
      out.userData.closed=true
      if(!out.userData.live)out.disconnect()
      out=null;next=-1
   }
   function trigger(){
      silence()
      if(active())start=-1e8
      else start=time()
      store.screenTick=-1
   }
   function update(ctx,bus){
      if(!active()||!ctx||!bus||ctx.state!=='running'){silence();return}
      const t=ctx.currentTime,tick=beat*.25,value=elapsed()/tick
      if(out&&(out.context!==ctx||next<value-2.4||next>value+4.38))silence()
      if(!out){
         out=ctx.createGain();out.gain.value=.41;out.connect(bus);out.userData={live:0,closed:false}
         next=max(0,Math.ceil(value-.51))
         if(!hiss||hiss.sampleRate!==ctx.sampleRate){
            hiss=ctx.createBuffer(1,round(ctx.sampleRate*.17),ctx.sampleRate)
            const v=hiss.getChannelData(0),rnd=k.rng(28373)
            let prev=0
            for(let i=0;i<v.length;i++){const a=rnd()-.5;v[i]=a-prev;prev=a}
         }
      }
      const output=out,monitor=output.userData
      function sound(type,pitch,at,len,vol,rise=.008,end=0){
         const src=type==='hiss'?ctx.createBufferSource():ctx.createOscillator()
         if(type==='hiss')src.buffer=hiss
         else {
            src.type=type
            src.frequency.setValueAtTime(440*Math.pow(2,(pitch-69)/12),at)
            if(end)src.frequency.exponentialRampToValueAtTime(end,at+len*.667)
         }
         const g=ctx.createGain()
         g.gain.setValueAtTime(.0001,at)
         g.gain.linearRampToValueAtTime(vol,at+rise)
         g.gain.exponentialRampToValueAtTime(.0001,at+len)
         src.connect(g);g.connect(output)
         monitor.live++
         src.onended=()=>{
            src.disconnect();g.disconnect()
            if(--monitor.live===0&&monitor.closed)output.disconnect()
         }
         src.start(at);src.stop(at+len+.013)
      }
      while(next<=value+1.21&&next<256){
         const i=next++,j=i%16,o=i%32,section=floor(i/32),chord=harmony[section]
         const at=t+.014+max(.001,(i-value)*tick),last=section===7&&o>=24
         if(o===0||o===16)for(let j=0;j<4;j++)sound('sine',chord[j],at+.019*j,2.136,.054,.071)
         if(!last){
            if(j===0||j===6||j===10){
               sound('sine',47,at,.246,.281,.003,48)
               sound('triangle',chord[j===10?1:0]-12,at+.028,.517,.071,.017)
            }
            if((j&3)===2)sound('hiss',0,at,.069,.051,.002)
            if(j===4||j===12)sound('hiss',0,at,.138,.141,.007)
            if(j===3||j===13)sound('sine',chord[2]+12,at,.35,.042)
         }
         const pos=[0,3,6,10,14,18,23].indexOf(o)
         if(pos>=0){
            const pitch=melody[section][pos],hold=pos===6?1.238:.631
            sound('triangle',pitch,at,hold,.104,.013)
            sound('sine',pitch+12,at+.044,.319,.027,.013)
            sound('sine',pitch,at+.162,hold*.722,.029,.021)
         }
      }
   }
   store.console={x,z,y:d.y+upper,radius:1.55,label:()=>active()?'Stop song':'Sing · 32nd Street at Night',
      trigger,update,silence,elapsed,active}
   return store.console
}
window.KoreaKaraoke=playback
function television(k){
   const T=k.T
   const map=typeof document==='undefined'?null:k.tex(768,432,()=>{},true)
   k.pageStore?.keepCanvas?.(map)
   const mat=new T.MeshBasicMaterial({map})
   mat.userData.noShadow=true;mat.name='Gagopa · karaoke monitor'
   return mat
}
function redraw(store,shared,clock){
   const tv=shared.tv.map
   if(!tv)return
   const now=clock?.active()?clock.elapsed():-1,frame=now<0?-2:floor(now*12)
   if(store.screenTick===frame)return
   store.screenTick=frame
   const c=tv.image.getContext('2d'),t=max(0,now)/beat
   const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
   const dark=c.createLinearGradient(0,0,0,432)
   dark.addColorStop(0,'#091833');dark.addColorStop(.381,'#624270')
   dark.addColorStop(.618,'#d45374');dark.addColorStop(1,'#130c23')
   rect(0,0,768,432,dark)
   c.fillStyle='#e8dfba';c.beginPath();c.arc(631,91,38,0,TAU);c.fill()
   const rnd=store.k.rng(92101)
   for(let i=0;i<136;i++){
      const x=rnd()*768,y=rnd()*212
      rect(x,y,1+2*rnd(),2,'rgba(255,239,210,.76)')
   }
   for(let i=0;i<34;i++){
      const w=12+rnd()*37,x=i*23-6,y=254-rnd()*101
      rect(x,y,w,431-y,'#171634')
      for(let p=0;p<21;p++){
         if(rnd()>.58)rect(x+p%3*6+4,y+floor(p/3)*9+5,3,5,'#ea9966')
      }
   }
   rect(0,331,768,102,'rgba(8,4,24,.78)')
   const writer=(title,x,y,w,h,col)=>lettering(c,title,x,y,w,h,col)
   writer('GAGOPA   •   01',119,29,181,19,'#ffd4b2')
   if(now<0){
      writer('Gagopa Karaoke',363,126,589,59,'#ffc4cd')
      writer('가고파 노래방',369,182,436,35,'#fff3d0')
      writer('32번가의 밤',384,287,501,54,'#ffffff')
      writer('32ND STREET AT NIGHT     •     01',384,376,627,29,'#9dddf2')
   }else{
      const line=min(7,floor(t/8)),u=(t-line*8)/8
      writer('32번가의 밤',601,30,174,22,'#ffd4b2')
      const left=max(0,Math.ceil(duration-now))
      writer('0:'+String(left).padStart(2,'0'),726,30,55,21,'#eeeafe')
      for(let i=0;i<43;i++){
         const h=14+(.5+.5*cos(i*.792+t*5.87))*56*(1-t%1*.481)
         rect(112+i*13,193-h,8,h,i%2?'#e675a1':'#77cede')
      }
      writer(lines[line],384,275,683,53,'#fff9eb')
      c.save();c.beginPath();c.rect(0,232,(u*566+102),89);c.clip()
      writer(lines[line],384,275,683,53,'#43cff9');c.restore()
      writer(lines[line+1]||'감사합니다',384,353,627,34,'#e0e0ec')
      rect(91,394,586,6,'#68506f');rect(91,394,586*t/64,6,'#ffafcc')
   }
   tv.needsUpdate=true
}

// Shared millwork and stair geometry. The end of the last nosing and
// the solid landing use exactly the same coordinates as roomHeight.
function roomShell(a){
   const {d,box:B,G,rod:R,pill:C,print}=a
   const M=+d.id===MUSIC,F=+d.id===COURT,W=d.w,A=W/2,L=d.depth
   const H=M?10.696:F?7.913:3.979
   const sidesTint=M?0x614f55:F?0xe9e1d2:0xdfd9c9
   B(0,-.104,-L*.5,W-.036,.208,L-.009,M?0x87776b:F?0xbfb39e:0x746f6c,M?10:F?4:10)
   for(let s of sides){
      B(s*(A-.053),H*.5,-L*.5-.008,.101,H,L-.016,sidesTint,6)
      B(s*(A-.126),.079,-L*.5,.079,.152,L-.029,M?0x302529:F?0x6e6359:0x604e44,8)
   }
   B(0,H/2,-L+.057,W-.099,H,.113,sidesTint,6)
   B(0,H+.06,-L*.5,W-.011,.144,L-.017,M?0x453544:F?0xd6d1c5:0x403936,6)
   B(0,H-.056,-.11,W-.132,.139,.231,M?ink:F?cream:jet)
   if(!M)return
   B(0,6.971,-.11,W-.162,7.346,.148,0x744c53,6)
   B(-2.161,1.683,-1.746,2.271,3.439,.174,0x503646,6)
   B(2.116,1.716,-1.723,2.416,3.466,.141,0x513541,6)
   for(let s of sides){
      B(s*1.036,3.527,-5.032,.188,7.127,6.883,0x59444f,6)
      print('g5',s*2.102,2.029,-1.589,1.854,.334,.069,jet,true)
      print(s===1?'record':'booth',s*2.14,1.228,-1.585,.864,.862,.071,night,true)
      if(s===-1)B(-1.024,5.453,-10.117,.198,3.513,3.598,0x614653,6)
   }
   B(0,5.494,-11.977,W-.146,3.695,.142,0x513948,6)
   B(1.047,lower-.087,-10.17,4.334,.171,3.43,0x966853,5)
   const mid=(stairA+stairB)*.5,e=upper-.117
   B(0,e,-stairA/2,W-.19,.231,stairA-.011,0x9a674a,5)
   B(-1.096,e,-mid,4.506,.231,stairB-stairA+.002,0x9a674a,5)
   B(0,e,-(L+stairB)/2,W-.19,.231,L-stairB-.007,0x986849,5)
   B(2.137,upper-.383,-8.717,2.081,.618,.476,0x734353,6)
   for(let i=0;i<2;i++)stairs(a,i?2.206:.032,1.809,i?-stairB:-stairA,i?-stairA:-stairB,i*lower,lower,22)
   for(let i=0;i<7;i++){
      const y=lower+1.292+i*.319
      B(1.211,y,-11.891,3.857,.031,.073,0x291f27)
   }
   print('g6',1.129,lower+1.658,-11.792,2.783,.672,.172,0x242028,true)
   print('arrow',2.149,lower+2.472,-11.779,.648,.592,.179,jet,true,0,0,-half)
   print('stairs',.166,4.346,-11.806,.541,.583,.136,0x714052,true)
   B(-1.051,6.926,-5.427,.079,.073,5.677,0xffb8c3,3)
   for(let x of [0,2.114]){
      for(let i=0;i<4;i++){
         const z=-2.848-i*2.611
         if(x>1.9&&z>-8.78)continue
         B(x,upper-.281,z,.721,.032,.09,paper,3)
      }
   }
   // Street posters and narrow frosted sconces follow both flights.
   for(let j=0;j<2;j++)for(let n=0;n<4;n++){
      const t=.132+n*.239,z=-(j?stairB:stairA)+(j?1:-1)*(stairB-stairA)*t
      const y=(j+t)*lower+1.723,x=j?A-.137:-.907
      const s=j?-1:1
      B(x,y,z,.072,.976,.743,0x15141a,8)
      a.item('box',x+s*.048,y,z,.655,.887,.029,ink,COVER,12+(j*11+n*7),s*half)
      const u=j?1.171:.898
      B(u,y+.359,z,.087,.514,.127,0x242028,2)
      B(u-s*.026,y+.358,z,.076,.442,.116,0x97413a,2)
      B(u+s*.038,y+.362,z,.074,.39,.104,0xffddc7,3)
      for(let t of sides)B(u+s*.033,y+.361+t*.204,z,.081,.041,.127,brass,2)
   }
   // Low ground recesses behind the showcase glass.
   for(let s of sides)for(let i=0;i<3;i++){
      B(s*2.083,.469+i*.355,-1.284,1.774,.055,.513,0x282125)
      for(let j=-3;j<=3;j++){
         const v=[0x74b48f,0x872b42,0x73508a][(j+i+6)%3]
         a.item('bottle',s*2.081+j*.206,.634+i*.355,-1.292,.089,.263,.089,v,8)
      }
   }
}
function stairs(a,x,w,start,stop,base,H,N){
   const {d,box:B,pill:C,rod:R,near}=a
   const M=+d.id===MUSIC,dz=(stop-start)/N,h=H/N,depth=abs(dz)
   const color=M?0x77514a:0x9c6b43
   for(let i=0;i<N;i++){
      const y=base+h*(i+1),z=start+(i+.5)*dz
      B(x,y-.041,z,w,.082,depth+.011,color,1)
      if(M)B(x,y-h*.502,z+.386*dz,w-.064,h+.034,.037,0x413743,8)
      B(x,y-.023,z-.439*dz,w+.007,.043,.049,M?0xdcb56b:0xb6aba0,2)
      if(i%4===0||i===N-1)for(let s of sides){
         const u=x+s*(w*.5-.02)
         C(u,y+.417,z,.054,.928,.054,M?0x97705b:steel,2)
         C(u,y+.043,z,.093,.079,.093,ink,8)
      }
   }
   const yaw=atan2(H,abs(stop-start)),length=hypot(H,stop-start)
   for(let s of sides){
      const u=x+s*(w*.5-.018)
      for(let t of [.128,.553,.921]){
         const radius=t===.921?.047:.014
         R(u,base+t,start,u,base+H+t,stop,radius,t===.921?alloy:zinc)
      }
      B(u,base+H*.5-.107,(start+stop)/2,.079,.211,length+.223,M?0x37252d:0x69584a,8,0,(start>stop?1:-1)*yaw)
   }
}
function vents(a,x,y,z,w,h,wide=true){
   const {box:B}=a
   B(x,y,z,w,.067,h,0x675d53,8)
   B(x,y-.031,z,w-.093,.035,h-.087,0x262429)
   const n=wide?11:7
   for(let i=0;i<n;i++)B(x,y-.059,z+(i+.5-n*.5)*(h-.097)/n,w-.12,.024,.021,0x998a78,2,0,.216)
}
function registerTill(a,x,y,z,angle=0){
   const {G,box:B,print}=a
   G(x,y,z,angle,()=>{
      B(0,.019,0,.336,.033,.232,ink,8)
      B(0,.148,-.071,.068,.26,.119,jet,8)
      B(0,.267,-.013,.378,.259,.079,0x16161a,8,0,.147)
      B(0,.261,.026,.323,.203,.017,0x174253,3,0,.147)
      for(let i=0;i<5;i++)B(-.063,.316-.031*i,.048-i*.0041,.154,.014,.007,0x7fd1e2,3)
      B(.279,.086,.124,.113,.112,.198,0x15141a,8,0,-.226)
      B(.284,.147,.101,.072,.023,.083,0x8cc4cf,3,0,-.226)
      B(-.306,.089,-.028,.196,.172,.181,0x2d292a,8)
      B(-.303,.183,-.012,.146,.045,.034,0xe8ddc8)
   })
}
function seat(a,x,z,y,angle=0,tall=true){
   const {G,box:B,near}=a,h=tall?.726:.445
   G(x,y,z,angle,()=>{
      B(0,h-.025,0,.391,.051,.383,0x655449,2)
      B(0,h-.067,0,.302,.085,.293,0x433f3f,8)
      B(0,h+.001,0,.094,.008,.026,jet)
      for(let s of sides)for(let t of sides)B(s*.157,h*.49,t*.154,.033,h,.038,0x4d4840,8,0,-t*.105,s*.128)
      if(near)for(let s of sides){
         B(s*.176,h*.32,0,.026,.031,.374,0x504843,8)
         B(0,h*.34,s*.176,.355,.031,.026,0x504843,8)
      }
   })
}

// Koryo. A wall of pale timber cases, movable front display tables and
// an album desk share a flat, unobstructed centre and a parallel aisle.
function bookstore(a){
   const {k,d,G,box:B,rod:R,pill:C,ball:E,item,print,near}=a
   const oakTone=0xcda975,shadow=0x382b24,H=3.964
   const inks=[0x99303c,0xb59569,0xe0aa95,0xe9dcbd,0xd95260,0x4d8387,0x1d354f,0x2c405f,0xd6cebd,0x456650,0x78625a,0xd1d1d4]
   const station=['kmusic','kzone','knew','ktext','kTop','kmusic','knew','ktext','kzone','kback']
   function bindings(y,width,r,pop=false,row=0,middle=0){
      const pieces=near?floor(width/(pop?.102:.052)):floor(width/(pop?.155:.104)),dx=width/pieces
      let i=0
      while(i<pieces){
         const key=floor(r()*(pop?24:48))+(pop?48:0),front=r()<(pop?.56:.126)
         let n=front?min(pieces-i,max(1,round(.189/dx))):1
         const color=inks[floor(r()*inks.length)],x=middle-width/2+dx*(i+n*.5),h=pop?.213+r()*.063:.224+r()*.066
         item('box',x,h/2+y,.112+r()*.027,n*dx-.006,h,front?.091:.165,color,front&&n*dx>.12?COVER:STRIPE,key,0,-.032,(r()-.5)*.034)
         i+=n
      }
   }
   function casework(width,idx,pop=false){
      const r=k.rng(3731+idx),t=pop?0x645147:oakTone
      B(0,1.33,-.019,width,2.624,.046,shadow,1)
      B(0,.158,.154,width-.026,.277,.294,0x765139,1)
      for(let s of sides)B(s*(width*.5-.031),1.317,.157,.054,2.543,.363,t,1)
      for(let j=0;j<7;j++){
         const y=.311+j*.317
         B(0,y,.146,width-.025,.034,.331,t,1)
         B(0,y-.003,.311,width-.047,.037,.021,t,1)
         if(j<6){
            bindings(y+.019,width-.112,r,pop,j)
            if(near)for(let f of [-1,0,1])B(width*.267*f,y-.003,.324,.112,.019,.006,cream)
         }else{
            for(let n=0;n<5;n++){
               const h=.196+r()*.143
               item('box',(n-2)*(width-.171)*.196,y+.019+h/2,.137,.193,h,.094,inks[(n+idx)%12],COVER,(n+idx*5)%(pop?24:48)+(pop?48:0),0,-.043,.018)
            }
         }
      }
      B(0,2.67,.125,width,.133,.296,t,1)
      print(station[idx%station.length],0,2.67,.286,min(.922,width-.171),.12,.039,shadow)
      B(0,2.566,.291,width-.1,.018,.03,0xffd8a4,3)
   }
   function albumTower(x,z,i){
      G(x,0,z,0,()=>{
         const r=k.rng(i*341+77)
         B(0,.077,0,.842,.124,3.218,0x342a23)
         B(0,.429,0,1.014,.654,3.424,0x74533a,1)
         B(0,.783,0,1.063,.092,3.522,0xb89062,1)
         for(let s of sides){
            B(s*.472,.472,.131,.079,.493,3.173,0x543a27,1)
            B(s*.495,.477,.116,.031,.349,2.919,0x33281f,1)
            for(let j=0;j<7;j++){
               const z=-1.482+j*.473
               for(let e=0;e<6;e++)B(s*.52,.424+e*.039,z,.032,.032,.367,inks[(i+e+j)%12],0)
            }
         }
         for(let j=0;j<8;j++)for(let s=0;s<3;s++){
            const x=(s-1)*.326,z=1.481-j*.427
            const sum=near?4+floor(7*r()):3
            const pop=i===1||j%3===0,slot=floor(r()*(pop?24:48))+(pop?48:0)
            const tint=inks[(j*3+s)%12],w=.217+r()*.063,depth=.267+r()*.047
            for(let p=0;p<sum;p++){
               const y=.854+p*.031
               const col=p%2?0xf6ede1:tint
               item('box',x+r()*.012,y,z+r()*.012,w,.029,depth,p===sum-1?tint:col,STOCK,slot,(r()-.5)*.097)
            }
            if(j%2===0&&s===1){
               item('box',x,.991+sum*.031,z,.225,.281,.039,tint,COVER,slot,.036*i,-.123)
               B(x,1.11+sum*.031,z-.068,.033,.124,.032,steel,2)
            }
         }
         print(i===0?'knew':i===1?'kpop':'ktext',0,.623,1.721,.797,.187,.021,0x705744)
         B(0,1.1,1.421,.034,.609,.031,ink,8)
         print(i===0?'booktag':i===1?'kpop':'kgift',0,1.417,1.432,.224,.246,.027,0x46392c)
      })
   }
   // Rear room is dropped below the storage height. The aisle light
   // canopy stays continuous over the first two tables.
   steps(k,function shopCanopy(){
      for(let i=0;i<5;i++){
         const y=H-.546,z=-1.788-i*2.813
         B(.178,y,z,.936,.087,2.782,0x393637,8)
         for(let j=0;j<3;j++){
            B(.178,y-.051,z+.914*(j-1),.876,.035,.889,0xdeecff,3)
         }
         for(let s of sides)C(.18+s*.273,H-.243,z,.021,.441,.021,ink,8)
      }
      B(1.973,3.496,-4.369,2.472,.197,8.487,cream,6)
      for(let i=0;i<6;i++)for(let j of [1.132,2.238]){
         C(j,3.371,-1.122-i*1.273,.138,.056,.138,alloy,2)
         C(j,3.339,-1.122-i*1.273,.113,.015,.113,0xffd6a2,3)
      }
      B(-1.241,H-.161,-7.181,.622,.334,14.226,0x363337,8)
      for(let i=0;i<5;i++){
         const z=-.88-i*2.82
         B(-1.229,H-.194,z,.649,.366,.067,0x5d5551,2)
         if(i%2===0)vents(a,-1.229,H-.331,z-.527,.628,.453)
      }
      for(let j=0;j<2;j++){
         const x=j===0?-2.027:2.18
         const count=j===0?10:4
         R(x,3.582,-14.413,x,3.582,j===0?-.54:-8.376,.023,jet,8)
         for(let i=0;i<count;i++){
            const z=-14.124+i*1.397
            C(x,3.548,z,.074,.137,.074,jet,8)
            R(x,3.498,z,x+(j===0?-.081:.081),3.342,z,.082,alloy)
            B(x+(j===0?-.106:.106),3.327,z,.118,.034,.124,paper,3)
         }
      }
      B(0,2.981,-16.829,6.539,.286,4.346,0xb8a38c)
      for(let x of [-2,-1,0,1,2])B(x,2.833,-16.402,.147,.046,2.932,0xffedb8,3)
      B(0,3.234,-14.72,6.47,.069,.079,zinc,8)
      for(let i=-16;i<=16;i++)B(i*.196,3.531,-14.731,.022,.813,.034,0x232226,8)
      for(let side of sides){
         const x=side*2.981
         B(x,3.013,-7.355,.06,.056,12.469,ink,8)
         B(x,3.532,-7.355,.06,.056,12.468,ink,8)
         for(let i=0;i<45;i++)B(x,3.31,-1.254-i*.274,.025,.691,.023,ink,8)
      }
   })
   // Shelf group transforms keep rotations out of the item generation.
   for(let i=0;i<10;i++)steps(k,function KoreanFiction(){
      G(-3.164,0,-1.807-1.662*i,half,()=>casework(1.658,i))
   })
   for(let i=0;i<6;i++)steps(k,function albumShop(){
      G(3.164,0,-8.733-i*1.731,-half,()=>casework(1.726,10+i,true))
   })
   for(let i=0;i<4;i++)steps(k,function bookWall(){
      G(-2.323+i*1.548,0,-19.026,0,()=>casework(1.546,16+i,i>1))
   })
   for(let [i,z] of [-3.966,-8.848,-14.813].entries())steps(k,function newEditions(){albumTower(-.895,z,i)})
   steps(k,function customerDesk(){
      B(1.933,.455,-4.988,.659,.893,5.45,0x684537,1)
      B(1.928,.958,-4.993,.743,.123,5.52,0xb18d62,1)
      B(1.91,.203,-4.987,.749,.321,5.468,0x382d27,1)
      for(let z of [-3.717,-5.418,-6.984]){
         B(1.586,.604,z,.078,.508,1.521,0x7f5331,1)
         G(1.59,0,z,-half,()=>{
            for(let j=0;j<8;j++){
               const x=(j-3.5)*.184
               item('box',x,.6,.058,.147,.256,.033,ink,COVER,48+(j*3)%24)
            }
         })
      }
      registerTill(a,1.923,1.014,-4.298,-half)
      registerTill(a,1.917,1.014,-6.564,-half)
      for(let z of [-3.268,-5.261,-7.31]){
         B(1.932,1.213,z,.349,.394,.291,0xa47b59,1)
         for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)C(1.92+j*.043,1.421,z+i*.058,.021,.232,.021,inks[(i+3*j+6)%12])
      }
      print('kdesk',1.554,.881,-3.954,.901,.197,.028,wood,false,-half)
      for(let i=0;i<3;i++){
         const z=-3.305-i*1.668
         G(3.156,0,z,-half,()=>{
            B(0,1.389,0,1.627,2.452,.059,0x79513a,1)
            for(let j=0;j<5;j++)for(let m=0;m<5;m++){
               item('box',(m-2)*.319,.536+j*.421,.046,.281,.387,.043,ink,COVER,(j+m*3+i*5)%24+48)
            }
            print(['kmusic','kshop','kdesk'][i],0,2.781,.065,1.621,.281,.062,ink)
         })
      }
      // Album island at the back, beside the stockroom.
      B(2.03,.432,-14.722,1.491,.871,3.297,0x503f3c,1)
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
         item('box',2.083+(j-1.5)*.324,.919,-13.42-i*.66,.281,.116,.31,ink,STOCK,48+i*4+j)
      }
   })
   steps(k,function showcase(){
      B(1.922,.641,-.532,2.286,.687,.84,0x573d30,1)
      B(1.982,1.002,-.487,2.224,.094,.787,0xba8b5b,1)
      for(let j=0;j<2;j++){
         B(1.931,1.042+j*.498,-.326,2.316,.023,.323,0xd4bc95,8)
         for(let i=0;i<8;i++){
            item('box',.943+i*.27,1.24+j*.494,-.234,.245,.319,.058,ink,COVER,48+i+j*8,0,-.19)
         }
      }
      print('knew',2.124,1.543,-.069,1.05,.142,.017,ink)
      print('kTop',1.883,.866,-.058,2.211,.167,.039,ink)
      print('kshop',.231,3.15,-14.322,2.184,.438,.088,0x241d1a,true)
      print('banner',-1.362,2.343,-.235,1.073,.249,.033,0x423b38,false,pi)
   })
}

// Food Gallery 32. The central void connects both levels in one scene.
// Columns, running rail, service bays and counters use the same coordinates
// as the circulation and clearances, including the stair on the east side.
function foodHall(a){
   const {d,k,G,box:B,pill:C,ball:E,rod:R,print,item,near}=a
   const A=d.w*.5,L=d.depth,deck=balcony,ceiling=7.911
   const colors=[0xc96732,0xe5a94f,0x7e4832,0xecc159,0x594437,0x978361]
   const utensil=[0xbf352f,0xd98524,0x559669,0xd9d0b9,0x583830]
   const counters=['hall9','hall2','hall1','hall3','kung','jian','hall8','hall4','hall7','hall10','hall6']
   function bowl(x,y,z,t,plate=false){
      const w=plate?.286:.207,h=plate?.036:.09
      item('cup',x,y+h*.5,z,w,h,w,paper)
      C(x,y+h+.004,z,w*.926,.014,w*.926,t%2?0x823123:0xcdaa57,1)
      if(!near)return
      for(let j=0;j<7;j++)E(x+sin(j*.826)*w*.27,y+h+.018,z+cos(j*.826)*w*.256,
         .061,.029,.038,utensil[(j+t)%5],0,j*.26)
      for(let i=0;i<2;i++)R(x+.061,y+h*.588,z,x+.156+i*.016,y+h+.221,z+.033-i*.022,.004,oak,1)
   }
   function drink(x,y,z,id){
      item('cup',x,y+.071,z,.087,.142,.087,id%2?0x995d3d:0xd49c66)
      C(x,y+.149,z,.094,.017,.094,paper)
      C(x,y+.212,z,.012,.129,.012,id%3?0x97322c:ink,0,.058,.099)
   }
   function table(x,z,y,i,long=false){
      const width=long?.866:1.108,depth=long?1.487:1.211
      B(x,y+.985,z,width,.071,depth,0x64412c,1)
      B(x,y+.907,z,width-.058,.103,depth-.071,0x473228,1)
      for(let u of sides)for(let s of sides){
         B(x+u*(width*.5-.1),y+.45,z+s*(depth*.5-.095),.067,.878,.077,ink,8)
      }
      for(let s of sides){
         if(long)seat(a,x,z+.843*s,y,s>0?pi:0)
         else seat(a,x+.884*s,z,y,s>0?-half:half)
      }
      B(x-.07,y+1.159,z,.188,.253,.129,0x5a4035,1)
      B(x-.07,y+1.296,z,.108,.043,.051,paper)
      C(x+.134,y+1.128,z,.062,.212,.063,0x8c2921,7)
      C(x+.134,y+1.25,z,.033,.056,.032,claret)
      if(i%3!==1){
         bowl(x+.137,y+1.028,z+.336,i,true)
         drink(x-.147,y+1.031,z+.331,i)
      }
      if(i%4===0)bowl(x-.138,y+1.023,z-.282,i+1)
   }
   function lineRail(x,z,X,Z,t){
      const n=max(1,round(hypot(x-X,z-Z)/1.193))
      const angle=atan2(z-Z,X-x),len=hypot(X-x,Z-z)/n
      for(let i=0;i<n;i++){
         const u=lerp(x,X,(i+.5)/n),v=lerp(z,Z,(i+.5)/n)
         const h=deck+.523
         a.k.plane(u,h,v,len-.021,.938,a.shared.atlas.glass,angle)
      }
      for(let i=0;i<=n;i++){
         const u=lerp(x,X,i/n),v=lerp(z,Z,i/n)
         C(u,deck+.518,v,.051,1.026,.051,alloy,2)
         C(u,deck+.116,v,.078,.112,.078,steel,2)
      }
      R(x,deck+1.03,z,X,deck+1.03,Z,.031,t,2)
      R(x,deck+.079,z,X,deck+.079,Z,.022,steel,2)
   }
   function kitchen(n,width){
      const r=k.rng(3648+n*97),logo=counters[n],t=colors[n%6],W=width/2
      B(0,.468,0,width-.043,.917,.651,t,1)
      B(0,.427,.329,width-.16,.763,.084,0x613f2c,1)
      B(0,.924,.031,width-.028,.089,.788,jet,8)
      B(0,.067,.347,width-.119,.094,.139,zinc,2)
      const bottom=round(width/.611)
      for(let i=0;i<bottom;i++){
         const u=(i+.5-bottom*.5)*((width-.205)/bottom)
         item('box',u,.476,.381,(width-.222)/bottom-.011,.63,.019,wood,COVER,72+((i+n*5)%12))
      }
      B(0,2.157,-.051,width-.051,.798,.157,0x222328,8,0,.119)
      const top=round((width-.234)/.566)
      for(let i=0;i<top;i++){
         const u=(i+.5-top*.5)*(width-.182)/top
         item('box',u,2.142,.051,(width-.188)/top-.016,.712,.049,0x241f1b,MENU,84+(i+n*3+4)%12,0,.123)
      }
      B(0,2.542,.041,width-.041,.061,.154,0x352d2a,2)
      B(0,2.746,.211,width-.133,.214,.218,stone)
      print(logo,0,2.988,.315,width-.114,.783,.259,t,n%2!==0)
      print(n%2===0?'hall11':'hall12',.681,.828,.428,.897,.131,.02,ink)
      // Working alcove, backsplash, stainless vent hood and steam pans.
      const depth=n>7?1.787:2.027
      B(0,1.209,-depth,width-.087,2.443,.171,0x8f9994,2)
      B(0,.469,.411-depth,width-.132,.936,.692,0x716e68,2)
      for(let j=0;j<11;j++)B(0,.944+j*.111,.112-depth,width-.123,.008,.037,0xa7aaa7,2)
      for(let i=0;i<6;i++)B((i-2.5)*width*.168,.483,.756-depth,.029,.898,.024,0x333533,8)
      for(let y of [1.241,1.687]){
         B(0,y,.304-depth,width-.189,.053,.397,steel,2)
         for(let j=0;j<8;j++){
            const x=(j-3.5)*(width-.363)/8
            const b=n%2===0?0x696658:0xeee4d4
            if(j%3===2){
               for(let u=0;u<3;u++)C(x,y+.063+u*.048,.318-depth,.217,.049,.217,b,2)
            }else{
               C(x,y+.139,.317-depth,.179,.226,.183,j%2?paper:alloy,2)
               C(x,y+.257,.317-depth,.187,.027,.192,0x292c2c,8)
            }
         }
      }
      B(0,2.031,.634-depth,width-.186,.259,1.101,0x888580,2)
      B(0,1.887,.817-depth,width-.259,.051,.086,0xbfe3ee,3)
      for(let s of sides){
         B(s*(W-.057),1.225,-.92,.092,2.453,2.211,n%2?0x59554e:0x686966,8)
         B(s*(W-.056),1.839,.161,.076,1.396,.037,0xa3aaa9,2)
      }
      registerTill(a,-W+.519,.981,0,0)
      for(let i=0;i<3;i++){
         const x=.149+i*.292
         B(x,.979,-.098,.276,.068,.361,zinc,2)
         if(near)bowl(x,1.025,-.117,n+i)
      }
      if(n===4||n===0||n===7){
         for(let i=0;i<6;i++)drink(.457+i*.119,.971,.137,n+i)
      }else{
         C(W-.392,1.227,-.083,.393,.511,.413,0x444545,8)
         C(W-.392,1.501,-.083,.421,.037,.42,steel,2)
         C(W-.392,1.537,-.083,.066,.071,.066,ink)
      }
      for(let j=0;j<3;j++){
         const x=-.715+j*.148
         C(x,1.103,.089,.069,.252,.069,utensil[(j+n)%5],7)
         C(x,1.253,.089,.031,.067,.031,0x98342c)
      }
      for(let u of [-.598,.67]){
         C(u,1.098,.501-depth,.304,.313,.304,zinc,2)
         C(u,1.273,.501-depth,.342,.042,.342,steel,2)
      }
   }
   steps(k,function mezzanine(){
      const front=3.377,rear=foodB,gap=2.797,t=.273
      B(0,deck-t/2,-front/2-.023,d.w-.099,t,front-.081,0xc9baa0,4)
      B(0,deck-t/2,-(L+rear)*.5,d.w-.079,t,L-rear-.023,0xc9baa0,4)
      for(let s of sides){
         B(s*(A+gap)*.5,deck-t/2,-(rear+front)*.5,A-gap-.014,t,rear-front-.012,0xc9baa0,4)
         lineRail(s*gap,-front,s*gap,-rear,alloy)
         for(let i=0;i<8;i++){
            const z=-4.297-1.494*i
            B(s*3.082,deck+1.031,z,.592,.064,1.47,alloy,2)
            seat(a,s*3.719,z,deck,s===1?-half:half)
            if(!(i%3))drink(s*3.021,deck+1.065,z,i)
         }
         for(let z of [-1.18,-6.613,-12.214,-16.162]){
            const u=2.799*s
            C(u,3.948,z,.487,7.894,.487,0xebe3d6)
            for(let y of [0,deck])C(u,y+.067,z,.566,.139,.566,0x918b84,2)
            C(u,7.631,z,.573,.561,.573,cream)
         }
      }
      lineRail(-gap+.099,-front,gap-.099,-front,steel)
      lineRail(-gap+.09,-rear,.847,-rear,alloy)
      B(0,deck+1.019,-3.007,5.553,.083,.523,steel,2)
      B(-.973,deck-.268,-15.917,3.543,.701,.146,0xb58b5c,1)
      print('hall6',-.953,deck-.269,-15.831,2.96,.456,.039,0x81664b)
      print('hall13',1.842,deck-.249,-15.838,1.83,.397,.051,ink,true)
      for(let z of [-4.237,-7.671])for(let s of sides)table(s*1.328,z,0,s===1?1:0,true)
   },function galleryStair(){stairs(a,1.795,1.936,-foodA,-foodB,0,deck,21)})
   for(let i=0;i<8;i++)steps(k,function orderingStation(){
      const s=i<4?-1:1,z=-2.29-(i%4)*3.833
      G(s*3.144,0,z,-s*half,()=>kitchen(i,3.827))
   })
   for(let i=0;i<3;i++)steps(k,function bibimbap(){
      G((i-1)*3.45,0,-22.873,0,()=>kitchen(i+8,3.436))
   })
   for(let f of [0,deck])for(let i=0;i<2;i++)steps(k,function diningArea(){
      const z=i? -20.729:-17.949
      for(let s of sides)table(s*2.994,z,f,i*4+(s>0?2:0))
   })
   steps(k,function banquette(){
      for(let s of sides){
         B(s*4.94,.379,-19.137,.493,.698,6.053,0xb78554,1)
         B(s*5.053,1.162,-19.149,.319,.975,6.126,0x99653d,1)
         B(s*5.166,2.551,-19.893,.163,1.869,7.122,0x826a4f,1)
         for(let j=0;j<8;j++){
            const z=-16.998-j*.741
            item('box',s*5.068,2.489,z,.628,.856,.113,ink,MENU,72+j,-s*half)
         }
      }
      B(0,deck+1.513,-24.183,10.231,3.076,.327,0xb29c86,6)
      for(let i=0;i<6;i++){
         const x=(i-2.5)*1.663
         item('box',x,deck+1.572,-23.923,1.103,1.584,.121,wood,COVER,84+i)
      }
      print('hall5',0,deck+2.701,-23.869,7.218,.583,.213,0x232e29,true)
      print('hall16',-4.786,deck+2.154,-20.17,2.517,.339,.186,ink,true,half)
   })
   for(let s of sides)steps(k,function upperGallery(){
      const x=s*(A-.128)
      B(x,deck+.541,-9.941,.127,1.069,18.683,0x9e734b,1)
      B(x-s*.069,deck+1.074,-9.927,.11,.065,18.718,0x332724)
      B(x-s*.071,deck+.091,-9.944,.086,.138,18.704,0x362e26,8)
      for(let i=0;i<9;i++){
         const z=-1.673-i*1.934,y=deck+2.234
         B(x-s*.074,y,z,.115,1.683,1.18,0x423527,2)
         B(x-s*.135,y,z,.042,1.583,1.082,0xc2a372,3)
         item('box',x-s*.173,y,z,.983,1.493,.047,cream,i%3?MENU:COVER,(s>0?65:75)+i,-s*half)
         C(x-s*.369,deck+3.483,z,.114,.209,.114,ink,2)
         C(x-s*.369,deck+3.391,z,.119,.057,.119,0xffedc1,3)
      }
   })
   steps(k,function factoryLighting(){
      for(let s of sides){
         const x=s*3.623
         B(x,7.694,-12.383,2.977,.356,24.356,cream)
         R(x,7.411,-.43,x,7.411,-24.132,.134,0xaaa396)
         for(let i=0;i<16;i++)C(x,7.308,-.881-i*1.392,.144,.104,.144,0xffebc1,3)
         R(s*1.407,7.234,-.392,s*1.407,7.234,-23.814,.024,zinc)
         R(s*.896,3.017,-17.144,s*.896,3.017,-21.394,.024,zinc)
      }
      for(let j=0;j<5;j++){
         const z=-2.413-j*4.691
         B(0,7.674,z,9.412,.451,.441,cream)
         B(0,7.291,z,7.864,.081,.083,0x9b938b,8)
         R(-4.287,7.126,z+.149,4.22,7.126,z+.149,.074,0x71665a)
         for(let u of [-2,-1,0,1,2]){
            const x=u*1.172
            R(x,7.31,z,x,6.999,z,.017,steel)
            C(x,6.937,z,.151,.209,.151,0x82796f,2)
            C(x,6.823,z,.147,.039,.147,0xffdfa8,3)
         }
      }
      for(let i=0;i<3;i++){
         for(let s of sides){
            const x=s*1.474,z=-17.481-i*1.797
            C(x,3.074,z,.191,.126,.191,0xffefc9,3)
            B(x,3.15,z,.241,.038,.261,0x6d6662,8)
         }
         vents(a,(i-1)*2.751,7.493,-18.972,.771,1.108)
      }
      print('hall14',0,deck+2.135,-.317,5.497,.886,.098,claret,false,pi)
      print('hall15',0,deck+1.146,-.329,4.168,.417,.044,wood,false,pi)
      print('hall17',-1.114,deck-.479,-15.792,2.115,.238,.049,jet,false)
   })
}

// Third-floor check-in leads to the red vinyl private room. The active
// microphone desk is across the aisle from the monitor. There is a clear
// standing lane from the stair to the screen and all the way back out.
function karaoke(a){
   const {k,d,G,box:B,pill:C,rod:R,print,item,near,ball:E,shared}=a
   const A=d.w/2,L=d.depth
   const red=0xa82829,vinyl=0xc23734,terrazzo=0x715265
   const signs=['g9','disc','record','booth']
   function mixer(x,y,z){
      B(x,y+.062,z,.517,.128,.342,0x161418,8,0,.125)
      B(x,y+.141,z-.043,.39,.028,.201,0x837e72,2,0,.125)
      for(let i=0;i<12;i++)for(let j=0;j<5;j++){
         B(x+(i-5.5)*.029,y+.154+j*.004,z+.072-j*.033,.019,.017,.019,j%2&&i<6?0xdca588:0x1d1c23,8)
      }
      B(x,y+.162,z-.134,.311,.025,.049,0xacd4ec,3)
      for(let s of sides){
         C(x+s*.207,y+.127,z+.063,.062,.041,.062,steel,2)
         C(x+s*.207,y+.152,z+.062,.051,.019,.05,ink,2)
      }
   }
   function microphone(x,y,z,s=1){
      G(x,y,z,-.157*s,()=>{
         R(0,.026,.19,0,.044,-.081,.022,0x23272a,8)
         R(0,.041,-.059,0,.047,-.089,.026,s===1?0xf34730:0x765bc7,7)
         E(0,.047,-.124,.08,.082,.112,steel,2)
         for(let j=0;j<3;j++)R(0,.047,-.143+j*.018,0,.047,-.138+j*.018,.041,0x29282b,8)
         B(0,.062,.043,.015,.011,.101,0x161724,2)
         B(0,.071,.033,.011,.008,.032,0x67ffc3,3)
      })
   }
   function table(x,z,i,s){
      const y=.616
      B(x,y-.036,z,.867,.082,2.236,0xb58f84,7)
      B(x,y-.108,z,.826,.064,2.117,0x674846,8)
      for(let sign of sides){
         B(x,y*.42,z+sign*.783,.148,.463,.141,0x443e3f,2)
         B(x,.049,z+sign*.782,.572,.065,.331,0x31282d,8)
      }
      if(i===1){
         mixer(x,y,z-.549)
         microphone(x-s*.247,y+.017,z+.373,s)
         print('g10',x+s*.186,y+.043,z+.267,.321,.284,.058,ink,false,0,-half,0)
         B(x+s*.183,y+.026,z+.266,.327,.041,.289,0x453334,1)
         microphone(x+s*.144,y+.018,z+.829,-s)
      }else{
         for(let j=0;j<3;j++){
            const v=z-.741+j*.332
            item('bottle',x+.167,y+.122,v,.091,.239,.091,j%2?0x254d38:0x4d392c,8)
            C(x-.124,y+.065,v,.083,.134,.083,0xc7baa3,2)
            C(x-.124,y+.131,v,.073,.009,.073,0x683e26,7)
         }
         B(x,y+.067,z+.661,.441,.119,.278,0x231e26,8)
         C(x,y+.128,z+.643,.102,.163,.103,0x892431,7)
         C(x+.104,y+.107,z+.645,.063,.121,.063,0x765c3e,8)
      }
   }
   function sofa(s){
      const X=s*2.932
      for(let i=0;i<11;i++){
         const z=-13.017-i*.719
         B(X,.165,z,.781,.311,.713,0x38232b)
         B(X-.084*s,.359,z,.733,.218,.71,vinyl,7)
         B(X-.065*s,.469,z,.692,.056,.682,red,7)
         B(X+.218*s,.671,z,.243,.801,.708,vinyl,7,0,0,-s*.121)
         B(X+.052*s,1.055,z,.278,.095,.691,red,7,0,0,-s*.113)
         if(near)for(let t of sides)B(X-.142*s,.476,z+.316*t,.497,.031,.012,0x731824,7)
      }
      B(X+.201*s,.197,-16.619,.029,.079,7.726,0x5d252f,2)
      print(s===1?'g7':'g8',s*2.964,.802,-16.28,3.218,.341,.065,red,false,-s*half)
      const x=3.247*s,z=-16.754
      B(x,1.957,z,.092,1.488,4.763,0xbba99c,2)
      B(x-.058*s,1.931,z,.048,1.391,4.612,0xac96a1,9)
      for(let t of sides){
         B(x-.079*s,1.93+t*.723,z,.069,.042,4.699,ink,2)
         B(x-.084*s,1.93,z+t*2.324,.072,1.419,.036,ink,2)
         item('box',x-.041*s,1.962,z+t*3.106,.928,1.304,.112,ink,COVER,51+(t+1)*2+(s+1)*4,-s*half)
      }
   }
   function speaker(x,y,z){
      B(x,y,z,.663,.971,.453,ink,8)
      for(let t of sides)B(x+.287*t,y,z+.223,.044,.931,.047,zinc,2)
      for(let j=0;j<2;j++){
         const Y=y+(j?-.161:.262),r=j?.256:.127
         R(x,Y,z+.206,x,Y,z+.252,r,0x383339,8)
         R(x,Y,z+.239,x,Y,z+.274,r*.713,0x17151b,8)
         E(x,Y,z+.263,r*.593,r*.591,.083,0x60505e,8)
      }
   }
   function counter(){
      B(-1.762,.487,-3.859,.722,.958,4.093,0x31272a,8)
      B(-1.726,1.001,-3.866,.844,.073,4.148,0x9f8d82,6)
      B(-1.346,.497,-3.864,.142,.859,3.941,0x764c39,1)
      const r=k.rng(4884)
      for(let j=0;j<3;j++){
         B(-1.342,.159+j*.277,-3.836,.287,.043,3.918,0x39292d,1)
         for(let n=0;n<22;n++){
            const z=-2.047-n*.171
            item('bottle',-1.285,.287+j*.277,z,.084,.221,.084,r()>.5?0x495338:0x693e24,8)
            B(-1.238,.271+j*.277,z,.016,.071,.059,n%2?cream:red)
         }
      }
      registerTill(a,-1.757,1.043,-4.372,half)
      for(let i=0;i<3;i++)B(-1.703,1.133,-2.278-i*.234,.211,.16,.162,0xd0b69b,1)
      print('g12',-3.174,2.176,-3.795,3.352,.711,.197,ink,true,half)
      for(let z of [-2.59,-3.991,-5.37]){
         B(-3.116,.751,z,.42,1.466,1.264,0x51373b,8)
         item('box',-2.907,1.029,z,.771,.767,.037,ink,COVER,48+round(2*abs(z)),half)
      }
      B(-3.061,1.287,-8.641,.449,2.51,5.322,0x342136,6)
      B(3.188,1.361,-10.127,.178,2.703,2.932,0x46323d,1)
      for(let i=0;i<3;i++){
         print(signs[i],-2.793,1.656,-6.81-1.68*i,1.104,.783,.079,jet,true,half)
         B(-2.802,1.032,-6.79-1.68*i,.123,.051,1.114,0x9b7f66,2)
      }
      print('g6',-1.647,2.729,-.35,2.322,.603,.135,jet,true,pi)
      print('g13',1.347,2.55,-.323,1.024,.382,.181,claret,true,pi)
   }
   G(0,upper,0,0,()=>{
      steps(k,function checkIn(){counter()},function acoustics(){
         B(0,3.179,-16.669,6.501,.119,9.411,0x44303c,6)
         B(0,3.226,-6.016,6.477,.147,11.838,0x492d38,6)
         for(let s of sides){
            B(s*2.183,1.611,-12.054,2.672,3.178,.307,0x5b3d4b,6)
            B(s*.821,1.154,-12.044,.136,2.267,.431,0x271c2b,8)
            B(s*1.986,2.843,-12.236,2.52,.164,.173,0x1b1722,8)
            print('record',s*2.227,1.973,-11.865,1.123,1.049,.106,ink,true)
            for(let i=0;i<8;i++){
               const z=-1.317-i*2.511
               C(s*1.854,3.073,z,.132,.064,.132,steel,2)
               C(s*1.854,3.028,z,.109,.029,.109,i<5?0xe49e72:0x9063c5,3)
            }
            R(s*3.247,3.042,-12.671,s*3.247,3.042,-20.979,.034,0xef495e,3)
            for(let j=0;j<7;j++)B(s*3.242,1.716,-12.946-j*1.277,.041,2.792,.034,0x271e24,8)
         }
         B(0,2.753,-12.074,1.672,.897,.363,0x49303a,6)
         print('g9',0,2.561,-11.831,1.488,.346,.121,ink,true)
         print('g13',0,2.577,-12.317,1.137,.339,.133,claret,true,pi)
         for(let i=0;i<3;i++)vents(a,-.733,3.103,-3.861-i*6.297,.471,.741)
      })
      for(let s of sides)steps(k,function lounge(){
         sofa(s)
         for(let [i,z] of [-15.327,-18.243].entries())table(1.636*s,z,i,s)
      })
      steps(k,function monitor(){
         B(0,1.901,-21.27,3.292,1.901,.281,0x121115,8)
         k.plane(0,1.911,-21.121,3.166,1.781,shared.tv)
         B(0,.569,-21.105,1.938,.812,.683,0x211b1c,8)
         for(let i=0;i<3;i++){
            const y=.33+.234*i
            B(0,y,-20.754,1.811,.211,.097,0x141116,8)
            for(let j=-5;j<=5;j++)C(j*.126,y,-20.683,.061,.079,.061,steel,2,0,half)
            B(-.768,y,-20.691,.083,.111,.027,i%2?0x5cae78:0xff6a39,3)
            B(.777,y,-20.687,.153,.053,.027,0xe8a06b,3)
         }
         for(let s of sides)speaker(s*2.176,1.954,-21.011)
         for(let s of sides)for(let i=0;i<5;i++)B(s*(1.189+i*.034),.672,-20.992-i*.014,.019,.657,.029,0x201e21)
         B(0,2.911,-21.156,.373,.097,.182,night,8)
         E(0,2.914,-21.058,.061,.062,.029,0x2b2731,2)
         E(.113,2.913,-21.053,.013,.014,.012,0xd34a20,3)
      },function glitterBall(){
         const c=[0xed3754,0x55c597,0x94adfa,0xdb7931,0x863fc2]
         R(0,2.756,-16.213,0,3.094,-16.213,.039,zinc)
         E(0,2.622,-16.213,.523,.524,.526,ink,2)
         for(let u=-2;u<=2;u++){
            const y=u*.079,r=Math.sqrt(.264*.264-y*y)
            for(let j=0;j<16;j++){
               const angle=j*pi/8+u*.17
               E(r*sin(angle),2.618+y,-16.213+r*cos(angle),.049,.051,.034,c[(j+u+5)%5],3,angle)
            }
         }
      })
   })
}

// The names use the existing W 32 / Broadway and Fifth Avenue signal
// masts, including the directions of each surviving perpendicular plate.
const signalPoles=[
   [-591.65,-3006.33,1.6311,-2.7158,'odd','bway'],
   [-583.61,-2993.05,1.6311,.4401,'even','bway2'],
   [-347.62,-3020.82,-1.5104,-3.0768,'odd',null],
   [-347.8,-3008.18,-1.5104,.0597,'even',null]
]
const sidewalk=[
   [-109.23,-7.693,1.389,'meal'],[-80.39,-7.843,1.197,'meal2'],[-54.01,-7.652,-.913,'lunch'],
   [-45.18,-7.914,-.842,'kpop'],[-31.441,-7.848,.716,'kgift'],[-22.61,-7.769,-.721,'meal'],
   [-7.35,-7.971,.633,'bb'],[5.84,-7.843,-.459,'record'],[19.48,-7.251,.282,'redTea'],
   [40.06,-7.621,-.941,'meal2'],[47.36,-7.939,.882,'court'],[55.24,-9.574,-.529,'soup'],
   [63.882,-7.979,.776,'bcdIcon'],[70.239,-7.788,-.715,'meal'],[98.88,-7.255,-.984,'kgift'],
   [-54.52,8.154,3.544,'sale'],[-45.483,8.121,2.846,'lunch'],[-28.97,8.231,3.562,'lunch'],
   [-20.77,8.353,2.703,'spaCard'],[-14.412,8.361,2.449,'record'],[-6.55,8.383,3.721,'meal2'],
   [12.031,8.674,3.464,'soup'],[30.173,8.278,2.597,'redTea'],[38.274,8.329,2.477,'meal'],
   [52.32,8.659,3.461,'hours24'],[61.713,8.661,3.684,'kgift'],[70.917,8.652,2.437,'meal2']
]
const displays=[[-80.173,-4.606,.441],[-56.177,-4.661,.461],[-19.068,-4.751,.376],
 [26.663,-4.698,.429],[67.511,-4.775,.357],[90.957,-4.711,.418],[-35.276,6.489,.452],
 [-12.091,6.457,.397],[16.693,6.351,.384],[46.455,6.352,.36],[80.123,6.383,.361]]
function streetBlock(x,z){
   if(z< -10.211||z>9.713||x< -111||x>100.2||z> -3.773&&z<5.55)return false
   for(let [a,b,w] of displays)if((a-x)**2+(b-z)**2<(w+.156)**2)return true
   for(let [a,b,t] of sidewalk){
      const u=x-a,v=z-b
      if(abs(u)>.724||abs(v)>.724)continue
      if(abs(u*cos(t)-v*sin(t))<.504&&abs(u*sin(t)+v*cos(t))<.473)return true
   }
   return false
}
function shopStreet(k,b,shared){
   const {B,P,R,G,label,nameplate,paint}=shared.atlas
   const c=cos(.062),s=sin(.062)
   const flowers=window.CityBotanicals?.(k)
   const ground=(x,z)=>k.height(b.x+c*x+s*z,b.z+c*z-s*x)
   for(let [x,z,dir,cross,tag,key] of signalPoles)steps(k,function koreaMast(){
      const y=k.height(x,z)
      function plate(tag,angle,Y,w,h,depth=.084){
         G(x,y+Y,z,angle-half,()=>{
            const X=.119+w/2
            B(X,0,0,w,h,depth,ink)
            B(.113,0,0,.112,h-.122,.087,0x414347)
            B(X,h/2,0,w+.062,.031,depth+.026,0x34383d)
            for(let t of sides){
               nameplate(tag,X,0,t*(depth*.5+.009),w-.047,h-.028,t===1?0:pi)
               B(.161,t*.088,depth/2+.016,.026,.016,.036,zinc)
            }
            R(0,-.084,0,0,.079,0,.104,ink)
         })
      }
      const road=(tag==='odd')===!!key?3.254:2.913
      plate(tag,dir,road+.443,1.631,.392)
      plate('korea',dir,road,1.644,.381)
      if(key)plate(key,cross,tag==='odd'?2.913:3.254,1.588,.349)
   })
   const frame=k=>k%2?0x372a25:0x23252b
   const gloss=shared.menus??=new k.T.MeshStandardMaterial({map:shared.paper.ink,roughness:.697,emissiveMap:shared.paper.ink,emissive:0xffe9c9,emissiveIntensity:.128})
   G(b.x,0,b.z,.062,()=>{
      for(let [i,[x,z,angle,name]] of sidewalk.entries())steps(k,function menuBoard(){
         G(x,ground(x,z),z,angle,()=>{
            const top=1.173+(i%4)*.049,W=.657,H=top-.326
            const trim=frame(i)
            for(let s of sides){
               const a=atan2(.249,top),ay=s===1?0:pi
               G(0,0,0,ay,()=>{
                  B(0,top*.5,.148,W,top,.038,trim,0,-a)
                  B(0,1.014*.5*top,.183,W-.049,H,.032,cream,0,-a)
                  if(['meal','meal2','lunch','soup'].includes(name)){
                     const l=72+(i*7)%24
                     paint(gloss,1536,1280,l%12*128+3,floor(l/12)*160+3,121,154,
                        0,.501*top,.207,W-.078,H-.029,0,-a)
                  }else label(name,0,.498*top,.205,W-.069,H-.063,0,-a)
                  for(let q of sides)B(q*(W*.5-.009),top*.467,.148,.049,top+.111,.059,trim,0,-a)
               })
               R(.31*s,.267,-.171,.31*s,.266,.213,.014,0x766452)
            }
            B(0,top-.009,0,W+.083,.068,.097,trim)
            B(0,top+.036,-.009,.216,.043,.044,zinc)
            for(let q of sides){
               B(q*.257,top+.034,-.008,.094,.026,.082,0x9b856b)
               B(q*.257,top+.056,-.009,.043,.021,.036,0x4f4335)
               B(q*.19,top-.144,.07,.053,.104,.028,0xb79c76,0,-.151)
               P(q*.19,top-.118,.096,.017,.019,0x817769)
               B(q*.312,.036,.251,.061,.054,.069,0x262223)
               B(q*.312,.036,-.251,.061,.054,.069,0x262223)
            }
            if(i%3===1||i%5===0){
               const u=i%2?.093:-.107
               B(u,top-.119,.099,.319,.121,.034,0x1c1918,0,-.194)
               label(name==='kpop'?'kdesk':'hours',u,top-.117,.132,.291,.084,0,-.194)
            }
         })
      })
      for(let [i,[x,z,r]] of displays.entries())steps(k,function utilityBox(){
         const Y=ground(x,z),yaw=z<0?0:pi
         G(x,Y,z,yaw,()=>{
            if(i===0||i===4||i===6||i===8){
               const t=i%2?0x445140:0x30302d
               B(0,.382,0,r*1.59,.763,r*1.325,t)
               for(let s of sides){
                  B(0,.673,s*r*.612,r*1.654,.153,r*.244,0x454541)
                  for(let j=-3;j<=3;j++)B(j*.185*r,.362,s*r*.668,.058,.713,.039,0x383d35)
               }
               const rnd=k.rng(7718+i)
               B(0,.77,0,r*1.483,.037,r*1.121,0x392b21)
               for(let side of sides){
                  B(side*r*.799,.757,0,.053,.076,r*1.341,0x454541)
                  B(0,.758,side*r*.676,r*1.569,.065,.076,0x59604d)
                  B(side*r*.612,.048,0,.107,.094,r*1.41,0x232322)
               }
               if(flowers){
                  const type=i===0?2:i===4?0:i===6?3:1
                  for(let g=0;g<6;g++){
                     const dx=(g%3-1)*r*.48,dz=(g<3?1:-1)*r*.3
                     const t=g%3===1?4:g%2?type:3
                     const shade=[0xeee3ce,0xffffff,0xc4c69a,0xdcd7b6,0xc9d1b7,0xf5e7da]
                     flowers.spray(t,dx,.768,dz,r*(1.094+rnd()*.287),.334+rnd()*.258,.307*g,2,shade[g])
                  }
                  if(type!==3)flowers.spray(type,.041,.806,.026,r*1.245,.623,.374,2)
                  for(let t of sides)flowers.spray(5,t*r*.271,.911,t*r*.807,r*1.325,.356+rnd()*.147,t*.174,1,0xdee4ca)
               }else for(let g=0;g<6;g++){
                  const a=rnd()*TAU,w=.244+rnd()*.093
                  const dx=cos(a)*r*.593,dz=sin(a)*r*.374
                  k.sphere(dx,.776+rnd()*.168,dz,w*.55,.167,w*.592,g%2?0x526135:0x3b4b31)
               }
            }else{
               const color=[0x414d63,0x494c52,0x152b4d][i%3]
               B(0,.569,0,.527,1.159,.434,color)
               B(0,.113,0,.597,.247,.49,0x38393b)
               B(0,1.189,0,.609,.105,.526,ink)
               P(0,.958,.221,.443,.347,0xd0d4ce)
               label(i%2?'phone':'mark',0,.969,.234,.344,.271)
               B(0,.621,.224,.411,.052,.043,ink)
               B(0,.543,.219,.181,.041,.058,zinc)
               for(let j=0;j<4;j++)P(0,.31+j*.035,.225,.392,.011,ink)
               for(let s of sides){
                  B(s*.272,.818,.017,.035,.284,.335,0x696d6e)
                  B(s*.288,.819,.017,.025,.169,.267,0x3b444e)
               }
            }
         })
      })
   })
}

const memberships=new WeakMap()
function walkIn(lib,d){return [BOOKS,COURT,MUSIC].includes(+d.id)}
function details(k){
   let shared=roomCache.get(k.shared)
   if(shared)return shared
   shared={atlas:streetArt(k),paper:roomPrint(k),rooms:new Map(),tv:television(k),mix:{value:0}}
   const store=service.get(k.shared)
   if(store){store.screenTick=-1;redraw(store,shared,null)}
   steps(k,function venueReady(){roomCache.set(k.shared,shared)})
   return shared
}
// Keep the common pedestrian paths clear. Short conversations and
// queues use the existing seat pool at sampled sidewalk grades.
const exteriorGuests=[
   [-71.87,13.583,-7.63,2.472,'shopping'],
   [-55.628,13.52,-7.853,1.681,'view'],
   [-52.887,13.51,-7.596,-1.634,'coffee'],
   [-37.932,13.468,-7.784,2.581,'shopping'],
   [-30.28,13.446,-7.65,-1.553,'browse'],
   [-27.71,13.437,-7.508,1.416,'coffee'],
   [-26.607,13.428,-7.619,-1.333,'phone'],
   [-14.702,13.363,-7.883,1.106,'view'],
   [-13.566,13.361,-7.648,-1.885,'coffee'],
   [-8.628,13.335,-7.625,1.802,'browse'],
   [-2.579,13.305,-7.645,2.635,'view'],
   [7.575,13.28,-7.216,-2.276,'phone'],
   [16.217,13.265,-7.165,2.286,'coffee'],
   [21.172,13.265,-7.205,-2.127,'view'],
   [42.087,13.337,-7.783,-2.134,'shopping'],
   [53.425,13.383,-7.833,2.078,'browse'],
   [62.715,13.479,-7.557,2.118,'view'],
   [84.371,13.496,-7.302,2.437,'shopping'],
   [-52.366,13.53,6.569,0.563,'shopping'],
   [-42.621,13.408,6.45,-1.297,'phone'],
   [-29.475,13.34,6.681,0.217,'view'],
   [-23.21,13.327,6.673,-0.337,'browse'],
   [-19.457,13.313,6.684,1.047,'coffee'],
   [-18.236,13.313,6.417,-0.743,'phone'],
   [-13.723,13.285,6.685,-0.217,'view'],
   [-5.31,13.271,6.52,1.164,'view'],
   [-4.061,13.27,6.432,-1.197,'coffee'],
   [4.517,13.268,6.527,-0.442,'phone'],
   [17.96,13.323,6.405,-0.88,'shopping'],
   [37.908,13.2,6.563,1.137,'coffee'],
   [39.127,13.194,6.691,-1.664,'view'],
   [73.477,13.122,6.504,0.553,'browse']
].map(([x,y,z,yaw,role])=>({x,y,z,yaw,role}))
L.koreaWay={
   exteriorGuests,
   lon:-73.98683322050343,lat:40.7477275918679,absoluteY:true,north:29+(.06274657313916199-.062)*180/pi,w:244,depth:71,h:33,
   nearRange:124,midRange:172,bins:[],phased:true,
   block:streetBlock,
   build(k,b,lod){
      if(lod)return
      const store=service.get(k.shared)
      if(!store)return
      const shared=details(k)
      memberships.set(k.parent,{store,shared})
      shopStreet(k,b,shared)
      for(let [id,build] of [[BOOKS,bookstore],[COURT,foodHall],[MUSIC,karaoke]]){
         const d=store.plots.get(id)?.shop
         if(!d)continue
         const a=roomKit(k,d,shared)
         k.group(d.x,d.y,d.z,d.ry,()=>{
            steps(k,function roomSurface(){roomShell(a)},function tenant(){build(a)},function restock(){a.deliver()})
         })
      }
   },
   prepareView(group,eye){
      const rec=memberships.get(group)
      if(!rec)return
      const {store,shared}=rec
      if(!rec.rooms){
         rec.rooms=new Map()
         for(let mesh of group.children){
            const id=mesh.userData.koreaShop||(mesh.material===shared.tv?MUSIC:mesh.material===shared.atlas.glass?COURT:null)
            if(!id)continue
            if(!rec.rooms.has(id))rec.rooms.set(id,{d:store.plots.get(id).shop,meshes:[]})
            rec.rooms.get(id).meshes.push(mesh)
         }
      }
      for(let [id,{d,meshes}] of rec.rooms){
         const dx=eye.x-d.x,dz=eye.z-d.z,x=dx*d.c-dz*d.s,z=d.s*dx+d.c*dz
         const visible=eye.y<d.y+24&&z<78&&z> -d.depth-3&&abs(x)<(z>0?min(65,13+z*5.4):d.w+2.75)
         for(let mesh of meshes)mesh.visible=visible
         if(id===MUSIC&&visible){
            shared.mix.value=store.console?.active()?1:0
            redraw(store,shared,store.console)
         }
      }
   }
}
// Broadway shares the shop-window painter and instancing code. Its
// lobby has separate materials, collision, lighting and loading radius.
function fixtures(k,d,material){
   return roomKit(k,d,{rooms:new Map([[+d.id,material]])})
}
window.CityKoreaWay={layout,register,street,frontage,walkIn,streetArt,fixtures}
})()
