'use strict'
// East 52nd Street between Madison and Park. Replace the six selected
// CitySurvey front passes, leaving elevations, entrances and adjacent
// faces in their existing coordinate system. +Z points into the street.
;(()=>{
const {abs,min,max,sin,cos,hypot,round,ceil,PI}=Math,H=PI/2,S=[-1,1]
const iron=0x252b2d,carbon=0x171e20,bronze=0x765639,satin=0xc5a573,brass=0xb5985d,
  shadow=0x343638,slate=0x525a60,lead=0x808783,silver=0xb0b9ba,light=0xffe7b2,
  buff=0xcabba4,cream=0xddd0b7,smoke=0x72716c,taupe=0x998977
const sites={1035711:madison,1035712:studio,1083869:plaza,
             1035474:scotto,1076267:forty,1035473:park}
function front(k,f,near){
 const build=sites[f.id]
 if(!build||f.room||f.upperOnly||f.front!==2||f.w<19||abs(f.z+4631)>14||
    abs(sin(f.ry))>.13||!window.CityShops?.hall)return false
 const {beam:D,P,B,lite,entry,write,rich,market}=window.CityShops.hall(k,f,near)
 const T=k.T,M=new T.Matrix4(),c=cos(f.ry),s=sin(f.ry),half=f.w*.5
 const pitch=(f.h-f.ground)/(f.floors-1),head=f.ground
 const rand=k.rng(2700+f.seed)
 // The ground descends over two metres. Return all doors, baseboards,
 // letters and planting to the individual sill heights.
 const grade=(x,z=.29)=>k.height(f.x+c*x+s*z,f.z-s*x+c*z)-f.base
 const post=(x,a,b,w,depth,tint,z=.017,mask=19)=>D(x,(a+b)*.5,z+depth*.5,w,b-a,depth,tint,mask)
 const bar=(x,y,w,h,depth,tint,z=.015,mask=28)=>D(x,y,z+depth*.5,w,h,depth,tint,mask)
 function sign(str,x,y,z,w,h,col=light,font=3,angle=0){
    if(near)write(str,x,y,z,w,h,font,col,angle)
 }
 function lamp(x,y,z,w,col=0xffd99e,power=.73){
    if(near)k.night?.shop?.(x,y,z,w,col,power)
 }
 function pane(x,w,a,b,job,key,n=1,color=iron,z=.07){
    // Keep actual books and garment racks in the specialty windows.
    // Passing only the trade number would select a generic shop.
    const salon=job===13?21:job===23?25:0
    if(!near||!salon||!window.CityShopDepth?.bay?.(k,x,(a+b)*.5,z,w,b-a,
      {x,w,h:b-a,salon,j:job,seed:f.seed+119*key,entrySide:0}))lite(x,a,b,w,job,key,z)
    if(!near)return
    for(let i=1;i<n;i++){
       const u=x+w*(i/n-.5)
       post(u,a,b,.069,.109,color,z-.011)
       if(rich)P(u-.016,(a+b)*.5,z+.103,.014,b-a-.014,lead)
    }
 }
 function door(x,w,lo,hi,col=iron,rim=satin){
    if(near)entry(x,lo,hi,w,col,rim,1)
    else{
       post(x,lo,hi,.132,.14,col,.143)
       bar(x,hi,w,.154,.157,col,.13)
    }
 }
 function number(x,y,z,num,w=.38){
    if(!near)return
    B(x,y,z,w,.49,.053,iron)
    P(x,y,z+.033,w-.038,.451,bronze)
    sign(num,x,y+.044,z+.041,w-.08,.193,light,1)
    for(let i=0;i<3;i++)P(x,y-.081-.042*i,z+.043,(w-.113)*(.73+i*.085),.015,satin)
 }
 function sconce(x,y,z,tone=bronze){
    if(!near)return
    D(x,y,z+.044,.192,.718,.104,tone,31)
    D(x,y,z+.124,.122,.533,.081,light,31)
    for(let s of S)B(x,y+s*.265,z+.126,.15,.044,.12,satin)
    if(rich)P(x,y,z+.17,.016,.5,tone)
 }
 // Suspended soffits only. Keep all support rods above the walking route.
 function canopy(x,y,w,reach,tone,lip=brass){
    const z=reach*.5
    B(x,y,z,w,.193,reach,tone)
    bar(x,y-.061,w-.033,.039,.04,lip,reach-.006,31)
    if(!near)return
    B(x,y-.111,z,w-.222,.049,reach-.233,0x645748)
    for(let i=0,n=ceil(w/2.18);i<n;i++){
       const u=x+w*((i+.5)/n-.5)
       B(u,y-.137,reach*.738,.452,.024,.114,light)
    }
    for(let i=0,n=ceil(w/4.76);i<=n;i++){
       const u=x+(w-.684)*(i/n-.5)
       k.rod(u,y+.059,reach-.215,u,y+1.207,.082,.022,lead,4)
    }
 }
 function blade(x,y,w,h,tone,rim,word,tag){
    if(!near)return
    const z=w*.5+.541
    for(let q of S){
       D(x,y+q*h*.296,.37,.062,.074,.739,rim,31)
       B(x,y+q*(h*.5-.022),z,.134,.044,w+.071,rim)
    }
    B(x,y,z,.118,h-.056,w,tone)
    for(let q of S)k.group(x+.061*q,y,z,q*H,()=>{
       P(0,0,.008,w-.033,h-.085,tone)
       P(0,-.012,.021,w*.677,.013,rim)
       sign(word,0,.183*h,.027,w*.861,h*.378,light,1)
       sign(tag,0,-.207*h,.027,w*.821,h*.216,light,3)
       for(let s of S)post(s*w*.48,-h*.5+.035,h*.5-.035,.029,.035,rim,.011)
    })
 }
 const env={blade,k,f,T,M,P,B,D,near,rich,market,post,bar,pane,door,number,sign,sconce,lamp,canopy,rand,head,half,grade,pitch}
 k.front(f,()=>{
    build(env)
    // A continuous stone toe bridges the small fall from the public
    // pavement to the north façades. Stop short of the corner returns.
    if(!near||c<0)return
    const n=ceil(f.w/3.36),span=(f.w-.076)/n
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*span,y0=grade(x-span*.5),y1=grade(x+span*.5)
       const y=(y0+y1)*.5,angle=Math.atan2(y1-y0,span)
       D(x,y-.123,.151,span-.004,.323,.28,0x4a4844,28,0,0,angle)
       D(x,y+.019,.171,span-.006,.047,.304,0x7c776e,28,0,0,angle)
    }
 })
 // Preserve the upper profiles except where the survey's generic
 // curtain-wall pattern conflicts with the 1908 façade or podium.
 if(near&&build!==studio){
    const take=build===plaza||build===forty?1:0
    if(!take)window.CityOffices(k,f)
    else{
       const shift=head+pitch
       k.group(0,shift,0,0,()=>window.CityOffices(k,{...f,ground:0,h:f.h-shift,
          storey:(f.storey||0)+take,floors:f.floors-take,upperOnly:true}))
    }
 }
 return true
}
// 49 East 52nd. The former studio still has five high round-headed
// openings under a balustrade, and red masonry above the paired sashes.
function studio(t){
 const {k,f,T,M,P,D,near,rich,post,bar,pane,door,number,sign,grade,half}=t
 const red=0x9e5242,brick=0x884137,cream=0xe5d7bd,ash=0xb7a78e
 const pitch=(f.w-.414)/5,rad=1.828,spring=3.732,upper=6.737
 const verts=[],tints=[],faces=[],paint=new T.Color()
 function quad(a,b,c,d,col){
    const n=verts.length/3
    paint.set(col)
    verts.push(...a,...b,...c,...d)
    for(let j=0;j<4;j++)tints.push(paint.r,paint.g,paint.b)
    faces.push(n,n+1,n+2,n,n+2,n+3)
 }
 function arch(x){
    const n=near?15:9,R=rad+.304
    const p=(a,r,z)=>[x+cos(a)*r,spring+sin(a)*r,z]
    const up=(a,z)=>[x+cos(a)*R,upper-.066,z]
    for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       const col=j%3===0?cream:j%3===1?0xd5c5aa:0xdbccb6
       quad(p(a,R,.195),up(a,.195),up(b,.195),p(b,R,.195),buff)
       quad(p(a,rad,.322),p(a,R,.322),p(b,R,.322),p(b,rad,.322),col)
       if(!near)continue
       quad(p(a,R,.196),p(b,R,.196),p(b,R,.322),p(a,R,.322),ash)
       quad(p(a,rad,.079),p(a,rad,.322),p(b,rad,.322),p(b,rad,.079),taupe)
       quad(p(a,rad-.087,.164),p(a,rad,.164),p(b,rad,.164),p(b,rad-.087,.164),iron)
       if(rich&&j){
          quad(p(a,rad,.328),p(a,R,.328),p(a+.009,R,.328),p(a+.009,rad,.328),taupe)
       }
    }
    if(!near)return
    const top=spring+rad
    post(x,top-.037,top+.513,.411,.177,cream,.179,31)
    bar(x,top+.332,.476,.091,.245,ash,.154,31)
    for(let i=-2;i<=2;i++){
       const u=i*.554,h=Math.sqrt((rad-.027)**2-u*u)
       post(x+u,spring,spring+h,.056,.058,iron,.083)
    }
    bar(x,spring+.892,3.133,.063,.057,iron,.1)
 }
 bar(0,3.09,f.w-.018,7.11,.038,ash,.011)
 // Recessed interiors stop at the stone intrados. They remain visible
 // between the curved black muntins from an oblique sidewalk view.
 for(let j=0;j<5;j++){
    const x=(j-2)*pitch,y=grade(x)
    pane(x,rad*2+.023,y+.119,spring+rad+.037,-1,j+3,1,iron,.07)
    for(let side of S){
       const u=x+side*(pitch*.5+rad)*.5
       post(u,y-.14,upper-.037,pitch*.5-rad-.008,.208,buff,.05)
       post(x+side*(rad+.121),y-.072,spring,.242,.281,cream,.025)
       if(near){
          post(x+side*(rad-.046),y+.082,spring,.102,.121,iron,.062)
          bar(u,spring-.07,pitch*.5-rad+.053,.161,.283,cream,.063,31)
          for(let i=0;i<7;i++)P(u,spring-.368-i*.424,.267,pitch*.5-rad-.057,.021,taupe)
       }
    }
    arch(x)
    bar(x,spring-.01,2*rad,.136,.147,iron,.067)
    bar(x,y+.108,2*rad-.013,.251,.221,smoke,.026)
    if(!near)continue
    bar(x,2.689,rad*2,.118,.118,iron,.074)
    if(j===0){
       door(x,2.159,y+.11,2.697,carbon,satin)
       sign('49',x,3.171,.198,.582,.387,light,1)
       number(x+2.125,1.582,.351,'49')
    }else{
       for(let v of [-1,0,1])post(x+v*.892,y+.17,spring-.08,.075,.081,iron,.069)
       bar(x,1.052,rad*2-.048,.06,.089,iron,.077)
       bar(x,2.256,rad*2-.036,.039,.094,iron,.076)
       if(rich)for(let q=-5;q<=5;q++)post(x+q*.303,y+.225,1.023,.021,.034,slate,.186)
    }
    bar(x,6.161,1.274,.238,.072,ash,.206)
    bar(x,6.161,1.185,.172,.069,cream,.225)
 }
 for(let s of S)post(s*(half-.117),-.414,upper,.183,.29,buff,.015)
 bar(0,6.676,f.w+.074,.236,.486,cream)
 bar(0,6.835,f.w-.003,.106,.399,taupe)
 const y0=6.881,step=(f.h-y0-.464)/5
 P(0,(y0+f.h)*.5,.041,f.w-.011,f.h-y0,brick)
 for(let j=0;j<=5;j++){
    const x=pitch*(j-2.5)+(j===0?.31:j===5?-.31:0)
    post(x,y0,f.h-.128,.849,.136,red,.039)
    if(near){
       for(let s of S)post(x+s*.323,y0,f.h-.29,.087,.146,0xb7654e,.054)
       bar(x,7.301,.877,.911,.409,buff,.009,31)
       bar(x,7.81,.978,.138,.489,cream,.009,31)
    }
 }
 for(let j=-2;j<=2;j++){
    const x=j*pitch
    for(let row=0;row<5;row++){
       const y=y0+step*row,lo=y+.587,hi=y+step-.355,w=3.374
       pane(x,w,lo,hi,-2,j+row*5+9,2,iron,.08)
       bar(x,lo-.105,w+.433,.206,.259,cream)
       if(near)bar(x,hi+.088,w+.29,.169,.204,buff)
       if(!near||!rich&&row>1)continue
       for(let s of S){
          post(x+s*(w*.5+.064),lo,hi,.132,.204,cream)
          post(x+s*.842,lo,hi,.075,.126,iron,.038)
       }
       post(x,lo+.012,hi-.015,.173,.24,buff)
       bar(x,hi-.874,w-.004,.083,.082,carbon,.069)
       if(rich||row<2)bar(x,lo+.09,w-.038,.14,.236,slate,.014)
    }
    if(!near)continue
    bar(x,7.155,4.019,.129,.371,ash,.039)
    for(let v=-6;v<=6;v++)post(x+v*.289,7.207,7.77,.139,.138,cream,.173)
    bar(x,7.801,4.036,.131,.364,buff,.054)
 }
 bar(0,f.h-.408,f.w-.024,.328,.459,buff)
 bar(0,f.h-.179,f.w+.011,.185,.616,cream)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setIndex(faces)
 k.add(g,k.pigments,M.identity())
}
// 501 Madison, the 1929 tower at the north-east corner. Keep the
// ribbed upper wall from CityOffices. Fit a low, dark showroom below it.
function madison(t){
 const {f,P,post,bar,near,rich,pane,door,canopy,sign,number,head,grade,sconce,lamp}=t
 const w=f.w/4,top=head-.194
 for(let i=0;i<4;i++){
    const x=(i-1.5)*w,y=grade(x),W=w-.59
    pane(x,W,y+.128,3.412,i<3?23:-2,i,2,iron)
    pane(x,W,3.427,top,-2,4+i,3,iron)
    bar(x,y+.055,W+.049,.229,.224,i===3?taupe:carbon)
    bar(x,3.455,W+.113,.288,.224,iron)
    bar(x,3.642,W+.068,.075,.281,bronze)
    if(i===3)door(x,1.982,y+.126,y+2.77,slate,lead)
    if(!near)continue
    if(i<3){
       bar(x,1.108,W-.022,.051,.118,bronze,.071)
       bar(x,2.894,W-.049,.071,.139,bronze,.095)
       if(rich)for(let j=-3;j<=3;j++)post(x+j*.467,2.933,3.318,.038,.109,bronze,.121)
       if(rich)for(let s of S)post(x+s*W*.347,y+.131,3.317,.042,.06,bronze,.093)
    }
    lamp(x,2.971,.2,W,0xffd7a6,.55)
 }
 for(let i=0;i<=4;i++){
    const x=(i-2)*w+(i===0?.149:i===4?-.149:0),y=grade(x)
    post(x,y-.169,top,i===0||i===4?.295:.592,.209,buff)
    if(!near||!i||i===4)continue
    post(x,y+.011,3.608,.491,.231,iron,.025)
    for(let s of S)post(x+s*.191,y+.03,3.61,.037,.059,brass,.243)
    sconce(x,2.137,.308,carbon)
 }
 bar(0,head-.112,f.w-.017,.207,.345,cream)
 const span=w*3-.227
 if(near){
    canopy(-w*.5,3.168,span,1.021,carbon,satin)
    sign('5 0 1     M A D I S O N',-w*.5,3.458,.265,4.047,.223,satin)
    number(w*1.105,1.468,.298,'501',.414)
 }
}
// A painted canopy, a copper fascia and the street side of the lemon
// grove at 34 East 52nd. Curb extensions are omitted on the active lane.
function scotto(t){
 const {k,T,M,f,head,grade,post,bar,pane,door,near,rich,sign,B,P,market,rand,lamp,sconce}=t
 const x=-4.11,W=24.545,left=x-W*.5,right=x+W*.5,dark=0x1b3838,burnt=0x8c442b
 const top=head-.127,w=W/5,west=f.w*.5-right,service=left+f.w*.5
 const end=(left-f.w*.5)*.5,y=grade(end)
 // A narrow service entrance at the east jamb. The Madison corner
 // retains a separate gallery. Its actual main door is around the corner.
 post(end,y-.127,head,service,.152,smoke)
 post(end,y+.046,y+2.58,service-.284,.058,iron,.134,31)
 if(near){
    post(end+.385,y+.694,y+1.17,.042,.111,silver,.178,31)
    for(let i=0;i<9;i++)bar(end,y+2.975+i*.119,service-.434,.066,.116,lead,.111,31)
 }
 for(let i=0;i<2;i++){
    const u=right+west*((i+.5)/2),H=grade(u),span=west*.5
    pane(u,span-.457,H+.401,3.891,i?9:13,i+4,2,bronze)
    pane(u,span-.419,3.973,top,-2,i+5,3,iron)
    bar(u,H+.142,span-.293,.576,.199,bronze)
    bar(u,3.934,span-.159,.273,.243,iron)
    for(let s of S)post(u+s*(span*.5-.113),H-.126,top,.219,.281,buff)
    if(!near)continue
    if(i)sign('GREGORYS COFFEE',u,3.936,.267,3.538,.237)
    else sign('RARE BOOKS',u,3.934,.27,2.423,.234,satin,1)
    bar(u,H+.41,span-.409,.061,.247,brass)
    lamp(u,3.122,.237,span-.48,0xffdfa9,.531)
 }
 for(let j=0;j<5;j++){
    const u=x+w*(j-2),L=grade(u),center=j===2
    pane(u,w-.232,L+.073,3.483,31,j+9,center?1:3,dark)
    pane(u,w-.212,3.514,top,-2,j+2,3,bronze)
    bar(u,L+.055,w-.211,.245,.245,dark)
    bar(u,3.467,w-.178,.376,.211,dark)
    if(center)door(u,2.346,L+.064,L+2.62,bronze,satin)
    if(!near)continue
    if(!center){
       bar(u,L+.793,w-.255,.533,.242,dark)
       bar(u,L+1.069,w-.212,.081,.278,brass)
       bar(u,2.466,w-.31,.054,.139,dark,.043)
       for(let s of S)post(u+s*w*.308,L+.162,L+1.035,.046,.064,brass,.218)
       if(j===1||j===3)sign('FRESCO BY SCOTTO',u,1.723,.189,w*.462,.177,0xffdda3,1)
    }
    lamp(u,2.583,.247,w-.39,0xffc981,.826)
 }
 for(let j=0;j<=5;j++){
    const u=left+j*w
    post(u,grade(u)-.155,top,.256,.235,dark)
    if(!near)continue
    for(let s of S)post(u+.089*s,grade(u)+.079,3.123,.022,.043,satin,.242)
    sconce(u,2.037,.281,dark)
 }
 bar(0,head-.096,f.w-.024,.173,.32,buff)
 bar(x,3.762,W+.136,.513,.362,dark)
 bar(x,4.065,W+.218,.095,.44,bronze)
 sign('FRESCO BY SCOTTO',x,3.766,.398,7.87,.493,0xf6deb0,1)
 // The underside rises gently to the façade. Hammered profiles run
 // along the open edge and the tie rods return to the real piers.
 const canopy=1.738,lip=2.991
 B(x,3.214,.93,W+.089,.099,canopy,burnt,0,.238)
 B(x,lip,1.758,W+.046,.226,.098,dark)
 B(x,lip-.102,1.791,W+.073,.037,.061,brass)
 if(!near)return
 const lemon=fruit(T,rich),bulb=new T.SphereGeometry(1,rich?6:5,rich?4:3)
 const leaf=new T.OctahedronGeometry(1,0),shape=new T.Vector3(.167,.042,.095)
 const stems=rich?(market?43:29):(market?31:27),scale=new T.Vector3()
 for(let j=0;j<=5;j++){
    const u=x+(j-2.5)*(w-.032)
    k.rod(u,3.091,1.667,u,4.276,.154,.023,bronze,5)
    B(u,3.143,.961,.089,.083,1.704,iron,0,.238)
    if(!rich)continue
    bar(u,3.008,.158,.042,.19,brass,1.56,31)
    bar(u,3.225,.141,.051,.21,bronze,.633,31)
 }
 // Keep leaves on both sides of the supporting channels so a person
 // underneath sees hanging leaves, not edge-on cut-outs.
 for(let i=0;i<3;i++){
    const z=.395+i*.612
    B(x,3.15+.144-i*.147,z,W-.012,.035,.098,i?bronze:dark,0,.238)
 }
 for(let j=0;j<stems;j++){
    const u=x+((j+.5)/stems-.5)*W,z=1.774+rand()*.146,h=3.02+.077*sin(j*2.66)
    if(market){
       market(44,u,h-.086,z,.927+.339*rand(),.602+.242*rand(),(rand()-.5)*.617,.13,.07*(j%3-1))
       market(46,u,h-.087,z-.184,.578,.754,(rand()-.5)*1.37,-.49,PI+rand()*.41)
       market(44,u-.062,h+.041,z-.273,.733,.638,-.22,-.48,.179)
       if(j%2===0){
          market(46,u,h+.189,z-.072,.743,.691,-.169,.164,.484*rand())
          market(44,u,3.087,.463,1.127,.662,(rand()-.5)*.54,.142,.091)
       }
    }
    for(let q of S){
       M.makeRotationZ(q*(.173+rand()*.402)).scale(shape)
       k.add(leaf,j%3===0?0x596b31:0x415328,M.setPosition(u+.096*q,h-.038*rand(),z-.117))
    }
    if(j%3!==1){
       const a=u+.088*rand(),b=h-.13-.084*rand(),v=z+(j%4?-.233:.086)
       k.rod(a,b+.033,v,u,h,z-.112,.009,0x445121,4)
       const m=.84+.289*rand()
       M.makeRotationZ((rand()-.5)*.96).scale(scale.setScalar(m)).setPosition(a,b,v)
       k.add(lemon,k.pigments,M)
    }
 }
 // Droops between the ribs carry the pendants. Keep all festoons
 // clear of tall walkers, including the uphill end of the pavement.
 for(let j=0;j<5;j++){
    const u=left+j*w
    let y0=3.134
    for(let i=0;i<4;i++){
       const a=u+(i+1)*w/4,b=3.134-.174*sin((i+1)*PI/4)
       k.rod(a-w/4,y0,1.065,a,b,1.065,.008,iron,4)
       y0=b
       if(i===3)continue
       k.rod(a,b,1.065,a,b-.116,1.065,.018,bronze,5)
       k.add(bulb,light,M.makeScale(.046,.056,.046).setPosition(a,b-.157,1.065))
    }
 }
 t.blade(x+1.5*w,3.89,1.312,.679,dark,satin,'FRESCO','BY SCOTTO')
 for(let q of S){
    const u=x+q*1.452,y=grade(u)
    B(u,y+1.416,.196,.531,.76,.041,bronze)
    P(u,y+1.416,.228,.478,.72,0xf3e5c8)
    sign('FRESCO',u,y+1.674,.238,.389,.087,bronze,1)
    for(let n=0;n<8;n++)P(u,y+1.574-n*.054,.241,n%3?.329:.245,.011,0x8d7858)
 }
}
function fruit(T,fine){
 // Flared shoulders, a small tip and shaded socket for the fruit stalk.
 const meridian=[[.002,-.083,.55],[.026,-.066,.71],[.054,-.034,.87],
    [.059,.009,1],[.048,.046,1],[.023,.069,.851],[.001,.071,.49]]
 const n=fine?7:5,pos=[],rgb=[],indices=[]
 for(let j=0;j<n;j++)for(let i=0;i<meridian.length;i++){
    const [r,y,v]=meridian[i],a=2*PI*j/n,p=pos.length/3,q=(j+1)%n*meridian.length+i
    pos.push(r*sin(a),y,r*cos(a));rgb.push(v,.599*v,.031*v)
    if(i)indices.push(p-1,q-1,p,p,q-1,q)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices)
 return g
}
// 55 East 52nd. The green-glass public arcade reads through two floors
// of glazing. Suspended canopy, chrome door drums and transom brackets
// project beyond the reflection plane, retaining the street entrance.
function plaza(t){
 const {k,f,T,M,head,pitch,half,grade,bar,post,P,B,pane,door,sign,canopy,near,rich,market,lamp}=t
 const top=head+pitch-.042,w=f.w/9,green=0x275057,shadowGreen=0x1f3639
 for(let i=0;i<9;i++){
    const x=(i-4)*w,y=grade(x),edge=i===0||i===8
    if(i===4||i===5||i===3){
       pane(x,w-.092,y+.049,4.204,-1,3,1,iron)
       door(x,2.143,y+.043,2.787,slate,silver)
       if(near){
          for(let s of S){
             const u=x+s*1.258
             post(u,y+.044,3.006,.098,.297,silver)
             post(u+s*.089,y+.091,3.05,.084,.272,slate)
          }
          bar(x,2.987,2.802,.24,.387,silver)
          bar(x,3.138,2.694,.07,.376,shadowGreen)
       }
    }else{
       pane(x,w-.101,y+.166,4.204,edge?(i?23:13):-1,i+1,2,slate)
       if(edge&&near){
          bar(x,3.418,w-.145,.381,.251,shadowGreen)
          sign(i?"MASON'S TENNIS":'CHARTWELL BOOKSELLERS',x,3.414,.295,w-.448,.248,light,i?3:1)
       }
    }
    pane(x,w-.073,4.223,top-.299,-2,11+i,2,green)
    bar(x,y+.078,w-.098,.227,.181,iron)
    bar(x,4.205,w-.044,.108,.189,green)
    bar(x,7.458,w-.083,.073,.161,green)
    if(!near)continue
    lamp(x,3.782,.2,w-.32,0xffeac7,.593)
    // Polished fins on the two-tier vestibule and the tall upper screen.
    if(i>1&&i<7){
       post(x,4.358,top-.291,.153,.237,silver,.067)
       P(x-.059,(top+4.109)*.5,.317,.017,top-4.715,0xdce7dc)
    }
    if(!edge&&i!==4&&i!==7)for(let side of S){
       const u=x+side*w*.271
       bar(u,1.211,1.84,.031,.051,lead,.166)
       if(!rich)continue
       for(let l=0;l<5;l++)P(u-.647+l*.33,1.254,.221,.129,.036,0xdee4da)
    }
 }
 for(let i=0;i<=9;i++){
    const outer=i===0||i===9
    const x=-half+i*w+(i===0?.072:i===9?-.072:0)
    post(x,grade(x)-.113,top,outer?.147:.132,.224,green)
    if(!near)continue
    post(x-.027,grade(x)+.011,top-.179,.047,.082,silver,.218)
    for(let y of [2.287,4.239,7.508]){
       B(x,y,.294,.168,.141,.136,slate)
       P(x,y,.37,.107,.097,0xd1d6d7)
    }
 }
 bar(0,top-.184,f.w-.031,.349,.241,shadowGreen)
 canopy(0,3.688,w*3.73,2.361,slate,lead)
 sign('P A R K   A V E N U E   P L A Z A',0,3.684,2.399,8.1,.197,0xfff5d8)
 for(let s of S){
    const u=s*w*1.788
    post(u,grade(u)-.083,4.283,.912,.282,shadowGreen,.029,31)
    post(u,grade(u)+.083,4.101,.733,.066,green,.271,31)
    sign('55',u,2.11,.348,.603,.461,0xf5efd8,3)
    if(near){
       sign('EAST 52',u,1.72,.349,.533,.107,light,3)
       for(let a of S)post(u+a*.399,grade(u),4.172,.038,.063,silver,.301)
    }
 }
 if(!near)return
 displays(t,w)
 // Greenhouse display troughs between the street doors and the arcade.
 // Use the public stock sheet and avoid an additional alpha material.
 for(let a of S){
    const x=w*2.447*a,Y=grade(x)
    bar(x,Y+.203,3.563,.568,.347,green,.034,31)
    bar(x,Y+.49,3.624,.083,.384,slate,.019,31)
    for(let j=0;j<11;j++){
       const X=x+(j-5)*.289,H=.822+randLeaf(j+a)
       if(market)market(45+(j%2),X,Y+.398+H*.5,.225,.625,H,.131*j,.014,.08*(j%3-1))
       else B(X,Y+.711,.195,.307,.572,.249,0x48583a,.121*j,.027)
       if(j%3)continue
       k.rod(X,Y+.461,.207,X+.064,Y+1.556,.224,.012,0x696d42,4)
       if(market)market(46,X,Y+1.269,.21,.49,.689,-.384)
    }
 }
 function randLeaf(j){return .234*(1+sin(j*4.318))}
}
// 40 East 52nd. Flush ribbon windows in a dark granite base, a broad
// polished portal and contrasting warm metal at the threshold.
function forty(t){
 const {k,f,near,rich,head,pitch,bar,post,P,B,D,grade,sign,door,pane,sconce,lamp,market}=t
 const brown=0x69463d,flank=0x57403a,edge=0x97685a,lintel=0x3b3031
 const H=head+pitch-.044,W=f.w-.114,w=W/7
 for(let i=0;i<7;i++){
    const u=(i-3)*w,y=grade(u)
    const main=i===3,shoulder=i===2||i===4
    pane(u,w-.064,y+.229,4.247,-1,i+1,main?1:3,iron)
    if(main){
       door(u,2.204,y+.094,2.657,bronze,satin)
       if(near)for(let s of S)post(u+s*1.798,y+.088,3.305,.136,.257,bronze,.031)
    }else{
       bar(u,y+.103,w-.047,.433,.239,brown)
       bar(u,y+.341,w-.058,.063,.274,edge)
       if(near&&shoulder){
          bar(u,1.058,w-.326,.048,.095,brass,.085)
          bar(u,2.76,w-.183,.06,.114,bronze,.062)
       }
    }
    if(!near)continue
    lamp(u,3.231,.229,w,0xffdfa5,.721)
    if(!main&&!shoulder){
       for(let j=-1;j<=1;j++){
          const x=u+j*w/3
          for(let q=0;q<6;q++)P(x,3.95-.101*q,.119,1.692,.072,q%3?0x6b7070:0x545958)
       }
    }
 }
 for(let i=0;i<=7;i++){
    const u=(i-3.5)*w,y=grade(u),outer=i===0||i===7
    const x=u+(i===0?.478:i===7?-.478:0),span=outer?.932:i===2||i===5?1.125:.632
    post(x,y-.114,4.437,span,.312,flank)
    if(near){
       post(x,y+.19,4.236,span-.096,.051,brown,.291)
       for(let j=0;j<5;j++)P(x,.722+.683*j,.351,span-.112,.022,lintel)
       for(let s of S)post(x+s*(span*.5-.058),y+.191,4.236,.031,.058,edge,.297)
       if(!outer)sconce(x,1.996,.358,bronze)
    }
 }
 bar(0,4.874,W,1.316,.374,brown)
 bar(0,4.252,W-.011,.089,.395,edge)
 bar(0,5.551,W-.016,.086,.416,lintel)
 const lips=H-5.634
 for(let i=0;i<7;i++){
    const x=(i-3)*w
    pane(x,w-.014,5.568,5.52+lips,-2,i+1,3,carbon)
    if(near){
       bar(x,5.893,w-.013,.045,.176,slate)
       bar(x,7.715,w-.026,.054,.194,slate)
       bar(x,H-.649,w-.032,.091,.186,slate)
    }
 }
 for(let i=0;i<=7;i++)post((i-3.5)*w,5.592,H-.098,.105,.157,carbon)
 bar(0,H-.078,W+.025,.132,.24,brown)
 // The metal canopy at the 52nd Street entrance rises in shallow
 // facets above the double doors. Each rib has its own return and lip.
 const N=near?10:6,span=8.911/N
 for(let i=0;i<N;i++){
    const x=(i+.5-N*.5)*span,L=x-span*.5,R=x+span*.5
    const rise=x=>3.942-.0341*x*x
    const l=rise(L),r=rise(R),w=hypot(span,l-r),y=(l+r)*.5
    const roll=Math.atan2(r-l,span)
    D(x,y,1.167,w-.039,.123,2.191,slate,31,0,0,roll)
    D(x,y-.019,2.271,w-.004,.179,.105,lead,31,0,0,roll)
    if(near){
       D(x,y-.072,2.326,w-.011,.038,.046,silver,19,0,0,roll)
       D(x,y-.078,1.114,w-.077,.047,2.055,0xb9ac91,31,0,0,roll)
       B(x,y-.109,1.805,.332,.039,.132,light)
       if(i%3===0)k.rod(x,y+.022,1.984,x,5.288,.281,.019,silver,5)
    }
 }
 sign('40   EAST   52ND   STREET',0,4.881,.409,7.612,.516,0xf5d091)
 if(!near)return
 for(let i=1;i<21;i++)P(W*(i/21-.5),4.883,.394,.018,1.123,lintel)
 for(let s of S){
    const X=s*5.537,Y=grade(X)
    bar(X,Y+.264,2.114,.613,.401,flank,.03,31)
    bar(X,Y+.57,2.198,.092,.447,brown,.026,31)
    if(!market)continue
    for(let j=-4;j<=4;j++){
       const u=X+j*.216,h=.539+.183*cos(j*3.67+s)
       market(j%4?45:46,u,Y+.55+h*.5,.297,.484,h,j*.48,0,.15*sin(j))
       if(j%2)market(44,u,Y+.52,.483,.514,.341)
    }
 }
 for(let s of S){
    post(s*w*1.5,grade(s*w*1.5)+.05,3.251,.508,.08,bronze,.354)
    sign('40',s*w*1.5,1.417,.445,.378,.288,light)
 }
}
// Display cases face the through arcade. The directories point to
// shops in the lobby and at the 53rd Street end. No extra shop doors.
function displays(t,w){
 const {k,T,P,B,bar,post,sign,blade,grade,rich,market}=t
 const green=0x183f38,wood=0x735440,ash=0xb99b72
 blade(w*2.28,3.442,1.328,.765,green,satin,'ARCADE','TO 53RD ST')
 const x=w*3,y=grade(x)
 bar(x,3.35,w-.289,.476,.319,green,.022,31)
 bar(x,3.061,w-.322,.103,.363,brass,.029,31)
 sign('NEWS STAND',x,3.352,.363,3.932,.361,light,1)
 for(let s of S){
    const u=x+s*w*.25
    bar(u,1.24,2.171,2.035,.168,green,.043,31)
    P(u,1.208,.218,1.963,1.838,0x38372f)
    post(u+s*1.066,y+.064,2.436,.061,.216,ash,.086,31)
    for(let j=0;j<3;j++){
       const a=.614+j*.534
       bar(u,a,2.03,.076,.157,wood,.206)
       bar(u,a+.017,2.021,.027,.116,ash,.265)
       if(market)for(let i=-2;i<=2;i++)
           market(20+(j*7+i+(s>0?3:1)+4)%4,u+i*.378,a+.248,.287,.369,.441,0,-.134)
       else for(let i=-2;i<=2;i++)P(u+i*.378,a+.248,.284,.357,.433,[0xab8c62,0xac6a48,0x768281,0xb9ac8c][(i+2+j)%4])
    }
    bar(u,y+.124,2.211,.455,.222,green,.033,31)
    bar(u,2.344,2.246,.168,.333,green)
    for(let i of S)P(u+i*.473,2.342,.362,.239,.039,light)
 }
 // A racket and string bed mark the sports window in the next bay.
 for(let s of S){
    const u=w*(4+s*.246),h=2.066,Y=grade(u)
    bar(u,Y+.238,1.973,.539,.239,green,.028,31)
    bar(u,Y+.526,2.031,.061,.267,brass,.026,31)
    if(!rich)continue
    k.group(u,h,.161,0,()=>{
       const ring=new T.RingGeometry(.91,1,22)
       k.add(ring,s<0?0xc16a40:cream,new T.Matrix4().makeScale(.327,.418,1))
       for(let i=-4;i<=4;i++){
          const d=Math.sqrt(1-i*i*.04)
          P(i*.061,0,.005,.009,.786*d,satin)
          P(0,i*.079,.007,.616*d,.008,satin)
       }
       for(let v of S)B(.093*v,-.51,.003,.033,.314,.029,ash,0,0,-v*.47)
       B(0,-.836,0,.062,.411,.059,cream)
       B(0,-.738,.028,.067,.051,.023,green)
    })
    sign('53RD ST',u,Y+.234,.277,1.45,.161,satin)
 }
}
// 350 Park. Align both service bays with the local DR01 driveway cuts,
// rather than putting the main Park Avenue entrance on this side street.
function park(t){
 const {k,f,head,half,grade,post,bar,pane,near,rich,P,B,D,sign,lamp,door}=t
 const nickel=0xc4c5bb,black=0x202326,blue=0x33454c,lintel=head-.806
 function service(x,w,j){
    const y=grade(x),h=3.459+y
    post(x,y-.044,h,w+.149,.106,carbon)
    post(x,y+.044,h-.101,w-.109,.054,slate,.093)
    bar(x,h+.163,w+.274,.402,.317,black)
    for(let s of S)post(x+s*(w*.5+.122),y-.073,lintel,.241,.254,lead)
    if(!near)return
    sign(j?'DELIVERIES':'SERVICE',x,h+.136,.351,w-.513,.192,light,3)
    const count=rich?26:14
    for(let i=0;i<count;i++){
       const row=y+.116+i*(h-y-.276)/count
       bar(x,row,w-.123,.031,.029,i%3===2?0x797d7b:0x686e6b,.142)
    }
    bar(x,y+.112,w-.159,.132,.163,carbon,.021)
    for(let s of S){
       const u=x+s*(w*.5+.114)
       post(u,y+.045,y+.912,.194,.109,0xb58236,.237,31)
       for(let dy of [.317,.683])P(u,y+dy,.353,.185,.105,black)
       post(u,y+1.419,y+1.679,.114,.092,carbon,.244,31)
       P(u,y+1.55,.348,.074,.159,0xb29b7a)
    }
    bar(x,4.412,w-.082,.641,.129,black)
    if(rich)for(let i=0;i<5;i++)bar(x,4.183+i*.107,w-.097,.044,.087,slate,.134)
 }
 service(-17.815,3.094,0)
 service(-6.14,3.733,1)
 function glass(l,r,n){
    const d=(r-l)/n
    for(let j=0;j<n;j++){
       const x=l+(j+.5)*d,y=grade(x),key=j+round(l+26)
       pane(x,d-.007,y+.249,lintel,-1,key,2,blue)
       bar(x,y+.131,d-.027,.411,.25,slate)
       bar(x,3.652,d-.012,.091,.201,lead)
       if(!near)continue
       bar(x,y+.358,d-.201,.063,.264,nickel)
       if(n>3&&j===2){
          door(x,1.902,y+.313,2.847,slate,silver)
          sign('350',x,3.201,.214,.643,.344,0xd6d8cd)
       }else{
          bar(x,1.178,d-.024,.042,.088,nickel,.102)
          if(rich)for(let t of S)P(x+t*d*.251,1.302,.113,d*.442,.046,0xdde2dd)
       }
       bar(x,3.234,d-.101,.043,.187,blue,.067)
       for(let i=-1;i<=1;i++){
          const u=x+i*d*.304
          if(!rich)continue
          P(u,4.417,.114,d*.212,.121,0xb0a887)
          B(u,4.04,.177,.229,.129,.103,lead)
          P(u,4.026,.235,.192,.061,light)
       }
       lamp(x,3.759,.138,d-.202,0xf3e8cb,.377)
    }
    for(let j=0;j<=n;j++){
       const x=l+j*d
       post(x,grade(x)-.119,lintel,.151,.238,blue)
       post(x-.014,grade(x)+.043,head-.077,.093,.072,nickel,.226)
       if(!near)continue
       if(n>3&&j>0&&j<n){
          post(x-.063,grade(x)+.146,head-.061,.224,.217,nickel,.216)
          post(x+.021,grade(x)+.16,head-.079,.061,.064,0x8d908d,.397)
          if(rich){
             P(x-.134,2.711,.439,.011,4.266,0xe0ded2)
             bar(x-.065,grade(x)+.306,.313,.612,.427,slate,.017,31)
          }
       }
       post(x+.014,grade(x)+.036,head-.129,.027,.039,lead,.296)
       bar(x,grade(x)+.171,.19,.319,.331,slate,.012,31)
    }
 }
 glass(-half+.161,-19.646,1)
 glass(-15.989,-8.29,2)
 glass(-4.009,half-.152,7)
 bar(0,head-.427,f.w-.015,.746,.184,black)
 bar(0,head-.072,f.w-.047,.117,.237,nickel)
 if(!near)return
 for(let i=0;i<4;i++)bar(0,head-.692+i*.146,f.w-.084,.059,.039,slate,.188)
}
window.East52Madison={front,district:list=>list.some(o=>!!sites[o.id])}
})()
