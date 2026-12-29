// Temporary sidewalk protection. Sites are a strict subset of active BIN
// matches, not every permit. Rebuild from sources/sheds.cjs --write.
;(()=>{
'use strict'
const {cos,sin,abs,hypot,PI,min,max,floor,round,ceil}=Math
// [BIN, wall x,z, outward yaw, length, sidewalk depth, job, address, age]
// BEGIN DOB
// 12/21/2026 daily active permits
const sites=[
 [1083631,-405.27,-3080.81,-3.07888,24,3.36,"M01445830-I1","10 West 33rd Street",118],
 [1043853,143.27,-5509.7,-1.50384,14.29,3.36,"M00997919-I1","1059 3rd Avenue",1048],
 [1028139,-1431.17,-5593.07,-3.07319,7.06,3.08,"M01395177-I1","10 West 65th Street",222],
 [1052384,76.36,-8784.22,-3.07781,18.28,2.94,"M00691360-I1","232 East 103rd Street",1670],
 [1004066,1957.93,-311.41,-2.95507,7.22,2.66,"M01308713-I1","285 Delancey Street",348],
 [1026319,-1702.67,-3640.67,-3.07644,19.5,2.6,"M01380871-I1","450 West 41st Street",263],
 [1010417,-1189.63,-514.87,-2.36336,10.5,3.64,"M01219510-S1","180 Christopher Street",100],
 [1013629,-1446.99,-3420.25,-3.07731,14.31,2.6,"M01384076-I1","350 West 38th Street",163],
 [1020565,641.92,-2270.15,-3.07963,11.33,3.22,"M01342484-I1","316 East 22nd Street",347],
 [1007106,-216,99.86,-1.57333,10.74,3.08,"M01361853-I1","26 Thompson Street",293],
 [1091983,-132.12,-3267.43,-3.07147,11.62,2.8,"M01210503-I1","38 East 35th Street",480],
 [1024748,-1230.21,-4159.11,-3.08123,7.22,2.74,"M01272415-I1","268 West 47th Street",479],
 [1001064,-184.62,1758.66,-1.29596,13.37,5.88,"M01415411-I1","90 West Street",192],
 [1015174,-900.41,-2871.13,-1.50765,7.79,5.32,"M00579513-I1","371 7th Avenue",1948],
 [1008419,170.93,-644.86,-1.57862,7.85,3.36,"M00726809-I1","648 Broadway",1690],
 [1043163,-121.06,-6569.09,-3.08307,7.21,3.5,"M01071138-I1","136 East 76th Street",900],
 [1010290,-713.97,96,-1.13751,7.22,2.6,"M01381799-I1","497 Greenwich Street",261],
 [1036151,-52.93,-3774.11,-1.50914,20.41,4,"M01427046-I1","125 Park Avenue",165],
 [1040055,528.89,-5238.7,-3.07827,16.19,2.94,"M01471025-I1","340 East 59th Street",67],
 [1057175,-2512.32,-8570.34,-1.50431,9.53,2.66,"M01192418-I1","300 Riverside Drive",622],
 [1076141,-849.82,-2344.82,-3.07835,7.06,2.94,"M01468668-S1","160 West 24th Street",41],
 [1087068,-917.88,-2340.64,-3.07813,7.69,2.6,"M01194474-S1","200 West 24th Street",241],
 [1081164,-129.8,-4994.85,-1.50869,19.81,3.36,"M01472851-I1","445 Park Avenue",32],
 [1036903,-134.57,-5071.24,-1.50696,13.1,3.36,"M00914145-I1","465 Park Avenue",1217],
 [1003086,436.63,218.02,-1.44203,12.47,2.74,"M01355472-I1","143 Baxter Street",114],
 [1087720,-2364.22,-5416.66,-1.70702,21.75,3.22,"M01452126-I1","80 Riverside Boulevard",111],
 [1008117,-578.66,-287.19,-1.1149,7.69,4.76,"M00997942-I1","180 Varick Street",1054],
 [1076166,609.66,-3549.98,-3.08841,7.06,2.6,"M01391969-I1","330 East 38th Street",114],
 [1028232,-1470.12,-5749.7,-3.07782,11.62,2.8,"M01379160-I1","30 West 67th Street",241],
 [1002341,195.47,350.72,2.9516,16.02,5.6,"M01499701-I1","276 Canal Street",9],
 [1032528,-1899.64,-7847.75,-3.07784,11.52,3.08,"M01458365-I1","134 West 93rd Street",68],
 [1056602,-2321.1,-8792.51,-3.07277,7.22,3.22,"M00825023-I1","248 West 105th Street",1405],
 [1051411,-996.16,-9448.58,-3.07835,8.7,2.8,"M01184526-I1","50 West 112th Street",664],
 [1057033,-2213.74,-9530.93,-3.08029,11.76,3.44,"M01432023-I1","508 West 114th Street",157],
 [1057209,-2521.99,-8730.11,-1.50463,7.22,3.08,"M01400794-I1","320 Riverside Drive",65],
 [1045154,348.86,-6599.42,-3.08509,17.25,2.94,"M00931319-I1","332 East 76th Street",1195],
 [1015131,-821.33,-2739.98,-3.0789,8.15,2.74,"M01411174-I1","146 West 29th Street",198],
 [1002802,-490.4,485.25,-2.69434,13.9,2.66,"M01459942-I1","11 Hubert Street",89],
 [1015049,-706.21,-2590.1,-3.07851,12.06,2.6,"M01399124-S1","114 West 27th Street",142],
 [1001245,166.12,1421.08,-1.58999,12.75,4.9,"M01176822-I1","222 Broadway",682],
 [1091745,-1016.47,-277.28,-2.69854,24,2.6,"M01034899-I1","80 Clarkson Street",971],
 [1030738,-2150.29,-6360.21,-3.07772,13.77,3.22,"M01302911-I1","240 West 75th Street",416],
 [1085725,-1605.05,-7866.38,-3.07823,9.46,3.36,"M01186590-I1","36 West 93rd Street",655],
 [1030847,-2185.64,-6438.7,-3.08041,15.09,3.22,"M01391643-I1","252 West 76th Street",230],
 [1017190,-348.17,-3386.67,-1.50706,20.42,3.92,"M00806074-I1","401 5th Avenue",1439],
 [1017191,-350.54,-3446.08,-1.50774,11.29,5.32,"M01443792-I1","411 5th Avenue",129],
 [1024926,-1378.87,-3739.43,-3.07511,7.22,4.34,"M00733235-I1","330 West 42nd Street",1656],
 [1056646,-2317.52,-8965.17,-3.0795,10.1,3.08,"M01437846-I1","272 West 107th Street",139],
 [1091866,-2069.64,-7438.02,-3.06691,7.22,2.94,"M01200286-I1","200 West 88th Street",548],
 [1017089,-180.08,-3163.27,-1.51261,7.22,4.2,"M00959755-I1","183 Madison Avenue",1133],
 [1036219,60.37,-4300.93,-1.50879,20.41,2.6,"M01038041-I1","511 Lexington Avenue",962],
 [1064255,-3093.47,-14560.22,-1.2877,13.79,4.76,"M00794680-I1","386 Fort Washington Avenue",1585],
 [1064292,-3126.72,-14586.77,1.85474,17.25,5.32,"M00298114-I1","395 Fort Washington Avenue",2525],
 [1036441,51.28,-4448.75,-1.50894,24,2.66,"M00605550-I1","541 Lexington Avenue",1879],
 [1030378,-2065.72,-6030.29,-3.07915,15,3.08,"M01410723-I1","228 West 71st Street",198],
 [1048335,-313.61,-7913.15,-1.5105,7.22,2.74,"M01483767-I1","1165 Park Avenue",41],
 [1036174,77.15,-4035.04,-1.51058,7.06,2.6,"M01390663-I1","441 Lexington Avenue",237],
 [1034814,-672.87,-4831.82,-3.07873,15.61,2.8,"M00910887-S2","60 West 55th Street",544],
 [1030522,-2079.57,-6203.03,-3.07887,11.52,3.36,"M00660063-I1","240 West 73rd Street",1802],
 [1001839,166.82,630.84,-1.57421,7.7,3.78,"M00977206-I1","354 Broadway",1059],
 [1044853,345.12,-6182.65,-3.07432,20.42,3.22,"M01409374-I1","300 East 71st Street",185],
 [1017815,153.34,-1786.89,-3.06906,9.38,4.2,"M01222910-I1","116 East 16th Street",587],
 [1063559,-2946.52,-14534.81,-1.22831,20.42,5.04,"M00900787-I1","4162 Broadway",1262],
 [1057807,-1334.7,-10398.98,-3.0748,16.02,2.74,"M01235611-I1","158 West 124th Street",562],
 [1022549,713.11,-3534.16,-1.50716,16.62,2.6,"M00837231-I1","660 1st Avenue",1389],
 [1086174,-702.08,1246.02,-1.13773,9.43,3.92,"M01367089-I1","20 River Terrace",151],
 [1085929,-705.97,1130.71,-3.10603,7.94,2.74,"M01388061-I1","212 Warren Street",247],
 [1040751,-461.47,-5218.11,-1.50789,11.62,5.74,"M01216517-I1","781 5th Avenue",586],
 [1031765,-1751.84,-6801.21,-3.07687,7.22,2.8,"M08026291-I1","102 West 80th Street",1507],
 [1000827,427.96,1903.43,-3.13071,24,4.06,"M01195013-I1","55 Wall Street",634],
 [1048915,-8.48,-7925.19,-1.50704,8.25,3.36,"M01421990-I1","1651 3rd Avenue",62],
 [1024909,-1230.41,-5021.23,-1.12121,7.22,5.6,"M00975439-I1","1790 Broadway",1102],
 [1077914,93.29,-1490.38,-1.17832,11.62,3.22,"M01457033-I1","832 Broadway",74],
 [1017597,-211.16,-3637.45,-1.50438,7.22,3.5,"M01485348-I1","275 Madison Avenue",37],
 [1017231,-205.11,-3547.54,-1.50827,24,3.36,"M08043372-I1","261 Madison Avenue",1489],
 [1006511,634.98,-1643.13,-3.07687,8.25,6.16,"M00827310-I1","310 East 14th Street",1404],
 [1002154,-183.45,553.93,-1.1301,15.24,5.04,"M01337494-I1","6 Varick Street",334],
 [1002017,-210.88,604.64,-2.69552,11.88,3.08,"M01321024-S3","139 Franklin Street",163],
 [1046856,-411.13,-7463.01,-3.07662,7.06,3.08,"M01417420-I1","50 East 87th Street",180],
 [1014417,-1139.12,-3203.73,-3.07774,21.46,2.6,"M00868021-I1","254 West 35th Street",1056],
 [1001126,589.51,1611.1,2.79416,15,2.74,"M01457134-I1","116 John Street",33],
 [1001971,-45.71,597.85,-3.1112,7.9,2.88,"M00719982-I1","101 Franklin Street",1707],
 [1054382,-218.55,-10229.34,-3.07906,7.22,3.92,"M00619903-I1","170 East 121st Street",1879],
 [1059061,-1757.58,-9845.52,-1.51208,10.5,4.2,"M01471542-I1","400 Manhattan Avenue",67],
 [1000436,-352.85,1880.91,-2.8614,13.43,3.78,"M01493554-S1","300 Albany Street",23],
 [1050770,828.67,-6964.63,-3.07852,16.02,3.22,"M01275691-I1","518 East 80th Street",482],
 [1057494,-1123.84,-10012,-3.08304,7.06,2.8,"M01320076-I1","100 West 119th Street",394],
 [1079839,513.78,-1240.48,-3.08221,18.23,3.22,"M01183481-I1","220 East 9th Street",661],
 [1025145,-1342.55,-4311.3,-3.07698,14.23,2.88,"M01204078-I1","304 West 49th Street",627],
 [1016110,-252.01,-1873.32,-1.50673,16.02,4.9,"M01081287-I1","101 5th Avenue",887],
 [1016139,-158.4,-1917.24,-3.07692,21.02,3.08,"M00532619-I1","18 East 18th Street",2027],
 [1014992,-798.57,-2426.92,-3.07837,7.22,2.88,"M01412069-I1","146 West 25th Street",166],
 [1015000,-875.56,-2477.8,-1.50783,12.75,5.6,"M01367986-I1","275 7th Avenue",277],
 [1035733,-226.57,-4780.29,-3.07876,15.46,3.08,"M01261741-I1","60 East 54th Street",494],
 [1063365,-2817.09,-13436.3,-1.29241,8.25,4.48,"M01368823-I1","86 Fort Washington Avenue",264],
 [1011689,-1198.49,-1433.38,-2.5836,16.8,4.06,"M00911997-I1","2 Gansevoort Street",1237],
 [1037546,406.47,-3852.07,-3.07926,24,5.04,"M00606441-I1","220 East 42nd Street",1894],
 [1082387,282.44,-8557.3,-3.07892,9.37,3.5,"M01180026-I1","326 East 100th Street",670],
 [1088912,-527.06,-9398.24,-3.06854,21.75,3.08,"M01208700-I1","64 East 111th Street",613],
 [1047654,-19.66,-7234.2,-3.07464,20.42,2.6,"M01470331-I1","160 East 84th Street",68],
 [1061861,-2338.4,-11846.2,-1.9186,7.32,5.32,"M00829951-I1","135 Hamilton Place",1402],
 [1008985,328.62,-1461.04,-3.06855,8.89,3.02,"M01140428-S2","130 East 12th Street",193],
 [1034228,-460.64,-4048.38,-3.07844,21.71,3.08,"M01476914-I1","2 West 45th Street",40],
 [1034264,-581.73,-4120.71,-3.07745,18.4,2.74,"M00302707-I1","38 West 46th Street",2501],
 [1014646,-748.17,-1805.15,-3.07803,11.49,2.74,"M00997019-I1","138 West 17th Street",1055],
 [1037568,235.12,-4054.53,-1.50448,8.25,3.64,"M01371145-I1","711 3rd Avenue",278],
 [1018326,228.76,-2964.02,-3.09088,24,2.6,"M00642359-I1","142 East 31st Street",1840],
 [1076267,-204.34,-4622.15,-3.0747,20.45,3.08,"M01297786-S3","38 East 52nd Street",313],
 [1016079,-244.01,-1756.28,-1.50212,7.12,5.32,"M01241459-I1","79 5th Avenue",545],
 [1014509,-1135.26,-3597.05,-3.0795,10.5,3.22,"M01458398-I1","250 West 40th Street",97],
 [1040935,-309.71,-5504.29,-3.06963,12.13,2.94,"M01447445-I1","26 East 63rd Street",111],
 [1083986,-1035.84,-11633.22,-3.07826,24,3.36,"M01254017-I1","50 West 139th Street",517],
 [1015398,-383.21,-1827.89,-3.0801,8.98,3.22,"M08019488-I1","20 West 17th Street",1522],
 [1016944,-248,-2854.84,-3.0781,20.96,2.8,"M01184156-I1","10 East 30th Street",667],
 [1046830,-507.93,-7364.92,-3.07976,8.25,4.34,"M01429955-I1","12 East 86th Street",131],
 [1088406,543.81,-6244.57,-1.52148,10.5,4.34,"M01467284-I1","1330 1st Avenue",80],
 [1012299,-1772.21,-2038.52,-3.07675,24,2.8,"M01355361-I1","510 West 21st Street",118],
 [1046412,783.54,-6788.26,-3.07609,7.21,3.08,"M01470171-I1","508 East 78th Street",65],
 [1063764,-2735.48,-15219.52,-3.07878,18.16,4.62,"M01440444-I1","560 West 185th Street",136],
 [1016896,-301.59,-2675.21,-1.51538,13.29,5.88,"M00706726-S1","245 5th Avenue",219],
 [1056913,-2316.14,-9284.92,-3.07482,9.37,3.22,"M01386349-I1","528 West 111th Street",247],
 [1016157,-261.11,-2032.94,-1.5048,9.5,5.6,"M01401046-I1","125 5th Avenue",220],
 [1026875,-1841.83,-4917.74,-3.08263,7.06,4.2,"M08015728-I1","458 West 57th Street",1536],
 [1080950,-1640.16,-4531.44,-3.07828,12.75,2.94,"M01341727-I1","416 West 52nd Street",342],
 [1015901,-429.66,-3327.68,-3.07329,8.86,2.6,"M01343223-I1","8 West 36th Street",334],
 [1042465,20.34,-5843.73,-3.0815,8.55,3.08,"M08046613-I1","136 East 67th Street",1479],
 [1036152,43.74,-3829.18,-3.07939,8.25,4.9,"M00384872-I1","122 East 42nd Street",2294],
 [1047662,-175.66,-7223.95,-3.08621,7.99,3.36,"M01209762-I1","124 East 84th Street",615],
 [1015587,-533.68,-2364.98,-3.07712,7.33,2.88,"M01398635-I1","40 West 24th Street",214],
 [1019906,395.5,-2817.32,-3.07954,7.23,2.6,"M00441468-I1","216 East 29th Street",2189],
 [1063370,-2837.56,-13508.98,-1.29308,7.06,4.62,"M01451473-I1","106 Fort Washington Avenue",83],
 [1015217,-915.63,-3111.37,-1.50714,11.62,4.76,"M01481910-I1","435 7th Avenue",12],
 [1052765,285.13,-9037.61,-3.0716,7.22,4.34,"M01255956-I1","340 East 106th Street",522],
 [1052774,205.49,-9032.02,-3.07508,8.23,5.04,"M01181002-I1","312 East 106th Street",643],
 [1038915,482.78,-4347.2,-3.07797,24,3.22,"M01094903-I1","310 East 48th Street",859],
 [1024832,-1259.83,-4715.07,-3.08072,11.85,2.6,"M01025561-I1","260 West 54th Street",999],
 [1024842,-1210.67,-4718.06,-3.08055,7.06,2.8,"M01287971-I1","250 West 54th Street",459],
 [1056466,-2301.66,-8394.06,-3.08361,21.75,2.6,"M01476744-I1","250 West 100th Street",51],
 [1015263,-906.73,-3454.3,-3.07993,24,2.6,"M01083334-I1","150 West 38th Street",877],
 [1081831,-2575.58,-12144.35,-1.50676,13.23,5.96,"M00378876-I1","3560 Broadway",2333],
 [1084803,-1433.09,-1119.04,-2.5774,7.32,2.74,"M01409087-I1","100 Jane Street",195],
 [1019664,387.26,-2332.44,-3.07678,11.62,4.62,"M01229542-I1","204 East 23rd Street",577],
 [1025013,-1336.98,-4072.64,-3.07722,10.71,3.5,"M01478056-I1","308 West 46th Street",59],
 [1083624,-1203.99,-3326.26,-1.50705,19.5,3.5,"M01291758-I1","520 8th Avenue",451],
 [1036461,40.75,-4614.3,-1.50751,13.04,2.6,"M01116239-I1","575 Lexington Avenue",816],
 [1037578,365.2,-4101.2,-3.07478,12.7,2.66,"M00900497-I1","228 East 45th Street",1242],
 [1077855,192.59,-1515.65,-1.0833,18.17,3.92,"M01445419-I1","127 4th Avenue",123],
 [1080745,-555.16,-3634.37,-3.07747,13.57,2.6,"M00524651-I1","40 West 40th Street",2040],
 [1056988,-2369.9,-9361.44,-3.07644,7.22,3.22,"M01393191-I1","542 West 112th Street",192],
 [1026893,-1715.47,-5017.13,-3.08024,24,2.66,"M00053444-I1","432 West 58th Street",3110],
 [1086230,-2081.35,-4583.24,-3.08528,7.22,2.6,"M01393483-I1","554 West 53rd Street",178],
 [1063252,-2843.91,-12968.33,-2.35141,9.37,3.92,"M01433036-I1","790 Riverside Drive",128],
 [1009107,53.76,-1361.98,-3.07778,11.91,3.36,"M01367351-I1","68 East 11th Street",257],
 [1030260,-1763.74,-6707.44,-3.08119,9.3,4.76,"M01280361-I1","118 West 79th Street",471],
 [1014572,-831.53,-1772.89,-1.50772,20.8,4.48,"M01496397-I1","101 7th Avenue",3],
 [1033310,-2092.95,-7595.89,-3.07576,7.22,3.5,"M01441871-I1","200 West 90th Street",96],
 [1014753,-682.8,-2107.2,-3.07823,17.25,2.8,"M01018049-I1","120 West 21st Street",1010],
 [1024820,-1219.47,-4558.08,-3.07899,24,2.74,"M01321739-I1","250 West 52nd Street",377],
 [1064502,-2550.29,-16928.55,-3.07938,7.89,2.8,"M01055929-I1","420 West 206th Street",935],
 [1015150,-781.67,-2820.94,-3.07822,7.82,2.88,"M01241341-I1","130 West 30th Street",530],
 [1038770,489.13,-4187.67,-3.07928,15.92,2.88,"M08041414-I1","310 East 46th Street",1482],
 [1083801,-1949.86,-4432.29,-3.07546,12.55,2.74,"M00963185-I1","518 West 51st Street",1116],
 [1023732,-819.63,-5073.62,-3.08099,7.52,2.6,"M01366970-I1","100 West 58th Street",290],
 [1087753,252.81,-5619.26,-3.07694,15,3.36,"M01416504-I1","222 East 64th Street",164],
 [1041195,-474.39,-5812.43,-3.07932,16.25,3.22,"M01470642-S1","2 East 67th Street",31],
 [1038579,318.17,-4974.01,-3.0765,18.17,2.74,"M01264770-I1","228 East 56th Street",495],
 [1009465,-414.72,-1256.42,-3.07863,16.02,3.22,"M01195636-S1","44 West 10th Street",191]
]
// END DOB
const white=0xffffff
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// Ordinary surveyed façades checked over the full candidate width. Ground
// projections leave >= 1.79 m between shop details and the inside sole edge.
// See qa/sheds.cjs --browser. Never opt bespoke landmarks or portals back in.
const reviewed=new Set([1026319,1024748,1087720,1017191,1024926,1091866,1063559,1024909,1014417,1059061,1063365,1061861,1034228,1034264,1014646,1016079,1083986,1015398,1016944,1012299,1016896,1080950,1024832,1015263,1019664,1077855,1086230,1063252,1023732])
function* atlas(T,rows){
 const gap=ceil(rows.length/10)*76-768
 const sheet=document.createElement('canvas'),W=sheet.width=1536,H=sheet.height=1024+gap
 const ctx=sheet.getContext('2d'),cells={},r=random(9278453)
 function cell(key,x,y,w,h,draw){
   if(typeof key==='string')y+=gap
   cells[key]=[(x+1.7)/W,1-(y+h-1.7)/H,(w-3.4)/W,(h-3.4)/H]
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y)
   draw(w,h);ctx.restore()
 }
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function text(s,x,y,w,h,c,weight='bold',align='left'){
   ctx.fillStyle=c;ctx.font=weight+' '+h+'px Arial';ctx.textAlign=align;ctx.fillText(s,x,y,w)
 }
 for(let i=0;i<rows.length;i++){
   const row=rows[i],adr=row[7].toUpperCase(),job=row[6],navy='#0e2c54'
   cell(row[0],152*(i%10),floor(i/10)*76,152,76,()=>{
     ctx.scale(152/192,76/96)
     const w=192,h=96
     fill(0,0,w,h,'#eaece7');fill(5,5,w-10,h-10,navy);fill(6,6,w-12,h-12,'#f7f7f2')
     text(adr,11,24,170,17,navy,'900')
     fill(10,29,172,1,navy)
     text('SIDEWALK SHED',11,42,99,9,'#1d242b')
     text('NYC BUILDINGS',124,42,56,8,navy,'900')
     text('JOB NO.  '+job,11,57,144,11,'#181b22')
     text('KEEP PEDESTRIAN PASSAGE CLEAR',11,69,159,8,'#252727')
     fill(9,73,174,13,navy);text('FOR MORE INFORMATION CALL 311',12,83,161,8,'#f4f8fa')
   })
   if(i%6===5)yield
 }
 for(let j=0;j<3;j++){
   yield
   cell('board'+j,j*335,773,330,155,(w,h)=>{
    fill(0,0,w,h,['#195949','#19513f','#d3d6d4'][j])
    for(let i=0;i<4400;i++){
      const x=r()*w,y=r()*h
      fill(x,y,r()*3,r()*21,r()<.53?'#d4e8ce08':'#07180e0b')
    }
    for(let i=0;i<89;i++){
      const x=r()*w,y=r()*h
      fill(x,y,.2+r()*1.42,2+r()*39,'#0818134a')
      if(i%6===0)fill(x+.55,y,.44+r(),1+r()*5,'#b5905575')
    }
    for(let i=0;i<390;i++){
      const x=(r()-.25)*w,y=r()<.5?r()*6:h-r()*8
      fill(x,y,r()*19,.5+r()*1.74,r()<.53?'#ceb88c2a':'#060c0999')
    }
    // Gravity streaks below the cap, old brush marks and peeled plywood edges.
    for(let i=0;i<76;i++){
      const x=r()*w,l=4+62*r()**3
      fill(x,0,.5+3*r(),l,'#1e1f1d16')
      fill(x-.5,2,.65,l*.94,'#f9f5d61b')
      const n=1+9*r(),y=h-r()*4
      fill(x,y,n,.4+1.6*r(),'#a67c4eac')
      fill(x,y-.45,n,.54,'#212221a8')
    }
    for(let x=9;x<w;x+=61)for(let y of [8,h-8]){
      fill(x,y,3,3,'#082819');fill(x+.3,y+.3,2,1.6,'#909886')
      fill(x+1,y+3,.78,11*r(),'#83360b63')
    }
    fill(0,h-3,w,3,'#091e18')
   })
 }
 yield
 cell('wood',1010,774,302,147,(w,h)=>{
    fill(0,0,w,h,'#907353')
    for(let i=0;i<18;i++){
      fill(0,8.3*i,w,7.7,['#8e7758','#b49870','#a18363','#b78e65','#a28767'][i%5])
      fill(0,8.3*i,w,1,'#3a2e24')
    }
    for(let i=0;i<880;i++)fill(r()*w,r()*h,r()*64,1,r()<.51?'#553b261e':'#dad4aa26')
 })
 cell('steel',1316,774,212,148,(w,h)=>{
    fill(0,0,w,h,'#cdcecb')
    for(let i=0;i<2000;i++)fill(r()*w,r()*h,1+6*r(),1+6*r(),r()<.55?'#26272012':'#ffffff37')
    for(let i=0;i<38;i++)fill(r()*w,r()*h,1+3*r(),1+16*r(),r()<.5?'#83462042':'#83877d28')
    const g=ctx.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#33363430');g.addColorStop(.45,'#ffffff2f');g.addColorStop(1,'#191c1e24')
    fill(0,0,w,h,g)
 })
 yield
 cell('danger',0,933,160,83,(w,h)=>{
    fill(0,0,w,h,'#e6e5df');fill(4,4,w-8,26,'#a82e1c')
    text('DANGER',80,25,141,23,'#fffaec','900','center')
    text('CONSTRUCTION',80,51,142,20,'#232320','900','center')
    text('AREA',80,73,81,22,'#232320','900','center')
 })
 cell('caution',168,933,151,83,(w,h)=>{
    fill(0,0,w,h,'#e7ad28')
    for(let i=-3;i<6;i++){
      ctx.fillStyle='#282928';ctx.beginPath();ctx.moveTo(i*44,0);ctx.lineTo(i*44+19,0)
      ctx.lineTo(i*44+86,h);ctx.lineTo(i*44+67,h);ctx.fill()
    }
 })
 cell('serial',330,933,126,80,(w,h)=>{
    fill(0,0,w,h,'#e0dec8');text('INSPECTED',10,25,110,20,'#162d31','900')
    for(let i=0;i<41;i++)fill(10+i*2.6,33,r()*1.9+.24,25,'#29302e')
    text('M A N H A T T A N',11,72,98,10,'#29302e')
 })
 cell('notice',464,933,125,81,(w,h)=>{
    fill(0,0,w,h,'#f2ede5');fill(2,3,w-4,18,'#225187');text('NOTICE',62,18,82,17,'#ffffff','900','center')
    text('HARD HAT',62,39,103,18,'#202a2d','900','center')
    text('REQUIRED',62,58,104,18,'#202a2d','900','center')
    text('BEYOND WORK ZONE',62,73,103,10,'#292b29','bold','center')
 })
 cell('ply',600,934,328,83,(w,h)=>{
    fill(0,0,w,h,'#797b70')
    for(let i=0;i<21;i++){
      const x=i*16
      fill(x,0,10,h,'#afb1a9');fill(x,0,2,h,'#d3d6c8');fill(x+9,0,4,h,'#51544d')
    }
    for(let i=0;i<390;i++)fill(r()*w,r()*h,r()*3,r()*8,'#66432729')
 })
 cell('flat',944,934,210,83,(w,h)=>fill(0,0,w,h,'#ffffff'))
 cell('glow',1180,934,311,83,(w,h)=>fill(0,0,w,h,'#fff8ea'))
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.69,metalness:.14,side:T.DoubleSide})
 // A constant per-face emission flag prevents off-centre MSAA samples
 // on narrow tubes from crossing into the lamp's atlas region.
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float shedLight; varying float vShedLight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvShedLight=shedLight;')
   shader.fragmentShader='varying float vShedLight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',[
     '#include <emissivemap_fragment>',
     'totalEmissiveRadiance+=vShedLight*vec3(2.45,2.53,2.61);'
   ].join('\n'))
 }
 // Small per-fixture pools of light and occlusion at the feet share a draw.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=88
 const g=canvas.getContext('2d'),gradient=g.createRadialGradient(44,44,0,44,44,44)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.48,'#ffffff84');gradient.addColorStop(1,'#ffffff00')
 g.fillStyle=gradient;g.fillRect(0,0,88,88)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,vertexColors:true})
 return {mat,cells,shade}
}

function build(k,row,atlas){
 const T=k.T,[id,X,Z,angle,L,D,,,age]=row,heights=k.height||(()=>0)
 const ry=cos(angle),rz=sin(angle),ground=heights(X,Z)
 const r=random(id),w=L/2,H=(reviewed.has(id)?3.94:D>4.4?3.77:3.48)+r()*.22,top=H+.29
 const deck=top+.09,rail=deck+1.06,column=D-.146
 const {cells,mat,shade}=atlas,colors=new Map()
 const P=[],C=[],UV=[],I=[],emission=[],A=[],B=[],U=[],F=[]
 const grade=(x,z)=>heights(X+x*ry+z*rz,Z-x*rz+z*ry)-ground
 const tint=col=>{
   if(!colors.has(col)){
     const c=new T.Color(col)
     colors.set(col,[round(c.r*255),round(c.g*255),round(c.b*255)])
   }
   return colors.get(col)
 }
 function face(a,b,c,d,col,tex='flat'){
   const n=P.length/3,[u,v,dw,dh]=cells[tex],q=tint(col)
   const e=tex==='glow'?1:0
   emission.push(e,e,e,e)
   P.push(...a,...b,...c,...d);C.push(...q,...q,...q,...q)
   UV.push(u,v,u+dw,v,u+dw,v+dh,u,v+dh)
   I.push(n,n+1,n+2,n,n+2,n+3)
 }
 function pool(x,z,w,d,light=false){
   const i=A.length/3
   for(let [s,t] of [[0,1],[1,1],[1,0],[0,0]]){
     const u=x+w*(s-.5),v=z+d*(t-.5)
     A.push(u,grade(u,v)+.009,v)
     if(light)B.push(206,226,245,22);else B.push(0,0,0,195)
     U.push(s,t)
   }
   F.push(i,i+1,i+2,i,i+2,i+3)
 }
 function plate(x,y,z,w,h,tex,col=white){
   const a=w*.5,b=h*.5
   face([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],col,tex)
 }
 function box(x,y,z,w,h,d,col,tex='flat'){
   const i=x-w*.5,j=x+w*.5,a=y-h*.5,b=y+h*.5,m=z-d*.5,n=z+d*.5
   face([i,a,n],[j,a,n],[j,b,n],[i,b,n],col,tex)
   face([j,a,m],[i,a,m],[i,b,m],[j,b,m],col,tex)
   face([j,a,n],[j,a,m],[j,b,m],[j,b,n],col,tex)
   face([i,a,m],[i,a,n],[i,b,n],[i,b,m],col,tex)
   face([i,b,n],[j,b,n],[j,b,m],[i,b,m],col,tex)
   face([i,a,m],[j,a,m],[j,a,n],[i,a,n],col,tex)
 }
 // Round scaffold tubes. Flat end caps are hidden within couplers or plates.
 function pipe(x,y,z,u,v,q,d,col,n=7){
   const dir=new T.Vector3(u-x,v-y,q-z).normalize()
   const A=new T.Vector3().crossVectors(dir,abs(dir.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const B=new T.Vector3().crossVectors(dir,A)
   let a,b
   for(let i=0;i<=n;i++){
     const t=i*2*PI/n,h=d*.5*cos(t),l=d*.5*sin(t)
     const dx=h*A.x+l*B.x,dy=h*A.y+l*B.y,dz=h*A.z+l*B.z
     const c=[x+dx,y+dy,z+dz],e=[u+dx,v+dy,q+dz]
     if(i)face(a,c,e,b,col,'steel')
     a=c;b=e
   }
 }
 // LL 47 permits gray and white in addition to traditional hunter green.
 const pale=age<320&&id%3!==0,grey=pale&&id%2===0
 const board=()=>pale?'board2':'board'+floor(r()*2)
 const steel=0xbfc6c6,oxide=0x756052,dark=0x585d5d,bolt=0xc0c0b3,green=pale?(grey?0x676d70:0xbfc3be):0x193e33
 const N=ceil((L-.5)/(D>4.75?2.72:3.37)),span=(L-.48)/N
 const post=i=>-w+.24+span*i
 const panelCount=ceil(L/2.438),W=L/panelCount
 // Weathered paint variation and streaked timber. Open steel decking
 // under the deck is crossed by paired channels and individual joists.
 box(0,top+.012,D/2,L,.067,D,0xd9d7c3,'ply')
 for(let i=0;i<panelCount;i++){
   const x=-w+(i+.5)*W
   box(x,top+.063,D/2,W-.008,.046,D,0xe5dfd4,'wood')
   const paint=grey?0x989c9c:age>600?0xdddcd3:0xf7f6f3
   box(x,deck+.524,D-.033,W-.005,1.052,.06,paint,board())
   box(x-W/2+.02,deck+.509,D-.084,.044,1.09,.047,green)
   if(!k.eco){
    // Thin joining batten, metal fasteners and a weather-stained sill.
    const seam=x-W/2+.017
    box(seam,deck+.522,D+.001,.032,1.038,.022,green)
    for(let y of [.096,.517,.931])box(seam,deck+y,D+.016,.019,.018,.01,0x92988b)
    box(x,deck+.037,D+.001,W-.005,.041,.013,age>600?0x594632:green)
    box(x,deck+.553,D-.091,.061,1.06,.07,0xb1a18f,'wood')
    pipe(x,deck+.833,D-.124,x,deck+.013,D-.765,.035,steel,5)
   }
 }
 for(const f of [-1,1]){
   const n=ceil(D/2.5)
   for(let i=0;i<n;i++)box(f*(w-.026),deck+.519,(i+.5)*D/n,.053,1.049,D/n-.013,grey?0x989c9c:0xf7f8ed,board())
   box(f*(w-.042),rail,D/2,.08,.061,D,green)
 }
 box(0,rail,D-.049,L,.055,.104,green)
 box(0,deck-.012,D-.066,L,.101,.117,green)
 const place=L>13?w-1.64:0
 box(place,deck+.523,D+.027,1.85,.935,.032,0xc8d0c8)
 plate(place,deck+.523,D+.046,1.829,.914,id)
 for(let x of [place-.87,place+.87])for(let y of [deck+.122,deck+.923])box(x,y,D+.053,.024,.023,.013,dark)
 const edge=(z,color)=>{
   box(0,H+.173,z,L,.196,.017,color,'steel')
   for(let y of [H+.066,H+.273])box(0,y,z,L,.022,.177,color,'steel')
 }
 edge(column,0x687376);edge(.19,dark)
 for(let i=0;i<=N;i++){
   const x=post(i),z=column,base=grade(x,z)
   const color=(i%4===1&&age>=620)?0xa98c72:steel
   // Jack screw, sole board, baseplate with four holes and clamps.
   box(x,base+.032,z,.41,.064,.36,0xccb394,'wood')
   box(x,base+.076,z,.228,.028,.22,dark,'steel')
   pipe(x,base+.084,z,x,base+.344,z,.051,dark)
   pipe(x,base+.296,z,x,H+.057,z,.081,color,9)
   for(let y of [base+.267,base+.297])pipe(x,y,z,x,y+.018,z,.114,bolt,6)
   if(!k.eco){
    for(let a of [-.081,.081])for(let b of [-.078,.078])box(x+a,base+.1,z+b,.023,.025,.022,bolt)
    for(let h=.099;h<.244;h+=.032)pipe(x,base+h,z,x,base+h+.013,z,.061,steel,6)
    pipe(x-.12,base+.276,z,x+.12,base+.276,z,.019,bolt,6)
   }
   for(let y of [.55,2.48,H-.25]){
     const rust=r()<.35?oxide:0x989b98
     pipe(x,y-.046,z,x,y+.046,z,.113,rust,8)
     box(x,y,z-.047,.141,.061,.077,rust,'steel')
     box(x+.053,y,z-.094,.028,.029,.028,bolt)
   }
   if(!k.eco){
    pipe(x,base+.724,z,x,base+.91,z,.087,0xe39d2b,9)
    pipe(x,base+.795,z,x,base+.831,z,.09,0x35372e,9)
    if(i%2===0)plate(x,1.37,z+.046,.069,.105,'serial')
    if(!i||i===N){
     // Banding at the leading edges can be seen from both directions.
     for(let h of [1.09,1.53]){
       pipe(x,base+h,z,x,base+h+.077,z,.088,0xf18735,9)
       pipe(x,base+h+.077,z,x,base+h+.112,z,.088,0xf0efe4,9)
     }
    }
   }
   // Wall-ledger bracket. Nothing protrudes at pedestrian height from
   // the shopfront. Entry doors and the entire inside path stay open.
   box(x,H-.023,.107,.242,.61,.095,dark,'steel')
   box(x,H+.01,D*.5,.029,.207,D-.063,dark,'steel')
   for(const y of [H+.116,H-.101])box(x,y,D*.5,.178,.018,D-.049,steel,'steel')
   box(x,H-.13,z,.21,.043,.218,dark)
   pipe(x,H-.75,z-.024,x,H-.104,z-.716,.059,color)
   if(i%2===0)pipe(x,H-.277,.15,x,H-.117,.737,.047,dark)
   pool(x,z,.778,.658)
   if(i===N)break
   const q=x+span
   pipe(x,H-.25,z-.053,q,H-.25,z-.053,.048,steel)
   if(i%3!==1){
     pipe(x,.55,z-.063,q,2.48,z-.063,.042,color)
     pipe(x,2.48,z+.055,q,.55,z+.055,.042,steel)
     pipe(x,.555,z-.012,q,.555,z-.012,.038,steel)
     box(x+span/2,1.516,z,.047,.045,.16,dark)
     if(i===0){
       box(x+span/2,1.513,z+.104,.579,.334,.037,0xbdbcae)
       plate(x+span/2,1.513,z+.126,.561,.317,'danger')
       face([x+span/2+.28,1.355,z+.083],[x+span/2-.28,1.355,z+.083],[x+span/2-.28,1.67,z+.083],[x+span/2+.28,1.67,z+.083],white,'notice')
     }
   }
   const lightX=x+span*.5,lightZ=D*.548
   // Ribbed underside, electrical conduit, pendants and luminous strips.
   if(!k.eco)for(let j=1;j<4;j++){
     box(x+span*j/4,H+.195,D/2,.082,.143,D-.15,0xbeb5a1,'wood')
   }
   for(let f of [-1,1])pipe(lightX+f*.515,H-.029,lightZ,lightX+f*.515,H+.29,lightZ,.022,steel,5)
   box(lightX,H-.052,lightZ,1.343,.082,.19,0x898f8f,'steel')
   box(lightX,H-.113,lightZ,1.228,.049,.132,white,'glow')
   pool(lightX,lightZ,span*1.18,min(D*.92,2.6),true)
 }
 pipe(-w,H-.038,D*.55,w,H-.038,D*.55,.014,dark,5)
 for(let f of [-1,1]){
   const x=f*(w-.29)
   box(x,H-.206,column+.08,.41,.161,.034,0x2b3030)
   plate(x,H-.206,column+.102,.398,.146,'caution')
 }
 function mesh(pts,colors,uv,indices,material,alpha){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(colors,alpha?4:3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(!alpha)g.setAttribute('shedLight',new T.Uint8BufferAttribute(emission,1))
   g.setIndex(indices);if(!alpha)g.computeVertexNormals()
   g.computeBoundingSphere()
   const obj=new T.Mesh(g,material)
   obj.receiveShadow=!alpha;obj.castShadow=!alpha&&!k.eco
   obj.matrixAutoUpdate=false
   return obj
 }
 const object=mesh(P,C,UV,I,mat,false)
 object.position.set(X,ground,Z);object.rotation.y=angle;object.updateMatrix()
 object.name='Sidewalk shed · '+row[7]
 object.userData.shed=id
 if(!k.eco)object.add(mesh(A,B,U,F,shade,true))
 return object
}
window.CitySheds=function(k,marks){
 const selected=new Map(),candidates=[]
 const bespoke=marks?.places.filter(o=>!o.p.survey)||[]
 for(const row of sites){
   const [bin,x,z,angle,L,D]=row
   if(marks?.skip.has(String(bin))&&(!reviewed.has(bin)||!marks.places.some(o=>o.p.survey&&o.b.members[bin])))continue
   if(k.originalPortals?.byBin(String(bin)))continue
   const a=cos(angle),b=sin(angle)
   // Avoid hand-built street scenes when loading a later landmark manifest.
   const cx=x+b*D/2,cz=z+a*D/2,rx=(abs(a)*L+abs(b)*D)/2+2,rz=(abs(b)*L+abs(a)*D)/2+2
   if(bespoke.some(o=>o.cover.some(({box:q})=>cx>q[0]-rx&&cx<q[2]+rx&&cz>q[1]-rz&&cz<q[3]+rz)))continue
   if(k.shared?.vendorAt?.(cx,cz,hypot(L,D)*.5+1))continue
   selected.set(bin,row);candidates.push({x,z,a,b,w:L*.5,d:D})
 }
 if(k.shared)k.shared.shedAt=(x,z,r)=>candidates.some(q=>{
   const u=x-q.x,v=z-q.z
   if(abs(u)>20||abs(v)>20)return false
   const depth=u*q.b+v*q.a
   return depth>=-r&&depth<=q.d+r&&abs(u*q.a-v*q.b)<=q.w+r
 })
 // Begin the shared sheet while loading the city. Each step preserves
 // the original paint order and random stream. Landing on a permit before
 // the last step finishes simply drains the very same drawing sequence.
 let sheet,job
 function prepare(budget=Infinity){
   if(sheet||!selected.size)return sheet
   const start=performance.now()
   job??=atlas(k.T,[...selected.values()])
   do{
     const result=job.next()
     if(!result.done)continue
     sheet=result.value;job=null
     if(k.shared)k.shared.shedPage=sheet.mat.map
     return sheet
   }while(performance.now()-start<budget)
 }
 if(selected.size&&k.renderer&&typeof document!=='undefined'&&typeof setTimeout==='function'){
   const paint=()=>{if(!prepare(2.2))setTimeout(paint,0)}
   setTimeout(paint,0)
 }
 function tile(c,branch){
   if(!c.data.b)return
   for(const b of c.data.b){
     const row=selected.get(b[0])
     if(!row)continue
     const [,x,z,a,L,D]=row,C=cos(a),S=sin(a)
     function overlap([u,v,,,w=0,d=0],solid=false){
       const r=solid?hypot(w,d):0
       const f=(u-x)*S+(v-z)*C
       return abs((u-x)*C-(v-z)*S)<L/2+r+1.5&&f>-1-r&&f<D+1.7+r
     }
     let stop=false
     for(const s of k.busStops?.active?.values()||[]){
       if(s.blocks.some(q=>overlap(q,true))||s.poles?.some(([u,v])=>overlap([u*.01,v*.01]))||s.stops?.some(q=>overlap(q))){stop=true;break}
     }
     if(!stop)branch.add(build(k,row,sheet||prepare()))
   }
 }
 return {tile}
}
if(typeof module==='object'&&module.exports)module.exports={sites,build}
})()

