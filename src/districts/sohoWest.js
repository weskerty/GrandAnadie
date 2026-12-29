'use strict'
// West Broadway, SoHo. The corner lofts keep the fitted street grid
// from data/soho.json, including the shared party walls. Coordinates
// within 143 Prince run east and north from the southwest corner.
// See research/sohoWest.md for the camera and store study.
;(()=>{
const {PI,abs,cos,sin,min,max,floor,hypot}=Math,H=PI*.5,S=[-1,1]
const sites=window.Landmarks??={}
const rooms=window.SohoRooms
const black=0x191918,ink=0x2c2924,brass=0xc79a54,ash=0xbcb7a8,
      cream=0xe7dfcb,nickel=0xadaca1,dust=0x797268,stone=0xc7c3b8,
      sand=0xd6cebd,silver=0xe5dfd4,walnut=0x6a3924
const chain=(k,...jobs)=>k.phases?k.phases(...jobs):jobs.forEach(fn=>fn())
const coachFront=-324,coachLeft=-137.8,W=14,D=20.737,roof=33.443
const ground=.031,step=.1814,count=18,run=.29,start=5.32,end=start+count*run
const basement=ground-count*step,entrance=4.527
const upperPlinths=[
 [4.468,4.324,1.378,1.32],[4.502,7.699,1.414,2.41],
 [4.51,11.926,1.618,2.225],[4.547,16.003,1.976,1.682],
 [8.816,5.769,1.642,2.429],[9.038,10.456,1.693,1.089],
 [9.219,14.62,2.623,1.169],[8.91,18.839,2.653,.842]
]
const lowerPlinths=[
 [5.381,14.37,1.794,1.49],[7.531,15.065,1.951,1.319],
 [4.915,9.7,1.693,1.19],[7.328,9.794,1.467,1.358],
 [4.912,5.168,1.451,1.623],[7.722,5.09,1.483,1.011]
]
const columns=[5.173,9.94,14.78,19.43]
function level(x,d,eye){
 if(d<-.038||x<0||x>W||d>D)return
 if(x<2.66&&d>=start&&d<end)return ground-min(count,floor((d-start)/run)+1)*step
 if(eye<-.04&&d>2.11||x<2.66&&d>=end&&d<end+.631&&eye<.743)return basement
 return ground
}
function clear(x,d,eye){
 if(d<-.01||d>D+.06||x<-.018||x>W+.004)return true
 if(d<1.34)return abs(x-entrance)<.891
 if(x<.819||x>11.688||d>19.855)return false
 if(x<2.66&&d>=start-.055&&d<end+.155)return x>1.117&&x<2.294
 const lower=level(x,d,eye)===basement
 if(lower){
   if(x<1.403||x>10.938||d<3.128||d>18.785)return false
   if(x<2.999&&d<end+.154)return false
 }else{
   if(x<2.922&&x>2.382&&d>start-.125&&d<end+.318)return false
   if(x<2.926&&d>end+.024&&d<end+.536)return false
   if(x<1.59&&d<4.204||x<.92||x>11.194||d<2.006&&abs(x-entrance)>1.258)return false
   if(d>18.867&&x<6.104||d>13.402&&x>10.773||d<4.072&&x>9.563)return false
 }
 for(const q of columns)if(hypot(x-6.421,d-q)<.402)return false
 for(const [u,v,w,l] of lower?lowerPlinths:upperPlinths)
   if(abs(x-u)<w*.5+.211&&abs(d-v)<l*.5+.216)return false
 return true
}
function registerCoach(){
 const bin='1008020',x=coachLeft+W*.5,z=coachFront
 const [lon,lat]=CityGeo.inverse(x,z)
 const door=entrance-W/2
 const label=['Coach SoHo','445 West Broadway · Prince Street']
 let base
 const p=sites.sohoCoach={
   lon,lat,north:CityGeo.theta/CityGeo.radians,w:W,depth:2*D,h:roof,bins:[bin],ignoreBins:[bin],
   absoluteY:true,phased:true,phaseMid:true,nearRange:105,midRange:638,
   entry:door,label,stairs:[1.743-W*.5,-start,-end,count,run,step],upperPlinths,lowerPlinths,
   init(k){
     base=k.sohoGrade??k.height?.(0,0)??0
     const b={x,z,ry:0,w:W,num:143,zone:'soho'}
     k.rooms.push({b,x:door,w:2.146,d:.775,label,
       accept:(u,v)=>abs(u-door)<.891&&v>-.101&&v<.726})
   },
   walk(u,v,y){
     const r=level(u+W*.5,-v,y-base)
     if(Number.isFinite(r))return base+r
   },
   block:(u,v,y)=>!clear(u+W*.5,-v,y-base),
   build(k,b,lod=0){k.group(coachLeft,base,coachFront,0,()=>coach(k,lod))}
 }
 rooms?.set(bin,{...p,name:'sohoCoach',whole:true,x,z,a:0,d:D,bin,num:143})
 rooms?.pavingVoids?.push([coachLeft+.427,z-19.818,coachLeft+11.96,z-2.514])
}

// South has six lights in two groups. West has a pair opening onto
// the corner and six deeply recessed single sashes. Above the heavy
// modillion course, the setback seventh storey reads as a later addition.
function coachLoft(k,lod){
 const {box:B,plane:P,group:G,rod:R}=k,near=!lod
 const ashlar=k.finish('ashlar'),trim=k.finish('white'),wall=k.finish('whitebrick'),slate=k.finish('slate')
 const sheets=[k.finish('glass'),k.finish('smoke'),k.finish('mirror')]
 const levels=[[5.891,8.974],[10.391,13.295],[14.434,17.275],[18.477,21.207],[23.384,26.186],[29.884,31.763]]
 const edge=0x88847a
 const slab=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m)
 function base(){
   B(7.278,(roof+4.828)/2,-10.668,13.334,roof-4.828,20.021,wall)
   B(7.123,roof+.037,-10.545,13.701,.092,20.254,slate)
   B(8.952,roof+.982,-17.742,3.89,1.887,4.017,wall)
   B(8.952,roof+1.977,-17.742,4.17,.133,4.218,slate)
   B(.428,roof+.227,-10.68,.273,.502,20.082,ashlar)
   B(7.359,roof+.222,-.411,13.455,.492,.277,ashlar)
   if(lod>1)return
   for(let j=0;j<3;j++){
     const x=6.76+j*1.967,z=-11.931+j*.753
     B(x,roof+.449,z,1.591,.769,2.929,dust)
     B(x,roof+.849,z,1.656,.103,2.976,nickel)
     R(x,roof+.894,z,x,roof+.921,z,.644,black,14)
     if(near)for(let p=-5;p<=5;p++){
       const q=p*.116,v=Math.sqrt(.449-q*q)
       B(x+q,roof+.944,z,.028,.041,v*2,ash)
     }
   }
 }
 function runCourse(y,h,depth,m){
   // The profile follows a square quoin. Stop the two returns
   // short of the shared arris so no two plates share a face.
   const ext=depth*.64,right=h<.056?.061:.044
   slab((W-right-ext)*.5,y,(ext-.237)*.5,W-right+ext,h,.237+ext,m)
   slab((.247-ext)*.5,y,-(D-right+.237)*.5,.247+ext,h-.006,D-right-.238,m)
 }
 function courses(){
   B(.382,16.476,-.371,.817,23.816,.823,trim)
   for(const s of [0,1])G(0,0,0,-s*H,()=>{
     const L=s?D:W,c=s?-1:1
     B(c*(L+.694)*.5,16.499,-.48,L-.762,23.438,.646,wall)
     B(c*(L+.312)*.5,30.703,-.587,L-.384,5.568,.438,ashlar)
   })
   for(const [y,h,r,m] of [[4.917,.593,.121,ashlar],[5.327,.198,.18,trim],[9.259,.19,.246,trim],
     [9.589,.451,.338,ashlar],[9.889,.145,.596,trim],[10.034,.087,.677,silver],[21.594,.298,.275,ashlar],
     [21.862,.174,.43,trim],[22.358,.799,.172,wall],[22.832,.148,.451,trim],
     [26.749,.206,.277,ashlar],[27.045,.29,.441,sand],[27.372,.302,.557,trim],
     [27.616,.142,.793,ashlar],[28.302,.214,1.182,silver],[28.519,.216,1.264,ashlar]]){
       if(lod<2||r>.398)runCourse(y,h,r,m)
   }
   if(!near)return
   for(const y of [5.181,9.173,9.772,10.126,21.426,21.973,22.731,26.876,27.19,27.529,28.131])runCourse(y,.049,.592,0xbcb5a5)
   for(const side of [0,1])G(0,0,0,-side*H,()=>{
     const n=side?25:17,L=side?D:W,c=side?-1:1
     for(let j=0;j<n;j++){
       const x=c*(.335+(L-.69)*j/(n-1))
       B(x,27.896,.167,.288,.442,.845,stone)
       B(x,28.096,.361,.413,.134,.633,trim)
       B(x,27.828,.487,.224,.354,.257,sand,0,.274)
     }
     for(let j=0;j<n*4;j++)B(c*(.126+(L-.236)*j/(n*4-1)),27.148,.323,.106,.191,.174,silver)
   })
 }
 function face(west,j){
   const [bottom,cap]=levels[j],y=(bottom+cap)*.5,h=cap-bottom
   const top=j===5,sgn=west?-1:1,L=west?D:W,relief=top?-.308:0
   const lights=west?[1.49,3.274,5.707,8.046,10.398,12.793,15.17,17.506,19.396]:[1.478,3.294,5.105,7.88,9.704,11.526]
   const special=i=>!top&&(!west||i<2)
   G(0,0,0,west?-H:0,()=>{
     if(!top&&lod<2){
       const outer=west?4.452:6.528
       for(const u of west?[outer,L-.419]:[6.527,13.12]){
         const w=u===outer?.893:west?.689:1.368
         B(sgn*u,y-.071,-.014,w,h+1.047,.304,trim)
         B(sgn*u,cap+.262,.031,w+.147,.197,.407,ashlar)
         B(sgn*u,cap+.416,.003,w+.249,.098,.531,silver)
         if(near){
           B(sgn*u,bottom-.11,.023,w+.101,.126,.346,sand)
           B(sgn*u,cap+.111,.044,w+.017,.064,.323,dust)
         }
       }
       for(const [p,w] of west?[[2.405,3.235]]:[[3.283,4.996],[9.713,5.114]]){
         B(sgn*p,bottom-.143,-.021,w,.217,.274,ashlar)
         B(sgn*p,cap+.133,-.018,w,.214,.277,sand)
         if(near){
           B(sgn*p,cap+.049,.029,w-.086,.09,.301,stone)
           B(sgn*p,bottom-.222,.014,w-.053,.073,.352,silver)
         }
       }
     }
     for(let i=0;i<lights.length;i++){
       const x=sgn*lights[i],wide=special(i),w=wide?1.292:top?.918:1.061
       if(lod===2){
         P(x,y,relief-.062,w,h,0x50504b);continue
       }
       const n=(i*37+j*17+(west?5:2))%19
       B(x,y,relief-.098,w+.214,h+.219,.179,0x625d52)
       P(x,y,relief+.005,w,h,sheets[n<4?1:n===5?2:0])
       if(wide&&i!==0&&!(i===3&&!west)){
          B(x-sgn*.918,y,relief-.007,.362,h+.076,.226,trim)
          if(near){
            B(x-sgn*.918,cap-.155,.019,.488,.182,.307,stone)
            B(x-sgn*.918,cap-.029,.037,.531,.067,.378,silver)
          }
       }
       B(x,bottom-.063,relief+.021,w+.302,.13,.289,ashlar)
       B(x,y+.14,relief+.038,w+.063,.091,.043,sand)
       if(!near)continue
       for(const s of S){
         B(x+s*(w+.078)/2,y,relief+.044,.083,h+.038,.098,top?dust:ash)
         B(x,y+s*(h+.061)/2,relief+.039,w+.116,.072,.123,ash)
         B(x+s*(w+.188)/2,y,relief+.023,.037,h+.106,.163,stone)
       }
       B(x,cap+.121,relief+.057,w+.258,.083,.168,top?dust:cream)
       B(x,y+.069,relief+.034,w+.037,.037,.073,edge)
       if(n<9&&j!==3){
          const drop=h*(.084+.034*n)
          B(x,cap-drop*.5,relief+.016,w-.012,drop,.012,n%3===0?0x908a70:0xb7afa0)
          B(x,cap-drop,relief+.034,w-.008,.038,.038,stone)
       }
       if(west&&((i===3&&j===2)||(i===6&&j===3)||(i===5&&j===4))){
         B(x,bottom+.188,.213,.723,.413,.534,ash)
         B(x,bottom+.188,.497,.625,.304,.063,ink)
         for(let q=-4;q<=4;q++)B(x,bottom+.191+q*.032,.533,.63,.013,.02,stone)
       }
     }
   })
 }
 function escape(){
   if(lod>1)return
   const rail=0x9b927f,iron=0x7a756a,face=.973
   const decks=[5.694,10.378,14.459,18.512,23.238,29.46]
   for(let j=0;j<decks.length;j++){
     const y=decks[j],a=3.311,b=10.646,w=b-a,u=(a+b)*.5
     for(const z of [.246,face])B(u,y-.049,z,w,.104,.093,rail)
     for(const r of [.154,.964])B(u,y+r,face,w,.043,.048,ash)
     for(let p=0;p<=4;p++){
       const x=a+w*p/4
       B(x,y+.457,face,.044,1.041,.045,rail)
       B(x,y,.512,.082,.094,.968,iron)
       if(near){
          R(x,y-.532,.114,x,y-.072,.857,.026,rail,5)
          if(p===0||p===4)B(x,y+.963,.551,.068,.045,.846,rail)
       }
     }
     if(near)for(let p=1;p<40;p++)if(p%10!==0)
       B(a+w*p/40,y+.548,face,.021,.822,.028,rail)
     if(near)for(let p=0;p<7;p++)B(u,y-.001,.329+.089*p,w-.156,.039,.044,iron)
     if(j){
       const rise=y-decks[j-1],low=decks[j-1]
       for(const r of [.201,.872])R(9.239,low+.017,r,5.591,y+.023,r,.031,ash,6)
       if(near){
          const steps=Math.round(rise/.242)
          for(let n=1;n<steps;n++){const t=n/steps;B(9.239-3.648*t,low+t*rise,.531,.223,.043,.674,rail)}
          R(9.239,low+.862,.884,5.591,y+.867,.884,.017,ash,5)
          for(let n=0;n<5;n++)R(9.239-.912*n,low+rise*n*.25,.88,9.239-.912*n,low+rise*n*.25+.861,.88,.018,rail,5)
       }
     }
   }
   if(near){
     for(let x of [9.291,9.929])R(x,3.97,1.057,x,12.388,1.057,.041,ash,7)
     for(let i=0;i<25;i++)B(9.61,4.123+i*.323,1.063,.631,.034,.056,rail)
   }
 }
 chain(k,base,courses,...levels.map((_,i)=>()=>face(false,i)),...levels.map((_,i)=>()=>face(true,i)),escape)
}

// One small sign sheet and one patch of mosaic shared between LODs.
// All merchandise is geometry, lit and occluded with the room.
function atelier(k){
 const {T}=k
 if(k.shared.wbCoach)return k.shared.wbCoach
 const c={}
 const mat=(color,light,rough=.716,metal=.024)=>new T.MeshStandardMaterial({
   color,emissive:light,roughness:rough,metalness:metal
 })
 c.wall=mat(0xd3c7b8,0x786855)
 c.ceil=mat(0xe5ded4,0xa29080)
 c.plaster=mat(0xd8cebf,0x413931)
 c.copper=mat(0xc08a4e,0x503627,.31,.542)
 c.steel=mat(0xb1a99d,0x383128,.33,.57)
 c.trim=mat(0x574032,0x1e1310,.529)
 c.glow=mat(0xfff9db,0xffe5ab,.55)
 c.glow.toneMapped=false
 c.floor=mat(0x3b3330,0x171311,.443)
 c.ceramic=mat(0x302626,0x1f1a13,.388)
 c.light=mat(0xe9dbca,0x936d49)
 c.brass=mat(0x866235,0x5f3e1b,.32,.47)
 c.letters=k.tex(512,128,g=>{
   g.textBaseline='middle';g.textAlign='center';g.fillStyle='#1f1a14'
   g.font='bold 113px Georgia'
   for(let i=0;i<5;i++)g.fillText('COACH'[i],55+i*101,69,98)
 })
 c.sign=new T.MeshStandardMaterial({map:c.letters,alphaTest:.4,roughness:.41,metalness:.29})
 c.number=k.tex(192,96,g=>{
   g.fillStyle='#b8b0a0';g.fillRect(0,0,192,96)
   g.textAlign='center';g.textBaseline='middle';g.font='54px Georgia';g.fillStyle='#34312b'
   g.fillText('143',96,47)
 })
 c.plaque=new T.MeshStandardMaterial({map:c.number})
 const tile=k.tex(256,256,g=>{
   g.fillStyle='#28231f';g.fillRect(0,0,256,256)
   const r=k.rng(16597)
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const x=i*32,y=j*32
      g.fillStyle=['#ebdfcf','#e5dac7','#e9dfd0','#ded2c3'][floor(r()*4)]
      g.beginPath();g.moveTo(x+5,y+.8);g.lineTo(x+27,y+.8);g.lineTo(x+31.2,y+5);g.lineTo(x+31.2,y+27)
      g.lineTo(x+27,y+31.2);g.lineTo(x+5,y+31.2);g.lineTo(x+.8,y+27);g.lineTo(x+.8,y+5);g.closePath();g.fill()
   }
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(1.518,1.518)
 c.tile=new T.MeshStandardMaterial({map:tile,emissiveMap:tile,emissive:0x695a4d,roughness:.431})
 c.dark=new T.MeshStandardMaterial({color:0x211e1a,metalness:.368,roughness:.474})
 c.satin=new T.MeshStandardMaterial({color:0x716359,emissive:0x433423,roughness:.426})
 for(let key in c)if(c[key]?.isMaterial)c[key].name='143 Prince · '+key
 return k.shared.wbCoach=c
}
function coachStreet(k,lod,c){
 const {box:B,rod:R,group:G,plane:P}=k,near=!lod
 const white=k.finish('white'),ashlar=k.finish('ashlar'),slate=k.finish('slate'),brick=k.finish('buffbrick')
 const pane=near?k.finish('shopglass'):k.finish('smoke')
 const sill=0xa39680,iron=0xa49e8c
 function pilaster(x,w,corner=false){
    const z=corner?-.429:-.36,d=corner?.962:.774
    B(x,2.103,z,w,5.127,d,ashlar)
    B(x,.046,z,w+.182,.673,d+.176,stone)
    B(x,4.508,z,w+.16,.334,d+.181,white)
    if(!near)return
    for(const [y,h,l] of [[.399,.081,.209],[.534,.125,.111],[1.778,.058,.089],[1.859,.058,.15],
     [2.134,.026,.041],[3.361,.038,.037],[4.24,.082,.085],[4.316,.042,.199],[4.714,.062,.236]]){
      B(x,y,z,w+l,h,d+l,h<.051?dust:sand)
    }
 }
 function glass(x,w,z,h=3.503,b=.112,top=4.712){
    P(x,b+h*.5,z,w,h,pane)
    B(x,top-(top-b-h)*.5,z-.014,w+.018,top-b-h,.258,ashlar)
    B(x,b-.112,z-.039,w+.038,.226,.439,sill)
    if(!near)return
    for(let s of S)B(x+s*(w-.031)*.5,b+h*.5,z+.043,.052,h,.082,iron)
    for(let y of [b+.029,b+h-.039])B(x,y,z+.044,w,.073,.087,iron)
 }
 function front(){
    pilaster(.446,.859,true)
    pilaster(2.688,.701)
    pilaster(6.508,.951)
    pilaster(10.014,.842)
    pilaster(13.274,1.238)
    glass(1.585,1.544,-.523)
    glass(8.276,2.643,-.498,3.362,.253)
    B(entrance,4.194,-.327,3.039,1.022,.454,ashlar)
    B(entrance,3.674,-.416,2.996,.115,.287,iron)
    P(entrance,4.147,-.082,2.326,.54,c.sign)
    for(let s of S){
       const x=entrance+s*1.309
       B(x,1.873,-.683,.416,3.619,.154,c.steel)
       B(x,1.827,-.593,.267,3.454,.039,0x655f53)
       if(near){
         const u=entrance+s*.998
         B(u,1.853,-1.132,.073,3.569,1.012,iron)
         B(u,1.816,-.622,.062,3.492,.028,cream)
         P(u-s*.043,1.792,-1.173,.984,3.421,pane,s*H)
         R(u-s*.075,.927,-1.405,u-s*.075,1.742,-1.405,.031,c.steel)
       }
    }
    B(entrance,3.209,-.722,2.219,.841,.16,0x554f46)
    if(near){
       B(entrance,3.192,-.612,2.178,.668,.046,0x89816f)
       B(entrance,.011,-.824,2.217,.053,1.496,c.steel)
    }else P(entrance,1.38,-.668,2.108,2.764,pane)
    // Narrow co-op door and glass transom at eastern end.
    B(11.529,2.256,-.671,2.224,4.814,.298,ashlar)
    B(11.527,1.876,-.437,1.994,3.789,.223,slate)
    if(near){
       for(let s of S){
          const x=11.527+s*.472
          B(x,1.275,-.279,.881,2.486,.08,ink)
          P(x,1.427,-.225,.755,1.827,k.finish('glass'))
          R(x-s*.263,.899,-.167,x-s*.263,1.482,-.167,.02,c.steel,7)
          B(x,2.878,-.284,.863,.474,.084,nickel)
       }
       P(11.527,3.454,-.298,1.769,.415,k.finish('smoke'))
       P(11.527,2.879,-.208,.659,.343,c.plaque)
       B(10.304,1.435,.086,.215,.411,.084,ink)
       for(let p=0;p<5;p++)B(10.302,1.539-p*.06,.14,.124,.026,.021,silver)
       // The hanging blade is visible from Prince and West Broadway.
       G(.192,3.618,.283,-.704,()=>{
         B(0,0,0,.788,.553,.107,black)
         B(0,.029,.064,.733,.193,.034,0xc7bdac)
         P(0,.032,.089,.678,.154,c.sign)
       })
    }
 }
 function west(){
    G(0,0,0,-H,()=>{
       glass(-2.162,2.677,-.474,3.473,.16)
       pilaster(-3.907,.815)
       const sill=.911,base=-.524
       const panel=(d,w,y,h)=>{
          B(-d,y,y===2.412?-.357:-.365,w,h,.413,ashlar)
          B(-d,y,y===2.412?-.612:-.624,w-.003,h-.004,.127,brick)
       }
       panel(12.467,16.401,.188,1.469)
       panel(12.467,16.401,4.329,.875)
       let last=4.28
       for(let d of [5.651,8.119,10.456,12.777,15.184,17.492,19.403]){
          const x=-d,left=d-.521
          panel((last+left)*.5,left-last,2.412,3.019)
          last=d+.521
          P(x,2.408,-.137,1.051,3.042,pane)
          if(near)P(x,2.408,-.158,1.051,3.039,pane,PI)
          B(x,2.398,-.117,1.055,.063,.13,0x555043)
          B(x,3.974,-.081,1.377,.186,.246,stone)
          B(x,sill,-.067,1.405,.093,.294,sand)
          if(!near)continue
          B(x,2.394,-.029,1.037,.061,.044,ash)
          for(let s of S)B(x+s*.543,2.407,-.038,.062,3.04,.112,ash)
       }
       panel((last+20.658)*.5,20.658-last,2.412,3.013)
       for(let y of [.096,.265,4.346])B(-12.428,y,base+.377,16.39,.099,.25,sand)
    })
 }
 function distant(){
    B(7.04,2.161,-10.48,13.79,5.44,20.416,ashlar)
    P(4.809,1.828,-.232,8.816,3.58,k.finish('smoke'))
    P(.069,1.836,-1.924,3.341,3.52,k.finish('smoke'),-H)
 }
 if(lod===2)distant()
 else chain(k,front,west)
}

// Soft pools of light, contact from the iron columns and shoe cases,
// and a narrow joint between the dark floor slabs. UVs cover the shop
// as a whole so the same seam continues on both sides of the stair.
function coachFloor(k,c){
 const {T}=k
 if(!c.pavement){
   const img=k.tex(512,768,(g,w,h)=>{
     const rand=k.rng(218744)
     g.save()
     g.scale(w/14,h/20.5)
     function pool(x,d,a,b,tone){
       g.save();g.translate(x,d);g.scale(a,b)
       const rad=g.createRadialGradient(0,0,.015,0,0,1)
       rad.addColorStop(0,tone);rad.addColorStop(1,'rgba(22,16,12,0)')
       g.fillStyle=rad;g.fillRect(-1,-1,2,2);g.restore()
     }
     g.fillStyle='#241f1b';g.fillRect(0,0,14,20.5)
     for(let i=0;i<11;i++)for(let j=0;j<16;j++){
       const t=64+floor(rand()*6)
       g.fillStyle='rgb('+t+','+(t-4)+','+(t-8)+')'
       g.fillRect(i*1.394+.011,j*1.374+.01,1.38,1.361)
     }
     for(let u=0;u<118;u++)pool(14*rand(),20.5*rand(),1.13,.909,rand()<.5?'rgba(220,191,185,.097)':'rgba(30,29,32,.16)')
     for(let x of [3.316,7.562,10.981])for(let d=2;d<20.3;d+=1.539)
        pool(x,d,2.13,1.742,'rgba(251,211,168,.195)')
     for(let d of [2.457,5.63,8.18,10.44,12.86,15.21,17.42,19.46])
       pool(1.586,d,3.07,.841,'rgba(204,214,220,.244)')
     for(let [x,d,a,b] of [...upperPlinths,[1.265,2.414,.584,1.483],[8.149,1.087,2.41,.791]]){
       pool(x+.137,d+.157,a*.97,b*1.046,'rgba(19,13,7,.71)')
       pool(x,d,a*.733,b*.711,'rgba(9,7,6,.72)')
     }
     for(let d of columns)pool(6.419,d,.991,.998,'rgba(11,7,5,.89)')
     for(let i=0;i<14;i++)pool(11.774,.94+1.473*i,.757,1.867,'rgba(47,23,9,.74)')
     for(let x=0;x<14;x+=1.296)pool(x,1.136,1.951,2.797,'rgba(205,193,172,.18)')
     g.restore()
     for(let i=0;i<1781;i++){
        g.fillStyle=rand()<.52?'rgba(255,239,224,.043)':'rgba(25,19,14,.137)'
        g.fillRect(rand()*w,rand()*h,rand()*1.71+.35,1)
     }
   })
   c.pavement=new T.MeshStandardMaterial({map:img,emissive:0x77706a,emissiveMap:img,roughness:.464,metalness:.05})
   c.pavement.name='143 Prince · basalt slabs'
   c.floorQuads=new Map()
 }
 return (x,X,d,D)=>{
   const key=x+'|'+d+'|'+D
   let g=c.floorQuads.get(key)
   if(!g){
      g=new T.PlaneGeometry(1,1)
      const uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(x+(X-x)*uv.getX(i))/14,1-(d+(D-d)*uv.getY(i))/20.5)
      c.floorQuads.set(key,g)
   }
   k.add(g,c.pavement,new T.Matrix4().makeRotationX(-H).scale(new T.Vector3(X-x,D-d,1)).setPosition((x+X)*.5,ground,-(d+D)*.5))
 }
}
function upholstery(k,c){
 if(c.shadow)return
 const {T}=k
 const img=k.tex(64,64,g=>{
    const r=g.createRadialGradient(32,32,6,32,32,31.2)
    r.addColorStop(0,'rgba(25,17,9,.79)')
    r.addColorStop(.7,'rgba(34,25,21,.263)')
    r.addColorStop(1,'rgba(21,17,11,0)')
    g.fillStyle=r;g.fillRect(0,0,64,64)
 })
 c.shadow=new T.MeshBasicMaterial({map:img,transparent:true,depthWrite:false,toneMapped:false})
 c.shadow.name='143 Prince · contact shadow'
 c.shadow.userData.noShadow=true
}

// A single ground slab with an actual open stair well. Room geometry,
// navigation and clearances derive the flight from the same step count.
function coachInterior(k,c){
 const {box:B,plane:P,rod:R,group:G}=k
 const brick=k.finish('buffbrick'),gray=k.finish('slate'),e=k.eco
 const a=.817,b=2.605,p=.248,t=ground-p*.5
 function deck(){
   const finish=coachFloor(k,c)
   const panel=(x,X,z,Z)=>{
     B((x+X)*.5,t-.009,-(z+Z)*.5,X-x,p-.018,Z-z,c.floor)
     finish(x,X,z,Z)
   }
   panel(.125,a,.101,20.474)
   panel(b,13.857,.13,20.474)
   panel(a,b,.139,start)
   panel(a,b,end,20.474)
   // Thin reveal at the lip and black welded edge on the stair side.
   B((a+b)*.5,ground-.134,-start+.011,b-a-.021,.254,.048,0x25201c)
   for(let r=0;r<count;r++){
     const y=ground-step*(r+1),z=-start-(r+.5)*run
     B((a+b)*.5,y-.094,z,b-a,.188,run+.0004,c.floor)
     B((a+b)*.5,y-.008,z+run*.5+.012,b-a-.006,.024,.038,c.steel)
   }
   for(let x of [a+.052,b-.054]){
     const side=x<1?-1:1
     B(x,ground-1.663,-(start+end)*.5,.117,3.037,end-start+.299,x<1?brick:c.wall)
     B(x,ground+.039,-(start+end)*.5,.152,.103,end-start,c.dark)
     R(x,.972,-start,x,basement+.965,-end,.045,c.dark,8)
     R(x,.734,-start,x,basement+.728,-end,.019,c.steel,6)
     for(let n=0;n<=3;n++){
       const y=ground-n*step*6,z=-start-run*n*6
       R(x-side*.03,y-.094,z,x-side*.03,y+.931,z,.022,c.dark,6)
     }
   }
   B((a+b)*.5,ground-.079,-end-.023,b-a,.216,.064,c.dark)
   const guard=(x,z,X,Z,n)=>{
     R(x,1.057,z,X,1.057,Z,.026,c.dark)
     R(x,.893,z,X,.893,Z,.019,c.dark,6)
     R(x,.16,z,X,.16,Z,.018,c.dark,6)
     for(let j=0;j<=n;j++){
       const s=j/n,v=x+(X-x)*s,w=z+(Z-z)*s
       R(v,.076,w,v,1.025,w,j%5===0?.019:.009,c.dark,5)
     }
   }
   guard(b+.058,-start+.032,b+.058,-end-.072,31)
   guard(a+.065,-end-.071,b+.037,-end-.071,11)
   B(.752,.667,-(start+end)*.5,.139,1.343,5.365,brick)
   B(.746,4.082,-(start+end)*.5,.083,.912,5.351,brick)
   B(12.463,2.225,-10.724,.381,5.234,19.811,brick)
   B(6.989,2.205,-20.493,13.94,5.362,.447,brick)
   B(13.331,2.031,-10.74,1.218,5.458,19.502,ash)
   B(5.03,4.724,-10.457,10.21,.313,20.23,c.ceil)
   B(11.291,4.544,-10.418,2.524,.646,20.129,c.ceil)
   B(10.281,4.218,-10.425,.061,.112,19.511,ink)
   B(10.404,4.218,-10.425,.039,.101,19.49,ink)
   B(8.29,2.239,-20.206,8.356,4.604,.18,c.wall)
   B(12.064,3.643,-9.41,.449,1.51,17.58,c.wall)
   B(12.067,1.432,-9.523,.397,3.134,17.91,c.trim)
   B(11.291,1.969,-1.064,2.01,4.548,.274,c.wall)
   B(9.926,2.205,-2.153,.295,4.427,3.346,c.wall)
   for(let x of [3.328,7.488]){
     B(x,4.51,-10.562,.114,.117,18.432,c.steel)
     for(let j=0;j<11;j++){
       let z=-1.926-1.708*j
       R(x,4.519,z,x,4.361,z,.071,c.steel,7)
       R(x,4.354,z,x,4.336,z,.057,c.glow,9)
     }
   }
   for(let j=1;j<8;j++)R(5.362,4.556,-2.424*j,5.362,4.531,-2.424*j,.064,c.glow,9)
   for(let x of [6.421])for(let q of columns){
     R(x,ground,-q,x,4.618,-q,.166,c.dark,12)
     for(let [y,Y,r] of [[.037,.131,.245],[.131,.184,.209],[.184,.573,.177],[.579,.613,.208],
      [3.589,3.637,.193],[4.099,4.186,.191],[4.187,4.298,.261],[4.298,4.566,.312]])
       R(x,y,-q,x,Y,-q,r,c.dark,11)
     if(!e)for(let j=0;j<12;j++){
       const v=x+.163*cos(j*PI/6),w=-q+.163*sin(j*PI/6)
       R(v,.61,w,v,4.117,w,.011,0x302e2b,5)
     }
   }
   // Black steel bracing doubles as shelving on the east wall.
   for(let [x,d] of [[11.785,4.619],[11.823,14.92]]){
      B(x,2.115,-d,.173,5.612,.257,c.dark,0,.741)
      B(x-.091,2.127,-d,.078,5.687,.323,c.dark,0,.741)
   }
 }
 function lower(){
   B(6.258,basement-.099,-11.098,11.587,.198,17.622,c.floor)
   B(.495,basement+1.457,-11.119,.348,3.221,17.319,brick)
   B(11.95,basement+1.503,-11.259,.37,3.307,17.354,c.wall)
   B(6.322,basement+1.467,-19.732,11.269,3.28,.321,brick)
   B(6.145,basement+1.529,-2.47,11.261,3.387,.326,brick)
   B(6.009,basement+1.491,-2.698,10.96,3.076,.167,c.wall)
   B(11.47,basement+1.497,-10.052,.601,3.134,13.672,c.wall)
   B(6.347,-.283,-14.958,11.238,.151,8.774,c.ceil)
   B(7.106,-.297,-6.632,8.643,.14,7.869,c.ceil)
   B(1.729,-.319,-4.01,2.026,.147,2.583,c.ceil)
   B(6.538,basement+.004,-10.764,8.16,.009,13.849,c.ceramic)
   P(6.55,basement+.016,-10.769,7.81,13.523,c.tile,0,-H)
   B(9.349,basement+2.718,-11.221,2.217,.309,16.953,c.wall)
   for(let n=0;n<12;n++){
      const x=4.313+n%3*2.55,z=-5.537-floor(n/3)*3.58
      B(x,-.439,z,.22,.161,.212,ink)
      B(x,-.528,z,.163,.026,.164,c.glow)
   }
   for(let d of columns){
      B(6.421,basement+1.45,-d,.396,3.052,.396,d<16?c.wall:brick)
   }
   for(let d of [12.617,15.508,18.643]){
      B(1.009,basement+1.457,-d,.806,3.196,.344,brick)
      B(.784,basement+1.938,-d+1.397,.206,1.726,1.63,c.satin)
      B(.907,basement+1.927,-d+1.397,.046,1.647,1.541,c.wall)
      B(.95,basement+1.939,-d+1.397,.063,.096,1.36,c.copper)
      P(.958,basement+2.298,-d+1.397,1.012,.27,c.sign,H)
   }
 }
 upholstery(k,c)
 const stock=coachStock(k,c)
 chain(k,deck,lower,stock.showcase,stock.walls,stock.floor,stock.totes,stock.shoes,stock.outerwear)
}

// Cubic profiles for structured totes, rounded satchels, coats and
// ankle boots. Different cross-sections at the shoulder and bottom
// keep the silhouette when viewed through the glass at a grazing angle.
function atelierProfiles(T,eco){
 function shell(row,power=.537,n=eco?8:12){
   const P=[],I=[],V=[]
   const curve=t=>Math.sign(t)*Math.pow(abs(t),power)
   for(let i=0;i<row.length;i++){
     const [y,x,z,d=0,l=0]=row[i]
     for(let j=0;j<n;j++){
       const a=j*PI*2/n
       P.push(curve(cos(a))*x+l,y,d+curve(sin(a))*z)
       V.push(j/n,i/(row.length-1))
       if(!i)continue
       const p=(i-1)*n+j,q=(i-1)*n+(j+1)%n
       I.push(p,p+n,q,q,p+n,q+n)
     }
   }
   const a=(row.length-1)*n
   for(let p=1;p<n-1;p++)I.push(0,p,p+1,a,a+p+1,a+p)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(V,2))
   g.setIndex(I);g.computeVertexNormals()
   return g
 }
 return {
   tote:shell([[.003,.168,.068],[.024,.187,.083],[.256,.209,.073],[.276,.191,.048],[.281,.173,.024]]),
   pouch:shell([[.002,.186,.066],[.044,.202,.089],[.224,.189,.08],[.263,.151,.056],[.278,.097,.027]],.615),
   strap:new T.TorusGeometry(.099,.009,4,eco?6:11,PI),
   jacket:shell([[0,.206,.108],[.041,.216,.119],[.356,.177,.087],[.562,.222,.115],[.623,.247,.099],[.686,.074,.061]],.68),
   sleeve:shell([[.007,.049,.066],[.087,.059,.084],[.278,.067,.087,.019],[.535,.074,.089],[.593,.071,.072]],.883,8),
   ankle:shell([[.008,.061,.151],[.044,.066,.16],[.081,.063,.151],[.117,.064,.084,-.044],[.211,.052,.058,-.067],[.254,.06,.061,-.067]],.71,8),
   sole:shell([[0,.063,.144],[.022,.068,.164],[.041,.066,.16]],.673,8),
   terrazzo:shell([[0,.466,.431],[.047,.491,.485],[.973,.488,.48],[1,.47,.46]],.911,eco?10:18)
 }
}
function coachStock(k,c){
 const {T,box:B,rod:R,plane:P,group:G}=k,e=k.eco
 const g=c.profiles??=atelierProfiles(T,e)
 const M=new T.Matrix4(),v=new T.Vector3(),base=ground
 const colors=[0xd14031,0x593926,0x382329,0xe2a247,0xf3ddaf,0x364957,0x226047,
   0xdb7962,0x232028,0x922636,0x7b4f64,0x819a9b,0xb97934]
 const tone=(j)=>colors[(j*7+11)%colors.length]
 const geo=(q,m,x,y,z,w,h,d,rz=0)=>k.add(q,m,M.makeRotationZ(rz).scale(v.set(w,h,d)).setPosition(x,y,z))
 const samples=[],shoes=[],coats=[]
 const goods=(x,y,z,a,id,u=1,form=0,wall=false)=>samples.push([x,y,z,a,id,u,form,wall])
 const shoe=(x,y,z,a,id,u=1)=>shoes.push([x,y,z,a,id,u])
 const coat=(x,y,z,a,id,u=1)=>coats.push([x,y,z,a,id,u])
 function displayBag(x,y,z,a,id,u,form,wall){
   const w=(id%4===1?.851:1.057)*u,h=(form?.784:1)*u,dy=.265*h
   const col=tone(id),edge=id%3===0?0xbd8e4c:0x3a231b
   G(x,y,z,a,()=>{
     if(!e||!wall)P(.018,-.001,.023,.682*u,.412*u,c.shadow,0,-H)
     geo(form?g.pouch:g.tote,col,0,0,0,w,h,u)
     const scale=form?.961:1.225
     for(const side of S){
       if((e||wall)&&side<0)continue
       const high=dy+.05*h,off=side*.052*u
       geo(g.strap,edge,0,high,off,w,scale*h,u)
       for(const sign of S){
         const x=sign*.097*w
         B(x,dy+.011*u,off,.017*w,.101*h,.015*u,edge)
         if(!e&&!wall)B(x,dy-.007*h,off+side*.011,.031*w,.025*h,.022*u,c.copper)
       }
     }
     B(0,.194*h,.079*u,.069*w,.029*h,.013*u,c.copper)
     if(!e){
       B(.136*w,.214*h,.085*u,.039*w,.076*h,.014*u,edge,0,0,.232)
       B(.133*w,.231*h,.093*u,.015*w,.016*h,.007*u,c.copper)
       if(id%3!==1){
         B(0,.092*h,.084*u,.252*w,.017*h,.008*u,edge)
         B(.072*w,.074*h,.093*u,.009*w,.042*h,.006*u,c.copper,0,0,-.32)
       }
     }
   })
 }
 function displayShoe(x,y,z,a,id,u){
   const col=tone(id),leg=u*(id%5===0?1.49:id%3===0?.707:1)
   G(x,y,z,a,()=>{
      if(!e)P(0,-.001,.013,.308*u,.473*u,c.shadow,0,-H)
      geo(g.ankle,col,0,.008,0,u,leg,u)
      geo(g.sole,id%2?0xc59769:0x302328,0,0,0,u,.83*u,u)
      if(!e){
         const trim=id%3?black:0xe1ccb3
         for(let i=0;i<3;i++)B(0,(.11+i*.026)*leg,(.069-i*.016)*u,.069*u,.006,.008*u,trim,0,0,.107)
         B(.05*u,.185*leg,-.043*u,.013,.019,.045,c.copper)
         if(id%3===1)B(0,.229*leg,-.067*u,.131*u,.031*u,.115*u,id%2?cream:brass)
      }
      R(0,.257*leg,-.066*u,0,.264*leg,-.066*u,.044*u,black,7)
   })
 }
 function displayCoat(x,y,z,a,id,u){
   const col=tone(id),fur=id%2===0?0xe5caaa:0x292327
   G(x,y,z,a,()=>{
      geo(g.jacket,col,0,0,0,u,u,u)
      for(const s of S){
        geo(g.sleeve,col,.279*s*u,.041*u,0,u,u,u,s*.143)
        R(s*.056*u,.678*u,0,s*.098*u,.55*u,.096,.047*u,fur,7)
        R(0,.703*u,0,s*.23*u,.625*u,0,.012,0xb78f71,5)
        B(s*.053*u,.511*u,.097*u,.079*u,.038,.031,fur,0,0,s*.181)
        if(!e){
          B(s*.277*u,.083*u,.012*u,.118*u,.034,.134*u,fur,0,0,s*.092)
          B(s*.116*u,.236*u,.103*u,.128*u,.032,.019,u>1?fur:ink,0,0,s*.304)
        }
      }
      B(0,.334*u,.113*u,.012,.61*u,.014,c.copper)
      R(0,.674*u,0,0,.786*u,0,.013,c.steel,5)
      if(id%3===0)B(0,.042*u,.018,.412*u,.04*u,.218*u,fur)
   })
 }
 function oval(x,y,z,w,h,d,col){geo(g.terrazzo,col,x,y,z,w,h,d)}

 function showcase(){
   // Three changing window displays. Face the actual shop fronts.
   for(const [x,d,angle,i] of [[1.548,1.054,0,0],[8.178,1.131,0,1],[1.136,2.536,-H,2]]){
      const w=i===1?2.395:i===2?1.459:1.109
      G(x,base,-d,angle,()=>{
        B(0,.15,0,w,.272,.661,c.trim)
        B(0,.317,0,w+.027,.065,.682,c.plaster)
        const n=i===1?3:2
        for(let j=0;j<n;j++){
           const u=(j-(n-1)*.5)*w*.41
           const y=j===1?1.148:.696
           B(u,.35+y*.5,0,.396,y,.391,j===1?c.brass:c.satin)
           B(u,.359+y,0,.438,.04,.483,c.wall)
           R(u,4.452,0,u,4.249,0,.078,c.steel)
        }
      })
      for(let j=0;j<(i===1?3:2);j++){
         const u=(j-(i===1?1:.5))*w*.41
         goods(x+u*cos(angle),base+(j===1?1.534:1.086),-d-u*sin(angle),angle+.221-.08*j,i*3+j,1.056,j===1?0:1)
      }
      if(i!==2){
         B(x,1.797,-d-.436,w+.028,3.51,.089,c.light)
         B(x,3.123,-d-.376,w-.098,.044,.072,c.brass)
      }
   }
   B(1.089,.166,-3.644,.663,.261,.676,c.dark)
   oval(1.092,.278,-3.644,.64,.095,.631,c.trim)
   goods(1.115,.385,-3.663,.866,12,.966)
   P(4.583,base+.006,-2.469,2.172,1.357,c.dark,0,-H)
 }
 function cabinet(x,y,z,w,angle,mode,id){
   const h=mode?2.32:2.64
   G(x,y,z,angle,()=>{
      B(0,1.296,-.04,w,2.607,.071,c.trim)
      B(0,1.31,.015,w-.194,2.284,.047,c.light)
      B(0,.176,.239,w,.287,.463,c.trim)
      B(0,h+.064,.214,w,.133,.546,c.trim)
      for(const s of S){
         B(s*(w-.085)/2,1.346,.181,.111,2.515,.472,c.trim)
         B(s*(w-.091)/2,1.351,.434,.03,2.464,.034,c.copper)
      }
      for(let j=0;j<3;j++){
         const v=.353+j*(mode?.624:.728)
         B(0,v,.224,w-.082,.046,.469,j===0?c.copper:c.dark)
         B(0,v-.031,.384,w-.144,.025,.034,c.glow)
         if(!e)B(0,v+.021,.466,w-.091,.013,.019,c.copper)
      }
      B(0,h-.042,.361,w-.203,.038,.055,c.glow)
   })
   for(let j=0;j<3;j++){
     const n=e?2:mode===2?4:3
     for(let i=0;i<n;i++){
       if((j*7+id+i)%12===0)continue
       const t=id*7+j*5+i
       const u=w*.683*(i-(n-1)*.5)/(n-1)+.018*sin(t*.89)
       const X=x+u*cos(angle)+.253*sin(angle),Z=z-u*sin(angle)+.253*cos(angle)
       const Y=y+.382+j*(mode?.624:.728)
       if(mode===2)shoe(X,Y,Z,angle+1.089+(i%2?.179:-.088),t,1.13)
       else goods(X,Y,Z,angle+.308*cos(t),t,1.028+.093*sin(2.916*t),(i+j+id)&1,true)
     }
   }
 }
 function walls(){
   for(const [j,d] of [3.951,7.004,10.053,13.101,16.147].entries())
      cabinet(11.778,base,-d,2.976,-H,j===1?2:0,j+1)
   for(const [i,d] of [5.389,8.706,12.038,15.352].entries())
      cabinet(11.178,basement,-d,3.233,-H,i>1?1:2,i+8)
   cabinet(3.054,base,-19.951,3.216,0,2,14)
   cabinet(4.158,basement,-19.517,3.151,0,1,15)
   cabinet(8.521,basement,-19.538,3.074,0,1,16)
   // Cash wrap with a lit return, terminal and shelving behind it.
   const x=8.908,z=-18.839
   B(x,.508,z,2.551,.941,.716,c.trim)
   B(x,1.014,z,2.629,.106,.831,c.steel)
   B(x,.934,z+.386,2.495,.022,.052,c.glow)
   B(x+.245,1.138,z,.089,.152,.109,c.steel)
   B(x+.245,1.327,z+.007,.446,.263,.044,c.dark,0,.212)
   B(x+.245,1.333,z+.03,.408,.229,.037,0x333840,0,.212)
   for(let t=0;t<4;t++)B(x+.749,1.102+t*.052,z+.142,.341,.043,.301,t%2===0?cream:ash)
   B(x-1.011,1.216,z,.306,.316,.153,c.satin)
   for(const u of [-1.07,-.942])R(x+u,1.374,z,x+u,1.465,z,.012,black,5)
   B(x-1.006,1.461,z,.146,.02,.019,black)
   P(8.843,2.686,-20.087,2.246,.587,c.sign)
 }
 function stand(x,d,w,l,j){
   const along=l>w,W=along?l:w
   const baseY=base+.192,angle=along?H:0
   G(x,base,-d,angle,()=>{
     B(0,.072,0,W-.053,.143,.665,c.dark)
     B(0,.163,0,W-.035,.061,.68,c.trim)
     for(let s of S)B(s*(W-.127)/2,1.115,0,.045,1.93,.053,c.dark)
     B(0,2.055,0,W-.066,.047,.061,c.dark)
   })
   const n=e?3:6
   for(let i=0;i<n;i++){
     const u=(i-(n-1)*.5)*(W-.58)/(n-1)
     const theta=angle-.871+.113*cos(i)+(j%2&&i%3===0?PI:0)
     const X=x+u*cos(angle),Z=-d-u*sin(angle)
     coat(X,2.089-.786*1.354,Z,theta,i+j*19,1.354)
   }
   shoe(x+.193,baseY+.007,-d,angle,7)
 }
 function floorGoods(){
   for(const [i,[x,d,w,l]] of upperPlinths.entries()){
      if(i===7)continue
      if(i===1||i===4||i===6){stand(x,d,w,l,i);continue}
      const z=-d
      const top=(i===0?1.056:.831)+base
      if(i===0){
         oval(x-.167,base,z-.093,.976,.923,.803,c.dark)
         oval(x+.382,base,z+.35,.536,.421,.566,c.ceramic)
         oval(x+.294,base,z-.373,.581,1.287,.613,c.satin)
         goods(x-.242,base+.929,z-.024,.094,3,1.058)
         goods(x+.317,base+1.293,z-.309,-.267,8,.893,1)
         goods(x+.399,base+.426,z+.336,.126,11,.738,1)
      }else{
         B(x,(top-.081+base)*.5,z,w-.21,top-.105-base,l-.196,i===3?c.copper:c.ceramic)
         B(x,top-.048,z,w,.096,l,i===2?c.trim:c.steel)
         B(x-.179,top+.12,z-.119,w*.54,.243,l*.49,c.wall)
         goods(x-.269,top+.247,z-.192,.142,i+1,1.026)
         goods(x-.304,top+.006,z+l*.341,.336,i+3,.892,1)
         shoe(x+.468,top+.008,z+.217,-.698,i)
         shoe(x+.574,top+.008,z-.063,-.726,i+2)
      }
   }
   for(const [i,[x,d,w,l]] of lowerPlinths.entries()){
     const left=i%2===0,z=-d
     const h=left?.824:1.054
     oval(x,basement+.013,z,w,h,l,i%3?c.satin:c.brass)
     P(x+.037,basement+.023,z+.074,w*1.755,l*1.715,c.shadow,0,-H)
     oval(x,basement+h+.014,z,w,.043,l,c.wall)
     oval(x-.183,basement+h+.057,z-.178,.653,.189,.569,c.brass)
     goods(x-.167,basement+h+.252,z-.179,.067,11+i,.991,i&1)
     goods(x-.326,basement+h+.065,z+.237,-.154,19+i,.905,1)
     for(let q=0;q<2;q++)shoe(x+.277+.144*q,basement+h+.064,z+.056,.081,i+13)
   }
 }
 return {showcase,walls,floor:floorGoods,
   totes:()=>{for(const row of samples)displayBag(...row)},
   shoes:()=>{for(const row of shoes)displayShoe(...row)},
   outerwear:()=>{for(const row of coats)displayCoat(...row)}
 }
}

function coach(k,lod){
 const c=atelier(k)
 coachLoft(k,lod)
 coachStreet(k,lod,c)
 if(lod===0)coachInterior(k,c)
}

// Broome Street. One lot in the SoHo pilot contains two different
// buildings. Distance u runs north along West Broadway from Broome.
// The restaurant sits at the north end, behind a recessed terrace.
const broomeA=22.647,broomeW=31.5,broomeD=13.074,broomeAnchor=broomeW*.5
const doorU=24.035,cipY=.034
const dinner=[
 [25.823,.941,0],[27.932,.941,0],[30.067,.941,0],
 [28.11,3.747,1],[28.11,5.489,1],[28.11,7.228,1],[28.11,8.968,1],[28.11,10.702,1],
 [30.493,4.094,2],[30.493,6.037,2],[30.493,7.963,2],[30.493,9.922,2],
 [28.353,12.987,1],[28.353,14.743,1],[28.353,16.484,1],
 [30.497,12.674,2],[30.497,14.677,2],[30.497,16.653,2]
]
const stools=[4.077,4.943,5.811,6.677,7.544,8.405,9.272,10.138]
const tFloor=kind=>kind?.045:cipY
const diners=()=>dinner.flatMap(([u,d,kind],i)=>(kind===2?[-1]:S).map(s=>[
  u+s*(kind===0?.621:kind===1?.653:.597)-broomeAnchor,-d,-s*H,.476+cipY,i,tFloor(kind)
]))
function registerBroome(){
 const [lon,lat]=CityGeo.inverse(-162.2,-broomeAnchor)
 const bin='1007338',label=['Cipriani Downtown','376 West Broadway · SoHo']
 const entry=doorU-broomeAnchor
 let Y
 function blocked(u,d){
   if(u<-.042||u>broomeW+.018||d<-.007)return false
   if(d>(u<25.397?broomeD+.012:19.346))return false
   if(u<23.162||u>31.109||d>17.556)return true
   if(d<2.299)return abs(u-doorU)>.743
   if(d<3.264&&abs(u-doorU)>.82&&d<2.45)return true
   if(d>3.272&&d<11.047&&u<24.918)return true
   if(d>11.017&&d<11.805&&u<26.047||d>=11.805&&u<25.96)return true
   if(d>10.594&&d<12.349&&u>29.015)return true
   for(const z of stools)if(hypot(u-25.244,d-z)<.433)return true
   for(const [x,z,t] of dinner){
     if(!t)continue
     if(abs(d-z)<.585&&abs(u-x)<1.134)return true
   }
   return false
 }
 const p=sites.sohoCipriani={
    lon,lat,north:(CityGeo.theta-H)/CityGeo.radians,w:broomeW,depth:39.21,
    h:15.075,bins:[bin],ignoreBins:[bin],absoluteY:true,nearRange:89,midRange:553,
    label,phased:true,phaseMid:true,entry,diners:diners(),
    bar:[24.075-broomeAnchor,-6.871,H,.045],tables:dinner,
    init(k){
       Y=k.sohoGrade??k.height?.(0,0)??0
       const b={x:-162.2,z:-broomeAnchor,ry:H,w:broomeW,num:376,zone:'soho'}
       k.rooms.push({b,d:1.996,x:entry,w:1.982,label,accept:(u,v)=>abs(u-entry)<.743&&v>-.09&&v<.568})
    },
    block:(u,v)=>blocked(u+broomeAnchor,-v),
    walk(u,v){
       if(u+broomeAnchor>broomeA&&u<broomeAnchor&&v<.019&&v> -18.289)return Y+cipY
    },
    build(k,b,lod=0){
       k.group(-162.2,Y,0,H,()=>{
         const m=broomePalette(k)
         office(k,m,lod)
         alFresco(k,m,lod)
         if(!lod)ciprianiDining(k,m)
       })
    }
 }
 rooms?.set(bin,{...p,name:'sohoCipriani',whole:true,x:-162.2,z:-broomeAnchor,a:H,d:19.346,bin,num:376})
}
function broomePalette(k){
 if(k.shared.broomeCorner)return k.shared.broomeCorner
 const {T}=k,m={}
 const sign=k.tex(1024,512,(g,w,h)=>{
    const font=(word,x,y,style,fill,maxW)=>{
       g.font=style;g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(word,x,y,maxW)
    }
    font('CIPRIANI',287,64,'bold 105px Arial','#281f14',546)
    font('Downtown',777,64,'italic 101px Georgia','#281f14',444)
    font('S E R H A N T.',385,192,'bold 107px Arial','#f5f3ea',734)
    font('372',899,192,'85px Georgia','#ead5af',228)
    // Match the two-panel blue and yellow rooftop board from the
    // leasing photographs with original lettering and linework.
    g.fillStyle='#ffcb18';g.fillRect(1,264,384,240)
    font('GOOD',189,350,'900 66px Arial','#231e15',288)
    font('INSIDE',189,411,'900 66px Arial','#231e15',288)
    g.fillStyle='#137f8a';g.fillRect(386,264,637,240)
    font('IT’S A GOOD DAY TO',712,337,'bold 46px Arial','#f5f1d9',523)
    font('LEARN',689,425,'italic bold 94px Georgia','#fdd532',442)
    for(let j=0;j<3;j++){
       g.strokeStyle=['#dbd975','#f6eddd','#a1bfb8'][j];g.lineWidth=8
       g.beginPath();g.arc(966,467,53+j*19,.14*PI,1.33*PI);g.stroke()
    }
 })
 const letters=[[0,5,1024,115],[0,132,768,121],[777,131,247,122],[3,268,1015,231]]
 m.cards=letters.map(([x,y,w,h])=>{
   const g=new T.PlaneGeometry(),a=g.attributes.uv
   for(let j=0;j<a.count;j++)a.setXY(j,(x+w*a.getX(j))/1024,1-(y+h*(1-a.getY(j)))/512)
   return g
 })
 m.id=new T.MeshStandardMaterial({map:sign,emissiveMap:sign,emissive:0x796b57,alphaTest:.42,roughness:.63})
 const pigment=(color,emissive,roughness=.84,metalness=0)=>new T.MeshStandardMaterial({color,emissive,roughness,metalness})
 m.globe=pigment(0xfff7c4,0xffdc89,.36)
 m.light=pigment(0xf8dfb7,0x98703f,.63)
 m.brass=pigment(0xc39352,0x704622,.296,.549)
 m.wood=pigment(0x814328,0x5a2f1c,.394)
 m.walnut=pigment(0x3a1c15,0x1e120b,.372)
 m.yellow=pigment(0xf4b025,0x905813,.678)
 m.wall=pigment(0xe8d8bb,0x92734c)
 m.linen=pigment(0xf7e5b4,0xf4c55b,.833)
 m.cloth=pigment(0xcd7140,0xa74b1f,.456)
 m.metal=pigment(0xd3d2c2,0x957955,.225,.565)
 m.porcelain=pigment(0xffffff,0x917854,.291)
 m.navy=pigment(0x1047aa,0x13317a,.67)
 m.dark=pigment(0x342f2d,0x160f0b,.523)
 m.office=pigment(0xdeceb7,0x674f38,.782)
 for(let key in m)if(m[key]?.isMaterial)m[key].name='Broome · '+key
 return k.shared.broomeCorner=m
}
function broomeCard(k,m,n,x,y,z,w,h,a=0,r=0){
 const q=new k.T.Matrix4().makeRotationFromEuler(new k.T.Euler(0,a,r,'YXZ'))
 k.add(m.cards[n],m.id,q.scale(new k.T.Vector3(w,h,1)).setPosition(x,y,z))
}

// The leased office is three grouped bays facing West Broadway, two
// facing Broome. Ribbed panels and narrow capitals follow both faces.
function office(k,m,lod){
 const {box:B,rod:R,group:G,plane:P}=k,near=!lod
 const L=broomeA,D=broomeD,tone=0x514945,iron=0x383536,light=0x665d5a,shadow=0x282425
 const sheets=[k.finish('glass'),k.finish('mirror'),k.finish('smoke')]
 function base(){
   B((L+.448)*.5,7.367,-(D+.457)*.5,L-.467,15.404,D-.469,tone)
   B((L+.352)*.5,14.959,-(D+.351)*.5,L-.426,.172,D-.485,k.finish('slate'))
   B(.359,7.312,-.361,.717,15.418,.731,tone)
   B(.343,.193,-.362,.815,1.026,.831,iron)
   B(L*.598,15.741,-8.655,6.041,1.379,3.769,0x797267)
   B(L*.598,16.48,-8.655,6.192,.164,3.893,0x484747)
   for(let i=0;i<3;i++){
      B(5.663+i*2.123,15.534,-9.197,1.849,.771,2.162,dust)
      R(5.663+i*2.123,15.946,-9.197,5.663+i*2.123,16.057,-9.197,.693,shadow,9)
   }
 }
 function elevation(across){
    const w=across?D:L,count=across?2:3
    const span=(w-1.589)/count
    G(0,0,across?-D:0,across?-H:0,()=>{
       const lo=across?.018:.717,hi=across?w-.731:w-.045
       let ledge=0
       const cover=(y,h,z,d,mat)=>B((lo+hi)/2,y,z,hi-lo-(ledge++)*.0048,h,d,mat)
       cover(7.352,15.219,-.437,.416,tone)
       cover(.079,1.236,-.189,.375,shadow)
       cover(4.894,1.761,-.157,.304,light)
       cover(9.865,1.467,-.136,.321,tone)
       cover(14.284,1.496,-.153,.382,tone)
       for(const [y,h,d] of [[.726,.145,.186],[4.071,.105,.225],[5.871,.174,.171],
           [9.059,.236,.309],[10.653,.143,.41],[13.566,.141,.404],[14.918,.18,.463]]){
          cover(y,h,.017,d,iron)
          if(near)cover(y+h*.48,.037,.012,d+.064,0x716963)
       }
       for(let j=0;j<=count;j++){
          const x=.794+j*span
          const width=j===0||j===count?.767:1.157
          B(x,4.519,-.147,width,8.938,.388,tone)
          B(x,11.973,-.103,width,2.562,.344,tone)
          B(x,.361,-.087,width+.024,.764,.582,iron)
          if(!near)continue
          const outboard=j===count&&across||j===0&&!across
          if(outboard)continue
          for(let y of [4.374,12.35]){
             const h=y<5?8.17:1.793
             for(let s of [-1,0,1])B(x+s*.169,y,.074,.102,h,.092,iron)
          }
          for(let y of [8.593,13.037])B(x,y,.085,width-.058,.189,.204,light)
       }
       for(let j=0;j<count;j++){
          const x=.794+(j+.5)*span,sash=(span-1.116)/3
          for(const row of [0,1,2]){
             const low=[.693,6.042,10.832][row],high=[3.981,8.878,13.396][row]
             const h=high-low,y=low+h*.5
             for(let n=-1;n<=1;n++){
                const a=x+n*sash,door=!across&&row===0&&n===0&&j===1
                const pane=sheets[(row+j+n+1)%3===0?1:0]
                if(!lod&&row===0){
                   // Recessed glazing into the short front gallery.
                   B(a,y,-.232,sash-.018,h,.106,0x342d27)
                   P(a,y,-.138,sash-.027,h-.073,pane)
                   for(let s of S)B(a+s*sash*.435,y,-.115,.037,h-.116,.039,iron)
                   if(door){
                     for(let s of S){
                        B(a+s*.055,1.931,-.011,.039,1.081,.06,nickel)
                        B(a+s*sash*.442,2.046,-.076,.044,3.929,.086,tone)
                     }
                     B(a,.385,-.06,sash-.112,.769,.09,iron)
                     B(a,.04,-.009,sash+.04,.104,.474,0x968c84)
                     broomeCard(k,m,2,a,3.449,-.064,.763,.355)
                  }
                }else P(a,y,-.118,sash-.091,h,pane)
                if(!near)continue
                for(let s of S){
                   B(a+s*(sash-.124)*.5,y,-.089,.052,h,.064,iron)
                   B(a+s*(sash-.25)*.5,high-.158,-.022,.163,.184,.196,light)
                }
                B(a,high-.031,-.017,sash-.217,.123,.224,iron)
                B(a,low+.037,-.091,sash-.129,.086,.072,tone)
             }
             if(lod>1)continue
             for(let n of [-1,1]){
               const a=x+n*.5*sash
               B(a,y,-.004,.158,h,.237,tone)
               B(a,high-.166,.048,.367,.247,.223,light)
               B(a,high-.357,.082,.253,.125,.121,iron)
               if(near){
                 B(a,low+.14,.045,.229,.285,.243,tone)
                 B(a,y,.117,.044,h-.78,.037,light)
               }
             }
          }
          B(x,4.94,-.004,span-1.789,.919,.102,iron)
          B(x,4.944,.042,span-1.961,.77,.088,tone)
          if(near)for(let i=0;i<12;i++)B(x+(i-5.5)*(span-1.998)/12,4.947,.098,.029,.688,.034,light)
       }
       if(across||!near)return
       for(let j of [1,2]){
         const x=.794+j*span
         R(x,8.312,.031,x,8.315,.891,.033,shadow)
         B(x,5.626,.432,.037,5.32,.747,m.navy)
         for(let s of S)broomeCard(k,m,1,x+s*.033,5.679,.429,3.964,.555,s*H,H)
       }
       for(let i=0;i<4;i++){
          const x=1.423+i*1.438
          broomeCard(k,m,1,x,3.319,-.09,1.236,.272)
       }
    })
 }
 function board(){
    const x=11.601
    B(x,17.281,-1.522,13.427,3.561,.239,0x444249)
    broomeCard(k,m,3,x,17.31,-1.386,13.372,3.491)
    if(lod>1)return
    for(let i=-3;i<=3;i++){
       const u=x+i*2.148
       B(u,16.971,-1.746,.128,4.176,.152,iron)
       R(u,18.691,-1.738,u,15.037,-4.632,.077,iron,5)
       R(u,15.033,-1.747,u,15.016,-4.632,.09,shadow,5)
    }
    for(let s of [-1,0,1])B(x,17.232+s*1.603,-1.829,13.271,.119,.081,ash)
 }
 chain(k,base,()=>elevation(false),()=>elevation(true),board)
}

function alFresco(k,m,lod){
 const {box:B,plane:P,group:G,rod:R}=k,near=!lod
 const W=broomeW-broomeA,X=broomeA+W*.5
 const smoke=k.finish('smoke'),pane=near?k.finish('shopglass'):smoke
 const stonework=k.finish('limestone'),honey=0xe6d8ab,trim=0x784235
 function upper(){
    // Above the dining room, the two buildings break height.
    B(X,10.754,-6.562,W-.016,4.713,12.864,stonework)
    B(28.37,9.718,-16.116,6.17,5.383,6.304,honey)
    B(23.004,3.023,-6.442,.594,7.339,12.954,stonework)
    B(31.372,3.722,-9.613,.221,9.786,19.213,stonework)
    B(X,5.037,-.223,W-.166,1.671,.449,honey)
    B(X,8.586,-.256,W-.181,.257,.552,trim)
    B(X,12.939,-.084,W-.083,.167,.356,0xc6b488)
    B(X,13.128,-6.581,W-.038,.118,13.052,k.finish('slate'))
    B(28.366,12.452,-16.179,6.202,.138,6.199,0x695957)
    B(29.34,13.773,-11.183,2.23,1.211,2.414,honey)
    B(29.34,14.428,-11.183,2.324,.098,2.496,0x584c47)
    for(let s of S){
       B(X+s*4.092,7.107,-.175,.476,3.285,.425,honey)
       B(X+s*4.02,11.273,-.065,.454,3.181,.199,honey)
    }
    for(let i=0;i<10;i++){
       const x=X+(i-4.5)*.759
       P(x,7.138,-.134,.766,2.783,pane)
       B(x+.349,7.135,-.103,.076,2.874,.147,trim)
       if(near)B(x,7.852,-.037,.692,.076,.098,trim)
    }
    for(let i=-1;i<=1;i++){
       const x=X+i*2.516
       B(x,11.459,-.058,1.718,1.991,.163,trim)
       P(x,11.458,.036,1.551,1.829,smoke)
       if(!near)continue
       for(let n=-1;n<2;n++)B(x+n*.386,11.458,.056,.049,1.826,.069,trim)
       B(x,11.513,.064,1.631,.048,.059,honey)
       B(x,10.483,.078,1.84,.103,.251,cream)
    }
 }
 function street(){
    B(X,.006,-.926,W-.081,.056,1.883,stonework)
    B(X,-.087,-7.366,W-.067,.19,10.996,m.wall)
    B(X,.017,-7.477,W-.19,.034,11.199,m.wall)
    B(28.42,-.023,-16.156,6.019,.114,6.158,m.wall)
    B(X,4.711,-1.266,W-.148,.486,2.683,m.yellow)
    B(31.233,2.2,-.976,.432,4.521,1.862,m.yellow)
    B(23.158,2.197,-.774,.302,4.575,1.541,m.yellow)
    // Yellow fascia, sloped stitched canopy and street-edge lamps.
    B(27.18,4.048,.93,8.625,.143,3.647,m.yellow,0,.271)
    B(27.18,3.399,2.704,8.693,.394,.132,m.yellow)
    B(27.18,3.206,2.704,8.654,.043,.176,m.brass)
    broomeCard(k,m,0,27.209,3.403,2.786,3.621,.264)
    for(let x of [23.051,25.101,27.131,29.244,31.139]){
       R(x,4.328,-.313,x,3.441,2.663,.024,0x806330)
       R(x,4.238,-.157,x,3.649,1.746,.027,trim)
       if(near){
          R(x,4.253,-.901,x,4.164,-.897,.072,trim)
          R(x,4.148,-.893,x,4.11,-.893,.059,m.globe,9)
       }
    }
    B(27.173,3.816,-1.945,7.934,.126,.186,m.wood)
    B(27.143,4.214,-1.943,7.954,.689,.118,m.wall)
    for(let n=0;n<6;n++){
       const x=25.491+n*1.009
       B(x,1.927,-1.964,.104,3.859,.181,m.wood)
       B(x+.492,2.882,-1.961,.884,.105,.129,m.wood)
       P(x+.498,1.466,-1.967,.941,2.806,pane)
       P(x+.494,3.356,-1.966,.933,.843,pane)
       B(x+.486,.199,-1.937,.947,.342,.102,m.wood)
       if(near){
          B(x+.492,2.779,-1.899,.896,.041,.097,m.brass)
          R(x+.095,.97,-1.811,x+.095,1.684,-1.811,.022,m.brass,7)
          B(x+.494,3.37,-1.885,.034,.824,.053,m.wood)
       }
    }
    B(25.164,1.925,-1.983,.607,3.817,.127,m.wood)
    B(doorU,3.422,-1.98,1.832,.823,.159,m.wood)
    P(doorU,3.413,-1.881,1.636,.579,smoke)
    if(!near){
       P(doorU,1.529,-1.964,1.949,3.036,smoke)
       return
    }
    B(doorU,.042,-2.05,1.733,.044,.309,m.brass)
    // Fold the door back against the entry jamb.
    G(23.287,0,-2.789,H,()=>{
       P(0,1.544,0,1.546,2.94,pane)
       B(0,.223,0,1.617,.362,.131,m.wood)
       for(const s of S)B(.778*s,1.546,0,.071,3.079,.112,m.wood)
       B(0,2.977,0,1.641,.187,.126,m.wood)
       R(.551,.954,.102,.551,1.632,.102,.026,m.brass)
    })
    B(30.898,1.553,-.941,.137,2.546,.665,0xa53520,0,-.167)
    for(let s of S)B(30.827,1.976,-.952+s*.258,.061,.357,.046,m.metal,0,-.167)
    B(30.789,1.345,-.909,.107,.079,.744,m.linen,0,-.167)
 }
 chain(k,upper,street)
}

// Album grid, wall prints and two tones of parquet. The miniatures
// are original illustrations. No source photographs are bound here.
function ciprianiMaterials(k,m){
 if(m.gallery)return
 const {T}=k
 const rnd=k.rng(1007338)
 const album=k.tex(768,384,(g,w,h)=>{
    const swatches=['#61412c','#a8754f','#35291e','#cf9963','#9e3d24','#394252','#806b4f']
    const pick=()=>swatches[floor(rnd()*swatches.length)]
    const oval=(x,y,a,b,c)=>{
       g.beginPath();g.fillStyle=c;g.ellipse(x,y,a,b,0,0,PI*2);g.fill()
    }
    g.fillStyle='#f6efda';g.fillRect(0,0,w,h)
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
       g.save();g.translate(i*96+5,j*96+5)
       g.beginPath();g.rect(0,0,86,86);g.clip()
       const sepia=rnd()<.317,bright=sepia?'#d3ba94':'#ecaa73'
       g.fillStyle=sepia?'#736753':pick();g.fillRect(0,0,86,86)
       for(let n=0;n<4;n++){
         g.fillStyle=pick();g.fillRect(80*rnd(),64*rnd(),34,19)
         g.fillStyle='#e9c377';g.fillRect(82*rnd(),26*rnd(),9,6)
       }
       let count=1+floor(rnd()*3)
       for(let n=0;n<count;n++){
          const x=43+(n-(count-1)*.5)*67/count,y=30+21*rnd(),s=count===1?1.4:1
          const shirt=sepia?'#332927':pick()
          oval(x,y+47*s,21*s,36*s,shirt)
          oval(x,y,13*s,16*s,'#241b17')
          oval(x-1,y+4*s,9*s,12*s,bright)
          oval(x-1,y-7*s,11*s,4*s,'#38231a')
          for(const sign of S)oval(x+sign*4*s,y+3*s,2.4,1.7,'#482615')
          g.fillStyle='#9c5134';g.fillRect(x-3,y+9*s,6,2)
          g.beginPath();g.moveTo(x-11*s,y+21*s);g.lineTo(x+9*s,y+19*s)
          g.lineTo(x+2*s,y+38*s);g.closePath();g.fillStyle=bright;g.fill()
       }
       for(let n=0;n<94;n++){
         g.fillStyle=rnd()>.5?'rgba(236,221,172,.27)':'rgba(17,10,6,.25)'
         g.fillRect(rnd()*86,rnd()*86,1+2*rnd(),1)
       }
       g.restore()
    }
 })
 m.gallery=new T.MeshStandardMaterial({map:album,emissiveMap:album,emissive:0xa99470,roughness:.422})
 const print=k.tex(256,512,(g,w,h)=>{
    const colors=['#f1cf9b','#784021','#97523c','#202631','#bd8868','#353246','#687682','#372417']
    g.fillStyle='#e1c395';g.fillRect(0,0,w,h)
    for(let i=0;i<64;i++){
       const x=rnd()*w,y=rnd()*h
       g.fillStyle=colors[floor(rnd()*8)]
       g.fillRect(x,y,8+49*rnd(),10+75*rnd())
    }
    for(let i=0;i<8;i++){
       g.beginPath();g.ellipse(128+43*cos(i*1.21),196+91*sin(i*1.74),23+rnd()*44,102+rnd()*147,i*.14,0,PI*2)
       g.fillStyle=colors[i];g.fill()
    }
    g.strokeStyle='#f3ca92';g.lineWidth=5
    g.beginPath();g.moveTo(20,451);g.bezierCurveTo(342,152,5,344,110,66);g.stroke()
    g.strokeRect(5,5,w-10,h-10)
 })
 m.print=new T.MeshStandardMaterial({map:print,emissiveMap:print,emissive:0x8f7658})

 // Project the opposite wall into the back-bar mirror from the
 // current eye, taking the table-height and ceiling returns into
 // account. No reflection framebuffer or extra scene pass.
 const prints=[]
 for(let j=0;j<4;j++){
    const art=k.tex(128,256,(g,w,h)=>{
       g.fillStyle=['#533b27','#231f20','#5a4439','#462423'][j]
       g.fillRect(0,0,w,h)
       g.fillStyle='#f1ddba';g.fillRect(6,5,w-12,h-10)
       if(j===2||j===1)g.drawImage(print.image,j===2?119:13,48,132,377,9,11,w-18,h-22)
       else g.drawImage(album.image,j===0?24:503,j===0?93:14,173,267,8,10,w-16,h-20)
       if(j===3)g.fillStyle='rgba(24,17,9,.37)'
       else g.fillStyle=j===1?'rgba(25,26,72,.35)':'rgba(164,42,11,.14)'
       g.fillRect(11,10,w-24,h-17)
    })
    prints.push(art)
 }
 m.works=prints.map(map=>new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x957447,roughness:.45}))
 const reflection=k.tex(512,384,(g,w,h)=>{
   g.fillStyle='#d5bf9e';g.fillRect(0,0,w,h)
   g.fillStyle='#926337';g.fillRect(0,309,w,75)
   g.fillStyle='#582e1a';g.fillRect(0,309,w,32)
   for(let j=0;j<4;j++){
      let x=91+j*103
      g.drawImage(prints[j].image,x,36,94,248)
      g.fillStyle='#986544'
      g.fillRect(x-4,236,7,12)
      g.fillStyle='#ffffd5'
      g.fillRect(x-7,218,10,16)
      g.fillStyle='#ffe5a8'
      g.fillRect(x-3,332,102,11)
      g.fillStyle='#9f5436'
      g.fillRect(x+15,338,47,46)
   }
   g.fillStyle='#87593c';g.fillRect(0,100,63,221)
   g.fillStyle='#a69783';g.fillRect(6,116,51,189)
   g.fillStyle='rgba(41,25,9,.13)'
   for(let i=0;i<420;i++)g.fillRect(w*rnd(),h*rnd(),3.215,1.251)
 })
 m.mirror=new T.MeshStandardMaterial({color:0x493528,emissive:0x988368,roughness:.245,metalness:.074,emissiveMap:reflection})
 m.mirror.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       vec3 cipRay=-vViewPosition*mat3(viewMatrix);
       vec3 cipPoint=cameraPosition+cipRay;
       float cipD=(cipPoint.x+173.61)/max(.042,-cipRay.x);
       float cipT=min(7.564/max(.003,abs(cipRay.z)),max(.001,cipD));
       vec2 cipUV=vec2((-cipPoint.x-164.29-cipRay.x*cipT)*.1073,(cipPoint.y-6.43+cipRay.y*cipT)*.14321);
       vec3 cipImage=texture2D(emissiveMap,clamp(cipUV,.008,.993)).rgb;
       cipImage=mix(cipImage,vec3(.18,.078,.042),smoothstep(.995,1.23,max(cipUV.x,-cipUV.x+1.)));
       cipImage=mix(cipImage,vec3(.53,.396,.252),smoothstep(.984,1.017,cipUV.y));
       cipImage=mix(cipImage,vec3(.19,.12,.082),smoothstep(-.021,.041,-cipUV.y));
       totalEmissiveRadiance*=cipImage;
    `)
 }
 m.mirror.name='Cipriani · reflected paintings'
 const rear=k.tex(512,64,(g,w,h)=>{
    g.fillStyle='#302119';g.fillRect(0,0,w,h)
    g.drawImage(album.image,24,94,671,92,46,10,327,39)
    g.drawImage(reflection.image,146,45,337,271,373,3,129,58)
    g.fillStyle='rgba(25,18,10,.34)';g.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
       g.fillStyle='#f6ddb9';g.fillRect(54+61*i,11,12,3)
       g.fillStyle='#3b2a24';g.fillRect(45+63*i,0,7,56)
    }
    g.fillStyle='#976e3d';g.fillRect(0,51,504,3)
 })
 m.rear=new T.MeshStandardMaterial({color:0x785847,emissive:0xb5a78c,emissiveMap:rear,map:rear,roughness:.34})
 const plank=k.tex(512,1024,(g,w,h)=>{
    g.fillStyle='#876443';g.fillRect(0,0,w,h)
    for(let j=0;j<32;j++)for(let n=0;n<17;n++){
       const x=(n-(j&1)*.5)*32,y=j*34
       const delta=floor(24*rnd())
       g.fillStyle='rgb('+(193+delta)+','+(163+delta)+','+(116+delta)+')'
       g.fillRect(x+.28,y+.36,31.6,33.29)
       for(let q=0;q<8;q++){
         g.fillStyle='rgba(86,45,21,.083)'
         g.fillRect(x+rnd()*29,y+1,1,31*rnd())
       }
    }
    g.save();g.scale(w/8.758,h/18.92)
    const shade=(x,y,a,b,color)=>{
       g.save();g.translate(x,y);g.scale(a,b)
       const r=g.createRadialGradient(0,0,.02,0,0,1)
       r.addColorStop(0,color);r.addColorStop(1,'rgba(39,18,6,0)')
       g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()
    }
    for(let [u,d,t] of dinner){
       shade(u-broomeA,d,1.505,.986,'rgba(58,30,13,.7)')
       for(let sign of S)shade(u-broomeA+sign*.605,d,.431,.425,'rgba(41,13,9,.46)')
    }
    for(let d of stools)shade(2.312,d,1.311,.89,'rgba(70,33,9,.62)')
    for(let d of [2.128,6.44,11.266,16.584])shade(4.108,d,2.179,2.747,'rgba(255,233,176,.63)')
    g.restore()
 })
 m.floors=[[27.028,-7.482,8.584,11.122],[28.42,-16.144,5.988,6.137]].map(([x,z,w,d])=>{
    const geom=new T.PlaneGeometry(w,d).rotateX(-H).translate(x,.045,z)
    const {position:p,uv}=geom.attributes
    for(let j=0;j<p.count;j++)uv.setXY(j,(p.getX(j)-broomeA)/8.758,1+p.getZ(j)/18.92)
    return geom
 })
 m.parquet=new T.MeshStandardMaterial({map:plank,emissiveMap:plank,emissive:0x786245,roughness:.456})
 m.pot=new T.LatheGeometry([[.002,.007],[.069,.009],[.077,.013],[.071,.022],[.064,.027],[.053,.119],[.077,.141],[.074,.152],[.033,.182],[.009,.179]].map(v=>new T.Vector2(...v)),8)
 m.stem=new T.LatheGeometry([[.002,.003],[.033,.004],[.004,.013],[.004,.079],[.037,.099],[.043,.133],[.035,.177]].map(v=>new T.Vector2(...v)),8)
 m.cup=new T.MeshStandardMaterial({color:0xd7ddd8,emissive:0x988061,transparent:true,opacity:.341,
    depthWrite:false,roughness:.126,metalness:.087})
 m.cup.userData.noShadow=true;m.cup.side=T.DoubleSide
 m.tray=new T.LatheGeometry([[.001,.001],[.079,.004],[.131,.024],[.134,.033],[.116,.034],[.082,.02],[.041,.017],[.002,.017]].map(v=>new T.Vector2(...v)),10)
 m.urn=new T.LatheGeometry([[.011,.007],[.088,.019],[.119,.037],[.117,.053],[.087,.082],[.134,.113],[.155,.25],[.117,.303],[.095,.333],[.102,.476],[.144,.502],[.153,.531],[.119,.534]].map(v=>new T.Vector2(...v)),12)
 m.disc=new T.SphereGeometry(1,9,6)
 m.bead=new T.OctahedronGeometry(1)
 m.bottle=new T.LatheGeometry([[.001,.002],[.039,.005],[.039,.193],[.033,.206],[.012,.226],[.013,.316],[.004,.317]].map(v=>new T.Vector2(...v)),6)
 m.collar=new T.LatheGeometry([[.398,.004],[.402,.017],[.373,.409],[.373,.499],[.365,.539],[.356,.551],[.006,.552]].map(v=>new T.Vector2(...v)),16)
 for(const key of ['gallery','print','parquet','cup'])m[key].name='Cipriani · '+key
}
function ciprianiDining(k,m){
 const {T,box:B,plane:P,rod:R,group:G}=k,e=k.eco
 const dark=0x2d1911,red=0x921b14,deep=0x4e2519
 const xf=new T.Matrix4()
 const lathe=(g,mat,x,y,z,w=1,h=w)=>k.add(g,mat,xf.makeScale(w,h,w).setPosition(x,y,z))
 function floor(){
    ciprianiMaterials(k,m)
    for(let g of m.floors)k.add(g,m.parquet,new T.Matrix4())
    B(27.105,.039,-13.052,8.387,.019,.111,m.brass)
    B(27.077,7.374,-6.592,8.501,.646,9.211,m.wall)
    B(27.02,8.063,-7.025,8.593,1.032,10.284,m.wall)
    B(23.248,3.604,-6.568,.24,7.337,9.823,m.wall)
    B(31.195,3.721,-6.553,.13,7.518,10.492,m.wall)
    B(29.984,.468,-11.516,2.327,.84,.429,m.walnut)
    B(28.438,1.469,-19.084,6.109,3.607,.338,m.wall)
    B(25.591,1.626,-15.54,.322,3.259,7.241,m.wall)
    B(31.113,1.422,-15.351,.322,3.291,7.98,m.wall)
    B(28.481,3.211,-15.116,6.091,.399,8.152,m.wall)
    B(28.484,5.327,-15.232,6.057,4.356,8.101,m.walnut)
    B(24.361,5.158,-12.037,2.319,4.896,1.881,m.wood)
    B(27.249,5.123,-11.049,7.926,4.273,.215,m.wall)
    P(27.389,5.051,-10.922,6.892,3.403,m.gallery)
    B(27.262,3.011,-11.069,7.921,.126,.361,m.wood)
    R(23.625,2.945,-10.778,25.798,2.945,-10.778,.022,m.brass)
    for(let j=0;j<14;j++){
       const t=j/13
       B(25.332+t*.545,1.491,-10.745-.089*(j%2),.094,2.881,.173,j%2?0x740f0e:0x60120e,0,0,-.048)
    }
    // The service stair is visible behind a brass barrier.
    B(24.607,1.439,-13.003,1.968,3.11,.051,dark)
    for(let i=0;i<7;i++)B(24.559,.139+.178*i,-11.401-i*.248,1.731,.197,.259,m.walnut)
    for(let x of [23.884,25.492])R(x,.104,-11.04,x,1.119,-11.04,.032,m.brass)
    R(23.875,.981,-11.041,25.5,.981,-11.041,.034,red)
    for(let j=0;j<4;j++){
       const z=-4.21-j*1.854
       B(31.064,4.034,z,.117,4.918,1.718,m.walnut)
       B(30.996,4.034,z,.047,4.85,1.657,m.brass)
       P(30.958,4.031,z,1.582,4.738,m.works[j],-H)
       for(let h of [2.216,3.478])R(31.041,h,z+.884,30.838,h,z+.884,.078,m.brass,6)
       R(30.844,2.147,z+.884,30.844,2.435,z+.884,.092,m.globe,9)
    }
    for(let i=0;i<5;i++){
       const j=i*.618
       for(let sign of S)R(28.37+sign*1.173,3.069,-13.091-j*1.762,28.37+sign*1.173,2.993,-13.091-j*1.762,.084,m.globe)
    }
    for(let [z,span] of [[-7.257,7.703],[-14.643,5.896]]){
       B(30.924,.824,z,.248,1.423,span,m.walnut)
       B(30.727,.409,z,.397,.202,span+.033,m.cloth)
    }
 }

 function chairs(){
    for(let [ui,d,t] of dinner){
       const y=t?.045:cipY
       for(let s of (t===2?[-1]:S)){
          const x=ui+s*(!t?.621:t===1?.653:.597)
          G(x,y,-d,-s*H,()=>{
             const frame=t?m.wood:m.metal
             const seat=t?m.cloth:m.walnut
             const height=.510-y
             B(0,height-.038,0,.453,.076,.419,seat)
             B(0,height+.217,-.218,.469,.393,.072,seat,0,-.127)
             B(0,height+.43,-.247,.487,.048,.078,frame)
             for(let sign of S){
                const x=sign*.193
                B(x,height*.55,-.171,.044,height*1.108,.047,frame,0,-.104)
                B(x,height*.47,.158,.042,height*.92,.043,frame,0,.054)
                if(t){
                   B(x+.022*sign,.669,-.007,.056,.049,.417,frame,0,-.097)
                   B(x+.023*sign,.563,.149,.042,.157,.048,frame)
                }else{
                   R(x,.193,-.155,x,.838,-.253,.018,frame,6)
                   if(!e)for(let q=0;q<4;q++)
                      B(.029+q*.051*sign,height+.224,-.205,.009,.291,.013,0x956c42,0,-.129)
                }
             }
          })
       }
    }
    for(let [i,d] of stools.entries()){
       G(25.244,.045,-d,.027+.043*sin(i*31.27),()=>{
          B(0,.744,0,.404,.097,.411,deep)
          B(0,.798,0,.371,.028,.391,m.walnut)
          for(let s of S){
             for(let t of S)B(.17*s,.348,.168*t,.021,.694,.027,m.metal,0,-.09*t,.079*s)
             B(.18*s,.211,0,.027,.022,.347,m.metal)
             B(0,.214,.181*s,.388,.019,.022,m.brass)
          }
       })
    }
 }
 function tables(){
    for(let [i,[u,d,t]] of dinner.entries()){
       const mat=!t?m.porcelain:m.linen,h=t?.786:.809
       R(u,.054,-d,u,.742,-d,.064,m.walnut,7)
       R(u,.047,-d,u,.072,-d,.274,m.dark,9)
       if(t===2){
          B(u,h-.027,-d,.727,.054,1.034,mat)
          B(u-.351,h-.159,-d,.033,.291,1.028,mat)
          for(let s of S)B(u-.006,h-.21,-d+s*.498,.694,.371,.026,mat)
       }else lathe(m.collar,mat,u,h-.552,-d,t?1.069:1,1)
       for(let sign of S){
          const x=u+sign*.209
          lathe(m.tray,m.porcelain,x,h+.002,-d,1,1)
          B(x-.009,h+.026,-d-.017,.151,.026,.098,m.porcelain,.074*sign)
          if(!e||t===0)lathe(m.stem,m.cup,u+sign*.122,h+.001,-d+sign*.191,1.063,1.045)
          if(!e){
             for(let s of S)B(u+sign*.206,h+.007,-d+.147*s,.197,.009,.017,m.metal,.022*sign)
             lathe(m.stem,m.cup,u+sign*.049,h+.001,-d+sign*.26,.834,.792)
          }
       }
       if(e&&i%2)continue
       for(let s of S){
         lathe(m.pot,s<0?m.wood:m.walnut,u+.006,h+.005,-d+.048*s,.528,.722+.074*s)
         B(u+.006,h+.141+s*.013,-d+.048*s,.028,.021,.029,m.brass)
       }
    }
 }
 function chandelier(x,y,z,a,arms){
   const frame=m.metal
   R(x,7.073,z,x,y+1.619*a,z,.021,frame,5)
   G(x,y,z,0,()=>{
      const r=(x,y,z,u,h,v,b=.027,mat=frame)=>R(x*a,y*a,z*a,u*a,h*a,v*a,a*b,mat,5)
      const bead=(x,y,z,w,h,mat=frame)=>lathe(m.bead,mat,a*x,a*y,a*z,a*w,a*h)
      r(0,1.636,0,0,.011,0,.029)
      for(let j=0;j<6;j++)lathe(m.disc,j%2?m.brass:frame,0,(.058+j*.247)*a,0,(.142-.011*j)*a,.123*a)
      lathe(m.urn,m.metal,0,-.003,0,1.548*a,.74*a)
      for(let j=0;j<arms;j++){
         G(0,0,0,PI*2*j/arms,()=>{
            r(.115,.203,0,.354,.083,0)
            r(.354,.083,0,.493,.121,0)
            r(.493,.121,0,.759,.391,0)
            r(.759,.391,0,.874,.352,0)
            r(.874,.352,0,.873,.497,0)
            r(.873,.483,0,.873,.536,0,.086)
            r(.873,.536,0,.873,.745,0,.035,m.porcelain)
            bead(.873,.771,0,.029,.072,m.globe)
            bead(.376,-.047,0,.043,.134)
            if(e)return
            r(.287,.12,0,.431,.292,0,.018)
            r(.431,.292,0,.49,.573,0,.016)
            r(.49,.573,0,.197,1.29,0,.012)
            for(let i=0;i<7;i++){
               let t=i/7
               bead(.213+.28*t,1.284-.716*t,0,.031,.039)
            }
            bead(.76,.246,0,.037,.092)
            r(.728,.383,0,.729,.312,0,.011)
            r(.68,.274,0,.696,.183,0,.018)
            r(.696,.183,0,.727,.113,0,.016)
            bead(.726,.035,0,.032,.116,m.brass)
         })
      }
      bead(0,-.164,0,.107,.181)
   })
 }

 function bar(){
   B(24.547,.618,-7.021,.488,1.174,7.247,dark)
   B(24.519,1.221,-7.019,.784,.101,7.342,m.wood)
   B(24.576,1.251,-7.022,.743,.071,7.359,m.walnut)
   B(24.847,1.165,-7.014,.083,.061,7.352,m.brass)
   B(24.799,.858,-7.016,.037,.031,7.275,m.wood)
   B(24.796,.216,-7.019,.167,.188,7.271,m.walnut)
   R(24.974,.277,-3.428,24.974,.277,-10.634,.023,m.brass,7)
   for(let j=0;j<6;j++){
      const z=-3.566-j*1.394
      B(24.824,.554,z,.058,.589,.049,m.wood)
      R(24.826,.225,z,24.975,.277,z,.023,m.brass,6)
   }
   for(let j=0;j<38;j++){
      const z=-3.589-j*.186
      lathe(e?m.bead:m.disc,j%3?m.wood:m.cloth,24.811,1.006,z,.081,.128)
   }
   // Narrow display case beside the entry and mirrored back bar.
   B(24.533,1.332,-4.463,.637,.092,1.914,m.wood)
   B(24.542,1.832,-4.461,.591,.042,1.908,m.brass)
   B(24.571,1.858,-4.463,.603,.023,1.887,m.wood)
   for(let s of S){
      for(let t of S)B(24.535+s*.286,1.598,-4.46+t*.919,.045,.463,.044,m.brass)
      P(24.541,1.593,-4.463+s*.918,.527,.433,m.cup,s===1?0:PI)
      for(let j=0;j<3;j++){
        const x=24.522+.102*s,z=-3.833-j*.611
        lathe(m.tray,m.porcelain,x,1.379,z,.926)
        lathe(m.bead,j%2?m.linen:m.cloth,x,1.438,z,.099,.069)
      }
   }
   P(24.83,1.583,-4.456,1.847,.453,m.cup,H)
   lathe(m.urn,m.metal,24.408,1.876,-4.178,1,.813)
   lathe(m.urn,m.brass,24.541,1.876,-4.918,.644,.584)
   B(23.48,.684,-6.977,.295,1.269,7.572,m.walnut)
   P(23.399,3.693,-6.934,7.633,6.542,m.mirror,H)
   for(let i=0;i<4;i++){
      const z=-4.318-1.779*i
      B(23.415,4.091,z,.128,4.869,.094,m.walnut)
      if(!i||i===3){
         B(23.492,4.139,z-.739,.093,3.747,1.419,m.wood)
         P(23.547,4.122,z-.739,1.277,3.626,m.print,H)
      }
      for(let s of S){
         R(23.466,2.916,z+s*.095,23.619,3.004,z+s*.166,.018,m.brass)
         R(23.625,2.986,z+s*.166,23.625,3.132,z+s*.166,.079,m.globe,7)
      }
   }
   for(let y of [1.218,1.655,2.14]){
      B(23.549,y,-6.917,.289,.053,7.189,m.wood)
      B(23.648,y+.037,-6.925,.119,.023,7.124,m.brass)
      if(e&&y>2)continue
      const rnd=k.rng(217+y*1000)
      const bottles=[0x312e18,0x844d22,0x344635,0x5e3421,0x67221e,m.metal,m.wood,m.dark,m.porcelain]
      const count=e?19:42
      for(let i=0;i<count;i++){
         if(rnd()<.207)continue
         const z=-3.646-i*6.624/count+rnd()*.052
         const x=23.545+rnd()*.061,h=.77+rnd()*.318
         const tone=bottles[Math.floor(rnd()*bottles.length)]
         lathe(m.bottle,tone,x,y+.051,z,.891+rnd()*.314,h)
         B(x+.011,y+.148*h,z,.071,.079*h,.069,rnd()>.183?m.linen:m.cloth)
         if(!e)B(x,y+.368*h,z,.032,.064,.032,rnd()>.541?m.brass:m.dark)
      }
   }
   // A large flower arrangement over the far end of the bar.
   const x=24.521,z=-9.171
   lathe(m.urn,0x6a583c,x,1.291,z,1.672,1.221)
   const rand=k.rng(376)
   for(let j=0;j<(e?24:62);j++){
      const t=j*2.39998,h=1.031+rand()*.713,r=.119+rand()*.745,u=x+cos(t)*r,v=z+sin(t)*r
      const y=1.766+h-r*.273
      R(x+.073*cos(t),1.859,z+.058*sin(t),u,y,v,.0096,0x493726,4)
      for(let i=0;i<4;i++){
         const a=t+i*2.51
         lathe(e?m.bead:m.disc,i===3?0xebbf5c:i&1?0x3b522a:0x657335,u+cos(a)*.104,y-.065*i,v+sin(a)*.117,.121,.11+rand()*.013)
      }
   }
   B(28.253,1.04,-18.926,5.738,2.039,.157,m.wood)
   B(28.277,1.366,-18.819,5.346,.848,.123,m.walnut)
   P(28.295,1.371,-18.741,5.103,.657,m.rear)
   for(let j=-2;j<=2;j++)B(28.295+j*1.052,1.377,-18.728,.019,.654,.027,m.wood)
   for(let s of S){
      B(28.352+s*2.566,2.946,-15.116,.136,.179,7.756,m.wall)
      B(28.355+s*2.553,2.849,-15.125,.161,.024,7.713,m.brass)
      for(let j=0;j<4;j++){
         const u=28.348+s*2.543,z=-12.384-j*1.634
         const a=s<0?H:-H
         B(u,1.364,z,.052,.727,1.06,m.walnut)
         P(u-s*.036,1.364,z,.991,.644,j%2?m.print:m.gallery,a)
         R(u-s*.024,2.215,z,u-s*.139,2.215,z,.034,m.brass,6)
         R(u-s*.146,2.173,z,u-s*.146,2.318,z,.093,m.globe,8)
      }
   }
   for(let sign of S)B(28.357+2.586*sign,1.829,-15.293,.065,.051,6.529,m.brass)
 }
 chain(k,floor,chairs,tables,bar,()=>{
    chandelier(27.479,3.907,-5.891,1.433,10)
    chandelier(27.562,3.721,-9.387,1.016,8)
 })
}

registerBroome()
registerCoach()
})()
