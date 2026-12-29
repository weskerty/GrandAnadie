'use strict'
// Additional starts in metre coordinates. Custom floor heights are relative
// to the terrain unless the landmark itself supplies an absolute surface.
window.CityAdditions=({k,nav,places,regions,groups,add})=>{
 const sites=window.Landmarks||{}
 function start(id,label,district,x,z,yaw,pitch,fov=69,kind='streets',height=0){
   if(Object.hasOwn(places,id))throw Error('Duplicate starting point '+id)
   places[id]=[label,x,z,kind==='air'?height:0,yaw,pitch,fov,kind==='air'?0:height]
   regions[id]=district
   if(kind!=='streets')groups[kind].add(id)
 }
 function groundStart(siteKey,id,label,district,x,z,floor,a,b,f=67,kind='inside'){
   const site=k.world.marks.places.find(o=>o.name===siteKey)
   if(!site)return
   const [X,Z]=site.toWorld(x,z)
   start(id,label,district,X,Z,a-site.b.ry,b,f,kind,floor==null?0:site.Y+floor-k.height(X,Z))
 }
 if(sites.west46Bridge)groundStart('west46Bridge','intrepid-bow','Intrepid · Hurricane bow','Intrepid Museum',-28.124,7.32,9.737,-2.411,.139,65,'streets')
 if(window.CityParkFront){
   start('park-123','Park Avenue · East 123rd Street','East Harlem',-474.01,-10383.581,.985,.206,71)
   start('park-121','1751 Park Avenue · East 121st','East Harlem',-466.6,-10222.731,.688,.276,70)
   start('viaduct-123','Park Avenue · Viaduct at 123rd','East Harlem',-484.009057,-10392.58815,1.03725343,-.03,72,'air',16.76)
   start('viaduct-121','Park Avenue · Viaduct at 121st','East Harlem',-472.157735,-10203.960086,1.03725343,-.03,72,'air',16.76)
 }
 if(sites.regalCinema)for(const [id,label,x,z,a,b,f,h=null] of [
   ['metronome','One Union Square South · Metronome',8.22,-94.189,3.16,.494,66],
   ['regal','Regal Union Square',-17.067,7.417,1.14,.281,71],
   ['regal-doors','Regal · Entrance',-9.491,-7.594,1.259,.149,71],
   ['regal-tickets','Regal · Ticket hall',4.088,-4.306,1.294,.122,68,13.317],
   ['regal-rise','Regal · Escalators',6.724,-3.124,.047,.217,72,13.317],
   ['regal-lobby','Regal · Lobby',10.164,-18.685,2.438,.043,71,19.674],
   ['regal-foyer','Regal · Foyer',14.896,-19.507,.086,.047,68,19.674],
   ['regal-house','Regal · Auditorium',6.117,-32.364,.434,-.093,68,19.674]
 ])groundStart('regalCinema',id,label,'Union Square',x,z,h,a,b,f,h===null?'streets':'inside')
 if(sites.madisonLife)for(const [id,label,x,z,yaw,pitch,f,y] of [
   ['life-entrance','Madison Avenue',-74.169,-1.58,1.666,.364,67,null],
   ['life-arcade','Arcade',-63.661,.252,1.615,.312,81,11.197],
   ['life-vaults','Vaults',-45.178,.161,1.588,.172,71,11.324],
   ['life-crossing','Crossing',-19.865,15.783,0,.092,68,11.324],
   ['life-lifts','Elevators',-26.486,6.778,3.142,.075,68,11.324],
   ['life-boardroom','Boardroom',-26.485,7.69,-1.571,-.033,66,108.552],
   ['life-view','25th floor',-43.391,13.07,-2.322,-.366,68,108.552]
 ])groundStart('madisonLife',id,'New York Life · '+label,'Flatiron',x,z,y,yaw,pitch,f,y==null||y<11.3?'streets':'inside')
 if(sites.madisonDining)for(const [id,label,x,z,yaw,pitch,f] of [
   ['eleven-dining','Dining room',1.548,-11.736,-.015,.163,57],
   ['eleven-bar','Bar',9.798,-9.482,1.573,.054,59],
   ['eleven-entrance','Entrance',0,6.268,.005,.204,58],
   ['eleven-service','Table service',-.183,-8.86,-1.09,-.318,69]
 ])groundStart('madisonDining',id,'Eleven Madison Park · '+label,'Flatiron',x,z,12.646,yaw,pitch,f,id==='eleven-entrance'?'streets':'inside')
 if(sites.cruise88)for(const [id,label,x,z,y,a,b,f] of [
   ['pier88','West 48th Street',169.492,7.63,2.142,-2.015,.17,65],
   ['pier88-escalator','Escalator',147.838,6.904,2.841,-1.41,.22,69],
   ['pier88-departures','Departures',124.909,-1.883,9.619,-1.048,.016,64],
   ['gate88d','Gate D',54.91,-10.314,9.619,-.174,.088,63],
   ['pier88-roof','Roof',-92.72,8.15,18.247,.988,-.107,65]
 ])groundStart('cruise88',id,'Pier 88 · '+label,'Manhattan Cruise Terminal',x,z,y,a,b,f,id==='pier88'||id==='pier88-roof'?'streets':'inside')
 if(sites.intrepid)for(const [id,label,x,z,y,a,b,f] of [
   ['intrepid','Flight deck',110.57,7.133,17.361,-1.571,.018,65],
   ['intrepid-island','The island',-4.324,3.41,17.361,1.572,.054,64],
   ['blackbird','A-12',102.575,5.488,17.361,.883,.122,52],
   ['falcon','F-16',86.302,5.574,17.361,.832,.033,48],
   ['tomcat','F-14 Tomcat',112.789,8.228,17.361,2.795,.076,54],
   ['tomcat-stern','Tomcat · Aft',130.046,8.454,17.361,-2.389,.071,64],
   ['intrepid-helm','Navigation bridge',20.584,20.826,25.187,.716,-.218,61],
   ['soyuz','Soyuz capsule',-75.658,13.712,17.454,1.63413,.047,63],
   ['enterprise','Shuttle pavilion',-120.712,4.8,21.625,2.35213,.068,65],
   ['shuttle-wing','Enterprise',-116.134,1.53,17.454,1.79113,.311,63],
   ['intrepid-bridge','Bridge outlook',28.17,20.006,25.187,1.693,-.078,66],
   ['intrepid-hangar','Hangar deck',41.182,.596,9.017,-1.762,.106,62],
   ['aircraft-elevator','Aircraft elevator',13.881,-12.353,9.017,3.14159,.07,68],
   ['intrepid-lift','Museum entrance',62.592,-28.661,2.838,0,-.024,69]
 ])groundStart('intrepid',id,'Intrepid · '+label,'Hell’s Kitchen',x,z,y,a,b,f)
 if(sites.pier86){
   if(window.ConcordeSeats)for(const [id,label,x,z,h,a,b,f] of [
     ['concorde-stairs','Boarding stair',-116.518,-10.888,2.838,1.47,.251,65],
     ['concorde-cabin','Forward cabin',-106.656,-6.68,7.251,-1.7308,-.156,62],
     ['concorde-aft','Aft cabin',-130.266,-2.843,7.251,1.4108,-.148,64],
     ['concorde-flight','Flight deck',-102.424,-7.363,7.251,1.4108,-.369,67]
   ])groundStart('pier86',id,'Concorde · '+label,'Intrepid Museum',x,z,h,a,b,f,h===2.838?'streets':'inside')
   groundStart('pier86','pier86','Pier 86 · Intrepid Museum','Hell’s Kitchen',79.629,-2.268,2.838,-1.996,.168,67,'streets')
   groundStart('pier86','concorde','Concorde · Pier 86','Hell’s Kitchen',-84.241,7.223,2.838,-1.103,.072,67,'streets')
   groundStart('pier86','growler-control','Growler · Control room','Intrepid Museum',51.88,-26.248,.612,-1.62,-.102,66)
   groundStart('pier86','growler-stairs','Growler · Forward hatch','Intrepid Museum',32.46,-26.242,3.779,1.57,-.437,66)
   groundStart('pier86','growler','Submarine Growler','Hell’s Kitchen',40.973,-23.443,3.779,1.589,.184,67,'streets')
 }
 if(sites.tweed)for(const [id,label,x,z,a,b,f,h] of [
   ['tweed-doors','Chambers Street',253.8575,1033.6779,3.1154,0.18,76,4.56],
   ['tweed-rotunda','Rotunda',255.5819,1049.7801,-3.0136,0.437,83,4.56],
   ['tweed-light','Laylight',254.1101,1055.7789,3.0854,1.554,69,0.107],
   ['tweed-stairs','Grand staircase',264.2939,1056.0087,1.5484,0.356,72,4.56],
   ['tweed-gallery','Upper gallery',251.886,1049.3845,2.7624,-0.357,77,10.695],
   ['tweed-triforium','Triforium',254.1946,1048.5871,3.1134,0.451,71,10.695]
 ])start(id,'Tweed Courthouse · '+label,'Civic Center',x,z,a,b,f,'inside',h)
 if(sites.edition)for(const [id,label,x,z,a,b,f,h] of [
   ['edition','The New York EDITION',-119.730221,-2397.22556,3.078846,0.182,74,0],
   ['edition-desk','EDITION · Reception',-114.804543,-2387.210718,1.538253,0.097,72,1.630761],
   ['edition-bar','EDITION · Lobby bar',-128.451229,-2382.264263,2.042253,.119,79,.938],
   ['edition-stair','EDITION · Spiral staircase',-126.298874,-2375.436791,1.641253,0.067,62,0.221309],
   ['clocktower','The Clocktower',-124.221274,-2384.295501,-0.972747,0.013,71,6.592383],
   ['gold-bar','The Clocktower · Gold Bar',-118.806996,-2384.014453,-0.062747,0.103,75,6.876633],
   ['clocktower-pool','The Clocktower · Billiards',-107.989246,-2380.833524,-1.633543,-0.312,72,7.381765],
   ['edition-suite','EDITION · Flatiron Suite',-129.37169,-2381.716467,1.916253,0.126,73,103.628],
   ['edition-view','EDITION · Suite view',-130.578586,-2380.385168,-2.303747,-.467,67,103.628]
 ])start(id,label,'Madison Square',x,z,a,b,f,h?'inside':'streets',h)
 if(sites.fifthUniversity){
   start('university-club','University Club · 54th Street','Fifth Avenue',-485.54,-4778.749,-.0627,.347,77)
   start('club-fifth','University Club · Fifth Avenue','Fifth Avenue',-461.262,-4768.7787,-.5237,.516,73)
   start('club-west','University Club · West approach','Fifth Avenue',-508.8069,-4764.7645,.7553,.496,73)
 }
 if(sites.fifthUniversity)for(const [id,label,x,z,a,b,f,h] of [
   ['club-library','Library',-468.2873,-4789.2935,-1.6337,0.153,62,14.1338],
   ['club-desk','Librarian’s desk',-491.8074,-4786.5804,1.3253,0.159,72,13.8684],
   ['club-fresco','Vaults',-486.0892,-4788.1751,-1.6297,0.534,79,13.9416],
   ['club-lift','Elevator',-493.9454,-4801.0728,2.2753,0.083,69,14.2816],
   ['club-hall','Main hall',-486.4285,-4792.842,-0.0627,0.195,77,1.8004],
   ['club-reading','Reading room',-472.4976,-4793.2012,-0.2117,0.18,68,1.9179]
 ])start(id,'University Club · '+label,'Fifth Avenue',x,z,a,b,f,'inside',h)
 if(sites.threeTimes?.spectators)for(const [id,label,x,z,a,b,f,h] of [
   ['three-times','Three Times Square',37.06,48.37,-0.715,0.314,67],
   ['reuters','3 Times Square · Rotunda',21.097,36.119,-0.714,0.31,74],
   ['three-doors','3 Times Square · Glass lobby',28.071,-2.556,-1.570796,0.15,77],
   ['three-hall','3 Times Square · Front desk',17.911,-0.439,-1.570796,0.148,76],
   ['three-lift','3 Times Square · Tower A',4.752,-6.824,1.47,0.061,72],
   ['club-16','3 Times Square · Club lounge',10.641,-10.696,2.811,0.019,74,70.829],
   ['three-bar','3 Times Square · Coffee bar',6.987,16.034,-0.76,0.034,74,70.829],
   ['three-panes','3 Times Square · East windows',20.669,-6.213,1.066,-0.119,80,70.829],
   ['three-cafe','3 Times Square · Dining room',8.157,21.283,-1.745,0.082,76,70.829],
   ['three-study','3 Times Square · Meeting room',-4.957,0.814,-2.426,0.046,70,70.829],
   ['touro','Touro University',6.63,-42.517,2.528,0.212,68],
   ['touro-stair','Touro University · Lobby',14.517,-27.338,-2.768,0.253,73],
   ['touro-lift','Touro University · Lift',17.58,-21.253,-1.668,0.273,79],
   ['touro-hall','Touro University · Transfer',15.076,-23.83,-2.079,0.012,76,6.603]
 ])groundStart('threeTimes',id,label,'Times Square',x,z,h??null,a,b,f,['three-times','reuters','touro'].includes(id)?'streets':'inside')
 if(window.MinskoffHouse&&sites.astor)for(const [id,label,x,z,a,b,f,h] of [
   ['one-astor','One Astor Plaza · West 44th',11.687,42.472,-0.243,0.271,73,0],
   ['minskoff-alley','Minskoff Alley · Amber arcade',8.524,26.794,0.017,0.114,76,0.076],
   ['minskoff','Minskoff Theatre · Ticket hall',8.426,-1.439,1.502,0.137,77,0.076],
   ['minskoff-stairs','Minskoff Theatre · Grand stair',15.281,0.831,1.523,0.456,76,0.076],
   ['minskoff-lift','Minskoff Theatre · 44th Street lift',19.458,18.912,3.14159,0.052,75,0.076],
   ['minskoff-foyer','Minskoff Theatre · Grand foyer',43.579,10.437,-0.397,0.316,75,8.836],
   ['minskoff-view','Minskoff Theatre · Times Square windows',43.913,-0.729,1.419,-0.123,74,8.836],
   ['minskoff-gallery','Minskoff Theatre · Upper gallery',29.341,-8.728,2.315,-0.138,76,18.326],
   ['minskoff-orchestra','Minskoff Theatre · Orchestra',-3.682,7.496,-1.123,0.092,74,10.555],
   ['minskoff-mezz','Minskoff Theatre · Mezzanine',8.174,14.904,-1.147,-0.334,72,16.984],
   ['solstice','Solstice · Footlights',-14.786,-1.826,-1.963,0.321,74,8.848],
   ['minskoff-house','Minskoff Theatre · From the apron',-14.46,-1.664,1.39,0.247,78,8.848],
   ['astor-entry','1515 Broadway · Office entrance',41.034,26.308,-1.655,0.323,75,0],
   ['astor-lobby','1515 Broadway · Sky lobby',42.164,10.762,-0.427,0.084,75,4.821]
 ])groundStart('astor',id,label,'Times Square',x,z,h||null,a,b,f,h?'inside':'streets')
 if(sites.paramount)for(const [id,label,x,z,a,b,f,h] of [
   ['paramount','Paramount Building · Broadway arch',46.304,27.845,5.2054,0.341,74,0],
   ['rock-shop','Hard Rock Cafe · Rock Shop',29.784,17.004,4.6144,-0.036,74,0.071],
   ['rock-lift','Hard Rock Cafe · Elevator',23.191,6.759,1.5708,0.031,72,0.071],
   ['hard-rock','Hard Rock Cafe · Live Room',11.717,14.844,4.4914,0.083,74,-5.913],
   ['night-shift','Night Shift · Stage left',-9.813,18.007,5.3294,0.124,73,-5.913],
   ['rock-bar','Hard Rock Cafe · Main bar',10.699,-4.583,4.2414,0.117,79,-5.913],
   ['ny-room','Hard Rock Cafe · New York Room',26.751,2.315,6.2734,0.027,76,-5.913],
   ['rock-marquee','Hard Rock Cafe · Marquee terrace',33.526,18.673,0.8482,-0.11,79,7.441],
   ['paramount-lobby','Paramount Building · 43rd Street lobby',8.379,28.989,0.035,0.19,79,0.071],
   ['paramount-office','Paramount Building · Third floor',8.26,3.164,0.073,0.157,74,9.443],
   ['cantina','Taco Bell Cantina · Broadway',30.284,2.679,5.1194,-0.001,76,0.071],
   ['cantina-pickup','Taco Bell Cantina · Pickup',30.021,-2.448,4.5684,0.039,76,0.071]
 ])groundStart('paramount',id,label,'Times Square',x,z,h||null,a,b,f,h?'inside':'streets')
 if(sites.kerbs){
   start('alice','Alice statue · Conservatory Water','Central Park',-656.94108,-6479.61341,-.07556,-.021,46,'streets',15.16451-k.height(-656.94108,-6479.61341))
   start('storyteller','Hans Christian Andersen · Conservatory Water','Central Park',-691.34579,-6359.22513,-1.57492,-.129,48,'streets',14.19957-k.height(-691.34579,-6359.22513))
 }
 if(sites.west24Plaza){
   start('west24-plaza','Worth Square · West 24th Street','Flatiron',-307.22,-2407.54,-1.106,.036,57)
   start('worth-tables','Worth Square · Café tables','Flatiron',-315.36,-2408.97,2.744,-.069,65)
 }
 if(sites.pilgrimHill){
   start('pilgrim','The Pilgrim · Pilgrim Hill','Central Park',-687.983,-6221.974,1.38,.239,46,'streets',25.1364-k.height(-687.983,-6221.974))
   start('hutchins','Waldo Hutchins · Exedra','Central Park',-582.586,-6255.589,2.999,-.091,43,'streets',23.538-k.height(-582.586,-6255.589))
 }
 if(sites.kerbs)start('kerbs-porch','Kerbs Boathouse · Porch','Central Park',-614.65404,-6388.68309,1.6464,.138,47,'streets',13.89786-k.height(-614.65404,-6388.68309))
 if(sites.kerbs)start('kerbs-landing','Kerbs Boathouse · Model yacht','Central Park',-622.499009,-6385.51794,-1.59726,-.181,57,'streets',13.812-k.height(-622.499009,-6385.51794))
 if(sites.heckscher)start('heckscher','Heckscher Playground · Pools','Central Park',-1070.5,-5436.151,-3.109,.041,58)
 if(window.SohoCapital){
   start('rouss','Rouss Building · 555 Broadway','SoHo',170.708,-244.627,-1.5638,.571,74)
   for(const [id,label,x,z,a,b,f,h] of [
     ['capital-cafe','Capital One Café',142.77,-255.378,-2.2218,.045,69,.057],
     ['monos','Monos · 120 Mercer',89.598,-241.688,-.1152,-.078,71,.709],
     ['monos-terrace','Monos · Terrace',89.025,-237.38,.0388,-.039,66,1.361]
   ])start(id,label,'SoHo',x,z,a,b,f,'inside',(k.sohoGrade??k.height(0,0))+h-k.height(x,z))
 }
 if(sites.sohoScholastic){
   start('scholastic','Scholastic · 130 Mercer','SoHo',74.037,-268.023,1.5918,.173,67)
   for(const [id,label,x,z,a,b,f,h] of [
     ['scholastic-lobby','Scholastic · Lobby',85.128,-268.003,1.5558,.12,73,.057],
     ['scholastic-stage','Scholastic · Theatre',118.677,-268.432,4.6978,.038,71,-5.287],
     ['sephora','Sephora · Broadway',144.813,-272.162,-1.4422,.03,71,.057]
   ])start(id,label,'SoHo',x,z,a,b,f,'inside',(k.sohoGrade??k.height(0,0))+h-k.height(x,z))
 }
 if(sites.sohoFerrari){
   start('ferrari','Ferrari · 92 Prince at Mercer','SoHo',82.392,-322.035,2.871,.226,69)
   for(const [id,label,x,z,a,b,f,h] of [
     ['ferrari-style','Ferrari · Prince Street',87.589,-303.662,-3.0676,.129,71,.054],
     ['ferrari-stairs','Ferrari · Staircase',90.831,-298.798,-3.1536,.276,69,.054],
     ['ferrari-atelier','Ferrari · Atelier',87.237,-291.973,-.2246,-.042,69,3.567]
   ])start(id,label,'SoHo',x,z,a,b,f,'inside',(k.sohoGrade??k.height(0,0))+h-k.height(x,z))
 }
 if(sites.sohoOmega){
   start('omega','Omega · 90 Prince Street','SoHo',102.256,-308.101,-2.9946,.113,69)
   for(const [id,label,x,z,a,b,f] of [
     ['omega-gold','Omega · Astronaut',102.081,-304.54,-1.9636,-.093,65],
     ['omega-clock','Omega · New York time',95.879,-295.811,-2.1776,-.023,66]
   ])start(id,label,'SoHo',x,z,a,b,f,'inside',(k.sohoGrade??k.height(0,0))+.057-k.height(x,z))
 }
 if(sites.sohoSinger){
   start('little-singer','Little Singer Building · 561 Broadway','SoHo',169.5468,-283.044,-1.5828,.58,70)
   start('mango','Mango · 561 Broadway','SoHo',147.254,-282.954,-1.7218,.091,71,'inside')
   start('singer-prince','Mango · 88 Prince Street','SoHo',109.899,-295.417,-.0338,.073,68,'inside')
 }
 if(sites.sohoShvo)for(const [id,label,x,z,a,b,f] of [
   ['calvin-klein','Calvin Klein · Broadway',172.938,-178.356,1.8488,.094,69],
   ['armani-exchange','Armani Exchange · Broadway',173.606,-192.341,1.5578,.076,69],
   ['skechers','Skechers · Broadway',173.409,-166.173,1.5938,.096,69],
   ['530-broadway','530 Broadway · Lobby',172.447,-184.904,1.5858,.167,68]
 ])start(id,label,'SoHo',x,z,a,b,f,'inside',(k.sohoGrade??k.height(0,0))+.058-k.height(x,z))
 if(window.SohoBalthazar){
   start('balthazar','Balthazar · Spring Street','SoHo',223.643,-156.994,3.381,.174,66)
   start('balthazar-inside','Balthazar · Dining room','SoHo',219.563,-144.072,3.317,.051,67,'inside',8.751-k.height(219.563,-144.072))
   start('balthazar-bakery','Balthazar · Bakery','SoHo',210.683,-144.32,2.992,-.051,67,'inside',8.304-k.height(210.683,-144.32))
   start('lululemon','Lululemon · Broadway','SoHo',156.736,-157.732,2.354,.282,72)
   start('lululemon-stairs','Lululemon · Red staircase','SoHo',186.546,-132.239,1.586,.297,69,'inside')
   start('lululemon-upper','Lululemon · Upper level','SoHo',198.976,-137.048,4.624,.018,68,'inside',11.205-k.height(198.976,-137.048))
 }
 if(window.SohoStreet){
   start('prince-delivery','Broadway · South of Prince','SoHo',150,-239,2.768,.025,64)
   start('spring-delivery','Broadway · Spring Street loading zone','SoHo',169.17,-100,-2.836,.025,64)
   start('broome-delivery','Broadway · South of Broome','SoHo',169.6,82,-2.673,.025,64)
 }
 start('pearl-375','375 Pearl · Forecourt','Civic Center',744.2155,1102.1639,-.3638,.031,56)
 start('pearl-lobby','375 Pearl · Lobby entrance','Civic Center',746.1995,1088.2186,-1.5178,.091,63)
 if(sites.knickerbocker)for(const [id,label,x,z,h,a,b,f] of [
   ['knick-lobby','Knickerbocker · Reception',-859.685,-3770.523,null,2.9053,.048,72],
   ['jakes','Jake’s at The Knick',-858.785,-3752.609,null,1.2973,.023,71],
   ['knick-lift','Knickerbocker · Guest lifts',-858.816,-3755.787,null,4.6496,.047,75],
   ['steak-iv','Charlie Palmer Steak IV',-884.909,-3764.241,14.071,4.4484,.037,71],
   ['martini','The Martini Lounge',-859.846,-3763.036,14.071,5.2474,.036,74],
   ['knick-suite','Knickerbocker · Corner suite',-883.652,-3758.942,38.82,.2553,-.094,71],
   ['st-cloud','St. Cloud · 42nd Street terrace',-861.975,-3762.224,57.558,4.9364,.119,76],
   ['cloud-lounge','St. Cloud · Rooftop bar',-861.157,-3751.918,57.558,4.3664,.035,75],
   ['cloud-pod','St. Cloud · Times Square pod',-890.419,-3763.72,57.558,5.2914,.402,74],
   ['jd-sports','JD Sports · Times Square',-893.524,-3767.623,null,2.4453,.061,73],
   ['jd-level-two','JD Sports · Mezzanine',-873.311,-3767.142,5.111,2.5303,.037,72],
   ['skechers-times','Skechers · Times Square',-887.262,-3745.827,null,1.2073,.047,74]
 ])start(id,label,'Times Square',x,z,a,b,f,'inside',h??0)
 if(sites.fifthSherry)for(const [id,label,x,z,a,b,f,h=null] of [
   ['sherry','The Sherry-Netherland',-485.7062,-5224.8114,1.9633,.322,67],
   ['sherry-lift','Sherry elevators',-448.0533,-5216.3458,1.5073,.19,64,.1482],
   ['harry-bar','Harry’s bar',-449.068,-5207.5218,1.4753,.031,63,.1409],
   ['sherry-salon','Park salon',-450.8479,-5217.3996,-1.8107,.113,71,62.3687],
   ['sherry-south','South terrace',-443.7287,-5197.6382,3.8673,-.148,67,62.3484],
   ['sherry-clock','E. Howard clock',-466.8406,-5202.5726,.2323,.421,67],
   ['sherry-entrance','781 Fifth Avenue',-470.5165,-5213.3473,1.5413,.145,71],
   ['delvaux','Fifth at East 59th',-471.483,-5190.122,1.0543,.321,72],
   ['parc-v','Parc V',-486.248,-5244.6926,1.5313,.281,72],
   ['sherry-lobby','Sherry lobby',-456.7768,-5216.2556,1.5153,.224,71,.1105],
   ['sherry-vault','Sherry mural vaults',-445.4745,-5216.7653,-1.5957,.352,63,.1573],
   ['harry-cipriani','Harry Cipriani',-459.0274,-5206.8179,1.4753,.077,71,.1019],
   ['sherry-terrace','Sherry-Netherland · Park Terrace',-459.4245,-5211.7026,-1.1247,-.123,67,62.3382]
 ])start(id,label,'Fifth Avenue',x,z,a,b,f,h===null?'streets':'inside',h??0)
 if(window.SpruceStreet?.build){
   start('eight-spruce','8 Spruce Street · Lobby approach','Civic Center',384.766696,1263.204466,-2.867346,.058,65)
   start('beekman-plaza','8 Spruce Street · Beekman Plaza','Civic Center',374.40335,1254.4891,-3.08907,.19,65)
   start('spruce-seating','8 Spruce Street · Plaza seats','Civic Center',361.571257,1299.636016,.161973,.034,65)
   start('spruce-school','Spruce Street School','Civic Center',432.351661,1290.399722,-1.601122,.186,71)
   start('spruce-facade','8 Spruce Street · East folds','Civic Center',456,1288,-1.591202,.25928,45,'air',203)
   start('spruce-roof','8 Spruce Street · Roof','Civic Center',421,1225,-2.774419,-.442512,47,'air',287)
   start('spruce-bridge','8 Spruce Street · From the bridge','Civic Center',732,1158,-1.950276,.236025,46,'air',51)
 }
 if(sites.fifthEast54)for(const [id,label,x,z,a,b,f,h=0] of [
   ['papillon-bar','Papillon Bistro · Bar',-334.7012,-4772.5622,3.0353,.182,74,.0765],
   ['papillon-parlor','Papillon Bistro · Parlor',-337.2262,-4763.3607,-.6487,-.047,74,4.0959],
   ['papillon-prohibition','Papillon Bistro · Prohibition room',-333.8462,-4761.3768,3.0603,.051,72,.1715],
   ['madison-lobby','520 Madison · Lobby',-314.2361,-4748.8027,-2.2537,.026,71,.2866],
   ['520-madison','520 Madison Avenue',-301.9789,-4711.4358,-.8297,.806,78],
   ['smilers','Smiler’s · East 54th Street',-305.605,-4786.8518,-.9017,.217,69],
   ['kiton','William & Ada Moore House · 4 East 54th',-390.986,-4786.7077,3.0803,.339,68],
   ['minnie-young','Minnie E. Young House · 19 East 54th',-333.9498,-4776.7095,-.0457,.286,68],
   ['papillon','Papillon Bistro · East 54th',-332.9947,-4788.746,3.2293,.202,71],
   ['madison-clock','East 54th · Madison clock',-303.0359,-4761.0802,-2.7837,.247,69],
   ['madison-gallery','520 Madison · Gallery stair',-328.4969,-4737.6826,-1.6357,.09,76,.1646],
   ['madison-waterfall','520 Madison · East 53rd public plaza',-362.0297,-4716.8519,-.1047,.175,66]
 ])start(id,label,'Midtown East',x,z,a,b,f,h?'inside':'streets',h)
 if(sites.northPool){
   start('braender','The Braender · Entrance court','Upper West Side',-1555.1673,-8587.7964,-1.6985,.284,64)
   start('braender-court','The Braender · Fountain court','Upper West Side',-1567.8254,-8586.1589,-1.6725,.149,58)
   start('braender-door','The Braender · Entry','Upper West Side',-1572.379,-8584.683,-.1985,.176,65)
   start('braender-corner','The Braender · West 102nd','Upper West Side',-1546.6515,-8613.2022,-2.3415,.482,62)
   start('cpw-415','415 Central Park West · Central Park View','Upper West Side',-1541.4,-8520.22,-.971,.558,74)
   start('cpw-410','410 Central Park West · The Edith','Upper West Side',-1543.76,-8539.21,-2.158,.531,74)
   start('pool-willow','The Pool · Weeping willow','Central Park',-1386.217,-8585.789,-1.765,.103,39)
   start('pool-shore','The Pool · North bank','Central Park',-1448.91,-8603.42,2.197,.081,31)
   start('pool-canopy','The Pool · Hanging branches','Central Park',-1412.074,-8580.13,-1.419,.035,41)
   start('pool-benches','The Pool · Southeast path','Central Park',-1362.244,-8604.91,-2.687,.036,52)
 }
 if(sites.fifthPeninsula){
   const hotel=(id,label,x,z,a,b,f,h=0)=>start(id,'The Peninsula · '+label,'Fifth Avenue',x,z,a,b,f,h?'inside':'streets',h)
   hotel('peninsula','West 55th Street',-478.2055,-4853.3036,-2.3447,.435,69)
   hotel('peninsula-fifth','Fifth Avenue',-463.279,-4855.1662,-2.4177,.565,72)
   hotel('peninsula-stair','Grand staircase',-488.0522,-4842.1121,3.0788,.35,83,.8633)
   hotel('peninsula-lift','Lifts',-489.4049,-4835.3991,-2.5247,.018,68,4.4632)
   hotel('peninsula-reception','Reception',-498.2043,-4833.6619,-2.1877,.182,66,4.437)
   hotel('palm-court','Palm Court',-499.5589,-4827.2343,2.8983,.143,68,4.3638)
   hotel('gotham-lounge','Gotham Lounge',-497.1802,-4838.8593,-1.6337,.12,69,4.5092)
   hotel('clement','Clement',-473.1448,-4827.935,-.7527,.033,69,6.6106)
   hotel('peninsula-gramercy','Gramercy',-473.9184,-4831.5075,2.7563,.105,72,10.6113)
   hotel('peninsula-pool','Pool',-478.1168,-4837.7936,2.7503,.127,71,77.6546)
   hotel('pen-top','Pen Top',-483.2121,-4835.9635,1.4503,.013,67,84.3811)
   hotel('peninsula-east','East terrace',-476.6118,-4822.2765,.6403,.028,71,84.196)
   hotel('peninsula-west','West terrace',-498.5295,-4822.715,-.4587,.035,71,84.1978)
   hotel('wempe','Wempe',-470.1124,-4829.4421,-1.6427,.054,71,.1721)
 }
 if(window.SohoStreet)start('grand-bikes','Grand Street · Bicycle corral','SoHo',130.358,138.76,1.379,-.126,55)
 if(window.GardenBowl){
   start('garden-sideline','Madison Square Garden · Sideline','Penn District',-1098.88179,-2955.91389,.173253,.024,53,'inside',15.8496)
   const garden=(id,title,x,z,a,b,f,h)=>start(id,'Madison Square Garden · '+title,'Penn District',x,z,a,b,f,h?'inside':'streets',h)
   garden('garden','Section 107',-1103.684065,-2990.613046,2.947253,.041,73,19.870127)
   garden('garden-c','Entrance C',-1180.117905,-3006.292044,1.98605,.187,78,0)
   garden('garden-b','Entrance B',-1175.454741,-2918.492608,1.03005,.183,76,0)
   garden('garden-rise','Escalators',-1165.885945,-3001.065367,1.98605,.611,67,2.908906)
   garden('garden-aisle','Concourse',-1104.036595,-2996.223983,2.917253,.017,71,21.5931)
   garden('garden-basket','Lower bowl',-1109.335686,-2949.954647,.269253,-.027,67,17.429311)
   garden('garden-bar','Suite bar',-1104.219362,-2933.795668,3.078846,.044,84,22.9851)
   garden('garden-courtside','Courtside',-1110.607889,-2978.687416,-2.992747,.049,77,15.8496)
 }
 if(sites.harlemEast&&window.CityMetroNorth)groundStart('harlemEast','harlem-hudson','Hudson Line · 125th Street','East Harlem',6.412,85.505,15.48,1.371,.027,69,'streets')
 if(window.CentralTracks)for(const [id,label] of [
   ['track-29','Track 29 · Grand Central'],['grand-central-trains','Grand Central · Regional Rail'],
   ['metro-north-29','Track 29 · M7A'],['hudson-departure',window.CityMetroNorth?'Hudson Line · Board train':'Hudson Line · Platform'],
   ['train-platform','Regional Rail · Island platform']]){
   const [x,z,a,b,f,h]=window.CentralTracks.poses[id]
   groundStart('central',id,label,'Grand Central',x,z,h,a,b,f)
 }
 if(sites.fortWashington)for(const [id,label,x,z,h,a,b,f] of [
   ['190-stairs','Fort Washington Avenue',-6.02,21.931,64.75,1.63,-.351,64],
   ['190-headhouse','Corbin Circle',-19.6,-10.842,64.616,2.126,.143,62],
   ['190-fares','Fare gallery',-4.055,-4.955,33.855,-1.557,.01,65],
   ['190-street','Station house',4.972,20.931,61.123,-.027,.067,63],
   ['190-lifts','Lift hall',4.656,6.596,61.123,-.838,.016,69],
   ['bennett-avenue','Bennett Avenue',108.412,-37.967,31.984,-1.884,.09,70],
   ['190-trains','Platforms',-27.82,6.69,29.919,2.796,.043,68]
 ])groundStart('fortWashington',id,'190th Street · '+label,'Washington Heights',x,z,h,a,b,f,id==='190-stairs'||id==='190-headhouse'||id==='bennett-avenue'?'streets':'inside')
 if(sites.fortTryonBillings)for(const [id,label,x,z,h,a,p,f] of [
   ['billings-arcade','Billings Arcade · North portal',-39.69,-29.28,49.866,2.90438,.155,58],
   ['billings-vaults','Guastavino vaults',-27.62,24.54,46.164,-.19361,.242,73],
   ['billings-lawn','Billings Lawn',-2.77,27.06,61.713,-.69328,-.113,65],
   ['billings-stairs','Billings stairs',-14.377,47.44,52.103,-.71878,-.232,70],
   ['tryon-cottage','C.K.G. Billings gatehouse',20.14,68.71,62.481,-1.40202,.171,62]
 ])groundStart('fortTryonBillings',id,label,'Fort Tryon Park',x,z,h,a,p,f,'streets')
 if(sites.sohoCipriani){
   start('cipriani-downtown','Cipriani Downtown · West Broadway','SoHo',-161.18,-24.04,-1.584,.057,67)
   start('cipriani-inside','Cipriani Downtown · Dining room','SoHo',-165.792,-26.091,-1.344,.133,64,'inside',(k.sohoGrade??k.height(0,0))+.034-k.height(-165.792,-26.091))
 }
 if(sites.sohoCoach){
   start('coach','Coach · 445 West Broadway','SoHo',-143.728,-313.372,.62,.114,50)
   start('coach-inside','Coach · Showroom','SoHo',-133.32,-325.921,.096,-.037,62,'inside',(k.sohoGrade??k.height(0,0))+.031-k.height(-133.32,-325.921))
 }
 if(sites.fortTryonGarden)for(const [id,label,x,z,h,a,p,f] of [
   ['heather-garden','Heather Garden · Center path',26.78,100.63,null,-.07592,-.091,70],
   ['allisons-walk','Allison’s Walk',4.34,21.49,null,.06478,-.046,69],
   ['stan-michels','Stan Michels Promenade',34.62,106.21,null,-.04402,-.048,67],
   ['linden-stairs','Linden Terrace · South stairs',6.31,-51.295,null,-.42565,.112,66],
   ['linden-terrace','Linden Terrace',-10.29,-67.38,75.586,-.13037,-.071,70],
   ['linden-arch','Linden Terrace · Arch',19.763,-127.19,null,2.89591,.185,63],
   ['fort-tryon','Northeast Terrace',37.44,-114.49,77.625,-1.70838,.031,68]
 ])groundStart('fortTryonGarden',id,label,'Fort Tryon Park',x,z,h,a,p,f,'streets')
 if(window.CloisterGallery){
   const tour=(id,title,...args)=>groundStart('cloisters',id,title,'The Met Cloisters',...args)
   tour('unicorn','Unicorn Tapestries',1.521,14.964,5.68,-2.33394,.171,65)
   tour('merode','Mérode Triptych',18.218,12.324,5.68,1.55375,-.044,51)
   tour('gothic-chapel','Gothic Chapel',-22.924,21.721,.85,-3.13692,.223,69)
   tour('saint-guilhem','Saint-Guilhem Cloister',-18.186,-22.834,5.68,.61345,.143,66)
   tour('fuentiduena','Fuentidueña Chapel',-1.744,-29.011,5.68,.01416,.254,57)
   tour('cloisters-ramp','The Met Cloisters · Garden entrance',23.716,-2.011,3.06,-1.43622,.188,74)
 }
 if(sites.new42)start('42nd-wraps','West 42nd Street · Between Seventh and Eighth','Times Square',-1153.3589,-3758.1233,-1.4037,-.23,64)
 groundStart('tribecaBridge','tribeca-bridge','Tribeca Pedestrian Bridge','Tribeca',-26.05371,-.358,10.411,1.57,-.05,67,'streets')
 groundStart('libertyBridge','south-bridge','Liberty Street · South Bridge','Brookfield Place',29.42863,.514,10.987,-1.57,-.05,67,'streets')
 groundStart('douglassBridge','douglass-bridge','Robert R. Douglass Bridge','Battery Park City',20.86565,-.569,8.998,-1.556,-.05,67,'streets')
 start('aritzia','Aritzia · 560 Broadway','SoHo',156.541,-314.42,2.2618,.262,68)
 start('aritzia-stairs','Aritzia · Escalator','SoHo',179.121,-295.677,1.5888,.333,63,'inside')
 start('a-ok','A-OK Café · 560 Broadway','SoHo',200.102,-284.857,1.4678,.043,62,'inside',4.857)
 start('converse-2024','Converse · 2024 storefront','SoHo',178.94,-290.295,3.7088,.081,73,'inside')
 start('madewell','Madewell · 565 Broadway','SoHo',160.936,-318.441,-2.3438,.333,67)
 start('madewell-door','Madewell · Doorway','SoHo',151.705,-298.34,-1.4568,.244,66)
 start('denim-atelier','Madewell · Denim atelier','SoHo',143.844,-298.489,-.7398,.047,66,'inside')
 start('nike-soho','Nike SoHo · 611 Broadway','SoHo',157.245,-478.3397,-.8505,.369,75)
 start('nike-611','Nike SoHo · Football gallery','SoHo',146.0188,-506.3592,-1.9865,.061,74,'inside')
 start('nike-by-you','Nike By You · 611 Broadway','SoHo',142.2047,-507.8098,-.7835,.038,66,'inside')
 start('nike-2016','Nike SoHo (2016)','SoHo',159.915,-148.054,-.82,.447,69)
 start('nike-runway','Nike SoHo · Launch gallery (2016)','SoHo',142.566,-169.943,-1.522,.149,70,'inside')
 start('nike-hoops','Nike SoHo · Court study (2016)','SoHo',109.298,-174.218,-.057,.138,71,'inside')
 start('prada','Prada Epicenter · Prince & Broadway','SoHo',167.092,-312.401,-.896,.391,72)
 start('prada-gallery','Prada Epicenter · Gallery','SoHo',145.471,-331.137,-1.664,.014,70,'inside')
 start('prada-stairs','Prada Epicenter · Stairs','SoHo',130.565,-332.799,-1.749,-.222,69,'inside')
 start('prada-wave','Prada Epicenter · The Wave','SoHo',111.574,-327.837,1.252,.388,73,'inside',-4.228)
 start('massimo-dutti','Massimo Dutti · 575 Broadway','SoHo',141.76,-346.151,-2.218,-.059,69,'inside')
 start('haughwout','Haughwout Building · Broadway & Broome','SoHo',159.586,4.61,.8538,.452,73)
 start('miniso','MINISO · 490 Broadway','SoHo',172.913,-8.983,1.6468,.103,73,'inside')
 start('polo-bar','The Polo Bar · East 55th Street','Fifth Avenue',-411.1617,-4858.5369,-.39875,.107,66)
 start('armani','Armani · 717 Fifth Avenue','Fifth Avenue',-457.8256,-4917.593,1.51825,.397,72)
 start('nike','Nike · 650 Fifth Avenue','Fifth Avenue',-426.98627,-4593.46292,-1.56075,.426,67)
 if(sites.times)start('times-42','H&M · Broadway and West 42nd','Times Square',-912.7596,-3795.3846,.6034,.1764,65)
 if(sites.times)start('broadway-42','Broadway · Four Times Square','Times Square',-918.8529,-3801.9907,1.4908,.1429,65)
 if(window.CityEast52Park){
   start('east52','East 52nd Street · Fifth to Madison','Midtown East',-424,-4624.35,1.72,0.091,73)
   start('acf-doors','East 52nd · Austrian Cultural Forum','Midtown East',-365.6,-4614.33,0.82,0.26,66)
   start('berkshire','East 52nd · The Berkshire','Midtown East',-343.3,-4615.59,1.096,0.19,66)
   start('club52','East 52nd · The club block','Midtown East',-353.8,-4628.77,2.25,0.15,66)
   start('studios52','East 52nd · Madison Avenue','Midtown East',-260.02,-4620.18,1.015,0.123,67)
   start('fresco52','East 52nd · Restaurant row','Midtown East',-238.31,-4637.05,-2.39,0.144,69)
   start('grill52','East 52nd · The Grill','Midtown East',-49.6,-4647.12,1.18,0.108,65)
   start('garage52','East 52nd · Park Avenue garage','Midtown East',-16.65,-4651.46,-2.02,0.115,64)
   start('tower52','East 52nd · Tower 52','Midtown East',116.011916,-4658.958522,-2.689327,0.098,58)
   start('lex52','East 52nd · Lexington Avenue','Midtown East',86.914341,-4643.653828,1.049415,0.118,59)
   start('mill52','East 52nd · The Mill','Midtown East',64.637456,-4656.141522,-2.58493,0.098,58)
 }
 if(sites.fifth55)start('fifth55-doors','Fifth Avenue Presbyterian · West 55th doors','Fifth Avenue',-473.6175,-4855.681,-.06275,.235,60)
 if(sites.fifth55)start('fifth55-tower','Fifth Avenue Presbyterian · Clock tower','Fifth Avenue',-459.851,-4879.333,-1.63354,.273,63)
 if(sites.fifth55)start('fifth-presbyterian','Fifth Avenue Presbyterian Church','Fifth Avenue',-443.833,-4848.06,-.65,.641,85)
 if(sites.fifth51)start('olympic','Olympic Tower · Public passage','Fifth Avenue',-376.3391,-4558.1954,2.96525,.338,77,'inside',21.583-k.height(-376.3391,-4558.1954))
 if(sites.diamond){
   start('fifth49','PUMA · East 49th','Fifth Avenue',-418.43285,-4378.00127,2.42096,0.14377,59)
   start('587-fifth','The Travel Agency · 587 Fifth','Fifth Avenue',-407.00731,-4258.98349,0.85753,0.28503,68)
   start('581-fifth','I Love NY Gifts · 581 Fifth','Fifth Avenue',-406.633,-4243.26603,0.55073,0.16061,61)
   start('citizen','Citizen · Watch gallery','Fifth Avenue',-413.54234,-4353.10894,2.14718,0.14169,67)
 }
 if(sites.fortySecondEast)start('tabletime','Tabletime · East 42nd','Midtown',-315.62775,-3812.22508,3.102655,0.204,67)
 if(sites.libraryEast){
   start('chanin','Chanin Building · 122 East 42nd','Midtown',48.0922,-3835.04319,3.125275,0.191,68)
   start('lex-42','Lexington Avenue at 42nd','Midtown',70.64057,-3836.01601,-2.52984,0.154,65)
 }
 start('fifth-windows','Fifth Avenue · Windows at 51st','Fifth Avenue',-433.6477,-4563.7257,-1.63775,.312,73)
 start('swarovski','Swarovski · 680 Fifth Avenue','Fifth Avenue',-445.5939,-4742.7142,-1.6271,.258,73)
 start('689-fifth','Canada Goose · 689 Fifth Avenue','Fifth Avenue',-448.802,-4792.8708,1.4939,.279,68)
 if(sites.stRegis){
   const regis=(id,title,x,z,a,b,f,h=0)=>start(id,'The St. Regis · '+title,'Fifth Avenue',x,z,a,b,f,h?'inside':'streets',h)
   regis('st-regis','East 55th Street',-419.7154,-4858.7834,3.0799,.226,67)
   regis('regis-fifth','Fifth Avenue',-453.5428,-4834.3846,1.5119,.297,61)
   regis('regis-lobby','Reception',-418.4333,-4837.8526,-.0571,.207,69,.982)
   regis('regis-lift','Elevators',-409.4167,-4839.413,3.0739,.118,71,1.1001)
   regis('drawing-room','The Drawing Room',-404.3008,-4839.2982,1.5069,.104,66,1.1554)
   regis('king-cole','King Cole Bar',-379.3838,-4840.8461,1.5079,.054,57,1.9665)
   regis('maisonette','La Maisonette',-398.0022,-4834.2623,3.0779,.117,73,1.1475)
   regis('regis-versailles','Versailles',-417.1656,-4843.5703,-1.6321,.079,64,7.4558)
   regis('regis-suite','Eighth-floor Suite',-389.8445,-4836.8264,-3.1721,.093,69,32.6417)
   regis('regis-roof','Roof Ballroom',-388.3632,-4840.316,1.5079,.173,61,73.4199)
   regis('harry-winston','Harry Winston',-440.1235,-4837.8589,1.5289,.25,68)
   regis('breguet','Breguet',-439.3137,-4827.6685,1.4949,.216,71)
 }
 if(sites.bergdorf){
   const shop=(id,label,x,z,a,b,f,h=0)=>start(id,'Bergdorf Goodman · '+label,'Fifth Avenue',x,z,a,b,f,h?'inside':'streets',h)
   shop('bergdorf','Fifth Avenue',-476.0485,-5054.3701,-1.6286,.418,69)
   shop('bergdorf-windows','Display windows',-478.4167,-5059.1056,-1.1546,.35,64)
   shop('fine-jewelry','Fine jewelry',-486.5235,-5053.756,-1.6296,.036,65,.2571)
   shop('bergdorf-1928','West 58th Street',-503.3335,-5087.5411,1.4074,.021,69,.5072)
   shop('bergdorf-escalators','Escalators',-505.8277,-5055.2969,-.1556,.158,66,.2254)
   shop('van-cleef','Van Cleef & Arpels',-483.9858,-5039.5001,-1.6276,.208,69,.0688)
   shop('van-cleef-gallery','Van Cleef · Gallery',-482.0646,-5037.998,-1.4876,-.112,70,6.0821)
   shop('cafe-ginori','Café Ginori',-501.6812,-5044.439,-3.1846,-.03,69,-4.4035)
   shop('bergdorf-bridal','Bridal salon',-494.1081,-5086.7267,-.0586,-.127,66,15.1479)
   shop('bergdorf-5f','5F Contemporary',-490.938,-5075.6101,-.9196,-.053,73,18.918)
   shop('bg-restaurant','BG Restaurant',-504.3104,-5089.288,1.6554,-.028,70,26.5793)
   shop('bergdorf-plaza','Seventh floor',-499.5276,-5088.8321,.0754,.053,67,26.5982)
   shop('bergdorf-lift','Elevators',-515.0694,-5075.4225,-1.6296,.139,73,.4461)
 }
 if(sites.unionWest){
   start('lincoln-west','Lincoln Building · Union Square West','Union Square',-51.24,-1611.43,-.921,.418,61)
   start('tiffany-west','Tiffany Building · Union Square West','Union Square',-43.137,-1691.542,-1.793,.512,64)
   start('decker','Decker Building · Union Square West','Union Square',-80.624,-1805.319,-1.592,.282,66)
 }
 if(sites.cherryHill){
   if(window.CherryCarriage)start('carriage','Horse carriage · Cherry Hill','Central Park',-1079.45,-6182.77,-.977,-.079,58,'streets',21.769-k.height(-1079.45,-6182.77))
   start('cherry-grove','Cherry Hill · Yoshino grove','Central Park',-1075.09,-6178.68,-1.024,.127,56)
   start('cherry-hill','Cherry Hill Fountain','Central Park',-1075.006,-6157.087,-.025,.055,28,'streets',21.769-k.height(-1075.006,-6157.087))
   start('wagner-cove','Wagner Cove · Boat landing','Central Park',-1124.615,-6162.156,-2.909,-.119,56,'streets',17.644-k.height(-1124.615,-6162.156))
   start('cove-stairs','Cherry Hill · Lake steps','Central Park',-1107.665,-6159.243,-1.634,-.319,51,'streets',21.989-k.height(-1107.665,-6159.243))
 }
 if(sites.fifthPierre){
   const s=k.world.marks.places.find(o=>o.name==='fifthPierre')
   if(s)for(const [id,label,x,z,a,b,f,h=.147] of [
     ['pierre-lift','Lift to the Arrival Gallery',-427.7328,-5312.1034,3.0788,.067,68],
     ['pierre-stair','Grand stair',-428.0939,-5335.1852,3.0793,.353,64],
     ['pierre-lobby','Lobby',-433.2364,-5329.4665,-1.6327,.046,66],
     ['pierre-reception','Reception',-447.2506,-5320.2897,3.0743,.066,61],
     ['perrine-dining','Perrine dining room',-460.7758,-5329.1991,3.0873,.063,67],
     ['two-e','Two E',-413.6293,-5330.6703,.9543,.018,62],
     ['pierre-gallery','Arrival Gallery',-427.217,-5321.2277,-1.5287,.018,68,6.303],
     ['pierre-ballroom','Ballroom',-396.3473,-5329.9526,3.0743,.067,64,6.303],
     ['pierre-rotunda','The Rotunda',-445.6988,-5326.6255,2.6713,.152,68,3.873],
     ['pierre-murals','Murals',-439.5475,-5321.5672,-1.6277,-.121,68,6.303],
     ['cotillion','Cotillion Room',-459.1199,-5308.1696,-.1007,.149,66,4.521],
     ['garden-foyer','Garden Foyer',-410.5123,-5333.0635,-1.6417,.058,64,6.303]
   ])start(id,'The Pierre · '+label,'Upper East Side',x,z,a,b,f,'inside',s.Y+h-k.height(x,z))
   start('metropolitan-club','Metropolitan Club · Fifth Avenue','Upper East Side',-479.4553,-5267.4132,1.0123,.431,67)
   start('metropolitan-gates','Metropolitan Club · Gates','Upper East Side',-412.454,-5267.7893,-.0227,.297,64)
   start('metropolitan-court','Metropolitan Club · Carriage court','Upper East Side',-413.0276,-5282.3089,-.1047,.33,67)
   start('pierre','The Pierre · East 61st Street','Upper East Side',-435.7712,-5345.3949,2.3653,.228,63)
   start('pierre-door','The Pierre · Arrival','Upper East Side',-428.5313,-5342.1475,3.0803,.135,66)
   start('perrine','Perrine · Terrace','Upper East Side',-472.9348,-5331.5593,1.5063,.199,64)
 }
 if(sites.grandArmy){
   groundStart('plaza','grand-army','Grand Army Plaza','Central Park South',-6.145,-84.4,null,0,.117,50,'streets')
   groundStart('plaza','fountain-shell','Pulitzer Fountain · Shell','Central Park South',-6.145,-30.14,null,Math.PI,.103,47,'streets')
   groundStart('plaza','pomona','Pulitzer Fountain · Pomona','Central Park South',-6.72,3.103,null,.053,.37,51,'streets')
   groundStart('plaza','scholars-gate','Scholars’ Gate','Central Park',-5.87,-149.04,null,.015,.016,55,'streets')
   groundStart('plaza','wien-walk','Wien Walk','Central Park',-6.11,-165.53,null,.008,.016,55,'streets')
   groundStart('plaza','freedman-plaza','Doris C. Freedman Plaza','Central Park',-5.41,-152.34,null,1.198,-.093,49,'streets')
   groundStart('plaza','victory','Grand Army Plaza · Victory','Central Park South',-.31,-94.52,null,-.515,.238,48,'streets')
   groundStart('plaza','sherman-monument','Sherman Monument','Central Park South',-18,-105.22,null,1.602,.209,47,'streets')
 }
 if(window.HyattLobby&&window.ChryslerStreet){
   const {du,dv}=window.ChryslerStreet
   const visit=(id,label,x,z,h,a,b,f)=>groundStart('graybar','hyatt-'+id,'Hyatt Grand Central · '+label,'Grand Central',x+du,z+dv,h,a,b,f,h==null?'streets':'inside')
   visit('entry','Entrance',.016,57.993,16.664,-.012,.418,68)
   visit('atrium','Atrium',17.032,43.48,20.756,-1.661,.104,70)
   visit('desk','Reception',-16.279,35.863,20.756,-1.611,.062,69)
   visit('stairs','Escalators',-4.306,52.183,17.061,-1.554,.274,70)
   visit('central','New York Central',15.855,59.537,23.329,-1.576,.037,69)
   visit('lex','Lexington Avenue',49.072,83.116,null,-.398,.281,71)
   visit('lounge','Lounge',-15.946,43.614,20.756,1.194,.096,71)
 }
 if(window.OneTimesSky)for(const [id,label,u,v,a,b,f,h] of [
    ['one-broadway','One Times Square',13.88,-8.6,4.458,.268,76,0],
    ['times-machine','One Times Square · Times Machine',6.285,4.211,.136,.139,83,.071],
    ['ball-gallery','One Times Square · Ball Drop gallery',-2.57,6.07,.043,.242,78,68.151],
    ['ball-crystals','One Times Square · Crystals',-2.741,15.439,.978,.088,78,68.151],
    ['skywalk','One Times Square · Skywalk',-3.919,.317,.016,-.067,74,76.531],
    ['skywalk-view','Skywalk · Broadway overlook',-4.43,-20.21,.032,-.318,68,76.531],
    ['skywalk-glass','Skywalk · Glass floor',8.616,4.736,1.92,-1.02,78,76.531],
    ['ball-roof','One Times Square · Rooftop replay',-5.221,10.996,2.212,.47,78,104.563]
 ])groundStart('times',id,label,'Times Square',u,v,h||null,a,b,f,!h||h>75?'streets':'inside')
 if(window.RiseNY?.seat){
   const bow=(id,label,x,z,a,b,f,y=-1)=>start(id,label,'Times Square',x,z,a,b,f,y<0?'streets':'inside',y<0?0:y)
   bow('bow-tie','Bow Tie Building · 1528 Broadway',-989.438,-3986.709,1.5005,.409,74)
   bow('mcdonalds','McDonald’s · 45th & Broadway',-976.917,-4023.465,2.2155,.458,79)
   bow('mac-lift','McDonald’s · Elevator',-951.101,-4014.459,3.9195,.041,69,0)
   bow('mac-dining','McDonald’s · Times Square dining room',-960.617,-4013.367,5.2135,.061,78,5.181)
   bow('old-navy','Old Navy · Broadway',-955.964,-3974.610,1.1655,.237,73,0)
   bow('gap','Gap · 44th & Broadway',-971.842,-3946.789,.9405,.283,71)
   bow('riseny','RiseNY · West 45th Street',-931.895,-4027.665,3.5585,.483,84)
   bow('riseny-station','RiseNY · The station',-936.566,-4007.042,3.0565,.269,84,0)
   bow('riseny-flight','RiseNY · Flight theater',-935.710,-3996.673,3.0791,.258,78,0)
   bow('donut','I’m donut ? · Times Square',-912.917,-4018.053,2.6885,.021,75,0)
 }
 if(window.LyceumPlay){
   const house=(id,label,x,z,yaw,pitch,fov,height)=>start(id,'Lyceum · '+label,'Theater District',x,z,yaw,pitch,fov,height?'inside':'streets',height)
   house('lyceum','West 45th Street',-896.534,-4031.95,5.5641,.169,75,0)
   house('lyceum-orchestra','Blue Hour · Orchestra',-909.277,-4049.181,.2969,.322,73,.407)
   house('lyceum-mezzanine','Mezzanine',-901.088,-4049.338,5.7791,-.137,68,4.512)
   house('lyceum-balcony','Balcony',-900.996,-4046.513,5.8961,-.397,72,9.621)
   house('lyceum-foyer','Foyer',-904.311,-4041.575,.1039,.295,73,.411)
 }
 if(window.Victoria){
   const arrival=(id,label,...q)=>groundStart('victoria',id,'Victoria Theater · '+label,'Harlem',...q)
   arrival('victoria-lobby','Lobby',.036,-4.281,.058,.001,.222,68)
   arrival('victoria-stair','Grand stair',1.091,-14.737,.058,-.779,.246,66)
   arrival('victoria-gallery','Baker Gallery',-1.671,-32.168,.058,-.182,.038,69)
   arrival('victoria-lift','Elevator',.329,-26.333,.058,1.507,-.055,75)
   arrival('victoria-stage','Apollo Stages',-10.116,-36.488,10.456,-.205,.071,66)
   arrival('jonelle','Jonelle Procope Theater',13.431,-41.994,10.456,-2.765,.09,68)
 }
 if(window.GramercyHalls){
   start('players','The Players','Gramercy',146.78389,-2097.34117,2.94665,.433,73)
   start('billiards','The Players · Billiards','Gramercy',150.31161,-2067.5064,3.08365,-.317,62,'inside',-.90029)
   start('players-hall','The Players · Great Hall','Gramercy',149.78179,-2066.52106,-.00135,.056,67,'inside',3.76953)
   start('players-stage','The Players · Stage','Gramercy',151.3044,-2063.86078,3.13865,.037,69,'inside',3.82404)
   start('arts-club','National Arts Club','Gramercy',138.57999,-2101.92021,3.24368,.352,71)
   start('tilden','National Arts Club · Tilden Mansion','Gramercy',138.09983,-2075.14654,3.12368,.37,82,'inside',2.25361)
   start('marquis-gallery','National Arts Club · Marquis Gallery','Gramercy',137.01405,-2076.80447,3.14168,.059,67,'inside',-.97207)
 }
 if(window.StuyvesantSquare?.active){
   const square=(id,title,...a)=>start(id,title,'Stuyvesant Square',...a)
   square('stuyvesant-square','Stuyvesant Square',565.32853,-1821.86297,-1.63931,.082,73)
   square('stuyvesant-fountain','West Fountain',542.17478,-1807.54234,-.58431,.066,72)
   square('peter-stuyvesant','Peter Stuyvesant',536.33966,-1836.1445,-.79531,.271,72)
   square('dvorak','Antonín Dvořák',631.51292,-1880.22182,.67669,.077,67)
   square('fetch','Dog run · Play fetch',626.27167,-1773.62449,-.02831,-.283,71)
   square('east-fountain','East Fountain',592.70532,-1823.92507,1.51069,.017,71)
 }
 if(sites.northWoods){
   start('glen-span','Glen Span Arch','Central Park · North Woods',-1323.58535,-8646.8494,.79036,.095,54)
   start('loch','The Loch · Footbridge','Central Park · North Woods',-1238.53083,-8691.60037,-.71697,-.16,53)
   start('ravine','The Ravine · Marsh boardwalk','Central Park · North Woods',-1144.575,-8826.703,-.298,-.159,49)
 }
 if(sites.edition)start('clock-face','Metropolitan Life · Clock face','Madison Square',-166.35,-2377.43,1.508,.02,27,'air',132.8)
 if(sites.northHuddlestone)start('huddlestone','Huddlestone Arch','Central Park · North Woods',-1118.25376,-8934.41832,-2.46627,.043,56)
 if(sites.friedsam&&window.FriedsamCarousel?.rideAt){
   groundStart('friedsam','friedsam','Central Park Carousel','Central Park',1.82,25.16,null,-.071,.114,57,'streets')
   groundStart('friedsam','friedsam-gate','Central Park Carousel · Gate','Central Park',-2.682,9.328,.558,.212,.007,74,'streets')
 }
 if(sites.chelsea66){
   start('pier66-bay','Pier 66 · Boathouse','Hudson River Park',-2279.9677,-2453.9864,-1.72479,-.134,65,'streets',2.67165)
   start('kayak-launch','Pier 66 · Kayak launch','Hudson River Park',-2324.0175,-2448.9377,1.43021,.039,64,'streets',1.1138)
   start('long-time','Pier 66 · Long Time','Hudson River Park',-2414.2223,-2439.1482,-1.79479,-.176,61,'streets',3.797)
   start('pier66','Pier 66 · Boardwalk','Hudson River Park',-2385.8263,-2434.6441,-1.52179,-.065,62,'streets',3.797)
 }
 if(sites.chelsea66a){
   start('pier66a','Pier 66a · B&O transfer bridge','Hudson River Park',-2260.1751,-2414.6299,-1.67779,-.039,62,'streets',1.88915)
   start('frying-pan','Frying Pan · Gangway','Hudson River Park',-2312.3516,-2410.5053,-1.61379,-.059,67,'streets',2.1672)
   start('maritime','Pier 66 Maritime · At the bar','Hudson River Park',-2359.2957,-2406.3089,-1.88779,-.111,67,'streets',2.146)
   start('frying-pan-ship','Frying Pan · From the river','Hudson River Park',-2327.2767,-2352.8702,-.01579,.059,57,'air',4)
 }
 if(sites.chelsea64){
   start('pier64','Pier 64 · Hudson overlook','Hudson River Park',-2361.0456,-2243.4168,1.56226,-.079,63,'streets',6.42517)
   start('pier64-walk','Pier 64 · Elevated lawn','Hudson River Park',-2285.4746,-2240.4238,-1.85374,-.091,67,'streets',4.53479)
   start('stonefield','Pier 64 · Stonefield','Hudson River Park',-2186.8508,-2215.223,-.26774,-.095,63,'streets',.06079)
 }
 if(sites.chelsea63){
   start('chelsea-garden','Pier 63 · Garden terrace','Hudson River Park',-2094.2354,-2116.2715,1.89626,-.201,65,'streets',.057)
   start('lawn-bowl','Pier 63 · Lawn Bowl','Hudson River Park',-2164.7825,-2141.2583,.01226,.066,64,'streets',.11555)
 }
 if(sites.chelseaCarousel&&window.Pier62Carousel?.rideAt)
   start('pier62-gate','Pier 62 Carousel · Gate','Hudson River Park',-2184.3669,-2041.481,-2.11555,-.013,70,'streets',.057)
 if(sites.chelseaCarousel){
   start('pier62-skate','Pier 62 · Skatepark','Hudson River Park',-2147.7254,-2077.546,1.322909,-.19,69,'streets',3.247)
   start('pier62-deck','Pier 62 · West deck','Hudson River Park',-2265.1509,-2010.9976,1.183259,.02,67,'streets',2.570056)
 }
 for(const q of nav?.chairs?.()||[])
   start(q.gate,q.name+' · Take a seat',q.area,q.x,q.z,q.yaw,q.pitch,69,'inside',q.y-1.655-(k.height?.(q.x,q.z)||0))
 if(sites.chelseaPier59){
   start('pier59','Pier 59 · Pro shop','Chelsea Piers',-1905.4343,-1790.9999,-2.070741,-.04,67,'inside',.057)
   start('golf','Golf Club · Tee','Chelsea Piers',-1959.0086,-1767.9333,-1.999741,-.024,63,'inside',.057)
   start('golf-top','Golf Club · Top tier','Chelsea Piers',-1959.0122,-1767.9316,-1.999741,-.145,63,'inside',11.799)
 }
 if(sites.twoBryant){
   start('two-bryant','Two Bryant Park · Plaza','Midtown',-648.5272,-3823.5538,-.0696,.145,59)
   start('two-bryant-lobby','Two Bryant Park · Lobby','Midtown',-649.4361,-3837.5243,3.0688,.119,57,'inside')
 }
 if(sites.gracePlaza){
   start('grace-plaza','Grace Plaza · Pavilion','Midtown',-685.2455,-3856.4861,1.4888,.035,42)
   start('grace-coffee','Grace Plaza · Coffee bar','Midtown',-660.4829,-3861.0479,.0792,.113,57,'inside')
 }
 if(window.WoolworthArcade?.build){
   const hall=(id,label,x,z,a,b,f,y)=>groundStart('woolworth',id,'Woolworth · '+label,'Civic Center',x,z,y,a,b,f)
   hall('woolworth-broadway','Broadway entrance',33.432,.028,-1.571,.301,81,.926)
   hall('woolworth','Arcade',18.224,.071,-1.571,.274,82,.926)
   hall('woolworth-bank','Bank',5.079,.034,-1.571,.265,77,.926)
   hall('woolworth-stairs','Grand stair',1.238,.027,-1.571,.358,81,.926)
   hall('woolworth-gallery','Gallery',9.88,-8.721,3.142,.142,79,5.498)
   hall('woolworth-clock','Clock',-13.38,.008,1.566,.164,84,5.498)
 }
 start('ivy-corner','West 11th Street · Ivy corner','West Village',-971.937,-1166.321,1.64568,.19,45)
 if(window.ColumbiaSouth){
   groundStart('columbia','south-lawn','Columbia University · South Lawn','Morningside Heights',0,115.11,null,Math.PI,-.088,57,'streets')
   groundStart('columbia','earl-hall','Earl Hall','Columbia University',-34,-.52,null,-Math.PI/2,.297,52,'streets')
   groundStart('columbia','thinker','Philosophy Hall · The Thinker','Columbia University',79.23,39.43,null,Math.PI/2,.157,44,'streets')
   groundStart('columbia','columbia-chapel','St. Paul’s Chapel','Columbia University',35.4,-.394,null,Math.PI/2,.335,52,'streets')
   groundStart('columbia','alma-mater','Columbia University · Alma Mater','Columbia University',-.17,61.19,null,-.001,.443,47,'streets')
   groundStart('columbia','low-fountain','Columbia University · Low Fountain','Columbia University',24.91,77.74,null,-.2961,.037,58,'streets')
   groundStart('mw115C','butler','Butler Library · South Lawn','Columbia University',-6.15,-36,null,3.03225,.145,57,'streets')
   if(window.ColumbiaReading?.build){
     const room=(id,title,...args)=>groundStart('mw115C',id,'Butler Library · '+title,'Columbia University',...args)
     room('butler-lobby','Lobby',.00783,22.54498,.9,3.13709,.141,63)
     room('butler-stair','Staircase',.07282,36.98684,.9,1.56792,.37,65)
     room('wien','Wien Reading Room',-25.67017,29.71461,6.66,1.56541,.13,66)
     room('butler-study','Reading desks',5.52869,29.39021,6.66,-1.41907,.059,72)
   }
 }
 if(window.CityHallRotunda?.build){
   const stop=(id,label,...args)=>groundStart('cityHall','city-hall-'+id,'City Hall · '+label,'Civic Center',...args)
   stop('portico','Portico',-.026,13.437,2.63,0,.013,79)
   stop('rotunda','Rotunda',.011,-.112,2.63,0,.242,81)
   stop('stairs','Marble stairs',.002,-8.84,3.847,Math.PI,.318,79)
   stop('gallery','Gallery',.041,1.173,8.021,0,.09,78)
   if(window.CityHallRooms?.chamber){
     const chamber=(id,label,...args)=>groundStart('cityHall',id,'City Hall · '+label,'Civic Center',...args)
     chamber('city-council','Council Chamber',15.716,-4.86,8.021,Math.PI*.5,.073,67)
     chamber('council-dais','Dais',22.497,-4.794,8.021,Math.PI*.5,.098,63)
     chamber('council-balcony','Spectators’ gallery',17.439,1.192,10.877,.595,-.271,78)
     chamber('council-aisle','Balcony stairs',19.337,-9.673,8.021,-Math.PI*.5,.228,78)
   }
   if(window.CityHallRooms?.governor){
     groundStart('cityHall','governors-room','City Hall · Governor’s Room','Civic Center',-6.396,10.035,8.021,Math.PI*.5,.06,66)
     groundStart('cityHall','governors-study','City Hall · Governor’s Study','Civic Center',9.874,8.083,8.021,Math.PI*.5,.067,70)
   }
   stop('skylight','Skylight',.002,-4.789,2.63,0,1.553,67)
 }
 groundStart('harlemKoch','snipes','SNIPES · West 125th Street','Harlem',-19.267,-28.976,8.629,3.02039,.067,70)
 groundStart('harlemKoch','harlem-chicken','Raising Cane’s · West 125th Street','Harlem',26.71,-24.373,8.153,-2.95189,.037,69)
 groundStart('harlemKoch','koch','West 125th · Koch','Harlem',-16.11,-58.282,null,3.132,.366,65,'streets')
 if(sites.studioMuseum){
   const museum=(id,title,...args)=>groundStart('studioMuseum',id,title,'Harlem',...args)
   museum('studio-museum','Studio Museum in Harlem',.284,-47.181,null,-3.13275,.374,48,'streets')
   museum('studio-oak','Studio Museum · Lower Stoop',3.685,15.934,-4.174,-1.22885,.041,68)
   museum('studio-harlem','Studio Museum · William H. Johnson',-2.043,35.369,.194,-2.08555,.051,68)
   museum('studio-tanner','Studio Museum · Tanner gallery',2.117,51.496,12.644,-2.46935,.094,67)
   museum('studio-sculpture','Studio Museum · Land and Light',-3.878,48.071,18.918,2.51685,.056,66)
   museum('studio-stoop','Studio Museum · The Stoop',-4.886,4.159,.194,2.72,-.311,72)
   museum('studio-lift','Studio Museum · Elevator',7.136,28.449,.194,1.526,-.047,70)
   museum('studio-terrace','Studio Museum · Terrace',4.126,33.59,36.260,-3.068,-.133,67)
 }
 if(window.ApolloHouse){
   const apollo=(id,label,...args)=>groundStart('apollo','apollo-'+id,'Apollo Theater · '+label,'Harlem',...args)
   groundStart('apollo','jimmy-jazz','Jimmy Jazz · 239 West 125th','Harlem',28.757,28.637,.043,-.0163,.06,68)
   groundStart('apollo','jimmy-jazz-loft','Jimmy Jazz · Loft','Harlem',22.114,10.204,4.873,2.5454,-.146,72)
   groundStart('apollo','west-125','West 125th Street','Harlem',33.127,35.171,0,-1.2629,.196,64,'streets')
   groundStart('apollo','gamestop','GameStop · West 125th','Harlem',1.336,29.172,.04,.0156,-.076,73)
   apollo('lobby','Lobby',-13.205,26.071,.041,0,.075,62)
   apollo('lift','Elevator',-5.556,3.078,1.158,Math.PI/2,0,62)
   apollo('mezzanine','Mezzanine',-1.78,-17.31,4.31,Math.PI/2,-.043,65)
   apollo('orchestra','Orchestra',1.121,-21.545,.313,2.082,.303,73)
   if(window.ApolloAct)apollo('act','Front row',4.817,-18.954,.121,2.053,.251,64)
   apollo('audience','Looking into the house',5.081,-17.31,.119,-Math.PI/2,.269,73)
   apollo('balcony','Balcony',-4.591,-17.31,8.616,Math.PI/2,-.292,64)
   apollo('soundstage','Soundstage',-9.602,13.81,10.681,Math.PI,-.02,57)
 }
 if(sites.gramercyGarden&&window.GramercyGarden){
   start('irving-gate','Gramercy Park · Irving Place gate','Gramercy',187.876,-2100.912,-.064,.042,67)
   start('booth','Gramercy Park · Edwin Booth','Gramercy',189.729,-2130.321,-1.0095,.227,66)
   start('ruggles','Gramercy Park · Ruggles fountain','Gramercy',149.29,-2131.348,1.4985,-.069,65)
 }
 if(sites.strand&&window.StrandBooks?.active){
   start('strand','Strand Book Store','East Village',101.9935,-1458.0435,.6277,.196,71)
   start('strand-door','Strand · Broadway entrance','East Village',95.3576,-1472.8233,1.7697,.119,72)
   start('strand-main','Strand · Main floor','East Village',110.0177,-1470.6361,-.4583,.189,68,'inside')
   start('strand-stairs','Strand · Mezzanine stairs','East Village',112.0579,-1474.4587,1.2657,.054,76,'inside')
   start('strand-underground','Strand · Underground','East Village',114.0921,-1472.2136,1.5597,.013,69,'inside',-3.67)
   start('strand-art','Strand · Art books','East Village',110.7081,-1470.6596,-.9773,-.041,71,'inside',6.148)
   start('rare-books','Strand · Rare Book Room','East Village',125.686,-1477.2617,1.4657,-.031,68,'inside',10.422)
   start('folio','Strand · Manhattan folio','East Village',131.0886,-1476.5847,1.1807,-.359,57,'inside',10.422)
 }
 if(sites.barnesNoble&&window.UnionBooks?.active){
   start('booksellers','Barnes & Noble · Union Square','Union Square',-18.9854,-1862.2681,-.0359,.258,71)
   start('century','Century Building','Union Square',-18.2948,-1852.8519,-.0379,.638,75)
   start('barnes','Barnes & Noble · Ground floor','Union Square',-17.7498,-1874.0622,-.3919,.104,68,'inside')
   start('book-cafe','Barnes & Noble · Café','Union Square',-24.4569,-1879.5923,-.7649,-.036,67,'inside',6.557)
   start('young-readers','Barnes & Noble · Young readers','Union Square',-18.1233,-1883.1377,-2.8059,-.154,71,'inside',11.278)
   start('author-events','Barnes & Noble · Author events','Union Square',-22.024,-1909.3232,-.0599,.041,68,'inside',16.393)
 }
 if(sites.broadway1540){
   start('broadway-1540','1540 Broadway · Facade','Times Square',-1010.53,-4057.589,1.4779,.423,74)
   start('broadway-1540-lobby','1540 Broadway · Reception','Times Square',-932.5,-4044.653,6.0661,.139,71,'inside',.044)
   start('broadway-1540-arcade','1540 Broadway · Passage','Times Square',-940.464,-4045.398,6.2461,.108,71,'inside',.044)
 }
 if(sites.havanaCentral){
   start('havana-central','Havana Central · Dining room','Times Square',-911.786,-4121.999,6.2204,.027,70,'inside')
   start('havana-band','Havana Central · Stage','Times Square',-915.605,-4134.061,6.0134,-.013,71,'inside')
   start('havana-mezzanine','Havana Central · Red bar','Times Square',-913.093,-4141.852,.3433,.065,72,'inside',3.454)
   start('havana-neon','Havana Central · West 46th Street','Times Square',-904.05,-4112.48,5.4104,.38,76)
 }
 if(sites.millerBroadway){
   start('i-miller','I. Miller Building · 46th Street','Times Square',-964.393,-4102.907,6.0914,.342,73)
   for(const [id,title,x,z,a,b,f,h] of [
     ['pele-soccer','Pelé Soccer · Lobby',-974,-4142.607,1.508,.082,72,.044],
     ['embassy','Embassy Theatre · Soccer pitch',-949.864,-4137.518,1.508,.043,72,1.016],
     ['embassy-match','Pelé Soccer · Bleachers',-937.451,-4138.709,1.508,.031,62,1.016],
     ['broadway-1560','1560 Broadway · Lobby',-921.786,-4120.312,6.1374,.227,68,.044],
     ['1560-lift','1560 Broadway · Elevator',-923.361,-4133.868,.0303,.04,68,.044],
     ['equity','Actors’ Equity · Sky lobby',-930.038,-4128.135,4.6513,.031,68,16.318]
   ])start(id,title,'Times Square',x,z,a,b,f,'inside',h)
 }
 if(sites.unAssembly){
   start('un-plaza','United Nations · Visitor plaza','Turtle Bay',746.9463,-4175.87,3.0783,.221,59,'streets',.114)
   start('un-fountain','UN · Single Form fountain','United Nations',711.5713,-3973.214,1.6773,.18,47,'streets',.114)
   start('un-court','UN · Visitor court','United Nations',713.9474,-4184.6731,2.2513,.165,66,'streets',.114)
   start('un-roses','UN · Rose beds','United Nations',830.3382,-4139.8011,.7543,-.198,67,'streets',.114)
   start('un-rose-garden','UN · Rose Garden terrace','United Nations',831.6542,-4157.7039,3.0943,-.119,64,'streets',.114)
   start('un-north-lawn','UN · North lawn','United Nations',753.4143,-4228.6204,3.1083,.073,64,'streets',.114)
   for(const [id,title,x,z,a,b,f,h] of [
     ['un-lobby','Assembly lobby',749.8519,-4148.347,-1.5897,.162,59,.229],
     ['un-lift','Assembly elevators',769.2431,-4137.4214,-1.6347,.02,71,.229],
     ['meditation-room','Meditation Room',727.6943,-4124.68,3.0783,-.044,72,.313],
     ['general-assembly','General Assembly Hall',751.1,-4109.7593,3.0783,.113,59,5.636],
     ['un-podium','Assembly podium',752.617,-4085.6149,-.0627,.15,69,5.392],
     ['un-gallery','Visitors’ gallery',750.6794,-4116.4541,3.0783,.029,67,8.809],
     ['un-upper-gallery','Upper gallery',750.5386,-4118.6947,3.0783,-.085,72,14.842]
   ])start(id,'UN · '+title,'United Nations',x,z,a,b,f,'inside',h)
 }
 if(sites.oneVanderbilt&&window.VanderbiltPlaza?.local){
   const p=window.VanderbiltPlaza
   if(window.VanderbiltLobby){
     const tower=(id,title,x,z,h,a,b,f)=>groundStart('oneVanderbilt',id,'One Vanderbilt · '+title,'Grand Central',x+p.du,z+p.dv,p.Y+h,a,b,f,'inside')
     if(window.VanderbiltSummit){
       tower('summit-91','SUMMIT · Transcendence',6.7,10.53,319.4,-1.914,.088,71)
       tower('summit-92','SUMMIT · Upper gallery',-16.75,11.34,326.136,1.98,-.137,72)
       tower('summit-93','SUMMIT · Terrace',-14.662,16.61,332.72,1.192,.04,67)
       tower('summit-ascent','SUMMIT · Ascent',-8.346,11.812,368.808,3.14159,-.196,74)
       tower('summit-escalator','SUMMIT · East escalator',19.785,-6.006,320.728,1.107,-.164,72)
       tower('summit-mirrors','SUMMIT · Mirrored floor',-5.421,11.221,319.4,2.846,-.169,72)
       tower('summit-air','SUMMIT · Empire view',-5.421,11.221,319.4,3.096,.019,69)
       tower('summit-affinity','SUMMIT · Affinity',-14.962,-15.5,319.4,1.271,-.04,69)
       tower('summit-levitation','SUMMIT · Levitation',-21.174,-4.891,326.136,-1.566,-.517,62)
       tower('summit-apres','SUMMIT · Après',7.714,14.882,332.72,-1.176,.046,66)
     }
     tower('vanderbilt-lobby','Office lobby',28.58,-4.973,0,-1.571,.218,64)
     if(window.VanderbiltPassage){
       tower('vanderbilt-passage','Concourse stairs',29.183,-22.98,0,-1.57,-.124,65)
       tower('summit-entry','SUMMIT entrance',11.182,16.478,-5.882,-1.571,.054,65)
       tower('summit-rise','SUMMIT elevators',4.783,2.292,-5.882,3.14159,.093,67)
     }
   }
   const vander=(id,title,x,z,a,b,f)=>groundStart('oneVanderbilt',id,'One Vanderbilt · '+title,'Grand Central',x+p.du,z+p.dv,p.Y,a,b,f,'streets')
   vander('vanderbilt-garden','Planter gardens',56.28,26.69,-.521,.108,67)
   vander('vanderbilt-plaza','Plaza',41.143,-28.42,2.891,.071,63)
 }
 if(sites.pershingPlaza){
   if(window.PershingCafe){
     const room=(id,title,x,z,yaw,tilt,f)=>groundStart('pershingPlaza',id,'Pershing Square (2025) · '+title,'Grand Central',x,z,sites.pershingPlaza.offset-.011,yaw,tilt,f)
     groundStart('pershingPlaza','pershing-marquee','Pershing Square (2025) · Marquee','Grand Central',-.025,-39.12,null,3.14,.053,64,'streets')
     room('pershing-cafe','Café',-1.982,-22.65,2.943,.017,67)
     room('pershing-bar','Bar',.912,-10.94,1.083,.065,64)
     room('pershing-patio','Terrace',-7.51,14.52,.106,.073,64)
   }
   groundStart('central','tiffany-clock','Grand Central · Tiffany clock','Grand Central',15.481,86.891,null,-.3455,.496,45.33,'streets')
   groundStart('central','pershing-west','Pershing Square · West Plaza','Grand Central',-11.62,143.657,null,.072,.171,64,'streets')
   groundStart('central','pershing-east','Pershing Square · East Plaza','Grand Central',10.519,146.837,null,-.124,.155,64,'streets')
 }
 if(sites.amnh)groundStart('amnh','gilder','Richard Gilder Center','Museum of Natural History',18.173,-126.32,null,3.135,.379,71,'streets')
 if(sites.amnh?.lifts?.length){
   const fossil=(id,title,x,z,a,b,f)=>groundStart('amnh',id,title,'Museum of Natural History',x,z,20.31,a,b,f)
   fossil('t-rex','Tyrannosaurus rex',13.47,50.06,1.108,.413,74)
   fossil('rex-skull','T. rex · Skull case',18.852,52.969,-1.39436,-.144,52)
   fossil('triceratops','Hall of Ornithischian Dinosaurs',-9.731,83.08,-1.571,.063,65)
   fossil('titanosaur','The Titanosaur',-66.83,22.83,0,.235,65)
   fossil('mammoth','Milstein Hall of Advanced Mammals',-66.892,29.46,-2.743,.193,68)
   fossil('vertebrates','Hall of Vertebrate Origins',-10.51,-2.78,-1.571,.117,66)
   if(sites.amnh)for(const [id,label,x,z,h,a,b,f] of [
     ['blue-whale','Milstein · Blue whale',-16.009,51.248,2.807,-0.8328,0.0524,54],
     ['milstein','Milstein · Upper gallery',-41.521,51.279,2.807,0.8746,0.0419,53],
     ['ocean-life','Hall of Ocean Life',-28.598,59.134,2.807,0.0574,0.0482,69],
     ['whale-floor','Milstein · Under the whale',-36.052,34.826,-2.976,2.2916,0.4718,73],
     ['andros-reef','Andros Coral Reef',-29.082,28.571,-2.976,0.053,0.0922,57],
     ['dolphins','Ocean Life · Dolphins',-40.927,42.321,-2.976,-1.627,.126,62],
     ['sperm-whale','The sperm whale and giant squid',-36.605,24.902,-2.976,-.484,.203,73],
     ['biodiversity','Hall of Biodiversity',-9.552,82.737,2.807,-1.577,0.0131,74],
     ['rainforest','The rain forest',-31.183,78.201,2.807,-1.5788,0.0232,73],
     ['spectrum','Spectrum of Life',-24.46,88.254,2.807,2.0466,0.1017,67],
     ['roosevelt-hall','Roosevelt Memorial Hall',25.651,78.937,2.807,-2.2328,0.0219,73],
     ['tiger','Biodiversity · Tiger',-41.021,82.939,2.807,-3.0242,-0.0238,66],
     ['ocean-lift','Ocean Life · Elevator',31.614,64.698,8.55,0,.183,65]
   ])groundStart('amnh',id,label,'Museum of Natural History',x,z,h,a,b,f)
   if(sites.amnh)for(const [id,label,x,z,a,b,f] of [
     ['barosaurus','Barosaurus',7.18,91.871,1.153,.296,73],
     ['allosaurus','Allosaurus',19.379,89.584,-.526,.411,63],
     ['jurassic-duel','Dinosaurs in the rotunda',15.279,89.511,.531,.316,55]
   ])groundStart('amnh',id,label,'Museum of Natural History',x,z,8.55,a,b,f)
   groundStart('amnh','fossil-lift','Elevator to the Fossil Halls','Museum of Natural History',34.99,64.35,8.55,-1.683,.076,66)
 }
 start('palace-foyer','Palace Theatre · Foyer','Times Square',-960.738,-4170.573,2.9478,.035,64,'inside',10.309)
 start('palace-orchestra','Palace Theatre · Orchestra aisle','Times Square',-940.285,-4172.031,2.19,.342,74,'inside',10.25)
 start('palace-dome','Palace Theatre · Dome','Times Square',-932.419,-4164.521,4.6496,.511,76,'inside',10.25)
 start('palace-circle','Palace Theatre · Dress circle','Times Square',-943.824,-4164.286,1.508,.062,72,'air',31.314)
 start('palace-upper','Palace Theatre · Upper circle','Times Square',-948.268,-4158.675,1.206,-.077,76,'air',37.517)
 if(sites.radioCityMusicHall?.lifts?.length){
   groundStart('radioCityMusicHall','radio-park','Radio Park · Rooftop garden','Radio City Music Hall',-8.094,-8.78,35.234,1.991,-.063,73,'streets')
   groundStart('radioCityMusicHall','radio-lift','Radio Park · Elevator','Radio City Music Hall',-21.02,-21.208,.118,3.141593,.092,72)
 }
 start('ladder8','FDNY Ladder 8 · North Moore Street','Tribeca',-204.68844,503.53408,2.58212,.335,55)
 start('ladder8-bay','FDNY Ladder 8 · Seagrave truck','Tribeca',-197.71716,514.23657,2.68612,.128,60)
 start('joes-pizza','Joe’s Pizza · Carmine Street','West Village',-521.7352,-703.665,-.8745,.107,64)
 start('joes-inside','Joe’s Pizza · Slice counter','West Village',-527.9282,-707.4199,-.6235,-.072,65,'inside')
 if(window.KoreaKaraoke){
   start('gagopasing','Gagopa · Song desk','Koreatown',-477.135,-2979.208,3.085,.076,69,'inside',8.019)
   start('gagoparoom','Gagopa · Room 01','Koreatown',-477.416,-2984.161,3.085,.023,71,'inside',7.827)
   start('foodgalleryupper','Food Gallery · Mezzanine','Koreatown',-420.222,-3033.732,-2.453,-.131,70,'inside',3.346)
   start('foodhall','Food Gallery · Stalls','Koreatown',-424.317,-3026.365,-.249,.176,72,'inside')
   start('koreaneon','Korea Way lights','Koreatown',-481.699,-3012.578,-3.012,.387,69)
   start('koryobooks','Koryo · Front window','Koreatown',-508.85,-3010.174,.439,.123,66)
 }
 if(sites.ellis?.lifts?.length){
   const island=k.world.marks.places.find(o=>o.name==='ellis')
   if(island){
     const entry=(id,title,x,z,h,a,b,f)=>start(id,title,'Ellis Island',x,z,a,b,f,'inside',island.Y+h-k.height(x,z))
     const plaza=(id,title,x,z,h,a,b,f)=>start(id,title,'Ellis Island',x,z,a,b,f,'streets',island.Y+h-k.height(x,z))
     plaza('ellis-gardens','Ellis Island · Gardens',-1351.27789,3985.7076,.051,.89003,.337,61)
     plaza('ellis-facade','Ellis Island · Main building',-1339.37593,3994.1286,.073,.49403,.258,61)
     plaza('wall-of-honor','American Immigrant Wall of Honor',-1254.32688,3906.80193,.086,1.71003,-.078,64)
     plaza('ellis-overlook','Ellis Island · Lower Manhattan',-1211.44174,3846.32118,.062,.46903,.087,43)
     plaza('fort-gibson','Ellis Island · Fort Gibson',-1260.75763,3909.85081,.086,.29303,.052,56)
     plaza('ellis-cafe','Ellis Island · Café',-1236.50851,3953.36808,.099,-.00597,.018,67)
     plaza('ellis-canopy','Ellis Island · Ferry canopy',-1322.4344,4000.03235,.077,.08703,.207,67)
     entry('ellis-registry','Ellis Island · Registry Room',-1297.35,3943.975,5.491,-1.403,.083,68)
     entry('ellis-gallery','Ellis Island · Balcony',-1289.43313,3942.68892,10.893,-1.37197,-.072,70)
     entry('ellis-baggage','Ellis Island · Baggage Room',-1315.66811,3955.87262,.087,.22503,.066,73)
     entry('ellis-stairs','Stairs of Separation',-1336.8121,3932.25242,5.491,-1.32197,-.239,69)
     groundStart('ellis','ellis-elevator','Ellis Island · Elevator','Ellis Island',27.917,-4.432,.087,-1.913,-.072,69)
   }
 }
 if(sites.tompkinsSquare){
   start('tompkins-gate','Tompkins Square · Gate','East Village',1070.256,-1213.612,1.487,-.356,53)
   start('tompkins-path','Tompkins Square · Park walk','East Village',1081.435,-1208.953,1.327,.075,70)
   start('tompkins-play','Tompkins Square · Playground','East Village',1090.952,-1253.257,-.543,-.12,54)
 }
 if(window.AtlasOpening){
   const foyer=(id,title,x,z,a,b,f,h)=>start(id,title,'Rockefeller Center',x,z,a,b,f,'inside',h)
   foyer('atlas-lobby','45 Rockefeller · East Lobby',-467.9459,-4493.9176,-1.54775,.344,75,.068)
   foyer('rockefeller-passage','International Building · Cross Passage',-510.1193,-4478.089,-.06275,.036,72,.068)
   foyer('atlas-mezzanine','45 Rockefeller · Mezzanine',-487.5106,-4495.8346,1.63025,.122,75,5.087)
   foyer('fifth-bricks','636 Fifth · LEGO Store',-452.039812,-4516.280049,-1.524747,.07,77,.068)
   foyer('atlas-concourse','45 Rockefeller · Lower Concourse',-490.621,-4492.522,-1.40275,-.036,77,-4.143)
 }
 if(sites.plaza&&window.AppleFifth){
   const cube=(id,title,x,z,a,b,f,h)=>groundStart('plaza',id,'Apple Fifth Avenue · '+title,'Fifth Avenue',x,z,h,a,b,f)
   cube('apple-cube','Glass cube',48.75,-15.64,1.55,-.159,69,.656)
   cube('apple-stairs','Spiral staircase',55.147,-15.033,.188,-.32,68,-.826)
   cube('apple-fifth','Store',54.269,-28.664,3.046,.087,65,-5.794)
   cube('apple-forum','Forum',51.83,-28.698,-.112,.046,66,-5.794)
   cube('apple-phones','Display tables',54.253,-7.835,1.772,-.431,63,-5.794)
 }
 if(sites.catbird){
   start('catbird','Catbird Playground · Bridge','Yorkville',960.6828,-7375.3973,1.49625,.001,47)
   start('catbird-towers','Catbird Playground · North towers','Yorkville',954.2902,-7403.9427,-.04375,.064,64)
   start('catbird-spray','Catbird Playground · Spray showers','Yorkville',952.5074,-7367.8899,-3.10275,-.149,58)
 }
 if(sites.unionPavilion){
   const pavilion=k.world.marks.places.find(o=>o.name==='unionPavilion')
   const dining=(id,title,x,z,a,b,f)=>start(id,'Bocce USQ · '+title+' (2018)','Union Square Park',x,z,a,b,f,'inside',pavilion.Y+1.302-k.height(x,z))
   start('union-pavilion','Union Square Pavilion · 2018','Union Square Park',-12.7537,-1825.7628,3.0845,.284,66)
   start('bocce','Union Square · Bocce court (2018)','Union Square Park',-16.1778,-1820.2476,-1.628,-.367,67)
   dining('bocce-dining','Dining room',-12.3743,-1815.7341,3.045,.097,65)
   dining('bocce-bar','Bar',-9.0569,-1813.5236,1.827,.036,65)
 }
 if(sites.kinderberg){
   const play=(id,title,x,z,a,b,f,h)=>start(id,title,'Central Park',x,z,a,b,f,'streets',h)
   play('chess-house','Chess & Checkers House',-861.44103,-5558.94906,-1.27883,.026,64,3.35964)
   play('chess-players','Chess on the Kinderberg',-869.55422,-5554.87783,-1.16914,-.283,59,3.07334)
   play('chess-board','Chess & Checkers House · Game table',-870.63312,-5556.40419,-2.04623,-.542,48,2.92342)
   play('kinderberg','Chess & Checkers House · Approach',-854.54136,-5579.8206,-2.88589,-.053,64,1.73914)
 }
 if(window.LincolnOpera){
   const met=(id,title,...args)=>groundStart('lincoln',id,title,'Metropolitan Opera House',...args)
   met('opera-lobby','Metropolitan Opera · Grand staircase',-64.09,0,1.57,-1.570796,.168,74)
   met('opera-lift','Metropolitan Opera · Elevator',-80.611,20.937,1.57,Math.PI,-.083,67)
   met('opera-ceiling','Metropolitan Opera · Lobmeyr chandeliers',-116.891,0,.196,1.570796,1.222,79)
   met('opera-promenade','Metropolitan Opera · Grand Tier promenade',-65.837,-10.282,9.596,-2.31005,.138,62)
   met('opera-doors','Entrance to the orchestra',-85.497,5.468,1.57,-1.570796,-.033,66)
   met('opera-curtain','Metropolitan Opera · Gold curtain',-104.87,-5.468,.824,-1.868664,.254,71)
   met('dress-circle','Metropolitan Opera · Dress Circle',-99.78,0,12.165,-Math.PI/2,-.111,68)
   met('family-circle','Metropolitan Opera · Family Circle',-103.051,0,19.897,-Math.PI/2,-.309,68)
   met('grand-tier','Metropolitan Opera · Grand Tier',-97.617,0,8.313,-1.570796,.036,65)
   met('opera-audience','Metropolitan Opera · Orchestra pit',-117.234,0,.196,1.570796,.352,72)
 }
 if(sites.marriottMarquis){
   const hotel=(id,label,x,z,a,b,f,h,kind='inside')=>start(id,label,'Marriott Marquis',x,z,a,b,f,kind,h)
   hotel('marquis-anita','Anita Gelato · Broadway',-1021.295,-4065.386,4.4504,.062,71,.046)
   hotel('marquis-court','Marriott Marquis · Motor court',-1057.905,-4084.882,3.1723,.096,71,.046,'streets')
   hotel('marquis','Marriott Marquis · West 45th Street',-1098.618,-4017.067,6.0524,.155,70,0,'streets')
   hotel('marquis-lift','Marriott Marquis · Elevators',-1079.543,-4058.542,1.508,.103,76,.046)
   hotel('marquis-theatre','Marquis Theatre · West 46th Street',-1106.819,-4097.712,3.0853,.168,70,0,'streets')
   hotel('broadway-lounge','Broadway Lounge',-1040.476,-4059.884,1.5023,.048,67,32.154)
   hotel('perch','Perch · North terrace',-1033.925,-4086.363,2.5503,-.047,71,32.154,'streets')
   hotel('marquis-atrium','Marriott Marquis · Sky lobby',-1046.069,-4067.229,4.5314,.153,70,57.13)
   hotel('the-view','The View · Revolving restaurant',-1076.152,-4064.727,2.505,-.055,69,157.81)
   hotel('the-view-piano','The View · Piano',-1074.336,-4057.697,.514,-.09,65,157.81)
   hotel('the-view-stairs','The View · Staircase',-1091.007,-4046.785,5.1154,-.423,72,163.272)
   hotel('the-view-bar','The View · Bar',-1080.506,-4046.724,3.2168,.013,70,163.272)
 }
 if(sites.wollmanDeck){
   start('wollman-overlook','Wollman · Overlook','Central Park',-815.079,-5484.341,2.429,.133,63,'streets',3.826)
   start('wollman-club','Wollman · Clubhouse','Central Park',-818.202,-5482.975,.787,.101,64,'inside',.051)
 }
 if(sites.martinique){
   const hotel=(id,title,x,z,a,b,f,kind='inside')=>start(id,title,'Herald Square',x,z,a,b,f,kind)
   hotel('martiniquelobby','Martinique · Lobby',-571.796,-3017.954,.636,-.078,71)
   hotel('martinique','Martinique New York · Broadway',-569.012,-2999.473,-.002,.436,64,'streets')
   hotel('martiniqueentry','Martinique · Entrance',-571.695,-3005.819,.494,.196,68,'streets')
   hotel('martiniquehall','Martinique · Hall',-569.077,-3016.214,.006,-.116,74)
   hotel('martiniquelounge','Martinique · Lounge',-572.09,-3025.43,1.489,.002,69)
   hotel('martiniquestair','Martinique · Marble staircase',-574.32,-3025.275,-1.857,.179,68)
   hotel('nomadtower','NoMad Tower',-555.981,-3001.19,2.605,.426,64,'streets')
 }
 start('apple-soho','Apple SoHo · Prince Street','SoHo',19.347,-314.444,-.005,.362,67)
 start('soho-stairs','Apple SoHo · Glass stairs','SoHo',19.448,-326.829,-.031,.162,71,'inside')
 start('soho-catwalk','Apple SoHo · Catwalk','SoHo',20.081,-328.703,-.076,-.242,68,'inside',5.434)
 start('soho-forum','Apple SoHo · The Forum','SoHo',19.492,-340.671,.023,.016,69,'inside',5.434)
 if(sites.fortySecond){
   start('anitas-way','Anita’s Way · 42nd Street passage','Theater District',-836.23199,-3779.7675,-.27219,.17,62)
   start('sondheim','Stephen Sondheim Theatre · 43rd Street','Theater District',-821.77636,-3882.27568,3.06139,.227,70)
 }
 start('bryant-allee','Bryant Park · North allée','Midtown',-633.598,-3779.796,1.498606,.016,34)
 start('bryant-north','Bryant Park · 42nd Street walk','Midtown',-624.663,-3781.119,1.50879,.019,32)
 start('bryant-south','Bryant Park · 40th Street walk','Midtown',-543.06,-3662.423,-1.63399,.05,34)
 start('judd','101 Spring Street · Mercer Street','SoHo',77.989,-154.052,.462,.394,69)
 start('judd-gallery','101 Spring Street · Furniture gallery','SoHo',87.216,-172.646,-2.91,-.053,64,'inside')
 start('fanelli','Fanelli Café · Prince and Mercer','SoHo',69.648,-313.742,-2.6406,.285,64)
 start('fanelli-bar','Fanelli Café · Bar','SoHo',65.171,-297.507,-.7496,-.084,66,'inside')
 start('da-gennaro','Da Gennaro · Hester Street corner','Little Italy',509.907,258.9059,-.6848,.161,69)
 start('cannoli','Caffè Palermo','Little Italy',498.6087,138.7123,1.6407,.037,66,'inside')
 start('umbertos','Umberto’s Clam House','Little Italy',514.4546,220.587,1.0989,-.042,71,'inside')
 start('bella-ferrara','Bella Ferrara','Little Italy',531.9615,349.516,1.5934,-.141,69,'inside')
 start('il-cortile','Il Cortile · Garden room','Little Italy',494.0841,294.3979,-2.4182,.149,69,'inside')
 start('cortile-piano','Il Cortile · Piano lounge','Little Italy',500.051,293.726,-2.7182,-.089,64,'inside')
 start('wo-hop-17','Wo Hop · 17 Mott Street','Chinatown',686.658,666.014,-1.794,.142,63)
 start('wo-hop-stairs','Wo Hop · Downstairs entrance','Chinatown',678.496,663.824,-2.220,-.709,64)
 start('wo-hop-upstairs','Wo Hop · Upstairs dining room','Chinatown',678.897,670.419,-1.262,-.036,74,'inside')
 start('wo-hop-basement','Wo Hop · Basement dining room','Chinatown',674.7112,669.9661,-2.2168,-.131,68,'inside',-2.53)
 start('mott-temple','Eastern States Buddhist Temple','Chinatown',618.088,468.022,1.442,.077,63,'inside')
 start('mott-altar','Eastern States Buddhist Temple · Altar','Chinatown',629.623,465.914,1.243,-.05,67,'inside')
 start('big-wong-inside','Big Wong · Dining room','Chinatown',602.59,462.68,-1.957,-.059,68,'inside')
 start('mei-lai-wah','Mei Lai Wah · 41 Mott','Chinatown',631.27,588.99,-1.802,.177,66)
 start('mei-lai-wah-inside','Mei Lai Wah · Bakery','Chinatown',622.542,590.017,-1.257,-.032,69,'inside')
 if(window.PlazaLobby){
   const lobby=(id,title,X,Z,a,b,f,h,kind)=>groundStart('plaza',id,title,'The Plaza',...PlazaLobby.toSite(X,Z),h,a-.0152,b,f,kind)
   lobby('plaza-hotel','The Plaza · Fifth Avenue',49.06,-.49,-1.572,.196,69,.014,'streets')
   lobby('plaza-lobby','The Plaza · Main lobby',39.44,-.19,-1.591,.147,71,.945)
   if(window.PlazaPalmCourt){
     lobby('plaza-palm','The Palm Court · Skylight',23.535,0,-1.571,.045,55,.945)
     lobby('palm-tea','The Palm Court · Afternoon tea',13.637,-3.417,-.758,.016,73,.945)
   }
   if(window.PlazaTerrace)lobby('plaza-terrace','The Plaza · The Terrace Room',2.18,0,-1.571,.132,73,1.44)
   if(window.PlazaTerrace)lobby('plaza-west','The Terrace Room · West landing',-18.451,-.403,1.533,.07,66,2.24)
   lobby('plaza-59th','The Plaza · Central Park South',-.395,-28.697,3.142,.151,69,.945)
 }
 start('tings','Ting’s Gift Shop · Doyers Street','Chinatown',702.339,580.6,1.936,.224,65)
 start('tings-inside','Ting’s Gift Shop · Inside','Chinatown',710.937,583.862,1.663,-.12,66,'inside')
 start('12-pell','12 Pell · Barbershop','Chinatown',729.043,573.91,-.184,.152,58)
 start('12-pell-inside','12 Pell · Barber chairs','Chinatown',728.005,566.226,-.16,-.025,69,'inside')
 start('nom-wah','Nom Wah · Doyers Street','Chinatown',720.474,619.492,-1.643,.163,67)
 start('nom-wah-inside','Nom Wah · Tea parlor','Chinatown',714.391,620.476,-1.890,0,73,'inside')
 start('dairy-shop','The Dairy · Visitor room','Central Park',-808.102,-5610.556,-1.663,.137,66,'inside')
 start('wollman-rock','Wollman · Skyline','Central Park',-765.465,-5538.773,-2.779,.227,64)
 start('dairy-loggia','The Dairy · Loggia','Central Park',-821.641,-5599.938,1.483,.153,66)
 if(sites.littleisland){
   const dock=(id,title,x,z,yaw,pitch,fov)=>groundStart('littleisland',id,title,'Little Island',x,z,sites.littleisland.walk(x,z,5),yaw,pitch,fov,'streets')
   const play=(id,title,x,z,yaw,pitch,fov)=>groundStart('littleisland',id,title,'Little Island',x,z,sites.littleisland.walk(x,z,13),yaw,pitch,fov,'streets')
   dock('play-ground','Little Island · The Play Ground',13.997,-13.676,.447,-.024,52)
   dock('little-treats','Little Island · Little Treats',28.117,-33.974,-.279,.006,57)
   play('island-stairs','Little Island · Upper steps',35.653,25.35,-2.018,-.177,59)
   play('northwest-overlook','Little Island · Northwest Overlook',-44.112,-45.24,1.963,-.331,59)
   play('dance-chimes','Little Island · Dance Chimes',17.151,12.986,0,-.494,58)
   play('north-instrument','The Instrument · North Bridge',9.102,-74.173,-1.571,-.139,59)
   play('rotating-discs','Little Island · Rotating Discs',43.482,1.097,1.521,-.086,53)
   play('southeast-overlook','Little Island · Southeast Overlook',45.935,17,1.571,-.083,58)
   dock('the-amph','Little Island · The Amph',-22.245,-17.841,-1.571,-.237,60)
   dock('amph-stage','Little Island · Thrust stage',-44.013,-18.153,1.561,.148,68)
   dock('the-glade','Little Island · The Glade',15.461,32.427,2.858,.043,58)
 }
 if(window.Miyake||window.IsseyOpening){
   start('issey-miyake','Issey Miyake · 2025','Tribeca',-356.55103,596.17187,-2.01896,.159,61)
   start('issey-gallery','Issey Miyake · 2025 gallery','Tribeca',-363.93941,599.72419,-2.61996,.171,66,'inside')
   start('issey-stair','Issey Miyake · Titanium stair','Tribeca',-369.51807,608.47136,-2.01896,-.387,66,'inside')
 }
 start('aztech','Aztech Mountain · 42 Hudson','Tribeca',-219.6376,853.7386,1.1413,.04,65)
 start('aztech-entry','Aztech Mountain · Threshold','Tribeca',-216.4015,852.2573,1.1413,-.041,67)
 start('apotheke','Apothéke · Bar','Chinatown',720.583,625.168,-3.102,-.041,69,'inside')
 start('chemist','Apothéke · The Chemist','Chinatown',724.312,621.19,-2.413,.285,64)
 start('apotheke-lounge','Apothéke · Lounge','Chinatown',719.917,633.264,.126,.023,65,'inside')
 start('dairy-front','The Dairy · Gables','Central Park',-796.755,-5593.776,-.912,.291,58)
 if(sites.moma?.lifts?.length){
   const gallery=(id,label,x,z,h,a,b,f)=>start(id,label,'Museum of Modern Art',x,z,a,b,f,'inside',h)
   gallery('starry-night','MoMA · The Starry Night',-626.88946,-4751.2348,22.751,.04427,-.003,58)
   gallery('moma-lilies','MoMA · Monet triptych',-661.10603,-4742.44252,23.13076,-.11173,-.011,60)
   gallery('marron-atrium','MoMA · Marron Atrium',-632.30486,-4716.47503,6.248,.34727,.614,83)
   gallery('blade-stair','MoMA · Blade Stair',-665.34758,-4704.33841,12.69528,3.06627,.197,77)
   gallery('moma-store','MoMA · Museum Store',-659.39592,-4700.79045,.39549,1.84027,-.14,79)
   gallery('terrace-cafe','MoMA · Terrace Café',-653.51089,-4696.87595,28.217,2.31927,.151,74)
   gallery('moma-lobby','MoMA · Lobby',-626.47633,-4701.2842,.208,-.29873,.07,73)
 }
 if(window.GuggenheimWing){
   start('guggenheim-doors','Guggenheim · Main doors','Guggenheim Museum',-614.765,-7580.215,1.50805,.06,66)
   start('guggenheim-name','Guggenheim · The curved façade','Guggenheim Museum',-619.97876,-7578.03419,1.91764,.387,68)
   start('guggenheim-store','Guggenheim · Store','Guggenheim Museum',-601.06315,-7586.34985,.17551,-.034,66,'inside',.522)
   start('thannhauser','The Monitor · Imagined exhibition','Guggenheim Museum',-599.56622,-7597.29024,-.06275,-.046,69,'inside',4.328)
   start('guggenheim-tower','Guggenheim · Tower gallery','Guggenheim Museum',-584.70505,-7592.58686,1.15997,-.034,66,'inside',4.328)
   start('water-lilies','Monet and Van Gogh · Imagined exhibition','Guggenheim Museum',-582.48812,-7609.13143,1.80154,-.024,47,'inside',4.328)
 }
 if(sites.carnegieHall){
   const hall=(id,title,x,z,a,b,f,h,kind)=>groundStart('carnegieHall',id,title,'Carnegie Hall',x,z,h,a,b,f,kind)
   hall('carnegie-hall','Carnegie Hall · Parquet',4.67,-12.66,3.319,.145,65,1.974)
   hall('carnegie-entrance','Carnegie Hall · West 57th Street',-9.71,-44.76,2.573,.34,68,.31,'streets')
   hall('carnegie-lobby','Carnegie Hall · Lobby',4.31,-27.604,1.544,.124,67,.432)
   hall('carnegie-box','Carnegie Hall · A box seat',0,-18.813,3.14159,-.056,57,6.06)
   hall('carnegie-quartet','Carnegie Hall · String quartet',4.671,3.284,-2.752,.164,58,.947)
   hall('carnegie-stage','Carnegie Hall · From the stage',.13,18.831,0,.286,83,1.819)
 }
 if(sites.radioCityMusicHall){
   const radio=(id,title,...pose)=>groundStart('radioCityMusicHall',id,title,'Radio City Music Hall',...pose)
   radio('radio-city','Radio City · Sixth Avenue',-77,53.002,0,.654,.313,70,'streets')
   radio('grand-foyer','Radio City · Grand Foyer',-22.84,13.553,.118,0,.363,73)
   radio('radio-stage','Radio City · Great Stage',5.54,6.093,-1.8064,1.403,.195,78)
   radio('radio-mezzanine','Radio City · Mezzanine',.142,-9.902,3.896,1.881,.157,72)
   radio('box-office','Radio City · Box office',-49.951,25.77,.118,1.571,.084,76)
 }
 start('westbeth-court','Westbeth · Courtyard','West Village',-1387.9755,-967.9744,4.1472,.238,75)
 start('westbeth-high','Westbeth · Balconies','West Village',-1390.3065,-966.3956,4.1502,.653,66)
 start('pier-lookout','East River · The Look-Out','East River Waterfront',773.385,1995.271,-.23512,-.063,73)
 start('river-chess','Maiden Lane · Waterfront chess','East River Waterfront',795.713,1913.931,.15388,-.071,69)
 start('wall-dogs','Wall Street Dog Run','East River Waterfront',791.351,1896.337,-2.24212,-.144,71)
 start('brooklyn-esplanade','Brooklyn Bridge · The esplanade','East River Waterfront',958.834,1454.416,.36088,.126,68)
 start('under-brooklyn','Under the Brooklyn Bridge','East River Waterfront',998.819,1335.674,.34888,.13,65)
 if(sites.manhattanBridge)start('manhattan-tower','Manhattan Bridge · Suspension tower','East River',1660.55129,934.25043,5.3075316,.1329609,31,'air',50.6)
 if(window.ManhattanBridge?.promenade){
   const s=k.world.marks.places.find(o=>o.name==='manhattanBridge')
   if(s)for(const [id,label,x,z,y,a,b,f] of [
      ['manhattan-promenade','Toward Manhattan',16.85,14,42.79854,-3.107,.051,74],
      ['manhattan-colonnade','Arch and colonnade',0,924,null,-.099,.196,70],
      ['manhattan-vault','Under the arch',-4.39,893,null,0,.48,73],
      ['manhattan-walk','Start of the footpath',34.677,896,16.7383,-.312,-.063,73]
   ]){
     const [X,Z]=s.toWorld(x,z)
     start(id,'Manhattan Bridge · '+label,'Manhattan Bridge',X,Z,a-s.b.ry,b,f,'streets',y==null?0:y-k.height(X,Z))
   }
 }
 start('manhattan-shore','Manhattan Bridge · The esplanade','East River Waterfront',1281.937,956.708,.77488,.037,71)
 start('herald-clock','Herald Square · Bennett clock','Herald Square',-679.344415,-3213.960106,-.230037,.351,63)
 start('owl-gates','Herald Square · Owl gates','Herald Square',-671.924184,-3182.274352,-.230037,.114,56)
 start('wafels','Wafels & Dinges','Herald Square',-675.950196,-3233.625631,3.065253,.053,59)
 start('olmsted','Olmsted Flower Bed','Central Park',-783.99,-5744.628,2.714,.015,54)
 start('wavertree','Wavertree · Main deck','South Street Seaport',914.109,1704.637,1.58988,-.091,67,'streets',5.878-k.height(914.109,1704.637))
 start('wavertree-bow','Wavertree · Forward deck','South Street Seaport',907.598,1694.787,2.01707,-.091,66,'streets',5.932-k.height(907.598,1694.787))
 start('ambrose','Lightship Ambrose','South Street Seaport',943.255,1667.962,2.19888,.081,64,'streets',4.524-k.height(943.255,1667.962))
 start('pier-16','Pier 16 · Gangway','South Street Seaport',911.226,1686.803,-1.80812,.322,67)
 if(sites.gansevoortPeninsula){
   const key='gansevoortPeninsula',go=(id,title,x,z,a,b,f,h)=>groundStart(key,id,title,'Gansevoort Peninsula',x,z,h,a,b,f,'streets')
   go('gansevoort-beach','Gansevoort Beach',-39.287,65.648,2.033,.066,67,2.226)
   go('days-end','Day’s End',6.933,61.142,-1.91,-.017,63,2.362)
   go('thirteenth-avenue','Thirteenth Avenue',-60.671,2.114,.031,.047,68,3.969)
   go('pine-grove','Gansevoort · Pine grove',22.104,43.116,.015,-.008,58,3.22913)
   go('peninsula-pavilion','Gansevoort · Pavilion',57.984,-10.757,-1.584,.067,68,3.969)
   go('marine-one','Gansevoort · Marine Company 1',-61.422,-49.319,-1.153,.051,59,3.969)
   go('peninsula-exhibit','Gansevoort · The shoreline',51.179,-10.181,.06,.013,67,3.969)
   go('peninsula-field','Gansevoort soccer field',-10.345,-13.961,1.5708,-.32,65,3.969)
 }
 start('tsx','TSX Broadway · Duffy Square','Times Square',-1018,-4162,1.659,.297,47)
 start('tsx-stage','TSX Broadway · Over the plaza','Times Square',-1004,-4158,1.638,.427,49)
 start('palace-47th','Palace Theatre · West 47th Street','Times Square',-921,-4191,3.9,.143,66)
 start('palace-marquee','Palace Theatre · Marquee','Times Square',-943.872,-4182.465,3.0788,.09,64)
 start('mezzrow-stage','Mezzrow · Onstage','West Village',-758.4004,-1094.3612,-.7838,-.105,61,'inside')
 start('mezzrow-room','Mezzrow · Listening room','West Village',-756.0294,-1091.9902,-.7538,-.093,66,'inside')
 if(sites.seaport?.lifts?.length){
   const place=(id,title,x,z,floory,a,b,f)=>start(id,title,'Pier 17',x,z,a,b,f,'streets',floory-k.height(x,z))
   place('pier17-entry','Pier 17 · The River Deck',998.158,1644.616,.052,.30088,.086,68)
   groundStart('seaport','pier17-lift','Pier 17 · Rooftop elevator','Pier 17',-29.53,3.751,.052,1.571,.054,66,'streets')
   place('pier17-roof','The Rooftop at Pier 17',1001.767,1633.018,21.303,.80488,.061,67)
   place('pier17-stage','Pier 17 · Stage',1022.882,1609.576,21.303,.67188,.263,71)
   place('pier17-patio','Pier 17 · The Patio',1011.572,1637.547,24.417,.48888,.069,64)
   groundStart('seaport','pier17-front','Pier 17 · Front row','Pier 17',8.474,20.76,21.303,1.551,.183,55,'streets')
   groundStart('seaport','pier17-crowd','Pier 17 · In the crowd','Pier 17',-8.55,20.76,21.303,1.569,.117,65,'streets')
 }
 start('barrow','Barrow Street Ale House · Portholes','West Village',-686.3331,-883.1317,2.8603,.211,72)
 start('barrow-bar','Barrow Street Ale House · Bar','West Village',-682.4977,-877.3165,1.7693,-.044,72,'inside')
 start('660-fifth','660 Fifth Avenue · North lobby','Fifth Avenue',-442,-4699,-2.291,.272,55)
 start(sites.stRegis?'regis-marquee':'st-regis','St. Regis · Marquee','Fifth Avenue',-419.51,-4858.54,3.13,.271,52)
 start('fifth35','Fifth Avenue · East 35th shops','Midtown',-345.24,-3280.91,.408,.213,64)
 start('fifth-bus','Fifth Avenue · Southbound stop','Midtown',-395.2,-3748.74,1.9997,.096,57)
 start('fifth-boarding','Fifth Avenue · Boarding','Fifth Avenue',-449.56,-4630.33,1.7284,.096,50)
 start('tribeca-wine','Tribeca Wine Merchants','Tribeca',-217.4,861.14,1.142,.152,62)
 start('duplex','The Duplex · Christopher Street','West Village',-740.6188,-981.8583,-.7618,.101,71)
 start('duplex-piano','The Duplex · Piano bar','West Village',-744.4488,-987.7268,-.8558,-.071,73,'inside')
 start('mall-beethoven','Beethoven · Concert Ground','Central Park',-913.773,-6037.581,1.153,.198,54)
 start('eagles','Eagles and Prey','Central Park',-928.089,-5973.032,-.456,.159,44)
 start('park-taxis','Central Park South · Taxi stand','Central Park South',-997.3702,-5142.7539,-1.24669,.034,62)
 start('brass-grate','Street trees · Brass grating','Midtown',-525.96,-4522.9,-.295,-.766,39)
 start('west-78-iron','Street trees · West 78th Street','Upper West Side',-2226,-6418.54,-1.59,-.748,47)
 if(sites.carnegieHill){
   start('warburg-doors','Jewish Museum · East 92nd Street','Museum Mile',-620.05707,-7853.67101,.5165,.2239,69)
   start('warburg-corner','Jewish Museum · Fifth Avenue','Museum Mile',-642.70961,-7846.55377,.6686,.2437,69)
 }
 if(sites.amnh){
   start('amnh-steps','Natural History · Memorial steps','Central Park West',-1442.1304,-6741.5098,-1.56454,.463,69)
   start('amnh-doors','Natural History · Bronze doors','Central Park West',-1460.7308,-6744.7598,-1.82554,.307,69)
 }
 if(sites.saintThomas){
   start('thomas-doors','Saint Thomas · Portal','Fifth Avenue',-459.61968,-4723.74198,-1.63354,.486,74)
   start('thomas-approach','Saint Thomas · Rose and flags','Fifth Avenue',-452.93025,-4719.97402,-1.3372,.561,72)
   start('saint-thomas','Saint Thomas · West 53rd Street','Fifth Avenue',-440.2359,-4692.3156,-.9195,.536,76)
   start('thomas-nave','Saint Thomas · Nave','Saint Thomas',-478.5464,-4722.5528,-1.6335,.19,67,'inside',1.3953)
   start('thomas-rose','Saint Thomas · Rose window','Saint Thomas',-509.4424,-4720.6117,1.508,.318,64,'inside',1.0798)
   start('thomas-chantry','Saint Thomas · Chantry chapel','Saint Thomas',-481.7487,-4708.1998,-1.6335,.23,69,'inside',1.2132)
 }
 if(sites.pier11){
   const quay=(id,title,x,z,a,b,f)=>start(id,title,'East River Waterfront',x,z,a,b,f,'streets',1.381-k.height(x,z))
   quay('pier-11','Pier 11 · Wall Street',764.541,2024.879,1.983065,.081,65)
   quay('slip-d','Pier 11 · Slip D',819.031,2045.027,-1.75912,.044,71)
   quay('island-pond','Pier 11 · Island Pond',900.304,2059.689,2.37188,-.187,71)
   start('pier-11-air','Wall Street ferries','East River Waterfront',829.681,2089.796,-.37912,-.295,66,'air',19.842)
 }
 for(const s of window.CityEastLandings?.stops||[])if(s.id!=='pier-11')
   start(s.id,s.title+' · Ferry','East River Waterfront',s.x,s.z,s.yaw,s.pitch,s.fov,'streets',s.y-k.height(s.x,s.z))
 start('christopher-park','Christopher Park','West Village',-740.7966,-957.4388,.6107,.094,67)
 start('gay-liberation','Gay Liberation','Christopher Park',-727.8791,-972.0807,-.0283,-.123,57)
 if(sites.duanePark)start('duane-east','Duane Park · Toward Hudson','Tribeca',-251.0619,877.7577,1.291,-.019,58)
 if(sites.pier15){
   const pier=(id,title,x,z,h,a,b,f)=>start(id,title,'East River Waterfront',x,z,a,b,f,'streets',h-k.height(x,z))
   pier('pier-15','Pier 15 · Toward Manhattan',972.958,1778.476,6.704,-1.35912,-.118,68)
   pier('pier-15-terrace','Pier 15 · Terrace',918.624,1762.304,6.704,1.82988,-.172,68)
   pier('pier-15-walk','Pier 15 · Covered walk',935.447,1767.319,1.496,2.27088,.085,67)
 }
 if(sites.chrysler?.walk){
   const art=(id,title,x,z,a,b,f)=>groundStart('chrysler',id,title,'Chrysler Building',x,z,null,a,b,f)
   art('chrysler-info','Chrysler · Information desk',-10.14,0,1.571,.166,60)
   art('chrysler-gallery','Chrysler · Elevator gallery',-4.156,-3.89,1.571,.023,55)
   art('chrysler-doors','Chrysler · Inlaid veneer',-.22,-2.681,.259,-.021,54)
   art('chrysler-stairs','Chrysler · Mezzanine steps',-10.95,17.31,-1.49,.271,64)
   art('chrysler-43rd','Chrysler · 43rd Street lobby',-8.88,-20.95,0,.16,62)
 }
 start('sir-walter','Sir Walter Scott · Literary Walk','Central Park',-782.514,-5762.633,1.341,.398,46)
 start('pioneers','Women’s Rights Pioneers Monument','Central Park',-808.347,-5822.369,-1.853,.22,44)
 start('edition-entry','Times Square EDITION · Entrance','Times Square',-951.227,-4187.654,6.22,.115,69)
 start('edition-lobby','Times Square EDITION · Elevators','Times Square',-951.915,-4198.583,6.22,.067,63,'inside')
 start('edition-approach','Twenty Times Square · From Duffy','Times Square',-1017,-4138,.645,.328,65)
 start('edition-air','Over West 47th Street','Times Square',-1030,-4142,.687,-.26,60,'air',112)
 start('times-corner','Two Times Square · North view','Times Square',-1017,-4114,.012,.337,63)
 start('steps-counter','Duffy Square · Broadway tickets','Times Square',-1022,-4175,.056,.267,64)
 start('stonewall-center','Stonewall National Monument Visitor Center','West Village',-719.2491,-1014.3206,-.9924,-.088,69,'inside')
 start('stonewall-jukebox','The jukebox at 51 Christopher','West Village',-725.5845,-1018.2383,-2.0204,-.202,69,'inside')
 if(window.MetAncients){
   const site=k.world.marks.places.find(o=>o.name==='met')
   const egypt=(id,label,u,v,a,b,f,h)=>groundStart('met',id,label,'The Met',u,v,h,a+site.b.ry,b,f)
   if(site){
     groundStart('met','koch-plaza','The Met · Koch Plaza','Fifth Avenue',64.776,109.789,.044,-2.6993+site.b.ry,.082,54,'streets')
     groundStart('met','met-fountain','The Met · Fountains','Fifth Avenue',25.411,109.266,.044,-.745+site.b.ry,.034,56,'streets')
     egypt('dendur','The Temple of Dendur',116.929,44.636,-1.3461,.022,51,3.656)
     egypt('temple','Dendur · Sanctuary',129.57,11.36,-1.63354,.092,62,3.90)
     egypt('perneb','The Mastaba Tomb of Perneb',31.359,68.794,-.06275,.124,62,3.656)
     egypt('dendur-court','Dendur · Court and pool',129.558,51.431,-1.63328,.082,58,3.656)
   }
 }
 if(sites.whitney?.lifts?.length){
   groundStart('whitney','bluhm','Whitney · Bluhm galleries','Whitney Museum',-48.416,-16.038,15.151,2.224,.011,71)
   groundStart('whitney','education-center','Whitney · Education Center','Whitney Museum',-35.772,-14.361,7.411,1.164,-.036,67)
   groundStart('whitney','kaufman','Whitney · Kaufman Gallery','Whitney Museum',5.487,-27.499,15.151,-1.327,.074,70)
   groundStart('whitney','studio-bar','Whitney · Studio Bar','Whitney Museum',-19.588,-21.413,39.057,3.1416,.01,69)
   groundStart('whitney','hess-theater','Whitney · Hess Theater','Whitney Museum',-74.113,-10.342,8.015,1.571,.041,71)
   groundStart('whitney','whitney-terrace','Whitney · Sixth-floor terrace','Whitney Museum',-9.562,-13.564,24.573,1.571,.028,71,'streets')
   groundStart('whitney','whitney-stairs','Whitney · Outdoor stair','Whitney Museum',-3.019,-22.977,24.573,1.571,.285,66,'streets')
   groundStart('whitney','whitney-lift','Whitney · Elevators','Whitney Museum',-48.416,-16.038,.002,0,.063,68)
 }
 start('empire-lights','Empire State · Lighting study','Midtown South',-481.89197,-3143.335871,1.483526,.286,78,'inside',.104)
 start('empire-archive','Empire State · Construction gallery','Midtown South',-470.152147,-3144.390266,4.689119,.189,71,'inside',4.256)
 start('empire-plans','Empire State · Plans','Midtown South',-484.706362,-3147.887029,-.06327,-.105,67,'inside',.104)
 start('empire-hine','Empire State · Lewis Hine','Midtown South',-485.527836,-3138.379064,3.078322,-.131,63,'inside',.104)
 const optic=sites.empire?.scopes?.[1]
 if(optic)groundStart('empire','empire-viewer','Empire State · Chrysler viewfinder','Midtown South',optic.x,optic.z,optic.y,optic.yaw,-.142,66,'streets')
 if(sites.fifth51?.walk){
   start('plant-house','Cartier · Fifth Avenue corner','Fifth Avenue',-435.5326,-4618.4933,2.1703,.436,74)
   start('cartier-mansion','Cartier Mansion · Fine jewelry','Fifth Avenue',-419.8337,-4601.1105,1.5083,.116,72,'inside',.2079)
   start('cartier-salon','Cartier Mansion · Upper salon','Fifth Avenue',-412.8622,-4603.6496,-2.1987,-.027,68,'inside',6.5208)
 }
 if(window.SeaportDrive){
   start('fdr-drive','FDR Drive · South Street','South Street Seaport',879.34,1599.14,.366882,-.17,70,'air',12.229)
   start('fdr-bridge','FDR Drive · Brooklyn Bridge','South Street Seaport',954.09,1387.85,.313882,-.16,68,'air',13.149)
   start('seaport-air','Over the Seaport','South Street Seaport',956.15,1489.85,-2.618118,-.219,63,'air',30.156)
   start('east-greenway','East River Greenway','South Street Seaport',866.64,1624.31,.296882,.052,71)
 }
 if(window.CityMacys){
   start('macys-hall','Macy’s · Main aisle','Herald Square',-771.47453,-3198.68999,-1.618747,.126,75,'inside')
   start('macys-shoes','Macy’s · Shoe salon','Herald Square',-800.12144,-3196.78492,-1.62375,.063,72,'inside',7.437)
 }
 start('mall-pergola','The Mall · Wisteria Pergola','Central Park',-818.356,-6050.042,-.278,.002,64)
 if(window.Gottesman)for(const [id,label,x,z,a,b,f] of [
   ['treasures-door','Treasures · Entrance',0,19.821,0,.084,54],
   ['gottesman','Gottesman Hall · Treasures',0,7.969,0,.123,59],
   ['gutenberg','Gutenberg Bible',0,.819,0,-.436,48],
   ['lenox-globe','The Lenox Globe',.047,-4.251,-.051,-.323,21],
   ['castello','Castello Plan · New Amsterdam',0,-8.762,0,-.455,53],
   ['parakeets','Audubon · Carolina Parakeets',8.558,-3.868,1.5708,.208,82]
 ])groundStart('library',id,label,'New York Public Library',x,z,4.61,a,b,f)
 groundStart('library','library-lions','Library · Patience and Fortitude','Fifth Avenue',0,94.72,null,0,.214,53,'streets')
 groundStart('library','patience','Library · Patience','Fifth Avenue',-12.334,71.832,null,-.578,.417,54,'streets')
 if(window.WallExchange?.floorReady){
   groundStart('nyse','trading-floor','NYSE · Simulated trading floor','Financial District',2.57,10.216,10.416,0,.213,72)
   groundStart('nyse','post-two','NYSE · Trading post two','Financial District',1.278,1.823,10.416,-.935,.048,65)
   groundStart('nyse','trading-stair','NYSE · Grand stair','Financial District',-.415,26.201,null,0,.197,68,'streets')
 }
 start('madison-blooms','Madison Square · Blue hydrangeas','Flatiron',-202.65,-2389.4,.793,-.368,31)
 start('concert-ground','The Mall · Concert Ground','Central Park',-870.375,-6051.696,1.29,.225,58)
 start('bandshell','Naumburg Bandshell','Central Park',-860.354,-6054.587,1.29,.214,46)
 start('bandshell-stage','Naumburg Bandshell · Stage door','Central Park',-835.277,-6061.821,1.289,-.125,62,'streets',1.686)
 start('bandshell-stairs','Naumburg Bandshell · North steps','Central Park',-846.038,-6068.023,1.174,.13,62)
 start('magnolia-bleecker','Magnolia Bakery · 401 Bleecker','West Village',-1063.0927,-1071.5324,1.5559,.181,66)
 start('magnolia-inside','Magnolia Bakery · Cupcakes','West Village',-1050.4761,-1073.6308,1.1159,-.121,63,'inside')
 start('white-horse-inside','White Horse Tavern · Taproom','West Village',-1124.9602,-1005.4148,-3.1511,-.062,63,'inside')
 start('theaters-air','Over West 42nd Street','Theater District',-1251,-3762,1.516,-.401,66,'air',56)
 if(sites.conservatoryGarden){
   start('untermyer','Untermyer Fountain · Three Dancing Maidens','Central Park',-763.6302,-8943.2517,-.9838,-.054,38)
   start('burnett','Burnett Fountain · South garden','Central Park',-763.4079,-8818.8308,3.024,-.043,34)
   start('vanderbilt-gate','Vanderbilt Gate','Central Park',-714.8905,-8882.9092,-1.645,.193,63)
   start('wisteria','Conservatory Garden · Wisteria pergola','Central Park',-834.8709,-8875.6415,1.507,-.123,56)
   start('conservatory-garden','Conservatory Garden · Italian lawn','Central Park',-735.7863,-8881.8669,-1.632,.041,42)
   start('crabapple','Conservatory Garden · Crabapple allée','Central Park',-739.9928,-8862.0642,-1.634,.01,61)
 }
 if(sites.isleMeer?.exonerated)start('gate-of-the-exonerated','Gate of the Exonerated','Harlem Meer',-899.02617,-9299.31732,3.13924,-.071,54)
 if(sites.davisCenter){
   const site=k.world.marks.places.find(o=>o.name==='davisCenter')
   for(const [slug,name,x,z,h,a,b,f] of [
     ['davis-center','Davis Center · Oval',12.76,-46.077,9.727,3.50,.016,59],
     ['meer-boardwalk','Davis Center · Marsh boardwalk',-35.03,-71.073,6.1645,1.4795,-.056,62],
     ['davis-roof','Davis Center · Green roof',22.92,-29.1,14.111,-2.955,-.23,55]
   ]){
     const [X,Z]=site.toWorld(x,z)
     start(slug,name,'Harlem Meer',X,Z,a-site.b.ry,b,f,'streets',site.Y+h-1.655-k.height(X,Z))
   }
 }
 if(sites.villageWest19)start('vanguard-stage','Village Vanguard · Piano trio','West Village',-827.1794,-1236.6172,-.4345,.062,64,'inside',-3.109)
 start('little-owl-inside','Little Owl · Corner table','West Village',-864.3903,-733.8571,3.7795,-.093,70,'inside')
 start('macys-clock','Macy’s · Broadway clock','Herald Square',-690.97446,-3211.59718,-1.97774657,.492,81)
 if(sites.highline){
   const site=k.world.marks.places.find(o=>o.name==='highline')
   const [x,z]=site.toWorld(194.65,555.43)
   start('the-porch','The High Line · Café terrace','Chelsea Market',x,z,-.459-site.b.ry,-.03,67,'streets',site.Y+8.366-k.height(x,z))
 }
 if(sites.chelseaMarket?.walk){
   const site=k.world.marks.places.find(o=>o.name==='chelseaMarket')
   for(const [slug,name,x,z,a,b,f] of [
     ['chelsea-west','Chelsea Market · Tenth Avenue',-222.62,-169.08,.892,.241,67],
     ['water-well','Chelsea Market · Waterfall',-69.26,-214.431,-3.203,.097,68],
     ['tacos','Chelsea Market · Los Tacos No. 1',-48.65,-211.54,-2.869,.083,68]
   ]){
     const [X,Z]=site.toWorld(x,z)
     const outside=slug==='chelsea-west'
     start(slug,name,'Chelsea Market',X,Z,a-site.b.ry,b,f,outside?'streets':'inside',outside?0:site.Y+.108-k.height(X,Z))
   }
 }
 if(sites.library&&window.BryantFountain){
   add('lowell-urns','Lowell Fountain · South urns','library',-2.589,-177.233,0,.388,.116,69)
   regions['lowell-urns']='Bryant Park'
 }
 if(sites.library&&window.BryantCarousel){
   start('le-carrousel','Le Carrousel','Bryant Park',-595.52991626,-3683.58412118,-2.8805429,.144,61)
   start('carousel-gate','Le Carrousel · Gate','Bryant Park',-598.19340084,-3679.56920526,-3.0788,-.054,67)
 }
 if(sites.peckSlipPark){
   start('peck-slip','Peck Slip · Planted median','South Street Seaport',831.6181,1380.4481,1.964,-.11,63)
   start('peck-slip-front','Peck Slip · Inland view','South Street Seaport',908.079,1414.794,-1.25,-.12,62)
 }
 if(sites.fifth57)start('vuitton-trunks','Fifth Avenue · Six giant trunks','Fifth Avenue',-472.5251,-5008.9811,.7883,.491,78)
 if(sites.fifthAtrium?.walk){
   start('vuitton-atrium','Louis Vuitton · Luggage towers','Fifth Avenue',-394.8587,-5005.5392,3.0788,.446,76,'inside',.3874)
   start('vuitton-balconies','6 East 57th · Galleries','Fifth Avenue',-393.6306,-4985.9927,-.0627,.492,76,'inside',.2038)
   start('vuitton','East 57th Street · Atrium entrance','Fifth Avenue',-396.5071,-5031.7755,3.0788,.389,70,'streets',-.145)
 }
 start('wall-steps','Wall Street · Steps of Federal Hall','Financial District',266.95,1934.82,-.0684,.018,64)
 if(sites.fifth56?.walk)start('tiffany-showroom','Tiffany & Co. · Main gallery','Fifth Avenue',-444.0427,-4992.5648,1.508,.025,58,'inside',.2997)
 start('wooster-prince','Wooster Street · Southwest corner','Prince Street',-70.3459,-322.2058,-2.59892,.0463,35.533)
 start('fifth-m4','Fifth Avenue · M4 stop','Midtown',-391.02,-3740.77,.068,.14,55)
 start('sixth-bus','Sixth Avenue · West 45th bus stop','Midtown',-706.16,-4078.33,-.332,.292,58)
 start('bus-directory','Sixth Avenue · Route directory','Midtown',-706.817,-4079.722,-.19,-.184,58)
 start('washington-bus','West 181st Street · Shelter','Washington Heights',-2785.02,-14897.882,1.831,-.085,58)
 start('third-bus','Third Avenue · East 23rd bus stop','Kips Bay',367.184,-2335.386,1.303,.367,58)
 start('bryant-stripes','Bryant Park · Crossing','Bryant Park',-695,-3718,-1.92,-.41,65)
 start('seventeen-state','17 State Street · Glass frontage','Financial District',251,2456,.73,.8,66)
 start('madison-stone','Southern Fountain · Paving','Madison Square',-213.7,-2371.72,.329,-.548,68)
 if(window.HighLineClearance)start('highline-grasses','High Line · Rail garden','Chelsea',-1738.696,-1993.296,-1.273,-.592,56,'streets',9.6)
 if(window.HighLineClearance){
   start('lantern-house','Lantern House · Bay windows','High Line',-1721.86543,-1837.04408,-.32875,.185,72,'streets',9.55)
   start('lantern-garden','Lantern House · Pavilion','West Chelsea',-1721.97212,-1827.57876,-.05175,.076,66)
   start('chelsea-passage','Chelsea Market Passage','High Line',-1637.96598,-1659.95653,3.20725,.031,62,'streets',9.32)
   start('highline-sundeck','High Line · Water garden','High Line',-1639.07142,-1591.753,3.05725,-.266,62,'streets',9.32)
   start('highline-lawn','West 23rd · Seating steps','High Line',-1751.77309,-2138.91276,-.06975,-.13,60,'streets',11.817)
   start('highline-17','10th Avenue Square · Theater','High Line',-1671.06885,-1732.1629,.30225,-.25,63,'streets',9.32)
   start('highline-26','West 26th Street Viewing Spur','High Line',-1761.20308,-2451.82724,1.43825,-.177,63,'streets',11.38)
   start('highline-frame','Viewing Spur · Approach','High Line',-1768.55659,-2454.84207,1.76325,.102,66,'streets',10.54)
 }
 if(sites.chelseaWest1){
   const west=k.world.marks.places.find(o=>o.name==='chelseaWest1')
   if(west?.p.pierPath){
     const stop=(id,label,u,v,a,b,f,h)=>{
       const [[x,z]]=west.p.pierPath([[u,v]])
       start(id[0]==='!'?id.slice(1):'pier57-'+id,'Pier 57 · '+label,'Chelsea',x+west.b.x,z+west.b.z,a-.429,b,f,'inside',h)
     }
     stop('steps','Amphitheater steps',134.82,.231,-1.573,.226,59,15.36)
     stop('terrace','Upper terrace',119.58,.025,1.571,-.27,61,21.84)
     stop('!discovery-tank','Discovery Tank',35.728,7.137,-1.58,.034,58,.081)
     stop('entry','Winery arcade',215.166,8.583,-1.671,.072,59,.081)
     stop('!market57','Market 57',200.631,8.195,-1.599,.089,62,.081)
     stop('nom-wah','Nom Wah',175.201,8.596,-.214,.174,63,.081)
     stop('living-room','Living Room',50.522,14.732,1.243,-.015,57,.081)
     stop('canopy','Rooftop canopy',69.662,3.124,-1.401,.007,64,21.84)
     stop('lobby','Hudson River entrance',111.7,21.86,.009,.207,67,.043)
   }
   start('pier57-gate','Pier 57 · Southern entrance','Chelsea',-1756.1983,-1544.1305,-2,.063,65)
   start('pier57-roof','Pier 57 · Hudson River Park','Chelsea',-2006.2668,-1494.6256,1.1418,.03,67,'inside',15.36)
   start('marine-aviation','Pier 57 · East lawn','Chelsea',-1847.1249,-1567.4189,-2.0008,.012,65,'inside',15.36)
   start('pier57-north','Pier 57 · One High Line view','Chelsea',-1911.5169,-1555.1747,.559381,.143,43,'inside',15.36)
 }
 if(window.HudsonPromenade){
   start('christopher-fountain','Christopher Street · Fountain','Hudson River Park',-1263.65813,-499.49004,2.3515,-.024,61)
   start('fountain-hudson','Christopher Street · River view','Hudson River Park',-1249.70319,-494.80143,-1.9525,.014,59)
   start('hudson-promenade','Pier 51 · Promenade','Hudson River Park',-1507.15088,-923.4839,2.5985,.014,65)
 }
 start('gansevoort-landing','Gansevoort Landing · South apron','Meatpacking District',-1562.73583,-1142.76741,-.6255,.112,65)
 start('west-crossing','West Street · Gansevoort crossing','Meatpacking District',-1624.42571,-1154.79932,1.2405,.048,65)
 start('grace-entrance','Grace Building · West 43rd Street','Midtown',-576.1386,-3889.3023,2.81,.13,63)
 if(window.CityTribecaPiers){
   start('pier25','Pier 25 · Marina','Hudson River Park',-788.364,833.505,2.5474,.0177,54.7)
   start('pier26','Pier 26 · Tide Deck','Hudson River Park',-918.623,776.152,-1.8967,.0062,54.7,'streets',4.879794-k.height(-918.623,776.152))
   start('pier40','Pier 40 · Field passage','Hudson River Park',-1106.18,-182.785,-2.0379,.0523,70,'streets',2.172423-k.height(-1106.18,-182.785))
 }
 start('pier54','Pier 54 · Cunard arch','Chelsea',-1688.57636,-1407.96734,-2.6855,.306,69)
 if(sites.loebBoathouse){
   if(window.LoebRide)start('rowboat','Loeb Boathouse · Rowboat dock','Central Park',-846.63889,-6343.72508,-1.20447,-.258,64,'streets',.162)
   start('boathouse-landing','Loeb Boathouse · Lake landing','Central Park',-848.381908,-6341.641382,-.293573,-.247,58)
   start('boathouse','Loeb Boathouse','Central Park',-844.945,-6346.527,.0198,.026,51)
   start('boathouse-tables','The Boathouse · Waterside tables','Central Park',-821.911,-6386.975,-.963,-.026,75,'inside')
   start('bird-register','Loeb Boathouse · Bird register','Central Park',-821.12757,-6384.47514,3.91779,-0.492,58,'inside')
   start('boathouse-entry','The Boathouse · Entrance','Central Park',-812.634,-6377.867,-.795,.05,62)
 }
 if(window.CityRowboats){
   start('bow-urns','Bow Bridge · Cast-iron urns','Central Park',-1083.269,-6320.168,-1.109,-.096,56)
   start('bow-landing','Bow Bridge · Boat landing','Central Park',-1074.693,-6346.841,2.929,-.272,64)
   start('bow-iron','Bow Bridge · Through the landing','Central Park',-1073.743,-6343.498,-2.966,.004,60)
   start('bow-crown','Crossing Bow Bridge','Central Park',-1067.79,-6312.46,-1.989,-.22,65)
   start('lake-boats','The Lake · Rowboats','Central Park',-931.7,-6241.2,-.482,.044,54)
   start('bethesda-rim','Bethesda Fountain · North rim','Central Park',-921.407,-6244.464,2.639,.084,65)
 }
 if(window.CityBirds){
   start('bow-ducks','The Lake · Mallards','Central Park',-1063.027,-6312.158,.462,-.530,39)
   start('pond-ducks','The Pond · West bank','Central Park',-692.873,-5396.441,-.909,-.351,34)
   start('turtles','Turtle Pond · The dock','Central Park',-1076.975,-6865.404,2.354,-.315,48)
   start('pigeons','Washington Square · Pigeons','Greenwich Village',-214.2,-954,.492,-.421,54)
 }
 if(sites.duffy){
   start('tkts-booth','TKTS · Ticket windows','Times Square',-1025.0062,-4175.5018,2.19725,.092,70)
   start('times-air','One Times Square · Marquees','Times Square',-991,-4003,2.911,-.21,72,'air',80)
   start('tkts','Red Steps · Broadway view','Times Square',-1018.16635,-4170.29432,3.07725,-.044,69)
   start('tkts-plaza','Red Steps · Plaza side','Times Square',-1019.48963,-4148.93531,.17625,.154,68)
 }
 start('father-duffy','Father Duffy Monument','Times Square',-1012.65,-4143.59,-.18,.144,57)
 start('cohan','George M. Cohan Monument','Times Square',-1006.6,-4116.13,-.186,.154,49)
 if(sites.garmentWest29){
   start('radiator','American Radiator Building','Bryant Park',-555,-3644,-3.108,.211,68)
   start('radiator-air','Radiator Building · Crown','Bryant Park',-545,-3670,-2.984,.21,72,'air',100)
   start('stavros','Stavros Niarchos Foundation Library','Midtown',-369,-3632,1.677,.137,73)
 }
 if(sites.bowlingGarden)start('bowling-green','Bowling Green fountain','Bowling Green',174.338,2188.359,2.863,.053,69)
 if(sites.bowlingGreen)start('bowling-station','Bowling Green Station','Bowling Green',216.1884,2228.5582,3.4917,.118,68)
 if(sites.bowlingGreen){
   start('custom-house','Alexander Hamilton U.S. Custom House','Bowling Green',190.278,2240.801,2.586,.366,72)
   start('custom-stair','Custom House steps','Bowling Green',196.607,2250.996,2.586,.353,73)
   start('custom-hall','Custom House Great Hall','Bowling Green',222.411,2270.382,-1.99913695,.247,78,'inside')
   start('custom-rotunda','Custom House rotunda','Bowling Green',220.34,2289.229,2.586,.396,77,'inside')
   start('custom-dome','Under the skylight','Bowling Green',233.129,2293.06,3.216,.591,82,'inside')
 }
 if(sites.astorPlace){
   start('astor-kiosk','Astor Place · IRT entrance','Astor Place',301.84,-1169.39,-.662,.082,63)
   start('astor-subway','Astor Place · Subway steps','Astor Place',295.965,-1174.6,.071,-.505,63)
   start('broadway-770','770 Broadway','Astor Place',294,-1172,-1.35,.33,72)
   start('wegmans','Wegmans · Broadway','Astor Place',286,-1234,-2.324,.274,68)
   start('astor-bank','Astor Place · Bank plaza','Astor Place',287,-1131,2.291,.093,67)
   start('fourth-59','Fourth Avenue at East 9th Street','Astor Place',300,-1228,.464,.32,65)
   start('astor-cube','Alamo · The Cube','Astor Place',294.962,-1149.33,1.529,.072,59)
 }
 if(window.UnionMarket?.active){
   const market=(id,title,...pose)=>start('market-'+id,'Greenmarket · '+title,'Union Square Park',...pose)
   market('florist','The River Garden',7.66776,-1837.82426,-.396,-.115,64)
   market('cheese','Cato Corner',10.95147,-1838.79307,.319,-.158,65)
   market('apples','Apples',-55.3284,-1833.5056,-.2067,-.148,64)
   market('honey','Honey stall',-59.1024,-1773.9186,1.7233,-.172,65)
   market('flowers','Fresh flowers',-56.5425,-1714.8499,1.2813,-.115,65)
   market('picnic','Picnic tables',-57.4089,-1739.8989,1.4763,-.188,63)
   market('bread','Baker’s stall',-62.1178,-1745.3323,-1.4947,-.116,67)
 }
 if(sites.union)start('james-fountain','James Fountain','Union Square Park',-56.64,-1743.28,1.761,.155,52)
 if(sites.union)start('union-washington','George Washington · Union Square','Union Square Park',5.80,-1671.07,-1.08575,.355,37)
 if(sites.washington){
   add('square-trio','Washington Square · Trio','washington',4.17,16.88,0,.993,-.155,63)
   add('square-artist','Washington Square · Sketch stand','washington',-5.7,19.03,0,-1.14,-.196,59)
   add('square-piano','Washington Square · Piano','washington',5.38,20,0,.84,-.16,65)
   add('square-music','Washington Square · At the keys','washington',8.54,13.24,0,-3.02,-.18,65)
   add('square-pool','Washington Square · Fountain jets','washington',6.8,68.6,0,-.45,.04,65)
   for(const id of ['square-piano','square-music','square-pool','square-trio','square-artist'])regions[id]='Washington Square Park'
   start('square-arch','Washington Square Arch','Greenwich Village',-211.14,-962.04,.034,.22,70)
   start('square-fountain','Washington Square Fountain','Greenwich Village',-205.31,-921.81,-.316,.04,70)
 }
 if(sites.eataly){
   start('fifth-clock','Fifth Avenue Building · Sidewalk clock','Flatiron District',-306.4,-2352.24,3.004,.33,51)
   start('eataly-market','Eataly · From produce to La Piazza','Flatiron District',-352.84,-2337.64,-.043,.018,67,'inside')
   start('eataly-door','Eataly · 23rd Street entrance','Flatiron District',-352.608,-2306.63,.046,.261,63)
 }
 if(sites.macdougal){
   const house=k.world.marks.places.find(v=>v.name==='macdougal')
   if(house){
     const room=(id,name,u,v,floor,yaw,pitch,fov)=>{
       const [x,z]=house.toWorld(u,v)
       start(id,name,'MacDougal Street',x,z,yaw-house.b.ry,pitch,fov,'inside',house.Y+floor-k.height(x,z))
     }
     room('wha-stage','Café Wha? · Stage',-26.481,-9.468,-3.77,-3.136,-.063,74)
     room('olive-tree','Olive Tree Cafe · Dining room',-9.21,-14.54,.155,-1.393,.017,63)
     room('cellar-stage','Comedy Cellar · Stage',-20.99,-18.94,-3.27,-3.13,-.016,63)
     room('reggio-inside','Caffè Reggio · Dining room',-8.671,-29.591,.121,-1.91,-.042,64)
   }
   start('reggio-coffee','Caffè Reggio · Espresso bar','MacDougal Street',-387.97,-756.36,-1.957,-.151,70,'inside')
 }
 if(window.CityHoops){
   start('swan-garden','Golden Swan Garden · The urn','Greenwich Village',-492.07,-833.56,.938,.065,66)
   start('swan-plaque','Golden Swan Garden · Theatre plaque','Greenwich Village',-488.062,-833.71,.835,-.405,55)
   start('cage-rules','West Fourth · Court rules','Greenwich Village',-493.66,-815.79,1.5053,.002,60)
   start('cage-gate','West Fourth · Sixth Avenue gate','Greenwich Village',-493.87645,-814.21509,1.13202,.082,74)
   start('cage-baseline','West Fourth · South baseline','Greenwich Village',-486.33324,-808.45661,-.06552,.085,78)
 }
 if(window.CityHoops)start('cage','West 4th Street Courts · The Cage','Greenwich Village',-487.03971,-819.22346,-.06552,.218,65)
 if(window.CityVendors){
   start('franks','Hot dog cart','Central Park',-663.1466,-5995.0559,-1.2964,-.128,54)
   start('park-coffee','Coffee cart','Lincoln Square',-1675.5729,-5652.1512,.830885,-.128,54)
   start('italian-ice','Italian ice','Central Park',-555.0904,-5326.7149,-1.7775,-.128,54)
   start('dosa','Dosa cart','Washington Square',-302.0047,-888.447,2.996185,-.128,54)
 }
 if(sites.franklin){
   start('franklin-lofts','Franklin Street · Loft windows','Tribeca',-299.45,630.281,2.591,.642,54)
   start('franklin-gold','Franklin Street · Goldsmith','Tribeca',-296.487,630.934,1.06935,.12,63)
   start('franklin-iron','Franklin Street · Cast iron','Tribeca',-240.914,615.389,-1.67065,.12,63)
 }
 if(sites.theatres){
   start('lucky-strike','Lucky Strike · West 44th','Theater District',-1102.998,-3935.151,3.079,.236,65)
   start('music-box','Music Box Theatre · West 45th','Theater District',-1146.025,-4015.369,-.063,.22,65)
   start('ninth-saloon','Ninth Avenue · Saloon','Hell’s Kitchen',-1527.85,-4047.38,.5058,.2156,72)
   start('barbetta','Barbetta','Hell’s Kitchen',-1363.43,-4084.81,-.4578,.3313,72)
   start('sardis','Sardi’s','Theater District',-1128.88,-3929.31,2.1431,.0935,66)
   start('will-call','Shubert · Box office','Theater District',-1108.75,-3943.55,-1.2616,.0708,66)
   start('becco','Becco · Restaurant Row','Hell’s Kitchen',-1455.45,-4080.31,-1.1778,.1523,66)
   start('joe-allen','Joe Allen','Hell’s Kitchen',-1371.07,-4074.55,2.8349,.1194,66)
   start('carve-bar','Carve · Pizza counter','Hell’s Kitchen',-1280.1159,-4017.8767,-.838,-.114,82,'inside')
   start('carve-door','Carve · Entrance','Hell’s Kitchen',-1276.528,-4020.622,-1.51,.037,74)
   start('carve','Eighth Avenue at West 45th','Hell’s Kitchen',-1271.4,-4013.412,-1.054,.101,78)
 }
 start('alamo','Alamo · The Astor Place Cube','Astor Place',298.318,-1149.322,1.6217,.166,86)
 if(sites.sunyOptometry){
   start('suny-optometry','SUNY College of Optometry · 42nd Street','Midtown',-538.4458,-3793.3039,.0025,.336,48)
   start('suny-lobby','SUNY College of Optometry · Lobby','Midtown',-538.5473,-3828.2183,-.095,.048,74,'inside')
 }
 if(window.LibraryHotel){
   const hotel=(id,label,x,z,a,b,f,y=null)=>groundStart('libraryWay',id,label,'Midtown',x,z,y,a,b,f,y===null?'streets':'inside')
   if(window.LibraryMadison){
     hotel('300-madison','300 Madison · 42nd Street',-36.744,-60.913,-2.347,.163,64)
     hotel('300-escalators','300 Madison · Escalators',-54.724,-42.251,3.028,.276,73,19.842)
     hotel('pwc-lobby','300 Madison · Sky lobby',-56.247,-14.095,-.376,.049,74,25.696)
     hotel('300-41st','300 Madison · 41st Street',-57.838,7.602,.167,.233,72)
     hotel('292-madison','292 Madison Avenue',-26.79,11.32,-2.314,.406,69)
     hotel('292-lobby','292 Madison · Entrance',-38.113,48.714,-1.559,.104,68)
     hotel('sephora-42','Sephora · 42nd Street',-85.925,-61.234,-3.135,.185,72)
   }
   if(window.LibraryCorners){
     hotel('andaz-corner','Andaz 5th Avenue · Fifth and 41st',-176.481,15.801,.753,.211,68)
     hotel('andaz-door','Andaz · 41st Street',-147.328,9.13,.021,.172,67)
     hotel('andaz-lobby','Andaz · Lobby',-147.181,3.593,.228,.04,75,23.119)
     hotel('andaz-shop','Andaz · The Shop',-163.373,1.218,1.576,.151,78,23.119)
     hotel('475-fifth','475 Fifth Avenue',-177.871,22.125,2.491,.279,61)
     hotel('muji','MUJI · Fifth Avenue',-176.24,46.734,1.571,.131,62)
   }
   hotel('library-hotel','Library Hotel · Madison Avenue',3.474,15.089,.058,.192,69)
   hotel('library-lobby','Library Hotel · Reception',4.497,2.469,.292,.014,71,21.706)
   hotel('madison-vine','Madison & Vine',-4.54,1.508,-1.631,.053,72,21.706)
   hotel('hotel-reading','Library Hotel · Reading Room',-2.839,.848,-1.664,.062,72,26.136)
   hotel('bookmarks','Bookmarks · Rooftop bar',-2.542,-.366,2.283,.031,72,69.016)
   hotel('poetry-garden','Library Hotel · Poetry Garden',-10.318,-1.439,1.852,.113,68,69.016)
   hotel('writers-den','Library Hotel · Writer’s Den',12.071,-.39,-1.488,.041,69,69.016)
   hotel('bookmarks-terrace','Bookmarks · Terrace',-11.126,1.455,1.321,.054,74,69.016)
 }
 if(sites.graceHall){
   start('grace-hall','Grace Building · Entrance','Midtown',-585.5564,-3816.9053,-.2327,.067,68)
   start('grace-gallery','Grace Building · Lobby','Midtown',-587.139,-3824.4559,-.7799,.004,76,'inside')
 }
 if(sites.municipal){
   for(const [id,label,x,z,a,b,f,h=.052] of [
     ['municipal-arch','Municipal Building · Central passage',-14.361,.081,1.571,.327,77],
     ['municipal-court','Municipal Building · Court',-22.46,16.169,2.997,.195,72],
     ['municipal-arcade','Municipal Building · Guastavino arcade',-21.93,35.489,2.456,.518,71],
     ['chambers-stairs','Chambers Street · Subway steps',-24.384,44.721,1.52,-.21,71],
     ['chambers-landing','Chambers Street · Ticket landing',-14.526,44.741,1.572,.256,72,-3.644]
   ])groundStart('municipal',id,label,'Civic Center',x,z,h,a,b,f,h<0?'inside':'streets')
 }
 if(sites.criminalCourt){
   start('centregate','100 Centre Street','Civic Center',388,606,1.59,.402,67)
   start('court-lanterns','60 Centre Street · Lanterns','Civic Center',439,804,1.277,.33,69)
   start('hall-fountain','City Hall Park · Fountain','Civic Center',209.32,1255.82,.372,.144,61)
   start('jing-fong','Jing Fong','Chinatown',376,243,1.822,.152,65)
   start('municipal-vault','Municipal Building · Archway','Civic Center',389,1012,1.535,.194,77)
 }
 if(sites.chrysler){
   start('chrysler-crown','Chrysler · Crown','Lexington Avenue',143.6199,-3985.075,-2.8457,-.323,51,'air',324)
   start('chrysler-eagle','Chrysler · Eagles','Lexington Avenue',120.9545,-3872.1796,.8293,-.198,51,'air',229.33)
   groundStart('chrysler','watchhouse','WatchHouse · Chrysler Building','Chrysler Building',2.406,-29.451,.11,3.448,-.078,76)
   groundStart('chrysler','watchhouse-bar','WatchHouse · Coffee bar','Chrysler Building',-1.646,-26.584,.11,2.143,-.08,74)
   groundStart('chrysler','watchhouse-lobby','WatchHouse · Lobby doorway','Chrysler Building',-7.31,-22.583,.095,1.661,-.054,70)
   groundStart('chrysler','watchhouse-door','WatchHouse · East 43rd Street','Chrysler Building',2.358,-34.049,.01,3.14159,.057,74,'streets')
 }
 if(sites.perry){
   places.perry=['Perry Street',-943.39,-1087.1,0,-3.386,.198,71]
   start('perry-70','70 Perry Street','West Village',-948.822,-1081.927,-2.91,.21,68)
   start('renwick-row','English Terrace · West 10th Street','Greenwich Village',-362,-1269,3.147,.255,72)
   start('gay-street','Gay Street','Greenwich Village',-595,-1062,1.02,.18,74)
   start('st-lukes','St. Luke’s','West Village',-792.135,-488.955,-.444,.21,73)
 }
 if(sites.mulberry){
   start('kamman','New Kam Man · Canal Street','Chinatown',562.05512,397.26746,3.00656,.204,65)
   start('mulberry-fruit','Fruit stand · Mulberry and Canal','Chinatown',517.71904,406.55838,3.01163,-.097,56)
   start('roast-duck','Sun Sai Gai · Canal Street','Chinatown',463.57148,413.21256,3.01149,.076,60)
   start('mott-market','Mott and Canal · Food stalls','Chinatown',601.92111,402.75069,-1.7056,.134,58)
   start('napoli-terrace','Napoli · Terrace','Little Italy',508,255,.565,.223,66)
   start('grotta','Grotta Azzurra','Little Italy',451.14,7.511,-2.392,.117,69)
   start('spring-lounge','Spring Lounge','Nolita',402,-172,-2.62,.232,66)
   start('kenmare','75 Kenmare Street','Nolita',428,-79,.514,.414,68)
   start('iconic-magazines','Iconic Magazines','Nolita',433.6,-60.7,1.30,.163,69)
   start('la-mela-door','La Mela · Entrance','Little Italy',468.547,68.243,-2.0399,.16,65)
 }
 if(sites.park101){
   start('third-909','909 Third Avenue · Lipstick Building','Midtown East',155,-4900,1.969,.461,74)
   start('third-919','919 Third Avenue','Midtown East',155,-4900,1.076,.709,73)
   start('third-780','780 Third Avenue','Midtown East',212,-4370,-1.114,.59,74)
   start('park520','520 Park Avenue','Upper East Side',-254,-5271,.35,.431,76)
   start('park520-air','520 Park · Crown','Upper East Side',-286,-5348,2.469,-.052,62,'air',242)
   start('park277','277 Park Avenue','Midtown East',-87,-4266,.622,.289,69)
 }
 if(window.TurtleBayLobby){
   start('chrysler-lobby','Chrysler Building · Lobby','Lexington Avenue',92.25,-3893.67,1.50805,.145,78,'inside')
   start('news-globe','Daily News · The globe','East 42nd Street',349.34,-3843.96,3.078846,.27,74,'inside')
   start('turtlebay','Turtle Bay Gardens','Midtown East',323.56,-4345.71,1.18,.205,68)
 }
 if(sites.carnegieHill){
   start('east93','East 93rd Street','Carnegie Hill',-536,-7945,-.48,.311,71)
   start('east94','East 94th Street','Carnegie Hill',-564,-8019.89,1.364,.139,64)
 }
 if(Object.keys(sites).some(key=>key.startsWith('inwoodNorth'))){
   start('isham','Isham Park','Inwood',-2877.06,-17369.07,-.934,.03,69)
   start('good-shepherd','Good Shepherd Church','Inwood',-2924.4,-17298.06,-1.025,.319,69)
   start('buunni','Buunni Coffee','Inwood',-2943,-17285.23,-.901,.11,68)
   start('dichter','Dichter Pharmacy','Inwood',-2967.18,-17256.53,-.889,.12,68)
 }
 if(window.HamiltonHeights){
   start('ccny','City College','Hamilton Heights',-2061.28,-11614.343,-2.42252,.195,68)
   start('shepard-air','City College · From above','Hamilton Heights',-2024.71,-11665.30,-2.6685,.008,67,'air',64)
   start('shepard','Shepard Hall · Great Hall','City College',-2070.409,-11585.787,-2.42252,.166,76,'inside')
   start('convent-stoops','Convent Avenue · Twin stoops','Hamilton Heights',-2163,-11900.2,1.43,.029,62)
   start('convent','Convent Avenue','Hamilton Heights',-2171.10,-11900.49,1.5086,.455,69)
   start('sugarhill','Sugar Hill','Hamilton Heights',-2200.06,-12317.53,-1.63,.39,67)
 }
 if(sites.essex0){
   start('orchard-stoop','97 Orchard Street','Lower East Side',1050,-124.3,-1.8,.12,70)
   start('candy-aisle','Economy Candy','Lower East Side',1112.33,-369.72,-.189,.021,71,'inside')
   start('economy-candy','Economy Candy','Rivington Street',1115.8283,-359.1851,-.2024,.148,68)
   start('rivington','Rivington Street','Lower East Side',1092.48,-358.489,1.235,.14,67)
   start('orensanz','Angel Orensanz Center','Lower East Side',1177.218,-569.8186,1.3216,.496,68)
   start('bluestockings','Bluestockings · Historic bookshop','Lower East Side',1304.5496,-353.4142,1.3496,.113,70)
   start('essex-crossing','Essex Crossing','Lower East Side',1175.6965,-214.7711,2.0236,.429,69)
   start('ludlow','Ludlow Street','Lower East Side',1041.3542,-530.2063,.0196,.282,65)
 }
 if(k.portals?.byBin('1058396')?.landmark){
   start('mintons','Minton’s Playhouse','West 118th Street',-1417.236,-9918.216,3.07932,.19,80)
   start('doubledutch','Double Dutch Espresso','Harlem',-1624.276,-9937.463,1.5044,.135,73)
   start('harlem-ymca','Harlem YMCA','Harlem',-1351.316,-11294.848,3.0283,.202,83)
   start('st-aloysius','St. Aloysius','Harlem',-1506.429,-11040.679,.6091,.443,79)
   start('washington-apartments','Washington Apartments','Harlem',-1378.9693,-10236.7031,-2.2037,.411,79)
   start('west134','West 134th Street','Harlem',-1553.2726,-11204.4461,-.6589,.226,79)
   start('west132','West 132nd Street','Harlem',-1612.0842,-11031.7784,-2.0955,.305,79)
   start('harlem-hops','Harlem Hops','Harlem',-1456.0662,-11163.0031,-1.3187,.148,79)
 }
 if(sites.yorkville){
   for(const [id,label,...pose] of [
     ["yorkville","Second Avenue · Germantown",230.898,-7384.495,1.302,.232,76],
     ["brandys","Brandy’s Piano Bar",145.186,-7264.38,-0.065,-0.126,70],
     ["comicstrip","Comic Strip Live",263.92,-7056.287,1.505,-0.126,70],
     ["holytrinity","Church of the Holy Trinity",307.582,-7601.784,2.234,0.494,72],
     ["rhinelander","Queen Anne Row · East 89th",-124.453,-7653.514,2.179,0.286,67],
     ["yorkbank","Yorkville Bank",15.092,-7326.262,0.844,0.473,68],
     ["eastwood","412 East 85th · Wood House",523.108,-7351.437,3.081,.479,72],
     ["saintjoseph","St. Joseph’s · East 87th",498.189,-7533.342,2.744,0.522,68],
     ["asphaltgreen","Asphalt Green",771.357,-7861.899,2.415,0.304,66],
     ["budapest","Budapest Café",225.502,-7319.101,-1.635,0.138,70]
   ])start(id,label,"Yorkville",...pose)
   groups.inside.add("comicstrip");groups.inside.add("brandys")
 }
 if(sites.kipsBay0){
   for(const [id,label,...pose] of [
     ["kalustyans","Kalustyan’s",155.675,-2758.489,1.5143,0.09,72],
     ["kips-library","Kips Bay Library",274.09,-2961.24,-1.6214,0.09,72],
     ["east29","203 East 29th Street",340.55,-2821.9,-0.0628,0.28,72],
     ["st-stephen","St. Stephen’s",237.53,-2733.5,-0.0606,0.44,72],
     ["bellevue","Bellevue",756.812,-2692.56,1.5093,.29,72]
   ])start(id,label,"Kips Bay",...pose)
 }
 if(sites.greenwich0){
   for(const [id,label,...pose] of [
     ["bobst","Elmer Holmes Bobst Library",-111.95,-865,-3.13862,0.314,72],
     ["bobst-atrium","Bobst · Atrium",-111.937,-845,-3.13862,0.313,78,"inside"],
     ["jefferson-market","Jefferson Market Library",-529,-1267,-2.376,0.409,68],
     ["silver-center","NYU Silver Center",-87,-985,1.625,0.374,76]
   ])start(id,label,"Greenwich Village",...pose)
 }
 if(window.WallSouth){
   start('st-pauls','St. Paul’s Chapel','Lower Manhattan',89.42,1416.17,1.571,.19,72)
   start('chapel-nave','St. Paul’s · Nave','Lower Manhattan',105.86,1416.24,1.571,.18,76,'inside')
   start('pine-street','70 Pine Street','Financial District',500.3,1829.4,-.622,.296,72)
   start('exchange-place','Exchange Place','Financial District',439.3,1953.65,2.81,.34,74)
 }
 if(sites.lincolnSquare){
   start('apple67','Apple Upper West Side · West 67th','Upper West Side',-1783.3682,-5762.61,-1.99297,.30231,65)
   start('apple67-store','Apple Upper West Side · Store','Upper West Side',-1793.87956,-5758.99754,-1.62382,.13475,65,'inside')
   add('magnolia-corner','Magnolia · West 69th','lincolnSquare',131.5,17.97,0,-.63,.16,74)
   add('magnolia-case','Magnolia · Pastry case','lincolnSquare',119.22,5.456,0,-1.7273,-.22,68)
   groups.inside.add('magnolia-case')
   regions['magnolia-corner']=regions['magnolia-case']='Upper West Side'
   add('magnolia','Magnolia Bakery','lincolnSquare',127.9,-1.64,0,-1.57,.216,66)
   add('fairway','Fairway Market','ls75C',23.2,55.86,0,-1.863,.213,66)
   add('beresford-air','The Beresford · Towers','ls81A',212.5,54.5,86,-.972,.079,68)
   add('beresford','The Beresford','ls81A',141,14,0,-.535,.68,74)
   add('cpw55','55 Central Park West','ls65A',139,-72,0,-2.57,.56,72)
   add('history','The New York Historical','ls77A',139,71,0,-1.44,.423,70)
   add('belleclaire','Hotel Belleclaire','ls77C',-16,27.5,0,-2.481,.387,72)
   add('brownstones','West 75th Street','ls75B',-3,16.5,0,-1.1,.166,68)
   for(const id of ['magnolia','fairway','beresford-air','beresford','cpw55','history','belleclaire','brownstones'])regions[id]='Upper West Side'
 }
 if(sites.vartan){
   const a=.06274657314
   function local(id,label,x,z,yaw,pitch,fov,kind){
     start(id,label,'Murray Hill',-83.56285855+x*Math.cos(a)+z*Math.sin(a),-3912.32478862+z*Math.cos(a)-x*Math.sin(a),yaw-a,pitch,fov,kind)
   }
   local('vartan','St. Vartan Cathedral',555.96,699.5,0,.36,78)
   local('vartan-nave','St. Vartan · Nave',555.96,663.25,0,.33,80,'inside')
   local('sniffen','Sniffen Court',250.44,559.82,Math.PI,.137,76)
   local('murray-hill','Murray Hill',92.8,549.3,1.116,.193,77)
 }
 if(Object.keys(sites).some(key=>key.startsWith('fortGeorge'))){
   start('castle-village','Castle Village','Hudson Heights',-3400.74,-14918.01,-1.14,.13,69)
   start('fort-washington','720 Fort Washington Avenue','Hudson Heights',-3366.3,-15678.5,1.36,.091,69)
   start('frescos','Fresco’s Pizzeria','Fort George',-3370.72,-15319.03,2.992,.14,68)
   start('kenny','Kenny Bakery','Dyckman Street',-2956.48,-16526.58,-2.594,.138,68)
 }
 if(sites.alphaB5){
   start('tompkins-bagels','Tompkins Square Bagels','Alphabet City',1038.76,-1391.934,-1.6348,.11,72)
   start('6bc','6BC Botanical Garden','Alphabet City',1400,-1075,3.06,.131,65)
   start('garden-library','6BC · Garden library','Alphabet City',1399.2,-1057.72,2.039,.167,69)
   start('avenue-b','Avenue B at East 7th Street','Alphabet City',1284,-1140,-2.41,.305,69)
   start('horseshoe','7B Horseshoe Bar','Alphabet City',1283.67,-1131.747,-1.6346,.113,71)
 }
 if(sites.seaport){
   start('seaport-museum','South Street Seaport Museum','South Street Seaport',806.93187,1597.326375,-2.64812,.227,64)
   start('bowne','Bowne & Co.','South Street Seaport',752.500514,1519.45692,1.71688,.21,67)
   start('fulton-aisle','Fulton Street · Pedestrian mall','South Street Seaport',793.00481,1567.66897,.43188,.139,66)
   start('tin-building','Tin Building','South Street Seaport',897.1477,1571.6947,1.94107,.247,62)
   start('tin-market','Tin Building · Food market, 2022–25','South Street Seaport',912.9956,1577.8466,1.37048,.113,67,'inside')
 }
 if(sites.twoBridges0){
   start('baxter','Baxter Street','Chinatown',457.11,469.2,1.277,.083,76)
   start('lombardis-corner','Lombardi’s · Corner','Nolita',476.6448,-170.7183,-2.6368,.162,71)
   start('lombardis-oven','Lombardi’s · Oven','Nolita',465.4385,-154.415,-3.5208,-.072,74,'inside')
   start('lombardis-bar','Lombardi’s · Bar','Nolita',471.0672,-162.2433,-3.4718,-.052,68,'inside')
   start('lombardis','Lombardi’s','Nolita',462.1029,-172.4994,-3.2118,.166,70)
   start('po-wing-hong','Po Wing Hong','Chinatown',667.9974,303.4827,-1.6999,.129,76)
   start('wo-hop-next-door-inside','Wo Hop Next Door · Dining room','Chinatown',679.275,674.3274,-2.8408,-.128,64,'inside')
   start('wo-hop','Wo Hop Next Door','Chinatown',687.523,667.506,-2.2618,.159,66)
   start('old-st-patricks','Basilica of St. Patrick’s Old Cathedral','Nolita',423.9064,-379.3598,-1.8138,.419,68)
   start('old-nave','Old Cathedral · Nave','Nolita',396.621,-372.6675,-1.8208,.177,63,'inside')
   start('erben','Old Cathedral · Erben organ','Nolita',379.8427,-368.4342,1.3282,.293,65,'inside')
   start('kamman-aisle','New Kam Man · Grocery aisles','Chinatown',564.2581,409.9544,3.0396,-.066,64,'inside')
   start('sun-sai-gai','Sun Sai Gai · Dining room','Chinatown',466.3777,427.3217,.0055,-.162,65,'inside')
   start('win-choy','Win Choy · Seafood','Chinatown',472.0448,410.134,3.0427,.175,67,'inside')
   start('mosco','Mosco Street · Church canopy','Chinatown',656.4101,634.5557,-2.3173,.127,69)
   start('transfiguration-nave','Church of the Transfiguration · Nave','Chinatown',647.1396,642.3713,-2.2263,.149,61,'inside')
   start('transfiguration','Church of the Transfiguration','Chinatown',662.1966,630.31,-2.2413,.633,74)
   start('kimlau','Kimlau Memorial Arch','Chinatown',784.0841,713.1977,-1.0284,.137,70)
 }
 if(sites.riverside){
   add('greenway','Hudson River Greenway','riverside',-137,65,0,-.058,.037,65)
   regions.greenway='Riverside Park'
 }
 if(sites.lighthouse){
   add('jeffreys-hook','Fort Washington Park','lighthouse',33,22.77,0,-.944,.152,61)
   regions['jeffreys-hook']='Washington Heights'
 }
 if(sites.cps220)start('220-cps','220 Central Park South','Central Park South',-1160,-5146,3.002,.293,74)
 if(sites.fifth)start('520-crown','520 Fifth Avenue · Lantern','Midtown',-423.9,-3879.8,-.145,-.176,56,'air',328)
 if(sites.eldridgeHall){
   start('eldridge-steps','Eldridge Street Synagogue','Lower East Side',1018.1217,382.57,1.38135,.153,71)
   start('eldridge-sanctuary','Eldridge Street · Sanctuary','Lower East Side',1025.1409,382.2179,1.38135,.254,71,'inside')
 }
 if(sites.twoBridges0)start('buddha-bodai','Buddha Bodai','Chinatown',713.73,699.2,-2.243,.165,73)
 if(sites.penn){
   start('office-hours','PENN 1 · Plaza entrance','Penn Station',-1065.1667,-3074.5675,1.9783,.162,67)
   start('penn-roofs','Penn Station · Rooftops','Penn Station',-1045.0092,-2865.3698,-.7039,-.6047,65,'air',141)
   start('penn1-coffee','PENN 1 · Café','Penn Station',-1059.9853,-3075.9852,3.00725,.018,63,'inside')
   start('penn1-landing','PENN 1 · Upper landing','Penn Station',-1058.67617,-3102.22589,1.50725,-.13,63,'inside')
   start('train-hall','Moynihan Train Hall','Penn Station',-1277.8202,-2978.6442,3.1333,.2701,67,'inside')
   start('track-13','Moynihan · Tracks 13 and 14','Penn Station',-1269.6593,-2973.1452,1.50825,.091,65,'inside')
   start('train-clock','Moynihan · Central clock','Penn Station',-1271.6554,-2973.0197,-2.7919,.3309,67,'inside')
   start('train-entrance','Moynihan · Eighth Avenue','Penn Station',-1222.9825,-3011.6578,-1.6335,.1456,67)
 }
 if(sites.reservoir)start('shuman-north','Reservoir · North bend','Central Park',-1023.664049,-8058.7841,1.363977,-.126,58)
 if(sites.reservoir)start('shuman-south','Reservoir · South track','Central Park',-1018.560589,-7420.210926,-1.789909,-.349,48)
 if(sites.reservoir)start('running-track','Reservoir · Running track','Central Park',-1041.279,-7416.719,1.61725,.115,70)
 if(sites.mall)start('mall-artist','Portrait artist · Literary Walk','Central Park',-802.615037,-5828.261887,1.918163,-.118,52)
 if(sites.mall)start('mall-elms','The Mall · American elms','Central Park',-820.512,-5895.767,-.37191,.117,70)
 if(sites.seagram?.walk){
   add('seagram-pool','Seagram · South pool','seagram',-23,9,0,2.2,.236,68)
   regions['seagram-pool']='Park Avenue'
   add('seagram-lobby','Seagram Building · Travertine hall','seagram',6.28,.44,0,1.517,.115,71)
   regions['seagram-lobby']='Park Avenue'
   groups.inside.add('seagram-lobby')
 }
 if(sites.hampshire)start('hampshire','Hampshire House','Central Park South',-939,-5155,2.63,.324,72)
 if(sites.essex)start('essex-lobby','Essex House · Lobby approach','Central Park South',-990,-5151,2.113,.292,76)
 if(sites.inscope)start('inscope','Inscope Arch','Central Park · The Pond',-629.519397,-5404.282617,.670121,.009,56)
 if(sites.greyshot)start('greyshot','Greyshot Arch','Central Park · West Drive',-1241.711417,-5341.127989,-1.772713,-.055,54)
 if(sites.dipway)start('dipway','Dipway Arch','Central Park · Center Drive',-1028.882639,-5230.655812,-.010413,-.038,50)
 if(sites.gapstow){
   start('gapstow-pond','Gapstow Bridge · Pond overlook','Central Park',-691.338,-5395.546,2.11025,.011,70)
   start('gapstow-bank','Gapstow Bridge · South landing','Central Park',-701.227,-5379.274,.55225,.035,70)
 }
 if(sites.parkSouth){
   add('dairy','The Dairy','parkSouth',-104,9,0,-.68,.19,68)
   add('zoo','Central Park Zoo','parkSouth',106.9,49,0,-.918,.09,56)
   add('delacorte-clock','Delacorte Clock','parkSouth',125.61,-1.84,0,0,.212,54)
   add('clock-chime','Delacorte Clock · Music gallery','parkSouth',125.61,-4.9,0,0,.482,34)
   regions['clock-chime']='Central Park'
   add('sea-lions','Zoo · Sea lion pool','parkSouth',96,22.55,0,Math.PI,-.105,56)
   add('zoo-dive','Zoo · Pool overlook','parkSouth',85.38,34.8,0,1.62,-.21,55)
   regions['sea-lions']=regions['zoo-dive']='Central Park'
   start('clock-bell','Delacorte Clock · Chiming bell','Central Park',-571.598,-5616.99,-.0628,.03,26,'air',22.31)
   if(window.CityPickleball){
     start('wollman-pavilion','Wollman · Pavilion view','Central Park',-766.09228,-5449.56498,-.88675,-.15,65)
     start('wollman-doubles','Wollman · Doubles','Central Park',-776.4764,-5438.6031,.7781,-.109,56)
     if(window.CityRally)start('pickleball','Wollman · Play pickleball','Central Park',-795.75381,-5445.14131,1.29861,-.116,68)
     start('wollman-baseline','Wollman · Baseline','Central Park',-783.7033,-5456.3641,-1.8457,-.109,55)
     start('wollman-sideline','Wollman · Courtside','Central Park',-772.9049,-5439.6,-.1444,-.236,52)
   }
   add('wollman','Wollman Rink','parkSouth',-109,112,0,3.12,.11,75)
   add('arsenal','The Arsenal','parkSouth',163.4,35,0,-1.56,.54,75)
   for(const id of ['dairy','zoo','delacorte-clock','wollman','arsenal'])regions[id]='Central Park'
 }
 if(sites.secondAve0){
   for(const [id,label,...pose] of [
     ["ukrainian-museum","The Ukrainian Museum",521.177,-1021.971,3.03,0.225,72],
     ["st-george","St. George Ukrainian Catholic Church",478.07,-1094.955,3.076938,0.317,74],
     ["mcsorleys","McSorley’s Old Ale House",462.852,-1095.045,-0.0724,0.171,70],
     ["st-marks-church","St. Mark’s Church in-the-Bowery",583,-1328,-0.653,0.512,74],
     ["st-george-nave","St. George · Nave",479.151,-1077.893,3.076938,0.191,74,"inside"]
   ])start(id,label,"East Village",...pose)
 }
 if(window.WashingtonHeights){
   for(const [id,label,...pose] of [
     ["palace","United Palace",-2930.14,-14443.94,1.277,0.354,68],
     ["audubon","Audubon Terrace",-2662.04,-12873.26,-1.633,0.157,68],
     ["hispanic","Hispanic Society Museum",-2736.44,-12874.85,3.079,0.328,68],
     ["palace-stage","United Palace · Stage",-2895.09,-14460.28,-0.063,0.15,68,"inside"]
   ])start(id,label,"Washington Heights",...pose)
 }
 if(sites.lenoxHill){
   for(const [id,label,...pose] of [
     ["lenoxhill","Bloomingdale’s · Lexington Avenue",-23.06,-5261.681,1.629,.428,75],
     ["bloomingdales","Bloomingdale’s · Beauty floor",1.674,-5254.331,1.504,-0.07,72,"inside"],
     ["serendipity","Serendipity 3",248.204,-5321.204,-0.062,-0.07,72,"inside"],
     ["jgmelon","J.G. Melon",85.814,-6442.894,1.506,-0.07,72,"inside"],
     ["ejs","EJ’s Luncheonette",90.704,-6362.776,1.51,-0.07,72,"inside"],
     ["vincent","St. Vincent Ferrer",-50.86,-5757.912,2.076,.532,76],
     ["baptiste","St. Jean Baptiste",-100.149,-6568.025,2.039,0.538,75],
     ["cherokee","Cherokee Apartments",781.351,-6797.103,2.305,0.337,70],
     ["manhattanhouse","Manhattan House",204.116,-5782.357,2.762,0.435,70]
   ])start(id,label,"Lenox Hill",...pose)
 }
 if(sites.elBarrioHall)start('graffiti-hall','Graffiti Hall of Fame','East Harlem',-451.0504,-9016.5039,.5681,.131,78)
 if(sites.gramercyGarden){
   for(const [id,label,...pose] of [
     ["gramercy","Gramercy Park · South gate",187.756,-2103.023,-0.064,0.036,72],
     ["stuy-oval","Stuyvesant Oval",1127.994,-1934.829,-0.0635,0.052,72],
     ["old-town","Old Town Bar",-26.182,-1941.632,-0.0603,0.11,72],
     ["irving-farm","Irving Farm",186.048,-1981.879,-1.6325,0.092,72],
     ["gramercy-east","36 Gramercy Park East",249.639,-2141.81,1.5075,0.29,72]
   ])start(id,label,"Gramercy",...pose)
 }
 if(Object.keys(sites).some(key=>key.startsWith('elBarrio'))){
   for(const [id,label,...pose] of [
     ["el-barrio","El Museo del Barrio",-693.119,-8864.771,1.5059,0.3,79],
     ["mcny-rotunda","Museum of the City · Rotunda",-670.1251,-8784.4684,.55090,.344,72,"inside"],
     ["mcny","Museum of the City of New York",-691.6,-8784.92,1.5059,0.37,82],
     ["cuchifritos","Cuchifritos",-220.3694,-9822.5806,-3.1005,.126,79],
     ["raos","Rao’s",516.8553,-9719.6943,-.7987,.207,79]
   ])start(id,label,"East Harlem",...pose)
 }
 if(sites.morganLibrary){
   for(const [id,label,...pose] of [
     ["morgan-library","Morgan Library & Museum",-196.35241,-3393.51129,1.50825,0.16,72],
     ["morgan-books","Morgan · Historic library",-129.37242,-3380.22415,1.50825,0.269,80,"inside"],
     ["550-garden","550 Madison Garden",-351.77672,-4869.43585,-0.06275,0.135,77],
     ["villard","Villard Houses",-267.57299,-4508.14288,1.50825,0.211,75],
     ["sutton-square","Sutton Square",828.39089,-5117.01996,0.46725,0.177,75],
     ["beekman","Beekman Place",768.55772,-4529.07106,0.11725,0.197,73]
   ])start(id,label,"Midtown East",...pose)
 }
 if(sites.riversideChurch){
   start('riverside-church','Riverside Church','Morningside Heights',-2655.95,-10088.16,1.506,.458,72)
   start('riverside-nave','Riverside Church · Nave','Morningside Heights',-2623.771,-10094.199,-.06484,.229,67,'inside')
 }
 if(sites.intercession){
   start('intercession','Church of the Intercession','West 155th Street',-2597.68,-12837.7,2.345,.32,68)
   start('trinity-air','Trinity Church Cemetery','Washington Heights',-2654.37,-12974.41,3.077,-.628,68,'air',163)
 }
 if(sites.noho0){
   for(const [id,label,...pose] of [
     ["angelika","Angelika Film Center",115.8249,-468.7043,0.01,0.211,69],
     ["housing-works","Housing Works Bookstore",238.1878,-411.6823,-1.5738,0.123,69],
     ["kith","Kith Manhattan",278.1526,-637.0901,1.5058,0.113,73],
     ["bayard-condict","Bayard–Condict Building",229.7319,-610.6561,0.0083,0.801,69],
     ["40-bond","40 Bond Street",356.7373,-699.1494,0.008,0.331,71]
   ])start(id,label,"NoHo",...pose)
 }
 if(sites.morningsideWest){
   add('bowfront','West 107th Street','mw107D',-8.13,-9.14,0,.707,.318,66)
   regions.bowfront='Upper West Side'
   add('toms','Tom’s Restaurant','morningsideWest',-121,73,0,.81,.192,70)
   add('koronet','Koronet Pizza','mw111C',-120.46,33.35,0,1.57,.17,66)
   add('eldorado','The El Dorado','mw91A',138,82,0,-.47,.66,76)
   add('morningside','Mount Sinai Morningside','mw113B',-133.72,-74.99,0,.624,.317,68)
   add('master','Master Apartments','mw103D',-69,5,0,.75,.56,74)
   add('eldorado-air','El Dorado · Towers','mw91A',235,89,95,-1.126,-.06,64)
   for(const id of ['toms','koronet','morningside'])regions[id]='Morningside Heights'
   for(const id of ['eldorado','eldorado-air','master'])regions[id]='Upper West Side'
 }
 if(window.Downtown){
   for(const [id,label,...pose] of [
     ["castle-clinton","Castle Clinton · Sally Port",67.384,2466.22,-2.595,0.126,73],
     ["temple-court","Temple Court · The Beekman",298.56,1300.13,-2.886,0.183,79],
     ["paris-cafe","The Paris Cafe",909.72,1443.66,-1.212,0.148,79],
     ["murray-street","Murray Street · Benares",-52.86,1161.52,-0.0233,0.16,78]
   ])start(id,label,"Lower Manhattan",...pose)
 }
 if(sites.stuyOval)regions['stuy-oval']='Stuyvesant Town'
 if(sites.madisonNorth0){
   for(const [id,label,...pose] of [
     ["frick","The Frick Collection",-457.256,-6063.69,-0.064,0.246,69],
     ["garden-court","Frick · Garden Court",-461.934,-6089.759,-0.066,0.091,75,"inside"],
     ["breuer","The Breuer Building",-397.67,-6456.56,1.508,0.4,75],
     ["ralph-lauren","Rhinelander Mansion",-370.088,-6203.106,1.503,.109,75,"inside"]
   ])start(id,label,"Upper East Side",...pose)
 }
 if(sites.midtownSouth){
   for(const [id,label,...pose] of [
     ["koreatown","Korea Way",-484.942,-3007.255,1.302,.306,69],
     ["flowers","Flower District",-788.064,-2671.875,-1.211,.113,70],
     ["tinpan","Tin Pan Alley",-589.223,-2683.139,0.552,0.29,71],
     ["muhlenberg","Muhlenberg Library",-936.232,-2263.109,0.573,0.339,68],
     ["starrett","Starrett-Lehigh Building",-1978.313,-2434.486,-1.14,0.375,73],
     ["marble","Marble Collegiate Church",-318.782,-2785.976,-1.025,0.462,73],
     ["baptist","Baptist Church",-979.413,-2814.095,0.445,0.522,77],
     ["koryo","Koryo Books",-507.34,-3015.251,-0.063,-0.064,71,"inside"],
     ["gagopa","Gagopa Karaoke",-478.133,-2996.856,3.084,-0.064,71,"inside"],
     ["foodgallery","Food Gallery 32",-424.063,-3020.545,-0.063,-0.064,71,"inside"],
     ["fleurametz","FleuraMetz",-812.655,-2681.494,-0.063,-0.064,71,"inside"]
   ])start(id,label,"Midtown South",...pose)
 }
 if(sites.hudsonSquare0){
   for(const [id,label,...pose] of [
     ["blue-note","Blue Note Jazz Club",-445.3123,-784.6913,0.008462,0.139,68],
     ["tara-kitchen","Tara Kitchen",-16.2931,627.194,1.540604,0.161,71],
     ["simo","SIMÒ Pizza",-722.6183,-203.4706,1.12376,0.149,69],
     ["long-lines","33 Thomas Street",41.0873,742.279,3.110047,0.954,72],
     ["cortlandt-alley","Cortlandt Alley · Au Cheval",223.134224,436.805292,2.545733,.153,71],
     ["mmuseumm","Mmuseumm · 4 Cortlandt Alley",215.388004,554.322711,-.907577,.049,65],
     ["franklin-place","Franklin Place · 70 Franklin Street",95.169062,578.042884,-.399248,.137,70],
     ["32-sixth","32 Avenue of the Americas",-115.290659,405.179013,1.413374,.212,72],
     ["laight","15 Laight Street · Canal Street Station",-250.239484,289.547721,-2.555198,.278,75],
     ["wanamaker","770 Broadway",225.53,-1151.248,-.064522,.838,71],
     ["hudson-square","375 Hudson Street",-826.8,-287.95,2.13,.335,73]
   ])start(id,label,"Lower Manhattan",...pose)
 }
 if(sites.madisonNorth0)start('breuer-gallery','Breuer · Gallery','Upper East Side',-384.826,-6457.31,1.508,.042,75,'inside')
 if(sites.eastSide){
   for(const [id,label,...pose] of [
     ["saviour","Church of Our Saviour",-37.63,-3493.03,1.50805,0.09,78],
     ["saviour-nave","Our Saviour · Nave",-30.84,-3493.46,1.50805,0.205,80,"inside"],
     ["agnes","St. Agnes",164.94,-3936.25,-0.06275,0.56,80],
     ["pj-clarkes","P.J. Clarke’s",177.34,-4907.966,1.5026,0.247,81]
   ])start(id,label,"Midtown East",...pose)
 }
 if(sites.abyssinian)start('abyssinian','Abyssinian Baptist Church','Harlem',-1393.431,-11541.451,2.26585,.454,74)
 if(sites.schomburg)start('schomburg-atrium','Schomburg Center · Atrium','Harlem',-1201.6479,-11352.3705,-1.63564,.175,70,'inside',6.28-k.height(-1201.6479,-11352.3705))
 if(sites.schomburg)start('schomburg','Schomburg Center','Harlem',-1190.695,-11353.065,-1.63584,.251,67)
 if(sites.grantTomb){
   for(const [id,label,...pose] of [
     ["grant","Grant’s Tomb",-2697.97,-10180.96,-0.20237,0.35,60]
   ])start(id,label,"Morningside Heights",...pose)
 }
 if(sites.garmentWest1){
   for(const [id,label,...pose] of [
     ["pio-bagel","Pio Bagel",-569.59,-3322.01,3.074,0.08,68],
     ["times-deli","Times Deli",-906.95,-3945.09,3.075,0.08,68],
     ["garment","Garment District",-954.9,-3434.2,-1.65,0.36,74],
     ["rodgers","Richard Rodgers Theatre",-1140.48,-4097.71,3.079,0.21,69],
     ["mcgraw","McGraw-Hill Building",-1395.25,-3752.35,3.075,0.45,72]
   ])start(id,label,"Midtown",...pose)
 }
 if(window.HarlemRiverReserve){
   for(const [id,label,...pose] of [
     ["rodgers-stage","Richard Rodgers Amphitheater",-859.745,-10278.3167,-1.6357,0.14,79],
     ["watchtower","Mount Morris Watchtower",-764.653,-10233.7279,-0.0649,0.324,79],
     ["1199-air","1199 Plaza · East River",423,-8999,-.448,-.477,81,"air",139],
     ["1199plaza","1199 Plaza",429.8122,-9185.9886,-1.6357,0.452,79],
     ["eastriverplaza","East River Plaza",606.2667,-9971.0852,1.5659,0.184,79]
   ])start(id,label,"East Harlem",...pose)
 }
 if(sites.eastRiverSouthGeorge){
   if(window.GeorgeNave?.active)for(const [id,label,x,z,a,b,f,h] of [
     ['doors','Rutherford Place Doors',494.31498,-1842.45233,-1.65009,.214,66,0],
     ['nave','Nave',480.32083,-1841.56837,-1.63609,.173,77,1.02759],
     ['rose','Rose Window',450.9864,-1839.59018,1.51291,.211,73,1.42577],
     ['organ','Organ',449.61775,-1843.17251,-.11309,-.398,59,1.4703],
     ['gallery','Gallery',473.86338,-1850.19242,-2.18109,.083,81,5.80749],
     ['altar','Altar',448.93052,-1839.61309,-1.61009,.284,65,1.40038]
   ])start('st-georges-'+id,'St. George’s · '+label,'Stuyvesant Square',x,z,a,b,f,h?'inside':'streets',h)
   for(const [id,label,...pose] of [
     ["st-georges","St. George’s Episcopal Church",509.35,-1843.39,-1.636,0.531,78],
     ["petes-tavern","Pete’s Tavern",221.88,-1954.94,-0.07,0.056,71],
     ["clinton","Clinton Street",1324.51,-657.31,1.377,0.086,73],
     ["casa-adela","Casa Adela",1533.84,-982.78,1.514,0.056,69],
     ["pianos","Pianos",1058.2,-469.12,1.37,0.07,68],
     ["the-rabbit","The Rabbit",1053.8,-1420.14,1.505,0.072,68],
     ["east-river-plant","East River Generating Station",1740,-1580,0.239,0.015,72,"air",67]
   ])start(id,label,"East Side",...pose)
 }
 if(window.CityRowIds?.christopherStreet){
   for(const [id,label,...pose] of [
     ["mezzrow","Mezzrow · Jazz club",-744,-1079,-0.76,-0.21,73],
     ["barrow-ale","Barrow Street Ale House",-688.91,-881.33,2.13,0.124,76],
     ["westbeth","Westbeth Gallery",-1401.744,-989.71,2.577,0.1,73]
   ])start(id,label,"West Village",...pose)
 }
 if(sites.westBroadway){
   add('union-seminary','Union Theological Seminary','westBroadway',57,85,0,-.817,.485,68)
   add('claremont','Claremont Hall','westBroadway',75.48,81.31,114,-.66,.006,68)
   add('casa','Casa Italiana','wbCasa',-26,4,0,1.365,.417,72)
   add('juilliard','Juilliard and Alice Tully Hall','wbTully',66.013,-31.375,0,-2.8686,.311,62)
   add('tully-lobby','Alice Tully Hall · Lobby','wbTully',58.54,10.03,0,-.84,.038,68)
   groups.inside.add('tully-lobby')
   add('castle','455 Central Park West · West 106th','wbCastle',51,-46,0,-2.385,.24,82)
   start('castle-south','455 Central Park West · South facade','Upper West Side',-1558.5286,-8844.6781,-.7937,.309,59)
   start('castle-drive','455 Central Park West · Carriage drive','Upper West Side',-1590.5066,-8858.6804,-.5117,.316,71)
   start('castle-canopy','455 Central Park West · Glass canopy','Upper West Side',-1604.1702,-8853.1107,-.0627,.024,60)
   start('castle-air','455 Central Park West · 27-story tower','Upper West Side',-1522.6588,-8956.9132,-2.2597,-.448,53,'air',117)
   add('powerhouse','IRT Powerhouse','wbSteam',142,39,0,-.929,.31,72)
   add('amc','AMC Lincoln Square','wbAMC',-47.05,17.99,0,1.026,.297,68)
 }
 if(sites.delmonicos)start('delmonicos','Delmonico’s','Financial District',426.706,2038.428,-2.71,.28,72)
 if(sites.marbleHudsonStation){
   start('marble-station','Marble Hill · Hudson Line','Marble Hill',-2709.9,-18295.89,1.471,.031,70,'streets',2.962-k.height(-2709.9,-18295.89))
 }
 if(sites.henryHudson){
   start('henry-hudson','Henry Hudson Bridge','Spuyten Duyvil',-3673.4593,-18088.0521,.368,-.051,72,'streets',50.48-k.height(-3673.4593,-18088.0521))
   start('henry-upper','Henry Hudson · Upper deck','Spuyten Duyvil',-3704.4236,-17950.2065,.314,-.037,73,'streets',52.7-k.height(-3704.4236,-17950.2065))
   start('henry-arch','Henry Hudson · Arch','Spuyten Duyvil',-3889.1376,-18173.9245,1.855,-.158,70,'air',71)
   start('henry-path','Inwood Hill · Bridge path','Inwood Hill Park',-3756.9857,-17846.7917,.484,.035,63)
 }
 if(sites.broadwayBridge){
   start('broadway-bridge','Broadway Bridge · East walkway','Marble Hill',-2625.715,-18151.285,.045,-.084,73)
   start('broadway-west','Broadway Bridge · West walkway','Marble Hill',-2640.834,-18203.42,.331,-.067,70,'streets',9.353-k.height(-2640.834,-18203.42))
   start('broadway-train','Broadway Bridge · Elevated rail','Marble Hill',-2589.78,-18154.38,-.440,.162,68,'air',27)
 }
 if(sites.stNicholas){
   start('liberty-park','Liberty Park','World Trade Center',-159.07,1707.56,1.571,.12,72)
   start('st-nicholas','St. Nicholas Greek Orthodox Church','World Trade Center',-119.74,1707.56,1.571,.245,74)
 }
 if(sites.marbleHill14){
   start('marble-hill','Marble Hill Avenue','Marble Hill',-2657.323,-18478.524,-1.36,.285,75)
   start('ctown','CTown · Broadway','Marble Hill',-2559,-18532.35,-1.371,.224,72)
   start('stephens','St. Stephen’s','Marble Hill',-2699.198,-18664.544,2.388,.324,76)
   start('ctown-market','CTown · Grocery aisles','Marble Hill',-2570.589,-18534.746,-1.371,.022,75,'inside')
   start('baker-air','Baker Athletics Complex','Inwood',-2870,-17937,0,-1.375,78,'air',198)
 }
 if(sites.isleWilliams){
   start('soissons','Soissons Landing','Governors Island',772.03,3413,0,.16,72)
   start('outlook-hill','Outlook Hill','Governors Island',489,4412,-1.137,-.042,78)
   add('williams','Castle Williams','isleWilliams',51,1,0,-1.49,.13,65)
   add('fort-jay','Fort Jay','isleJay',75,-35,0,-2.02,.08,61)
   add('liggett','Liggett Hall','isleLiggett',16,-48,0,-2.86,.169,65)
   if(sites.isleFreedoms){
     start('four-freedoms','Four Freedoms Park','Roosevelt Island',1236.812,-4532.265,3.20789,-.047,55)
     start('linden-walk','Four Freedoms · Linden walk','Roosevelt Island',1217.961,-4511.89,3.06289,-.021,35)
     start('freedoms-court','Four Freedoms · Granite court','Roosevelt Island',1229.524,-4422.507,3.20789,-.011,46)
   }
   add('icahn','Icahn Stadium','isleIcahn',24,41,0,.63,.074,68)
 }
 if(sites.chelseaWest1){
   for(const [id,label,...pose] of [
     ["hotelchelsea","Hotel Chelsea",-995.496,-2268.918,2.498,0.485,69],
     ["typewriter","Gramercy Typewriter",-638.314,-1811.118,3.0784,-0.058,70],
     ["sandp","S&P Lunch",-305.59,-2238.946,-1.6336,-0.04,72],
     ["quijote","El Quijote",-989.858,-2242.563,3.078,-0.054,72],
     ["javits","Javits Center",-2022.488,-3166.57,-0.985,0.309,69],
     ["newyorklife","New York Life Building",-173.792,-2536.265,0.926,0.547,72],
     ["elevenmadison","Eleven Madison",-149,-2400,1.04,.351,67],
     ["madison-vault","Eleven Madison · Corner vault",-139,-2416,1.59,.34,67],
     ["one-madison","One Madison · East 23rd Street",-152,-2357,1.5,.274,68],
     ["twopark","Two Park Avenue",-19.061,-3025.993,-0.903,0.477,73],
     ["googlechelsea","111 Eighth Avenue",-1100.071,-1658.914,-1.026,0.397,73],
     ["chelseasquare","Chelsea Square",-1540.223,-1989.39,-.062,.317,69]
   ])start(id,label,"Chelsea · Flatiron",...pose)
 }
 start('greene-north','102 Greene Street','SoHo',1.146,-232.536,1.536,.25,66)
 start('greene-roofs','Greene Street · Roof terraces','SoHo',-23.1,-316.87,2.07,-.57,66,'air',57)
 if(sites.flatiron){
   start('metlife-clock','Metropolitan Life · Clock tower','Madison Square',-160,-2400,1.96,.035,47,'air',132)
   start('flatiron-sash','Flatiron · The prow on Broadway','Flatiron District',-276.03345,-2297.16459,3.11008,.29271,58)
   start('flatiron-cups','Flatiron · Paper City','Flatiron District',-269.05036,-2289.83905,-2.2356,.3,65)
   start('flatiron-tables','Flatiron · Plaza tables','Flatiron District',-263.370854,-2296.244793,2.764253,.016,67)
   start('flatiron-counter','Flatiron · Plaza café','Flatiron District',-259.742738,-2283.471158,1.905253,-.057,67)
   for(const [id,label,...pose] of [
     ["fuller","175 Fifth Avenue",-284.584,-2255.755,1.516,0.293,71],
     ["prow","Prow Art Space",-285.305,-2285.669,1.569,0.14,72],
     ["ironpoint","Flatiron · 23rd Street",-290.924,-2324.773,2.813,0.51,72]
   ])start(id,label,"Flatiron District",...pose)
 }
 if(sites.stpaul&&window.StPaulNave?.build){
   const chapel=(id,name,x,z,h,a,b,f)=>groundStart('stpaul',id,'St. Paul’s Chapel · '+name,'Financial District',x,z,h,a,b,f)
   chapel('st-pauls-door','West door',-26.993,-.161,10.304,1.577,.242,68)
   if(window.StPaulGrounds?.paths){
     const garden=(id,name,x,z,h,a,b,f)=>groundStart('stpaul',id,'St. Paul’s · '+name,'Financial District',x,z,h,a,b,f,'streets')
     garden('bell-of-hope','Bell of Hope',-28.718,-.193,10.274,-1.564,-.139,63)
     garden('st-pauls-west','West porch',-35.643,8.701,10.274,1.132,.325,72)
     garden('st-pauls-broadway','Broadway entrance',28.020,-15.39,10.23594,-2.635,.403,67)
     garden('st-pauls-bell-tower','Bell tower',-57.117,-8.895,8.6584,1.76,.41,73)
     chapel('st-pauls-remembrance','Hall of Remembrance',-14.338,9.185,10.318,.034,.111,69)
   }
   chapel('st-pauls-nave','Nave',-11.89,-.081,10.318,1.577,.229,78)
   chapel('st-pauls-organ','Organ',10.016,.071,10.318,-1.564,.226,81)
 }
 if(sites.trinity){
   if(window.TrinityNave?.build){
     groundStart('trinity','trinity-astor','Trinity Church · Astor doors','Financial District',3,35.92,.298,0,.354,78,'streets')
     groundStart('trinity','trinity-organ','Trinity Church · Organ','Financial District',3.45,-8.332,.894,3.142,.211,68)
     groundStart('trinity','trinity-chancel','Trinity Church · Chancel','Financial District',3.45,-8.974,.894,0,.366,74)
     groundStart('trinity','trinity-vault','Trinity Church · Vault','Financial District',3.521,1.046,.894,1.542,.733,82)
   }
   for(const [id,label,...pose] of [
     ["trinity-nave","Trinity Church · Nave",119.727,1860.213,-1.586,0.249,78,"inside"],
     ["trinity-doors","Trinity Church · Broadway doors",145.724,1859.829,-1.586,0.265,72]
   ])start(id,label,"Financial District",...pose)
 }
 if(sites.bethesda){
   for(const [id,label,...pose] of [
     ["bow-lake","Bow Bridge · The Lake",-1080.6,-6268.61,0.142,0.008,48],
     ["bow-approach","Bow Bridge · Approach",-1050.78,-6304,-1.109,0.017,64],
     ["bethesda-arcade","Bethesda Terrace · Arcade",-904.2,-6168.25,-0.281,0.19,71],
     ["bethesda-tiles","Bethesda Terrace · Minton ceiling",-900.33,-6157.6,-.3179,.103,70]
   ])start(id,label,"Central Park",...pose)
 }
 if(sites.brooklyn){
   start('centre-crosswalk','Brooklyn Bridge · Centre Street','Civic Center',351.4961,1110.6124,1.8169,.06,67)
   start('bridge-lantern','Brooklyn Bridge · Lanterns','East River',974.2729,1262.3688,1.8389,.155,53,'streets',33.5445)
   start('bridge-arches','Brooklyn Bridge · Gothic arches','East River',1105.3627,1294.6264,1.8309,.438,72,'streets',41.8236)
   start('bridge-plaques','Brooklyn Bridge · Plaques','East River',1125.8128,1299.4048,1.8229,.041,64,'streets',42.5741)
   start('bridge-manhattan','Brooklyn Bridge · Looking to Manhattan','East River',1261.715,1333.0329,4.9449,.112,58,'streets',44.7815)
   start('bridge-brooklyn','Brooklyn Bridge · Looking to Brooklyn','East River',1482.373,1386.3177,1.8269,.153,52,'streets',44.7487)
 }
 if(sites.brooklyn)start('bridge-lookout','Brooklyn Bridge · Manhattan tower','East River',1149.015,1309.783,3.462,.237,72,'streets',43.455-k.height(1149.015,1309.783))
 if(sites.met){
   start('met-doors','The Met · Bronze doors','Museum Mile',-619.723786,-7045.356935,-1.8143,.071,65)
   start('met-steps','The Met · Fifth Avenue steps','Museum Mile',-605.4951,-7044.7079,-1.633543,.274,74)
   start('met-fountains','The Met · Plaza fountains','Museum Mile',-605.1346,-7086.81334,-2.24454,.082,74)
   if(window.MetHall){
     start('met-balcony','The Met · Great Hall balcony','Museum Mile',-643.011344,-7015.084105,-.062747,-.107,43,'inside',37.056-k.height(-643.011344,-7015.084105))
     start('met-guide','The Met · Information desk','Museum Mile',-641.659109,-7037.736475,-.597543,.126,64,'inside')
     start('met-tiepolo','The Met · The Triumph of Marius','Museum Mile',-679.853465,-7040.036008,-1.633543,.242,69,'inside',37.056-k.height(-679.853465,-7040.036008))
     start('met-flowers','The Met · Great Hall flowers','Museum Mile',-644.144618,-7027.220927,-.003543,.217,69,'inside')
     start('met-gallery','The Met · European Paintings','Museum Mile',-682.23594,-7054.11432,.83446,.035,74,'inside',37.056-k.height(-682.23594,-7054.11432))
     start('met-venetian','The Met · Venetian gallery','Museum Mile',-669.18265,-7026.30811,2.51964,.022,74,'inside',37.056-k.height(-669.18265,-7026.30811))
     start('harvesters','The Harvesters','The Met',-667.41983,-7062.6151,1.50805,0,62,'inside',37.056-k.height(-667.41983,-7062.6151))
   }
 }
 if(sites.fortySecond){
   start('bryant-waffles','Wafels & Dinges','Bryant Park',-675.66,-3765.57,-.29,.138,69)
   start('bryant-bakery','Breads Bakery','Bryant Park',-668.91,-3773.87,-.297,.084,69)
 }
 if(sites.seaGlass){
   start('seaglass','SeaGlass Carousel','The Battery',251.9,2555.85,.04,.172,74)
   start('battery-bosque','Battery Bosque','The Battery',239,2610,.27,.077,69)
 }
 if(sites.library){
   if(window.BryantDining){
     const grill=(id,label,x,z,a,b,f,y)=>groundStart('library','bryant-'+id,label,'Bryant Park',x,z,y,a,b,f,id==='grill'?'streets':'inside')
     grill('grill','Bryant Park Grill',-47.653,-66.131,2.399,.231,67,.042)
     grill('dining','Grill · Main dining room',-36.694,-56.984,1.529,.102,67,1.404)
     grill('bar','Bryant Park Grill · Bar',-43.374,-58.711,2.478,.095,68,1.404)
     grill('stairs','Grill · Terrace stairs',-38.141,-59.386,3.133,.194,67,1.404)
     grill('roof','Grill · Rooftop',-29.249,-55.363,1.573,.066,68,6.429)
     grill('rooftop-bar','Grill · Rooftop bar',-40.517,-51.526,-.848,.016,67,6.429)
     grill('reception','Grill · Reception',-19.204,-55.371,-1.455,.069,68,6.429)
   }else{
     start('bryant-grill','Bryant Park Grill','Bryant Park',-527.7457,-3692.5021,1.89,0.16,81)
     start('bryant-bar','Bryant Park Grill · Bar','Bryant Park',-521.8181,-3691.1311,1.863,0.012,74,'inside')
   }
   start('bryant-cafe','Bryant Park Café','Bryant Park',-531.2517,-3763.9328,2.044,0.085,76)
   start('bryant-monument','William Cullen Bryant Memorial','Bryant Park',-530.6907,-3727.0955,1.68805,0.227,63)
   start('bryant-picnic','The Lawn · Lunch break','Bryant Park',-599.7218,-3721.7564,-0.05354,-0.18,67)
   start('bryant-chess','Chess and the Reading Room','Bryant Park',-570.8389,-3769.6618,-1.66354,-0.085,65)
   start('bryant-garden','Perennial border','Bryant Park',-599.2488,-3759.36,-1.92354,-0.11,69)
   start('bryant-fountain','Lowell Memorial Fountain','Bryant Park',-664.7077,-3716.7816,1.45646,-0.04,66)
   start('library-stair','Library · Marble stair','New York Public Library',-439.52755,-3735.32814,-.06654,.365,74,'inside')
   start('rose-delivery','Rose Main Reading Room · Clock','New York Public Library',-484.74565,-3727.97826,-1.63354,.26,74,'inside')
   start('astor-hall','Astor Hall','New York Public Library',-433.157,-3731.22,-1.63354,.255,78,'inside')
   start('bill-blass','Bill Blass Public Catalog Room','New York Public Library',-457.11015,-3729.71457,-1.63354,.206,77,'inside')
 }
 if(sites.lincoln){
   add('opera-house','Metropolitan Opera House','lincoln',-35,-14,0,-2,.341,70)
   add('geffen','David Geffen Hall','lincoln',4,-11,0,-.167,.237,70)
   add('lefrak','LeFrak Lobby','lincoln',0,-30.2,0,0,.04,69)
   add('geffen-studio','Sidewalk Studio','lincoln',40,-111,0,-2.366,.205,67)
   add('music-wall','Lincoln Center · West 65th Street','lincoln',-1,-126.5,0,Math.PI,.386,74)
 }
 if(sites.lincoln)add('revson','Revson Fountain','lincoln',9.7,4.2,0,-1.16,.119,69)
 if(sites.lincoln)add('hearst-plaza','Hearst Plaza · Milstein Pool','lincoln',-39.352,-55.67,0,-1.146,.088,66)
 if(sites.deutscheBankCenter?.atrium){
   add('shops-entrance','The Shops at Columbus Circle','deutscheBankCenter',-49.08,1.35,0,-1.626,.265,68)
   add('shops-atrium','Columbus Circle · Atrium','deutscheBankCenter',-72.6,-2.32,0,-1.443,.332,73)
   add('shops-gallery','Columbus Circle · Gallery','deutscheBankCenter',-93.7,.35,0,1.572,-.135,67)
   for(const id of ['shops-entrance','shops-atrium','shops-gallery'])regions[id]='Columbus Circle'
   groups.inside.add('shops-atrium')
   groups.inside.add('shops-gallery')
   if(places['shops-gallery'])places['shops-gallery'][7]=6.422
 }
 if(sites.columbus){
   start('merchants-gate','Maine Monument · Merchants’ Gate','Central Park',-1290.37045,-5177.750169,0.609253,0.249,61)
   add('columbus-fountains','Columbus Circle · Cascades','columbus',13.84,-2.39,0,.265,-.117,68)
   add('columbus-seats','Columbus Circle · Plaza seats','columbus',-6.86,-8.22,0,.825,-.203,67)
 }
 if(window.CityPicnics)start('meadow-skyline','Sheep Meadow · Midtown skyline','Central Park',-1068,-5844,2.96,.015,58)
 if(window.CityPicnics)start('sheep-meadow','Sheep Meadow','Central Park',-1065.4168,-5790.3347,-.536,-.332,67)
 if(sites.madisonSquare){
   start('madison-fountain','Southern Fountain','Madison Square Park',-221.4183,-2378.6937,1.4743,.066,63)
   start('reflecting-pool','Reflecting Pool','Madison Square Park',-227.191,-2476.468,.103,-.128,64)
   start('madison-park-air','Madison Square Park · The Oval','Flatiron District',-215.46,-2367.59,-.05975,-.85,67,'air',91)
   if(window.CityPicnics)start('madison-picnic','Picnic on the Oval','Madison Square Park',-227.3249,-2458.9576,-.80275,-.365,67)
   start('madison-oval','The Oval','Madison Square Park',-244.549624,-2431.89193,1.30725,-0.053,68)
   start('madison-gardens','Hydrangea walk','Madison Square Park',-205.686,-2387.441,0.547,-0.18,65)
   start('madison-gravel','Madison Square · Gravel and roots','Madison Square Park',-201.95,-2362.06,-.979,-.315,67)
   start('shack-trees','Shake Shack · String lights','Madison Square Park',-201.48,-2358.44,-.41,.77,58)
   start('shack','Shake Shack','Madison Square Park',-203.1757,-2353.7591,0.7793,0.115,54)
   start('shack-pickup','Shake Shack · Pick-up window','Madison Square Park',-194.217345,-2360.671805,.709253,-.318,77)
   start('shack-register','Shake Shack · At the till','Madison Square Park',-196.232372,-2362.293106,.877253,-.062,71)
   start('shack-gravel','Shake Shack · Café court','Madison Square Park',-215.7,-2355.2,1.2,-.064,47)
   start('shack-tables','Shake Shack · From the tables','Madison Square Park',-199.88853,-2348.95992,.489253,.026,62)
   start('shack-counter','Shake Shack · Order window','Madison Square Park',-197.8344,-2361.3646,0.7493,0.118,76)
   start('fountain-close','Southern Fountain · Basin','Madison Square Park',-211.1213,-2373.4831,-0.07375,0.153,66)
   start('jemmy','Jemmy’s Dog Run','Madison Square Park',-287.2764,-2443.736,1.508,-0.16,59)
   start('farragut','Admiral Farragut Monument','Madison Square Park',-228.7015,-2493.6572,-0.0679,0.1448,63)
   start('seward','William H. Seward Monument','Madison Square Park',-240.526,-2335.9554,0.7227,0.1196,63)
   start('conkling','Roscoe Conkling Monument','Madison Square Park',-157.7157,-2332.331,-0.9077,0.1479,63)
   start('madison-entrance','Northwest gardens','Madison Square Park',-264.913,-2516.782,1.137,-0.09,68)
   start('worth','Worth Monument','Flatiron District',-318.8053,-2433.6391,-0.3311,0.4065,71)
   start('flatiron-cafe','Broadway café tables','Flatiron District',-282.44501,-2346.10686,-0.08075,-0.21,55)
 }
 if(sites.subway){
   start('canal-j','Canal Street · J platform','Chinatown',371.601,375.7256,-.0255,.0483,64,'inside',-7.89)
   start('canal-mezzanine','Canal Street · Mezzanine','Chinatown',357.8853,388.4822,1.5446,-.016,69,'inside',-3.73)
 }
 // Elevated starts use the same local datum as the landmark walking
 // surface. go() takes an offset against terrain at the *destination*.
 function terrace(site,id,label,area,x,z,y,a,p,fov){
   const owner=k.world.marks.places.find(o=>o.name===site)
   if(owner)start(id,label,area,x,z,a,p,fov,'inside',owner.Y+y-(k.height?.(x,z)||0))
 }
 if(sites.empire?.lifts){
   start('empire-entrance','Empire State · Observatory entrance','Midtown South',-489.418,-3158.418,3.07873,.13,70)
   terrace('empire','empire86','Empire State · 86th floor','Empire State Building',-413.1298,-3137.9328,320.06,-.78027,-.11,66)
   terrace('empire','empire102','Empire State · 102nd floor','Empire State Building',-428.574,-3130.205,381,.86473,-.11,71)
 }
 if(sites.rockefeller?.lifts){
   const area='Rockefeller Center'
   terrace('rockefeller','topoftherock','Top of the Rock · South',area,-612.5028,-4404.1234,254.52,2.9533,-.177,63)
   terrace('rockefeller','rocknorth','Top of the Rock · Central Park',area,-621.5397,-4408.4152,254.52,-.1077,-.178,71)
   start('30rock-plaza','30 Rock · Wisdom and Light',area,-545.53748,-4410.76559,-1.6327466,.472,69)
   terrace('rockefeller','rock69','Top of the Rock · Glass terrace',area,-615.99294,-4398.75401,250.81,2.59725,-.13,71)
   terrace('rockefeller','rock67','Top of the Rock · 67th floor',area,-626.918,-4411.7926,245.66,1.5873,.018,73)
   terrace('rockefeller','rocklift','30 Rock · Elevators',area,-626.239,-4411.8353,.116,-1.6337,.336,75)
 }
 if(sites.empire){
   start('empire-lobby','Empire State · Fifth Avenue lobby','Midtown South',-368.3998,-3131.8367,-1.6341,.183,69,'inside')
   start('empire-model','Empire State · Visitor Center','Midtown South',-486.2722,-3143.2327,1.5075,.204,68,'inside')
   start('empire-34','20 West 34th Street','Midtown South',-489.5465,-3159.6455,3.0783,.147,72)
 }
 if(sites.rockefeller?.walk){
   start('30rock-air','30 Rockefeller Plaza · Crown','Rockefeller Center',-496.8339,-4161.8597,-.4107,-.177,54,'air',286)
   start('30rock-lobby','30 Rockefeller Plaza · Lobby','Rockefeller Center',-565.5712,-4409.3025,-1.6335,.212,77,'inside')
   start('30rock-50','30 Rockefeller Plaza · 50th Street','Rockefeller Center',-638.6752,-4441.4157,3.0788,.18,76)
 }
 if(sites.rockefellerPlaza){
   start('skate','Ice skating · Timed laps','Rockefeller Center',-515.77136,-4413.19688,-.06275,-.06,68,'streets',17.657-k.height(-515.77136,-4413.19688))
   start('rink','The Rink','Rockefeller Center',-519.664,-4412.792,-1.624,.085,60,'streets',17.657-k.height(-519.664,-4412.792))
   start('prometheus','Prometheus','Rockefeller Center',-511.889,-4413.441,-1.63354,-.084,64)
 }
 if(sites.oneworld?.lifts?.length){
   const tower=k.world.marks.places.find(s=>s.name==='oneworld')
   if(tower){
     const [x,z]=tower.toWorld(0,-31.24),[a,b]=tower.toWorld(-43.4,0)
     start('oneworld100','One World Observatory · North windows','World Trade Center',x,z,.09-tower.b.ry,-.318,69,'inside',tower.Y+382.2192-k.height(x,z))
     for(const [id,name,u,v,yaw,pitch,fov] of [
       ['sky-portal','One World · Sky Portal',-14,-1.85,-1.637,.051,77],
       ['city-pulse','One World · City Pulse',0,18,3.12,.052,69],
       ['oneworld-arrival','One World · Level 100',0,-14.06,.008,-.058,69],
       ['sky-traffic','Sky Portal · West Street below',-20.6,-.126,.01,-1.42,76]
     ]){
       const [p,q]=tower.toWorld(u,v)
       start(id,name,'One World Observatory',p,q,yaw-tower.b.ry,pitch,fov,'inside',tower.Y+382.2192-k.height(p,q))
     }
     start('oneworld-entry','One World Observatory · Lobby entrance','World Trade Center',a,b,1.5708-tower.b.ry,.17,60)
   }
 }
 if(sites.oculus)start('oculus-plaza','The Oculus · East plaza','World Trade Center',-122.7073,1472.3725,2.07574,.34,68)
 if(sites.hudson){
   const m=k.world.marks.places.find(v=>v.name==='hudson')
   const x=-1921.667624669,z=-2878.565031912
   if(m&&m.p.lifts?.length){
     const deck=(id,title,u,v,a,p,f,h)=>start(id,title,'Hudson Yards',u,v,a,p,f,'streets',m.Y+h-k.height(u,v))
     deck('the-shed','The Shed · From the High Line',-1903.98889,-2777.39449,-.89175,.298,72,8.8)
     deck('mccourt','The McCourt · Plaza',-1894.51622,-2810.02269,-1.62375,.448,74,.102)
     if(m.p.edgeEast)groundStart('hudson','edge','Edge · Skyline Steps','Hudson Yards',155.841,-78.453,347.355464,1.963,-.209,72,'streets')
     else deck('edge','Edge · Skyline Steps',-1804.44312,-2946.75984,2.09025,-.231,72,347.91153)
     if(m.p.edgeEast)groundStart('hudson','edge-glass','Edge · At the glass','Hudson Yards',175.382,-55.639,344.73,-1.099,.146,69,'streets')
     deck('edge-entrance','The Shops · Edge entrance',-1870.43909,-2890.95864,1.46907,.21,69,.116)
   }
   if(m)start('vessel-inside','Vessel · Blue oculus','Hudson Yards',x,z,2.61484608,.71,72,'streets',m.Y+1.152-k.height(x,z))
 }
 if(sites.bethesda)start('mall-landing','The Mall · Terrace steps','Central Park',-893.183,-6130.054,-.281,.041,57)
 if(sites.timesPlaza){
   start('theater-row','42nd Street · Looking west','Theater District',-1021,-3776,3.913,.272,66)
   start('lyric-entry','Lyric Theatre · Entrance','West 42nd Street',-1052,-3776,6.223,.313,54)
   start('new-42','New 42 Studios · Light fins','West 42nd Street',-1102,-3765,6.223,.552,75)
   start('new-victory','New Victory Theater · Main entry','West 42nd Street',-1040.1,-3773,6.223,.369,64)
   start('victory-stairs','New Victory Theater · Brownstone steps','West 42nd Street',-1026.15,-3787,4.953,.359,71)
   start('five-times','Five Times Square · Seventh Avenue','Times Square',-967.25,-3787.3,3.886,.377,64)
   start('seven-times','Seven Times Square · Subway entrance','Times Square',-931,-3782,3.56,.148,63)
   start('times-41','West 41st Street · Looking north','Times Square',-972.3,-3686.3,5.392,.33,72)
   start('times-plaza','Broadway · Pedestrian plaza','Times Square',-964.84,-3934.28,3.067,.397,70)
   start('times-booth','The recruiting station','Times Square',-955.83,-3897.77,3.213,.235,72)
   start('times-high','Times Square · Above the lights','Midtown',-962.58,-3941.43,3.08,-.666,71,'air',57)
 }
 if(window.CityHorizon){
   start('st-george-ferry','St. George · Approaching the slips','New York Harbor',-338,10512,-2.585,.066,65,'air',10)
   start('st-george-air','St. George · Terminal','New York Harbor',-153,10178,-2.58,-.32,62,'air',128)
 }
 if(sites.pierA){
   start('pier-a','Pier A · Clock tower','The Battery',-38,2415,-2.306,.336,79)
   start('north-river','Pier A · North River','The Battery',-82,2471,-2.019,.114,75)
   start('battery-promenade','Harbor promenade','The Battery',99,2594,1.863,.063,73)
   start('liberty-boarding','Liberty Island · Departure pavilion','The Battery',30,2528,-2.58,.022,74)
 }
 if(sites.ellis){
   start('ellis-landing','Ellis Island · Museum landing','New York Harbor',-1325.1111,4001.0544,.206034,.191,60,'streets',.077)
   start('ellis-basin','Ellis Island · Ferry basin','New York Harbor',-1185.209,4066.050,-1.27347,.021,64,'air',5)
   start('ellis-slip','Ellis Island · Looking inland','New York Harbor',-1287.782,4043.592,-.3526,.02355,56,'air',7)
 }
 if(sites.whitehall){
   start('whitehall-departures','Whitehall · Door 2','Financial District',472.547841,2571.556428,2.372108,.052,59,'inside',5.07)
   start('whitehall-stairs','Whitehall · Stair hall','Financial District',433.406895,2521.758331,2.572701,.276,71,'inside',.064)
   start('whitehall-hall','Whitehall · Waiting room','Financial District',450.377415,2547.928114,2.413701,.047,68,'inside',5.07)
   start('whitehall-slip','Whitehall · Ferry gates','Financial District',483.148776,2585.703978,2.504701,-.083,69,'inside',5.07)
   start('whitehall-skyline','Whitehall · Looking back at Manhattan','Financial District',444.701405,2544.108479,-.464892,.097,68,'inside',5.07)
 }
 for(const record of window.CityBusStarts||[])start(...record)
 for(const record of window.CityBikeStarts||[])start(...record)
 if(sites.liberty){
   start('liberty-harbor','Liberty Island · Lower Manhattan panorama','Liberty Island',-1105.246,4981.995,.3513,.0456,16.42,'air',5.92)
   if(sites.liberty.lifts?.length&&window.LibertyAscent){
     const stop=(id,title,x,z,y,yaw,pitch,f,kind)=>groundStart('liberty',id,title,'Liberty Island',x,z,y,yaw,pitch,f,kind)
     stop('liberty-arrival','Liberty Island · Arrival plaza',-112.21,-177.49,.079,1.571,.039,73,'streets')
     stop('liberty-mall','Liberty Island · Mall',8.449,-93.757,.079,3.235,.199,72,'streets')
     stop('liberty-diadem','Crown · Interior',-.555517,-1.695496,77.779,3.269593,-.033,78)
     stop('liberty-skyline','6P · Harbor panorama',7.583,1.248,41.21,1.32,.044,47,'streets')
     const [up,down]=LibertyAscent.helix()
     const helix=(id,title,way,pitch)=>{
       const [x,y,z]=way[0],[a,,b]=way[1]
       stop(id,title,x,z,y,Math.atan2(a-x,z-b),pitch,72)
     }
     helix('crown-stairs','Statue of Liberty · Climb to the crown',up,.226)
     helix('crown-return','Statue of Liberty · Return stairs',down,-.253)
     for(const [j,v] of LibertyAscent.scopes.entries()){
       stop(j?'pedestal-view':'liberty-crown',j?'6P · Ellis Island view':'Crown · Lower Manhattan view',v.x,v.z,v.y,v.yaw,v.pitch,65,j?'streets':'inside')
     }
     const lift=LibertyAscent.lifts[0]
     stop('liberty-elevator','Statue of Liberty · Pedestal elevator',lift.x+.795,lift.z,lift.y,-1.571,.02,72)
   }
   start('liberty-entrance','Liberty · Entrance','Liberty Island',-1130.322,5068.508,1.99,.375,64)
   start('ferry-skyline','Lower Manhattan · Ferry view','New York Harbor',-339.925147,3439.361601,.1962,.087,23.68,'air',6.45)
   start('harbor-skyline','Fort Wood · Lower Manhattan','Liberty Island',-1046.279,5105.935,.322,.043,24)
   start('fort-wood','Fort Wood · Terreplein','Liberty Island',-1046.279,5105.935,-1.152,.681,73)
   start('liberty-pedestal','Liberty · Pedestal','Liberty Island',-1072.587,5106.776,-.42,1.02,81)
   start('liberty-statue','Statue of Liberty · Figure and drapery','Liberty Island',-1013.97775,5087.47972,-1.6488,.16244,60,'air',49)
   start('liberty-face','Liberty · Crown','Liberty Island',-1067.276,5099.004,-1.045,-.028,41,'air',79)
   start('liberty-flame','Liberty · The torch','Liberty Island',-1068.411,5101.553,-1.406,-.1,55,'air',90)
 }
 if(sites.liberty)start('liberty-terrace','Statue of Liberty Museum · Rooftop','Liberty Island',-1285.93346,5012.34591,1.91,.18,57,'streets',7.711)
 if(sites.mottCanal){
   start('mott-west','Mott Street · West storefronts','Chinatown',605.08,416.2,-1.71,.02,65)
   start('mott-stalls','Mott Street · Shops and stalls','Chinatown',608.04,431.64,-1.71,.01,66)
   start('mott-east','Mott Street · East storefronts','Chinatown',613.3,429.85,1.44,.02,65)
 }
 if(sites.katz)start('pastrami','Katz’s · Service counter','Lower East Side',1014.604,-601.468,4.108,-.204,72,'inside')
 if(sites.russ)start('lox','Russ & Daughters · Fish case','Lower East Side',932.548,-592.696,4.178,-.232,72,'inside')
 if(sites.russ)start('russ-counter','Russ & Daughters · Counter','Lower East Side',932.275,-594.101,2.941,-.164,75,'inside')
 if(sites.one57)start('one57-street','One57 · Arrivals','West 57th Street',-944.6486,-4992.7226,-.98975,.25,64)
 if(sites.central){
   const terminal=k.world.marks.places.find(site=>site.name==='central')
   if(terminal){
     const [x,z]=terminal.toWorld(.21,115)
     start('gct-mercury','Glory of Commerce · Mercury','Grand Central',x,z,-.002-terminal.b.ry,.004,12.7,'air',terminal.Y+41.095)
   }
   if(terminal&&window.CentralArcade){
     const [x,z]=terminal.toWorld(-49.77,64.32)
     start('vanderbilt-eagle','Grand Central · Vanderbilt Eagle','Vanderbilt Avenue',x,z,.76-terminal.b.ry,.31,68)
     const [u,v]=terminal.toWorld(-40.28,54.3)
     start('shuttle-passage','Shuttle Passage · Vanderbilt doors','Grand Central',u,v,.51-terminal.b.ry,.024,70,'inside',terminal.Y+.054-k.height(u,v))
   }
   if(terminal&&window.WhisperingGallery){
     for(const [id,title,u,v,floor,yaw,pitch,fov] of [
       ...window.DiningConcourse?[
         ['dining-concourse','Dining Concourse',0,2.93,-5.244,0,.018,66],
         ['dining-tracks','Lower tracks',2.7,-19.39,-5.244,Math.PI/2,.027,65]
       ]:[],
       ['whispering-gallery','Whispering Gallery',10.85,16.7,-3.605,-Math.PI/2,-.09,63],
       ['oyster-bar','Grand Central Oyster Bar',0,17.64,-4.585,Math.PI,.06,65],
       ['oyster-ramps','Oyster Bar · East ramp',22,16.7,-1.30,-Math.PI/2,.237,71]
     ]){
       const [x,z]=terminal.toWorld(u,v)
       start(id,title,'Grand Central',x,z,yaw-terminal.b.ry,pitch,fov,'inside',terminal.Y+floor-(k.height?.(x,z)||0))
     }
   }
   start('gct-clock','Grand Central · Information booth','Grand Central',-81.464,-3918.948,-.684,.241,58,'inside')
   start('gct-bridge','Park Avenue Viaduct','Grand Central',-102.813,-3835.967,1.497,.109,63)
   start('gct-apple','Grand Central · East balcony','Grand Central',-45.512,-3912.712,-.104,-.1,69,'inside')
 }
 if(sites.schomburg)start('schomburg-corner','Schomburg Center · 135th Street','Harlem',-1188.7143,-11320.9425,-.82784,.241,74)
 if(sites.westEnd||Object.keys(sites).some(key=>key.startsWith('westEnd')))start('minuth','West 87th Street · Minuth row','Upper West Side',-2375,-7347,.658,.30,76)
 if(sites.nyse){
   start('integrity','Integrity · NYSE pediment','Wall Street',272.30779,1917.21266,-1.702,-.155,68,'air',43.1)
   for(const [id,label,...pose] of [
     ["broad-plaza","Broad Street · Plaza",269,1937,-0.071,0.137,70],
     ["hamilton-memorial","Alexander Hamilton Memorial",109.2267,1887.3704,-3.01,0.27,76],
     ["nyse-portico","New York Stock Exchange · Portico",275,1889,-2.17,0.36,82]
   ])start(id,label,"Financial District",...pose)
 }
 if(sites.strivers){
   start('strivers-steps','West 138th Street · Front steps','Harlem',-1643,-11531,.38,.094,62)
   start('astor-row','Astor Row','Harlem',-991,-10919,3.554,.192,74)
   start('astor-porch','West 130th Street · Porches','Harlem',-938,-10915,2.495,.149,72)
   start('west-134','West 134th Street','Harlem',-1655,-11196,.754,.196,72)
 }
 if(sites.alphaB5){
   start('st-george-arches','St. George · Arches','East Village',488,-1098,-2.74,.495,68)
   start('charlie-parker','Charlie Parker Residence','East Village',1272,-1338,1.516,.442,69)
   start('east-tenth','East 10th Street Historic District','East Village',1103,-1357,.84,.18,66)
   start('renwick','Renwick Triangle','East Village',478,-1269,.562,.196,69)
 }
 if(places.doyers||sites.mottBayard){
   start('bayard-optical','Mott Street Optical','Chinatown',638.84,520.862,-.367,.149,70)
   start('pell-salons','Pell Street · Barber shops','Chinatown',694.747,582.637,-1.83,.225,65)
   start('mott-restaurants','Big Wong · Mott Street','Chinatown',613.20,461.99,-1.681,.22,64)
 }
 if(window.Downtown){
   for(const [id,label,...pose] of [
     ["warren-arch","73 Warren Street",-171.5,1093.7,-3.01,0.46,76],
     ["murray-lofts","41 Murray Street",-43,1171,0.44,0.54,78]
   ])start(id,label,"Tribeca",...pose)
 }
 if(window.Downtown){
   for(const [id,label,...pose] of [
     ["tribeca-green","325 North End Avenue",-603,1117,-2.24,0.72,73]
   ])start(id,label,"Battery Park City",...pose)
 }
 if(window.Downtown){
   for(const [id,label,...pose] of [
     ["maiden-lane","14 Maiden Lane",233,1593,-2.61,0.62,74]
   ])start(id,label,"Financial District",...pose)
 }
 if(sites.guggenheim)start('guggenheim-ramp','Guggenheim · Upper spiral','Guggenheim Museum',-591.337,-7580.976,2.56,-.13,72,'inside',18.722)
 if(sites.chelseaWest104){
   for(const [id,label,...pose] of [
     ["fifth-loggias","277 Fifth Avenue · Loggias",-329,-2765,0.47,0.11,63,"air",168],
     ["fifth-sash","259 Fifth Avenue · Spandrels",-318,-2758,1.46,0.87,76,"air",16.7]
   ])start(id,label,"Midtown",...pose)
 }
 if(sites.flatiron){
   start('flatiron-lobby','Flatiron · Elevator lobby','Flatiron District',-270.77524,-2256.83327,1.4514,.17,66,'inside')
   start('flatiron-fifth','Flatiron · Fifth Avenue entrance','Flatiron District',-281.745,-2255.347,1.381,.276,69)
 }
 if(sites.patrick){
   start('st-patricks-nave','St. Patrick’s · Nave','Fifth Avenue',-393.3324,-4500.401,1.50805,.315,74,'inside')
   start('patrick-organ','St. Patrick’s · Organ loft','Fifth Avenue',-366.0262,-4502.1167,4.64964,.39,73,'inside')
   start('patrick-altar','St. Patrick’s · Sanctuary','Fifth Avenue',-353.441,-4502.9074,1.50805,.508,77,'inside')
 }
 if(sites.greatLawn)start('softball','Great Lawn · Softball','Central Park',-979.008,-7179.0246,2.53,-.082,59)
 if(sites.bethesda)start('bethesda-overlook','Bethesda Terrace · Upper overlook','Central Park',-905.205,-6171.720,-.277,-.079,22,'streets',23.36-k.height(-905.205,-6171.720))
 if(sites.bethesda)start('bethesda-gallery','Bethesda · Rear arcade','Central Park',-898.381,-6148.069,-.281,.016,53)
 start('fifth-cabs','Fifth Avenue · Traffic','Midtown',-405.5,-4105,3.03,0,64)
 if(sites.reservoir){
   start('west-cherries','Reservoir · West Bank cherries','Central Park',-1339.85,-7565.64,-.585,.066,58)
   add('reservoir-south','Reservoir · Midtown skyline','reservoir',23,-316.5,0,-3.00625,.027,21)
   add('reservoir-birds','Reservoir · North shore mallards','reservoir',23,-315.96,0,-2.922,-.093,17)
   regions['reservoir-south']=regions['reservoir-birds']='Central Park'
 }
 if(sites.memorial){
   start('memorial-glade','Memorial Glade','Memorial plaza',-198.12095,1664.17663,1.48074,-.064,63)
   start('memorial-south','South Pool · Museum pavilion','Memorial plaza',-136.84847,1649.23176,-.13626,-.081,58)
   start('south-pool-corner','South Pool · West corner','Memorial plaza',-110.32984,1647.57839,-.84626,-.122,62)
   start('memorial-rose','North Pool · White rose','Memorial plaza',-198.2062,1551.2935,-.21526,-.426,51)
   start('memorial-grove','Memorial · Oak grove','Memorial plaza',-148.3174,1525.9847,-.2803,.02,57)
 }
 if(sites.bethesda){
   start('bethesda-garden','Bethesda · Water garden','Central Park',-919.724587,-6208.502662,-.056805,.034,56)
   start('bethesda-bloom','Bethesda · Lotus flowers','Central Park',-919.724587,-6208.502662,-.088543,-.25,45)
 }
 if(sites.bethesda)start('bethesda-angel','Bethesda · Angel of the Waters','Central Park',-916.041,-6209.272,-.281,.164,33)
 if(sites.timesPlaza){
   start('times-studio','1500 Broadway · Studio corner','Times Square',-970,-3951,2.222,.4,67)
   start('times-seventh','Seventh Avenue · South','Times Square',-972,-3905,3.448,.48,69)
   start('amc-east','Empire Theatre · Looking east','Theater District',-1208,-3763,1.397,.197,64)
   start('e-walk','E Walk · West 42nd Street','Theater District',-1119,-3770,5.524,.363,65)
   start('regal-42','Regal · Marquee','Theater District',-1176,-3763,6.231,.328,64)
   start('eighth-led','Eighth Avenue · West 42nd Street','Theater District',-1243,-3768,.298,.416,66)
   start('times-tables','Broadway · Red tables','Times Square',-955.47,-3916.72,2.343,-.162,58)
   start('times-benches','Broadway · Pedestrian plaza','Times Square',-957.1,-3933.94,-2.691,-.158,59)
   start('times-45','West 45th · Times Square','Times Square',-976.55,-4005.53,3.04,.31,49)
 }
 if(sites.belvedere){
   add('belvedere','Belvedere Castle','belvedere',-48,18.7,0,1.48,.264,53)
   add('turtle-pond','Turtle Pond','belvedere',-14,-67,0,-2.99,.146,54)
   add('delacorte','Delacorte Theater','belvedere',-93,-106,0,2.42,.145,69)
   add('shakespeare','Shakespeare Garden','belvedere',-115,14,0,-1.77,-.22,64)
   add('great-lawn','The Great Lawn','belvedere',74,-394,0,-2.97,.054,44)
   for(const id of ['belvedere','turtle-pond','delacorte','shakespeare','great-lawn'])regions[id]='Central Park'
 }
 if(sites.hellsKitchen){
   add('birdland','Birdland Jazz Club','hk44A',53.5,-3.7,0,-.39,.14,66)
   add('jazz','Birdland · Cabaret','hk44A',52.5,-13.2,0,-.343,.069,66)
   add('galaxy','Galaxy Diner','hk46B',124,-12,0,-1.57,0,66)
   add('restaurant-row','Restaurant Row','hellsKitchen',-11,-6,0,-1.15,.14,70)
   add('hirschfeld','Al Hirschfeld Theatre','hk44A',73,-83,0,2.84,.33,70)
   add('ailey','Alvin Ailey Studios','hk56B',112,83,0,-.33,.34,66)
   for(const id of ['birdland','jazz','galaxy','restaurant-row','hirschfeld','ailey'])regions[id]='Hell’s Kitchen'
   groups.inside.add('jazz');groups.inside.add('galaxy')
 }
}

