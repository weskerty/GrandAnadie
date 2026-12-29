// Broadway, east side of the bow tie. Two different survey grids meet
// across 46th Street. The lobby, arcades and shop thresholds use the
// same metre coordinates for geometry, pedestrian clearance and lighting.
// See research/duffy-east.md for the reference set and approximations.
'use strict'
;(()=>{
 const {PI,sin,cos,atan2,abs,hypot,min,max,ceil,floor,round,sqrt}=Math
 const TAU=PI*2,H=PI*.5,S=[-1,1],clamp=(v,a=0,b=1)=>min(b,max(a,v))
 const LM=window.Landmarks||={}
 const pavement=.044
 const jet=0x14151c,steel=0x888e92,ice=0xe2f2fd,pearl=0xfff4de
 const ink=0x20232e,gold=0xe7b16a,brass=0xb38049,bronze=0x765033
 const silver=0xb8bfc6,coal=0x29292e,pane=0x526d7b,ivory=0xe1d6c5
 const white=0xeceae4,slate=0x454653,wood=0x8d5535,berry=0xc02342
 const arc=(x,y,z,r,a=0,b=TAU,n=32)=>Array.from({length:n+1},(_,j)=>{
   const t=a+(b-a)*j/n
   return [x+r*sin(t),y,z+r*cos(t)]
 })
 const square=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const near=(x,z,X,Z,w,d)=>abs(x-X)<w&&abs(z-Z)<d
 const site=(name,label,X,Z,angle,bins,h,hull)=>{
   const c=cos(angle),s=sin(angle)
   const world=(x,z)=>[X+x*c+z*s,Z+z*c-x*s]
   const local=(x,z)=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
   return {name,label,X,Z,angle,bins:bins.map(String),h,hull,world,local,shops:[],level:pavement}
 }
 // Southern frontage. 1540 Broadway's offset is different from both
 // Seventh Avenue and the cameras building on the opposite corner.
 const south=site('broadway1540','1540 Broadway',-973.655,-4034.324,
   atan2(4.145,54.382),[1076844,1022653],223.13,
   [[0,-62.027],[31.612,-62.027],[31.612,-60.518],[67.486,-60.518],[67.486,-29.8],
     [56.547,-29.8],[56.547,-.017],[0,0]])
 const north=site('millerBroadway','I. Miller & Actors’ Equity',-981.478,-4144.889,
   .062746573139162,[1022661,1022660],57.317,
   [[0,0],[61.599,-.012],[61.599,30.617],[1.918,30.633],[-1.295,24.803],
     [-1.255,24.709],[.722,18.621],[0,18.621]])
 function shop(lot,key,start,end,depth,door=2.834){
   const w=end-start,x=0,z=(start+end)*.5
   const twin=w>8.143,props=[]
   if(w>4.91){
     const side=twin?w*.262:w*.258
     for(let s of S){
       const count=depth>11?2:1
       for(let i=0;i<count;i++){
         const width=min(w*.232,2.913),d=min(3.434,depth*.298)
         if(side-width*.5<.772)continue
         props.push({x:s*side,z:-depth*(count===1?.534:.334+i*.359),w:width,d,side:s,i})
       }
     }
   }
   lot.shops.push({key,start,end,x,z,w,depth,door,props})
 }
 // The lower ribbon covers five tenants. The corner to the north is
 // a separate lot, with a camera store and an independent billboard.
 shop(south,'camera',-62.026,-54.568,9.786)
 shop(south,'mac',-54.531,-49.196,9.759,2.403)
 shop(south,'disney',-49.174,-35.828,13.446,3.691)
 shop(south,'market',-35.808,-20.532,14.672,4.179)
 shop(south,'polo',-20.514,-11.792,10.466)
 shop(south,'pop',-11.761,-.059,12.997,3.456)
 const small={shops:[]}
 shop(small,'shades',14.538,30.641,7.914,3.127)
 const sunglasses=small.shops[0]
 const arcLeft=31.667,arcRight=36.208
 const arcX=(arcLeft+arcRight)*.5
 const officeX=41.723,officeZ=-5.938
 const sites=[]
 function register(lot,design){
   sites.push(lot)
   const {name,label,X,Z,h,angle,bins,local}=lot
   const views=new WeakMap()
   let c=1,s=0,ox=0,oz=0
   const U=(u,v)=>ox+u*c+v*s,V=(u,v)=>oz+v*c-u*s
   LM[name]={
     label,h,bins,ignoreBins:bins,combine:true,phased:true,phaseMid:true,
     north:29,nearRange:124,midRange:541,
     init(k,b){
       ;[ox,oz]=local(b.x,b.z);c=cos(b.ry-angle);s=sin(b.ry-angle)
       lot.base=k.height?.(b.x,b.z)||0
       lot.project=([x,z])=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
       lot.init?.(k,b,this,U,V)
     },
     walk(u,v,y){return lot.walk(U(u,v),V(u,v),y)},
     block(u,v,y){return lot.block(U(u,v),V(u,v),y)},
     prepareView(group,eye,o){
       let v=views.get(group)
       if(!v){
         const zones=[[],[],[],[],[],[],[]]
         for(let m of group.children){
           const z=m.material?.userData.eastBroadway
           if(z>0)zones[z].push(m)
         }
         v={zones,mask:-1};views.set(group,v)
       }
       const [x,z]=local(eye.x,eye.z)
       const mask=lot.visible(x,z,eye.y-o.Y)
       if(v.mask!==mask){
         v.mask=mask
         for(let j=1;j<v.zones.length;j++)for(let m of v.zones[j])m.visible=!!(mask&(1<<j))
       }
     },
     build(k,b,lod=0){
       if(lod===2){k.group(X,0,Z,angle,()=>lot.distant(k));return}
       const prepare=lot.atlas||makeAtlas
       prepare(k,()=>k.group(X,0,Z,angle,()=>{
         const config=lot.config||{cards,width:aw,height:ah,material:(k,id,g,m)=>surface(k,lot,id,g,m),windows:curtain}
         const zone=window.BroadwayMeshes(k,lod,config)
         design(zone,lot,lod)
       }))
     }
   }
 }
 function shopBlocked(o,u,v){
   if(v> -1.482)return abs(u)>.5*o.door-.214
   if(v< -o.depth+.427||abs(u)>o.w*.5-.839)return true
   for(let p of o.props)if(near(u,v,p.x,p.z,.5*p.w+.193,.5*p.d+.208))return true
   return false
 }
 south.walk=(x,z,y)=>{
   if(x< -1.17||x>67.921||z< -63.402||z>1.373)return null
   if(x>47.393&&x<56.301&&z> -5.786)return pavement*clamp(.892-z)
   if(x>14.538&&x<30.641&&z> -8.127)return pavement*clamp(.892-z)
   if(x>arcLeft-.035&&x<arcRight+.036&&z> -61.319)
     return pavement*clamp(min(z+61.319,1.199-z))
   if(near(x,z,officeX,-10.809,5.532,11.672))return pavement*clamp(.862-z)
   if(x> -1.207&&x<14.765&&z<.121&&z> -62.061)return pavement*clamp(x+1.148)
   return null
 }
 south.block=(x,z,y)=>{
   if(x< -.208||z> .181||z< -62.186||x>67.529)return false
   if(x>sunglasses.start&&x<sunglasses.end&&z> -7.914)return shopBlocked(sunglasses,x-sunglasses.z,z)
   if(x<15.414){
     for(let o of south.shops)if(z>=o.start&&z<=o.end)return shopBlocked(o,z-o.z,-x)
     return true
   }
   if(x>=arcLeft&&x<=arcRight){
     if(z< -60.698||z>.147)return false
     if(x>arcRight-.306&&z> -12.311&&z< -9.378)return false
     if(x<arcLeft+.428||x>arcRight-.306)return true
     if(near(x,z,arcX,-56.19,3.421,1.278)||near(x,z,arcX,officeZ,3.384,1.307))
       return abs(x-arcX)>1.414
     return false
   }
   if(x>arcRight&&x<47.189&&z> -22.47&&z<.187){
     if(z>officeZ+1)return x<arcRight+.268||x>47.036
     if(z>officeZ-1.441)return abs(x-officeX)>1.582
     if(x<arcRight+.289)return !(z> -12.311&&z< -9.378)
     if(x>46.907||z< -22.049)return true
     if(near(x,z,40.363,-15.861,2.811,.773))return true
     if(z< -16.99&&x<43.269)return true
     if(z< -17.524&&z> -18.931&&abs(x-45.088)>.543)return true
     return false
   }
   if(x>47.621&&x<56.041&&z> -5.219)return false
   return CityGeo.contains(south.hull,x,z)
 }
 south.visible=(x,z,h)=>(h<12&&x<42&&x> -67&&z> -83&&z<18?2:0)|
    (h<17&&x>13&&x<76&&z> -94&&z<35?4:0)
 // All billboards and shop panels are original art in one shared atlas.
 // The full-width ribbon follows the Vornado elevation and the two tall
 // artworks use one UV run across the projections over I. Miller.
 const aw=1536,ah=1536
 const cards={
   bay:[0,0,1536,1536],
   chronos:[0,1024,512,512],pitch:[512,1024,512,512],metro:[1024,1024,512,512],
   ribbon:[0,0,1024,256],scent:[1024,0,256,256],museum:[1280,0,256,256],
   dusk:[0,256,512,256],sound:[512,256,256,256],iris:[768,256,256,256],
   petals:[1024,256,256,512],alloy:[1280,256,256,512],
   macAd:[0,512,256,256],disneyAd:[256,512,256,256],poloAd:[512,512,256,256],popAd:[768,512,256,256]
 }
 const types=[
   ['mac','M A C'],['disney','Disney'],['market','TIMES   SQUARE'],
   ['polo','U.S. POLO ASSN.'],['pop','POP MART'],['camera','BROADWAY CAMERAS'],
   ['arcS','Access to 45th St'],['arcN','Access to 46th St'],
   ['n1540','1540'],['n1560','1560'],['street','B R O A D W A Y'],
   ['cameraA','C A M E R A S'],['cameraB','LUGGAGE   •   GIFTS'],
   ['city','NEW YORK'],['num','10'],['west46','W   46   ST'],
   ['miller','I .   M I L L E R    B U I L D I N G'],
   ['beauty','THE SHOW FOLKS SHOE SHOP'],['dedicate','DEDICATED TO BEAUTY IN FOOTWEAR'],
   ['gifts','NEW  YORK  GIFTS'],['stage','BROADWAY'],['actors','ACTORS’ EQUITY'],
   ['elevators','E L E V A T O R S'],['lobby','SKY  LOBBY'],
   ['souvenir','SOUVENIRS'],['f1540','1540 BROADWAY'],['f1560','1560 BROADWAY'],
   ['shades','sunglass hut'],['watch','WATCHES'],['trading','TRADING COMPANY'],
   ['pele','pelé'],['soccer','S O C C E R'],
   ['slogan','THE WORLD’S GREATEST SOCCER STORE'],['new','NEW  ARRIVALS'],['jersey','CUSTOM  JERSEYS'],['home','EAST    1   :   1    WEST'],
   ['winter','WINTER   2026'],['floor4','4'],['floor1','1'],['boots','SOCCER  CLEATS']
 ]
 for(let j=0;j<types.length;j++)cards[types[j][0]]=[j%8*192,768+floor(j/8)*51,192,51]
 function makeAtlas(k,after){
   if(k.shared.eastBroadway)return after()
   const rng=k.rng(15401560),cream='#ffeec5',white='#fffeff',aqua='#acebff',pink='#ffabd7'
   let c,tex
   function beginCard(key){
     const [x,y,w,h]=cards[key]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     return [w,h]
   }
   function card(key,draw){draw(...beginCard(key));c.restore()}
   function ramp(g,tones){tones.forEach((v,i)=>g.addColorStop(i/(tones.length-1),v));return g}
   function tint(x,y,X,Y,...tones){return ramp(c.createLinearGradient(x,y,X,Y),tones)}
   function glow(x,y,r,...tones){return ramp(c.createRadialGradient(x,y,0,x,y,r),tones)}
   function rect(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
   function line(x,y,X,Y,t,v){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=t;c.strokeStyle=v;c.stroke()}
   function oval(x,y,w,h,v,a=0){
     c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=v;c.fill()
   }
   function arc(x,y,w,h,t,v,a=0,start=0,end=TAU){
     c.beginPath();c.ellipse(x,y,w,h,a,start,end);c.lineWidth=t;c.strokeStyle=v;c.stroke()
   }
   function letters(str,x,y,w,h,v,font='Arial',weight='bold'){
     c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
     c.scale(w/max(1,c.measureText(str).width),1);c.fillText(str,0,.038*h);c.restore()
   }
   function patch(pts,v){
     c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
     c.closePath();c.fillStyle=v;c.fill()
   }
   function rays(x,y,n,r,v){
     for(let j=0;j<n;j++){
       const a=j*TAU/n,u=(.217+.172*rng())*r,w=(.586+rng()*.414)*r
       line(x+cos(a)*u,y+sin(a)*u,x+cos(a)*w,y+sin(a)*w,.532+rng(),v)
       oval(x+cos(a)*w,y+sin(a)*w,.826,1.129,v)
     }
   }
   function flower(x,y,R,n,seed){
     // Translucent overlapping petals grow out from a spiral rather
     // than being stamped as a repeating tile.
     c.save();c.translate(x,y)
     for(let j=n;j>0;j--){
       const q=j/n,r=R*sqrt(q),a=j*2.399+seed
       const x=r*.407*cos(a),y=r*.407*sin(a),t=a+sin(j*.93)*.213
       const palette=j%4===0?['#ffe9ee','#ff8dba','#bc275b','#410e32']:
         j%4===2?['#fff4ef','#ffd5e3','#a3469e','#32082e']:['#fff9f1','#fc8cc5','#db2169','#480936']
       const grad=tint(.598*r*cos(t),.598*r*sin(t),-.164*r*cos(t),-.164*r*sin(t),...palette)
       const u=r*.453,w=r*.316
       oval(x,y,u,w,grad,t)
       arc(x,y,u,w,.531,'#ffccdc99',t,-.952,.825)
       arc(x,y,u*.856,w*.888,.87,'#fff7ef74',t,-.756,.688)
     }
     oval(0,0,R*.158,R*.158,glow(0,0,R*.158,'#331126','#f1964e','#ff7c5100'))
     for(let j=0;j<19;j++){
       const a=j*2.399,h=.119*R*sqrt(j/19)
       oval(cos(a)*h,sin(a)*h,1.483,2.381,'#ffa950',a)
     }
     c.restore()
   }
   function ribbon(){
     // Preserve the one clip and the original stroke order. This canvas
     // belongs only to this atlas job until finish() publishes it.
     const [w,h]=beginCard('ribbon')
     rect(0,0,w,h,tint(0,0,991,77,'#150b35','#2433a0','#156fb3','#38147f','#09072c'))
     rect(0,0,w,h,glow(578,147,372,'#89faff','#18e9ca51','#150a3f00'))
     for(let start=-4;start<119;start+=24)k.phases(function strands(){
       for(let j=start;j<min(start+24,119);j++){
         const q=j/117,a=q*PI
         c.beginPath()
         c.moveTo(-41,196+q*234)
         c.bezierCurveTo(227+q*91,358-227*q,342+q*27,-192+127*q,568,133+88*sin(a))
         c.bezierCurveTo(743,405-q*257,881,-211+q*206,1089,88+42*q)
         c.lineWidth=j%9===0?1.33:.651
         c.strokeStyle=tint(0,0,950,0,'#b38fff33','#bb85ff83','#ccd0ff83','#fffefa66','#36abff31','#d3c4ff91')
         c.stroke()
       }
     })
     k.phases(function title(){
       for(let j=0;j<11;j++){
         const q=j/10,r=8+51*q*q,x=355+360*q,y=126+67*sin(q*11.8)
         const t=q*PI-1.98
         c.save();c.translate(x,y);c.rotate(t)
         arc(0,0,r,r*.625,r*.122,tint(-r,0,r,0,'#123aa3','#65b1e7','#faffee','#6c84ee','#5a4cac'))
         c.restore()
       }
       letters('HALCYON',196,109,337,85,white,'Arial','italic 900')
       letters('W O R L D   T O U R',196,170,291,26,'#c0eaff')
       letters('NEW YORK',853,99,237,54,cream)
       letters('MADISON SQUARE GARDEN',853,145,231,18,white)
       letters('T I C K E T S   O N  S A L E',854,178,196,13,aqua)
       c.restore()
     })
   }
   function portrait(){
     card('petals',(w,h)=>{
       rect(0,0,w,h,tint(0,0,0,h,'#1b0519','#561235','#a73559','#3c0a29','#15041c'))
       for(let j=0;j<13;j++){
         const x=49+j*19.253,y=277+113*sin(j*1.91)
         arc(x,y,89,138,.73,'#ffa6c04c',j*.18)
       }
       c.globalAlpha=.773
       flower(64,309,139,22,1.607)
       flower(178,214,141,26,-.661)
       flower(59,169,72,16,.127)
       c.globalAlpha=1
       letters('OPERA',106,66,186,66,cream,'Georgia',400)
       letters('N E W   Y O R K',105,114,152,21,white)
       letters('M A T I N É E',102,433,173,26,white,'Georgia',400)
       letters('LINCOLN CENTER',106,465,132,15,'#ffbaae')
     })
   }
   function bottle(){
     card('scent',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#ffdae4','#fd906d','#971336'))
       c.save();c.translate(149,124);c.rotate(.235)
       oval(3,67,85,47,glow(5,67,91,'#902330','#7f213c00'))
       rect(-20,-93,39,34,tint(-21,0,23,0,'#1d1522','#d3b683','#f3eddf','#24151b'))
       rect(-35,-115,69,32,tint(-36,0,32,0,'#190e17','#675453','#150b16'))
       oval(0,5,68,74,tint(-71,-25,71,23,'#651525','#fffdff','#e47642','#d12b36','#711822','#ffe6de'))
       oval(0,5,61,68,glow(-13,-33,97,'#ffdcae','#e24b29','#8a0a21','#33091e'))
       oval(-14,-13,47,45,glow(-29,-41,38,'#ffd7ea','#ffadc200'))
       arc(-6,-9,51,57,4.3,'#fffffe9a',.5,-3.27,-1.951)
       rect(-46,-19,90,40,'#ffe4b4')
       letters('MERIDIAN',0,.1,81,19,'#4c1823','Georgia')
       c.restore()
       letters('MERIDIAN',93,223,148,24,'#fff9e6','Georgia')
     })
     card('alloy',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#282323','#764325','#d3965d','#322d29','#1c2536'))
       const sheen=tint(0,0,w,303,'#633f29','#ddb78b','#f5e5d2','#69452d','#1c1420','#af815a','#c2a588')
       for(let j=0;j<23;j++){
         const y=364-j*9.741
         arc(124,y,169-j*2.472,61-j*1.103,10.944,sheen,-.732)
       }
       letters('M É T A L',128,71,221,53,white,'Georgia',400)
       letters('S C U L P T U R E S',128,116,147,15,cream)
       letters('ON VIEW',129,459,148,33,white)
     })
   }
   function lookout(){
     card('dusk',(w,h)=>{
       rect(0,0,w,h,tint(0,0,0,h,'#071639','#10567e','#eca780','#ffb955','#501e3c'))
       oval(388,97,34,34,'#fff1b4')
       for(let m=0;m<3;m++)for(let x=-4;x<521;){
         const w=11+32*rng(),h=32+94*rng()-m*11,y=256-h
         rect(x,y,w,h,['#574055','#281d44','#111934'][m])
         rect(x+w*.13,y-11,w*.61,12,['#574055','#281d44','#111934'][m])
         if(rng()<.263)rect(x+w*.446,y-29,1,19,'#23304a')
         for(let j=0;j<9;j++){
           const z=floor(rng()*w/5)*5+2,q=y+floor(rng()*h/6)*6+3
           rect(x+z,q,2.8,2.95,rng()<.5?'#f9a34e':'#f3da90')
         }
         x+=w-.098
       }
       letters('LAST LIGHT',163,66,279,60,white,'Georgia',400)
       letters('A   B R O A D W A Y   S T O R Y',164,113,231,14,'#ffcb8c')
     })
   }
   function optics(){
     card('iris',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#0b0c11','#252230','#071c1f'))
       for(let i=0;i<14;i++)arc(128,110,107-i*2,107-i*2,i%3?1:4,i%3?'#48404e':'#120e15')
       for(let j=0;j<9;j++){
         const a=j*TAU/9
         patch([[128,110],[128+85*cos(a),110+85*sin(a)],[128+85*cos(a+.72),110+85*sin(a+.72)]],
           tint(117,110,123+87*cos(a+.68),113+76*sin(a+.68),'#05061d','#122036','#24595d','#0d1422'))
       }
       oval(128,110,49,49,glow(144,118,63,'#060915','#1e1451','#4299a2'))
       oval(111,79,27,12,tint(98,66,124,90,'#e9fff9','#86d8f600'),-.398)
       oval(144,126,11,8,'#8449b0')
       for(let i=0;i<52;i++){
         const a=i*TAU/52
         line(128+cos(a)*90,110+sin(a)*90,128+cos(a)*(i%13?95:101),110+sin(a)*(i%13?95:101),1.512,'#d3d9db')
       }
       rect(0,207,w,44,'#bd2432')
       letters('BROADWAY CAMERAS',128,230,225,25,'#fff4ef')
     })
     card('sound',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#230e42','#9f4a8c','#edb95d'))
       const grad=tint(0,0,w,91,'#101825','#fbdfb5','#262233','#382232','#694666','#140e19')
       arc(143,132,86,105,21,grad,.296,PI-.44,TAU+.184)
       arc(144,132,80,103,9,'#261724',.296,PI-.44,TAU+.184)
       for(let s of S){
         const x=133+s*74,y=143+s*21
         oval(x,y,32,54,grad,.296)
         oval(x-s*10,y,23,45,'#171524',.296)
         oval(x-s*14,y+1,13,34,'#412e3a',.296)
       }
       letters('S T E R E O',128,226,218,35,white)
     })
     card('museum',(w,h)=>{
       rect(0,0,w,h,'#ff6b24')
       for(let i=0;i<8;i++){
         const x=-41+i*41
         patch([[x,-5],[x+53,-4],[x+155,268],[x+78,268]],tint(0,0,0,h,'#ffd9ae','#ff4422','#752142'))
       }
       letters('MUSE',128,106,221,100,'#fff1cc','Georgia',400)
       letters('DESIGN  WEEK',128,181,201,23,white)
     })
   }
   function stores(){
     card('macAd',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#fed2c9','#fa989a','#8f1834'))
       for(let i=0;i<5;i++){
         const x=i*54+22,y=109-31*cos(.93*i)
         c.save();c.translate(x,y);c.rotate(-.27)
         rect(-17,13,34,91,tint(-18,0,17,0,'#1b1619','#565058','#151213'))
         rect(-14,-26,28,51,tint(-14,0,15,0,'#21181e','#fffcf1','#6b5b55','#f0ebd7','#302f30'))
         rect(-11,-61,22,37,['#e03840','#812129','#c31d43','#ff7761','#ae3f4e'][i])
         oval(0,-61,13,8,'#f98c92',-.681)
         c.restore()
       }
       rect(0,197,256,60,'#100e10')
       letters('M A C',128,227,180,38,white)
     })
     card('disneyAd',(w,h)=>{
       rect(0,0,w,h,tint(0,0,0,h,'#070e3a','#2c287e','#913292'))
       for(let i=0;i<212;i++)oval(rng()*256,rng()*256,.674,.684,'#b0f2ff')
       for(let [x,y,r,v]of [[52,56,46,'#f2df99'],[192,81,73,'#dfa3ff'],[81,173,65,'#71fbff']]){
         rays(x,y,43,r,v);rays(x,y,29,r*.544,'#fff3de')
       }
       arc(133,209,159,95,1.377,white,.326,3.528,5.971)
       letters('Disney',129,173,194,68,'#fff4fe','Georgia','italic bold')
       letters('T I M E S   S Q U A R E',128,224,146,12,cream)
     })
     card('poloAd',(w,h)=>{
       rect(0,0,w,h,'#0b2242')
       for(let j=0;j<3;j++){
         const x=26+j*71,y=104-24*sin(j*2.567)
         c.save();c.translate(x,y);c.rotate(-.31)
         patch([[-61,-41],[-31,-62],[33,-64],[58,-34],[42,-11],[32,-15],[32,64],[-41,64],[-37,-16],[-49,-5]],
            tint(-51,-61,40,80,...[['#dfc68a','#f9eecc','#827869'],['#ae1928','#e82231','#66112a'],['#203252','#486487','#15294a']][j]))
         patch([[-27,-61],[27,-61],[4,-31]],'#221622')
         for(let d of S)patch([[d*32,-60],[d*24,-41],[0,-33],[d*12,-63]],j===2?'#feedd6':'#133651')
         for(let k=0;k<3;k++)oval(0,-27+k*8,1.86,1.83,white)
         c.restore()
       }
       letters('U.S. POLO ASSN.',128,212,231,26,white,'Georgia')
       letters('S I N C E    1 8 9 0',128,235,119,11,cream)
     })
     card('popAd',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#ffd390','#fb8262','#cf1743'))
       for(let [x,y,s]of [[19,122,.743],[211,56,.886],[41,22,.669],[127,115,1.451],[236,167,.842]]){
         c.save();c.translate(x,y);c.scale(s,s)
         patch([[-37,-23],[2,-41],[39,-22],[-2,-4]],'#fff7da')
         patch([[-37,-23],[-2,-4],[-1,33],[-37,14]],'#ff8bad')
         patch([[-2,-4],[39,-22],[39,12],[-1,33]],'#b32a39')
         letters('?',18,5,19,26,white)
         c.restore()
       }
       rect(0,190,w,66,'#d3092a')
       letters('POP MART',128,225,211,39,white,'Arial',900)
     })
   }
   function watch(){
     card('chronos',(w,h)=>{
       rect(0,0,w,h,tint(0,0,w,h,'#081020','#123449','#38607f','#142839','#030914'))
       const light=tint(-174,-171,156,127,'#161a1a','#a49983','#f7edc9','#80755e','#191b1d','#4e5963','#faf8f1','#24231f')
       const rose=tint(-122,-141,104,95,'#604e30','#d2c38d','#f3e2ac','#8e6938','#f0d299','#f7e8ba')
       c.save();c.translate(321,257);c.rotate(-.557)
       for(let i=-6;i<=6;i++){
         const y=i*61
         rect(-73,y,146,64,'#14151c')
         rect(-69,y+3,138,58,light)
         rect(-34,y+2,68,61,rose)
         rect(-31,y+6,62,54,'#49392f')
         rect(-28,y+7,56,48,light)
         line(-68,y+6,67,y+6,2,'#fffffd')
       }
       rect(151,-18,32,42,light)
       for(let j=0;j<14;j++)line(164,j*3-18,182,j*3-18,1,'#4d453a')
       oval(0,0,174,174,light)
       arc(0,0,166,166,4.3,rose)
       oval(0,0,154,154,'#14151c')
       arc(0,0,148,148,8.4,light)
       oval(0,0,139,139,glow(29,42,149,'#145069','#1f697b','#0b3a4e','#091820'))
       for(let j=0;j<60;j++){
         const a=j*PI/30,r=j%5?126:111
         line(r*cos(a),r*sin(a),136*cos(a),136*sin(a),j%5?1.8:6.1,rose)
         if(j%5===0)line((r+2)*cos(a),(r+2)*sin(a),133*cos(a),133*sin(a),2.9,cream)
       }
       for(let s of S){
         const x=s*64
         oval(x,25,31,31,light);oval(x,25,28,28,'#0f2031')
         line(x,25,x+13*s,5,2.3,cream)
       }
       letters('A U R A',0,-61,101,23,cream,'Georgia')
       letters('A U T O M A T I C',0,78,97,11,cream)
       for(let [X,Y,t] of [[91,-59,8.7],[-57,-37,12.3],[15,98,2.4]]){
         line(0,0,X,Y,t,rose);line(0,0,X*.934,Y*.934,t*.478,white)
       }
       oval(0,0,11,11,rose);oval(0,0,6,6,'#151721')
       oval(-18,-25,121,106,tint(-91,-109,-24,-34,'#d5ffff71','#fbffff00'),-.968)
       c.restore()
       letters('AURA',109,81,185,67,cream,'Georgia',400)
       letters('N O .   0 7',88,132,113,22,white)
       letters('AUTOMATIC',134,441,218,31,white,'Georgia',400)
       letters('S W I S S   M A D E',96,478,138,13,cream)
     })
   }
   function soccer(){
     card('pitch',(w,h)=>{
       rect(0,0,w,h,tint(32,0,w,h,'#081321','#094351','#0a7476','#9bd46d'))
       for(let j=-4;j<19;j++){
         const x=33.72*j
         patch([[x-72,0],[x-49,0],[x+109,512],[x+66,512]],'#01304930')
         line(x-132,0,x+83,512,1.47,'#89ffde2e')
       }
       const x=362,y=269,R=147
       oval(x+29,y+43,204,163,glow(x+22,y+37,155,'#032632d1','#01151b00'))
       oval(x,y,R,R,glow(x-58,y-82,239,'#f9fff9','#eeeece','#7b9a9e','#0e324c'))
       const polygon=(x,y,r,a)=>Array.from({length:5},(_,i)=>[x+r*cos(a+i*TAU/5),y+r*sin(a+i*TAU/5)])
       const core=polygon(x-24,y-9,49,-1.87)
       patch(core,'#0a1c31')
       c.save();c.beginPath();c.arc(x,y,R,0,TAU);c.clip()
       for(let j=0;j<5;j++){
         const a=-1.87+j*TAU/5
         const [u,v]=core[j],px=u+cos(a)*94,py=v+sin(a)*94
         line(u,v,px,py,3.4,'#122b3b')
         patch(polygon(px,py,42,a+PI),'#0a2031')
         line(px,py,x+227*cos(a+.327),y+227*sin(a+.327),3,'#1b353d')
       }
       oval(x-46,y-72,137,67,glow(x-49,y-101,100,'#ffffff69','#ffffff00'),-.38)
       c.restore()
       letters('NYC',131,141,234,153,'#e6fc7d','Arial','italic 900')
       letters('MATCH',139,252,247,86,white,'Arial','italic 900')
       letters('DAY',93,344,166,122,white,'Arial','italic 900')
       rect(0,433,w,79,'#051d30')
       letters('P L A Y    T H E   C I T Y',254,478,432,35,'#d7ff72')
     })
   }
   function subway(){
     card('metro',(w,h)=>{
       rect(0,0,w,h,tint(24,0,w,h,'#152238','#1e4f60','#e99256','#ffcd95'))
       oval(372,127,111,111,'#fdd880')
       for(let j=0;j<2;j++)for(let x=-17;x<w;){
         const W=17+42*rng(),Y=99+j*39+129*rng()
         rect(x,Y,W,367,j?'#162642':'#304658')
         rect(x+W*.312,Y-13,W*.443,17,j?'#162642':'#304658')
         if(rng()<.34)rect(x+W*.491,Y-27,1.4,28,'#0a1727')
         for(let r=0;r<11;r++)rect(x+W*.138+rng()*W*.637,Y+9+r*8,4,4,'#e19d6c')
         x+=W-.1
       }
       patch([[0,214],[512,288],[512,512],[0,512]],'#071222')
       const body=tint(0,191,0,364,'#8395a2','#fce8bc','#74818c','#bbc8cb','#545d68')
       patch([[0,171],[512,277],[512,334],[0,378]],body)
       for(let i=0;i<10;i++){
         const u=i*.104,x=516*(1-(1-u)**1.423),H=99*(1-u)+21
         rect(x,201+x*.173,H*.635,H*.747,'#182837')
         rect(x+3,205+x*.173,H*.638-6,H*.379,'#5f7883')
       }
       for(let i=0;i<8;i++)line(0,335+4*i,512,317+2*i,1,'#435057')
       letters('N I G H T    T R A I N',256,67,441,52,cream,'Georgia')
       letters('OFF BROADWAY',256,417,431,64,white,'Arial',900)
       letters('T I C K E T S   O N  S A L E',257,473,304,20,cream)
     })
   }
   function type(start){
     for(let i=start;i<start+4;i++){
       const [key,v]=types[i]
       card(key,(w,h)=>{
         let bg='#14151b',fg='#fff8e8',font='Arial',weight='bold',size=27
         if(i===0)size=36
         if(i===1){bg='#bc0020';font='Georgia';weight='italic bold';size=40}
         if(i===2||i===19||i===20||i===28){bg='#25202a';fg='#e1ad77';size=25}
         if(i===3){bg='#101837';font='Georgia';size=21}
         if(i===4||i===5||i===11||i===12)bg='#ce142e'
         if(i===6||i===7){bg='#193226';size=22;weight='400'}
         if(i===8||i===9){fg=white;bg='#24232a';size=46;weight='300'}
         if(i>=16&&i<=18){fg='#604126';bg='#f2e1bb';size=28;weight='400'}
         if(i>=25&&i<=26){fg='#3d3534';bg='#ddd7d0';weight='400'}
         if(i===30){bg='#151918';fg='#93fa04';font='Arial';size=49;weight='italic 900'}
         if(i===31){bg='#151918';fg=white;size=39;weight='900'}
         if(i===32){bg='#171919';fg=white;size=35;weight='900'}
         if(i===35){bg='#161939';fg=white;size=36}
         if(i===37||i===38||i===14)size=46
         rect(0,0,w,h,bg)
         if(i===3){
           letters('U.S. POLO ASSN.',96,20,164,21,white,'Georgia')
           letters('S I N C E  1 8 9 0',96,39,86,10,cream)
         }else{
           letters(v,96,25.5,v.length===1?38:i===1?154:171,size,fg,font,weight)
         }
       })
     }
   }
   let uniformSheet,brush,privateArt=true
   k.onStageCancel?.(()=>{
     if(!privateArt)return
     tex?.dispose();uniformSheet?.dispose()
   })
   function textiles(i){
     // Separate small swatch sheet. Each original kit has a numbered
     // reverse and an independent crest and sponsor on the front.
     if(k.shared.broadwayKits)return
     const save=c
     if(!uniformSheet)uniformSheet=k.tex(1024,384,q=>{brush=q})
     c=brush
     {
       const names=['TEO','RIVERA','LOPEZ','OTTO','CHEN','AZIZ','ROSA','SIMMS']
       const num=['17','9','12','16','4','21','7','11']
       const club=['ASTOR','WEST END','RIVER','MONROE','TUNNEL','CANAL','BOWERY','ORCHARD']
       const light='#fff4df',dark='#0c1729'
       const colors=['#ed2939','#18335f','#5fb2d5','#f6ecda','#1c2029','#178778','#f0bd36','#8d1934']
       const trim=['#f7f1df','#f23c41','#ebf9ed','#142e55','#ec9343','#dfede0','#1f604a','#d59444']
       for(let side=0;side<2;side++){
         c.save();c.translate(i*128,side*192);c.beginPath();c.rect(0,0,128,192);c.clip()
         const fg=i===2||i===3||i===6?dark:light
         rect(0,0,128,192,colors[i])
         c.globalAlpha=i===2?.571:.257
         if(i===2||i===4||i===7){
           for(let j=-2;j<=2;j++)rect(56+j*28,0,13,192,trim[i])
         }else if(i===3){
           for(let j=0;j<13;j++)line(3+10*j,0,-5+j*10,192,1.5,trim[i])
         }else if(i===1||i===5){
           for(let j=0;j<5;j++){
             line(0,17+j*40,64,35+j*40,8,trim[i])
             line(64,35+j*40,128,17+j*40,8,trim[i])
           }
         }else{
           for(let j=0;j<9;j++)rect(0,j*24,128,2,trim[i])
         }
         c.globalAlpha=1
         for(let d of [-1,1]){
           line(64+d*38,0,64+d*54,26,5,trim[i])
           line(64+d*54,26,64+d*60,182,4,trim[i])
         }
         rect(0,182,128,4,trim[i]);rect(0,187,128,2,colors[i])
         if(!side){
           letters(names[i],64,53,82,21,fg,'Arial Narrow, Arial','900')
           letters(num[i],64,108,num[i].length===1?39:73,84,
             i===2||i===3||i===6?light:dark,'Impact, Arial','900')
           letters(num[i],64,108,num[i].length===1?34:68,79,fg,'Impact, Arial','900')
           letters('NYC',64,168,36,12,fg,'Arial','700')
         }else{
           patch([[82,34],[101,31],[102,46],[93,54],[82,48]],trim[i])
           patch([[85,36],[98,34],[99,44],[93,50],[85,45]],colors[i])
           letters(club[i][0],92,42,11,15,fg,'Georgia','900')
           line(24,42,46,42,4,trim[i]);line(26,47,39,47,2,fg)
           letters(club[i],64,79,93,25,fg,'Arial','italic 900')
           line(22,96,106,96,1.5,fg)
           letters('ATHLETIC   CLUB',64,106,82,12,fg)
           letters(num[i],64,138,num[i].length===1?14:28,29,fg)
         }
         c.restore()
       }
     }
     c=save
   }
   function finish(){
     privateArt=false
     if(!k.shared.broadwayKits){
       uniformSheet.name='West 46th • practice kits';uniformSheet.anisotropy=4;uniformSheet.needsUpdate=true
       k.shared.broadwayKits=uniformSheet
     }else uniformSheet?.dispose()
     if(k.shared.eastBroadway){tex.dispose();return}
     tex.name='Broadway | 45th to 47th'
     tex.anisotropy=4;tex.needsUpdate=true;k.shared.eastBroadway=tex
     k.prepare?.queueTexture?.(tex)
   }
   k.phases(function canvas(){tex=k.tex(aw,ah,q=>{c=q})},ribbon,portrait,bottle,lookout,optics,stores,watch,soccer,subway,
     ...Array.from({length:10},(_,i)=>function lettering(){type(i*4)}),
     ...Array.from({length:8},(_,i)=>function uniforms(){textiles(i)}),finish,after)
 }
 // Dark blue curtain walls face the square. Green glass with silver
 // horizontal spandrels occupies the lower setback on 46th. The survey
 // renderer supplies a real street-depth reflection to the closest bays.
 function curtain(k){return window.BroadwayMeshes.windows(k,true)}
 function surface(k,lot,id,g,origin){
   const key='eastSurface'+lot.name+id+(g?'pane':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T,m=k.shared[key]=new T.ShaderMaterial({
     vertexColors:true,fog:true,side:T.DoubleSide,transparent:g,depthWrite:!g,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       kits:{value:k.shared.broadwayKits},
       art:{value:k.shared.eastBroadway},frame:{value:origin.clone().invert()},room:{value:id}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       varying vec3 worldPos,paint,n;
       varying vec2 tag;
       void main(){
         vec4 world=modelMatrix*vec4(position,1.);
         worldPos=world.xyz;
         paint=color;n=normalize(mat3(modelMatrix)*normal);tag=uv;
         vec4 mvPosition=viewMatrix*world;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       varying vec3 worldPos,paint,n;
       varying vec2 tag;
       uniform float clock,room;
       uniform mat4 frame;
       uniform sampler2D art,kits;
       float hash2(vec2 a){
         vec3 q=fract(a.xyx*vec3(.1043,.1171,.1031));
         q+=dot(q,q.yxz+64.721);
         return fract((q.x+q.y)*q.z);
       }
       float grain(vec2 a){
         vec2 f=fract(a),i=floor(a);f=f*f*(3.-2.*f);
         return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),
           mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);
       }
       float lamp(float a){return 1./(1.+a*a);}
       float glimmer(float x){return .5+.5*cos(x);}
       float streak(float x){return exp(-abs(x)*37.);}
       vec3 skyView(vec3 p,vec3 R){
         // A view-dependent reflection of the facing ribbon and sky,
         // including its three illuminated shopfronts at street level.
         vec3 hit=p+45.*R;
         vec2 uv=vec2(fract(.5+(hit.x+hit.z)*.0174),clamp(hit.y*.042-.231,.0,1.));
         vec3 sign=texture2D(art,vec2(.229+.204*uv.x,.835+uv.y*.163)).rgb;
         float first=smoothstep(4.5,5.1,hit.y)*(1.-smoothstep(30.9,31.3,hit.y));
         first*=(1.-smoothstep(3.,18.,p.x))*smoothstep(.28,.86,-R.x);
         vec2 block=vec2(hit.z*.346+hit.x*.328,hit.y*.313);
         float height=51.+127.*hash2(vec2(floor(uv.x*4.),16.11));
         vec3 cabin=vec3(.13,.173,.203)*(.176+.49*hash2(floor(block)));
         cabin*=.43+.57*step(.071,min(fract(block.x),fract(block.y)));
         vec3 sky=mix(vec3(.722,.822,.849),vec3(.196,.374,.547),max(.0,R.y));
         return mix(mix(cabin,sky,smoothstep(height-.32,height+.22,hit.y)),sign,first*.66);
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 p=(frame*vec4(worldPos,1.)).xyz;
         vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 V=normalize(cameraPosition-worldPos);
         vec3 R=mat3(frame)*reflect(-V,N);
         vec3 B=mat3(frame)*N,an=abs(B);
         vec2 plane=an.y>.667?p.xz:vec2(an.x>an.z?p.z:p.x,p.y);
         float dist=distance(cameraPosition,worldPos);
         float kind=floor(tag.x),fres=pow(1.-abs(dot(V,N)),3.);
         vec2 st=vec2(fract(tag.x),tag.y);
         float fade=1.-smoothstep(51.,109.,dist);
         vec3 warm=vec3(1.,.724,.441),base=paint;
         vec3 col=base;
         float alpha=1.;
         if(kind>=20.&&kind<=23.||kind==26.){
           float green=texture2D(art,st).g;
           float mask=smoothstep(.271,.654,kind==23.?1.-green:green);
           if(mask<.3)discard;
           col=(kind==26.?vec3(.273,1.2,.011):kind==20.?vec3(.861,.016,.034):kind==21.?vec3(1.8,1.91,2.07):
               kind==22.?vec3(.021,.024,.032):vec3(.112,.068,.034))*mask;
         }else if(kind>=10.&&kind<=14.){
           vec3 pixel=texture2D(art,st).rgb;
           float illum=kind==10.?.813:kind==11.?1.26:1.371;
           if(kind==12.){
             // The long board can carry one cinematic run or two
             // separate synchronized slots, both matched to its length.
             vec2 u=vec2(st.x*1.5,(st.y-.8333333)*6.);
             vec2 a=u.x<.676?vec2(.002+.328*u.x/.676,.669+u.y*.162):
                 vec2(.335+(u.x-.676)*.164/.324,.669+u.y*.162);
             vec3 alternate=texture2D(art,a).rgb;
             float time=mod(clock+2.,24.);
             float mixTime=smoothstep(11.,11.46,time-u.x)*(1.-smoothstep(21.5,22.,time-u.x));
             float wipe=streak(time-u.x-11.3)+streak(time-u.x-21.87);
             pixel=mix(pixel,alternate,mixTime)+.224*wipe;
           }else if(kind==13.){
             // One coordinate system curves over the corner and
             // continues down both upper panels of the Miller tower.
             vec2 u=vec2(st.x,.5*st.y);
             float q=mod(clock,29.);
             float t=smoothstep(14.1,14.87,q-st.y)*(1.-smoothstep(27.3,28.,q-st.y));
             pixel=mix(pixel,texture2D(art,u*vec2(1.,2.)+vec2(.1666667,0.)).rgb,t);
             pixel*=1.+.096*glimmer(clock*1.47+st.y*14.);
           }else if(kind==14.){
             float a=mod(clock*.221+st.x+.046*p.y,2.)-.25;
             pixel+=vec3(.117,.131,.18)*exp(-a*a*471.)*(.164+pixel);
           }
           float near=1.-smoothstep(8.,23.,dist);
           float led=glimmer(plane.x*252.)*glimmer(plane.y*251.);
           vec2 cell=abs(fract(plane*vec2(.932,1.711)+.5)-.5);
           float seal=kind>11.?exp(-min(cell.x,cell.y)*71.):0.;
           col=pixel*illum*(1.-seal*.058+near*(led-.25)*.121)+vec3(.004,.006,.009);
         }else{
           vec3 sky=vec3(.54,.654,.82),sun=normalize(vec3(.37,.784,.56));
           float shine=max(.0,dot(B,sun));
           float daylight=smoothstep(-.711,.803,B.y);
           vec3 lit=mix(vec3(.218,.216,.224),sky,daylight)+vec3(.614,.565,.509)*shine;
           float edge=lamp((p.x+.483)*.587)+lamp((p.z-.32)*.549);
           float ambient=lamp((p.y-5.3)*.173);
           vec3 gleam=warm*(.097+.624*streak(R.y-.349))+sky*fres*.367;
           if(room>.5){
             // Repeated light wells are evaluated in metres, independent
             // of the small surface UVs and the current LOD.
             vec2 cell=mod(p.xz,vec2(2.136,2.171))-1.074;
             float spot=lamp(length(cell)*1.587);
             float high=room>2.5?16.318:0.;
             lit=vec3(.55,.561,.604)+vec3(.597,.534,.447)*(.351+spot)*lamp((p.y-high-4.05)*.303);
             lit+=sky*edge*.139;
             gleam+=vec3(.131,.172,.248)*(.553+fres)+warm*spot*.519;
           }else{
             lit+=ambient*edge*vec3(.221,.126,.087);
             lit+=vec3(.239,.197,.136)*lamp((p.y-14.69)*1.531);
           }
           float ao=.944-.337*exp(-max(.0,p.y)*3.761);
           float fleck=grain(plane*45.171);
           if(kind==3.){
             float grout=abs(grain(plane*.811)+.374*grain(plane*4.173)-.617);
             base*=.839+.147*fleck+.083*grain(plane*1.415)-.23*exp(-23.*grout);
           }else if(kind==4.){
             vec2 joint=abs(fract(plane*.873+.5)-.5);
             base*=.962+.048*fleck-.257*streak(min(joint.x,joint.y)*2.3);
           }else if(kind==5.){
             float fiber=grain(plane*vec2(3.13,48.41));
             base*=.684+.268*fiber+.203*glimmer(fiber*.727+plane.y*29.18);
           }else if(kind==6.){
             base*=.761+.263*fleck;
           }else if(kind==15.){
             vec2 q=abs(fract(plane/vec2(1.619,.684)+.5)-.5);
             float seam=exp(-min(q.x,q.y)*71.);
             base*=.834+.147*fleck+.127*grain(plane*3.)-.179*seam;
           }else if(kind==16.){
             float blind=glimmer(plane.y*69.22);
             base*=.581+.423*blind;
           }else if(kind==17.){
             float blind=glimmer(plane.x*78.26);
             base*=.513+.519*blind;
           }
           col=base*lit*ao;
           if(kind==1.||kind==7.){
             vec3 reflectance=skyView(p,R);
             float strength=kind==1.?.271:.189;
             col=base*(.411*lit+.464*gleam)+reflectance*(strength+.324*fres)*(.481+.534*base);
             col+=glimmer(R.y*48.)*.031;
           }else if(kind==2.)col=base*2.293;
           else if(kind==3.||kind==4.){
             col+=gleam*(.043+.121*fres)+skyView(p,R)*(.037+.089*fres);
           }else if(kind==8.)col=base*(1.217+.246*glimmer(plane.y*18.441));
           else if(kind==9.){
             vec3 ref=skyView(p,R);
             col=ref*.898+base*.381+gleam*.125;
             alpha=clamp(.153+.516*fres+.188*dot(ref,vec3(.3,.56,.14)),.089,.827);
           }else if(kind==18.){
             col=vec3(.118,.193,.247)+skyView(p,R)*(.496+fres*.342);
           }else if(kind==24.){
             // Double-hung sash. The lower panes look into a small
             // darkened room, with blind heights varying by the bay.
             vec2 q=st;
             vec2 border=min(q,1.-q);
             vec2 aa=clamp(fwidth(q),vec2(.0001),vec2(.17));
             float rail=min(abs(q.y-.489),border.y);
             float sash=1.-smoothstep(.026-aa.x,.042+aa.x,border.x);
             sash=max(sash,1.-smoothstep(.017-aa.y,.029+aa.y,rail));
             float seed=base.g,shut=1.-max(.0,seed-.186)*1.179;
             vec2 v=vec2(dot(R,vec3(-B.z,0.,B.x)),R.y);
             vec2 wall=q+.531*v;
             vec2 lampSize=abs(fract(wall)-vec2(.5,.77));
             float fl=step(.567,base.r)*(1.-smoothstep(.141,.19,lampSize.x))*(1.-smoothstep(.022,.056,lampSize.y));
             vec3 office=vec3(.011,.014,.017)+fl*vec3(.651,.577,.388);
             office=mix(office,vec3(.353,.334,.31)*(.938+.062*cos(q.y*169.)),.872*smoothstep(shut-.012,shut+.01,q.y));
             col=mix(office,skyView(p,R)*vec3(.383,.457,.569),.391+.479*fres);
             col=mix(col,vec3(.031,.029,.032),sash);
             col*=.608+.392*smoothstep(.018,.169,border.y);
           }else if(kind==48.){
             vec3 u=abs(B);
             vec3 k=vec3(.525731,.850651,.0);
             float panel=max(dot(u,k),max(dot(u,k.zxy),dot(u,k.yzx)));
             float edge=1.-smoothstep(.0,.014,abs(panel-.927));
             vec3 face=mix(vec3(.913,.869,.738),base,smoothstep(.929,.938,panel));
             col=face*lit*(.691+.246*fleck)*(1.-edge*.49);
           }else if(kind>=32.&&kind<48.){
             // A full source rectangle is stretched over each curved
             // panel, keeping the print tied to the fabric as it folds.
             vec2 id=vec2(mod(kind-32.,8.),1.-step(40.,kind));
             vec2 uv=(id+mix(vec2(.031,.016),vec2(.969,.984),st))/vec2(8.,2.);
             vec3 swatch=texture2D(kits,uv).rgb;
             float folds=glimmer(st.x*43.67+st.y*1.91)*(.832-.427*st.y);
             float rim=max(.0,dot(B,normalize(vec3(.41,.54,.824))));
             col=swatch*(lit*.819+warm*rim*.283)*(.677+.243*fleck+.296*folds+.106*fres);
           }else if(kind==27.){
             // Short-pile artificial turf with painted touch lines and
             // centre circle. The staircase has its own continuing stripe.
             vec2 v=abs(p.xz-vec2(38.648,9.334));
             float side=min(abs(v.x-6.192),abs(v.y-6.049));
             float q=min(min(abs(length(v)-2.497),side),min(v.y,length(v)-.173));
             float line=1.-smoothstep(.043,.051+fwidth(p.x)*.377,q);
             float speckle=grain(plane*vec2(134.,61.));
             col*=.786+.339*speckle+.061*step(.469,fract(p.x*.416));
             if(p.x<45.493)col=mix(col,vec3(.783,.784,.691),line);
           }else if(kind==28.){
             // A distant tree line under a painted amber sky.
             float ridge=st.y+.131*grain(st*2.151)+.164*grain(st*7.68);
             vec3 haze=mix(vec3(.644,.388,.141),vec3(.151,.284,.304),st.y);
             col=ridge>.696?haze:ridge>.554?vec3(.197,.184,.106):vec3(.073,.092,.049);
             col*=.784+.354*fleck+.074*cos(st.y*53.);
           }else if(kind==29.){
             vec2 net=abs(fract(plane*vec2(11.,12.))-.5);
             if(max(net.x,net.y)<.441)discard;
             col=vec3(.019,.018,.021);
           }else if(kind==25.){
             // Oiled walnut slats and bronze grille panels.
             vec2 light=fract(plane*vec2(22.,24.));
             col*=.583+.417*step(.146,min(light.x,light.y));
           }else if(kind==19.){
             float a=.5+.5*cos(clock*.428+plane.x*.031);
             col=mix(vec3(.01,.294,.458),vec3(.746,.019,.047),smoothstep(.111,.865,a))*1.371;
           }
         }
         gl_FragColor=vec4(clamp(col,vec3(.0),vec3(6.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name=lot.label+' | '+['frontages','shops','throughway','sky lobby','theatre','gallery'][id]+(g?' glass':'')
   m.userData.eastBroadway=id;m.userData.noShadow=id!==0||g
   if(g)m.forceSinglePass=true
   return m
 }
 function panorama(t,points,lo,hi,key,kind=14,bottom=0,top=1){
   const {mesh,B,edge,near}=t
   const L=[0],V=[],I=[],U=[]
   for(let i=1;i<points.length;i++)L.push(L[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
   const length=L[L.length-1],y=(lo+hi)*.5,h=hi-lo
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],a=L[i-1]/length,b=L[i]/length
     const j=V.length/3
     V.push(x,lo,z,X,lo,Z,X,hi,Z,x,hi,z)
     I.push(j,j+1,j+2,j+2,j+3,j)
     U.push(a,bottom,b,bottom,b,top,a,top)
     edge(x,z,X,Z,w=>{
       const small=w<2
       B(0,y,-.264,w+.032,h+.229,.431,jet,7)
       if(near||!small)for(let s of S){
         B(0,y+s*(h*.5+.079),-.159,w+.018,.134,.338,ink,1)
       }
       if(near&&!small){
         const n=ceil(w/2.81)
         for(let j=0;j<n;j++){
           const x=((j+.5)/n-.5)*w
           B(x,y,-.586,.087,h,.237,slate,1)
           B(x,lo-.168,-.423,.742,.091,.367,jet,7)
         }
       }
     })
   }
   mesh(V,I,white,kind,U,key)
 }
 // Simple stroke outlines based on the proportions of the freestanding
 // rooftop letters. Counters are real openings through the metal shells.
 function glyphs(){
   const roundRect=(x,y,w,h)=>Array.from({length:18},(_,j)=>[x+w*sin(j*TAU/18),y+h*cos(j*TAU/18)])
   const A=[[[0,0],[.331,1],[.689,1],[1,0],[.723,0],[.661,.207],[.343,.207],[.277,0]],
     [[.389,.401],[.501,.798],[.618,.401]]]
   return {
     '1':[[[.073,.784],[.441,1],[.708,1],[.708,0],[.397,0],[.397,.723],[.073,.556]]],
     '5':[[[.085,.523],[.159,1],[.931,1],[.931,.786],[.371,.786],[.343,.652],[.691,.654],
       [.861,.581],[.961,.465],[.978,.262],[.867,.087],[.631,.008],[.337,.008],[.116,.083],[.014,.273],
       [.319,.303],[.392,.202],[.562,.192],[.68,.284],[.681,.383],[.589,.471],[.391,.472],[.303,.396],[.056,.447]]],
     '4':[[[.018,.401],[.512,1],[.852,1],[.852,.398],[.996,.398],[.996,.217],[.852,.217],
       [.852,0],[.566,0],[.566,.217],[.018,.217]],[[.292,.398],[.566,.398],[.566,.739]]],
     '0':[roundRect(.5,.5,.477,.501),roundRect(.5,.5,.187,.294)],
     B:[[[.057,1],[.699,1],[.879,.934],[.943,.797],[.919,.667],[.807,.539],[.953,.431],
       [.992,.242],[.894,.067],[.703,0],[.057,0]],
       [[.342,.788],[.562,.788],[.669,.748],[.669,.638],[.569,.597],[.342,.597]],
       [[.342,.399],[.599,.399],[.705,.357],[.699,.237],[.581,.191],[.342,.191]]],
     R:[[[.047,0],[.047,1],[.712,1],[.881,.939],[.963,.82],[.963,.64],[.903,.529],[.768,.45],
       [.843,.372],[.997,0],[.691,0],[.547,.318],[.453,.398],[.341,.398],[.341,0]],
       [[.341,.791],[.586,.791],[.682,.751],[.682,.638],[.581,.59],[.341,.59]]],
     O:[roundRect(.5,.5,.501,.501),roundRect(.5,.5,.222,.282)],
     A,
     D:[[[.046,0],[.046,1],[.609,1],[.787,.962],[.924,.822],[.998,.613],[.998,.392],
       [.931,.187],[.749,.041],[.591,0]],[[.336,.787],[.522,.787],[.679,.708],[.726,.52],
       [.678,.267],[.551,.217],[.336,.217]]],
     W:[[[0,1],[.224,1],[.314,.424],[.403,1],[.599,1],[.687,.424],[.777,1],[1,1],[.822,0],
       [.601,0],[.499,.618],[.397,0],[.178,0]]],
     Y:[[[0,1],[.301,1],[.501,.651],[.699,1],[1,1],[.651,.439],[.651,0],[.349,0],[.349,.439]]],
     '*':[Array.from({length:10},(_,j)=>[.5+(j%2?.209:.502)*sin(j*PI/5),.5+(j%2?.21:.545)*cos(j*PI/5)])]
   }
 }
 const alphabet=glyphs()
 function letter(t,key,x,y,z,w,h,shade=19){
   const {T,join,mesh}=t
   const ns=alphabet[key].map(q=>q.map(([u,v])=>new T.Vector2(x+(u-.5)*w,y+(v-.5)*h)))
   const I=T.ShapeUtils.triangulateShape(ns[0],ns.slice(1)).flat()
   for(let face of [true,false]){
     const V=ns.flat().flatMap(p=>[p.x,p.y,face?z:z-.286])
     mesh(V,I,face?0xd91734:jet,face?shade:7)
   }
   for(let q of ns){
     const a=q.concat(q[0])
     join(a.map(p=>[p.x,p.y,z]),a.map(p=>[p.x,p.y,z-.286]),0x30303c,7)
   }
 }
 function apronLetters(t){
   const {B,G,near}=t
   const seq='*1540BROADWAY*'
   G(-.906,0,-27.186,-H,()=>{
     B(0,19.651,.031,54.679,.184,.543,ink,1)
     B(0,20.021,-.373,54.691,.162,.213,jet,1)
     for(let j=0;j<seq.length;j++){
       const z=j===0?-26.409:j===13?26.361:(j-6.5)*3.812
       const c=seq[j],w=c==='W'?2.586:c==='1'?1.81:c==='*'?2.075:2.123
       const y=c==='*'?20.61:20.723
       letter(t,c,z,y,.219,w,1.969)
       if(near){
         B(z,y-.41,-.479,.079,1.467,.139,ink,1)
         B(z,y-.81,-.268,.749,.152,.51,ink,1)
       }
     }
   })
 }
 // The published office roof, the five narrower survey tiers and the
 // steel spire are independent heights. A projecting turquoise prow folds
 // the west elevation in two, above the giant curving LED backboards.
 const sea=0x396c66,lake=0x324861,wind=0x325059
 const prow=-25.466
 south.distant=k=>{
   k.box(33.327,8.172,-30.179,66.503,20.725,60.408,0x3d424c)
   k.box(37.86,91.841,-23.992,37.26,154.09,33.132,0x345267)
   k.box(45.917,71.398,-41.721,42.945,120.441,23.477,0x537b7b)
   k.box(42.22,171.22,-23.942,28.68,10.587,32.24,0x343c4a)
   k.box(20.088,95.583,prow,8.166,156.303,7.723,0x587771,.78)
   k.rod(15.101,168,prow,15.101,219.51,prow,.981,0x474a50,5)
 }
 function bertelsmann(t){
   const {B,k,G,R,sheet,plate,edge,near}=t
   const dark=0x202833,cold=0x48505a,satin=0x889295
   const start=18.947,main=168.09,setback=131.909
   const trussY=172.671,tip=13.436
   const edgeX=18.472,jamb=19.129
   function backing(){
     B(37.91,93.353,-23.488,36.733,149.609,32.601,dark)
     B(45.903,75.318,-41.779,42.691,112.807,22.926,0x364344)
     B(45.789,71.921,-30.549,42.933,112.956,1.237,0x394346)
     B(42.227,171.644,-23.964,28.452,9.963,32.153,cold)
     for(let s of S){
       const v=prow+s*6.409
       B(23.314,95.353,v-s*.639,9.269,154.651,1.213,0x213040)
     }
     const outline=[[tip,prow],[edgeX,prow-3.924],[edgeX,prow+3.924]]
     plate(outline,trussY,0x55575d,15)
     plate(outline,start-.028,0x39393f,15)
   }
   function module(x,z,X,Z,lo,hi,rows,columns,tone,insets=[]){
     sheet([x,z],[X,Z],lo,hi,tone,-1,null,columns,rows)
     edge(x,z,X,Z,w=>{
       for(let side of S)B(side*(w*.5-.009),(lo+hi)*.5,.046,.111,hi-lo,.193,dark,1)
       B(0,hi+.012,.058,w+.108,.209,.232,cold,1)
       const cadence=(hi-lo)/rows
       for(let u of insets){
         const a=w*u,b=min(2.66,w*.124)
         for(let s of S){
           B(a+s*(b*.5+.482),(lo+hi)*.5,.076,.94,hi-lo,.132,0x233245,7)
           if(near)B(a+s*b*.5,(lo+hi)*.5,.123,.056,hi-lo,.229,dark,1)
         }
         sheet([a-b*.5,.095],[a+b*.5,.095],lo+.193,hi-.159,sea,-1,null,2,rows)
         B(a,(lo+hi)*.5,.121,.084,hi-lo,.174,satin,1)
         for(let level=1;level<rows;level+=3){
           const y=lo+level*cadence
           B(a,y,.167,b+.066,.702,.187,0x161d25,7)
           if(near)B(a,y-.276,.249,b+.017,.067,.224,satin,1)
         }
       }
       if(near){
         const n=round(columns/3)
         for(let i=1;i<n;i++){
           const u=i/n-.5
           if(insets.some(q=>abs(q-u)*w<2.174))continue
           B(w*u,(lo+hi)*.5,.071,.063,hi-lo,.219,0x293139,1)
         }
         for(let j=0;j<rows;j+=4){
           const y=lo+(j+.008)*cadence
           B(0,y,.014,w-.018,.047,.084,0x1d2229,1)
         }
       }
     })
   }
   function west(){
     const a=prow-3.924,b=prow+3.924
     module(jamb,-41.424,jamb,prow-6.415,start,main,39,7,lake,[-.031])
     module(jamb,prow+6.415,jamb,-7.134,start,main,39,8,lake,[.044])
     for(let s of S){
       const u=prow+s*6.414
       sheet([edgeX-.032,u],[jamb+.012,u],start,main,lake,-1,null,1,39)
       B(23.282,(main+trussY)*.5,u,9.617,4.654,.113,dark,1)
     }
     module(edgeX,prow-6.425,edgeX,a,start,trussY,40,2,lake)
     module(edgeX,b,edgeX,prow+6.422,start,trussY,40,2,lake)
     // V-fold. Slim metal covers align with the west-facing truss.
     module(edgeX-.021,a,tip,prow,start,trussY,40,5,sea)
     module(tip,prow,edgeX-.021,b,start,trussY,40,5,sea)
     B(tip-.054,95.826,prow,.116,153.727,.108,satin,1)
     for(let s of S){
       B(edgeX-.141,95.879,prow+s*4.107,.131,153.622,.24,0x18293c,7)
       if(near)for(let i=0;i<9;i++){
         const y=136.698+4.113*i
         B(edgeX-.181,y,prow+s*4.604,.177,.196,.974,steel,1)
       }
     }
   }
   function southWall(){
     module(jamb,-7.134,56.581,-6.718,start,main,39,25,lake,[-.127,.284])
     module(56.581,-6.718,56.599,-29.833,start,main,39,15,lake,[-.107])
     module(56.599,-29.833,56.613,-40.201,setback,main,10,7,lake)
     B(52.341,127.992,-32.228,8.182,7.605,15.887,dark)
     module(56.613,-40.201,28.073,-40.145,setback,main,10,19,lake)
     module(28.073,-40.145,28.063,-41.485,setback,main,10,1,wind)
     module(28.063,-41.485,jamb,-41.424,setback,main,10,6,lake)
   }
   function northWing(){
     // The lower green-glass 46th Street block has broader horizontal
     // stripes and sits just behind a service floor at the street.
     module(67.521,-29.789,67.521,-53.299,start,setback,29,16,sea)
     module(67.521,-53.299,24.337,-53.797,start,setback,29,30,sea)
     module(24.337,-53.797,24.347,-41.497,start,setback,29,9,sea)
     module(24.347,-41.497,jamb,-41.424,start,setback,29,4,lake)
     module(56.59,-29.789,67.521,-29.789,start,setback,29,8,sea)
     if(near)for(let j=0;j<29;j++){
       const y=start+(setback-start)*(j+.511)/29
       B(67.557,y,-41.546,.132,.054,23.491,satin,1)
       B(45.961,y,-53.599,43.211,.053,.123,satin,1,-.01155)
     }
     plate([[24.288,-53.812],[67.56,-53.339],[67.56,-29.66],[56.599,-29.66],
       [56.61,-40.181],[28.09,-40.147],[28.067,-41.519],[24.217,-41.499]],setback+.052,0x5e6565,15)
     for(let j=0;j<5;j++){
       const x=30.197+j*7.267
       B(x,132.491,-47.251,5.261,1.049,4.701,satin,15)
       B(x,133.093,-47.26,5.413,.168,4.843,dark,1)
       if(near)for(let s of S){
         R(x+s*1.302,133.152,-47.327,x+s*1.302,133.401,-47.327,1.039,steel,1,12)
         R(x+s*1.302,133.388,-47.327,x+s*1.302,133.441,-47.327,.936,ink,7,12)
       }
     }
   }
   function crown(){
     const top=176.63
     plate([[jamb,-7.185],[56.592,-6.714],[56.611,-40.213],[28.051,-40.112],
       [28.061,-41.41],[jamb,-41.444]],main+.122,0x48505c,15)
     B(22.389,169.948,prow,6.191,5.335,12.674,dark,1)
     B(23.301,172.491,prow,9.471,.316,12.944,slate,15)
     const rect=square(27.947,-40.22,56.614,-7.79)
     for(let j=0;j<4;j++){
       const [x,z]=rect[j],[X,Z]=rect[(j+1)%4]
       edge(x,z,X,Z,w=>{
         B(0,(top+main)*.5,.017,w,.01+top-main,.221,cold,17)
         B(0,top,.13,w+.029,.356,.346,steel,1)
         for(let i=-1;i<=1;i++){
           const x=i*w*.29
           B(x,172.911,.132,w*.235,5.931,.114,0x171d28,16)
           if(near)B(x-w*.131,172.711,.159,.074,7.417,.382,steel,1)
         }
       })
     }
     plate(rect,top-.031,0x565c63,15)
     B(42.392,177.207,-24.078,23.683,1.397,25.764,steel,16)
     B(42.399,177.999,-24.093,23.809,.19,25.856,slate,15)
     for(let j=0;j<4;j++)for(let i of S){
       const x=34.471+5.35*j,z=-24.119+6.227*i
       R(x,178.013,z,x,178.709,z,2.12,steel,1,near?16:8)
       R(x,178.693,z,x,178.841,z,1.947,ink,7,near?16:8)
     }
   }
   function spire(){
     const front=13.072,back=19.773,y0=trussY
     const corners=[[front,prow,219.573],[back,prow+4.311,208.668],[back,prow-4.311,208.671]]
     const N=9
     const P=(i,n)=>{
       const [x,z,h]=corners[i%3]
       return [x,y0+(h-y0)*n/N,z]
     }
     for(let j=0;j<3;j++){
       R(...P(j,0),...P(j,N),j===0?.214:.169,0x53575d,1,7)
       for(let i=0;i<=N;i++){
         const p=P(j,i),q=P(j+1,i)
         R(...p,...q,.129,0x484b52,1,6)
         if(i===N)continue
         if(i%2)R(...P(j,i+1),...q,.117,0x60666f,1,6)
         else R(...p,...P(j+1,i+1),.117,0x626870,1,6)
         if(near){
           const x=(p[0]+q[0])*.5,z=(p[2]+q[2])*.5
           R(x,(p[1]+q[1])*.5,z,x,(P(j,i+1)[1]+P(j+1,i+1)[1])*.5,z,.049,0x8a8f9b,1,5)
           R(p[0],p[1]+.744,p[2],q[0],q[1]+.744,q[2],.037,steel,1,5)
         }
       }
     }
     R(front,218.833,prow,front,223.048,prow,.09,steel,1,7)
     R(front,222.941,prow,front,223.127,prow,.119,0xfc2726,2,7)
     for(let z of [prow+4.104,prow-4.104])for(let j=0;j<3;j++){
       const y=174.011+2.397*j
       B(24.119,y,z,8.923,.243,.573,cold,1)
       if(near)R(19.823,y,z,28.438,y+2.163,z,.083,steel,1,6)
     }
   }
   k.phases(backing,west,southWall,northWing,crown,spire)
 }
 function podium(t){
   const {k,G,B,R,O,P,edge,image,near,sheet,plate,trim}=t
   const graphite=0x32343b,aluminum=0x727b81
   function block(){
     // A solid upper podium passes over the arcade. Western rear
     // demising walls follow the different depths of the street shops.
     B(18.136,13.623,-27.261,36.103,10.754,54.426,0x2b2c35,16)
     B(46.304,13.483,-33.912,20.476,10.991,53.174,0x42424a,15)
     B(61.975,8.812,-45.131,10.882,20.129,30.549,0x495054,15)
     B(46.189,17.811,-3.633,20.531,2.483,7.371,steel,1)
     B(48.741,3.346,-26.018,15.312,9.658,7.419,ink,15)
     B(46.332,3.247,-45.098,20.128,9.666,30.331,0x453e3c,15)
     B(51.919,2.884,-14.741,9.056,10.467,15.31,0x544b44,15)
     B(22.78,3.368,-10.042,17.398,9.836,3.471,0x453e3c,15)
     for(let o of south.shops){
       if(o.key==='camera')continue
       const right=o.z< -11.761?31.549:13.831
       if(right-o.depth>.056)B((right+o.depth)*.5,3.247,o.z,right-o.depth,9.895,o.w-.018,0x353234,15)
     }
     // A machine floor, ballast and duct runs are exposed behind the
     // steelwork when viewed looking down from the hotel opposite.
     const deck=[[.039,-54.519],[31.608,-54.519],[31.608,-60.448],[67.472,-60.448],
       [67.472,-29.861],[56.512,-29.861],[56.512,-.033],[.039,-.033]]
     plate(deck,19.081,0x4e4d53,15)
     for(let i=0;i<deck.length;i++){
       const a=deck[i],b=deck[(i+1)%deck.length]
       edge(...a,...b,w=>B(0,19.293,0,w,.377,.167,aluminum,1))
     }
     for(let [x,z,n] of [[42.441,-57.303,5],[6.423,-45.311,2],[28.533,-3.151,4]]){
       for(let j=0;j<n;j++){
         const u=x+j*4.071
         B(u,19.787,z,3.371,1.498,3.049,aluminum,16)
         B(u,20.578,z,3.452,.126,3.176,graphite,1)
         if(near)R(u,20.533,z,u,20.706,z,1.113,ink,7,10)
       }
     }
     for(let s of S)B(12.116+s*.411,19.43,-19.917,.658,.643,25.059,steel,1)
   }
   function ribbon(){
     const west=-1.244,z0=-54.688,z1=.739
     panorama(t,[[west,z0],[west,z1]],8.227,19.42,'ribbon',12)
     panorama(t,[[west+.074,.807],[14.537,.807]],8.234,19.403,'scent')
     G(west,0,z0,-H,()=>{
       B(.252,13.792,-.691,.247,11.645,1.349,jet,1)
       B(.013,12.47,-.779,.473,14.502,.661,0x1d1b22,1)
     })
     B(-.997,13.814,.563,.521,11.456,.469,jet,1)
     B(-.372,8.042,-26.966,1.807,.269,55.316,0x27262e,7)
     B(-.739,7.887,-26.984,.143,.069,55.161,steel,1)
     B(6.614,8.061,.258,15.973,.23,1.124,jet,7)
     if(near){
       for(let j=0;j<34;j++){
         const z=-53.958+j*1.618
         B(-.73,7.864,z,.223,.121,.281,ink,1)
         B(-.73,7.812,z,.187,.069,.218,ice,2)
       }
       for(let i=0;i<8;i++)B(1.119+i*1.738,7.881,.32,.171,.178,.198,ice,2)
     }
     // The two freestanding boards north and south of the prow leave
     // a clear view of the centre of the folded facade.
     const panels=[
       [[1.206,-52.216],[1.206,-28.133],22.007,35.491,'dusk'],
       [[2.846,-19.813],[2.846,-3.154],22.759,39.12,'sound']
     ]
     for(let i=0;i<2;i++){
       const [p,q,y,Y,key]=panels[i],x=p[0]
       const contour=i?[[p[0],p[1]],[x,q[1]-.981],[x+.135,q[1]-.447],[x+.461,q[1]-.139],
         [x+1.049,q[1]],[x+2.133,q[1]]]:[p,q]
       panorama(t,contour,y,Y,key)
       const n=i?5:7
       for(let j=0;j<n;j++){
         const z=p[1]+(j+.5)*(q[1]-p[1])/n
         B(x+.869,(19.17+Y)*.5,z,.367,Y-19.133,.31,graphite,1)
         B(x+6.509,19.73,z,.321,1.191,.457,ink,1)
         R(x+.82,Y-1.096,z,x+6.498,19.684,z,.118,ink,1,5)
         if(near){
           R(x+.805,y+1.519,z,x+6.571,19.661,z,.076,slate,1,5)
           for(let l=y+1;l<Y;l+=3.607)B(x+.722,l,z,.231,.181,(q[1]-p[1])/n+.049,ink,1)
         }
       }
       for(let v of [p[1]+.161,q[1]-.178])B(x+.611,(Y+y)*.5,v,.118,Y-y+.494,.123,jet,1)
       if(i)B(x+.558,Y+.552,(p[1]+q[1])*.5,.167,.118,16.708,jet,1)
     }
   }
   function cameras(){
     B(15.701,9.639,-58.291,31.387,3.281,7.408,0x594537,15)
     B(7.718,13.52,-58.341,15.372,4.658,7.273,0x514033,15)
     B(7.718,15.981,-58.346,15.594,.226,7.402,0x37302e,1)
     B(23.512,11.316,-58.25,15.901,.198,7.411,0x534b44,15)
     B(20.811,3.698,-58.634,21.283,8.699,6.772,0x48464a,15)
     panorama(t,[[-.747,-62.471],[-.747,-54.896]],8.216,17.684,'iris',14)
     panorama(t,[[18.827,-62.545],[-.731,-62.545]],6.194,15.872,'museum',14)
     B(-.13,13.091,-58.602,.457,9.952,7.478,jet,7)
     B(.053,8.087,-58.379,1.391,.181,7.674,jet,7)
     G(15.682,0,-62.068,PI,()=>{
       for(let i=0;i<7;i++){
         const x=(i-3)*4.428
         B(x,2.887,.059,4.399,6.083,.176,0x5b4e45,15)
         B(x,2.382,.171,4.109,4.746,.138,0x24222c,7)
         image(i%3?'iris':'popAd',x,2.438,.257,3.631,3.872,0,10)
         B(x,2.381,.307,3.849,4.077,.024,pane,9)
         trim(x,2.381,.32,4.034,4.384,0x463838,1,.086,.138)
         B(x,5.321,.261,4.431,.941,.276,i<3?jet:0xa51524,7)
         image(i%2?'cameraB':'cameraA',x,5.333,.418,4.132,.683)
         if(near){
           B(x,2.396,.367,.068,4.246,.089,0x1c1e1d,1)
           B(x,4.606,.441,4.144,.061,.069,pearl,2)
         }
         if(i<3){
           B(x,8.592,.209,4.319,4.732,.213,0x7f6b57,15)
           for(let d of S){
             B(x+d*.84,8.187,.314,1.177,2.836,.103,0x332c2d,7)
             B(x+d*.84,8.179,.374,1.054,2.697,.038,0x536473,16)
             B(x+d*.84,6.873,.418,1.236,.128,.279,0x968875,15)
           }
         }
       }
     })
     for(let i=0;i<5;i++){
       const x=1.41+3.091*i
       B(x,16.37,-59.446,.163,1.541,.147,slate,1)
       if(near)R(x,15.993,-56.919,x,16.978,-59.374,.052,steel,1,5)
     }
   }
   function service(){
     // The podium retreats just north of the camera shop. The opening
     // at x=34 remains uncluttered for the public through-block walk.
     G(52.059,0,-60.493,PI,()=>{
       B(0,13.539,.046,30.841,10.711,.15,graphite,16)
       sheet([-15.172,.157],[15.234,.157],9.873,16.864,sea,-1,null,13,2)
       B(0,17.461,.237,30.818,.146,.31,steel,1)
       for(let j=-2;j<=2;j++){
         const u=j*6.081
         B(u,4.048,.148,6.063,8.299,.281,0x766f61,15)
         B(u,3.318,.354,5.392,6.641,.241,jet,7)
         B(u,3.176,.49,5.251,6.313,.084,0x75706e,16)
         B(u,6.824,.462,5.049,.662,.328,graphite,1)
         image(j?'f1540':'elevators',u,6.851,.648,2.713,.468)
         if(near){
           B(u,6.451,.626,4.676,.117,.159,ice,2)
           for(let s of S){
             R(u+s*2.453,.033,1.024,u+s*2.453,1.104,1.024,.102,0xb68742,1,7)
             B(u+s*2.466,3.201,.528,.077,6.116,.131,ink,1)
           }
         }
       }
     })
     G(22.7,0,.102,0,()=>{
       B(-.014,13.694,0,16.251,10.821,.412,0x42414a,16)
       panorama(t,[[-7.926,.322],[7.731,.322]],8.384,18.647,'metro')
     })
     B(31.034,3.976,.097,1.229,8.47,.726,slate,17)
     B(31.345,12.63,.097,.528,10.146,.721,steel,1)
     edge(...shopEnd,...shopCorner,w=>{
       B(0,3.458,.062,w,7.978,.178,0x353544,7)
       B(0,7.229,.136,w,.993,.287,0xc31728,1)
       image('pop',0,7.241,.289,6.961,.963)
       for(let i=-1;i<=1;i++){
         const x=i*4.264
         image(i?'popAd':'museum',x,3.592,.179,3.984,5.751,0,10)
         trim(x,3.593,.18,4.101,5.945,0x393443,1,.096,.161)
         B(x,3.581,.357,4.136,6.217,.022,pane,9)
       }
     })
     B(13.823,3.946,.141,1.291,8.607,.341,ink,7)
   }
   const shopEnd=[.143,.035],shopCorner=[13.092,.035]
   k.phases(block,ribbon,function title(){apronLetters(t)},cameras,service)
 }
 // A common framing kit, with a separate floor plan, merchandise and
 // lighting palette in each open shop. No characters or ad photographs
 // are sampled. The toy displays use only shapes and coloured boxes.
 const shopStyle={
   mac:[0x241c27,0xa32146,0x100f14,0x403941,'macAd'],
   disney:[0x564374,0xe12b36,0x2d2446,0x927758,'disneyAd'],
   market:[0xdebfa1,0xb17335,0x392c24,0xb89b78,'dusk'],
   polo:[0xdbc09c,0x102443,0x73492c,0xac7945,'poloAd'],
   pop:[0xf4eadb,0xde1a35,0x2c2733,0xc3beb8,'popAd'],
   shades:[0x3e3732,0x5f3024,0x242326,0x926c54,'scent'],
   camera:[0x4b4b53,0xc21121,0x262527,0x746657,'iris'],
   souvenir:[0x5b5149,0xa9312f,0x16161c,0x878483,'dusk'],
   trading:[0xdbc9a1,0x633732,0x332a2c,0x9e7553,'alloy'],
   gifts:[0x56443b,0x993835,0x322522,0xb09162,'dusk']
 }
 // These garments have individual seams, collars and curved sleeves.
 // Queue small runs in rack order so a full rail, including its cold
 // geometry setup, cannot monopolize a single frame on a walk-in.
 function hang(k,n,draw){
   for(let start=0;start<n;start+=3)k.phases(function garments(){
     for(let i=start;i<min(start+3,n);i++)draw(i)
   })
 }
 function showroom(t,e,o){
   const {k,B,G,R,P,O,trim,image,near}=t
   const {key,w,depth:d,door:D}=o
   const [wall,tone,caseColor,floorColor,ad]=shopStyle[key]
   const cold=key==='mac'||key==='camera'||key==='pop',light=cold?ice:pearl
   const timber=key==='polo'||key==='market'||key==='gifts'
   const sideDepth=min(3.873,d*.329)
   function shell(){
     const {B,image,trim}=e
     B(0,-.047,-d*.5,w,.182,d+.051,floorColor,timber?5:4)
     B(0,8.003,-d*.5,w,.171,d+.079,cold?ink:wall)
     B(0,3.946,-d,w,8.026,.174,wall,timber?5:3)
     B(0,.003,.437,w-.032,.058,.912,floorColor,4)
     for(let s of S){
       B(s*(w*.5-.078),3.963,-d*.5,.154,8.013,d,wall,timber?5:3)
       B(s*(w*.5-.117),3.949,.067,.209,8.105,.319,caseColor,7)
     }
     B(0,4.091,-d+.117,w*.812,5.755,.143,caseColor,7)
     image(key==='camera'?'sound':ad,0,4.297,-d+.204,w*.772,4.907,0,14)
     trim(0,4.238,-d+.193,w*.783,5.154,brass,1,.063,.117)
     if(key!=='polo')image(key==='camera'?'cameraB':key,0,1.094,-d+.243,min(w*.578,5.614),.724)
     for(let side of S){
       const span=.5*(w-D)-.226,u=side*(D*.5+span*.5)
       if(span<.251)continue
       const n=ceil(span/1.701)
       B(u,1.851,.047,span,3.611,.041,pane,9)
       B(u,.186,.062,span,.221,.176,caseColor,1)
       for(let j=0;j<=n;j++){
         const x=side*(D*.5+span*j/n)
         B(x,1.776,.076,j===0?.117:.073,3.549,.154,caseColor,1)
       }
       if(near){
         const x=side*(D*.5-.083)
         B(x,1.764,-.685,.058,3.38,1.419,pane,9)
         B(x,1.751,-1.353,.084,3.413,.092,steel,1)
         B(x-side*.053,1.433,-1.183,.051,.967,.043,steel,1)
         for(let h of [.169,3.356])B(x,h,-.677,.086,.107,1.425,caseColor,1)
       }
     }
     B(0,3.571,.031,w-.224,.196,.138,caseColor,7)
     B(0,5.853,.019,w-.426,4.36,.059,pane,9)
     const n=ceil(w/1.966)
     for(let i=1;i<n;i++)B((i/n-.5)*w,5.764,.079,.071,4.697,.153,caseColor,1)
     B(0,7.953,.079,w-.043,.193,.273,caseColor,1)
     if(key==='market'){
       // Retain the double-height glass and broad stainless reveal of
       // the former flagship. The display merchandise is illustrative.
       B(0,6.34,.241,w-.889,2.866,.233,0x8c7664,7)
       image('market',0,6.337,.38,w-.971,2.712)
       B(0,4.497,.661,w-.777,.596,1.464,steel,1)
       B(0,4.163,1.297,w-.851,.088,.174,light,2)
       for(let i=-4;i<=4;i++)B(i*1.586,4.099,.906,.202,.089,.224,pearl,2)
     }else if(key==='disney'){
       B(0,6.079,-.891,w-.488,3.717,.334,0x291939,7)
       for(let i=-4;i<=4;i++){
         B(i*1.469,6.081,.421,.068,3.701,.079,steel,1)
         if(near)B(i*1.464,4.987,.516,.132,.137,.053,white,2)
       }
       image(key,0,6.119,.643,8.536,2.491,0,20)
       for(let i of S)image(ad,i*5.347,6.124,.486,1.792,3.073)
     }else if(key==='mac'){
       // The slender cosmetics blade extends along the top lightbox.
       for(let s of S){
         B(s*(w*.5-.356),4.025,.302,.491,7.828,.537,0x7d2140,7)
         B(s*(w*.5-.354),3.981,.587,.352,7.646,.046,0xf792b6,2)
       }
       B(0,7.374,.303,w-.859,1.226,.664,0x201623,7)
       image(key,0,7.343,.658,w-1.61,.849)
       image(ad,-.007,5.161,.183,w-1.14,2.751,0,14)
       G(-w*.5+.109,0,1.471,-H,()=>{
         B(0,13.291,.039,1.876,12.581,.306,jet,7)
         for(let i=0;i<3;i++)for(let d of S)image('mac',0,9.434+i*3.916,d*.219,3.419,1.131,
           d>0?0:PI,11,0,-H)
       })
     }else if(key==='pop'){
       B(0,4.446,.234,w-.167,1.878,.397,0xb82032,7)
       image(key,-.011,4.476,.436,w*.675,1.524)
       B(0,7.812,.152,w-.421,.241,.248,tone,1)
       if(near)for(let j=-4;j<=4;j++){
         B(1.14*j,6.456,-.197,.916,1.681,.776,j%2?0xffd388:0xef7074,7)
         image(ad,1.142*j,6.414,.201,.827,1.359,0,10)
       }
     }else if(key==='camera'){
       B(0,4.171,.209,w-.094,1.386,.477,0xa41720,7)
       image(key,0,4.221,.466,w-.297,.932)
       B(0,6.486,.076,w-.152,3.106,.236,0x252832,7)
       for(let i=-1;i<=1;i++)image(['alloy','sound','museum'][i+1],w*.317*i,6.42,.22,w*.307,2.752,0,10)
     }else{
       B(0,4.371,.258,w-.122,1.527,.513,caseColor,1)
       image(key,0,4.362,.531,min(w-.311,11.761),1.426)
       B(0,3.576,.419,w-.063,.053,.17,light,2)
       if(near)for(let s of S){
         B(s*(w*.5-.207),5.577,.194,.257,4.933,.397,tone,1)
         B(s*(w*.5-.204),5.792,.396,.057,4.499,.041,light,2)
       }
     }
   }
   function millwork(){
     const rows=w<6?1:3
     for(let j=0;j<rows;j++){
       const x=rows===1?0:(j-1)*w*.331
       B(x,7.828,-d*.488,.097,.228,d*.913,caseColor,7)
       for(let z=-.947;z> -d+.329;z-=1.741){
         B(x,7.648,z,.192,.232,.236,jet,1)
         B(x,7.503,z,.144,.065,.174,light,2)
       }
     }
     for(let side of S)k.phases(function shopWall(){
       G(side*(w*.5-.219),0,-d*.507,-side*H,()=>{
         B(0,2.348,.118,d-.762,4.652,.148,caseColor,timber?5:7)
         B(0,4.584,.241,d-.834,.139,.316,tone,1)
         B(0,4.516,.377,d-.957,.057,.119,light,2)
         const span=(d-.963)*.5
         for(let j of S)k.phases(function shelves(){
           const x=span*j*.5
           if(j===1&&!(timber&&side>0)){
             image(ad,x,2.337,.203,span-.218,3.832)
             trim(x,2.34,.203,span-.124,3.974,silver,1,.053,.096)
             return
           }
           B(x,2.367,.231,span-.236,3.826,.125,timber?0xc18d6a:wall,timber?5:0)
           for(let i=0;i<4;i++){
             const y=.484+.623*i
             B(x,y,.36,span-.229,.083,.451,ivory,4)
             B(x,y+.056,.576,span-.232,.043,.041,light,2)
             const shirts=key==='polo'||key==='market'
             if(shirts&&i===3){
               const n=floor((span-.364)/.893)
               B(x,3.368,.344,span-.512,.029,.041,brass,1)
               hang(k,n,u=>shirt(t,x+.878*(u-(n-1)*.5),2.946,.377,u+(key==='market'?6:3),0,false))
               continue
             }
             const n=clamp(floor(span/.515),4,12)
             for(let u=0;u<n;u++){
               const xx=x+((u+.5)/n-.5)*(span-.502),m=abs(7*u+3*i)
               const c=palette[m%8]
               const stacked=shirts
               B(xx,y+(stacked?.157:.224),.389,min(.389,(span-.524)/n-.037),stacked?.237:.374,.25,c,stacked?6:7)
               if(u%2===0)B(xx,y+.216,.521,.144,.069,.037,white,7)
             }
           }
           k.phases(function priceCard(){image(key,x,3.871,.299,min(4.271,span-.714),.649)})
         })
       })
     })
   }
   function goods(p){
     const {x,z,w,d}=p
     G(x,0,z,0,()=>{
       B(0,.174,0,w-.136,.273,d-.235,caseColor,7)
       B(0,.553,0,w,.594,d,timber?wood:wall,timber?5:7)
       B(0,.836,0,w+.046,.078,d+.061,ivory,4)
       for(let s of S){
         if(!timber&&key!=='pop')image(key,0,.544,s*(d*.5+.019),min(1.836,w*.867),.324,s>0?0:PI)
         B(s*(w*.5-.037),.768,0,.099,.04,d-.023,tone,2)
       }
       const n=w<1.56?2:3
       if(key==='camera'){
         B(0,1.209,0,w-.009,.694,d-.013,pane,9)
         for(let s of S){
           B(s*(w*.5-.051),1.548,0,.052,.043,d-.021,silver,1)
           B(0,1.547,s*(d*.5-.046),w-.078,.052,.047,silver,1)
         }
         for(let j=-1;j<=1;j++){
           const z=j*d*.294
           B(0,.963,z,.649,.232,.32,jet,7)
           B(0,1.14,z,.497,.207,.287,coal,7)
           R(-p.side*.157,1.042,z,-p.side*.466,1.042,z,.16,ink,7,10)
           R(-p.side*.455,1.042,z,-p.side*.498,1.042,z,.127,0x2e6072,7,10)
         }
       }else if(key==='shades'){
         for(let side of S)for(let j=-1;j<=1;j++){
           G(side*.526,.979,j*.611,side*H,()=>{
             B(0,-.058,0,.552,.113,.227,jet,7)
             for(let a of S){
               O(a*.103,.061,.069,.105,.074,.023,j?ink:bronze,7,0,0,0,6)
               B(a*.19,.081,-.048,.018,.017,.238,steel,1)
             }
             B(0,.073,.059,.113,.019,.027,brass,1)
           })
         }
       }else if(key==='mac'){
         for(let j=-1;j<=1;j++){
           const z=j*.656
           B(0,.916,z,w*.817,.132,.447,jet,7)
           for(let u=-2;u<=2;u++){
             const x=u*.216
             R(x,.946,z,x,1.176,z,.067,ink,7,6)
             R(x,1.164,z,x,1.269,z,.052,palette[(u+2+j+1)%3],7,6)
           }
         }
       }else if(key==='polo'||key==='market'){
         for(let j=-1;j<=1;j++)for(let i=0;i<n;i++){
           const u=(i-(n-1)*.5)*w*.291,v=j*d*.281
           const idx=i+j+3
           const width=min(w*.266,.592)
           B(u,.939,v,width-.011,.128,.493,colors[idx%8],6)
           B(u,1.047,v,width-.023,.081,.505,colors[(idx+1)%8],6)
           folded(t,u,1.088,v,idx+2,width,.511,.029*cos(i+2))
         }
       }else{
         for(let j=-1;j<=1;j++)for(let i=0;i<n;i++){
           const u=(i-(n-1)*.5)*w*.279,v=j*d*.287
           const height=j===0?1.5:1.15
           const width=w*.239
           B(u,height*.5+.437,v,width,height-.873,.495,palette[(i+3*j+5)%8],7)
           image(ad,u,height*.5+.438,v+.254,width*.914,height-.921,0,10)
           B(u,height+.031,v,width+.033,.078,.537,j%2?tone:ivory,1)
         }
       }
     })
   }
   const palette=[0xc61031,0xee5040,0x7b2531,0x243556,0x658093,0xdbc085,0x187979,0xe0c6be]
   if(!near)k.phases(shell)
   else k.phases(shell,millwork,...o.props.map(p=>function fixture(){goods(p)}))
 }
 function connection(t,e){
   const {k,G,B,P,R,image,trim,near}=t
   const x=officeX,z=officeZ,span=arcRight-arcLeft
   const chrome=0x858990,frame=0x37343c,wall=0xc7bca9,glass=0x637582
   function cover(){
     const {B,P,R,image}=e
     // The three silver entrance bays follow the Lyceum cornice.
     for(let [i,u,v] of [[0,31.563,36.192],[1,36.24,47.149],[2,47.173,56.492]]){
       const w=v-u,X=(u+v)*.5
       B(X,-.047,-2.941,w,.182,6.159,0xa19481,4)
       B(X,.006,.548,w,.061,.871,0x8c857e,4)
       B(X,14.856,.549,w+.031,.719,1.464,chrome,1)
       B(X,14.427,1.134,w-.179,.071,.171,ice,2)
       B(X,15.866,-.092,w+.029,1.566,.343,silver,1)
       if(i===1){
         B(X,14.607,-2.438,w-.207,.176,6.312,0x496b80,9)
         for(let s of S){
           B(X+s*4.557,14.29,-2.511,1.713,.283,7.349,steel,1)
           B(X+s*1.749,14.299,-2.511,.213,.287,7.349,steel,1)
         }
         if(near)for(let a=0;a<8;a++){
           const z=.686-a*.916
           B(X,14.399,z,w-.224,.156,.167,0x58606d,1)
           if(a%2===0)for(let d of S)B(X+4.661*d,14.096,z,.161,.064,.177,white,2)
         }
         B(X,10.789,-6.032,w-.134,7.163,.30,0x6d7378,1)
         B(X,12.316,-6.026,w-.317,4.281,.439,0x586472,18)
         for(let a=-3;a<=3;a++)B(X+1.491*a,10.821,-5.742,.038,7.206,.092,steel,1)
         image('n1540',X,8.657,-5.673,4.366,1.251,0,22)
       }else{
         B(X,11.343,-.033,w-.126,6.171,.256,0x7b848a,1)
         B(X,7.87,-2.893,w-.059,.343,6.308,steel,1)
         for(let j=0;j<3;j++){
           const u=X+(j-1)*w*.291
           B(u,11.771,.113,w*.271,3.782,.094,0x303940,16)
           B(u,7.649,-.481,.166,.083,.188,pearl,2)
         }
         if(i===2){
           B(X,3.277,-6.126,w-.177,8.961,.426,0x685e57,15)
           for(let j=-1;j<=1;j++){
             const u=X+j*2.721
             B(u,2.98,-5.876,2.649,6.13,.231,ink,1)
             B(u,2.638,-5.745,2.542,5.241,.119,0x6d7480,18)
             B(u,4.867,-5.651,2.573,.137,.082,steel,1)
             if(near)B(u-.217,1.58,-5.642,.076,1.277,.078,silver,1)
           }
           B(X,6.738,-5.886,w-.51,1.366,.302,steel,1)
           image('f1540',X,6.656,-5.701,5.819,.817)
         }
       }
     }
     for(let q of [31.606,36.216,47.19,56.433]){
       B(q,7.234,-2.747,.402,14.753,6.109,chrome,1)
       B(q,7.221,.182,.449,14.695,.367,steel,1)
       if(q>34&&q<49){
         B(q,6.411,.292,.603,6.216,.207,0x5c6169,7)
         image('n1540',q,6.746,.437,3.776,.596,0,21,0,-H)
         if(near){
           R(q,7.915,.357,q,8.166,2.218,.039,silver,1,6)
           R(q,11.152,.357,q,11.399,2.267,.04,silver,1,6)
           P(q,9.648,1.361,1.613,3.201,0x343442,6,H,0,.136)
           image('street',q+.031,9.671,1.363,2.826,.566,H,11,0,-H+.136)
           image('street',q-.032,9.671,1.362,2.827,.566,-H,11,0,-H-.136)
         }
       }
       if(near)for(let j=0;j<7;j++)B(q,1.981+j*1.801,.367,.438,.016,.061,0x38383b,1)
     }
     for(let X of [36.452,46.923]){
       B(X,11.441,-2.881,.193,5.728,5.515,0x355065,18)
       if(near){
         for(let j=-2;j<=2;j++)B(X,11.373,-2.94+1.038*j,.277,5.59,.073,jet,1)
         B(X,10.498,-2.912,.294,.098,5.616,jet,1)
       }
     }
   }
   function gate(t,xx,zz,angle,width,opening,label,tidy){
     const {B,G,image,near}=t
     G(xx,0,zz,angle,()=>{
       const bay=(width-opening)*.5
       for(let d of S){
         const u=d*(opening+bay)*.5
         B(u,1.963,0,bay-.027,3.904,.04,glass,9)
         B(d*opening*.5,1.992,0,.106,3.971,.19,frame,1)
         B(d*(width*.5-.096),1.98,.018,.112,3.988,.228,frame,1)
         B(u,.183,0,bay,.232,.177,frame,1)
         if(near){
           B(d*(opening*.5-.042),1.836,-.641,.042,3.581,1.463,pane,9)
           B(d*(opening*.5-.044),1.843,-1.349,.073,3.496,.097,frame,1)
           B(d*(opening*.5-.083),1.436,-1.072,.043,1.151,.08,steel,1)
           B(u,1.029,.039,bay-.071,.087,.046,silver,1)
         }
       }
       B(0,3.842,0,width,.179,.248,frame,1)
       B(0,5.741,0,width-.103,3.737,.042,glass,9)
       B(0,6.963,0,width,.133,.15,frame,1)
       const count=max(2,ceil(width/1.841))
       for(let j=0;j<=count;j++)B(width*(j/count-.5),5.828,0,.101,3.976,.18,steel,1)
       B(0,4.291,.124,3.826,.671,.224,tidy?chrome:frame,1)
       image(label,0,4.297,.261,3.669,.542)
       B(0,.059,-.151,opening+.141,.027,2.621,tidy?0x664e3b:0x383335,6)
     })
   }
   function walls(){
     // Bright case lighting along the west wall and direct sightline to
     // the next street. No landing doors obstruct the public passage.
     B(arcX,-.048,-33.182,span-.036,.184,54.632,0xb5a58b,4)
     B(arcX,-.066,-60.871,span-.02,.184,1.364,0x9b9085,4)
     B(arcX,7.812,-33.028,span,.216,54.697,0xc2b6a6,3)
     for(let [u,a,b] of [[arcLeft,-60.53,-5.847],[arcRight,-60.493,-12.692],[arcRight,-9.002,-5.919]]){
       const z=(a+b)*.5
       B(u,3.844,z,.193,7.836,b-a,wall,15)
       B(u,.252,z,.273,.419,b-a-.023,0x827663,4)
       B(u,6.471,z,.292,.821,b-a-.019,0x655d55,5)
       B(u,5.983,z,.267,.078,b-a-.039,pearl,2)
     }
     gate(e,arcX,-56.191,PI,span,3.281,'arcS')
     gate(e,arcX,officeZ,0,span,3.291,'arcN')
     B(arcRight,5.702,-10.847,.197,4.214,3.791,wall,3)
     B(arcRight,3.588,-10.838,.229,.236,3.736,steel,1)
     for(let s of S){
       image(s<0?'f1540':'elevators',arcRight+s*.121,4.139,-10.847,3.265,.629,H*s)
       B(arcRight,1.856,-10.836+s*1.763,.236,3.681,.119,steel,1)
     }
     for(let j=-5;j<=5;j++){
       const z=-32.463+j*4.111
       G(arcLeft,0,z,H,()=>{
         B(0,2.842,.14,3.826,5.008,.233,0x363138,7)
         image(['disneyAd','dusk','scent','poloAd','f1540','popAd','sound','museum','iris','alloy','macAd'][j+5],
           0,2.832,.281,3.487,j===-1?1.091:4.541,0,11)
         B(0,2.859,.346,3.692,4.81,.029,pane,9)
         if(near){
           trim(0,2.852,.341,3.787,4.939,steel,1,.078,.141)
           B(0,5.147,.402,3.671,.061,.078,lightStrip,2)
         }
       })
       B(arcX,7.591,z,span-.441,.226,3.875,0x7c654a,5)
       B(arcX,7.473,z,span-.682,.098,3.786,pearl,2)
       B(arcX,7.399,z,span-.932,.14,3.577,0xc8c0b1,3)
       if(near)for(let j of S){
         R(arcX+j*.959,7.25,z,arcX+j*.959,7.481,z,.159,bronze,1,8)
         R(arcX+j*.959,7.221,z,arcX+j*.959,7.266,z,.112,ice,2,8)
       }
     }
   }
   const lightStrip=0xfff1c8
   function reception(){
     gate(e,x,z,0,10.347,3.794,'f1540',true)
     B(x,-.067,-14.691,10.816,.222,17.45,0xc5b59f,4)
     B(x,7.822,-14.614,10.804,.179,17.733,0xded5c4,4)
     B(47.098,3.853,-14.141,.247,7.866,16.687,0xcfc7ba,3)
     B(39.691,3.921,-17.607,7.233,7.938,.926,wall,3)
     B(40.182,3.697,-17.064,5.976,3.411,.347,0x9aa5b3,8)
     image('n1540',39.774,3.908,-16.807,4.348,2.406,0,22)
     image('n1540',39.731,3.944,-16.781,4.348,2.406,0,21)
     image('street',40.993,2.643,-16.788,3.389,.514,0,21)
     if(near){
       for(let j=-5;j<=5;j++)B(40.187+j*.589,3.695,-16.842,.016,3.37,.04,0x76756a,1)
       for(let j=-2;j<=2;j++)B(40.177,3.747+j*.593,-16.841,5.949,.019,.037,steel,1)
     }
     B(40.363,.648,-15.861,5.21,1.247,1.072,0x242126,7)
     B(40.363,1.304,-15.854,5.316,.112,1.116,0x393138,4)
     B(40.363,.163,-15.283,5.198,.141,.068,bronze,1)
     if(near)for(let s of S){
       const x=40.336+1.216*s
       B(x,1.453,-15.845,.373,.231,.119,jet,7)
       B(x,1.661,-15.825,.685,.434,.052,jet,7,0,.129)
       B(x,1.651,-15.789,.054,.036,.018,steel,1)
     }
     for(let j=-3;j<=3;j++){
       const z=-11.52+j*1.811
       B(x,.053,z,10.594,.016,.072,0x392e2c,7)
       B(x,7.612,z,10.559,.311,.137,brass,1)
       B(x,7.46,z,10.438,.053,.096,lightStrip,2)
     }
     for(let j=-2;j<=2;j++){
       const u=x+j*1.958
       B(u,.063,-11.543,.079,.01,10.92,0x372c2b,7)
       B(u,7.627,-11.521,.131,.289,10.947,brass,1)
       B(u,7.448,-11.528,.077,.039,10.934,lightStrip,2)
     }
   }
   function sculpture(){
     // Glass bead wall. The hanging strands have individual wave
     // profiles, a warm enamel centre and a cool ceramic outside edge.
     G(46.941,0,-12.911,-H,()=>{
       B(0,2.612,.011,5.347,4.794,.105,0xafa89c,3)
       B(0,5.125,.154,4.63,.117,.337,0x8d8477,1)
       B(0,5.071,.321,4.524,.067,.097,pearl,2)
       B(0,4.288,.099,3.429,.093,.139,bronze,1)
       const palette=[0x17399c,0x225eec,0x1394bd,0xe4722d,0x963623,0xbee8e5,0x193168,0x232035]
       const per=near?27:7
       for(let start=0;start<31;start+=6)k.phases(function beads(){
         for(let i=start;i<min(start+6,31);i++){
           const x=(i-15)*.104,h=3.649+.174*sin(i*.453)+.369*i/31
           const m=floor(i/4)
           R(x,h,.276,x,4.307,.161,.011,brass,1,4)
           for(let j=0;j<per;j++){
             const q=j/(per-1),y=h-(h-1.136+.141*cos(i*.733))*q
             const u=x+.142*sin(q*TAU+i*.331),v=.232+.067*cos(23.411*q+i*.491)
             const c=palette[(m+(cos(i*1.971+j*.937)>.761?1:0))%8]
             B(u,y,v,.087,(h-1.157)/per+.009,.113,c,7,.462*cos(j*2.7),.142*sin(q*18.),.181*cos(i+q*.8))
           }
         }
       })
     })
   }
   function elevators(){
     for(let k=0;k<4;k++){
       const z=-16.482-1.619*k
       B(46.936,2.698,z,.075,2.888,.067,ice,2)
       if(k>0)B(45.912,4.102,z,2.071,.111,.064,ice,2)
     }
     B(45.097,5.873,-18.211,3.633,3.814,.227,wall,3)
     B(45.098,2.351,-22.216,4.042,4.695,.18,0x8d7352,15)
     B(45.038,3.122,-18.324,3.456,.551,.284,ink,7)
     image('elevators',45.089,3.122,-18.167,3.287,.384)
     B(45.079,4.203,-19.881,3.823,.174,5.311,wall,15)
     B(43.314,2.111,-20.038,.127,4.216,4.448,0x978b79,3)
     for(let s of S){
       B(45.082+s*1.071,.614,-18.146,.231,1.181,1.351,chrome,1)
       B(45.081+s*1.071,1.192,-18.139,.236,.104,1.28,ink,7)
       B(45.078+s*1.067,1.248,-17.714,.15,.013,.207,0x84fcd3,2)
       B(45.085+s*.721,1.438,-22.088,1.377,2.881,.201,steel,1)
       B(45.083+s*.701,1.442,-21.974,1.071,2.714,.063,0x687277,1)
       B(45.087+s*1.34,3.494,-20.113,.071,.041,4.234,ice,2)
     }
   }
   k.phases(cover,walls)
   if(near)k.phases(reception,sculpture,elevators)
 }
 // North of 46th the historic Embassy and Miller interiors are offset
 // by half a block. Align the store and office stairs to their thresholds.
 const skyDeck=16.318,balcony=6.229,nX=57.312,nZ=14.644
 const runStart=5.498,runEnd=16.904,runZ=20.218,runWidth=2.121,risers=36
 const giftX=22.585,frontZ=24.217
 const centerZ=9.334,sales=1.016,stepsStart=45.119,stepsEnd=47.586
 const slope=x=>pavement+(sales-pavement)*clamp((x-21.443)/7.226)
 const bleachers=x=>sales-(sales-pavement)*clamp((x-stepsStart)/(stepsEnd-stepsStart))
 const stair=x=>pavement+(balcony-pavement)*clamp((x-runStart)/(runEnd-runStart))
 const kits=[],tees=[],desks=[]
 const stall=(list,x,z,w,d,n=0,angle=0)=>list.push({x,z,w,d,n,angle})
 const hit=(list,x,z)=>list.some(o=>near(x,z,o.x,o.z,o.w*.5+.244,o.d*.5+.244))
 // Shirt rails leave the touch lines and centre stripe free for walking.
 for(let s of S){
   for(let i=0;i<3;i++)stall(kits,32.979,centerZ+s*(1.547+1.672*i),2.378,.716,i)
   for(let i=0;i<3;i++){
     const a=(i-1)*.576
     stall(kits,38.648+sin(a)*3.021,centerZ+s*cos(a)*3.021,1.681,1.016,i+3,s*a)
   }
   stall(kits,42.643,centerZ+3.179*s,.874,3.449,6,H)
   for(let i=0;i<3;i++)stall(tees,5.843+i*5.589,24.778+s*2.273,3.428,1.324,3+i+s)
   stall(desks,34.872,20.167+s*4.336,4.872,1.597,s)
 }
 for(let i=0;i<3;i++)stall(desks,40.624+i*5.821,27.547,3.136,1.147,i+2)
 const fringe={shops:[]}
 shop(north,'souvenir',5.669,18.563,11.758,3.393)
 shop(fringe,'trading',25.147,42.734,10.171,3.516)
 const souvenirs=north.shops[0],trading=fringe.shops[0]
 const cut=x=>x<1.979?26.238+max(0,x+.34)*1.851:30.637
 north.init=(k,b,p)=>{
   const label='1560 Broadway'
   const [x,z]=north.project([nX,nZ])
   const floors=[[1,pavement,'West 46th Street'],[4,skyDeck,'Actors’ Equity • Sky lobby']]
   p.lifts=floors.map(([fromFloor,y,landingLabel],i)=>{
     const [toFloor,h,name]=floors[1-i]
     return {x,z,y,r:1.248,bank:label,building:label,fromFloor,toFloor,name,
       landingLabel,deckLabel:landingLabel,duration:4.293,
       to:{x,z,y:h,yaw:(i?PI:3.486)+b.ry-north.angle,pitch:.033,fov:68}}
   })
   p.spectators=[]
   function visitor(x,z,y,a,seat=0,role='spectator'){
     p.spectators.push([...north.project([x,z]),y,a+north.angle-b.ry,seat,role])
   }
   for(let [row,z,a] of [[1,-3.672,.13],[1,-2.956,.176],[0,-1.889,.122],[0,2.099,-.197],
     [1,3.884,-.171],[0,4.332,-.086],[0,5.023,-.075]]){
     visitor(47.274-row*1.203,centerZ+z,pavement+row*.486,H+a,.486)
   }
   visitor(34.916,24.891,skyDeck,.11,.546)
   visitor(46.341,27.264,skyDeck,3.428,.546)
   visitor(40.638,27.823,skyDeck,.081,.546)
   visitor(59.831,22.967,pavement,.293,0,'desk')
   visitor(20.437,.684,pavement,.237,0,'desk')
   const [sx,sz]=north.project([47.274,centerZ+1.331])
   ;(window.EmbassyMatch||={}).seat={site:north.name,name:'Embassy • Match',
     x:sx,z:sz,eye:1.294,yaw:H-.191+b.ry-north.angle,pitch:.309,fov:71,
     gate:[...north.project([47.256,centerZ+.205]),bleachers(47.256)]}
 }
 north.routes=[
   [[[.089,2.412],[21.267,2.412]],12.427,1.017,.097],
   [[[30.682,3.064],[30.682,8.573],[31.162,9.31],[44.503,9.31]],11.771,.826,.097,sales],
   [[[2.11,24.571],[21.654,24.571],[22.596,25.534],[22.596,30.931]],15.339,.994,.111],
   [[[58.389,30.745],[57.293,27.444],[57.293,15.643]],14.827,1.121,.065],
   [[[57.312,17.448],[57.312,19.866],[55.013,20.566],[30.892,20.566],[29.623,22.297],[29.623,28.369]],16.641,.937,.138,skyDeck]
 ]
 north.distant=k=>{
   k.box(30.823,26.991,9.274,61.533,57.698,18.487,0xad9f8c)
   k.box(43.334,27.13,24.571,36.451,57.794,12.038,0xb5a792)
   k.box(13.049,7.261,24.573,23.789,16.877,11.864,0xdbc8ac)
   k.box(-1.291,34.116,22.238,2.63,26.399,14.889,0xba4b63)
 }
 north.visible=(x,z,h)=>(h<14.89&&z> -12&&z<76&&x> -64?2:0)|
   (h<11.3&&x> -28&&x<65&&z> -9&&z<24?4:0)|
   (h>9.7&&h<27.1&&z<63&&x>0?8:0)|
   (h<10.5&&x> -7.4&&x<63&&z> -4.1&&z<22.4?16:0)|
   (h<14.4&&x<38&&z>6&&z<74?32:0)
 north.walk=(x,z,y)=>{
   if(x< -1.692||x>61.746||z< -.109||z>31.951)return null
   if(y>12.497&&x>24.62&&x<61.872&&z>11.176&&z<30.779)return skyDeck
   if(x> -1.294&&x<55.107&&z<18.585){
     if(x> -1.04&&z<5.655&&x<29.124)return slope(x)*clamp(x+1.09)
     if(x>=28.832&&x<=54.967)return bleachers(x)
     if(x<11.934&&z>=5.648)return pavement*clamp(x+1.12)
     return null
   }
   if(x<25.087&&z>18.572){
     if(x>runStart-.37&&x<runEnd+.244&&abs(z-runZ)<runWidth*.5+.095&&!(x<runStart&&y>5.532))return stair(x)
     if(y>5.532&&z<30.65)return balcony
     return pavement*clamp(min(x+1.441,31.553-z))
   }
   if(x>25.05&&x<42.752&&z>20.336||x>55.097&&z>12)return pavement*clamp(31.618-z)
   return null
 }
 function embassyBlock(x,z){
   if(x<28.965){
     if(z<.741||z>4.93)return true
     if(x<1.613||near(x,z,5.937,2.843,.547,3)||near(x,z,17.939,2.843,.532,3))
       return abs(z-2.843)>1.391
     if(x<6.123)return z<1.261||z>4.432
     if(x<17.931)return z<1.691||z>4.006
     if(x<23.272&&z<2.036)return true
     return z<1.183||z>4.371
   }
   if(x<29.409&&z>4.428)return true
   if(z<1.137||z>17.632||x>53.112)return true
   if(x<30.437&&z>5.771)return true
   if(x>30.941&&x<46.371&&abs(z-centerZ)>6.572)return true
   if(x>44.608&&x<47.866&&abs(z-centerZ)>.746&&abs(z-centerZ)<6.52)return true
   if(x>44.904&&x<47.859&&abs(z-centerZ)>6.078)return true
   if(x>47.861&&abs(z-centerZ)>max(4.119,7.523-.537*(x-47.954)))return true
   if(x>51.611-.071*(z-centerZ)**2)return true
   return hit(kits,x,z)
 }
 function millerBlock(x,z,y){
   const upper=y>5.532
   if(z>30.008&&abs(x-giftX)<1.194&&!upper)return false
   const edge=z>26.227?-.357+(z-26.227)*.519:z>22.195?-.357:.751-(z-18.639)*.312
   if(z>30.819||x<edge-.187)return false
   if(abs(z-frontZ)<1.584&&x<1.693&&!upper)return false
   if(z>=22.189&&z<=26.219&&x<.18)return true
   if(z<22.189&&x<.984-(z-18.618)*.286)return true
   if(z>cut(x)-.411||z>30.093&&abs(x-giftX)>1.175||z<19.013||x>24.687)return true
   if(x>runStart-.224&&x<runEnd+.124&&abs(z-runZ)<runWidth*.5+.292){
     if(abs(z-runZ)>runWidth*.5-.209)return true
     if(x<runStart&&upper||x>runEnd-.01&&!upper)return true
     return false
   }
   if(!upper&&z>29.144&&x<20.243)return true
   if(upper&&x<runEnd-.048&&near(x,z,(runStart+runEnd)*.5,runZ,(runEnd-runStart)*.5+.302,runWidth*.5+.26))
     return true
   if(!upper&&abs(z-runZ)<runWidth*.5+.225&&abs(x-runEnd)<.454)return true
   return hit(tees,x,z)
 }
 north.block=(x,z,y)=>{
   if(x< -1.546||x>61.676||z< -.017||z>30.84)return false
   if(y>12.497&&x>24.62&&x<61.872&&z>11.176){
     if(x<25.601||x>61.155||z<12.375||z>30.144)return true
     if(near(x,z,26.434,13.246,.552,.542)||near(x,z,26.422,28.913,.528,.548)||
      near(x,z,59.909,28.669,.559,.527)||near(x,z,56.428,17.386,.564,.528))return true
     if(x<55.22&&x>37.451&&z<16.933)return true
     if(x>54.992&&x<55.595&&z<16.884)return true
     return hit(desks,x,z)
   }
   if(x>55.137){
     if(z<12.719||x<55.609||x>61.134)return true
     if(z>29.124)return abs(x-58.404)>1.366
     if(z>19.073&&z<20.746)return abs(x-nX)>.57
     if(x>58.715&&z>15.573&&z<24.814)return true
     return false
   }
   if(x>25.085&&z>18.598){
     if(x>trading.start&&x<trading.end&&z>20.421)return shopBlocked(trading,x-trading.z,z-30.607)
     return true
   }
   if(z>=18.619)return millerBlock(x,z,y)
   if(x< -.187)return false
   if(x<=12.228&&z>=souvenirs.start&&z<=souvenirs.end)return shopBlocked(souvenirs,z-souvenirs.z,-x)
   if(z<5.611||x>28.752)return embassyBlock(x,z)
   return true
 }
 // Actors' Equity upper office wings. The central north light court is
 // visible from the adjoining terraces, with a broad return looking east.
 function equityTower(t){
   const {B,k,R,edge,image,sheet,P,plate,near}=t
   const upper=[[.038,.047],[31.218,.047],[31.218,5.616],[54.514,5.616],
     [54.514,.019],[61.549,.019],[61.549,30.557],[25.103,30.557],[25.103,18.587],[.038,18.587]]
   const curb=0xb3a591,rustic=0xac9d8a,limestone=0xc9bba4
   function masonry(){
     const start=19.571,top=55.246
     // A single shell leaves the fourth-floor lobby unobstructed.
     plate(upper,start,0xbaae9c,3)
     plate(upper,top+.079,0x5f5e5d,15)
     for(let i=0;i<upper.length;i++){
       const a=upper[i],b=upper[(i+1)%upper.length]
       sheet(a,b,start,top,limestone,15)
       edge(...b,...a,w=>{
         B(0,top+.232,0,w+.143,.649,.211,curb,15)
         B(0,top+.604,.026,w+.233,.128,.297,ivory,15)
         B(0,start+.206,.042,w+.069,.38,.168,rustic,15)
         B(0,start+.487,.099,w+.139,.188,.361,ivory,15)
         B(0,53.988,.067,w+.09,.47,.27,curb,15)
         B(0,54.339,.157,w+.183,.212,.487,ivory,15)
         if(near&&w>6&&i>5){
           B(0,53.517,.127,w,.119,.324,limestone,15)
           const n=ceil(w/.567)
           for(let j=0;j<n;j++)B(((j+.5)/n-.5)*w,53.787,.197,.241,.289,.278,curb,15)
         }
       })
     }
     B(30.797,9.667,.089,61.542,20.347,.139,0xac9c87,15)
     B(42.577,16.368,3.083,23.334,6.489,5.776,0xb7aa92,15)
     B(61.477,9.409,15.229,.153,20.302,30.491,0xbdad97,15)
     B(30.642,12.048,9.299,61.219,8.479,18.241,0xb0a089,15)
     B(40.089,12.181,23.944,29.968,8.041,11.946,0xa49a8f,15)
     B(25.119,14.983,24.402,.133,9.574,12.29,limestone,15)
     B(12.481,17.826,9.343,24.712,3.419,18.413,limestone,15)
     // The narrow run of windows behind the steel skeleton lines up
     // with the exposed row of the fourth-floor shuttle lobby.
     B(12.609,18.049,18.524,24.984,3.138,.167,limestone,15)
     B(.078,18.061,9.446,.097,3.369,18.617,limestone,15)
     B(20.421,3.018,12.149,16.861,10.049,12.913,0x3d3940,15)
     B(39.87,3.111,19.578,29.498,10.034,1.476,0x766958,15)
     // Elevator and ventilation housings on the roof.
     for(let [x,z,w,d] of [[22.818,9.352,9.426,10.421],[58.21,15.889,5.908,8.384]]){
       B(x,56.063,z,w,1.901,d,0x666363,16)
       B(x,57.104,z,w+.218,.209,d+.211,0x88837e,1)
       for(let j of S)B(x+j*w*.499,56.264,z,.134,1.792,d+.078,curb,15)
     }
     for(let [x,z] of [[8.161,6.893],[14.688,9.914],[39.866,20.643],[47.478,22.154],[34.011,11.039]]){
       B(x,55.839,z,4.642,1.296,4.778,steel,16)
       B(x,56.533,z,4.714,.176,4.933,0x525458,1)
       for(let d of S){
         R(x+d*1.071,56.614,z,x+d*1.071,56.859,z,.944,steel,1,near?14:7)
         R(x+d*1.071,56.794,z,x+d*1.071,56.902,z,.817,ink,7,near?14:7)
       }
     }
   }
   function bays(i,count,first=0){
     const a=upper[i],b=upper[(i+1)%upper.length]
     edge(...b,...a,w=>{
       const step=(w-.887)/count,ww=min(1.383,step*.636),wy=1.862,dy=2.779
       const exposed=i>=6&&i!==7
       // A few of the upper windows keep their older wall AC units.
       for(let row=first;row<12;row++){
         const h=21.594+dy*row
         for(let j=0;j<count;j++){
           const x=(j+.5-count*.5)*step
           const seed=abs(sin(i*17.981+row*2.771+j*1.317))
           const lit=abs(sin(row*17.413+j*.829+i*2.412))
           const v=(round(lit*233)<<16)+(round(seed*235)<<8)+36
           B(x,h,.044,ww+.124,wy+.128,.114,0x3e3938,7)
           sheet([x-ww*.5,.105],[x+ww*.5,.105],h-wy*.5,h+wy*.5,v,24,'bay')
           if(near&&exposed){
             B(x,h-wy*.5-.084,.116,ww+.273,.123,.31,0xada08e,15)
             if(seed<.139){
               B(x,h-.621,.199,ww*.648,.473,.429,0x847d74,1)
               B(x,h-.622,.423,ww*.598,.397,.043,0x605a51,16)
             }
           }
         }
       }
       if(near&&exposed)for(let j=1;j<count;j+=2){
         const x=(j-count*.5)*step
         B(x,37.022,.059,.182,33.519,.144,0xb5a994,15)
       }
     })
   }
   function upperGlass(){
     // Glazed return facing West 46th, with a vertical line between
     // each pair of lease bays. The glass at four is real, not a blind.
     for(let j=0;j<12;j++){
       const x=26.413+2.485*j
       for(let [y,Y] of [[8.079,11.828],[12.538,15.674]]){
         B(x,(y+Y)*.5,30.427,2.453,Y-y,.272,0x7d867f,1)
         sheet([x-1.197,30.581],[x+1.197,30.581],y+.031,Y-.022,sea,-1,null,1,1)
       }
       B(x,11.973,30.634,2.452,.746,.192,0xc1c5bd,1)
       B(x,15.916,30.621,2.451,.583,.198,0xc1c5bd,1)
       B(x+1.211,12.413,30.703,.051,8.197,.131,steel,1)
     }
     B(40.098,8.011,30.566,29.839,.216,.258,silver,1)
     B(40.088,16.197,30.577,29.846,.178,.257,silver,1)
     B(49.011,3.499,24.452,12.138,8.777,12.101,0x474444,7)
     for(let j=0;j<3;j++){
       const x=44.989+j*4.026
       B(x,3.421,30.539,3.994,7.038,.19,0x777268,1)
       B(x,2.373,30.699,3.873,4.81,.173,0x35353a,16)
       B(x,5.852,30.652,3.846,1.793,.098,0x3d474a,18)
       B(x,7.188,30.461,4.022,1.493,.724,steel,1)
       if(near){
         B(x,4.794,30.811,3.812,.151,.307,0x535450,7)
         B(x,4.746,30.962,3.157,.064,.064,ice,2)
         for(let d of S)B(x+d*1.933,2.387,30.834,.088,4.882,.184,jet,1)
       }
     }
   }
   k.phases(masonry,
     function broadway(){bays(9,7)},
     function behind(){bays(8,9);bays(7,4)},
     function street(){bays(6,13)},
     function side(){bays(5,9,4);bays(4,2)},
     function court(){bays(3,2);bays(2,7);bays(1,2)},
     function rear(){bays(0,9,8)},
     upperGlass)
 }
 // The 20-ton SNA installation has two vertically linked screens,
 // three 90-degree returns, a shorter low panel and a tall side face.
 function millerStack(t){
   const {B,G,R,k,image,edge,near}=t
   const carbon=0x282830,iron=0x383941
   function round(x,z,width,r){
     // True path length along the curved cabinets, including the bend.
     const points=[[x,z-r-width+H*r]]
     for(let j=0;j<=10;j++)points.push([x+r*(1-cos(j*H/10)),z-r+r*sin(j*H/10)])
     points.push([x+r+2.362,z])
     return points
   }
   const upper=round(-2.799,29.449,14.758,1.964)
   const lower=round(-1.862,30.438,11.404,1.276)
   const rail=29.233
   function displays(){
     panorama(t,upper,21.034,34.166,'petals',13,0,.503)
     panorama(t,upper,34.434,47.566,'petals',13,.503,1)
     panorama(t,lower,7.616,16.988,'chronos',14)
     panorama(t,[[1.629,29.448],[10.291,29.448]],27.217,47.562,'alloy',14)
     // Neighboring rectangular board, above the two short retail bays.
     panorama(t,[[-1.341,.147],[-1.341,15.681]],8.221,18.109,'pitch',14)
     B(-.656,13.114,7.946,1.011,10.057,15.887,carbon,7)
     for(let j=0;j<6;j++){
       const z=1.052+j*2.791
       B(-.157,19.249,z,.288,2.259,.251,iron,1)
       R(-.171,19.937,z,-1.139,17.299,z,.073,steel,1,5)
       B(-.776,8.069,z,1.341,.166,.246,iron,1)
     }
     B(-.859,7.266,17.611,1.459,2.132,3.717,carbon,1)
     B(-.96,8.013,7.798,.894,.331,15.524,ink,1)
     if(near){
       for(let j=0;j<=12;j++){
         const z=.449+j*1.213
         B(-.942,7.852,z,.222,.072,.171,ice,2)
       }
     }
     B(1.558,37.471,29.414,.094,20.411,.144,jet,7)
     B(-.988,7.383,24.688,1.427,.216,10.243,carbon,1)
   }
   function steelwork(){
     // The front trusses are deliberately open. The windows of the
     // return and the gray roof can be seen through the diagonals.
     const x=[.689,10.049,17.287,24.682],ys=[16.51,21.483,27.124,34.239,40.913,47.271]
     for(let j=0;j<x.length;j++){
       const u=x[j],Y=j===3?40.913:47.516
       B(u,(Y+16.026)*.5,rail-.443,.288,Y-16.026,.413,carbon,1)
       if(near)for(let d of S)B(u,(Y+16.026)*.5,rail-.433+d*.174,.447,Y-16.029,.053,iron,1)
       B(u,(Y+16.189)*.5,18.943,.313,Y-16.189,.399,carbon,1)
       for(let i=0;i<ys.length;i++){
         const y=ys[i],h=ys[i+1]
         if(y>Y+.005)break
         B(u,y,23.843,.271,.276,10.444,carbon,1)
         if(j===x.length-1||i===ys.length-1)continue
         if(u===17.287&&i>3)continue
         const v=x[j+1],w=v-u
         B((u+v)*.5,y,rail-.407,w,.252,.296,carbon,1)
         R(u,y,rail-.336,v,h,rail-.336,.147,iron,1,5)
         if(near||!j||i%2===0)R(u,h,rail-.571,v,y,rail-.571,.148,iron,1,5)
         R(u,y,19.221,u,h,rail-.524,.132,carbon,1,5)
         if(near){
           R(u,h,19.248,u,y,rail-.411,.109,iron,1,5)
           B(u,y,rail-.246,.646,.638,.164,carbon,1)
           B(u,y+.053,19.026,.532,.543,.119,iron,1)
         }
       }
     }
     for(let j=0;j<5;j++){
       const z=16.638+2.613*j
       B(-1.926,34.217,z,.254,26.981,.268,carbon,1)
       for(let y of [21.391,27.299,34.216,40.912,47.171]){
         B(-.897,y,z,2.43,.227,.268,iron,1)
         B(-1.963,y+.052,z,.224,.227,2.693,carbon,1)
         if(near&&y<46)R(-1.872,y,z,.299,y+5.961,z,.083,iron,1,5)
       }
     }
     if(near){
       for(let y of [20.928,34.273,47.229]){
         B(-1.134,y,21.969,1.659,.139,11.397,iron,1)
         B(-.408,y+1.011,21.967,.087,.093,11.406,steel,1)
         for(let j=0;j<6;j++)B(-.409,y+.512,16.371+2.236*j,.067,1.073,.067,steel,1)
       }
       for(let j=0;j<6;j++){
         const z=19.314+1.806*j
         B(-.764,11.836,z,.191,10.244,.193,iron,1)
         B(-.914,7.237,z,.261,.097,.263,pearl,2)
       }
     }
   }
   k.phases(displays,steelwork)
 }
 const marble=0xeadcc2,sand=0xc4b295,sienna=0x9b7b58
 const millerA=1.972,millerB=25.066,millerStep=(millerB-millerA)/5
 const millerBay=j=>millerA+(j+.5)*millerStep
 // Cut stone reveals and a segmented segmental or round arch, open all
 // the way through. Crown, keystone and jambs project off the facade.
 function portico(t,w,lo,spring,rise,cap,depth,trim,wall=marble){
   const {B,join,pipe,near}=t,n=near?14:7
   const arch=(d,r=0,h=0)=>Array.from({length:n+1},(_,i)=>{
     const a=(i/n-.5)*PI
     return [(w*.5+r)*sin(a),spring+(rise+h)*cos(a),d]
   })
   const a=arch(0)
   join(a,a.map(([x])=>[x,cap,0]),wall,15)
   join(arch(-depth),a,sand,15)
   join(arch(-depth),a.map(([x])=>[x,cap,-depth]),wall,15)
   join(arch(.061),arch(.061,.097,.115),trim,1)
   if(near){
     pipe(arch(.094,.057,.042),.026,brass,1,5)
     pipe(arch(.018,.189,.215),.061,ivory,15,5)
   }
   for(let d of S){
     B(d*(w*.5+.045),(spring+lo)*.5,.033,.122,spring-lo,.126,trim,1)
     B(d*w*.5,(spring+lo)*.5,-depth*.5,.086,spring-lo,depth,sand,15)
     if(near){
       B(d*(w*.5+.043),spring,.083,.247,.113,.162,brass,1)
       B(d*(w*.5+.047),lo+.091,.031,.183,.179,.175,brass,1)
     }
   }
 }
 function millerFront(t){
   const {k,G,B,O,R,image,join,pipe,near}=t
   // Five large arched windows and four narrow canopied statue niches.
   // The figures use four different poses and individually fluted drapes.
   function figures(j){
     const stone=0xe1d5bf
     B(0,8.598,.061,1.014,2.556,.108,0x755c48,15)
     B(0,7.351,.144,1.061,.207,.351,sand,15)
     B(0,7.489,.216,.914,.167,.363,marble,15)
     if(!near){
       O(0,8.378,.191,.285,.864,.193,stone)
       O(0,9.158,.248,.157,.172,.137,stone)
       return
     }
     for(let d of S){
       B(.506*d,8.417,.131,.116,2.13,.276,marble,15)
       B(.521*d,9.481,.184,.198,.163,.318,sand,15)
       B(.49*d,7.311,.276,.246,.157,.237,ivory,15)
       R(.528*d,9.519,.146,.391*d,9.856,.151,.093,sand,15,6)
       R(.391*d,9.839,.151,.036*d,10.011,.148,.101,stone,15,6)
       O(.619*d,9.537,.149,.177,.193,.126,ivory,15)
       O(.493*d,9.791,.188,.131,.168,.119,stone,15)
       O(.233*d,9.987,.156,.194,.133,.116,ivory,15)
       O(.636*d,9.362,.17,.179,.073,.112,sand,15,0,0,d*.43)
       R(.48*d,7.421,.272,.103*d,7.147,.24,.063,ivory,15,5)
     }
     O(0,10.123,.177,.136,.231,.137,sand,15)
     B(0,9.674,.117,.851,.22,.173,0x8d674a,15)
     const lean=(j%2?1:-1),q=.102*sin(j*2.248)
     const pleats=(x,y,w,d,tag)=>Array.from({length:19},(_,i)=>{
       const a=i*TAU/18,r=i%2?1.057:.901
       return [x+w*sin(a+tag)*r,y,.293+d*cos(a+tag)*r]
     })
     const levels=[[.005,7.608,.341,.202,.173],[-q,7.869,.286,.194,.011],
       [q*.9,8.219,.226,.167,-.113],[q,8.569,.147,.151,.116],
       [-q,8.798,.207,.157,.249],[-q,8.859,.091,.117,.021]]
     for(let i=1;i<levels.length;i++)join(pleats(...levels[i-1]),pleats(...levels[i]),stone)
     R(-q,8.768,.286,-q,9.017,.303,.086,sand,15,6)
     O(-q+.039*lean,9.079,.293,.163,.211,.15,stone,0,.16*lean,0,.14*lean)
     O(-q*.9,9.178,.23,.187,.165,.137,sand,15)
     O(-q+.058*lean,9.061,.419,.036,.051,.039,ivory,15)
     if(j===0||j===3)O(-q,9.234,.236,.263,.043,.213,marble,15,0,0,.124*lean)
     else O(-q-.099*lean,9.276,.219,.103,.114,.086,stone)
     for(let d of S){
       const lifted=d===lean&&j!==1
       const elbow=[d*.314,8.496+(lifted?.391:0),.363]
       const hand=[lifted?.174*d:d*.128,lifted?9.145:8.381,.437]
       R(-q+.16*d,8.774,.287,...elbow,.079,stone,0,7)
       R(...elbow,...hand,.064,stone,0,7)
       O(...hand,.068,.071,.06,ivory)
     }
   }
   function archway(j){
     const last=j===4,w=3.608,u=2.133,top=14.021
     // These piers carry a continuous cornice rather than a painted
     // image, so a pedestrian can see the recessed sides and soffits.
     const flat=(lo,hi)=>B(0,(lo+hi)*.5,-.139,millerStep-.004,hi-lo,.279,marble,15)
     for(let [q,base,cap]of [[w,-.291,6.113],[u,7.087,top]]){
       const dx=(millerStep-q)*.5
       for(let d of S)B(d*(q+dx)*.5,(base+cap)*.5,-.143,dx,cap-base,.289,marble,15)
     }
     flat(6.113,7.087)
     portico(t,w,.121,5.161,.554,6.113,.288,bronze)
     portico(t,u,7.087,11.827,1.121,top,.288,bronze)
     for(let q of [-.739,.736])B(q,3.903,-.219,.063,3.065,.097,bronze,1)
     B(0,4.513,-.221,w-.042,2.183,.027,pane,9)
     B(0,3.431,-.153,w+.052,.326,.281,0x372825,7)
     B(0,3.577,.001,w-.031,.067,.083,brass,1)
     B(0,3.253,.003,w-.031,.082,.079,brass,1)
     for(let d of S){
       B(d*(w*.5-.123),1.693,-.157,.193,3.307,.241,0x342623,7)
       B(d*(w*.5-.101),1.613,-.012,.046,3.241,.063,brass,1)
       if(last){
         B(d*1.335,1.648,-.17,.201,3.243,.151,0x463128,7)
         if(near){
           B(d*1.383,1.653,-.742,.04,3.201,1.28,pane,9)
           B(d*1.372,1.646,-1.322,.074,3.167,.071,brass,1)
           B(d*1.313,1.537,-1.064,.062,1.161,.048,brass,1)
         }
       }
     }
     if(!last){
       B(0,1.712,-.219,w-.219,3.267,.027,pane,9)
       B(0,.299,-.129,w+.014,.568,.343,0x362c2c,7)
       B(0,.628,-.104,w-.174,.114,.334,bronze,1)
       if(near)B(0,3.083,-.321,w-.309,.048,.077,pearl,2)
     }else{
       B(0,3.157,-.112,w-.478,.113,.251,0x564638,7)
       image('gifts',0,3.446,.037,2.439,.254)
     }
     // Divided-light French windows over bronze balcony rails.
     B(0,9.961,-.197,u-.008,5.996,.029,pane,9)
     B(0,9.87,-.132,.036,5.887,.087,brass,1)
     for(let y of [7.12,9.778,10.569,11.775])B(0,y,-.136,u,.054,.114,bronze,1)
     B(0,7.082,.089,u+.327,.174,.477,sand,15)
     B(0,7.724,.228,u+.102,.056,.077,bronze,1)
     B(0,7.246,.217,u+.124,.048,.053,brass,1)
     if(near){
       for(let j=-7;j<=7;j++){
         const x=j*.147
         B(x,7.483,.222,.029,.552,.035,bronze,1)
         if(j%2===0)O(x,7.543,.233,.046,.074,.043,brass,1,0,0,0,6)
       }
       for(let d of S)B(u*.477*d,7.841,.113,.043,1.496,.061,bronze,1)
       for(let d of S)B(d*u*.24,11.443,-.139,.033,2.478,.071,bronze,1)
       B(0,13.016,.041,.307,.368,.211,sand,15)
       R(0,6.585,-.022,0,6.585,.111,.281,sand,15,15)
       R(0,6.585,.109,0,6.585,.14,.194,marble,15,12)
     }
   }
   function inscription(){
     const W=millerB-millerA,X=(millerA+millerB)*.5
     for(let [y,h,d,c] of [[14.121,.233,.501,sand],[14.564,.708,.466,marble],[14.99,.173,.649,sand],
       [15.171,.168,.727,marble],[15.311,.107,.863,sand],[15.428,.133,.944,ivory]]){
       B(X,y,30.459,W+.208,h,d,c,15)
     }
     B(X,15.808,30.389,W*.681,.886,.492,marble,15)
     B(X,16.303,30.417,W*.703,.113,.631,sand,15)
     B(X,16.382,30.42,W*.716,.067,.688,marble,15)
     image('beauty',X-6.177,14.563,30.742,10.581,.687,0,23)
     image('dedicate',X+5.304,14.563,30.747,12.557,.686,0,23)
     image('miller',X,15.873,30.693,14.617,.801,0,23)
     B(X,15.489,30.786,W-.222,.037,.09,pearl,2)
     B(X,14.951,30.826,W-.198,.044,.119,0xffd18a,2)
     if(near)for(let i=-33;i<=33;i++)B(X+.342*i,15.053,30.871,.164,.199,.171,marble,15)
   }
   k.phases(...Array.from({length:5},(_,i)=>function bay(){
     G(millerBay(i),0,30.622,0,()=>archway(i))
     if(i)G(millerBay(i)-millerStep*.5,0,30.624,0,()=>figures(i))
   }),inscription)
 }
 const colors=[0xed263d,0x213963,0x54a5c4,0xf2e7d3,0x181d28,0x2e8573,0xe8c029,0x841e31]
 // Both sides of the fabric have their own print. The sleeve loops,
 // folded collar and pleated lower edge stay three-dimensional even
 // among the close-packed hangers in the former auditorium.
 function shirt(t,x,y,z,i,a=0,number=true,fit='loose'){
   const {G,B,R,mesh,join,pipe}=t
   const k=(i+64)%8,c=colors[k]
   const trim=[0xf7f1df,0xf23c41,0xebf9ed,0x142e55,0xec9343,0xdfede0,0x1f604a,0xd59444][k]
   const row=fit==='rail',body=fit==='body',club=number===true
   const width=row?.198:body?.225:.217,depth=body?.114:row?.038:.057
   const frail=row?4:6,fold=j=>sin(j*2.354+3*k)
   G(x,y,z,a,()=>{
     // Width and hem length vary independently. A narrow waist, a
     // hanging front and the gathered neckline keep the outline soft.
     const q=new Map()
     function cloth(side){
       const P=[],I=[],U=[],levels=[]
       const n=frail
       for(let r=0;r<4;r++){
         const line=[]
         for(let j=0;j<=n;j++){
           const p=2*j/n-1,jitter=fold(j+.93*r)
           const y=r===0?-.342+.011*jitter+.013*p*p:r===1?-.103+.011*jitter:
             r===2?.119+.009*jitter:.373-.069*p*p-(j===n*.5?(side===1?.087:.049):0)
           const w=width*[1.03,.948,1.027,1.082][r]
           const x=p*w+.008*fold(r*1.73)
           const z=side*(depth*(1-.49*p*p)+(.017-.003*r)*jitter)
           const idx=P.length/3
           P.push(x,y,z);U.push(.5+.5*p*side,(y+.368)/.749)
           line.push([x,y,z])
           if(r&&j){
             const a=idx,b=idx-1,d=idx-(n+1),c=d-1
             if(side>0)I.push(a,b,c,a,c,d);else I.push(c,b,a,d,c,a)
           }
         }
         levels.push(line)
       }
       const print=side===1?32+k:40+k
       mesh(P,I,c,club?print:6,U,club?'bay':undefined)
       q.set(side,levels)
       if(!row){
         const edge=levels[0]
         join(edge,edge.map(([x,y,z])=>[x,y+.016,z+.003*side]),trim,6)
       }
     }
     cloth(-1);cloth(1)
     const left=q.get(-1),right=q.get(1)
     const idx=frail*.5
     for(let s of S){
       const j=s<0?0:frail
       const e=idx+s
       join(left.map(p=>p[j]),right.map(p=>p[j]),c,6)
       const start=min(e,j),end=max(e,j)+1
       join(left[3].slice(start,end),right[3].slice(start,end),c,6)
       // Sleeves are tapered oval cuffs tilted down from each seam.
       const cut=(u,v,a,b,m)=>Array.from({length:m+1},(_,j)=>{
         const phase=j*TAU/m,dx=cos(phase)*a
         return [(u+.653*dx)*s,v+.757*dx,b*sin(phase)-.008*fold(j%m)]
       })
       const n=row?5:8
       const shoulder=cut(.201,.234,.121,depth+.009,n)
       const edge=cut(row?.297:.333,.105,.097,depth*.791,n)
       const hem=cut(row?.311:.352,.087,.094,depth*.753,n)
       join(shoulder,edge,c,6);join(edge,hem,trim,6)
       if(!row){
         const [u,v,d]=right[3][e]
         const [X,Y,Z]=right[3][j]
         R(u,v,d,X,Y,Z,.011,trim,6,5)
       }
     }
     const ring=[left[3][idx-1],left[3][idx],left[3][idx+1],
       right[3][idx+1],right[3][idx],right[3][idx-1],left[3][idx-1]]
     join(ring,ring.map(([u,v,w])=>[u*.93,v+.021,w*.91]),trim,6)
     if(number==='local'){
       t.image('city',0,.061,.088,.328,.09,0,21)
       t.image('street',0,-.021,.084,.27,.042,0,21)
     }
     if(number===false){
       for(let s of S){
         B(s*.052,.274,.067,.077,.111,.027,trim,6,0,.192,-.694*s)
       }
       B(.001,.206,.067,.021,.121,.011,c,6)
     }
     if(!body){
       if(!row){
         pipe([[-.204,.286,.006],[0,.374,.008],[.203,.283,.006]],.013,0x79513c,5,4)
         R(0,.361,0,0,.438,.001,.01,steel,1,4)
       }else{
         R(0,.359,.001,0,.491,.002,.012,steel,1,4)
         R(-.18,.301,0,.18,.301,0,.012,bronze,5,4)
       }
     }
   })
 }
 function folded(t,x,y,z,i,w=.396,d=.381,a=0){
   const {G,B,O,R}=t,c=colors[(i+64)%8]
   G(x,y,z,a,()=>{
     B(0,.033,0,w,.067,d-.054,c,6)
     R(-w*.492,.033,.5*d-.029,w*.492,.033,.5*d-.029,.034,c,6,6)
     B(0,.075,-.073,w*.952,.021,d*.463,c,6)
     B(.009,.087,-.105,.134,.013,.082,white,6)
     for(let s of S)B(s*.054,.096,-.071,.087,.024,.126,c,6,-s*.41)
   })
 }
 function boot(t,x,y,z,c,hand){
   const {O,R,B,G}=t
   G(x,y,z,-.123*hand,()=>{
     O(0,.056,0,.181,.034,.081,0xf5f2db,6,0,.009,-.043,7)
     O(-.031,.094,0,.151,.059,.073,c,6,0,0,.151,7)
     O(.089,.125,0,.084,.09,.074,c,6,0,0,.099,6)
     O(.086,.192,0,.055,.027,.054,ink,6,0,0,.139,6)
     R(-.119,.079,.068,.071,.134,.074,.012,white,6,4)
     for(let i=0;i<3;i++)B(-.041+.037*i,.145+.012*i,0,.011,.018,.093,white,6,0,0,.326)
   })
 }
 function model(t,x,y,z,i,a){
   const {B,R,O,G}=t,shade=i%2?0x35353b:0x202129
   G(x,y,z,a,()=>{
     shirt(t,0,1.276,0,i,0,true,'body')
     B(0,.854,0,.396,.23,.236,shade,6)
     for(let s of S){
       const bend=s<0||i%2
       B(.112*s,.681,.006,.196,.195,.208,shade,6,0,0,.099*s)
       R(.111*s,.621,0,.153*s,.413,.019,.084,shade,7,7)
       R(.151*s,.423,.021,.168*s,.109,0,.068,shade,7,7)
       O(.169*s,.064,.071,.077,.063,.138,shade,7,0,0,0,7)
       const el=[s*(bend?.413:.339),1.174,.038]
       R(.318*s,1.403,.012,...el,.061,shade,7,7)
       R(...el,s*(bend?.181:.306),bend?.992:.861,.096,.056,shade,7,7)
     }
     R(0,1.553,.024,0,1.713,.018,.077,shade,7,7)
     B(0,1.731,.018,.129,.039,.104,steel,1)
   })
 }
 function giftFloor(t,frame){
   const {B,k,R,image,G,O,near,plate}=t
   const face=[[-.357,22.195],[-.357,26.227],[1.912,30.598],[25.076,30.598],
     [25.076,18.639],[.751,18.639]]
   const gap=square(runStart-.092,runZ-runWidth*.5-.055,runEnd+.077,runZ+runWidth*.5+.054)
   function west(){
     const {G,B,image,edge,plate,sheet}=frame
     plate(face,pavement,0xc1ad91,4)
     plate(face,balcony,0xb19c83,5,[gap])
     plate(face,balcony-.281,0xa88d6e,5,[gap])
     plate(face,15.621,0x80766e,15)
     plate(face,13.993,0x5c544d,17)
     B(12.741,6.951,18.676,24.631,14.261,.161,0x523c2e,5)
     B(25.014,7.221,24.536,.182,14.821,11.581,0x967553,5)
     B(13.131,14.666,18.741,23.939,1.834,.203,0x695a54,15)
     for(let i of [0,1,5]){
       const p=face[i],q=face[(i+1)%face.length]
       edge(...p,...q,w=>{
         const entrance=i===0
         B(0,10.856,-.117,w+.056,9.529,.289,0x42393b,16)
         B(0,6.033,-.132,w+.083,.282,.371,bronze,1)
         B(0,5.852,.086,w+.026,.061,.091,pearl,2)
         B(0,4.727,.011,w-.116,2.336,.041,pane,9)
         B(0,3.541,.027,w+.038,.132,.144,jet,1)
         if(!entrance){
           B(0,1.773,.016,w-.056,3.404,.049,pane,9)
           B(0,.221,.052,w,.358,.174,bronze,1)
         }else{
           if(near)for(let s of S){
             B(s*1.732,1.804,-.677,.044,3.361,1.476,pane,9)
             B(s*1.72,1.785,-1.388,.084,3.43,.082,brass,1)
             B(s*1.68,1.463,-1.151,.052,1.146,.084,steel,1)
           }
         }
         for(let i=-1;i<=1;i++){
           const x=i*w*.472
           if(entrance&&!i)continue
           B(x,2.986,.044,.097,6.078,.188,0x342d2c,7)
         }
         B(0,6.714,-.021,w,.973,.559,jet,7)
         image(entrance?'gifts':'souvenir',0,6.716,.276,w-.196,.814)
         if(i===1)B(w*.446,10.748,.257,.477,10.484,.683,marble,15)
       })
     }
     for(let i of [0,1,2,5]){
       const [x,z]=face[i]
       B(x,3.531,z,.183,7.234,.23,0x48352e,1)
     }
     // Subtle pool of warm light in each of the windows.
     if(near)for(let j=0;j<4;j++){
       const x=millerBay(j)
       B(x,.537,29.863,3.47,.231,1.049,0x45362d,7)
       B(x,.682,29.881,3.413,.091,1.01,0xae8759,5)
       for(let s of [-1,0,1]){
         const u=x+s*.978
         model(t,u,.734,29.779,abs(6+j+s)%8,s*.204)
         B(u,4.822,29.682,.238,.169,.218,jet,1)
         B(u,4.716,29.68,.167,.066,.153,pearl,2)
       }
     }
   }
   function steps(){
     const dy=(balcony-pavement)/risers,dx=(runEnd-runStart)/risers
     B((runStart+runEnd)*.5,.104,runZ,runEnd-runStart,.096,runWidth,0x4a3228,5)
     for(let i=0;i<risers;i++){
       const x=runStart+dx*(i+.5),y=pavement+(i+1)*dy
       B(x,y-.12,runZ,dx+.01,.24,runWidth,0x73472d,5)
       B(x-dx*.494,y-.042,runZ,.041,.054,runWidth-.038,brass,1)
       if(i%3===0)B(x-dx*.553,y-.097,runZ,.031,.037,runWidth-.215,pearl,2)
     }
     for(let s of S){
       const z=runZ+s*runWidth*.5
       R(runStart,1.031,z,runEnd,balcony+.982,z,.042,brass,1,7)
       R(runStart,.097,z,runEnd,balcony+.059,z,.068,bronze,1,7)
       B((runStart+runEnd)*.5,balcony-.136,z,runEnd-runStart+.206,.281,.157,wood,5)
       B((runStart+runEnd)*.5,balcony+.478,z,runEnd-runStart+.189,.958,.023,pane,9)
       B((runStart+runEnd)*.5,balcony+.972,z,runEnd-runStart+.114,.051,.089,brass,1)
       for(let i=0;i<=risers;i+=4){
         const x=runStart+dx*i,y=pavement+i*dy
         B(x,y+.433,z,.057,1.148,.073,bronze,1)
         if(i<risers)B(x,balcony+.466,z,.047,1.136,.049,steel,1)
       }
     }
     B(runStart,balcony+.469,runZ,.032,.928,runWidth,pane,9)
     B(runStart,balcony+.98,runZ,.068,.082,runWidth+.103,brass,1)
     B(runEnd-.147,3.023,runZ,.312,6.134,runWidth-.166,0x613926,5)
     B(runEnd+.053,3.017,runZ,.101,5.799,runWidth-.293,0x402d27,7)
     image('new',runEnd+.122,3.117,runZ,1.462,.491,H)
   }
   function showroom(h){
     const upper=h>5,ceiling=upper?13.682:5.797
     for(let i=0;i<5;i++){
       const x=millerBay(i)
       B(x,ceiling,25.372,.142,.131,8.831,0x352526,1)
       for(let j=-2;j<=2;j++){
         const z=25.212+j*1.921
         B(x,ceiling-.102,z,.297,.137,.316,0x302421,1)
         B(x,ceiling-.22,z,.211,.107,.202,pearl,2)
       }
     }
     for(let i=0;i<4;i++){
       const x=4.882+i*5.171
       B(x,h+2.986,18.891,4.913,4.841,.239,0x302729,7)
       image(['dusk','iris','alloy','museum'][upper?3-i:i],x,h+2.859,19.025,4.488,4.227)
     }
     B(24.739,h+2.814,24.968,.384,5.346,9.873,0x533627,5)
     image('city',24.534,h+3.746,24.963,6.147,1.292,-H,21)
     for(let i=0;i<4;i++){
       const y=h+.562+.591*i
       B(24.453,y,24.81,.486,.101,8.933,0x977758,5)
       B(24.218,y+.041,24.831,.065,.052,8.914,pearl,2)
       for(let j=-7;j<=7;j++)B(24.431,y+.223,24.862+j*.527,.331,.358,.337,colors[(j+8+i)%8],6)
     }
     if(upper){
       G(.033,7.224,24.161,-H,()=>{
         B(0,2.548,-.016,4.107,5.074,.194,0x493528,5)
         image('metro',0,2.507,.108,3.872,4.766,0,14)
         for(let s of S)B(1.992*s,2.535,.162,.063,5.046,.117,pearl,2)
       })
     }
     for(let o of tees){
       const {x,z,w,d,n}=o
       B(x,h+.442,z,w-.333,.873,d-.26,0x7c5238,5)
       B(x,h+.92,z,w,.108,d,0xd4b688,5)
       if((n+(upper?1:0))%2){
         for(let i=-2;i<=2;i++)for(let j of S){
           const idx=(n+i+3*j+8)%8
           B(x+.614*i,h+1.064,z+j*.304,.527,.183,.489,colors[idx],6)
           folded(t,x+.614*i,h+1.16,z+j*.304,idx,.529,.491,j<0?PI:0)
         }
       }else{
         for(let i=-1;i<=1;i++)shirt(t,x+i*.962,h+1.572,z,(n+i+(upper?5:3))%8,PI*(z>25?1:0),'local')
         B(x,h+1.962,z,w-.118,.064,.064,bronze,1)
         for(let s of S)B(x+s*(w*.5-.181),h+1.413,z,.059,1.108,.061,bronze,1)
       }
     }
   }
   k.phases(west,steps)
   if(near)k.phases(function first(){showroom(pavement)},function second(){showroom(balcony)})
 }
 function equityLobby(e,g,t){
   const {k}=e
   const X=58.381,Z=30.609,light=0xffecc5,wall=0xdfdbd3
   function wedge(){
     const {B,join,G,R,image,mesh,near}=e
     G(X,0,Z,0,()=>{
       // The inverted triangular opening is glazed to its actual apex.
       // The illuminated steel cheeks rise out over the public sidewalk.
       const W=3.158,A=4.602,H=15.934,D=.641
       mesh([0,A,.107,-2.044,H,.107,2.044,H,.107],[0,1,2],0x99a89f,9)
       for(let s of S){
         const right=[s*W,A,0,s*W,H,0],inner=[0,A,D,s*2.044,H,D]
         mesh([...right,...inner],[0,1,3,3,2,0],0xb6a994,15)
         mesh([0,A,D,s*2.044,H,D,0,A,.145,s*2.044,H,.145],[0,1,3,3,2,0],0xcbb68f,1)
         R(0,A,D,s*2.044,H,D,.051,0xcbb38f,1,6)
         R(0,A,.124,s*2.044,H,.124,.038,gold,1,6)
         for(let j=1;j<8;j++){
           const q=j/8,y=A+(H-A)*q,u=2.044*q
           R(s*u,y,D,s*W,y,0,.019,0x75665a,1,5)
         }
         B(s*W,8.001,.044,.148,16.262,.257,silver,1)
         B(s*1.498,4.039,.354,3.194,1.143,.417,0xb7afa4,1,-s*.173)
         const y=4.108
         image('f1560',s*1.437,y,.599,2.838,.517,-s*.173,23)
         B(s*1.463,3.438,.418,3.159,.137,.481,light,2,-s*.173)
       }
       for(let j=1;j<6;j++){
         const q=j/6,y=A+(H-A)*q
         B(0,y,.177,4.023*q,.053,.133,steel,1)
       }
       B(0,15.931,.176,W*2.018,.381,1.223,0x827461,1)
       B(0,15.741,.594,4.082,.064,.136,light,2)
       B(0,16.199,.035,6.369,.279,.338,steel,1)
       for(let s of S){
         B(s*2.389,1.721,.091,1.463,3.5,.046,pane,9)
         B(s*2.872,1.714,.067,.197,3.539,.293,0x827d77,1)
         B(s*1.612,1.722,.072,.092,3.451,.171,0xb3a28e,1)
         if(near){
           B(s*1.587,1.722,-.539,.073,3.326,1.422,pane,9)
           B(s*1.598,1.701,-1.204,.084,3.341,.101,0xc9a66b,1)
           B(s*1.557,1.427,-1.04,.061,1.197,.074,brass,1)
           B(s*3.116,1.631,.223,.217,.73,.108,ink,7)
         }
       }
       B(0,.015,.524,6.187,.051,1.044,0xb3a38d,4)
       B(0,.068,-.683,3.483,.047,1.698,0x716a5e,6)
     })
   }
   function doors(t,x,y,z,upper=false){
     const {G,B,image}=t
     G(x,y,z,0,()=>{
       B(0,1.461,0,2.418,2.936,.146,0x524f4b,1)
       for(let d of S){
         B(d*.509,1.354,.096,.988,2.702,.064,0x91908b,1)
         B(d*.926,1.317,.147,.047,2.598,.027,0x827973,7)
       }
       B(0,2.784,.092,.461,.143,.084,ink,7)
       image(upper?'floor4':'floor1',0,2.771,.151,.381,.151)
       B(1.478,1.424,.086,.131,.391,.067,0x59524d,1)
       B(1.479,1.437,.128,.091,.184,.031,0x79e4f5,2)
     })
   }
   function lobby(){
     const {B,R,G,image,near}=g
     B(X,-.097,21.437,6.249,.282,18.391,0xc0b8ac,4)
     B(X,15.878,24.317,6.379,.182,12.516,wall,3)
     B(55.294,7.821,21.573,.248,16.457,18.426,0xd3d2cb,3)
     B(61.364,7.817,21.529,.113,16.191,18.011,wall,3)
     B(X,3.879,12.381,6.026,8.238,.299,0xa79a86,3)
     B(X,3.063,8.443,6.257,9.494,7.713,0x69645b,15)
     B(X,6.433,15.478,6.173,.275,6.522,wall,3)
     B(X,11.163,18.633,6.087,9.491,.271,0xc3b7a4,15)
     B(60.017,5.721,18.06,2.759,11.963,5.06,0x9d7f61,1)
     B(60.313,6.561,21.181,2.018,13.524,1.782,wall,3)
     for(let s of S){
       B(nX+s*.803,.637,19.899,.182,1.197,1.351,steel,1)
       B(nX+s*.802,1.238,19.897,.216,.08,1.347,ink,7)
       B(nX+s*.803,1.287,20.352,.14,.029,.208,0x93f0e1,2)
       B(nX+s*1.392,5.403,23.676,.082,.067,9.033,light,2)
       doors(g,58.38+s*1.263,.044,12.628)
     }
     B(59.911,1.013,24.043,2.511,.708,.762,0x92918b,1)
     B(59.909,.428,24.036,2.472,.527,.717,0x858580,1)
     B(59.903,.178,24.103,2.398,.11,.698,light,2)
     B(59.376,1.176,24.264,1.448,.509,.429,wall,3)
     B(59.653,1.498,24.188,1.973,.104,.73,0x746b62,1)
     B(60.682,.651,23.724,.781,1.069,1.477,steel,1)
     B(59.578,1.707,24.035,.588,.338,.072,ink,7)
     B(59.583,1.708,24.081,.531,.28,.032,0x34343b,7)
     G(55.647,0,24.253,H,()=>{
       B(0,3.284,-.107,5.057,3.214,.123,wall,3)
       image('n1560',0,3.742,.009,4.477,2.003,0,22)
       image('street',.519,2.601,.014,3.144,.407,0,22)
     })
     for(let s of S){
       const x=X+s*2.923
       B(x,.149,21.553,.221,.197,17.707,steel,1)
       B(x,5.233,24.588,.229,.087,11.937,light,2)
       if(near)for(let j=0;j<=6;j++)B(x,3.211,14.295+j*2.282,.157,6.241,.019,0x938a7a,1)
     }
     if(near){
       // A long floating crystal light cuts through the marble hall.
       B(nX,6.977,23.198,1.326,.148,9.248,steel,1)
       B(nX,6.859,23.194,1.146,.103,8.983,ice,2)
       for(let i=0;i<6;i++)for(let j=0;j<42;j++){
         const x=nX-.554+i*.215,z=18.858+j*.213
         const y=6.479+.144*cos(i*.774+j*1.519)
         B(x,y,z,.133,.643,.114,(i+j)%4?ice:pearl,(i+j)%6?8:2,.785)
       }
       for(let u of [19.333,27.102])R(nX,7.021,u,nX,15.871,u,.026,steel,1,5)
       for(let j=0;j<11;j++){
         const z=19.078+j*.387
         B(58.651,3.009,z,.042,5.695,.026,brass,1)
       }
     }
   }
   function skyline(){
     const {B,plate,near}=e,W=36.151
     B(43.322,16.158,21.174,W,.321,18.739,0xbdb19f,4)
     B(43.304,19.507,21.174,W,.113,18.743,0xccc8b9,3)
     B(43.409,17.844,11.999,36.231,3.212,.151,ivory,3)
     B(43.284,17.841,30.464,36.119,3.067,.04,pane,9)
     B(43.297,16.517,30.452,36.279,.391,.184,0x978d7f,1)
     B(43.291,19.302,30.487,36.261,.283,.174,steel,1)
     for(let i=0;i<=14;i++)B(25.281+i*2.572,17.978,30.534,.079,3.137,.182,steel,1)
     if(near)B(43.312,18.831,30.541,36.259,.058,.166,0x594f48,1)
   }
   function sky(){
     const {B,G,R,P,image,trim,near}=t
     G(0,skyDeck,0,0,()=>{
       B(46.421,1.576,14.282,17.652,3.181,4.473,0xbcae9f,3)
       B(55.27,1.543,14.315,.143,3.119,4.292,0xc9bba9,3)
       B(57.271,1.453,12.132,2.011,2.893,.12,steel,1)
       doors(t,nX,0,12.299,true)
       for(let j=0;j<4;j++)doors(t,39.624+j*3.646,0,16.538,true)
       B(46.334,2.991,16.524,17.228,.103,.231,pearl,2)
       G(25.296,0,21.423,H,()=>{
         B(0,1.611,.001,18.346,3.174,.121,0xede3ca,3)
         image('actors',1.069,1.728,.079,6.209,.937,0,22)
         image('lobby',1.069,1.004,.081,3.286,.439,0,22)
       })
       B(31.373,1.493,12.143,10.591,2.834,.124,0x322a28,7)
       trim(31.372,1.511,12.256,10.589,2.816,bronze,1,.072,.117)
       // Original enamel mural spans the inner wall of the upper lobby.
       const palette=[0x24679b,0xc53328,0xee9f25,0x1a8381,0x212c4a,0xe3d09d,0x5a9ca2,0x8f3b48]
       for(let j=0;j<9;j++)for(let i=0;i<34;i++){
         const x=26.449+i*.297,y=.356+j*.293
         const c=palette[abs(round(9*cos(i*.296)+j*1.13+i+2*sin(i*.357+j*.271)))%8]
         B(x,y,12.241,.286,.289,.091,c,7,.197*cos(j*2.796),.21*sin(i*4.129),.109*cos(i+j))
       }
       for(let o of desks){
         const {x,z,w,d}=o
         for(let s of S)B(x+s*w*.337,.186,z,.174,.338,d-.181,steel,1)
         B(x,.399,z,w,.239,d,0x925631,5)
         for(let j=0;j<6;j++)B(x,.522,z+d*((j+.5)/6-.5),w-.096,.076,d/6-.044,0xb87446,5)
       }
       for(let i=0;i<7;i++)for(let j=0;j<3;j++){
         const x=27.429+4.988*i,z=14.627+j*6.786
         B(x,3.081,z,4.319,.1,.249,0x948572,1)
         B(x,3.018,z,4.213,.077,.139,pearl,2)
       }
       G(61.277,0,22.172,-H,()=>{
         B(0,1.491,.026,13.842,2.918,.173,0x785c47,5)
         B(0,1.478,.159,13.622,2.813,.143,0x282736,7)
         image('n1560',0,1.684,.313,4.876,1.633,0,21)
         image('street',.33,.681,.316,3.198,.324,0,21)
         for(let j of S)for(let i=0;i<12;i++){
           const x=j*(2.621+i*.338),h=2.221+.511*sin(i*.613)
           B(x,h*.5+.091,.27,.107,h,.171,0xb4895e,1)
           if(i%3===1)B(x+.117,h*.5+.231,.222,.041,h-.451,.099,pearl,2)
         }
       })
       for(let s of S){
         B(25.474,1.582,20.362+5.126*s,.146,3.122,.127,gold,1)
         B(25.524,1.617,20.362+5.288*s,.121,3.078,.068,light,2)
       }
       for(let [x,z] of [[26.434,13.246],[26.422,28.913],[59.909,28.669],[56.428,17.386]]){
         R(x,.019,z,x,.682,z,.398,0x5f554b,3,10)
         R(x,.647,z,x,.722,z,.347,0x48382a,0,10)
         for(let i=0;i<14;i++){
           const a=i*2.399,r=.227+.472*(i%8)/8,h=1.247+.861*(i%6)/6
           const u=sin(a),v=cos(a),m=x+u*r*.571,n=z+v*r*.571
           R(x,.66,z,m,h-.217,n,.017,0x57643b,0,4)
           t.O(m,h,n,.11,.03,.291,i%3?0x566e46:0x386248,0,a,-.768,0,5)
         }
       }
       B(43.539,3.091,28.901,35.745,.138,.247,0x847765,1)
       B(43.539,3.009,28.914,35.611,.058,.171,light,2)
     })
   }
   k.phases(wedge,lobby,skyline)
   if(e.near)k.phases(sky)
 }
 function northArchitecture(zone,lot,lod){
   const e=zone(0),g=lod?e:zone(1),t=lod?e:zone(2),s=lod?e:zone(3)
   e.k.phases(
     function offices(){equityTower(e)},
     function light(){millerStack(e)},
     function stone(){millerFront(e)},
     function gifts(){giftFloor(lod?e:zone(5),e)},
     function embassy(){embassyLobby(e,t)},
     function stadium(){embassyHall(lod?e:zone(4))},
     function keepsakes(){e.G(0,0,souvenirs.z,-H,()=>showroom(g,e,souvenirs))},
     function returnBay(){e.G(trading.z,0,30.607,0,()=>showroom(g,e,trading))},
     function equity(){equityLobby(e,g,s)})
 }
 // A tiny original broadcast for the LED wall. Each shirt carries only
 // the two fictional team colours. Positions are on the pitch in metres.
 // Compute motion once when this screen is drawn; no playing video, DOM
 // animation, persistent interval or separate rendering pass is needed.
 function broadcast(k){
   const T=k.T
   if(k.shared.embassySport)return k.shared.embassySport
   const clock=k.time||{value:0}
   const ball=new T.Vector3(),pan=new T.Vector2(),players=Array.from({length:22},()=>new T.Vector3())
   const m=k.shared.embassySport=new T.ShaderMaterial({
     side:T.DoubleSide,uniforms:{ball:{value:ball},pan:{value:pan},players:{value:players}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       varying vec2 st;
       void main(){
         st=uv;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       uniform vec3 ball;
       uniform vec2 pan;
       uniform vec3 players[22];
       varying vec2 st;
       float seed(vec2 a){
         vec3 p=fract(a.xyx*vec3(.181,.153,.197));
         p+=dot(p,p.yzx+17.114);
         return fract((p.x+p.y)*p.z);
       }
       float line(vec2 x,vec2 a,vec2 b,float r,float aa){
         vec2 q=b-a;
         float f=clamp(dot(x-a,q)/max(.000001,dot(q,q)),0.,1.);
         return 1.-smoothstep(r-aa,r+aa,length(x-a-f*q));
       }
       float rect(vec2 p,vec2 a,vec2 b,float r,float aa){
         vec2 q=abs(p-a)-b;
         float d=length(max(q,0.))+min(max(q.x,q.y),.0);
         return 1.-smoothstep(r-aa,r+aa,abs(d));
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec2 local=(st-.5)*vec2(51.,36.);
         local.x*=1.+.4*(st.y-.5);
         vec2 p=local+pan;
         float aa=max(.027,min(.21,fwidth(p.x)*.457));
         vec2 u=vec2(abs(p.x-50.),abs(p.y));
         float stripe=step(.5,fract(p.x/9.));
         vec3 lime=vec3(.184,.45,.073),chalk=vec3(.846,.929,.8);
         vec3 c=lime*(.82+.122*stripe+.137*seed(floor(p*2.)));
         float mid=abs(length(p-vec2(50.,0.))-8.7);
         float touch=min(abs(u.x-50.),abs(u.y-23.));
         float arc=abs(length(vec2(u.x-39.2,u.y))-8.);
         float box=rect(u,vec2(42.3,0.),vec2(7.7,15.61),.077,aa);
         box=max(box,rect(u,vec2(47.39,0.),vec2(2.61,8.6),.081,aa));
         float f=min(min(touch,mid),min(u.x,u.x<34.5?arc:100.));
         float dots=min(length(vec2(u.x-39.3,u.y)),length(u));
         c=mix(c,chalk,max(box,1.-smoothstep(.084-aa,.084+aa,min(f,dots-.092))));
         if(u.x>52.7||u.y>24.){
           vec2 block=floor(p*vec2(2.3,3.4));
           vec3 crowd=mix(vec3(.019,.026,.038),vec3(.466,.172,.092),seed(block));
           if(seed(block.yx)>.74)crowd+=vec3(.171,.223,.332);
           c=mix(crowd,mix(vec3(.827,.126,.104),vec3(.078,.26,.89),step(.49,fract((p.x+p.y)*.092))),
             1.-smoothstep(24.,26.7,max(u.x-28.7,u.y)));
         }
         if(u.x>49.95&&u.x<52.61&&u.y<4.241){
           vec2 cell=abs(fract(p*3.71)-.5);
           c=mix(c,chalk,.441*step(.413,max(cell.x,cell.y)));
         }
         c=mix(c,chalk,rect(u,vec2(51.201,0.),vec2(1.187,4.181),.101,aa));
         for(int i=0;i<22;i++){
           vec2 q=p-players[i].xy;
           if(abs(q.x)>1.462||q.y<-.666||q.y>2.791)continue;
           float stride=players[i].z;
           float shade=line(q,vec2(-.057,.01),vec2(.912,.247),.273,aa);
           c*=1.-.339*shade;
           bool home=i<11;
           vec3 shirt=home?vec3(.911,.054,.021):vec3(.97,.964,.938);
           vec3 socks=home?vec3(.92,.881,.591):vec3(.066,.186,.65);
           vec3 shorts=home?vec3(.086,.017,.039):vec3(.039,.074,.224);
           if(i==0||i==11)shirt=vec3(.831,.849,.072);
           float phase=abs(stride);
           float legs=max(line(q,vec2(.061,.962),vec2(.407*stride,0.),.106,aa),
             line(q,vec2(-.075,.962),vec2(-.419*stride,.187*phase),.117,aa));
           c=mix(c,socks,legs);
           float arms=line(q,vec2(-.448*stride,1.042),vec2(.478*stride,1.759),.108,aa);
           c=mix(c,shirt,arms);
           c=mix(c,shorts,line(q,vec2(-.059,.884),vec2(.063,1.063),.274,aa));
           c=mix(c,shirt,line(q,vec2(.0,1.272),vec2(.047,1.803),.272,aa));
           float head=1.-smoothstep(.217-aa,.231+aa,length(q-vec2(.066,2.217-.129*phase)));
           c=mix(c,vec3(.136,.065,.029),head);
         }
         c*=1.-.29*(1.-smoothstep(.121,.327,length(p-ball.xy)));
         c=mix(c,vec3(1.532),1.-smoothstep(.218-aa,.247+aa,length(p-ball.xy-vec2(0.,ball.z))));
         c*=.986+.026*cos(st.y*2191.);
         c*=1.-.26*dot(st-.5,st-.5);
         gl_FragColor=vec4(c*1.21,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   // A dribble, switch to the wing, cross and shot. Mirror the move on
   // alternate plays to reverse possession after the replay wipe.
   const plan=[[0,41,3,5],[2.14,47,7,5],[3.314,55,16,7],[5.705,65,18.31,7],
     [7.294,69,-5,8],[9.503,76,-6.49,8],[10.713,84,-16,6],
     [12.475,91,-15,6],[13.952,89.21,2.81,10],[14.743,97.717,2.89,11],
     [16.678,96.228,1.071,11],[18.934,73.149,-8.664,14],[21.333,59,-3,14]]
   const shape=[[0,0],[.17,-8],[.221,5],[.253,12],[.351,-12],[.461,4],
      [.672,-15],[.497,17],[.609,-6],[.788,8],[.892,1.778]]
   let previous=-1
   m.onBeforeRender=()=>{
     const time=clock.value
     if(time===previous)return
     previous=time
     const t=time%21.333,mirror=floor(time/21.333)%2
     let j=1
     while(j<plan.length-1&&plan[j][0]<t)j++
     const [a,x,z,n]=plan[j-1],[b,X,Z,N]=plan[j]
     const f=clamp((t-a)/(b-a)),q=n===N?f:1-(1-f)**1.291
     const px=x+q*(X-x),pz=z+q*(Z-z)
     const bx=mirror?100-px:px,bz=mirror?-pz:pz
     const lob=abs(Z-z)>12?2.6:n!==N?1:.088
     ball.set(bx,bz,.191+lob*4*q*(1-q))
     pan.set(50+clamp(bx-50,-32.44,32.44)*.971,bz*.441+2.448)
     for(let i=0;i<22;i++){
       const id=mirror?(i+11)%22:i,local=id%11
       const [s,h]=shape[local]
       let u=local?s*56+16+(px-31)*.42:2.363,v=local?h+.157*pz:pz*.26
       if(id>=11){
         u=local?100-s*49+(px-74)*.282:97.643
         v=-v*.949
       }
       u+=1.71*sin(.821*t+i*1.676)
       v+=1.587*cos(.827*t+i*2.304)
       if(n===id){const r=n===N?1:(1-f)**.416;u+=r*(px-u-.612);v+=r*(pz-v-.291)}
       else if(N===id){const r=1-(1-f)**2.137;u+=r*(X-u-.682);v+=r*(Z-v-.163)}
       players[i].set(mirror?100-u:u,mirror?-v:v,sin(t*9.376+i*1.412))
     }
   }
   m.name='Embassy • East vs West';m.userData.noShadow=true;m.userData.eastBroadway=2
   return m
 }
 function match(t,x,y,z,w,h,heading,score=false){
   const {k,G,B,image}=t
   G(x,y,z,heading,()=>{
     B(0,0,-.108,w+.197,h+.192,.177,jet,7)
     const g=new k.T.PlaneGeometry(w,h)
     k.add(g,broadcast(k))
     if(score){
       image('home',-w*.311,h*.403,.029,w*.307,h*.097)
       B(-w*.431,h*.341,.031,w*.067,h*.024,.023,0xc61524,2)
       B(-w*.192,h*.341,.031,w*.067,h*.024,.023,0x336fa4,2)
     }
   })
 }
 function embassyLobby(e,t){
   const {G,B,R,O,pipe,hoop,k,near,plate,join,image,trim,sheet}=t
   const pitch=2.843,oak=0x663b25,light=0xffe5ab,dark=0x22211f
   function marquee(){
     const {G,B,R,pipe,hoop,image,near}=e
     G(-.018,0,pitch,-H,()=>{
       B(0,5.971,.084,5.556,4.038,.182,0x1a1b20,17)
       B(0,3.601,.253,5.428,1.026,.388,0x131619,7)
       image('slogan',0,3.701,.476,5.217,.416,0,21)
       for(let d of S){
         B(d*2.443,1.844,.127,.677,3.713,.443,0x17181b,25)
         image('pele',d*2.435,2.083,.359,.646,.268,0,21)
         image('soccer',d*2.435,1.872,.358,.629,.092,0,21)
       }
       B(0,4.483,2.57,5.401,.343,4.919,0x1e2122,7)
       B(0,5.701,4.804,5.386,2.619,.46,0x0e1316,25)
       image('pele',0,6.034,5.089,5.31,2.03,0,26)
       image('soccer',0,4.892,5.104,3.987,.478,0,21)
       for(let s of S){
         B(s*2.571,5.658,2.568,.181,2.463,4.724,0x13171c,25)
         image('pele',s*2.723,5.937,2.582,4.467,1.562,s*H,26)
         image('soccer',s*2.726,4.966,2.583,3.831,.418,s*H,21)
         B(s*2.687,5.721,4.982,.083,2.457,.148,steel,1)
         R(s*2.281,6.803,.197,s*2.282,6.767,4.731,.077,steel,1,6)
       }
       if(!near)return
       R(0,4.307,2.524,0,4.273,2.524,1.873,ivory,8,28)
       hoop(0,4.255,2.524,1.874,.059,jet,1,22)
       const pentagon=arc(0,4.244,2.524,.838,.213,.213+TAU,5)
       pipe(pentagon,.041,jet,7,5)
       for(let i=0;i<5;i++){
         const p=pentagon[i]
         R(...p,p[0]*2.211,p[1],2.524+(p[2]-2.524)*2.211,.037,jet,7,5)
       }
       for(let j=0;j<18;j++){
         const a=j*TAU/18
         const x=2.233*sin(a),z=2.531+2.123*cos(a)
         R(x,4.316,z,x,4.256,z,.072,light,2,6)
       }
     })
   }
   function frame(){
     const before=17.966,end=28.992
     B(9.038,-.042,pitch,18.319,.172,5.394,0x302e2d,4)
     B(2.871,3.473,pitch,5.999,.133,5.298,ink,7)
     B(11.904,4.624,pitch,12.164,.131,5.353,0xdfd2bb,3)
     B(23.465,5.511,pitch,11.054,.176,5.324,0xd5c4aa,3)
     B(14.594,6.977,pitch,28.983,1.993,5.46,0x3b332e,15)
     for(let s of S){
       const z=pitch+s*2.619
       B(14.598,2.891,z,29.27,6.418,.248,0x965d39,5)
       B(11.967,2.264,z-.196*s,12.031,4.608,.152,0xb69e83,3)
       B(3.051,1.851,z-.249*s,6.224,3.782,.24,ink,7)
       B(11.879,4.26,z-.297*s,12.194,.483,.316,oak,25)
       B(11.884,3.914,z-.361*s,12.169,.173,.228,brass,1)
       B(11.845,4.442,z-.403*s,11.924,.145,.254,brass,1)
       B(23.471,5.072,z-.191*s,10.911,.635,.251,oak,25)
       B(23.368,4.632,z-.332*s,10.911,.127,.143,brass,1)
       B(23.493,5.279,z-.418*s,10.876,.107,.172,gold,1)
     }
     for(let x of [5.899,before]){
       G(x,0,pitch,-H,()=>{
         B(0,4.241,-.087,5.401,1.783,.387,0x785138,5)
         B(0,3.519,.029,5.376,.274,.418,bronze,1)
         B(0,3.953,.128,4.937,.496,.034,light,8)
         for(let j=-6;j<=6;j++)B(j*.367,3.969,.169,.041,.503,.055,bronze,1)
         for(let s of S){
           B(s*2.11,1.922,.017,.923,3.866,.37,0x785335,5)
           B(s*1.619,1.733,.178,.087,3.521,.207,brass,1)
           B(s*1.614,1.736,-.568,.034,3.396,1.447,pane,9)
           B(s*1.628,1.727,-1.259,.083,3.443,.085,brass,1)
         }
       })
     }
     // The restored outer lobby tile is dark with a pale open grid.
     for(let i=0;i<8;i++)B(6.057+i*1.69,.055,pitch,.049,.017,4.746,marble,3)
     for(let q of S)B(11.851,.064,pitch+.759*q,11.832,.014,.049,marble,3)
     for(let x of [1.038,2.968,4.814]){
       B(x,3.397,pitch,.173,.228,4.681,jet,1)
       B(x,3.281,pitch,.123,.064,4.361,0xb9f1d9,2)
     }
     for(let s of S){
       if(near)match(t,3.049,1.857,pitch+s*2.122,5.412,2.593,s>0?PI:0)
       else B(3.048,1.846,pitch+s*2.113,5.39,2.608,.141,0x487930)
       if(near)model(t,1.142,.049,pitch+1.491*s,s>0?7:0,-H-s*.391)
     }
     for(let [x,X]of [[18.049,21.443],[21.443,28.669],[28.669,end+.113]]){
       const q=v=>[[v,slope(v),.311],[v,slope(v),5.431]]
       join(q(x),q(X),0xa49a8a,6)
     }
   }
   function chandelier(x,y){
     G(x,y,pitch,0,()=>{
       R(0,-.731,0,0,.133,0,.059,brass,1,7)
       R(0,-.089,0,0,.021,0,.229,brass,1,9)
       hoop(0,-.726,0,.364,.044,brass,1,12)
       hoop(0,-.948,0,.281,.039,gold,1,12)
       O(0,-.821,0,.239,.397,.237,light,8,0,0,0,10)
       for(let i=0;i<10;i++){
         const a=i*TAU/10,x=sin(a),z=cos(a)
         R(x*.098,-.442,z*.098,x*.371,-.693,z*.371,.014,gold,1,5)
         O(x*.374,-.581,z*.374,.043,.096,.043,ice,2,0,0,0,5)
         B(x*.342,-.843,z*.342,.069,.181,.057,light,8,a,.15)
         B(x*.231,-1.003,z*.231,.071,.171,.06,ice,2,a,.29)
       }
     })
   }
   function displays(s){
     for(let j=0;j<4;j++){
       const x=7.436+j*2.871,z=pitch+s*2.251
       G(x,0,z,s>0?PI:0,()=>{
         B(0,2.517,.033,2.619,2.737,.169,marble,3)
         trim(0,2.433,.144,2.17,2.331,brass,1,.154,.115)
         image(['pitch','metro','dusk','alloy'][(j+s+4)%4],0,2.431,.221,1.839,1.995)
         B(0,.786,.012,2.098,.954,.263,bronze,25)
         B(0,1.309,.231,2.331,.121,.216,sand,15)
         for(let d of S){
           const u=d*1.379
           B(u,2.299,.031,.143,4.672,.213,0xb29575,3)
           B(u,3.571,.216,.276,.197,.236,sienna,3)
         }
       })
       if(j===0||j===2){
         G(x,0,z-.724*s,s>0?PI:0,()=>{
           B(0,.288,0,1.085,.491,.737,0x17181c,7)
           B(0,.559,0,1.121,.082,.707,0x393b3f,1)
           model(t,0,.601,0,(j+8+s)%8,.618*s)
           for(let d of S){
             for(let i of [-.068,.068])B(d*.561,1.871,i-.119,.031,3.724,.033,silver,1)
             for(let i=0;i<8;i++){
               const y=.274+i*.421
               R(d*.561,y,-.187,d*.561,y+.35,-.051,.014,steel,1,4)
             }
           }
           B(0,3.734,-.123,1.192,.069,.214,steel,1)
           B(0,3.594,.041,.526,.174,.305,jet,1,0,.156)
           for(let d of S)B(d*.113,3.479,.143,.129,.046,.144,light,2)
         })
       }
     }
     for(let j=0;j<3;j++){
       const x=19.893+j*3.523,z=pitch+s*2.332
       G(x,slope(x),z,s>0?PI:0,()=>{
         B(0,2.016,.031,3.389,3.861,.189,oak,5)
         if(j<2||s<0){
           trim(0,2.226,.161,3.177,2.316,brass,1,.117,.153)
           image(['metro','dusk','pitch'][(s+1+j)%3],0,2.221,.207,2.873,2.122)
           B(0,.714,.213,2.922,.687,.123,bronze,25)
         }
         for(let d of S){
           B(d*1.718,2.163,.108,.257,4.401,.312,0x85512f,5)
           B(d*1.714,3.994,.268,.363,.293,.137,brass,1)
         }
       })
     }
     if(s>0)return
     for(let i=0;i<2;i++){
       const x=19.748+1.849*i
       B(x,.614,1.411,1.391,1.129,.821,jet,7)
       B(x,1.179,1.414,1.481,.143,.889,0x4c443a,1)
       B(x,1.403,1.484,.486,.327,.088,ink,7)
       B(x,1.396,1.431,.387,.262,.039,0x476379,2)
     }
   }
   k.phases(marquee,frame)
   if(near)k.phases(function northWall(){displays(-1)},function southWall(){displays(1)},
     function drops(){chandelier(9.217,4.591);chandelier(14.691,4.591);chandelier(21.284,5.49);chandelier(26.618,5.49)})
 }
 function embassyHall(t){
   const {G,B,O,R,P,k,image,trim,join,near,plate,pipe,hoop}=t
   const wall=0xe4dfd5,bone=0xf2e8cf,cream=0xffedbe,light=0xe3edff
   const X=38.701,Z=centerZ,Ht=7.288
   function rotunda(){
     B(41.943,7.596,Z,26.171,.615,18.312,0xd9d8ce,3)
     B(29.031,3.761,11.871,.156,7.747,13.094,wall,3)
     B(29.09,6.321,2.841,.267,1.986,5.204,wall,3)
     B(54.913,3.711,Z,.263,7.752,18.193,wall,3)
     B(41.694,-.066,Z,25.86,.211,18.283,0x373539,6)
     B(36.948,.507,Z,16.337,1.014,18.109,0x514942,7)
     B(38.461,1.019,Z,13.139,.021,13.947,0x6c913e,27)
     B(50.825,.043,Z,6.608,.026,16.045,0x5f7d36,27)
     B(49.814,.054,Z,4.362,.012,.102,0xe6e4be,4)
     for(let d of S){
       B(41.785,3.855,Z+9.024*d,25.98,8.126,.211,wall,3)
       B(41.752,6.943,Z+8.791*d,26.047,.376,.384,0xcfc4ae,15)
       B(41.801,6.677,Z+8.598*d,26.07,.104,.227,bone,15)
       B(41.856,6.779,Z+8.47*d,26.036,.058,.124,cream,2)
       B(41.94,7.174,Z+8.441*d,26.024,.109,.211,ivory,3)
       const ze=Z+d*6.067
       t.edge(48.324,Z+d*9.099,54.879,ze,w=>{
         B(0,3.84,0,w,7.491,.211,wall,3)
         B(0,6.653,0,w+.058,.251,.51,ivory,3)
       })
     }
     for(let x of [29.284,54.523]){
       B(x,6.897,Z,.481,.317,17.311,sand,15)
       B(x,6.694,Z,.598,.137,17.436,wall,3)
       B(x,6.719,Z,.753,.047,17.386,cream,2)
     }
     // Coffered central medallion at the original projection hall.
     R(X,7.203,Z,X,7.282,Z,3.639,0xc4b28f,3,near?48:24)
     R(X,7.102,Z,X,7.204,Z,3.291,0x6c492a,5,near?48:24)
     R(X,7.074,Z,X,7.113,Z,2.871,0x99743c,1,near?48:24)
     R(X,7.041,Z,X,7.083,Z,2.488,0xbb9967,8,near?48:24)
     R(X,7.004,Z,X,7.056,Z,2.217,0x995623,5,near?48:24)
     R(X,6.988,Z,X,7.018,Z,.569,bronze,1,20)
     if(near){
       hoop(X,7.168,Z,3.512,.067,marble,15,36)
       hoop(X,7.044,Z,2.758,.054,gold,1,32)
       for(let i=0;i<22;i++){
         const a=i*TAU/22
         R(X+.563*sin(a),6.997,Z+.563*cos(a),X+2.673*sin(a),7.078,Z+2.673*cos(a),.031,gold,1,4)
       }
     }
   }
   function lamps(){
     for(let x of [31.827,38.693,45.964,51.324])for(let s of S){
       const z=Z+s*5.358
       R(x,7.19,z,x,7.296,z,1.026,0xd0c4a5,15,16)
       R(x,7.113,z,x,7.202,z,.792,bronze,1,16)
       R(x,7.041,z,x,7.123,z,.741,cream,2,16)
       if(near){
         R(x,6.931,z,x,7.046,z,.182,brass,1,10)
         for(let i=0;i<12;i++){
           const a=i*TAU/12
           R(x,6.942,z,x+.771*sin(a),7.07,z+.771*cos(a),.021,bronze,1,4)
         }
         for(let i=0;i<8;i++){
           const a=i*TAU/8
           O(x+1.268*sin(a),7.239,z+1.268*cos(a),.164,.074,.272,ivory,15,a,0,0,5)
         }
       }
     }
   }
   function bleacher(){
     const dx=(stepsEnd-stepsStart)/6,dy=(sales-pavement)/6
     for(let i=0;i<6;i++){
       const x=stepsStart+dx*(i+.5),y=sales-(i+1)*dy
       B(x,y-.013,Z,dx+.003,.026,1.883,0x577535,6)
       B(x-dx*.49,y+.076,Z,.031,dy,1.862,0x242427,7)
       B(x-dx*.396,y+.009,Z,.057,.022,1.857,ink,1)
       B(x,y+.014,Z,dx,.016,.084,0xeeeee1,0)
     }
     for(let s of S){
       const z=Z+s*3.558
       for(let j=0;j<2;j++){
         const x=46.966-j*1.228,y=.521+j*.486
         B(x,.5*y,z,1.237,y,5.204,0xca9866,5)
         B(x,y+.021,z,1.281,.049,5.262,0xe5c094,5)
         B(x+.619,y-.046,z,.039,.071,5.236,0x865b36,5)
       }
       B(stepsStart-.138,1.539,z,.061,1.054,5.222,ink,29)
       for(let j=-2;j<=2;j++)B(stepsStart-.147,1.507,z+j*1.287,.077,1.139,.066,ink,7)
       B(stepsStart-.141,2.089,z,.077,.061,5.281,jet,7)
       R(stepsStart-.053,2.034,Z+s*.916,stepsEnd+.022,1.174,Z+s*.916,.044,silver,1,7)
       R(stepsEnd,1.193,Z+s*.914,stepsEnd,.043,Z+s*.914,.039,steel,1,6)
       B(stepsStart-.17,1.508,Z+s*.94,.122,1.157,.083,jet,1)
       // The outside edges behind the stands are not a walkable drop.
       B(45.884,.689,Z+s*7.314,2.741,1.348,2.677,0x373537,7)
       B(46.178,1.411,Z+s*7.319,2.672,.191,2.534,0x484442,17)
     }
   }
   function stage(){
     match(t,54.089,4.114,Z,9.425,5.181,-H,true)
     B(54.379,4.114,Z,.384,5.668,9.794,ink,7)
     B(54.005,6.904,Z,.081,.055,9.644,light,2)
     for(let s of S){
       B(54.218,3.426,Z+s*5.145,.343,1.387,.493,ink,7)
       B(49.597,1.519,Z+s*5.613,3.638,3.026,.37,ink,25,-s*.353)
       G(49.667,0,Z+s*5.218,s>0?PI-.353:.353,()=>{
         B(0,2.796,0,3.607,.421,.141,ink,7)
         image('jersey',0,2.797,.093,2.897,.379)
         for(let j=0;j<4;j++){
           const y=.451+j*.548
           B(0,y,.081,3.423,.063,.382,jet,7)
           B(0,y+.042,.277,3.36,.036,.039,light,2)
           if(near)for(let a=-3;a<=3;a++){
             B(a*.449,y+.104,.123,.371,.138,.277,colors[(a+5+j)%8],6)
             folded(t,a*.449,y+.173,.12,a+5+j,.366,.297)
           }
         }
       })
     }
     const count=16
     for(let i=0;i<count;i++){
       const a=(i+.5-count*.5)*.081
       const z=Z+7.438*sin(a),x=45.237+7.438*cos(a)
       B(x,.629,z,.751,1.143,.617,ink,25,-a)
       B(x,1.198,z,.796,.124,.636,steel,1,-a)
       if(near){
         B(x-.131,.784,z,.711,.543,.478,colors[(i+5)%8],6,-a)
         const b=colors[(i*3+2)%8]
         O(x,1.458,z,.211,.211,.211,b,48,0,0,0,13)
       }
     }
   }
   function side(s){
     for(let j=0;j<3;j++)k.phases(function display(){
       const x=32.186+j*5.721,z=Z+8.759*s
       G(x,0,z,s>0?PI:0,()=>{
         B(0,3.864,.133,5.491,4.973,.114,0x9d8369,3)
         portico(t,5.219,1.291,5.028,1.147,6.538,.171,ivory,wall)
         B(0,5.478,.217,4.749,.213,.087,0x997b56,1)
         for(let d of S){
           B(d*2.729,3.721,.048,.262,5.891,.481,marble,15)
           B(d*2.684,5.421,.257,.326,.243,.312,wall,15)
           B(d*2.294,4.516,.351,.178,.571,.178,gold,1)
           B(d*2.294,4.699,.348,.188,.274,.186,cream,2)
         }
         image('bay',0,3.614,.238,4.994,3.602,0,28)
         B(0,2.231,.729,5.291,2.632,1.011,0x16181d,25)
         B(0,3.685,.851,5.293,.318,.986,ink,7)
         B(0,3.541,1.376,5.054,.082,.061,light,2)
         B(0,1.174,1.137,5.203,.261,.647,ink,7)
         if(j!==1){
           hang(k,5,index=>{
             const i=index-2
             shirt(t,i*.954,2.919,1.357,(i+j+4)%8)
             B(i*.953,1.783,1.324,.832,.056,.392,steel,1)
             for(let s of S){
               const ix=i*.953+s*.201
               B(ix,1.911,1.34,.364,.188,.302,colors[(i+j+4)%8],6)
               folded(t,ix,2.01,1.346,i+j+4,.373,.324)
               boot(t,ix,1.334,1.312,colors[(i+j+6)%8],s)
             }
           })
           k.phases(function labels(){
             image('new',0,3.724,1.362,3.481,.302)
             B(0,3.356,1.354,4.839,.054,.051,steel,1)
           })
         }else{
           for(let k=0;k<4;k++){
             const y=1.657+k*.474
             B(0,y,1.276,4.832,.068,.388,steel,1)
             for(let i=-4;i<=4;i++){
               const x=i*.497,c=colors[(i+k+4)%8]
               boot(t,x,y+.037,1.361,c,i%2?1:-1)
             }
           }
           image('boots',0,3.714,1.373,3.891,.302)
           for(let d of S)B(d*2.73,2.609,1.346,.081,3.206,.086,pearl,2)
           B(0,4.197,1.357,5.544,.079,.088,pearl,2)
         }
       })
     })
     for(let a of [29.878,45.366])k.phases(function ends(){
       const z=Z+6.981*s
       for(let d of S)B(a+.263*d,3.179,z,.072,4.492,.077,ink,7)
       for(let j=0;j<8;j++)R(a-.24,1.177+j*.481,z,a+.24,1.596+j*.481,z,.021,ink,7,4)
       B(a,5.576,z,1.324,.748,.271,0x282a2e,7,0,.273*s)
       for(let i=-3;i<=3;i++)for(let j of S)
         B(a+i*.167,5.609+j*.163,z-s*.148,.127,.234,.117,ice,2,0,.273*s)
     })
   }
   function stands(o){
     const {x,z,w,d,n,angle}=o
     G(x,sales,z,angle,()=>{
       const width=w>d?w:d
       B(0,.103,0,width-.061,.128,.591,ink,7)
       for(let s of S){
         B(s*(width*.5-.277),.841,0,.046,1.571,.042,steel,1)
         B(s*(width*.5-.277),.178,0,.05,.075,.661,steel,1)
       }
       B(0,1.632,0,width,.056,.056,steel,1)
       const m=floor(width/.247)
       hang(k,m,i=>{
         const u=(i-(m-1)*.5)*(width-.664)/m
         shirt(t,u,1.123,0,n+floor(i*.41),H+.059*sin(i),true,'rail')
       })
       k.phases(function caps(){
         for(let s of S)shirt(t,s*(width*.5-.117),1.19,-.027,n+s+2,s*H)
       })
     })
   }
   function west(){
     const x=29.441
     B(x,2.237,11.643,.932,2.651,11.278,ink,25)
     B(x+.168,3.692,11.648,.884,.408,11.398,jet,7)
     B(x+.557,3.47,11.673,.071,.062,11.109,light,2)
     hang(k,12,j=>{
       const z=6.717+j*.891
       shirt(t,x+.641,2.891,z,j%8,H)
       B(x+.548,1.778,z,.489,.047,.797,steel,1)
       for(let d of S){
         B(x+.541,1.956,z+d*.18,.324,.281,.331,colors[j%8],6)
         folded(t,x+.557,2.106,z+d*.18,j,.342,.317,H)
       }
     })
     k.phases(function pele(){
       B(x+.641,3.338,11.661,.061,.049,10.653,steel,1)
       image('pele',x+.653,3.751,11.674,3.163,.361,H)
     })
   }
   k.phases(rotunda,lamps,bleacher,stage)
   if(near)k.phases(function standsNorth(){side(-1)},function standsSouth(){side(1)},west,
     ...kits.map(o=>function shirts(){stands(o)}))
 }
 function eastShops(zone,lot,lod){
   const e=zone(0),inside=lod?e:zone(1)
   e.k.phases(function office(){bertelsmann(e)},function base(){podium(e)},
     ...lot.shops.map(o=>function bay(){
       e.G(o.x,0,o.z,-H,()=>showroom(inside,e,o))
     }),
     function eyewear(){e.G(sunglasses.z,0,0,0,()=>showroom(inside,e,sunglasses))},
     function arcade(){connection(lod?e:zone(2),e)})
 }
 // The walker system reads paths in parcel coordinates. Keep this
 // conversion beside the collision transform to avoid drift in turns.
 window.BroadwayAisles=aisle=>{
   window.OneTimes?.visitors?.(aisle)
   window.ParamountClub?.visitors?.(aisle)
   window.MinskoffHouse?.visitors?.(aisle)
   window.CloudRooms?.visitors?.(aisle)
   window.ThreeCorner?.visitors?.(aisle)
   for(let site of sites){
     if(!site.project)continue
     for(let [points,gap,pace,width=.142,h=pavement] of site.routes||[]){
       aisle(site.name,points.map(site.project),gap,h,pace,width,h+1.655)
     }
   }
 }
 south.routes=[
   [[[33.509,.877],[33.509,-60.823]],11.107,1.271,.174],
   [[[41.669,.819],[41.669,-10.112],[40.748,-10.833],[34.877,-10.833],
       [34.461,-11.677],[34.461,-59.771]],15.362,1.107,.128],
   [[[41.123,-14.759],[41.685,-12.711],[44.687,-12.718],[45.084,-13.339],
       [45.084,-21.211]],17.261,.911,.078]
 ]
 register(south,eastShops)
 register(north,northArchitecture)
 // Shared placement and batching for the adjoining W 45th/46th parcels.
 window.BroadwayParcels={site,register,portico,curtain,shirt,folded,boot}
 window.BroadwayStages?.()
 window.BroadwayStores?.()
})()
