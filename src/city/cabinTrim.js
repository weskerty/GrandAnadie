'use strict'
// Local GT coordinates for the door-side hand. The lever turns in its
// own escutcheon. The arm pull is fixed to the panel during closing.
window.CityCabinGrip=function(s,out,kind='pull'){
 const D=s.taxi&&s.rearDoor?window.CityTourerDoor?.rear:window.CityTourerDoor
 if(!D)return null
 const side=s.doorSide===1?1:-1
 const p=kind==='lever'?D.lever(side,s.door||0,s.latch||0):D.inside(side,s.door||0)
 return out?out.set(...p):p
}
// Coachwork is part of the existing cabin mesh. All dimensions are in
// metres. Perforations use local offsets on the stamped speaker sheet.
window.CityCabinTrim = function* (b,k) {
 const {relative,loft,pipe,panel,vertex,quad,belt}=b
 const {sin,cos,PI,abs,max,pow}=Math
 const leather=1,metal=3,suede=4,glass=6,thread=8,grille=11,diffuser=12
 const dark=0x0e1217,anthracite=0x262c32,nickel=0x988e79,
    gold=0xc6b291,stitch=0xc99566,ice=0x7bd3df
 // The near-field speaker stands on the inner side of the door roll.
 // The asymmetric sail tapers into the belt beside the mirror bracket.
 function tweeter(s){
   const x=.724*s,y=.933,z=-.632
   loft(2,[
     [-.782,.758*s,.846,.026,.037,.37],
     [-.727,.766*s,.878,.043,.064,.65],
     [-.689,.769*s,.891,.045,.074,.81],
     [-.646,.774*s,.884,.048,.071,.94],
     [-.593,.771*s,.871,.036,.047,.64],
     [-.529,.777*s,.848,.018,.035,.45]
   ],0x20262b,leather,12,.69)
   pipe([[.721*s,.875,-.758],[.716*s,.898,-.699],[.711*s,.893,-.649],[.735*s,.877,-.582],[.752*s,.863,-.538]],
      .00126,stitch,thread,4)
   relative(x,y,z,-.336,-s*.943,s*.071,()=>{
     loft(2,[[-.037,0,-.01,.039,.035,.39],[-.021,0,-.002,.045,.044,.82],
       [-.004,0,0,.044,.044,.95],[.001,0,0,.04,.04,1]],dark,leather,20,.96)
     const n=24
     let last
     for(const [r,d,t] of [[.042,-.002,.39],[.041,.002,1.19],[.039,.004,1.07],[.037,.003,.67],[.036,.001,.29]]){
       let first
       for(let j=0;j<n;j++){
         const a=2*PI*j/n
         const v=vertex(r*cos(a),r*sin(a),d,gold,metal,t*(.87+.152*cos(2*a)))
         first??=v
       }
       if(last!==undefined)belt(last,first,n)
       last=first
     }
     // A shadow at the ferrule and an interrupted concentric ridge give
     // the perforated speaker a visible rolled edge at driving distance.
     for(const [r,d,t] of [[.0365,.0017,.49],[.0305,.004,1.11],[.018,.0055,.83],[.008,.006,1.21]]){
       let first
       for(let j=0;j<n;j++){
         const a=2*PI*j/n,x=r*cos(a),y=r*sin(a)
         const v=vertex(x,y,d,0x5f5a54,grille+x,t*(.92+.11*cos(a+.76)),y)
         first??=v
       }
       if(r<.036)belt(last,first,n)
       last=first
     }
     for(let j=0;j<n/2-1;j++)quad(last+j,last+j+1,last+n-2-j,last+n-1-j)
     for(let j=-1;j<=1;j++)pipe([[j*.0053-.002,-.004,.0069],[j*.0053+.002,.004,.0069]],.00096,gold,metal,4)
   })
 }
 function door(s){
   // Match the rotation of the front door insert. A fine pearl reveal
   // and a stitched arm pad bridge the vent to the inside release.
   relative(s*.771,.712-.1935*.047,-.1935,0,-s*PI*.5,-s*.046,()=>{
     const X=u=>s*u
     const strip=[[-.477,.025],[-.438,.023],[-.185,.023],[.19,.023],[.386,.023],[.462,.024]]
     let prev
     for(let i=0;i<strip.length;i++){
       const [u,y]=strip[i],t=i===0||i===strip.length-1?.15:1
       const a=vertex(X(u),y-.0047,.0468,ice,diffuser,.55*t,0)
       vertex(X(u),y-.0003,.0489,ice,diffuser,1.22*t,1)
       vertex(X(u),y+.0037,.0469,ice,diffuser,.71*t,0)
       if(i)belt(prev,a,3,false)
       prev=a
     }
     pipe([[X(-.488),.068,.041],[X(-.458),.087,.046],[X(-.366),.093,.045],
       [X(.216),.093,.045],[X(.432),.087,.046],[X(.483),.068,.041]],.00192,nickel,metal,5)
     pipe([[X(-.412),.014,.034],[X(-.186),.013,.034],[X(.24),.013,.034],
       [X(.447),.013,.034]],.00131,stitch,thread,4)
     // Polished latch pivot, inlaid travel mark and a recessed thumbwell.
     relative(X(-.2725),.059,.051,0,0,-s*.039,()=>{
       b.moving(s*2,()=>pipe([[X(-.067),.006,.023],[X(-.047),.004,.042],[X(.0077),-.0076,.04],[X(.067),-.007,.037]],
         .0021,0xe5d4b3,metal,5))
       panel(X(.123),0,.004,.031,.038,.017,.008,dark,glass,1)
       pipe([[X(.117),.001,.013],[X(.117),.009,.013],[X(.127),.009,.013],[X(.127),.001,.013]],
         .0011,gold,metal,4)
       panel(X(.122),-.003,.014,.015,.008,.002,.001,gold,metal,1)
     })
     pipe([[X(-.331),-.096,.067],[X(-.131),-.089,.081],[X(.191),-.089,.081],
        [X(.368),-.095,.082],[X(.427),-.105,.072]],.00128,stitch,thread,4)
   })
   // A lined lower storage bin rises in a shallow arc behind the
   // bass speaker. Fold the lip down on the inside so the opening
   // remains dark even with the door fully open.
   let last
   const edge=[]
   for(const [z,h,reach] of [[-.372,.369,.003],[-.35,.358,.032],[-.301,.367,.047],[-.22,.39,.053],
      [-.088,.414,.056],[.115,.448,.051],[.164,.446,.037],[.195,.429,.005]]){
     const x=.754-reach
     let a
     const strips=[[.757,.313,.35],[x+.012,.327,.78],[x,.351,.96],[x,h-.008,1.08],
       [x+.002,h,1.22],[x+.011,h+.003,1.04],[x+.014,h-.008,.52],
       [x+.016,.339,.19],[.756,.334,.16]]
     for(const [u,y,t] of strips){
       const v=vertex(u*s,y,z,0x32373e,leather,t)
       a??=v
     }
     if(last!==undefined)belt(last,a,strips.length,false)
     last=a
     edge.push([x*s,h-.009,z])
   }
   pipe(edge,.0013,nickel,metal,4)
   // Slim red edge reflector, below the leather return.
   relative(.754*s,.36,.244,0,-s*PI*.5,0,()=>{
     panel(0,0,.004,.079,.029,.018,.013,dark,leather,2)
     panel(0,0,.012,.069,.021,.008,.009,0x822113,glass,2)
     pipe([[-.026,0,.016],[.026,0,.016]],.0019,0xc73f27,7,4)
   })
   tweeter(s)
 }
 for(const s of [-1,1]){b.moving(s,()=>door(s));yield}
 // The inner sill drops below the swinging leaf. A nickel insert runs
 // between the carpet binding and the taller compression strip. At the
 // back its shadow turns up the B post into the fixed belt anchorage.
 function landing(s){
   let prev
   for(const [z,lift] of [[-1.018,0],[-.846,0],[-.699,0],[.208,0],[.269,0],[.335,.011],[.393,.024],[.984,.025]]){
     let first
     const profile=[[.652,.236,.24],[.657,.281,.88],[.669,.283,1],[.675,.281,.72],
       [.677,.261,.48],[.69,.242,.67],[.704,.234,.88],[.791,.234,.73],
       [.798,.23,.34],[.803,.233,.24],[.814,.229,.55],[.817,.202,.14],[.652,.207,.29]]
     for(const [x,h,t] of profile){
       const v=vertex(x*s,h+lift*Math.max(0,(x-.679)/.138),z,anthracite,suede,t)
       first??=v
     }
     if(prev!==undefined)belt(prev,first,profile.length,false)
     prev=first
   }
   pipe([[s*.802,.799,-1.003],[s*.802,.292,-1.003],[s*.802,.249,-.977],[s*.802,.236,-.923],
     [s*.802,.236,.238],[s*.802,.241,.29],[s*.802,.267,.32],[s*.802,.319,.34],[s*.802,.921,.34]],.0068,dark,leather,6)
   relative(s*.748,.234,-.21,-PI*.5,0,0,()=>{
     panel(0,0,.001,.085,.784,.005,.013,nickel,metal,2)
     panel(0,0,.003,.076,.768,.004,.009,0x333b45,metal,2)
     for(const dir of [-1,1]){
       for(const u of [-1,0,1])pipe([[u*.019,dir*.055,.0056],[u*.019,dir*(.337-.012*abs(u)),.0056]],.0024,nickel,metal,4)
       loft(2,[[.005,0,dir*.361,.005,.005],[.0063,0,dir*.361,.004,.004]],anthracite,metal,6,1)
     }
     for(const u of [-1,0,1])
       pipe([[-.017,u*.013-.008,.0067],[.017,u*.013+.008,.0067]],.0025,0xf7c491,7,4)
   })
   // An outboard end cap keeps the louvre slots closed on the side
   // facing the open door. The fuse access blister tapers under it.
   const edge=[[-1.137,.892],[-1.047,.839],[-.766,.852],[-.675,.855],[-.641,.843],
     [-.634,.824],[-.634,.762],[-.622,.692],[-.622,.645],[-.657,.533],
     [-.716,.463],[-.868,.411],[-.997,.382],[-1.084,.516]]
   let a,index=0
   const centre=vertex(.719*s,.68,-.886,anthracite,suede,.95)
   for(const [z,y] of [...edge,edge[0]]){
      const v=vertex(s*.717,y,z,anthracite,suede,.55)
      vertex(s*.709,y,z,dark,leather,.72)
      if(a!==undefined){
        belt(a,v,2,false)
        if(++index%2===0)quad(centre,a-2,a,v)
      }
      a=v
   }
   pipe(edge.slice(1,12).map(([z,y])=>[s*.718,y,z]),.0022,dark,leather,5)
   relative(s*.721,.612,-.838,.095,s*PI*.5,0,()=>{
     panel(0,0,0,.241,.258,.006,.033,dark,suede,2)
     panel(0,0,.003,.234,.25,.007,.028,anthracite,leather,2)
     panel(.063*s,.086,.007,.072,.008,.002,.003,dark,suede,1)
   })
   // Close the gap below the toe board and up to the hinge jamb.
   loft(1,[[.223,s*.687,-.919,.032,.096,.31],[.289,s*.702,-.923,.031,.096,.79],
     [.463,s*.686,-.903,.031,.106,.49]],dark,suede,8,.37)
   loft(1,[[.226,.764*s,-1.017,.052,.022,.34],[.683,.76*s,-1.027,.056,.032,.87],
     [.851,.764*s,-1.052,.049,.049,.7]],anthracite,suede,8,.36)
   // Secondary door seal and belt-reel foot behind the seat.
   loft(1,[[.237,.739*s,.381,.076,.042,.35],[.288,.731*s,.38,.084,.043,.61],
     [.674,.757*s,.38,.057,.043,.87],[.824,.776*s,.378,.042,.04,.7],
     [.928,.797*s,.385,.024,.047,.96]],anthracite,suede,10,.47)
   pipe([[s*.686,.32,.389],[s*.707,.634,.391],[s*.753,.861,.389],[s*.801,.91,.389]],
     .012,dark,suede,5)
   // Seat base covers the inner rails, while the moulded outer shroud
   // carries a seat-shaped switch and the knurled lumbar thumbwheel.
   loft(2,[[-.206,s*.491,.356,.064,.025,.53],[-.148,s*.501,.368,.098,.059,.88],
     [-.062,s*.503,.371,.107,.062,1],[.102,s*.505,.364,.106,.056,1],
     [.166,s*.51,.353,.089,.048,.78],[.201,s*.517,.354,.041,.024,.52]],
     0x282c34,leather,12,.45)
   pipe([[-.17,.564,.376],[-.112,.602,.411],[-.043,.61,.414],[.102,.61,.405],[.157,.598,.391]]
     .map(([z,x,y])=>[s*x,y,z]),.00182,nickel,metal,5)
   relative(s*.607,.365,-.013,0,s*PI*.5,0,()=>{
     panel(.026*s,0,.004,.098,.028,.021,.011,dark,suede,1)
     panel(.025*s,.001,.013,.087,.018,.012,.007,nickel,metal,1)
     relative(-.042*s,.015,.005,0,0,.238*s,()=>{
       panel(0,0,0,.026,.054,.019,.011,dark,suede,1)
       panel(0,.002,.01,.018,.046,.013,.008,nickel,metal,1)
     })
     loft(2,[[0,-.102*s,0,.022,.022],[.011,-.102*s,0,.02,.02],[.014,-.102*s,0,.017,.017]],
       nickel,metal,12,1)
     loft(2,[[.013,-.102*s,0,.016,.016],[.016,-.102*s,0,.014,.014]],dark,leather,10,1)
   })
   // Bound carpet overmat with a stiffer ribbed heel rest.
   relative(s*.399,.281,-.44,-PI*.5,0,0,()=>{
     panel(0,0,0,.467,.717,.006,.036,0x252932,suede,2)
     const border=[]
     for(let j=0;j<4;j++){
       const x=j===0||j===3?.195:-.195,y=j<2?.32:-.32
       for(let i=0;i<3;i++){
         const a=(j+i*.5)*PI*.5
         border.push([x+.032*cos(a),y+.032*sin(a),.0035])
       }
     }
     pipe(border,.0021,0x4d5052,suede,4,true)
     if(s<0){
       panel(0,.066,.003,.296,.163,.003,.023,0x15181c,suede,2)
       for(let j=-3;j<=3;j++)pipe([[-.126,.066+.019*j,.005],[.126,.066+.019*j,.005]],.0013,0x3b424e,leather,4)
     }
   })
 }
 for(const s of [-1,1]){landing(s);yield}
 function housing(){
   // Continuous upholstered side cheeks land behind both the navigation
   // unit and the pair of rotary controls. The lower bridge tapers into
   // the selector console just below the control strip.
   const rows=[
     [.819,.094,-.689,.169,.039],[.715,.094,-.656,.168,.037],
     [.669,.081,-.603,.168,.035],[.619,.064,-.575,.161,.033],
     [.571,.049,-.549,.161,.031],[.522,.024,-.507,.149,.024],
     [.467,.006,-.447,.125,.011],[.394,0,-.372,.118,.006]
   ]
   let prev
   for(const [y,x,z,w,t] of rows){
     let a
     for(const [u,v,q] of [[-1,-.082,.26],[-1,-.021,.91],[-.988,-.004,1],[-.925,0,.83],
        [-.901,-.029,.51],[.901,-.029,.51],[.925,0,.86],[.988,-.004,1],[1,-.021,.91],[1,-.082,.26]]){
       const j=vertex(x+u*w,y,z+u*t+v,anthracite,leather,q)
       a??=j
     }
     if(prev!==undefined)belt(prev,a,10,false)
     prev=a
   }
   for(let s of [-1,1]){
      const profile=(w,d)=>rows.slice(1,-1).map(([y,x,z,r,t])=>[x+s*r*w,y,z+s*t+d])
      pipe(profile(.973,-.003),.00335,nickel,metal,6)
      pipe(profile(.921,-.003),.00107,stitch,thread,4)
   }
 }
 // Follow the contour of the dash on both axes. The compressed lower
 // corner radius leaves a dark joint around the stitched padded lid.
 function glovebox(){
   const curve=(x,d,offset)=>{
      const u=x/.803,q=u*u
      const y=.68182+.016*q+.01316*q*q
      const z=-.712+.073*q+.023-.148*Math.min(.032,max(0,d-.018))-.324*max(0,d-.05)
      return [x,y-d,z+offset]
   }
   const lid=[.233,.239,.248,.263,.298,.367,.439,.511,.585,.631,.661,.677,.687,.692]
   let prev
   const needle=[],lower=[]
   for(let x of lid){
      const edge=Math.min(x-.233,.692-x),r=max(0,1-edge/.025),k=r*r
      const top=.017+.019*k,bottom=.164-.028*k
      let a
      for(const [d,z,c,t] of [[top,.003,dark,.78],[top+.006,.005,dark,.54],
         [top+.009,.009,0x60392a,.88],[top+.017,.013,0x874e32,1.03],[.069,.014,0x80472e,.96],
         [bottom-.021,.013,0x74402a,.83],[bottom-.012,.011,0x6b3d2a,.78],[bottom-.008,.006,dark,.71],[bottom,.003,dark,.44]]){
         const v=vertex(...curve(x,d,z*(1-.58*k)),c,leather,t*(1-.46*k))
         a??=v
      }
      if(prev!==undefined)belt(prev,a,9,false)
      prev=a
      if(edge>.006){
         needle.push(curve(x,.046+.014*k,.015*(1-.58*k)))
         lower.push(curve(x,bottom-.028,.014*(1-.58*k)))
      }
   }
   pipe(needle,.00118,stitch,thread,4)
   pipe(lower,.00115,0xb78355,thread,4)
   relative(...curve(.496,.066,.0125),.305,-.116,0,()=>{
     panel(0,0,.001,.106,.027,.008,.009,dark,suede,2)
     panel(0,.001,.006,.091,.019,.009,.007,nickel,metal,2)
     panel(0,.003,.011,.083,.012,.006,.005,anthracite,leather,2)
     pipe([[-.031,-.002,.014],[0,-.003,.016],[.031,-.002,.014]],.00194,gold,metal,5)
   })
   relative(...curve(.631,.082,.015),.275,-.147,0,()=>{
     for(let j=-1;j<=1;j++)pipe([[j*.009-.003,-.006,.001],[j*.009+.003,.006,.001]],.00133,nickel,metal,5)
   })
 }
 glovebox()
 housing()
 yield
 // A shallow grille on the leather shelf along the base of the glass.
 // The outer segments follow the return to each A-post.
 for(let s of [-1,1]){
   let prev
   for(let j=0;j<=10;j++){
     const u=j/10,x=s*(.037+.642*u),z=-1.007+.113*u**3
     const v=abs(x)/.803,h=.862-.009*v*v+.027*pow(max(0,1-((x+.365)/.331)**2),2)
     const crown=-.839+.073*v*v-.018*pow(max(0,1-((x+.365)/.331)**2),2)
     const Y=d=>h-.014+.013*(z+d+1.047)/(crown+1.047)
     const W=j===0||j===10?.005:.014
     let first
     for(const [t,q] of [[-1,.65],[-.65,1],[-.38,.41],[0,.95],[.38,.41],[.65,1],[1,.65]]){
       const n=vertex(x,Y(W*t)+.0017,z+W*t,dark,suede,q)
       first??=n
     }
     if(j)belt(prev,first,7,false)
     prev=first
   }
 }
}
