// East 52nd, east side of Park Avenue to the west side of Lexington.
// Each function inherits the surveyed facade frame of its owning building.
// Local +Z is the sidewalk. Nothing in this layer claims extra parcels.
;(()=>{
'use strict'
const {PI,max,min,round}=Math,Q=PI*.5,S=[-1,1]
const deep=0x14191c,black=0x272b2b,alloy=0x616668,nickel=0xb5b5aa,silver=0xe1dcd1,
 bronze=0x433c35,edge=0x83705a,honey=0xc5a476,warm=0xffdf93,concrete=0x91867c,
 glass=0x2b393f,algae=0x4e5650,marble=0xd2c7b7,walnut=0x653e2b,wood=0xab7851
// All doors, wayfinding and finish samples fit on one small, local sheet.
// Opaque print only. This uses the existing clamped label material family.
const swatches={
 grill:[0,0,384,72,'THE GRILL','#302921','#dcc4a0','500 53px Georgia'],
 pool:[384,0,232,72,'THE POOL','#302921','#ddc7a0','500 36px Georgia'],
 number:[616,0,152,72,'99','#302921','#f0d9ad','500 58px Georgia'],
 park:[0,72,261,92,'PARK','#e6e1d2','#be4124','bold 85px Arial'],
 garage:[261,72,304,92,'PARK-LEX','#313737','#edd6a3','bold 51px Arial'],
 exit:[565,72,107,92,'EXIT','#8d241c','#fff6db','bold 44px Arial'],
 entry:[672,72,96,92,'IN','#1b553d','#edf4d9','bold 56px Arial'],
 service:[0,164,261,64,'DELIVERIES','#383834','#dfd5bd','bold 36px Arial'],
 unit:[261,164,304,64,'345 PARK AVENUE','#3a3936','#e3dfcf','500 30px Arial'],
 numerals:[565,164,106,64,'345','#4b4644','#f2e7cd','bold 42px Arial'],
 bay:[671,164,97,64,'116','#434641','#dee0d3','bold 43px Arial'],
 coffee:[0,228,318,72,'DEVOCIÓN','#272927','#efe1be','bold 49px Georgia'],
 bean:[318,228,247,72,'COFFEE','#272927','#c2a982','500 41px Arial'],
 lex:[565,228,203,72,'600','#394544','#eceadf','500 59px Arial'],
 bronze:[0,300,200,84],granite:[200,300,200,84],slat:[400,300,200,84],stripe:[600,300,168,84]
}
function enamel(k){
 const T=k.T,map=k.tex(768,384,c=>{
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   for(const [key,[x,y,w,h,text,bg,fg,font]] of Object.entries(swatches)){
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     if(text){
       box(0,0,w,h,bg)
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font=font
       if(c.letterSpacing!==undefined)c.letterSpacing=key==='grill'?'6px':'2px'
       c.fillText(text,w*.5,h*.528,w-20)
     }else if(key==='stripe'){
       box(0,0,w,h,'#e0ac40')
       c.transform(1,0,-.68,1,0,0)
       for(let i=0;i<240;i+=28)box(i,0,14,h,'#1a1e1d')
     }else if(key==='slat'){
       for(let i=0;i<h;i+=7){
         box(0,i,w,7,'#333739');box(0,i+1,w,4,'#585c59');box(0,i+1,w,1,'#999c92')
       }
     }else{
       const g=c.createLinearGradient(0,0,w,0),brown=key==='bronze'
       g.addColorStop(0,brown?'#292320':'#746f69')
       g.addColorStop(.15,brown?'#453f36':'#a8a197')
       g.addColorStop(.49,brown?'#564b40':'#b2aaa0')
       g.addColorStop(.84,brown?'#464037':'#a59f94')
       g.addColorStop(1,brown?'#332f27':'#8e857a')
       box(0,0,w,h,g)
       for(let i=0;i<w;i++){
         const j=(i*59)%w,l=(i*71)%h
         box(j,l,1,brown?h*.29:3,brown?(i%3?'#ffedcf0c':'#1716150c'):(i%3?'#ffedcf1a':'#2b251e20'))
       }
     }
     c.restore()
   }
 })
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.61})
}
function facade(k,pane){
 const {T,box:B,plane:P,group:G}=k
 const sheet=k.shared.east52Print??=enamel(k)
 const quad=new T.PlaneGeometry(),uv=quad.attributes.uv,M=new T.Matrix4(),scale=new T.Vector3()
 const frame=k.frame().elements
 function grade(x,z=0){
   return k.height(frame[12]+frame[0]*x+frame[8]*z,frame[14]+frame[2]*x+frame[10]*z)-frame[13]
 }
 function image(name,x,y,z,w,h,angle=0){
   const [u,v,W,H]=swatches[name]
   for(let i=0;i<4;i++)uv.setXY(i,(u+(i%2?W-2:2))/768,1-(v+(i<2?2:H-2))/384)
   k.add(quad,sheet,M.makeRotationY(angle).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 // Thin profiles are backed by glass or stone. Keep only visible sides.
 function bar(x,y,z,w,h,d,m){
   if(k.section)k.section(x,y,z,w,h,d,m,h>w?19:28)
   else B(x,y,z,w,h,d,m)
 }
 // Exposed pull handles, stemware and pendant hardware. Ends of the
 // vertical connectors already meet their sockets or the neighboring trim.
 function pipe(x,y,z,r,h,m){
   const tube=k.shared.east52Pipe??=new T.CylinderGeometry(1,1,1,6,1,true)
   k.add(tube,m,M.makeScale(r,h,r).setPosition(x,y,z))
 }
 function glassWall(x,y,z,w,h,seed,style=2){
   if(pane)pane(x,y,z,w,h,w,min(7.8,h),0,seed,style)
   else P(x,y,z,w,h,glass)
 }
 function reveal(x,y,z,w,h,d,trim){
   for(const s of S)P(x+s*w*.5,y,z-d*.5,d,h,trim,-s*Q)
   P(x,y+h*.5,z-d*.5,w,d,trim,0,Q)
   P(x,y-h*.5,z-d*.5,w,d,concrete,0,-Q)
 }
 function door(x,base,z,width,h,metal,bright){
   for(const s of S){
     const u=x+s*width/4
     bar(x+s*(width/2-.037),base+h/2,z,.074,h,.127,metal)
     bar(x+s*.027,base+h/2,z+.024,.046,h,.089,metal)
     bar(u,base+.164,z+.01,width/2-.076,.235,.067,metal)
     P(u,base+.123,z+.05,width/2-.163,.111,bright)
     const a=x+s*.166
     pipe(a,base+1.255,z+.184,.018,.818,bright)
     for(const y of [.887,1.622])bar(a,base+y,z+.116,.036,.032,.134,bright)
   }
   bar(x,base+h,z,width,.099,.149,metal)
   bar(x,base+.039,z+.046,width,.056,.285,bright)
 }
 function planter(x,y,z,w,h,d,bot){
   B(x,y+.292,z,w,.563,d,bronze)
   bar(x,y+.58,z,w+.047,.058,d+.047,edge)
   P(x,y+.614,z,w-.08,d-.065,0x2c2720,0,-Q)
   if(bot)bot.add('laurel',x,y+.587,z,w*.926,h,0x68814c,{aspect:d/w})
 }
 return {B,P,R:k.rod,G,image,bar,pipe,grade,glassWall,reveal,door,planter}
}

// 345 Park. The north facade is five collinear survey segments. The last
// two service openings keep the street's falling grade, independently
// of the level band course shared with the high-rise structure.
function south(k,station,w,top,pane){
 const {B,P,G,R,image,bar,grade,glassWall,reveal,door,planter}=facade(k,pane)
 const count=round(w/7.4),pitch=w/count,service=station>70&&station<93,garage=station>93&&station<115
 const returns=station>115,head=top-.557
 const shrubs=station>50&&station<70?window.CityBotanical?.(k,{name:'345 Park · 52nd',fine:false,seed:34552}):null
 const joint=grade(0)+4.418
 // Pale granite piers turn onto the side street. Their street faces sit
 // just in front of the dark returns. Split the stone at actual bed joints.
 bar(0,top-.241,.239,w-.008,.476,.613,0x90918e)
 bar(0,head+.019,.19,w-.033,.118,.624,0xd2cabd)
 for(let i=0;i<=count;i++){
   const end=i===0||i===count,W=end?.327:.664
   const x=pitch*(i-count*.5)+(end?(i===0?1:-1)*.169:0),f=grade(x)-.402,h=head-f
   bar(x,f+h*.5,-.106,W,h,1.16,0xa8a198)
   image('granite',x,f+h*.5,.479,W-.009,h-.011)
   bar(x,f+.433,.072,W+.007,.859,.839,0x6f6d67)
   P(x,f+.784,.499,W-.009,.041,0xbcafa0)
   const n=max(2,round((h-.96)/1.72))
   for(let j=1;j<n;j++)P(x,f+.859+(h-.859)*j/n,.489,W-.01,.016,0x595956)
   P(x+W*.442,f+h*.542,.491,.016,h*.84,0xd6cdbf)
 }
 for(let j=0;j<count;j++){
   const x=pitch*(j+.5-count*.5),w0=pitch-.655,y=grade(x),hi=joint-y
   const dock=service&&j>0,park=garage&&j===1
   G(x,y,0,0,()=>{
     const h=hi-.31,trans=head-joint-.04
     // Shared shadow gap, boxed header and one deep upper ribbon per bay.
     bar(0,hi-.133,-.084,w0,.348,.921,0x494844)
     P(0,hi-.275,.388,w0-.07,.035,nickel)
     if(dock||park||garage||service){
       P(0,hi+trans/2,-.343,w0,trans+.095,deep)
       for(const s of S)image('slat',0,hi+trans*(.5+s*.25),-.203,w0-.12,trans*.5-.03)
       for(let u=-2;u<=2;u++)bar(u*w0/5,hi+trans*.5,-.041,.102,trans,.379,0x555450)
     }else{
       glassWall(0,hi+trans/2,-.69,w0,trans+.011,19+j,returns?2:0)
       for(let i=1;i<4;i++)bar(w0*(i/4-.5),hi+trans*.5,-.526,.076,trans,.28,alloy)
       P(0,hi+trans*.658,-.341,w0,.067,silver)
     }
     // The shadow under the soffit separates the piers from the ceiling.
     P(0,head-y-.008,-.17,w0,1.304,0x625d53,0,Q)
     if(park)parkLex(w0,h)
     else if(dock||garage&&j===2)dockDoor(w0,h,j===2&&service)
     else if(service||garage)utility(w0,h)
     else{
       const doorBay=station<50&&j===0||returns&&j===1
       reveal(0,h*.5-.175,.128,w0,h+.35,1.114,0x7b7469)
       glassWall(0,h*.5-.133,-.979,w0,h+.333,41+j+(returns?5:0),returns?1:2)
       for(let i=1;i<5;i++){
         if(doorBay&&i===2)continue
         bar((i/5-.5)*w0,h*.5-.11,-.811,.067,h+.217,.284,0x4e504c)
       }
       bar(0,h-1.018,-.753,w0,.081,.097,0x727570)
       bar(0,-.036,-.641,w0,.53,.374,0x6e675d)
       for(const s of S)P(s*w0*.246,h-.056,-.095,.423,.162,silver,0,Q)
       if(doorBay){
          door(0,.127,-.521,2.952,2.833,0x675f53,nickel)
          bar(0,3.213,-.478,3.046,.481,.171,bronze)
          image('unit',0,3.216,-.384,2.725,.389)
          B(0,3.55,.531,4.465,.138,2.334,0x6b6a65)
          B(0,3.467,.714,4.26,.038,1.813,0xe1dcd1)
          for(const s of S)R(1.816*s,3.62,1.54,1.816*s,4.913,.357,.014,nickel,5)
       }else if(shrubs){
          planter(1.319,-.032,-.133,2.823,.774,.812,shrubs)
          B(-1.422,.277,-.068,2.378,.119,.564,0x61564a)
          for(let i=0;i<4;i++)B(-1.422,.36,-.302+i*.149,2.419,.05,.125,0x86624a)
          for(const s of S)B(-1.422+s*.872,.042,-.061,.187,.445,.471,alloy)
       }else if(returns){
          bar(0,.393,-.441,w0-.136,.695,.329,0x4f5856)
          for(const s of S)bar(s*w0*.183,1.025,-.498,.873,.481,.166,0x897b61)
       }
     }
   })
 }
 shrubs?.flush()
 function dockDoor(width,h,tag){
   const W=width-.729,H=h-.505
   reveal(0,H*.5-.192,.148,W,H+.384,1.504,0x514c44)
   P(0,H*.5-.178,-1.347,width,H+.4,0x322f29)
   for(let i=0;i<3;i++)
     image('slat',0,(H+.273)*(i+.5)/3-.271,-1.298,W-.115,(H+.26)/3)
   for(const s of S){
      const x=s*(width*.5-.174)
      B(x,h*.5-.192,-.41,.364,h+.384,1.263,algae)
      bar(x,H*.398,.241,.185,H*.864,.115,deep)
      B(x,.639,.275,.178,1.172,.222,0x3b3a37)
      P(x,.972,.393,.129,.192,0xcc992d)
   }
   bar(0,h-.241,-.187,width,.492,1.12,0x5f5b52)
   image(tag?'service':'unit',0,h-.227,.386,tag?2.275:2.474,.346)
   bar(0,H-.101,.204,W,.158,.06,deep)
   for(const s of S)image('stripe',s*(W*.5-.418),H-.098,.245,.794,.123)
   bar(0,.172,-1.211,W-.12,.123,.117,deep)
   for(const s of S)B(s*1.49,H-.119,-.666,1.274,.061,.144,0xe9dfb9)
 }
 function utility(width,h){
   const W=width*.5
   P(0,h*.5-.217,-.257,width,h+.434,algae)
   for(const s of S){
     const x=s*(W-.501)
     bar(x,h*.5-.16,.046,1.042,h+.34,.426,0x63635b)
     image('granite',x,h*.5,.268,.976,h-.08)
   }
   // Stone bed joints and tarnished metal base. The intercom and pull
   // rails are individually readable from the narrow space at the curb.
   for(const y of [.574,2.928])P(0,y,-.245,width-1.82,.021,0x343c38)
   bar(0,.043,-.182,width-1.92,.408,.152,0x353c38)
   bar(0,1.319,-.112,2.336,2.943,.158,0x252928)
   bar(0,2.835,-.082,2.541,.094,.398,alloy)
   P(0,2.811,.123,2.473,.018,nickel)
   bar(0,.068,.049,2.339,.136,.407,0x847e72)
   const casing=1.147
   for(const s of S){
     const x=s*.561
     bar(x,1.302,-.011,1.071,2.779,.107,0x535550)
     image('slat',x,.59,.056,.833,.779)
     bar(casing*s,1.394,-.052,.077,2.824,.263,alloy)
     P(casing*s,1.41,.086,.029,2.728,0xa39f91)
     for(const y of [.481,1.616,2.49])P(1.101*s,y,.088,.043,.133,0xb0ab9c)
     P(x,.195,.059,.988,.095,0x77766e)
     P(.144*s,1.362,.058,.153,.588,0x343936)
     bar(.144*s,1.371,.194,.054,.465,.053,nickel)
     for(const y of [1.167,1.569])bar(.144*s,y,.118,.053,.055,.142,alloy)
   }
   P(.143,1.693,.057,.066,.081,nickel)
   P(.143,1.69,.064,.012,.047,black)
   image('numerals',0,3.154,-.224,.681,.346)
   bar(1.431,1.416,-.085,.278,.469,.368,deep)
   P(1.431,1.427,.107,.226,.401,nickel)
   for(let i=0;i<4;i++)P(1.432,1.526+i*.019,.112,.143,.009,black)
   P(1.432,1.417,.114,.122,.073,black)
   P(1.476,1.429,.119,.017,.014,0x83ad55)
   for(let i=0;i<3;i++)P(1.371+i*.06,1.311,.113,.041,.042,0x424644)
   bar(-1.533,2.705,-.063,.38,.181,.392,0x52544c)
   P(-1.533,2.707,.139,.294,.095,0xf3deae)
 }
 function parkLex(width,h){
   // A real depth return behind the sidewalk. The striped gate arms stay
   // down at the survey edge. The garage is scenery, not a driving lane.
   const W=width-.217,H=min(3.757,h-.449)
   reveal(0,H*.5-.21,.1,W,H+.42,5.687,0x7c766c)
   P(0,H*.5-.21,-5.575,W,H+.42,0x151b1e)
   for(let j=0;j<4;j++){
     const z=-.41-j*1.382
     bar(0,H-.123,z,W,.217,.316,0x686761)
     for(const s of S)bar(s*1.678,H-.287,z,.97,.077,.216,0xffe6a4)
   }
   for(const s of S){
     bar(s*(width*.5-.09),H*.5-.105,.151,.217,H+.258,.373,nickel)
     const u=s*1.64
     B(u,.133,-2.634,3.22,.143,5.527,0x605d58)
     B(u,.219,-2.65,.087,.023,5.135,0xc5b78a)
     B(u,2.789,-.518,1.116,.494,.157,deep)
     image(s===1?'exit':'entry',u,2.789,-.427,.942,.41)
     for(const x of [u-.448,u+.448])R(x,3,-.518,x,H,-.518,.013,black,4)
     const x=s*(W*.5-.439)
     B(x,.625,.022,.241,1.067,.353,0xb98b31)
     P(x,.951,.204,.178,.163,0x413f36)
     P(x,.996,.21,.121,.036,0x9d2723)
     // Folded steel guards sit at the opening, clear of pedestrian flow.
     const a=s*(W*.5-.142)
     bar(a,.732,.406,.205,1.48,.192,0xdf9d29)
     for(const y of [1.071,1.291])P(a,y,.509,.201,.1,black)
     bar(a,.184,.397,.292,.211,.33,0x686255)
     bar(s*1.621,1.007,.092,2.733,.111,.071,silver)
     for(let n=0;n<4;n++)P(s*(.498+n*.66),1.008,.139,.311,.094,0xaa3f2b)
     B(x,1.55,-1.782,.138,2.715,.257,0x665a48)
   }
   B(0,1.434,-3.077,.173,3.404,4.398,0x4e5048)
   B(0,.649,.046,.19,1.155,.221,0xc48d24)
   B(0,H+.131,.198,width+.061,.736,1.031,0x333739)
   image('garage',1.16,H+.123,.726,3.297,.541)
   image('park',-1.824,H+.123,.727,2.055,.548)
   for(const s of S)B(0,H+.13+s*.364,.615,width,.035,.276,nickel)
   const x=width*.5-.158
   B(x,H-.02,1.293,.178,.935,1.861,0x373a36)
   for(const s of S)image('park',x+s*.095,H-.034,1.365,1.651,.727,s*Q)
   image('bay',-width*.5+.127,2.193,.349,.238,.159)
 }
}

// Bronze restaurant wing of the Seagram Building. The tower lobby,
// elevation datum, side steps and plaza circulation are all independent.
function grill(k,w,j,pane){
 const {B,P,G,R,image,bar,grade,glassWall,reveal,door,planter}=facade(k,pane)
 const top=7.733,low=min(grade(-w/2),grade(w/2))-.48
 const center=-3.214,f=grade(center,.19),dark=0x312b24
 const shrubs=j===4?window.CityBotanical?.(k,{name:'99 East 52nd',seed:9952,fine:false}):null
 function bronzeWall(l,r,count,shadow){
   const dx=(r-l)/count
   for(let i=0;i<count;i++){
     const x=l+dx*(i+.5),y=grade(x)
     const bottom=y+.14
     const lip=shadow?f+3.63:f+3.747
     bar(x,(low+bottom)/2,.077,dx-.009,bottom-low,.188,0x292b28)
     P(x,y+.121,.188,dx-.034,.026,edge)
     const H=lip-bottom
     image('bronze',x,bottom+H*.5,.025,dx-.032,H-.042)
     bar(x,lip-.016,.047,dx-.018,.063,.097,edge)
     image('bronze',x,(top+lip)/2,.026,dx-.054,top-lip-.134)
     for(const s of S)bar(x+s*(dx/2-.034),(top+bottom)/2,.077,.052,top-bottom,.147,shadow?bronze:dark)
     if(shadow){
       // The closely spaced bronze fins at the stair return sit against
       // a dark reveal, with the corner edge catching the evening light.
       P(x,lip+.522,.057,dx-.181,.89,0x242623)
       for(let t=0;t<6;t++)P(x,lip+.191+.133*t,.068,dx-.238,.029,0x50493f)
     }
   }
 }
 if(j===3){
   P(0,(low+top)*.5,-.039,w,top-low,deep)
   bronzeWall(-w*.5,w*.5,8,true)
   for(const s of S)bar(s*(w*.5-.047),(low+top)*.5,.074,.112,top-low,.242,bronze)
   return
 }
 const W=8.322,l=center-W/2,r=center+W/2
 const right=w/2-6.038
 for(const [a,b,n] of [[-w*.5,l,2],[r,right,2]]){
   P((a+b)/2,(low+top)/2,-.026,b-a,top-low,deep)
   bronzeWall(a,b,n,false)
 }
 // Retain the screened service opening at the east end. Recess its
 // bronze louvers into a full-height frame with a separate pedestrian leaf.
 const x=(right+w*.5)/2
 P(x,(low+top)/2,-.21,6.038,top-low,deep)
 for(let t=0;t<5;t++){
   const a=x+(t-2)*1.19
   bar(a-.559,(low+top)/2,.078,.117,top-low,.252,bronze)
   image('bronze',a,top-1.603,-.021,1.067,3.032)
   image('slat',a,(low+top-3.18)/2,.033,1.067,top-3.18-low)
 }
 bar(x,top-3.122,.082,6.018,.159,.251,bronze)
 bar(right+.054,(low+top)*.5,.167,.158,top-low,.287,bronze)
 const gate=right+1.177,base=grade(gate)
 B(gate,base+1.257,.154,1.964,2.86,.249,dark)
 for(const s of S)image('bronze',gate+s*.461,base+1.297,.29,.892,2.668)
 bar(gate-.177,base+1.096,.347,.045,.785,.076,edge)
 G(center,f,0,0,()=>{
   const H=top-f
   reveal(0,H*.5-.29,.038,W,H+.58,1.383,dark)
   glassWall(0,H*.5-.24,-1.338,W,H+.414,82,0)
   // Square bronze lintels and inset, transomed smoked glass.
   for(let n=-3;n<=3;n++){
     const u=n*W/7
     bar(u,3.147,-.441,W/7-.008,.38,.517,bronze)
     bar(u,H-1.12,-.394,W/7-.024,2.19,.388,dark)
     image('bronze',u,H-1.12,-.19,W/7-.081,2.035)
     P(u,4.268,-.389,W/7-.032,.034,edge)
   }
   for(let i=-3;i<=3;i++){
     const u=i*W/7+.588
     bar(u,(H+3.36)*.5,-.329,.093,H-3.37,.235,bronze)
     P(u,(H+3.36)*.5,-.197,.037,H-3.451,edge)
   }
   for(const s of S){
     const u=s*(W/2-.133)
     B(u,(H-.09)*.5,-.122,.279,H+.113,.839,bronze)
     P(u,H*.5,.307,.039,H-.246,edge)
     // Deep bronze surround and tall leaves beyond the canopy.
     door(s*1.194,.083,-.453,2.308,2.72,bronze,honey)
     bar(s*3.144,1.4,-.48,1.431,3.053,.312,bronze)
     image('bronze',s*3.144,1.377,-.313,1.346,2.82)
     P(s*3.123,1.626,-.295,.883,1.41,0x302e29)
     image(s<0?'grill':'pool',s*3.123,1.632,-.286,.821,.163)
     B(s*3.647,1.663,-.302,.071,2.268,.089,edge)
     B(s*3.252,.065,-.087,1.701,.144,1.121,0x5d5044)
   }
   P(0,.119,-.237,4.79,.904,0x302f2d,0,-Q)
   // Independent front and side fascias, slightly recessed luminous
   // panels with fine brass separators and a slim lower drip moulding.
   B(0,3.26,1.225,9.316,.208,3.629,dark)
   bar(0,3.26,3.064,9.354,.219,.065,bronze)
   P(0,3.302,3.101,9.301,.023,edge)
   image('number',0,3.251,3.109,.332,.146)
   for(const s of S){
     B(s*4.626,3.189,1.239,.114,.285,3.677,bronze)
     B(s*4.482,3.107,1.219,.073,.117,3.53,edge)
     image('grill',s*4.691,3.211,1.913,.986,.17,s*Q)
   }
   for(let i=0;i<12;i++)P((i-5.5)*.735,3.103,1.225,.707,3.399,i%3?0xffedc3:0xead5ab,0,Q)
   for(const v of [.109,1.354,2.837])B(0,3.078,v,8.973,.056,.033,edge)
   // The freestanding dark plaque reads from both the sidewalk and the
   // crosstown approach. Contain the feet within the existing pier line.
   const u=-5.923,Y=grade(center+u)-f
   B(u,Y+1.613,.162,2.676,3.482,.293,dark)
   image('bronze',u,Y+1.613,.314,2.617,3.41)
   image('grill',u,Y+2.033,.328,2.266,.421)
   image('number',u,Y+1.575,.329,.452,.208)
   for(const s of S)bar(u+s*1.308,Y+1.587,.32,.026,3.382,.044,edge)
   for(const [a,h] of [[-4.581,1.623],[4.67,1.805],[5.959,1.553]]){
     const y=grade(center+a,.541)-f
     planter(a,y-.039,.53,.944,h,.819,shrubs)
   }
 })
 shrubs?.flush()
}

// 600 Lexington steps in at its street corner. Follow all three returns
// without cutting across the corner or replacing any registered portal.
function lex(k,w,j,end,pane){
 const {B,P,G,R,image,bar,pipe,grade,glassWall,reveal,door,planter}=facade(k,pane)
 const cafe=j===4,turn=j===3,green=0x414d49,metal=0x797e73
 const n=turn?3:cafe?1:2,dx=w/n,base=grade(0),lip=base+(cafe?3.387:3.692)
 const c=turn?window.CityBotanical?.(k,{name:'600 Lexington',seed:60052,fine:false}):null
 for(let i=0;i<=n;i++){
   const W=i===0||i===n?.406:.786,u=(i/n-.5)*w+(i===0?.21:i===n?-.21:0)
   const f=grade(u)-.447,H=end-f
   bar(u,f+H*.5,-.179,W,H,1.148,marble)
   bar(u,f+.632,.032,W+.018,1.28,.793,green)
   P(u,f+1.238,.437,W-.035,.046,metal)
   const N=max(2,round((H-1.273)/1.137))
   for(let t=1;t<N;t++)P(u,f+1.273+(H-1.273)*t/N,.407,W-.011,.019,0x847c71)
   P(u,f+.54*H,.403,.029,H*.786,0xb1a89a)
 }
 for(let i=0;i<n;i++){
   const x=dx*(i+.5-.5*n),W=dx-.771,y=grade(x),H=end-y,h=lip-y
   const espresso=turn&&i===2
   G(x,y,0,0,()=>{
     reveal(0,H/2-.267,.251,W,H+.541,1.487,algae)
     glassWall(0,H/2-.25,-1.228,W,H+.463,124+i,1)
     if(H-h>.87){
       for(let n=1;n<=3;n++)bar(W*(n*.25-.5),(h+H)/2,-.171,.079,H-h,.264,green)
       bar(0,H-.151,-.026,W,.3,.58,algae)
       P(0,(h+H)*.5,.03,W,.084,metal)
     }
     bar(0,h-.151,-.039,W,.333,.708,green)
     P(0,h-.286,.326,W,.024,nickel)
     for(const s of S){
       bar(s*(W/2-.058),h*.468,-.075,.104,h+.199,.289,green)
       P(s*W*.335,h-.358,-.157,.421,.181,warm,0,Q)
     }
     if(cafe){
       door(0,.117,-.031,2.25,2.631,metal,honey)
       for(const s of S){
         bar(s*2.16,1.422,-.037,.075,3.182,.156,green)
         bar(s*2.289,.225,-.018,2.216,.662,.283,green)
         bar(s*2.289,.559,-.003,2.248,.047,.318,nickel)
       }
       B(0,3.026,.386,4.831,.563,1.597,black)
       image('coffee',0,3.026,1.193,3.077,.434)
       B(0,2.723,.644,4.328,.036,.628,0xdbc397)
     }else if(espresso){
       // A low counter under a timber headrail. Cylindrical paper cups
       // and coffee bags sit behind the deep street-facing frames.
       bar(0,1.123,-.484,W-.091,.462,.56,walnut)
       bar(0,.446,-.112,W-.059,1.056,.56,green)
       B(0,1.376,-.464,W-.135,.069,.634,wood)
       for(let j=-5;j<=5;j++){
         const a=j*.428
         if(j%3===0){
           pipe(a,1.503,-.383,.068,.178,0xefe4cf)
           R(a,1.587,-.383,a,1.601,-.383,.072,deep,6)
         }else{
           bar(a,1.54,-.533,.214,.251,.111,j%2?0xd7b963:0x9c6d41)
           P(a,1.532,-.466,.092,.131,0x39352c)
         }
       }
       for(let n=-2;n<=2;n++){
         const a=n*1.178
         bar(a,2.981,-.478,.018,.752,.024,deep)
         pipe(a,2.548,-.478,.139,.153,wood)
         P(a,2.449,-.478,.174,.174,warm,0,Q)
       }
       for(let i=1;i<5;i++)bar((i/5-.5)*W,h*.457,.021,.081,h-.175,.179,green)
       bar(0,2.876,.035,W,.105,.196,green)
       image('coffee',0,h-.122,.327,2.488,.261)
       B(W*.427,2.411,.534,.107,.613,1.26,deep)
       for(const s of S)image('bean',W*.427+s*.061,2.42,.683,.853,.221,s*Q)
     }else{
       const entry=turn&&i===1
       if(entry){
          door(0,.106,-.285,2.546,2.924,green,nickel)
          image('lex',0,h-.153,.341,.713,.24)
          B(0,3.193,.693,3.74,.184,2.244,green)
          for(const s of S){
            B(s*.994,3.068,1.113,.411,.071,.211,silver)
            planter(s*2.426,.018,-.072,.97,.83,.819,c)
          }
       }else{
          bar(0,.219,-.064,W,.966,.447,green)
          bar(0,.704,-.039,W,.076,.49,nickel)
          for(let t=1;t<4;t++)bar((t/4-.5)*W,h*.529,-.132,.071,h-.303,.167,metal)
          P(0,2.846,-.011,W,.112,metal)
       }
     }
   })
 }
 c?.flush()
}
window.CityEast52Park={south,grill,lex}
})()

