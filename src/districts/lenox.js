// Mount Morris Park. Local X east, Z downtown. See research/lenox.md.
// BIN, house number, street (1 Lenox, 2 Mt Morris), frontage quadrant,
// roof decimeters, floors, silhouette family, masonry, feature flags, shop.
;(()=>{
'use strict'
const rows={
120:[-98,77,92,68,-73.9487919341,40.8050219832,[[1057562,102,120,2,140,3,1,0,8],[1057563,106,120,2,138,3,1,0,0],[1057564,108,120,2,141,3,1,0,0],[1057565,110,120,2,141,3,1,0,8],[1057566,112,120,2,141,3,2,2,64],[1057567,116,120,2,142,3,2,2,64],[1057568,118,120,2,140,3,2,2,4],[1057569,120,120,2,139,3,2,2,4],[1057570,122,120,2,142,3,2,2,64],[1057571,126,120,2,145,3,2,2,4],[1057572,128,120,2,142,3,2,2,4],[1057573,134,120,2,135,3,0,0,8],[1057594,104,120,2,175,3,1,0,8],[1057595,114,120,2,145,3,2,2,64],[1057596,124,120,2,142,3,2,2,64],[1057597,136,120,2,135,3,0,0,8],[1057622,127,120,0,143,3,1,0,4],[1057623,125,120,0,148,3,1,0,70],[1057624,123,120,0,148,3,1,0,4],[1057625,121,120,0,148,3,1,0,3],[1057626,117,120,0,148,3,1,0,4],[1057627,115,120,0,136,3,1,0,66],[1057628,113,120,0,139,3,1,0,64],[1057629,111,120,0,139,3,1,0,66],[1057630,107,120,0,139,3,1,0,66],[1057631,103,120,0,235,6,5,3,5],[1057666,119,120,0,148,3,1,0,70],[1057667,109,120,0,139,3,1,0,66]]],
121:[-97.5,1.5,99,61,-73.9483543689,40.8056149329,[[1057634,102,121,2,138,3,1,0,0],[1057635,104,121,2,141,3,1,0,0],[1057636,108,121,2,141,3,1,0,2],[1057637,110,121,2,135,3,1,0,0],[1057638,112,121,2,167,4,1,0,0],[1057639,116,121,2,173,4,3,3,4],[1057640,120,121,2,175,4,1,0,4],[1057641,122,121,2,170,4,1,0,6],[1057642,124,121,2,170,4,1,0,6],[1057643,126,121,2,170,4,1,0,6],[1057644,128,121,2,170,4,1,0,6],[1057645,132,121,2,170,4,1,0,14],[1057646,134,121,2,141,3,1,0,6],[1057668,106,121,2,137,3,1,0,2],[1057669,118,121,2,173,4,3,3,1],[1057670,130,121,2,169,4,1,0,14],[1057684,101,121,0,183,3,1,0,0]]],
122:[-97.5,-85,95,62,-73.9478589832,40.8062967643,[[1057692,104,122,2,139,3,1,2,0],[1057715,133,122,0,164,4,3,3,69],[1057716,131,122,0,143,3,2,0,68],[1057717,129,122,0,146,3,1,0,68],[1057718,127,122,0,145,3,1,0,76],[1057719,123,122,0,143,3,1,0,76],[1057720,121,122,0,140,3,0,0,1],[1057721,119,122,0,140,3,0,0,12],[1057722,117,122,0,140,3,0,0,12],[1057723,113,122,0,140,3,0,0,4],[1057724,111,122,0,144,3,3,0,68],[1057725,109,122,0,144,3,3,1,70],[1057726,107,122,0,144,3,3,2,68],[1057727,103,122,0,149,3,3,1,76],[1057761,125,122,0,145,3,1,0,68],[1057762,115,122,0,140,3,0,0,1],[1057763,105,122,0,144,3,3,0,70]]],
Rodgers:[96,119,100,60,-73.9470208029,40.8038463661,[[1053234,91,119,0,139,3,1,0,0],[1053235,89,119,0,139,3,1,0,0],[1053236,85,119,0,138,3,1,0,0],[1053237,83,119,0,138,3,1,0,0],[1053276,50,120,2,138,3,1,0,14],[1053277,52,120,2,138,3,1,0,14],[1053278,54,120,2,144,3,1,0,14],[1053279,56,120,2,134,3,1,0,14],[1053280,60,120,2,141,3,1,0,14],[1053281,62,120,2,138,3,1,0,14],[1053282,66,120,2,140,3,1,0,14],[1053283,70,120,2,139,3,1,0,14],[1053284,72,120,2,139,3,1,0,14],[1053285,74,120,2,139,3,1,0,14],[1053286,78,120,2,143,3,1,0,14],[1053287,80,120,2,146,3,1,0,14],[1053288,82,120,2,144,3,1,0,14],[1053291,87,119,0,138,3,1,0,0],[1053292,81,119,0,138,3,1,0,0],[1053309,48,120,2,137,3,1,0,14],[1053310,58,120,2,135,3,1,0,14],[1053311,68,120,2,143,3,1,0,14],[1053312,76,120,2,139,3,1,0,14]]],
Kimball:[-185,79.5,92,65,-73.9497084056,40.8053810101,[[1057574,138,120,2,135,3,0,0,12],[1057575,140,120,2,135,3,0,0,0],[1057576,144,120,2,133,3,0,0,0],[1057577,146,120,2,133,3,0,0,5],[1057578,148,120,2,136,3,0,0,0],[1057579,152,120,2,133,3,0,0,8],[1057580,156,120,2,145,3,1,0,2],[1057581,158,120,2,141,3,1,0,66],[1057582,160,120,2,152,3,1,0,66],[1057583,164,120,2,148,3,1,0,64],[1057584,166,120,2,179,5,5,3,5],[1057598,142,120,2,135,3,0,0,0],[1057599,150,120,2,134,3,0,0,0],[1057600,154,120,2,145,3,1,0,66],[1057601,162,120,2,152,3,1,0,66],[1057610,159,120,0,138,3,0,0,0],[1057611,155,120,0,139,3,0,0,1],[1057612,153,120,0,139,3,1,0,64],[1057613,151,120,0,145,3,1,0,64],[1057614,147,120,0,139,3,1,0,0],[1057615,145,120,0,139,3,1,0,0],[1057616,143,120,0,139,3,1,0,0],[1057617,139,120,0,136,3,1,0,4],[1057618,137,120,0,140,3,1,0,4],[1057619,135,120,0,140,3,1,0,4],[1057620,133,120,0,143,3,1,0,4],[1057621,129,120,0,140,3,1,0,4],[1057662,157,120,0,140,3,0,0,72],[1057663,149,120,0,137,3,1,0,0],[1057664,141,120,0,139,3,1,0,4],[1057665,131,120,0,140,3,1,0,4]]],
South:[-5,78.5,112,141,-73.9478361636,40.8046052991,[[1053289,192,1,3,166,5,1,0,0],[1053290,188,1,3,130,3,1,0,129],[1053313,194,1,3,138,3,1,0,129],[1053314,190,1,3,163,5,1,0,129],[1053316,206,1,3,159,5,3,3,45],[1053317,208,1,3,169,4,3,3,44],[1053318,25,120,0,160,4,2,0,76],[1053343,24,121,2,160,4,1,0,70],[1053344,218,1,3,160,4,3,3,173],[1053345,216,1,3,154,3,3,0,173],[1053346,214,1,3,154,3,3,3,45],[1053347,210,1,3,154,3,3,0,44],[1053378,202,1,3,159,3,3,3,44],[1053386,212,1,3,154,3,3,3,44],[1057554,181,1,1,174,4,1,0,129],[1057555,183,1,1,167,4,1,0,129,"BELL 183 HAIR & SKIN"],[1057556,187,1,1,161,4,1,0,129,"ARCHER & GOAT"],[1057557,189,1,1,161,5,1,0,129,"IL CAFFE LATTE"],[1057558,191,1,1,168,5,1,0,129],[1057559,195,1,1,165,4,1,0,0],[1057560,197,1,1,171,4,1,0,0],[1057561,199,1,1,168,4,1,0,0],[1057591,103,119,0,131,3,1,3,72],[1057592,185,1,1,161,4,1,0,0],[1057593,193,1,1,165,4,1,0,129],[1057632,201,1,1,221,6,10,3,5],[1083963,196,1,3,130,3,1,0,129,"RISTORANTE SETTEPANI"],[1083964,196,1,3,159,5,1,0,129]]],
Shake:[-36.5,-224,23,16,-73.946430354,40.8071268572,[[1057790,100,124,2,153,4,15,3,5,"HARLEM SHAKE"]]],
Greco:[-188,-82.5,86,65,-73.9488117615,40.806671035,[[1057693,154,122,2,169,4,0,0,0],[1057694,156,122,2,169,4,0,0,0],[1057695,158,122,2,169,4,0,0,8],[1057696,162,122,2,174,4,0,0,8],[1057697,164,122,2,169,4,0,0,8],[1057703,152,122,2,166,4,0,0,1],[1057704,160,122,2,172,4,0,0,0],[1057705,161,122,0,143,3,3,0,76],[1057706,159,122,0,143,3,3,0,78],[1057707,157,122,0,141,3,0,0,68],[1057708,153,122,0,140,3,0,0,70],[1057709,151,122,0,142,3,0,0,78],[1057710,147,122,0,141,3,0,0,70],[1057711,145,122,0,174,3,0,0,70],[1057712,143,122,0,162,4,3,3,69],[1057713,139,122,0,166,4,3,3,69],[1057714,137,122,0,163,4,3,3,69],[1057756,165,122,0,177,4,1,3,74],[1057757,155,122,0,143,3,0,0,70],[1057758,149,122,0,141,3,0,0,70],[1057759,141,122,0,198,4,3,3,69],[1057760,135,122,0,163,4,3,3,69]]],
West121:[-195.5,1.5,97,67,-73.949370596,40.8060415552,[[1057647,136,121,2,142,3,3,0,4],[1057648,140,121,2,137,3,3,0,4],[1057649,142,121,2,137,3,3,0,4],[1057650,144,121,2,137,3,3,0,4],[1057651,146,121,2,164,4,0,0,0],[1057652,148,121,2,164,4,0,0,0],[1057653,152,121,2,169,4,0,0,0],[1057654,154,121,2,165,4,0,0,0],[1057655,158,121,2,148,3,0,0,68],[1057656,162,121,2,150,3,0,0,68],[1057657,164,121,2,144,3,0,0,4],[1057658,166,121,2,181,5,1,0,0],[1057659,168,121,2,181,5,1,0,0],[1057671,138,121,2,140,3,3,0,4],[1057672,150,121,2,165,4,0,0,1],[1057673,156,121,2,148,3,0,0,4],[1057674,160,121,2,144,3,0,0,4],[1057678,159,121,0,136,3,0,0,8],[1057679,155,121,0,139,3,0,0,8],[1057680,153,121,0,139,3,0,0,0],[1057681,151,121,0,139,3,0,0,0],[1057682,149,121,0,136,3,0,0,0],[1057701,157,121,0,139,3,0,0,8]]],
ParkNorth:[95,-121,96,62,-73.9456566655,40.8057424854,[[1053391,21,122,0,150,3,1,0,70],[1053392,19,122,0,147,3,1,0,70],[1053393,15,122,0,147,3,1,0,70],[1053394,13,122,0,144,3,1,0,70],[1053395,11,122,0,145,3,1,0,70],[1053396,7,122,0,142,3,1,0,70],[1053397,5,122,0,247,7,5,3,5],[1053398,22,2,1,241,7,5,3,5],[1053399,24,2,1,241,7,5,3,5],[1053400,26,2,1,149,3,0,0,8],[1053401,28,2,1,149,3,0,0,8],[1053402,29,2,1,143,3,0,0,8],[1053403,30,2,1,143,3,0,0,8],[1053404,4,123,2,142,3,1,0,0],[1053405,8,123,2,142,3,1,0,0],[1053406,10,123,2,143,3,1,0,0],[1053407,14,123,2,142,3,1,0,0],[1053408,16,123,2,142,3,1,0,0],[1053409,20,123,2,142,3,1,0,0],[1053410,22,123,2,142,3,1,0,0],[1053411,26,123,2,145,3,1,0,0],[1053412,28,123,2,173,4,3,3,36],[1053443,17,122,0,147,3,1,0,70],[1053444,9,122,0,148,3,1,0,70],[1053445,27,2,1,143,3,0,0,8],[1053446,2,123,2,172,3,1,0,0],[1053447,6,123,2,142,3,1,0,0],[1053448,12,123,2,143,3,1,0,0],[1053449,18,123,2,142,3,1,0,0],[1053450,24,123,2,142,3,1,0,0]]],
ParkTop:[97,-199.5,92,63,-73.9451863314,40.8063525396,[[1053420,23,123,0,212,5,1,0,0],[1053421,21,123,0,136,3,1,0,0],[1053422,19,123,0,136,3,1,0,0],[1053423,17,123,0,133,3,1,0,0],[1053424,15,123,0,254,6,5,3,5],[1053425,9,123,0,140,3,1,0,0],[1053426,7,123,0,140,3,1,0,0],[1053427,5,123,0,141,3,1,0,0],[1053428,3,123,0,140,3,1,0,0],[1053429,31,2,1,179,5,5,3,5],[1053430,32,2,1,174,4,1,0,0],[1053431,33,2,1,180,4,1,0,0],[1053432,34,2,1,180,4,1,0,0],[1053433,35,2,1,288,6,5,3,5]]],
ParkMid:[96.5,-40.5,91,63,-73.9461021526,40.8051014272,[[1053353,21,121,0,172,4,1,0,68],[1053354,19,121,0,177,4,1,0,68],[1053355,17,121,0,172,4,1,0,68],[1053356,15,121,0,172,4,1,0,68],[1053357,13,121,0,172,4,1,0,68],[1053358,11,121,0,181,4,1,0,68],[1053359,9,121,0,181,4,1,0,68],[1053360,7,121,0,181,4,1,0,68],[1053361,5,121,0,181,4,1,0,68],[1053362,3,121,0,181,4,1,0,68],[1053363,1,121,0,193,4,1,0,68],[1053364,11,2,1,220,5,3,3,100],[1053365,12,2,1,201,4,3,3,100],[1053366,13,2,1,198,4,3,3,100],[1053367,14,2,1,199,4,3,3,100],[1053368,15,2,1,258,4,14,3,5],[1053369,4,122,2,147,3,1,0,70],[1053370,6,122,2,147,3,1,0,70],[1053371,8,122,2,147,3,1,0,70],[1053372,10,122,2,147,3,1,0,70],[1053373,12,122,2,147,3,1,0,70],[1053374,14,122,2,146,3,1,0,70],[1053375,16,122,2,147,3,1,0,70],[1053376,18,122,2,154,3,1,0,70]]],
North:[-4,-160,140,142,-73.9464598855,40.8064808973,[[1053387,240,1,3,172,4,3,2,37],[1053388,242,1,3,176,5,3,3,165],[1053389,244,1,3,182,4,3,3,37],[1053390,248,1,3,179,4,3,3,37],[1053413,36,123,2,225,5,5,3,5],[1053414,260,1,3,137,3,1,0,129],[1053415,262,1,3,137,3,1,0,5],[1053416,264,1,3,137,3,1,0,129,"PASTITALIA"],[1053417,266,1,3,137,3,1,0,0],[1053418,268,1,3,137,3,1,0,129],[1053419,25,123,0,191,4,1,0,0],[1053438,276,1,3,294,7,5,3,5],[1053439,274,1,3,139,3,1,0,129],[1053440,272,1,3,137,3,1,0,385],[1053441,270,1,3,137,3,1,0,129],[1053442,246,1,3,182,4,3,3,37],[1053451,30,123,2,173,4,3,3,36],[1053452,32,123,2,211,4,3,3,36],[1057728,241,1,1,200,6,5,3,5],[1057729,243,1,1,177,4,1,0,68],[1057730,247,1,1,177,4,1,0,68],[1057731,249,1,1,177,4,1,0,68],[1057732,251,1,1,177,4,1,0,68],[1057733,255,1,1,177,4,1,0,68],[1057734,257,1,1,177,4,1,0,68],[1057735,259,1,1,176,4,1,0,68],[1057736,102,123,2,145,3,0,0,2],[1057737,104,123,2,140,3,1,0,2],[1057764,245,1,1,177,4,1,0,197],[1057765,253,1,1,177,4,1,0,68],[1057786,261,1,1,383,11,13,3,5],[1057787,269,1,1,138,3,1,0,5],[1057788,271,1,1,135,3,1,0,129],[1057789,275,1,1,135,3,1,0,129],[1057814,273,1,1,135,3,1,0,129]]],
Central:[4.5,-41,113,62,-73.9470532769,40.8055058899,[[1053348,220,1,3,171,4,1,0,72],[1053349,222,1,3,172,4,1,0,72],[1053350,224,1,3,175,4,1,0,72],[1053351,226,1,3,175,4,1,0,72],[1053352,228,1,3,174,4,1,0,201],[1053377,230,1,3,419,12,12,3,5],[1057685,225,1,1,168,3,11,3,5],[1057686,227,1,1,170,4,1,0,129,"SOTTOCASA PIZZERIA"],[1057687,229,1,1,173,4,1,0,5],[1057688,231,1,1,172,5,1,0,129,"HARLEMITE"],[1057689,235,1,1,172,4,1,0,129],[1057690,237,1,1,172,4,1,0,129],[1057691,239,1,1,171,4,1,0,129,"INDIAN SUMMER"],[1057702,233,1,1,172,4,1,0,0]]],
ParkSouth:[96.5,39,91,62,-73.946557458,40.8044747798,[[1053319,23,120,0,145,3,2,0,76],[1053320,21,120,0,142,3,2,0,76],[1053321,19,120,0,142,3,2,0,76],[1053322,15,120,0,141,3,2,0,76],[1053323,13,120,0,137,3,2,0,76],[1053324,11,120,0,140,3,2,0,76],[1053325,7,120,0,169,4,2,0,76],[1053326,5,120,0,169,5,2,0,76],[1053327,9,2,1,174,5,1,0,0],[1053334,10,2,1,250,7,5,3,5],[1053335,4,121,2,165,4,1,0,70],[1053336,8,121,2,169,4,1,0,70],[1053337,10,121,2,170,4,1,0,70],[1053338,12,121,2,171,4,1,0,70],[1053339,14,121,2,145,3,1,0,70],[1053340,16,121,2,144,3,1,0,70],[1053341,20,121,2,151,3,1,0,70],[1053342,22,121,2,157,3,1,0,70],[1053379,17,120,0,141,3,2,0,76],[1053380,9,120,0,169,5,2,0,76],[1053381,3,120,0,165,4,3,3,96],[1053384,6,121,2,169,4,1,0,70],[1053385,18,121,2,141,3,1,0,70]]]
}
const L=window.Landmarks||={},S=[-1,1],{sin,cos,PI:pi,abs,min,max,round,floor,hypot}=Math,H=pi*.5
const angle=.0649,NORTH=28.87661772938388
const ink=0x171c1d,iron=0x292729,cream=0xe7d3ab,chrome=0xc6c8c0,brass=0xcba268,red=0x962d25,maroon=0x602e2a,coal=0x383836,bronze=0x61442c,granite=0x82766d,verd=0x5c897f,ivory=0xffedc8,pine=0x1b4138
const tones=[
 [0x785140,0x8f6251,0xb28369,0x533835],
 [0xa17d67,0xb5937d,0xd3b397,0x674239],
 [0xa69b86,0xc3b299,0xdbcaaf,0x736355],
 [0x963f2e,0x9e634f,0xce946b,0x572f29],
 [0x84473a,0x7c503e,0xa47056,0x402625],
 [0x665553,0x846862,0xa28172,0x382a27]
]
const rot=(x,z,a)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
function to(f,x,z){const [u,v]=rot(x,z,f.ry);return [f.x+u,f.z+v]}
function from(f,x,z){return rot(x-f.x,z-f.z,-f.ry)}
const bounds=p=>[min(...p.map(t=>t[0])),min(...p.map(t=>t[1])),max(...p.map(t=>t[0])),max(...p.map(t=>t[1]))]
const lot=[-5.064,-15.763,17.98,0],entrance={id:'1057790',kind:'dining',label:'HARLEM SHAKE',name:'HARLEM SHAKE',title:'Harlem Shake',num:100,street:'W  124 Street',sign:2097,j:11,manual:true,landmark:true,seed:9214,
 x:-1142.5756318963772,z:-10411.18369057385,ry:-3.075168777464831,c:-.997794745341934,s:-.066375041755355,
 w:6.83361098558,depth:10.6,h:3.94,base:7.80544978955,y:7.85,head:3.63845,gap:0,
 walls:[[-5.06,-10.6,7.78,-9.74],[4.256,-10.3,7.78,-2.166],[-4.978,-10.03,-2.243,-2.817],[1.62,-9.98,6,-7.336],[1.925,-1.384,7.6,0]],
 staff:[{x:5.96,z:-3.54,ry:-H,y:0},{x:5.95,z:-6.55,ry:-H,y:0},{x:3.939,z:-3.78,ry:1.64,y:0,role:'order'},{x:-1.724,z:-6.145,ry:1.872,y:0,role:'browse'}]}
const signs=[],mark=s=>{let i=signs.indexOf(s);return i>=0?i:signs.push(s)-1}
const signsFixed=['HARLEM SHAKE','BURGERS   •   FRIES   •   SHAKES','HOT DOGS    •    FRIES','100   W 124 ST','SHAKES','ORDER HERE','PICK UP','MOUNT OLIVET BAPTIST CHURCH','ST. MARTIN’S','EPHESUS','ASCENSION','EBENEZER','FORMER STUDIO    /    JAMES VAN DER ZEE','LENOX AVENUE','DINER   /   124','BURGERS','FRIES   &   SIDES','SHAKES   &   FLOATS','MALCOLM X BLVD','WEST 124 ST']
signsFixed.forEach(mark)
const reserves=[]
// Observed roof colors in record order from roof-color.bin, NYC OTI 2024.
const roofs='dddad0cfcdc7d9d4c8dad6cba09d9dece7e0e6e1d8d4d1cd615c64d6d6c9dad8d1ede6e367676acbcac3ece8e2d3d0c9988e9da1908bddddd7c0babae2e0dadeddd5dbded8dfdfda636774d0cec6ccc5bfd5d1c8aca59ccfc7bfafaaa9eae6e1edeae3bfbcb5e4e3dbe3ded9ada9a8706e73f6f2e8585a639c9b9bd3cfc4eaeadfe8e7db979a97cfcece9ea097bab5afcdc4bcebe6d7d7d1ccd1cdc4cecfc6bdbcb4daddd5dad6d74e545dcfcbc1ddd4c9c8c0b356545dd2d0cfc2bcb8ccc2bcebeae0dcd9d566676debe8e0f1ebe5625f66f0eee4f1ede5f3f0ea6e6c6de2e0dbebe8e1a8a59ef1eee8f3ece38e888952515bf3ede5d9d4d0f2efe8dcd9d2e9e6dfdfdbd3d6d5c8e7e5dd615a61e9e5d9e5e3dad8d7ccd7d6cfaca5a2b8b4aeeae9e1b5ada8ece9dc696766deddd4e2dedcd9d6d2dad6cdd3c8bcddd8d2d6d4cecac3bdaca7a1ae9e94e0ded7a8a49edddcd2cecac2d1cecbcfcac492978bc3c5c3727a7edbd7d06b66709e9592d4d1c9dbd2cca2a1a5bcb9b68c8b8ca29f97b1aba6d3c7c568666dd5d3d25f5d66c1c3bdc2bcb66e6871716e77c9c6b9d5d0c9e1dbd4595764dfddd7c6c0b2d5cdc86e6f79e9e4dbdad6d0c4beb7ecebe3ede6e28b8883e9e6e0bab7b0afaba9e3d8caaca6acb9b9aeb2a9a5c9c3c17d7578b3b1a7d2ccc8e2ded15d5662f2eee4ada7a7d6d4c7ccc6bee2ded7e2ded7d4cfc7e4e3dca9a4a15c5865ddd6d2efeaddf3efe6e9e4dec0a89aa89d98d6d1c452556067636cddd5cbd2cdcad1cdc964646ed7d7cedad1c3cbcdc4e1ddd9dcd8cfb6b4afddded2a9a69d6b707bc0bcb65b5664595662304462c3c2bacacac4dbd6cebcb8b5dddacfcec6bad8d0c1dbd5ceb2b0a7e4e3dbdddbd2c5c0b6c7c5bdd7d4c95052638c8a89ded7cef0e7db646466dddad2c0bab455525b5e5a65353b4eccc5bbe9ded5b3aea4dbdad1e2e4da52505b918d8fc4c4bbeee9df585964e4ded8d8d7d0d1cec5e7e7ded0d2c5e1dfd8e9e5dfdfddd4e8e6dbd8d6ccdddcd257535adbd9d768686fb8b3b1c9c8c0dcdbd9aba29deeeae4afaca9edebe6dedad3c7c2b8a7a3adcccabfd5d2cde8dec9d1cfc475797fcecdc5c4c1b6cac5bfe2e2dbf5f2e29c9b949b9694e2dcd2aaa19ab2a499e8e3d9cfccc7bdb7b1969295bdbbbcdcd9d4565862d4d5d37b7a79c0b9b4e0dfd7efeae2dfdbd6c9c7bee8e3de62656d78767d51515ac5beb7aeadae9d9796ded7d1e0dbd48b7c785d5b66736c75878482bab7b976727bd3d1c9e4e0dbbbb8b1525560bbb8b3cdcbc4494a58b9b9b3e3e0dad9d6d1d6d2cfe4e2db918f8d8d86875b5a5b4a4a56e7e5dfccc8c2ebe5e0e3e4de71595fe7e3d8d1c7bfdcdcd4cfc8b3e4e3ddd1d0c4d7cebd'
let hexOffset=0
window.LenoxReserve=reserve=>{for(let args of reserves)reserve(...args)}
function frameFor(poly,dir){
 const ry=angle+dir*H,p=poly.map(x=>rot(...x,-ry))
 const [l,d,r,n]=bounds(p)
 let top=p.filter(q=>q[1]>n-2.07)
 if(top.length<2)top=p
 let [a,z,b]=bounds(top)
 // A continuous street edge controls the frontage, even if a much
 // wider rear wing extends around a row of other buildings (276 Lenox).
 // Fall back to the full extent only for a lone projecting bay.
 const run=p.some(([x,z],i)=>{
   const q=p[(i+1)%p.length]
   return min(z,q[1])>n-2.07&&abs(q[1]-z)<.12&&abs(q[0]-x)>max(4.5,(b-a)*.86)
 })
 if(b-a<2.9||!run&&b-a<(r-l)*.62){a=l;b=r}
 let [x,y]=rot((a+b)/2,n,ry)
 return {x,z:y,w:b-a,d:n-d,ry}
}
function roomLocal(b,x,z){return from(entrance,...to(b,x,z))}
for(const [zone,[ox,oz,w,depth,lon,lat,records]] of Object.entries(rows)){
 const name='lenox'+zone,shake=zone==='Shake'
 records.forEach(r=>{
   if(r[9])mark(r[9])
   mark(String(r[1]))
   // The source is already sunlit. Reduce bright swatches for the
   // second daylight pass in the renderer without crushing dark tar.
   const sample=parseInt(roofs.slice(hexOffset,hexOffset+6),16)
   const factor=1-.173*min(1,max(0,((sample>>8&255)-84)/152))
   r.paint=[16,8,0].reduce((q,t)=>q+(round((sample>>t&255)*factor)<<t),0)
   hexOffset+=6
 })
 const p=L[name]={bins:records.map(r=>''+r[0]),label:shake?'Harlem Shake':'Mount Morris Park',absoluteY:true,w,depth,lon,lat,north:NORTH,h:zone==='North'?50:zone==='Central'?44:30,walls:[],
   init(k,b){
     p.walls.length=0
     p.lots=[]
     if(shake){
       ;(k.landmarkRetail??=[]).push(entrance)
       p.walls.push([[-5.064,-15.763],[17.98,-15.763],[17.98,0],[7.73,0],[7.73,-10.59],[-5.064,-10.59]].map(t=>from(b,...to(entrance,...t))))
       p.walk=(x,z)=>{
         const [u,v]=roomLocal(b,x,z)
         if(u>=-6.229&&u<=-5.034&&v> -10.556&&v<.031)return entrance.y
         if(u> -5.04&&u<7.73&&v<=.128&&v> -10.55)return entrance.y
         return null
       }
       p.block=(x,z)=>{
         const [u,v]=roomLocal(b,x,z)
         if(u< -5.08||u>7.92||v> .278||v< -10.9)return false
         if(v>-.208)return abs(u)>.886
         if(v<-.592&&v> -2.341&&u< -4.049)return false
         if(u< -4.82||u>7.49||v< -10.32)return true
         return entrance.walls.some(([a,c,d,e])=>u>=a-.188&&u<=d+.188&&v>=c-.185&&v<=e+.185)
       }
       return
     }
     const strip={},treads=window.UptownSteps(p)
     for(const row of records){
       const [id,n,st,dir,dm,floors,kind,tone,bits,sign]=row,outline=b.members[id]
       if(!outline)continue
       // Both source and manifest are supported. Winding flips in the
       // survey-to-landmark conversion for a number of party walls.
       const area=outline.reduce((t,[x,z],i)=>{const [a,b]=outline[(i+1)%outline.length];return t+x*b-a*z},0)
       const poly=area>0?outline.slice().reverse():outline
       const f=frameFor(poly,dir)
       if(id===1053334){const t=to(f,2.552,0);f.x=t[0];f.z=t[1];f.w=6.132}
       Object.assign(f,{id,n,st,dir,h:dm*.1,floors,kind,tone,bits,sign,poly})
       f.y=k.height?.(f.x,f.z)??7
       f.paint=row.paint
       const front=poly.map(p=>from(f,...p)).filter(p=>p[1]> -2.34)
       f.recess=front.length?max(0,...front.map(t=>-t[1])):0
       f.stoop=kind<5&&!(bits&129)&&f.w>4.05
       f.door=(n%4<2?-1:1)*min(f.w*.307,(f.w-2.07)*.5)
       f.proj=f.stoop?min(3.16,st===1?2.76:3.13):kind>=10?1.72:bits&128?.18:kind<5?1.083:.28
       f.high=f.stoop?(bits&8?1.853:1.931):0
       if(f.proj>.55){
         let points=[[-f.w*.5,-.052],[f.w*.5,-.052],[f.w*.5,f.proj],[-f.w*.5,f.proj]].map(t=>from(b,...to(f,...t)))
         const [x,z,X,Z]=bounds(points)
         if(f.stoop){
            const X=f.door,R=min(1.62,f.w*.251)*.5,D=f.proj-.039
            const start=from(b,...to(f,X,0)),end=from(b,...to(f,X,D))
            treads(start,end,R*2+.124,f.high,f.y,11,.778)
            points.splice(3,0,...[[X+R,f.proj],[X+R,.027],[X-R,.027],[X-R,f.proj]].map(q=>from(b,...to(f,...q))))
         }
         if(kind<5)p.walls.push(points)
         const key=st+'_'+dir
         let a=strip[key]??=[x,z,X,Z]
         a[0]=min(x,a[0]);a[1]=min(z,a[1]);a[2]=max(X,a[2]);a[3]=max(Z,a[3])
       }
       p.lots.push(f)
     }
     for(const [x,z,X,Z] of Object.values(strip))if(X-x<6.9||Z-z<6.9)reserves.push([name,x-.194,z-.194,X+.194,Z+.194])
   },
   build(k,b,lod=0){build(k,b,p.lots,lod,shake,zone)}
 }
 if(shake)p.ignoreBins=['1057790']
}
const bank=new WeakMap()
function resources(k,lod){
 let m=bank.get(k.shared)
 if(!m){m={};bank.set(k.shared,m)}
 if(lod===2)return m
 if(!m.brick){
   m.brick=k.finish('redbrick');m.buff=k.finish('buffbrick');m.glass=k.finish('glass')
   m.stone=k.finish('limestone');m.gray=k.finish('concrete')
 }
 if(lod||m.atlas||typeof document==='undefined')return m
 const T=k.T
 // Historic wood sash, panelled entrance doors, basement grilles and tracery.
 const rand=k.rng(1986),mat=k.tex(1536,1536,g=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const line=(x,y,X,Y,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
   const circle=(x,y,r,c,w=0)=>{g.beginPath();g.arc(x,y,r,0,pi*2);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
   for(let j=0;j<48;j++){
     g.save();g.translate(j%8*192,floor(j/8)*256)
     const trim=['#bcaa97','#3e2b25','#ddd6c8','#302b26','#f2e7d1','#735549','#ded3ba','#615646'][j%8]
     const pane=(x,y,w,h,c)=>{rect(x-4,y-4,w+8,h+8,'#0d0f12');rect(x-3,y-3,w+5,h+4,c);rect(x,y,w,h,'#102127')}
     if(j<24){
       rect(0,0,192,256,'#31251f');rect(8,7,176,241,trim)
       for(let i=0;i<2;i++){
         let y=16+i*111
         pane(18,y,156,104,trim)
         const a=g.createLinearGradient(0,y,58,y+105)
         a.addColorStop(0,i?'#2a3239':'#64808f');a.addColorStop(1,i?'#242625':'#24343d')
         rect(19,y+1,154,102,a)
         rect(19,y+2,i?27:61,101,'#72655238')
         for(let n=0;n<3;n++){
           rect(27+n*55,y+47,29,43,'#0b1c2330')
           rect(29+n*55,y+49,23,21,'#c2cfcf0e')
         }
         if(j%3)rect(94,y,4,104,trim)
         if(j%5===0)rect(18,y+54,156,4,trim)
       }
       if(j%3===2||j%4===0){
         for(let s of S)for(let i=0;i<8;i++){
           const x=96+s*(41+4*i)
           line(x,16,x+s*8,226,i%2?'#e6dbbe7f':'#7c817375',6)
         }
       }
       const blind=rand()
       if(blind>.29){
         let d=22+floor(rand()*146)
         rect(19,17,154,d,blind>.61?'#beb39e':'#7c715f')
         for(let y=17;y<d+17;y+=5)rect(19,y,154,2,'#372f234c')
         rect(19,d+17,154,3,'#271e18a3')
         rect(19,d+20,154,4,'#22191642')
       }
       rect(13,119,166,8,trim);rect(14,126,162,4,'#09070576')
       for(let n=0;n<300;n++)rect(rand()*192,rand()*256,1,5,'#0203080d')
       rect(0,0,192,19,'#1d110f4f');rect(0,0,9,256,'#0a0a0a56')
     }else if(j<32){
       const wood=['#5b2a1a','#262327','#55362a','#184332','#643825','#8b291b','#342416','#432f26'][j%8]
       rect(0,0,192,256,'#211c19');rect(6,6,180,248,wood)
       pane(12,11,168,34,'#583021');rect(93,11,5,35,wood)
       rect(7,48,178,8,'#211411')
       for(let s of [0,86]){
         rect(11+s,55,83,197,'#ffffff15')
         rect(13+s,57,80,194,wood)
         pane(23+s,67,59,101,'#94593e')
         for(let i=0;i<5;i++)rect(23+s+13*i,69,1.8,97,'#ced1c04d')
         for(let n=0;n<2;n++){
           rect(20+s+n*33,180,30,56,'#141112')
           rect(22+s+n*33,183,26,51,'#967656')
           rect(23+s+n*33,185,25,49,wood)
         }
       }
       circle(87,155,5,'#d6ab63');circle(86,153,2,'#ffefa2')
       rect(53,176,38,4,'#c09250');rect(15,243,162,6,'#ad8a56')
     }else if(j<36){
       for(let i=0;i<6;i++){
         let x=16+i*32
         line(x,1,x,255,'#141717',4);line(x-1,1,x-1,255,'#616261')
         if(j%2){circle(x,83,15,'#1f211e',4);circle(x,188,15,'#141414',4)}
         else rect(x-6,114,12,19,'#1f1d1b')
       }
       for(let y of [11,59,210,245])rect(0,y,192,6,'#161919')
     }else if(j<40){
       for(let n=0;n<6;n++){
         let x=16+n*32
         rect(x-11,12,22,102,'#2b211b65');rect(x-8,22,15,58,'#f0dac390')
         rect(x-10,105,20,42,'#201a1542');circle(x,184,14,'#30201995');circle(x-3,181,10,'#efdabc68')
         circle(x-3,181,4,'#120b095e')
       }
     }else{
       rect(0,0,192,256,'#15212b')
       for(let x=0;x<200;x+=18)for(let y=0;y<270;y+=20){
         rect(x,y,16,18,['#2c4749','#1d3043','#846239','#5b2621','#263448','#494757'][floor(rand()*6)])
       }
       for(let x of [46,96,146]){
         rect(x,48,6,218,'#a8926f')
         circle(x+2,48,24,'#151a1c',8)
         circle(x+2,48,22,'#b39867',4)
       }
       for(let y of [99,179,244])rect(0,y,192,6,'#181b1c')
     }
     g.restore()
   }
 })
 m.atlas=new T.MeshStandardMaterial({map:mat,side:T.DoubleSide,roughness:.56,alphaTest:.13})
 // Daylight wash changes with viewing angle on sash glass alone.
 m.atlas.customProgramCacheKey=()=> 'Morris sash 1'
 m.atlas.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pane=fract(vMapUv*vec2(8.,6.));
     vec2 edge=min(pane,1.-pane);
     if(vMapUv.y>.5&&edge.x>.097&&edge.y>.069){
       float gleam=1.-abs(dot(normal,normalize(vViewPosition)));
       float blue=clamp((diffuseColor.b-diffuseColor.r)*7.+.21,.08,1.);
       outgoingLight+=vec3(.097,.129,.168)*(gleam*gleam+.041+.104*pane.y)*blue;
     }
     #include <opaque_fragment>
   `)
 }
 const blocks=k.tex(768,768,g=>{
   g.fillStyle='#fff';g.fillRect(0,0,768,768)
   for(let i=0;i<12;i++){
     let x= -floor(rand()*147),y=i*64
     while(x<768){
       const width=round(126+rand()*128),shade=round(235+rand()*19)
       g.fillStyle='rgb('+shade+','+(shade-2)+','+(shade-4)+')'
       g.fillRect(x,y,width,64)
       g.fillStyle='#190f0363';g.fillRect(x,y,width,1.4);g.fillRect(x,y,1.6,64)
       g.fillStyle='#ffffff74';g.fillRect(x,y+1.4,width,1.9)
       x+=width
     }
   }
   for(let i=0;i<3864;i++){
     const x=rand()*768,y=rand()*768
     g.fillStyle=i%3?'#55392909':'#281d1106'
     g.fillRect(x,y,rand()*25,rand()*68)
   }
   g.fillStyle='#280f0826'
   for(let i=0;i<6057;i++)g.fillRect(rand()*768,rand()*768,1.15,.97)
 })
 blocks.wrapS=blocks.wrapT=T.RepeatWrapping
 m.blocks=new T.MeshStandardMaterial({map:blocks,vertexColors:true,roughness:.819})
 const labels=k.tex(1536,1536,g=>{
   g.scale(2/3,.75)
   signs.forEach((s,i)=>{
     const tiny=i>=20&&/^\d+$/.test(s)
     const x=i%6*384,y=floor(i/6)*48
     const fg=i===0?'#fbf3dc':i<7||i>13&&i<18?'#203f36':'#f2dfb7'
     g.fillStyle=i===0?'#224b3e':i<7||i>13&&i<18?'#faf3d3':tiny?'#30231d':'#252725'
     g.fillRect(x,y,384,48)
     g.textAlign='center';g.textBaseline='middle'
     g.font=tiny?'bold 42px Georgia':i===0?'italic 900 43px Georgia':i>=7&&i<=14?'bold 30px Georgia':'bold 33px Arial'
     g.fillStyle=fg
     g.fillText(s,x+192,y+25,tiny?179:361)
   })
 })
 m.sign=new T.MeshBasicMaterial({map:labels})
 return m
}

function build(k,b,rows,lod,diner,zone){
 const {T,box:B,plane:P,group:G,rod:R}=k,far=lod===2,near=lod===0,m=resources(k,lod)
 const flat=new T.PlaneGeometry(),uv=flat.attributes.uv,mx=new T.Matrix4(),euler=new T.Euler(),size=new T.Vector3()
 const tone=new T.Color(),faceQuad=new T.PlaneGeometry()
 const dressed=near?window.UptownDetail(k):null
 faceQuad.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 function ashlar(x,y,z,w,h,color,pitch=.49,ry=0,off=0){
   if(!near||!m.blocks){P(x,y,z,w,h,color,ry);return}
   const a=faceQuad.attributes
   tone.set(color).multiplyScalar(1.173)
   for(let i=0;i<4;i++){
     a.color.setXYZ(i,tone.r,tone.g,tone.b)
     a.uv.setXY(i,off+(i%2)*w/(pitch*12),i>1?0:h/(pitch*12))
   }
   mx.makeRotationY(ry).scale(size.set(w,h,1)).setPosition(x,y,z)
   k.add(faceQuad,m.blocks,mx)
 }
 function tile(i,x,y,z,w,h,sign=false,a=0,rx=0,rz=0){
   const tex=sign?m.sign:m.atlas
   if(!near||!tex){
     if(!sign&&i<32)P(x,y,z,w,h,0x39454a,a,rx,rz)
     return
   }
   const cols=sign?6:8,width=1536/cols,height=sign?36:256,u=i%cols*width,v=floor(i/cols)*height
   for(let t=0;t<4;t++)uv.setXY(t,(u+(t%2?width-1.5:1.5))/1536,1-(v+(t>1?height-1.5:1.5))/1536)
   mx.makeRotationFromEuler(euler.set(rx,a,rz,'YXZ')).scale(size.set(w,h,1)).setPosition(x,y,z)
   k.add(flat,tex,mx)
 }
 function label(s,x,y,z,w,h,a=0){
   if(!near||!m.sign)return
   const i=typeof s==='number'?s:signs.indexOf(s)
   if(i>=0)tile(i,x,y,z,w,h,true,a)
 }
 function surface(points,indices,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices)
   k.add(g,material)
 }
 function fan(x,y,z,r,inner,c,start=0,end=pi,n=12){
   const pts=[],indices=[]
   for(let j=0;j<=n;j++){
     const a=start+(end-start)*j/n,v=cos(a),u=sin(a),t=j*2
     pts.push(x+inner*v,y+inner*u,z,x+r*v,y+r*u,z)
     if(j)indices.push(t-2,t-1,t+1,t-2,t+1,t)
   }
   surface(pts,indices,c)
 }
 function peak(x,y,z,w,h,d,c){
   const a=x-w*.5,b=x+w*.5
   surface([a,y,z,b,y,z,x,y+h,z,a,y,z-d,b,y,z-d,x,y+h,z-d],[0,1,2,3,5,4,0,2,5,0,5,3,2,1,4,2,4,5,0,4,1,0,3,4],c)
 }
 function spire(x,y,z,r,h,c,n=8){
   const pos=[x,y+h,z],idx=[]
   for(let i=0;i<n;i++){
     const a=(i+(n===4?.5:0))*2*pi/n
     pos.push(x+cos(a)*r,y,z+sin(a)*r)
     idx.push(0,(i+1)%n+1,i+1)
   }
   surface(pos,idx,c)
 }
 function shell(f,h,shade,roof=granite){
   const p=f.poly,l=p.length
   let pos=[],idx=[],lo=f.y-1.73,hi=f.y+h
   for(let j=0;j<l;j++){
     const [x,z]=p[j],[X,Z]=p[(j+1)%l]
     const d=hypot(X-x,Z-z)
     if(d<.069)continue
     let i=pos.length/3
     const a=.012*(X-x)/d,q=.012*(Z-z)/d
     pos.push(x+q,lo,z-a,X+q,lo,Z-a,X+q,hi,Z-a,x+q,hi,z-a)
     idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   surface(pos,idx,shade)
   const pts=p.map(([x,z])=>new T.Vector2(x,z))
   const data=T.ShapeUtils.triangulateShape(pts,[]).flatMap(([a,b,c])=>[a,c,b])
   surface(p.flatMap(([x,z])=>[x,hi,z]),data,f.paint||roof)
 }
 function reliefWindow(x,y,z,w,h,i,kind,trim,lip,cut,decor,rounded){
   if(!near){tile(i%24,x,y,z+.011,w,h);return}
   if(decor)dressed.boxwood(x,y,z+.011,w,h,i)
   else dressed.glass(x,y,z+.011,w,h,i)
   dressed.block(x,y-h*.5-.057,z+.186,w+.211,.128,.215,trim)
   const head=y+h*.5
   if(rounded){
     fan(x,head-.002,z+.022,w*.5+.043,0,0x273033,0,pi,8)
     fan(x,head-.003,z+.049,w*.5+.173,w*.5+.023,trim,0,pi,9)
     dressed.radial(x,head,z+.04,w*.497,w*.498,i%4?0x584c3d:0x383130,4)
     dressed.block(x,head+w*.5+.089,z+.136,.141,.219,.132,lip)
   }else if(!decor)dressed.face(x,head+.089,z+.084,w+.213,.147,trim)
   else{
     dressed.face(x,head+.114,z+.028,w+.261,.219,trim)
     dressed.block(x,head+.231,z+.174,w+.325,.076,.195,lip)
     if(kind===0){
       for(let s of S)P(x+s*w*.52,head+.065,z+.056,.158,.282,cut)
       P(x,head+.139,z+.047,w*.54,.054,cut)
     }else{
       P(x,head+.113,z+.043,w*.249,.168,lip)
       if(kind===3)peak(x,head+.274,z+.087,w+.186,.23,.124,trim)
     }
   }
   if(decor)for(let s of S){
     P(x+s*(w*.5+.052),y,z+.033,.113,h+.078,trim)
     P(x+s*(w*.5+.016),y,z+.043,.049,h-.017,cut)
   }
 }
 function staircase(f,x,y,z,shade,trim,cut){
   const wide=min(1.62,f.w*.251),edge=wide/2,depth=f.proj-.095,platform=.722
   const count=10,run=(depth-platform)/count,rise=y/(count+1)
   for(let j=0;j<=count;j++){
     const top=y-j*rise,front=platform+j*run
     dressed.step(x,top,z+front,wide,rise,j?run:platform,shade,f.id+j,j===count?.586:0)
   }
   dressed.step(x,.007,z+depth+.173,wide,.078,.182,shade,f.id,.483)
   const theta=Math.atan2(y-rise,depth-platform)
   for(let s of S){
     const X=x+s*(edge+.067),d=depth-platform,w=.174
     const pos=[X,-.51,z,X,y+.082,z,X,y+.082,z+platform,X,rise+.09,z+depth,X,-.51,z+depth]
     surface(pos,s>0?[0,2,1,0,3,2,0,4,3]:[0,1,2,0,2,3,0,3,4],shade)
     B(X,y*.543,z+platform*.5,w,y*1.29,platform,shade)
     const metal=f.bits&8
     const a=metal?iron:trim
     B(X,y+.396,z+platform*.5,.094,.109,platform+.069,a)
     B(X,y*.5+.154,z+(depth+platform)*.5,w,.217,hypot(d,y-rise)+.119,shade,0,theta)
     B(X,y*.5+.876,z+(depth+platform)*.5,metal?.062:w,.105,hypot(d,y-rise)+.21,a,0,theta)
     if(metal){
       dressed.scroll(X,y+.139,z+platform,rise+.139,z+depth,.654,m.atlas,f.id)
       P(X,.47+rise*5,z+platform+.5*d,.043,.802,iron)
     }else{
       for(let j=1;j<8;j++){
         const y0=.56+(y-rise)*(1-j/8)
         P(X,y0,z+platform+j*d/8,.117,.784,trim,H)
         P(X,y0,z+platform+j*d/8+.029,.104,.784,trim)
       }
     }
     for(let [v,Y] of [[platform,y],[depth,rise]]){
       const w0=metal?.124:.244
       dressed.block(X,Y+.38,z+v+w0*.5,w0,.923,w0,a)
       dressed.block(X,Y+.86,z+v+w0*.66,w0*1.34,.112,w0*1.32,metal?ink:trim)
       if(!metal){
          P(X,Y+.394,z+v+.128,.147,.557,cut)
          dressed.face(X,Y+.394,z+v+.131,.121,.515,a)
          dressed.block(X,Y+.039,z+v+.147,.286,.217,.294,trim)
       }
     }
   }
 }
 function entryWay(f,x,style,body,trim,lip,cut){
   const w=min(1.327,f.w*.227),st=f.stoop,h=st?2.469:2.671,y=st?f.high:.193
   // Keep the face of the plinth proud of the stair cheek wherever
   // their side planes would otherwise coincide on the same landing.
   const cheek=min(1.62,f.w*.251)*.5+.154,edge=w*.5+.2315
   const baseWidth=st&&abs(edge-cheek)<.012 ? .239+2*(cheek-edge+.016) : .239
   const roundDoor=style===2||style===3||f.bits&4
   tile(24+f.n%8,x,y+h*.5,.097,w,h)
   dressed.hardware(x,y,.112,w,h,f.id)
   if(!st)B(x,.005,.297,w+.577,.405,.587,trim)
   P(x,y-.021,.152,w+.279,.137,cut)
   for(let s of S){
     const a=x+s*(w/2+.112)
     B(a,y+h*.5,.137,.213,h+.081,.256,body)
     dressed.block(a,y+.157,.335,baseWidth,.326,.308,trim)
     dressed.block(a,y+h-.067,.329,.317,.246,.289,trim)
     P(a,y+h*.5,.272,.061,h-.65,lip)
   }
   if(roundDoor){
     fan(x,y+h,.128,w/2+.046,.001,0x252728)
     fan(x,y+h,.151,w/2+.314,w/2+.029,trim)
     fan(x,y+h,.172,w/2+.275,w/2+.241,lip)
     for(let j=1;j<4;j++)P(x+cos(j*pi/4)*w*.25,y+h+sin(j*pi/4)*w*.25,.182,.039,w/2,brass,0,0,j*pi/4-H)
     B(x,y+h+w*.5+.21,.155,.231,.34,.32,lip)
   }else{
     dressed.block(x,y+h+.191,.233,w+.646,.373,.241,trim)
     dressed.block(x,y+h+.429,.465,w+.791,.113,.467,lip)
     if(style===1||style===4)peak(x,y+h+.48,.266,w+.72,.368,.26,body)
     tile(37,x,y+h+.158,.244,w+.171,.262)
   }
   label(''+f.n,x,y+h-.217,.118,.678,.141)
   B(x+w*.724,y+1.053,.25,.169,.311,.159,iron)
   P(x+w*.724,y+1.087,.343,.119,.166,brass)
   if(st)staircase(f,x,y,.056,body,trim,cut)
 }
 function gate(f,body,trim,cut){
   const x=f.door,w=f.w,s=x>0?-1:1
   const outside=s*(w*.5-.059),inside=x+s*.993,d=abs(inside-outside)
   if(d<.43)return
   const center=(outside+inside)*.5,z=f.proj-.078
   B(center,-.05,z,d,.459,.178,body)
   const n=Math.ceil(d/1.293)
   for(let i=0;i<n;i++)tile(32+(f.id%4),center+((i+.5)/n-.5)*d,.587,z+.04,d/n,.89)
   B(center,1.037,z+.031,d,.056,.067,ink)
   for(let X of [inside,outside])B(X,.39,z,.081,1.436,.101,iron)
   if(f.stoop&&f.w>5.5){
     const X=inside+s*.48
     B(X,.508,.493,.603,.344,.371,iron)
     P(X,.503,.69,.281,.181,cut)
   }
 }
 function storefront(f,x,y,w){
   const palette=[pine,maroon,0x1a3029,ink,0x34313a,0x524028]
   const color=palette[f.n%palette.length]
   B(x,y+1.631,.109,w-.046,3.452,.213,color)
   if(!near)return
   const d=min(1.414,w*.248),shop=w-d-.44
   const door=x-w*.5+d*.5+.127,X=x+d*.5+.058
   tile(24+f.id%8,door,y+1.429,.223,d,2.677)
   const g=k.shared?.shopDepth
   if(g?.userData?.encode){
     const pane=new T.PlaneGeometry()
     pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
     g.userData.encode(pane,0,.29,2.711,shop,0,{x:0,w:shop,h:2.79,j:f.sign?11:8,seed:f.id})
     k.add(pane,g,mx.makeScale(shop,2.421,1).setPosition(X,y+1.5,.255))
   }else P(X,y+1.5,.255,shop,2.421,m.glass)
   for(let s of S){
     B(x+s*(w*.5-.109),y+1.398,.184,.148,3.359,.236,iron)
     B(X+s*shop*.171,y+1.5,.272,.046,2.49,.051,color)
   }
   B(x,y+2.793,.26,w-.073,.082,.284,brass)
   B(x,y+3.346,.217,w-.024,.109,.375,iron)
   if(f.sign)label(f.sign,x,y+3.042,.231,min(w-.35,max(2.78,f.sign.length*.286)),.416)
   else label(''+f.n,door,y+3.046,.231,.93,.239)
   if(f.bits&256)label(12,x,y+1.888,.307,w*.63,.341)
   if(f.id%3!==1){
     const shade=[0x81493a,0x174037,0x252927,0xb9906b][f.id%4]
     B(x,y+2.672,.719,w-.237,.054,1.228,shade,0,.289)
     B(x,y+2.377,1.294,w-.244,.215,.05,shade)
     P(x,y+2.304,1.329,w-.262,.031,cream)
   }
 }


 function house(f){
   const {kind:t,n,w,h,bits}=f,isRow=t!==5,retail=bits&128
   let pick=f.tone
   if(!pick&&f.id%8===0)pick=5
   else if(f.tone===3&&f.id%6===0)pick=4
   const [body,trim,lip,cut]=tones[pick]
   shell(f,h,body,f.id%2?0x858078:0x736e68)
   if(far)return
   // Rear windows follow the longest exposed return. Short projecting
   // service wings get their own width rather than a row spanning open air.
   for(let i=0;i<f.poly.length;i++){
     const [x,z]=f.poly[i],[X,Z]=f.poly[(i+1)%f.poly.length],d=hypot(X-x,Z-z)
     if(d<2.4)continue
     const a=Math.atan2(z-Z,X-x)
     if(cos(a-f.ry)>-.936)continue
     G((X+x)*.5,f.y,(Z+z)*.5,a,()=>{
       const n=max(1,min(7,round(d/2.41))),sy=(h-.754)/f.floors
       for(let j=0;j<f.floors;j++){
         const y=.13+sy*(j+.5)
         for(let c=0;c<n;c++)tile((c+j+f.n)%24,((c+.5)/n-.5)*d,y,.022,min(1.012,d*.41),min(1.657,sy*.517))
       }
       P(0,h-.214,.019,d-.034,.231,cut)
     })
   }
   if(f.w>4.48&&f.d>10.88&&f.kind<5){
     G(f.x,f.y+h,f.z,f.ry,()=>{
       const x=f.id%2?.648:-.617,z=-3.196-(f.n%4)*1.726
       B(x,.068,z,1.45,.181,1.816,coal)
       B(x,.261,z,1.271,.283,1.625,f.id%4===0?0x514c48:0x878787)
       if(near){
         P(x,.427,z,1.004,1.373,f.id%3===0?0xb7b0a7:0x3c3c3a,0,-H)
         B(x,.438,z,.059,.065,1.562,chrome)
         for(let s of S)B(s*(f.w*.5-.138),.132,-4.23,.172,.312,8.149,0x665553)
       }
     })
   }
   G(f.x,f.y,f.z,f.ry,()=>{
     const floors=min(f.floors,max(2,floor(h/2.852)))
     const mansard=!!(bits&32)
     const first=retail?3.493:f.stoop?f.high:0
     const no=floors-(retail?1:0)
     const pitch=(h-first-.648)/no
     const bays=isRow&&w<8.3?3:max(3,min(14,round(w/2.219)))
     const span=w/bays
     const face=(f.tone===3?m.brick:body)
     const front=w-.047
     if(front<1)return
     if(f.recess>.146){
       const d=f.recess+.131
       B(0,h*.5-.342,-d*.5,front-.036,h+.633,d,body)
     }
     if(near&&f.tone!==3)ashlar(0,h*.5-.562,.025,front,h+1.073,face,.538,0,(f.id*13%41)*.0625)
     else P(0,h*.5-.562,.025,front,h+1.073,near?face:body)
     if(!near){
       for(let l=0;l<no;l++)for(let j=0;j<bays;j++)P(span*(j-(bays-1)*.5),first+(l+.5)*pitch,.061,span*.537,pitch*.539,0x273239)
       P(0,h-.204,.114,front,.382,cut)
       if(retail)P(0,1.603,.071,front,3.309,iron)
       else P(f.door,first+1.018,.097,span*.657,2.22,iron)
       return
     }
     // Deep areaway with iron railings, dressed stone and basement grilles.
     if(!retail){
       B(0,-.126,.103,front,.605,.261,cut)
       if(f.stoop){
         dressed.face(0,.976,.087,front,1.841,trim,.655,1.147)
         B(0,f.high,.091,front,.181,.216,lip)
         for(let l=0;l<4;l++)P(0,.357+.394*l,.1,front,.022,cut)
         for(let j=0;j<bays;j++){
           const x=(j-(bays-1)*.5)*span
           if(abs(x-f.door)<1.017)continue
           const d=min(1.09,span*.674)
           dressed.glass(x,1.071,.114,d,.973,f.id+j)
           tile(33,x,1.064,.163,d,.974)
           P(x,1.614,.131,d+.146,.088,lip)
         }
         gate(f,body,trim,cut)
       }
       entryWay(f,f.door,t,body,trim,lip,cut)
     }else storefront(f,0,0,w)
     // Full-length string courses and individually framed bays. Window shapes
     // follow the order of the façades instead of randomizing each window.
     for(let l=0;l<no;l++){
       const level=first+l*pitch,dorm=mansard&&l===no-1
       const arch=!dorm&&l<2&&(t===2||!!(bits&4)&&t!==0&&l===0)
       const hh=min(l===0?2.371:2.235,pitch*(arch?.525:.604))
       const cy=level+.521+hh*.5
       if(dorm){
         B(0,level+pitch*.5,.113,w-.046,pitch+.323,.232,coal)
         B(0,level,.196,w-.024,.248,.541,cut)
       }else if(l===1||t===0&&l>0){
         if(l===1)B(0,level+.195,.129,front,.117,.248,trim)
         P(0,level+.046,.067,front,.046,lip)
       }
       if(bits&64&&l===0){
         for(let j=1;j<8;j++)P(0,level+j*.427,.037,w-.119,.027,cut)
       }
       for(let j=0;j<bays;j++){
         const x=(j-(bays-1)*.5)*span,ww=min(1.288,span*(dorm?.467:.561))
         if(!retail&&!l&&abs(x-f.door)<1.107)continue
         const bay=bits&2&&l===1&&j===1&&bays===3
         const z=dorm?.352:bay?.455:.066
         if(bay||dorm){
           // Recess the dormer cheek behind the glazing and dressed
           // lintel. The old front face buried the glass and left 0.5 mm
           // between its stone and the lintel above.
           B(x,cy,z*.5-.077,ww+.371,hh+.655,z+.135,trim)
           if(dorm)peak(x,cy+hh*.5+.259,z+.046,ww+.515,.418,z+.052,body)
         }
         reliefWindow(x,cy,z,ww,hh,f.id+j+l*7,t,trim,lip,cut,l<=1&&!dorm,arch)
         if(l===1&&t===1)tile(38,x,cy-hh*.5-.303,z+.087,ww+.106,.321)
         if(!dorm&&l===1&&j===0&&f.id%7===0){
           B(x,cy-hh*.5+.141,z+.213,.707,.418,.45,0xb4b1a6)
           for(let i=0;i<5;i++)P(x,cy-hh*.5+.071+.046*i,z+.45,.548,.025,0x414544)
         }
       }
     }
     if(!(bits&16)){
       const cornice=t===3?iron:cut
       B(0,h-.449,.121,front,.472,.265,cornice)
       B(0,h-.165,.243,w-.032,.153,.592,trim)
       B(0,h+.014,.213,w-.014,.188,.641,cornice)
       for(let j=0;j<bays;j++)tile(36+(n%3),(j-(bays-1)*.5)*span,h-.449,.274,span-.012,.395)
       for(let s of S)B(s*(w*.5-.159),h-.428,.245,.229,.693,.483,cornice)
     }else B(0,h-.099,.079,w-.131,.233,.193,cut)
     if(t===3&&f.st===2||t===3&&n%7===0)peak(0,h,.379,w*.701,1.681,2.944,body)
     if(f.st===2&&n===11){
       const x=-w/2+1.611
       R(x,h-2.077,-1.367,x,h+1.106,-1.367,1.747,m.brick,8)
       spire(x,h+1.093,-1.367,1.923,4.484,coal)
       R(x,h+5.528,-1.367,x,h+6.14,-1.367,.051,iron,6)
     }
     if(f.d>9&&w<9&&!(f.st===1&&[227,228,229,231].includes(n))){
       const side=n%4<2?-1:1,px=side*(w*.5-.733)
       B(px,h+.357,-5.423,.693,1.098,.913,0x824b38)
       B(px,h+.952,-5.423,.763,.156,1.037,0x807978)
     }
   })
   // A number of ornate row-end walls are broken into wall stones and
   // shallow oriel projections by the survey. Treat the elevation as one run.
   if((f.st===1&&[220,240].includes(n))||f.st===2&&[10,11,31].includes(n)){
     const wing=frameFor(f.poly,f.st===2&&n===10?2:0)
     const wd=wing.w,ct=max(4,round(wd/3.09)),d=wd/ct,step=(h-.47)/f.floors
     G(wing.x,f.y,wing.z,wing.ry,()=>{
       B(0,h*.5-.363,-.616,wd-.103,h+.698,1.267,body)
       if(t===5||pick===3)P(0,h*.5-.422,.031,wd-.049,h+.674,m.brick)
       else ashlar(0,h*.5-.422,.03,wd-.073,h+.668,body,.538)
       B(0,h-.269,.122,wd-.058,.473,.418,cut)
       B(0,h-.042,.15,wd-.021,.102,.584,trim)
       B(0,.334,.115,wd-.036,.651,.255,trim)
       for(let l=0;l<f.floors;l++){
         const y=(l+.5)*step
         if(l>0)B(0,l*step+.238,.074,wd-.109,.116,.163,trim)
         for(let j=0;j<ct;j++){
           const x=(j-(ct-1)*.5)*d
           if(!j&&l===0&&n===10)continue
           const width=min(1.329,d*.515),ww=step*.568
           tile((n+l+j)%24,x,y,.079,width,ww)
           if(!near)continue
           B(x,y-ww*.5,.128,width+.324,.155,.31,trim)
           if(l===0&&n!==10){
             fan(x,y+ww*.5,.088,width*.5,0,0x303237)
             fan(x,y+ww*.5,.115,width*.5+.197,width*.5,trim)
           }else B(x,y+ww*.5+.099,.09,width+.359,.209,.174,lip)
         }
       }
       if(n===10){
         const x=-(ct-1)*.5*d
         tile(26,x,1.319,.274,1.848,2.5)
         B(x,2.734,.373,2.66,.254,.954,iron)
         label('10',x,2.741,.861,1.13,.187)
       }
     })
     return
   }
   // Windowed return on the street corner of taller volumes.
   if(t===5||f.st===2&&[9,10,11,31].includes(n)||f.st===1&&[220,240].includes(n)){
     for(let j=0;j<f.poly.length;j++){
       const [x,z]=f.poly[j],[X,Z]=f.poly[(j+1)%f.poly.length],wd=hypot(X-x,Z-z)
       if(wd<9.224)continue
       const a=Math.atan2(z-Z,X-x)
       if(abs(sin(a-f.ry))<.93)continue
       G((x+X)/2,f.y,(z+Z)/2,a,()=>{
         const bays=round(wd/3.44)
         P(0,h*.5,.019,wd-.083,h-.152,m.brick)
         B(0,h-.272,.131,wd,.296,.288,cut)
         for(let l=0;l<f.floors;l++){
           const y=(l+.5)*(h-.45)/f.floors
           for(let j=0;j<bays;j++){
             const x=((j+.5)/bays-.5)*wd
             tile((l+j+n)%24,x,y,.038,1.2,1.885)
             if(near)P(x,y-1.01,.065,1.433,.105,trim)
           }
         }
       })
     }
   }
 }
 function rose(x,y,z,r,base){
   fan(x,y,z,r,0,0x233744,0,2*pi,24)
   fan(x,y,z+.031,r+.192,r-.036,base,0,2*pi,24)
   fan(x,y,z+.045,.34*r,.261*r,base,0,2*pi,13)
   if(near)for(let i=0;i<12;i++){
     const a=i*pi/6
     P(x+cos(a)*r*.613,y+sin(a)*r*.613,z+.049,.086,r*.731,base,0,0,a-H)
     fan(x+cos(a)*r*.644,y+sin(a)*r*.644,z+.056,.14*r,0,i%2?0x803721:0x375e63,0,2*pi,6)
   }
 }
 function chapel(f){
   const type=f.kind,olivet=type===10,eben=type===11,martin=type===12,eph=type===13,asc=type===14
   const stone=martin?0x594441:olivet?0xbab3a9:asc?0x786d63:eben?0xa66b4b:0x716860
   const line=martin?0xa2785c:olivet?0xe8decd:asc?0xd4ac6b:eben?0x995e47:0xb29881
   const dark=martin?0x4d3d38:0x524b45
   const h=olivet?21.64:eben?10.77:martin?12.77:eph?14.391:20.511
   const wide=f.w,center=martin?2.935:eph?-4.65:0
   shell(f,h,stone,coal)
   function lancet(x,y,z,w,height,big=false){
     const radius=w*.5
     if(!near){P(x,y+height*.5,z,w,height,0x262d34);return}
     tile(big?41:42,x,y+height*.5,z,w,height)
     B(x,y-.126,z+.071,w+.322,.258,.374,line)
     for(let s of S)B(x+s*(radius+.078),y+height*.5,z+.029,.176,height+.189,.162,line)
     fan(x,y+height,z,radius,0,0x17222b)
     fan(x,y+height,z+.039,radius+.224,radius,line)
     fan(x,y+height,z+.055,radius+.099,radius+.027,dark)
     if(big)rose(x,y+height+.5*radius,z+.081,.336*radius,line)
   }
   function bell(x,z,w,y,sp,style){
     B(x,y*.5,z,w,y,w,stone)
     B(x,y-.471,z,w+.53,.613,w+.504,line)
     B(x,y+.166,z,w+.326,.268,w+.34,dark)
     spire(x,y+.114,z,w*.694,sp,style===1?verd:0x353940,style===1?4:8)
     if(far)return
     for(let s of S)for(let t of S){
       const X=x+s*(w*.5-.229),Z=z+t*(w*.5-.229)
       B(X,y*.5,Z,.582,y+1.145,.582,line)
       spire(X,y+.542,Z,.537,2.349,coal,4)
     }
     for(let j=0;j<4;j++)G(x,0,z,j*H,()=>{
       ashlar(0,y*.5,w*.5+.009,w-.406,y-.819,stone,.276)
       const n=w>4?3:2
       for(let i=0;i<n;i++)lancet((i-(n-1)*.5)*w*.681/n,y-5.831,w*.5+.024,w*.412/n,3.375)
       for(let Y of [h-.255,y-6.248,y-1.799])B(0,Y,w*.5+.084,w,.24,.279,line)
       if(near&&w>=4&&y-h>10.2){
         for(let i=0;i<2;i++)lancet((i-.5)*w*.379,h+1.225,w*.5+.023,w*.189,min(3.631,y-h-9))
         for(let v of [-1,1]){
           B(v*w*.36,y*.5,w*.49,.274,y-.48,.728,line)
           B(v*w*.368,y-.184,w*.495,.593,.665,.977,line)
         }
         if(style===1)for(let v of [-1,0,1])lancet(v*1.8,3.662,w*.5+.037,1.122,5.76)
       }
     })
   }
   G(f.x,f.y,f.z,f.ry,()=>{
     B(0,h*.5-.43,-1.972,wide-.09,h+.811,3.901,stone)
     if(!far)ashlar(0,h*.5-.319,.032,wide-.121,h+.442,stone,olivet?.624:.261)
     if(olivet){
       B(0,h-.58,-.19,wide+1,1.042,2.109,line)
       if(!far){
         B(0,17.164,.113,wide-.11,2.146,.647,stone)
         B(0,16.115,.354,wide+.235,.443,1.081,line)
         for(let j=-1;j<=1;j++){
           const x=j*5.54
           tile(j===0?26:27,x,3.058,.142,3.678,4.675)
           tile(45,x,10.121,.123,3.66,7.761)
           B(x,6.1,.237,4.41,.487,.507,iron)
         }
         for(let j=0;j<4;j++){
           const x=(j-1.5)*5.493
           R(x,1.025,.628,x,15.46,.628,.891,line,near?14:6)
           B(x,1.69,.588,2.165,1.172,2.074,stone)
           B(x,15.57,.649,2.281,.93,1.949,line)
           if(near)for(let n=0;n<8;n++)P(x+.831*sin((n-3.5)*.345),8.931,.634+.90*cos((n-3.5)*.345),.062,12.59,stone,(n-3.5)*.345)
         }
         label(7,0,17.364,.467,16.889,1.049)
       }
     }else{
       let w=asc?wide*.464:eph?13.719:martin?14.372:wide*.562
       if(!asc)peak(center,h-.161,.432,w+1.377,eben?4.862:7.365,f.d*.913,coal)
       peak(center,h-.346,.577,w+.54,asc?2.931:eben?4.6:6.992,.762,stone)
       if(martin)bell(-wide*.5+4.453,-3.684,8.01,34.01,7.89,1)
       if(eph)bell(4.59,-2.937,6.501,22.364,16.66,2)
       if(eben){
         bell(-wide*.344,-1.51,2.918,12.821,3.78,2)
         bell(wide*.373,-1.176,2.017,10.822,2.81,2)
       }
       if(!far){
         B(center,h-.474,.363,w+.657,.249,.776,line)
         if(!asc){
           rose(center,h+(eben?1.236:1.929),.608,eben?.796:1.775,line)
           const width=(w+.511)*.5,dy=eben?4.589:6.99
           for(let s of S){
             B(center+s*width*.5,h-.246+dy*.5,.625,hypot(width,dy),.181,.141,line,0,0,-s*Math.atan2(dy,width))
           }
         }
         const ww=w*.7/3
         for(let j=-1;j<=1;j++)lancet(center+j*ww*1.275,asc?7.032:5.603,.109,ww,asc?8.986:h-7.737,true)
         const base=asc?5.125:3.773
         tile(24,center,base*.5+.712,.246,3.406,base)
         fan(center,base+.684,.241,1.702,0,0x242a27)
         fan(center,base+.688,.327,2.181,1.716,line)
         for(let q of S){
           B(center+q*1.941,base*.5+.613,.163,.479,base+.146,.491,line)
           B(center+q*w*.5,h*.5,.131,.488,h+.352,.772,line)
         }
         label(martin?8:eph?9:asc?10:11,center,3.912,.443,2.934,.451)
         for(let q of S){
           const x=q*(wide*.5-1.624)
           if(martin&&q<0||eph&&q>0)continue
           if(asc||!eben)lancet(x,2.081,.138,1.742,h*.62)
         }
       }
     }
     if(!far){
       const span=olivet?17.448:7.213
       for(let j=0;j<5;j++)B(center,.687-j*.167,.241+j*.291,span,.318,.521,line)
       for(let s of S)B(center+s*(span*.5+.064),.424,.689,.237,.975,2.172,stone)
     }
   })
   if(!far&&(!eben||near)){
     const wing=frameFor(f.poly,martin||asc?2:0)
     G(wing.x,f.y,wing.z,wing.ry,()=>{
       const span=wing.w,n=max(4,round(span/4.2))
       B(0,h*.5-.336,-1.702,span-.157,h+.617,3.35,stone)
       ashlar(0,h*.5-.336,.017,span-.125,h+.664,stone,olivet?.604:.279)
       for(let j=0;j<n;j++){
         const x=((j+.5)/n-.5)*span
         if(martin&&x>span*.5-9||eph&&x>span*.5-7)continue
         const w=min(2.607,span/n*.555)
         lancet(x,2.44,.092,w,h*.546)
         B(x-span/n*.451,h*.455,.075,.353,h*.943,.722,line)
       }
       B(0,h-.48,.092,span,.513,.469,line)
     })
   }
 }


 function shake(){
   const f=entrance,dark=0x104439,teal=0x297468,foam=0xf1ecd4,yellow=0xe3b33d
   G(f.x,f.y,f.z,f.ry,()=>{
     const w=23.046
     B(6.456,10.074,-7.881,w,12.465,15.761,far?0x853829:m.brick)
     B(12.883,1.539,-7.889,10.333,4.648,15.751,far?0x733629:m.brick)
     B(1.331,1.534,-13.181,12.788,4.681,5.159,far?0x8b4136:m.brick)
     if(far)return
     const lamp=m.lamp??=new T.MeshBasicMaterial({color:0xffedbf}),glow=m.glow??=new T.MeshBasicMaterial({color:0xff5331})
     B(6.45,16.294,-7.862,w+.306,.176,16.169,coal)
     B(9.831,16.79,-3.439,3.563,1.144,2.712,granite)
     function facade(span,length,door,east){
       const left=east?-10.701:-5.062
       B(span*.5+left,15.893,.113,span,.654,.404,0x523429)
       B(span*.5+left,16.152,.242,span+.088,.198,.488,granite)
       const ct=east?6:9,space=span/ct
       for(let j=0;j<ct;j++){
         const x=(j+.5)*space+left
         for(let l=0;l<3;l++){
           const y=5.879+l*3.853
           tile((j*5+l)%24,x,y,.038,1.393,2.445)
           B(x,y-1.236,.114,1.641,.187,.244,0x80584b)
           B(x,y+1.329,.071,1.69,.309,.281,0x946652)
           P(x,y+1.571,.204,1.804,.144,0x62443c)
           if(near)for(let s of S)P(x+s*.749,y,.056,.103,2.379,0x623f30)
         }
       }
       const center=length*.5-5.062
       B(center,3.483,.035,length,.859,.492,0x142c27)
       B(center,3.986,.154,length,.114,.373,0x332524)
       label(0,center,3.571,.297,4.117,.596)
       for(let s of S){
         label(s>0?2:1,center+s*4.173,3.59,.301,3.911,.343)
         B(center+s*(length*.5-.198),1.507,0,.366,3.232,.449,m.brick)
       }
       B(center,3.02,.65,length-.225,.079,1.687,dark,0,.3)
       if(!near){P(center,1.551,.028,length,3.11,dark);return}
       const count=round(length/.261),pitch=(length-.245)/count
       for(let j=0;j<count;j++){
         const x=center+(j-(count-1)/2)*pitch
         if(j%2)B(x,3.068,.659,pitch,.018,1.703,foam,0,.3)
         P(x,2.666,1.485,pitch,.238,j%2?foam:dark)
       }
       for(let [a,b] of [[-4.873,door-1.024],[door+1.024,length-5.227]]){
         const c=(a+b)*.5,n=max(1,round((b-a)/1.811))
         B(c,.115,-.017,b-a,.849,.247,dark)
         B(c,.517,.016,b-a,.112,.319,chrome)
         B(c,2.98,-.039,b-a,.393,.242,teal)
         for(let j=0;j<=n;j++){
           const x=a+(b-a)*j/n
           B(x,1.601,-.033,.081,2.629,.173,teal)
           if(j<n){
             const C=x+(b-a)/(n*2)
             B(C,.211,.131,(b-a)/n-.139,.397,.058,teal)
           }
         }
       }
       for(let s of S){
         B(door+s*.995,1.439,-.031,.128,2.999,.312,teal)
         G(door+s*.943,0,-.131,-s*.047,()=>{
           B(0,1.286,-.542,.097,2.536,1.077,dark)
           B(-s*.057,1.227,-.686,.061,.491,.036,chrome)
         })
       }
       B(door,2.849,-.009,2.068,.715,.233,dark)
       label(east?4:3,door,2.835,.129,1.812,.306)
       if(!east){
         B(12.719,1.656,.085,9.585,3.481,.187,iron)
         label(13,12.723,3.192,.202,4.875,.397)
         for(let j=0;j<4;j++)tile(8+j,9.317+j*2.287,1.479,.193,1.938,2.579)
         for(let y of [4.46,8.241,12.12]){
           B(11.316,y,.701,5.364,.087,1.377,iron)
           B(11.319,y+1.01,1.358,5.37,.059,.047,ink)
           for(let j=0;j<4;j++)tile(32,9.32+j*1.341,y+.498,1.364,1.365,1.031)
           for(let j of S)B(11.32+j*2.64,y+.486,1.35,.062,1.109,.062,iron)
           if(y<10){
             for(let j of S)R(9.92,y+.04,.703+j*.383,12.838,y+3.84,.703+j*.383,.048,iron,5)
             for(let i=0;i<12;i++)B(10.065+i*.24,y+.154+i*.316,.703,.258,.052,.798,iron)
           }
         }
       }
     }
     facade(23.04,12.781,0,false)
     G(-5.063,0,-5.062,H*-1,()=>facade(15.763,10.121,3.561,true))
     B(-4.963,1.697,-10.272,.239,4.48,.97,m.brick)
     // Fill the narrow gap between the recorded building edge and the
     // sidewalk mesh. Both thresholds now meet a continuous paved surface.
     for(let i=0;i<7;i++){
       const z=.031-(i+.5)*1.5125
       B(-5.637,-.139,z,1.182,.278,1.509,m.gray)
       P(-5.637,.003,z+.753,1.179,.01,granite,0,-H)
     }
     if(!near)return
     if(!m.diner){
       const R=k.rng(124105)
       const tex=k.tex(512,512,c=>{
         c.fillStyle='#b7b3a7';c.fillRect(0,0,512,512)
         for(let i=0;i<16;i++)for(let j=0;j<16;j++){
           const q=round(209+16*R())
           c.fillStyle=i%8===j%8&&i%4===0?'#245149':'rgb('+q+','+(q-5)+','+(q-18)+')'
           c.fillRect(32*i+1,32*j+1,30,30)
         }
       })
       tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.542,.542)
       m.diner=new T.MeshBasicMaterial({map:tex})
       const board=k.tex(1152,384,g=>{
         g.fillStyle='#e3dcbe';g.fillRect(0,0,1152,384)
         const menu=[['BURGERS','HARLEM CLASSIC','HOT MESS','VEGGIE STACK','CHEESEBURGER'],['ON THE SIDE','FRIES','PICKLES','ONION RINGS','HOT DOGS'],['SHAKES','VANILLA','CHOCOLATE','STRAWBERRY','BLACK & WHITE']]
         menu.forEach((list,j)=>{
           const x=j*384
           for(let i=0;i<16;i++){
             g.fillStyle='#b3af9977';g.fillRect(x,25*i,384,1)
           }
           g.fillStyle='#537569';g.fillRect(x,0,4,384)
           for(let i=0;i<list.length;i++){
             g.font=i===0?'bold 42px Georgia':'bold 30px Arial'
             g.fillStyle=i?'#173830':'#8e3021'
             g.fillText(list[i],x+26,62+i*65,333)
           }
         })
       })
       m.board=new T.MeshBasicMaterial({map:board})
       const mural=k.tex(512,512,g=>{
         g.fillStyle='#ded7c2';g.fillRect(0,0,512,512)
         // Abstract jukebox records. An original interpretation of the record wall.
         for(let i=0;i<7;i++)for(let j=0;j<7;j++){
           let x=44+i*70,y=42+j*71
           g.fillStyle='#242725';g.fillRect(x-32,y-32,64,64)
           g.fillStyle='#9f9c90';g.fillRect(x-28,y-28,56,56)
           g.fillStyle='#383b37';g.beginPath();g.arc(x,y-7,13,0,2*pi);g.fill()
           g.beginPath();g.arc(x,y+28,23,pi,2*pi);g.fill()
         }
         for(let i=0;i<26;i++){
           const a=i/26*2*pi,x=256+sin(a)*(i%2?148:101),y=250-cos(a)*(i%2?150:104)
           for(let [r,c] of [[56,'#151916'],[48,'#242721'],[41,'#171612'],[21,['#cf983d','#428174','#c54b29','#d9d4c0'][i%4]],[5,'#161916']]){
             g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()
           }
         }
         g.fillStyle='#13211d';g.beginPath();g.arc(256,252,81,0,2*pi);g.fill()
         g.fillStyle='#f8eac0';g.font='italic bold 44px Georgia';g.fillText('Harlem',184,246);g.fillText('Shake',192,290)
       })
       m.mural=new T.MeshBasicMaterial({map:mural})
       m.green=new T.MeshBasicMaterial({color:0x2e715e})
       m.foam=new T.MeshBasicMaterial({color:0xe5dbba})
       m.vinyl=new T.MeshBasicMaterial({color:0x114636})
       // Warm pools from the actual fluorescent bars, cooler light falling
       // through both glazed façades and contact under counter and bench.
       for(let material of [m.green,m.foam,m.diner,m.vinyl]){
         material.customProgramCacheKey=()=> '124th Counter'
         material.onBeforeCompile=q=>{
           q.vertexShader='varying vec3 counterPos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncounterPos=position;')
           q.fragmentShader='varying vec3 counterPos;\n'+q.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             vec3 v=counterPos-vec3(-1142.575632,7.85,-10411.18369);
             vec3 p=vec3(-.997795*v.x+.066375*v.z,v.y,-.066375*v.x-.997795*v.z);
             float hatch=.37*exp(-.321*abs(p.z))+.28*exp(-.415*abs(p.x+5.));
             vec2 spot=abs(fract((p.xz-vec2(.72,-1.9))/vec2(4.34,3.846)+.5)-.5);
             float light=.39*exp(-dot(spot,spot)*6.);
             vec2 wall=min(p.xz+vec2(5.0,10.583),vec2(7.68,.12)-p.xz);
             float edge=max(0.,min(min(wall.x,wall.y),min(3.828-p.y,p.y)));
             float shade=.611+.276*hatch+light;
             if(p.y<.05){
               float bar=length(max(vec2(4.704-p.x,abs(p.z+5.36)-3.31),vec2(0.)));
               float booth=length(max(vec2(p.x+2.64,p.z+2.993),vec2(0.)));
               float leg=length(vec2(p.x-4.211,p.z+clamp(floor((-p.z-4.54)/.801+.5),0.,3.)*.801+4.541));
               shade*=.35+.65*smoothstep(.0,.681,min(leg,min(bar,booth)));
               shade*=.77+.23*smoothstep(.01,.389,min(wall.x,wall.y));
               shade+=.168*exp(-.63*abs(p.x+.28))*exp(.183*p.z);
             }else shade*=.77+.23*smoothstep(.02,.39,edge);
             diffuseColor.rgb*=vec3(1.,.979,.884)*shade+vec3(.61,.74,.882)*hatch;
           `)
         }
       }
     }
     const milk=m.foam,green=m.green
     B(1.33,-.24,-5.299,12.8,.466,10.603,granite)
     P(1.333,.001,-5.3,12.755,10.586,m.diner,0,-H)
     B(1.336,3.826,-5.297,12.782,.097,10.596,milk)
     P(1.317,1.926,-10.558,12.723,3.845,milk)
     P(7.669,1.907,-5.29,10.528,3.846,milk,-H)
     for(let i=0;i<16;i++)P(1.323,3.763,-.309-i*.658,12.69,.021,0xa29983,0,H)
     for(let i=0;i<20;i++)P(-4.76+i*.631,3.756,-5.304,.018,10.463,0xa29983,0,H)
     for(let x of [-3.523,.703,5.937])for(let z of [-1.9,-5.748,-9.521]){
       for(let s of S)R(x+s*.801,3.817,z,x+s*.801,3.279,z,.013,iron,5)
       B(x,3.228,z,1.957,.139,.272,lamp)
       B(x,3.321,z,2.023,.076,.307,chrome)
     }
     P(-1.973,2.029,-10.501,3.342,3.322,m.mural)
     for(let x of [-4.241,.327,1.317,2.309]){
       B(x,2.229,-10.471,.784,1.164,.071,dark)
       label(0,x,2.411,-10.425,.694,.233)
       for(let i=0;i<4;i++)P(x,2.107-i*.086,-10.422,.512-i*.027,.034,foam)
     }
     for(let i=0;i<6;i++){
       const z=-2.953-i*1.088
       B(7.265,.544,z,.792,1.08,1.089,chrome)
       B(7.264,1.134,z,.914,.101,1.074,iron)
       B(7.319,1.477,z,.573,.581,.841,0x96958b)
       for(let h=0;h<4;h++)B(7.026,1.385+h*.073,z,.042,.039,.731,iron)
     }
     B(5.2,.598,-5.321,.737,1.191,6.517,milk)
     for(let y of [.139,1.051]){
       B(5.19,y,-5.318,.79,.211,6.528,green)
       B(5.184,y+.114,-5.315,.824,.035,6.538,chrome)
     }
     B(5.156,1.223,-5.317,1.014,.084,6.683,coal)
     B(4.667,1.205,-5.318,.052,.096,6.711,chrome)
     B(5.945,2.962,-5.27,1.921,.906,6.75,milk)
     for(let y of [3.461,2.482])B(5.954,y,-5.281,2.032,.155,6.822,green)
     P(4.964,2.967,-5.338,5.103,.826,m.board,-H)
     for(let z of [-2.805,-7.418]){
       B(5.067,1.452,z,.355,.373,.429,iron)
       P(4.882,1.491,z,.291,.197,0x5fbbb6,-H)
       B(5.009,2.301,z,.177,.329,1.106,iron)
       label(z<-5?6:5,4.897,2.304,z,1.054,.255,-H)
     }
     function stool(x,z){
       R(x,.012,z,x,.086,z,.22,chrome)
       R(x,.065,z,x,.755,z,.057,chrome)
       R(x,.719,z,x,.818,z,.249,chrome,12)
       R(x,.805,z,x,.906,z,.233,green,12)
     }
     for(let j=0;j<4;j++)stool(4.211,-4.541-j*.801)
     for(let j=0;j<3;j++)stool(2.471+j*1.69,-1.131)
     B(4.752,.973,-.547,5.44,.091,.74,coal)
     B(1.713,.49,-9.187,8.624,.974,1.313,green)
     B(1.719,1.019,-9.142,8.799,.117,1.404,milk)
     // Wall service shelves, soda siphons, cups and vintage diner clock.
     B(4.902,2.384,-10.433,3.355,1.732,.122,0x343833)
     label(0,4.907,2.933,-10.358,2.044,.338)
     for(let y of [1.587,2.046]){
       B(4.912,y,-10.164,3.463,.056,.472,chrome)
       for(let i=0;i<11;i++){
         const x=3.527+i*.272
         R(x,y+.031,-10.092,x,y+.234,-10.092,.084,i%4===2?red:milk,7)
         R(x,y+.115,-10.092,x,y+.193,-10.092,.087,green,7)
       }
     }
     fan(.282,2.239,-10.391,.442,0,chrome,0,2*pi,20)
     fan(.282,2.239,-10.38,.381,0,milk,0,2*pi,20)
     B(.391,2.291,-10.36,.292,.023,.036,ink,0,0,.408)
     B(.17,2.338,-10.355,.278,.029,.044,iron,0,0,-.855)
     for(let q=0;q<12;q++)B(.282+.328*sin(q*pi/6),2.239+.328*cos(q*pi/6),-10.362,.023,.06,.033,ink,0,0,-q*pi/6)
     function dress(x,y,z){
       for(let j=0;j<2;j++){
         const u=x+j*.093,color=j?yellow:red
         R(u,y,z,u,y+.179,z,.039,color,7)
         R(u,y+.171,z,u,y+.221,z,.019,color,7)
       }
       B(x+.225,y+.059,z,.102,.116,.119,chrome)
       B(x+.224,y+.113,z,.082,.031,.104,milk)
     }
     for(let j=0;j<3;j++){
       const z=-4.123-j*2.166
       for(let s of S){
         B(-3.757,.262,z+s*.757,2.246,.512,.539,m.vinyl)
         B(-3.756,.791,z+s*.978,2.236,.659,.183,milk)
         B(-3.751,.792,z+s*.978,2.281,.383,.212,green)
         B(-3.753,.522,z+s*.766,2.256,.125,.524,green)
       }
       B(-3.816,.748,z,1.984,.064,.799,chrome)
       B(-3.811,.785,z,1.965,.028,.779,coal)
       for(let x of [-3.094,-4.586])R(x,.013,z,x,.733,z,.054,chrome,6)
       dress(-4.487,.802,z)
     }
     for(let x of [2.83,4.45,6.077])dress(x,1.018,-.373)
     for(let j=0;j<5;j++){
       const z=-5.274-j*.46
       R(4.995,1.268,z,4.995,1.556,z,.074,milk,8)
       R(4.995,1.396,z,4.995,1.519,z,.076,green,8)
       R(4.996,1.488,z,4.952,1.687,z,.009,red,5)
     }
     // Projecting enamel corner blade, cream channels and exposed tubing.
     B(-5.226,5.983,-.196,.413,4.712,.948,maroon)
     for(let j=0;j<7;j++)B(-5.465,4.02+j*.628,-.186,.081,.092,.712,glow)
     tile(4,-5.224,5.981,.286,3.939,.37,true,0,0,H)
   })
 }
 // Planimetric Greenstreet edges in the district frame, sorted north
 // to south. The center lanes bend around the turning islands.
 function mall(profile,trees){
   const rng=k.rng(8872+trees.length),pt=[],uv=[],idx=[]
   const grade=(x,z)=>{
     const [X,Z]=rot(x,z,angle)
     return (k.height?.(X-1098,Z-10182)??7)+.049
   }
   if(!m.grass&&typeof document!=='undefined'){
     const tex=k.tex(512,512,g=>{
       g.fillStyle='#76634a';g.fillRect(0,0,512,512)
       const R=k.rng(40172)
       for(let i=0;i<6957;i++){
         const x=R()*512,y=R()*512
         g.fillStyle=['#566225b3','#56682ba2','#54551f9e','#6a782581','#5c55266a'][i%5]
         g.fillRect(x,y,4+R()*22,3+R()*19)
       }
       for(let i=0;i<22452;i++){
         const x=R()*512,y=R()*512
         g.fillStyle=['#716331a2','#94963dd6','#b7a750b0','#4b532182','#2b381ac2','#92903dc3'][i%6]
         g.fillRect(x,y,(R()-.5)*7,1+R()*6)
       }
     })
     tex.wrapS=tex.wrapT=T.RepeatWrapping
     m.grass=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.91})
   }
   const sections=[]
   for(let j=0;j<profile.length-1;j++){
     let [z,a,b]=profile[j],[Z,A,B]=profile[j+1]
     const n=Math.ceil((Z-z)/1.267)
     for(let i=0;i<n;i++)sections.push([z+(Z-z)*i/n,a+(A-a)*i/n,b+(B-b)*i/n])
   }
   sections.push(profile.at(-1))
   function kerb(x,z,X,Z){
     const y=grade(x,z),Y=grade(X,Z),delta=Y-y,d=hypot(Z-z,X-x),len=hypot(d,delta)
     B((x+X)*.5,(y+Y)*.5-.059,(z+Z)*.5,.151,.186,len-.008,m.gray||granite,Math.atan2(X-x,Z-z),-Math.atan2(delta,d))
   }
   const grass=[[],[],[],[]],faces=[[],[],[],[]]
   for(let j=0;j<sections.length;j++){
     const [z,l,r]=sections[j]
     for(let i=0;i<=4;i++){
       const a=l+(r-l)*i/4,t=pt.length/3
       pt.push(a,grade(a,z),z);uv.push(a*.347,z*.347)
       if(j&&i)idx.push(t-6,t-1,t,t-6,t,t-5)
     }
     if(!j||j===sections.length-1)kerb(l,z,r,z)
     if(!j)continue
     const [Z,L,U]=sections[j-1]
     kerb(l,z,L,Z);kerb(r,z,U,Z)
     if(!near)continue
     for(let n=0;n<7;n++){
       const t=rng(),a=l+(L-l)*t,c=r+(U-r)*t,x=a+.143+rng()*(c-a-.286),w=z+(Z-z)*t,y=grade(x,w)-.018
       if(trees.some(([tx,tz])=>hypot(tx-x,tz-w)<.547))continue
       for(let i=0;i<7;i++){
         let h=.052+rng()*.107,dx=rng()-.5,dz=rng()-.5,q=(j+n+i)%4,g=grass[q],o=g.length/3
         const X=x+dx*.243,V=w+dz*.211
         g.push(X-.025,y,V+.018,X+.029,y,V-.027,X+dx*.155,y+h,V+dz*.167)
         faces[q].push(o,o+1,o+2)
       }
     }
   }
   const soil=new T.BufferGeometry()
   soil.setAttribute('position',new T.Float32BufferAttribute(pt,3))
   soil.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   soil.setIndex(idx);k.add(soil,m.grass||0x657034)
   if(!near)return
   for(let i=0;i<4;i++)surface(grass[i],faces[i],[0x606c2f,0x86823b,0x59622f,0x939b4a][i])
   for(let [x,z] of trees){
     let y=grade(x,z)
     const points=[x,y+.054,z],index=[]
     for(let j=0;j<12;j++){
       const r=.454+rng()*.23,t=j*pi/6,X=x+cos(t)*r,Z=z+sin(t)*r
       points.push(X,grade(X,Z)+.009,Z)
       index.push(0,(j+1)%12+1,j+1)
     }
     surface(points,index,0x4e3926)
     for(let j=0;j<32;j++){
       const a=rng()*2*pi,r=.164+rng()*.509,X=x+cos(a)*r,Z=z+sin(a)*r
       P(X,y+.061-r*.051,Z,.043+rng()*.091,.02+rng()*.047,[0x907344,0x463728,0x76542b,0x967551][j%4],a,-H+rng()*.15)
     }
   }
 }
 if(!far)G(-1098,0,-10182,angle,()=>{
   if(zone==='North'){
     mall([[-230.59,-4.08,1.03],[-169.69,-4.28,.84]],[[-1.86,-222.98],[-1.94,-212.22],[-1.99,-205.94],[-2.02,-202.84],[-2.08,-194.23],[-2.11,-190.82],[-2.13,-187.9],[-2.15,-185.15],[-2.24,-174.33]])
     mall([[-150.65,-3.78,-2.62],[-149.83,-4.22,-2.16],[-125.79,-4.45,-2.09],[-101.43,-1.34,.84],[-90.11,-1.39,.77],[-89.42,-.96,.395]],[[-2.05,-117.18],[-1.38,-112.6],[-.72,-108.09],[-.32,-103.7]])
   }
   if(zone==='Central')mall([[-70.78,-4.44,.73],[-10.11,-4.59,.44]],[[-2.34,-63.43],[-2.34,-55.62],[-2.33,-49.47],[-2.32,-43.36],[-2.31,-34.58],[-2.15,-28.52],[-2.8,-22.57],[-2.29,-15.01]])
   if(zone==='South'){
     mall([[9.16,-3.94,-2.81],[9.85,-4.5,-2.42],[27.23,-4.81,-2.56],[52.57,-1.75,.53],[69.47,-1.69,.5],[70.02,-1.26,.09]],[[-3.54,31.19],[-3.12,35.91],[-2.48,40.55],[-1.86,45.03],[-1.32,49.5]])
     mall([[88.32,-4.71,.18],[149.08,-4.90,.01]],[[-2.46,96.34],[-2.54,104.05],[-2.62,110.27],[-2.68,116.19],[-2.78,125],[-2.85,130.79],[-2.92,136.98],[-3.01,144.6]])
   }
 })
 if(diner){shake();return}
 for(const f of rows)if(f.kind>=10)chapel(f);else house(f)
}
})()

