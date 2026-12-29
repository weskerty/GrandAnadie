'use strict'
// Fifth Avenue and the eastern end of West 47th. Feet and display sills are
// sampled along the actual streets. All roof lines remain level.
;(()=>{
// District scripts are registered before city/geo.js is evaluated.
let X,Z,angle,rotate,bbox
function frame(){
 if(X!==undefined)return
 ;({rotate,bbox}=CityGeo)
 ;[X,Z]=CityGeo.project(-73.97880,40.75875)
 angle=CityGeo.theta-29*CityGeo.radians
}
const relative=([x,z])=>rotate(x-X,z-Z,-angle)
const world=(x,z)=>{let [u,v]=rotate(x,z,angle);return [X+u,Z+v]}
const pi=Math.PI,abs=Math.abs,min=Math.min,max=Math.max,round=Math.round,cache=new WeakMap()
const stone=0xcbbda9,pale=0xe2d8c9,iron=0x1b1d20,brass=0xbb925b,tin=0x888f91,ash=0x554f49,
 clay=0x97593f,bronze=0x634737,ice=0x9fb5bc,ink=0x17161a,jade=0x194339
// Street number, BIN, cladding family, nominal bay pitch, sales floor
// height, portico runs, [roof height, xmin,zmin,xmax,zmax] survey plates.
// Ports use indices of the original, unthinned building rings, left to right.
const lots=[
 [608,1034508,0,2.45,7.6,[[0,12,'aritzia'],[12,8,'aritzia 608']],[43.3],[46.6,70.2,45.4,98.9,74.4],[52.4,70.2,56.9,98.9,74.4],[56.3,78.7,56.9,98.9,74.4]],
 [604,1034507,1,2.55,5.6,[[1,0,'604']],[25.9]],
 [600,1034506,2,2.95,6.3,[[7,4,'arc 600'],[10,7,'600 rock arcade arc']],[31.1],[43.9,52.8,74.4,107.7,98.8],[46.3,62.3,74.4,107.7,95.9],[106.9,69.5,79.3,107.7,95.9],[113.5,69.5,81.2,99.5,94.1]],
 [607,1035448,1,2.36,5.7,[[9,8,'607'],[11,9,'607 mc gallery forty9']],[40.3],[51.9,148.5,47.7,198.7,68],[60.3,150.2,49.4,198.7,67],[63.2,155.3,50.6,198.7,64.9],[68.9,182.1,56.3,189.8,63]],
 [605,1035449,4,2.5,6.4,[[3,1,'citizen']],[23.7]],
 [603,1035450,3,2.27,5,[[4,3,'603']],[21.1]],
 [601,1035431,0,2.83,5.6,[[4,3,'calze']],[24.9]],
 [597,1035430,1,2.8,9.6,[[5,4,'club']],[39.4],[45.4,146.4,82.3,170.6,97.9],[47.7,148.4,82.3,157.3,97.9]],
 [595,1035429,1,2.24,5.2,[[8,6,'ted'],[6,4,'ted london 595']],[23.3]],
 [592,1034486,5,2.2,7.2,[[18,16,'lulu'],[13,10,'lulu bank']],[41.4],[49.6,75.8,122.9,108.8,136.4],[52.8,80.3,125.7,97.8,133.9]],
 [590,1034485,4,1.7,6.4,[[2,1,'effy 590']],[36.9],[50.5,75.8,136.4,108.9,153.1],[72.7,83.4,136.4,108.9,153.1],[78.3,83.4,143.9,104.1,153.1]],
 [580,1034484,1,2.54,6.9,[[8,5,'seph 580 seph'],[10,8,'diamonds gold dealer trade seph seph']],[37.5],[44.9,37.5,153.1,110.6,183.7],[53.7,37.5,153.1,110.5,179.2],[65.5,75.7,153.1,110.5,174.9],[71.5,75.7,153.1,110.5,173.1],[114.9,75.7,153.1,110.5,168.8],[119.1,75.7,153.2,109,167.3],[122.5,75.7,153.2,107.7,167],[125.8,75.7,153.2,89.5,167],[135.7,75.7,153.2,86,159.2]],
 [15,1034483,3,2.41,5.1,[[8,7,'gems 15 time']],[36.6],[46.6,8.2,159.4,37.5,179.1],[57.4,8.2,161.8,37.5,175.5],[71.3,8.2,164,37.5,172.2],[75.2,18.6,165.1,26.3,169.8]],
 [16,1034341,1,2.45,4.8,[[0,9,'gold 16 stones']],[39.2],[44.8,7.5,209.4,38.1,226.8],[55.5,7.5,211.3,38.1,224.8]],
 [589,1035427,5,1.83,9.8,[[11,9,'hm'],[13,11,'589 hm hm']],[32.9],[39.2,146.9,122.5,190.1,153.3],[45.2,150.4,125.8,190.1,153.3],[51.3,153.7,128.9,190.1,153.3],[59.6,157.9,132.2,190.1,153.3],[67.7,167.2,135.3,190.1,144]],
 [587,1035428,1,3.14,5.2,[[4,3,'587']],[40.95]],
 [585,1035410,0,2.77,5.5,[[4,2,'lfx']],[26.4]],
 [581,1035409,1,2.35,5.2,[[5,4,'salva 581']],[24.8]],
 [579,1035408,6,2.13,5.9,[[9,7,'hoka'],[7,5,'hoka 579 lobby']],[35.4],[42.2,146.7,153.3,190.1,183.6],[48.6,151.8,153.3,190.1,180.3],[52.3,151.8,153.3,190.1,177.7],[55.7,169.3,153.3,190.1,176.6]],
 [575,1035407,4,1.47,8.6,[[8,5,'lacoste stories'],[0,8,'east47 gallery 575 lacoste']],[43.1],[140.1,147.2,206.8,205.1,226.6],[146.9,177.4,207,205.1,226.5]],
 [563,1035402,7,1.84,6.5,[[13,12,'563 lobby fifth'],[12,10,'fifth'],[8,7,'east46'],[5,4,'lobby 563']],[37.5],[57.9,153,232.4,199.4,258.1],[110.7,153,232.4,199.4,251.6],[118.7,162.1,232.4,192.1,246.8]]
]
// Lettering, reveal, window dressing. Numbers without names denote a portal.
const labels={
 lacoste:['LACOSTE',0x172724,0],arc:['ARC’TERYX',ink,1],rock:['ROCKEFELLER   CENTER',ash,4],arcade:['CONCOURSE',ash,4],
 mc:['M c C U T C H E O N',bronze,4],forty9:['EAST    49th    STREET',ash,4],citizen:['C I T I Z E N',ink,3],
 gallery:['G A L L E R Y',iron,1],calze:['CALZEDONIA',ink,0],club:['C L U B    M O N A C O',iron,1],
 ted:['TED  BAKER',0x183c3d,0],london:['L O N D O N',0x183c3d,1],lulu:['lululemon',ink,0],bank:['UNITED  OVERSEAS  BANK',0x273145,4],
 effy:['E F F Y',ink,2],seph:['S E P H O R A',ink,5],diamonds:['D I A M O N D S',0x172532,2],gold:['GOLD   •   DIAMONDS',0x682c26,2],
 dealer:['DIAMOND  DEALERS  CLUB',iron,4],trade:['WORLD   DIAMOND   TOWER',bronze,4],time:['FINE   WATCHES',jade,3],
 gems:['JEWELERS    EXCHANGE',0x233244,2],stones:['D I A M O N D   C E N T E R',0x202730,2],
 adidas:['adidas',0x45413e,1],lfx:['LAO  FENG  XIANG',0x731e1e,2],salva:['SALVATORE  DIAMONDS',ink,2],
 hoka:['H O K A',0x006da7,1],lobby:['F I F T H   A V E N U E',iron,4],east47:['E A S T    4 7',ash,4],
 stories:['& Other Stories',ink,1],aritzia:['A R I T Z I A',0x201e1d,0],fifth:['F I F T H',bronze,1],east46:['EAST    46th    STREET',iron,4],
 sign:['DIAMOND   DISTRICT',0x1b4835],buy:['WE  BUY  GOLD',0x76211c],project:['570    F I F T H    A V E N U E',jade],gate:['CONSTRUCTION    ACCESS',jade],
 caution:['DANGER   •   KEEP  OUT',0x942921],check:['SITE    SAFETY    INFORMATION',0x223648],clock:['C I T I Z E N',ink],
 scribner:['CHARLES   SCRIBNER’S   SONS',iron],number:['597',ink],edition:['CLUB MONACO',ink]
}
for(const [n] of lots)labels[n]=[n<100?n+'    WEST    47th':n+'    F I F T H',iron,4]
labels[603]=['A L D O',ink,0]
const shades=[0x586066,stone,0xb5a894,clay,0x37424b,ice,0xd1d0c8,0x756c62]
const faces=Object.keys(labels)
function materials(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k,r=k.rng(194755)
 function tex(w,h,draw,glow=0,metal=.03){
   const map=k.tex(w,h,(c)=>{
     const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},circle=(x,y,R,f)=>{c.beginPath();c.arc(x,y,R,0,2*pi);c.fillStyle=f;c.fill()}
     function grad(x,y,X,Y,...cols){const g=c.createLinearGradient(x,y,X,Y);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
     draw(c,rect,circle,grad)
   })
   map.wrapS=map.wrapT=T.RepeatWrapping
   return new T.MeshStandardMaterial({map,roughness:metal>.1 ? .27:.62,metalness:metal,emissiveMap:glow?map:null,emissive:0xffffff,emissiveIntensity:glow})
 }
 const walls=[]
 const paint=(color,id)=>tex(384,384,(c,R,O,G)=>{
   c.scale(.75,.75)
   const gl=id===4||id===5||id===7,band=id===6||id===0
   R(0,0,512,512,'#'+color.toString(16))
   if(!gl){
     for(let j=0;j<32;j++)for(let i=-1;i<7;i++){
        const x=(i+(j%2)*.5)*96
        R(x,j*16,96,16,'#0001');R(x+.7,j*16+.8,95,15,'rgba(255,247,225,'+(r()*.10)+')')
     }
     for(let n=0;n<5500;n++)R(r()*512,r()*512,1+r()*1.4,1+r()*3,r()>.5?'#fff1':'#1709000f')
   }
   for(let j=0;j<6;j++)for(let i=0;i<6;i++){
     const w=512/6,h=w,x=i*w,y=j*h,cw=gl?w-2:band?w-3:id===2?57:52,
       ch=gl?h-2:band?49:54,a=x+(w-cw)/2,b=y+(h-ch)/2
     if(!gl&&!band){R(a-3,b-3,cw+6,ch+6,'#3b312a94');R(a-2,b+ch+2,cw+5,2,'#f2e6cc');R(a-3,b+ch+4,cw+6,3,'#170e0738')}
     const t=(j+i*.6)/8,sky=id===5?'#8ba7b5':id===7?'#797576':gl?'#4d606a':'#566068'
     R(a,b,cw,ch,G(a,b,a+cw*.2,b+ch,r()<.11?'#dec592':sky,'#36434b',t>.65?'#26323b':'#1d282d'))
     R(a+1,b+1,cw-2,ch-3,'rgba(202,213,224,'+r()*.175+')')
     const blind=r()<.58?round(r()*ch*.78):0
     if(blind){R(a+1,b+1,cw-2,blind,'#c4bfb886');for(let l=2;l<blind;l+=3)R(a+1,b+l,cw-2,1,'#13243226')}
     if(gl){R(a,b+ch*.73,cw,ch*.27,id===7?'#52433f':'#17263184');R(a,b+ch*.74,cw,1,'#adbbc6');R(a,b,2,ch,'#aab4b3');R(a+2,b,2,ch,'#181a1c')}
     else{R(a+cw/2-1,b,2,ch,'#242323');R(a,b+ch*.36,cw,2,'#292e2e');R(a+cw/2,b,.8,ch,'#a69984');R(a,b,cw,5,'#12151a47')}
     if(band){R(x,y,w,1,'#2827277d');R(a,b+ch,cw,1.7,'#e2dcd3')}
   }
 },0,id>3 ? .19:.06)
 // Calibrate the window mask to the eight existing cladding patterns.
 // Derivatives soften the narrow sash at long distance. The far model
 // keeps the same real setbacks and cladding as the street-level one.
 // Each cladding recipe consumes its portion of the same seeded stream.
 shades.forEach((color,id)=>k.phases(function cladding(){
   const wall=walls[id]=paint(color,id)
   wall.name='Diamond • '+id
   wall.map.anisotropy=k.eco?2:4
   const modern=id===4||id===5||id===7,band=id===6||id===0
   const insets=modern?[.032,.051]:band?[.036,.227]:id===2?[.178,.199]:[.206,.199]
   // The eight paintings use four masks. Keep each sampler and colour
   // independent while linking the same glass shader only once per mask.
   const program='Diamond 5 '+(modern?'glass ':'sash ')+insets.join('/')
   wall.customProgramCacheKey=()=>program
   wall.onBeforeCompile=shader=>{
     window.CityLocalGlass?.(k,shader,true)
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 dViewer=normalize(vViewPosition);
       vec3 dN=inverseTransformDirection(normal,viewMatrix);
       vec3 dR=inverseTransformDirection(reflect(-dViewer,normal),viewMatrix);
       vec3 dPoint=cameraPosition-inverseTransformDirection(dViewer,viewMatrix)*length(vViewPosition);
       vec2 dFace=vMapUv*6.,dF=fract(dFace),dAA=min(fwidth(dFace),vec2(.14));
       float dTint=fract(sin(dot(floor(dFace),vec2(71.144,7.313)))*1123.477);
       float dClose=1.-smoothstep(.2,.74,dAA.x+dAA.y);
       vec2 dCut=vec2(${insets.join(',')});
       vec2 dMask=smoothstep(dCut-dAA,dCut+dAA+vec2(.014),min(dF,1.-dF));
       float glossD=dMask.x*dMask.y*dClose;
       ${modern?'glossD*=smoothstep(.221,.268,dF.y);':'glossD*=smoothstep(.005,.027,abs(dF.x-.5))*smoothstep(.007,.022,abs(dF.y-.574));'}
       float dFres=pow(1.-clamp(abs(dot(normal,dViewer)),0.,1.),3.);
       vec3 dSky=mix(vec3(.089,.097,.103),vec3(.417,.503,.672),smoothstep(.02,.38,dR.y));
       #ifdef CITY_LOCAL_GLASS
          if(glossD>.035){
             vec2 dSlope=vec2(dot(dR.xz,vec2(dN.z,-dN.x)),dR.y)/max(.091,dot(dR,dN));
             dSlope.y+=.0039*cos(6.283*dF.y)*sin(6.283*dF.x);
             dSky=mirrorVista(dPoint,dN,dSlope,dSky,dSky,.939);
          }
       #endif
       vec3 dInterior=outgoingLight*(.6+.31*dTint)+vec3(.009,.009,.011)+dSky*(${modern?'.237':'.146'}+.378*dFres);
       outgoingLight=mix(outgoingLight*(.952+.081*dTint),dInterior,glossD);
       #include <opaque_fragment>`)
   }
 }))
 // Visiting midtown by air should not allocate either retail atlas.
 // At 581 the merchandise is just as important as the fascia. Two old
 // nameplates on the 609 corner are no longer in use. Keep their UV
 // rectangles and all later atlas indices fixed, and paint small stock
 // cards in them. The other plates still use the existing sign painter.
 function window47(c,R,O,G,id,x,y){
    if(!['mc','forty9','581','585','587','lfx','salva'].includes(id))return false
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,512,48);c.clip()
    const cream='#fffbef',dark='#12171b',red='#be151f',gold='#ffe1a1'
    c.textAlign='center';c.textBaseline='middle'
    function word(t,x,y,w,f,color){
       c.fillStyle=color;c.font=f;c.fillText(t,x,y,w)
    }
    function line(points,color,width=1){
       c.beginPath();c.moveTo(...points[0])
       for(let i=1;i<points.length;i++)c.lineTo(...points[i])
       c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function love(x,y,size){
       c.save();c.translate(x,y);c.scale(size,size)
       c.beginPath();c.moveTo(0,16)
       c.bezierCurveTo(-30,-1,-12,-26,0,-11)
       c.bezierCurveTo(10,-27,30,-2,0,16)
       c.fillStyle='#e31427';c.fill();c.restore()
    }
    if(id==='581'){
       R(0,0,512,48,G(0,0,0,48,'#2c3033','#111214','#1a1b1e'))
       word('I',72,26,38,'900 43px Georgia',cream)
       love(124,25,1.267)
       word('N Y',214,26,104,'bold 43px Georgia',cream)
       word('G I F T S',365,26,211,'900 43px Arial',cream)
    }else if(id==='salva'){
       R(0,0,512,48,G(0,1,0,48,'#5d1618','#a32724','#be372a','#8e211c'))
       word('SALVATORE   &   CO.',256,24,465,'bold 34px Georgia',cream)
       R(0,4,512,1,'#ffe7d6aa');R(0,43,512,1,'#ffe7d6bb')
    }else if(id==='587'){
       R(0,0,512,48,'#202120')
       word('T H E   T R A V E L   A G E N C Y',256,25,448,'27px Arial',cream)
    }else if(id==='lfx'){
       R(0,0,512,48,G(0,2,0,46,'#2d2222','#151517','#191718'))
       word('LAO FENG XIANG',256,25,447,'bold 39px Georgia',gold)
    }else if(id==='585'){
       const paper=G(0,0,0,48,'#941218','#d62a20','#a71719')
       R(0,0,512,48,paper)
       // Round seal, an original phoenix and three hand-drawn signs.
       c.save();c.translate(36,24)
       O(0,0,21,gold);O(0,0,19,red)
       for(let j=0;j<7;j++){
          c.beginPath();c.moveTo(9,8)
          c.bezierCurveTo(-8,16,-19,1,-11,-11)
          c.bezierCurveTo(-11,-2,-5,6,9,8)
          c.fillStyle=j%2?cream:gold;c.fill();c.rotate(-.283)
       }
       c.restore()
       c.save();c.translate(36,24);O(0,-4,7,gold);O(2,-6,4,red)
       line([[-5,-7],[-3,-12],[6,-14],[10,-10],[5,-10]],gold,2.4)
       O(4,-12.7,.98,dark);c.restore()
       c.save();c.translate(82,4)
       c.lineCap='round';c.lineJoin='round'
       const brush=(...a)=>line(a,gold,2.69)
       brush([4,9],[31,6]);brush([15,2],[16,16]);brush([2,18],[38,14]);brush([33,2],[17,20],[2,28])
       brush([13,23],[12,34],[14,37],[30,37],[35,30]);brush([15,30],[29,21])
       c.translate(47,0)
       brush([1,37],[5,31],[8,20],[9,4],[33,3],[31,22],[32,31],[37,36],[39,29])
       brush([12,12],[25,11],[22,22],[11,31]);brush([13,16],[24,25],[28,30])
       c.translate(46,0)
       brush([6,2],[10,8]);brush([1,14],[13,11],[8,19],[1,25]);brush([8,21],[8,36]);brush([11,20],[15,25])
       brush([19,3],[22,9]);brush([34,2],[30,9]);brush([16,13],[36,10])
       brush([18,20],[35,18]);brush([14,27],[38,25]);brush([26,13],[26,38])
       c.restore()
       word('L F X',361,22,198,'italic bold 42px Georgia',gold)
    }else if(id==='mc'){
       // Nine independently cropped, mostly square badges.
       R(0,0,512,48,dark)
       for(let i=0;i<9;i++){
          c.save();c.translate(4+i*56,0)
          const white=i===0||i===6,ink=white?dark:cream
          R(0,0,56,48,[cream,'#152131','#79201f','#06355e','#10141d','#e48a16',cream,'#0c3448','#182943'][i])
          if(i<2){
             word('I',19,15,14,'bold 19px Georgia',ink);love(33,13,.529)
             word('NY',28,33,35,'900 24px Georgia',ink)
          }else if(i<4){
             c.beginPath();c.arc(28,24,18,0,pi*2);c.strokeStyle=gold;c.lineWidth=2;c.stroke()
             word(i===2?'FDNY':'NYPD',28,24,33,'bold 14px Arial',ink)
             word('N.Y.C.',28,33,19,'bold 5px Arial',ink)
          }else if(i===4||i===6){
             const h=[9,17,13,23,12,32,22,11,18,15,9]
             for(let j=0;j<h.length;j++)R(4.5+j*4.4,35-h[j]*.661,4,h[j]*.661,ink)
             R(28,8,1.5,13,ink);word('MANHATTAN',28,39,45,'bold 7px Arial',ink)
          }else if(i===5){
             word('NYC',28,17,41,'bold 26px Arial',dark)
             word('TAXI',28,34,31,'bold 15px Arial',dark)
          }else{
             word('N',25,27,33,'bold 36px Georgia',cream);word('Y',31,24,29,'bold 36px Georgia',cream)
          }
          c.restore()
       }
    }else{
       // Short panoramic shelf runs. Different proportions keep the
       // enamel mugs, baseball caps, boxes and folded shirts legible.
       const colors=['#f5ede2','#29394a','#9c151e','#998b7a','#e3b451','#477989','#d9c4ac']
       for(let i=0;i<4;i++){
          const l=i*128
          R(l,0,128,48,G(l,0,l,48,'#201718','#a18469','#332226'))
          for(let j=0;j<3;j++){
             const f=15+14*j
             for(let a=0;a<9;a++){
                const x=l+6+a*13.12,F=colors[(3*a+2*j+3*i)%7]
                if(i===1){
                   O(x+5,f-5,5.6,F);R(x-1,f-6,12,5,F);R(x-1,f-2,14,2,'#111a24')
                   word('N',x+5,f-5,6,'bold 6px Arial',cream)
                }else if(i===2){
                   for(let q=0;q<3;q++)R(x,f-11+3.7*q,12,3,colors[(a+q+j)%7])
                }else{
                   R(x+1,f-11,10,11,F);R(x+2,f-10,1,8,'#fff7')
                   R(x+1,f-11,10,1,cream);R(x+1,f-2,10,1,'#15101477')
                   if(i)word('NY',x+6,f-6,8,'bold 5px Arial',dark)
                   else love(x+6,f-6,.148)
                }
             }
             R(l+2,f,124,1,'#f5ca83');R(l+2,f+1,124,2,'#201816')
          }
       }
    }
    c.restore()
    return true
 }
 const signs=()=>tex(1024,1536,(c,R,O,G)=>{
   for(let start=0;start<faces.length;start+=6)panels.push(function shopLettering(){
     for(let i=start;i<min(start+6,faces.length);i++){
       const id=faces[i],[label,tint]=labels[id],x=(i%2)*512,y=(i>>1)*48
       if(window47(c,R,O,G,id,x,y))continue
       const f='#'+tint.toString(16).padStart(6,'0')
       R(x,y,512,48,f);R(x,y,512,48,G(x,y,x,y+48,'#0004','#ffffff0a','#0003'))
       c.textAlign='center';c.textBaseline='middle'
       c.font=(id==='adidas'?'bold 46px Arial':['aritzia','club','effy','citizen','seph','trade','lfx','scribner','gold','diamonds','stories'].includes(id)?'32px Georgia':'bold 33px Arial')
       const width=c.measureText(label).width
       c.save()
       c.translate(x+256,y+24);c.scale(max(1,min(4.8,385/width)),1);c.translate(-x-256,-y-24)
       c.fillStyle='#0008';c.fillText(label,x+257,y+26,468)
       c.fillStyle=['aritzia','trade','dealer','scribner','lfx','gold','diamonds','gems'].includes(id)?'#ffdba1':'#f6f4ed'
       c.fillText(label,x+256,y+24,468);c.restore()
     }
     raster(c)
   })
 },.34)
 // Twelve independent window tables, each 256 x 384. Painted stock sits
 // behind return walls, display shelves, brass frames and the door leaves.
 const windows=()=>tex(1024,1152,(c,R,O,G)=>{
    // The decommissioned striped transom tile now supplies a slab of
    // honed verde marble for the Goelet storefront. Long, oblique
    // mineral veins break into thin calcite branches in the dark matrix.
    function serpentine(){
       const rng=k.rng(60819)
       R(0,0,256,384,G(0,0,241,394,'#202c2a','#35403c','#252d2c','#414c48','#25302f'))
       function fracture(x,y,len,theta,thick,branches){
          let a=theta
          c.beginPath();c.moveTo(x,y)
          const branch=[]
          for(let j=0;j<len;j++){
             a+=(rng()-.5)*.594+(theta-a)*.177
             x+=Math.cos(a)*4.581;y+=Math.sin(a)*4.581
             c.lineTo(x+rng()*2.051,y+rng()*2.051)
             if(branches&&rng()<.085)branch.push([x,y])
          }
          c.lineWidth=thick*3.11;c.strokeStyle='#c7caba26';c.stroke()
          c.lineWidth=thick;c.strokeStyle=branches?'#b2b7af9f':'#abb9b48e';c.stroke()
          for(let [x,y] of branch)fracture(x,y,6+rng()*25,theta+(rng()-.511)*2.19,thick*.521,false)
       }
       for(let j=0;j<16;j++)fracture(-9,j*31-123,87,rng()*.257+.489,.479+1.034*rng(),true)
       for(let i=0;i<839;i++)R(256*rng(),384*rng(),.69+rng()*2.121,.52+rng(),i%2?'#c2d7c84a':'#0c1b1b98')
    }
    // Oblique, grain-filled strata. A second re-used display tile
    // carries the climbing wall across all facets, with clear ledges.
    function sandstone(){
       const rng=k.rng(57926)
       R(0,0,256,384,G(0,57,197,341,'#645247','#b4a28d','#846b56','#c1a991'))
       for(let i=-24;i<62;i++){
          const Y=i*8.433+rng()*5.26,angle=.812+.274*rng()
          let path=[[-4,Y]],off=0
          for(let p=0;p<=264;p+=4){
             off=.674*off+3.484*(rng()-.5)
             path.push([p,Y+p*angle+off+4.848*Math.sin(.057*p+Y*.043)])
          }
          c.beginPath();c.moveTo(-8,Y)
          for(let [x,y] of path)c.lineTo(x,y)
          const crack=i%6===0
          c.lineWidth=crack?7.4:1+rng()*2.52
          c.strokeStyle=crack?'#3322177c':i%3?'#3521143f':'#e9e0ca67'
          c.stroke()
          if(crack||i%3===0){
             c.translate(0,crack?3.53:1.149);c.lineWidth=crack?1.7:.7
             c.strokeStyle='#e2dfca99';c.stroke();c.translate(0,crack?-3.53:-1.149)
          }
       }
       for(let j=0;j<1647;j++){
          const x=rng()*256,y=rng()*384,d=.489+rng()*2.448
          R(x,y,d,.633+rng()*1.683,j%2?'#2e1c11a1':'#f7e1be83')
       }
    }
   // Reuse display 9 both for miniature watches and the campaign high
   // above 605. The large image is cropped to preserve the round dial.
   function watchCampaign(){
      R(0,0,256,384,G(0,182,252,297,'#111620','#2d4643','#0f1919','#050a0c'))
      c.save()
      c.translate(125,193);c.rotate(-.329)
      const steel=G(-81,0,71,0,'#263241','#ede8d8','#acb3b4','#384048','#a5abab','#525854','#f0e7cf')
      const bezel=G(-93,-92,91,71,'#9f9b88','#fffcf4','#536361','#fbffff','#9ca496','#282e32','#f8f4df','#605d52')
      const edge=G(-27,-88,41,100,'#313a40','#e7f1ed','#686e6e','#fff8e9','#3e4d4e')
      R(-49,-247,98,494,'#11181e')
      for(let i=-10;i<=10;i++){
         if(i>-3&&i<3)continue
         const y=i*24
         R(-48,y-12,96,22,steel)
         R(-48,y-12,96,1.4,'#eef3e9a1')
         R(-23,y-4,46,24,'#101916')
         R(-22,y-4,44,22,bezel)
         R(-21,y-4,41,1.4,'#f9f5e7')
      }
      R(-54,-103,108,206,steel)
      R(90,-12,17,24,edge)
      for(let i=-10;i<=10;i+=3)R(96,i,10,1.2,'#f2e7dba6')
      O(0,0,97,'#080f0f');O(0,0,95,bezel);O(0,0,92,edge)
      O(0,0,89,bezel);O(0,0,85,'#0b1919');O(0,0,84,edge)
      O(0,0,81,G(-81,-46,88,92,'#009274','#0d5149','#052c2d','#0a5046','#087066'))
      c.save()
      for(let j=0;j<60;j++){
         if(!(j%5)){
            R(-3.8,-75,7.6,16,'#162626');R(-3,-76,6,16,'#e7e3d3')
            R(-2,-75,3.4,14,'#fff');R(1,-74,1.4,13,'#87897f')
         }else R(-.63,-78,1.26,4.3,'#fffde9')
         c.rotate(pi/30)
      }
      c.restore()
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#edf1ed'
      c.font='bold 9px Georgia';c.fillText('CITIZEN',0,-38)
      c.font='6px Arial';c.fillText('AUTOMATIC',0,35)
      R(42,-8,16,15,'#d6d8cb');R(43,-7,14,13,'#091c1a')
      c.font='bold 10px Arial';c.fillText('24',50,0)
      for(let [a,b,w] of [[-.978,49,8],[.852,67,5],[2.357,72,1.4]]){
         c.save();c.rotate(a)
         R(1-w*.5,2-b,w,b+11,'#081a1c')
         R(-w*.5,-b,w,b+11,w<2?'#ffbd68':'#e3d9c4')
         if(w>2)R(-w*.38,4-b,w*.51,b-14,'#fff')
         c.restore()
      }
      O(0,0,5.1,bezel);O(0,0,1.7,'#071916')
      O(0,0,81,G(22,-73,-6,16,'#efffff4a','#fffdfa13','#eee0','#fff0'))
      c.restore()
   }
   function watch(x,y,rad){
     c.save();c.translate(x,y)
     R(-rad*.42,-rad*1.86,.84*rad,3.72*rad,G(-rad*.5,0,rad*.5,0,'#35312f','#dfcfb3','#47372f'))
     O(0,0,rad*1.1,'#151719');O(0,0,rad*1.06,G(-rad,-rad,rad,rad,'#5d4230','#fff3d7','#986039','#eee3d8'))
     O(0,0,rad*.93,G(0,-rad,0,rad,'#425666','#0a1214'))
     for(let n=0;n<12;n++){c.rotate(pi/6);R(-.021*rad,-rad*.85,.042*rad,.15*rad,'#eee4cf')}
     c.rotate(.97);R(-rad*.021,-rad*.65,.042*rad,rad*.67,'#fff3df');c.rotate(-1.95)
     R(-rad*.026,-rad*.45,.052*rad,rad*.5,'#dbbb87');O(0,0,rad*.07,'#f8e7bd');c.restore()
   }
   for(let j=0;j<12;j++)panels.push(function shopDisplay(){
     c.save();c.translate((j%4)*256,Math.floor(j/4)*384);c.beginPath();c.rect(0,0,256,384);c.clip()
     if(j===10){sandstone();c.restore();raster(c);return}
     if(j===11){serpentine();c.restore();raster(c);return}
     const id=j%6,wear=id<2
     R(0,0,256,384,G(0,2,18,375,'#141617','#8e8170','#352f2b','#13171d'))
     R(15,42,226,263,G(100,42,100,302,'#554737',wear?'#d2bea2':'#7a6d60','#493f36'))
     for(let i=0;i<8;i++){R(r()*242,9+r()*28,r()*9+4,2,'#ffe5a8');R(i*37,45,1.4,250,'#21160d33')}
     if(j===6||j===7){
       for(let i=0;i<6;i++)R(12+i*39,42,40,261,G(12+i*39,0,52+i*39,0,j===7?'#383634':'#807669','#b8a999','#66584b'))
     }else if(wear){
       for(let i=0;i<2;i++){
         let x=69+119*i,y=91+r()*23
         const fabric=['#ab8f64','#e5ddcd','#28363a','#903a27','#38476c','#242325'][(i+j*2)%6]
         R(x-19,y+81,15,117,'#242324');R(x+4,y+81,15,117,'#272828');R(x-6,y,12,22,'#ccba9d');O(x,y,13,'#ede0cd')
         c.fillStyle=G(x-41,0,x+39,0,'#282626',fabric,fabric,'#302b2a')
         c.beginPath()
         for(let [a,b] of [[-6,13],[-25,21],[-40,78],[-30,81],[-21,46],[-22,93],[22,93],[21,46],[31,81],[41,78],[24,21],[7,13],[0,21]])c.lineTo(x+a,y+b)
         c.fill();R(x,y+21,1,70,'#0005')
       }
       R(16,300,224,17,'#d0c6ad')
     }else if(id===3){if(j!==9)watch(128,175,65)}
     else if(id===4){
       R(26,44,204,284,G(26,0,230,0,'#bfac92','#63523e','#302922','#a89679'))
       for(let i=0;i<10;i++)R(26+i*22,44,1,284,'#141613')
       R(46,193,165,71,'#353330');R(46,192,165,3,'#d1bd9f')
     }else for(let l=0;l<3;l++){
        let y=128+l*84
        R(12,y-73,232,73,id===2?'#1d1714':'#221e22');R(12,y-75,232,3,'#ffd995')
        R(12,y,232,6,'#ccac77');R(12,y,232,2,'#f8e5c6')
        for(let f=0;f<5;f++){
           const x=38+45*f
           if(id===2){
             O(x,y-21,18,G(x-19,0,x+19,0,'#66594e','#c9b99d','#958472'))
             R(x-9,y-44,18,19,'#b7a58d')
             for(let m=-7;m<8;m++)O(x+m*1.7,y-36+18*Math.cos(m/5),1+r()*.83,r()<.35?'#fff7d7':'#eec070')
             O(x,y-16,3,'#fff')
           }else for(let i=0;i<4;i++){
              const h=r()*33+23
              R(x+10*i-18,y-h,8,h,['#d2484f','#c79c8c','#fae5d6','#ae353f','#cf8a79'][Math.floor(r()*5)])
              R(x+10*i-18,y-h,8,7,'#090812');R(x+10*i-16,y-h+7,1,h-7,'#fff8')
           }
        }
     }
     // A faint opposing facade and cool sky glare over the interior lights.
     R(0,0,256,384,G(0,0,33,384,'#8eb3db73','#8099b532','#859bad23','#17171d47'))
     for(let q=0;q<7;q++)for(let j=0;j<8;j++)R(q*42,j*38-5*q,25,24,r()<.48?'#27364732':'#bfcddd1c')
     if(j===9)watchCampaign()
     c.restore()
   raster(c)
   })
 },.47,.16)
 // Keep the same seeded painter across LOD changes. A cancelled
 // approach can resume at the next complete sign or display case.
 const panels=[]
 function raster(c){k.raster?.(c)}
 function nextPanel(){
   const paint=panels.shift()
   if(paint)paint()
   if(panels.length)k.phases(nextPanel)
 }
 function shops(){
   k.phases(function shopSignage(){
     kit.signs??=signs()
     nextPanel()
   },function signsReady(){
     k.prepare?.queueTexture?.(kit.signs.map)
   },function shopWindows(){
     kit.windows??=windows()
     nextPanel()
   },function windowsReady(){
     k.prepare?.queueTexture?.(kit.windows.map)
   })
 }
 const smoke=window.CityShops?.coverGlass?.(k)??new T.MeshStandardMaterial({
   transparent:true,opacity:.161,roughness:.235,depthWrite:false,color:0x334859})
 const kit={smoke,walls,shops,chrome:k.mat(0xabaaa2,.31,.59),metal:k.mat(0x444a50,.29,.5),
   gold:k.mat(brass,.29,.48),light:new T.MeshStandardMaterial({color:0xcfe0dc,emissive:0xadccdb,emissiveIntensity:.52,metalness:.18,roughness:.17,flatShading:true})}
 k.phases(function publishCladding(){cache.set(k,kit)})
 return kit
}
const hoard=[[38.4,202.65],[113.38,202.65],[113.38,261.55],[38.4,261.55]]
const lamps=[[113.82,187.34],[113.82,198.99]]
// Flagstone infill where the survey stops short of the storefronts.
// Adjacent rectangles share only an edge. The regular sidewalk wins by 4 mm.
const aprons=[
 [113,43,115,103.6],[142.8,43.45,144.2,104.9],
 [52.9,103.6,115,105.16],[142.8,104.9,174.6,106.2],
 [113,122.96,115.1,183.5],[142,122.56,145,183.5],
 [8.2,183.5,115.1,185.69],[142,183.5,190,184.9],
 [38.2,200.28,115.2,202.73],[113.2,202.73,115.2,261.43],
 [38.32,261.43,115.2,265.31],[143,202.64,144.97,260.3]
]
function walk(x,z){
 const u=x+this.cx,v=z+this.cz
 for(const [a,b,c,d] of aprons)if(u>=a&&u<=c&&v>=b&&v<=d)return this.height(...world(u,v))-.004
 return null
}
function init(k,b){
 window.CityDoorCut?.(k,b,this,[{id:1034507,cutReach:1.943,trim:0x282b30,h:4.863,head:4.076}])
 frame()
 ;[this.cx,this.cz]=relative([b.x,b.z])
 this.height=k.height||(()=>0)
 this.walls=[hoard,...lamps.map(([x,z])=>[[x-.26,z-.26],[x+.26,z-.26],[x+.26,z+.26],[x-.26,z+.26]])].map(ring=>ring.map(p=>{
   const [x,z]=world(...p);return rotate(x-b.x,z-b.z,-b.ry)
 }))
}
function build(k,b,lod){
 frame()
 const near=lod===0,mid=lod<2,M=materials(k),{T,box:B,plane:P,group:G}=k,rand=k.rng(580)
 const h=(x,z)=>k.height?.(...world(x,z))||0
 const matrix=new T.Matrix4(),quad=new T.PlaneGeometry(1,1),uv=quad.attributes.uv
 function card(m,x,y,z,w,d,u0,v0,u1,v1){
   uv.setXY(0,u0,1-v0);uv.setXY(1,u1,1-v0);uv.setXY(2,u0,1-v1);uv.setXY(3,u1,1-v1)
   matrix.makeScale(w,d,1).setPosition(x,y,z);k.add(quad,m,matrix)
 }
 function sign(id,x,y,z,w,d){
   const n=faces.indexOf(String(id)),u=(n%2)*512,v=(n>>1)*48
   card(M.signs,x,y,z,w,d,(u+3)/1024,(v+2)/1536,(u+509)/1024,(v+46)/1536)
 }
 function view(j,x,y,z,w,d){
   if(j===10)j=4
   let u=j%4*256,v=Math.floor(j/4)*384
   card(M.windows,x,y,z,w,d,(u+3)/1024,(v+3)/1152,(u+253)/1024,(v+381)/1152)
 }
 function run(a,d,fn){
   const [x,z]=a,[u,v]=d,w=Math.hypot(u-x,v-z)
   if(w<.025)return
   G((x+u)*.5,0,(z+v)*.5,-Math.atan2(v-z,u-x),()=>fn(w,t=>h((x+u)*.5+t*(u-x)/w,(z+v)*.5+t*(v-z)/w)))
 }
 function arch(x,y,z,a,r,depth,c,count=16,start=0,end=pi){
   const step=(end-start)/count
   for(let i=0;i<count;i++){
     const f=start+(i+.5)*step
     B(x+a*Math.cos(f),y+r*Math.sin(f),z,Math.hypot(a*Math.sin(f),r*Math.cos(f))*2*Math.sin(step/2)+.014,depth,depth,c,0,0,Math.atan2(-r*Math.cos(f),a*Math.sin(f)))
   }
 }
 // The near-only story fronts follow the existing BIN edges and local
 // grade. Every case sits behind that line. Lightboxes share the fashion
 // strip and retain the painted window sheet as the offline fallback.
 const beam=k.section?.plane===P?k.section:(x,y,z,w,h,d,c,mask,a,b,r)=>B(x,y,z,w,h,d,c,a,b,r)
 const lettering=near&&window.CityShops?.lettering?.(k)
 const strip=near&&typeof Image!=='undefined'&&window.CityFashionStrip?.(k)
 const sides=[-1,1],half=pi*.5,rich=near&&!k.eco
 const {sin,cos,hypot,atan2}=Math
 let studio
 function title(word,x,y,z,w,h,c=0xe1d9ca,font=3){
    lettering?.(word,x,y,z,w,h,font,c)
 }
 function poster(id,x,y,z,w,h){
    beam(x,y,z-.054,w+.078,h+.068,.094,iron,15)
    if(strip&&!strip.failed){
       const [u,v,U,V]=strip.uv(id,w/h)
       card(strip.lightbox(),x,y,z,w,h,u,1-V,U,1-v)
    }else view(id%2,x,y,z,w,h)
 }
 function outfit(x,y,z,angle,cut,color,pants,size=1){
    if(rich&&(studio||=window.CityFifthAtelier?.(k))){
       studio.outfit(x,y,z,angle,cut,color,pants,size)
       return
    }
    G(x,y,z,angle,()=>{
       const skirt=cut==='gown'||cut==='cocktail'
       beam(0,1.193,0,.452,.577,.268,color,31)
       beam(0,1.517,0,.084,.185,.109,pale,19)
       k.rod(0,1.586,0,0,1.844,.03,.105,pale,7)
       if(skirt)beam(0,.743,0,.527,.589,.322,color,31)
       for(let s of sides){
          beam(s*.128,.482,0,.164,.927,.205,pants,31,0,0,.047*s)
          beam(s*.139,.085,.06,.174,.104,.274,iron,31)
          beam(s*.281,1.103,.013,.103,.63,.142,color,31,0,0,.135*s)
          beam(s*.323,.733,.028,.081,.201,.093,stone,31)
       }
    })
 }
 // A neighbouring tenant may stop shallower. Carry the side liner
 // back to the room on oblique sight lines, clear of the casing face.
 function returnWall(s,w,lo,hi,d){
    P(s*(w*.5-.013),(hi+lo)*.5,-d*.5-.068,d,hi-lo,0x343230,-s*half)
 }
 function rear(x,low,hi,z,w,seed,salon,center=x,W=w){
    const h=hi-low
    if(!window.CityShopDepth?.bay?.(k,x,low+h*.5,z,w,h,{x:center,w:W,h,j:8,salon,entrySide:0,seed}))
        view(salon===8?1:salon===28?3:4,x,low+h*.5,z,w,h)
 }
 function pair(x,low,w,cap,z,steel=M.chrome,pad=.147){
    const H=min(cap-low-.067,2.893),Y=low+.5*H,span=min(2.187,w-.273)
    beam(x,Y,z+.032,.053,H,.116,steel,19)
    beam(x,low+.054,z+.018,w,.134,.111,steel,20)
    beam(x,low+H,z+.024,w,.119,.122,steel,28)
    for(let s of sides){
       beam(x+s*span*.5,Y,z+.034,.078,H,.112,steel,19)
       beam(x+s*.147,low+1.278,z+.203,.039,1.223,.041,steel,31)
       for(let h of [.733,1.776])beam(x+s*.147,low+h,z+pad,.032,.036,.155,steel,19)
       if(rich){
          beam(x+s*span*.304,low+H-.087,z-.018,.322,.083,.096,iron,28)
          title('PULL',x+s*span*.256,low+1.538,z+.104,.221,.086)
       }
    }
 }
 // The projecting letters sit off the curtain wall without a painted
 // panel. Individual angled strokes keep a real depth at grazing views.
 let scarlet
 function ember(){
    if(!scarlet){
       scarlet=k.shared.fifthScript||=new T.MeshStandardMaterial({color:0xce101f,emissive:0xae0812,emissiveIntensity:.81,roughness:.49})
    }
    return scarlet
 }
 function brush(x,y,z,w){
    ember()
    G(x,y,z,0,()=>{
       // Each point is relative to the width of the freestanding sign.
       function draw(thick,...points){
          for(let i=2;i<points.length;i+=2){
             const a=points[i-2],b=points[i-1],u=points[i],v=points[i+1],angle=atan2(v-b,u-a)
             beam(w*(u+a)*.5,w*(b+v)*.5,.0031*i,w*(hypot(u-a,v-b)+thick*.394),thick*w,.157,scarlet,31,0,0,angle)
          }
       }
       draw(.049,-.49,-.22,-.419,.051,-.366,.235)
       draw(.058,-.305,-.254,-.261,-.063,-.154,.255)
       draw(.041,-.511,-.021,-.161,.036)
       draw(.048,.049,-.224,.202,.231,.23,-.098,.477,.203,.382,-.277)
       draw(.024,-.001,-.133,-.118,.034,-.121,.076,-.094,.127,-.06,.145,-.024,.133,-.024,.084,-.089,.026,-.163,-.035,-.188,-.101,-.157,-.143,-.109,-.129,-.002,-.038)
    })
 }
 function floorNumber(i,x,y,z){
    const line={2:[-.278,.389,-.156,.501,.145,.502,.255,.383,.257,.158,-.278,-.31,-.278,-.477,.291,-.477],
       3:[-.255,.493,.144,.493,.267,.359,.267,.102,.127,-.003,-.067,-.003,.157,-.003,.277,-.124,.277,-.344,.15,-.469,-.27,-.469],
       4:[.192,-.481,.192,.486,.089,.486,-.328,-.187,.309,-.187]}[i]
    for(let j=2;j<line.length;j+=2){
       const a=line[j-2],b=line[j-1],u=line[j],v=line[j+1],A=atan2(v-b,u-a)
       for(let s of sides)P(x+(a+u)*.879-s*.036*sin(A),y+(b+v)*.879+s*.036*cos(A),z+.0031*j,hypot(a-u,b-v)*1.761+.01,.027,M.light,0,0,A)
    }
 }
 // Narrow, deep jewellers' cases at 15, 16 and 47th Street. Every
 // bench combines a luminous tray, brass stand and layered stock. Tiny
 // stones share the shop sheet. Hero necklace busts turn in real space.
 function bench(x,f,w,n,type){
    const watch=type===3,H=f+.594,W=w-.124,alt=n%3,key=n%7
    const edge=watch?M.chrome:M.gold,velvet=watch?0x162630:alt===1?0x45302e:0x191717
    const main=watch?0x2e3c46:alt===0?0xa3937a:alt===1?0x51362a:0x342938
    const warm=alt===1?0xd3bfa9:0xdcd5ca
    beam(x,f+.274,-.551,W,.621,.821,main,19)
    beam(x,H,-.494,W+.039,.081,.882,edge,28)
    beam(x,H+.039,-.474,W,.039,.802,warm,20)
    for(let s of sides)beam(x+s*W*.46,H+.537,-.232,.029,1.114,.036,edge,19)
    function row(j,u,y,z,a,h,c){
       const l=(j%4)*256,t=Math.floor(j/4)*384+55+84*c
       card(M.windows,u,y,z,a,h,(l+14)/1024,t/1152,(l+242)/1024,(t+77)/1152)
    }
    for(let t=0;t<(rich?3:2);t++){
       const y=H+.249+t*.314,z=-.739-t*.032
       if(watch){
          beam(x,y,z-.041,W*.952,.322,.066,velvet,19)
          for(let i=0;i<5;i++){
             const p=x+(i-2)*W*.176
             view(t%2?3:9,p,y,z+.016,W*.127,.281)
          }
       }else{
          row(alt===1?8:2,x,y,z,W*.937,.312,t)
       }
       beam(x,y-.151,z+.083,W*.976,.029,.224,edge,28)
       P(x,y-.132,z+.203,W*.93,.016,M.light)
    }
    const y=H+1.099,v=alt===0?.589:.742
    beam(x,y,-.492,W,.057,.707,main,28)
    beam(x,y+.007,-.138,W,.041,.074,edge,28)
    P(x,y-.024,-.132,W*.952,.014,M.light)
    // Upright bevelled velvet busts sit on wood plinths.
    function bust(u,d,scale,col,turn){
       G(u,y+.046,d,turn,()=>{
          const a=.183*scale,b=.416*scale
          beam(0,b*.083,0,a*1.738,b*.16,a*1.164,main,23)
          const geo=new T.BufferGeometry(),p=[],idx=[]
          const shape=[[-.52,.172,.42],[-.67,.57,.623],[-.96,.797,.397],[-.542,.871,.158],[-.453,1,.039]]
          for(let [x,h,z] of shape){
             const m=p.length/3
             p.push(x*a,h*b,z*a, 0,h*b,z*a+.036, -x*a,h*b,z*a)
             if(m)idx.push(m-3,m-2,m,m-2,m+1,m,m-2,m-1,m+1,m-1,m+2,m+1)
          }
          geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
          geo.setIndex(idx)
          k.add(geo,col)
          for(let s of sides){
             const x=s*a*.477
             P(x*.491,b*.678,.141,.012,b*.55,edge,0,0,-.441*s)
          }
          P(0,b*.416,.154,.055,.058,edge,0,0,pi*.25)
          P(0,b*.43,.158,.031,.034,M.light,0,0,pi*.25)
       })
    }
    if(watch){
       const u=x+(alt-1)*W*.193
       beam(u,y+.435,-.498,W*.524,.843,.092,velvet,31)
       view(n%2?3:9,u,y+.437,-.437,W*.496,.785)
       for(let s of sides)beam(x+s*W*.397,y+.13,-.207,W*.119,.244,.139,warm,23)
    }else if(rich){
       bust(x,-.506,1.307,alt===2?velvet:warm,.097)
       for(let s of sides)bust(x+s*W*.303,-.432,s>0?.96:.823,alt===2?warm:velvet,-s*.377)
    }else row(alt===1?8:2,x,y+.211,-.547,W*.922,.389,key%3)
    const height=H+1.2+v
    if(rich)for(let i=0;i<3;i++){
       const u=x+(i-1)*W*.302
       beam(u,H+.103,-.209,W*.23,.083,.244,velvet,23)
       row(n%2?2:8,u,H+.22,-.236,W*.218,.169,i)
       P(u,H+.14,-.068,.111,.062,M.light)
       beam(u,height-.114,-.387,.164,.139,.163,0x282420,27)
       P(u,height-.179,-.376,.136,.093,M.light,0,1.137)
    }
    beam(x,height-.027,-.493,W,.101,.807,velvet,28)
    beam(x,height-.079,-.161,W*.956,.037,.064,M.light,24)
    if(alt!==1&&W>1.218&&lettering){
       const pane=watch?0x142333:[0x762423,0x243659,0x154037][alt]
       const label=watch?['TRADE','BUY & SELL','REPAIRS'][alt]:['WE BUY GOLD','ESTATE','GIA DIAMONDS','JEWELRY','REPAIRS','SILVER','EXCHANGE'][key]
       const y=height-.243,W0=min(1.429,W*.687)
       beam(x,y,-.143,W0,.253,.067,edge,31)
       P(x,y,-.097,W0-.033,.216,pane)
       title(label,x,y,-.081,W0*.851,.132,0xfef1da,1)
    }
    P(x,f+1.327,.001,W+.066,2.694,M.smoke)
 }
 // 589 Fifth. The sales volume turns around E 48th as a single four-
 // level glass prism. Clear glass, recessed shelves, slab edges and
 // brushed silver panels replace a red strip / one oversized window.
 function modes589(w,base,top,sample,side){
    const cap=top-1.22,edge=w*.5,office=side?w/3:0
    const left=office-edge,width=w-office,center=office*.5,N=side?15:11,pitch=width/N
    const low=min(sample(left),sample(edge),base)-.024
    const levels=[low,base+3.629,base+6.838,base+10.064,cap]
    const corner=side?1:-1,entry=side?edge-pitch*4:left+pitch*4
    const silver=0xbfc0bb,nickel=0x6f736e,deck=0x373536,walnut=0x765137
    const at=j=>left+pitch*j
    function shell(){
       P(0,(top+low-1.78)*.5,-1.934,w,top-low+1.78,iron)
       beam(0,top-.572,.145,w,1.305,.491,silver,31)
       beam(0,cap+.062,.354,w,.164,.112,0x828988,28)
       const count=side?24:11
       for(let i=1;i<count;i++)P((i/count-.5)*w,top-.569,.403,.018,1.121,M.metal)
       if(side){
          const x=-edge+.5*office,f=sample(x)
          G(x,0,0,0,()=>{
             shop('589',office,f,base+6.433,u=>sample(x+u),false)
             const h=cap-base-6.428
             beam(0,cap-h*.5,.009,office-.05,h,.431,silver,19)
             for(let i=0;i<7;i++)for(let l=0;l<3;l++){
                const H=h/3,j=(i-3)*office/7
                P(j,cap-(l+.5)*H,.238,office/7-.046,H-.036,i===6&&l===2?0xabaea9:i%2===0?0xc0c2c1:0xb9bab8)
             }
          })
       }
       for(let j=0;j<=N;j++){
          const end=!j||j===N,x=at(j)+(!j?.091:j===N?-.091:0),f=sample(x)-.319
          const col=end?.193:j%3===0?.109:.056
          beam(x,(cap+f)*.5,.021,col,cap-f,.338,end?M.chrome:nickel,19)
          if(rich)P(x,(cap+f)*.5,.218,col*.419,cap-f-.046,silver)
       }
       if(!side)beam(-edge-.137,(cap+low)*.5,.167,.292,cap-low+.341,.335,nickel,19)
       // The divided plane glances back at the opposite street. Avoid a
       // second plane immediately over the paired door stiles.
       for(let i=0;i<4;i++){
          let a=levels[i],b=levels[i+1],H=b-a
          if(i)beam(center,a-.144,-.73,width,.254,1.921,deck,28)
          beam(center,b-.256,-.624,width-.039,.076,1.415,0x827c6f,24)
          beam(center,b-.303,-.313,width-.171,.048,.155,M.light,24)
          if(i){
             beam(center,a+.879,-.418,width-.104,.057,.159,iron,28)
             P(center,(b+a)*.5,.059,width-.031,H,M.smoke)
          }
       }
       for(let j=0;j<N;j++){
          const x=at(j+.5),door=abs(x-entry)<pitch-.012,f=sample(x)+(door?.036:.169)
          beam(x,f-.474,-.861,pitch-.003,.949,1.926,door?ash:silver,20)
          if(door)pair(x,f,pitch,levels[1],.044)
          else P(x,(levels[1]+f)*.5,.058,pitch-.063,levels[1]-f,M.smoke)
          if(rich)for(let i=1;i<=4;i++){
             const y=levels[i]-.373
             beam(x,y,-.876,.18,.115,.18,deck,27)
             P(x,y-.062,-.876,.118,.118,M.light,0,half)
             if(i<4)P(x,levels[i]+.44,-.428,.029,.892,M.metal)
          }
       }
       brush(entry+corner*pitch*.329,base+4.879,.44,4.056)
       for(let i=0;i<3;i++)k.night?.shop?.(left+(i+.5)*width/3,base+2.214,.182,width/3,0xffe5c5,.656)
    }
    function floors(){
       for(let i=0;i<4;i++){
          const seed=(side?847:593)+31*i,y=levels[i],h=levels[i+1]-.103-y
          // Coherent left and right wings keep each lease a single room.
          const n=side?3:2
          for(let j=0;j<n;j++){
             const a=left+(j+.5)*width/n
             rear(a,y,y+h,-1.679,width/n,seed+11*j,8)
             if(rich){
                beam(a+pitch,y+h*.48,-1.381,.24,h,.24,silver,19)
                beam(a,y+h*.871,-1.338,width*.756/n,.039,.092,M.light,24)
             }
          }
          if(!i)continue
          // White neon numerals are visible through the return glass.
          if(side){
             const x=at(4)
             beam(x,y+h*.5,-.794,2*pitch-.114,h,.115,0x30312f,19)
             P(x,y+h*.5,-.709,1.788,2.459,deck)
             floorNumber(i+1,x,y+h*.5,-.591)
          }
          // Open rails and linen dividers are visible above the lintels.
          const x=side?at(9):at(i%2===1?6:2)
          beam(x,y+1.704,-.974,pitch*2.3,.045,.064,iron,28)
          for(let s of sides)beam(x+pitch*s,y+.867,-.972,.047,1.701,.062,M.chrome,19)
          if(rich)for(let l=-6;l<=6;l++){
             const tone=[0xd3d0c2,0xb49c86,walnut,0x443737,0x687077,iron,0xb4ab96][(4+i+((l+6)>>1))%7]
             const h=.714+(l*l%3)*.095,u=x+l*.247
             P(u,y+1.587,-.959,.021,.196,M.chrome)
             beam(u,y+1.516-h*.5,-.926,.191,h,.319,tone,31,-.43)
          }
       }
       // A single poster per face. Keep the campaign free of rail ends.
       if(side)poster(4,at(1.5),base+6.76,-.479,pitch*2.48,6.132)
       else poster(5,at(9.5),base+5.122,-.295,pitch*1.624,2.732)
    }
    function models(){
       for(let i=0;i<2;i++)k.phases(function salesCase(){
          const x=side?at(i?9.5:4.5):at(i?7:1.5),W=pitch*(i?2.333:1.843),y=sample(x)+.155
          const lift=.182+i*.197
          beam(x,y+lift*.5,-.762,W,lift,1.212,i?walnut:0xc3b6a0,23)
          beam(x,y+lift+.014,-.766,W+.046,.066,1.233,i?ink:stone,31)
          outfit(x-.27,y+lift+.051,-.761,i?-.236:.388,
            side?(i?'suit':'puffer'):i?'trench':'cocktail',side?(i?0x48525a:0xb03827):i?0xa4826a:0x432c25,i?ink:0x363b41)
          if(i)outfit(x+.608,y+lift+.051,-.918,-.019,side?'jacket':'lounge',0xe6dac7,side?0x344459:0x675c52,.918)
          if(!i&&!side){
             beam(x+.778,y+.517,-.567,.736,.697,.69,0xc3b6a0,31)
             studio?.bag?.(x+.778,y+.876,-.537,.287,0x6a3025,brass,.408,.259,.143)
          }
       })
       // Lit low cabinets of folded stock on the quiet end.
       k.phases(function lowShelves(){
       const x=side?at(6.45):at(9.5),f=sample(x)
       for(let s of sides){
          const a=x+s*pitch*.384,y=f+(s>0?.816:.543)
          beam(a,(y+f)*.5,-.672,pitch*.752,y-f,.888,silver,23)
          beam(a,y,-.672,pitch*.779,.055,.92,0xbcb1a5,31)
          for(let i=0;i<3;i++)for(let j=0;j<3+i;j++){
             const col=[0xcabcaa,0x746555,0x5a666d,iron][(i+s+1)%4]
             beam(a+(i-1)*.438,y+.063+j*.068,-.629,.412,.063,.396,col,23,.038*(j-i))
          }
       }
       })
    }
    k.phases(shell,floors,models)
 }
 // Shallow cut-stone arch. The inside reveal, the spandrel above
 // and the projecting architrave have distinct normals and depths.
 function stoneArch(x,spring,cap,rise,R){
    const count=rich?14:9
    function band(curve,mat,back=false){
       const geo=new T.BufferGeometry(),pos=[],ind=[]
       for(let i=0;i<=count;i++){
          const t=i*pi/count
          pos.push(...curve(cos(t),sin(t)))
          const a=i*2
          if(i)ind.push(...(back?[a,a-1,a-2,a,a+1,a-1]:[a-2,a-1,a,a-1,a+1,a]))
       }
       geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
       geo.setIndex(ind)
       k.add(geo,mat)
    }
    band((u,v)=>[x+u*R,spring+rise*v,.142,x+u*R,cap,.142],0xcebfaa)
    band((u,v)=>[x+u*R,spring+rise*v,.257,x+u*R,spring+rise*v,-.412],0x918373,true)
    band((u,v)=>[x+u*R,spring+rise*v,.259,x+u*(R+.144),spring+(rise+.146)*v,.208],pale)
    if(rich){
       band((u,v)=>[x+u*(R+.166),spring+(rise+.17)*v,.19,x+u*(R+.19),spring+(rise+.198)*v,.185],ash)
       for(let i=2;i<count;i+=2){
          const t=i*pi/count
          P(x+(R+.089)*cos(t),spring+(rise+.076)*sin(t),.268,.018,.161,0x817461,0,0,t-half)
       }
    }
    const y=spring+rise+.12
    beam(x,y,.257,.418,.454,.226,stone,31)
    beam(x,y-.097,.361,.253,.391,.151,pale,31)
    beam(x,y+.137,.419,.158,.161,.153,0xb1a086,31,0,0,pi*.25)
 }
 function cosmetics(x,floor,cap,w,n,side){
    const pink=0xc26c63,lip=0xb12243,cream=0xefd9bb,gilt=0xbb9967
    const y=floor+.804,left=n%2===0?-1:1,hero=!side&&n===0
    const bg=left>0?0x463236:0x30272a,C=w*.442
    const shade=[pink,cream,lip,gilt,0xc79c80,0x984442,0xead9d7]
    const x1=x+left*w*.222,x2=x-left*w*.211
    const motto=['FRAGRANCE','SKIN CARE','MAKEUP','LIP COLOR','B E A U T Y','SERUMS'][(n+(side?3:0))%6]
    beam(x,floor+.339,-.646,w-.142,.674,1.043,ink,19)
    beam(x,y-.072,-.622,w-.121,.103,1.05,0xd1c3b6,31)
    beam(x1,y+.991,-.776,C,2.028,.714,ink,31)
    // First corner lightbox, then low, illuminated product furniture.
    if(hero)poster(2,x1,y+1.018,-.309,C-.077,1.948)
    else{
       const mid=side&&n%3===1
       const h=mid?1.525:1.931,high=y+h
       const labels=['CREAM','LIP','BROW','GLOW','PARFUM']
       // The same shelf art is cropped to each tier. 3D tester bottles
       // and continuous edge lights catch the window as you walk by.
       const x0=5%4*256,v0=384
       card(M.windows,x1,y+h*.5,-.384,C-.104,h,(x0+14)/1024,(v0+52)/1152,(x0+239)/1024,(v0+304)/1152)
       for(let l=0;l<3;l++){
          const a=y+l*h/3
          beam(x1,a,-.311,C-.068,.092,.188,ink,28)
          P(x1,a+.034,-.209,C-.092,.018,M.light)
          if(rich&&l<2)title(labels[(n+l)%5],x1,a-.009,-.197,.425,.048,0xefeae7,0)
       }
       if(mid){
          P(x1,high+.239,-.374,C-.073,.405,bg)
          title('NEW',x1,high+.231,-.335,.679,.195,0xf4e4da,1)
       }
    }
    beam(x1,y+2.016,-.596,C+.011,.204,.849,ink,27)
    title(motto,x1,y+2.016,-.153,C*.848,.127,0xfff7f0,0)
    const alt=n%3===2
    beam(x2,y+.539,-.893,C-.026,1.106,.526,alt?bg:ink,23)
    for(let j=0;j<4;j++){
       const a=y+.167+j*.314
       beam(x2,a,-.601,C,.243,.573,(j+n)%2===0?pink:0xf0e4d5,23)
       beam(x2,a+.126,-.573,C+.013,.059,.624,ink,23)
       P(x2,a+.091,-.298,C-.081,.017,M.light)
       if(rich)for(let l=0;l<6;l++){
          const col=shade[(4*n+2*l+j)%7]
          const p=x2+(l-2.5)*C*.151,H=(j===3?.31:.082)+.03*((l+n*j)%3),W=l%2?.086:.113
          beam(p,a+.159+H*.5,-.394,W,H,.122,col,23)
          beam(p,a+.163+H,-.395,W+.016,.043,.131,l%2?M.gold:ink,23)
          P(p,a+.119+H*.591,-.327,.053,.029,M.light)
       }
    }
    const block=y+1.837
    beam(x2,block,-.764,C*.943,.462,.146,bg,31)
    title(n%2?'S E P H O R A':'BEAUTY',x2,block,-.677,C*.823,.114,0xf9efe6,3)
    for(let s of sides)beam(x2+s*C*.421,block+.474,-.782,.018,cap-block+.116,.018,iron,19)
    P(x,(floor+cap)*.5,-.027,w-.051,cap-floor,M.smoke)
 }
 function fifth580(w,base,top,sample,side){
    const width=side?w/3:w,edge=w*.5,left=edge-width,N=side?6:7,pitch=width/N
    const R=(pitch-.855)*.5,rise=1.193,spring=top-2.193,y=base+4.151
    const rim=0x332f2c
    const xAt=i=>left+(i+.5)*pitch
    function stonework(){
       beam(edge-.5*width,top-.102,.171,width,.23,.456,stone,28)
       beam(edge-.5*width,top-.256,.278,width,.086,.351,pale,28)
       P(edge-.5*width,top-5.241,-1.907,width,11.355,iron)
       if(side)G(edge-.5*width,0,0,0,()=>returnWall(-1,width,base-1.631,top,2.063))
       if(!side)beam(-edge-.217,top-4.366,.212,.461,8.896,.479,stone,19)
       for(let j=0;j<=N;j++){
          if(!side&&j===5)continue
          const end=!j||j===N,x=left+j*pitch+(!j?.168:j===N?-.168:0)
          const f=sample(x),H=top-f+.227,d=end?.558:.871
          beam(x,top-.5*H,-.12,d,H,1.031,stone,19)
          beam(x,top-.5*H,.371,d*.726,H,.169,pale,19)
          beam(x,f+.236,.138,d+.107,.86,.87,rim,23)
          beam(x,f+.643,.164,d+.119,.157,.901,0x5a544e,31)
          beam(x,spring-.165,.207,d+.192,.232,.734,pale,31)
          beam(x,spring-.367,.161,d+.098,.163,.668,0xb0a08b,31)
          for(let s of sides){
             const u=x+s*d*.239,h=spring-f-1.205
             beam(u,f+.687+h*.5,.493,d*.153,h,.148,stone,19)
             beam(u,top-.794,.441,d*.182,1.438,.248,0xc9bca7,31)
             beam(u,top-.218,.514,d*.158,.227,.188,pale,31,0,0,pi*.25)
          }
          if(rich){
             for(let i=0;i<6;i++)P(x,f+.858+i*.874,.468,d*.722,.013,0x8d8270)
             P(x,top-.921,.469,.121,1.448,0x89785e)
             beam(x,top-.568,.509,.077,.927,.063,pale,19)
             beam(x,top-1.05,.514,.173,.172,.144,pale,31,0,0,pi*.25)
          }
       }
       for(let j=0;j<N;j++){
          if(!side&&(j===4||j===5))continue
          const x=xAt(j),f=sample(x)
          stoneArch(x,spring,top-.135,rise,R)
          const W=2*R,H=spring+rise-y
          P(x,y+H*.5,-.655,W,H,0x1e252a)
          P(x,y+H*.5,-.133,W,H,M.smoke)
          for(let l=-1;l<=1;l++){
             beam(x+l*W*.254,y+H*.5,-.084,.063,H,.253,iron,19)
             P(x+l*W*.254,y+H*.5,.052,.018,H,tin)
          }
          for(let l=0;l<2;l++)beam(x,spring-.042-.851*l,-.066,W,.056,.289,iron,28)
          const isShop=side||j<4
          beam(x,y,-.013,W,.762,.369,ink,28)
          if(isShop)sign('seph',x,y,.191,W-.094,.507)
          else title('D I A M O N D S',x,y,.19,W-.396,.29,0xcdb486)
          for(let s of sides){
             beam(x+s*(R-.05),(y+f)*.5,-.379,.106,y-f+.246,1.123,ink,19)
             beam(x+s*(R-.171),(y+f)*.5,.013,.068,y-f+.238,.102,M.chrome,19)
          }
       }
    }
    function makeup(){
       for(let j=0;j<N;j++){
          if(!side&&(j===4||j===5))continue
          const x=xAt(j),door=!side?j===2:j===N-3,merchant=!side&&j===6
          const f=sample(x)+(door?.046:.186),cap=y-.355,W=R*2
          rear(x,f,cap,-1.281,W,268+41*j,merchant?28:31)
          beam(x,f-.563,-.57,W,1.138,1.426,door?0xa99d88:rim,20)
          if(door){
             pair(x,f,W,cap,-.24,ink)
             P(x,(f+cap)*.5,-.331,W,cap-f,M.smoke)
             beam(x,cap-.239,-.367,W,.374,.274,ink,28)
             title('S E P H O R A',x,cap-.225,-.217,1.888,.208,0xf0ece5)
             for(let s of sides)for(let l=0;l<6;l++)P(x+s*(R-.287),f+.188+l*.463,-.083,.177,.227,l%2?ink:0xece4d8)
          }else if(merchant){
             for(let s of sides)bench(x+s*W*.234,f,W*.439,j+s,2)
          }else cosmetics(x,f,cap,W-.271,j,side)
          beam(x,cap-.056,-.626,W,.096,1.22,ink,24)
          beam(x,cap-.101,-.338,W-.291,.052,.064,M.light,24)
          k.night?.shop?.(x,f+2.063,.129,W,merchant?0xffdfb0:0xffdfda,.653)
       }
    }
    function lobby(){
       const x=xAt(4.5),W=pitch*2-.842,f=sample(x)
       G(x,0,0,0,()=>{
          entrance580(W,f,u=>sample(x+u))
          rear(0,f,top,-1.653,W,581,10)
          beam(0,f-.514,-.675,W,1.083,1.736,stone,20)
          if(rich){
             for(let i=0;i<3;i++){
                const z=-.244-.512*i
                beam(0,f+2.918,z,W-.349,.061,.106,M.light,24)
             }
             for(let s of sides){
                const x=s*W*.432,u=x+.038*s
                beam(x,f+1.433,.211,.108,2.927,.285,M.chrome,19)
                beam(u,f+1.634,.314,.167,.269,.144,iron,31)
                P(u,f+1.684,.394,.086,.066,M.light)
             }
             beam(0,f+2.767,-.488,W,.097,1.637,0x968978,24)
          }
          const H=top-f-5.732
          beam(0,f+3.377,-.184,W,1.219,.781,0xa99f91,28)
          beam(0,f+3.966,.052,W,.226,.572,0xbab2a1,28)
          beam(0,f+4.883,-.238,W,1.624,.796,0xbdb4a6,28)
          beam(0,f+5.637,.119,W,.248,.372,stone,28)
          title('5 8 0   F I F T H',0,f+5.049,.253,5.834,.656,0xf7f3ed,0)
          P(0,top-H*.5,-.893,W,H,0x252929)
          P(0,top-H*.5,-.137,W,H,M.smoke)
          for(let i=-2;i<=2;i++){
             const z=i*W*.215
             beam(z,top-H*.5,-.043,.105,H,.516,0x685d52,19)
             beam(z,top-H*.5,.219,.054,H,.112,0xb3a083,19)
          }
          for(let i=0;i<3;i++){
             const y=f+5.244-i*.446
             beam(-W*.467,y,.277,.418,.441,.235,0x303c56,19)
             title('580'[i],-W*.467,y,.412,.245,.371,0xfdf5e4,0)
          }
          for(let s of sides){
             P(s*W*.413,f+1.373,-1.211,W*.182,2.735,M.smoke)
             drum(s*1.348,f,.972,-.78,M.chrome,s)
          }
          k.night?.shop?.(0,f+2.275,.18,W,0xffdeac,.683)
       })
    }
    if(side)k.phases(stonework,makeup)
    else k.phases(stonework,makeup,lobby)
 }
 // Athletic display forms. A continuous contour from the waist to the
 // shoulders, separate tapered sleeves and soles make the silhouettes
 // legible through the sports-shop glazing at either corner.
 function athlete(x,f,z,turn,style,cloth=0xd36b28,pants=ink,rubber=0x87ac28){
    const run=style==='run',reach=style==='stretch',coat=style==='coat'
    const skin=0xe4d8c3
    G(x,f,z,turn,()=>{
       // Each loop is [elevation, width, depth, offset x, offset z].
       const sides=rich?8:5
       function rings(rows,c){
          const g=new T.BufferGeometry(),v=[],idx=[]
          for(let [y,a,b,x=0,z=0] of rows){
             const start=v.length/3
             for(let j=0;j<sides;j++){
                const t=j*2*pi/sides,l=start+j,r=start+(j+1)%sides
                v.push(x+a*cos(t),y,z+b*sin(t))
                if(start)idx.push(l-sides,l,r-sides,r-sides,l,r)
             }
          }
          g.setAttribute('position',new T.Float32BufferAttribute(v,3))
          g.setIndex(idx)
          k.add(g,c)
       }
       function tone(a,b,r,s,c){
          const p=new T.Vector3(...a),q=new T.Vector3(...b),u=q.clone().sub(p),len=u.length()
          if(len<.021)return
          const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize())
          const g=new T.CylinderGeometry(s,r,len,rich?6:5,1,true)
          k.add(g,c,matrix.compose(p.lerp(q,.5),rot,new T.Vector3(1,1,1)))
       }
       const shift=run?-.181:0,head=run?.095:0
       rings([[.837,.168,.12,shift],[.89,.187,.137,shift],[.99,.159,.108,.967*shift]],pants)
       rings([[.883,.198,.146,shift],[.984,.176,.139,.885*shift],[1.113,reach?.138:.157,.123,.591*shift],
              [1.311,reach?.182:.213,.151,0],[1.428,reach?.197:.246,.134,0],[1.478,.178,.123,.008],[1.512,.093,.074,head*.266]],cloth)
       rings([[1.49,.049,.054,head*.266],[1.58,.061,.069,head*.554],[1.619,.079,.1,head,.028],
         [1.726,.094,.102,head],[1.799,.081,.073,head],[1.837,.009,.009,head]],skin)
       for(let s of [-1,1]){
          const elbow=run?(s===1?[.322,1.213,.071]:[-.424,1.128,.167]):reach?[.266*s,1.711,-.044]:[s*.276,1.113,.056]
          const wrist=run?(s===1?[.546,1.489,.117]:[-.661,1.273,.143]):reach?[.171*s,2.04,-.036]:[s*.307,.848,.112]
          const hip=[shift+.113*s,.889,.029*s]
          const knee=run?(s===1?[.259,.854,.079]:[-.534,.471,.042]):reach?[.211*s,.471,.093]:[.112*s,.537,.029*s]
          const foot=run?(s===1?[.273,.396,.114]:[-.873,.67,.093]):reach?[.332*s,.123,.051]:[.143*s,.116,-s*.011]
          tone([.184*s,1.414,.007],elbow,.076,.054,cloth)
          tone(elbow,wrist,.054,.036,coat?cloth:skin)
          tone(wrist,[wrist[0]+s*.008,wrist[1]+(reach?.109:-.106),wrist[2]+.041],.051,.041,skin)
          tone(hip,knee,.103,.066,pants)
          tone(knee,foot,.079,.041,run?skin:pants)
          beam(foot[0]+(run?.039:0),foot[1]-.045,foot[2]+.061,run?.296:.128,.114,run?.154:.309,rubber,31,0,0,run?s===1?-.514:1.134:0)
          if(!run)beam(foot[0],.023,foot[2]+.061,.131,.039,.311,0xf3eee0,23)
       }
       if(run)beam(-.527,.234,0,.035,.473,.041,M.chrome,19)
       else beam(0,.018,0,.584,.037,.429,M.metal,23)
       if(coat)for(let j=0;j<4;j++)P(0,.996+j*.117,.148,.245,.013,0x513e39)
    })
 }
 function trainer(x,y,z,c,angle,large=false){
    const q=large?2.13:1,chalk=0xe5e0d7,blue=0x087bb3
    G(x,y,z,angle,()=>{
       const profile=[[-.202,.053],[-.191,.161],[-.138,.16],[-.1,.127],[-.029,.155],[.053,.111],[.207,.077],[.218,.042],[.147,.006],[-.156,.002]]
       const points=[],trim=[]
       for(let i=0;i<10;i++){
          const a=profile[i],b=profile[(i+1)%10],A=a.map(v=>v*q),B=b.map(v=>v*q),d=.067*q
          const p=i<=6?points:trim
          if(i!==7&&i!==8)p.push(...A,d,...B,d,...B,-d,...A,d,...B,-d,...A,-d)
          p.push(...B,d,...A,d,0,.069*q,d)
       }
       for(let [v,col] of [[points,c],[trim,chalk]]){
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(v,3))
          k.add(g,col)
       }
       P(0,.087*q,.074*q,.146*q,.027*q,M.light,0,0,.258)
       P(-.052*q,.077*q,.075*q,.07*q,.02*q,blue,0,0,-.545)
       if(rich&&large)for(let i=0;i<4;i++)P((-.038+i*.024)*q,(.143-.014*i)*q,.074*q,.014*q,.032*q,chalk,0,0,-.426)
    })
 }
 // 579 Fifth. Silver portal, steel grating at the left and a cobalt
 // head. Athletic footwear belongs on the wall, not on clothing rails.
 function trail579(w,base,top,sample,side){
    const azure=0x008fc5,blue=0x087bb3,deep=0x1b4252,orchid=0xdd449c,lime=0xa4ca35
    const chalk=0xe5e0d7,pitch=w/(side?8:7),N=side?8:7,edge=w*.5
    const entry=edge-pitch*1.5,y=base+3.811,low=min(base,sample(-edge),sample(edge))-.023
    const cap=y+1.017,mid=(cap+top)*.5
    const xAt=j=>pitch*(j-N*.5)
    function architrave(){
       P(0,(top+low-1.047)*.5,-1.99,w,top-low+1.047,iron)
       returnWall(side?1:-1,w,low-.392,top,2.073)
       beam(0,top-.053,.046,w,.133,.343,0xc7c7be,28)
       beam(0,(cap+y)*.5,.057,w,cap-y,.42,azure,28)
       beam(0,cap-.021,.188,w,.067,.212,0xb2b5b2,28)
       beam(0,y+.008,.134,w,.058,.316,0xaabaac,28)
       beam(0,mid,-.177,w,top-cap,.336,0x394953,28)
       P(0,mid,.081,w-.15,top-cap,M.smoke)
       for(let j=0;j<=N;j++){
          const x=xAt(j)+(j?j===N?-.073:0:.073),f=sample(x)-.205
          const cover=!side&&(j===5||j===6)
          if(!cover)beam(x,(y+f)*.5,.01,.066,y-f,.313,j===0?M.chrome:tin,19)
          beam(x,mid,.117,.078,top-cap,.155,M.chrome,19)
          if(j&&j<N)P(x,y+.494,.282,.015,.931,deep)
       }
       const grill=xAt(side?5.5:1)
       const W=pitch*(side?3:2)-.052
       beam(grill,y+.489,.284,W,.86,.082,blue,28)
       for(let j=0;j<10;j++)P(grill,y+.104+j*.087,.339,W-.023,.046,j%2?0x23566f:0x1c526f)
       const x=side?xAt(2):entry
       if(!side){
          beam(x,y-.083,.346,pitch*2.983,.308,.949,blue,31)
          P(x,y-.083,.831,pitch*2.904,.234,azure)
          G(x,0,0,0,()=>pair(0,sample(x)+.017,pitch*2,base+3.375,-.213))
          beam(x,base+3.182,-.323,pitch*2.799,.119,.302,M.chrome,28)
          for(let s of sides)beam(x+s*pitch*1.319,base+1.718,-.37,.11,3.862,.27,M.chrome,19)
       }
       // Inclined strokes, contrasting sole and bird over the O.
       const z=.384,H=y+.574
       function stroke(a,b,c,d,t,z1=z){
          beam(x+(a+c)*.5,H+(b+d)*.5,z1,hypot(c-a,d-b)+.093,t,.173,M.light,31,0,0,atan2(d-b,c-a))
       }
       for(let a of [-1.419,-.836,.328,1.643])stroke(a-.087,-.368,a+.088,.369,.193)
       stroke(-1.346,0,-.923,0,.16)
       stroke(.338,-.028,.964,.364,.205,z+.011)
       stroke(.54,.062,.889,-.379,.203,z+.025)
       stroke(1.003,-.38,1.479,.364,.19,z+.014)
       stroke(1.168,-.159,1.652,-.159,.148)
       for(let j=0;j<12;j++){
          const a=j*pi/6,b=a+pi/6
          stroke(-.226+.383*cos(a),.354*sin(a),-.226+.383*cos(b),.354*sin(b),.159,z+.0065*j)
       }
       for(let j=0;j<2;j++){
          const p=j===0?-.423:-.058
          P(x+p,H+.091,.596,.487,.063,deep,0,0,j?.233:-.468)
          P(x+p,H+.087,.602,.416,.021,chalk,0,0,j?.233:-.468)
       }
       for(let j=0;j<N;j++){
          const x=xAt(j+.5),door=!side&&j>3,f=sample(x)+(door?.023:.14)
          beam(x,f-.501,-.824,pitch-.011,1.022,1.936,door?0xd5cfbe:0x494844,20)
          P(x,(f+y)*.5,door?-.436:.023,pitch-.037,y-f,M.smoke)
       }
       for(let j=0;j<3;j++){
          const x=xAt((j+.5)*N/3)
          k.night?.shop?.(x,base+2.161,.198,w/3,0xcfe6ff,.712)
       }
    }
    // The liner uses metre-scale ribs and smooth broad faces. Recess it
    // behind the side lite so the front doors have a clear line of sight.
    function outcrop(x,f,w,H,z){
       const N=15,R=18,rng=k.rng(78667),points=[],uvs=[],indices=[]
       for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
          const u=i/N,v=j/R,l=i===0||i===N,t=j===0||j===R
          const a=(u-.5)*w+(l?0:(rng()-.5)*w*.032)
          const b=(v+(t?0:(rng()-.5)*.047))*H
          const seam=18*v-11*u
          const offset=.171*cos(seam)+.098*sin(33*v-20*u)+.112*(rng()-.433)
          points.push(x+a,f+b,z+offset)
          uvs.push((517+246*u)/1024,1-(773+374*v)/1152)
          const n=points.length/3-1
          if(i&&j)indices.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(points,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
       g.setIndex(indices)
       k.add(g,M.windows)
    }
       // The relief and athlete occupy separate lites.
    function floor(){
       const H=y-low
       rear(0,low,y,-1.732,w,side?548:377,10)
       for(let j=0;j<4;j++)beam(0,y-.161,-.463-j*.339,w-.281,.044,.072,M.light,24)
       const C=side?xAt(1):xAt(2.94),foot=sample(C)
       beam(C,y-H*.5,-.916,pitch*.417,H,1.069,azure,19)
       P(C,y-H*.5,-.373,pitch*.239,H-.231,blue)
       const U=side?xAt(2.5):xAt(1.5),g=sample(U)+.133
       poster(0,U,g+1.706,-1.389,pitch*1.997,3.393)
       const PINK=0xe486b8
       for(let s of sides){
          beam(U+s*pitch*.754,g+1.613,-1.21,.039,3.138,.069,PINK,19)
          beam(U+s*pitch*.786,g+1.618,-1.207,.022,3.181,.052,lime,19)
       }
       beam(U,g+2.356,-1.004,pitch*1.541,.428,.083,orchid,31)
       title('BIG MOVES',U+(side?.041:.297),g+2.365,-.937,pitch*1.32,.297,0xfdf7e5,1)
       beam(U,g+.14,-.741,pitch*1.526,.275,.945,blue,23)
       beam(U,g+.298,-.74,pitch*1.527,.048,.956,orchid,23)
       athlete(U+(side?.171:-.543),g+.317,-.743,-.183,'run')
       if(side){
          const x=xAt(6),f=sample(x)+.149
          beam(x,f+1.573,-1.271,pitch*3.64,3.231,.122,0x27414c,31)
          for(let n=0;n<4;n++){
             const y=f+.285+n*.562
             beam(x,y,-.857,pitch*3.392,.051,.638,0x92989b,28)
             P(x,y-.037,-.517,pitch*3.381,.045,M.light)
             const tones=[0xe9dfba,0x4abbd4,lime,0x37373a,0xc35532,0xaea28a,0x555b78]
             for(let l=-4;l<=4;l++)trainer(x+.679*l,y+.029,-.867,tones[(l+3*n+8)%7],-.251)
          }
          title('F L Y    H U M A N    F L Y',x,f+2.779,-1.156,4.521,.258,0xf2e7da,3)
       }else{
          outcrop(xAt(4.128),low,pitch*1.335,H,-1.142)
          const x=xAt(6.278),f=sample(x)+.073
          P(x,f+1.731,-1.516,pitch*1.244,3.442,blue)
          for(let i=0;i<3;i++){
             const u=x+(i-1)*.469,a=f+1.092+.37*i
             beam(u,(a+f)*.5,-1.035,.392,a-f,.497,[blue,lime,orchid][i],23)
             beam(u,a,-1.02,.438,.054,.526,M.chrome,28)
             trainer(u,a+.038,-1.022,i===0?lime:i===1?ink:chalk,-.227)
          }
          title('H O K A',x,f+2.541,-1.463,1.325,.248,0xf7ede4,1)
       }
    }
    if(side){architrave();floor()}
    else k.phases(architrave,floor)
 }
 // 565 Fifth (BIN 1035402). Gensler's three visible storeys join
 // around the corner. The stadium tunnel, banked concrete seats, full
 // height piers and cantilevered running track replace the false shops.
 function stadium565(w,base,top,sample,side){
    const pitch=w/12,edge=w*.5,depth=2.381,turn=side?-1:1
    const xAt=i=>pitch*(i-6),ground=min(base,sample(-edge),sample(edge))-.067
    const floors=[ground,base+4.731,base+9.106,top]
    const metal=0x504d4b,deck=0x373738,smoke=0x262728,cement=0xb2aba0,cream=0xe7dbcb
    const X=side?depth*.51:0,W=side?w-1.021*depth:w
    function structure(){
       P(0,(ground+top-1.26)*.5,-depth-.064,w+.054,top-ground+1.26,smoke)
       returnWall(-turn,w,ground-.462,top,depth+.153)
       for(let j=0;j<3;j++){
          const a=floors[j],b=floors[j+1],H=b-a
          // Projecting I-sections in the heavier rhythm seen from Fifth.
          const deep=j===1
          beam(X,b-.193,-1.021,W-.057,.329,2.505,deck,28)
          beam(0,b-.159,.12,w-.028,.471,.379,metal,28)
          beam(0,b-.399,.249,w-.069,.054,.209,M.chrome,28)
          if(deep){
             beam(0,b-.701,.237,w-.073,.541,.238,0x4a4541,28)
             beam(0,b-.748,.347,w-.067,.136,.208,M.chrome,28)
          }
          beam(X,b-(deep?1.049:.526),-.376,W-.061,.052,.11,M.light,24)
          for(let u=0;u<2;u++){
             const z=-.992-.743*u,y=b-(deep?1.061:.571)-.042*u
             beam(X,y,z,W-.07,.14,.162,0x594e45,24)
             P(X,y-.073,z,W-.087,.053,M.light,0,half)
          }
          if(j){
             beam(X,a+.891,-.392,W-.054,.058,.088,M.chrome,28)
             beam(X,a+.467,-.429,W-.083,.038,.043,iron,28)
             P(0,(a+b)*.5,.048,w-.073,H-.21,M.smoke)
          }
       }
       for(let i=0;i<=12;i++){
          const large=i%3===0,x=xAt(i)+(i===0?.081:i===12?-.081:0)
          const f=sample(x)-.293,H=top-f
          if(large){
             beam(x,top-H*.5,.014,.248,H,.499,metal,19)
             beam(x,top-H*.5,.291,.334,H,.084,0x595957,19)
             beam(x,base+8.456,.213,.479,.936,.424,M.metal,31)
             beam(x,base+8.213,.406,.591,.108,.117,0x78756e,31)
             beam(x,base+7.951,.401,.372,.328,.208,metal,31)
          }else{
             const lo=!side&&i>=4&&i<=8?floors[1]:f
             beam(x,(top+lo)*.5,.071,.057,top-lo,.151,tin,19)
          }
          if(rich&&i>0&&i<12){
             for(let j=1;j<3;j++){
                beam(x,floors[j]+.461,-.389,.033,.938,.042,iron,19)
                beam(x,floors[j]+.677,-.355,.033,.019,.093,M.chrome,19)
             }
          }
       }
       if(!side)beam(edge+.171,top-(top-ground)*.5,.153,.314,top-ground+.138,.31,metal,19)
       // Level heads, stepped feet. Each shop window reaches its own paving.
       for(let j=0;j<12;j++){
          const x=xAt(j+.5),entry=!side&&j>=4&&j<8
          const f=sample(x)+(entry?.014:.109)
          beam(x,f-.599,-.948,pitch-.009,1.196,2.209,entry?cement:tin,20)
          if(!entry)P(x,(f+floors[1])*.5,.039,pitch-.017,floors[1]-f,M.smoke)
          if(j%2===0)k.night?.shop?.(x,f+2.241,.172,2*pitch,0xffdfb8,.635)
       }
    }
    function rearRooms(){
       for(let i=0;i<3;i++){
          const n=i===0?4:3,a=floors[i],b=floors[i+1]-.218,span=w/n
          for(let j=0;j<n;j++){
             const x=span*(j+.5-n*.5)
             rear(x,a,b,-depth,span,565+i*17+j*23+(side?322:0),8)
             if(i===0)continue
             // Ventilation, conduit and truss returns under the open track.
             beam(x,b-.291,-1.333,.161,.462,2.183,metal,19)
             beam(x+.049,b-.542,-1.221,.219,.062,2.131,tin,31)
             for(let s of sides){
                const u=x+s*span*.307
                beam(u,(a+b)*.5,-1.812,.16,b-a,.316,deck,19)
                beam(u,b-.433,-.828,.076,.088,1.918,tin,19,0,.457)
                if(rich)beam(u+s*.344,b-.657,-1.127,.191,.112,.205,M.light,27)
             }
          }
       }
    }
    function logo(x,y,z,w){
       // Three risers share a common baseline. The painted word is
       // separate to preserve its measured lowercase proportions.
       for(let i=0;i<3;i++){
          const h=w*(.147+i*.185),u=x+w*(i*.289-.251)
          const dx=w*.216,t=h*.617
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute([
            u,y,z, u+dx,y,z, u-t+dx,y+h,z, u-t,y+h-dx*.364,z
          ],3))
          g.setIndex([0,1,2,0,2,3])
          k.add(g,M.light)
       }
       sign('adidas',x,y-.118*w,z+.017,1.086*w,.228*w)
    }
    function tunnel(){
       const W=pitch*3.986,f=sample(0),H=floors[1]-.552-f
       P(0,f+H*.5,-2.053,W,H,0x181b1e)
       rear(0,f,f+2.831,-2.009,W-.231,954,8)
       beam(0,f+H-.238,-.866,W,.457,2.27,cement,28)
       beam(0,f+H-.478,-.866,W-.221,.081,2.183,iron,28)
       for(let j=0;j<4;j++)beam(0,f+H-.558,-.224-j*.521,W-.37,.053,.078,M.light,24)
       beam(0,f+H*.5,.091,1.342,H+.251,.444,0x403c3a,19)
       beam(0,f+H*.5,.288,1.256,H+.083,.095,0x45413e,19)
       logo(.033,f+2.936,.392,1.072)
       beam(0,f+H+.017,.215,1.437,.181,.409,M.chrome,28)
       for(let s of sides){
          const x=s*W*.225
          pair(x,f,2.577,f+3.218,-.469,M.chrome)
          P(x,f+1.509,-.528,2.498,2.957,M.smoke)
          beam(s*W*.467,f+H*.5,-.919,.456,H+.007,2.116,cement,19)
          // Sloping cheeks to the entrance tunnel, dotted red tread lights.
          for(let j=0;j<7;j++){
             const u=s*(W*.432-.061*j),a=.546+j*.257,z=-.156-j*.259
             beam(u,f+a*.5,z,.404,a,.274,0x978f80,23)
             beam(u-.183*s,f+.147,z,.118,.044,.124,ember(),31)
          }
          beam(s*W*.4,f+1.471,-.923,.446,.093,2.528,cement,31,0,.772)
          if(rich)P(s*W*.391,f+2.716,.08,.173,.198,M.light)
       }
    }
    function bleachers(){
       // The concrete bleachers rise behind the stadium lettering. At the
       // street corner the stacked footwear cases remain in open view.
       for(let j=0;j<(side?2:1);j++){
          const x=side?xAt(2.017+j*7.734):xAt(1.898),W=3.208*pitch,f=sample(x)
          for(let i=0;i<6;i++){
             const a=f+.223+i*.323,z=-.381-i*.306
             beam(x,a,z,W,.331,.347,0xada79e,23)
             beam(x,a+.172,z+.146,W+.019,.053,.069,0xc5c3bd,31)
             if(rich)for(let l=-2;l<=2;l++){
                const n=x+l*W*.176
                beam(n,a+.201,z-.03,.876,.092,.261,i===1||l===0?0x70232a:0x37383a,23)
             }
          }
          const loc=side&&j===1
          const c=loc?0x841b39:0xaf1643,mid=f+2.197
          beam(x,mid,-1.618,W*.673,1.641,.116,c,31)
          P(x,mid,-1.548,W*.653,1.535,loc?0x3b2945:0xc32b53)
          for(let t of sides)P(x,mid+t*.674,-1.541,W*.579,.021,0xe98389)
          title(loc?'NEW YORK':'NYC',x,mid+.134,-1.516,W*.604,.896,0xfff6e5,0)
          title('5TH AVENUE',x,mid-.419,-1.507,W*.599,.19,0xffe2e0,3)
          for(let l=0;l<4;l++){
             const v=f+.749+.492*l
             title(['FIFTH AVENUE / NEW YORK','NYC 26.2','EAST 46TH STREET','RUN / TRAIN / PLAY'][l],x-(l%2===0?.087:0),v,.086,W*.859,.159,0xf4e3cd,3)
          }
       }
    }
    function racks(){
       const x=side?xAt(5.817):xAt(9.366),W=pitch*2.606,f=sample(x)+.131
       beam(x,f+1.526,-1.179,W,2.832,.124,0x303130,31)
       for(let i=0;i<4;i++){
          const y=f+.382+.509*i
          beam(x,y,-.783,W,.059,.662,0x6c655d,28)
          P(x,y-.033,-.448,W-.081,.046,M.light)
          for(let j=-3;j<=3;j++){
             const u=x+j*W*.129
             trainer(u,y+.035,-.663,[0xf8efe8,0x8e917c,0xb24230,0x2f445e,0x232c2c,0xd8cfb9][(j+4+2*i)%6],-.248)
          }
       }
       title('ADIDAS  NYC',x,f+2.608,-1.067,W*.661,.323,0xf4ece1,0)
       if(!side){
          const p=xAt(11.306),g=sample(p)+.127
          beam(p,g+.292,-.873,pitch,.569,1.408,0x201f1b,31)
          athlete(p,g+.58,-.817,-.338,'run',0xecebe4,0x354259,0xb3a345)
          for(let n=0;n<3;n++)P(p+.014,g+1.535+n*.261,.084,pitch*.674,.079,0xf5f2e7)
       }else{
          const p=xAt(7.609),g=sample(p)+.108
          beam(p,g+.393,-1.137,pitch*.897,.785,1.36,0x404147,31)
          athlete(p,g+.798,-.977,.431,'lift',0xe26227,0x2e3033,0xe3e0c8)
       }
    }
    function mezzanine(){
       const a=floors[1],b=floors[2],W=pitch*3.211
       const u=side?xAt(7.653):xAt(4.714),sign=side?1:-1
       // Long inclined escalator, stair nosings and a paired guard of pipes.
       const run=W/12,rise=(b-a)/12
       for(let i=0;i<12;i++){
          const x=u+(i-5.5)*run*sign,y=a+(i+.5)*rise
          beam(x,y,-1.408,run+.005,rise+.015,1.146,metal,23)
          beam(x,y+rise*.481,-1.362,run+.023,.04,1.048,M.chrome,23)
       }
       for(let i=0;i<3;i++)beam(u,(a+b)*.5-.264+i*.552,-.782,hypot(W,b-a),i===0?.313:.081,.071,i===0?deck:M.chrome,31,0,0,atan2((b-a)*sign,W))
       const x=side?xAt(2.783):xAt(9.429)
       for(let i=0;i<3;i++){
          const y=a+.771+i*.669
          beam(x,y,-1.283,W*.904,.144,.685,0x534537,28)
          if(rich)for(let l=-5;l<6;l++){
             const col=[0x252f37,0xaf3025,cream,0x363e45][(l+i+7)%4]
             beam(x+l*.502,y+.219,-1.297,.361,.239,.373,col,23)
          }
       }
    }
    k.phases(structure,rearRooms,...(side?[]:[tunnel]),bleachers,racks,mezzanine)
 }
 function back565(w,base,top,sample,narrow){
    const pitch=w/(narrow?4:8),n=narrow?4:8,f=sample(0)
    const H=top-f,edge=w*.5,cap=base+4.1
    const steel=0x5d5852
    P(0,(top+f-1.022)*.5,-1.559,w,H+1.022,ink)
    for(let s of sides)returnWall(s,w,f-.522,top,1.604)
    for(let j=0;j<=n;j++){
       const x=(j-n*.5)*pitch+(j?j===n?-.066:0:.066)
       beam(x,(top+f)*.5,.062,j%2?.066:.162,H+.47,.232,j%2?tin:steel,19)
    }
    for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*pitch,lo=sample(x)
       rear(x,lo,cap,-1.175,pitch,256+i*57,10)
       P(x,(lo+cap)*.5,-.038,pitch-.056,cap-lo,M.smoke)
       beam(x,lo-.375,-.511,pitch-.004,.818,1.152,stone,20)
       const h=(top-cap)/2
       for(let j=0;j<2;j++){
          const y=cap+j*h
          P(x,y+h*.5,-.146,pitch,h,0x21262b)
          P(x,y+h*.5,.022,pitch-.072,h,M.smoke)
          beam(x,y+h-.391,.014,pitch,.806,.295,steel,28)
          beam(x,y+.413,.024,pitch,.098,.307,M.chrome,28)
       }
    }
    const W=min(w-.372,7.253)
    beam(0,cap-.421,.149,w-.011,.886,.405,steel,28)
    beam(0,cap-.61,.832,W,.173,1.646,M.chrome,31)
    beam(0,cap-.042,1.582,W,.654,.167,0x595853,31)
    title(narrow?'565  FIFTH':'565   FIFTH  AVENUE',0,cap-.032,1.681,W*.863,.361,0xf6eadd,0)
    for(let s of sides){
       pair(s*pitch*.5,f,pitch-.136,cap-.687,-.523)
       beam(s*W*.376,cap-.715,.847,.113,.138,1.765,M.chrome,31)
    }
    k.night?.shop?.(0,f+2.187,.178,W,0xffdfb3,.683)
 }
 function drum(x,f,r,z,m,s=1){
    const cover=m===M.gold
    beam(x,f+(cover?2.763:2.637),z,2*r+.584,.308,1.894*r,m,31)
    for(let j=0;j<8;j++){
       const a=(j-4)*pi/8
       G(x+r*sin(a),f,z+r*cos(a),a,()=>{
          P(.197*r,1.315,0,.406*r,2.546,M.smoke)
          beam(.197*r,.127,0,.406*r,.139,.088,m,31)
          beam(0,1.322,0,.042,2.602,.066,m,19)
       })
    }
    G(x,f,z+.033,.283*s,()=>{
       beam(0,1.302,0,.056,2.519,.057,m,19)
       for(let i=0;i<3;i++)G(0,0,0,i*2*pi/3,()=>{
          P(.471*r,1.328,0,.963*r,2.553,M.smoke)
          beam(.933*r,1.313,0,.039,2.511,.044,m,19)
          beam(.464*r,1.087,0,.921*r,.074,.079,brass,31)
       })
    })
 }
 // 592 Fifth. The glass volumes register together at the corner, with
 // a solid silver return enclosing a central double-height red aperture.
 function active592(w,base,top,sample,side){
    const N=side?8:6,pitch=w/N,edge=w*.5,turn=side?-1:1
    const hi=top-.423,breakY=base+5.338,tag=base+6.159
    const low=min(base,sample(-edge),sample(edge))-.032
    const cobalt=0x26323c,nickel=0x8b8b83,silver=0xabaea8,sea=0x7eaaa6
    const D=1.659,X=-D*turn*.5,W=w-D
    function crest(x,y,z,r){
       k.rod(x,y,z-.065,x,y,z+.021,r,ember(),28)
       // A split loop in white metal, cut through the red roundel.
       const shape=new T.Shape()
       shape.moveTo(0,.644)
       shape.bezierCurveTo(-1.217,.645,-.195,-.419,-.654,-.356)
       shape.bezierCurveTo(-.599,-.711,-.069,-.607,-.166,-.203)
       shape.bezierCurveTo(-.327,.251,-.254,.439,0,.434)
       shape.bezierCurveTo(.254,.439,.327,.251,.166,-.203)
       shape.bezierCurveTo(.069,-.607,.599,-.711,.654,-.356)
       shape.bezierCurveTo(.195,-.419,1.217,.645,0,.644)
       shape.closePath()
       k.add(new T.ShapeGeometry(shape,7),M.light,matrix.makeScale(r,r,1).setPosition(x,y,z+.044))
    }
    function frame(){
       P(0,(low+top-1.214)*.5,-D-.058,w+.073,top-low+1.214,cobalt)
       returnWall(-turn,w,low-.483,top,D+.172)
       beam(0,top-.241,.013,w,.632,.561,silver,28)
       beam(0,hi-.143,.179,w,.165,.288,0x3e454a,28)
       beam(-turn*(edge-.274),(hi+low)*.5,.062,.578,hi-low+.412,.477,nickel,19)
       beam(-turn*(edge-.148),(hi+low)*.5,.236,.238,hi-low+.061,.217,0xaab2b2,19)
       for(let j=0;j<=N;j++){
          const x=j*pitch-edge+(j===N?-.059:j===0?.059:0),f=sample(x)-.143
          const foot=!side&&j===N/2?breakY:f
          beam(x,(hi+foot)*.5,.024,.092,hi-foot,.277,cobalt,19)
          if(j&&j<N&&rich)P(x,(hi+foot)*.5,.177,.022,hi-foot-.136,0x899494)
          if(j<N){
             const door=!side&&(j===2||j===3)
             const a=x+(pitch*.5),y=sample(a)+(door?.023:.188)
             beam(a,y-.55,-.672,pitch-.015,1.095,1.516,door?stone:nickel,20)
             P(a,(hi+y)*.5,.066,pitch-.102,hi-y,M.smoke)
          }
       }
       if(!side){
          beam(edge+.144,(hi+low)*.5,.089,.332,hi-low+.401,.296,cobalt,19)
          pair(0,sample(0)+.029,pitch*1.818,base+3.426,-.092,cobalt)
          for(let s of sides){
             beam(s*1.714,base+1.467,-.088,.393,3.292,.464,sea,19)
             beam(s*1.461,base+1.467,.009,.099,3.221,.295,cobalt,19)
          }
          beam(0,base+3.137,.034,4.114,.287,.343,0x30383d,28)
          crest(0,base+4.163,-.519,.789)
       }
       for(let y of [breakY,tag,hi-1.211])beam(0,y,.068,w,.083,.169,cobalt,28)
       for(let s of sides)if(side||s>0)beam(s*pitch*1.964,base+2.951,.027,pitch*1.823,.094,.151,cobalt,28)
       beam(0,tag,.229,4.977,.711,.146,cobalt,31)
       crest(-2.122,tag,.386,.418)
       sign('lulu',.389,tag,.342,4.223,.628)
       for(let i=0;i<3;i++)k.night?.shop?.((i-1)*w/3,base+2.393,.148,w*.333,0xffe4c4,.649)
    }
    function gallery(){
       rear(0,low,breakY,-D,w,side?820:593,8)
       rear(0,breakY,hi,-D,w,side?882:594,8)
       beam(X,breakY-.248,-.881,W,.392,1.405,0x9b7654,28)
       beam(X,breakY-.451,-.337,W,.078,.199,brass,24)
       beam(X,breakY+.724,-.396,W,.057,.078,iron,28)
       if(!side){
          beam(0,base+4.171,-1.181,3.587,1.902,.126,0x424847,28)
          for(let j=-9;j<=9;j++)P(.184*j,base+4.177,-1.103,.074,1.787,0x303735)
       }
       for(let j=0;j<N;j++){
          const x=pitch*(j+.5-N*.5)
          beam(x,hi-.293,-.478,.171,.126,.168,M.light,27)
          beam(x,breakY-.661,-.488,.167,.113,.167,M.light,27)
          if(rich){
             P(x,breakY+.355,-.391,.033,.743,M.chrome)
             if(j%3!==1){
                const c=j%2?0xdab695:0xb4ac98
                beam(x,breakY+1.331,-1.042,1.227,1.267,.129,c,19,0,0,.126)
                beam(x,breakY+1.792,-.917,.034,.952,.038,bronze,19)
             }
          }
       }
    }
    function display(){
       const slots=side?[1,4,6]:[1,4]
       for(let j of slots)k.phases(function fitnessForm(){
          const u=pitch*(j+.5-N*.5),f=sample(u)+.195,H=.317+j%3*.151
          const tone=j===1?0xb08d7e:0x383634
          beam(u,f+.5*H,-.744,pitch*1.051,H,1.128,tone,23)
          beam(u,f+H,-.745,pitch*1.082,.058,1.144,stone,31)
          const reach=j===4
          athlete(u,f+H+.031,-.692,turn*(reach?-.118:.216),reach?'stretch':'lift',
            side?j<4?0xd87946:0x344343:reach?0x882d45:0xd7c6ac,0x262729,0xc0b79f)
          const v=u+(j%2===0?-.774:.774)
          beam(v,f+H+.221,-.618,.483,.443,.474,0x55493e,23)
          for(let i=0;i<4;i++)beam(v,f+H+.491+i*.079,-.598,.384,.073,.332,i===0?0x554336:i===1?0xe7cfb1:0xa78487,23,.028*i)
       })
    }
    k.phases(frame,gallery,display)
 }
 // The limestone piers survive around the new mountaineering store.
 // The adjacent office bays keep bronze doors, travertine and grilles.
 function arcade600(id,w,base,top,sample,side){
    const alpine=id==='arc',office=id==='600',arcade=id==='arcade'
    const pitch=w/3,head=top-1.237,sill=min(sample(-.5*w),sample(.5*w),base)
    const nickel=0x514336,casing=0x352f2b,stone=0xbcb09d,light=0xd2c6b2
    const panelW=pitch-.715
    P(0,(top+sill-1.328)*.5,-1.589,w,top-sill+1.328,ink)
    beam(0,(top+head)*.5,.013,w-.023,top-head,.542,stone,28)
    beam(0,head-.022,.114,w-.019,.201,.474,0x796958,28)
    beam(0,top-.067,.089,w-.067,.148,.478,light,28)
    const name=alpine?"ARC'TERYX":office?'600 FIFTH AVENUE':arcade?'CONCOURSE':'ROCKEFELLER CENTER'
    title(name,alpine&&!side?pitch:0,head+.603,.349,panelW*1.504,.391,0x282323,3)
    for(let j=0;j<=3;j++){
       const end=j===0||j===3,x=(j-1.5)*pitch+(j===0?.164:j===3?-.164:0)
       const f=sample(x),W=end?.412:.693,H=head-f
       beam(x,f+H*.5-.118,-.402,W,H+.45,1.146,stone,19)
       beam(x,f+.183,-.127,W+.043,.549,.703,nickel,23)
       for(let l=1;l<=5;l++)P(x,f+l*H/5.361,.183,W-.017,.016,0x7f7165)
       if(j<3)P((j-1)*pitch,head+.617,.289,.016,1.085,0x95816d)
    }
    for(let j=-1;j<=1;j++){
       const x=j*pitch,f=sample(x),door=j===0||!alpine&&side&&j===1,H=head-f
       const low=f+(door?.036:.187)
       const W=panelW
       beam(x,low-.494,-.725,W+.092,.984,1.563,door?light:nickel,20)
       for(let s of sides)beam(x+s*(W*.5-.037),(low+head)*.5,-.56,.128,head-low,1.119,casing,19)
       beam(x,head-.079,-.663,W,.133,1.416,nickel,24)
       beam(x,head-.163,-.492,W-.164,.057,.093,M.light,24)
       beam(x,head-1.039,-.049,W,.077,.156,nickel,28)
       P(x,head-.572,-.029,W-.163,.918,M.smoke)
       if(door){
          rear(x,low,head,-1.354,W,600+j+12*(side?1:0),alpine?8:10)
          beam(x,low+3.117,-.176,W,.391,.303,casing,28)
          beam(x,low+3.286,-.037,W,.029,.073,M.gold,28)
          const line=alpine?"ARC'TERYX":name
          title(line,x,low+3.121,.006,W*.872,alpine?.341:.208,0xfaf1e7,3)
          if(office)drum(x,low,1.205,-.567,M.gold)
          else pair(x,low,W,low+3,-.286,M.gold)
          for(let s of sides)beam(x+s*W*.397,low+1.469,-.364,.077,2.941,.641,M.gold,19)
          P(x,low+1.474,-.369,W-.126,2.928,M.smoke)
       }else if(alpine){
          const A=side?1:-1
          if(j===A&&!side){
             poster(1,x,(low+head)*.5,-1.271,W-.093,head-low-.152)
             beam(x,low+.313,-.695,W-.157,.561,1.074,0x9fa8ad,23)
             // An angled snowbank, expedition mannequin and skis.
             beam(x,low+.462,-.664,W-.247,.326,1.107,0xdeddd2,31,0,0,.073)
             outfit(x-.763,low+.591,-.624,.247,'puffer',0xa0748a,0x544561)
             for(let s of sides){
                const u=x-1.276+s*.081
                beam(u,low+1.546,-.947,.111,2.237,.073,0x242b36,31,0,0,.112)
                beam(u-.077,low+2.32,-.941,.12,.311,.084,0x81443b,31,0,0,.112)
             }
             beam(x-.287,low+1.161,-.432,.027,1.161,.027,ink,31,0,0,-.105)
          }else{
             rear(x,low,head,-1.372,W,658+j*72+(side?344:0),8)
             beam(x,low+.321,-.664,W-.167,.621,.879,0x665344,23)
             for(let l=-1;l<=1;l++){
                const u=x+l*.897,H=1.114+.217*l
                beam(u,low+H*.5,-.627,.669,H,.715,0x726251,23)
                beam(u,low+H,-.637,.724,.055,.763,0x291f21,31)
                trainer(u,low+H+.046,-.621,[0x53515a,0x7b8291,0xbb7048][l+1],-.421,true)
             }
             if(side&&j===1)title('ALPINE',x,low+2.927,.063,W*.823,.346,0xf7f2e0,3)
             else fossil(x,low+2.652,-.157,side?-1:1)
          }
          P(x,(head-1.077+low)*.5,-.023,W-.094,head-1.077-low,M.smoke)
       }else{
          rear(x,low,head,-1.373,W,620+12*(side?1:0)+j,10)
          P(x,(head-1.077+low)*.5,-.027,W-.103,head-1.077-low,M.smoke)
          for(let i=-1;i<=1;i++){
             const u=x+i*W*.246
             beam(u,(low+head)*.5,-.017,.063,head-low,.169,M.gold,19)
             beam(u,low+.504,-.67,W*.204,.925,.787,0x755741,23)
             beam(u,low+.984,-.673,W*.212,.034,.811,brass,31)
          }
          for(let i=0;i<9;i++)P(x,head-.158-i*.095,.055,W-.144,.046,0x46413a)
       }
       k.night?.shop?.(x,low+2.135,.151,W,alpine?0xffe7c9:0xffdeaf,.642)
    }
    function fossil(x,y,z,d){
       let n=0
       function join(a,b,c,e,t=.042){
          P(x+(a+c)*.5*d,y+(b+e)*.5,z+.0029*n++,hypot(c-a,e-b)+.014,t,M.light,0,0,atan2(e-b,d*(c-a)))
       }
       join(-1.267,.499,-.758,.019)
       join(-.758,.019,-.35,-.058)
       join(-.35,-.058,.346,.136,.073)
       join(.346,.136,.614,.411)
       join(.614,.411,.973,.267,.063)
       join(.973,.267,1.245,.423)
       for(let i=0;i<5;i++)join(-.306+i*.112,.038+.028*i,-.22+i*.117,-.216+.023*i,.032)
       for(let s of sides){
          join(s*.314,.057,s*.497,-.291)
          join(s*.497,-.291,s*.884,-.41,.061)
          join(s*.884,-.41,s*1.063,-.274)
          join(s*.384,.042,s*.431,.337)
          join(s*.431,.337,s*.193,.497)
       }
    }
 }
 // East 49th. The measured corner joins two glass walls at a right
 // angle. Each return stops at the open corner, leaving a continuous
 // display room with a common floor and an unbroken sight line.
 function east49(number,w,base,top,sample,side){
    const H=top-base,L=-w*.5,R=-L,level=x=>sample(x)-base
    const carbon=0x22252a,milk=0xeeeae4,slate=0x45484d
    const upright=(x,y,z,a,b,d,m)=>beam(x,y,z,a,b,d,m,19)
    const shelf=(x,y,z,a,b,d,m)=>beam(x,y,z,a,b,d,m,28)
    const span=(x,y,z,a,b,m)=>P(x,y,z,a,b,m)
    const slash=(a,h,b,f,z,t,m)=>P((a+b)*.5,(h+f)*.5,z,hypot(a-b,h-f),t,m,0,0,atan2(f-h,b-a))
    const tile=(x,y,z,a,d,m,under=false)=>P(x,y,z,a,d,m,0,under?half:-half)
    function glass(x,b,t,z,a){P(x,(b+t)*.5,z,a,t-b,M.smoke)}
    function join(x,b,t,z=-.04,m=M.chrome,a=.073){
       upright(x,(b+t)*.5,z,a,t-b,.149,m)
    }
    function address(x,y,z,word,a,d,c=milk,font=3){
       title(word,x,y,z,a,d,c,font)
    }
    // Concealed base and head, including the difference in grade across
    // the long frontage. Thin cover plates carry the roll of the street.
    function casework(x,a,f,d,ceiling,bottom=iron){
       span(x,f-.492,.026,a,1.027,bottom)
       tile(x,f+.013,-d*.5,a,d,0x827972)
       shelf(x,f+.029,-.017,a,.073,.243,M.metal)
       tile(x,H-.065,-d*.5,a,d,ceiling,true)
       shelf(x,H-.083,-.069,a,.196,.437,ceiling)
       span(x,H-.171,.166,a,.079,M.chrome)
    }
    function dressed(x,f,z,c,t=0){
       // A pair of satin high heels on a thin plinth. The profile of
       // the instep is independent of the back heel and sole.
       G(x,f,z,t,()=>{
          for(let i=0;i<(rich?2:1);i++){
             const a=i*.046-.017,d=i*.111
             slash(a-.123,.124,a+.039,.021,d,.064,c)
             slash(a-.101,.124,a-.117,.01,d+.002,.016,iron)
             span(a+.079,.027,d+.004,.129,.039,c)
             span(a+.076,.005,d+.006,.141,.008,iron)
             P(a+.077,.049,d-.031,.137,.068,c,0,-half)
          }
       })
    }
    function aldo(){
       const a=w*.5-.105,f=Math.max(level(R),level(L))+.016
       casework(0,w,f,3.38,milk,carbon)
       for(let s of sides){
          returnWall(s,w,-.73,H,3.5)
          join(s*a,-.483,H,.023,0x413933,.188)
       }
       rear(0,-.412,H+.041,-3.293,w,603,8)
       glass(0,f+.05,H-.142,-.027,w-.202)
       shelf(0,H-.518,.064,w-.218,.801,.277,ink)
       sign('603',0,H-.509,.226,3.14,.738)
       pair(-1.214,f,2.314,3.031,-.112,carbon)
       for(let x of [-2.49,.055])join(x,f,H-.741,-.088,carbon)
       shelf(-1.213,3.117,-.368,2.681,.119,.828,carbon)
       span(-1.213,3.267,.17,.341,.066,M.light)
       // White return walls, dark awning strip and a shallow shoe salon.
       for(let x of [.157,2.903]){
          upright(x,1.582,-.917,.104,3.101,1.364,0xd7ceb5)
          join(x,f,3.088,-.184,M.gold,.04)
       }
       poster(3,2.208,1.704,-1.887,1.28,2.014)
       for(let i=0;i<4;i++){
          const y=.467+i*.549,x=.872+i%2*.186
          shelf(x,y,-.803,1.104,.059,.486,0xc3996d)
          span(x,y-.038,-.556,1.033,.015,M.light)
          for(let j of sides)dressed(x+.241*j,y+.036,-.677,[0x843f25,milk,0xb78a6e,ink][(i+(j+1))%4],.13*j)
       }
       beam(2.176,.292,-.683,1.282,.543,.702,0xd8b27d,23)
       for(let i of [-1,0,1]){
          const x=2.171+i*.417,y=.617+.228*(1-abs(i))
          beam(x,y-.048,-.66,.379,(y-.51)*2,.573,milk,23)
          dressed(x,y*2-.554,-.527,i===0?0x983936:carbon,-.046)
       }
       for(let i=0;i<3;i++)tile(-1.91+1.911*i,H-.103,-1.656,1.273,.086,M.light,true)
       k.night?.shop?.(.95,2.235,.162,3.771,0xffd69b,.78)
    }
    function citizen(){
       const a=R-.184,f=.023
       casework(0,w,f,3.671,carbon)
       for(let s of sides){
          returnWall(s,w,-.763,H,3.76)
          join(a*s,-.589,H+.047,.088,ink,.358)
          join((a-.226)*s,-.361,H-.092,.047,M.metal,.089)
          for(let j=0;j<3;j++)span(s*(a-.113+j*.115),H*.493,.176,.031,H-.147,M.chrome)
       }
       rear(0,-.442,H,-3.558,w,605,28)
       // Black anodised lattice below the street-facing digital billboard.
       span(0,H-.286,.061,w-.374,.552,ink)
       shelf(0,H-.553,-.068,w-.514,.088,.673,M.chrome)
       for(let t of [3.444,3.548,H-.617])shelf(0,t,-.074,w-.473,.058,.371,M.metal)
       glass(0,f,H-.575,-.023,w-.552)
       // White letters stand clear of the hanging plates at the
       // mezzanine. A dark silhouette picks out the edges in sun.
       address(.012,4.007,.123,'CITIZEN',4.756,.834,ink,1)
       address(0,4.038,.161,'CITIZEN',4.756,.834,0xffffff,1)
       if(!lettering)sign('citizen',0,4.038,.161,4.756,.804)
       for(let s of sides){
          const x=s*2.286
          join(s*1.25,f,H-.651,-.053,M.metal,.063)
          for(let j=0;j<4;j++)tile(x,3.364,-.706-j*.673,1.477,.038,M.light,true)
          // Brass and walnut plinth, narrow watch pads, floating vitrine.
          beam(x,.451,-.761,1.857,.842,.911,0x725435,23)
          span(x,.143,-.278,1.867,.187,M.metal)
          span(x,.239,-.265,1.821,.021,M.light)
          for(let j=-5;j<=5;j++)span(x+j*.164,.559,-.289,.013,.584,0x4a3322)
          shelf(x,.904,-.755,1.903,.092,.933,M.gold)
          span(x,.947,-.271,1.853,.027,M.light)
          shelf(x,1.827,-.755,1.91,.047,.893,M.chrome)
          span(x,1.788,-.295,1.817,.024,M.light)
          glass(x,.929,1.79,-.32,1.813)
          for(let j of sides)join(x+.91*j,.961,1.827,-.331,M.gold,.036)
          for(let j=-2;j<=2;j++){
             const u=x+j*.321,y=1.19+.128*(2-abs(j))
             beam(u,(y+.917)*.5,-.791,.249,y-.927,.411,milk,23)
             view(9,u,y+.121,-.679,.183,.244)
             span(u,y-.068,-.578,.166,.066,0x413227)
             span(u,y-.068,-.572,.111,.016,M.light)
          }
          view(s<0?9:3,x,2.379,-1.667,1.273,1.836)
          for(let j of sides)span(x+j*.664,2.401,-1.665,.043,1.844,M.light)
          span(x,3.137,-.163,1.794,.294,ink)
          address(x,3.134,-.143,s<0?'C I T I Z E N':'B U L O V A',1.587,.178)
          k.night?.shop?.(x,2.148,.121,2.94,0xffdfb1,.68)
       }
       pair(0,f,2.33,3.167,-.106,M.metal)
       address(0,3.229,.035,'605 FIFTH AVENUE',1.631,.159)
       // Suspended watch plates at varying depths. The different pitches
       // let their highlights slide across one another on the approach.
       span(0,5.32,-2.948,6.91,3.729,0x30261c)
       for(let i=0;i<9;i++){
          const x=(i-4)*.749
          span(x,6.993,-.643,.36,.057,M.light)
          tile(x,7.019,-1.383,.059,1.45,M.light,true)
       }
       let plate=k.shared.diamondPlate
       if(!plate){
          plate=k.shared.diamondPlate=new T.BufferGeometry()
          plate.setAttribute('position',new T.Float32BufferAttribute([
             -.25,-.433,0,.25,-.433,0,.5,0,0,.25,.433,0,-.25,.433,0,-.5,0,0
          ],3))
          plate.setIndex([0,1,2,0,2,3,0,3,4,0,4,5])
          plate.computeVertexNormals()
       }
       const rot=new T.Euler(),scale=new T.Vector3(),count=rich?37:24
       for(let i=0;i<count;i++){
          const x=(i/(count-1)-.5)*6.38,d=-.651-.209*(i%5)-.33*cos(i*.707)
          const low=4.682-.247*abs(x)+.187*sin(i*.574)+.106*cos(i*.91)
          span(x,(low+6.946)*.5,d,.008,6.966-low,0xb99356)
          for(let j=0;j<(rich?7:5);j++){
             const t=i*.719+j*1.58,y=low+(6.824-low)*(j+.318*sin(t))/(rich?6:4)
             const size=.141+.034*sin(i*4.313+j*.618),color=(i+j*3)%5
             matrix.makeRotationFromEuler(rot.set(.624*sin(t),1.071*cos(t),.828*sin(t),'YXZ'))
             k.add(plate,color===0?M.light:color===1?0xffd989:color===2?0xffefbc:color===3?0xe6ad54:M.gold,
                 matrix.scale(scale.set(size,size,1)).setPosition(x,y,d+.017))
          }
       }
       // Use the watch already in the district case atlas. A separate
       // reveal carries the dark display several floors up the facade.
       beam(0,H+4.115,.247,w-.14,8.384,.471,ink,31)
       const fit=125*8.126/(w-.306)
       card(M.windows,0,H+4.116,.501,w-.306,8.126,259/1024,(960-fit)/1152,509/1024,(960+fit)/1152)
       for(let s of sides)join(s*(R-.148),H,H+8.233,.472,carbon,.079)
       shelf(0,H+.046,.269,w-.058,.179,.629,0x111315)
    }
    // Running cat silhouette. Its curved contour is cut out against the
    // room rather than pasted onto a rectangular sign. The edge faces
    // turn the same outline around the East 49th glass.
    function leaper(x,y,z,amount){
       let g=k.shared.diamondCat
       if(!g){
          const shape=[[-1.78,.239],[-1.739,.303],[-1.614,.359],[-1.605,.438],[-1.49,.363],
            [-1.373,.357],[-1.297,.302],[-1.152,.315],[-1.061,.373],[-.925,.37],
            [-.645,.223],[-.292,.171],[.148,.176],[.334,.222],[.486,.197],
            [.727,.289],[.868,.421],[1.171,.91],[1.338,1.053],[1.461,1.074],
            [1.529,1.036],[1.518,.967],[1.453,.926],[1.359,.928],[1.251,.833],
            [.929,.325],[.798,.193],[.573,.086],[.693,-.012],[.925,-.081],
            [1.138,-.084],[1.361,-.224],[1.461,-.239],[1.49,-.308],[1.398,-.345],
            [1.077,-.241],[.671,-.246],[.443,-.177],[.664,-.348],[.8,-.407],
            [.792,-.478],[.658,-.483],[.328,-.342],[.021,-.254],[-.127,-.157],
            [-.354,-.16],[-.698,-.259],[-.948,-.276],[-1.064,-.234],[-1.387,-.394],
            [-1.607,-.547],[-1.732,-.603],[-1.77,-.554],[-1.704,-.481],[-1.498,-.293],
            [-1.389,-.208],[-1.796,-.288],[-1.918,-.286],[-1.939,-.228],[-1.827,-.178],
            [-1.454,-.128],[-1.286,-.036],[-1.223,.096],[-1.358,.146],[-1.531,.144],[-1.72,.161]]
          const v=shape.map(q=>new T.Vector2(...q))
          g=k.shared.diamondCat=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(shape.flatMap(([a,b])=>[a,b,0]),3))
          g.setIndex(T.ShapeUtils.triangulateShape(v,[]).flat())
          g.computeVertexNormals()
       }
       k.add(g,ink,matrix.makeScale(amount*1.038,amount*1.094,1).setPosition(x,y-.047,z-.059))
       k.add(g,M.light,matrix.makeScale(amount,amount,1).setPosition(x,y,z))
    }
    const sw=side?30.811:w,start=R-sw,midpoint=R-sw*.5
    const f=.032,deck=4.446,reach=side?3.393:3.599
    function showroom(){
       const edge=side?3.543:3.341
       const low=side?start:L+edge,hi=side?R-edge:R
       const a=hi-low,c=(low+hi)*.5
       // Glass wraps around the northwest corner. Stop the backdrop
       // under its orthogonal return so the threshold remains see-through.
       const rooms=side?4:2
       for(let i=0;i<rooms;i++){
          const u=low+(i+.5)*a/rooms
          for(let j of [0,1]){
             const fy=j?deck:-.423,cap=j?H:deck
             rear(u,fy,cap,-reach,a/rooms,609+i*17+j*467,8)
          }
          if(i)join(u-a/(rooms*2),f-.11,H,-reach+.098,0x8b8985,.234)
       }
       if(side){
          P(start+.012,H*.5,-1.816,3.779,H+.889,carbon,half)
          tile(c,f,-1.731,a+.037,3.484,0x777775)
          tile(c,H-.063,-1.72,a+.041,3.491,carbon,true)
          tile(c,deck,-1.757,a+.059,3.279,0x898278)
       }else{
          returnWall(1,w,-.844,H,3.776)
          tile(0,f+.009,-1.864,w,3.745,0x777775)
          tile(0,H-.049,-1.862,w,3.751,carbon,true)
          tile(0,deck+.013,-1.917,w,3.494,0x898278)
       }
       span(midpoint,-.474,.02,sw,1.081,ink)
       shelf(midpoint,.089,.041,sw-.03,.137,.127,M.metal)
       shelf(midpoint,H-.031,.077,sw-.013,.225,.516,stone)
       shelf(midpoint,deck-.131,-.199,sw-.064,.342,.541,carbon)
       span(midpoint,deck-.068,.113,sw-.066,.038,M.chrome)
       const n=side?9:5,d=sw/n
       for(let j=0;j<n;j++){
          const x=start+(j+.5)*d,door=!side&&j===2
          if(!door)glass(x,f+.04,deck-.211,-.026,d-.011)
          else{
             glass(x,.056,3.254,-.246,d-.01)
             pair(x,f,d-.123,3.23,-.256,carbon)
             beam(x,3.368,-.058,d,.369,.623,carbon,31)
             span(x,3.418,.272,2.91,.029,M.light)
             address(x,3.287,.286,'PUMA',1.404,.243,milk,0)
             glass(x,3.547,deck-.229,-.03,d)
          }
          glass(x,deck-.074,H-.138,-.063,d-.008)
          if(j)join(start+j*d,-.081,H-.049,.043,M.metal,.066)
          for(let l of [deck-.374,H-.187]){
             span(x,l,-.794,d-.234,.061,M.chrome)
             span(x,l-.137,-1.052,d-.676,.036,M.light)
             if(rich)for(let q of [-1,1])span(x+.933*q,l-.261,-1.067,.178,.108,M.light)
          }
       }
       join(start+.09,-.441,H+.047,.021,M.metal,.17)
       join(R-.112,-.418,H+.044,.037,M.metal,.197)
       // Clear upper floors and offset aluminium/LED chevrons. Each
       // strip is a single fitted face with a narrower diffuser.
       for(let j=0;j<n*2;j++){
          const a=start+.166+(sw-.344)*j/(n*2),b=a+d*.386
          for(let l=0;l<2;l++){
             if(l===0&&!side&&(j===4||j===5))continue
             const f=l?deck:.138,top=l?H-.123:deck-.301
             // The tread repeats across each storey, then reverses as
             // it passes the structural floor. Join all three knuckles.
             const A=side!==!!l?b:a,C=side!==!!l?a:b
             const h=top-f,t=j%2?.043:.035
             const pts=[[A,f],[C,f+h*.413],[A,f+h*.654],[C,top]]
             for(let k=1;k<pts.length;k++){
                const [x1,y1]=pts[k-1],[x2,y2]=pts[k],e=k%2?.009:0
                slash(x1,y1,x2,y2,.135+e,.096,M.chrome)
                slash(x1,y1,x2,y2,.164+e,t,M.light)
             }
          }
       }
       leaper(side?R-7.621:-.357,deck+1.781,.327,side?1.556:1.412)
       if(side){
          span(R-15.45,6.116,-.633,3.631,1.288,carbon)
          address(R-15.45,6.103,-.601,'PUMA',3.093,1.071,milk,0)
       }
       for(let l of (side?[.235,.755]:[.593]))
          k.night?.shop?.(start+l*sw,2.524,.174,5.34,0xfef6e7,.632)
    }
    // Oversized display sneaker beside the escalator. Transverse sections
    // carry a rolled gum sole, a stitched leather upper and a curved stripe.
    function sneaker(){
       const rows=[
          [-1.611,.102,.431,.493],[-1.556,.224,.374,.553],[-1.412,.394,.307,.659],
          [-1.156,.483,.254,.727],[-.81,.523,.217,.796],[-.484,.508,.207,.867],
          [-.153,.457,.214,.986],[.19,.413,.219,1.128],[.545,.383,.218,1.191],
          [.829,.412,.212,1.152],[1.149,.431,.208,1.196],[1.383,.38,.214,1.297],
          [1.541,.272,.241,1.337],[1.591,.124,.264,1.313]
       ]
       function surface(p,faces,m){
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(p,3))
          g.setIndex(faces);k.add(g,m)
       }
       function shell(profile,sole,m){
          const p=[],I=[],n=profile.length,end=(rows.length-1)*n
          for(let [x,w,b,t] of rows){
             const a=p.length/3
             for(let i=0;i<n;i++){
                const [f,z]=profile[i],j=a+i,l=a+(i+1)%n
                p.push(x,b+f*(sole?.212:t-b),w*z)
                if(a)I.push(j-n,l-n,j,j,l-n,l)
             }
          }
          for(let j=2;j<n;j++)I.push(0,j,j-1,end,end+j-1,end+j)
          surface(p,I,m)
       }
       function tape(points,m){
          const I=[]
          for(let i=2;i<points.length;i+=2)I.push(i-2,i,i-1,i-1,i,i+1)
          surface(points.flat(),I,m)
       }
       G(R-4.344,.089,-1.412,.187,()=>{
          beam(0,-.024,0,3.594,.103,1.542,0xa29d95,23)
          shell([[.03,.98],[-.14,1.047],[-.86,1.034],[-1,.91],[-1,-.91],[-.86,-1.034],[-.14,-1.047],[.03,-.98]],true,0xbe955b)
          shell([[1,0],[.984,.43],[.863,.872],[.643,1],[.226,1.017],[0,.987],
              [0,-.987],[.226,-1.017],[.643,-1],[.863,-.872],[.984,-.43]],false,0xf5f1e4)
          const trim=[],welt=[],lip=[]
          for(let i=0;i<rows.length;i++){
             const [x,w,b,t]=rows[i]
             welt.push([x,b-.139,w*1.058],[x,b-.109,w*1.058])
             if(i>=3&&i<=11){
                const l=[.17,.153,.141,.148,.194,.257,.331,.459,.591][i-3]
                const h=[.263,.263,.309,.373,.438,.507,.607,.694,.775][i-3]
                trim.push([x,b+(t-b)*l,w*1.044],[x,b+(t-b)*h,w*(h>.68?.993:1.029)])
             }
             if(i>=8&&i<=12){
                const z=w*(i===8||i===12?.061:.497)
                lip.push([x,t+.014,z],[x,t+.014,-z])
             }
          }
          tape(trim,M.gold);tape(welt,0x886642);tape(lip,0x594735)
          // Each lace follows the crown, with metal tips on either side.
          for(let i=0;i<6;i++){
             const j=4+(i>>1),q=i%2?.656:.172
             const v=rows[j].map((n,t)=>n+(rows[j+1][t]-n)*q)
             const [x,w,b,t]=v,lace=[]
             for(let s of [-1,-.53,0,.53,1]){
                const u=x+s*(i%2?.044:-.044),y=t+.049-.107*s*s
                lace.push([u-.043,y,w*s*.809],[u+.043,y+.021,w*s*.809])
             }
             tape(lace,milk)
             span(x,t-.091,w*.894,.089,.047,M.chrome)
          }
          slash(.341,.793,.772,.919,.41,.041,M.gold)
       })
    }
    function movements(){
       // The escalator reads through the side glass from the Saks
       // crossing. The stringers follow the real rise of the mezzanine.
       const x=R-10.218,a=7.024,d=-1.562,rise=deck-.272
       const slope=atan2(-rise,a),len=hypot(a,rise)
       beam(x,deck*.5-.233,d,len+.154,.396,1.204,0x383e42,28,0,0,slope)
       for(let j=0;j<21;j++){
          const u=x+a*(.5-(j+.5)/21),y=.191+j*rise/20
          tile(u,y,d,a/21+.013,1.116,0x999da0)
          span(u,y-.075,d+.543,a/21+.013,.171,0x54585a)
       }
       for(let s of sides){
          const z=d+s*.603
          P(x,deck*.5+.323,z,len,.891,M.smoke,0,0,slope)
          slash(x-a*.5,deck+.763,x+a*.5,1.035,z+.02,.091,ink)
          slash(x-a*.5,deck+.674,x+a*.5,.946,z+.042,.042,M.light)
       }
       // Shoe ribbons, track plinth and a blue campaign hanging above.
       for(let j=-1;j<=1;j++){
          const u=start+4.301+j*.987,y=.813+(j+1)*.196
          beam(u,y*.5,-.917,.893,y,.883,[ink,0xf3f2e9,0xb51c24][j+1],23)
          trainer(u,y+.031,-.747,[silver49,0xbd2225,ink][j+1],-.09+j*.193,true)
       }
       poster(0,start+4.422,5.973,-1.738,3.423,2.873)
       for(let j=0;j<4;j++){
          const u=start+9.079+j*2.536
          view(j%2,u,5.996,-1.498,2.267,2.858)
          for(let t of [-1,1])span(u+t*1.164,6.04,-1.391,.058,3.177,M.light)
       }
       for(let j=0;j<4;j++){
          const y=.734+j*.481,x=start+10.154
          shelf(x,y,-1.472,5.222,.073,.522,M.metal)
          span(x,y-.043,-1.184,5.091,.036,M.light)
          for(let q=-3;q<=3;q++){
             const u=x+q*.706
             const color=[0xbb2c31,0xe4e4df,0x343441,0xdfa746,0x9ba3a6,ink][(q+3+j*2)%6]
             slash(u-.113,y+.137,u+.108,y+.077,-1.328,.101,color)
             span(u+.018,y+.054,-1.361,.336,.058,milk)
             span(u+.116,y+.082,-1.306,.143,.039,color)
          }
       }
    }
    const silver49=0xb5bcc0
    function sports(){
       const r=0xb21a21
       // A pair of stepped display decks in front of the merchandising
       // wall. Keep all equipment fully behind the outer glass.
       for(let s of sides){
          const x=s*4.55
          beam(x,.253,-1.321,3.782,.442,1.612,s>0?ink:milk,23)
          span(x,.422,-.494,3.551,.039,s>0?M.light:r)
          shelf(x,.497,-1.316,3.71,.057,1.581,0x888e8b)
          for(let j=-1;j<=1;j++)tile(x+1.092*j,3.951,-1.659,.039,2.467,M.light,true)
          if(s===1){
             poster(1,x+1.042,2.284,-2.022,1.89,3.154)
             beam(x-.704,.792,-1.214,1.519,.544,1.008,r,23)
             trainer(x-.704,1.132,-1.104,0xdad4c8,-.232,true)
             address(x-.707,.803,-.694,'SPEEDCAT',1.021,.15)
          }else{
             // Cut vinyl lane lines track back across the display.
             span(x+.363,1.782,-2.464,2.901,2.49,0xb52e30)
             for(let j=0;j<5;j++)slash(x-.946+j*.188,.575,x+.982+j*.188,2.99,-2.427,.061,milk)
             athlete(x+.012,.528,-1.112,-.317,'run',ink,0x383535,0xc82827)
          }
       }
       for(let j=0;j<3;j++){
          const x=2.961+j*.737
          beam(x,5.339,-1.069,.652,1.764,.359,j===1?r:carbon,19)
          for(let y of [4.956,5.317,5.678])span(x,y,-.863,.568,.073,M.light)
       }
    }
    function office(){
       // A separate 25 ft window, office lobby and service bay finish
       // the elevation on East 49th. Each takes its own pavement level.
       const a=7.623,ox=start-a,wLobby=9.556,sl=ox-wLobby,service=sl-L
       const mid=ox-.5*wLobby,fl=level(mid)+.096,flo=level(ox+a*.5)+.06
       casework(ox+a*.5,a-.015,flo,3.547,iron)
       casework(mid,wLobby-.034,fl,3.378,0x675b47)
       for(let [x,d] of [[ox,.297],[sl,.438],[L+.133,.262]]){
          upright(x,H*.5-.123,-.089,d,H+.356,.444,pale)
          span(x,H*.413,.156,d*.743,H*.787,stone)
       }
       for(let x of [sl,ox])P(x,H*.5,-1.737,3.687,H+.748,stone,half)
       P(ox-.084,H*.5,-1.731,3.722,H+.682,stone,-half)
       P(start-.032,H*.5,-1.743,3.746,H+.698,carbon,-half)
       // Preserve the distinction between polished stone and the dark
       // unlettered lease next to it. The rear room is softly screened.
       rear(ox+a*.5,-.651,H,-3.511,a,4904,8)
       glass(ox+a*.5,flo,H-.184,-.053,a-.232)
       for(let i=1;i<=3;i++)join(ox+a*.25*i,-.268,H,-.08,ink,.093)
       for(let i=0;i<4;i++){
          const x=ox+a*(i+.5)/4
          view(6+i%2,x,2.352,-.736,a*.247,4.963)
          span(x,4.89,-.447,a*.239,.027,M.light)
       }
       shelf(ox+a*.5,4.353,.029,a-.173,.153,.404,carbon)
       shelf(ox+a*.5,3.329,.041,a-.161,.086,.362,ink)
       // Bronze drum and staffed-looking reception backed by a light
       // stone wall. Door swings and the canopy clear the public walk.
       rear(mid,-.611,H,-3.289,wLobby,4905,10)
       glass(mid,fl+3.146,H-.098,-.017,wLobby-.146)
       for(let i=-2;i<=2;i++){
          const x=mid+i*wLobby*.2
          join(x+.913,fl+3.135,H,-.112,M.metal,.063)
          tile(x,H-.133,-1.342,.085,2.017,M.light,true)
          span(x,5.629,-2.803,.081,4.646,M.gold)
       }
       for(let s of sides){
          const x=mid+s*3.037
          glass(x,fl+.096,fl+3.213,-.133,3.272)
          pair(x,fl,2.936,fl+3.107,-.251,M.metal)
          join(x+1.504*s,fl-.292,3.807,-.109,M.metal,.184)
          shelf(x,fl+1.067,-2.483,2.378,.202,.553,M.gold)
          beam(x,fl+.493,-2.511,2.328,.961,.447,0x5e4736,19)
          span(x,fl+2.055,-2.843,.51,.93,M.light)
       }
       drum(mid,fl,1.227,-1.076,M.gold)
       beam(mid,fl+3.436,.063,wLobby-.234,.482,1.683,carbon,31)
       span(mid,fl+3.228,.918,wLobby-.331,.034,M.light)
       address(mid,fl+3.459,.932,'4   E A S T   4 9',3.18,.241)
       k.night?.shop?.(mid,2.337,.158,5.631,0xffdfb8,.578)
       // Rolling doors on the steeper eastern end.
       const sc=L+.5*service
       span(sc,H*.5-.481,-.133,service,H+1.02,slate)
       for(let i of sides){
          const x=sc+i*service*.242,h=level(x)
          upright(x,h+1.733,-.059,service*.436,4.291,.147,0x46454a)
          for(let j=0;j<18;j++)span(x,h+.081+.212*j,.037,service*.409,.025,0x242528)
          span(x,h+3.841,.066,service*.404,.084,carbon)
          span(x,h+1.531,.079,.694,.34,milk)
          address(x,h+1.536,.09,'SERVICE',.601,.153,iron)
       }
       shelf(sc,4.197,.041,service-.134,.311,.318,stone)
       span(sc,6.324,-.098,service-.472,3.033,iron)
       for(let i=0;i<12;i++)span(sc,5.139+i*.217,.027,service-.615,.051,tin)
    }
    G(0,base,0,0,()=>{
       if(number===603)k.phases(aldo)
       else if(number===605)k.phases(citizen)
       else if(side)k.phases(showroom,movements,sneaker,office)
       else k.phases(showroom,sports)
    })
 }
 // A ribbon follows two successive profiles in 3D. This keeps the
 // scalloped masonry and ceilings closed at each bend.
 function sweep47(m,steps,section){
    const pos=[],index=[]
    for(let j=0;j<=steps;j++){
       section(j/steps,pos)
       const i=j*2
       if(i)index.push(i-2,i-1,i,i,i-1,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(index);k.add(g,m)
 }
 // East side, 47th to 48th. The three narrow party walls sit on
 // different grades. Keep the room, doorway and sill local to each lot.
 function gold47(number,w,base,top,sample){
    const H=top-base,L=-.5*w,R=-L,level=x=>sample(x)-base
    const milk=0xf1eee7,charcoal=0x242221,ivory=0xe4dcc7
    const shelf=(x,y,z,a,b,d,m)=>beam(x,y,z,a,b,d,m,28)
    const stile=(x,y,z,a,b,d,m)=>beam(x,y,z,a,b,d,m,19)
    const band=(x,y,z,a,b,m)=>P(x,y,z,a,b,m)
    const pave=(x,y,z,a,d,m,under=false)=>P(x,y,z,a,d,m,0,under?half:-half)
    const pane=(x,y,t,z,a)=>P(x,(y+t)*.5,z,a,t-y,M.smoke)

    function mark(id,x,y,z,a,b,u,v){
       const n=faces.indexOf(id),s=(n%2)*512,t=(n>>1)*48
       card(M.signs,x,y,z,a,b,(s+u)/1024,(t+2)/1536,(s+v)/1024,(t+46)/1536)
    }
    function liner(f,d,bottom,sideshade){
       band(0,f-.753,.025,w,1.569,charcoal)
       pave(0,f+.019,-.5*d,w,d+.064,bottom)
       pave(0,H-.033,-.5*d,w,d+.052,ash,true)
       for(let s of sides)P(s*(R-.018),H*.5-.261,-d*.5,d+.11,H+.667,sideshade,-s*half)
       shelf(0,f+.04,-.045,w-.016,.084,.194,M.chrome)
       shelf(0,H-.033,.018,w-.024,.143,.351,stone)
    }
    // 587. Two deep round arches with rusticated stone, separate
    // bronze reveals and small changes of light on the arrises.
    const crown=4.347,rad=1.741,outer=1.996,axis=2.347
    function portal47(x){
       const n=rich?18:14
       const arc=(r,a,R,b,m)=>sweep47(m,n,(j,p)=>{
           const C=cos(pi*j),S=sin(pi*j)
           p.push(x+r*C,crown+r*S,a,x+R*C,crown+R*S,b)
       })
       sweep47(0xc3b9a5,n,(j,p)=>{
          const u=x+outer*cos(pi*j)
          p.push(u,crown+outer*sin(pi*j),.089,u,H-.372,.089)
       })
       arc(1.911,.227,outer,.089,stone)
       arc(1.846,.227,1.911,.227,pale)
       arc(1.797,.199,1.846,.227,ash)
       arc(rad,.185,1.797,.199,M.chrome)
       arc(rad,-.291,rad,.185,0x6b6559)
       if(rich)arc(rad-.04,-.283,rad,-.291,0x382c23)
       for(let s of sides){
          const X=x+s*(rad+.084)
          stile(X,crown*.5-.112,.027,.154,crown+.242,.381,0x685c49)
          band(X,crown*.5,.226,.123,crown,M.chrome)
          stile(x+s*1.899,crown*.5-.105,.078,.19,crown+.237,.285,stone)
          band(x+s*1.875,crown*.5,.244,.062,crown,pale)
          shelf(x+s*1.861,crown-.069,.112,.235,.169,.352,bronze)
          band(x+s*1.866,crown-.007,.296,.261,.034,M.gold)
       }
       pane(x,.081,crown+rad+.02,-.297,rad*2+.03)
       shelf(x,crown-.043,-.309,rad*2+.086,.088,.095,M.chrome)
    }
    function archedWall(){
       liner(.076,6.488,0xbab4a3,0xb2a89a)
       for(let i of [-1,0,1]){
          const a=i?R-axis-outer:2*(axis-outer),x=i*(R-a*.5)
          stile(x,H*.5-.311,-.114,a-.022,H+.639,.384,0xbeb5a2)
          band(x,3.471,.105,a*.851,6.781,0xccc2ad)
          beam(x,.237,.061,a+.033,.597,.362,0x686355,23)
          for(let j=0;j<9;j++)band(x,.566+.648*j,.122,a-.016,.017,ash)
          shelf(x,crown-.076,.125,a+.081,.143,.309,pale)
          band(x,crown-.025,.309,a+.062,.038,M.gold)
       }
       for(let s of sides)portal47(axis*s)
       shelf(0,H-.172,.102,w-.046,.343,.461,pale)
       shelf(0,H-.392,.106,w-.028,.092,.628,ash)
       shelf(0,H-.439,.166,w-.039,.041,.591,stone)
       const y=H-.911
       band(0,y,.144,w-.349,.788,0x6c6559)
       band(0,y,.156,w-.458,.695,0x222528)
       title('THE TRAVEL AGENCY',.019,y-.019,.189,7.766,.628,0x080907,3)
       title('THE TRAVEL AGENCY',0,y,.234,7.766,.628,0xf5e7ca,3)
       if(!lettering)sign('587',0,y,.192,7.728,.649)
       for(let s of sides)band(0,y+s*.376,.182,w-.376,.017,M.gold)
       // Fine vertical appliance on the central pier and a separate
       // brass trim along the base of the large display window.
       band(0,2.255,.174,.339,.484,charcoal)
       title('587',0,2.259,.186,.289,.124,0xf8e9ba,0)
       shelf(axis,.167,-.129,3.508,.165,.444,0x76634a)
       band(axis,.237,.114,3.456,.029,M.gold)
       shelf(-axis,2.953,-.256,3.476,.349,.31,iron)
       sign('587',-axis,2.958,-.086,3.344,.327)
       pair(-axis,.101,2.657,2.833,-.369,M.chrome,.121)
       for(let s of sides)stile(-axis+s*1.389,1.47,-.278,.059,2.781,.127,M.chrome)
       for(let x of [-axis,axis])k.night?.shop?.(x,2.415,.131,3.317,0xffe8be,.682)
    }

    function vault(){
       // An inverted barrel hangs along the long axis of the shop. The
       // ceiling droops over the central counter and rises at each wall.
       const f=x=>3.135+1.431*x*x/(R*R)
       band(0,H*.5-.186,-6.335,w,H+.464,0xc6b7a1)
       band(0,1.97,-6.172,w-.26,3.82,0x83765f)
       sweep47(0xeee5d4,18,(t,p)=>{
          const x=R-t*w
          p.push(x,f(x),-6.391,x,f(x),-.921)
       })
       sweep47(0xd3c7ae,18,(t,p)=>{
          const x=R-t*w
          p.push(x,f(x),-.921,x,H-.126,-.921)
       })
       sweep47(M.light,18,(t,p)=>{
          const x=R-t*w
          p.push(x,f(x),-.902,x,f(x)+.067,-.902)
       })
       for(let i=-3;i<=3;i++){
          const x=i*1.244
          band(x,5.396,-.868,.021,3.478,0x988976)
          pave(x,f(x)-.019,-3.587,.038,5.192,M.light,true)
          band(x,1.628,-6.152,.083,2.984,M.light)
          shelf(x,.481,-5.951,1.206,.885,.561,0x9b917e)
          band(x,.889,-5.648,1.169,.035,M.light)
       }
       for(let s of sides){
          const x=s*axis
          band(x,2.159,-6.111,2.784,2.026,0xe1dbcf)
          for(let i=-2;i<=2;i++){
             band(x+i*.468,2.113,-6.072,.016,1.742,0xb7ae9e)
             band(x+i*.468,2.021,-6.061,.216,.236,M.light)
          }
          for(let j=0;j<4;j++){
             const z=-1.684-1.316*j
             P(s*(R-.047),1.863,z,.074,3.599,M.light,-s*half)
             band(s*3.566,3.578,z,.352,.076,M.light)
          }
       }
       // Stone pods on the display side, with rounded shadows at their
       // bases. Keep the left arch transparent through the door leaves.
       function pod(x,z,a,d,h,m){
          const n=rich?12:10,positions=[],index=[]
          const rings=[[.089,.776,0],[h*.221,1,.109],[h*.62,.886,.196],[h*.94,.694,.107],[h,.517,-.012]]
          for(let [y,r,shift] of rings){
             const v=positions.length/3
             for(let j=0;j<n;j++){
                const F=pi*2*j/n,q=v+j,t=v+(j+1)%n,W=r*(1+.113*sin(F*3+y))
                positions.push(x+a*(shift+W*cos(F)),y,z+d*W*sin(F))
                if(v)index.push(q-n,q,t-n,t-n,q,t)
             }
          }
          const peak=positions.length/3
          positions.push(x-.08*a,h+.006,z)
          for(let j=0;j<n;j++)index.push(peak-n+j,peak,peak-n+(j+1)%n)
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index)
          k.add(g,m)
       }
       pod(2.749,-1.427,1.372,.804,1.261,0xe4dbca)
       pod(1.355,-2.394,.744,.754,1.743,0xc8bda9)
       for(let s of sides){
          const x=2.74+s*.339
          beam(x,1.356,-1.438,.284,.186,.241,s<0?0xc2a587:0x736151,23)
          band(x,1.366,-1.301,.173,.091,milk)
       }
       band(2.317,2.098,-.254,2.257,.031,M.chrome)
       title('F I F T H   A V E N U E',2.317,2.265,-.228,2.492,.181,milk)
       title('N E W   Y O R K',2.317,1.939,-.227,1.474,.134,milk)
    }
    function phoenix(){
       // 585. A narrow double-height red glass box sits between two
       // dark reveals. The gold phoenix and Chinese inscription have
       // independent proportions from the shallow Roman fascia.
       const g=.072,F=4.61
       liner(g,3.632,0xd6b495,0x651b13)
       rear(0,-.339,4.142,-3.533,w,585,28)
       band(0,6.697,-.039,w,4.996,0x531615)
       band(0,6.806,.064,w-.262,3.903,0x9d1b1c)
       for(let s of sides){
          const x=s*(R-.141)
          stile(x,H*.5-.238,.03,.222,H+.549,.304,0x262426)
          band(x,H*.5,.199,.11,H-.058,M.chrome)
          stile(s*(R-.319),H*.5,.093,.049,H-.152,.154,M.gold)
       }
       shelf(0,F,.18,w-.35,.88,.417,charcoal)
       sign('lfx',0,F,.412,w-.532,.687)
       for(let s of sides)band(0,F+s*.408,.408,w-.39,.027,M.gold)
       // All four illuminated symbols are individually cropped. Use
       // matching lacquer on the rest of the sign, under clear glass.
       band(0,6.837,.136,w-.659,3.644,0x9b1419)
       mark('585',0,7.231,.162,4.482,1.261,9,224)
       mark('585',0,5.936,.177,2.761,.746,246,489)
       pane(0,5.083,H-.105,.208,w-.419)
       for(let i=1;i<4;i++)band(-2.375+i*1.188,6.915,.231,.018,3.641,0x811718)
       for(let a of [5.174,8.624])band(0,a,.252,w-.547,.076,M.chrome)
       // Warm oak frame, paired brass handles and ribbed threshold.
       for(let i of [-1,1]){
          const x=i*1.041
          stile(x,2.162,.03,.14,4.35,.26,0x4d2116)
          band(x,2.133,.177,.064,4.138,M.gold)
          stile(i*.155,1.226,.081,.038,1.235,.048,M.gold)
       }
       pane(0,g,4.212,-.102,2.102)
       pair(0,g,1.956,2.987,-.154,M.gold)
       shelf(0,3.227,-.113,1.981,.171,.393,0x582920)
       band(0,3.311,.107,1.944,.045,M.light)
       title('585',0,3.615,.098,.554,.208,0xffdf9c,1)
       for(let j=0;j<4;j++)pave(0,.107,-.149-.048*j,1.882,.023,M.gold)
       k.night?.shop?.(0,2.448,.194,4.944,0xffb966,.837)
    }
    function jewels(){
       for(let s of sides){
          const x=s*1.838,a=1.411
          pane(x,.152,4.257,.036,1.538)
          beam(x,.281,-.372,1.484,.51,.946,0x3c211a,23)
          band(x,.389,.121,1.424,.041,M.gold)
          bench(x,.436,a,s<0?8:7,2)
          // The cases rise in front of a crimson backing. The two
          // necklace busts stand under small individually lit cornices.
          band(x,2.933,-.969,1.529,2.388,s===1?0x66171f:0x491216)
          for(let j of sides)band(x+j*.679,2.955,-.862,.026,2.229,M.light)
          shelf(x,3.941,-.48,1.395,.157,.843,M.gold)
          band(x,3.862,-.043,1.294,.034,M.light)
          for(let j=0;j<3;j++){
             const A=.259+j*.117
             sweep47(j===1?M.light:M.gold,rich?12:8,(u,p)=>{
                const a=(1-u)*pi
                p.push(x+A*cos(a),3.473-A*1.5*sin(a),-.718,
                       x+(A+.018)*cos(a),3.473-(A+.018)*1.5*sin(a),-.718)
             })
          }
          P(x,2.664,-.672,.124,.183,M.gold,0,0,pi*.245)
          band(x,2.66,-.665,.058,.07,M.light)
          title(s>0?'1 8 4 8':'L F X',x,3.618,-.688,.658,.133,0xffda92,1)
       }
    }
    // 581. The jeweller is upstairs above a New York gift shop. The
    // short recessed flagstone entrance at right serves the upper floors.
    const split=R-1.534,width=split-L,center=(L+split)*.5,step=width*.337
    const logo=(i,x,y,z,a,b)=>mark('mc',x,y,z,a,b,6+i*56,58+i*56)
    const stock=(i,x,y,z,a,b)=>mark('forty9',x,y,z,a,b,3+i*128,125+i*128)
    function gifts(){
       const f=.116
       liner(f,4.687,0x8c8174,0x9a856f)
       rear(center,-.483,3.749,-4.573,width,581,8)
       for(let x of [L+.117,split,R-.126])stile(x,1.826,-.081,.166,4.336,.37,iron)
       for(let s of sides)P(split+s*.032,1.772,-2.309,4.713,4.867,iron,s*half)
       const lobby=(R+split)*.5
       rear(lobby,-.611,3.989,-3.124,R-split,583,10)
       pane(lobby,.039,3.727,-.139,1.398)
       for(let s of sides)stile(lobby+s*.564,1.438,-.105,.064,2.863,.119,M.chrome)
       shelf(lobby,2.854,-.083,1.199,.127,.185,M.chrome)
       stile(lobby-.416,1.283,.049,.044,.709,.071,M.chrome)
       beam(lobby,3.241,.013,1.397,.653,.241,charcoal,19)
       title('581',lobby,3.236,.149,1.083,.461,milk,0)
       band(lobby,4.423,-.048,1.648,1.897,iron)
       sign('salva',lobby,4.164,-.026,1.428,.281)
       // Dark enamel, bright dimensional lettering and soffit spots.
       band(center,4.11,-.297,width,1.722,0x131415)
       beam(center,4.138,.128,width-.003,1.307,.488,0x111417,31)
       sign('581',center,4.152,.396,width-.329,1.172)
       shelf(center,4.809,.173,width-.003,.104,.573,M.chrome)
       shelf(center,3.463,.115,width-.002,.124,.541,0x44474a)
       for(let i=0;i<6;i++)pave(L+.827+i*width/6,3.391,.221,.239,.117,M.light,true)
       const door=2.883
       for(let s of sides){
          const x=center+s*step
          const a=(width-door)*.5-.071,d=center+s*door*.5
          stile(d,1.653,-.084,.146,3.693,.308,M.chrome)
          pane(x,.133,3.457,-.031,a+.046)
          shelf(x,.226,-.268,a,.143,.706,M.chrome)
          shelf(x,3.089,-.039,a+.041,.547,.241,charcoal)
          for(let j=-2;j<=2;j++){
             const i=(j+5+(s>0?3:0))%9
             logo(i,x+j*.633,3.091,.099,.553,.468)
          }
          stile(x,1.526,-.054,.044,2.676,.112,M.chrome)
          k.night?.shop?.(x,2.163,.193,a,0xffefc5,.723)
       }
       pane(center,.116,3.431,-.622,door)
       pair(center,f,door-.139,2.971,-.629,M.chrome,.121)
       for(let s of sides){
          P(center+s*door*.5,1.715,-.382,.761,3.443,0x313133,-s*half)
          stile(center+s*1.156,1.387,-.579,.043,2.619,.081,M.chrome)
       }
       band(center,3.129,-.451,door,.511,charcoal)
       title('N E W   Y O R K   C I T Y',center,3.143,-.426,2.382,.227,milk,0)
       pave(center,f+.044,-1.771,door-.31,1.664,0x282624)
       for(let i=-2;i<=2;i++)pave(center+i*1.927,3.387,-2.357,.117,3.867,M.light,true)
    }
    function keepsakes(){
       // Clothing folded in front of hat and souvenir racks. The small
       // fabric pieces have their own silhouette even at grazing angles.
       const fabric=[milk,0x192637,0x8e181b,0x183756,0x171a21,0xe2a421,milk,0x132f46,0x142036]
       function tee(i,x,b,z){
          const c=fabric[i]
          band(x,b+.371,z,.487,.684,c)
          for(let s of sides)P(x+s*.214,b+.609,z-.017,.131,.217,c,0,0,s*.561)
          band(x,b+.692,z+.016,.126,.041,0x16191a)
          logo(i,x,b+.431,z+.028,.317,.319)
       }
       for(let s of sides){
          const x=center+s*step
          // The two windows meet opposite ends of the entry, so the
          // floor displays face each other across the interior aisle.
          const run=x+s*.705,bust=x-s*.764
          band(x,1.709,-1.859,3.428,2.971,0x34302f)
          beam(run,1.409,-1.505,1.744,2.226,.517,0x4c3930,19)
          for(let j=0;j<4;j++){
             const y=.569+.557*j
             stock((j+(s>0?1:3))%4,run,y,-1.228,1.627,.522)
             shelf(run,y-.262,-1.143,1.727,.035,.328,M.chrome)
             band(run,y-.237,-.978,1.663,.014,M.light)
          }
          shelf(bust,2.546,-1.481,1.457,.058,.588,0xe4d8c1)
          for(let i=0;i<4;i++){
             const u=bust+(i%2-.5)*.682,y=1.717-(i>>1)*.846
             tee((i+(s>0?4:0))%9,u,y,-1.379)
          }
          beam(x,.604,-.657,3.262,.681,.671,0x332720,23)
          shelf(x,.957,-.662,3.313,.067,.736,ivory)
          band(x,.888,-.287,3.257,.026,M.light)
          stock(s<0?2:0,x-.786,.59,-.305,1.524,.5)
          stock(s<0?0:3,x+.784,.59,-.306,1.529,.5)
          for(let j=0;j<(rich?6:4);j++){
             const p=x+(j-(rich?2.5:1.5))*(rich?.486:.693),h=1.136+.03*(j%2)
             beam(p,h,-.594,.412,.279,.367,fabric[(j+(s>0?1:5))%9],23)
             logo((j+(s>0?1:5))%9,p,h,-.388,.293,.241)
          }
          // A miniature skyline and yellow cabs read above the front
          // stock even through the reflected buildings opposite.
          const city=run-s*.153
          for(let j=-2;j<=2;j++){
             const h=j?.464-.073*abs(j):.628,u=city+j*.14
             band(u,1.391+h*.5,-.679,.127,h,j%2?0x808e96:0xa5a8a8)
             band(u,1.416+h*.5,-.655,.038,h-.078,0x3e4b54)
          }
          band(city,2.01,-.687,.028,.277,M.chrome)
          shelf(city,1.369,-.698,.882,.053,.237,0x52606c)
          for(let j=0;j<2;j++){
             const p=bust+(j-.5)*.63
             beam(p,1.377,-.611,.495,.136,.223,0xe5a328,23)
             band(p-.021,1.499,-.57,.272,.098,0x273541)
             band(p-.021,1.558,-.555,.291,.026,0xedb431)
             for(let q of sides)P(p+q*.143,1.32,-.486,.092,.092,ink,0,0,pi*.25)
          }
       }
    }
    function upstairs(){
       // Bright valances under heavy black plate windows. Hoods stop
       // well above pedestrians and only project over the near strip.
       const a=w/3
       band(0,6.752,-.776,w,4.119,0x232325)
       shelf(0,4.951,.11,w-.016,.267,.516,0x535153)
       for(let j=-1;j<=1;j++){
          const x=j*a
          rear(x,5.016,H-.032,-.493,a,5818+j,28)
          pane(x,5.042,H-.037,.034,a-.099)
          for(let s of sides){
             stile(x+s*(a*.5-.09),6.771,.063,.149,3.738,.237,0x242321)
             stile(x+s*.822,6.622,.106,.059,3.471,.114,0x29282a)
          }
          shelf(x,5.465,.123,a-.182,.081,.24,M.chrome)
          const lo=7.022,top=7.941,d=.753
          const angle=-atan2(d,top-lo)
          P(x,(lo+top)*.5,.153+.5*d,a-.108,hypot(d,top-lo),0x811712,0,angle)
          for(let s of sides){
             const y=x+s*(a*.5-.128)
             P(y,(lo+top)*.5,.168+.5*d,.031,hypot(d,top-lo),0xd6856c,0,angle)
          }
          band(x,lo-.164,.889,a-.116,.371,0x5a1819)
          sign('salva',x,lo-.156,.924,a-.129,.337)
          band(x,lo-.355,.932,a-.138,.048,0x671919)
          title('DIAMONDS & FINE JEWELRY',x,5.261,.152,a-.483,.231,0xffebcf,1)
       }
       shelf(0,H-.185,.117,w-.027,.212,.693,stone)
    }
    G(0,base,0,0,()=>{
       if(number===587)k.phases(archedWall,vault)
       if(number===585)k.phases(phoenix,jewels)
       if(number===581)k.phases(gifts,keepsakes,upstairs)
    })
 }
 function shop(id,w,base,top,sample,projected){
   const [name,c,type]=labels[id],jewel=type===2||type===3,metal=jewel?M.gold:id==='seph'?iron:tin
   const tall=top-base>7,y=base+3.09,doorH=2.59,faceH=tall?1.03:.76
   // A single jointed rear plane encloses the recess below the sill.
   P(0,(top+base-2.1)*.5,jewel?-1.343:-.79,w,top-base+2.1,iron)
   for(let s of sides)returnWall(s,w,base-.811,top,2.236)
   B(0,top-.08,-.29,w-.081,.2,1.12,c);B(0,y+faceH*.5,.009,w-.01,faceH,.22,c)
   const topY=y+faceH
   beam(0,y-.029,.075,w,.056,.18,metal,28)
   let slots=max(3,round(w/2.08)),dw=w/slots,index=Math.floor(slots/2)
   const signWidth=min(w-.19,max(2.21,name.length*.56))
   // Keep the entire rail, doorway and display on a shared projection.
   // With no city shader (standalone preview) use the printed displays.
   const floor=min(base,sample(-.5*w),sample(.5*w))-.022
   const room={x:0,w,h:y-floor,seed:faces.indexOf(id)*37+slots,
     salon:jewel?28:type===5?31:type===4?10:8,entrySide:0}
   const live=!['604','580','605'].includes(id)&&window.CityShopDepth?.bay
   if(projected)B(0,y+.5*faceH,.319,signWidth+.073,faceH,.501,c)
   sign(id,0,y+.5*faceH,projected ? .582:.149,signWidth,faceH-.014)
   for(let i=0;i<slots;i++){
     const x=(i+.5)*dw-.5*w,foot=sample(x),opening=i===index,gl=opening?4:type+((i+index)%2===1?6:0),bottom=foot+(opening ? .04:.29)
     const glass=opening?-.59:jewel?-1.192:-.26
     if(!live||!live(k,x,(bottom+y)*.5,glass,dw,y-bottom,room,bottom-floor)){
       view(gl,x,(bottom+y)*.5,glass,dw+.003,y-bottom)
       if(!opening&&!jewel&&id!=='604')P(x,(bottom+y)*.5,-.018,dw-.078,y-bottom,M.smoke)
     }
     B(x,bottom-.55,-.27,dw-(i===0||i===slots-1 ? .081:0),1.1,.68,opening?ash:c)
     if(opening){
       for(const s of [-1,1]){
         B(x+s*dw*.48,(bottom+y)*.5,-.28,.115,y-bottom,.78,c)
         B(x+s*.035,foot+doorH/2,glass+.046,.051,doorH,.06,metal)
         B(x+s*.176,foot+1.12,glass+.126,.033,.68,.058,M.chrome)
         for(const v of [.79,1.45])P(x+s*.176,foot+v,glass+.145,.064,.043,ash)
       }
       B(x,foot+doorH,glass+.05,dw,.093,.063,c)
       B(x,(y+foot+doorH)*.5,-.289,dw,max(.03,y-foot-doorH),.743,c)
       B(x,foot+.043,-.26,dw,.063,.75,ash)
     }else{
       beam(x,y-.044,-.084,dw,.055,.403,iron,28)
       B(x,foot+.28,-.075,dw,.081,.48,metal)
       if(jewel){
          bench(x,bottom,dw,i+faces.indexOf(id)*7+index,type)
          if(i%2===0)k.night?.shop?.(x,bottom+2.061,.121,dw*1.391,0xffdfab,.603)
       }
     }
     if(top-topY>.16){
       let d=top-topY
       if(tall||type===1||type===0){
          const hi=topY+d*.5
          if(!((id==='lulu'||id==='arc')&&live&&
              live(k,x,hi,-.214,dw,d,{...room,seed:room.seed+11,h:d}))){
             const tint=(slots+i)%4===0
             P(x,hi,-.704,dw,d,tint?0x4b4b46:0x3c4040)
             P(x,topY+d*.812,-.535,dw*.813,.034,0xe6dabc)
             P(x,hi,-.04,dw-.027,d,M.smoke)
          }
       }else P(x,topY+d*.5,-.218,dw,d,c)
       if(d>1.75)B(x,topY+.25,-.01,dw,.071,.146,metal)
     }
   }
   for(let j=0;j<=slots;j++){
     // Adjacent shops share a seam. Keep each reveal on its own side
     // so two different bronzes are never painted over the same plane.
     const a=j===0||j===slots,x=(j/slots-.5)*w+(j===0 ? .086:j===slots ? -.086:0)
     const f=sample(x)-.28
     B(x,(top+f)*.5,-.105,a ? .103:.085,top-f,.467,a?c:metal)
     if(id==='seph'&&a)for(let i=0;i<7;i++)P(x,f+i*.81+.18,.137,.097,.396,pale)
   }
   if(type===4||jewel||id==='ted'){
     B(0,topY+.09,.688,w*.86,.16,1.53,c);B(0,topY+.16,1.432,w*.86,.055,.064,metal)
     for(const s of [-1,1])B(s*w*.34,topY+.45,.722,.04,.041,1.56,metal,0,.433)
   }
 }
 function entrance580(w,base,sample){
   const D=1.968,y=base+3.449,W=w-.353
   // Recessed glass marquee and stainless beams at 580 Fifth Avenue.
   B(0,y,D*.5,W,.069,D,0x769fa0)
   for(let j=-2;j<=2;j++)B(j*W*.223,y-.079,D*.5,.113,.174,D+.07,M.chrome)
   B(0,y+.107,D-.054,W,.172,.113,tin)
   B(0,y+.056,.17,W,.259,.376,ash)
   for(let j=-2;j<=2;j++){
      const x=j*W*.237
      B(x,y-.038,D*.5,.09,.194,D+.208,M.chrome)
      beam(x,y+.035,D*.884,.074,.081,.199,M.chrome,31)
      B(x,y-.148,D*.827,.328,.03,.22,M.light)
   }
   for(let s of [-1,1]){
      const x=s*w*.383,f=sample(x)
      B(x,f+.318,.647,w*.191,.736,.764,ash)
      B(x,f+.654,.647,w*.202,.084,.817,stone)
      for(let j=-2;j<=2;j++)k.sphere(x+j*.258,f+.788,.631,.236,.209,.246,j%2?0x304530:0x394830)
   }
 }
 // 597 Fifth Avenue. A three-part iron shopfront spans two levels.
 // The five casement bays above it continue up to the slate mansard.
 function bookseller(w,y,sample){
   const inked=0x17191a,green=0x283329,brushed=0xcdad64,lightStone=0xd6cebf
   const post=w*.286,door=1.146,edge=w*.5-.682
   const side=(post+edge)*.5,span=edge-post,top=9.027
   const spring=6.142,rise=2.818,radius=post-.164
   const ground=x=>sample(x)-y
   // Paired cast-iron uprights, fluting, flared feet, neck rings and capitals.
   function columns(){
      for(let s of [-1,1]){
         const x=s*post,H=ground(x)
         B(x,(top+H)/2,.139,.572,top-H,.474,inked)
         k.rod(x,H+.154,.386,x,8.894,.386,.224,inked,10)
         for(let j=-2;j<=2;j++){
            const t=.517*j
            B(x+Math.sin(t)*.207,4.82,.388+Math.cos(t)*.207,.029,7.865,.033,j%2?0x39382e:0x292827,t)
         }
         for(let [h,t,b] of [[.09,.167,.326],[.259,.117,.303],[.409,.057,.28],[.834,.051,.274],[1.605,.157,.267],[4.39,.379,.239],[6.19,.202,.25],[8.457,.19,.264],[8.705,.314,.31],[8.929,.092,.364]]){
            const q=h<1?h+H:h
            k.rod(x,q-t/2,.393,x,q+t/2,.393,b,h===4.39||h<.357?inked:brushed,10)
         }
         for(let j=-1;j<=1;j++){
            const X=x+.165*j
            B(X,8.789,.678,.101,.361,.133,brushed,0,0,-.39*j)
            B(X,1.085,.613,.074,.438,.056,brushed,0,0,.233*j)
         }
      }
   }
   function filigree(){
      const p=[],faces=[]
      // Section ribbons sampled along elliptical and spiral paths.
      function ribbon(n,z,r,pos){
         const b=p.length/3
         for(let j=0;j<=n;j++){
            const t=j/n,[x,y]=pos(t),[a,b0]=pos(t+.001)
            const d=r/Math.max(.0000001,Math.hypot(x-a,y-b0))
            const dx=(b0-y)*d,dy=(x-a)*d
            p.push(x-dx,y-dy,z,x,y,z+r,x+dx,y+dy,z)
            if(j)for(let i=0;i<2;i++){
               const m=b+j*3+i;faces.push(m-3,m-2,m,m,m-2,m+1)
            }
         }
      }
      const coil=(x,y,w,h,turn,s)=>{
         ribbon(20,.319,.022,t=>{
            const a=turn+pi*3.13*t
            return [x+s*w*(1-t*.918)*Math.cos(a),y+h*(1-t*.918)*Math.sin(a)]
         })
      }
      ribbon(36,.293,.028,t=>[(radius+.088)*Math.cos(t*pi),spring+(rise+.104)*Math.sin(t*pi)])
      for(let s of [-1,1]){
         ribbon(44,.286,.025,t=>[side*s+1.216*Math.cos(t*2*pi),7.577+1.216*Math.sin(t*2*pi)])
         for(let dir of [-1,1]){
            const x=s*side+dir*.965
            coil(x,6.461,.225,.231,pi*1.6,-dir)
            coil(x-dir*.273,6.333,.126,.127,.73,-dir)
            coil(x,8.571,.198,.193,.73,dir)
         }
         for(let j=0;j<4;j++){
            const x=(4.157-.469*j)*s,b=8.65+j*.051
            coil(x,b,.244-.017*j,.218,.43+j*.281,s)
         }
         coil(4.154*s,8.167,.246,.281,1.581,s)
         coil(3.82*s,8.402,.191,.136,.631,-s)
         coil(4.297*s,7.674,.099,.208,-1.264,s)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(faces)
      k.add(g,brushed)
   }
   function lunettes(){
      const p=[],faces=[]
      function fill(x,w,a,b){
         const start=p.length/3
         for(let j=0;j<=24;j++){
            const t=(j/12-1),u=x+t*w
            p.push(u,a(t),.118,u,b(t),.118)
            if(j){const q=start+2*j;faces.push(q-2,q,q+1,q-2,q+1,q-1)}
         }
      }
      const curve=t=>Math.sqrt(1-t*t)
      fill(0,post-.121,t=>spring+rise*curve(t),()=>top)
      arch(0,spring,.202,radius,rise,.165,inked,28)
      for(let j=-5;j<=5;j++){
         const x=radius*j/6,h=rise*curve(j/6)
         B(x,spring+h*.5,.097,.054,h,.113,inked)
         B(x,(3.316+spring)/2,.092,.049,spring-3.316,.098,inked)
      }
      for(let j=1;j<3;j++){
         const h=rise*j/3
         B(0,spring+h,.108,2*radius*curve(j/3),.062,.136,inked)
      }
      B(0,spring,.196,w-1.241,.173,.237,inked)
      B(0,spring-.123,.273,w-1.291,.046,.075,brushed)
      for(let s of [-1,1]){
         const x=side*s
         fill(x,1.352,()=>spring,t=>7.577-1.273*curve(t))
         fill(x,1.352,t=>7.577+1.273*curve(t),()=>top)
         for(let j of [-1,0,1])B(x+.623*j,6.23,.084,.053,5.535,.151,inked)
         for(let j of [7.03,8.121])B(x,j,.104,2.362,.066,.172,inked)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(faces)
      k.add(g,inked)
   }
   function vestibule(){
      // Shallow display returns and lights visible through the clerestory.
      B(0,6.28,-3.824,w-.77,6.571,.211,0xb7a286)
      for(let s of [-1,1]){
         B(s*7.53,4.463,-1.977,.131,8.948,3.966,lightStone)
         B(0,5.381+s*.11,-3.641,w-.926,.068,.26,s<0?bronze:lightStone)
         const x=s*4.068
         k.rod(x,6.74,-2.821,x,8.721,-2.821,.022,bronze,5)
         k.rod(x,6.16,-2.821,x,6.816,-2.821,.189,M.light,8)
         for(let u of [6.125,6.826])k.rod(x,u-.051,-2.821,x,u+.051,-2.821,.224,bronze,8)
      }
      for(let j=-6;j<=6;j++){
         const a=j*pi/15,x=7.33*Math.sin(a),u=6.421+2.741*Math.cos(a)
         const d=Math.hypot(7.33*Math.cos(a),2.741*Math.sin(a))
         B(x,u,-2.061,d*.211,.191,j%2?3.921:3.829,j%2?0xcdaf85:0xc8a97e,0,0,-Math.atan2(2.741*Math.sin(a),7.33*Math.cos(a)))
      }
      arch(0,5.671,-3.318,5.79,2.388,.163,0xd5c7ad,18)
      if(!window.CityShopDepth?.bay?.(k,0,2.356,-2.941,15.273,4.902,{x:0,w:15.273,h:4.902,salon:8,seed:597,entrySide:0}))
         for(let j=-2;j<=2;j++)view(j===0?4:1,j*3.058,2.356,-2.941,3.058,4.902)
      for(let s of [-1,1]){
         const x=s*3.003
         B(x,.647,-1.327,2.143,.307,.844,0xb19776)
         B(x,.844,-1.327,2.238,.074,.937,pale)
         for(let j=-2;j<=2;j++){
            const h=.121*((j+3)%4)
            B(x+j*.417,.937+h*.5,-1.301,.347,.093+h,.292,[ink,lightStone,bronze][(j+2)%3])
            B(x+j*.417,1.002+h,-1.301,.336,.043,.294,0x514334)
         }
      }
   }
   function cases(){
      P(0,6.059,.025,edge*2,5.856,M.smoke)
      for(let s of [-1,1]){
         const x=s*(post+door)*.5,u=ground(x),w=post-door
         B(x,u+.114,.012,w,.547,.42,inked)
         B(x,u+.427,.068,w,.089,.339,brushed)
         B(x,3.325,.117,w,.196,.271,inked)
         P(x,(3.267+u+.473)/2,.043,w,3.267-u-.473,M.smoke)
         sign('edition',x,3.697,.211,2.971,.304)
         for(let t of [-1,1])B(x+t*w*.17,(3.262+u+.458)/2,.092,.034,3.262-u-.458,.079,inked)
         const q=side*s,h=ground(q)
         B(q,3.289,.091,span,.393,.309,inked)
         B(q,4.848,.086,.054,2.77,.087,inked)
         for(let j=-4;j<=4;j++)B(q+.281*j,3.366,.291,.061,.241,.086,brushed)
         if(s===1){
            B(q,1.642,-.534,span,3.282,.169,inked)
            sign('number',q,2.857,-.381,.751,.264)
            P(q,1.53,-.302,span-.119,2.566,M.smoke)
            for(let j of [-1,1])B(q+j*1.336,1.543,-.168,.236,3.146,.591,inked)
            B(q,1.36,-.214,.089,2.782,.143,inked)
         }else{
            B(q,h+.109,.081,span,.639,.387,inked)
            P(q,(3.274+h+.412)/2,.027,span,3.274-h-.412,M.smoke)
         }
      }
      for(let s of [-1,1]){
         const x=s*door
         B(x,1.733,.056,.236,3.897,.517,inked)
         B(x,1.712,.334,.091,3.67,.069,brushed)
         B(s*.043,1.516,-.042,.071,3.16,.183,bronze)
         B(s*.549,.179,-.034,1.023,.26,.217,bronze)
         P(s*.548,1.627,-.086,1.02,2.735,M.smoke)
         B(s*.213,1.207,.147,.037,.857,.056,brushed)
         for(let j of [-1,1])B(s*.213,1.209+j*.347,.078,.04,.032,.123,brushed)
         B(s*.733,3.859,.231,1.743,.209,.674,inked,0,0,-.443*s)
         B(s*.734,3.968,.523,1.726,.048,.089,brushed,0,0,-.443*s)
      }
      B(0,3.216,.224,2.42,.589,.263,inked)
      sign('number',0,3.224,.37,.615,.311)
      B(0,4.026,.383,.421,.514,.126,brushed,0,0,.785)
      for(let j=0;j<12;j++){
         const t=j*pi/6
         B(.282*Math.cos(t),4.023+.389*Math.sin(t),.51,.228,.053,.085,brushed,0,0,t)
      }
   }
   function stonework(){
      const step=29.8/7
      for(let s of [-1,1]){
         const x=(edge+.341)*s,H=ground(x)
         B(x,4.674+H*.5,.104,.659,9.884-H,.468,lightStone)
         B(x,H+.237,.179,.681,.733,.352,0x554f4b)
         B(x,1.476,.386,.435,.467,.106,bronze)
         for(let j=1;j<=16;j++)P(x,.481+j*.531,.357,.659,.011,0x907f69)
         for(let j=0;j<3;j++)B(x+j*.115*s,4.432,.36,.023,5.211,.041,pale)
         B(s*2.813,9.449,.532,.311,.266,.151,brushed,0,0,pi/4)
      }
      B(0,9.281,.126,w-.09,.621,.523,lightStone)
      B(0,9.622,.179,w,.164,.624,stone)
      B(0,9.697,.216,w,.066,.659,pale)
      B(0,9.329,.403,5.348,.546,.196,inked)
      sign('scribner',0,9.337,.517,5.27,.507)
      for(let i=0;i<14;i++){
         const x=(i-6.5)*.367
         B(x,9.062+.074*Math.cos(i*.931),.549,.341,.079,.147,brushed,0,0,-.224*Math.sin(i*.931))
      }
      const bay=w/5
      for(let i=-2;i<=2;i++){
         const x=i*bay
         for(let j of [-1,1])P(x+.356*j,11.684,.095,.043,2.733,inked)
         B(x,13.222,.177,bay-.489,.219,.342,pale)
         if(Math.abs(i)<2){
            for(let j=2;j<=5;j++)B(x,9.6+step*j,.22,bay-.464,.969,.168,0x3c4446)
            for(let j=0;j<7;j++)B(x+bay*(j-3)/8,14.318,.635,.067,.895,.11,0x645642)
            B(x,14.749,.624,bay,.108,.167,inked)
         }else{
            for(let s of [-1,1])B(x+s*bay*.206,17.401,.281,bay*.493,.161,.386,pale,0,0,-.491*s)
         }
         arch(x,33.484,.258,bay*.346,.589,.173,lightStone,8)
      }
      B(0,13.898,.336,bay*3.141,.319,.978,pale)
      for(let j=0;j<17;j++)B((j-8)*.91,39.398,.181,.343,.495,.48,lightStone)
      // A hanging flag across the central window bay.
      k.rod(.083,10.246,.307,.083,12.34,3.531,.041,tin,6)
      k.rod(.083,12.379,.311,.083,12.32,3.398,.016,iron,4)
      B(.127,10.657,2.478,.062,2.224,2.147,0x141717,0,-.522)
      for(let s of [-1,1])G(.127+.043*s,10.652,2.477,s*pi*.5,()=>sign('edition',0,0,.011,1.566,.249))
   }
   G(0,y,0,0,()=>k.phases(vestibule,cases,lunettes,columns,filigree,stonework))
 }
 // 575 and 608 are both glass corners, but their scales are very different.
 // The sportswear window spans three stories. Its silhouette is one flat
 // piece of cut metal, with each setback of the tail defined in metres.
 function reptile(x,y,z,w){
   const path=new T.Shape()
   const points=[
     [59,56],[55,51],[47,47],[31,43],[21,38],[18,34],[20,32],[30,34],
     [43,35],[56,35],[65,33],[69,34],[72,32],[75,33],[81,32],[89,33],
     [94,32],[98,34],[100,33],[99,29],[95,28],[95,26],[92,27],[91,25],
     [88,26],[87,24],[84,25],[83,23],[80,24],[79,22],[74,23],[70,24],
     [67,26],[64,26],[62,23],[68,22],[78,18],[90,14],[98,13],[94,11],
     [82,11],[68,13],[63,15],[54,15],[51,13],[50,9],[53,6],[55,2],
     [51,4],[51,1],[48,3],[46,1],[44,4],[42,3],[41,7],[38,9],[36,12],
     [31,11],[24,12],[22,8],[18,5],[17,2],[15,3],[14,1],[12,3],[10,0],
     [10,3],[7,1],[8,5],[6,7],[7,11],[3,16],[2,21],[0,23],[1,26],[0,29],
     [2,32],[1,35],[4,36],[4,39],[7,39],[8,42],[11,42],[14,45],[17,45],
     [19,48],[23,47],[26,49],[30,49],[33,51],[37,50],[41,52],[46,52],
     [50,54],[53,53]]
   const u=a=>(a-50)*w/100,v=b=>(b-28)*w/100
   points.forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](u(a),v(b)))
   path.closePath()
   const g=new T.ShapeGeometry(path)
   k.add(g,M.light,matrix.makeTranslation(x,y,z))
   if(!near)return
   for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){
     const a=x+u(15+i*5.72+j*3.4),b=y+v(28.75-4.13*j)
     P(a,b,z+.019,w*.012,w*.019,0x245653,0,0,-.717)
   }
   P(x+u(71),y+v(29),z+.019,w*.027,w*.016,0x183a37,0,0,.294)
   for(let j=0;j<5;j++)P(x+u(76+4*j),y+v(19.7-1.26*j),z+.019,w*.012,w*.015,M.light,0,0,.725)
 }
 function avenuePennant(x,y){
   const fabric=0x211f1f
   B(x,y,.241,.193,.41,.248,M.metal)
   k.rod(x,y,.246,x,y+.34,2.958,.039,M.gold,8)
   k.sphere(x,y+.339,2.974,.057,.057,.062,M.gold)
   // Folded bottom edge and softly lifted top, below the angled pole.
   const cloth=new T.BufferGeometry(),v=[],idx=[]
   for(let j=0;j<=4;j++)for(let i=0;i<=8;i++){
      const h=j*.25,u=i*.125,dx=h*h*(.072*Math.sin(13*u)+.133*u)
      v.push(x+dx,y+.022+.285*u-h*(2.065+.107*Math.sin(3*u)),.483+2.329*u)
      const a=j*9+i
      if(i&&j)idx.push(a-10,a-9,a,a-10,a,a-1)
   }
   // Keep the reverse normals independent of the face seen from uptown.
   const back=v.map((x,i)=>i%3===0?x-.006:x)
   cloth.setAttribute('position',new T.Float32BufferAttribute([...v,...back],3))
   cloth.setIndex([...idx,...idx.map(j=>j+v.length/3).reverse()])
   k.add(cloth,fabric)
   for(let s of [-1,1]){
     G(x+.015+.081*s,y-.838,1.642,s*pi*.5,()=>sign('aritzia',0,0,0,2.149,.269))
   }
 }
 function galleryPortal(w,floor){
   const stone=0x344a46,gold=0xb68d4b,stain=0x1c2524,edge=w*.5-.037
   B(0,2.97,-1.322,w,9.42,.312,stain)
   const radius=2.44,top=4.479
   B(0,5.511,-.468,w-.071,4.255,.664,stone)
   if(!near)return
   for(let s of [-1,1]){
      const f=floor(s*edge)
      B(s*(edge+radius)*.5,(top+f-1)*.5,-.231,edge-radius,top-f+1,.849,stone)
      B(s*radius,(top+f)*.5,.073,.154,top-f,.276,bronze)
      B(s*(radius-.137),(top+f)*.5,.046,.068,top-f,.211,gold)
      B(s*2.954,1.946,.237,.195,.887,.188,M.light)
      for(let c of [1.47,2.426])B(s*2.954,c,.227,.247,.091,.248,M.gold)
   }
   arch(0,top,.05,radius,radius,.175,bronze,26)
   arch(0,top,.053,radius-.136,radius-.136,.093,gold,27)
   for(let j=-13;j<=13;j++){
      let x=.161*j,h=top-3.477+Math.sqrt((radius-.218)**2-x*x)
      B(x,3.477+h*.5,-.049,.039,h,.07,j%3===0?gold:bronze)
   }
   sign('608',0,3.117,.068,3.37,.433)
   B(0,3.51,.601,5.33,.113,2.016,stain)
   B(0,3.558,1.606,5.354,.041,.04,gold)
   if(!window.CityShopDepth?.bay?.(k,0,1.435,-.827,4.68,2.91,{x:0,w:4.68,h:2.91,salon:10,seed:608,entrySide:0}))
      view(4,0,1.435,-.827,4.68,2.91)
   for(let j=-2;j<=2;j++)B(j*1.14,1.425,-.696,.068,2.861,.167,gold)
   for(let j of [-1,1])B(j*.092,1.139,-.586,.048,.831,.053,gold)
   B(0,-.046,-.514,4.97,.176,1.172,0x72716a)
 }
 // Bands return around both corners. A curtain panel is transparent
 // only when close enough to see the shop interior. A solid coloured
 // transom carries the same silhouette through the intermediate level.
 // Each slab has its own crop, a few reversed to form bookmatches.
 function verde(x,y,z,w,h,i){
    const a=(i*41%87+87)%87/87,b=(i*13%37+37)%37/37
    let A=778+24*a,C=1012-31*b
    if(i%2)[A,C]=[C,A]
    const H=min(358,max(45,Math.round(abs(A-C)*h/w)))
    const v=779+(358-H)*a
    card(M.windows,x,y,z,w,h,A/1024,v/1152,C/1024,(v+H)/1152)
 }
 function polos(x,f,W,n){
    // Folded plackets and ribbed collars are picked out individually
    // against a wall of lit tennis shirts inside the Lacoste cube.
    const colors=[0xe3dec5,0xb02f35,0xdbaf5b,0x227469,0xe6d9ad,0x477e9b,0x253348]
    const g=new T.BufferGeometry()
    const shape=[[-.706,.68],[-.458,.954],[-.167,1],[0,.874],[.167,1],[.458,.954],[.706,.68],[.506,.538],[.441,.648],[.461,0],[-.461,0],[-.441,.648],[-.506,.538]]
    const poly=shape.map(([x,y])=>new T.Vector2(x,y))
    g.setAttribute('position',new T.Float32BufferAttribute(shape.flatMap(([x,y])=>[x,y,0]),3))
    g.setIndex(T.ShapeUtils.triangulateShape(poly,[]).flat())
    const d=W*.289
    beam(x,f+1.554,-1.173,W,2.881,.16,0x563e28,31)
    for(let j=0;j<3;j++){
       const y=f+.317+j*.858
       beam(x,y-.068,-1.009,W,.054,.273,M.chrome,28)
       P(x,y-.043,-.857,W-.08,.016,M.light)
       for(let i=-1;i<=1;i++){
          const c=colors[(n+2+2*i+3*j)%7],u=x+i*d,dx=min(.447,d*.695)
          const m=matrix.makeScale(dx,.719,1).setPosition(u,y,-.904)
          k.add(g,c,m)
          for(let s of sides)P(u+s*.047,y+.666,-.888,.11,.048,0xefebd9,0,0,s*.667)
          P(u+.104,y+.515,-.884,.059,.025,0x195b34)
       }
    }
 }
 function cornerShop(id,front,w,floor){
   const tennis=id==='lacoste',green=0x1c3530,frame=tennis?0x747d7e:0x584736,
     edge=w*.5,rail=tennis?4.253:4.041,sill=tennis?15.18:7.559
   const n=tennis?(front?7:9):front?9:17,dx=w/n
   // The surveyed trees are 4.6 m from the glass. Keep the doorway
   // and projecting wordmark on the first unobstructed north bay.
   const entrance=front?(tennis?-1:0):tennis?-2:3,ax=entrance*dx
   const door=front||!tennis,signX=door?ax:dx*1.49
   const bottom=min(floor(-edge),floor(edge),floor(0))-.08
   const lower={x:0,w,h:rail-bottom,seed:tennis?(front?425:834):608,salon:8,entrySide:0}
   const fitted=tennis?(front?[0,3,5,4,6]:[1,6,2,5,7]):(front?[1,6]:[2,8,14])
   function glasswork(){
     if(tennis){
        const sky=0x103843,tint=0x122d2d,mid=rail+(sill-rail)*.5
        const side=front?-1:1
        B(side*.133,mid,.138,w+.206,sill-rail-(front?0:.033),.174,tint)
        if(front)B(-edge-.144,mid,.138,.317,sill-rail+.034,.343,0x355357)
        for(let i=0;i<n;i++){
           const x=(i+.5)*dx-edge
           P(x,mid,.241,dx-.02,sill-rail,i%3===0?0x18474d:sky)
           if(near)P(x,mid,.279,dx-.026,sill-rail,M.smoke)
        }
        for(let j=0;j<=4;j++){
           let y=rail+j*(sill-rail)*.25
           B(0,y,.302,w,.035,.054,frame)
        }
        for(let j=0;j<=n;j++)B(j*dx-edge,mid,.303,.033,sill-rail,.059,frame)
        B(0,sill,.19,w,.149,.311,M.metal)
        if(front||near)reptile(front?0:dx*.83,9.826,.398,front?7.708:7.591)
     }else{
        for(let j=0;j<=n;j++){
           const x=j*dx-edge,wide=j%3===0||j===n,d=sill-rail
           B(x,rail+d*.5,.096,wide ? .171:.055,d,.263,wide?0x283b37:frame)
        }
        const room={x:0,w,h:sill-rail,seed:5451,salon:8,entrySide:0}
        if(!near||!window.CityShopDepth?.bay?.(k,0,(sill+rail)*.5,-.434,w,sill-rail,room)){
           P(0,(sill+rail)*.5,.047,w,sill-rail,0x475051)
        }
        B(0,sill,.021,w,.304,.423,green)
        if(near){
           for(let y of [sill-.104,rail+.136]){
              beam(0,y,.233,w,.943,.361,0x242e2b,28)
              for(let j=0;j<n;j++)verde((j+.5)*dx-edge,y,.438,dx-.021,.908,j+(y<6?13:0))
              beam(0,y-.459,.406,w,.038,.041,0x78654a,28)
           }
           for(let j=0;j<=n;j++){
              if(j%3&&j!==n)continue
              const x=(j-.5*n)*dx+(j===0?.162:j===n?-.162:0)
              beam(x,(sill+rail)*.5,.218,.211,sill-rail,.261,0x24312b,19)
              if(j!==0&&j!==n)for(let s of sides)P(x+s*.141,(sill+rail)*.5,.235,.028,sill-rail-.8,0x332c24)
           }
        }
     }
     if(!near){
        P(0,rail*.5,.086,w,rail,tennis?0x374c51:0x53473b)
        B(signX,rail,.585,5.282,.158,1.365,frame)
     }
   }
   function displays(){
      if(front){
         const side=tennis?-1:1
         B((edge+.131)*side,rail*.5-.141,.143,.293,rail+.371,.319,frame)
      }
      B(0,rail-.049,.069,w,.141,.407,frame)
      B(0,rail-.134,.183,w,.034,.097,M.gold)
      B(0,rail*.5-1.01,-1.792,w,rail+2.104,.108,iron)
      returnWall(tennis===front?1:-1,w,bottom-.398,rail,1.887)
      for(let j=0;j<n;j++){
         const x=(j+.5)*dx-edge,entry=door&&abs(x-ax)<.082
         const f=floor(x)+(entry ? .041:.159),g=entry?-.653:-1.522
         if(!window.CityShopDepth?.bay?.(k,x,(f+rail)*.5,g,dx,rail-f,lower,f-bottom))
            view(j%2,x,(f+rail)*.5,g,dx,rail-f)
         beam(x,f-.571,-.763,dx-.005,1.147,1.809,entry?stone:green,20)
         B(x,f-.024,.114,dx-.026,.071,.133,frame)
         if(!entry){
            P(x,(rail+f)*.5,.098,dx-.051,rail-f,M.smoke)
            const shelf=!fitted.includes(j)&&(j%4===0||j===n-2)
            if(shelf){
               const height=.389+.156*(j%3),col=tennis?0xe8e0cd:0x957d5d
               B(x,f+height*.5,-.46,dx*.633,height,.409,col)
               B(x,f+height,-.46,dx*.641,.037,.419,frame)
               for(let p of [-1,1]){
                  for(let v=0;v<2+j%3;v++)B(x+p*.237,f+height+.043+v*.052,-.441,.34,.046,.287,
                    tennis?[green,stone,pale][v%3]:[ash,0x867062,stone][v%3],p*.015*(j+v),0,.016)
               }
            }
         }else{
            const high=2.815
            for(let s of [-1,1]){
               B(x+s*.034,f+high*.5,g+.046,.041,high,.061,frame)
               B(x+s*.123,f+1.297,g+.199,.039,1.44,.044,tennis?M.chrome:M.gold)
               for(let v of [.69,1.906])B(x+s*.123,f+v,g+.116,.041,.044,.15,frame)
               B(x+s*(dx*.5-.072),f+high*.5,-.136,.093,high,.805,frame)
            }
            B(x,f+high,-.196,dx,.087,.721,frame)
         }
         if(j%2===0)P(x,rail-.114,-.018,dx*.86,.047,M.light)
      }
      for(let j=0;j<=n;j++){
         const x=j*dx-edge,f=floor(x)-.214,corner=j===0||j===n
         B(x,(rail+f)*.5,.012,corner ? .116:.049,rail-f,.637,frame)
         if(j&&j<n)B(x,(rail+f)*.5,.332,.023,rail-f,.035,tennis?M.chrome:M.gold)
      }
   }
   function mannequins(){
      // Exposed warm lit cases replace the same five shelves repeated
      // around every corner. The side leases use different outfits.
      const spots=tennis?(front?[0,3,5]:[1,6]):(front?[1,6]:[2,8,14])
      for(let a=0;a<spots.length;a++)k.phases(function tailorCase(){
         const j=spots[a],x=(j+.5)*dx-edge,f=floor(x)+.171
         const H=.239+(j%3)*.166,pan=dx*(a===0?.748:.878)
         const col=tennis?(a?0x27574e:0xe0d4b8):0x655349
         beam(x,f+H*.5,-.722,pan,H,1.028,col,31)
         if(!tennis)verde(x,f+H*.5,-.194,pan-.032,H-.034,j)
         beam(x,f+H+.014,-.715,pan+.036,.055,1.066,tennis?0xe2dbc7:M.gold,31)
         const light=tennis?[0xe3e1d8,0x992832,0x31424a]:front?[0x6e4635,0xdec9a7]:[0xa4937d,0xc2afa5,0x423739]
         const style=tennis?(a===1?'lounge':'jacket'):front?(a?'trench':'gown'):['jacket','cocktail','puffer'][a]
         outfit(x-.152,f+H+.043,-.769,.301*(j%3-1),style,light[a],tennis?0xceb99c:0x2d2521,1)
         if(studio&&!tennis){
            const u=x+pan*.294
            beam(u,f+H+.322,-.65,.501,.556,.521,0xd2c4af,31)
            studio.bag(u,f+H+.604,-.549,.192,a===1?0x4d2a1e:0x251d19,0xc19e59)
         }
         const Y=min(rail-.531,f+3.377)
         beam(x,Y,-.857,pan*.817,.058,.245,0x2b2925,31)
         for(let s of sides){
            beam(x+s*pan*.321,Y-.088,-.852,.129,.169,.139,M.chrome,31)
            P(x+s*pan*.321,Y-.169,-.851,.097,.099,M.light,0,1.27)
         }
         if(!tennis&&a!==2){
            // Inset velvet side drapes, with split tracks at the door.
            for(let s of sides){
               const U=x+s*dx*.358
               view(7,U,(Y+f)*.5,-1.249,dx*.275,Y-f)
               beam(U,Y-.053,-1.171,dx*.298,.071,.128,brass,28)
            }
         }
         k.night?.shop?.(x,f+2.239,.177,dx*1.317,tennis?0xffedd2:0xffdbb3,.695)
      })
      if(tennis)k.phases(function tennisDisplay(){
         for(let j of front?[4,6]:[2,5,7]){
            const x=(j+.5)*dx-edge
            polos(x,floor(x)+.169,dx*.906,j+1)
         }
      })
   }
   function blades(){
      const high=rail-.224,b=tennis?5.672:5.011
      if(door&&tennis){
         B(ax,high,.898,b,.097,1.817,tennis?green:0x302a23)
         B(ax,high-.063,1.791,b+.021,.055,.093,tennis?M.chrome:M.gold)
         for(let i=-2;i<=2;i++){
            const x=ax+i*b*.191
            B(x,high-.041,.871,.054,.137,1.803,frame)
            if(abs(i)===2)k.rod(x,high+.965,.193,x,high+.011,1.738,.018,M.chrome,6)
         }
         for(let i=0;i<4;i++)P(ax+(.5+i-2)*b*.191,high-.084,1.499,b*.165,.069,M.light,0,pi*.5)
      }
      const z=door?1.819:.413,sy=high+.166
      if(tennis){
         B(signX,sy,z,3.225,.422,.089,green)
         sign(id,signX,sy,z+.067,3.211,.418)
      }else{
         if(lettering)title('A R I T Z I A',signX,rail+.151,.465,4.617,.528,0xfaf1d6,2)
         else sign(id,signX,rail+.151,.463,4.581,.472)
         for(let j of front?[-1,1]:[-2,0,2])avenuePennant(j*dx*3.041,7.771)
      }
   }
   k.phases(glasswork)
   if(near)k.phases(displays,mannequins,blades)
 }
 function mass([number,id,clad,pitch,sales,ports,...tiers]){
   const ring=b.members[id]?.map(relative)
   if(!ring)return
   const coord=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]
   const [x,z,u,v]=bbox(ring),tone=shades[clad],shopBase=h(...coord(ring[ports[0][0]],ring[ports[0][1]]))
   // For these three fronts only, omit the sealed back of cornices and
   // jambs. The measurements and full upper window planes remain intact.
   const east=near&&(number===607||number===605||number===603)
   const row=near&&(number===587||number===585||number===581)
   const trim=east||row?(x,y,z,w,h,d,m,a,b,r)=>beam(x,y,z,w,h,d,m,h>3*w?19:w>3*h?28:31,a,b,r):B
   const lintel=shopBase+(row?(number===587?7.73:number===585?8.837:8.626):east?(number===607?8.871:number===605?7.736:5.016):near&&number===589?14.62:near&&number===580?8.49:near&&number===563?12.684:near&&number===592?9.281:sales)
   let low=lintel
   const streetEdges=ports.map(([a,b])=>[ring[a],ring[b]])
   function roof(poly,top){
     const g=new T.BufferGeometry()
     const pts=poly.map(([x,z])=>new T.Vector2(x,z))
     g.setAttribute('position',new T.Float32BufferAttribute(poly.flatMap(([x,z])=>[x,top,z]),3))
     g.setIndex(T.ShapeUtils.triangulateShape(pts,[]).flatMap(([a,b,c])=>[a,c,b]))
     k.add(g,ash)
   }
   for(let i=0;i<tiers.length;i++){
     const [height,a,d,A,D]=tiers[i],hi=shopBase+height,dy=hi-low
     // CityGML rectangles crop the footprint, preserving side-yard notches.
     let poly=ring
     if(i){
       for(const [axis,sense,limit] of [[0,1,a],[1,1,d],[0,-1,A],[1,-1,D]]){
         let pts=[],last=poly.at(-1)
         for(let p of poly){
           const ls=(last[axis]-limit)*sense,ps=(p[axis]-limit)*sense
           if(ls*ps<0)pts.push(last.map((q,t)=>q+(p[t]-q)*ls/(ls-ps)))
           if(ps>=0)pts.push(p)
           last=p
         }
         poly=pts
       }
     }
     if(poly.length<3)continue
     // Collapse survey subdivisions that split the same curtain wall.
     // Re-evaluate neighbours after each cut. A short segment on a corner
     // otherwise removes both of its endpoints, notably at 580 Fifth.
     const sides=poly.slice()
     while(sides.length>3){
       let j=sides.findIndex((p,i)=>{
         const q=sides[(i+1)%sides.length],r=sides[(i+sides.length-1)%sides.length]
         return CityGeo.closest(q,r,...p)[2]<.0036
       })
       if(j<0)break
       sides.splice(j,1)
     }
     if(sides.length<3)continue
     roof(sides,hi)
     const levels=number===597&&!i?7:number===608&&!i?8:max(1,round(dy/(number===580?3.63:clad>=4?3.66:3.86)))
     for(let j=0;j<sides.length;j++){
       const left=sides[(j+1)%sides.length],right=sides[j],center=coord(left,right)
       const shop=!i&&streetEdges.some(([a,d])=>CityGeo.closest(a,d,...center)[2]<.03)
       run(left,right,(w,sample)=>{
         const B=trim
         const bays=number===597&&shop?5:number===608&&shop?(w<30?9:21):max(1,round(w/pitch)),show=near&&shop,width=w/bays
         // The horizontal fins of the neighbouring corners terminate on
         // exactly the same plane as the rear cladding. Keep this small
         // reveal under the surveyed cap and clear of both edge fins.
         const backing=row&&!i&&number!==585&&!show&&abs(center[0]-u)<.05?-.018:0
         if(!i&&!show)P(0,(lintel+shopBase-2.2)*.5,backing,w,lintel-shopBase+2.2,shop?iron:tone)
         if(w<1.15||dy<1.65)P(0,(hi+low)*.5,0,w,dy,tone)
         else card(M.walls[clad],0,(hi+low)*.5,backing,w,dy,0,0,bays/6,levels/6)
         if(!mid){
           if(w>14&&dy>2.44)P(0,hi-.305,.148,w,.553,clad===4||clad===7?tin:tone)
           if(w>9&&dy>20&&(number===580||number===600||number===575||number===563)){
               const skip=number===575?4:3
               for(let l=skip;l<bays;l+=skip)P(w*(l/bays-.5),(hi+low)*.5,.167,number===580 ? .467:.29,dy-.26,clad===4?tin:tone)
           }
           return
         }
         if(w<1.43)return
         if(show||i&&w>8||w>15)B(0,hi-.062,.04,w+.068,.15,.174,i?ash:tone)
         if(!show){
            // The tall narrow walls between H&M, 587 and LFX are
            // party walls. Leave the dressed cornice on the avenue.
            if(row&&number===587&&w>22){
               B(0,hi-.552,.107,w,.246,.292,tone)
               return
            }
            if((i>0||w>22)&&dy>10.19&&(clad===1||clad===2||clad>3)){
               const stonePiers=clad===1||clad===2,fc=stonePiers?tone:clad===7?bronze:tin
               const step=stonePiers?3:4
               for(let l=0;l<=bays;l+=step){
                 const inset=stonePiers ? .182:.078
                 const x=w*(l/bays-.5)+(l===0?inset:l===bays?-inset:0)
                 B(x,(hi+low)*.5,.061,stonePiers ? .263:.094,dy,.196,fc)
                 if(near&&stonePiers){
                    B(x,hi-.491,.184,.465,.923,.291,pale)
                    B(x,hi-.23,.322,.57,.148,.116,ash)
                    P(x,(hi+low)*.5,.178,.034,dy-.74,ash)
                 }
               }
               if(stonePiers)B(0,hi-.552,.107,w,.246,.292,tone)
               if(!stonePiers&&near)for(let f=0;f<levels;f+=4)B(0,low+(f+.073)*dy/levels,.075,w,.085,.158,fc)
            }
            return
         }
         const limestone=clad===1||clad===2||clad===3,ornate=number===580||number===597||number===587
         if(number===608){
           for(let f=0;f<levels;f++){
              const y=low+(f+.056)*dy/levels
              B(0,y,.11,w,.727,.235,0xd1cdc5)
              B(0,y+.382,.184,w,.071,.177,0x91918a)
           }
           for(let j=0;j<=bays;j++){
              const x=width*(j-bays*.5),heavy=j%3===0
              const size=heavy ? .422:.127
              const p=x+(j===0?size*.46:j===bays?-size*.46:0)
              B(p,(hi+low)*.5,.087,size,dy,.361,heavy?0x2b3937:0x777a76)
              if(heavy)B(p,(hi+low)*.5,.248,.191,dy,.085,0x364f47)
           }
           return
         }
         if(clad===6||clad===0){
           for(let j=1;j<levels;j++)B(0,low+j*dy/levels,.061,w,.123,.18,clad===0?tin:pale)
         }
         for(let j=0;j<=bays;j++){
           let x=width*(j-bays*.5),end=j===0||j===bays
           if(clad===6&&!end)continue
           const thick=limestone?width*(end ? .115:.183):end ? .106:.048
           if(end)x-=Math.sign(x)*thick*.66
           B(x,(hi+low)*.5,.05,thick,dy,.168,tone)
           if(limestone){
             B(x,(hi+low)*.5,.138,thick*.6,dy-.24,.066,clad===3?clay:pale)
             B(x,low+.26,.155,thick+.145,.49,.24,clad===3?bronze:stone)
             if(ornate){
               B(x,hi-.36,.166,thick+.13,.54,.273,pale)
               B(x,hi-.82,.198,thick*.57,.45,.17,stone,0,0,pi*.25)
             }
           }
         }
         for(let f=1;f<levels;f++){
           let y=low+dy*f/levels
           if(limestone&&(f===1||f===levels-1||f%4===0)){
             B(0,y,.119,w,.23,.283,tone);B(0,y+.133,.15,w,.057,.358,pale)
           }
         }
         if(ornate&&number!==597)for(let j=0;j<bays;j++){
           let x=(j+.5-bays*.5)*width
           if(row){
              // Continuous voussoirs retain the same profile as the
              // tenons without the end caps of the old rotated blocks.
              const y=low+dy/levels*.73
              sweep47(pale,11,(t,p)=>{
                 const a=t*pi,C=cos(a),S=sin(a),r=width*.383
                 p.push(x+(r-.07)*C,y+.65*S,.205,x+(r+.07)*C,y+.79*S,.205)
              })
              sweep47(0x716856,11,(t,p)=>{
                 const a=t*pi,u=x+(width*.383-.07)*cos(a),v=y+.65*sin(a)
                 p.push(u,v,.018,u,v,.205)
              })
           }else arch(x,low+dy/levels*.73,.128,width*.383,.72,.14,pale,8)
           B(x,low+dy/levels*.73+.63,.232,.146,.35,.149,stone)
         }
       })
     }
     low=hi
   }
   const [top,a=x,d=z,A=u,D=v]=tiers.at(-1)
   const rw=min(8,(A-a)*.61),rd=min(5,(D-d)*.64)
   const hx=(A+a)/2,hz=(D+d)/2
   B(hx,shopBase+top+.74,hz,rw,1.44,rd,0x72706b)
   if(!mid)return
   if(number===580){
      B(102.95,shopBase+125.76,160.73,7.7,6.5,8.7,stone)
      B(60,shopBase+56.96,168.2,7,6.5,6.1,stone)
   }
   // The 41 ft in-line lease at 575 is the south end of its Fifth
   // frontage. The corner lease turns onto E 47th, ahead of the lobby.
   function flagship(){
      for(let [j,[a,d,names]] of ports.entries())run(ring[a],ring[d],(w,sample)=>{
         const front=j===0,tennis=number===575
         const width=tennis?(front?w-12.497:22.724):front?w:w-8.947
         const offset=(tennis&&!front?1:-1)*(w-width)*.5
         const floor=(t,x)=>sample(t+x)-shopBase
         G(offset,shopBase,0,0,()=>cornerShop(tennis?'lacoste':'aritzia',front,width,u=>floor(offset,u)))
         if(width===w)return
         if(!tennis){
            const x=width*.5
            G(x,shopBase,0,0,()=>k.phases(function goeletArch(){galleryPortal(w-width,u=>floor(x,u))}))
         }else if(near)k.phases(function inline(){
            const keys=names.split(' ').filter(id=>id!=='lacoste'),step=(w-width)/keys.length
            const center=width*.5*(front?1:-1)
            for(let j=0;j<keys.length;j++){
               const x=center+(j+.5-keys.length*.5)*step
               G(x,0,0,0,()=>shop(keys[j],step,sample(x),lintel,u=>sample(x+u),false))
            }
            B(center,lintel,.092,w-width,.174,.328,tone)
         })
      })
   }
   if(!near){if(number===575||number===608)flagship();return}
   if(rw>3.6&&rd>2.9)for(let s of [-1,1]){
      P(hx,shopBase+top+.83,hz+s*(rd*.5+.018),rw-.32,.736,iron,s>0?0:pi)
      for(let j=0;j<5;j++)P(hx,shopBase+top+.529+j*.139,hz+s*(rd*.5+.047),rw-.266,.041,tin,s>0?0:pi,-.229)
   }
   B(hx,shopBase+top+1.48,hz,rw+.14,.113,rd+.14,tin)
   for(let i=-1;i<2;i++){
     B(hx+i*rw*.27,shopBase+top+1.66,hz,rw*.22,.34,rd*.67,ash)
     if(rw>4.4&&rd>2.3)k.rod(hx+i*rw*.27,shopBase+top+1.815,hz,hx+i*rw*.27,shopBase+top+1.896,hz,.094*rw,iron,10)
   }
   if(number===580){
     for(const [x,z,y,w,d] of [[102.95,160.73,122.5,7.7,8.7],[60,168.2,53.7,7,6.1]]){
        B(x,shopBase+y+6.7,z,w+.4,.4,d+.4,ash)
        for(let m=-2;m<=2;m++)B(x+m*w*.2,shopBase+y+7,z+d*.5,.42,1.1,.46,pale)
     }
   }
   if(number===597){
      // Slate mansard, raking seams and three copper dormers.
      B(145.13,shopBase+42.4,90.05,6.58,.27,15.2,0x535752,0,0,1.176)
      for(let j=-7;j<=7;j++)B(144.98,shopBase+42.45,90.05+j*1.039,6.54,.07,.046,tin,0,0,1.176)
      for(let j=-1;j<=1;j++){
        const z=90.05+j*4.66
        B(145.1,shopBase+41.45,z,1.64,3.11,2.11,0x737368)
        B(144.19,shopBase+41.57,z,.098,2.08,1.57,iron)
        B(144.096,shopBase+41.57,z,.082,2.08,.088,stone)
        for(let s of [-1,1])B(145.09,shopBase+43.13,z+s*.603,2.45,.14,1.377,bronze,0,s*.41)
      }
   }
   if(number===575||number===608)return flagship()
   for(let [a,d,names] of ports)k.phases(function facade(){run(ring[a],ring[d],(w,sample)=>{
       if(row)return gold47(number,w,shopBase,lintel,sample)
       if(east)return east49(number,w,shopBase,lintel,sample,names!=='607')
       if(number===597)return bookseller(w,shopBase,sample)
       if(number===589)return modes589(w,shopBase,lintel,sample,names!=='hm')
       if(number===579&&names==='hoka')return trail579(w,shopBase,lintel,sample,false)
       if(number===563){
          if(names==='563 lobby fifth'||names==='fifth')return stadium565(w,shopBase,lintel,sample,names==='fifth')
          return back565(w,shopBase,lintel,sample,names==='east46')
       }
       const keys=names.split(' '),slot=w/keys.length
       if(number===592){
          if(names==='lulu')return active592(w,shopBase,lintel,sample,false)
          G(w*.25,0,0,0,()=>shop('bank',slot,sample(w*.25),lintel,u=>sample(w*.25+u),false))
          G(-w*.25,0,0,0,()=>active592(slot,shopBase,lintel,u=>sample(-w*.25+u),true))
          return
       }
       if(number===600){
          for(let [j,key] of keys.entries()){
             const x=slot*(j+.5-keys.length*.5)
             G(x,0,0,0,()=>k.phases(function sixthHundred(){
                arcade600(key,slot,sample(x),lintel,u=>sample(x+u),keys.length>2)
             }))
          }
          return
       }
       const n=number===580?(keys.includes('580')?0:4):keys.length
       for(let j=0;j<n;j++){
         const x=slot*(j+.5-keys.length/2),id=keys[j],ground=sample(x)
         if(id==='hoka'){
            G(x,0,0,0,()=>trail579(slot,shopBase,lintel,u=>sample(x+u),true))
            continue
         }
         G(x,0,0,0,()=>shop(id,slot,ground,lintel,u=>sample(x+u),number===580))
         if(['gems','gold','stones','diamonds','time'].includes(id)){
            const bladeY=ground+3.18
            B(x-slot*.373,bladeY,.77,.156,.454,1.45,labels[id][1])
            for(const side of [-1,1])G(x-slot*.373+side*.087,bladeY,.77,side*pi*.5,()=>sign('buy',0,0,0,1.43,.41))
         }
       }
       if(number===580)return fifth580(w,shopBase,lintel,sample,n>0)
       B(0,lintel,.092,w+.13,.174,.328,tone)
   })})
 }
 function beacon(x,z){
   G(x,h(x,z),z,0,()=>{
     const black=M.metal
     B(0,.18,0,.566,.403,.566,black)
     B(0,2.24,0,.245,4.16,.245,black)
     B(0,4.37,0,.741,.253,.741,black)
     for(let i=0;i<6;i++){
       let a=.51+i*.136
       B(0,4.59+i*.379,0,a,.059,a,black)
     }
     for(let r=0;r<4;r++)G(0,0,0,r*pi/2,()=>{
       k.rod(.19,4.51,.19,.68,6.88,.68,.044,black,5)
       B(0,2.315,.127,.026,3.68,.012,tin)
     })
     // Inverted octagonal pavilion and bevelled crown.
     const shape=new T.CylinderGeometry(.895,.227,.859,8,1,true),cap=new T.CylinderGeometry(.616,.895,.29,8)
     k.add(shape,M.light,matrix.makeTranslation(0,6.929,0));k.add(cap,M.light,matrix.makeTranslation(0,7.504,0))
     for(let r=0;r<8;r++)G(0,0,0,r*pi/4,()=>{
       k.rod(0,6.493,.227,0,7.36,.895,.018,black,4)
       k.rod(0,7.36,.895,0,7.65,.616,.023,black,4)
       B(0,7.378,.825,.695,.069,.055,black)
       B(0,7.647,.569,.481,.059,.051,black)
     })
   })
 }
 function constructionAtlas(){
   if(M.project){k.prepare?.queueTexture?.(M.project.map);return}
   const seed=k.rng(570046)
   const map=k.tex(1024,512,c=>{
     const cpu=c.getContextAttributes?.()?.willReadFrequently
     function finishPaint(){if(cpu)c.getImageData(0,0,1,1)}
     function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
     function text(x,y,t,font,width,col='#161f24'){
       c.fillStyle=col;c.font=font;c.textBaseline='middle'
       c.textAlign='center';c.fillText(t,x,y,width)
     }
     function line(x,y,u,v,col,d){
       c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     }
     function ramp(x,y,X,Y,a,b){
       const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g
     }
     // Repainted plywood, overlaps, screw heads, sun bleaching and rain marks.
     for(let panel=0;panel<4;panel++)k.phases(function board(){
       const x=panel*128
       c.save();c.beginPath();c.rect(x,0,128,512);c.clip()
       rect(x,0,128,512,['#18473c','#1d443c','#214f40','#1c493d'][panel])
       for(let i=0;i<161;i++){
         const q=x+seed()*128,h=seed()*497
         rect(q,h,1+seed()*3,38+seed()*153,seed()>.5?'#ffffff07':'#041f1914')
       }
       rect(x,0,128,48,ramp(0,0,0,48,'#081411bd','#13191700'))
       rect(x,314,128,198,ramp(0,329,0,501,'#14191000','#212021ed'))
       for(let i=0;i<353;i++)rect(x+seed()*127,496-Math.pow(seed(),2)*188,1+seed()*2,1+seed()*4,'#c4b19025')
       for(let a=0;a<7;a++){
         const u=x+18+78*seed(),v=46+321*seed()
         c.strokeStyle='#00000014';c.lineWidth=1.16
         c.beginPath();c.ellipse(u,v,3+seed()*4,12+seed()*64,.048,0,2*pi);c.stroke()
         rect(u,v,2.6,5.1,'#17191920')
       }
       rect(x,0,1.9,512,'#102520')
       rect(x+2,0,.8,512,'#d7e3c648')
       rect(x+125,0,3,512,'#09141236')
       for(let i=0;i<7;i++){
          const y=18+i*69
          rect(x+7,y,2,4,'#04130bcc');rect(x+7,y,1.83,1.63,'#879477')
          rect(x+117,y,2,4,'#04130bcc');rect(x+117,y,1.83,1.63,'#788468')
       }
       c.restore();finishPaint()
     })
     k.phases(function safetyCards(){
       const ink='#171b23',paper='#f3f2e7'
       rect(512,0,512,512,paper)
       // Diamond sign is rotated as a physical metal sheet in the scene.
       rect(512,0,256,256,'#ffd02b')
       rect(524,12,232,232,ink);rect(530,18,220,220,'#ffcc19')
       c.save();c.translate(640,128);c.rotate(pi/4)
       text(0,-29,'TRUCKS','bold 27px Arial',157)
       text(0,4,'ENTERING','bold 25px Arial',209)
       text(0,36,'HIGHWAY','bold 25px Arial',151)
       c.restore()
       for(let j=0;j<2;j++){
          let y=257+128*j
          rect(513,y,254,124,ink);rect(519,y+6,242,112,paper)
          rect(523,y+9,234,39,j?'#004b76':'#ac1c20')
          text(640,y+29,j?'NOTICE':'DANGER','bold 32px Arial',170,paper)
          text(640,y+69,j?'KEEP GATE':'CONSTRUCTION SITE','bold 22px Arial',213)
          text(640,y+95,j?'CLOSED':'DO NOT ENTER','bold 22px Arial',204)
       }
       finishPaint()
     })
     k.phases(function informationBoard(){
       const paper='#f3f2e7'
       // Illustrative information board. Only the address is site specific.
       rect(770,2,252,290,'#132636');rect(774,6,244,282,paper)
       rect(774,6,244,42,'#10547b')
       text(896,27,'CONSTRUCTION SITE','bold 18px Arial',219,paper)
       text(896,63,'570 FIFTH AVENUE','bold 19px Arial',225)
       rect(783,81,117,95,'#c4d6dc')
       for(let i=0;i<7;i++){
          const h=[21,52,38,92,33,45,24][i]
          rect(783+i*16.2,176-h,17,h,i===3?'#4f7382':'#8b999e')
          for(let y=171;y>178-h;y-=5)rect(785+i*16.2,y,13,2,'#d8e6e5')
       }
       for(let j=0;j<9;j++)rect(909,84+j*10,66+36*seed(),j%3?2:4,j%3?'#8b918b':'#344753')
       for(let i=0;i<3;i++){
          rect(783+i*75,190,69,65,'#dcdccc')
          rect(785+i*75,191,62,7,'#797b6f')
          for(let j=0;j<8;j++)rect(787+i*75,205+j*5,39+23*seed(),1.4,'#797a6a')
          text(818+i*75,269,['NYC','BUILDINGS','SAFETY'][i],'bold 10px Arial',68)
       }
       rect(768,296,256,212,'#67462f')
       for(let j=0;j<12;j++){
          const y=296+17.33*j
          rect(768,y,256,16.36,['#9d805d','#84654d','#98765b'][j%3])
          for(let i=0;i<17;i++)rect(768+seed()*209,y+seed()*16,47,.83,'#1f281e3a')
          line(768,y,1023,y,'#483834',1.33)
       }
       finishPaint()
     })
   },true)
   k.phases(function sitePaint(){
      map.needsUpdate=true;map.anisotropy=k.eco?2:6
      M.project??=new T.MeshStandardMaterial({map,roughness:.847})
      k.prepare?.queueTexture?.(M.project.map)
   })
 }
 function projectNotice(x,y,w,h,z,part,turn=0){
   const [u,v,d,b]=[[512,0,256,256],[512,256,256,128],[512,384,256,128],[768,0,256,294],[768,296,256,216]][part]
   uv.setXY(0,(u+3)/1024,1-(v+3)/512);uv.setXY(1,(u+d-3)/1024,1-(v+3)/512)
   uv.setXY(2,(u+3)/1024,1-(v+b-3)/512);uv.setXY(3,(u+d-3)/1024,1-(v+b-3)/512)
   matrix.makeRotationZ(turn).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(quad,M.project,matrix)
 }
 // Corner barricades stay tight to the fence, clear of the Fifth Avenue
 // walking line and the mouths of both crosswalks.
 function barricade(x,y,hot){
   const tint=hot?0xc3451e:0xdcd9ca
   B(x,y+.411,.194,1.852,.72,.217,tint)
   B(x,y+.113,.209,1.896,.186,.359,tint)
   B(x,y+.794,.197,1.824,.062,.224,tint)
   for(let j=-3;j<=3;j++){
     B(x+.232*j,y+.416,.312,.078,.364,.029,hot?0xad351a:0xb9b1a2)
     P(x+.232*j,y+.692,.307,.174,.084,hot?pale:0xd25120)
   }
   for(let s of [-1,1]){
     B(x+s*.532,y+.079,.382,.251,.092,.021,iron)
     B(x+s*.766,y+.847,.193,.062,.06,.089,0x824827)
     B(x+s*.766,y+.904,.194,.089,.086,.084,0xff9f15)
   }
 }
 function worksFence(j){
   run(hoard[(j+1)%4],hoard[j],(w,sample)=>{
      const n=round(w/2.4),inc=w/n
      const openings=j===0?[6,19]:j===2?[7,22]:j===1?[15]:[]
      for(let i=0;i<n;i++){
         const x=(i+.5)*inc-.5*w,y=sample(x)
         const door=openings.find(q=>q===i||q+1===i),gate=door!==undefined
         const high=i%4===1?.035:0
         B(x,y+1.046,0,inc,3.301,.173,gate?0x2d3b3b:0x173e32)
         B(x,y+2.747,0,inc,.137,.213,0x1e4136)
         if(!near)continue
         const u=(7*j+i)%3*.125
         if(!gate)card(M.project,x,y+1.414,.103,inc,2.569,u+.001,.001,u+.249,.999)
         B(x-inc*.5,y+1.256,.089,.046,2.922,.073,0x1b382e)
         B(x,y+.095,.099,inc,.316,.066,0x172d27)
         B(x,y+2.803,.091,inc,.049,.096,0x102e29)
         if(gate){
           const s=door===i?-1:1
           B(x,y+1.395,.109,inc-.031,2.763,.073,0x223b35)
           for(let t=-6;t<=6;t++)P(x+t*inc/14,y+1.395,.152,.029,2.361,0x152e2a)
           for(let t of [-1,1]){
              B(x+t*(inc/2-.038),y+1.399,.164,.062,2.74,.088,iron)
              B(x,y+1.418+t*1.291,.167,inc-.087,.066,.081,iron)
              B(x-s*inc*.389,y+1.221+.103*t,.241,.136,.049,.071,tin)
              B(x+s*inc*.393,y+1.417+.933*t,.189,.364,.139,.028,0x414747)
              P(x+s*inc*.393,y+1.417+.933*t,.212,.201,.029,tin)
           }
           B(x,y+1.433,.179,Math.hypot(inc-.12,2.476),.07,.053,iron,0,0,s*Math.atan2(2.476,inc-.12))
           projectNotice(x,y+1.579,.648,.324,.219,s<0?1:2)
           if(s>0)sign('gate',x,y+2.298,.231,1.804,.241)
         }else if(i===1||i===n-2||i===Math.round(n*.5)-2){
           B(x,y+1.498,.143,1.37,1.548,.081,tin)
           projectNotice(x,y+1.498,1.329,1.508,.194,3)
           for(let t of [-1,1])B(x+.72*t,y+1.603,.133,.069,1.821,.051,0x242d2a)
         }else if(openings.some(q=>q-1===i||q+2===i)){
           B(x,y+1.481,.154,.768,.768,.059,ash,0,0,pi/4)
           projectNotice(x,y+1.481,.761,.761,.193,0,pi/4)
         }else if((i+j*2)%4===1)projectNotice(x,y+1.71,.572,.286,.138,1)
         else if((i+j)%7===3)sign('project',x,y+1.63,.142,1.976,.269)
         else if(!(i%3)){
           B(x,y+1.678,.127,.661,.284,.04,iron)
           for(let n=0;n<6;n++)P(x+n*.092-.233,y+1.678,.163,.018,.224,0x606760)
         }
         if((i+j)%4===0){
           B(x,y+2.938,0,.052,.613,.074,tin)
           B(x,y+3.191,.132,.392,.129,.293,ash,0,.297)
           P(x,y+3.163,.274,.331,.081,M.light,0,.292)
           k.rod(x,y+3.191,-.082,x,y+2.717,-.249,.014,ink,5)
         }
         if(j===1&&(i===1||i===2||i===n-2||i===n-3)||j===0&&(i===2||i===3)||j===2&&(i===n-3||i===n-4))
            barricade(x,y+high,!!(i%2))
      }
   })
 }
 function trackedMachine(x,z,angle,boom){
   const y=h(x,z)+.156,paint=0xde9325,tread=0x292b28,rust=0x784c2b
   G(x,y,z,angle,()=>{
      for(let s of [-1,1]){
         B(0,.429,s*1.109,4.53,.728,.627,tread)
         if(!near)continue
         for(let j=-4;j<=4;j++)P(j*.45,.447,s*1.437,.244,.287,0x545044,s<0?pi:0)
         for(let j=-7;j<=7;j++)P(j*.291,.699,s*1.448,.224,.079,0x655d4e,s<0?pi:0)
      }
      B(-.34,1.031,0,4.301,.54,2.871,iron)
      B(-1.504,1.688,0,2.611,1.142,2.831,paint)
      B(.768,1.938,-.824,1.832,1.791,1.121,0x32464c)
      B(.764,2.841,-.823,1.954,.134,1.222,paint)
      if(near){
         for(let s of [-1,1]){
           B(.757+s*.854,2.011,-.824,.093,1.681,1.136,tread)
           B(-1.547,1.779,s*1.427,1.626,.61,.043,iron)
           for(let j=0;j<4;j++)P(-1.547,1.608+.114*j,s*1.465,1.366,.039,tin,s<0?pi:0)
         }
         B(.781,1.893,-1.394,1.872,.073,.051,iron)
         B(-1.922,2.437,.777,.101,.767,.107,tread)
         B(-1.377,2.329,0,1.349,.283,.868,tread)
      }
      const arm=(x,y,u,v,w,c)=>B((x+u)*.5,(y+v)*.5,.39,Math.hypot(u-x,v-y)+.118,w,.481,c,0,0,Math.atan2(v-y,u-x))
      const reach=3.49+.426*boom,rise=4.03+boom
      arm(.683,1.473,reach,rise,.636,paint)
      arm(reach,rise,5.407,rise-.531,.583,paint)
      arm(5.407,rise-.531,6.289,.964,.434,paint)
      arm(6.293,.867,5.649,.307,.392,rust)
      B(6.136,.677,.38,.742,1.09,1.391,0x50392a,0,0,.561)
      if(near){
         for(let s of [-1,1]){
           const q=.39+s*.317
           k.rod(1.097,1.403,q,2.319,1.977,q,.112,paint,6)
           k.rod(2.319,1.977,q,reach,rise,q,.048,tin,6)
           k.rod(reach,rise+.174,q,5.508,rise+.103,q,.091,tread,6)
           k.rod(5.704,rise-.634,q,6.452,1.387,q,.046,tin,6)
         }
         for(let j=-2;j<=2;j++)B(5.443,.212,.38+j*.269,.546,.097,.112,rust,0,0,.137)
      }
   })
 }
 function stagingYard(){
   // Grade follows the same elevation tile as the neighbouring sidewalks.
   // The active excavation is represented at grade to keep the ground
   // continuous under the existing surveyed street and collision meshes.
   const r=k.rng(5759),nx=near?38:15,nz=near?31:12,g=new T.PlaneGeometry(1,1,nx,nz)
   const {position:p}=g.attributes,c=new T.Color(),tones=[]
   for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){
      const u=j/nx,v=i/nz,x=38.472+74.84*u,z=202.739+58.724*v
      const road=Math.abs(u-.258-.072*Math.sin(v*6.266))<.078||Math.abs(u-.77)<.056
      const mound=1.826*Math.max(0,1-((u-.541)*5.6)**2-((v-.537)*4.384)**2)
      const rise=.127+r()*(road?.046:.271)+mound
      p.setXYZ(i*(nx+1)+j,x,h(x,z)+rise,z)
      c.set(road?0x736657:r()<.27?0x8a7565:0xab9a83)
      c.multiplyScalar(.721+.434*r())
      tones.push(c.r,c.g,c.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
   g.computeVertexNormals();k.add(g,k.pigments)
   const scrap=new T.IcosahedronGeometry(1,0)
   for(let i=0;i<(near?112:27);i++){
      const x=73+r()*18,z=226+r()*15
      k.add(scrap,i%3?0x766652:0x97877b,matrix.makeRotationY(r()*pi).scale(new T.Vector3(.27+1.525*r(),.459+r(),.34+r())).setPosition(x,h(x,z)+1.055+r()*.833,z))
   }
   for(let j=0;j<3;j++){
      const x=49.7+12.53*j,y=h(x,205.264)+1.608
      B(x,y,205.264,11.91,2.604,2.463,[0x913320,0x38485a,0x6d716d][j])
      B(x,y+1.344,205.264,12.019,.166,2.547,[0xb76045,0x52687f,0xd4ccc1][j])
      if(near){
         for(let i=-16;i<=16;i++)P(x+i*.346,y,206.514,.063,2.453,0x443839)
         for(let s of [-1,1])B(x+s*6.017,y,205.264,.125,2.586,2.491,tin)
      }
   }
   if(!near)return
   for(let j=0;j<3;j++){
      const x=46+5.425*j,y=h(x,252.17)+.365
      for(let n=0;n<6;n++)B(x+n*.618,y,252.17,.446,.47,8.833,j%2?0x7a573f:0x64554b)
      for(let s of [-1,1])B(x+1.462,y+.263,252.17+s*2.738,3.984,.051,.178,tin)
   }
   for(let j=0;j<7;j++){
      const z=210.891+j*6.449
      B(110.381,h(110.38,z)+.545,z,.473,1.149,6.26,j%2?0xda541b:pale)
   }
 }
 function works(){
   if(near)k.phases(constructionAtlas)
   for(let j=0;j<4;j++)k.phases(function enclosure(){worksFence(j)})
   k.phases(stagingYard,
      function excavation(){trackedMachine(59.27,222.45,-.743,.41)},
      function rubble(){trackedMachine(94.11,247.29,2.291,.926)},
      function drainage(){trackedMachine(90.83,215.93,-1.811,.483)})
 }
 if(mid){
   const p=[],idx=[],tex=[]
   function add(poly){
     const start=p.length/3
     for(let j=0;j<poly.length;j++){
       const [x,z]=poly[j]
       p.push(x,(k.height?.(x,z)||0)-.004,z);tex.push(x,z)
       if(j>1)idx.push(start,start+j-1,start+j)
     }
   }
   for(const [a,b,c,d] of aprons){
     let outline=[world(a,b),world(a,d),world(c,d),world(c,b)]
     if(k.height?.polygon)k.height.polygon(outline,add)
     else add(outline)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
   geo.setIndex(idx);k.add(geo,k.shared?.cityFlags||stone)
 }
 G(X,0,Z,angle,()=>{
   if(near)M.shops()
   for(const lot of lots)k.phases(function building(){mass(lot)})
   if(mid)k.phases(works)
   if(near)k.phases(function beacons(){
     lamps.forEach(([x,z])=>beacon(x,z))
     G(113.82,h(...lamps[0])+3.8,187.34,pi*.5,()=>{
       B(-.896,0,0,1.98,.319,.076,jade)
       sign('sign',-.896,0,.045,1.93,.3)
       G(-.896,0,-.045,pi,()=>sign('sign',0,0,0,1.94,.3))
     })
   })
 })
}
window.Landmarks||={}
window.Landmarks.diamond={phased:true,phaseMid:true,phaseFar:true,bins:lots.map(row=>String(row[1])),combine:true,absoluteY:true,h:168,init,walk,build}
})()
