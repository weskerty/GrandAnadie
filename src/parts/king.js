// 72–76 Greene Street, I. F. Duckworth, 1872–73.
// Ten bays, rustication, two stacked porticos, separate canopy and central relief.
// NYC LPC SoHo Cast-Iron District report, pp. 99–100, and visual study of
// Wikimedia Commons "72 Greene Street from south". No photo textures.
window.parts.king=function(k){
 const b=k.buildings.find(t=>t.num===72)
 if(!b)return
 const {T}=k, W=b.w, H=b.h, bay=W/10, half=W/2
 const cream=k.finish('cream'), glass=k.finish('glass')
 const light=k.mat(0xeee5d1,.64,.11), mid=k.mat(0xc3b9a4,.78,.12)
 const shadow=k.mat(0x8e8576,.81,.1), deep=k.mat(0x655f52,.76,.2)
 const sash=k.mat(0x80776a,.56,.3), bright=k.mat(0xb5ab96,.6,.1)
 const rng=k.rng(187273), signs=[-1,1], PI=Math.PI
 const block=(...args)=>k.box(...args)
 const rail=(x,y,z,w,h,d,m=cream)=>block(x,y,z-d*.5,w,h,d,m)
 const layer=(x,y,z,w,profile)=>{for(let [dy,dz,h,d,m] of profile)rail(x,y+dy,z+dz,w+dz*.48,h,d,m)}
 function pitched(x1,y1,x2,y2,z,h,d,m){
   const dx=x2-x1,dy=y2-y1
   block((x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(dx,dy),h,d,m,0,0,Math.atan2(dy,dx))
 }
 // Sections in XY, depth along Z. Flat faces and returns have separate normals.
 function relief(points,x,y,z,d,m){
   const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
   const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,steps:1})
   g.clearGroups();g.translate(x,y,z)
   k.add(g,m)
 }
 function turn(x,y,z,profile,m,segments=16){
   const g=new T.LatheGeometry(profile.map(([dy,r])=>new T.Vector2(r,dy)),segments)
   g.translate(x,y,z); k.add(g,m)
 }
 function rosace(x,y,z,r,n=8){
   k.rod(x,y,z-.04,x,y,z+.018,r,shadow,12)
   for(let i=0;i<n;i++){
     const a=i*2*PI/n, dx=Math.cos(a)*r, dy=Math.sin(a)*r
     pitched(x+dx*.17,y+dy*.17,x+dx*.86,y+dy*.86,z+.026,.30*r,.04,cream)
   }
   k.rod(x,y,z+.018,x,y,z+.078,r*.28,light,8)
 }
 // Section through the four free-standing columns of each level.
 function composite(x,base,top,z){
   const h=top-base
   block(x,base+.065,z,.49,.13,.49,mid)
   block(x,base+.151,z,.46,.055,.46,light)
   turn(x,base,z,[[.17,.222],[.202,.222],[.22,.198],[.24,.205],[.265,.198],[.28,.177],[.83,.177],
     [.86,.19],[.9,.19],[.92,.17],[h-.46,.149],[h-.44,.173],[h-.398,.173],
     [h-.385,.156],[h-.33,.161],[h-.11,.228],[h-.059,.225]],cream,16)
   // Standing flutes cast raking shadows across the moulded foot.
   for(let i=0;i<16;i++){
     const a=i*PI/8
     block(x+.177*Math.sin(a),base+.555,z+.177*Math.cos(a),.023,.55,.024,light,a)
     if(i%2===0)block(x+.184*Math.sin(a),base+.876,z+.184*Math.cos(a),.051,.055,.036,cream,a)
   }
   // Two alternating tiers of acanthus, each cast in a single tapered fold.
   for(let j=0;j<2;j++)for(let i=0;i<9;i++){
     const a=(i+j*.5)*2*PI/9
     const r=.19+j*.03
     block(x+r*Math.sin(a),top-.279+j*.108,z+r*Math.cos(a),.072,.145,.058,j?light:mid,a,.342)
     block(x+(r+.025)*Math.sin(a),top-.228+j*.108,z+(r+.025)*Math.cos(a),.045,.042,.068,cream,a,-.26)
   }
   for(let s of signs){
     const X=x+s*.181
     k.rod(X,top-.143,z+.096,X,top-.143,z+.234,.067,mid,9)
     k.rod(X,top-.143,z+.22,X,top-.143,z+.247,.042,light,8)
     k.rod(X,top-.143,z+.244,X,top-.143,z+.254,.021,shadow,6)
   }
   block(x,top-.04,z,.498,.08,.498,cream)
 }
 function arch(x,y,w,z,depth,rad,m,lip){
   // Almost square head with quadrant returns. Model the inside of the jamb
   // so the arched top reads in profile from the sidewalk.
   const pts=[[-w/2,.139],[w/2,.139]]
   for(let s of [1,-1])for(let i=0;i<=5;i++){
      const a=(s>0?i:5-i)*PI/10
      pts.push([s*(w/2-rad+Math.cos(a)*rad),-rad+Math.sin(a)*rad])
   }
   relief(pts,x,y,z-depth,depth,m)
   if(lip){
     rail(x,y-.002,z+.026,w-2*rad,.042,.034,light)
     for(let s of signs)for(let i=0;i<5;i++){
       const a=i*PI/10, t=a+PI/10
       const X=x+s*(w/2-rad), Y=y-rad
       pitched(X+rad*s*Math.cos(a),Y+rad*Math.sin(a),X+rad*s*Math.cos(t),Y+rad*Math.sin(t),z+.013,.04,.032,light)
     }
   }
 }
 function windowBay(x,lo,hi,i,j){
   const side=i===0||i===9, proj=i===4||i===5
   const plane=side?.135:0
   const iw=bay-(side?.42:.315), wh=hi-lo
   const high=hi-.29
   rail(x,lo+wh*.5,-.333,iw+.085,wh+.04,.09,deep)
   rail(x,lo+wh*.5,-.302,iw-.074,wh-.07,.037,glass)
   for(let s of signs){
     // Outer bevel, return, shadow stop and narrow bronzed sash.
     rail(x+s*(iw*.5-.041),lo+wh*.5,plane-.102,.09,wh,.31+plane,mid)
     rail(x+s*(iw*.5-.099),lo+wh*.5,plane-.144,.029,wh,.193+plane,shadow)
     rail(x+s*(iw*.5-.116),lo+wh*.5,-.234,.066,wh,.121,deep)
     rail(x+s*(iw*.5-.15),lo+wh*.5,-.223,.051,wh,.089,sash)
   }
   arch(x,high,iw,plane-.149,.197+plane,.17,mid,false)
   arch(x,high+.111,iw-.016,plane-.075,.08,.21,shadow,false)
   arch(x,high+.173,iw,plane,.09,.23,cream,true)
   const div=lo+wh*(.434+rng()*.029)
   rail(x,div,-.226,iw-.25,.069,.079,sash)
   rail(x,div+.032,-.218,iw-.25,.017,.037,bright)
   rail(x,lo+(wh-.27)*.5,-.252,.038,wh-.27,.058,sash)
   rail(x+.015,lo+(wh-.27)*.5,-.247,.009,wh-.27,.014,bright)
   // Rolled blinds of irregular lengths behind the outer sash.
   if(rng()<.31&&(!proj||j===3)){
     const drop=.17+rng()*.93
     rail(x,high-drop/2,-.294,iw-.275,drop,.009,[shadow,mid,deep][Math.floor(3*rng())])
     rail(x,high-drop,-.279,iw-.275,.028,.022,sash)
   }
   rail(x,lo+.018,plane+.021,iw+.095,.119,.44+plane,mid)
   rail(x,lo+.068,plane+.062,iw+.11,.043,.482+plane,light)
   if(side)rail(x,lo-.094,.227,iw+.256,.152,.62,cream)
 }
 function pilaster(x,lo,hi,wide){
   const h=hi-lo,w=wide?.424:.321
   rail(x,lo+h*.5,wide?.137:.016,w-(wide?.008:0),h,wide?.63:.51,wide?shadow:cream)
   if(wide){
     const n=Math.round(h/.44)
     for(let q=0;q<n;q++){
       const midY=lo+h*(q+.5)/n
       rail(x,midY,.223,w+.016,h/n-.055,.102,cream)
       rail(x,midY+h/(2*n)-.035,.24,w+.025,.018,.085,light)
     }
   }else{
     // Restrained Ionic caps on upper window mullions.
     rail(x,hi-.246,.056,w+.066,.126,.135,mid)
     rail(x,hi-.171,.097,w+.112,.069,.19,cream)
     rail(x,hi-.118,.115,w+.141,.037,.209,light)
     rail(x,hi-.051,.065,w+.126,.097,.146,cream)
     for(let s of signs)k.rod(x+s*.155,hi-.243,.043,x+s*.155,hi-.243,.087,.055,light,8)
   }
 }
 function pediment(y,top){
   const wide=bay+.355, z=1.145, rise=top?1.085:.693
   relief([[-wide,0],[0,rise],[wide,0]],0,y,z-.456,.412,top?cream:mid)
   for(let s of signs){
     for(let [dz,dy,h,d,m] of [[-.024,.009,.163,.256,cream],[.109,.069,.042,.084,mid],[.139,.135,.086,.144,light]]){
       const end=top?0:.31
       pitched(s*wide,y+dy,s*end,y+dy+rise*(1-end/wide),z+dz,h,d,m)
     }
     for(let q=0;q<7;q++){
       const u=(q+.5)*.264+.46
       block(s*u,y+rise*(1-u/wide)-.135,z+.006,.104,.106,.125,cream)
     }
   }
   rail(0,y+.005,z+.161,wide*2,.104,.455,cream)
   if(!top){
     // A deep entablature supported by the four entrance columns. The
     // transverse beam closes the soffit behind the broken pediment.
     rail(0,y+.023,1.112,wide*2-.082,.154,1.31,cream)
     rail(0,y+.109,1.166,wide*2-.053,.038,.932,light)
     for(let j=-7;j<=7;j++){
       rail(.325*j,y+.027,1.201,.084,.083,.111,mid)
     }
     rail(0,y+.252,z+.038,.499,.465,.336,light)
     rail(0,y+.254,z+.042,.376,.308,.041,mid)
     block(0,y+.247,z+.07,.193,.193,.083,cream,0,0,PI*.25)
     for(let s of signs)rosace(s*.352,y+.121,z-.006,.107,6)
     turn(0,y,z-.056,[[.463,.225],[.51,.218],[.57,.107],[.634,.101],[.699,.229],[.792,.253],[.848,.221],[.877,.086],[.983,.038],[1.024,0]],cream)
   }else{
     for(let s of signs){
       const wing=[[.027,.191],[.32,.354],[.937,.379],[1.127,.277],[.821,.162],[.535,.083],[.18,.096]].map(([x,y])=>[s*x,y])
       relief(wing,0,y,z-.046,.141,mid)
       for(let i=0;i<5;i++)pitched(s*(.248+.127*i),y+.319,s*(.45+.13*i),y+.143+i*.022,z+.102,.064,.048,light)
     }
     rosace(0,y+.295,z+.114,.205)
     relief([[-.038,0],[-.086,.151],[-.237,.19],[-.207,.314],[-.116,.251],[0,.516],[.116,.251],[.207,.314],[.237,.19],[.086,.151],[.038,0]],0,y+.378,z-.02,.108,cream)
   }
 }
 function canopy(x,y){
   rail(x,y,1.094,bay+.39,.139,1.29,mid)
   rail(x,y+.091,1.16,bay+.45,.085,1.349,cream)
   rail(x,y+.158,1.193,bay+.528,.062,1.385,light)
   for(let s of signs){
     const X=x+s*bay*.496
     rail(X,y-.171,.943,.152,.207,.869,cream)
     pitched(X-.022,y-.16,X+.022,y-.16,.512,.092,.854,shadow)
     block(X,y-.337,.48,.158,.128,.853,mid,0,-.42)
     k.rod(X-.096,y-.23,.839,X+.096,y-.23,.839,.126,cream,9)
   }
   block(x,y-.081,.63,.782,.039,.641,light)
   k.rod(x,y-.173,.63,x,y-.088,.63,.259,mid,14)
   for(let i=0;i<10;i++){
     const a=i*PI/5
     block(x+.134*Math.sin(a),y-.177,.63+.134*Math.cos(a),.061,.041,.194,light,a)
   }
   k.sphere(x,y-.201,.63,.094,.073,.094,cream)
 }
 k.front(b,()=>{
   const levels=[4.65,9.343,13.511,17.584,H-.925]
   const baseXs=[-.10*W,-.018*W,.018*W,.10*W]
   function level(j){
     const base=levels[j], lo=base+(j?.146:.629), hi=levels[j+1]-.41
     rail(0,base+(lo-base)*.5,.019,W,lo-base,.53,cream)
     rail(0,base+.055,.302,W,.109,.762,cream)
     rail(0,base+.101,.26,W,.044,.681,light)
     if(j===0){
       for(let i=0;i<10;i++){
         const x=(i-4.5)*bay
         rail(x,base+.365,.069,bay-.241,.338,.136,mid)
         rail(x,base+.365,.117,bay-.35,.236,.062,cream)
         block(x,base+.367,.138,.197,.197,.069,mid,0,0,PI/4)
         block(x,base+.367,.17,.115,.115,.045,light,0,0,PI/4)
       }
       for(let i=-4;i<=4;i++)rail(i*bay,base+.346,.215,.388,.521,.28,cream)
       rail(0,lo-.055,.245,W,.112,.428,cream)
       rail(0,lo-.136,.155,W,.045,.343,mid)
       // Connect the portico to the raised column plinths. The shafts
       // stand well out from the backing wall, on separate cast pedestals.
       for(const x of baseXs){
         block(x,base+.284,.829,.455,.47,.454,cream)
         block(x,base+.41,.829,.492,.096,.492,mid)
         block(x,base+.457,.829,.547,.05,.547,light)
         rail(x,base+.265,1.062,.277,.192,.031,mid)
         rail(x,base+.265,1.085,.219,.142,.032,cream)
       }
       pediment(base+.054,false)
     }
     for(let i=0;i<10;i++)windowBay((i-4.5)*bay,lo,hi,i,j)
     for(let i=-5;i<=5;i++)pilaster(i*bay-(Math.abs(i)===5?Math.sign(i)*.212:0),lo,hi,Math.abs(i)>=4)
     for(let x of baseXs){
       rail(x,lo-.055,1.09,.576,.2,1.205,cream)
       composite(x,lo,hi,.83)
     }
     // Deep fascia, astragal, projecting corona and drip edge.
     for(let [x,w,z] of [[0,W,.075],[0,bay*2+.49,1.111],[-4.5*bay,bay-.095,.194],[4.5*bay,bay-.095,.194]]){
       layer(x,hi,z,w,[[.188,0,.381,z+.542,cream],[.047,.015,.076,.104,mid],[.29,.048,.051,.206,shadow],[.326,.091,.033,.154,cream],[.369,.117,.053,.241,mid],[.407,.152,.064,.178,light]])
     }
     if(j===0)for(let s of signs)canopy(s*2.5*bay,hi+.32)
   }
   function cap(){
   const roof=levels[4]
   rail(0,roof+.437,.146,W,.971,.65,cream)
   rail(0,roof+.441,1.154,2*bay+.59,.973,1.349,cream)
   for(let i=0;i<40;i++){
     const x=(i-19.5)*bay*.25,z=Math.abs(x)<bay+.271?1.154:.146
     rail(x,roof+.409,z+.031,bay*.25-.104,.428,.046,mid)
     rail(x,roof+.409,z+.046,bay*.25-.162,.332,.031,cream)
   }
   for(let i=-20;i<=20;i++){
     const x=i*bay*.25-(Math.abs(i)===20?Math.sign(i)*.145:0), z=Math.abs(x)<bay+.272?1.154:.146
     const large=Math.abs(i)===4||Math.abs(i)===16||Math.abs(i)===20
     const w=large?.278:.134, d=large?.532:.41
     rail(x,roof+.529,z+d,w,.361,d+.024,cream)
     rail(x,roof+.369,z+d-.04,w+.025,.064,d,mid)
     block(x,roof+.219,z+d*.397,w,.131,d*1.06,mid,0,-.588)
     k.rod(x-w*.587,roof+.357,z+d-.069,x+w*.587,roof+.357,z+d-.069,.087,cream,8)
     rail(x,roof+.711,z+d+.019,w+.077,.055,d+.083,light)
   }
   for(let [w,z] of [[W,.146],[2*bay+.59,1.154]]){
     layer(0,roof,z,w,[[.774,.516,.109,z+1.032,cream],[.831,.55,.045,.221,mid],[.898,.59,.104,.296,light],[.967,.606,.031,.841,shadow]])
   }
   pediment(roof+.93,true)
   }
   const jobs=[0,1,2,3].map(j=>()=>level(j))
   if(k.phases)k.phases(...jobs,cap)
   else{for(const job of jobs)job();cap()}
 })
}
