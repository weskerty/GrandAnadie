'use strict'
// Yellow medallion sedan. Metres, nose along −Z. The touring car supplies
// shared door hardpoints, lamps, deformation, articulated glass and suspension.
// Front clip, deck, service trim, glazing profile and cab hardware are its own.
;((host)=>{
const {sin,cos,abs,min,max,PI,pow,exp,sqrt}=Math,tau=2*PI
const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
const bell=(x,w)=>exp(-x*x/(w*w))
const black=[0x0a0c0e,.47,.09,0],satin=[0x2b2c2c,.31,.56,2],lip=[0x3c4044,.27,.65,2]
const printed=[0x101315,.523,.033,0],gloss=[0x15191d,.181,.231,2],seal=[0x0f1318,.68,.045,0]
const steel=[0x92979b,.324,.72,2],chrome=[0xcad2d4,.178,.83,2],gold=[0xffae09,.28,.086,0]
const red=[0x971022,.233,.32,2],blood=[0x4f040e,.288,.12,0],maroon=[0x26040b,.193,.254,2]
const optic=[0x78858d,.097,.322,8.58],head=[0x778897,.107,.33,13],white=[0xb9d0dc,.18,.19,4]
const stop=[0x870519,.189,.14,14],reverse=[0x666e75,.185,.34,6],blink=[0x9e4818,.21,.19,7]
const citrus=[0xb85a0b,.292,.25,2],china=[0xf4f2e9,.38,.075,0],azure=[0x126eb2,.196,.32,2]
const paper=[0xe1e5d7,.644,.028,0],ink=[0x0e2141,.482,.027,0],navy=[0x224264,.393,.14,0]
const amber=[0xf99d02,.273,.133,0],pale=[0xf6e8bb,.312,.083,17],pilot=[0xffdb84,.192,.264,18]
// The front of the hood is taller and the rear quarter has a more
// upright landing than the GT. Apply to all layers before smooth normals.
// Leave doors below the belt, tyre supports and cabin attachments fixed.
function press(p,i){
 const z=p[i+2],y=p[i+1],x=abs(p[i])
 const roof=smooth(.67,1.38,y)
 // Turn the lower bumper into the rockers with a soft undercut.
 const downturn=smooth(2.012,2.395,abs(z))*(1-smooth(.154,.368,y))
 p[i]*=1-.021*downturn
 p[i+2]-=Math.sign(z)*downturn*.034
 p[i+1]=y+.018*downturn+(.024+.049*bell(z-1.11,.42))*roof+
     .068*smooth(-1.64,-2.36,z)*smooth(.304,.664,y)+
     (.065+.036*bell(z-1.816,.295))*smooth(1.06,1.695,z)*smooth(.50,.886,y)
 // Shorten the apparent backlight and push the trunk sill forward.
 p[i+2]-=.113*bell(z-1.617,.423)*smooth(.887,1.023,y)*(1-.856*smooth(.64,.932,x))
}
// The rolled bumper and wheel arch use different station spacing. Average
// their horizontal normals in the corner while retaining the vertical folds.
press.rolled=(p,i,n)=>{
 const x=abs(p[i]),y=p[i+1],z=abs(p[i+2]),fore=p[i+2]<0
 if(z<1.981||x<.534||y>.85)return
 const l=sqrt(n[i]**2+n[i+2]**2),vx=p[i]-Math.sign(p[i])*(fore?.519:.567),vz=p[i+2]-Math.sign(p[i+2])*(fore?1.998:2.026)
 const m=sqrt(vx*vx+vz*vz)
 if(l<.41||m<.03)return
 const dot=n[i]*vx+n[i+2]*vz,d=dot<0?-1:1
 let w=.958*smooth(1.99,2.199,z)*smooth(.54,.714,x)*(1-smooth(fore?.549:.697,fore?.676:.812,y))*smooth(.51,.82,abs(dot)/(m*l))
 if(w<.001)return
 const dx=mix(n[i],vx*l*d/m,w),dz=mix(n[i+2],vz*l*d/m,w)
 // Give matching flanks the same rake at the join, including the flare
 // above the reflector. Direction d accounts for the opposite windings.
 const ny=mix(n[i+1],-d*(.261*bell(y-.241,.103)+.009),.89*w)
 const gain=sqrt(max(0,1-ny*ny)/(dx*dx+dz*dz))
 n[i]=dx*gain;n[i+1]=ny;n[i+2]=dz*gain
}
function fronts(a,f,wrap){
 // The bumper follows the outer quarter's rolled edge. Relief in
 // the trunk makes a real pressed plate pocket with a shadowed brow.
 const front=a<0,z=2.43*a
 function depth(x,y){
   const u=abs(x)
   // Reach zero exactly before the last flank station, even at the toe.
   const roll=1-smooth(front?.546:.654,front?.651:.727,u)
   const toe=(front?.041:.062)*(1-smooth(.16,.319,y))
   const recess=front?
     .036*(1-smooth(.496,.63,y))+.018*bell(y-.539,.085):
     .067*smooth(.48,.565,y)*(1-smooth(.684,.732,y))*
       (1-smooth(.204+.108*smooth(.485,.69,y),.318+.111*smooth(.485,.69,y),u))
      +.015*bell(y-.776,.063)+.016*bell(y-.333,.087)
   return wrap(z,x)-a*(toe+recess)*roll
 }
 return {
   face:(u,v)=>{
     const [x,y]=f(2*u-1,v)
     // Continue the quarter panel's undersill bounce into the curved bumper.
     // It used to end at full brightness despite the matched normal field.
     const fall=.492+.508*smooth(.178,.763,y)
     const edge=smooth(.31,.95,abs(2*u-1))
     return [x,y,depth(x,y),mix(.945,fall,edge)]
   },
   xy:(x,y,h=0)=>[x,y,depth(x,y)+a*h]
 }
}
function plate(b,a,word){
 const fore=a<0,z=fore?-2.437:2.389,y=fore?.398:.591
 b.carrier(()=>{
   b.block(seal,0,y,z-a*.026,.344,.188,.047)
   b.block(satin,0,y,z,.333,.179,.011)
   b.block(chrome,0,y,z+a*.005,.311,.157,.004)
   b.block(paper,0,y,z+a*.007,.305,.151,.002)
   b.block(navy,0,y-.061,z+a*.0085,.302,.022,.001)
   b.block(amber,0,y-.05,z+a*.009,.303,.002,.001)
   word(b,ink,'Y202726C',0,y+.0008,z+a*.010,.269,.068,.0081,a)
   word(b,ink,'NEW YORK',0,y+.056,z+a*.010,.11,.014,.0021,a)
   word(b,paper,'TAXI',0,y-.061,z+a*.010,.053,.011,.0018,a)
   for(const s of sides){
     for(const t of sides)b.solid(seal,s*.091,y+t*.057,z+a*.011,.0042,.0042,.0024,7,4)
     for(let j=0;j<7;j++)b.block(navy,s*(.102+.005*j),y-.053,z+a*.009,.005,.01+.013*abs(sin(j*4.41)),.0005)
   }
 })
}
function badge(b,point,a,y,d){
 // Enamel centre, nickel oval and an original three-fin fleet emblem.
 const pos=point(0,y,d)
 b.solid(black,...pos,.092,.059,.019,24,9)
 const rim=(x,y,h)=>[x,pos[1]+y,pos[2]+a*h]
 b.cord(chrome,36,u=>rim(.083*cos(tau*u),.050*sin(tau*u),.0093),.0046,6,true)
 b.cord(azure,36,u=>rim(.076*cos(tau*u),.044*sin(tau*u),.0123),.0029,5,true)
 for(let i=-1;i<2;i++)b.rod(chrome,rim(i*.019-.009,-.019,.02),rim(i*.019+.009,.019,.02),.0037,6)
}
function* nose(b,q,word){
 const {xy}=q
 const mouth=(u,v,h=0)=>{
   const k=u*2-1,x=k*(.655-.204*v-.014*sin(v*PI))
   return xy(x,.22+.27*v+(.016+.021*v)*k*k,h)
 }
 b.grid(black,56,10,(u,v)=>mouth(u,v,.002))
 b.cord(lip,46,u=>mouth(u,.003,.005),.0083,6)
 for(const s of sides){
   const end=s<0?0:1
   b.cord(lip,14,t=>mouth(end,t,.004),.0063,6)
   b.grid(gloss,8,5,(u,v)=>xy(s*(.645+.033*u-.119*v),.255+.192*v+.009*u,.0085))
   b.cord(satin,13,t=>xy(s*(.67-.111*t),.257+.184*t,.012),.007,6)
   b.solid(black,...xy(s*.605,.302,.013),.037,.026,.009,12,6)
 }
 for(let i=0;i<8;i++){
   const v=.063+i*.122
   b.grid(satin,34,2,(t,r)=>mouth(t,v+.042*r,.009+.009*r))
   b.cord(lip,34,t=>mouth(t,v+.043,.019),.0029,4)
   if(i%3===1)yield
 }
 for(let i=0;i<9;i++)b.cord(seal,8,t=>mouth(.06+.11*i,t,.006),.0034,5)
 for(const s of sides){
   // Narrow upper intake and a curved chrome brow below the shutline.
   const sweep=(u,v,h=0)=>{
     const x=.469*u
     const floor=.477+.077*smooth(.06,.543,u)+.014*u
     return xy(s*x,mix(floor,.608+.027*u*u,v),h)
   }
   b.grid(gloss,28,5,(u,v)=>sweep(u,v,.005))
   b.cord(steel,20,t=>sweep(t,.971,.011),.0048,6)
   b.cord(chrome,22,t=>sweep(t,.138,.012),.0061,6)
   for(let j=1;j<=3;j++)b.cord(lip,11,t=>sweep(.18+.759*t,.2+j*.165,.008),.0026)
 }
 plate(b,-1,word)
 badge(b,xy,-1,.542,.014)
 yield
}
function* tail(b,q,word){
 const {xy}=q
 // The trailing edge and latch overhang the plate. Its return continues
 // up to the inner corners of the lamps on both sides of the boot.
 b.grid(satin,38,3,(u,v)=>xy((u-.5)*.642,.685+.02*v,.006))
 b.cord(black,26,u=>xy((u-.5)*.639,.681,.01),.0075,6)
 b.cord(chrome,26,u=>xy((u-.5)*.627,.708,.0105),.0048,5)
 b.solid(black,...xy(0,.69,.021),.017,.011,.008,10,5)
 b.solid(lip,...xy(0,.69,.027),.006,.006,.005,10,5)
 for(const s of sides){
   b.cord(seal,18,t=>xy(s*(.532+.057*t),.742+.114*t,.0026),.0027,5)
   b.cord(seal,24,t=>xy(s*(.32+.22*sin(t*PI*.5)),.489+.171*(1-cos(t*PI*.5)),.0026),.0026,5)
   b.solid(steel,...xy(s*.116,.69,.015),.028,.006,.012,8,4)
   for(const x of [.425,.675])b.cord(seal,10,t=>xy(s*x+.012*cos(tau*t),.358+.012*sin(tau*t),.0029),.0016,4,true)
   const cat=(u,v,d)=>xy(s*(.515+.218*u+.01*v),.285+.027*u+.021*v+.015*u*u,d)
   b.grid(seal,23,2,(u,v)=>cat(u,v,.006))
   b.grid(red,23,2,(u,v)=>cat(.033+.93*u,.174+.684*v,.0086))
   b.cord(blood,17,t=>cat(t,.259,.0088),.0023,4)
 }
 b.cord(seal,36,t=>xy((t-.5)*.64,.489,.0027),.0026,5)
 b.grid(seal,48,4,(u,v)=>xy((u-.5)*1.514,.178+.037*v+.052*(2*u-1)**6,.004))
 b.cord(lip,38,u=>xy((u-.5)*1.52,.202+.043*(2*u-1)**6,.009),.0062,6)
 plate(b,1,word)
 // Small enamel hybrid badge, above the latch.
 badge(b,xy,1,.795,.007)
 const inscription={grid:(st,n,m,fn)=>b.grid(st,n,m,(u,v)=>{const [x,y]=fn(u,v);return xy(x,y,.006)})}
 word(inscription,satin,'HYBRID',.612,.548,0,.148,.022,.004,1)
 word(inscription,chrome,'HYBRID',.612,.55,0,.148,.022,.0025,1)
 b.block(azure,...xy(.523,.549,.007),.013,.018,.004)
 word(inscription,satin,'LE',-.557,.552,0,.049,.023,.005,1)
 yield
}
// A smooth diffuser, dark surround, separate chambers and an outer
// clear lens are swept around each quarter. Local U keeps the guide
// thickness constant through a turn. The backing still reads when off.
function* lamp(b,g,{xy},a,s,flank){
 const fore=a<0,knee=fore?.765:.767,edge=fore?.713:.768
 const stem=fore?.317:.303
 function edgePos(u,v,h=0){
   const k=u/knee
   const c=fore?.564+.044*smooth(.12,.7,u)+.038*smooth(.77,.98,u):.694+.026*smooth(.01,.854,u)+.014*u
   const w=fore?.066*(.29+.71*smooth(.018,.383,u))*(1-.926*smooth(.678,1.,u)):
      .072*(.49+.51*smooth(.02,.324,u))*(1-.886*smooth(.742,1,u))
   const y=c+(2*v-1)*w+(fore?.015:.007)*sin(PI*u)
   if(u<=knee)return xy(s*mix(stem,edge,k),y,h)
   const t=(u-knee)/(1-knee)
   const p=xy(s*edge,y,h),z=2.43-.378*pow(smooth(.05,1,t),1.32)
   const r=flank(a*z,y,h*.78)
   const run=smooth(0,.33,t)
   const x=mix(p[0],s*r[0],run)
   const rz=mix(p[2],r[2]+a*h*.52,run)
   return [x,y,rz+a*(.014*sin(PI*min(1,t/.33)))]
 }
 const patch=(style,n,m,u0,u1,lo,hi,d,kind=0,foundry=b)=>foundry.grid(style,n,m,(u,v)=>{
   const t=mix(u0,u1,u)
   const h=mix(typeof lo==='function'?lo(u):lo,typeof hi==='function'?hi(u):hi,v)
   const pos=edgePos(t,h,d)
   if(kind)return [...pos,1,1+v]
   return pos
 })
 const lo=u=>.163+.108*smooth(.21,0,u)
 const hi=u=>.847-.188*smooth(.21,0,u)
 patch(gloss,53,7,0,1,0,1,.008)
 patch(fore?lip:maroon,47,6,.016,.996,lo,hi,.011)
 b.cord(fore?satin:blood,45,u=>edgePos(u,1,.0115),.0039,6)
 b.cord(black,45,u=>edgePos(u,0,.0105),.0038,5)
 yield
 if(fore){
   patch(gloss,31,4,.195,.858,.132,.789,.013)
   for(let i=0;i<2;i++){
     const x=.327+i*.181
     const ring=(u,r,d)=>edgePos(x+.068*r*cos(tau*u),.513+.247*r*sin(tau*u),d)
     b.grid(satin,20,4,(u,v)=>ring(u,v,.016))
     b.cord(steel,18,t=>ring(t,.934,.019),.0033,5,true)
     b.grid(head,16,5,(u,v)=>[...ring(u,v*.758,.023-.003*v),1,1.5+.5*sin(tau*u)*v])
     b.cord(white,9,t=>ring(.55+.39*t,.77,.023),.0026,6)
   }
   patch(white,42,4,.016,.928,u=>.811-.34*pow(1-u,4),u=>.94-.315*pow(1-u,4),.026,true)
   patch(chrome,27,2,.003,.74,.067,.14,.017)
   patch(steel,14,3,.723,.907,.177,.748,.016)
   patch(citrus,15,3,.861,.988,.146,.697,.017)
   patch(blink,13,5,.797,.978,.198,.674,.020,true)
   for(let i=0;i<6;i++)b.cord(amber,4,t=>edgePos(.869+.017*i,.204+.462*t,.023),.0014,4)
 }else{
   patch(red,45,4,.023,.987,.035,.93,.013)
   patch(blood,31,4,.067,.93,lo,hi,.015)
   patch(lip,26,3,.087,.719,.292,.703,.018)
   patch(reverse,13,5,.098,.392,.372,.624,.022,true)
   patch(blink,17,5,.416,.719,.34,.64,.022,true)
   for(let i=0;i<11;i++){
     const u=.105+i*.055
     b.cord(i<6?steel:lip,3,t=>edgePos(u,.399+.185*t,.024),.00185,4)
   }
   patch(stop,42,5,.019,.982,u=>.685-.229*pow(1-u,9),u=>.947-.209*pow(1-u,8),.024,true)
   patch(stop,42,5,.017,.959,u=>.065+.194*pow(1-u,8),u=>.269+.171*pow(1-u,7),.023,true)
   // Short inner diagonal turns the two red bars into a hooked lens.
   patch(stop,7,5,.012,.072,u=>.269-.075*u,u=>.7+.053*u,.023,true)
   patch(stop,14,5,.731,.774,.219,.783,.022,true)
   b.cord(black,9,t=>edgePos(.394-.012*t,t,.03),.0031,6)
 }
 patch(optic,58,6,.004,.998,.03,.983,.032,true,g)
 yield
}
function* service(b,flankWidth,word){
 for(const s of sides){
   // Smooth curved surfaces under the door lettering. Separate strips
   // around the hinge keep the print registered when a rider gets in.
   const face=(x,y,z,h)=>[s*flankWidth(z-s*x,y,h),y,z-s*x]
   const placed=(z,d)=>({grid:(style,n,k,fn)=>b.grid(style,3,1,(u,v)=>{
     const [x,y]=fn(u,v);return face(x,y,z,d)
   })})
   b.mark(64)
   const z=-.301
   word(placed(z,.0054),printed,'TAXI',0,.552,0,.623,.164,.032,1)
   for(const y of [.418,.677])b.grid(printed,13,1,(u,v)=>face((u-.5)*.623,y+v*.012,z,.0051))
   b.mark(0)
   word(placed(1.519,.0055),printed,'7T26',0,.855,0,.272,.074,.017,1)
   b.grid(printed,6,2,(u,v)=>face((u-.5)*.281,.801+v*.007,1.519,.006))
   b.mark(128)
   const marks=placed(.695,.005)
   word(marks,printed,'METERED',0,.563,0,.196,.031,.0053,1)
   word(marks,printed,'FARE',0,.517,0,.13,.026,.004,1)
   // Passenger and payment pictograms on the rear door. Each shape
   // shares the stamped skin instead of a flat floating decal plane.
   const disk=(x,y,r,c,d)=>b.grid(c,20,2,(u,v)=>face(x+r*cos(tau*u)*v,y+r*sin(tau*u)*v,.695,d))
   for(const j of sides)disk(.154*j,.545,.041,printed,.005)
   const box=(x,y,w,h,mat,d)=>b.grid(mat,4,1,(u,v)=>face(x+w*u,y+h*v,.695,d))
   for(let i=-1;i<=1;i++){
     const x=-.154+i*.016
     disk(x,.556-.005*abs(i),.0068,gold,.0072)
     box(x-.0068,.531,.0136,.011-.004*abs(i),gold,.0073)
     disk(x,.541-.004*abs(i),.0068,gold,.0074)
   }
   box(.130,.530,.048,.031,gold,.007)
   box(.130,.551,.048,.005,printed,.0082)
   box(.135,.535,.011,.008,printed,.0082)
   box(.15,.537,.021,.003,printed,.0082)
   // Lifting keyless pulls, with a slight gap at the handle cup.
   for(const [handle,m] of [[.166,96],[.886,160]]){
     b.mark(m)
     const y=handle>.4?.766:.715
     const handleAt=(u,d,h=0)=>face(.09*(u*2-1),y+h,handle,.006+d*sin(PI*u)**.46)
     b.cord(black,14,t=>handleAt(t,.021,-.007),t=>.012*(.55+.45*sin(PI*t)),6)
     b.cord(gold,14,t=>handleAt(t,.026),t=>.014*(.83+.17*sin(PI*t)),8)
     b.cord(steel,13,t=>handleAt(t,.033,.006),.0033,4)
   }
   b.mark(0)
   yield
 }
}
function* roofBox(b,roof,word){
 const frame=[0x1b2024,.344,.47,2],solid=[0x161a1e,.481,.172,0]
 const box=(x,y,z,w,h,d,c=solid)=>b.block(c,x,y,z,w,h,d)
 for(const s of sides){
   for(const z of [-.182,.443]){
     const pos=roof(z,.686*s,.0034)
     b.solid(seal,...pos,.057,.015,.055,10,5)
     b.rod(satin,pos,[s*.405,1.484,z],.016,7)
     box(0,1.481,z,.835,.029,.047,frame)
   }
 }
 // A low number lamp faces both directions. Only the medallion and
 // side lenses illuminate while empty. The roof ad stays on independently.
 for(const a of sides){
   const z=.126+a*.515
   box(0,1.508,z,.499,.037,.107)
   box(0,1.586,z,.466,.137,.094,frame)
   box(0,1.654,z,.482,.022,.108)
   box(0,1.585,z+a*.0475,.296,.106,.005,pale)
   word(b,black,'7T26',0,1.585,z+a*.0511,.267,.078,.014,a)
   for(const s of sides){
     box(s*.19,1.585,z+a*.047,.041,.086,.006,pilot)
     for(const i of sides)box(s*.19,1.585+.019*i,z+a*.051,.042,.0025,.002,black)
     b.rod(frame,[s*.118,1.49,.13+a*.305],[s*.114,1.509,z],.014,6)
   }
 }
 yield
 // Double-sided LED panel with raised end caps, a black bezel,
 // bracket feet and a locally drawn fictional concert poster.
 box(0,1.512,.124,.137,.051,1.01,frame)
 box(0,1.694,.124,.084,.337,.91,solid)
 box(0,1.862,.124,.089,.017,.921,frame)
 const poster=[0x131936,.315,.042,19],orange=[0xff5627,.331,.011,19]
 const ivory=[0xffebc6,.331,.011,19],lemon=[0xffb52a,.332,.011,19]
 for(const s of sides){
   const at=(u,v,d)=>[s*d,1.697+v,.124-s*u]
   box(0,1.694,.124+s*.456,.093,.336,.024,frame)
   box(.043*s,1.697,.124,.003,.287,.845,poster)
   const ad={grid:(style,n,k,fn)=>b.grid(style,1,1,(u,v)=>{const [x,y]=fn(u,v);return at(x,y,.047)})}
   word(ad,ivory,'JAZZ',-.15,.021,0,.435,.123,.025,1)
   word(ad,lemon,'ON FIFTH',-.151,-.09,0,.309,.027,.0046,1)
   b.grid(orange,23,2,(u,v)=>at(.237+.116*v*cos(tau*u),.117*v*sin(tau*u),.0465))
   for(let i=0;i<6;i++){
     const x=.115+i*.041
     b.grid(i%2?poster:lemon,1,1,(u,v)=>at(x+.018*u+.037*v,-.139+.016*abs(i-2)+v*(.09+i*.018),.048))
   }
   for(let j=0;j<4;j++)box(s*.046,1.594+.004*j,.124+s*(.405-j*.019),.003,.039,.009,steel)
 }
 yield
}
function* tin(b,deck,roof){
 // Passenger-side hood medallion, recessed under a transparent rim.
 const pos=(u,v,h)=>deck(-2.116+.058*v*sin(tau*u),.587+.076*v*cos(tau*u),h)
 b.grid(chrome,26,2,(u,v)=>pos(u,v,.003))
 b.grid(azure,26,2,(u,v)=>pos(u,v*.905,.0048))
 for(let i=0;i<6;i++)b.grid(i%2?china:red,4,2,(u,v)=>pos(.0+(i+u)/12,.21+.6*v,.0058))
 b.cord(china,10,u=>pos(.5+.48*u,.663,.0058),.002,5)
 // Small paired windshield inspection and registration stickers.
 for(let i=0;i<2;i++){
   const at=(u,v,d)=>roof(-1.115+v*.086,-.889+i*.093+u*.088,d)
   b.grid(i?paper:azure,5,4,(u,v)=>at(u,v,.0018))
   for(let j=0;j<5;j++)b.grid(ink,1,1,(u,v)=>at(.16+.68*u,.11+j*.1+.03*v,.0029))
   b.grid(i?amber:china,2,1,(u,v)=>at(.055+.89*u,.66+.28*v,.0028))
 }
 yield
}
function* sedan(b,g,tools){
 const {wrap,fascia,flank,flankWidth,deck,roof,inscription,paint}=tools
 for(const a of sides){
   const q=fronts(a,fascia(a),wrap)
   yield* b.weave(paint,76,32,q.face)
   for(const s of sides)yield* lamp(b,g,q,a,s,flank)
   if(a<0)yield* nose(b,q,inscription)
   else yield* tail(b,q,inscription)
 }
 // A clear passenger partition. Counter the roof press here because the
 // padded upper rail belongs to the cabin rather than to the outer skin.
 const partition=[0x6e868b,.14,.031,8.88]
 for(const [lo,hi,z] of [[-.68,-.17,.38],[-.17,.17,.374],[.17,.68,.38]]){
   g.grid(partition,6,5,(u,v)=>{
     const h=mix(.914,1.331,v),x=mix(lo,hi,u)
     const edge=.683-.064*v
     const lift=(.024+.049*bell(z-1.11,.42))
     const y=h-lift*smooth(.67,1.38,h)
     return [min(edge,max(-edge,x)),y,z]
   })
 }
 yield* service(b,flankWidth,inscription)
 yield* roofBox(b,roof,inscription)
 yield* tin(b,deck,roof)
}
// Silver ten-spoke fleet casting. Its 17-inch bead and taller sidewall fit
// inside the same suspension travel and rolling radius as the other car.
// Only the wheel turns. The iron caliper is tied to the steering upright.
function* wheels(w,c,inscription){
 const polar=(a,r,x)=>[x,r*cos(a),r*sin(a)]
 const lathe=(mat,profile,n=64)=>w.grid(mat,n,profile.length-1,(u,v,i,j)=>{
   const [x,r,f=1]=profile[j];return [...polar(tau*u,r,x),f]
 })
 const rubber=[0x292929,.778,.026,3],stamp=[0x434344,.746,.048,3]
 const hub=[0xb5b6b5,.303,.65,2],rim=[0xa0a2a1,.286,.72,2]
 const edge=[0xd0d1ce,.232,.73,2],side=[0x5c6062,.383,.547,2]
 const disc=[0x777774,.413,.536,11],iron=[0x474746,.509,.62,2]
 lathe(rubber,[[-.088,.211,.39],[-.105,.227,.83],[-.113,.261],[-.116,.29],[-.109,.326],[-.097,.342],[-.083,.352],[-.063,.354],[.063,.354],[.082,.352],[.096,.344],[.107,.332],[.113,.312],[.116,.292],[.115,.264],[.11,.244],[.102,.227],[.093,.211,.74]])
 lathe(black,[[.097,.223],[.099,.227],[.104,.232]])
 lathe(rim,[[-.094,.215],[-.094,.22],[.091,.222],[.105,.225],[.107,.217],[.092,.196],[-.091,.194],[-.094,.215]])
 lathe(edge,[[.091,.218],[.108,.219],[.109,.221],[.104,.225],[.101,.225]])
 lathe(lip,[[.074,.198],[.09,.199],[.098,.202],[.104,.211]])
 lathe(side,[[.031,.159],[.044,.164],[.063,.164],[.064,.155]])
 lathe(disc,[[.064,.161],[.064,.079]])
 lathe(iron,[[.062,.084],[.066,.084],[.072,.072],[.072,.032]])
 for(const r of [.09,.095,.146,.152,.16])lathe(lip,[[.0642,r],[.0642,r+.0011]])
 yield
 // Raised split ribs and recessed webs emerge together from the bolt
 // circle, then spread to a short radiused foot inside the rolled lip.
 for(let j=0;j<5;j++){
   const a=j*tau/5
   for(const sign of sides){
     const spoke=(u,v,d=0)=>{
       const r=.048+.158*u
       const arc=.166+.197*smooth(.16,1,u)
       const half=.138-.072*u+.048*smooth(.81,1,u)+.037*(1-smooth(.0,.22,u))
       const angle=a+sign*(arc+v*half)
       const x=.097+.0125*sin(.156+PI*u*.833)+.0042*(1-v*v)-.007*smooth(.86,1,u)
       return polar(angle,r,x+d)
     }
     w.grid(hub,12,5,(u,v)=>spoke(u,1.48*v-.74))
     for(const e of sides){
       w.grid(e===1?edge:rim,12,2,(u,v)=>spoke(u,e*(.74+.26*v),-.0013*v*v))
       w.grid(side,10,2,(u,v)=>spoke(u,e,-.0013-.0112*v))
       w.grid(lip,10,2,(u,v)=>spoke(u,e*(1-.253*v),-.0125))
     }
     w.grid(satin,7,2,(u,v)=>spoke(u,.744*(2*v-1),-.0126))
   }
   const web=(u,v,d)=>polar(a+v*(.171-.071*u),.047+.056*u,.096+.012*u+d)
   w.grid(side,4,4,(u,v)=>web(u,v*2-1,.0013*sin(PI*v)))
   w.grid(lip,3,1,(u,v)=>web(1,u*2-1,-.013*v))
   // A cast pocket has a dark floor, a bevel and a separate hex nut.
   const [x,y,z]=polar(a+PI/5,.046,.101)
   w.solid(lip,x,y,z,.004,.013,.013,10,4)
   w.solid(black,x+.003,y,z,.002,.0103,.0103,9,3)
   w.rod(steel,[x+.004,y,z],[x+.009,y,z],.0079,6)
   w.solid(edge,x+.009,y,z,.002,.0079,.0079,6,3)
   yield
 }
 lathe(hub,[[.074,.056],[.092,.064],[.099,.057],[.102,.038],[.103,.028],[.1,0]],40)
 lathe(edge,[[.102,.027],[.106,.028],[.107,.025]],32)
 lathe(lip,[[.107,.025],[.108,.023],[.109,0]],32)
 // Small enamel emblem and valve.
 w.cord(chrome,18,t=>[.1095,.008*cos(t*tau),.016*sin(t*tau)],.00174,5,true)
 w.cord(steel,14,t=>[.1098,.009*cos(t*tau),.0046*sin(t*tau)],.00161,5,true)
 const valve=polar(PI*.193,.195,.111)
 w.rod(black,polar(PI*.193,.2,.088),valve,.0039,6)
 w.solid(seal,...valve,.006,.005,.005,6,3)
 // Moulded sizing and bands in the rubber, following the face profile.
 for(const r of [.246,.252,.312])lathe(rubber,[[r<.26?.1126:.1136,r],[r<.26?.1128:.1138,r+.0014]],64)
 const mould=(label,a,len,h)=>{
   const ring={grid(style,n,m,fn){
     w.grid(style,n,m,(u,v)=>{
       const [t,r]=fn(u,v)
       const x=r>.292?.116-.003*(r-.292)/.02:.115+.001*(r-.264)/.028
       return polar(a-t/.282,r,x+.00084)
     })
   }}
   inscription(ring,stamp,label,0,.282,0,len,h,.00206,1)
 }
 mould('225/60 R17',0,.235,.0173)
 mould('ALL SEASON',PI,.242,.0189)
 for(let i=0;i<58;i++){
   const a=tau*i/58
   for(const s of sides)w.grid(seal,3,1,(u,v)=>polar(a+u*.046+v*.016,.3525-.008*u,s*(.082+.014*u)))
 }
 yield
 const pin=(u,v,h=1)=>{
   const t=.951*(u-.5)
   const r=.116+.067*v+.005*(1-2*v)*smooth(.331,.476,abs(t))
   return polar(PI*.5+t,r,.028+.046*h+.005*sin(u*PI)*sin(v*PI))
 }
 c.grid(iron,12,4,(u,v)=>pin(u,v))
 c.grid(lip,12,2,(u,v)=>pin(u,1,v))
 c.grid(iron,12,3,(u,v)=>pin(u,v,0))
 for(const e of [0,1]){
   c.grid(iron,5,2,(u,v)=>pin(e,u,.875+v*.125))
   c.rod(side,pin(.079+.824*e,.23,1.016),pin(.079+.824*e,.84,1.07),.008,6)
 }
 c.cord(steel,10,t=>pin(.18+.64*t,.406+.135*sin(PI*t),1.08),.002,4)
 for(const s of sides)c.rod(satin,[-.211,-.114,s*.084],[-.059,-.068,0],.012,6)
 yield
}
host.CityYellowCab={sedan,press,wheels}
})(typeof window==='undefined'?globalThis:window)
