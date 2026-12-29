'use strict'
;(()=>{
window.CityDirectory=(k,nav)=>{
 const places={
 'fly':['Above SoHo',4,-92,310,-.132,-.36,69],
 'midtown-air':['Midtown skyline',-115,-2420,383,-.325,-.235,66],
 'harbor':['New York Harbor',-900,2760,360,.32,-.23,62],
 'park-air':['Central Park from above',-820,-7030,381,3.08,-.265,66],
 'times':['Times Square',-994,-3978,0,2.807,.179,68],
 'duffy':['The red steps',-1014.757,-4135.165,0,-.0627,.216,68],
 'empire':['Empire State Building',-341,-3133,0,-1.54,.42,75],
 'concourse':['Grand Central · Main Concourse',-106.1,-3921,0,1.508,.22,74],
 'central':['Grand Central Terminal',-98.5,-3830.2,0,.39,.277,68],
 'chrysler':['Chrysler Building',73.2,-3856,0,.84,.46,73],
 'flatiron':['Flatiron Building',-270,-2333,0,3.226,.525,72],
 'washington':['Washington Square',-214.2,-955.1,0,.064,.21,63],
 'bridge':['Brooklyn Bridge',368.02,1114.59,0,1.81,.093,68],
 'bethesda':['Bethesda Fountain',-913.9,-6201.87,0,-.281,.1,68],
 'oneworld':['One World Trade Center',-330,1532,0,.607,.735,84],
 'oculus':['The Oculus',-97,1459,0,2.303,.29,70],
 'memorial':['Memorial plaza',-182.417,1550.1365,0,-.84465,-.193,58]
 }
 const {project,inverse,rotate,contains,theta,radians,closest}=CityGeo,meta=k.survey.city
 let roads=[]
 const groups={air:new Set(['fly','midtown-air','harbor','park-air']),inside:new Set(['concourse','6','rose'])}
 const presets=['1','2','3','4','5','6','7','8']
 const alias={'1':'Greene Street','2':'Prince Street','3':'Spring Street','4':'Broome Street','5':'Grand Street','6':'Sill 66 · Gallery','7':'Mercer Street','8':'Wooster Street'}
 const regions={park1185:'Park Avenue',ignatius:'Park Avenue',heavenlyrest:'Fifth Avenue','west20':'Cushman Row',west22:'Chelsea','diner-room':'Empire Diner',carnegiehill:'Carnegie Hill',neuegalerie:'Fifth Avenue',warburg:'Carnegie Hill',parkcourt:'Park Avenue',greenberg:'Madison Avenue',butterfield:'Madison Avenue','little-owl':'West Village','west-11th':'West Village',bedford:'West Village','white-horse':'Hudson Street','empire-diner':'Chelsea',cushman:'Chelsea',vanguard:'West Village','vanguard-club':'Village Vanguard','duane-park':'Tribeca',harrison:'Tribeca','playing-mantis':'North Moore Street','hudson-south':'Tribeca',brookfield:'Brookfield Place',wintergarden:'Brookfield Place',northcove:'Battery Park City',fordgarden:'East 42nd Street',tudor:'Tudor City',tudorgreens:'Tudor City',target:'Herald Square','west-34-station':'Penn Station',lenox:'Harlem','harlem-shake':'Harlem','mount-morris':'Mount Morris Park',west122:'Harlem',joanofarc:'Riverside Drive',annunciation:'Upper West Side','penn-one':'West 34th Street','social-stair':'PENN 1','west-34':'Midtown','penn-east':'Plaza 33',eighth:'Midtown West',whitney:'Gansevoort Street','whitney-lobby':'Whitney Museum',frenchette:'Gansevoort Street','whitney-air':'Meatpacking District',meatpacking:'Meatpacking District','brass-monkey':'Little West 12th Street',petrossian:'Meatpacking District',westend:'Upper West Side',pomander:'Upper West Side',riversidehouses:'Riverside Drive',manhattandiner:'Broadway',talbagels:'Broadway','centre-court':'Chinatown','collect-pond':'Centre Street',engine31:'Lafayette Street','walker-bakery':'Chinatown','five-points':'Chinatown',willis:'Harlem River','third-ave-bridge':'Harlem River','rfk-harlem':'East Harlem',boweryhall:'Midtown East',cipriani:'East 42nd Street',graybar:'Lexington Avenue',astor:'East Village','public-theater':'Lafayette Street',foundation:'Cooper Square',cooper:'East Village',fultonmarket:'South Street Seaport',peckslip:'South Street Seaport',schermerhorn:'South Street Seaport','highbridge-air':'Harlem River',foley:'Civic Center',marshall:'Foley Square','foley-fountain':'Foley Square',schurz:'Carl Schurz Park',henderson:'Upper East Side',finley:'Carl Schurz Park','trader-joes':'Bridgemarket',guastavino:'Bridgemarket',bridgemarket:'East 59th Street',sutton:'Midtown East',highbridge:'Harlem River','high-tower':'Highbridge Park',lowell:'Bryant Park',carrousel:'Bryant Park',picnic:'Bryant Park','chelsea-galleries':'West Chelsea',gagosian:'West 24th Street','pace-gallery':'West 25th Street','high-line-nine':'West Chelsea','chelsea-pizza':'West Chelsea',hadid:'High Line',zabarsinside:'West 80th Street',firstbaptist:'Upper West Side',moma:'Midtown','sculpture-garden':'The Museum of Modern Art','mansion-row':'Midtown','moma-shop':'West 53rd Street',amnh:'Upper West Side',rotunda:'American Museum of Natural History',hayden:'Upper West Side',upperbroadway:'Upper West Side',zabars:'Upper West Side',apthorp:'Upper West Side','umpire-rock':'Central Park','north-woods':'Central Park',stonewall:'Christopher Street','stonewall-bar':'Stonewall Inn',matchaful:'West Village','bleecker-north':'West Village',lordtaylor:'Ladies’ Mile',hungarian:'Morningside Heights','stjohn':'Morningside Heights',nave:'Cathedral of St John the Divine','rose-window':'Cathedral of St John the Divine',peace:'Cathedral grounds','federal-rotunda':'Federal Hall','federal-dome':'Federal Hall',ladiesmile:'Flatiron District',sloane:'Ladies’ Mile',gorham:'Ladies’ Mile','935':'Ladies’ Mile',eldridge:'Lower East Side','museum-eldridge':'Lower East Side','eldridge-street':'Chinatown','east-broadway':'Chinatown','harlem-east':'East Harlem','metro-north':'Harlem–125th Street','la-marqueta':'East Harlem',broad85:'Financial District',stonetavern:'Stone Street',rays:'Avenue A',tompkins:'East Village','marks-tenements':'St. Marks Place',alley:'Theater District','theatre-80':'St. Marks Place','st-marks-east':'East Village',third875:'East 53rd Street','central-synagogue':'Midtown East',lipstick:'East 53rd Street',fulton:'Financial District','fulton-sky':'Fulton Center','fulton-entry':'Broadway',lighthouse:'Fort Washington Park',gwb:'Washington Heights',northwalk:'George Washington Bridge',shubert:'Theater District',majestic:'West 44th Street',trinitybuilding:'Financial District',hanover:'Financial District',stone:'Financial District',fraunces:'Pearl Street',franklin:'Tribeca',staple:'Tribeca','staple-bridge':'Tribeca',stbarts:'Park Avenue','park-north':'Midtown',pizza:'Murray Hill',bakery:'Upper West Side',ansonia:'Upper West Side',verdi:'Upper West Side',sherman:'Upper West Side',beacon:'Broadway',broadway72:'Broadway',thames:'Financial District',equitable:'Financial District','42nd':'Midtown',vanderbilt:'East 42nd Street',umbrellas:'Meatpacking District',riverside:'Upper West Side',lever:'Park Avenue',jpmorgan:'Park Avenue',chelsea:'Ninth Avenue',clock:'Chelsea Market',gansevoort:'Meatpacking District','dakota-gate':'Central Park West',seagram:'Park Avenue',stmarks:'East Village',poetica:'St. Marks Place',gem:'East Village',quisqueya:'Inwood',dyckman:'Inwood',farmhouse:'Inwood','great-hall':'Metropolitan Museum of Art',dakota:'Central Park West',sanremo:'Central Park West',imagine:'Central Park',nomad:'Broadway',ned:'NoMad',greeley:'Herald Square',sylvan:'Washington Heights',morris:'Sylvan Terrace',russ:'East Houston Street',deli:'Katz’s Delicatessen','oculus-steps':'World Trade Center',victoria:'Harlem · 125th Street',viaduct:'Broadway & 125th Street','viaduct-platform':'125th Street · 1',one57:'Billionaires’ Row',solow:'Billionaires’ Row',essex:'West 59th Street',row57:'Midtown',gate6:'Strivers’ Row',reservoir:'Central Park',gatehouse:'Central Park',sewing:'97 Orchard Street',bookshop:'103 Orchard Street',theresa:'Harlem · 125th Street',powell:'Harlem · 125th Street',strivers:'Harlem',white:'Strivers’ Row',heights:'Washington Heights','heights-market':'Wadsworth Avenue',katz:'Lower East Side','oculus-hall':'World Trade Center','madison-square':'Flatiron District',eataly:'Fifth Avenue',cortile:'Mulberry Street',wha:'MacDougal Street',tiffany:'Fifth Avenue',cartier:'Fifth Avenue',orchard:'Lower East Side',diamond:'Diamond District',gilt:'Fifth Avenue',union:'Union Square',market:'East 17th Street',chess:'Washington Square',mott:'Chinatown',ccba:'62 Mott Street','big-wong':'67 Mott Street',ming:'42 Mott Street',mews:'Greenwich Village',row:'Washington Square North',pond:'Central Park',gapstow:'Central Park',knickerbocker:'Times Square',tenren:'Mott Street',fungwong:'Chinatown',fifth:'Midtown',fred:'Fifth Avenue',saks:'Fifth Avenue',atlas:'Rockefeller Center',gardens:'Rockefeller Center',macdougal:'Greenwich Village',reggio:'MacDougal Street',cellar:'MacDougal Street',subway:'Centre & Canal',platform:'Canal Street · J / Z',bayard:'Chinatown','canal-street':'Chinatown',greenmarket:'Union Square',cart:'Midtown','library-way':'East 41st Street',perry:'West Village',bleecker:'West Village','broome-east':'SoHo',gennaro:'129 Mulberry Street',ferrara:'108 Mulberry Street',hester:'Little Italy',canal:'Mulberry Street',napoli:'Little Italy','broome-west':'SoHo','centre-st':'Little Italy',pagoda:'Chinatown',amici:'Mulberry Street',mall:'Central Park',columbus:'Central Park West',highline:'Chelsea','fly':'SoHo','midtown-air':'Midtown','harbor':'Lower Manhattan','park-air':'Central Park',times:'Midtown',duffy:'Times Square',empire:'Fifth Avenue',concourse:'Grand Central Terminal',central:'42nd Street',chrysler:'Lexington Avenue',flatiron:'Madison Square',washington:'Greenwich Village',bridge:'Lower Manhattan',bethesda:'Central Park',oneworld:'Fulton Street',oculus:'World Trade Center',memorial:'Lower Manhattan',rockefeller:'Midtown',radio:'Sixth Avenue',bow:'Central Park',liberty:'New York Harbor',harlem:'125th Street',inwood:'Upper Manhattan',vessel:'Hudson Yards',hall:'Civic Center',library:'Fifth Avenue',exchange:'Financial District',yards:'West Side',rose:'New York Public Library',bryant:'Midtown',ellis:'New York Harbor',tram:'Second Avenue · 60th Street',roosevelt:'Tramway Plaza','east-river':'East River',nyse:'Broad Street',federal:'Wall Street',trinity:'Broadway',wall:'Financial District',bull:'Bowling Green',apollo:'Harlem · 125th Street',pell:'Chinatown',doyers:'Chinatown',met:'Metropolitan Museum of Art',patrick:'Fifth Avenue',spires:'St. Patrick’s Cathedral',whitehall:'Whitehall Terminal',littleisland:'Hudson River Park',lincoln:'Upper West Side',herald:'34th Street',columbia:'Morningside Heights',low:'Columbia University',un:'First Avenue',flags:'Turtle Bay',plaza:'Grand Army Plaza',cube:'Midtown',pulitzer:'Grand Army Plaza',penn:'Penn Station',moynihan:'Eighth Avenue',guggenheim:'Museum Mile',spiral:'Guggenheim Museum',mulberry:'Mulberry Street',lamela:'Little Italy',cloisters:'Fort Tryon Park',cuxa:'The Met Cloisters',postern:'Fort Tryon Park',seaport:'Lower Manhattan',pier17:'South Street Seaport',grand:'SoHo to Little Italy',centre:'Little Italy'}
 for(let i=0;i<8;i++){
  const [,x,z,y,p,f]=nav.stops[i]
  places[String(i+1)]=[alias[i+1],x,z,0,y,p,f||65]
 }
 const add=(id,name,lm,a,b,alt,direction,pitch,fov=65)=>{
  let o=k.world.marks.places.find(o=>o.name===lm);if(!o)return
  let [x,z]=o.toWorld(a,b);places[id]=[name,x,z,alt,direction-o.b.ry,pitch,fov]
  if(alt)groups.air.add(id)
 }
 if(window.Landmarks?.bethesda)places.bow=['Bow Bridge',-1074.057,-6315.582,0,-1.11,.045,66]
 if(window.Landmarks?.rockefeller||meta.places['1076262']){
  places.rockefeller=['Rockefeller Center',-505.62,-4413.41,0,-1.63354,.218,68]
  places.radio=['Radio City',-748,-4424,0,.68,.232,66]
 }
 add('liberty','Statue of Liberty','liberty',48,127,65,-.361,-.14,47)
 add('vessel','Vessel','hudson',-58,7,0,1.451,.37,65)
 add('yards','Hudson Yards','hudson',-178,466,170,.466,.016,58)
 add('ellis','Ellis Island','ellis',8,140,6,-.059,.073,44)
 if(window.Landmarks?.library){
   places.library=['New York Public Library',-390.24,-3733.916,0,-1.633543,.30,72]
   places.rose=['Rose Main Reading Room',-498.667024,-3769.186407,0,3.078846,.14,74]
   places.bryant=['Bryant Park',-616.795,-3719.682,0,1.50805,.089,66]
 }
 if(window.Landmarks?.cityHall||window.Landmarks?.civic||Object.keys(window.Landmarks).some(n=>/cityhall/i.test(n)))places.hall=['City Hall',258,1184,0,.072,.267,67]
 if(window.Landmarks?.nyse)places.exchange=['Wall Street',276,1888,0,-2.51,.25,72]
 add('lincoln','Lincoln Center','lincoln',25,0,0,-Math.PI/2,.137,52)
 if(window.Landmarks?.herald)places.herald=['Macy’s Herald Square',-684.06663,-3187.43278,0,-1,.35,67]
 if(window.Landmarks?.columbia){
   places.columbia=['Columbia University',-2305.249,-9724.245,0,-.06275,.186,55]
   places.low=['Low Memorial Library',-2309.826,-9797.101,0,-.06275,.5,84,9.5]
   groups.inside.add('low')
 }
 if(window.Landmarks?.un){
   places.un=['United Nations',694.6,-4108,0,2.799,.352,77]
   places.flags=['UN Plaza',707,-3967,0,1.486,.089,66]
 }
 add('plaza','The Plaza Hotel','plaza',-27,-15.55,0,-1.57,.32,67)
 add('cube','Apple Fifth Avenue','plaza',36,-15.45,0,1.57,.23,63)
 add('pulitzer','Pulitzer Fountain','plaza',-6,-40,0,Math.PI,.07,58)
 add('penn','Madison Square Garden','penn',-107,-59,0,1.986,.188,66)
 add('moynihan','Moynihan Train Hall','penn',-78,-59,0,-2,.19,63)
 if(window.Landmarks?.guggenheim){
   places.guggenheim=['Guggenheim Museum',-619.194,-7602.862,0,2.51805,.42,64]
   places.spiral=['Guggenheim · Rotunda',-590.5938,-7569.1493,0,1.34158,1.04,76]
   groups.inside.add('spiral')
 }
 if(window.Landmarks?.mulberry){
   places.mulberry=['Little Italy',448.985,-5.79,0,2.863,.29,65]
   places.amici=['Amici',463.473,76.481,0,-2.157,-.15,71]
   groups.inside.add('amici')
   places.lamela=['La Mela',469.74,67.321,0,-.557,.27,64]
 }
 if(window.Landmarks?.mulberryGrand){
   places.hester=['Hester Street',511.28,263.06,0,-.184,.275,66]
   places.gennaro=['Da Gennaro',501.192,253.642,0,-1.1854,-.0773,68]
   groups.inside.add('gennaro')
   places.napoli=['Mulberry at Hester',507.7,241.35,0,2.956,.21,63]
 }
 if(window.Landmarks?.mulberryCanal){
   places.canal=['Little Italy · Gateway',527.59,380.95,0,-.154,.25,66]
   places.cortile=['Il Cortile',507.343,292.725,0,-1.4153,-.032,68]
   groups.inside.add('cortile')
   places.ferrara=['La Bella Ferrara',531.558,348.967,0,1.7885,-.1169,72]
   groups.inside.add('ferrara')
 }
 if(window.Landmarks?.cloisters){
  const gate=(id,title,u,v,deg,tilt,h)=>{
   const [x,z]=project(u,v)
   places[id]=[title,x,z,0,deg*radians-theta,tilt*radians,68,k.height?h-k.height(x,z):h-61.5]
  }
  gate('cloisters','The Met Cloisters',-73.931608026,40.864651161,-.45,20,63.44)
  gate('cuxa','Cuxa Cloister',-73.931935042,40.864826347,19,-2,67.18)
  gate('postern','Postern Gate',-73.931282289,40.865194480,199,12,55.44)
  gate('bonnefont','Bonnefont Garden',-73.93207196,40.86452512,19,6,62.35)
  groups.inside.add('cuxa')
 }
 if(window.Landmarks?.seaport){
   places.seaport=['South Street Seaport',1025.4926,1651.84804,0,-2.08132,.14351,61]
   places.pier17=['Pier 17',933.23645,1652.15026,0,.79723,.18596,64]
 }
 if(window.CityVendors){
   places.cart=['53rd Street food cart',-768,-4667,0,3.08,.025,63]
   places.greenmarket=['Greenmarket',-74,-1866,0,3.14,.032,65]
 }
 if(window.Landmarks?.madisonSquare){
   places['madison-square']=['Madison Square Park',-222,-2370,0,1.373,.079,67]
   places.eataly=['Eataly Flatiron',-277.3,-2346.7,0,-1.47,.186,66]
 }
 if(window.Landmarks?.orchard){
   places.orchard=['Orchard Street',1046.21,-161.27,0,3.091,.212,65]
   places.sewing=['Tenement apartment',1042.147,-125.65,0,1.401,-.236,68,4.229]
   places.bookshop=['Tenement Museum shop',1035.75,-154.624,0,-2.068,-.032,67]
   groups.inside.add('sewing');groups.inside.add('bookshop')
 }
 add('theresa','Hotel Theresa','harlem125',17,-13,0,-2.30,.37,65)
 add('powell','Adam Clayton Powell Plaza','harlem125',40,-8.5,0,-.044,.255,64)
 add('victoria','Victoria Theater','harlem125',-112.4,1.7,0,-.525,.298,64)
 if(window.Landmarks?.strivers)places.strivers=['Strivers’ Row',-1644,-11530,0,.63,.21,71]
 add('gate6','Harlem carriage lane','strivers',-49.71,36.32,0,-.051,.064,65)
 add('one57','One57','one57',18,34.8,0,-1.24,.375,66)
 add('solow','9 West 57th Street','solow',11.6,29.7,0,-1.073,.194,63)
 add('essex','Central Park South','essex',24,-64.5,0,-2.569,.878,66)
 add('row57','Billionaires’ Row','one57',44.8,-540,241,-3.072,.073,64)
 add('viaduct','Manhattan Valley Viaduct','viaduct',-44,-21,0,2.08,.281,71)
 add('viaduct-platform','Broadway · Elevated station','viaduct',-7.6,6,0,3.05,-.07,71)
 if(places['viaduct-platform']){
    const entry=places['viaduct-platform']
    entry[7]=26.648-(k.height?.(entry[1],entry[2])||0)
 }
 add('white','West 139th Street','strivers',-35.21,-45.49,0,1.22,.132,64)
 if(window.Landmarks?.nomad){
   places.nomad=['NoMad Piazza',-356.9,-2475.9,0,-.43,.122,67]
   places.ned=['The Ned NoMad',-473,-2728,0,2.625,.432,68]
   places.greeley=['Greeley Square',-618,-3046,0,2.88,.119,68]
 }
 add('ansonia','The Ansonia','ansonia',-3,-83,0,-.958,.422,69)
 add('verdi','Verdi Square','ansonia',-10,-53,0,1.015,.171,62)
 add('broadway72','72nd Street Station','ansonia',5,-1,0,-.464,.112,64)
 add('sherman','Sherman Square','ansonia',-2.5,5.33,0,2.484,.088,64)
 add('beacon','Beacon Theatre','ansonia',-61,-191,0,1.152,.184,65)
 if(window.Landmarks?.staple){
   places.staple=['Staple Street',-304.501,799.574,0,-.40518,.22060,67]
   places['staple-bridge']=['Staple Street Skybridge',-318.948,766.594,0,2.72473,.2485,68]
 }
 if(window.Landmarks?.franklin)places.franklin=['Franklin Street',-275.043,632.120,0,.19622,.21054,67]
 add('broad85','85 Broad Street','stoneStreet',-14.74,15.69,0,-2.38377,.087,69)
 add('stonetavern','Stone Street Tavern','stoneStreet',4.8,-29.904,0,1.778,.1,65)
 add('stone','Stone Street','stoneStreet',-7,-2,0,.43,.06,66)
 add('hanover','Hanover Square','stoneStreet',24,-101,0,-2.82,.08,65)
 add('fraunces','Fraunces Tavern','stoneStreet',-36,104,0,1.28,.24,63)
 if(window.Landmarks?.eldridge){
   places.eldridge=['Eldridge Street Synagogue',1008.75,385.416,0,1.37968,.53405,78]
   places['museum-eldridge']=['Museum at Eldridge Street',1012.952,400.515,0,.54490,.29106,70]
   places['eldridge-street']=['Eldridge Street',1020.511,388.676,0,-.90215,.19261,67]
   places['east-broadway']=['East Broadway Mall',1044.608,520.522,0,-.65714,.15025,65]
 }
 if(window.Landmarks?.willis){
   for(const [id,title,x,z,yaw,pitch,fov,y] of [
     ['willis','Willis Avenue Bridge',276.028,-10809.95,.518,.057,72,12.499],
     ['third-ave-bridge','Third Avenue Bridge',-226.374,-11024.942,.589,.087,72,12.329],
     ['rfk-harlem','RFK Bridge',503.266,-10623.78,1.65,.23,76,20.299]
   ])places[id]=[title,x,z,0,yaw,pitch,fov,y-k.height(x,z)]
 }
 if(window.Landmarks?.libraryEast){
   places.boweryhall=['Bowery Savings Bank',1.176,-3823.464,0,3.078846,.178,73]
   places.cipriani=['Cipriani 42nd Street',.293,-3853.467,0,3.078846,.312,69]
   places.graybar=['Graybar Building',68.322,-3975.976,0,-1.633747,.337,69]
   groups.inside.add('boweryhall')
 }
 if(window.Landmarks?.astorPlace){
   places.astor=['Astor Place',285,-1137,0,.86,.102,76]
   places['public-theater']=['The Public Theater',262,-1031.19,0,1.5657,.345,77]
   places.foundation=['Foundation Building',309,-1146,0,1.922,.23,72]
   places.cooper=['41 Cooper Square',396.1,-1054,0,1.5,.39,74]
 }
 if(window.Landmarks?.fultonMarket){
   add('fultonmarket','Fulton Market','seaport',-42,-221,0,2.557,.246,69)
   add('peckslip','Peck Slip','seaport',147.4,-193.2,0,-1.319,.158,71)
   add('schermerhorn','Schermerhorn Row','seaport',-43.35,-184.8,0,-.766,.223,68)
 }
 if(window.Landmarks?.whitney){
   places.whitney=['Whitney Museum',-1554.53,-1213.17,0,-.505,.308,70]
   places['whitney-lobby']=['Whitney lobby',-1561.89,-1228.85,0,-1.194,.09,77]
   places.frenchette=['Frenchette Bakery',-1535,-1239.43,0,-.505,.195,75]
   places['whitney-air']=['Whitney from above',-1477,-1240,58,-1.40,-.357,69]
   places.meatpacking=['Little West 12th Street',-1461,-1358,0,-1.68,.137,68]
   places['brass-monkey']=['Brass Monkey',-1587.55,-1349.3,0,-.0654,.164,70]
   places.petrossian=["Vale Sky Gourmet",-1479,-1439,0,-.0624,.139,73]
   groups.air.add('whitney-air');groups.inside.add('whitney-lobby')
 }
 add('brookfield','Brookfield Place','batteryCity',-28.9,-43.6,0,1.84,.28,71)
 add('wintergarden','Winter Garden','batteryCity',33.99,-41.45,0,1.914,.225,74)
 add('northcove','North Cove Marina','batteryCity',-41.6,24.1,0,-1.744,.05,68)
 if(places.wintergarden)groups.inside.add('wintergarden')
 add('penn-one','PENN 1 · West 34th Street','pennWalk',-104.24,-38.87,0,-2.746,.27,68)
 add('social-stair','PENN 1 · Social stair','pennWalk',-111.91,-17.71,0,1.725,.182,68)
 add('west-34','West 34th Street','pennWalk',116.89,-58.48,0,-2.928,.252,68)
 add('target','Target · Herald Square','pennWalk',205.29,-39.93,0,-3.115,.23,68)
 add('west-34-station','West 34th · Seventh Avenue','pennWalk',-17.86,-35.41,0,-1.097,.21,68)
 if(window.Landmarks?.tudorCity){
   places.fordgarden=['Ford Foundation · Garden',532.233,-3900.455,0,-.647747,.337,78]
   groups.inside.add('fordgarden')
   places.tudor=['Tudor City Place',612.539,-3881.514,0,-1.630747,.104,60,22.83-(k.height?.(612.539,-3881.514)||0)]
   places.tudorgreens=['Tudor City · North Park',603.6,-3915.42,0,-1.48,.074,71]
 }
 if(window.Landmarks?.tribecaWest6){
   places['duane-park']=['Duane Park',-228.5544,874.2387,0,-1.69,.014,65]
   places.harrison=['Harrison Street',-437.95,775.975,0,-3.018,.209,66]
   places['playing-mantis']=['Playing Mantis',-282.993,548.217,0,2.70055,.143,71]
   places['hudson-south']=['Hudson Street',-230.113,848.008,0,-.413,.246,67]
 }
 if(window.Landmarks?.villageWest0){
   places.vanguard=['Village Vanguard',-807.85725,-1238.24759,0,-1.7232588,.17,70]
   places['vanguard-club']=['Village Vanguard · Jazz club',-825.49426,-1235.53758,0,-.559,.024,70,-3.109]
   groups.inside.add('vanguard-club')
   places['little-owl']=['Little Owl · Grove Street',-879,-731,0,1.367,.323,72]
   places['west-11th']=['West 11th Street',-930,-1202,0,-2.186,.174,73]
   places.bedford=['75½ Bedford Street',-775,-665,0,-2.518,.271,68]
   places['white-horse']=['White Horse Tavern',-1114,-1012,0,-2.307,.19,72]
 }
 if(window.Landmarks?.chelseaRows0){
   places['empire-diner']=['Empire Diner',-1683.0204,-2157.6499,0,1.50943,.066,74]
   places.west20=['414 West 20th Street',-1490.645,-1982.841,0,3.07851,.32,77]
   places.cushman=['Cushman Row',-1492,-1983.70,0,-1.211,.081,67]
   places.west22=['West 22nd Street',-1264,-2164,0,1.166,.103,67]
   places['diner-room']=['Empire Diner · Booths',-1678.64,-2157.29,0,3.057,-.044,75]
   groups.inside.add('diner-room')
 }
 if(window.Landmarks?.carnegieHill){
   places.carnegiehill=['Cooper Hewitt · Garden',-614.56,-7720.76,0,.7,.188,66]
   places.neuegalerie=['Neue Galerie',-610.78,-7369.32,0,2.212,.329,69]
   places.warburg=['Jewish Museum · Warburg Mansion',-648,-7855.94,0,.84,.462,68]
   places.park1185=['1185 Park Avenue · Vaulted entry',-329.065,-7995.9744,0,1.512,.268,69]
   places.ignatius=['St. Ignatius Loyola',-289.595,-7214.919,0,-2.003,.416,68]
   places.heavenlyrest=['Church of the Heavenly Rest',-633.545,-7671.485,0,1.269,.472,68]
   places.parkcourt=['1185 Park Avenue',-296.88,-7993.96,0,1.181,.176,68]
   places.greenberg=['William Greenberg Desserts',-452.117,-7082.79,0,-1.637,-.088,69]
   places.butterfield=['Butterfield Market',-470,-7363.7,0,-1.632,-.086,69]
 }
 if(window.Landmarks?.lenoxShake){
   places.lenox=['St. Martin’s · Lenox Avenue',-1118.96,-10257.80,0,2.1541,.337,72]
   places['harlem-shake']=['Harlem Shake',-1142.575,-10416.35,0,3.075,.12,72]
   places['mount-morris']=['West 121st Street',-1043.498,-10191.455,0,1.1571,.211,76]
   places.west122=['Kimball · West 122nd Street',-1215.277,-10259.557,0,-1.2649,.189,73]
 }
 add('penn-east','Penn Station · Plaza 33','pennWalk',-19.1,35,0,.404,.295,68)
 add('eighth','Five Penn Plaza','pennWalk',-227.32,21,0,-1.117,.241,68)
 if(places['social-stair'])groups.inside.add('social-stair')
 if(window.Landmarks?.collectPond){
   places['centre-court']=['Centre Street Courts',357,605.5,0,1.561,.443,68]
   places['collect-pond']=['Collect Pond Park',337.985,619.03,0,1.357,.27,68]
   places.engine31=['Engine Company 31',296.185,511.128,0,.746,.232,68]
   places['walker-bakery']=['Dragon Land Bakery',398.185,417.628,0,3.0817,.042,68]
   places['five-points']=['Columbus Park',520.185,586.128,0,-.309,.098,69]
 }
 if(window.Landmarks?.foley){
   places.foley=['Foley Square',393.498,818.012,0,1.2774,.323,67]
   places.marshall=['Thurgood Marshall Courthouse',385.903,862.809,0,1.9584,.457,73]
   places['foley-fountain']=['Thomas Paine Park',366.185,848.128,0,.939,.231,67]
 }
 if(window.BryantPark){
   places.lowell=['Lowell Fountain',-660.71,-3716.922,0,1.50805,.044,67]
   places.carrousel=['Le Carrousel',-595.491,-3683.596,0,-2.90254,.082,69]
   places.picnic=['Picnic Performances',-555.916,-3723.507,0,1.50805,.08,68]
 }
 add('schurz','Gracie Mansion','schurz',24.27,15.63,0,-.48,.145,70)
 add('henderson','Henderson Place','schurz',-97.54,138.4,0,.11,.13,77)
 add('finley','John Finley Walk','schurz',68.2,162,0,.043,-.03,73)
 if(places.finley){const p=places.finley;p[7]=9.746-(k.height?.(p[1],p[2])||0)}
 add('trader-joes','Trader Joe’s','sutton',-41.87,10.129,0,1.143,.256,74)
 add('guastavino','Guastavino’s','sutton',7.38,10.434,0,.028,.225,72)
 add('bridgemarket','Bridgemarket','sutton',-55.8,32.8,0,.36,.232,69)
 add('sutton','Sutton Place','sutton',154.75,48.1,0,-1.13,.274,69)
 if(places.guastavino){groups.inside.add('trader-joes');groups.inside.add('guastavino')}
 if(window.Landmarks?.highbridge){
   places['highbridge-air']=['High Bridge from above',-2085.75,-14342.17,65,-.973,-.31,63]
   groups.air.add('highbridge-air')
   places.highbridge=['High Bridge',-2194.264,-14389.773,0,1.12134,-.06,69,41.8-k.height(-2194.264,-14389.773)]
   places['high-tower']=['High Bridge Water Tower',-2252.808,-14361.532,0,-2.02026,.44,68,44.848-k.height(-2252.808,-14361.532)]
 }
 if(window.Landmarks?.chelseaArt){
   places['chelsea-galleries']=['Chelsea galleries',-1931,-2282,0,-.062,.196,75]
   places.gagosian=['Gagosian',-1931,-2297,0,-.081,.073,78]
   places['pace-gallery']=['Pace Gallery',-1877.42,-2357.1,0,2.151,.113,77]
   places['high-line-nine']=['High Line Nine',-1772.75,-2544.3,0,-.075,.036,71]
   places['chelsea-pizza']=['Highline Pizzeria',-1755.6,-2613.85,0,-.055,.195,72]
   places.hadid=['520 West 28th Street',-1773,-2560,0,-.823,.336,75,8.878]
   for(const id of ['gagosian','pace-gallery','high-line-nine'])groups.inside.add(id)
 }
 if(window.Landmarks?.moma){
   places.moma=['Museum of Modern Art',-614.508,-4679.194,0,-.614,.20,69]
   places['sculpture-garden']=['MoMA Sculpture Garden',-594.318,-4741.753,0,1.461,.095,68]
   places['mansion-row']=['West 54th Street',-560.657,-4762.148,0,.881,.19,66]
   places['moma-shop']=['MoMA Design Store',-641.663,-4673.288,0,3.07186,.04,65]
 }
 add('amnh','American Museum of Natural History','amnh',16.5,149.1,0,.069,.285,68)
 add('rotunda','Theodore Roosevelt Rotunda','amnh',20.1,95.21,0,0,.462,86)
 if(places.rotunda){places.rotunda[7]=8.55;groups.inside.add('rotunda')}
 add('hayden','Rose Center for Earth and Space','amnh',154,1,0,-1.48,.205,66)
 if(window.Landmarks?.westEnd){
   places.westend=['West End Avenue',-2292.610,-7249.879,0,.512,.388,72]
   places.pomander=['Pomander Walk',-2272.801,-7931.917,0,-.052,.095,70]
   places.riversidehouses=['Riverside houses',-2396.46,-7421.775,0,-2.121,.218,68]
   places.manhattandiner=['Manhattan Diner',-2173.22,-7970.54,0,1.503,-.136,71]
   places.joanofarc=['Joan of Arc Monument',-2513.1,-7814.54,0,.41,.223,69]
   places.annunciation=['Annunciation',-2310.022,-7675.618,0,-2.112,.511,72]
   places.talbagels=['Tal Bagels',-2153.34,-7636.02,0,1.508,-.105,69]
 }
 if(window.Landmarks?.upperBroadway){
   places.upperbroadway=['Broadway at West 80th',-2133,-6790,0,-.74,.15,66]
   places.zabars=['Zabar’s',-2157.4,-6808.5,0,-1.33,.09,63]
   places.zabarsinside=['Inside Zabar’s',-2180,-6807,0,-.133,-.13,66]
   places.firstbaptist=['First Baptist Church',-2135,-6696,0,-.916,.294,65]
   groups.inside.add('zabarsinside')
   places.apthorp=['The Apthorp',-2147,-6653.7,0,-1.648,.291,72]
 }
 if(window.CityParkland){
   places['umpire-rock']=window.Landmarks?.heckscher?
     ['Umpire Rock',-1097.620,-5408.510,0,1.527,-.175,47]:
     ['Umpire Rock',-1100,-5450,0,-2.807,.015,68]
   places['north-woods']=['North Woods',-1247,-9040,0,.314,-.042,66]
 }
 if(window.Landmarks?.christopher){
   places.stonewall=['Stonewall Inn',-714.97,-997.33,0,-.7623,.146,63]
   places['stonewall-bar']=['The bar at Stonewall Inn',-722.49,-1009.22,0,-1.423,-.026,81]
   groups.inside.add('stonewall-bar')
   places.matchaful=['Matchaful',-830,-895,0,-.684,.144,73]
   places['bleecker-north']=['Bleecker & Perry',-982,-987,0,-.798,.083,70]
 }
 add('lordtaylor','Lord & Taylor Building','ladiesMile',36,9,0,-2.228,.489,72)
 add('ladiesmile','Ladies’ Mile','ladiesMile',22,23,0,-.37,.18,66)
 add('sloane','W. & J. Sloane','ladiesMile',37,85,0,2.11,.469,68)
 add('935','935 Broadway','ladiesMile',-32,-113,0,-1.28,.19,67)
 add('gorham','Gorham Building','ladiesMile',55,92,0,-.98,.416,68)
 add('federal-rotunda','Federal Hall Rotunda','federalHall',0,10.75,0,0,.39,83)
 add('federal-dome','View to the dome','federalHall',-1.04,4.27,0,0,1.23,81)
 for(const id of ['federal-rotunda','federal-dome'])if(places[id]){
    places[id][7]=3.222;groups.inside.add(id)
 }
 add('stjohn','St John the Divine','stjohn',-120,-34,0,1.57,.442,68)
 add('nave','Cathedral nave','stjohn',-59,-34,0,1.57,.315,74)
 add('rose-window','Great Rose Window','stjohn',-24,-34,0,-1.57,.36,72)
 add('hungarian','Hungarian Pastry Shop','stjohn',-118.065,70.23,0,-1.57,.173,70)
 add('peace','Peace Fountain','stjohn',-65,56,0,-.91,.174,65)
 for(const id of ['nave','rose-window'])if(places[id]){
   const p=places[id]
   p[7]=39.57-(k.height?.(p[1],p[2])||0);groups.inside.add(id)
 }
 add('harlem-east','Harlem–125th Street · Regional Rail','harlemEast',-2.8,-10.1,0,.48,.27,75)
 add('metro-north','Regional Rail platform','harlemEast',-6.26,-8,0,0,-.03,71)
 if(places['metro-north']){const v=places['metro-north'];v[7]=15.48-(k.height?.(v[1],v[2])||0)}
 add('la-marqueta','La Marqueta','harlemEast',2.3,814.6,0,-.27,.16,72)
 add('lighthouse','Little Red Lighthouse','lighthouse',14,16,0,-.719,.252,61)
 add('gwb','George Washington Bridge Bus Station','gwb',255,8.5,0,-1.04,.27,64)
 add('northwalk','GWB North Walk','gwb',-55,-123,0,-1.57,.06,66)
 add('fulton-entry','Fulton Center doors','fulton',-27.25,-23.57,0,1.587,.19,81)
 add('fulton','Fulton Center','fulton',-15.04,-19.13,0,2.372,.19,85)
 add('fulton-sky','Sky Reflector-Net','fulton',-5.45,-8.36,0,2.372,1.08,85)
 if(places['fulton-sky']){places['fulton-sky'][7]=-4.835;groups.inside.add('fulton-sky');groups.inside.add('fulton')}
 add('trinitybuilding','Trinity Building','wallWest',-73,-104.75,0,-1.60945,.296,65)
 if(window.Landmarks?.theatres){
    places.shubert=['Shubert Theatre',-1100,-3931,0,-1.138,.198,68]
    places.alley=['Shubert Alley',-1096.46,-3947.47,0,-.107,.046,68]
    places.majestic=['The Majestic Theatre',-1164.812,-3926.86,0,-1.034,.233,68]
 }
 add('thames','Thames Street','wallWest',-70.5,-120.6,0,-1.61,.48,68)
 add('equitable','Equitable Building','wallWest',-74,-114.7,0,1.56,.34,66)
 for(const [bin,slug,label] of [[1029658,'bakery','Croissant et Café'],[1020103,'pizza','Romano Pizza']]){
   const p=k.portals?.byBin(bin)
   const d=slug==='bakery'?5.15:4.92,s=slug==='bakery'?0:-2.05
   if(p)places[slug]=[label,p.x+p.s*d+p.c*s,p.z+p.c*d-p.s*s,0,-p.ry-Math.atan2(s,d),slug==='bakery'?.09:.12,68]
 }
 add('dakota','The Dakota','dakota',11.054,13.83,0,-.80725,.395,68)
 add('dakota-gate','Dakota Arch','dakota',-44.75,-7.6,0,0,.255,64)
 // Same local bearing as the Imagine lettering in districts/dakota.js.
 add('imagine','Strawberry Fields','dakota',80.20466,14.54248,0,2.573,-.47,63)
 if(window.Landmarks?.strawberryFields){
   add('imagine-mosaic','Imagine mosaic','strawberryFields',-.76298,-1.19405,0,2.573,-.853,63)
   add('strawberry-fields','Strawberry Fields · Memorial walk','strawberryFields',-1.69082,-5.31919,0,2.77261,-.118,69)
 }
 add('sanremo','The San Remo','dakota',11,-160,0,-.686,.581,70)
 if(window.MetHall){
   add('great-hall','The Met · Great Hall','met',-.76,76.65,0,0,.275,77)
   if(places['great-hall']){places['great-hall'][7]=3.656;groups.inside.add('great-hall')}
 }
 if(window.Landmarks?.inwood){
   places.quisqueya=['Quisqueya Plaza',-3305.65,-16737.23,0,-1.247,.138,70]
   places.dyckman=['Broadway & Dyckman',-3301.52,-16738.18,0,.185,.15,70]
 }
 if(window.Landmarks?.dyckmanFarm)places.farmhouse=['Dyckman Farmhouse',-3071.49,-17102.68,0,-.946,.182,70]
 add('chelsea','Chelsea Market','chelseaMarket',59.75,-212.57,0,-1.57,.286,65)
 add('clock','Chelsea Market clock','chelseaMarket',22.09,-212.56,0,-1.596,.116,68)
 if(places.clock)groups.inside.add('clock')
 add('umbrellas','Gansevoort Plaza','chelseaMarket',63.2,-75,0,2.881,.143,65)
 if(window.Landmarks?.fortySecond)places['42nd']=['West 42nd Street',-642.06,-3791.07,0,1.21,.251,68]
 if(window.Landmarks?.oneVanderbilt)places.vanderbilt=['Vanderbilt Plaza',-142.677,-3848.493,0,-.48,.216,68]
 add('gansevoort','Gansevoort Street','chelseaMarket',42.45,121.4,0,-2.12,.115,68)
 add('seagram','Seagram Building','seagram',-26,4,0,1.385,.364,64)
 if(window.Landmarks?.avenueA){
   places.rays=['Ray’s Candy Store',1057.758,-1149.08,0,-1.41783,.10235,67]
   places.tompkins=['Tompkins Square Park',1069.581,-1210.002,0,.79973,-.00143,67]
   places['marks-tenements']=['East Village',990.675,-1209.212,0,1.39426,.04723,67]
 }
 if(window.Landmarks?.marksMiddle)places['theatre-80']=['Theatre 80',805.684,-1184.604,0,2.03305,.23261,67]
 if(window.Landmarks?.marksEast)places['st-marks-east']=['96 St. Marks Place',901.822,-1204.08,0,-2.97982,.36918,67]
 add('third875','875 Third Avenue','third875',10.28,-20.2,0,-2.646,.081,69)
 add('central-synagogue','Central Synagogue','centralSynagogue',41.78,-19.915,0,-2.259,.562,70)
 add('lipstick','Lipstick Building','lipstick',-37,31,0,.765,.497,66)
 add('stmarks','St. Marks Place','stmarks',9,-6.9,0,1.169,.188,68)
 add('gem','Second Avenue','stmarks',86,6.7,0,2.277,.112,67)
 add('poetica','Poetica Coffee','stmarks',90,11.88,0,-2.804,-.037,71)
 if(places.poetica)groups.inside.add('poetica')
 add('sylvan','Sylvan Terrace','sylvan',-67.5,7.3,0,1.565,.145,69)
 add('morris','Morris-Jumel Mansion','sylvan',43.85,23.7,0,-.347,.182,64)
 if(window.Landmarks?.katz){
    places.katz=['Katz’s Delicatessen',1021.91,-622.65,0,3.736,.247,63]
    places.deli=['Deli counter',1012.6,-609.87,0,2.988,.01,65]
    groups.inside.add('deli')
 }
 if(window.Landmarks?.russ)places.russ=['Russ & Daughters',930.61,-602.3,0,2.939,.28,65]
 if(window.Landmarks?.heights181){
   places.heights=['West 181st Street',-2788.39,-14917.1,0,-1.08,.15,70]
   places['heights-market']=['Dominican market',-2880.74,-14892.12,0,1.508,.03,70]
   groups.inside.add('heights-market')
 }
 if(window.Landmarks?.oculus?.walk){
   places['oculus-steps']=['Oculus · West entrance',-99.543,1492.68,0,1.6665,-.11,76,.122]
   add('oculus-hall','Oculus · Transit Hall','oculus',0,-1.15,0,Math.PI/2+.155,.35,80)
   if(places['oculus-hall']){places['oculus-hall'][7]=-10.3632;groups.inside.add('oculus-hall')}
 }
 if(window.Landmarks?.diamond){
  places.diamond=['47th Street',-401.535,-4207.926,0,-1.08868,.164,66]
  places.gilt=['Fifth & 48th',-423.71,-4305.73,0,.6496,.166,66]
 }
 if(window.Landmarks?.union){
  places.union=['Union Square Park',-13.2,-1663.5,0,.723,.16,65]
  places.market=['Union Square Greenmarket',12.9,-1837.4,0,-.99,.02,65]
 }
 // Both Mott storefronts have off-centre, recessed doors. Preserve
 // older bookmarks using the clear aisle behind the real opening.
 function mottDoor(bin,title,depth,pose){
   const p=k.portals?.byBin(bin)
   if(!p?.manual)return [title,...pose]
   return [title,p.x-depth*p.s,p.z-depth*p.c,0,-p.ry,-.044,70]
 }
 if(window.Landmarks?.mottCanal){
   places.mott=['Mott Street',608.485,420.135,0,2.974,.175,67]
   places.ccba=['Chinese Consolidated Benevolent Association',609.744,476.573,0,1.442,.501,72]
   places['big-wong']=mottDoor('1002397','Big Wong · Entrance',2.859,[602.59,462.68,0,-1.957,-.059,68])
   places.tenren=['Ten Ren',602.972,439.581,0,-1.705,-.022,65]
   groups.inside.add('big-wong');groups.inside.add('tenren')
 }
 if(window.Landmarks?.mottBayard){
   places.ming=['Ming Fay Book Store',635.424,564.362,0,1.426,.01,67]
   groups.inside.add('ming')
   places.fungwong=mottDoor('1001817','Mei Lai Wah · Entrance',1.231,[622.542,590.017,0,-1.257,-.032,69])
   groups.inside.add('fungwong')
 }
 if(window.Landmarks?.mottBayard)places.bayard=['Mott & Bayard',622.44,524.93,0,-.136,.21,66]
 if(window.Landmarks?.canal)places['canal-street']=['Canal Street',514,383.1,0,1.501,.134,66]
 if(window.Landmarks?.libraryWay)places['library-way']=['Library Way',-321.1828,-3731.1496,0,-1.63354,.035,65]
 add('subway','Canal Street station','subway',0,5.7,0,0,.083,68)
 add('platform','Canal Street · J to Bowery','subway',28,7.21,0,2.463,-.12,71)
 add('bowery-station','Bowery station · Delancey Street','bowery',29.95,-12.07,0,Math.PI/2,-.12,70)
 add('bowery-return','Bowery · J to Canal Street','bowery',-10.5,-1.63,0,-.647,-.12,71)
 add('bowery-train','Bowery · Active platform','bowery',17.45,-.49,0,-Math.PI/2,.04,70)
 for(const [key,station,y] of [['platform','subway',-7.89],['bowery-return','bowery',-11.80],['bowery-train','bowery',-11.80]]){
    const q=places[key],site=k.world.marks.places.find(o=>o.name===station)
    if(!q||!site)continue
    q[7]=site.Y+y-(k.height?.(q[1],q[2])??site.Y)
    groups.inside.add(key)
 }
 add('fifth','Fifth Avenue','fifth',10.5,155,0,-.244,.281,65)
 add('tiffany','Tiffany & Co.','fifth56',11.94,-25,0,2.39,.421,65)
 add('cartier','Cartier Mansion','fifth51',-9.7,-15,0,1.275,.284,61)
 add('fred','Fred F. French Building','fifth',-1.5,-82,0,.876,.27,60)
 add('saks','Saks Fifth Avenue','saks',116.2,-2,0,1.445,.312,63)
 add('atlas','Atlas','atlas',141.5,-84,0,-1.607,.213,53)
 add('gardens','Channel Gardens','saks',111,-10.8,0,-1.43,.107,57)
 add('macdougal','MacDougal Street','macdougal',3.8,-133,0,Math.PI+.14,.06,65)
 add('wha','Café Wha?','macdougal',-19.209,-9.378,0,-1.732,-.061,66)
 if(places.wha){places.wha[7]=-3.77;groups.inside.add('wha')}
 add('reggio','Caffe Reggio','macdougal',3.04,-14,0,-.71,.098,65)
 add('cellar','Comedy Cellar','macdougal',.85,-9.24,0,-.873,.096,65)
 add('riverside','Riverside Park','riverside',.22,44.92,0,0,.274,59)
 add('park-north','Park Avenue','helmsley',-3.72,-78.98,0,2.954,.35,68)
 add('stbarts','St. Bartholomew’s','stBarts',-49.16,.035,0,1.1,.295,65)
 add('lever','Lever House','lever',36.105,38.235,0,-.811,.42,66)
 add('jpmorgan','270 Park','jpmorgan',81.2,24.71,0,-1.256,.411,68)
 add('reservoir','Jacqueline Kennedy Onassis Reservoir','reservoir',23,-316.5,0,-2.974,.045,65)
 if(window.Landmarks?.reservoir)places.gatehouse=['South Gate House',-798.4132,-7318.1937,0,-.069,.124,41]
 if(window.Landmarks?.gapstow){
   places.gapstow=['Gapstow Bridge',-651.293,-5372.604,0,-1.015,.049,58]
   places.pond=['The Pond',-692.33248,-5396.38547,0,2.64,.065,68]
 }
 if(window.Landmarks?.washingtonMews){
   add('mews','Washington Mews','washington',11,-80.6,0,1.555,.124,65)
   add('chess','Chess Plaza','washington',-138,107,0,.848,-.19,65)
   add('row','The Row','washington',110,-27,0,-1.287,.22,65)
 }
 if(window.Landmarks?.knickerbocker)places.knickerbocker=['The Knickerbocker',-860.158,-3777.78,0,3.0788,.244,76]
 if(window.Landmarks?.broomeEast)places['broome-east']=['Broome & Lafayette',348,-5.11,0,-1.957,.171,66]
 add('bleecker','Bleecker Street','perry',-2,9,0,.5,.175,64)
 add('perry','Perry Street','perry',96,-2,0,-2.575,.193,64)
 add('broome-west','Broome & Crosby','broomeWest',-8,3,0,1.29,.185,65)
 add('centre-st','Centre Street','centre',-8.4,-79,0,Math.PI-.17,.105,66)
 add('pagoda','Canal Street','centre',15.1,109.7,0,-.785,.241,64)
 add('columbus','Columbus Circle','columbus',29,2.65,0,-Math.PI/2+.091,.215,58)
 if(window.Landmarks?.mall)places.mall=['The Mall & Literary Walk',-809.3190313,-5841.75314,0,-.28091273,.09,64]
 if(window.Landmarks?.grandWest)places.grand=['Grand Street',193,137,0,1.64,.18,67]
 if(window.Landmarks?.grandEast)places.centre=['Grand at Centre',362,137,0,1.107,.158,67]
 if(window.Landmarks?.apollo)places.apollo=['Apollo Theater',-1597.161,-10465.877,0,.496,.227,62]
 if(window.Landmarks?.chinatown){
   places.pell=['Pell Street',694.747,582.637,0,-1.83,.225,65]
   places.doyers=['Doyers Street',707.186,587.974,0,2.813,.165,69]
 }
 if(window.Landmarks?.met)places.met=['The Met',-580.195,-7046.298,0,-1.63354,.22,66]
 add('patrick','St. Patrick’s Cathedral','patrick',0,88,0,0,.445,68)
 add('spires','Cathedral spires','patrick',73,158,63,-.54,-.128,50)
 if(window.Landmarks?.whitehall)places.whitehall=['Staten Island Ferry',410.126,2496.858,0,2.31903,.22909,69]
 if(window.Landmarks?.littleisland){
   const x=-1728.18348,z=-1377.68645
   const deck=window.Landmarks.littleisland.walk(88,17,0)-(k.height?.(x,z)||0)
   places.littleisland=['Little Island',x,z,0,-1.63354,.09,70,deck]
 }
 if(k.tram){
   const stops=k.tram.cameras()
   for(const [key,record,title] of [['tram',stops.manhattan,'Roosevelt Island Tram'],['roosevelt',stops.island,'Roosevelt Island'],['east-river',stops.midspan,'Queensboro Bridge']]){
    const {x,z,y,yaw,pitch}=record
    places[key]=[title,x,z,key==='east-river'?y:0,yaw,pitch,71,y-1.58-(k.height?.(x,z)||0)]
   }
   groups.air.add('east-river')
 }
 if(window.Landmarks?.nyse){
   places.nyse=['New York Stock Exchange',279,1924,0,-1.449,.519,75]
   places.federal=['Federal Hall',280,1884,0,0,.201,67]
   places.trinity=['Trinity Church',198,1866,0,-1.481,.354,68]
   places.wall=['Wall Street to Trinity',246,1870,0,-1.485,.137,65]
 }
 if(Object.keys(window.Landmarks).some(n=>/bull/i.test(n)))places.bull=['Charging Bull',158.97,2140.63,0,2.95,-.053,48]
 if(window.HighLineClearance)places.highline=['The High Line',-1641.873,-1689.77,0,-.06275,.05,68,9.32]
 if(window.Landmarks?.artistsGate){
   places['artists-gate']=['Artists’ Gate',-842.674383,-5177.505481,0,.712194,.318,59]
   places['artisans-gate']=['Artisans’ Gate',-1097.732106,-5162.304067,0,-.265068,-.24,53]
   regions['artists-gate']=regions['artisans-gate']='Central Park South'
 }
 window.CityAdditions?.({k,nav,places,regions,groups,add})
 const explorer=$('guide'),search=$('query'),results=$('results'),paper=$('paper'),ctx=paper.getContext('2d')
 let data=null,fetching=null,category='all',open=false,W=0,H=0,scale=.105,X=-410,Z=-3380,pin=null,mouse=null,focus=null,selected='',routeSeq=0
 let pins=[],districts=[],atlasLines=null
 const coverage=window.CityCoverage?.(k,meta,()=>{if(open)drawMap()})
 const rowTitle=name=>name.replace(/\s+/g,' ').replace(/\b(\d+) (Street|Avenue)\b/g,(_,n,s)=>n+((n%100>10&&n%100<14)?'th':['th','st','nd','rd'][n%10]||'th')+' '+s)
 const {fmt}=CityAtlas
 const businesses=(k.portals?.list||[]).map(p=>{
   const id='shop/'+p.id
   const kinds={gallery:'Art gallery',theatre:'Theatre',noodle:'Noodles',books:'Bookshop',juice:'Juice bar',dining:'Restaurant',wine:'Wine shop',salon:'Salon',deli:'Deli',coffee:'Coffee',bank:'Bank',barber:'Barber',shop:'Store',pizza:'Pizza',bakery:'Bakery',market:'Market',pharmacy:'Pharmacy',bar:'Bar'}
   const kind=kinds[p.kind]||'Shop'
   const place=[p.title,p.x,p.z,0]
   return {id,p,place,kind,hay:fmt(p.label+' '+p.address+' '+kind+' '+p.kind),title:fmt(p.label)}
 })
 const businessIds=new Map(businesses.map(q=>[q.id,q]))
 const trip=window.CityJourney?.(k,nav,places,regions,groups,businessIds)
 let nearby=[]
 const storeButton=$('filters').querySelector('[data-cat=shops]')
 storeButton.hidden=!businesses.length
 function filterShops(text){
   const q=category==='shops'
   $('shopInfo').hidden=!q
   if(!(q||text.length>=2&&category==='all')){
     nearby=[];return
   }
   const tokens=text.split(' ')
   nearby=businesses.filter(b=>tokens.every(t=>b.hay.includes(t)))
   for(let b of nearby)b.score=(text&&b.title.startsWith(text)?-3e9:text&&b.hay.includes(text)?-1e9:0)+(b.p.x-X)**2+(b.p.z-Z)**2
   nearby.sort((a,b)=>a.score-b.score)
   nearby.length=Math.min(nearby.length,q?56:11)
 }
 function kindOf(id){return groups.air.has(id)?'air':groups.inside.has(id)?'inside':'streets'}
 // The player shares one clock with the vessels. Snapshot it when G is
 // opened. Selecting a boat then arrives at exactly the spot on the map.
 const sailings=new Map(),channels=[]
 function snapshotFerries(){
   const fleet=k.world?.ferries
   sailings.clear()
   if(!fleet?.routes)return
   const routes=fleet.routes.concat(fleet.riverRoutes||[])
   if(!channels.length)for(const r of routes){
     const p=new Path2D()
     for(const {x,z} of r.path)p.lineTo(x,z)
     channels.push(p)
   }
   for(const r of routes)for(let i=0;i<r.offsets.length;i++){
     const key=r.name+':'+i,liberty=r.loop
     const frame=fleet.deck(key,k.time.value,key==='liberty:1'?-1:1)
     if(!frame)continue
     const name=frame.river?frame.title+' ferry':liberty?'Liberty ferry':'Staten Island Ferry'
     const area=frame.river?(frame.stop?.title||'To '+frame.next.title):liberty?(frame.z<3100?'The Battery':frame.z>4600?'Liberty Island':
       frame.x< -924?'Ellis Island':'Upper Bay'):frame.dir>0?'Toward St. George':'Toward Whitehall'
     const code='ride/'+r.name+'/'+i
     sailings.set(code,[name+' · '+(i+1),frame.x,frame.z,frame.y,area,key])
   }
 }
 function drawChannels(){
   if(coverage?.visible||category!=='all'||Z+H/(2*scale)< -9100)return
   ctx.save();ctx.setLineDash([4/scale,5/scale]);ctx.lineWidth=1.5/scale
   ctx.strokeStyle='#387284a6'
   for(const c of channels)ctx.stroke(c)
   ctx.restore()
 }
 function mapCandidates(){
   const list=[]
   if(!routing&&category==='all'&&!coverage?.visible)for(const q of sailings)list.push(q)
   for(const q of nearby)list.push([q.id,q.place])
   if(category!=='shops'){
     for(const q of Object.entries(places)){
       if(routing&&trip&&!trip.offered(q[0]))continue
       if(category==='all'||kindOf(q[0])===category)list.push(q)
     }
   }
   return list
 }
 const district=(n,lon,lat)=>districts.push([n,...project(lon,lat)])
 ;[['INWOOD',-73.9239,40.867],['WASHINGTON HEIGHTS',-73.937,40.8452],['HARLEM',-73.944,40.811],['MORNINGSIDE HEIGHTS',-73.963,40.8082],['EAST HARLEM',-73.94,40.793],['UPPER WEST SIDE',-73.978,40.782],['UPPER EAST SIDE',-73.959,40.771],['CENTRAL PARK',-73.966,40.7852],['MIDTOWN',-73.985,40.7546],['CHELSEA',-74.002,40.745],['MURRAY HILL',-73.975,40.7464],['WEST VILLAGE',-74.007,40.735],['EAST VILLAGE',-73.983,40.727],['SOHO',-74.0015,40.7232],['TRIBECA',-74.009,40.7173],['CHINATOWN',-73.9975,40.7151],['LOWER EAST SIDE',-73.9846,40.7154],['FINANCIAL DISTRICT',-74.01,40.7078]].forEach(d=>district(...d))
 const coord=(x,z)=>[W*.5+(x-X)*scale,H*.5+(z-Z)*scale]
 const ground=(u,v)=>[X+(u-W*.5)/scale,Z+(v-H*.5)/scale]
 const directions=()=>!k.fares?.active&&k.playerCar?.active&&nav.motor?.()?.guide
 const activeGuide=()=>k.fares?.guide||k.playerCar?.guide
 const canPlan=()=>trip?trip.allowed():!!directions()
 let routing=false
 const startRoute=(x,z,label,id=null)=>{
   if(trip?trip.start(id,[label,x,z]):directions()?.start(x,z,label)){
     routeSeq++
     close()
     return true
   }
   return false
 }
 function destination(id){
   const p=places[id]||businessIds.get(id)?.place
   if(p)return startRoute(p[1],p[2],p[0],id)
   return false
 }
 function routeTools(on){
   const tool=directions(),goal=trip?.target||tool?.goal
   routing=canPlan()&&!!on
   explorer.classList.toggle('navigating',routing)
   $('route-tools').hidden=!canPlan()
   $('route-stop').hidden=!goal
   $('route-mode').setAttribute('aria-pressed',String(routing))
   $('jump-mode')?.setAttribute('aria-pressed',String(!routing))
   $('route-info').textContent=routing?goal?.label||'Drive from here':'Go instantly'
   $('route-info').title=goal?.label||''
   const fly=$('filters').querySelector('[data-cat=air]')
   if(fly)fly.hidden=routing
   if(routing&&category==='air'){
     category='all'
     for(const b of $('filters').children)b.classList.toggle('on',b.dataset.cat==='all')
   }
   search.placeholder=routing?'Find a destination':'Search places or addresses'
   $('hint').textContent=!routing?'Drag to pan  ·  Scroll to zoom  ·  Pick a place to jump':
     trip?.phase==='walk'?'On foot  ·  Follow the arrow to the pin':
     goal?'Blue line to drive  ·  Dotted line on foot':'Pick a place to drive there from here'
 }
 function chooseMode(on){
   routeTools(on)
   pin=null;$('placepin').hidden=true
   matches()
   if(!matchMedia('(pointer:coarse)').matches)search.focus({preventScroll:true})
 }
 $('route-mode').onclick=()=>chooseMode(true)
 if($('jump-mode'))$('jump-mode').onclick=()=>chooseMode(false)
 $('route-stop').onclick=()=>{
   if(!trip?.end())directions()?.finish()
   routeTools(false);matches()
 }
 $('route-here').onclick=()=>{if(pin)startRoute(pin.x,pin.z,$('address').textContent)}
 function drawRoute(){
   const g=activeGuide(),goal=trip?.target
   if(!g?.legs?.length&&!goal)return
   ctx.save()
   ctx.lineJoin='round';ctx.lineCap='round'
   const [x,z]=k.playerCar?[k.playerCar.x,k.playerCar.z]:nav.state()
   let last=coord(x,z)
   if(g?.legs?.length){
     ctx.beginPath();ctx.moveTo(...last)
     for(let j=g.index;j<g.legs.length;j++){
       last=coord(g.legs[j][2],g.legs[j][3]);ctx.lineTo(...last)
     }
     ctx.lineWidth=7.5;ctx.strokeStyle='#fffdf3';ctx.stroke()
     ctx.lineWidth=4.4;ctx.strokeStyle='#1674c8';ctx.stroke()
   }
   if(goal){
     const finish=coord(goal.x,goal.z)
     if(Math.hypot(finish[0]-last[0],finish[1]-last[1])>9&&(g||trip.phase==='walk')){
       ctx.beginPath();ctx.moveTo(...last)
       for(const p of trip.walk||[])ctx.lineTo(...coord(p.x,p.z))
       ctx.lineTo(...finish)
       ctx.lineWidth=4;ctx.strokeStyle='#fffdf3';ctx.stroke()
       ctx.setLineDash([4,5]);ctx.lineWidth=2.6;ctx.strokeStyle='#9f4626';ctx.stroke();ctx.setLineDash([])
     }
     last=finish
   }
   ctx.beginPath();ctx.arc(...last,7.5,0,Math.PI*2)
   ctx.lineWidth=2.6;ctx.strokeStyle='#fff';ctx.fillStyle='#bf502e';ctx.fill();ctx.stroke()
   if(goal&&last[0]>8&&last[0]<W-8&&last[1]>8&&last[1]<H-8){
     // Label the actual entrance, even at the scale of an entire trip
     // when ordinary landmark labels have yielded to street geometry.
     let title=trip.phase==='walk'&&goal.door!=='Map pin'?goal.door:goal.label
     ctx.font='600 12px Segoe UI, sans-serif'
     if(title.length>30)title=title.slice(0,29)+'…'
     const w=ctx.measureText(title).width+18
     const u=Math.max(5,Math.min(W-5-w,last[0]-w/2)),[px,pz]=coord(x,z)
     const overPlayer=px>u-12&&px<u+w+12&&pz>last[1]-50&&pz<last[1]+4
     const v=last[1]<(u<214?93:43)||overPlayer&&last[1]<H-44?last[1]+14:last[1]-39
     ctx.beginPath();ctx.roundRect(u,v,w,25,6)
     ctx.fillStyle='#893f26';ctx.lineWidth=2;ctx.fill();ctx.stroke()
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fffdf6'
     ctx.fillText(title,u+w/2,v+12.5)
   }
   ctx.restore()
 }
 let sampling=false
 function drawMap(){
   if(!open&&!sampling)return
   const ratio=Math.min(2,window.devicePixelRatio)
   const w=paper.clientWidth,h=paper.clientHeight
   if(w<20||h<20)return
   if(W!==w||H!==h||paper.width!==Math.round(w*ratio)){
    W=w;H=h;paper.width=Math.round(W*ratio);paper.height=Math.round(H*ratio)
   }
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#adc9cd';ctx.fillRect(0,0,W,H)
   ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,scale);ctx.translate(-X,-Z)
   const paint=(paths,fill,stroke,border)=>{
    ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=border/scale
    for(let p of paths){ctx.beginPath();for(let i=0;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();ctx.fill();if(border)ctx.stroke()}
   }
   paint(meta.shore,'#e4dfd2','#91adaa',1)
   drawChannels()
   if(data){
    ctx.fillStyle='#bdcca6';ctx.fill(data.grass)
    ctx.fillStyle='#90babe';ctx.fill(data.ponds)
    ctx.strokeStyle='#faf9ef';ctx.lineCap='round'
    for(let i=0;i<3;i++){
      if(!i&&scale<.056)continue
      ctx.lineWidth=Math.max([.56,1,1.6][i]/scale,[6,10,17][i]);ctx.stroke(atlasLines[i])
    }
   }
   // Draw the modelled cast-iron district on the same geographic grid.
   if(coverage?.visible)coverage.paint(ctx,X,Z,scale,W,H)
   else if(scale>.19){
    ctx.fillStyle='#b5aa9864'
    for(let b of k.survey.lots.concat(k.survey.hero)){
      ctx.save();ctx.translate(b.x,b.z);ctx.rotate(-b.ry);ctx.fillRect(-b.w*.5+.25,-b.depth,b.w-.5,b.depth-.35);ctx.restore()
    }
   }
   ctx.restore()
   ctx.textAlign='center';ctx.textBaseline='middle'
   if(coverage?.visible&&scale<.065)coverage.regions(ctx,districts,coord,W,H,scale)
   else if(scale>.024){
    let last=-1000
    for(let [txt,x,z] of districts){
     let [u,v]=coord(x,z)
     if(u< -70||v<0||v>H||u>W+70)continue
     if(scale<.054&&Math.abs(last-v)<54)continue
     last=v
     ctx.font='600 11px Segoe UI, sans-serif';ctx.fillStyle='#6b71678f';ctx.fillText(txt,u,v)
    }
   }
   if(scale>.245&&data){
    const cache=new Set()
    for(let j=0;j<roads.length;j+=7){
      const id=roads[j+4]
      if(roads[j+6]!==1||cache.has(id))continue
      const x=roads[j],z=roads[j+1],dx=roads[j+2]-x,dz=roads[j+3]-z
      const u=W*.5+(x+dx*.5-X)*scale,v=H*.5+(z+dz*.5-Z)*scale
      if(u<25||v<20||u>W-25||v>H-20||(dx*dx+dz*dz)*scale*scale<1600)continue
      let a=Math.atan2(dz,dx)
      if(Math.cos(a)<-.12)a+=Math.PI
      cache.add(id);ctx.save();ctx.translate(u,v);ctx.rotate(a);ctx.font='10px Segoe UI, sans-serif';ctx.fillStyle='#746f62';ctx.fillText(rowTitle(meta.streets[id]||''),0,0);ctx.restore()
    }
   }
   const [x,z,dir]=nav.state(),[cx,cz]=coord(x,z),routeMask=activeGuide()
   function dot(u,v,r,color,edge='#fff'){
    ctx.fillStyle=color;ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);ctx.fill();ctx.stroke()
   }
   pins=[]
   let named=[]
   for(const [id,record] of mapCandidates()){
    if(coverage?.visible&&id!==focus&&category!=='shops'&&scale<.159)continue
    const [label,px,pz,alt]=record,entry=routing&&trip?.entrance(id)
    const [u,v]=entry?coord(entry.x,entry.z):coord(px,pz)
    if(u<0||v<0||u>W||v>H)continue
    if(id!==focus&&pins.some(p=>(p.u-u)**2+(p.v-v)**2<256))continue
    pins.push({u,v,id})
    if(id!==focus&&coverage?.visible&&category!=='shops')dot(u,v,3.4,'#20382b')
    else if(id!==focus&&id.startsWith('ride/')){
     dot(u,v,6.3,'#0d6976')
     ctx.strokeStyle='#fff';ctx.lineWidth=1.2
     ctx.beginPath();ctx.moveTo(u-3.5,v-.2);ctx.lineTo(u-2,v+2.2);ctx.lineTo(u+2,v+2.2);ctx.lineTo(u+3.5,v-.2)
     ctx.closePath();ctx.moveTo(u-1,v-.5);ctx.lineTo(u-1,v-2.2);ctx.lineTo(u+1,v-2.2);ctx.lineTo(u+1,v-.5);ctx.stroke()
    }
    else if(id!==focus)dot(u,v,id.startsWith('shop/')?4.5:5,id.startsWith('shop/')?'#a15b34':alt?'#42728a':'#1d4138')
    if((scale>(id.startsWith('shop/')?.36:.069)||id===focus)&&u<W-68&&v>26){
     if(routeMask&&id!==focus&&Math.abs(u-cx)<100&&Math.abs(v-cz)<13)continue
     const text=id.startsWith('ride/')?label:label.split(' ·')[0]
     if(routing&&id!==focus&&(text===trip?.target?.label||named.some(a=>a.text===text)))continue
     ctx.font='600 11px Segoe UI, sans-serif'
     let w=ctx.measureText(text).width+22
     if(id!==focus&&(named.some(a=>Math.abs(a.v-v)<22&&u<a.u+a.w&&u+w>a.u)||u+w>W-5))continue
     named.push({u,v,w,text,id})
    }
   }
   ctx.textAlign='left';ctx.lineJoin='round'
   for(let a of named){
    ctx.lineWidth=3.5;ctx.strokeStyle='#fbf8edf1';ctx.strokeText(a.text,a.u+10,a.v)
    ctx.fillStyle='#263931';ctx.fillText(a.text,a.u+10,a.v)
   }
   const focusPlace=focus&&(places[focus]||sailings.get(focus)||businessIds.get(focus)?.place)
   if(focusPlace){
    const entry=routing&&trip?.entrance(focus)
    const [u,v]=entry?coord(entry.x,entry.z):coord(focusPlace[1],focusPlace[2])
    dot(u,v,7,'#d27737')
   }
   drawRoute()
   ctx.save();ctx.translate(cx,cz);ctx.rotate(k.playerCar?.active?k.playerCar.yaw:dir)
   ctx.beginPath();ctx.moveTo(-17,-32);ctx.lineTo(0,1);ctx.lineTo(17,-32);ctx.fillStyle='#166bb944';ctx.fill();ctx.restore()
   dot(cx,cz,6,'#176bbe')
   if(pin)dot(...coord(pin.x,pin.z),7,'#d27737')
   ctx.save();ctx.translate(28,32);ctx.rotate(-theta);ctx.strokeStyle='#26362e';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-4,3);ctx.lineTo(0,-7);ctx.lineTo(4,3);ctx.lineTo(0,1);ctx.closePath();ctx.stroke();ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillStyle='#26362e';ctx.fillText('N',0,-15);ctx.restore()
 }
 async function preload(){
  if(!fetching)fetching=CityAtlas.read().then(async d=>{
    d.grass=new Path2D();d.ponds=new Path2D()
    const q=d.shapes
    for(let j=0;j<q.length;){
      const n=q[j++],path=n<0?d.ponds:d.grass,end=j+Math.abs(n)
      if(j===end)continue
      path.moveTo(q[j],q[j+1]);j+=2
      while(j<end){path.lineTo(q[j],q[j+1]);j+=2}
      path.closePath()
    }
    const lines=[new Path2D(),new Path2D(),new Path2D()],r=d.street
    k.minimap?.load(r,q,meta)
    let at=performance.now()
    for(let i=0;i<r.length;i+=7){
      const p=lines[r[i+5]<55?0:r[i+5]<90?1:2]
      if(r[i+6]<5||r[i+6]===6){p.moveTo(r[i],r[i+1]);p.lineTo(r[i+2],r[i+3])}
      if((i&2047)===0&&performance.now()-at>3.2){
        await new Promise(res=>setTimeout(res,0));at=performance.now()
      }
    }
    d.shapes=null;roads=r;atlasLines=lines;data=d
    if(open){
      if(search.value.trim().length>1&&category==='all')matches()
      else drawMap()
    }
  }).catch(e=>{fetching=null;console.warn(e)})
  return fetching
 }
 const drives=[['met','Fifth Avenue at the Met'],['fifth','Fifth Avenue in Midtown'],['west','Central Park West'],['south','Central Park South'],['transverse','79th Street through Central Park'],['crosstown','86th Street through Central Park'],['park','Park Avenue'],['madison','Madison Avenue'],['bryant','42nd Street'],['times','Times Square'],['greene','Greene Street']]
 function travel(id,title,detail){
  if(id==='activities'&&k.menu?.browse){
    if(open)close()
    if(k.driveHelp?.open)k.driveHelp.close()
    k.menu.browse()
    return true
  }
  if(open)close()
  if(k.driveHelp?.open)k.driveHelp.close()
  if(!k.arrival)return jump(id)
  const [kind,road]=id.split('/')
  const activity={courier:'Bike courier',taxi:'Taxi shift',tour:'Taxi ride',trial:'Time trial'}[kind]
  const drive=kind==='drive'&&(drives.find(r=>r[0]===road)?.[1]||'Drive in Manhattan')
  const label=places[id]?.[0]||alias[id]||businessIds.get(id)?.p.title||sailings.get(id)?.[0]||
      drive||activity||(kind==='a'||id.startsWith('view/a/')?'Manhattan from above':'New York City')
  return k.arrival.take(title||label,detail||regions[id]||'Manhattan',()=>jump(id))
 }
 function select(id,title,detail){
  if(!window.walk)return
  history.replaceState(null,'','#'+id);travel(id,title,detail)
  document.activeElement?.blur()
 }
 // Hundreds of distant results need no DOM or layout until the user scrolls.
 const placeKeywords=new Map()
 const rowIds=new WeakMap()
 const also={skate:'rockefeller center ice skating timed laps 30 rock skaters skate rink winter',carriage:'central park south horse and carriage brougham ride horses trot coach tour T','kerbs-landing':'conservatory water model sailboats remote control T sailboat yacht pond',rowboat:'row boats rides rentals boathouse lake bow bridge T','pier62-gate':'Chelsea carousel animals ride ticket gate T','carousel-gate':'Bryant Park carousel horses ride ticket gate T','le-carrousel':'Le Carrousel carousel horses Bryant Park',platform:'Subway Canal Street trains J Z RAIL',subway:'RAIL Broadway J Z New York subway train',amici:'Amici Restaurant Little Italy',pagoda:'Canal Centre Street Chinatown',mall:'Central Park elm trees',columbus:'Columbus Circle southwest entrance',empire:'350 5th Avenue 350 Fifth Avenue',times:'Times Square Theater District',washington:'Washington Square Park NYU arch',concourse:'Grand Central Station',rockefeller:'30 Rock',duffy:'TKTS Times Square',oneworld:'One World Trade Center Freedom Tower',met:'Museum Mile MET',nyse:'NYSE Wall Street',patrick:'St Patrick cathedral Saint Patricks',pell:'Mott Street',tram:'tramway gondola Roosevelt Island cable car T'}
 let resultRows=[],nextRow=0
 function appendRows(){
   if(nextRow===resultRows.length)return
   const page=document.createDocumentFragment(),end=Math.min(resultRows.length,nextRow+66)
   while(nextRow<end){
      const q=resultRows[nextRow++]
      page.append(typeof q==='function'?q():q)
   }
   results.append(page)
 }
 results.onscroll=()=>{
   if(results.scrollHeight-results.scrollTop<results.clientHeight+520)appendRows()
 }
 results.onfocusin=e=>{if(e.target===results.lastElementChild)appendRows()}
 function row(label,area,id,kind,handler){
  return ()=>{

   const btn=document.createElement('button'),circle=document.createElement('span'),wrap=document.createElement('span'),title=document.createElement('b'),desc=document.createElement('em'),arrow=document.createElement('span')
   circle.className='tag '+kind;circle.textContent=kind==='boat'?'≈':kind==='shops'?'◇':kind==='air'?'↑':kind==='inside'?'◇':'•'
   title.textContent=label;desc.textContent=area;arrow.className='arrow';arrow.textContent='↗'
   wrap.append(title,desc);btn.append(circle,wrap,arrow);btn.onclick=handler
   btn.title=(routing?'Directions to ':'Jump to ')+label
   if(routing)arrow.textContent='↱'
   if(id){
     rowIds.set(btn,id)
     btn.onmouseenter=()=>{if(!explorer.dataset.padMap){focus=id;drawMap()}}
   }
   return btn
  }
 }
 const order=['1','times','concourse','midtown-air','bethesda','washington','bridge','tram','rose','highline','vessel','grand','broome-west','centre-st','mott','pell','mulberry','amici','canal','subway','platform','met','spiral','apollo','patrick','duffy','empire','flatiron','central','chrysler','park-air','oneworld','oculus','memorial','liberty','rockefeller','radio','bow','harbor','fly','6','2','3','4','5','7','8']
 function matches(){
  const text=fmt(search.value),out={childNodes:[],append(v){this.childNodes.push(v)}}
  filterShops(text)
  if(!routing&&(category==='all'||category==='streets')&&window.CityMotor&&/^(drive|driving|car|cars|electric|ev|touring|fastback)( |$)/.test(text)){
    const query=text.replace(/^\w+\s*/,'')
    for(const [id,name] of drives){
      if(query&&!fmt(name).includes(query))continue
      out.append(row('Drive · '+name,'Grand tourer',null,'streets',()=>select('drive/'+id)))
    }
  }
  if(!routing&&category==='all'&&(text||Z>2370||k.passenger)){
   for(const [id,[name,x,z,y,area,key]] of sailings){
     const terms=key.startsWith('whitehall')?'Whitehall St George':key.startsWith('liberty')?'Statue of Liberty Ellis Island Battery':'River ferry East River Wall Street Pier 11'
     if(text&&!fmt(name+' '+area+' '+terms+' New York Harbor ferry ride boat').includes(text))continue
     out.append(row(name,(k.passenger===key?'Aboard':'Board')+' · '+area,id,'boat',()=>select(id)))
   }
  }
     if(!routing&&window.CherryCarriage&&category==='all'&&text&&fmt('carriage horse ride cherry hill trot open coach').includes(text)){
     for(const [gate,place] of [['','Cherry Hill'],['-west','Sheep Meadow'],['-south','Columbus Circle'],['-east','Past the zoo'],['-terrace','Terrace Drive']]){
       const code='ride/carriage'+gate
       out.append(row('Carriage · '+place,'Ride · Central Park','','streets',()=>select(code)))
     }
   }
   for(let id of new Set([...order,...Object.keys(places)])){
   if(!places[id])continue
   if(routing&&trip&&!trip.offered(id))continue
   const kind=groups.air.has(id)?'air':groups.inside.has(id)?'inside':'streets'
   const label=places[id][0],area=regions[id]||'SoHo'
   let hay=placeKeywords.get(id)
   if(category!=='all'&&category!==kind)continue
   if(text&&!hay){
     hay=fmt(label+' '+area+' '+(also[id]||''));placeKeywords.set(id,hay)
   }
   if(text&&!hay.includes(text))continue
   out.append(row(label,routing&&trip?.caption(id)||area,id,kind,()=>routing?destination(id):select(id)))
  }
  for(const q of nearby){
    const distance=Math.round(Math.hypot(q.p.x-X,q.p.z-Z))
    const d=distance<1000?distance+' m':(distance/1000).toFixed(1)+' km'
    out.append(row(q.p.title,q.p.address+' · '+d,q.id,'shops',()=>routing?destination(q.id):select(q.id)))
  }
  if(text.length>1&&category==='all'&&data){
   for(const [name,u,v,a,year] of CityAtlas.addresses(data,text)){
     out.append(row(name,year?'Built circa '+year:'Street address',null,'address',()=>routing?startRoute(u*.1,v*.1,name):select('p/'+u+'/'+v+'/'+a)))
   }
  }
  const all=!text||/^(activities|activity|play|things to do|games|what to do|fun)$/.test(text)
  if(!routing&&category==='all'&&k.menu?.browse&&(all||text.length>=3&&k.menu.exploreMatch(text))){
    // Keep the default Enter result for real place and address queries.
    const openShelf=()=>{close();k.menu.browse(all?'':text)}
    const line=row(all?'Activities':'Activities matching “'+search.value+'”','Rides, games and jobs · U',null,'activity',openShelf)
    out.childNodes.splice(all?0:1,0,()=>{
      const b=line()
      b.title='Browse activities';b.classList.add('guide-activities')
      b.querySelector('.tag').textContent='U'
      return b
    })
  }
  if(!out.childNodes.length){
    const p=document.createElement('p');p.textContent=!data?'Loading the address index…':'No matching places. Try a street or house number.';out.append(p)
  }
  resultRows=out.childNodes;nextRow=0
  results.replaceChildren();appendRows();results.scrollTop=0;focus=null;drawMap()
 }
 function center(){
  const [x,z]=nav.state();X=x;Z=z;scale=.315;matches()
 }
 // Render the real map once under the opening frame. This dialog is
 // deliberately closed throughout. No focus changes, public navigation
 // state, search input, cursor capture or gameplay clocks are involved.
 function preview(on){
   if(open||sampling===on)return
   if(!on){
     sampling=false
     explorer.classList.remove('preparing')
     explorer.removeAttribute('aria-hidden')
     explorer.inert=false
     results.replaceChildren()
     resultRows=[];nextRow=0
     return
   }
   if(!data||!atlasLines)return
   sampling=true
   explorer.inert=true
   explorer.setAttribute('aria-hidden','true')
   explorer.classList.add('preparing')
   const [x,z]=nav.state()
   const old=[X,Z,scale,focus]
   X=x;Z=z;scale=k.flying?.07:.116
   try{matches()}
   finally{[X,Z,scale,focus]=old}
 }
 function show(plan=false){
   if(!window.walk||open)return
   document.exitPointerLock?.();nav.keys.clear()
   // On a phone, automatic search focus raises the software keyboard
   // over the map before the player has chosen between tapping and typing.
   const coarse=matchMedia('(pointer:coarse)').matches
   if(coarse)$('close').autofocus=true
   open=true;explorer.showModal();snapshotFerries()
   if(coarse)$('close').autofocus=false
   const [x,z]=nav.state();X=x;Z=z;scale=k.flying?.07:.116
   focus=null;pin=null;category='all';for(const b of $('filters').children)b.classList.toggle('on',b.dataset.cat==='all');$('placepin').hidden=true
   routeTools(plan===true||!!trip?.target)
   // Fit the remaining drive with room for the map controls.
   const g=activeGuide(),goal=trip?.target
   if(g?.legs?.length||goal){
     let left=x,right=x,top=z,bottom=z
     if(goal){
       left=Math.min(x,goal.x);right=Math.max(x,goal.x)
       top=Math.min(z,goal.z);bottom=Math.max(z,goal.z)
     }
     for(let i=g?.index||0;i<(g?.legs?.length||0);i++){
       const [,,a,b]=g.legs[i]
       left=Math.min(left,a);right=Math.max(right,a)
       top=Math.min(top,b);bottom=Math.max(bottom,b)
     }
     scale=Math.max(.009,Math.min(trip?.phase==='walk'?3.25:.83,Math.max(76,paper.clientWidth-154)/(right-left+86),Math.max(54,paper.clientHeight-164)/(bottom-top+86)))
     X=(left+right)*.5;Z=(top+bottom)*.5+5/scale
   }
   search.value='';matches();preload()
   if(plan===true&&!matchMedia('(pointer:coarse)').matches)search.focus({preventScroll:true})
 }
 function close(){
  open=false;routing=false;focus=null;nav.keys.clear()
  if(explorer.dataset.padMap)window.CityPadMap?.reset?.()
  if(explorer.open)explorer.close()
  document.activeElement?.blur()
 }
 let queued=false
 const repaint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;drawMap()})}
 const zoom=(factor,u=W/2,v=H/2)=>{
  const [x,z]=ground(u,v);scale=Math.max(.009,Math.min(4.5,scale*factor));X=x-(u-W*.5)/scale;Z=z-(v-H*.5)/scale;repaint()
 }
 function clickMap(u,v){
  let hit=pins.find(p=>Math.hypot(p.u-u,p.v-v)<10)
  if(hit){if(!routing)select(hit.id);else destination(hit.id);return}
  let [x,z]=ground(u,v),d=Infinity,name='',dir=0,bx=x,bz=z
  for(let j=0;j<roads.length;j+=7){
   const kind=roads[j+6]
   if(kind!==1&&kind!==6)continue
   const a=roads[j],b=roads[j+1],dx=roads[j+2]-a,dz=roads[j+3]-b
   const q=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const X=a+q*dx,Z=b+q*dz,H=(x-X)**2+(z-Z)**2
   if(H<d){d=H;name=rowTitle(meta.streets[roads[j+4]]||'');bx=X;bz=Z;dir=Math.atan2(dx,-dz)}
  }
  const land=d<160000&&(d<36||meta.shore.some(p=>contains(p,x,z)))
  if(routing){
    if(land)startRoute(x,z,name||'Map pin')
    else{
      $('route-info').textContent='Choose land'
      $('hint').textContent='Choose a street or a ferry landing'
    }
    return
  }
  pin={x,z,bx,bz,dir};focus=null
  $('placepin').hidden=false
  $('address').textContent=d<160000?name:'New York Harbor'
  $('visit').hidden=d>=160000
  $('route-here').hidden=!land||!canPlan()
  if($('drive-here'))$('drive-here').hidden=d>=160000||!window.CityMotor
  drawMap()
 }
 $('visit').onclick=()=>select('p/'+Math.round(pin.bx*10)+'/'+Math.round(pin.bz*10)+'/'+Math.round(pin.dir*100))
 if($('drive-here'))$('drive-here').onclick=()=>select('drive/near/'+Math.round(pin.bx*1000)+'/'+Math.round(pin.bz*1000)+'/'+Math.round(pin.dir*10000)+'/0')
 $('over').onclick=()=>select('a/'+Math.round(pin.x*10)+'/'+Math.round(pin.z*10)+'/0')
 paper.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0013),e.offsetX,e.offsetY)}
 paper.onpointerdown=e=>{mouse={u:e.clientX,v:e.clientY,x:X,z:Z};paper.setPointerCapture(e.pointerId)}
 paper.onpointermove=e=>{
  if(coverage?.visible&&e.pointerType!=='touch')coverage.point(...ground(e.offsetX,e.offsetY))
  if(!mouse)return
  X=mouse.x-(e.clientX-mouse.u)/scale;Z=mouse.z-(e.clientY-mouse.v)/scale;repaint()
 }
 paper.onpointerup=e=>{if(mouse&&Math.hypot(mouse.u-e.clientX,mouse.v-e.clientY)<4)clickMap(e.offsetX,e.offsetY);else if(category==='shops')matches();mouse=null}
 paper.onlostpointercapture=()=>{mouse=null}
 $('plus').onclick=()=>zoom(1.68);$('minus').onclick=()=>zoom(1/1.68);$('findme').onclick=center
 $('whole').onclick=()=>{
   X=-1460;Z=-7600;scale=Math.max(.009,Math.min((H-119)/22000,(W-68)/6400))
   pin=null;focus=null;$('placepin').hidden=true;matches()
 }
 $('close').onclick=close;explorer.oncancel=e=>{e.preventDefault();close()}
 explorer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}},true)
 $('explore').onclick=$('compass').onclick=show
 explorer.onclick=e=>{if(e.target===explorer)close()}
 search.oninput=matches;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}}
 for(let b of $('filters').children)b.onclick=()=>{category=b.dataset.cat;if(category==='shops')scale=Math.max(scale,.54);for(let c of $('filters').children)c.classList.toggle('on',c===b);matches()}
 addEventListener('resize',drawMap)
 // The pad steers the same painted markers, filtered rows and route choices
 // as the pointer. A drawn entrance can differ from the jump coordinates.
 const pad={
   get marks(){return pins},get width(){return W},get height(){return H},
   get routing(){return routing},get category(){return category},get highlighted(){return focus},
   title(id){return (places[id]||sailings.get(id)||businessIds.get(id)?.place)?.[0]||''},
   move(dx,dz,factor=1){
     // Keep stick drift local to the city, including the long harbor sailings.
     const x=Math.min(Math.max(X,7000),Math.max(Math.min(X,-9300),X+dx/scale))
     const z=Math.min(Math.max(Z,12800),Math.max(Math.min(Z,-21200),Z+dz/scale))
     const next=Math.max(.009,Math.min(4.5,scale*factor))
     if(x===X&&z===Z&&next===scale)return false
     X=x;Z=z;scale=next
     focus=null
     drawMap()
     return true
   },
   settled(){
     if(category==='shops'||category==='all'&&businesses.length&&search.value.trim().length>=2)matches()
   },
   cancelPin(){
     if(!pin)return
     pin=null;$('placepin').hidden=true;drawMap()
   },
   pick(id){
     if(id){if(routing)destination(id);else select(id)}
     else clickMap(W/2,H/2)
   },
   row(n){
     while(n>=nextRow&&nextRow<resultRows.length)appendRows()
     const b=results.children[Math.min(n,nextRow-1)]
     return b?.tagName==='BUTTON'?b:null
   },
   id(b){return rowIds.get(b)},
   offers(id){return !!id&&mapCandidates().some(q=>q[0]===id)},
   highlight(id,recenter=false,minScale=0){
     if(!recenter&&id===focus)return
     const p=id&&(places[id]||sailings.get(id)||businessIds.get(id)?.place)
     const door=p&&routing&&trip?.entrance(id)
     if(p&&recenter){
       X=door?door.x:p[1];Z=door?door.z:p[2]
       scale=Math.max(scale,minScale)
     }
     focus=p?id:null;drawMap()
   }
 }
 for(let [id,label] of [['1','SoHo'],['times','Times Square'],['concourse','Grand Central'],['bethesda','Central Park'],['bridge','Brooklyn Bridge'],['midtown-air','Skyline']]){
   let btn=document.createElement('button');btn.textContent=label;btn.dataset.id=id;btn.onclick=()=>select(id);$('quick').append(btn)
 }
 function updateButtons(id){for(let b of $('quick').children)b.classList.toggle('on',b.dataset.id===id)}
 // Coordinates are millimetres, view radians in ten-thousandths and
 // vertical field of view in tenths of a degree. Keep the current pose
 // independent of the pinned place and the order of the destination list.
 function viewCode(){
   if(k.playerCar&&nav.driveCode)return nav.driveCode()
   if(k.seated)return 'seat/'+k.seated
   if(k.scope)return nav.scopeCode()
   if(k.passenger||k.carousel||k.skiff)return nav.rideCode()
   if(k.railRide?.riding)return k.railRide.viewCode?.()||'concourse'
   const [x,z,a,p,y,f]=nav.state(),angle=Math.atan2(Math.sin(a),Math.cos(a))
   return ['view',k.flying||k.tram?.riding||k.busRide?.riding||k.bikeRide?.riding?'a':'w',Math.round(x*1000),Math.round(z*1000),Math.round(y*1000),Math.round(angle*1e4),Math.round(p*1e4),Math.round(f*10)].join('/')
 }
 const copy=$('copy-view')
 let clearCopy
 copy.onclick=async()=>{
   const url=new URL(location.href)
   // Preserve the selected walking camera after C, independently of the
   // query used to open the original tab. A view link resumes in place.
   if(nav.getThird?.())url.searchParams.set('third','')
   else url.searchParams.delete('third')
   url.searchParams.delete('enter')
   k.conditions?.params(url.searchParams)
   url.hash=viewCode()
   try{
    await navigator.clipboard.writeText(url.href)
    copy.textContent='Copied ✓'
   }catch{
    history.replaceState(null,'',url)
    copy.textContent='Link in address bar'
   }
   clearTimeout(clearCopy)
   clearCopy=setTimeout(()=>copy.textContent='Copy view link',2300)
 }
 function stillHere(seq,x,z){
   if(seq!==routeSeq||k.flying||k.playerCar)return false
   // In third person k.eye is several metres behind the walker.
   const [a,b]=nav.state()
   return Math.hypot(a-x,b-z)<=1.4
 }
 function jump(id){
   if(!window.walk)k.bootHash=location.hash
   trip?.end()
   if(k.photo?.active)k.photo.close()
   const seq=++routeSeq
   if(!id||id==='activities')id='1'
   const game=k.fares&&/^(taxi|trial|courier|tour)(?:\/([1-4]))?$/.exec(id)
   if(game&&(game[2]!=='4'||game[1]==='courier')){
     const mode=game[1],course=Number(game[2]||1)-1
     if(window.walk)return k.fares.start(mode,course)
     k.initialGame={mode,course}
     id=mode==='courier'?(course===3?'bike-broadway':'pier54'):'drive/-475548/-5147776/30790/0'
   }
   if(id==='drive'||id.startsWith('drive/')){
     if(!nav.drive?.(id))return false
     selected='';updateButtons('');return true
   }
   if(id==='carousel')id='ride/carousel/0'
   if(/^scope\/[a-zA-Z0-9_-]{1,40}\/\d{1,3}(?:\/-?\d{1,5}\/-?\d{1,5}\/\d{2,3})?$/.test(id)){
     const [,name,...q]=id.split('/')
     if(!nav.aimScope?.(name,...q.map(Number)))return false
     selected='';updateButtons('');return true
   }
   if(/^ride\/pier62\/(?:[0-9]|[12]\d|3[0-2])$/.test(id)){
     if(!nav.rideWheel?.(+id.slice(12),true,'pier62'))return false
     selected='';updateButtons('');return true
   }
   if(/^ride\/friedsam\/(?:[0-9]|[1-5]\d|60)$/.test(id)){
     if(!nav.rideWheel?.(+id.split('/')[2],true,'friedsam'))return false
     selected='';updateButtons('');return true
   }
   if(/^(seat|aisle)\/[a-z][a-z0-9-]{1,23}$/.test(id)){
     if(!nav.sit?.(id.split('/')[1],true,id.startsWith('aisle/')))return false
     selected='';updateButtons('');return true
   }
   if(id.startsWith('ride/carriage')&&window.CherryCarriage){
     const shortcut={'ride/carriage':0,'ride/carriage-west':604,'ride/carriage-south':1214,'ride/carriage-east':2075,'ride/carriage-terrace':2652}
     const point=/^ride\/carriage\/(\d{1,4})\/([0-3])$/.exec(id)
     const u=point?+point[1]:shortcut[id]
     if(!Number.isFinite(u)||u>Math.ceil(window.CherryCarriage.route.length)||!nav.boardCab?.(u,point?+point[2]:0,true))return false
     selected='';updateButtons('');return true
   }
   if(id==='ride/lake'||id==='ride/sailboat'){
     if(!nav.rideLake?.(true,id==='ride/sailboat'))return false
     selected='';updateButtons('');return true
   }
   if(/^ride\/carousel\/(?:[0-9]|1[0-5])$/.test(id)){
     if(!nav.rideWheel?.(+id.slice(14),true))return false
     selected='';updateButtons('');return true
   }
   if(/^ride\/(?:liberty\/[0-3]|whitehall\/[01]|(?:eastRiver|southBrooklyn|astoria|soundview)\/\d)$/.test(id)){
     if(!nav.sail?.(id.slice(5).replace('/',':'),true))return false
     selected='';updateButtons('')
     return true
   }
  if(businessIds.has(id)){
    const {p}=businessIds.get(id),d=Math.max(2.1,p.gap+.5)
    const x=p.x+p.s*d,z=p.z+p.c*d
    selected=id;updateButtons('')
    nav.go(x,z,-p.ry,.015,72)
    k.world.arrive(x,z,74).then(()=>{
      if(!stillHere(seq,x,z))return
      nav.snap()
      if(!nav.valid(x,z)||!p.active){
        const spot=nav.landing()
        if(spot)nav.go(spot[0],spot[1],-p.ry,.03,72)
      }
    })
    return true
  }
   if(/^view\/[aw](?:\/-?\d{1,9}){6}$/.test(id)){
    const [x,z,y,a,p,f]=id.split('/').slice(2).map((q,i)=>Number(q)/(i<3?1000:i<5?1e4:10))
    if(Math.abs(x)>7000||z>11100||z< -22500||y< -60||y>2300||Math.abs(a)>3.142||Math.abs(p)>1.56||f<22||f>86)return false
    selected='';updateButtons('')
    if(id.startsWith('view/a/'))nav.fly(x,z,y,a,p,f)
    else{
     nav.go(x,z,a,p,f,y-1.655-(k.height?.(x,z)||0))
     k.world.arrive(x,z,74).then(()=>{
      if(!stillHere(seq,x,z))return
      nav.snap()
      if(!nav.valid(x,z)){
        const spot=nav.landing()
        if(spot)nav.go(spot[0],spot[1],a,p,f)
        else nav.fly(x,z,180,a,-.62,f)
      }
     })
    }
    return true
   }
   const params=/^([ap])\/(-?\d+)\/(-?\d+)\/(-?\d+)$/.exec(id)
   if(params){
    const x=+params[2]/10,z=+params[3]/10,yaw=+params[4]/100
    if(Math.abs(x)>7000||z>11100||z< -22000)return false
    if(params[1]==='a')nav.fly(x,z,265,yaw,-.64)
    else{
     nav.go(x,z,yaw,.115,67)
     k.world.arrive(x,z,74).then(()=>{
      if(!stillHere(seq,x,z))return
      const spot=nav.landing()
      if(spot)nav.go(spot[0],spot[1],yaw,.115,67)
      else nav.fly(x,z,180,yaw,-.55,67)
     })
    }
    selected='';updateButtons('');return true
   }
   if(!Object.hasOwn(places,id))return false
   const [,x,z,alt,yaw,pitch,fov,deck]=places[id]
   selected=id;updateButtons(id)
   if(alt>0)nav.fly(x,z,alt,yaw,pitch,fov)
   else if(presets.includes(id))nav.place(+id-1)
   else {
     if(id.startsWith('bus-'))k.world?.motion?.v?.buses?.depart?.(id)
     nav.go(x,z,yaw,pitch,fov,deck)
     if(id==='platform'||id==='bowery-return')k.subTrain?.summon(id==='platform'?'subway':'bowery')
   }
   return true
 }
 const roomName=window.CityPlaceNames?.(k,places)
 function near(x,z,yaw){
   const shop=businessIds.get(selected)?.p
   if(shop&&Math.hypot(x-shop.x,z-shop.z)<5&&k.portals?.atEntrance?.(shop,x,z)!==false)return [shop.title,shop.address]
   const entry=places[selected]
   const d=entry?Math.hypot(x-entry[1],z-entry[2]):Infinity
   const anchored=entry&&!presets.includes(selected)&&!!entry[3]===!!k.flying
   if(d>1.25||!anchored){
     const room=roomName?.(x,z)
     if(room)return room
     if(Number.isFinite(yaw)){
       const shop=k.portals?.facing(x,z,yaw)
       if(shop)return shop
     }
   }
   if(!k.flying&&window.KerbsRadio&&x< -581&&x> -626&&Math.abs(z+6387)<19)return ['Kerbs Boathouse','Conservatory Water · Central Park']
   if(!k.flying&&x< -1790&&x> -2030&&z< -1470&&z> -1610&&k.eye.y>18&&k.eye.y<22&&k.world.marks.step(x,z,k.eye.y)!=null)return ['Pier 57 · Rooftop Park','Hudson River Park']
   if(!anchored||d>14)return null
   return [entry[0].split(' · ').at(-1),regions[selected]||'Manhattan']
 }
 return {jump,travel,places,near,show,close,select,viewCode,coverage,canPlan,preload,preview,pad,streets:()=>atlasLines?.[1],
   journey:trip?.update,endJourney:trip?.end,onPark:trip?.onPark,
   get guidance(){return trip?.guidance||null},
   get destination(){return trip?.target},get journeyPhase(){return trip?.phase},
   get approach(){return trip?.walk},
   get open(){return open},get selected(){return selected}}
}
})()
