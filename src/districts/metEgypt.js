// First-floor Egyptian route from the Great Hall to Gallery 131. Positions
// use the museum plan and the entrance axis in metDendur.js.
;(()=>{
'use strict'
const {abs,cos,sin,PI,hypot,sqrt,floor,ceil,min,max}=Math,TAU=2*PI,sides=[-1,1]
const wall=0xd4c8b0,cream=0xeadbc1,cornice=0xb19c7c,slate=0x596267,black=0x282e32,gold=0xb99c6c
const walnut=0x674329,timber=0x885f3c,glass=0xc9d2ce,stone=0xd6b995
const x0=31.078,axis=68.794,h=6.517,b=52.174,way=56.809,front=79.53
const walls=[],cases=[],pedestals=[]
const W=(x,z,w,d)=>walls.push([x,z,w,d])
const C=(x,z,w,d,i)=>cases.push([x,z,w,d,i])
const P=(x,z,w,d,i)=>pedestals.push([x,z,w,d,i])
const along=(l,r,z,w=.285)=>W((l+r)/2,z,r-l,w)
const across=(t,v,x,w=.285)=>W(x,(t+v)/2,w,v-t)
const cuts=[44.26,55.63,79.79,90.153,101.284]
across(b,axis-1.376,x0,.162);across(axis+1.376,front,x0,.162)
along(x0,103.373,b);along(x0,89.184,front)
across(front,84.326,89.184);along(89.184,143.411,84.326)
across(49.52,84.326,143.41)
along(103.375,114.114,32.949);across(32.947,b,103.375)
across(32.947,46.771,114.118)
for(let x of cuts){across(b,way-1.746,x);across(way+1.746,61.065,x)}
// Openings across the long axis connect the parallel display suites.
for(let [l,r] of [[37.47,45.05],[48.927,64.97],[68.79,83.999],[87.24,98.116],[101.374,109.172],[112.57,126.711],[130.134,143.373]])along(l,r,61.065)
for(let [l,r] of [[38.41,46.293],[49.662,64.552],[68.654,83.972],[87.108,96.19],[99.966,108.118],[111.474,125.61],[129.641,143.373]])along(l,r,73.892)
for(let x of [54.549,58.606,75.303,90.148,105.117,117.547,136.493]){
  across(61.065,66.113,x);across(69.283,73.892,x)
}
for(let x of [107.226,117.493,132.85])across(78.581,84.327,x)
for(let [l,r] of [[106.785,114.761],[119.942,128.272],[132.384,139.128]])along(l,r,53.456,.213)
// Broad cases against gallery walls and small objects on island plinths.
for(let [x,i] of [[35.061,0],[40.762,1],[49.192,2],[62.614,3],[72.821,4],[84.979,5],[95.757,6]])
 C(x,52.965,i===3||i===4?6.913:4.234,1.165,i)
for(let [x,w,i] of [[41.44,5.841,7],[54.731,5.815,8],[60.389,4.581,9],[74.123,5.679,10],[93.71,5.217,11],[119,7.31,12],[137.938,5.434,13]])
 C(x,60.372,w,.956,i)
for(let [x,w,i] of [[34.812,5.124,14],[43.76,6.619,15],[56.839,7.019,16],[70.314,7.834,17],[83.71,6.781,18]])
 C(x,78.765,w,1.136,i)
for(let [x,w,i] of [[96.762,5.981,19],[111.776,4.806,20],[124.14,7.189,21],[138.394,6.198,22]])
 C(x,83.451,w,1.343,i)
for(let [x,z,w,d,i] of [[65.423,64.217,3.631,1.813,0],[70.801,70.953,3.381,1.475,1],
 [81.92,64.111,3.035,1.776,2],[97.09,70.522,3.717,1.49,3],[111.779,64.184,2.74,1.46,4],
 [122.34,70.234,2.314,1.563,5],[131.445,64.116,2.239,1.262,6],
 [125.08,76.619,1.288,1.094,7],[109.652,41.916,2.763,4.116,8],
 [34.375,63.54,1.781,1.471,9],[33.936,72.98,1.068,1.138,10]])P(x,z,w,d,i)
const near=(x,z,[u,v,w,d])=>abs(x-u)<w/2+.178&&abs(z-v)<d/2+.178
function block(x,z){
 if(x<38.114&&x>30.711&&abs(z-axis)<1.138)return false
 if(x>38.014&&x<52.273&&z>64.417&&z<73.171){
   if(x<43.211){if(abs(z-axis)>1.396)return true}
   else if(x<45.229){if(abs(z-axis)>.608)return true}
   else if(x<47.537){if(abs(z-axis)>1.094)return true}
   else return true
 }
 for(const item of walls)if(near(x,z,item))return true
 for(const item of cases)if(near(x,z,item))return true
 for(const item of pedestals)if(near(x,z,item))return true
 return false
}
function labels(k,m){
 if(k.shared.metGuide)return k.shared.metGuide
 const cards=[
 ['100','Egyptian Art','Tomb of Perneb   /   Old Kingdom'],
 ['100','Mastaba Tomb of Perneb','ca. 2381–2323 BCE   ·   13.183.3'],
 ['138','The Old Kingdom','Mastabas and funerary relief'],
 ['136','Relief carving','Stone, wood, faience and pigment'],
 ['131','The Temple of Dendur','Roman Period   ·   68.154'],
 ['131','Sakhmet','ca. 1386–1347 BCE   ·   15.8.4'],
 ['131','Sphinx of Hatshepsut','ca. 1473–1458 BCE   ·   31.3.166'],
 ['123','Anubis as a recumbent canid','343–30 BCE   ·   69.105'],
 ['111','Senwosret III as a Sphinx','ca. 1878–1840 BCE   ·   17.9.2'],
 ['124','Bowl with marsh scenes','ca. 1290–1224 BCE   ·   07.228.20'],
 ['131','The Temple of Dendur   →','Egyptian Art'],
 ['100','←   Great Hall','Fifth Avenue   /   Museum entrance'],
 ['129','Egyptian Art','To the American Wing'],
 ['131','Egypt, ca. 15 BCE','The gift of Egypt to the United States'],
 ['131','The Temple of Dendur','Terrace   ·   Gateway   ·   Sanctuary'],
 ['131','Sakhmet','New Kingdom   ·   Thebes']
 ]
 const map=k.tex(1024,1536,c=>{
   for(let [i,[n,title,sub]] of cards.entries()){
     c.save();c.translate(i%2*512,floor(i/2)*192)
     c.fillStyle=i===10||i===11?'#6a6352':'#e4dac7';c.fillRect(0,0,512,192)
     c.fillStyle=i===10||i===11?'#fff6e8':'#302e2e'
     c.font='bold 35px Arial';c.fillText(n,21,55)
     c.font='34px Georgia';c.fillText(title,19,109,478)
     c.font='21px Arial';c.fillText(sub,20,156,475)
     c.fillStyle=i===10||i===11?'#fff5df':'#926847';c.fillRect(21,66,469,2)
     c.restore()
   }
 },true)
 const guide=new k.T.MeshBasicMaterial({map,side:k.T.DoubleSide})
 guide.userData.noShadow=true
 guide.userData.metRoom=2
 return k.shared.metGuide=guide
}
function build(k,m,brush){
 const R=k.rng(1312014),hue=()=>[0xc8a67c,0xdec095,0xae896c,0xd3b58b,0xd4b998][floor(R()*5)]
 const t=labels(k,m)
 function plaque(g,i,x,y,z,w,d,yaw=0,tilt=0){
   const u=(i%2)*.5+.004,v=.875-floor(i/2)*.125+.004
   const p=(a,b)=>[x+w*a*cos(yaw)+d*b*sin(yaw)*sin(tilt),y+d*b*cos(tilt),z-w*a*sin(yaw)+d*b*cos(yaw)*sin(tilt),u+(a+.5)*.492,v+(b+.5)*.117]
   g.quad(0xffffff,p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5))
 }
 function room(){
   const f=brush(k,m.floor),u=brush(k,m.stone),g=brush(k,m.solid),w=brush(k,m.bright)
   for(let [x,z,U,Z] of [[30.962,b,143.44,front],[89.181,front,143.434,84.37],[103.364,49.52,143.447,b],[103.364,32.912,114.117,49.52]]){
     f.quad(0xbab1a2,[x,0,z],[x,0,Z],[U,0,Z],[U,0,z])
     g.quad(0xded6c7,[x,h,z],[U,h,z],[U,h,Z],[x,h,Z])
   }
   for(let [x,z,w,d] of walls){
     u.box(x,h/2,z,w,h,d,wall)
     g.box(x,.126,z,w+.086,.244,d+.082,cornice)
     g.box(x,5.954,z,w+.132,.336,d+.139,cream)
     g.box(x,6.263,z,w+.213,.117,d+.203,0xcbbaa3)
   }
   // Exposed jambs, recessed doors and floor threshold at the actual
   // open north leaf. The old neighboring closed doors remain in place.
   for(let s of sides){
     g.box(30.584,1.81,axis+s*1.338,.696,3.639,.19,cornice)
     g.box(30.263,1.793,axis+s*1.519,.318,3.618,.311,cream)
     g.box(31.348,1.671,axis+s*1.299,1.012,3.313,.111,walnut)
     g.box(31.372,1.692,axis+s*1.221,.836,2.83,.046,0x4b4436)
     g.box(31.377,1.122,axis+s*1.154,.837,.073,.056,gold)
     g.box(31.011,1.735,axis+s*1.396,.261,3.479,.221,gold)
   }
   g.box(30.672,3.863,axis,.744,.681,3.691,cornice)
   g.box(30.226,4.163,axis,.337,.153,3.783,cream)
   g.box(31.089,5.162,axis,.202,2.649,3.047,wall)
   g.box(31.131,.009,axis,.35,.018,2.69,gold)
   for(let x of cuts){
     g.box(x,5.183,way,.279,2.684,3.492,wall)
     for(let s of sides){
       g.box(x,.711,way+s*1.743,.376,1.462,.083,cornice)
       g.box(x,2.573,way+s*1.743,.317,2.312,.062,gold)
     }
     g.box(x,3.826,way,.375,.156,3.52,cornice)
   }
   for(let [x,z,d] of [[34.45,55.881,56.8],[35.064,77.315,55.029],[93.721,78.838,45.369],[92.774,56.67,47.22]]){
     g.box(x+d*.5,6.449,z,d,.167,1.533,slate)
     w.box(x+d*.5,6.345,z,d-.076,.051,1.341,0xfff7e2)
     for(let a=.09;a<d;a+=1.613)g.box(x+a,6.306,z,.056,.083,1.407,0xa9aaa3)
   }
   for(let x=37;x<141;x+=6.18)for(let z of [53.918,59.612,63.61,71.619,75.538]){
     g.box(x,6.417,z,2.027,.144,.22,slate)
     for(let s of sides){
       g.box(x+s*.827,6.208,z,.178,.358,.19,black,0,.278*s)
       w.box(x+s*.827,6.022,z-.051*s,.144,.041,.132,0xfff9cc,0,.278*s)
     }
   }
   f.done();u.done();g.done();w.done()
 }
 function perneb(){
   const g=brush(k,m.solid),a=brush(k,m.art),p=brush(k,t),light=brush(k,m.bright)
   const bays=[0xdec79e,0xe9d6ae,0xceb798,0xcbb28d,0xd9bf91]
   const choose=()=>bays[floor(R()*bays.length)]
   // The paired stepped walls lead from the entrance gallery to a small
   // chapel. Relief photographs are confined to corresponding wall faces.
   g.group(38.182,0,axis,-PI/2,()=>{
     for(let i=0;i<10;i++){
       const y=.238+i*.478
       const offset=(i+.31)*.428
       for(let s of sides){
         const a=1.599+i*.028,u=4.356-i*.021
         const d=4.974-offset
         for(let j=0;j<2;j++){
           const x=a+(u-a)*(.25+.5*j)
           g.box(s*x,y,-offset-d*.5,(u-a)*.5-.013,.469,d-.014,choose())
           g.box(s*x,y,-offset+.007,(u-a)*.5-.029,.441,.031,choose())
         }
         const inner=i>=5?.006:.788
         g.box(s*(u+inner)*.5,y,-5.972,u-inner-.01,.469,1.966,choose())
         g.box(s*(u+1.317)*.5,y,-8.611,u-1.324,.469,3.277,choose())
       }
       for(let j=-2;j<=2;j++)g.box(j*1.678,y,-11.97,1.662,.469,3.431,choose())
     }
     for(let s of sides){
       g.box(s*.992,1.259,-4.946,.476,2.518,.202,0xe5d5b7)
       g.box(s*1.013,1.329,-6.078,.432,2.658,1.933,0xe2c8a3)
       g.box(s*.827,1.319,-4.838,.092,2.616,.116,0xbf9c74)
       g.box(s*1.411,1.372,-8.591,.273,2.745,3.309,0xccb398)
     }
     g.box(0,2.552,-4.918,2.754,.308,.235,0xddbf94)
     g.box(0,3.013,-5.048,2.52,.508,.328,0xe3c99d)
     g.box(0,2.858,-8.641,2.957,.27,3.952,0x96836f)
     g.box(0,2.683,-10.114,2.831,.413,.356,stone)
     g.box(0,1.343,-10.184,2.671,2.674,.233,0xcca377)
     for(let s of sides){
       g.box(s*.93,1.211,-9.911,.223,2.436,.306,0xd9b890)
       g.box(s*.594,1.191,-9.832,.255,2.384,.473,0xc9a877)
     }
     g.box(0,2.439,-9.816,2.039,.269,.391,0xe4ceaa)
     // Diffuse cove around the reconstructed east wall.
     g.box(0,5.6,-6.336,10.117,.19,12.276,cream)
     for(let s of sides)g.box(s*4.855,5.277,-6.23,.369,.627,12.171,wall)
   })
   light.group(38.182,0,axis,-PI/2,()=>{
     for(let s of sides)light.box(s*4.413,5.342,-6.204,.477,.062,11.876,0xffecd0)
     light.box(0,5.317,-4.307,8.853,.089,.667,0xfff0d2)
     light.box(0,2.677,-7.392,1.89,.04,.269,0xe7d6bb)
   })
   a.group(38.182,0,axis,-PI/2,()=>{
     for(let s of sides){
       const x=1.264*s
       a.panel(0xffefd4,s>0?16:15,[x,.09,-7.02],[x,.09,-10.022],[x,2.644,-10.022],[x,2.644,-7.02])
       a.panel(0xfff4df,14,[s*.791,.133,-4.79],[s*1.193,.133,-4.79],[s*1.193,2.293,-4.79],[s*.791,2.293,-4.79],.134,.072,.608,.91)
     }
     a.panel(0xfff4dc,12,[-1.13,2.823,-4.87],[1.13,2.823,-4.87],[1.13,3.312,-4.87],[-1.13,3.312,-4.87],0,.11,1,.271)
     a.panel(0xfff9df,13,[-.838,.033,-9.569],[.838,.033,-9.569],[.838,2.291,-9.569],[-.838,2.291,-9.569])
   })
   g.box(38.609,1.271,axis+2.58,.055,.453,1.123,cream)
   for(let d of sides)g.bar(38.643,1.192,axis+2.58+d*.377,39.396,1.132,axis+2.58+d*.377,.033,gold)
   plaque(p,1,38.574,1.269,axis+2.58,1.066,.406,-PI*.5)
   plaque(p,0,30.043,3.813,axis,2.433,.637,-PI*.5)
   plaque(p,10,38.781,2.424,61.237,1.908,.727)
   plaque(p,11,45.069,3.194,59.849,1.577,.628,PI*.5)
   g.done();a.done();p.done();light.done()
 }
 function seated(s){
   const g=brush(k,m.solid,true),p=brush(k,t),coal=0x3b403f,granite=0x565b56,basalt=0x676a63
   const x=130.33+2.061*s,z=43.951
   g.box(x,.147,z,.859,.294,1.172,0x8b8781)
   g.box(x,.322,z,.777,.056,1.075,0xb1a793)
   g.group(x,.35,z,0,()=>{
     g.turn(0,0,0,[[0,.299,.489],[.048,.316,.478],[.165,.308,.464]],granite,16)
     g.box(0,.48,-.192,.544,.69,.59,granite)
     g.box(0,.919,-.374,.392,1.421,.193,granite)
     g.box(0,.868,-.153,.536,.203,.552,basalt)
     g.turn(0,0,.113,[[.167,.183,.178],[.361,.166,.159],[.665,.204,.156],[.816,.24,.137],[.886,.216,.203]],granite,15)
     for(let d of sides){
       g.turn(d*.095,0,.232,[[.168,.099,.188],[.244,.089,.174],[.312,.068,.082,0,-.05],[.441,.102,.091,0,-.081],[.679,.098,.114,0,-.089],[.878,.119,.133,0,-.112]],basalt,11)
       for(let j=0;j<4;j++)g.orb(.092*d+.035*(j-1.5),.218,.401,.022,.027,.04,granite,6)
       g.box(d*.248,.393,-.025,.061,.48,.113,coal)
       g.box(d*.171,.834,-.01,.151,.128,.428,granite)
     }
     g.turn(0,0,-.116,[[.823,.224,.156],[.946,.245,.183],[1.083,.163,.144],[1.19,.191,.141],[1.288,.219,.164],[1.358,.164,.144],[1.409,.108,.096]],basalt,17)
     for(let d of sides){
       g.bar(d*.21,1.282,-.141,d*.237,.976,-.094,.128,granite)
       g.orb(d*.219,1.245,-.112,.081,.108,.114,basalt,9)
       g.bar(d*.236,.976,-.094,d*.166,.913,.174,.122,basalt)
       g.orb(d*.15,.887,.19,.075,.07,.092,granite,9)
       g.box(d*.156,1.345,.003,.112,.276,.067,granite,0,.164,d*.113)
       for(let j=0;j<5;j++)g.box(d*(.124+.014*j),1.345,.047,.008,.24,.023,coal,0,.161,d*.112)
     }
     g.turn(0,0,-.123,[[1.32,.138,.134],[1.435,.21,.196],[1.617,.206,.203],[1.712,.165,.169],[1.763,.112,.118]],granite,16)
     g.orb(0,1.583,.028,.143,.171,.133,basalt,13)
     for(let d of sides){
       g.orb(.157*d,1.731,-.023,.059,.052,.054,basalt,8)
       g.orb(.157*d,1.727,.008,.043,.035,.033,coal,8)
       g.orb(d*.064,1.604,.135,.033,.018,.026,black,7)
       g.bar(d*.031,1.637,.143,d*.117,1.653,.097,.024,basalt)
       g.orb(d*.044,1.512,.157,.061,.064,.076,basalt,8)
     }
     g.orb(0,1.553,.211,.057,.029,.038,coal,8)
     g.box(0,1.476,.176,.097,.008,.052,coal)
     if(s===-1){
       g.orb(0,1.911,-.14,.212,.229,.078,granite,18)
       g.turn(0,0,.038,[[1.716,.024],[1.784,.039],[1.862,.046],[1.904,.022]],basalt,8)
     }
   })
   plaque(p,s>0?15:5,x,.162,z+.589,.487,.176)
   g.done();p.done()
 }
 function sphinx(g,scale,slate=false){
   const t=scale,c=slate?0x595e5b:0xc09269,o=slate?0x424647:0x926952,l=slate?0x686e67:0xd2a378
   const box=(x,y,z,w,h,d,v,a=0,b=0,r=0)=>g.box(x*t,y*t,z*t,w*t,h*t,d*t,v,a,b,r)
   const orb=(x,y,z,w,h,d,v,n=10)=>g.orb(x*t,y*t,z*t,w*t,h*t,d*t,v,n)
   box(0,.127,0,1.144,.254,3.43,o)
   orb(0,.56,-.344,.46,.392,1.139,c,15)
   orb(0,.701,.313,.428,.507,.515,l,12)
   for(let d of sides){
     orb(.354*d,.503,-.841,.19,.296,.522,l,10)
     orb(.393*d,.362,-.541,.173,.132,.638,c)
     orb(.338*d,.417,.961,.161,.178,.661,c,12)
     orb(.36*d,.395,1.477,.199,.141,.198,l)
     for(let j=0;j<4;j++)orb(.36*d+.078*(j-1.5),.36,1.608,.054,.094,.088,l,7)
     orb(.301*d,.765,.351,.162,.337,.302,c)
     box(.224*d,1.136,.531,.141,.531,.233,c,0,.094,d*.178)
     for(let j=0;j<6;j++)box(d*.232,1.145+.041*(j-2.5),.652,.134,.009,.022,o,0,.096)
     box(.213*d,1.433,.43,.179,.212,.351,c,0,.068,d*.411)
     orb(.211*d,1.342,.675,.039,.062,.041,o,7)
   }
   orb(0,1.33,.491,.259,.306,.239,c,12)
   orb(0,1.365,.675,.154,.196,.136,l,14)
   orb(0,1.361,.798,.034,.058,.037,c)
   box(0,1.286,.792,.083,.017,.019,o)
   box(0,1.094,.768,.088,.256,.103,o,0,.22)
   orb(0,1.553,.689,.047,.087,.035,c,7)
   for(let d of sides){
     box(.061*d,1.399,.792,.075,.016,.022,0x48372b)
     box(.067*d,1.426,.788,.083,.012,.021,o,0,0,d*.082)
   }
 }
 function lions(){
   const g=brush(k,m.solid,true),p=brush(k,t)
   const x=122.536,z=6.438
   g.group(x,.244,z,0,()=>{
     g.box(0,.276,0,1.861,.583,3.885,0xada38f)
     g.box(0,.606,0,1.968,.117,3.984,0xb9ae9e)
     g.group(0,.669,0,0,()=>sphinx(g,1))
   })
   plaque(p,6,x,.575,z+1.949,.818,.315)
   plaque(p,4,127.095,1.477,49.338,1.467,.564,PI)
   plaque(p,13,132.945,1.474,49.338,1.367,.527,PI)
   g.done();p.done()
 }
 function coffin(g,x,y,z,h,c,r){
   const width=h*.219
   const bands=[[0,.58,.478],[.124,.602,.472],[.431,.64,.438],[.664,.754,.453],[.74,.83,.444],[.807,.772,.436],[.897,.491,.371],[.947,.433,.366],[.991,.315,.219],[1,.102,.071]]
   g.turn(x,y,z,bands.map(([q,w,d])=>[q*h,w*width,d*width]),c,11)
   if(k.eco)return
   for(let i=0;i<4;i++){
     const a=.132+i*.155,t=width*(.648+.092*i/3)
     g.box(x,y+h*a,z+.447*width,1.129*t,.015*h,.043,i%2?r:gold)
   }
   g.box(x,y+h*.394,z+.459*width,.057,h*.681,.033,r)
   g.orb(x,y+h*.872,z+.347*width,.307*width,h*.086,.197*width,gold,9)
   for(let side of sides){
     g.box(x+width*.374*side,y+h*.802,z+.366*width,.072,h*.22,.052,r,0,.159,.201*side)
     g.box(x+width*.147*side,y+h*.891,z+.529*width,.065,h*.009,.019,black)
   }
 }
 function urn(g,x,y,z,h,tone,code=0){
   const d=(.148+.057*(code%4))*h
   const profiles=[
    [[0,.572],[.147,.832],[.479,1],[.795,.89],[.89,.446],[.956,.371],[1,.457]],
    [[0,.473],[.209,.728],[.53,.905],[.612,1],[.678,.47],[.934,.355],[1,.421]],
    [[0,.359],[.346,.642],[.554,.788],[.871,.943],[1,1]],
    [[0,.683],[.211,.934],[.698,.954],[.928,.87],[.967,1],[1,1]]
   ]
   g.turn(x,y,z,profiles[code%4].map(([q,w])=>[q*h,w*d]),tone,k.eco?6:9)
   if(!k.eco){
     const [_,w]=profiles[code%4].at(-1)
     g.turn(x,y,z,[[h*.954,d*w],[h*.99,d*w*1.04],[h*1.01,d*w*.872]],gold,9,false)
   }
 }
 function cabinets(start,end){
   const g=brush(k,m.solid),a=brush(k,m.art),e=brush(k,m.bright),v=brush(k,m.case)
   for(let [x,z,w,d,i] of cases.slice(start,end)){
     const direction=i>=7?PI:0,H=i%5===0?3.361:3.061
     for(const o of [g,a,e,v])o.group(x,0,z,direction,()=>{
       const b=d*.483
       if(o===v){
         o.quad(0xffffff,[-w/2,.243,b],[w/2,.243,b],[w/2,H,b],[-w/2,H,b]);return
       }
       if(o===e){
         o.box(0,H-.065,-.091,w-.316,.063,d*.474,0xffecb9)
         o.box(0,.351,-.01,w-.076,.032,d-.059,0xead7b4)
         return
       }
       if(o===a){
         if(i===1||i===3||i===10||i===14){
           const id=i===1?16:i===3?15:i===10?13:12
           const W=min(1.341,(w-.678)/2),lo=.937
           o.panel(0xfff4df,id,[-W,lo,-.222],[W,lo,-.222],[W,lo+1.552,-.222],[-W,lo+1.552,-.222])
         }
         return
       }
       g.box(0,.18,0,w,.334,d,black)
       g.box(0,H+.109,0,w,.213,d,slate)
       const back=[0x544a42,0x604c3c,0x223943,0x5a4439,0x364245][i%5]
       g.box(0,H*.5+.089,-b,w,H-.155,.094,back)
       for(let s of sides){
         g.box(s*(w*.5-.038),H*.51,0,.083,H,d,slate)
         g.box(s*(w*.5-.088),.234,b,.051,.27,.083,cornice)
       }
       for(let j=1;j<ceil(w/1.851);j++)g.box(w*(j/ceil(w/1.851)-.5),H*.54,b+.017,.023,H-.261,.038,0x202728)
       const artifacts=i===1||i===3||i===10||i===14
       const n=artifacts?2:i%3===0?4:i%3===1?3:5
       for(let j=0;j<n;j++){
         const a=(j-(n-1)*.5)/n,u=w*(artifacts?a*1.45:a)
         const label=[0xccab6b,0xebdeb8,0xc7beb1][(i+j)%3]
         const f=.38+(i*3+j*13)%5*.128
         if(!artifacts){
           if((i+j)%6===0||i===2&&j<3){
             coffin(g,u,.372,.007,1.766+R()*.373,j%2?0xd2ad63:0x9e8359,i%2?0x274957:0x5d2c22)
           }else{
             const under=.341+.087*((i+j)%5)
             g.box(u,.362+under*.5,-.021,min(.563,.79*w/n),under,d*.636,back)
             urn(g,u,.367+under,.022,f+.118,[0xb68960,0x9ac1ab,0xbd7644,0xd7cdb2,0x628489][(j+i)%5],(i+j)%4)
           }
         }
         g.box(u,.479,b-.129,.268,.131,.027,label,0,-.355)
         g.box(u,.425,b-.165,.059,.126,.054,black)
       }
     })
   }
   g.done();e.done();v.done();a.done()
 }
 function marshBowl(g){
   // The published diameter is 205 mm. Tilt the shallow body in a
   // brass cradle so the silver-and-gold marsh design catches the light.
   const C=cos(.961),S=sin(.961)
   const point=(x,y,z)=>[x,.167+y*C-z*S,y*S+z*C]
   const bowl=(t,r,y)=>point(r*cos(t),y,r*sin(t))
   const profile=[[.001,0],[.035,.002],[.067,.011],[.092,.031],[.1025,.053],[.098,.055],[.087,.033],[.064,.018],[.031,.009],[.001,.008]]
   for(let j=0;j<28;j++){
     const a=TAU*j/28,b=TAU*(j+1)/28
     for(let i=1;i<profile.length;i++){
       const p=profile[i-1],q=profile[i]
       const col=i===5?0x998561:i===7||i===8?0xb9aa7b:i>5?0x575950:0x414849
       g.quad(col,bowl(a,...p),bowl(a,...q),bowl(b,...q),bowl(b,...p))
     }
     if(j%2===0){
       g.quad(0x645436,bowl(a,.053,.017),bowl(b,.064,.019),bowl(b+.041,.084,.033))
       g.quad(0x81703e,bowl(a,.05,.017),bowl(b-.078,.052,.021),bowl(a-.067,.079,.033))
     }
   }
   for(let d of sides){
     g.bar(d*.052,.016,-.025,d*.052,.147,-.046,.005,gold)
     g.bar(d*.052,.071,-.027,d*.052,.128,.097,.005,gold)
   }
   g.box(0,.012,-.012,.137,.019,.13,slate)
 }
 function statues(){
   const g=brush(k,m.solid),cl=brush(k,m.case),p=brush(k,t)
   for(let [x,z,w,d,i] of pedestals){
     const b=i===8?.491:i===9||i===10?.809:.961
     g.box(x,b/2,z,w,b,d,i%2?0x9e8c74:0x716658)
     g.box(x,b-.059,z,w+.056,.114,d+.066,cream)
     g.box(x,.057,z,w+.052,.113,d+.065,black)
     if(i===3||i===7){
       g.group(x,b,z,i===3?PI*.5:0,()=>{
         if(i===3)sphinx(g,.215,true)
         else marshBowl(g)
       })
       plaque(p,i===3?8:9,x,b-.228,z+d/2+.022,.724,.272)
     }else if(i===5){
       // Recumbent Anubis. The raised muzzle, haunches and long
       // pointed ears stand clear of the body in profile.
       g.group(x,b,z,PI*.5,()=>{
         g.box(0,.032,0,.187,.064,.681,0xba9974)
         g.orb(0,.107,-.064,.067,.065,.226,0xdab993)
         g.orb(0,.174,.068,.062,.105,.067,stone)
         g.orb(0,.236,.122,.049,.052,.049,stone)
         g.orb(0,.248,.166,.037,.033,.068,stone)
         for(let s of sides){
           g.orb(.052*s,.101,-.193,.031,.062,.074,stone)
           g.box(s*.047,.086,.157,.031,.034,.233,0xcda77c)
           g.turn(.036*s,.261,.109,[[0,.022],[.079,.019],[.119,.001]],0xdab994,8)
         }
       })
       plaque(p,7,x,b-.229,z+d/2+.021,.731,.271)
     }else if(i===8||i===9){
       coffin(g,x,b+.024,z,i===8?2.152:1.383,0x97744e,0x203943)
     }else{
       for(let j=-1;j<=1;j++)urn(g,x+j*w*.286,b+.019,z,.377+.341*R(),hue(),(i+j+4)%4)
     }
     if(i<=7){
       const h=i===7?.631:i===3?.782:1.227
       cl.box(x,b+h*.5+.009,z,w-.103,h,d-.074,0xf4ffff)
       for(let j of sides)for(let l of sides){
         g.box(x+(w-.103)*.5*j,b+h*.5,z+(d-.074)*.5*l,.009,h,.009,slate)
         if(j===1)g.box(x,b+h,z+(d-.074)*.5*l,w-.093,.009,.008,slate)
         if(l===1)g.box(x+(w-.103)*.5*j,b+h,z,.009,.009,d-.074,slate)
       }
     }
   }
   g.done();cl.done();p.done()
 }
 k.phases(room,perneb,function sakhmet(){seated(-1)},function secondLioness(){seated(1)},lions,
   function firstCases(){cabinets(0,7)},function secondCases(){cabinets(7,14)},
   function thirdCases(){cabinets(14,19)},function fourthCases(){cabinets(19,23)},statues)
}
const routes=[
 [[31.627,68.792],[35.981,68.792],[36.545,67.602],[36.545,57.932],[37.901,56.808],[101.439,56.808],[115.923,56.791],[117.819,54.841],[117.819,45.52]],
 [[129.714,48.585],[130.328,51.885],[130.328,56.715],[118.879,56.715]],
 [[35.947,75.864],[83.229,75.864]],
 [[117.352,45.187],[119.89,45.31],[126.041,45.971],[134.771,45.771],[145.175,45.724],[145.271,42.525],[145.271,6.737]],
 [[115.579,40.827],[115.379,3.077],[117.734,2.89]],
 [[124.591,30.698],[123.825,18.523],[124.947,10.414]],
 [[138.032,9.801],[138.742,21.637],[138.154,31.822]]
]
window.MetAncients={build,block,routes,bases:[...walls,...cases,...pedestals]}
})()
