'use strict'
// Rebuild three original sheets without loading the city or requesting
// any photographs. The court lettering is rasterized with the locally
// available fonts. The game ships the baked artwork only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {dep,root,command}=require('./artwork.cjs')

async function court(){
  const {createCanvas}=dep('@napi-rs/canvas'),sharp=dep('sharp')
  sharp.cache(false);sharp.concurrency(1)
  const W=896,H=1792,N=1536,canvas=createCanvas(W,H),c=canvas.getContext('2d')
  const {PI,sin,cos,min,max,floor,abs}=Math,T=2*PI
  let seed=0x4c474532
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function line(x,y,a,b,col,w){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
  function poly(p,col){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.closePath();c.fillStyle=col;c.fill()
  }
  function arc(x,y,r,a,b,col,w){
    c.beginPath();c.arc(x,y,r,a,b)
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
  }
  function print(str,x,y,size,maxWidth,col='#f4efe1',font='bold Arial'){
    c.font=font.slice(0,font.indexOf(' '))+' '+size+'px '+font.slice(font.indexOf(' ')+1)
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,maxWidth)
  }
  function region(x,y,w,h,col){
    c.save();c.translate(x,y);rect(-3,-3,w+6,h+6,col)
    c.beginPath();c.rect(0,0,w,h);c.clip()
  }
  function shade(x,y,r,g0,g1){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,g0);g.addColorStop(1,g1)
    rect(x-r,y-r,r*2,r*2,g)
  }
  function floorPaint(){
    const white='#e7e6d8',orange='#ce6939',light='#54769c',base='#3e638a',blue='#2b4761'
    region(0,0,W,N,base)
    c.scale(W/10.72,N/19.19);c.translate(5.36,9.595)
    // The compressed, diagonal two-tone paint field. The dark central lanes,
    // inside white and outside orange arcs are independent of the backdrop.
    for(let end=0;end<2;end++){
      c.save();c.rotate(PI*end)
      poly([-5.39,0,-5.39,-5.5,1.4,-9.62,5.38,-9.62,5.38,-9.13,-5.39,.95],light)
      poly([5.38,-.34,5.38,-3.72,3.13,-6.39,.69,-4.4],'#45688b')
      poly([-5.38,-9.6,-5.38,-6.88,-.97,-9.60],blue)
      poly([-5.38,-9.6,-5.38,-9.02,-1.23,-9.60],orange)
      poly([5.38,-9.6,5.38,-7.06,1.69,-9.6],orange)
      poly([5.38,-7.89,4.05,-8.60,5.38,-6.48],'#c66336')
      rect(-1.85,-9.595,3.7,6.595,blue)
      arc(0,-3,1.85,0,PI,orange)
      const w=.066
      arc(0,-3,1.85,0,PI,white,w)
      c.setLineDash([.285,.243]);arc(0,-3,1.85,PI,T,white,.05);c.setLineDash([])
      line(-1.85,-3,1.85,-3,white,w)
      for(const x of [-1,1]){
        line(x*1.85,-2.978,x*1.85,-8.936,white,w)
        for(const z of [-3.63,-4.47,-5.31,-6.15])line(x*1.85,z,x*2.06,z,white,z===-6.15?.16:.061)
      }
      arc(0,-7.2,1.219,0,PI,white,.058)
      for(const x of [-1.219,1.219])line(x,-7.2,x,-7.567,white,.058)
      line(-5.33,-8.96,5.33,-8.96,white,.067)
      arc(0,-7.2,5.8,0,PI,white,.067)
      arc(0,-7.2,6.5,0,PI,orange,.082)
      c.restore()
    }
    // There is no spare apron at the sides. Run marks to the fence line.
    line(-5.36,0,5.36,0,white,.066)
    arc(0,0,.545,0,T,white,.061)
    for(let n=0;n<1080;n++){
      const x=rnd()*10.72-5.36,z=rnd()*19.19-9.595
      c.save();c.translate(x,z);c.rotate(rnd()*T)
      c.scale(.45+rnd(),.18+rnd()*.4)
      arc(0,0,.056+rnd()*.125,0,.8+1.85*rnd(),rnd()<.69?'#2425262a':'#d5cbb02e',.007+rnd()*.022)
      c.restore()
    }
    for(let n=0;n<19;n++){
      let x=(rnd()<.5?-1:1)*5.4,z=rnd()*19.19-9.595
      const sign=x>0?-1:1,steps=4+floor(rnd()*36)
      for(let j=0;j<steps;j++){
        const u=x+sign*(rnd()*.177-.021),v=z+rnd()*.241-.125
        line(x,z,u,v,'#27252357',.008+rnd()*.013)
        if(rnd()<.13)line(u,v,u-.016+sign*.23,v-.15,'#2f2f2a48',.012)
        x=u;z=v
      }
    }
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++)shade(i*2.68,s*9.595,.201,'#241b1aaa','#28272600')
      shade(0,s*9.2,.496,'#131516ce','#1d202400')
      for(const z of (s<0?[-7.07125,-4.5475,-2.02375,.5,2.5,4.865,7.23]:[-7.19625,-4.7975,-2.39875,0,2.39875,4.7975,7.19625]))
        shade(s*5.36,z,.265,'#1817169b','#302f2c00')
      for(let i=0;i<40;i++){
        const w=.006*i
        const alpha=.027*(1-i/40)
        rect(-5.36,s>0?9.595-w:-9.595,10.72,w,'rgba(23,21,16,'+alpha+')')
        rect(s>0?5.36-w:-5.36,-9.595,w,19.19,'rgba(23,21,16,'+alpha+')')
      }
    }
    c.restore()
  }
  function scoreboard(){
    region(4,1540,510,160,'#182937')
    const u=x=>510*(.5+x/3.64),v=y=>160*(.5-(y-2.39)/1.14)
    function display(x,y,w,h,size,n,clock=false){
      const l=u(x-w/2),t=v(y+h/2),width=510*w/3.64,height=160*h/1.14
      rect(l-1,t-1,width+2,height+3,'#43505a');rect(l,t,width,height,'#10181c')
      const step=size*.721,col='#232529'
      for(let i=0;i<n;i++){
        const a=u(x)+(i-(n-1)/2)*step-size*.267+(clock?(i<2?-4:4):0),b=v(y)-size*.5
        const q=size*.065
        for(const f of [0,.5,1])rect(a+q,b+f*size-q/2,size*.534-2*q,q,col)
        for(const z of [0,.5])for(const p of [0,.534])rect(a+p*size-q/2,b+z*size+q,q,size*.5-2*q,col)
      }
      if(clock)for(const off of [-5,5])arc(u(x),v(y)+off,1.8,0,T,col)
    }
    display(-1.185,2.255,.858,.548,48,3)
    display(1.185,2.255,.858,.548,48,3)
    display(0,2.574,1.196,.348,36,4,true)
    display(0,1.996,.245,.212,21,1)
    print('GUEST',u(-1.185),v(2.723),29,129)
    print('HOME',u(1.185),v(2.723),29,129)
    print('PERIOD',u(0),v(2.246),19,100)
    for(const x of [7,167,343,503])for(const y of [7,153])arc(x,y,1.5,0,T,'#a0a196')
    c.restore()
  }
  function signs(){
    region(520,1540,372,82,'#126041')
    c.strokeStyle='#dfebd6';c.lineWidth=1.6;c.strokeRect(3,3,366,76)
    arc(38,41,25,0,T,'#e8e6d7')
    c.save();c.translate(38,41);c.rotate(-.741)
    c.fillStyle='#135b39';c.beginPath();c.ellipse(3,-3,7,16,.47,0,T);c.fill()
    line(-6,16,5,-10,'#f4efe0',1.5);line(-7,17,-5,11,'#135b39',2);c.restore()
    print('West 4th Street Courts',212,42,33,280)
    c.restore()
    region(520,1628,372,67,'#132d49')
    for(const edge of [2,62])rect(0,edge,372,2,'#6a8d99')
    print('WELCOME TO',86,34,20,125)
    print('THE CAGE',258,34,40,187)
    for(const x of [7,185,365])for(const y of [6,61])arc(x,y,1.8,0,T,'#adb1a8')
    c.restore()
    region(4,1707,136,80,'#dadad1')
    c.strokeStyle='#292f30';c.lineWidth=3.8;c.strokeRect(2.2,2.2,131.6,75.6)
    c.lineWidth=3.7;c.strokeRect(47.25,36.1,41.5,30.7)
    for(const x of [7,129,39,97])for(const y of [7,73])arc(x,y,.97,0,T,'#5f6260')
    for(let n=0;n<20;n++)shade(12+rnd()*112,8+rnd()*64,rnd()*10,'#191b2119','#16182300')
    c.restore()
    notice()
  }
  // Four stacked quarters, packed beside each other under the existing
  // lettering. Repeat the artwork in the gutters for minification. Keep
  // the seeded wear sequence of the court and everything else untouched.
  function notice(){
    const before=seed,green='#18523f',chalk='#f3f1e5'
    for(let band=0;band<4;band++){
      const top=band*57
      seed=0x6fa712
      c.save();c.translate(148+band*174,1717-top)
      c.beginPath();c.rect(-3,top-5,174,67);c.clip()
      rect(-3,-5,174,238,green)
      const g=c.createLinearGradient(11,0,156,228)
      g.addColorStop(0,'#24624b');g.addColorStop(.65,green);g.addColorStop(1,'#103b32')
      rect(0,0,168,228,g)
      c.lineWidth=1.6;c.strokeStyle='#ccd8c9';c.strokeRect(4,4,160,220)
      print('COURT RULES',84,26,20,137,chalk)
      print('West 4th Street',84,44,12,111,'#c9ded0')
      line(14,56,154,56,'#cedbcc',1.45)
      c.textAlign='left';c.fillStyle=chalk;c.font='bold 17px Arial'
      for(const [y,a,b] of [[84,'Share the','court'],[137,'Keep the','gate clear'],[190,'Leave no','litter']]){
        // Hand-drawn wayfinding marks and short, original courtesies.
        c.fillText(a,55,y-8,101);c.fillText(b,55,y+10,101)
        if(y<190)line(15,y+27,153,y+27,'#b7cfbc91',.9)
      }
      c.lineCap='round'
      arc(29,84,14,0,T,chalk,2.25)
      c.save();c.translate(29,84);c.rotate(-.47)
      line(-13,0,13,0,chalk,1.95);line(0,-13,0,13,chalk,1.95)
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(s*7,-11);c.quadraticCurveTo(s*14,0,s*7,11);c.stroke()
      }
      c.restore()
      // Two jambs and a clear path through the gate.
      for(const x of [16,42])rect(x-1,124,3,26,chalk)
      line(21,137,37,137,chalk,2.5)
      for(const s of [-1,1])line(31,131+(s+1)*6,37,137,chalk,2.5)
      poly([19,183,39,183,37,202,21,202],chalk)
      line(17,180,41,180,chalk,2.5);line(26,177,32,177,chalk,2.4)
      for(let j=-1;j<=1;j++)line(29+j*5,186,29+j*4,199,green,1.9)
      // Streaks and socket heads on the weathered enamel.
      for(let i=0;i<85;i++){
        const x=7+rnd()*154,y=5+rnd()*213
        line(x,y,x+.28,y+1+rnd()*17,'#d4ebcf11',.16+rnd())
      }
      for(let i=0;i<120;i++){
        const x=rnd()*168,y=rnd()*228
        if(i%2)rect(x,rnd()*6+(i%3?0:222),rnd()*4,.34+rnd(),'#e6d9b696')
        else rect(rnd()*5+(i%3?0:163),y,.4+rnd(),rnd()*4,'#484a36a3')
      }
      for(const x of [10,158])for(const y of [10,218]){
        shade(x+.5,y+1,5,'#0f1f1dd9','#28312800')
        arc(x,y,2.7,0,T,'#879088');arc(x,y,1.9,0,T,'#d7d5bd')
        line(x-1,y+.65,x+1,y-.65,'#63645d',.82)
      }
      c.restore()
    }
    // A single faded pickup-game sticker on the latch post.
    region(846,1709,46,78,'#333e3c')
    poly([1,4,38,1,43,5,45,63,38,70,18,69,3,75],'#d5cbae')
    poly([3,6,40,3,43,58,7,66],'#243e53')
    arc(23,24,16,0,T,'#c7703b')
    line(7,25,39,23,'#4b372e',2.3);line(20,9,25,39,'#4b372e',2.1)
    print('W4',23,52,21,31,'#e9d6a8')
    for(let j=0;j<110;j++)rect(rnd()*46,rnd()*78,.3+rnd()*4,.4+rnd()*1.8,j%2?'#393f3794':'#eee4b565')
    c.restore()
    seed=before
  }
  function wear(){
    const im=c.getImageData(0,0,W,H),a=im.data
    const lattice=Float32Array.from({length:65536},()=>rnd()-.5)
    function noise(x,y,period){
      x/=period;y/=period
      let i=floor(x),j=floor(y)
      const u=x-i,v=y-j,p=(i&255)+((j&255)<<8)
      return (lattice[p]*(1-u)+lattice[(p+1)&65535]*u)*(1-v)+
        (lattice[(p+256)&65535]*(1-u)+lattice[(p+257)&65535]*u)*v
    }
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=4*(y*W+x),r=a[i],g=a[i+1],b=a[i+2]
      if(y<N){
        const cloud=noise(x,y,141)*.94+noise(x,y,34)*.47+noise(x,y,8)*.19
        const edge=max(0,1-min(x,W-x,y,N-y)/42),grain=(rnd()+rnd()+rnd()-1.5)*17
        const run=max(0,1-abs(x-W/2)/185)*max(0,1-abs(abs(y-N/2)-475)/346)
        const scuff=max(0,.053+run*.110+cloud*.143)
        const chip=rnd()<.003+run*.006+(r>170?.072:0)?(rnd()-.65)*124:0
        const v=cloud*29+grain+chip-rnd()*33*edge
        a[i]=r+(163-r)*scuff+v;a[i+1]=g+(152-g)*scuff+v;a[i+2]=b+(137-b)*scuff+v
      }else{
        const v=(rnd()-.5)*11+noise(x,y,18)*8
        a[i]+=v;a[i+1]+=v;a[i+2]+=v
      }
    }
    c.putImageData(im,0,0)
  }
  rect(0,0,W,H,'#344758')
  floorPaint();scoreboard();signs();wear()
  const data=await sharp(canvas.toBuffer('image/png')).webp({quality:85,effort:4}).toBuffer()
  return {'west-4-court.webp':data}
}

async function ball(){
  const {createCanvas}=dep('@napi-rs/canvas'),sharp=dep('sharp')
  const {PI,cos,sqrt,min,max,floor}=Math,TAU=2*PI
  const width=1024,height=512,raw={width,height,channels:4}

  // One small height stamp for the grain. Vary pitch across the panel to
  // compensate for the shortening of parallels. The dark troughs and the
  // rubbed crowns are baked into the albedo, no extra normal-map variant.
  function paint(c){
   let seed=0x36ef41
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const image=c.createImageData(512,256),p=image.data
   for(let row=0;row<256;row++)for(let col=0;col<128;col++){
     const a=rand()*18,i=4*(row*512+col)
     p[i]=159+a;p[i+1]=61+.69*a;p[i+2]=23+.44*a;p[i+3]=255
   }
   for(let row=-1;row<61;row++){
     const y=row*4.38,stretch=1/cos((y-28)/242)
     const cells=Math.round(128/(4.14*stretch))
     for(let col=0;col<cells;col++){
       const x=(col+.5*(row&1)+.21*(rand()-.5))*128/cells,v=y+.89*(rand()-.5)
       const m=.945+.13*rand(),a=1/(2.16*m*stretch),b=1/(2.55*m),tone=rand()*16
       for(let j=max(0,floor(v-3));j<=min(255,v+3);j++){
         const dy=(j-v)*b
         for(let i=floor(x-4);i<=x+4;i++){
           const dx=(i-x)*a,d=1.-dx*dx-dy*dy
           if(d<=0)continue
           const h=sqrt(d),g=4*(j*512+(i&127)),q=h*(44+tone-23*dy-13*dx)
           p[g]=max(p[g],167+q);p[g+1]=max(p[g+1],64+q*.721);p[g+2]=max(p[g+2],23+q*.355)
         }
       }
     }
   }
   for(let i=0;i<p.length;i+=2048){
     p.copyWithin(i+512,i,i+512);p.copyWithin(i+1024,i,i+1024)
   }
   const brown='#311b14',amber='#d38b4c'
   function disk(x,y,r,ink){
     c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
   }
   function legend(text,y,width,font,ink){
     c.font=font;c.fillStyle=ink;c.fillText(text,0,y,width)
   }
   for(let cell=0;cell<4;cell++){
     const X=512*(cell&1),Y=256*(cell>>1)
     c.putImageData(image,X,Y)
     c.save();c.translate(X,Y);c.beginPath();c.rect(0,0,512,256);c.clip()
     // Burnished high patches and ingrained dust. Keep the broad wear
     // separate from the ink so a spinning ball has quiet panels too.
     for(let j=0;j<13;j++){
       c.save();c.translate(rand()*512,rand()*223);c.rotate(rand()*PI)
       c.scale(1,.26+rand()*.67)
       const r=14+rand()*86,g=c.createRadialGradient(0,0,r*.08,0,0,r)
       g.addColorStop(0,j%2?'#501b0b30':'#ffc77929');g.addColorStop(1,'#9c411600')
       c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
     }
     c.save();c.translate(247,123);c.textAlign='center';c.textBaseline='middle'
     if(cell===0){
       // Original hot-stamped arch and a small Manhattan skyline.
       c.globalAlpha=.86;c.fillStyle=brown
       const heights=[5,9,13,8,19,16,26,11,16,9,13,6,8]
       for(let i=0;i<heights.length;i++)c.fillRect(i*5.5-35,-23,4.65,-heights[i])
       c.fillRect(-.4,-55,1.54,10)
       c.beginPath();c.moveTo(-93,-20);c.quadraticCurveTo(0,-29,93,-20)
       c.quadraticCurveTo(0,-24,-93,-20);c.fill()
       c.font='italic 900 39px Georgia,serif'
       c.strokeStyle=amber;c.lineWidth=3.1;c.strokeText('WEST FOURTH',0,2,225)
       c.fillText('WEST FOURTH',0,1,225)
       c.fillRect(-86,23.5,172,1.7)
       legend('N E W   Y O R K   C I T Y',35,144,'bold 11px Arial,sans-serif',brown)
       for(let i=0;i<493;i++){
         c.fillStyle=i%2?'#cb5b249e':'#de89485c'
         c.fillRect(rand()*223-112,rand()*54-27,.5+rand()*2.31,rand()*1.34)
       }
     }else if(cell===1){
       // Recessed valve with a dirt crescent and compressed rubber lip.
       c.translate(-55,-32)
       disk(0,1,11,'#e08b44');disk(0,0,10.7,'#5b2915');disk(0,.6,9.3,'#39261e')
       disk(.1,.3,6.9,'#19100f');disk(-.7,-.4,6.25,'#3f302a')
       disk(.1,.3,2.6,'#1a0f0b');disk(.1,.24,1.1,'#080504')
       c.globalAlpha=.7;legend('7 – 9  PSI',19,52,'bold 8px Arial,sans-serif',brown)
     }else if(cell===2){
       c.globalAlpha=.76;disk(0,0,27,brown);disk(0,0,24,amber);disk(0,0,22,brown)
       legend('7',1,25,'italic 900 34px Georgia,serif','#dd9b5b')
       legend('OUTDOOR     29½″',39,115,'bold 12px Arial,sans-serif',brown)
       for(const s of [-1,1])for(let i=0;i<3;i++){
         const x=s*(33+9*i)
         c.beginPath();c.moveTo(x,7);c.lineTo(x+s*5,-6);c.lineTo(x+s*10,-6);c.lineTo(x+s*5,7);c.fill()
       }
     }
     c.restore()
     // Tiny parallel cuts left by the blacktop, with a pale abraded rim.
     for(let i=0;i<(cell===3?6:17);i++){
       c.save();c.translate(12+rand()*479,14+rand()*200);c.rotate(PI*rand())
       for(let j=0;j<8;j++){
         const x=rand()*13,y=rand()*6,d=1.3+rand()*13
         c.lineWidth=.46+rand()*.91
         c.strokeStyle=j%3?'#ffcb854d':'#4e271835'
         c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y+.51*rand());c.stroke()
       }
       c.restore()
     }
     c.restore()
   }
  }

  function render(){
   const canvas=createCanvas(width,height),context=canvas.getContext('2d')
   paint(context)
   return Buffer.from(context.getImageData(0,0,width,height).data)
  }

  // The eight panels do not cover the rectangular corners of each atlas
  // cell. Average only complete 8 x 8 squares outside the sampling envelope.
  // Keep at least 6 px beyond every UV and use linear-light averages so the
  // distant mip colours still include the original paint and wear.
  const bottom=[208,208,216,224,232,240,240,240,240,240,232,224,216,200,176,136]
  function margin(x,y){return (y&255)<16||(y&255)>=bottom[(x&511)>>5]}
  function pad(input){
   const output=Buffer.from(input)
   const linear=Float64Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
   const srgb=x=>Math.round(255*(x<.0031308?12.92*x:1.055*x**(1/2.4)-.055))
   for(let y=0;y<height;y+=8)for(let x=0;x<width;x+=8)if(margin(x,y)){
      for(let k=0;k<3;k++){
         let sum=0
         for(let row=y;row<y+8;row++)for(let col=x;col<x+8;col++)sum+=linear[input[(row*width+col)*4+k]]
         const v=srgb(sum/64)
         for(let row=y;row<y+8;row++)for(let col=x;col<x+8;col++)output[(row*width+col)*4+k]=v
      }
   }
   return output
  }

  const settings={quality:81,effort:6,preset:'icon'}
  async function encode(pixels=render()){
   return sharp(pad(pixels),{raw}).removeAlpha().webp(settings).toBuffer()
  }
  return {'west-4-ball.webp':await encode()}
}

function painter(){
  const source=fs.readFileSync(path.join(root,'districts','rockefeller.js'),'utf8').replaceAll('\r','')
  const head=source.indexOf(' const texts=['),end=source.indexOf('\n function elevations(',head)
  const seed=source.match(/next:0,rng:k\.rng\(([\d+]+)\)/)?.[1]
  const rng=fs.readFileSync(path.join(root,'kit.js'),'utf8').match(/k\.rng=[^\r\n]+/)?.[0]
  assert(head>0&&end>head&&seed&&rng,'Missing Rockefeller art generator')
  const section=source.slice(head,source.lastIndexOf('\n }',end)+3)
  return section+'\nconst k={};'+rng+'\nconst random=k.rng('+seed+')\nfor(let j=0;j<4;j++)graphics(c,random,j)'
}
function compress(uri){
  const input=Buffer.from(uri.split(',')[1],'base64')
  const {status,stderr,stdout,error}=require('node:child_process').spawnSync('ffmpeg',[
    '-v','error','-f','image2pipe','-c:v','png','-i','pipe:0','-frames:v','1',
    '-pix_fmt','rgba','-c:v','png','-pred','mixed','-compression_level','9',
    '-f','image2pipe','pipe:1'
  ],{windowsHide:true,input,maxBuffer:8192*1024})
  if(error)throw error
  assert.equal(status,0,stderr.toString('utf8'))
  return stdout
}

async function letters(){
  // Execute only the checkout's own sign painter on an empty offline page.
  const art=painter()
  const {chromium}=dep('playwright')
  const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--disable-gpu']})
  try{
     const context=await browser.newContext({offline:true})
     const page=await context.newPage()
     const png=await page.evaluate(src=>{
       const canvas=document.createElement('canvas')
       canvas.width=canvas.height=2048
       const c=canvas.getContext('2d',{willReadFrequently:true})
       Function('c',src)(c)
       return canvas.toDataURL('image/png',1)
     },art)
     return {'rockefeller-letters.png':compress(png)}
  }finally{await browser.close()}
}

const requirements='Node 24, @napi-rs/canvas 0.1.100, sharp 0.35.6 and local fonts'
const collection=[
 {name:'court',files:['west-4-court.webp'],requirements,build:court},
 {name:'ball',files:['west-4-ball.webp'],requirements,build:ball},
 {name:'letters',files:['rockefeller-letters.png'],requirements:'Playwright, Chrome, FFmpeg and local fonts',build:letters}
]
if(require.main===module)command(process.argv.slice(2),collection).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={collection,painter}
