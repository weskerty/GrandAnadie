// East 42nd Street grade separation and the Ford Foundation garden.
// Coordinates in the terminal's survey frame. See research/tudorCity.md.
;(()=>{
const {min,max,floor,ceil,abs,hypot,round,cos,sin,PI,atan2}=Math,Q=PI/2,T=2*PI,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862,A=.06274657314
const project=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const clip=x=>min(1,max(0,x)),inside=(x,z,a,b,c,d)=>x>a&&x<b&&z>c&&z<d
const garden=16.26,step=.16,deck=22.83
const retailPots=[31.949,38.131,46.641]
// The church is set back from the street. From the west end of the
// granite plinth a public stair reaches the west-facing entry doors.
const coveStart=575.117,coveTread=.275,coveRise=.166,coveBase=15.468,coveCount=28
const coveY=i=>coveBase+coveRise*i
const coveX=i=>coveStart+coveTread*i
function coveWalk(x,z){
 if(inside(x,z,573.71,584.64,91.399,94.819))
   return coveY(min(coveCount,max(0,ceil((x-coveStart)/coveTread))))
}
function coveWall(x,z){
 if(x>542.514&&x<543.078&&retailPots.some(q=>abs(z-q)<.406))return true
 if(inside(x,z,610.257,617.862,89.729,90.478))return true
 if(abs(abs(x-614.06)-3.407)<.331&&abs(z-89.635)<.38)return true
 if(abs(abs(x-614.06)-2.495)<.081&&abs(z-87.266)<.093)return true
 if(inside(x,z,584.623,596.141,91.394,92.957))return true
 if(inside(x,z,573.648,584.655,94.703,96.541))return true
 return inside(x,z,575.011,584.648,91.303,91.624)
}
const flights=[46,37.2,28.4],stair=(n,t)=>ceil(clip(t)*n)
const rise=z=>garden+step*flights.reduce((v,a)=>v+stair(8,(a-z)/2.72),0)
const wells=[
 [606.4,614.2,41.32,49.12,0],
 [600,602.76,43.4,48.25,1],[600,603.57,34.6,39.95,1],[600,604.89,25.9,31.62,1],
 [601.27,608.63,16.85,21.85,1],[614.82,622.25,16.85,22.1,1],
 [607,617.38,26.21,31.56,1],[605.68,614.58,34.59,38.68,1],
 [617.01,622.19,34.5,39.96,1],[617.16,622.28,42.01,48.98,1],
 [590.65,593.15,43.83,49.16,1],[590.65,593.15,34.66,39.69,1],[590.65,593.15,25.88,31.38,1],
 [619.93,622.27,25.91,31.66,1],[588.18,592.07,16.61,18.11,2]
]
function fordStep(x,z){
 if(x<575||x>629||z<.71||z>58.9)return null
 if(z<4.5)return abs(x-596.6)<3.2?18.18+step*stair(12,(z-.71)/3.79):null
 if(z>55.9)return abs(x-596.6)<3.2?garden-step*floor(clip((z-56.37)/2.53)*4):null
 return rise(z)
}
function fordWall(x,z){
 if(!inside(x,z,574.95,629.17,.71,56.7))return false
 if(z<4.64)return z>4.27&&abs(x-596.6)>2.32
 if(z<16.46)return abs(x-596.6)>3.01||z>15.26&&abs(x-596.6)>1.96
 if(z>52.53)return abs(x-596.6)>2.28
 if(x<590.91||x>624.7)return true
 if(z>51.48&&z<52.52&&[612,599.83].some(q=>abs(x-q)<1.12))return true
 if(wells.some(([a,b,c,d])=>inside(x,z,a-.15,b+.15,c-.15,d+.15)))return true
 if(z<46.15&&z>25.48&&abs(x-596.6)<.167)return true
 return false
}
// Each outdoor stair is folded into three flights with 1.4 m landings.
const tread=i=>634.28+i*.346+floor(i/11)*1.4
const stepsX=Array.from({length:33},(_,i)=>tread(i))
const stairStart=s=>s<0?16.63:16.64
const groundZ=s=>s<0?57.45:93.31
function outsideSteps(x,s){
 const i=stepsX.findIndex(t=>x<t)
 return stairStart(s)+(deck-stairStart(s))*(i<0?1:i/33)
}
const plazaY=(z,x=700.23)=>deck-(4.51+(x-700)*.051)*clip((26-z)/28)-(5.345+(x-700)*.083)*clip((z-123)/31)
const parkZ=[40.08,109.39]
function townStep(x,z,feet){
 if(!inside(x,z,633.96,708.62,-2,154))return null
 if(z>60.06&&z<90.76){
   if(x<692.01||feet<20.75)return null
   return deck
 }
 if(x>=691.91)return plazaY(z,x)
 const s=z>75?1:-1
 if(x<651.86&&abs(z-groundZ(s))<2.63)return outsideSteps(x,s)
 if(x>=651.86&&z>=26&&z<=123)return deck
 return null
}
const trees=[[-14,-7],[-15,6],[-7,8],[7,7.6],[12,-7],[3,-7],[-6,-7],[14,6]]
const benches=[[-9,-4.45],[8,-4.45],[0,-4.45],[-9,4.45],[8,4.45],[0,4.45]]
function townBlock(x,z,eye){
 if(!inside(x,z,633.7,709.1,-3,155))return false
 if(z>60.06&&z<90.76)return eye>22.27&&(x<692.39||x>708.17)
 if(abs(x-708.46)<.24||x>705.74&&(abs(z-29.54)<2.154||abs(z-120.58)<2.154))return true
 const s=z>75?1:-1,d=abs(z-groundZ(s))
 if(x<651.86)return x>=634.1&&d>2.07&&d<2.67
 if(x<652.29&&d>2.1)return z>25.9&&z<123.16
 if(z<26||z>123)return abs(x-691.95)<.3
 if(d>2.07&&d<2.65&&x<691.94)return true
 if(x<692.1&&(z<26.48||z>122.49))return true
 const u=x-671.91,v=z-parkZ[s<0?0:1]
 if(abs(v)<12.96&&abs(u)<18.58){
   if(abs(v)>12.51||abs(u)>18.06&&abs(v)>1.79)return true
   if(trees.some(([a,b])=>hypot(u-a,v-b)<.4))return true
   if(benches.some(([a,b])=>abs(u-a)<1.36&&abs(v-b)<.61))return true
   if(abs(v)<.44&&[-9.7,-3.336,3.028].some(a=>abs(u-a)<.34))return true
   if(s>0&&hypot(u,v)<.76)return true
 }
 return false
}
const L=window.Landmarks||={}
for(const [key,label,h,bins,walk,block]of [
 ['ford','Ford Foundation Center for Social Justice',71,['1038659'],fordStep,fordWall],
 ['tudorCity','Tudor City Place',102,['1038660','1038655'],townStep,townBlock],
 ['covenant','East 42nd Street · Tudor City',134,['1038657','1038656','1038658']]
]){
 const p=L[key]={label,bins,h,combine:true,north:29,absoluteY:true,phased:true,phaseMid:true,
   build(k,b,lod=0){
     function buildSite(){k.group(X,0,Z,A,()=>draw(k,key,lod))}
     if(lod>1||!k.phases)return buildSite()
     const cache=k.shared.tudor||={}
     // Let the first tower pay for one surface at a time. The other
     // two sites can reuse each completed material immediately.
     const names=['slab','stone']
     if(!lod){
       names.push('brick','walk')
       if(key==='tudorCity')names.push('wall','road','grass')
     }
     k.phases(...names.filter(name=>!cache[name]).map(name=>function masonry(){stone(k,cache,name)}),
       function plantings(){
         if(key!=='covenant'&&k.sharedSheets&&!cache.leaf)
           k.sharedSheets('tudorLeaves',paintLeaves,()=>{cache.leaf=k.shared.tudorLeaves;buildSite()})
         else buildSite()
       })
   }}
 if(key==='covenant')p.init=(k,b)=>{
   const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
   p.block=(x,z)=>coveWall(x+u,z+v)
   p.walk=(x,z)=>coveWalk(x+u,z+v)
   p.exteriorGuests=[
     [541.676,36.272,.974,'coffee'],[542.565,36.933,-2.217,'order'],
     [542.403,40.748,1.362,'browse'],[541.87,4.743,-.603,'coffee'],
     [542.472,11.84,1.276,'phone'],[541.133,28.293,1.123,'view'],
     [548.23,61.263,-2.068,'phone'],[563.788,61.914,-.731,'view']
   ].map(([x,z,yaw,role])=>({x:x-u,z:z-v,y:k.height(...project(x,z))+.034,yaw,role}))
 }
 if(walk){
   if(key==='ford')p.ignoreBins=bins
   p.init=(k,b)=>{
     const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
     p.walk=(x,z,y)=>walk(x+u,z+v,y)
     p.block=(x,z,y)=>block(x+u,z+v,y)
   }
 }
}
const labels=['FORD FOUNDATION','CENTER FOR SOCIAL JUSTICE','320 EAST 43RD STREET','TUDOR CITY GREENS','PROSPECT TOWER','TUDOR TOWER','25','45','CHURCH OF THE COVENANT','WOODSTOCK TOWER','Tudor City Pl','E 42 St','GARDEN','RECEPTION','GALLERY','WELCOME','TUDOR','CITY','NYC','UNITED NATIONS']
function surface(k,cache,name,prepare,w=256,h=w,opt={},tile=0){
 if(cache[name])return cache[name]
 const map=k.tex(w,h,prepare)
 if(tile){map.wrapS=map.wrapT=k.T.RepeatWrapping;map.repeat.set(tile,tile)}
 return cache[name]=new k.T.MeshStandardMaterial({map,roughness:.69,...opt})
}
const surfaces={
 slab:[[155,119,104],.307,2,3],
 stone:[[174,164,149],.237,5,9,.5],
 brick:[[136,73,48],.543,8,21,.5],
 walk:[[162,104,77],.573,7,14,.5],
 wall:[[151,142,127],.255,4,8,.5],
 road:[[81,78,73],.177,1,1],
 grass:[[95,117,49],.246,1,1]
}
function stone(k,c,key){
 if(c[key])return c[key]
 const [base,tile,nx,ny,offset=0]=surfaces[key]
 return surface(k,c,key,(ctx,w,h)=>{
   const r=k.rng(base[0]*99+base[2]),img=ctx.createImageData(w,h),d=img.data
   const val=Array.from({length:nx*ny},()=>r()*26-13)
   for(let j=0;j<w*h;j++){
     const x=j%w,y=floor(j/w),v=y/h*ny,u=x/w*nx+(floor(v)%2)*offset
     const joint=min(u%1/nx,v%1/ny)*w,t=val[floor(v)*nx+floor(u)%nx]
     const noise=(r()+r()+r()-1.5)*41
     const s=t+noise+(joint<.95?-37:joint<1.82?16:0)+6*sin(.32*x+.42*y)*sin(.67*y)
     for(let i=0;i<3;i++)d[j*4+i]=base[i]+s
     d[j*4+3]=255
   }
   ctx.putImageData(img,0,0)
 },256,256,{},tile)
}
function lettering(k,c){
 return surface(k,c,'names',(ctx)=>{
   ctx.textAlign='center';ctx.textBaseline='middle'
   for(let j=0;j<labels.length;j++){
     const x=(j%2)*512,y=floor(j/2)*92
     const large=j===16||j===17,street=j===10||j===11
     if(street){
       ctx.fillStyle='#196349';ctx.fillRect(x,y,512,92);ctx.strokeStyle='#fff';ctx.lineWidth=2.6;ctx.strokeRect(x+6,y+5,500,82)
     }
     ctx.fillStyle=large?'#f4be72':street?'#fff':'#ffe9b5'
     ctx.font=large?'bold 90px Georgia':street?'bold 74px Arial':(j<3||j===9||j>11?'bold 69px Arial':'bold 72px Georgia')
     ctx.fillText(labels[j],x+256,y+49,488)
   }
 },1024,920,{alphaTest:.32,emissive:0x684823})
}
// Compound sprays and palm fronds with a transparent edge and shaded understorey.
function leafAtlas(k,c){
 return c.leaf||=paintLeaves(k,fn=>fn(),k.tex)
}
function paintLeaves(k,phase,texture){
 const map=texture(512,512,ctx=>{
   const rnd=k.rng(75343)
   function line(x,y,x2,y2,w,col){
     ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()
   }
   function blade(x,y,d,a,b,color){
     ctx.save();ctx.translate(x,y);ctx.rotate(d);ctx.beginPath();ctx.moveTo(0,0)
     ctx.quadraticCurveTo(-b,-a*.72,0,-a);ctx.quadraticCurveTo(b,-a*.68,0,0)
     ctx.fillStyle=color;ctx.fill()
     if(a>16){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-a);ctx.quadraticCurveTo(b,-a*.68,0,0);ctx.fillStyle='#00180c4f';ctx.fill()}
     ctx.restore()
   }
   for(let i=0;i<4;i++)phase(function leafQuarter(){
     ctx.save();ctx.translate(i%2*256,floor(i/2)*256);ctx.beginPath();ctx.rect(2,2,252,252);ctx.clip()
     if(i===1||i===2){
       for(let j=0;j<13;j++){
         const d=(rnd()-.5)*1.27,dx=sin(d),dy=-cos(d),len=116+rnd()*124
         line(128,250,128+dx*len,250+dy*len,1.5,'#70823a')
         for(let a=.11;a<1;a+=i===2?.082:.046)for(let s of S){
           const h=(i===2?37:29)*(1-a*.65)
           blade(128+dx*a*len,250+dy*a*len,d+s*(.49+rnd()*.72),h*(1+rnd()*.5),i===2?h*.64:6,['#6e963a','#467434','#53833d','#34592e','#325929','#8fa548'][floor(6*rnd())])
         }
       }
     }else{
       for(let j=0;j<34;j++){
         let a=rnd()*T,d=76+rnd()*36,x=128+sin(a)*d*.83,y=128+cos(a)*d*.81
         line(130,200,x,y,1.8,'#514b27')
         for(let u=0;u<31;u++){
           let p=rnd()*T,q=rnd()*37,s=x+sin(p)*q,t=y+cos(p)*q
           let h=(5+rnd()*13)*(i?.72:1)
           blade(s,t,p,h,h*.72,['#587338','#435c2e','#6c8639','#405022','#879547','#798e3f'][floor(rnd()*6)])
           if(i===3&&rnd()<.058){
             ctx.fillStyle=['#fff5cd','#ed7c95','#f8b94c','#b46abf'][floor(a*.63)]
             ctx.beginPath();ctx.arc(s,t,2.3+rnd()*2.2,0,T);ctx.fill()
           }
         }
       }
     }
     ctx.restore()
   })
 })
 return new k.T.MeshStandardMaterial({map,roughness:.69,alphaTest:.42,side:k.T.DoubleSide,vertexColors:true,emissive:0x0a1005})
}
// Repeating casement windows. Local street reflections where available.
function windows(k,c){
 if(c.windows)return c.windows
 const m=c.windows=new k.T.MeshStandardMaterial({vertexColors:true,roughness:.79})
 m.defines={USE_UV:''}
 m.customProgramCacheKey=()=>k.eco?'tudor':'tudor-vista'
 m.onBeforeCompile=s=>{
  const head='varying vec3 tdN,tdP;\n'
  s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    tdN=mat3(modelMatrix)*normal;
    tdP=(modelMatrix*vec4(position,1.)).xyz;
  `)
  s.fragmentShader=head+`
    float tdNoise(vec2 t){
      vec3 p=fract(t.xyx*.13341);
      p+=dot(p,p.zyx+31.51);
      return fract((p.x+p.y)*p.z);
    }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 st=fract(vUv)-.5;
   vec2 pixel=clamp(fwidth(vUv),.0003,.31);
   float dice=tdNoise(floor(vUv)+floor(tdP.xz/115.));
   float style=vColor.r;
   bool tudor=style<.5;
   vec2 shape=vec2(vColor.g,vColor.b)-abs(st);
   float edge=min(shape.x,shape.y);
   vec2 mask=smoothstep(-pixel*.55,pixel*.55,shape);
   float pane=mask.x*mask.y;
   vec2 brick=vUv*vec2(11.,37.);
   brick.x+=.5*mod(floor(brick.y),2.);
   float patina=.83+.28*tdNoise(floor(brick))+.12*tdNoise(floor(brick*.093));
   float mortar=min(fract(brick.x),fract(brick.y));
   float shade=.58+.42*smoothstep(.003,.038,abs(edge));
   vec3 red=mix(vec3(.264,.109,.068)*patina,vec3(.274,.216,.173),(.67-.67*smoothstep(.03,.14,mortar))*(1.-smoothstep(.001,.018,pixel.x)));
   if(tudor&&st.y<-.325&&st.y>-.357&&abs(st.x)<.349)red=vec3(.555,.411,.291);
   diffuseColor.rgb=shade*(tudor?red:style<1.5?vec3(.075,.045,.034):style<2.5?vec3(.116,.145,.158):vec3(.444,.415,.36));
  `).replace('#include <opaque_fragment>',`
   vec3 ray=normalize(tdP-cameraPosition),N=normalize(tdN),R=reflect(ray,N);
   vec3 U=vec3(N.z,0.,-N.x);
   float facing=max(.05,dot(N,R));
   vec2 dir=vec2(dot(U,R),R.y)/facing;
   dir+=.006*sin(st*6.28)+.003*dice;
   vec2 city=vec2(dot(tdP,U),tdP.y)+dir*32.;
   float roof=31.+tdNoise(vec2(floor(city.x/30.),.412))*64.;
   vec3 sky=mix(vec3(1.,1.12,1.23),vec3(.19,.4,.62),sqrt(max(0.,R.y)));
   vec2 mask2=abs(fract(city/vec2(2.8,3.6))-.5);
   vec3 glass=mix(vec3(.23,.211,.19)*(1.-.68*step(max(mask2.x,mask2.y),.34)),sky,smoothstep(roof-.1,roof+.1,city.y));
   #ifdef CITY_LOCAL_GLASS
     glass=mirrorVista(tdP,N,dir,glass,sky,.9);
   #endif
   vec2 room=st+dir*.121;
   float ceiling=step(.21,room.y);
   float blinds=step(.5-dice*.74,room.y)*(.62+.38*smoothstep(0.,.35,fract(room.y*36.)));
   vec3 inside=vec3(.012,.011,.009)+vec3(.118,.09,.063)*blinds*step(.55,dice);
   inside+=vec3(.354,.232,.127)*ceiling*(.23+dice)*step(.54,dice);
   inside+=vec3(1.61,1.04,.533)*(1.-smoothstep(.002,.027,abs(room.y-.263)))*step(abs(room.x),.256)*step(.726,dice);
   float a=tudor?.186:style<1.5?.17:.46;
   vec3 tint=tudor?vec3(.76,.862,.94):style<1.5?vec3(.92,.748,.574):vec3(.485,.812,1.);
   vec3 view=inside+glass*tint*mix(a,.81,pow(1.-facing,3.));
   vec2 bars=tudor?abs(fract(st*vec2(7.,6.)+.5)-.5)/vec2(7.,6.):abs(st);
   vec2 rail=smoothstep(vec2(.002)-pixel,vec2(.007)+pixel,bars);
   float casement=tudor?mix(.36,1.,rail.x*rail.y):style<1.5?mix(.14,1.,rail.x):1.;
   casement*=smoothstep(-.5*pixel.x,.019+.5*pixel.x,edge);
   outgoingLight=mix(outgoingLight,mix(vec3(.027,.024,.021),view,casement),pane);
   #include <opaque_fragment>
  `)
  window.CityLocalGlass?.(k,s)
 }
 return m
}
// 800 Second Avenue. Tenants follow the owner's retail plan from 43rd to
// 42nd. The shop signs, displays, menu boards and prints share one sheet.
function secondPlate(k,c){
 if(c.secondPlate)return c.secondPlate
 const r=k.rng(800),T=k.T
 let mat,finished=false
 const sheet=k.paintSteps(1024,1024,function*(g,W,H){
   const fill=(x,y,w,h,v)=>{g.fillStyle=v;g.fillRect(x,y,w,h)}
   function type(s,x,y,size,w,color='#faf5df',font='bold',family='Arial'){
     g.fillStyle=color;g.font=font+' '+size+'px '+family;g.fillText(s,x,y,w)
   }
   function disc(x,y,a,color){
     g.beginPath();g.arc(x,y,a,0,2*PI);g.fillStyle=color;g.fill()
   }
   const names=['CHELSEA BAGEL','DUNKIN','N A I L S','PHARMACY','8 0 0','GROUND CENTRAL','[solidcore]','CHAI','B A G E L S','SECOND AVENUE','C O F F E E','DELIVERIES']
   const colors=['#22322d','#f9eee0','#603841','#165b47','#2c2e30','#191c1d','#191e23','#f8f6ec','#ddd5c4','#2d2e31','#201c1a','#323536']
   g.textAlign='center'
   for(let i=0;i<names.length;i++){
     const x=i%2*512,y=floor(i/2)*88
     fill(x,y,512,88,colors[i])
     let s=names[i],u=x+256,v=y+64
     if(!i){
       type(s,u,y+54,52,474,'#e9cf97','bold','Georgia')
       type('OF TUDOR CITY',u,y+77,19,376)
       for(let side of S)fill(u+side*156-69,y+69,138,1.2,'#dcad65')
     }else if(i===1){
       type('DUNK',u-82,v+2,72,266,'#f27a21','900','Arial Black')
       type('IN’',u+119,v+2,72,147,'#d01c68','900','Arial Black')
     }else if(i===2)type(s,u,v,58,449,'#f6d6bc','normal','Georgia')
     else if(i===3){
       fill(x+27,y+34,54,16,'#f2f2e6');fill(x+46,y+15,16,54,'#f2f2e6')
       type(s,u+37,v,61,381)
     }else if(i===4)type(s,u,v+4,71,427,'#d7b588','normal','Georgia')
     else if(i===5){
       type(s,u,y+53,53,481,'#f5eee2','900','Arial')
       type('C O F F E E    C O M P A N Y',u,y+76,17,342)
     }else if(i===6)type(s,u,y+66,74,441,'#f5f4f0')
     else if(i===7){
       type(s,x+106,y+65,59,173,'#bb2129','900','Arial Black')
       type('URGENT CARE',x+353,y+61,44,283,'#374856')
       fill(x+198,y+16,3,56,'#999898')
     }else type(s,u,v,52,475,i===8?'#13302a':'#f4ecce')
     fill(x,y+1,512,2,'#ffffff29');fill(x,y+85,512,2,'#0005')
   }
   yield
   fill(0,528,256,248,'#292521')
   type('COFFEE BAR',128,562,28,232,'#edd0a3','bold','Georgia')
   for(let j=0;j<7;j++){
     const y=595+j*26
     type(['Espresso','Cortado','Drip Coffee','Cappuccino','Flat White','Latte','Cold Brew'][j],81,y,17,164,'#e5e0d8','normal')
     type('S   M   L',199,y,13,72,'#c1b09d')
     fill(18,y+5,220,.618,'#ffefcc70')
   }
   fill(256,528,256,248,'#e7c99f')
   disc(384,651,113,'#28231f');disc(384,651,106,'#dbbc8d');disc(384,651,102,'#211d19')
   type('GROUND',384,622,29,173);type('CENTRAL',384,652,32,194)
   type('C O F F E E',384,685,19,152,'#e9dec4');type('NEW YORK',384,717,13,131)
   fill(512,528,256,248,'#1369b7')
   for(let j=0;j<10;j++)fill(512,535+j*17,256,8,'rgba(8,47,129,'+(.071*j)+')')
   for(let [j,s] of ['stronger','on the','inside.'].entries())type(s,640,580+j*52,46,230,'#e3f5ff','900')
   type('[solidcore]',640,753,23,184)
   fill(768,528,256,248,'#f1f2eb')
   fill(784,541,224,61,'#b51e2c');type('CHAI',896,584,38,186)
   type('URGENT CARE',896,645,27,203,'#293f4b')
   type('Walk in',896,704,32,194,'#bb2638')
   fill(793,742,206,3,'#4e6680')
   yield
   fill(0,776,256,248,'#47302a')
   for(let j=0;j<4;j++){
     for(let i=0;i<6;i++){
       const x=22+42*i,y=806+j*59
       disc(x,y,19,'#211414')
       disc(x+2,y-3,17,['#c78241','#dba75c','#a66939'][(i+j)%3])
       disc(x+1,y-2,6,'#50311b')
       for(let a=0;a<15;a++){
          const angle=r()*PI*2,rad=7+r()*9
          disc(x+cos(angle)*rad,y-3+sin(angle)*rad,1.05,r()>.3?'#fff0ca':'#512f27')
       }
     }
     fill(0,831+j*59,256,7,'#a38364')
   }
   fill(256,776,256,248,'#f1dcc8')
   type('BAGELS',384,814,31,225,'#332120','bold','Georgia')
   for(let j=0;j<6;j++){
     const x=319+(j%2)*130,y=867+58*floor(j/2)
     disc(x,y-22,18,'#dcac6b');disc(x,y-22,7,'#64411e')
     type(['Plain','Sesame','Onion','Poppy','Cinnamon','Everything'][j],x,y+13,17,108,'#603320')
   }
   fill(512,776,256,248,'#1b3446')
   for(let j=0;j<21;j++){
      const x=527+j*11,y=928-r()*69
      fill(x,y,8,985-y,j%3?'#bdd5d4':'#83a9ab')
      for(let i=0;i<4;i++)fill(x+2,y+3+i*7,1.4,3,'#587080')
   }
   fill(522,991,232,3,'#9bc5c7')
   fill(768,776,256,248,'#6a604e')
   for(let j=0;j<5;j++){
      for(let i=0;i<13;i++){
         const x=770+i*19.5,y=816+j*48,h=23+r()*14
         fill(x,y-h,17.8,h,'#e6ded4')
         fill(x,y-h+3,17.8,8,['#7c989f','#9a453d','#9eb3cd','#71885e','#d1a74c'][floor(r()*5)])
         for(let t=0;t<4;t++)fill(x+2,y-h+13+t*2,12*r(),.831,'#665c51')
      }
      fill(768,815+j*48,256,5,'#b6b3a6')
   }
   finished=true
   if(mat)c.secondPlate=mat
 })
 mat=new T.MeshStandardMaterial({map:sheet,emissive:0x948a80,emissiveMap:sheet,roughness:.684})
 mat.name='Second Avenue · retail signs'
 if(finished)c.secondPlate=mat
 return mat
}
// Leaded lights, rose tracery, brushed name plates and slate. The same
// 768 square supplies both the church and Woodstock Tower's Tudor lobby.
function leaded(k,c){
 if(c.leaded)return c.leaded
 let mat,done=false
 const tile=k.paintSteps(768,768,function*(g,W,H){
   const r=k.rng(1872),fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
   const disc=(x,y,q,col)=>{g.beginPath();g.arc(x,y,q,0,T);g.fillStyle=col;g.fill()}
   const ink='#221f1e'
   fill(0,0,W,H,ink)
   for(let column of [0,1]){
     const x=column*192,w=192,h=512
     const shades=column?['#42514e','#89847a','#3d4545','#6a6c62','#58656b','#495456']:['#425a69','#384556','#577977','#9d7548','#67524a','#36454a','#4b5a70','#725942']
     g.save();g.beginPath();g.rect(x,0,w,h);g.clip()
     for(let j=0;j<36;j++){
       let y=j*15
       for(let i=-1;i<12;i++){
         const u=x+i*21+(j%2)*10.5
         g.beginPath();g.moveTo(u,y);g.lineTo(u-9.69,y+14.31);g.lineTo(u,y+28.77);g.lineTo(u+9.69,y+14.31);g.closePath()
         g.fillStyle=shades[floor(r()*shades.length)];g.fill()
         g.strokeStyle=column?'#d4c4ac78':'#bd956c63';g.lineWidth=.77;g.stroke()
       }
     }
     for(let j=0;j<5;j++)fill(x+1,54+j*106,191,3.9,'#0c0d0eaf')
     if(!column)for(let a of [-1,1]){
       fill(x+96+a*78,76,7,436,'#714e34')
       for(let j=0;j<12;j++)disc(x+99+a*78,93+j*37,5,j%2?'#c9a560':'#94443b')
     }
     g.restore()
     yield
   }
   const rosette=(x,y)=>{
     disc(x,y,186,'#28231e')
     disc(x,y,166,'#866247');disc(x,y,155,ink)
     for(let i=0;i<12;i++){
       g.save();g.translate(x,y);g.rotate(T*i/12)
       for(let q of [0,1]){
         g.beginPath();g.ellipse(0,107,21-q*5,44-q*7,0,0,T)
         g.fillStyle=q?(i%2?'#354859':'#544241'):'#ad895d';g.fill()
       }
       disc(0,126,9,'#ac5431');disc(0,96,6,'#6f8a8e')
       g.restore()
     }
     disc(x,y,56,'#7b644e');disc(x,y,45,'#333d42')
     for(let j=0;j<8;j++)disc(x+28*cos(j*T/8),y+28*sin(j*T/8),10,'#bd8457')
     disc(x,y,15,'#bca675')
   }
   rosette(576,192)
   g.textAlign='center'
   const line=(word,x,y,w,size,font,color)=>{
     g.font='bold '+size+'px '+font;g.fillStyle=color;g.fillText(word,x,y,w)
   }
   fill(384,384,384,128,'#12372c')
   for(let y of [391,503])fill(386,y,380,3,'#bf7455')
   line('320',576,433,121,41,'Georgia','#f6ecd1')
   line('WOODSTOCK TOWER',576,482,355,37,'Georgia','#f6ecd1')
   yield
   fill(0,512,512,256,'#303235')
   for(let j=0;j<12;j++)for(let i=-1;i<9;i++){
     let n=floor(r()*24)+46
     fill(i*69+34.5*(j%2),513+21*j,67,20,'rgb('+n+','+(n+5)+','+(n+8)+')')
   }
   fill(512,512,256,78,'#27231f')
   fill(512,590,256,90,'#877057')
   line('320',640,568,157,63,'Georgia','#dfc390')
   line('WOODSTOCK',640,630,236,28,'Georgia','#eee7bc')
   line('T O W E R',640,659,192,17,'Georgia','#eee7bc')
   fill(512,680,256,88,'#392f26')
   line('WELCOME',640,713,212,28,'Georgia','#f4deb4')
   line('CHURCH OF THE COVENANT',640,744,244,17,'Georgia','#debc98')
   done=true
   if(mat)c.leaded=mat
 })
 mat=new k.T.MeshStandardMaterial({map:tile,emissiveMap:tile,emissive:0x63523a,roughness:.442,metalness:.142})
 mat.name='Tudor City · leaded lights'
 if(done)c.leaded=mat
 return mat
}
function draw(k,key,lod){
 const {T:TH,box:B,rod:R,group:G,plane:P}=k,cache=k.shared.tudor||={},rnd=k.rng(1928)
 const near=!lod,far=lod>1,detail=near&&!k.eco
 const slab=far?0x907263:stone(k,cache,'slab')
 const sandstone=far?0xb4a69a:stone(k,cache,'stone')
 const brick=near?stone(k,cache,'brick'):0x894633
 const brickwalk=near?stone(k,cache,'walk'):0x995b42
 const patina=0x534039,iron=0x38322e,oak=0x74432c,cream=0xd9c5aa,bronze=0xb49258,green=0x19443a
 const curtain=cache.glass||=new TH.MeshStandardMaterial({color:0x97bfca,transparent:true,opacity:.164,roughness:.139,metalness:.36,depthWrite:false,side:TH.DoubleSide})
 const glow=cache.glow||=new TH.MeshBasicMaterial({color:new TH.Color(2.8,1.72,.88)})
 glow.userData.noShadow=true
 const ao=near&&(cache.ao||=new TH.MeshBasicMaterial({map:k.tex(64,64,c=>{
   let g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'#100903b0');g.addColorStop(.55,'#140f0851');g.addColorStop(1,'#1b160700')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 }),transparent:true,depthWrite:false}))
 const plane=new TH.PlaneGeometry(),paint=new TH.PlaneGeometry(),tmp=new TH.Matrix4(),tint=new TH.Color()
 paint.setAttribute('color',new TH.Float32BufferAttribute(new Float32Array(12),3))
 const grade=(x,z)=>k.height(...project(x,z))
 const post=(x,y,z,h,r,m,n=6)=>R(x,y,z,x,y+h,z,r,m,n)
 function face(x,y,z,w,h,m,angle=0,tilt=0,u=0,v=0,s=1,t=1,clr=null){
   let g=clr?paint:plane
   for(let j=0;j<4;j++){
     g.attributes.uv.setXY(j,u+s*(j%2),v+t*(j<2?1:0))
     if(clr)g.attributes.color.setXYZ(j,...clr)
   }
   tmp.makeRotationFromEuler(new TH.Euler(tilt,angle,0,'YXZ')).scale(new TH.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(g,m,tmp)
 }
 function cladding(x,y,z,w,h,a,n,f,type=0){
   if(far)return
   const [u,v]=[[.279,.318],[.484,.433],[.477,.465],[.378,.353]][type]
   face(x,y+h/2,z,w,h,windows(k,cache),a,0,0,0,n,f,[type,u,v])
 }
 function label(i,x,y,z,w,h,a=0){
   if(!near&&i<16)return
   face(x,y,z,w,h,lettering(k,cache),a,0,(i%2)*.5+.001,1-(floor(i/2)+1)*.1+.001,.498,.098)
 }
 const shadow=(x,y,z,w,d=w)=>{if(ao)P(x,y+.011,z,w,d,ao,0,-Q)}
 function spray(x,y,z,w,h,a,tilt,type,shade){
   face(x,y,z,w,h,leafAtlas(k,cache),a,tilt,(type%2)*.5+.001,floor(type/2)*.5+.001,.498,.498,[shade,shade,shade])
 }
 function hedge(x,y,z,w,d,h=1,kind=2){
   if(d>1&&w>1)B(x,y+.114*h,z,w-.56,.228*h,d-.56,0x314121)
   if(!near)return
   for(let i=0;i<w*d*(kind===3?3.87:2.15);i++){
     const X=x+(rnd()-.5)*w,Z=z+(rnd()-.5)*d,H=(.76+rnd()*.53)*h
     for(let j=0;j<2;j++)spray(X,y+H*.51,Z,H*1.23,H,rnd()*T,-rnd()*.68,kind===3&&rnd()<.677?3:kind===1?1:2,.61+rnd()*.61)
   }
 }
 function tree(x,y,z,h,r,indoors=false){
   if(far)return
   const bark=indoors?0x674731:0x54463a
   shadow(x,y,z,r*2.7)
   let v=[x,y,z]
   for(let j=1;j<=3;j++){
     const p=[x+(rnd()-.5)*r*.19,y+j*h*.24,z+(rnd()-.5)*r*.19]
     R(...v,...p,r*(.074-.014*j),bark,near?7:4);v=p
   }
   const n=detail?15:near?11:5
   for(let i=0;i<n;i++){
     const a=i*2.4+z,u=(i+.5)/n,D=r*(1-u*.8)*(.6+.42*rnd()),cx=x+sin(a)*D,cz=z+cos(a)*D
     const cy=y+(.48+.398*u+rnd()*.095)*h
     if(near){
       const branch=[x+sin(a)*D*.56,cy-.17*h,z+cos(a)*D*.56]
       R(x,cy-.29*h,z,...branch,r*.019,bark,4)
       R(...branch,cx,cy,cz,r*.014,bark,4)
     }
     let size=r*(near?.78:1.64)
     for(let j=0;j<(detail?11:near?8:4);j++){
       const ang=j*2.413+a,off=(rnd()-.5)*size*.79
       spray(cx+sin(ang)*off,cy+(rnd()-.5)*size*.48,cz+cos(ang)*off,size*(.94+.35*rnd()),size,ang,-1.36*rnd(),0,(indoors?.673:.63)+.52*u+.22*rnd())
     }
   }
 }
 function rail(x,y,z,u,v,t,h=.985,style=iron,spacing=1.44){
   const length=hypot(u-x,t-z),n=ceil(length/spacing)
   R(x,y+h,z,u,v+h,t,near?.035:.061,style)
   if(!near)return
   for(let i=0;i<=n;i++)post(x+(u-x)*i/n,y+(v-y)*i/n,z+(t-z)*i/n,h,.031,style)
   R(x,y+.38,z,u,v+.38,t,.019,style,5)
 }
 // Elliptical leaves on folded blades with a raised midrib, darker outer
 // lobes and alternating emergent heliconia bracts. The same mesh template
 // supports the taller understory and the flowering borders on the terraces.
 function clump(x,y,z,H,count=14,bloom=false){
   if(!near)return
   const pos=[],col=[],idx=[]
   const shades=[0x35672d,0x407630,0x2c5426,0x66853d,0x81943e,0x52843a]
   for(let i=0;i<count;i++){
     const ang=i*2.401+z,len=H*(.56+rnd()*.59),high=.27+.72*i/count
     const vx=sin(ang),vz=cos(ang),radius=.07+.068*rnd(),phase=rnd()*.47
     const tone=shades[floor(rnd()*6)]
     for(let j=0;j<=5;j++){
       const p=j/5,l=(1.25-high)*p*len,w=radius*sin(p*PI)*len
       const height=len*(sin((1.875-high*.697)*p)*high+.28*p)+y
       const edge=.57*sin(phase+p*PI)*w
       for(let b of [-1,0,1]){
         pos.push(x+l*vx+b*w*vz,height-abs(b)*edge,z+l*vz-b*w*vx)
         const light=(.64+p*.53)*(b===0?1.23:b<0?.77:1)
         tint.set(tone).multiplyScalar(light);col.push(tint.r,tint.g,tint.b)
       }
       const n=pos.length/3-3
       if(j)idx.push(n-3,n,n+1,n-3,n+1,n-2,n-2,n+1,n+2,n-2,n+2,n-1)
     }
   }
   const g=new TH.BufferGeometry()
   g.setAttribute('position',new TH.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new TH.Float32BufferAttribute(col,3));g.setIndex(idx)
   k.add(g,cache.frond||=new TH.MeshStandardMaterial({vertexColors:true,roughness:.58,side:TH.DoubleSide,emissive:0x040900}))
   if(bloom){
     post(x,y,z,H*.89,.012,0x536a33,4)
     for(let i=0;i<6;i++){
       const s=i%2?1:-1,t=y+H*(.71+i*.039)
       R(x,t,z,x+s*.061,t+.054,z+.035,.023,i<4?0xcf592d:0xf5ab32,4)
     }
   }
 }
 function lights(x,y,z){
   if(!near)return
   for(const [h,r,c]of [[.12,.207,iron],[.52,.121,green],[3.41,.054,green],[.11,.169,iron],[.062,.235,bronze],[.49,.238,glow],[.067,.267,green],[.113,.201,green],[.077,.119,green]]){
     post(x,y,z,h,r,c,8);y+=h
   }
   for(let i=0;i<6;i++)post(x+.24*cos(i*T/6),y-.75,z+.24*sin(i*T/6),.49,.017,iron,4)
 }
 function bench(x,y,z,a){
   if(!near)return
   shadow(x,y,z,3.16,1.6)
   G(x,y,z,a,()=>{
     for(const s of S){
       B(.82*s,.226,0,.063,.44,.508,green)
       B(.82*s,.59,-.241,.065,.656,.065,green,0,-.15)
       B(.82*s,.652,-.014,.06,.056,.518,green)
       B(.82*s,.569,.207,.057,.21,.065,green)
     }
     for(let i=0;i<5;i++)B(0,.447,.199-i*.103,2.155,.05,.091,oak)
     for(let i=0;i<4;i++)B(0,.561+i*.1,-.231-i*.017,2.16,.083,.044,i===2?0x835336:oak,0,-.15)
   })
 }
 if(key==='ford')foundation()
 if(key==='tudorCity')tudor()
 if(key==='covenant')covenant()
 function foundation(){
   // L-shaped office wings and the two floor-deep trusses carrying the top ring.
   const top=68.75,cap=57.75
   B(582.54,40.53,30.61,15.02,56.18,52.06,slab)
   B(609.5,46.54,14.43,39.02,44,4,slab)
   B(609.5,47.18,8.58,39,42.7,8,slab)
   B(588.9,18.4,10.48,8.37,14.65,12.04,slab)
   B(614.58,18.4,10.48,29.11,14.66,12.06,slab)
   B(609.42,25.83,10.11,39.12,.28,11.17,patina)
   B(609.54,63.25,52.22,39.04,10.92,8.2,iron)
   B(624.79,63.26,32.17,8.44,10.92,31.99,iron)
   for(const [x,z] of [[602,54.16],[626.31,53.94],[626.2,28.92]]){
     B(x,40.93,z,2.06,55.13,4.87,slab,-PI/4)
   }
   for(let x of [577,590.04,603.23,626.26])B(x,41.32,5.44,2.03,54.67,2.86,slab)
   if(far){
     B(608.2,37.4,34.78,35,40.7,36.82,0x48524a)
     B(605.6,68.16,32.14,30.5,.48,31.64,0x89a7b0)
     return
   }
   cladding(609.45,26.01,4.546,38.94,42.4,PI,21,10,1)
   cladding(582.53,25.02,4.518,14.98,43.05,PI,8,10,1)
   cladding(574.98,19.2,32,42.6,48.8,-Q,23,11,1)
   for(const [x,z,a,w,n]of [[608.95,56.405,0,38.73,22],[629.135,36.32,Q,39.56,22],[605.36,48.034,PI,30.39,18],[620.51,32.13,-Q,31.4,18]]){
     cladding(x,58.02,z,w,10.38,a,n,2,1)
     G(x,0,z,a,()=>{
       for(let y of [57.82,63.08,68.55])B(0,y,.12,w,.366,.322,patina)
       B(0,68.99,.05,w,.29,.436,iron)
       if(near)for(let i=0;i<=n;i++)B(w*(i/n-.5),63.23,.089,.074,10.62,.212,iron)
     })
   }
   B(581.6,69.4,31.3,9.97,1.8,41.06,0x6e6a5e)
   B(600.5,69.48,10.47,29.27,2.14,6.34,0x736f68)
   // Continuous sawtooth glazing overhead, with a deep frame at every ridge.
   for(let j=0;j<6;j++){
     const z=18.94+j*5.287
     B(605.41,68.35,z-2.64,30.96,.49,.164,iron)
     for(let s of S){
       P(605.41,69.04,z+s*1.321,30.55,3.018,curtain,0,-Q-s*.5)
       if(near)for(let i=0;i<=12;i++)B(590.1+i*2.55,69.04,z+s*1.321,.105,.14,3.026,iron,0,s*.5)
     }
     B(605.41,69.75,z,30.71,.18,.196,patina)
   }
   for(let i=0;i<=6;i++)B(590.06+i*5.1,68.24,32.19,.22,.58,31.98,iron)
   // The outer glazing is genuinely transparent. Doors pierce it at street level.
   for(const [x,z,a,w,n]of [[607.53,52.65,0,35,14],[624.95,34.49,Q,36.23,14]]){
     G(x,0,z,a,()=>{
       P(0,39.032,0,w,37.27,curtain)
       for(let j=1;j<=10;j++)B(0,16.21+j*4.15,.033,w,.128,.233,patina)
       B(0,56.38,.36,w,.21,.86,iron)
       for(let i=0;i<=n;i++){
         const u=w*(i/n-.5)
         if(a===0&&abs(u+10.93)<2.47)B(u,39.15,.036,.139,37.65,.237,iron)
         else B(u,36.33,.036,.139,42.91,.237,iron)
         if(near)B(u,39.273,.153,.059,36.83,.041,0x826458)
       }
       if(a===0){P(-15.382,18,.01,4.152,4.7,curtain);P(5.43,18,.01,23.95,4.7,curtain)}
       else P(0,17.62,.01,w,5.5,curtain)
     })
   }
   for(const [x,z,a,w,n]of [[590.13,34.54,Q,36.05,16],[609.56,16.476,0,38.65,17]]){
     G(x,0,z,a,()=>{
       cladding(0,24.618,.073,w,33.099,0,n,8,1)
       for(let j=0;j<=8;j++){
         let y=24.59+j*4.15
         B(0,y,.297,w,.291,.66,patina)
         if(near)B(0,y+.166,.568,w,.043,.15,0x9a745a)
         if(near&&[1,2,3,8].includes(j)){
           B(0,y+.11,.511,w,.414,.61,iron)
           for(let i=0;i<w/.542;i++)spray(i*.542-w/2,y+.379,.886,1.34,.9+rnd(),.3-rnd()*.6,-.31,2,.81+rnd()*.48)
         }
       }
       if(near)for(let j=0;j<=n;j++)B(w*(j/n-.5),41.05,.201,.143,33.14,.279,iron)
     })
   }

   // Cut the lobby aperture out of the office base.
   for(const [x,w]of [[591.44,2.94],[614.63,29.28]])B(x,18.3,14.94,w,12.28,3.24,slab)
   const corridor=(z,y,a)=>{
     G(596.6,y,z,a,()=>{
       for(let s of S){
         B(s*3.067,1.455,0,1.492,2.91,.131,iron)
         if(near){
           P(s*3.065,1.48,.071,1.293,2.65,0x42534d)
           B(s*2.311,1.449,0,.117,2.93,.311,bronze)
           G(s*2.145,0,-1.02,-s*.17,()=>{
             P(0,1.445,0,2.1,2.83,curtain,Q)
             for(let h of [.126,2.818])B(0,h,0,.079,.133,2.127,bronze)
             B(0,1.45,-1.01,.079,2.72,.089,bronze)
             post(.156,1.016,-.83,.661,.03,bronze)
           })
         }
       }
       B(0,3.465,0,7.65,1.1,.32,iron)
       label(a?2:0,0,3.538,.177,4.65,.561)
       if(!a)label(1,0,3.127,.18,3.35,.231)
       B(0,3.01,.274,6.725,.046,.094,glow)
     })
   }
   corridor(52.615,garden,0);corridor(4.54,20.1,PI)
   if(near){
     B(596.6,24.53,11.4,7.15,.674,14.05,patina)
     for(let j=0;j<14;j++){
       B(596.57,24.08,4.91+j*.936,7.08,.14,.406,oak)
       B(596.59,24.154,5.18+j*.936,j%2?3.06:5.96,.04,.174,glow)
       for(let s of S)B(596.6+s*3.234,22.09,4.9+j*.93,.062,4.31,.079,bronze)
     }
     for(let s of S)B(596.6+s*3.373,22.13,10.334,.211,4.36,11.48,oak)
     B(589.61,20.43,16.71,5.46,.336,.211,bronze)
     label(13,590.1,22.5,16.87,3.06,.535)
   }
   if(near)exhibits()
   terraces()
 }
 // Small gallery along the public passage. The six prints are originals,
 // arranged as cut-paper studies of parks, street grids and water.
 function exhibits(){
   const art=surface(k,cache,'exhibit',ctx=>{
     const r=k.rng(1967),palette=['#ecaf3a','#be4629','#993322','#123747','#256465','#658274','#d8c896','#efe1cd']
     for(let i=0;i<6;i++){
       ctx.save();ctx.translate(i%3*256,floor(i/3)*320)
       ctx.fillStyle=palette[7];ctx.fillRect(0,0,256,320)
       ctx.beginPath();ctx.rect(22,22,212,259);ctx.clip()
       ctx.fillStyle=palette[(i+3)%6];ctx.fillRect(20,20,218,269)
       for(let j=0;j<19;j++){
         let x=r()*256,y=r()*257
         ctx.fillStyle=palette[floor(r()*8)]
         ctx.beginPath()
         if((i+j)%4===0)ctx.arc(x,y,10+r()*66,0,T)
         else if(i<3)ctx.rect(x,y,9+r()*44,32+r()*127)
         else{ctx.moveTo(x,y);ctx.lineTo(x-54,y+170);ctx.lineTo(x+37,y+137)}
         ctx.fill()
       }
       ctx.fillStyle='#fff6d3';ctx.beginPath();ctx.arc(164,75,23,0,T);ctx.fill()
       ctx.restore()
     }
   },768,640)
   for(let i=0;i<6;i++){
     const s=i<3?-1:1,x=596.6+s*3.143,z=7.23+i%3*3.729
     B(x,22.097,z,.132,1.891,1.521,0x35251d)
     face(x-s*.083,22.112,z,1.451,1.797,art,-s*Q,0,i%3/3,floor(i/3)*.5,.333,.499)
     B(x-s*.059,21.612,z-.986,.082,.29,.287,cream)
     for(let j=0;j<4;j++)B(x-s*.105,21.652-j*.029,z-.986,.011,.012,.174,iron)
     B(x-s*.116,23.189,z,.144,.103,1.108,bronze)
     B(x-s*.11,23.133,z,.073,.012,1.006,glow)
   }
   // Wood reception desk in the north foyer, tucked inside the blind bay.
   B(590.17,20.61,17.539,3.592,1.032,.769,oak)
   B(590.17,21.162,17.546,3.786,.094,.866,sandstone)
   for(let i=0;i<35;i++)B(588.5+i*.098,20.61,17.941,.051,.819,.053,0x94603c)
   for(let i of [589.11,590.807]){
     B(i,21.303,17.528,.064,.223,.077,iron)
     B(i,21.542,17.51,.534,.339,.064,iron,0,.083)
     B(i+.476,21.328,17.63,.154,.229,.052,cream)
   }
   for(let z of [26,32,38,44]){
     B(590.585,22.184,z,.153,1.957,2.44,bronze)
     face(590.674,22.192,z,2.31,1.881,art,Q,0,floor(z/6)%3/3,z%4===0?.5:0,.333,.499)
     B(590.736,23.338,z,.29,.093,1.627,bronze)
     B(590.781,23.281,z,.076,.022,1.504,glow)
   }
   for(let s of S){
     const x=596.6+s*2.51,z=15.865
     B(x,20.417,z,.836,.635,.829,patina)
     B(x,20.738,z,.761,.066,.769,0x382f21)
     clump(x,20.75,z,1.632,17)
   }
 }
 function terraces(){
   const stairBlock=(x,w,z,d,y)=>{
     B(x,y-.895,z,w,1.79,d,brickwalk)
     if(near)B(x,y-.012,z+d/2-.031,w,.038,.06,iron)
   }
   for(let i=0;i<=3;i++){
     const a=i?flights[i-1]-2.72:52.81,b=i===3?16.5:flights[i]
     let y=garden+i*1.28
     B(607.56,y-1,(a+b)/2,35.47,2,a-b-.002,brickwalk)
     if(near)for(let u=590;u<625;u+=2.81)B(u,y+.007,(a+b)/2,.033,.021,a-b,iron)
     if(i<3){
       for(let j=0;j<8;j++)stairBlock(607.56,35.47,b-.34*(j+.5),.338,y+step*(j+1))
       for(let x of [593.75,596.6,599.48,618.78,624.45])rail(x,y+.04,b+.05,x,y+1.301,b-2.76,.956,bronze,.946)
       if(i>0)for(let x of [593.75,596.6,599.48])rail(x,y,a,x,y,b,.971,bronze)
     }
   }
   B(596.6,19.11,10.499,7.25,1.98,12,brickwalk)
   B(596.6,15.371,54.6,7.36,1.778,3.575,brickwalk)
   for(let j=0;j<12;j++)stairBlock(596.6,6.45,.71+(j+.5)*3.79/12,.314,18.18+(j+1)*.16)
   for(let j=0;j<4;j++)stairBlock(596.6,6.451,56.37+(j+.5)*.6325,.631,garden-j*.16)
   for(let s of S){
     rail(596.6+s*3,18.18,.71,596.6+s*3,20.1,4.49,.971,bronze)
     rail(596.6+s*3,garden,56.31,596.6+s*3,15.77,58.89,.981,bronze)
   }
   for(const [a,b,c,d,kind]of wells){
     const x=(a+b)*.5,z=(c+d)*.5,w=b-a,h=d-c,y=rise(z)
     if(kind===2)continue
     shadow(x,y,z,w*1.8,h*1.54)
     if(kind===0){
       // Inset the basin liner. Its outer faces must stay inside the sandstone coping.
       B(x,y+.122,z,w-.26,.231,h-.26,0x6d5b45)
       const water=cache.pool||=new TH.MeshStandardMaterial({color:0x335f51,roughness:.087,metalness:.21})
       const reflection=cache.water||=new TH.MeshBasicMaterial({map:k.tex(256,256,ctx=>{
         const g=ctx.createLinearGradient(0,0,0,256)
         g.addColorStop(0,'#283528');g.addColorStop(.5,'#576a51');g.addColorStop(1,'#232f22')
         ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
         for(let j=0;j<20;j++)for(let i=0;i<17;i++){
           const u=(i-8)*16,v=j*14,q=1-j*.012
           ctx.fillStyle=rnd()<.52?'#badfdb5a':'#eefacc33'
           ctx.fillRect(128+u*q+sin(j),v,14*q,12.58)
         }
         for(let i=0;i<5100;i++){
           ctx.fillStyle=i%2?'#70814262':'#13251446'
           ctx.fillRect(rnd()*256,rnd()*256,rnd()*12,2)
         }
       }),transparent:true,opacity:.58,depthWrite:false})
       P(x,y+.251,z,w-.54,h-.54,water,0,-Q)
       P(x,y+.259,z,w-.57,h-.57,reflection,0,-Q)
       for(let s of S){
         B(x+s*(w/2-.19),y+.179,z,.38,.355,h,sandstone)
         B(x,y+.182,z+s*(h/2-.19),w-.76,.349,.38,sandstone)
       }
       if(near)for(let i=0;i<19;i++){
         const X=x+cos(i)*2.37+(rnd()-.5)*.58,Z=z+sin(i)*2.19
         post(X,y+.265,Z,.013,.098+rnd()*.13,i%2?0x597944:0x608453,7)
         if(i%3===0){
           for(let j=0;j<7;j++)R(X,y+.273,Z,X+sin(j*T/7)*.117,y+.33,Z+cos(j*T/7)*.117,.031,i%2?0xefe4cf:0xe8c4db,4)
           post(X,y+.276,Z,.066,.044,0xe8b12e)
         }
       }
       continue
     }
     B(x,y+.229,z,w,.437,h,brick)
     B(x,y+.46,z,w+.024,.082,h+.024,patina)
     B(x,y+.51,z,w-.216,.068,h-.219,0x392b22)
     const r=min(3.32,min(w,h)*.63)
     tree(x,y+.52,z,7.8+rnd()*6.4,.55+r,true)
     if(w>5.5)tree(x+w*.283,y+.52,z-.59,6.4+rnd()*4.28,2.26,true)
     if(near){
       for(let j=0;j<7;j++){
         const q=.5+(j%4-1.5)*.242
         clump(a+.21+q*(w-.42),y+.526,j<4?d-.26:c+.29,.64+rnd()*1.32,detail?13:8,j%3===1)
       }
       for(let j=0;j<6;j++)clump(j<3?a+.3:b-.31,y+.54,c+(j%3+1)*h*.25,.81+rnd()*1.02,detail?10:7)
       hedge(x,y+.539,z,w-.47,h-.47,.55+rnd()*.45,1)
       for(let i=0;i<floor(w*h*1.14);i++){
         let cx=x+(rnd()-.5)*(w-.41),cz=z+(rnd()-.5)*(h-.41),H=.42+rnd()*1.21
         spray(cx,y+.56+H*.45,cz,H*1.06,H,rnd()*T,-.1-rnd()*.73,i%7===0?3:2,.76+rnd()*.61)
       }
       for(const s of S){
         post(x+s*(w/2-.296),y+.524,d-.24,.574,.033,iron)
         post(x+s*(w/2-.296),y+1.099,d-.24,.134,.076,glow)
       }
     }
   }
   if(!near)return
   for(let i=0;i<8;i++){
     const z=18.76+4.1*i
     B(590.43,22.086,z,.136,4.75,.164,bronze)
     if(i>1)B(590.395,22.011,z-2,.083,4.747,3.895,0x67513e)
   }
   for(let i=0;i<4;i++)B(590.49,17.299+i*1.27,36,.075,.137,31.89,bronze)
   for(let [x,z,a]of [[612,52.04,PI],[617.4,24,PI],[609.8,23.983,PI],[599.83,52.04,PI]])bench(x,rise(z),z,a)
   for(let [x,z,i]of [[593.83,49.83,12],[599.63,19.7,13],[600,29.18,14],[593.83,53.86,15]]){
     let y=rise(z)
     B(x,y+.69,z,.73,1.38,.101,patina)
     label(i,x,y+1.196,z+.062,.67,.134)
     B(x,y+.78,z+.061,.513,.461,.015,cream)
     for(let j=0;j<7;j++)B(x-.069*rnd(),y+.604+.051*j,z+.075,.26+rnd()*.1,.024,.011,iron)
   }
 }
 function tudor(){
   const granite=near?stone(k,cache,'wall'):0x8c7f71
   const pitch=near?stone(k,cache,'road'):0x564f49
   for(let side of S){
     const z=side<0?29.43:120.695,start=side<0?-1.24:90.77,end=side<0?60.04:150.62
     tower(side,z,start,end)
     const a=side<0?26:90.76,b=side<0?60.06:123
     B(671.917,17.021,(a+b)/2,40.121,11.618,b-a,sandstone)
     const t=groundZ(side),wall=side<0?59.94:90.88
     for(let i=0;i<33;i++){
       const x=stepsX[i],u=stepsX[i+1]||651.859,h=outsideSteps(x+.1,side)
       if(!far)B((x+u)*.5,h-2.816,t,u-x,5.632,4.896,granite)
     }
     for(let s of S){
       const Z=t+s*2.35
       for(let i=0;i<3;i++){
         let x=stepsX[i*11],u=i<2?stepsX[i*11+11]:651.86
         let y=outsideSteps(x-.1,side),h=outsideSteps(u-.141,side)
         B((x+u)/2,y-2.314,Z,u-x,5.49,.455,granite)
         if(!far){
           const z=x+11*.346
           B((x+z)/2,(y+h)/2-1.01,Z,hypot(z-x,h-y),2.227,.476,granite,0,0,atan2(h-y,z-x))
           B((z+u)/2,h-.95,Z,u-z,2.13,.466,granite)
           rail(x,y,Z-s*.115,z,h,Z-s*.115,1.07)
           rail(z,h,Z-s*.115,u,h,Z-s*.115,1.07)
           B(x,y+.318,Z,.542,.947,.57,sandstone)
         }
       }
       B(671.98,deck+.266,Z,40.209,.513,.355,granite)
       if(!far)rail(652,deck+.476,Z,691.95,deck+.476,Z,.813,iron,1.8)
     }
     // Side retaining walls shoulder the raised walks. Keep the lower sidewalk open.
     B(700.22,16.672,wall+side*.21,16.96,12.25,.58,granite)
     B(700.22,16.65,(a+b)/2,16.689,11.22,b-a-.04,granite)
     if(!far){
       B(671.923,deck-.69,wall,40.21,.48,.483,sandstone)
       for(let i=0;i<6;i++){
         let x=652.42+i*7.8
         B(x,deck-3.342,wall-side*.097,.645,6.78,.536,granite)
         B(x,deck-.45,wall-side*.112,.845,.588,.69,cream)
         if(i%2===0)lights(x,deck,t-1.68*side)
       }
       lights(694,deck,wall);lights(706.91,deck,wall)
     }
   }
   // The deck floats clear of 42nd Street. Cap the ends down to the grade of 41st and 43rd.
   B(700.23,deck-.648,75.41,16.56,1.015,30.715,granite)
   for(const [z,u]of [[-2,26],[26,123],[123,154]]){
     // The approaches twist to meet both cross street grades at each corner.
     const n=z===26?1:9
     for(const [x,b,m,d]of [[691.95,695.03,sandstone,0],[695.03,705.43,pitch,-.092],[705.43,708.51,sandstone,0]]){
       const i=[],p=[],uv=[]
       for(let j=0;j<=n;j++){
         const Z=z+(u-z)*j/n
         for(let a of [x,b]){p.push(a,plazaY(Z,a)+d,Z);uv.push(a-x,Z-z)}
         const l=2*j
         if(j<n)i.push(l,l+2,l+1,l+1,l+2,l+3)
       }
       const g=new TH.BufferGeometry()
       g.setAttribute('position',new TH.Float32BufferAttribute(p,3))
       g.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));g.setIndex(i);k.add(g,m)
     }
     for(let s of S){
       const x=700.23+s*5.21,a=plazaY(z,x),b=plazaY(u,x)
       B(x,(a+b)/2-.11,(z+u)/2,.185,.245,hypot(u-z,b-a),cream,0,-atan2(b-a,u-z))
     }
     if(z!==26){
       for(let j=0;j<10;j++){
         let x=692.768+1.651*j,a=plazaY(z,x),b=plazaY(u,x)
         B(x,(a+b)/2-2.45,(z+u)/2,1.653,4.378,hypot(u-z,b-a),granite,0,-atan2(b-a,u-z))
       }
       if(!far)for(let x of [692.1,708.26])rail(x,plazaY(z,x),z,x,plazaY(u,x),u)
     }
   }
   for(let s of S){
     const x=700.23+s*8.185
     B(x,deck-.581,75.43,.669,1.779,30.95,granite)
     if(far)continue
     B(x,deck+.272,75.43,.72,.229,30.781,sandstone)
     B(x,deck-1.226,75.43,.793,.18,30.954,iron)
     rail(x,deck+.373,60.16,x,deck+.373,90.63,.763,green,.93)
     for(let j=0;j<=4;j++){
       let z=60.166+j*7.628
       B(x,deck+.511,z,.643,1.15,.66,granite)
       B(x,deck+1.107,z,.736,.128,.725,sandstone)
       B(x,deck+1.178,z,.57,.06,.56,cream)
     }
     if(near){
       for(let j=0;j<142;j++)B(x,deck+.715,60.311+j*.213,.031,.709,.03,green)
       if(s>0)for(let u=0;u<8;u++)B(692.49+u*2.203,deck-1.316,75.399,.373,.429,29.9,patina)
       if(s>0)for(let j=0;j<4;j++)B(700.227,deck-1.443,63.89+j*7.632,16.012,.317,.302,iron)
       for(let z of [64,87])B(700.27+s*5.61,deck-1.642,z,.236,.097,1.681,glow)
       label(10,x+s*.409,deck-.51,75.36,4.817,.776,s*Q)
       const tx=690.826
       post(tx,deck,75.42+s*16.99,3.41,.056,green)
       label(11,tx,deck+3,75.42+s*16.99,1.58,.366,Q)
       label(10,tx,deck+3.37,75.42+s*16.99,1.87,.363,0)
     }
   }
   if(near){
     // Quiet local street above the crosstown bus lane. Hydrants, short
     // bollards and iron gratings follow the curbs instead of the road below.
     for(let s of S){
       const a=700.231+s*4.966
       for(let z of [30.29,54.95,94.32,117.6]){
         B(a,deck-.085,z,.503,.051,.856,iron)
         for(let j=-5;j<=5;j++)B(a,deck-.049,z+j*.07,.421,.04,.026,0x706c62)
         if(z<54||z>112){
           const x=a+.734*s
           post(x,deck,z,.641,.154,iron,8)
           post(x,deck+.548,z,.086,.213,0x645842,8)
           post(x,deck+.643,z,.139,.14,iron,8)
           R(x,deck+.414,z-.257,x,deck+.414,z+.257,.101,iron,8)
         }
       }
       for(let z of [58.63,90.56]){
         const x=700.23+s*5.651
         post(x,deck,z,3.267,.044,0x747574)
         B(x,deck+2.853,z,.071,.789,.474,0xede8d3)
         for(let j=0;j<3;j++)B(x-s*.044,deck+3.108-.121*j,z,.014,.052,.331,0xb73731)
         for(let j=0;j<4;j++)B(x-s*.044,deck+2.687-.043*j,z,.014,.018,.337,iron)
       }
       if(s>0)for(let z of [28.14,41.86,98.22,119.04]){
         for(let j=0;j<6;j++)B(697.211+j*1.226,deck-.078,z,.472,.018,1.801,0xb8b3a7)
       }
     }
     for(let j=0;j<4;j++) {
       const x=699.26+j%2*2.461,z=39.051+j*21.14
       post(x,deck-.093,z,.026,.407,iron,20)
       post(x,deck-.068,z,.015,.329,0x4d4c47,20)
       for(let i=-3;i<=3;i++)B(x,deck-.049,z+i*.074,.529-.028*abs(i),.011,.023,iron)
     }
   }
   if(!far)for(let z of parkZ)gardenPark(z)
 }
 function gardenPark(z){
   const north=z<75,grass=near?stone(k,cache,'grass'):0x778042
   const x=671.91
   G(x,deck,z,0,()=>{
     B(0,.012,0,36.318,.023,25.436,0xbaa68b)
     B(0,.085,0,23.707,.132,4.524,grass)
     for(let s of S){
       for(let u of S){
         const a=s*15.68,b=u*7.466
         B(a,.084,b,4.89,.127,10.221,grass)
       }
       B(0,.091,s*8.797,26.479,.139,7.745,grass)
       B(0,.143,s*12.71,36.64,.228,.289,sandstone)
       B(0,1.378,s*12.71,36.64,.052,.049,green)
       for(let d of S){
         B(s*18.31,.143,d*7.255,.316,.228,10.82,sandstone)
         B(s*18.31,1.378,d*7.255,.069,.062,10.91,green)
         B(s*18.31,.926,d*1.918,.522,1.851,.504,brick)
         B(s*18.31,1.874,d*1.918,.586,.158,.582,cream)
       }
       if(near){
         for(let j=0;j<173;j++)B(-18.06+j*.21,.875,s*12.72,.021,1.35,.023,green)
         for(let j=0;j<52;j++)for(let d of S)B(s*18.31,.875,d*(2+j*.206),.024,1.35,.026,green)
         for(let j=0;j<22;j++)clump(j-10.99,.154,s*1.91,.45+rnd()*.55,6,j%5===0)
         hedge(0,.154,s*1.75,22.98,.759,.59,3)
         hedge(0,.163,s*5.427,22.88,.691,.48,3)
         hedge(0,.16,s*11.38,35.7,1.73,1.14,2)
         hedge(s*15.81,.154,5.439,3.64,5.35,.79,3)
         hedge(s*15.81,.154,-5.439,3.64,5.35,.66,3)
         B(s*18.31,1.277,3.62,.105,.561,2.41,green)
         label(3,s*18.31+s*.062,1.277,3.62,2.233,.378,s*Q)
         lights(s*13.21,0,1.865);lights(s*13.21,0,-1.865)
       }
     }
     for(let [a,b]of benches)bench(a,.029,b,b>0?PI:0)
     for(let [a,b]of trees)tree(a,.132,b,8.6+rnd()*5.6,3.19+rnd()*1.861)
     for(let i of [0,1,2])tree(-9.7+i*6.364,.144,.067,5.6+rnd()*4.48,2.33+rnd()*.7)
     if(near){
       if(north){
         hedge(0,.178,0,5.42,2.676,.566,3)
       }else{
         post(0,.14,0,.47,.71,sandstone,12)
         post(0,.6,0,.828,.226,sandstone,12)
         post(0,1.379,0,.157,.648,sandstone,12)
         k.sphere(0,1.901,0,.397,.397,.397,0x718e75)
       }
     }
   })
 }
 function tower(side,z,start,end){
   // A comb of three pavilions projects toward the avenue. The eastern walls
   // facing the river contain fewer openings than their courtyard counterparts.
   const depth=end-start,north=side<0,top=north?94.87:96.02
   B(721.85,(top+11)/2,z,8.27,top-11,depth,brick)
   const stations=north?[start,13.14,21.76,37.46,45.79,end]:[start,105.93,112.98,128.14,135.41,end]
   for(let i=0;i<5;i++){
     const v=stations[i],u=stations[i+1],c=(u+v)/2,w=u-v,d=i%2?717.72:708.641
     if(i%2===0)B(713.188,(11+top)/2,c,9.105,top-11,w,brick)
     if(far)continue
     G(d,0,c,-Q,()=>{
       const n=i%2?3:6
       cladding(0,27,.085,w,top-28.392,0,n,22)
       B(0,26.675,.103,w,.537,.395,sandstone)
       B(0,27.084,.171,w,.127,.524,cream)
       B(0,top-.661,.136,w,.474,.531,sandstone)
       for(let s of S){
         B(s*(w/2-.375),(top+20)/2,.151,.619,top-20,.494,brick)
         B(s*(w/2-.375),top+.302,.147,.789,1.31,.708,sandstone)
       }
       if(i%2){
         cladding(0,19,.077,w,7.38,0,3,2)
         for(let s of S)cladding(s*(w/2-.081),23,4.55,9.08,top-24,-s*Q,4,23)
         return
       }
       if(near){
         for(let j=0;j<n;j++){
           const p=(j+.5-n/2)*w/n
           const floorY=plazaY(c+p)
           if(i===2&&abs(p)<2.414)continue
           const height=26.336-floorY
           B(p,floorY+height/2,.119,w/n-.119,height,.235,brick)
           B(p,floorY+.56,.286,w/n-.04,1.128,.39,sandstone)
           B(p,floorY+1.109,.37,1.816,.196,.43,cream)
           B(p,floorY+2.235,.267,1.342,2.094,.069,0x313838)
           for(let s of S){
             B(p+s*.76,floorY+2.215,.365,.193,2.23,.262,sandstone)
             B(p+s*.42,floorY+3.389,.352,.948,.264,.247,sandstone,0,0,-s*.41)
           }
           for(let b=-1;b<=1;b++)B(p+b*.33,floorY+2.235,.318,.044,2.049,.065,iron)
           for(let b=0;b<4;b++)B(p,floorY+1.66+b*.414,.315,1.324,.039,.065,iron)
           B(p,26.279,.242,1.92,.173,.39,sandstone)
         }
       }
       if(i===2)portal(north)
       for(let j=0;j<=n;j++){
         const p=(j/n-.5)*w
         B(p,top-4.25,.216,.267,8.21,.243,sandstone)
         if(near){
           B(p,top-7.58,.26,.423,.274,.326,cream)
           B(p,top-8.08,.225,.106,.771,.198,cream)
           B(p,top-1.256,.226,.493,.161,.276,cream)
           B(p,top+.101,.129,.801,.423,.411,sandstone)
           B(p,(top+18)/2,.091,.286,top-36,.179,brick)
         }
       }
     })
   }
   for(let s of S){
     let faceZ=s<0?start:end
     G(717.29,0,faceZ,s<0?PI:0,()=>{
       if(near&&s===-side){
         const plinth=21.715
         B(0,16.6,.119,17.341,10.232,.33,sandstone)
         B(0,plinth-.161,.277,17.367,.366,.431,cream)
         for(let j=-2;j<=2;j++){
           const x=j*3.418,y=grade(717.29+x*s,faceZ)
           B(x,(plinth+y)/2,.352,.414,plinth-y,.47,sandstone)
           B(x,plinth-.562,.388,.647,.37,.614,cream)
           B(x,plinth-1.069,.379,.563,.639,.556,0xa49682)
           B(x,plinth-1.069,.682,.329,.329,.061,sandstone,0,0,PI/4)
           if(j%2===0){
             B(x,y+3.357,.72,.423,.811,.279,iron)
             B(x,y+3.355,.86,.339,.72,.114,glow)
             B(x,y+3.355,.938,.035,.749,.046,iron)
           }
           if(j<2){
             B(x+1.709,plinth-1.499,.291,2.128,1.198,.116,iron)
             for(let r=0;r<10;r++)B(x+1.709,plinth-1.967+r*.098,.383,2.072,.051,.092,patina,0,.27)
           }
         }
       }
       cladding(0,22,.093,17.32,top-23.61,0,7,24)
       B(0,26.78,.191,17.58,.564,.534,sandstone)
       B(0,top-.47,.132,17.58,.345,.41,cream)
       for(let j=-3;j<=3;j++){
         B(j*2.477,top-4.467,.191,.241,7.972,.36,sandstone)
         if(!far)B(j*2.477,top+.212,.178,.686,.473,.42,sandstone)
       }
       if(!far)for(let s of S){
         const x=s*4.4
         B(x,top+1.46,-1.843,5.544,3.247,4.932,brick)
         B(x,top+3.061,-1.843,5.776,.24,5.188,sandstone)
         for(let u of S)B(x+u*2.66,top+4.264,.493,.496,2.328,.624,sandstone)
         for(let i=0;i<7;i++)B(x,top+3.218+.449*i,.569,5.23-.683*i,.45,.636,i>4?sandstone:brick)
       }
     })
   }
   B(718.3,top+1.337,z,10.51,2.966,17.96,brick)
   B(719.9,top+4.29,z,7.01,3.22,13.91,brick)
   if(far)return
   for(let s of S)cladding(726.034,22,z+s*depth*.347,depth*.233,top-23,Q,4,24)
   for(let s of S){
     const Z=z+s*6.18
     B(719.45,top+6.38,Z,1.86,2.851,1.883,brick)
     B(719.45,top+7.851,Z,2.034,.197,2.072,sandstone)
   }
   if(north)G(710.391,top,49.81,-Q,()=>{
     for(let i=-4;i<=4;i++){
       let x=i*1.913
       B(x,4.861,0,.119,10.51,.166,iron)
       if(near)R(x,.3,-5.721,x,9.61,0,.071,iron)
     }
     for(let h of [1.32,5.346,9.417])B(0,h,0,15.581,.229,.162,iron)
     label(16,0,7.476,.129,15.31,4.174);label(17,0,3.318,.129,12.97,3.991)
   })
 }
 function portal(north){
   G(0,deck,0,0,()=>{
     B(0,2.33,.135,5.414,4.87,.425,sandstone)
     B(0,1.58,.39,3.721,3.185,.162,oak)
     B(0,3.553,.418,4.47,.614,.155,iron)
     label(north?4:5,0,3.546,.507,4.035,.411)
     for(let s of S){
       B(s*2.156,1.694,.468,.568,3.476,.616,sandstone)
       B(s*2.156,.28,.479,.693,.643,.74,cream)
       B(s*2.156,3.089,.477,.746,.298,.776,cream)
       if(!near)continue
       B(s*.844,1.68,.495,1.399,2.46,.062,0x272f2f)
       post(s*.255,.9,.602,.549,.031,bronze)
       for(let u of S)B(s*.844+u*.214,1.667,.544,.052,2.361,.047,bronze)
       for(let j=0;j<4;j++)B(s*.844,.916+j*.502,.552,1.409,.056,.059,bronze)
       B(s*2.161,2.113,.927,.334,.531,.334,glow)
       for(let y of [1.841,2.38])B(s*2.161,y,.927,.389,.089,.388,iron)
       post(1.714*s,0,2.453,2.921,.045,bronze)
     }
     B(0,2.936,1.458,4.03,.141,2.425,green,.0,.05)
     B(0,2.74,2.641,4.09,.409,.109,green)
     label(north?7:6,0,2.728,2.71,.442,.372)
   })
 }
 function secondAvenue(){
   const paint=near?secondPlate(k,cache):null,windowPane=near?k.finish('shopglass'):0x43525a
   const soot=0x262422,steel=0x858788,rail=0x666862,ink=0x1d2021,flat=0x505052,bread=0xc4854c
   const blue=near?(cache.blueArc||=new TH.MeshBasicMaterial({color:0x60bbff})):0x587daa
   const dark=[0x20342f,0x84482c,0x3e2b32,0x225e51,0x333334,0x272321,0x19202b,0xb0aaa4]
   const front=543.243,south=59.846,north=-1.078,inner=547.041
   const bounds=[north,8.618,13.855,18.311,24.549,32.418,38.481,46.366,south]
   const phase=fn=>k.phases?k.phases(fn):fn()
   function board(id,x,y,z,w,h){
     if(!near)return
     const label=id<12
     const u=label?(id%2)*512:(id%4)*256
     const v=label?floor(id/2)*88:528+floor((id-12)/4)*248
     const W=label?512:256,H=label?88:248
     face(x,y,z,w,h,paint,0,0,(u+1)/1024,1-(v+H-1)/1024,(W-2)/1024,(H-2)/1024)
   }
   function threshold(x,y,w,office=false){
     B(x,y+.053,-.104,w,.113,.303,0x49433b)
     B(x,y+.193,-.081,w,.159,.129,office?bronze:rail)
     for(let s of S){
       B(x+s*(w*.5-.031),y+1.274,-.068,.071,2.489,.136,office?bronze:ink)
       if(near){
         B(x+s*(w*.5-.03),y+1.277,-.009,.017,2.412,.043,office?cream:steel)
         for(let i of [0,1])B(x+s*(w*.5-.086),y+.364+i*1.71,-.036,.024,.091,.083,rail)
       }
     }
     if(!near)return
     B(x,y+2.472,-.081,w,.139,.094,soot)
     B(x,y+2.343,-.113,w*.411,.087,.151,0x464648)
     B(x,y+1.088,-.061,w-.094,.063,.036,0x807668)
     const a=x+w*.332
     R(a,y+.872,.085,a,y+1.564,.085,.024,steel)
     for(let h of [.904,1.524])R(a,y+h,-.103,a,y+h,.098,.019,steel)
     B(x-.224,y+1.56,-.032,.203,.276,.025,0xbcb7ad)
     B(x-.224,y+1.606,-.014,.157,.043,.017,0x2d3337)
     for(let i=0;i<3;i++)B(x-.224,y+1.531-i*.026,-.012,.127,.008,.019,0x737265)
   }
   function shop(id,w,b,e,end){
     const h=23.197-b,d=w-.112,bronzed=id===4,m=dark[id],bay=bronzed?2.006:2.233,n=max(2,round(d/bay)),q=d/n
     const door=end===1?n-2:bronzed?floor(n*.5)-1:id===7?1:(id+1)%n
     const sill=bronzed?3.89:3.044,fascia=bronzed?.848:.771
     B(0,(h+sill)*.5,-1.797,w-.018,h-sill,3.654,sandstone)
     B(0,-.24,-1.867,w-.016,.492,3.757,bronzed?0x776657:0x453b33)
     B(0,1.616,-3.608,w-.012,3.986,.149,0x51463d)
     for(let s of S){
       const x=s*(w*.5-.061)
       B(x,sill*.5,-.108,.12,sill+.192,.347,m)
       if(e===s)continue
       B(x,sill*.5,-1.91,.083,sill+.063,3.558,bronzed?0x917867:0x473d35)
     }
     B(0,sill+.371,.079,w-.029,fascia,.215,m)
     B(0,sill+fascia+.113,.088,w-.046,.134,.391,0x777369)
     B(0,sill-.032,.074,w-.063,.097,.283,0x494643)
     if(end!==2){
        const l=bronzed?2.167:min(w-.379,id===7?6.909:5.683)
        board(id,0,sill+.369,.221,l,fascia*.883)
        if(id===4)board(9,0,sill-.327,.191,3.052,.343)
     }
     if(!near){
       P(0,sill*.51,-.041,w-.172,sill-.147,windowPane)
       return
     }
     if(h-sill>1.902){
       for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*q
         B(x,h-.342,.067,q-.218,.466,.152,0x606361)
         for(let u=0;u<4;u++)B(x,h-.476+u*.094,.149,q-.376,.018,.037,0x89877e)
       }
     }
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*q,D=j===door||bronzed&&j===door+1
       if(j){
         B(x-q*.5,sill*.5,-.115,.086,sill+.042,.208,bronzed?bronze:m)
         B(x-q*.5,sill*.512,-.003,.034,sill-.161,.048,steel)
       }
       P(x,sill*.508,-.149,q-.073,sill-.093,windowPane)
       B(x,2.556,-.087,q-.044,.071,.119,bronzed?bronze:m)
       B(x,2.587,-.016,q-.081,.019,.042,steel)
       if(D){
         threshold(x,0,min(1.234,q-.161),bronzed)
         const sillW=min(1.362,q-.099)
         B(x,-.194,.137,sillW-.056,.419,.291,0x746b60)
         B(x,.027,.118,sillW,.046,.363,0x968a77)
         B(x,.022,.294,sillW-.091,.025,.024,0xb2a699)
       }else{
         B(x,.124,-.078,q-.021,.272,.215,m)
         B(x,.231,.029,q-.059,.038,.097,rail)
         if(j%2||bronzed)B(x,.975,-.059,q-.047,.057,.046,m)
         if(id===7){
           P(x,1.19,-.171,q-.061,.814,0x929994)
           for(let u=0;u<6;u++)B(x,1.689+u*.034,-.162,q-.114,.009,.01,0x9ca299)
           if(j===n-2)board(15,x,1.396,-.152,.652,.683)
         }
         if(id===6&&j===0)board(14,x,1.528,-.352,.892,1.081)
         if(id===5&&j===n-1)board(13,x,1.762,-.321,.577,.583)
       }
       B(x,sill-.183,-.834,q*.558,.059,.343,0x413629)
       B(x,sill-.22,-.834,q*.484,.039,.237,id===6?blue:glow)
       if(id===5||id===0||id===1){
         post(x,2.141,-1.133,.819,.012,soot)
         post(x,2.1,-1.133,.143,.135,soot,8)
         post(x,2.076,-1.133,.037,.115,glow,8)
       }
     }
     for(let s of S){
       const x=s*(w*.5-.122)
       B(x,1.369,.006,.049,3.163,.131,steel)
       B(x,.061,.094,.112,.282,.132,0x66625c)
       B(x,2.91,.122,.172,.108,.133,0x69635b)
     }
     if(id===4){
       B(0,3.957,.738,w-.211,.223,1.623,0x80725f)
       B(0,3.934,1.517,w-.248,.311,.111,0x353438)
       board(4,0,3.949,1.587,1.527,.253)
       for(let j=0;j<7;j++)B((j-3)*.891,3.817,.735,.119,.057,1.221,glow)
     }
     outfit(id,w,door,n,q,end)
   }
   function outfit(id,w,door,n,q,end){
     const left=-w*.5,right=w*.5,m=dark[id],wall=-3.508
     const counter=(x,z,w,m,h=1.081)=>{
       B(x,h*.482,z,w,h*.961,.616,m)
       B(x,h-.046,z,w+.074,.073,.732,0xb69c77)
       B(x,h-.098,z+.326,w*.937,.039,.061,0x967e56)
       B(x,.091,z+.323,w*.986,.124,.043,0x242022)
     }
     function screen(x,z){
       B(x,1.032,z,.221,.041,.138,rail)
       post(x,1.051,z,.163,.038,soot)
       B(x,1.298,z,.436,.265,.063,ink,0,.17)
       B(x,1.296,z+.04,.392,.224,.021,0x455865,0,.17)
     }
     if(id===0||id===1||id===5||id===3||id===2){
       const cafe=id===5,bakery=id===0||id===1
       const f=left+w*.33
       counter(f,-2.683,w*.584,cafe?0x623727:0xb29a7c)
       screen(right*.152,-2.448)
       for(let j=0;j<4;j++){
         let x=left+(j+.5)*w*.24
         B(x,1.751,wall,w*.226,1.498,.039,cafe?0x201c19:0x514334)
         const code=cafe?12:bakery?(j%2?17:16):19
         board(code,x,1.802,wall+.031,w*.209,1.132)
       }
       const x=(door<n*.5?right-.566*q:left+.566*q)
       if(cafe||bakery){
         counter(x,-.863,q*.746,cafe?0x624123:0x74685d,.867)
         B(x,1.089,-.862,q*.716,.74,.45,0x392c24)
         B(x,1.511,-.863,q*.793,.079,.656,m)
         for(let s of S)B(x+s*q*.368,1.153,-.688,.041,.709,.332,0x8f8571)
         P(x,1.157,-.459,q*.723,.611,windowPane)
         const loop=new TH.TorusGeometry(.065,.03,4,9)
         for(let j=0;j<3;j++){
           B(x,.889+j*.21,-.556,q*.714,.036,.374,0x7a7060)
           B(x,.906+j*.21,-.391,q*.675,.017,.04,glow)
           for(let a=0;a<5;a++){
             const u=x+(a-2)*q*.119,y=.991+j*.207
             if(cafe){
               B(u,y,-.487,.185,.106,.162,j===0?0x593622:j===1?0xc68d50:0xccaa75)
               B(u,y+.049,-.48,.169,.023,.154,j===2?0x964728:0xd0a775)
             }else k.add(loop,a%2?bread:0xaf723b,new TH.Matrix4().makeRotationX(-.648).setPosition(u,y,-.486))
           }
         }
         for(let j=0;j<5;j++)post(x-.442+j*.101,1.562,-.947,.148+.163*(j%3),.054,0xbdac91,7)
         if(cafe){
           B(f,1.293,-2.624,.796,.424,.419,0x80807b)
           for(let j=0;j<4;j++){
             const a=f+(j-1.5)*.168
             post(a,1.508,-2.57,.074,.059,cream)
             B(a,1.238,-2.372,.062,.048,.216,ink,0,.33)
           }
         }
       }else for(let j=0;j<5;j++){
         const y=.538+j*.36
         B(x,y,-.549,q*.788,.047,.312,0x978971)
         for(let i=0;i<6;i++){
           const a=x+(i-2.5)*q*.094
           const v=[0x9d5343,0xa5bab8,0x9f7a56,0x51677d,0x885249][(i+j)%5]
           B(a,y+.118,-.554,.125,.173,.147,v)
           B(a,y+.127,-.474,.109,.058,.031,cream)
         }
       }
     }else if(id===6){
       B(0,1.589,wall,w-.157,3.279,.033,0x132a4a)
       board(6,0,2.293,wall+.031,w*.517,.711)
       for(let j=0;j<7;j++){
         const x=left+.592+(w-1.165)*j/6
         B(x,1.519,wall+.055,.037,2.771,.038,blue)
         B(x,.353,-1.874,.604,.246,1.779,ink)
         B(x,.517,-1.935,.548,.113,1.416,0x2c4252)
         for(let s of S)B(x+s*.308,.499,-1.814,.036,.05,1.856,steel)
       }
       B(0,.837,-.421,w-.248,.026,.026,blue)
     }else if(id===4){
       B(0,1.956,wall+.027,w-.083,4.14,.091,0x8b7864)
       board(4,0,2.328,wall+.088,2.727,.994)
       for(let j=0;j<12;j++)B((j-5.5)*.591,2.089,-3.434,.043,4.211,.216,bronze)
       counter(1.67,-2.178,2.898,0x675138)
       B(1.67,.502,-1.841,2.497,.708,.077,0xbeb192)
       screen(1.464,-2.15)
       for(let j=0;j<9;j++){
         B(0,3.533,-.289-j*.365,w-.17,.141,.157,0x847362)
         if(j%3===1)B(0,3.456,-.289-j*.365,w*.681,.027,.082,glow)
       }
     }else{
       B(0,1.671,wall+.037,w-.047,3.452,.037,0x8c9592)
       for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*q
         if(j===1||j===2)continue
         board(18,x,1.891,wall+.086,1.223,.921)
         for(let s of S){
           const u=x+s*.412
           B(u,.462,-1.341,.582,.092,.552,0x526273)
           B(u,.724,-1.608,.553,.56,.098,0x596f7b,0,-.126)
           for(let t of S)B(u+t*.244,.229,-1.252,.036,.489,.327,steel)
         }
       }
       const u=(2-n*.5)*q
       board(7,u,2.071,wall+.089,3.123,.549)
       counter(u,-2,2*q-.113,0x9c8f7a)
       screen(u+.398,-1.97)
     }
   }
   function corner(s,b){
     const w=inner-front,x=(inner+front)*.5
     G(x,b,s>0?south:north,s>0?0:PI,()=>{
       const color=s>0?dark[7]:dark[0],h=23.182-b
       B(0,(h+3.071)*.5,-.239,w-.017,h-3.071,.572,sandstone)
       B(0,3.408,.069,w-.025,.752,.209,color)
       board(s<0?8:7,0,3.404,.199,w-.284,.543)
       P(0,1.596,-.053,w-.122,2.837,windowPane)
       B(0,.042,-.077,w-.018,.454,.295,color)
       for(let j of [-1,0,1]){
         B(j*(w/2-.054),1.677,-.013,.087,2.976,.157,color)
         if(near)B(j*(w/2-.054),1.672,.063,.037,2.891,.035,steel)
       }
       B(0,2.521,.016,w-.151,.048,.083,steel)
       if(near&&s<0)board(17,1.086,1.424,-.243,.775,.93)
       if(near&&s>0)P(0,1.177,-.157,w-.173,.781,0xa7ada6)
     })
   }
   function returns(){
     const bay=5.806
     // The 43rd Street turn finishes in a loading apron, beside the bagel shop.
     G(561.314,grade(561.314,north)+.079,north,PI,()=>{
       const h=23.19-grade(561.314,north)-.079
       B(0,h-1.015,-1.676,12.058,2.034,3.427,sandstone)
       B(0,.964,-3.544,12.071,4.799,.231,0x2a2929)
       for(let s of S){
         const x=s*2.976
         B(x,1.386,-.432,bay,4.051,.249,0x554f49)
         B(x,h-2.088,-.173,5.802,.214,.751,iron)
         for(let t of S)B(x+t*2.851,1.406,-.094,.191,4.177,.353,0x72695f)
         if(!near)continue
         for(let j=0;j<18;j++)B(x,.052+j*.173,-.301,5.523,.035,.073,0x938d7e)
         for(let t of S){
           post(x+t*2.666,-.258,.181,1.186,.078,0xb57923)
           for(let y of [.469,.761])post(x+t*2.666,y,.181,.093,.083,ink)
         }
         B(x,3.794,.106,2.45,.483,.146,0x262725)
         board(11,x,3.792,.191,2.286,.378)
         B(x,3.245,-.124,4.514,.048,.379,soot)
         B(x,3.213,-.126,3.801,.017,.243,glow)
       }
     })
     // Brick party-wall returns and grouped ventilation grilles down the
     // service passage. Only maintenance doors face this narrow recess.
     G(567.358,0,29.396,Q,()=>{
       const w=53.772
       for(let j=0;j<15;j++){
         const u=(j-7)*w/15,y=grade(567.358,29.396-u),h=22.798-y
         if(j===3||j===11){
           B(u,y+1.103,.044,1.754,2.471,.161,rail)
           B(u,y+1.117,.133,1.586,2.366,.067,0x383939)
           B(u,y+2.368,.234,1.996,.118,.459,steel)
           if(near){
             B(u,y+1.17,.174,.041,2.187,.075,rail)
             B(u,y+.972,.224,.987,.079,.094,steel)
             B(u,y+2.316,.259,1.56,.061,.121,glow)
           }
         }else{
           B(u,y+h-.863,.066,2.844,.923,.189,0x514f4e)
           if(near)for(let a=0;a<6;a++)B(u,y+h-1.205+a*.124,.162,2.665,.032,.056,0x76716a)
           if(near&&j%2)post(u,y-.376,.126,h+.786,.047,0x514f49)
         }
       }
     })
   }
   function finishes(){
     if(!near)return
     const plants=window.CityBotanical?.(k,{name:'Second Avenue',seed:800,fine:false,close:7})
     for(let z of retailPots){
       const x=542.795,y=grade(x,z)
       B(x,y+.333,z,.538,.588,.774,0x262525)
       B(x,y+.615,z,.563,.061,.803,0x494743)
       B(x,y+.649,z,.49,.039,.71,0x38291e)
       B(x,y+.079,z,.486,.199,.681,0x171719)
       shadow(x,y+.019,z,1.076,1.403)
       plants?.add('laurel',x,y+.652,z,.939,1.013,0x617343,{aspect:.762})
       for(let s of S)plants?.add('annual',x-.141,y+.628,z+s*.28,.489,.429,0xc68170)
     }
     for(let s of S){
       let x=614.06+s*3.407,z=89.634
       plants?.add('laurel',x,16.316,z,1.037,1.12,0x586141,{aspect:.78})
       plants?.add('annual',x,16.399,z-.261,.713,.39,0xde674f)
     }
     plants?.flush()
   }
   B(557.116,16.824,29.386,20.331,12.724,53.806,sandstone)
   for(let id=0;id<8;id++)phase(function shopfront(){
     const a=bounds[id],b=bounds[id+1],z=(a+b)*.5,y=grade(front,z)+.109
     G(front,y,z,-Q,()=>shop(id,b-a,y,!id?-1:id===7?1:0,0))
     if(!id||id===7)corner(!id?-1:1,y)
   })
   phase(function sideShops(){
     const a=557.188,b=551.16,y=grade(a,south)+.113,h=grade(b,north)+.109
     G(a,y,south,0,()=>shop(7,20.273,y,0,1))
     G(b,h,north,PI,()=>shop(0,8.189,h,0,2))
   })
   phase(returns);phase(finishes)
 }
 function parish(){
   const art=leaded(k,cache),alabaster=0xcbbca6,toffee=0x643923,metal=0x322e28,bluestone=0x686f74
   const lead=0x262724,tarnish=0x547164,umber=0x472b22,white=0xe6dfca
   const phase=fn=>k.phases?k.phases(fn):fn()
   function tile(x,y,z,w,h,u,v,du,dv,a=0){
     face(x,y,z,w,h,art,a,0,(u+1)/768,1-(v+dv-1)/768,(du-2)/768,(dv-2)/768)
   }
   function ring(x,y,z,r,b,h,m,full=true,n=24){
     for(let j=0;j<n;j++){
       let step=(full?T:PI)/n,a=(j+.5)*step
       B(x+cos(a)*r,y+sin(a)*r,z,b,2*r*sin(step*.5)+.004,h,m,0,0,a)
     }
   }
   function gable(x,y,z,a,w,h,d,skin,shallow=false){
     G(x,y,z,a,()=>{
       const shape=new TH.BufferGeometry(),l=w*.5
       shape.setAttribute('position',new TH.Float32BufferAttribute([-l,0,0,l,0,0,0,h,0,-l,0,-d,l,0,-d,0,h,-d],3))
       shape.setAttribute('uv',new TH.Float32BufferAttribute([0,0,w,0,l,h,0,0,w,0,l,h],2))
       shape.setIndex([0,1,2,5,4,3]);shape.computeVertexNormals()
       k.add(shape,skin,new TH.Matrix4())
       const r=hypot(h,l),pitch=atan2(h,l)
       for(let s of S){
         B(s*l*.5,h*.5,-d*.5,r+.338,.126,d+.384,0x464647,0,0,-s*pitch)
         B(s*l*.5,h*.5,.218,r+.439,.247,.233,umber,0,0,-s*pitch)
         if(near){
           B(s*l*.5,h*.5+.096,.311,r+.457,.042,.091,0x696862,0,0,-s*pitch)
           const g=new TH.PlaneGeometry(r+.294,d+.33)
           let uv=g.attributes.uv
           for(let j=0;j<4;j++)uv.setXY(j,(3+505*uv.getX(j))/768,(4+244*uv.getY(j))/768)
           g.rotateX(-Q).rotateZ(-s*pitch)
           k.add(g,art,new TH.Matrix4().setPosition(s*l*.5,h*.5+.118,-d*.5))
         }
       }
       B(0,h+.103,-d*.5,.246,.136,d+.442,0x545153)
     })
   }
   function westSteps(){
     const top=coveY(coveCount),base=coveBase,last=coveX(coveCount)
     B(579.131,17.553,95.657,10.946,5.169,1.791,sandstone)
     B(579.129,top-.008,95.677,10.978,.111,1.814,alabaster)
     B(583.717,(base+top)*.5-.311,93.056,1.789,top-base+.464,3.412,sandstone)
     B(583.718,top-.038,93.066,1.807,.076,3.374,bluestone)
     B(574.417,base-.14,93.029,1.39,.274,3.379,bluestone)
     for(let i=0;i<coveCount;i++){
       const y=coveY(i+1),x=coveX(i+.5)
       B(x,(base+y)*.5-.246,93.056,coveTread-.002,y-base+.36,3.399,sandstone)
       B(x-.012,y-.038,93.056,coveTread+.016,.076,3.409,bluestone)
       if(near)B(x-.153,y-.033,93.057,.021,.033,3.421,0x99948a)
     }
     // Both open-work iron rails rise with the nosings.
     for(let z of [91.444,94.767]){
       for(let h of [.197,1.013])R(coveStart-.084,base+h+.127,z,last,top+h+.085,z,.031,lead,6)
       R(last,top+1.094,z,584.588,top+1.094,z,.032,lead,6)
       for(let i=0;i<coveCount;i++){
         const x=coveX(i+.177),y=coveY(i+1)
         if(i%4===0)post(x,y-.078,z,1.128,.046,metal)
         if(!near)continue
         B(x+.071,y+.581,z,.019,.819,.019,lead)
         B(x+.193,y+.655,z,.018,.829,.018,lead)
       }
       for(let j=0;j<10;j++)if(near||j===0||j===9)post(last+.071+j*.172,top,z,1.096,j%9?.012:.041,lead,5)
       if(near)post(coveStart+.036,base+.098,z,.243,.089,metal,8)
     }
     B(583.608,17.584,91.339,1.814,4.997,.149,sandstone)
     B(583.568,19.848,91.196,1.989,.219,.348,alabaster)
     B(583.594,17.375,91.203,1.404,1.949,.155,metal)
     tile(583.591,17.888,91.114,1.319,.446,512,680,256,88,PI)
     if(near){
       B(583.586,17.232,91.109,1.238,.668,.022,0xdacdb6)
       for(let j=0;j<5;j++)B(583.628,17.44-.088*j,91.078,1.036-j%2*.21,.029,.011,0x655654)
     }
     // Access into the interior remains closed at the modeled doors.
     G(584.673,top,93.118,-Q,()=>{
       B(0,1.452,.024,2.497,2.947,.151,metal)
       for(let s of S){
          B(s*.567,1.455,.088,1.094,2.855,.119,toffee)
          tile(s*.562,2.161,.159,.851,1.136,192,0,192,512)
          B(s*1.168,1.589,.126,.229,3.172,.242,alabaster)
          if(!near)continue
          B(s*.557,.755,.16,.754,1.153,.044,umber)
          B(s*.557,.755,.179,.654,1.058,.044,toffee)
          post(s*.134,1.008,.244,.58,.023,bronze,8)
          for(let y of [.316,1.407,2.726]){
             B(s*.766,y,.214,.686,.083,.046,lead)
             B(s*.473,y,.224,.093,.134,.058,metal,0,0,PI*.25)
          }
       }
       B(0,2.975,.056,2.636,.251,.298,alabaster)
       ring(0,2.98,.143,1.224,.193,.282,alabaster,false,13)
     })
   }
   function chapel(){
     const lo=19.9255,hi=26.992,z=96.519
     B(579.121,17.356,108.717,10.943,5.139,24.367,sandstone)
     B(579.121,(lo+hi)*.5,108.717,10.943,hi-lo,24.367,brick)
     B(579.126,20.012,96.514,10.968,.236,.376,alabaster)
     gable(573.675,hi,100.772,-Q,8.588,5.847,10.931,brick)
     B(579.129,27.082,112.464,10.917,.283,16.927,0x464343)
     G(579.138,0,z,PI,()=>{
       for(let j=0;j<4;j++){
         const x=(j-1.5)*2.573,y=20.745,b=24.81,rad=.813
         // The top course is a real half-round aperture, with the leaded
         // glass following the same curvature as the brick arch.
         tile(x,(y+b)*.5,.078,rad*2,b-y,0,75,192,434)
         const cap=new TH.CircleGeometry(rad,18,0,PI),uv=cap.attributes.uv
         for(let i=0;i<uv.count;i++)uv.setXY(i,(1+190*uv.getX(i))/768,1-(75-142*(uv.getY(i)-.5))/768)
         k.add(cap,art,new TH.Matrix4().makeTranslation(x,b,.078))
         ring(x,b,.123,rad+.111,.201,.232,0x855240,false,17)
         ring(x,b,.252,rad+.182,.042,.054,alabaster,false,19)
         B(x,25.773,.181,.276,.287,.329,alabaster)
         B(x,y-.131,.166,2.164,.261,.381,alabaster)
         for(let s of S){
           B(x+s*(rad+.065),(y+b)*.5,.097,.141,b-y,.246,0x753826)
           B(x+s*(rad+.052),b-.036,.138,.206,.131,.355,alabaster)
         }
         if(!near)continue
         for(let i=1;i<7;i++)B(x,y+(b-y)*i/7,.106,rad*2,.044,.067,metal)
         B(x,b,.127,rad*2,.071,.072,metal)
         B(x,23.173,.108,.066,4.85,.079,lead)
         for(let s of S)B(x+s*.401,23.127,.099,.035,4.779,.046,lead)
         for(let s of S)B(x+s*.317,b+.344,.118,.032,.927,.073,lead,0,0,-s*.677)
       }
       B(0,26.496,.103,11.086,.226,.293,umber)
       B(0,26.781,.163,11.142,.176,.461,0x654333)
       if(near){
         R(-5.405,26.749,.498,5.405,26.749,.498,.092,0x756447)
         for(let j=0;j<33;j++)B((j-16)*.327,26.353,.106,.153,.184,.211,0x824635)
       }
     })
     for(let x of [576.524,581.735]){
       B(x,27.654,97.711,3.89,1.984,2.831,brick)
       gable(x,28.582,96.294,PI,3.909,2.717,2.768,brick)
       G(x,28.415,96.285,PI,()=>{
         const seat=new TH.CircleGeometry(.999,near?32:16)
         const uv=seat.attributes.uv
         for(let i=0;i<uv.count;i++)uv.setXY(i,(385+381*uv.getX(i))/768,.501+.496*uv.getY(i))
         k.add(seat,art,new TH.Matrix4().makeTranslation(0,0,.039))
         ring(0,0,.094,1.081,.152,.233,0x854734,true,near?26:14)
         ring(0,0,.163,1.008,.057,.092,alabaster,true,near?24:13)
         B(0,-1.342,.157,3.966,.151,.387,alabaster)
         if(!near)return
         for(let i=0;i<12;i++){
           let t=i*T/12
           B(.573*cos(t),.573*sin(t),.09,.743,.037,.042,lead,0,0,t)
         }
         B(0,2.101,.119,.127,.977,.161,umber)
       })
     }
   }
   function hall(){
     const apex=34.314,ground=20.053,top=28.697,center=590.418
     const depth=27.99,z=92.925,w=11.432
     B(center,17.39,z+depth*.5,w,5.326,depth,sandstone)
     B(center,(ground+top)*.5,z+depth*.5,w,top-ground,depth,brick)
     B(586.252,24.331,92.216,3.23,8.551,1.436,brick)
     B(586.252,17.204,92.216,3.261,5.729,1.454,sandstone)
     B(593.128,24.323,92.607,2.884,8.528,.707,brick)
     B(593.128,17.236,92.61,2.905,5.834,.721,sandstone)
     gable(center,top,z,PI,w,apex-top,depth,0xd2c7b2)
     for(let [x,a,d] of [[586.25,91.48,3.23],[593.124,92.193,2.89]]){
       B(x,20.047,a,d+.216,.242,.293,alabaster)
       B(x,28.583,a-.02,d+.233,.268,.283,umber)
       B(x,28.769,(a+93.017)*.5,d+.191,.166,93.027-a,0x575451)
       for(let j=0;j<2;j++){
         const y=22.438+j*3.928
         for(let s of S){
           const X=x+s*.532
           B(X,y,a,1.049,2.972,.186,umber)
           tile(X,y,a-.116,.878,2.642,192,0,192,512,PI)
           B(X,y+.406,a-.131,.967,.073,.081,lead)
           B(X,y,a-.122,.054,2.684,.066,lead)
         }
         B(x,y-1.489,a-.106,2.614,.143,.347,alabaster)
       }
     }
     // Granite plinth and short basement lights, then the timbered gable.
     G(center,0,92.912,PI,()=>{
       B(.631,20.146,.077,3.936,.312,.354,alabaster)
       for(let j=-5;j<=5;j++){
         const h=(apex-top)*(1-abs(j*.951)/(w*.5))
         B(j*.951,top+h*.5,.093,.142,h,.197,umber)
       }
       B(0,top+.041,.139,w+.21,.298,.238,umber)
       for(let s of S){
         B(s*1.557,top+1.653,.219,4.216,.147,.151,umber,0,0,-s*.757)
         B(s*.416,30.362,.223,.629,1.467,.142,umber)
         tile(s*.416,30.362,.316,.521,1.334,192,0,192,512)
       }
       for(let j=0;j<2;j++){
         const y=22.394+j*3.981
         for(let i=-1;i<2;i++){
           const u=.648+i*1.108
           B(u,y,.031,1.049,2.934,.247,umber)
           tile(u,y,.165,.889,2.726,192,0,192,512)
           B(u,y+.447,.181,.978,.057,.061,lead)
           B(u,y,.175,.047,2.723,.07,lead)
         }
         B(.638,y-1.489,.156,3.686,.153,.296,alabaster)
       }
       for(let j=0;j<9;j++){
         const u=3.907-.932*j,bump=u>2.5?1.518:u< -1.251?.771:0
         B(u,18.988,bump+.074,.819,1.168,.143,0x281f1e)
         tile(u,18.981,bump+.156,.696,1.014,192,0,192,512)
         B(u,18.991,bump+.184,.043,1.083,.069,lead)
       }
       for(let u of [3.809,1.715,-1.467,-3.875]){
         const d=1.502
         if(near){
           B(u,16.434,d,1.735,1.437,.132,iron)
           tile(u,16.427,d+.076,1.588,1.286,192,0,192,512)
           for(let i=0;i<7;i++)B(u+(i-3)*.215,16.461,d+.127,.037,1.394,.048,lead)
         }
       }
     })
     B(590.383,16.639,92.209,11.469,3.24,1.411,sandstone)
     B(590.346,18.197,92.153,11.561,.167,1.467,alabaster)
     B(590.366,15.518,91.492,11.533,.276,.219,bluestone)
     B(590.245,17.774,91.411,10.113,.803,.122,0x42392f)
     label(8,590.245,17.792,91.335,9.657,.641,PI)
     B(590.264,18.161,91.362,10.237,.067,.287,alabaster)
     for(let x of [584.769,588.062,591.502,594.694,596.011]){
       const v=x<588?91.317:92.733
       post(x,15.416,v,13.117,.064,tarnish,8)
       if(near)for(let i=0;i<5;i++)post(x,16.27+2.678*i,v,.127,.086,0x443d33)
     }
     post(590.521,34.184,96.737,2.847,.082,tarnish)
     B(590.521,36.473,96.737,1.167,.097,.096,tarnish)
   }
   function woodstock(){
     G(614.06,15.74,90.45,PI,()=>{
       B(0,6.187,.152,7.68,14.161,.343,sandstone)
       B(0,6.173,.361,5.143,11.716,.134,0x212422)
       for(let j=-3;j<=3;j++)B(j*.849,6.053,.463,.101,12.119,.171,0x947955)
       for(let h of [3.364,6.132,9.273,11.874])B(0,h,.522,5.33,.144,.221,bronze)
       if(near)for(let j=-2;j<4;j++){
         const x=(j-.5)*.849
         for(let y of [4.777,7.692,10.594]){
           tile(x,y,.463,.784,2.557,192,0,192,512)
           B(x,y+.128,.529,.761,.054,.069,iron)
           B(x,y,.509,.037,2.489,.081,lead)
         }
       }
       B(0,1.253,.558,4.572,3.151,.239,umber)
       B(0,2.879,.599,4.644,.455,.287,0x33251d)
       tile(0,2.887,.761,1.364,.436,512,512,256,78)
       for(let j=0;j<4;j++){
         const u=(j-1.5)*1.028
         B(u,1.421,.698,.987,2.604,.073,0x67432b)
         if(near){
           P(u,1.61,.751,.842,1.827,k.finish('smoke'))
           B(u,.391,.753,.867,.456,.025,0x3d261c)
           B(u,.376,.771,.703,.298,.027,0x704636)
           for(let s of S)B(u+s*.147,1.61,.77,.032,1.851,.047,0x6a4028)
           for(let i=0;i<4;i++)B(u,.994+i*.421,.789,.84,.034,.033,0x714730)
         }
       }
       B(0,-.134,.941,4.419,.298,.785,bluestone)
       B(0,-.21,1.483,4.557,.213,.461,sandstone)
       B(0,3.451,1.818,5.481,.191,3.091,green)
       B(0,3.147,3.34,5.492,.716,.143,green)
       B(0,3.527,3.397,5.549,.065,.067,0x945242)
       B(0,2.804,3.403,5.522,.061,.079,0xa86446)
       tile(0,3.164,3.426,4.661,.689,384,384,384,128)
       for(let s of S){
         const u=s*2.495
         post(u,-.222,3.184,3.56,.053,0x5a4836)
         B(s*2.685,3.131,1.884,.119,.682,2.873,green)
         B(s*2.689,2.811,1.877,.122,.07,2.853,0x885139)
         B(2.881*s,5.841,.507,.34,13.043,.463,cream)
         if(near){
           post(u,-.128,3.184,.327,.093,metal,8)
           post(u,2.631,3.184,.145,.076,bronze)
           post(.186*s,.937,.88,.884,.031,bronze,8)
           for(let h of [1.011,1.748])R(.186*s,h,.781,.186*s,h,.877,.033,bronze)
           for(let j=0;j<5;j++)B(s*1.469,3.307,.931+j*.531,.25,.052,.251,glow)
           B(2.466*s,1.669,.486,.55,.817,.098,metal)
           tile(2.466*s,1.678,.547,.521,.414,512,590,256,90)
           const x=3.407*s
           B(x,2.957,.377,.319,.629,.211,metal)
           R(x,3.191,.388,x,3.324,.96,.032,lead)
           R(x,3.306,.934,x,2.959,.941,.03,lead)
           post(x,2.388,.94,.619,.174,glow,6)
           for(let i=0;i<6;i++)post(x+.196*cos(i*T/6),2.343,.94+.196*sin(i*T/6),.711,.023,lead,5)
           for(let h of [2.344,2.985])post(x,h,.94,.083,.226,metal,6)
           B(x,.209,.814,.608,.783,.707,0x38302a)
           B(x,.577,.823,.659,.148,.767,lead)
         }
         for(let i=0;i<4;i++){
           const x=s*(5.535+i*3.362)
           B(x,1.326,.093,2.671,3.271,.223,0x443934)
           B(x,3.057,.163,2.879,.18,.397,alabaster)
           B(x,-.084,.18,2.928,.322,.49,bluestone)
           if(!near)continue
           P(x,1.434,.23,2.439,2.77,k.finish('smoke'))
           if(i!==1)tile(x,2.516,.264,2.387,.536,192,0,192,192)
           for(let j=-2;j<=2;j++)B(x+j*.454,1.427,.278,.046,2.934,.092,lead)
           for(let y of [.448,1.551,2.183])B(x,y,.304,2.491,.057,.096,lead)
           for(let j=0;j<9;j++)B(x+(j-4)*.249,.568,.369,.021,1.033,.028,lead)
           B(x,1.089,.365,2.242,.054,.054,metal)
           for(let j=0;j<4;j++)B(x+s*1.52,.246+.728*j,.077,.321,.708,.289,sandstone)
         }
       }
     })
   }
   phase(westSteps);phase(chapel);phase(hall);phase(woodstock)
 }
 function covenant(){
   // Woodstock Tower steps above the east gable of the church.
   for(const [x,z,w,d,y,h,n,f,type]of [
     [614.06,101.84,35.75,22.73,11,29,13,4,0],
     [614.06,101.84,35.71,22.71,29,67,13,12,0],
     [614.14,102.02,30.3,20.1,67,87.3,11,6,0],
     [614.14,102.17,26,18.4,87.3,101.9,9,5,0],
     [614.14,102.25,20.3,15.4,101.9,113,8,4,0],
     [614.14,102.35,14.44,12.2,113,121.6,5,3,0],
     [614.14,102.38,9.25,8.26,121.6,126.9,3,2,0],
     [555.31,29.38,24.06,60.85,11,23.24,7,1,3],
     [555.31,29.38,24.02,60.82,23.24,79.69,11,16,3],
     [555.31,29.51,18.06,44.81,79.69,83.39,8,1,3]
   ]){
     if(type===3&&y===11&&!far){
       B(x,h-.143,z,w+.56,.292,d+.54,cream)
       continue
     }
     const mat=y===11||type===3?sandstone:brick
     B(x,(y+h)/2,z,w,h-y,d,mat)
     if(far)continue
     B(x,h-.143,z,w+.56,.292,d+.54,cream)
     for(let s of S){
       const floorY=y===11?18.78:y+.129
       cladding(x,floorY,z+s*(d/2+.042),w-.027,h-floorY-.389,s>0?0:PI,n,f,type)
       cladding(x+s*(w/2+.042),floorY,z,d-.029,h-floorY-.39,s*Q,round(d*n/w),f,type)
       if(!near)continue
       for(let j=0;j<=n;j++){
         const X=x+w*(j/n-.5)
         B(X,(h+floorY)/2,z+s*(d/2+.081),.221,h-floorY-.042,.177,mat)
         if(type===0){
           B(X,h-.673,z+s*(d/2+.1),.351,1.42,.331,sandstone)
           B(X,h+.138,z+s*(d/2+.1),.476,.221,.436,cream)
         }
       }
     }
   }
   if(far){
     B(584.994,22.186,106.55,22.358,13.966,28.756,0x794433)
     return
   }
   parish()
   if(k.phases)k.phases(secondAvenue)
   else secondAvenue()
 }
}
})()
