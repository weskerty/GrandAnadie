'use strict'
// Second Avenue to the Tompkins Square Park gates. Dimensions in centimetres,
// running east from the centre of the existing St Marks Place district.
;(()=>{
const L=window.Landmarks||={},cache=new WeakMap()
const {sin,cos,PI,min,max,atan2,hypot,round,floor}=Math,H=PI/2
const names=['marksMiddle','marksEast','avenueA'],offset=[222,436,550],ll=[[-73.98649323331344,40.72809781105544],[-73.98427885084348,40.727163265010766],[-73.98309925180256,40.726665405316325]]
const signage={
 37:["CAFÉ MAUD",0x305048],
 38:["SPACE AVAILABLE",0x273338],
 58:["VEGAN GRILL",0x456240],
 65:["JIANG’S KITCHEN",0x9f412c],
 75:["HOLIDAY COCKTAIL LOUNGE",0x904448],
 77:["LA PALAPA",0xb86734],
 79:["TAQUERIA ST. MARKS",0x33504a],
 80:["Theatre  80 ST. MARKS",0x211f23],
 81:["little kirin",0xc08656],
 82:["BROOKLYN DUMPLING SHOP",0x353333],
 83:["STROMBOLI PIZZA",0xa7352b],
 85:["Goodnight Sonny",0x303c38],
 90:["THE WILD SON",0x384f46],
 94:["UNDER ST. MARKS",0x23242a],
 96:["XE MÁY",0x9c4d40],
 97:["CECILIA",0x896143],
 98:["PHYSICAL GRAFFITEA",0x224539],
 100:["DUMPLING MAN",0x9b4530],
 101:["CAFÉ MOGADOR",0x38594e],
 102:["CAKES BY KLEIN",0x985e50],
 109:["MOKYO",0x222629],
 110:["ALISON",0x577686],
 115:["AUGURS WELL",0x282c29],
 116:["CRAFT + CARRY",0x292d30],
 118:["ROMEO’S",0x873444],
 119:["HANOI HOUSE",0x324746],
 121:["TEN DEGREES",0x714333],
 122:["B U A",0x312d26],
 125:["STARBUCKS",0x245343],
 126:["LYLA",0x574542],
 130:["CRISPIANO",0x79352c],
 131:["NO FORK",0x45493e],
 132:["EMPELLÓN AL PASTOR",0x42625a],
 211:["YUCA BAR",0xac5735],
 213:["RAY’S CANDY STORE",0x078d8e],
 215:["MAYA TAQUERIA",0x9b4432],
 217:["St. Dymphna’s",0x253731],
 219:["SUPERIORITY BURGER",0x57392f],
 223:["AVENUE A  DELI & GRILL",0xaf4331],
 235:["LUCY’S",0x963134],
 237:["Rosella",0x313838],
 239:["BEAUTY & NAILS",0x784548],
 241:["DOC HOLLIDAY’S",0x342922],
 900:["COCKTAIL LOUNGE",0x904448],
 901:["OPEN",0x2d3a30],
 902:["PIZZA  •  BY THE SLICE",0xa4342a],
 903:["ATM",0xfcf5e5],
 904:["EGG CREAMS",0x008f8a],
 905:["HOT DOGS",0x008f8a],
 906:["FRIES  &  SHAKES",0x008f8a],
 907:["TICKETS",0x2b2c2e],
 908:["TOMPKINS",0x372e26],
 909:["SQUARE",0x372e26],
 910:["PARK",0x372e26],
 911:["NEW YORK CITY PARKS",0x372e26],
 912:["Est. 1974     •     113 AVE A",0x008f8a],
 913:["THEATRE   80",0x2b2c2e],
 914:["MUSIC   /   LIVE   /   NYC",0x5c262d],
 915:["ESPRESSO",0x3e352b],
 916:["ATM  •  COLD DRINKS",0xbf3928],
 917:["NO PARKING",0x872822],
 918:["COCKTAILS",0x2d3637],
 919:["RESTAURANT",0x782921],
 920:["EL CAMINO",0x702924]
}
const rows=[
[
 [1006360,37,19.42,6,[12341,-1218,14118,-1218,14118,-2294,13619,-2294,13619,-1970,13416,-1871,13018,-1871,12794,-1970,12794,-2294,12341,-2294]],
 [1006402,39,15.65,4,[14351,-1056,14631,-1056,14631,-1218,15243,-1218,15244,-2294,14352,-2294]],
 [1006401,41,16.06,4,[15243,-1218,16100,-1218,16100,-2294,15244,-2294]],
 [1079105,43,22,6,[16100,-1218,16839,-1218,16839,-2155,16653,-2155,16654,-2959,16839,-2959,16840,-3418,16251,-3418,16251,-2294,16100,-2294]],
 [1006400,45,17.63,4,[16839,-1218,17629,-1218,17630,-2566,17426,-2566,17426,-3013,17481,-3080,17482,-3587,16840,-3587]],
 [1006399,47,17.6,5,[17629,-1218,18365,-1218,18366,-3181,17630,-3182]],
 [1006398,49,17.61,4,[18365,-1218,19151,-1218,19152,-3238,18366,-3238]],
 [1006397,51,19.22,5,[19151,-1218,19881,-1217,19881,-1984,19735,-1984,19735,-2161,19881,-2161,19882,-3038,19780,-3118,19780,-3341,19882,-3401,19882,-3644,19271,-3644,19271,-3118,19152,-3039,19152,-2161,19314,-2161,19314,-1984,19151,-1984]],
 [1006396,53,18.18,4,[19881,-1217,20636,-1217,20637,-3076,19882,-3076]],
 [1006395,55,21.66,6,[20636,-1217,21424,-1217,21425,-2818,21293,-2916,21293,-3303,21425,-3303,21425,-3537,20672,-3537,20672,-3363,20744,-3363,20780,-2916,20637,-2818]],
 [1006394,57,17.07,4,[21424,-1217,22184,-1217,22185,-3823,21425,-3823]],
 [1006393,59,17.81,4,[22184,-1217,22959,-1217,22960,-3089,22185,-3089]],
 [1006392,61,17.38,4,[22959,-1217,23721,-1217,23721,-2568,23482,-2568,23483,-3447,22960,-3447]],
 [1006391,63,18.54,5,[23721,-1217,24508,-1217,24509,-3105,23722,-3105]],
 [1006390,65,17.77,5,[24508,-1217,25230,-1217,25231,-3797,24510,-3797]],
 [1006389,67,16.3,5,[25230,-1217,26036,-1217,26037,-3275,25231,-3275]],
 [1006388,69,21.83,5,[26036,-1217,26756,-1216,26757,-3723,26037,-3723]],
 [1006387,71,14.93,4,[26756,-1216,27535,-1216,27536,-2708,26757,-2708]],
 [1006386,73,12.87,4,[27535,-1216,28300,-1216,28301,-3063,27536,-3063]],
 [1006385,75,16.75,4,[28300,-1216,29064,-1216,29064,-2892,28301,-2892]],
 [1006384,77,16.37,4,[29064,-1216,29847,-1216,29848,-3451,29065,-3451]],
 [1006383,79,19.1,6,[29847,-1216,30588,-1216,30589,-2631,30122,-2631,30122,-2946,29848,-2946]],
 [1077696,81,15.9,5,[30588,-1216,31360,-1216,31361,-2631,30589,-2631]],
 [1077695,83,15.52,5,[31360,-1216,32126,-1216,32127,-2631,31361,-2631]],
 [1006313,38,9.7,2,[14333,839,12282,849,12287,1930,14338,1921]],
 [1006314,40.5,16.95,5,[14908,1051,14334,1054,14338,1750,14545,1749,14545,1920,14911,1918]],
 [1006315,42,16.76,4,[15484,1049,14908,1051,14911,1918,15488,1915]],
 [1006316,42.5,16.23,4,[16081,1046,15484,1049,15488,1915,16085,1912]],
 [1006317,44,16.15,5,[16851,1076,16081,1080,16089,2918,16859,2914]],
 [1006318,46,17.76,5,[17578,1073,16851,1076,16859,2914,17309,2912,17312,3532,17589,3531]],
 [1006319,48,17.62,4,[18359,1069,17578,1073,17586,2935,18367,2931]],
 [1006320,50,17.69,4,[19135,1066,18359,1069,18367,2826,19143,2823]],
 [1006321,52,17.87,5,[19901,1088,19135,1091,19145,3359,19911,3356]],
 [1087709,56,23.47,8,[21442,1080,19901,1088,19912,3615,20976,3610,20976,3772,21384,3770,21380,2853,21450,2852]],
 [1006324,58,23.4,6,[22164,1077,21442,1080,21444,1595,21551,1679,21553,1983,21446,2065,21448,2370,21554,2369,21556,2914,21450,2915,21453,3509,22086,3506,22081,2370,22170,2298,22169,2110,22065,2030,22063,1676,22167,1591]],
 [1006325,60,18.01,4,[22932,1073,22164,1077,22174,3267,22941,3264]],
 [1006326,62,16.54,3,[23690,1070,22932,1073,22943,3622,23701,3618]],
 [1006327,64,22.07,6,[24465,1066,23690,1070,23693,1715,23817,1786,23818,2076,23889,2137,23891,2583,23821,2583,23822,2893,23698,3024,23701,3618,24477,3615,24474,3020,24375,2890,24374,2577,24274,2577,24273,2432,24373,2431,24370,1784,24468,1712]],
 [1006328,66,18.96,5,[25221,1062,24465,1066,24472,2660,24581,2747,24582,2970,24474,2970,24476,3496,25232,3492,25229,2967,25133,2967,25132,2745,25228,2657]],
 [1006329,68,17.84,4,[25993,1059,25221,1062,25229,2794,25620,2792,25622,3384,26003,3382]],
 [1006330,70,17.36,5,[26764,1055,25993,1059,26001,3021,26601,3018,26599,2578,26541,2501,26541,2457,26770,2456,26767,1942,26668,1943,26667,1613,26766,1613]],
 [1006331,74,20.26,5,[28289,1048,26764,1055,26772,3091,28298,3084]],
 [1006332,76,17.96,5,[29043,1061,28289,1064,28296,2642,28422,2746,28423,2947,28297,2948,28300,3503,29054,3500,29052,2944,28929,2945,28928,2744,29050,2638]],
 [1079758,78,15.53,4,[29811,1041,29043,1044,29055,3794,29823,3790]],
 [1079759,80,16.16,4,[30563,1037,29811,1041,29818,2694,30570,2690]],
 [1006333,82,4.08,1,[32118,832,30562,840,30565,1610,32122,1603]]
],
[
 [1005893,85,17.07,5,[35063,-942,35741,-942,35741,-3262,35062,-3261]],
 [1005892,87,16.18,4,[35741,-1200,37584,-1201,37583,-2522,36074,-2522,36074,-3262,35741,-3262]],
 [1005891,93,17.95,4,[37584,-1263,38399,-1263,38399,-3121,38046,-3120,38046,-4284,37583,-4283]],
 [1082476,95,18.25,5,[38399,-1263,39252,-1264,39252,-2900,38399,-2900]],
 [1077649,97,18.09,5,[39252,-1264,40110,-1264,40110,-2901,39252,-2900]],
 [1077650,99,18.2,5,[40110,-1023,40843,-1024,40843,-3268,40110,-3267]],
 [1084569,99.5,18.48,5,[40843,-1024,41257,-1024,41256,-3268,40843,-3268]],
 [1005890,101,18.65,5,[41257,-1024,42376,-1025,42376,-1472,42281,-1472,42281,-1991,42376,-2074,42375,-2393,42229,-2393,42229,-2770,42304,-2770,42303,-3080,42375,-3163,42375,-3912,41256,-3911,41256,-2632,41464,-2632,41464,-2403,41256,-2402]],
 [1005889,103,18.62,5,[42376,-1025,43543,-1025,43543,-2884,42375,-2884]],
 [1005888,107,18.37,5,[43543,-1025,45832,-1026,45832,-2886,43543,-2884]],
 [1005887,109,22.61,6,[45832,-1026,46594,-1027,46594,-1644,46499,-1755,46499,-2262,46455,-2262,46455,-2593,46499,-2593,46499,-2858,46594,-2952,46594,-3551,45831,-3551,45832,-3031,45938,-2924,45938,-2595,45997,-2528,45997,-2346,45938,-2346,45939,-1755,45832,-1644]],
 [1005886,111,16.57,5,[46594,-1027,47353,-1027,47352,-2663,46594,-2663]],
 [1005885,113,16.41,5,[47353,-1027,48099,-1028,48099,-2664,47352,-2663]],
 [1005884,115,19.98,6,[48099,-1028,49242,-1028,49242,-1785,49108,-1785,49025,-1701,48933,-1785,48933,-1966,49043,-1966,49043,-3474,48319,-3474,48319,-2676,48343,-2676,48343,-1956,48436,-1956,48436,-1785,48347,-1701,48270,-1785,48099,-1785]],
 [1005883,119,20.28,6,[49242,-1028,50398,-1029,50398,-1786,50233,-1786,50144,-1702,50057,-1786,50057,-1966,50176,-1966,50175,-3475,49456,-3474,49456,-1966,49565,-1966,49565,-1785,49488,-1702,49415,-1785,49242,-1785]],
 [1005882,121,20.27,6,[50398,-1029,52154,-1030,52153,-3063,50398,-3062,50398,-2501,50790,-2501,50790,-1993,50850,-1993,50850,-1764,50721,-1733,50398,-1733]],
 [1005820,90,15.19,5,[36665,794,35117,796,35118,1457,36666,1455]],
 [1005821,92,15.27,5,[37421,793,36665,794,36665,912,36795,912,36796,2297,37422,2296]],
 [1005822,94,15.4,5,[38190,792,37421,793,37422,2296,38191,2295]],
 [1005823,96,18,5,[38984,837,38190,838,38190,1539,38280,1622,38280,2123,38410,2123,38410,2394,38280,2394,38281,2690,38203,2750,38203,3448,38986,3447,38985,2749,38871,2690,38870,2394,38759,2394,38759,2123,38870,2123,38870,1621,38984,1538]],
 [1005824,98,18.03,5,[39753,836,38984,837,38984,1538,39091,1621,39092,2122,39194,2122,39194,2393,39092,2393,39092,2689,38985,2749,38986,3447,39755,3446,39754,2748,39617,2689,39617,2393,39517,2393,39516,2122,39616,2122,39616,1620,39753,1537]],
 [1005825,100,18.03,5,[40550,835,39753,836,39755,3229,40552,3228]],
 [1005826,102,14.4,5,[41372,834,40550,835,40552,2589,41373,2588]],
 [1005827,104,13.56,3,[42937,832,41372,834,41374,3637,41667,3637,41667,3836,42409,3835,42408,2183,42939,2182]],
 [1005828,110,20.54,6,[44870,829,43739,831,43739,1536,43895,1536,43988,1612,43988,1759,43919,1759,43921,3656,44151,3655,44873,3314,44872,2543,44607,2544,44489,2442,44488,1855,44607,1758,44871,1758]],
 [1005829,114,19.33,5,[45483,829,44870,829,44872,2543,45485,2543]],
 [1005830,116,15.16,4,[46067,828,45483,829,45485,2543,46068,2542]],
 [1005831,118,14.53,5,[46844,827,46067,828,46069,2816,46631,2816,46630,1934,46845,1934]],
 [1005832,120,22.64,7,[47647,826,46844,827,46847,3467,47595,3467,47595,3276,47649,3276]],
 [1005833,122,19.99,6,[48817,824,47647,826,47647,1459,47852,1459,47926,1593,47852,1677,47854,3390,48617,3389,48616,1676,48517,1593,48615,1462,48817,1461]],
 [1005834,126,20.1,6,[49993,823,48817,824,48817,1461,49021,1461,49120,1592,49037,1675,49039,3389,49797,3388,49796,1674,49688,1591,49779,1460,49993,1460]],
 [1005835,128,14.75,5,[50808,822,49993,823,49994,2520,50810,2519]],
 [1005836,130,15.57,5,[51720,821,50808,822,50810,2519,51721,2518]]
],
[
 [1089857,245,17.07,6,[53834,-8496,53837,-9318,52988,-9317,52999,-8521]],
 [1077639,241,15.4,5,[53837,-5914,53836,-6754,52344,-6753,52338,-6557,52172,-6557,52172,-6087,52338,-6087,52338,-5913]],
 [1082477,235,16.96,5,[53837,-3474,53837,-5914,52338,-5913,52338,-5143,52142,-5143,52142,-3473,52833,-3473,52833,-3645,53098,-3645,53098,-3473]],
 [1005881,131,19.99,6,[53838,-1031,53837,-3214,52346,-3213,52346,-3063,52153,-3063,52154,-1030]],
 [1005840,219,12.44,4,[53837,3795,53836,3048,50884,3052,50885,3799]],
 [1005841,217,12.57,4,[53838,4532,53837,3795,50901,3799,50902,4536]],
 [1005838,223,12.75,4,[53836,2302,53835,1580,52296,1582,52296,2304]],
 [1005837,132,19.42,6,[53835,1580,53834,769,51935,772,51936,1582]],
 [1005839,221,12.64,4,[53836,3048,53836,2302,52296,2304,52297,3050]],
 [1005842,215,12.29,4,[53838,5286,53838,4532,52298,4534,52299,5288]],
 [1005843,213,15.35,5,[53839,6041,53838,5286,52299,5288,52300,6043]],
 [1077644,211,15.03,5,[53840,6796,53839,6041,52300,6043,52300,6798]]
]
]
const ash=0x42443f,iron=0x292a28,coal=0x1c1f1f,limestone=0xc9b396,pale=0xdfd7bf,gold=0xbe9666,navy=0x203745,olive=0x26433d
const palette=[0x955039,0xaf5a3a,0xbc7f5d,0xcd9d76,0xbd714d,0xa44f3b,0x924433,0xaf855f,0x9d604b]
const trims=[0x684134,0x3b3934,0x64382d,0x375049,0x474542,0x634d3c]
const delta=.06274657313916199
const world=(x,z)=>[510+x*cos(delta)+z*sin(delta),-1173-x*sin(delta)+z*cos(delta)]
const street=(b,u,v)=>[b.x+u*cos(b.a)+v*sin(b.a),b.z-u*sin(b.a)+v*cos(b.a)]
const routes=[
 [[[-98,-6.08],[1,-6.33],[98,-6.41]],[[-98,6.45],[8,6.35],[98,6.2]]],
 [[[-85,-6.13],[-5,-6.34],[100,-6.31]],[[-85,6.28],[-12,6.22],[99,6.14]]],
 [[[-9.61,-67],[-9.61,-11]],[[-9.61,9],[-9.61,66]],[[11.34,-68],[11.46,0],[11.49,65]]]
]
// Fill flagstone gaps only from building line to mapped sidewalk.
const flags=[
 [[123.38,-12.23,321.26,-6.65],[122.83,6.95,321.21,10.96],[120.82,-23,123.38,-9],[120.82,7.91,122.83,19.21],[321.26,-26.31,323.2,-10],[321.21,8.1,323.2,16.03]],
 [[350.64,-12.92,522,-6.79],[351.18,6.95,517.31,8.19],[348.8,-32.62,350.64,-9],[348.8,7.75,351.18,14.54]],
 [[522,-10.47,540.28,-6.79],[517.31,6.95,540.28,8.19],[538.12,-68,540.28,-10.47],[538.12,8.19,540.28,67.96],[562.57,-68,563.54,67]]
]
function face(Q,e,returnNum){
 let [x,z]=Q.p[e],[u,v]=Q.p[(e+1)%Q.p.length]
 return {...Q,x,z,a:atan2(z-v,u-x),w:hypot(u-x,v-z),edge:e,angle:e!==0,num:returnNum||Q.num}
}
// Each door is measured along its actual side of the tenement. A BIN can
// have two prominent signs or an Avenue address accessed from the return.
// Face number, centre from start, glazed width, depth, apron, trade, house,
// sign key, sign index, name and interior finish.
const tenants={
 1077695:[1,9.507,5.98,6.8,1.32,17,135,920,2985,'El Camino','dining'],
 1006333:[1,3.85,7.31,9.8,1.44,10,131,82,3012,'Brooklyn Dumpling Shop','noodle'],
 1005893:[1,10.855,6.88,6.2,0,42,134,85,2988,'Goodnight Sonny','bar'],
 // 90 faces St Marks Place. Doorbank slot zero, 4.973 m along the main
 // elevation. Leave the independent First Avenue return intact.
 1005820:[0,4.973,6.646,6.2,0,17,90,90,3006,'The Wild Son','dining'],
 1005822:[0,4.583,5.85,9.8,.13,17,94,94,3014,'Under St. Marks · Horse Trade','theatre'],
 1005823:[0,1.48,2.47,6.8,.69,0,96,96,2982,'Xe Máy','deli'],
 1005825:[0,3.248,6.14,8.7,.63,10,100,100,2981,'Dumpling Man','noodle'],
 1005828:[0,6.388,9.48,6.8,.25,31,110,110,3008,'Alison','dining'],
 1005833:[0,5.118,9.86,6.2,.38,42,122,122,3019,'Bua','bar'],
 1005834:[0,6.619,9.93,6.2,.50,31,126,126,3024,'Lyla','dining'],
 1005836:[0,5.296,7.27,9.8,.63,5,130,130,3041,'Crispiano','pizza'],
 1077639:[0,3.466,6.57,9.8,.57,42,141,241,3018,'Doc Holliday’s','bar'],
 1082477:[0,4.067,7.28,9.8,.57,42,135,235,3025,'Lucy’s','bar'],
 1005881:[0,10.178,6.42,9.8,.57,17,131,131,3030,'No Fork','dining']
}
// These keys distinguish the Avenue A fronts from St Marks addresses with
// the same house numbers. Match only a surveyed, centered single-tenant
// PRT1 record. The projecting signs, hatch and exterior art stay site-specific.
const parkFront={
 1077644:[211,'Yuca Bar & Restaurant','bar'],
 1005843:[213,'Ray’s Candy Store','juice'],
 1005842:[215,'Maya Taqueria','dining'],
 1005841:[217,'St. Dymphna’s','bar'],
 1005840:[219,'Superiority Burger','dining'],
 1005838:[223,'Avenue A Deli & Grill','deli']
}
function firstStory(f){
 return f.twin?4.22:f.n===1?3.68:min(4.202,max(f.sill+2.923,f.h/f.n+.073))
}
function shopPlan(b){
 const [side,u,w,depth,gap,j,num,art,sign,title,kind]=tenants[b.bin]
 const f=b.elevations[side],[X,Z]=street(f,u,0),[x,z]=world(X,Z),ry=f.a+delta
 const label=title.toUpperCase().replace(/’/g,"'")
 const p=f.room={id:String(b.bin),seed:b.bin%65536,landmark:true,label,name:label,title,sign,j,num,art,kind,
    street:side?'First Avenue':b.num>200||b.num===131?'Avenue A':'St Marks Place',
    u,w,depth,gap,x,z,ry,c:cos(ry),s:sin(ry),X,Z,angle:f.a,C:cos(f.a),S:sin(f.a)}
 if(num===96){
   p.manual=true;p.staff=[{x:.2,z:-depth+.58}]
   p.walls=[[-w/2,-depth,w/2,-depth+1.93],[-w/2,-4.7,-.63,-.92],[.828,-4.21,w/2,-3.22]]
 }else if(num===94){
   p.manual=true;p.staff=[{x:-2.193,z:-1.978,ry:1.442},{x:.967,z:-4.451,ry:PI,role:'seat',seat:.646}]
   p.walls=[[-w/2,-depth,w/2,-7.27],[-w/2,-2.89,-1.489,-1],[-w/2,-6.763,-.728,-3.33],[.728,-6.763,w/2,-3.33]]
 }
 return p
}
function register(j){
 const walls=[],buildings=[],base=offset[j],ignoreBins=[],rooms=[]
 function include(b,f,room){
   b.room=f.room=room
   rooms.push(room);ignoreBins.push(String(b.bin))
   // Replace the closed lot by its same outline indented around the
   // interior shell. The furniture is tested separately below.
   const cut=b.p.slice(),index=cut.findIndex(([x,z])=>x===f.x&&z===f.z)
   const L=room.u-room.w*.5,R=room.u+room.w*.5,D=room.depth
   cut.splice(index+1,0,street(f,L,0),street(f,L,-D),street(f,R,-D),street(f,R,0))
   walls.push(cut.map(([x,z])=>[x-base,z]))
 }
 const obstacle=(b,x,z,w,d)=>{
   let p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>street(b,x+a*w/2,z+c*d/2))
   walls.push(p.map(([x,z])=>[x-base,z]))
 }
 for(let [bin,num,h,n,P] of rows[j]){
   let p=[];for(let i=0;i<P.length;i+=2)p.push([P[i]/100,P[i+1]/100])
   const twin=num===96||num===98,stucco=[39,40.5,42.5,45,51,73,85,99.5,121,126,131,132].includes(num)
   let red=palette[(bin*13+3)%palette.length],c=twin?0xb48662:stucco?0xcba983:num===80||num===78?0xa6543e:num===102?0x985440:red
   if([115,119,122,126].includes(num))c=0xb6674b
   if(num===38)c=0xb49a84
   const t=twin?0x245446:[122,126,115,119].includes(num)?0x38483c:trims[bin%6]
   const b={bin,num,h,n,p,c,t,twin},main=face(b,0)
   b.elevations=[main]
   if(num===39)b.elevations.push(face(b,2))
   const corners={37:-1,38:1,83:1,82:-1,85:-1,90:1,131:-1,132:1,211:-1,241:1}
   if(corners[num])b.elevations.push(face(b,corners[num]===1?1:p.length-1,num===131?125:num))
   for(let f of b.elevations){
      let address=f.num
      f.sill=twin?1.16:!signage[address]&&f.w>4.3&&h>9&&!f.angle?min(1.44,(f.z<0?absDepth(f)-7.9:absDepth(f)-6.8)*.38,.64+(bin%4)*.182):0
      if(num>=200||f.sill<.4)f.sill=0
      if(f.sill){
        f.dx=twin?f.w*.5:f.w*(bin%3===1?.68:bin%3===2?.32:.5)
        f.dw=twin?1.96:1.47
        f.run=min(f.sill*1.48+.43,max(.84,absDepth(f)-(f.z<0?7.52:6.79)))
        obstacle(f,f.dx,f.run*.5,f.dw+.22,f.run+.04)
      }
   }
   if(tenants[bin])include(b,b.elevations[tenants[bin][0]],shopPlan(b))
   buildings.push(b)
 }
 function absDepth(f){return Math.abs(f.z)}
 if(j===2)for(let [z,d] of [[-68,-4.29],[4.19,58.7]])walls.push([[13.25,z],[13.6,z],[13.6,d],[13.25,d]])
 const grade=(x,z)=>height(...world(x,z))
 let height=()=>0
 L[names[j]]={label:['St Marks Place · Theatre 80','St Marks Place · First Avenue','Avenue A · Tompkins Square'][j],
    bins:buildings.map(t=>String(t.bin)),north:29,lon:ll[j][0],lat:ll[j][1],w:j===2?65:211,depth:j===2?190:86,h:25,
    aisles:routes[j],absoluteY:true,ignoreBins,
    // The two gate segments are the last two walls in the Avenue A row.
    // Resolve their owner after all independent districts have loaded.
    get walls(){return j===2&&L.tompkinsSquare?.gate?walls.slice(0,-2):walls},
    init(k){
      height=k.height||(()=>0)
      if(!k.height||!window.CityShopRooms)return
      if(j===2)for(let q of buildings){
         if(!parkFront[q.bin]||q.room)continue
         const [art,title,kind]=parkFront[q.bin],f=q.elevations[0]
         const src=k.originalPortals?.byBin(q.bin)
         if(!src||src.num+100!==art||src.n!==1||src.stairs||Math.abs(src.w+.36-f.w)>.04)continue
         const u=f.w/2,[X,Z]=street(f,u,0),[x,z]=world(X,Z)
         if(hypot(x-src.x,z-src.z)>.025)continue
         // Keep the surveyed portal pose in world space. Work in the
         // district frame only when removing its two wall triangles.
         include(q,f,{...src,fromBank:true,landmark:true,title,kind,art,u,X,Z,
            angle:f.a,C:cos(f.a),S:sin(f.a)})
      }
      for(let q of buildings)if(q.room){
       const p=q.room,main=q.elevations[0],f=p.fromBank?main:q.elevations[tenants[q.bin][0]]
       let y=p.fromBank?p.y:grade(p.X,p.Z)+.053
       if(!p.fromBank)for(let i=0;i<=8;i++)for(let j=0;j<=4;j++)
          y=max(y,grade(...street(f,p.u+p.w*(j*.25-.5),-p.depth*i/8))+.038)
       const base=grade(...street(main,main.w/2,0))
       p.base=base;p.y=y;p.rise=y-base
       p.head=p.num===96?2.35:max(2.304,min(3.12,firstStory(f)-.638-p.rise))
       p.h=min(3.86,p.head+.487)
       p.walls??=window.CityShopRooms.walls(p)
       ;(k.landmarkRetail??=[]).push(p)
      }
    },
    block(u,z){
      if(Math.abs(u)>122||Math.abs(z)>79)return false
      for(let p of rooms){
        const a=u+base-p.X,b=z-p.Z,v=a*p.S+b*p.C
        if(v>.18||v< -p.depth)continue
        const x=a*p.C-b*p.S
        if(Math.abs(x)>p.w*.5)continue
        if(!p.active)return v<=.02
        if(v>-.22&&Math.abs(x)>.535)return true
        if(v<=0){
          if(Math.abs(x)>p.w*.5-.21||v<.21-p.depth)return true
          for(let [l,t,r,d] of p.walls)if(x>l-.163&&x<r+.163&&v>t-.163&&v<d+.163)return true
        }
      }
      return false
    },
    walk(u,z){
      if(Math.abs(u)>122||Math.abs(z)>79)return null
      let x=u+base
      for(let p of rooms)if(p.active){
        const a=x-p.X,b=z-p.Z,v=a*p.S+b*p.C
        if(v< -p.depth||v>p.gap+.198)continue
        const h=Math.abs(a*p.C-b*p.S)
        if(h<=p.w*.5&&v<=.042)return p.y
        if(h<.848&&v<=max(.25,p.gap+.145)+.04)return p.y-.007
      }
      for(let [a,b,c,d] of flags[j])if(x>=a&&x<=c&&z>=b&&z<=d)return grade(x,z)-.006
      return null
    },
    build(k,b,lod=0){build(k,b,lod,j,buildings,grade)}
 }
}
// Consolidate the street into a painted masonry tile, a 32-cell facade atlas
// and a 64-cell sign sheet. No image requests or billboard sprites.
const order=Object.keys(signage),lots=rows.flat()
function materials(k){
 const {T}=k,seen=cache.get(k.shared)
 if(seen)return seen
 if(typeof document==='undefined')return {}
 const r=k.rng(31027),m={}
 function tile(size,f){
   let tex=k.tex(size,size,f);tex.wrapS=tex.wrapT=T.RepeatWrapping
   return new T.MeshStandardMaterial({map:tex,roughness:.89,vertexColors:true})
 }
 m.masonry=tile(512,C=>{
   C.fillStyle='#e8e5de';C.fillRect(0,0,512,512)
   for(let i=0;i<42;i++)for(let j=-1;j<16;j++){
     const x=(j+(i%2)*.5)*32,y=i*512/42,v=191+62*r()
     C.fillStyle='rgb('+v+','+(v-4*r())+','+(v-10*r())+')'
     C.fillRect(x+.51,y+.8,30.8,10.95)
     C.fillStyle='#38261940';C.fillRect(x,y+11.12,31.7,1.03)
     C.fillStyle='#493d3516';C.fillRect(x+r()*18,y+1,r()*14,r()*9)
     C.fillStyle='#fff5';C.fillRect(x+1,y+1,28,.54)
   }
   for(let i=0;i<900;i++){
     let w=2+r()*20,x=r()*512,y=r()*512
     C.fillStyle='rgba(25,19,12,.026)';C.fillRect(x,y,w,r()*68)
   }
 })
 const sheet=k.tex(2048,1024,C=>{
  for(let i=0;i<order.length;i++){
    let id=+order[i],[name,c]=signage[id],x=i%4*512,y=floor(i/4)*64
    C.save();C.translate(x,y)
    C.fillStyle='#'+c.toString(16).padStart(6,'0');C.fillRect(0,0,512,64)
    const face=[80,85,101,115,119,126,217,908,909,910,913,915,919].includes(id)?'Georgia':'Arial'
    const italic=[77,90,97,132,213,237,900].includes(id)
    C.font=(italic?'italic ':'')+(id===130||id===116?'':'bold ')+'47px '+face
    C.textAlign='center';C.textBaseline='middle'
    if(id===213){
      C.font='italic 900 52px Arial';C.fillStyle='#ffcd23';C.fillText(name,259,37,479)
    }else if(id%3===1&&id<900||id===80||id===241||id===75){
      C.strokeStyle='#f6dea9';C.lineWidth=1.7;C.strokeRect(6,4,500,56)
    }
    C.fillStyle=id===213||id===903?'#e63837':id===241||id===115||id===75?'#efd5a4':'#fff5d8'
    C.fillText(name,256,34,min(480,60+name.length*35))
    C.restore()
  }
 })
 m.sign=new T.MeshStandardMaterial({map:sheet,roughness:.68,emissiveMap:sheet,emissive:0x5d574e})
 const letters=k.tex(1024,512,C=>{
   C.textAlign='center';C.textBaseline='middle'
   for(let i=0;i<lots.length+2;i++){
     const n=lots[i]?.[1]??(i===lots.length?134:135),x=i%16*64,y=floor(i/16)*64
     C.fillStyle='#242421';C.fillRect(x,y,64,64)
     C.lineWidth=1.3;C.strokeStyle='#b29971';C.strokeRect(x+4,y+5,56,54)
     C.fillStyle='#fce2a5';C.font='bold 26px Georgia'
     C.fillText(n>=200?n-100:n,x+32,y+32,51)
   }
   C.font='italic bold 26px Georgia'
   for(let i=0;i<8;i++){
     let x=i*128
     C.fillStyle=['#263231','#74282b','#d88a33','#e8c972','#bc593b','#9e7e4d','#0b9995','#272620'][i]
     C.fillRect(x,384,128,128)
     C.fillStyle=[3,5].includes(i)?'#251f1d':'#fef2c9'
     C.fillText(['Tonight','East Village','DRAMA','ONE ACT','MUSIC','STAGE','Made with','LATE'][i],x+64,411,110)
     C.fillText(['8:00','Live','8 PM','Theatre','NYC','80','Love','SHOW'][i],x+64,448,107)
     C.fillRect(x+11,466,106,2)
     C.fillText(['Tickets','NYC','Drama','8 PM','LIVE','ST MARKS','RAY’S','8 PM'][i],x+64,487,104)
   }
 })
 m.labels=new T.MeshStandardMaterial({map:letters,roughness:.71})
 const leaves=k.tex(128,128,C=>{
   for(let j=0;j<600;j++){
     let x=64+121*(r()-.5),y=64+111*(r()-.5)
     if((x-64)**2+(y-64)**2>3070)continue
     C.fillStyle=['#445629','#62743b','#5e7a32','#668b3d','#3f5524','#3f5a2a'][floor(r()*6)]
     C.beginPath();C.ellipse(x,y,r()*3+2,6+r()*5,r()*PI,0,2*PI);C.fill()
   }
 })
 m.leaves=new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.45,roughness:.89})
 const windows=k.tex(1024,1024,C=>{
   function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
   function fade(x,y,w,h,top,base){let g=C.createLinearGradient(x,y,x,y+h);g.addColorStop(0,top);g.addColorStop(1,base);rect(x,y,w,h,g)}
   function text(msg,x,y,size,col,w=114){C.font='bold '+size+'px Arial';C.textAlign='center';C.fillStyle=col;C.fillText(msg,x,y,w)}
   for(let i=0;i<32;i++){
     C.save();C.translate(i%8*128,floor(i/8)*256)
     rect(0,0,128,256,'#201f1d')
     if(i<12){
       let trim=i<6?'#c5bdb0':i===10?'#324e40':'#302d28'
       rect(3,3,122,250,trim);rect(8,8,112,238,'#2a2b2a')
       fade(12,11,104,229,['#55656c','#877f6f','#434e50','#51494a'][i%4],'#22272b')
       if(i%3===1){
         rect(12,11,27,222,'#beb8a866');rect(98,11,16,225,'#bfb7ac77')
         for(let j=0;j<6;j++)rect(14+j*4,11,1,215,'#fdf1d636')
       }
       if(i%2===0){
         let y=40+r()*141
         rect(12,11,104,y,i===0?'#af9982':'#988b79')
         for(let l=16;l<y+12;l+=4)rect(12,l,104,.9,'#3c31256a')
       }
       C.beginPath();C.moveTo(12,92+r()*89);C.lineTo(116,r()*115);C.lineTo(116,239);C.lineTo(12,239)
       C.fillStyle='#1616185e';C.fill()
       for(let j=0;j<4;j++){
         let x=18+26*j
         rect(x,133+r()*61,18,40,'#49342d38');rect(x,181,16,19,'#c1aa8040')
       }
       if(i===5||i===10){
         for(let j=0;j<21;j++)rect(12+r()*96,199+r()*40,8,9,r()>.5?'#425837':'#36432a')
       }
       rect(10,122,108,11,'#1f2425');rect(10,125,108,6,trim);rect(9,130,108,1,'#e9dbc8')
       if(i%5===0){rect(61,8,5,225,trim);for(let y of [64,189])rect(8,y,112,5,trim)}
       fade(0,0,128,44,'#140f09b5','#100d0a00');rect(4,241,119,4,'#655f56')
     }else if(i<=19){
       // Deli, bar, lunch counter and bakery cases. Reflection across the counter.
       let bright=i===12||i===17
       fade(0,0,128,256,bright?'#ae9064':'#463a2c','#201b17')
       for(let j=0;j<8;j++)rect(j*17,30,13,166,j%2?'#140f1258':'#0a090748')
       if(i===12||i===14)for(let l=0;l<4;l++){
         let y=91+l*31
         rect(0,y,128,5,'#312818');rect(0,y,128,1,'#a48664')
         for(let x=6;x<128;x+=6){
           let size=4+13*r(),color=['#9a6d34','#89432d','#333e29','#b2a67d','#916b44','#63634d'][floor(r()*6)]
           rect(x,y-size,4,size,color);rect(x+1,y-size-4,2,6,color);rect(x,y-size*.66,4,size*.53,'#e5cc9b79')
         }
       }
       if(i===16){
         // Open kitchen with warm tile, shelving, stacked cups and stainless appliances
         for(let y=41;y<185;y+=13)for(let j=-1;j<5;j++)
           rect(j*32+floor(y/13)%2*16,y,30,12,r()>.6?'#d9c7a5':'#c2b99c')
         rect(0,77,124,4,'#47372a')
         for(let j=0;j<6;j++){
           let x=3+j*21,y=75-24*r()
           rect(x,y,16,75-y,['#a9422d','#bb8041','#b6987b','#7d895f','#946539','#835645'][j])
           rect(x,y-2,16,2,'#786857')
         }
         fade(46,91,68,106,'#8a8d88','#53504d')
         rect(52,104,56,38,'#262925');rect(58,135,43,4,'#e7b673');rect(52,149,56,2,'#302d2d')
         rect(12,132,23,49,'#eedcc3');for(let j=0;j<9;j++)rect(11,130+j*5,25,1,'#9d927c')
         rect(0,178,128,8,'#90867a')
       }
       if(i===18){
         fade(0,44,128,146,'#624635','#302522')
         for(let x=0;x<128;x+=8)rect(x,44,1,146,'#322822')
         for(let j=0;j<2;j++){
           rect(7+59*j,65,52,64,'#1a211f')
           text(j?'BREAKFAST':'LUNCH',33+59*j,79,8,'#dbc99d',42)
           for(let i=0;i<8;i++)rect(12+59*j,85+5*i,28+r()*11,1,'#bda887')
         }
         rect(0,145,128,39,'#a49276')
         for(let j=0;j<16;j++){
           C.fillStyle=j%2?'#b67434':'#d2984f';C.beginPath()
           C.ellipse(r()*119,158+r()*12,11,6,r()*.4,0,PI*2);C.fill()
         }
         rect(0,143,128,4,'#302d28');rect(0,180,128,4,'#302d28')
       }
       if(i%2){
          rect(15,164,104,6,'#9e774f');rect(22,171,88,43,'#42362d')
          for(let j=0;j<2;j++){rect(29+j*57,126,12,29,'#8a6844');rect(24+j*57,151,19,13,'#ded4b4')}
          for(let j=0;j<26;j++)rect(4+121*r(),118+23*r(),5,9,j%2?'#34432b':'#526440')
       }
       if(i%3===0){
         rect(13,43,102,31,'#302b25');text(i===12?'DELI   •   GROCERY':'ON TAP',64,57,10,'#f8d68f')
         for(let j=0;j<16;j++)rect(22+j%8*11,62+floor(j/8)*5,r()*9,1,'#c8b58c')
       }
       for(let j=0;j<3;j++){
         let x=j*43+16,y=24+r()*19
         rect(x,0,1,y,'#201810');rect(x-4,y,9,6,'#ffdd96');rect(x-11,y+3,24,2,'#ecd29977')
       }
       C.beginPath();C.moveTo(1,2);C.lineTo(126,2);C.lineTo(126,84);C.lineTo(1,154)
       C.fillStyle='#869ea741';C.fill()
       for(let j=0;j<5;j++)rect(4+r()*119,0,r()*10,248,'#f3edd60b')
       fade(0,187,128,66,'#35271800','#201912cc')
       rect(0,0,128,6,'#282724')
     }else if(i===20||i===21){
       fade(0,3,128,253,'#191a18','#605f59')
       for(let y=4;y<250;y+=7){rect(1,y,126,2,'#181816');rect(1,y+2,126,1,'#a39b8a')}
       if(i===21)for(let j=0;j<28;j++){C.strokeStyle=['#e8ded9','#647778','#593a32','#232322'][j%4];C.lineWidth=1+r()*4;C.beginPath();C.moveTo(128*r(),160+50*r());C.bezierCurveTo(r()*128,218,r()*128,67,r()*128,178);C.stroke()}
     }else if(i<=27){
       const idx=i-22
       const col=['#ea6437','#a52630','#24767e','#968646','#79534e','#efbd35'][idx]
       rect(3,3,122,250,'#f6e8c5');rect(7,8,114,238,col)
       text(['LIVE','OPEN','ICE','SODA','LUNCH','FRIES'][idx],64,48,33,'#f7f0cf')
       C.fillStyle=idx===2?'#fcc783':'#32251c';C.beginPath();C.arc(64,121,44,0,2*PI);C.fill()
       if(idx===2){rect(49,125,30,52,'#db833c');for(let j=0;j<4;j++){C.fillStyle='#fff5e5';C.beginPath();C.ellipse(64,120-11*j,28-j*5,10,0,0,2*PI);C.fill()}}
       else for(let j=0;j<13;j++)rect(38+j*4,102+r()*19,2,25+r()*23,'#f3c767')
       text(['EAST VILLAGE','EVERY DAY','CREAM','FOUNTAIN','SPECIAL','FRESH CUT'][idx],64,205,17,'#fff6de')
       for(let j=0;j<4;j++)rect(25,212+j*6,78,2,'#fff5c3')
     }else if(i===28){
       rect(5,3,118,248,'#583a29');for(let x of [12,66]){
         rect(x,11,49,127,'#241e1b');fade(x+4,15,41,116,'#455458','#222422')
         rect(x,149,49,82,'#33261f');rect(x+4,153,41,74,'#624230')
       }
       rect(4,133,118,8,'#785339');rect(99,136,6,30,'#a38856')
     }else if(i===29){
       rect(1,1,126,253,'#b8b9af')
       for(let y=4;y<248;y+=25)for(let x=4;x<125;x+=24)fade(x,y,21,22,'#646963','#e1dcc6')
     }else if(i===30){
       for(let j=0;j<10;j++){
        let x=1+r()*86,y=15+182*r()
        rect(x,y,34,46,j%2?'#bfb29b':'#efe8cd');rect(x+3,y+2,28,15,['#c45341','#318698','#ac743f'][j%3])
        for(let h=20;h<44;h+=4)rect(x+3,y+h,24,2,'#352820')
       }
     }else{
       rect(1,1,126,254,'#464543');for(let q=0;q<3;q++)for(let j=0;j<12;j++){
          let x=q*41+4,y=4+j*21;rect(x,y,37,17,'#777a73');rect(x+6,y+3,16,5,'#ddd1bb');rect(x+30,y+4,3,7,'#3b3a34')
       }
     }
     C.restore()
   }
 })
 m.window=new T.MeshStandardMaterial({map:windows,roughness:.54,emissiveMap:windows,emissive:0x394046})
 window.CityCasement?.(k,m.window,'Avenue A',`
   vec2 sheet=vec2(uvSash.x,1.-uvSash.y)*1024.;
   vec2 slot=vec2(128.,256.);
   vec2 within=mod(sheet,slot);
   vec2 span=max(fwidth(sheet),vec2(.76));
   batchSash=dot(floor(sheet/slot),vec2(1.,8.));
   // The lower cells also carry the paper bills, roll gates, shop
   // inventory and buzzers. Preserve that ink outside the glazing.
   vec2 bound=min(within-vec2(12.,11.),vec2(116.,239.)-within);
   vec2 pane=vec2(104.,114.);
   if(batchSash<12.){
     bound.y=min(bound.y,abs(within.y-127.5)-5.5);
     if(mod(batchSash,5.)==0.){
        bound.x=min(bound.x,abs(within.x-63.5)-2.5);
        bound.y=min(bound.y,abs(abs(within.y-129.)-62.5)-2.5);
        pane*=.5;
     }
   }
   vec2 alpha=smoothstep(-.61*span,.57*span,bound);
   clearSash=alpha.x*alpha.y*(batchSash<12.?1.:batchSash<20.?.53:0.);
   cellSash=(within-vec2(12.,11.))/pane;`)
 const sh=k.tex(64,128,C=>{
   let g=C.createLinearGradient(0,0,0,128)
   g.addColorStop(0,'rgba(22,13,7,.77)');g.addColorStop(.36,'rgba(22,13,7,.18)');g.addColorStop(1,'rgba(22,13,7,0)')
   C.fillStyle=g;C.fillRect(0,0,64,128)
 })
 m.shadow=new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false})
 m.shadow.userData.noShadow=true
 // Small shared sheet for the two narrow St Marks rooms. Drawn interior
 // light and weathering are static so no additional local lights are needed.
 const R=k.rng(94096)
 const interiors=k.tex(512,512,c=>{
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const text=(s,y,size,col)=>{c.fillStyle=col;c.font='bold '+size+'px Arial';c.fillText(s,128,y,228)}
   c.textAlign='center'
   for(let i=0;i<8;i++){
     c.save();c.translate(i%2*256,floor(i/2)*128);c.beginPath();c.rect(0,0,256,128);c.clip()
     if(i<2){
       rect(0,0,256,128,i?'#675450':'#97705a')
       for(let q=0;q<12;q++)for(let j=-1;j<12;j++){
        const t=(i?100:192)+R()*38,x=j*24+(q%2)*12
        rect(x,q*11,23,10,i?'rgb('+t+','+(t*.591)+','+(t*.462)+')':'rgb('+t+','+(t*.947)+','+(t*.84)+')')
       }
       const g=c.createLinearGradient(0,0,0,128)
       g.addColorStop(0,'#120810c4');g.addColorStop(.39,'#37221300');g.addColorStop(1,'#141221b8')
       rect(0,0,256,128,g)
     }else if(i===2){
       rect(0,0,256,128,'#571d23')
       for(let q=0;q<256;q++)rect(q,0,1,128,'rgba(22,5,22,'+(.48+.41*cos(q*.52))+')')
       let g=c.createRadialGradient(111,85,14,111,67,108)
       g.addColorStop(0,'#f19c524d');g.addColorStop(1,'#0f081a7c');rect(0,0,256,128,g)
       text('UNDER',46,15,'#ffe7ac');text('ST. MARKS',71,27,'#f9ddac');text('EAST  VILLAGE',87,10,'#fff0da')
     }else if(i===3){
       rect(0,0,256,128,'#1c1b19')
       for(let y of [7,117])rect(8,y,240,1,'#ccad73')
       text('XE MÁY',38,29,'#ffbb57');text('BÁNH MÌ',60,17,'#fff1b7')
       text('Super Cub   •   Lambretta',83,14,'#fffcf0')
       text('LEMON GRASS  /  PORK  /  CHICKEN',104,11,'#e6bfa6')
     }else if(i===4){
       rect(0,0,256,128,'#3a231a')
       for(let j=0;j<3;j++){
        const y=j*42+39
        rect(0,y,256,3,'#bd9553');rect(0,y-37,256,2,'#ffd290')
        for(let x=6;x<252;x+=12){
         let h=R()*11+17,t=['#903e19','#4b522c','#833822','#7c6d4f'][floor(R()*4)]
         rect(x,y-h,9,h,t);rect(x+2,y-h-6,4,7,t)
         rect(x+1,y-h+5,7,9,'#dfceb2');rect(x+1,y-h,2,h,'#fff3')
        }
       }
     }else if(i===5){
       rect(0,0,256,128,'#66372c')
       for(let j=0;j<8;j++){
        let x=j*32
        rect(x+3,5,30,118,j%2?'#a65b2b':'#b67049')
        for(let l=0;l<15;l++)rect(x+R()*31,R()*121,1,21,'#efdfa439')
       }
     }else if(i===6){
       rect(0,0,256,128,'#282125')
       text('BEER   •   BAR',58,26,'#f9d693');text('EAST   VILLAGE',88,14,'#dbad76')
     }else{
       rect(0,0,256,128,'#911e16')
       text('EXIT',93,83,'#fff7d5')
     }
     c.restore()
   }
 })
 m.inside=new T.MeshBasicMaterial({map:interiors})
 cache.set(k.shared,m);return m
}
function build(k,b,lod,j,buildings,grade){
 const {T,box:B,plane:P,rod:R,group:G}=k,near=lod===0,base=offset[j]
 const m=near?materials(k):{},r=k.rng(3037+j)
 const east=lod<2&&window.CityEastVillage?.(k)
 const panel=new T.PlaneGeometry(),M=new T.Matrix4(),V=new T.Vector3(),lamp=new T.SphereGeometry(1,6,4)
 function sprite(x,y,z,w,h,mat,u,v,U,W,a=0){
   const A=panel.attributes.uv
   A.setXY(0,u,1-v);A.setXY(1,U,1-v);A.setXY(2,u,1-W);A.setXY(3,U,1-W)
   k.add(panel,mat||iron,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function label(n,x,y,z,w,h,a=0){
   const q=order.indexOf(String(n)),u=q%4/4,v=floor(q/4)/16
   const crop=max(.0008,min(.088,(8-w/h)*.016,(16-(signage[n]?.[0]?.length||0))*.0065))
   if(q!==-1)sprite(x,y,z,w,h,m.sign,u+crop,v+.001,u+.25-crop,v+.0615,a)
 }
 function plaque(num,x,y,z){
   const i=num===134||num===135?lots.length+num-134:lots.findIndex(q=>q[1]===num)
   if(i<0)return
   let u=i%16/16,v=floor(i/16)/8
   sprite(x,y,z,.216,.181,m.labels,u+.001,v+.002,u+.0615,v+.123)
 }
 function show(i,x,y,z,w,h){sprite(x,y,z,w,h,m.labels,i*.125+.001,.753,i*.125+.124,.997)}
 function shrub(x,y,z,s){
   for(let n=0;n<3;n++)sprite(x,y,z,s,s*.99,m.leaves,0,0,1,1,PI*n/3+.118)
 }
 function light(x,y,z,w=.087,c=0xf6dd9d){k.add(lamp,c,M.makeScale(w,w,w).setPosition(x,y,z))}
 function tile(n,x,y,z,w,h){
   let u=n%8/8,v=floor(n/8)/4
   sprite(x,y,z,w,h,m.window,u+.001,v+.001,u+.124,v+.249)
 }
 function shadow(x,y,z,w,h){sprite(x,y-h*.5,z,w,h,m.shadow,0,0,1,1)}
 function block({p,h,c,room},height){
   let geo=new T.ExtrudeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))),{bevelEnabled:false,depth:h+1.04})
   geo.rotateX(-H);geo.translate(0,height-1.04,0)
   if(near){
     let {position:v,normal:n,uv}=geo.attributes,colors=[],face=new T.Color(c),roof=new T.Color(r()>.49?0xbdbbb0:0x706d61)
     for(let i=0;i<v.count;i++){
       const x=v.getX(i),y=v.getY(i)-height,z=v.getZ(i),flat=n.getY(i)>.91
       uv.setXY(i,(flat?x:(x*n.getZ(i)-z*n.getX(i)))/3.324,(flat?z:y)/3.324)
       let col=flat?roof:face,f=flat?.93:y<0?.72:1.26
       colors.push(col.r*f,col.g*f,col.b*f)
     }
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     if(room?.active){
       // Rebuild only the two triangles of the street plane around the
       // transom. Keep all original roof triangles and rear courtyards.
       const ix=[],at=room.angle,C=cos(at),S=sin(at),A=room.w*.5
       const plane=i=>(v.getX(i)-room.X)*S+(v.getZ(i)-room.Z)*C
       let lo=Infinity,hi=-Infinity
       for(let i=0;i<v.count;i+=3){
        if(n.getX(i)*S+n.getZ(i)*C<.998||Math.abs(plane(i))>.002){ix.push(i,i+1,i+2);continue}
        for(let q=i;q<i+3;q++){
         let x=(v.getX(q)-room.X)*C-(v.getZ(q)-room.Z)*S
         lo=min(lo,x);hi=max(hi,x)
        }
       }
       if(lo>-A||hi<A)throw Error('Missing shop edge '+room.id)
       geo.setIndex(ix)
       G(room.X,height,room.Z,at,()=>{
        function fill(a,b,y,Y){if(b>a+.012&&Y>y)B((a+b)*.5,(y+Y)*.5,-.062,b-a-.012,Y-y,.086,c)}
        const head=room.rise+room.head
        fill(lo,hi,-1.04,room.rise-.018)
        fill(lo,-A+.01,room.rise-.018,head)
        fill(A-.01,hi,room.rise-.018,head)
        // Re-use the brick atlas and repeat coordinates over the lintel.
        const g=new T.PlaneGeometry(hi-lo,h-head)
        const tone=new T.Color(c),uv=g.attributes.uv,color=[]
        for(let a=0;a<4;a++){
          uv.setXY(a,((room.X*C-room.Z*S)+(a%2?hi:lo))/3.324,(a<2?h:head)/3.324)
          color.push(tone.r*1.26,tone.g*1.26,tone.b*1.26)
        }
        g.setAttribute('color',new T.Float32BufferAttribute(color,3))
        k.add(g,m.masonry||c,M.makeTranslation((hi+lo)*.5,(head+h)*.5,0))
        g.dispose()
       })
     }
   }
   if(near&&east)east.roofDeck(geo,0xccc8c0)
   k.add(geo,m.masonry||c);geo.dispose()
 }
 function arch(x,y,z,w,h,d,c,n=13){
   const a=new T.Shape();a.moveTo(-w*.5,0);a.lineTo(w*.5,0);a.absellipse(0,0,w*.5,h,0,PI,false)
   let g=new T.ShapeGeometry(a,10);g.translate(x,y,z-.05);k.add(g,0x282c2c);g.dispose()
   for(let i=0;i<n;i++){
     const t=PI*i/n,u=PI*(i+1)/n,p=x+.5*w*cos(t),q=x+.5*w*cos(u),a=y+h*sin(t),b=y+h*sin(u)
     B(.5*(p+q),.5*(a+b),z,hypot(q-p,b-a)+.02,d,.131,i===floor(n/2)?limestone:c,0,0,atan2(b-a,q-p))
   }
 }
 function ironwork(x,y,w,h,z,hand=iron){
   const steps=max(5,round(w/.135))
   for(let i=0;i<=steps;i++)P(x+(i/steps-.5)*w,y+.5*h,z,.026,h,hand)
   for(let f of [.12,.95])for(let side of [-1,1])P(x,y+f*h,z+.021*side,w,.044,hand,side>0?0:PI)
 }
 function escape(x,w,y,g,n,c,alt,twin){
   for(let j=0;j<n;j++){
     const Y=y+g*j,s=(j%2?-1:1)*(alt?1:-1)
     B(x,Y,.548,w,.092,.958,c)
     ironwork(x,Y,w,.857,1.032,c)
     for(let f of [-1,1]){
       let X=x+f*w*.5
       B(X,Y+.812,.56,.033,.043,.947,c)
       B(X,Y-.324,.547,.041,.034,.987,c,0,-.685)
     }
     if(j===n-1)break
     let run=min(w*.71,g*.748),theta=atan2(g,s*run)
     for(let d of [.29,.69])B(x,Y+g*.5,d,hypot(run,g),.074,.056,c,0,0,theta)
     if(twin)B(x,Y+g*.5+.657,.688,hypot(run,g),.03,.04,c,0,0,theta)
     for(let v=1;v<12;v++)P(x+s*run*(v/12-.5),Y+g*v/12,.696,.199,.041,c)
   }
 }
 function railing(x,run,h){
   const top=.324,bottom=run-.076
   for(let j=0;j<=4;j++){
     let t=j/4
     B(x,h*(1-t)+.432,top+t*(bottom-top),.033,.891,.034,iron)
   }
   B(x,h*.5+.872,(top+bottom)/2,.048,.044,hypot(bottom-top,h),iron,0,atan2(h,bottom-top))
   B(x,h+.87,top*.5,.048,.044,top,iron)
 }
 function stoop(f){
   const {w,num,sill,run,dx:x,dw:u,twin,t}=f
   const c=twin?(num===98?0x45545c:0x9e9c8c):f.bin%3?0x755143:0x8d8074
   const n=max(3,round(sill/.164))
   B(x,sill*.5,.196,u,sill,.441,c)
   for(let j=0;j<n;j++){
     let y=sill*(j+1)/n,z=.401+(run-.401)*(1-(j+.5)/n)
     B(x,(y-.117)*.5,z,u,y+.117,(run-.401)/n+.008,c)
     P(x,y-.019,z+.5*(run-.401)/n+.006,u,.027,twin?0x908678:0x9a8170)
   }
   for(let d of [-1,1]){
      let X=x+u*.48*d
      railing(X,run,sill)
      B(X,.436,run-.057,.07,.88,.071,twin?t:iron)
      if(twin)light(X,.928,run-.057,.079,ash)
   }
 }
 function basements(f,lo){
   const {w,sill,dx:x,dw,twin,num,t,h}=f
   const height=lo-sill-.32,u=min(1.69,dw),c=twin?(num===98?0x37514d:0xb2b3a5):t
   if(f.room?.active)B((w+x-u/2)*.5,(sill-.181)/2,.036,w-x+u/2,sill+.181,.139,0x615f60)
   else B(w*.5,(sill-.181)/2,.036,w,sill+.181,.139,twin?0x615f60:0x5c5148)
   for(let tranche of [[.1,x-u/2-.169],[x+u/2+.169,w-.1]]){
     const [l,a]=tranche,span=a-l
     if(l===.1&&f.room?.active)continue
     if(span<.74)continue
     const N=max(1,round(span/2.159)),v=span/N
     for(let j=0;j<N;j++){
       let q=l+(j+.5)*v,wide=v*.684
       let ht=height*.72
       tile(twin?(num===98?10:3):f.bin%12,q,sill+.26+ht*.5,.041,wide,ht)
       B(q,sill+.188,.079,wide+.277,.132,.193,c)
       if(twin){
         arch(q,sill+.26+ht,.149,wide,.391,.163,c,9)
         for(let f of [-1,1])B(q+f*wide/2,sill+.25+ht*.5,.124,.119,ht,.172,c)
       }else B(q,sill+.348+ht,.061,wide+.176,.149,.18,c)
       if(sill>.772){
         tile(20,q,sill*.47,.121,wide*.959,sill*.638)
         ironwork(q,.104,wide,sill*.78,.24)
       }
     }
     if(!twin&&sill>1&&span>2.1){
       B((l+a)*.5,.233,.47,span-.24,.57,.435,0x4e4033)
       for(let u=0;u<8;u++)shrub(l+.26+r()*(span-.56),.618+r()*.15,.469,.438+r()*.247)
     }
   }
   tile(28,x,sill+height*.49,.126,u,height)
   for(let d of [-1,1]){
     B(x+u*.5*d,sill+.5*height,.103,.146,height,.25,c)
     B(x+u*.5*d,sill+height-.09,.139,.261,.169,.311,c)
   }
   if(twin||f.num%5===1)arch(x,sill+height-.03,.134,u,.443,.147,c,13)
   else{B(x,sill+height,.138,u+.372,.197,.303,c);shadow(x,sill+height-.1,.19,u,.321)}
   tile(31,x+u*.5+.191,1.397,.219,.317,.459)
   plaque(num,x,sill+height*.83,.153)
   if(twin&&!f.room?.active){
     let left=num===98,xx=left?w-1.29:1.219
     label(num,xx,1.015,.154,2.094,.314)
     tile(left?30:21,xx,.524,.17,1.872,.626)
     B(xx,.044,.36,2.087,.145,.691,iron)
   }
   stoop(f)
 }
 function marquee(x,w,y,l,name,color,display=name){
   const depth=l+.18
   B(x,y+.236,l*.5+.1,w,.069,l+.1,color,0,.226)
   B(x,y-.021,depth,w,.305,.057,color)
   label(display,x,y-.02,depth+.036,w*.947,.261)
   for(let f of [-1,1]){
      B(x+f*w*.5,y+.056,l*.5+.1,.039,.327,l+.116,color)
      if(w>2)label(name,x+f*(w*.5+.028),y+.056,l*.5+.1,l,.21,H*f)
   }
 }
 function blade(id,x,y,depth,h,color){
   B(x,y+h*.34,.671,.087,.079,1.31,iron)
   B(x,y,depth*.5+.537,.144,h,depth,color)
   for(let f of [-1,1])label(id,x+f*.078,y,depth*.5+.537,depth*.95,h*.84,H*f)
 }
 function theatre(f){
   const w=f.w,x=w*.652,gate=w*.202
   B(w*.5,.27,.046,w,.774,.211,0xb4a895)
   for(let d of [-1,1]){
      let xx=x+d*.921
      tile(29,xx,1.65,.136,.68,2.31)
      show(d<0?3:7,xx,1.54,.149,.556,1.07)
      show(d<0?4:5,xx,3.135,.089,.971,1.031)
   }
   tile(28,x,1.379,.136,1.21,2.598)
   B(x,2.781,.183,2.57,.182,.283,iron)
   label(907,x,2.79,.332,.813,.154)
   tile(20,gate,1.614,.071,1.9,3.166)
   ironwork(gate,.014,2.051,3.029,.19)
   marquee(gate,2.717,3.15,2.741,80,0x232121,913)
   if(near){
     k.night?.canopy(gate,2.867,1.433,2.615,2.589,0xffdaa1,.957)
     k.night?.shop(x,2.466,.589,2.57,0xffdda1,.953)
   }
   blade(80,x,4.535,1.829,.981,0x252325)
   for(let k=0;k<7;k++){
     light(gate+(k-3)*.333,2.936,2.823,.046)
     light(x+(k-3)*.361,2.665,.339,.043)
   }
   for(let u of [.46,w-.462]){
     B(u,.289,.66,.617,.581,.617,0x94664e)
     shrub(u,.818,.66,.913)
   }
 }
 function rays(w,room){
   // The hatch and bicycle sit to the right of the entrance. Shift only
   // the menu cabinet to the left of the door so the full path stays free.
   const x=room?1.103:w*.5,span=3.964,teal=0x078d8e
   if(!room)B(x,1.538,.111,span,3.19,.221,teal)
   else{
     const h=room.head,A=w*.5
     B(0,(2.928+h)*.5,.096,w+.094,2.928-h,.223,teal)
     B(0,h,.151,w+.067,.055,.294,pale)
     for(let s of [-1,1]){
       const a=(A+.877)*.5,L=A-.877
       B(s*A,h*.5,.082,.129,h,.22,ash)
       B(s*a,.373,.195,L,.798,.163,teal)
       B(s*a,.754,.261,L,.05,.14,pale)
       B(s*a,.165,.277,L-.076,.03,.044,limestone)
       B(s*.768,1.139,.159,.109,2.321,.152,teal)
       B(s*.768,1.174,.238,.033,2.16,.022,limestone)
     }
     B(0,2.241,.158,1.562,.094,.167,teal)
     plaque(213,0,2.321,.257)
     // The adjacent bay still shows the old candy and egg-cream placards
     // and a lit window shelf. Labels and tiles use the existing sign sheet.
     B(-2.276,1.026,.274,2.461,.078,.223,teal)
     for(let j=0;j<3;j++){
       const X=-3.105+.772*j
       B(X,1.507,.094,.689,.864,.044,pale)
       tile(24+j,X,1.507,.122,.624,.776)
     }
     for(let i=0;i<12;i++){
       const X=-3.263+.181*i
       let h=.176+.039*(i%3)
       B(X,1.067+h/2,.22,.149,h,.137,[0xc54a36,0x107d89,0xc77f30,0xe5bd59][i%4])
       P(X,1.081+h*.5,.291,.116,.069,pale)
     }
   }
   B(x,3.183,.452,span+.33,.695,.911,teal)
   label(213,x,3.206,.915,span+.278,.636)
   for(let d of [-1,1]){
      let X=x+d*2.005
      B(X,1.396,.262,.136,2.884,.41,ash)
      G(X,2.552,.649,d*.32,()=>{
        B(0,0,0,.542,.679,.059,pale)
        label(903,0,0,.038,.498,.348)
      })
   }
   for(let j=room?2:0;j<4;j++){
      let X=x+(j-1.5)*.918
      if(!room)tile([14,16,16,18][j],X,1.735,.237,.89,1.846)
      B(X+.445,1.814,.27,.036,1.908,.067,limestone)
      if(j!==2)tile(24+j%4,X,1.972,.312,.546,.68)
   }
   B(room?2.023:x,1.13,.31,room?2.088:3.602,.078,.216,limestone)
   if(!room)tile(12,x-1.398,1.352,.289,.824,2.581)
   else B(x+.495,2.497,.201,.963,.552,.213,teal)
   for(let j=0;j<3;j++)label(904+j,x+.495,2.657-j*.163,.325,.963,.15)
   B(x+.481,1.433,.292,.756,.544,.04,iron)
   tile(16,x+.481,1.433,.315,.656,.492)
   for(let j=0;j<5;j++)B(x+.172+.155*j,1.731,.333,.127,.011,.033,limestone)
   B(x+.481,1.13,.41,.848,.064,.345,ash)
   G(room?-1.548:x-.401,0,.832,-.089,()=>{
      B(0,.716,0,.72,1.458,.37,teal)
      B(0,1.392,0,.791,.145,.428,teal)
      tile(24,0,.994,.187,.654,.713)
      show(6,0,.478,.189,.674,.314)
      label(912,0,.22,.189,.684,.175)
   })
   if(!room){
     for(let u of [.302,w-.304])tile(28,u,1.432,.093,.538,2.819)
     for(let u of [1.149,w-1.149]){tile(12,u,1.518,.096,.998,2.516);tile(30,u,1.419,.123,.798,1.693)}
   }
   // Red chainstay, rear basket and spokes lean against the service window.
   G(x+1.174,0,.768,-.134,()=>{
     let red=0x8f3028
     for(let X of [-.581,.581]){
       for(let j=0;j<20;j++){
         let a=j*PI/10,b=(j+1)*PI/10
         B(X+.316*cos((a+b)/2),.354+.316*sin((a+b)/2),0,.11,.033,.041,coal,0,0,(a+b)*.5+H)
         R(X,.354,0,X+.299*cos(a),.354+.299*sin(a),0,.0034,pale,3)
       }
     }
     for(let [a,b,c,d] of [[-.581,.354,-.116,.334],[-.116,.334,-.291,.923],[-.581,.354,-.244,.791],[-.116,.334,.411,.742],[-.244,.791,.423,.816],[.581,.354,.383,.944]])R(a,b,0,c,d,0,.021,red,6)
     B(-.286,.925,0,.191,.056,.124,iron);B(.394,.948,0,.055,.036,.399,iron)
     B(-.581,.743,0,.413,.033,.191,iron)
   })
 }
 function storefront(f,lo){
   const {num:id,w,t}=f,has=!!signage[id],color=signage[id]?.[1]||t
   const d=id===75?1.811:w*.28,s=id===75?0xdecbb2:color
   const food=[83,100,130,223,132,219,96,122,211].includes(id),lightBar=id===75||id===241||id===235
   const N=max(2,round(w/2.066)),unit=w/N,door=min(N-1,id===75?0:f.bin%N),top=min(3.144,lo-.641)
   const room={x:w/2,w,h:top,j:lightBar?42:food?10:[37,98,101].includes(id)?9:id===102?3:17,seed:f.bin+Math.round(id*3)}
   if(has&&near)k.night?.shop(w*.5,top-.449,.719,w,lightBar?0xffbc92:food?0xffdc9d:0xf3e1d1,.719)
   B(w*.5,1.416,.038,w-.069,3.4,.126,coal)
   for(let j=0;j<N;j++){
     const x=(j+.5)*unit,W=unit-.138
     let entry=j===door,base=entry?.038:.54+(f.bin%4)*.082,ht=top-base
     if(!has&&j!==door&&f.bin%2===1){
       tile(20+j%2,x,top*.5,.137,W,top)
     }else{
       const panes=id===223?[12,14,12]:food?[18,16,17,19]:lightBar?[14,15,13]:[13,17,15,19,16]
       if(!has||id===38||!east?.shopPane(x,base+.5*ht,.118,W,ht,room,base))tile(!has?28:panes[(j+f.bin)%panes.length],x,base+.5*ht,.118,W,ht)
       B(x,top-.536,.143,W,.055,.107,s)
       if(entry){
         for(let d of [-1,1]){
           let u=x+d*min(W*.46,.692)
           B(u,1.214,.166,.073,2.481,.126,s)
           B(u-d*.153,1.117,.241,.031,.376,.037,gold)
         }
         B(x,.038,.3,min(W,1.375),.097,.555,0x8b8077)
         if(has&&f.bin%2===0)label(901,x,1.783,.157,.412,.162)
         plaque(id,x,top-.257,.177)
       }else{
         B(x,base*.5-.023,.143,W,base+.053,.114,s)
         B(x,base,.181,W,.079,.208,t)
         if(food||j===N-1)tile(22+(f.bin+j)%6,x+.107,1.71,.174,.51,.769)
         if(id===75||id===241)ironwork(x,base+.097,W,1.525,.195)
       }
     }
     B(x-unit*.5+.046,top*.5,.146,.152,top,.271,s)
   }
   B(w-.083,top*.5,.142,.147,top,.272,s)
   B(w*.5,top+.213,.163,w,.501,.328,color)
   if(has)label(id,w*.5,top+.224,.337,min(w-.147,.433*signage[id][0].length+1.13),.428)
   B(w*.5,top+.49,.175,w,.089,.391,t)
   shadow(w*.5,top+.476,.383,w,.42)
   if(id===75){
     marquee(d,2.515,2.822,2.081,75,color,900)
     for(let f of [-1,1])R(d+1.208*f,0,2.18,d+1.208*f,2.816,2.18,.022,ash,5)
     for(let i=0;i<13;i++)light(d+(i-6)*.181,2.598+.105*(i-6)**2/36,1.902,.034,[0xfb8268,0x86b5bf,0xa5c46d,0xf4c66c][i%4])
   }else if([77,83,101,109,115,119,122,217,219,223].includes(id)){
     marquee(w*.5,w-.116,2.787,.899,id,color)
   }
   if([83,94,116,118,130,132,211,215,223,235,241].includes(id))blade(id,min(w-.546,1.163),3.72,1.284,.616,color)
   if(id===83||id===100||id===223||id===215){
      let x=(door===0?1.49:.5)*unit
      B(x,1.125,.298,unit*.89,.939,.256,ash)
      tile(12,x,1.181,.433,unit*.79,.66)
      label(id===83?902:916,x,.756,.438,unit*.783,.106)
   }
   if([101,115,119,217,235,241].includes(id)){
      G(door===0?w-.86:.794,0,.841,-.211,()=>{
        for(let d of [-1,1])B(0,.524,.167*d,.594,1.069,.046,0x684830,0,-.276*d)
        tile(26,0,.581,.349,.456,.684)
      })
   }
 }
 function hallway(p,mode){
   const {w,head:h,depth:D,gap}=p,A=w*.5,hall=p.num===94
   B(0,-.089,-D*.5-.014,w-.018,.162,D-.028,hall?0x312b2e:0x948379)
   B(0,h+.025,-D*.5,w,.054,D,hall?0x201f22:0xc6b8a9)
   B(0,h*.5,-D,w,h,.09,mode)
   for(let s of [-1,1])B(A*s,h*.5,-D*.5,.067,h,D,mode)
   B(0,-.085,.5*gap,1.554,.175,gap+.317,0x908c7f)
   function poster(n,x,y,z,w,h,a=0){
    let u=n%2*.5,v=floor(n/2)*.25
    sprite(x,y,z,w,h,m.inside,u+.003,v+.003,u+.497,v+.247,a)
   }
   function bottle(x,y,z,col){
    B(x,y+.091,z,.078,.182,.078,col);B(x,y+.21,z,.037,.08,.037,col)
    P(x,y+.077,z+.041,.062,.076,pale)
   }
   poster(7,0,2.213,-.064,.324,.148,PI)
   B(0,(h+2.24)*.5,-.017,1.541,h-2.24,.083,mode)
   for(let s of [-1,1]){
     B(s*(A+.728)*.5,1.174,-.029,A-.728,2.348,.057,mode)
     B(s*.743,1.079,-.021,.059,2.172,.139,mode)
     B(s*A*.966,.088,-D/2,.076,.175,D,iron)
     for(let j=0;j<3;j++)poster(hall?1:0,s*(A-.041),h*.5,-D*(j+.5)/3,D/3,h,-s*H)
   }
   if(hall){
      // FRIGID's 45 seats on five stepped ranks, center aisle and exposed
      // brick, with a small side bar and the curtained crossover at the back.
      const wine=0x7b302b,deck=0x4a3032
      B(0,.148,-D+1.264,w-.093,.292,2.493,deck)
      B(0,.245,-7.292,w-.1,.031,.049,gold)
      poster(2,0,h*.491,-D+.058,w-.107,h*.95)
      for(let s of [-1,1]){
       for(let j=0;j<5;j++)B(s*(A-.113-j*.116),h*.5,-D+.225,h*.058,h,.228,j%2?0x4b1822:0x752b34,.35*s)
       for(let j=0;j<3;j++){
        let z=-3.331-j*2.137
        B(0,h-.116,z,w-.07,.089,.108,coal)
        B(s*1.427,h-.215,z,.153,.193,.254,iron,0,.36)
        P(s*1.427,h-.275,z-.123,.122,.101,j%2?0xffdea7:0xbc7ab3,PI,0,.1)
       }
      }
      for(let j=0;j<5;j++){
       let z=-3.756-j*.695,y=(4-j)*.063
       for(let s of [-1,1]){
        if(y)B(s*1.789,y*.5,z,2.117,y,.691,iron)
        let count=s===1?5:4
        for(let i=0;i<count;i++){
         let x=s*(.967+i*(count===5?.416:.498))
         B(x,y+.417,z,.387,.068,.391,wine)
         B(x,y+.665,z+.184,.391,.298,.057,0x543032,0,.117)
         for(let d of [-1,1])B(x+d*.162,y+.201,z,.028,.471,.03,0x817573,0,.529*d)
        }
       }
      }
      R(.227,.293,-8.138,.227,1.642,-8.138,.018,iron)
      R(.227,1.642,-8.138,.226,1.705,-8.293,.036,coal)
      R(.227,.293,-8.138,.227,.319,-8.138,.137,iron)
      B(-2.51,.523,-1.799,.653,1.046,1.877,0x553024)
      B(-1.716,.54,-1.912,.474,1.08,1.935,0x61392a)
      B(-1.716,1.117,-1.912,.543,.061,1.964,0x92532c)
      poster(4,-A+.061,1.651,-1.944,2.083,1.131,H)
      poster(6,-A+.069,2.363,-1.944,1.162,.373,H)
      for(let i=0;i<3;i++)bottle(-1.64,1.147,-1.181-i*.119,i===2?olive:0x8f4e23)
      for(let i=0;i<3;i++)G(A-.068,1.591,-.718-i*.933,-H,()=>show(i+3,0,0,0,.789,1.121))
   }else{
      // Street-facing banh mi counter tucked against the original stoop.
      poster(0,0,h*.5,-D+.054,w-.081,h)
      poster(3,0,h-.548,-D+.069,1.895,.897)
      B(0,.513,-D+1.561,w-.098,1.025,.702,0xab5827)
      B(0,1.051,-D+1.568,w-.065,.074,.756,0xd8c6a3)
      poster(5,0,.514,-D+1.923,w-.133,.901)
      label(96,0,.6,-D+1.936,1.019,.297)
      B(.348,1.159,-D+1.657,.43,.148,.408,ash)
      B(.348,1.308,-D+1.61,.389,.239,.098,coal,0,-.181)
      P(.348,1.299,-D+1.543,.327,.176,0x57716b,0,-.181)
      B(-.938,.532,-2.734,.467,1.062,3.572,0xab6039)
      B(-.937,1.075,-2.734,.535,.062,3.591,0xd3a565)
      for(let i=0;i<3;i++)G(-A+.062,1.715,-1.473-1.224*i,H,()=>tile(i===2?16:18,0,0,0,1.132,.974))
      for(let j=0;j<4;j++)bottle(-.717+j*.119,1.086,-5.149,[0xc03622,0x5f6844,0x49342b,0xe8ab42][j])
      for(let i=0;i<3;i++){
        const z=-1.487-i*1.121
        R(-.223,h,z,-.223,h-.304,z,.012,iron)
        B(-.223,h-.325,z,.237,.084,.197,0x924937)
        light(-.223,h-.369,z,.071,0xffeda7)
        let x=-.928
        B(x,1.108,z,.327,.025,.204,pale)
        B(x,1.161,z,.313,.087,.117,0xceb078)
        B(x+.011,1.192,z,.327,.026,.125,0x5c7631)
        B(x,1.221,z,.315,.048,.112,0xd2964a)
      }
      B(1.021,1.018,-3.715,.377,2.038,.946,0x878f81)
      G(.82,1.114,-3.715,-H,()=>poster(4,0,0,0,.828,1.613))
      for(let i=0;i<4;i++)B(-.763,.006,-.471-i*1.299,.013,.013,1.226,0x71655f)
      label(901,-.995,1.546,.069,.369,.155)
   }
 }
 function openFront(f){
   const p=f.room,{w,head:h,num,art:id}=p,A=w*.5,col=signage[id][1],t=f.t
   if(id===213)return rays(w,p)
   const bar=p.kind==='bar',hall=num===94,xe=num===96,D=p.depth
   const hem=hall?0xe7c9a9:bar?gold:f.bin%2?limestone:pale
   const mode=id===82||id===131?coal:bar?0x392d26:col
   const W=w+.139,signHeight=xe?.382:.449
   B(0,h+.5*signHeight,.149,W,signHeight,.287,col)
   B(0,h+signHeight,.16,W+.054,.07,.368,t)
   B(0,h,.175,W+.037,.076,.346,mode)
   label(id,0,h+signHeight*.509,.304,min(w-.081,signage[id][0].length*.422+.407),signHeight*.887)
   shadow(0,h+signHeight-.035,.342,W,.244)
   for(let s of [-1,1]){
     B(s*A,h*.5-.06,.133,.131,h+.12,.256,mode)
     P(s*A,h*.5+.097,.264,.021,h-.539,hem)
     B(s*A,.172,.122,.175,.383,.32,t)
     B(s*.757,1.133,.143,.087,2.274,.103,mode)
     P(s*.757,1.087,.197,.019,2.059,hem)
     B(s*.757,.172,.17,.1,.296,.085,t)
     if(!xe){
       let width=A-.787,m=s*(.787+width*.5)
       B(m,.198,.174,width-.078,.188,.119,mode)
       B(m,.331,.149,width-.028,.054,.252,t)
       P(m,.215,.236,width-.227,.014,hem)
       if(hall||bar){
        for(let y of [.556,.674])B(m,y,.153,width-.022,.027,.033,mode)
        for(let i=0,n=round(width/.305);i<n;i++)P(m+width*((i+.5)/n-.5),.612,.173,.021,.189,hem,0,0,.247)
       }
       if(hall){
         B(m,h*.5,.02,width,h,.091,coal)
         for(let i=0;i<2;i++){
           let a=m+(i-.5)*.931
           B(a,1.491,.095,.891,1.275,.154,0x805334)
           show((s===1?2:0)+i,a,1.491,.177,.824,1.217)
         }
       }
     }
   }
   B(0,2.228,.129,1.545,.069,.151,mode)
   if(!xe)plaque(f.angle?num:f.num,0,min(2.358,h-.122),.226)
   if(!p.manual){
     const openSide=((p.seed*2654435761^p.sign)&1)?-1:1
     const pane=(A-.789)/max(1,round((A-.789)/1.67))
     const x=-openSide*(.789+.5*pane)
     if(bar){
       B(x,1.535,.068,.695,.91,.047,0x4a3728)
       tile(30,x,1.535,.099,.644,.851)
       if(id===241||id===235)label(918,x,1.872,.112,.596,.117)
     }else if(id===82){
       // Automat pickup lockers on the First Avenue return.
       for(let q=0;q<3;q++)for(let a=0;a<2;a++){
          const u=x+(a-.5)*.507,v=.89+q*.367
          B(u,v,.119,.498,.359,.148,0x8b8d86)
          P(u,v,.197,.446,.303,0x253438)
          P(u,v+.093,.201,.081,.043,0xf4c46a)
          P(u,v-.094,.201,.216,.036,0xf0d5ac)
       }
     }else{
       B(x,1.437,.094,.491,.692,.044,t)
       tile(id===130?27:26,x,1.437,.124,.438,.641)
       if(id===130)label(902,x,1.75,.136,.427,.085)
     }
   }
   if(p.fromBank){
     // Restore the street-facing service desks, menus and blades over and
     // beside the new opening in their original local frame.
     if([217,219,223].includes(id))marquee(0,w+.162,min(2.787,h+.106),.899,id,col)
     if([211,215,223].includes(id))blade(id,-A+.983,3.72-p.rise,1.284,.616,col)
     if(id===223||id===215){
       const x=-A+1.487
       B(x,.968,.294,1.547,.647,.235,ash)
       tile(12,x,1.035,.418,1.411,.441)
       label(916,x,.748,.426,1.344,.102)
       B(x,1.308,.335,1.649,.062,.474,pale)
     }
   }
   if([85,110,122,126,131].includes(id))marquee(0,w+.04,min(2.829,h-.069),id===85?.737:1.064,id,col)
   if([94,130,235,241,920].includes(id))blade(id,-A+.137,h+.559,1.139,.579,col)
   if(id===241||id===235||id===85||id===217){
    G(A-.499,0,.786,-.223,()=>{
     for(let d of [-1,1])B(0,.516,.169*d,.537,1.077,.051,0x643927,0,-.274*d)
     tile(30,0,.542,.319,.454,.642)
     label(918,0,.879,.342,.498,.121)
    })
   }
   if(p.manual)hallway(p,mode)
 }
 function frontage(f,y){
   const p=f.room,A=p.w*.5,l=p.u-A,r=p.u+A
   if(p.num===96)basements(f,y)
   else{
    function filler(a,b,id){
      if(b-a<.09)return
      let w=b-a,x=(a+b)/2,t=f.t
      if(w>3.304){
       G(a,0,0,0,()=>storefront({...f,w,num:id},y))
      }else{
       B(x,y/2-.061,.085,w,y+.083,.169,t)
       if(w>.912){
        const d=min(1.206,w-.141)
        tile(28,x,1.19,.173,d,2.358)
        B(x,2.382,.174,d+.031,.082,.155,coal)
        tile(31,x,2.587,.183,d*.744,.315)
       }
      }
    }
    if(f.num===235){
      let mid=f.w*2/3
      filler(0,l);filler(r,mid,237);filler(mid,f.w,239)
    }else if(f.num===131){
      filler(0,l,125);filler(r,f.w,0)
    }else{
      filler(0,l,f.num===83?83:0);filler(r,f.w,0)
    }
   }
   G(p.u,p.rise,0,0,()=>openFront(f))
 }
 function baseLevel(f,y){
   if(f.room?.active)return frontage(f,y)
   if(f.num===80&&!f.angle)return theatre(f)
   if(f.num===213)return rays(f.w)
   if(f.sill)return basements(f,y)
   let shops=f.angle?[f.num]:f.num===235?[239,237,235]:f.num===131?[131,125]:[f.num]
   let w=f.w/shops.length
   for(let i=0;i<shops.length;i++)G(i*w,0,0,0,()=>storefront({...f,w,num:shops[i]},y))
 }
 function elevation(f){
   const {w,num,h,n,t,twin}=f,mid=w*.5
   const storyCount=num===38?2:n,lo=firstStory(f)
   const pitch=(h-lo-(twin?1.327:.647))/max(1,storyCount-1)
   const cols=twin?4:round(max(1,w/(f.angle?2.78:num===38?3.26:num===131?2.257:2.29)))
   const a=w/cols,ww=min(1.947,a*(num===38?.846:twin?.57:.546)),wh=min(3.194,pitch*.687)
   let trim=twin?0xbb916c:[122,126,115,119,131,132].includes(num)?limestone:f.bin%4===2?pale:t
   B(mid,h-.282,.124,w+.023,.377,.267,twin?0xb88564:t)
   if(!near){
      B(mid,lo*.444,.088,w-.302,lo*.886,.18,signage[num]?.[1]||t)
      if(east&&storyCount>1)east.bays(twin?2:f.bin%2,f.bin,mid,lo,w-.091,pitch*(storyCount-1),cols,storyCount-1)
      else for(let i=1;i<storyCount;i++)for(let j=0;j<cols;j++)P(a*(j+.5),lo+pitch*(i-.519),.059,ww,wh,0x343b3a)
      return
   }
   B(mid,h-.042,.196,w+.052,.106,.453,t)
   B(mid,h-.499,.133,w,.093,.297,t)
   if(!f.angle&&n>1){
      shadow(mid,h-.509,.123,w,.748)
      for(let i=0;i<cols;i++){
        if(twin||f.bin%2===0)for(let v of [-1,1])B(a*(i+.5+v*.39),h-.343,.212,.143,.372,.173,t)
        else P(a*(i+.5),h-.294,.268,a*.642,.227,ash)
      }
   }
   for(let i=1;i<storyCount;i++){
      let y=lo+pitch*(i-1)+pitch*.165
      if(twin||[122,126,115,119,131,132].includes(num)||num===104)B(mid,y-.239,.08,w-.01,.131,.132,trim)
      for(let j=0;j<cols;j++){
         let x=(j+.5)*a,v=twin?(num===98?7:3):(f.bin+i*2+j)%12
         let height=wh-(twin&&i===1?.286:0)
         if(east&&!twin&&(f.angle||v%3!==1))east.sash(f.bin+j*857+i*13,f.bin%4,x,y+height*.5,.036,ww,height)
         else tile(v,x,y+height*.5,.036,ww,height)
         if(!f.angle&&i>1&&!twin){
           P(x,y-.061,.177,ww+.24,.137,trim)
           P(x,y+.007,.09,ww+.24,.177,trim,0,-H)
           P(x,y-.129,.09,ww+.24,.177,trim,0,H)
         }else if(!f.angle||i===1)B(x,y-.061,.071,ww+.24,.137,.207,trim)
         if(twin&&i===1)arch(x,y+height,.129,ww,.428,.112,trim,9)
         else if(!f.angle&&(i===1||twin||n===4))B(x,y+height+.074,.067,ww+.218,.153,.18,trim)
         else P(x,y+height+.092,.073,ww+.211,.183,trim)
         if(twin){
           for(let d of [-1,1])B(x+d*(ww*.5+.107),y+height*.5,.059,.159,height,.138,0xa88769)
           B(x,y+height+.223,.122,.232,.288,.113,limestone)
           if(i>1){
             for(let l=-2;l<3;l++)P(x+l*.198,y+height+.195,.207,.122,.123,limestone)
           }
         }
         if(!f.angle&&r()<(twin?.33:.121)){
           P(x+.118,y+.112,.339,.598,.295,0xb2a98f)
           P(x+.118,y-.035,.155,.598,.368,0x8b8073,0,H)
           P(x+.118,y+.259,.155,.598,.368,0xc8bc9f,0,-H)
           for(let side of [-1,1])P(x+.118+side*.299,y+.112,.155,.368,.295,0xb2a98f,side*H)
           tile(20,x+.151,y+.122,.349,.411,.212)
         }
      }
   }
   if(twin){
     for(let i=0;i<5;i++){
       if(f.room?.active&&i===1)B(i*w/4,(lo+3.187)*.5,.102,.139,lo-3.187,.183,trim)
       else B(i*w/4,lo*.5,.102,.139,lo,.183,trim)
       B(i*w/4,h-.699,.098,.262,1.315,.211,trim)
     }
     arch(mid,h-1.332,.149,w*.427,.738,.188,0x9b715a,19)
     for(let i=-4;i<=4;i++){
       let a=i*.335
       B(mid+a,h-1.041,.166,.17,.661-.286*Math.abs(a),.103,limestone,0,0,-a*.47)
     }
   }
   if(!f.angle&&(twin||f.bin%3!==0&&n>=5||[44,55,75,80,94,97,213,217,235].includes(num))&&w>5){
     let N=w>14?2:1
     for(let i=0;i<N;i++){
       let x=(i+.5)*w/N
       if(num===80)x=w*.287
       const lift=num===213?.654:0
       escape(x,twin?3.256:min(3.06,w/N*.476),lo+.128+lift,pitch-lift/(storyCount-1),storyCount-1,twin?0x285a51:iron,i%2===0,twin)
     }
   }
   if(!f.angle&&num!==80&&f.bin%3!==1){
     let X=w-.208
     B(X,h*.5,.206,.069,h-.46,.083,ash)
     for(let i=1;i<n;i++)B(X,lo+(i-1)*pitch,.219,.106,.119,.105,t)
     if(f.bin%2===0){
       B(X-.106,.478,.269,.318,.206,.158,0x953a2b)
       for(let d of [-1,1])R(X-.106+d*.11,.48,.31,X-.106+d*.143,.48,.424,.058,gold,6)
     }
   }
   B(mid,lo-.046,.121,w-.012,.139,.213,twin?limestone:t)
   baseLevel(f,lo)
 }
 function lot(q){
   const f=q.elevations[0],height=grade(...street(f,f.w/2,0))
   block(q,height)
   if(lod===2)return
   if(east)G(0,height,0,0,()=>east.rim(q.p,q.h,q.n,q.bin,q.elevations.map(f=>f.edge),near))
   for(let edge of q.elevations)G(edge.x,height,edge.z,edge.a,()=>elevation(edge))
   if(!near||q.h<9)return
   const [x,z]=street(f,f.w*(.318+.061*(q.bin%5)),-4.42-(q.bin%7)*.634)
   if(!CityGeo.contains(q.p,x,z))return
   const tall=1+(q.bin%4)*.244
   G(x,height+q.h,z,f.a,()=>{
      B(0,tall*.5,0,1.716,tall,2.28,q.c)
      P(0,tall+.132,0,1.89,2.474,ash,0,-H)
      for(let d of [-1,1])P(0,tall+.064,d*1.237,1.89,.136,ash,d===1?0:PI)
      P(0,tall*.527,1.155,.987,tall*.716,0x4f4b42)
      for(let i=0;i<6;i++)P(0,tall*(.269+.093*i),1.172,.918,.039,0x938d80)
   })
   if(q.bin%3===0){B(x+1.34,height+q.h+.477,z,.568,.968,.576,0x8f5239);B(x+1.34,height+q.h+.986,z,.682,.111,.724,ash)}
 }
 function park(){
   const X=563.431
   function fence(z,d){
      let count=round((d-z)/2.255),step=(d-z)/count
      for(let i=0;i<count;i++){
        let Z=z+i*step,mid=Z+step*.5,y=grade(X,mid)
        G(X,y,mid,-H,()=>{
          B(0,-.038,0,step,.31,.318,0xa29986)
          B(0,.211,0,step,.052,.047,iron)
          B(0,1.322,0,step,.048,.053,iron)
          B(step*.5,.693,0,.061,1.618,.059,iron)
          for(let j=0;j<14;j++){
             let x=((j+.5)/14-.5)*step
             B(x,.802,0,.027,1.239,.027,iron)
             if(j%2===0)B(x,1.418,0,.04,.069,.039,iron)
          }
        })
      }
   }
   fence(-68,-4.29);fence(4.19,58.7)
   for(let Z of [-4.29,4.19]){
     let sign=Z<0?1:-1
     G(X,grade(X,Z),Z,-H,()=>{
       B(0,.732,0,.631,1.851,.678,0x654739)
       for(let i=0;i<19;i++)B(0,.05+i*.085,0,.637,.012,.689,0x9c8873)
       B(0,1.694,0,.719,.112,.752,0x766453)
       let xx=-sign*1.146
       B(xx,.92,.053,1.365,1.297,.055,0x372e26)
       for(let f of [-1,1]){
         B(xx+f*.659,.921,.089,.014,1.248,.016,pale)
         B(xx,.921+f*.617,.089,1.324,.018,.016,pale)
       }
       for(let [n,y,w,h] of [[908,1.309,1.174,.238],[909,1.045,1.041,.223],[910,.817,.713,.209],[911,.478,1.155,.115]])
         label(n,xx,y,.096,w,h)
       for(let i=0;i<5;i++){
         const a=i*.4*PI
         R(xx,.651,.098,xx+.087*sin(a),.651+.084*cos(a),.098,.019,pale,4)
       }
       // Entrance gates drawn open, behind the piers and clear of the path
       G(0,0,-1.683,sign*H,()=>{
         ironwork(0,.113,2.614,1.402,0,iron)
         B(0,.747,0,2.97,.05,.042,iron,0,0,.428)
         for(let f of [-1,1])B(f*1.313,.794,0,.056,1.603,.062,iron)
       })
     })
   }
   for(let i=0;i<42;i++){
      let z=-64+122*r(),x=X+1.21+1.598*r()
      if(z> -6.14&&z<7.64)continue
      let y=grade(x,z)
      for(let j=0;j<5;j++)shrub(x+r()-.5,y+.089+r()*.206,z+r()-.5,.69+.773*r())
   }
 }
 function apron(){
   for(let [x,z,u,v] of flags[j]){
     let n=max(1,Math.ceil((u-x)/6)),m=max(1,Math.ceil((v-z)/6))
     const plane=new T.PlaneGeometry(u-x,v-z,n,m);plane.rotateX(-H);plane.translate((x+u)*.5,0,(z+v)*.5)
     const p=plane.attributes.position
     for(let i=0;i<p.count;i++)p.setY(i,grade(p.getX(i),p.getZ(i))-.006)
     plane.computeVertexNormals();k.add(plane,k.shared.cityFlags||0xa69987);plane.dispose()
   }
 }
 G(b.x,0,b.z,b.ry,()=>G(-base,0,0,0,()=>{
    for(let q of buildings)lot(q)
    if(near){
      apron()
      if(j===2&&!L.tompkinsSquare?.gate)park()
    }
 }))
 if(near)for(let q of buildings)if(q.room?.active&&!q.room.manual)k.portals.build({room:q.room})
 panel.dispose();lamp.dispose()
}
for(let j=0;j<3;j++)register(j)
})()

