// Bowery, BMT Nassau Street Line. Local +X toward the Williamsburg Bridge.
// The north island carries both directions. DOS track 2 is along the north
// wall, track 4 along the partition toward the retired southern island.
;((host)=>{
'use strict'
const {sin,cos,abs,min,max,hypot,PI}=Math,HALF=PI*.5,both=[-1,1]
const P=-11.80,M=-3.38,EDGE=2.78,TRACK=4.407,BAY=4.58,LINE=2.09
const portalCut=[34.08,40.68,-13.20,-10.94]
const [G,H]=portalCut,V=-12.07,BOTTOM=20.20,RUN=4.72,FLAT=1.25
const TOP=BOTTOM+RUN*3+FLAT*2,ROOF=M+3.02
const range=(x,a,b)=>x>=a&&x<=b
const ramp=x=>min(1,max(0,x))
// Measured over the 7.5 m sidewalk patch. Opening stays inside one
// terrain triangle except the back corner. Fit error stays under 2 mm.
const grade=(x,z)=>.3757+.00737*(x-G)-.00503*(z-V)
const upper=x=>grade(G,V)+(M-grade(G,V))*ramp((x-G)/(H-G))
function lower(x,z){
 const r=x-BOTTOM
 if(z>.125)return P+(M-P)*ramp(r/(TOP-BOTTOM))
 let t=0
 for(let i=0;i<3;i++)t+=ramp((r-i*(RUN+FLAT))/RUN)
 return P+(M-P)*t/3
}
// The same tread speed drives the mesh and the player. Standing is
// intentionally silent, walk.js clears the stride after this translation.
const travel=TOP-BOTTOM,stepPitch=travel/49,rise=(M-P)/travel
const belt=.50/hypot(1,rise)
function init(k,b){
 if(k.preview||!k.shared||k.shared.bowerySteps)return
 k.shared.bowerySteps=true
 const c=cos(b.ry),s=sin(b.ry),y=(k.height?.(b.x,b.z)||0)+1.655
 ;(k.escalators||=[]).push(function bowerySteps(x,z,eye,dt,translate){
   const h=eye-y
   if(h>M+.29||h<P-.29)return false
   const dx=x-b.x,dz=z-b.z
   if(abs(dx)>39||abs(dz)>10)return false
   const u=dx*c-dz*s,v=dx*s+dz*c
   if(u<BOTTOM-.001||u>=TOP+.81||v<.299||v>1.078||abs(h-lower(u,v))>.324)return false
   // Handrail clearance at the comb leaves enough space to turn in
   // either direction. Ease onto the level plate and stop past the post.
   const pace=min(.41+.59*ramp((u-BOTTOM)/.163),.19+.81*ramp((TOP+.81-u)/.49))
   const d=pace*belt*min(dt,.127)
   translate(c*d,-s*d)
   return true
 })
}
const lowerFlight=(x,z)=>range(x,BOTTOM,TOP)&&abs(z)<1.35
const pillars=Array.from({length:33},(_,i)=>(i-16)*BAY)
const columns=pillars.filter(x=>x<17||x>39)
const bench=[-59.54,-41.22,-22.90,45.8,64.12]
const lane=43.50
function walk(x,z,feet=0){
 if(x< -76.6||x>76.6||z< -15.2||z>3.1)return null
 if(x>G-.59&&x<H+.27&&abs(z-V)<1.4){
   if(abs(z-V)<1.13&&x<=H)return upper(x)
   if(feet>-.52)return grade(x,z)
 }
 if(feet< -2.28&&lowerFlight(x,z))return lower(x,z)
 if(feet< -7.06){
   if(abs(z)<=EDGE&&abs(x)<=76)return P
   return null
 }
 if(feet< -1.80){
   if(range(x,H,47.58)&&range(z,-14.58,2.27))return M
   if(range(x,TOP,H)&&range(z,-2.20,2.27))return M
 }
 return null
}
function block(x,z,r=.22,feet=0){
 const y=walk(x,z,feet),pad=min(.29,max(.14,r)),a=abs(z)
 if(y===null)return false
 if(abs(y-feet)>.665)return true
 if(z< -10.63&&x<H+.27){
   if(x>=H&&feet< -1.8)return abs(z-V)>1.045-pad
   const s=abs(z-V)
   if(x>=G-.112-pad&&abs(s-1.081)<.118+pad)return true
   if(x>=H-.035-pad&&feet>-.52)return s<1.18+pad
   return s<1.13&&x>G-.05&&s>.930-pad
 }
 if(lowerFlight(x,z))return a>1.211-pad||abs(z-.125)<.063+pad
 if(y===P){
   if(a>EDGE-pad||abs(x)>75.63-pad||x< -74.40+pad&&a<1.92+pad)return true
   if(a<1.355+pad&&range(x,TOP-pad,TOP+.26+pad))return true
   if(range(x,BOTTOM-.411-pad,TOP+pad)){
     if(abs(a-1.298)<.083+pad)return true
     if(x<BOTTOM&&abs(z-.125)<.064+pad)return true
   }
   const pier=BAY*Math.round(x/BAY)
   if(abs(x-pier)<.795+pad&&abs(a-LINE)<.055+pad)return true
   if((pier<17||pier>39)&&abs(x-pier)<.205+pad&&abs(a-1.071)<.21+pad)return true
   if(a<.413+pad&&bench.some(t=>abs(t-x)<1.489+pad))return true
   return false
 }
 // Back of the open landing, turnstile banks, token booth and tiled piers.
 if(x>47.49-pad||z< -14.52+pad||z>2.20-pad)return true
 if(x<H+pad&&z< -2.13+pad){
   if(abs(z-V)>.929-pad)return true
 }
 if(z< -8.71+pad&&x>45.34-pad)return true
 if(abs(z+6.56)<.827+pad&&abs(x-lane)>.637-pad)return true
 if(x<TOP+.41+pad){
   if(a>1.213-pad||abs(z-.125)<.065+pad)return true
 }
 if(x<TOP+.21+pad&&a>1.21-pad)return true
 if(x>46.79-pad&&z<-.62+pad)return true
 return false
}

const pages=new WeakMap()
const W=1536,K=1024
function artwork(k,panels){
 const r=k.rng(19081913)
 return k.tex(W,K,c=>{
   const ink='#0c1112',milk='#f6f5ee',sun='#fac539',blue='#123045',bmt='#876039'
   const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const text=(word,x,y,w,size,color=milk,font='bold ',family='Arial',align='left')=>{
     c.fillStyle=color;c.textAlign=align;c.font=font+size+'px '+family
     c.fillText(word,x,y,w)
   }
   const disc=(x,y,r,color)=>{
     c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
   }
   const line=(x,y,u,v,w,color)=>{
     c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   }
   function route(x,y,d,letter,color=bmt){
     fill('#25525b',x-.45*d,y-.46*d,.90*d,.92*d)
     text(letter,x,y+d*.254,d*.83,d*.68,milk,'bold ','Arial','center')
   }
   function panel(id,x,y,w,h,ground){
     panels[id]=[x+1,y+1,w-2,h-2]
     fill(ground,x,y,w,h)
   }
   function band(x,y,w,h){
     for(let [tone,f] of [['#715038',0],['#c98240',.093],['#f6d492',.246],['#e1dbc9',.32],['#b17339',.656],['#79422f',.792]]){
       fill(tone,x,y+h*f,w,h*(1-f))
     }
     for(let i=0;i<w-15;i+=27){
       fill('#884f35',x+i+5,y+.392*h,14,h*.209)
       fill('#edaa58',x+i+10,y+.392*h,5,h*.207)
     }
   }
   function tesserae(x,y,w,h,d){
     c.save()
     for(let i=0;i<w;i+=d)for(let j=0;j<h;j+=d){
       const tone=r()
       fill(tone<.5?'#2f160f':'#fff6d8',x+i,y+j,min(d,w-i),min(d,h-j))
     }
     c.restore()
   }
   // Amber and navy tilework. Draw inlaid joints and a few dark chips
   // through the lettering so close views show a fired surface.
   function grout(x,y,w,h,d){
     c.save()
     c.globalAlpha=.06;tesserae(x,y,w,h,d)
     c.globalAlpha=.29
     for(let i=d;i<w;i+=d)fill('#130b03',x+i-.4,y,.85,h)
     for(let i=d;i<h;i+=d)fill('#130b03',x,y+i-.4,w,.85)
     for(let i=0;i<137;i++)fill(r()<.5?'#312823':'#efd597',x+r()*(w-5),y+r()*(h-4),1+r()*3,1+r()*2)
     c.restore()
   }
   fill(ink,0,0,W,K)
   const phase=k.phases||((...tasks)=>tasks.forEach(fn=>fn()))
   phase(()=>{
     panel('mosaic',0,0,664,166,'#94502b')
     for(let [i,shade] of [[6,'#ddb164'],[11,'#674c28'],[15,'#eedc98'],[21,'#345363'],[27,'#dfc47c'],[32,'#193d4a']])fill(shade,i,i,664-i*2,166-i*2)
     text('B O W E R Y',332,119,539,98,'#f5ebce','bold ','Georgia','center')
     for(const u of [18,645]){
       disc(u,82,13,'#722616');disc(u,82,8,'#ffe696');disc(u,82,4,'#244559')
     }
     grout(0,0,664,166,5.3)
     panel('B',672,0,164,164,'#8d4329')
     for(let [i,shade] of [[6,'#f7d27d'],[15,'#5b5851'],[21,'#f7e8a1'],[28,'#244754']])fill(shade,672+i,i,164-2*i,164-2*i)
     text('B',754,119,98,102,'#f5edcd','bold ','Georgia','center')
     grout(672,0,164,164,6)
   },()=>{
     // Olive meander in biscuit and iron-red borders, still visible
     // above the later gates and the shuttered newsstand.
     panel('scroll',846,0,432,79,'#422f22')
     for(const [top,h,color] of [[3,71,'#bf7352'],[6,65,'#372518'],[9,58,'#bf9758'],[67,5,'#d1ab6f'],[74,3,'#67432c']])fill(color,846,top,432,h)
     for(let j=0;j<6;j++){
       const x=846+72*j
       for(const [a,b,w,h] of [[0,14,56,8],[49,16,8,29],[25,39,31,8],[25,28,8,16],[26,28,14,7],[10,29,8,33],[11,54,63,8],[65,14,7,42],[64,14,8,8]])fill('#26332d',x+a,b,min(w,72-a),h)
     }
     grout(846,0,432,79,6)
     panel('admissions',846,85,432,79,'#c8c3ab')
     text('N E W S S T A N D',1062,141,388,46,'#462e20','bold ','Georgia','center')
     band(846,85,432,11);band(846,153,432,11)
     grout(846,85,432,79,6)
     panel('number',1288,0,240,163,'#131817')
     fill(milk,1294,8,228,4)
     text('Bowery',1303,65,199,52)
     route(1336,112,64,'J');route(1412,112,64,'Z')
     text('↑',1476,138,36,66)
     panels.column=[1294,7,226,68]
     panel('street',0,175,507,157,ink)
     fill(milk,10,187,487,4)
     text('Bowery Station',18,247,470,54)
     route(50,286,61,'J');route(124,286,61,'Z')
     text('Downtown &',174,278,307,25)
     text('Brooklyn',174,309,307,25)
     panel('name',515,175,503,73,ink);fill(milk,518,180,496,2)
     text('Bowery',524,235,420,61)
     panel('exit',1025,175,503,73,ink)
     text('Exit',1039,228,87,52,'#ff4936');text('Bowery & Delancey St',1144,223,329,33)
     text('↑',1485,231,37,57)
     for(const [i,label] of [[0,'Brooklyn & Queens'],[1,'Downtown']]){
       const x=515+510*i
       panel(i?'broad':'jamaica',x,257,503,75,ink)
       route(x+41,294,62,'J');route(x+111,294,62,'Z')
       text(label,x+158,288,327,29)
       text(i?'Broad St':'Jamaica Center',x+158,320,327,30)
     }
     for(const [j,name,title] of [[0,'turn','J Z trains  →'],[1,'down','↓  All trains'],[2,'left','←  Exit'],[3,'guide','Trains'],[4,'no','No entry'],[5,'back','Trains  →']]){
       const x=j*256
       panel(name,x,340,248,64,ink)
       if(j===0){
         route(x+34,372,48,'J');route(x+91,372,48,'Z')
         text('Trains →',x+126,385,114,32)
       }else if(j===3){
          route(x+29,372,36,'J');route(x+84,372,36,'Z')
          text('↓',x+117,386,38,44)
          panels.guide=[x+1,349,159,46]
          panels.litter=[x+164,342,82,60]
          text('Litter',x+205,366,72,17,milk,'bold ','Arial','center')
          text('Stops Here',x+205,386,78,16,milk,'bold ','Arial','center')
       }else text(title,x+124,386,223,42,j>=2&&j<5?'#ff493a':milk,'bold ','Arial','center')
     }
     for(const [j,label] of ['Jamaica Center','Broad St','Approaching','Now boarding','Stand clear','Next train'].entries()){
       const x=j*256
       panel('led'+j,x,412,248,58,'#080d0b')
       text(label,x+124,453,232,35,j===3?'#a5ed9a':'#ffe7a3','bold ','Arial','center')
     }
   },()=>{
     // Original local event cards, service diagram and opening hours.
     panel('night',0,480,280,430,'#16252d')
     for(let j=0;j<14;j++)line(11+18*j,801,70+13*j,528,2,'#536065')
     for(const [i,size] of [121,76,48,24].entries())disc(139,673,size,['#d65a31','#f3c359','#151f2b','#db542c'][i])
     text('THE BOWERY',16,529,247,41,'#fff1ce')
     text('MEETS',16,566,110,23,'#fff1ce')
     text('JAZZ',16,818,247,100,'#fff1ce','900 ')
     text('ON DELANCEY',18,857,240,29,sun)
     text('TUESDAYS   /   8PM',17,889,240,19)
     panel('print',288,480,280,430,'#f3d392')
     fill('#2d4d47',301,493,254,392)
     for(let i=0;i<7;i++){
       fill('#e5b86f',311+34*i,551+13*i,27,221-13*i)
       for(let j=0;j<6;j++)fill('#2d4d47',318+34*i,558+13*i+26*j,12,11)
     }
     text('EAST SIDE',310,532,223,35,'#f7e2b7')
     text('PRINT',311,805,235,81,'#ec774d','900 ')
     text('WORKS',311,866,235,64,'#ec774d','900 ')
     text('L O W E R   E A S T   S I D E',303,904,244,15,ink)
     panel('route',576,480,280,430,'#f8f5e9')
     fill(ink,580,484,272,66);route(615,518,49,'J');route(676,518,49,'Z')
     text('Nassau St',717,528,128,23)
     const stops=['Broad St','Fulton St','Chambers St','Canal St','Bowery','Delancey–Essex','Marcy Av']
     fill(bmt,618,571,11,288)
     for(let j=0;j<stops.length;j++){
        const y=857-47*j
        if(j===4)fill('#f7cf4c',605,y-19,233,38)
        disc(624,y,10,ink);disc(624,y,6,'#fffdfa')
        text(stops[j],646,y+7,182,21,ink)
     }
     text('To Jamaica Center  ↑',595,573,243,19,bmt)
     text('↓  Downtown',595,894,239,20,bmt)
     panel('hours',864,480,280,430,ink)
     fill('#e7e9e2',873,491,262,409)
     text('Bowery',886,531,232,36,ink)
     text('Service notice',886,568,231,24,'#a2462b')
     for(let i=0;i<3;i++){
        route(908,607+i*96,44,i===1?'Z':'J')
        text(['All times','Rush hours','Late nights'][i],941,614+i*96,179,20,ink)
        for(let j=0;j<4;j++)fill(j===3?'#85807b':'#555251',887,639+i*96+8*j,j===3?128:220-r()*34,3.4)
     }
     panel('screen',1152,480,185,132,'#091720')
     fill('#1c5062',1159,488,171,113)
     text('TAP',1246,532,144,43,milk,'bold ','Arial','center')
     text('Tap here',1246,571,139,24,milk,'bold ','Arial','center')
     panel('ticket',1345,480,183,284,blue)
     fill(sun,1352,487,169,46);text('Tickets',1361,518,152,32,ink)
     fill('#78b6c1',1360,545,154,107)
     text('Select fare',1368,580,133,22,ink)
     for(let i=0;i<3;i++)fill('#ecf4ee',1370,588+18*i,135,12)
     fill('#ddd0aa',1354,662,167,34);fill('#0c161a',1362,673,151,11)
     for(let i=0;i<3;i++)for(let j=0;j<4;j++)fill('#cdd0c2',1363+j*18,709+i*14,15,10)
     panel('danger',1152,620,185,102,milk)
     fill('#a11c17',1157,625,175,34)
     text('DANGER',1165,652,160,29)
     text('Do not enter',1167,685,162,22,ink)
     text('or cross tracks',1167,712,161,21,ink)
     panel('panic',1152,726,185,38,'#b0251c')
     text('EMERGENCY EXIT',1159,753,171,23)
     panel('help',1152,772,183,135,'#e0e4e4')
     text('Help Point',1164,807,157,28,blue)
     disc(1188,842,15,'#af3430');disc(1188,886,15,'#285ca0')
     text('Emergency',1210,848,115,19,ink)
     text('Information',1210,891,115,18,ink)
     panel('cash',1345,772,183,84,'#efdfc8')
     text('TOKENS',1436,810,159,34,'#60371c','bold ','Georgia','center')
     text('CHANGE',1436,842,159,31,'#60371c','bold ','Georgia','center')
     panel('staff',1345,861,183,46,'#222925')
     text('Employees only',1352,891,169,24)
     for(const [i,key,title] of [[0,'clear','Stand clear of the platform edge'],[1,'district','Bowery and Delancey Street'],[2,'tap','Tap  /  Swipe'],[3,'closed','No trains  •  No entry']]){
       const x=i*384
       panel(key,x,918,377,96,i===0||i===2?sun:ink)
       text(title,x+187,978,355,38,i===0||i===2?ink:milk,'bold ','Arial','center')
     }
     k.raster?.(c)
   })
 },true)
}

const matte=1,steel=2,tile=3,floor=4,warning=5,cast=6,fluor=7,tread=8,glow=9,voids=10,escalator=11
const lip=12,panelSteel=13,cover=14,plinth=15,paintedPost=16
const paint={
 charcoal:0x343b39,soot:0x242724,back:0x171919,felt:0x090b0b,slate:0x596066,
 bronze:0x977552,oak:0x835638,cedar:0x63452c,brass:0xc09b6b,
 brassLight:0xd7b379,cream:0xd9d2be,ivory:0xe3e1d0,chalk:0xf6f7ea,
 pale:0xcfcfbd,husk:0xb09a82,marble:0xbab1a0,stone:0x857f78,white:0xe8eced,
 seal:0x252c30,chrome:0xb5bcbf,silver:0x878e91,metal:0x5a6162,sepia:0x756657,
 flame:0xffbf19,red:0xd12c23,navy:0x283c4d,green:0x224839,bottle:0x163d31,
 tube:0xf9fff9,creamTube:0xffecd1,ice:0xd7e8fb
}
// A single station material. Negative U selects a surface finish and the
// visible fixtures share one painted map. Clearances and lights use the
// same axes as the handrails and doors, even after kit local rebasing.
const common=`
varying vec3 byPos;
varying vec3 byNormal;
uniform mat3 byFrame;
uniform vec3 byOrigin;
uniform float byClock;
`
const functionsGL=`
uniform vec4 byTrain;
float byHash(vec2 q){
  vec3 a=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float byCloud(vec2 q){
  vec2 u=fract(q),a=floor(q);
  u=u*u*(3.-2.*u);
  return mix(mix(byHash(a),byHash(a+vec2(1.,0.)),u.x),mix(byHash(a+vec2(0.,1.)),byHash(a+1.),u.x),u.y);
}
float byJoint(vec2 grid,float w){
  vec2 aa=clamp(fwidth(grid)*.53,.003,.48);
  vec2 d=.5-abs(fract(grid)-.5);
  vec2 seam=(1.-smoothstep(vec2(w)-aa,vec2(w)+aa,d))*(1.-smoothstep(.16,.42,aa));
  return max(seam.x,seam.y);
}`
const sampleGL=`
  vec2 pixel=vMapUv;
  float boardLED=step(1.5,pixel.x);
  float kind=floor(max(.0,-pixel.x)+.5);
  if(boardLED>.5){
    float east=1.-step(3.5,pixel.x);
    float u=pixel.x-mix(4.,2.,east);
    float target=2.*east-1.;
    float inside=step(.75,target*byTrain.x);
    float t=byTrain.w;
    float code=1.-east;
    if(inside>.5&&t>5.&&t<53.){
      code=t<23.?2.:(byTrain.z>.69&&t<46.?3.:4.);
    }
    pixel=vec2((code*256.+1.+u*246.)/1536.,1.-(469.-56.*pixel.y)/1024.);
  }
  if(kind<.5)diffuseColor*=texture2D(map,pixel);
`
const lightGL=`
 #include <color_fragment>
 vec3 p=byPos,n=normalize(byNormal);
 vec3 eye=byFrame*(cameraPosition-byOrigin),v=normalize(eye-p);
 float h=p.y+11.80,a=abs(p.z),u=abs(p.x);
 float bay=mod(p.x+2.29,4.58)-2.29;
 float away=smoothstep(72.5,84.5,u);
 vec2 q=abs(n.y)>.57?p.xz:abs(n.z)>.57?p.xy:p.zy;
 float grain=mix(byHash(floor(q*311.)),.5,smoothstep(.0025,.009,length(fwidth(q))));
 float stain=byCloud(q*1.23)*.74+byCloud(q*4.86)*.26;
 float gloss=.018,glare=.0;
 float glancing=pow(1.-clamp(abs(dot(v,n)),.0,1.),3.);
 if(kind>2.5&&kind<3.5){
   // Aged 6 × 3 inch glazed ceramics. Small black marks occur in the
   // tile itself, with bigger changes around replaced rows and damp seams.
   vec2 module=q*vec2(6.56,13.12);
   module.x+=.5*mod(floor(module.y),2.);
   vec2 brick=floor(module),at=fract(module);
   float t=byHash(brick);
   float joint=byJoint(module,.021);
   float foot=min(abs(h),abs(p.y+3.38));
   float trace=byCloud(q*vec2(11.4,.94)+vec2(.55*stain+7.2,5.13));
   float wash=1.-.276*smoothstep(.53,.89,trace)*(.49+.51*stain);
   float bank=byHash(floor((q+.1)*vec2(.84,1.58)));
   wash*=mix(.68,1.,smoothstep(.02,.82,foot));
   wash*=1.-.25*smoothstep(.92,1.,bank)*(.85+.15*trace);
   vec2 pit=(at-.5)-vec2(fract(t*411.1)-.5,fract(t*263.)-.5)*.71;
   float chip=1.-smoothstep(.024,.064,length(pit*vec2(1.48,1.)));
   chip*=step(.926,t)*(1.-smoothstep(.043,.227,fwidth(module.x)));
   vec3 warmer=mix(vec3(1.),vec3(1.,.926,.79),.49*(1.-t)+.38*step(.91,trace));
   diffuseColor.rgb*=warmer*wash*(.835+.176*t+.058*grain)*(1.-.62*joint)*(1.-.84*chip);
   gloss=.246-.21*joint;
 }else if(kind>3.5&&kind<4.5){
   // Foot traffic polishes the middle of each panel. Let warm mineral
   // dust collect at the joints, interrupted by fine aggregate and wear.
   vec2 slab=(q+vec2(.316,.113))/vec2(1.145,.919);
   float joint=byJoint(slab,.0043);
   vec2 edge=.5-abs(fract(slab)-.5);
   float dist=min(edge.x*1.145,edge.y*.919);
   float batch=byHash(floor(slab));
   vec2 skew=vec2(.825*q.x-.565*q.y,.565*q.x+.825*q.y);
   float drift=byCloud(skew*vec2(1.97,5.14)+stain*vec2(1.36,-.73));
   float grit=byCloud(skew.yx*vec2(25.5,19.1)+vec2(drift,stain)*1.41);
   float pixelWidth=max(fwidth(q.x),fwidth(q.y));
   float aggregate=mix(byHash(floor(113.73*skew)),.50,smoothstep(.004,.024,pixelWidth));
   float lip=1.-smoothstep(.003,.027+.029*grit,dist);
   float fringe=1.-smoothstep(.004,.113+.079*drift,dist);
   float salt=.46*drift+.31*grit+.23*aggregate;
   float pooled=smoothstep(.27,.78,.66*stain+.34*drift+.159*(grit-.5));
   float lane=smoothstep(.12,.65,abs(a-1.56));
   float tone=.659+.189*stain+.137*batch-.062*lane;
   tone*=1.-.069*pooled-.351*joint-(.205*fringe+.138*lip)*salt;
   tone*=1.+(.156+.166*fringe)*(aggregate-.50)+.119*(grit-.54);
   diffuseColor.rgb*=tone*mix(vec3(1.),vec3(.89,.872,.843),fringe*salt);
   gloss=(.043+.106*pooled)*(1.-.72*joint);
 }else if(kind>4.5&&kind<5.5){
   vec2 mat=p.xz*vec2(16.4,16.4);
   vec2 dome=fract(mat)-.5;
   float radius=length(dome),fade=1.-smoothstep(.14,.67,fwidth(mat.x));
   float spot=(1.-smoothstep(.19,.29,radius))*fade*abs(n.y);
   float join=byJoint(vec2(p.x/.61,p.z*1.635),.009);
   diffuseColor.rgb*=(.87+.14*stain-.31*join+.11*grain-.13*spot);
   glare=spot*(.17-.49*dome.y);
   gloss=.079;
 }else if(kind>7.5&&kind<8.5||kind>10.5&&kind<12.5){
   bool escalator=kind>10.5;
   float dir=escalator?p.z:(abs(n.y)>.56?p.x:p.y);
   float ridges=fract(dir*(escalator?95.:83.));
   float visible=1.-smoothstep(.004,.018,fwidth(dir));
   diffuseColor.rgb*=(.717+.19*grain+.12*stain-.35*step(.61,ridges)*visible);
   float outer=abs(p.z-(escalator?.71:-.578));
   float shoe=1.-smoothstep(.12,.5,outer);
   float shade=mix(.54,1.,abs(n.y));
   if(p.z<-10.)shoe=1.-smoothstep(.12,1.01,abs(p.z+12.07));
   diffuseColor.rgb*=shade*(.86+.25*shoe-.13*smoothstep(.83,.95,stain));
   gloss=escalator?.061:.12;
 }else if(kind>12.5&&kind<13.5){
   // Separate folded steel skirting from the cladding above it.
   float height=p.y+11.8-(p.x-20.20)*(8.42/16.66);
   float panel=abs(fract((p.x-20.2)/1.5145+.07)-.5);
   float split=1.-smoothstep(.002,.009,panel);
   float ledge=1.-smoothstep(.013,.035,abs(height-.194));
   float screws=length(vec2(panel*1.5145-.074,abs(height-.489)-.174));
   float bolt=1.-smoothstep(.008,.016,screws);
   diffuseColor.rgb*=(.57+.24*stain+.24*grain)*(1.-.71*split-.247*bolt);
   diffuseColor.rgb*=mix(.34,1.,smoothstep(.152,.173,height));
   gloss=.72*(1.-.47*split);
   glare=.184*ledge;
 }else if(kind>13.5&&kind<14.5){
   float groove=1.-smoothstep(.13,.36,fwidth(p.z)*127.);
   diffuseColor.rgb*=(.63+.21*grain+.17*stain-.234*groove*step(.52,fract(p.z*127.)));
   gloss=.221;
 }else if(kind>14.5&&kind<15.5){
   float wave=sin(17.*q.x+37.*q.y+13.*stain);
   float veins=1.-smoothstep(.02,.21,abs(wave));
   float split=byJoint(vec2(q.x*.907,.37),.004);
   diffuseColor.rgb*=mix(vec3(.379,.356,.322),vec3(1.21,1.09,1.04),stain);
   diffuseColor.rgb*=(1.-.17*veins-.44*split)*(.615+.23*grain+.24*stain);
   gloss=.132;
 }else if(kind>15.5){
   float bolt=length(vec2(abs(abs(p.z)-1.071)-.098,mod(h+.086,.172)-.086));
   float lip=1.-smoothstep(.009,.026,bolt);
   float worn=smoothstep(.631,.84,stain+.079*grain);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.63+.39*stain+.15*grain),vec3(.221,.205,.174),worn*(1.-smoothstep(.08,.94,h)));
   float head=step(.65,abs(n.x))*lip*smoothstep(.65,.71,h);
   diffuseColor.rgb*=1.-head*.474;
   glare+=.028*head;
   gloss=.094;
 }else if(kind>1.5&&kind<2.5){
   gloss=.811;
   diffuseColor.rgb*=.55+.16*grain+.31*stain;
 }else if(kind>5.5&&kind<6.5){
   diffuseColor.rgb*=.71+.31*stain+.09*grain;
   gloss=.087;
 }
 // BMT platform lighting. Two rows of cold fluorescent tubes with an
 // occasional warmer replacement. No additional scene lights or passes.
 float station=1.-smoothstep(4.45,6.93,h);
 float signZ=p.z<0.?-1.:1.;
 vec3 source=vec3(-bay*.38,3.05-h,1.79*signZ-p.z);
 float front=max(.0,dot(n,normalize(source)));
 float fill=.205+.88*(.47+.53*front)/(.85+.089*dot(source,source));
 float aging=byHash(vec2(floor((p.x+2.29)/4.58),signZ));
 float foot=1.-smoothstep(.04,.45,abs(h));
 float ao=1.-.38*foot*(1.-smoothstep(.13,.66,max(abs(a-1.071),abs(bay))));
 float sill=1.-smoothstep(.02,.31,abs(a-2.09));
 ao*=1.-.27*foot*sill*(1.-smoothstep(.74,1.10,abs(bay)));
 float landingX=abs(p.x-28.53);
 ao*=1.-.29*foot*(1.-smoothstep(8.3,8.91,landingX))*(1.-smoothstep(1.3,1.94,a));
 float well=1.-.34*smoothstep(2.79,5.7,a);
 float trainX=(byTrain.y+73.28)*byTrain.x;
 vec2 dv=vec2(p.x-trainX,p.z-4.407*byTrain.x);
 float head=abs(byTrain.x)*step(0.,dv.x*byTrain.x)*exp(-.092*dot(dv,dv));
 vec3 lamps=mix(vec3(.975,1.015,1.052),vec3(1.099,1.014,.879),smoothstep(.65,.93,aging));
 vec3 track=(lamps*fill*well+.28*head)*ao*(1.-.99*away);
 // Fare mezzanine and lower stair. Soften where daylight reaches the
 // head of the street flight; keep the underside of the street dark.
 vec2 cell=mod(p.xz+vec2(1.42,1.60),vec2(2.84,3.2))-vec2(1.42,1.60);
 float lamp=.325+.47/(1.+.55*dot(cell,cell));
 float upper=p.z<-9.8?1.:0.;
 float outdoor=smoothstep(-1.68,.75,p.y)*upper;
 float corridor=.134+.157*n.y+.814*lamp;
 float topFloor=1.-smoothstep(.04,.66,abs(p.y+3.38));
 float perimeter=min(min(abs(p.x-40.68),abs(p.x-47.58)),min(abs(p.z+14.58),abs(p.z-2.27)));
 float nearWall=1.-smoothstep(.01,.46,perimeter);
 float stairShade=(1.-smoothstep(.00,.32,abs(abs(p.z+12.07)-1.02)))*upper;
 corridor*=(1.-.24*stairShade)*(1.-.26*nearWall*topFloor);
 float ceiling=1.-smoothstep(.02,.69,abs(p.y+.36));
 float gallery=step(36.79,p.x)*step(p.x,47.67);
 float wellWall=1.-smoothstep(.004,.72,abs(a-1.269));
 float passageWall=1.-smoothstep(.006,.59,abs(a-2.238));
 float wellX=1.-smoothstep(8.07,8.42,landingX);
 float cheek=1.-smoothstep(.025,.48,abs(p.x-20.2));
 // Contact under the beam, against the gate, and at the rust-stained
 // feet of each column. Preserve the opening across the clean centre.
 float gate=1.-smoothstep(.69,1.19,abs(p.z+6.56));
 float spikes=1.-smoothstep(.194,.55,abs(mod(p.x-43.5+.007,1.69)-.845));
 float inset=1.-smoothstep(.006,.36,abs(p.x-36.86));
 float edge=gallery*max(.79*passageWall,inset*smoothstep(1.12,1.54,a));
 float weather=.5+.5*stain;
 float facets=1.-smoothstep(.0,.62,abs(n.y));
 float low=1.-smoothstep(.22,1.36,abs(p.y+3.38));
 corridor*=1.-.29*edge*low*weather-.316*gate*spikes*topFloor;
 corridor*=1.-.34*ceiling*(.58+.42*facets);
 corridor*=1.-.27*gallery*topFloor*step(2.14,a)*weather;
 corridor*=1.-.21*wellX*wellWall-.2*wellX*cheek;
 float lampDistance=p.x-22.84;
 float gap=abs(mod(lampDistance+2.985,5.97)-2.985);
 corridor*=mix(1.,.67+.34*exp(-.49*gap*gap),wellX*(1.-step(1.36,a)));
 vec3 lobby=mix(vec3(1.023,.975,.91)*corridor,vec3(.984,1.049,1.09),outdoor);
 vec3 light=mix(lobby,track,station);
 vec3 reflected=reflect(-v,n);
 vec3 hit=p+reflected*(mix(-.52,-8.75,station)-p.y)/max(.054,reflected.y);
 float streak=1.-smoothstep(.04,.42,abs(abs(hit.z)-1.79));
 streak*=1.-smoothstep(1.63,2.22,abs(mod(hit.x+2.29,4.58)-2.29));
 float strip=1.-smoothstep(.048,.35,abs(mod(hit.x+1.42,2.84)-1.42));
 float longitudinal=1.-smoothstep(.035,.38,abs(hit.z-.10));
 float spec=mix(mix(strip,max(.49*strip,longitudinal),wellX),streak,station)*smoothstep(.0,.5,reflected.y);
 float chrome=pow(abs(sin(reflected.z*4.1+reflected.y*2.7+5.25*n.x)),11.);
 glare+=gloss*(spec*(.19+.53*glancing)+.155*glancing+.248*chrome);
 vec3 lit=diffuseColor.rgb*light+vec3(glare)*(.86+.14*light)*(1.-away);
 if(kind>6.5&&kind<7.5)lit=diffuseColor.rgb*mix(2.36,3.24,aging)*(1.-away);
 if(kind>8.5&&kind<9.5)lit=1.81*diffuseColor.rgb;
 if(kind>9.5&&kind<10.5)lit=vec3(.0015);
 if(boardLED>.5)lit=diffuseColor.rgb*2.12;
 diffuseColor.rgb=lit;
`
function materials(k,b){
 let data=pages.get(k)
 if(data)return data
 const {T}=k,panels={}
 const map=artwork(k,panels)
 const m=new T.MeshBasicMaterial({map,vertexColors:true,fog:false})
 m.name='Bowery · mezzanine and island'
 m.userData.localOrigin=true;m.userData.noShadow=true
 const origin=new T.Vector3(b.x,k.height(b.x,b.z),b.z)
 const frame=new T.Matrix3().set(cos(b.ry),0,-sin(b.ry),0,1,0,sin(b.ry),0,cos(b.ry))
 m.customProgramCacheKey=()=>'bowery-30'
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{byOrigin:{value:origin},byFrame:{value:frame},byClock:k.time||{value:0},
     byTrain:k.subTrain?.here('bowery')||{value:new T.Vector4(0,0,0,0)}})
   s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     byPos=byFrame*((modelMatrix*vec4(position,1.)).xyz-byOrigin);
     byNormal=byFrame*normal;
     // One extra pitch at the two combs lets the first and last boxes
     // share a slot. Clip each vertex to the run rather than teleporting
     // a whole step around a corner. Yellow nosings move with the metal.
     if(uv.x< -10.5&&uv.x> -12.5){
        const float pitch=.34;
        float j=floor((byPos.x-20.20-uv.y)/pitch+.5);
        float offset=fract(byClock*(${belt.toFixed(9)}/pitch))-.5;
        float slide=clamp((j+offset)*pitch+uv.y,.0,16.66)+20.20-byPos.x;
        float up=(clamp(j+offset,.0,49.)-j)*(8.42/49.);
        vec3 motion=vec3(slide,up,0.);
        transformed+=motion*byFrame;
        byPos+=motion;
     }
   `)
   s.fragmentShader=common+functionsGL+'\n'+s.fragmentShader
     .replace('#include <map_fragment>',sampleGL)
     .replace('#include <color_fragment>',lightGL)
 }
 data={m,panels}
 if(k.isStaging?.()){
   k.onStageCancel(()=>{if(!pages.has(k)){m.dispose();map.dispose()}})
   k.phases(()=>pages.set(k,data))
 }else pages.set(k,data)
 return data
}

function build(k,b,lod=0){
 if(lod>1)return
 if(lod===0)k.subTrain?.warm()
 const {T,group}=k,{m,panels}=materials(k,b),near=lod===0
 const {charcoal,soot,back,felt,slate,bronze,oak,cedar,brass,brassLight,cream,ivory,chalk,pale,husk,marble,stone,white,seal,chrome,silver,metal,sepia,flame,red,navy,green,bottle,tube,creamTube,ice}=paint
 const oxblood=0x823332,redTrim=0x662422,warmGrey=0x948477,iron=0x363632
 const templates=new Map(),ma=new T.Matrix4(),size=new T.Vector3(),pt=new T.Vector3()
 const rotation=new T.Quaternion(),eul=new T.Euler(),up=new T.Vector3(0,1,0)
 const phase=k.phases||((...tasks)=>tasks.forEach(fn=>fn()))
 const color=new T.Color()
 function shape(kind,c,finish){
   const key=kind+'/'+c+'/'+finish
   let g=templates.get(key)
   if(g)return g
   g=kind===0?new T.BoxGeometry():kind===1?new T.PlaneGeometry():
     kind===2?new T.SphereGeometry(1,10,7):new T.CylinderGeometry(1,1,1,kind)
   const uv=g.attributes.uv,count=uv.count,colors=new Float32Array(count*3)
   color.set(c)
   if(typeof finish==='string'){
     const led=finish==='toJ'||finish==='toB'
     const panel=panels[finish]
     if(!panel&&!led)throw Error('Bowery sign: '+finish)
     for(let i=0;i<count;i++){
       if(led)uv.setX(i,uv.getX(i)+(finish==='toJ'?2:4))
       else uv.setXY(i,(panel[0]+uv.getX(i)*panel[2])/W,1-(panel[1]+(1-uv.getY(i))*panel[3])/K)
     }
   }else if(finish===escalator||finish===lip){
     // Store each vertex's longitudinal offset from its step centre.
     for(let i=0;i<count;i++){
       const v=g.attributes.position.getX(i)
       uv.setXY(i,-finish,finish===lip?v*.034-.15:v*stepPitch)
     }
   }else for(let i=0;i<count;i++)uv.setXY(i,-finish,0)
   for(let i=0;i<count;i++)color.toArray(colors,i*3)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   templates.set(key,g)
   return g
 }
 function B(x,y,z,w,h,d,c,f=matte,ry=0,rz=0,rx=0){
   const g=shape(0,c,f)
   if(rz||rx)ma.makeRotationFromEuler(eul.set(rx,ry,rz,'YXZ'))
   else ma.makeRotationY(ry)
   k.add(g,m,ma.scale(size.set(w,h,d)).setPosition(x,y,z))
 }
 function sign(id,x,y,z,w,h,a=0){
   k.add(shape(1,0xffffff,id),m,ma.makeRotationY(a).scale(size.set(w,h,1)).setPosition(x,y,z))
 }
 function orb(x,y,z,r,c,f=matte){
   k.add(shape(2,c,f),m,ma.makeScale(r,r,r).setPosition(x,y,z))
 }
 function R(x,y,z,X,Y,Z,r,c,f=steel,n=6){
   const len=pt.set(X-x,Y-y,Z-z).length()
   if(len<.001)return
   rotation.setFromUnitVectors(up,pt.normalize())
   k.add(shape(n,c,f),m,ma.compose(pt.set((x+X)/2,(y+Y)/2,(z+Z)/2),rotation,size.set(r,len,r)))
 }
 function deck(x,X,z,Z,y,d,c,f=floor){
   B((x+X)/2,y-d*.5,(z+Z)/2,X-x,d,Z-z,c,f)
 }
 function hanger(id,other,x,y,z,a,w,h,ceiling){
   group(x,y,z,a,()=>{
     B(0,0,0,w+.045,h+.045,.094,seal)
     B(0,.5*h+.025,0,w+.052,.017,.103,slate,steel)
     sign(id,0,0,.049,w,h)
     if(other)sign(other,0,0,-.049,w,h,PI)
     for(const s of both)B(s*w*.388,(ceiling-y)/2,0,.022,ceiling-y,.024,metal)
   })
 }
 function light(x,y,z,w,c=white,a=0){
   group(x,y,z,a,()=>{
     B(0,.049,0,w,.115,.22,slate,cast)
     B(0,.009,0,w-.029,.054,.232,silver,steel)
     for(const s of both){
       B(0,-.038,s*.051,w-.07,.046,.063,c,fluor)
       B(s*(w*.5-.024),-.029,0,.049,.061,.213,cream,cast)
     }
   })
 }
 function rails(a,b,y,Y,z,r=.028,c=chrome,f=steel){
   R(a,y,z,b,Y,z,r,c,f,8)
 }
 function poster(id,x,y,z,a,w=.959,h=1.54){
   group(x,y,z,a,()=>{
     B(0,0,0,w+.101,h+.102,.079,soot)
     B(0,0,.034,w+.081,h+.078,.032,silver,steel)
     B(0,0,.046,w+.058,h+.058,.023,seal)
     sign(id,0,0,.06,w,h)
   })
 }

 function headhouse(){
   const t=grade(G,V)
   // The open ends face Bowery, on the north side of Delancey. Match
   // the street slope at each cast-iron post rather than a level plinth.
   const u=G+.135
   for(const s of both){
      const v=V+s*1.093
      const base=x=>grade(x,v)
      for(const x of [u,G+2.24,G+4.42,H+.009]){
         const y=base(x),main=x===u
         B(x,y+.588,v,.103,1.25,.104,bottle,cast)
         B(x,y+.102,v,.181,.258,.168,green,cast)
         B(x,y+.226,v,.141,.061,.149,bottle,cast)
         B(x,y+1.136,v,.137,.049,.137,bottle,cast)
         if(main){
            R(x,y+1.07,v,x,y+2.838,v,.062,bottle,cast,10)
            R(x,y+1.16,v,x,y+1.756,v,.093,green,cast,10)
            for(const top of [1.697,1.798,1.932,2.651,2.757])
              R(x,y+top,v,x,y+top+.041,v,.111,bottle,cast,10)
            R(x,y+2.78,v,x,y+2.837,v,.174,green,cast,12)
            orb(x,y+2.997,v,.193,0xe3efda,glow)
            R(x,y+2.89,v,x,y+3.016,v,.188,0x01885a,matte,16)
            R(x,y+2.992,v,x,y+3.022,v,.204,bottle,cast,16)
         }else orb(x,y+1.222,v,.076,bottle,cast)
      }
      for(const [y,d] of [[.136,.057],[.829,.046],[1.064,.064]])rails(G,H,base(G)+y,base(H)+y,v,d/2,green,cast)
      const n=near?48:24
      for(let i=0;i<n;i++){
         const x=G+(i+.5)*(H-G)/n,y=base(x)
         B(x,y+.596,v,.026,.922,.028,bottle,cast)
         if(near)B(x,y+.875,v,.048,.033,.042,green,cast)
      }
      if(near)for(let i=0;i<9;i++){
         const x=G+.45+i*.704
         for(const b of both)B(x+b*.104,base(x)+.944,v,.225,.027,.027,green,cast,0,b*.79)
      }
      B((G+H)/2,base((G+H)/2)-.022,v,H-G+.145,.155,.208,stone,floor,0,.00737)
      B((G+H)/2,base((G+H)/2)+.066,v,H-G+.14,.049,.191,slate,steel,0,.00737)
   }
   for(const y of [.13,.84,1.067])B(H+.01,grade(H,V)+y,V,.061,.043,2.19,green,cast)
   for(let i=-7;i<=7;i++)B(H+.01,grade(H,V)+.598,V+i*.137,.026,.933,.026,bottle,cast)
   B(H+.068,grade(H,V)-.013,V,.187,.151,2.282,stone,floor)
   B(H+.07,grade(H,V)+.078,V,.183,.042,2.276,slate,steel)
   B(u,t+2.477,V,.132,.583,2.154,soot,cast)
   B(u,t+2.784,V,.182,.048,2.241,green,cast)
   B(u,t+2.163,V,.153,.06,2.185,bottle,cast)
   sign('street',u-.069,t+2.48,V,2.011,.559,-HALF)
   sign('district',u+.069,t+2.486,V,1.94,.492,HALF)
   B(u,t+2.125,V,.081,.033,1.774,creamTube,fluor)
   for(const s of both)B(u,t+1.985,V+s*.96,.108,.06,.41,green,cast,0,0,s*.746)
   // Stainless threshold overlaps the sliced street on the west only.
   B(G-.073,t-.02,V,.235,.055,2.035,slate,steel,0,0,.005)
   B(G-.012,t+.009,V,.06,.012,1.996,flame,warning,0,0,.005)
 }
 function descent(){
   const mid=(G+H)/2
   for(const s of both){
      const v=V+s*1.14
      B(mid,-1.523,v,H-G+.137,3.787,.159,ivory,tile)
      B(mid,-1.721,v-s*.077,H-G+.042,.123,.027,navy,cast)
      B(mid,.204,v-s*.083,H-G+.04,.076,.028,charcoal,cast)
      for(let i=0;i<5;i++)sign('scroll',G+.66+i*1.32,.045,v-s*.086,1.319,.217,s>0?PI:0)
      rails(G-.067,H+.305,upper(G)+.935,upper(H)+.935,V+s*.929,.035)
      rails(G-.033,H+.166,upper(G)+.592,upper(H)+.592,V+s*.929,.019)
      for(let j=0;j<=5;j++){
        const x=G+.045+1.303*j,y=upper(x)
        R(x,y-.097,V+s*.929,x,y+.941,V+s*.929,.023,chrome)
        R(x,y+.745,V+s*.935,x,y+.745,V+s*1.084,.021,silver)
      }
   }
   for(let i=0;i<22;i++){
     const x=G+.15+.30*i,y=upper(x)
     B(x,y-.139,V,.301,.278,2.165,stone,tread)
     B(x+.111,y-.023,V,.081,.052,2.124,i===0||i===21?flame:slate,cast)
     if(near){
       B(x+.114,y+.006,V,.017,.009,2.101,chrome,steel)
       B(x+.144,y-.047,V,.021,.021,2.096,silver,steel)
     }
   }
   if(!near){
      B(H+.068,M+1.68,V,.13,3.765,2.144,back,voids)
      return
   }
   B(H+.123,.02,V,.332,.714,2.29,marble,cast)
   B(H+.05,ROOF-.048,V,.317,.103,2.159,slate,steel)
   light(H+.224,ROOF-.229,V,1.682,creamTube,HALF)
 }

 // Metal inspection panels, mitred edges and inset lift sockets.
 function accessPlate(x,y,z,w,d){
   B(x,y+.002,z,w,.009,d,seal)
   B(x,y+.005,z,w-.034,.008,d-.035,0x73716a,cast)
   B(x,y+.009,z,.014,.004,d-.035,iron)
   for(const s of both)for(const t of both){
      const X=x+s*(w*.5-.099),Z=z+t*(d*.5-.045)
      B(X,y+.012,Z,.102,.006,.048,metal,steel)
      B(X,y+.016,Z,.059,.005,.014,seal)
   }
 }
 // A shuttered newsstand and an adjacent metal door occupy the tiled
 // wall, with their shallow reveal kept inside the old baseboard offset.
 function roomFittings(){
   group(38.351,M,2.268,PI,()=>{
     B(0,1.439,.018,2.176,1.684,.053,0x675747,cast)
     for(const s of both){
       B(s*.519,1.415,.047,.991,1.417,.048,0xbeb191,cast)
       B(s*.519,1.417,.073,.892,1.302,.022,0xb8a685,cast)
       for(const t of both)B(s*.988,1.403+t*.544,.097,.056,.144,.033,bronze,steel)
       B(s*.139,1.23,.098,.055,.136,.039,0x625846,cast)
       B(s*.137,1.227,.121,.037,.086,.012,iron)
     }
     for(let j=-1;j<=1;j++)B(j*1.047,1.532,.081,.061,1.485,.088,0xc8b897,tile)
     B(0,.767,.104,2.21,.104,.196,0x786853,cast)
     B(0,.811,.115,2.229,.034,.23,0xa79e85,steel)
     B(0,2.24,.071,2.276,.276,.109,0x755842,cast)
     sign('admissions',0,2.25,.131,2.217,.215)
     B(0,2.381,.112,2.332,.048,.211,metal,steel)
   })
   group(40.139,M,2.269,PI,()=>{
     B(0,1.164,.032,.979,2.326,.071,0x5c5044,cast)
     B(0,1.137,.071,.868,2.253,.022,0x3b3731)
     B(0,1.136,.085,.838,2.222,.018,0x867b69,cast)
     B(-.326,1.058,.108,.074,.189,.023,silver,steel)
     B(-.264,1.099,.144,.127,.033,.035,chrome,steel)
     sign('staff',0,2.266,.076,.539,.073)
     for(const y of [.219,1.021,2.015])B(.427,y,.102,.022,.15,.029,bronze,steel)
   })
   // Conduits, isolators and four different enamelled electrical cabinets.
   for(const [i,x,w,h,y] of [[0,37.447,.622,.724,1.439],[1,38.326,.533,.668,1.573],[2,39.422,.817,2.09,1.169],[3,40.215,.421,.565,1.739]]){
     const depth=i===2?.207:.147,tone=[0xbdb9a6,0xcdc3a8,0x817c71,0xaa9c83][i]
     group(x,M,-2.194,0,()=>{
       for(const s of both){
         const u=s*w*.282
         R(u,y+h*.5-.048,.063,u,2.924,.063,.023,0xaa9f86,cast)
         B(u,2.302,.072,.07,.027,.075,warmGrey,steel)
         if(i!==3)R(u,.047,.064,u,y,.064,.026,0x897965,cast)
       }
       B(0,y,.5*depth,w,h,depth,0x514a40,cast)
       B(0,y,depth-.007,w-.03,h-.026,.024,tone,cast)
       B(w*.372,y-.042,depth+.011,.022,.096,.023,metal,steel)
       for(const s of both)B(-w*.455,y+s*h*.362,depth+.009,.02,.079,.027,bronze,steel)
       B(-w*.203,y+h*.265,depth+.008,.169,.049,.009,0x453e34,cast)
       B(-w*.202,y+h*.269,depth+.014,.116,.008,.005,cream)
       if(i===2)for(let j=0;j<6;j++)B(0,y-h*.381+j*.028,depth+.01,.481,.013,.016,metal,steel)
     })
   }
   // Legacy black dome litter receptacle by the vending recess.
   group(47.026,M,-1.162,-1.57,()=>{
     R(0,.023,0,0,.794,0,.279,0x181817,cast,14)
     R(0,.019,0,0,.044,0,.291,iron,steel,14)
     R(0,.826,0,0,1.023,0,.168,felt,cast,12)
     for(const z of [-.174,.174])R(0,.793,z,0,1.059,z,.099,0x151616,cast,8)
     R(0,.791,0,0,.826,0,.286,0x20221f,cast,14)
     R(0,1.016,0,0,1.094,0,.281,0x191a19,cast,14)
     R(0,1.094,0,0,1.143,0,.247,0x1f201d,cast,14)
     sign('litter',0,.551,.281,.201,.157)
     B(0,.324,.275,.119,.107,.016,green,cast)
   })
 }

 function overhead(){
   // The stairs emerge between red-painted flanges with the last
   // several inches of the exposed corner painted safety yellow.
   for(const s of both){
     const z=s*1.598,x=TOP+.129
     B(x,M+1.493,z,.22,2.987,.097,oxblood,cast)
     B(x,M+.113,z,.245,.213,.146,s<0?flame:redTrim,cast)
     for(const t of both){
       B(x,M+1.485,z+t*.105,.271,2.979,.049,oxblood,cast)
       B(x,M+.113,z+t*.105,.297,.211,.056,s<0?flame:redTrim,cast)
       for(let j=0;j<5;j++)B(x+.145,M+.773+j*.298,z+t*.103,.022,.032,.032,redTrim,cast)
     }
     B(x,M+2.888,z,.364,.255,.406,redTrim,cast)
     B(x,M+2.753,z,.394,.029,.423,warmGrey,steel)
     const Z=s*1.216
     B(39.25,ROOF-.125,Z,4.814,.224,.141,0x776c56,cast)
     B(39.25,ROOF-.245,Z,4.858,.039,.211,0x988670,cast)
     for(let j=0;j<3;j++){
       const q=s*(1.49+.095*j),color=j===1?iron:0x857861
       R(TOP-.073,ROOF-.081,q,40.313,ROOF-.081,q,.024,color,cast)
       R(40.313,ROOF-.081,q,40.603,ROOF-.272,q,.024,color,cast)
       R(40.603,ROOF-.272,q,42.121,ROOF-.272,q,.024,color,cast)
     }
     B(41.831,ROOF-.249,s*1.588,.411,.229,.406,0x88795d,cast)
     for(const x of [37.481,39.575])B(x,ROOF-.117,s*1.586,.048,.028,.367,warmGrey,steel)
     B(38.292,ROOF-.146,s*1.943,2.245,.151,.165,warmGrey,cast)
     B(38.292,ROOF-.231,s*1.943,2.137,.026,.131,creamTube,fluor)
   }
   for(const x of [37.075,39.839,41.233]){
     B(x,ROOF-.062,0,.105,.123,2.558,0x7e715d,cast)
     for(const s of both)B(x,ROOF-.151,s*.89,.157,.105,.229,0x8d7f68,cast)
   }
   for(const x of [42.3,44.835])R(x,ROOF-.038,-14.5,x,ROOF-.038,2.218,.023,warmGrey,cast)
   for(let j=0;j<4;j++){
      const x=43.115+j*.079
      R(x,ROOF-.051,-4.112,x,ROOF-.051,-1.232,.024,0x8a795e,cast)
      R(x,ROOF-.051,-1.232,x,ROOF-.267,-.91,.024,0x8a795e,cast)
      R(x,ROOF-.267,-.91,x,ROOF-.267,1.311,.024,0x8a795e,cast)
   }
   B(43.246,ROOF-.284,1.256,.451,.186,.23,metal,cast)
   B(43.258,ROOF-.299,-.641,.448,.039,.061,warmGrey,steel)
 }

 // The high louvered door is intentional. Columbia's Bowery survey
 // shows the old hoist control room directly above the shop-side opening.
 function stairServices(){
   const base=P+3.625
   group(BOTTOM+.007,base,0,HALF,()=>{
     B(0,1.364,.013,2.501,2.758,.038,0xb2a792,cast)
     B(0,.107,.06,2.479,.215,.107,0x867965,cast)
     B(0,.012,.089,2.483,.055,.198,0x625c52,cast)
     B(0,2.765,.06,2.48,.189,.151,0x867963,cast)
     B(0,1.333,.048,1.078,2.209,.049,0x625748,cast)
     B(0,1.336,.076,.955,2.138,.024,0xbeb39f,cast)
     B(0,1.333,.092,.863,2.067,.012,iron,cast)
     B(0,1.337,.103,.844,2.027,.018,0xb9ac91,cast)
     B(0,.794,.114,.617,.776,.022,0x998d76,cast)
     B(0,.806,.127,.582,.737,.012,0xb8a88c,cast)
     B(0,1.804,.118,.631,.751,.041,0x514e41,cast)
     B(0,1.804,.141,.591,.71,.021,0x25241f,cast)
     for(let j=0;j<11;j++)B(0,1.474+j*.064,.172,.597,.034,.051,0x575445,cast,0,0,.309)
     for(const s of both){
       B(s*.471,1.33,.118,.056,2.204,.071,0xab9b85,cast)
       B(0,1.341+s*1.086,.13,1.037,.063,.094,0xa2927a,cast)
       B(.427,1.32+s*.716,.127,.028,.147,.05,sepia,steel)
     }
     B(-.367,1.271,.127,.062,.155,.029,bronze,steel)
     orb(-.367,1.277,.186,.041,bronze,steel)
     R(0,2.663,.252,0,2.772,.252,.126,metal,steel,10)
     R(0,2.645,.252,0,2.667,.252,.098,soot,cast,10)
     for(const s of both){
       B(s*1.144,1.545,.095,.095,3.09,.159,redTrim,cast)
       B(s*1.144,1.512,.185,.206,3.031,.036,oxblood,cast)
       for(let j=0;j<6;j++)B(s*1.144,.257+j*.468,.213,.04,.039,.021,0x69291f,cast)
       B(s*1.142,3.03,.121,.291,.159,.229,0x7c382e,cast)
     }
     B(0,3.038,.101,2.454,.188,.223,redTrim,cast)
     B(0,2.972,.202,2.451,.038,.08,oxblood,cast)
   })
   // Parallel trunks follow the high wall. Narrow bands and isolator
   // boxes break up the long tile field without narrowing either flight.
   for(const s of both){
     const z=s*1.201
     for(let j=0;j<3;j++){
       const tone=j===1?0x706857:j===2?0x9b8f7a:metal
       const a=base+.421+j*.099,b=M+2.08+j*.099
       R(BOTTOM+.21,a,z,TOP-.59,b,z,.031,tone,cast)
       R(TOP-.59,b,z,TOP,b+.099,z,.031,tone,cast)
     }
     for(let j=0;j<6;j++){
       const t=j/5,x=BOTTOM+.21+(TOP-BOTTOM-.80)*t,y=base+.52+(M+2.08-base-.421)*t
       B(x,y,z,.072,.431,.114,0x9b8e76,cast)
       B(x,y,z-s*.062,.087,.392,.018,metal,steel)
     }
     for(const x of [25.111,31.108,35.638]){
       const f=(x-BOTTOM-.21)/(TOP-BOTTOM-.8),y=base+.505+(M+2.08-base-.421)*f
       B(x,y,z,.343,.423,.141,0x776d59,cast)
       B(x,y,z-s*.077,.296,.371,.022,0x918670,cast)
       for(const d of both)B(x,y+.141*d,z-s*.094,.061,.017,.015,0x564d40,steel)
       R(x,y+.209,z,x,ROOF-.051,z,.026,0x827662,cast)
     }
     for(const x of [24.861,30.854,35.95]){
       if(s>0){
         B(x,ROOF-.162,0,.126,.325,2.544,0x96856b,cast)
         B(x,ROOF-.336,0,.196,.046,2.519,0x726a5b,cast)
       }
       B(x,ROOF-.43,s*1.142,.152,.21,.26,0x8b7d68,cast)
     }
     for(let j=0;j<2;j++){
       const Z=s*(.661+j*.102)
       R(BOTTOM+.019,ROOF-.399,Z,TOP-.819,ROOF-.399,Z,.036,0x887864,cast)
     }
   }
 }
 function grille(x,z,w){
    B(x,M+2.181,z,w,.073,.103,iron,cast)
    B(x,M+.136,z,w,.084,.081,iron,cast)
    B(x,M+1.079,z,w,.159,.116,seal,cast)
    for(const d of both){
      B(x+d*(w/2-.019),M+1.246,z,.049,2.494,.094,seal,cast)
      B(x,M+1.952,z+d*.062,w-.071,.228,.039,seal,cast)
      B(x,M+1.075,z+d*.104,w-.107,.054,.058,chrome,steel)
    }
    sign('panic',x,M+1.952,z+.085,w-.116,.159)
    sign('no',x,M+1.952,z-.085,w-.164,.176,PI)
    for(let j=0;j<9;j++)B(x+w*.092*(j-4),M+1.159,z,.024,2.011,.026,iron,cast)
    B(x-.331,M+1.12,z+.079,.114,.227,.102,metal,steel)
 }

 function concourse(){
   deck(H,47.58,-14.58,2.27,M,.19,0xada092)
   deck(TOP,H,-2.20,2.27,M,.19,0xada092)
   deck(H,47.58,-14.58,2.27,ROOF+.127,.127,0xb1a691,cast)
   deck(TOP,H,-2.20,2.27,ROOF+.127,.127,0xb1a691,cast)
   // Perimeter pieces leave both walking openings unobstructed.
   function wall(a,b,c,d){
     B(a,M+1.509,b,c,3.022,d,ivory,tile)
     B(a,M+.164,b,c+.027,.332,d+.027,0xce8e75,plinth)
     B(a,M+.025,b,c+.032,.047,d+.032,0x625444,cast)
     B(a,M+2.466,b,c+.031,.207,d+.031,0x855337,cast)
     B(a,M+2.585,b,c+.052,.042,d+.052,husk,cast)
     const side=c<d,sgn=side?(a>46?-1:1):(b>2?-1:1)
     const span=side?d:c,n=max(1,Math.round(span/1.54)),w=span/n
     const lip=(side?c:d)*.5+.018
     for(let j=0;j<n;j++){
       const t=w*(j+.5)-span*.5
       sign('scroll',a+(side?sgn*lip:t),M+2.469,b+(side?t:sgn*lip),w-.004,.195,side?sgn*HALF:sgn>0?0:PI)
     }
   }
   wall(47.666,-6.143,.172,16.855)
   wall(44.128,-14.664,6.914,.17)
   wall((47.58+TOP)/2,2.352,47.58-TOP,.168)
   wall(H-.083,(-14.58+V-1.061)/2,.167,V-1.061+14.58)
   wall(H-.086,(V+1.061-2.20)/2,.172,-V-1.061-2.20)
   wall((TOP+H)/2,-2.282,H-TOP,.169)
   for(const s of both)wall(TOP-.087,s>0?1.81:-1.772,.175,s>0?.931:.863)

   for(let j=0;j<5;j++){
     const z=-12.72+j*3.19
     B(44.147,ROOF-.098,z,6.944,.23,.213,metal,cast)
     B(44.147,ROOF-.223,z,6.953,.057,.289,charcoal,cast)
     for(const x of [42.368,45.207])light(x,ROOF-.297,z+.126,2.177,j===1||j===4?creamTube:tube,HALF)
   }
   for(const x of [41.251,46.794]){
     for(const z of [-8.54,-4.47,-1.771]){
        if(x<42&&z> -4)continue
        // Posts are against the walls, clear of the centre paid passage.
        const u=x<42?40.82:47.32
       B(u,M+1.513,z,.24,3.026,.263,oxblood,cast)
       B(u,M+.233,z,.31,.465,.315,redTrim,cast)
        B(u,M+2.765,z,.345,.497,.394,cream,tile)
     }
   }
   for(let j=0;j<4;j++)R(46.827+j*.098,ROOF-.107,-14.48,46.827+j*.098,ROOF-.107,2.19,.037,metal,cast)
   for(let j=0;j<4;j++)R(40.957+j*.082,ROOF-.12,-10.91,40.957+j*.082,ROOF-.12,1.91,.033,metal,cast)
   light(38.82,ROOF-.184,.11,2.991,creamTube)
   poster('hours',40.771,M+1.451,-3.343,HALF,.82,1.30)
   poster('print',40.771,M+1.457,-9.535,HALF,.915,1.39)
   poster('district',43.301,M+1.285,-14.491,0,3.151,.792)
   poster('route',47.443,M+1.459,.283,-HALF,1.175,1.817)
   poster('night',45.889,M+1.477,2.174,PI)
   poster('mosaic',42.729,M+1.625,2.171,PI,2.781,.706)
   sign('left',43.435,M+2.011,-14.564,1.798,.36)
   hanger('turn','left',44.183,M+2.315,V,-HALF,2.074,.438,ROOF)
   hanger('down','exit',lane,M+2.536,-7.588,PI,2.165,.375,ROOF)
   hanger('back','exit',lane,M+2.293,-2.225,PI,2.307,.342,ROOF)
   hanger('guide','left',39.479,M+2.402,-.565,HALF,1.381,.394,ROOF)
   // Inspection covers stay flush with the surrounding floor panels.
   accessPlate(TOP+1.014,M,.71,1.674,.984)
   accessPlate(H+.716,M,V,1.105,1.664)
 }
 function tokenBooth(){
   // The old wooden change booth is a permanent Bowery oddity. Model
   // inset wood panels, wire windows, a return slot and a turned cornice.
   group(46.42,M,-11.52,-HALF,()=>{
     B(0,1.236,-.107,2.344,2.496,1.811,cedar)
     B(0,1.555,.767,2.236,1.148,.129,navy,steel)
     for(let j=-1;j<=1;j++){
       const x=j*.718
       B(x,.563,.822,.654,.914,.099,oak,cast)
       B(x,.551,.879,.579,.82,.043,cedar,cast)
       B(x,.551,.905,.497,.745,.033,oak)
       B(x,1.546,.856,.68,.986,.036,back,steel)
       for(let i=-5;i<=5;i++)B(x+.055*i,1.528,.883,.009,.867,.012,bronze,steel)
       for(const y of [1.177,1.46,1.746,1.955])B(x,y,.895,.664,.021,.014,bronze,steel)
       B(x,2.213,.877,.668,.258,.071,oak)
     }
     for(let i=0;i<4;i++){
       const x=(i-1.5)*.719
       B(x,1.197,.929,.091,2.393,.099,cedar,cast)
       B(x,1.203,.973,.053,2.365,.037,oak,cast)
     }
     B(0,1.04,.94,2.309,.066,.271,husk,steel)
     B(0,.141,.939,2.268,.134,.127,brass,steel)
     B(0,1.202,.94,.542,.173,.06,bronze,steel)
     B(0,1.212,.978,.424,.103,.027,felt)
     for(let i=0;i<4;i++)B(0,2.363+i*.056,-.003,2.352+.038*i,.06,1.975+.039*i,i%2?oak:cedar,cast)
     sign('cash',0,1.781,.937,.494,.357)
     sign('district',.0,2.197,1.029,1.524,.235)
   })
   for(const [z,d] of [[-13.688,1.716],[-9.484,1.716]]){
     B(45.751,M+1.385,z,.121,2.784,d,seal,cast)
     for(let i=0;i<10;i++)B(45.667,M+1.394,z-.73+i*.161,.056,2.668,.034,slate,cast)
     for(const y of [.15,1.31,2.54])B(45.637,M+y,z,.047,.068,d,metal,cast)
   }
   // Ticket equipment and help point alongside the fare control.
   for(const z of [-3.792,-2.465]){
     B(47.137,M+1.062,z,.833,2.128,1.198,seal,cast)
     B(46.75,M+1.11,z,.115,1.939,1.101,chrome,steel)
     sign('ticket',46.689,M+1.229,z,1.005,1.571,-HALF)
     B(46.655,M+.837,z,.167,.058,.936,silver,steel)
     B(46.621,M+.857,z,.11,.035,.812,soot)
     for(const side of both)B(46.665,M+1.21,z+side*.536,.132,1.633,.039,flame,cast)
   }
   B(47.13,M+1.452,-4.721,.42,2.881,.41,chrome,steel)
   B(46.976,M+2.14,-4.721,.21,.514,.371,ice,glow)
   sign('help',46.912,M+1.485,-4.721,.403,.327,-HALF)
 }
 function gates(){
   const z=-6.56
   grille(41.866,z,1.08)
   grille(46.613,z,.918)
   for(const x of [41.081,42.647,44.353,45.901,47.293]){
      B(x,M+.526,z,.401,1.046,1.382,silver,steel)
      B(x,M+.094,z,.425,.133,1.425,soot,cast)
      B(x,M+1.057,z,.445,.082,1.468,chrome,steel)
      B(x,M+1.109,z,.401,.048,1.358,metal,steel)
      for(const s of both){
        B(x,M+.593,z+s*.707,.378,.872,.064,chrome,steel)
        B(x,M+.857,z+s*.745,.27,.176,.019,back)
        B(x,M+.864,z+s*.761,.174,.031,.018,flame,glow)
      }
      group(x,M+1.245,z-.423,0,()=>{
        B(0,-.066,0,.207,.175,.209,seal)
        B(0,.012,.002,.312,.282,.119,back,cast,0,0,.367)
        sign('screen',0,.014,-.105,.272,.201,PI)
      })
      R(x,M+1.178,z+.359,x,M+1.178,z+.461,.07,slate)
      B(x,M+1.252,z+.41,.036,.152,.05,chrome,steel)
   }
   for(const x of [45.132]){
      const dir=x<lane?1:-1
      R(x+dir*.607,M+.755,z,x+dir*.265,M+.755,z,.151,charcoal)
      for(let j=0;j<3;j++){
        const a=j*2*PI/3-.088
        R(x+dir*.328,M+.73+.069*cos(a),z+.088*sin(a),x-dir*.504,M+.73+.513*cos(a),z+.516*sin(a),.027,chrome)
      }
      B(x,M+1.526,z,.783,.211,.061,back)
      sign('no',x,M+1.529,z-.032,.732,.176,PI)
      for(const s of both)B(x+s*.351,M+1.293,z,.037,.388,.038,metal)
   }
   for(const x of [42.647,44.353]){
     B(x,M+1.071,z-.743,.245,.046,.028,0x43e394,glow)
   }
   for(const s of both)B(lane+s*.575,M+.004,z,.062,.008,1.532,flame,warning)
   hanger('tap','exit',lane,M+2.264,-6.35,PI,1.352,.26,ROOF)
 }

 function stairHall(){
   // East stair and the original up-escalator share the higher vault.
   // Three turns of the old metal treads, broken by two level landings.
   const mid=(BOTTOM+TOP)/2
   B(mid,ROOF+.092,0,TOP-BOTTOM+.02,.19,2.805,pale,cast)
   B(BOTTOM-.088,(ROOF+P+3.62)/2,0,.182,ROOF-P-3.62,2.88,cream,tile)
   for(const s of both){
     const v=s*1.328
     B(mid,(ROOF+P+3.625)/2,v,TOP-BOTTOM+.027,ROOF-P-3.625,.112,cream,tile)
     for(let i=0;i<3;i++){
       const x=BOTTOM+i*(RUN+FLAT),end=x+RUN
       // Filled tiled cheek follows the treads below the open stairwell.
       const cleat=s<0?-.594:.748
       const a=lower(x,cleat),y=lower(end,cleat),span=i===2?0:FLAT
       if(a>P+.01)B(x+(RUN+span)/2,P+min(3.60,a-P)*.5,v,RUN+span,min(3.60,a-P),.103,ivory,tile)
       if(a<P+3.6){
          for(let j=0;j<8;j++){
            const u=x+RUN/8*(j+.5)
            const rise=min(3.601,lower(u,cleat)-P+.136)-(a-P)
            if(rise>.01)B(u,a+rise*.5,v,RUN/8+.001,rise,.099,ivory,tile)
          }
          if(span&&y>a)B(end+span/2,(a+min(y,P+3.601))/2,v,span,min(y-a,P+3.601-a),.099,ivory,tile)
       }
     }
   }
   for(let j=0;j<3;j++){
      const a=BOTTOM+j*(RUN+FLAT),b=a+RUN
      const from=lower(a,-.54),to=lower(b,-.54)
      for(let i=0;i<16;i++){
        const x=a+(i+.5)*RUN/16,y=lower(x,-.54),warning=i===0||i===15
        B(x,y-.123,-.578,RUN/16+.001,.246,1.417,stone,tread)
        B(x-.11,y-.027,-.578,.077,.063,1.42,warning?flame:slate,cast)
        B(x-.121,y+.007,-.578,.015,.008,1.41,chrome,steel)
        if(!i||i===15)B(x-.145,y-.08,-.578,.023,.046,1.424,flame)
      }
      if(j<2)deck(b,b+FLAT,-1.28,.13,to,.245,stone,tread)
      for(const z of [-1.184,.071]){
        rails(a,b,from+.908,to+.908,z,.037)
        rails(a,b,from+.514,to+.514,z,.022,silver)
        for(let j=0;j<5;j++){
          const x=a+(.5+j*3.75)*RUN/16,y=lower(x,z)
          R(x,y-.052,z,x,y+.91,z,.026,chrome)
          R(x,y-.013,z,x,y+.03,z,.056,slate)
        }
        for(const y of [.514,.908])if(j<2)rails(b,b+FLAT,to+y,to+y,z,y>.8?.037:.021)
      }
      const mid=a+RUN*.56,y=lower(mid,-.54)
      light(mid,y+2.991,0,2.007,j%2?creamTube:tube,HALF)
      for(const s of both){
         R(mid,y+3.07,s*.934,mid,ROOF,s*.934,.021,metal)
         if(j)sign('B',mid,y+1.939,s*1.265,.41,.41,s>0?PI:0)
      }
   }
   for(const z of [-1.184,.071]){
     rails(BOTTOM-.375,BOTTOM,P+.908,P+.908,z,.037)
     R(BOTTOM-.375,P+.079,z,BOTTOM-.375,P+.911,z,.037,chrome)
     rails(TOP,TOP+.37,M+.908,M+.908,z,.037)
     R(TOP+.37,M+.053,z,TOP+.37,M+.915,z,.037,chrome)
   }
   for(const z of [.174,1.228]){
     const slope=Math.atan2(M-P,TOP-BOTTOM)
     const len=hypot(TOP-BOTTOM,M-P)
     B(mid,(P+M)/2+.294,z,len,.998,.11,0x898989,panelSteel,0,slope)
     rails(BOTTOM,TOP,P+.886,M+.886,z,.049,seal,cast)
     rails(BOTTOM,TOP,P+.756,M+.756,z,.027,chrome)
     for(const [x,y] of [[BOTTOM,P],[TOP,M]]){
        R(x,y+.5,z-.063,x,y+.5,z+.063,.374,silver,steel,16)
        R(x,y+.51,z-.055,x,y+.51,z+.055,.417,seal,cast,16)
        B(x,y+.237,z,.53,.445,.132,metal,steel)
     }
   }
   for(let i=0;i<50;i++){
      const x=BOTTOM+i*stepPitch,y=lower(x,.7)
      B(x,y-.117,.71,stepPitch,.235,.971,0x35383a,escalator)
      B(x-.15,y+.004,.71,.034,.012,.973,0xdca831,lip)
   }
   for(const [x,y,s] of [[BOTTOM,P,-1],[TOP,M,1]]){
     B(x+s*.088,y+.006,.71,.178,.014,.955,silver,cover)
     B(x+s*.017,y+.014,.71,.036,.008,.953,flame,cast)
   }
   B(TOP+.133,P+1.762,0,.257,3.523,2.766,slate,cast)
   B(TOP+.276,P+1.759,0,.088,3.49,2.708,cream,tile)
   poster('hours',TOP+.366,P+1.442,-.55,HALF,.758,1.181)
   poster('route',TOP+.366,P+1.443,.55,HALF,.759,1.186)
   B(BOTTOM-.21,P+3.016,0,.153,.358,2.513,seal)
   sign('exit',BOTTOM-.293,P+3.015,0,2.479,.347,-HALF)
   sign('name',BOTTOM-.129,P+3.016,0,2.281,.349,HALF)
   hanger('no','exit',TOP-.523,M+2.384,.694,HALF,1.008,.271,ROOF)
 }

 function island(){
    deck(-76,76,-EDGE,EDGE,P,.369,marble)
    for(const s of both){
      B(0,P+.007,s*2.475,152,.019,.598,flame,warning)
      B(0,P+.009,s*2.164,152,.021,.026,charcoal,cast)
      B(0,P-.041,s*2.779,152,.11,.016,slate,steel)
      B(0,P-.115,s*2.769,152,.032,.037,metal,cast)
      B(0,P-.83,s*2.437,152,.928,.467,back,cast)
      B(0,P+3.694,s*4.226,152,.191,5.702,slate,cast)
      // Longitudinal service beams, strapped cable runs and battered rims.
      for(const z of [1.447,2.976,4.817,6.141]){
         B(0,P+3.462,s*z,152,.275,.102,charcoal,cast)
         B(0,P+3.312,s*z,152,.056,.244,soot,cast)
      }
      for(let i=0;i<4;i++)B(0,P+3.338+.073*(i%2),s*(2.534+.084*i),152,.061,.059,i===1?sepia:slate,cast)
      for(let i=0;i<3;i++)B(0,P+3.143+.083*i,s*6.525,152,.068,.087,i===1?bronze:charcoal,cast)
    }
    for(const [a,b] of [[-76,BOTTOM],[TOP,76]])deck(a,b,-1.383,1.383,P+3.789,.191,metal,cast)
    for(const x of bench){
       // The old back-to-back timber slats face both tracks.
       for(const s of both){
          for(let i=0;i<3;i++){
             B(x,P+.451,s*(.077+.133*i),2.846,.063,.119,i===1?oak:cedar,cast)
             B(x,P+.56+.102*i,s*(.063-.012*i),2.835,.091,.035,oak,cast)
          }
          for(const u of [-1.198,0,1.198]){
             B(x+u,P+.218,s*.265,.066,.435,.077,charcoal,cast)
             B(x+u,P+.388,s*.205,.059,.061,.387,slate,steel)
             B(x+u,P+.584,s*.054,.049,.463,.043,metal,steel)
             if(u)R(x+u,P+.673,s*.049,x+u,P+.603,s*.362,.022,metal)
          }
       }
    }
    for(const s of both){
       const x=s*75.82
       B(x,P+.427,0,.17,.881,5.512,charcoal,cast)
       B(x,P+.939,0,.216,.147,5.557,slate,steel)
       B(x,P+.988,0,.223,.059,5.516,flame)
       for(let i=-5;i<=5;i++)B(x,P+1.413,i*.523,.044,1.011,.043,metal)
       B(x,P+1.924,0,.062,.073,5.382,metal)
       B(x,P+1.513,0,.078,.511,.78,soot)
       sign('danger',x-s*.046,P+1.511,0,.72,.469,-s*HALF)
    }
 }
 function posts(start,end){
   for(let j=start;j<end;j++){
     const x=columns[j]
     for(const s of both){
       const z=s*1.071
       // Red riveted webs and protective concrete feet at the aisle.
       B(x,P+1.793,z,.212,3.586,.207,redTrim,cast)
       B(x,P+.296,z,.388,.592,.372,0x88413a,paintedPost)
       B(x,P+.606,z,.359,.052,.351,redTrim,cast)
       B(x,P+.664,z,.274,.092,.268,oxblood,cast)
       B(x,P+3.171,z,.321,.388,.312,oxblood,cast)
       B(x,P+3.339,z,.452,.122,.435,redTrim,cast)
       for(const side of both){
         B(x+side*.125,P+1.892,z,.041,2.669,.311,oxblood,paintedPost)
         B(x+side*.141,P+2.042,z,.033,.197,.381,seal,cast)
         sign('column',x+side*.161,P+2.046,z,.363,.126,side*HALF)
         if(abs(x)<29)for(let j=0;j<3;j++)B(x+side*.149,P+.824+.139*j,z,.014,.041,.043,redTrim,cast)
       }
       if(j%3===0){
         B(x,P+1.516,z+s*.152,.285,.618,.079,seal)
         sign('number',x,P+1.572,z+s*.196,.261,.196,s<0?PI:0)
       }
     }
     B(x,P+3.253,0,.211,.357,2.736,metal,cast)
     B(x,P+3.045,0,.289,.099,2.732,charcoal,cast)
   }
 }
 function railings(start,end){
   for(let j=start;j<end;j++){
     const x=pillars[j]
     for(const s of both){
       const z=s*LINE
       for(const d of both){
          B(x+d*.718,P+.609,z,.067,1.195,.064,flame,cast)
          B(x+d*.718,P+.028,z,.123,.031,.136,bronze,steel)
          B(x+d*.718,P+.113,z,.086,.151,.084,flame,cast)
       }
       B(x,P+1.178,z,1.514,.083,.078,flame,cast)
       B(x,P+.331,z,1.465,.061,.049,flame,cast)
       for(let i=-3;i<=3;i++)B(x+i*.18,P+.744,z,.028,.816,.025,flame,cast)
       if(j%4===1){
          B(x,P+.925,z-s*.029,.681,.178,.037,soot,cast)
          sign('clear',x,P+.927,z-s*.052,.659,.155,s>0?PI:0)
       }
     }
   }
 }
 function bays(start,end){
   for(let j=start;j<end;j++){
     const x=pillars[j]
     for(const s of both){
       const z=s*1.785
       B(x,P+3.371,s*4.184,.244,.397,5.593,charcoal,cast)
       B(x,P+3.158,s*4.226,.313,.048,5.487,metal,cast)
       for(const d of both)B(x+d*.916,P+3.171,z,.024,.303,.05,slate,steel)
       light(x,P+3.019,z,3.917,j%7===0?creamTube:j%4===2?ice:tube)
       // Track wall pilasters and faded cornice recesses.
       const w=s*6.76
       B(x,P+1.333,w,.174,3.444,.33,marble,tile)
       B(x,P+2.907,w,.286,.317,.409,husk,tile)
       B(x,P+2.683,w,.257,.082,.369,bronze,cast)
       B(x,P+.149,w,.214,.317,.374,slate,cast)
       if(j<32){
         const mid=x+BAY/2
         sign('scroll',mid,P+2.733,s*6.653,BAY-.024,.418,s>0?PI:0)
         if(j%4===1||j===16||j===15){
           B(mid,P+1.353,s*6.636,3.243,.893,.071,husk,tile)
           sign('mosaic',mid,P+1.352,s*6.591,3.111,.769,s>0?PI:0)
         }else if(j%4===2||j%4===0){
           sign('B',mid,P+2.003,s*6.645,.413,.413,s>0?PI:0)
         }
         if(j%6===3){
           B(mid,P+.797,s*6.581,.494,1.031,.153,slate,cast)
           B(mid,P+.797,s*6.488,.381,.921,.057,soot,cast)
           B(mid,P+.956,s*6.448,.183,.121,.036,cream)
         }
         for(const d of both)B(mid+1.536*d,P+3.213,s*6.497,.057,.357,.242,silver,steel)
       }
     }
   }
 }

 function tracks(s){
   const z=s*TRACK
   B(0,P-1.463,z,170,.273,4.766,soot,cast)
   B(0,P+1.139,s*6.794,170,5.008,.243,s===1?cream:ivory,tile)
   B(0,P-.48,s*6.663,152,1.582,.091,slate,cast)
   B(0,P+.289,s*6.635,152,.144,.096,navy,cast)
   B(0,P+2.984,s*6.647,152,.153,.068,bronze,cast)
   for(let j=0;j<4;j++)B(0,P-.979+.166*j,s*6.489,152,.087,.122,j===3?sepia:back,cast)
   for(const side of both){
     const v=z+side*.733
     B(0,P-1.137,v,170,.169,.132,cedar,cast)
     B(0,P-1.039,v,170,.032,.105,slate,steel)
     B(0,P-1.005,v,170,.044,.074,silver,steel)
   }
   B(0,P-.931,z+s*1.314,170,.119,.134,soot,cast)
   B(0,P-.824,z+s*1.302,170,.057,.252,stone,cast)
   for(let i=-121;i<=121;i++){
     const x=i*.646
     B(x,P-1.257,z,.236,.158,2.835,i%3?charcoal:soot,cast)
     if(i%3===0)B(x,P-1.072,z+s*1.331,.119,.283,.177,metal,cast)
   }
   for(const dir of both){
     const x=dir*76
     B(dir*80.48,P+3.492,s*3.752,9.12,.393,6.753,back,voids)
     B(dir*80.54,P+.978,s*1.613,9.095,4.693,1.941,back,voids)
     for(let i=0;i<3;i++)B(x+dir*(1.25+i*2.85),P+1.471,s*6.456,.236,3.521,.537,back,cast)
     if(s===1){
       B(dir*84.974,P+.939,0,.186,5.518,13.452,felt,voids)
       B(dir*80.46,P+1.03,0,9.006,5.497,1.321,back,voids)
     }
     B(dir*76.579,P+.582,s*2.014,1.05,4.981,1.169,back,cast)
     B(dir*76.113,P+1.452,s*2.44,.168,.851,.33,charcoal,cast)
     for(let i=0;i<3;i++){
       const y=P+1.201+i*.24
       R(dir*76.05,y,s*2.44,dir*75.924,y,s*2.44,.108,soot,matte,8)
       R(dir*75.924,y,s*2.44,dir*75.915,y,s*2.44,.072,i===2?red:back,i===2?glow:cast,8)
     }
   }
 }
 function guides(){
   for(const s of both){
     const destination=s>0?'jamaica':'broad'
     for(let j=0;j<7;j++){
       const x=(j-3)*BAY*4+BAY*.5
       const z=s*1.711
       // Directional blades on either side with a restrained glow on the
       // next-train indicator. The visible service follows the arriving car.
       const yaw=s>0?PI:0
       hanger(destination,'name',x,P+2.577,z,yaw,2.804,.408,P+3.17)
       if(j%2===1){
         B(x,P+2.293,z,1.603,.185,.076,soot)
         sign(s>0?'toJ':'toB',x,P+2.292,z-s*.042,1.558,.17,yaw)
       }
     }
   }
   for(const x of [-43.51,-25.19,-6.87,11.45,43.51,61.83]){
     const west=x<20
     hanger(west?'exit':'name',west?'name':'exit',x,P+2.521,0,-HALF,1.872,.316,P+3.354)
   }
   // Former west mezzanine screened off behind a pair of locked grilles.
   const x=-74.623
   B(x,P+1.693,0,.148,3.381,3.805,soot,cast)
   for(let j=-13;j<=13;j++)B(x+.102,P+1.555,j*.133,.061,3.113,.054,metal,steel)
   for(const y of [.16,1.118,2.771])B(x+.127,P+y,0,.065,.088,3.783,slate,cast)
   B(x+.173,P+1.779,0,.051,.467,1.828,back)
   sign('closed',x+.203,P+1.773,0,1.758,.392,HALF)
 }
 group(b.x,0,b.z,b.ry,()=>{
   phase(headhouse,descent)
   if(!near)return
   // Keep the full street flight, control room and stair hall resident
   // at street level. The turn past the gates hides the track room.
   phase(concourse,roomFittings,overhead,tokenBooth,gates,stairHall,stairServices,function separateTrackRoom(){
      if(!k.flush||!k.parent?.userData)return
      k.flush()
      k.parent.userData.boweryRoom=k.parent.children.length
   },island)
   for(let i=0;i<columns.length;i+=3)phase(function piers(){posts(i,min(i+3,columns.length))})
   for(let i=0;i<pillars.length;i+=6){
     phase(function barriers(){railings(i,min(i+6,pillars.length))},
           function wallBays(){bays(i,min(i+6,pillars.length))})
   }
   phase(function northTrack(){tracks(-1)},function southTrack(){tracks(1)},guides)
 })
}

function prepareView(group,eye,site){
 const state=group.userData,start=state.boweryRoom
 if(start==null)return
 const inside=eye.y<site.Y-.17
 if(inside===state.boweryInside)return
 state.boweryInside=inside
 for(let i=start;i<group.children.length;i++){
   const obj=group.children[i]
   if(obj.material?.name==='Bowery · mezzanine and island')obj.visible=inside
 }
}

host.Landmarks||={}
host.Landmarks.bowery={
 lon:-73.9938757998535,lat:40.7203266543513,north:22.825037497212122,
 bins:[],w:172,depth:32,h:3.52,nearRange:111,midRange:347,
 portalCut,platformY:P,phased:true,phaseMid:true,init,walk,block,build,prepareView
}
})(window)
