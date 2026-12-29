// 1501 Broadway. See research/paramount-building.md for plan and reference views.
// The concert floor is below street level, with an independent office
// entrance and triple escalator facing West 43rd Street.
'use strict'
;(function(){
 const {PI,cos,sin,tan,atan2,ceil,round,floor,hypot,abs,min,max,sqrt,pow}=Math
 const H=PI/2,TAU=2*PI,S=[-1,1],clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const arc=(x,y,z,r,a=0,b=TAU,n=24)=>Array.from({length:n+1},(_,i)=>{
   const t=a+(b-a)*i/n;return [x+r*sin(t),y,z+r*cos(t)]
 })
 const inside=(x,z,a,b,w,d)=>abs(x-a)<w&&abs(z-b)<d
 const within=(x,a,b)=>x>a&&x<b
 const between=(x,z,a,b,A,B)=>x>a&&z>b&&x<A&&z<B
 const on=(x,z,r)=>between(x,z,...r)
 const fit=(x,z,a,b)=>[x*cos(b)+z*sin(b),z*cos(b)-x*sin(b),a+b]
 const edges=(path,fn)=>path.forEach((a,i)=>fn(a,path[(i+1)%path.length],i))
 const from=(x,z,a,u,v)=>[x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u]
 // The Broadway coordinate frame is tangent to the portal. Positive x
 // is north up the avenue, negative z goes into the former auditorium.
 const entryX=32.468,entryZ=18.13,officeX=7.739,officeZ=30.52
 const portal=(x,z)=>[entryX+z,entryZ-x],front=(x,z)=>[entryZ-z,x-entryX]
 const office=(x,z)=>[officeX+x,officeZ+z]
 const street=.071,lower=-5.913,marquee=7.441,mezz=9.443
 const steps=17,dt=.279,landing=1.298,stairWidth=4.486,stairTop=-5.375
 const first=stairTop-steps*dt,second=first-landing,bottom=second-steps*dt
 const stair=(x,z)=>abs(x)<stairWidth*.5+.22&&within(z,bottom-.105,stairTop+.133)
 const rise=(street-lower)/(2*steps)
 const down=z=>street-steps*rise*(clamp((stairTop-z)/(steps*dt))+clamp((second-z)/(steps*dt)))
 const carX=11.371,carZ=-9.277
 const cofferX=[-1.671,0,1.671],belts=[1,1,-1],esStart=-10.093,esEnd=-26.293
 const escalator=(x,z)=>abs(x)<2.867&&within(z,esEnd-.102,esStart+.101)
 const upward=z=>street+(mezz-street)*clamp((z-esStart)/(esEnd-esStart))
 const axis=.062746573139162,cityX=-1027.8055,cityZ=-3902.724
 const C=cos(axis),SS=sin(axis)
 const world=(x,z)=>[cityX+x*C+z*SS,cityZ+z*C-x*SS]
 const reverse=(x,z)=>[(x-cityX)*C-(z-cityZ)*SS,(x-cityX)*SS+(z-cityZ)*C]
 // One small aperture clips both ground materials. All edges land under
 // the stone collar. Its footprint is wholly inside the actual building.
 function opening(expr){
   const [x,z]=world(...portal(0,(stairTop+bottom)*.5))
   const halfU=stairWidth*.5+.109,halfV=(stairTop-bottom)*.5+.141
   return '{vec2 pmCut=('+expr+')-vec2('+x.toFixed(5)+','+z.toFixed(5)+');'+
     'if(abs(pmCut.x)<6.119&&abs(pmCut.y)<3.454){vec2 rail=vec2('+C.toFixed(8)+','+SS.toFixed(8)+');'+
     'if(abs(dot(rail,pmCut.yx))<'+halfU.toFixed(5)+'&&abs(dot(vec2(rail.x,-rail.y),pmCut))<'+
     halfV.toFixed(5)+')discard;}}'
 }
 const coal=0x14141b,ink=0x282131,iron=0x403638,brown=0x553225,slate=0x576270,alum=0xafb4b1,
   silver=0xbfc3c9,steel=0x535b68,brass=0xb68a4f,gold=0xe8b36d,bronze=0x735034,
   resin=0xe04c29,wine=0x7a1d27,cherry=0xc83132,mahogany=0x773222,walnut=0x6c422e,
   leather=0x9c4836,cream=0xe3ca9c,stone=0xc1a786,warm=0xffd09f,marble=0xf0e3ca,oak=0xa46a40,
   red=0xfb214c,lime=0x5ce492,cyan=0x6bdaee,blue=0x4297fc,orange=0xf57f26,pink=0xee6bac,
   plum=0xb56dfd,lavender=0xbbadf7,sun=0xffdd79,neon=0xff5136,paper=0xfffbec,
   black=0x0e0d11,navy=0x17233b,glass=0x7399aa,white=0xfefefe
 const cellar=[
   [-6.427,-24.846,14.313,-3.873],
   [13.873,-10.495,33.236,-1.603],
   [-8.639,-52.53,14.367,-24.035],
   [13.783,-39.131,39.724,-20.183]
 ]
 const stage=[-2.113,-50.039,9.946,-43.377]
 const center=3.916
 const patio=[[-4.472,-6.389,5.886,2.489],[2.097,-11.123,13.708,-5.634]]
 const ground=[[-4.694,-6.07,4.694,.247],[-12.374,-16.462,13.67,-4.329],[-12.374,-5.628,-6.399,-1.021]]
 const cantina=[ [12.73,-4.161,23.189,-1.034], [13.789,-15.772,23.189,-3.527] ]
 const frontDoors=[[-8.143,.941],[15.273,1.123],[20.674,1.039]]
 const frontPass=(x,z)=>within(z,-1.547,.512)&&frontDoors.some(([q,w])=>abs(x-q)<w)
 const sidePass=(x,z)=>x< -11.778&&x> -13.832&&abs(z+3.761)<1.017
 const officeFloor=[-6.407,-10.181,6.425,.39],upperFloor=[-6.324,-38.297,15.579,-26.219]
 const occupied=[],fixtures=[],dining=[],seats=[],staff=[]
 const obstacle=(x,z,w,d,a=0)=>occupied.push([x,z,w+.228,d+.228,cos(a),sin(a)])
 const fixture=(x,z,w,d,a=0)=>fixtures.push([x,z,w+.228,d+.228,cos(a),sin(a)])
 function blocked(list,x,z){
   for(let [u,v,w,d,c,s]of list){
     if(abs(x-u)>w+d||abs(z-v)>w+d)continue
     if(abs((x-u)*c-(z-v)*s)<w&&abs((x-u)*s+(z-v)*c)<d)return true
   }
   return false
 }
 // The same placing operation supplies the chairs, occupied seats and
 // softened collision envelopes so a rearranged table cannot leave an
 // invisible wall in the old position.
 let reserved
 const samples=[],station=(x,z,y,a,h=0,kind='desk')=>staff.push([...portal(x,z),y,a+H,h,kind])
 function chair(x,z,a,style,group,selected=false){
   const stool=style===2,h=stool?.781:.469
   // The two chairs opposite the reserved spot stay empty, keeping
   // a clear seated view of the center microphone.
   const front=group===2&&z< -40.7
   const wing=group===3&&x<6&&z> -40.1
   const full=!selected&&!front&&(wing||(seats.length*47+group*29+19)%107<14||group===0&&seats.length<3)
   seats.push([x,z,a,style,full])
   if(full)station(x,z,lower,a+PI,h,'diner')
   obstacle(x,z,stool?.263:.272,stool?.287:.317,a)
   if(selected)reserved=[x,z]
 }
 function table(x,z,count=4,a=0,type=0,selected=false){
   const group=dining.length,w=type===1?1.149:.757*count*.5
   const d=type===1?w:.836
   dining.push([x,z,w,d,a,type,group])
   obstacle(x,z,w*.5,d*.5,a)
   if(type===1){
     for(let i=0;i<count;i++){
       const theta=a+i*TAU/count+.391
       chair(x+.863*sin(theta),z+.863*cos(theta),theta,1,group)
     }
     return
   }
   for(let j=0,n=count/2;j<n;j++)for(let s of S){
     const u=(j-(n-1)*.5)*.729,v=s*(type===2?.733:.694)
     chair(...from(x,z,a,u,v),a+(s>0?0:PI),type,group,selected&&j===n-1&&s>0)
   }
 }
 function barstools(x,z,n,step,a){
   for(let j=0;j<n;j++){
     const u=(j-(n-1)*.5)*step
     chair(...from(x,z,a,u,0),a,2,65)
   }
 }
 // Live room. A three-row central island leaves a clear service path
 // around the front row and both ways back to the entrance.
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)
   table(center+i*2.094,-40.347+2.859*j,4,0,0,j===0&&i===0)
 for(let x of [-3.519,11.349]){
   for(let i=0;i<6;i++)table(x,-40.716+i*2.343,4,H,3)
   table(x,-26.276,4,H,3)
 }
 for(let i=0;i<4;i++)table(-6.485,-40.721+i*2.786,4,H,3)
 for(let i=-1;i<=1;i++)table(center+i*2.187,-26.133,4)
 obstacle(center,-30.313,3.847,1.022)
 barstools(center,-31.777,9,.803,PI)
 barstools(center,-28.848,9,.803,0)
 // Western and outer floor bars, high tables, and curved banquette.
 obstacle(18.927,-30.626,2.214,5.028)
 for(let s of S)barstools(18.927+2.73*s,-30.626,12,.778,s*H)
 barstools(18.927,-25.113,5,.739,0)
 barstools(18.927,-36.126,5,.739,PI)
 for(let i=0;i<5;i++)table(24.278+i*2.139,-37.092,4,0,3)
 for(let i=0;i<4;i++)table(25.447+i*2.434,-22.163,4,0,3)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)table(24.21+i*2.613,-25.524-j*2.746,4,0,j===0?2:0)
 for(let i=0;i<7;i++){
   const a=-1.419+i*.473,x=33.87+4.134*cos(a),z=-29.481+4.134*sin(a)
   table(x,z,4,-a,1)
 }
 for(let j=0;j<3;j++)table(32.387,-32.539+3.027*j,4,H,0)
 // New York Room. Wall-length lighting behind the smaller banquet tables.
 for(let i=0;i<7;i++)for(let z of [-4.218,-7.646])table(16.889+i*2.263,z)
 // Host stations, memorabilia, backline and secondary bar.
 for(let item of [
    [5.473,-20.624,1.826,.839],[.146,-20.717,2.309,.746],
    [-5.417,-14.115,.413,3.619],[13.319,-15.782,.584,3.184],
    [carX,carZ+1.444,1.467,.497],[-7.726,-33.629,.428,4.447],
    [38.941,-34.533,.328,2.136],[14.716,-5.071,.386,1.411]
 ])obstacle(...item)
 for(let q of [
    [-2.971,-7.374,.647,1.786],[2.971,-7.379,.647,1.781],
    [-6.114,-10.712,.607,4.318],[-4.368,-12.973,.574,1.981],
    [5.116,-11.368,.819,1.926],[7.676,-8.614,.784,1.497],
    [10.763,-14.742,2.193,.631],[9.018,-11.91,.648,.688],
    [carX,carZ+1.444,1.467,.497],[-7.928,-9.331,.224,3.434],
    [13.067,-11.873,.184,1.649],[-3.747,-2.794,.433,.462],
    [-10.578,-1.607,.412,.426],[-10.313,-12.413,.629,1.872],[-11.947,-8.097,.314,2.298],[-6.923,-2.524,.267,.992],
    [18.139,-3.493,.124,2.433],[14.284,-9.117,.487,2.422],
    [22.713,-5.166,.411,2.729],[16.694,-8.148,.907,1.106],[16.694,-10.601,.907,1.104],
    [20.871,-9.949,.991,2.226],[18.451,-13.588,3.917,.594]
 ])fixture(...q)
 station(-5.231,-8.206,street,1.571)
 station(9.734,-15.691,street,0)
 station(-11.084,-15.782,street,.391)
 station(18.419,-14.579,street,0)
 station(19.731,-14.661,street,-.36)
 station(16.273,-8.903,street,0,.468,'diner')
 station(17.052,-7.382,street,PI,.468,'diner')
 station(16.317,-9.835,street,PI,.468,'diner')
 station(20.163,-9.291,street,H,.782,'diner')
 station(21.578,-10.292,street,-H,.782,'diner')
 station(5.814,-21.507,lower,0)
 station(19.122,-29.173,lower,H)
 station(18.819,-31.219,lower,-H)
 station(center,-30.179,lower,PI)
 staff.push([...office(4.434,-5.169),street,-H,0,'desk'])
 // Group collision tests in 2m buckets to keep both dining-room aisles
 // and high-frequency walking queries independent of the seat total.
 const bins=new Map()
 const cell=(x,z)=>floor(x/2)*128+floor(z/2)
 for(let f of occupied){
   const [x,z,w,d,c,s]=f
   const u=abs(w*c)+abs(d*s),v=abs(w*s)+abs(d*c)
   for(let i=floor((x-u)*.5);i<=floor((x+u)*.5);i++)
     for(let j=floor((z-v)*.5);j<=floor((z+v)*.5);j++){
       const key=i*128+j
       if(!bins.has(key))bins.set(key,[])
       bins.get(key).push(f)
     }
 }
 const empty=[]
 const footprint=[[-31.35,30.63],[-31.364,20.268],[-28.172,20.263],[-28.202,-2.172],
   [-26.986,-7.861],[-26.599,-18.629],[-31.416,-18.621],[-31.432,-30.525],
   [31.35,-30.63],[31.432,30.525]]
 const inRooms=(x,z,a)=>a.some(r=>on(x,z,r))
 const cross=(x,z,r)=>on(x,z,r)&&x>r[0]+.294&&z>r[1]+.294&&x<r[2]-.294&&z<r[3]-.294
 function margin(x,z,list,d=.296){
   for(let i of S)for(let j of S)if(!inRooms(x+i*d,z+j*d,list))return false
   return true
 }
 const onBelt=x=>cofferX.findIndex(u=>abs(x-u)<.546)
 const upOffice=(x,z,y)=>y>street+5.71&&on(x,z,upperFloor)
 const terrace=(x,z,y)=>y>marquee+.121&&inRooms(x,z,patio)
 const shop=(x,z)=>inRooms(x,z,ground)
 function cellarBlock(x,z){
   if(!margin(x,z,cellar))return true
   if(z<stage[3]+.228)return true
   if(abs(x)<stairWidth*.5+.393&&within(z,bottom+.176,stairTop+.372))return true
   if(abs(x-13.894)<.359&&z> -10.499&&abs(z+7.911)>1.23)return true
   if(abs(z+24.181)<.441&&x<14.143&&x> -6.473&&abs(x-center)>3.592)return true
   if(abs(x-13.999)<.43&&z< -24.524&&z> -39.122&&
      !within(z,-28.293,-25.397)&&!within(z,-38.387,-35.844))return true
   if(inside(x,z,9.832,-23.957,2.458,.744))return true
   if(x>34.201&&abs(z+29.481)<5.609&&hypot(x-33.87,z+29.481)>5.064)return true
   return blocked(bins.get(cell(x,z))||empty,x,z)
 }
 function lobbyBlock(x,z,y){
   if(escalator(x,z))return onBelt(x)<0
   if(upOffice(x,z,y)){
     if(z>esEnd-.278&&onBelt(x)<0)return true
     return x< -5.889||x>14.915||z< -37.89||inside(x,z,.183,-37.183,4.849,.671)
       ||inside(x,z,9.192,-32.261,2.392,1.384)
   }
   if(z>-.973&&abs(x)<2.307)return false
   if(z<esStart+.293)return onBelt(x)<0
   if(!cross(x,z,officeFloor))return true
   if(inside(x,z,4.059,-5.024,1.876,2.988)||x< -5.721)return true
   if(abs(z+8.394)<.477&&onBelt(x)<0)return true
   return false
 }
 function roofBlock(x,z){
   if(!margin(x,z,patio))return true
   if(abs(z+.589)<.344&&abs(x)>1.759)return true
   if(z>-.457&&abs(x)>3.937)return true
   if(inside(x,z,carX,carZ+1.444,1.676,.762))return true
   for(let s of S)if(inside(x,z,2.956*s,.926,.956,1.232))return true
   if(inside(x,z,-3.714,-3.503,.572,2.053)||inside(x,z,5.071,-3.729,.817,1.977))return true
   return false
 }
 function shopBlock(x,z){
   if(z>-.836&&abs(x)<2.187)return false
   if(!margin(x,z,ground))return true
   if(abs(x)<(z< -9.015?3.062:stairWidth*.5+.441)&&within(z,bottom-.347,stairTop+.093))return true
   return blocked(fixtures,x,z)
 }
 const outer=(x,z)=>x< -33||x>39||z< -33||z>34
 const place={label:'Paramount Building',ignoreBins:['1024706'],nearRange:143,midRange:517,
   walk(X,Z,eye){
     if(outer(X,Z))return null
     const [x,z]=front(X,Z),u=X-officeX,v=Z-officeZ
     if(terrace(x,z,eye))return marquee
     if(stair(x,z))return down(z)
     if(eye<-.481&&inRooms(x,z,cellar))return lower
     if(escalator(u,v))return upward(v)
     if(upOffice(u,v,eye))return mezz
     if(frontPass(x,z))return street*clamp((.512-z)/1.546)
     if(sidePass(x,z))return street*clamp((x+13.832)/1.458)
     if(shop(x,z)||inRooms(x,z,cantina)||on(u,v,officeFloor))return street
     if(abs(x)<2.472&&z>0&&z<1.377)return street*clamp(1-z/1.377)
     if(abs(u)<2.668&&v>0&&v<1.429)return street*clamp(1-v/1.429)
     return null
   },
   block(X,Z,eye){
     if(outer(X,Z))return false
     const [x,z]=front(X,Z),u=X-officeX,v=Z-officeZ
     if(terrace(x,z,eye))return roofBlock(x,z)
     if(stair(x,z))return abs(x)>stairWidth*.5-.228||abs(x)<.263
     if(eye<-.481)return cellarBlock(x,z)
     if(escalator(u,v)||upOffice(u,v,eye)||on(u,v,officeFloor))return lobbyBlock(u,v,eye)
     if(frontPass(x,z)||sidePass(x,z))return false
     if(shop(x,z))return shopBlock(x,z)
     if(inRooms(x,z,cantina))return !margin(x,z,cantina)||blocked(fixtures,x,z)
     if(z>0){
       if(abs(abs(x)-5.496)<.855&&z<.891)return true
       if(abs(abs(x)-4.91)<.656&&abs(z-2.12)<.744)return true
       return false
     }
     return CityGeo.contains(footprint,X,Z)
   }
 }
 const officeSteps=new WeakSet()
 const speed=.812
 function moving(k,Y){
   if(officeSteps.has(k))return
   officeSteps.add(k)
   ;(k.escalators??=[]).push(function paramountSteps(x,z,eye,dt,translate){
     if(abs(x-cityX-8.87)>5.104||abs(z-cityZ-11.417)>11.431)return false
     const [X,Z]=reverse(x,z),u=X-officeX,v=Z-officeZ,h=eye-Y-1.655
     const lane=onBelt(u)
     if(lane<0||v>esStart+.169||v<esEnd-.167||abs(upward(v)-h)>.287)return false
     const d=-belts[lane]*speed*min(.119,dt)
     translate(d*SS,d*C)
     return true
   })
 }
 const paths=[
   [[[-13.694,-3.763],[-11.249,-3.778],[-9.183,-4.06],[-8.149,-2.894],[-8.141,-.095]],6.539,street,.924],
   [[[15.296,.324],[15.318,-3.415],[16.114,-5.512],[17.594,-6.443],[18.431,-6.874],[18.355,-10.496],[18.921,-12.147]],7.84,street,.964],
   [[[20.628,-.019],[20.718,-3.386],[21.458,-5.273],[20.111,-6.046],[19.035,-7.103],[18.783,-10.019]],7.892,street,.889],
   [[[1.791,1.193],[1.742,-2.237],[3.447,-4.984],[4.97,-5.142],[5.492,-6.876]],8.792,street,1.09],
   [[[9.965,-9.921],[8.186,-10.64],[6.811,-12.273],[6.588,-14.69],[5.673,-14.861]],7.671,street,.85],
   [[[-5.163,-18.421],[-3.184,-18.397],[.521,-18.767],[3.228,-19.222],[5.118,-18.394],[8.179,-16.471]],8.493,lower,.789],
   [[[9.83,-19.12],[10.26,-17.871],[10.091,-13.478],[9.127,-10.681],[9.196,-9.219],[11.428,-9.149],[13.531,-8.867],[13.942,-7.736],[15.144,-7.635]],9.524,lower,.804],
   [[[9.453,-21.789],[14.491,-22.252],[20.704,-22.479],[22.344,-24.775],[22.842,-31.768],[22.819,-35.749]],9.191,lower,.763],
   [[[3.059,-18.332],[3.149,-21.374],[2.978,-22.337],[.593,-24.741],[-1.473,-25.083],[-1.474,-27.041],[-1.421,-29.627],[-1.639,-36.041],[-1.721,-41.997],[2.618,-42.15]],11.538,lower,.813]
 ]
 function visitors(aisle){
   for(let [q,g,y,p]of paths)aisle('paramount',q.map(a=>portal(...a)),g,y,p,.079,y+1.655)
   aisle('paramount',[[.572,.081],[.673,-3.412],[.313,-5.13],[-1.671,-6.883],[-1.671,-7.58]].map(a=>office(...a)),10.94,street,.98,.073,street+1.655)
 }
 const stops=[[1,street,'Rock Shop'],[-1,lower,'Cafe and Live Room'],[2,marquee,'Marquee terrace']]
 const guest={site:'paramount',name:'Hard Rock Cafe',x:0,z:0,eye:lower+1.247,
   gate:[...portal(reserved[0],-38.922),lower],yaw:-H,pitch:.176,fov:76}
 ;[guest.x,guest.z]=portal(...reserved)
 let datum
 place.init=function(k,b){
   datum=k.height?.(b.x,b.z)??0
   moving(k,datum)
   this.spectators=staff
   const [x,z]=portal(carX,carZ)
   const list=this.lifts=[]
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     if(i===j)continue
     const [fromFloor,y,landingLabel]=stops[i],[toFloor,h,name]=stops[j]
     list.push({x,z,y,fromFloor,toFloor,landingLabel,name,duration:3.791,
       bank:'Hard Rock Cafe',building:'Paramount Building',r:.984,
       to:{x,z,y:h,yaw:j===2?3.112:j===1?4.102:3.476,pitch:.079,fov:74}})
   }
 }
 const vis=new WeakMap()
 place.prepareView=function(group,eye,o){
   const [X,Z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y,[x,z]=front(X,Z)
   let mask=1
   if(y<13&&y> -6.22&&x> -48&&x<49&&z> -20.1&&z<69)mask|=2
   if(y<12.148&&y>-.521&&x> -24.98&&x<68.767&&z> -18.219&&z<57.712)mask|=64
   if(y<3.927&&x> -10.1&&x<42.21&&z> -53.717&&z<8.216)mask|=4
   if(y<3.927&&x> -10.1&&x<42.21&&(z< -12.178||y<-.167))mask|=8
   if(y>-.72&&y<18.72&&X> -26.91&&X<51.41&&Z> -16.48&&Z<79.88)mask|=16
   if(y>2.74&&y<25.29&&z> -14.19&&z<43.712&&x> -24.412&&x<26.173)mask|=32
   let p=vis.get(group)
   if(!p){
      const batch=[]
      for(let m of group.children){
        let tag=m.material?.userData?.pmRoom
        if(tag)batch.push([m,tag])
      }
      vis.set(group,p={mask:0,batch})
   }
   if(p.mask!==mask){
     for(let [m,i]of p.batch)m.visible=!!(mask&(1<<i))
     p.mask=mask
   }
 }
 const W=1024,D=1024,cards={
   full:[0,0,W,D],arch:[0,0,512,151],script:[0,151,512,143],concert:[512,0,512,216],
   grille:[512,216,288,218],crew:[800,216,224,218],set:[512,434,512,78]
 }
 const words=[
   ['house','1501 BROADWAY'],['theater','PARAMOUNT'],['lids','lids'],['cafe','C A F E'],
   ['newyork','NEW YORK'],['shop','ROCK SHOP'],['bells','TACO  BELL'],['access','ELEVATOR'],
   ['down','CAFE  •  DOWNSTAIRS'],['up','BROADWAY  •  EXIT'],['bar','MAIN  CAFE'],['marquee','MARQUEE'],
   ['club','LIVE  ROOM'],['hall','NEW YORK  ROOM'],['cantina','C A N T I N A'],['order','ORDER  HERE'],
   ['pickup','PICKUP'],['welcome','WELCOME'],['mobile','MOBILE  &  DELIVERY'],['desk','RECEPTION'],
   ['vip','SKY  LOBBY'],['bar43','BUBBA  GUMP'],['lift','3  •  LOBBY'],['stage','STAGE'],
   ['drum','SOUTHBOUND'],['hours','TIMES SQUARE'],['gift','COLLECTION'],['nyc','NYC'],
   ['treble','TREBLE'],['rhythm','RHYTHM'],['tickets','MERCHANDISE'],['guitar','FRET  •  1962']
 ]
 for(let i=0;i<4;i++)cards['art'+i]=[i*128,294,128,218]
 words.forEach(([id],i)=>cards[id]=[256*(i%4),512+64*floor(i/4),256,64])
 function signs(k,ready){
   if(k.shared.paramountPrint){ready();return}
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
   function patch(points,col){
     c.beginPath();c.moveTo(...points[0]);for(let a of points.slice(1))c.lineTo(...a)
     c.closePath();c.fillStyle=col;c.fill()
   }
   function title(value,x,y,w,h,col,face='Arial',weight='bold'){
     c.save();c.translate(x,y)
     c.font=weight+' '+h+'px '+face;c.textAlign='center';c.textBaseline='middle'
     c.scale(w/max(1,c.measureText(value).width),1);c.fillStyle=col;c.fillText(value,0,h*.034)
     c.restore()
   }
   function vintage(){
     card('arch',()=>{
       c.translate(256,290)
       const word='Paramount'
       for(let i=0;i<word.length;i++){
         const a=(i-4)*.21
         c.save();c.rotate(a)
         title(word[i],0,-238,52,i?69:84,light,'Georgia','bold italic')
         c.restore()
       }
     })
     card('script',()=>{
       c.translate(256,73);c.rotate(-.061)
       title('Hard Rock',0,-2,461,114,light,'Georgia','bold italic')
       c.beginPath();c.moveTo(-212,49);c.bezierCurveTo(-36,15,137,54,218,42)
       c.lineWidth=3;c.strokeStyle=light;c.stroke()
     })
   }
   function concert(){
     card('concert',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,indigo,'#211348',ink,'#843949'))
       for(let i=-1;i<17;i++){
         const x=i*38
         line(x,0,x-91,211,i%2?3:8,i%2?'#5889fe88':'#ff788233')
       }
       for(let s of S){
         const x=256+s*181
         disk(x,102,65,71,ink)
         for(let j=0;j<7;j++)disk(x,102,61-7*j,69-7*j,j%2?ink:'#333244')
         disk(x,102,25,28,s>0?red:blue);disk(x,102,5,6,light)
       }
       rect(0,57,w,101,'#110817a8')
       title('B R O A D W A Y   •   N Y C',253,33,193,17,gold)
       title('NIGHT SHIFT',258,112,392,67,'#2f325f','Arial','italic 900')
       title('NIGHT SHIFT',254,108,392,67,ivory,'Arial','italic 900')
       title('L I V E    T O N I G H T',255,184,253,25,light)
     })
     card('set',(w,h)=>{
       rect(0,0,w,h,ivory)
       title('ROCK  YOUR  NIGHT  •  HARD  ROCK  CAFE',255,39,442,23,ink)
       for(let x of [17,495])disk(x,39,7,7,red)
     })
   }
   function glasswork(){
     card('grille',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,'#c89141','#ede2ad','#b87534'))
       for(let i=0;i<21;i++)line(0,i*12,288,17+i*12,1.68,'#764211')
       disk(144,144,136,137,'#81441b');disk(144,144,131,133,gold)
       disk(144,144,117,116,'#182a69');disk(144,144,97,97,ivory)
       for(let j=-8;j<=8;j++){
         const a=j*.19,x=144+105*sin(a),y=144-105*cos(a)
         patch(Array.from({length:10},(_,i)=>{
           const v=i*PI/5,r=i%2?3:7
           return [x+r*sin(v),y-r*cos(v)]
         }),gold)
       }
       patch([[64,168],[109,103],[122,119],[154,75],[222,165]],'#887350')
       patch([[105,136],[154,75],[175,105],[151,96],[147,122],[136,107]],light)
       line(23,181,264,181,7,'#884621')
       title('Paramount',141,147,157,36,'#734310','Georgia','bold italic')
       title('Building',153,171,127,26,'#512609','Georgia','italic')
     })
     card('crew',(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,indigo,teal,pink))
       disk(150,59,37,37,gold)
       for(let j=0;j<15;j++){
         const v=71+57*abs(cos(j*2.171))
         rect(15*j,v,13,h-v,ink)
         for(let b=0;b<4;b++)rect(15*j+3,v+5+b*9,7,5,b%2?gold:blue)
       }
       title('N Y C',109,156,168,47,ivory,'Georgia')
       title('WEST 43 • LIVE',111,192,127,17,light)
     })
   }
   function sleeve(i){
     const sets=[[indigo,pink,gold],['#102c34',teal,ivory],[ink,red,blue],['#681d24',gold,ivory]]
     const [bg,spot,edge]=sets[i]
     card('art'+i,(w,h)=>{
       rect(0,0,w,h,gradient(0,0,w,h,bg,spot,bg))
       if(i===0){
         for(let j=0;j<14;j++)line(-62+j*9,0,131+j*4,222,j%2?2:4,'#ffffff26')
         disk(64,97,54,54,ink)
         for(let j=0;j<17;j++)disk(64,97,54-2*j,54-2*j,j%2?ink:'#2b2634')
         disk(64,97,21,21,spot);disk(64,97,5,5,ivory)
       }else if(i===1){
         disk(88,72,27,27,gold)
         for(let j=0;j<15;j++){
           const x=j*9,v=78+45*abs(sin(j*2.47))
           rect(x,v,8,80,ink)
           for(let k=0;k<5;k++)rect(x+2,v+3+k*6,2,3,(k+j)%3?edge:teal)
         }
         for(let x of [25,93]){
           rect(x,77,4,82,bg)
           rect(x-3,75,10,8,ivory)
           for(let j=0;j<14;j++)line(x,83,j*10,149,1,'#e7cea5aa')
         }
         rect(0,147,128,3,ivory)
       }else if(i===2){
         for(let j=0;j<16;j++){
           const v=(j*2.331)%5.4
           line(61,88,61+122*cos(v),88+131*sin(v),3,j%2?ink:'#ffd69959')
         }
         for(let s of S){
           disk(64+s*24,106,25,29,ink)
           disk(64+s*24,106,20,24,edge)
           disk(64+s*24,106,14,17,ink)
         }
         rect(54,41,19,66,ink);rect(61,39,6,69,ivory)
         rect(47,107,34,6,ivory)
         for(let i=0;i<5;i++)rect(54,58+i*8,21,2,edge)
       }else{
         rect(12,35,104,122,ivory);rect(17,41,94,112,bg)
         for(let j=0;j<14;j++)line(21+j*6,47,85+j,89,3,'#ffbb6888')
         title('SAT',65,74,74,34,edge,'Georgia')
         title('08',65,115,74,49,ivory,'Georgia')
         rect(11,137,107,16,gold)
         title('M A T I N E E',65,146,81,9,bg)
         for(let v of [61,93,131])for(let u of [12,116])disk(u,v,4,4,bg)
       }
       for(let d of S)line(16,98+d*67,112,98+d*67,2,edge)
       title(['WEST 43','CANAL','ORBIT','REDLINE'][i],65,19,94,19,edge)
       title(['AFTER','ECHO','N.Y.C.','LATE'][i],64,182,97,27,light,'Arial','900')
       title('L I V E    I N    N E W  Y O R K',63,205,94,7,light)
     })
   }
   function text(start){
     for(let i=start;i<start+6&&i<words.length;i++){
       const [key,v]=words[i]
       card(key,(w,h)=>{
         let serif=i===0||i===1||i===2||i===18||i===19||i===20
         const size=v.length>=15?37:v.length>10?42:51
         title(v,w*.5,h*.5,v.length<5?195:231,size,light,serif?'Georgia':'Arial',i===2?'italic bold':'bold')
       })
     }
   }
   let data
   const piece=64
   function contactSheet(start){
     // One-channel couch, table and chair shadows. They are evaluated
     // once from the collision rectangles, not per light or per frame.
     if(k.shared.pmContact)return
     const T=k.T,N=384
     data??=new Uint8Array(N*N).fill(255)
     const end=min(occupied.length,start+piece)
     for(let i=start;i<end;i++){
       const [x,z,w,d,c,s]=occupied[i]
       const a=(x+10)*6,b=(z+55)*6,W=(w-.132)*6,D=(d-.132)*6
       const r=max(W,D)+4
       for(let j=max(0,floor(b-r));j<=min(N-1,b+r);j++){
         const v=j-b+.5
         for(let i=max(0,floor(a-r));i<=min(N-1,a+r);i++){
           const u=i-a+.5,dx=max(0,abs(c*u-s*v)-W+.69),dz=max(0,abs(s*u+c*v)-D+.69)
           const shade=1-.769*clamp(1-(dx*dx+dz*dz)/17.1)
           data[j*N+i]=round(data[j*N+i]*shade)
         }
       }
     }
     if(end<occupied.length)return
     const m=new T.DataTexture(data,N,N,T.RedFormat)
     m.minFilter=m.magFilter=T.LinearFilter
     m.name='1501 Broadway • seat and desk shadows'
     m.needsUpdate=true;k.shared.pmContact=m
   }
   k.phases(function inkBase(){tex=k.tex(W,D,brush=>{c=brush;rect(0,0,W,D,'#000')})},
     ...Array.from({length:ceil(occupied.length/piece)},(_,i)=>function furnitureShade(){contactSheet(i*piece)}),
     vintage,concert,glasswork,...[0,1,2,3].map(i=>function album(){sleeve(i)}),
     ...[0,6,12,18,24,30].map(i=>function lettering(){text(i)}),
     function print(){
       if(k.shared.paramountPrint){tex.dispose();return}
       tex.name='1501 Broadway • Theatre signs, sheet music and record art'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.paramountPrint=tex
     },ready)
 }
 const tempo=112/60
 function surface(k,id,clear,origin){
   const key='pmClub'+id+(clear?'Glass':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T
   const mat=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:clear,depthWrite:!clear,fog:true,vertexColors:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       art:{value:k.shared.paramountPrint},contact:{value:k.shared.pmContact},room:{value:id},roomFrame:{value:origin.clone().invert()}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 roomFrame;
       uniform float clock;
       varying vec2 st;
       varying vec3 p,n,color0,world;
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
         // Tread geometry advances one full pitch. Exactly 42 pitches
         // between the combs means the reset is invisible at either end.
         if(st.x>=39.&&st.x<41.){
           float move=mod((st.x<40.?1.:-1.)*clock*.812,.385714286);
           vec3 shift=vec3(move,min(move*.578518519,9.428-p.y),0.);
           w.xyz+=shift*mat3(roomFrame);p+=shift;
         }
         if(st.x>=43.&&st.x<52.){
           float beat=clock*1.866666667,tag=floor(st.x);
           float period=beat*6.2831853;
           float actor=p.x<2.57?0.:p.x>5.47?1.:p.z< -46.27?2.:3.;
           float swing=sin(period*.25+actor*1.731);
           float strike=cos(period-.147);
           vec3 dsp=vec3(0.);
           if(tag>=44.){
             dsp.x=.039*swing;
             dsp.y=-.019*strike;
           }
           if(tag==45.||tag==50.){
             dsp.y+=.024*sin(period-.582);
             dsp.z=.019*strike;
           }
           if(tag==46.){
             float weight=clamp((p.z+45.273)*2.974,0.,1.);
             dsp.y+=.087*sin(period*2.)*weight;
             dsp.x-=.024*cos(period)*weight;
           }
           if(tag==47.){
             float reach=clamp((p.x-4.333)*2.389,0.,1.);
             dsp.y+=reach*.194*sin(period*.5-.082);
             dsp.z+=reach*.132*swing;
           }
           if(tag==48.||tag==49.){
             float arm=tag==48.?1.:-1.;
             float weight=clamp((p.z+47.741)*1.647,0.,1.);
             dsp.y+=weight*(.057-.167*arm*cos(period*.5));
             dsp.x+=.037*weight*sin(period*arm);
           }
           w.xyz+=dsp*mat3(roomFrame);p+=dsp;
         }
         if(st.x>=31.&&st.x<32.){
           float arm=sign(p.x-3.916);
           float width=sin(clock*1.466+p.z*2.163+arm*.54)*.678;
           vec3 swing=vec3(width*(1.-st.y),0.,.123*width);
           w.xyz+=swing*mat3(roomFrame);p+=swing;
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
       uniform sampler2D art,contact;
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
         // MSAA edge samples can extrapolate UV past a full card by
         // a fraction of a pixel. Never let that switch a translucent
         // beam to its opaque neighboring material.
         ${clear&&id===3?'if(st.x>30.){type=31.;uv.x=st.x-31.;}':''}
         vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 eye=normalize(mat3(roomFrame)*(cameraPosition-world));
         vec3 R=reflect(-eye,normal),a=abs(normal);
         float facing=abs(dot(normal,eye)),fres=pow(1.-min(1.,facing),3.);
         vec2 plane=a.y>.723?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float gr=rng(floor(plane*327.03));
         float beat=clock*1.866666667;
         float hit=1.-smoothstep(.023,.417,fract(beat));
         float turn=beat*.349;
         vec3 candle=vec3(1.,.669,.286),blue=vec3(.297,.534,1.),red=vec3(1.,.129,.169);
         vec3 fill=vec3(.438,.525,.684)*(.828+.469*normal.y);
         fill+=vec3(.918,.728,.516)*max(0.,dot(normal,normalize(vec3(-.628,.714,.313))));
         float west=spot((p.z+4.)*.211);
         float low=p.y+5.913;
         float stage=spot((p.z+44.736)*.116);
         float bar=spot((p.x-18.921)*.343)*spot((p.z+30.61)*.155);
         vec3 mood=show(beat,p.x*.144);
         vec2 office=p.zx+vec2(24.729,12.39);
         if(room==1.){
           float door=spot(p.z*.287);
           float fixture=spot(length(fract((p.xz+.396)*.399)-.5)*4.);
           fill=vec3(.513,.42,.336)+candle*(.189+.763*fixture);
           fill+=blue*door*.523+red*.655*spot(p.x*.347);
           fill+=candle*west*.329*(.5+.5*normal.y);
         }else if(room==2.||room==3.){
           float spread=spot(length(fract((p.xz+.174)*.381)-.5)*3.714);
           float warm=.351+.527*spread+.347*spot((low-1.46)*.894);
           fill=vec3(.089,.071,.102)+candle*warm*(room==3.?.657:.88);
           fill+=bar*(.657*blue+vec3(.124,.097,.31));
           fill+=stage*(.497+.471*hit)*mood;
           fill+=red*.456*spot((p.z+18.)*.512);
           fill*=.714+.348*normal.y+.232*abs(normal.z);
         }else if(room==4.){
           float pool=spot(length(fract((office+.576)*.248)-.5)*3.);
           fill=vec3(.471,.432,.387)+candle*(.469+.722*pool);
           fill+=blue*.456*spot(office.y*.216);
           fill+=candle*.69*spot((abs(office.x)-2.981)*1.362);
           fill*=.82+.097*normal.y;
           if(p.y<.221){
             float occlusion=spot((abs(office.x-4.059)-1.47)*1.21)*spot((office.y-5.)*.427);
             fill*=1.-.629*occlusion;
           }
         }else if(room==6.){
           float row=spot(length(fract(p.xz*.497)-.5)*5.181);
           fill=vec3(.676,.643,.81)+vec3(.44,.329,.588)*row;
           fill+=blue*.191*spot(p.z*.276)+vec3(.171)*normal.y;
         }else if(room==5.)fill+=candle*.567*spot(p.z*.391);
         else if(room==0.){
           float canopy=spot((p.y-3.917)*.823)*spot(p.x*.138);
           fill+=red*.669*canopy+candle*.58*canopy;
         }
         vec3 col=color0*fill*(.918+.135*gr);
         float alpha=1.;
         float shine=spot((abs(R.y)-.197)*13.281);
         if(type==1.||type==8.||type==34.){
           float stripes=noiseR(plane*vec2(112.51,.239));
           float sky=smoothstep(-.32,.58,R.y);
           vec3 view=mix(vec3(.091,.066,.081),vec3(.721,.826,.944),sky);
           float reflected=spot((abs(R.x)-.21)*23.46)+shine;
           if(room>0.)view*=candle*1.18;
           float brushed=.379+.39*stripes+.211*gr;
           col=mix(col,color0*view,.47+fres*.36);
           col+=color0*(.121+.834*reflected)*brushed+view*brushed*.143;
           if(type==8.)col+=candle*(.31+.29*reflected);
           if(type==34.)col=mix(col,view*brushed,.315);
         }else if(type==2.)col=color0*(1.516+.278*wave(p.x+.337*p.z));
         else if(type==3.||type==38.){
           vec2 m=plane*.813;
           vec2 v=p.xz+R.xz*3.94;
           float lamp=spot(length(fract(v*.313)-.5)*16.441);
           float line=spot((abs(v.y+24.729)-2.846)*6.312);
           col=marble(plane,col)*(1.-tile(m,.003)*.319);
           col+=candle*(lamp*.691+line*.317)+(.091+.184*fres)*fill;
           if(type==38.)col*=vec3(.329,.369,.487);
           if(room==4.&&abs(normal.y)<.35&&type==38.){
             vec2 veinPlane=plane*vec2(.72,2.044);
             float veins=pow(wave(veinPlane.y*7.418+noiseR(veinPlane*2.977)*2.815),31.);
             col+=vec3(.102,.089,.076)*veins;
           }
         }else if(type==4.){
           vec2 q=mat2(.7071,-.7071,.7071,.7071)*plane;
           vec2 tile0=q*1.24,cell=floor(tile0);
           vec2 w=mod(cell.x+cell.y,2.)<1.?q:q.yx;
           vec2 boards=w*vec2(1.24,7.44);
           float grain=noiseR(w*vec2(4.621,119.02));
           float knot=noiseR(w*vec2(1.74,61.54));
           col*=.694+.342*rng(floor(boards))+.238*grain+.175*knot;
           col*=1.-tile(boards,.018)*.241;
           vec3 r=p+R*(2.834/max(.144,R.y));
           float spill=spot((r.z+45.111)*.268);
           col+=show(beat,r.x*.613)*spill*stage*(.201+.226*hit);
           float hue=spot(length(fract(r.xz*.639)-.5)*12.);
           vec2 lights=fract((r.xz+vec2(6.829,25.183))/vec2(3.644,3.117)+.5)-.5;
           float lamp0=spot(length(lights*vec2(16.312,8.816)));
           col+=blue*bar*(hue+.051)*.527+candle*(lamp0+.021)*.139;
           float darken=1.-.618*spot((abs(p.x-18.914)-2.17)*4.712)*bar;
           col*=darken;
           if(room==2.||room==3.){
             vec2 shadow=(p.xz+vec2(10.,55.))/64.;
             col*=.24+.76*texture2D(contact,shadow).r;
           }
         }else if(type==41.){
           vec2 cloth=mat2(.707,.707,-.707,.707)*plane*72.;
           col*=.67+.185*wave(cloth.x)+.191*wave(cloth.y)+.213*gr;
           col+=fill*(.046+.087*shine+.183*fres);
         }else if(type==42.){
           vec3 r=p+R*(2.417/max(.144,R.y));
           float grain=noiseR(plane*vec2(47.9,3.4));
           float neon=spot(length(fract((r.xz+.186)*.856)-.5)*6.);
           vec3 lamps=mix(candle,vec3(.61,.65,1.74),clamp(bar*2.,0.,1.));
           col*=.612+.547*grain+.121*gr;
           col+=lamps*(.071+neon*.86+.549*fres);
           col+=mood*(.181+.417*hit)*spot((r.z+45.)*.274);
         }else if(type==5.){
           float oak=noiseR(plane*vec2(.846,65.159));
           float coat=noiseR(plane*vec2(5.624,153.9));
           col*=.622+.419*oak+.279*coat;
           col+=fill*(.021+.116*fres)*(.781+.354*coat);
         }else if(type==6.||type==7.){
           col*=.773+.429*gr;
           col+=fill*(.01+.183*fres+shine*(type==7.?.081:.028));
         }else if(type==9.||type==28.){
           // One skyline trace for both the clear and backed panes.
           // Two call sites inline the entire opposite block twice.
           col=theatre(R,normal,eye,facing);
           if(type==28.){
             vec2 frames=plane*vec2(.894,.368);
             float roomLamp=step(.657,rng(floor(frames)));
             col=mix(vec3(.071,.04,.047)+roomLamp*.075*candle,col,.384+.463*fres);
             col+=candle*.124*shine;
           }else{
             if(room>0.)col=mix(col,candle*.427,.417);
             col+=candle*(.084+.133*shine);
             alpha=.067+.367*fres+.011*gr;
           }
         }else if(type>=10.&&type<=16.){
           vec3 paper=texture2D(art,uv).rgb;
           if(type==10.||type==11.)col=paper*(type==11.?vec3(1.734):fill);
           else{
             if(paper.r<.184)discard;
             col=type==12.?vec3(1.672,1.619,1.467):type==13.?candle*1.84:
                 type==14.?vec3(.013,.01,.018):type==15.?blue*1.824:red*1.874;
           }
         }else if(type==17.){
           vec2 chips=plane*57.271;
           float speck=step(.956,rng(floor(chips)));
           float anti=smoothstep(.413,1.224,length(fwidth(chips)));
           float pigment=mix(speck,.044,anti);
           col*=.584+.122*gr+.143*noiseR(plane*2.735);
           col+=vec3(.176,.094,.065)*pigment;
           vec3 r=p+R*(3.531/max(.164,R.y));
           col+=candle*spot(length(fract(r.xz*.354)-.5)*14.8)*.126;
           col+=red*spot(r.x*.782)*.137;
         }else if(type==18.||type==19.){
           col*=type==18.?(.62+.42*wave(plane.x*53.721)):(1.-.45*tile(plane*.939,.024));
         }else if(type==20.){
           col=show(beat,3.817*p.x+.479*p.z)*(1.663+.839*hit);
         }else if(type==21.){
           float age=mod(beat,32.);
           float pane=step(16.,age);
           vec3 poster=texture2D(art,uv).rgb;
           float sweep=spot((fract(uv.x*.71-age*.073)-.43)*22.);
           col=poster*(1.398+.617*hit)+mood*(sweep*.536+.087);
           col*=mix(vec3(.816,.946,1.04),vec3(1.18,.877,.836),pane);
           col*=1.-tile(plane*31.,.054)*.134;
         }else if(type==22.||type==23.){
           float dir=type==22.?1.:-1.;
           float step0=(office.y-clock*.812*dir)/.382;
           float end=abs(fract(step0)-.5);
           col*=.527+.46*wave(office.x*387.11);
           col=mix(col,candle*.791,smoothstep(.395,.464,end));
           col+=vec3(.116)*shine;
         }else if(type==39.||type==40.){
           vec2 slat=vec2(office.x*72.,(office.y-10.093-(type==39.?1.:-1.)*clock*.812)/.385714286);
           float stripe=1.-smoothstep(.011,.049,abs(fract(slat.y+.5)-.5));
           float grain=wave(slat.x*6.2832);
           col*=.761+.419*mix(grain,.5,smoothstep(.22,.88,fwidth(slat.x)));
           col=mix(col,vec3(.818,.552,.109),stripe*step(.69,normal.y));
           col+=vec3(.071)*shine;
         }else if(type==24.||type==25.){
           float mark=fract((office.y-(type==24.?1.:-1.)*clock*.812)*.416);
           col+=vec3(.164)*smoothstep(.971,.997,mark)+fres*.146;
         }else if(type==26.){
           vec2 d=uv-.5;float r=length(d);
           if(r>.495)discard;
           float pulse=wave(p.x*1.563+p.y*1.357+p.z*.641-clock*3.674);
           col=color0*(1.269+1.335*pulse)*(1.-smoothstep(.299,.557,r));
           col+=vec3(.968)*spot(length(d-.041)*7.363);
         }else if(type==27.){
           float rough=noiseR(plane*8.32);
           col*=.743+.228*rough+.207*gr;
           col+=.031*fill*fres;
         }else if(type==29.){
           float fold=.423+.57*wave(p.x*18.71+sin(p.y*.537));
           col*=fold;
           col+=stage*mood*(.226+.31*hit)*fold;
         }else if(type==30.){
           col=color0*(1.261+.415*wave(plane.x*8.81-clock*2.381));
         }else if(type==31.){
           // Light shafts use analytic falloff and read no depth copy.
           float r=abs(uv.x-.5)/(.011+.468*(1.-uv.y));
           if(r>1.)discard;
           col=show(beat,.537*p.x+.498*p.z)*1.847;
           alpha=(1.-smoothstep(.271,.974,r))*(.024+.176*uv.y)*(.617+.347*hit)*smoothstep(0.,.143,uv.y);
         }else if(type>=43.&&type<52.){
           float edge=pow(1.-facing,2.9);
           vec3 wash=show(beat,p.x*.204+.791);
           float key=max(0.,dot(normal,normalize(vec3(-.32,.714,.684))));
           col=color0*(.386+.702*key+candle*.401+wash*(.38+.333*hit));
           col+=wash*edge*.354+candle*.134*shine;
           if(type==50.)col*=.924+.138*hit;
         }else if(type==52.){
           vec2 q=vec2(uv.x,uv.y);
           float lane=floor(q.x*27.);
           float meter=wave(.564*lane+turn*3.15)*.363+.128+hit*.281+.192*wave(lane*2.-turn*2.);
           float led=step(.182,fract(q.x*27.))*step(.233,fract(q.y*17.));
           col=(.146+1.81*step(q.y,meter))*show(beat,.187*lane-1.393)*led;
           col+=vec3(.013,.013,.034);
         }else if(type==53.){
           vec3 r=p+R*(2.397/max(.211,R.y));
           float ring=spot(length(fract((r.xz-.27)*.37)-.5)*8.12);
           col*=.732+.233*noiseR(plane*vec2(71.,1.773));
           col+=show(beat,r.x*.615)*(ring*.478+.121+.103*fres+.142*hit);
           col+=vec3(.275)*spot((r.z+49.)*.658);
         }else if(type==55.){
           float r=wave(length(plane)*63.);
           col=color0*(.773+.349*r);
           col+=mood*(.061+.111*hit)*r;
         }else if(type==61.||type==62.){
           vec2 cloth=vec2(p.x+.411*p.z,-p.y);
           float edge0=type==61.?abs(fract(uv.y)-.5):.35;
           float fold=cloth.x*82.+1.69*sin(cloth.y*9.314+cloth.x*19.43);
           float pleat=wave(fold)*.31+.46*wave(fold*.47);
           float hem=type==61.?smoothstep(.367,.385,edge0):.02;
           float ripple=.093*wave(fold*1.831+cloth.y*51.573);
           float knit=.065*noiseR(cloth*vec2(158.1,91.201));
           float dark=.594+.574*pleat+ripple+knit;
           col*=dark*(1.-.287*hem);
           col+=fill*fres*.068+color0*shine*.026;
         }else if(type==56.||type==57.){
           // Original abstract banners, repeated as a family on 43rd.
           vec2 q=uv*vec2(1.,3.66);
           vec2 v=mat2(.707,.707,-.707,.707)*q;
           float step0=floor(v.x*2.)+floor(v.y*2.);
           float r=length(fract(v*2.)-.5);
           vec3 purple=vec3(.213,.037,.589),teal=vec3(.036,.698,.681);
           vec3 citrus=vec3(1.,.624,.117),rose=vec3(.924,.089,.484);
           col=mix(purple,teal,step(.18,fract(step0*.441)));
           col=mix(col,mix(citrus,rose,step(.35,fract(step0*.616))),step(r,.345));
           if(q.y>2.42)col=mix(rose,purple,step(q.y,3.582-q.x*1.44));
           if(q.y>1.199&&q.y<2.419)col=vec3(.169,.042,.263)+purple*.44;
           if(type==57.)col*=vec3(.71,.83,.92);
           col*=.742+.114*gr+.442*wave(p.z*.31+clock*1.121);
         }else if(type==58.){
           vec2 q=uv*vec2(2.63,1.64);
           vec3 a=vec3(.211,.076,.519),b=vec3(.61,.213,.472);
           float r=noiseR(q*6.143),f=wave(q.x*12.4-q.y*7.81);
           float w=wave(length(q-vec2(1.2,.9))*13.7+q.x*4.6);
           vec3 print0=mix(a,b,step(.54,r));
           print0=mix(print0,vec3(.091,.571,.681),step(.791,w));
           print0=mix(print0,vec3(.99,.711,.323),step(q.y+r,.783));
           if(f>.827)print0=mix(print0,vec3(.92,.66,.44),.86);
           if(q.y<.482+.59*r)print0*=.342;
           col=print0*(.84+.17*gr);
         }else if(type==32.){
           float grain=noiseR(plane*vec2(13.371,107.4));
           col*=.73+.454*grain;
           col+=candle*(.146*shine+.246*fres)+color0*.287;
         }else if(type==33.)col=color0*(.99+.618*wave(clock*.811+p.z));
         else if(type==36.)col=color0*(.86+1.043*wave(p.z*2.114+clock*1.922));
         gl_FragColor=vec4(clamp(col,vec3(0.),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   mat.name='Paramount • '+['Broadway','Rock Shop','foyer','cafe','sky lobby','marquee','cantina'][id]+(clear?' • glass':'')
   mat.userData.pmRoom=id
   mat.userData.noShadow=clear||id>0
   if(clear)mat.forceSinglePass=true
   if(id===0){
     if(clear)window.BroadwayMeshes.streetGlass(k,mat,'Paramount')
     else window.CityLocalGlass?.(k,mat,true) // backed panes use type 28
   }
   return mat
 }
 const cut=rect(-stairWidth*.5-.014,bottom-.072,stairWidth*.5+.014,stairTop+.017)
 const outline=[[-6.427,-3.873],[13.873,-3.873],[13.873,-1.603],[33.236,-1.603],
    [33.236,-10.495],[14.313,-10.495],[14.313,-20.183],[39.724,-20.183],
    [39.724,-39.131],[14.367,-39.131],[14.367,-52.53],[-8.639,-52.53],[-8.639,-24.035],[-6.427,-24.035]]
 const shopPlan=[[-4.694,.046],[4.694,.046],[4.694,-4.329],[13.67,-4.329],
    [13.67,-16.462],[-12.374,-16.462],[-12.374,-1.021],[-6.399,-1.021],[-6.399,-4.329],[-4.694,-4.329]]
 function contour(t,line,u,v,c,f=0){
   const T=t.T,h=line.map(([x,y])=>new T.Vector2(x,y))
   const faces=T.ShapeUtils.triangulateShape(h,[]).flat()
   t.mesh(line.flatMap(([x,y])=>u(x,y)),faces,c,f)
   t.mesh(line.flatMap(([x,y])=>v(x,y)),faces.slice().reverse(),c,f)
   const points=[...line,line[0]]
   t.join(points.map(([x,y])=>u(x,y)),points.map(([x,y])=>v(x,y)),c,f)
 }
 function bulbs(t,points,col=warm,f=26,a=0,flat=false){
   const V=[],I=[],UV=[]
   for(let [x,y,z,r]of points){
     const j=V.length/3
     for(let [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       V.push(x+u*cos(a)*r,y+(flat?0:v*r),z-u*sin(a)*r+(flat?v*r:0))
       UV.push(.5+.5*u,.5+.5*v)
     }
     I.push(j,j+1,j+2,j+2,j+3,j)
   }
   if(I.length)t.mesh(V,I,col,f,UV,'full')
 }
 function frame(t,key,x,y,z,w,h,a=0,style=0){
   const {G,B,image,trim}=t
   G(x,y,z,a,()=>{
     B(0,0,.057,w,h,.122,ink,7)
     trim(0,0,.131,w,h,style?brass:alum,1,.061,.052)
     image(key,0,0,.128,w-.138,h-.138,0,style?10:11)
     if(style){
       B(0,-h*.5-.147,.069,w*.61,.143,.029,brass,8)
       image('gift',0,-h*.5-.143,.088,w*.382,.081,0,14)
     }
   })
 }
 function car(t,y,text){
   const {G,B,R,image}=t
   G(carX,y,carZ,PI,()=>{
     B(0,1.83,-1.387,2.932,3.661,.881,navy,7)
     B(0,1.677,-.894,2.49,3.314,.157,brass,1)
     B(0,1.389,-.808,2.104,2.726,.154,black,1)
     for(let s of S){
       B(.486*s,1.337,-.731,.934,2.634,.097,silver,34)
       for(let j=0;j<3;j++)B(.489*s,1.232+j*.033,-.673,.921,.014,.023,brass,1)
       B(1.112*s,1.531,-.721,.078,2.992,.099,gold,8)
       B(1.323*s,1.513,-.919,.168,.626,.108,steel,1)
       for(let i=0;i<2;i++)R(1.322*s,1.41+i*.194,-.867,1.322*s,1.41+i*.194,-.832,.047,i?cyan:warm,2,8)
     }
     B(0,2.958,-.697,2.099,.401,.134,coal,7)
     B(0,2.718,-.702,2.114,.053,.167,warm,2)
     image('access',0,2.962,-.612,1.849,.241,0,13)
     image(text,0,3.478,-.917,2.072,.203,0,12)
     B(0,.016,-.693,2.176,.032,.326,alum,1)
   })
 }
 function guitar(t,x,y,z,s,c,flat=false,bass=false){
   const pt=(u,v,d)=>flat?[x+u*s,y-d*s,z+v*s]:[x+u*s,y+v*s,z+d*s]
   const body=[[-.003,-.046],[-.073,-.036],[-.137,-.007],[-.179,.04],[-.194,.103],
     [-.171,.161],[-.118,.218],[-.109,.253],[-.121,.293],[-.137,.319],[-.124,.371],
     [-.084,.394],[-.023,.411],[.059,.404],[.114,.387],[.139,.336],[.114,.277],
     [.107,.239],[.127,.189],[.177,.143],[.19,.083],[.172,.037],[.137,-.008],[.069,-.037]]
   if(!bass)body.splice(13,3,[.067,.391],[.087,.337],[.115,.332],[.167,.353],[.149,.299],[.118,.269])
   const B=(u,v,d,w,h,b,col,f)=>t.B(...pt(u,v,d),s*w,s*h,s*b,col,f,0,flat?H:0)
   const R=(u,v,d,U,V,D,r,col,f=1,n=6)=>t.R(...pt(u,v,d),...pt(U,V,D),r*s,col,f,n)
   contour(t,body,(u,v)=>pt(u,v,.051),(u,v)=>pt(u,v,-.017),c,32)
   t.pipe([...body,body[0]].map(([u,v])=>pt(u,v,.052)),s*.006,cream,flat?2:1,5)
   B(0,.661,.034,.063,.642,.056,walnut,5)
   B(0,.64,.064,.054,.596,.009,iron,7)
   contour(t,[[-.029,.919],[-.061,1.061],[.059,1.068],[.029,.919]],
     (u,v)=>pt(u,v,.064),(u,v)=>pt(u,v,.026),bass?oak:mahogany,5)
   B(0,.141,.063,.133,.027,.022,silver,1)
   for(let v of [.224,.327]){
     B(0,v,.064,.124,.059,.024,iron,1)
     B(0,v,.079,.093,.048,.013,alum,1)
     B(0,v-.007,.089,.081,.009,.004,black,7)
   }
   for(let i=0;i<(flat?21:11);i++){
     let v=.39+.537*pow((i+1)/(flat?21:11),1.239)
     B(0,v,.071,.057,.003,.004,brass,1)
     if(i%4===2)B(0,v+.01,.074,.01,.006,.003,cream,2)
   }
   for(let k of S)for(let i=0;i<3;i++){
     const u=k*(.037+i*.004),v=.955+i*.037
     R(u,v,.047,u+k*.029,v,.047,.008,silver,1)
     B(k*.069,v,.049,.021,.026,.018,alum,1)
   }
   if(flat)for(let [u,v,key]of [[-.121,.093,'treble'],[-.112,.147,'rhythm'],[-.062,.055,'treble'],[.096,.078,'rhythm']]){
     R(u,v,.052,u,v,.066,.024,gold,8,12)
     R(u,v,.068,u,v,.083,.016,black,7,12)
     t.image(key,...pt(u,v+.029,.061),s*.054,s*.009,0,12,H)
   }
   for(let i=0;i<(flat?6:3);i++){
     const u=flat?-.023+.0092*i:-.014+i*.014
     R(u*1.37,.142,.089,u,.963,.08,flat?.00146:.00118,flat?sun:silver,flat?2:1,4)
   }
 }
 function descent(t){
   const {B,R,P,plate,edge,trim,sheet,image,k}=t
   function room(){
     plate(outline,lower,0x916743,4)
     plate(outline,-.502,coal,19,[cut])
     edges(outline,(a,b)=>{
       sheet(a,b,lower-.079,-.483,0x90583d,7)
       edge(...a,...b,w=>{
         B(0,lower+.531,.009,w,1.066,.095,walnut,5)
         B(0,lower+1.096,.034,w,.104,.149,oak,5)
         B(0,lower+.114,.041,w,.184,.162,ink,7)
         B(0,-.669,.034,w,.329,.142,brown,5)
       })
     })
     B(0,lower+.019,-19.372,11.64,.037,5.161,0xa23836,6)
     B(0,lower+.042,-19.37,11.432,.012,4.963,0x732828,6)
     edges(cut,(a,b)=>sheet(a,b,-.514,street-.031,0x392622,5))
     car(t,lower,'bar')
   }
   function run(){
     // Two straight 17-step flights and a full-width intermediate landing.
     const half=rise*steps,r=stairWidth*.5
     B(0,street-half-.144,(first+second)*.5,stairWidth,.288,landing,0x392f32,6)
     for(let n=0;n<2;n++){
       const top=n?second:stairTop,y=street-n*half,end=top-steps*dt
       for(let j=0;j<steps;j++){
         const z=top-dt*(j+.5),h=y-rise*(j+1)
         B(0,h-.134,z,stairWidth,.268,dt,0x503b3a,6)
         B(0,h-.021,z-dt*.5+.023,stairWidth-.03,.043,.055,0xc59461,1)
         B(0,h-.051,z-dt*.5-.006,stairWidth-.086,.017,.018,warm,36)
       }
       for(let d of [-1,0,1]){
         const x=d*(r-.081)
         R(x,y+.987,top,x,y+.987-half,end,d?.042:.049,alum,1,9)
         R(x,y+.963,top,x,y+.963-half,end,.028,bronze,1)
         for(let i of [0,4,8,12,17]){
           const z=top-i*dt
           R(x,y-i*rise-.122,z,x,y-i*rise+.983,z,.031,steel,1,7)
         }
         if(!d)continue
         t.join([[x,y-.165,top],[x,y-half-.165,end]],[[x,y+.849,top],[x,y-half+.849,end]],glass,9)
       }
     }
     for(let d of [-1,0,1]){
       const x=d*(r-.081)
       R(x,street-half+.987,first,x,street-half+.987,second,.042,alum,1,8)
       for(let [Z,Y,s]of [[stairTop,street,1],[bottom,lower,-1]]){
         R(x,Y+.987,Z,x,Y+.916,Z+s*.276,.044,alum,1,8)
         R(x,Y+.916,Z+s*.276,x,Y+.649,Z+s*.271,.044,alum,1,8)
       }
     }
     for(let s of S){
       B(s*(r+.199),(street+lower)*.5,-10.787,.306,6.197,10.927,0xdcb486,27)
       B(s*(r+.232),street+.174,-10.787,.441,.265,10.961,bronze,1)
       B(s*(r+.199),street+.233,-10.787,.437,.091,10.847,gold,8)
     }
     B(0,street-3.105,stairTop+.173,stairWidth+.351,6.287,.282,iron,5)
   }
   function header(){
     const y=lower+3.702,z=bottom-.281
     B(0,y,z,5.113,2.063,.112,0x592028,5)
     B(0,y,z+.069,4.86,1.531,.117,0x5f131b,7)
     trim(0,y,z+.168,4.589,1.291,brass,1,.079,.114)
     image('set',0,y-.147,z+.207,4.287,.699,0,11)
     image('welcome',0,y+.361,z+.209,1.773,.29,0,12)
     const pts=[]
     for(let s of S){
       for(let i=-17;i<=17;i++)pts.push([i*.139,y+s*.819,z+.216,.049])
       for(let i=-5;i<=5;i++)pts.push([s*2.407,y+i*.136,z+.219,.046])
     }
     bulbs(t,pts,red)
     for(let s of S){
       const x=s*2.241
       for(let i=0;i<4;i++){
         const p=-9.191-i*1.714,h=down(p)+2.213
         R(x,h,p,x-s*.119,h,p,.213,bronze,1,14)
         R(x-s*.115,h,p,x-s*.149,h,p,.176,warm,33,14)
         R(x-s*.139,h,p,x-s*.164,h,p,.141,ink,7,14)
       }
       B(s*2.449,1.875,-12.717,.386,3.728,7.286,0xe6c697,27)
       B(s*2.443,3.663,-12.68,.493,.218,7.346,cream,27)
       B(s*2.447,3.481,-12.683,.435,.05,7.313,warm,2)
       for(let i=0;i<3;i++)frame(t,'art'+(s+i+4)%4,s*2.656,1.887,-10.412-i*2.357,1.361,2.227,s*H,1)
     }
     B(0,1.853,-16.338,4.541,3.767,.142,0xe5be8f,27)
     B(0,1.129,-16.197,4.276,1.248,.257,wine,5)
     B(0,1.08,-16.046,4.024,.967,.115,black,7)
     image('set',0,1.07,-15.968,3.846,.681,0,11)
     B(0,2.149,-16.212,2.731,1.067,.189,mahogany,5)
     image('script',0,2.119,-16.082,2.291,.729,0,13)
     const rings=[]
     for(let s of S){
       for(let j=-14;j<=14;j++)rings.push([j*.143,1.091+.561*s,-15.943,.051])
       for(let j=-3;j<=3;j++)rings.push([2.051*s,1.091+j*.149,-15.951,.049])
     }
     bulbs(t,rings,pink)
   }
   k.phases(room,run,header)
 }
 function motorcycle(t,s){
   const {B,G,R,O,pipe,profile,join}=t
   G(s*2.971,street,-7.374,s*.063,()=>{
     B(0,.121,0,1.226,.242,3.176,ink,7)
     B(0,.236,0,1.252,.089,3.223,slate,1)
     B(0,.243,0,1.279,.047,3.237,red,2)
     B(0,.306,0,1.229,.057,3.181,0x4d312b,5)
     for(let k of S){
       B(k*.566,.718,0,.029,.763,3.057,glass,9)
       B(k*.565,1.114,0,.063,.046,3.071,steel,1)
       B(0,.741,k*1.519,1.114,.751,.024,glass,9)
       B(0,1.109,k*1.519,1.14,.043,.053,silver,1)
       for(let h of S)B(k*.568,.732,h*1.515,.049,.781,.049,slate,1)
     }
     for(let j of S){
       const z=j*.873,y=.657
       const ring=(x,r)=>Array.from({length:21},(_,i)=>[x,y+r*cos(i*PI/10),z+r*sin(i*PI/10)])
       join(ring(-.088,.332),ring(.088,.332),black,6)
       for(let h of S){
         join(ring(h*.088,.332),ring(h*.089,.247),black,7)
         pipe(ring(h*.089,.244),.014,silver,1,5)
       }
       R(-.146,y,z,.146,y,z,.083,alum,1,9)
       for(let a=0;a<12;a++)R(0,y,z,.018,y+.246*cos(a*PI/6),z+.246*sin(a*PI/6),.011,silver,1,4)
     }
     for(let side of S){
       const x=side*.132
       pipe([[x,.659,-.875],[x,.616,-.021],[x,1.131,.466],[x,.94,-.611],[x,.659,-.875]],.034,iron,1)
       R(side*.138,.655,.876,side*.171,1.311,.483,.039,silver,1,7)
       R(side*.124,.681,.862,side*.137,.973,.691,.062,steel,1,7)
       R(side*.189,.599,-1.128,side*.186,.648,-.164,.073,alum,1,8)
       R(side*.19,.599,-1.151,side*.19,.603,-1.116,.049,coal,7,6)
       R(side*.249,1.38,.481,side*.356,1.63,.449,.011,alum,1)
       O(side*.357,1.638,.453,.068,.043,.034,alum,1)
       R(x,.943,-.716,x,1.027,-.613,.053,red,2,6)
       R(x,.939,.674,side*.228,.941,.687,.036,sun,2,5)
     }
     R(-.368,1.361,.46,.369,1.361,.46,.027,alum,1,8)
     O(0,1.098,.193,.228,.183,.342,s>0?0x8c1829:iron,7,0,.176,0,12)
     O(0,1.072,-.389,.242,.124,.439,0x231b1b,6,0,.08,0,11)
     B(0,.822,-.161,.384,.332,.504,steel,1,0,-.122)
     for(let i=0;i<6;i++)B(0,.731+i*.041,-.118,.43,.014,.412,alum,1)
     R(0,1.199,.496,0,1.206,.678,.119,steel,1,12)
     R(0,1.206,.675,0,1.209,.697,.093,cream,2,12)
     profile(0,1.277,.16,.051,.021,.051,silver,1)
   })
 }
 // The interior of a rack is seen edge-on from the entry, so every
 // shirt has a shoulder, folded sleeves and an asymmetric hanging hem.
 // Use a single mesh per run to keep the hardware and fabric inexpensive.
 function hangingShirts(t,items){
   const byTone=new Map()
   const strips=[[.008,.076,.038],[-.068,.242,.053],[-.186,.33,.082],
     [-.273,.272,.073],[-.312,.202,.057],[-.512,.212,.073],[-.667,.216,.093]]
   for(let [n,[x,y,z,col]]of items.entries()){
     let r=byTone.get(col)
     if(!r)byTone.set(col,r={p:[],i:[],uv:[]})
     const {p,i,uv}=r
     for(let row=0;row<strips.length;row++){
       const [v,w,d]=strips[row],a=row/(strips.length-1)
       let ring=p.length/3
       for(let j=0;j<8;j++){
         const phi=j*PI/4,u=w*sin(phi)
         const drape=.041*sin(1.793*n+j*1.839+row*.451)
         p.push(x+u+a*.026*sin(n*1.23),
           y+v+a*(drape+.022*cos(3.117*n))+.058*abs(u),
           z+d*cos(phi)+.017*sin(3.014*j+.716*n+row*.331))
         uv.push(.14+.72*j/8,.109+.782*a)
         if(row>0){
           const b=ring+j,c=ring+(j+1)%8
           i.push(b-8,b,c,b-8,c,c-8)
         }
       }
       if(!row)for(let j=1;j<7;j++)i.push(ring,ring+j,ring+j+1)
     }
     const high=y+.147
     t.R(x,y-.047,z,x,high,z,.011,alum,1,4)
     if(n%3===0)for(let h of S)t.R(x,y+.056,z,x+h*.233,y-.061,z,.011,oak,5,4)
   }
   for(let [col,{p,i,uv}]of byTone)t.mesh(p,i,col,61,uv,'full')
 }
 function rockStore(t){
   const {k,B,G,R,O,P,profile,image,plate,edge,trim,sheet,join,pipe}=t
   const floorTone=0xae3c30
   function shell(){
     plate(shopPlan,street,floorTone,17,[cut])
     plate(shopPlan,5.024,coal,19)
     edges(shopPlan,(a,b,i)=>{
       if(i===0||i===5||i===6)return
       sheet(a,b,street-.051,5.041,0xa9664c,7)
       edge(...a,...b,w=>{
         B(0,.263,-.041,w,.424,.143,iron,5)
         B(0,.468,-.068,w,.069,.129,brass,1)
         B(0,3.919,-.044,w,.812,.173,0x912129,18)
         B(0,3.515,-.057,w,.118,.212,cream,1)
         B(0,3.411,-.072,w,.041,.218,red,30)
         B(0,4.362,-.062,w,.119,.27,alum,1)
       })
     })
     for(let s of S){
       G(3.529*s,0,.045,0,()=>{
         B(0,1.919,0,2.327,3.716,.058,glass,9)
         for(let k of [-1,0,1])B(1.142*k,1.897,.023,.087,3.712,.171,iron,1)
         for(let y of [.169,1.071,2.911,3.736])B(0,y,.034,2.337,.087,.171,alum,1)
         B(0,.591,-.023,2.311,.864,.164,ink,7)
         B(0,1.943,-.036,1.918,1.782,.143,coal,7)
         image('art'+(s>0?2:3),0,1.941,.117,1.75,1.702,0,11)
         image('gift',0,.619,.083,1.466,.268,0,13)
         image('shop',0,1.873,-.141,1.682,.327,PI,12)
       })
       G(2.411*s,0,-.546,-H,()=>{
         trim(0,1.462,0,1.237,2.795,brass,1,.121,.107)
         B(0,1.472,0,1.072,2.57,.035,glass,9)
         for(let u of S){
           R(-.372,.732,u*.124,-.372,1.767,u*.124,.031,alum,1,7)
           for(let y of [.841,1.659])R(-.372,y,0,-.372,y,u*.144,.026,alum,1,7)
         }
       })
     }
     B(0,3.281,.023,4.813,.856,.189,coal,7)
     B(0,2.831,.061,4.817,.117,.224,bronze,1)
     image('script',0,3.266,.131,3.493,.699,0,13)
     image('hours',0,3.297,-.107,3.093,.284,PI,12)
     B(0,4.381,0,9.511,1.411,.242,mahogany,5)
     B(0,street-.025,.178,4.762,.041,.388,silver,1)
     join([[-2.354,street-.006,.347],[2.354,street-.006,.347]],
       [[-2.354,.004,1.376],[2.354,.004,1.376]],slate,3)
     B(0,.079,-2.273,3.817,.016,2.393,black,6)
     image('script',0,.093,-2.114,2.419,.849,0,13,-H)
     car(t,street,'shop')
   }
   function ceiling(){
     guitar(t,0,4.194,-10.947,10.137,cherry,true)
     for(let z of [-10.333,-8.269,-5.638,-1.417]){
       const span=z< -8?.941:.189
       for(let s of S)R(s*span,4.377,z,s*span,5.052,z,.016,alum,1)
     }
     for(let [x,z,d]of [[-3.234,-7.931,15.716],[3.234,-7.931,15.716],
        [-6.924,-10.285,11.767],[7.173,-10.285,11.767],[11.425,-10.285,11.767]]){
       B(x,4.873,z,.162,.296,d,black,1)
       for(let i=-3;i<=3;i++){
         const u=x+.081*cos(2*i),v=z+d*i/7
         R(x,4.934,v,u,4.479,v+.089,.129,steel,1,7)
         R(u,4.489,v+.086,u,4.461,v+.097,.102,warm,33,7)
       }
     }
     for(let z of [-15.467,-12.514,-6.871,-4.826]){
       B(.527,4.828,z,25.34,.202,.218,coal,1)
       B(2.541,4.716,z,21.517,.038,.076,z< -13?pink:red,2)
     }
   }
   function guard(){
     for(let s of S){
       const x=s*(stairWidth*.5+.054)
       B(x,.821,-10.817,.029,.937,10.736,glass,9)
       R(x,1.287,-16.204,x,1.287,-5.379,.046,alum,1,7)
       for(let i=0;i<9;i++){
         const z=-5.376-i*1.348
         B(x,.802,z,.066,1.051,.083,steel,1)
         B(x,.313,z,.16,.209,.164,alum,1)
       }
       for(let j=0;j<3;j++)frame(t,'art'+((s+j+4)%4),4.672*s,1.959,-.981-j*1.242,.991,1.977,-s*H)
     }
     for(let i=0;i<7;i++){
       const x=-7.171+i*2.746
       if(i>5||abs(x)<2.8)continue
       frame(t,'art'+i%4,x,2.077,-16.443,1.621,2.371,0,i%2)
     }
     for(let x of [-5.964,4.798,8.293,11.946])
       frame(t,'crew',x,2.063,-4.362,1.412,2.461,PI)
     for(let i=0;i<5;i++){
       if(i===4)frame(t,'crew',-10.512,2.087,-16.441,1.62,2.191)
       if(i!==1)frame(t,'art'+i%4,13.643,2.161,-5.563-i*2.424,1.659,2.473,-H)
     }
     B(-3.747,.673,-2.794,.832,1.19,.873,ink,7)
     B(-3.747,1.289,-2.794,.89,.091,.973,alum,1)
     profile(-3.747,1.341,-2.794,.183,.342,.183,bronze,1,9,2)
     for(let i=0;i<8;i++)O(-3.747+.199*sin(i*2.3),1.762+.069*cos(i),-2.793+.174*cos(i*2.3),
       .113,.337,.113,i%2?0x356547:0x688044,6,i*2.3,.674)
   }
   function rack(x,z,a,d,h,seed){
     const colors=[0x201e24,0xeee3d4,0x862e38,0x243458,0x572650,0xb76a32]
     G(x,street,z,a,()=>{
       const w=.559
       B(0,.074,0,w*1.791,.148,d,iron,1)
       B(0,.16,0,w*1.884,.074,d,walnut,5)
       B(0,.206,0,w*1.842,.031,d-.046,alum,1)
       for(let s of S)B(0,h*.517,s*(d*.5-.23),.088,h,.083,steel,1)
       R(0,h,-d*.5,0,h,d*.5,.031,silver,1,7)
       let n=ceil(d/.227),cloth=[]
       const silhouette=[[-.066,.008],[-.239,-.046],[-.354,-.228],[-.224,-.307],
           [-.208,-.221],[-.211,-.642],[.217,-.653],[.204,-.238],[.224,-.309],[.357,-.226],[.237,-.051],[.082,.008],[.043,-.021],[-.031,-.022]]
       for(let j=0;j<n;j++){
         const v=-d*.5+.067+(d-.141)*j/(n-1),y=h-.134-.026*cos(seed+2.1*j)
         const col=colors[(floor(j/3)+seed)%colors.length]
         let end=j===0||j===n-1
         if(end){
           const s=j===0?-1:1
           G(0,y,v,s>0?0:PI,()=>{
             contour(t,silhouette,(x,y)=>[x,y,.032],(x,y)=>[x,y,-.029],col,62)
             pipe([[-.069,.014,.036],[-.051,-.019,.036],[.039,-.027,.036],[.079,.008,.036]],.012,ink,6,4)
             pipe([[-.226,-.063,0],[0,.061,0],[.221,-.061,0]],.014,alum,1,5)
             R(0,.048,0,0,.196,0,.011,alum,1,5)
             R(0,-.231,.033,0,-.231,.042,.119,seed%2?wine:bronze,7,12)
             image('script',0,-.223,.049,.373,.081,0,12)
             image('newyork',0,-.349,.048,.236,.043,0,13)
           })
         }else{
           cloth.push([0,y,v,col])
         }
       }
       hangingShirts(t,cloth)
     })
   }
   function merch(){
     rack(-6.114,-10.712,0,7.961,1.561,0)
     rack(-4.368,-12.973,0,3.773,1.698,3)
     rack(5.116,-11.368,-.093,3.472,1.672,2)
     rack(7.676,-8.614,0,2.842,1.769,1)
     rack(9.018,-11.91,0,1.262,1.367,4)
     G(10.763,street,-14.742,0,()=>{
       B(0,.513,0,4.232,1.034,1.137,mahogany,5)
       B(0,.626,.059,4.296,.691,1.138,ink,18)
       B(0,1.029,0,4.432,.129,1.257,iron,3)
       B(0,.943,.637,4.301,.027,.039,red,2)
       image('shop',0,.622,.646,2.22,.357,0,13)
       for(let s of S){
         B(s*1.426,1.194,0,.161,.24,.242,steel,1)
         B(s*1.426,1.404,0,.537,.352,.086,coal,7,0,-.163)
         B(s*1.426,1.407,.04,.487,.301,.019,navy,1,0,-.163)
       }
     })
   }
   k.phases(shell,ceiling,guard,function southBike(){motorcycle(t,-1)},function northBike(){motorcycle(t,1)},merch)
 }
 // Restored auditorium portal. The base of the new office tower still
 // carries an arc of rosettes, concentrated scrolls and the original
 // theatre's name above the modern glass entrance.
 function portalArch(t){
   const {k,B,R,O,G,trim,P,pipe,join,plate,image}=t
   const spring=13.36,rim=4.826,peach=0xd2ae93,russet=0x825337
   const crown=(r,z,n=36,a=-H,b=H,x=0,y=spring)=>Array.from({length:n+1},(_,i)=>{
     let q=a+(b-a)*i/n;return [x+r*sin(q),y+r*cos(q),z]
   })
   function pillars(){
     // The deep return keeps the doorway dark outside the shop's
     // close visibility range, without a fake panel in the opening.
     B(0,2.429,-16.689,10.63,5.183,.172,iron,7)
     for(let s of S){
       G(s*5.549,0,0,0,()=>{
         B(0,6.701,-.617,1.724,13.53,2.077,stone,27)
         B(0,16.351,-.633,1.731,6.119,1.573,stone,27)
         B(0,2.014,.303,1.523,4.091,.853,iron,1)
         B(0,1.987,.743,1.271,3.787,.101,bronze,1)
         B(0,1.948,.834,1.166,3.481,.095,ink,7)
         B(0,1.965,.891,.936,3.186,.059,0x4d1e24,18)
         trim(0,1.944,.942,.997,3.253,gold,8,.037,.055)
         G(0,.926,.944,0,()=>guitar(t,0,0,0,2.191,s>0?cherry:0xd8aa67,false,s>0))
         B(0,3.586,.954,.92,.04,.123,warm,2)
         for(let y of [4.119,7.432,12.782,13.284]){
           B(0,y,.273,1.628,.337,.684,peach,27)
           B(0,y-.183,.291,1.69,.083,.729,cream,27)
         }
         B(0,9.955,.402,1.112,5.322,.412,0x947461,27)
         for(let j=-4;j<=4;j++)B(j*.119,9.976,.638,.061,5.252,.134,j%3?stone:brass,j%3?27:1)
         for(let i=0;i<9;i++)for(let h of S){
           const x=h*(.432+.061*sin(i))
           B(x,7.839+i*.581,.651,.266,.437,.094,peach,27,0,0,h*.426)
           R(x,7.839+i*.581,.694,x,7.839+i*.581,.769,.092,brass,1,6)
         }
         for(let i=0;i<3;i++){
           const h=13.798+1.55*i,w=.313+.159*i
           B(-s*.213,h,.027,w,1.161,.496,peach,27)
           for(let q of S)B(s*.144+q*.151,h,.214,.149,1.182,.207,stone,27,0,0,q*.199)
           R(-s*.029,h,.243,-s*.029,h,.417,.187,bronze,1)
         }
       })
       B(s*5.484,6.339,-.067,1.937,2.193,.487,iron,1)
       R(s*5.963,7.011,2.126,s*5.937,12.597,.299,.046,bronze,1)
       R(s*5.994,7.011,2.068,s*5.974,12.604,.194,.021,alum,1)
       R(s*5.869,7.081,2.854,s*5.616,13.218,.59,.038,iron,1)
     }
   }
   function glassArch(){
     // The terrace door is a real gap behind the marquee. Vertical
     // muntins die into the fanlight, never into the visitor path.
     for(let s of S){
       B(s*3.387,8.583,-.625,2.84,2.356,.079,glass,9)
       B(s*3.384,8.596,-.608,2.821,2.299,.079,0x43616b,28)
       for(let x of [1.999,3.017,4.016,4.751])B(x*s,8.41,-.441,.139,2.948,.213,bronze,1)
       B(1.934*s,8.576,-.452,.093,2.342,.201,brass,1)
       B(s*3.428,7.566,-.486,2.854,.179,.291,brass,1)
       G(s*1.969,7.441,-1.064,s*H,()=>{
         B(0,1.083,0,1.186,2.187,.044,glass,9)
         trim(0,1.086,0,1.253,2.255,brass,1,.086,.081)
         R(.432,.652,.119,.432,1.401,.119,.038,alum,1)
       })
     }
     B(0,9.784,-.478,9.563,.222,.535,brass,1)
     B(0,9.67,-.314,9.448,.036,.114,warm,2)
     B(0,11.554,-.419,9.598,3.676,.279,steel,28)
     const fan=crown(rim,-.261)
     t.mesh(fan.flat(),fan.slice(2).flatMap((_,i)=>[0,i+1,i+2]),steel,28)
     for(let i=-7;i<=7;i++){
       const x=i*.654,y=spring+sqrt(max(0,rim*rim-x*x))
       B(x,(y+9.751)*.5,-.205,.093,y-9.751,.179,0x443a35,1)
       B(x,(y+9.787)*.5,-.118,.028,y-9.811,.058,brass,1)
     }
     for(let h of [10.687,12.499,13.357]){
       B(0,h,-.113,9.689,.123,.271,iron,1)
       B(0,h+.068,-.021,9.633,.036,.084,gold,8)
     }
     for(let i=-8;i<=8;i++){
       const a=i*.172,x=sin(a),y=cos(a)
       R(x*2.133,12.637+y*2.133,.049,x*4.998,12.637+y*4.998,.049,.039,iron,1,5)
     }
     for(let r of [1.757,2.021,2.343,4.742,4.972]){
       const y=r<3?12.637:spring
       pipe(crown(r,.126,34,-H,H,0,y),.106,r<3?peach:bronze,r<3?27:1)
     }
     R(0,12.643,.11,0,12.643,.261,1.639,iron,1,30)
     R(0,12.643,.257,0,12.643,.297,1.514,0x312722,7,30)
     image('house',0,12.644,.327,2.693,.611,0,13)
     let pts=[]
     for(let i=-19;i<=19;i++){
       const a=i*.157
       pts.push([1.473*sin(a),12.639+1.473*cos(a),.331,.043])
     }
     bulbs(t,pts,gold)
   }
   function rosettes(){
     const n=29
     for(let j=0;j<n;j++){
       let a=j*PI/n-H+.002,b=(j+1)*PI/n-H-.002,m=(a+b)*.5
       const vertex=(r,h)=>[r*sin(h),spring+r*cos(h)]
       const t0=[vertex(rim,a),vertex(rim,b),vertex(5.946,b),vertex(5.946,a)]
       contour(t,t0,(x,y)=>[x,y,.378],(x,y)=>[x,y,-.104],j%2?stone:peach,27)
       const [x,y]=vertex(5.349,m)
       R(x,y,.374,x,y,.524,.258,russet,1,8)
       R(x,y,.517,x,y,.652,.166,peach,27,8)
       for(let k=0;k<5;k++){
         const h=TAU*k/5-m
         B(x+.194*sin(h),y+.194*cos(h),.561,.083,.192,.098,cream,27,0,0,-h)
       }
     }
     for(let r of [4.881,5.796,5.934])pipe(crown(r,.427),.079,r>5.9?brass:peach,27,5)
     for(let s of S){
       for(let i=0;i<4;i++){
         const q=PI*.132*(1+i*.498),x=s*6.025*sin(q),y=spring+6.025*cos(q)
         R(x,y,.041,x,y,.319,.378,russet,1,9)
         R(x,y,.314,x,y,.489,.296,stone,27,9)
         R(x,y,.487,x,y,.562,.146,peach,27,7)
       }
     }
     B(0,20.163,-.443,12.658,3.596,.561,stone,27)
     B(0,21.661,-.327,12.864,.363,.744,peach,27)
     join(crown(6.043,.121,38,-.954,.954),crown(7.844,.117,38,-.954,.954),0x584441,1)
     for(let r of [6.057,7.881])pipe(crown(r,.159,38,-.954,.954),.079,brass,1,5)
     image('arch',0,19.472,.256,13.146,4.596,0,13)
     for(let s of S){
       const x=s*5.622
       R(x,20.373,.092,x,20.373,.306,.687,peach,27,11)
       R(x,20.373,.301,x,20.373,.462,.51,bronze,1,10)
       R(x,20.373,.456,x,20.373,.516,.329,cream,27,9)
     }
   }
   k.phases(pillars,glassArch,rosettes)
 }
 function theatreCanopy(t){
   const {k,B,G,R,O,P,profile,band,hoop,join,sheet,image,pipe,trim}=t
   const span=6.137,n=30,resp=0x55413c
   const face=(x,h,d)=>[x,4.047+.421*cos(.623*x)+h,3.524+.387*cos(.641*x)+d]
   const curve=(h,d=0)=>Array.from({length:n+1},(_,i)=>face(span*(i*2/n-1),h,d))
   function led(){
     // Curved modern panels inset into a thick scalloped bronze frame.
     join(curve(0,-.083),curve(2.412,-.083),bronze,1)
     join(curve(.233,.063),curve(2.013,.063),paper,21,'concert')
     join(curve(0,-.076),curve(.248,.092),0x301829,1)
     join(curve(2.01,.089),curve(2.401,-.077),iron,1)
     join(curve(.016,-.071),curve(.016,-.412),coal,1)
     join(curve(2.399,-.079),curve(2.399,-.463),steel,1)
     join(curve(.015,-.404),curve(2.404,-.407),0x493a32,18)
     for(let h of [.029,.216,2.031,2.365])pipe(curve(h,.094),.04,gold,8,5)
     const bulbs0=[]
     for(let y of [.123,2.187])for(let i=-41;i<=41;i++){
       const [x,Y,z]=face(i*.146,y,.161)
       bulbs0.push([x,Y,z,.059])
     }
     for(let s of S){
       const x=s*(span-.153),[u,y,z]=face(x,0,.142)
       B(x,y+1.133,z,.301,2.062,.216,resp,1)
       for(let j=0;j<12;j++)bulbs0.push([x,y+.246+j*.169,z+.136,.061])
       R(x-s*.149,y+.119,z+.049,x-s*.149,y+2.129,z+.049,.046,brass,1)
     }
     bulbs(t,bulbs0,pink)
   }
   function crest(x,y,z,a,r){
     G(x,y,z,a,()=>{
       const points=[[-1.291,0],[-1.388,.133],[-1.249,.236],[-1.148,.423],[-1.066,.56],[-.716,.586],
           [-.418,.729],[-.174,.746],[0,.852],[.174,.746],[.418,.729],[.716,.586],[1.066,.56],
           [1.148,.423],[1.249,.236],[1.388,.133],[1.291,0]].map(([x,y])=>[x*r,y*r])
       contour(t,points,(x,y)=>[x,y,0],(x,y)=>[x,y,-.186],bronze,1)
       const front=points.map(([x,y])=>[x,y,.036])
       pipe(front,.061,stone,1,6)
       const inset=points.map(([x,y])=>[x*.91,.083+y*.834])
       contour(t,inset,(x,y)=>[x,y,.029],(x,y)=>[x,y,.013],0x351e2b,7)
       image('script',0,.343*r,.061,r*1.902,r*.471,0,16)
       const pts=[]
       for(let i=0;i<inset.length-1;i++){
         const [x,y]=inset[i],[X,Y]=inset[i+1],n=ceil(hypot(X-x,Y-y)/.169)
         for(let j=0;j<n;j++)pts.push([x+(X-x)*j/n,y+(Y-y)*j/n,.068,.045])
       }
       bulbs(t,pts,pink)
       for(let s of S){
         let spiral=[]
         for(let j=0;j<14;j++){
           const a=j*.498,r0=r*(.17-j*.009)
           spiral.push([s*(1.252*r+sin(a)*r0),.206*r+cos(a)*r0,.113])
         }
         pipe(spiral,.051,brass,1,5)
       }
       R(0,.83*r,.031,0,.834*r,.114,.119*r,gold,8,10)
       R(0,.83*r,.11,0,.834*r,.15,.071*r,warm,2,9)
     })
   }
   function crests(){
     crest(0,6.659,3.846,0,2.056)
     for(let s of S){
       const x=6.165*s
       G(x,0,1.174,s*H,()=>{
         B(0,4.874,-.283,4.01,2.513,.502,iron,1)
         B(0,4.824,-.017,4.063,2.119,.109,resp,1)
         image('concert',0,4.817,.058,3.824,1.834,0,21)
         trim(0,4.821,.082,3.941,1.929,gold,8,.062,.104)
         const pts=[]
         for(let k of S){
           for(let i=-12;i<=12;i++)pts.push([i*.153,4.84+1.059*k,.114,.054])
           for(let i=-6;i<=6;i++)pts.push([1.976*k,4.843+i*.157,.116,.052])
         }
         bulbs(t,pts,warm)
         crest(0,5.968,.051,0,1.515)
       })
       G(s*6.139,4.891,3.151,s*.632,()=>{
         R(0,0,-.519,0,0,.209,.916,bronze,1,18)
         R(0,0,.205,0,0,.283,.823,cream,1,18)
         R(0,0,.278,0,0,.353,.789,0x4a1c2a,7,18)
         image('script',0,.089,.377,1.428,.468,0,12)
         image('cafe',0,-.237,.378,.768,.195,0,13)
         let pts=[]
         for(let i=0;i<34;i++)pts.push([.863*sin(i*TAU/34),.863*cos(i*TAU/34),.317,.047])
         bulbs(t,pts,sun)
       })
     }
   }
   function soffit(){
     const low=curve(.041,-.331),back=low.map(([x,y,z])=>[x,y,-.737])
     join(low,back,0x302127,1)
     join(back,back.map(([x,y,z])=>[x,7.261,z]),0x4a2a29,1)
     for(let q of [-1,1]){
       const x=q*5.439
       B(x,6.119,1.537,1.357,1.591,3.211,resp,18)
       B(x,6.96,1.492,1.419,.116,3.332,brass,1)
     }
     const lamps=[]
     for(let i=-7;i<=7;i++){
       const x=.78*i,[u,y,z]=face(x,0,-.331)
       B(x,y-.011,(z-.667)*.5,.039,.066,z+.691,bronze,1)
       for(let j=0;j<18;j++)lamps.push([x,y-.058,(-.626+(z+.626)*j/17),.029])
       if(i%2!==0)continue
       for(let j=0;j<2;j++){
         const a=(j+.435)*(z+.674)*.5-.629
         R(x,y+.09,a,x,y-.076,a,.137,bronze,1,11)
         R(x,y-.073,a,x,y-.091,a,.118,warm,33,11)
       }
     }
     for(let i=-39;i<=39;i++){
       const x=.149*i,[u,y,z]=face(x,0,-.328)
       for(let j=0;j<3;j++)lamps.push([x,y-.048,(z+.619)*j*.5-.619,.032])
     }
     bulbs(t,lamps,red,26,0,true)
   }
   function sidewalk(){
     for(let s of S){
       const x=s*4.91,z=2.12
       G(x,0,z,0,()=>{
         profile(0,.011,0,.462,.718,.462,0x443638,1,14,4)
         hoop(0,.668,0,.459,.027,brass,1,12)
         R(0,.629,0,0,.729,0,.426,0x21181a,6,11)
         for(let i=0;i<21;i++){
           let a=i*2.419,r=.211+.144*cos(i*2.394)
           O(sin(a)*r,.869+.116*sin(i*1.188),cos(a)*r,.143,.341,.137,i%3===0?0x698842:i%3===1?0x405631:0x304828,6,a,.489,0,6)
         }
         for(let i=0;i<8;i++){
           let a=TAU*i/8
           O(.435*sin(a),.853+.09*sin(i),.418*cos(a),.061,.084,.051,i%2?pink:cream,6,0,0,0,6)
         }
       })
     }
   }
   k.phases(led,crests,soffit,sidewalk)
 }
 function terraceRoom(t,e){
   const {k,B,R,G,image,profile,hoop,trim,join,sheet,plate,edge}=t
   const y=marquee,outline=[[-4.472,-6.389],[2.097,-6.389],[2.097,-11.123],[13.708,-11.123],
     [13.708,-5.634],[5.886,-5.634],[5.886,2.489],[-4.472,2.489]]
   function floor(){
     e.plate(outline,y,0x91442e,4)
     e.plate(outline,y-.391,iron,18)
     edges(outline,(a,b)=>e.sheet(a,b,y-.396,y,bronze,1))
     for(let [x,z,X,Z]of [[-4.472,-6.389,2.097,-6.389],[2.097,-6.389,2.097,-11.123],
      [2.097,-11.123,13.708,-11.123],[13.708,-11.123,13.708,-5.634],
      [13.708,-5.634,5.886,-5.634],[5.886,-5.634,5.886,-.625],
      [-4.472,-.625,-4.472,-6.389],[5.886,-.624,4.631,-.624]]){
       sheet([x,z],[X,Z],y,11.497,wine,18)
       edge(x,z,X,Z,w=>{
         B(0,y+.52,.011,w,1.04,.078,walnut,5)
         B(0,y+1.058,.019,w,.071,.091,bronze,1)
         B(0,y+2.137,.021,w,.099,.147,brass,1)
         B(0,y+2.192,.021,w,.032,.123,warm,2)
       })
     }
     B(.631,9.735,-2.493,10.45,.076,3.731,0x523534,19)
     B(.712,10.883,-5.418,10.327,.139,2.018,coal,19)
     B(7.928,11.242,-8.369,11.634,.118,5.509,iron,19)
     B(.734,10.337,-4.315,10.446,1.308,.103,walnut,5)
     B(4.003,10.682,-6.359,3.81,1.861,.069,walnut,5)
     for(let i=0;i<5;i++){
       const x=2.899+i*1.699
       B(x,10.992,-8.447,.573,.224,4.637,brass,1)
       B(x,10.868,-8.449,.268,.046,4.426,cream,2)
       if(i<4)frame(t,'art'+i,x,9.168,-11.056,1.254,2.206,0,1)
     }
     car(t,marquee,'marquee')
     image('marquee',.21,9.029,-6.316,3.105,.392,0,12)
   }
   function railing(){
     for(let [x,z,X,Z]of [[-4.066,-.547,-4.066,2.411],[-4.066,2.411,4.06,2.411],[4.06,2.411,4.06,-.547]]){
       e.edge(x,z,X,Z,w=>{
         for(let h of [.115,.968,1.154])e.B(0,y+h,0,w+.023,.052,.08,h===1.154?bronze:iron,1)
         for(let i=0,n=ceil(w/1.074);i<=n;i++){
           const u=w*(i/n-.5)
           e.B(u,y+.598,0,.061,1.196,.072,iron,1)
           e.B(u,y+1.217,0,.081,.047,.092,brass,8)
         }
         e.B(0,y+.518,0,w-.031,.803,.023,glass,9)
       })
     }
     for(let s of S){
       const x=s*2.956,z=.926
       G(x,y,z,0,()=>{
         profile(0,.021,0,.267,.043,.267,iron,1)
         R(0,.041,0,0,.709,0,.059,iron,1,6)
         profile(0,.702,0,.479,.058,.479,oak,5,12)
         hoop(0,.729,0,.473,.017,brass,1,12)
         profile(0,.762,0,.062,.151,.062,cream,33)
         for(let a of S){
           const v=.758*a
           for(let u of S){
             const x=u*.261
             B(x,.443,v,.458,.085,.439,0x8e3030,6)
             B(x,.664,v+.194*a,.439,.473,.063,leather,6,0,a*.127)
             for(let h of S){
               R(x+h*.181,0,v+.202,x+h*.181,.423,v+.152,.021,iron,1,5)
               R(x+h*.181,0,v-.202,x+h*.181,.423,v-.152,.021,iron,1,5)
             }
             R(x,.763,a*.284,x,.944,a*.284,.036,alum,1,6)
           }
         }
       })
       const u=s>0?5.071:-3.714
       B(u,y+.573,-3.612,s>0?1.171:.683,1.15,3.354,brown,5)
       B(u,y+1.169,-3.618,s>0?1.219:.717,.101,3.38,plum,3)
       for(let i=0;i<6;i++){
         const z=-4.897+i*.475
         profile(u,y+1.224,z,.06,.321,.06,[wine,glass,bronze][i%3],1,7,2)
         profile(u-.148,y+1.227,z,.063,.152,.063,cream,33,7)
       }
     }
   }
   k.phases(floor,railing)
 }
 // At the West 43rd Street doorway change axes. This puts the actual
 // 2018 entrance on the south side, separate from the cafe. The low
 // lobby escalators and upper lift lobby sit wholly in the office wing.
 function officeRooms(t,e){
   t.G(entryZ-officeZ,0,officeX-entryX,-H,()=>{
     const {k,B,R,O,G,P,profile,trim,image,pipe,plate,hoop,band,sheet,join}=t
     const alabaster=0xeee0c7,onyx=0x302f31,pale=0xead8ae,smoke=0x675e52
     const tile=(x,y,z,w,d,c,m=3,a=0)=>P(x,y,z,w,d,c,m,a,-H)
     function facade(){
       const {R,B,P,image,trim}=e
       B(-.152,9.666,-.412,15.798,2.208,1.024,stone,27)
       B(-.146,8.629,.16,15.861,.277,.534,0xd9c2a6,27)
       B(-.147,10.592,.046,15.942,.398,.782,cream,27)
       for(let h of [5.931,6.149,8.359])B(-.138,h,.151,14.231,.121,.357,bronze,1)
       for(let s of S){
         B(7.079*s-.162,4.301,-.353,1.755,8.643,1.028,stone,27)
         B(6.761*s-.015,4.082,.181,.896,8.18,.376,cream,27)
         B(6.606*s,4.273,.283,.651,8.701,.177,stone,27)
         B(6.611*s,.281,.285,.875,.527,.416,onyx,38)
         B(4.387*s,3.042,-.074,3.703,5.859,.047,0x88aaba,9)
         B(4.387*s,.328,.012,3.702,.579,.178,bronze,1)
         B(4.387*s,1.231,.083,3.731,.071,.134,brass,1)
         B(4.387*s,3.067,.076,3.731,.12,.141,brass,1)
         for(let u of [2.485,3.762,5.011,6.251]){
           B(u*s,2.988,.015,.139,5.993,.286,bronze,1)
           B(u*s,2.988,.169,.039,5.917,.066,brass,8)
         }
         for(let z of [.341,-.856]){
           B(2.459*s,1.604,z,.095,2.979,.128,bronze,1)
           B(2.444*s,1.621,z-.579,.074,2.946,1.193,glass,9)
           for(let y of [.153,1.062,3.092])B(2.436*s,y,z-.584,.13,.079,1.226,brass,1)
           R(2.349*s,.841,z-.481,2.349*s,1.671,z-.481,.031,brass,1)
         }
         R(s*5.803,5.97,.283,s*5.803,4.241,1.661,.036,bronze,1,7)
         R(s*6.201,5.971,.263,s*6.22,4.249,1.68,.033,brass,1,7)
       }
       B(0,4.528,-.075,4.977,2.868,.088,glass,9)
       for(let y of [3.078,4.312,5.281])B(0,y,.086,5.092,.139,.193,brass,1)
       for(let x of [-1.197,0,1.197])B(x,4.559,.079,.096,2.912,.219,bronze,1)
       B(0,7.226,-.271,13.018,2.408,.719,0x56453a,18)
       for(let i=-9;i<=9;i++)B(i*.661,7.246,.116,.087,2.166,.207,brass,1)
       for(let x of [-4.821,4.821]){
         R(x,7.263,.176,x,7.263,.351,.864,bronze,1,17)
         R(x,7.263,.346,x,7.263,.392,.709,brass,8,17)
         R(x,7.263,.384,x,7.263,.431,.614,iron,1,17)
         for(let i=0;i<13;i++)B(x+.417*sin(TAU*i/13),7.263+.417*cos(TAU*i/13),.439,.112,.278,.043,gold,8,0,0,-TAU*i/13)
       }
       B(0,7.221,.279,6.781,1.477,.207,iron,7)
       trim(0,7.212,.391,6.677,1.401,bronze,1,.059,.114)
       image('theater',0,7.204,.429,5.887,.745,0,13)
       B(0,3.838,.786,12.902,.763,2.083,bronze,1)
       B(0,4.182,.793,13.027,.113,2.177,brass,8)
       B(0,3.482,.788,13.061,.107,2.194,brass,1)
       B(0,3.811,1.831,12.933,.532,.086,0x57402e,1)
       image('house',0,3.824,1.891,5.39,.479,0,13)
       for(let i=-7;i<=7;i++)B(i*.847,3.417,.883,.089,.024,1.676,warm,2)
       B(0,.047,.252,4.996,.044,.493,iron,1)
       e.join([[-2.461,.069,.481],[2.461,.069,.481]],[[-2.461,.005,1.42],[2.461,.005,1.42]],steel,3)
     }
     function tileBorder(x,y,z,w,d,s,color,f=3){
       for(let j of S){
         tile(x,y,z+j*(d-s)*.5,w,s,color,f)
         tile(x+j*(w-s)*.5,y,z,s,d-2*s,color,f)
       }
     }
     function coffer(x,y,z,w,d){
       B(x,y,z,w,.118,d,alabaster,27)
       for(let s of S){
         B(x+s*(w-.132)*.5,y-.111,z,.197,.147,d,brass,1)
         B(x,y-.111,z+s*(d-.132)*.5,w-.334,.147,.206,brass,1)
         B(x+s*(w-.462)*.5,y-.116,z,.059,.137,d-.381,bronze,1)
         B(x,y-.112,z+s*(d-.453)*.5,w-.511,.138,.061,bronze,1)
       }
       const r=min(w,d)*.184
       for(let i=0;i<7;i++){
         const a=i*TAU/7
         profile(x+r*sin(a),y-.224,z+r*cos(a),r*.512,.158,r*.512,bronze,1,8,4)
         profile(x+r*sin(a),y-.243,z+r*cos(a),r*.381,.047,r*.381,brass,8,7)
       }
       R(x,y-.048,z,x,y-.316,z,r*.757,brass,1,11)
       R(x,y-.313,z,x,y-.352,z,r*.521,warm,2,11)
     }
     function lantern(x,y,z,w,h){
       B(x,y,z,w,h,w,pale,2)
       for(let u of S)for(let v of S)B(x+u*w*.5,y,z+v*w*.5,.039,h+.079,.039,brass,1)
       for(let v of S)B(x,y+v*h*.5,z,w+.073,.081,w+.073,brass,1)
       B(x,y,z,w+.049,.035,w+.049,bronze,1)
     }
     function medallion(x,y,z,r){
       R(x,y,z,x,y,z+.169,r,bronze,1,24)
       R(x,y,z+.166,x,y,z+.234,r*.887,brass,8,22)
       R(x,y,z+.226,x,y,z+.279,r*.749,bronze,1,21)
       R(x,y,z+.276,x,y,z+.337,r*.291,gold,8,11)
       for(let i=0;i<18;i++){
         const a=TAU*i/18
         B(x+r*.53*sin(a),y+r*.53*cos(a),z+.287,.071,r*.396,.117,i%2?gold:brass,1,0,0,-a)
       }
     }
     function groundLobby(){
       const y=street
       plate(rect(...officeFloor),y,marble,3)
       tileBorder(-1.404,y+.011,-4.763,7.528,6.227,.179,onyx,38)
       tileBorder(-1.404,y+.013,-4.763,6.993,5.721,.214,brass,8)
       tile(-1.404,y+.014,-4.763,1.867,1.867,onyx,38,PI*.25)
       tile(-1.404,y+.027,-4.763,1.299,1.299,gold,8,PI*.25)
       tile(-1.404,y+.039,-4.763,1.102,1.102,0x956443,3,PI*.25)
       tileBorder(0,y+.012,-9.117,5.066,1.561,.123,brass,8)
       tile(0,y+.014,-.63,4.837,1.63,onyx,38)
       tile(0,y+.031,-.619,4.461,1.433,0x433e3a,6)
       image('house',0,y+.044,-.618,2.941,.386,0,13,-H)
       for(let s of S){
         G(s*6.292,0,-4.991,-s*H,()=>{
           B(0,3.071,-.014,10.21,6.134,.193,alabaster,3)
           B(0,1.503,.174,9.997,2.919,.261,onyx,38)
           B(0,.176,.337,10.211,.212,.113,iron,7)
           B(0,3.341,.142,10.191,.711,.357,brass,1)
           for(let h of [3.072,3.194,3.548,3.639])B(0,h,.274,10.227,.067,.245,bronze,1)
           if(s>0)image('house',0,2.283,.331,3.967,.397,0,13)
           else frame(t,'grille',0,1.571,.361,3.087,2.278)
           for(let h of S)trim(3.047*h,4.791,.151,3.784,1.848,brass,1,.064,.099)
           medallion(0,4.782,.141,.854)
           for(let u of S){
             B(u*3.506,3.099,.243,.675,6.142,.739,marble,3)
             B(u*3.506,.247,.247,.807,.381,.871,onyx,38)
             lantern(u*3.506,2.636,.792,.304,.881)
           }
         })
       }
       for(let x of [-4.382,4.382]){
         B(x,3.022,-10.062,3.16,6.017,.234,marble,3)
         B(x,1.539,-9.906,3.062,2.977,.092,onyx,38)
         B(x,3.191,-9.846,3.173,.353,.211,bronze,1)
         B(x,3.674,-9.824,3.194,.077,.131,brass,1)
         B(x,5.972,-9.816,3.194,.171,.112,brass,1)
       }
       for(let x of [-3.107,3.107]){
         B(x,3.083,-9.711,.481,6.083,.836,marble,3)
         B(x,.181,-9.708,.553,.308,.904,onyx,38)
         lantern(x,2.177,-9.169,.211,.697)
       }
       B(0,5.946,-9.818,5.859,.323,.618,brass,1)
       B(0,3.133,-.176,12.274,.213,.139,bronze,1)
       for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
         coffer(4.141*i,6.111,-5.071+3.369*j,4.141,3.369)
       R(-.496,6.041,-5.016,-.496,4.871,-5.016,.051,brass,1)
       lantern(-.496,4.749,-5.016,.778,1.543)
     }
     function security(){
       const y=street
       G(4.059,y,-5.024,-H,()=>{
         B(0,.578,1.244,5.194,1.156,.433,marble,3)
         B(0,.178,1.244,5.251,.264,.552,onyx,38)
         for(let s of S)B(s*2.449,.58,.218,.32,1.152,2.164,marble,3)
         for(let i=-1;i<=1;i++)for(let j of S){
           B(i*1.43,.672+j*.195,1.461,1.394,.389,.101,brass,1)
           B(i*1.43,.672+j*.195,1.527,1.328,.334,.044,alabaster,3)
         }
         B(0,1.131,1.196,5.33,.103,.775,onyx,38)
         for(let x of [-1.513,1.371]){
           B(x,1.291,1.114,.109,.264,.183,bronze,1)
           B(x,1.484,1.146,.717,.417,.066,ink,7,0,.043)
           B(x,1.484,1.183,.611,.371,.013,iron,18)
         }
         image('desk',0,.637,1.566,1.207,.172,0,14)
       })
       for(let i=-2;i<=2;i++){
         const x=1.671*i
         if(abs(i)<2)continue
         B(x,1.083,-8.413,.217,2.156,.249,brass,1)
         B(x,1.011,-8.403,.147,1.912,.266,glass,9)
       }
       for(let i=-1.5;i<2;i++){
         const x=i*1.671
         B(x,.572,-8.394,.27,.983,.891,brass,1)
         B(x,.576,-8.392,.281,.813,.901,bronze,1)
         B(x,.983,-8.164,.281,.219,.487,brass,1,0,.268)
         B(x,1.105,-8.109,.197,.023,.219,black,7,0,.268)
         B(x,1.101,-8.017,.146,.031,.033,cyan,2,0,.268)
         for(let s of S)B(x+s*.223,.582,-8.395,.179,.737,.031,glass,9)
       }
     }
     function movingStairs(){
       const y=street,u=mezz,n=42,d=(esStart-esEnd)/n,h=(u-y)/n
       join([[-2.914,y-.458,esStart+.642],[2.914,y-.458,esStart+.642]],
         [[-2.914,u-.449,esEnd-.401],[2.914,u-.449,esEnd-.401]],iron,7)
       for(let i=0;i<3;i++){
         const x=cofferX[i],dir=belts[i]>0,tag=dir?39:40
         for(let j=-1;j<n;j++){
           const z=esStart-d*(j+.5),H=y+h*j
           B(x,H-.169,z,1.137,.316,d-.003,0x686760,tag)
         }
         join([[x-.604,y-.233,esStart],[x+.604,y-.233,esStart]],
           [[x-.604,u-.233,esEnd],[x+.604,u-.233,esEnd]],iron,dir?22:23)
         for(let [a,z]of [[y,esStart+.431],[u,esEnd-.438]]){
           B(x,a-.063,z,1.293,.14,.916,steel,1)
           B(x,a+.006,z,1.197,.022,.798,iron,18)
           B(x,a+.017,z-.364,1.142,.022,.047,gold,8)
         }
         for(let s of S){
           const skirt=x+s*.584
           join([[skirt,y-.486,esStart],[skirt,u-.486,esEnd]],[[skirt,y+.117,esStart],[skirt,u+.117,esEnd]],steel,34)
           R(skirt,y+.121,esStart,skirt,u+.121,esEnd,.025,brass,8,5)
           const X=x+s*.667
           const path=[[X,y+.271,esStart+.676],[X,y+.272,esStart],[X,u+.262,esEnd],[X,u+.263,esEnd-.629]]
           const low=path.map(([x,y,z])=>[x,y-.298,z]),top=path.map(([x,y,z])=>[x,y+.739,z])
           join(low,path,alum,34)
           join(path,top,0x7d919c,9)
           pipe(path,.068,silver,1,6)
           pipe(top.map(([x,y,z])=>[x,y-.053,z]),.034,brass,8,5)
           const hand=[[X,y+.241,esStart+.652],[X,y+.319,esStart+.902],[X,y+.501,esStart+1.044],
             [X,y+.779,esStart+1.053],[X,y+.924,esStart+.934],...top,
             [X,u+.93,esEnd-.842],[X,u+.776,esEnd-1.003],[X,u+.492,esEnd-1.027],
             [X,u+.329,esEnd-.917],[X,u+.253,esEnd-.619]]
           pipe(hand,.052,0x272020,dir?24:25,7)
           R(X,y+.446,esStart+1.061,X,y+.481,esStart+1.096,.057,dir?lime:red,2,6)
         }
       }
       for(let j=-1.5;j<2;j++){
         const x=1.671*j
         for(let d of [-.156,.156]){
           join([[x+d,y+.042,esStart],[x+d,u+.042,esEnd]],[[x+d,y+.437,esStart],[x+d,u+.437,esEnd]],alum,34)
         }
         join([[x-.154,y+.441,esStart],[x+.154,y+.441,esStart]],
           [[x-.154,u+.441,esEnd],[x+.154,u+.441,esEnd]],cream,33)
         for(let i=0;i<18;i++)B(x,y+.412+(i+.5)*(u-y)/18,esStart+(i+.5)*(esEnd-esStart)/18,.32,.061,.063,bronze,1)
       }
     }
     function well(){
       const y=street,h=mezz,bot=5.881,top=14.789
       for(let s of S){
         const x=s*2.865
         join([[x,y-.591,esStart],[x,h-.593,esEnd]],[[x,bot+.04,esStart],[x,top+.044,esEnd]],pale,33)
         for(let i=0;i<=9;i++){
           let f=i/9,z=esStart+f*(esEnd-esStart)
           B(x-s*.016,.5*(y+bot+(top+h-y-bot)*f),z,.067,6.021,.067,brass,1)
         }
         for(let v=0;v<5;v++){
           const h=v*1.371+.149
           R(x-s*.031,y+h,esStart,x-s*.031,mezz+h,esEnd,.036,v?bronze:brass,1,5)
         }
       }
       join([[-2.944,bot,esStart],[2.944,bot,esStart]],[[-2.944,top,esEnd],[2.944,top,esEnd]],marble,3)
       for(let x of [-2.343,2.343])R(x,bot-.039,esStart,x,top-.041,esEnd,.061,brass,1,6)
       for(let j=1;j<=4;j++){
         const z=esStart+(esEnd-esStart)*j/5,y=bot+(top-bot)*j/5-.451
         R(0,y,z,0,y+.581,z,.503,bronze,1,12)
         R(0,y+.012,z,0,y-.091,z,.383,warm,2,12)
         hoop(0,y+.091,z,.694,.04,brass,1,12)
       }
     }
     function officeBank(x,z,a,n){
       G(x,mezz,z,a,()=>{
         for(let i=0;i<n;i++){
           const X=(i-(n-1)*.5)*2.515
           B(X,1.539,.137,2.316,3.079,.21,bronze,1)
           B(X,1.377,.257,1.991,2.773,.11,black,7)
           for(let s of S){
             B(X+.456*s,1.327,.314,.882,2.62,.083,brass,1)
             for(let j=0;j<4;j++)B(X+s*(.167+.15*j),1.329,.367,.037,2.592,.033,bronze,1)
           }
           B(X,2.934,.257,.173,.071,.171,cream,33)
           B(X+1.142,1.292,.283,.118,.447,.118,steel,1)
         }
       })
     }
     function upperLobby(){
       const u=mezz
       plate(rect(...upperFloor),u,marble,3)
       tileBorder(3.989,u+.007,-32.336,20.311,10.969,.214,onyx,38)
       tileBorder(3.991,u+.014,-32.337,19.717,10.386,.215,brass,8)
       for(let x of [-1,0,1])for(let i=0;i<4;i++)tile(x*1.892,u+.023,-28.84-i*2.083,.247,.247,onyx,38)
       B(4.471,u+2.625,-38.247,21.968,5.322,.169,marble,3)
       for(let x of [-4.606,9.203]){
         const w=x>0?12.97:3.511
         B(x,u+2.695,esEnd,w,5.433,.142,marble,3)
         B(x,u+.172,esEnd-.117,w,.306,.116,onyx,38)
         B(x,u+4.929,esEnd-.131,w,.119,.161,bronze,1)
       }
       for(let x of [-6.331,15.534]){
         B(x,u+2.601,-32.266,.231,5.306,12.105,marble,3)
         B(x,u+.171,-32.234,.361,.332,12.087,onyx,38)
         B(x,u+4.938,-32.234,.374,.153,12.064,brass,1)
       }
       officeBank(-6.203,-32.296,H,4)
       officeBank(15.381,-32.304,-H,4)
       officeBank(9.986,-38.137,0,3)
       officeBank(8.451,-26.392,PI,3)
       B(.183,u+2.19,-37.712,9.293,4.417,.966,onyx,38)
       B(.183,u+2.246,-37.041,8.011,4.381,.613,iron,38)
       B(.183,u+4.368,-37.114,8.107,.161,1.091,brass,1)
       image('house',.183,u+3.559,-36.721,5.441,.654,0,13)
       for(let x of [-4.023,4.431]){
         B(x,u+2.313,-37.143,.91,4.719,1.169,marble,3)
         B(x,u+.161,-37.147,1.011,.317,1.231,onyx,38)
         B(x,u+4.423,-37.12,.973,.181,1.302,bronze,1)
       }
       G(9.192,u,-32.261,0,()=>{
         B(0,.357,0,4.361,.713,2.129,0x70442a,5)
         B(0,.647,0,4.017,.416,1.818,0x2e2b29,6)
         B(0,2.851,0,3.322,4.582,.468,iron,38)
         for(let s of S)frame(t,'grille',0,2.539,.276*s,2.979,2.368,s>0?0:PI,1)
       })
       B(4.354,14.674,-32.241,22.34,.237,12.211,marble,3)
       for(let x of [-4.63,0,4.533,9.131,13.714])for(let z of [-36.37,-32.301,-28.271]){
         const q=x===0&&z===-32.301
         R(x,14.597,z,x,14.431,z,q?1.343:.277,brass,1,q?16:9)
         R(x,14.437,z,x,14.393,z,q?1.216:.196,cream,33,q?16:9)
         if(q)hoop(x,14.391,z,1.667,.071,brass,1,16)
       }
       for(let x of [-3.227,3.227])B(x,14.466,-32.211,.151,.112,12.124,brass,1)
     }
     k.phases(facade,groundLobby,security,movingStairs,well,upperLobby)
   })
 }
 // The chairs in the concert room are repeated assets. Five prototypes
 // make up the whole dining floor, including the curved backs and raised
 // cocktail tables, without 376 copies in the streamer's geometry queue.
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
   batch.name='1501 Broadway • '+id
   batch.matrix.copy(k.frame());batch.matrixAutoUpdate=false
   for(let i=0;i<items.length;i++){
     const [x,z,a,v=1]=items[i]
     batch.setMatrixAt(i,m.makeRotationY(a).setPosition(x,lower,z))
     batch.setColorAt(i,c.setRGB(v,.998*v,1.013*v))
   }
   batch.instanceColor.needsUpdate=batch.instanceMatrix.needsUpdate=true
   batch.computeBoundingSphere()
   g.addEventListener('dispose',()=>batch.dispose())
   k.parent.add(batch)
 }
 function clubFurniture(t){
   function chairs(stool){
     const list=seats.filter(q=>(q[3]===2)===stool).map(([x,z,a,v,b],i)=>[x,z,a,(v===1?1.27:.921)+.21*sin(i*2.358)])
     const h=stool?.781:.469
     copies(t,stool?'high chairs':'dining chairs',list,(box,round,vertex,link,fan)=>{
       const base=0x321b20,back=stool?0x803539:0x7f2e30
       for(let u of S)for(let v of S)
         box(u*.193,h*.438,v*.192,.048,h*.876,.051,base,5,-u*.047,-v*.035)
       if(stool){
         for(let u of S)box(u*.208,.312,0,.022,.034,.398,base,5)
         box(0,.306,-.215,.412,.036,.029,brass,1)
       }
       box(0,h-.095,0,.444,.072,.427,base,5)
       box(0,h-.035,-.011,.477,.087,.467,0x3a2222,6)
       let last=null
       const outline=[[-.231,-.019],[-.237,.376],[-.209,.445],[-.147,.463],
         [.147,.463],[.209,.445],[.237,.376],[.231,-.019]]
       for(let [r,z,col]of [[.907,-.057,back],[1.011,-.017,0xb65744],[.973,.034,back]]){
         const ring=outline.map(([x,y])=>vertex(r*x,h+.21+(y-.21)*r,.214+z+.157*y-.72*x*x,col,41))
         if(last)link(last,ring);else fan(ring,true)
         last=ring
       }
       fan(last,false)
       box(0,h+.288,.292,.097,.031,.019,brass,1)
     })
   }
   function tables(){
     for(let i=0;i<3;i++){
       const list=dining.filter(q=>(q[5]===3?0:q[5])===i).map(([x,z,w,d,a,q,n])=>[x,z,a,.874+.217*cos(n*3.129)])
       const h=i===2?1.086:.751
       copies(t,['dining tables','round tables','raised tables'][i],list,(box,round)=>{
         const finish=0x684030
         for(let j=0;j<(i===1?1:2);j++){
           const x=i===1?0:.758*(j-.5)
           round(x,.004,0,.236,.044,iron,1)
           round(x,.038,0,.057,h-.114,steel,1)
           round(x,h-.132,0,.124,.06,brass,1)
         }
         if(i===1){
           round(0,h-.086,0,.578,.081,finish,5,14)
           round(0,h-.017,0,.577,.027,0x85553a,42,14)
         }else{
           box(0,h-.049,0,1.511,.089,.836,finish,5)
           box(0,h-.016,0,1.513,.018,.841,brass,1)
           box(0,h+.001,0,1.51,.017,.837,0x694031,42)
         }
         box(0,h+.033,0,.237,.043,.179,iron,1)
         box(.048,h+.121,0,.124,.159,.074,cream,6)
         round(-.069,h+.055,0,.036,.117,mahogany,7,6)
         round(-.069,h+.169,0,.023,.026,alum,1,6)
       })
     }
   }
   function service(){
     const {R,B,G,O,profile}=t
     for(let [x,z,a,style,full]of seats){
       if(!full||style===2)continue
       G(x,lower+.769,z,a,()=>{
         const c=style===1?-.584:-.469
         R(0,.002,c,0,.024,c,.154,0xd8ccac,3,9)
         R(0,.026,c,0,.05,c,.112,0xb66a30,6,8)
         O(.034,.066,c,.062,.044,.059,0x78994e,6,0,0,0,6)
         B(-.192,.026,c,.023,.016,.194,alum,1)
         B(.196,.023,c,.062,.027,.224,marble,6)
         profile(.204,.003,c-.164,.041,.128,.041,x>9?orange:wine,7,6,4)
       })
     }
   }
   t.k.phases(function diningChairs(){chairs(false)},function barChairs(){chairs(true)},tables,service)
 }
 function displayCase(t,x,z,a,style,h=2.914,w=1.437){
   const {G,B,R,O,image,trim}=t
   G(x,lower,z,a,()=>{
     B(0,h*.5+.397,-.152,w,h,.421,walnut,5)
     B(0,h*.5+.397,.071,w-.144,h-.126,.074,style===0?0x4f1e31:0x293940,29)
     B(0,h+.261,.17,w-.143,.073,.297,warm,33)
     B(0,h*.5+.399,.347,w-.156,h-.171,.022,glass,9)
     trim(0,h*.5+.396,.238,w,h,bronze,1,.093,.349)
     trim(0,h*.5+.395,.413,w-.137,h-.184,gold,8,.029,.049)
     B(0,.577,.381,w*.591,.214,.097,brass,1)
     image(style?'gift':'guitar',0,.581,.439,w*.447,.106,0,14)
     if(!style){
       guitar(t,0,.917,.187,1.779,0xba6538,false,true)
     }else{
       // Tailored jackets and lapels behind display glass.
       let c=[ink,0xb2a38e,navy,0x6b252a,0x423430][style%5]
       for(let s of S){
         B(s*.121,1.533,.211,.196,1.271,.154,c,6,0,0,s*.046)
         O(s*.159,.926,.247,.103,.066,.136,black,7,0,0,0,7)
         B(s*.323,2.159,.218,.149,.746,.161,c,6,0,0,s*.178)
         B(s*.394,1.779,.218,.139,.089,.152,cream,6)
         B(s*.183,2.476,.193,.279,.176,.161,c,6,0,0,-s*.147)
         B(s*.098,2.401,.304,.069,.419,.024,iron,7,0,0,-s*.301)
       }
       B(0,2.182,.18,.492,.798,.188,c,6)
       B(0,2.413,.282,.139,.281,.018,marble,6)
       B(0,2.481,.302,.169,.074,.033,black,7)
       for(let j=0;j<3;j++)R(0,2.061+j*.092,.278,0,2.061+j*.092,.318,.019,gold,8,7)
     }
   })
 }
 function drumKit(t,x,y,z,s,stageKit=false){
   const {B,G,R,O,profile,hoop,image}=t
   const shell=stageKit?0x3c4678:0x763827
   G(x,y,z,0,()=>{
     R(0,.386*s,-.08*s,0,.386*s,.353*s,.372*s,shell,7,16)
     R(0,.386*s,.337*s,0,.386*s,.388*s,.392*s,silver,1,16)
     R(0,.386*s,.387*s,0,.386*s,.409*s,.347*s,marble,7,16)
     image('drum',0,.47*s,.421*s,.528*s,.133*s,0,14)
     R(-.157*s,.249*s,.413*s,-.157*s,.249*s,.43*s,.054*s,ink,7,9)
     for(let i=0;i<8;i++){
       let a=PI*i/4
       const u=.38*s*sin(a),v=(.386+.38*cos(a))*s
       R(u,v,-.09*s,u,v,.362*s,.016*s,alum,1,5)
     }
     for(let [u,v,r,d]of [[-.639,.673,.281,.362],[.562,.692,.234,.196],[-.192,.968,.172,.203],[.227,.983,.209,.228]]){
       let x=u*s,y=v*s,z=(abs(u)>.5?-.329:.163)*s
       R(x,y-d*s,z,x,y,z,r*s,shell,7,10)
       R(x,y-.021*s,z,x,y+.003*s,z,(r+.017)*s,silver,1,10)
       R(x,y+.002*s,z,x,y+.017*s,z,(r-.017)*s,marble,7,10)
       hoop(x,y-d*s,z,r*s,.017*s,silver,1,8)
       R(x,.016*s,z,x,y-s*.132,z,.016*s,silver,1,5)
     }
     for(let side of S){
       let u=.841*s*side,v=(side>0?1.212:1.393)*s
       R(u,.073*s,.017*s,u,v+.07*s,.017*s,.019*s,alum,1,5)
       for(let i=-1;i<=1;i++)R(u,.214*s,.017*s,u+s*.284*sin(i*2.092),.026*s,s*.236*cos(i*2.092),.011*s,alum,1,4)
       O(u,v,.017*s,.362*s,.021*s,.362*s,brass,8,0,.104,side*.082,10)
       O(u,v+.021*s,.017*s,.073*s,.046*s,.073*s,brass,8,0,0,0,7)
     }
   })
 }
 function cafeFoyer(t){
   const {B,R,G,O,profile,image,sheet,edge,plate,pipe,trim}=t
   const y=lower
   function museum(){
     G(.146,y,-20.717,0,()=>{
       B(0,.429,0,4.581,.857,1.367,brown,5)
       B(0,.427,0,4.612,.439,1.388,bronze,1)
       B(0,.484,0,4.654,.302,1.423,0x8c4e27,5)
       B(0,.861,0,4.72,.113,1.449,oak,5)
       B(0,.984,0,4.737,.029,1.461,warm,2)
       B(0,.964,0,4.623,.149,1.394,mahogany,5)
       B(0,.461,.734,1.763,.236,.048,brass,8)
       image('gift',0,.464,.775,1.559,.167,0,14)
       for(let s of S){
         B(2.223*s,2.114,0,.038,2.251,1.37,glass,9)
         B(0,2.14,s*.664,4.493,2.251,.028,glass,9)
         for(let j of S)B(s*2.236,2.152,.693*j,.063,2.302,.067,brass,1)
       }
       B(0,3.351,0,4.71,.179,1.542,brass,1)
       B(0,3.249,.017,4.507,.064,1.336,cream,2)
       B(0,3.513,0,4.281,.172,1.321,walnut,5)
       B(-1.695,2.137,-.033,.831,2.092,.142,bronze,1)
       image('art1',-1.695,2.127,.061,.774,1.765,0,10)
       B(1.695,2.137,-.033,.828,2.093,.146,bronze,1)
       image('art2',1.695,2.127,.064,.778,1.752,0,10)
     })
     drumKit(t,.146,y+1.053,-20.672,1.134)
   }
   function host(){
     G(5.473,y,-20.624,0,()=>{
       B(0,.557,.313,3.578,1.114,.721,walnut,5)
       B(0,.132,.31,3.652,.239,.859,ink,7)
       B(0,.639,.663,3.589,.679,.151,0x852522,18)
       B(0,1.117,.29,3.719,.139,.822,ink,3)
       B(0,1.009,.747,3.513,.038,.074,warm,2)
       image('script',0,.639,.764,2.039,.58,0,13)
       for(let s of S){
         B(s*1.668,.528,-.38,.243,1.056,.767,oak,5)
         B(1.639*s,1.081,-.331,.321,.128,.825,ink,3)
       }
       B(1.177,1.267,.297,.21,.371,.157,steel,1)
       B(1.177,1.523,.31,.586,.383,.073,iron,7,0,.216)
       B(-.996,1.436,.354,.44,.52,.079,bronze,1)
       image('art3',-.996,1.438,.409,.384,.462,0,11)
       for(let i=0;i<5;i++)B(-1.53+i*.091,1.253,.326,.086,.114,.493,cream,6)
     })
     for(let [x,z,w]of [[-5.417,-14.115,6.948],[13.319,-15.782,6.296]]){
       let a=x>0?-H:H
       G(x,y,z,a,()=>{
         B(0,.357,0,w,.74,.722,oak,5)
         B(0,.654,0,w+.044,.127,.761,brass,1)
         B(0,3.372,-.029,w+.078,.269,.814,walnut,5)
         B(0,3.529,0,w+.112,.087,.797,brass,1)
       })
       for(let i=0;i<4;i++){
         const v=(i-1.5)*w/4
         displayCase(t,x,z-v*sin(a),a,i===2?0:i+1,2.889,w/4-.096)
       }
     }
   }
   function entrance(){
     const z=-24.181
     for(let [x,X]of [[-6.43,center-3.799],[center+3.799,14.121]]){
       B((x+X)*.5,y+2.732,z,X-x,5.536,.319,0x8d452e,5)
       B((x+X)*.5,y+.741,z,X-x,1.487,.409,mahogany,5)
       B((x+X)*.5,y+1.51,z,X-x,.071,.474,oak,5)
       for(let i=0;i<3;i++){
         const u=x+(i+.5)*(X-x)/3
         frame(t,'art'+i,u,y+2.791,z+.176,1.372,1.985)
         frame(t,'art'+(i+1),u,y+2.77,z-.169,1.369,1.989,PI,1)
       }
     }
     G(center,y,z,0,()=>{
       B(0,4.632,0,8.523,1.687,.439,iron,18)
       B(0,3.819,0,8.52,.136,.513,brass,1)
       B(0,3.686,0,8.587,.116,.572,cream,2)
       image('club',0,4.416,.247,4.921,.594,0,13)
       image('up',0,4.396,-.254,4.822,.562,PI,12)
       const points=[]
       for(let s of S){
         B(3.839*s,1.919,0,.309,3.88,.516,walnut,5)
         B(3.791*s,1.923,.282,.239,3.882,.133,brass,1)
         B(3.791*s,1.93,-.26,.238,3.86,.106,brass,1)
         for(let i=0;i<25;i++)points.push([s*3.789,.186+i*.141,.367,.035])
       }
       bulbs(t,points,gold)
     })
     G(9.832,y,-23.957,0,()=>{
       B(0,.827,0,4.311,1.649,.833,walnut,5)
       B(0,.192,0,4.383,.341,.912,iron,1)
       B(0,1.678,0,4.461,.162,.954,oak,5)
       for(let i=0;i<4;i++)B((i-1.5)*1.039,.912,.417,.946,.94,.066,bronze,1)
       image('hall',0,1.096,.467,3.175,.338,0,13)
     })
     for(let [a,b]of [[-10.496,-9.363],[-6.51,-3.852]]){
       B(13.894,y+2.705,(a+b)*.5,.219,5.414,b-a,0x70352b,5)
       B(13.895,y+1.616,(a+b)*.5,.291,.131,b-a,brass,1)
     }
     B(13.894,y+4.427,-7.92,.291,1.938,3.21,mahogany,5)
     image('hall',13.712,y+4.201,-7.921,2.709,.439,-H,12)
     B(14.716,y+.968,-5.071,.692,1.953,2.647,brown,5)
     for(let i=0;i<3;i++)B(14.713,y+.714+i*.647,-5.071,.754,.098,2.763,brass,1)
     for(let i=0;i<4;i++)frame(t,'art'+i,-6.364,y+2.538,-18.347-i*1.451,1.115,1.739,H,1)
     for(let i=0;i<5;i++)frame(t,'art'+i%4,4.286+i*1.915,y+2.817,-4.138,1.446,1.822,PI,1)
   }
   function lighting(){
     for(let [x,z,w,d] of [[.396,-19.371,11.219,8.401],[8.394,-8.434,10.12,8.433],[10.412,-17.226,6.937,10.138]]){
       for(let i of S){
         B(x+i*(w/2),-.837,z,.317,.567,d+.298,walnut,5)
         B(x+i*(w/2),-1.146,z,.211,.057,d+.367,warm,33)
         B(x,-.837,z+i*(d/2),w+.449,.567,.287,walnut,5)
         B(x,-1.143,z+i*(d/2),w+.121,.047,.174,warm,33)
       }
       for(let i of S)for(let j of S){
         const u=x+i*w*.274,v=z+j*d*.313
         R(u,-.524,v,u,-1.511,v,.039,steel,1,6)
         profile(u,-1.732,v,.291,.271,.291,gold,1,9,4)
         R(u,-1.646,v,u,-1.751,v,.284,warm,33,10)
       }
     }
     for(let x of [-4.863,-2.21,.131,2.877,5.812,10.421]){
       const z=-21.363
       B(x,-.749,z,.147,.446,5.791,iron,1)
       for(let i=0;i<4;i++){
         let v=z+(i-1.5)*1.397
         R(x,-.958,v,x,-1.259,v,.108,iron,1)
         R(x,-1.254,v,x,-1.281,v,.093,warm,33,7)
       }
     }
   }
   t.k.phases(museum,host,entrance,lighting)
 }
 // Two independent islands. Narrow aisle tables use the same height as
 // the banquettes; the long mirrored cocktail-bar counter is stood height.
 function drinks(t,x,z,a,w,d,double){
   const {G,B,R,profile,image,O}=t
   G(x,lower,z,a,()=>{
     const count=double?12:9
     for(let s of S){
       const q=d-.263
       B(0,.582,s*q,w*2,1.137,.469,mahogany,5)
       B(0,.596,s*(d-.084),w*2,.887,.173,brown,18)
       B(0,.093,s*q,w*2,.176,.531,ink,7)
       B(0,1.067,s*q,w*2,.133,.803,0x694333,42)
       B(0,1.013,s*(d+.096),w*2+.041,.041,.098,alum,1)
       B(0,.953,s*(d+.062),w*2,.051,.071,double?lavender:orange,2)
       R(-w,.181,s*(d+.19),w,.181,s*(d+.19),.027,brass,1,6)
       B(s*(w-.237),.517,0,.416,1.043,2*d-.843,brown,18)
       B(s*(w-.265),1.068,0,.777,.135,d*2-1.261,0x764627,42)
       B(s*(w-.041),.996,0,.171,.061,2*d-.789,brass,1)
       for(let i=0;i<5;i++){
         const x=(i-2)*w*.413
         B(x,.536,s*d,.071,.884,.063,brass,1)
         R(x,.191,s*(d+.014),x,.193,s*(d+.204),.022,brass,1,6)
         if(i!==2)profile(x,1.137,s*(d-.382),.041,.216,.041,[glass,walnut,steel][i%3],1,7,2)
       }
     }
     const n=double?30:17
     const c=[0x28554b,0xd6b055,0x87afc4,0x621b29,0x4a1d14]
     for(let s of S){
       for(let i=0;i<2;i++){
         const x=s*(w-1.32),r=double?.472:.166,z=i?.27:-.27
         B(x,i?1.507:1.199,z,1.716,.092,r,ink,1)
         B(x,i?1.574:1.271,z,1.745,.046,r+.013,double?cyan:warm,33)
         for(let j=0;j<8;j++){
           const u=x+(j-3.5)*.202,h=.229+.091*cos(i+2*j)
           profile(u,i?1.601:1.302,z,.062,h,.062,c[(j+i)%5],7,6,2)
           B(u,i?1.678:1.377,z+.018,.093,.081,.087,j%3?cream:wine,6)
         }
       }
       const u=s*(w-.589)
       B(u,1.243,0,.847,.554,.713,ink,1)
       B(u,1.564,0,.823,.047,.711,silver,1)
       R(u,1.599,0,u,2.097,0,.069,brass,1,8)
       R(u-.416,1.953,0,u+.419,1.953,0,.071,brass,1,7)
       for(let i=-2;i<=2;i++){
         R(u+.16*i,1.864,0,u+.16*i,2.157,0,.026,steel,1,6)
         O(u+.16*i,2.211,0,.042,.097,.042,c[i+2],7,0,0,0,6)
       }
     }
     for(let k=0;k<(double?3:2);k++){
       const v=(k-(double?1:.5))*(double?1.397:1.292)
       B(0,4.636,v,w*2+.144,.176,.198,steel,1)
       for(let j=0;j<n;j++){
         const x=(j-(n-1)/2)*(w*1.959/n)
         const y=3.289+.497*cos(j*2.372+k*1.484)+.239*sin(3.117*j-k)
         const h=.378+.084*cos(j*1.394)
         R(x,4.667,v,x,y+.17,v,.009,steel,1,4)
         B(x,y+h*.5,v,.112,.073,.119,alum,1)
         B(x,y,v,.091,h,.093,double?[lavender,cyan,0xd1ceff,0xede9fd][(j+k)%4]:[warm,red,pink,0xf7d8c4][(j+k)%4],33)
       }
     }
     for(let s of S){
       B(0,4.183,s*d,2*w+.11,.329,.127,bronze,1)
       B(0,4.001,s*d,2*w+.073,.033,.091,double?lavender:warm,30)
     }
   })
 }
 function diningRoom(t){
   const {k,B,G,R,O,profile,hoop,pipe,sheet,edge,image,trim}=t
   const y=lower
   const art=['art0','art1','art2','art3']
   function cafeWalls(){
     for(let [a,b]of [[-39.137,-38.601],[-35.634,-28.491],[-25.192,-24.118]]){
       const z=.5*(a+b),w=b-a
       B(13.999,y+2.683,z,.302,5.473,w,mahogany,5)
       B(13.999,y+.694,z,.359,1.312,w,brown,18)
       B(13.999,y+1.377,z,.421,.134,w,oak,5)
       if(w>3)for(let s of S)for(let i=-1;i<=1;i++)frame(t,art[1+i],13.999+s*.161,y+2.709,z+2.173*i,1.588,2.064,s*H,1)
     }
     for(let [z,w]of [[-26.844,3.471],[-37.118,3.132]]){
       B(13.999,y+4.316,z,.327,2.228,w,mahogany,5)
       B(13.999,y+3.212,z,.421,.208,w,bronze,1)
       B(13.999,y+3.126,z,.427,.067,w,warm,2)
       image('bar',13.798,y+3.996,z,w*.81,.417,-H,13)
       image('stage',14.19,y+3.996,z,w*.757,.426,H,12)
     }
     for(let i=0;i<5;i++){
       const z=-40.312+3.261*i
       if(i===0||i===4)frame(t,art[(i+3)%4],-8.596,y+2.562,z,1.973,2.371,H,1)
       if(i<1||i>3)continue
       displayCase(t,-7.721,z+.161,H,i,3.826,2.219)
     }
     for(let x of [-4.772,12.464])for(let i=0;i<4;i++){
       const q=y+4.829,z=-26.798-i*4.338
       R(x,q,z,x,y+5.381,z,.019,alum,1,5)
       B(x,q,z,3.521,.249,.117,oak,5)
       B(x,q-.164,z,3.431,.083,.115,warm,2)
     }
     for(let i=0;i<5;i++)frame(t,art[(3+i)%4],14.256,y+2.681,-40.288-i*2.306,1.428,2.38,-H,i%2)
   }
   function diningEast(){
     // The curved booth follows the round seven-table fan.
     const z=-29.481,x=33.87,n=18
     const back=arc(x,y+.421,z,5.414,.107,PI-.109,n),top=arc(x,y+1.593,z,5.414,.107,PI-.109,n)
     t.join(back,top,0x8a382d,41)
     pipe(back,.087,brown,5,5);pipe(top,.069,mahogany,7,5)
     for(let i=0;i<back.length;i++)R(...back[i],...top[i],.052,bronze,1,5)
     for(let j=0;j<6;j++){
       const a=(j+.48)*.468+.167,r=5.023
       const u=x+r*sin(a),v=z+r*cos(a)
       G(u,lower,v,a,()=>{
         B(0,3.163,0,2.496,2.074,.137,mahogany,5)
         B(0,3.071,-.074,2.271,1.714,.056,bronze,1)
         image(j%3===0?'crew':art[j%4],0,3.051,-.117,2.132,1.551,PI,10)
         B(0,4.009,-.14,2.207,.046,.079,warm,33)
       })
     }
     for(let i=0;i<6;i++){
       const x=15.85+3.977*i
       frame(t,art[(i+1)%4],x,y+2.208,-39.083,1.361,2.145,0,1)
       frame(t,art[i%4],x+1.572,y+2.323,-39.081,1.279,1.716)
       frame(t,i%2?'concert':'crew',x+.692,y+2.322,-20.211,i%2?3.191:1.893,1.963,PI)
       B(x,y+4.743,-39.031,3.586,.149,.339,bronze,1)
       B(x,y+4.627,-38.974,3.331,.049,.184,lavender,33)
     }
     B(38.943,y+.581,-34.528,.633,1.143,4.063,mahogany,5)
     B(38.943,y+1.151,-34.531,.703,.121,4.091,black,7)
     for(let i=0;i<7;i++){
       const x=24.637+i*1.761
       B(x,y+4.912,-30.103,.249,.911,18.656,steel,1)
       for(let j=0;j<6;j++){
         const z=-22.338-j*2.99
         R(x,y+4.821,z,x,y+4.127,z,.119,black,7,7)
         R(x,y+4.123,z,x,y+4.086,z,.086,cream,2,7)
       }
     }
   }
   function privateRoom(){
     B(24.126,y+4.77,-6.043,17.859,.083,7.254,ink,6)
     for(let s of S){
       const z=-6.072+3.885*s
       B(24.086,y+4.531,z,17.817,.73,.413,brown,5)
       B(24.071,y+4.164,z,17.791,.091,.461,cream,33)
       for(let i=0;i<6;i++){
         const x=16.397+i*2.935,z=-6.087+s*4.283
         const a=s>0?PI:0
         frame(t,i%3?art[(i+1)%4]:'crew',x,y+2.254,z,1.761,2.482,a,i%2)
         B(x+1.413,y+2.093,z,.151,4.851,.351,oak,5)
       }
     }
     for(let j=0;j<4;j++){
       const x=17.282+j*4.259
       R(x,y+4.791,-5.913,x,y+3.404,-5.913,.031,brass,1)
       R(x,y+3.491,-5.913,x,y+3.226,-5.913,.723,brass,1,12)
       R(x,y+3.228,-5.913,x,y+3.161,-5.913,.643,cream,33,12)
     }
     frame(t,'concert',33.181,y+2.669,-5.938,5.462,2.951,-H)
     B(33.063,y+.842,-5.938,.206,1.596,5.572,walnut,5)
     image('hall',32.918,y+.784,-5.938,3.482,.481,-H,13)
   }
   function grids(){
     for(let j=0;j<7;j++){
       const z=-25.183-j*3.117
       B(2.811,y+5.182,z,22.906,.432,.227,iron,1)
       for(let i=0;i<6;i++){
         let x=-6.829+3.644*i
         B(x,y+4.984,z,.211,.397,.464,black,1)
         R(x,y+5.032,z,x-.118,y+4.423,z,.141,iron,1,8)
         R(x-.118,y+4.426,z,x-.128,y+4.379,z,.118,j%3?warm:pink,33,7)
       }
     }
     for(let j=0;j<7;j++)B(-7.331+j*3.41,y+5.163,-33.817,.184,.474,19.693,coal,1)
   }
   k.phases(cafeWalls,diningEast,privateRoom,grids,
     function cafeBar(){drinks(t,center,-30.313,0,3.691,.918,false)},
     function ovalBar(){drinks(t,18.927,-30.626,H,4.927,2.113,true)})
 }
 function stageDeck(t){
   const {B,R,O,G,profile,hoop,pipe,image,trim,join,plate,k}=t
   const y=lower
   function stageFloor(){
     B(center,y+.322,-46.741,12.058,.644,6.724,black,1)
     B(center,y+.67,-46.732,12.081,.078,6.727,0x665154,53)
     B(center,y+.326,-43.364,12.099,.621,.086,ink,18)
     B(center,y+.668,-43.301,12.143,.049,.074,silver,1)
     B(center,y+.579,-43.288,12.034,.039,.058,pink,20)
     B(center,y+.843,-47.683,3.993,.278,2.483,black,18)
     B(center,y+.991,-47.691,4.091,.034,2.503,iron,53)
     B(center,y+.945,-46.422,4.09,.027,.083,blue,20)
     B(center,y+2.771,-49.894,21.063,5.324,.329,ink,29)
     B(center,y+3.29,-49.568,8.012,3.991,.263,black,7)
     image('concert',center,y+3.163,-49.411,7.782,3.374,0,21)
     trim(center,y+3.209,-49.393,7.901,3.551,bronze,1,.046,.067)
     B(center,y+1.268,-49.458,7.991,.079,.139,cyan,20)
     for(let s of S){
       const x=center+s*5.941
       G(x,0,0,0,()=>{
         B(s*2.387,y+2.772,-46.401,4.711,5.384,5.607,0x701930,29)
         B(s*2.411,y+.593,-43.442,4.743,1.119,.437,black,18)
         for(let j=0;j<8;j++){
           const u=s*(.351+j*.607)
           R(u,y+.823,-43.489,u,y+5.172,-43.489,.221,0x702338,29,7)
         }
         B(-s*.785,y+2.864,-49.251,2.126,4.337,.277,steel,1)
         image('full',-s*.798,y+2.908,-49.079,2.013,4.103,0,52)
         for(let i=0;i<3;i++){
           const z=-45.31-i*1.549
           B(0,y+2.829,z,.349,4.249,1.361,ink,7)
           image('full',-s*.195,y+2.871,z,1.103,3.84,-s*H,52)
         }
       })
     }
     const bulbs0=[]
     for(let i=-26;i<=26;i++)bulbs0.push([center+i*.223,y+.274,-43.286,.044])
     bulbs(t,bulbs0,red)
   }
   function audioStacks(){
     for(let s of S){
       G(center+s*5.453,y+.724,-44.519,-s*.176,()=>{
         for(let j=0;j<3;j++){
           const y=.537+j*1.089
           B(0,y,0,1.143,1.07,.889,0x222028,7)
           R(0,y,.441,0,y,.482,.396,steel,1,15)
           R(0,y,.481,0,y,.496,.362,black,55,15)
           R(0,y,.494,0,y,.529,.122,iron,7,11)
           B(0,y-.454,.489,.22,.048,.047,silver,1)
           for(let v of S)B(v*.521,y,.45,.036,.993,.062,iron,1)
         }
       })
       G(center+s*3.719,y+.73,-47.643,-s*.246,()=>{
         B(0,.629,0,1.337,1.241,.671,black,7)
         B(0,.568,.351,1.233,.998,.037,0x504043,18)
         B(0,1.147,.357,1.243,.12,.045,brass,1)
         image('drum',0,.794,.389,1.077,.227,0,12)
         for(let i=-3;i<=3;i++)R(i*.134,1.141,.382,i*.134,1.14,.424,.029,steel,1,6)
       })
       for(let n=0;n<2;n++){
         const x=center+s*(.961+n*2.366)
         B(x,y+.874,-43.943,.931,.36,.507,black,7,0,-.31)
         B(x,y+.911,-43.687,.879,.311,.049,iron,18,0,-.31)
         B(x,y+.929,-43.668,.261,.061,.057,steel,1,0,-.31)
       }
       const lead=center+s*2.66
       pipe([[lead,y+.739,-45.081],[lead+.213,y+.738,-44.663],[lead-.212,y+.735,-44.404],
         [lead+.42,y+.739,-44.174],[lead+s*.539,y+.739,-44.386],[lead+s*2.196,y+.739,-45.219],
         [lead+s*1.083,y+.74,-47.534]],.016,coal,7,5)
     }
   }
   function rig(){
     for(let z of [-48.659,-44.522]){
       for(let s of S){
         R(-2.161,y+4.779,z+s*.153,10.152,y+4.779,z+s*.153,.039,alum,1,6)
         R(-2.161,y+5.121,z,10.152,y+5.121,z,.037,alum,1,6)
         for(let i=0;i<10;i++){
           let x=-2.161+i*1.23
           R(x,y+4.779,z+s*.153,x+.615,y+5.121,z,.018,steel,1,4)
           R(x+.615,y+5.121,z,x+1.23,y+4.779,z+s*.153,.018,steel,1,4)
         }
       }
       for(let j=0;j<10;j++){
         const x=center+(j-4.5)*1.177,angle=(j-4.5)*.159
         R(x,y+4.779,z,x,y+4.498,z,.041,steel,1,6)
         B(x,y+4.472,z,.387,.256,.319,black,7)
         R(x,y+4.438,z,x-.094*angle,y+4.134,z+.093,.141,iron,1,9)
         R(x-.094*angle,y+4.139,z+.093,x-.101*angle,y+4.106,z+.109,.119,pink,20,9)
         if(j%2===0||j===9)image('full',x-.177*angle,y+2.453,z+.471,1.626,3.333,0,31,-.222,-.088*angle)
       }
     }
   }
   k.phases(stageFloor,audioStacks,rig)
 }
 function electric(t,col,bass){
   const {B,R,O}=t
   const finish=bass?cream:col
   const outline=[[-.309,.912],[-.293,.835],[-.23,.794],[-.121,.768],[-.041,.788],
     [.026,.846],[.048,.883],[.145,.864],[.096,.936],[.072,.994],
     [.089,1.061],[.14,1.119],[.012,1.066],[-.043,1.076],[-.142,1.147],
     [-.241,1.138],[-.313,1.054]]
   contour(t,outline,(x,y)=>[x,y,.276],(x,y)=>[x,y,.204],finish,32)
   B(.308,1.089,.243,.708,.057,.049,walnut,5,0,0,.281)
   B(.301,1.087,.272,.666,.044,.019,iron,7,0,0,.281)
   B(.736,1.218,.256,.191,.066,.069,col,7,0,0,.281)
   for(let i=0;i<3;i++)for(let s of S){
     const x=.676+i*.051,y=1.19+i*.015
     R(x,y,.27,x,y+s*.056,.27,.008,alum,1,5)
     B(x,y+s*.063,.27,.023,.021,.024,silver,1)
   }
   for(let i=-1;i<=1;i++)R(-.224,.941+i*.014,.311,.717,1.197+i*.014,.291,.0022,silver,1,4)
   O(-.096,.966,.27,.119,.084,.027,bass?black:cream,7,0,0,.281,8)
   for(let i=0;i<2;i++)B(-.147+i*.104,.954+i*.033,.298,.042,.117,.017,iron,1,0,0,.302)
   B(-.219,.926,.296,.024,.157,.016,alum,1,0,0,.302)
   for(let i=0;i<3;i++)O(-.261+.056*i,.841-i*.013,.294,.012,.013,.011,brass,8,0,0,0,6)
 }
 function musician(t,x,y,z,a,style){
   // Four fictional players. Heads, pick hands, singing gestures and
   // paired drumsticks follow the same beat as the optional score.
   const {B,G,R,O,pipe,profile}=t
   const skin=[0x986347,0xdd9b73,0x97583f,0xe0a679][style]
   const hair=[0x1e1519,0x30181a,0x211619,0x8a5440][style]
   const coat=[0x754126,0xb82a37,0x244a60,0x183343][style]
   const jeans=[0x1c2434,0x291c21,0x30405b,0x32303b][style]
   const drums=style===2,sing=style===1,hip=drums?.552:.915
   G(x,y,z,a,()=>{
     function limb(a,b,r,c,tag=44,n=7){R(...a,...b,r,c,tag,n)}
     for(let s of S){
       const knee=[s*(drums?.261:.146),.468,drums?.278:.071],foot=[s*.199,.117,drums?.386:s*.081]
       limb([s*.113,hip,.007],knee,.087,jeans,43)
       limb(knee,foot,.067,jeans,43)
       O(...knee,.083,.091,.086,jeans,43,0,0,0,7)
       O(foot[0],.087,foot[2]+.038,.087,.079,.164,0x19171b,43,s*.213,0,0,7)
       B(foot[0],.025,foot[2]+.051,.143,.034,.277,style%2?iron:cream,43,s*.213)
     }
     O(0,hip,.017,.191,.163,.129,jeans,43,0,0,0,9)
     O(0,hip+.268,.013,.213,.371,.124,coat,44,0,-.031,0,11)
     O(0,hip+.427,.017,.238,.183,.132,coat,44,0,0,0,10)
     B(0,hip+.115,.125,.308,.061,.019,black,44)
     B(.01,hip+.122,.141,.067,.046,.018,brass,44)
     if(!drums){
       B(0,hip+.362,.138,.113,.287,.021,sing?black:cream,44,0,.017)
       for(let s of S)B(s*.074,hip+.389,.133,.037,.316,.049,coat,44,0,0,-.148*s)
     }
     limb([0,hip+.452,.013],[0,hip+.642,.021],.084,skin)
     O(0,hip+.722,.041,.117,.149,.128,skin,45,0,.097,0,11)
     O(0,hip+.787,.002,.133,.116,.141,hair,45,0,0,0,10)
     O(0,hip+.702,.172,.021,.028,.027,skin,45)
     O(0,hip+.655,.154,.034,sing?.014:.006,.011,0x57241a,50)
     for(let s of S){
       O(s*.047,hip+.735,.164,.023,.009,.009,black,45)
       O(s*.111,hip+.713,.047,.017,.036,.024,skin,45)
       O(s*.109,hip+.755,.061,.021,.057,.04,hair,45)
       if(sing||style===3)O(s*.116,hip+.623,-.036,.052,.211,.084,hair,45,0,s*.14,0,8)
       if(style===0)O(s*.048,hip+.732,.165,.049,.027,.012,ink,45)
     }
     if(drums){
       R(0,0,0,0,.487,0,.044,steel,1)
       profile(0,.411,0,.216,.082,.216,black,7,9)
       for(let s of S){
         const tag=s<0?48:49,wrist=[s*.307,.839,.368],elbow=[s*.317,.678,.119]
         limb([s*.194,.961,.019],elbow,.076,coat)
         limb(elbow,wrist,.048,skin,tag)
         O(...wrist,.049,.047,.063,skin,tag)
         limb(wrist,[s*.468,.961,.794],.013,oak,tag,5)
       }
     }else if(sing){
       const stand=.369
       R(0,.023,stand,0,1.563,stand,.011,alum,1,7)
       for(let s of [-1,0,1])R(0,.219,stand,.233*sin(s*2.073),.021,stand+.197*cos(s*2.073),.013,steel,1,5)
       R(0,1.559,stand,0,1.589,.216,.024,ink,1,7)
       O(0,1.589,.211,.041,.038,.046,alum,1)
       limb([-.176,1.359,.021],[-.261,1.136,.196],.073,coat)
       limb([-.261,1.136,.196],[-.027,1.452,.356],.049,skin)
       O(-.012,1.461,.351,.051,.067,.049,skin,44)
       limb([.191,1.354,.017],[.421,1.19,.143],.062,coat,47)
       limb([.421,1.19,.143],[.699,1.357,.194],.046,skin,47)
       O(.719,1.374,.178,.054,.067,.043,skin,47)
     }else{
       R(-.182,1.489,.081,-.024,1.011,.211,.032,ink,7,6)
       R(-.192,1.463,.024,-.206,.983,.237,.023,iron,7,6)
       electric(t,style===3?brass:cherry,style===3)
       limb([-.186,1.357,.008],[-.339,1.121,.171],.069,coat)
       limb([-.339,1.121,.171],[-.124,.994,.319],.05,skin,46)
       O(-.096,.975,.323,.058,.051,.037,skin,46)
       limb([.188,1.334,.017],[.269,.995,.123],.067,coat)
       limb([.269,.995,.123],[.383,1.087,.254],.049,skin)
       O(.402,1.115,.269,.047,.048,.049,skin,44)
     }
   })
 }
 function players(t){
   const y=lower+.718
   t.k.phases(function rhythm(){
      drumKit(t,3.948,lower+1.011,-47.021,.923,true)
      musician(t,3.949,lower+1.014,-47.739,0,2)
    },function voices(){
      musician(t,4.061,y,-44.926,-.034,1)
      musician(t,1.158,y,-45.261,.172,0)
    },function bass(){
      musician(t,6.893,y,-45.235,-.215,3)
    })
 }
 // Night Shift. An original, instrumental 32-bar number. Instrument
 // envelopes and the stage use a single 112 BPM transport. The sound
 // system supplies both the context and the room bus.
 const [sourceX,sourceZ]=world(...portal(center,-44.829))
 function voice(eye){
   if(!eye||!Number.isFinite(datum)||eye.y>datum+.041||eye.y<datum-5.911||
       abs(eye.x-cityX)>42.731||abs(eye.z-cityZ)>43.112)return null
   const [x,z]=front(...reverse(eye.x,eye.z))
   if(!inRooms(x,z,cellar))return null
   const foyer=z> -24.22,wing=x>13.95
   return {x:sourceX,y:datum+lower+2.133,z:sourceZ,foyer,wing}
 }
 function attach(ctx,out){
   let bus,filter,pan,hiss,bass,guitar,lead,tail,last
   const notes=[],active=new Set(),stats={active:false,phase:0,bar:0,voices:0,strikes:0}
   function setup(){
     if(bus)return
     bus=ctx.createGain();bus.gain.value=0
     filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.651
     pan=ctx.createStereoPanner()
     bus.connect(filter);filter.connect(pan);pan.connect(out)
     const wave=arr=>ctx.createPeriodicWave(new Float32Array(arr.length),new Float32Array(arr))
     bass=wave([0,1,.32,.118,.079,.132,.036])
     guitar=wave([0,1,.551,.482,.343,.279,.169,.133,.179,.073,.11,.057,.038,.056])
     lead=wave([0,1,.161,.445,.301,.09,.11,.073,.082])
     const count=floor(ctx.sampleRate*.33)
     hiss=ctx.createBuffer(1,count,ctx.sampleRate)
     const data=hiss.getChannelData(0)
     let seed=1501,prior=0
     for(let j=0;j<count;j++){
       seed=(Math.imul(seed,1664525)+1013904223)>>>0
       const d=seed/2147483648-1
       data[j]=d-.751*prior;prior=d
     }
   }
   const root=[33,36,29,31,33,40,38,31]
   const riff=[
     [[0,69,.75],[1.32,72,.61],[2,76,.85],[3.5,74,.31]],
     [[0,72,1.51],[1.75,69,.31],[2.5,67,.81],[3.29,64,.331]],
     [[.45,65,.46],[1,69,.621],[1.72,72,.821],[3,76,.753]],
     [[0,74,.837],[1.5,71,.532],[2.04,67,1.42]]
   ]
   function add(beat,tone,midi,gain,length){
     notes.push([beat/tempo,tone,midi,gain,length/tempo])
   }
   for(let bar=0;bar<32;bar++){
     const r=root[bar%8],start=4*bar,solo=bar>=16&&bar<24
     const halftime=bar<2||bar===15||bar===31
     const kicks=halftime?[0,2]:bar%2?[0,1.74,2.51]:[0,1.51,2,3.51]
     for(let j of kicks)add(start+j,'kick',0,j===0?.174:.131,.544)
     for(let j of [1.022,3.022]){
       if(halftime&&j>2)continue
       add(start+j,'snare',0,.117,.29)
       add(start+j,'clap',50,.068,.176)
     }
     for(let j=0;j<8;j++){
       add(start+j/2+.009,'hat',0,j%2?.029:.019,j===7?.226:.083)
     }
     if(bar%8===7)for(let j of [2.742,3.181,3.454,3.786])add(start+j,'snare',0,.071,.261)
     for(let [at,n,d]of [[.021,0,.898],[1.025,12,.393],[1.53,0,.313],[2.024,7,.828],[3.031,12,.411],[3.51,7,.339]]){
       if(halftime&&at>1&&at<2)continue
       add(start+at,'bass',r+n,.124,d)
     }
     for(let j of halftime?[0,2.49]:[0,.793,2.013,3.52]){
       const pitch=r+12
       add(start+j,'rhythm',pitch,.057,j===0?1.06:.483)
       add(start+j+.029,'rhythm',pitch+7,.048,j===0?1.042:.535)
     }
     if(halftime)continue
     for(let [at,n,d]of riff[bar%4]){
       const v=solo?12:bar>=24?5:0
       add(start+at,'melody',n+v,.062,d)
       if(solo&&d>.6)add(start+at+.311,'rhythm',n+v-5,.028,.332)
     }
   }
   notes.sort((a,b)=>a[0]-b[0])
   const loop=128/tempo
   function sound(kind,n,level,d,at){
     if(active.size>=26)return
     const noise=kind==='snare'||kind==='hat',src=noise?ctx.createBufferSource():ctx.createOscillator()
     const env=ctx.createGain(),attack=kind==='melody'?.019:.003
     if(noise){
       src.buffer=hiss;src.playbackRate.value=kind==='hat'?1.636:.766
     }else if(kind==='kick'){
       src.frequency.setValueAtTime(139,at)
       src.frequency.exponentialRampToValueAtTime(51,at+.079)
       src.frequency.exponentialRampToValueAtTime(43,at+d)
     }else{
       if(kind!=='clap')src.setPeriodicWave(kind==='bass'?bass:kind==='melody'?lead:guitar)
       const f=440*2**((n-69)/12)
       src.frequency.setValueAtTime(f*(kind==='melody'?.941:1.009),at)
       src.frequency.exponentialRampToValueAtTime(f,at+min(.047,d*.39))
       if(kind==='melody')src.frequency.linearRampToValueAtTime(f*1.008,at+d*.782)
     }
     env.gain.setValueAtTime(0,at)
     env.gain.linearRampToValueAtTime(level,at+attack)
     if(kind==='melody'||kind==='bass')env.gain.exponentialRampToValueAtTime(level*.641,at+d*.589)
     env.gain.exponentialRampToValueAtTime(.000044,at+d)
     src.connect(env);env.connect(bus);active.add(src)
     src.onended=()=>{
       src.disconnect();env.disconnect();active.delete(src)
       stats.voices=stats.active?active.size:0
     }
     src.start(at);src.stop(at+d+.019)
     stats.voices=active.size;stats.strikes++
   }
   function silence(){
     if(!stats.active)return
     let now=ctx.currentTime
     bus.gain.setTargetAtTime(0,now,.018)
     for(let src of active)src.stop(now+.091)
     stats.active=false;stats.voices=stats.phase=stats.bar=0
     tail=last=undefined
   }
   function update(eye,yaw,time,now){
     const v=voice(eye)
     if(!v||!Number.isFinite(time)||!Number.isFinite(now)){silence();return}
     setup()
     if(last!=null&&(time<last-.013||time>last+.914))silence()
     const x=v.x-eye.x,z=v.z-eye.z,d=hypot(x,z,v.y-eye.y),t=time%loop
     const power=(v.foyer?.316:v.wing?.69:.91)/(1+d*.052)
     bus.gain.setTargetAtTime(power,now,.124)
     filter.frequency.setTargetAtTime(v.foyer?1338:v.wing?3013:6843-min(d,30)*113,now,.098)
     pan.pan.setTargetAtTime(.737*(x*cos(yaw)+z*sin(yaw))/hypot(d,2.372),now,.103)
     const stop=time+.154,begin=tail??time-.037
     stats.active=true;stats.phase=t;stats.bar=floor(t*tempo/4)+1
     for(let base=time-t;base<=stop;base+=loop){
       for(let [at,kind,n,g,d]of notes){
         const when=base+at
         if(when>stop)break
         if(when>begin)sound(kind,n,g,d,now+max(.001,when-time))
       }
     }
     tail=stop;last=time
   }
   return {stats,update,silence}
 }
 function cornerSign(t){
   const {k,B,R,O,G,pipe,image}=t
   function blade(){
     // The narrow illuminated guitar addresses the junction diagonally,
     // not the adjacent transom, and projects above the corner shop.
     G(-11.779,0,.166,-PI*.25,()=>{
       const shell=[[-1.812,5.373],[-1.401,5.031],[1.41,5.031],[1.812,5.386],[1.812,17.926],
         [1.436,18.397],[-1.439,18.397],[-1.812,17.926]]
       contour(t,shell,(x,y)=>[x,y,.227],(x,y)=>[x,y,-.493],0x4e261e,1)
       const border=shell.map(([x,y])=>[x,y,.281])
       pipe([...border,border[0]],.087,brass,1,6)
       B(0,11.71,.296,3.374,12.895,.112,0x241b29,18)
       B(0,11.667,.367,3.118,12.618,.057,0x241b21,7)
       const pts=[]
       for(let s of S){
         for(let i=0;i<61;i++)pts.push([s*1.649,5.496+i*.206,.41,.061])
         for(let i=-7;i<=7;i++)pts.push([.198*i,11.711+6.442*s,.414,.056])
         B(s*1.468,11.717,.424,.048,12.641,.076,orange,30)
       }
       bulbs(t,pts,0xff9e56)
       const body=[[-.004,5.937],[-.727,6.011],[-1.174,6.334],[-1.322,6.841],[-1.214,7.426],[-.819,8.031],
         [-.743,8.487],[-.93,8.957],[-.894,9.286],[-.616,9.609],[-.122,9.709],
         [.149,9.715],[.603,9.599],[.91,9.253],[.952,8.969],[.733,8.513],[.821,8.016],
         [1.219,7.427],[1.367,6.814],[1.161,6.356],[.739,6.033]]
       contour(t,body,(x,y)=>[x,y,.569],(x,y)=>[x,y,.441],0xbb3427,32)
       pipe([...body,body[0]].map(([x,y])=>[x,y,.601]),.057,neon,30,6)
       B(0,12.091,.492,.387,7.898,.256,0x9d572b,5)
       for(let s of S)B(s*.176,12.691,.681,.039,6.916,.073,0xf7a53c,30)
       for(let j=0;j<21;j++){
         const y=9.782+pow(j/21,1.34)*6.29
         B(0,y,.639,.379,.033,.049,cream,1)
       }
       for(let i=-2;i<=2;i++)R(.083*i,6.967,.673,.071*i,16.472,.676,.012,gold,8,5)
       const head=[[-.173,15.944],[-.462,17.104],[-.338,17.43],[.376,17.429],[.431,17.108],[.177,15.944]]
       contour(t,head,(x,y)=>[x,y,.571],(x,y)=>[x,y,.425],0xc56c35,1)
       pipe(head.map(([x,y])=>[x,y,.602]),.049,sun,2)
       for(let s of S)for(let j=0;j<3;j++)B(s*(.296+j*.061),16.301+j*.353,.521,.371,.104,.17,brass,8)
       R(0,7.628,.641,0,7.628,.697,1.083,bronze,1,18)
       R(0,7.628,.694,0,7.628,.753,1.004,0x68211b,7,18)
       image('script',0,7.694,.796,2.867,.879,0,13)
       image('cafe',0,7.071,.799,1.342,.432,0,12)
     })
   }
   function flags(){
     // All three advertising panels belong on the south return, while
     // the cantina itself opens north of the marquee, on Broadway.
     for(let i=0;i<3;i++){
       const z=-3.869-i*4.812
       G(-12.467,0,z,-H,()=>{
         for(let h of [5.974,14.761]){
           B(0,h,.341,2.613,.133,1.191,iron,1)
           for(let s of S){
             R(s*1.019,h,-.183,s*1.018,h-.893,.816,.041,steel,1,6)
             R(s*1.039,h,.471,s*1.039,h+.851,-.283,.037,steel,1,6)
           }
         }
         B(0,10.381,.719,2.768,9.173,.449,coal,1)
         for(let s of S){
           B(1.341*s,10.388,.983,.043,9.198,.114,iron,1)
           B(1.258*s,10.388,.989,.024,9.01,.044,lavender,2)
         }
         image('full',0,10.382,.966,2.632,9.062,0,i===1?57:56)
         R(0,10.802,.986,0,10.802,1.071,.671,cream,2,14)
         R(0,10.802,1.057,0,10.802,1.114,.512,0x553195,7,14)
         B(0,10.731,1.173,.419,.634,.118,cream,2,0,0,-.223)
         B(0,10.473,1.183,.679,.093,.127,cream,2,0,0,-.223)
         image('bells',0,9.689,1.049,2.241,.442,0,12)
         image('cantina',0,9.273,1.044,1.857,.29,0,13)
       })
     }
   }
   k.phases(blade,flags)
 }
 // Near doors are actual gaps. Folded panels are kept clear of the
 // collision interval used at all four sidewalk thresholds.
 function storeFront(t,x,z,a,w,g,r,label,top,royal=false){
   const {G,B,R,image,trim,join}=t
   G(x,0,z,a,()=>{
     const metal=royal?brass:iron
     B(0,4.619,-.103,w,1.697,.451,royal?bronze:0x24202a,royal?1:7)
     B(0,3.826,.033,w,.121,.391,metal,1)
     B(0,5.361,.119,w,.093,.268,brass,1)
     for(let [u,v]of [[-w*.5,g-r],[g+r,w*.5]]){
       const dx=v-u,X=(u+v)*.5
       if(dx<.06)continue
       B(X,1.947,-.036,dx,3.757,.043,glass,9)
       B(X,.198,.012,dx,.336,.119,metal,1)
       for(let y of [1.086,2.911,3.739])B(X,y,.027,dx,.074,.117,metal,1)
       const n=ceil(dx/1.4)
       for(let j=0;j<n;j++)B(u+.048+j*dx/n,1.938,.041,.077,3.788,.151,metal,1)
     }
     B(w*.5-.053,1.949,.017,.105,3.768,.197,metal,1)
     B(g,3.301,.041,r*2,.924,.195,royal?bronze:ink,1)
     B(g,2.878,.189,r*2+.273,.087,.178,brass,1)
     B(g,.049,.083,r*2,.061,.309,alum,1)
     join([[g-r,.071,.239],[g+r,.071,.239]],[[g-r,.004,1.511],[g+r,.004,1.511]],steel,3)
     for(let s of S){
       const x=g+(r+.084)*s
       B(x,1.955,.046,.138,3.833,.261,metal,1)
       B(x,1.864,.198,.043,3.614,.051,brass,1)
       G(x,0,-.489,-H,()=>{
         trim(0,1.437,0,1.047,2.776,metal,1,.097,.117)
         B(0,1.451,0,.917,2.637,.037,glass,9)
         R(-.313,.678,.092,-.313,1.57,.092,.029,alum,1)
       })
     }
     if(label){
       image(label,0,4.608,.18,min(w*.739,5.173),.936,0,label==='bells'?12:16)
       image(label,0,4.563,-.396,min(w*.651,4.617),.81,PI,12)
     }
     image(top,g,3.328,.187,r*1.752,.289,0,13)
     image(top,g,3.336,-.092,r*1.714,.296,PI,12)
   })
 }
 function cornerStore(t,e){
   const {B,G,R,O,image,profile,trim,plate,hoop}=t
   function exterior(){
     storeFront(e,-9.387,-1.021,0,5.973,1.244,1.126,'script','shop')
     storeFront(e,-12.374,-8.786,-H,15.531,5.025,1.237,null,'shop')
     e.B(-12.385,4.397,-10.342,.274,1.213,11.791,iron,18)
     e.image('script',-12.549,4.485,-9.119,5.179,.927,-H,13)
     e.image('shop',-12.552,4.452,-13.691,2.944,.378,-H,12)
     e.B(-12.381,2.611,-16.701,.213,5.546,.568,stone,27)
     e.B(-6.334,2.103,-1.412,.327,4.244,.91,stone,27)
     e.G(-12.408,0,-1.022,-PI*.25,()=>{
       e.B(0,2.729,-.031,.388,5.491,.533,stone,27)
       e.B(0,.239,.017,.461,.509,.547,bronze,1)
       const colors=[orange,red,cyan,blue,gold,pink,lavender]
       for(let i=0;i<8;i++)
         e.B(0,3.851+.186*i,.246,.502,.159,.061,colors[i%7],30)
     })
     for(let x of [-11.996,-6.709]){
       for(let i=0;i<7;i++)e.B(x,.584+.441*i,-.937,.318,.397,.073,[pink,sun,lavender,cyan,red,warm,blue][i],30)
     }
     e.B(-10.58,.326,-.961,2.229,.425,.068,black,7)
     e.image('newyork',-10.514,.337,-.891,2.071,.172,0,12)
   }
   function cornerCases(){
     const y=street
     B(-6.898,y+.663,-2.524,.421,1.269,1.881,ink,18)
     B(-6.92,y+1.261,-2.524,.496,.063,1.924,alum,1)
     frame(t,'art3',-6.428,2.549,-2.724,1.857,1.839,-H)
     B(-7.919,1.387,-9.335,.347,2.614,6.758,walnut,5)
     for(let s of S){
       for(let i=0;i<4;i++){
         const z=-6.867-1.657*i
         frame(t,'art'+(i+2)%4,-7.917+s*.176,1.661,z,1.223,1.82,s*H)
       }
     }
     B(-7.919,2.698,-9.335,.533,.086,6.919,bronze,1)
     B(-7.919,2.747,-9.335,.529,.041,6.911,sun,2)
     B(-12.281,1.251,-8.118,.126,2.387,4.468,brown,5)
     const colors=[navy,wine,black,cream,orange]
     for(let i=0;i<4;i++){
       B(-11.922,.496+i*.553,-8.108,.704,.068,4.41,brass,1)
       for(let j=0;j<6;j++){
         const z=-6.164-.753*j,x=-11.831
         O(x,.559+i*.553,z,.178,.149,.144,colors[(i+j)%5],6,0,0,0,6)
         B(x+.15,.564+i*.554,z,.216,.037,.217,colors[(i+j)%5],6,0,0,-.114)
       }
     }
     B(-10.313,.119,-12.412,1.114,.197,3.677,iron,7)
     for(let s of S)R(-10.313,.187,-12.41+s*1.623,-10.313,1.773,-12.41+s*1.623,.042,steel,1)
     R(-10.311,1.762,-14.198,-10.311,1.762,-10.677,.036,silver,1)
     hangingShirts(t,Array.from({length:18},(_,i)=>[-10.313,1.621+.016*cos(i),-10.819-i*.186,colors[floor(i/4)%5]]))
     image('script',-10.313,1.421,-10.696,.433,.114,0,12)
     profile(-10.578,.064,-1.607,.211,.394,.217,steel,1,9)
     profile(-10.578,.434,-1.607,.411,.246,.373,bronze,1,9,4)
     G(-10.576,.659,-1.618,0,()=>{
       guitar(t,0,.139,0,1.973,mahogany,false,true)
     })
     for(let x of [-10.939,-8.955]){
       B(x,4.872,-8.667,.146,.248,14.872,coal,1)
       for(let i=0;i<7;i++){
          const z=-2.061-i*2.123
          R(x,4.821,z,x,4.429,z,.103,iron,1)
          R(x,4.429,z,x,4.371,z,.097,warm,33,7)
       }
     }
   }
   t.k.phases(exterior,cornerCases)
 }
 function cantinaRooms(t,e){
   const {G,B,R,O,profile,plate,sheet,trim,pipe,image,edge,k}=t
   const violet=0x674491,dusk=0x4d3763,cap=[navy,wine,red,cream,0x245d80]
   const plan=[[12.73,-1.034],[23.189,-1.034],[23.189,-15.772],[13.789,-15.772],[13.789,-4.161],[12.73,-4.161]]
   function storefronts(){
     storeFront(e,15.435,-1.034,0,5.411,-.162,1.346,'bells','cantina')
     storeFront(e,20.66,-1.034,0,5.071,.014,1.246,null,'pickup',true)
     e.G(20.659,0,-.721,0,()=>{
       e.B(0,6.416,-.051,5.012,4.624,.637,bronze,1)
       e.B(0,6.211,.311,4.359,4.512,.227,glass,28)
       e.B(0,6.443,.43,3.951,3.951,.049,0x49414c,28)
       for(let s of S){
         e.B(s*2.491,4.447,.106,.343,8.972,.683,cream,27)
         e.B(s*2.021,4.185,.519,.099,8.288,.168,brass,1)
         e.B(s*1.671,4.191,.512,.107,8.318,.179,brass,1)
         e.B(s*1.498,2.147,.467,.138,4.278,.169,bronze,1)
         for(let i=0;i<4;i++)e.B(s*(1.348+i*.316),.543,.307,.093,1.004,.624,brass,1)
       }
       e.B(0,8.852,.197,5.387,.407,.813,marble,27)
       e.B(0,8.523,.423,4.985,.111,.479,brass,1)
       e.B(0,4.319,.483,4.517,.426,.339,bronze,1)
       e.B(0,4.397,.631,4.617,.114,.187,brass,1)
       for(let i=-2;i<=2;i++)e.B(i*.611,6.519,.518,.067,3.979,.174,brass,1)
       e.R(0,4.661,.474,0,4.661,.684,.567,bronze,1,15)
       e.R(0,4.661,.681,0,4.661,.749,.438,brass,8,15)
       e.R(0,4.661,.739,0,4.661,.801,.307,iron,7,15)
       e.image('nyc',0,4.681,.819,.412,.198,0,13)
       for(let i=0;i<3;i++)e.B(0,5.271+i*1.362,.553,3.686,.089,.133,bronze,1)
     })
     // Lids occupies the small bay between the cantina and marquee.
     e.B(9.616,2.698,-3.823,6.233,5.539,.237,navy,7)
     e.B(9.616,2.521,-.951,6.189,4.931,.026,glass,9)
     e.B(9.621,4.551,-.978,6.191,1.561,.416,0x2c2734,1)
     e.B(9.622,.297,-.978,6.107,.579,.404,iron,1)
     e.B(9.613,.117,-2.393,6.191,.193,2.747,ink,7)
     e.B(9.613,3.702,-2.393,6.182,.193,2.747,black,1)
     for(let i=0;i<6;i++)e.B(6.536+i*1.212,1.931,-.896,.123,3.903,.185,iron,1)
     e.image('lids',9.597,4.486,-.731,4.264,1.379,0,12)
     for(let i=0;i<4;i++){
       const y=.684+i*.707
       e.B(9.596,y,-2.562,5.893,.086,1.131,steel,1)
       e.B(9.594,y-.041,-2.015,5.878,.041,.056,lavender,2)
       for(let j=0;j<8;j++){
         const x=7.041+j*.732,c=cap[(i*3+j*2)%5]
         e.O(x,y+.138,-2.319,.203,.167,.211,c,6,0,0,0,7)
         e.B(x,y+.117,-2.09,.299,.021,.276,c,6,0,.088)
         e.B(x,y+.186,-2.114,.079,.073,.019,i%2?cream:gold,8)
       }
     }
   }
   function kitchen(){
     plate(plan,street,0xd3c9b7,3)
     plate(plan,4.921,marble,27)
     edges(plan,(a,b,i)=>{
       if(!i)return
       sheet(a,b,street-.096,4.988,marble,27)
       edge(...a,...b,w=>{
         B(0,.152,.001,w,.284,.158,ink,7)
         B(0,4.572,.017,w,.244,.243,cream,3)
         B(0,4.401,.029,w,.092,.123,lavender,2)
       })
     })
     B(18.139,2.541,-3.493,.216,5.034,4.862,violet,7)
     image('full',18.011,2.442,-3.511,4.632,3.639,-H,58)
     image('full',18.259,2.471,-3.511,4.621,3.651,H,58)
     image('bells',17.966,2.761,-3.713,3.391,.839,-H,12)
     image('mobile',18.31,2.577,-3.635,3.537,.524,H,12)
     for(let [x,z,a,w]of [[13.846,-9.974,H,11.076],[23.128,-4.689,-H,6.987],[23.13,-10.598,-H,4.771],[18.419,-15.714,0,8.864]]){
       image('full',x,2.683,z,w,3.383,a,58)
     }
     B(18.452,.587,-13.588,7.728,1.037,1.16,0x4d365a,7)
     B(18.452,1.118,-13.588,7.842,.121,1.263,cream,3)
     B(18.452,.997,-12.986,7.791,.064,.132,plum,2)
     image('pickup',18.439,.613,-12.978,3.163,.388,0,12)
     B(18.481,3.848,-13.911,8.229,1.339,1.856,white,3)
     B(18.494,3.121,-13.898,8.182,.091,1.834,lavender,2)
     for(let i=-2;i<=2;i++){
       const x=18.446+i*1.466
       B(x,3.911,-12.981,1.344,.99,.194,ink,1)
       image('full',x,3.891,-12.866,1.237,.856,0,58)
       image(i%2?'bells':'cantina',x,3.913,-12.851,1.006,.216,0,12)
       B(x,1.311,-13.418,.642,.263,.411,0x92643a,6)
       B(x,1.362,-13.194,.189,.086,.051,black,7)
     }
     for(let x of [15.254,21.431]){
       B(x,1.796,-15.37,1.436,3.409,.713,alum,1)
       for(let j=0;j<3;j++)B(x,.584+j*1.092,-14.981,1.341,1.021,.079,steel,34)
     }
     for(let i=0;i<5;i++){
       const x=14.377+i*1.937
       B(x,4.794,-8.396,.123,.239,14.094,plum,33)
       B(x,4.756,-8.404,.078,.186,14.151,white,33)
     }
   }
   function orders(){
     G(14.284,street,-9.117,H,()=>{
       B(0,.429,0,4.718,.812,.862,0x363138,7)
       B(0,1.249,0,4.789,1.077,.809,ink,7,0,.299)
       for(let i=0;i<5;i++){
         const x=(i-2)*.936
         B(x,1.262,.404,.541,.917,.065,coal,7,0,-.291)
         image('full',x,1.281,.454,.466,.832,0,58,-.291)
         image('order',x,1.319,.482,.426,.128,0,12,-.291)
         B(x+.083,.836,.592,.171,.093,.118,alum,1)
       }
       image('order',0,2.722,.054,3.113,.521,0,12)
     })
     G(22.713,street,-5.166,-H,()=>{
       B(0,1.082,0,5.419,2.162,.732,iron,1)
       B(0,2.333,0,5.442,.469,.831,navy,7)
       image('mobile',0,2.336,.437,4.731,.312,0,12)
       for(let i=0;i<7;i++)for(let j=0;j<3;j++){
         const x=(i-3)*.742,y=.487+j*.629
         B(x,y,.337,.731,.612,.193,cream,3)
         B(x,y,.437,.642,.526,.029,(i+3*j)%5?0x904ede:0xf4cb54,33)
         B(x+.203,y,.462,.131,.041,.057,iron,1)
       }
     })
   }
   function cafeBooths(){
     for(let z of [-8.148,-10.601])G(16.694,street,z,0,()=>{
       B(0,.744,0,1.632,.097,.843,marble,3)
       B(0,.357,0,.393,.767,.413,bronze,1)
       B(0,.877,0,.196,.184,.116,ink,7)
       for(let s of S){
         B(0,.231,s*.794,1.735,.476,.562,0x47363c,6)
         B(0,.781,s*1.035,1.729,.913,.151,0x342a31,6,0,s*.087)
         B(0,.487,.772*s,1.717,.099,.538,0x664141,7)
         B(0,1.253,1.062*s,1.749,.064,.154,brass,1)
       }
     })
     G(20.871,street,-9.949,H,()=>{
       B(0,1.075,0,4.033,.112,.782,marble,3)
       for(let s of S){
         B(1.353*s,.537,0,.161,1.069,.627,bronze,1)
         for(let i=-1.5;i<2;i++){
           const x=i*.913,z=.707*s
           profile(x,.013,z,.244,.047,.244,iron,1,8)
           R(x,.063,z,x,.744,z,.037,alum,1,6)
           profile(x,.706,z,.232,.081,.232,coal,7,8)
         }
       }
     })
   }
   k.phases(storefronts,kitchen,orders,cafeBooths)
 }
 function build(k,b,q){
   signs(k,()=>{
     k.group(entryX,0,entryZ,H,()=>{
       const zone=window.BroadwayMeshes(k,0,{cards,width:W,height:D,material:surface,windows:()=>null})
       const e=zone(0),shop=zone(1),foyer=zone(2),hall=zone(3),lobby=zone(4),patio=zone(5),bell=zone(6)
       k.phases(function steps(){descent(foyer)},function streetHall(){rockStore(shop)},function border(){portalArch(e)},
         function canopy(){theatreCanopy(e)},function rooftop(){terraceRoom(patio,e)},
         function offices(){officeRooms(lobby,e)},function tables(){clubFurniture(hall)},
         function foyerCases(){cafeFoyer(foyer)},function cafeLights(){diningRoom(hall)},
         function liveRoom(){stageDeck(hall)},function onstage(){players(hall)},function corner(){cornerSign(e)},
         function shopCorner(){cornerStore(shop,e)},function atBell(){cantinaRooms(bell,e)})
     })
   })
 }
 function install(){
   window.ParamountClub={place,build,opening,visitors,voice,attach,seat:guest}
   if(window.Landmarks?.paramount)Object.assign(window.Landmarks.paramount,place)
 }
 install()
})()
