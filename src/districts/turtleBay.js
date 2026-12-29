// Turtle Bay Street and lobby details, all geometry generated in metres.
// Research notes and public data credits in research/turtleBay.md.
;(()=>{
const {PI,sin,cos,hypot,abs,sqrt,min,max,floor,round,ceil,atan2}=Math,Q=PI/2,tau=2*PI,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862,A=.06274657314
const point=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const spot=(x,z)=>CityGeo.rotate(x-X,z-Z,-A)
const pavement=(x,z)=>12.327-.37*max(0,min(1,(z+425.31)/3.36))-.071*max(0,min(1,(-469.34-z)/3.344))-.055*max(0,min(1,(331.82-x)/1.426))
const L=window.Landmarks||={},cy=.095,cx=-8.88,lex=-30.93,nx=427.76,nz=91.963,ny=13.52
const corridors=[-11.61,-3.902,3.902,11.61]
const plantpots=[497.693,503.428,510.481]
const clearChrysler=(x,z)=>{
 const u=abs(z)
 if(x<lex||x>30.94||u>30.31)return false
 if(x< -27.65)return u<.787
 if(u>(z<0?28.26:27.62))return abs(x-cx)<.787
 if(x> -4.47)return x<8.74&&corridors.some(p=>abs(z-p)<1.873)
 if(x> -6.293&&u<1.762||hypot(x+10.826,u-5.11)<1.33)return false
 if(x< -20.42)return u<4.251
 return x> -13.046||u<4.251+(x+20.42)*1.594
}
window.TurtleBayLobby={
 open(p,k,b){
   const polygon=b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))
   p.ignoreBins=p.bins
   const route=window.ChryslerLobby
   const into=(x,z)=>route.clear(x,z,clearChrysler(x,z))
   p.block=(x,z)=>abs(x)<31.045&&abs(z)<30.415&&CityGeo.contains(polygon,x,z)&&!into(x,z)
   p.walk=(x,z)=>into(x,z)?route.stairs(x,z)??(cy-.08*max(0,min(1,max(-x-30.12,abs(z)-29.58)/.56))):null
 },
 draw(k,b){window.ChryslerLobby.build(k,b)}
}
function newsClear(x,z){
 if(z<-.23||z>29.85)return false
 if(z<2.17)return abs(x)<1.116
 if(z<18.926)return abs(x)<10.416&&hypot(x,z-10.36)>3.768&&
    !(abs(abs(x)-6.841)<.678&&abs(abs(z-10.36)-5.731)<.68)
 return abs(abs(x)-5.03)<2.09
}
for(const [name,label,h,bins]of [
 ['news','The News Building',167,['1037546']],
 ['gardens','Turtle Bay Gardens',37,['1038007','1038008','1038009','1038035','1038010','1038011','1038012','1038013','1038036','1038014','1038025','1038024','1085110','1038023','1038022','1038042','1038021','1038041','1038020','1038019']],
 ['unplaza','Second Avenue · East 47th',216,['1037988']],
 ['thirdTowers','Third Avenue · East 48th',196,['1038000','1036228']],
 ['hotelAlley','Lexington Avenue · Hotel Alley',138,['1036232','1036219']]
]){
 const p=L[name]={bins,h,label,north:29,combine:true,absoluteY:true,
  build(k,b,lod=0){k.group(X,0,Z,A,()=>draw(k,name,lod,b))}
 }
 if(name==='thirdTowers'){
   p.ignoreBins=['1038000']
   p.init=(k,b)=>{
     const [x0,z0]=spot(b.x,b.z)
     const outer=b.members['1038000'].map(([x,z])=>spot(x,z))
     p.walk=(x,z)=>{
       x+=x0;z+=z0
       if(x>330.394&&x<335.191&&z> -472.684&&z< -421.95)return pavement(x,z)
       return null
     }
     p.block=(x,z)=>{
       x+=x0;z+=z0
       if(x<330.31||x>371.14||z< -473||z> -421.74)return false
       if(x>=334.91)return CityGeo.contains(outer,x,z)
       if(abs(x-331.297)<.542&&abs((z+472.26)/6.227-round((z+472.26)/6.227))<.085)return true
       return x>333.8&&[10.42,16.64,35.21].some(q=>abs(z+472.26-q)<1.282)
     }
   }
 }
 if(name==='news'){
   p.phased=true;p.phaseMid=true
   p.build=(k,b,lod=0)=>k.group(X,0,Z,A,()=>{
     if(lod===2||!k.phases)draw(k,name,lod,b)
     else prepareNews(k,b,lod)
   })
   p.ignoreBins=bins
   p.init=(k,b)=>{
     let [u,v]=spot(b.x,b.z);u-=nx;v-=nz
     p.exteriorGuests=[
       [415.804,90.014,.223,'browse'],[418.936,90.056,-.473,'view'],
       [423.968,89.104,.863,'phone'],[431.142,89.026,-.483,'view'],
       [436.246,89.931,.074,'coffee'],[437.451,89.891,-.036,'browse'],
       [451.894,89.863,.304,'browse'],[452.868,89.506,-.365,'view'],
       [461.748,89.709,-.049,'view'],[470.219,89.952,-.103,'phone'],
       [478.787,89.267,-.294,'view'],[492.381,89.715,.199,'coffee'],
       [509.274,110.469,-1.457,'browse'],[513.482,141.333,-1.651,'view'],
       [513.367,145.829,-1.674,'coffee'],[484.756,151.418,2.93,'phone'],
       [500.341,151.332,-3.119,'view'],[506.723,151.599,-2.698,'coffee']
     ].map(([x,z,yaw,role])=>({x:x-nx-u,z:z-nz-v,y:k.height(...point(x,z)),yaw,role}))
     const shape=b.poly.map(([x,z])=>CityGeo.rotate(x-b.x,z-b.z,-b.ry))
     p.walk=(x,z)=>{
       x+=u;z+=v
       // The cane mat and inner landing stay level. Follow the three
       // short outer treads only, without a step pop at the lintel.
       if(z>=-1.66&&z<=.06&&abs(x)<2.18)return ny-.318*min(1,max(0,(-z-.751)/.896))
       return newsClear(x,z)?ny:null
     }
     p.block=(x,z)=>abs(x)<51&&abs(z)<30.2&&CityGeo.contains(shape,x,z)&&!newsClear(x+u,z+v)||
       abs(z+v+nz-151.519)<.494&&plantpots.some(a=>hypot(x+u+nx-a,z+v+nz-151.519)<.465)
   }
 }
}
const tags=['LEXINGTON AVENUE','42ND STREET','43RD STREET','CHRYSLER BUILDING','405 LEXINGTON AVENUE','INFORMATION','A    •    2–16','B    •    17–29','C    •    30–50','D    •    51–71','DIRECTORY','THE NEWS','220 EAST 42ND STREET','THE EARTH','WEATHER','THE SOLAR SYSTEM','TIME ZONES','PACIFIC OCEAN','ATLANTIC OCEAN','INDIAN OCEAN','LONDON','TOKYO','ROME','MEXICO CITY','PARIS','CAIRO','SAN FRANCISCO','SYDNEY','MOSCOW','NEW YORK','885 SECOND AVENUE','777 THIRD AVENUE','780 THIRD AVENUE','TURTLE BAY','HE MADE SO MANY OF THEM','ELEVATORS','THE LEXINGTON','525  LEXINGTON']
const red=0x854735,black=0x211e21,ink=0x19181b,night=0x332a25,brass=0xb08a50,ivory=0xf0dfb5,iron=0x303631,gray=0x554b42
function texture(k,c,key,w,h,fn,props={},tile=0){
 if(c[key])return c[key]
 let map=k.tex(w,h,fn,true)
 if(tile){map.wrapS=map.wrapT=k.T.RepeatWrapping;map.repeat.set(tile,tile)}
 return c[key]=new k.T.MeshStandardMaterial({map,roughness:.488,...props})
}
// Precompute the News Building's book-matched mineral sheets in narrow
// scanline bands. Nothing reaches the common cache until all 256 rows
// are complete. Abandoning a distant stream job leaves no partial tiles.
function mineral(k,c,schedule){
 const r=k.rng(196629),ns=Float32Array.from({length:256},()=>r()*2-1)
 const grain=new Int16Array(65536)
 function noise(x,y){
   const u=x|0,v=y|0,a=x-u,e=y-v,l=(v&15)<<4,h=((v+1)&15)<<4,m=u&15,n=(u+1)&15
   return ((1-a)*ns[l+m]+a*ns[l+n])*(1-e)+((1-a)*ns[h+m]+a*ns[h+n])*e
 }
 for(let row=0;row<256;row+=32)schedule(function mineralGrain(){
   if(c.grain)return
   for(let j=row;j<row+32;j++)for(let i=0;i<256;i++){
     const x=i/16,y=j/16,cloud=noise(x,y),chip=noise(x*4,y*4),grit=r()-.5
     const wave=(x*3-y)*.125+.5093*cloud+.124*chip+.051*grit,vein=abs(wave-round(wave))
     grain[j*256+i]=10*grit+18*cloud+8*chip+(vein<.024?68:vein<.045?-27:vein<.097?19:0)
   }
   if(row===224)c.grain=grain
 })
}
function stone(k,c,key,b,repeat=1/3,diagonal=false,schedule=fn=>fn()){
 if(c[key])return c[key]
 if(!c.grain)mineral(k,c,schedule)
 let img
 for(let row=0;row<256;row+=64)schedule(function mineralSheet(){
   if(c[key])return
   const grain=c.grain,d=img??=new Uint8ClampedArray(256*256*4)
   for(let j=row;j<row+64;j++)for(let i=0;i<256;i++){
     let qs=grain[((j+b[0])&255)*256+((i+b[1])&255)]
     const joint=diagonal?(i+j)%64===0||(i-j)%64===0:i%128===0||j%128===0
     if(joint)qs-=47
     if(diagonal)qs=.54*qs-((floor((i+j)/64)+floor((i-j)/64))&1)*13
     let m=(j*256+i)*4
     for(let a=0;a<3;a++)d[m+a]=b[a]+qs
     d[m+3]=255
   }
   if(row===192)texture(k,c,key,256,256,ctx=>{
      const data=ctx.createImageData(256,256)
      data.data.set(d);ctx.putImageData(data,0,0)
   },{roughness:.319,metalness:.069,emissive:diagonal?0x271a0d:0x120704},repeat)
 })
 return c[key]
}
// Original relief and lettering. The built-up height drawing supplies
// both the silhouette of the carved granite and small chisel shadows.
// No source photograph, Web font or height map is loaded at runtime.
function dailyPlate(k,c,phases){
 if(c.printworks)return
 const T=k.T,seed=k.rng(1930037),W=1024,H=1792,rh=704
 const heights=new Uint8Array(W*rh)
 let pixels
 const granite=k.tex(W,H,g=>{
   const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
   const curve=(x,y,w,h,c,a=0)=>{
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
   }
   const poly=(col,...p)=>{
     g.beginPath();g.moveTo(p[0],p[1])
     for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
     g.closePath();g.fillStyle=col;g.fill()
   }
   function label(t,x,y,w,h,c,font='Arial',weight='bold'){
      g.textAlign='center';g.textBaseline='middle'
      g.font=weight+' '+h+'px '+font;g.fillStyle=c;g.fillText(t,x,y,w)
   }
   const grey=n=>'rgb('+n+','+n+','+n+')'
   const grad=(h,...colors)=>{
     const c=g.createLinearGradient(0,0,0,h)
     colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v))
     return c
   }
   function zone(x,y,w,h,fn){
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
      fn(w,h);g.restore()
   }
   function skyline(){
      fill(0,0,W,rh,grey(91))
      for(let [d,n] of [[6,47],[11,102],[17,54],[23,75]])fill(d,d,W-d*2,rh-d*2,grey(n))
      // The rays converge behind a stepped rendering of Hood's tower.
      zone(27,155,970,481,()=>{
         fill(0,0,970,481,grey(58))
         for(let i=0;i<25;i++){
            const a=i*PI/25,b=(i+.723)*PI/25
            poly(grey(72+i%3*6),485,268,485+818*cos(a),268-818*sin(a),485+818*cos(b),268-818*sin(b))
         }
         curve(485,251,159,159,grey(72))
         for(let layer=0;layer<2;layer++){
            let x=1
            while(x<970){
               const w=22+floor(seed()*41),y=floor(121+seed()*131+layer*68)
               const t=78+layer*27+floor(18*seed())
               fill(x,y,w,326,grey(t))
               fill(x,y,6,324,grey(t+11))
               fill(x+w*.68,y,w*.32,312,grey(t-7))
               fill(x+6,y-11,w-11,12,grey(t-2))
               fill(x+11,y-22,w-22,25,grey(t+5))
               if(seed()>.32)fill(x+w*.58,y-56,2,39,grey(t+2))
               for(let j=9;j<w-6;j+=7)fill(x+j,y+4,2.6,168,grey(t-8))
               x+=w+1
            }
         }
         for(let j=0;j<6;j++){
            const w=[197,164,130,104,71,56][j],y=[251,199,94,68,38,14][j]
            fill(485-w*.5,y,w,425-y,grey(103+j*4))
            fill(485+w*.24,y,w*.26,425-y,grey(97+j*4))
            for(let i=0;i<w-3;i+=7)fill(486-w*.5+i,y+3,3,419-y,grey(117+j*4))
         }
         for(let j=0;j<6;j++)fill(478+j*3,11,1,41,grey(131))
      })
      // Wide stepped letters sit in the stone itself. Their lowered
      // faces catch shadow, while the upturned lower edges catch sun.
      const text='THE NEWS',dx=111
      for(let [d,n] of [[6,128],[0,26]]){
         for(let j=0;j<text.length;j++)label(text[j],510+(j-3.5)*dx,94+d,105,133,grey(n),'Arial Black, Arial')
      }
      fill(26,638,972,3,grey(119))
      fill(26,641,972,33,grey(105))
      for(let [d,n] of [[3,139],[0,27]]){
         const line='HE MADE SO MANY OF THEM'
         for(let j=0;j<line.length;j++)label(line[j],512+(j-(line.length-1)/2)*37,660+d,33,32,grey(n))
      }
   }
   function citizen(x,y,scale,kind,facing,h){
      g.save();g.translate(x,y);g.scale(facing*scale,scale)
      const low=grey(h-13),base=grey(h),lit=grey(h+11),high=grey(h+21),dark=grey(h-25)
      const left=kind%2===0,turn=kind%3===0
      // Overlapping shoulders and folded lapels. Height changes at the
      // collar distinguish the profiles from the buildings behind them.
      poly(base,-54,205,-48,79,-34,62,-15,53,4,49,31,58,48,76,54,205)
      poly(low,-54,205,-48,80,-36,69,-29,101,-35,147,-22,205)
      poly(lit,51,196,48,86,38,69,28,71,35,132,28,205)
      poly(high,-31,63,-20,52,9,57,13,118)
      poly(low,22,55,34,66,17,84,25,90,12,126,2,77)
      poly(dark,-5,69,6,64,12,71,8,80,16,117,0,85)
      if(left){
        poly(high,-31,65,-19,53,5,91,-19,76,-24,82)
        poly(lit,-42,99,12,125,25,112,36,123,16,143,-42,119)
        poly(high,-12,125,28,98,46,115,5,144)
        fill(12,112,17,4,low)
      }else{
        poly(low,-39,85,-18,98,-13,152,-42,135)
        poly(lit,-8,97,28,108,29,143,-15,131)
        poly(high,-18,103,-6,102,1,117,-22,126)
      }
      fill(-12,36,26,23,base)
      poly(low,-14,31,14,35,8,53,-10,58)
      // Irregular, faceted cheek, neck, nose and ear, with a few
      // frontal readers breaking up the left and right silhouettes.
      curve(0,18,22,24,base)
      poly(lit,-18,19,-8,4,17,5,21,17,25,28,20,31,16,46,7,48,-8,42,-15,32)
      if(turn){
         poly(high,-3,17,5,22,7,31,-4,31)
         curve(10,20,5,2,low);curve(-9,21,5,2,low)
         curve(0,38,7,1.5,low)
      }else{
         curve(11,20,6,2,low);poly(high,18,19,27,29,15,28)
         curve(14,37,5,1.9,low);curve(-11,25,6,8,base)
      }
      if(kind%5===1){
         curve(-11,4,22,17,high,-.417)
         curve(-20,21,14,24,base,.394);curve(-22,32,12,19,lit,-.448)
         curve(-14,11,25,8,lit,-.446)
      }else if(kind%5===4){
         curve(-2,6,26,18,high)
         poly(base,-23,-4,25,4,28,14,-28,10)
         fill(-29,8,62,4,dark)
      }else{
         const h=kind%4*4
         poly(base,-27,8,-22,-6-h,-8,-11-h,16,-8-h,21,6)
         fill(-24,1,48,6,low);curve(1,7,36,5,high,-.122)
         if(kind%3===1)fill(-17,-7,19,2,lit)
      }
      g.restore()
   }
   function citizens(j){
      zone(27,151,970,483,()=>{
         const count=[23,18,12][j]
         for(let i=0;i<count;i++){
            citizen((i+.5)*970/count,278+41*j+28*seed(),(.5+j*.227)*(.915+seed()*.187),
              floor(9*seed()),i%5===3||i>=count*.5?-1:1,126+j*29+floor(seed()*9))
         }
      })
   }
   function carve(i){
      const data=pixels.data,y=i>>10,x=i&1023
      const h=heights[i]
      let diff=0,cavity=0
      if(x>7&&y>7&&x<1016&&y<rh-8){
         const dx=heights[i+2]-heights[i-2],dy=heights[i+2048]-heights[i-2048]
         const left=heights[i-6],up=heights[i-6144],right=heights[i+6],bottom=heights[i+6144]
         diff=min(62,max(-66,dx*.74+dy*1.11+(right-left)*.366+(bottom-up)*.511))
         cavity=max(0,(left+up+right+bottom)*.25-h)*.647
      }
      // Broad tool marks fade into the polishing of the monumental
      // lettering. The shallow cuts and bevels are below the mesh scale.
      const n=(Math.imul(i,16466797)^(Math.imul(i,29048731)>>>14))&255
      const a=135+h*.278+diff-cavity+(n-127)*.137-(h<52?58:0)
      data[i*4]=a+11;data[i*4+1]=a+1;data[i*4+2]=a-15;data[i*4+3]=255
   }
   function frieze(){
      zone(0,704,1024,124,(w,h)=>{
         fill(0,0,w,h,grad(h,'#634e36','#271e19','#403426','#29241b','#876341'))
         for(let [y,col] of [[4,'#bc9e67'],[9,'#281e1a'],[111,'#675338'],[116,'#c4a576']])fill(0,y,w,4,col)
         for(let i=0;i<8;i++)for(let [dy,c]of [[4,'#171b17'],[1,'#a07f50'],[0,'#d1ab6b']]){
            g.save();g.translate(i*128+64,62+dy);g.strokeStyle=c;g.lineWidth=dy===0?1.6:4.7
            for(let d of S){
               g.save();g.scale(d,1)
               g.beginPath();g.moveTo(-3,-49);g.lineTo(31,-21);g.lineTo(61,-49)
               g.lineTo(61,-5);g.lineTo(36,18);g.lineTo(23,43);g.lineTo(13,24);g.stroke()
               for(let j=0;j<3;j++){
                  const x=12*j
                  g.beginPath();g.moveTo(14+x,38)
                  g.bezierCurveTo(17+x,11,30+x,5,27+x,-18)
                  g.bezierCurveTo(25+x,-7,8+x,-7,4+x,18);g.stroke()
               }
               g.restore()
            }
            g.beginPath();g.arc(0,-4,22,0,tau);g.stroke()
            for(let j=0;j<8;j++){
               g.save();g.translate(0,-4);g.rotate(j*PI/4)
               g.beginPath();g.ellipse(0,10,3,9,0,0,tau);g.stroke();g.restore()
            }
            g.restore()
         }
      })
      zone(0,828,728,76,(w,h)=>{
         fill(0,0,w,h,grad(h,'#443b31','#171613','#262424'))
         label('THE  NEWS  BUILDING',365,41,674,62,'#85613b')
         label('THE  NEWS  BUILDING',364,38,674,62,'#fff1c2')
      })
      zone(728,828,148,76,(w,h)=>{
         fill(0,0,w,h,'#211c17');label('220',74,40,119,61,'#e7c488')
      })
      zone(876,828,148,76,(w,h)=>{
         fill(0,0,w,h,'#201f1f');label('220 E 42',74,39,138,32,'#e3d6b9')
      })
   }
   function brickwork(){
      for(let k=0;k<4;k++)zone(k*256,904,256,182,(w,h)=>{
         const light=['#ad7763','#b48164','#a45d44','#a3654e']
         const dark=['#3e2c29','#483432','#36282a','#503732']
         fill(0,0,w,h,'#927665')
         for(let j=0;j<12;j++)for(let i=-1;i<10;i++){
            const x=(i+j%2*.5)*32,y=j*15.25
            const a=abs(x+16-128)/30,b=abs(j-5)
            const hi=k===0?b<2:k===1?(floor(b+a)%3===1):k===2?(b<a||a<.517):abs(a-b)<1
            const c=hi?light:dark
            fill(x+1,y+1,30.8,14.15,c[(i+j+3)%4])
            fill(x+1,y+13,30.5,1.6,'#120f132e')
         }
         fill(0,0,256,6,'#080c113c')
      })
   }
   function signs(){
      const signs=[
        ['Partners in Care','#193142','#fff8e7'],['cibo','#514271','#fff9d5'],
        ['T H E   N E W S','#332c22','#d2b682'],['CLUB  CHAMPION','#20252b','#e8e7d9'],
        ['LOADING   •   41 ST','#231e18','#ece1bc'],['NO PARKING','#fff5e4','#ad241b'],
        ['DELIVERIES','#222a30','#e7e3d3'],['SERVICE  ENTRANCE','#312c27','#f1e9d9'],
        ['220  EAST  42ND  STREET','#27231e','#dac596'],['2  2  0','#1a2731','#e2e3de'],
        ['COFFEE  &  TEA','#213833','#f0e0c3'],['B R E A K F A S T','#633628','#f4d597']
      ]
      for(let n=0;n<signs.length;n++){
         let [t,b,c]=signs[n],big=n===1
         zone(n%3*340,1086+floor(n/3)*64,340,64,(w,h)=>{
            fill(0,0,w,h,b)
            label(t,170,33,w-19,big?61:n<3?43:34,c,big?'Georgia':'Arial',big?'italic bold':'bold')
         })
      }
      // Vertical blade beside the canopy on Second Avenue.
      zone(0,1342,88,194,(w,h)=>{
         fill(0,0,w,h,'#26375b')
         for(let j=0;j<4;j++)label('cibo'[j],44,24+j*46,68,51,'#ffd26c','Georgia','italic bold')
      })
      zone(88,1342,936,194,(w,h)=>{
         fill(0,0,w,h,grad(h,'#f8d293','#705041','#1b2222','#30241f'))
         for(let k=0;k<15;k++){
            const x=k*63
            fill(x,0,6,194,'#382e26')
            fill(x+12,61,42,87,k%2?'#241e18':'#3b2b21')
            fill(x+15,52,35,6,'#f9dfa5')
            for(let i=0;i<7;i++){
               const hue=['#ac7454','#deac69','#976047','#915849','#b09762']
               fill(x+12+i*6,76+seed()*24,5,51,hue[floor(seed()*5)])
            }
            fill(x+3,129,62,19,'#624337')
            fill(x+3,126,58,5,'#ffdb91')
            fill(x+3,159,60,32,'#261b19')
            fill(x+12,161,42,6,'#94694f')
         }
      })
   }
   function clubWall(){
      zone(0,1536,1024,64,()=>{
         for(let k=0;k<6;k++){
            const x=k*170
            fill(x,0,170,64,'#1a262c')
            fill(x+3,49,164,5,['#61987b','#a15238','#649fce'][k%3])
            label(['IRONS','SHAFTS','DRIVERS','WEDGES','FITTING','PUTTERS'][k],x+85,27,155,31,'#f9f5e3')
         }
      })
      // A golf range on the simulator screen, a reception notice board
      // and a handwritten menu share the last row of the shop page.
      zone(0,1600,512,192,()=>{
         fill(0,0,512,192,grad(192,'#376491','#c9dfe9','#557942'))
         for(let j=0;j<9;j++)curve(seed()*512,68+seed()*25,48,6,'#cfe1e9')
         for(let j=0;j<160;j++){
            const x=seed()*512,y=101+seed()*14
            curve(x,y,4+seed()*9,14+seed()*29*abs(x-256)/256,j%3?'#2d5540':'#376253')
         }
         fill(0,106,512,86,'#337440')
         for(let j=0;j<10;j++){
            const y=107+j*j,p=21+j*j*2
            fill(256-p,y,2*p,2*j+2,j%2?'#739e41':'#68943e')
         }
         curve(177,146,48,7,'#d7c09b');curve(359,124,51,4,'#d7cba4')
         fill(255,82,2,32,'#f0eee0');poly('#d95239',257,82,269,88,257,92)
         fill(0,171,512,21,'#243632')
         label('F I T T I N G   S T U D I O',256,181,198,14,'#d9e8c7')
      })
      zone(512,1600,256,192,()=>{
         fill(0,0,256,192,'#1c4457')
         fill(5,5,246,182,'#f7f7ec')
         for(let j=0;j<3;j++)curve(109+j*19,35,13,17,['#73a38f','#39708d','#97b386'][j],(j-1)*.45)
         label('Partners in Care',128,73,224,27,'#1b4256')
         label('W E L C O M E',128,106,187,15,'#338995')
         fill(39,124,178,3,'#7eaea5')
         label('Reception',128,151,185,20,'#284959')
      })
      zone(768,1600,256,192,()=>{
         fill(0,0,256,192,'#aa8c6c');fill(5,5,246,182,'#29252c')
         label('cibo',128,30,116,38,'#f8ecd0','Georgia','italic bold')
         label('P R A N Z O',128,62,185,14,'#c8b188')
         for(let j=0;j<3;j++){
            const y=87+j*31
            fill(36,y-13,186,1,'#846d58')
            label(['Burrata','Rigatoni','Tiramisù'][j],128,y,174,20,'#f7eacb','Georgia','italic')
         }
      })
   }
   phases(skyline,...[0,1,2].map(i=>function pressCrowd(){citizens(i)}),
     function stoneProfile(){
        pixels=g.getImageData(0,0,W,rh)
        const d=pixels.data
        for(let i=0;i<heights.length;i++)heights[i]=d[i*4]
     })
   for(let j=0;j<rh;j+=32)phases(function chisel(){
      for(let i=W*j,to=W*(j+32);i<to;i++)carve(i)
   })
   phases(function stoneImage(){g.putImageData(pixels,0,0);pixels=null},frieze,brickwork,signs,clubWall)
 },true)
 let done=false
 function cancel(){
   if(done)return
   done=true;granite.dispose();granite.image.width=0
 }
 k.onStageCancel?.(cancel)
 phases(function pressPublication(){
   if(c.printworks)return cancel()
   const art=new T.MeshStandardMaterial({map:granite,roughness:.673,metalness:.046})
   // Retain the vertex heights only. The full drawing buffer is never
   // needed again once the carved shading has been transferred.
   const cols=k.eco?41:71,rows=k.eco?30:52,profile=new Uint8Array((cols+1)*(rows+1))
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const v=round(1+j/rows*700)*1024+round(1+i/cols*1021)
      profile[j*(cols+1)+i]=round((heights[v]+heights[v-2]+heights[v+1]+heights[v+1024]+heights[v-1024])*.2)
   }
   c.printworks={art,profile,cols,rows}
   done=true
   k.prepare?.queueTexture?.(granite)
 })
}
function prepareNews(k,b,lod){
 const c=k.shared.tBay||={}
 // These tasks are intentionally sequential, so all three stone colours
 // consume one deterministic mineral stamp and one allocation per sheet.
 const schedule=k.phases
 schedule(
   function limestone(){stone(k,c,'newsStone',[181,165,142],.254,false,schedule)},
   ...(!lod?[
     function marble(){stone(k,c,'daily',[166,150,128],.34,false,schedule)},
     function onyx(){stone(k,c,'nero',[59,49,45],.34,false,schedule)},
     function newsLettering(){titles(k,c)}
   ]:[]),
   function newsFacade(){draw(k,'news',lod,b)}
 )
}

function titles(k,c){
 return texture(k,c,'titles',1024,1216,(ctx,w,h)=>{
   ctx.textAlign='center';ctx.textBaseline='middle'
   for(let i=0;i<tags.length;i++){
     let x=(i%2)*512,y=floor(i/2)*64
     ctx.fillStyle='#fff5d0';ctx.font=i===11?'bold 74px Georgia':i<6?'bold 57px Georgia':'bold 55px Arial'
     ctx.fillText(tags[i],x+256,y+33,493)
   }
 },{alphaTest:.247,emissive:0xb78648})
}
 // Coastlines simplified from Natural Earth 1:110m public domain vectors.
 const coastline='DQBpC9BoCjByC8B0.VEB4VRBzVXBkUPBaTqBeUhB4.JMClJlClJWCfI-Cj.RbC-RYCyRBCvQiCwQaC3Q3C8Q7DNRJDT.S-ECScD8SWD1SbDuR3DcSeDBSoCjRGCGQECFQnB5P9B0P8BsQWBhSzBMTCBEUWBTVcBPXrBhXfBrWkBpWiB1ZZCVZrCbZjChZuCpahC7a-C3bDC_cGC4dVDJd0DAeODIgXDDhIDLhbDXiKDKkpDyluDcmJDim5DdnBDQmuDFm7DBmvC1nDCxnrDJoQDNpEDkpsDkp4DuqJDkrGDirtDksMD0suDnt4Dxu2DjvYDrxMDuxPD3xnDmy3DnzYDY0PDW1YDC24C32lCj2FCc1sCK1rCB13B22OBw1aBs1GBb2mA-4QA14QAAAAAAAAA1AJA7A4A3BkA9DbAuFxAyFzA2EIA_EPBQDoBZEmBXFQBhExBqD3BtDbB4DYCDEfB-FTCHFSCSHACdJNCbKVCjKlCZLUCUMfCXMHCfL7CuNFCkODCnOMCuPZChPlCpQbChRmCvRbDLRmDbRjDjSSD-TMEJ.RjFqR-FhRUFZQdF0RBFnRTF3.nHGTm3GSm5GenJGZ.y2HszTHrzPHUy8HRyvHo.3KHr3WHn3HHS3LHN27HK2lGy2LG22OHB2xHW3BHq.3aIa3wIJ4BIL38H830H93gHj3bHn3dH13SH53bIO3GIr3XIj.j9L8kALnj5LnjfKLjOKEjAKKi5KnjEK7jELijlLyj0MM.ykL6y2LuzALGzYK4zhKlzrKk0DJ_0IJr0BJIzkIOy_H-yxIEyyIJykIAyGIIx8IbxtIgxuIsxgIjxqI7xYInxHI-wpJJv1JCvdIxu3IwukIluGIuuNJIt1J_t6J7t2KEt-J9t2KQt9Kqt-KjuXK1vBK_vWLgvfLZvbLevxL2v_L6wYLuwiMHw2MLwuMTw0MVxRMKxdMNxiMIxTLuyCLTyNLgyZMZ.vkMfvbMevrMtwBMw.tGNAtcNDuNMwuCMssmM_stNJ.z4NNzmNFzTNLzlNSzsNNzzNaz7NZ.whNlwkNdwHNiwJNo.xFN4xINoxTNixbNtxvNzyuNdzMNHzIM6zrMazPMfyvM4yaMnx3MzxoMwxzM7xrNOxBNhw6NbwwNoxBNuwyNuwhN7w0OA.vsOSvdOGu6OGvBN2vZN-vHNxvYNPvONPvTNXvHNWvCNqu7Nnu8NNuyNOuzNhusNou4OKvBOR.wPOPwJN7wCOOwHOa.sqNJsfNJsKNarBO7rXO4sWOFsSN9stNl.ujOWuuONuiOMuRNctWNntLN_tROYtgOXtiOftyOjuXPJuwO6udOk.v4PYv5PMv2PDvyPNvuPIvuO8viPCvcPSvLPMvbPbvePWvvPevuPm.o0PCorPAonPIopPmo6PP.vgPrvWPevQPlvVPxvbPxvZPrvhP0.upPhucPYuzP2u1Pu.vvP-vyPyvqP1voPpvjQC.vFQ9vOQ9vRQvvJQjvJQTvgQOvhQBvVQMu-QPvCQVu5Qau3Qou7Qku_Q9.QyRLRMRIRdQ-RFQ8Q-Q0QfQ7Q1Q_QqRI.tXQ_tHQ9tGRGtcRN.PrRoQiRPP-RLQFRQP1RcPWRmO2RfPRRs.vERou_Rgu5RwvHSBvMR-.xKTZxGTQw0TOw5TZ.dkUgdpUMdgUJdaUe.yKT3yDTjxkTexWTTxPTewmTXwwTPwpS_weS-wgTHwWTRw2TmxVTnxfT5xmT0x6UCx_UayOUiyTUM.doUqdkUiddUrdmUy.ynU-y1VAy3U1ygUoyQUvyLUkyAUkx-UuyOU2yUVM.SLVWScVUSTVQSEVX.I1VpIfVsIEWAIeV7.TXV_TQV2TxVwTuVpT1VrT6VfT1VXTqVYTqViTeVZTVVgS3VgTKV_TeWI.HZWgHjWhHgWWHoWOHVWa.ykV_yvVuygVxyaVjyjVRybVXyVVQyWWCyQWLyRWZyaWeyWWi.bEWPakWKasWVanWfbFWsbPWm.EOW_EEW7D9XDEXXE.bqXObfXEb0XFbpW0bzWzcNWVcZWTcWWFbUV4bOV6bmWGbTWMbeWPbaWbbpWabrWgbYWobWWybQWtbLW8bWXO.O0YVPnYBPJYFOxX7OgX_OtYV.Z3YdZ1YWaAYPZNX_YkYEYuYIYYYNYqYSYVYUYrYcY6YV.AyYeBRYhBlYYBLYSBGYHAQYSANYZABYXAGYSAAYOAAY2AzYk.ANZJAAZIAAZPAYZN.N_Y7N-YxOMY5OeYkOwY0OxY_POY9PbY4PUYtPbYoPHYcOuYeOfYMNkXwNVXRNkXQNtW_PRWrPTWZPpWEP2WSPqWnQLW5P3XQQDXbP7XzQmX0RQXnRTXSRkXKSCXfSiW-SeW3TLWmTaWZTbWNSwV6RwV6RBVYR9VwSGVrR9VlSDVSShVPSrVaSyVPR6U3RzU4RyVBSEVJRpVHRFUyRMUkQnUdQ5UdQkUcQbUJQVUPQZUEQRT4QNUMQNUBQGUCQTToPbS-PnSRPkSAPXSHPLSnO_SxO1SsOoS0OMSzOMSpOCSnNeStNCSfM6SWM1RkNFRFNYQ5NwQ_N8RFOBRWOhRbOPQjO2QkPGQdPCPzPaPcPsPkQIPaQbPzQ6QARBP9Q5P2Q7PfRCPnQ-PyRNP-RePuR_PpSdPvSVPsSYPnTNPATsO-UHOuUUOVUQODUiOCUiN4UqN-VHN0VKNpV4NnWkNRWtM7WpMqWFMBV_LRVvKpVkKeVKKaUsKLUjKBUfJlTuIsTWInTAIxTQITS4IBSZIASbHtSVHqR9HpR-HfSNHaR8HRR4HCRnG8RkG1R4GsR0GjRVGJReF5REFzRCFqQbF5QUGdQjGvQUGyQgHLQsHHQxHcQqHfQnHSQhHUQsH7QoIQQ-JARKK-Q9LWQQLyPqM8PcNHPaNVPqNpPeNuPfN5QFOqP6PXPsPdPjPVPoPPPfPMOvPnOvPzOdQJN4QPNVQmNCQhL9Q7LpRLLrRaLkRoKmSmKdS8KMTCKNSyLCRsK8RoKmR7KlSIKJSZKSSiKFSsJzTOJSTeIsUXIxVLIpVmI5VkI-VbI8VuIOWAIJWPH9WUHLXJFJXlE-XjFAXcEbXUEmXpEEXWELXRECXJDYW0CYWkDfXEDmXRC0XPC1XYCiXaCLXrCaX7DAYCC5YIDAYMCWYIB3YVCbYeC3YZCEYwC1ZDDqZOGzY1H2ZCH9Y-IHZFIeY7IsZCItY6JJY-KVYwKHYrK9YsLHYmLSYrLIYvLOYzLiY0MRYoMwYqMuYwM3YyNHYuNHYlNaY3NDZBNEZMNQZTN1ZCNsY9.KSZfKNZbK9ZeLOZRLTZVLMZfLfZfLqZbLzZKMVY8MFY7MIY0LkY4KbYxJzZAKkZEJtZFJoZJJ_ZNJeZQJtZb.OmZgOuZZPRZmPiZbPhZVP-ZbQjZNQ2ZQRqY4RYYzSdYhSJYORtYcRgYbRfYVSBX-R-X3RYYBRyXvRCX5QcYLP_YGP2YKP9YRQkYTQvYpPyZCO3ZAOFZMOCZWOKZfOuZm.McZmM6ZmMzZeNDZaNBZRMnZOMHZZMcZbMRZi.NkZcNOZVNIZiNXZpN_Zn.JTZOI5ZJIdZTIxZlInZrJwZqKFZjJgZZ.yzZ4yrZwx2ZuxiZ1x0Z9.MvaDM3Z_MyZyMHZ4MGZ_.LOZ-LnZ3KmZsKVZvKqZ0JvZ0KGaBLFZ3K3aA.lHZHkhZIkLZUk3Zuk0ZzlsZ_m5aBlRZrkyZYk0ZP.NVaHN0aEOMZ4PdZ5PqZxOGZtNsZwNdZ_M9aE.J-aMJ1aBI7Z9JhaL.s2aGt9Z6tOZqvYZevZZlv-ZkwOZewTZYwNZUwpZIwzZSx_ZPx3ZYyFZczfZW0CZI0-ZJ1FY91RY62WY82oYz20Y22sY92xZB3lY_4QY24QYO32YK4KX64IXz3RXt2vXb2hXi1rXb1cXK1oXE1nW21ZWt1dWp1MWj1IWY05WW0oWC0aWu0fW81tXn11X21JXh1BXu0nXq0OXa0WXTzxXQzxXXziXZyWXSxPWnxuWex_WiyOWOyBVoxuVTxNU2w_UwwzU1wDUSwXT0wTTjv5Tcv1Tzv9T1vnUBvtUQvjUTvDUJvOUYvIUdukUMufUHutT6vQT7vRT1uwThvLTBvFS3vNSuvJSeurR5uPRotcRatYRPtTRPtTRatFRdsrRKspRDtJQdtNQKtMP5skPasjPnsTPusKP-r4QCr6QKrxQKroPgsOO7saORr-OgrxPFrhPYrfPSrkP2rUQtrCQhq2Qkq3Q6qaRoqRRoqPRepuRbppROo-QqorQjonPsoPPUnnQkneRanJRVmgSClvR_lGSFk9STkrSNkLSbj9SxjoSwkER8kGSIkMSGkOR0kkR1k8SMlAR2leRjlKROlJRBkxQwkUQokSQgjvQQi7QCiyQsiPRZiJRxhiSdhlSrhbSYhMSvhtRzhrRrh5Rgh_Q-iRQji5QAizP5jGPskHP8kGPujlOuibNqiQNViMNDidMYigLxiTLdhkK-hsKXhOKDhKJkgiI8gKIxfqIxfMIofAIve-JHegJ1eXKnd-LPd-LmeRMZd_NSdgN5dmOpddO0dDOvczPDb0OzauO0aMPNZ0PxZiP-ZYQXZjQlZnQ5ZeRfZ4SLaoSvarTKbDTZbNTqbyTkcXTydnT6d3T1dvTWfHSzfRS6fRTGffTMgpS5g-TAhaS6hwTehyTzhNTtgcTzgOUPgsUghXUoiHUdicUeipUoh3VIiPVdhmVThzVHhbVAhNVJhVVRg7VWgoVFgdUugoUfgQUWgBUdf1Ubf8UVf3UUfqUXf4T9fvT_fwTwfpTwfKUXfLUleLVNeDVKeGU9fBUWexUYesUSezUJepUAeiUUdhVAdJUzcnUzcmUncQUecFUNcJUHbzTzbcTzbSTrbHT1avT1aqUya4U5b1U2b6U8b8VQbbVkbaVrb4Vqb1V2b-VxcVV5cYWBcuWIc3WXdZWbdgWgdZWvddW_dyXFdvW9d1W5dpWvd1WgeFWleVWee4WpfNWkfdWsfgXCf5W-f8XMfxXUgrXcghXhftXafdXjffX8gGYPf3YYfmYVfeYIe6X3ezXpfEXdewXPenW1eJWudwXXdcXLdBXOc6XwdxYJecYqfIY-f9ZKgiZMhBZFg0ZCg_Y8h1Y3ijYnijYgiIYYhUYehkYXhlYIh6YCh1YMh8YPiUYJicYMiWYTitYdi_YZjFYgi7YyjXYvjcYpjQYojQYijXYfkhY1kpY0kfYulUY1lfYvlrY1lgY7lmY_m1Ytm8YymlY7mjZKm8ZcneZcnWZOngZEneY2npYwnRYbncYan3YqnxYvn1Y2noY8nwZGnjZOn1ZVnzZcn9ZXn5ZNoEZMn_ZToQZXo3ZSotZkpsZnpkZtpwZzr4aAscaN.f_aPfXaNfeaPfYaTftaV.MfaTMjaPLsaUL2aXLpad.sjaTrqaPsFadsmaX.e_ahffaafGaWezaEenaEdwah.gGaogaalfuaee2an.rvaZq-aaqYanrHaxryai.OiahOuadN8aSNnaTNcaYNlaeNBamNZauNVawNsax.RbbDSea-RjazR5azRAaiQHadQVacQOaaQWaVPqaIP9aEPiZ-OJaBOIaGOaaIOVaPO2aLOYaUO1adOjanPWapOcapN0a3PvbD.X5bHY4a_XJa6Yra1YgawZqa3aOaxZAamZXalZDaYZDaMZPaGYvaCZCZ9ZEZ0Y5Z0ZGZrYwZqY4ZjYcZhYpZWYQZXYrZPYuZHYdZFYJZOYMZIYAZCYpZBXzYxXKYtWyYfV6YTVsX_VcX3VgXvVWXdUlXlUEYATsYkUFYzULY_TlY8ToZIUGZGTaZRTlZaS-Z3RbZ9Q-aGRsaKQraQR3aeR7aiRgalSaaxSVa2UQa8VLa1U0a-WGbH'
function draw(k,key,lod,b){
 const {T,box:B,plane:P,rod:R,group:G,sphere:E}=k,near=lod===0,far=lod===2,c=k.shared.tBay||={},rnd=k.rng(1930)
 const silver=c.silver||=k.mat(0xbfc1c3,.24,.49)
 const metal=c.copper||=k.mat(0xbb985f,.32,.424)
 const warm=c.warm||=new T.MeshBasicMaterial({color:new T.Color(2.95,1.678,.854)})
 const alabaster=c.onyx||=new T.MeshBasicMaterial({color:new T.Color(1.33,.699,.266)})
 const lamp=c.light||=new T.MeshBasicMaterial({color:new T.Color(1.08,.996,.761)})
 for(const m of [warm,alabaster,lamp])m.userData.noShadow=true
 const grade=(x,z)=>k.height(...point(x,z))
 const plane=new T.PlaneGeometry(),tmp=new T.Matrix4(),dims=new T.Vector3()
 function panel(x,y,z,w,h,art,angle=0,u=0,v=0,s=1,t=1,tilt=0){
   for(let j=0;j<4;j++)plane.attributes.uv.setXY(j,u+s*(j%2),v+t*(j<2?1:0))
   tmp.makeRotationFromEuler(new T.Euler(tilt,angle,0,'YXZ')).scale(dims.set(w,h,1)).setPosition(x,y,z)
   k.add(plane,art,tmp)
 }
 const sign=(id,x,y,z,w,h,a=0)=>panel(x,y,z,w,h,titles(k,c),a,(id%2)*.5+.001,1-(floor(id/2)+1)/19+.001,.498,1/19-.002)
 const beam=(x,y,u,v,z,r,m,d=r)=>B((x+u)/2,(y+v)/2,z,hypot(u-x,v-y),r,d,m,0,0,atan2(v-y,u-x))
 const post=(x,z,y,h,r,m,N=7)=>R(x,y,z,x,y+h,z,r,m,N)
 const circle=(x,y,z,r,d,m,n=24)=>R(x,y,z-d*.5,x,y,z+d*.5,r,m,n)
 const ring=(x,y,z,r,w,d,m,n=32,rot=0)=>{for(let i=0;i<n;i++){
   let a=(i+.5)*tau/n+rot; B(x+r*sin(a),y,z+r*cos(a),2*r*Math.tan(PI/n)+.001,w,d,m,a)
 }}
 function shadow(x,y,z,w,d){
   const mat=c.ao||=new T.MeshBasicMaterial({map:k.tex(64,64,q=>{
     const g=q.createRadialGradient(32,32,2,32,32,32)
     g.addColorStop(0,'#180a04ca');g.addColorStop(.43,'#180b0578');g.addColorStop(1,'#260c0200')
     q.fillStyle=g;q.fillRect(0,0,64,64)
   }),transparent:true,depthWrite:false})
   P(x,y+.012,z,w,d,mat,0,-Q)
 }
 function mesh(pos,inds,m,uv,colors){
   const g=new T.BufferGeometry()
   for(let [name,arr,n]of [['position',pos,3],['uv',uv,2],['color',colors,3]])if(arr)g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
   g.setIndex(inds);k.add(g,m)
 }
 function directory(x,y,z,w,h,a=0,lit=false){
   G(x,y,z,a,()=>{
     const paper=texture(k,c,'listing',256,384,(q,w,h)=>{
       const grad=q.createLinearGradient(0,0,w,h)
       grad.addColorStop(0,'#423d32');grad.addColorStop(.44,'#232021');grad.addColorStop(.86,'#373027')
       q.fillStyle=grad;q.fillRect(0,0,w,h)
       q.fillStyle='#fad793';q.textAlign='center';q.font='18px Georgia';q.fillText('D I R E C T O R Y',128,33)
       q.textAlign='left';q.font='8px Georgia'
       for(let i=0;i<27;i++){
         let y=56+i*11.6
         q.fillStyle='#ceb888';q.fillText(String(2+i*2).padStart(2,'0'),19,y)
         q.fillRect(44,y-6,64+rnd()*129,2.43);q.fillRect(218,y-6,18,2.83)
       }
     },{emissive:0x211807})
     B(0,0,0,w,h,.146,black)
     panel(0,0,.086,w-.159,h-.155,paper)
     for(let s of S){
       B(s*w/2,0,.05,.093,h+.11,.169,silver)
       B(0,s*h/2,.05,w,.081,.169,metal)
     }
     for(let i=-4;i<=4;i++)B(i*w/10,h/2+.091,.05,w*.09,.29-.044*abs(i),.095,silver)
     if(lit)B(0,h*.51,.137,w-.113,.049,.063,warm)
   })
 }
 function bank(x,z,a,count,w,style=0){
   G(x,0,z,a,()=>{
     for(let j=0;j<count;j++){
       const u=(j+.5-count/2)*w/count
       G(u,0,0,0,()=>{
         B(0,1.444,.023,2.095,2.888,.116,ink)
         B(0,2.99,.092,2.319,.213,.221,silver)
         for(let s of S){
           B(s*1.084,1.484,.113,.143,2.97,.216,silver)
           B(s*.994,1.433,.147,.038,2.82,.082,metal)
           B(s*.494,1.435,.092,.958,2.826,.06,style?0x635040:0x713b24)
           if(!style){
             for(let i=0;i<4;i++){
               const d=i*.163
               beam(s*(.047+d),.384,s*(.927-d*.43),1.936+.253*i,.134,.119,i%2?0xaa6135:0xd3974f,.017)
               beam(s*.049,1.04+.22*i,s*(.914-.14*i),2.696,.145,.031,i%2?silver:metal,.022)
             }
             for(let i=0;i<6;i++)B(s*(.12+i*.145),.274,.142,.03,.319,.031,metal)
           }else for(let i=0;i<5;i++)B(s*(.151+i*.161),1.447,.143,.027,2.735,.019,metal)
           B(s*.03,1.427,.149,.023,2.784,.021,brass)
           B(s*.41,3.127,.097,.451,.264,.067,metal)
         }
         circle(0,3.273,.154,.181,.063,black,12)
         circle(0,3.272,.196,.089,.024,j%2?lamp:warm,12)
         B(1.353,1.337,.092,.182,.387,.051,metal)
         for(let s of S)circle(1.353,1.338+s*.08,.128,.033,.044,s<0?warm:ink,8)
       })
     }
   })
 }
 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 // East 42nd Street's granite portal. All angles look out from +z.
 // The plate uses a single UV sheet for the deep panel, bronze grilles,
 // brick spandrels, street lettering and the old Second Avenue corner.
 const polished=0xb59f84,bronze=0x574434,burnished=0x856747,shadowed=0x302924,
     greyBlue=0x49606a,greige=0xc4b8a1,biscuit=0xdccfba,slab=0x92908a
 function strip(x,y,z,w,h,l,t,u,v,a=0){
    panel(x,y,z,w,h,c.printworks.art,a,(l+1.5)/1024,1-(t+v-1.5)/1792,(u-3)/1024,(v-3)/1792)
 }
 function type(n,x,y,z,w,h,a){
    strip(x,y,z,w,h,n%3*340,1086+floor(n/3)*64,340,64,a)
 }
 function flower(x,y,z,w,h){
    const n=ceil(w/6.204)
    B(x,y,z-.113,w,h+.071,.197,shadowed)
    for(let d=0;d<n;d++)strip(x+w*((d+.5)/n-.5),y,z,w/n-.006,h,0,704,1024,124)
    for(let t of S){
       B(x,y+t*h*.51,z+.032,w+.044,.067,.152,bronze)
       B(x,y+t*h*.54,z+.101,w+.053,.022,.036,0xb49465)
    }
    for(let i=0;i<=n*8;i++){
       const u=x+w*(i/n/8-.5)
       B(u,y,z+.035,.05,h*.962,.076,0x705439)
       circle(u,y,z+.089,.046,.052,metal,6)
    }
 }
 function relief(){
    const W=9.324,H=6.617,px=[],uv=[],ix=[]
    const {cols,rows,profile}=c.printworks
    const a=4.927
    B(0,a+H*.5,.475,W+.363,H+.177,.107,0x91826c)
    // Under daylight the broad forms cast real shadows as the player
    // crosses the street. Smaller incisions are baked into the panel.
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const u=i/cols,v=j/rows,h=profile[j*(cols+1)+i]
       px.push(W*(u-.5),a+H*(1-v),.566+h*.000934)
       uv.push((1+u*1021)/1024,1-(1+v*700)/1792)
       if(i&&j){
          const z=j*(cols+1)+i
          ix.push(z-cols-2,z-1,z,z,z-cols-1,z-cols-2)
       }
    }
    mesh(px,ix,c.printworks.art,uv)
    for(let s of S){
       const x=s*(W/2+.048)
       B(x,a+H*.5,.589,.156,H+.031,.231,0xb6a58d)
       B(x+.063*s,a+H*.5,.661,.042,H-.068,.076,0xd2bfab)
       B(0,a+H*(.5+.5*s),.548,W+.124,.108,.229,greige)
    }
    for(let t of [-4.682,-4.438,4.438,4.682]){
       B(t,11.59,.51,.153,.141,.379,slab)
       B(t,11.713,.527,.216,.117,.416,biscuit)
    }
 }
 function newsLight(x){
    // Glass blades broken by the original dark horizontal bindings.
    B(x,5.44,.652,.936,9.592,1.156,0x443529)
    B(x,5.653,1.165,.868,8.764,.419,0x33281d)
    B(x,5.733,1.353,.675,8.112,.216,alabaster)
    for(let s of S){
       B(x+s*.366,5.733,1.381,.045,8.167,.296,metal)
       B(x+s*.431,5.733,1.193,.094,8.276,.452,bronze)
       B(x+s*.401,5.733,1.027,.066,8.023,.167,warm)
       B(x+s*.195,5.733,1.468,.019,8.023,.024,burnished)
    }
    for(let i=0;i<=26;i++){
       const y=1.716+i*.309
       B(x,y,1.29,.952,i%5===3?.111:.047,.467,bronze)
       B(x,y+.012,1.547,.857,.022,.038,metal)
    }
    for(let j=0;j<4;j++){
       B(x,9.849+j*.126,1.152,1.014-.151*j,.196,.911-.167*j,burnished)
       B(x,1.569-j*.141,1.14,1-.124*j,.127,.936-.147*j,burnished)
    }
    B(x,.828,1.089,.439,.417,.45,bronze)
    B(x,.506,1.042,.186,.278,.217,metal)
 }
 function brassDoor(x,y,z,r,h,glass,gold){
    G(x,y,z,0,()=>{
       const dark=0x443324,warm=0x9a784d
       // Several concentric steps avoid an unbroken disc at the cornice.
       post(0,0,h-.052,.157,r+.137,dark,24)
       post(0,0,h+.073,.168,r+.144,gold,24)
       post(0,0,h+.197,.079,r+.071,warm,24)
       post(0,0,.01,.036,r+.049,warm,24)
       post(0,0,.037,.018,r-.058,0x413930,24)
       post(0,0,.047,h,.047,gold,8)
       for(let j=0;j<3;j++)G(0,0,0,j*tau/3+.344,()=>{
          const a=r*.49
          panel(a,h*.489,.012,r*.908,h-.298,glass)
          panel(a,h*.489,-.012,r*.908,h-.298,glass,PI)
          B(.965*r,h*.491,0,.069,h-.081,.073,gold)
          for(let u of [.153,1.014,h-.158])B(a,u,.016,r*.961,u<.3?.206:.091,.068,gold)
          for(let t of S){
             B(a,1.112,t*.105,r*.62,.031,.032,warm)
             for(let d of S)B(a+d*r*.288,1.113,t*.064,.036,.027,.093,gold)
          }
       })
       for(let s of S){
          for(let j=-2;j<=2;j++){
             const a=s*Q+j*.291
             G(r*sin(a),0,r*cos(a),a,()=>{
                panel(0,h*.49,.005,r*.292,h-.205,glass)
                B(0,.166,.011,r*.304,.194,.096,gold)
                B(0,h-.21,.021,r*.301,.219,.089,burnished)
                B(0,1.026,.009,r*.295,.048,.043,gold)
             })
          }
          for(let a of [-.737,.737]){
             const t=Q*s+a
             post(r*sin(t),r*cos(t),.027,h-.071,.059,gold,8)
          }
       }
    })
 }
 function vestibule(){
    const glass=k.finish('shopglass')
    // The side turnstiles sit outside the traversable centre passage.
    // Keep the gate and direction signs readable in a glancing view.
    for(let s of S){
       const x=s*2.861
       B(x,1.524,-.275,3.472,3.44,.106,0x34281e)
       B(x,1.566,-.173,3.354,2.997,.078,0x685238)
       strip(x,1.521,-.118,3.082,2.547,88,1342,936,194)
       brassDoor(x,.003,.179,1.111,2.794,glass,metal)
       for(let i of [1.222,1.612,4.056,4.553]){
          const w=i===4.553?.302:.097
          B(s*i,1.488,.352,w,3.072,.569,bronze)
          B(s*i,1.484,.644,w*.677,3.092,.067,metal)
          B(s*i,.173,.578,w+.085,.336,.292,0x8f6944)
          B(s*i,2.682,.657,w+.069,.119,.192,burnished)
       }
       // Brass panels folded back inside the centre door.
       G(s*1.333,0,-.093,-s*Q,()=>{
          B(0,1.506,.014,1.231,3.027,.053,0x685131)
          panel(0,1.568,.055,1.076,2.563,glass)
          for(let u of [-.576,.573])B(u,1.511,.082,.054,2.938,.059,burnished)
          for(let h of [.214,1.123,2.928])B(0,h,.079,1.087,.082,.062,metal)
          B(-s*.388,1.286,.153,.039,.932,.039,metal)
       })
       B(s*3.094,3.059,.352,2.653,.362,.379,bronze)
       strip(s*3.094,3.056,.589,.801,.354,728,828,148,76)
       B(s*3.415,-.213,.577,2.682,.423,1.921,slab)
       B(s*3.39,.009,.619,2.637,.061,1.969,bronze)
       B(s*3.396,-.241,1.53,2.72,.472,.071,0x6c5846)
    }
    B(0,3.299,.111,9.619,.273,1.282,ink)
    B(0,3.449,.413,9.708,.309,1.73,bronze)
    B(0,3.578,.447,9.482,.262,1.917,metal)
    B(0,3.867,.497,9.772,.533,2.013,shadowed)
    strip(0,3.873,1.52,5.516,.478,0,828,728,76)
    for(let s of S)for(let i=0;i<4;i++)B(s*3.818,3.686+.116*i,1.53,1.899,.041,.043,burnished)
    flower(0,4.462,1.219,9.603,.661)
    B(0,4.867,.741,9.811,.118,1.246,burnished)
    B(0,4.882,1.294,9.933,.074,.257,metal)
    B(0,3.175,.83,7.863,.048,.312,lamp)
    for(let s of S)B(s*2.862,2.777,.532,.787,.039,.136,warm)
 }
 function pressWindows(s){
    const x=s*10.542,y=grade(nx-x,nz-.625)-ny
    const glass=k.finish('shopglass'),w=7.323
    G(x,0,0,0,()=>{
       const top=4.689,h=top-y
       B(0,y-.191,.063,w,.526,.975,slab)
       B(0,2.017,-.183,w-.055,5.911,.191,shadowed)
       strip(0,(top+y)/2,-.051,w-.122,h,88,1342,936,194)
       for(let j=-2;j<=2;j++){
          const u=j*1.425
          panel(u,y+h*.49,.479,1.401,h*.979,glass)
          B(u,y+h*.717,.033,1.401,.137,.159,warm)
          for(let d of S)B(u+.521*d,y+1.829,.104,.028,3.131,.087,bronze)
          if(s<0){
             B(u,y+.569,.108,1.404,.937,.348,0x775337)
             B(u,y+1.052,.117,1.427,.069,.426,greige)
             if(j%2){
                B(u,y+1.356,.115,.617,.506,.241,ink)
                B(u,y+1.632,.118,.624,.056,.237,silver)
             }else{
                for(let i=-2;i<=2;i++){
                   post(u+i*.211,.154,y+1.101,.201,.066,ivory,6)
                   post(u+i*.211,.154,y+1.298,.044,.074,ink,6)
                }
                type(10,u,y+2.223,.192,1.026,.303)
             }
          }else{
             B(u,y+1.039,.091,1.292,1.272,.376,0x5e4c39)
             for(let j=0;j<3;j++){
                const v=y+.633+j*.356
                for(let n=0;n<5;n++){
                   const a=u+(n-2)*.242
                   B(a,v,.295,.215,.328,.079,[0xc7b386,0x6e8793,0xac5042,0x877963,0xd3d0bb][(j+n)%5])
                   B(a,v+.087,.355,.189,.087,.049,ivory)
                   B(a,v-.066,.345,.164,.128,.069,0x433931)
                }
                B(u,v-.113,.354,1.243,.046,.086,burnished)
             }
             if(!j)type(2,0,y+2.126,.224,1.341,.337)
          }
          for(let c of S){
             B(u+.693*c,y+h*.481,.546,.049,h+.438,.159,bronze)
             B(u+.681*c,y+2.626,.647,.032,1.209,.037,metal)
          }
       }
       for(let t of [y+.286,y+2.943,y+3.821])B(0,t,.534,w-.067,.114,.224,burnished)
       B(0,y+.132,.483,w,.264,.344,black)
       flower(0,4.98,.532,w-.052,.574)
       for(let i=-1;i<=1;i++){
          const u=i*2.37
          B(u,6.053,.041,2.287,1.514,.176,0x503833)
          strip(u,6.079,.144,2.174,1.411,abs(i+1)%4*256,904,256,182)
          B(u,5.413,.161,2.221,.065,.243,biscuit)
       }
       for(let d of [-1.5,-.5,.5,1.5]){
          const u=d*2.37
          B(u,5.995,.113,.243,1.651,.307,0xd5c9b9)
          B(u,5.391,.188,.382,.238,.431,0xe0d8c9)
          B(u,5.577,.383,.082,.501,.101,0xe9e1d3)
       }
       for(let d of S){
          B(d*3.722,2.515,.178,.308,6.317,.762,shadowed)
          B(d*3.723,2.323,.497,.199,5.706,.231,burnished)
       }
    })
 }
 function towerPortal(){
    B(0,7.881,.218,9.86,7.66,.471,polished)
    for(let s of S){
       B(6.12*s,4.869,.269,1.8,13.362,.647,polished)
       B(s*6.069,4.932,.599,.53,12.621,.059,0xb69f84)
       for(let i=0;i<10;i++)B(s*6.338,.023+1.241*i,.608,1.212,.017,.029,0x837763)
       B(s*6.447,5.024,.631,.043,12.648,.057,0xb99774)
       B(5.242*s,10.961,.391,.935,1.14,.714,polished)
       B(4.91*s,5.478,.518,.209,12.647,.423,0x7a6448)
       newsLight(s*5.354)
    }
    phases(relief,vestibule,function westCase(){pressWindows(1)},function eastCase(){pressWindows(-1)})
 }
 if(key==='news'&&near)phases(earth,newsBearing,function pressArt(){dailyPlate(k,c,phases)},news)
 else if(key==='news')news()
 else if(key==='gardens')gardens()
 else if(key==='hotelAlley')hotels()
 else towers()
 // Analytic floor reflections use virtual lights in the architectural
 // frame. No cube maps or additional render passes on the first-person path.
 function polish(m,rotunda=false){
   if(m.userData.tb)return m
   m.userData.tb=true
   const v=k.frame().elements
   const origin=new T.Vector3(v[12],v[13],v[14])
   m.customProgramCacheKey=()=>rotunda?'turtle bearing':'turtle marble'
   m.onBeforeCompile=s=>{
     s.uniforms.tbOrigin={value:origin}
     s.vertexShader='varying vec3 tbWorld;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       tbWorld=(modelMatrix*vec4(position,1.)).xyz;
     `)
     s.fragmentShader='varying vec3 tbWorld; uniform vec3 tbOrigin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=mat2(.998032,.062705,-.062705,.998032)*(tbWorld.xz-tbOrigin.xz);
       vec3 sight=normalize(tbWorld-cameraPosition);
       vec2 dir=mat2(.998032,.062705,-.062705,.998032)*sight.xz;
       vec2 view=dir/max(-sight.y,.069);
       vec2 ref=p+view*3.67;
       float fres=pow(1.-max(.0,-sight.y),2.);
       vec3 light=vec3(1.,.619,.257);
       ${rotunda?`
         vec2 delta=p-vec2(0.,10.36);
         float r=length(delta);
         float poolLight=exp(-1.72*abs(r-3.25));
         float bronze=exp(-2.42*abs(length(delta+view*4.81)-6.));
         float globe=1.-smoothstep(1.07,3.36,length(delta+view*1.975));
         float piers=length(abs(delta)-vec2(6.841,5.731));
         outgoingLight*=vec3(1.04,.898,.732)*(.63+.37*smoothstep(.36,1.573,piers))*(1.-.36*globe);
         outgoingLight+=light*(.38*poolLight+.334*bronze)+vec3(.021,.074,.131)*globe;
       `:`
         vec2 stone=vec2(-10.826,5.11);
         vec2 col=vec2(p.x,abs(p.y))-stone;
         vec2 refl=vec2(ref.x,abs(ref.y))-stone;
         float contact=smoothstep(.77,2.01,length(col));
         float sheen=1.-smoothstep(.44,1.8,length(refl));
         float amber=exp(-1.17*abs(ref.x+4.33))*smoothstep(.131,.377,.5-abs(fract(ref.y/7.74)-.5))*step(abs(ref.y),15.3);
         float cove=exp(-3.21*abs(abs(p.x+view.x*6.+8.88)-3.37))*smoothstep(15.,16.,abs(p.y+view.y*6.));
         float zone=smoothstep(-6.69,-4.28,p.x);
         float border=min(1.,.61+.39*smoothstep(.0,.81,abs(fract(p.y/7.74)-.5)*7.7));
         float inlay=1.-smoothstep(.052,.069,abs(length(col)-1.9));
         outgoingLight*=vec3(1.06,.946,.811)*(.5+.5*contact)*mix(1.,border,zone)*(1.-.51*inlay);
         outgoingLight+=light*((.19+fres*.58)*amber+.131*sheen+.197*cove+.04*exp(-.54*length(col)));
       `}
       #include <opaque_fragment>
     `)
   }
   return m
 }
 // Original ceiling composition. Fan rays carry bridge trusses,
 // construction cranes and a nighttime skyline toward the central spire.
 function earth(){
   if(c.earth)return c.earth
   const m=texture(k,c,'earth',1024,512,(q,w,h)=>{
     let rng=k.rng(1931),g=q.createLinearGradient(0,0,0,h)
     g.addColorStop(0,'#9ad6d4');g.addColorStop(.2,'#42729c');g.addColorStop(.55,'#3b8cb5');g.addColorStop(.94,'#2f648c');g.addColorStop(1,'#e5e2d6')
     q.fillStyle=g;q.fillRect(0,0,w,h)
     const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
     const paths=new Path2D()
     for(let s of coastline.split('.')){
       const num=i=>abc.indexOf(s[i])*64+abc.indexOf(s[i+1])
       for(let i=0;i<s.length;i+=4)paths[i?'lineTo':'moveTo'](num(i)*w/3600,(1800-num(i+2))*h/1800)
       paths.closePath()
     }
     q.save();q.clip(paths)
     g=q.createLinearGradient(0,0,0,h)
     for(let [p,a]of [[0,'#efedcd'],[.142,'#cec88f'],[.23,'#8aa579'],[.31,'#c1b576'],[.395,'#dfc281'],[.44,'#a4b369'],[.5,'#68894f'],[.66,'#d5b17d'],[.825,'#829565'],[.917,'#e7daba'],[1,'#fff5e3']])g.addColorStop(p,a)
     q.fillStyle=g;q.fillRect(0,0,w,h)
     for(let i=0;i<6700;i++){
       q.fillStyle=i%2?'#8d55372f':'#fff8dc36';q.fillRect(rng()*w,rng()*h,1+rng()*5,1+rng()*4)
     }
     q.restore();q.lineWidth=1;q.strokeStyle='#f2deae';q.stroke(paths)
     q.strokeStyle='#2b3f43aa';q.lineWidth=.48
     for(let i=0;i<36;i++){
       q.beginPath();q.moveTo(i*w/36,0);q.lineTo(i*w/36,h)
       if(i<18){q.moveTo(0,i*h/18);q.lineTo(w,i*h/18)}
       q.stroke()
     }
     q.textAlign='center'
     for(let [lon,lat,label]of [[-103,52,'NORTH AMERICA'],[-59,-8,'SOUTH AMERICA'],[15,7,'A F R I C A'],[22,53,'EUROPE'],[93,49,'A S I A'],[132,-26,'AUSTRALIA'],[-142,2,'PACIFIC'],[-35,13,'ATLANTIC'],[76,-22,'INDIAN OCEAN']]){
       q.fillStyle='#232527';q.font='bold 10px Georgia';q.fillText(label,w*(.5+lon/360),h*(.5-lat/180))
     }
     q.textAlign='left';q.font='bold 7px Arial'
     for(let [lon,lat,label] of [[-74,40.7,'New York'],[-0.1,51.5,'London'],[31,30,'Cairo'],[139,35,'Tokyo'],[-122,37,'San Francisco'],[151,-34,'Sydney'],[116,40,'Beijing'],[37,55,'Moscow'],[-99,19,'Mexico'],[77,28,'Delhi'],[-44,-23,'Rio de Janeiro'],[18,-34,'Cape Town'],[73,19,'Mumbai']]){
       let x=w*(.5+lon/360),y=h*(.5-lat/180)
       q.beginPath();q.arc(x,y,1.69,0,tau);q.fillStyle='#701b16';q.fill();q.fillStyle='#161f20';q.fillText(label,x+2,y)
     }
   },{roughness:.315,metalness:.087,emissive:0x6b6458})
   m.map.wrapS=T.RepeatWrapping;m.emissiveMap=m.map
   m.customProgramCacheKey=()=> 'turtle-bay-axial'
   m.onBeforeCompile=s=>{
     s.uniforms.newsTime=k.time||{value:0}
     s.fragmentShader='uniform float newsTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 worldUV=vec2(vMapUv.x-.39-newsTime*.0063,vMapUv.y);
       diffuseColor*=texture2D(map,worldUV);
     `).replace('#include <emissivemap_fragment>',`
       totalEmissiveRadiance*=texture2D(emissiveMap,worldUV).rgb;
     `)
   }
   return m
 }
 function newsBearing(){
   return texture(k,c,'bearing',768,768,(q,w,h)=>{
     const rand=k.rng(1928),r=w/2
     q.fillStyle='#c3ad91';q.fillRect(0,0,w,h)
     for(let j=0;j<17000;j++){
       q.fillStyle=j%2?'#41281f29':'#fffff23d';q.fillRect(w*rand(),h*rand(),1.2+rand()*2,rand()*1.9)
     }
     q.translate(r,r)
     for(let i=0;i<32;i++){
       q.rotate(PI/16);q.fillStyle='#66482d';q.fillRect(-1,0,2,550)
       if(i%2===1)continue
       q.save();q.rotate(PI)
       q.fillStyle='#302620';q.font='bold 8px Georgia';q.textAlign='center'
       q.fillText(tags[20+(i%10)],0,-189-i%3*21,43)
       q.restore()
     }
     for(let radius of [126,131,144,164,222,279]){
       q.lineWidth=radius===144?8:2;q.strokeStyle='#785e43';q.beginPath();q.arc(0,0,radius,0,tau);q.stroke()
     }
   },{roughness:.245,emissive:0x1c150c})
 }
 function newsHall(){
   const rz=10.36,rad=6.042,marble=stone(k,c,'daily',[166,150,128],.34),onyx=stone(k,c,'nero',[59,49,45],.34)
   const m=earth(),dome=c.dome||=new T.MeshStandardMaterial({color:0x211e24,roughness:.18,metalness:.57,side:T.DoubleSide,vertexColors:true})
   if(!dome.userData.mirrored){
     // In these facets the primary reflection is the globe directly below.
     // Intersect its analytical sphere and use the rotating atlas again.
     dome.userData.mirrored=true
     const [gx,gz]=point(nx,nz+rz),center=new T.Vector3(gx,ny+1.978,gz)
     dome.customProgramCacheKey=()=> 'news bronze sky'
     dome.onBeforeCompile=s=>{
       s.uniforms.globeImage={value:m.map};s.uniforms.globeCenter={value:center}
       s.uniforms.globeTime=k.time||{value:0}
       s.vertexShader='varying vec3 domeP,domeN;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         domeP=(modelMatrix*vec4(position,1.)).xyz;
         domeN=normalize(mat3(modelMatrix)*normal);
       `)
       s.fragmentShader='varying vec3 domeP,domeN; uniform vec3 globeCenter; uniform sampler2D globeImage; uniform float globeTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 N=normalize(domeN),ray=reflect(normalize(domeP-cameraPosition),N);
         vec3 dir=domeP-globeCenter;
         float a=dot(dir,ray),disc=a*a-dot(dir,dir)+3.345;
         vec3 impact=normalize(dir-ray*(a+sqrt(max(.0,disc))));
         impact.xz=mat2(.998032,.062705,-.062705,.998032)*impact.xz;
         impact.xy=mat2(.9175,.39779,-.39779,.9175)*impact.xy;
         vec2 coords=vec2(atan(impact.z,-impact.x)/6.283185-.39-globeTime*.0063,.5+asin(clamp(impact.y,-1.,1.))/3.14159);
         vec2 floorPoint=dir.xz-ray.xz*(dir.y+1.95)/min(-.14,ray.y);
         float rings=exp(-1.64*abs(length(floorPoint)-3.72));
         float stripe=pow(max(0.,cos(24.*atan(floorPoint.y,floorPoint.x))),17.);
         outgoingLight+=vec3(.352,.24,.14)*(rings+.31*stripe);
         outgoingLight=mix(outgoingLight,texture2D(globeImage,coords).rgb*.614,smoothstep(-.19,.19,disc)*step(a,0.));
         #include <opaque_fragment>
       `)
     }
   }
   // A revolving 12-foot globe. The lighted Carrara rings are raised
   // slightly to clear the continuous terrain surface below this building.
   const sphere=new T.SphereGeometry(1.829,56,36)
   sphere.rotateZ(-23.44*PI/180)
   k.add(sphere,m,tmp.makeTranslation(0,1.978,rz))
   post(0,rz,0,.101,3.525,black,48)
   post(0,rz,.071,.129,2.022,metal,40)
   for(let i=0;i<3;i++){
     let r=2.149+.474*i,y=.11+.152*i
     ring(0,y,rz,r,.136,.458,alabaster,16)
     ring(0,y+.077,rz,r,.036,.47,lamp,16)
     ring(0,y+.108,rz,r+.228,.036,.037,metal,16)
     for(let j=0;j<16;j++){
       let a=j*PI/8
       B(r*sin(a),y+.072,rz+r*cos(a),.04,.061,.476,metal,a)
     }
   }
   R(-.77,.135,rz,-.538,.618,rz,.076,metal,8)
   for(let j=0;j<16;j++){
     const a=j*PI/8
     post(3.557*sin(a),rz+3.557*cos(a),.037,1.05,.052,metal)
     post(3.557*sin(a),rz+3.557*cos(a),.028,.195,.1,brass)
   }
   for(let h of [.272,.465,.693,1.059])ring(0,h,rz,3.489,h<1?.035:.074,h<1?.032:.074,metal,16)
   // Four rings of 32 sloped bronze-trimmed black glass facets.
   let vs=[],idx=[],col=[]
   for(let i=0;i<4;i++){
     const a=i*.351,b=a+.351,Y=5.08
     for(let j=0;j<32;j++){
       let start=vs.length/3
       for(let t of [a,b])for(let h of [j,j+1]){
         let p=h*tau/32,r=rad*cos(t)
         vs.push(sin(p)*r,Y+sin(t)*rad,rz+cos(p)*r)
         let l=(j%4===1?2.74:.58)+.27*i
         col.push(l,l,l)
       }
       idx.push(start,start+2,start+1,start+1,start+2,start+3)
       const q=j*tau/32
       R(rad*cos(a)*sin(q),Y+rad*sin(a),rz+rad*cos(a)*cos(q),rad*cos(b)*sin(q),Y+rad*sin(b),rz+rad*cos(b)*cos(q),.032,brass,4)
     }
     ring(0,Y+sin(a)*rad,rz,rad*cos(a)*.993,.053,.094,metal)
   }
   mesh(vs,idx,dome,null,col)
   for(let [r,y,l]of [[1.133,11.05,brass],[.85,10.956,ink],[.639,10.901,metal],[.362,10.843,warm]])post(0,rz,y,.115,r,l,28)
   ring(0,5.037,rz,6.024,.453,.154,metal)
   ring(0,4.842,rz,6.007,.062,.181,alabaster)
   // Continuous floor inlaid with bearings and destination names.
   const terrazzo=newsBearing()
   P(0,.007,rz,21.4,21.4,polish(terrazzo,true),0,-Q)
   B(0,-.169,rz,21.462,.339,21.43,marble)
   
   // A square ceiling with a circular aperture, triangulated around the globe.
   for(let i=0;i<32;i++){
     const p=[]
     for(let j=0;j<2;j++){
       let a=(i+j)*tau/32,x=sin(a),z=cos(a)
       for(let r of [6,10.828/max(abs(x),abs(z))])p.push(x*r,5.11,rz+z*r)
     }
     mesh(p,[0,2,1,1,2,3],0x8d7355)
   }
   for(let i=0;i<16;i++){
     let a=i*tau/16,x=5.772*sin(a),z=rz+5.772*cos(a)
     post(x,z,4.971,.216,.114,metal,7)
     post(x,z,5.146,.076,.095,warm,7)
   }
   G(0,4.742,4.498,0,()=>{
     circle(0,0,0,.573,.19,metal)
     circle(0,0,.117,.512,.062,ink)
     for(let n=0;n<12;n++)B(.421*sin(n*PI/6),.421*cos(n*PI/6),.162,.038,.11,.04,ivory,0,0,-n*PI/6)
     beam(0,0,-.29,.213,.18,.047,warm)
     beam(0,0,.168,.244,.18,.038,warm)
   })
   const caseArt=texture(k,c,'case',512,512,(q,w,h)=>{
     q.fillStyle='#101e27';q.fillRect(0,0,w,h)
     for(let i=0;i<4;i++){
       q.save();q.translate(128+(i%2)*256,128+floor(i/2)*256)
       q.fillStyle='#ffe4a7';q.textAlign='center';q.font='bold 19px Georgia';q.fillText(tags[13+i],0,-93,213)
       if(i===0){
         q.save();q.translate(0,-2);q.rotate(-.39)
         q.lineWidth=1.06;q.strokeStyle='#cdce94'
         q.beginPath();q.arc(0,0,72,0,tau);q.stroke()
         for(let j=-3;j<=3;j++){
           let z=j*19,dx=sqrt(72*72-z*z)
           q.beginPath();q.ellipse(0,0,abs(z)+3,72,0,0,tau);q.stroke()
           q.beginPath();q.moveTo(-dx,z);q.lineTo(dx,z);q.stroke()
         }
         q.fillStyle='#f0a877';q.fillRect(-1,-86,2,172);q.restore()
       }else if(i===1){
         q.strokeStyle='#ebb26b';q.lineWidth=1.68
         for(let j=0;j<6;j++){
           q.beginPath()
           for(let t=-89;t<=89;t++)q.lineTo(t,sin(t*.054+j)*31.569+cos(t*.106)*6.28+16*j-48)
           q.stroke()
         }
         q.fillStyle='#ffe3a7';q.font='bold 11px Arial';q.fillText('ATMOSPHERIC PRESSURE',0,-72)
       }else if(i===3){
         q.strokeStyle='#a3b9bd';q.fillStyle='#f5e7ba'
         for(let j=0;j<6;j++){
           let x=66*(j%3-1),y=floor(j/3)*89-38
           q.beginPath();q.arc(x,y,29,0,tau);q.stroke()
           q.beginPath();q.moveTo(x-8,y-18);q.lineTo(x,y);q.lineTo(x+16*cos(j),y+16*sin(j));q.stroke()
           q.font='bold 8px Arial';q.fillText(tags[j+20],x,y+38,64)
         }
       }else for(let j=0;j<8;j++){
         const a=i*.48+j*.71,r=14+j*9.12
         q.strokeStyle=j%2?'#e39d6a':'#9dc7d8';q.lineWidth=1
         q.beginPath();q.ellipse(0,2,r,i%2?r:r*.71,.37*i,0,tau);q.stroke()
         q.fillStyle='#f6c47c';q.beginPath();q.arc(r*sin(a),2+r*cos(a)*(i%2?1:.71),2+j%4,0,tau);q.fill()
       }
       for(let j=0;j<5;j++){
         q.fillStyle='#f1dec1';q.fillRect(-98,92+j*5,143+rnd()*54,1.91)
       }
       q.restore()
     }
   },{emissive:0x291a0c})
   for(let s of S){
     B(s*10.717,2.628,10.461,.212,5.411,17.423,onyx)
     for(let j=0;j<4;j++){
       let z=4.152+4.157*j
       G(10.43*s,0,z,-s*Q,()=>{
         B(0,2.419,0,3.821,3.876,.402,brass)
         B(0,2.492,.218,3.65,3.58,.107,ink)
         const id=s>0?j:3-j
         panel(0,2.564,.314,3.058,3.048,caseArt,0,(id%2)*.5,1-(1+floor(id/2))*.5,.499,.499)
         B(0,4.092,.38,3.141,.072,.162,warm)
         for(let i=-1;i<=1;i++)B(1.03*i,.706,.351,.971,.148,.071,metal)
       })
     }
     for(let t of S){
       const x=6.841*s,z=rz+5.731*t
       shadow(x,0,z,3.251,3.446)
       B(x,2.549,z,1.036,5.19,1.042,marble)
       for(let j=0;j<4;j++)B(x,4.528+j*.147,z,1.168+.09*j,.112,1.168+.09*j,j===2?warm:metal)
     }
     B(s*7.286,2.478,.956,6.852,5.26,1.944,marble)
     directory(s*7.289,1.843,2.023,1.99,2.484,0,true)
     B(s*2.719,2.41,1.163,3.112,4.883,1.586,onyx)
     B(s*1.222,1.519,1.166,.154,3.141,2.414,metal)
     B(s*8.994,2.493,19.27,3.858,5.173,.401,marble)
     // Short display vestibules leading to elevator banks.
     G(s*5.03,0,24.59,0,()=>{
       B(0,-.121,.011,4.529,.239,11.616,marble)
       B(0,4.027,0,4.58,.34,11.451,onyx)
       B(0,3.857,0,.683,.11,11.318,lamp)
       for(let t of S){
         B(t*2.257,1.943,0,.224,4.144,11.732,marble)
         bank(2.111*t,.061,-t*Q,3,11.12,1)
       }
       B(0,2.41,5.542,4.58,5.074,.354,onyx)
       directory(0,1.868,5.191,1.251,1.747,PI)
     })
     B(s*5.03,4.465,19.176,4.736,1.242,.421,black)
     sign(35,s*5.03,4.418,18.927,3.897,.31,PI)
   }
   B(0,2.521,19.215,5.733,5.231,.428,marble)
   B(0,4.173,1.111,7.9,2.012,1.722,black)
   sign(11,0,3.922,2.023,4.353,.722)
   B(0,2.581,18.907,4.682,1.276,.117,ink)
   sign(11,0,2.597,18.831,4.313,.814,PI)
 }
 function sash(){
   if(c.bays)return c.bays
   const m=c.bays=new T.MeshStandardMaterial({vertexColors:true,roughness:.66})
   m.defines={USE_UV:''}
   m.customProgramCacheKey=()=>k.eco?'tb glass':'tb glass vista'
   m.onBeforeCompile=s=>{
     const head='varying vec3 tbPos,tbNorm;\n'
     s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       tbPos=(modelMatrix*vec4(position,1.)).xyz;
       tbNorm=mat3(modelMatrix)*normal;
     `)
     s.fragmentShader=head+`
       float shadeBay(vec2 seed){
         vec3 p=fract(seed.xyx*.122721);
         p+=dot(p,p.zxy+27.113);
         return fract((p.x+p.y)*p.z);
       }
     `+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 cell=floor(vUv),q=fract(vUv)-.5;
       vec2 pixel=clamp(fwidth(vUv),.0003,.36);
       float type=vColor.r;
       float randomBay=shadeBay(cell+floor(tbPos.zx/100.)*.512);
       vec2 inset=vec2(vColor.g,vColor.b)-abs(q);
       vec2 mask=smoothstep(-.44*pixel,.44*pixel,inset);
       bool deco=type<.5,house=type>2.5&&type<5.5,truss=type>5.5;
       vec3 surround=deco?vec3(.726,.681,.576):type<1.5?vec3(.079,.076,.079):vec3(.259,.239,.208);
       if(type>3.5&&house){
         vec2 course=vUv*vec2(9.,31.);
         course.x+=.5*mod(floor(course.y),2.);
         vec3 brick=type>4.5?vec3(.357,.139,.085):vec3(.247,.164,.113);
         float patina=.87+.24*shadeBay(floor(course));
         float grout=1.-smoothstep(.02,.116,min(fract(course.x),fract(course.y)));
         surround=brick*patina+.061*grout*(1.-smoothstep(.0,.044,pixel.x));
         surround*=.64+.36*smoothstep(.004,.034,abs(min(inset.x,inset.y)));
         if(abs(q.y+.312)<.018&&abs(q.x)<.324)surround=vec3(.488,.355,.224);
       }
       if(deco){
         float flute=(1.-smoothstep(.05,.12,pixel.x))*step(.329,abs(q.x));
         float lit=.778+.05*shadeBay(floor(vUv*vec2(6.,36.)))+.205*sin(39.*q.x);
         surround*=mix(1.,lit,flute);
         if(abs(q.x)<.33)surround=vec3(.103,.078,.074)*(.83+.16*step(.3,abs(q.y)));
       }
       if(truss){
         // The stone faces of SOM's braced tube omit complete window
         // units. Lock the diagonals to the opening centres, not the eye.
         float count=type>6.5?15.:8.;
         float stepX=mod(cell.y+cell.x,count);
         float stepY=mod(cell.y-cell.x-1.,count);
         float skip=1.-step(1.1,min(stepX,stepY));
         mask*=1.-skip;
         float joint=1.-smoothstep(.006,.013+pixel.x,min(.5-abs(q.x),.5-abs(q.y)));
         vec3 block=vec3(.342,.139,.103);
         surround=block*(.91+.136*shadeBay(cell)+.09*shadeBay(floor(vUv*93.)));
         surround*=1.-.41*joint*(1.-smoothstep(.004,.048,max(pixel.x,pixel.y)));
       }
       diffuseColor.rgb=surround*(truss?1.:(.72+.28*smoothstep(0.,.06,abs(inset.x))));
     `).replace('#include <opaque_fragment>',`
       vec3 ray=normalize(tbPos-cameraPosition),N=normalize(tbNorm),R=reflect(ray,N);
       vec3 U=vec3(N.z,0.,-N.x);
       float facing=clamp(dot(N,R),.055,1.);
       vec2 dir=vec2(dot(U,R),R.y)/facing+.003*sin(q*5.89)+.006*randomBay;
       vec2 city=vec2(dot(tbPos,U),tbPos.y)+dir*34.;
       float roof=26.+shadeBay(vec2(floor(city.x/23.),.731))*78.;
       vec3 sky=mix(vec3(.98,1.06,1.15),vec3(.28,.43,.76),sqrt(max(0.,R.y)));
       vec2 msk=abs(fract(city/vec2(2.45,3.68))-.5);
       vec3 reflection=mix(vec3(.31,.28,.26)*(1.-.7*step(max(msk.x,msk.y),.359)),sky,smoothstep(roof-.2,roof+.2,city.y));
       #ifdef CITY_LOCAL_GLASS
       reflection=mirrorVista(tbPos,N,dir,reflection,sky,.88);
       #endif
       vec2 room=q+dir*.175;
       float shade=step(.54-randomBay*.63,room.y)*step(.49,randomBay);
       float slat=.63+.37*smoothstep(.0,.43,fract(room.y*41.));
       vec3 background=vec3(.019,.018,.016)+vec3(.154,.122,.092)*shade*slat;
       background+=vec3(.86,.61,.35)*(1.-smoothstep(.01,.034,abs(room.y-.274)))*step(abs(room.x),.25)*step(.791,randomBay);
       vec3 tint=deco||house?vec3(.781,.819,.88):vec3(.473,.759,.918);
       float reflectance=deco?.289:house?.252:.48;
       if(truss)tint=vec3(.71,.75,.76);
       vec3 view=background+reflection*tint*mix(reflectance,.81,pow(1.-facing,3.));
       if(truss)outgoingLight+=reflection*vec3(.22,.133,.097)*(.41+pow(1.-facing,3.));
       float outer=smoothstep(-.33*pixel.x,.021+pixel.x,min(inset.x,inset.y));
       if(deco||house)outer*=smoothstep(.006-pixel.y,.014+pixel.y,abs(q.y));
       if(house)outer*=smoothstep(.004-pixel.x,.018+pixel.x,abs(q.x));
       outgoingLight=mix(outgoingLight,mix(vec3(.038,.034,.027),view,outer),mask.x*mask.y);
       #include <opaque_fragment>
     `)
     window.CityLocalGlass?.(k,s)
   }
   return m
 }
 function facade(x,y,z,w,h,angle,n,f,type=0){
   if(far)return
   const g=new T.PlaneGeometry(w,h)
   const [u,v]=[[.296,.329],[.475,.372],[.47,.443],[.489,.452],[.264,.29],[.273,.29],[.271,.298],[.271,.298]][type]
   let colors=[]
   for(let j=0;j<4;j++){
     g.attributes.uv.setXY(j,n*(j%2),j<2?f:0)
     colors.push(type,u,v)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   k.add(g,sash(),tmp.makeRotationY(angle).setPosition(x,y+h/2,z))
 }
 function upper(x,z,w,d,low,top,f,type=0,span=2.27){
   const mat=type===0?0xbdb6a8:type===1?0x3f4548:type===4?0x8b6856:type===5?0x984e3a:0x74838e
   B(x,(top+low)/2,z,w,top-low,d,mat)
   if(far)return
   for(let s of S){
     facade(x,low+.02,z+s*(d/2+.024),w,top-low-.16,s>0?0:PI,round(w/span),f,type)
     facade(x+s*(w/2+.024),low+.02,z,d,top-low-.16,Q*s,round(d/span),f,type)
   }
   B(x,top-.068,z,w+.209,.151,d+.2,type?gray:ivory)
 }
 function street(x,z,a,w,base,high,n,t,solo=false){
   G(x,base,z,a,()=>{
     const glass=near&&k.shared.shopDepth,g=new T.PlaneGeometry()
     g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
     for(let j=0;j<n;j++){
       const l=w/n,X=(j+.5)*l-w/2,h=high-.632
       B(X,high*.5-1.53,-.228,l,high+3.05,.41,black)
       if(glass){
         glass.userData.encode(g,0,0,h,l-.41,0,{x:0,w:l-.41,h,j:solo?10:[10,2,15,14,37,16,20,8][(j+floor(w))%8],entrySide:0,seed:9477+j*31})
         k.add(g,glass,tmp.makeScale(l-.41,h,1).setPosition(X,h*.5,.046))
       }else P(X,h*.5,.05,l-.39,h,0x34474e)
       B(X+l/2-.092,h*.5-.35,.106,.254,h+1.42,.351,metal)
       if(near){
         for(let i of [-1,1])B(X+i*l*.166,h*.5,.122,.077,h,.174,black)
         B(X,h-.754,.132,l,.078,.139,silver)
         B(X,.183,.136,l,.321,.169,gray)
       }
     }
     B(0,high-.377,.199,w+.046,.763,.584,ink)
     if(t!==null&&near){
       for(let j of [-2,-1,0,1,2]){
         B(j*1.605,1.821,.213,.114,3.71,.274,silver)
         if(abs(j)<2){
           B(j*1.605,1.784,.204,1.518,3.596,.134,0x334443)
           B(j*1.605,1.15,.314,1.511,.103,.123,metal)
           B(j*1.605+.614,1.282,.381,.068,1.109,.102,metal)
         }
       }
       B(0,3.77,.211,6.741,.529,.289,black)
       sign(t,0,3.772,.37,4.703,.403)
       const span=min(9.836,w*.797)
       B(0,high-.368,.515,span*.39,.086,.067,metal)
       B(0,high-.804,1.174,span+1.14,.145,2.517,black)
       B(0,high-.882,2.414,span+.981,.04,.06,lamp)
       for(let i of [-1,1])R(i*span*.43,high-.749,2.391,i*span*.43,high+1.041,.019,.044,silver,6)
     }
   })
 }
 // The former press plant backs onto East 41st. The original tower
 // occupied five separate garage bays. Six more lay to their east.
 // Vary the sill height with the road rather than stepping the parapet.
 function pressLoading(a,b,count,limit){
    const W=b-a,p=W/count,x0=(a+b)/2,z0=150.335+(x0-412.35)*.00041
    const ivory=0xd5ccc0,cap=0xada79d
    const level=x=>grade(x0+x,z0+.00041*x)
    G(x0,0,z0,-.00041,()=>{
       B(0,limit-.113,-.547,W-.032,.262,1.001,greige)
       B(0,limit-.35,-.036,W-.012,.121,.167,biscuit)
       for(let j=0;j<count;j++){
          const x=p*(j+.5)-W*.5,y=level(x),w=p-.978
          const h=(j%2?4.394:4.627),c=j===3?0x424549:j%2?0x5b6060:0x444848
          // A real reveal deep enough to keep a dark strip down one
          // side of every shutter irrespective of the sun direction.
          B(x,(limit+y-.413)*.5,-1.363,p-.092,limit-y+.451,.228,ink)
          B(x,y-.194,-.544,w+.467,.429,1.328,slab)
          B(x,y+.033,-.388,w+.154,.032,.808,0x686966)
          B(x,y+h*.5,-.919,w-.387,h,.191,c)
          B(x,y+.218,-.753,w-.432,.298,.229,0x343335)
          for(let s of S){
             const u=x+s*(w*.5-.159)
             B(u,y+h*.5-.129,-.624,.197,h+.532,1.018,0x3d3e3b)
             B(u-s*.058,y+.363,-.341,.295,1.156,.672,0x3a3432)
             B(u-s*.059,y+.713,-.023,.317,.237,.111,0xcca155)
             B(u-s*.074,y+.736,.051,.336,.079,.066,0x3e3a2f)
             if(j%3===1){
                post(u-.124*s,.083,y-.107,1.079,.089,0xb88d38,7)
                post(u-.124*s,.083,y+.608,.161,.097,0x494138,7)
             }
          }
          for(let i=1;i<=21;i++)B(x,y+.269+i*(h-.43)/22,-.788,w-.507,.028,.112,i%5?0x6d6a64:0x827f77,0,.22)
          if(j!==1){
             const bw=(w-.953)/4
             B(x,y+1.865,-.674,w-.893,.463,.196,black)
             for(let i=-1.5;i<=1.5;i++){
                const u=x+i*bw
                B(u,y+1.874,-.567,bw-.073,.347,.067,0x344040)
                B(u,y+1.971,-.527,bw-.126,.12,.026,j%2?0x455657:0x505958)
             }
          }
          B(x,y+h+.113,-.442,w+.034,.358,1.171,iron)
          B(x,y+h+.265,-.319,w+.12,.149,.936,bronze)
          B(x,y+h-.045,-.477,w*.71,.065,.213,0xffdfae)
          // White masonry bars separate the taller tower bays and
          // the lower tripartite plant windows. The spandrel pattern
          // is reused from the recessed flanks of the main entrance.
          const l=y+h+.276,t=limit-.327,d=t-l
          B(x,(t+l)*.5,-.313,w+.54,d+.09,.459,0x3c302b)
          const stride=(w+.319)/3
          for(let i=-1;i<=1;i++){
             const u=x+i*stride,H=d>5?d-1.34:d-.51
             if(H>.317){
                facade(u,l+(d-H)*.67,-.042,stride-.177,H,0,1,d>5?2:1)
                if(d>5)strip(u,l+.421,.011,stride-.153,.781,(j+i+4)%4*256,904,256,182)
             }
             if(i<1)B(u+stride*.5,(t+l)*.5,.018,.143,d+.144,.231,ivory)
          }
          B(x,l+.051,.044,p-.47,.168,.194,biscuit)
          if(j%2===1){
             B(x,y+h+.462,.09,2.981,.461,.206,iron)
             type(j===1?4:6,x,y+h+.466,.211,2.844,.382)
          }
       }
       for(let j=0;j<=count;j++){
          const x=j*p-W*.5,y=level(x),edge=j===0||j===count
          const u=edge?x+(j?-.254:.254):x,w=edge?.519:.836
          B(u,(limit+y-.288)*.5,-.459,w,limit-y+.26,1.163,cap)
          B(u,(limit+y)*.5,.079,w-.12,limit-y-.243,.182,ivory)
          B(u,y+1.033,.144,w-.143,2.487,.142,0x756a60)
          B(u,y+.244,.161,w-.089,.874,.221,0x534d46)
          B(u,y+2.317,.138,w-.062,.099,.293,0x938372)
          if(edge)continue
          B(u,y+1.864,.211,.456,.354,.081,ink)
          type(5,u,y+1.891,.261,.417,.211)
          B(u,y+3.312,.134,.312,.238,.318,0x292629)
          circle(u,y+3.368,.313,.06,.115,j%2?0xc64936:0xd98c3c,8)
          for(let s of S)B(u+s*.261,y+3.011,.158,.033,1.12,.036,slab)
       }
    })
 }
 function towerBack(){pressLoading(412.379,442.598,5,25.375)}
 function plantBack(){pressLoading(442.634,483.323,6,21.602)}
 function westAlley(){
    G(412.353,0,121.133,-Q,()=>{
       const w=58.334,H=25.338,level=u=>grade(412.338,121.133+u)
       const p=w/25
       B(0,17.917,-.197,w-.053,14.799,.273,0x6d665d)
       B(0,24.992,.008,w-.023,.601,.26,greige)
       B(0,17.951,.011,w-.17,.386,.269,biscuit)
       for(let j=-12;j<=12;j++){
          const x=p*j,y=level(x)
          B(x,y+.217,.047,p-.011,.771,.136,slab)
          B(x-p*.5,18.341,.068,.337,14.127,.254,biscuit)
          const h=5.097
          facade(x,18.335,.063,p-.344,h,0,1,1)
          strip(x,24.008,.084,p-.376,.976,(16+j)%4*256,904,256,182)
          if(j< -8){
             B(x,y+2.834,.036,p-.058,5.31,.186,0x8c806e)
             B(x,y+1.047,.156,p-.057,1.446,.193,0x686156)
             if(j===-11)type(2,-10.49*p,16.266,.249,p*3.057,.827)
             continue
          }
          if(j%5===3||j===12){
             B(x,y+1.961,.074,p-.397,3.383,.072,0x404343)
             for(let d of S)B(x+d*.171,y+1.347,.161,.039,.672,.157,metal)
             B(x,y+1.957,.118,.117,3.434,.077,shadowed)
             type(7,x,y+4.131,.149,p-.432,.362)
          }else{
             B(x,y+2.528,.007,p-.429,3.727,.188,ink)
             for(let i=0;i<11;i++)B(x,y+1.081+i*.309,.109,p-.557,.157,.124,0x505553,0,.236)
          }
       }
    })
 }
 function pressCorner(){
    const violet=0x51416d,hem=0x362f4e,glass=k.finish('shopglass')
    function canopy(x,y,w){
       // Three panels meet over the angled support ribs. The narrow
       // edge binding stays visible when viewed along the sidewalk.
       B(x,y+.237,.896,w,.071,1.518,violet,0,.346)
       B(x,y+.322,.403,w-.053,.106,.634,hem,0,.33)
       B(x,y-.178,1.614,w-.028,.393,.106,violet)
       B(x,y-.382,1.646,w,.048,.109,hem)
       type(1,x,y-.173,1.683,1.888,.337)
       for(let t of S){
          const u=x+t*(w/2-.069)
          R(u,y-.103,.098,u,y-.094,1.654,.031,bronze,6)
          R(u,y+.468,.216,u,y-.118,1.567,.027,black,6)
          B(u,y+.296,.912,.027,.026,1.418,0x756083,0,.346)
       }
    }
    function patio(w,n,y0){
       const p=w/n,top=21.612
       B(0,top-.45,-1.311,w-.163,.91,2.573,biscuit)
       B(0,y0+2.326,-2.437,w-.102,6.412,.227,ink)
       B(0,y0-.174,-1.178,w-.097,.392,2.488,slab)
       B(0,y0+4.237,-1.196,w-.157,.361,2.578,bronze)
       flower(0,y0+4.544,.174,w-.121,.619)
       strip(0,y0+1.97,-2.303,w-.061,4.699,88,1342,936,194)
       for(let j=0;j<n;j++){
          const x=(j+.5)*p-w/2
          panel(x,y0+2.073,-.048,p-.153,4.324,glass)
          B(x,y0+.194,.024,p-.133,.381,.191,bronze)
          B(x,y0+2.736,.016,p-.129,.105,.236,0x423837)
          for(let t of S){
             const u=x+t*p*.202
             B(u,y0+1.952,.023,.079,4.114,.11,0x443e3f)
             B(u,y0+2.782,-.881,.026,1.884,.035,black)
             post(u,-.881,y0+2.093,.269,.158,warm,7)
          }
          if(j===2){
             for(let d of S){
                B(x+d*.736,y0+1.312,.124,.071,2.541,.097,metal)
                B(x+d*.164,y0+1.211,.223,.051,.734,.083,burnished)
                B(x+d*.352,y0+.949,.157,.72,.062,.083,bronze)
             }
             type(1,x,y0+2.319,.167,1.272,.286)
          }else{
             if(j===1||j===4){
                B(x,y0+1.864,-1.026,1.296,1.071,.096,0x563f2f)
                strip(x,y0+1.864,-.965,1.249,.988,768,1600,256,192)
                for(let t of S)R(x+t*.48,y0+2.354,-1.051,x+t*.48,y0+4.158,-1.051,.011,bronze,5)
             }
             B(x,y0+.768,-.997,p-.729,.094,1.013,0xc1a581)
             for(let t of S){
                const u=x+t*p*.279
                B(u,y0+.631,-1.71,.402,.854,.156,0x644337)
                B(u,y0+.422,-1.427,.39,.128,.537,0x866044)
                post(u,-1.063,y0+.809,.183,.057,0x71806a,7)
                post(u,-1.063,y0+.992,.192,.041,0xb98e62,6)
                post(u,-1.058,y0+.039,.663,.068,ink,6)
             }
          }
          const y=y0+4.939
          strip(x,(y+top-.93)/2,.09,p-.214,top-y-.93,(j%4)*256,904,256,182)
          canopy(x,y0+3.466,p-.088)
       }
       for(let j=0;j<=n;j++){
          const x=(j-n/2)*p
          B(x,(top+y0-.176)*.5,.021,j%2?.154:.225,top-y0+.116,.279,biscuit)
          B(x,y0+1.909,.121,.14,4.356,.152,black)
       }
    }
    function cafe(){
       G(504.237,0,150.363,0,()=>patio(15.747,5,13.907))
       G(512.153,0,142.732,Q,()=>patio(15.271,5,14.116))
       G(510.877,18.224,150.465,0,()=>{
          B(0,.673,.691,.078,.121,1.471,iron)
          B(0,-.803,.593,.084,.096,1.234,iron)
          B(0,.012,.925,.197,1.789,.854,0x29385c)
          for(let t of S){
             strip(t*.104,.016,.923,.786,1.704,0,1342,88,194,t*Q)
             B(t*.103,.779,.939,.031,.034,.813,0xccbd8e)
          }
       })
    }
    function partners(){
       const y=13.717,W=12.911
       G(489.849,y,150.373,0,()=>{
          const w=W/6
          B(0,2.179,-2.667,W-.102,5.181,.243,0x2e3332)
          B(0,2.682,-2.47,W-.207,2.011,.132,0xcac2af)
          B(0,-.132,-1.269,W-.116,.369,2.649,slab)
          B(0,4.199,-1.113,W-.171,.097,2.537,0xcfb9a4)
          B(0,6.116,-1.06,W-.157,3.401,2.193,greige)
          B(0,4.711,-.066,W-.177,.942,.463,0x143041)
          type(0,0,4.704,.184,5.88,.776)
          for(let j=0;j<6;j++){
             const x=(j-2.5)*w
             if(j!==2&&j!==3){
                panel(x,2.137,-.136,w-.103,4.118,glass)
                B(x,.183,.023,w-.034,.311,.127,iron)
                B(x,1.353,.033,w-.012,.068,.113,bronze)
                B(x,1.141,-1.613,1.531,1.569,.983,0x6b5b43)
                B(x,1.939,-1.599,1.561,.103,1.042,ivory)
                B(x,2.079,-1.581,1.402,.211,.831,0x284352)
                for(let j=-3;j<=3;j++)B(x+j*.182,.969,-1.067,.061,1.299,.063,0x8a775e)
                if(j===1||j===4){
                   B(x,1.702,-.848,1.273,.974,.07,0x284352)
                   strip(x,1.708,-.782,1.184,.861,512,1600,256,192)
                }else{
                   for(let j=-1;j<=1;j++)B(x+j*.402,2.971,-1.784,.276,1.355,.122,j?0x568781:0x416c86)
                   B(x,3.689,-1.731,1.467,.059,.083,0xefe1c9)
                }
             }
             B(x,3.842,-1.118,1.143,.049,.411,lamp)
             strip(x,5.974,.137,w-.272,1.325,(j%4)*256,904,256,182)
             facade(x,6.717,.073,w-.248,1.174,0,1,1)
          }
          for(let j=0;j<=6;j++){
             const x=(j-3)*w
             if(j!==3)B(x,2.017,.022,.125,4.483,.238,0x423c36)
             B(x,6.444,.164,.149,2.832,.211,biscuit)
          }
          B(0,3.656,.082,4.412,1.139,.631,0x31302b)
          B(0,3.152,.379,4.607,.176,.807,bronze)
          B(0,3.068,.737,4.654,.075,.153,silver)
          brassDoor(0,0,.016,1.161,2.8,glass,0x403a35)
          for(let s of S){
             const x=s*1.713
             panel(x,1.541,-.041,.89,2.994,glass)
             B(x,1.025,.073,.834,.092,.061,metal)
          }
       })
    }
    function plants(){
       const bed=window.CityBotanical?.(k,{name:'Press corner',seed:67331,fine:false})
       for(let x of plantpots){
          const z=151.519,y=grade(x,z)
          post(x,z,y-.047,.726,.399,0xdbd8cc,12)
          post(x,z,y+.592,.127,.449,greige,12)
          post(x,z,y+.711,.042,.376,0x483d32,12)
          shadow(x,y,z,1.144,1.152)
          if(bed)bed.add('laurel',x,y+.738,z,.911,1.263,0x66804e,{aspect:.91,yaw:x-.314})
          else E(x,y+1.184,z,.458,.649,.437,0x597249)
       }
       bed?.flush()
    }
    phases(cafe,partners,plants)
 }
 function pressAnnex(){
    const glass=k.finish('shopglass')
    function glazed(x0,z0,a,w,count,kind,cap=21.663){
       const p=w/count,club=kind===1,lobby=kind===2,historic=kind===3
       const level=x=>grade(x0+x*cos(a),z0-x*sin(a))
       G(x0,0,z0,a,()=>{
          const y0=level(0),header=y0+4.377,skin=historic?biscuit:0x353c3f
          B(0,header+.209,-.231,w-.013,.628,.518,skin)
          B(0,header+.076,-1.417,w-.019,.303,2.921,bronze)
          B(0,(cap+header+.331)/2,-1.441,w-.024,cap-header-.29,2.919,0x3d4244)
          B(0,cap-.159,-.066,w-.018,.317,.287,historic?biscuit:silver)
          B(0,y0+2.277,-2.631,w-.144,6.182,.163,ink)
          B(0,y0+1.796,-2.484,w-.222,3.92,.086,lobby?0x7c7062:club?0x744933:0x2d4144)
          if(lobby)type(9,0,y0+1.864,-2.406,4.311,.975)
          const door=club?1:lobby?floor(count*.5):kind===4?count-2:-1
          for(let i=0;i<count;i++){
             const x=(i+.5)*p-w*.5,y=level(x),h=header-y
             const face=club?0x75422b:lobby?0x9c8e70:0x3e6063
             B(x,y-.14,-1.226,p-.022,.388,2.467,lobby?slab:0x715c4b)
             B(x,y+h-.229,-1.042,p-.026,.067,.779,0x706655)
             B(x,y+h-.296,-1.048,p*.603,.071,.119,lamp)
             if(i===door){
                B(x,y+3.456,.084,p-.05,.882,.567,skin)
                B(x,y+3.112,.289,p+.046,.134,.748,iron)
                if(lobby){
                   brassDoor(x,y+.046,-.17,1.023,2.686,glass,silver)
                }else{
                   for(let d of S){
                      const u=x+d*.499
                      panel(u,y+1.561,.03,.939,2.784,glass)
                      B(u,y+.212,.115,.953,.258,.163,silver)
                      B(u,y+1.322,.108,.953,.054,.091,slab)
                      B(x+d*.969,y+1.593,.101,.096,2.939,.156,silver)
                      B(x+d*.117,y+1.263,.229,.038,.894,.097,burnished)
                   }
                   B(x,y+1.534,.112,.099,2.941,.157,silver)
                   B(x,y+3.423,.398,1.328,.397,.157,black)
                   type(9,x,y+3.439,.482,.947,.334)
                }
             }else{
                panel(x,y+h*.5,-.093,p-.083,h-.065,glass)
                B(x,y+.153,.019,p-.098,.239,.123,skin)
                B(x,header-.818,.038,p-.064,.094,.194,silver)
                if(club){
                   // Racks of shafts with staggered iron heads occupy the
                   // wooden wall behind the showroom glass on 42nd.
                   const tones=[0xa74d2b,0x364750,0x566457,0x703b32,0x362a26]
                   B(x,y+1.557,-2.296,p-.157,2.821,.084,0x654328)
                   B(x,y+2.737,-2.077,p-.177,.163,.623,0x927253)
                   B(x,y+2.621,-2.125,p-.294,.054,.149,warm)
                   B(x,y+3.028,-2.223,p-.176,.573,.349,0x242b29)
                   strip(x,y+3.018,-2.026,1.818,.485,170*(i%6),1536,170,64)
                   if(i===5){
                      B(x,y+1.718,-1.801,p-.263,1.68,.092,0x191e22)
                      strip(x,y+1.727,-1.739,p-.342,1.545,0,1600,512,192)
                      B(x,y+.44,-1.087,p-.168,.054,1.491,0x447744)
                   }
                   B(x,y+.66,-2.117,p-.191,.916,.524,0x513d28)
                   B(x,y+1.147,-2.067,p-.098,.114,.671,0xa6855e)
                   for(let j=0;j<11;j++){
                      const u=x+(j-5)*(p-.44)/11,v=y+1.374
                      B(u,v+.441,-2.033,.037,1.284,.034,j%3?0xc1c3bf:0x475b6a,0,.071,.146)
                      B(u-.073,v+.897,-2.071,.054,.369,.073,tones[(j+i)%5],0,.069,.146)
                      B(u+.136,v-.169,-1.977,.159,.078,.065,0x929b9f,0,.037,-.24)
                   }
                   if(i%2===0){
                      const d=sin(i*1.92)*.196
                      B(x,y+.277,-1.22,p-.417,.474,1.183,0x8c754e)
                      B(x,y+.519,-1.209,p-.392,.079,1.221,0x668151)
                      post(x+d,-1.271,y+.556,.838,.217,tones[(i+1)%5],9)
                      post(x+d,-1.271,y+1.372,.089,.231,ivory,9)
                      for(let j=-2;j<=2;j++){
                         const u=x+d+j*.116
                         R(x+d+j*.066,y+1.402,-1.27,u,y+1.876,-1.366,.014,iron,5)
                         B(u+.042,y+1.879,-1.332,.116,.092,.148,greyBlue,0,.167,.224)
                      }
                   }
                }else if(lobby){
                   B(x,y+.667,-1.553,p-.209,.91,.848,face)
                   B(x,y+1.163,-1.568,p-.177,.112,.941,biscuit)
                   for(let j=-2;j<=2;j++)B(x+j*.326,y+2.557,-2.172,.081,1.93,.208,greige)
                }else{
                   B(x,y+.858,-1.766,p-.239,1.592,.891,face)
                   B(x,y+1.667,-1.693,p-.186,.067,.951,slab)
                   B(x,y+1.936,-1.766,.489,.457,.221,ink)
                   strip(x,y+2.848,-2.248,p-.108,2.736,88,1342,936,194)
                   if(i===1)type(historic?0:9,x,y+2.681,-1.848,p-.377,.442)
                }
             }
             const top=cap-.361,m=header+.47
             if(historic){
                strip(x,(top+m)*.5,.147,p-.128,top-m,(i%4)*256,904,256,182)
             }else{
                B(x,(top+m)*.5,.042,p-.118,top-m,.108,0x34424b)
                panel(x,(top+m)*.5,.111,p-.169,top-m-.081,glass)
                if(i%3===1)B(x,m+.387,.114,p-.217,.046,.067,silver)
             }
          }
          for(let i=0;i<=count;i++){
             const u=i*p-w*.5,y=level(u),w0=i===0||i===count?.174:.114
             B(u,(cap+y-.272)*.5,.058,w0,cap-y+.264,.229,skin)
             B(u,(cap+y-.133)*.5,.164,w0*.681,cap-y-.317,.057,historic?biscuit:slab)
          }
          if(club||lobby){
             B(0,header+.202,.221,w-.073,1.273,.487,0x182328)
             B(0,header-.476,.389,w-.169,.138,.576,0x353a39)
             B(0,header-.541,.623,w-.342,.048,.066,0xe9dcc2)
             type(club?3:8,0,header+.252,.486,club?7.017:8.311,.847)
             if(lobby){
                B(0,header-.613,1.244,8.413,.193,3.124,0x252729)
                B(0,header-.677,2.762,8.514,.199,.171,0xb6ae98)
                for(let t of S)R(t*3.871,header-.397,2.694,t*3.871,header+1.024,.176,.033,silver,6)
             }
          }else if(historic)flower(0,header+.123,.274,w-.147,.536)
       })
    }
    // The lower 1959 wing moves back twice on the Second Avenue corner.
    phases(
       function clubChampion(){glazed(454.721,90.86,PI,23.17,7,1)},
       function annexLobby(){glazed(475.491,90.866,PI,18.266,7,2)},
       function annexEast(){glazed(492.926,90.871,PI,16.544,6,4)},
       function sideLobby(){glazed(501.227,96.787,Q,11.851,4,0)},
       function return42(){glazed(504.777,102.743,PI,7.019,3,0)},
       function secondView(){glazed(508.33,111.703,Q,17.879,6,4)},
       function secondShoulder(){glazed(510.274,120.742,PI,3.733,2,0,21.575)},
       function secondPlant(){glazed(512.168,127.905,Q,14.228,5,3,21.583)}
    )
 }
 function news(){
   // Original 36-storey tower, press plant and the lower eastward expansion.
   const limestone=far?0xafa492:stone(k,c,'newsStone',[181,165,142],.254)
   for(let [x,z,w,d,a,t,f]of [
     [427.38,121.12,30.04,58.31,11.85,39.7,7],
     [427.38,120.581,30.04,45.19,39.7,57.7,5],
     [427.38,107.591,30.04,19.182,57.7,125.97,17],
     [427.42,130.25,18.98,25.97,57.7,103.9,12],
     [427.42,126.94,18.98,19.35,103.9,126.02,6],
     [427.42,117.49,18.961,39,126.02,133.25,2],
     [427.42,119.41,18.978,35.03,133.25,140.55,2],
     [427.42,116.88,18.962,30.003,140.55,148.83,2],
     [476.126,135.551,72.061,29.684,8.08,39.76,8],
     [475.486,111.784,65.732,17.81,8.079,71.922,17],
     [476.793,131.171,57.376,20.63,39.76,57.686,5]
   ])upper(x,z,w,d,ny+a,ny+t,f,0,2.207)
   B(447.251,17.735,112.18,7.66,7.484,17.436,black)
   B(472.262,21.931,96.899,58.107,.717,12.128,limestone)
   if(near){
      // Pull the opaque backing out of the display windows and service
      // reveals. The narrow upper return does not cross the E 42nd walk.
      B(475.194,14.487,135.455,68.307,14.202,24.111,gray)
      B(476.922,14.506,113.421,57.455,13.895,14.592,gray)
      B(470.982,17.123,98.206,55.622,9.102,9.317,0x252c30)
   }else{
      B(476.61,14.487,135.527,71.126,14.202,29.541,gray)
      B(478.174,14.506,112.033,59.994,13.895,17.85,gray)
      B(472.262,18.21,96.899,58.029,6.862,12.04,0x252c30)
   }
   G(nx,ny,nz,0,()=>{
     B(0,8.672,40.519,30.354,6.184,34.782,black)
     B(0,2.394,near?43.824:44.678,29.712,9.529,near?25.59:27.298,black)
     if(!near)B(0,5.46,15,29.711,12.526,30,gray)
     for(let s of S){
       B(s*12.784,4.631,near?28.197:28.974,4.164,14.426,near?56.658:58.212,limestone)
       B(s*7.581,4.629,-.053,4.922,14.411,.82,limestone)
     }
     if(far)return
     for(let j=-6;j<=6;j++){
       let x=j*2.31
       if(j)B(x,6.323,-.331,.357,11.08,.509,limestone)
       if(abs(j)>2)facade(x,6.871,-.642,1.856,4.169,PI,1,1)
     }
     G(0,0,-.638,PI,()=>{
       if(near)return phases(towerPortal)
       B(0,7.881,.223,9.869,7.66,.477,polished)
       for(let s of S){
          B(s*2.811,1.61,.24,3.343,3.373,.611,ink)
          B(s*5.322,5.64,.511,.62,8.411,.713,alabaster)
          street(s*10.569,.477,0,6.81,-.36,5.71,2,null)
       }
       B(0,3.835,.435,9.819,1.393,1.577,bronze)
     })
     if(near)phases(function newsEntry(){
       for(let j=0;j<3;j++){
          const y=-.036-.121*j,z=-.783-j*.344
          B(0,y-.264,z,4.412,.523,.38,slab)
          B(0,y-.041,z-.191,4.397,.062,.049,0xa69577)
       }
       B(0,-.186,-.427,4.409,.367,.55,slab)
       B(0,-.018,-.164,2.223,.053,1.248,0x2a231e)
     },newsHall)
   })
   if(far)return
   if(near)return phases(towerBack,plantBack,westAlley,pressCorner,pressAnnex)
   for(let x of plantpots){
      const y=grade(x,151.519)
      B(x,y+.319,151.519,.749,.823,.745,greige)
      B(x,y+1.044,151.519,.739,.909,.734,0x53613e)
   }
   phases(function pressBlock(){
      street(472.213,90.828,PI,57.856,14.414,7.319,11,null)
      street(512.206,135.569,Q,29.45,14.143,7.231,6,null)
      for(let i=0;i<5;i++){
        let x=454.911+i*11.677
        B(x,15.216,150.421,7.72,6.903,.28,black)
        B(x,15.11,150.581,7.274,6.691,.129,gray)
        if(near)for(let j=0;j<18;j++)B(x,12.578+j*.321,150.674,7.251,.073,.048,iron)
      }
   })
 }
 function hotels(){
   const stoneColor=0xbba690,pale=0xd9c9ac,brick=0x9b633e
   function roof(x,z,w,d,y,h){
     const p=[],idx=[]
     for(let i=0;i<4;i++){
       let j=p.length/3
       p.push(x,y+h,z)
       for(let q of [i,i+1])p.push(x+S[+(q%4===0||q%4===1)]*w/2,y,z+S[+(q%4===1||q%4===2)]*d/2)
       idx.push(j,j+2,j+1)
     }
     mesh(p,idx,0x705143)
     B(x,y,z,w+.306,.261,d+.293,brick)
   }
   function arch(x,y,z,r,thick,m,n=13){
     for(let j=0;j<n;j++){
       const a=PI*(j+.5)/n
       B(x+cos(a)*r,y+sin(a)*r,z,thick,2*r*Math.tan(PI/(2*n)),thick,m,0,0,a)
     }
   }
   function frontage(x,z,a,w,n,old,main=true){
     const y=grade(x,z),base=old?14.286:13.88,roof=base+10.943
     G(x,0,z,a,()=>{
       const p=w/n,glass=near&&k.shared.shopDepth,pane=new T.PlaneGeometry()
       pane.setAttribute("color",new T.Float32BufferAttribute(new Float32Array(12),3))
       B(0,base+3.98,-.303,w,13.885,.584,stoneColor)
       for(let j=0;j<n;j++){
         let u=(j-(n-1)/2)*p
         let y=grade(x+cos(a)*u,z-sin(a)*u)
         if(abs(u)<.1&&main)continue
         B(u,y+2.373,.045,p-.569,5.251,.167,black)
         if(glass){
           glass.userData.encode(pane,0,0,4.73,p-.876,1,{x:0,w:p-.876,h:4.73,j:old?(j%3?10:14):j%3?9:8,entrySide:0,seed:1617+j*43})
           k.add(pane,glass,tmp.makeScale(p-.876,4.73,1).setPosition(u,y+2.389,.169))
         }else B(u,y+2.393,.145,p-.877,4.706,.117,0x435158)
         for(let h of [y+.264,y+3.246,y+4.627])B(u,h,.223,p-.663,.086,.096,silver)
         if(near)for(let s of S)B(u+s*p*.19,y+2.461,.234,.073,4.767,.086,ink)
         B(u,base+6.905,.055,p-.77,3.606,.201,0x4c4d4c)
         B(u,base+6.847,.186,p*.562,3.174,.092,0x273139)
         if(near)arch(u,base+7.423,.217,p*.334,.25,pale,11)
         if(near)for(let q of [-1,0,1])B(u+q*p*.186,base+6.72,.261,.072,3.32,.083,brass)
       }
       for(let j=0;j<=n;j++){
         let u=(j-n/2)*p
         B(u,base+4.224,.166,.511,10.993,.442,pale)
         B(u,base+4.825,.244,.863,.362,.534,stoneColor)
         B(u,base+7.526,.224,.768,.294,.61,pale)
         if(near){
           for(let s of S)B(u+s*.231,base+7.255,.406,.198,.43,.227,stoneColor)
           B(u,base+9.373,.292,.713,.713,.23,brick,0,0,PI/4)
           B(u,base+9.373,.44,.441,.441,.138,pale,0,0,PI/4)
         }
       }
       for(let h of [4.826,10.36,10.751])B(0,base+h,.217,w+.46,.244,.592,pale)
       if(!main)return
       B(0,base+3.318,.146,6.12,7.927,.388,black)
       B(0,base+3.242,.372,5.818,7.432,.212,0x454541)
       for(let s of S){
         B(s*3.331,base+2.51,.33,.637,6.744,.884,pale)
         B(s*3.322,base+5.464,.366,1.174,.427,1.04,stoneColor)
         if(near)for(let i=0;i<3;i++)post(s*(3.048+i*.253),.859,base-.43,5.665,.126,stoneColor)
       }
       arch(0,base+5.576,.316,3.318,.553,pale,21)
       if(near){
         arch(0,base+5.576,.56,2.927,.19,stoneColor,19)
         arch(0,base+5.576,.616,3.681,.201,brick,19)
         for(let j=0;j<14;j++){
           const a=PI*(j+.5)/14
           beam(0,base+5.45,cos(a)*2.83,base+5.591+sin(a)*2.83,.622,.084,metal)
         }
         B(0,y+1.822,.521,5.34,3.807,.141,0x273539)
         for(let j=-3;j<=3;j++)B(j*.866,y+1.896,.618,.073,3.821,.098,metal)
         for(let j of [-1,1]){
           post(j*2.916,3.276,y,3.37,.053,metal)
           B(j*3.366,y+2.802,1.106,.396,.849,.392,alabaster)
           for(let h of [2.349,3.232])B(j*3.366,y+h,1.106,.57,.093,.526,iron)
         }
       }
       if(near&&old)for(let u of [-1,1]){
         for(let j=0;j<4;j++){
           B(u*(3.724+j*.116),y+3.872,.553,.12,7.729,.657,stoneColor)
           B(u*(3.724+j*.116),y+7.689,.558,.121,.226,.799,pale)
         }
         for(let j=0;j<5;j++)B(u*3.898,y+8.019+j*.384,.591,1.013-j*.153,.321,.547,stoneColor)
       }
       if(near&&!old){
         B(0,y+9.495,.381,7.771,.502,.491,stoneColor)
         for(let j=-6;j<=6;j++)B(j*.585,y+9.519,.681,.328,.328,.187,pale,0,0,PI/4)
       }
       B(0,y+3.457,2.027,6.736,.287,3.76,old?0x22352b:0x27262d)
       B(0,y+3.352,3.883,6.774,.654,.211,old?0x22352b:0x27262d)
       if(near){
         sign(old?37:36,0,y+3.386,4.003,5.631,.429)
         for(let j=-4;j<=4;j++)B(j*.67,y+3.29,1.908,.216,.083,2.72,warm)
       }
     })
   }
   // Lexington and Shelton roof envelopes follow the stepped tower plates,
   // keeping the narrow eastern tail distinct from adjoining apartment blocks.
   for(let [x,z,w,d,a,u,f]of [[190.22,-456.87,43.31,41.06,10.97,50.36,12],[195.48,-428.16,10.98,22.58,0,50.304,15],[190.13,-456.77,33.96,32.434,50.36,71.1,6],[186.922,-456.51,21.965,27.019,71.1,109.3,11],[185.11,-456.46,12.01,16.838,109.3,114.78,2]]){
     upper(x,z,w,d,14.286+a,14.286+u,f,4,2.193)
   }
   B(190.22,18.334,-456.87,43.226,13.83,40.865,stoneColor)
   roof(185.16,-456.382,12.016,16.876,128.925,3.92)
   for(let [x,z,w,d,a,u,f]of [[194.36,-383.063,52.352,30.028,10.977,37.29,8],[192.177,-382.59,47.98,28.027,37.29,49.313,4],[189.099,-382.116,37.84,24.927,49.313,64.67,5],[184.12,-381.379,25.07,21.73,64.67,83.462,6],[183.98,-381.267,18.72,17.64,83.46,92.833,3]]){
     upper(x,z,w,d,13.88+a,13.88+u,f,5,2.264)
   }
   B(194.36,17.932,-383.063,52.23,13.791,29.987,stoneColor)
   for(let s of S){
     B(183.92,107.116,-381.31+s*5.73,5.706,5.812,5.816,brick)
     roof(183.92,-381.31+s*5.73,6.22,6.22,109.973,3.83)
   }
   if(far)return
   frontage(168.553,-456.81,-Q,40.89,9,true)
   frontage(168.137,-383.075,-Q,29.863,7,false)
   frontage(190.23,-477.427,PI,43.356,10,true,false)
   frontage(194.28,-398.119,PI,52.166,12,false,false)
   for(let [x,z,h,w,d]of [[168.69,-456.79,50.38,43.21,40.92],[168.27,-383.06,37.28,52.33,29.97]]){
     for(let j=0;j<=12;j++){
       const Z=z+d*(j/12-.5)
       B(x-.194,14+(11+h)*.5,Z,.331,h-11,.344,brick)
       B(x-.208,14+h-.636,Z,.536,1.386,.584,pale)
     }
     B(x+w*.5,14+h-.184,z,w+.618,.331,d+.851,pale)
   }
 }
 function towers(){
   function slab(x,z,w,d,low,top,levels,t,crown){
     const stonework=t===32,coal=t===30?0x292a2c:0x35383b
     const frame=stonework?0x895649:t===30?0x534e49:0x5a6267
     const H=top-low
     B(x,(low+top)*.5,z,w,H,d,frame)
     if(far)return
     B(x,top-.054,z,w+.138,.128,d+.137,stonework?0x6e4c41:0x6b6d70)
     for(let j=0;j<4;j++)G(x,low,z,j*Q,()=>G(0,0,(j%2?w:d)*.5,0,()=>{
        const length=j%2?d:w,n=stonework?(j%2?15:8):round(length/(t===30?1.463:1.588))
        facade(0,0,.024,length,H-.108,0,n,levels,stonework?6+j%2:t===30?1:2)
        if(stonework){
           if(near)for(const s of S)P((length/2-.083)*s,H/2,.037,.165,H,frame)
           return
        }
        if(t===30&&crown){
           const vent=H/levels*5.5,h=H/levels*2.53
           P(0,vent,.041,length,h,coal)
           if(near)for(let i=0;i<18;i++)P(0,vent+h*((i+.5)/18-.5),.052,length,.151,0x625951)
        }
        if(t===31)for(let i=1;i<levels;i++){
           const Y=(H-.108)*i/levels
           P(0,Y,.042,length,.875,0x54595a)
           if(near){
              P(0,Y-.391,.067,length,.063,coal)
              P(0,Y+.421,.067,length,.071,0x848e90)
           }
        }
        if(near)for(let i=1;i<n;i++){
           let u=(i/n-.5)*length
           if(i%3===0||t===30)B(u,H*.5,.093,.098,H,.171,coal)
           P(u,H*.5,.191,.076,H,t===30?0x5e5e5d:0x858d8f)
        }
        for(let s of S)B(s*(length*.5-.147),H*.5,.099,.294,H,.236,frame)
     }))
   }
   let dag=key==='unplaza'
   const polished=near?stone(k,c,'granite',[87,79,72],.38):gray
   for(let [x,z,w,d,h,stories,t]of dag?[[491.78,-368.026,35.02,51.493,198.023,48,30]]:
     [[350.662,-447.27,39.881,50.672,142.381,39,31],[273.486,-441.668,26.763,49.168,173.421,50,32]]){
     const y=grade(x,z),low=dag?46.317:t===31?46.418:26.392
     const X=dag?489.212:t===31?349.49:276.523,Z1=dag?-368.439:t===31?-447.414:-446.748
     const W=dag?29.683:t===31?27.162:20.748,D=dag?43.133:t===31?37.166:38.122
     if(t!==32)slab(x,z,w,d,y+6.977,y+low,round(low/3.7)-2,t,false)
     else B(x,y+6.95,z,w,.23,d,0x764a41)
     slab(X,Z1,W,D,y+(t===32?6.977:low),y+h-.869,stories-(t===32?2:round(low/3.7)),t,true)
     B(X,y+h+.982,Z1,W*.777,3.91,D*.774,gray)
     const gap=t===31?4.387:0
     B(x+gap*.5,y+1.468,z,w-.286-gap,11.019,d-.259,polished)
     if(far)continue
     // Mechanical roof. Raised parapets leave the service deck visible
     // from above the avenue, with paired fan banks and conduit runs.
     G(X,y+h+2.937,Z1,0,()=>{
        const A=W*.777,C=D*.774
        for(let s of S){
           B(0,.301,s*(C*.5-.155),A,.621,.311,metal)
           B(s*(A*.5-.159),.308,0,.311,.633,C-.622,metal)
           P(0,-1.872,s*(C*.5+.026),A-.743,2.924,0x3f494b,s>0?0:PI)
           B(s*A*.227,.822,0,A*.297,1.729,C*.613,silver)
           for(let j=-1;j<=1;j++){
              const x=s*A*.227,z=j*C*.196,r=min(A*.119,C*.081)
              if(!near){B(x,1.73,z,r*2,.102,r*2,ink);continue}
              post(x,z,1.657,.239,r,metal,12)
              post(x,z,1.877,.067,r*.869,ink,12)
              for(let i=0;i<4;i++)B(x,1.957,z,r*1.721,.028,.104,gray,i*PI/4)
              post(x,z,1.938,.134,r*.211,gray,7)
           }
           if(near){
              R(s*.39,.484,-C*.379,s*.39,.484,C*.379,.145,metal,7)
              for(let j=-1;j<=1;j++)R(s*.39,.484,j*C*.196,s*A*.227,.484,j*C*.196,.127,metal,7)
           }
        }
     })
     const a=t===31?-1:1
     street(x+a*(w/2-gap),z,Q*a,d,y-.219,6.883,round(d/5.417),t)
     if(gap){
       const paving=texture(k,c,'arcade',128,128,q=>{
         q.fillStyle='#cfcfc9';q.fillRect(0,0,128,128)
         for(let j=0;j<4;j++)for(let i=0;i<4;i++){
           q.fillStyle=i===j?'#dfddd1':'#c9c7bb';q.fillRect(32*i,32*j,32,32)
           q.strokeStyle='#4c4441';q.lineWidth=1.61;q.strokeRect(i*32,j*32,32,32)
         }
         q.strokeStyle='#3d3332';q.lineWidth=6.6;q.strokeRect(0,0,128,128)
       },{},.459)
       const pos=[],uv=[],index=[]
       for(let Z of [-472.684,-469.34,-425.31,-421.95]){
         for(let X of [330.394,331.82,335.193]){
           const n=pos.length/3
           pos.push(X,pavement(X,Z),Z);uv.push(X-330.394,Z+472.684)
           if(n>=3&&n%3)index.push(n-4,n-1,n,n-4,n,n-3)
         }
       }
       mesh(pos,index,paving,uv)
       B(332.72,11.641,-447.29,4.844,.555,50.498,0x665e53)
       B(332.93,19.131,-447.323,4.589,.458,50.526,polished)
       for(let j=0;j<=8;j++){
         let z=-472.26+j*6.227
         B(331.297,15.452,z,.693,7.371,.726,polished)
         B(331.297,18.674,z,.882,.445,.908,silver)
         B(331.297,12.688,z,.844,.717,.862,iron)
       }
       if(near){
         for(let i=0;i<100;i+=5)B(333,18.819,-472.268+i*.501,1.067,.161,.247,lamp)
         for(let q of [10.42,16.64,35.21]){
           let z=-472.26+q
           B(334.25,12.563,z,.604,.429,2.431,black)
           for(let j=0;j<6;j++)B(334.001+j*.09,12.823,z,.075,.093,2.46,0x935a38)
         }
       }
     }
     street(x-a*w/2,z,-Q*a,d,y-.097,6.91,round(d/5.413),null)
     for(let s of S){
       street(x+gap*.5,z+s*d/2,s>0?0:PI,w-gap,y-.176,6.923,round(w/5.29),null)
       if(gap&&s<0)continue
       B(x+s*(w*.5-.169),y+3.124,z,.306,8.1,d+.227,0x332b26)
       if(near)for(let i=0;i<9;i++){
         const e=z+d*(i/8-.5)
         B(x+s*w*.5,y+2.981,e,.727,8.066,.646,polished)
         B(x+s*w*.5,y+6.804,e,.817,.24,.811,silver)
       }
     }
   }
 }
 function gardens(){
   const homes=[[15.1,13.3,15.4,13.2,13.16,13.46,13.44,13.49,13.48,13.08],[17.98,17.32,13.06,15.84,16.37,16.04,13.05,16.14,13.18,16.22]]
   const colors=[0xb4afa3,0xe0cda4,0xb99274,0xd7c8ae,0xa59f8e,0xcdc7b9,0xbabeae,0xbca580,0xead9be,0xa49076]
   const listed=L.gardens.bins
   for(let i=0;i<listed.length;i++){
     const shape=b.members[listed[i]]
     if(!shape)continue
     const [l,v,r,u]=CityGeo.bbox(shape.map(([x,z])=>spot(x,z))),x=(l+r)*.5,z=(v+u)*.5
     const s=i<10?1:-1,w=r-l-.053,h=homes[s>0?0:1][i%10],d=u-v
     const y=grade(x,s>0?u:v),color=colors[(i+s+11)%10],trim=i%4===0?0x9b816d:0xd9cfbc
     const door=i%3===0?0x32463e:i%3===1?0x372b26:0x52462c
     B(x,y+h/2-.94,z,w,h+1.88,d,color)
     B(x,y+h+.169,z,w+.023,.35,d+.231,gray)
     if(far)continue
     const f=h>14.91?5:4,n=w>9?5:3
     for(let t of S)G(x,y,z+t*d/2,t>0?0:PI,()=>{
       const front=t===s
       B(0,h-.246,.118,w,.427,.343,trim)
       B(0,h-.57,.123,w,.122,.238,color)
       const entry=i%3===2?0:i%2===0?1-n:-1+n
       for(let j=0;j<n;j++){
         let x=(j+.5-n/2)*w/n
         for(let z=0;z<f;z++){
           let mid=(z+.5)*(h-.52)/f,v=(h-.54)/f*.627,W=w/n*.568
           if(front&&z===0&&j*2-n+1===entry){
             B(x,1.511,.153,1.363,2.842,.228,door)
             B(x,2.376,.292,1.017,.724,.089,black)
             for(let a of S){
               B(x+a*.739,1.46,.182,.179,2.968,.284,trim)
               B(x+a*.259,1.129,.281,.371,1.337,.101,gray)
             }
             B(x,2.906,.239,1.818,.208,.459,trim)
             B(x,1.761,.328,.492,.121,.097,metal)
             if(near){
               B(x,.093,.356,1.777,.229,.75,trim)
               B(x,.249,.236,1.588,.155,.477,trim)
               circle(x+.382,1.226,.39,.053,.06,metal,8)
               if(i%3===0)for(let a of S){
                 B(x+a*.759,2.004,.433,.163,.34,.143,alabaster)
                 B(x+a*.759,2.209,.432,.207,.089,.196,black)
               }
             }
             continue
           }
           B(x,mid,.081,W+.151,v+.167,.167,trim)
           facade(x,mid-v/2,.185,W,v,0,1,1,3)
           if(!near)continue
           B(x,mid-v/2-.066,.201,W+.24,.125,.316,trim)
           if(i%4===1&&z>0)for(let a of S){
             B(x+a*W*.716,mid,.126,W*.38,v+.056,.108,door)
             for(let j=0;j<9;j++)B(x+a*W*.716,mid-v*.45+j*v*.106,.187,W*.311,.044,.036,black)
           }
           if(z===1&&front&&(i%3===0||j===1)){
             B(x,mid-v/2+.521,.421,W+.26,.061,.074,ink)
             B(x,mid-v/2,.33,W+.238,.138,.377,ink)
             for(let j=0;j<8;j++)B(x+(j/7-.5)*(W+.21),mid-v/2+.248,.426,.026,.535,.037,ink)
           }
         }
       }
     })
     B(x-w*.251,y+h+.47,z,1.122,1.806,1.093,0x824c36)
     if(near)for(let j=0;j<3;j++)post(x-w*.251-.336+j*.327,z,y+h+1.3,.517,.091,0x7e4e33)
   }
 }
}
})()
