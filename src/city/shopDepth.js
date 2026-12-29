'use strict'
// Shared room coordinates across the glass, transoms and door of each storefront.
// No geometry behind the GIS envelope. Atlas and material are made once per city.
;(()=>{
const category=[6,8,6,1,7,2,10,7,10,0,4,9,10,10,10,0,10,3,5,6,9,3,10,10,
                8,8,8,10,8,10,10,3,10,8,1,8,10,0,10,8,10,1,5,10,6,11,14,14]
const generic=[12,13,6,3,8,5,14,10,15,7,13,0,10,8,11,10,1,2,6,3]
// Related trades share their art budget but stage it differently. Encode
// the sub-type below the integer bits so profile, seed and door stay intact.
const layout={0:1,19:2,44:3,21:1,31:2,17:3,3:1,34:2,41:3,11:1,20:2,9:1,15:2,37:3,1:1,25:2,33:3}
function encode(pane,x,lo,hi,w,id,room,home,entry){
  const a=pane.attributes,rx=room?.x??x,rw=room?.w??w,rh=room?.h??hi-lo
  // 33 denotes an upper office. It shares the street-facing glass and
  // spatial lighting but has no ground-floor register or customer layer.
  const base=home!==undefined?16:room?.office?33:room?(room.salon||(category[room.j]??generic[room.display]??10)):(generic[id]??10)
  let seed=home!==undefined?home>>>1:room?room.seed:Math.round(x*479+w*177+13*hi)
  seed=Math.imul(seed^0xa49ec065,0x9e3779b9)>>>0
  // A partial glass bay with only a door-width gap leaves the entry on one
  // side. Keep its near furniture clear of the threshold, even on thin lots.
  if(room&&room.entrySide===undefined){
    room.entrySide=lo>0&&rw-w<1.79?(x>rx?1:2):0
  }
  const extra=(seed>>>25)*8+(home!==undefined?home&1:(room?.entrySide||0)*2+(room&&lo<.05?1:0))
  const variant=room&&home===undefined?(layout[room.j]||0)*.125:0
  for(let i=0;i<4;i++){
    a.color.setXYZ(i,rw,rh,entry===undefined?base*1024+extra+variant:17*1024+entry)
    a.uv.setXY(i,x-rx+rw*.5+w*((i%2)-.5),i<2?hi-(room?0:lo):room?lo:0)
  }
}
// The generator yields only between complete cells. Synchronous callers
// drain it directly, keeping the seeded random stream identical.
function* atlas(c,R,detail){
  const tau=2*Math.PI,choice=a=>a[Math.floor(R()*a.length)]
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
  function poly(col,...pts){
    c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1])
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    c.closePath();c.fill()
  }
  function line(col,width,...pts){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(pts[0],pts[1])
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    c.stroke()
  }
  function grad(x,y,w,h,...colors){
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const row=(x,y,w,h,...a)=>rect(x,y,w,h,grad(x,y,w,0,...a))
  const col=(x,y,w,h,...a)=>rect(x,y,w,h,grad(x,y,0,h,...a))
  function halo(x,y,r,color='#ffb24988',h=r){
    c.save();c.translate(x,y);c.scale(1,h/r)
    const g=c.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,color);g.addColorStop(1,'rgba(105,54,13,0)')
    rect(-r,-r,2*r,2*r,g);c.restore()
  }
  function type(str,x,y,size,color,font='Georgia',width=300){
    c.font=size+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.fillText(str,x,y,width)
  }
  const oak='#805035',black='#191919',brass='#c99551',cream='#fae7bc',metal='#a9a398'
  function lamp(x,y,r,kind=0){
    line('#201917',1.56,x,0,x,y)
    row(x-3,y-r-1,6,r,black,'#755238','#2d231d')
    halo(x,y,r*3.6,'#ffc05e80')
    if(kind===0){
      oval(x,y,r,r*.78,grad(x-r,y,r*2,0,'#191616','#ab6f32','#231a16','#24191b'))
      oval(x,y+r*.31,r,r*.39,'#fba849')
      oval(x,y+r*.36,r*.77,r*.27,'#ffffef')
    }else{
      oval(x,y,r,r*1.31,grad(x-r,y,r*2,0,kind===1?'#a12814':'#c98137',kind===1?'#ff9a30':'#fffdeb',kind===1?'#b42d12':'#f6c376'))
      if(kind===1){
        for(let i=-4;i<5;i++)rect(x-r*.91,y+r*i*.224,r*1.82,.54,'#592110ad')
        rect(x-r*.55,y+r*1.22,r*1.1,2,'#4e1e10')
      }
    }
    halo(x,y+r*.6,r*2.11,'#ffc86c63')
  }
  function pot(x,y,r){
    const h=r*1.61
    poly(grad(x-r,y,r*2,0,'#321c13','#ad6c48','#5b2d1d'),x-r,y-h,x+r,y-h,x+.74*r,y,x-r*.74,y)
    rect(x-r,y-h,2*r,3,'#c08c62')
    for(let i=0;i<r*2.3;i++){
      const a=R()*2-1,u=x+a*r*2,v=y-h-r*(.36+R()*4.18),b=R()-.5
      line('#3a4725',.84,x,y-h,u,v)
      for(let j=0;j<3;j++){
        const t=.73+j*.143,X=x+(u-x)*t,Y=y-h+(v-y+h)*t
        const rot=b-a*.95,rx=r*(.084+R()*.117),ry=r*(.149+R()*.231)
        oval(X,Y,rx,ry,choice(['#345227','#3c5928','#829047','#20371b','#656924','#183f2a']),rot)
        line('#d0d58752',.63,X-ry*.7*Math.sin(rot),Y+ry*.7*Math.cos(rot),X+ry*.71*Math.sin(rot),Y-ry*.71*Math.cos(rot))
      }
    }
  }
  function bottle(x,y,h,w,bg,label){
    row(x,y-h*.73,w,h*.73,'#211c1b',bg,bg,'#16120f')
    poly(bg,x,y-h*.705,x+w*.296,y-h*.821,x+w*.704,y-h*.821,x+w,y-h*.705)
    rect(x+w*.298,y-h,w*.41,h*.22,bg)
    rect(x+w*.291,y-h,w*.446,h*.08,R()<.37?brass:'#762b1b')
    rect(x+.5,y-h*.51,w-1,h*.297,label)
    rect(x+w*.21,y-h*.7,.7,h*.618,'#ffffff77')
  }
  const product=['#c85723','#85271c','#eab545','#c39a6e','#ebe8c0','#689e77','#2b414d','#958058']
  function shelves(x,y,w,h,levels,kind){
    rect(x,y,w,h,'#201b16')
    const d=h/levels
    for(let i=0;i<levels;i++){
      const Y=y+i*d
      if(kind===2)col(x+2,Y+1,w-4,d-3,'#dbe3d8','#869a9d','#344852')
      else if(kind===1)col(x+2,Y+1,w-4,d-3,'#d99749','#745332','#2e2218')
      else col(x+2,Y+1,w-4,d-3,'#d3c8b3','#a18d76','#402f23')
      if(kind===1)rect(x+4,Y+1,w-8,1.7,'#ffe299')
      for(let j=x+5;j<x+w-14;){
         const a=d*(.49+.34*R()),b=(kind===1?.15:.21)*d*(.81+.38*R()),B=Y+d-4,tag=choice(product)
         if(kind===1)bottle(j,B,a,b,choice(['#46512d','#871e13','#8f4a24','#364427','#31221a']),R()<.31?'#bcb69f':tag)
         else if(kind===2){
           row(j,B-a,b,a,metal,tag,'#25282a')
           rect(j,B-a,b,1.52,cream);rect(j,B-a*.71,b,.73,'#323c3e')
           rect(j,B-a*.67,b,4,'#f9eee7cc')
         }else{
           row(j,B-a,b,a,'#54402b',tag,tag,'#2c1f19')
           rect(j,B-a,b,1.1,cream)
           rect(j,B-a*.72,b,5,'#f9eee7bb')
           rect(j,B-a*.42,b,1.3,'#422314a6')
         }
         if(kind!==1){
            const brand=Math.floor((j-x)/31+i)%4
            rect(j+.64,B-a*.69,b-1.14,a*.39,kind===2?'#f5f4e1':['#c53220','#15414d','#d68419','#f1e7cc'][brand])
            rect(j+1.11,B-a*.63,b-2.1,1,kind===2?'#327a75':'#fff8d9')
            rect(j+1.11,B-a*.41,b-2.7,.75,'#171e2589')
         }
         j+=b+.42+R()
      }
      rect(x,Y+d-4,w,4,'#37271d');rect(x,Y+d-4,w,1.3,kind===2?'#d0d0c8':brass)
      for(let j=x+11;j<x+w-12;j+=26){
        rect(j,Y+d-4,8.4,3.1,kind===2?'#ffffff':'#f9d690')
        rect(j+.79,Y+d-3.2,4,.69,'#211714')
        rect(j+5.07,Y+d-3.2,1.83,1.85,'#b33921')
      }
    }
    row(x,y,4,h,'#201d1c','#64412b');row(x+w-4,y,4,h,'#201d1c','#85492c')
    col(x,y,w,18,'#1e130ab3','#2a1f1000')
  }
  function menu(x,y,w,h,title,list){
    rect(x-4,y-4,w+8,h+8,'#422f22')
    rect(x-2,y-2,w+4,h+4,'#8a6241')
    col(x,y,w,h,'#151417','#30302b','#21211f')
    type(title,x+w*.5,y+12,11,'#fee7b1','Georgia',w-10)
    rect(x+9,y+21,w-18,1,'#e4c79493')
    c.font='6px Arial'
    list.forEach((s,n)=>{
      c.textAlign='left';c.fillStyle='#ede4c6';c.fillText(s,x+7,y+29+n*8,w-29)
      c.textAlign='right';c.fillText((3+2*n%9)+'.50',x+w-6,y+29+n*8)
    })
  }
  function espresso(x,y){
    row(x,y-31,74,31,'#393633','#c6b9a3','#39342e','#bbb5a4','#66655d')
    rect(x+5,y-20,64,16,'#232526')
    for(let i=0;i<3;i++){
      rect(x+10+21*i,y-24,11,7,'#aeafa7')
      rect(x+8+21*i,y-25,16,2,'#5e5c5e')
      rect(x+6+21*i,y-7,13,5,'#e3d6bc')
    }
    rect(x-2,y-2,78,3,'#37342c')
    for(let i=0;i<6;i++)row(x+i*11+4,y-38,8,7,'#b2a28b','#f4e6c6','#c8a479')
  }
  function frame(x,y,w,h,mode){
    rect(x+3,y+4,w+1,h+2,'#21171592')
    rect(x,y,w,h,mode?black:brass);rect(x+2,y+2,w-4,h-4,cream)
    c.save();c.beginPath();c.rect(x+7,y+7,w-14,h-14);c.clip()
    if(mode&&x>=300){
      c.translate(x,y);c.scale(w/100,h/120)
      col(0,0,100,120,'#7b8e93','#f2d5a5','#dab187')
      for(let j=0;j<9;j++){
        const v=55+j*13%26
        rect(j*11,v,12,65,'#857565')
        for(let k=0;k<7;k++)rect(j*11+2,v+3+k*5,5,2,'#e7ba818f')
      }
      rect(0,83,94,43,'#443936')
      for(let t=0;t<5;t++){
        rect(9+17*t,89,11,21,'#252224');rect(10+17*t,91,9,8,t%3?'#ad6b45':'#ebbd83')
        rect(10+17*t,101,9,8,t%3?'#ae724c':'#c47a3e')
      }
      line('#2e2825',3,0,82,100,82)
      line('#302624',3,39,83,39,56,65,56,65,83)
      line('#302624',2,39,83,65,56,39,56,65,83)
      row(35,35,34,28,'#69422c','#b37942','#523b31','#312e2f')
      for(let j=0;j<4;j++)rect(34,37+j*7,36,1.4,'#352c26')
      poly('#363232',31,35,51,24,74,35)
      line('#363232',1.3,70,82,70,28)
      for(let j=0;j<14;j++)rect(64,34+j*3.5,7,.95,'#352c26')
    }else if(mode&&x>=180){
      // A small letterpress print of river spans and the city beyond.
      c.translate(x,y);c.scale(w/100,h/120)
      col(0,0,100,120,'#b1bdbe','#f0be88','#d67043')
      oval(29,38,16,16,'#ffe2af')
      for(let j=0;j<17;j++){
        const top=68-((j*17+x)%28)
        rect(j*6,top,7,71-top,j%3?'#726253':'#937661')
      }
      col(0,71,100,39,'#8d9c99','#495f65')
      for(let j=0;j<14;j++)rect(j*13%89,73+j*2.31,4+j%9,1,'#f1c4a1ab')
      c.translate(32,0)
      for(const u of [-8,3]){
        rect(u,28,6,61,'#24262b');rect(u-1,28,8,3,'#24262b')
      }
      rect(-8,32,16,6,'#24262b')
      line('#24262b',5,-80,80,0,64,80,56)
      for(const a of [-1,1]){
        for(let j=0;j<13;j++){
          const Y=32+5*j-.241*j*j,X=j*5*a
          line('#24262b',.97,X,Y,X+5*a,Y+4.76-.482*j)
          line('#24262b',.64,X,Y,X,65-X*.14)
        }
      }
    }else if(mode){
      rect(x,y,w,h,'#dfc9aa')
      oval(x+w*.6,y+h*.39,w*.29,w*.28,mode===1?'#ac482c':'#2a5e5e')
      poly('#3d4543',x,y+h,x+w*.4,y+h*.26,x+w*1.21,y+h)
      rect(x+w*.61,y+h*.45,w*.13,h,'#b89444')
    }else{
      col(x,y,w,h,'#cfcbb6','#698991','#525247')
      for(let i=0;i<15;i++)rect(x+R()*w,y+h*(.3+.52*R()),5+R()*9,h,choice(['#352e21','#806651','#433731','#525c59']))
    }
    c.restore()
  }
  function rail(x,y,w,bright){
    row(x-1,y,3,185,black,brass);row(x+w-1,y,3,185,black,brass)
    rect(x,y,w,3,black);rect(x,y,w,1,brass)
    for(let j=x+16;j<x+w-25;){
      // Keep three stock draws per hanger. Additional folds depend on the
      // length and hanger position so unrelated shop art does not drift.
      const dye=choice(bright?['#edd8c7','#8c6a5d','#28272e','#f6e6c0','#66392e']:['#654837','#73796a','#344652','#d9cfbb','#25272c'])
      const v=y+13,d=55+R()*72,coat=d>88
      const fall=d*.47,lo=v+d,crease=(j*.137+d*.317)%1
      const sleeve=coat?Math.min(69,fall+12):d<74?18:43
      const turn=(crease-.5)*8
      line('#39291e',1.39,j,y,j,v-7,j-16,v+3,j+16,v+3,j,v-7)
      line('#dbad72',.72,j-12,v+1,j,v-5,j+14,v+2)
      // A tapered wool body, uneven tension at the hanger and a rolled
      // sleeve. Lighting is local to each hanging piece rather than a
      // uniform wash across the entire rack.
      const left=j-12+turn,right=j+12+turn
      poly(grad(j-12,v,27,0,'#211e22',dye,dye,'#262325'),
        j-5,v,j-16,v+5,j-11,v+27,left-1.5,lo-1,j+turn,lo+1,right,lo,j+12,v+28,j+16,v+4,j+5,v)
      for(const s of [-1,1]){
        const upper=j+15*s,cuff=j+(18+crease*3)*s+turn,depth=d<74?6:3
        const tint=grad(cuff-depth,v+sleeve,2*depth+4,-2,'#241f20',dye,dye,'#2b2927')
        poly(tint,j+s*9,v+4,upper+s,v+4,upper+s*3,v+11,cuff+s*depth,v+sleeve,
           cuff-s*depth,v+sleeve+1,j+s*9,v+16)
        line('#15141866',1.09,cuff-s*depth,v+sleeve-4,cuff+s*depth,v+sleeve-5)
        line('#fff9e546',.98,cuff-s*depth,v+sleeve-2,cuff+s*depth,v+sleeve-3)
        line('#211c1c64',1.12,j+s*9,v+8,j+s*9,v+23,j+s*12+turn,lo-1)
      }
      poly('#fbf2e927',j-8,v+6,j-2,v+29,j+turn-4,lo-3,left+4,lo-1)
      poly('#0e0e1451',j+3,v+15,j+5,v+fall,j+turn+7,lo-1,j+turn+2,lo-2)
      line('#fcf0dd77',.94,left+.3,lo-2,j+turn,lo-.3,right,lo-1.4)
      oval(j,v+1.6,6,2.7,'#151517b2')
      line('#fff1d869',1.13,j-15,v+5,j-6,v+1,j,v+4,j+6,v+1,j+14,v+4)
      if(coat){
        line('#1112189b',1.8,j,v+21,j+turn,lo)
        for(let s of [-1,1]){
          poly('#19151666',j+s*7,v+1,j+9*s,v+10,j+6*s,v+10,j+s*8,v+15,j,v+36)
          poly('#eddfbc4e',j+s*6,v+.2,j+8*s,v+9,j+4*s,v+9,j+s*7,v+14,j,v+31)
        }
        for(let z=34;z<d-8;z+=12)oval(j+turn*z/d+1,v+z,.93,.98,brass)
        line('#161017ad',1.81,j-10+turn,v+59,j-4+turn,v+54)
        if(crease>.69)line('#eacdbb48',2.4,j-11,v+42,j+turn+7,v+44)
      }else{
        line('#ffffff88',1.15,j-6,v+1,j-4,v+5,j,v+7,j+5,v+4,j+6,v+1)
        rect(j-8,v+15,6,7,'#15120f38')
        if(crease>.64)for(let a=0;a<6;a++)line('#f5f4ed45',1.35,j-10+turn*a/9,v+24+a*4,j+9+turn*a/9,v+25+a*4)
      }
      if(d<72||crease>.88){
        line('#2a2928',.76,j-2,v+8,j-4,v+17)
        rect(j-7,v+17,4.8,7.9,cream)
        rect(j-6,v+19,3,1.3,'#965c43')
      }
      j+=12+R()*13
    }
  }
  function pastries(x,y,w,h,levels){
    const d=h/levels
    for(let j=0;j<levels;j++){
      const top=y+d*j
      col(x,top,w,d,'#f9b352','#795330','#2c2018')
      for(let i=0;i<w/23;i++){
        const u=x+13+i*22,v=top+d-12
        oval(u,v,11,d*.225,'#633616',-.18)
        if(j===0&&i<w/45){
          for(let s=-2;s<3;s++){
            oval(u+3.68*s,v-4+s*s*.71,3.46,6.3-Math.abs(s)*.96,s%2?'#a14817':'#ed9d39',-.25*s)
            oval(u+3.68*s-1,v-6+s*s*.71,1.08,3.6,'#ffcb7f',-.25*s)
          }
        }else if((i> w/42)!=(j===0)){
          oval(u,v-2,10,d*.205,j%2?'#d79534':'#be682b',-.18)
          oval(u,v-4,7,3.8,'#ffde99',-.18)
          oval(u,v-5,4,2.4,j===0?'#ae1b1d':'#733019',-.18)
        }else{
          col(u-9,v-8,18,12,'#dba568','#834021','#391f14')
          for(let t=-1;t<=1;t++)oval(u+t*5,v-6,1.56,d*.133,'#ffe099aa',.47)
        }
      }
      rect(x,top+d-6,w,6,'#3b3027');rect(x,top+d-6,w,1.6,'#e6ae70')
      for(let n=0;n<3;n++){
        let X=x+(n+.3)*w/3
        rect(X,top+d-12,16,8,'#e8dec3')
        rect(X+2,top+d-10,11,1.5,'#71523c');rect(X+5,top+d-7,6,.94,'#71523c')
      }
    }
    row(x,y,w,h,'#30272333','#ded8b417','#22272b11','#ffffff22')
  }
  function table(x,y,scale,dark=false){
    c.save();c.translate(x,y);c.scale(scale,scale)
    for(const s of [-1,1]){
      let u=s*57
      line(dark?black:'#70422a',3,u-14,0,u-10,-40,u+10,-40,u+13,0)
      line('#362618',3,u+14*s,-38,u+19*s,-76,u-13*s,-75,u-11*s,-39)
      for(let i=0;i<4;i++)line('#b08052',1.76,u-9+6*i,-71,u-6+4*i,-41)
      row(u-17,-44,34,6,black,dark?'#9c3522':oak,black)
    }
    row(-4,-60,8,55,black,metal,black)
    oval(0,-3,27,3,black)
    col(-48,-63,96,7,'#dbbb82',dark?'#513725':'#896441',black)
    oval(0,-63,48,4,dark?'#986540':'#e4be89')
    for(const s of [-1,1]){
      oval(s*27,-64,13,2,'#b7a799')
      row(s*27-4,-73,9,9,'#8d7564','#f4e1c4','#ceb599')
      oval(s*27,-73,4.3,1,'#472a15')
      if(dark){
        oval(s*18,-84,5,7,'#c19d6e70')
        line('#dfc99b',.91,s*18,-79,s*18,-64)
        oval(s*18,-66,4,1,cream)
      }
    }
    pot(0,-65,4)
    if(x>260){
      const tint=dark?'#3c422a':'#76948d'
      rect(9,-89,3,9,tint);row(7,-82,7,17,black,tint,black);rect(7,-77,7,7,cream)
      line('#ffedcaab',.93,10,-89,10,-85,8,-82,8,-70)
    }else{
      poly('#d0b394',-12,-64,-10,-79,0,-77,1,-64)
      line('#8f4633',1.21,-9,-75,-2,-74,-8,-72,-3,-71)
    }
    c.restore()
  }
  function rear(i){
    const pale=i===8||i===10||i===7||i===9
    col(0,0,512,256,pale?'#504136':'#261c16',pale?'#ecdec5':'#996847',pale?'#a58d6d':'#53351c','#392c20')
    if([0,1,2,3,5,11].includes(i)){
      const red=i===2||i===3
      for(let j=0;j<21;j++)for(let m=-1;m<26;m++){
        const x=20*(m+j%2*.5),y=j*10
        rect(x,y,19,9,choice(red?['#88492b','#743619','#914731','#7e3528']:['#c4ad8b','#d5b78b','#caab80','#bda17b']))
        rect(x,y,18,1,'#f1c39488')
      }
    }
    if(i===0||i===1||i===2){
      const list=i===2?['Margherita','Pepperoni','Vodka slice','Sicilian','White pie','Grandma']:i===1?['Sourdough','Croissant','Sesame','Cinnamon','Country rye','Brioche']:['Espresso','Cappuccino','Cortado','Latte','Long black','Flat white']
      const extras=['Soda','Sparkling water','Iced tea','Lemonade','Iced coffee','Cold brew']
      menu(116,43,138,80,['COFFEE','BAKERY','SLICES'][i],list)
      menu(267,43,132,80,'DRINKS',extras)
      if(i===0){
        shelves(0,46,101,142,4,1);shelves(417,43,92,142,4,1)
        espresso(164,164);pot(291,164,6)
      }else if(i===1){
        pastries(2,51,100,143,4);pastries(417,51,95,143,4)
      }else{
        for(let x of [0,410]){
          row(x,74,102,128,metal,'#efe3cf','#7c6e69')
          for(let j=0;j<3;j++){
            rect(x+6,79+j*38,91,29,'#201b19');rect(x+10,82+j*38,77,3,metal)
            col(x+10,88+j*38,77,17,'#201815','#b03d0d','#f68b12')
          }
        }
      }
      rect(0,166,512,90,'#635344');rect(0,161,512,7,'#44362a')
      for(let j=0;j<7;j++){
         rect(74*j,172,72,82,'#4b3c31');rect(74*j+4,175,64,75,'#594940')
         rect(74*j+26,181,17,2,metal)
      }
    }
    if(i===3||i===4||i===5){
      if(i===4){
        row(0,28,512,130,'#7f4b2d','#d7985e','#e7bd81','#af7157')
        for(let j=0;j<27;j++)rect(j*20,26,3,133,'#4c2817')
        for(let j=0;j<4;j++)rect(0,j*36+26,512,3,'#522513')
        for(let j=0;j<3;j++){
          let x=119+132*j
          row(x,43,78,102,'#221616','#982d22','#671714')
          type(['麺','寿','酒'][j],x+39,87,42,cream)
        }
      }else if(i===3){
        for(let j=0;j<4;j++)frame(16+j*124,50,105,80,0)
      }else{
        rect(0,0,512,185,'#221612')
        for(let j=0;j<4;j++)shelves(6+j*126,27,122,159,4,1)
      }
      col(0,157,512,99,'#64251e','#953b22','#4c1d1a','#291212')
      for(let x=6;x<512;x+=13)row(x,159,13,40,'#45150ec9','#ce6e4833','#2813108b')
      rect(0,197,512,4,'#270f0c')
      rect(0,218,512,38,'#372421')
    }
    if(i===6||i===7){
      for(let j=0;j<4;j++){
        let x=j*128
        rect(x,25,128,38,'#191914')
        rect(x+2,28,124,27,i===6?'#bc3225':'#39756d')
        type((i===6?['SNACKS','DAIRY','SODA','COLD DRINKS']:['BEAUTY','WELLNESS','CARE','HEALTH'])[j],x+64,42,13,'#ffedcc','Arial',111)
        shelves(x,57,127,178,5,i===7?2:0)
        if(i===6&&j>0){
          // Beverage refrigerators behind the market deli line.
          row(x+3,58,120,176,'#cedce722','#88b4fb17','#bedef856','#37505722')
          rect(x+5,59,1.7,173,'#fffdd9');rect(x+118,59,2,173,'#fffdd9')
          row(x+105,123,5,51,'#2e312c','#f1f1dc','#3a3b3a')
          poly('#e2f4ff1b',x+15,60,x+34,60,x+93,230,x+74,230)
        }
      }
    }
    if(i===8){
      rect(0,16,512,219,'#d1bda2')
      for(let j=0;j<24;j++)rect(j*22,16,1,220,'#75573070')
      for(let j=0;j<3;j++)rail(j*169+8,68,159,j%2)
    }
    if(i===9){
      for(let j=0;j<22;j++)rect(24*j,0,5,245,'#694825')
      const meals=['Original','Classic','House special','Spicy','Double','Combo']
      menu(25,42,132,82,'SIGNATURES',meals)
      menu(181,42,136,82,'SIDES',['Chips','Potatoes','Sauces','Seasonal','Bread','Pickles'])
      menu(343,42,144,82,'DRINKS',['Lemonade','Cola','Juice','Iced tea','Water','Coffee'])
      for(let j=0;j<4;j++){
         const x=128*j
         row(x,142,125,96,'#49453c','#64645c','#afa99d','#625950')
         rect(x+17,147,89,34,'#191815')
         col(x+17,171,89,9,'#1d140c','#d38132')
         rect(x+18,144,86,3,metal)
      }
    }
    if(i===10){
      for(let j=0;j<14;j++)rect(37*j,5,1,251,'#4932213d')
      for(let j=0;j<3;j++)frame(57+144*j,51,103,122,1+j%2)
    }
    if(i===11){
      for(let j=0;j<12;j++)pot(20+R()*461,155+R()*64,16+18*R())
    }
    for(let x of [84,256,428]){
      halo(x,63,90,pale?'#ffeed482':'#ffc35d7a',155)
      oval(x,18,10,2,'#fff4bb')
    }
    col(0,0,512,256,'#100907c7','#10090729','#10090725','#130d0e61','#130c0aaa')
    row(0,0,512,256,'#11090096','#11090000','#11090000','#11090000','#11090092')
    rect(0,240,512,16,'#201b18')
  }
  function island(x,w,y,finish){
    col(x,y,w,256-y,'#220f0c',finish,'#2b1b10')
    for(let j=x+4;j<x+w;j+=8){rect(j,y,2,256-y,'#140f0ab3');rect(j+2,y,1,231-y,'#fae2c12b')}
    rect(x,y,w,8,'#311608');rect(x-4,y-4,w+8,6,'#e3c7a2')
    rect(x-4,y-3,w+8,1,'#fff5df');rect(x,243,w,11,'#1b1413')
  }
  function display(i){
    if(i<=2){
      island(43,418,166,i===2?'#b63420':'#834d2d')
      if(i===0){
        espresso(299,162)
        for(let j=0;j<4;j++)row(151+j*21,135+R()*3,16,23,'#876340','#ffebd1','#c3ab86')
        pot(239,161,11)
      }else{
        const w=i===1?295:343
        col(61,105,w,59,'#725949','#50311f')
        if(i===1)pastries(61,105,w,62,2)
        else for(let y of [126,155]){
          for(let j=0;j<4;j++){
             const x=107+j*81
             oval(x,y-1,36,8,'#c8833f');oval(x,y-3,31,7,'#ba421f')
             for(let a=0;a<18;a++)oval(x+R()*54-27,y-6+R()*7,3.8,1.97,a%4?'#ffd998':'#9f2c17')
          }
          rect(61,y+6,w,3,metal)
        }
        rect(56,98,w+7,6,black);rect(56,99,w+7,1,brass)
        for(let j=0;j<4;j++)rect(56+j*w/3,99,4,65,black)
        rect(58,106,w,57,'#e7f3f123')
      }
      row(404,128,35,23,'#251c17','#4b4341','#211d1a');rect(416,151,10,12,black)
      for(let x of [84,261,428])lamp(x,47,12,i===1?2:0)
    }
    if(i===3||i===4){
      for(let x of [94,252,406]){
        table(x,256,.972,true)
        lamp(x,65,i===4?13:9,i===4?1:2)
      }
    }
    if(i===5){
       island(25,457,159,'#633a21')
       for(let j=0;j<6;j++)bottle(88+j*12,155,28+R()*11,6,'#331b16',brass)
       for(let j=0;j<3;j++){
         let x=277+31*j
         row(x,116,7,41,'#835d37','#ffd588','#9b6233')
         rect(x+5,124,9,4,metal);rect(x+10,109,3,17,black)
       }
       for(let x of [65,190,328,446]){
         row(x-3,199,6,57,black,metal,black)
         col(x-22,194,44,10,'#b35c36','#57231c')
         oval(x,253,18,2,black)
       }
       lamp(174,56,13);lamp(371,56,13)
    }
    if(i===6){
      for(let x of [34,306]){
        shelves(x,114,169,131,4,0);rect(x,244,170,12,black)
        rect(x+4,84,72,30,x<200?'#923020':'#2d5446');type(x<200?'SPECIAL':'MARKET',x+40,100,11,cream,'Arial')
      }
    }
    if(i===7){
      for(let x of [26,302]){
        shelves(x,89,182,162,4,2)
        rect(x,69,182,22,'#e3ddd0');type(x<100?'PERSONAL CARE':'DAILY ESSENTIALS',x+91,80,11,'#336355','Arial')
      }
    }
    if(i===8){
      rail(24,75,177,0);rail(325,75,164,1)
      for(let x of [24,201,325,489])oval(x,250,12,3,black)
    }
    if(i===9){
      island(26,460,166,'#214c3d')
      for(let x of [55,201,348]){
        rect(x,122,112,41,'#423a33')
        for(let j=0;j<3;j++){
          const t=x+6+j*36
          rect(t,131,30,26,'#181716');rect(t,136,29,17,choice(['#a24728','#538047','#c2864e']))
          for(let m=0;m<25;m++)oval(t+3+R()*23,137+R()*13,2,1.4,choice(['#e5bb79','#3e5d25','#df8041','#cd5336']))
        }
        rect(x,124,112,39,'#c9e3ff30')
        rect(x,122,112,2,metal)
        for(let n=0;n<3;n++)rect(x+11+n*37,159,18,8,cream)
      }
      for(let x of [38,188,328,471])lamp(x,38,8,2)
    }
    if(i===10){
       island(183,252,169,'#967356')
       row(280,139,58,27,'#453f3d','#171815')
       rect(304,163,8,6,black)
       c.save();c.translate(211,164);c.scale(.76,.76);pot(0,0,9);c.restore()
       c.save();c.translate(95,250);c.scale(.513,.513);pot(0,0,35);c.restore()
    }
    if(i===11){
      for(let j=0;j<10;j++){
         let x=34+j*50,y=253-R()*35,r=16+R()*8
         pot(x,y,r)
         for(let m=0;m<17;m++)oval(x-21+R()*42,y-r*4-R()*25,5,6,choice(['#e6cc7c','#ab3526','#d39184','#eee0b8']))
      }
    }
  }
  function fruit(x,y,variety,r,n){
    const palette=[['#e25b34','#9b220e','#481a0b'],['#ffde70','#e7a525','#724118'],
                   ['#bfce67','#6b8026','#2b3c16'],['#f39737','#da5c1d','#6e311a'],
                   ['#a1797e','#582a48','#271826'],['#7b9847','#2e592a','#132818']][variety]
    const h=r*(variety>=4?1.53:variety===1?.83:1.02),rot=(n%7-3)*.23
    oval(x+.8,y+1,r+.75,h+.67,'#2e160caa',rot)
    oval(x,y,r,h,grad(x-r*.49,y-h,r,h*2,...palette),rot)
    if(n%3)oval(x-r*.33,y-h*.51,r*.24,r*.16,'#fee6a589',-.49)
    if(n%4===1||variety===4){
      line('#3c3922',.78,x,y-h*.68,x+2,y-h-1)
      oval(x-1,y-h*.83,r*.52,1.21,'#33461f',.413)
    }
  }
  function foreground(i){
    if(!i){
      table(114,256,1.15);table(404,256,1.19,true)
      for(let x of [111,400])lamp(x,49,11,2)
    }
    if(i===1){
       pot(66,255,27);pot(424,253,34);lamp(134,65,14)
       rect(81,226,89,30,'#c6b799')
       rect(80,226,91,3,'#e7d9bb')
       pot(115,226,12)
    }
    if(i===2){
      for(const x of [66,444])lamp(x,55,17,0)
      pot(102,252,21);table(377,256,1.08)
    }
    if(i===3){
      for(const x of [19,334]){
        for(let j=0;j<2;j++){
          const y=169+j*41
          col(x,y,158,47,'#604329','#8c6644')
          for(let m=0;m<3;m++)for(let n=0;n<28;n++){
            const u=x+m*50+8+R()*42,v=y-5+R()*31
            fruit(u,v,(j*3+m+(x>30?2:0))%6,5.34,n)
          }
          col(x,y+22,158,14,'#c0905a','#886140','#654326')
          rect(x,y+30,158,1.54,'#412a21')
          for(let t=0;t<3;t++){
            rect(x+t*52+17,y+20,18,11,cream)
            type(['1.99','2.49','1.49','2.99'][j+t],x+t*52+26,y+26,6,black,'Arial')
          }
        }
      }
    }
  }
  function opposing(){
    col(0,0,1024,256,'#c1d4e2','#eacdb2','#d2c7be')
    const variants=['#b58c74','#d6b79a','#cbab8b','#8b7062','#8f6559','#dfd2bb']
    for(let i=0;i<8;i++){
      const x=i*128,y=(i%3)*23+R()*15
      rect(x,y,128,229-y,choice(variants))
      rect(x,y,128,6,'#523d38')
      for(let j=0;j<4;j++){
        const X=x+7+j*31
        rect(X-2,y+6,2,161-y,'#ffffff29')
        for(let k=0;k<5;k++){
          const Y=148-k*31
          if(Y<y+3)break
          rect(X,Y,17,21,'#554541')
          col(X+2,Y+2,14,19,'#393838','#8a908d','#473f3a')
          rect(X+7,Y,1,22,'#e1c4a7')
          rect(X,Y+11,16,1,'#e1c4a7')
          rect(X-2,Y+21,21,2,'#d8c8b5')
          rect(X-2,Y+23,22,1,'#795e4c')
        }
      }
      rect(x,174,128,4,'#544337');rect(x,179,128,48,'#554a40')
      for(let j=0;j<4;j++){
        rect(x+4+j*31,191,29,34,'#333b39')
        rect(x+15+j*31,191,2,34,'#847062')
        rect(x+8+j*31,191+R()*8,22,2,'#ffe0a4')
      }
      rect(x,178,128,14,choice(['#48392e','#712523','#3e5e53','#514f46']))
      type(choice(['COFFEE','S A L O N','BAKERY','MARKET','DINER','DELI & GROCERY']),x+64,185,9,'#edddbb')
      rect(x,226,128,8,'#9c9586')
      if(i%2)rect(x,y,24,225-y,'#281f2144')
    }
    col(0,232,1024,24,'#777068','#b4ab99')
    for(let i=0;i<6;i++){
      const x=52+i*173
      line('#352f26',5,x,229,x,170,x+4,155)
      for(let j=0;j<170;j++)oval(x-46+R()*92,120+R()*67,6,8,choice(['#4a5730c4','#283924c2','#6d642ec4','#3a472a94']))
    }
    for(let x of [85,333,470,708,876]){
       const color=choice(['#e4dbc8','#494343','#d7a328','#764938'])
       poly(color,x,231,x+3,220,x+16,217,x+25,209,x+45,209,x+59,217,x+66,218,x+71,229)
       poly('#384043',x+19,217,x+26,211,x+44,211,x+55,217)
       for(let t of [15,54])oval(x+t,229,6,6,'#282126')
    }
  }
  // Three hand-drawn layers in the last row of the existing atlas. The
  // background stays at the rear plane while the chairs shift with parallax.
  function salon(i){
    const chrome=(x,y,w,h)=>row(x,y,w,h,'#4a4641','#ffefdc','#897f72','#3a3538','#cec8bc')
    const stool=(x,y,h,tone)=>{
      oval(x,253,17,3,'#211719')
      chrome(x-2.5,y+6,5,248-y);oval(x,250,12,2,metal)
      col(x-14,y,28,h,tone,'#352728')
      oval(x,y,14,3,tone)
    }
    if(i===0){
      col(0,0,256,256,'#453936','#dac7a9','#8d6f59','#4c372e')
      for(let x=0;x<256;x+=10)rect(x,0,.62,185,'#35221731')
      for(let x of [60,196]){
        const a=x-32
        rect(a-4,42,72,120,'#46382f')
        rect(a-3,43,70,116,'#d5ac65')
        col(a,46,64,109,'#adc5c3','#766a5d','#322725')
        for(let j=0;j<3;j++){
          const u=a+2+j*21
          rect(u,80,18,45,'#d2cec2')
          col(u+1,82,16,42,'#c1d9e4','#bbb4a0','#737978')
          rect(u+1,106,16,1,'#575552')
          rect(u+3,122,9,1,'#e1d9bc')
          oval(u+10,66,3,1.6,'#fff4bd')
        }
        poly('#fffffe2b',a,56,a+18,46,a+34,46,a,98)
        poly('#fffffe25',a+64,76,a+64,116,a+30,154,a+13,154)
        for(let dx of [-38,38]){
          const X=x+dx
          halo(X,99,14,'#ffce8cb8',88)
          rect(X-1,55,2,89,'#fffad3')
          for(let y of [54,144])rect(X-2,y,4,4,brass)
        }
        halo(x,37,41,'#ffda8d8c',62)
        oval(x,19,8,2,'#fffcec')
        for(let j=0;j<7;j++)bottle(a+j*4,161,12+R()*16,3.7,choice(product),cream)
        for(let j=0;j<4;j++)col(x+10,157-j*5,17,5,'#f5ebd9','#b8a995')
        row(x-42,165,84,84,'#462f24','#70402c','#432e26')
        for(let k=0;k<3;k++){
          rect(x-40,166+k*23,80,21,'#624337')
          rect(x-7,173+k*23,14,2,brass)
        }
        col(x-45,160,90,6,'#f0e3d2','#bcb7ae','#45312b')
      }
      shelves(106,52,44,178,6,2)
      rect(0,244,256,12,'#241b19')
      col(0,0,256,256,'#1f171449','#1f171400','#1f171400','#1f171439')
      return
    }
    if(i===2)pot(125,249,9)
    for(let x of [56,197]){
      if(i===1){
        oval(x,253,26,3,'#251718a1')
        oval(x,250,19,2,metal);chrome(x-5,209,10,40)
        chrome(x-8,235,16,7)
        row(x-21,196,42,17,'#312729','#805049','#20171a')
        chrome(x-22,210,44,4)
        col(x-18,149,36,50,'#986455','#421f22','#612a25','#301b19')
        for(let dx=-14;dx<18;dx+=4)rect(x+dx,153,1,42,'#d08d6947')
        for(let q of [-1,1]){
          chrome(x-1+q*21,182,3,27)
          row(x-5+q*22,178,10,8,'#201d21','#795951','#362120')
          chrome(x-1+q*6,137,2,13)
        }
        col(x-13,126,26,15,'#4d3731','#261c1c')
        line(metal,1.7,x+7,237,x+16,234,x+18,229)
        chrome(x-7,222,14,6)
        lamp(x,48,8,0)
      }else{
        stool(x-11,203,9,'#dca9a1')
        const y=178
        rect(x-37,y+4,74,19,'#b2977e')
        row(x+13,y+4,23,72,'#706058','#e0c1a6','#927560')
        for(let j=0;j<4;j++)rect(x+15,y+11+j*16,17,1.3,'#734e3b')
        chrome(x-34,y+4,3,73)
        col(x-39,y,78,6,'#fff7d8','#ecd8c7','#7d6d5b')
        for(let j=0;j<6;j++){
          const X=x+6+j*4
          rect(X,y-7,3,7,choice(['#a73739','#ae5853','#492431','#672c46']))
          rect(X+1,y-12,1,6,black)
        }
        line('#343336',1.8,x-27,y,x-35,145,x-18,122,x-11,131)
        oval(x-12,131,8,5,'#dec49b')
        oval(x-12,134,7,1.7,'#fff2bd')
        halo(x-12,153,31,'#ffe8ae87')
        col(x-19,170,18,8,'#fff1e7','#c7a393')
        lamp(x+7,46,8,2)
      }
    }
  }
  function shutter(i){
    if(!(i%3)){
      const t=i?'#3c3933':'#654331'
      row(0,0,256,256,t,i?'#181919':'#3a251a',t)
      for(const x of [14,135])for(const y of [11,173]){
        const h=y===11?149:71
        rect(x,y,107,h,'#251916');rect(x+2,y+2,103,h-4,t)
        rect(x+7,y+6,93,h-12,'#261f18')
        col(x+10,y+8,87,h-16,t,i?'#242523':'#462e21')
      }
    }else{
      const gap=i===1?7:10
      for(let j=0;j<256;j+=gap)col(0,j,256,gap,i===1?'#dbc5a7':'#bebeb6',i===1?'#867662':'#777878','#352f28')
      if(i===1)for(const x of [23,233])rect(x,0,1,256,'#2f2019a0')
      row(0,0,256,256,'#090c115a','#0f11120b','#090c115a')
    }
  }
  function region(x,y,w,fn){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,256);c.clip();fn();c.restore()
  }
  // Pack eight more 256 x 88 shop-window vignettes into the unused headroom
  // above the reduced foreground row. Their bottom lips rest on the counter.
  function showcase(i){
    c.save();c.translate(i*256,1536)
    c.beginPath();c.rect(0,0,256,88);c.clip()
    const ink='#262426',linen='#eee3cb',wine='#672d28',jade='#305749',blue='#324154'
    const box=(x,y,w,h,color)=>{
      rect(x,y,w,h,color);col(x,y,w,h,'#ffffff2e','#00000006','#02020455')
      rect(x,y+h-2,w,2,'#120e0b91');rect(x,y,w,1,'#ffffff68')
    }
    function card(x,y,str,w=21){
      rect(x,y,w,10,linen);type(str,x+w*.5,y+5.4,7,ink,'Arial',w-3)
    }
    if(i===0){
      // Lit pastry case, staggered pans, upright menu board.
      rect(7,16,171,71,ink);pastries(11,18,163,64,2)
      for(const x of [9,91,174])row(x,17,3,66,ink,'#dac5a3',ink)
      col(5,12,175,7,linen,ink,linen);rect(12,19,159,2,'#fff4bb')
      box(183,15,55,65,'#7e5934');rect(186,18,49,59,'#252d2a')
      type('Today',210,29,13,linen)
      for(let j=0;j<4;j++){
        rect(191,43+7*j,18+R()*6,1,'#fffad3ca')
        rect(222,43+7*j,7,1,'#fffad3ca')
      }
      pot(242,82,7)
    }else if(i===1){
      // Two-tier wine racks.
      for(let j=0;j<2;j++){
        let y=j?80:54
        for(let x=10+j*6;x<237;x+=17){
          bottle(x,y,32+10*R(),13,choice(['#434b21','#421f16','#604423']),choice([linen,'#bb9980',wine]))
          rect(x+3,y-14,7,1,ink)
        }
        if(j===0)col(8,54,239,27,'#806047',ink)
      }
      for(let x of [19,114,201])card(x,74,'19.95')
    }else if(i===2){
      // Folded textiles and the store's handled kraft bags.
      for(let j=0;j<4;j++){
        const n=3+Math.floor(R()*4),palette=[blue,'#aca398','#b77859',jade]
        for(let m=0;m<n;m++){
          let x=7+42*j+R()*4,y=74-8*m
          box(x,y,37,8,m===2?linen:palette[j]);oval(x+1,y+4,2,3.9,palette[j])
          rect(x+3,y+1,32,1.3,'#ffffff55')
        }
      }
      for(let j=0;j<2;j++){
        let x=171+36*j,y=24+j*12
        line(ink,2,x+11,y,x+12,y-10,x+27,y-10,x+29,y)
        box(x,y,41,81-y,j?blue:'#b8966e')
        rect(x+33,y,8,81-y,'#1915194a')
        rect(x+9,y+19,16,1.8,linen)
      }
    }else if(i===3){
      for(let j=0;j<2;j++){
        const y=44+38*j
        for(let m=0;m<5;m++){
          let top=y-29+R()*10,x=9+48*m
          const color=['#1b796b','#d68d27',blue,'#994534','#549093'][(m+j)%5]
          for(let a=0;a<3;a++){
            let u=x+14*a
            box(u,top,13,y-top,linen)
            rect(u,top+3,13,6,color);rect(u+3,top+11,7,1,ink)
            rect(u+4,y-6,6,2,color)
          }
        }
        col(7,y-1,242,5,'#e5dfc9','#3e4142')
      }
    }else if(i===4){
      for(let x=7;x<226;x+=61){
        for(let j=0;j<24;j++){
          let a=x+6+45*R(),b=34+32*R()
          fruit(a,b-2,(x-7)/61,6.41,j)
        }
        box(x,60,58,22,'#be8a53');rect(x,69,58,2,ink);card(x+17,54,['1.49','1.99','2.99','2.49'][(x-7)/61])
      }
    }else if(i===5){
      for(let j=0;j<6;j++){
        let x=22+42*j
        pot(x,82,8+4*R())
        if(j%2===0)for(let m=0;m<13;m++)oval(x-13+26*R(),34+21*R(),3.5,3,choice([linen,'#c6554b','#fa919b']))
      }
    }else if(i===6){
      for(let j=0;j<3;j++){
        const x=46+82*j,y=j===1?41:57
        box(x-3,y,7,81-y,'#847561')
        oval(x,80,16,2,'#d4cabd');oval(x,y,39,8,'#aca597')
        oval(x,y-4,35,8,'#ae5e27');oval(x,y-6,32,6,'#e69d4a')
        for(let t=0;t<29;t++)oval(x+54*R()-27,y-5-R()*6,2.4,1.3,choice([wine,linen,jade]))
        card(x-10,72,j?'4.00':'3.50')
      }
      for(let x of [7,246])row(x,25,4,56,'#ada390',ink)
      col(6,20,243,6,'#a69f94',ink,linen)
    }else{
      for(let j=0;j<6;j++){
        const x=9+39*j,y=24+14*R(),color=choice([linen,'#855a36',jade])
        box(x,y,35,81-y,color);rect(x+2,y-3,31,5,color)
        rect(x+2,y,31,1,ink);oval(x+17,y+20,10,9,j%2?wine:blue)
        rect(x+12,y+19,10,1,linen);rect(x+9,y+34,16,1,ink)
      }
    }
    col(4,82,248,5,'#e9d3b1','#4e3a29',ink);c.restore()
  }

  // The three display sprites for market, pharmacy and clothing rails
  // start below scan line 68. Reclaim 64 empty rows per cell for twelve
  // individual display units. Paint last to preserve the other stores' RNG.
  function inventory(i){
    c.save();c.translate((i<8?i+8:i-8)*128,i<8?1024:1280)
    c.beginPath();c.rect(2,2,124,60);c.clip()
    const ink='#261f1e',paper='#f6e6c4',navy='#263849',silver='#bfc1bb',red='#97372a',oak='#74442d',fern='#304a3b'
    const swatches=[navy,'#a3693a',paper,red,'#bdd0c1','#b88349',ink,'#657072',fern,'#ceae63','#7c4842']
    function mount(x,y,w,h,t){
      rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,t)
      rect(x+2,y+1,w-3,.65,'#fff0beaa')
    }
    function dial(x,y,r,fill,stroke=ink,width=1){
      c.beginPath();c.arc(x,y,r,0,tau)
      if(fill){c.fillStyle=fill;c.fill()}
      c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
    }
    function label(x,y){
      rect(x-3.5,y,7,3.2,paper)
      rect(x-2.7,y+.72,4.86,.58,'#59443c')
      rect(x-2.7,y+1.83,2.61,.48,'#59443c')
    }
    if(i===0){
      // Oak bookcases with tilted spines, cover-out volumes and shelf tags.
      mount(3,3,122,61,oak)
      for(let n=0;n<3;n++){
        let y=4+n*18
        col(5,y,118,17,'#311c17','#795236','#231512')
        for(let j=0;j<2;j++){
          for(let x=6+j*60;x<60+j*60;){
            const h=10+R()*6,w=1.9+R()*3.1,a=R()>.875?2.38:0
            poly(choice(swatches),x,y+16,x+w-.31,y+16,x+w-.31+a,y+16-h,x+a,y+16-h)
            rect(x+.43+a,y+18-h,w-.8,.69,'#ffda95c3')
            rect(x+.28,y+14,w-.61,.57,'#fff3c899')
            if(w>3.52)rect(x+.89+a*.56,y+20-h,w-1.8,2.5,'#ffe8be7e')
            x+=w+a
          }
          let x=(n+j)%2?38+j*60:12+j*60
          mount(x,y+1,11.5,16,[red,fern,navy][n]);rect(x+2,y+4,7,.85,paper)
          oval(x+5.6,y+9,2.6,2,brass)
          label(x+9,y+16)
        }
        rect(5,y+16.71,118,.71,'#c0925a')
      }
      rect(62,4,2,56,oak)
    }else if(i===1){
      for(let j=0;j<4;j++){
        const x=4+j*30
        mount(x,4,30,58,silver)
        for(let n=0;n<2;n++){
          const y=5+n*28
          row(x+1,y,28,27,'#9da8a8','#ece2d9','#9b998d')
          rect(x+1,y,28,5,navy);rect(x+3,y+1,9,3,'#618394')
          rect(x+20,y+1,5,2.5,'#e4b34a')
          dial(x+15,y+15,10,ink,'#777572',1.6)
          dial(x+15,y+15,8.65,'#36444b','#efe4d1',1.07)
          oval(x+15,y+17,7,4,j%2?'#854c3b':'#68858b')
          oval(x+12,y+12,4,1,'#c0dbe69a',-.63)
          rect(x+2,y+25,26,.48,'#504539')
        }
      }
    }else if(i===2){
      // Road bike. Separate rims, tires, crank, bars, fork and frame tubes.
      for(let x of [29,98]){
        dial(x,41,18.1,null,'#1c1c1d',2.9);dial(x,41,16.8,null,'#c5b698',.93)
        for(let j=0;j<14;j++)line('#98958d',.48,x,41,x+16.6*Math.sin(tau*j/14),41+16.6*Math.cos(tau*j/14))
        dial(x,41,2,silver)
      }
      line(ink,1.21,29,39,57,40,59,48,29,43)
      line('#de6a32',2.56,29,41,51,18,86,17,59,44,29,41)
      line('#f1a441',2.76,51,17,59,44,86,21)
      line(ink,2.52,86,17,97,41);line(ink,1.87,47,9,51,18)
      line(ink,1.95,86,19,83,10,93,9,98,13,95,17,91,17)
      oval(47,9,8.1,1.83,ink);dial(59,44,5.01,null,silver,1.43)
      line(ink,1.6,56,39,62,49,67,49);label(84,24)
    }else if(i===3){
      // Camera cases and small landscape prints.
      for(let j=0;j<3;j++)frame(6+j*39,4,36,27,j%2)
      for(let j=0;j<5;j++){
        let x=8+j*23,y=46
        rect(x,y-6,18,12,ink);rect(x+5,y-9,8,3,black)
        rect(x,y-5,18,1.86,silver)
        dial(x+9,y+1,5.17,navy,silver,.81)
        dial(x+9,y+1,2.72,ink,'#6c737a',.7)
        oval(x+7.6,y,1.07,1.03,'#b6d4ef');label(x+8,54)
      }
    }else if(i===4){
      mount(3,5,122,57,oak)
      for(let j=0;j<5;j++)for(let n=0;n<2;n++){
        const x=6+j*23.69,y=7+n*26
        rect(x,y,22,23,choice(swatches))
        if((n+j)%3!==0){
          dial(x+11,y+11,9,ink,'#392922',.6)
          dial(x+11,y+11,7,ink,'#7a695f',.4)
          oval(x+11,y+11,3,3,n?paper:red)
        }else{
          for(let i=0;i<4;i++)rect(x+3,y+4*i+3,14-i*2,2,choice(swatches))
        }
        label(x+16,y+21)
      }
    }else if(i===5){
      // Print station with output trays, sample fan and stacked card stock.
      row(34,21,59,40,'#857968','#ebe9e1','#b9c0c5','#615a57')
      mount(31,16,64,13,silver);mount(37,9,42,8,'#d3cfbc')
      rect(38,28,45,11,ink);rect(42,34,39,3,paper)
      mount(73,17,18,9,navy);rect(77,20,9,3,'#6998b3')
      for(let j=0;j<3;j++)mount(38,39+j*7,50,7,silver)
      for(let j=0;j<7;j++)for(let x of [7,98]){
        rect(x,55-j*4,21,4,choice(swatches));rect(x,55-j*4,18,.86,paper)
      }
    }else if(i===6){
      for(let j=0;j<2;j++){
        const x=12+53*j
        for(let u of [x+6,x+40])line(oak,2.21,u,41,u+(u<x+10?-3:3),61)
        row(x+5,12,37,33,ink,j?red:fern,j?'#b4644c':'#65827b',ink)
        col(x,36,47,12,j?'#97503b':'#57726a',ink)
        for(let u of [x,x+40])row(u,24,7,22,ink,oak,ink)
        for(let u=0;u<4;u++)rect(x+10+u*7,19,.64,9,'#e2b27359')
      }
    }else if(i===7){
      for(let j=0;j<3;j++){
        let x=27+37*j,y=j===1?9:18,t=j===1?ink:paper
        row(x-14,y+39,28,4,brass,ink,brass)
        poly(t,x-8,y,x+8,y,x+8,y+6,x+15,y+10,x+9,y+29,x+6,y+39,x-6,y+39,x-9,y+29,x-15,y+10,x-8,y+6)
        line('#b88837',1.4,x-8,y+5,x-6,y+14,x,y+21,x+6,y+14,x+8,y+5)
        dial(x,y+22,2.36,j===1?paper:'#537a78',brass,.68);label(x+12,y+37)
        halo(x,y+21,11,'#ffdf974d')
      }
    }else if(i===8){
      for(let j=0;j<4;j++){
        const x=20+30*j
        rect(x-1,9,2,52,metal)
        for(let n=0;n<4;n++){
          const y=13+n*13,h=choice([ink,oak,navy]),g=(n+j)%2?null:'#495559bc'
          for(let dir of [-1,1])dial(x+dir*6.37,y,5.42,g,h,1.28)
          rect(x-1,y-1,3,1.7,h)
          rect(x+2,y-2,5,.88,'#fffdd6')
        }
      }
    }else if(i===9){
      for(let j=0;j<3;j++){
        let x=9+j*38
        row(x,5,33,57,ink,metal,'#acaca5','#797f82')
        rect(x+1,6,31,8,navy);rect(x+4,9,22,2,'#96d2d7')
        mount(x+4,16,25,21,'#4d7e93')
        rect(x+8,21,18,1.7,'#afd4eb');rect(x+7,26,13,4,'#72b3d9')
        rect(x+7,38,19,2,black);rect(x+6,47,22,6,'#353738')
      }
    }else if(i===10){
      for(let j=0;j<3;j++){
        const x=26+j*38,h=j===1?23:36
        row(x-12,h,24,64-h,'#b0a081','#eee5cf','#bbab96')
        const t=[ink,oak,fern][j]
        oval(x,h-7,8,9,t)
        oval(x+2,h-13,6,9,t,.5)
        oval(x-2,h-15,2,7,brass,.35)
        halo(x,h-13,16,'#ffd98b52')
      }
    }else{
      mount(4,5,120,58,oak)
      for(let j=0;j<3;j++){
        const y=8+j*18
        col(6,y,116,16,'#261912','#7d6651')
        for(let n=0;n<9;n++){
          const x=8+n*12.5,h=7+R()*8
          rect(x,y+16-h,10,h,choice(swatches));rect(x+2,y+18-h,6,1.7,paper)
        }
      }
    }
    c.restore()
  }
  for(let i=0;i<28;i++){
    region((i%4)*512,(i>>2)*256,512,()=>{
      if(i<12)rear(i)
      else if(i<24)display(i-12)
      else{c.translate(0,88);c.scale(1,168/256);foreground(i-24)}
    })
    yield
  }
  region(0,1792,1024,opposing)
  yield
  // Compact the simpler garage and shutter patterns to 128 square.
  for(let j=0;j<4;j++){
    c.save();c.translate(1024+128*(j%2),1792+128*(j>>1));c.scale(.5,.5)
    region(0,0,256,()=>shutter(j));c.restore()
  }
  for(let j=0;j<3;j++){
    region(1280+256*j,1792,256,()=>salon(j))
    yield
  }
  if(detail)for(let i=0;i<8;i++){showcase(i);yield}
  for(let i=0;i<12;i++){inventory(i);yield}
  // Empty upper half of the reception desk tile. All eight portraits have
  // individual gutters, so their silhouettes survive the first two mips.
  for(let i=0;i<8;i++){
    c.save();c.translate(1024+i*64,1280)
    c.beginPath();c.rect(3,3,58,106);c.clip()
    const sit=i>=6,worker=i<4,cap=i===1||i===3||i===5
    const [skin,shade,hair,base,shine]=[
      ['#e3a073','#8f523b','#352220','#e1d9c7','#fff6dc'],
      ['#af6642','#663621','#211615','#433735','#846f66'],
      ['#efb28b','#af7155','#673d2a','#537281','#8da9b4'],
      ['#d08b60','#814732','#241c1a','#e2cfac','#fff0da'],
      ['#b77049','#603123','#261919','#b27749','#dcaf7c'],
      ['#ebb286','#9e553d','#543422','#303d51','#728193'],
      ['#cf8c5d','#82432f','#332422','#a54c38','#df8060'],
      ['#ebb08d','#aa654e','#8c5337','#3c5a51','#8baa95']
    ][i]
    const dark='#231b1c',pants=grad(15,45,19,0,'#221f23','#42444a','#1f1e23')
    if(sit){
      poly(pants,17,64,47,70,48,99,42,100,39,81,18,79)
      oval(23,74,9,6,dark)
      line('#90756a',.93,28,73,44,76,46,97)
      poly(dark,41,99,48,98,56,103,56,106,40,106)
      c.translate(-4,18)
    }else{
      poly(dark,20,51,38,50,39,72,47,100,39,102,29,76)
      poly(pants,18,50,33,52,28,77,23,103,15,103,17,75)
      line('#93807069',1,25,62,20,77,23,76,19,98)
      poly(dark,38,101,46,99,54,103,54,105,39,106)
      poly(dark,15,101,22,101,28,105,27,107,14,107)
      line('#e4dac18b',1,15,107,28,107)
    }
    const elbow=i%2?35:39,hand=i===4||i===6?26:i%2?42:35
    line(base,7,34,26,39,elbow,42,elbow+1)
    line(shade,4.8,40,elbow+1,49,hand+1)
    poly(shade,24,13,34,12,34,22,29,28,23,22)
    poly(grad(15,24,19,24,shine,base,base,'#241e1b'),17,25,24,20,32,23,34,20,40,30,37,47,40,55,36,59,16,56,20,45)
    line('#fff8df6b',1.1,19,24,25,21,32,24)
    if(worker){
      const bib=['#3d534b','#976741','#812e23','#233242'][i]
      line(bib,2.6,23,21,26,29,36,30,34,21)
      poly(grad(18,25,22,20,bib,bib,'#251f1d'),25,29,38,28,38,46,39,47,40,67,16,66,18,48,24,44)
      rect(30,31,6.5,3.4,cream);rect(31,32,4,.9,dark)
      rect(21,51,13,9,'#00000027')
      line('#ffd6966c',.7,21,51,34,51,34,59,21,60)
      line('#ffffff5e',1,20,46,38,47)
    }else if(!sit){
      line('#32221e',2.5,28,21,26,37,20,50)
      poly(i===4?'#573024':'#938469',11,45,26,47,28,58,10,58)
      line(brass,1,12,49,26,51)
    }
    c.save();c.translate(i%2?28:31,11);c.rotate(i===1?.05:.24)
    if(i===4||i===7)oval(-4,5,4.6,11.2,hair,.2)
    oval(.6,.74,5.7,7.2,shade)
    poly(skin,-2,-3,5,-4,6,0,7.4,2,5.7,2.4,5,6,3,7,-1,5)
    oval(-1,2,1.6,2.2,skin)
    line(hair,1.04,2,-.66,5,-.95);oval(4,.3,.81,.5,dark)
    line('#702d2b',.81,3.5,4,6,3.85)
    if(i===5||i===7){
      line(dark,.61,-1,.31,2,0,6,-.1,5,2.4,2,2.4,2,0)
      line('#fff4d0',.56,2.5,.61,4,.51)
    }
    oval(-1,-3,6,4.93,hair)
    oval(-4,-.48,3.21,5.1,hair,-.24)
    if(i===0||i===2)oval(-6,-5,i?3:4,3.79,hair)
    if(i===4)for(let j=0;j<7;j++)oval(-2+5*Math.sin(j),-3+3*Math.cos(j),3,3.1,hair)
    if(cap){
      oval(-1,-4.5,6.65,4.5,dark)
      line('#473c35',1.8,-2,-3.6,6,-3.9,10,-3)
      rect(2,-7,3,2,cream)
    }
    line('#fff6de39',1.07,-6,-5,-3,-7,1,-7)
    c.restore()
    if(i%2===0){
      poly(worker?'#d3b79a':cream,45,hand-7,52,hand-7,51,hand+3,46,hand+3)
      rect(44,hand-8,9,1.7,dark)
    }else{
      line('#211b1d',2.4,47,hand+1,52,hand-8)
      line('#bad4d5',1.1,48,hand-3,50,hand-7)
    }
    line(grad(25,elbow,22,0,shade,skin),5.1,23,elbow+3,30,elbow+7,45,hand)
    oval(46,hand,3.9,2.3,skin,-.44)
    line('#4c3831',2.2,39,hand-.33+(elbow+6-hand)*.3,41,hand+4.4)
    poly(grad(16,26,10,12,shine,base,base,'#302523'),16,25,22,23,26,28,28,elbow+3,21,elbow+7,16,elbow+1)
    line(shine,1.6,19,elbow+4,27,elbow+1)
    line('#14121450',1,19,31,25,28,22,33)
    c.restore()
  }
}
const vertexShader=`
 #include <common>
 #include <fog_pars_vertex>
 #include <logdepthbuf_pars_vertex>
 varying vec3 dimensions,vWorld,vOutside;
 varying vec2 aperture;
 void main(){
   dimensions=color;
   aperture=uv;
   vWorld=(modelMatrix*vec4(position,1.)).xyz;
   vOutside=mat3(modelMatrix)*normal;
   vec4 mvPosition=viewMatrix*vec4(vWorld,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <logdepthbuf_vertex>
   #include <fog_vertex>
 }`
const fragmentShader=`
 #include <common>
 #include <fog_pars_fragment>
 #include <logdepthbuf_pars_fragment>
 varying vec3 dimensions,vWorld,vOutside;
 varying vec2 aperture;
 uniform sampler2D atlasMap;
 uniform float shopSeconds;
 float hash(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);
   return fract((v.x+v.y)*v.z);
 }
 float glow(vec2 p){return 1./(1.+dot(p,p));}
 vec4 sampleRoom(float index,vec2 uv){
   vec2 slot=vec2(mod(index,4.),7.-floor(index*.25));
   vec2 coord=clamp(uv,vec2(.007,.013),vec2(.993,.987));
   if(index>=24.&&index<28.)coord.y*=.65625;
   vec2 wide=(slot+coord)*vec2(.25,.125);
   vec2 salon=(vec2(index-27.,0.)+clamp(uv,.013,.987))*.125;
   vec4 image=texture2D(atlasMap,mix(wide,salon,step(32.,index)),-.31);
   if(index==22.)image.a*=1.-smoothstep(.508,.544,coord.y);
   return image;
 }
 float uFit(float x,float w,float height){
   float repeatCount=max(1.,floor(w/(min(height,3.26)*2.08)+.48));
   return (fract(x*repeatCount/w)-.5)*clamp(w/5.69,.59,1.)+.5;
 }
 // Street-facing shop illusions only. The visitor and attendant figures
 // are in shop space, behind the display, never on a portal or the street.
 vec3 people(vec3 shade,vec2 p,vec2 r,vec2 size,float t,float range,float id,float motif,float s,float mid){
   float variant=fract(45.19*s+.137*id);
   bool sit=motif==3.||motif==4.;
   bool aisle=motif==6.||motif==7.||motif==8.||id>=21.;
   float z=mid+(sit?.055:aisle?.287:.403);
   if(size.x<2.23||variant<.13||motif==11.||t<z-.43)return shade;
   vec2 point=p+r*z;
   float h=1.81+.148*fract(27.51*s);
   float lateral=fract(31.3*s+.115*id+.17*floor(size.x));
   float side=step(.5,lateral);
   float x=size.x*mix(.281,.719,lateral);
   float portrait=floor(4.*fract(29.67*s+id*.297));
   if(sit){
     float repeats=max(1.,floor(size.x/(min(size.y,3.26)*2.08)+.48));
     float scale=size.x/repeats;
     float center=scale*(floor(repeats*lateral)+.5);
     float fit=scale/clamp(size.x/5.69,.59,1.);
     if(variant>.399)side=step(center,point.x);
     x=center+mix(-.097,.097,side)*fit;
     h=min(size.y,3.21)*.539;
     portrait=6.+abs(side-step(.5,fract(s*13.53)));
   }else if(aisle){
     portrait=4.+abs(step(.53,fract(s*19.5+.281*id))-float(id==8.));
     x=size.x*(id>=21.?mix(.26,.71,lateral):mix(.437,.563,lateral));
   }else if(id==10.){
     if(variant<.52)return shade;
     portrait=4.+side;
     x=size.x*(.481+.114*lateral);
     h*=.845;
   }else if(id>=19.){
     x=size.x*mix(.362,.65,side);
   }
   float fade=1.-smoothstep(13.,21.,range);
   if(point.y<.32&&r.y<.0){
     vec2 floorHit=p+t*r;
     vec2 delta=vec2(floorHit.x-x,t-z);
     shade*=1.-.57*glow(delta*vec2(5.8,9.))*fade*(1.-smoothstep(.29,.43,abs(delta.y)));
   }
   if(t<=z)return shade;
   vec2 q=(point-vec2(x,0.))/vec2(h*.559,h)+vec2(.5,0.);
   if(any(greaterThan(abs(q-.5),vec2(.5))))return shade;
   q.x=mix(q.x,1.-q.x,side);
   #ifndef ROOM_ECO
   // A slight shift of weight and an occasional glance down to the worktop.
   float phase=shopSeconds*(.97+.46*variant)+s*177.;
   q.x+=.019*sin(phase)*smoothstep(.35,.91,q.y);
   q.y+=.019*smoothstep(.62,.98,sin(phase*1.54))*smoothstep(sit?.54:.71,.92,q.y);
   #endif
   vec2 tc=(vec2(1024.+64.*portrait,656.)+vec2(1.5)+clamp(q,.0,1.)*vec2(61.,109.))/2048.;
   vec4 figure=texture2D(atlasMap,tc,-.18);
   float a=figure.a*smoothstep(.0,.05,t-z)*fade;
   // Small garment variation, confined to the jacket on the near shoulder.
   float sleeve=smoothstep(.48,.53,q.y)*(1.-smoothstep(.712,.792,q.y));
   if(portrait<6.)figure.rgb=mix(figure.rgb,figure.bgr,sleeve*step(.51,fract(s*12.24))*(1.-smoothstep(.39,.49,q.x)));
   vec3 hue=mix(vec3(.84,.96,1.14),vec3(1.18,.93,.78),lateral);
   return mix(shade,figure.rgb*hue*(.64+.64*q.y),a);
 }
 vec3 layered(vec3 room,float index,float z,float limit,vec2 origin,vec2 ray,vec2 size,float reverse,float access){
   vec2 p=origin+ray*z;
   float u=uFit(p.x,size.x,size.y);
   if(access>0.){
     float gap=min(1.13,.46*size.x);
     float w=max(.08,size.x-gap);
     u=(p.x-(access==1.?gap:0.))/w;
     if(w>8.6&&u>0.&&u<1.)u=fract(u*floor(w/6.7+.5));
   }
   // Preserve counter and furniture height in tall retail bays.
   float midHeight=min(size.y,3.21);
   vec2 coord=vec2(u,min(p.y/midHeight,.989));
   coord.x=mix(coord.x,1.-coord.x,reverse);
   vec4 surface=sampleRoom(index,coord);
   // Exclude the repacked, previously transparent top of these three
   // sprites. Stop before the guard pixels so no mip edge crosses the glass.
   if(index>=18.&&index<=20.)surface.a*=1.-smoothstep(.719,.745,coord.y);
   float mask=smoothstep(.0,.028,limit-z)*step(.0,u)*step(u,1.);
   float light=.73+.27*smoothstep(.0,.21,min(coord.x,1.-coord.x));
   return mix(room,surface.rgb*light*1.26,surface.a*mask);
 }
 // Street-level homes reuse the retail atlas for a shaded inner wall and
 // a nearer plant or table. Soft furnishings sit a handbreadth behind glass.
 // Painted and varnished doors. Rail and stile dimensions stay in metres.
 // Code 17 is a leaf, 18 is the separately inset transom above it.
 vec3 entrySurface(vec2 st,vec2 size,vec2 ray,float data,float pos,float cosine,bool light){
   float form=mod(data,8.),tone=mod(floor(data/8.),8.);
   bool pair=mod(floor(data/64.),2.)>.5;
   float age=floor(mod(data,1024.)/128.);
   vec2 p=st;
   if(pair&&!light)size.x*=.5;
   p.x=mod(p.x,size.x);
   vec2 edge=min(p,size-p);
   vec2 px=max(fwidth(st),vec2(.001));
   vec3 timber=tone==0.?vec3(.023,.040,.034):tone==1.?vec3(.103,.048,.028):
     tone==2.?vec3(.031,.031,.032):tone==3.?vec3(.045,.069,.075):
     tone==4.?vec3(.119,.029,.024):tone==5.?vec3(.178,.070,.028):
     tone==6.?vec3(.027,.061,.044):vec3(.057,.041,.033);
   if(form>=5.)timber=mix(vec3(.034,.042,.047),vec3(.161,.17,.175),age*.128);
   float grain=hash(floor(st*vec2(245.,3.)));
   float pore=hash(floor(st*311.));
   timber*=.82+.23*grain+.163*pore;
   float stile=form>=5.?.063:.089;
   float border=min(edge.x-stile,min(edge.y-.109,p.y-.138));
   float base=form==0.?size.y*.38:form>=5.?.182:form==1.?.61:.76;
   float sep=p.y-base;
   bool glazed=light||(form!=0.&&form!=3.&&sep>0.);
   if(!light){
     border=min(border,abs(sep)-.043);
     if((!pair&&!glazed)||form==0.)border=min(border,abs(p.x-.5*size.x)-.038);
     if(form==0.)border=min(border,abs(p.y-size.y*.768)-.04);
   }else border=min(edge.x,edge.y)-.04;
   float fw=max(px.x,px.y);
   float bevel=smoothstep(-fw,.012+fw,border);
   float panel=smoothstep(.028-fw,.042+fw,border);
   float rim=smoothstep(.004,.014+fw,border)-smoothstep(.019,.025+fw,border);
   vec3 color=timber*(1.-.639*bevel+.47*panel+1.17*rim);
   if(glazed){
     vec2 opposite=vec2(pos,st.y+1.2)+ray*17.;
     vec2 tile=vec2(.5*clamp(fract(-opposite.x/65.),.005,.995),.125*clamp(.104+opposite.y/25.5,.016,.98));
     vec3 street=texture2D(atlasMap,tile).rgb;
     vec3 glass=vec3(.017,.023,.021)+street*(.091+.331*pow(1.-cosine,3.));
     glass+=vec3(.104,.069,.024)*glow(vec2((p.x-size.x*.5)*21.,(p.y-size.y*.81)*18.));
     vec2 q=st+ray*.024;
     float bars=0.;
     if(light&&form==0.){
       vec2 a=vec2(q.x-.5*size.x,q.y*1.22);
       float spoke=abs(sin(8.*atan(a.y,a.x)))*length(a);
       bars=1.-smoothstep(.029,.045+fw*8.,spoke);
     }else if(form==2.||form==3.||light&&form<5.){
       vec2 cells=vec2(q.x*.89+q.y*.46,q.x*.89-q.y*.46)*5.;
       vec2 d=abs(fract(cells)-.5);
       bars=1.-smoothstep(.016,.043+fw*4.,min(d.x,d.y));
     }else if(form==4.||form==1.){
       float gx=abs(fract(q.x/size.x*6.+.5)-.5);
       float gy=abs(fract(q.y/.39)-.5);
       bars=1.-smoothstep(.023,.044+fw*4.,min(gx,gy));
     }
     glass=mix(glass,timber*.48,bars*(1.-smoothstep(.017,.073,fw)));
     color=mix(color,glass,smoothstep(.013-fw,.022+fw,border));
   }
   return color*(.84+.146*p.y/size.y);
 }
 vec3 apartment(vec2 st,vec2 ray,vec2 size,float s,float pane){
   float style=floor(s*8.);
   float variant=fract(8.*s);
   float leaf=fract(.217+variant*.734+pane*.557);
   vec2 front=st+ray*.103;
   vec2 uv=front/size;
   vec2 edge=min(front,size-front);
   vec2 px=max(fwidth(front),vec2(.0005));
   float inset=min(edge.x,edge.y);
   float trim=smoothstep(-.004,.012,inset);
   vec3 wall=vec3(.051,.045,.041)*(.6+.63*clamp(uv.y,0.,1.));
   if(trim<.001)return wall;
   // No open sightlines outside the room. Corners and the ceiling stay dim.
   vec2 rear=vec2(.354+.292*leaf,.52)+(st-.5*size+ray*(1.69+.7*variant))/vec2(4.8,3.44);
   float hit=smoothstep(-.08,.17,min(.5-abs(rear.x-.5),.5-abs(rear.y-.5)));
   vec3 back=variant<.375?vec3(.047,.042,.036)*(1.-.6*step(.773,rear.y)):
             sampleRoom(10.,rear).rgb*(.073+.072*variant);
   vec3 shade=mix(vec3(.016,.014,.013),back,hit);
   #ifndef ROOM_ECO
   vec2 pos=st+ray*(.41+.23*variant);
   vec2 art=vec2(.5+(pos.x-.5*size.x)/3.38,(pos.y+.092)/1.97);
   if(leaf<.5)art.x=1.-art.x;
   float plant=step(.561,leaf);
   art.x+=(.153+.085*variant)*plant;
   vec4 item=sampleRoom(mix(22.,25.,plant),art);
   float border=min(.5-abs(art.x-.5),.5-abs(art.y-.5));
   shade=mix(shade,item.rgb*.317,item.a*smoothstep(.0,.121,border)*step(.272,leaf)*step(.18,variant));
   #endif
   vec3 ivory=mix(vec3(.291,.267,.222),vec3(.219,.24,.251),variant);
   if(style<3.){
     // Venetian blinds with independent pulls and cords. Fade unresolved
     // slats to their average before the camera reaches the upper LOD.
     float bottom=style==0.?-.03:size.y*(.118+.584*leaf);
     float y=front.y-bottom;
     float pitch=.035+.023*variant;
     float slat=fract(y/pitch);
     float detail=1.-smoothstep(.25,.94,px.y/pitch);
     float reveal=(1.-smoothstep(.053,.169,slat))*detail;
     float light=.77+detail*(.26-.46*slat-.38*reveal);
     float cord=1.-smoothstep(.0015,.004+px.x,abs(edge.x-.126));
     vec3 timber=style==2.?mix(vec3(.094,.061,.038),ivory,variant):ivory;
     vec3 screen=timber*light*(1.-.39*cord);
     screen=mix(screen,shade,.285*reveal);
     screen*=1.-.56*(1.-smoothstep(.016,.024+px.y,y));
     shade=mix(shade,screen,smoothstep(-px.y,px.y,y));
   }else if(style<6.){
     // Ripple-fold drapes, sometimes tied back, with a narrow sewn hem.
     float height=uv.y-.357;
     float halfWidth=style==3.?.492:style==4.?.304:.162;
     float reach=halfWidth+abs(height)*height*.215+.057*(leaf-.5);
     reach+=.041*sign(.5-uv.x)*(variant-.53);
     float pull=(reach+abs(.5-uv.x)-.5)*size.x;
     float seam=front.x+sin(height*4.+variant*3.)*.026;
     float freq=39.+variant*19.;
     float phase=seam*freq+.61*sin(12.1*seam+.41*uv.y);
     float weave=(.66+.24*cos(phase)+.086*cos(2.*phase+.499)+.064*sin(.41*phase))*
                  (1.-.29*(1.-smoothstep(.007,.016,pull)));
     vec3 linen=variant<.375?vec3(.204,.118,.082):ivory*1.14;
     float sheer=style==3.?.75:.947;
     shade=mix(shade,linen*weave,sheer*smoothstep(-px.x,px.x,pull));
   }else if(style==6.){
     float hem=front.y-(.27+.54*leaf)*size.y;
     vec3 shadeCloth=ivory*(.56+.18*uv.y)*(.47+.53*smoothstep(.012,.028,hem));
     shade=mix(shade,shadeCloth,smoothstep(-px.y,px.y,hem));
   }
   shade*=.58+.42*smoothstep(.0,.16,inset);
   return mix(wall,shade,trim);
 }
 #ifndef ROOM_ECO
 // The view ray hits the plinth, narrow side or polished top independently
 // of the merchandise in the recessed case. Distances are metres from glass.
 vec3 counter(vec3 room,vec2 p,vec2 r,float t,float width,float access,float id,float s,float pattern){
   float side=access==1.?1.:access==2.?0.:step(.48,pattern);
   float span=min(1.57+.78*fract(s*11.41),access>0.?width-1.97:width*.5-.986);
   if(span<.98)return room;
   float x=mix(.128,width-.128-span,side);
   float h=.783+.137*fract(6.872*s);
   float depth=.124+.121*pattern;
   float height=min(.738,span*.357);
   // Front alpha art is inset so the outer lip and merchandise move apart
   // under parallax. Reject hits outside the four physical room walls.
   float z=depth+.09;
   vec2 st=(p+r*z-vec2(x,h))/vec2(span,height);
   vec2 ord=(step(vec2(0.),r)*2.-1.)/max(abs(r),vec2(.00001));
   vec2 a=(vec2(x,.0)-p)*ord;
   vec2 b=(vec2(x+span,h)-p)*ord;
   vec2 nearT=min(a,b),farT=max(a,b);
   float front=max(depth,max(nearT.x,nearT.y));
   float last=min(min(t,depth+.428),min(farT.x,farT.y));
   vec3 shade=room;
   if(front<last){
     vec2 uv=p+front*r-vec2(x,.0);
     float rim=h-uv.y;
     if(front==nearT.y){
       vec2 q=vec2(uv.x,front-depth);
       float d=min(min(q.x,span-q.x),min(q.y,.428-q.y));
       shade=vec3(.32,.258,.174)*(.53+.41*smoothstep(.04,.26,abs(q.y-.163)));
       shade+=vec3(.23,.185,.14)*(1.-smoothstep(.004,.018,d));
     }else{
       float u=front==depth?uv.x:front-depth;
       float joint=abs(fract(u*10.41)-.5);
       shade=mix(vec3(.126,.059,.031),vec3(.035,.048,.045),step(.59,s));
       shade*=.62+.38*smoothstep(.013,.066,joint);
       if(rim<.053)shade=vec3(.27,.237,.188)*(.57+.62*step(.034,rim));
       if(rim<.008)shade=vec3(.614,.49,.331);
       shade*=front==depth?1.:.54;
     }
   }
   if(z<min(t,front)&&min(st.x,st.y)>=.0&&max(st.x,st.y)<1.){
     float slot=id==1.?0.:id==2.?6.:id==5.?1.:id==6.?4.:id==7.?3.:id==8.?2.:
       id==0.?(s<.45?0.:7.):id==9.?7.:5.;
     vec2 tc=vec2(slot*256.+3.+250.*st.x,427.+82.*st.y)/2048.;
     vec4 stock=texture2D(atlasMap,tc,-.31);
     shade=mix(shade,stock.rgb*(.96+.39*st.y),stock.a);
     if(slot==.0||slot==6.){
       float glint=1.-smoothstep(.0,.09,abs(st.x-.21-.17*st.y));
       shade+=vec3(.104,.105,.106)*glint;
     }
   }
   return shade;
 }
 #endif

 // An 8 x 1 strip lives over the two grocery cabinets, and four more
 // displays use the vacant space above the garment rail. Draw at the
 // actual fixture depth so a grazing view can see both ends of its plinth.
 vec4 goods(float tile,vec2 p){
   vec2 origin=tile<8.?vec2(1024.+tile*128.,960.):vec2((tile-8.)*128.,704.);
   return texture2D(atlasMap,(origin+vec2(2.4)+clamp(p,.0,1.)*vec2(123.2,59.2))/2048.,-.27);
 }
 vec3 caseFront(vec3 shade,vec2 p,vec2 r,float limit,float width,float access,float tile,float s){
   float side=access==1.?1.:access==2.?0.:step(.5,fract(s*7.574));
   float clear=access>.5?width-1.23:width*.5-.76;
   if(clear<.482)return shade;
   float span=min(clear-.087,1.978+.481*fract(17.14*s));
   float left=mix(.083,width-.083-span,side)+(.5-side)*(clear-span)*.685;
   float z=.214+.385*fract(7.089*s);
   float h=(tile==1.||tile==9.||tile==10.)?.316:tile==2.?.526:tile==6.?.428:.66+.113*s;
   float tall=min(1.24,span*.527);
   vec2 hit=p+z*r;
   float x=hit.x-left;
   if(limit<z)return shade;
   // At oblique angles, use the side or the top of the same display deck.
   #ifndef ROOM_ECO
   vec2 inv=1./(r+mix(vec2(-.00001),vec2(.00001),step(.0,r)));
   vec2 a=(vec2(left,.0)-p)*inv,b=(vec2(left+span,h)-p)*inv;
   vec2 first=min(a,b),last=max(a,b);
   float t=max(z,max(first.x,first.y));
   if(t<min(min(last.x,last.y),min(z+.516,limit))){
      vec2 v=p+r*t;
      vec3 wood=mix(vec3(.152,.067,.032),vec3(.048,.061,.067),step(.574,s));
      if(tile==7.||tile==8.||tile==10.)wood=vec3(.341,.294,.214);
      float trim=1.-smoothstep(.028,.049,h-v.y);
      float groove=abs(fract((v.x-left)*15.6)-.5);
      wood*=.56+.44*smoothstep(.01,.069,groove);
      shade=mix(wood,vec3(.42,.34,.227),trim)*(t==z?.83:t==first.x?.51:1.14);
      shade*=.53+.47*smoothstep(.0,.034,abs(h-.063-v.y));
   }
   #else
   if(x>.0&&x<span&&hit.y<h)shade=vec3(.096,.065,.043);
   #endif
   vec2 q=(p+r*(z+.09)-vec2(left,h-.017))/vec2(span,tall);
   if(limit>z+.09&&min(q.x,q.y)>.0&&max(q.x,q.y)<1.){
     q.x=mix(q.x,1.-q.x,step(.5,fract(s*4.3)+.21*side));
     vec4 display=goods(tile,q);
     vec3 light=mix(vec3(.658,.55,.429),vec3(1.14,1.06,.947),q.y);
     if(tile==2.&&s>.41)display.rgb=display.gbr;
     if(tile==5.||tile==9.)light*=.74;
     shade=mix(shade,display.rgb*light,display.a);
   }
   #ifndef ROOM_ECO
   // The glazed showcase has its own nearer rim and strip light. Let
   // paper and metal displays pick up glints without washing out the room.
   if(tile==3.||tile==7.||tile==8.||tile==11.){
      float y=hit.y-h;
      if(x>.0&&x<span&&y>.0&&y<tall+.052){
         float inset=min(tall+.052-y,min(x,span-x));
         float reflectance=1.-smoothstep(.014,.078,abs(x-.34*y-.45));
         shade+=vec3(.039,.051,.049)*(.32+reflectance);
         if(inset<.032)shade=inset>.017?vec3(.329,.283,.216):vec3(.058,.041,.033);
         if(inset>.032&&tall-y>-.023&&tall-y<.006)shade=vec3(1.52,1.173,.683);
      }
   }
   #endif
   return shade;
 }
 vec3 interior(vec2 p,vec2 r,vec2 size,float id,float s,float range,float access,float variant){
   bool office=id==33.;
   if(office)id=10.;
   float trade=id-21.;
   bool specialty=trade>=.0;
   if(specialty)id=10.;
   float reverse=step(.5,s);
   // Keep theme and lighting stable across every panel and transom of a unit.
   float pattern=fract(s*23.43);
   float rgb=fract(s*6.163+variant*.284);
   float backImage=id;
   float middleImage=id;
   float front=1.;
   if(id>=19.){
     backImage=32.;
     middleImage=id==19.?21.:22.;
   }
   if(id<5.||id==9.){
     front=fract(s*7.131)>.46?0.:2.;
     if(id==3.){
       if(s<.31)backImage=5.;
       if(s>.81)backImage=10.;
       if(s>.57&&s<.86)middleImage=5.;
       if(s>.86)front=1.;
     }
     if(id==4.&&s>.73)middleImage=3.;
   }
   #ifndef ROOM_ECO
   bool stocked=id<12.&&size.x>3.96&&id!=3.&&id!=4.&&id!=10.&&
      (pattern>.23||id==1.||id==2.||id==11.);
   // Separate an espresso counter from the bakery's street-facing case.
   if(stocked&&id==1.&&pattern<.65)middleImage=0.;
   #endif
   if(id==6.)front=3.;
   if(id==5.&&s>.41)front=0.;
   if(id==0.&&pattern<.28)middleImage=1.;
   if(id==1.&&pattern<.23)middleImage=0.;
   if(id==3.&&pattern>.87)front=1.;
   if(id==5.&&pattern<.38)middleImage=3.;
   if(id==10.&&pattern<.26&&!specialty&&!office)backImage=3.;
   // A deli has a hot line and a refrigerator wall. Keep the fruit
   // banks for the produce markets and the bread case for a bakery.
   bool deli=id==6.&&variant>.5;
   if(deli){
     backImage=variant==2.?9.:6.;
     middleImage=variant==2.?6.:variant==3.||s<.19?0.:9.;
     front=variant==3.?1.:2.;
   }
   if(id==3.){
     if(variant==1.){
       backImage=9.;middleImage=s>.62?0.:3.;front=2.;
     }else if(variant==2.){
       backImage=s>.31?5.:3.;middleImage=3.;front=s<.4?1.:0.;
     }else if(variant==3.){
       middleImage=s<.4?0.:3.;front=s<.53?0.:2.;
     }
   }
   if(id==0.&&variant==2.){backImage=9.;middleImage=9.;front=3.;}
   if(id==1.&&variant==1.){middleImage=0.;front=2.;}
   if(id==8.&&variant==1.)middleImage=s>.44?10.:8.;
   if(id==9.&&variant==2.&&s<.54)middleImage=3.;
   float d=clamp(size.x*.64+size.y*.41,3.4,6.6)*(.86+s*.29);
   float middleZ=d*(.396+.176*pattern),frontZ=min(middleZ-.417,.68+.56*s);
   vec2 walls=abs((step(vec2(0.),r)*size-p)/max(abs(r),vec2(.00001)));
   float t=min(d,min(walls.x,walls.y));
   vec2 pos=p+t*r;
   float level=pos.y/size.y;
   float u=uFit(pos.x,size.x,size.y);
   bool sideWall=walls.x<walls.y;
   float artHeight=min(size.y,3.42);
   vec2 panel=vec2(u,min(pos.y/artHeight,.988));
   bool back=t>=d-.0001;
   if(!back&&sideWall)panel.x=mix(t/d,1.-t/d,step(.0,r.x));
   if(!back&&sideWall&&id<5.)backImage=(s>.64||id==3.)?5.:10.;
   if(deli&&!back&&sideWall)backImage=6.;
   // The refrigerated and pharmacy units are four separate cabinets.
   // Vary their order without ever reversing their printed headers.
   if(backImage==6.||backImage==7.)panel.x=fract(panel.x+.25*floor(rgb*4.));
   if(backImage==3.||backImage==5.||backImage==10.)panel.x=mix(panel.x,1.-panel.x,reverse);
   vec3 shade;
   if(specialty&&trade!=3.&&trade!=6.&&trade!=10.){
      // Wall coordinates, not window coordinates. Save the framed-art
      // sampler in service shops, mills and appliance rooms.
      float along=back?pos.x:t;
      vec3 finish=(trade==1.||trade==5.||trade==9.)?vec3(.217,.234,.245):
        mix(vec3(.266,.186,.118),vec3(.051,.096,.104),step(.49,rgb));
      vec2 p=vec2(along*(.78+pattern*.42),pos.y);
      float batten=abs(fract(p.x)-.5);
      float trim=abs(p.y-2.14);
      float bounce=glow(vec2((fract(p.x*.5)-.5)*5.,(p.y-2.16)*2.));
      shade=finish*(.42+.59*level)*(.64+.36*smoothstep(.0,.033,batten));
      shade+=vec3(.238,.169,.091)*bounce;
      shade*=.48+.52*smoothstep(.0,.047,trim);
   }else{
      // Break up repeated runs of the same trade in a long frontage.
      // Vary horizontal framing inside the back wall's own UV space,
      // never crossing into another tile or a neighbouring room.
      if(backImage<12.){
         float framing=.274*fract(s*13.3+backImage*.91);
         panel.x=panel.x*(1.-framing)+framing*fract(s*71.91+.25);
      }
      shade=sampleRoom(backImage,panel).rgb;
      if(backImage<12.){
         float top=smoothstep(.817,1.04,level);
         float base=1.-smoothstep(-.025,.127,level);
         shade*=(1.-.43*top)*(1.-.721*base);
      }
   }
   if(specialty&&back&&range<49.&&trade!=3.&&trade!=5.&&trade!=6.&&trade!=10.){
      // An offset second row of stock against the far wall. Keep the
      // center clear for the desk in galleries and service businesses.
      float n=clamp(floor(size.x/(2.291+rgb*.512)+.5),1.,5.);
      vec2 q=vec2(pos.x*n/size.x,pos.y/(1.51+.32*rgb));
      float lane=floor(q.x);
      bool skip=(trade>=5.||trade==2.)&&lane==floor(n*.5);
      if(!skip&&q.y<1.42){
        float shelf=(trade==0.||trade==4.||trade==11.)?11.:trade;
        q.x=fract(q.x);
        q.x=mix(q.x,1.-q.x,mod(lane,2.));
        q.y-=trade==1.||trade==9.?.0:trade==2.?.33:.16;
        vec4 stock=goods(shelf,q);
        stock.rgb=mix(stock.rgb,stock.bgr,.28+.44*fract(lane*.651+s));
        float fit=smoothstep(.0,.035,min(q.x,1.-q.x))*step(q.y,1.);
        vec3 shelfFace=stock.rgb*(.41+.35*q.y);
        if(q.y<.026){
           shelfFace=q.y>.002?vec3(.216,.16,.095):vec3(.062,.034,.02);
           stock.a=1.;
        }
        shade=mix(shade,shelfFace,stock.a*fit*(1.-smoothstep(37.,49.,range)));
      }
   }
   float center=1.-abs(2.*t/d-1.);
   if(back){
     shade*=.67+.33*smoothstep(.0,.52,min(pos.x,size.x-pos.x));
   }else if(sideWall){
     // Display rails on side walls pick up a softer pool of ceiling light.
     vec3 wall=vec3(.143,.097,.058)*(.54+.58*level);
     wall*=.79+.21*hash(vec2(floor(t/.58),id));
     wall+=vec3(.217,.133,.052)*glow(vec2((fract(t*.52)-.5)*3.7,(level-.77)*6.));
     float dense=step(4.5,id)*(1.-step(9.5,id))+step(19.,id);
     shade=mix(wall,shade,mix(.33,.92,dense))*(.57+.39*center);
     if(level<.058)shade*=.28;
     #ifndef ROOM_ECO
     // Chair rails, low tiled dados and a cornice in the actual hit plane.
     if(dense<.5&&range<38.){
       float course=pos.y-(.842+.414*pattern);
       float depthTrim=smoothstep(.046,.082,abs(course));
       float batten=abs(fract(t*(1.66+rgb*.54))-.5);
       vec3 wainscot=mix(vec3(.074,.032,.014),vec3(.016,.055,.048),step(.57,rgb));
       wainscot*=.37+.63*smoothstep(.011,.046,batten);
       vec3 plinth=mix(wainscot,shade*1.69,.24);
       vec3 finish=mix(plinth,shade,smoothstep(-.09,.02,course));
       finish*=.52+.48*depthTrim;
       finish+=vec3(.229,.136,.052)*(1.-smoothstep(.009,.032,abs(course-.041)));
       shade=mix(finish,shade,smoothstep(28.,38.,range));
     }
     #endif
   }else{
     vec2 floorP=vec2(pos.x,t);
     if(r.y>0.){
       vec2 cell=fract(floorP/vec2(1.49+pattern*.52,1.47+rgb*.56))-.5;
       bool strip=id==6.||id==7.||id==9.||id>=19.||pattern<.21;
       vec2 lens=strip?vec2(cell.x,max(.0,abs(cell.y)-.266)):cell;
       float spot=glow(lens*7.3);
       shade=vec3(.046,.035,.023)+(strip?vec3(.202,.191,.162):vec3(.23,.125,.048))*spot;
       shade+=(strip?vec3(1.32,1.29,1.18):vec3(2.8,2.32,1.61))*(1.-smoothstep(.025,.065,length(lens)));
       if(pattern>.58)shade*=.22+.78*smoothstep(.014,.052,.5-abs(cell.x));
     }else{
       vec2 unit=floorP/vec2(.214,1.43);
       unit.y+=hash(vec2(floor(unit.x),s));
       vec2 border=abs(fract(unit+.5)-.5);
       float dark=.7+.3*smoothstep(.0,.035,min(border.x,border.y*4.));
       shade=mix(vec3(.105,.062,.036),vec3(.164,.093,.062),hash(floor(unit)))*dark;
       #ifndef ROOM_ECO
       if((pattern>.62||id==7.)&&range<38.){
          vec2 stone=floorP/(.339+.263*s);
          vec2 seams=abs(fract(stone+.5)-.5);
          float joint=.50+.50*smoothstep(.008,.049,min(seams.x,seams.y));
          float checker=mod(dot(floor(stone),vec2(1.)),2.);
          vec3 tile=vec3(.24,.198,.165)*joint*mix(.31,1.,max(step(.77,pattern),checker));
          shade=mix(tile,shade,smoothstep(27.,38.,range));
       }
       #endif
       float atMid=glow(vec2((t-middleZ)*2.87,.0));
       float foreground=1.-smoothstep(.089,.21,abs(abs(u-.5)-.292));
       float atFront=foreground*glow(vec2((t-frontZ)*2.63,.0));
       float perimeter=smoothstep(.0,.71,min(min(pos.x,size.x-pos.x),d-t));
       shade*=(.44+.56*perimeter)*(1.-.71*atMid)*(1.-.79*atFront);
       shade+=vec3(.074,.047,.032)*glow(vec2((fract(pos.x*.48)-.5)*5.,t-.61))*(1.-atFront);
       shade+=vec3(.053,.057,.068)*glow(vec2((u-.5)*5.,(t-1.25)*1.7));
     }
     shade*=.74+.26*center;
   }
   if((back||sideWall)&&pos.y>artHeight){
     float batten=fract((back?pos.x:t)*.667);
     vec3 cornice=vec3(.072,.051,.038)*(.64+.27*level);
     cornice*=.61+.39*smoothstep(.0,.036,min(batten,1.-batten));
     float cap=pos.y-artHeight;
     cornice+=vec3(.41,.27,.11)*glow(vec2((batten-.5)*6.,cap*3.1));
     shade=mix(shade,cornice,smoothstep(.0,.16,cap));
     if(cap<.089)shade*=.44;
   }
   shade*=.61+.39*smoothstep(0.,.54,t);
   // Independent mid-store counter and foreground furniture. All surfaces
   // share the opening and clip at the nearer wall, ceiling or tiled floor.
   if(office){
      // Different depths for the far wall, worktops and dropped blinds.
      // Windows above an entrance should not repeat the shop below it.
      shade*=mix(vec3(.46,.49,.55),vec3(.63,.52,.39),rgb);
      vec2 pane=p+r*.213;
      float sash=floor(pane.x/1.67);
      float drop=fract(pattern+sash*.317);
      float hem=pane.y-size.y*(.13+.98*drop);
      float pitch=.052;
      vec2 px=max(fwidth(pane),vec2(.001));
      float slats=(.5-abs(fract(hem/pitch)-.5))*(1.-smoothstep(.01,.047,px.y));
      float cover=step(.21,rgb)*smoothstep(-px.y,px.y,hem);
      vec3 cloth=mix(vec3(.144,.149,.153),vec3(.231,.203,.157),pattern)*(.81+.52*slats);
      cloth*=.61+.39*smoothstep(.0,.058,hem);
      #ifndef ROOM_ECO
      if(range<42.&&t>1.67){
         vec2 q=p+r*1.67;
         float u=fract(q.x*.497+pattern),x=abs(u-.5);
         if(q.y<.784&&x<.443)shade*=mix(.29,.73,step(.107,q.y));
         if(abs(q.y-.792)<.042&&x<.47)shade=vec3(.136,.093,.056);
         if(abs(q.y-.982)<.187&&x<.015)shade=vec3(.029);
         if(abs(q.y-1.172)<.208&&x<.165)shade=vec3(.024,.027,.032);
      }
      #endif
      shade=mix(shade,cloth,cover*.87);
   }else if(range<61.){
     // Labels on pharmacy and grocery shelving read left to right.
     bool desk=!specialty||trade==3.||trade==5.||trade==9.||trade>=6.&&pattern>.62;
     if(range<21.&&(!specialty||!desk))shade=people(shade,p,r,size,t,range,specialty?trade+21.:id,middleImage,s,middleZ);
     vec3 mid=desk?layered(shade,middleImage+12.,middleZ,t,p,r,size,id==6.||id==7.?0.:reverse,.0):shade;
     shade=mix(mid,shade,smoothstep(51.,61.,range));
     if(range<38.){
       bool furnished=id<7.&&(!deli||s>.72)||id==11.||id==9.||id==10.||id==8.&&s>.64;
       #ifndef ROOM_ECO
       vec3 floorRoom=shade;
       #endif
       if(specialty){
         vec3 display=caseFront(shade,p,r,t,size.x,access,trade,s);
         shade=mix(display,shade,smoothstep(31.,38.,range));
       }else if(furnished){
         vec3 nearest=layered(shade,24.+front,frontZ,t,p,r,size,id==6.?0.:reverse,access);
         shade=mix(nearest,shade,smoothstep(31.,38.,range));
       }
       #ifndef ROOM_ECO
       if(stocked&&range<26.){
         // Retain the opposite seating group and pendants. Measure the mask
         // at their actual depth to avoid cutting into them on a raking view.
         float side=access==1.?1.:access==2.?-1.:step(.48,pattern)*2.-1.;
         vec2 q=p+r*frontZ;
         float axis=size.x*.5+(access==1.?.565:access==2.?-.565:.0);
         float old=smoothstep(-.24,.24,(q.x-axis)*side)*(1.-smoothstep(1.46,1.81,q.y));
         float goodsCase=deli?(variant==3.?1.:9.):id==0.&&variant==2.?6.:id;
         vec3 detailed=counter(mix(shade,floorRoom,old),p,r,t,size.x,access,goodsCase,s,pattern);
         shade=mix(detailed,shade,smoothstep(18.,26.,range));
       }else if((id==3.||id==4.||id==5.)&&s>.46&&range<22.){
         // Narrow pleated cafe curtain, hung on a warm metal rod over the
         // sill. Leave the transom and the entire entrance clear.
         vec2 q=p+r*.086;
         float course=q.y-(1.17+.208*pattern);
         float gate=access==1.?q.x-1.189:access==2.?size.x-1.189-q.x:abs(q.x-size.x*.5)-.719;
         if(course<.042&&gate>.0&&t>.086){
           float hem=.5-.5*cos((q.x+.0021*sin(15.*q.y))*61.);
           vec3 linen=mix(vec3(.254,.154,.091),vec3(.536,.424,.296),pattern);
           linen*=.334+.72*hem;
           linen*=.72+.28*smoothstep(.0,.057,abs(course+.047));
           vec3 fabric=course>-.01?vec3(.334,.192,.072):mix(shade,linen,.68);
           shade=mix(fabric,shade,max(smoothstep(.021,.042,course),smoothstep(15.,22.,range)));
         }
       }
       #endif
     }
   }
   float cool=id==7.||id==10.||id==20.?1.:0.;
   shade*=mix(vec3(1.14,1.01,.86),vec3(.92,1.07,1.18),cool);
   float brightness=.806+.436*fract(s*4.843);
   float temp=fract(s*11.72)-.5;
   return shade*brightness*vec3(1.+.29*temp,1.,1.-.48*temp);
 }
 void main(){
   #include <logdepthbuf_fragment>
   vec3 V=cameraPosition-vWorld;
   float range=length(V);
   V/=max(range,.001);
   vec3 n=normalize(vOutside);
   vec3 tangent=vec3(n.z,0.,-n.x);
   float cosine=clamp(dot(V,n),.02,1.);
   vec2 ray=-vec2(dot(V,tangent),V.y)/cosine;
   float data=floor(dimensions.z+.5);
   float variant=floor((dimensions.z-data)*8.+.5);
   float id=floor(data/1024.);
   float s=floor(mod(data,1024.)*.125)/128.;
   float access=floor(mod(data,8.)*.5);
   vec2 extent=max(dimensions.xy,vec2(.06));
   vec2 st=aperture;
   vec2 edge=min(st,extent-st);
   vec2 pixel=fwidth(st);
   vec3 shade;
   if(id==17.||id==18.)shade=entrySurface(st,extent,ray,data,dot(vWorld,tangent),cosine,id>17.5);
   else if(id==16.)shade=apartment(st,ray,extent,s,mod(data,2.));
   else if(id>=12.&&id<16.){
     vec2 slot=vec2(8.+mod(id,2.),1.-floor((id-12.)*.5));
     vec2 coord=st/extent;
     if(id==13.)coord+=ray*.048;
     shade=texture2D(atlasMap,(slot+clamp(coord,.017,.983))*.0625).rgb;
     shade*=.59+.32*coord.y;
   }else{
     vec2 p=st+ray*.031*mod(data,2.);
     vec2 room=vec2(extent.x,max(2.58,extent.y+.117));
     p=clamp(p,vec2(0.),room);
     shade=interior(p,ray,room,id,s,range,access,variant);
   }
   #ifdef CITY_INTERIOR
     if(id==16.)shade=nxInterior(shade,st/extent,vec2(0.,1.),s*128.,0.,pixel/extent,.0);
     else if(id==33.)shade=nxInterior(shade,st/extent,vec2(0.,2.),s*128.,1.,pixel/extent,.0);
     else if(id==17.||id==18.||id==12.||id==14.||id==15.)shade=nxOutside(shade);
     else shade=nxDisplay(shade,s*128.,id==7.||id==10.||id==20.?1.:0.);
   #endif
   if((id<14.&&id!=12.)||id==16.||id>=19.){
     // A low-contrast, world-locked opposite elevation with strip windows,
     // street trees and reflected cars. Tangent and incidence follow the pane.
     float pos=dot(vWorld,tangent);
     // Gentle curvature within each metre and a half of plate glass.
     // The interior parallax must remain independent of this deflection.
     vec2 span=vec2(extent.x/max(1.,floor(extent.x/1.54+.5)),extent.y);
     vec2 bow=fract(st/span)-.5;
     vec2 slant=ray+bow*(1.-4.*bow.yx*bow.yx)*(.014+.019*s);
     vec2 mirror=vec2(pos,st.y+(id==16.?.7:0.))+slant*18.;
     float x=fract(-mirror.x/65.);
     float y=.104+mirror.y/25.5;
     vec3 reflection=texture2D(atlasMap,vec2(.5*clamp(x,.005,.995),.125*clamp(y,.016,.98))).rgb;
     reflection=mix(vec3(.257,.258,.251),reflection,smoothstep(-.021,.037,y));
     reflection=mix(reflection,vec3(.71,.847,1.12),smoothstep(.94,1.,y));
     #ifdef CITY_LOCAL_GLASS
     vec3 mirrorSky=mix(vec3(.96,1.12,1.31),vec3(.24,.44,.758),sqrt(max(.0,-V.y)));
     reflection=mirrorVista(vWorld,n,slant,reflection,mirrorSky,.793);
     #endif
     #ifdef CITY_INTERIOR
       reflection=nxOutside(reflection);
     #endif
     float dayWeight=1.;
     #ifdef CITY_INTERIOR
       dayWeight=1.-nxCycle.y;
     #endif
     // Cool sky reflections sit over dimmer shop walls. Let the warm
     // bulbs and the brightest stock retain their contrast against them.
     // Keep the original after-dark light balance and household windows.
     float shopDay=(id<12.||id>=19.&&id<33.)?dayWeight:0.;
     float coating=fract(s*17.345);
     float fresnel=(id==16.?.091:.122)+.59*pow(1.-cosine,3.);
     fresnel+=shopDay*(.017+.058*coating+.074*(1.-cosine));
     float light=smoothstep(.23,1.16,dot(shade,vec3(.247,.697,.056)));
     shade*=mix(1.,mix(.56+.14*coating,1.,light),shopDay);
     vec3 viewTint=vec3(.79,.875,.939);
     // Fine dust and wiping lines resolve only at arm's length. Fade
     // them to their mean to avoid sparkling when walking past glass.
     float deposit=.345;
     if(max(pixel.x,pixel.y)<.025){
       float dirt=hash(floor(vec2(pos,st.y)*217.))-.5;
       float streak=hash(vec2(floor(pos*46.),13.))-.5;
       deposit+=.56*dirt*(1.-smoothstep(.003,.013,max(pixel.x,pixel.y)))+
                .21*streak*(1.-smoothstep(.009,.025,pixel.x));
     }
     // The plate is set behind an outer rebate. Occlusion extends down
     // the window head and inwards along the jamb on each side. Distinguish
     // this broad shadow from the narrow rubber seal at the actual edge.
     float reveal=smoothstep(.012,.388,edge.x)*smoothstep(.028,.598,extent.y-st.y);
     reflection*=1.-shopDay*.411*(1.-reveal);
     shade*=1.-shopDay*.289*(1.-reveal);
     shade=mix(shade*viewTint,reflection,fresnel);
     vec3 wipe=vec3(.014,.017,.019)*deposit;
     wipe+=vec3(.033,.043,.051)*smoothstep(.58,1.,st.y/extent.y);
     #ifdef CITY_INTERIOR
       wipe=nxOutside(wipe);
     #endif
     shade+=wipe*(1.-shopDay*.628);
   }
   shade*=.45+.55*smoothstep(.0,.092,min(edge.x,edge.y));
   gl_FragColor=vec4(shade,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
 }`
// A synchronous district build can overtake the startup task after a
// browser yield. Both finish the same map, published only when complete.
const paintings=new WeakMap()
function begin(k){
  if(paintings.has(k))return paintings.get(k)
  // Decode in parallel with the procedural displays. They also provide
  // complete fallback rooms when a local image cannot be read.
  window.CityRetailWalls?.(k)
  let rows
  const map=k.tex(2048,2048,c=>{rows=atlas(c,k.rng(81424),!k.eco)})
  const paint={map,rows}
  paintings.set(k,paint)
  return paint
}
function finish(k,map){
  if(k.shared.shopDepth)return k.shared.shopDepth
  paintings.delete(k)
  const T=k.T
  if(map){
    map.anisotropy=2
    // Only the twelve distant walls, above and behind the independent
    // people, lamp, counter and merchandise layers. Preserve glass,
    // ceiling, lighting and per-bay parallax in the shader.
    const walls=window.CityRetailWalls?.(k)
    if(walls){
      const weights=[.974,.954,.981,.97,.974,.984,.98,.965,.966,.972,.958,.984]
      walls.print(map,weights.map((a,i)=>[i,(i%4)*512,(i>>2)*256,512,256,a,true]))
    }
  }
  const material=new T.ShaderMaterial({vertexColors:true,fog:true,defines:k.eco?{ROOM_ECO:1}:{},uniforms:{
    ...T.UniformsUtils.clone(T.UniformsLib.fog),atlasMap:{value:map},shopSeconds:k.time||{value:0}
  },vertexShader,fragmentShader})
  window.CityLocalGlass?.(k,material)
  k.night?.emission(material)
  material.userData.noShadow=true
  material.userData.encode=encode
  return k.shared.shopDepth=material
}
window.CityShopDepth=function(k){
  k.shared||={}
  if(k.shared.shopDepth)return k.shared.shopDepth
  if(typeof document==='undefined')return finish(k,null)
  const {map,rows}=begin(k)
  if(rows)while(!rows.next().done){}
  return finish(k,map)
}
// Reuse the live room material for district windows on a continuous
// street wall. The fallback remains available to standalone builders.
// A single scratch panel is enough because k.add copies its attributes.
const panels=new WeakMap()
// The medium-distance sign pages use the same trade as the close room.
// Garage shutters and closed premises do not have a rear wall tile.
window.CityShopDepth.wall=j=>category[j]<12?category[j]:10
window.CityShopDepth.bay=function(k,x,y,z,w,h,room,lo=0){
  const m=k.shared?.shopDepth
  if(!m?.userData?.encode||w<.025||h<.1)return false
  let out=panels.get(k)
  if(!out){
    const T=k.T,pane=new T.PlaneGeometry()
    pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
    out={pane,M:new T.Matrix4()}
    panels.set(k,out)
  }
  const {pane,M}=out
  m.userData.encode(pane,x,lo,h+lo,w,0,room)
  k.add(pane,m,M.makeScale(w,h,1).setPosition(x,y,z))
  return true
}
window.CityShopDepth.prepare=async function(k,pause){
  if(!pause||k.shared?.shopDepth||typeof document==='undefined')return window.CityShopDepth(k)
  k.shared||={}
  let start=performance.now(),yields=0
  const {map,rows}=begin(k)
  while(rows&&!rows.next().done){
    if(yields<9&&performance.now()-start>=7){
      yields++
      await pause()
      if(k.shared.shopDepth)return k.shared.shopDepth
      start=performance.now()
    }
  }
  return finish(k,map)
}
})()

