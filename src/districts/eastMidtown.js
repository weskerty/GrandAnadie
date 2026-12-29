// Midtown East. Units in metres relative to the Grand Central frame.
// Data, primary references and approximations are described in research/eastMidtown.md.
;(()=>{
'use strict'
const {PI,sin,cos,ceil,floor,hypot,min,max,round,abs,atan2}=Math,S=[-1,1],Q=PI/2,tau=2*PI
const L=window.Landmarks||={},X=-83.56285855,Z=-3912.32478862,A=.06274657314
;(window.CitySetbackBins??=new Set()).add(1035440)
const point=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const spot=(x,z)=>CityGeo.rotate(x-X,z-Z,-A)
const inside=(x,z,x1,z1,x2,z2)=>x>=x1&&x<=x2&&z>=z1&&z<=z2
// Address, storeys, roof estimate. Selected taller neighbours include simplified
// CityGML setback envelopes [upper elevation, xmin, zmin, xmax, zmax].
// No. 2 Tudor City Place. The long slender projection on the survey
// records the canopy over the arrival walk, not another occupied tower.
const gardenWings=p=>p.filter(([x,z])=>!(x>662.75&&z>196&&z<202.3))
const pathY=(x,z)=>{
 const blend=min(1,max(0,(x-674.61)/5.839))
 return 18.793-blend*(.171+.084*(z-199.14))-.133*max(0,x-680.449)
}
const data={
  1036205:['245 PARK AVE',45,187,[[35.7,31.2,-314.3,141.9,-262.4],[38.3,37.5,-309.7,130.2,-268.1],[188.2,44.2,-309.7,130.2,-268.1],[197.9,69,-309.7,97.1,-268.1]]],
  1076268:['277 PARK AVENUE',62,212,[[43.7,30.5,-397.9,144.6,-337.8],[57.9,30.5,-391.2,138,-344.3],[72.4,30.5,-387,131.2,-349.4],[214.3,30.5,-386.8,80.3,-349.4]]],
  1036223:['299 PARK AVE',42,175,[[174.9,25.4,-471,70,-423.2],[181.6,32.3,-463.7,62.6,-454.7]]],
  1035319:['100 PARK AVE',36,145,[[49.9,-90.8,169.3,-21.1,229],[63.1,-90.8,173,-25.3,225.3],[69.5,-90.8,178.1,-30.4,219.1],[77.5,-90.8,179.8,-30.4,219.1],[136.1,-51.7,179.8,-30.4,219.1],[139.9,-41.1,187.6,-30.4,206.6],[143.6,-51.7,187.9,-43.8,203.2]]],
  1017595:['90 PARK AVE',41,156,[[46.2,-83.4,248.1,-21,307.7],[66.7,-83.4,254.8,-28.4,300.9],[156.4,-58.7,260.5,-28.4,295]]],
  1035321:['295 MADISON AVE',45,164,[[25.8,-144.1,169.3,-88.5,196.7],[54.9,-144.1,170.9,-88.4,196.7],[74.2,-120.3,172.5,-88.5,196.7],[77.1,-118.6,177.5,-88.5,196.7],[150.5,-113.4,177.5,-88.5,192.6],[165.3,-110,179,-91.6,191.4],[169.5,-108.5,180.3,-92.9,189.7]]],
  1017597:['273 MADISON AVE',43,155,[[52.8,-144.6,247.9,-98.9,277.8],[63.3,-140.4,252.1,-98.9,277.8],[77.8,-137.9,252.1,-98.9,277.8],[85.2,-135.7,255.8,-98.9,277.8],[155.5,-131.7,255.8,-111.9,270.4]]],
  1036061:['FULLER BUILDING',42,150,[[32.1,-142.9,-1170.5,-96.9,-1144.7],[63.6,-142.9,-1167.9,-96.9,-1144.7],[67.2,-141.9,-1167.9,-96.9,-1146.2],[74.4,-141.9,-1167.9,-105.3,-1146.3],[77.4,-140.5,-1167.9,-107.6,-1146.3],[80.5,-139.4,-1167.9,-107.6,-1150.3],[141.1,-132.3,-1167,-115.7,-1150.3],[144.3,-129.8,-1166.9,-117.2,-1152.7],[148,-127.9,-1163.6,-118.6,-1154.2]]],
  1036051:['3 E 57 ST',9,40],
  1035771:['65 E 55 ST',37,162,[[8.3,-85.1,-1034.4,-41.2,-987.7],[24.6,-79.7,-1034.4,-41.2,-993.3],[28.4,-79.7,-1031.9,-41.2,-993.3],[154.6,-79.7,-1026.6,-46.3,-993.3],[163,-74,-1020.3,-53.2,-999.4]]],
  1035777:['57 E 55 ST',5,28],
  1035470:['488 MADISON AVE',24,81,[[38.8,-210,-716.3,-167.4,-655.3],[45.7,-210,-713.7,-167.4,-657.2],[51.9,-210.1,-711.8,-170.2,-659.6],[58.3,-210,-709.9,-172.5,-661.9],[65,-210.1,-707.4,-174.6,-664.2],[71.8,-210.1,-705.3,-176.6,-666.2],[74.8,-193.3,-702.6,-176.6,-673.5],[80,-190.2,-698,-176.6,-673.5],[87.6,-188.2,-694.2,-176.6,-677.3]]],
  1035464:['320 PARK AVE',33,142,[[44.7,-68.1,-636.5,-21.2,-576],[51.3,-68.1,-634.1,-23.6,-578.8],[67.7,-68.1,-628.9,-29.5,-583.8],[102.9,-68.1,-624.4,-34.1,-588.4],[129.3,-68.1,-617.4,-34.1,-594.9],[134.2,-66.4,-614.6,-34.1,-597.7],[137,-66.4,-611.5,-34.1,-600.7],[139.4,-66.4,-610,-34.1,-602.5],[145,-66.4,-608.4,-34.1,-604.2]]],
  1035469:['11 E 51 ST',7,28],
  1035454:['444 MADISON AVE',42,158,[[50.4,-196.1,-557.2,-167.7,-496.4],[57.1,-196,-553.7,-167.8,-499.9],[64.1,-196,-553.7,-171,-499.9],[69.8,-196,-550.4,-171.1,-503],[78,-196,-550.4,-174.1,-503],[83.2,-196,-549.3,-175.9,-504.6],[87.2,-196,-542.1,-176,-510.6],[151.5,-188.6,-542.1,-176,-510.6],[158.7,-188.6,-540,-176,-513.2]]],
  1035455:['437 MADISON AVE',39,154,[[53.2,-139.2,-549.7,-85.6,-503.5],[157.4,-132.9,-543.2,-89.6,-510.5]]],
  1035420:['400 MADISON AVE',20,82,[[49.9,-181.1,-396.4,-167.7,-339.4],[57.5,-181.2,-393.8,-169.8,-341.9],[67.8,-181.1,-391,-173.5,-344.9],[70.2,-181.1,-388.7,-173.5,-353.8],[74.5,-181.1,-382,-173.5,-353.8],[85.1,-181.1,-376.8,-175.3,-358.2]]],
  1035404:['383 MADISON AVE',44,221,[[46.7,-142.6,-318.4,-78.6,-258.1],[51.7,-139.5,-318.4,-78.6,-261.4],[93.8,-139.5,-315,-82.3,-261.4],[218.1,-136.2,-311.6,-85.9,-264.8],[229.3,-132.3,-308,-89.4,-268.4]]],
  1035440:['33 E 48 ST',40,167],
  1036460:['345 PARK AVE',44,192,[[27,31.7,-715.9,141.4,-655.7],[193.9,49.2,-703.5,135.5,-669.4]]],
  1036459:['GENERAL ELECTRIC',50,184,[[11.7,91.2,-636.7,144.9,-602.6],[58,97.8,-636.7,144.9,-602.6],[62.5,97.8,-636.6,141.4,-602.7],[70.3,97.8,-634,141.4,-602.7],[79.8,97.8,-631.4,138.9,-602.7],[83.9,97.8,-631.4,135.6,-602.7],[90.9,97.8,-627.6,135.6,-602.7],[182.1,108.9,-627.6,128.1,-608.8],[192.8,112,-624.6,124.9,-611.6]]],
  1036452:['557 LEXINGTON',28,92,[[65.2,168.3,-606.4,189.7,-576.2],[74.1,170.6,-606.4,189.7,-578.9],[77.2,172,-602.7,183.2,-580],[82,173.7,-602.7,183.2,-580],[92.1,173.7,-590.3,183.2,-581.8]]],
  1036903:['RITZ TOWER',42,146],
  1036492:['116 E 55 ST',4,19],
  1036489:['124 E 55 ST',4,17],
  1038909:['TRUMP WORLD TOWER',76,262],
  1038908:['327 E 47 ST',5,20],
  1090642:['821 1 AVE',35,169],
  1039205:['',49,169,[[124.2,650.2,-442.1,697.3,-420.3],[128.8,650.2,-438.9,695.2,-420.3],[131.8,651.8,-438.9,693.4,-420.3],[134.6,653.6,-438.9,691.6,-420.3],[140.6,655.1,-438.9,690.1,-420.3],[143.8,657.8,-438.9,687.5,-420.4],[146.5,659.2,-438.9,686,-420.3],[149.6,660.9,-438.9,684.3,-420.4],[169.9,662.8,-437.9,682.3,-421.3]]],
  1038755:['307 E 44 ST',16,51],
  1038671:['310 E 44 ST',16,50],
  1038672:['304 E 44 ST',5,26],
  1038665:['315 E 43 ST',10,32],
  1038666:['333 E 43 ST',10,33],
  1038661:['340 E 43 ST',3,13],
  1038664:['338 E 43 ST',3,13],
  1038662:['336 E 43 ST',3,13],
  1038663:['328 E 43 ST',10,31],
  1038652:['325 E 41 ST',10.5,33],
  1038653:['333 E 41 ST',6,21],
  1038654:['337 E 41 ST',3,14],
  1080449:['304 E 41 ST',10,33],
  1080448:['304 E 41 ST',10,44],
  1080450:['304 E 41 ST',10,33],
  1038646:['2 TUDOR CITY PLACE',14,42],
  1038647:['1 TUDOR CITY PLACE',26,89,[[74.9,711.4,169.4,740,229.1],[80.7,711.4,171.8,739.9,226.5],[83.2,719.6,177.6,734.3,220.7],[88.5,719.6,189.3,734.1,208.9]]],
  1040091:['21 BEEKMAN PLACE',5,19],
  1040092:['23 BEEKMAN PLACE',7,27],
  1040093:['',6,20],
  1040094:['29 BEEKMAN PLACE',6,26],
  1040095:['31 BEEKMAN PLACE',6,17],
  1040096:['33 BEEKMAN PLACE',5,21],
  1040097:['35 BEEKMAN PLACE',4,18],
  1040098:['37 BEEKMAN PLACE',5,18],
  1040099:['39 BEEKMAN PLACE',4,17],
  1040081:['17 BEEKMAN PLACE',5,23],
  1040082:['7 BEEKMAN PLACE',4,24],
  1040083:['5 BEEKMAN PLACE',5,24],
  1040109:['423 E 50 ST',5,17],
  1040121:['',5,17],
  1040110:['425 E 50 ST',5,19],
  1040100:['420 E 50 ST',5,16],
  1040724:['1 SUTTON PLACE',4,16],
  1040725:['3 SUTTON PLACE',4,15],
  1040726:['7 SUTTON PLACE',4,17],
  1040727:['11 SUTTON PLACE',3,13],
  1040728:['13 SUTTON PLACE',3,16],
  1040729:['15 SUTTON PLACE',4,17],
  1040730:['17 SUTTON PLACE',4,17],
  1040731:['19 SUTTON PLACE',4,19],
  1040732:['21 SUTTON PLACE',4,19],
  1040733:['4 SUTTON SQUARE',3.5,19],
  1040734:['6 SUTTON SQUARE',5,18],
  1040735:['6 SUTTON SQUARE',5,18],
  1040737:['8 SUTTON SQUARE',4,19],
  1040738:['14 SUTTON SQUARE',4,18],
  1085127:['16 SUTTON SQUARE',4,13],
  1040545:['446 E 58 ST',6,21],
  1040546:['440 E 58 ST',5,17],
  1040547:['436 E 58 ST',5,19],
  1040548:['434 E 58 ST',5,19],
  1040559:['442 E 58 ST',4,12],
  1040552:['422 E 58 ST',6,21],
  1040551:['426 E 58 ST',5,17],
  1040743:['7 SUTTON SQUARE',3,12],
  1040742:['3 RIVERVIEW TERRACE',4,17],
  1040741:['4 RIVERVIEW TERRACE',3.75,12],
  1040740:['5 RIVERVIEW TERRACE',4,18],
  1040739:['6 RIVERVIEW TERRACE',4,17],
  1078284:['7 SUTTON SQUARE',3,11],
  1040544:['16 SUTTON PLACE SOUTH',20,57,[[46.8,934,-1205.9,958.6,-1178.9],[55.6,937.7,-1205.9,958.5,-1178.9],[58.2,938.6,-1204.3,955.5,-1182.3],[60.3,942.8,-1197.2,950,-1188.1]]],
  1040543:['4 SUTTON PLACE SOUTH',14,62,[[47.4,948.7,-1172.1,958.4,-1144.9],[51.1,948.7,-1172.1,956.9,-1147.6]]],
  1040744:['25 SUTTON PLACE',14,60,[[49.6,989.4,-1241.8,1011.9,-1224.5],[53.5,991.9,-1238.8,1011.8,-1227.3]]],
  1040638:['30 SUTTON PLACE',14,50],
  1040542:['455 E 57 ST',16,51],
  1040541:['447 E 57 ST',15,62,[[47.8,897.2,-1169.2,914.4,-1144.9],[51.7,898.8,-1169.2,914.4,-1147.9],[56.7,901.2,-1158.2,914.4,-1147.9]]],
  1040539:['433 E 57 ST',16,50],
  1040084:['12 BEEKMAN PLACE',13,38],
  1040111:['20 BEEKMAN PLACE',13,37],
  1040113:['30 BEEKMAN PLACE',10,33],
  1040079:['1 BEEKMAN PLACE',17,64,[[6.9,896.7,-539.3,940.9,-496.4],[9.7,896.7,-539.3,929.6,-496.4],[13.4,896.7,-539.2,925.3,-496.4],[50.5,896.7,-539.2,923.6,-496.4],[60.1,896.7,-536.2,923.5,-496.4],[63.6,898,-534.6,915.9,-499.3],[67.5,901.2,-533.1,912.3,-502.9],[70.1,901.2,-529.9,906.7,-507.2],[72.4,901.2,-525.8,906.7,-512]]],
  1040141:['444 E 52 ST',11,34],
  1040142:['434 E 52 ST',13,38],
  1040143:['424 E 52 ST',13,49],
  1040144:['414 E 52 ST',13,50],
  1040140:['450 E 52 ST',14,55],
  1019481:['141 E 39 ST',19,71,[[55.2,216.7,281.6,238.2,307.5],[59.4,216.8,281.6,238.2,300.6],[72.4,222.1,288.6,232.4,300.6]]],
  1019484:['148 E 40 ST',2,8],
  1019142:['149 E 38 ST',2.75,14],
  1019100:['152 E 38 ST',3,11],
  1019118:['108 E 38 ST',24,88,[[29.1,58.4,404.9,85.6,431.7],[37.2,58.4,404.9,85.6,428.8],[47,58.4,407.6,85.6,427.4],[50.5,63.6,408.4,85.6,426.5],[62.9,64.2,411.6,79.7,425.3],[67.4,65.8,411.6,77.2,424],[73,65.9,411.6,77.2,422.5],[75.6,65.9,412.5,75.4,420.9],[87.3,68.1,412.5,75.4,420.9]]],
  1019078:['57 PARK AVE',6,27],
  1017198:['233 MADISON AVE',5.5,31],
  1017184:['48 PARK AVE',12,52],
  1017214:['36 E 38 ST',4,21],
  1017190:['397 5 AVE',8.5,43],
  1017123:['209 MADISON AVE',5,16],
  1017124:['207 MADISON AVE',2,18],
  1017113:['22 E 35 ST',5,20],
  1078766:['23 PARK AVE',5,22],
  1078767:['23 PARK AVE',5,22],
  1035728:['515 MADISON AVE',42,165,[[51.5,-142.7,-845,-96.6,-814.5],[66.4,-139.7,-845,-97.8,-816.3],[76.7,-136.8,-845,-97.8,-818],[87.6,-134,-845,-97.8,-821],[90.9,-129.8,-845,-97.8,-824.7],[153.2,-116.6,-845,-97.8,-830.2],[165.6,-116.6,-845,-97.8,-837.9]]],
  1035720:['12 E 53 ST',6,24],
  1035709:['10 E 53 ST',38,154,[[45.3,-257.4,-790.4,-226.6,-740.7],[154.1,-248.1,-781.4,-226.6,-748]]],
  1035747:['535 MADISON AVE',36,140],
  1035759:['540 MADISON AVE',37,146,[[12.4,-205.8,-954.6,-167.7,-924.6],[44,-205.8,-950.2,-171.2,-924.6],[138,-205.8,-944.5,-175.3,-924.5],[141.5,-195.6,-940.7,-181.8,-924.6],[148,-195.6,-932.4,-187.9,-924.6]]],
  1017097:['CUNY GRADUATE CENTER',15,52],
  1087934:['',19,65],
  1088121:['',20,68,[[64,-198.4,640.5,-167.4,670.2],[69.2,-198.4,640.5,-185.9,657.4]]],
  1035374:['YALE CLUB',22,95,[[86.7,-105.3,-131.6,-76.9,-97.7],[91.1,-105.3,-129.7,-78.2,-99.5],[96.7,-105.3,-113.3,-84.4,-103.8]]],
  1035778:['590 MADISON AVE',43,178,[[17.4,-226,-1114,-169,-1053]]]
}
const courtY=23.91
function morganFloor(x,z){
 if(z<500.61||z>535.31||x< -143.04||x> -68.959)return null
 if(x< -136.16)return abs(z-510.72)<(x< -137.3?4.98:1.322)?23.571+.339*(x+143.04)/6.88:null
 if(inside(x,z,-136.16,505.67,-128.02,515.65))return courtY
 if(inside(x,z,-128.08,501.09,-96.58,515.66)){
   if(inside(x,z,-126.59,502.64,-118.01,504.58))return null
   for(let x0 of [-104.73,-100.52])for(let z0 of [505.371,510.041])if(hypot(x-x0,z-z0)<1.269)return null
   return courtY
 }
 if(inside(x,z,-112.17,515.65,-105.712,524.76)||inside(x,z,-106.02,521.822,-102.321,524.065))return courtY
 if(inside(x,z,-102.381,516.78,-91.08,535.311)){
   if(inside(x,z,-100.927,526.919,-96.741,530.154))return null
   return courtY
 }
 if(inside(x,z,-91.136,527.153,-79.02,529.217)||inside(x,z,-89.824,522.098,-81.061,534.206)&&!(abs(abs(x+85.475)-3.115)<.528&&abs(abs(z-528.173)-4.403)<.517))return courtY
 if(inside(x,z,-79.171,520.888,-69.087,535.218)){
   if(abs(z-528.183)>2.343&&abs(z-528.183)<4.02&&abs(x+74.113)<2.979)return null
   if(x> -69.813&&abs(z-528.183)<2.672)return null
   return courtY
 }
 return null
}
const gardenY=z=>16.338+.01215*(z+1034.06)
const gardenSurface=(k,x,z)=>{
 const q=min(1,max(0,min(-973.23-z,z+1033.769)/5.9))
 return q*gardenY(z)+(1-q)*(k.height(...point(x,z))+.019)
}
const beds=[[-215.55,-1025.5,4.287],[-201.901,-1018.462,2.918],[-213.962,-1007.817,4.589],[-201.116,-997.153,3.035],[-216.957,-987.88,5.347],[-200.972,-980.136,2.722],[-210.871,-1018.894,2.176]]
const gardenSeats=[[-205.306,-1028.65],[-204.307,-1014.513],[-215.904,-996.864],[-204.227,-988.011],[-214.527,-978.322]]
// The two western banks taper back into the wall at the openings and
// behind the cafe. The same profile sets both the coping and clearance.
const gardenBank=z=>{
 const s=min(1,max(0,min(z+1032.413,-974.63-z)/5.78))
 return min(-219.78+s*(3.314+.775*sin((z+1012.36)*.23)+.522*cos((z+988.72)*.51)),-217.56+.07*(z+996.864)**2)
}
function gardenClear(x,z){
 if(!inside(x,z,-219.67,-1033.769,-198.243,-973.23))return false
 if(x<gardenBank(z)+.342)return false
 if(beds.some(([u,v,r])=>hypot(x-u,z-v)<r+.31))return false
 return !gardenSeats.some(([u,v])=>hypot(x-u,z-v)<1.215)
}
for(const [name,label,h,bins]of [
 ['morganLibrary','The Morgan Library & Museum',24,['1017181','1017186']],
 ['att','550 Madison Avenue',198,['1035769']],
 ['villard','Villard Houses',170,['1035462']],
 ['parkline','Park Avenue offices',216,['1036205','1076268','1036223']],
 ['parkMurray','Park Avenue at 40th',166,['1035319','1017595','1035321','1017597']],
 ['madisonNorth','Fuller Building',166,['1036061','1036051','1035771','1035777']],
 ['madisonCore','Madison at 51st',162,['1035470','1035464','1035469','1035454','1035455']],
 ['madisonClub','383 Madison Avenue',232,['1035420','1035404','1035440']],
 ['parkLex','General Electric Building',196,['1036460','1036459','1036452']],
 ['parkHotel','Ritz Tower',148,['1036903','1036492','1036489']],
 ['unEast','First Avenue at 47th',263,['1038909','1038908','1090642','1039205']],
 ['embassy','The Tudor City approach',53,['1038755','1038671','1038672','1038665','1038666','1038661','1038664','1038662','1038663']],
 ['tudorSouth','East 41st Street',94,['1038652','1038653','1038654','1080449','1080448','1080450','1038646','1038647']],
 ['beekman','Beekman Place',28,['1040091','1040092','1040093','1040094','1040095','1040096','1040097','1040098','1040099','1040081','1040082','1040083','1040109','1040121','1040110','1040100']],
 ['suttonSquare','Sutton Square',23,['1040724','1040725','1040726','1040727','1040728','1040729','1040730','1040731','1040732','1040733','1040734','1040735','1040737','1040738','1085127','1040545','1040546','1040547','1040548','1040559','1040552','1040551','1040743','1040742','1040741','1040740','1040739','1078284']],
 ['riverNorth','Sutton Place South',61,['1040544','1040543','1040744','1040638','1040542','1040541','1040539']],
 ['riverSouth','Beekman and East 52nd',70,['1040084','1040111','1040113','1040079','1040141','1040142','1040143','1040144','1040140']],
 ['lexSouth','Lexington at 38th',89,['1019481','1019484','1019142','1019100','1019118','1019078']],
 ['madisonSouth','Madison at 37th',55,['1017198','1017184','1017214','1017190','1017123','1017124','1017113','1078766','1078767']],
 ['madisonArt','Madison at 54th',178,['1035728','1035720','1035709','1035747','1035759']],
 ['altman','B. Altman & Company',68,['1017097','1087934','1088121']],
 ['vanderbilt','Yale Club',101,['1035374']],
 ['glassAtrium','590 Madison Avenue',186,['1035778']]
]){
 const p=L[name]={label,h,bins,north:29,combine:true,absoluteY:true,
   build(k,b,lod=0){k.group(X,0,Z,A,()=>draw(k,b,lod,name))}
 }
 p.phased=p.phaseMid=true
 if(name==='tudorSouth'){
   p.ignoreBins=['1038646']
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     const local=([x,z])=>[x-u,z-v]
     const strip=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]].map(local)
     p.walls=[
       gardenWings(b.members[1038646].map(([x,z])=>spot(x,z))).map(local),
       strip(662.875,192.665,669.987,206.167),
       strip(669.954,189.771,685.626,196.986),strip(669.954,201.294,685.626,208.682)
     ]
     p.walk=(x,z)=>inside(x+u,z+v,669.956,196.937,687.664,201.341)?pathY(x+u,z+v):undefined
   }
 }
 if(name==='morganLibrary'){
   p.phased=p.phaseMid=true
   p.ignoreBins=bins
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     p.walk=(x,z)=>morganFloor(x+u,z+v)
     p.block=(x,z)=>{
       x+=u;z+=v
       if(morganFloor(x,z)!=null)return false
       return inside(x,z,-143.083,522.533,-114.49,541.69)||inside(x,z,-141.61,485.43,-96,500.28)||
         inside(x,z,-136.847,500.16,-96,516.14)||inside(x,z,-112.604,516.09,-95.988,525.363)||
         inside(x,z,-102.911,516.081,-90.423,536.302)||inside(x,z,-90.502,519.701,-67.895,536.428)||
         inside(x,z,-90.498,513.957,-80.409,519.793)
     }
   }
 }
 if(name==='att'){
   p.ignoreBins=bins
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     p.walk=(x,z)=>gardenClear(x+u,z+v)?gardenSurface(k,x+u,z+v):null
     p.block=(x,z)=>{
       x+=u;z+=v
       if(inside(x,z,-197.789,-1034.461,-167.021,-973.094))return x< -172.61||abs(z+1003.802)>7.136
       return inside(x,z,-221.404,-1033.767,-197.789,-973.238)&&!gardenClear(x,z)||
         inside(x,z,-225.054,-1007.31,-220.912,-973.258)
     }
   }
 }
 if(name==='villard')p.init=(k,b)=>{
   const [u,v]=spot(b.x,b.z)
   p.walk=(x,z)=>inside(x+u,z+v,-143.247,-618.088,-121.002,-594.179)?21.488:null
   p.block=(x,z)=>x+u> -143.551&&x+u< -142.201&&abs(z+v+606.144)>3.267&&abs(z+v+606.144)<12.103
 }
}
// Street materials. Generate shared tiles from deterministic colours, no readback.
const iron=0x26292a,ink=0x18191c,cream=0xcfc0ab,ivory=0xe4d8c7,brass=0xba8e4e,wood=0x552d1c,brown=0x392317,warm=0xb29169,glass=0x35434b
// Tiled ashlar with individual block colour, lime seams, restrained flecks and occlusion.
function stone(k,c,id,base,w,h,cols,rows,brick=false,luster=.79){
 if(c[id])return c[id]
 const rand=k.rng(7517+base),rgb=[base>>16,base>>8&255,base&255]
 let t=k.tex(384,384,(g,W,H)=>{
   // Author texels directly. A GPU-to-CPU readback while the city is
   // compiling stalls the first frame of a jump to this district.
   const d=g.createImageData(W,H),r=d.data,dx=W/cols,dy=H/rows
   const values=Float32Array.from({length:cols*rows},()=>rand()*(brick?37:13)-(brick?22:8))
   const noise=c.noise||=Float32Array.from({length:16381},()=>(rand()+rand()-1)*17+(rand()<.008?-29:0))
   const seam=brick?19:-40
   for(let y=0,j=0;y<H;y++){
     const row=floor(y/dy),v=y-row*dy,offset=(row%2)*dx/2
     const shadow=v<1.012?seam:v<2.08?14:dy-v<1.35?-12:0
     for(let x=0;x<W;x++,j+=4){
       const col=floor((x+offset)/dx),u=x+offset-col*dx
       const a=values[row*cols+col%cols]+noise[(j>>2)%16381]+(u<.973?seam:shadow)
       r[j]=rgb[0]+a;r[j+1]=rgb[1]+a;r[j+2]=rgb[2]+a;r[j+3]=255
     }
   }
   g.putImageData(d,0,0)
 },true)
 t.wrapS=t.wrapT=k.T.RepeatWrapping;t.repeat.set(1/w,1/h)
 return c[id]=new k.T.MeshStandardMaterial({map:t,roughness:luster})
}
function stamp(k,c,key,w,h,fn,extra={}){
 return c[key]||=new k.T.MeshBasicMaterial({map:k.tex(w,h,fn),...extra})
}
function draw(k,b,lod,name){
 const {T,box:B,plane:P,rod:R,group:G,sphere:E}=k,near=!lod,far=lod===2,c=k.shared.eastMidMaterials||={}
 const grade=(x,z)=>k.height(...point(x,z)),r=k.rng(32145)
 const sphere=(x,y,z,r,m)=>E(x,y,z,r,r,r,m)
 const glow=c.glow||=new T.MeshBasicMaterial({color:0xffdc97})
 const gilded=far?0xd49b38:c.gold||=new T.MeshStandardMaterial({color:0xe1ac49,roughness:.347,metalness:.61,emissive:0x3f2607})
 const shade=(x,y,z,w,d,ry=0)=>P(x,y,z,w,d,c.ao||=stamp(k,c,'shade',96,96,(g,w)=>{
   let v=g.createRadialGradient(48,48,0,48,48,48)
   v.addColorStop(0,'rgba(16,7,2,.65)');v.addColorStop(.68,'rgba(16,7,2,.28)');v.addColorStop(1,'rgba(16,7,2,0)')
   g.fillStyle=v;g.fillRect(0,0,w,w)
 },{transparent:true,depthWrite:false}),ry,-Q)
 function title(x,y,z,w,h,text,color='#eac686',bg='#251e1d',a=0){
   P(x,y,z,w,h,stamp(k,c,text,512,80,(g,W,H)=>{
     g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=color;g.textAlign='center';g.font='bold 43px Georgia';g.fillText(text,256,55,489)
   }),a)
 }
 function arch(x,y,z,rx,ry,w,d,m,n=18){
   for(let i=0;i<n;i++){
     const a=PI*i/n,q=PI*(i+1)/n,u=cos(a)*rx,v=sin(a)*ry,X=cos(q)*rx,Z=sin(q)*ry
     B(x+(u+X)/2,y+(v+Z)/2,z,hypot(u-X,v-Z)+w*1.16/n,w,d,m,0,0,atan2(Z-v,X-u))
   }
 }
 function shape(g,m,x,y,z,ry=0){
   k.add(g,m,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
 }
 function ring(x,y,z,d,t,m,n=24){
   const g=new T.TorusGeometry(d,t,6,n).rotateX(Q)
   shape(g,m,x,y,z)
 }

 const tower=window.CityTowerKit(k,lod),skin=type=>far?0x465159:tower.skin(type)
 const limestone=far?cream:stone(k,c,'travertine',0xcfc1ac,4.54,3.773,4,7)
 const plain=far||name==='morganLibrary'||name==='madisonSouth'
 const concrete=plain?0x94887d:stone(k,c,'flags',0x988e81,4.125,3.154,4,3)
 const walnut=plain||name==='att'?wood:stone(k,c,'walnut',0x563221,1.387,2.916,6,1,false,.479)
 function cap(poly,y,m){
   const sh=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
   shape(new T.ShapeGeometry(sh).rotateX(-Q),m,0,y,0)
 }
 // 33 East 48th. The stepped glass shaft follows the irregular return
 // at 44.3 m and releases the narrow wing at 68 m. Use the same measured
 // silhouettes as the distant model, including the recessed plant floors.
 function east48(rings,y,wall){
   const flat=p=>p.map(([a,b])=>new T.Vector2(a,-b))
   const local=p=>p.map(([x,z])=>spot(x,z))
   const plane=new T.PlaneGeometry(),uv=plane.attributes.uv
   const [dx,dy]=wall?.userData?.towerPitch||[1.58,4.04]
   for(const [top,outer,inside,base] of rings){
     if(!base||top<=base)continue
     const p=local(outer),holes=inside.map(local),h=top-base,plant=base>=159.79
     const deck=new T.Shape(flat(p))
     for(const hole of holes)deck.holes.push(new T.Path(flat(hole)))
     const geo=new T.ShapeGeometry(deck).rotateX(-Q)
     shape(geo,0x605d58,0,y+top,0);geo.dispose()
     for(let q of [p,...holes]){
       const area=q.reduce((s,[x,z],i)=>s+x*q[(i+1)%q.length][1]-z*q[(i+1)%q.length][0],0)
       const ring=(area>0)===(q===p)?q.slice().reverse():q
       for(let i=0;i<ring.length;i++){
         const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=hypot(x-u,z-v)
         if(w<.016)continue
         G((x+u)/2,y+base,(z+v)/2,atan2(z-v,u-x),()=>{
           if(far||plant||w<.84){
             P(0,h/2,0,w,h,plant?0x515962:0x465159)
             if(!far&&q===p&&w>1)B(0,h-.122,.047,w,.179,.123,0x848785)
             if(near&&plant&&w>4&&q===p)for(let j=.284;j<h-.18;j+=.372)P(0,j,.014,w,.064,0x353b3d)
             return
           }
           const n=max(1,round(w/dx)),f=max(1,round(h/4.065))
           for(let j=0;j<4;j++)uv.setXY(j,j%2?dx*n:0,j<2?dy*f:0)
           k.add(plane,wall,new T.Matrix4().makeScale(w,h,1).setPosition(0,h/2,0))
           B(0,h-.121,.042,w,.241,.119,0x525d63)
           if(near)for(let j=0;j<n;j+=3)B(j*w/n-w*.5+.043,h*.5,.024,.064,h-.044,.094,0x617281)
         })
       }
     }
   }
   plane.dispose()
 }
 function slope(x,z,w,d,m,fn){
   const g=new T.PlaneGeometry(w,d,10,36).rotateX(-Q),p=g.attributes.position
   for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,p.getX(i),p.getZ(i))
   for(let j=0;j<p.count;j++)p.setY(j,fn(x+p.getX(j),z+p.getZ(j)))
   g.computeVertexNormals();shape(g,m,x,0,z)
 }
 const clearGlass=c.sheet||=new T.MeshStandardMaterial({color:0x91b7bd,transparent:true,opacity:.187,roughness:.23,side:T.DoubleSide,depthWrite:false})
 function spray(x,y,z,size,seed){
   if(!c.spray){
     const map=k.tex(256,256,(g,W,H)=>{
       let q=k.rng(8126)
       for(let j=0;j<122;j++){
         let a=j*2.395,R=55+q()*64,u=128+R*sin(a),v=128+R*cos(a)
         g.beginPath();g.moveTo(127,178);g.quadraticCurveTo((u+128)*.5,v+23,u,v)
         g.strokeStyle='#564529';g.lineWidth=.81;g.stroke()
         for(let i=0;i<23;i++){
           const t=.31+.64*q()
           g.beginPath()
           const x=128+(u-128)*t+(q()-.5)*34,y=171+(v-171)*t+(q()-.5)*33
           g.ellipse(x,y,1.8+q()*2.6,3.55+q()*3.3,q()*PI,0,tau)
           g.fillStyle=['#4d622f','#839343','#859856','#667f3b','#39572d','#758d42'][floor(q()*6)]
           g.fill()
         }
       }
     })
     c.spray=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.363,roughness:.861})
   }
   for(let j=0;j<4;j++)P(x,y,z,size*(1+j*.014),size,c.spray,seed+j*2.411,.786*sin(j+seed),j*1.954)
 }
 function tree(x,y,z,h,w=1){
   R(x,y,z,x,y+h*.704,z,.032*h,0x665340)
   for(let j=0;j<(near?13:5);j++){
     let a=j*2.4,q=w*h*(.079+.118*r()),v=x+q*sin(a),t=z+q*cos(a),u=y+h*(.62+.324*r())
     if(near)R(x,y+h*.377,z,v,u,t,.012*h,0x675342,5)
     spray(v,u,t,h*.426*w,a)
   }
 }
 function cafe(x,z,y){
   const m=0x463728
   R(x,y,z,x,y+.729,z,.046,iron)
   R(x,y+.715,z,x,y+.751,z,.482,cream,19)
   for(let s of S){
     B(x,y+.437,z+s*.723,.418,.077,.439,m)
     B(x,y+.717,z+s*.907,.417,.32,.079,m)
     for(let a of S)for(let d of S)B(x+a*.171,y+.227,z+s*.721+d*.173,.037,.442,.041,iron)
   }
   shade(x,y+.022,z,1.816,2.698)
 }
 if(name==='morganLibrary'){
   // Keep the current frame for the whole campus, yielding between each
   // large texture and room. A medium-range visit only needs the two
   // exterior finishes and never initializes the indoor artwork.
   G(0,courtY,0,0,()=>{
     const phase=k.phases||(f=>f()),steps=morganRooms()
     function morganDetail(){
       if(!steps.next().done)phase(morganDetail)
     }
     if(far)morganDetail()
     else phase(morganDetail)
   })
   return
 }
 function* morganRooms(){
   const red=far?0x914834:stone(k,c,'brownstone',0x79564a,2.462,2.394,10,29,true)
   if(!far)yield
   const wine=0x5f2821,lapis=0x283958
   function volume(x,z,X,Z,h,m){
     B((x+X)/2,(h-2)/2,(z+Z)/2,X-x,h+2,Z-z,m)
     B((x+X)/2,h-.114,(z+Z)/2,X-x+.033,.314,Z-z+.035,iron)
   }
   function classic(x,z,a,w,h,n,count,entry=0){
     if(far)return
     G(x,0,z,a,()=>{
       B(0,h-.457,.1,w,.494,.56,cream)
       B(0,h-1.314,.15,w,.163,.39,warm)
       B(0,1.017,.116,w,1.751,.265,limestone)
       for(let i=0;i<n;i++){
         let u=(i+.5-n/2)*w/n
         for(let j=0;j<count;j++){
           let H=(h-2.54)/count,Y=1.026+H*(j+.5),W=min(2.416,w/n*.514),door=entry&&j===0&&i===floorN(n/2)
           if(door){Y=2.493;W=3.011}
           B(u,Y,.117,W,door?4.927:H*.647,.143,ink)
           if(!near)continue
           P(u,Y,.204,W*.872,door?4.754:H*.576,door?brown:glass)
           B(u,Y,.238,.072,door?4.621:H*.648,.095,brass)
           if(!door)B(u,Y-H*.347,.263,W+.376,.174,.491,cream)
           B(u,Y+(door?2.612:H*.345),.246,W+.217,.224,.294,ivory)
         }
         if(near)B(u,h-.937,.112,.315,.642,.368,cream)
       }
     })
   }
   const floorN=Math.floor
   volume(-141.51,485.53,-96.03,500.197,19.81,red)
   classic(-118.771,485.49,PI,45.426,19.81,13,4)
   classic(-141.537,492.863,-Q,14.59,19.81,5,4,1)
   classic(-118.771,500.223,0,45.426,19.81,13,4)
   volume(-143.026,522.623,-114.532,541.67,14.299,limestone)
   volume(-134.001,516.091,-114.547,522.621,10.953,limestone)
   classic(-143.032,532.168,-Q,18.942,14.299,5,2)
   classic(-128.746,541.682,0,28.438,14.299,7,2)
   B(-111.82,21.609,497.058,7.308,4.306,8.929,iron)
   if(!near){
     B(-116.49,7.489,508.238,40.675,17.27,15.871,glass)
     B(-108.156,2.947,521.72,9.714,10.268,11.937,cream)
     B(-85.369,4.748,528.184,34.991,12.68,16.66,limestone)
     B(-85.39,3.882,517.381,10.259,8.373,6.893,limestone)
   }
   B(-85.384,11.913,528.13,35.029,.851,16.776,limestone)
   B(-85.385,12.953,528.15,29.414,1.527,11.411,0x7c7770)
   B(-85.4,11.323,536.582,35.163,.251,.427,warm)
   B(-85.419,2.664,537.131,6.885,7.337,2.481,limestone)
   for(let s of S){
     B(-85.419+2.926*s,3.786,538.581,.874,6.198,1.123,cream)
     R(-85.419+2.839*s,.318,538.982,-85.419+2.839*s,6.859,538.982,.383,ivory,16)
     if(near){
       B(-85.419+2.823*s,6.75,538.973,.967,.517,.973,ivory)
       B(-85.419+3.084*s,.027,540.333,1.088,1.864,2.364,cream)
       E(-85.419+3.071*s,1.236,540.393,.317,.428,.866,limestone)
       E(-85.419+3.064*s,1.871,540.868,.36,.443,.412,limestone)
     }
   }
   if(far)return
   for(let j=0;j<8;j++)B(-85.42,.405-.165*j,538.794+j*.332,5.12,.947,.721,limestone)
   B(-85.402,7.393,538.399,7.79,.847,2.276,limestone)
   B(-85.374,3.264,538.384,3.816,5.218,.183,ink)
   for(let s of S)B(-85.4+s*.856,3.212,538.51,1.599,5.074,.279,wood)
   arch(-85.408,7.638,538.942,3.548,2.562,.426,1.011,cream)
   for(let s of S){
     B(-85.42+10.533*s,5.735,536.519,2.692,5.721,.267,ink)
     B(-85.42+10.532*s,2.832,536.721,3.175,.273,.571,cream)
     if(near){
       for(let j=-4;j<=4;j++)B(-85.42+10.531*s+j*.286,5.724,536.693,.057,5.687,.09,brass)
       for(let j=-5;j<=5;j++)B(-85.42+10.531*s,5.722+j*.514,536.712,2.678,.06,.078,brass)
     }
   }
   if(!near)return
   yield
   const concrete=stone(k,c,'flags',0x988e81,4.125,3.154,4,3)
   yield
   const walnut=stone(k,c,'walnut',0x563221,1.387,2.916,6,1,false,.479)
   yield
   const rose=stone(k,c,'mrose',0xa9775f,4.66,5.61,3,4,false,.355)
   yield
   const marble=stone(k,c,'marble',0xceac8a,2.577,2.618,3,3,false,.324)
   yield
   const oakFloor=stone(k,c,'oak',0x8c6540,3.92,2.188,3,13,false,.511)
   yield
   const stoneFloor=stone(k,c,'atrium',0x857c70,4.451,3.098,4,3,false,.323)
   yield
   // Madison arrival. The approach has a mild ramp across the original setback.
   slope(-139.916,510.72,6.398,10.877,concrete,x=>-.339+.339*(x+143.04)/6.88)
   B(-116.4,-.249,510.707,40.522,.471,11.166,stoneFloor)
   B(-112.068,-.279,502.621,32.342,.527,5.042,stoneFloor)
   B(-108.697,-.314,520.941,8.081,.601,9.359,stoneFloor)
   B(-103.741,-.336,523.104,1.853,.627,4.694,stoneFloor)
   B(-136.808,4.662,510.729,.246,.887,11.286,iron)
   title(-136.948,4.652,510.728,8.383,.737,'THE MORGAN LIBRARY & MUSEUM','#f2eee2','#282726',-Q)
   for(let s of S){
     B(-136.799,2.152,510.719+s*1.644,.303,4.278,.132,iron)
     B(-136.804,2.163,510.722+s*3.566,.186,4.25,3.76,clearGlass)
     B(-136.822,2.132,510.712+s*3.571,.227,4.288,.096,iron)
     B(-136.416,2.075,510.717+s*1.561,.897,4.104,.087,clearGlass)
     B(-136.621,10.479,510.724+s*2.804,.079,11.329,5.514,clearGlass)
     for(let j=0;j<4;j++)B(-136.699,10.32,510.732+s*(.553+1.412*j),.129,11.812,.081,iron)
     B(-132.468,7.884,510.715+s*5.529,8.768,16.749,.214,limestone)
     B(-141.995,1.491,510.712+s*5.062,.315,3.593,.407,iron)
   }
   B(-128.293,7.927,502.715,.215,16.752,5.071,limestone)
   B(-96.213,8.203,508.104,.376,17.005,15.853,limestone)
   for(let j=0;j<4;j++){
     B(-96.401,7.616,502.194+j*3.962,.174,7.539,3.52,glass)
     for(let i=-1;i<=1;i++)B(-96.512,7.612,502.193+j*3.962+i*1.051,.121,7.614,.061,ivory)
   }
   B(-132.438,16.445,510.729,8.918,.369,11.506,ivory)
   B(-100.653,7.951,516.186,8.769,15.895,.128,clearGlass)
   for(let i=0;i<3;i++)B(-96.461-4.228*i,7.847,516.178,.138,15.98,.223,iron)
   // The southern wall is open at the lower storey of the gallery passage.
   B(-108.924,10.574,516.167,7.428,11.022,.157,clearGlass)
   for(let i=0;i<15;i++){
     let x=-127.571+i*2.224
     B(x,16.116,508.14,.128,.571,16.229,ivory)
     B(x,13.386,500.481,.143,6.038,.132,iron)
     if(i<14)B(x+1.092,16.372,508.141,2.153,.099,16.206,clearGlass)
   }
   for(let i=0;i<=11;i++)B(-112.232,16.402,500.242+1.458*i,32.05,.095,.126,ivory)
   for(let z of [502.41,514.166])for(let x of [-126.842,-115.744,-97.471]){
     R(x,.016,z,x,16.443,z,.103,iron,10)
     R(x,13.763,z,x+(x< -112?1:-1)*1.314,16.215,z,.063,iron)
   }
   B(-122.34,.579,503.601,7.884,1.18,1.198,walnut)
   B(-122.34,1.187,503.596,8.011,.124,1.286,ivory)
   title(-122.287,.811,504.211,2.081,.289,'TICKETS')
   for(let j=0;j<3;j++)B(-125.059+2.785*j,1.506,503.611,.662,.502,.141,iron,0,.18)
   for(let x of [-104.73,-100.52])for(let z of [505.371,510.041])cafe(x,z,0)
   title(-96.439,3.075,508.184,4.299,.63,'THE MORGAN CAFÉ','#302c27','#cfc2ab',-Q)
   for(let z of [500.23,515.981]){
     const x=z===500.23?-116.31:-120.03
     B(x,6.349,z,15.953,.484,1.926,iron)
     B(x,7.116,z+(z===500.23?.886:-.886),15.914,1.166,.116,clearGlass)
     for(let i=-4;i<=4;i++)B(x+i*1.936,7.102,z+(z===500.23?.919:-.919),.046,1.192,.074,iron)
   }
   B(-108.759,4.656,516.111,7.713,.762,.339,iron)
   title(-108.754,4.644,515.921,5.739,.499,'PIERPONT MORGAN’S LIBRARY','#f7ebce','#252628',PI)
   B(-112.786,3.656,520.802,.287,7.681,9.271,ivory)
   B(-104.981,3.704,518.54,.191,7.711,5.022,ivory)
   B(-108.76,3.691,525.441,7.813,7.727,.261,limestone)
   B(-108.795,7.582,520.757,7.87,.313,9.423,clearGlass)
   B(-103.893,3.19,520.861,2.124,6.973,.241,ivory)
   B(-103.842,3.145,525.342,2.234,6.341,.218,limestone)
   B(-103.893,6.291,523.055,2.402,.267,4.534,ivory)
   title(-108.81,1.801,525.29,3.78,.56,'←   STUDY   •   LIBRARY','#fbebd0','#34302b',PI)
   B(-85.393,-.273,528.162,34.984,.568,16.659,oakFloor)
   B(-96.821,-.272,517.903,12.231,.537,3.902,oakFloor)
   // Walls are interrupted for the study entry and the two rotunda doors.
   function split(x,z,w,h,door,m,a=0){
     G(x,0,z,a,()=>{
       if(door===null){B(0,h/2,0,w,h,.275,m);return}
       const x0=-w/2,x1=w/2
       for(let [u,v]of [[x0,door-1.305],[door+1.305,x1]])B((u+v)/2,h/2,0,v-u,h,.282,m)
       B(door,(h+3.912)/2,0,2.638,h-3.912,.296,m)
       for(let s of S)B(door+s*1.261,1.954,0,.163,3.932,.512,gilded)
       B(door,3.932,0,2.916,.265,.596,gilded)
     })
   }
   // At yaw -pi/2 the aperture coordinate runs south.
   split(-102.789,526.211,20.103,11.503,-3.278,rose,-Q)
   split(-96.634,516.222,12.414,11.493,null,rose)
   split(-85.387,536.331,35.044,11.529,null,limestone)
   split(-90.614,526.199,20.243,11.477,1.983,rose,-Q)
   split(-80.384,528.179,16.299,11.501,.003,rose,-Q)
   split(-68.047,528.141,16.359,11.501,null,limestone,Q)
   split(-74.196,519.974,12.407,11.49,null,limestone)
   split(-85.492,519.977,10.211,11.496,null,rose)
   volume(-90.482,514.094,-80.506,519.865,10.619,limestone)
   const textile=(key,w,h)=>stamp(k,c,key,w,h,(g,W,H)=>{
     g.fillStyle=key==='rug'?'#721e1e':'#152837';g.fillRect(0,0,W,H)
     const petal=(x,y,R,t)=>{
       g.save();g.translate(x,y);g.rotate(t)
       for(let j=0;j<8;j++){
         g.rotate(PI/4);g.fillStyle=j%2?'#b78149':'#e4ac5b'
         g.beginPath();g.ellipse(0,.562*R,.143*R,.364*R,0,0,tau);g.fill()
       }
       g.fillStyle='#712e1e';g.beginPath();g.arc(0,0,R*.218,0,tau);g.fill();g.restore()
     }
     const tile=new Path2D()
     for(let j=0;j<8;j++){
       const a=j*PI/4
       tile.moveTo(5*cos(a),5*sin(a))
       tile.ellipse(5*cos(a),5*sin(a),3.28,1.287,a,0,tau)
     }
     g.fillStyle='#cd9651'
     for(let i=0;i<17;i++)for(let j=0;j<round(H/30);j++){
       g.setTransform(1,0,0,1,i*30+8,j*30+8);g.fill(tile)
     }
     g.resetTransform()
     for(let j of [4,11,16,49,55,58]){
       g.strokeStyle='#e4bd83';g.lineWidth=j===11?4:2;g.strokeRect(j,j,w-2*j,h-2*j)
     }
     for(let q=31;q<H;q+=30)for(let x of [32,w-32])petal(x,q,15,0)
     for(let i=0;i<3;i++){
       let x=W/2,y=H*(.251+i*.249)
       g.fillStyle=i===1?'#183135':'#54211f';g.beginPath();g.arc(x,y,83,0,tau);g.fill()
       petal(x,y,73,PI/8)
       for(let j=0;j<20;j++)petal(x+79*sin(tau*j/20),y+79*cos(tau*j/20),9,.3)
     }
   })
   const books=variant=>stamp(k,c,'vellum'+variant,256,448,(g,w,h)=>{
     const rnd=k.rng(132491+variant*41)
     const tones=['#513320','#3c2c20','#482a20','#5c402d','#82573a','#5e2b27','#5c382e','#47331f','#2a3430','#62533d','#70452e','#39281b']
     g.fillStyle='#150e0c';g.fillRect(0,0,w,h)
     for(let j=0;j<7;j++){
       let y=62+64*j
       for(let x=1;x<w;){
         const b=4+floor(rnd()*12),u=42+floor(rnd()*17)
         g.fillStyle=tones[floor(rnd()*tones.length)];g.fillRect(x,y-u,b-1,u)
         g.fillStyle='rgba(255,217,163,.17)';g.fillRect(x+1,y-u+1,1,u-2)
         g.fillStyle=rnd()<.5?'#261716':'#702c26';g.fillRect(x+1,y-u+8,b-3,11)
         g.fillStyle='#b9965e';for(let t of [3,6,11,13,19,u-4])g.fillRect(x+1,y-u+t,b-3,1)
         x+=b
       }
       g.fillStyle='#684323';g.fillRect(0,y,w,3)
       g.fillStyle='#af8149';g.fillRect(0,y,w,1)
     }
     let v=g.createLinearGradient(0,0,w,0)
     v.addColorStop(0,'#1204008c');v.addColorStop(.24,'#12040000');v.addColorStop(.75,'#12040000');v.addColorStop(1,'#12040083')
     g.fillStyle=v;g.fillRect(0,0,w,h)
   })
   function cases(x,z,a,w,n,tiers=3){
     G(x,0,z,a,()=>{
       const u=w/n
       B(0,1.527*tiers,.134,w,3.054*tiers,.315,brown)
       for(let t=0;t<tiers;t++){
         const y=t*3.021
         B(0,y+.188,.242,w-.034,.354,.354,walnut)
         B(0,y+2.924,.257,w,.193,.327,walnut)
         B(0,y+3.022,.436,w-.047,.041,.07,brass)
         for(let j=0;j<n;j++){
           const p=(j+.5-n*.5)*u
           P(p,y+1.568,.307,u-.063,2.438,books((t*n+j)%6))
           for(let v=1;v<7;v++)B(p,y+.349+v*.348,.342,u-.061,.031,.062,wood)
           B(p-u/2+.012,y+1.585,.388,.088,2.664,.125,walnut)
           B(p-u/2+.014,y+1.588,.452,.017,2.456,.017,gilded)
           if(j%2===0){
             B(p,y+2.813,.405,.26,.102,.068,brass)
             B(p,y+1.406,.394,.024,2.024,.052,brass)
           }
         }
         if(!t)continue
         B(0,y-.021,.786,w+.044,.119,1.126,walnut)
         B(0,y+.098,1.282,w+.087,.172,.136,wood)
         R(-w/2,y+.904,1.292,w/2,y+.904,1.292,.034,gilded)
         for(let j=0;j<=n*5;j++){
           let X=w*(j/(n*5)-.5)
           B(X,y+.491,1.299,.026,.81,.024,brass)
           if(j%5===0){B(X,y+.481,1.29,.071,.949,.073,gilded);sphere(X,y+.967,1.298,.067,brass)}
         }
       }
     })
   }
   yield
   for(let i=0;i<6;i++){books(i);yield}
   textile('rug',512,768)
   yield
   textile('weave',512,704)
   yield
   // Original roundels and an imaginary wooded river landscape, using
   // cross-hatched silhouettes and a gold leaf border at panel resolution.
   const mural=stamp(k,c,'landscape',384,464,(g,W,H)=>{
     const r=k.rng(54395),sky=g.createLinearGradient(0,0,0,H)
     sky.addColorStop(0,'#193347');sky.addColorStop(.454,'#c68a50')
     sky.addColorStop(.52,'#bfa66b');sky.addColorStop(1,'#3f4946')
     g.fillStyle=sky;g.fillRect(0,0,W,H)
     g.fillStyle='#ddbc78';g.beginPath();g.arc(232,121,56,0,tau);g.fill()
     for(let j=0;j<5;j++){
       g.fillStyle=['#79725a','#825741','#534c37','#414537','#35362a'][j]
       g.beginPath();g.moveTo(0,330)
       for(let x=0;x<=W;x+=4)g.lineTo(x,198+j*17+12*sin(x*.027+j*4)+19*sin(x*.068+j)+4*r())
       g.lineTo(W,312);g.lineTo(0,295);g.fill()
     }
     for(let j=0;j<12;j++){
       let x=90+j*11,h=151+r()*34
       g.fillStyle=j%2?'#c29e63':'#876841';g.fillRect(x,h,16,69)
       for(let i=0;i<4;i++){g.fillStyle='#362d25';g.fillRect(x+4,h+7+10*i,3,6)}
       g.beginPath();g.moveTo(x-3,h);g.lineTo(x+7,h-12);g.lineTo(x+18,h);g.fill()
     }
     for(let j=0;j<510;j++){
       g.fillStyle=['#3d3931','#896f44','#e7bd74','#b89b6a'][j%4]
       g.fillRect(375*r(),300+r()*168,3+r()*21,1.56)
     }
     for(let x of [37,64,319,342]){
       g.fillStyle='#2b2820';g.fillRect(x-6,91,13,332)
       for(let j=0;j<128;j++){
         g.fillStyle=['#433620','#263729','#575031','#8a7840'][j%4]
         g.beginPath();g.ellipse(x+(r()-.5)*92,81+(r()-.5)*143,4+r()*12,5+r()*16,r()*PI,0,tau);g.fill()
       }
     }
     for(let j=0;j<14000;j++){
       g.fillStyle=j%2?'#efca863b':'#17140e2d';g.fillRect(W*r(),H*r(),1.47,1.61)
     }
     for(let a of [3,7,16,21,31]){
       g.strokeStyle=a%2?'#c59650':'#493321';g.lineWidth=3;g.strokeRect(a,a,W-2*a,H-2*a)
     }
   })
   function fireplace(x,z,a){
     G(x,0,z,a,()=>{
       B(0,4.407,.228,4.124,8.727,.563,brown)
       B(0,1.122,.529,3.145,2.203,.398,ink)
       for(let s of S)for(let i=0;i<3;i++)B(s*(1.491+.193*i),1.163,.847,.201,2.396,.548,marble)
       B(0,2.339,.763,4.061,.439,.721,marble)
       B(0,2.651,.81,4.312,.159,.818,ivory)
       B(0,.104,.749,4.311,.198,1.142,marble)
       for(let i=-7;i<=7;i++)R(i*.159,.157,.844,i*.159,.702,.844,.018,brass)
       B(0,5.368,.608,3.793,4.779,.132,gilded)
       P(0,5.368,.691,3.539,4.546,mural)
     })
   }
   yield
   // West study with timber coffers, damask walls, portfolio desk and inlaid cabinets.
   P(-96.679,.041,527.787,9.227,12.427,textile('rug',512,768),0,-Q)
   B(-96.731,8.748,526.228,12.034,.354,20.063,wood)
   for(let j=0;j<=5;j++)B(-102.651+2.379*j,8.529,526.172,.189,.341,20.273,gilded)
   for(let j=0;j<=8;j++)B(-96.697,8.527,516.476+2.463*j,12.04,.287,.166,wood)
   cases(-96.744,516.397,0,11.728,9,2)
   cases(-96.749,536.181,PI,11.637,9,2)
   fireplace(-102.6,529.109,Q)
   for(let j=0;j<2;j++){
     const X=-98.901+j*1.207
     B(X,.543,528.261,.677,1.102,1.643,walnut)
     for(let k=0;k<4;k++){
       B(X,.192+k*.237,529.097,.549,.209,.091,wood)
       B(X,.192+k*.237,529.162,.185,.039,.083,brass)
     }
   }
   B(-98.314,1.152,528.26,3.206,.148,1.887,walnut)
   B(-98.263,1.237,528.26,1.974,.041,1.444,0x224030)
   for(let j=0;j<7;j++)B(-99.332,1.246+.084*j,528.653,.567,.083,.41,j%2?wine:brown,.05*j)
   R(-97.274,1.216,527.84,-97.274,1.946,527.84,.045,brass)
   E(-97.274,1.946,527.84,.353,.157,.206,0x457256)
   B(-98.388,.516,526.996,1.006,.124,.735,wood)
   B(-98.388,.993,526.634,.969,.914,.202,wine)
   for(let s of S)for(let q of S)B(-98.388+s*.393,.271,526.98+q*.296,.077,.547,.079,wood)
   yield
   // The rotunda opens to study and library. Porphyry disc and lapis columns.
   P(-85.509,.04,528.096,9.885,16.072,marble,0,-Q)
   for(const [size,y,m]of [[3.482,.063,brown],[3.247,.074,cream],[2.934,.089,brass],[2.808,.096,wine]]){
     shape(new T.CircleGeometry(size,56).rotateX(-Q),m,-85.462,y,528.186)
   }
   for(let j=0;j<4;j++)G(-85.475,0,528.173,Q*j,()=>{
     for(let s of S){
       R(s*3.115,.298,-4.403,s*3.115,6.633,-4.403,.288,lapis,15)
       R(s*3.114,.138,-4.402,s*3.114,.82,-4.402,.423,rose,12)
       R(s*3.114,6.349,-4.402,s*3.114,6.783,-4.402,.419,gilded,12)
       B(s*3.114,6.872,-4.402,.991,.232,.998,marble)
     }
     arch(0,6.916,-4.411,3.12,2.527,.413,.852,marble,26)
     arch(0,6.929,-3.941,3.117,2.533,.114,.093,gilded,24)
     if(!(j%2))B(0,5.334,-6.945,9.964,10.701,.462,rose)
     for(let s of S){
       B(s*3.091,.561,-4.302,.924,.176,.925,cream)
       for(let a of [1.119,1.267,6.058,6.206])R(s*3.115,a,-4.401,s*3.115,a+.082,-4.401,.321,gilded,13)
     }
     B(0,7.818,-4.757,4.382,1.708,.449,brass)
     P(0,7.814,-4.517,4.103,1.455,mural)
     for(let i=-7;i<=7;i++)B(i*.519,6.536,-4.257,.134,.224,.192,gilded)
     B(0,6.787,-4.551,9.954,.272,.83,marble)
     if(j%2){
       B(0,4.358,-4.745,3.712,.447,.426,ivory)
       B(0,5.366,-4.829,3.353,1.477,.274,gilded)
       P(0,5.368,-4.648,3.226,1.335,textile('weave',512,704))
       for(let s of S){
         B(1.734*s,1.958,-4.761,.42,4.211,.544,marble)
         B(1.734*s,3.927,-4.743,.581,.278,.677,ivory)
       }
       title(0,4.309,-4.504,2.279,.366,j===1?'STUDY':'LIBRARY')
     }else{
       B(0,3.218,-6.662,3.537,6.406,.215,walnut)
       for(let s of S)B(s*.782,2.983,-6.506,1.427,5.578,.14,brown)
     }
   })
   B(-85.449,11.147,528.173,10.136,.323,15.934,ivory)
   const vault=c.vault||=new T.MeshStandardMaterial({side:T.BackSide,color:0xad835a,roughness:.54})
   shape(new T.SphereGeometry(1,36,14,0,tau,0,Q).scale(5.84,2.786,5.84),vault,-85.48,8.239,528.171)
   for(let j=0;j<16;j++){
     let a=j*tau/16
     E(-85.48+2.068*sin(a),10.796,528.171+2.068*cos(a),.316,.106,.349,lapis)
   }
   for(let [w,y]of [[4.01,10.142],[2.608,10.637],[1.567,10.886]])ring(-85.48,y,528.171,w,.057,gilded,40)
   yield
   // East Room, three tiers of walnut cases, north leaded windows, east hearth.
   cases(-74.151,536.171,PI,11.993,10)
   cases(-78.763,520.139,0,2.813,2)
   cases(-69.679,520.139,0,2.89,2)
   cases(-74.224,520.14,0,1.948,2)
   for(let s of S){
     yield
     cases(-68.205,528.163+s*5.092,-Q,5.923,5)
     cases(-80.219,528.162+s*4.884,Q,6.241,5)
     const x=-74.213+s*2.068
     B(x,4.866,520.317,1.942,8.332,.167,brown)
     P(x,4.928,520.417,1.782,7.84,stamp(k,c,'lead',128,512,(g,w,h)=>{
       const r=k.rng(984)
       for(let i=0;i<8;i++)for(let j=0;j<32;j++){
         g.fillStyle=['#fff4d8','#f5dfb9','#c3a875','#bfc8be'][floorN(r()*4)];g.fillRect(i*16,j*16,15,15)
       }
       for(let j=0;j<4;j++){
         g.beginPath();g.arc(64,72+j*113,28,0,tau);g.fillStyle='#394b62';g.fill()
         g.strokeStyle='#bc9657';g.lineWidth=5;g.stroke()
       }
     }))
     B(x,4.912,520.462,.092,7.991,.114,brass)
   }
   yield
   fireplace(-68.205,528.194,-Q)
   B(-80.08,6.881,528.18,.287,4.24,3.467,walnut)
   P(-80.006,6.724,528.166,2.921,3.487,textile('weave',512,704),Q)
   P(-74.11,.045,528.181,8.399,12.411,textile('rug',512,768),0,-Q)
   for(let s of S){
     let z=528.184+3.205*s
     shade(-74.11,.058,z,7.031,2.256)
     B(-74.11,.534,z,4.895,.981,.801,wood)
     B(-74.11,1.049,z,5.467,.089,1.066,brass)
     B(-74.11,1.107,z,5.403,.046,1.021,wine)
     B(-74.11,1.368,z,5.417,.513,1.033,clearGlass)
     for(let q of S)for(let u of S)B(-74.11+q*2.701,1.391,z+u*.514,.027,.511,.028,brass)
     for(let j=-2;j<=2;j++){
       let x=-74.11+j*1.041
       B(x,1.153,z,.721,.077,.502,brown)
       for(let a of S){
         B(x+a*.172,1.218,z,.348,.035,.484,0xd1b687,0,0,-a*.145)
         for(let i=0;i<9;i++)B(x+a*.164,1.256,z-.154+i*.034,.187,.006,.009,0x573921,0,0,-a*.145)
       }
     }
   }
   yield
   B(-74.142,10.998,528.148,12.119,.247,16.068,lapis)
   for(let j=0;j<3;j++){
     const z=522.769+j*5.357
     P(-74.149,10.842,z,10.941,4.973,textile('weave',512,704),0,Q,0)
     for(let s of S)B(-74.162,10.516,z+s*2.474,11.424,.361,.162,gilded)
     R(-74.182,10.536,z,-74.182,10.847,z,1.927,gilded,36)
     R(-74.183,10.489,z,-74.183,10.551,z,1.839,lapis,36)
     shape(new T.CircleGeometry(1.231,40).rotateX(Q),mural,-74.183,10.468,z)
     for(let i=0;i<12;i++)sphere(-74.181+1.493*sin(i*PI/6),10.45,z+1.493*cos(i*PI/6),.121,brass)
   }
   for(let s of S){
     for(let j=0;j<4;j++){
       B(-74.138+s*(5.871-.212*j),9.273+.323*j,528.143,.461,.424,16.095,j%2?gilded:wood)
       B(-74.17,9.202+.308*j,528.135+s*(7.918-.216*j),11.357,.393,.478,j%2?wood:gilded)
     }
     for(let j=0;j<5;j++)G(-74.151+s*5.506,0,521.985+j*3.041,-s*Q,()=>{
       arch(0,9.551,.187,1.423,.971,.229,.557,brass)
       P(0,9.93,.361,1.834,.653,textile('weave',512,704))
     })
   }
 }
 if(name==='att'){
   // Johnson and Burgee's street envelope, in the local Madison frame.
   // X runs from 55th toward 56th, Z from the garden out to the avenue.
   // The two 55th/56th openings at the garden end pass light through to
   // the side streets. Keep the existing garden path and arcade limits.
   const phase=far||!k.phases?fn=>fn():k.phases
   const w=61.259,d=30.737,bronze=0x60483b,rim=0x473b32,resin=0x241e1b
   const yAt=(x,z)=>grade(-166.981+z,-1003.791-x)-16.241
   const pane=near?(window.CityFifthGlazing?.(k)||clearGlass):glass
   const pink=far?0x9f7668:stone(k,c,'roseStony',0xc29e90,5.129,3.701,4,6)
   const portico=(fn)=>G(-166.981,16.241,-1003.791,Q,fn)
   function shell(x0,x1,lo,hi,depth,holes,face=pink){
     const contour=new T.Shape()
     contour.moveTo(x0,lo);contour.lineTo(x1,lo)
     contour.lineTo(x1,hi);contour.lineTo(x0,hi);contour.closePath()
     for(const [x,y,a,h,arched] of holes){
       const hole=new T.Path()
       if(h){
         hole.moveTo(x-a/2,y);hole.lineTo(x-a/2,h)
         if(arched)hole.absarc(x,h,a/2,PI,0,true)
         else hole.lineTo(x+a/2,h)
         hole.lineTo(x+a/2,y);hole.closePath()
       }else hole.absarc(x,y,a,0,tau,true)
       contour.holes.push(hole)
     }
     const slab=new T.ExtrudeGeometry(contour,{depth,bevelEnabled:false,curveSegments:near?26:13})
     shape(slab,face,0,0,-depth);slab.dispose()
   }
   function sconce(x,y,z){
     B(x,y,z,.239,.359,.058,bronze)
     R(x,y,z,x,y,z+.141,.048,rim,8)
     R(x,y+.042,z+.136,x,y+.18,z+.136,.096,glow,12)
     R(x,y-.072,z+.136,x,y+.062,z+.136,.105,bronze,12)
     R(x,y+.158,z+.136,x,y+.191,z+.136,.118,brass,12)
   }
   function reveal(x,h,width,thick,z=0){
     // Cut rather than paint the wedge joints over each lintel.
     const n=max(7,round(width/.577))
     for(let i=0;i<=n;i++){
       const a=(i/n-.5)*width
       R(x+a,h+.015,z+.004,x+a*1.108,h+thick,z+.004,.007,0x947c72,4)
     }
   }
   function bronzeDoors(x,y,z,a,b,material=pane){
     G(x,y,z,0,()=>{
       B(0,b+.067,.013,a+.068,.134,.239,bronze)
       B(0,.069,.032,a-.058,.132,.068,rim)
       for(let s of S){
          P(s*a/4,b/2,.016,a/2-.078,b-.123,material)
          B(s*(a/2-.031),b/2,.029,.073,b,.194,bronze)
          B(s*.031,b/2,.063,.045,b,.064,rim)
          B(s*a/4,b-.034,.048,a/2-.083,.057,.112,bronze)
          if(!near)continue
          for(let u of [.712,1.492])R(s*.137,u,.044,s*.137,u,.155,.018,brass,6)
          R(s*.137,.647,.155,s*.137,1.583,.155,.024,brass,8)
          B(s*a/4,1.269,.023,a*.444,.011,.013,0xa69f89)
       }
     })
   }
   function lintelScreen(x,y,z,W,H,count=3){
     // Thin sacrificial privacy panels as photographed on the vacant
     // 55th Street corner. Recess them behind the structural glass.
     const silk=c.madisonScreens||=new T.MeshStandardMaterial({color:0xe1d4c6,roughness:.917,emissive:0x604c37,emissiveIntensity:.623})
     B(x,y+H/2,z-.481,W-.022,H,.107,silk)
     B(x,y+.203,z-.142,W-.036,.403,.347,bronze)
     B(x,y+.397,z-.039,W-.112,.038,.037,brass)
     if(!near)return
     for(let i=1;i<count;i++){
       const p=x+(i/count-.5)*W
       B(p,y+H/2,z-.416,.022,H-.134,.021,0x9d8874)
     }
     B(x,y+H-.068,z-.312,W-.137,.029,.15,glow)
   }
   function dining(x,y,z,W){
     // Warm private dining behind the 56th Street panes. Stools, velvet
     // curved backs and shallow cone lamps distinguish it from the lobby.
     B(x,y+2.481,z-4.357,W+.136,5.439,.176,0x3e1c18)
     B(x,y-.091,z-2.201,W+.108,.174,4.422,0x40281d)
     if(!near)return
     for(let i=-1;i<=1;i++){
       const X=x+i*W*.31,D=z-2.194+(i?-.267:.393)
       B(X,y+2.142,z-4.231,W*.291,4.313,.101,0x762820)
       B(X,y+2.187,z-4.148,W*.251,.076,.118,brass)
       R(X,y+.164,D,X,y+.762,D,.075,brass,9)
       R(X,y+.738,D,X,y+.811,D,.634,0x724433,20)
       for(let s of S){
         const u=X+s*.372,v=D-.661
         B(u,y+.491,v,.664,.169,.602,0x5e201b)
         B(u,y+.763,v-.257,.671,.491,.144,0x942f26)
         B(u,y+.256,v,.448,.449,.434,bronze)
         R(u,y+.812,D,u,y+.843,D,.184,ivory,12)
         R(u,y+.817,D+.286,u,y+.948,D+.286,.052,0xaba28e,7)
       }
       R(X,y+2.172,D,X,y+4.762,D,.016,brass,4)
       R(X,y+2.017,D,X,y+2.234,D,.136,brass,8)
       E(X,y+1.969,D,.143,.211,.145,glow)
     }
     k.night?.light(x,y+1.917,z-.276,0xffbe83,.634,'store')
   }
   function gardenRoom(s,x,y,W,H){
     // These bays are actually outdoor rooms. Afternoon light reaches
     // the pavement from the west under the sloping glass roof.
     const z=-7.292
     B(x,y-.194,z*.5+.029,W+.331,.391,-z+.057,limestone)
     B(x,H+.108,z*.5-.059,W+.557,.228,-z-.117,0xc8b19e)
     B(x-s*(W/2+.219),(H+y)/2,z*.5-.065,.49,H-y+.127,-z-.129,pink)
     B(x,(H+y)/2,z-.209,W+.382,H-y+.073,.18,0x513a30)
     P(x,(H+y)/2,z-.059,W-.02,H-y,pane)
     if(!near)return
     for(let i=0;i<=5;i++)B(x+W*(i/5-.5),(H+y)/2,z+.008,.055,H-y,.11,bronze)
     for(let i=0;i<3;i++){
       const a=x+s*2.421,v=-2.094-1.892*i
       for(let j=-1;j<=1;j++){
         B(x+j*2.365,H-.014,v,.103,.032,.111,resin)
         B(x+j*2.365,H-.029,v,.069,.018,.069,glow)
       }
       if(i===2)continue
       // Pale enamel cafe chairs and balanced pedestal tables.
       R(a,y+.07,v,a,y+.791,v,.048,bronze,6)
       R(a,y+.013,v,a,y+.078,v,.262,0x6c665c,12)
       R(a,y+.773,v,a,y+.818,v,.458,ivory,16)
       shade(a,y+.017,v,2.698,1.719)
       for(let u of S){
         B(a+u*.696,y+.449,v,.398,.062,.446,ivory)
         B(a+u*.901,y+.748,v,.052,.232,.437,ivory)
         for(let j of S){
           R(a+u*.943,y,v+j*.189,a+u*.882,y+.831,v+j*.202,.019,ivory,5)
           R(a+u*.479,y,v+j*.189,a+u*.538,y+.423,v+j*.19,.021,ivory,5)
         }
       }
     }
     // The north porch is the restaurant arrival off 56th Street.
     if(s>0){
       bronzeDoors(x-.278,y,z+.133,2.807,2.899)
       B(x-.277,y+3.298,z+.027,2.93,.512,.264,0x231918)
       title(x-.269,y+3.31,z+.174,1.928,.327,'COTE 550','#fae7c8','#201614')
       B(x-.219,y+.017,z+1.783,2.619,.024,2.743,0x661818)
       B(x-2.388,y+.617,-2.714,.784,1.185,.539,0x2d211e)
       B(x-2.393,y+1.219,-2.712,.856,.052,.584,brass)
       k.night?.light(x-.277,y+3.099,z+.341,0xff9a70,.819,'store')
     }
   }
   function flank(s){
     // Three roundlights and raked lintels on each side. Mirror the
     // garden opening but keep the floor near the adjoining curb.
     const radius=1.768,mid=9.705,W=7.972,cx=9.698
     const t=s*w*.5,level=q=>yAt(t,-s*q-d/2)
     const H=4.34+level(0)
     G(t,0,-d/2,s*Q,()=>{
       const cuts=[]
       for(let j=-1;j<=1;j++)cuts.push([j*cx,-1.22,W,H],[j*cx,mid,radius])
       shell(-d/2,d/2,-1.242,36.079,1.045,cuts)
       const disk=new T.CircleGeometry(radius+.013,near?52:20)
       for(let j=-1;j<=1;j++){
         const x=j*cx,y=max(level(x-W/2),level(x+W/2))+.025
         shape(disk,0x292625,x,mid,-1.179)
         if(near){
           shape(disk,pane,x,mid,-.353)
           const curb=new T.RingGeometry(radius-.007,radius+.198,52)
           shape(curb,0xae9384,x,mid,.015);curb.dispose()
           const rimGeo=new T.TorusGeometry(radius-.037,.071,5,36)
           shape(rimGeo,pink,x,mid,-.067);rimGeo.dispose()
           B(x,mid,-.417,.052,radius*2,.094,rim)
           reveal(x,H,W,.935)
         }
         if(j===s){
           gardenRoom(s,x,y,W,H)
           for(let a of S)sconce(x+a*(W/2+.414),H-.442,.021)
           continue
         }
         B(x,y-.136,-.577,W+.065,.279,1.197,pink)
         if(s<0)lintelScreen(x,y,-.819,W,H-y)
         else dining(x,y,-.742,W)
         P(x,(H+y)/2,-.657,W-.039,H-y,pane)
         for(let a of S){
           B(x+a*(W/2-.062),(H+y)/2,-.661,.107,H-y,.155,bronze)
           B(x+a*(W/6),(H+y)/2,-.672,.042,H-y,.08,bronze)
         }
         B(x,H-.061,-.618,W-.079,.116,.168,rim)
         B(x,y+.004,-.352,W-.087,.054,.683,bronze)
         if(near){
           B(x,H-.017,-.382,W-.314,.032,.047,glow)
           B(x,y+.051,-.662,W-.153,.082,.087,rim)
           k.night?.canopy(x,H-.065,-.248,W-.37,.729,0xffd498,.495)
         }
       }
       disk.dispose()
       if(!near)return
       sconce(-s*(d/2-.876),H-.392,.035)
       // Low bronze plinth follows the slope rather than cutting across it.
       for(let [a,b] of [[-d/2,-cx-W/2],[-cx+W/2,-W/2],[W/2,cx-W/2],[cx+W/2,d/2]]){
         let u=(a+b)*.5,v=level(u)
         B(u,v+.061,.008,b-a-.007,.676,.031,0x927051)
         B(u,v+.396,.016,b-a-.007,.04,.044,0xb39366)
       }
       if(s===-1){
         // The city surface is inset around the mapped notch on East
         // 55th. Bridge only that edge below the regular walking route.
         slope(1.772,.154,27.179,1.831,concrete,(u,v)=>yAt(t+s*v,-d/2-s*u)+.014)
       }
     })
   }
   function lobbyWindow(z,s){
     const width=11.038,h=12.188,rx=width/2
     G(0,0,z,s===1?0:PI,()=>{
       P(0,h/2-.353,.025,width,h+.709,pane)
       const upperGlass=new T.CircleGeometry(rx,40,0,PI)
       shape(upperGlass,pane,0,h,.024);upperGlass.dispose()
       arch(0,h,.072,rx,rx,.18,.253,bronze,near?32:18)
       for(let j=-4;j<=4;j++){
          const x=j*1.193,v=h+Math.sqrt(max(0,rx*rx-x*x))-.036
          B(x,(v+3.73)/2,.065,.092,v-3.73,.186,bronze)
       }
       for(let j=0;j<8;j++){
          const v=3.81+j*1.696
          const a=v>h?Math.sqrt(max(0,rx*rx-(v-h)*(v-h))):rx
          B(0,v,.076,a*2,.082,.188,rim)
       }
       for(let j of [-1,1]){
         B(j*rx,h*.5-.334,.061,.132,h+.731,.191,rim)
         B(j*3.752,1.464,.114,.14,4.42,.197,bronze)
         if(s<0){
           B(j*1.183,1.523,.12,.114,4.417,.25,bronze)
           continue
         }
         if(!near)continue
         const a=j*2.161,dz=.558,b=3.42,r=1.473
         R(a,b-.232,dz,a,b+.17,dz,r+.079,bronze,24)
         R(a,b+.041,dz,a,b+.118,dz,r+.096,brass,24)
         R(a,b-.28,dz,a,b-.221,dz,r+.024,0x271f1b,24)
         R(a,-.089,dz,a,-.061,dz,r+.045,resin,24)
         R(a,-.077,dz,a,b-.215,dz,.072,0x58492f,12)
         R(a,-.079,dz,a,b-.228,dz,r,clearGlass,24)
         for(let i=0;i<3;i++)G(a,0,dz,i*tau/3+j*.513,()=>{
           P(0,1.587,r/2,r-.153,3.223,clearGlass,Q)
           B(0,1.572,r-.047,.059,3.254,.072,bronze)
           for(let h of [.105,1.132,3.094])B(0,h,r/2,.074,.062,r-.085,bronze)
         })
       }
       B(0,3.606,.128,10.987,.243,.291,rim)
       if(!near||s<0)return
       const number=stamp(k,c,'avenueNumber',256,128,(g,W,H)=>{
         g.fillStyle='#ffe6a8';g.font='bold 119px Georgia';g.textAlign='center';g.fillText('550',W/2,H*.802,W*.934)
       },{alphaTest:.32})
       P(0,4.622,.189,2.454,1.123,number)
       k.night?.light(0,4.61,.364,0xffcc7e,.875,'store')
     })
   }
   function foyer(){
     const w=12.127,start=-6.416,end=-d+.933,D=start-end,Z=(start+end)*.5
     // Real glazed sightline between Madison and the through-block
     // garden. The floor pitches west to meet the existing atrium.
     G(0,0,-6.079,0,()=>shell(-7.641,7.641,-1.671,35.613,.33,[[0,-1.24,11.047,12.188,true],[0,25.823,4.261]]))
     lobbyWindow(-5.99,1)
     lobbyWindow(-d+.573,-1)
     B(0,.204,Z,w+.245,.211,D+1.099,ivory,0,.0273)
     B(0,18.18,Z,w+.231,.247,D+.73,ivory)
     for(let s of S){
       B(s*(w/2+.218),8.848,Z,.58,19.701,D+.544,0xdfd4bf)
       B(s*(w/2-.153),2.419,Z,.229,5.434,D+.521,0x362825)
       B(s*(w/2-.248),5.147,Z,.116,.069,D+.33,glow)
       B(s*(w/2-.183),11.196,Z,.181,12.034,D+.343,0xeaddc7)
     }
     const eye=new T.CircleGeometry(4.289,near?40:24)
     shape(eye,pane,0,25.823,-5.948);shape(eye,0x504b41,0,25.823,-7.031)
     eye.dispose()
     const ring=new T.TorusGeometry(4.319,.127,6,near?48:24)
     shape(ring,pink,0,25.823,-5.952);ring.dispose()
     for(let j=-3;j<=3;j++){
       const u=j*1.139,length=2*Math.sqrt(18.311-u*u)
       B(u,25.823,-5.867,.065,length,.104,rim)
       B(0,25.823+u,-5.863,length,.067,.12,bronze)
     }
     if(!near)return
     const vault=c.hall||=new T.MeshStandardMaterial({color:0xf5e4ca,roughness:.76,emissive:0xffdfa8,emissiveIntensity:.36})
     for(let i=0;i<14;i++){
       const a=(i+.5)*PI/14
       B(5.618*cos(a),12.157+5.613*sin(a),Z,1.277,.171,D+.334,vault,0,0,a-Q)
     }
     for(let i=0;i<4;i++)arch(0,12.121,-8.871-i*6.671,5.524,5.521,.077,.112,glow)
     for(let s of S)for(let i=0;i<4;i++){
       const v=-9.357-i*5.664
       B(s*5.796,2.718,v,.104,4.717,4.021,0x583d2e)
       B(s*5.607,2.049,v,.237,3.441,2.238,0x231e19)
       B(s*5.471,3.69,v,.239,.035,2.183,glow)
       B(s*5.766,10.092,v,.042,9.744,.023,0xbda789)
     }
     // Suspended blue stone over the polished lobby. Fine mineral
     // bands on a low-frequency surface, with tensioned bronze slings.
     const ball=new T.SphereGeometry(1.327,32,24),p=ball.attributes.position,col=[]
     for(let i=0;i<p.count;i++){
       const t=p.getY(i)*36.87+p.getX(i)*4.162+p.getZ(i)*5.936
       const v=.844+.114*sin(t)+.16*sin(.591*t+2.541)+.254*sin(t*.11)
       col.push(.087*v,.138*v,.268*v)
     }
     ball.setAttribute('color',new T.Float32BufferAttribute(col,3))
     const blue=c.skyStone||=new T.MeshStandardMaterial({vertexColors:true,roughness:.411,emissive:0x263857,emissiveIntensity:.41})
     shape(ball,blue,0,7.281,-14.426);ball.dispose()
     for(let j=0;j<8;j++){
       const a=j*PI/4,X=cos(a),V=sin(a)
       R(X*1.229,6.79,-14.426+V*1.229,X*2.769,17.274,-14.426+V*2.769,.024,rim,5)
     }
     const band=new T.TorusGeometry(1.241,.029,5,42).rotateX(Q)
     shape(band,rim,0,6.792,-14.426);band.dispose()
     B(-2.297,1.016,-18.615,4.081,1.418,1.144,0x715642)
     B(-2.297,1.735,-18.617,4.209,.101,1.249,limestone)
     k.night?.light(0,6.431,-11.221,0xffd395,1.33,'store')
   }
   function banner(x){
     // Recreate the diagonal banner, including the free hems. The
     // colour and address are painted locally, not sampled lettering.
     const sign=stamp(k,c,'madisonFlag',192,256,(g,W,H)=>{
       g.fillStyle='#253558';g.fillRect(0,0,W,H)
       g.fillStyle='#eee0cb';g.font='bold 57px Georgia';g.textAlign='center';g.fillText('550',W/2,H*.591)
       g.font='11px Arial';g.fillText('M A D I S O N',W/2,H*.674)
     },{side:T.DoubleSide})
     const fabric=new T.PlaneGeometry(1,1,10,7),p=fabric.attributes.position,u=fabric.attributes.uv
     for(let j=0;j<p.count;j++){
       const t=u.getX(j),a=1-u.getY(j)
       p.setXYZ(j,.171*sin(t*5.681-a)*a+.242*a,.471+t*3.789-a*(3.809+.122*sin(t*5.467)),.286+t*3.325-a*.094)
     }
     G(x,5.569,.049,0,()=>{
       R(0,0,-.07,0,0,.217,.404,rim,12)
       R(0,.033,.156,0,4.719,3.944,.062,bronze,8)
       R(.084,-2.491,.052,.132,.465,3.539,.014,0x83726a,4)
       E(0,4.739,3.959,.089,.087,.089,brass)
       shape(fabric,sign,0,0,0)
     })
     fabric.dispose()
   }
   function avenue(s){
     const xs=[11.424,17.738,24.052],W=5.196,H=17.96
     const gates=xs.map(a=>[s*a,-1.087,W,H])
     gates.push([s*28.574,-1.087,1.96,4.124])
     shell(s<0?-w/2:7.639,s<0?-7.639:w/2,-1.152,36.081,1.325,gates)
     const X=s*28.574,Y=yAt(X,-.11)+.079
     if(near){
       banner(X)
       reveal(X,4.124,1.96,.632)
       sconce(s*27.105,3.564,.019)
       sconce(s*29.962,3.564,.018)
       B(X,Y-.118,-.673,1.983,.247,1.484,pink)
       B(X,Y+1.964,-1.114,1.948,4.615,.113,s<0?0xc2b49f:0x543024)
       bronzeDoors(X,Y,-.766,1.898,2.75)
       P(X,(Y+2.884+4.123)/2,-.738,1.921,4.123-Y-2.884,pane)
     }else B(X,1.374,-.559,1.978,5.683,.12,bronze)
     for(let i=0;i<xs.length;i++){
       const x=s*xs[i],y=yAt(x,-.364)+.064
       P(x,(H+y)/2,-.699,W-.027,H-y,pane)
       B(x,y-.14,-.342,W+.012,.287,.698,bronze)
       for(let a of S){
         B(x+a*(W/2-.048),(H+y)/2,-.699,.091,H-y,.146,rim)
         B(x+a*W*.191,(H+y)/2,-.724,.053,H-y,.104,bronze)
       }
       for(let j=0;j<5;j++){
         let y0=y+(j+1)*(H-y)/5-.095
         B(x,y0,-.726,W-.036,.084,.211,rim)
       }
       if(!near)continue
       reveal(x,H,W,.971)
       B(x,(H+5.703)/2,-3.271,W+.416,H-5.176,.178,0x352e28)
       for(let j=0;j<3;j++){
         const Y=6.911+j*3.672
         B(x,Y,-2.289,W+.037,.291,2.312,rim)
         B(x,Y+.164,-1.293,W-.219,.039,.097,0xa4886b)
         for(let a of S)B(x+a*1.048,Y-.193,-1.494,.356,.031,.31,glow)
       }
       const depth=1.249
       for(let a of S)B(x+a*(W/2+.147),8.548,-2.411,.321,19.421,2.695,bronze)
       if(s<0)lintelScreen(x,y,-depth,W,3.861)
       else dining(x,y,-depth,W)
       B(x,H-.038,-.471,W-.283,.037,.071,glow)
     }
   }
   function gardenFace(){
     const cuts=[[0,-1.106,11.087,12.19,true]]
     // Paired columns repeat to the far end of both open terraces.
     for(let s of S)for(let j=0;j<3;j++)cuts.push([s*(10.915+j*7.51),-1.106,6.147,17.997])
     G(0,0,-d,PI,()=>{
       shell(-w/2+.012,w/2-.012,-1.159,36.068,.577,cuts)
       for(let s of S)for(let j=0;j<3;j++){
         const x=s*(10.915+j*7.51),y=yAt(-x,-d+.137)
         if(j===2){
           B(x,10.422,-1.319,6.509,11.511,.197,pink)
           B(x,4.667,-.721,6.414,.247,1.143,pink)
           continue
         }
         B(x,8.393,-1.826,6.488,19.544,.171,0x946957)
         B(x,y-.049,-.921,6.205,.198,1.816,limestone)
         if(!near)continue
         reveal(x,17.997,6.147,.818)
         B(x,10.92,-1.213,6.135,13.923,.175,pink)
         B(x,11.527,-1.054,4.683,11.159,.204,0x463b37)
         P(x,11.53,-.908,4.631,11.103,pane)
         for(let i=-1;i<=1;i++)B(x+i*1.181,11.537,-.877,.048,11.094,.102,bronze)
         for(let i=0;i<3;i++)B(x,8.64+i*2.843,-.894,4.651,.058,.163,bronze)
         if(j===0){
           P(x,y+2.317,-1.463,5.394,4.586,0x45362b)
           bronzeDoors(x,y+.105,-.968,2.791,3.187)
           B(x,y+3.467,-.982,5.852,.246,.583,bronze)
           for(let a of S)P(x+a*2.184,y+1.779,-1.035,1.461,3.219,pane)
         }
         if(j===1){
           P(x,y+1.287,-1.022,4.239,2.498,0x5f5048)
           for(let j=-3;j<=3;j++)B(x+j*.531,y+1.361,-.921,.031,2.286,.073,brass)
           for(let h=0;h<4;h++)B(x,y+.573+h*.479,-.937,4.079,.031,.055,bronze)
         }
       }
     })
   }
   function streetPlanters(){
     if(!near)return
     const shrubs=window.CityBotanical?.(k,{name:'550 Madison',seed:5055,fine:false,close:7})
     const pot=new T.CylinderGeometry(.433,.239,.744,17)
     // White tapered pots occupy the furnishing zone on 55th. Avoid
     // the utility corner and the hydrant just west of the footprint.
     for(let x of [1.771,7.114,12.772,18.043,23.886]){
       const z=34.057,X=-196.026+x,Z=-1003.796+z,y=grade(X,Z)+.012
       shape(pot,limestone,X,y+.374,Z)
       R(X,y+.723,Z,X,y+.772,Z,.439,ivory,18)
       R(X,y+.771,Z,X,y+.779,Z,.382,0x3c291c,16)
       shade(X,y+.016,Z,1.34,1.296)
       if(!shrubs){spray(X,y+1.137,Z,1.31,x);continue}
       shrubs.add('laurel',X,y+.743,Z,.572,1.016,0x537341,{aspect:.954})
       for(let j=0;j<5;j++){
         const a=j*tau/5+x
         shrubs.add('annual',X+.286*cos(a),y+.761,Z+.286*sin(a),.498,.393,j===2?0xd6942f:0xebdc75,{yaw:a})
       }
     }
     shrubs?.flush()
     pot.dispose()
   }
   function podium(){
     if(far){
       B(0,16.017,-18.549,w,38.439,24.369,pink)
       for(let s of S)B(s*19.128,16.494,-3.107,23.021,39.173,6.229,pink)
     }else{
       // Deep shadow above the three full-height storefronts. The
       // entire center remains open to the west behind the bronze doors.
       for(let s of S){
         B(s*17.628,3.226,-15.123,16.968,10.685,16.891,0x372f2b)
         B(s*18.493,13.328,-15.186,19.729,10.597,27.819,0x2d251f)
         B(s*7.929,8.271,-3.121,.772,19.742,6.169,pink)
       }
       B(0,27.176,-18.442,w-2.781,17.834,d-7.979,pink)
     }
     const outline=new T.Shape()
     outline.moveTo(-7.646,36.107);outline.lineTo(-7.646,27.721)
     outline.absarc(0,27.721,7.645,PI,0,true);outline.lineTo(7.646,36.107)
     const opening=new T.ExtrudeGeometry(outline,{depth:6.417,bevelEnabled:false,curveSegments:24})
     shape(opening,pink,0,0,-6.409);opening.dispose()
     if(far)return
     // The dark barrel-vault coffers are visible from across Madison.
     arch(0,27.721,.035,7.686,7.685,.144,.135,0xcab0a3,32)
     if(near){
       const n=28
       for(let j=0;j<n;j++){
         const a=(j+.5)*PI/n
         B(7.582*cos(a),27.721+7.582*sin(a),-3.073,.872,.182,5.755,0x6d5849,0,0,a-Q)
         B(7.439*cos(a),27.721+7.439*sin(a),-3.073,.044,.114,5.728,bronze,0,0,a-Q)
       }
       for(let i=0;i<6;i++)arch(0,27.72,-.244-i*1.114,7.411,7.412,.099,.083,rim,28)
       for(let s of S)G(s*7.502,0,-3.061,-s*Q,()=>{
         B(0,4.719,.034,3.831,10.393,.137,rim)
         P(0,5.051,.116,3.638,9.581,pane)
         const head=new T.CircleGeometry(1.874,24,0,PI)
         shape(head,glass,0,9.742,.041)
         head.dispose()
         arch(0,9.742,.11,1.914,1.908,.15,.19,rim,20)
         bronzeDoors(0,yAt(s*7.484,-3.133)+.071,.207,2.872,3.181)
         for(let i=-1;i<=1;i++)B(i*.881,6.49,.177,.052,6.151,.128,bronze)
         for(let i=0;i<3;i++)B(0,4.673+i*1.952,.177,3.757,.049,.123,bronze)
       })
       slope(0,-2.736,14.863,6.716,limestone,(u,v)=>yAt(u,v)+.026)
     }
   }
   function crown(){
     const office=facade('rose')
     B(0,105.194,-d/2,w+.058,138.264,d+.061,office)
     if(!far)for(let face=0;face<4;face++){
       G(0,0,-d/2,face*Q,()=>{
         const span=face%2?d:w,depth=face%2?w:d
         for(let j=0;j<=(face%2?4:8);j++){
           let x=(span-1.534)*(j/(face%2?4:8)-.5)
           B(x,106.711,depth/2+.027,.837,137.679,.551,pink)
         }
         B(0,38.223,depth/2+.115,span,.792,.425,pink)
         B(0,173.461,depth/2+.083,span,.871,.478,pink)
       })
     }
     // Twin rakes and the circular opening traverse the entire crown.
     const g=new T.Shape()
     g.moveTo(-30.622,174.137);g.lineTo(30.622,174.137);g.lineTo(30.622,186.43);g.lineTo(5.874,196.982)
     g.absarc(0,194.531,6.367,.395,PI-.395,true)
     g.lineTo(-30.622,186.43);g.closePath()
     shape(new T.ExtrudeGeometry(g,{depth:d+.045,bevelEnabled:false,curveSegments:22}),pink,0,0,-d-.027)
     if(!far)for(let a of [0,PI])G(0,0,-d/2,a,()=>{
       for(let s of S){
         B(s*18.286,191.783,d/2+.031,27.119,.729,.718,cream,0,0,-s*.403)
         for(let j=0;j<5;j++)B(s*(8.961+j*4.567),180.544,d/2+.054,2.344,9.873,.116,glass)
       }
       shape(new T.TorusGeometry(6.421,.247,7,30,PI+.821).rotateZ(PI-.41),cream,0,194.531,d/2+.094)
     })
   }
   function paving(){
     if(!near)return concrete
     if(c.terraceBlocks)return c.terraceBlocks
     // A single continuous surface follows the path's approach ramps.
     // Radial setts are painted on this surface so they never hover over
     // a slope or flicker where the six circular edges overlap.
     const mat=new T.MeshStandardMaterial({roughness:.803})
     mat.name='550 Madison • granite pavers'
     mat.customProgramCacheKey=()=> 'att-paving-01'
     mat.onBeforeCompile=s=>{
       k.night?.ground(s)
       s.uniforms.ringBeds={value:beds.map(([x,z,w],i)=>new T.Vector3(x+209.063,z+1003.5,i===2?w-.32:w))}
       s.vertexShader='varying vec2 terraceUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         terraceUV=uv;`)
       s.fragmentShader=`
         varying vec2 terraceUV;
         uniform vec3 ringBeds[7];
         float pavingRandom(vec2 cell){
            vec3 p=fract(vec3(cell.xyx)*vec3(.131,.192,.168));
            p+=dot(p,p.yzx+73.827);
            return fract((p.x+p.y)*p.z);
         }
         vec3 pavingStone(vec2 uv,vec2 scale,vec3 stone,float grain,float seam){
            vec2 edge=(.5-abs(fract(uv)-.5))*scale;
            float pixel=min(edge.x,edge.y);
            float mortar=1.-smoothstep(seam-grain,seam+grain,pixel);
            float polish=1.-smoothstep(.006-grain,.006+grain,pixel);
            float tint=pavingRandom(floor(uv));
            return stone*(.902+.227*tint+.057*polish)*(1.+mix(.418,-.082,smoothstep(.017,.065,grain))*mortar);
         }
       `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 point=terraceUV;
         float grain=clamp(max(length(dFdx(point)),length(dFdy(point))),.0001,.045);
         vec2 uv=mat2(.821,-.571,.571,.821)*point/vec2(.914,.337);
         uv.x+=.5*mod(floor(uv.y),2.);
         vec3 paving=pavingStone(uv,vec2(.914,.337),vec3(.412,.397,.364),grain,.0031);
         float edge=90.,r=1.;
         vec2 delta=vec2(0.);
         for(int i=0;i<7;i++){
            vec2 gap=point-ringBeds[i].xy;
            float d=length(gap)-ringBeds[i].z;
            if(d<edge){edge=d;r=ringBeds[i].z;delta=gap;}
         }
         float row=floor(edge/.112);
         float count=floor(56.099*(r+.112*row));
         vec2 q=vec2(atan(delta.y,delta.x)*.15915494*count+.5*mod(row,2.),edge/.112);
         vec3 setts=pavingStone(q,vec2(.112),vec3(.193,.165,.143),grain,.0042);
         float border=(1.-smoothstep(.002,.006+grain,min(abs(edge-.899),abs(edge-.961))));
         vec3 stone=mix(setts,paving,smoothstep(.893-grain,.897+grain,edge));
         stone*=.52+.48*smoothstep(.0,.47,edge);
         stone*=.72+.28*smoothstep(.0,.793,11.394-abs(point.x));
         stone*=1.-.217*border;
         stone*=.986+(.084*pavingRandom(floor(point*39.))-.042)*(1.-smoothstep(.017,.065,grain));
         float grit=pavingRandom(floor(point*241.));
         float shiftColor=pavingRandom(floor(uv*3.71));
         stone*=.988+.028*shiftColor+(.215*grit-.108)*(1.-smoothstep(.005,.089,grain));
         diffuseColor.rgb*=stone;
       `)
     }
     return c.terraceBlocks=mat
   }
   function strip(nx,ny,sample,material){
     const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,uv=g.attributes.uv
     for(let j=0;j<p.count;j++){
       const u=uv.getX(j),v=uv.getY(j)
       const [x,y,z]=sample(u,v)
       p.setXYZ(j,x,y,z)
     }
     g.computeVertexNormals();shape(g,material,0,0,0);g.dispose()
   }
   function galleryRoof(){
     for(let j=0;j<=14;j++){
       const z=-1033.489+4.293*j
       B(-208.346,34.552,z,21.48,.332,.235,ivory,0,0,.259)
       if(j<14)B(-208.334,34.811,z+2.138,21.52,.119,4.249,clearGlass,0,0,.259)
       if(j%2===0){
         const x=j===0||j===14?-219.823:-218.348
         B(x,23.984,z,.439,16.189,.467,0xd9dcda)
         // Flared connections carry the ridge beam in both directions.
         for(let s of S){
           if(j===0&&s<0||j===14&&s>0)continue
           const n=near?9:4
           for(let i=0;i<n;i++){
             const a=i*Q/n,b=(i+1)*Q/n
             const u=3.977*(1-cos(a)),v=3.741*sin(a)
             const U=3.977*(1-cos(b)),V=3.741*sin(b)
             B(x,28.055+(v+V)*.5,z+s*(u+U)*.5,.41,hypot(U-u,V-v)+.04,.343,0xd9dcda,0,s*atan2(U-u,V-v))
           }
         }
       }
       if(near)for(let i=0;i<4;i++){
         const x=-216.39+i*5.472,y=34.209+(x+208.346)*.265
         B(x,y,z,.183,.251,.183,0x8d8a80)
         R(x,y-.174,z,x,y-.041,z,.166,0x939799,9)
         R(x,y-.176,z,x,y-.182,z,.132,glow,9)
       }
     }
     for(let j=0;j<=10;j++){
       const y=31.986+j*.545
       B(-218.608+j*2.073,y,-1003.399,j===0?.607:.129,j===0?.408:.194,60.376,0xdddeda)
     }
     // White metal panel wall behind the terraced hillside.
     const sheet=c.terraceEnamel||=new T.MeshStandardMaterial({color:0xc1c3c2,metalness:.19,roughness:.496})
     B(-220.132,27.601,-1003.528,.37,8.348,60.059,concrete)
     for(let j=0;j<17;j++){
       const z=-1031.731+j*3.527
       B(-219.728,25.131,z,.396,12.913,3.487,sheet)
       B(-219.499,25.677,z,.065,.036,3.496,0x908c83)
       if(!near)continue
       B(-219.511,31.546,z,.266,.248,3.51,0x777269)
       for(let s of S){
         const a=z+s*.313
         R(-219.396,31.172,a,-219.155,31.172,a,.079,0x59544d,6)
         R(-219.084,31.147,a,-219.218,30.89,a,.131,0xb8b4ae,9)
       }
     }
   }
   const hillside=(z,upper)=>{
     const h=min(1,max(0,min(z+1031.769,-974.61-z)/5.67))
     const y=upper?4.136+1.314*sin(z*.238):1.086+.397*sin(z*.354)
     return gardenY(z)+.031+h*(y+.206*cos(z*.62))
   }
   const alcoves=[[-1020.513,-1012.65],[-1002.944,-997.885]]
   function depthOfSeat(z){
     for(let [a,b] of alcoves)if(z>a&&z<b)return min(1,(z-a)*2.07,(b-z)*2.07)
     return 0
   }
   function terraces(){
     const z0=-1033.739,d=60.482,X=-219.784,n=near?147:51
     const wall=c.gardenStone||=new T.MeshStandardMaterial({color:0xd6d0c2,roughness:.766})
     for(let tier=0;tier<2;tier++){
       const front=z=>tier?X+.428*(gardenBank(z)-X):gardenBank(z)-.54*depthOfSeat(z)
       const height=z=>hillside(z,tier)
       strip(n,1,(u,t)=>{
         const z=z0+u*d
         return [front(z),height(z)*(1-t)+15.613*t,z]
       },wall)
       strip(n,1,(u,t)=>{
         const z=z0+u*d
         return [X+(front(z)-X)*t,height(z)-.046,z]
       },0x433f2c)
       if(!near)continue
       strip(n,1,(u,t)=>{
         const z=z0+u*d
         return [front(z)-.139+t*.161,height(z)+.016,z]
       },0x918774)
       for(let i=1;i<19;i++){
         const z=z0+d*i/19,h=height(z)
         B(front(z)+.008,(h+15.868)*.5,z,.024,h-15.892,.022,0x978d7e)
       }
     }
     for(const [a,b] of alcoves){
       const count=round((b-a)*8.563)
       for(let i=0;i<count;i++){
         const z=a+(b-a)*(i+.5)/count,g=gardenSurface(k,gardenBank(z),z)
         const depth=.482*depthOfSeat(z),x=gardenBank(z)-.5*depth
         B(x,g+.386,z,depth+.083,.068,(b-a)/count-.009,[0x936844,0xb78558,0xac8053,0xbfa275][i%4])
         if(i%9===1)B(x,g+.287,z,depth+.041,.145,.052,0x363231)
       }
     }
   }
   function fallingWater(){
     if(c.arcFall)return c.arcFall
     const m=new T.MeshStandardMaterial({roughness:.326,metalness:.114,side:T.DoubleSide})
     m.name='550 Madison • waterfall'
     m.customProgramCacheKey=()=> 'att-water-02'
     m.onBeforeCompile=s=>{
       s.uniforms.currentTime=k.time||{value:0}
       s.vertexShader='varying vec2 dropUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         dropUV=uv;`)
       s.fragmentShader=`
         varying vec2 dropUV;
         uniform float currentTime;
         float wetHash(float x){
           vec3 a=fract(x*vec3(.197,.159,.289));
           a+=dot(a,a.yxz+34.2);
           return fract((a.x+a.y)*a.z);
         }
         float wetNoise(float x){
            float f=fract(x);
            return mix(wetHash(floor(x)),wetHash(floor(x)+1.),f*f*(3.-2.*f));
         }
       `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float t=dropUV.y,u=dropUV.x,tick=currentTime;
         float x=u*158.+.02*sin(16.*t+u*87.);
         float vein=wetNoise(x*3.73);
         float seam=wetHash(floor(x));
         float fade=1.-smoothstep(.053,.83,fwidth(x));
         float ridges=smoothstep(.075,.292,abs(fract(x)-.5));
         float run=t*9.47-(1.82+.247*wetNoise(x*.224))*tick;
         float froth=wetNoise(run+31.*vein+3.*t*seam);
         float light=.69+.22*wetNoise(x*.393)+.219*seam;
         float shiny=.109+.442*vein+.384*froth;
         float thread=mix(.511,(1.-ridges*.271)*shiny,fade);
         vec3 granite=vec3(.079,.066,.058)*light*(.55+.58*thread);
         float speckle=pow(max(0.,thread),6.)*.136;
         float foam=smoothstep(.935,.999,t+.021*froth)*(.051+.086*froth);
         diffuseColor.rgb*=granite+vec3(speckle+foam);
       `)
     }
     return c.arcFall=m
   }
   function cataract(x,z,y,radius){
     // The northern cheek is tall and nearly vertical. The granite
     // lip falls away toward the southern planting in a single arc.
     function profile(u,v,offset=0){
       const a=(u-.5)*2.26,h=3.713*(1-Math.pow(u,1.771))
       const R=radius-.332-.186*h*(1-v)+offset
       return [R*cos(a),.052+h*(1-v),R*sin(a)]
     }
     G(x,y,z,.088,()=>{
       const n=near?58:24
       R(0,-.314,0,0,.032,0,radius-.171,0x373631,46)
       strip(n,near?9:2,profile,near?fallingWater():0x514c43)
       // The west bank buries the rough back of the inclined lip.
       strip(n,1,(u,t)=>{
         const p=profile(u,0,-.592)
         return [p[0]-(p[0]+2.862)*(1-t),.028+(p[1]-.028)*t,p[2]]
       },0x463d2d)
       strip(n,1,(u,t)=>profile(u,0,(1-t)*-.597),0x423d38)
       strip(1,7,(u,t)=>profile(0,t,(1-u)*-.591),0x544842)
       if(!near)return
       for(let i=0;i<n;i++){
         let a=profile(i/n,0),b=profile((i+1)/n,0)
         R(...a,...b,.019,iron,4)
       }
       for(let j=1;j<=26;j++){
         let a=profile(0,j/27),b=profile(0,j/27,-.593)
         R(...a,...b,.012,0x282421,5)
       }
       for(let j=0;j<14;j++){
         const u=j/14,p=profile(u,.38,-1.446)
         spray(p[0]-.281,p[1]+.711,p[2],1.973+r()*1.217,4.72*u)
       }
       k.night?.light(3.612,.196,0,0xffdaa9,.664,'store')
     })
   }
   function island(x,z,y,radius,west,planter){
     const n=near?56:25
     if(planter){
       R(x,y-.361,z,x,y+.312,z,radius-.035,limestone,n)
       R(x,y+.308,z,x,y+.373,z,radius,c.gardenStone,n)
       R(x,y+.372,z,x,y+.389,z,radius-.138,0x4a392b,n)
       return
     }
     R(x,y-.358,z,x,y+.297,z,radius-.126,limestone,n)
     R(x,y+.272,z,x,y+.354,z,radius-.034,ivory,n)
     R(x,y+.309,z,x,y+.432,z,radius-.584,limestone,n)
     R(x,y+.433,z,x,y+.466,z,radius-.661,0x40392b,n)
     if(!near)return
     const segments=ceil((west?3.99:tau)*(radius-.279)/.113)
     const origin=west?-2.019:0,step=(west?3.993:tau)/segments
     for(let i=0;i<segments;i++){
       const v=origin+i*step,D=radius-.282
       const stain=[0x957451,0xa68355,0xaa865e,0xb48d61,0x946f48][floor(r()*5)]
       B(x+D*cos(v),y+.401,z+D*sin(v),.587,.094,step*(D-.069),stain,-v)
     }
     const curve=(u,v)=>{
       const a=(u-.5)*(west?4.128:tau)
       const h=.534+(west?1.415*max(0,-cos(1.48*a)):.0)
       return [x+(radius-.616)*cos(a),y+h*(1-v)+.282*v,z+(radius-.616)*sin(a)]
     }
     // A rising pale stone back joins the hillside along the west.
     if(west){
       const wall=c.arcWall||=new T.MeshStandardMaterial({color:0xd9d5cb,roughness:.774,side:T.DoubleSide})
       strip(50,1,curve,wall)
       strip(50,1,(u,v)=>{
         const a=(u-.5)*4.128,p=curve(u,0)
         p[0]-=.182*v*cos(a);p[2]-=.182*v*sin(a)
         return p
       },wall)
     }
   }
   function multiStem(x,y,z){
     // Several slim stems rise out of a shared clump. The fork heights
     // leave the cascade visible beneath the crown.
     const seed=k.rng(55019)
     for(let j=0;j<4;j++){
       const a=j*2.371,s=sin(a),c=cos(a),h=3.729+seed()*1.786
       const bark=j%2?0x655243:0x4e3f31
       let p=[x+.085*c,y+.39,z+.085*s]
       for(let i=1;i<=4;i++){
         const t=i/4,u=.084+.567*t+.337*t*t
         const q=[x+c*u+.153*(seed()-.5),y+.391+t*h,z+s*u+.184*(seed()-.5)]
         R(...p,...q,.071-.011*i,bark,7)
         if(i>1)for(let sign of S){
           const v=a+sign*(1.683-.234*i),d=i*.251
           const tip=[q[0]+cos(v)*d,q[1]+.597*seed(),q[2]+sin(v)*d]
           R(...p,...tip,.021,bark,6)
           const top=[tip[0]+cos(v)*.325,tip[1]+seed()*.437,tip[2]+sin(v)*.267]
           R(...tip,...top,.013,0x766149,5)
           spray(...top,1.507+seed()*.566,a+v)
         }
         p=q
       }
     }
   }
   function gardenBeds(){
     const shrubs=near&&window.CityBotanical?.(k,{name:'550 Gardens',seed:5508,fine:false,close:11})
     const stems=k.world?.motion?.t,trees=[]
     for(let j=0;j<beds.length;j++)phase(function terraceIsland(){
       const [x,z,w]=beds[j],y=gardenY(z)
       if(j===2){
         cataract(x,z,y,w)
         return
       }
       island(x,z,y,w,j===0||j===4,j===6)
       const h=[10.613,7.447,0,6.397,9.871,4.926,6.306][j]
       if(near&&j===6)multiStem(x,y,z)
       else if(stems?.planted){
         trees.push([x,y+.425,z,h,min(w-.416,h*.368),.092+h*.011,j%2?6:5,j*4.561])
       }else if(near)tree(x,y+.434,z,h,.696)
       else E(x,y+2.387,z,w-.551,2.447,w-.551,0x495127)
       if(!near)return
       const n=round(w*3.307)
       for(let i=0;i<n;i++){
         const a=i*2.392,w0=(w-.883)*(.539+.461*r()),u=x+w0*cos(a),v=z+w0*sin(a)
         spray(u,y+.669+r()*.304,v,j===6?1.243:1.537+r()*.382,a)
         const X=x+(w-1.017)*cos(a),Z=z+(w-1.017)*sin(a)
         shrubs?.add(i%4===0?'grass':i%6===0?'hydrangea':'laurel',X,y+.449,Z,1.121+r()*.354,.474+r()*.513,i%6?0x92a553:0xd5d1a1,{yaw:a})
       }
     })
     phase(function bankTrees(){
       if(stems?.planted){
         // The garden sits under the glass roof. Open the lower canopy on
         // the near side and keep the elevated crowns behind the wall.
         for(let j=0;j<4;j++){
           const z=-1026.485+j*13.723
           trees.push([gardenBank(z)-1.111,hillside(z,0)-.08,z,[6.724,7.446,4.934,5.537][j],1.739,.085,6,j+1.762])
         }
         stems.planted(trees,{name:'550 Madison Garden',far:!near})
       }
       if(!near)return
       for(let i=0;i<39;i++){
         const z=-1029.354+i*1.307,u=gardenBank(z)-.54*depthOfSeat(z)
         const low=hillside(z,0),high=hillside(z,1)
         spray(u-.652,low+.488,z,2.239+r()*.743,z*.631)
         spray(-219.119,high+.816,z,2.164+r()*.829,z*.477)
         if(i%2===0){
           const H=.843+r()*2.274
           shrubs?.add('laurel',u-.819,low-.054,z,1.981,H,0x68733d)
           shrubs?.add('laurel',-218.971,high-.066,z,2.414,2.017+r()*2.21,0x65733e)
         }else shrubs?.add('hydrangea',u-.534,low-.077,z,1.669,1.128,0xd2d7aa)
       }
       shrubs?.flush()
     })
   }
   function gardenTables(){
     const enamel=c.terraceEnamel
     for(let j=0;j<gardenSeats.length;j++){
       const [x,z]=gardenSeats[j],y=gardenSurface(k,x,z)
       G(x,y,z,j*1.663,()=>{
         shade(0,.015,0,2.31,2.31)
         R(0,.017,0,0,.72,0,.036,enamel,7)
         R(0,.711,0,0,.756,0,.436,enamel,20)
         for(let a=0;a<3;a++)G(0,0,0,a*tau/3,()=>{
           R(0,.179,0,.347,-.003,0,.023,enamel,6)
           if(a===2&&j%2===0)return
           for(let i=-2;i<=2;i++){
             B(.719,.438,i*.079,.411,.028,.064,enamel)
             B(.952-.004*i*i,.769,i*.088,.032,.221,.071,enamel,0,0,-.133)
           }
           for(let s of S){
             R(.478,-.026,s*.208,.888,.469,s*.201,.017,enamel,5)
             R(.973,-.026,s*.208,.546,.459,s*.201,.017,enamel,5)
             R(.889,.407,s*.182,.956,.861,s*.174,.017,enamel,5)
           }
           B(.958,.869,.001,.025,.034,.422,enamel)
         })
         if(j%2===1){
           R(-.182,.761,.029,-.182,.896,.029,.053,0x513820)
           R(-.182,.889,.029,-.182,.909,.029,.062,ivory,9)
           B(.136,.764,.091,.194,.011,.251,0x9d9d93,.21)
         }
       })
     }
     const map=stamp(k,c,'madisonGardenPlate',220,270,(ctx,W,H)=>{
       ctx.fillStyle='#1b2223';ctx.fillRect(0,0,W,H)
       ctx.fillStyle='#fafafa';ctx.textAlign='left';ctx.font='28px Arial'
       ctx.fillText('Public Plaza',13,45,W-26)
       ctx.fillStyle='#66a871';ctx.fillRect(13,76,188,9)
       ctx.fillStyle='#eee9dc';ctx.font='20px Arial'
       ctx.fillText('550 MADISON',13,126)
       ctx.fillText('GARDEN',13,158)
       for(let i=0;i<6;i++)ctx.fillRect(13,184+i*11,160+32*(i%2),3)
     })
     for(let [x,z,s] of [[-220.473,-973.421,1],[-220.471,-1033.736,-1]]){
       const y=grade(x,z)
       B(x,y+1.683,z,.748,.893,.124,iron)
       P(x,y+1.683,z+.073*s,.686,.843,map,s>0?0:PI)
     }
   }
   function terrace(){
     slope(-209.063,-1003.5,22.833,60.53,paving(),(x,z)=>gardenSurface(k,x,z))
     B(-220.775,18.691,-1003.578,1.727,10.132,60.213,concrete)
     B(-223.126,19.316,-990.19,3.811,10.631,34.184,concrete)
     if(far){
       B(-208.152,34.761,-1003.46,21.511,.376,60.221,0x849ba2)
       return
     }
   }
   portico(()=>{
     phase(podium)
     if(!far){
       phase(()=>avenue(-1))
       phase(()=>avenue(1))
       phase(()=>flank(-1))
       phase(()=>flank(1))
       phase(gardenFace)
       phase(foyer)
     }
     phase(crown)
   })
   phase(terrace)
   if(!far){
     phase(galleryRoof)
     phase(terraces)
     phase(gardenBeds)
     if(near)phase(gardenTables)
   }
   if(near)phase(streetPlanters)
   return
 }
 if(name==='villard'){
   const y=21.488,h=24.072
   const phase=k.phases||(fn=>fn())
   let ash
   phase(function villardStone(){
     ash=far?0x977568:stone(k,c,'sandstone',0x936f5c,3.689,2.473,4,6)
   })
   phase(function villardShell(){
     const marble=far?0xddc39d:stone(k,c,'courtpave',0xb8ab95,3.62,3.66,7,9)
     const steel=0x676361
     tower.volume(-102.502,-606.387,20.863,60.417,y+22,y+161.212,skin('black'))
     for(let i=0;i<2;i++)B(-101.938,y+163.176+i*4.085,-606.38,17.148-i*3.794,4.292,42.719-16.386*i,steel)
     G(-143.243,y,-606.172,Q,()=>{
       // In this courtyard frame +Z points toward Lexington and +X toward 51st.
       B(0,10.489,41.714,60.133,27.146,38.478,ash)
       for(let s of S)B(s*21.158,10.517,11.308,18.121,27.122,22.516,ash)
       B(0,-.831,11.237,24.223,1.659,22.487,marble)
       if(far)return
       function frontage(x,z,a,w,n,center=false){
         G(x,0,z,a,()=>{
           for(const [t,k]of [[1.149,.235],[5.772,.433],[6.064,.136],[11.795,.235],[17.918,.159],[22.907,.213],[23.726,.691]])B(0,t,.178,w,k,k+.269,warm)
           for(let j=0;j<n;j++){
             const u=(j+.5-n/2)*w/n
             for(let i=0;i<4;i++){
               const H=[2.744,8.456,14.637,20.463][i],W=w/n*(i===0?.684:.473)
               const t=[3.516,3.426,3.258,2.11][i]
               B(u,H,.055,W,t,.147,ink)
               if(!near)continue
               P(u,H,.147,W-.145,t-.077,glass)
               B(u,H,.198,.073,t,.055,brass)
               B(u,H+.161,.189,W,.063,.047,brass)
               for(let s of S)B(u+s*(W/2+.101),H,.193,.198,t+.114,.314,warm)
               B(u,H-t/2,.199,W+.464,.162,.424,warm)
               if(!i||i===1){
                 arch(u,H+t/2,.186,W/2+.067,W*.394,.206,.337,cream,13)
                 B(u,H+t/2+W*.398,.341,.319,.41,.201,cream)
               }else B(u,H+t/2+.074,.207,W+.485,.17,.392,cream)
             }
             if(near){
               B(u-w/n*.411,2.753,.249,.386,5.502,.419,ash)
               for(let i=-1;i<=1;i++)B(u+i*w/n/3,23.283,.226,.311,.329,.452,warm)
             }
           }
           if(center&&near){
             B(0,1.982,.299,3.733,4.011,.331,brown)
             B(0,4.357,.823,6.369,.422,1.689,iron)
             title(0,4.387,1.687,5.509,.377,'LOTTE NEW YORK PALACE')
             for(let s of S){
               B(s*.799,1.814,.512,1.492,3.468,.187,glass)
               R(.153*s,.986,.759,.153*s,1.823,.759,.051,brass)
               R(s*2.643,.018,1.091,s*2.643,4.166,1.091,.115,iron)
             }
           }
         })
       }
       phase(function elevation(){frontage(0,22.466,PI,24.293,7,true)})
       for(let s of S){
         phase(function elevation(){frontage(s*12.083,11.309,-s*Q,22.407,6)})
         phase(function elevation(){frontage(s*21.078,.034,PI,18.033,5)})
         phase(function elevation(){frontage(s*30.234,20.468,s*Q,40.827,11)})
       }
       if(!near)return
       phase(function courtyard(){
         for(let j=0;j<8;j++)ring(0,-.002,10.516,2.32+j*.791,.039,j%3?0x77655a:brass,64)
         for(let s of S){
           for(let q of [3.456,11.178]){
             B(s*q,1.876,.432,.719,3.794,.718,ash)
             B(s*q,3.833,.437,1.114,.277,1.121,cream)
             B(s*q,.478,.452,1.041,1.081,1.033,warm)
             sphere(s*q,4.292,.427,.313,brass)
           }
           for(let j=0;j<37;j++){
             let x=s*(3.811+j*.196)
             R(x,.047,.424,x,2.644+.343*cos(j*PI/9),.424,.023,iron,6)
             R(x,2.638+.342*cos(j*PI/9),.424,x,2.838+.342*cos(j*PI/9),.424,.048,gilded,4)
           }
           for(let h of [.316,1.665,1.939,2.254])B(s*7.219,h,.409,7.644,.073,.077,iron)
           B(s*3.119,3.977,.412,.122,1.731,.104,iron)
         }
         arch(0,3.836,.415,3.44,1.891,.132,.116,iron,34)
         arch(0,3.833,.425,3.178,1.611,.077,.092,brass,34)
         R(0,4.835,.415,0,5.923,.416,.043,iron)
         R(0,4.124,.421,0,4.871,.421,.292,glow,6)
         for(let s of S)R(0,4.325+s*.411,.427,0,4.577+s*.412,.427,.381,iron,8)
       })
     })
   })
 }
 function facade(style){
   let key='f_'+style
   if(c[key])return c[key]
   const [base,pane,w,h,fw,fh]=({
     rose:['#b78978','#474548',2.692,4.136,.623,.711],
     ivory:['#c8bbae','#3f403d',2.191,3.718,.598,.691],
     terra:['#995f3d','#3f3b32',2.067,3.396,.591,.712],
     ochre:['#a38a6f','#453f37',2.545,3.435,.517,.64],
     russet:['#764537','#292e2e',2.391,3.184,.527,.59],
     dark:['#453c36','#30383a',1.808,4.147,.756,.837],
     band:['#c2bdb0','#374652',1.416,3.105,.97,.547],
     black:['#2b2623','#35414a',1.933,4.236,.87,.657]
   })[style]
   if(far)return parseInt(base.slice(1),16)
   const map=k.tex(384,576,(g,W,H)=>{
     let rng=k.rng(8414+base.charCodeAt(1))
     g.fillStyle=base;g.fillRect(0,0,W,H)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       let x=i*48+24*(1-fw),y=j*72+36*(1-fh),a=48*fw,d=72*fh
       g.fillStyle='#20180f22';for(let j=0;j<4;j++)g.fillRect(i*48,j*18+y-36*(1-fh),48,.65)
       g.fillStyle='#191919';g.fillRect(x-1,y-1,a+2,d+2)
       g.fillStyle=pane;g.fillRect(x+1,y+2,a-2,d-3)
       g.fillStyle=rng()<.5?'#bfd6dd30':'#17161736';g.fillRect(x+2,y+3,a-4,d-6)
       if(rng()>.53){g.fillStyle='#e4d7be73';g.fillRect(x+2,y+1,a-4,2+rng()*d*.73)}
       g.fillStyle='#191819ad';g.fillRect(x+.3,y,a-.6,3.9)
       g.fillStyle='#b5ab947c';g.fillRect(x+a*.491,y,1.32,d)
       g.fillRect(x,y+d*.53,a,1.06);g.fillRect(x-1,y+d+1,a+2,1.195)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/(w*8),1/(h*8))
   return c[key]=new T.MeshStandardMaterial({map,roughness:.469})
 }
 const office=near&&window.CityOfficePane?.(k)
 // Park's slab offices share a setback survey but have very different
 // curtain pitches, column finishes and lobby proportions.
 const park={
   1036205:[0x493830,0xbc936c,0x806049,'245 PARK',7.49,2], // 47–48th
   1076268:[0x262b2e,0xaeb7b8,0xa8aba6,'277 PARK AVENUE',8.16,2],
   1036223:[0x262627,0x3c3936,0xa39a8a,'299 PARK AVENUE',7.92,1],
   1035464:[0x4b4941,0x8d8980,0xaaa89d,'320 PARK',6.82,2],
   1036460:[0x9ba3a7,0xbdbab2,0x676b6a,'345 PARK AVENUE',7.19,3]
 }
 function parkFront(id,w,top,main){
   const [ink,post,trim,label,rhythm]=park[id]
   const is245=id===1036205,is277=id===1076268,is299=id===1036223
   const n=main?max(3,round((w/rhythm-1)/2)*2+1):max(1,round(w/rhythm)),pitch=w/n
   const frame=k.frame().elements
   const level=u=>k.height(frame[12]+frame[0]*u,frame[14]+frame[2]*u)
   const light=is245?0xf4e6d5:is277?0xe3e5df:0xc5bdb0
   const depth=is245?1.42:is277?1.27:.865,column=is245?.931:is299?.552:.719
   const head=top-.432,step=(u,t,w,h,d,m)=>B(u,t,d*.5+.073,w,h,d,m)
   for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*pitch,grade=level(x),height=head-grade
      const door=main&&j===(n-1)/2,box=door&&pitch>4.7&&height>4.32
      if(height<.21)continue
      if(near&&office&&height>2.66)office(x,grade+height/2,.052,pitch-.025,height,pitch,min(8,height),0,9*j+id%163,is245?0:is299?1:2)
      else P(x,grade+height/2,.052,pitch,height,glass)
      if(near&&!box&&main&&is277){
         B(x,grade+.213,.884,2.492,.733,1.031,0xafa591)
         B(x,grade+.602,.884,2.325,.041,.892,0x39342b)
         for(let s of S)for(let j=0;j<3;j++)spray(x+s*(j*.327+.194),grade+.785,.884,.78,s*j*.23)
      }
      step(x,grade+.137,pitch-.11,.41,.267,ink)
      if(near){
         const count=max(2,round(pitch/1.594))
         for(let i=1;i<count;i++)step(x+pitch*(i/count-.5),grade+height*.5,.069,height,.059,trim)
         step(x,grade+3.038,pitch,.094,.141,ink)
         if(!box)for(let i=0;i<3;i++)B(x+(i-1)*pitch*.265,head-.051,.505,.172,.071,.174,glow)
      }
      if(box){
         const width=min(pitch-.364,5.641)
         step(0,grade+1.506,width,3.112,.168,ink)
         for(const s of S){
            step(s*width*.248,grade+1.525,width*.483,2.935,.235,glass)
            step(s*width*.241,grade+1.533,.063,2.914,.315,trim)
            step(s*.067,grade+1.501,.071,3.033,.302,trim)
            if(near)for(const t of S){
               const u=s*(width*.248+.168*t)
               R(u,grade+.842,.503,u,grade+1.959,.503,.023,gilded)
               for(const h of [.922,1.886])B(u,grade+h,.45,.031,.034,.132,gilded)
            }
         }
         const width2=min(w*.831,pitch*(is299?1.729:is245?1.151:2.813)),D=is245?1.809:3.026
         B(0,grade+3.591,D*.5,width2,.564,D,is245?0x5e4839:ink)
         if(near){
            const panels=round(width2/3.42)
            for(let i=0;i<panels;i++){
               const X=width2*((i+.5)/panels-.5)
               B(X,grade+3.286,D*.6,width2/panels-.259,.061,D*.73,light)
               for(let s of S)B(X+s*.659,grade+3.241,D*.827,.123,.052,.101,glow)
            }
            tower.word(is277?'T W O   S E V E N T Y   S E V E N     P A R K   A V E N U E':label,0,grade+3.601,D+.028,min(width2*.863,is277?12.916:4.416),.309)
         }
      }
   }
   B(0,top-.221,.355,w,.444,.805,ink)
   B(0,head+.036,depth*.5,w,.116,depth,light)
   for(let j=0;j<=n;j++){
      const outer=j===0||j===n
      const u=(j/n-.5)*(w-(outer?column:0)),low=level(u)-.485
      const H=head-low
      if(H<=.161)continue
      B(u,low+H/2,depth*.477,column,H,depth,post)
      if(!near)continue
      B(u,low+.443,depth*.479,column+.046,.896,depth+.031,ink)
      B(u,head-.13,depth*.494,column+.047,.255,depth+.049,trim)
      if(is245)for(let a=-3;a<=3;a++)P(u+.114*a,low+H*.5,depth*.977+.011,.031,H-.133,0x987653)
      else for(let s of S)P(u+s*column*.388,low+H*.514,depth*.977+.011,.042,H*.85,trim)
   }
 }
 function parkFins(id,width,count,y,H){
   if(H<1.501||far||width<2.61)return
   const [ink,,trim,,,freq]=park[id],is245=id===1036205,is277=id===1076268
   const t=y+H/2
   P(0,y+H-.153,.062,width,.305,ink)
   if(!near)return
   const thick=is245?.256:is277?.159:.123
   for(let j=freq;j<count;j+=freq){
      const x=width*(j/count-.5)
      B(x,t,.121,thick,H,.306,ink)
      P(x,t,.288,thick*.722,H,is277||is245?trim:0x696b68)
   }
   if((is245||is277)&&H>47){
      const vent=y+H-4.386
      P(0,vent,.031,width,3.371,ink)
      for(let i=-4;i<=4;i++)P(0,vent+i*.374,.042,width,.105,0x656668)
   }
 }
 function frontage(w,a,id,style,g,h,main,classic=false,windowOnly=false){
   const [label,floors,H]=data[id],m=style==='terra'?0xa26c43:style==='russet'?0x85513d:style==='black'?0x2b3030:style==='dark'?0x6c5343:0xc3b5a2
   const top=g+h
   if(w<2.419||far)return
   const n=max(1,round(w/(classic?3.381:3.067))),bay=w/n
   const accent=classic?cream:id===1036061?0xd3c5aa:brass
   const y=u=>{const x=k.frame().elements;return k.height(x[12]+x[0]*u,x[14]+x[2]*u)}
   const base=y(0),p=main&&(n%2?0:-bay/2),pane=(u,Y,fw,fh)=>{
     if(fh<.212)return
     B(u,Y,.063,fw,fh,.203,ink)
     if(near&&!classic&&fh>2.6&&office)office(u,Y,.178,fw-.129,fh-.16,5.452,min(fh,7.781),0,id%113,id%3)
     else P(u,Y,.176,fw-.129,fh-.16,glass)
     if(!near)return
     for(let s of S)B(u+s*fw*.477,Y,.195,.061,fh-.062,.074,m)
     B(u,Y,.207,.068,fh-.065,.047,accent)
     B(u,Y+fh*.058,.217,fw,.079,.065,m)
   }
   B(0,top-.107,.138,w,.288,.448,accent)
   for(let j=0;j<n;j++){
     let u=(j+.5-n/2)*bay,Y=y(u),door=main&&abs(u-p)<.21&&label.length>0&&!windowOnly
     let fh=top-Y-.694
     if(door){
       const width=min(bay-.073,3.417)
       B(u,Y+1.739,.232,width,3.756,.371,brown)
       for(let s of S){
         B(u+width*s*.238,Y+1.638,.438,width*.447,3.284,.13,classic?wood:glass)
         if(near){
           for(let q=0;q<3;q++)B(u+width*s*.239,Y+.635+q*1.032,.532,width*.352,.823,.061,q===2?0x42403c:ink)
           R(u+s*.156,Y+.897,.583,u+s*.156,Y+1.792,.583,.037,accent)
         }
       }
       if(near){
         const width=classic?min(4.441,bay*1.135):min(12.786,w*.6)
         B(u,Y+3.783,.862,width,.343,1.763,id===1036061?ink:m)
         B(u,Y+3.548,.935,width-.326,.064,1.378,glow)
         const word=H<29?label.split(' ')[0]:label
         tower.word(word,u,Y+3.785,1.761,min(width*.936,max(.652,word.length*.321)),.277,0,m===0xc3b5a2)
         if(fh>5.155)pane(u,(top+Y+3.924)/2,bay*.684,fh-4.04)
       }
     }else{
       let fw=classic?bay*.611:bay-.382
       if(fh<.53)continue
       let pp=classic?max(1,round(fh/4.199)):1
       for(let j=0;j<pp;j++){
         const z=Y+.156+(j+.5)*fh/pp
         pane(u,z,fw,fh/pp*(classic?.642:.995))
         if(near&&classic&&n<18)arch(u,z+fh/pp*.312,.279,fw*.519,.66,.16,.252,accent,10)
       }
       if(near){
         B(u-bay*.465,Y+fh*.478,.191,classic?.246:.172,fh+1.272,classic?.348:.289,m)
         B(u,Y+.209,.166,fw+.13,.471,.322,m)
       }
     }
   }
   if(id===1036061&&main&&near){
     B(p,base+5.831,.402,4.896,3.67,.641,ink)
     tower.word('FULLER BUILDING',p,base+5.704,.748,4.52,.443)
     R(p,base+6.762,.711,p,base+6.762,.772,.676,cream,26)
     R(p,base+6.762,.789,p+.319,base+7.088,.79,.028,iron)
     R(p,base+6.762,.795,p-.219,base+6.855,.795,.044,iron)
   }
 }
 // All individual townhouse numerals share a single light-weight material.
 function numberTag(value,x,y,z){
   if(!/^\d{1,3}$/.test(value))return
   if(!c.numbers){
     const labels=Array.from(new Set(Object.values(data).map(([s])=>s.split(' ')[0]).filter(t=>/^\d{1,3}$/.test(t))))
     const cols=10,rows=ceil(labels.length/cols)
     const map=k.tex(80*cols,40*rows,g=>{
       g.fillStyle='#dfcdac';g.font='bold 31px Georgia';g.textAlign='center'
       labels.forEach((word,i)=>g.fillText(word,80*(i%cols)+40,40*floor(i/cols)+31,68))
     })
     c.numbers={labels,cols,rows,m:new T.MeshStandardMaterial({map,alphaTest:.288,roughness:.38})}
   }
   const {labels,cols,rows,m}=c.numbers,index=labels.indexOf(value)
   const g=new T.PlaneGeometry(.369,.181),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(index%cols+uv.getX(j))/cols,1-(floor(index/cols)+1-uv.getY(j))/rows)
   shape(g,m,x,y,z)
 }
 function windowGlass(n){
   let key='sash'+n
   if(c[key])return c[key]
   const map=k.tex(128,216,(g,w,h)=>{
     const a=g.createLinearGradient(0,0,0,h)
     a.addColorStop(0,'#6d8387');a.addColorStop(.52,'#483e34');a.addColorStop(1,'#222428')
     g.fillStyle=a;g.fillRect(0,0,w,h)
     if(n<3){
       g.fillStyle='#b5a992';g.fillRect(0,0,w,38+n*28)
       g.fillStyle='rgba(77,67,51,.26)'
       for(let i=0;i<38+n*28;i+=4)g.fillRect(0,i,w,1.5)
     }else for(let x of [0,99])for(let j=0;j<28;j++){
       g.fillStyle='rgba(216,199,182,'+(.38+.15*cos(j*.71))+')';g.fillRect(x+j,0,1,h)
     }
     g.fillStyle='#282827';g.fillRect(0,0,w,6);g.fillRect(2,0,4,h)
     g.fillStyle=n%2?'#bcb8a7':'#9b907c'
     for(let x of [4,44,84,124])g.fillRect(x,0,3,h)
     for(let i=0;i<7;i++)g.fillRect(0,i*35,w,3)
   })
   return c[key]=new T.MeshStandardMaterial({map,roughness:.313,metalness:.154})
 }
 function house(id,x,z,X,Z,label,h,floors){
   const west=id<1040100&&id>=1040080||id>=1040724&&id<=1040732||id>=1040739&&id<=1040742
   const south=id===1040743||id===1078284||[1040109,1040121,1040110,1019142,1019078,1019481,1035777,1035469].includes(id)
   const w=west?Z-z:X-x,d=west?X-x:Z-z,a=west?-Q:south?0:PI
   const u=west?x:(x+X)/2,t=west?(z+Z)/2:south?Z:z
   const y=grade(u,t),base=min(...[[x,z],[x,Z],[X,z],[X,Z]].map(q=>grade(...q)))-y-1.588
   const warm=id%3===1
   const red=far?0x865142:stone(k,c,'clinker',0x864d3c,2.353,2.236,11,28,true)
   const m=warm?limestone:red
   const main=id===1040092?h-8.092:h
   G(u,y,t,a,()=>{
     B(0,(base+main)/2,-d/2,w-.047,main-base,d-.042,m)
     B(0,main-.143,-d/2,w-.017,.4,d-.016,iron)
     if(id===1040092){
       for(let i=0;i<3;i++){
         const depth=d*(.849-.121*i)
         B(0,main+1.371+i*2.648,-depth/2,w-.257,2.603,depth,skin('piano'))
         B(0,main+.113+i*2.647,-depth/2,w-.054,.215,depth+1.147,ivory)
         for(let s of S)B(s*(w/2-.19),main+1.343+i*2.648,.083,.185,2.675,.291,ivory)
       }
     }
     if(far)return
     let n=max(2,round(w/2.315)),b=w/n,F=min(floors,max(2,round(main/3.896))),H=(main-.434)/F
     B(0,main-.676,.147,w,.491,.427,cream)
     B(0,1.155,.051,w,2.635,.136,limestone)
     for(let j=0;j<n;j++){
       let q=(j+.5-n/2)*b
       for(let i=0;i<F;i++){
         let h=(i+.5)*H,W=min(1.197,b*.531),door=j===0&&!i
         if(door){
           B(q,1.394,.192,1.257,2.764,.292,iron)
           B(q,1.359,.361,1.12,2.472,.163,id%2?0x243630:0x442219)
           if(near){
             for(let s of S)B(q+.761*s,1.517,.197,.227,3.07,.292,ivory)
             for(let j=0;j<3;j++)B(q,.608+j*.749,.448,.961,.677,.034,j===2?glass:ink)
             B(q,3.109,.301,1.932,.319,.598,cream)
             R(q+.382,1.195,.519,q+.382,1.457,.519,.035,gilded)
             if(label)numberTag(label.split(' ')[0],q,2.749,.424)
           }
           continue
         }
         P(q,h,.179,W,H*.579,near?windowGlass((id+i+j*5)%5):glass)
         if(!near)continue
         B(q,h,.213,W,.058,.059,cream)
         for(let s of S){
           B(q+s*(W/2+.065),h,.184,.115,H*.626,.116,ivory)
           if(west&&!warm)B(q+s*(W/2+.267),h,.165,.268,H*.572,.152,0x213228)
           B(q,h+s*H*.301,.206,W+.271,.129,.146,cream)
         }
       }
     }
     if(near){
       for(let j=0;j<n*3;j++)B((.5-(j+.5)/(n*3))*w,main-.958,.17,.145,.517,.25,cream)
       for(let s of S)B(s*(w/2-.196),main/2,.163,.114,main,.121,iron)
       if(west){
         for(let i=0;i<round(w/.165);i++)if(abs(i*.165-b/2)>.798)B(i*.165-w/2,.542,1.048,.036,1.079,.036,iron)
         B(b/2+.39,1.011,1.048,w-b-.806,.047,.068,iron)
         B(-w/2+b/2,.117,.603,1.473,.291,1.099,cream)
       }
     }
   })
 }
 // Keep each Midtown row in its original survey order. Break up
 // cold material and roof work between buildings while the site streams.
 if(!['morganLibrary','villard','att'].includes(name))for(const bin of Object.keys(b.members)){
   if(!far&&k.phases)k.phases(function avenueRow(){drawMember(bin)})
   else drawMember(bin)
 }
 // Alternating single and triple casements, baked blind and vent detail.
 // Keep the lobby signs, fitted canvas and parking bands on this sheet.
 function gardenSheet(){
   if(c.gardenWall)return c.gardenWall
   let ready=false,mat
   const map=k.paintSteps(768,1024,function*(g,W,H){
     const rng=k.rng(1966)
     const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
     const colors=['#854839','#693629','#914936','#854434','#8b4b3b','#76412f','#894332','#904e36','#7f3d2c','#7a4331']
     fill(0,0,W,768,'#a0745a')
     for(let n=0;n<256;n++){
       for(let j=-1;j<111;j++){
         let x=j*7+(n%2)*3.5,y=n*3
         fill(x,y,6.83,2.8,colors[floor(rng()*10)])
         if(rng()<.048)fill(x,y+.43,2.95,.64,'#442c1e55')
       }
       if(n%11===0)yield
     }
     for(let j=0;j<8;j++){
       for(let i=0;i<8;i++) {
         let t=i%4===1||i%4===2,w=t?68:34,x=i*96+(96-w)*.5,y=j*96+12
         const rain=g.createLinearGradient(0,y+51,0,y+79)
         rain.addColorStop(0,'#25120ead');rain.addColorStop(1,'#46252000')
         fill(x-1,y+51,w+3,28,rain)
         fill(x-2,y-2,w+4,58,'#42261d')
         fill(x,y,w,54,'#887e6e')
         fill(x+.7,y+.7,w-1.4,52.6,'#171d20')
         const glass=g.createLinearGradient(0,y,5,y+53)
         glass.addColorStop(0,'#171b1f');glass.addColorStop(.79,['#576163','#304047','#484848','#35444a','#464944'][floor(rng()*5)])
         glass.addColorStop(1,'#252b2e')
         fill(x+2,y+2,w-4,50,glass)
         const drop=rng()<.35?0:2+floor(46*rng())
         if(drop){
           fill(x+2,y+2,w-4,drop,['#b9ae9dac','#cec9b7a7','#61605792','#d6c7ba9b'][floor(rng()*4)])
           for(let z=4;z<drop;z+=1.4)fill(x+2,y+z,w-4,.54,'#282b3057')
           fill(x+2,y+drop+1.5,w-4,1.14,'#e0d5c9b8')
         }
         if(rng()<.51)for(let side of S){
           let s=rng()*5+1
           fill(side<0?x+2:x+w-2-s,y+2,s,50,'#e2dbcd4e')
         }
         fill(x,y+27,w,1.93,'#22211d')
         fill(x+1,y+26.74,w-2,.94,'#99988e')
         if(t)for(let dx of [18,49]){
           fill(x+dx-1,y+1,2.17,52,'#201c18')
           fill(x+dx-.18,y+2,.94,50,'#bbb5a6')
         }
         fill(x+.87,y+2,w*.71,.86,'#e5ddcd78')
         fill(x+1,y+2,w-2,4.3,'#18130e64')
         fill(x-2,y+53,w+4,2.4,'#bea891')
         fill(x-2,y+55.4,w+5,2.3,'#26160eb5')
         if(t||rng()<.35){
           fill(x+w*.5-12.8,y+60,25.6,9.95,'#553227')
           fill(x+w*.5-12,y+60.6,24,8.6,'#827875')
           for(let q=0;q<5;q++)fill(x+w*.5-11.5,y+61.3+q*1.46,23,.83,'#372f2b')
         }
       }
       yield
     }
     // Hand-set lettering and the woven green canvas seam.
     fill(0,768,W,256,'#11382d')
     const green=g.createLinearGradient(352,0,766,0)
     green.addColorStop(0,'#15362c');green.addColorStop(.43,'#1a4939');green.addColorStop(.84,'#1c4836');green.addColorStop(1,'#153529')
     for(let j=0;j<108;j++){
       fill(352,768+j,414,1,j%4===2?'#1c422f':green)
     }
     for(let j=2;j<255;j+=3)fill(0,768+j,768,.78,j%9?'#a3c9900b':'#04191222')
     for(let j=0;j<4;j++)fill(0,768+51*j,708,1.35,'#121b1626')
     g.fillStyle='#fbecd0';g.textAlign='center';g.font='bold 181px Georgia'
     g.fillText('2',114,955)
     g.font='bold 24px Georgia'
     g.fillText('T U D O R   C I T Y   P L A C E',118,1004,211)
     fill(234,896,534,90,'#24312e')
     fill(244,902,515,1.55,'#bda272');fill(244,978,515,1.55,'#bda272')
     g.font='bold 47px Georgia';g.fillStyle='#f1d491';g.fillText('2   T U D O R   C I T Y   P L A C E',501,957,487)
     yield
     for(let j=0;j<2;j++){
       fill(240+j*268,988,255,36,j?'#21432e':'#6e281a')
       g.fillStyle='#fcf4dc';g.font='bold 25px Arial'
       g.fillText(j?'E N T E R':'E X I T',367+j*268,1015)
     }
     ready=true
     if(mat)c.gardenWall=mat
   })
   mat=new T.MeshStandardMaterial({map,roughness:.756,emissive:0x16110d})
   if(ready)c.gardenWall=mat
   return mat
 }
 function tudorGardens(wings){
   const outline=wings.filter(([x,z],i)=>!i||hypot(x-wings[i-1][0],z-wings[i-1][1])>=.084)
   for(let i=outline.length-1;i>=0;i--){
     const [x,z]=outline[i],[a,b]=outline[(i+outline.length-1)%outline.length],[c,d]=outline[(i+1)%outline.length]
     if(abs((x-a)*(d-b)-(z-b)*(c-a))<.094*hypot(c-a,d-b))outline.splice(i,1)
   }
   const paint=far?0x884733:gardenSheet(),shelf=18.961,story=2.995,ridge=shelf+14*story
   const dark=0x2a302d,alum=0x958e80,oak=0x583625,sill=0xbaa487,tile=0x9a6048
   const phase=f=>!far&&k.phases?k.phases(f):f()
   function plate(x,y,z,w,h,u,v,du,dv){
     const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,(u+uv.getX(j)*du)/768,1-(v+(1-uv.getY(j))*dv)/1024)
     shape(g,paint,x,y,z)
   }
   function parking(u,w,h,j){
     B(u,(h+18.537)*.5,.074,w-.041,18.537-h,.157,0x191e22)
     B(u,18.612,.161,w-.027,.264,.329,0x2f322e)
     plate(u,18.616,.337,w*.694,.25,j===4?244:512,991,247,30)
     B(u-w*.49,16.257,.153,.219,4.826,.354,concrete)
     for(let q=0;q<6;q++)B(u-w*(.407-.158*q),16.283,.163,.019,4.349,.043,0x6c6963)
     if(!near)return
     for(let q=0;q<14;q++)B(u,14.688+q*.279,.184,w*.955,.035,.037,0x777468)
     for(let s of S){
       let x=u+w*.409*s
       B(x,h+.844,.312,.105,1.978,.157,0xac7d2c)
       for(let i=0;i<3;i++)B(x,h+1.042+i*.296,.405,.106,.122,.038,ink)
     }
   }
   function shadowBoxes(u,w,g,j){
     const base=max(16.893,g+.69),h=18.516-base
     if(h<.361)return
     B(u,base+h*.5,.058,w*.897,h,.139,0x212322)
     P(u,base+h*.5,.137,w*.873,h-.059,[0x353c3d,0x414949,0x252d32][j%3])
     B(u,base-.021,.091,w*.953,.091,.249,0x82766a)
     if(!near)return
     for(let i=-2;i<=2;i++)B(u+w*i*.146,base+h*.5,.139,.025,h-.037,.051,0x565554)
     B(u,base+h*.626,.143,w*.875,.03,.073,0x5d615d)
   }
   function apartments(a,b,edge){
     const [x,z]=a,[X,Z]=b,W=hypot(X-x,Z-z),cx=(X+x)*.5,cz=(Z+z)*.5,A=atan2(Z-z,x-X),count=max(1,round(W/3.346))
     const main=cz>228&&W>60
     G(cx,0,cz,A,()=>{
       if(far){P(0,(13+ridge)*.5,0,W,ridge-13,paint);return}
       P(0,(13+shelf)*.5,0,W,shelf-13,concrete)
       if(W<2.183){P(0,(shelf+ridge)*.5,0,W,ridge-shelf,0x874937);return}
       B(0,ridge-.12,-.008,W-.061,.251,.227,sill)
       B(0,shelf-.085,.019,W-.027,.166,.157,0x85634d)
       const p=[],uv=[],idx=[],w=W/count
       for(let j=0;j<count;j++){
         const u=(j+.5-count*.5)*w,g=grade(cx+u*cos(A),cz-u*sin(A))
         const big=w>3.043&&j>0&&j<count-1&&(count<=6||j%4===2||j%4===1)
         const wide=w*(big?68:34)/96
         const half=(edge+j*7)%2*4
         for(let t=0;t<2;t++){
           const col=(half+4*t)%8+(big?1+(edge+t+j)%2:(j+t)%2*3)
           const y=shelf+story*7*t,x=u-w*.5,x1=u+w*.5,J=p.length/3,row=(edge+j+t)%2
           const a=col/8,b=a+.125,c=1-(row*.09375+.65625),d=c+.65625
           p.push(x,y,0,x1,y,0,x1,y+7*story,0,x,y+7*story,0)
           uv.push(a,c,b,c,b,d,a,d);idx.push(J,J+1,J+2,J,J+2,J+3)
         }
         if(main&&(j===4||j===5))parking(u,w,g-.617,j)
         else if(g<17.39)shadowBoxes(u,w,g,j)
         if(!near)continue
         // Projecting sill, meeting bars and a mixture of packaged and
         // through-wall air conditioners. No repeated upper-level geometry.
         for(let t=0;t<3;t++){
           const y=shelf+t*story+.928
           B(u,y-.008,.078,wide+.148,.098,.271,sill)
           B(u,y+.841,.036,wide-.014,.043,.088,alum)
           if(big)for(let s of S)B(u+s*wide*.232,y+.872,.026,.043,1.662,.061,dark)
           if((big||j%4===2)&&(t*4+j*7+edge)%3===0){
             B(u,y-.253,.154,.781,.361,.374,alum)
             P(u,y-.25,.346,.628,.295,0x554e47)
             for(let l=0;l<4;l++)B(u,y-.349+l*.061,.352,.64,.017,.034,sill)
           }
         }
       }
       const wall=new T.BufferGeometry()
       wall.setAttribute('position',new T.Float32BufferAttribute(p,3))
       wall.setAttribute('uv',new T.Float32BufferAttribute(uv,2));wall.setIndex(idx)
       wall.computeVertexNormals()
       shape(wall,paint,0,0,0)
     })
   }
   for(let i=0;i<outline.length;i+=4)phase(function gardenApartments(){
     for(let j=i;j<min(outline.length,i+4);j++)apartments(outline[j],outline[(j+1)%outline.length],j)
   })
   phase(function gardenRoof(){cap(outline,ridge,0x60544d)})
   if(far)return
   const start=669.867,last=687.442,mid=199.14,rail=2.119
   function arrival(){
     G(start,18.793,mid,Q,()=>{
       B(-.21,1.254,-3.568,13.607,5.093,7.068,0x74503e)
       B(-.26,3.783,-3.226,14.155,.248,6.946,concrete)
       B(-.24,3.625,-3.254,14.042,.132,6.916,dark)
       B(-.19,3.55,.006,13.906,.026,.241,alum)
       B(0,1.304,.012,8.736,2.8,.148,dark)
       for(let j=-4;j<=4;j++)B(j*1.086,1.347,.14,.073,2.654,.172,dark)
       for(let j=0;j<8;j++){
         let x=(j-3.5)*1.086
         if(near&&office)office(x,1.324,.112,1.02,2.638,3.216,2.991,0,46+j,1)
         else P(x,1.324,.112,1.014,2.632,0x445254)
         if(!near)continue
         B(x,.124,.179,1.029,.212,.058,0x756345)
         B(x,2.321,.177,1.043,.057,.047,alum)
         B(x,1.014,.178,1.039,.067,.059,dark)
       }
       B(0,3.155,.074,5.982,.786,.146,oak)
       plate(0,3.169,.155,5.429,.618,237,900,524,82)
       for(let s of S){
         const a=s*.182
         B(5.452*s,1.058,.021,1.954,3.794,.13,limestone)
         B(s*4.461,1.105,.187,.213,3.837,.252,dark)
         B(s*1.112,1.203,.186,.132,2.518,.127,0x695740)
         if(!near)continue
         R(a,.809,.364,a,1.397,.364,.027,gilded)
         for(let y of [.819,1.387])R(a,y,.173,a,y,.367,.022,gilded)
         B(s*1.429,1.459,.192,.278,.452,.096,iron)
         B(s*1.429,1.498,.251,.191,.148,.031,0xb89d73)
         B(s*5.343,1.692,.179,.262,.808,.198,0x56472e)
         B(s*5.343,1.692,.304,.123,.537,.063,glow)
         for(let i=0;i<5;i++)B(s*5.343,1.469+i*.117,.342,.189,.012,.032,dark)
       }
     })
     // A continuous running-bond walk sits above the varying crossfall.
     // The same height is queried for the pedestrian and the railing shoes.
     const breaks=[669.958,674.61,675.58,676.55,677.52,678.49,679.46,680.449,683.651,685.954,687.664]
     function run(a,b,m,lift){
       const v=[],uv=[],ids=[]
       for(let i=0;i<breaks.length;i++){
         let x=breaks[i],j=2*i
         for(let z of [a,b]){
           v.push(x,pathY(x,z)+lift,z)
           uv.push(x-start,z-mid)
         }
         if(i)ids.push(j-2,j-1,j,j-1,j+1,j)
       }
       const flags=new T.BufferGeometry()
       flags.setAttribute('position',new T.Float32BufferAttribute(v,3));flags.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       flags.setIndex(ids);flags.computeVertexNormals()
       shape(flags,m,0,0,0)
     }
     const paver=near?stone(k,c,'guildPaver',0x9f6552,3.362,3.163,15,30,true):tile
     run(mid-1.989,mid+1.989,paver,0)
     for(let s of S){
       run(mid+min(1.989*s,2.201*s),mid+max(1.989*s,2.201*s),limestone,.004)
       const z=mid+s*2.197
       for(let i=1;i<breaks.length;i++){
         let a=breaks[i-1],b=breaks[i],y=pathY(a,z),Y=pathY(b,z)
         B((a+b)*.5,(y+Y)*.5-.199,z,hypot(b-a,Y-y),.365,.084,0x785d49,0,0,atan2(Y-y,b-a))
       }
     }
     B(687.654,pathY(687.664,mid)-.194,mid,.046,.356,4.392,sill,0,.084)
     if(near){
       B(671.167,18.799,199.14,2.187,.012,3.026,0x3a4139)
       for(let j=0;j<15;j++)B(670.193+j*.139,18.81,199.14,.018,.008,2.998,0x222821)
     }
   }
   function canopy(){
     const radius=2.116,up=1.094,Y=20.848,length=last-start,tilt=.041,ribs=near?18:10
     const fabric=0x164a36,edge=0x1b3526,tube=0x837965,binding=0xafa88a
     G(last,Y,mid,Q,()=>{
       function skinLayer(outer,cap){
         const p=[],uv=[],idx=[]
         for(let i=0;i<=ribs;i++){
           const t=i*PI/ribs,k=outer?1:.984
           const x=k*radius*cos(t),y=k*up*sin(t),j=2*i
           p.push(x,y,0)
           if(cap)p.push(x,-.271,0)
           else p.push(x,y+length*tilt,-length)
           uv.push((534+182*cos(t))/768,1-(869-91*sin(t))/1024,(534+182*cos(t))/768,1-891/1024)
           if(i){
             if(outer&&!cap)idx.push(j-2,j-1,j,j-1,j+1,j)
             else idx.push(j-2,j,j-1,j-1,j,j+1)
           }
         }
         const shell=new T.BufferGeometry()
         shell.setAttribute('position',new T.Float32BufferAttribute(p,3))
         shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(idx);shell.computeVertexNormals()
         shape(shell,cap?paint:outer?fabric:0x143327,0,0,0)
       }
       skinLayer(true,false)
       skinLayer(false,false)
       skinLayer(true,true)
       // Scalloped #2 awning in front of the vestibule. The canvas is
       // supported at the sides so 4.1 m of paving stays open underneath.
       plate(0,.389,.018,1.152,1.256,3,771,229,243)
       B(0,-.235,.009,radius*2,.026,.049,binding)
       for(let s of S){
         let x=s*radius
         B(x,length*tilt*.5-.134,-length*.5,.069,.282,length+.019,fabric,0,Math.atan(tilt))
         B(x-.05*s,length*tilt*.5-.258,-length*.5,.071,.066,length+.045,tube,0,Math.atan(tilt))
         B(x-.017*s,length*tilt*.5-.021,-length*.5,.14,.105,length+.083,edge,0,Math.atan(tilt))
       }
       if(!near)return
       for(let i=0;i<9;i++){
         const x=-length*i/8,b=-x*tilt
         for(let j=0;j<ribs;j++){
           const a=j*PI/ribs,f=(j+1)*PI/ribs,r=i?radius-.031:radius,u=i?up-.032:up
           R(cos(a)*r,b+sin(a)*u,x,cos(f)*r,b+sin(f)*u,x,i?.019:.026,i?tube:edge,5)
         }
         if(i===8)continue
         if(i%2===0){
           R(0,b+.843,x-.781,0,b+1.138,x-.781,.021,tube)
           B(0,b+.809,x-.781,.286,.054,.462,0x282626)
           B(0,b+.771,x-.781,.177,.029,.327,glow)
           for(let s of S){
             const z=rail*s,h=pathY(last+x,mid-z)-Y
             R(z,h-.048,x,z,b-.058,x,.046,tube)
             R(z,h+.004,x,z,h+.265,x,.081,0x47413e)
             R(z,h+.006,x,z,h+.048,x,.121,0x66615b)
             R(z,b-.503,x,z-.353*s,b+.526,x,.022,tube)
             R(z,b-.312,x,z,b-.155,x,.064,dark)
           }
         }
       }
     })
   }
   function gardenBorder(){
     const garden=!near?null:window.CityBotanical?.(k,{name:'Tudor Gardens',seed:1955,fine:false,close:9})
     const rng=k.rng(1181)
     function railRun(x,z,u,v,y){
       const l=hypot(u-x,v-z),n=round(l/.177),H=.888
       for(let h of [.104,H-.057])R(x,y+h,z,u,y+h,v,.024,dark,5)
       for(let i=0;i<n;i++){
         const a=x+(u-x)*i/n,b=z+(v-z)*i/n,post=i%7===0
         B(a,y+H*.5,b,post?.049:.016,H+(post?.124:.017),post?.049:.016,dark)
         if(post)B(a,y+H+.064,b,.064,.031,.064,0x756450)
       }
     }
     for(let s of S){
       let edge=mid+s*2.251,back=s<0?190.016:208.394
       const ends=[670.756,675.896,680.445,683.199,685.606]
       for(let i=1;i<ends.length;i++){
         const a=ends[i-1],b=ends[i],M=(a+b)*.5,D=abs(edge-back),N=(edge+back)*.5
         const Y=max(pathY(a,edge)+.096,grade(a,back)+.099),H=Y-16.463
         B(M,Y-H*.5,N,b-a-.011,H,D,0x784835)
         B(M,Y-.071,edge,.002+b-a,.194,.156,0xa49682)
         B(M,Y+.031,N,b-a-.013,.049,D-.138,0x372d23)
         if(!near)continue
         railRun(a,edge,b,edge,Y+.031)
         for(let j=0,n=ceil((b-a)/1.51);j<n;j++){
           const x=a+(b-a)*(j+.5)/n
           garden?.add('laurel',x,Y+.021,edge+s*(2.382+rng()*.471),2.99,1.42+rng()*.688,0x7a9747)
           garden?.add('hydrangea',x+.473,Y+.019,edge+s*1.395,1.671,.851+rng()*.346,i%2?0xbdb4d1:0xe1c6cf)
           garden?.add('laurel',x,Y+.012,back-s*1.637,2.954,1.516+rng()*.55,0x627e48)
         }
         for(let j=0,n=ceil((b-a)/.56);j<n;j++){
           const x=a+(b-a)*(j+.5)/n
           garden?.add('annual',x,Y+.055,edge+s*(.346+.226*rng()),.727,.372+rng()*.246,j%4?0xef3155:0xff8e78)
         }
         if(i===4){
           B(b,Y-.083,N,.161,.188,D-.158,sill)
           railRun(b,edge,b,back,Y+.03)
           for(let j=0;j<11;j++){
             const z=edge+(back-edge)*(j+.5)/11
             garden?.add('annual',b-.372,Y+.05,z,.716,.556+rng()*.251,j%3?0xd93637:0xffb4a1)
           }
         }
       }
     }
     garden?.flush()
   }
   phase(arrival);phase(canopy);phase(gardenBorder)
 }
 function drawMember(bin){
   const id=Number(bin),[label,floors,H,tiers]=data[id]
   let p=b.members[bin].map(([x,z])=>spot(x,z))
   const [x,z,X,Z]=CityGeo.bbox(p),w=X-x,d=Z-z,u=(x+X)/2,v=(z+Z)/2
   if(id===1038646)return tudorGardens(gardenWings(p))
   if(name==='beekman'||name==='suttonSquare'||H<31&&w<12.7&&d>6){
     house(id,x,z,X,Z,label,H,floors)
     return
   }
   const modern=H>119&&![1036061,1036459,1036903,1017597,1035454,1035321].includes(id)
   const art=[1036061,1017597,1036903,1035420,1035374,1036452,1019118,1035321].includes(id)
   const tudor=name==='tudorSouth'||name==='embassy'&&Z> -49
   const classic=!modern
   const face=id===1036459?'terra':id===1036061||name==='altman'?'ivory':
     tudor?'russet':modern?[1036223,1076268,1038909,1035778].includes(id)?'black':id===1036205?'dark':'band':
       [1035470,1038755,1038671].includes(id)?'band':art?'ochre':id%2?'rose':'ochre'
   const upper=modern?skin(({1035778:'black',1036205:'black',1036223:'black',1036460:'bands',1076268:'steel',1038909:'black',1035404:'plate',1035464:'crystal'})[id]||(['steel','black','bands','crystal'][id%4])):facade(face)
   const plinth=id===1036061?0x28272b:classic?tudor?0xa79374:limestone:id===1036205?0x8e6e51:0x554f49
   const y=grade(u,v),bottom=min(...p.map(([x,z])=>grade(x,z)))-1.537
   const h=min(H*.449,id===1036061?10.107:modern?9.449:art?8.757:6.386)
   const measured=id===1035440?k.setbackRings?.get(id):null
   const shell=tiers&&tiers[0][0]>h?tiers:[[measured?.[0]?.[0]??H,x,z,X,Z]]
   const area=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
   if(area<0)p=p.reverse()
   let a=0
   if(label.includes('MADISON')||label.includes('PARK')||label.includes('LEX')||id===1036459||name==='altman'||id===1036903)a=((label.includes('MADISON')&&u< -156)||(label.includes('PARK')&&u<0)||id===1036459)?Q:-Q
   else if(label.includes('AVE')||label.includes('BEEKMAN')||label.includes('SUTTON'))a=Q
   else a=parseInt(label)%2===0?PI:0
   const edges=p.map(([U,V],i)=>{
     const [A,D]=p[(i+1)%p.length],L=hypot(A-U,D-V),angle=atan2(D-V,U-A),xx=(A+U)/2,zz=(D+V)/2
     const score=cos(angle-a)*71+L*.629+(xx-u)*sin(a)+(zz-v)*cos(a)
     return {angle,L,xx,zz,score}
   })
   let main=edges.reduce((best,edge)=>edge.score>best.score&&edge.L>2.66?edge:best,edges[0])
   const first=y+shell[0][0]
   for(const edge of edges){
     const {L,xx,zz,angle}=edge
     if(L<.001)continue
     G(xx,0,zz,angle,()=>{
       if(far){P(0,(bottom+first)/2,0,L,first-bottom,upper);return}
       // Only the five surveyed segments facing East 52nd. Keep their
       // upper curtain, without a false wall through the recessed bays.
       const e52=near&&id===1036460&&zz< -715&&window.CityEast52Park
       if(!e52)P(0,(bottom+y+h)/2,0,L,y+h-bottom,plinth)
       const high=first-y-h
       if(high>.005&&park[id]){
         const [dx,dy]=upper.userData.towerPitch
         const n=max(1,round(L/dx)),v=max(1,round(high*floors/H))
         const pane=new T.PlaneGeometry(L,high),uv=pane.attributes.uv
         for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*n*dx,uv.getY(i)*v*dy)
         k.add(pane,upper,new T.Matrix4().makeTranslation(0,y+h+high/2,0))
         parkFins(id,L,n,y+h,high)
       }else if(high>.005)P(0,y+h+high/2,0,L,high,id===1036061?facade('black'):upper)
       if(L<3.76)return
       if(e52)return e52.south(k,xx,L,y+h,office)
       if(park[id])return parkFront(id,L,y+h,edge===main)
       // The two 304 East 41st records share a party wall. Continue the
       // north string course just shy of the 39 cm jog at their join.
       if((id===1080448||id===1080449)&&abs(xx-581.027)<.026&&zz>169&&zz<176.56)return
       let out=(abs(xx-x)<2.7||abs(xx-X)<2.7||abs(zz-z)<2.7||abs(zz-Z)<2.7)
       const trim=name==='tudorSouth'?.069:0
       if(out||edge===main)frontage(L-trim,angle,id,face,y,h,main===edge,classic)
       if(!near)return
       if(modern&&L>16){
         const n=max(1,round(L/6.218))
         for(let j=0;j<n;j++){
           const x=(j/n-.5)*L
           B(x,y+h*.563,.156,.496,h*1.142,.534,plinth)
           if(high>1)B(x,y+h+high*.5,.094,.206,high,.278,0x635c51)
         }
       }
       if(tudor&&L>8){
         for(let j=0,n=round(L/5.08);j<n;j++){
           const u=((j+.5)/n-.5)*L
           B(u,first-1.451,.293,.387,4.008,.653,cream)
           B(u,first+.638,.223,.672,.268,.674,warm)
           if(j%2)B(u,first+1.139,-1.698,.911,2.717,1.111,0x845137)
         }
       }
     })
   }
   cap(p,first,0x605d5b)
   let previous=first
   if(measured?.length>1)east48(measured,y,upper)
   else if(id===1035778){
     const outline=[[-218.32,-1101.11],[-218.32,-1113.82],[-169.414,-1113.82],[-169.414,-1064.04],[-183.25,-1064.04]]
     for(let i=0;i<outline.length;i++){
       let [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length],h=184.8-shell[0][0]
       P((x+a)/2,first+h/2,(z+b)/2,hypot(a-x,b-z),h,upper,atan2(b-z,x-a))
     }
     cap(outline,y+184.8,iron)
   }else for(let j=1;j<shell.length;j++){
     const [t,l,n,e,s]=shell[j],w=e-l,d=s-n,X=(l+e)/2,Z=(n+s)/2,h=y+t-previous
     if(h<=.01)continue
     const dx=upper.userData?.towerPitch?.[0]
     const modules=dx&&park[id]?[max(1,round(w/dx)),max(1,round(h*floors/H)),max(1,round(d/dx))]:null
     tower.volume(X,Z,w,d,previous,y+t,upper,0x605d58,modules)
     if(modules){
       for(let i=0;i<4;i++)G(X,0,Z,i*Q,()=>G(0,0,(i%2?w:d)/2,0,()=>parkFins(id,i%2?d:w,modules[i%2?2:0],previous,h-.12)))
       if(j===shell.length-1&&w>8&&d>4){
          B(X,y+t+.76,Z,w*.563,1.554,d*.67,0x596167)
          B(X,y+t+1.562,Z,w*.563+.155,.084,d*.67+.154,0x969590)
          if(near)for(let s of S){
             B(X+w*.129*s,y+t+1.971,Z,w*.225,.76,d*.317,0x878e91)
             B(X+w*.129*s,y+t+2.369,Z,w*.207,.081,d*.289,ink)
          }
       }
     }else if(near&&h>26&&modern){
       for(let u of S)for(let i=0;i<round(w/4.84);i++)B(l+i*w/round(w/4.84),previous+h/2,Z+u*d*.5,.126,h,.141,0x635d54)
     }
     previous=y+t
   }
   if(id===1036459){
     // General Electric lightning-tracery crown. Tapered fins and open spires.
     for(let j=0;j<4;j++)G(118.48,y,-618.427,j*Q,()=>{
       for(let i=-3;i<=3;i++){
         const height=13.941-abs(i)*2.266
         B(i*2.983,174.441+height*.5,9.643,.932,height,.921,0xb27448)
         if(!far)for(let s of S){
           R(i*2.983,174.13,9.923,i*2.983+s*1.508,177.723+height*.376,9.944,.162,brass,5)
           R(i*2.983+s*1.508,177.723+height*.376,9.944,i*2.983,174.305+height,9.941,.196,brass,5)
         }
       }
     })
   }
   if(!far&&id===1036061){
     R(-120.09,y+146.121,-1159.221,-120.09,y+158.16,-1159.221,.105,iron)
     for(let j=0;j<4;j++)G(-123.995,y,-1158.196,j*Q,()=>{
       for(let s of S)B(s*4.89,133,4.819,.412,19.945,.28,ink)
     })
   }
 }
}
})()
