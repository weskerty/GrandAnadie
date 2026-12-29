'use strict'
// Macy's Herald Square. The Broadway windows and bronze-framed entrances
// are part of herald.js. Their actual jambs also set the passage widths,
// lobby slopes and thresholds here. The 34th Street facade is not level.
;(()=>{
 const L=window.Landmarks||={}
 const {abs,min,max,cos,sin,hypot,floor,ceil,round,atan2,sqrt,PI}=Math
 const tau=PI*2,half=PI*.5,both=[-1,1],reach=.174
 const clamp=(x,l=0,h=1)=>max(l,min(h,x))
 const square=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const eyeHeight=1.655
 const cache=new WeakMap()
 const main=.389,bal=3.818,shoes=7.437,top=12.461
 const X=-97.585,Z=-5.76,DX=7.923,DZ=7.754
 const upper=[-157.121,-29.615,-58.538,21.715]
 const saloon=[X-5*DX,Z]
 const grade=x=>L.herald.grade(x)
 const floorAt=x=>main+grade(x)
 const platforms=[
   [-154.358,-30.91,-62.382,-22.476],
   [-154.358,11.913,-103.804,22.534],
   [-91.369,11.913,-62.382,22.534]
 ]
 const stairs=[[-137.198,0],[-73.809,0],[-105.514,1],[-89.66,2]].map(([x,platform])=>{
   const t=platform?1:-1,length=6.788,tip=platforms[platform][platform?1:3]
   return {x,t,length,tip,z:tip-t*length,w:2.536,platform}
 })
 // In the central pair the north run descends towards Broadway. Both have
 // level comb approaches. s grows from the lower to the upper landing.
 const rise=shoes-main,bottom=-111.436,riser=12.246,start=1.417,end=start+riser,run=end+1.524
 const length=run/42,hSpeed=.836,width=1.119,guard=.336
 const flights=both.map(t=>({t,z:Z+t*2.701}))
 const slot=[3.644,end+.171]
 function heel(s){return main+rise*clamp((s-start)/riser)}
 const sq=(x,z,r)=>x*x+z*z<r*r
 function contains(p,x,z){
    let flag=false
    for(let i=0,j=p.length-1;i<p.length;j=i++){
       const [a,b]=p[i],[c,d]=p[j]
       if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)flag=!flag
    }
    return flag
 }
 function inRect(x,z,r,pad=0){
    return x>=r[0]+pad&&x<=r[2]-pad&&z>=r[1]+pad&&z<=r[3]-pad
 }
 const bridge=[platforms[1][2],17.664,platforms[2][0],platforms[1][3]]
 const connected=[bridge[0]-.81,bridge[1],bridge[2]+.81,bridge[3]]
 const inBal=(x,z,pad=0)=>inRect(x,z,connected,pad)||platforms.some(r=>inRect(x,z,r,pad))
 const stations=[],walls=[],grid=new Map(),posts=[]
 const key=(level,x,z)=>level*1024+x*16+z
 function solid(level,x,z,w,d,a=0,tag='fixture',r=reach){
    const size=hypot(w,d)*.5+r,c=cos(a),s=sin(a)
    const box={level,x,z,w:w*.5+r,d:d*.5+r,c,s,tag}
    walls.push(box)
    for(let i=floor((x-size)/8);i<=floor((x+size)/8);i++)for(let j=floor((z-size)/8);j<=floor((z+size)/8);j++){
       const n=key(level,i,j)
       const cell=grid.get(n)
       if(cell)cell.push(box)
       else grid.set(n,[box])
    }
 }
 function occupied(level,x,z,margin=0){
    const parts=grid.get(key(level,floor(x/8),floor(z/8)))
    if(!parts)return false
    for(const o of parts){
       const dx=x-o.x,dz=z-o.z
       if(abs(dx*o.c-dz*o.s)<o.w+margin&&abs(dx*o.s+dz*o.c)<o.d+margin)return true
    }
    return false
 }
 function station(level,kind,x,z,w,d,style=0,a=0,open=false){
    const o={level,kind,x,z,w,d,style,a,id:stations.length}
    stations.push(o)
    if(!open)solid(level,x,z,w,d,a,kind)
    return o
 }
 function steps(k,...actions){if(k.phases)k.phases(...actions);else for(let fn of actions)fn()}
 function threshold(g,u,v){
    const x=g.x+g.c*u+g.s*v
    const lower=grade(x)+(g.wall===0?.069:.037)
    if(g.id==='Memorial')return v< -1.624?main:v< -1.118?.275:v< -.612?.16:lower
    const t=clamp((-v-.261)/4.355)
    return lower+(floorAt(x)-lower)*t
 }
 function lobby(x,z){
    for(const g of L.herald.gates){
       const i=x-g.x,j=z-g.z
       if(abs(i)>10.17||abs(j)>10.17)continue
       const d=i*g.s+j*g.c
       if(d< -4.616||d>(g.wall===0?2.269:.786))continue
       const u=i*g.c-j*g.s
       if(abs(u)<g.width*.5-.173)return threshold(g,u,d)
    }
    return null
 }
 function exterior(x,z){
    for(const edge of L.herald.fronts){
       const i=x-edge.x,j=z-edge.z,d=i*edge.s+j*edge.c
       if(d>1.011||d< -2.11)continue
       const u=i*edge.c-j*edge.s
       if(abs(u)<=edge.length*.5+.024&&d> -1.942&&d<.776)return true
    }
    return false
 }
 function galleryLevel(x,z,feet){
    if(feet>bal+1.46&&inRect(x,z,upper,-.292))return 2
    if(feet>bal-1.32&&inBal(x,z,-.285))return 1
    return 0
 }
 function walk(u,v,eye){
    const x=u-142,z=v-4
    if(x< -255.12||x> -34.2||z< -35.6||z>27.36)return null
    const feet=eye-eyeHeight
    const s=bottom-x
    if(s>=-.18&&s<=run+.202){
       for(let f of flights)if(abs(z-f.z)<width/2+.031){
          const h=heel(s)
          if(abs(h-feet)<1.129)return h
       }
    }
    for(let stair of stairs)if(abs(x-stair.x)<stair.w/2){
       const s=(z-stair.z)*stair.t
       if(s>=-.071&&s<=stair.length+.083){
          const h=main+(bal-main)*clamp(s/stair.length)
          if(abs(h-feet)<1.107)return h
       }
    }
    const level=galleryLevel(x,z,feet)
    if(level===2)return shoes
    if(level===1)return bal
    const landing=lobby(x,z)
    if(landing!==null)return landing
    if(contains(L.herald.footprint,x,z))return floorAt(x)
    return null
 }
 function barrier(x,z){
    const shell=L.herald.footprint
    // A ramp is coextensive with the entire door bank. Only the central
    // pair stands open, between the projecting brass push rails.
    for(const g of L.herald.gates){
       const i=x-g.x,j=z-g.z
       if(abs(i)>10.17||abs(j)>10.17)continue
       const d=i*g.s+j*g.c
       if(d>1.011||d< -4.613)continue
       const q=abs(i*g.c-j*g.s)
       if(q>g.width*.5+.139)continue
       const mem=g.id==='Memorial'
       if(q>g.width*.5-.598&&d> -1.991)return true
       if(mem&&q>2.771&&d> -3.68)return true
       if(d<g.recess+.437&&d>g.recess-.927&&q>g.door-.267)return true
       if(g.width>7&&!mem&&d<g.recess+1.249&&d>g.recess-1.249&&q>1.107)return true
       return false
    }
    if(exterior(x,z))return true
    // Keep the full W 35th Street freight run and the stepped returns
    // solid, including diagonal cuts that have no storefront system.
    for(let i=0;i<shell.length;i++){
       if(i===4||i===7||i===9)continue
       const [a,b]=shell[i],[c,d]=shell[(i+1)%shell.length]
       if(x<min(a,c)-.69||x>max(a,c)+.69||z<min(b,d)-.69||z>max(b,d)+.69)continue
       const run=c-a,fall=d-b
       const t=clamp(((x-a)*run+(z-b)*fall)/(run*run+fall*fall))
       if(sq(x-a-run*t,z-b-fall*t,.558))return true
    }
    return false
 }
 function block(u,v,eye){
    const x=u-142,z=v-4
    if(x< -255.12||x> -34.2||z< -35.6||z>27.36)return false
    const feet=eye-eyeHeight,s=bottom-x
    if(s>-.139&&s<run+.181)for(const f of flights){
       const d=abs(z-f.z)
       if(d>width*.5+guard+reach)continue
       const under=abs(feet-heel(s))<1.157
       if(d<width*.5-.129&&under)return false
       if(feet>shoes-.919&&s<slot[0]-.32)return false
       return true
    }
    for(let stair of stairs){
       const d=abs(x-stair.x)
       if(d>stair.w/2+reach)continue
       const s=(z-stair.z)*stair.t
       if(s>-.142&&s<stair.length+.281){
          return d>stair.w/2-.286||abs(feet-main-(bal-main)*clamp(s/stair.length))>1.106
       }
    }
    const level=galleryLevel(x,z,feet)
    if(level===2)return !inRect(x,z,upper,.269)||occupied(2,x,z)
    if(level===1)return !inBal(x,z,.234)||occupied(1,x,z)
    return barrier(x,z)||occupied(0,x,z)
 }
 function carrier(k,b){
    const c=cos(b.ry),s=sin(b.ry),Y=k.height?.(b.x,b.z)??15.2
    const cx=b.x+(bottom+142)*c+(Z+4)*s
    const cz=b.z-(bottom+142)*s+(Z+4)*c
    return function carry(x,z,eye,dt,translate){
       const dx=x-cx,dz=z-cz
       if(dx>1||dx< -run-1||abs(dz)>5.238)return false
       const p=dz*s-dx*c,q=dx*s+dz*c
       if(p< -.065||p>run+.064||abs(eye-Y-eyeHeight-heel(p))>.617)return false
       for(const f of flights)if(abs(q+Z-f.z)<width*.5-.11){
          if(f.t>0?p>=run+.06:p<=-.064)return false
          const speed=hSpeed*dt*f.t
          translate(-speed*c,speed*s);return true
       }
       return false
    }
 }
 let placed=false
 function layout(){
    if(placed)return
    placed=true
    const shell=L.herald.footprint
    const doors=L.herald.gates
    const clear=(x,z,w,d)=>{
       for(let i of both)for(let j of both){
          const u=x+i*(w/2+.386),v=z+j*(d/2+.358)
          if(!contains(shell,u,v)||exterior(u,v))return false
          for(let g of doors){
             const [a,b]=g.uv(u,v)
             if(abs(a)<g.width/2-.131&&b> -4.901)return false
          }
       }
       return true
    }
    // Piers follow the historic column rhythm. Omit the last two at
    // each vestibule to preserve the view through the entrance glass.
    for(let i=-19;i<=6;i++)for(let j=-3;j<=3;j++){
       const x=X+(i-.5)*DX,z=Z+(j-.5)*DZ+(i<=-17&&j===1?.596:0)
          +(i>=-3&&i<=-2&&j>=0&&j<=1?(j?1:-1)*.646:0)
       if(!clear(x,z,1.414,1.414))continue
       const plum=i===-1&&(j===0||j===1)
       posts.push({x,z,i,j,plum})
       solid(0,x,z,.941,.941,0,'column',.117)
       if(inBal(x,z,1.078))solid(1,x,z,.981,.981,0,'column',.117)
       if(inRect(x,z,upper,.748)&&!sq(x-saloon[0],z-Z,6.781)){
          solid(2,x,z,.986,.986,0,'column',.136)
       }
    }
    for(let i=-19;i<=6;i++)for(let j=-3;j<=3;j++){
       const x=X+i*DX,z=Z+j*DZ+(j===-1&&(i===-5||i===3)?1.106:0)
       if(!j)continue
       if(i===0&&j>0||i===5||i===-15&&j>0)continue
       if(i===-19&&abs(j)===1)continue
       if(j===2&&(i===-1||i===1)||j===-2&&(i===-5||i===3))continue
       const w=j===-3?5.363:4.864,d=j===-3?2.841:3.411
       if(!clear(x,z,w,d))continue
       const edge=j===-3||j===3,style=(i*3+j*7+148)%11
       const kind=i< -8?(i===-12&&j===1?'tailor':(i+j)%2?'mens':'ties'):
          i===-8?(j<0?'lifts':'tailor'):
          i< -3?(edge?'cases':'fragrance'):
          i<=-2?(edge?'cases':'beauty'):
          i<=2?(edge?'scarves':j<0?'jewels':'cases'):
          (edge?'scarves':'bags')
       station(0,kind,x,z,w,d,style)
    }
    // The flower cart sits to the side of the sight line, between the
    // two black escalator skirts facing Broadway.
    station(0,'cart',bottom-.322,Z+1.111,1.024,1.147)
    for(let [i,r] of platforms.entries()){
       const [l,b,h,t]=r
       for(let j=0;j<ceil((h-l)/7.58);j++){
          const x=l+3.06+j*7.58
          if(x>h-2.375)break
          station(1,j%3?'scarves':'bags',x,i?t-2.268:b+2.37,4.314,2.538,j+i)
       }
    }
    // Second floor, circular salon at the head of the main run.
    for(let i=-7;i<=4;i++)for(let j=-2;j<=3;j++){
       const x=X+i*DX,z=Z+j*DZ
       if(!j||!inRect(x,z,upper,3.656))continue
       if(sq(x-saloon[0],z-Z,9.362))continue
       if(i===-3&&abs(j)===1||i===-4&&abs(j)===1)continue
       const style=(i*7+j+127)%9
       station(2,style%3?'shoes':'boots',x,z,4.717,2.822,style)
    }
    station(2,'salon',saloon[0],Z,2.34,2.067,0,0,true)
    solid(2,saloon[0],Z,1.913,1.913,0,'round table')
    for(let t of both)solid(2,saloon[0]+1.311,Z+t*2.991,.923,.973,-.437*t,'chair')
    const span=4.261
    for(let j=0;j<22;j++){
       const a=PI-span*.5+span*(j+.5)/22
       solid(2,saloon[0]+4.803*cos(a),Z+4.803*sin(a),1.007,1.014,-a-half,'display curve')
    }
 }
 // Printed material is drawn once. A small common atlas is shared by
 // wall signage, illuminated product boxes, bags and the directory.
 const labels=[
  "BEAUTY","FRAGRANCES","MEN'S","HANDBAGS","FINE JEWELRY","WOMEN'S SHOES",
  'Dior','CHANEL','GUCCI','ESTÉE LAUDER','LANCÔME','NARS',
  'FOSSIL','COACH','MICHAEL KORS','kate spade','MARC JACOBS','TORY BURCH',
  'RALPH LAUREN','BOSS','Calvin Klein','Tommy Hilfiger','POLO','HUGO',
  'CLINIQUE','SHISEIDO','KIEHL’S','YVES SAINT LAURENT','M·A·C','TOM FORD',
  'STUART WEITZMAN','STEVE MADDEN','Sam Edelman','NINE WEST','Naturalizer','GUESS',
  'WATCHES','SUNGLASSES','ACCESSORIES','THE SHOE BAR','CUSTOMER SERVICE','ELEVATORS',
  'BROADWAY','SEVENTH AVENUE','34TH STREET','THE MEZZANINE','EXIT','INFORMATION'
 ]
 const campaign=['AURORA','MON PARIS','ÉCLAT','LUMIÈRE','ROUGE','SANTAL','VELVET','NUIT']
 const papers=['#c69173','#282e2c','#59575b','#dfc8a5','#8a1a24','#223d3d','#7d625e','#282437']
 function atlas(k){
    const {T}=k,r=k.rng(39880)
    const t=k.tex(1536,1536,g=>{
       const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
       const ellipse=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=c;g.fill()}
       const star=(x,y,h,c)=>{
          g.fillStyle=c;g.beginPath()
          for(let i=0;i<10;i++){
             const a=tau*i/10,r=(i%2?.391:1)*h
             g.lineTo(x+sin(a)*r,y-cos(a)*r)
          }
          g.closePath();g.fill()
       }
       function tile(x,y,w,h,f){
          g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
          f()
          g.restore()
       }
       function line(x,y,X,Y,w,c){
          g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
       }
       function gradient(x,y,X,Y,...colors){
          const a=g.createLinearGradient(x,y,X,Y)
          colors.forEach((color,i)=>a.addColorStop(i/(colors.length-1),color))
          return a
       }
       function type(s,x,y,h,w,c='#fbf8f4',face='Arial',bold=false){
          g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
          g.font=(bold?'bold ':'')+h+'px '+face;g.fillText(s,x,y,w)
       }
       function bottle(x,y,w,h,palette,i){
          g.save();g.translate(x,y)
          const glass=gradient(-w/2,0,w/2,0,'#39261c','#efc694',palette,'#fff4c3',palette,'#572e24')
          rect(-w*.5,0,w,h,glass);rect(-w*.363,-h*.056,w*.726,h*.075,'#b58342')
          rect(-w*.293,-h*.247,w*.586,h*.204,glass)
          rect(-w*.221,-h*.19,w*.442,h*.073,'#231f21')
          rect(-w*.416,h*.059,w*.816,h*.851,palette)
          rect(-w*.49,h*.016,w*.121,h*.938,'rgba(255,251,241,.4)')
          rect(-w*.391,h*.907,w*.794,h*.046,'#ecc793')
          rect(-w*.327,h*.223,w*.669,h*.442,'#fbefde')
          type(campaign[i],0,h*.421,11,w*.612,'#28140e','Georgia')
          rect(-w*.229,h*.556,w*.449,h*.018,'#b68a67')
          g.restore()
       }
       for(let j=0;j<8;j++)steps(k,function wallNames(){
          for(let i=0;i<6;i++){
             const n=j*6+i
             tile(i*256,j*72,256,72,()=>{
                const light=j===5||j===2&&i===1||n===6||n===9
                const c=n===46?'#ad141f':light?'#f7f4ef':'#131313'
                rect(0,0,256,72,c)
                const serif=n===6||n===8||n===10||n===15||n===18||n===22||n===32
                const size=serif?44:n<6||n>35?26:31
                type(labels[n],128,37,size,236,light?'#171716':'#fffefc',serif?'Georgia':'Arial',n===7||n===19||n===46)
             })
          }
       })
       for(let i=0;i<8;i++)steps(k,function perfumePhoto(){
          const back=papers[i]
          tile(i*192,576,192,288,()=>{
             rect(0,0,192,288,gradient(0,0,167,291,back,'#a06b4e',back))
             ellipse(155,137,125,114,back)
             ellipse(65,273,116,53,'rgba(253,221,181,.39)')
             for(let n=0;n<55;n++){
                const w=r()*3+.4
                ellipse(r()*191,r()*262,w,w,'rgba(255,245,223,.33)')
             }
             for(let j=0;j<7;j++)ellipse(164+j*7,176+j*6,23,93,'rgba(205,147,135,.32)',j*.511)
             type(campaign[i],96,36,32,167,'#fff5db','Georgia')
             type('E A U   D E   P A R F U M',96,61,9,142)
             ellipse(113,252,71,14,'rgba(39,23,11,.54)')
             bottle(91,121,79+(i%3)*12,127,back,i)
             for(let j=0;j<3;j++)line(21,212+j*5,166,138+j*5,1,'rgba(255,246,214,.23)')
          })
       })
       for(let n=0;n<3;n++)steps(k,function packageLabels(){
          for(let i=4*n;i<4*n+4;i++)tile(i*128,864,128,160,()=>{
             const bg=i%3===0?'#f7eee3':papers[i%8],ink=i%3===0?'#302421':'#efd2b1'
             rect(0,0,128,160,bg)
             rect(11,9,106,142,ink);rect(13,11,102,138,bg)
             type(labels[(i<6?6:18)+i],64,47,24,93,ink,'Georgia')
             type(campaign[i%8],64,81,15,94,ink)
             line(33,99,95,99,1,ink)
             type(i%2?'PARFUM':'ESSENCE',64,119,13,94,ink)
          })
       })
       steps(k,function directoryBoard(){
          tile(0,1024,384,256,()=>{
             rect(0,0,384,256,gradient(0,0,0,256,'#292d3b','#101116'))
             star(65,124,39,'#f9c064')
             type("macy's",222,121,93,241)
          })
       })
       steps(k,function floorNames(){
          tile(384,1024,384,256,()=>{
             rect(0,0,384,256,'#171818')
             star(41,33,16,'#da0c26')
             type('HERALD  SQUARE',205,32,21,248)
             const list=['WOMEN’S  SHOES','ACCESSORIES','COSMETICS   •   GIFTS','MEN’S   •   SEVENTH AVE']
             for(let j=0;j<4;j++){
                const v=85+j*43
                rect(19,v-23,346,1,'#636060')
                type(['2','M','1','1'][j],45,v,24,38,'#f5c788')
                type(list[j],215,v,19,276)
             }
          })
       })
       steps(k,function wayfindingMap(){
          tile(768,1024,384,256,()=>{
             rect(0,0,384,256,'#f8f7f4')
             rect(0,0,384,41,'#171b1c');star(34,21,14,'#ca0029')
             type('DIRECTORY',192,21,20,177)
             for(let j=0;j<3;j++)for(let i=0;i<8;i++)
                rect(25+i*43,66+36*j,35,27,i<3?'#d1cecc':i>4?'#878583':'#b9b3af')
             rect(102,94,177,7,'#363134');star(199,103,22,'#c61425')
             type('YOU ARE HERE',191,212,24,176,'#211d1b')
             type('BROADWAY   •   34TH STREET',191,237,13,278,'#28231f')
          })
          tile(1152,1024,384,256,()=>{
             rect(0,0,384,256,'#e8e3d7')
             rect(14,12,356,232,'#392e28')
             rect(19,17,346,222,'#fbfaf6')
             type('Dior',193,87,77,294,'#302b27','Georgia')
             type('P A R I S',193,148,21,152,'#302b27')
             type('Les  fleurs',193,195,27,271,'#302b27','Georgia')
          })
       })
       for(let i=0;i<4;i++)steps(k,function campaignPrint(){
          tile(i*384,1280,384,256,()=>{
             const c=papers[i+4],paper='#fff0db'
             rect(0,0,384,256,gradient(0,192,381,0,c,papers[i]))
             ellipse(279,137,137,139,'rgba(254,234,204,.21)')
             if(i===0){
                for(let j=0;j<3;j++)bottle(209+52*j,95+39*abs(j-1),74,107-21*abs(j-1),papers[j],j)
             }else if(i===1){
                ellipse(253,125,68,81,'#291b1c');ellipse(253,125,61,74,'#c59a6a')
                rect(159,103,199,114,'#633b26');rect(163,108,191,99,'#aa6540')
                for(let j=-1;j<=1;j+=2)line(257+j*46,93,257+j*51,206,7,'#663a28')
                rect(233,127,52,19,'#dcae71')
             }else if(i===2){
                for(let j of both){
                   const a=-j*.249
                   ellipse(266+j*42,131,64,129,j<0?'#18222f':'#131621',a)
                   line(262+j*72,-8,267+j*16,181,25,j<0?'#404257':'#353842')
                }
                line(255,29,264,118,21,'#722021')
             }else{
                ellipse(258,195,97,18,'#110c0b')
                rect(314,87,9,103,'#151413')
                ellipse(278,119,94,23,'#262123',-.676)
                ellipse(224,171,64,20,'#3c3430')
                line(184,190,253,189,4,'#d07045')
             }
             type(['beauty','carry','tailored','strides'][i],92,105,37,145,paper,'Georgia')
             type('THE  NEW  EDIT',92,141,13,135,paper)
             star(58,225,11,'#d91636');type("macy's",95,224,17,58)
          })
       })
    },true)
    t.anisotropy=k.eco?2:4
    const print=new T.MeshBasicMaterial({map:t})
    print.userData.noShadow=true
    return {t,print}
 }
 const matte=0,lacquer=1,chrome=2,gold=3,fabric=4,paint=5,lamp=6,blue=7,
    slab=8,oak=9,carpet=10,crystal=11,comb=12,louver=13,gloss=14,soft=15
 const bone=0xe8e6df,pearl=0xf5f4ef,stone=0xd5c8b8,gun=0x292b31,ink=0x121215,
    brass=0xd9ac67,steel=0xb1b0ad,silver=0xe4e5e3,wood=0x96673e,ebony=0x413530,
    light=0xfff8e9,tan=0xb08e72,burgundy=0x782e25
 function field(k){
    const {T}=k
    // Shared atlas in floor coordinates. Darkening continues outside a
    // counter foot and into the polished floor's oblique reflection.
    const map=k.tex(1152,768,g=>{
       const dark=(x,z,w,d,a=0,r=1)=>{
          g.save();g.translate(x,z);g.rotate(-a)
          for(let j=0;j<6;j++){
             const s=.075+.879*(j/5)**2
             g.fillStyle='rgba(42,34,28,'+(r*(.139-.022*j))+')'
             g.fillRect(-w/2-s,-d/2-s,w+2*s,d+2*s)
          }
          g.restore()
       }
       for(let j=0;j<2;j++){
          const frame=f=>{
             g.save()
             g.beginPath();g.rect(0,j*384,1152,384);g.clip()
             g.translate(1280,j*384+192);g.scale(5,5);f()
             g.restore()
          }
          steps(k,function coveLight(){
             frame(()=>{
                g.fillStyle=j?'#c0b6ab':'#c6c4c0';g.fillRect(-261,-39,279,79)
                const glow=g.createRadialGradient(0,0,.01,0,0,5.74)
                glow.addColorStop(0,'rgba(255,251,236,.51)')
                glow.addColorStop(.49,'rgba(253,248,236,.28)')
                glow.addColorStop(1,'rgba(250,244,222,0)')
                for(let i=j?-7:-19;i<=6;i++)for(let n=-3;n<=3;n++){
                   g.save();g.translate(X+i*DX,Z+n*DZ);g.fillStyle=glow
                   g.fillRect(-6,-6,12,12);g.restore()
                }
                if(!j){
                   for(let door of L.herald.gates){
                      const [x,z]=door.pt(0,-1.193)
                      const r=9.822
                      // A soft daylight patch around each open door.
                      const glow=g.createRadialGradient(x,z,1.113,x,z,r)
                      glow.addColorStop(0,'rgba(255,255,255,.96)')
                      glow.addColorStop(1,'rgba(232,243,255,0)')
                      g.fillStyle=glow;g.fillRect(x-r,z-r,r*2,r*2)
                   }
                }
             })
          })
          for(let i=0;i<walls.length;i+=126)steps(k,function counterShadow(){
             frame(()=>{
                for(let o of walls.slice(i,i+126))if(o.level===(j?2:0))
                   dark(o.x,o.z,o.w*2-.38,o.d*2-.38,atan2(o.s,o.c))
                if(!i){
                   for(let f of flights)dark(bottom-run/2,f.z,run,width+guard*2,0,1.254)
                   if(!j)for(let s of stairs)dark(s.x,(s.z+s.tip)/2,s.w,s.length)
                   if(j)for(let t of both){
                      dark((upper[0]+upper[2])/2,t<0?upper[1]:upper[3],102,1.1)
                      dark(t<0?upper[0]:upper[2],-3.13,1.73,51)
                   }
                }
             })
          })
       }
    },true)
    map.minFilter=T.LinearMipmapLinearFilter
    const grain=k.tex(192,192,g=>{
       const r=k.rng(4011)
       for(let j=0;j<3;j++)steps(k,function limestone(){
          const im=g.createImageData(192,64)
          for(let i=0;i<im.data.length;i+=4){
             im.data[i]=105+r()*134
             im.data[i+1]=78+r()*176
             im.data[i+2]=121+r()*119
             im.data[i+3]=255
          }
          g.putImageData(im,0,64*j)
       })
    },true)
    grain.wrapS=grain.wrapT=T.RepeatWrapping
    return {map,grain}
 }
 function finishes(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const {T}=k
    const local=k.frame().clone().invert(),ink=atlas(k),light=field(k)
    const head='uniform mat4 shopLocal; varying vec3 mcP; varying vec3 mcN; varying vec2 mcId; varying vec2 mcUV;\n'
    function surface(instanced){
       const m=new T.MeshBasicMaterial({map:light.grain,vertexColors:!instanced})
       m.name=instanced?'Herald Square · merchandise':'Herald Square · fittings'
       m.userData.noShadow=true
       m.customProgramCacheKey=()=>instanced?'HeraldItems3':'HeraldFinish3'
       m.onBeforeCompile=p=>{
          p.uniforms.shopLocal={value:local}
          p.uniforms.shopLight={value:light.map}
          p.uniforms.shopPrint={value:ink.t}
          p.vertexShader=head+'#ifdef USE_INSTANCING\n attribute vec2 mcArticle;\n#endif\n'+p.vertexShader
            .replace('#include <begin_vertex>',`
             #include <begin_vertex>
             vec4 room=vec4(position,1.);
             vec3 axis=normal;
             mcUV=uv;
             #ifdef USE_INSTANCING
                room=instanceMatrix*room;
                mat3 axes=mat3(instanceMatrix);
                vec3 mag=max(vec3(.000001),vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2])));
                axis=axes*(normal/mag);
                mcId=mcArticle;
             #else
                mcId=vec2(uv.x,-1.);
             #endif
             mcP=(shopLocal*modelMatrix*room).xyz;
             mcN=mat3(shopLocal*modelMatrix)*axis;`)
          p.fragmentShader=head+`
            uniform sampler2D shopLight; uniform sampler2D shopPrint;
            vec3 roomLight(vec2 p,float level){
               vec2 xy=vec2((p.x+256.)/230.4,(p.y+38.4)/76.8);
               return texture2D(shopLight,vec2(xy.x,1.-.5*(level+xy.y))).rgb;
            }
            vec2 cell(vec2 p){
               return abs(fract((p+vec2(97.585,5.76))/vec2(7.923,7.754)+.5)-.5);
            }
            float floorLevel(float x){
               return .389+min(0.,max((x+216.)*.07177,-.93301+(x+229.)*.0355));
            }
            float hashTile(vec2 u){return fract(39.86*fract(dot(u,vec2(.0147,.1594))));}
          `+p.fragmentShader.replace('#include <map_fragment>','')
            .replace('#include <opaque_fragment>',`
             vec3 p=mcP,n=normalize(mcN),eye=(shopLocal*vec4(cameraPosition,1.)).xyz;
             vec3 v=normalize(p-eye),r=reflect(v,n);
             float mode=floor(mcId.x+.5),floorY=floorLevel(p.x);
             vec3 pigment=outgoingLight;
             if(mcId.y>=-.01){
                vec2 uv=(vec2(mod(mcId.y,12.)*128.,864.)+vec2(3.,3.)+
                        clamp(vec2(mcUV.x,1.-mcUV.y),.003,.997)*vec2(122.,154.))/1536.;
                pigment=mix(pigment,texture2D(shopPrint,vec2(uv.x,1.-uv.y)).rgb,.968);
             }
             vec2 u=abs(n.y)>.678?p.xz:vec2(abs(n.x)>.7?p.z:p.x,p.y);
             vec3 grain=texture2D(map,u*.436).rgb;
             vec3 cloud=texture2D(map,u*.0189).rgb;
             float story=step(7.31,p.y);
             vec3 pool=roomLight(p.xz,story);
             float height=p.y-mix(floorY,7.437,story),toe=smoothstep(.02,.69,height);
             vec2 grid=cell(p.xz);
             float facing=clamp(-dot(v,n),0.,1.);
             float rim=pow(1.-facing,4.);
             float spot=1.-smoothstep(.12,.636,length(grid));
             vec3 sky=mix(vec3(.566,.578,.643),vec3(1.109,1.001,.929),spot);
             vec3 fill=mix(pool*1.037,sky,.847*toe);
             fill*=.919+.208*n.y-.067*n.z+.061*n.x;
             float gleam=1.-smoothstep(.011,.154,abs(r.y-.136));
             float image=1.-smoothstep(.023,.178,abs(fract((r.x+r.z)*1.163)-.5));
             vec3 lightColor=vec3(1.,.94,.844);
             float shine=.007;
             if(mode==1.||mode==14.){ // Ivory lacquer and ebonized shelves.
                pigment*=.914+.113*grain.r+.092*cloud.r;
                shine=mode==14.?.096:.062;
             }else if(mode==2.||mode==3.||mode==11.){
                // Brushed metal, gilt trims and small glass atomizers.
                float bands=.471+.656*smoothstep(-.5,.4,r.y);
                float brush=texture2D(map,u*vec2(6.513,.413)).g;
                pigment*=bands+.811*gleam+.176*brush+.327*image+.144*rim;
                shine=mode==3.?.214:mode==11.?.191:.383;
             }else if(mode==4.||mode==15.){
                pigment*=.818+.321*grain.b+.102*cloud.g;
                shine=.024*rim;
             }else if(mode==5.){
                float cone=1.-smoothstep(.018,.297,min(abs(grid.x-.29),abs(grid.y-.42)));
                fill=vec3(.518,.519,.519)+cone*vec3(.172,.162,.15)+.19*n.y;
                pigment*=.961+.084*grain.r;
             }else if(mode==6.)fill=vec3(2.607,2.471,2.32);
             else if(mode==7.)fill=vec3(.758,.921,1.837);
             else if(mode==8.||mode==9.||mode==10.){
                vec2 patchSize=mode==9.?vec2(1.37,.164):vec2(1.147,.732);
                vec2 uv=u/patchSize;
                uv.x+=mod(floor(uv.y),3.)*.333;
                vec2 f=abs(fract(uv+.5)-.5)*patchSize;
                float joint=1.-smoothstep(.0,.008,min(f.x,f.y));
                float seam=joint*(1.-smoothstep(6.,18.,length(eye-p)));
                float slab=hashTile(floor(uv));
                if(mode==8.){
                   float vein=1.-smoothstep(.008,.049,abs(cloud.r*.597+cloud.b*.403-.505));
                   pigment*=.871+.123*cloud.g+.067*grain.r-.022*vein+.063*slab-.281*seam;
                }else if(mode==9.){
                   float grainLine=texture2D(map,u*vec2(.13,1.919)).r;
                   pigment*=.581+.281*grainLine+.154*grain.r+.412*slab-.174*seam;
                }else{
                   pigment*=.742+.336*grain.g+.147*cloud.r;
                }
                // Two separate ray distances, one for the ceiling lights
                // and one for the reflected base of each display island.
                float gloss=mode==9.?.171:mode==8.?.395:.014;
                vec2 beam=p.xz+r.xz*mix(6.138,4.792,story)/max(.074,r.y);
                vec2 cells=cell(beam);
                float rail=1.-smoothstep(.005,.041,min(abs(cells.x-.327),abs(cells.y-.321)));
                float dots=1.-smoothstep(.0,.097,length(cells-.241));
                float glimmer=1.-smoothstep(.004,.026,abs(cells.x-.388));
                vec2 oblique=p.xz+1.441*r.xz/max(.091,r.y);
                vec3 bounce=roomLight(oblique,story);
                vec3 light=vec3(.874,.854,.837)*bounce;
                light+=lightColor*(.096*rail+.649*dots+.052*glimmer);
                float strength=smoothstep(.028,.146,r.y)*gloss*(.316+1.146*rim);
                float nearPole=1.-smoothstep(.071,.126,length(cell(oblique)-.5));
                vec2 middle=cell(p.xz+3.169*r.xz/max(.105,r.y));
                float farPole=1.-smoothstep(.048,.122,length(middle-.5));
                light*=1.-.531*nearPole-.221*farPole;
                shine=.042;
                fill=mix(fill,light,strength);
                pigment+=strength*light*(.311+.37*grain.b);
             }else if(mode==12.){
                float groove=smoothstep(.249,.343,abs(fract(mcUV.x*89.)-.5));
                float front=smoothstep(.889,.924,mcUV.y);
                pigment*=.693+.592*groove*(1.-smoothstep(.001,.021,fwidth(mcUV.x)));
                pigment=mix(pigment,vec3(.818,.536,.027),front*step(.9,n.y));
                shine=.122;
             }else if(mode==13.){
                float rib=1.-smoothstep(.11,.231,abs(fract((u.x+u.y*.051)*48.)-.5));
                pigment*=.931-.317*rib*(1.-smoothstep(.004,.029,fwidth(u.x)));
             }
             // Clear blue reflected from the light box above the main aisle.
             float accent=1.-smoothstep(1.,6.473,length(p-vec3(-114.291,5.97,-5.761)));
             fill+=vec3(.041,.069,.369)*accent;
             vec3 spec=vec3(.046,.053,.059)+(.329*image+.332*gleam+.235*rim)*lightColor;
             spec*=.48+.818*smoothstep(-.36,.53,r.y);
             outgoingLight=pigment*fill+shine*spec;
             #include <opaque_fragment>`)
       }
       return m
    }
    const glass=new T.MeshBasicMaterial({color:0xadbcc1,side:T.DoubleSide,transparent:true,opacity:.164,depthWrite:false})
    glass.forceSinglePass=true;glass.userData.noShadow=true
    glass.customProgramCacheKey=()=>'HeraldCase2'
    glass.onBeforeCompile=p=>{
       const prefix='varying vec3 mcGlass; varying vec3 mcNorm;\n'
       p.vertexShader=prefix+p.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n mcGlass=(modelMatrix*vec4(position,1.)).xyz; mcNorm=mat3(modelMatrix)*normal;')
       p.fragmentShader=prefix+p.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=normalize(mcGlass-cameraPosition),n=normalize(mcNorm),r=reflect(ray,n);
          float edge=pow(1.-min(1.,abs(dot(ray,n))),3.);
          float line=1.-smoothstep(.017,.112,abs(fract((r.x+r.z)*2.362)-.5));
          float glow=smoothstep(.217,.559,r.y);
          outgoingLight=mix(vec3(.334,.413,.436),vec3(.831,.884,.879),glow)+.168*line;
          diffuseColor.a=.066+.174*glow+.376*edge+.113*line;
          #include <opaque_fragment>`)
    }
    const out={mat:surface(false),items:surface(true),print:ink.print,glass,local}
    steps(k,function fixtureMaterials(){cache.set(k.shared,out)})
    return out
 }
 function shoesLast(T,boots){
    // Sections perpendicular to the heel-to-toe axis. Follow the upward
    // sweep at the toe and leave the ankle open on each boot.
    const cuts=boots?[[-.49,-.271,.367,.22],[-.37,-.434,.499,.442],[-.157,-.416,.483,.476],
       [-.039,-.401,.283,.453],[.041,-.437,-.147,.431],[.172,-.469,-.241,.47],[.387,-.481,-.316,.443],[.496,-.421,-.369,.228]]:
       [[-.49,.217,.373,.183],[-.392,.114,.493,.391],[-.232,.091,.396,.443],
       [-.074,-.121,.067,.361],[.058,-.359,-.086,.41],[.211,-.49,-.121,.499],[.372,-.49,-.233,.437],[.501,-.413,-.366,.136]]
    const p=[],ix=[],uv=[]
    for(let j=0;j<cuts.length;j++){
       const [x,b,t,r]=cuts[j]
       for(let i=0;i<8;i++){
          const a=i*tau/8,y=(b+t)/2+(t-b)*cos(a)/2
          p.push(x,y,r*sin(a));uv.push(j/7,i/8)
          if(j){
             const l=(j-1)*8+i,h=(j-1)*8+(i+1)%8
             ix.push(l,h,h+8,h+8,l+8,l)
          }
       }
    }
    for(let k=1;k<7;k++){
       ix.push(0,k+1,k,56,56+k,56+k+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals();return g
 }
 function fittings(k,m){
    const {T,group:G}=k,near=!k.eco,room=m.local
    const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),base=new T.Vector3(),size=base.clone()
    const a=base.clone(),b=base.clone(),up=new T.Vector3(0,1,0),tone=new T.Color()
    const unit=new T.BoxGeometry(),drums=new Map(),stock=new Map()
    const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(new Float32Array(12),3)
    const n=p.clone(),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
    geo.setAttribute('position',p);geo.setAttribute('normal',n);geo.setAttribute('uv',uv)
    const tri=new T.Uint16BufferAttribute([0,1,2],1),quad=new T.Uint16BufferAttribute([0,1,2,0,2,3],1)
    function pose(x,y,z,w,h,d,yaw=0,pitch=0,lean=0){
       if(!yaw&&!pitch&&!lean)return M.makeScale(w,h,d).setPosition(x,y,z)
       return M.compose(base.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,lean,'YXZ')),size.set(w,h,d))
    }
    function colour(g,c,mode){
       const {position,uv}=g.attributes
       let tint=g.attributes.color
       if(!tint)g.setAttribute('color',tint=new T.Float32BufferAttribute(new Float32Array(position.count*3),3))
       tone.set(c)
       for(let i=0;i<position.count;i++){
          tint.setXYZ(i,tone.r,tone.g,tone.b)
          uv.setX(i,mode)
       }
    }
    function B(x,y,z,w,h,d,c,mode=0,yaw=0,pitch=0,lean=0){
       colour(unit,c,mode)
       k.add(unit,m.mat,pose(x,y,z,w,h,d,yaw,pitch,lean))
    }
    function R(x,y,z,X,Y,Z,r,c,mode=0,count=8){
       const length=a.set(X-x,Y-y,Z-z).length()
       if(length<.0001)return
       let g=drums.get(count)
       if(!g)drums.set(count,g=new T.CylinderGeometry(1,1,1,count))
       colour(g,c,mode)
       const mat=M.compose(base.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,a.normalize()),size.set(r,length,r))
       k.add(g,m.mat,mat)
    }
    function quadFace(A,B,C,D,mat,l,r,v,t){
       p.setXYZ(0,...A);p.setXYZ(1,...B);p.setXYZ(2,...C);p.setXYZ(3,...D)
       a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);b.set(C[0]-A[0],C[1]-A[1],C[2]-A[2])
       a.cross(b).normalize()
       for(let j=0;j<4;j++)n.setXYZ(j,a.x,a.y,a.z)
       uv.setXY(0,l,v);uv.setXY(1,r,v);uv.setXY(2,r,t);uv.setXY(3,l,t)
       geo.setIndex(C===D?tri:quad);k.add(geo,mat)
    }
    function Q(A,B,C,D,c,mode=0){
       colour(geo,c,mode)
       quadFace(A,B,C,D,m.mat,mode,mode,0,1)
    }
    function glass(A,B,C,D){quadFace(A,B,C,D,m.glass,0,1,0,1)}
    function pane(x,y,z,w,h,yaw=0){
       const X=.5*w*cos(yaw),Z=-.5*w*sin(yaw)
       glass([x-X,y-h/2,z-Z],[x+X,y-h/2,z+Z],[x+X,y+h/2,z+Z],[x-X,y+h/2,z-Z])
    }
    function art(i,x,y,z,w,h,yaw=0){
       const row=i<48?[i%6*256,floor(i/6)*72,256,72]:
          i<56?[(i-48)*192,576,192,288]:[i%4*384,1024+floor((i-56)/4)*256,384,256]
       const [l,v,W,H]=row
       const X=.5*w*cos(yaw),Z=-.5*w*sin(yaw)
       quadFace([x-X,y-h/2,z-Z],[x+X,y-h/2,z+Z],[x+X,y+h/2,z+Z],[x-X,y+h/2,z-Z],
          m.print,(l+1)/1536,(l+W-1)/1536,1-(v+H-1)/1536,1-(v+1)/1536)
    }
    // Per-type packed pages avoid one Matrix4 and one paint tuple per
    // bottle and shoe. Delivery copies only the occupied prefix.
    const matrix=new T.Matrix4(),batchSize=256
    function item(form,x,y,z,w,h,d,c,mode=0,a=0,pitch=0,lean=0,tag=-1){
       const mat=matrix.multiplyMatrices(k.frame(),pose(x,y,z,w,h,d,a,pitch,lean))
       const pt=base.setFromMatrixPosition(mat).applyMatrix4(room)
       const deck=pt.y>=shoes-.031
       const sect=deck?5+clamp(floor((pt.x+158)/50),0,1):clamp(floor((pt.x+254)/44),0,4)
       const key=form+sect
       let batch=stock.get(key)
       if(!batch)stock.set(key,batch={form,sect,pages:[],count:0})
       const offset=batch.count++%batchSize
       if(!offset)batch.pages.push({
          transforms:new Float32Array(batchSize*16),inks:new Float32Array(batchSize*3),slots:new Float32Array(batchSize*2)
       })
       const p=batch.pages[batch.pages.length-1]
       mat.toArray(p.transforms,offset*16)
       tone.set(c).toArray(p.inks,offset*3)
       p.slots[offset*2]=mode;p.slots[offset*2+1]=tag
    }
    const box=(...v)=>item('box',...v),cyl=(...v)=>item('glass',...v),ball=(...v)=>item('bead',...v)
    const hoop=(...v)=>item('ring',...v)
    function publish(){
       for(let {form,sect,pages,count} of stock.values())steps(k,function delivery(){
          let g
          switch(form){
             case 'ring':g=new T.TorusGeometry(.5,.046,4,near?13:9);break
             case 'glass':g=new T.CylinderGeometry(.5,.5,1,near?8:6);break
             case 'bead':g=new T.SphereGeometry(.5,near?7:5,near?5:4);break
             case 'post':g=new T.CylinderGeometry(.5,.5,1,near?18:12);break
             case 'stem':g=new T.CylinderGeometry(.241,.5,1,7);break
             case 'shoe':
             case 'boot':g=shoesLast(T,form==='boot');break
             case 'bottle':
             case 'bust':
             case 'jacket':{
                const shape=form==='bottle'?[[0,-.5],[.499,-.5],[.499,.192],[.269,.269],[.232,.5],[0,.5]]:
                   form==='bust'?[[0,-.5],[.5,-.5],[.448,-.213],[.287,.251],[.222,.437],[0,.494]]:
                   [[0,-.491],[.471,-.5],[.403,-.036],[.491,.312],[.391,.409],[.143,.469],[0,.474]]
                g=new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),near?8:6)
                break
             }
             default:g=new T.BoxGeometry()
          }
          const att=new T.InstancedBufferAttribute(new Float32Array(count*2),2)
          g.setAttribute('mcArticle',att)
          const mesh=new T.InstancedMesh(g,m.items,count)
          mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
          mesh.name='Macy’s · '+form+' '+sect
          mesh.userData.mcSector=sect
          mesh.userData.mcKind=form
          let start=0
          for(let p of pages){
             const n=min(count-start,batchSize)
             mesh.instanceMatrix.array.set(p.transforms.subarray(0,n*16),start*16)
             mesh.instanceColor.array.set(p.inks.subarray(0,n*3),start*3)
             att.array.set(p.slots.subarray(0,n*2),start*2)
             start+=n
          }
          pages.length=0
          g.addEventListener('dispose',()=>mesh.dispose())
          k.parent.add(mesh)
       })
       stock.clear();geo.dispose();unit.dispose()
       for(let g of drums.values())g.dispose()
    }
    return {B,R,Q,G,glass,pane,art,item,box,cyl,ball,hoop,publish,m,k,T,near}
 }
 function floors(a){
    const {Q,B,G,T,k,art,R}=a,{gates,footprint}=L.herald
    const shell=[],voids=[]
    const cuts=new Map([[4,[0]],[7,[1,2]],[9,[3]]])
    for(let [i,p] of footprint.entries()){
       shell.push(p)
       const fronts=cuts.get(i)
       if(!fronts)continue
       const row=gates.filter(g=>fronts.includes(g.wall)).sort((a,b)=>a.wall===b.wall?b.u-a.u:a.wall-b.wall)
       for(let g of row){
          const W=g.width/2-.173
          shell.push(g.pt(W),g.pt(W,-4.616),g.pt(-W,-4.616),g.pt(-W))
       }
    }
    for(let f of flights)voids.push(square(bottom-(slot[0]+slot[1])/2,f.z,slot[1]-slot[0],width+2*guard+.083))
    function clip(p,x,left){
       const q=[]
       for(let i=0;i<p.length;i++){
          const [u,v]=p[i],[U,V]=p[(i+1)%p.length]
          const inA=left?u<=x:u>=x,inB=left?U<=x:U>=x
          if(inA)q.push([u,v])
          if(inA!==inB)q.push([x,v+(V-v)*(x-u)/(U-u)])
       }
       return q
    }
    function surface(outer,holes,y,c,mode,up){
       const ring=loop=>loop.map(([x,z])=>new T.Vector2(x,z))
       const pts=outer.concat(...holes)
       const idx=T.ShapeUtils.triangulateShape(ring(outer),holes.map(ring))
       function face(A,B,C){
          const det=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
          if(abs(det)<.00001)return
          const lift=([x,z])=>[x,y??floorAt(x),z]
          const p=lift(A),q=lift(B),r=lift(C)
          if((det>0)===up)Q(p,r,q,q,c,mode)
          else Q(p,q,r,r,c,mode)
       }
       for(const tri of idx){
          const p=tri.map(i=>pts[i])
          if(y!==null)face(...p)
          else for(let part of [clip(p,-229,true),clip(clip(p,-229,false),-216,true),clip(p,-216,false)])
             for(let j=2;j<part.length;j++)face(part[0],part[j-1],part[j])
       }
    }
    steps(k,function mainFloorPlate(){
       surface(shell,[],null,0xe2dcd3,slab,true)
       surface(footprint,voids,6.956,pearl,paint,false)
       const [l,b,r,t]=upper,deck=[[l,b],[r,b],[r,t],[l,t]]
       surface(deck,voids,shoes,0xbf9869,oak,true)
       surface(deck,[],top,pearl,paint,false)
    })
    for(let g of gates)steps(k,function vestibule(){
       const W=g.width*.5-.173,mem=g.id==='Memorial'
       const at=(u,d,h=0,t=d)=>{
          const [x,z]=g.pt(u,d)
          return [x,threshold(g,u,t)+h,z]
       }
       const strip=(w,d,D,c,kind,h=0)=>{
          const n=g.wall===2?15:1
          for(let j=0;j<n;j++){
             const u=w*(2*j/n-1),U=w*(2*(j+1)/n-1)
             const p=mem?(d+D)/2:d,b=mem?p:D
             Q(at(u,d,h,p),at(U,d,h,p),at(U,D,h,b),at(u,D,h,b),c,kind)
          }
       }
       if(mem){
          const d=[.786,-.612,-1.118,-1.624,-4.616]
          for(let i=1;i<d.length;i++){
             const y=d[i],p=(d[i-1]+y)/2
             strip(W,d[i-1],y,i===1?stone:bone,slab)
             if(i<d.length-1){
                const t=(y+d[i+1])/2
                Q(at(-W,y,0,p),at(W,y,0,p),at(W,y,0,t),at(-W,y,0,t),0x6c645b,lacquer)
                strip(3.114,y,y-.056,brass,gold,.013)
             }
          }
       }else{
          strip(W,g.wall===0?2.269:.786,-.261,0x877e72,slab)
          strip(W,-.261,-4.616,0xc9beb1,slab)
       }
       strip(mem?2.73:W-.248,mem?-2.594:-.801,-4.489,0x27272d,louver,.021)
       strip(min(W-.421,2.616),g.recess+.181,g.recess-.182,0x988163,gold,.038)
       G(g.x,0,g.z,g.yaw,()=>{
          if(mem){
             B(0,7.297,-3.706,g.width,.784,.331,gun)
             for(let t of both){
                B(t*(W+3.091)*.5,3.801,-3.492,W-3.047,6.771,.279,0xf1e8d8,lacquer)
                B(t*3.217,2.326,-3.637,.297,4.106,.224,brass,gold)
                B(t*(W+3.052)*.5,1.259,-3.655,W-2.891,1.771,.132,ebony)
             }
          }else{
             B(0,(11.08+g.base)/2,-1.477,g.width,3.116-g.base,.389,bone,paint)
             for(let t of both){
                B(t*(W-.037),1.692+g.base,-.936,.324,4.89,1.561,0xb9afa4,lacquer)
                B(t*(W-.149),2.215+g.base,-1.76,.19,4.118,.317,steel,chrome)
             }
          }
          const d=mem?-3.955:-2.018,y=(mem?2.979:3.812)+g.base
          B(0,y,d,1.046,.431,.129,gun,matte)
          art(46,0,y,d-.079,.984,.348,PI)
          for(let t of both)R(t*.373,y+.189,d,t*.373,mem?3.59:y+.712,d,.036,steel,chrome)
       })
    })
 }
 function shellWalls(a){
    const {B,G,R,art,box,k}=a
    const {footprint,gates,fronts}=L.herald
    function interior(x,z,yaw,w,y,tag,service=false,offset=0){
       G(x,0,z,yaw,()=>{
          const W=w/2,height=7.223-y
          B(0,7.063-height*.5,0,w+.012,height,.318,bone,lacquer)
          B(0,y+.112,.181,w,.217,.112,gun)
          B(0,6.553,.213,w,.426,.169,stone,paint)
          B(0,6.272,.319,w,.073,.103,light,lamp)
          if(w<1.487)return
          const n=max(1,round(w/5.493)),step=w/n
          for(let j=0;j<n;j++){
             const u=(j+.5)*step-W,t=abs(tag+j+offset),height=2.979
             const mode=t%7,wide=mode<3||service,h=wide?2.347:2.997
             const width=wide?min(step-.531,h*1.512):min(step-.562,1.946)
             if(width<.37)continue
             box(u,y+1.877,.198,step-.438,3.426,.141,mode===4?ebony:pearl,mode===4?gloss:lacquer)
             box(u,y+2.017,.303,width+.121,h+.098,.089,mode===4?brass:gun,mode===4?gold:gloss)
             art(wide?60+t%4:48+t%8,u,y+2.017,.371,width,h)
             box(u,y+3.864,.256,step-.078,.327,.268,gun)
             box(u,y+3.687,.293,step-.161,.033,.227,light,lamp)
             if(service&&j%5===0)art(57,u,y+5.289,.227,2.971,1.845)
             else{
                box(u,y+4.814,.207,step-.408,.082,.106,steel,chrome)
                box(u,y+4.913,.211,step-.529,.032,.126,light,lamp)
             }
             for(let t of both)box(u+t*(step-.163)/2,y+2.108,.211,.081,4.249,.132,silver,chrome)
          }
       })
    }
    for(let f of fronts)steps(k,function behindWindows(){
       const room=gates.filter(p=>p.wall===f.id).sort((a,b)=>a.u-b.u)
       let left=-f.length/2
       const fill=right=>{
          const w=right-left,n=max(1,ceil(w/5.966))
          for(let j=0;j<n;j++){
             const [x,z]=f.pt(left+w*(j+.5)/n,-1.547)
             interior(x,z,f.yaw+PI,w/n,floorAt(x)-.134,f.id*21+j,false,round(left))
          }
       }
       for(let g of room){
          fill(g.u-g.width/2+.121)
          left=g.u+g.width/2-.121
       }
       fill(f.length/2)
    })
    for(let i=0;i<footprint.length;i++)if(![4,7,9].includes(i))steps(k,function backWall(){
       const [x,z]=footprint[i],[X,Z]=footprint[(i+1)%footprint.length]
       const yaw=atan2(z-Z,X-x),w=hypot(X-x,Z-z)
       const n=max(1,ceil(w/11.341))
       for(let j=0;j<n;j++){
          const q=x+(X-x)*(j+.5)/n,v=z+(Z-z)*(j+.5)/n
          interior(q+.191*sin(yaw),v+.191*cos(yaw),yaw,w/n,floorAt(q)-.147,i,true,j*3)
       }
    })
    const [l,n,r,s]=upper
    for(let [x,z,yaw,w] of [[r,(n+s)/2,-half,s-n],[l,(n+s)/2,half,s-n],[(l+r)/2,n,0,r-l],[(l+r)/2,s,PI,r-l]])
       steps(k,function salonWall(){
          G(x,shoes,z,yaw,()=>{
             const H=top-shoes
             B(0,H*.5,-.019,w+.117,H+.157,.271,0xe6ddd3,paint)
             for(let [y,h,d,c,mode] of [[.115,.199,.217,gun,matte],[.738,1.087,.326,bone,lacquer],
                  [1.371,.125,.363,light,lamp],[4.344,.171,.399,0xe1d5ca,lacquer],[4.493,.066,.285,light,lamp]])
                B(0,y,d*.258,w,h,d,c,mode)
             const n=round(w/6.422)
             for(let i=0;i<n;i++){
                const u=w*((i+.5)/n-.5)
                B(u,2.741,.163,w/n-.459,2.619,.146,i%3?pearl:ebony,i%3?lacquer:gloss)
                if(i%3===0)art(63,u,2.633,.256,3.864,2.512)
                else{
                   art(30+i%6,u,3.584,.262,2.087,.483)
                   for(let j=0;j<3;j++){
                      const y=1.667+j*.572
                      box(u,y,.332,w/n-.381,.076,.441,pearl,lacquer)
                      box(u,y-.043,.467,w/n-.471,.027,.083,light,lamp)
                      for(let k=0;k<5;k++)shoe(a,u+(k-2)*.826,y+.057,.389,(k+i+j)%13,.517,k%2===1,false)
                   }
                }
                B(u+w/n*.5,2.341,.224,.179,4.467,.168,silver,chrome)
             }
          })
       })
 }
 function gallery(a){
    const {B,G,R,Q,pane,glass,k,item,box,art,cyl,near}=a
    const H=6.956
    function rim(x,z,y,w,stop=1){
       if(w<.045)return
       B(x,y+.114,z,w,.179,.176,steel,chrome)
       B(x,y+1.108,z,w,.061,.066,ebony,gloss)
       pane(x,y+.618,z,w,.912)
       const n=ceil(w/2.431)
       for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y+.624,z-.043,.046,1.021,.074,silver,chrome)
    }
    for(let [i,p] of platforms.entries())steps(k,function balcony(){
       const [l,b,r,t]=p,w=r-l,d=t-b,x=(r+l)/2,z=(b+t)/2
       const y=bal-.182
       B(x,y,z,w,.364,d,0xd5c4ac,slab)
       const edge=i?b:t,dir=i?-1:1
       B(x,y-.153,edge+.067*dir,w,.577,.262,pearl,lacquer)
       B(x,y-.406,edge+.193*dir,w,.045,.069,light,lamp)
       let start=l
       for(let s of stairs.filter(o=>o.platform===i)){
          const end=s.x-s.w*.5+.087
          rim((start+end)/2,edge,bal,end-start)
          start=s.x+s.w*.5-.087
       }
       rim((start+r)/2,edge,bal,r-start)
       rim(x,i?t:b,bal,w)
       for(let q of [l,r]){
          const join=i===1&&q===r||i===2&&q===l
          const end=join?bridge[1]:t
          G(q,0,(b+end)/2,half,()=>rim(0,0,bal,end-b))
       }
       for(let j=0;j<round(w/3.112);j++){
          const u=l+w*(j+.5)/round(w/3.112)
          box(u,y-.191,z,.297,.056,d-.691,pearl,lamp)
          for(let x of both)cyl(u,y-.23,z+x*1.78,.133,.099,.133,light,lamp)
       }
    })
    // A centered balcony joins both flights above the cross aisle.
    // Its second arched light looks through the 34th Street bronze fan.
    steps(k,function memorialBalcony(){
       const [l,z,r,t]=bridge,w=r-l,x=(l+r)*.5,y=bal-.187,h=t-z
       B(x,y,(z+t)*.5,w,.374,h,bone,slab)
       B(x,y-.163,z-.153,w+.057,.562,.377,pearl,lacquer)
       B(x,y-.406,z-.358,w+.046,.049,.093,light,lamp)
       B(x,y-.167,z-.344,2.621,.467,.142,gun,gloss)
       art(44,x,y-.167,z-.428,2.531,.433,PI)
       rim(x,z,bal,w)
       rim(x,t-.213,bal,w)
       for(let j=-3;j<=3;j++)cyl(x+j*1.484,y-.211,z+1.598,.227,.062,.227,light,lamp)
       G(x,0,t-.109,PI,()=>{
          const R0=2.846,Y=4.386,rise=2.279
          const arc=(i,d=.103,p=0)=>[cos(PI*i/24)*(R0+p),Y+sin(PI*i/24)*(rise+p),d]
          for(let j=0;j<24;j++){
             const u=arc(j,.071,.077),v=arc(j+1,.071,.077)
             Q(v,u,[u[0],6.981,.071],[v[0],6.981,.071],bone,lacquer)
             R(...arc(j,.137),...arc(j+1,.137),.082,ebony,gloss,7)
             R(...arc(j,.173,.129),...arc(j+1,.173,.129),.029,brass,gold,6)
          }
          for(let i of both){
             B(i*R0,4.172,.124,.148,.598,.139,ebony,gloss)
             B(i*R0,4.049,.209,.251,.472,.177,brass,gold)
          }
          B(0,4.257,.088,2*R0,.349,.234,ebony,lacquer)
          B(0,4.477,.169,2*R0,.093,.183,brass,gold)
          for(let j=-2;j<=2;j++){
             const x=j*.866,h=rise*sqrt(1-x*x/(R0*R0))
             B(x,Y+h*.5,.082,.067,h,.127,0x37291e,gloss)
          }
       })
    })
    for(let stair of stairs)steps(k,function stepsToMezzanine(){
       const {x,z,w,length,t}=stair
       const dh=bal-main,n=21,tread=length/n
       G(x,main,z,t<0?PI:0,()=>{
          for(let j=0;j<n;j++){
             const v=(j+.5)*tread,y=dh*(j+1)/n
             B(0,y-.074,v,w,.144,tread-.008,bone,lacquer)
             B(0,y-.039,j*tread-.011,w+.008,.044,.032,silver,chrome)
             B(0,y-.106,j*tread+.017,w-.062,.031,.039,pearl,lamp)
             B(0,y*.5-.099,v+.02,w-.294,max(.017,y-.187),tread,0xc3b9a9,lacquer)
          }
          const angle=atan2(dh,length),run=hypot(dh,length)
          for(let i of both){
             const u=i*(w/2-.061)
             B(u,dh/2-.036,length/2,.14,.286,run,silver,chrome,0,-angle)
             B(u,dh/2+.983,length/2,.089,.077,run+.294,0xa77644,gold,0,-angle)
             glass([u,.069,0],[u,dh+.069,length],[u,dh+.977,length],[u,.977,0])
             R(u,.914,-.112,u,.913,-.317,.049,brass,gold)
             R(u,.919,-.317,u,.674,-.317,.049,brass,gold)
             for(let j=0;j<6;j++)R(u,j*dh/5,j*length/5,u,j*dh/5+.983,j*length/5,.027,steel,chrome)
          }
       })
    })
    function post(o,y,h,up){
       const {x,z,plum}=o,base=up?.531:.453
       const c=up?0x776e68:plum?0x70247a:0xd2d1cf
       const shell=(r,center,d,col,k)=>item('post',x,center,z,r*2,d,r*2,col,k)
       shell(base,(y+h)/2,h-y,c,chrome)
       shell(base+.063,y+.116,.22,steel,chrome)
       shell(base+.048,h-.191,.29,up?gun:bone,lacquer)
       shell(base+.074,h-.346,.043,up?steel:light,up?chrome:lamp)
       if(up){
          shell(.573,h-.343,.512,0x534d47,chrome)
          shell(.724,h-.082,.117,steel,chrome)
       }else{
          shell(base+.178,h-.069,.082,light,lamp)
          if(near)for(let j=0;j<6;j++){
             const a=j*tau/6
             box(x+base*sin(a),(y+h)/2,z+base*cos(a),.047,h-y-.464,.033,
                plum?0x43294f:0xaaa7a0,chrome,a)
          }
       }
    }
    for(let index=0;index<posts.length;index+=13)steps(k,function supports(){
       for(let o of posts.slice(index,index+13)){
          post(o,floorAt(o.x),H,false)
          if(inRect(o.x,o.z,upper,.748)&&!sq(o.x-saloon[0],o.z-Z,6.781))post(o,shoes,top,true)
       }
    })
    // Inset lighting tracks and column capitals share a single module.
    // Short beams at the inclined Broadway end stop at the perimeter.
    const plan=L.herald.footprint
    const safe=(x,z)=>{
       if(x>bottom-slot[1]-.527&&x<bottom-slot[0]+.527&&abs(z-Z)<4.582)return false
       return contains(plan,x,z)
    }
    for(let i=-19;i<=6;i++)steps(k,function skylight(){
       for(let j=-3;j<=3;j++){
          const x=X+i*DX,z=Z+j*DZ
          if(!safe(x,z))continue
          for(let t of both){
             const v=z+t*(DZ/2-.301)
             if(safe(x-DX/2,v)&&safe(x+DX/2,v)){
                box(x,H-.068,v,DX-.063,.169,.521,bone,paint)
                box(x,H-.106,v-t*.286,DX-.087,.029,.076,light,lamp)
             }
             const u=x+t*(DX/2-.271)
             if(safe(u,z-DZ/2)&&safe(u,z+DZ/2)){
                box(u,H-.091,z,.569,.163,DZ-.046,bone,paint)
                box(u,H-.11,z,.592,.057,DZ-.358,pearl,lacquer)
             }
             for(let d of both){
                const u=x+t*DX*.241,v=z+d*DZ*.239
                if(!safe(u,v))continue
                box(u,H-.034,v,.842,.09,.321,0xa19a90,chrome)
                for(let q=-1;q<=1;q++)
                   cyl(u+q*.241,H-.081,v,.147,.033,.147,light,lamp)
             }
          }
          if(i>=-7&&i<=4&&inRect(x,z,upper,2.21)&&!sq(x-saloon[0],z-Z,6.396)){
             for(let t of both)for(let d of both){
                const u=x+t*1.961,v=z+d*1.91
                cyl(u,top-.079,v,.814,.137,.814,stone,lacquer)
                cyl(u,top-.157,v,.722,.049,.722,light,lamp)
             }
             if((i+j)%2===0){
                R(x,top-.149,z,x,top-.021,z,1.366,bone,paint,24)
                R(x,top-.184,z,x,top-.126,z,1.323,light,lamp,24)
                R(x,top-.211,z,x,top-.147,z,1.179,pearl,paint,24)
             }
          }
       }
    })
 }
 function travel(a){
    const {k,T,B,R,Q,G,m,box,cyl,pane,glass,art}=a
    for(let f of flights)steps(k,function escalator(){
       G(bottom,0,f.z,-half,()=>{
          // The pitch is constant through the run. The leading and
          // trailing treads flatten below the combs on both landings.
          const geo=new T.BoxGeometry(),total=42
          const tag=new T.InstancedBufferAttribute(new Float32Array(total*2),2)
          geo.setAttribute('mcArticle',tag)
          const treads=new T.InstancedMesh(geo,m.items,total)
          treads.name=f.t>0?'Main escalator · to Shoes':'Main escalator · to Broadway'
          treads.instanceMatrix.setUsage(T.DynamicDrawUsage)
          const frame=k.frame().clone(),M=frame.clone(),link=frame.clone(),grey=new T.Color(0x55565a)
          for(let j=0;j<total;j++){
             treads.setColorAt(j,grey);tag.setXY(j,comb,-1)
          }
          const update=seconds=>{
             const travel=(seconds*hSpeed%run)*f.t
             for(let j=0;j<total;j++){
                const s=((j+.5)*length+travel+run)%run
                const y=heel(s)-.119
                M.makeScale(width,.246,length-.002).setPosition(0,y,s)
                treads.setMatrixAt(j,link.multiplyMatrices(frame,M))
             }
             treads.instanceMatrix.needsUpdate=true
          }
          treads.userData.mcTick=update
          geo.addEventListener('dispose',()=>treads.dispose())
          update(0);k.parent.add(treads)
          const low=width*.5,high=low+guard,outline=high+.0415
          const profile=[[0,main],[start-.233,main],[start+.239,heel(start+.239)-.032],
             [end-.236,heel(end-.236)+.023],[end+.232,shoes],[run,shoes]]
          // A solid truss carries the sides, polished kick plates and
          // black rubber handrails. The nosings return in semicircles.
          for(let t of both){
             const u=t*(low+.156)
             const shape=(x,y,z)=>[t*x,y,z]
             for(let j=1;j<profile.length;j++){
                const [s,y]=profile[j-1],[S,Y]=profile[j]
                const dz=S-s,dy=Y-y,d=hypot(dz,dy),angle=-atan2(dy,dz),z=(s+S)/2,h=(y+Y)/2
                B(u,h+.417,z,.307,.892,d+.017,0x202124,gloss,0,angle)
                B(u,h+.114,z,.332,.234,d+.049,steel,chrome,0,angle)
                B(u,h+.883,z,.249,.124,d+.036,0x36363a,gloss,0,angle)
                B(t*(high-.052),h+.82,z,.151,.083,d+.027,0x767673,chrome,0,angle)
                B(t*(low+.028),h+.172,z,.083,.022,d+.041,brass,gold,0,angle)
                R(u,y+1.023,s,u,Y+1.023,S,.069,ink,gloss,9)
                R(u,y+.917,s,u,Y+.917,S,.032,silver,chrome,7)
                if(j>1){
                   const p=shape(high-.066,main-.047,s),q=shape(high-.066,main-.047,S)
                   const r=shape(high-.066,Y+.321,S),v=shape(high-.066,y+.321,s)
                   if(t>0)Q(q,p,v,r,0xc4c1bc,chrome)
                   else Q(p,q,r,v,0xc4c1bc,chrome)
                   B(t*(high-.051),.527,z,.034,.239,dz,gun,gloss)
                   B(t*(high-.073),h-.127,z,.062,.129,d,steel,chrome,0,angle)
                }
             }
             for(let v of both){
                const z=v>0?run:0,y=v>0?shoes:main
                R(u-.154,y+.583,z,u+.154,y+.583,z,.448,0x28292c,gloss,19)
                R(u-.173,y+.572,z,u+.173,y+.572,z,.346,0x646463,chrome,16)
                for(let j=0;j<11;j++){
                   const line=a=>[u,y+.582+.441*cos(a),z+v*.441*sin(a)]
                   R(...line(PI*j/11),...line(PI*(j+1)/11),.069,ink,gloss,7)
                }
                B(u,y+.168,z+v*.226,.291,.279,.481,0x4f5154,chrome)
                B(u,y+.171,z+v*.481,.154,.174,.039,gun,matte)
                const c=v===f.t?0xee2228:0x16924f
                B(u,y+.171,z+v*.508,.086,.062,.017,c,lamp)
             }
             const outer=t*outline,span=slot[1]-slot[0],center=(slot[0]+slot[1])*.5
             B(outer,7.182,center,.119,.516,span+.079,steel,chrome)
             B(outer,shoes+.068,center,.152,.125,span+.024,0x676566,chrome)
             B(outer,shoes+1.142,center,.094,.081,span+.081,gun,gloss)
             pane(outer,shoes+.618,center,span,.978,half)
             for(let j=0;j<6;j++)B(outer,shoes+.589,slot[0]+j*span/5,.073,1.098,.076,steel,chrome)
          }
          B(0,.827,run-.036,2*high-.103,.921,.161,gun,gloss)
          B(0,3.842,run-.026,2*high-.128,6.794,.194,bone,lacquer)
          B(0,4.467,run+.089,1.311,1.297,.144,gun,gloss)
          art(57,0,4.466,run+.177,1.237,1.211)
          for(let v of both){
             const z=v>0?run:0,y=v>0?shoes:main
             B(0,y+.008,z+v*.523,2*high+.071,.033,1.052,steel,chrome)
             B(0,y+.026,z+v*.26,width+.031,.019,.513,0x79766f,louver)
             B(0,y+.039,z+v*.141,width+.011,.018,.138,0xd3aa46,gold)
             if(v!==f.t){
                for(let t of both)
                   B(.098*t,y+.033,z+v*.742,.036,.012,.291,0x302f28,matte,.849*t*v)
             }
          }
          const [lo,hi]=slot
          B(0,7.182,lo,outline*2,.482,.119,silver,chrome)
          B(0,shoes+.079,lo,outline*2,.162,.156,steel,chrome)
          B(0,shoes+1.141,lo,outline*2,.063,.093,gun,gloss)
          pane(0,shoes+.61,lo,outline*2,.993)
          B(0,7.121,hi,outline*2,.524,.081,gun,gloss)
       })
    })
    steps(k,function hangingStar(){
       G(bottom,0,Z,-half,()=>{
          const w=3.238
          B(0,5.611,2.719,w,2.696,.364,0xd4dcf2,blue)
          B(0,4.613,2.468,w+.059,1.681,.164,gun,gloss)
          art(56,0,4.616,2.373,w-.037,1.578,PI)
          B(0,4.944,2.932,w,.264,.131,gun,matte)
          art(42,0,5.148,3.012,w*.702,.442)
          for(let i of both){
             B(i*(w*.5+.074),6.131,1.679,.123,1.536,2.302,0xd3d5e8,blue)
             B(i*(w*.5+.043),5.811,1.386,.063,.045,2.633,0x83abff,lamp)
          }
          B(0,6.933,1.787,w,.094,1.541,0xbbcefc,blue)
          for(let s of [-1.638,.12,1.911])for(let t of [-1,0,1])
             cyl(t*.972,6.861,s,.137,.081,.137,light,lamp)
       })
    })
 }
 const leather=[0x3e2922,0x9b5940,0xe4c298,0x804244,0x202332,0x423031,0xe7dcc5,0x6b7666,0xa87646,0x342e3b,0x43242e]
 const dyes=[0x1a2029,0x53365a,0xd3887a,0xe6d4c6,0x22384a,0x677689,0x762e31,0x202932,0x41463c,0xcfc5a9,0x9c7c6a,0x873f52,0x293b4f]
 function ticket(a,x,y,z,degree=0){
    a.box(x,y+.063,z,.161,.116,.014,pearl,lacquer,degree,-.448)
    a.box(x,y+.07,z+.012,.099,.016,.007,gun,matte,degree,-.448)
 }
 function flowers(a){
    const {k,G,B,R,Q,hoop,cyl,box,ball,art,near}=a
    const r=k.rng(511)
    G(0,0,0,half,()=>{
       // An open flower bar in the sight line between both runs.
       B(0,.533,0,1.128,.681,.724,pearl,lacquer)
       for(let i of both){
          B(0,.57,i*.364,1.043,.471,.043,stone,lacquer)
          B(0,.579,i*.39,.989,.438,.041,pearl,lacquer)
          art(6,.179,.573,i*.418,.515,.229,i>0?0:PI)
          G(-.287,.302,i*.435,0,()=>{
             hoop(0,0,0,.584,.584,.794,silver,lacquer)
             R(0,0,-.082,0,0,.087,.066,bone,lacquer,12)
             for(let j=0;j<6;j++){
                const t=j*PI/6
                R(-.296*cos(t),-.296*sin(t),0,.296*cos(t),.296*sin(t),0,.019,pearl,lacquer,6)
             }
          })
          R(.339,.03,i*.281,.339,.296,i*.281,.037,silver,chrome,7)
          for(let t of both)R(t*.517,.829,i*.322,t*.517,1.924,i*.322,.031,silver,chrome,7)
       }
       B(0,.913,0,1.214,.09,.848,pearl,lacquer)
       for(let t of both){
          B(0,1.943,.229*t,1.347,.067,.536,pearl,lacquer,0,.428*t)
          B(0,1.856,.461*t,1.388,.147,.057,bone,lacquer)
          for(let j=-5;j<=5;j++)cyl(j*.123,1.792,.462*t,.123,.042,.157,bone,lacquer,0,half)
          art(59,0,2.023,.503*t,.531,.366,t>0?0:PI)
       }
       for(let i=-2;i<=2;i++)for(let j of both){
          const x=i*.219,z=j*.204,y=1.199+r()*.092
          cyl(x,1.071,z,.171,.247,.171,0xe4e4d8,chrome)
          R(x,1.111,z,x,y+.106,z,.027,0x40583b,fabric,5)
          for(let n=0;n<(near?5:3);n++){
             const t=tau*n/5,u=x+.069*sin(t),v=z+.069*cos(t),h=y+.168*r()
             const c=[0xfffaee,0xffdb61,0xe4c754,0xf7f3ed,0xede0a7][(i+n+5)%5]
             ball(u,h,v,.117,.107,.121,c,fabric)
             ball(u,y-.029,v,.062,.125,.11,0x566d43,fabric,t,.926)
          }
       }
       for(let x of [-.449,.463])ticket(a,x,.962,.329)
    })
 }
 function department(a,s){
    switch(s.kind){
       case 'cart':return flowers(a)
       case 'salon':return chandelier(a)
       case 'shoes':case 'boots':return shoeBar(a,s)
       case 'fragrance':case 'beauty':case 'jewels':case 'cases':return beauty(a,s)
       case 'scarves':case 'bags':return accessories(a,s)
       case 'lifts':return lifts(a,s)
       default:return clothing(a,s)
    }
 }
 function flacon(a,x,y,z,i,labelled=false,tall=1){
    const {item,box,cyl}=a
    const palette=[0xe6b780,0xe2cfb1,0x845956,0x573335,0x8d5152,0x7e5c44,0x2b2c32,0x385045,0xe2bea5,0x55575f]
    const color=palette[i%palette.length],w=.069+.008*(i%4),h=tall*(.091+(i%4)*.018)
    if(labelled)item('box',x,y+h*.679,z,w+.024,h*1.358,w+.016,color,lacquer,0,0,0,i%12)
    else{
       if(i%3===0)cyl(x,y+h/2,z,w,h,w,color,crystal)
       else if(i%3===1)item('bottle',x,y+h*.5,z,w,h,w,color,crystal)
       else box(x,y+h*.5,z,w,h,w*.643,color,crystal)
       cyl(x,y+h+.022,z,w*.698,.053,w*.698,i%2?brass:silver,i%2?gold:chrome)
       if(a.near)box(x,y+h*.423,z+w*.435,w*.713,h*.343,.008,i%2?bone:gun,lacquer)
    }
 }
 function neck(a,x,y,z,t){
    const {item,hoop,ball,box,near}=a
    const c=t%3?gun:0xece2d9
    box(x,y+.021,z,.315,.049,.256,c,fabric)
    item('bust',x,y+.19,z,.298,.317,.152,c,fabric)
    const color=t%2?brass:silver,mode=t%2?gold:chrome
    hoop(x,y+.211,z+.044,.206,.212,.159,color,mode,0,-.316)
    ball(x,y+.103,z+.083,.037,.056,.022,t%3===1?0x178587:silver,crystal)
    if(near)for(let i=-2;i<=2;i++)ball(x+.031*i,y+.115+.008*i*i,z+.082,.019,.024,.018,color,mode)
 }
 function makeup(a,x,y,z,id){
    const {box,cyl,near}=a
    box(x,y+.031,z,.759,.064,.247,gun,gloss)
    box(x,y+.027,z+.121,.697,.013,.026,pearl,lamp)
    const colors=[0x912c37,0xb86861,0xe8c4a9,0xbb765a,0x723a44,0xbc3332,0x683b2c,0xc18d7e]
    for(let j=0;j<(near?8:5);j++){
       const u=x+(j-(near?3.5:2))*(near?.082:.124),c=colors[(j+id)%8]
       if(id%2===0){
          cyl(u,y+.092,z,.043,.077,.043,bronzeTone(id),gold)
          cyl(u,y+.152,z,.029,.052,.029,c,fabric)
       }else{
          box(u,y+.117,z,.057,.113,.074,c,lacquer)
          box(u,y+.193,z,.044,.053,.048,gun,gloss)
       }
    }
 }
 function bronzeTone(i){return i%3?0xd6a771:0x99754f}
 function beauty(a,s){
    const {G,B,R,glass,pane,art,box,cyl,ball,k,near}=a
    const {w,d,kind,style,id}=s,W=w/2,D=d/2
    const perfume=kind==='fragrance',make=kind==='beauty',jewelry=kind==='jewels'
    const brand=perfume?6+style%6:make?24+style%6:jewelry?12+style%2:36+(style%2)
    const dark=make||style%3===0||jewelry
    const base=dark?0x191b20:pearl,mode=dark?gloss:lacquer
    const trim=style%2?silver:brass,sheen=style%2?chrome:gold
    const tower=perfume||make||style%2===0
    const orient=kind==='cases'&&id%2?PI/2:0
    const S=orient?d:w,T=orient?w:d
    G(0,0,0,orient,()=>{
       // An elevated shadow gap and small plinth under each light box.
       box(0,.064,0,S-.196,.132,T-.231,ink,matte)
       box(0,.139,0,S-.107,.037,T-.125,silver,chrome)
       box(0,.162,0,S-.092,.029,T-.114,light,lamp)
       box(0,.417,0,S-.074,.499,T-.071,base,mode)
       box(0,.697,0,S,.067,T,trim,sheen)
       box(0,.751,0,S-.119,.072,T-.122,pearl,lacquer)
       for(let t of both){
          // Short illuminated end facing traffic in the cross aisles.
          G(t*(S*.5-.047),0,0,t*half,()=>{
             box(0,.428,.058,T*.594,.467,.051,gun,gloss)
             art(brand,0,.428,.094,min(1.454,T*.57),.347)
             for(let i of both)box(i*T*.418,.422,.043,.03,.453,.016,trim,sheen)
          })
          G(0,0,t*T*.5,t>0?0:PI,()=>{
             const cap=.991
             box(0,.446,-.042,S-.174,.493,.107,base,mode)
             for(let i of both){
                const x=i*S*.332
                box(x,.419,.024,.012,.392,.017,trim,sheen)
                box(x*.598,.421,.024,.017,.394,.017,trim,sheen)
             }
             art(brand,0,.429,.042,min(1.477,S*.38),.371)
             if(jewelry||(!make&&!perfume)){
                const L=S/2-.124
                for(let i of both)box(i*L,1.002,-.053,.039,.532,.043,trim,sheen)
                pane(0,1.013,-.048,L*2,.47)
                glass([-L,1.25,-.051],[L,1.25,-.051],[L,1.25,-.923],[-L,1.25,-.923])
                box(0,1.25,-.043,S-.136,.033,.054,trim,sheen)
                box(0,1.229,-.893,S-.171,.056,.087,light,lamp)
                box(0,.962,-.966,S-.186,.407,.093,0x514941,fabric)
                const count=near?6:4
                for(let j=0;j<count;j++){
                   const x=(S-.529)*((j+.5)/count-.5)
                   if(jewelry&&j%2===0)neck(a,x,.799,-.429,j+style)
                   else if(brand===37){
                      box(x,.862,-.419,.313,.149,.312,stone,fabric)
                      for(let t of both){
                         const u=x+t*.068
                         a.hoop(u,1.053,-.359,.108,.084,.136,brass,gold)
                         ball(u,1.053,-.36,.104,.081,.026,0x263238,crystal)
                         box(x+t*.124,1.066,-.438,.012,.013,.168,gun)
                      }
                      box(x,1.062,-.359,.046,.013,.022,brass,gold)
                   }else{
                      box(x,.842,-.409,.294,.121,.332,style%2?stone:ink,fabric)
                      cyl(x,.988,-.457,.121,.207,.113,0x816851,fabric,0,half)
                      a.hoop(x,.979,-.452,.178,.186,.333,trim,sheen,half)
                      cyl(x,1.081,-.441,.091,.031,.091,silver,chrome)
                      cyl(x,1.098,-.441,.081,.011,.081,gun,gloss)
                   }
                   if(near&&j%2===0)ticket(a,x,.793,-.141)
                }
             }else{
                box(0,.844,-.419,S-.269,.114,.731,base,mode)
                box(0,.958,-.603,S-.439,.147,.401,stone,lacquer)
                box(0,1.022,-.589,S-.427,.029,.406,bone,lamp)
                const count=near?12:7
                for(let j=0;j<count;j++){
                   const x=(S-.717)*((j+.5)/count-.5)
                   flacon(a,x,1.039,-.584,id+j+(t>0?3:0),j%3===1,1.139)
                }
                if(make){
                   makeup(a,-.663,.911,-.237,style)
                   makeup(a,.673,.911,-.237,id)
                }else for(let j=-2;j<=2;j++)flacon(a,j*.46,.911,-.205,style+j+5,j===1,1.51)
                ticket(a,S*.386,.907,-.117)
                if(near)ticket(a,-S*.391,.907,-.117)
             }
          })
       }
       if(!tower){
          box(0,1.021,0,S-.281,.461,T-1.595,ebony,lacquer)
          box(0,1.266,0,S-.208,.045,T-1.571,stone,lacquer)
          for(let j=-1;j<=1;j++)neck(a,j*.681,1.303,0,style+j+4)
          return
       }
       const high=perfume?2.614:make?2.331:2.184
       const A=perfume?1.854:1.592
       box(0,(high+.811)/2,0,A,high-.758,.497,base,mode)
       box(0,high+.059,0,A+.048,.133,.529,trim,sheen)
       for(let t of both){
          G(0,0,0,t>0?0:PI,()=>{
             box(0,high-.153,.293,A-.019,.404,.147,base,mode)
             art(brand,0,high-.151,.378,A-.126,.348)
             if(make||perfume){
                art(48+(id+style)%8,0,1.7+(high-2.62)*.5,.265,.798,high-1.634)
                for(let i of both){
                   const u=i*(A/2-.133)
                   box(u,1.618,.286,.063,1.211,.077,light,lamp)
                   if(perfume)box(u+i*.063,1.627,.26,.067,1.208,.049,trim,sheen)
                }
             }else art(60+(id%2),0,1.451,.274,A-.132,.742)
          })
       }
       for(let i of both){
          const u=i*(S/2-.579)
          box(u,1.266,0,.636,.999,.546,base,mode)
          box(u,1.753,0,.651,.021,.586,light,lamp)
          for(let j of both)art(48+(id+(j>0?2:3))%8,u,1.281,j*.298,.524,.758,j<0?PI:0)
       }
    })
 }
 function satchel(a,x,y,z,i,rot=0,scale=1){
    const {G,box,hoop,ball,near}=a
    const t=leather[i%leather.length],u=.342*scale,h=(.207+.013*(i%5))*scale
    G(x,y,z,rot,()=>{
       box(0,h*.5,0,u,h,.109*scale,t,gloss)
       box(0,h*.894,.019,u+.022,.047,.113*scale,t,gloss)
       box(0,h*.627,.056,u*.947,h*.439,.021,t,lacquer)
       box(0,h*.417,.074,.064,.034,.019,brass,gold)
       hoop(0,h+.031,.011,.171*scale,.186*scale,.198,0x443127,gloss)
       if(near)for(let s of both){
          box(s*u*.471,h*.499,0,.028,h,.121,s>0?t:ebony,gloss,0,0,s*.069)
          ball(s*.081*scale,h*.89,.083,.021,.021,.016,brass,gold)
       }
    })
 }
 function scarves(a,x,y,z,id){
    const {G,box,near}=a
    for(let i=-2;i<=2;i++){
       const u=x+i*.291
       const c=dyes[(id+i+12)%13]
       for(let j=0;j<3;j++)box(u,y+.024+j*.051,z,.239,.05,.233,j%2?dyes[(id+4)%13]:c,fabric,j*.059)
       if(near)box(u,y+.154,z+.03,.037,.016,.281,pearl,lacquer)
    }
 }
 function accessories(a,s){
    const {G,box,art,cyl,hoop,near}=a
    const {w,d,kind,style,id,level}=s,D=d*.5,W=w*.5
    const bags=kind==='bags',tone=style%2?0x3f2e26:0xb98a61,body=style%2?pearl:gun
    const base=style%2?gun:pearl,trim=style%3?brass:steel,mode=style%3?gold:chrome
    const brand=bags?12+(style+1)%6:38
    const island=(!level&&style%3===0)
    box(0,.079,0,w-.233,.161,d-.211,ink,gloss)
    box(0,.166,0,w-.129,.029,d-.137,light,lamp)
    box(0,.399,0,w-.119,.433,d-.119,tone,lacquer)
    box(0,.646,0,w,.076,d,pearl,lacquer)
    for(let i of both)for(let j of both){
       box(i*(W-.108),.39,j*D,.086,.446,.022,trim,mode)
       if(near)for(let x=0;x<7;x++)
          box(i*(W-.209-.112*x),.39,j*(D-.024),.047,.43,.069,0x6b4432,matte)
    }
    for(let t of both)G(0,0,0,t>0?0:PI,()=>{
       box(0,.387,D-.027,1.464,.441,.146,base,gloss)
       art(brand,0,.391,D+.059,1.314,.327)
       box(0,.873,D-.931,w-.531,.398,.714,body,lacquer)
       box(0,1.089,D-.958,w-.391,.069,.812,bone,lacquer)
       for(let i of both){
          const u=i*(W-.271)
          box(u,.726,D-.758,.066,.269,.076,trim,mode)
          box(u,1.183,D-.933,.044,.175,.471,trim,mode)
       }
       if(bags){
          const n=near?5:3
          for(let j=0;j<n;j++){
             const x=(w-.421)*((j+.5)/n-.5)
             satchel(a,x,.691,D-.293,id+j+(t>0?2:5),.102*sin(j),.92+(j%3)*.083)
             if(near&&j%2)ticket(a,x+.221,.692,D-.174)
          }
          for(let j=-1;j<=1;j++)satchel(a,j*.961,1.128,D-.867,id+j+6,.157*j,1.146)
       }else{
          for(let t of both)scarves(a,t*1.012,.684,D-.304,id+(t>0?3:0))
          for(let t of both)satchel(a,t*1.207,1.124,D-.851,id+2*t+9,.113*t,.938)
          if(!level){
             box(0,1.249,D-.922,.69,.249,.252,body,gloss)
             art(brand,0,1.252,D-.784,.629,.153)
          }
       }
    })
    if(level)return
    if(island){
       box(0,1.539,0,.852,1.882,.193,ebony,gloss)
       art(bags?61:60,0,1.97,.113,.746,.639)
       art(bags?61:60,0,1.97,-.113,.746,.639,PI)
       for(let t of both){
          box(t*1.452,1.318,0,.056,1.231,.091,trim,mode)
          box(t*1.452,1.895,0,.653,.067,.436,base,lacquer)
          satchel(a,t*1.452,1.942,0,id+(t>0?12:2),0,.939)
       }
       return
    }
    const H=style%2?2.192:2.413
    box(0,(H+.896)/2,0,2.468,H-.887,.123,body,gloss)
    box(0,H-.013,0,2.53,.108,.219,trim,mode)
    for(let t of both){
       art(brand,0,H-.251,t*.078,1.479,.344,t>0?0:PI)
       box(0,H-.467,t*.082,2.44,.023,.074,light,lamp)
       art(bags?61:60,t*.843,H-.243,t*.076,.464,.318,t>0?0:PI)
    }
 }
 function jacket(a,x,y,z,i,tailored=false){
    const {item,box,near}=a
    const c=dyes[i%13],w=tailored?.473:.416,h=tailored?.84:.701
    item('jacket',x,y-h/2,z,w,h,.114,c,fabric)
    for(let t of both){
       box(x+t*w*.469,y-h*.499,z,.131,h*.796,.117,c,fabric,0,0,t*.114)
       if(near&&tailored)box(x+t*w*.173,y-.183,z+.059,.057,.248,.036,
          dyes[(i+1)%13],fabric,0,0,-t*.459)
    }
    if(near){
       box(x,y-.394,z+.056,.019,h*.654,.013,0x9a9184,fabric)
       box(x,y+.052,z,.027,.172,.037,steel,chrome)
    }
 }
 function clothing(a,s){
    const {G,box,cyl,item,hoop,art,near}=a
    const {id,kind,w,d,style}=s
    const brand=18+style%6,ties=kind==='ties',formal=kind==='tailor'
    const base=style%2?ink:0xa49886,color=style%2?0x936441:0xb99570
    const h=ties?.821:1.481,edge=abs(s.x)<216?0:.216
    box(0,.089-edge/2,0,w-.141,.179+edge,d-.141,base,gloss)
    box(0,.213,0,w,.079,d,color,lacquer)
    if(ties){
       box(0,.476,0,w-.314,.521,d-.318,ebony,lacquer)
       box(0,.763,0,w-.117,.071,d-.167,color,lacquer)
       box(0,.992,0,w-.854,.421,d-1.391,gun,gloss)
       box(0,1.219,0,w-.624,.069,d-1.167,bone,lacquer)
       for(let t of both)G(0,0,0,t>0?0:PI,()=>{
          art(brand,0,.508,d*.5-.145,1.257,.309)
          const n=near?8:5
          for(let i=0;i<n;i++){
             const x=(w-.441)*((i+.5)/n-.5)
             for(let j=0;j<3;j++){
                const c=dyes[(id+j+i)%13]
                box(x,.844+.083*j,d*.5-.447,.389,.079,.521,c,fabric,.036*(i%3))
             }
             if(near)box(x,.999,d*.5-.398,.059,.041,.512,stone,fabric)
             if(i%2===1)box(x,1.321,.349,.299,.14,.293,dyes[(i*3+style)%13],fabric)
          }
       })
       box(0,1.693,0,1.638,.962,.109,gun,gloss)
       for(let t of both)art(62,0,1.696,.067*t,1.582,.914,t>0?0:PI)
       return
    }
    for(let t of both)G(t*(w/2-1.152),0,0,half,()=>{
       const l=d*.5-.436
       for(let j of both){
          box(j*l,.927,0,.059,1.449,.067,steel,chrome)
          box(j*l,1.722,0,.107,.322,.119,gun)
       }
       box(0,1.743,0,d-.624,.061,.07,silver,chrome)
       box(0,1.836,0,d-.553,.074,.351,base,gloss)
       const n=near?8:5
       for(let i=0;i<n;i++){
          const x=(l*2-.326)*((i+.5)/n-.5)
          G(x,1.643,0,1.287,()=>jacket(a,0,0,0,style+i+(t>0?5:0),formal))
       }
       for(let i of both)art(brand,0,1.849,i*.188,1.248,.171,i>0?0:PI)
    })
    box(0,1.296,0,.92,2.147,.763,base,lacquer)
    box(0,2.404,0,1.022,.087,.836,steel,chrome)
    for(let t of both){
       art(brand,0,2.154,t*.394,.843,.231,t>0?0:PI)
       art(62,0,1.181,t*.397,.862,1.38,t>0?0:PI)
       box(0,1.914,t*.408,.924,.046,.078,light,lamp)
    }
 }
 function lifts(a,s){
    const {G,B,box,R,art}=a
    const {w,d}=s
    B(0,1.804,0,w,3.594,d,0x725948,lacquer)
    for(let t of both)G(t*w/2,0,0,t*half,()=>{
       B(0,1.331,.081,2.007,2.692,.221,gun,gloss)
       for(let i of both){
          B(i*.476,1.279,.201,.932,2.512,.057,steel,chrome)
          B(i*.907,1.333,.213,.086,2.644,.089,brass,gold)
       }
       B(0,.059,.243,2.128,.081,.214,silver,chrome)
       art(41,0,3.139,.046,1.522,.408)
       B(0,2.813,.094,.429,.166,.137,ink)
       B(-.076,2.821,.174,.062,.088,.013,brass,lamp)
       B(1.126,1.247,.077,.167,.434,.118,gun,gloss)
       for(let j of both)R(1.126,1.247+j*.087,.127,1.126,1.247+j*.087,.158,.043,brass,gold)
    })
    for(let t of both)art(57,0,2.066,t*(d/2+.018),2.733,1.721,t>0?0:PI)
 }
 function shoe(a,x,y,z,id,rot,heel,boots){
    const {G,box,item,near}=a
    const c=leather[id%leather.length]
    const h=boots?.362:heel?.162:.113
    const w=boots?.289:.271,d=.101+(id%3)*.009
    G(x,y,z,rot,()=>{
       item(boots?'boot':'shoe',0,h/2,0,w,h,d,c,gloss)
       if(!boots){
          box(-.104,h*.339,0,heel?.018:.071,h*.691,.033,ink,lacquer)
          box(.066,.008,0,.089,.011,.077,0x301f21,gloss)
          if(near&&id%3===1)box(.051,.386*h,0,.029,.013,.1,brass,gold,0,0,-.261)
       }else{
          box(-.102,.021,0,.069,.042,.083,ink)
          box(.059,.019,0,.133,.032,.092,ink)
          if(near)box(-.099,h*.631,.048,.013,.193,.014,brass,gold)
       }
    })
 }
 function shoeBar(a,s){
    const {box,cyl,G,art,item,near}=a
    const {w,d,kind,id,style}=s,W=w/2,D=d/2,boots=kind==='boots'
    const low=style===1||style===5,pale=style%3!==1
    const c=pale?pearl:0x45392f
    const trim=style%2?silver:brass,mode=style%2?chrome:gold
    const top=low?.719:.991
    box(0,.081,0,w-.19,.169,d-.197,gun,gloss)
    box(0,.175,0,w-.096,.037,d-.109,light,lamp)
    box(0,.349,0,w-.057,.326,d-.064,c,lacquer)
    box(0,.536,0,w,.074,d,stone,lacquer)
    box(0,(top+.499)*.5,0,w-.869,top-.488,d-1.057,c,lacquer)
    box(0,top,0,w-.761,.064,d-.936,pearl,lacquer)
    box(0,top-.056,0,w-.801,.037,d-.977,light,lamp)
    for(let t of both)G(0,0,0,t>0?0:PI,()=>{
       const count=near?6:4
       for(let i=0;i<count;i++){
          const u=(w-.357)*((i+.5)/count-.5)
          shoe(a,u,.574,D-.229,id+i,.36+t*.177,i%2!==0,boots)
          if(near&&i%3===1)ticket(a,u+.224,.578,D-.195)
       }
       for(let j=-2;j<=2;j++){
          const x=j*.726,h=abs(j)===1?.166:.0
          if(h)cyl(x,top+.122,.586,.368,h,.364,trim,mode)
          shoe(a,x,top+.039+h,.604,id+j+4,.551,j%2===1,boots&&abs(j)===1)
       }
       art(30+style%6,0,.347,D-.011,1.12,.264)
    })
    if(low)return
    const Y=style%2?1.667:1.872
    for(let i of both)box(i*1.537,(Y+top)/2,0,.057,Y-top,.062,trim,mode)
    box(0,Y,0,3.486,.07,.497,c,lacquer)
    box(0,Y-.052,0,3.392,.037,.383,light,lamp)
    for(let i of both){
       shoe(a,1.294*i,Y+.039,0,id+i+2,.643*i,true,boots)
       shoe(a,1.006*i,Y+.039,0,id+i+3,.51*i,true,false)
    }
    box(0,Y+.227,0,1.271,.377,.092,gun,gloss)
    for(let t of both)art(30+style%6,0,Y+.233,t*.056,1.197,.32,t>0?0:PI)
 }
 function chandelier(a){
    const {B,R,G,Q,item,box,cyl,ball,hoop,glass,near,k}=a
    const H=top-shoes,r=k.rng(923)
    const span=4.261,N=32
    // Curved white shelves and full-height etched panels enclose an
    // oval collection, with a broad opening facing the moving stairs.
    R(0,.006,0,0,.022,0,5.58,0x433c3b,gloss,64)
    R(0,.023,0,0,.039,0,5.487,0xbdb5ae,carpet,64)
    for(let i=0;i<N;i++){
       const A=PI-span/2+span*i/N,C=A+span/N,M=(A+C)/2
       const p=(t,d,h)=>[cos(t)*d,h,sin(t)*d]
       const quad=(r,R,y,h,c,kind)=>{
          const l=p(A,r,y),u=p(C,r,y),m=p(A,R,h),v=p(C,R,h)
          Q(l,u,v,m,c,kind)
       }
       // Inward faces and upward shelves share exactly the same arc.
       quad(5.104,5.104,.051,2.681,pearl,lacquer)
       quad(5.159,5.159,2.684,.052,0xe1d9ce,lacquer)
       quad(5.104,5.159,2.683,2.683,brass,gold)
       quad(4.371,4.371,.039,.394,bone,lacquer)
       quad(4.313,4.371,.384,.384,0x837264,chrome)
       if(i===0||i===N-1){
          const t=i===0?A:C
          for(let [d,y,h] of [[4.319,.044,.45],[4.617,.45,1.378],[4.921,1.378,1.899]]){
             const c=i===0?5.155:d,b=i===0?d:5.155
             Q(p(t,c,y),p(t,b,y),p(t,b,h),p(t,c,h),bone,lacquer)
          }
       }
       for(let [d,y] of [[4.312,.451],[4.597,.92],[4.623,1.381],[4.426,1.899]]){
          quad(d,d,y-.067,y,pearl,lacquer)
          quad(d,5.116,y,y,pearl,lacquer)
          quad(d-.006,d-.006,y-.086,y-.058,light,lamp)
       }
       glass(p(A,5.142,1.921),p(C,5.142,1.921),p(C,5.142,H-.366),p(A,5.142,H-.366))
       // Narrow vertical etched stripes and a silver rim catch the
       // hanging lights even when walking behind the curved showcase.
       for(let k=0;k<4;k++){
          const e=A+(C-A)*k/4,f=e+.015
          glass(p(e,5.136,2.045),p(f,5.136,2.045),p(f,5.136,H-.48),p(e,5.136,H-.48))
       }
       quad(5.121,5.121,H-.411,H-.363,silver,chrome)
       if(!(i%2))R(...p(A,5.132,1.932),...p(A,5.132,H-.266),.016,silver,chrome,5)
       const display=(d,h,id,tall=false)=>{
          const [x,_,z]=p(M,d,h)
          shoe(a,x,h+.003,z,id,-M+PI+.622,id%2===0,tall)
       }
       display(4.619,.45,i)
       display(4.819,.92,7+i,i%3===1)
       display(4.848,1.381,33+i)
       if(near&&i%3===1)display(4.632,1.896,48+i,true)
    }
    // Rolled plinth, dark stem and two raised mirrored tables.
    R(0,.039,0,0,.186,0,.88,silver,chrome,32)
    R(0,.118,0,0,.818,0,.481,steel,chrome,26)
    R(0,.781,0,0,.841,0,1.148,ink,gloss,40)
    R(0,.842,0,0,.866,0,1.136,0xe0dcca,crystal,40)
    R(0,.866,0,0,1.227,0,.537,bone,lacquer,26)
    R(0,1.192,0,0,1.246,0,.779,silver,chrome,34)
    for(let h of [.867,1.248]){
       const count=h<1?11:7,r=h<1?.863:.516
       for(let i=0;i<count;i++){
          const t=i*tau/count
          shoe(a,r*cos(t),h,r*sin(t),i+4,-t+.886,true,h>1&&i%2===0)
       }
    }
    for(let j of both)G(1.311,0,j*2.991,j>0?PI+.313:-.313,()=>{
       B(0,.411,0,.898,.249,.864,0x554f4d,fabric)
       B(0,.777,-.391,.874,.788,.213,0x4b4545,fabric,0,.221)
       for(let t of both)for(let v of both)B(t*.382,.197,v*.346,.059,.319,.057,gun,gloss)
       for(let t of both)B(t*.394,.694,.021,.092,.181,.798,0x4a4341,fabric)
    })
    // A recessed oculus and suspended, uneven drops of cut glass.
    R(0,H-.224,0,0,H-.032,0,5.448,pearl,paint,52)
    R(0,H-.276,0,0,H-.183,0,5.314,light,lamp,52)
    R(0,H-.296,0,0,H-.231,0,5.124,pearl,paint,52)
    R(0,H-.331,0,0,H-.267,0,1.453,0x908f87,chrome,32)
    for(let i=0;i<(near?98:51);i++){
       const d=sqrt(r())*1.313,u=r()*tau,x=cos(u)*d,z=sin(u)*d
       const y=2.266+r()*.951+.423*d,h=H-.318-y
       box(x,y+h*.5,z,.008,h,.008,steel,chrome)
       for(let j=0;j<3;j++){
          const p=.047+r()*.064
          ball(x,y+j*.211,z,p,p*1.42,p,j%2?silver:light,j%2?crystal:lamp,0,0,r())
       }
    }
 }
 function prepareView(group,eye,site){
    if(site.current!==0)return
    const [u,v]=site.toLocal(eye.x,eye.z)
    const x=u-142,z=v-4,h=eye.y-site.Y
    const near=x> -283&&x< -16&&z> -42&&z<55&&h<14.5
    const runway=abs(x+119)<14.16&&abs(z-Z)<6.28
    for(let m of group.children){
       const id=m.userData.mcSector
       if(!near){
          // Keep the low-cost interior walls behind distant entrances
          // until the mid-distance light boxes replace the room.
          m.visible=id===undefined&&!m.userData.mcTick&&h<15.378&&z> -36
          continue
       }
       if(id===undefined){
          m.visible=true
          if(m.userData.mcTick&&runway)m.userData.mcTick(group.userData.mcTime?.value||0)
          continue
       }
       const up=id>=5
       const here=up?-133+(id-5)*50:-232+id*44
       const kind=m.userData.mcKind
       const fixed=kind==='box'||kind==='post'
       const distance=abs(x-here)
       // The stock is grouped by retail wing. Protect full-height sight
       // lines through the upper slots while suppressing unseen aisles.
       if(up)m.visible=(h>6.716||runway&&id===5)&&distance<(fixed?76:42)
       else{
          const corridor=x< -41&&x> -252&&z<25.6&&z> -33.16
          const range=corridor?(fixed?83:43):(fixed?54:33)
          m.visible=(h<8.21||runway)&&distance<range
       }
    }
 }
 function build(k,b,lod=0){
    if(lod>1)return
    layout()
    k.group(b.x,0,b.z,b.ry,()=>k.group(142,0,4,0,()=>{
       if(lod){
          // At a distance back the public doors with shallow display
          // light. Visible only through the open banks of herald.js.
          for(let g of L.herald.gates)k.group(g.x,g.base,g.z,g.yaw,()=>{
             const d=g.id==='Memorial'?-5.226:-4.467
             k.box(0,3.077,d,g.width+1.214,8.443,.163,bone)
             k.box(0,1.078,d+.421,g.width+.938,.773,.565,gun)
             k.box(0,1.516,d+.512,g.width+.613,.122,.317,0xf3e5ce)
             k.box(0,2.631,d+.109,1.981,1.663,.108,ebony)
             for(let t of both){
                k.box(t*g.width/2,3.816,d/2,.15,8.22,-d,stone)
                k.box(t*g.width/3,2.739,d+.139,g.width*.163,1.912,.172,0x726860)
             }
          })
          return
       }
       k.parent.userData.mcTime=k.time
       const a=fittings(k,finishes(k))
       floors(a)
       shellWalls(a)
       gallery(a)
       travel(a)
       for(let s of stations)steps(k,function floorStock(){
          const y=s.level===2?shoes:s.level===1?bal:floorAt(s.x)
          a.G(s.x,y,s.z,s.a,()=>department(a,s))
       })
       steps(k,function stockRoom(){a.publish()})
    }))
 }
 const model={main,shoes,bal,upper,stairs,platforms,bottom,run,hSpeed,flights,
    slot,rise,heel,floorAt,threshold,walls,stations,posts,saloon,layout,block,walk,occupied,
    barrier,carrier,grid}
 window.CityMacys=model
 L.macys={bins:[],lon:-73.9890469267676,lat:40.750801579982166,north:29,w:224,depth:62,h:14.7,
    nearRange:26,midRange:202,phased:true,
    init(k,b){
       layout()
       if(!k.preview)(k.escalators||=[]).push(carrier(k,b))
    },
    walk,block,build,prepareView
 }
})()
