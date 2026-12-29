// The Metropolitan Museum of Art. Local +Z is Fifth Avenue, +X is uptown.
// The plan follows NYC BIN 1083810. All heights are relative to the plaza.
;(()=>{
window.Landmarks ||= {}
const C=-.76,sides=[-1,1],pi=Math.PI,tau=2*pi
const {abs,sin,cos,sqrt,min,max}=Math
const clamp=n=>min(1,max(0,n))
const floor=.044,rise=.172,run=.48,landing=1.18,top=floor+21*rise,start=90.62
const end=start+21*run+2*landing
const bays=[-26.70,-8.90,8.90,26.70],rail=[4.52,13.38]
// Pollarded planes across four diamond grids, and a linden allée
// to each side. The 90 census coordinates on the curb include inner
// trees shifted out to the sidewalk. See the gridded plaza study.
const grove=[]
for(let x of [50.1,56.5,62.9,72.6,79,85.4]){
 for(let z of [91.51,97.91,104.31])grove.push([x,z,0])
 if(x!==62.9&&x!==85.4)for(let z of [94.71,101.11])grove.push([x+3.2,z,0])
}
for(let x of [91.65,96.11,100.65,105.45,110.56,115.76,121.07,126.31,131.59,136.78,141.28,145.75,150.13]){
 grove.push([x,105.693,1],[x,111.176,1])
}
grove.push([88.467,105.693,1])
const seats=[[51.8,99.06],[59.7,97.49],[77.8,95.17],[81.9,104.49]]
const cafe=[[53.351,91.491],[59.7,104.24],[75.766,91.421],[82.211,97.9],
 [54.036,104.802],[56.22,100.974],[78.747,101.442]]
const masts=[[51.861,104.283],[61.69,91.85],[74.437,103.565],[84.16,91.892]]
const shadeSeats=Array.from({length:9},(_,j)=>98.168+5.451*j)
let onPlaza
function maskTree(X,Z){
 if(!onPlaza||X< -630||X> -578||Z< -7210||Z> -6870)return false
 const [x,z]=CityGeo.rotate(X-onPlaza.x,Z-onPlaza.z,-onPlaza.ry)
 return z>110.69&&z<114.011&&abs(x-C)>50&&abs(x-C)<151
}
function shadeTree(k){
 const T=k.T,r=k.rng(1937)
 // A branch tile containing small five-point plane leaves. Low varying angles
 // maintain a broken edge from the boulevard, from below and from above.
 const map=k.tex(256,256,g=>{
   g.save();g.translate(128,125)
   for(let i=0;i<23;i++){
      const angle=i*2.4,D=27+86*Math.sqrt(r()),x=cos(angle)*D,y=sin(angle)*D
      g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.strokeStyle='#716031';g.lineWidth=.89;g.stroke()
      for(let j=0;j<29;j++){
         const X=x*r()+44*r()-22,Y=y*r()+44*r()-22
         g.save();g.translate(X,Y);g.rotate(angle+r()*2.5)
         const size=3.2+r()*5.9,f=.76+.49*r()
         g.scale(size,size*f)
         g.fillStyle=['#32432a','#5a732f','#778d38','#acb654','#45642c'][Math.floor(5*r())]
         g.beginPath();g.moveTo(-.1,1);g.lineTo(-.12,.4);g.lineTo(-.72,.41);g.lineTo(-.56,.18)
         g.lineTo(-1,-.28);g.lineTo(-.319,-.224);g.lineTo(0,-1);g.lineTo(.348,-.271)
         g.lineTo(.939,-.262);g.lineTo(.617,.204);g.lineTo(.774,.456);g.lineTo(.095,.382);g.fill();g.restore()
      }
   }
   g.restore()
 })
 const leaf=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.324,color:0xbcc38f})
 leaf.userData.metRoom=3
 const a=k.tex(128,128,g=>{
    const c=g.createRadialGradient(64,64,3,64,64,64)
    c.addColorStop(0,'#211909aa');c.addColorStop(.491,'#241d1762');c.addColorStop(1,'#2a241900')
    g.fillStyle=c;g.fillRect(0,0,128,128)
 })
 const ao=new T.MeshBasicMaterial({map:a,transparent:true,opacity:.696,depthWrite:false})
 ao.userData.noShadow=true
 return {leaf,ao}
}
// The layered beds under the historic windows read against the
// limestone from close range. Paint branching sprays, with space between
// the shoot tips, then attach those shoots to curved crowns on the site.
function frontGarden(k){
 const {T}=k,rand=k.rng(1880)
 const map=k.tex(512,256,g=>{
   function leaf(x,y,a,d,light,slim=false){
      const u=cos(a)*d,v=sin(a)*d,s=(slim?.181:.439)*(.725+.481*rand())
      const tone=light*(.73+.462*rand())
      const r=Math.floor(108*tone),b=Math.floor(72*tone),c=Math.floor(136*tone)
      g.fillStyle='rgb('+r+','+c+','+b+')'
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x+u*.54-v*s,y+v*.54+u*s,x+u,y+v)
      g.quadraticCurveTo(x+u*.416+v*s,y+v*.416-u*s,x,y);g.fill()
      g.fillStyle='rgba(224,233,125,.173)'
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x+u*.54-v*s,y+v*.54+u*s,x+u,y+v)
      g.fill()
   }
   function rose(x,y){
     const n=5+Math.floor(3*rand()),d=1.85+rand()*3.53
     g.fillStyle='#733830'
     g.beginPath();g.arc(x,y+1,d*.847,0,tau);g.fill()
     for(let j=0;j<n;j++){
       const a=j*tau/n
       g.fillStyle=['#c95b53','#e08c70','#b4433a','#f2a184'][j%4]
       g.beginPath();g.arc(x+cos(a)*d*.58,y+sin(a)*d*.52,d*.456,0,tau);g.fill()
     }
     g.fillStyle='#f8dba1';g.fillRect(x-.612,y-.643,1.389,1.38)
   }
   for(let n=0;n<4;n++){
     const slim=n===3
     g.save();g.translate(n*128+64,247)
     for(let j=0;j<20;j++){
       const a=j*2.399,b=sin(a)*(.42+.53*rand())
       const h=(slim?87:76)+(147-abs(b)*(slim?127:62))*rand()
       const w=b*(slim?44:47)
       const x0=6*sin(a)
       g.beginPath();g.moveTo(x0,0);g.lineTo(w,-h)
       g.lineWidth=1.35;g.strokeStyle=slim?'#574c3e':'#5a492d';g.stroke()
       for(let t=1;t<=12;t++){
          const q=t/12,e=t%2?1:-1,m=(slim?7:10)*rand()+3
          const x=x0+(w-x0)*q,y=-h*q
          const light=(.428+.625*q)*(.718+.381*rand())*(slim?.79:1.)
          for(let i=0;i<(slim?7:4);i++){
             const d=(slim?9:12)+9*rand(),u=.5*rand()+i*.177
             leaf(x+u*m*e,y-u*m*1.45,-pi*.5+e*(.25+rand()*1.314)+i*.066,d,light,slim)
          }
          if(n===1&&q>.583&&rand()<.121)rose(x+m*e,y-m*.95)
       }
     }
     g.restore()
   }
 })
 const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.38})
 m.name='Met • foundation planting';m.userData.metRoom=3
 window.CityBotanical?.skyTilt?.(m,.81)
 return m
}
const resources=new WeakMap()
function walk(x,z,eye){
 const wing=window.MetHall&&window.MetDendur
 if(wing&&wing.owns(x-C,z,eye))return wing.walk(x-C,z,eye)
 if(window.MetHall&&z<=84.85&&z>24&&abs(x-C)<31.1)return MetHall.walk(x-C,z,eye)
 const a=abs(x-C)
 if(a>151.5||z>113.54||z<(a>88.6?94.17:82.91))return null
 if(a>21.46||z>=end)return floor
 let y=top
 for(let j=0;j<3;j++)y-=7*rise*clamp((z-start-j*(7*run+landing))/(7*run))
 return y
}
function block(x,z,eye){
 const wing=window.MetHall&&window.MetDendur
 if(wing&&wing.owns(x-C,z,eye))return wing.block(x-C,z,eye)
 const a=abs(x-C)
 if(window.MetHall&&z<84.87&&z>24&&a<31.1)return MetHall.block(x-C,z,eye)
 if(z<82||z>114||a>157)return false
 if(z<84.84&&a<32.2||z<83.49&&a<89||z<94.83&&a>=89&&a<152.4)return true
 if(z<90.95&&a>21.15&&a<32.2)return true
 if(abs(a-21.41)<.50&&z>90.45&&z<end+.51)return true
 if(z>start-.48&&z<end+.55&&rail.some(t=>abs(a-t)<.17))return true
 for(const v of bays)if(abs(a-abs(v))<4.38&&z<87.77)return true
 if(abs(a-37.7)<7.99&&abs(z-99.9)<7.99)return true
 if(abs(abs(a-37.7)-8.46)<.48&&abs(z-99.9)<4.65)return true
 if(a>32.15&&a<47.04&&z>83&&z<85.138)return true
 if(a>47.1&&a<83.8&&z>83&&z<86.1)return true
 if(a>49&&a<151&&z>89.82&&z<112.42){
    for(let [u,v] of grove)if(abs(a-u)<.266&&abs(z-v)<.269)return true
    if(a<87){
      for(let [u,v] of seats)if(abs(a-u)<1.464&&abs(z-v)<.549)return true
      for(let [u,v] of masts)if((a-u)**2+(z-v)**2<.056)return true
      for(let [u,v] of cafe)if((a-u)**2+(z-v)**2<1.519)return true
    }else for(let u of shadeSeats){
      if(abs(a-u)<1.511&&abs(z-100.22)<.624)return true
      if(abs(a-u)<.283&&abs(z-97.159)<.279)return true
    }
 }
 if((abs(a-60.7)<.48||abs(a-74.1)<.48)&&abs(z-86.87)<.41)return true
 if(abs(a-15)<.4&&abs(z-85.77)<.26)return true
 if(abs(a-88.15)<.57&&abs(z-109.9)<.57)return true
 if(abs(a-151.5)<.51&&abs(z-110.4)<.51)return true
 return false
}
function asset(k){
 let cache=resources.get(k.shared)
 if(cache)return cache
 const T=k.T,r=k.rng(1902)
 function painted(w,h,fn,lit=false){
  const map=k.tex(w,h,fn)
  const m=new T.MeshStandardMaterial({map,roughness:.73})
  if(lit){m.emissive.setHex(0xffffff);m.emissiveMap=map;m.emissiveIntensity=.28}
  return m
 }
 function letters(c,x,y,w,h){
  c.save();c.translate(x-w*.5,y-h*.5);c.scale(w/300,h/240)
  c.fillStyle='#fff9ef'
  // A two-line display serif inscription, drawn from strokes so that the
  // scale and letter spacing stay independent of installed system fonts.
  function glyph(p){
   c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
  }
  function stem(a){
   c.fillRect(a-8,0,16,120)
   glyph([a-21,0,a+21,0,a+9,7,a-9,7])
   glyph([a-21,120,a+21,120,a+9,113,a-9,113])
  }
  function tee(){stem(50);glyph([0,29,3,0,98,0,100,29,86,7,14,7])}
  function E(){
   stem(18);glyph([14,0,92,0,95,25,78,7,14,7]);glyph([14,120,92,120,95,94,78,113,14,113])
   glyph([18,54,59,54,70,41,70,75,59,62,18,62])
  }
  tee();c.translate(100,0);stem(18);stem(82);c.fillRect(18,54,64,8);c.translate(100,0);E()
  c.translate(-200,120);stem(11);stem(89);glyph([7,0,22,0,55,92,83,0,91,0,51,120,47,120])
  c.translate(100,0);E();c.translate(100,0);tee();c.restore()
 }
 // The short cross-hung arrangement leaves both central niches visible.
 const banner=painted(1024,256,(c,w,h)=>{
  const grain=k.rng(1993)
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#98162b');grad.addColorStop(.12,'#de172e');grad.addColorStop(.65,'#ed1729');grad.addColorStop(1,'#bb1225')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  letters(c,w/2,129,188,176)
  for(let side of [0,1]){
    c.save();c.translate(side*w,0);c.scale(side?-1:1,1)
    for(let i=0;i<=8;i++){
      const y=4+i*31,d=(4-i)*6
      const fade=c.createLinearGradient(0,0,155,0)
      fade.addColorStop(0,'rgba(76,0,4,.38)');fade.addColorStop(1,'rgba(76,0,4,0)')
      c.fillStyle=fade;c.beginPath();c.moveTo(5,y-1);c.lineTo(158,y+d+7);c.lineTo(5,y+5);c.fill()
      c.beginPath();c.arc(7,y,3.3,0,tau);c.fillStyle='#ebbb8f';c.fill()
      c.beginPath();c.arc(7,y,1.7,0,tau);c.fillStyle='#35130d';c.fill()
    }
    c.restore()
  }
  for(let y=0;y<h;y++){
   c.fillStyle='rgba(43,4,6,'+(.035*grain()+.032*(1+sin(y*.22))*.5)+')'
   c.fillRect(0,y,w,1)
  }
  c.strokeStyle='#9a1a2a';c.lineWidth=2;c.strokeRect(4,5,w-8,h-10)
  c.strokeStyle='#ed6f6b';c.setLineDash([3,2]);c.lineWidth=1;c.strokeRect(7,9,w-14,h-18)
 },true)
 banner.side=T.DoubleSide
 // Both original exhibition prints share one sheet. Its two halves map to
 // the blind bays, clear of the open central doorway.
 function exhibitionPrints(){
   return painted(1024,512,(c,w,h)=>{
     const grain=k.rng(86031)
     function wash(stops){
       const g=c.createLinearGradient(0,0,0,h)
       stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
       c.fillStyle=g;c.fillRect(0,0,512,h)
     }
     function circle(x,y,r,fill){
       c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
     }
     function type(txt,x,y,px,ink,font='Georgia'){
       c.font=px+'px '+font;c.fillStyle=ink;c.fillText(txt,x,y,458)
     }
     function poly(ink,...points){
       c.fillStyle=ink;c.beginPath()
       for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
       c.closePath();c.fill()
     }
     c.save();c.beginPath();c.rect(0,0,512,h);c.clip()
     // Layered woodblock landscape, snow on the cone and a vermilion sun.
     wash(['#c3ddd9','#f6e6c4','#dca578'])
     circle(369,208,101,'#c83e29')
     for(let j=0;j<15;j++){
       c.fillStyle='#fff4d665';c.fillRect(146+grain()*284,192+grain()*119,80+grain()*139,1+grain()*5)
     }
     poly('#436879',-2,331,122,223,201,264,330,233,522,334,522,467,-2,469)
     poly('#193754',-2,347,101,292,187,238,237,191,275,191,345,249,434,306,515,322,515,423,-2,422)
     poly('#fff5d8',135,271,194,231,237,191,275,191,344,249,283,219,314,252,260,218,264,243,243,220,221,249,228,221)
     for(let i=0;i<38;i++){
       const a=grain()*200-100,u=255+a*.39,v=204+abs(a)*.57
       poly(i%4?'#c5dccb69':'#061b39bb',u,v,u+a*1.09,v+56,u+4,v)
     }
     for(let j=0;j<5;j++){
       c.beginPath();c.moveTo(-9,528)
       for(let x=-9;x<531;x+=8)c.lineTo(x,314+j*26+sin(x*.013+j*2.49)*27-grain()*8)
       c.lineTo(530,528);c.fillStyle=['#a4c2b5','#618c96','#265164','#1a364c','#092432'][j];c.fill()
     }
     type('Mount Fuji',25,95,84,'#102c41')
     type('JAPANESE WOODBLOCK PRINTS',31,133,22,'#1b3547','Arial')
     letters(c,61,460,61,48)
     c.restore()
     // A broad collar of alternating lapis, faience and gold inlay.
     c.save();c.translate(512,0)
     wash(['#070e1a','#15373b','#090e17'])
     const gold=c.createLinearGradient(0,0,512,0)
     const stops=['#925624','#e0aa52','#fff0af','#b6782d','#ffe3a3','#cf8b31','#815023']
     stops.forEach((v,i)=>gold.addColorStop(i/6,v))
     for(const [r,depth,count] of [[288,23,38],[252,35,33],[207,46,23],[148,18,29]]){
       for(const rr of [r+6,r-depth-5]){
         c.beginPath();c.arc(256,-45,rr,0,pi);c.lineWidth=6;c.strokeStyle=gold;c.stroke()
       }
       for(let i=0;i<count;i++){
         const a=(i+.5)*pi/count,d=pi*.467/count
         c.beginPath();c.arc(256,-45,r,a-d,a+d);c.arc(256,-45,r-depth,a+d,a-d,true);c.closePath()
         c.fillStyle=i%2?gold:['#157b7e','#932e1c','#278c92','#1c4975'][(i/2)%4]
         c.fill();c.strokeStyle='#ffc76a';c.lineWidth=1.6;c.stroke()
         const x=256+(r+14)*cos(a),y=-45+(r+14)*sin(a)
         circle(x,y,4.8,gold);circle(x-1,y-2,1.4,'#fff1b9')
       }
     }
     c.textAlign='center'
     type('Gold of',256,346,81,gold)
     type('the Nile',256,424,92,gold)
     type('JEWELS OF ANCIENT EGYPT',256,471,21,'#ffdfa9','Arial')
     c.restore()
     // Restrained fabric grain plus the shade cast by the top rod.
     for(let x=0;x<w;x+=2){
       c.fillStyle='rgba(0,0,0,'+(.014+.026*grain()+.011*sin(x*.17))+')'
       c.fillRect(x,0,1,h)
     }
     const shade=c.createLinearGradient(0,0,0,56)
     shade.addColorStop(0,'#130b0ac2');shade.addColorStop(1,'#130b0a00')
     c.fillStyle=shade;c.fillRect(0,0,w,56)
   },true)
 }
 // The square and diagonal bars meet at riveted rosettes. The glass behind
 // them is darker under the curved return than opposite the open avenue.
 const grille=painted(896,512,(c,w,h)=>{
   const pane=k.rng(1965),sky=c.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#10151e');sky.addColorStop(.39,'#434d5e')
   sky.addColorStop(.78,'#657580');sky.addColorStop(1,'#2a2c31')
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   for(let x=-64;x<w;x+=32)for(let y=0;y<h;y+=32){
    c.fillStyle='rgba(25,22,24,'+.24*pane()+')';c.fillRect(x,y,32,32)
   }
   for(let x=-64;x<w;x+=128)for(let y=0;y<h;y+=128){
    for(let u of [0,64])for(let v of [0,64]){
       c.fillStyle='rgba(240,206,155,'+(.063+.04*pane())+')'
       c.beginPath();c.moveTo(x+u+6,y+v+6);c.lineTo(x+u+57,y+v+6)
       c.lineTo(x+u+57,y+v+57);c.fill()
    }
    c.strokeStyle='#0c0b0d';c.lineWidth=13;c.strokeRect(x,y,128,128)
    c.beginPath()
    for(const j of [0,128]){c.moveTo(x+j,y);c.lineTo(x+128-j,y+128)}
    c.moveTo(x,y+64);c.lineTo(x+128,y+64);c.moveTo(x+64,y);c.lineTo(x+64,y+128)
    c.lineWidth=11;c.stroke()
    c.save();c.translate(-2,-1)
    c.strokeStyle='#b29c78';c.lineWidth=2;c.stroke()
    c.restore()
    c.fillStyle='#171716';c.beginPath();c.arc(x+64,y+64,15,0,tau);c.fill()
    c.fillStyle='#796043'
    for(let j=0;j<8;j++){
      let u=x+64+cos(pi*j*.25)*10,v=y+64+sin(pi*j*.25)*10
      c.beginPath();c.arc(u,v,4.21,0,tau);c.fill()
    }
    c.fillStyle='#c2ae87';c.beginPath();c.arc(x+63,y+62,5,0,tau);c.fill()
   }
 },true)
 const bead=painted(256,64,(c,w,h)=>{
   c.fillStyle='#6f5c48';c.fillRect(0,0,w,h)
   const lane=c.createLinearGradient(0,0,0,h)
   lane.addColorStop(0,'#856e58');lane.addColorStop(.08,'#e4daca')
   lane.addColorStop(.16,'#aa947a');lane.addColorStop(.71,'#87735e')
   lane.addColorStop(.87,'#695241');lane.addColorStop(1,'#cab999')
   c.fillStyle=lane;c.fillRect(0,0,w,h)
   for(let i=0;i<4;i++){
     const x=i*64+32
     const f=c.createRadialGradient(x-5,21,2,x,34,25)
     f.addColorStop(0,'#f4ead5');f.addColorStop(.43,'#cfbfa8');f.addColorStop(.91,'#9f886f');f.addColorStop(1,'#564439')
     c.fillStyle=f
     c.beginPath();c.ellipse(x,32,17,23,0,0,tau);c.fill()
     c.strokeStyle='#deceb5';c.lineWidth=3;c.beginPath()
     c.moveTo(x-25,16);c.bezierCurveTo(x-26,42,x-13,51,x,57)
     c.bezierCurveTo(x+14,51,x+26,38,x+24,16);c.stroke()
     c.fillStyle='#c5b192';c.beginPath();c.moveTo(x+24,11)
     c.lineTo(x+40,11);c.lineTo(x+32,48);c.fill()
   }
 })
 bead.map.wrapS=T.RepeatWrapping;bead.side=T.DoubleSide
 bead.userData.noShadow=true
 const sign=()=>painted(512,768,(c,w,h)=>{
  c.fillStyle='#b51229';c.fillRect(0,0,w,h)
  letters(c,256,184,310,258)
  c.fillStyle='#fef6e4';c.textAlign='center'
  c.font='500 31px Arial';c.fillText('Fifth Avenue',256,409)
  c.fillRect(68,486,376,3);c.font='bold 32px Arial'
  c.fillText('Museum entrance',256,584)
  c.fillText('↑',256,674)
 },true)
 const lead=painted(768,512,(c,w,h)=>{
  const interior=c.createRadialGradient(w*.51,h*.52,3,w*.51,h*.52,340)
  interior.addColorStop(0,'#f8d289');interior.addColorStop(.13,'#b48149')
  interior.addColorStop(.3,'#655353');interior.addColorStop(.56,'#39363a');interior.addColorStop(1,'#553d28')
  c.fillStyle=interior;c.fillRect(0,0,w,h)
  for(let i=0;i<520;i++){
   const u=r()*w,v=r()*h,a=2+r()*17
   c.fillStyle=r()<.93?'rgba(177,196,201,.087)':'rgba(222,179,105,.44)'
   c.fillRect(u,v,a*.66,a)
  }
  for(let y=-6;y<h+80;y+=80)for(let x=0;x<w+80;x+=80){
   c.strokeStyle='#271d18';c.lineWidth=6
   c.strokeRect(x,y,80,80);c.beginPath()
   c.moveTo(x,y);c.lineTo(x+80,y+80);c.moveTo(x,y+80);c.lineTo(x+80,y);c.stroke()
   c.strokeStyle='#432f21';c.lineWidth=4;c.beginPath();c.arc(x+40,y+40,31,0,tau);c.stroke()
   c.fillStyle='#a67e43';c.beginPath();c.arc(x+40,y+40,6,0,tau);c.fill()
  }
 },true)
 const lobby=()=>painted(768,448,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#48382a');sky.addColorStop(.13,'#7d8b8f');sky.addColorStop(.52,'#9eacac');sky.addColorStop(.57,'#494640');sky.addColorStop(1,'#282628')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<3;i++){
   const x=i*256
   const g=c.createRadialGradient(x+120,391,1,x+120,391,132)
   g.addColorStop(0,'#ffca65');g.addColorStop(.39,'#b96a31');g.addColorStop(1,'rgba(83,43,21,0)')
   c.fillStyle=g;c.fillRect(x,180,256,268)
   for(let j=0;j<6;j++){
    c.fillStyle='rgba(42,40,38,.38)';c.fillRect(x+j*52,17,4,h-25)
    for(let z=0;z<5;z++){
     c.fillStyle='rgba(38,58,71,'+(.034+r()*.14)+')';c.fillRect(x+j*52+11,17+z*56,28,35)
    }
   }
   for(let u of [9,71,180,239]){
    c.fillStyle='#463322';c.fillRect(x+u,253,7,207)
    c.fillStyle='#997849';c.fillRect(x+u,246,3,208)
   }
   for(let m=0;m<9;m++){
    c.fillStyle='rgba(255,222,138,.83)';c.fillRect(x+42+r()*177,265+r()*60,4+r()*4,5)
   }
   // Beyond the bronze frames the high transoms catch an offset, much
   // warmer view of the vaulted gallery. Glazing still reflects the street.
   c.save();c.translate(x,0)
   c.beginPath();c.rect(0,0,256,448);c.clip()
   const cx=[184,119,83][i],q=k.rng(218+i)
   const stone=c.createLinearGradient(0,0,0,212)
   stone.addColorStop(0,'#251f19');stone.addColorStop(.26,'#684623')
   stone.addColorStop(.76,'#b38447');stone.addColorStop(1,'#352114')
   c.fillStyle=stone;c.fillRect(0,0,256,212)
   c.save();c.beginPath();c.rect(0,0,256,212);c.clip()
   c.translate(cx,[4,25,-9][i]);c.scale([1.143,.937,1.23][i],[1.053,.931,1.142][i]);c.translate(-cx,0)
   const vault=c.createRadialGradient(cx+12,148,5,cx-12,133,111)
   vault.addColorStop(0,'#201812');vault.addColorStop(.58,'#51351e');vault.addColorStop(1,'#bc854b')
   c.fillStyle=vault;c.beginPath();c.arc(cx,149,96,pi,tau);c.lineTo(cx+96,212);c.lineTo(cx-96,212);c.fill()
   for(let [radius,width,color] of [[138,7,'#51391f'],[129,9,'#af7d42'],[122,5,'#805326'],
       [116,7,'#583816'],[112,6,'#b88645'],[99,8,'#633a18'],[95,3,'#ce934a'],[89,5,'#de984e'],
       [77,8,'#573416'],[71,4,'#906032'],[66,6,'#704621'],[59,4,'#422816']]){
     c.lineWidth=width;c.strokeStyle=color;c.beginPath()
     c.moveTo(cx-radius,211);c.arc(cx,149,radius,pi,tau);c.lineTo(cx+radius,211);c.stroke()
   }
   for(let j=1;j<24;j++){
     const a=j*pi/24
     c.beginPath();c.moveTo(cx+cos(a)*121,149-sin(a)*121);c.lineTo(cx+cos(a)*133,149-sin(a)*133)
     c.lineWidth=2;c.strokeStyle='rgba(58,36,16,.55)';c.stroke()
   }
   c.fillStyle='#392719';c.fillRect(cx-45,134,90,76)
   c.fillStyle='#76502b';c.fillRect(cx-49,128,98,7)
   for(let j=-2;j<=2;j++){
     c.fillStyle=j%2?'#845629':'#574125';c.fillRect(cx+j*19-4,132,7,82)
     c.fillStyle='rgba(213,163,93,.32)';c.fillRect(cx+j*19-5,150,2,62)
   }
   for(let s of sides){
     const u=cx+s*104
     c.fillStyle='#372617';c.fillRect(u-33,146,66,11)
     c.fillStyle='#f5d593';c.fillRect(u-33,142,66,4)
     c.fillStyle='#83653f';c.fillRect(u-29,152,58,6)
     c.fillStyle='#f0bd6a';c.fillRect(u-26,158,52,3)
     for(let j=-3;j<=3;j++){
       c.fillStyle='#594022';c.fillRect(u+j*7-2,162,4,49)
     }
     const lx=cx+s*54,ly=147+q()*13
     c.fillStyle='#ffb857';c.fillRect(lx-2,ly,4,17)
     c.fillStyle='#ffefc6';c.fillRect(lx-4,ly-4,8,9)
   }
   c.restore()
   // Staggered highlights and diffuse glows break up the reflected
   // limestone courses. The outer glass carries the moving street image.
   const haze=c.createLinearGradient(12,0,56,212)
   haze.addColorStop(0,'rgba(16,27,34,.63)');haze.addColorStop(.57,'rgba(32,40,37,.41)')
   haze.addColorStop(1,'rgba(72,46,21,.16)')
   c.fillStyle=haze;c.fillRect(0,0,256,212)
   const glow=(x,y,r,core,mid)=>{
     const g=c.createRadialGradient(x,y,.3,x,y,r)
     g.addColorStop(0,core);g.addColorStop(.37,mid);g.addColorStop(1,'rgba(83,41,4,0)')
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
   }
   glow([77,168,145][i],157,112,'rgba(255,191,88,.84)','rgba(215,117,24,.42)')
   for(let j=0;j<3;j++){
     const x=29+q()*186,y=116+q()*69
     glow(x,y,20+q()*31,'rgba(255,219,145,.92)','rgba(237,148,54,.39)')
     c.fillStyle='rgba(255,238,173,.86)';c.fillRect(x-2,y-3,4,6)
   }
   for(let j=0;j<65;j++){
     const x=i===2?229-q()*122:q()*(i?73:129),y=q()*(i?105:131)
     c.fillStyle='rgba(12,26,18,.14)';c.beginPath();c.arc(x,y,3+q()*19,0,tau);c.fill()
   }
   for(let [u,a,f] of [[0,24,.51],[39,3,.16],[45,20,.19],[90,41,.08],[185,6,.23],[205,22,.13],[241,15,.47]]){
     c.fillStyle='rgba(18,24,23,'+f+')';c.fillRect(u,0,a,448)
     c.fillStyle='rgba(251,226,174,'+(f*.48)+')';c.fillRect(u+a,0,3,448)
   }
   c.fillStyle='rgba(44,51,51,.24)';c.fillRect(0,0,256,448)
   for(let j=0;j<7;j++){
     c.fillStyle=j%2?'#201e1b':'#554030';c.fillRect(8,362+11*j,240,5)
     c.fillStyle='#bc986e';c.fillRect(16,361+11*j,225,1)
   }
   c.restore()
  }
  for(let i=0;i<3200;i++){
   c.fillStyle='rgba(255,255,242,.05)';c.fillRect(r()*w,r()*h,r()*2,4*r())
  }
 },true)
 // All of the landing plaques, meander bands and folded guides share a sheet.
 // None of the small type is sampled from a photograph.
 const arrival=()=>painted(1024,512,c=>{
   const grain=k.rng(19368)
   for(let j=0;j<8;j++){
     c.save();c.translate(j%4*256,Math.floor(j/4)*256)
     c.fillStyle=['#292e30','#292b2b','#272523','#faf4dd','#f8e9cf','#e2d3b3','#143650','#a3917a'][j]
     c.fillRect(0,0,256,256)
     function print(s,y,size,color='#efe0c0',x=128,width=219){
        c.font='bold '+size+'px Arial,sans-serif';c.fillStyle=color;c.textAlign='center'
        c.fillText(s,x,y,width)
     }
     if(j<2){
       c.strokeStyle='#ae9564';c.lineWidth=4;c.strokeRect(8,8,240,240)
       c.strokeStyle='#7f7359';c.lineWidth=2;c.strokeRect(15,15,226,226)
       print('THE METROPOLITAN',63,19)
       print('MUSEUM OF ART',91,19)
       c.fillStyle='#ac8c55';c.fillRect(76,114,104,2)
       print(j?'FIFTH AVENUE':'NEW YORK',159,25)
       print(j?'EIGHTY-SECOND STREET':'FOUNDED 1870',199,16,'#d3c5ab')
       for(let x of [21,235])for(let y of [21,235]){
         c.fillStyle='#ad9779';c.beginPath();c.arc(x,y,5,0,tau);c.fill()
       }
     }else if(j===2){
       print('Visitors',57,32);print('Enter here',104,33)
       c.fillStyle='#ccbc9b';c.fillRect(20,125,216,3)
       print('Please have',168,20);print('bags ready',196,20)
     }else if(j===3){
       print('Entrance',68,33,'#1f2533');print('↑',185,113,'#1f2533')
       c.fillStyle='#b71931';c.fillRect(24,211,208,17)
     }else if(j===4){
       c.fillStyle='#c12a37';c.fillRect(0,0,256,55)
       letters(c,40,28,44,37);print('Visitor guide',36,20)
       for(let k=0;k<38;k++){
         c.fillStyle=['#b49771','#865e4f','#9aa69c','#bf8b70'][k%4]
         c.fillRect(27+(k%8)*25,81+Math.floor(k/8)*29,19,15+9*grain())
       }
       c.fillStyle='#3d4550';c.fillRect(28,230,198,5)
     }else if(j===5){
        c.fillStyle='#bc233b';c.fillRect(69,62,117,126);letters(c,128,127,82,79)
        print('Fifth Avenue',220,15,'#805842')
     }else if(j===6){
        c.fillStyle='#e51d32';c.fillRect(0,0,256,256);letters(c,128,61,117,88)
        c.fillStyle='#fff4d7';c.fillRect(24,127,208,2)
        print('Museum entrance',164,24,'#fff9ef')
        c.lineWidth=8;c.strokeStyle='#fff9ef'
        c.beginPath();c.moveTo(103,206);c.lineTo(128,188);c.lineTo(153,206)
        c.moveTo(128,188);c.lineTo(128,233);c.stroke()
     }else{
       c.strokeStyle='#705b47';c.lineWidth=14
       c.beginPath();c.moveTo(0,204);c.lineTo(216,204);c.lineTo(216,45)
       c.lineTo(99,45);c.lineTo(99,104);c.lineTo(156,104)
       c.moveTo(0,157);c.lineTo(38,157);c.lineTo(38,13);c.lineTo(256,13)
       c.moveTo(254,13);c.lineTo(254,204);c.stroke()
       c.strokeStyle='#d7c7ae';c.lineWidth=9;c.translate(-7,9);c.stroke()
       c.closePath();c.translate(7,-9)
     }
     for(let n=0;n<570;n++){
       c.fillStyle=grain()<.5?'#ede6cd1c':'#372e2a1d'
       c.fillRect(grain()*247,grain()*249,1+6*grain(),1+2*grain())
     }
     c.restore()
   }
 })
 const bronze=()=>painted(512,128,(c,w,h)=>{
  c.fillStyle='#c5b598';c.fillRect(0,0,w,h)
  c.fillStyle='#63523d';c.font='39px Georgia,serif';c.textAlign='center'
  c.fillText('THE METROPOLITAN',256,53,476);c.fillText('MUSEUM OF ART',256,100,437)
 })
 const flag=painted(512,300,(c,w,h)=>{
  c.fillStyle='#e5dfc8';c.fillRect(0,0,w,h);c.fillStyle='#963134'
  for(let i=0;i<13;i+=2)c.fillRect(0,h*i/13,w,h/13)
  c.fillStyle='#2f405c';c.fillRect(0,0,222,7*h/13)
  c.fillStyle='#ece7db';for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
   c.beginPath();c.arc(18+18*(j%2)+i*37,10+17.5*j,3.8,0,tau);c.fill()
  }
 })
 flag.side=T.DoubleSide
 const roof=painted(384,384,(c,w,h)=>{
  c.fillStyle='#8c8a83';c.fillRect(0,0,w,h)
  for(let j=0;j<12;j++)for(let i=0;i<6;i++){
   c.fillStyle='rgba(221,219,211,'+(.12+r()*.23)+')'
   c.fillRect(i*64+1,j*32+1,63,31)
  }
  for(let i=0;i<2600;i++){
   c.fillStyle=r()>.45?'rgba(88,84,72,.084)':'rgba(246,243,230,.10)'
   c.fillRect(w*r(),h*r(),.4+6*r(),1.2+5*r())
  }
 })
 roof.map.wrapS=roof.map.wrapT=T.RepeatWrapping;roof.map.repeat.set(1/18,1/18)
 let wayfinding,inscription,doors,prints,guides
 cache={banner,grille,lead,flag,roof,bead,get sign(){return wayfinding ||=sign()},get bronze(){return inscription ||=bronze()}}
 Object.defineProperty(cache,'arrival',{get(){return guides ||=arrival()}})
 Object.defineProperty(cache,'doors',{get(){return doors ||=lobby()}})
 Object.defineProperty(cache,'prints',{get(){return prints ||=exhibitionPrints()}})
 resources.set(k.shared,cache);return cache
}
// Grazing lamps in front of the four coupled columns and under the
// stair rails. The Fifth Avenue wash stops short of the Great Hall.
const facadeLighting=`
 float x=abs(nxStone.x),h=nxStone.y,z=nxStone.z;
 float forward=smoothstep(79.6,84.,z);
 float shaft=abs(abs(mod(x,17.8)-8.9)-2.64);
 float column=1.-smoothstep(.496,1.76+.138*max(0.,h-5.),shaft);
 float elevation=(.228+.621*column)/(1.+.073*abs(h-6.1));
 float cornice=.389/(1.+.456*abs(h-22.6));
 float flank=abs(fract((x-47.35)/5.22+.5)-.5);
 float colonnade=(.097+.198*(1.-smoothstep(.012,.398,flank)))/(1.+.075*abs(h-6.64));
 float central=1.-smoothstep(30.74,34.71,x);
 float lamps=mix(colonnade,elevation+cornice,central)*forward;
 lamps*=(1.-smoothstep(86.3,89.61,z))*(1.-smoothstep(88.,119.,x));
 float edge=.127+.593*max(0.,dot(normalize(nxNormal),vec3(-.436,-.511,.74)));
 edge+=.413*max(0.,dot(normalize(nxNormal),vec3(.549,-.466,.694)));
 float steps=(.034+.246/(1.+1.24*abs(abs(x-8.95)-4.43)));
 steps*=smoothstep(84.,90.,z)*(1.-smoothstep(102.85,106.,z))*(1.-smoothstep(20.,22.,x));
 float basin=length(vec2(x-37.7,z-99.9));
 vec3 light=vec3(1.,.884,.713)*(lamps*edge+steps);
 light+=vec3(.069,.093,.125)*(1.-smoothstep(7.34,12.,basin));
 nxLamp=light*diffuseColor.rgb;
`
function build(k,b,lod=0){
 const T=k.T,{box:B,rod:R,sphere:S}=k,near=lod===0,far=lod===2,rng=k.rng(1083810)
 const hall=near&&window.MetHall
 const egypt=hall&&window.MetDendur
 const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(const job of jobs)job()}
 let M
 let stone=far?0xc8bba7:k.finish('ashlar'),pale=far?0xd4c9b6:k.finish('limestone'),granite=far?0x968e84:k.finish('granite')
 const dark=0x363632,soot=0x675e55
 let edge=0xd7cbb8,cream=0xcfc2ad,aged=0xa99a87,trim=0xb8a994
 function lightStone(source){
   const cache=k.shared.metUplights??=new Map()
   if(cache.has(source))return cache.get(source)
   const target=source.isMaterial?source.clone():new T.MeshStandardMaterial({color:source,roughness:.83})
   if(source.isMaterial){
      target.onBeforeCompile=source.onBeforeCompile
      target.customProgramCacheKey=source.customProgramCacheKey
   }
   k.night.wash(target,'museum-stone',facadeLighting)
   cache.set(source,target)
   return target
 }
 const iron=near?k.finish('charcoal'):0x292c2c,bronze=near?k.finish('bronze'):0x715538
 const glass=near?k.finish('glass'):0x2e4149,slate=0x52656d,lead=0x969790
 function translated(g,x,y,z,m){k.add(g,m,new T.Matrix4().makeTranslation(x,y,z))}
 function raw(P,I,U=[]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  if(U.length)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(I);g.computeVertexNormals();return g
 }
 function card(x,y,z,w,h,m){
  const g=new T.PlaneGeometry(w,h);translated(g,x,y,z,m)
 }
 function panel(x,y,z,w,h,m){k.plane(x,y,z,w,h,m)}
 function post(x,z,a,b,r,m,n=12){R(x,a,z,x,b,z,r,m,n)}
 function trimBox(x,y,z,w,h,d,m){B(x,y,z+d*.5,w,h,d,m)}
 function railZ(x,y,z,Z,r,m){R(x,y,z,x,y,Z,r,m,7)}
 function disk(x,y,z,r,h,m,n=18){
  const g=new T.CylinderGeometry(r,r,h,n);g.rotateX(pi/2);translated(g,x,y,z,m)
 }
 // A section swept over the springline. Recesses, inner and outer reveals
 // and the stone front are distinct surfaces even at oblique angles.
 function arc(x,y,z,ri,ro,depth,m,n=18,beg=0,end=pi){
  const P=[],I=[]
  function quad(r0,z0,r1,z1,rev){
   const off=P.length/3
   for(let i=0;i<=n;i++){
    const t=beg+(end-beg)*i/n,c=cos(t),s=sin(t),id=off+i*2
    P.push(r0*c,r0*s,z0,r1*c,r1*s,z1)
    if(i)rev?I.push(id-2,id,id-1,id-1,id,id+1):I.push(id-2,id-1,id,id-1,id+1,id)
   }
  }
  quad(ri,depth,ro,depth,false)
  if(depth&&near){quad(ri,0,ri,depth,false);quad(ro,0,ro,depth,true)}
  translated(raw(P,I),x,y,z,m)
 }
 function curvedWindow(x,y,z,r,m){
  const P=[0,0,0],I=[],U=[.5,0]
  const n=near?22:7
  for(let i=0;i<=n;i++){
   const c=cos(i*pi/n),s=sin(i*pi/n)
   P.push(c*r,s*r,0);U.push(.5+c*.5,s)
   if(i)I.push(0,i,i+1)
  }
  translated(raw(P,I,U),x,y,z,m)
 }
 function beaded(x,y,z,r,width,repeat,angle=pi,n=52){
   if(!near)return
   const P=[],U=[],I=[]
   for(let i=0;i<=n;i++){
     const a=angle*i/n,q=2*i,d=r+.5*width,e=r-.5*width
     P.push(cos(a)*e,sin(a)*e,0,cos(a)*d,sin(a)*d,0)
     U.push(repeat*i/n,0,repeat*i/n,1)
     if(i)I.push(q-2,q-1,q,q-1,q+1,q)
   }
   translated(raw(P,I,U),x,y,z,M.bead)
 }
 function pediment(x,y,z,w,h,d){
  const a=w*.5,l=Math.hypot(a,h)
  const g=raw([-a,0,0,a,0,0,0,h,0],[0,1,2]);translated(g,x,y,z,aged)
  for(let s of sides)B(x+s*w*.25,y+h*.5,z+.08,l+.24,.21,d,pale,0,0,-s*Math.atan2(h,a))
  B(x,y,z,w+.35,.21,d+.11,pale)
 }
 // Carvings use one material. Color follows the relief to preserve the
 // undercuts in diffuse sky light. Row direction is from bottom to top.
 function relief(n,m,sample,x,y,z){
  const P=[],I=[],V=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [u,v,w,f]=sample(i/n,j/m,i,j),a=j*(n+1)+i
    P.push(u,v,w);V.push(f*.726,f*.647,f*.534)
    if(j&&i)I.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
  }
  const g=raw(P,I)
  g.setAttribute('color',new T.Float32BufferAttribute(V,3))
  if(!M.carving){
    M.carving=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
    k.night?.wash(M.carving,'museum-stone',facadeLighting)
  }
  translated(g,x,y,z,M.carving)
  M.carving.userData.metRoom=3
 }
 function palmette(x,y,z,w,h,d,tilt=0){
   relief(8,3,(u,v,i,j)=>{
     const a=(u-.5)*1.82,b=a*(.3+.67*v)
     const f=(i%2?.16:0)+.24*sin(pi*v)-.17*a*a
     return [w*(b+tilt*v),h*v*(1-.28*a*a-(i%2?.136:0)),d*(.18+v+f*1.64),.63+.2*v+f]
   },x,y,z)
 }
 function lintelBanner(){
   const P=[],I=[],U=[],n=near?24:1,m=near?10:1,H=2.302,W=8.532,Y=9.701,Z=84.757
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/m,a=j*(n+1)+i,mid=sin(pi*u),wave=sin(pi*v)
     const drape=mid*(.047+.059*v)
     const fold=.021*sin(16*v+u*3.4)+.014*sin(21*v-17*u)+.113*mid*wave+.016*sin(u*63+2*v)
     P.push((u-.5)*W,H*v-drape,fold)
     U.push(u,v)
     if(i&&j)I.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
   translated(raw(P,I,U),0,Y,Z,M.banner)
   if(near){
     for(let s of sides){
       const x=(W*.5+.19)*s
       post(x,Z,Y-.139,Y+H+.147,.019,iron,5)
       for(let j=0;j<=8;j++){
         const y=Y+.041+(H-.082)*j/8
         R(x,y+.035,Z,s*(W*.5-.018),y,Z+.012,.006,iron,4)
         if(!j||j===8)R(x,y,Z,x,y+.146*(j?1:-1),Z-.355,.022,bronze,5)
       }
       let y=Y+(s<0?-.135:H+.148)
       R(-x,y,Z,x,y,Z,.022,iron,6)
     }
   }
 }
 // Sister columns have individual concave flutes and a two-tier
 // acanthus collar with overhanging leaves around the central bell.
 function column(x,z){
  if(near)k.night?.light(x,5.664,z+2.19,0xffd39c,.874,'wash')
  if(!near){post(x,z,4,20.8,1.05,cream,far?5:8);B(x,5.1,z,2.9,1.82,2.9,trim);if(!far)B(x,20.1,z,2.84,1.46,2.84,cream);return}
  B(x,4.31,z,3.03,1.26,3.03,stone)
  B(x,4.91,z,3.1,.21,3.1,pale)
  const ring=(profile,m,n=24)=>translated(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),x,0,z,m)
  ring([[1.41,5],[1.39,5.21],[1.29,5.28],[1.37,5.36],[1.37,5.46],[1.21,5.55],[1.26,5.64],[1.22,5.72],[1.08,5.78]],edge)
  const shaft=[[5.75,1.11],[12.3,1.063],[18.42,.956]]
  relief(120,2,(u,v,i,j)=>{
    const a=u*tau,b=[0,.73,1,.73,0][i%5],r=shaft[j][1]-.062*b
    return [sin(a)*r,shaft[j][0],cos(a)*r,.997-.194*b-.087*abs(v-.5)]
  },x,0,z)
  ring([[.88,18.4],[1.03,18.44],[1.03,18.53],[.96,18.61],[.99,18.7]],cream)
  ring([[.98,18.68],[1.06,19.34],[1.29,19.98],[1.39,20.12],[1.46,20.33]],0x90816e,16)
  for(let j=0;j<24;j++){
    const t=j*tau/24,hi=j%2,h=hi?19:18.63
    relief(6,4,(u,v,i,l)=>{
      const a=(u-.5)*2,p=t+a*[.121,.224,.262,.24,.146][l]
      const fold=(i%2?.047:0)+(i===3?.078:0)
      const r=(hi?1.096:.962)+[0,.075,.154,.329,.383][l]+fold
      const y=h+(hi?1.08:.81)*[0,.39,.83,1,.911][l]-v*(.147*a*a+(i%2?.071:0))
      return [sin(p)*r,y,cos(p)*r,.48+.16*v+fold*2.36+(l===3?.23:0)]
    },x,0,z)
  }
  for(let s of sides){
    disk(x+s*1.103,19.99,z+1.034,.35,.689,trim,12)
    relief(25,3,(u,v)=>{
      const a=u*3.64*pi,r=.376-u*.291-v*.08
      return [s*r*cos(a),r*sin(a),.159*sin(pi*v),.532+.47*sin(pi*v)]
    },x+s*1.103,19.99,z+1.385)
    disk(x+s*1.103,19.99,z+1.405,.082,.089,cream,9)
  }
  B(x,20.369,z,3.026,.167,3.026,trim)
  B(x,20.521,z,3.19,.146,3.19,edge)
  B(x,20.626,z,3.27,.081,3.27,pale)
  palmette(x,20.044,z+1.52,.264,.516,.13)
 }
 function roundel(x,y,z,s){
  disk(x,y,z,.982,.17,trim);disk(x,y,z+.114,.9,.124,pale);disk(x,y,z+.194,.793,.069,aged)
  disk(x,y,z+.24,.716,.063,0x948673)
  beaded(x,y,z+.31,.835,.117,12,tau,48)
  // A shallow profile, neck and draped shoulder emerging from a sunk field.
  const silhouette=[[-.59,.45,.16],[-.5,.531,.217],[-.365,.471,.19],[-.26,.245,.157],[-.16,.204,.189],[-.104,.261,.334],[.006,.324,.281],[.074,.338,.398],[.147,.351,.296],[.25,.341,.289],[.364,.301,.263],[.472,.216,.178],[.547,.051,.065]]
  relief(8,silhouette.length-1,(u,v,i,j)=>{
    const [h,a,b]=silhouette[j],t=u*2-1
    return [s*t*(t<0?a:b),h,.027+.262*(1-t*t)*(.83+.144*cos(v*9)),.83-.24*t*t-.17*(j===8&&i===6)]
  },x,y,z+.256)
  for(let i=-1;i<=1;i++)palmette(x+i*.16*s,y-.528,z+.433,.149,.313,.107,-s*.76)
  S(x-s*.156,y+.32,z+.405,.242,.219,.167,trim)
  S(x-s*.081,y+.066,z+.471,.091,.124,.061,cream)
 }
 function grotto(x){
  // The four open niches have a curved ashlar back, a fluted conch
  // and a continuous moulding that turns the corner at the spring.
  const z=85.015,r=1.137,h=11.26
  const joint=[7.028,7.773,7.787,7.801,8.617,8.631,8.645,9.47,9.484,9.498,10.327,10.341,10.355,h]
  relief(14,joint.length-1,(u,v,i,j)=>{
    const a=(u-.5)*pi,c=cos(a),seam=j%3===2
    const light=.486+.44*(1-v)+.112*sin(a)*c-.205*(1-c)-.04*cos(a*4)*c
    return [r*sin(a),joint[j],-.587*c-(seam?.002:0),light*(seam?.876:1)]
  },x,0,z)
  relief(36,4,(u,v,i)=>{
    const a=(1-u)*pi,t=(.003+.997*v)*pi*.5,b=r*sin(t),flute=i%2
    return [b*cos(a),b*sin(a),-.587*cos(t)+.106*v*flute,.219+.31*v+.283*flute*v]
  },x,h,z)
  arc(x,h,84.379,1.127,1.449,.638,trim,18)
  arc(x,h,84.987,1.116,1.173,.129,edge,18)
  arc(x,h,85.008,1.271,1.367,.157,cream,18)
  arc(x,h,85.001,1.361,1.421,.098,pale,18)
  beaded(x,h,85.041,1.22,.092,9,pi,36)
  for(let s of sides){
    B(x+s*1.287,9.121,84.693,.322,4.278,.644,trim)
    B(x+s*1.144,9.123,85.037,.057,4.274,.158,edge)
    B(x+s*1.319,9.123,85.057,.096,4.274,.216,cream)
    B(x+s*1.391,9.123,85.051,.06,4.274,.096,pale)
    B(x+s*1.277,11.213,85.08,.408,.108,.297,pale)
    B(x+s*1.277,11.114,85.057,.365,.075,.241,cream)
    B(x+s*1.276,7.161,85.019,.378,.234,.339,cream)
  }
  palmette(x,12.315,85.018,.404,.709,.274)
  // A broad stone drum with a rebated foot and a projecting cap.
  // The raking view from the steps also exposes the underside.
  const profile=[[5.169,.001,.001,.42],[5.17,.957,.746,.55],
      [5.231,1.022,.883,.77],[5.307,1.048,.909,.86],
      [5.359,1.014,.884,.77],[5.406,.934,.813,.54],
      [5.445,.875,.774,.72],[5.498,.841,.746,.89],
      [6.501,.841,.746,.79],[6.559,.874,.779,.61],
      [6.588,.895,.799,.52],[6.653,1.017,.894,.73],
      [6.707,1.062,.928,.92],[6.736,1.044,.911,.59],
      [6.777,1.202,1.046,.49],[6.975,1.202,1.046,.96],
      [7.016,1.171,1.012,.93],[7.017,.001,.001,.66]]
  relief(16,profile.length-1,(u,v,i,j)=>{
    const a=(u-.5)*pi,[y,w,d,f]=profile[j]
    return [w*sin(a),y,d*cos(a),f*(.914+.07*cos(a))]
  },x,0,84.449)
  B(x,5.974,84.397,1.658,1.747,.132,trim)
  B(x,6.922,84.419,2.567,.198,.152,pale)
  B(x,4.568,84.524,2.236,1.272,.362,stone)
  B(x,5.174,84.501,2.396,.165,.61,pale)
 }
 function exhibition(x){
   // Clamp the printed cloth between two bronze tubes on projecting
   // sockets. The mouldings behind it reach z=84.964 at the capitals.
   const z=85.092,w=7.94,h=7.986,y=8.366
   const cloth=new T.PlaneGeometry(w,h,near?16:1,near?6:1)
   const {position,uv}=cloth.attributes
   for(let i=0;i<uv.count;i++){
     const u=uv.getX(i),v=uv.getY(i)
     position.setZ(i,.044*sin(pi*v)*(.56*sin(26*u+v)+sin(4*u)))
     uv.setX(i,((x>0?512:0)+2+508*u)/1024)
     uv.setY(i,(2+508*v)/512)
   }
   cloth.computeVertexNormals()
   translated(cloth,x,y,z,M.prints)
   for(const s of sides){
     const Y=y+s*h*.5
     R(x-4.21,Y,z,x+4.21,Y,z,.072,iron,8)
     if(near)for(const t of sides){
       const X=x+t*4.085
       B(X,Y,84.801,.133,.179,.634,iron)
       R(X-.06,Y,z,X+.06,Y,z,.087,bronze,8)
     }
   }
 }
 function paper(tile,x,y,z,w,h,yaw=0,tilt=0){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++){
     uv.setXY(j,(tile%4+.008+.984*uv.getX(j))*.25,((tile>3?0:1)+.008+.984*uv.getY(j))*.5)
   }
   if(tilt)g.rotateX(tilt)
   if(yaw)g.rotateY(yaw)
   translated(g,x,y,z,M.arrival)
 }
 // Narrow fluted Ionic pair between the dark bronze doors. Spiral
 // volutes and the inset key band above read through the opening at eye level.
 function vestibule(){
   const shadow=0x817261
   for(let s of sides){
     const x=s*1.115,z=84.452
     B(x,5.967,83.999,.453,4.684,.73,stone)
     B(x,3.812,z,.645,.313,.846,trim)
     const outline=[[3.936,.318],[3.967,.387],[4.036,.387],[4.063,.349],[4.107,.365],[4.134,.361],[4.152,.301],[4.179,.292],[4.226,.318],
       [4.263,.304],[4.298,.282],[7.793,.246],[7.832,.29],[7.882,.296],[7.915,.266],[7.947,.324],[8.004,.345],[8.11,.298],[8.169,.383]]
     const P=[],I=[],n=64
     for(let j=0;j<outline.length;j++)for(let i=0;i<=n;i++){
       const t=tau*i/n,flute=j===10||j===11
       const [h,d]=outline[j],rad=d-(flute?.012*(1-cos(t*16)):0)
       P.push(rad*cos(t),h,rad*sin(t))
       const o=j*(n+1)+i
       if(i&&j)I.push(o-n-2,o,o-n-1,o-n-2,o-1,o)
     }
     translated(raw(P,I),x,0,z,pale)
     B(x,8.209,z,.791,.119,.834,cream)
     B(x,8.295,z,.836,.069,.87,edge)
     for(let t of sides){
       const u=x+.266*t
       disk(u,8.079,z+.329,.124,.183,aged,16)
       let X=u,Y=8.209
       for(let j=1;j<=22;j++){
          const a=j*3.1*pi/22,d=.124-j*.0048
          const p=u+d*sin(a)*t,q=8.079+d*cos(a)
          R(X,Y,z+.431,p,q,z+.431,.018,cream,5);X=p;Y=q
       }
       disk(u,8.079,z+.441,.025,.051,cream,8)
     }
     for(let j=-3;j<=3;j++)post(x+j*.046,z+.322,7.991,8.149,.014,pale,5)
     const X=s*3.861
     B(X,5.966,84.126,1.368,4.741,.754,pale)
     B(X,6.008,84.523,.991,4.642,.122,cream)
     // The wall returns bear the raised jamb and the plaques. Keep the
     // bevel on the face rather than the clear width of the passage.
     for(let t of sides){
       B(X+.462*t,5.881,84.585,.044,4.072,.071,aged)
       B(X+.503*t,5.877,84.581,.039,4.063,.135,edge)
     }
     for(let y of [3.889,5.812,7.844])B(X,y,84.594,.888,.048,.056,pale)
     for(let [y,h,d,m] of [[3.737,.157,.319,trim],[7.942,.069,.156,aged],[8.029,.084,.241,cream],[8.149,.154,.352,pale],[8.281,.113,.411,edge]])B(X,y,84.492,1.422,h,d,m)
     for(let i of [0,1]){
       const X=s*(i===1&&s>0?3.844:3.869),y=4.491+.519*i,w=i===0&&s>0?.591:.482
       B(X,y-.012,84.602,w+.03,.441,.045,0x4c4436)
       B(X,y,84.648,w,.422,.057,bronze)
       paper(i,X,y,84.687,w-.027,.401)
       for(let t of sides)for(let d of sides)disk(X+t*(w*.411-.01),y+d*.167,84.691,.011,.019,0xc29d68,6)
     }
     B(x,4.547,84.732,.262,.432,.081,iron)
     paper(2,x,4.548,84.783,.233,.412)
   }
   for(let j=-1;j<=1;j++){
     const x=j*2.23
     B(x,8.127,84.067,1.905,.364,.483,aged)
     for(let i=-4;i<=4;i++)paper(7,x+i*.209,8.111,84.317,.21,.204)
     B(x,7.932,84.118,1.936,.041,.378,shadow)
     B(x,7.886,84.033,1.923,.067,.306,bronze)
     B(x,7.824,84.135,.086,.039,.119,iron)
     disk(x,7.811,84.208,.026,.033,0x161616,7)
   }
   B(0,8.422,84.443,9.39,.178,.721,cream)
   B(0,8.523,84.506,9.61,.069,.514,pale)
   const frieze=new T.PlaneGeometry(9.411,.09),uv=frieze.attributes.uv
   for(let j=0;j<4;j++)uv.setX(j,26*uv.getX(j))
   translated(frieze,0,8.567,84.784,M.bead)
   B(0,8.618,84.709,9.571,.043,.217,edge)
   B(0,8.317,84.537,9.37,.046,.376,aged)
   B(0,9.333,84.371,9.268,.22,.163,aged)
   for(let j=-37;j<=37;j++)B(j*.123,9.352,84.515,.081,.137,.157,cream)
   for(let i=-4;i<=4;i++)disk(i*.914,8.438,84.81,.066,.022,pale,9)
 }
 // Keep the moving district reflection subdued against the warm interior.
 function portalGlass(source){
   if(!source?.isMaterial)return source
   if(k.shared.metDoorTint)return k.shared.metDoorTint
   const pane=source.clone()
   pane.name='Met • door glazing';pane.userData.noShadow=true
   pane.customProgramCacheKey=()=>source.customProgramCacheKey()+'/MetDoorTint1'
   pane.onBeforeCompile=function(shader,r){
      source.onBeforeCompile.call(this,shader,r)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight*=vec3(.284,.211,.169);
        #include <opaque_fragment>
      `)
   }
   return k.shared.metDoorTint=pane
 }
 function porticoDoors(){
   const glassLayer=portalGlass(k.finish('shopglass'))
   for(let i=-1;i<=1;i++){
     const x=i*2.23
     // Leave depth between the curved gallery echo and reflective pane.
     // The stone back of the hall stops at z=83.611.
     B(x,7.047,83.703,1.923,1.708,.119,glass)
     const transom=new T.PlaneGeometry(1.891,1.637,6,1),st=transom.attributes.uv
     for(let j=0;j<st.count;j++){
       const u=st.getX(j)
       transom.attributes.position.setZ(j,.086*(2*u-1)**2)
       st.setXY(j,(i+1+.012+.976*u)/3,.546+.445*st.getY(j))
     }
     transom.computeVertexNormals()
     translated(transom,x,7.058,83.784,M.doors)
     panel(x,7.058,84.083,1.876,1.626,glassLayer)
     B(x,6.238,83.883,1.776,.037,.427,0x654524)
     B(x,7.851,83.883,1.776,.048,.431,0x36291d)
     for(let t of sides){
       B(x+t*.914,7.046,83.874,.069,1.688,.412,0x4f371c)
       B(x+t*.924,6.876,84.113,.112,1.991,.201,iron)
       B(x+t*.883,7.033,84.228,.016,1.712,.031,bronze)
       B(x+t*.863,7.045,84.126,.028,1.631,.112,0x755535)
     }
     B(x,6.161,84.151,1.943,.187,.22,iron)
     B(x,6.096,84.259,1.931,.022,.04,bronze)
     B(x,6.247,84.206,1.903,.043,.184,bronze)
     B(x,6.273,84.161,1.739,.024,.077,0xb18554)
     B(x,7.835,84.114,1.755,.027,.089,0x916d43)
     B(x,6.149,84.271,.191,.071,.092,0x342d21)
     B(x,6.149,84.315,.163,.049,.026,0x191916)
     disk(x,6.143,84.332,.016,.022,0x47433a,7)
     if(hall&&!i){
       // The middle leaves fold inside the existing Met Hall passage.
       for(let t of sides){
         B(t*.911,4.886,84.069,.124,2.452,.304,iron)
         B(t*.874,4.883,84.217,.029,2.341,.056,bronze)
       }
       continue
     }
     B(x,4.888,83.872,1.943,2.459,.251,dark)
     const g=new T.PlaneGeometry(1.931,2.429),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,(i+1+.012+.976*uv.getX(j))/3,.012+.503*uv.getY(j))
     translated(g,x,4.882,84.016,M.doors)
     panel(x,4.881,84.073,1.888,2.42,glassLayer)
     for(let t of sides){
       const u=x+t*.47
       for(let v of sides){
         B(u+v*.431,4.882,84.143,.074,2.422,.138,iron)
         B(u+v*.391,4.914,84.209,.018,2.147,.019,bronze)
       }
       for(let y of [3.806,5.978]){
         B(u,y,84.149,.884,.149,.161,iron)
         B(u,y+.042,84.234,.821,.015,.025,bronze)
       }
       // Paired pull plates, turned ferrules and polished hand grips.
       const handle=x+t*.142
       B(handle,4.587,84.131,.089,.751,.095,bronze)
       for(let y of [4.332,4.841]){
         disk(handle,y,84.181,.054,.061,bronze,10)
         disk(handle,y,84.218,.041,.031,0xc3a074,9)
         R(handle,y,84.209,handle,y,84.324,.02,bronze,7)
         post(handle,84.323,y-.039,y+.039,.028,bronze,8)
       }
       post(handle,84.324,4.359,4.813,.024,0xc6a268,8)
       B(u,3.717,84.139,.937,.103,.186,bronze)
       B(u,3.855,84.209,.796,.156,.071,0x6c5941)
       B(u,3.943,84.219,.802,.019,.077,0xa6824d)
       B(u,6.006,84.247,.328,.072,.103,bronze)
       R(u,6.029,84.294,u+t*.294,6.072,84.244,.011,bronze,5)
     }
   }
 }
 function entry(x,main){
  const r=4.53,y=13.87
  // Deep-set lunette with two stone uprights, pierced bronze grille, and
  // lights in the central bay. The flanking openings have blind lower bays.
  const P=[-3.92,0,0,3.92,0,0,3.92,.69,0,-3.92,.69,0],I=[0,1,2,0,2,3],U=[0,0,1,0,1,.15,0,.15]
  for(let i=0;i<24;i++){
   const t=i*pi/24
   P.push(3.92*cos(t),.69+3.92*sin(t),0);U.push(.5+.5*cos(t),.15+.85*sin(t))
   if(i)I.push(3,3+i,4+i)
  }
  // Opaque splay all the way to the back of the old stone opening. The
  // splay fully overlaps the fan even when seen from directly underneath.
  curvedWindow(x,y,83.598,4.634,0x5e5247)
  B(x,13.279,83.571,9.21,1.355,.073,0x564b41)
  translated(raw(P,I,U),x,12.59,83.645,M.grille)
  B(x,12.54,83.92,9.16,.26,1.1,pale)
  for(const side of sides)B(x+side*1.43,15.04,83.95,.49,4.98,.69,stone)
  // Let the upper pale course project over the cream return. Their
  // overlapping faces would otherwise share the same plane at mid LOD.
  for(const [h,t,m,d] of [[8.67,.28,trim],[8.92,.22,cream],[9.13,.26,pale,.024],[12.12,.19,aged],[12.31,.16,pale]])B(x,h,84.04+(d||0),d?9.88:9.85,t,1.26,m)
  B(x,10.68,83.87,9.25,2.91,.86,pale)
  B(x,10.931,84.332,8.66,1.973,.078,aged)
  B(x,10.86,84.385,8.498,1.801,.087,cream)
  if(near){
   B(x,9.62,84.32,9.24,.14,.16,aged)
   B(x,9.71,84.36,9.30,.08,.17,cream)
   for(let s of sides){
    B(x+s*4.25,15.35,84.04,.73,3.42,.62,pale)
    B(x+s*4.45,13.34,84.07,.47,1.83,.52,cream)
   }
   arc(x,13.28,83.603,3.94,5.23,.792,pale,26)
   arc(x,13.28,83.61,3.84,3.94,.87,aged,26)
   arc(x,13.28,84.43,3.93,4.07,.11,edge,26)
   for(let i=-3;i<=3;i++){
    const u=i*1.12,h=13.28+sqrt(3.864**2-u*u)-12.69
    B(x+u,12.69+h/2,83.69,.052,h,.072,0x312926)
   }
   for(let j=1;j<4;j++)B(x,12.59+j*1.153,83.712,2*sqrt(3.864**2-(j*1.153-.69)**2),.057,.083,0x322825)
   // Relief over the painted grille. Only the complete diamonds inside
   // the circular opening need raised bars, the edge is behind the trim.
   for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
     const u=i*1.12,v=12.59+j*1.153
     if((abs(u)+.56)**2+(v+1.153-13.28)**2>3.91**2)continue
     for(const s of sides)R(x+u-.56*s,v,83.774,x+u+.56*s,v+1.153,83.774,.037,0x211c1a,5)
     disk(x+u,v+.576,83.813,.079,.056,bronze,8)
   }
   B(x,11.942,84.447,8.749,.129,.278,edge)
   B(x,10.023,84.474,8.732,.088,.176,trim)
   for(let s of sides){
    B(x+s*4.28,10.978,84.442,.086,1.813,.25,trim)
    B(x+s*1.43,14.64,84.317,.365,3.946,.082,pale)
    B(x+s*1.43,12.79,84.107,.698,.204,.701,cream)
   }
   for(let s of sides)B(x+s*4.12,6.05,84.23,.83,4.88,.68,stone)
  }else arc(x,13.28,83.61,3.86,5.32,.78,cream,15)
  for(const [a,d,w,m] of [[4.52,.29,.28,pale],[4.81,.19,.63,stone],[5.44,.38,.18,pale],[5.63,.19,.12,aged],[5.76,.36,.34,pale],[6.09,.50,.18,edge]]){
   if(!near&&a!==4.81&&a!==5.76)continue
   arc(x,y,84.33,a,a+w,d,m,near?24:13)
   for(let s of sides)B(x+s*(a+w*.5),8.87,84.33+d*.5,w,10,d,m)
  }
  beaded(x,y,84.994,5.006,.133,29,pi,72)
  beaded(x,y,84.733,5.944,.116,35,pi,72)
  beaded(x,13.28,84.581,4.012,.109,25,pi,58)
  B(x,20.09,84.97,1.09,1.18,.82,pale)
  B(x,8.469,83.85,9.16,.279,.47,aged)
  const stride=main?2.23:2.93
  if(!main||!near)for(let i=-1;i<=1;i++){
   const X=x+i*stride
   if(hall&&main&&!i){
     B(0,7.523,83.74,2.1,2.245,.53,glass)
     for(let d of sides)B(.912*d,6.078,84.113,.105,4.794,.211,bronze)
     for(let y of [6.42,8.04,8.29])B(0,y,84.155,1.93,.11,.22,bronze)
     continue
   }
   B(X,6.19,83.74,stride-.12,4.91,.53,main?dark:stone)
   if(main){
    panel(X,6.1,84.017,1.93,4.59,glass)
    for(const j of [-1,0,1])B(X+j*.92,j?6.1:5.06,84.132,.091,j?4.61:2.66,.18,bronze)
    for(const y of [3.85,6.42,8.04,8.29])B(X,y,84.155,1.93,.11,.22,bronze)
   }else{
    B(X,6.67,84.18,1.43,2.04,.32,trim)
    panel(X,6.68,84.353,1.01,1.73,0x302e2e)
    for(let s of sides)B(X+s*.598,6.65,84.41,.136,2.05,.18,cream)
    B(X,5.65,84.42,1.61,.19,.33,pale)
    if(near){
     for(let j=-1;j<=1;j++)B(X,6.66+j*.39,84.38,1.03,.051,.055,iron)
     for(let j=-1;j<=1;j++)B(X+j*.249,6.64,84.41,.037,1.662,.048,bronze)
     for(let j=0;j<8;j++)B(X,4.158+j*.549,84.035,2.49,.028,.115,0x948675)
     B(X,7.784,84.384,1.68,.206,.427,edge)
    }
   }
  }
  if(!main||!near)for(let j=-1.5;j<=1.5;j++){
   const X=x+stride*j
   B(X,6.18,84.08,.56,4.93,1.08,stone)
   B(X,8.35,84.11,.77,.3,1.18,cream)
   B(X,4.09,84.11,.73,.69,1.16,trim)
   if(near){
    post(X,84.54,4.15,8.31,.33,pale,12)
    post(X,84.54,8.05,8.19,.424,cream,12)
    post(X,84.54,4.24,4.45,.39,aged,12)
   }
  }
  if(!main)exhibition(x)
  else lintelBanner()
  if(!near)return
  for(let i=0;i<=16;i++){
   const t=i*pi/16
   R(x+4.84*cos(t),y+4.84*sin(t),84.533,x+5.43*cos(t),y+5.43*sin(t),84.533,.013,aged,4)
  }
  for(let s of sides){
   roundel(x+s*4.986,19.332,84.442,-s)
   B(x+s*5.41,13.83,84.65,1.83,.36,.81,pale)
   B(x+s*5.41,13.57,84.6,1.55,.18,.64,trim)
   B(x+s*5.41,14.11,84.73,1.99,.15,.88,edge)
  }
  for(let s of sides)palmette(x+s*.426,19.682,85.232,.395,1.018,.378,s*.71)
  S(x,20.334,85.391,.394,.421,.274,trim)
  S(x,20.245,85.588,.281,.312,.161,edge)
  palmette(x,19.57,85.452,.391,.517,.175)
  if(main)phases(vestibule,porticoDoors)
 }
 function mainFacade(){
  const front=84.35
  if(hall){
   for(const side of sides){
     if(!egypt||side<0){
       B(side*31.53,11.01,65.07,1.08,23.54,36.92,stone)
       continue
     }
     // Keep the thick backing wall above Gallery 100 and below its
     // floor. The interior leaves and casing own the opening at eye level.
     B(31.53,16.637,65.07,1.08,12.286,36.92,stone)
     B(31.53,1.319,65.07,1.08,4.158,36.92,stone)
     B(31.53,6.446,49.144,1.08,7.998,5.068,stone)
     B(31.53,6.446,81.593,1.08,7.998,3.874,stone)
   }
   for(const s of sides)B(s*21.5,11.01,47.85,19,23.54,.62,stone)
   B(0,22.37,65.07,62,.82,36.92,stone)
  }else B(0,11.01,65.07,64.14,23.54,36.92,stone)
  // Arch reveals cut through the front layer. A dark surround on the
  // return separates each lunette from its concentric stone mouldings.
  if(!far){
   const s=new T.Shape()
   s.moveTo(-32.07,-.4);s.lineTo(32.07,-.4);s.lineTo(32.07,21.7);s.lineTo(-32.07,21.7);s.closePath()
   for(let x of [-17.8,0,17.8]){
    const q=new T.Path();q.moveTo(x-4.56,3.5);q.lineTo(x-4.56,13.87)
    q.absarc(x,13.87,4.56,pi,0,true);q.lineTo(x+4.56,3.5);q.closePath();s.holes.push(q)
   }
   translated(new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:.84,curveSegments:near?18:8}),0,0,front-.84,stone)
   phases(...[-17.8,0,17.8].map(x=>function arch(){entry(x,!x)}))
  }else{
   for(const x of [-17.8,0,17.8])B(x,10.38,83.64,8.74,13.4,.29,aged)
       B(0,10.852,84.627,8.43,2.16,.074,0xbd1735)
  }
  phases(attic,...bays.map(x=>function coupledColumns(){pair(x)}),parapet)
 }
 function attic(){
  B(0,24.02,65.04,64.35,4.69,39.22,stone)
  B(0,26.45,65.14,65.08,.39,40.13,pale)
  B(0,26.73,65.14,61,.2,35.1,0xaba99e)
  for(const [h,t,d,m] of [[20.92,.42,.61,trim],[21.27,.3,.96,pale],[21.72,.56,.79,cream],[22.17,.33,1.33,pale],[22.44,.23,1.55,trim],[22.68,.31,1.85,edge],[25.84,.22,.84,trim],[26.17,.33,1.24,pale]]){
   if(far&&h!==22.68)continue
   trimBox(0,h,84.22,64.46,t,d,m)
  }
 }
 function pair(x){
   B(x,1.8,86.2,8.44,4.12,4.53,stone)
   B(x,3.77,86.33,8.64,.32,4.56,pale)
   if(near)grotto(x)
   for(const s of sides)column(x+2.64*s,86.17)
   B(x,21.36,86.22,8.75,1.51,3.74,cream)
   B(x,22.33,86.22,9.32,.58,4.55,trim)
   B(x,22.75,86.14,9.6,.43,5.15,edge)
   B(x,23.63,86.13,8.5,1.36,3.35,stone)
   B(x,24.56,86.01,8.82,.51,3.82,cream)
   if(!far){
    // The four groups left in the rough are stepped courses of large,
    // irregular blocks. Keep the bare stone rather than adding figures.
    const random=k.rng(8580+Math.round(x*10))
    B(x,24.956,86.74,8.02,.34,2.334,trim)
    for(let j=0;j<3;j++){
      const n=5-j,w=1.452-.09*j
      for(let i=0;i<n;i++){
        const d=i-(n-1)/2,dy=.748-random()*.075,lean=j===2?d*.173:.02*d
        B(x+w*d+.058*sin(i),25.428+.707*j,86.921+.176*random(),w-.06,dy,2.145-.186*random(),(i+2*j)%3===0?aged:cream,.051*(random()-.5),.034*(random()-.5),lean)
      }
    }
    B(x-.097,27.545,86.9,1.921,.783,1.688,trim,-.054,.021,.028)
    B(x+.028,28.024,87,.906,.716,1.218,aged,.111,.211,-.273)
    if(near){
     B(x,21.04,88.12,8.81,.146,.31,edge)
     B(x,21.531,88.09,8.96,.219,.643,aged)
     B(x,22.927,88.679,9.761,.112,.249,cream)
     B(x,23.157,87.885,8.646,.178,.316,trim)
     for(let s of sides){
       B(x+s*3.295,25.971,86.641,.928,1.881,1.38,aged,0,.016,-s*.116)
       B(x+s*3.47,26.999,86.671,.616,1.224,.744,trim,0,.149,-s*.377)
       palmette(x+s*3.351,26.579,86.968,.701,1.349,.639,s*.732)
       B(x+s*4.67,22.382,86.34,.177,.224,4.325,pale)
     }
    }
   }
 }
 function parapet(){
  if(near){
   // Farther apart than the attic dentils, brackets carry an overhanging
   // cornice. The rear plane is shaded under the lip between them.
   for(const [h,t,d,m] of [[20.752,.164,.764,aged],[21.496,.126,1.103,trim],[21.92,.241,.868,aged],[22.874,.128,1.909,pale],[25.683,.135,.67,aged]]){
    trimBox(0,h,84.22,64.42,t,d,m)
   }
   for(let i=-35;i<=35;i++){
    const x=i*.891,proj=bays.some(u=>abs(u-x)<4.58),depth=proj?88.505:85.893
    B(x,22.081,depth-.168,.437,.472,.531,cream,-.004,.242)
    B(x,22.377,depth-.058,.466,.123,.447,edge)
    if(i%3===0)palmette(x,22.381,depth+.089,.294,.572,.289)
   }
   for(let x of [-17.8,0,17.8]){
    for(let j=-4;j<=4;j++){
     const u=x+1.126*j
     B(u,26.818,84.797,1.095,.419,.736,aged)
     B(u,27.285,84.679,.698,.887,.815,trim)
     palmette(u,27.017,84.972,.496,1.067,.288)
     if(j===4)continue
     relief(8,2,(v,w,i,l)=>[v*1.126,.481*(1-2*v)**2+w*.298,.041+.126*sin(pi*w),.694+.216*w],u,26.862,85.012)
    }
   }
  }
 }
 function sideBay(x,z,r,base,spring,cap=true){
  if(far){panel(x,(base+spring)*.5,z+.025,r*1.84,spring-base,0x304049);return}
  const high=spring-base
  panel(x,base+high*.5,z+.03,2*r,high,near?0x35414a:glass)
  curvedWindow(x,spring,z+.033,r,0x344148)
  B(x,base-.12,z+.22,2*r+.72,.24,.53,pale)
  if(near){
   card(x,base+high*.5,z+.063,1.936*r,high-.078,M.grille)
   arc(x,spring,z+.02,r,r+.26,.27,pale,11)
   arc(x,spring,z+.23,r+.27,r+.37,.13,cream,11)
   for(let s of sides){
    B(x+s*(r+.14),base+high*.5,z+.15,.27,high,.27,pale)
    B(x+s*r*.54,base+high*.5,z+.109,.096,high,.118,iron)
    B(x+s*(r+.21),spring,z+.26,.67,.23,.52,cream)
   }
   B(x,spring,z+.15,2*r,.14,.19,iron)
   B(x,spring-.82,z+.15,2*r,.11,.16,iron)
   B(x,spring+r+.17,z+.33,.39,.57,.33,edge)
   if(cap)disk(x,spring+r+.28,z+.51,.16,.11,trim,9)
  }
 }
 function wingMass(x,y,z,w,h,d){
   if(!egypt||x<0){B(x,y,z,w,h,d,stone);return}
   // The Egyptian rooms open behind the exterior. The attic, its trim and
   // all street-facing window positions stay at their surveyed datums.
   const high=y+h*.5,low=y-h*.5,soffit=10.661
   B(x,(soffit+high)*.5,z,w,high-soffit,d,stone)
   B(x,(soffit+low)*.5,z+d*.5-.562,w,soffit-low,1.124,stone)
 }
 // At street level the rusticated plinth has a second row of barred
 // basement lights. Project the sill, reveal and cap independently to
 // throw narrow shadows even from almost parallel to the long wing.
 function plinthLights(s){
    const w=15.254,x0=s*39.728,z=82.856
    for(let j=0;j<6;j++){
      const h=.707+.627*j
      // Narrow recessed beds between the larger courses
      if(j>1&&j<5)continue
      B(x0,h,z+.079,w,.598,.162,j===0?trim:stone)
      B(x0,h-.306,z+.061,w,.026,.135,aged)
    }
    B(x0,.414,z+.149,w,.266,.322,aged)
    B(x0,1.584,z+.131,w,.119,.302,trim)
    B(x0,1.689,z+.145,w,.086,.334,pale)
    B(x0,3.468,z+.092,w,.151,.22,trim)
    B(x0,4.089,z+.184,w,.174,.419,aged)
    B(x0,4.173,z+.247,w,.056,.492,cream)
    B(x0,4.901,z+.198,w,.226,.462,trim)
    for(let j=0;j<3;j++){
       const x=s*(34.647+5.084*j)
       const w=3.763
       B(x,2.558,z+.042,w,1.627,.09,dark)
       for(let t of sides){
         const u=x+t*(w*.5+.327)
         for(let i=0;i<3;i++){
           B(u,2.022+i*.539,z+.102,.643,.52,.211,i===2?cream:stone)
           B(u,1.75+i*.539,z+.055,.652,.022,.114,aged)
         }
         B(x+t*1.809,2.564,z+.119,.129,1.674,.116,aged)
         B(x+t*1.713,2.562,z+.089,.059,1.658,.153,iron)
       }
       // Wrought-iron screens at the face of the recess, set off from
       // the dark glass and the zinc trim on the horizontal head.
       B(x,2.563,z+.096,3.412,1.541,.044,0x25231f)
       for(let i=-5;i<=5;i++)B(x+i*.296,2.557,z+.151,i===0?.116:.048,1.507,.052,i?iron:bronze)
       for(let i=-1;i<=1;i++)B(x,2.637+i*.492,z+.196,3.447,.052,.051,iron)
       B(x,1.744,z+.274,3.883,.113,.571,trim)
       B(x,3.325,z+.234,3.912,.103,.449,aged)
       B(x,3.426,z+.196,3.981,.141,.551,pale)
       // Nested bands beside the narrow ground-floor pediments.
       for(let t of sides)B(x+t*1.765,9.32,z+.191,.109,5.615,.338,trim)
    }
    for(let t of sides){
       B(x0+t*7.473,4.85,z+.481,.29,1.164,.079,aged)
       B(x0+t*7.487,4.948,z+.525,.316,.419,.079,cream)
    }
    // Rusticated courses return into the pavilion beside the shade
    // gardens. Keep this wash well behind the accessible doors.
    for(let u of [55.58,77.472]){
       const x=s*u
       for(let j=0;j<4;j++){
          const y=.921+j*.762
          B(x,y,85.723,11.697,.715,.081,j===1?cream:stone)
          B(x,y-.382,85.717,11.697,.043,.072,trim)
       }
       for(let t of sides){
          const X=x+t*2.871
          B(X,2.234,85.792,2.479,1.694,.068,0x332e27)
          B(X,2.234,85.835,2.182,1.513,.052,0x25251f)
          for(let i=-4;i<=4;i++)B(X+i*.244,2.198,85.891,.038,1.555,.057,iron)
          for(let i=-1;i<=1;i++)B(X,2.194+i*.556,85.933,2.241,.054,.051,iron)
          for(let d of sides){
             B(X,2.248+d*.865,85.906,2.627,.115,.382,trim)
             B(X+d*1.211,2.264,85.851,.128,1.514,.238,aged)
          }
       }
    }
 }
 function wing(s){
   // Three pedimented lights either side of Hunt's pavilion.
   wingMass(s*39.7,9.7,67.32,15.38,20.4,31.06)
   B(s*39.7,20.1,67.42,15.74,.67,31.9,pale)
   B(s*39.7,19.32,83.15,15.4,.25,.68,aged)
   B(s*39.7,15.47,83.17,15.55,.38,.88,trim)
   for(let j=0;j<3;j++){
    const x=s*(34.65+j*5.02)
    panel(x,9.26,82.891,2.38,5.47,glass)
    if(!far){
     pediment(x,12.44,83.41,3.44,.81,.64)
     for(let t of sides)B(x+t*1.33,9.43,83.19,.35,5.79,.73,cream)
     B(x,6.46,83.34,3.37,.36,.96,pale)
     B(x,17.61,82.94,3.57,2.43,.22,trim)
     B(x,17.61,83.12,3.24,2.11,.17,cream)
     if(near){
      B(x,9.32,82.923,1.984,5.37,.044,0x313131)
      card(x,9.02,82.964,1.814,4.699,M.grille)
      B(x,9.243,83.056,.088,5.249,.181,iron)
      B(x,10.512,83.048,2.112,.118,.194,iron)
      B(x,11.945,83.093,2.18,.397,.346,aged)
      B(x,12.27,83.356,3.714,.142,.947,edge)
      for(let t of sides)B(x+1.221*t,11.841,83.403,.406,.648,.654,trim,0,.267)
      if(j!==2){
       // Standing caryatids between the blind attic panels.
       const u=x+s*2.509
       B(u,15.909,83.388,.91,.361,.794,cream)
       B(u,19.059,83.292,1.012,.213,.753,pale)
       S(u,18.564,83.381,.226,.286,.243,cream)
       S(u-.021*s,18.502,83.525,.176,.203,.164,edge)
       relief(12,6,(v,w,i,j)=>{
        const q=(v-.5)*pi,f=(i%2)*.086
        const r=[.476,.443,.347,.284,.313,.419,.216][j]+f
        return [sin(q)*r+.098*s*sin(tau*w),w*2.227,cos(q)*r+.109,.691+f*2.56]
       },u,16.067,83.106)
       for(let t of sides){
        R(u+t*.273,18.172,83.364,u+t*.582,18.473,83.375,.113,cream,7)
        R(u+t*.582,18.454,83.375,u+t*.326,18.899,83.511,.102,cream,7)
       }
      }
     }
    }
   }
   // Recessed colonnade and street-level entrances at 81st and 83rd.
   wingMass(s*68.25,8.78,68.03,41.86,18.65,29.64)
   B(s*68.25,18.37,67.91,42.19,.56,31.17,pale)
   B(s*68.25,15.12,83.09,41.93,.38,.78,trim)
   B(s*60.6,4.48,83.13,57.1,.42,.94,pale)
   if(!far){
    B(s*68.25,18.02,83.27,42.25,.21,.7,aged)
    for(let j=0;j<8;j++){
     const x=s*(49.96+j*5.22)
     sideBay(x,82.85,1.52,6.11,12.31)
     B(x+s*2.5,9.84,82.99,.81,10.45,.44,pale)
     panel(x,2.83,82.91,1.64,1.87,glass)
     if(near)B(x,2.8,83.05,.094,1.89,.2,iron)
    }
    B(s*65.46,1.76,84.21,36.1,3.97,2.95,stone)
    B(s*65.46,3.84,84.37,36.38,.28,3.18,edge)
    if(near)plinthLights(s)
    for(let j=-1;j<=1;j++){
     B(s*67.4+j*2.84,1.98,85.74,2.46,3.54,.18,glass)
     B(s*67.4+j*2.84,1.93,85.92,.095,3.59,.22,bronze)
    }
    B(s*67.4,4.04,86.82,10,.25,2.77,iron)
    B(s*67.4,4.22,88.23,10,.28,.19,bronze)
    for(let t of sides)R(s*67.4+t*4.34,5.52,83.06,s*67.4+t*4.34,4.21,88.17,.048,iron)
   }
   // Projecting end pavilions, each with an inner skylight.
   wingMass(s*120.68,9.01,72.72,62.98,19.04,43.12)
   B(s*120.68,18.63,72.75,64,.52,44.71,pale)
   B(s*120.68,19.21,72.73,61.99,.74,42.37,trim)
   B(s*120.68,19.63,72.79,60,.22,41.05,lead)
   B(s*120.68,14.92,94.4,63.01,.51,.69,pale)
   B(s*120.68,4.26,94.46,63.08,.42,.87,cream)
   if(!far){
    for(let j=0;j<11;j++){
     const x=s*(93.72+j*5.39)
     sideBay(x,94.28,1.53,5.98,11.66)
     B(x+s*2.65,9.72,94.49,.9,10.21,.51,cream)
     B(x+s*2.65,14.6,94.58,1.27,.5,.73,pale)
     if(near)B(x,2.72,94.31,1.95,1.84,.12,glass)
    }
    k.group(s*152.16,0,72.75,s*pi/2,()=>{
     for(let i=-3;i<=3;i++)sideBay(i*5.64,.02,1.33,5.8,11.73,false)
     B(0,14.92,.17,43.1,.51,.69,pale)
    })
   }
 }
 // Plaza granite has the same mineral inclusions as the nosings but
 // larger, flush panels. Join both tree allées at the same survey datum.
 // Quantise only the cut lines. Veins and runoff continue across panels.
 function plazaGranite(m){
    if(!m?.isMaterial||!near||!k.night)return m
    if(k.shared.metWalkstone)return k.shared.metWalkstone
    const a=m.clone()
    a.name='Met • flame-finished granite';a.userData.metRoom=3
    a.customProgramCacheKey=()=>'MetKochGranite2'
    a.onBeforeCompile=function(shader,r){
      m.onBeforeCompile.call(this,shader,r)
      const u=shader.uniforms
      if(!u.gaFilm||!u.nxLocal||!u.gaDetail)return
      u.gaDetail.value=0
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        {
          vec2 p=nxStone.xz;
          vec2 ft=.571*fwidth(p)+.0008;
          // A single carved profile meets both landings. Map joints in
          // metres around the rounded lip and onto the vertical face, with
          // no overlapping strip faces or detached black joint geometry.
          if(nxStone.y>.052&&abs(p.x)<21.49&&p.y<103.11){
            bool fascia=nxNormal.y<.971;
            float depth=p.y-90.62-(fascia?.024:.0);
            float leg=clamp(floor(depth/4.54),0.,2.);
            float along=depth-4.54*leg;
            float n=clamp(floor(along/.48),0.,6.);
            bool tread=depth>=.0&&along<3.36;
            bool portico=depth<.0;
            float course=tread?n+leg*7.:portico?24.+floor(depth/1.269):22.+leg;
            float width=tread?2.956:portico?1.487:1.988;
            float lane=(p.x+.017+.032*leg)/width+.5*mod(course,2.);
            vec2 slab=vec2(floor(lane),course);
            float tint=gaRand(slab+3.17);
            float color=gaRand(slab+26.83);
            float alongStone=portico?1.269:1.18;
            float cutX=(.5-abs(fract(lane)-.5))*width;
            float cutZ=(.5-abs(fract((depth-4.54*leg+(portico?.0:-3.36))/alongStone)-.5))*alongStone;
            float px=tread||cutX<cutZ?ft.x:ft.y;
            float cut=tread?cutX:min(cutX,cutZ);
            float chip=.0047+.0025*gaF.r+.0017*gaG.b+.0037*smoothstep(.239,.41,gaF.a+gaV.g*.35);
            float seam=(1.-smoothstep(chip-px,chip+px,cut))*min(1.,.0105/px);
            float weather=(1.-smoothstep(.003-px,.041+px,cut))*min(1.,.055/px);
            float frost=smoothstep(.22,.382,gaF.r+.414*gaF.g-.229*gaM.g);
            float pitch=gaF.a-.47*gaF.g+.42*gaG.g-.185*gaV.r;
            float dark=smoothstep(.219,.407,pitch);
            float pepper=smoothstep(.076,.361,gaF.b+.475*gaF.g+.238*gaG.b);
            float riser=3.656-.172*(n+7.*leg+.5)-nxStone.y;
            float lip=1.-smoothstep(.019,.038,abs(riser));
            float joint=smoothstep(.062,.132,riser);
            float ahead=clamp(.48*(n+1.)-along,.0,.48);
            float worn=(1.-smoothstep(.019,.143,ahead))*(.66+.52*gaM.r+.272*gaV.r);
            float rubber=gaWear*smoothstep(.269,.38,pitch+.42*gaM.g);
            float rail=min(abs(abs(p.x)-4.52),abs(abs(p.x)-13.38));
            float fall=1.-smoothstep(.012,.24+.157*gaV.g,rail);
            float apron=tread?fall*(.21+.39*gaTrack):portico?1.-smoothstep(84.5,86.535,p.y):fall*.091;
            vec3 hue=vec3(1.225,1.225,1.217)+vec3(.054,.029,-.077)*(color-.5);
            hue*=.887+.226*tint;
            hue*=1.-.37*seam-.187*weather+.086*frost-.132*pepper-.073*dark;
            float side=portico?1.-smoothstep(.04,.847,abs(abs(p.x)-4.566)):1.-smoothstep(.031,.414,abs(abs(p.x)-21.113));
            if(portico)side*=1.-smoothstep(88.41,88.967,p.y);
            hue*=1.-.19*apron-.168*rubber-.091*gaWear-side*(.31+.133*gaTrack);
            if(tread)hue*=fascia?1.041+.117*lip-.143*joint:.961+.176*worn-.177*smoothstep(.385,.49,ahead);
            outgoingLight*=hue;
          }else{
          float fountain=max(abs(abs(p.x)-37.7),abs(p.y-99.9))-7.765;
          vec2 v=vec2(p.x-25.,p.y-94.12);
          vec2 uv=v/vec2(1.25,.734);
          float course=floor(uv.y);
          uv.x+=.5*mod(course,2.);
          vec2 sheet=floor(uv);
          float shade=gaRand(sheet+31.73);
          vec2 band=(.5-abs(fract(uv)-.5))*vec2(1.25,.734);
          float d=min(band.x,band.y);
          float chip=.00278+.00131*gaF.x+.00213*gaG.g;
          float pix=d==band.x?ft.x:ft.y;
          float seam=(1.-smoothstep(chip-pix,chip+pix,d))*min(1.,.008/pix);
          float arris=(1.-smoothstep(.0045-pix,.009+pix,d))*min(1.,.017/pix);
          float closeCut=1.-smoothstep(.038,.256,pix);
          float mica=smoothstep(.058,.446,gaF.b+.423*gaF.g+.278*gaG.b);
          float salt=smoothstep(.22,.382,gaF.r+.394*gaF.g);
          float sheen=smoothstep(.179,.498,gaM.a+.32*gaV.r+.22*gaG.g);
          float heel=1.-smoothstep(.056,.50+.363*sheen,abs(fountain));
          float stain=1.-smoothstep(.015,.54+.188*gaM.r,abs(fountain-.227));
          float wash=gaWear*.069+.289*heel+.089*stain;
          vec3 courseTone=vec3(.826,.839,.858)*(.909+.149*shade);
          courseTone*=vec3(.957+.051*shade,.986,1.02-.053*shade);
          float marks=1.-.386*seam-.16*arris+.089*salt*closeCut-.153*mica*closeCut;
          marks*=1.-.156*sheen-.671*wash;
          outgoingLight*=courseTone*marks;
          }
        }
        #include <opaque_fragment>
      `)
    }
    return k.shared.metWalkstone=a
 }
 // The step edge is both a silhouette and a shadow caster. Sweep one
 // face around each stone lip, sharing no triangles with the side parapets.
 function stairProfile(m){
   const P=[],I=[],a=21.455
   let D=84.209,H=top
   const to=(z,y)=>{
     const i=P.length/3
     P.push(-a,H,D,-a,y,z,a,y,z,a,H,D);I.push(i,i+1,i+2,i,i+2,i+3)
     D=z;H=y
   }
   const lead=(d,h,next)=>{
     to(d-.007,h)
     to(d+.004,h-.008)
     to(d+.008,h-.046)
     to(d-.004,h-.052)
     to(d-.004,next+.005)
     to(d+.002,next)
   }
   for(let j=0;j<3;j++){
     const z=start+j*(7*run+landing),y=top-7*j*rise
     lead(z,y,y-.5*rise)
     for(let i=0;i<7;i++){
        const h=y-(i+.5)*rise,d=z+(i+1)*run
        lead(d,h,h-(i===6?.5:1)*rise)
     }
   }
   translated(raw(P,I),0,0,0,m)
 }
 function arrivalDetails(){
   const {ao}=k.shared.metGrove
   const bottleGlass=0x548594
   for(let s of sides){
      const x=s*4.18,z=86.31
      // Litter baskets are inside the returns of the stone base, as seen
      // looking uphill from the crosswalk between the two inner railings.
      post(x,z,top+.017,top+.811,.287,0x183730,12)
      post(x,z,top+.747,top+.876,.314,0x174239,14)
      post(x,z,top+.874,top+.888,.225,0x122121,12)
      for(let y of [.072,.613,.759])post(x,z,top+y,top+y+.027,.306,0x285347,14)
      for(let j=0;j<15;j++){
         const t=j*tau/15
         B(x+.282*sin(t),top+.412,z+.282*cos(t),.048,.657,.033,0x245042,t)
      }
      k.plane(x,top+.008,z,.984,.856,ao,0,-pi*.5)
      const X=s*4.214,Z=87.31,a=-s*.232
      post(X,Z,top+.04,top+1.582,.026,iron,7)
      post(X,Z,top+.061,top+.138,.065,0x5b5143,8)
      post(X,Z,top+1.183,top+1.266,.046,bronze,9)
      B(X,top+.032,Z,.501,.054,.374,iron,a)
      B(X,top+1.637,Z,.558,.76,.041,iron,a)
      paper(6,X+sin(a)*.032,top+1.637,Z+cos(a)*.032,.539,.738,a)
      for(let d of sides){
        B(X,top+1.637+d*.378,Z,.561,.023,.082,0x524f47,a)
        B(X+.274*d*cos(a),top+1.637,Z-.274*d*sin(a),.018,.731,.087,iron,a)
      }
      k.plane(X,top+.009,Z,.856,.713,ao,0,-pi*.5)
      for(let t of rail){
        const u=t*s
        for(let j=0;j<3;j++){
          const y=top-(j*7+3.5)*rise,z=start+j*(run*7+landing)+run*3.5
          post(u,z,y-.004,y+.036,.091,0x615749,9)
          post(u,z,y+.034,y+.097,.061,bronze,9)
          for(let n of [-1,1])post(u+.068*n,z,y+.023,y+.045,.009,iron,5)
          k.plane(u,y+.008,z,.375,.336,ao,0,-pi*.5)
        }
        // Return label on the inward side. Keep clear of the paths.
        if(t===rail[0]){
          const z=start-.456
          B(u,top+.616,z-.032,.226,.291,.067,iron)
          paper(3,u,top+.616,z+.007,.202,.268)
        }
      }
   }
   // Small personal objects alongside the seated groups. Locations use
   // the actual flat top of a particular cut stone, not the walking ramp.
   const props=[
     [-3.742,1,3,-.22,0],[-11.028,2,2,.455,2],[14.673,2,4,.16,0],
     [3.39,2,2,-.106,1],[20.32,0,3,-.34,1],[3.736,0,4,.113,2],
     [-12.018,0,2,.146,1],[-19.021,1,2,-.262,0],[11.72,1,3,-.188,1],
   ]
   for(let [x,j,i,a,kind] of props){
     const y=top-rise*(7*j+i+.5),z=start+run*(i+.5)+(7*run+landing)*j
     k.group(x,y,z,a,()=>{
       k.plane(0,.008,.01,.672,.397,ao,0,-pi*.5)
       if(!kind){
         // Slightly bowed gussets and two loop handles around an open top.
         const W=.371,D=.143,H=.365
         B(0,.063,0,W,.097,D,0xbfa485)
         B(0,.344,0,W-.033,.027,D-.013,0x806954)
         for(let s of sides){
            B(s*.184,.202,0,.021,.311,D-.012,0xcab28f)
            B(0,.194,s*D*.5,W,H,.017,0xf2e1be)
            let X=-.084,Y=.302
            for(let m=1;m<=8;m++){
               const t=m*pi/8,u=-.084*cos(t),v=.302+.179*sin(t)
               R(X,Y,s*.083,u,v,s*.083,.008,0xddc9a2,4)
               X=u;Y=v
            }
         }
         paper(5,0,.197,.083,.356,.34)
         B(-.041,H+.016,0,.196,.138,.019,0xf6ead0,0,.02,-.146)
       }else if(kind===1){
         B(.07,.021,.018,.227,.017,.287,0x844444)
         B(.07,.043,.018,.221,.031,.279,0xf2e2b8)
         paper(4,.07,.062,.018,.225,.284,0,-pi*.5)
         post(-.129,-.046,.015,.143,.041,0xd5a379,9)
         post(-.129,-.046,.046,.112,.043,0x794e3b,9)
         post(-.129,-.046,.143,.161,.049,0xf9ecd9,9)
         post(-.129,-.046,.159,.168,.042,0xe1d6c1,9)
       }else{
         post(.011,0,.011,.193,.044,bottleGlass,9)
         post(.011,0,.079,.154,.045,0xd2dace,9)
         post(.011,0,.189,.209,.036,bottleGlass,9)
         post(.011,0,.205,.241,.025,0x99acb4,8)
         post(.011,0,.222,.255,.028,0x1f5386,8)
       }
     })
   }
 }
 function steps(){
  const plaza=plazaGranite(granite)
  B(0,floor-.114,98.19,177.1,.228,30.1,plaza)
  for(let s of sides)B(s*120.59,floor-.104,104.10,63.95,.208,18.24,plaza)
  if(near)stairProfile(plaza)
  else B(0,top*.5,87.44,42.99,top,start-84.2,pale)
  if(!far){
   for(let j=0;j<3;j++){
    const z=start+j*(run*7+landing),y=top-7*j*rise
    if(!near){
      for(let i=0;i<7;i++){
        const h=y-(i+.5)*rise,d=z+run*(i+.5)
        B(0,(h-.15)*.5,d,42.91,h+.15,run,granite)
      }
      if(j<2)B(0,(y-rise*7)*.5,z+run*7+landing*.5,42.91,y-rise*7,landing,granite)
    }
    for(let s of sides){
     B(s*21.47,y*.5+.06,z+run*3.5,.61,y+.42,run*7+.031,stone)
     if(j<2)B(s*21.47,(y-rise*7)*.5+.06,z+run*7+landing*.5,.61,y-rise*7+.42,landing,pale)
     for(let t of rail){
      const x=t*s,Y=y+.93
      R(x,Y,z,x,Y-7*rise,z+7*run,.038,iron,9)
      if(near){
       R(x,Y-.18,z,x,Y-7*rise-.18,z+7*run,.033,iron,6)
       // Flush diffusers under the stair rail, clear of the walking line.
       B(x,Y-3.5*rise-.052,z+3.5*run,.051,.023,3.441,0xefdfc3,.0,.344)
        k.night?.light(x,Y-3.5*rise-.092,z+3.5*run,0xffdca2,.391,'sign')
      }
      for(let i=0;i<=2;i+=near?1:2)post(x,z+i*3.5*run,y-i*3.5*rise-.15,Y-i*3.5*rise,.048,iron,near?7:4)
      if(j<2)railZ(x,Y-7*rise,z+7*run,z+7*run+landing,.038,iron)
      if(j===0)railZ(x,Y,z-.44,z,.038,iron)
      if(j===2)railZ(x,Y-7*rise,end,end+.46,.038,iron)
     }
    }
   }
   if(near){
      const {ao}=k.shared.metGrove??=shadeTree(k)
      for(let s of sides){
         // Bronze end returns and the dressed stone curb along the parapets.
         for(let i=0;i<21;i++){
            let j=Math.floor(i/7),z=start+run*(i+.5)+j*landing,y=top-rise*(i+.5)
            B(s*21.096,y+.079,z,.119,.166,run-.008,edge)
         }
         for(let t of rail){
            let x=s*t
            for(let [z,y] of [[end+.457,floor],[start-.436,top]]){
               post(x,z,y,y+.932,.049,iron,7)
               post(x,z,y,y+.117,.1,bronze,8)
               S(x,y+.927,z,.051,.052,.052,0x4b4945)
            }
         }
         for(let t of [7.167,15.811]){
            k.plane(s*t,top+.014,85.82,1.645,2.826,ao,0,-pi*.5)
         }
         // Bronze sidelights and narrow return glazing are set into the stone.
         let x=s*67.4
         for(let j=-1;j<=1;j++){
           const X=x+j*2.84
           card(X,1.93,85.877,2.441,3.396,M.doors)
           for(let h of [2.425,3.632,.162])B(X,h,85.944,2.546,.108,.135,bronze)
           for(let t of sides){
              B(X+t*1.199,1.943,85.936,.118,3.531,.21,bronze)
              B(X+t*.572,1.066,85.948,1.067,.051,.068,aged)
              B(X+t*.572,.353,85.954,1.084,.218,.068,bronze)
              post(X+t*.114,86.017,.793,1.556,.036,bronze,7)
           }
         }
         B(x,4.17,88.254,10.098,.592,.126,0x383530)
         card(x,4.175,88.333,4.598,.484,M.bronze)
         for(let i=-4;i<=4;i++)B(x+i*1.052,3.857,86.825,.106,.125,2.816,0x807569)
         for(let i=-3;i<=3;i++)B(x+i*1.094,3.796,86.981,.151,.074,.266,0xf5db98)
         for(let t of sides){
            B(x+t*5.543,1.793,85.72,1.298,2.007,.141,bronze)
            card(x+t*5.543,1.792,85.81,1.212,1.893,M.sign)
         }
         for(let i=0;i<11;i++){
            const X=s*(93.72+i*5.39)
            card(X,2.713,94.394,1.864,1.759,M.lead)
            for(let t of sides)B(X+t*.956,2.719,94.426,.147,2.022,.246,trim)
            for(let y of [1.747,3.698])B(X,y,94.459,2.202,.176,.368,cream)
            B(X,2.612,94.413,1.88,.058,.049,iron)
            B(X,2.713,94.421,.059,1.772,.049,iron)
         }
      }
      // The folded center doors remain passable. Flush removable threshold
      // bars end before the first course of the landing.
      B(0,top+.016,84.675,1.737,.025,1.192,iron)
      for(let j=-11;j<=11;j++)B(j*.073,top+.031,84.675,.029,.011,1.137,j%2?0x594d42:0x6d675d)
      for(let s of sides){
         B(0,top+.028,84.675+s*.596,1.75,.019,.036,bronze)
         k.plane(s*1.134,top+.014,84.683,1.794,1.827,ao,0,-pi*.5)
      }
   }
   // Balustrades on either shoulder of the stair and stone pedestals.
   for(let s of sides){
    B(s*26.81,1.84,88.24,10.58,3.75,4.71,stone)
    B(s*26.81,3.72,88.33,10.84,.22,4.88,pale)
    for(let h of [3.97,4.85])B(s*26.87,h,90.44,10.31,.082,.115,iron)
    for(let i=0;i<=11;i++){
     const x=s*(21.74+.931*i)
     B(x,4.4,90.44,.057,.9,.064,iron)
     if(near&&i<11){
      for(let t of sides)B(x+s*.466,4.412,90.44+t*.016,.038,1.206,.037,iron,0,0,t*.824)
      disk(x+s*.466,4.412,90.493,.081,.069,bronze,7)
      B(x,4.411,90.454,.092,.159,.088,iron)
     }
    }
    if(near)for(let j=0;j<5;j++)B(s*26.885,.582+.651*j,90.599,10.435,.038,.035,aged)
   }
   if(near){
    for(let s of sides){
     for(let x=25;x<87;x+=7.5)B(s*x,floor+.005,101.94,.047,.01,22.25,0x716f67)
     for(let t of [94.12,105.85,111.58])B(s*56,floor+.006,t,65.7,.012,.062,0x767469)
     for(let t of [74.1,60.7]){
      B(s*t,1.39,86.87,.71,2.75,.43,iron)
      card(s*t,1.98,87.095,.68,1.14,M.sign)
     }
     B(s*15,top+.78,85.77,.12,1.56,.13,iron)
     B(s*15,top+.07,85.77,.69,.12,.61,iron)
     card(s*15,top+1.48,85.89,.73,1.02,M.sign)
    }
   }
   if(near)phases(arrivalDetails)
  }else B(0,1.84,(start+end)*.5,42.8,.24,end-start+.43,0xa89f93,0,.282)
 }
 function pool(x){
  const z=99.9,w=15.47
  B(x,.247,z,w,.424,w,dark)
  if(far)return
  for(let s of sides){
   B(x+s*7.57,.46,z,.32,.14,w,0x4c4542)
   B(x,.459,z+s*7.57,w-.63,.138,.32,0x4c4542)
   B(x+s*8.46,.3,z,.71,.46,8.88,granite)
   B(x+s*8.46,.547,z,.79,.12,9.18,0xafa797)
  }
  // Granite rim, bronze heads and a recessed stone bench with open joints.
  for(let s of sides){
    B(x+s*7.703,.294,z,.09,.396,15.44,soot)
    B(x,.294,z+s*7.703,15.44,.396,.09,soot)
    for(let j=-4;j<=4;j++){
       B(x+j*1.694,.476,z+s*7.567,.021,.125,.326,0x363031)
       B(x+s*7.567,.476,z+j*1.694,.329,.125,.021,0x363031)
    }
    for(let j=-2;j<=2;j++)B(x+s*8.46,.607,z+j*1.596,.804,.015,.022,soot)
  }
  if(near)for(let j=0;j<48;j++){
    const a=tau*j/48,X=x+6.5*cos(a),Z=z+6.5*sin(a)
    post(X,Z,.518,.566,.113,0x8c7753,8)
    R(X,.551,Z,X-.045*cos(a),.637,Z-.045*sin(a),.064,0x544331,7)
  }
  if(near){
    for(let d of sides){
      const n=x+8.46*d,a=d*pi*.5
      guest(n,z+2.176*d,a+.138,.607)
      guest(n,z+1.452*d,a-.184,.607,true)
      if(d<0)guest(n,z-1.633,a-.242,.607)
      k.plane(n,.069,z,2.278,13.613,k.shared.metGrove.ao,0,-pi*.5)
      cup(n-.158*d,.613,z-2.262,d+2)
    }
    for(let d of [-1,1]){
      const u=x+d*1.917
      guest(u,z+7.604,-.241*d,.531,true)
      if(d===1)guest(u+.709,z+7.593,.129,.531,true)
    }
    brochure(x-.828,.535,z+7.571,-.135)
  }
  const water=window.PlazaWater(k,b,'koch')
  k.group(x,0,z,0,()=>{
     water.square(14.87,.485)
     water.disk(6.94,.53,near?96:48)
     post(0,0,.472,.512,6.939,0x2a2928,near?96:48)
     water.jets(near)
     if(!near)return
     const plaque=k.shared.kochPlaque ||= new T.MeshStandardMaterial({
       map:k.tex(512,72,c=>{
         c.fillStyle='#36312e';c.fillRect(0,0,512,72)
         c.fillStyle='#d7a754';c.font='39px Arial';c.textAlign='center'
         c.fillText('David H. Koch Plaza',256,50)
       }),roughness:.37
     })
      k.night?.tint(plaque,'sign',.31)
      for(let j=0;j<10;j++){
         const a=j*tau/10
         k.night?.light(7.13*sin(a),1.246,7.13*cos(a),0xcee7ff,.511,'wash')
      }
     const side=x>0?-1:1
     B(side*6.05,.273,7.75,2.61,.388,.031,0x362f2e)
     k.plane(side*6.05,.273,7.776,2.582,.368,plaque)
     for(let j=0;j<48;j++){
        const a=tau*j/48,X=6.5*cos(a),Z=6.5*sin(a)
        post(X,Z,.562,.583,.093,0x514637,10)
        post(X-.046*cos(a),Z-.046*sin(a),.636,.644,.028,0x141513,8)
     }
  })
 }
 function planting(s){
    const mat=k.shared.metGarden??=frontGarden(k)
    const P=[],I=[],U=[],V=[],r=k.rng(2014+71*s)
    function crown(x,z,y,w,h,kind,spot){
       const compact=kind===3
       const turns=compact?8:3
       const phase=tau*r(),tip=(r()-.5)*w*.192
       for(let j=0;j<turns;j++){
          const a=phase+j*tau/turns+.383*r(),X=sin(a),Z=cos(a)
          const reach=w*(.166+.245*r()),rise=h*(.813+.241*r())
          const bend=compact?.655:1
          const tint=spot*(.831+.31*r())
          for(let v=0;v<=2;v++){
             const t=v*.5,d=reach*bend*(v===2?.77:v===1?1.14:.225)
             for(let u=0;u<=2;u++){
                const index=P.length/3
                const m=(u-1)*w*(compact?.392:.454)*(.79+.18*t)
                const q=(d+(u===1?.119:-.043)*w)
                P.push(x+X*q+Z*m+tip*t,y+t*rise-.084*w*abs(u-1)*t,z+Z*q-X*m)
                U.push((kind+.059+.441*u)*.25,.022+.474*v)
                const tone=tint*(.36+.298*v+.041*(u===1))
                V.push(tone*(compact?.615:1),tone,tone*(compact?.948:.827))
                if(v&&u)I.push(index-4,index-3,index,index-4,index,index-1)
             }
          }
       }
    }
    for(let i=0;i<53;i++){
       const x=s*(32.674+i*.269),z=83.817+r()*.397
       crown(x,z,.441,.714+.197*r(),.526+.251*r(),i%2?0:2,.74)
       if(i%2===0)crown(x,84.43,.453,.599+.167*r(),.416+.194*r(),i%5?1:2,.996)
    }
    for(let x of [32.687,33.59,46.302]){
       crown(s*x,83.785,.454,1.36,x===32.687?3.872:2.363,3,.754)
    }
    for(let t of sides){
       const x=(67.4+t*10.726)*s
       B(x,.238,85.831,11.816,.455,.468,granite)
       B(x,.465,85.831,11.852,.081,.471,dark)
       B(x,.493,86.051,11.853,.11,.11,trim)
       for(let j=0;j<37;j++){
         const X=x+j*.313-5.614
         const hill=.926+.269*cos(1.3*X)*sin(2.65*X)
         crown(X,85.968,.47,.586+.112*r(),(.436+.174*r())*hill,j%7<3?1:0,.965)
       }
    }
    const g=raw(P,I,U);g.setAttribute('color',new T.Float32BufferAttribute(V,3))
    translated(g,0,0,0,mat)
 }
 function landscape(){
   if(far)return
   const {leaf,ao}=k.shared.metGrove??=shadeTree(k),r=k.rng(2014)
   const shade=(x,z,w,d=w,y=.073)=>k.plane(x,y,z,w,d,ao,0,-pi/2)
   const bark=[0x66523d,0x897055,0x615242,0x6d6351]
   phases(...sides.map(s=>function grovePlanting(){
      const trees=[],grids=[],live=near&&k.world?.motion?.t?.planted
      for(let [u,z,tall] of grove){
         const x=s*u,ratio=r(),h=(tall?6.37:5.945)+ratio*(tall?1.26:.94)
         const rad=(tall?1.971:2.042)+.332*r()+.169*ratio
         const dbh=.117+.052*r()+.027*ratio
         if(near){
            grids.push([x,floor,z,1.279,1.279,.351])
            shade(x,z,3.821,3.844,.097)
         }
         if(live){
            trees.push([x,.036,z,h,rad,dbh,tall?8:6,r()*tau])
         }else{
            const Y=h*.498
            R(x,.04,z,x,Y,z,dbh*.524,bark[Math.floor(r()*4)],5)
            for(let j=0;j<4;j++){
               const a=j*pi*.5+u,D=.641+r()*.418,X=x+cos(a)*D,Z=z+sin(a)*D,y=Y+.521+r()*.611
               const n=near?6:2
               for(let i=0;i<n;i++){
                  const t=2.39*i+a,v=i*.772+j*.596,H=rad*1.272
                  k.plane(X+cos(t)*.5,y+sin(v)*.659+.65,Z+sin(t)*.623,H*(.921+r()*.291),H*(.922+r()*.31),leaf,t,(r()-.5)*2.615,v)
               }
            }
         }
      }
      if(trees.length)k.world.motion.t.planted(trees,{name:'Met Plaza'})
      if(!near)return
      phases(function grateFrames(){
        if(window.CityCurbside?.grates)window.CityCurbside.grates(k,grids,{name:'Met Plaza'})
        else for(let [x,y,z] of grids){
           B(x,.053,z,1.361,.026,1.361,0x736659)
           B(x,.065,z,1.227,.035,1.227,0x4c4640)
           for(let j=-3;j<=3;j++)B(x+j*.154,.087,z,.015,.012,1.189,0x756657)
        }
      },function foundationPlanting(){
        // Planted strip below the three pedimented windows behind each pool.
        B(s*39.58,.224,83.996,14.52,.409,1.739,granite)
        B(s*39.58,.412,83.996,14.257,.157,1.522,0x443d32)
        B(s*39.58,.42,84.82,14.61,.138,.236,trim)
        planting(s)
        shade(39.58*s,85.082,24.9,1.052)
        for(let [i,[u,z]] of seats.entries()){
           const x=u*s
           if(i!==2)guest(x+.515*s,z+.15,.127*s,.541)
           if(i===0||i===3)guest(x-.339*s,z+.145,-.167*s,.541,true)
           shade(x,z,4.26,1.963)
           B(x,.242,z,2.346,.416,.537,soot)
           B(x,.456,z,2.628,.13,.795,granite)
           B(x,.516,z,2.588,.047,.794,edge)
        }
      })
   }))
 }
 function guest(x,z,angle,top,talk=false,food=false,look=0){
   if(!near||!k.parent?.userData)return
   const m=k.frame().elements
   const X=m[12]+m[0]*x+m[8]*z,Z=m[14]+m[2]*x+m[10]*z
   const yaw=Math.atan2(m[8],m[10])+angle
   const rows=(k.parent.userData.diners??=[])
   rows.push([X,Z,yaw,m[13]+floor,top-floor,food,look,talk])
 }
 function cup(x,y,z,seed){
   post(x,z,y,y+.148,.044,0xece4d7,8)
   post(x,z,y+.025,y+.105,.048,seed%2===1?0xa27943:0x885a38,8)
   post(x,z,y+.144,y+.164,.053,0x29242a,9)
 }
 function brochure(x,y,z,d){
   B(x,y+.012,z,.186,.021,.281,0xe7dec9,d)
   B(x,y+.026,z,.173,.009,.269,0xbf2130,d)
   for(let s of sides)B(x+.067*s*cos(d),y+.033,z-.067*s*sin(d),.007,.006,.233,0xf0c79e,d)
   for(let j=0;j<3;j++)B(x+.017*j*sin(d),y+.033,z+.017*j*cos(d),j===0?.113:.098,.006,.008,0xfff4de,d)
 }
 function umbrella(x,z,i){
   // Side-supported square parasols leave the benches and their
   // threshold unobstructed. Eight radiating battens lift a woven skin.
   const point=(j,u,v)=>{
      const X=2.496*(u*2-1)*v,Z=2.314*v
      const y=3.429-.546*v+.049*v*v-.113*v*sin(u*pi)-.047*sin(pi*v)+.013*sin(tau*u*3)*v
      return j===0?[X,y,Z]:j===1?[Z*1.079,y,-X*.927]:j===2?[-X,y,-Z]:[-Z*1.079,y,X*.927]
   }
   const P=[],I=[],paint=[]
   const n=near?6:2,rows=near?4:1
   for(let j=0;j<4;j++){
      const color=new T.Color([0xc5262a,0xbf1920,0x9f161d,0xae2024][j])
      for(let v=0;v<=rows;v++)for(let u=0;u<=n;u++){
         const offset=P.length/3
         P.push(...point(j,u/n,v/rows))
         const t=.955+.048*sin(j*7.381+u*1.57+i)-.042*v/rows
         paint.push(color.r*t,color.g*t,color.b*t)
         if(v&&u){
           const a=offset-n-2,b=offset-n-1,c=offset-1,d=offset
           I.push(a,c,d)
           if(v>1)I.push(a,d,b)
         }
      }
   }
   const g=raw(P,I)
   g.setAttribute('color',new T.Float32BufferAttribute(paint,3))
   const cloth=M.parasols??=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide})
   cloth.userData.metRoom=3
   translated(g,x,0,z,cloth)
   post(x,z-3.061,.033,3.589,.068,iron,near?9:4)
   R(x,3.534,z-3.061,x,3.573,z,.063,iron,near?7:4)
   if(!near)return
   R(x,2.341,z-3.061,x,3.568,z-1.997,.044,iron,6)
   post(x,z-3.061,.053,.173,.177,0x4d4d4b,8)
   post(x,z-3.061,1.915,2.14,.086,0x434342,8)
   post(x,z,3.248,3.603,.088,iron,8)
   const rib=0x513737
   for(let j=0;j<4;j++){
     for(let u of [0,.5]){
       const [U,V,W]=point(j,u,1),[a,c,b]=point(j,u,.569)
       R(x,3.311,z,x+a,c-.053,z+b,.025,rib,4)
       R(x+a,c-.053,z+b,x+U,V-.015,z+W,.021,rib,4)
       R(x,3.146,z,x+a,c-.064,z+b,.017,rib,4)
     }
   }
 }
 function longBench(x,z,i,side){
   const d=i%2?1:-1
   B(x,.298,z,2.662,.42,.784,granite)
   B(x,.502,z,2.796,.13,.946,0xb9b6b0)
   for(let s of sides){
      B(x+1.292*s,.301,z,.211,.476,.937,pale)
      B(x,.137,z+.403*s,2.33,.114,.047,0x65635a)
      B(x,.41,z+.413*s,2.31,.049,.073,0x7f7d74)
   }
   B(x,.576,z,2.781,.021,.929,0xdad6ca)
   k.plane(x,.061,z,4.94,2.978,k.shared.metGrove.ao,0,-pi*.5)
   if(i%3===1)cup(x+.901*d,.589,z-.286,i)
   if(i%4===2)brochure(x-.751*d,.59,z+.118,-.315)
   if(i%3!==2)guest(x-.336*d,z+.266,.063*d,.586,true,false,.117)
   if((i+side+2)%5<=2)guest(x+.413*d,z+.243,-.328*d,.586,true,false,-.184)
   if(i%3===0)guest(x+.518*d,z-.269,pi+.158,.586)
 }
 function lights(x,z,side){
   // Tall bronze poles place individually aimed museum lights over the
   // outdoor tables. Compact asymmetric heads face the central portico.
   post(x,z,.04,8.256,.068,iron,9)
   post(x,z,.051,.116,.195,bronze,10)
   post(x,z,.102,.37,.102,iron,8)
   post(x,z,.356,.391,.111,bronze,8)
   post(x,z,8.198,8.278,.085,bronze,8)
   for(let i=0;i<5;i++){
     const y=6.617+.329*i,t=.617+.112*i,X=-side*sin(t),Z=-cos(t)
     const p=(u,v=0)=>[x+X*u,y-v,z+Z*u]
     const d=.082+.067*(i%3)
     post(x,z,y-.046,y+.061,.079,bronze,8)
     R(...p(.057),...p(.176),.027,iron,5)
     R(...p(.181,-.046),...p(.271,d),.093,iron,8)
     R(...p(.271,d),...p(.277,d+.014),.082,0x766e5c,8)
   }
 }
 function cafeGoods(x,z,i){
    if(i===2||i===6){
      // Open guidebook with a frontispiece, caption rules and bent spine.
      k.group(x-.091,.802,z-.052,.138,()=>{
        B(0,.012,0,.304,.019,.198,0x5d3f2c)
        for(let s of sides){
          B(.074*s,.023,0,.144,.012,.184,0xeee7d2)
          B(.012*s,.031,0,.005,.004,.178,0xc9b896)
        }
        B(-.072,.033,-.022,.089,.005,.088,0x457175)
        B(-.069,.038,-.018,.053,.005,.044,0x97704d)
        for(let j=0;j<8;j++)B(.076,.034,j*.017-.064,j===4?.057:.094,.004,.007,0xb1a496)
      })
    }else brochure(x-.126*(i%2?1:-1),.804,z+.044,.417*(i%2?1:-1))
    if(i===4||i===5){
       const a=x-.209*(i%2?-1:1),v=z-.187
       post(a,v,.798,.98,.042,0x405955,8)
       post(a,v,.964,1.017,.031,0x758477,8)
       post(a,v,.893,.944,.044,0xc6d2be,8)
       post(a,v,1.016,1.043,.019,0x384038,8)
    }
 }
 function bistro(x,z,i){
    const d=i%2?1:-1
    const enamel=i%2?0x4d5753:0x404743
    post(x,z,.051,.77,.046,enamel,8)
    post(x,z,.053,.094,.278,enamel,10)
    post(x,z,.755,.781,.474,iron,15)
    post(x,z,.782,.797,.457,0x565b52,16)
    k.plane(x,.071,z,3.431,3.141,k.shared.metGrove.ao,0,-pi*.5)
    cup(x+.103*d,.803,z+.156,i)
    if(i===2||i===0)cup(x-.193*d,.803,z-.168,i+1)
    cafeGoods(x,z,i)
    for(let j=0;j<3;j++){
       const t=tau*j/3+.274*d+.087*j+.631*sin(i*1.74),D=.831+.053*sin(t*2+i)
       const a=x+cos(t)*D,c=z+sin(t)*D
       k.group(a,0,c,-t,()=>{
          for(let side of sides){
             for(let v of sides)R(side*.209,.052,v*.183,-side*.194,.49,v*.183,.018,enamel,4)
             R(.162,.412,side*.177,.241,.915,side*.179,.021,enamel,4)
          }
          for(let n=-2;n<=2;n++)B(n*.083,.481,0,.074,.033,.429,enamel)
          for(let n=0;n<3;n++)B(.207+n*.012,.706+n*.086,0,.037,.076,.417,enamel)
       })
       if(j===0||j===1&&i%3)guest(a,c,-t-pi*.5,.498,!!(i%3),true,.124*sin(i*t))
    }
 }
 function amenities(s){
   if(far)return
   for(let i=0;i<shadeSeats.length;i++){
     const x=s*shadeSeats[i],z=100.22
     umbrella(x,z,i)
     if(near)longBench(x,z,i,s)
   }
   if(near)for(let [x,z] of masts)lights(s*x,z,s)
   if(near)for(let [i,[x,z]] of cafe.entries())bistro(x*s,z,i)
   for(const [x,z] of [[s*88.15,109.9],[s*151.5,110.4]]){
    post(x,z,.04,14.8,.092,0x747571,10)
    post(x,z,.04,.57,.31,0x4f5350,10)
    S(x,14.88,z,.154,.154,.154,0xc5a16e)
    if(near){
     const g=new T.PlaneGeometry(3.33,1.95,12,3),pos=g.attributes.position
     for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)+1.665
      pos.setXYZ(i,u,pos.getY(i)-u*.155,sin(u*3.42)*.077*u)
     }
     g.computeVertexNormals();translated(g,x,13.67,z,M.flag)
    }
   }
 }
 function skylight(x,z,w,d,y,h,ribs){
  const l=Math.hypot(w*.5,h)
  B(x,y-.3,z,w+.83,.62,d+.86,0x767d79)
  for(let s of sides){
   B(x+s*w*.25,y+h*.5,z,l,.22,d,slate,0,0,-s*Math.atan2(h,w*.5))
   if(near)for(let i=0;i<=ribs;i++)B(x+s*w*.25,y+h*.5+.12,z-d*.5+i*d/ribs,l,.19,.17,lead,0,0,-s*Math.atan2(h,w*.5))
  }
  if(!far){
   B(x,y+h+.1,z,.31,.32,d+.15,lead)
   for(let t of sides){
    const tri=raw([-w*.5,0,0,w*.5,0,0,0,h,0],t>0?[0,1,2]:[0,2,1])
    translated(tri,x,y,z+t*d*.499,0x888e89)
   }
  }
 }
 function membrane(x,y,z,w,d){
  if(far)return
  k.plane(x,y+.033,z,w,d,M.roof,0,-pi*.5)
  if(!near)return
  for(let s of sides){
   B(x+s*w*.5,y+.17,z,.24,.42,d+.23,0x888272)
   B(x,y+.17,z+s*d*.5,w,.42,.24,0x888272)
  }
 }
 function massing(){
  // Extrude the city's irregular rear outline, including the diagonal
  // return of the Lehman Wing. Keep the detailed front clear of it.
  const path=b.poly.map(([x,z])=>{
    let [u,v]=CityGeo.rotate(x-b.x,z-b.z,-b.ry)
    return [u-C,min(v,abs(u-C)<89.1?81.42:93.27)]
  })
  const outline=hall?hall.cut(path,0):path
  for(const ring of egypt?egypt.cut(outline):[outline]){
   const shape=new T.Shape()
   ring.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z))
   shape.closePath()
   const base=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:13.28})
   base.rotateX(-pi/2);translated(base,0,-.54,0,stone)
  }
 }
 function roofline(){
  if(hall){
   B(0,13.76,-12.57,105.4,2.1,73.2,0xb5ac9b)
   for(const s of sides)B(s*41.795,13.76,37.018,21.81,2.1,25.99,0xb5ac9b)
   B(0,16.68,18.73,62.85,8.45,10.9,stone)
   for(const s of sides)B(s*24,19.113,33.38,14.85,3.584,18.26,stone)
  }else{
   B(0,13.76,.42,105.4,2.1,99.18,0xb5ac9b)
   B(0,16.68,27.88,62.85,8.45,29.2,stone)
  }
  B(0,21.09,27.88,64.21,.58,30.43,0x98968e)
  B(0,15.5,-21.87,32.54,2.3,39.72,lead)
  B(0,13.24,-50.22,93.15,2.42,3.8,cream)
  if(!far){
   membrane(0,26.83,65.14,60.63,34.8)
   membrane(0,21.38,27.88,63.82,30.22)
   membrane(0,14.81,-18.6,104.82,59.21)
   for(let s of sides){
    membrane(69.1*s,18.65,67.81,39.35,29.91)
    membrane(40*s,20.435,67.42,14.83,30.89)
    membrane(120.72*s,19.74,72.79,59.84,40.87)
    membrane(114.38*s,15.69,-50.07,49.04,47.45)
    membrane(69.26*s,18.6,29.26,38.05,20.78)
   }
   for(let t of sides){
    B(t*24.11,14.98,-18.72,13.74,.53,20.13,0x55554e)
    B(t*26.33,13.78,-43.45,21.18,3.24,4.15,stone)
    B(t*12.17,16.88,-21.8,.54,.98,39.88,trim)
   }
   for(let i=-3;i<=3;i++)B(i*2.92,16.69,-21.87,.15,.12,38.15,0xb3b09f)
   B(0,26.91,67.32,36.89,.46,20.23,0x757973)
   for(let i=-1;i<=1;i++)skylight(i*10.32,67.32,9.82,18.16,27.24,1.03,8)
  }
  for(const side of sides){
   if(egypt&&side>0)egypt.shed(k)
   else{
   B(side*120,14.79,18.22,53.18,5.42,60.06,pale)
   B(side*120,17.68,18.22,54.26,.43,60.87,0x9b9b95)
   // Glazed gallery bays. The middle third of each side has a long
   // ribbed skylight sitting between two stone end pavilions.
   if(far)B(side*120,18.41,18.22,49.22,1.32,56.78,slate)
   else for(let i=-2;i<=2;i++)skylight(side*120+i*9.86,18.22,9.68,56.79,18.01,1.14,11)
   }
   B(side*120.72,20.09,70.41,33.12,1.13,25.22,cream)
   B(side*120.72,20.73,70.41,26.84,.42,19.12,0x626d70)
   if(!far)skylight(side*120.72,70.41,22.71,15.47,21.16,1.93,8)
   B(side*66.81,14.94,28.99,37.15,5.71,20.93,stone)
   B(side*69.26,18.17,29.26,38.5,.86,21.47,0x898984)
   B(side*114.61,13.57,-49.44,51.47,2.24,49.97,0xb7b09e)
   B(side*114.38,15.08,-50.07,49.58,1.22,47.85,0x9b9a8f)
   if(!far){
    for(let j=0;j<4;j++)B(side*(95.51+j*12.78),15.82,-50.13,.59,.24,47.04,trim)
    B(side*120.72,19.91,87.29,52.65,.39,.73,trim)
   }
  }
  // West wall of the American Wing. The Temple of Dendur is farther
  // east, behind the sloping north window in the adjacent roof span.
  if(!far){
   B(115.08,15.84,-59.52,46.3,.42,25.74,slate)
   for(let i=0;i<=19;i++)B(92.6+i*2.37,16.13,-59.52,.24,.28,25.71,lead)
   k.group(114.4,0,-76.04,pi,()=>{
    B(0,7.01,0,45.83,12.37,.18,glass)
    for(let i=-9;i<=9;i++)B(i*2.38,7.09,.2,.15,12.63,.33,0x7c877f)
    for(let y of [1.64,5.52,9.39,13.15])B(0,y,.22,45.9,.15,.41,lead)
   })
   B(-114.4,16.16,-51.67,35,.95,34.42,0x737761)
   B(-114.4,16.7,-51.52,28.45,.2,25.63,0x958f7e)
   for(let s of sides)B(-114.4+s*16.7,16.93,-51.72,.61,1.17,35.78,0x8c8b7a)
   for(let i=0;i<4;i++)skylight(56+i*9.41,-32.82,9.1,22.46,13.36,1.46,5)
   skylight(-54.48,-22.32,12.9,49.4,13.44,2,12)
  }
  // Robert Lehman Wing's low diamond roof, central lantern and broad rim.
  B(-.8,13.01,-68.65,35.46,.73,35.46,slate,pi*.25)
  const pyramid=new T.ConeGeometry(11.54,5.47,4)
  translated(pyramid,-.8,16.1,-68.65,0x93a1a3)
  if(!far){
   for(let i=0;i<4;i++){
    const a=i*pi*.5
    R(-.8,18.92,-68.65,-.8+sin(a)*11.54,13.52,-68.65+cos(a)*11.54,.128,lead,6)
   }
   // Service courts and stacks. Small plant is concentrated in the
   // narrow roof slots behind the older Fifth Avenue range.
   for(let s of sides)for(let n=0;n<(near?11:4);n++){
    const x=s*(50.2+(n%4)*8.74),z=3.5-Math.floor(n/4)*5.15
    const h=.7+rng()*1.21
    B(x,12.74+h*.5,z,5.77,h,3.78,0x868684)
    B(x,12.81+h,z,5.93,.18,3.92,0xadaca2)
    if(near)for(let t of sides)post(x+t*1.4,z,12.96+h,13.14+h,.94,dark,10)
   }
   if(near)for(let s of sides)for(let i=0;i<8;i++){
    const x=s*(5+5.9*i)
    B(x,14.92,-51.1,3.38,1.03,1.6,lead)
   }
  }
 }
 k.group(b.x,0,b.z,b.ry,()=>k.group(C,0,0,0,()=>{
  if(k.night){
    stone=lightStone(stone);pale=lightStone(pale);granite=lightStone(granite)
    edge=lightStone(edge);cream=lightStone(cream);aged=lightStone(aged);trim=lightStone(trim)
  }
  phases(function exteriorMaps(){
    M=far?{}:asset(k)
    k.night?.wash(M.grille,'museum-lights',`
      float glass=dot(diffuseColor.rgb,vec3(.23,.57,.2));
      nxLamp=vec3(.847,.581,.368)*glass;
    `)
  },massing,roofline,
    ...sides.map(s=>function avenueWing(){wing(s)}),mainFacade,
    function planeTrees(){if(!far)k.shared.metGrove??=shadeTree(k)},steps,
    ...sides.map(s=>function plazaFountain(){pool(37.7*s)}),
    ...sides.map(s=>function tables(){amenities(s)}),landscape,
    function greatHall(){if(hall)k.group(0,top,0,0,()=>hall.build(k,b))},
    function egyptianWing(){if(egypt)k.group(0,top,0,0,()=>egypt.build(k,b))})
 }))
}
// An entrance sight line reaches the Great Hall while the park-side
// window exposes Gallery 131. Keep the shell resident in all cases. Only
// private materials and detached plaza furnishings enter this visibility set.
const enclosed=new WeakMap()
function prepareView(group,eye,site){
 let record=enclosed.get(group)
 if(!record){
   const layers=[[],[],[]]
   for(const mesh of group.children){
     const area=mesh.name?.startsWith('Met Plaza')?3:mesh.material?.userData?.metRoom
     if(area)layers[area-1].push(mesh)
   }
   record={layers,state:-1,near:!!layers[0].length}
   enclosed.set(group,record)
 }
 if(!record.near)return
 const [u,z]=site.toLocal(eye.x,eye.z),x=u-C,y=eye.y-site.Y
 const inHall=x>-34.13&&x<53.19&&z>21.83&&z<86.42&&y<26.27
 const approach=z>83&&abs(x)<5.2+1.44*(z-83)&&y<12+.962*(z-83)
 const inWing=x>30.76&&x<148.25&&z> -10.98&&z<84.852&&y<19.03
 const atGlass=x>139.896||x>97.274&&z<63.272
 const sealed=x>40.197&&x<142.092&&z> -10.979&&z<81.039&&y<16.993
 const state=(inHall||approach?1:0)+(inHall||inWing||atGlass?2:0)+(sealed?0:4)
 if(record.state===state)return
 for(let i=0;i<3;i++){
   if(record.state>=0&&!(1<<i&(record.state^state)))continue
   const show=!!(state&(1<<i))
   for(const mesh of record.layers[i])mesh.visible=show
 }
 record.state=state
}
window.Landmarks.met={
 // Site coordinates include the small residual survey offset C. The
 // foot of the steps occupies z=103.06 and the fountain's outer ledge
 // ends at 108 m. Keep the queue lanes and the handrails clear.
 exteriorGroups:[
   [-18.67,105.381,.476,3],[9.31,106.545,-.817,2],[23.9,94.62,-.572,2],
   [-26.64,98.05,1.58,3],[-46.84,106.98,-.94,2],[34.72,110.376,.119,3],
   [67.6,95.24,1.106,2],[-80.2,89.546,.17,3],
   // Leave the two-metre-wide arrival lane unobstructed from the first
   // stair to the open doors. The sloped parts of the stair have no groups.
   [-2.727,86.534,.135,3,top],[2.974,87.476,.637,2,top],
   [-12.438,88.916,-.183,2,top],[10.275,89.09,.258,3,top],
   [17.068,87.332,-.683,2,top],[-19.242,89.125,.313,2,top]
 ].map(([x,z,yaw,size,y=floor])=>({x:x+C,z,y,yaw,size})),
 exteriorGuests:[
   [16.15,105.47,-2.971,'view'],[15.29,105.62,-2.55,'phone'],
   [3.99,108.255,3.007,'view'],[-8.19,106.364,-1.596,'coffee'],
   [27.882,96.416,1.184,'view'],[-31.926,110.343,-2.451,'browse'],
   [-36.362,108.336,-3.02,'view'],[45.374,110.548,-.73,'phone'],
   [-54.46,95.94,.19,'coffee'],[87.232,102.17,-1.1,'phone'],
   [-3.737,85.522,3.09,'browse',top],[2.122,85.776,-2.698,'view',top],
   [1.631,88.933,-2.935,'view',top],[-2.649,89.155,.134,'phone',top],
   [-7.149,88.832,1.482,'view',top],[6.333,89.098,.087,'coffee',top],
   [-16.663,86.289,3.084,'view',top],[19.832,89.558,-.692,'phone',top],
   [-1.987,94.57,.46,'view',top-7*rise],[5.697,94.59,-2.154,'phone',top-7*rise],
   [-14.921,94.483,1.499,'phone',top-7*rise],[12.037,99.095,-.654,'view',top-14*rise],
   [-5.494,99.05,-2.497,'coffee',top-14*rise]
 ].map(([x,z,yaw,role,y=floor])=>({x:x+C,z,y,yaw,role})),
 phased:true,phaseMid:true,prepareView,maskTree,bins:['1083810'],north:-61,label:'The Metropolitan Museum of Art',h:28.4,build,walk,block,
 init(k,b){
  onPlaza=b
  if(!window.MetHall)return
  this.ignoreBins=this.bins
  const ring=MetHall.cut(b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry)),C)
  this.walls=window.MetDendur?MetDendur.cut(ring,C):[ring]
 }}
})()
