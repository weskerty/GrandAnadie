// One Astor Plaza • 1515 Broadway. See research/minskoff.md.
// +X faces Times Square. Two public parallel passages run along Z.
// The street, office and theatre galleries have independent floor plates.
'use strict'
;(function(){
 const {PI,cos,sin,tan,atan2,ceil,round,floor,hypot,abs,min,max,sqrt,pow}=Math
 const H=PI/2,TAU=2*PI,S=[-1,1],clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const inside=(x,z,a,b,w,d)=>abs(x-a)<w&&abs(z-b)<d
 const within=(x,a,b)=>x>a&&x<b
 const between=(x,z,a,b,A,B)=>x>a&&z>b&&x<A&&z<B
 const on=(x,z,r)=>between(x,z,...r)
 const edges=(path,fn)=>path.forEach((a,i)=>fn(a,path[(i+1)%path.length],i))
 const axis=.062746573139162,cityX=-1048.08364435,cityZ=-3980.88986829
 const C=cos(axis),SS=sin(axis)
 const world=(x,z)=>[cityX+x*C+z*SS,cityZ+z*C-x*SS]
 const reverse=(x,z)=>[(x-cityX)*C-(z-cityZ)*SS,(x-cityX)*SS+(z-cityZ)*C]
 const coal=0x14141b,ink=0x282131,iron=0x403638,brown=0x553225,slate=0x576270,alum=0xafb4b1,
   silver=0xbfc3c9,steel=0x535b68,brass=0xb68a4f,gold=0xe8b36d,bronze=0x735034,
   resin=0xe04c29,wine=0x7a1d27,cherry=0xc83132,mahogany=0x773222,walnut=0x6c422e,
   leather=0x9c4836,cream=0xe3ca9c,stone=0xc1a786,warm=0xffd09f,marble=0xf0e3ca,oak=0xa46a40,
   red=0xfb214c,lime=0x5ce492,cyan=0x6bdaee,blue=0x4297fc,orange=0xf57f26,pink=0xee6bac,
   plum=0xb56dfd,lavender=0xbbadf7,sun=0xffdd79,neon=0xff5136,paper=0xfffbec,
   black=0x0e0d11,navy=0x17233b,glass=0x7399aa,white=0xfefefe

 const street=.076,office=4.821,foyer=8.836,dress=13.216,balcony=18.326
 const passage=8.493,wPass=4.433,left=passage-wPass,right=passage+wPass
 const mainA=19.145,mainB=34.745,arm=36.963,sideA=8.611,sideB=16.411,
   riseA=32.591,riseB=23.491,landing=14.271,stairZ=26.468,entryA=35.878,entryB=27.428
 const carX=19.458,carZ=18.912
 const frontWall=z=>33.148-.0136*z*z
 const flights=[]
 function addFlight(x,z,X,Z,h,H,n,center,wing,kind){
   const L=hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,w=center+wing*2
   const belt=(center+wing)*.5
   flights.push({x,z,X,Z,u,v,a:atan2(u,v),h,H,L,w,n,center,belt,wing,kind,
     local:(a,b)=>[(a-x)*v-(b-z)*u,(a-x)*u+(b-z)*v],
     at:(a,b)=>[x+a*v+b*u,z-a*u+b*v],
     grade:d=>h+(H-h)*clamp(d/L)})
 }
 addFlight(mainA,0,mainB,0,street,foyer,52,3.376,1.571,0)
 for(let s of S){
   addFlight(arm,sideA*s,arm,sideB*s,foyer,dress,26,2.074,1.496,1)
   addFlight(riseA,landing*s,riseB,landing*s,dress,balcony,30,2.046,1.496,2)
   addFlight(entryA,stairZ*s,entryB,stairZ*s,street,office,28,2.431,1.533,3)
 }
 // Escalator combs are at exact multiples of a 325 mm tread. Static
 // stairs occupy the center, a moving belt flanks each side.
 const pitch=.325,speed=.768
 const beltAt=(d,t)=>abs(abs(d)-t.belt)<(t.wing*.5-.223)
 const stairAt=(d,t)=>abs(d)<t.center*.5-.227&&(t.kind!==0||abs(d)>.221)
 const footprint=[[-41.884,27.26],[-33.415,27.26],[-33.415,24.21],[-5.02,24.21],[-5.02,30.38],
   [39.12,30.38],[39.99,22.63],[46.84,24.49],[46.72,-24.93],[39.86,-22.57],[38.78,-30.38],
   [-3.34,-30.38],[-3.34,-23.17],[-33.4,-23.17],[-33.4,-25.36],[-41.884,-25.36]]
 const colorSteps=[0x965029,0xc87935,0xf5d582,0xffedb6]
 const staff=[],walks=[],stops=[[1,street,'Arcade'],[3,foyer,'Grand foyer'],[4,dress,'Orchestra'],[5,balcony,'Mezzanine']]
 // The public TDF capacity (1,621), using an open front, two aisles
 // through the orchestra, continuous upper arcs and seven side boxes.
 const low=[12,16,19,20,21,22,23,23,24,25,25,26,26,26,27,28,28,29,29,29,29,29,30,30,30,30],high=[44,45,45,43,41,41,43,48,50,51,50]
 const orbit=z=>.0091*z*z,az=z=>-H-Math.atan(.0182*z)
 const rowDefs=[],upperDefs=[],stalls=[],circle=[],boxes=[],perches=[],riser=.948
 const orchestraStart=-12.651,mezzStart=4.179,topRun=.922
 const wall=16.227,doors=9.162,showX=-16.741
 const gateAt=z=>abs(abs(z)-doors)<1.296
 const pathAt=row=>4.983+min(row,3)*.42+min(9,max(0,row-3))*.179+min(10,max(0,row-12))*.112
 const firstDress=8.848,firstBal=14.903
 const pitchO=(dress-firstDress)/26,pitchB=(balcony-firstBal)/11
 const rowpoint=(i,upper=false)=>(upper?mezzStart:orchestraStart)+(upper?topRun:riser)*i
 const floorOf=(i,upper=false)=>upper?firstBal+pitchB*i:firstDress+pitchO*i
 let reserved,gate
 function chair(target,X,y,z,row,index,upper=false){
   const x=X-orbit(z),a=az(z),v=.883+.19*sin(row*2.55+index*.76)
   target.push([x,z,a,v,y])
   if(!upper&&row===10&&index===low[row]-1){
     reserved=[x,z,y,a]
     gate=[X-orbit(pathAt(row)),pathAt(row),y]
   }else if((row*79+index*31+(upper?23:5))%93<5&&(row!==10||index<3)&&
     (upper||abs(row-10)>1||z<3.16))
     perches.push([x,z,y,a,.467,'spectator'])
 }
 for(let i=0;i<low.length;i++){
   const y=floorOf(i),x=rowpoint(i),n=low[i],w=pathAt(i),nw=i===0?6:i===1?7:8
   const step=min(.57,(w-.834)*2/n)
   rowDefs.push({x,w,y,n,step,nw})
   for(let j=0;j<n;j++)chair(stalls,x,y,(j-(n-1)*.5)*step,i,j)
   for(let s of S)for(let j=0;j<nw;j++)chair(stalls,x,y,s*(w+1.056+j*.556),i,n+j+(s>0?8:0))
 }
 for(let i=0;i<high.length;i++){
   const y=floorOf(i,true),x=rowpoint(i,true),n=high[i]
   upperDefs.push({x,w:n*.268,y,n})
   for(let j=0;j<n;j++)chair(circle,x,y,(j-(n-1)*.5)*.536,i,j,true)
 }
 for(let s of S)for(let i=0;i<7;i++)for(let j=0;j<(i?4:3);j++){
   const x=-4.845+i*.996,z=s*(13.859+j*.533)
   boxes.push([x,z,-H-s*.487,.793+.19*cos(i*1.28+j*2.16),firstBal])
 }
 const guest={site:'astor',name:'Minskoff Theatre',x:reserved[0],z:reserved[1],eye:reserved[2]+1.217,
   gate,yaw:-H+atan2(reserved[1],reserved[0]-showX),pitch:.129,fov:71}
 function tier(x,z,upper){
   const r=(x+orbit(z)-rowpoint(0,upper))/(upper?topRun:riser)
   const y=floorOf(0,upper),n=upper?11:26
   return y+clamp(r+.161,0,n)*(upper?pitchB:pitchO)
 }
 function rowBlock(x,z,upper){
   if(abs(z)>16.573||x< -15.376)return true
   if(abs(x-wall)<.45&&!gateAt(z))return true
   const r=(x+orbit(z)-rowpoint(0,upper))/(upper?topRun:riser)
   if(upper){
     if(r<-.628)return true
     if(r>10.661)return false
     const i=clamp(round(r),0,10),q=upperDefs[i]
     return abs(z)<q.w+.327||abs(z)>15.977
   }
   if(r<-.704||r>25.691)return false
   const i=clamp(round(r),0,25),q=rowDefs[i],a=abs(z)
   return abs(a-pathAt(clamp(r,0,25)))>.433&&a<q.w+1.719+(q.nw-1)*.556
 }
 const exposure=(x,z)=>x< -47.3||x>48.8||z< -32.968||z>32.968
 const tableZ=[-16.324,-11.863,-7.275,-3.149,3.149,7.275,11.863,16.324]
 const gateZ=[-8.467,0,8.467]
 const exposed=(x,z)=>abs(x-passage)<wPass-.619&&abs(z)<32.776
 const officeWing=(x,z)=>z>22.98&&z<30&&x>35.572&&x<40.663
 function rideAt(x,z,eye,tol=.4){
   if(x<18.585||x>41.4||abs(z)>30.033)return
   const h=eye-1.655
   for(let t of flights){
     if(h<t.h-1.457||h>t.H+1.558)continue
     const d=(x-t.x)*t.u+(z-t.z)*t.v
     if(d<-.412||d>t.L+.412)continue
     const u=(x-t.x)*t.v-(z-t.z)*t.u
     if(abs(u)>t.w*.5+tol||abs(t.grade(d)-h)>1.573)continue
     return [u,d,t]
   }
 }
 // Positive eye height distinguishes stacked circulation. Access from
 // the upper cross aisle descends by either bank or a glass elevator.
 function level(x,z,eye){
   const a=abs(z)
   if(x>41.071&&a>24.641||a>30.416)return -1
   if(x>22.317&&eye>4.082&&eye<8.717&&
       (x>33.146&&a<22.588||x>22.371&&x<39.821&&a>17.056))return 1
   if(x<16.369&&a<17.186&&x> -16.045&&eye>7.811){
     return eye>15.527&&x+orbit(z)>2.93?5:4
   }
   if(eye>16.732&&x>=16.132&&(x<=25.821&&a<22.633||x<34.262&&a<11.892))return 5
   if(eye>12.591&&x>=16.132&&x<40.061&&a<22.866)return 4
   if(eye>8.465&&x>16.111&&x<46.864&&a<24.75)return 3
   return 0
 }
 function officeBlock(x,z){
   const wing=z>17.391&&z<29.655&&x>22.737&&x<39.075
   const hall=x>33.497&&x<46.364&&z<22.262
   if(!wing&&!hall)return true
   if(x>entryB-.286&&z>22.596)return true
   if(z>20.74&&z<22.956&&x>27.863&&x<31.188)return true
   if(inside(x,z,38.729,.002,1.741,4.216))return true
   if(inside(x,z,45.096,14.125,.984,3.667))return true
   return false
 }
 function arcadeBlock(x,z){
   if(abs(x-passage)<wPass-.302&&z<31.604){
     const front=abs(x-passage)>wPass-1.128
     if(front&&[3.948,12.841,20.761,27.756].some(v=>abs(z-v)<.761))return true
     if(x<left+1.342&&[8.34,16.82,24.016].some(v=>abs(z-v)<1.941))return true
     return false
   }
   if(x>right-.523&&x<19.326&&z<=12.492){
     if(x<right+.458)return gateZ.some(v=>abs(z-v)<1.333)?false:true
     if(x>mainA-.289&&z<3.759)return true
     return x>18.813||z>11.676&&x>17.62||x>17.464&&abs(z-7.984)<3.378
   }
   if(x>right-.561&&x<20.837&&z>16.703&&z<21.161){
     if(x<right+.386&&abs(z-carZ)>1.056)return true
     return x>20.01||abs(z-carZ)>1.381
   }
   if(officeWing(x,z)){
     if(x>39.043)return abs(z-stairZ)>1.385
     return x<entryA+.247||abs(z-stairZ)>2.78
   }
   return CityGeo.contains(footprint,x,z)
 }
 function foyerBlock(x,z){
   if(x>46.312||z>23.832)return true
   if(z<17.461){
     if(x<frontWall(z)+.338)return true
   }else if(x<17.938||x>39.362&&z>22.316||z>22.141&&x<39.362)return true
   if(z<3.53&&x<mainB+.274)return true
   if(x>34.141&&x<39.812&&within(z,sideA-.212,sideB+.215))return true
   if(within(z,4.521,10.822)&&x<frontWall(z)+2.183)return true
   if(x>44.243&&tableZ.some(a=>abs(z-a)<.732))return true
   if(inside(x,z,31.918,19.804,2.702,.956))return true
   if(z>16.993&&x<20.011&&abs(z-carZ)>1.432)return true
   return false
 }
 function galleryBlock(x,z,upper){
   if(x<wall+.428)return rowBlock(x,z,upper)
   if(z>21.832)return true
   if(upper){
     if(x>23.339&&z>10.961)return true
     if(x>frontWall(z)-.541)return true
   }else{
     if(x>39.047||x>34.176&&z<sideB+.226)return true
     if(x>23.108&&z<11.218)return true
     if(x>riseB-.211&&x<riseA+.214&&abs(z-landing)<2.779)return true
     if(x>23.108&&x<riseB&&z<17.266)return true
   }
   if(z<17.461&&abs(x-carX)<1.631&&z>16.734)return true
   if(x<20.911&&z>20.381&&x>18.012)return true
   if(!upper&&z<4.041&&x>19.942)return true
   return false
 }
 const place={label:'One Astor Plaza',ignoreBins:['1024714'],nearRange:151,midRange:526,
   walk(x,z,eye){
     if(exposure(x,z))return null
     const flight=rideAt(x,z,eye)
     if(flight)return flight[2].grade(flight[1])
     const l=level(x,z,eye),a=abs(z)
     if(l>=4){
       if(x<wall&&a<17.159)return tier(x,z,l===5)
       return l===4?dress:balcony
     }
     if(l===3)return foyer
     if(l===1)return office
     if(exposed(x,z))return street*clamp((31.429-a)/1.018)
     if(officeWing(x,a)||x>39.39&&x<42.167&&abs(a-stairZ)<2.852)
       return street-.266*clamp((x-39.389)/2.666)
     if(x>right-.628&&x<21.496&&a<21.471)return street
     return null
   },
   block(x,z,eye){
     if(exposure(x,z))return false
     const flight=rideAt(x,z,eye,.196)
     if(flight){
       const [u,d,t]=flight
       return !beltAt(u,t)&&!stairAt(u,t)
     }
     const l=level(x,z,eye),a=abs(z)
     if(l>=4)return galleryBlock(x,a,l===5)
     if(l===3)return foyerBlock(x,a)
     if(l===1)return officeBlock(x,a)
     return arcadeBlock(x,a)
   }
 }
 const movers=new WeakSet()
 function moving(k,Y){
   if(movers.has(k))return
   movers.add(k)
   ;(k.escalators??=[]).push(function minskoffBelts(x,z,eye,dt,translate){
     if(x-cityX<15||x-cityX>43||abs(z-cityZ)>33.1)return false
     const [a,b]=reverse(x,z),r=rideAt(a,b,eye-Y)
     if(!r)return false
     const [u,d,t]=r
     if(!beltAt(u,t)||abs(t.grade(d)-eye+Y+1.655)>.326)return false
     const v=(u<0?1:-1)*speed*min(.12,dt)
     translate((C*t.u+SS*t.v)*v,(-SS*t.u+C*t.v)*v)
     return true
   })
 }
 let datum
 place.init=function(k,b){
   datum=k.height?.(b.x,b.z)??0
   moving(k,datum)
   this.spectators=[...staff,...perches]
   this.exteriorVendors=(this.exteriorVendors||[]).filter(v=>!v.minskoffDesk)
   for(let s of S)for(let x of [0,s>0?1.993:1.869]){
      this.exteriorVendors.push({x:18.726,z:s*(7.981+x),yaw:-H,y:street,counter:1.049,reach:.374,
        clerk:true,indoor:true,minskoffDesk:true})
   }
   const list=this.lifts=[]
   for(let s of S)for(let [fromFloor,y,landingLabel]of stops)for(let [toFloor,h,name]of stops){
     if(fromFloor===toFloor)continue
     const x=carX,z=s*carZ
     list.push({x,z,y,fromFloor,toFloor,landingLabel,name,duration:3.3+.28*abs(toFloor-fromFloor),
       bank:s>0?'44th Street':'45th Street',building:'Minskoff Theatre',r:.941,
       to:{x,z,y:h,yaw:toFloor===1?-H:toFloor===3?H:s>0?0:PI,pitch:.056,fov:75}})
   }
 }
 function visitors(aisle){
   for(let [q,g,y,p]of walks)aisle('astor',q,g,y,p,.078,y+1.655)
 }
 const vis=new WeakMap()
 place.prepareView=function(group,eye,o){
   const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y,a=abs(z)
   let mask=1
   if(y<17.956&&x> -27.4&&x<46.87&&a<86.663)mask|=2
   if(y<11.227&&x>17.16&&x<71.163&&a<51.791)mask|=4
   if(y> -2.171&&y<24.972&&x>5.17&&x<90.231&&a<36.38)mask|=8
   if(y>7.42&&y<22.487&&x> -24.62&&x<40.939&&a<23.07)mask|=16
   if(y>7.35&&y<23.789&&x> -39.812&&x<25.975&&a<21.793)mask|=32
   let item=vis.get(group)
   if(!item){
     const batch=[]
     for(let m of group.children){
       const id=m.material?.userData?.minskoff
       if(id)batch.push([m,id])
     }
     vis.set(group,item={mask:0,batch})
   }
   if(item.mask!==mask){
     for(let [m,i]of item.batch)m.visible=!!(mask&(1<<i))
     item.mask=mask
   }
 }
 const W=1024,D=1024,cards={
   full:[0,0,W,D],banner:[0,0,640,164],marquee:[0,164,640,82],
   sun:[640,0,384,308],script:[640,308,384,104],caption:[640,412,384,100]
 }
 const words=[
   ['office','1515   BROADWAY'],['numeral','1515'],['pall','P A L L A D I U M'],['tickets','BOX   OFFICE'],
   ['entry','M I N S K O F F'],['hall','G R A N D   F O Y E R'],['pickup','WILL  CALL'],['check','COAT  CHECK'],
   ['bar','BAR'],['L','ELEVATOR'],['orchestra','ORCHESTRA'],['mezz','MEZZANINE'],
   ['45','W  45   ST'],['44','W  44   ST'],['ex','E X I T'],['lift','L O B B Y'],
   ['floor1','1'],['floor3','3'],['floor4','4'],['floor5','5'],
   ['alley','SHUBERT  ALLEY'],['merch','THEATRE  SHOP'],['desk','VISITORS'],['skylobby','P A R A M O U N T'],
   ['reception','RECEPTION'],['address','TIMES  SQUARE'],['no','NO  STANDING'],['stage','STAGE  DOOR'],
   ['clock','TONIGHT    8 PM'],['broadway','B R O A D W A Y'],['junior','Junior’s'],['gift','G I F T   S H O P']
 ]
 for(let i=0;i<4;i++)cards['ad'+i]=[i*160,246,160,266]
 words.forEach(([id],i)=>cards[id]=[256*(i%4),512+64*floor(i/4),256,64])
 function signs(k,ready){
   if(k.shared.astorInk){ready();return}
   let tex,c
   const ivory='#fff5d9',light='#fffefa',red='#fa3658',gold='#f6bb60',blue='#348ad7',
     pink='#fb4a8d',teal='#46d6c7',ink='#090d19',indigo='#261453'
   function card(id,paint){
     const [x,y,w,h]=cards[id]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     paint(w,h);c.restore()
   }
   function gradient(x,y,X,Y,...cols){
     const q=c.createLinearGradient(x,y,X,Y)
     cols.forEach((col,i)=>q.addColorStop(i/(cols.length-1),col));return q
   }
   function disk(x,y,r,s,col,a=0){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,a,0,TAU);c.fill()
   }
   function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   function line(x,y,X,Y,w,col){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   function title(value,x,y,w,h,col,face='Arial',weight='bold'){
     c.save();c.translate(x,y)
     c.font=weight+' '+h+'px '+face;c.textAlign='center';c.textBaseline='middle'
     c.scale(w/max(1,c.measureText(value).width),1);c.fillStyle=col;c.fillText(value,0,h*.034)
     c.restore()
   }

   // Solstice branding is original. A corona of offset feathers echoes
   // the dimensional brass screen hanging above the main bar.
   function seal(x,y,r,col,base,n=32){
     c.save();c.translate(x,y);c.scale(r,r)
     for(let i=0;i<n;i++){
       const s=i%2?.776:i%4?.901:1.034
       c.rotate(TAU/n);c.beginPath();c.moveTo(.354,.139)
       c.quadraticCurveTo(.627,.197,s,0);c.quadraticCurveTo(.519,.123,.349,.051)
       c.closePath();c.fillStyle=col;c.fill()
     }
     disk(0,0,.376,.376,col)
     disk(-.04,-.008,.293,.293,base)
     disk(.038,.031,.226,.226,col)
     c.restore()
   }
   const path=(p,col,stroke=0)=>{
     c.beginPath()
     for(let q of p)if(q.length===6)c.bezierCurveTo(...q)
     else c.lineTo(...q)
     if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}
     else {c.fillStyle=col;c.fill()}
   }
   const prism=(x,y,r,high)=>{
     const g=c.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,high);g.addColorStop(1,high.slice(0,7)+'00')
     rect(x-r,y-r,r*2,r*2,g)
   }
   // A geometric display alphabet for the brass portal, including split
   // counters and a single fine stroke on the right of each heavy stem.
   function portalType(){
     const widths={M:41,I:9,N:34,S:29,K:32,O:39,F:27,T:32,H:32,E:27,A:36,R:34,' ':22}
     const cols='MINSKOFF THEATRE',span=Array.from(cols,ch=>widths[ch]+4).reduce((a,b)=>a+b)-4
     c.save();c.translate(13,16);c.scale(614/span,1)
     const brass=gradient(0,0,0,48,'#edb55e','#ffcf7a','#dc8e38')
     const bar=(x,y,w,h)=>rect(x,y,w,h,brass)
     const poly=p=>path(p,brass)
     for(let ch of cols){
       const w=widths[ch]
       switch(ch){
         case 'M':
           poly([[0,45],[10,1],[22,29],[33,1],[41,45],[32,45],[28,18],[18,47],[8,23],[3,45]])
           break
         case 'I':bar(0,1,9,44);break
         case 'N':bar(0,1,2.2,44);bar(31,1,2.1,44);poly([[0,0],[33,31],[33,46],[0,15]]);break
         case 'S':
           path([[28,7],[12,-5,0,6,11,17],[18,24,27,24,25,36],[23,47,7,47,1,39]],brass,3)
           poly([[20,12],[13,5,8,9,14,15],[23,22,30,24,29,34],[27,43,19,45,11,45],[23,40,21,33,14,29],[3,23,-2,15,2,7],[6,0,17,0,21,3]])
           break
         case 'K':bar(0,1,8.5,44);line(6,23,29,1,2.4,brass);poly([[7,20],[13,14],[32,45],[21,45]]);break
         case 'O':
           disk(19,23,19,22.8,brass);disk(19,23,16.7,20.1,ink)
           poly([[18,1],[18,45],[26,45,39,38,38,22],[38,12,32,2,18,1]])
           break
         case 'F':
         case 'E':
           bar(0,1,9,44);bar(0,1,w,2.4);bar(0,22,w-3,2.4)
           if(ch==='E')bar(0,42.5,w,2.5)
           break
         case 'T':bar(0,1,w,2.4);bar(11.5,1,9,44);break
         case 'H':bar(0,1,9,44);bar(29,1,2.5,44);bar(2,22,28,2.3);break
         case 'A':poly([[0,45],[18,0],[36,45],[26,45],[14,16],[3,45]]);bar(8,29,20,2);break
         case 'R':
           bar(0,1,9,44)
           poly([[8,1],[39,0,39,25,8,25],[22,23,24,3,8,3]])
           poly([[8,23],[18,22],[34,45],[24,45]])
           break
       }
       c.translate(w+4,0)
     }
     c.restore()
   }
   function identity(){
     const yellow='#efab17'
     card('banner',()=>{
       rect(0,0,640,164,gradient(0,0,0,164,'#ffd53c','#ec9c0f','#dc7913'))
       prism(381,69,194,'#ffee7861')
       for(let i=0;i<46;i++){
         c.save();c.translate(526,83);c.rotate(i*TAU/46)
         path([[18,0],[272,14],[163,9]],i%2?'#ffec3e38':'#e46f1e39');c.restore()
       }
       seal(526,79,124,ink,yellow,30)
       for(let x of [5,406]){
          line(x,19,x,147,1.1,'#39231b');line(x+3,20,x+3,145,.6,'#fff073')
       }
       title('A   D A N C E   I N   L I G H T',203,24,221,18,ink)
       title('SOLSTICE',207,81,359,99,'#cb6210','Georgia')
       title('SOLSTICE',204,77,359,99,ink,'Georgia')
       rect(28,126,352,2,ink)
       title('A   N E W   B R O A D W A Y   M U S I C A L',205,143,303,15,ink)
     })
     card('marquee',portalType)
     card('sun',()=>{
       rect(0,0,384,308,gradient(0,0,0,308,'#f8ba2d','#d97513'))
       prism(154,104,171,'#ffe67d98');seal(194,152,139,ink,yellow,36)
       for(let s of S)for(let j=0;j<7;j++)line(192+172*s,22+16*j,192+158*s,22+16*j,1.5,ink)
       for(let s of S)for(let j=0;j<3;j++)disk(192+163*s,242+j*14,3,3,ink)
     })
     card('script',()=>{
       rect(0,0,384,104,yellow)
       title('S O L S T I C E',192,49,347,78,ink,'Georgia')
     })
     card('caption',()=>{
       title('S O L S T I C E',192,49,347,78,'#ffe98e','Georgia')
     })
   }
   function edition(i){
     card('ad'+i,()=>{
       const [fg,bg,mid,word,tag]=[
         [ink,'#ffc52e','#f8970c','SOLSTICE','A  DANCE  IN  LIGHT'],
         ['#ffe1bb','#3a0f2b','#bd3024','VESPER','A   NEW   PLAY'],
         ['#ccfffa','#070f24','#087e9f','CROSSINGS','ON   BROADWAY'],
         ['#ffdb9f','#190e38','#a4264c','MIDNIGHT','P A L L A D I U M']
       ][i]
       rect(0,0,160,266,gradient(0,0,0,266,bg,mid,bg))
       const rng=k.rng(66+i)
       prism(83,106,72,i===0?'#fff19a':'#ffd56c58')
       for(let j=0;j<86;j++)disk(3+rng()*154,28+rng()*165,rng()+.09,.57,i?'#ffe890a8':'#ed621d71')
       if(!i){
         seal(79,114,78,fg,bg,32)
         for(let s of S)for(let j=0;j<3;j++)line(80+64*s,55+j*6,80+50*s,55+j*6,1.3,ink)
       }else if(i===1){
          disk(70,106,63,63,'#ffbc70');disk(84,94,58,58,'#ab1c3e')
          // A plume with a sweep of hand-inked barbs.
          for(let j=0;j<43;j++)for(let t of S){
            const x=32+j*1.927,y=176-j*2.82,r=3+sin(PI*j/43)*31
            path([[x,y],[x+t*r*.8,y+t*r*.65,x+r*1.27*t,y-r*.83,x+r*.95*t,y-r]],j%3?ink:'#41162c',2.57)
          }
          line(23,192,117,51,1.2,'#ff8749')
       }else if(i===2){
          disk(108,82,32,32,'#f6dab0')
          for(let j=0;j<13;j++){
            let y=113+rng()*45
            rect(j*13,y,13,84,'#24506c')
            for(let q=y+2;q<158;q+=6)rect(j*13+4,q,2,3,q%2?'#efb869':bg)
          }
          for(let x of [26,108]){
            rect(x,.45*x+41,23,125,ink);rect(x+5,.45*x+53,13,73,'#217097')
            line(x-1,.45*x+40,x+24,.45*x+40,4,ink)
          }
          path([[-2,91],[34,53],[55,123,100,99,117,87],[137,123,143,127,168,118]],ink,2)
          for(let j=0;j<11;j++)line(14*j,119+45*sin(j*.331),14*j,101-34*cos(j*.311),1.05,ink)
          path([[-2,128],[165,137],[165,145],[0,168]],ink)
          for(let j=0;j<9;j++)rect(j*16,179+rng()*11,11,1,'#7bdfff')
       }else{
          disk(91,104,58,57,'#ffbe64')
          disk(106,94,55,56,'#d2493b')
          for(let j=0;j<15;j++){
            let h=49+rng()*46
            rect(j*11,213-h,12,h-12,ink)
            for(let y=216-h;y<198;y+=6)if(rng()>.36)rect(j*11+5,y,2,3,gold)
          }
          path([[13,139],[89,36],[117,43]],'#ffd8af',3)
          c.save();c.translate(107,62);c.rotate(.48)
          for(let j=0;j<5;j++)rect(-21+j*9,-14,7,28,ink)
          disk(0,-14,21,13,ink);disk(0,14,21,13,ink);rect(-19,-3,37,5,ink);c.restore()
       }
       line(15,32,144,32,.8,fg);line(14,233,145,233,.81,fg)
       title(tag,80,18,117,12,fg)
       title(word,80,215,137,31,fg,'Georgia')
       title(i<3?'M I N S K O F F':'4 4 T H   S T R E E T',80,246,111,10,fg)
     })
   }
   function letters(start){
     for(let i=start;i<start+4;i++){
       const [key,v]=words[i]
       card(key,(w,h)=>{
         const compact=i>=16&&i<20
         const size=compact?59:v.length>11?38:51
         title(v,w*.5,h*.5,compact?54:v.length<5?166:232,size,light,i===30||i===4?'Georgia':'Arial',i===30?'italic bold':'bold')
       })
     }
   }
   k.phases(function toner(){tex=k.tex(W,D,brush=>{c=brush;rect(0,0,W,D,'#000')})},
     identity,...[0,1,2,3].map(i=>function insert(){edition(i)}),
     ...Array.from({length:8},(_,i)=>function text(){letters(4*i)}),
     function print(){
       if(k.shared.astorInk){tex.dispose();return}
       tex.name='1515 Broadway • Solstice and theatre wayfinding'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.astorInk=tex
     },ready)
 }
 function surface(k,id,clear,origin){
   const key='astorMat'+id+(clear?'Glass':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T
   const mat=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:clear,depthWrite:!clear,fog:true,vertexColors:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       art:{value:k.shared.astorInk},room:{value:id},roomFrame:{value:origin.clone().invert()}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 roomFrame;
       uniform float clock;
       varying vec2 st;
       varying vec3 p,n,color0,world;
       mat2 spin(float x){float a=cos(x),b=sin(x);return mat2(a,b,-b,a);}
       void main(){
         st=uv;color0=color;
         vec4 pt=vec4(position,1.);
         vec3 N=normal;
         #ifdef USE_INSTANCING
            pt=instanceMatrix*pt;N=mat3(instanceMatrix)*N;
         #endif
         #ifdef USE_INSTANCING_COLOR
            color0*=instanceColor;
         #endif
         vec4 w=modelMatrix*pt;
         p=(roomFrame*w).xyz;
         if(st.x>=22.&&st.x<30.){
           float type=floor(st.x)-22.;
           float delta=mod((mod(type,2.)<.5?1.:-1.)*clock*.768,.325);
           vec3 dir=type<2.?vec3(1.,.561538,0.):type<4.?vec3(-1.,.561538,0.):
                    type<6.?vec3(0.,.561538,1.):vec3(0.,.561538,-1.);
           vec3 shift=dir*delta;
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         if(st.x>=31.&&st.x<32.){
           float d=.671+.173*sin(p.z*2.458);
           float delta=sin(clock*.89+d)*.611*(1.-st.y);
           vec3 shift=vec3(.519*delta,0.,delta);
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         if(st.x>=36.&&st.x<37.){
           vec2 q=spin(clock*.066)*(p.zy-vec2(0.,14.038));
           vec3 shift=vec3(0.,q.y+14.038-p.y,q.x-p.z);
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         // Original choreography. Each dancer owns an articulated pair
         // of shoulder and elbow pivots and a separate weight transfer.
         if(st.x>=40.&&st.x<51.){
           float role=floor(st.x),slot=floor(p.z/2.963+.5);
           float beat=clock*1.66666667,cycle=beat*1.57079633;
           float walk=cycle-.791*slot;
           vec3 h=vec3(-18.073-abs(slot)*.605,9.798,2.963*slot);
           vec3 q=p-h;
           float side=mod(role,2.)<.5?-1.:1.;
           float dip=.073*(1.+sin(walk));
           float rise=.057*max(0.,cos(walk*2.));
           float turn=.851*sin(walk*.249)+.361*sin(walk*.511);
           float parade=clamp((sin(cycle*.125)-.61)*3.91,0.,1.);
           float rev=cycle*.5+.71*sin(cycle);
           if(role>=43.&&role<=46.){
             vec2 pivot=vec2(.195*side,1.34);
             vec2 elbow=vec2(.489*side,1.325);
             float high=sin(walk*.4993+side*1.71);
             float sweep=sin(walk*.25+.548*side);
             float phi=side*(.88*sweep+.403*high-.052);
             float psi=side*(.616+.637*cos(walk*.4993+side*.98));
             if(role>=45.)q.zy=elbow+spin(psi)*(q.zy-elbow);
             q.zy=pivot+spin(phi)*(q.zy-pivot);
             q.x+=.132*sin(walk*.5+side*1.78)*min(1.,abs(q.z)*1.4);
           }
           float hip=smoothstep(.062,.937,q.y);
           if(role==42.)q.xz=spin(-.43*turn+.179*sin(walk))*q.xz;
           if(role==47.||role==48.){
             float kick=max(0.,cos(walk*.5+side*1.571));
             q.x+=.356*kick*(1.-hip);
             q.y+=.178*kick*kick*(1.-hip);
           }
           if(role==49.){
             float d=max(0.,.907-q.y);
             q.z+=.18*d*sin(walk+p.x*2.4);
             q.y+=d*.153*(1.+cos(walk*.73+q.z));
           }
           q.y+=rise-dip*.54*hip;
           q.z+=.144*sin(walk*.5)*hip;
           q.xz=spin(turn+.29*parade*sin(rev))*q.xz;
           q.x+=.493*cos(walk*.25)*parade;
           q.z+=.267*sin(cycle*.25);
           vec3 shift=q+h-p;
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         n=normalize(mat3(roomFrame)*mat3(modelMatrix)*N);
         world=w.xyz;
         vec4 mvPosition=viewMatrix*w;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform mat4 roomFrame;
       uniform float clock,room;
       uniform sampler2D art;
       varying vec2 st;
       varying vec3 p,n,color0,world;
       float rng(vec2 v){
         vec3 r=fract(v.xyx*vec3(.1024,.1471,.1293));
         r+=dot(r,r.zxy+22.36);
         return fract((r.x+r.z)*r.y);
       }
       float noiseR(vec2 a){
         vec2 u=floor(a),v=fract(a);v=v*v*(3.-2.*v);
         float s=mix(rng(u),rng(u+vec2(1.,0.)),v.x);
         float t=mix(rng(u+vec2(0.,1.)),rng(u+1.),v.x);
         return mix(s,t,v.y);
       }
       float wave(float a){return .5+.5*cos(a);}
       float spot(float a){return 1./(1.+a*a);}
       float tile(vec2 p,float r){
         vec2 g=abs(fract(p+.5)-.5);
         float e=max(.00005,length(fwidth(p))*.419);
         return 1.-smoothstep(r-e,r+e,min(g.x,g.y));
       }
       float beam(vec2 p,float r){
         return 1.-smoothstep(r*.713,r,length(p));
       }
       vec3 show(float beat,float shift){
         return .56+.538*cos(vec3(1.019,3.338,5.557)+beat*.139+shift);
       }
       vec3 theatre(vec3 R,vec3 normal,vec3 eye,float f){
         vec3 sky=mix(vec3(.752,.807,.858),vec3(.193,.379,.634),sqrt(max(0.,R.y)));
         vec3 glass=mix(vec3(.117,.134,.186),sky,smoothstep(-32.,91.,p.y+R.y*144.));
         vec3 result=glass;
         #ifdef CITY_LOCAL_GLASS
           if(abs(normal.y)<.216&&f>.032&&distance(cameraPosition,world)<85.){
             vec3 N=normal*mat3(roomFrame);
             vec2 slope=vec2(dot(R,vec3(normal.z,0.,-normal.x)),R.y)/max(.159,f);
             result=mirrorVista(world,N,slope,glass,sky,.926);
           }
         #endif
         return result;
       }
       vec3 marble(vec2 m,vec3 base){
         float n=noiseR(m*1.476)+.314*noiseR(m*8.934)+.063*noiseR(m*40.16);
         float vein=pow(wave(n*7.71+m.y*3.412+m.x*1.831),11.);
         float thin=pow(wave(n*15.391+m.y*6.834+m.x*3.641),27.);
         return base*(.878+.147*n)+vec3(.087,.067,.034)*(vein*.71+thin*.432);
       }
       void main(){
         #include <logdepthbuf_fragment>
         float type=floor(st.x);
         vec2 uv=vec2(fract(st.x),st.y);
         ${clear&&id===5?'if(st.x>30.){type=31.;uv.x=st.x-31.;}':''}
         vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 eye=normalize(mat3(roomFrame)*(cameraPosition-world));
         vec3 R=reflect(-eye,normal),a=abs(normal);
         float facing=abs(dot(normal,eye)),fres=pow(1.-min(1.,facing),3.);
         vec2 plane=a.y>.723?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float gr=rng(floor(plane*327.03));
         float beat=clock*1.66666667,turn=beat*1.5707963;
         vec3 candle=vec3(1.,.712,.366),peach=vec3(1.,.57,.242);
         vec3 ray=vec3(.419,.652,.895);
         float wx=abs(p.z);
         vec3 fill=vec3(.518,.597,.721)*(.797+.467*normal.y);
         fill+=candle*max(0.,dot(normal,normalize(vec3(-.516,.834,.71))))*.548;
         float sky=clamp(normal.y*.413+.711,.288,1.);
         float glow=spot((wx-30.475)*.478);
         vec3 lamp=vec3(1.,.847,.592);
         if(room==1.){
           float doors=smoothstep(17.,30.,wx);
           float band=spot((abs(p.x-8.493)-3.4)*1.232);
           float light=spot((mod(wx+1.717,4.076)-2.038)*.712);
           fill=vec3(.176,.128,.099)+peach*(.111+.337*band+.213*light);
           fill+=vec3(.615,.715,.849)*doors;
         }
         if(room==2.){
           float panel=spot((wx-29.375)*.513)+spot((p.x-33.292)*.852);
           float down=spot(length(fract(plane*.431)-.5)*5.);
           lamp=vec3(1.,.958,.921);
           fill=vec3(.651,.644,.666)+lamp*(.38*panel+.38*down);
           fill+=ray*(.048+.438*smoothstep(34.,46.,p.x));
         }
         if(room==3.||room==4.){
           float lamps=spot(length(fract(p.xz*.763)-.5)*5.);
           float lamps2=spot(length(fract(plane*.369)-.5)*3.);
           float cove=spot((p.x-33.15+.0136*wx*wx)*.76);
           float day=smoothstep(37.,47.,p.x);
           fill=vec3(.329,.287,.291)+lamp*(.32+.288*lamps+.175*lamps2);
           fill+=peach*(.082+.389*cove)+ray*day*1.074;
           if(room==4.&&p.x<16.31&&wx<17.442)fill*=.562;
         }
         float wash=spot((p.x+6.353-.014*p.z*p.z)*.38);
         float performance=(1.-smoothstep(-20.783,-13.548,p.x));
         float high=spot((p.x+16.362)*.447)*spot(p.z*.167);
         vec3 rhythm=.534+.414*cos(vec3(.51,3.211,4.921)+turn*.21);
         if(room==5.){
           float entry=spot((abs(p.x-16.227)-.137)*1.136)*spot((wx-9.16)*.391);
           float clip=spot(length(fract(p.xz*.319)-.5)*5.331);
           fill=vec3(.119,.078,.064)+lamp*(.174+.261*clip+.43*entry);
           fill+=peach*(.491*wash+.237*spot((wx-15.9)*.857));
           fill+=(rhythm*.516+lamp*1.167)*(high+.387*performance);
           if(type>=40.)fill+=vec3(.378,.471,.721)+lamp*.534;
         }
         if(room>0.)fill*=.387+.713*sky;
         float shine=pow(max(0.,dot(R,normalize(vec3(-.463,.713,.541)))),12.);
         float strip=pow(wave(R.y*9.97+R.x*1.861+5.217*R.z),14.);
         vec3 col=color0*fill;
         float alpha=1.;
         if(type==1.||type==6.){
           float line=pow(wave((R.x+R.z)*4.921+R.y*16.621),5.);
           float grains=.092*gr+.142*noiseR(plane*vec2(3.4,62.23));
           col=color0*(fill*(.66+grains)+lamp*(.612*fres+.926*strip+.338*line));
           col+=lamp*(shine*.637+line*.192+fres*.148);
           if(type==6.){
             float leaf=rng(floor(plane*6.161));
             col*=.846+.418*leaf+.317*gr;
             col+=candle*(.481*line+.063+.16*strip);
           }
         }else if(type==2.){
           vec2 grid=plane*vec2(.708,room==0.?.521:.743);
           col*=.782+.213*gr+.171*rng(floor(grid));
           col*=1.-.411*tile(grid,.0057);
           if(room==0.&&abs(normal.z)>.7){
             // Vertical rain marks beneath the fly-loft seams and shaded
             // stone behind the return of the cantilevered marquee.
             float runoff=noiseR(plane*vec2(9.21,.243));
             float blemish=noiseR(plane*vec2(.86,.44));
             float drip=smoothstep(.65,.96,runoff)*smoothstep(.19,.91,blemish);
             col*=.887+.126*blemish-.264*drip;
             col*=1.-.263*spot((p.y-8.462)*1.653)*spot((p.x-5.781)*.118);
           }
           col+=vec3(.187,.206,.231)*fres+vec3(.096)*spot((R.y-.22)*3.861);
         }else if(type==3.){
           vec2 m=plane*vec2(.678,1.412);
           col*=.912+.24*gr+.096*rng(floor(m));
           col*=1.-.261*tile(m,.006);
           col+=vec3(.058)*fres;
         }else if(type==4.||type==15.){
           vec2 q=type==4.?plane*vec2(1.66,.696):plane*vec2(.326,4.39);
           float veins=noiseR(q*.718)+noiseR(q*3.76)*.362+noiseR(q*11.5)*.124;
           float pulse=pow(wave(veins*9.67+q.y*2.379+q.x*1.281),5.);
           col=color0*(1.056+.476*veins+.227*pulse+.092*gr);
           if(type==4.){
             col*=vec3(1.014,.784,.612);
             if(room==1.)col*=.744+.208*veins+.184*pulse;
           }
           col*=1.-.182*tile(q*vec2(.327,.738),.013);
           if(type==15.)col*=.583+.276*fract(q.y*.541)+.221*wave(q.y*3.411);
         }else if(type==5.){
           vec2 q=plane*2.58;
           q+=.293*vec2(noiseR(q*1.343),noiseR(q.yx*2.74));
           float cloth=.617+.209*noiseR(q*12.3)+.323*gr;
           float scroll=sin(q.y*5.733+2.*sin(q.x*4.77))+sin(q.x*4.847-.795*sin(q.y*2.873));
           float ink=smoothstep(.414,1.451,scroll);
           float edge=smoothstep(.089,.81,abs(scroll-.557));
           col*=cloth*(.462+.319*edge+.264*(1.-ink));
           col*=.92+.251*noiseR(plane*1.525);
           if(room==3.){
              float fall=min(46.746-p.x,abs(p.x-33.14+.0136*p.z*p.z));
              col*=.434+.566*smoothstep(.07,1.429,fall);
           }
           if(room==1.&&p.y<.254&&p.x>12.845){
             float edgeDist=min(19.147-p.x,12.731-abs(p.z));
             float welt=1.-smoothstep(.015,.025,abs(edgeDist-.531));
             welt=max(welt,1.-smoothstep(.006,.017,abs(edgeDist-.638)));
             col=col*(.667+.276*smoothstep(.058,1.431,edgeDist))+
                 vec3(.242,.089,.021)*welt;
             col*=.947+.083*wave((p.x+p.z*.076)*193.17);
           }
           col+=color0*.102*fres;
         }else if(type==7.||type==8.||type==30.){
           col=color0*(type==8.?2.451:type==30.?1.374:1.806);
         }else if(type==9.){
           col=theatre(R,normal,eye,facing);
           if(room>0.)col=mix(col,lamp*.419,.427)+lamp*(strip*.32+shine*.591);
           alpha=.072+.368*fres+.015*gr;
           if(room==5.)alpha=.159;
         }else if(type==10.){
           vec2 q=vec2(p.x-8.493,p.z);
           float u=abs(q.x),v=abs(mod(q.y+3.922,7.844)-3.922);
           float block=step(.267,abs(v-2.616))*step(.317,u)*step(u,3.921);
           float stripe=step(abs(u-2.513),.58);
           float split=step(abs(v-1.617),.423)*step(u,3.02);
           vec2 chevron=abs(vec2(u-1.647,v-1.044));
           float diamond=1.-smoothstep(.669,.697,chevron.x+chevron.y);
           float fade=max(1.-block,max(stripe,split)*(1.-diamond));
           float coat=.772+.147*gr+.29*noiseR(q*10.753)+.118*rng(floor(q*1.47));
           col=mix(vec3(.304,.285,.248),vec3(.138,.126,.115),fade)*fill*coat;
           col*=1.-.189*tile(q*1.533,.009);
           float band=abs(p.x-8.493);col*=.331+.669*smoothstep(0.,1.293,4.433-band);
           vec2 r=q+R.xz*5.17;
           col+=peach*(.114*spot((abs(r.x)-3.72)*2.312)+.042*fres);
         }else if(type==11.||type==12.||type==38.){
           vec3 paper=texture2D(art,uv).rgb;
           if(type==11.&&dot(paper,vec3(1.))<.284)discard;
           col=paper*(type==11.?vec3(1.682):type==12.?vec3(1.38):fill);
           col+=vec3(.034)*fres;
         }else if(type==13.||type==14.||type==32.){
           vec2 r=p.xz+R.xz*(3.932/max(.218,R.y));
           vec2 m=plane*vec2(1.13,1.146);
           float lamps=spot(length(fract(r*.471)-.5)*15.);
           float strip0=spot((fract(r.y*.514)-.5)*31.);
           float tile0=tile(m,.004);
           col=marble(plane,col)*(1.-tile0*.276);
           col+=lamp*(lamps*.217+strip0*.117+shine*.092+.059*fres);
           if(type==14.)col*=.926+.165*gr;
           if(type==32.)col+=peach*strip*.194;
         }else if(type==16.){
           vec2 w=plane*vec2(5.876,59.341);
           float grain=noiseR(w)+noiseR(w*2.917)*.44;
           col*=.626+.516*grain+.123*gr;
           col+=lamp*(.128*fres+.033*strip);
         }else if(type==17.||type==18.){
           float valley=.865+.291*gr;
           float nap=pow(1.-facing*.833,4.);
           col*=valley*(.781+.098*noiseR(plane*37.94)+.213*normal.y);
           col+=color0*(.187+.646*nap+.365*strip);
           if(type==17.)col+=lamp*shine*.037;
           else col+=peach*pow(wave(plane.x*25.619),6.)*.429;
         }else if(type==19.){
           vec2 plank=vec2(p.z*5.115,p.x*.417);plank.y+=floor(plank.x)*.671;
           float grain=noiseR(p.xz*vec2(3.,144.41));
           col*=.554+.392*grain+.201*gr;
           col*=1.-tile(plank,.013)*.467;
           vec3 r=p+R*(6.132/max(.25,R.y));
           float beam=spot(length(r.xz-vec2(-20.426,0.))*.283);
           col+=lamp*beam*(.176+.086*grain)+rhythm*strip*.082;
           float i=floor(p.z/2.963+.5);
           vec2 sep=p.xz-vec2(-18.073-.605*abs(i),2.963*i+.267*sin(turn*.25));
           col*=1.-.767*spot(length(sep*vec2(2.45,3.839)));
         }else if(type==20.||type==33.){
           vec2 q=(plane-vec2(8.493,.0))*vec2(3.94,3.921);
           vec2 d=fract(q)-.5;
           float r=length(d);
           float k0=type==20.?.174:.135;
           float rim=1.-smoothstep(k0,k0+max(.032,.5*length(fwidth(q))),r);
           col=mix(col,color0*.237+peach*1.434,rim);
           col+=lamp*.281*spot(r*7.92);
         }else if(type>=21.&&type<30.){
           float v=type<26.?p.z:p.x;
           float ridge=wave(v*1241.);
           col*=.783+.541*ridge;
           col+=lamp*(.064*fres+.15*strip+.024*gr);
         }else if(type==31.){
           float edge=smoothstep(0.,.243,uv.y)*(.241+.763*uv.y);
           alpha=.118*edge;
           col=color0*(1.137+.767*wave(turn*.5+p.z));
         }else if(type==34.){
           float w=plane.x*16.316;
           col*=.714+.367*sin(w+sin(w*.162))+.212*wave(w*2.03);
           col+=candle*strip*.168;
         }else if(type==35.||type==36.){
           col=color0*(1.114+.315*wave(turn*.31+p.z*.472)+.082*gr);
           if(type==35.&&p.x< -24.2&&p.x> -25.1)col*=.837+.479*wave(plane.y*1.714+1.611);
         }else if(type==37.){
           vec2 q=p.zy-vec2(0.,14.038);
           float star=rng(floor(q*3.623));
           float ink=spot(length(q-vec2(0.,1.713))*.196);
           float sky=wave(turn*.125);
           vec3 violet=vec3(.038,.008,.126),rust=vec3(.23,.012,.031);
           col=mix(violet,rust,sky)+peach*(ink*.367+.047*wave(q.x*.372+turn*.152));
           col+=step(.711,star)*beam(fract(q*3.623)-.5,.126)*lamp*(.632+.396*wave(turn+star*17.));
         }else if(type>=40.){
           float cloth=.814+.254*gr+.143*fres+.201*wave(plane.x*83.);
           col*=cloth;
           col+=lamp*(.277*shine+.176*fres);
         }
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   mat.name='1515 Broadway • '+['Theatre District','Minskoff Alley','Office lobby','Grand foyer','Gallery','Minskoff Theatre'][id]+(clear?' • glass':'')
   mat.userData.minskoff=id
   mat.userData.noShadow=clear||id>0
   if(clear)mat.forceSinglePass=true
   if(id===0&&clear)window.BroadwayMeshes.streetGlass(k,mat,'Astor')
   return mat
 }
 function card(t,x,y,z,w,h,key,c=coal,f=11,bezel=.052,hue=brass){
   const {B,image,trim}=t
   B(x,y,z,w,h,.129,c,1)
   image(key,x,y,z+.071,w-bezel*2,h-bezel*2,0,f)
   if(bezel)trim(x,y,z+.083,w,h,hue,1,bezel,.068)
 }
 function prints(t,x,y,z,w,h,key,c=black,light=12){
   const {B,image,trim}=t
   B(x,y,z,w,h,.137,c,1)
   image(key,x,y,z+.081,w-.142,h-.162,0,light)
   trim(x,y,z+.082,w-.102,h-.117,brass,1,.028,.061)
   B(x,y+h*.5+.049,z+.142,w+.063,.097,.372,coal,1)
   B(x,y+h*.5-.012,z+.203,w-.085,.031,.128,paper,7)
 }
 function can(t,x,y,z,w=.132){
   const {R,B}=t
   R(x,y,z,x,y+.065,z,w,brass,1,9)
   R(x,y-.017,z,x,y+.029,z,w*.81,warm,8,9)
 }
 function floorplate(t,x,z,X,Z,y,c,f,underside=coal){
   t.B((x+X)*.5,y-.119,(z+Z)*.5,X-x-.002,.206,Z-z-.002,underside)
   t.plate(rect(x,z,X,Z),y,c,f)
 }
 function corbel(t,x,y,z,w,h,d,a,c,f=1){
   t.G(x,y,z,a,()=>{
     t.B(0,0,0,w,h,d,c,f)
     t.B(0,-h*.493,d*.266,w-.22,.094,d*.328,black,20)
     t.B(0,h*.263,d*.498,w-.018,.086,.096,brass,6)
   })
 }
 function ride(t,tube){
   const {G,B,R,O,mesh,join,sheet}=t
   const {x,z,h,L,H,a,n,center,w,wing,belt,kind,v,u}=tube
   const rise=H-h,run=L/n,step=rise/n,r=Math.atan2(rise,L),span=hypot(L,rise)
   const tilt=(x,y,z,b,d,height,c,f=1)=>B(x,y,z,b,d,height,c,f,0,-r)
   const office=kind===3
   const carpet=office?0x353942:0xa92227,gilt=office?silver:brass
   const tag=u>.5?22:u<-.5?24:v>.5?26:28
   G(x,h,z,a,()=>{
      tilt(0,rise*.5-.351,L*.5,w+.12,.492,span+.166,steel,2)
      for(let i=0;i<n;i++){
         const y=step*(i+1),z=run*(i+.5)
         B(0,y-step*.61,z,center+.002,step*1.22,run+.038,carpet,office?0:5)
         B(0,y+.001,z-run*.474,center-.064,.019,.046,office?alum:bronze,1)
      }
      for(let s of S){
         const u=s*belt,W=wing-.406
         const type=s<0?tag:tag+1
         for(let j=0;j<round(L/pitch);j++){
           const y=rise*(j*pitch/L),z=pitch*(j+.5)
           B(u,y-.116,z,W,.226,pitch+.021,0x53535a,type)
           B(u,y-.024,z-pitch*.45,W-.016,.058,.053,0xc88932,type)
         }
         for(let end of [0,1]){
           const z=end?L+.307:-.297,Y=end?rise:0
           B(u,Y+.006,z,W+.064,.017,.723,0x585961,21)
           B(u,Y+.014,z+(end?-.249:.251),W,.014,.034,sun,7)
         }
         for(let edge of S){
           const X=u+edge*(wing*.5-.1)
           tilt(X,rise*.5+.067,L*.5,.178,.448,span+.081,iron)
           tilt(X,rise*.5+.241,L*.5,.134,.079,span+.106,gilt)
           const path=[[X,.738,-.551],[X,.861,-.502],[X,.932,-.413],[X,.949,-.32],[X,.949,0],
             [X,rise+.949,L],[X,rise+.949,L+.32],[X,rise+.932,L+.438],
             [X,rise+.857,L+.542],[X,rise+.758,L+.563]]
           join(path.map(([x,y,z],j)=>[x,(j<5?0:rise)+.12,z]),path,glass,9)
           t.pipe(path,.049,black,1,6)
           R(X,.061,-.533,X,.753,-.551,.061,steel,1)
           R(X,rise+.074,L+.553,X,rise+.762,L+.563,.061,steel,1)
           for(let j=0,m=ceil(L/3.376);j<=m;j++){
             const y=rise*j/m,z=L*j/m
             B(X,y+.561,z,.041,.798,.066,gilt,1)
           }
         }
         for(let end of [0,1]){
           G(u,end?rise:0,end?L+.211:-.216,end?0:PI,()=>{
             B(s>0?.688:-.688,.479,0,.115,.183,.126,coal,1)
             B(s>0?.688:-.688,.481,.073,.072,.048,.018,(s>0)===!!end?lime:neon,7)
           })
         }
      }
      const rails=kind===0?[-center*.48,0,center*.48]:[-center*.475,center*.475]
      for(let X of rails){
         const u=X*1.001
         for(let j=0,m=ceil(L/1.81);j<=m;j++){
            const y=rise*j/m,z=L*j/m
            R(u,y+.067,z,u,y+1.041,z,.024,gilt,1)
         }
         R(u,.995,-.134,u,rise+1.073,L+.057,.039,gilt,1,8)
         for(let s of S){
           const z=s>0?L+.061:-.134,y=s>0?rise+1.076:.995
           R(u,y,z,u,y,z+s*.123,.038,gilt,1)
           R(u,y,z+s*.121,u,y-.176,z+s*.121,.036,gilt,1)
         }
      }
   })
 }
 function car(t,x,y,z,level,s){
   const {G,B,P,trim,image,R}=t
   G(x,y,(z+1.678)*s,s>0?PI:0,()=>{
     B(0,1.878,-.183,3.197,3.871,.287,brown,3)
     for(let o of S){
       B(.508*o,1.291,.006,1.007,2.578,.114,steel,1)
       B(1.106*o,1.351,.069,.148,2.711,.172,bronze,6)
       B(1.362*o,1.216,.059,.112,.32,.084,coal,1)
       for(let f of S)B(1.363*o,1.213+f*.074,.108,.053,.051,.014,f>0?paper:sun,7)
     }
     B(0,2.689,.086,2.343,.143,.168,bronze,1)
     B(0,2.513,.073,.771,.246,.053,coal)
     image('floor'+level,0,2.509,.11,.397,.185)
     card(t,0,3.017,.174,2.592,.431,'L',black,11,.033)
     B(0,.022,.124,2.222,.039,.164,gold,1)
   })
 }
 // The western edge butts the separate Shubert Alley poster gallery.
 // Carry the loading-bay wing up to the fly loft without overlapping it.
 // Recessed public fronts flanking the through-block passage. The office
 // escalators limit the depth of the four easternmost bays.
 function ticketFront(t,s,width){
   const {G,B,R,P,image,trim,profile}=t,W=width/13,X=s*(wPass+width*.5),music=s===1
   const frame=music?0x272024:0x793125,alloy=music?bronze:silver
   B(X,4.816,-.022,width+.027,.827,.468,frame,1)
   B(X,.169,.094,width+.017,.413,.242,iron,1)
   for(let j=0;j<13;j++){
     const u=X+s*(j-6)*W,d=j<7?2.315:.843
     const entry=music?j===1||j===2||j===6||j===7||j===10:j===4||j===5||j===6
     const poster=music&&(j===0||j===4||j===8||j===12)
     G(u,0,0,0,()=>{
       B(0,2.21,-d,W+.007,4.491,.128,entry?0x4a312a:music?0x292132:0x782226,entry?16:3)
       B(0,.107,-d*.5,W,.128,d+.132,music?0x492936:0x945c3c,13)
       B(0,4.258,-d*.5,W,.302,d+.144,0x654b30,1)
       if(j===0||j===7||j===12)B((j===12?.48:-.48)*s*W,2.216,-d*.5,.081,4.461,d+.042,frame,1)
       B(-s*W*.5,2.277,.094,.136,4.617,.257,alloy,1)
       B(-s*W*.5,2.277,.251,.062,4.578,.049,music?0xad8751:0xc1a59a,1)
       if(j===12)B(s*W*.5,2.277,.083,.136,4.617,.257,alloy,1)
       if(poster){
          const show=['ad3','ad1','ad2','ad3'][j/4]
          B(0,2.196,.062,W-.118,4.276,.174,black,1)
          prints(t,0,2.246,.172,1.576,2.704,show)
          image('pall',0,3.914,.189,1.731,.261)
          P(0,2.314,.329,1.754,3.934,glass,9)
          for(let x of S)B(.874*x,2.277,.236,.041,3.891,.083,0xe49e49,7)
          return
       }
       // Warm reflected baffles and backlit posters inside the doors.
       if(music){
          B(0,2.272,-d+.101,W-.224,3.301,.108,0x481328,16)
          B(0,.863,-d+.196,W-.049,.075,.314,0x7f5b36,1)
          for(let x of S){
            B(x*.773,2.257,-d+.196,.057,2.731,.131,0xc5763d,7)
            B(x*.81,.426,-d+.193,.064,.836,.181,bronze,6)
          }
          if(entry){
            for(let x of S){
               B(x*.376,1.798,-d+.172,.691,2.922,.058,0x301c25,1)
               B(x*.376,1.149,-d+.223,.582,.072,.061,brass,1)
               B(x*.376,2.073,-d+.213,.589,1.123,.016,0x592236,16)
            }
            image('ex',0,3.493,-d+.179,.621,.175)
          }else{
            image('ad'+[0,1,2,3,1,2,2,1,0,3,1,2,0][j],0,2.516,-d+.241,.957,1.61,0,12)
            B(0,.781,-.359,1.931,1.127,.713,frame,16)
            B(0,1.351,-.331,1.908,.064,.762,0x63412b,6)
            B(-.381,1.574,-.306,.413,.252,.058,black,1,-.144)
            B(-.391,1.461,-.337,.059,.239,.074,iron)
            B(.197,1.41,-.316,.327,.023,.284,cream,3)
          }
          for(let j of [-1,0,1])B(j*.531,4.035,-d*.553,.167,.089,.286,0xffc071,7)
       }else{
          for(let q of S)B(q*.884,2.11,-d+.114,.064,3.92,.143,bronze,1)
          B(0,1.367,-d+.118,W-.039,.088,.137,brass,6)
          if(j<4){
             B(0,.746,-.451,1.913,.978,.916,cherry,16)
             B(0,1.238,-.424,1.926,.067,.912,silver,1)
             B(0,2.071,-.452,1.909,.079,.762,silver,1)
             B(0,1.972,-.612,1.883,.031,.473,0xffdab8,7)
             for(let x of S)B(.886*x,1.63,-.088,.044,.902,.084,silver,1)
             for(let x=-1;x<=1;x++){
                const a=x*.56
                R(a,1.281,-.428,a,1.342,-.428,.223,cream,3,8)
                R(a,1.342,-.428,a,1.488,-.428,.194,(x+j)%3?paper:0x8b5930,3,10)
                R(a,1.488,-.428,a,1.517,-.428,.177,(x+j)%2?0x9d1830:0xf5b978,3,10)
             }
             image('junior',0,.702,.036,1.274,.331)
          }else if(!entry){
             B(0,.917,-.629,1.849,1.223,.242,0x972729,16)
             B(0,.943,-.363,1.164,.072,.587,cream,13)
             for(let x of S){
               profile(x*.332,1.006,-.272,.082,.189,.082,paper,3,7,0)
               B(x*.357,1.115,-.37,.081,.198,.076,x<0?cherry:0xc98931,16)
             }
             B(0,1.796,-.698,1.729,.543,.084,bronze,6)
             for(let q=0;q<5;q++)B(-.645+q*.321,1.776,-.616,.217,.426,.047,q%2?0xe3ba8a:0x774635,3)
          }else image(j===5?'junior':'address',0,2.613,-d+.164,1.282,.328)
          R(0,3.948,-.463,0,3.033,-.463,.018,bronze,1,5)
          profile(0,2.862,-.463,.217,.252,.217,0xca351b,1,8,2)
          R(0,2.824,-.463,0,2.914,-.463,.156,0xffcd7b,7,9)
       }
       P(0,2.212,.171,W-.123,4.017,glass,9)
       B(0,3.135,.184,W-.071,.117,.094,frame,1)
       B(0,3.244,.189,W-.112,.048,.148,alloy,1)
       if(entry){
          B(0,1.604,.184,.096,3.114,.107,frame,1)
          B(0,.274,.176,W-.106,.161,.131,alloy,1)
          for(let q of S){
            R(q*.157,1.047,.297,q*.157,1.841,.297,.024,alloy,1,6)
            for(let h of [1.081,1.796])B(q*.157,h,.248,.071,.065,.099,alloy,1)
            image(music?'pall':'junior',q*.586,1.687,.215,.456,.151)
          }
       }else{
          B(0,.366,.186,W-.079,.428,.141,frame,1)
          B(0,.606,.226,W-.02,.094,.194,alloy,1)
       }
     })
   }
   // Palladium concert entrance and the 45th Street bakery awning.
   if(music){
     corbel(t,X,4.324,.891,19.174,.316,1.89,0,coal)
     card(t,X,4.802,1.846,15.777,1.023,'pall',black,11,.053,brass)
     for(let j=-8;j<=8;j++)B(X+j*1.035,4.121,1.423,.175,.099,.197,0xffcca3,7)
     card(t,X,3.786,.374,4.971,.498,'tickets',black,11,.028)
   }else{
     for(let j=0;j<54;j++){
       const u=X+(j-26.5)*.361,c=j%2?0xd63c1e:0xffceb1
       B(u,4.347,.911,.359,.089,1.816,c,3,0,.32)
       B(u,3.891,1.754,.359,.349,.087,c,3)
     }
     B(X,3.694,1.725,19.603,.074,.164,cream,3)
     card(t,X,4.193,1.844,7.532,1.241,'junior',cherry,11,.058,cream)
   }
   t.k.night?.panel(X,4.624,1.933,15.761,1.163,music?0xff894b:0xff5a32)
 }
 function streetShell(t){
   const {B,G,P,trim,image,sheet,edge,plate}=t
   // The side-street sign is a single long projecting cabinet, offset
   // towards the service wing. Plate-glass returns show separate artwork.
   function marquee(s){
     const wing=s>0?-1:1,W=15.792,d=3.267
     const {B,R,P,trim,image,G}=t
     G(wing*2.992,0,0,0,()=>{
       B(0,6.46,1.662,W,4.081,3.295,coal,1)
       B(0,8.479,1.677,W+.172,.154,3.496,iron,1)
       B(0,8.609,1.704,W+.251,.126,3.644,black,1)
       B(0,4.429,1.669,W+.149,.152,3.435,black,1)
       B(0,5.331,3.323,W+.049,.123,.226,bronze,6)
       image('banner',0,6.883,3.348,W-.187,2.893,0,12)
       trim(0,6.883,3.369,W-.079,2.993,black,1,.067,.144)
       image('marquee',0,4.88,3.355,10.931,.789)
       t.k.night?.panel(0,6.884,3.348,W-.184,2.893,0xffb939)
       for(let j=-10;j<=10;j++){
          B(j*.735,8.438,3.443,.052,.32,.082,bronze,1)
          B(j*.735,4.418,3.395,.088,.125,.082,bronze,1)
       }
       for(let side of S){
         G(side*(W*.5+.021),0,1.706,side*H,()=>{
            image('sun',0,6.862,.063,3.171,2.922,0,12)
            trim(0,6.85,.082,3.241,3.011,black,1,.089,.158)
            B(0,5.304,.056,3.329,.116,.123,bronze,6)
            image('entry',0,4.813,.052,2.591,.401)
            for(let j=-2;j<=2;j++)B(j*.58,8.421,.066,.073,.374,.081,bronze,1)
         })
         for(let x of [1.74,6.963]){
           const u=side*x
           R(u,9.563,.156,u,8.56,d-.214,.036,iron,1,5)
           B(u,9.604,.163,.166,.276,.168,black,1)
           B(u,8.658,d-.239,.286,.199,.233,bronze,1)
         }
         B(0,4.335,1.654+side*1.407,W-.171,.042,.273,coal,20)
         B(side*(W*.5-.231),4.316,1.668,.229,.046,3.034,coal,20)
       }
       B(0,4.334,1.629,W-.866,.076,2.374,0x765438,1)
       for(let j=-5;j<=5;j++){
         B(j*1.399,4.273,1.641,.042,.043,2.395,0x392e29,1)
         if(j<5)can(t,(j+.5)*1.397,4.287,1.691,.084)
       }
     })
     // Steel support ladder, dark returns and crown above the blade.
     G(wing*5.509,0,1.437,0,()=>{
       B(0,13.699,.122,.59,7.541,2.202,black,1)
       for(let j of S){
         B(0,13.688+j*3.688,.144,.742,.232,2.451,iron,1)
         B(0,13.674+j*3.834,.156,.876,.11,2.518,coal,1)
         G(.306*j,0,.134,j*H,()=>{
           image('ad0',0,13.309,.053,2.042,6.356,0,12)
           image('entry',0,16.947,.044,1.891,.311)
           trim(0,13.312,.064,2.157,6.47,bronze,1,.051,.115)
         })
       }
       for(let q=0;q<5;q++){
          const y=10.489+q*1.581
          B(0,y,-1.13,.272,.145,.796,iron,1)
          B(0,y,-1.321,.39,.291,.293,bronze,1)
       }
       B(0,13.694,1.283,.126,7.304,.132,bronze,6)
     })
     for(let j of S){
       const a=j*4.173
       B(a,2.19,.118,.563,4.397,.463,black,1)
       B(a,2.529,.373,.375,2.866,.048,0xf6bc64,4)
       for(let y of [1.115,1.944,2.651,3.54,3.843])B(a,y,.408,.431,.061,.078,coal)
       B(a,.487,.192,.594,.922,.444,iron,1)
       B(a,.961,.214,.583,.046,.449,brass,6)
     }
     // Irregular bronze louvers and jointed stone climb the fly loft.
     for(let j=0;j<4;j++){
       const x=(j-1.5)*2.248+wing*1.052
       B(x,14.333,.116,.716,1.092,.081,black,1)
       for(let h=0;h<10;h++)B(x,13.86+h*.101,.156,.683,.032,.094,0x756b5d,1,0,.164)
     }
   }
   plate([[-41.884,-25.36],[-33.4,-25.36],[-33.4,-23.17],[-33.417,24.21],
     [-33.415,27.26],[-41.884,27.26]],22.224,slate,2)
   edges(footprint,([x,z],[X,Z],i)=>{
     if(i===7)return
     const west=i<4||i>10
     const entry=i===5||i===9,cap=i===4||i===10
     edge(x,z,X,Z,w=>{
       const base=west?.014:5.17
       B(0,(base+22.19)*.5,-.106,w+.004,22.19-base,.212,west?0x756c61:0x77736b,2)
       if(!entry&&!cap&&!west)B(0,2.631,-.187,w,5.332,.337,steel,2)
       if(w>4.2){
         for(let y of [5.173,13.614,21.711])B(0,y,.026,w,.164,.112,steel,1)
         B(0,21.986,.058,w,.166,.224,silver,1)
         if(west){
           B(0,.367,.058,w,.692,.164,iron,3)
           B(0,.808,.071,w,.062,.142,silver,1)
         }
       }
       if(cap){
         for(let j=0;j<5;j++){
           const x=(j-2)*w*.2
           B(x,11.561,.118,.078,12.323,.33,alum,1)
         }
       }
     })
   })
   // South loading bay, north escape doors beside the fly tower.
   for(let s of S){
     G(-18.419,0,s>0?24.242:-23.212,s>0?0:PI,()=>{
       const x=s>0?-.121:4.822
       B(x,2.261,.098,8.67,4.554,.177,coal)
       for(let j=-1;j<2;j++){
         const a=x+2.679*j
         B(a,2.141,.202,2.561,4.267,.21,0x49484b,2)
         for(let h=0;h<18;h++)B(a,.221+.226*h,.316,2.548,.024,.024,iron,1)
         B(a-1.299,2.245,.272,.093,4.46,.237,silver,1)
       }
       corbel(t,x,4.634,.517,9.662,.209,1.189,0,ink)
       card(t,x,4.192,.43,3.216,.363,'no')
       for(let j of S){
         const a=x+4.534*j
         B(a,1.152,.431,.192,2.368,.321,brass,1)
         B(a,1.19,.626,.075,1.638,.095,sun,7)
       }
       for(let j=0;j<2;j++){
         const a=s>0?(j?9.963:-9.161):j?-7.479:-10.09
         B(a,1.531,.119,2.336,3.069,.205,black,1)
         for(let i of S){
           B(a+i*.537,1.451,.242,1.048,2.873,.148,iron,2)
           B(a+i*.53,1.173,.365,.942,.069,.068,silver,1)
         }
         card(t,a,3.201,.323,2.329,.428,j?'stage':'ex',black,11,.032)
       }
       if(s===1)for(let j=0;j<3;j++)prints(t,-12.76+j*.954,2.214,.171,.878,1.626,'ad'+j)
       if(s===-1)for(let j=0;j<4;j++)prints(t,-5.11+j*1.493,2.291,.224,1.341,2.376,'ad'+j)
     })
     G(passage,0,s*30.379,s>0?0:PI,()=>{
       for(let side of S){
         const east=s*side===1,span=east?26.142:s>0?9.08:7.375
         const x=(wPass+span*.5)*side
         // Glazed tenant fronts between the marquee and corner entrance.
         if(east){
           if(t.k.phases)t.k.phases(()=>ticketFront(t,s,span))
           else ticketFront(t,s,span)
         }else{
           B(x,2.507,-.102,span+.039,5.241,.196,0x787778,2)
           const a=x-side*.362
           for(let j of S){
             const q=a+j*.547
             B(q,1.458,.062,1.074,2.954,.142,iron,1)
             B(q-j*.309,1.25,.189,.069,.696,.133,silver,1)
           }
           card(t,a,3.221,.134,2.483,.388,'ex',black,11,.032)
           prints(t,a+side*2.141,2.377,.197,1.619,2.917,'ad1')
         }
       }
       B(0,5.057,-.228,wPass*2,.426,.635,coal)
       marquee(s)
     })
   }

 }
 function streetGlass(t){
   const {G,B,R,P,trim,sheet,image}=t
   G(46.79,0,-.15,H,()=>{
     P(0,13.714,.075,49.337,16.856,glass,9)
     B(0,7.31,-.083,49.341,3.594,.076,slate,2)
     for(let s of S){
       B(s*18.658,14.847,-.083,11.617,14.496,.092,0x233049,1)
       for(let j=-3;j<=3;j++){
         B(s*18.637+j*1.543,15.654,-.212,1.427,9.124,.082,0xffcb68,4)
         for(let i=0;i<4;i++)
           B(s*18.637+j*1.543,11.636+i*2.443,-.263,1.461,.042,.048,bronze,6)
       }
     }
     B(0,18.572,-.087,24.916,4.811,.072,0x303844,1)
     for(let i=-7;i<=7;i++){
       B(i*1.611,18.573,-.214,1.474,4.454,.096,0xffce84,4)
       for(let j=0;j<2;j++)B(i*1.611,17.567+j*1.979,-.303,1.494,.068,.089,bronze,6)
     }
     for(let j=-11;j<=11;j++)B(j*2.117,15.278,-.335,.091,12.891,.134,iron,1)
     B(0,9.076,-.267,49.171,.553,.222,coal,1)
     B(0,16.011,-.308,49.382,.236,.137,iron,1)
     B(0,21.477,-.267,49.247,.677,.284,coal,1)
     R(-24.228,9.813,-.419,24.228,9.813,-.419,.046,brass,1)
   })
   // Angled glass vestibules facing Broadway, served from both corners.
   for(let s of S){
     G(39.557,0,stairZ*s,H+s*.127,()=>{
       for(let k of S){
         const a=k*2.742
         B(a,2.294,.091,2.218,4.722,.086,glass,9)
         B(k*3.781,2.387,.098,.121,4.799,.294,steel,1)
         B(k*1.618,2.332,.131,.142,4.609,.243,alum,1)
         B(a,1.111,.168,2.189,.113,.114,steel,1)
         B(a,3.246,.177,2.209,.082,.139,alum,1)
         G(1.598*k,0,.21,k*.981,()=>{
           B(k*.746,1.626,0,1.461,3.146,.072,glass,9)
           trim(.747*k,1.628,0,1.513,3.223,silver,1,.053,.108)
           R(1.323*k,.822,.116,1.323*k,1.763,.116,.026,silver,1)
         })
       }
       B(0,3.791,.069,3.198,1.143,.141,glass,9)
       B(0,3.133,.114,3.18,.097,.151,steel,1)
       B(0,4.868,.194,7.776,.974,.627,slate,1)
       image('office',0,4.839,.524,5.914,.566)
       B(0,4.189,1.236,7.766,.093,2.776,glass,9)
       for(let j of [-3.554,-1.934,1.934,3.554]){
         B(j,4.201,1.234,.078,.141,2.846,silver,1)
         R(j,4.274,2.432,j,5.74,.11,.034,steel,1)
       }
     })
   }
 }
 function arcade(t){
   const {B,G,P,R,image,trim,join,plate}=t
   floorplate(t,left,-30.377,right,30.377,street,0x836854,10)
   B(passage,5.144,0,wPass*2+.381,.341,60.811,0x4e3a2e,1)
   for(let s of S){
     join([[left,street,s*30.375],[right,street,s*30.375]],
       [[left,-.014,s*31.441],[right,-.014,s*31.441]],0x6f5c4d,10)
     for(let j of S)B(passage+j*3.892,4.886,s*14.981,.248,.119,30.041,bronze,1)
   }
   G(left,0,0,H,()=>{
     B(0,2.478,-.133,60.774,5.14,.266,0x503d33,3)
     B(0,.401,.037,60.754,.664,.112,iron,1)
     for(let i=-5;i<=5;i++){
       const x=i*5.06
       if(!i)continue
       prints(t,x,2.431,.187,1.673,2.784,'ad'+((i+12)%4))
       if(i%2)for(let s of S)B(x+s*1.231,2.431,.115,.183,2.762,.11,0xffb352,4)
     }
     for(let s of S)for(let [x,key] of [[8.343,'pickup'],[16.82,'tickets'],[24.016,'hall']]){
       B(x*s,1.986,.314,3.117,3.769,.517,bronze,1)
       B(x*s,2.121,.603,2.86,2.465,.143,black,1)
       for(let j of S){
         const a=x*s+.695*j
         image('ad'+(j===1?3:0),a,2.143,.699,1.247,2.209,0,12)
       }
       B(x*s,.973,.713,3.151,.106,.757,0x211810,13)
       card(t,x*s,3.707,.609,3.082,.456,key,black,11,.039)
       P(x*s,2.11,.822,2.779,2.299,glass,9)
     }
     card(t,0,2.499,.216,5.118,1.456,'caption')
     card(t,0,1.404,.224,4.34,.534,'clock')
   })
   G(right,0,0,-H,()=>{
     for(let p of gateZ){
       const w=7.614
       for(let s of S){
         const x=p+s*2.688
         B(x,1.53,-.039,2.149,3.152,.082,glass,9)
         B(x,1.14,.098,2.231,.106,.161,bronze,1)
         B(x,.188,.029,2.162,.217,.162,iron,1)
         B(x,.313,.047,2.164,.035,.161,brass,6)
         B(x,2.941,.064,2.16,.047,.126,brass,6)
         B(x,1.363,.114,2.118,.038,.117,brass,1)
         for(let d of S){
           const u=x+.541*d
           B(u,1.691,.071,.477,.181,.041,black,1)
           image(d===s?'entry':'ex',u,1.695,.101,.413,.119)
           B(u,1.16,.217,.684,.039,.039,brass,6)
           for(let t of S)B(u+t*.299,1.161,.171,.051,.046,.126,brass,1)
         }
         for(let j of [-1,0,1])B(x+j*1.08,1.627,.052,.067,3.207,.172,black,1)
         // Fold back each hinged leaf into the ticket vestibule.
         G(p+1.59*s,0,.014,s*1.476,()=>{
           B(.742*s,1.583,0,1.477,3.022,.054,glass,9)
           trim(.746*s,1.581,0,1.508,3.062,black,1,.067,.128)
           B(.744*s,1.087,.076,1.423,.069,.126,bronze,1)
           R(1.327*s,.797,.127,1.327*s,1.497,.127,.029,brass,1)
         })
       }
       B(p,3.371,.016,w,.584,.243,black,1)
       image(p===0?'marquee':p<0?'pickup':'tickets',p,3.372,.152,p===0?6.794:3.214,.511)
       B(p,3.072,.145,w,.051,.088,brass,6)
       B(p,3.669,.146,w,.049,.087,0x947657,1)
       if(p!==0)for(let side of S)for(let j=0;j<6;j++)B(p+side*(1.795+j*.298),3.362,.143,.247,.371,.031,0xd8a244,4)
       B(p,4.128,-.022,w,.847,.084,glass,9)
       B(p,4.748,.104,w,.619,.281,coal)
     }
     for(let s of S){
       const x=s*18.907
       B(s*14.887,2.472,-.167,5.462,5.184,.289,0x402920,3)
       prints(t,s*14.934,2.354,.128,1.712,2.961,'ad2')
       B(s*24.944,2.458,-.13,10.852,5.195,.252,0x48342b,3)
       B(s*20.047,1.673,-.009,.159,3.355,.18,black,1)
       card(t,x,3.627,.016,3.176,.598,'L')
       prints(t,s*24.016,2.225,.117,2.034,3.137,'ad0')
       prints(t,s*29.117,2.256,.227,1.701,2.989,'ad3')
     }
   })
   for(let z of [-27.756,-20.761,-12.841,-3.948,3.948,12.841,20.761,27.756]){
     const wide=abs(z)<14
     // Long faces of a blackened bronze portal lit from within.
     for(let j of S){
       const x=passage+j*(wPass-.314)
       B(x,2.373,z,.884,4.827,.987,black,1)
       B(x,2.893,z,1.017,3.441,.873,0xf5b349,4)
       B(x,2.913,z,.769,3.465,1.027,0xf5b653,4)
       for(let y of [1.263,1.856,2.583,3.717,4.205])
         B(x,y,z,1.049,.066,1.069,black,1)
       G(x-j*.561,0,z,-j*H,()=>{
         if(wide){
           B(0,2.43,.029,1.103,1.968,.112,black,1)
           image(abs(z)<6?'ad0':j<0?'ad1':'ad3',0,2.434,.101,.975,1.805,0,12)
           trim(0,2.433,.105,1.062,1.906,bronze,6,.047,.046)
         }
       })
     }
     B(passage,4.501,z,8.807,.836,1.163,black,1)
     for(let s of S){
       G(passage,0,z,s>0?0:PI,()=>{
         B(0,4.522,.567,8.56,.629,.083,0xffc573,4)
         for(let j=-5;j<=5;j++)B(j*.789,4.522,.616,.059,.647,.046,black)
         if(abs(z)>25){
           B(0,4.493,.64,6.576,.673,.061,black)
           image('marquee',0,4.507,.681,6.021,.471)
         }
       })
     }
     B(passage,4.028,z,7.293,.121,1.091,iron,20)
   }
   for(let s of S)for(let j of S){
     const x=passage+j*3.56
     for(let i=0;i<24;i++){
       const z=s*(.539+i*1.246)
       if([3.948,12.841,20.761,27.756].some(a=>abs(abs(z)-a)<.738))continue
       can(t,x,4.889,z,.106)
     }
   }
   for(let z of [-23.931,-16.223,-8.271,0,8.271,16.223,23.931]){
     B(passage,4.994,z,6.974,.061,2.266,0x55412e,20)
     for(let s of S)B(passage,4.938,z+s*1.294,6.938,.116,.074,bronze,1)
   }
   for(let s of S)G(passage,0,s*21.627,s>0?PI:0,()=>{
     card(t,0,3.702,.116,3.41,.443,s>0?'44':'45',black,11,.022)
     for(let j of S)B(j*1.458,3.993,.163,.034,.316,.042,bronze,1)
   })
 }
 function tickets(t){
   const {B,G,P,R,plate,join,sheet,edge,image}=t
   floorplate(t,right,-12.737,19.141,12.737,street,0xd33625,5)
   B(16.064,5.261,0,6.54,.381,25.576,0xeee2c5,13)
   for(let s of S){
     B(16.021,2.516,s*12.812,6.157,5.242,.15,cream,13)
     B(19.187,2.588,s*8.065,.171,5.21,9.494,0xcfb996,3)
     G(18.983,0,s*7.981,-H,()=>{
       const id=s>0?'tickets':'pickup'
       B(0,.491,.965,5.779,1.139,.458,brown,16)
       B(0,1.069,.962,5.937,.112,.817,0x321a16,13)
       B(0,.245,1.208,5.748,.169,.064,bronze,6)
       B(0,2.103,.953,5.674,2.063,.059,glass,9)
       for(let j=-1;j<=1;j++){
         const a=j*1.869
         B(a-.793,2.115,.957,.06,2.174,.116,bronze,6)
         B(a,.957,1.334,.744,.041,.18,brass,1)
         // Split brass casing, teller screen, PIN pad and pass-through.
         B(a-.438,1.352,.551,.365,.259,.068,black,1,.164)
         B(a-.429,1.365,.589,.31,.208,.019,navy,2,.164)
         B(a-.447,1.191,.546,.069,.156,.064,steel,1)
         B(a-.427,1.144,.538,.284,.039,.162,ink)
         B(a-.433,1.161,1.151,.18,.071,.222,black,1)
         B(a-.432,1.196,1.146,.113,.021,.121,0x97cac5,7)
         B(a,1.175,1.023,.421,.098,.247,iron,1)
         B(a,1.202,1.149,.321,.031,.038,brass,6)
         B(a+.441,1.59,.977,.235,.189,.096,bronze,1)
         for(let k=-2;k<=2;k++)B(a+.441,1.591+.023*k,1.032,.174,.008,.016,black)
         for(let n=0;n<3;n++)B(a+.456,1.144+.024*n,1.21,.188,.023,.16,n%2?warm:cream,3,.046*n)
         B(a,.628,1.211,1.616,.756,.065,mahogany,16)
         t.trim(a,.628,1.249,1.578,.723,brass,6,.027,.034)
         image(id,a,2.739,.984,.597,.144)
         B(a,2.726,.896,.682,.232,.046,black,1)
         B(a,2.292,-.078,1.817,2.013,.101,0x56281e,16)
         image(j?'ad0':'ad2',a,2.251,-.014,.973,1.607,0,38)
         if(t.k.eco)continue
         for(let q of S)B(a+.622*q,2.296,.028,.051,2.046,.131,bronze,6)
       }
       B(0,1.053,1.294,5.979,.054,.068,brass,6)
       B(0,2.927,1.006,5.804,.051,.083,brass,1)
       card(t,0,3.298,.914,5.716,.544,id)
       B(0,3.737,.56,6.182,.289,1.853,cream,13)
       for(let j=-2;j<=2;j++)can(t,j*1.061,3.554,.988)
       t.k.night?.panel(0,2.138,1.014,5.692,2.149,0xffba6a)
     })
     G(16.053,0,s*12.656,s>0?PI:0,()=>{
       for(let j=-1;j<=1;j++)prints(t,j*1.732,2.154,.011,1.535,2.72,'ad'+(j+1))
     })
     G(16.964,0,s*18.886,0,()=>{
       floorplate(t,-4.028,-2.143,4.073,2.139,street,0xa3372e,5)
       B(0,4.159,0,8.069,.254,4.427,marble,3)
       B(4.013,2.018,0,.113,4.22,4.33,stone,3)
       for(let side of S)B(0,2.011,side*2.141,8.135,4.216,.105,stone,3)
       for(let j=-2;j<=2;j++)can(t,j*1.455,3.992,0)
     })
     car(t,carX,street,carZ,1,s)
   }
   for(let j=-4;j<=4;j++)for(let i=0;i<3;i++)can(t,14.146+1.828*i,5.002,j*2.61)
   // Grand stair soffit. The sloping bottom of each wall clears the
   // upper office corridor underneath the final two steps.
   const roof=4.712,span=mainB-mainA,half=flights[0].w*.5+.053
   join([[mainA,roof,-half],[mainA,roof,half]],[[mainB,foyer+roof,-half],[mainB,foyer+roof,half]],cream,3)
   for(let s of S){
     const h=half*s
     join([[mainA,-.053,h],[mainB,foyer-.366,h]],[[mainA,roof,h],[mainB,foyer+roof,h]],0xa6957b,3)
     for(let i=0;i<7;i++){
       const x=mainA+span*(i+.5)/7,y=flights[0].grade(x-mainA)
       G(x,y,h-s*.117,s>0?PI:0,()=>{
         prints(t,0,2.429,0,1.758,2.963,'ad'+[0,2,1,3,2,1,0][i])
         B(.991*s,2.365,.07,.142,3.212,.121,0xffc264,4)
         for(let z=0;z<9;z++)B(.988*s,1.026+z*.332,.137,.168,.039,.052,bronze,6)
       })
       can(t,x,y+4.533,2.204*s,.119)
     }
   }
   B(mainA,4.971,0,.279,.605,6.831,0xc8ac8a,3)
   G(18.912,0,0,-H,()=>card(t,0,4.882,0,3.922,.413,'hall',black,11,.029))
 }
 function offices(t){
   const {G,B,R,join,profile,plate,trim,image,P}=t
   floorplate(t,33.258,-17.087,46.639,17.087,office,0xa9a5a0,14)
   // A shallow dropped soffit under the landing of the theatre stair.
   B(40.969,8.441,0,11.342,.217,34.187,0xeae7df,13)
   B(34.251,7.195,0,2.142,.151,7.298,0xeae7df,13)
   B(33.217,5.971,0,.131,2.543,7.266,0xe9dfcb,3)
   B(35.353,7.807,0,.127,1.348,7.341,steel,1)
   for(let s of S){
     B(34.296,8.432,s*10.313,2.101,.214,13.463,0xeae7df,13)
     B(33.217,6.579,s*10.366,.131,3.786,13.531,0xe9dfcb,3)
     B(34.276,7.807,s*3.614,2.199,1.348,.142,steel,1)
   }
   for(let s of S){
     G(0,0,stairZ*s,0,()=>{
       const half=3.191
       B(37.565,street-.096,0,3.653,.19,6.593,steel,14)
       // The survey places both corner approaches on the lower street
       // surface. Taper the stone threshold continuously to that grade.
       join([[39.391,street+.001,-half],[39.391,street+.001,half]],
         [[42.062,-.186,-2.868],[42.062,-.186,2.868]],slate,14)
       for(let s of S)join([[39.392,-.216,half*s],[42.063,-.223,2.868*s]],
         [[39.392,street,half*s],[42.063,-.186,2.868*s]],steel,2)
       for(let j of S){
         B(32.172,3.951,j*half,10.169,7.983,.082,j===s?0xe1e0df:0xc3c2c2,j===s?15:3)
         B(37.773,2.228,j*half,2.771,4.649,.104,silver,1)
         P(37.797,2.437,j*(half-.118),2.612,4.118,0xe9e7e5,15,j>0?PI:0)
         for(let i=0;i<8;i++)B(32.191,1.028+i*.73,j*(half-.063),10.247,.018,.076,alum,1)
         B(29.833,7.994,j*half,5.466,.163,.121,0xd0cfcf,1)
       }
       const r=-atan2(office-street,entryA-entryB)
       const span=hypot(office-street,entryA-entryB)
       B(31.679,5.877,0,span+.157,.191,6.72,0xd7d4d2,3,0,0,r)
       for(let i=0;i<12;i++){
         const x=entryA-(i+.451)*(entryA-entryB)/12
         const y=3.307+(office-street)*(i+.451)/12
         B(x,y,0,.182,.127,5.677,0x25252e,1,0,0,r)
         for(let j of [-2.591,-2.226,-.296,.121,2.144,2.557])
           B(x+.012,y-.064,j,.108,.086,.273,white,8,0,0,r)
       }
       B(37.807,3.516,0,3.946,.135,6.396,0xded9d7,13)
       for(let x of [36.708,37.914,39.067]){
         B(x,3.395,0,.163,.097,5.657,coal)
         for(let z of [-2.022,-1.658,1.658,2.022])B(x,3.346,z,.128,.057,.291,paper,8)
       }
       floorplate(t,22.383,-3.458,entryB,3.458,office,0xb2afad,14)
       B(22.337,6.574,0,.191,3.651,8.134,0xd3cebd,3)
       G(22.497,office,0,H,()=>{
         B(0,1.801,0,6.808,3.714,.081,0xbdbebd,15)
         card(t,0,2.219,.128,4.74,.802,'office',slate,11,.019,silver)
         B(0,1.326,.149,3.672,.047,.091,steel,1)
       })
       B(24.816,8.326,0,5.087,.24,6.958,0xdedbdb,13)
     })
     floorplate(t,22.383,s>0?17.087:-23.01,39.571,s>0?23.01:-17.087,office,0xadacac,14)
     floorplate(t,39.571,s>0?17.087:-22.604,46.639,s>0?22.604:-17.087,office,0xb2aea9,14)
     B(34.462,8.38,s*19.876,24.199,.245,5.716,0xe7e4e1,3)
     B(22.338,6.601,s*20.247,.184,3.627,6.627,0xbfbdb5,15)
     B(27.837,6.503,s*17.044,10.922,3.692,.151,0xdad3ca,13)
     B(43.115,6.582,s*22.582,7.049,3.665,.081,0xc8c9c6,15)
     B(33.111,6.536,s*23.102,11.728,3.799,.163,0xbdbbb6,15)
     B(23.154,6.515,s*23.06,1.659,3.743,.101,0xc9c5c6,15)
     G(29.486,office,s*21.869,0,()=>{
       B(0,.325,0,2.839,.649,1.008,0x434141,16)
       B(0,.692,0,2.963,.092,1.173,0xe3d7c4,13)
       for(let j=-3;j<=3;j++){
         const x=j*.337
         profile(x,.732,0,.097,.223,.097,silver,1,7,1)
         for(let i=-2;i<=2;i++)R(x,.846,0,x+.051*i,1.091+.117*cos(j+i),.034*j,.014,0x3a651e,0,4)
       }
     })
     // The renovated office entry has two banks of dark, flush lift
     // doors framed in white glass with recessed downlights.
     G(33.284,office,s*10.366,H,()=>{
       for(let j=-2;j<=2;j++){
         const a=2.622*j
         B(a,1.754,.022,2.597,3.52,.107,0xc9c3bc,15)
         B(a,1.351,.093,1.973,2.718,.123,steel,1)
         for(let s of S){
           B(a+s*.418,1.247,.184,.821,2.472,.068,0x6c7378,1)
           B(a+s*1.106,1.135,.166,.116,.379,.057,iron,1)
           B(a+s*1.106,1.144,.201,.058,.052,.019,paper,8)
         }
         B(a,2.937,.161,.614,.134,.048,coal)
         B(a,2.942,.197,.103,.059,.031,lime,7)
       }
     })
     G(45.069,office,14.111*s,-H,()=>{
       for(let j=-1;j<=1;j++){
          B(j*2.285,.271,0,2.052,.523,1.142,0x857973,16)
          B(j*2.285,.597,.413,1.984,.376,.366,0x6e6159,17)
          B(j*2.285,.501,-.152,1.96,.198,.742,0xb5aba2,17)
       }
     })
   }
   for(let i=-8;i<=8;i++){
      const z=i*2.426
      B(38.983,8.232,z,9.881,.092,.122,0x27252a)
      for(let j of [-3.896,-3.576,-.338,0,.338,3.576,3.896])B(38.983+j,8.191,z,.214,.037,.072,white,8)
   }
   G(38.729,office,0,H,()=>{
      B(0,.588,.912,7.081,1.182,.752,0x686466,2)
      B(0,1.153,.963,7.183,.141,.891,paper,13)
      B(0,.133,1.269,6.961,.086,.123,warm,7)
      for(let s of S){
        B(3.351*s,.541,-.431,.412,1.081,2.247,0xbebbbc,13)
        const a=s*1.594
        B(a,1.39,.713,.661,.402,.082,coal,1)
        B(a,1.362,.765,.587,.303,.039,steel)
        B(a,1.236,.698,.11,.354,.054,iron)
      }
      image('desk',0,.677,1.321,4.117,.317)
      B(0,3.027,.269,6.728,.151,.947,black,1)
      B(0,2.914,.269,6.531,.071,.71,paper,8)
      for(let s of S)B(s*3.114,3.256,.268,.032,.586,.041,iron,1)
   })
   G(33.334,office,0,H,()=>{
     B(0,1.124,.082,5.362,2.273,.115,0x494752,1)
     image('numeral',0,1.449,.164,2.394,.822)
     image('skylobby',0,.651,.191,3.286,.357)
   })
 }
 const wallPath=(a,b,n=18)=>Array.from({length:n+1},(_,i)=>{
   const z=a+(b-a)*i/n;return [frontWall(z),z]
 })
 const raised=(q,y,off=0)=>q.map(([x,z])=>[x+off,y,z])
 function gilding(t,w,h,n,seed=0){
   const {B,mesh}=t,W=w/n
   for(let j=0;j<n;j++){
     let x=(j-(n-1)*.5)*W,width=W*.852
     const m=(j+seed)%5===0?4:(j+seed)%3===0?2:3
     const H=h/m
     B(x,0,0,width+.036,h,.151,0x8b642d,1)
     for(let i=0;i<m;i++){
       const y=H*(i-(m-1)*.5),v=H*.484,u=width*.488
       const dx=.326*u*sin(i*4.13+j*3.2),dy=.21*v*cos(i*2.33+j*4.78)
       const P=[[x-u,y-v,.091],[x+u,y-v,.091],[x+u,y+v,.091],[x-u,y+v,.091],[x+dx,y+dy,.071+.309*u]]
       // Fold each gilded plaque into four facets, with bright and
       // shaded faces even when viewed from an oblique aisle seat.
       for(let a=0;a<4;a++){
          mesh([...P[a],...P[(a+1)%4],...P[4]],[0,1,2],colorSteps[(a+(i+j)%3)%4],6)
       }
     }
   }
 }
 function foyerShell(t){
   const {B,G,R,P,image,join,plate,sheet,trim}=t
   const stair=3.398,finish=17.189
   const front=[...wallPath(-finish,-stair),[mainB,-stair],[mainB,stair],...wallPath(stair,finish)]
   const ring=[...front,[17.594,finish],[17.594,22.537],[39.837,22.537],
     [46.691,24.36],[46.702,-24.782],[39.828,-22.538],[17.594,-22.538],[17.594,-finish]]
   plate(ring,foyer,0xb42428,5)
   plate(ring,foyer-.082,0xd8d3c8,13)
   const bound=(x,z,X,Z,y,Y,c=cream,f=3)=>sheet([x,z],[X,Z],y,Y,c,f)
   for(let side of S){
     bound(17.592,side*finish,17.592,side*22.553,foyer-.21,dress,0x9a3a29)
     bound(17.581,side*finish,frontWall(finish),side*finish,foyer-.172,dress,0xd8c3a3)
     bound(17.581,side*22.48,39.823,side*22.48,foyer-.163,21.696,0xb3a98f)
     bound(39.822,side*22.48,46.721,side*24.174,foyer-.027,21.693,0x68261b)
     const q=wallPath(side*stair,side*finish)
     join(raised(q,foyer-.061),raised(q,dress+.121),0xe6d9bf,13)
     join(raised(q,foyer+.031,.043),raised(q,foyer+.287,.043),bronze,1)
     join(raised(q,dress-.507,.088),raised(q,dress-.232,.088),0x804626,6)
     join(raised(q,dress-.229,.109),raised(q,dress+.147,.109),0xede4d4,3)
     bound(frontWall(stair),side*stair,mainB+.083,side*stair,foyer-.539,13.716,0xdebf86)
     // Curved wood handrails at the shoulders of the grand stair.
     R(frontWall(stair),foyer+.943,side*stair,mainB+.114,foyer+.943,side*stair,.056,brass,1)
     for(let x of [frontWall(stair),mainB])R(x,foyer,side*stair,x,foyer+.947,side*stair,.036,brass,1)
     car(t,carX,foyer,carZ,3,side)
     for(let j=0;j<3;j++){
       let x=22.491+j*2.64
       G(x,0,side*22.29,side>0?PI:0,()=>prints(t,0,foyer+2.116,0,1.753,2.876,'ad'+j))
       can(t,x,dress-.319,side*20,.166)
     }
     G(29.562,0,side*18.359,-H,()=>{
       card(t,0,foyer+3.348,.045,3.214,.463,'L')
       B(0,foyer+3.848,.053,.041,.656,.043,bronze,1)
     })
     G(31.918,foyer,side*19.804,side>0?PI:0,()=>{
       B(0,.49,0,4.714,.909,1.253,brown,16)
       B(0,1.03,0,4.953,.16,1.391,cream,13)
       B(0,1.89,0,4.488,1.618,1.124,glass,9)
       for(let j of S)B(j*2.221,1.92,0,.083,1.711,1.158,gold,1)
       B(0,2.802,0,4.638,.152,1.268,black,1)
       image('merch',0,2.782,.647,3.843,.184)
       for(let j=-3;j<=3;j++){
         let x=j*.558
         B(x,1.149,.126,.491,.092,.741,iron,1)
         image('ad'+((j+4)%4),x,1.587,.34,.477,.819,0,38)
       }
     })
     for(let j=0;j<5;j++)can(t,36.449,dress-.31,side*(17.472+j*.899),.164)
     G(38.121,0,side*22.313,side>0?PI:0,()=>{
       B(0,15.412,-.127,13.218,13.168,.216,0x953a27,3)
       B(0,18.608,.014,11.483,.041,.107,brass,1)
       G(0,16.172,.132,0,()=>gilding(t,5.717,3.951,10,2))
       B(0,19.763,.114,8.712,.337,.194,gold,6)
       card(t,0,dress+1.458,.167,3.425,.683,'orchestra',brown)
     })
   }
   // The theater stair projects beyond the face of the gallery, so its
   // rising ceiling is enclosed below the curved gilded wall.
   const center=wallPath(-stair,stair,8)
   join(raised(center,12.467),raised(center,balcony+.038),0xf1ecdb,3)
   B(34.749,13.523,0,.203,.341,stair*2.041,bronze,6)
   B(34.839,13.139,0,.108,.579,stair*2,0xe2d1be,13)
   G(34.924,foyer,0,H,()=>card(t,0,4.332,.046,4.319,.516,'ex',black,11,.044))
   plate([...center,[34.791,stair],[34.791,-stair]],13.629,0xeddabc,13)
   for(let x of [34.783]){
     for(let s of S)B(x,11.158,s*3.374,.211,4.741,.176,brass,1)
   }
   // Glazing at the theater front reaches well above the grand foyer.
   // The upper glass, not an opaque scenic backdrop, faces Times Square.
   const ceiling=[[28.726,-22.536],[39.848,-22.536],[46.748,-24.748],[46.748,24.369],[39.816,22.529],[28.716,22.529]]
   plate(ceiling,21.696,0xe3d5bf,3)
   for(let x of [43.104,41.454,39.804,38.154,36.504,34.854,33.204,31.554,29.904]){
      let n=26
      for(let i=0;i<n;i++){
         const z=(i-(n-1)*.5)*1.699
         const pos=x-.009*orbit(z)*32
         if(pos<29.457||pos<frontWall(z)-2.187)continue
         can(t,pos,21.59,z,.318)
      }
   }
   for(let z of tableZ){
     const x=45.282
     profileSide(t,x,foyer,z)
   }
 }
 function profileSide(t,x,y,z){
   t.profile(x,y+.001,z,.296,.037,.296,0x383335,1,12,1)
   t.R(x,y+.031,z,x,y+1.031,z,.056,steel,1)
   t.profile(x,y+1.029,z,.462,.043,.462,0x332f30,13,16,4)
   t.profile(x+.118,y+1.074,z-.14,.059,.116,.059,glass,9,7,4)
   t.profile(x+.116,y+1.089,z-.14,.051,.063,.051,0xb8531d,1,7,4)
   t.B(x-.114,y+1.079,z+.099,.223,.017,.332,bronze,1,.236)
   t.image('ad0',x-.114,y+1.088,z+.099,.203,.313,.236,38,-H)
 }
 function galleryGold(t){
   const {G,B,R,join,plate}=t
   const q=wallPath(-11.967,11.967,32)
   for(let s of S){
     let wall=wallPath(s*3.396,s*11.911)
     join(raised(wall,dress+.083),raised(wall,balcony+.138),0xf3e6d1,3)
   }
   join(raised(q,balcony-.176,.093),raised(q,balcony+.227,.093),0xe9dfca,13)
   join(raised(q,balcony+.183,.125),raised(q,balcony+.257,.125),brass,1)
   join(raised(q,balcony+.254),raised(q,balcony+1.189),glass,9)
   t.pipe(raised(q,balcony+1.214),.057,brass,1,6)
   for(let i=0;i<q.length;i+=2){
     const [x,z]=q[i]
     R(x,balcony+.18,z,x,balcony+1.196,z,.021,brass,1)
   }
   for(let i=-6;i<=6;i++){
     let z=i*1.653
     const w=1.491+.093*abs(i)/6
     G(frontWall(z)+.116,15.995,z,H-Math.atan(.0272*z),()=>{
        const h=2.812+(i%2===0?.192:-.073)
        gilding(t,w,h,i%3?3:4,i+6)
        for(let j=0;j<3;j++){
          const u=(j-1)*w*.301
          B(u,h*.536+.224,.017,w*.257,.246,.149,gold,6)
          B(u,h*.536+.469,.019,w*.253,.136,.134,0xc88937,6)
          B(u,-h*.548-.071,.024,w*.253,.113,.132,brass,6)
        }
     })
   }
 }
 function refreshments(t){
   const {B,G,R,profile,image}=t
   for(let side of S)for(let n=0;n<3;n++){
     const z=(5.735+n*1.692)*side,x=frontWall(z)
     G(x,foyer,z,H-Math.atan(.0272*z),()=>{
       B(0,.623,1.546,1.758,1.233,.582,0xe0d0b7,13)
       B(0,.147,1.826,1.774,.166,.095,brass,6)
       B(0,1.278,1.541,1.814,.117,.712,0x251b1c,32)
       B(0,1.127,1.859,1.762,.053,.036,warm,7)
       B(0,1.753,.043,1.688,3.412,.077,0x382018,16)
       B(0,1.912,.118,1.594,1.516,.073,0xe4893d,4)
       for(let i of [0,1]){
         const y=1.178+.674*i
         B(0,y,.183,1.673,.054,.362,brass,1)
         for(let j=-4;j<=4;j++){
           const x=.172*j,z=.228,h=.371+.034*cos(i+j)
           profile(x,y+.041,z,.064,h,.064,[0x491907,0x37512b,0x153b23,0x562015][(i+j+n+8)%4],1,6,2)
           B(x,y+.177,z+.059,.079,.124,.01,0xffefbe)
         }
       }
       B(0,3.466,.843,1.807,.318,2.086,0xd5bf98,13)
       can(t,0,3.209,1.261,.147)
       if(n===1)card(t,0,2.971,.156,1.533,.427,'bar')
       if(n!==1){
         B(.331,1.454,1.429,.481,.283,.098,coal,1,0,-.26)
         B(.337,1.462,1.493,.427,.226,.034,0x5e7e88,1,0,-.26)
       }
     })
   }
 }
 function guardrail(t,path,y,solid=true){
   const {B,R,join,pipe}=t
   join(raised(path,y-.054),raised(path,y+.236),bronze,1)
   join(raised(path,y+.259),raised(path,y+1.046),solid?0xd0c0ab:glass,solid?3:9)
   pipe(raised(path,y+1.094),.056,brass,1)
   for(let [x,z] of path)R(x,y+.097,z,x,y+1.105,z,.041,brass,1)
 }
 function levels(t){
   const {G,B,P,R,image,plate,trim,sheet,join}=t
   const mainWing=[ [wall,-22.391],[39.536,-22.391],[39.536,-sideB],[34.349,-sideB],
     [34.349,-11.042],[23.291,-11.042],[23.291,11.042],[34.349,11.042],
     [34.349,sideB],[39.536,sideB],[39.536,22.391],[wall,22.391]]
   const bridge=[ [wall,-22.391],[riseB,-22.391],[riseB,-11.351], ...wallPath(-11.351,11.351,24),
     [riseB,11.351],[riseB,22.391],[wall,22.391] ]
   for(let [ring,y] of [[mainWing,dress],[bridge,balcony]]){
     plate(ring,y,0xb92421,5)
     plate(ring,y-.23,0xceb99e,13)
     join(raised([...ring,ring[0]],y-.23),raised([...ring,ring[0]],y-.012),0x593933,16)
   }
   // Continuous curved upper gallery opening onto the grand foyer.
   plate(rect(wall,-22.417,28.707,22.417),21.696,0xd3bfab,3)
   B(23.236,15.762,0,.162,5.312,22.131,0xd7c7b0,3)
   B(19.238,21.37,0,5.739,.144,42.718,0xd8c7ad,13)
   for(let side of S){
     const a=side>0?PI:0
     B(16.363,15.194,side*19.726,.137,12.83,5.461,0x825341,3)
     for(let y of [dress,balcony]){
       car(t,carX,y,carZ,y===dress?4:5,side)
       G(19.425,y,side*17.094,a,()=>{
         B(0,1.749,0,2.724,3.582,.166,brown,16)
         prints(t,0,1.796,.098,1.184,2.118,'ad'+(y===dress?0:1))
       })
       G(16.443,y,side*13.438,H,()=>{
         for(let j=-1;j<=1;j++)prints(t,j*1.478,1.671,.122,1.151,1.927,'ad'+(j+1))
       })
     }
     for(let z of [17.051,11.341]){
       const walk=z>15
       const x=walk?23.616:23.552,X=walk?32.448:31.086
       B((x+X)*.5,15.629,z*side,X-x,4.966,.126,walk?0x8c4135:0xddceb0,3)
       B((x+X)*.5,13.51,z*side,X-x,.393,.171,bronze,1)
       if(!walk)guardrail(t,[[x,side*z],[(x+X)*.5,side*z],[X,side*z]],balcony,false)
       else{
         B((x+X)*.5,17.963,z*side,X-x,.127,.244,bronze,1)
         G((x+X)*.5,15.631,side*(z+.157),side>0?0:PI,()=>gilding(t,4.961,2.96,8,2))
       }
     }
     guardrail(t,[[34.314,11.156*side],[34.314,13.615*side],[34.314,16.421*side]],dress,false)
     {
       const x=23.436,X=39.42,z=22.409
          B((x+X)*.5,21.134,side*z,X-x,.169,.166,bronze,1)
          B((x+X)*.5,19.912,side*z,X-x,.112,.239,brass,6)
     }
     guardrail(t,[[23.483,side*17.038],[23.483,side*19.524],[23.483,side*22.35]],balcony,false)
     G(32.716,dress,landing*side,H,()=>{
       card(t,0,3.966,0,3.32,.469,'mezz',black,11,.032)
       for(let j of S)B(j*1.384,6.293,0,.031,4.226,.036,bronze,1)
     })
     G(23.651,0,side*22.312,a,()=>{
       B(0,16.372,0,7.226,6.071,.126,0xd5c0a7,3)
       G(0,15.701,.116,0,()=>gilding(t,4.879,3.434,9,3))
       B(0,17.627,.198,5.944,.196,.126,bronze,1)
     })
     for(let i=0;i<5;i++){
       let x=18.314+i*3.071
       for(let j=0;j<2;j++)can(t,x,21.181,side*(18.987+j*1.814),.239)
       if(i<2)can(t,x,17.994,side*19.396,.181)
       else if(i>2)B(x,21.467,side*19.862,.169,.581,3.928,bronze,1)
     }
   }
   for(let i=-6;i<=6;i++){
     for(let x of [17.865,20.634]){
       const z=i*2.386
       can(t,x,21.217,z,.192)
       can(t,x,17.989,z,.157)
     }
   }
   G(20.616,dress,0,-H,()=>{
     B(0,.558,0,7.492,1.116,.651,0x56271e,16)
     B(0,1.134,.027,7.627,.118,.849,0x342b2a,32)
     B(0,.179,.367,7.478,.267,.09,brass,1)
     B(0,3.629,-.763,7.946,.282,2.274,cream,13)
     for(let i=-3;i<=3;i++)can(t,i*1.061,3.433,-.242,.144)
     card(t,0,2.717,-2.373,5.163,.827,'check')
     R(-3.552,1.841,-1.956,3.551,1.841,-1.956,.026,brass,1)
     for(let j=-16;j<=16;j++){
        const z=-1.943+.049*cos(j*.681),h=1.121+.112*cos(j*.996)
        B(.196*j,1.503-h*.5,z,.132,h,.562,[iron,navy,walnut,coal][(j+16)%4],34,.12*sin(j))
        B(.196*j,1.582,z,.141,.193,.417,bronze,1)
        R(.196*j,1.632,z,.196*j,1.862,z,.016,bronze,1,4)
     }
   })
   // Open portals at the rear of both seating bowls.
   B(wall,15.229,0,.167,12.93,15.347,0x76533c,16)
   for(let s of S){
     B(wall,15.242,s*13.945,.177,12.948,6.567,0x78543b,16)
     B(wall,11.011,s*doors,.187,4.366,3.042,0x76533b,16)
     B(wall,17.101,s*doors,.195,2.393,3.056,0x683d2f,16)
     B(wall,21.494,s*doors,.197,.668,3.057,0x6e4832,16)
     for(let y of [dress,balcony]){
       G(wall,y,s*doors,H,()=>{
         for(let v of S){
           B(v*1.492,1.492,0,.182,3.006,.632,0x261819,16)
           B(v*1.492,1.441,.339,.081,2.862,.057,brass,6)
           B(v*1.487,1.472,-.339,.028,2.81,.051,brass,6)
         }
         B(0,2.835,0,2.902,.214,.521,0x291813,16)
         card(t,0,3.024,.319,3.918,.408,y===dress?'orchestra':'mezz',coal,11,.028)
         G(0,0,-.382,PI,()=>card(t,0,2.936,.083,1.241,.28,'ex',0x9b221c,11,.015,black))
       })
     }
   }
   for(let j of [-2,-1,0,1,2])G(wall+.287,balcony,j*2.52,H,()=>{
     if(j)prints(t,0,1.682,.074,1.233,2.068,'ad'+(abs(j)-1))
     else card(t,0,1.864,.073,2.813,.848,'caption')
   })
 }
 // One upholstered seat mesh per tier. Native instances carry the rake
 // and row angle, including a shell, cushion, arms and gilded end cap.
 function copies(t,id,items,shape){
   if(!items.length)return
   const {k,T}=t,verts=[],colors=[],uv=[],idx=[],c=new T.Color()
   function vertex(x,y,z,col,type){
     c.set(col);verts.push(x,y,z);colors.push(c.r,c.g,c.b);uv.push(type+.176,.45)
     return verts.length/3-1
   }
   function fan(r,flip){
     for(let i=1;i<r.length-1;i++)idx.push(r[0],r[flip?i+1:i],r[flip?i:i+1])
   }
   function link(a,b){
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       idx.push(a[i],b[i],b[j],b[j],a[j],a[i])
     }
   }
   function box(x,y,z,w,h,d,col,type,dx=0,dz=0){
     const a=[],b=[]
     for(let [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]])for(let i of S){
       let j=vertex(x+.5*(u*w+i*dx),y+.5*i*h,z+.5*(v*d+i*dz),col,type)
       ;(i<0?a:b).push(j)
     }
     link(a,b);fan(a,false);fan(b,true)
   }
   function cylinder(x,y,z,r,h,col,type,n=8){
     const a=[],b=[]
     for(let i=0;i<n;i++){
       const u=x+r*cos(TAU*i/n),v=z+r*sin(TAU*i/n)
       a.push(vertex(u,y,v,col,type));b.push(vertex(u,y+h,v,col,type))
     }
     link(a,b);fan(a,false);fan(b,true)
   }
   shape(box,cylinder,vertex,link,fan)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   const batch=new T.InstancedMesh(g,t.opaque,items.length),m=new T.Matrix4()
   batch.name='Minskoff • '+id
   batch.matrix.copy(k.frame());batch.matrixAutoUpdate=false
   for(let i=0;i<items.length;i++){
     const [x,z,a,v=1,y=0]=items[i]
     batch.setMatrixAt(i,m.makeRotationY(a).setPosition(x,y,z))
     batch.setColorAt(i,c.setRGB(v,.998*v,1.013*v))
   }
   batch.instanceColor.needsUpdate=batch.instanceMatrix.needsUpdate=true
   batch.computeBoundingSphere()
   g.addEventListener('dispose',()=>batch.dispose())
   k.parent.add(batch)
 }
 function theatreSeats(t){
   function pattern(box,cylinder,vertex,link,fan){
     const leg=0x21171a,rim=0x49191a,face=0xbb242b,back=0x712027
     box(0,.194,-.041,.216,.397,.213,leg,0)
     box(0,.349,.018,.442,.124,.401,leg,1)
     box(0,.426,.031,.455,.093,.403,face,17,0,.037)
     box(.248,.488,-.009,.045,.274,.333,leg,1)
     box(.247,.642,.026,.051,.049,.386,0x5a291b,16)
     const shape=[[-.229,.338],[-.241,.926],[-.209,.998],[-.131,1.028],
       [.131,1.028],[.209,.998],[.241,.926],[.229,.338]]
     let prev
     for(let [z,r,c]of [[-.258,.944,rim],[-.228,1,back],[-.161,.936,face],[-.133,.871,face]]){
        const q=shape.map(([x,y])=>vertex(x*r,.717+(y-.717)*r,z-.087*(y-.478)+x*x*.947,c,17))
        if(prev)link(prev,q);else fan(q,false)
        prev=q
     }
     fan(prev,true)
     // End-grain brass studs hold the row tags behind each cushion.
     box(0,.861,-.296,.078,.052,.019,0xcda368,1)
   }
   copies(t,'orchestra • 1066 seats',stalls,pattern)
   copies(t,'mezzanine • 501 seats',circle,pattern)
   copies(t,'side galleries • 54 seats',boxes,pattern)
 }
 const bowlEdge=(x,a=-16.911,b=16.911,n=24)=>Array.from({length:n+1},(_,i)=>{
   const z=a+(b-a)*i/n;return [x-orbit(z),z]
 })
 function houseFloor(t,upper){
   const {G,B,R,P,plate,sheet,join,pipe}=t
   const rows=upper?upperDefs:rowDefs,n=rows.length,dx=upper?topRun:riser
   const step=upper?pitchB:pitchO,h=upper?balcony:dress
   const front=bowlEdge(rowpoint(0,upper)-dx*.55)
   for(let i=0;i<n;i++){
     const q=rows[i],x0=q.x-dx*.55,x1=x0+dx,y=q.y
     const a=bowlEdge(x0),b=bowlEdge(x1)
     join(raised(a,y),raised(b,y),0x9b201b,5)
     join(raised(b,y-.017),raised(b,y+step),0x70231f,5)
     // Amber tread lights mark both rows and the steeper outer stair.
     for(let s of S){
       const z=s*(upper?14.412:q.w)
       const u=x1-orbit(z)
       if(upper){
          B(u-.218,y+.082,z,.438,.158,1.353,0x83221b,5,-Math.atan(.0182*z))
          B(u-.412,y+.166,z,.051,.022,1.316,brass,1,-Math.atan(.0182*z))
       }
       B(u-.129,y+.054,z+s*(upper?.816:.59),.231,.127,.108,0x2e171b)
       B(u-.128,y+.117,z+s*(upper?.819:.589),.143,.023,.077,0xff9e46,7)
     }
   }
   if(!upper){
     plate([...front,[-15.923,16.922],[-15.923,-16.922]],firstDress,0x8f221e,5)
     for(let j=-8;j<=8;j++){
       const z=j*1.384
       B(-15.781,9.13,z,.131,.588,1.382,brown,16)
       B(-15.699,9.431,z,.164,.064,1.378,brass,1)
       if(!(j%2)){
         R(-15.601,firstDress,z,-15.601,9.855,z,.034,bronze,1)
         B(-15.602,9.756,z,.066,.083,.111,0xff9033,7)
       }
     }
     R(-15.594,9.83,-11.091,-15.594,9.83,11.091,.031,brass,1)
   }
   const end=rowpoint(n,upper)-dx*.55
   const rear=bowlEdge(end)
   plate([...rear,[wall+.029,16.911],[wall+.029,-16.911]],h,0x83211d,5)
   if(upper){
     const lo=firstBal-.372
     join(raised(front,lo),raised(front,firstBal+.848),0x744438,16)
     join(raised(front,lo+.063,-.016),raised(front,firstBal+.614,-.016),0xbd6551,18)
     for(let y of [lo+.047,firstBal+.638,firstBal+.841])pipe(raised(front,y,-.026),.061,bronze,1,6)
     // The dark sloped soffit conceals the mezzanine risers. A lighter
     // finish catches the row of inset lights along the gallery edge.
     const last=rear.map(([x,z])=>[wall,z])
     join(raised(front,lo),raised(last,16.517),0x554237,16)
     for(let i=0;i<24;i++){
       const [x,z]=front[i],X=(x+front[i+1][0])*.5,Z=(z+front[i+1][1])*.5
       const a=-(Math.atan(.0182*Z))
       G(X-.132,lo-.142,Z,a,()=>{
         B(0,.038,0,.219,.314,.478,black,1)
         R(.01,.136,0,-.489,-.191,0,.171,coal,1,8)
         R(-.491,-.193,0,-.529,-.224,0,.128,i%3?0x903a2a:0xffcf88,i%3?1:7,8)
       })
     }
     for(let j=-5;j<=5;j++)for(let i=0;i<3;i++){
       const z=2.898*j,before=3.672-orbit(z),x=4.416+3.794*i
       const y=lo+(16.517-lo)*(x-before)/(wall-before)
       can(t,x,y-.127,z,.208)
     }
     for(let s of S){
       const path=[[-5.49,s*13.178],[1.984,s*13.178],[1.087,s*16.914],[-5.493,s*16.914]]
       plate(path,firstBal,0x8e251e,5)
       plate(path,firstBal-.273,0x4e3934,16)
       const rail=[path[1],path[0],path[3]]
       join(raised(rail,firstBal-.315),raised(rail,firstBal+.834),0x442722,16)
       for(let h of [firstBal+.814,firstBal-.079])pipe(raised(rail,h),.069,brass,1)
     }
   }
 }
 function theatreShell(t){
   const {B,G,R,P,plate,sheet,join,trim,image}=t
   for(let side of S){
     G(0,0,16.961*side,side>0?PI:0,()=>{
       B(1.451*side,15.273,-.148,36.072,13.024,.273,0x533a2a,16)
       B(10.014*side,14.511,.011,14.214,11.617,.142,0x3a3028,16)
       for(let i=-4;i<=4;i++){
          const x=4.86*side+i*2.276
          B(x,18.376,.043,.118,6.255,.146,brass,1)
          B(x,12.049,.049,.118,5.663,.137,bronze,1)
       }
       // Gold acoustic side screens and dark timber at the apron.
       G(13.183*side,14.904,.206,0,()=>{
         B(0,0,0,4.552,8.647,.134,bronze,1)
         trim(0,0,.098,4.469,8.568,0x39251e,16,.097,.182)
         for(let j=-1;j<=1;j++)G(0,j*2.637,.137,0,()=>{
           gilding(t,3.761,2.338,5,j+1)
         })
       })
       B(0,20.618,.106,31.947,.138,.238,brass,1)
       B(0,20.297,.109,31.913,.141,.255,0x512722,16)
     })
   }
   // Dark battens divide the two ceiling rafts. Recessed ivory discs
   // run in arcs which follow the curve of the last orchestra row.
   B(-1.612,21.883,0,35.665,.341,34.348,0x352823,16)
   for(let i=-3;i<=3;i++){
     const x=4.174*i
     B(x,21.439,0,3.938,.498,33.618,0x392b25,16)
     for(let j=-4;j<=4;j++){
       const z=j*3.749
       can(t,x-.0034*z*z,21.079,z,.307)
     }
   }
   for(let y of [dress,balcony]){
     for(let j=-10;j<=10;j++){
       const z=j*.704,x=wall-.139
       B(x,y+1.457,z,.073,2.843,.636,0x7e5436,18)
       B(x-.065,y+1.458,z-.325,.065,2.869,.041,0x9e452f,1)
     }
     B(wall-.184,y+2.951,0,.18,.16,14.626,0xffba71,7)
     B(wall-.319,y+2.82,0,.116,.179,14.78,0x482715,1)
   }
 }
 // Solstice • a new chamber dance in three movements. The central
 // kinetic sun is a physical mesh with rotating rays, seen in relief
 // against several translucent-light and solid scenery planes.
 const stageY=9.798,sunY=14.038
 function show(t){
   const {G,B,P,R,O,profile,mesh,sheet,join,plate,pipe,trim}=t
   const dark=0x151528
   floorplate(t,-33.019,-16.97,-15.969,16.97,stageY,0x754230,19)
   B(-15.948,9.214,0,.164,1.163,33.912,0x2a1713,16)
   B(-15.876,9.751,0,.109,.078,33.926,brass,6)
   B(-15.811,9.599,0,.056,.041,33.813,0x813922,6)
   B(-32.339,15.771,0,.264,12.297,32.418,ink,37)
   B(-25.344,21.81,0,17.347,.36,34.141,black)
   for(let s of S){
      B(-25.184,15.654,16.939*s,17.317,11.968,.193,coal)
      const q=[]
      for(let i=0;i<=48;i++){
        const z=(9.687+i*.107)*s
        q.push([-18.011+.218*sin(i*.937)+.617*sin(i*.221),z])
      }
      join(raised(q,stageY-.067),raised(q,20.93),0x67202a,34)
      for(let j=0;j<4;j++){
        B(-16.874-j*.663,14.902,s*(11.398+j*.566),.572,10.283,.619,0x302134,16)
        B(-16.461-j*.663,14.82,s*(11.324+j*.553),.143,10.121,.139,0xe3a650,6)
      }
      B(-16.632,15.706,s*14.289,.756,11.678,5.311,0x1e1618,34)
   }
   B(-16.966,20.819,0,.761,1.468,34.184,black,16)
   B(-16.566,20.112,0,.128,.196,23.061,gold,6)
   for(let j of [0,1,2]){
     const x=-20.14-j*3.291
     const h=20.931-j*.163
     for(let o of S)R(x,h+o*.184,-11.931,x,h+o*.184,11.931,.045,steel,1)
     for(let i=0;i<25;i++){
       const z=(i-12.5)*.938
       R(x,h+(i%2?.184:-.184),z,x,h+(i%2?-.184:.184),z+.939,.019,steel,1,5)
     }
     for(let i=-3;i<=3;i++){
       const z=2.715*i
       B(x,h-.374,z,.438,.489,.552,coal,1)
       R(x,h-.577,z,x+.066,h-.784,z,.211,i%2?0xffdf89:0xff8854,8)
     }
   }
   // Layered silhouettes use different irregular intervals independent
   // of the amber and violet sky colors cycling through the performance.
   for(let i=0;i<4;i++){
     const x=-30.632+1.119*i
     const path=[]
     for(let j=-30;j<=30;j++){
       const z=j*.506
       const y=12.371-i*.71+.049*z*z*.488+.411*sin(.92*z+i)+.229*cos(1.678*z+i*3.529)
       path.push([x+.223*sin(z*.292),max(stageY+.091,y),z])
     }
     join(path.map(([x,y,z])=>[x,stageY-.089,z]),path,[0x742243,0x42264c,0x2c223f,0x141c33][i],0)
     if(i<2)pipe(path,.014,i?0xac3261:0xfc6338,35,4)
   }
   function point(x,a,r){return [x,sunY+sin(a)*r,cos(a)*r]}
   function ring(x,r,w,col,n=60){
     const q=[],p=[]
     for(let j=0;j<=n;j++){q.push(point(x,TAU*j/n,r));p.push(point(x,TAU*j/n,r+w))}
     join(q,p,col,35)
   }
   function circle(x,y,z,r,c,f=35){
     const V=[x,y,z],I=[]
     for(let i=0;i<72;i++){
       const a=TAU*i/72
       V.push(x,y+r*sin(a),z+r*cos(a))
       I.push(0,i+1,(i+1)%72+1)
     }
     mesh(V,I,c,f)
   }
   circle(-24.973,sunY,0,2.421,0xf46622)
   circle(-24.641,sunY+.043,-.184,1.773,0x391033,0)
   circle(-24.391,sunY-.092,.139,1.406,0xffab38)
   ring(-24.333,1.909,.041,0xffb748,72)
   ring(-24.787,2.489,.061,0xffc057)
   ring(-25.288,3.401,.036,0xff9842)
   ring(-25.319,3.548,.019,0xffb945)
   ring(-25.748,5.191,.026,0xffb56b)
   const P0=[],I0=[],P1=[],I1=[]
   for(let j=0;j<48;j++){
     const a=j*TAU/48,r=j%2?3.941:j%4?4.591:5.068
     const P=j%2?P1:P0,I=j%2?I1:I0,b=P.length/3
     P.push(...point(-24.317,a-.046,2.59),...point(-24.128,a+.014,2.966),
       ...point(-24.337,a-.007,r),...point(-24.367,a+.057,2.56))
     I.push(b,b+1,b+2,b+1,b+3,b+2)
     if(!(j%3)){
       const q=point(-25.727,a,5.19)
       O(...q,.091,.091,.091,0xffda9c,35,0,0,0,6)
     }
   }
   mesh(P0,I0,0xffa733,36)
   mesh(P1,I1,0xff5328,36)
   for(let i=-7;i<=7;i++){
     const z=1.249*i
     B(-16.232,9.88,z,.268,.163,.553,coal,1)
     B(-16.211,9.956,z,.217,.068,.467,0xffdb8a,7)
   }
 }
 function showLights(t){
   const {mesh,R,B}=t
   // Narrow alpha shafts with the same slow travel as the palette.
   for(let i=-2;i<=2;i++){
     const V=[],U=[],I=[],n=8
     const x=-18.073-abs(i)*.605,z=2.963*i
     for(let j=0;j<=n;j++){
        const a=j*TAU/n
        V.push(x+.896*cos(a),9.812,z+.896*sin(a),-20.09+.11*cos(a),20.121,z*.919+.133*sin(a))
        U.push(j/n,0,j/n,1)
        const u=2*j
        if(j<n)I.push(u,u+1,u+2,u+2,u+1,u+3)
     }
     // Shape toolkit routes mesh(...,9) through the local glass pass.
     // Distinct UV range tags the five shafts for vertex displacement.
     const {T,k}=t,g=new T.BufferGeometry(),colors=[],tint=new T.Color(i%2?0x997eff:0xffb551)
     for(let j=0;j<U.length;j+=2){U[j]=31.014+.972*U[j];colors.push(tint.r,tint.g,tint.b)}
     g.setAttribute('position',new T.Float32BufferAttribute(V,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setIndex(I);g.computeVertexNormals()
     k.add(g,t.glass)
   }
 }
 function company(t,i){
   const {G,B,O,R,join,pipe}=t
   const skin=[0x763e2a,0xdda47b,0x9e5a36,0xb87347,0x60321e][i+2]
   const cloth=[0x836acf,0xba2757,0xf7a221,0x923b85,0xb22849][i+2]
   const hair=i===1?0x7a3922:0x1f1216
   G(-18.073-abs(i)*.605,stageY,2.963*i,0,()=>{
     const orb=(x,y,z,w,h,d,c,role,n=7)=>O(x,y,z,w,h,d,c,role,0,0,0,n)
     orb(0,1.097,0,.118,.267,.157,cloth,41,9)
     orb(.009,1.281,0,.135,.177,.192,cloth,41,9)
     orb(.006,.902,0,.139,.124,.17,navy,40)
     orb(.004,.991,0,.145,.044,.181,gold,40)
     R(0,1.378,0,.001,1.522,0,.066,skin,41,7)
     orb(.021,1.575,0,.111,.142,.104,skin,42,9)
     orb(-.019,1.644,0,.125,.109,.115,hair,42,9)
     orb(-.093,1.604,0,.084,.103,.089,hair,42)
     orb(-.057,1.761,0,.077,.072,.077,hair,42)
     orb(.125,1.562,0,.027,.023,.022,skin,42,5)
     orb(.121,1.526,0,.012,.011,.026,0x73271a,42,5)
     for(let side of S){
       const s=side,fore=s>0?45:46,arm=s>0?43:44,leg=s>0?47:48
       orb(.117,1.582,.046*s,.014,.012,.017,0x28170f,42,5)
       orb(.028,1.532,s*.108,.014,.042,.014,gold,42,5)
       R(.082,1.411,s*.122,.143,1.228,0,.013,0xffce67,41,5)
       orb(.012,1.343,.189*s,.087,.087,.074,skin,arm,7)
       R(.015,1.34,.185*s,.034,1.325,.492*s,.052,skin,arm,7)
       R(.012,1.344,.196*s,.024,1.334,.318*s,.072,cloth,arm,7)
       R(.025,1.337,.309*s,.027,1.334,.339*s,.067,gold,arm,7)
       orb(.029,1.326,.489*s,.055,.056,.049,skin,arm)
       R(.029,1.326,.489*s,.082,1.346,.742*s,.041,skin,fore,7)
       R(.067,1.338,.664*s,.072,1.342,.723*s,.048,gold,fore,7)
       orb(.093,1.349,.792*s,.038,.061,.083,skin,fore)
       R(.019,.896,.091*s,.051,.521,.116*s,.079,navy,leg,8)
       orb(.039,.527,.114*s,.068,.082,.072,navy,leg)
       R(.042,.517,.114*s,-.031,.131,.162*s,.051,navy,leg,7)
       R(-.022,.181,.159*s,-.028,.118,.162*s,.059,gold,leg,7)
       orb(.036,.064,.173*s,.139,.064,.061,0x382329,leg,8)
     }
     const waist=[],hem=[],band=[]
     for(let j=0;j<=24;j++){
        const a=TAU*j/24,r=.419+.062*cos(a*8),y=.429+.201*cos(a)+.07*sin(a*5)
        waist.push([.157*cos(a),.968,.173*sin(a)])
        hem.push([r*cos(a)-.139,y,r*sin(a)])
        band.push([r*cos(a)-.121,y+.052,r*sin(a)])
     }
     join(waist,hem,cloth,49)
     join(band,hem.map(([x,y,z])=>[x-.003,y-.024,z]),0xfab639,49)
   })
 }
 // Solstice • original chamber score. The movement in the articulated
 // limbs and the changes of color in the cyclorama use this same tempo.
 const tempo=100/60,[sourceX,sourceZ]=world(-17.983,0)
 function voice(eye){
   if(!eye||!Number.isFinite(datum)||eye.y<datum+8.513||eye.y>datum+21.662||
      abs(eye.x-cityX)>26.157||abs(eye.z-cityZ)>19.176)return null
   const [x,z]=reverse(eye.x,eye.z)
   if(x< -19.935||x>22.994||abs(z)>16.972||x>wall&&eye.y<datum+dress-.023)return null
   return {x:sourceX,y:datum+11.109,z:sourceZ,aisle:x>wall}
 }
 function attach(ctx,out){
   let bus,filter,pan,waves,tail,last
   const stats={active:false,phase:0,bar:0,voices:0,strikes:0},active=new Set()
   function setup(){
     if(bus)return
     bus=ctx.createGain();bus.gain.value=0
     filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.548
     pan=ctx.createStereoPanner()
     bus.connect(filter);filter.connect(pan);pan.connect(out)
     const tone=v=>ctx.createPeriodicWave(new Float32Array(v.length),new Float32Array(v))
     waves={
       cello:tone([0,1,.482,.213,.224,.132,.083,.101,.052,.041,.051,.032]),
       viola:tone([0,1,.436,.261,.227,.172,.151,.094,.068,.039,.043,.021]),
       flute:tone([0,1,.148,.174,.041,.053,.036,.018]),
       mallet:tone([0,1,.167,.029,.512,.039,.01,.041,.018,.035,.013,.167]),
       drum:tone([0,1,.232,.156,.045,.031,.073])
     }
   }
   const notes=[],loop=96/tempo
   const chords=[[38,57,62,65,69],[34,58,62,65,69],[41,57,60,65,67],[36,55,60,64,69],
     [43,58,62,67,70],[41,57,60,64,69],[36,55,60,64,67],[33,57,61,64,67]]
   const melody=[
     [[0,74,1.4],[1.5,72,.49],[2,69,1.2],[3.51,65,.48]],
     [[.04,65,.43],[.51,69,.86],[1.54,70,1.79],[3.49,69,.37]],
     [[0,67,.87],[1,69,.57],[1.736,72,.35],[2,77,1.81]],
     [[0,76,.72],[1,72,.57],[1.533,69,.46],[2.05,67,1.57]],
     [[.5,70,.78],[1.51,74,.48],[2,79,.961],[3.03,77,.849]],
     [[0,76,1.41],[1.55,72,.42],[2,69,1.72]],
     [[0,67,1.77],[1.99,64,.61],[2.75,67,.69],[3.55,72,.41]],
     [[0,73,.626],[.74,76,.545],[1.515,69,1.49],[3.52,73,.411]]
   ]
   const add=(b,name,n,v,t)=>notes.push([b/tempo,name,n,v,t/tempo])
   for(let i=0;i<24;i++){
     const b=i*4,phrase=i%8,[root,a,c,e,g]=chords[phrase]
     add(b,'cello',root,.116,i<8?3.95:1.807)
     add(b+.021,'viola',c-12,.047,3.874)
     if(i>=8)add(b+2.032,'cello',root+7,.078,1.953)
     const pulse=i<8?[0,.75,2,3.01]:[0,.49,.747,1.507,2,2.782,3,3.535]
     for(let j=0;j<pulse.length;j++){
       const n=[a,c,g,c,e,g,c,g][j]
       add(b+pulse[j],'mallet',n,.059*(j%2?.71:1),.926)
     }
     for(let d of i<4?[0]:i<16?[0,1.51,2.017,3.75]:[0,.742,1.494,2.01,2.768,3.28]){
        add(b+d,'drum',d===0?34:43,d===0?.133:.071,d===0?.947:.387)
     }
     if(i>=4)for(let [d,n,l]of melody[phrase]){
       const level=i>=16?.069:.054
       add(b+d,'flute',n,level,l)
       if(i>=16)add(b+d+.039,'viola',n-12,.038,l*.911)
       if(i>=8&&l>.86)add(b+d+.278,'mallet',n+12,.022,.681)
     }
     if(i%8===7)for(let j=0;j<4;j++)add(b+3+.247*j,'drum',53+2*j,.047,.308)
   }
   notes.sort((a,b)=>a[0]-b[0])
   let cursor=0,origin=0
   function sound(name,n,v,d,at){
     if(active.size>=21)return
     const src=ctx.createOscillator(),env=ctx.createGain(),f=440*2**((n-69)/12)
     const accent=name==='drum'||name==='mallet'
     src.setPeriodicWave(waves[name])
     if(name==='drum'){
       src.frequency.setValueAtTime(f*2.441,at)
       src.frequency.exponentialRampToValueAtTime(f,at+.062)
       src.frequency.exponentialRampToValueAtTime(.884*f,at+d)
     }else{
       src.frequency.setValueAtTime(f*(name==='flute'?.971:1),at)
       src.frequency.exponentialRampToValueAtTime(f,at+.034)
       if(!accent)for(let j=1;j<=5;j++)
         src.frequency.linearRampToValueAtTime(f*(1+.0038*sin(j*4.82+n)),at+.034+(d-.041)*j/5)
     }
     env.gain.setValueAtTime(0,at)
     env.gain.linearRampToValueAtTime(v,at+(accent?.004:min(.073,d*.166)))
     if(!accent)env.gain.exponentialRampToValueAtTime(v*.794,at+.741*d)
     env.gain.exponentialRampToValueAtTime(.000037,at+d)
     src.connect(env);env.connect(bus);active.add(src)
     src.onended=()=>{src.disconnect();env.disconnect();active.delete(src);stats.voices=stats.active?active.size:0}
     src.start(at);src.stop(at+d+.034)
     stats.voices=active.size;stats.strikes++
   }
   function silence(){
     if(!stats.active)return
     let now=ctx.currentTime
     bus.gain.setTargetAtTime(0,now,.023)
     for(let src of active)src.stop(now+.111)
     stats.active=false;stats.voices=stats.phase=stats.bar=0
     tail=last=undefined
   }
   function update(eye,yaw,time,now){
     const v=voice(eye)
     if(!v||!Number.isFinite(time)||!Number.isFinite(now)){silence();return}
     setup()
     if(last!=null&&(time<last-.011||time>last+.853))silence()
     const x=v.x-eye.x,z=v.z-eye.z,d=hypot(x,z,v.y-eye.y),t=time%loop
     bus.gain.setTargetAtTime((v.aisle?.319:.936)/(1+d*.036),now,.153)
     filter.frequency.setTargetAtTime(v.aisle?1157:7900-min(34,d)*107,now,.081)
     pan.pan.setTargetAtTime(.637*(x*cos(yaw)+z*sin(yaw))/hypot(d,2.794),now,.121)
     if(tail==null){origin=time-t;cursor=0}
     stats.active=true;stats.phase=t;stats.bar=floor(t*tempo/4)+1
     const stop=time+.171
     while(origin+notes[cursor][0]<=stop){
       const [at,name,n,g,d]=notes[cursor],when=origin+at
       if(when>time-.083)sound(name,n,g,d,now+max(.001,when-time))
       if(++cursor>=notes.length){cursor=0;origin+=loop}
     }
     tail=stop;last=time
   }
   return {stats,update,silence}
 }
 // Floor staff, ticket queue and foyer guests belong to the city's
 // shared actor pool. Leave the reserved seat and its gate unobstructed.
 for(let s of S){
   // Cashiers use the counter-height hand rig through exteriorVendors.
   staff.push([16.773,s*7.967,street,H,0,'desk'])
   staff.push([38.428,s*1.59,office,H,0,'desk'])
   staff.push([40.437,s*1.831,office,-H,0,'desk'])
   staff.push([frontWall(7.426)+.714,s*7.427,foyer,H-.116*s,0,'desk'])
   staff.push([21.573,s*1.661,dress,-H,0,'desk'])
   staff.push([44.472,s*11.359,foyer,s>0?.731:2.374,0,'desk'])
   staff.push([44.719,s*12.639,foyer,s>0?2.819:.191,0,'desk'])
   staff.push([31.736,s*5.311,balcony,s>0?1.334:1.751,0,'desk'])
 }
 walks.push(
   [[[7.038,-30.892],[7.433,-22.581],[7.137,-10.749],[7.549,.93],[7.354,16.072],[7.221,29.88]],13.314,street,1.047],
   [[[10.461,30.34],[10.496,25.342],[10.147,16.514],[10.524,-2.019],[10.439,-18.284],[10.096,-30.782]],12.367,street,1.124],
   [[[9.446,23.827],[9.878,16.432],[9.573,11.826],[11.037,9.315],[13.619,8.493],[15.527,8.454],[15.792,6.051]],7.927,street,.894],
   [[[11.805,-8.803],[14.405,-8.521],[15.029,-7.54],[15.517,-4.628],[16.167,-2.021],[16.138,.972],[14.562,1.041],[10.944,.649]],6.701,street,.834],
   [[[11.047,-19.124],[13.814,-18.885],[16.931,-18.59],[18.462,-18.762]],7.326,street,.918],
   [[[25.721,27.166],[25.721,23.627],[26.092,19.524],[35.791,19.112],[36.105,11.773],[35.429,4.84],[35.186,-5.382],[36.523,-9.813]],10.148,office,.923],
   [[[36.511,-18.098],[42.014,-18.041],[43.784,-12.946],[43.571,-4.547],[43.152,5.726],[42.17,11.621]],10.124,office,.876],
   [[[35.721,1.887],[38.441,2.96],[41.491,4.113],[41.722,10.916],[41.792,15.826],[40.459,18.178],[36.491,18.989]],7.647,foyer,.792],
   [[[19.132,-18.789],[26.252,-19.184],[28.916,-18.367],[33.21,-18.371],[38.041,-18.82],[41.188,-16.426],[41.713,-12.531],[41.405,-7.715]],10.325,foyer,.818],
   [[[37.929,5.718],[40.063,2.769],[42.268,-1.867],[41.791,-8.14],[42.719,-13.631]],8.889,foyer,.827],
   [[[19.903,18.739],[24.616,19.644],[29.534,19.291],[31.844,19.214],[33.512,17.872],[33.691,14.537]],9.141,dress,.842],
   [[[13.085,4.313],[13.722,.374],[13.642,-8.25],[14.865,-9.419],[17.172,-9.157],[17.403,-12.641],[17.34,-17.961],[19.211,-18.795]],10.621,dress,.711],
   [[[17.866,9.445],[20.413,9.311],[24.617,9.14],[28.796,8.771],[30.764,5.175],[30.673,.145],[30.573,-8.118],[23.912,-8.679],[17.468,-9.099]],9.351,balcony,.797]
 )
 function build(k,b,q){
   signs(k,()=>{
     const zone=window.BroadwayMeshes(k,0,{cards,width:W,height:D,material:surface,windows:()=>null})
     const street=zone(0),lane=zone(1),suite=zone(2),hall=zone(3),upper=zone(4),room=zone(5)
     k.phases(function streetShellWork(){streetShell(street)},
        function streetGlassWork(){streetGlass(street)},
        function arcadeWork(){arcade(lane)},
        function ticketsWork(){tickets(lane)},
        function officesWork(){offices(suite)},
        function foyerShellWork(){foyerShell(hall)},
        function galleryGoldWork(){galleryGold(hall)},
        function refreshmentsWork(){refreshments(hall)},
        function levelsWork(){levels(upper)},
        function theatreSeatsWork(){theatreSeats(room)},
        function houseFloorWork(){houseFloor(room,false)},
        function houseFloorWork(){houseFloor(room,true)},
        function theatreShellWork(){theatreShell(room)},
        function showWork(){show(room)},
        function showLightsWork(){showLights(room)},
        ...[0,-1,1,-2,2].map(i=>function dancer(){company(room,i)}),
        ...flights.map(r=>function escalator(){ride(r.kind===3?suite:r.kind===2?upper:hall,r)}))
   })
 }
 function install(){
   window.MinskoffHouse={place,build,visitors,voice,attach,seat:guest}
   if(window.Landmarks?.astor)Object.assign(window.Landmarks.astor,place)
 }
 install()
})()
