'use strict'
// Stationary extras share the street actor renderer, textures, shadows and
// hard cap. A seat belongs to its streamed furnishing or landmark, never to
// a separate crowd grid. Coordinates and angles are metres / radians.
;(()=>{
const {cos,sin,PI,min,max,round,abs,imul}=Math
const H=PI*.5
function seed(x,z){
 let n=imul(round(x*100),19349663)^imul(round(z*100),73856093)
 n=imul(n^(n>>>16),0x7feb352d)
 n=imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
// Local coordinates mirror the placement rules in the corresponding
// landmark. Feet and seats are referenced separately to the paving datum.
function parkSeats(name,bench){
 if(name==='union'){
   for(const [x,z,yaw] of window.Landmarks?.union?.benches||[])bench(x,z,yaw,.032,.4895)
   for(const deg of [230,270,310]){
     const a=deg*PI/180
     bench(-.3+8.44*cos(a),64.6+8.44*sin(a),-a-H,.032,.492,.349,77)
   }
 }
 if(name==='washington'){
   for(let i of [5,9,13,17,21,26,30,34,38,42,46,50,56,60,64,68,72,87,91,95]){
     const a=i*PI/54
     bench(.7+32.18*cos(a),56.1+32.18*sin(a),-H-a,.019,.4925)
   }
   for(let s of [-1,1])for(let z of [7.4,13.6,19.8])bench(.5+s*13.46,z,-s*H,.012,.4925)
 }
 if(name==='lincoln')for(let s of [-1,1])for(let x of [-50.55,-36.8,34.7]){
   bench(x-.86,23.65*s,s>0?PI:0,1.57,2.002)
   bench(x+.86,23.65*s,s>0?PI:0,1.57,2.002)
 }
 if(name==='duffy')for(let [x,z] of [[-5,14],[5.9,17.5],[1.3,-17.7],[10.5,65.2],[18.38,92.4]]){
   for(let i=-2;i<=2;i++){
     const d=1.96*i,s=i%2?-1:1
     bench(x-14.66423806+cos(.239)*.526*s+sin(.239)*d,z+18.08058137-sin(.239)*.526*s+cos(.239)*d,.239+s*H,.033,.5145)
   }
 }
}
// Pairs talking at the edge of a fountain, reading posters or shopping.
// Each mark is the midpoint and the direction of the shared sight line.
const pauses={
 union:[
   [-34.9,-100.34,PI,.032,1],[-18.89,-100.43,PI,.032,1],[-7.05,-100.46,PI,.032,1],
   [13.15,-100.61,PI,.032,1],[20.93,-100.47,PI,.032,1],[31,-91.48,0,.032,1],
   [-57.91,-86.99,-H,.032,1],[-57.86,-65.26,-H,.032,1],[-57.93,-40.92,-H,.032,1],
   [-57.98,-17.82,-H,.032,1],[-57.85,13.92,-H,.032,1],[-57.87,30.79,-H,.032,1],
   [-11.22,79.95,-.26,.032],[8.58,92.55,2.17,.032]
 ],
 washington:[[-12.21,50.18,1.18,.019],[6.72,42.99,-.36,.019],[16.64,60.44,-1.92,.019],
   [-6.7,68.64,2.25,.019],[-4.74,15.32,2.51,.012],[8.37,19.9,-1.85,.012]],
 rockefellerPlaza:[[49.52,-2.11,-1.86,.302],[49.75,-9.51,-1.39,.302],[44.07,-6.88,-1.58,.302]],
 lincoln:[[8.27,-2.39,-1.23,1.58],[-3.02,7.55,2.56,1.58],[-30.22,-7.14,-H,1.57,1],
   [28.68,14.1,H,1.57,1],[-8.49,-19.35,PI,1.58]],

}
// Sight lines follow each landmark's actual frame. For Madison Square the
// park and its two pedestrian plazas use the Flatiron survey coordinates.
const streetScenes={
 villageWest15({watch,talk}){
   watch(-5.827,-2.374,-5.217,-2.335,'browse',.076)
   talk(-2.921,-6.683,4.142,2)
   watch(-8.754,1.989,-8.157,2.634,'view',-.231)
   watch(-7.095,7.997,-6.174,6.963,'pair',-.142)
   talk(-.662,13.637,-.51,2)
 },
 villageWest19({watch,talk,door}){
   // The first visitor reads the framed bill beside the stair. Leave
   // room for the staff doors, then bend back toward the shop window.
   door([
     [28.131,25.09,-.967,-.209,5,'folded'],
     [28.478,23.974,.529,-.164,1,'phone'],
     [27.685,22.278,2.147,.268,3],
     [28.238,21.435,-.427,-.15,8],
     [27.431,19.792,.753,.139,0,'pockets']
   ],2)
   watch(28.65,29.431,27.156,29.847,'browse',.066)
   talk(29.289,33.417,1.414,2)
   talk(32.733,31.716,-1.594,2)
   watch(32.171,22.657,27.598,26.183,'pair',-.142)
 },
 mulberry({watch,talk,line}){
   watch(-6.61,-23.531,-7.534,-23.766,'pair',.047)
   talk(-6.441,-8.759,1.512,2)
   line(-6.198,2.162,-6.149,7.138,4,.817)
   watch(-6.361,14.695,-7.539,14.771,'view',.093)
   talk(-6.527,30.054,1.511,2)
   watch(-6.532,42.597,-7.638,42.784,'browse',.037)
   talk(6.714,-29.641,-1.535,2)
   watch(6.655,-21.815,7.688,-22.11,'pair',-.027)
   watch(6.458,-7.154,7.562,-7.041,'browse',.062)
   talk(6.332,1.919,-1.498,2)
   watch(6.392,7.105,7.642,7.031,'view',-.184)
   talk(5.746,16.238,-1.605,2)
   watch(6.294,36.714,-7.354,30.563,'pair',-.089)
 },
 memorial({watch}){
   // Leave the full path outside each parapet free. People reading the
   // inscriptions stand singly or in quiet pairs facing the bronze panels.
   for(const [x,z,turn,stops] of [
     [-67.75,-36.6,0,[[24.72,2],[17.81,1],[8.18,2],[-10.35,1],[-22.48,1]]],
     [-67.75,-36.6,1,[[-24.77,1],[-18.16,2],[-2.07,1],[8.13,1],[19.68,2]]],
     [-67.75,-36.6,2,[[-25.37,1],[-18.63,2],[-8.72,1],[-2.25,2],[4.17,1],[12.143,1],[19.83,1],[22.5,2]]],
     [-67.75,-36.6,3,[[-22.36,1],[-14.66,2],[-6.67,2],[3.28,1],[8.532,1],[17.37,2],[23.404,1]]],
     [-1.48,65.01,0,[[23.41,1],[13.53,2],[1.19,1],[-9.66,2],[-17.72,1],[-22.662,1]]],
     [-1.48,65.01,1,[[-21.79,2],[-12.44,1],[4.57,1],[21.61,2]]],
     [-1.48,65.01,2,[[18.68,1],[11.71,1],[-4.12,2],[-21.96,1]]],
     [-1.48,65.01,3,[[-22.07,2],[-11.341,1],[-5.83,1],[2.65,2],[10.26,1],[16.38,1],[24.152,2]]]
   ]){
     const a=turn*PI*.5,c=cos(a),s=sin(a)
     for(const [offset,n] of stops){
       const u=x-offset*s,v=z+offset*c,d=29.981+.081*sin(offset)
       watch(u+c*d,v+s*d,u+c*27.48,v+s*27.48,n===2?'quiet':'view',.315+.073*cos(offset))
     }
   }
 },
 rockefellerPlaza({talk,watch,tour}){
   // Opposite the skaters, leave a clear sight line at the stair head.
   watch(48.602,-12.818,30.601,-8.616,'pair',.102)
   watch(48.489,-7.931,21.581,-5.791,'view',.081)
   watch(48.364,-4.53,33.952,-6.636,'photo',.121)
   watch(48.553,.248,30.597,-6.093,'pair',.138)
   talk(14.816,1.021,-1.559,2)
   watch(14.939,-4.828,31.942,-6.785,'pair',.149)
   watch(14.924,-9.149,33.499,-4.476,'view',.164)
   talk(14.71,-13.631,-1.694,3)
   tour(5.423,-10.223,1.412,4)
   watch(5.972,-2.473,-8.607,-5.636,'photo',-.348)
   talk(5.721,6.361,.653,2)
   // Groups face the fountain basins, outside the seated visitors.
   watch(58.912,-9.348,57.561,-6.528,'pair',.145)
   talk(65.61,-9.346,.184,2)
   watch(74.349,-9.389,76.272,-5.612,'view',.194)
   watch(85.639,-9.31,85.631,-6.32,'pair',.138)
   talk(99.695,-9.465,-.159,2)
   watch(105.027,-9.413,102.894,-5.861,'photo',.119)
   talk(56.881,-1.702,-3.176,2)
   watch(67.934,-1.702,66.916,-5.575,'pair',.176)
   talk(79.785,-1.762,3.06,2)
   watch(89.622,-1.762,92.07,-5.511,'view',.143)
   talk(97.147,-1.719,3.214,2)
 },
 macdougal({talk,watch,line}){
   // Club arrivals line the wall on the high side of Minetta Lane. Keep
   // the recessed stairs and the pavement tables north of them clear.
   line(-6.178,-15.42,-6.274,-7.96,5,.872)
   talk(-6.744,-9.458,1.604,2)
   watch(-6.86,-12.413,-7.574,-12.908,'browse',.073)
   talk(-6.427,-35.317,1.576,2)
   watch(-6.522,-41.95,-7.873,-42.235,'pair',.067)
   watch(6.814,-31.582,7.486,-31.45,'browse',.041)
   line(6.868,-27.807,6.919,-31.917,3,.855)
   talk(7.031,-7.784,-1.573,2)
   watch(-6.627,-114.522,-7.982,-114.137,'pair',.016)
   talk(-6.491,-108.261,1.513,2)
   watch(-6.502,-101.292,-7.94,-101.576,'browse',.083)
   talk(-6.539,-87.836,1.589,2)
   watch(-6.486,-77.114,-7.84,-77.388,'pair',.075)
   talk(8.091,-114.673,-1.526,2)
   watch(8.011,-104.493,8.99,-104.726,'browse',.079)
   line(8.021,-91.779,8.133,-97.213,3,.864)
   talk(8.007,-75.47,-1.536,2)
 },
 stmarks({talk,watch,line}){
   // Short queues bend toward the restaurants on the north sidewalk.
   // The opposite kerb has trees, so small groups stay in the gaps.
   talk(13.763,-5.603,3.101,2)
   watch(16.932,-7.898,17.27,-8.703,'browse',.078)
   line(21.572,-7.967,28.02,-7.86,4,.893)
   talk(26.545,-7.982,.047,2)
   watch(31.732,-7.985,31.671,-9.218,'pair',.063)
   talk(35.516,-5.527,3.205,2)
   talk(46.337,-7.962,-.105,2)
   watch(51.559,-5.62,43.654,-8.17,'view',-.147)
   line(56.347,-5.595,53.54,-5.78,3,.876)
   watch(62.693,-7.892,62.912,-8.931,'browse',.077)
   talk(16.199,5.795,.078,2)
   talk(24.785,5.517,.046,2)
   watch(36.392,5.577,36.174,8.84,'pair',-.068)
   talk(45.774,5.772,.016,2)
   watch(55.268,5.68,57.83,7.986,'view',-.115)
   talk(-2.716,-5.491,3.062,2)
   watch(-15.946,-7.899,-15.539,-8.936,'pair',.068)
   line(-21.121,-5.637,-28.847,-5.859,4,.904)
   watch(-35.971,-7.903,-35.581,-9.308,'browse',.093)
   talk(-45.734,-7.875,-.029,2)
   line(-54.44,-5.474,-52.011,-5.794,3,.885)
   watch(-59.817,-7.978,-60.216,-9.211,'pair',.076)
   talk(-71.315,-5.464,3.126,2)
   talk(-15.665,5.785,.027,2)
   talk(-45.683,5.607,.009,2)
 },
 christopher({talk,watch,line}){
   // Groups meet along the diagonal storefront. Leave the threshold
   // open and put the visitor looking up at the sign across the street.
   line(-3.787,-7.75,-.56,-10.826,4,.889)
   talk(-1.319,-10.316,.737,2)
   watch(.744,-12.537,-.627,-13.827,'pair',.074)
   talk(-8.862,-3.279,.818,2)
   watch(-11.374,-.972,-12.531,-2.048,'browse',.091)
   talk(-14.389,2.133,.809,2)
   watch(8.943,-3.503,-4.578,-8.454,'photo',-.216)
   watch(5.864,-.578,-4.578,-8.454,'pair',-.183)
 },
 apollo({talk,watch,line}){
   // The marquee, ticket windows and neighbouring Victoria entrances
   // face south. Keep the centre approach and street tree wells clear.
   line(-1.256,32.815,5.063,32.838,6,.918)
   talk(5.474,32.843,.068,2)
   watch(10.339,32.857,10.419,30.267,'pair',.081)
   talk(-10.674,32.873,-.064,2)
   line(-15.977,32.828,-10.064,32.712,4,.922)
   watch(-6.926,36.523,.071,30.48,'view',-.434)
   talk(-13.717,36.39,3.136,3)
   watch(7.471,36.386,.118,30.42,'photo',-.512)
   talk(14.492,36.314,3.16,2)
   watch(-18.473,55.592,1.176,30.528,'photo',-.271)
   talk(-22.242,55.983,.117,2)
 },
 radioCityMusicHall({talk,watch,line}){
   line(-54.423,22.782,-54.251,25.241,6,.875)
   watch(-54.208,14.666,-52.891,14.342,'pair',.082)
   talk(-54.105,8.722,-1.598,2)
   talk(-57.656,10.021,1.602,2)
   watch(-57.716,18.11,-53.579,24.301,'view',-.292)
   talk(-57.758,24.474,1.494,2)
   watch(-57.737,28.543,-52.544,26.501,'photo',-.411)
   watch(-50.401,33.72,-50.482,32.043,'pair',.065)
   line(-43.732,33.689,-37.557,33.448,4,.924,.76)
   talk(-36.682,33.688,.012,2)
   watch(-30.993,33.715,-30.889,31.727,'view',-.11)
   talk(-26.931,33.431,.065,2)
 },
 theatres({talk,watch,line}){
   // Shubert Alley. Shop windows and posters on the two walls; leave the
   // middle of the passage and the three circular bollards unobstructed.
   talk(56.929,-9.483,1.549,3)
   watch(56.792,-5.037,55.31,-4.818,'pair',-.082)
   watch(63.827,-6.34,65.81,-6.018,'browse',.046)
   talk(63.759,-1.797,-1.438,2)
   watch(56.833,1.426,55.16,1.753,'view',-.047)
   line(56.636,9.435,56.21,14.78,4,.862)
   watch(64.12,9.687,65.875,9.435,'pair',-.061)
   watch(56.882,14.195,55.16,13.791,'browse',.093)
   talk(63.645,18.332,-1.52,3)
   talk(56.787,20.291,1.613,2)
   watch(63.726,22.466,66.12,22.419,'view',-.08)
   watch(56.721,26.275,55.138,26.619,'pair',-.09)
   watch(56.79,30.588,63.219,18.651,'photo',-.22)
   watch(64.038,30.012,65.914,30.729,'browse',.103)
   talk(63.988,34.776,-1.615,3)
   line(56.638,36.449,56.09,40.697,3,.981)
   talk(56.85,40.731,1.611,2)
   watch(64.26,40.711,65.94,39.997,'pair',-.097)
 },
 plaza({talk,watch,line}){
   // Glass-store visitors gather on the upper landing, with space to
   // walk between both groups and through each leaf of the front door.
   watch(43.372,-19.24,48.471,-15.45,'photo',-.377)
   talk(45.988,-19.724,-.606,3)
   watch(45.075,-17.41,48.477,-15.45,'pair',-.426)
   watch(43.335,-13.151,49.102,-15.38,'view',-.378)
   line(47.146,-12.218,48.446,-16.737,3,.88)
   talk(44.05,-10.711,.812,2)
   talk(58.449,-25.439,1.822,2)
   watch(58.67,-5.613,55.49,-15.45,'pair',-.173)
   talk(44.703,-30.441,1.206,2)
   // Guests are set on the hotel steps, off the service lane.
   watch(-45.215,-20.802,-23.61,-18.306,'pair',-.058)
   watch(-44.84,-16.539,-26.542,-15.71,'luggage',.021)
   watch(-44.79,-11.51,-29.79,-11.143,'pair',-.022)
   talk(-45.379,-5.244,1.647,2)
   talk(-45.447,-28.124,1.477,3)
   watch(38.964,-29.663,47.81,-14.68,'photo',-.23)
   talk(38.844,-24.957,-1.372,2)
   watch(38.965,-13.486,45.617,-9.688,'pair',-.157)
   watch(39.013,-8.521,44.267,-13.761,'view',-.193)
   talk(38.843,-1.776,-1.65,2)
   watch(38.658,5.148,44.75,6.562,'pair',.046)
 },
 pulitzer({watch,talk}){
   watch(-21.996,-22.411,-36.7,-9.621,'view',-.257)
   talk(-22.021,-14.118,1.634,2)
   watch(-22.108,-11.441,-37.212,-7.927,'photo',-.315)
   watch(-22.017,-4.112,-38.152,-7.504,'pair',-.16)
   talk(-21.98,3.175,1.47,2)
   // On the avenue edge, pause in the gaps between the uprights.
   // The east-west approach at the south end stays open.
   talk(19.652,-25.326,-1.423,2)
   watch(22.298,-18.614,39.693,-6.382,'pair',-.203)
   watch(19.594,-12.578,-.504,-5.132,'photo',-.239)
   talk(22.243,-6.588,-1.768,2)
   watch(19.649,-3.423,.072,-4.708,'pair',-.143)
   talk(19.658,6.171,1.56,2)
   watch(22.269,8.389,40.47,11.934,'view',-.106)
   talk(19.341,13.683,.097,3)
   watch(21.974,16.054,-4.113,7.367,'photo',-.083)
 },
 cityHall({talk,watch,tour}){
   tour(-7.659,28.194,.144,4)
   watch(4.229,29.357,.678,13.639,'pair',-.342)
   watch(-12.744,33.922,.141,8.444,'photo',-.312)
   talk(9.718,32.859,-1.981,3)
   watch(-.476,42.2,.382,9.778,'view',-.284)
   talk(-16.256,42.409,1.748,2)
   watch(14.272,28.574,8.1,14.86,'view',-.342)
 },
 civicPark({talk,watch}){
   talk(-5.782,-5.351,.971,2)
   watch(5.674,5.516,.14,.29,'pair',-.094)
   watch(-11.432,-.132,-.11,.29,'photo',-.098)
   talk(10.799,-4.034,-1.177,2)
 },
 seaport({talk,watch}){
   // The river rail on the long western boardwalk faces the bridges.
   watch(-35.784,27.931,-61.469,22.842,'pair',-.066)
   watch(-35.637,15.664,-48.364,-9.924,'photo',-.094)
   watch(-35.294,9.743,-47.394,12.239,'view',.084)
   talk(-35.243,34.225,1.394,3)
   watch(-35.677,48.358,-69.571,62.412,'pair',.042)
   talk(-29.061,28.261,-1.683,2)
   watch(-29.021,38.429,-27.34,38.32,'browse',.084)
   talk(-29.145,19.943,-1.544,3)
   talk(-35.359,-13.462,1.561,2)
   watch(-35.167,-24.701,-58.235,-17.638,'pair',.065)
 },
 central({talk,watch,line}){
   // Ticket windows face the main floor from its south wall. The two
   // shuttered openings on each bank and the central passage stay clear.
   for(const side of [-1,1]){
     for(const [window,n] of (side<0?[[1,2],[4,4],[6,2],[9,3],[10,1]]:
         [[1,3],[3,2],[5,3],[6,2],[7,2],[9,4]])){
       const x=side*(17.05+1.925*(window-5))
       line(x,5.781,x,6.723,n,.907)
     }
     // Leave room to step back from the ticket line and read the line,
     // destination and track number on the elevated boards.
     const d=side<0?-.21:.28
     watch(side*14.433,1.524+d,side*16.732,6.89,'schedule',-.372)
     watch(side*17.417,-.394+d,side*17.139,6.89,'pair',-.278)
     watch(side*20.973,2.843+d,side*23.021,6.89,'schedule',-.423)
     watch(side*21.422,.786+d,side*23.756,6.89,'pair',-.331)
     watch(side*24.359,-1.459+d,side*23.756,6.89,'schedule',-.306)
     talk(side*26.324,.41+d,side>0?-1.72:1.069,side<0?3:2)
   }
   // Ask for directions, regroup under the clock, wait for an arrival.
   line(-2.995,-9.864,.021,-10.386,2,.886)
   line(2.862,-10.006,-.027,-10.238,3,.912)
   watch(1.051,-7.367,.012,-10,'pair',-.236)
   watch(-1.175,-7.317,-.68,-9.981,'meet',-.153)
   watch(.732,-12.926,-.23,-10,'pair',-.209)
   watch(-1.335,-12.623,0,-10,'meet',-.038)
   talk(5.965,-11.306,-1.815,3)
   talk(-8.084,-9.752,1.584,2)
   watch(-11.673,-9.162,-1.071,-9.97,'schedule',-.208)
   talk(-14.597,-8.157,1.011,3)
   watch(-16.572,-13.653,-4.116,-22.299,'view',-.168)
   watch(12.391,-9.578,.145,-10.512,'schedule',-.149)
   talk(14.71,-7.739,-1.21,2)
   talk(23.847,-8.13,-1.223,3)
   watch(23.072,-13.55,.27,-10.351,'pair',-.101)
   // Gate approaches. Keep the active 29 / 30 portals free.
   watch(-16.721,-20.297,-16.58,-26.662,'pair',-.198)
   watch(-18.493,-19.977,-16.35,-26.512,'schedule',-.21)
   talk(-11.483,-19.481,.572,3)
   talk(-1.111,-19.881,.991,2)
   watch(1.141,-18.173,1.853,-26.789,'meet',-.27)
   watch(7.78,-19.419,7.65,-26.115,'pair',-.189)
   talk(16.366,-20.157,.281,2)
   watch(18.862,-20.173,20.19,-26.551,'meet',-.112)
   watch(-19.271,-25.24,-18.783,-26.772,'view',-.085)
   watch(15.043,-25.366,15.788,-26.812,'pair',-.095)
   talk(25.562,-19.824,-1.245,3)
 },
 astor({talk,watch,line}){
   // On the west side of the bow tie the windows, theatre entrance
   // and gift shop run almost due north. The two curb cuts and the
   // sitting bench at 8.41 m are reserved for through traffic.
   talk(49.116,-25.72,1.382,3)
   watch(49.148,-22.49,46.791,-22.864,'browse',.096)
   watch(53.114,-20.23,76.4,-36.3,'photo',-.39)
   watch(48.982,-17.09,46.79,-17.56,'pair',.079)
   talk(52.948,-14.93,-1.426,2)
   watch(48.962,-10.93,46.79,-10.65,'browse',.149)
   talk(49.149,-7.758,1.572,3)
   watch(52.818,-6.961,73.03,17.26,'pair',-.217)
   watch(48.859,-4.144,46.72,-3.789,'view',-.138)
   line(49.23,-.886,48.23,-6.42,4,.936)
   watch(52.867,1.281,78.021,32.412,'photo',-.378)
   talk(49.112,5.349,1.691,2)
   watch(48.816,8.959,46.476,9.238,'browse',.133)
   watch(49.247,11.966,46.728,11.791,'pair',.139)
   talk(53.203,12.732,-1.267,2)
   watch(48.86,14.245,46.79,14.332,'browse',.079)
   talk(49.036,17.801,1.321,3)
   watch(53.498,16.484,75.11,52.42,'photo',-.339)
   watch(54.916,21.683,75.11,52.42,'pair',-.206)
   watch(48.932,22.721,46.784,22.124,'pair',.151)
   talk(55.65,25.59,-1.286,3)
   talk(49.214,26.751,1.436,2)
   watch(55.612,29.932,74.61,61.273,'photo',-.265)
   watch(49.042,29.14,46.91,29.729,'view',-.228)
   watch(55.175,31.138,72.26,49.2,'view',-.154)
   // The opposite edge of the pedestrian island. Visitors look up
   // across Seventh Avenue and step back for a full-height portrait.
   watch(72.276,-24.79,54.22,-8.26,'pair',-.286)
   talk(72.179,-17.89,1.568,3)
   watch(71.776,-10.52,47.201,12.754,'photo',-.326)
   talk(71.828,-5.53,.021,2)
   watch(72.119,2.12,52.44,38.31,'pair',-.314)
   talk(71.386,11.271,.487,3)
   watch(71.575,15.297,57.294,77.632,'photo',-.316)
   talk(71.938,20.732,1.69,2)
   watch(72.141,26.98,57.741,65.48,'pair',-.226)
   talk(77.312,31.5,2.492,3)
   watch(82.631,32.321,77.184,5.37,'photo',-.31)
   watch(84.428,30.34,76.482,4.721,'view',-.23)
 },
 paramount({talk,watch,line}){
   // The restaurant line bends along the windows. Keep a wide break
   // under the proscenium for people going to the show and hotel.
   talk(34.563,-28.8,1.34,3)
   watch(40.856,-25.779,42.61,-78.08,'photo',-.289)
   line(33.871,-24.31,32.96,-31.2,5,.964)
   watch(34.164,-17.81,31.15,-17.03,'pair',-.096)
   talk(40.987,-15.413,-1.378,2)
   talk(34.541,-12.55,1.734,3)
   watch(33.651,-7.211,31.2,-7.77,'browse',.031)
   watch(40.849,-5.138,49.21,64.32,'pair',-.184)
   talk(34.911,1.392,1.881,2)
   watch(33.612,6.244,31.44,5.43,'view',-.15)
   watch(40.983,10.294,66.92,-21.9,'photo',-.239)
   talk(33.673,10.279,1.475,3)
   watch(33.903,18.999,30.17,18.99,'pair',-.156)
   talk(40.688,20.956,-1.283,2)
   watch(33.874,24.757,30.12,24.37,'browse',.119)
   talk(34.032,27.49,1.45,3)
 },
 edition({talk,watch}){
   // Taxi pick-ups at the E 24th and Madison Avenue entrances.
   watch(-6.53,-14.074,-6.74,-23.17,'luggage',.046)
   watch(-10.986,-13.932,-15.836,-21.27,'phone',.195)
   watch(5.26,-14.102,7.781,-21.33,'view',-.091)
   talk(-16.143,2.023,-1.671,2)
   watch(-16.109,6.618,-25.471,6.487,'luggage',.036)
 },
 madisonSquare({talk,watch,line,handler}){
   // Along Madison, face the clocktower and the two park gateways.
   watch(119.63,-244.31,153.08,-241.32,'pair',-.134)
   talk(119.58,-226.88,1.555,2)
   watch(102.87,-214.063,48.65,-238.4,'view',-.173)
   talk(112.43,-210.11,.42,3)
   watch(119.59,-194.68,92.14,-211.26,'phone',.211)
   watch(116.427,-164.37,150.02,-107.68,'photo',-.352)
   talk(115.262,-147.741,1.672,2)
   watch(107.775,-130.02,149.72,-106.03,'pair',-.292)
   talk(114.35,-120.25,1.368,3)
   watch(116.341,-106.51,147.9,-108.57,'photo',-.376)
   watch(116.317,-86.61,73.29,-97.5,'pair',.046)
   talk(108.91,-65.735,1.587,3)
   watch(116.412,-65.14,103.26,-71.42,'view',-.429)
   // Worth Square faces and the long seating bay on the south side.
   talk(-61.15,-199.05,-1.17,3)
   watch(-56.38,-195.64,-48.3,-188.4,'photo',-.347)
   watch(-56.89,-190.42,-48.3,-188.4,'pair',-.229)
   watch(-46.92,-181.31,-48.3,-188.4,'view',-.25)
   talk(-55.18,-181.21,1.491,2)
   watch(-44.37,-195.38,-48.3,-188.4,'view',-.316)
   talk(-37.07,-185.27,1.26,3)
   watch(-37.18,-190.27,-48.3,-188.4,'photo',-.277)
   watch(-42.66,-170.51,-42.55,-169.62,'phone',.186)
   talk(-47.21,-165.18,.422,2)
   watch(-37.4,-172.12,-18.29,-76.48,'pair',-.11)
   watch(-37.19,-166.49,-10.71,-51.52,'photo',-.245)
   // Meet-up by Jemmy’s Run. Leave both sides of the airlocks free.
   watch(-12.928,-199.781,-7.2,-184.2,'pair',.05)
   talk(-11.026,-190.34,-1.182,2)
   handler(-10.203,-182.787,1.048,1,4)
   watch(-8.81,-174.83,2.01,-173.21,'pair',.097)
   talk(-9.756,-168.71,.764,2)
   watch(-7.417,-163.531,-9.8,-72.1,'photo',-.217)
   talk(-4.66,-160.95,1.661,2)
   talk(-3.637,-152.19,.198,2)
   watch(.197,-182.745,1.57,-180.46,'view',.25)
   watch(7.343,-162.295,7.528,-166.47,'view',.236)
   watch(7.674,-151.527,6.48,-154.38,'photo',.229)
   handler(12.565,-183.61,-.815,-1,1)
   talk(13.762,-179.74,1.041,2)
   watch(17.13,-172.07,7.53,-166.47,'view',.116)
   // Both ends of the Fifth Avenue crossing at West 24th. The two
   // rows leave a corridor around the signal mast and curb ramps.
   watch(-15.797,-158.28,-8.75,-84.27,'pair',-.229)
   talk(-11.049,-151.23,1.479,3)
   watch(-16.116,-148.13,-13.38,-77.62,'photo',-.292)
   talk(-10.734,-144.932,-1.258,2)
   watch(-15.68,-144.89,-13.17,-57.9,'pair',-.307)
   watch(-9.119,-140.262,-30.38,-113.28,'view',-.171)
   talk(-13.868,-138.177,1.453,2)
   watch(-12.513,-136.463,-18.01,-105.89,'photo',-.215)
   talk(-6.566,-136.615,.584,3)
   watch(-8.183,-130.261,-8.71,-47.35,'pair',-.238)
   talk(-5.679,-126.742,-1.115,2)
   watch(-34.734,-145.27,-13.32,-61.6,'photo',-.288)
   talk(-36.508,-143.522,1.019,3)
   watch(-35.012,-140.703,-20.03,-72.312,'pair',-.274)
   talk(-36.624,-135.58,-.466,2)
   watch(-36.882,-123.753,-5.824,-33.12,'view',-.236)
   // Broadway island at 24th. Face the iron prow and the information
   // booth, leaving both through paths and the narrow north tip open.
   watch(-20.24,-119.91,-4.191,-32.12,'photo',-.31)
   talk(-20.247,-116.88,1.771,3)
   watch(-13.77,-120.56,-6.72,-49.43,'pair',-.263)
   watch(-16.1,-117.6,-4.1,-31.3,'photo',-.29)
   talk(-15.645,-112.042,1.12,3)
   watch(-12.66,-106.94,-13.3,-104,'pair',.058)
   line(-14.83,-106.15,-14.33,-104.54,4,.953)
   line(-12.47,-101.31,-12.86,-102.92,3,.956)
   talk(-15.94,-100.3,.914,2)
   watch(-10.37,-98.61,-4.63,-30.57,'photo',-.29)
   watch(-5.22,-84.93,-5.45,-31.12,'pair',-.25)
   talk(-9.71,-68.06,2.034,2)
   // Fifth Avenue side of 200 Fifth. The two entrances and the clock
   // have different clearances. Place queues parallel to the windows.
   talk(-37.83,-119.14,1.93,2)
   talk(-34.124,-117.968,-1.092,2)
   watch(-34.05,-113.36,-9.97,-48.41,'pair',-.219)
   talk(-41.59,-116.25,.974,3)
   watch(-38.01,-111.41,-8.2,-32.33,'photo',-.24)
   watch(-42.73,-108.68,-44.16,-108.23,'browse',.19)
   talk(-41.02,-103.59,-1.21,2)
   line(-40.786,-97.32,-40.976,-99.26,3,.958)
   watch(-41.27,-92.38,-43.12,-92.01,'pair',.09)
   talk(-37.83,-83.13,1.34,2)
   watch(-41.47,-77.81,-43.14,-78.1,'browse',.103)
   talk(-38.05,-65.19,.944,3)
   // Window shopping on the inside of the wide paving on Fifth.
   watch(-42.119,-14.837,-43.184,-14.996,'pair',.127)
   watch(-42.14,16.51,-43.091,16.544,'browse',.103)
   // Visitors turn off the main path just before the Southern Fountain.
   watch(5.18,-117.5,58.6,-115.8,'pair',-.026)
   talk(14.68,-77.04,1.37,2)
   watch(21.94,-66.1,-4.85,-31.57,'photo',-.31)
   // Follow the face of the South Plaza kiosk from the counter.
   line(7.248,-19.364,9.2,-20.108,3,.872)
   talk(4.868,-27.876,2.398,2)
   watch(.463,-32.268,-4.2,-30.3,'photo',-.295)
 },
 mottCanal({talk,watch,line}){
   // Stand on the window side of the narrow streams. The display cases
   // and produce are set forward of the actual building and door line.
   watch(-5.62,-47.32,-7.41,-49.26,'browse',.12)
   watch(-5.767,-41.303,-7.41,-41.178,'pair',.146)
   watch(-5.86,-35.94,-7.46,-36.3,'browse',.171)
   talk(-5.84,-24.19,-1.42,2)
   watch(-5.73,-20.41,-7.5,-20.88,'browse',.224)
   line(-5.95,-5.41,-6.24,-3.15,3,.914,.76)
   watch(-5.85,5.19,-7.47,5.42,'pair',.115)
   talk(-5.91,18.67,1.373,2)
   watch(-5.92,31.99,-8,32.3,'browse',.186)
   watch(-6.02,46.82,-8.1,47.1,'pair',.107)
   watch(6.84,-40.91,7.72,-42.01,'browse',.109)
   watch(6.76,-35.37,7.8,-34.91,'pair',.212)
   watch(6.66,-28.93,7.7,-27.48,'browse',.177)
   talk(6.67,-23.82,1.683,2)
   watch(6.6,-17.91,7.51,-19.34,'pair',.14)
   watch(6.39,-11.22,7.66,-12.89,'browse',.215)
   watch(6.23,12.17,7.58,11.65,'browse',.089)
   talk(6.31,22.04,-1.671,2)
   watch(6.15,33.2,7.65,33.38,'pair',.122)
   watch(6.13,42.2,7.4,42.67,'browse',.139)
 },
 mottBayard({talk,watch,line}){
   watch(-6.47,-24.14,-7.44,-24.39,'pair',.19)
   watch(-6.08,-16.77,-7.17,-17.49,'browse',.169)
   talk(-5.65,-8.23,1.531,2)
   watch(-5.52,5.42,-6.48,5.63,'browse',.193)
   watch(-5.35,15.73,-6.49,15.02,'pair',.114)
   line(-5.32,24.21,-5.5,22.7,3,.928,.76)
 },
 washington({watch,talk}){
   // Small knots of listeners at the piano, and customers admiring the
   // prints on the opposite shoulder of the path.
   watch(4.827,19.41,8.75,16.42,'pair',.039)
   watch(6.425,21.306,8.75,16.42,'photo',.043)
   watch(7.857,21.617,8.75,16.42,'pair',.061)
   watch(10.19,18.94,8.75,16.42,'view',.021)
   watch(-6.883,18.276,-9.54,17.339,'pair',.139)
   watch(-7.55,19.812,-9.54,17.339,'browse',.164)
   // Keep the whole centre of the arch walk clear for moving visitors.
   talk(-5.544,7.71,-.873,3)
   watch(5.72,9.941,6.704,0,'pair',-.281)
   watch(-4.991,11.747,-6.704,0,'photo',-.259)
   talk(-6.235,24.21,2.261,3)
   watch(5.466,25.25,1.51,.5,'photo',-.329)
   talk(9.26,24.386,-1.806,2)
   watch(-10.5,26.928,-2.01,.31,'pair',-.293)
   watch(-5.9,39.818,.7,56.1,'photo',.066)
   talk(10.52,45.71,1.114,3)
   watch(14.88,55.23,.7,56.1,'pair',.035)
   talk(-15.27,60.17,2.719,2)
   watch(4.19,71.09,.7,56.1,'photo',.012)
 },
 mall({talk,watch}){
   // The free aisle between the portrait easel and the walkers. Further
   // along the benches, sight lines lead to the Literary Walk statues.
   watch(5.076,105.824,6.318,103.916,'view',.132)
   watch(5.534,106.719,6.318,103.916,'view',.188)
   watch(-5.009,106.352,-8.65,106.9,'pair',-.176)
   watch(5.081,109.242,9.36,108.6,'photo',-.192)
   watch(-5.08,173.101,-8.75,171.7,'photo',-.298)
   watch(5.058,170.818,9.34,171.7,'pair',-.177)
   talk(5.148,95.836,1.608,2)
   talk(-5.23,97.197,1.364,2)
   talk(5.078,19.78,-1.424,2)
   talk(-5.041,-13.17,1.641,2)
   talk(5.333,-79.4,-1.132,3)
   watch(6.266,-126.38,32.68,-130.64,'pair',-.051)
   talk(-5.036,-144.823,1.727,2)
   talk(-5.027,-180.056,1.299,2)
 },
 perry({talk,watch}){
   watch(69.754,5.057,69.316,10.99,'view',-.148)
   talk(80.96,5.054,3.161,2)
   watch(85.023,4.981,84.741,11.62,'view',-.245)
   watch(94.119,4.927,92.91,12.141,'pair',-.247)
   watch(100.135,4.991,101.16,9.98,'view',-.218)
   watch(8.033,-5.068,7.97,-7.38,'pair',.126)
   watch(18.663,-5.095,19.11,-7.2,'browse',.143)
   watch(-10.385,-5.12,-10.86,-7.42,'browse',.182)
   talk(5.988,7.23,-1.26,2)
   watch(-6.345,13.016,-8.36,12.956,'pair',.114)
 },
 sohoDistrict({talk,watch}){
   // Stand beside the windows, leaving the middle of the entry clear.
   // One conversation opens towards Broome, another towards the road.
   watch(6.86,-82.64,7.92,-82.74,'pair',.095)
   // Look up at opposite façades through gaps in the parked cars.
   watch(4.961,-86.611,-8.06,-101.81,'photo',-.318)
   talk(5.012,-95.412,1.555,2)
   watch(-4.998,-86.273,7.82,-90.116,'pair',-.251)
   watch(6.84,-89.97,7.93,-89.84,'browse',.198)
   talk(-6.838,-80.699,1.594,2)
   watch(-6.95,-94.32,-8.04,-94.096,'pair',.006)
   talk(6.771,-105.865,-1.633,2)
   watch(-6.738,-107.966,7.61,-114.3,'photo',-.331)
   watch(6.908,-119.871,8.15,-119.56,'browse',.152)
   talk(-6.837,-123.142,1.772,2)
   watch(6.787,-136.426,8.15,-136.29,'pair',.056)
   watch(6.849,-68.438,8.03,-68.973,'browse',.171)
   watch(6.799,-66.22,8.02,-66.138,'pair',.121)
   watch(-6.804,-55.34,-8.1,-55.784,'browse',.159)
   talk(6.842,-42.7,-1.628,2)
   watch(-6.782,-34.83,-8.29,-34.594,'pair',-.071)
   talk(-6.787,-12.038,1.645,2)
   watch(6.865,-16.713,8.15,-16.937,'browse',.125)
   // The same cast-iron and retail walks continue towards Prince
   // and Grand, plus the shop rows along Spring and Broadway.
   for(const [x,stops] of [
     [6.82,[-287,-256,-204,-177,43,82,111]],
     [-6.85,[-296,-276,-231,-183,32,67,103]],
     [68.16,[-283,-232,-181,-114,-53,34,89]],
     [81.87,[-261,-202,-135,-71,-17,69,110]],
     [-68.14,[-294,-209,-118,-74,-16,74]],
     [-81.91,[-249,-186,-95,-39,46,94]],
     [148.63,[-288,-234,-181,-134,-92,-48,-17,52,96]],
     [-138.66,[-284,-215,-107,-27,87]]
   ]){
     const side=x< -115||x> -80&&x< -60||x>0&&x<10||x>80&&x<100?1:-1
     for(const z of stops){
       const key=seed(x,z)
       if(key%5<2)talk(x,z,-side*(1.441+.294*(key&255)/255),2)
       else watch(x,z,x+side*1.33,z+.18,key%7<4?'pair':'browse',.112)
     }
   }
   for(const [z,side,xs] of [
     [-306.827,1,[-107,-43,27,56,98,132]],
     [-162.149,-1,[-99,-52,-24,25,106]],
     [-145.843,1,[-114,-35,37,54,127]],
     [.842,-1,[-120,-53,-25,44,116]],
     [19.167,1,[-101,-35,22,94]],
     [126.851,-1,[-99,-28,39,128]]
   ])for(const x of xs){
     if(seed(x,z)%3===1)talk(x,z,side>0?3.017:.092,2)
     else watch(x,z,x-.142,z+side*1.39,x%2?'browse':'pair',.134)
   }
 }
}
// Along each block, u is the signed offset from the avenue and d is
// the distance south. Reserve these points in the same cells as their
// paving. The lateral gaps leave room for the actual racks and shop bays.
const fifthDisplays=[
  [[-17.28,46.26,'pair'],[-17.52,60.1,'talk'],[-17.76,73.93,'pair'],[-12.78,88.3,'view'],
   [-17.76,97.68,'browse'],[9,45.13,'view'],[9.71,62.21,'talk'],[9.48,72.28,'browse'],
   [9.71,89.1,'talk'],[9.71,99.76,'photo']],
  [[-18.23,127.11,'talk'],[-17.52,141.73,'pair'],[-17.52,151.13,'talk'],[-17.76,167.66,'pair'],
   [-17.76,179.29,'talk'],[7.58,124.23,'photo'],[10.19,142.39,'browse'],[9.24,152.69,'view'],
   [9.71,165.55,'talk'],[9.71,180.05,'browse']],
  [[-16.57,204.77,'view'],[-17.52,220.91,'browse'],[-12.78,232.29,'talk'],[-17.52,243.76,'pair'],
   [-17.52,258.59,'talk'],[9.71,209.64,'pair'],[9.71,218.75,'talk'],[9.48,233.84,'photo'],
   [9.48,243.1,'browse'],[9,256.46,'view']],
  [[-18.23,283.42,'browse'],[-15.86,296.99,'talk'],[-12.78,311.72,'view'],[-16.33,322.32,'phone'],
   [-16.57,334.69,'talk'],[9.95,284.3,'pair'],[9.71,296.47,'talk'],[9.48,311.03,'pair'],
   [9.95,324.47,'talk'],[9.24,334.07,'photo']],
  [[-17.28,363.46,'view'],[-17.76,375.74,'talk'],[-17.76,389.17,'browse'],[-17.76,403.97,'talk'],
   [-12.78,413.31,'photo'],[11.14,364.53,'phone'],[9.71,377.92,'browse'],[9.71,387.72,'pair'],
   [9.48,404.5,'talk'],[9.71,415.47,'pair']],
  [[-18.23,442.72,'photo'],[-17.52,457.4,'browse'],[-12.78,466.67,'view'],[-17.28,482.98,'talk'],
   [-17.05,494.97,'browse'],[12.32,443.83,'browse'],[8.77,457.78,'photo'],[10.43,468.42,'browse'],
   [9.71,480.8,'talk'],[9.71,495.44,'pair']],
  [[-18.23,523.37,'browse'],[-17.99,536.22,'pair'],[-12.78,548.01,'view'],[-17.99,559.06,'browse'],
   [-12.78,573.91,'view'],[9.24,534,'phone'],[9.24,549.34,'talk'],[9.24,558.67,'photo'],
   [9.71,571.71,'browse']],
  [[-18.23,603.61,'pair'],[-17.52,612.3,'talk'],[-18.23,628.1,'pair'],[-18.23,637.97,'talk'],
   [-12.78,649.99,'photo'],[12.32,601.48,'browse'],[9.24,612.06,'view'],[9.24,626.26,'talk'],
   [10.43,640.18,'browse'],[10.43,649.65,'talk']],
  [[-17.99,691.4,'talk'],[-17.99,704.41,'pair'],[-18.23,719.63,'talk'],[-18.23,728.96,'pair'],
   [8.29,693.62,'photo'],[9.71,703.2,'browse'],[9,719.88,'view'],[9.48,731.18,'talk']],
  [[-12.78,773.04,'photo'],[-17.99,782.23,'browse'],[-17.99,798.28,'talk'],[-17.99,810.62,'pair'],
   [12.32,761.49,'browse'],[9.95,773.14,'pair'],[9.95,784.14,'talk'],[9.24,796.05,'photo'],
   [9.95,810.81,'browse']],
  [[-18.23,840.98,'talk'],[-17.99,851.51,'browse'],[-12.78,863.72,'talk'],[-12.78,874.37,'photo'],
   [-17.76,889.2,'browse'],[12.32,841.44,'browse'],[8.53,849.27,'pair'],[9,864.82,'talk'],
   [9.24,874.27,'pair'],[9.71,886.97,'talk']]
]
const broadwayDisplays=[
  [[-9.35,12.09,'pair'],[-8.64,27.88,'photo'],[-9.83,38.64,'browse'],[-6.51,52.36,'view'],
   [-9.83,64.54,'talk'],[10.54,14.05,'browse'],[11.49,27.42,'talk'],[6.51,39.86,'view'],
   [11.49,50.59,'browse']],
  [[-11.01,28.85,'pair'],[-10.06,38.64,'talk'],[-8.64,51.39,'view'],[-10.78,66.48,'browse'],
   [6.51,14.05,'view'],[7.46,27.42,'talk'],[8.88,40.83,'browse'],[8.41,50.59,'talk'],
   [7.93,65.13,'photo']],
  [[-6.918,12.09,'talk'],[-6.75,27.88,'pair'],[-6.75,38.64,'talk'],[-6.75,52.36,'pair'],
   [-7.22,66.48,'talk'],[7.46,14.05,'photo'],[11.01,27.42,'browse'],[7.7,40.83,'view'],
   [10.54,50.59,'talk'],[10.3,65.13,'browse']],
  [[-7.22,12.09,'photo'],[-7.22,28.85,'browse'],[-7.22,38.64,'talk'],[-9.83,52.36,'pair'],
   [-7.69,67.45,'talk'],[8.17,14.05,'pair'],[7.7,28.39,'talk'],[7.7,39.86,'photo'],
   [10.07,50.59,'browse'],[7.46,65.13,'view']],
  [[-8.64,26.91,'talk'],[-9.12,51.39,'browse'],[-7.46,66.48,'talk'],[7.93,14.05,'pair'],
   [7.7,27.42,'talk'],[7.7,40.83,'pair'],[7.7,50.59,'talk'],[7.46,65.13,'photo']]
]
window.CitySeating=function CitySeating(k,crew,paths){
 const {eye}=k,cache=new WeakMap(),near=[],standing=[],social=[],stats={seated:0,idle:0,tables:0,refreshes:0}
 const terrain=k.height||(()=>0),range=k.eco?51:73,cap=k.eco?15:32
 const meadowRange=k.eco?127:189,field=[]
 // A district's building footprint is not a crowd bound. Include its
 // long approaches in the site query and cull each visitor in take().
 const extensions={library:166,libraryWay:169,timesPlaza:199,duffy:107,
   memorial:143,madisonSquare:263,met:136,bethesda:88,mall:162}
 let next=-Infinity,cx=-Infinity,cz=-Infinity
 const parkLife=new Set(['mall','mallConcert','washington','wollmanDeck','strawberryFields','madisonSquare',
   'bethesda','union','littleisland','tompkinsSquare','bowBridge','riverside','duanePark','schurz'])
 // Seated companions arrive together. Head turns and speaking gestures
 // alternate using the same timebase as passing pairs on the path.
 function together(q,n,index=0,flow){
   q.ticket=n/4294967296
   if(flow)q.flow=flow
   if(q.talk)q.pairPhase=(n&255)*.0245+PI*(index&1)
 }
 function sightLines(members){
   for(const m of members){
     m.span=members.map(p=>Math.hypot(m.x-p.x,m.z-p.z))
     m.sight=members.map(p=>{
       const yaw=Math.atan2(p.x-m.x,p.z-m.z)-m.a
       return Math.atan2(sin(yaw),cos(yaw))
     })
   }
 }
 // Neighbours on a bench or a row of steps face out into the plaza.
 // Let them take turns looking at a companion, including the person
 // sitting on the other side of a group of three. No extra draw calls.
 function seatChat(list,size,salt){
   const row={size,salt,eyes:[],activity:'seats',phase:(salt&255)*.0245,tempo:.221+(salt>>>16)%138*.001}
   const members=list.slice(-size)
   sightLines(members)
   for(let j=0;j<size;j++){
     const q=members[j]
     q.member=j;q.seatChat=row
     q.nod??=.019
     q.gaze=q.sight.map(y=>max(-.29,min(.29,y-q.lookTo)))
   }
 }
 // Registration runs inside the table builder's own frame. Landmarks
 // are cached by LOD, so the near group's lifetime owns the seat list.
 function diningSeat(dx,dz,angle,top,paving,indoors=false){
   const m=k.frame?.().elements
   if(!m||k.parent===k.scene)return
   const n=seed(m[12],m[14])
   if(n%100>=(indoors?43:69))return
   const x=m[12]+m[0]*dx+m[8]*dz,z=m[14]+m[2]*dx+m[10]*dz
   const a=Math.atan2(m[8],m[10])+angle,paired=(n>>>8)%6!==0
   if(!paired&&(dx<0||dz>0&&sin(a)<0))return
   const seats=k.parent.userData.diners??=[]
   seats.push([x,z,a,m[13]+paving,top-paving,true,0,paired,indoors?'diner':null])
 }
 k.diningSeat=diningSeat
 function batch(){
   const list=[]
   function place(x,z,a,ground,seat=0,dining=false,lookTo=0,talk=false,role=null,readHeight,meadow=false){
     const n=seed(x,z)
     list.push({x,z,a,ground,seat,dining,lookTo,talk,n,o:null,role,readHeight,meadow})
   }
   function bench(x,z,a,floorY,top,pitch=.379,rate=57){
     const n=seed(x,z)
     if(n%100>=rate)return
     const pair=(n>>>8)%10<6,side=n&1?1:-1
     for(let j=0;j<=(pair?1:0);j++){
       const s=j?-side:side,dx=pitch*s
       const u=x+dx*cos(a),v=z-dx*sin(a)
       const h=floorY??terrain(u,v)
       place(u,v,a-(pair?.145:.061)*s,h,top-h,false,pair?-.46*s:0,pair)
       together(list.at(-1),n,j)
     }
     if(pair)seatChat(list,2,n)
   }
   return {list,place,bench}
 }
 // Indoor poses in furniture coordinates, owned by the same near group
 // as the fit-out. Positive local Z faces the street for most shops.
 function roomSites(site,place){
   const {name,b,Y}=site
   // Offset relative to a landmark or a surveyed facade edge. The lower
   // level club and the market each have a different floor datum.
   function room(x,z,yaw,h){
     const [X,Z]=site.toWorld(x,z),a=b.ry+yaw
     return interior(place,X,Z,a,Y+h)
   }
   function front(bin,i,j,n=1,k=0,h=.024){
     const ring=b.members?.[bin]
     if(!ring?.[i]||!ring[j])return null
     // Mott's tenant order is left-to-right from the street. Its
     // original survey ring runs in the opposite direction.
     const [X,Z]=ring[i],[u,v]=ring[j],f=1-(k+.5)/n
     const w=Math.hypot(X-u,Z-v)/n
     return {w,at:interior(place,X+(u-X)*f,Z+(v-Z)*f,Math.atan2(v-Z,X-u),Y+h)}
   }
   if(name==='katz'){
     const at=room(0,0,0,.032)
     // Leave the entrance, through aisle and gaps between chair backs
     // clear. Counter staff are in the 1.1 m service lane.
     at(-1.995,.405,.106,'register')
     for(const z of [4.48,7.47,10.96,14.34,20.92]){
       at(-3.316,z,H+.066,'deli')
       if(z!==10.96)at(-1.358,z+.13,-H-.16,'order')
     }
     for(const [row,col,bias,pair] of [[1,1,-1,1],[2,0,-1,1],[3,1,1,0],[4,0,1,1],
          [5,1,-1,1],[6,0,-1,1],[7,1,1,0],[8,0,1,1],[10,1,-1,1]]){
       // The original chairs are pulled out between 0.549 and 0.639 m.
       const x=col?4.064:1.406,z=1.49+row*2.608
       at(x+.299*bias,z-.604,.064*bias,'diner',.4985-.032)
       if(pair)at(x+.299*bias,z+.604,PI-.082*bias,'diner',.4985-.032)
     }
   }else if(name==='russ'){
     const at=room(-82.53,0,0,.028)
     at(-2.487,1.809,H+.18,'deli')
     at(-2.464,3.99,H-.11,'deli')
     at(2.503,3.269,-H+.12,'register')
     at(1.148,9.391,PI,'register')
     at(-.787,3.909,-H-.109,'order')
     at(1.081,7.445,.174,'order')
   }else if(name==='stmarks'){
     // Poetica tables register in the furniture builder. Reserve the
     // service bar separately and keep the main entrance approach open.
     const at=room(0,0,0,.046)
     at(86.635,18.182,-2.978,'register')
     at(86.035,15.945,.012,'order')
   }else if(name==='heights181'){
     const floor=site.p.walk(-51.57,29)
     if(!Number.isFinite(floor))return
     const at=room(-51.57,29,-H,floor+.002)
     at(3.878,-1.871,-H,'market')
     at(2.061,-1.807,H-.11,'order')
     at(-3.433,-2.73,-H+.16,'browse')
     at(-1.134,-4.588,H+.11,'browse')
     at(2.824,-7.492,PI-.19,'browse')
     at(-2.072,-7.371,-PI+.11,'browse')
     at(3.39,-5.976,H-.091,'browse')
   }else if(name==='macdougal'){
     // The live set faces the raised booths across a broken-marble aisle.
     // The frame and the upper stair landing share the surveyed MacDougal
     // anchor. The keyboard and vocal platforms are 438 mm above the floor.
     const at=room(-7.68,-8.66,H,-3.77)
     at(-1.105,-18.95,H-.083,'vocal')
     at(-2.144,-16.91,H+.083,'keys')
     for(let i of [0,2,4])at(1.372,-8.773-i*1.174,H+.083,'bar',.7985)
     at(2.812,-10.374,-H+.31,'clerk')
     for(let i=0;i<6;i++){
       const z=-15.738-2.053*i
       at(1.876,z+.608,PI+.373,'booth',.6)
       if(i===0||i>1)at(i===5?2.647:2.007,z-.608,-.26,'booth',.6)
       if(i===1||i===3)at(2.656,z+.608,PI+.411,'booth',.6)
     }
     for(let [i,z] of [-12.269,-14.327,-23.486,-25.874].entries()){
       const s=i>1?-1:1
       at(-1.883,z+s*.577,s===1?PI-.144:.121,'diner',.4735)
       at(-.81,z+s*.577,s===1?PI+.127:-.236,'booth',.4735)
       if(i!==0)at(-2.526,z-s*.577,s===1?.14:PI-.19,'diner',.4735)
     }
     // Reggio occupies a 6.538 m slice of the 121 MacDougal facade.
     const f=front(1008746,10,13,1,0,.121)
     if(f){
       const d=6.58-f.w*.5
       f.at(d-1.04,-1.363,-H,'diner',.4655)
       f.at(d-2.228,-1.363,H,'diner',.4655)
       f.at(d-2.228,-3.139,H+.19,'diner',.4655)
       f.at(d+2.708,-2.767,.13,'diner',.4655)
       f.at(d-.641,-3.72,PI-.15,'order')
     }
   }else if(name==='orchard'){
     // Museum shop circular reading table and both sets of display islands.
     const shop=front(1005471,3,5)
     if(shop){
       const {at}=shop
       for(let i of [0,2,4]){
         const a=i*PI/3
         at(-4.173+1.134*sin(a),-5.325+1.134*cos(a),a+PI,'reader',.5225-.024)
       }
       at(.48,-10.452,-.099,'desk')
       at(-.684,-8.313,2.991,'order')
       at(4.503,-2.769,H+.16,'browse')
       at(4.628,-7.251,H-.245,'browse')
       at(-4.585,-10.235,PI+.122,'browse')
       at(-4.491,-2.331,-H+.12,'browse')
     }
     const shop93=front(1005476,0,1)
     if(shop93){
       shop93.at(.353,-7.142,.234,'desk')
       shop93.at(1.871,-3.941,H+.22,'browse')
     }
     const hotel=front(1005287,4,6)
     if(hotel){
       hotel.at(.872,-7.096,-.127,'desk')
       hotel.at(.642,-5.252,PI-.071,'order')
       hotel.at(-2.465,-2.513,H+.085,'reader',.735)
     }
   }else if(name==='mottCanal'||name==='mottBayard'){
     // Mott's rear shop counters and tables use identical dimensions
     // across both blocks. Follow each BIN edge and tenancy subdivision.
     const entries=name==='mottCanal'?[
       [1002393,1,2,1,0,'tea'],[1002395,0,1,2,1,'tea'],
       [1002396,6,7,2,0,'cafe'],[1002397,2,4,1,0,'wong'],[1002399,8,9,1,0,'cafe'],
       [1002409,3,4,1,0,'cake'],[1002402,13,14,3,0,'cafe']
     ]:[
       [1001814,1,3,1,0,'tea'],[1079238,2,3,1,0,'green'],[1001817,4,5,1,0,'cake'],
       [1001789,14,15,2,0,'shop'],[1001789,15,0,2,0,'cafe'],
       [1001786,2,3,2,0,'book'],[1001786,2,3,2,1,'cake']
     ]
     for(const [id,i,j,n,l,kind] of entries){
       if(site.p?.mottInteriors?.has(id))continue
       const f=front(id,i,j,n,l,.02)
       if(!f||f.w<4.87)continue
       const {at}=f,w=f.w-1.42
       const diner=kind==='cafe'||kind==='wong'
       if(diner||kind==='cake')at(-.195*w,-5.345,.024,'register')
       else at(-.168*w,-5.225,.016,'clerk')
       if(diner||kind==='green'){
         // Chairs are 592 mm from each table centre.
         const u=.297*w
         if(u<1.349)continue
         for(let side of kind==='green'?[-1]:[-1,1]){
           let z=side<0?-1.427:-3.29
           at(side*(u+.592),z,-side*H+.027,'diner',.476)
           at(side*(u-.592),z,side*H-.071,'diner',.476)
           if(kind==='wong')at(side*(u+.592),-4.717-z,-side*H-.22,'diner',.476)
         }
       }else{
         at(-.237*w,-3.815,PI+.072,'order')
         at(w*.5-1.045,-1.947,H+.092,'browse')
         if(kind==='book'||kind==='tea')at(-w*.5+1.142,-1.512,-H-.16,'browse')
       }
     }
   }
 }
 function interior(place,x,z,a,y){
   const C=cos(a),S=sin(a)
   return (u,v,yaw,role,seat=0)=>{
     const talk=['diner','deli','register','market','desk','clerk','order','vocal'].includes(role)
     const look=role==='bar'?.37:role==='booth'?.317:0
     const lift=role==='vocal'||role==='keys'?.438:0
     place(x+C*u+S*v,z-S*u+C*v,a+yaw,y+lift,seat,!!seat&&role!=='reader',look,talk,role)
   }
 }
 function gallery(room){
   let cached=cache.get(room)
   if(cached)return cached
   const {b}=room,{list,place}=batch()
   const at=interior(place,b.x,b.z,b.ry??-b.side*H,.012)
   at(1.91,-3.303,.093,'desk')
   at(1.51,-10.023,H-.184,'reader',.4675)
   at(-b.w*.5+1.211,-9.405,-H+.237,'view')
   at(b.w*.5-1.394,-5.45,H-.102,'view')
   at(-1.251,-11.934,PI+.212,'view')
   cache.set(room,list)
   return list
 }
 // A party shares one attendance threshold and a conversation rhythm.
 // Its members have independent clothes, gaze, stance and hand motion.
 function visitors(site,list,place,build=streetScenes[site.name],profile){
   if(!build)return
   const world=site.p.park?.origin||site.toWorld
   const flow=profile|| (site.name==='central'?'station':
     ['astor','paramount','theatres','apollo','radioCityMusicHall'].includes(site.name)?'lights':
     ['macdougal','stmarks','christopher','villageWest19'].includes(site.name)?'bar':
     site.name==='mulberry'||site.name==='villageWest15'?'dining':
     ['washington','mall','civicPark','pulitzer','seaport','memorial'].includes(site.name)?'park':
     site.name==='madisonSquare'||site.name==='cityHall'?'street':'shop')
   const a=site.p.park?.angle??site.b.ry,members=[]
   function party(x,z,activity,size){
     const n=seed(x,z)
     members.length=0
     return {source:site.name,activity,size,phase:(n&255)*.0245,ticket:n/4294967296,
       cast:(n>>>10)%6,chosen:0,salt:n,tempo:.254+(n>>>16)%151*.001}
   }
   function personAt(group,i,x,z,dir,gaze,talk,role,nod){
     if(role==='schedule'||role==='meet'||role==='luggage')role=null
     const [X,Z]=world(x,z),[u,v]=site.toLocal(X,Z)
     const deck=site.name==='memorial'?.049:site.p.walk?.(u,v,1.655)
     const ground=Number.isFinite(deck)?site.Y+deck:terrain(X,Z)+(k.world.measure?.(X,Z)??0)
     place(X,Z,a+dir,ground,0,false,gaze,talk,role)
     const q=list.at(-1)
     q.party=group;q.flow=flow;q.ticket=group.ticket;q.member=i
     if(site.name==='madisonSquare'&&x> -14.17&&z< -159.5)q.flow='park'
     members.push(q)
     if(i+1===group.size&&members.some(m=>m.talk)){
       // Save the real sight lines once at placement. In a group of three,
       // a listener must turn to the person who just started speaking.
       if(group.activity==='conversation'){
         group.eyes=[]
         sightLines(members)
       }
       for(const m of members)m.gaze=members.map(p=>{
         if(p===m)return 0
         const angle=Math.atan2(p.x-m.x,p.z-m.z)-m.a-m.lookTo
         return max(-.45,min(.45,Math.atan2(sin(angle),cos(angle))))
       })
     }
     if(!role){
       // Neighbours in a line or conversation wear distinct silhouettes.
       // One in each pair holds the canopy, with a gap in longer queues.
       q.outfit=[8,2,3,4,0,5][(group.cast+((group.salt&256)&&flow!=='station'?5:1)*i)%6]
       q.cover=group.activity==='lookout'?i===1:group.activity==='queue'?i%2===0:i===0
     }
     q.rainLoss=role==='photo'?.81:role==='browse'||role==='view'?.52:group.activity==='conversation'?.29:.117
     if(flow==='station'){
       q.station=q.plaza=true;q.cover=false;q.rainLoss=0
       q.case=group.activity==='schedule'&&group.cast%2===0||group.activity==='queue'&&i===0&&group.cast===1
     }
     if(group.activity==='luggage'){q.case=true;q.cover=false}
     if(group.activity==='tour'){q.rainLoss=.61;q.cover=i%2===0}
     if(site.name==='memorial'){
       // From a corner the opposite rail can be more than 80 m away.
       // Route distant readers through the same inexpensive cached-pose
       // mesh as the large plaza crowds. Fade before the true far limit.
       q.poolRange=k.eco?73:96
       q.plaza=true
     }
     if(flow==='lights'||site.name==='madisonSquare'&&z< -62)q.plaza=true
     q.pairPhase=talk?group.phase+i*2*PI/group.size:undefined
     q.nod=nod
     if(role==='photo')q.shoot=nod
   }
   function talk(x,z,yaw,size){
     const friends=party(x,z,'conversation',size)
     for(let i=0;i<size;i++){
       const side=i===2?0:i===0?1:-1
       const d=side*(size===3?.607:.522),bias=i===2?.844:side*.061
       const dir=yaw+(i===2?PI+.049:-side*(size===3?.814:1.174)+.063)+.151*sin(friends.phase+2.31*i)
       personAt(friends,i,x+d*cos(yaw)+bias*sin(yaw),z-d*sin(yaw)+bias*cos(yaw),
         dir,-.245*side,true,null,.017)
     }
   }
   function watch(x,z,tx,tz,kind,nod){
     const pair=kind==='pair'||kind==='quiet',size=pair?2:1
     const group=party(x,z,pair?'lookout':kind,size),a=Math.atan2(tx-x,tz-z)
     for(let i=0;i<size;i++){
       const s=pair?(i?1:-1):0
       const u=x+s*(.432*cos(a)+.062*sin(a)),v=z+s*(.062*cos(a)-.432*sin(a))
       const turn=s*(.176+.127*cos(group.phase+2.37*i))
       personAt(group,i,u,v,Math.atan2(tx-u,tz-v)-turn,-s*.079,kind==='pair',pair?null:kind,nod)
       if(kind==='pair'){
         const q=list.at(-1),range=max(.69,Math.hypot(tx-u,tz-v))
         // Keep the actual sight line of each visitor. A shop display
         // close to the right shoulder needs more parallax than a tower.
         const across=sin(turn)*range+.199,forward=cos(turn)*range
         const below=Math.tan(nod)*range-.182
         q.landmark={yaw:turn,pitch:nod,point:0,
           x:across-.199,y:-below-.182,z:forward,
           azimuth:Math.atan2(across,forward),elevation:Math.atan2(below,Math.hypot(across,forward)),
           reach:.368+.123*ramp((range-.943)*.42)}
         // A briefcase already has the index folded over its handle.
         if(q.outfit!==4&&range>.806)group.guides=(group.guides||0)|(1<<i)
       }
       if(kind==='phone'){
         const q=list.at(-1)
         q.role=null;q.queuePose='phone';q.outfit=1;q.cover=false
       }
     }
   }
   function line(x,z,tx,tz,size,gap,width=1){
     const queue=party(x,z,'queue',size),a=Math.atan2(tx-x,tz-z)
     const fixed=flow==='station',sideSign=queue.salt&1?-1:1
     const friends=queue.friends=fixed||size<3||size===3&&queue.salt%6===0?-2:1+(queue.salt>>>8)%(size-2)
     for(let i=0;i<size;i++){
       const jitter=seed(x+i*13,z-i*11),pair=i===friends||i===friends+1
       const offset=fixed||!i||i+1===size?0:((jitter&255)-127)*.00067
       const side=fixed?sin(2.72*i+queue.phase)*.173:
         width*(pair?sideSign*(i===friends?-.145:.131):(((jitter>>>8)&255)-127)*.00129)
       const u=x-(i*gap+offset)*sin(a)+side*cos(a),v=z-(i*gap+offset)*cos(a)-side*sin(a)
       // A companion farther up the queue turns partway around to answer.
       const turn=pair?sideSign*(i===friends?1.694:-.426):((jitter>>>16)%99-49)*.008
       const gaze=pair?sideSign*(i===friends?.345:.021):-turn*.41
       personAt(queue,i,u,v,a+turn,gaze,pair,null,i===0?.09:.012)
       if(!fixed&&!pair){
         const q=list.at(-1)
         if(i===1&&size>=4&&(jitter&1)){
           q.outfit=1;q.queuePose='phone'
         }else if(q.outfit!==4){
           q.queuePose=(queue.cast+i)%2?'folded':'pockets'
         }
       }
     }
   }
   function door(guests,friends){
     const queue=party(guests[0][0],guests[0][1],'queue',guests.length)
     queue.friends=friends
     for(let i=0;i<guests.length;i++){
       const [x,z,dir,gaze,outfit,pose]=guests[i]
       personAt(queue,i,x,z,dir,gaze,i===friends||i===friends+1,null,pose==='phone'?.181:i?.016:-.084)
       const q=list.at(-1)
       q.outfit=outfit;q.queuePose=pose
     }
   }
   function handler(x,z,yaw,side,coat){
     const friend=party(x,z,'dog',1)
     personAt(friend,0,x,z,yaw,.243*side,false,null,.142)
     const q=list.at(-1)
     q.pet={side,coat};q.cover=false;q.rainLoss=.37
   }
   function tour(x,z,yaw,count){
     const group=party(x,z,'tour',count+1)
     personAt(group,0,x,z,yaw,.056,true,null,.073)
     for(let i=0;i<count;i++){
       const r=1.862+.249*sin(group.phase+2.19*i)
       const a=yaw+(i-(count-1)*.5)*.587
       personAt(group,i+1,x+sin(a)*r,z+cos(a)*r,a+PI+.103*cos(group.phase+i),.059,true,null,-.148)
     }
   }
   build({talk,watch,line,tour,door,handler})
 }
 function ramp(x){
   return x<=0?0:x>=1?1:x*x*(3-2*x)
 }
 // Variable phrase lengths, short pauses and responses. The shared clock is
 // sampled once per visible party. Seeking or streaming back restores the
 // same speaker, gesture and reactions without saving any transient state.
 function exchange(q,t){
   const g=q.party||q.seatChat,o=q.o,i=q.member
   if(!q.talk){
     if(o.ticketGlass){
       // Read the display, choose route and quantity, then confirm.
       // Retarget the fingertip only once the arm has fully withdrawn.
       const glass=o.ticketGlass,phase=(t*(.927+.271*g.tempo)+g.phase)%9.746
       const start=phase<2.091?.65:phase<4.092?2.476:4.776,d=phase-start
       const u=phase<2.091?-.181:phase<4.092?-.069:-.108
       const h=phase<2.091?1.316:phase<4.092?1.238:1.169
       glass.x=q.glass.x+q.glass.dx*u;glass.z=q.glass.z+q.glass.dz*u
       glass.y=q.ground+h
       glass.amount=ramp(d*2.184)*ramp((1.157-d)*2.078)
       o.glance=u*.683+.068*sin(3.54*t)*(1-glass.amount)
       o.nod=.323+(1.238-h)*.774+.038*cos(2.82*t)
     }else if(g.activity==='queue'&&!q.station&&q.queuePose!=='phone'){
       const look=ramp((cos(.638*t+o.delay)-.568)*2.33)
       o.glance=look*(q.n&8?-.344:.344)
       o.nod=q.nod-.127*look
     }
     return
   }
   if(g.clock!==t){
     g.clock=t
     const age=t*g.tempo+g.phase+.087*sin(.728*t+g.phase)
     const turn=Math.floor(age),f=age-turn
     let bits=imul(turn^g.salt,0x45d9f3b)
     bits=(imul(bits^(bits>>>16),0x45d9f3b)>>>0)
     if(g.activity==='tour'){
       const guest=1+bits%(g.size-1)
       g.speaker=turn%4===3?guest:0
       g.address=g.speaker?0:guest
     }else{
       const size=g.activity==='queue'?2:g.size,first=g.friends||0
       g.speaker=first+(size===2?turn&1:((turn+(turn%5===2?1:0))%size+size)%size)
       g.address=first+(g.speaker-first+1+bits%(size-1))%size
     }
     const quiet=bits%7===0||(g.activity==='lookout'||q.seatChat)&&bits%3===0
     if(g.eyes||g.activity==='lookout'){
       // A gesture begins before the first syllable and settles after the
       // phrase, without twitching through the individual mouth shapes.
       g.motion=quiet?0:ramp(f*4.13)*ramp((1-f)*3.54)
       g.accent=(bits>>>8)%4
       g.beat=f
       if(g.guides){
         // The speaker occasionally identifies a detail. Both sets of
         // eyes follow it, the second a fraction after the first.
         const show=!quiet&&(g.guides&(1<<g.speaker))&&(bits>>>12)%7<3
         g.indicate=show?ramp((f-.061)*3.29)*ramp((.963-f)*3.01):0
         g.follow=show?ramp((f-.141)*4.02)*ramp((.989-f)*5.21):0
       }
     }
     // Seated friends turn farther to see each other. Give those larger
     // head turns more of the phrase to settle and release.
     g.focus=quiet?0:q.seatChat?ramp(f*3.71)*ramp((1-f)*4.27):ramp(f*6.8)*ramp((1-f)*5.67)
     g.speech=quiet?0:ramp((f-.064)*5.21)*ramp((.927-(bits%14)*.009-f)*4.22)*
       (.743+.142*sin(4.891*t+g.phase)+.104*cos(3.687*t-g.phase))
     g.response=quiet?0:ramp((f-.481)*5.62)*ramp((.963-f)*6.471)*sin(9.12*t+g.phase)
   }
   const speaking=i===g.speaker,lookout=g.activity==='lookout'
   const reply=g.address===i?1:.23
   o.chatWeight=speaking?g.speech*(1-.46*(o.wet||0)):0
   o.glance=q.gaze[speaking?g.address:g.speaker]*g.focus
   o.nod=q.nod*(lookout?1-.817*g.focus:1)+(speaking?.019*o.chatWeight:.066*g.response*reply)
   if(o.social?.landmark){
     const aim=o.social.landmark
     const point=speaking?g.indicate||0:0
     aim.point=point*(1-.873*(o.wet||0))
     o.social.focus=max(1.-g.focus,speaking?min(1,point*1.316):g.follow||0)
     o.social.motion=speaking?.738*g.motion*(1.-point):0
     o.social.answer=speaking?0:g.response
   }else if(o.social||o.seatedLook){
     const attention=o.social||o.seatedLook
     // In a three-person group the reply may come from either side.
     // The shorter guest looks up while the taller one looks down.
     const other=speaking?g.address:g.speaker
     const dy=g.eyes[i]-(g.eyes[other]??g.eyes[i])
     const elevation=max(-.265,min(.265,Math.atan2(dy,q.span[other])))
     o.nod+=elevation*(.681+.213*g.focus)-.057
     // Preserve the target itself, not just the limited turn of the
     // shoulders. Two listeners can be more than 50 degrees apart.
     attention.focus=g.focus
     attention.pitch=elevation
     attention.yaw=q.sight[other]
     attention.motion=speaking?g.motion*(1-.19*(o.wet||0)):0
     attention.answer=!speaking?g.response*reply:0
   }
 }
 // SoHo's two-way paths are baked after the storefronts and the street
 // furniture. Reserve each accepted group in that bake only. These soft
 // obstacles affect walkers and crossing approaches, never the player.
 let soho=null
 function streetGuests(){
   if(soho)return soho.discs
   const {list,place}=batch(),identity=(x,z)=>[x,z],discs=[]
   const scene={name:'sohoDistrict',p:{walk:()=>0},b:{ry:0},
     Y:k.sohoGrade??terrain(0,0),toWorld:identity,toLocal:identity}
   visitors(scene,list,place)
   const fixed=k.blocks||[],rows=[]
   function clear(x,z,d){
     for(const [u,v,r] of fixed){
       if(!(r>0&&r<=9)||abs(x-u)>r+d||abs(z-v)>r+d)continue
       if((x-u)**2+(z-v)**2<(r+d)**2)return false
     }
     return true
   }
   for(let j=0;j<list.length;){
     const {x,z,party}=list[j],end=j+party.size
     const X=k.survey?.X||[-150,-75,0,75,160],Z=k.survey?.Z||[-315,-154,10,135]
     const cross=X.find(v=>abs(v-x)<(abs(v)>100?12:7.3))
     const street=cross===undefined?Z.find(v=>abs(v-z)<(v===10?10:9)):null
     const curb=cross!==undefined&&abs(x-cross)<5.37
     const dx=cross!==undefined?Math.sign(cross-x)*(curb?-1:1):0,dz=dx?0:Math.sign(street-z)
     // Two clear passing lanes beside each group. Shift along the
     // window where a lamp, bicycle or planter narrows either lane.
     if(dx||dz)shift:for(const shift of [0,.71,-.64,1.26,-1.314]){
       for(let i=j;i<end;i++){
         const q=list[i],u=q.x-shift*dz,v=q.z+shift*dx
         if(!clear(u,v,.424)||!clear(u+.84*dx,v+.84*dz,.428)||!clear(u+1.553*dx,v+1.553*dz,.405))continue shift
       }
       for(let i=j;i<end;i++){
         const q=list[i]
         q.x-=shift*dz;q.z+=shift*dx
         discs.push([q.x,q.z,.254])
         rows.push(q)
       }
       break
     }
     j=end
   }
   soho={rows,discs}
   stats.sohoGuests=rows.length
   return discs
 }
 crew.streetGuests=streetGuests
 function pierGuests(piers){
   const key=piers.root||piers,pier=piers.pier,flow=pier?'landing':'park'
   let rows=cache.get(key)
   if(rows)return rows
   const {list,place}=batch()
   for(const [name,site] of piers.sites)visitors(site,list,place,({watch,line})=>{
     for(const stop of piers.stations){
       if(stop.name!==name)continue
       const {x,z,y,lookX,lookZ,pose}=stop
       if(pose==='sit'){
         const heading=Math.atan2(lookX-x,lookZ-z)
         const friend=stop.pair&&piers.stations.find(p=>p!==stop&&p.name===name&&p.pair===stop.pair)
         const side=friend?Math.sign((friend.x-x)*cos(heading)-(friend.z-z)*sin(heading)):0
         place(x,z,heading,y,stop.seatHeight,false,side?.186*side:.082,!!side)
         const q=list.at(-1)
         q.aisle=name;q.flow=flow;q.ticket=q.n/4294967296;q.rainLoss=pier?0:.91
         if(side)together(q,seed(x+friend.x,z+friend.z),side>0?1:0,flow)
       }else if(pier&&pose==='stand'){
         // At the ticket bank the head of the queue faces the screen.
         const first=list.length
         line(x,z,lookX,lookZ,pier.calls.length>1?3:2,1.186,.664)
         const q=list[first],yaw=Math.atan2(lookX-x,lookZ-z)
         const dx=sin(yaw),dz=cos(yaw)
         q.x=x+.034*dx;q.z=z+.034*dz;q.a=yaw;q.lookTo=0
         q.glass={x:x+.574*dx,z:z+.574*dz,dx:dz,dz:-dx}
         q.queuePose=null;q.outfit=[3,5,0,8][q.n%4]
         if(list[first+1]?.outfit===q.outfit)q.outfit=[5,0,8,3][q.n%4]
       }else{
         const view=pier?pose:pose==='pair'?'pair':seed(x,z)&16?'photo':'view'
         watch(x,z,lookX,lookZ,view,.077)
       }
     }
     if(pier){
       // Keep the middle of the yellow gate open and form the queue on
       // the far side of each arrival point. Friends wait side by side.
       const busy=pier.key==='east34Landing',v=pier.center+(busy?2.534:-2.357)
       line(...pier.xz(pier.end-1.338,v),...pier.xz(pier.end+1,v+.107),
         busy?5:pier.calls.length===2?4:3,1.113,1.278)
       for(const q of list){
         q.aisle=name
         if(window.CityEastLandings.covered(q.x,q.z)!=null){
           q.cover=false;q.sheltered=true;q.rainLoss=0
         }
       }
     }
   },flow)
   cache.set(key,list)
   return list
 }
 function broadwayGuests(avenue){
   let rows=cache.get(avenue)
   if(rows)return rows
   const {list,place}=batch()
   const scene={name:'ladiesMile',Y:0,b:{ry:avenue.a},
     toWorld:(u,d)=>avenue.at(d,u),toLocal:(x,z)=>[x,z],
     p:{walk:(x,z)=>terrain(x,z)+(k.world.measure?.(x,z)??0)}}
   visitors(scene,list,place,({talk,watch,line})=>{
     // Window shoppers stay against the east frontage. Leave the strip
     // between it and the café clear as far as the corner at E 17th.
     watch(9.778,17.218,11.612,17.115,'pair',.124)
     watch(9.963,26.733,11.417,26.938,'browse',.146)
     line(9.866,39.923,9.973,36.392,3,.971)
     watch(9.941,53.981,11.964,53.728,'pair',-.117)
     talk(9.658,63.781,-1.336,2)
     talk(4.634,20.618,.482,2)
     talk(4.127,40.816,-.843,3)
     watch(4.538,53.572,-10.675,42.327,'photo',-.171)
     watch(-7.298,20.382,-10.876,21.184,'pair',-.083)
     watch(-7.054,35.272,-10.771,34.671,'view',-.176)
     watch(-6.882,46.772,9.933,41.171,'photo',-.098)
   },'shop')
   for(const seat of avenue.seats){
     const table=avenue.tables[seat.table]
     // A solo diner and four shared tables. Reserve the full group
     // with one ticket so companions come and go at the same hour.
     const solo=seat.table===1
     if(solo&&seat.id%2)continue
     const {x,z,ry,h}=seat
     place(x,z,ry,terrain(x,z)+.007,h,true,solo?-.093:.046,!solo)
     const q=list.at(-1)
     q.aisle=scene.name;q.rainLoss=table.canopy?.172:.82
     together(q,seed(table.x,table.z),seat.id,'dining')
   }
   for(const seat of avenue.benches||[]){
     const {x,z,ry,h,bench,id}=seat
     const pair=bench===0
     if(!pair&&id%2)continue
     const middle=avenue.rests[bench]
     place(x,z,ry,terrain(x,z)+.007,h,false,pair?(id%2?-.27:.27):.193,pair)
     const q=list.at(-1)
     q.aisle='broadwayE22';q.rainLoss=.863
     together(q,seed(middle.x,middle.z),id,'street')
   }
   const group={get visible(){return avenue.active()}}
   rows={list,group};cache.set(avenue,rows)
   return rows
 }
 // An eatery can provide the exact edge, height and place settings
 // with each world-space seat. Use the furniture's own table key to
 // find companions, including the person diagonally across a booth.
 function diningRoom(rows,list,place){
   const tables=new Map()
   for(const row of rows){
     place(...row)
     const q=list.at(-1),layout=row[11]
     if(!q.dining||!layout?.group)continue
     let table=tables.get(layout.group)
     if(!table)tables.set(layout.group,table=[])
     q.setting=layout
     q.talk=false
     table.push(q)
   }
   for(const diners of tables.values()){
     const n=diners[0].n,bar=diners[0].setting.style==='bar'
     const coats=diners[0].setting.style==='street'
     const clothes=coats?[0,1,4,5,8,3]:[5,4,1,0,8]
     const first=n>>>13
     for(let j=0;j<diners.length;j++){
       const q=diners[j]
       q.outfit=bar?([0,5,4,8][j]??0):clothes[(first+j)%clothes.length]
       q.manner=bar?[1,3,4,2][j]??1:((n>>>23)+3*j)%5
       q.nod=bar?.104:q.manner===2?.12:.009
       q.lookTo=bar?.061:q.manner===1?-.084:.048
     }
     // Stool neighbours can talk. Leave the empty spaces in the row
     // for customers reading, looking over their plate or taking a sip.
     if(bar){
       for(let j=1;j<diners.length;j++){
         const a=diners[j-1],b=diners[j]
         if((a.x-b.x)**2+(a.z-b.z)**2>1.48**2)continue
         a.talk=b.talk=true
         a.lookTo=.182;b.lookTo=-.182
         seatChat([a,b],2,a.n)
         j++
       }
     }else if(diners.length>1){
       for(const q of diners)q.talk=true
       seatChat(diners,diners.length,n)
     }
   }
 }
 function siteSeats(site){
   let out=cache.get(site.group)
   if(out)return out
   const {list,bench,place}=batch()
   roomSites(site,place)
   visitors(site,list,place)
   // Separate levels of an atrium can share the same plan. An explicit
   // floor is local to the site, otherwise sample the public surface.
   for(const [profile,build,floor] of site.group.userData.parties||[]){
     const from=list.length
     visitors(site,list,place,build,profile)
     if(Number.isFinite(floor))for(let i=from;i<list.length;i++)list[i].ground=site.Y+floor
   }
   // Site-specific pavement guests use the same visitor clearance checks
   // as the benches, including walkers in front of the terminal windows.
   if(site.p.exteriorGroups){
     // Use the building frame, even for parks with their own garden
     // coordinates. The specified deck level may be above the terrain.
     const frame={name:site.name,b:site.b,p:{},Y:site.Y,toWorld:site.toWorld,toLocal:site.toLocal}
     visitors(frame,list,place,({talk})=>{
       for(const {x,z,y,yaw,size,formal} of site.p.exteriorGroups){
         const start=list.length
         talk(x,z,yaw,size)
         for(let i=start;i<list.length;i++){
           list[i].ground=site.Y+y
           list[i].pavementGuest='conversation'
           if(formal)list[i].formal=formal
         }
       }
     },'park')
   }
   for(const vendor of site.p.exteriorVendors||[]){
     // The vendor stands inside a recessed cart. Its local +Z axis
     // points through the service opening toward the customer.
     const {x,z,y,yaw}=vendor
     place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,0,false,.023,true,'register')
     const q=list.at(-1)
     q.kiosk=vendor.apron==='canvas'?0xe2d9c8:vendor.apron==='forest'?0x225443:
       site.name==='timesPlaza'?0x18455d:0x922f36
     q.counter=vendor
     q.outfit=vendor.clerk?4:site.name==='timesPlaza'||vendor.apron==='forest'||vendor.apron==='red'?8:0
   }
   let lastFanPose=-1
   for(const guest of site.p.exteriorGuests||[]){
     const {x,z,y,yaw,role}=guest
     const [X,Z]=site.toWorld(x,z)
     const activity=role==='coffee'||role==='phone'?null:role==='shopping'?'browse':role
     place(X,Z,site.b.ry+yaw,site.Y+y,0,false,.034,role==='order',activity)
     const q=list.at(-1)
     q.pavementGuest=role
     if(guest.camber){
       // Sample the deck in world X/Z, once for the lifetime of this
       // landmark. The heel solver needs the gradient under both shoes.
       const c=.11*cos(site.b.ry),s=.11*sin(site.b.ry)
       const sx=(site.p.walk(x+c,z+s)-site.p.walk(x-c,z-s))/.22
       const sz=(site.p.walk(x-s,z+c)-site.p.walk(x+s,z-c))/.22
       q.slope={sx,sz}
     }
     if(role==='photo'&&Number.isFinite(guest.shot)){
       // The built-in one-hand phone has a moving shutter and display.
       q.outfit=1
       q.shoot=guest.shot
       q.height=guest.height
     }
     if(role==='view'&&!guest.roller){
       // A lookout and the person standing next to it rarely watch
       // exactly the same point on the horizon.
       q.lookTo=((q.n>>>15)%53-26)*.0075
       q.nod=((q.n>>>7)%41-30)*.005
     }
     // Exposed decks remain visible from a path below the bridge
     // or from the upper lookout. Indoor room culling would hide them.
     if(site.name==='bowBridge'||site.name==='belvedere'||site.name==='cherryHill')q.plaza=true
     if(role==='phone')q.outfit=window.CityWalkerProps?[0,1,2,3,4,5,8][q.n%7]:1
     if(role==='coffee')q.outfit=[0,2,4,3,8,5][q.n%6]
     if(role==='shopping')q.outfit=(q.n>>>7)%3?8:1
     if(guest.formal)q.formal=guest.formal
     if(role==='view'&&guest.roller){
       // Stationary travellers use the same wheeled cases, handle IK
       // and footprint as the moving concourse passengers. Keep the
       // observing hand pose from taking the handle's place.
       q.role=null;q.case=true;q.caseSide=guest.roller===-1?-1:1
       q.outfit=[0,1,4,8,3,2][(q.n>>>3)%6]
     }
     if(guest.team){
       q.team=guest
       // Preserve each guest's requested activity. Adjacent visitors
       // waiting at the door should not lean on the same hip in unison.
       const index=(q.n>>>8)%5
       if(role==='browse')q.fanPose=(index===lastFanPose?index+1:index)%5
       lastFanPose=q.fanPose??-1
       q.outfit=guest.cap?((q.n>>>7)%3===1?0:8):[1,1,8,5,1,0][(q.n>>>10)%6]
     }
   }
   if(site.name==='union')for(const job of site.p.jobs||[]){
     const {x,z,y,yaw,role}=job
     place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,0,false,.06,true,role||'market')
   }
   if(site.name==='oneVanderbilt'&&window.VanderbiltPlaza?.local){
     const p=window.VanderbiltPlaza
     if(window.VanderbiltLobby){
       const reception=(u,v,y,a,role)=>place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y+y,0,false,.017,true,role)
       reception(15.284,-6.834,0,Math.PI/2,'desk')
       if(window.VanderbiltPassage){
         reception(-1.4,13.514,-5.882,0,'desk')
         reception(-1.3,15.462,-5.882,Math.PI,'browse')
       }
     }
     if(window.VanderbiltApres){
       for(let v of [-7.519,-3.821])place(...site.toWorld(-16.946+p.du,v+p.dv),site.b.ry-Math.PI/2,site.Y+p.Y+326.136,.502,false,.073,false,'spectator')
       const {chairs,bench}=window.VanderbiltApres
       for(let [u,v,a] of chairs)if((seed(u,v)&255)<153)
         place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y+332.72,.475,true,.138,true,'diner')
       for(let [u,v] of bench)if((seed(u,v)&255)<132)
         place(...site.toWorld(u+p.du,v+p.dv),site.b.ry-Math.PI/2,site.Y+p.Y+332.72,.49,false,.062,false,'spectator')
     }
     for(const chairs of [p.benches,p.moveable])for(const [u,v,a] of chairs){
       const table=chairs===p.moveable
       if((seed(u,v)&255)>(table?96:71))continue
       place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y,table?.449:.417,table,table?.084:-.141,table,table?'diner':null)
     }
   }
   if(site.name==='pershingPlaza'){
     const plaza=site.p,cafe=window.PershingCafe
     if(cafe){
       const dining=(arr,indices,seat)=>{for(const i of indices){
         if(!arr[i])continue
         const [x,z,a]=arr[i]
         place(...site.toWorld(x,z),site.b.ry+a,site.Y+plaza.offset-.011,seat,true,.047,true,'diner')
       }}
       dining(cafe.chairs,[0,2,3,4,7,8,12,13,17,20,21,23,25,26,32,37,39,41,42,47,54,55],.495)
       dining(cafe.stools,[1,5,6,8,12],.808)
     }
     for(const [i,[x,z,a,patio]] of plaza.chairs.entries()){
       const table=i>>1,occupied=seed(table,97)&255
       if(occupied>(patio?114:86)||i%2&&occupied>74)continue
       const h=plaza.offset+(patio?-.011:plaza.grade(x,z))
       const pair=occupied<=74
       place(...site.toWorld(x,z),site.b.ry+a+Math.sin(z*11.37)*.067,site.Y+h,.458,true,pair?.043:-.213,pair,'diner')
     }
   }
   if(site.name==='grandArmy'||site.name==='pulitzer'||site.name==='wienWalk')for(const [x,z,y,a,h] of site.p.seats||[]){
     bench(...site.toWorld(x,z),site.b.ry+a,y,y+h,.406,55)
   }
   if(site.name==='graybar'&&window.HyattLobby&&window.ChryslerStreet){
     const {du,dv}=window.ChryslerStreet
     const {seats,staff}=window.HyattLobby
     for(const [i,[x,z,a,y]] of staff.entries())
       place(...site.toWorld(x+du,z+dv),site.b.ry+a,y,0,false,.109,true,i===2?'counter':'desk')
     for(const [x,z,a,y,h,role] of seats){
       if(seed(x,z)%100>38)continue
       place(...site.toWorld(x+du,z+dv),site.b.ry+a,y,h,role==='diner',.062,true,role==='diner'?'diner':'spectator')
     }
   }
   if(site.name==='fifthPeninsula'){
     const desk=(y,x,z,a,role)=>place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.094,true,role)
     desk(4.332,-49.134,-19.914,1.571,'desk')
     desk(4.332,-49.134,-18.17,1.571,'desk')
     desk(84.233,-20.187,-20.264,Math.PI,'register')
     for(const [x,z,a,y,h] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,true,.076,true,'diner')
   }
   if(site.name==='friedsam'){
     const patrons=[[-.378,13.44],[-.853,14.22],[-1.03,15.103],[.31,15.562],[3.56,16.72],[3.93,16.09]]
     for(let [i,[x,z]] of patrons.entries()){
       const h=site.p.walk(x,z),[tx,tz]=i<4?[0,12.63]:patrons[9-i]
       if(Number.isFinite(h))place(...site.toWorld(x,z),site.b.ry+Math.atan2(tx-x,tz-z),site.Y+h,0,false,i%2?.128:-.126,i===0||i>=4,'order')
     }
   }
   if(site.name==='chelseaCarousel'&&window.Pier62Carousel){
     const {deck,route}=site.p.access
     for(const [x,z,a] of window.Pier62Carousel.seats||[]){
       const [u,v]=route([[x,z]])[0]
       bench(...site.toWorld(u,v),site.b.ry+a,deck,deck+.471,.445,53)
     }
   }
   if(site.name==='twoBryant'){
     const q=site.p.desk
     if(q)place(...site.toWorld(q[0],q[1]),site.b.ry+q[2],q[3],0,false,.116,true,'desk')
     if(site.p.bench){
       const [x,z,a,w,top]=site.p.bench
       bench(...site.toWorld(x,z+w*.306),site.b.ry+a,top-.454,top,.461,57)
       bench(...site.toWorld(x,z-w*.209),site.b.ry+a,top-.454,top,.448,67)
     }
   }
   if(site.name==='gracePlaza'||site.name==='new42'){
     for(const [x,z,ry,w,y] of site.p.benches||[])bench(...site.toWorld(x,z),site.b.ry+ry,y-.466,y,Math.min(w*.182,.479),48)
     const q=site.p.coffee
     if(q)place(...site.toWorld(q[0],q[1]),site.b.ry+q[2],q[3],0,false,.083,true,'counter')
   }
   if(site.name==='chrysler'&&window.ChryslerCoffee){
     const {staff,seats}=window.ChryslerCoffee
     const [u,v,a]=staff[1]
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+.11,0,false,.115,true,'counter')
     for(const n of [0,3,6,10]){
       const [x,z,yaw,h]=seats[n]
       place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+(n>=6?.254:.11),h,true,n%2?.102:-.081,n<4,'diner')
     }
   }
   if(site.name==='gramercyPlayers'||site.name==='gramercyArts'){
     const hall=window.GramercyHalls?.[site.name==='gramercyPlayers'?'players':'arts']
     for(const [u,v,y,a,h,role] of hall?.people||[])place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,h,role==='diner',.094,role==='diner'||role==='desk',role)
   }
   if(site.name==='millerBroadway'||site.name==='havanaCentral'||site.name==='lyceumBroadway'||site.name==='bowtie'||site.name==='times'||site.name==='paramount'||site.name==='astor'||site.name==='knickerbocker'||site.name==='threeTimes')for(const [u,v,y,a,seat,role] of site.p.spectators||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,role==='diner',0,role==='desk'||role==='diner',role)
   }
   if(site.name==='barnesNoble'||site.name==='strand')for(const [u,v,y,a,seat,role] of (site.name==='strand'?window.StrandBooks:window.UnionBooks)?.people||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,!!seat,.041,true,role)
   }
   if(site.name==='unionPavilion')for(const [u,v,y,a,seat,role] of window.UnionPavilion?.people||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,!!seat,.083,true,role)
   }
   if(site.name==='martinique'){
     for(const [x,z,a] of [[.93,-22.94,.04],[-1.547,-22.95,.1],[6.512,-23.061,-.068]]){
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+.189,0,false,-.097,true,'desk')
     }
   }
   if(site.name==='plaza'&&window.AppleGallery){
     const {forum,staff}=window.AppleGallery
     for(const [u,v,a] of staff||[]){
       place(...site.toWorld(u,v),site.b.ry+a,site.Y-5.794,0,false,.067,true,'specialist')
     }
     for(const [u,v,a] of forum||[]){
       if((seed(u,v)&255)>142)continue
       place(...site.toWorld(u,v),site.b.ry+a,site.Y-5.794,.434,false,.048,false,'forum')
     }
   }
   if(site.name==='gramercyGarden'&&window.GramercyGarden)for(const [n,[x,z,a]] of window.GramercyGarden.bench.entries()){
     if(n%9!==2)continue
     const [u,v]=site.toWorld(x,z)
     place(u,v,site.b.ry+a,terrain(u,v),.432,false,.067,false)
   }
   if(site.name==='northPool')for(const [i,[x,z,a,h]] of (site.p.seats||[]).entries()){
     if(i===2||i===5)continue
     const grade=terrain(x,z)+(h||0),pair=i===1
     for(const offset of pair?[-.653,.653]:[0])
       place(x+Math.cos(a)*offset,z-Math.sin(a)*offset,a,grade,.452,pair,pair?(offset>0?-.223:.223):.086,i!==0)
   }
   if(site.name==='cherryHill')for(const [i,[x,z,h,a,seat]] of (site.p.seats||[]).entries()){
     // Leave both seats on the other side of this small dock free.
     if(i>1)break
     const turn=i===0?-1:1
     place(...site.toWorld(x,z),site.b.ry+a+.138*turn,h,seat,false,.397*turn,true)
   }
   if(site.name==='kinderberg')for(const [index,[x,z,h,a,seat]] of (site.p.seats||[]).entries()){
     if(index>=4&&index>5&&index!==8&&index!==9&&(seed(x,z)&255)>105)continue
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,0,false,index<4?'chess':index<10?'checkers':null)
     if(index<4)list.at(-1).match=index
   }
   if(site.name==='fifthEast54'||site.name==='fifthSherry'||site.name==='fifthPierre'){
     for(const [x,z,a,y,h] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,true,.054,true,'diner')
     for(const [i,[x,z,a,y]] of (site.p.hosts||[]).entries())
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.023,true,site.name==='fifthPierre'?(i<2?'desk':'counter'):site.name==='fifthSherry'?(i===0?'desk':'counter'):i===3?'desk':i===0?'clerk':'counter')
   }
   if(site.name==='fifthUniversity'){
     place(...site.toWorld(-52.077,14.409),site.b.ry+1.571,site.Y+2.459,0,false,0,false,'desk')
     for(const [x,z,a,h,seat,page=.789] of site.p.readers||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,false,0,false,'reader',page)
     for(const [x,z,a,h,seat] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,true,.025,true,'diner')
   }
   if(site.name==='sohoCipriani'){
     const base=k.sohoGrade??k.height(0,0)
     for(const [x,z,a,seat,index,h=0] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,base+h,seat,true,index%2?-.044:.043,true,'diner')
   }
   if(site.name==='edition'||site.name==='madisonDining'||site.name==='madisonLife')for(const [x,z,h,a,seat,role] of (site.name==='edition'?window.EditionHotel:site.name==='madisonLife'?window.MadisonLife:window.MadisonDining)?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,role==='diner',0,role==='desk'||role==='diner',role)
   }
   if(site.name==='amnh'&&window.AmnhHayden?.crowd){
     for(const [i,[x,z,a,h,seat]] of AmnhHayden.crowd.entries())if(!k.eco||i%3){
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,false,.043,false,'spectator')
     }
   }
   if(site.name==='centralTavern')for(const [x,z,a,h,seat] of site.p.diners||[])
      place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,true,.055,true,'diner')
   if(site.name==='regalCinema'&&window.RegalCinema){
     for(const [x,z,h,a,seat,role] of window.RegalCinema.people)
       place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,.038,role!=='diner',role==='diner'?'spectator':role)
     for(const [i,[x,z,a,size,h]] of window.RegalCinema.crowd.entries()){
       if(k.eco&&i%4>=2)continue
       place(...site.toWorld(x,z),site.b.ry+a,h,.574,false,(size-.901)*.422,false,'spectator')
     }
   }
   if(site.name==='west24Plaza')for(const [u,v,a,h,seat] of site.p.seats||[]){
     const [x,z]=site.toWorld(u,v)
     place(x,z,site.b.ry+a,k.height(x,z)+h,seat,true,.044,true,'diner')
   }
   if(site.name==='heckscher'||site.name==='kerbs'||site.name==='pilgrimHill')for(const [x,z,h,a,seat,role] of site.p.seats||[]){
     if(role==='reader'){
       place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,0,false,'reader',.817)
       continue
     }
     const n=seed(x,z)
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,n&1?.152:-.115,n%3!==1)
   }
   if(site.name==='wollmanDeck'||site.name==='strawberryFields')for(const [x,z,h,a,seat] of site.p.seats||[]){
     const n=seed(x,z)
     if((n&255)>148)continue
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,n&1?.154:-.108,n%3!==1)
   }
   if(site.b.members?.['1025011']){
     place(-1281.379,-4022.6227,.064,12.32227,0,false,-.17,true,'register')
     place(-1282.7807,-4018.5858,-1.507,12.32227,0,false,-.23,false,'browse')
     place(-1280.3825,-4016.3616,.064,12.32227,.791,true,.28,false,'bar')
   }
   if(site.name==='timesPlaza'){
     let previous=null
     for(const [x,z,a,h,role,look,tilt] of site.p.plazaGuests||[]){
       const [X,Z]=site.toWorld(x,z)
       place(X,Z,site.b.ry+a,site.Y+.029,h,role==='diner',look,!!look,role)
       const q=list.at(-1)
       q.plaza=true
       const companion=previous&&(X-previous.x)**2+(Z-previous.z)**2<1.43**2
       together(q,companion?previous.n:q.n,companion?1:0,h&&role==='diner'?'dining':'lights')
       previous=companion?null:q
       if(tilt!==undefined)q.shoot=tilt
     }
   }
   if(site.name==='federalHall'){
     // The tread under the shoes is two risers below the seat. Face
     // Wall Street in small pairs and leave the stair rails open.
     for(const [x,z,level,side] of [[-9.4,24.611,1.432,1],[-8.72,24.611,1.432,-1],
       [-5.7,22.842,2.327,0],[4.7,26.38,.537,1],[5.38,26.38,.537,-1],[8.48,23.903,1.79,0]]){
       const [X,Z]=site.toWorld(x,z)
       place(X,Z,site.b.ry+.044*side,site.Y+level,.358,false,.189*side,!!side)
     }
   }
   window.CityPicnics?.seats?.(k,site,place)
   if(site.group.userData.bistro)diningRoom(site.group.userData.bistro,list,place)
   // Sightseers stand on the local plaza datum. Each pair of points
   // specifies where to stand and where the phone is aimed, in metres.
   // Keep centre lines, stair landings and moving routes open.
   function observer(x,z,tx,tz,angle=null,ground=null){
     const [u,v]=site.toLocal(x,z)
     const h=site.p.walk?.(u,v,1.655)
     const grade=Number.isFinite(h)?site.Y+h:ground??(terrain(x,z)+(k.world.measure?.(x,z)??-.173))
     const a=Math.atan2(tx-x,tz-z)
     place(x,z,a,grade,0,false,.134,false,angle===null?'view':'photo')
     list.at(-1).shoot=angle
   }
   for(const row of site.group.userData?.outlooks||[])observer(...row)
   if(site.name==='bull'){
     observer(161.875,2142.487,160.06,2146.24,.087)
     observer(162.38,2146.54,160.41,2146.31)
     observer(158.82,2151.53,159.71,2147.43)
     observer(163.89,2150.68,160.23,2147.61,.041)
     observer(158.51,2148.32,160.06,2147.29)
   }
   if(site.p.terraceGuests){
     // These chairs are surveyed in the same frame as the plaza. Pairs
     // sit 2.7 radians apart around the circular table, each looking just
     // past the centre toward the opposite chair.
     for(const chair of site.p.terraceGuests){
       const {x,z,yaw,y,seat,table,paired,side}=chair
       const ticket=seed(table+152,site.name==='duffy'?74:116)
       const look=chair.look??(paired?(side?1:-1)*(PI-2.7)*.5:.136*sin(table*3.127))
       place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,seat,true,look,paired)
       const q=list.at(-1)
       q.terrace=chair
       q.outfit=[0,8,1,4,0,8][((ticket>>>11)+side)%6]
       q.plaza=true;q.rainLoss=.791;q.nod=paired?-.022:.286
       together(q,ticket,side,'dining')
       q.ticket=.083+.437*q.ticket
       if(paired&&list.at(-2)?.terrace?.table===table)seatChat(list,2,ticket)
     }
   }
   if(site.name==='duffy'){
     observer(-1011.732,-4145.455,-1015.1,-4198,-.247)
     observer(-1016.3,-4148.8,-1014.5,-4149.8)
     // The seating line is just behind the lip of each 590 mm tread.
     // Leave both long climbing lanes and the edge rails completely open.
     const rise=4.89/27
     const groups=[
       [1,15.27,15.982],
       [2,20.769],
       [3,17.38,18.116],
       [4,12.113],
       [6,15.687,16.44,17.225],
       [8,11.473,12.22],
       [9,16.988,17.712],
       [9,20.789],
       [11,11.077],
       [12,15.55,16.284],
       [13,18.108],
       [14,10.755,11.463,12.223],
       [15,20.671],
       [16,16.16,16.91],
       [17,17.819],
       [18,10.205,10.914],
       [19,15.278,15.983],
       [19,20.744],
       [20,12.297],
       [21,17.289,18.044],
       [22,9.98,10.67],
       [23,15.664],
       [23,20.802],
       [24,11.496,12.269],
       [25,16.328,17.05,17.779],
       [26,9.021,9.763],
       [26,20.64]
     ]
     for(const [j,...xs] of groups)for(let u=0;u<xs.length;u++){
       const x=xs[u],z=-9.55-.59*j-.095
       const [X,Z]=site.toWorld(x-14.66423806,z+18.08058137)
       const side=xs.length===1?0:u===0?1:u===xs.length-1?-1:j%2?1:-1
       const spin=(seed(X,Z)%13-6)*.023
       place(X,Z,site.b.ry+spin+.124*side,site.Y+.042+rise*j,rise,false,side?.324*side:-.075,true)
       const row=list.at(-1)
       row.talk=!!side
       row.steps=j
       const n=seed(xs[0],j)
       together(row,n,u,'lights')
       if(side&&u===xs.length-1)seatChat(list,xs.length,n)
     }
     // Couples taking pictures and small groups pausing between the
     // routes. Target points are the statue, steps, kiosk and video walls.
     let companion,member=0
     for(const [x,z,tx,tz,kind] of [
       [11.72,-6.88,15.45,-15.1,1],[12.44,-7,11.08,-6.1,0],
       [16.14,-7.49,14.61,-15.22,2],[16.984,-7.41,16.35,-13,0],
       [20.23,-4.45,16.89,-3.45,1],[19.7,-3.48,16.93,-3.38,2],
       [17.51,2.04,18.76,5.78,0],[18.44,2.115,17,5.58,0],
       [17.46,4.04,16.71,-.216,1],[18.21,4.152,17.42,3.36,0],
       [20.113,11.4,12.15,-17.4,1],[20.86,11.163,15.68,-4.448,0],
       [10.733,6.47,18.5,3.44,0],[11.59,6.98,10.732,6.49,0],
       [3.04,8.426,1.51,2.48,1],[2.36,8.179,1.73,1.14,0],
       [2.13,-6.56,1.1,2.46,0],[3.23,-6.635,2.09,-2.48,0],
       [5.448,-8.851,17.4,-15.56,1],[3.9,-9.11,17,-15.47,2],
       [11.53,14.66,13.44,33.56,0],[10.92,15.2,11.54,14.66,0],
       [14.56,20.96,14.01,22.13,0],[13.65,21.18,14.55,20.87,0],
       [17.109,27.86,21.12,24.76,1],[10.525,29.77,11.08,17.81,0]
     ]){
       const u=x-14.66423806,v=z+18.08058137
       const y=site.p.walk(u,v)
       if(y==null)continue
       place(...site.toWorld(u,v),site.b.ry+Math.atan2(tx-x,tz-z),site.Y+y,0,false,.05,kind===0,kind===1?'photo':null)
       const q=list.at(-1)
       q.plaza=true
       if(!(member&1))companion=q.n
       together(q,companion,member++,'lights')
       q.shoot=kind===1?(tz<-5?-.24:-.04):null
     }
   }
   if(site.name==='madisonSquare'){
     observer(-273,-2333,-278.71,-2284,-.329,terrain(-273,-2333)+.007)
     observer(-267,-2335,-278.71,-2284,null,terrain(-267,-2335)+.007)
     const {origin,angle}=site.p.park
     function local(x,z,a,y,seat,dining=false,look=0,talk=false,role=null){
       place(...origin(x,z),angle+a,site.Y+y,seat,dining,look,talk,role)
     }
     // Each table owns both bistro chairs. Make the decision per table so
     // couples face each other and there are also entirely free tables.
     if(window.MadisonCafe?.southSeats?.length)local(9.20,-20.108,-1.173,.035,0,false,0,false,'register')
     const cafe=window.MadisonCafe,chairs=[...(cafe?.seats||[]),...(cafe?.southSeats||[])]
     for(const kiosk of [cafe?.gelato,cafe?.gelatoBack])if(kiosk){
       local(kiosk.x,kiosk.z,kiosk.yaw,kiosk.y,0,false,.023,true,'register')
       const barista=list.at(-1)
       barista.kiosk=0x6d2228
       barista.counter={counter:1.146,reach:kiosk.setback,gelato:true}
       barista.outfit=kiosk===cafe.gelato?8:0
     }
     for(let i=0;i<chairs.length;i+=2){
       const n=seed(chairs[i][0],chairs[i][1])
       if(n%100>=(i<52?67:59))continue
       const pair=(n>>>10)%9<6
       for(let j=0;j<2;j++){
         if(!pair&&j!==(n>>>8&1))continue
         const [x,z,yaw,y]=chairs[i+j]
         local(x,z,yaw,y-.444,.444,true,j?.057:-.051,pair)
         together(list.at(-1),n,j,'dining')
       }
     }
     const benches=window.MadisonFixtures?.seats||[]
     for(let i=0;i<benches.length;i+=3){
       const n=seed(benches[i][0],benches[i][1])
       if(n%100>=64)continue
       const pair=(n>>>10)%10<4,first=(n>>>5)%2
       for(let j=0;j<(pair?2:1);j++){
         const [x,z,yaw,y]=benches[i+(pair?first+j:(n>>>18)%3)]
         const toward=j?-1:1
         local(x,z,yaw+(pair?.198*toward:.047),y-.454,.454,false,pair?.343*toward:-.129,pair)
         together(list.at(-1),n,j,'park')
       }
     }
     // Jemmy’s Run. Each owner's feet rest on the rubber surface and
     // the bench is at the same height as the real slat or round seat.
     const run=window.MadisonRun?.seats
     if(run){
       function owner(point,yaw,side=0,pair=false){
         const [x,z]=point,a=yaw??point[2],u=x+side*cos(a),v=z-side*sin(a)
         const face=a+(pair?.116*Math.sign(-side):0)
         local(u,v,face,run.floor,run.top-run.floor,false,pair?-.388*Math.sign(side):.094,pair)
         const q=list.at(-1)
         q.nod=pair?.022:.186;q.rainLoss=.86;q.aisle='jemmy'
         together(q,seed(x,z),side>0?1:0,'park')
       }
       // The slatted bench just outside the fence follows two straight
       // runs. Its lip is higher than the benches inside the enclosure.
       for(const [edge,d] of [[4,2.226],[5,5.929]]){
         const [x,z]=window.MadisonRun.footprint[edge],[X,Z]=window.MadisonRun.footprint[edge+1]
         const a=Math.atan2(Z-z,x-X),c=cos(a),s=sin(a)
         const u=x-c*d+.693*s,v=z+s*d+.693*c
         const pair=edge===5
         for(const side of pair?[-1,1]:[0]){
           local(u+c*side*.469,v-s*side*.469,a-.195*side,.014,.4945,false,-.419*side,pair)
           const q=list.at(-1)
           q.nod=pair?.032:.133;q.rainLoss=.89;q.aisle='jemmy'
           together(q,seed(u,v),side>0?1:0,'park')
         }
       }
       owner(run.benches[0],null,.237)
       owner(run.benches[2],null,-.082)
       owner(run.benches[4],null,-.382,true)
       owner(run.benches[4],null,.382,true)
       owner(run.benches[5],null,.103)
       for(const [i,a] of [[0,PI*2/3],[1,H],[2,-PI/6]]){
         const [x,z]=run.rings[i]
         owner([x+.918*sin(a),z+.918*cos(a)],a)
       }
     }
     // The Farragut exedra has a parabolic seat with a slightly raised
     // foot pad. Set the spine normal to the stone, clear of both returns.
     const farragut=terrain(...origin(48.65,-238.4))-site.Y
     for(const u of [-1.693,1.827]){
       const [x,z]=CityGeo.rotate(u,.218*u*u+.213,.01)
       local(48.65+x,-238.4+z,.01-Math.atan(.436*u),farragut+.029,.527,false,u>0?.116:-.132)
       const q=list.at(-1)
       q.nod=.091;q.rainLoss=.893;q.aisle='farragut'
       together(q,q.n,0,'park')
     }
     // Rotate with the kitchen. Leave a free lane in front of the second
     // order window and vary both the lengths and angles of the queues.
     for(const [u,v,yaw,staff] of [
       [-2.92,3.91,.07,'register'],[-1.36,3.984,.031,'register'],
       [1.29,3.91,.083,'deli'],[3.12,3.91,-.109,'deli'],[.08,2.96,1.09,'deli'],
       [-2.91,6.06,3.127],[-2.8,7.03,3.292],[-3.16,8.05,2.79],
       [-3.85,8.34,2.19],[-2.85,9.11,3.49],[1.64,6.07,3.08],
       [1.61,7.23,2.05],[2.43,7.09,-1.95],[3.29,6.11,3.46],[3.47,8.26,3.24]
     ]){
       const [a,d]=CityGeo.rotate(u,v,-.772)
       local(78.04+a,-100.84+d,yaw-.772,staff?.06:.032,0,false,0,!!staff||v<8.4,staff)
       if(staff)list.at(-1).shack=true
     }
   }
   if(site.name==='columbus'){
     // Back-to-back seats. Place small groups along the curved slats,
     // turning their heads towards one another. Leave the ends empty.
     const banks=[[.494,1.426],[2.414,3.396],[4.384,5.789]]
     for(let i=0;i<3;i++){
       const [a,b]=banks[i],under=site.Y+.088
       for(const side of [1,-1]){
         const outer=side===1,r=outer?13.099:12.581
         for(let j=0;j<(i===2?5:3);j++){
           const n=seed(i+27,side*(j+8))
           if(outer&&j%2===0||!outer&&j===1&&i===0)continue
           const t=a+.12+(b-a-.24)*(j+((n>>>10)%9-4)*.044)/(i===2?4:2)
           const pair=n%10<6
           if(t<a+.073||t>b-.073)continue
           for(const s of pair?[-1,1]:[0]){
             const angle=t+s*.03115,dir=H-angle+(outer?0:PI)
             const [x,z]=site.toWorld(r*cos(angle),r*sin(angle))
             place(x,z,dir+site.b.ry+.16*s,under,.454,false,s*.63,pair)
           }
         }
       }
     }
   }
   if(site.name==='rockefellerPlaza'){
     for(const [u,v,yaw] of [[57.56,-8.062,PI],[76.272,-3.092,0],[94.984,-8.062,PI]])
       place(...site.toWorld(u,v),site.b.ry+yaw,site.Y+.302,.556)
   }
   if(site.name==='fortySecond'){
     // The concessions share Grand Central's survey frame. Keep servers
     // off the counter equipment and customers clear of the corner posts.
     const a=.06274657314
     const spot=(u,v)=>[-83.56285855+u*cos(a)+v*sin(a),-3912.32478862-u*sin(a)+v*cos(a)]
     const base=terrain(...spot(-567,94))
     for(const [u,v,d,turn,tint,p,q] of [
       [-601.51,104.849,1,.028,0x245749,-601.504,107.521],
       [-594.24,97.472,1,.028,0x922f36,-594.184,100.144],
       [-562.04,215.42,-1,0,0x263245,-561.79,213.22],
       [-582.73,135.8,1,0,0x385c37,-582.7,138.05]
     ]){
       const yaw=a+turn+(d<0?PI:0)
       const [x,z]=spot(u,v)
       place(x,z,yaw,base+.057,0,false,0,true,'register')
       list.at(-1).kiosk=tint
       for(let i=0;i<(d>0?2:1);i++){
         const [x,z]=spot(p+(i?-.426:0),q+i*d*1.13)
         const deck=k.world.marks.step(x,z,base+1.655)
         place(x,z,yaw+PI+(i?.31:-.054),deck??terrain(x,z),0,false,0,i===0)
       }
     }
   }
   if(site.name==='libraryWay')for(const venue of [window.LibraryHotel,window.LibraryCorners,window.LibraryMadison]){
     if(!venue)continue
     const {guests,staff}=venue
     for(const [x,z,a,y,h,role] of guests)
       place(...site.toWorld(x,z),a+site.b.ry,y,h,role==='diner',-.091,role==='diner',role==='diner'?role:'spectator')
     for(const [x,z,a,y,h,role] of staff)
       place(...site.toWorld(x,z),a+site.b.ry,y,h,false,.043,true,role==='desk'?role:'register')
   }
   if(site.name==='sunyOptometry'){
     const [x,z,a,y]=site.p.desk
     place(...site.toWorld(x,z),a+site.b.ry,y,0,false,.102,true,'desk')
     for(const [j,[u,v,angle,top]] of site.p.seats.entries())if(j!==1)
       place(...site.toWorld(u,v),angle+site.b.ry,top-(j<2?.452:.454),j<2?.452:.454,false,j%2?.108:-.174,false,'spectator')
   }
   if(site.name==='graceHall'){
     const [x,z,a,y]=site.p.desk
     place(...site.toWorld(x,z),a+site.b.ry,y,0,false,.081,true,'desk')
     for(const [j,[u,v,angle,top]] of site.p.seats.entries())if(j!==1&&j!==5)
       place(...site.toWorld(u,v),angle+site.b.ry,y,top-y,false,j%2?-.129:.114,j>2,'spectator')
   }
   if(site.name==='stRegis'){
     const local=(x,z,a,y,h=0,talk=true,look=0)=>place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,h>0,look,talk,h?'diner':'desk')
     for(const x of [32.52,38.76])local(x,-29.126,0,.372,0,true,(x-35)*-.051)
     for(const z of [-23.533,-19.82])local(84.787,z,-H,.855,0,true,-.164)
     // Set boot soles on the brass footrest. The pelvis remains on
     // the stool cushion, independent of the guest's proportions.
     for(const j of [1,2,5,7])local(82.54,-25.448+j*1.067,H,1.139,.592,j!==5,j===1?-.224:.147)
     function tables(xs,zs,y,r,n,spin,guests){
       let index=0
       for(const z of zs)for(const x of xs){
         const mask=guests[index++]
         for(let j=0;j<n;j++)if(mask&(1<<j)){
           const a=spin+2*PI*j/n
           local(x+r*sin(a),z+r*cos(a),a+PI,y,.547,(mask&(mask-1))!==0,j%2?.127:-.098)
         }
       }
     }
     tables([73.496,76.635,79.682],[-24.531,-18.125],.855,.854,3,.436,[3,0,5,0,4,3])
     tables([54.093,60.042,65.991],[-24.994,-17.662],.372,.968,2,H,[0,3,2,3,0,3])
     tables([51.688,55.528,59.354],[-11.828,-6.808],.372,1.026,4,.436,[5,0,10,3,0,8])
   }
   if(site.name==='gardenBowl')for(const [x,z,y,a,role] of window.GardenBowl?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.078,role==='order',role)
   }
   if(site.name==='empire')for(const [x,z,y,a,role] of window.EmpireVisit?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,role==='desk'?.114:-.072,role!=='spectator',role)
   }
   if(site.name==='eastRiverSouthGeorge')for(const [x,z,y,a,h] of window.GeorgeNave?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,false,.085,true,'spectator')
   }
   if(site.name==='bethesda'){
     // Leave the centre aisle through the arcade open to the fountain.
     const angel=site.toWorld(0,0)
     observer(...site.toWorld(-3.58,51.18),...angel,.068)
     observer(...site.toWorld(-2.86,51.39),...site.toWorld(-10,17))
     observer(...site.toWorld(7.3,36.06),...angel)
     observer(...site.toWorld(8.05,35.79),...angel,.093)
   }
   // Sit just behind the nosing. The heels need to clear the next riser
   // even when a visitor turns sideways to face a companion.
   function stairVisitor(u,front,run,height,rise,yaw){
     place(...site.toWorld(u,front-.065),site.b.ry+yaw,site.Y+height-2*rise,2*rise,false,yaw*1.2,abs(yaw)>.17)
     list.at(-1).tread=run
   }
   if(site.name==='library'){
     for(const [upper,n,u,yaw] of [
       [0,2,-3.26,.22],[0,2,-2.47,-.26],[0,4,2.82,-.11],
       [0,1,5.48,.18],[0,1,6.32,-.24],[0,5,-8.17,.14],
       [1,9,-6.69,.24],[1,9,-5.87,-.09],[1,8,-5.07,-.25],
       [1,11,1.86,-.12],[1,4,5.25,.19],[1,4,6.08,-.27],[1,12,11.08,.08]
     ]){
       const run=upper?7.6/18:3.94/9,rise=upper?3.08/18:1.53/9
       stairVisitor(u,(upper?46.409:66.244)+run*(n+1),run,(upper?4.608:1.53)-n*rise,rise,yaw)
     }
     if(window.BryantCarousel?.seller){
       const [x,z,y,a,h]=window.BryantCarousel.seller
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,false,.111,true,'spectator')
     }
     for(const [x,z,a,floor,h,role] of window.BryantDining?.people||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+floor,role==='diner'?h:0,role==='diner',.118,true,role)
     if(window.BryantDining?.guests)for(const n of [5,6,24,25,45]){
       const [x,,z,a]=window.BryantDining.guests[n]
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+6.429,.481,false,n===5?.128:-.096,n!==45,'spectator')
     }
     // Readers share the chair centres with the desk pairs in Rose.
     // The main aisle stays free for the two walking routes.
     for(const [u,v] of [[8.44,-24.48],[15.9,-35.52],[19.63,-24.48],[30.82,-24.48],
         [34.55,-35.52],[42.01,-24.48],[-12.17,-35.52],[-15.9,-24.48],[-23.36,-35.52],
         [-34.55,-24.48],[-38.28,-35.52],[-42.01,-24.48]]){
       const s=Math.sign(u),z=v+(v< -30?.5635:-.5635)
       place(...site.toWorld(u+s*.929,z),site.b.ry-s*H,site.Y+17.27,.479,false,0,false,'reader',.864)
     }
     for(const [x,z,s] of window.RoseHall?.readers||[])
       place(...site.toWorld(x,z),site.b.ry-s*H,site.Y+17.27,.479,false,0,false,'reader',.864)
   }
   if(site.name==='met'){
     // Leave the five moving lanes on the Fifth Avenue steps clear.
     // A seated visitor's feet rest two risers below the occupied tread.
     for(const [u,j,n,yaw] of [[-19.1,1,2,.22],[-18.42,1,2,-.27],[-11.2,2,2,.12],
         [-3.1,1,3,.12],[2.35,0,4,-.13],[9.65,1,3,.22],[10.4,1,3,-.27],[15.21,1,1,-.07],
         [-12.2,0,2,.2],[-11.34,0,2,-.22],[-10.45,0,1,-.13],[-9.94,2,3,-.16],
         [-3.94,1,3,.23],[1.19,2,2,.26],[2.01,2,2,-.24],[8.78,1,2,.17],
         [14.52,2,4,.19],[15.35,2,4,-.26],[18.96,0,3,.06]]){
       stairVisitor(u,90.62+4.54*j+.48*(n+1),.48,3.656-1.204*j-(n+.5)*.172,.172,yaw)
     }
   }
   parkSeats(site.name,(u,v,a,h,y)=>{
     const [x,z]=site.toWorld(u,v)
     bench(x,z,site.b.ry+a,h+site.Y,y+site.Y)
   })
   for(const [u,v,yaw,h,browse] of pauses[site.name]||[]){
     const [x,z]=site.toWorld(u,v),a=site.b.ry+yaw
     const n=seed(x,z),gap=browse?.444:.502
     for(const s of [-1,1]){
       if(browse&&s<0&&n%4===0)continue
       const d=s*gap,bias=s<0?.061:-.052
       place(x+d*cos(a)+bias*sin(a),z-d*sin(a)+bias*cos(a),
         a-s*(browse?.159+(n%7)*.058:1.042+.134*s),site.Y+h,0,false,-s*(browse?.083:.317),true)
       together(list.at(-1),n,s>0?1:0)
     }
   }
   let partner,boardSeat=0
   for(const args of site.group.userData.diners||[]){
     place(...args)
     const q=list.at(-1)
     // Visitors in the sculpture can be seen across the open square
     // and from below. Keep Edge and the indoor shops on their own
     // elevation-sensitive limits, with the normal outdoor crowd cap.
     if(site.name==='hudson'&&(q.role==='photo'||q.role==='view')&&q.ground<site.Y+46&&
        (q.x-site.b.x)**2+(q.z-site.b.z)**2<42**2){
       q.plaza=true
       q.rainLoss=.737
       if(q.ground<site.Y+1.3){
         q.shoot=q.role==='photo'?-.276:0
         q.nod=q.role==='photo'?-.239:-.122
       }
     }
     if(site.name==='union'&&q.role==='checkers'){
       // Alternate opponents on the folding chairs and crates.
       const j=boardSeat++%8
       q.outfit=[5,0,0,4,1,8,5,0][j]
       q.boardPose=[1,3,2,1,4,2,3,4][j]
     }
     if(q.talk&&partner?.talk&&(q.x-partner.x)**2+(q.z-partner.z)**2<1.32**2){
       together(partner,partner.n)
       together(q,partner.n,1)
       if(!q.dining&&!partner.dining&&!q.role&&!partner.role)seatChat(list,2,partner.n)
       partner=null
     }else partner=q
   }
   const flow=parkLife.has(site.name)?'park':site.name==='duffy'?'lights':null
   if(flow)for(const q of list){
     if(q.flow||q.role&&q.role!=='view'&&q.role!=='photo'&&q.role!=='picnic')continue
     q.flow=q.dining?'dining':flow
     q.ticket??=q.n/4294967296
   }
   cache.set(site.group,list)
   return list
 }
 function storefronts(c,list,place){
   const fifth=c.x>=-640&&c.x<=-320&&c.z>=-5120&&c.z<=-4160
   const broadway=c.x>=-320&&c.x<0&&c.z>=-2400&&c.z<=-1920&&window.BroadwayCycles?.frame
   if(!(fifth||broadway))return
   const rows=fifth?fifthDisplays:broadwayDisplays
   for(let i=0;i<rows.length;i++){
     const section=fifth?null:window.BroadwayCycles.frame(i-2)
     const mark=section?.a??.06274657314
     const point=fifth?(d,u)=>[-467.46+u*cos(mark)+d*sin(mark),-5132.54-u*sin(mark)+d*cos(mark)]:
       section.at
     const frame={name:fifth?'fifthAvenue':'broadwayShops',Y:0,b:{ry:mark},
       toWorld:(u,d)=>point(d,u),toLocal:(x,z)=>[x,z],
       p:{walk:(x,z)=>terrain(x,z)+(k.world.measure?.(x,z)??0)}}
     visitors(frame,list,place,({talk,watch})=>{
       for(const [u,d,pose] of rows[i]){
         const [x,z]=point(d,u)
         if(x<c.x||x>=c.x+160||z<c.z||z>=c.z+160)continue
         const side=u>0?1:-1,wave=sin(d*2.47)
         if(pose==='talk')talk(u,d,side*H+.123*wave,2)
         else if(pose==='view'||pose==='photo'){
           watch(u,d,u-side*27.63,d+6.948*wave,pose,-.183-.124*wave)
         }else watch(u,d,u+side*1.85,d+.146*wave,pose,pose==='phone'?.16:.087+.128*wave)
       }
     },'shop')
   }
 }
 function curbSeats(c){
   let result=cache.get(c.detail)
   if(result)return result
   const {list,place,bench}=batch()
   storefronts(c,list,place)
   for(const fixture of c.used.has('f')?c.data?.d?.f||[]:[]){
     const [x,z,kind,a=0]=fixture
     if(kind!=='bench'&&kind!=='shelter'&&kind!=='stand')continue
     const n=seed(x,z),C=cos(a),S=sin(a),y=terrain(x,z)
     // Local +z faces the curb. Newsstand customers queue on its inland side.
     function actor(dx,dz,yaw,h=0,look=0,talk=false){
       const u=x+dx*C+dz*S,v=z-dx*S+dz*C
       const grade=kind==='bench'?(terrain(x+C,z-S)-terrain(x-C,z+S))*.5:0
       const floorY=terrain(u,v)
       place(u,v,a+yaw,floorY,h?y+h+dx*max(-.16,min(.16,grade))-floorY:0,false,look,talk)
       if(kind==='bench')list.at(-1).curb=fixture
       together(list.at(-1),n,dx>0?1:0,kind==='stand'?'shop':'street')
     }
     if(kind==='bench'&&n%100<62){
       // Leave the surveyed Bro Sis Green Youth Market setup clear.
       if(abs(x+2297.48)<.1&&abs(z+11897.7)<.1)continue
       const s=n&1?1:-1,pair=(n>>>9)%7<3
       actor(s*.732,0,PI+.032*s,.457,pair?.48*s:0,pair)
       if(pair)actor(0,0,PI-.032*s,.457,-.46*s,true)
     }else if(kind==='shelter'&&n%100<82){
       // Seat centres are halfway between the four individual arm rails.
       const i=(n>>>10)%3
       if((n>>>8)%4)actor(-1.245+i*.692,-.195,0,.503)
       if((n>>>13)%5<2)actor(-1.245+((i+1)%3)*.692,-.195,0,.503)
       if((n>>>16)%5<3)actor(1.143,-.132,-.36,0,-.32)
     }else if(kind==='stand'&&n%100<82){
       const s=n&1?1:-1,pair=(n>>>12)%3===0
       actor(s*.57,-1.249,-s*.21,0,-s*.085,pair)
       if(pair)actor(-s*.46,-1.388,s*.67,0,s*.24,true)
     }
   }
   for(const [x,z,kind,a,w] of c.used.has('a')?c.data.d.a:[]){
     if(kind==='bench'&&w>1.57)bench(x,z,a,terrain(x,z)-.173,terrain(x,z)-.173+.5075,min(.415,w*.205),54)
   }
   window.CityPicnics?.tile?.(k,c,place)
   cache.set(c.detail,list)
   return list
 }
 // Cars can displace only an empty curb bench. Identify the fixture by
 // its original centre, independent of which seat a resident occupies.
 function curbOccupied(x,z){
   for(const q of near){
     if(q.curb&&q.curb[0]===x&&q.curb[1]===z&&q.group.visible&&
       q.owner.detail===q.group&&q.o?.shopFade!==0)return true
   }
   return false
 }
 // The east volleyball courts build their own seats, outside the
 // ordinary landmark and survey-cell furniture groups. Reuse the same
 // seat/legroom tests and stop drawing as soon as the benches leave.
 function courtGuests(seats){
   let guests=cache.get(seats)
   if(guests)return guests
   const {list,place}=batch()
   for(let i=1;i<seats.length&&(!k.eco||i<5);i+=2){
     const [x,z,a,y,h]=seats[i]
     place(x,z,a,y,h,false,i===1?.116:i===3?-.089:.036)
     list[list.length-1].spectator=true
   }
   const group={get visible(){return seats===k.world.parkland?.spectatorSeats?.()}}
   guests={list,group};cache.set(seats,guests)
   return guests
 }
 function pineGuests(seats){
   let guests=cache.get(seats)
   if(guests)return guests
   const {list,place}=batch()
   for(let i=0;i<seats.length;i++){
     const [x,z,a,y,h]=seats[i],pair=i<2
     // The first two benches are opposite, with both guests slightly
     // to their partner's left. Leave the east guest facing the lawn.
     place(x,z,a,y,h,pair,pair?.279:-.166,pair)
     list[i].pine=true
   }
   const group={get visible(){return seats===k.world.parkland?.pineSeats?.()}}
   guests={list,group};cache.set(seats,guests)
   return guests
 }
 // Select a face once, when the actor is first cast. Score only other
 // people in the same group or within a few paces. A nearby friend has
 // more influence than someone several rows away. Never re-style a guest
 // on camera or advance the route's random stream to resolve a conflict.
 const faces=new Float32Array(16),cuts=new Float32Array(11)
 function portrait(o){
   return o.headTile??(o.type%2)+2*((o.look&7)===0?7:o.faceStyle??(o.look>>>12)%7)
 }
 function coiffure(type,row,style){
   if((type===0||type===8)&&!(style&2))return 0 // baseball cap
   if(type===3||type===7)return 1+((style+row)%4) // four ways of gathering the knot
   const cut=(3*style+row)%7
   if(type===1||type===5)return 5+(style%4<2?1:0)
   if((style+3*row)%6===0)return 7 // close crop
   return cut===1||cut===5?8:cut<4?9:10
 }
 function neighbour(o,weight){
   const tile=portrait(o)
   faces[tile]+=weight
   cuts[coiffure(o.type,tile>>1,o.headStyle??((o.look>>>7)&31))]+=weight
 }
 function distinguish(o){
   const original=portrait(o),sex=original&1
   let tile=original,style=(o.look>>>7)&31
   if(faces[tile]){
     // The last two portraits are older. Preserve age, hair pigment
     // and skin even if a second older guest needs another base face.
     const first=(o.id>>>10)%7
     for(let j=0;j<7;j++){
       const other=2*((first+3*j)%7)+sex
       if(faces[other]<faces[tile])tile=other
     }
   }
   const row=tile>>1
   let shape=coiffure(o.type,row,style)
   if(!shape&&cuts[shape]&&!o.role){
     style|=2;shape=coiffure(o.type,row,style)
   }
   if(shape&&cuts[shape]){
     // Keep hats and eyewear independent. The remaining style bits
     // change length, parting and wave, including tied and loose hair.
     const base=style,available=o.type===0||o.type===8?17:19
     for(let j=1;j<8&&cuts[shape];j++){
       const trial=base^(((j&3)|((j&4)<<2))&available)
       const other=coiffure(o.type,row,trial)
       if(other&&cuts[other]<cuts[shape]){style=trial;shape=other}
     }
   }
   o.headTile=tile;o.headStyle=style
 }
 function castWalker(o,actors,i,index,count){
   if(!i)return
   faces.fill(0);cuts.fill(0)
   neighbour(actors[index-1],1)
   if(i>1)neighbour(actors[index-2],.31)
   if(i===count-1&&i>2)neighbour(actors[index-i],.72)
   distinguish(o)
 }
 function stature(o,scale){
   const factor=scale/o.scale
   o.scale=scale;o.width*=factor;o.stride*=factor
 }
 // At railings the back of the head can fill more of the frame than
 // the face. Different portrait tiles still read as a matching dark cut.
 // Use the existing cap / taper and shoulder-length choices in the mesh.
 function varyGuest(q,o,p){
   const cut=coiffure(o.type,o.headTile>>1,o.headStyle)
   const other=coiffure(p.type,p.headTile>>1,p.headStyle)
   const short=cut>=8&&other>=8
   const similar=short||cut===other||cut>0&&cut<=4&&other>0&&other<=4||
     cut>=5&&cut<=6&&other>=5&&other<=6
   if(!q.team){
     if(short&&(o.type===0||o.type===8))o.headStyle&=~2
     else if(short){
       // A taper around the ears. Leave the glasses and the parting
       // direction alone. Crop uses mod(style + 3 * row, 6) in the rig.
       const row=o.headTile>>1
       for(let j=0;j<8;j++){
         const trial=o.headStyle^((j&3)|((j&4)<<2))
         if(coiffure(o.type,row,trial)===7){o.headStyle=trial;break}
       }
     }else if(!cut&&!other)o.headStyle|=2
   }
   if(!similar)return
   // Let the existing older visitor's colour show more of the silver
   // at the temples when both friends would have a near-black crown.
   const c=o.colors
   if(o.maturity>.46&&cut&&c[5]<.075&&p.colors[5]<.075){
     const silver=.074+.096*o.maturity
     c[4]+=1.06*silver;c[5]+=silver;c[6]+=.93*silver
   }
   if(q.party||q.case||q.talk||o.role==='photo')return
   // A touch of height contrast within the same wardrobe range. Never
   // stretch a limb or move a planted foot away from its surveyed mark.
   if(abs(o.scale-p.scale)<.026){
     const lo=(o.type%2?1.565:1.679)/1.791
     const h=p.scale+(p.scale<lo+.053?.043:-.043)
     stature(o,min(lo+.107,max(lo,h)))
   }
 }
 function guestSlope(o){return o.slope}
 function castGuest(q){
   let avoid,companion,radius=1.82**2
   faces.fill(0);cuts.fill(0)
   for(const p of near){
     if(!p.o||abs(p.x-q.x)>4||abs(p.z-q.z)>4)continue
     const d=(p.x-q.x)**2+(p.z-q.z)**2
     if(avoid===undefined&&d<1.7**2)avoid=p.o.type
     if(q.pavementGuest&&p.o.pavementGuest&&d<radius&&abs(p.ground-q.ground)<1.68){
       companion=p.o;radius=d
     }
     if(d<16&&abs(q.ground-p.ground)<1.68)neighbour(p.o,(16-d)/(d+.35))
   }
   const o=person(q,avoid)
   distinguish(o)
   if(companion)varyGuest(q,o,companion)
   return o
 }
 function person(q,avoid){
   // Avoid rigid hems, backpacks against backrests and running clothes.
   // Re-roll the outfit, never mutate the type after its colours are set.
   let n=q.n,o
   const role=q.role,uniform=role==='deli'||role==='register'||role==='market',desk=role==='desk'
   const jazz=q.owner?.name==='villageWest19'&&(role==='keys'||role==='drums'||role==='bass')
   const pool=q.spectator?[0,1,8]:jazz?[role==='bass'?5:0]:q.steps?(n%13===1?[4]:[0,1,6,7,8]):role==='photo'?[1]:role==='picnic'?[0,1,7,8]:role==='clerk'||role==='keys'||role==='market'?[0]:
     role==='specialist'?[1,8]:role==='chess'||role==='checkers'?[0,5]:role==='deli'?(n%3===0?[5]:[0]):uniform||desk||role==='vocal'?[0,5]:q.seat?[0,1,4,8]:null
   // Preserve the phone, cup or conversation pose while casting a
   // collared coat, tailored jacket or skirt suit at formal entrances.
   if(q.formal){
     const choices=avoid===4?[5,3,5,3]:avoid===5?[4,3,4,3]:avoid===3?[4,5,4,5]:[3,5,4,5]
     o=crew.create(n,q.formal==='suit'?4:choices[(n>>>11)&3])
   }else if(q.outfit!=null)o=crew.create(n,q.outfit)
   else for(let i=0;i<32;i++){
     o=crew.create(n)
     if((o.type!==avoid||i>12)&&(pool?pool.includes(o.type):o.type!==6&&o.type!==7))break
     n=imul(n,1664525)+1013904223>>>0
   }
   // Retain the original one-handed phone pose on some visitors.
   // The two-handed grip fits other outfits, including winter coats
   // and backpacks. Keep the original actor ID and attendance ticket.
   if(role==='photo'&&window.CityWalkerProps&&q.outfit==null){
     const type=[1,2,3,8,1,0,4,5][(q.n>>>8)&7]
     if(type!==1){
       o=crew.create(n,type)
       o.mobile={reader:true,camera:true,park:parkLife.has(q.owner?.name),alpha:0,
         pointer:{reader:true,amount:1}}
     }
   }
   const {x,z,seat,dining,lookTo,talk}=q
   if(q.aisle){o.aisle=q.aisle;o.fixedFloor=o.outdoor=true}
   if(q.pavementGuest){
     o.pavementGuest=q.pavementGuest
     if(q.slope){o.slope=q.slope;o.floorProbe=guestSlope}
     if(q.height)stature(o,q.height/1.791)
     o.outdoor=o.fixedFloor=true
     o.putAway=q.pavementGuest!=='phone'&&q.pavementGuest!=='shopping'
     if(!o.putAway)o.lightLoad=false
     if(q.pavementGuest==='coffee'&&window.CityWalkerProps){
       o.social={manner:n&1?2:5,hand:n&256?1:-1,motion:0,answer:0,drink:{tumbler:true,alpha:0}}
     }
   }
   if(q.team){
     // Visiting fans can wear home and away colourways. Reuse the
     // existing striped raglan, contrasting trim and six-panel cap.
     const away=q.team.jersey==='away',c=new k.T.Color()
     function dye(slot,hex){c.setHex(hex);o.colors.set([c.r,c.g,c.b],slot*4)}
     // Reserved shirt swatches 18–25 also select the cap patch,
     // sewn piping and contrast sleeve, without another instance field.
     const kit=(away?4:0)+((q.n>>>3)&3)
     o.garment=17+(q.n&3)
     o.colors[11]=18+kit
     dye(2,[0x15458b,0x1b589c,0x133261,0xd65324,0xf0efea,0xd8d7d2,0xacaeaf,0xf3e9d1][kit])
     dye(6,[0x173f86,0x215493,0x142e5a,0x094699][(q.n>>>13)&3])
     dye(8,kit===3?0x1a3973:kit===4?0xe2e4e2:0xeb6a2d)
     o.look=q.team.cap?o.look&~256:o.look|256
     if(!talk&&role==='browse'){
       const manner=[1,3,6,7,8][q.fanPose??(n>>>8)%5]
       o.social={manner,observer:true,hand:n&32?1:-1,motion:0,answer:0}
     }
   }
   if(q.spectator||q.pine){
     o.putAway=true
     o.fixedFloor=true
     o.aisle=q.pine?'pinetum':'volleyball'
     if(q.pine&&talk)o.pairPhase=1.372+(q.a>1?PI:0)
   }
   // Do not put dark sunglasses on readers or staff indoors.
   if(role&&role!=='picnic'&&role!=='photo')o.look|=1024
   if(q.meadow){
     o.meadow=true
     o.putAway=!!(n&512)||!seat
     // Summer cotton and running tops in mixed groups across the lawn.
     if((n>>>10)%5<3){
       const c=new k.T.Color([0xdac8a9,0x965650,0x4d788d,0x6c7961,0xede4d2,0x912f2b,0x435569,0x3a7372,0xe2b957,0xb8888e][(n>>>15)%10])
       o.colors.set([c.r,c.g,c.b],8)
     }
   }
   if(q.plaza){o.plaza=true;if(q.owner?.name==='timesPlaza')o.plazaSeat=true}
   if(q.tread){
     // Two shallow risers on museum stairs, one deep one at Duffy.
     o.stairReach=(q.tread+.169)/cos(q.a-q.owner.b.ry)
     o.fixedFloor=true
     o.putAway=q.talk
   }
   // Ordinary benches have their own height range. Do not steal the
   // hands of ferry riders, stage acts, readers or passengers with bags.
   if(q.owner&&!role&&!dining&&!q.meadow&&!q.steps&&!q.tread&&!q.pine&&!q.party&&
       !q.spectator&&!q.station&&seat>=.331&&seat<.625&&
       (o.type!==8&&o.type!==4||o.lightLoad||n%5<3)){
     const pose=(n>>>11)%5
     o.benchPose=!talk&&window.CityWalkerProps&&pose===4?4:1+pose%3
     o.putAway=true
     if(o.benchPose===4)o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
   }
   if(q.setting){
     const p=q.setting,bar=p.style==='bar',street=p.style==='street',booth=p.style==='booth'
     const top=p.top??(bar?1.176:street?.759:.919)
     const edge=p.edge??(bar?.301:booth?.241:street?.376:.336)
     const side=p.pint?Math.sign(p.pint):n&1?1:-1
     const sip=window.CityWalkerProps&&(p.drink||street&&p.pint==null&&(n>>>9)%3===0)
     o.meal={top,edge,bar,booth,street,hem:p.hem,pint:p.pint,plate:!!p.plate,side,manner:q.manner,
       drink:sip?{tumbler:true,ale:true,side,alpha:0}:null}
     o.lightLoad=false
     o.putAway=o.fixedFloor=true
     o.outdoor=street
     if(!street)o.look|=256
   }
   if(q.terrace){
     o.terrace=q.terrace
     o.fixedFloor=o.outdoor=true
     o.putAway=o.type!==8&&(o.type!==4||n%3===1)
     o.lightLoad=false
   }
   if(q.steps||q.tread){
     if(q.steps){
       o.relax=.11+.33*o.relax
       o.stepRow=q.steps
       o.plaza=true
     }
     const a=q.owner.b.ry
     const receiver={sx:0,sz:0,dx:sin(a),dz:cos(a),clipped:true,
       back:q.tread?-(q.tread+.065):-.095,front:q.tread?2*q.tread+.065:.685}
     o.floorProbe=()=>receiver
     if((q.n>>>4)%5!==1&&o.type!==4){
       const c=new k.T.Color([0x4d819e,0xc86554,0x488578,0x222d34,0xe8d8bc,0x93b7cd,0xe7a648,0xc88982,0xf2ebe2,0x27517b,0xb22224,0xe9d0cc][(q.n>>>10)%12])
       o.colors.set([c.r,c.g,c.b],8)
     }
     if((q.n>>>6)%3)o.putAway=true
     // A hand supporting the body, two hands over the knees or an
     // asymmetrical lean. Keep both hands free for a solo phone reader.
     if(o.putAway||o.type!==1&&o.type!==4&&o.type!==8)o.stepPose=1+(n>>>8)%3
     if(window.CityWalkerProps&&!q.talk&&o.type!==1&&n%3===1){
       o.stepPose=4;o.putAway=true
       o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
     }
   }
   if(role==='chess'||role==='checkers'){
     o.scale=.998+(q.n%30)*.001;o.putAway=true;o.fixedFloor=true
     if(role==='chess')o.table={site:q.owner,seat:q.match}
     if(q.boardPose){
       o.boardPose=q.boardPose
       o.outdoor=true
       o.scale=.965+((n>>>6)%72)*.001
       if(o.type===0)o.look|=256
     }
   }
   if(o.boardPose||o.meal)o.tablePrint=new Float32Array(8)
   if(role==='forum'||role==='spectator'||role==='specialist'){
     o.fixedFloor=o.enclosed=o.putAway=true
     if(role==='specialist'){
       // Sales-floor staff wear the same blue crewneck at either
       // store. Keep the cotton weave but skip prints and team hats.
       o.look|=256
       o.colors[11]=13
       const c=new k.T.Color((n&1)?0x205bc2:0x2361ce)
       o.colors.set([c.r,c.g,c.b],8);o.colors.set([c.r,c.g,c.b],32)
       c.setHex(n%3===0?0x263440:0x222026)
       o.colors.set([c.r,c.g,c.b],12)
     }
   }
   if(q.owner?.name==='stRegis'){
     o.enclosed=o.fixedFloor=o.putAway=true
     o.look|=1280
     if(desk)o.build=min(.98,o.build)
   }
   if(q.case&&window.CityWalkerProps){
     o.roller={side:q.caseSide??(o.type===4?-1:1)};o.putAway=true
   }
   if(q.party){
     o.outdoor=!q.station
     if(q.station){
       o.station=o.enclosed=o.fixedFloor=true
       if(q.party.activity!=='meet')o.putAway=true
     }
     if(q.glass){
       o.ticketGlass={x:0,y:0,z:0,amount:0};o.putAway=true
     }
     if(q.pet&&window.CityWalkerProps){
       o.lead={...q.pet,idle:true,size:.864+(n%113)*.001,feet:[{},{},{},{}]}
       o.putAway=true;o.fixedFloor=true
     }
     o.party=q.party
     if(q.party.eyes){
       // Friends never get the same habitual stance. Identity, handedness
       // and the cadence of speech survive a camera jump or tile reload.
       const manner=((q.party.salt>>>11)+5*q.member)%9
       const drink=(manner===2||manner===5)&&window.CityWalkerProps?{tumbler:true,alpha:0}:null
       o.social={manner,hand:n%7===0?1:-1,motion:0,answer:0,drink}
       q.party.eyes[q.member]=q.ground+1.626*o.scale
     }else if(q.landmark){
       const manner=[1,4,6,8,3][((q.party.salt>>>13)+3*q.member)%5]
       o.social={manner,hand:-1,motion:0,answer:0,focus:1,landmark:q.landmark,
         yaw:q.landmark.yaw,pitch:q.landmark.pitch}
     }
     o.cover=q.cover
     o.pairPhase=q.pairPhase
     if(q.queuePose){
       o.queuePose=q.queuePose
       o.putAway=o.queuePose!=='phone'
     }
     if(q.party.activity==='queue'&&!q.station&&o.type===2&&(o.garment-1)%8>=2){
       o.queuePose='strap';o.putAway=true
     }
     if(q.talk||role==='view'||role==='browse'||q.owner?.name==='memorial')o.putAway=true
     if(role==='photo'&&!o.mobile&&o.type!==1)o=Object.assign(crew.create(n,1),{outdoor:true,party:q.party})
   }
   // Keep the luggage, ticket glass, umbrellas and paired poses free
   // to own their hands. A traveller waiting in line can read a message
   // with the second hand or nurse a coffee while the queue advances.
   const line=q.station&&q.party?.activity==='queue'
   if(window.CityWalkerProps&&!q.case&&!q.glass&&!q.talk&&!seat&&!role&&o.type!==1){
     if(q.pavementGuest==='phone'||line&&q.member%4===1||
         q.station&&q.party?.activity==='schedule'&&n%5===1){
       o.putAway=true
       o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
     }else if(line&&q.member){
       const manner=q.member%4===2?2:(n&1?0:6)
       o.social={manner,hand:n&16?1:-1,motion:0,answer:0,drink:manner===2?{tumbler:true,alpha:0}:null}
     }
   }
   // Quiet observers at a bridge, sculpture or memorial keep their
   // original gaze target. Hands can rest in pockets, together at the
   // waist or on a backpack strap, with no conversational gestures.
   if(!seat&&!talk&&role==='view'&&!o.social&&!o.lead&&!o.roller&&!o.ticketGlass&&
        (o.putAway||o.lightLoad||o.type!==1&&o.type!==4&&o.type!==8)){
     const manner=[0,1,6,7,8,3][(n>>>6)%(q.owner?.name==='memorial'?5:6)]
     o.putAway=true
     o.social={manner,observer:true,hand:n&32?1:-1,motion:0,answer:0}
   }
   if(q.seatChat){
     q.seatChat.eyes[q.member]=q.ground+seat+.703*o.scale
     o.seatedLook={focus:0,pitch:0,yaw:0,answer:0,motion:0}
     if(o.type===1)o.putAway=true
   }
   if(role==='photo')o.putAway=!!o.mobile
   if(q.pairPhase!==undefined)o.pairPhase=q.pairPhase
   if(role==='reader'){o.readHeight=q.readHeight;o.putAway=true}
   if(uniform||desk||role==='vocal'||role==='keys'||role==='clerk'){
     const comedian=role==='vocal'&&(q.x+400.3)**2+(q.z+740.3)**2<2.56
     const accent=comedian?0x363a43:q.kiosk|| (q.shack?0x264131:role==='market'||role==='clerk'?0x235b45:desk?0x343942:0x82272a)
     const c=new k.T.Color()
     function dye(i,hex){c.setHex(hex);o.colors.set([c.r,c.g,c.b],i*4)}
     dye(2,q.shack?(q.n&1?0x353837:0x2b2e2b):uniform?(q.n&1?0xede7d8:0xe0ded3):role==='vocal'||role==='clerk'?accent:0x282628)
     dye(3,0x28282b);dye(4,0x27221f);dye(6,accent)
     if(uniform){
       o.colors[27]=q.shack||q.kiosk&&q.kiosk!==0x922f36||role==='market'?3:2
       if(role==='deli')o.look&=~256
       if(q.counter){
         const {counter,reach,gelato,indoor,apron,clerk}=q.counter
         o.scale=gelato?(o.type===8?1.023:1.006):(o.type===8?.976:.994)
         o.build=.96;o.look&=~256
         o.putAway=o.fixedFloor=true;o.outdoor=!indoor
         o.parkWork={counter,reach,service:true,indoor}
         if(clerk){
           o.look|=256
           dye(2,0x282a38);dye(3,0x282a38);dye(6,0x7e2638);dye(8,0xe8e3db)
           o.colors[27]=1
         }else if(gelato||apron==='canvas'){dye(2,gelato?0x933934:0x292f31);o.colors[27]=4}
         else if(apron==='forest'){dye(2,0xeee4d0);o.colors[27]=3}
         else if(apron==='red'){
           dye(2,0xf3eee9);dye(6,0xbd2b28);dye(8,0xeee9de)
           o.garment=25+(q.n&1);o.colors[11]=13;o.colors[27]=2
         }else dye(2,o.type===8?0xcbd9e4:0xded5bf)
       }
     }
     if(role==='keys'){o.scale=1.018;o.look|=256}
     if(role==='vocal')o.scale=.994
     if(role==='clerk'){o.scale=.989;o.build=.847;o.look|=256}
   }
   if(role==='keys'&&Math.abs(x-499.916)<.31&&Math.abs(z-296.867)<.31){
     o.jazz=true;o.cortile=true;o.scale=1;o.putAway=true
   }
   if(jazz){
     o.jazz=true;o.scale=role==='bass'?1.029:1;o.putAway=true
     o.flatCourt=true;o.fixedFloor=true;o.build=.928
     if(role==='drums')o.sticks=q.group?.userData.jazzSticks
     const color=new k.T.Color(role==='bass'?0x743a32:role==='drums'?0xbba990:0x292831)
     o.colors.set([color.r,color.g,color.b],8)
     color.setHex(0x241f21);o.colors.set([color.r,color.g,color.b],12)
   }
   return Object.assign(o,{x,z,seat,dining,lookTo,talk,role,dir:q.a,rest:true,flatCourt:!!q.plaza||!!q.steps||q.shoot!==undefined||q.owner?.name==='library'||q.owner?.name==='columbus'||q.owner?.name==='union'||q.owner?.name==='washington'||!!q.kiosk,fadeFar:o.meadow?meadowRange:role&&role!=='picnic'&&!o.plaza&&!q.party?31:q.poolRange||range-2,platform:q.ground-terrain(x,z),
     hand:o.meal?-o.meal.side:q.terrace?(q.terrace.side?1:-1):o.type===4?1:-1,nod:q.nod??(role==='photo'?q.shoot:role==='browse'||role==='reader'||role==='keys'?.211:role==='view'?-.048:dining?.117:talk?.019:seat?.076:.029),
     stance:(n&1?-1:1)*(q.steps?.012:.025+(n>>>9)%37*.001)})
 }
 // Check each seat and its legroom against the actual route centre
 // lines, including spread and lane offset. No pedestrian is teleported
 // around an occupied seat and no new collision is imposed on the player.
 function filter(){
   const lines=[],trees=[]
   // A few survey points coincide with trunks. Include adjacent cells
   // here so a bench near a tile boundary is tested from both sides.
   for(const c of k.world.live.values()){
     if(c.dist>range+2||!c.data?.d?.t)continue
     for(const tree of c.data.d.t)if(abs(tree[0]-cx)<=range+2&&abs(tree[1]-cz)<=range+2)trees.push(tree)
   }
   for(const r of paths.candidates?.(range)||paths.values())for(const p of r.parts||r.pieces.values()){
     const d=range+2+(p.end-p.start)*.052
     if(abs(p.x-cx)>d||abs(p.z-cz)>d)continue
     const terminal=r.site&&(r.site.name==='central'||r.site.name==='whitehall'||r.site.name==='moma'||r.site.name==='plaza'||r.site.name==='unionPavilion'||r.site.name==='wollmanDeck'||r.site.name==='martinique'||r.site.name==='bethesda')?r:null
     const width=r.passageRoom??((r.lane??.388)+(r.spread||0))
     for(const l of p.legs)lines.push(l,width+.454,terminal,!r.site&&r.id<1000000)
   }
   const park=near.some(q=>q.owner?.name==='library'&&(q.role==='picnic'||q.owner.group?.userData?.bistro?.length)&&q.ground<q.owner.Y+1)
   const steps=near.some(q=>q.steps)
   const square=near.some(q=>q.plaza&&q.party)
   const budget=steps||square?(k.eco?42:81):near.some(q=>q.plaza||q.party)?(k.eco?26:58):park?(k.eco?26:57):cap
   let count=0
   candidates:for(let q of near){
     if(q.party&&(k.steam?.blocked?.(q.x,q.z,.412)||k.shopProps?.blocked?.(q.x,q.z,.412)))continue
     const dx=sin(q.a),dz=cos(q.a)
     for(const tree of trees){
       const u=tree[0]-q.x,v=tree[1]-q.z
       if(abs(u)>1.6||abs(v)>1.6)continue
       const r=.436+min(.47,(tree[2]||.17)*.5)
       if(u*u+v*v<r*r||q.seat&&(u-.38*dx)**2+(v-.38*dz)**2<r*r)continue candidates
     }
     // The hand-guided sidewalks on Mott replace the old survey loops.
     // Use exactly the same exclusion here as for the moving pedestrians.
     const replaced=q.party&&paths.replaced?.(q.x,q.z)
     for(let j=0;j<lines.length;j+=4){
       if(replaced&&lines[j+3])continue
       const l=lines[j],r=lines[j+1],len=(l.end-l.s)*l.f
       const u=q.x-l.x,v=q.z-l.z
       if(abs(u)>len+2||abs(v)>len+2)continue
       const t=min(len,max(0,l.dx*u+l.dz*v))
       // The Oyster Bar, main hall and platform concourse share a plan.
       // Only reject seats in a walking lane on the same storey. Sample
       // its actual nearest point, as the long approaches are inclined.
       const path=lines[j+2]
       if(path&&q.owner===path.site){
         const site=path.site
         const z=path.grade==='walk'?site.p.walk(...site.toLocal(l.x+t*l.dx,l.z+t*l.dz),path.hint):path.grade
         if(Number.isFinite(z)&&abs(site.Y+z-q.ground)>1.73)continue
       }
       if((u-t*l.dx)**2+(v-t*l.dz)**2<(q.party?(r+.161)**2:r*r))continue candidates
       if(!q.seat)continue
       const a=u+.37*dx,b=v+.37*dz,s=min(len,max(0,l.dx*a+l.dz*b))
       if((a-s*l.dx)**2+(b-s*l.dz)**2<(r-.066)**2)continue candidates
     }
     for(let i=0;i<count;i++){
       const p=near[i]
       if((p.x-q.x)**2+(p.z-q.z)**2<.61**2){
         // The Bethesda drive crosses directly over its populated
         // arcade. Clear a seat only against others on the same floor.
         if(q.owner?.name==='bethesda'&&p.owner===q.owner&&abs(p.ground-q.ground)>2.04)continue
         continue candidates
       }
     }
     // A crossing may turn into a broad apron before reaching the
     // sidewalk loop. Keep the waiting line and that merge clear.
     if(q.party&&k.crossings?.lines)for(const strip of k.crossings.lines)for(const lane of strip.lanes){
       const pts=lane.pts
       for(let i=1;i<pts.length;i++){
         const p=pts[i-1],dx=q.x-p.x,dz=q.z-p.z,len=pts[i].d-p.d
         if(abs(dx)>len+1||abs(dz)>len+1)continue
         const d=max(0,min(len,dx*p.dx+dz*p.dz))
         if((dx-d*p.dx)**2+(dz-d*p.dz)**2<.874**2)continue candidates
       }
     }
     if(q.party)q.party.chosen++
     near[count++]=q
     if(count===budget)break
   }
   let complete=0
   for(let i=0;i<count;i++){
     const q=near[i]
     if(!q.party||q.party.chosen===q.party.size)near[complete++]=q
   }
   near.length=complete
 }
 function refresh(time){
   const {world}=k
   next=time+.273;cx=eye.x;cz=eye.z
   for(const q of near)if(q.o?.sticks)for(const stick of q.o.sticks)stick.visible=false
   stats.refreshes++;near.length=field.length=0
   function take(rows,owner,group){
     for(const q of rows){
       q.dist=(q.x-cx)**2+(q.z-cz)**2
       if(q.meadow){
         if(q.dist+(q.ground-eye.y)**2<meadowRange**2){
           q.owner=owner;q.group=group
           field.push(q)
         }
         continue
       }
       const limit=q.poolRange||range
       if(q.dist>limit*limit||abs(q.ground-eye.y)>limit)continue
       if(q.curb&&world.motion?.f?.down?.(q.curb[0],q.curb[1]))continue
       if(q.role&&q.role!=='picnic'&&!q.plaza&&!q.party&&(q.dist>32*32||eye.y-q.ground>(q.role==='photo'||q.role==='view'?6.3:4.24)||eye.y-q.ground<-.7))continue
       if(q.station&&owner?.name==='central'&&paths.hall===false)continue
       if(q.party)q.party.chosen=0
       if(q.seatChat)q.seatChat.seen=0
       if(q.flow&&paths.outdoors&&attendance(q)<=0){
         if(q.o)q.o.shopFade=0
         continue
       }
       q.owner=owner;q.group=group
       near.push(q)
     }
   }
   for(const c of world.live.values()){
     if(!c.detail||c.lod!==0||c.dist>range&&(c.dist>meadowRange||!window.CityPicnics?.meadowCell?.(c.id)))continue
     take(curbSeats(c),c,c.detail)
   }
   if(soho&&k.districtReady&&k.district?.visible&&abs(cx)<174+range&&abs(cz+90)<237+range)
     take(soho.rows,null,k.district)
   const piers=paths.piers
   if(piers?.root?.visible&&cx> -1430-range&&cx< -636+range&&cz> -304-range&&cz<911+range)
     take(pierGuests(piers),null,piers.root)
   if(paths.landings)for(const dock of paths.landings){
     const {owner,x,z}=dock
     if(owner.current===0&&owner.group?.visible&&(cx-x)**2+(cz-z)**2<=dock.range*dock.range)
       take(pierGuests(dock),owner,owner.group)
   }
   const avenue=window.BroadwayCycles
   if(avenue?.at&&(abs(cx+91)<range+26&&abs(cz+1896)<range+41||
      abs(cx+223)<range+22&&abs(cz+2248)<range+18)&&avenue.active()){
     const {list,group}=broadwayGuests(avenue)
     take(list,null,group)
   }
   const seats=world.parkland?.spectatorSeats?.()
   if(seats?.length){
     const {list,group}=courtGuests(seats)
     take(list,null,group)
   }
   const pine=world.parkland?.pineSeats?.()
   if(pine?.length){
     const {list,group}=pineGuests(pine)
     take(list,null,group)
   }
   for(const site of world.marks.places){
     if(site.current!==0||!site.group)continue
     const limit=site.name==='greatLawn'?meadowRange:range+(extensions[site.name]||0)
     if(site.dist>limit)continue
     take(siteSeats(site),site,site.group)
   }
   if(k.rooms)for(const room of k.rooms){
     if(room.b?.num===66&&abs(cx-room.b.x)<45&&abs(cz-room.b.z)<45)
       take(gallery(room),null,k.scene)
   }
   // Keep the performers visible from the back of the room even on
   // the smaller eco budget. The nearest patrons fill the other seats.
   const rank=q=>q.role==='chess'||q.role==='keys'||q.role==='vocal'||q.role==='drums'||q.role==='bass'||(q.shack||q.kiosk)&&q.dist<22*22?-1:q.dist
   near.sort((a,b)=>rank(a)-rank(b))
   if(near.length)filter()
   // The meadow layout is checked offline against tree trunks and paths.
   // Avoid re-testing the entire lawn against every street in the park.
   for(const q of field){
     if(!q.o)q.o=person(q)
     near.push(q)
   }
   stats.meadow=field.length
   for(const q of near){
     if(q.seatChat)q.seatChat.seen++
     if(!q.o)q.o=castGuest(q)
   }
 }
 // Share the ordinary pedestrian rig with the moving decks. The route
 // supplies a fresh world pose every frame, while face, clothing and
 // gestures belong to a permanent slot on that particular vessel.
 const travelers=new Map()
 function deckCrowd(t,offer,far){
   const seats=k.world.ferries?.passengers?.(t)
   stats.afloat=0
   if(!seats?.length)return
   let previous
   for(const b of seats){
     const id=b.id+'#'+b.index
     let o=travelers.get(id)
     if(!o){
       let n=0x953c136d
       for(let i=0;i<id.length;i++)n=imul(n^id.charCodeAt(i),16777619)>>>0
       // The last two Liberty slots are a pair on the bridge promenade.
       // The observer calls attention to the view while the other frames it.
       const lib=b.model==='statue',si=b.model==='si',i=b.index
       const pair=lib&&i>=20?(b.px<0?1:-1):0
       const photo=!b.seat&&(pair?pair>0:lib?i===2||i===14:si?i===5||i===17:false)
       // Reserve only straight, unobstructed rail segments for hands. Stay
       // clear of life rings, pilothouse windows and stair landings.
       const flank=lib&&abs(b.px)>4,stern=lib&&(i===8||i===18)
       const end=si&&abs(b.pz)>42
       const rail=!photo&&(pair||stern||flank&&i%10!==1||end&&i%9!==7)
       const talk=!!pair
       const pose={n,seat:b.seat||0,x:b.x,z:b.z,ground:b.y,a:0,talk,
         role:photo?'photo':null,shoot:photo?-.062-((n>>>8)%17)*.008:0,lookTo:(n%37-18)*.009}
       o=person(pose,previous?.type)
       // A bounded outfit reroll can miss the only mesh with a handset.
       // Replace the complete seeded wardrobe, keeping this deck pose.
       if(photo&&o.type!==1)Object.assign(o,crew.create(n,1))
       // Most visitors are outdoors for the crossing. Keep fewer matching
       // suits and no duplicate phone holders shoulder to shoulder.
       if(!photo&&(o.type===4&&(!si||n%3)||pair&&o.type===1)){
         pose.n=imul(n^0x32be08f5,0x7feb352d)>>>0
         o=person(pose,o.type)
       }
       const variation=seed((n&65535)*.01,(n>>>16)*.01)
       const offset=(variation&255)/255-.5
       const angle=pair?pair*(pair>0?.235:.2):rail?.29*offset:b.seat?.105*offset:photo?.121*offset:.65*offset
       const a={pair,angle,shift:0,normal:0,rail:0,braced:0,distance:0,
         pace:9.3+(n>>>12)%31*.131,phase:(n>>>4)%83/83,side:n&1?1:-1}
       if(pair){
         const timing=seed(b.id.length,b.id.charCodeAt(b.id.length-1))
         a.phase=(timing%203)/203
         a.pace=10.17+((timing>>>11)%23)*.087
         o.pairPhase=timing%29*.313+(pair>0?PI:0)
       }
       if(rail){
         // Absolute cap elevations, including the thickness of the handrail.
         // The central Liberty pair starts on a raised mat, which ends just
         // short of the rail. Compensate for the step down onto the bow.
         const sign=(flank?b.px:b.pz)<0?-1:1
         a.normal=flank?sign*H:sign<0?PI:0
         a.rail=flank?1.104:end?1.2325:1.145
         a.distance=pair?.491:.366+.087*offset+.048*(o.scale-.963)
         a.along=flank?(i===12?-.702:i===4?.544:0):0
         a.shift=(flank?4.88:end?43.993:stern?19.554:15.571)-abs(flank?b.px:b.pz)-a.distance
         a.braced=pair?1:((variation>>>18)%3===0?2:angle<0?1:-1)
         a.cx=cos(angle);a.sx=sin(angle)
         a.spread=.182+((variation>>>12)%11)*.007
         o.putAway=true
       }
       o.voyage=a
       o.flatCourt=true;o.afloat=id
       o.fadeFar=min(65,far)
       if(!photo&&(n%3!==0||b.seat))o.putAway=true
       if(!b.seat)o.stance=(n&4?1:-1)*(.034+(pair?.015:.061)*o.relax)
       travelers.set(id,o)
     }
     previous=o
     const a=o.voyage
     if(a.rail){
       const yaw=b.heading+a.normal
       k.world.ferries?.visitor?.(b.id,b.index,b.px+sin(a.normal)*a.shift+cos(a.normal)*a.along,
         b.pz+cos(a.normal)*a.shift-sin(a.normal)*a.along)
       const dx=sin(yaw),dz=cos(yaw)
       o.x=b.x+dx*a.shift+dz*a.along;o.z=b.z+dz*a.shift-dx*a.along
       o.dir=yaw+a.angle
     }else{
       o.x=b.x;o.z=b.z;o.dir=(a.pair?b.heading:PI-b.yaw)+a.angle
     }
     o.platform=b.y-(a.rail&&a.pair?.033:0)-terrain(o.x,o.z)
     stats.afloat++
     offer(o)
   }
 }
 // Rotating restaurant guests are indexed by physical table position.
 // The venue supplies the current pose. Keep the same cut, dress and pair
 // conversation as the floor completes a turn or the car changes levels.
 const diners=new Map()
 function revolving(t,offer){
   const poses=window.MarquisDiners?.(eye)
   if(!poses?.length)return
   for(const b of poses){
      const n=b.index
      let o=diners.get(n)
      if(!o){
        const shade=seed(n+1,9178)
        o=person({n:shade,a:b.heading,x:b.x,z:b.z,ground:b.y,seat:b.seat,dining:!b.pianist,
          lookTo:b.pianist?0:(shade%299)*.001-.149,role:b.pianist?'keys':'diner',talk:!b.pianist})
        o.fixedFloor=o.enclosed=o.putAway=true
        if(b.pianist){o.jazz=true;o.lounge=true;o.scale=1.003}
        else o.pairPhase=(n%2?PI:0)+2.18*(n>>1)
        o.aisle='marquisDiners'
        diners.set(n,o)
      }
      o.x=b.x;o.z=b.z;o.dir=b.heading;o.seat=b.seat
      o.platform=b.y-terrain(o.x,o.z)
      stats.seated++;stats.tables++;offer(o)
   }
 }
 // Occupants use the same sampled car transform as the rider. Keep
 // each person's wardrobe and reading/idle phases through the tunnel.
 const commuters=new Map()
 // Island frame in metres, +X along the departing J and +Z toward its
 // doors. Each mark has unobstructed sidestep headings in degrees. Sitters
 // are centred between the armrests of the actual back-to-back benches.
 const canalMarks=[
   [-31.14,2.394,.265,4,[45,90,135,-180,-135,-90,-60]],[-24.15,-2.487,2.781,0,[60,90,120,-180,-135,-90,-60]],
   [-19.74,2.468,-.472,3,[0,60,90,-120,-90,-45]],[-12.84,2.594,.305,1,[45,90,135,-180,-135,-90]],
   [-10.33,-2.53,3.685,2,[60,90,120,-165,-150]],[-7.894,2.232,.68,5,[0,30,135,-180,-135,-90,-45]],
   [-3.327,2.568,.576,0,[0,30,-165,-135,-90]],[1.04,-2.701,3.663,8,[45,135,-90,-45]],
   [4.276,2.715,-.814,2,[90,135,165,-135,-90]],[7.71,2.532,-.495,3,[0,60,90,120]],
   [9.47,-2.371,-2.799,0,[0,45,90,135,-135,-90,-45]],[12.758,2.875,-.56,1,[90,135,-180,-135]],
   [13.029,-2.628,3.284,5,[15,45,90,-120,-90,-45]],[19.437,2.361,.624,8,[15,45,90,135,-180,-135,-90,-45]],
   [23.59,-2.42,-2.85,4,[0,45,90,120,-120,-90,-45]],[28.598,2.579,.167,0,[15,45,90,135,-180,-135,-90]],
   [35.648,2.365,-.534,3,[45,90,120,-90,-45]],
   [-35.55,-.26,PI,1],[-17.23,.26,0,4],[18.58,.26,0,0],[20.24,-.26,PI,1],[38.56,.26,0,8]
 ]
 const boweryMarks=[
   [-19.28,-1.428,3.55,2,[0,45,90]],[-10.539,-1.518,.597,1,[0,45,90,-180]],
   [-12.913,1.566,.482,4,[90,135,-180]],[-8.18,-1.443,3.913,0,[0,45,135,-30]],
   [-5.514,1.584,-.251,5,[-180,-135,-75]],[-1.189,1.565,-.379,8,[0,135,-180,-150,-30]],
   [3.38,-1.481,3.372,1,[0,45,105,-180,-150,-30]],[7.735,1.42,-.42,2,[0,90,135,-180]],
   [8.115,-1.529,3.607,4,[0,30,-135,-45]],[12.47,1.783,-.614,0,[135,-180,-150,-30]],
   [19.343,1.44,.374,3,[45,90,135,-180,-150]],[25.893,-1.453,3.023,5,[0,45,90,150,-180,-135,-90,-45]],
   [29.97,1.559,.49,1,[0,45,90,135,-180,-135,-90,-45]],
   [22.31,.266,0,1],[23.505,-.266,PI,0],[40.621,.266,0,8]
 ]
 // The station retains the same travellers in the same coach frame as
 // the player. There is no platform job in an exterior street tile.
 let island
 const unitRamp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 function commuter(index,style,seat,a,p,u,v){
   const n=seed(index+19,8713)
   const o=person({n,a:p.a+a,x:p.x+u*p.c+v*p.s,z:p.z-u*p.s+v*p.c,ground:p.y-.014,seat,
     lookTo:(n%131-65)*.004,outfit:style,nod:(n%61-28)*.004})
   o.enclosed=o.fixedFloor=o.flatCourt=true;o.aisle='metroNorth'
   o.fadeFar=k.eco?32:41;o.jIndex=index
   if(style===1)o.lightLoad=false
   if(index<2970){
     // Keep shoulders and luggage inside the 1.27m clear door opening.
     o.putAway=true;o.build=min(o.build||1,.964);o.scale=min(o.scale,1.008)
   }
   return {index,o,u,v,angle:a,atU:u,atV:v,dir:a,amount:0,hold:0}
 }
 function baySteps(canal,s){
   return canal?[0,s*15,-s*60,-s*90,-s*105]:[0,s*15,-s*75,-s*90,-s*135,180]
 }
 function enterIsland(p,previous){
   const id=p.id,canal=id==='subway',front=canal?4.127:2.887
   const waiting=[],local=[],aboard=[]
   let index=canal?2970:3010
   for(const [x,z,a,style,slots] of (canal?canalMarks:boweryMarks)){
     const r=commuter(index++,style,slots?0:(canal?.5015:.4825),a,p,x-9.16,z-front)
     r.slots=slots
     waiting.push(r)
   }
   for(let j=0;j<2;j++){
     const side=j?-1:1,door=j?-25.19:6.87
     const r=commuter((canal?2960:2962)+j,canal?(j?5:2):(j?0:3),0,side*.43,p,door-side*.92,canal?-1.723:-1.519)
     r.from=id;r.car=4-j;r.door=door;r.side=side;r.mode='queue'
     r.slots=baySteps(canal,side)
     local.push(r)
   }
   // Service changes platforms behind the tunnel lining. Preserve riders
   // and their gait, discard the previous station's stationary commuters.
   const incoming=previous?.local.filter(r=>r.mode==='aboard'&&r.from!==id)||[]
   k.jDoorRiders=aboard
   return {id,p,waiting,local,incoming,aboard}
 }
 function standClear(r,clock,dt,x,z){
   const dx=x-r.atU,dz=z-r.atV
   const d2=dx*dx+dz*dz
   if(d2>12&&!r.amount)return r.angle
   const {vx,vz,pace}=island,cross=dx*vz-dz*vx
   const approach=(r.from&&r.from!==island.id?-1:1)*(dx*vx+dz*vz)
   const near=d2<2.64||d2<.481*pace&&approach<0&&cross*cross<.45*pace
   if(near&&!r.amount){
     // Pick the nearest clear step across the player's projected path.
     // A slight bias away prevents walking face-first into an oncomer.
     let best=Infinity
     for(const deg of r.slots){
       const u=sin(deg*PI/180),v=cos(deg*PI/180)
       const dot=dx*u+dz*v,score=abs(dot+.118)
       if(score<best){best=score;r.du=.742*u;r.dv=.742*v}
     }
   }
   if(near)r.hold=clock+1.33
   if(r.amount===0&&clock>=r.hold)return r.angle
   // A measured refuge with hysteresis, never step back into a follower.
   const away=clock<r.hold||near&&r.amount>.3
   r.amount=away?min(1,r.amount+dt*1.906):max(0,r.amount-dt*1.104)
   const a=unitRamp(r.amount)
   r.u=r.atU+a*r.du;r.v=r.atV+a*r.dv
   const o=r.o
   o.clearance=.269*a
   o.yieldSide=r.du*cos(r.angle)-r.dv*sin(r.angle)>0?1:-1
   return r.angle+o.yieldSide*(away?.625:-.338)*sin(PI*r.amount)
 }
 function emitJ(r,p,y,a,dt,fade,offer){
   const o=r.o
   const x=p.x+r.u*p.c+r.v*p.s,z=p.z-r.u*p.s+r.v*p.c
   if(!o.seat&&(r.wasU==null||dt>0)){
     // Only accumulate a stride from distance walked relative to the
     // coach. A turn, a station swap or the train rolling adds no steps.
     const du=r.u-(r.wasU??r.atU),dv=r.v-(r.wasV??r.atV)
     const d=Math.sqrt(du*du+dv*dv),pace=dt>0?min(1.82,d/dt):0
     o.gait=(o.gait+d/o.stride)%1;o.v=pace
     o.walkWeight=unitRamp(pace/1.197)
     o.rest=r.from?false:d<.0001
     if(r.dir!==a){
       const turn=Math.atan2(sin(a-r.dir),cos(a-r.dir))
       r.dir+=min(4.69*dt,max(-4.69*dt,turn))
     }
     r.wasU=r.u;r.wasV=r.v
   }
   o.x=x;o.z=z;o.dir=p.a+r.dir
   o.platform=y-terrain(x,z);o.shopFade=fade
   stats.byPlatform++
   if(o.seat)stats.seated++;else if(o.rest||o.walkWeight<.02)stats.idle++
   offer(o)
 }
 function exchangeJ(r,p,train,clock,dt,fade,offer){
   if(r.mode==='gone')return
   const dx=eye.x-p.x,dz=eye.z-p.z,x=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
   const side=r.side,canal=p.id==='subway',start=canal?-1.723:-1.519
   let a=r.angle,base=p
   if(r.mode==='queue'||r.mode==='landed')a=standClear(r,clock,dt,x,v)
   const inbound=p.id!==r.from
   if(train&&train.doors>.999&&abs(train.d)<.001&&
       (inbound?r.mode==='aboard':r.mode==='queue'&&r.amount===0)){
     const m=k.railRide?.motion
     const busy=m?.localSubway&&m.car===r.car&&abs((m.exitDoor??m.side*m.end)-side*6.87)<.2
     // Keep the player's chosen bay free. Last call is early enough to
     // finish a complete crossing before either set of leaves can move.
     // Before the player picks a door leave enough space for a 5.9 m/s
     // sprint. Once committed, other doorways can board in parallel.
     const reserve=m?.localSubway||inbound?3.44:14.72
     if(!busy&&abs(x-r.door)>reserve&&train.phase>=(inbound?(side>0?24.54:25.02):side>0?25:26.14)&&train.phase<(inbound?42.08:40.66)){
       r.mode=inbound?'off':'on';r.start=clock
     }
   }
   if(r.mode==='on'||r.mode==='off'){
     const on=r.mode==='on',t=min(1,max(0,(clock-r.start)/(side>0?3.67:3.91)))
     const w=(t<.1?5*t*t:t>.9?.9-5*(1-t)*(1-t):t-.05)/.9
     r.v=start+(2.455-start)*(on?w:1-w)
     const turn=min(1,max(0,(-.335-r.v)/(-.335-start)))
     r.u=r.door-.92*side*unitRamp(turn)
     a=side*Math.atan(.92*6*turn*(1-turn)/(-.335-start))
     if(on)a+=side*(PI-.19)*unitRamp((t-.849)/.17)
     else a+=side*PI
     if(t===1){
       r.mode=on?'aboard':'landed'
       r.angle=side*(on?PI-.19:PI+.436)
       if(!on){r.atU=r.u;r.atV=r.v;r.slots=baySteps(canal,side)}
     }
   }
   if(r.mode==='aboard'){
     // Pass through the same end curtain as the seated roster. No
     // repeated boarding when the ambient train wraps its service cycle.
     if(!train||abs(train.d+9.16+r.u)>p.ends+1.1){r.mode='gone';return}
     base=train.pose
   }
   if(r.v>-.4)island.aboard.push(r)
   const lip=unitRamp((r.v+1.04)/.31),threshold=unitRamp((r.v+.14)/.19)
   const floor=p.y-.014+lip*((canal?.021:.014)*(1-threshold)+.014*threshold)
   if(fade>.001||r.mode==='aboard')emitJ(r,base,floor,a,dt,r.mode==='aboard'&&k.subTrain.active?1:fade,offer)
 }
 function platformLife(clock,offer,service){
   const train=service?.current,p=train?.pose
   if(!p||k.flying||!service.active&&(abs(eye.y-p.y)>5.89||abs(eye.x-p.cx)>114||abs(eye.z-p.cz)>114)){
     if(island){island.aboard.length=0;island=null;delete k.jDoorRiders}
     return
   }
   const frame=service.platform(p.id,p.id)
   if(!island||island.id!==p.id)island=enterIsland(frame,island)
   const dt=max(0,min(.214,clock-(island.last??clock)))
   island.last=clock;island.aboard.length=0
   const dx=eye.x-frame.x,dz=eye.z-frame.z,x=dx*frame.c-dz*frame.s,v=dx*frame.s+dz*frame.c
   // Limit the anticipation to a human sprint, even across camera cuts.
   const vx=dt>0?(x-(island.x??x))/dt:0,vz=dt>0?(v-(island.v??v))/dt:0
   island.x=x;island.v=v;island.vx=vx;island.vz=vz
   island.pace=min(36,vx*vx+vz*vz)
   const fade=service.active?1-unitRamp((train.sealed-.17)/.756):1-unitRamp((abs(eye.y-p.y)-3.57)/2.32)
   if(fade>.001&&service.ready(p.id)){
     for(const r of island.waiting){
       const a=r.o.seat?r.angle:standClear(r,clock,dt,x,v)
       if(abs(r.u-x)<r.o.fadeFar+1)emitJ(r,frame,frame.y-.014,a,dt,fade,offer)
     }
   }
   for(const r of island.local)exchangeJ(r,frame,train.from===r.from?train:null,clock,dt,fade,offer)
   for(const r of island.incoming){
     const home=service.platform(p.id,r.from)
     const q=train.from===r.from?train:service.secondary
     exchangeJ(r,home,q?.from===r.from?q:null,clock,dt,fade,offer)
   }
 }
 function railCrowd(clock,offer){
   stats.byRail=0
   const poses=k.railRide?.passengers?.(clock)
   stats.byPlatform=0
   if(k.subTrain?.current||island)platformLife(clock,offer,k.subTrain)
   if(!poses?.length)return
   let last
   for(const b of poses){
     let o=commuters.get(b.index)
     if(!o){
       const n=seed(b.index+19,8713)
       o=person({n,a:b.dir,x:b.x,z:b.z,ground:b.y,seat:b.seat,lookTo:(n%97-48)*.003},last?.type)
       o.fixedFloor=o.enclosed=o.flatCourt=true
       o.aisle='metroNorth'
       o.build=Math.min(o.build||1,.954)
       o.scale=Math.min(o.scale,1.024)
       o.fadeFar=41
       commuters.set(b.index,o)
     }
     o.x=b.x;o.z=b.z;o.dir=b.dir;o.seat=b.seat
     o.platform=b.y-terrain(o.x,o.z)
     last=o
     stats.byRail++
     if(b.seat)stats.seated++;else stats.idle++
     offer(o)
   }
 }
 let salon
 function attendance(q){
   const a=paths.outdoors
   return a.fade(a[q.flow]*(1-a.rain*(q.rainLoss||0)),q.ticket,q.o)
 }
 function collect(t,offer,far){
   standing.length=social.length=0
   if(!k.world?.live)return
   const clock=Number.isFinite(t)?t:0
   if(clock>=next||clock<next-.29||(eye.x-cx)**2+(eye.z-cz)**2>16)refresh(clock)
   stats.seated=stats.idle=stats.tables=0
   deckCrowd(clock,offer,far)
   railCrowd(clock,offer)
   if(window.MarquisDiners)revolving(clock,offer)
   if(window.PlazaPalmCourt?.toSite&&window.CityTeaService){
     salon??=window.CityTeaService(k,person)
     salon?.collect(clock,offer,stats)
   }
   for(const q of near){
     if(q.owner&&(q.owner.detail||q.owner.group)!==q.group||!q.group.visible)continue
     if(q.flow&&paths.outdoors){
       q.o.shopFade=attendance(q)
       if(!q.o.shopFade)continue
       q.o.wet=q.station||q.sheltered?0:paths.outdoors.rain
     }
     if(q.party){exchange(q,clock);standing.push(q.o)}
     else if(q.seatChat){
       if(q.seatChat.seen===q.seatChat.size)exchange(q,clock)
       else{
         // An edge-of-budget visitor can still look over the square.
         q.o.chatWeight=q.o.glance=q.o.seatedLook.focus=0
         q.o.nod=q.nod
       }
     }
     if(q.o?.sticks)for(const stick of q.o.sticks)stick.visible=false
     if(q.seat)stats.seated++;else stats.idle++
     if(q.dining)stats.tables++
     const o=q.o
     if(o.table){
       const {site,seat}=o.table
       const r=site.p.reach?.(clock,seat)
       if(r&&r[3]>.0001){
         const [x,z]=site.toWorld(r[0],r[1])
         o.play={x,z,y:r[2],amount:r[3]}
       }else o.play=null
     }
     // The ambient crowd also includes seated guests behind the camera.
     // Standing groups are already counted by the pedestrian query.
     if(o.seat&&!o.party&&!o.enclosed&&(o.talk||o.dining||o.plaza))social.push(o)
     offer(o)
   }
 }
 return {collect,stats,destroy(){
   if(island&&k.jDoorRiders===island.aboard)delete k.jDoorRiders
   island=null
   salon?.dispose();salon=null;soho=null
   diners.clear();travelers.clear();standing.length=social.length=near.length=field.length=0
   if(k.diningSeat===diningSeat)delete k.diningSeat
   if(crew.streetGuests===streetGuests)delete crew.streetGuests
 },standing,social,curbOccupied,castWalker}
}
})()

