'use strict'
// One catalog for the Activities panel and the map. Destinations use the
// regular journey path, including stream preparation and current-mode cleanup.
window.CityActivities=function(k,nav){
 const groups=['All','Transit','Rides','Jobs','Sports','City life','Shows','Views']
 const keys=['all','transit','rides','jobs','sports','life','shows','views']
 const shapes={
   rail:'M5 15V6q0-3 7-3t7 3v9q0 3-3 3H8q-3 0-3-3Zm0-9h14m-14 6h14M12 6v6m-4 3h1m6 0h1M9 18l-3 3m9-3 3 3M6 21h12',
   bus:'M4 17V6q0-3 8-3t8 3v11H4Zm0-10h16M4 13h16M6 17v3h2v-3m8 0v3h2v-3M7 15h1m8 0h1M2 9v2m20-2v2',
   boat:'M2 20q2.5-2 5 0 2.5 2 5 0 2.5-2 5 0 2.5 2 5 0M5 17l-2-5 9-3 9 3-2 5M6 11V5h12v6m-9-6V2h6v3m-3 4v8',
   lift:'M4 3h16v18H4ZM12 3v18M6.5 10 8 8l1.5 2m5 4 1.5 2 1.5-2',
   tram:'m2 7 20-5M12 5v4m-4 0h8q4 0 4 6t-4 6H8q-4 0-4-6t4-6Zm-4 7h16M9 9v7m6-7v7',
   row:'M2 13h20l-3 5H6zm5-7 10 14m-3-4 1-1 4 4-2 2Zm4-12-6 8',
   sail:'M3 17h18l-3 4H6ZM11 2v12H3Zm3 4v8h6Z',
   horse:'M4 21v-3l9-1-1-6-6 4-3-3 8-8V2l5 3q5 2 4 16ZM10 8h1',
   wheel:'M2 9l10-6 10 6H2Zm3 0v10m14-10v10M3 21h18M9 9v4m6-4v4m-8 0h10l-2 3H9Z',
   disc:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0Zm8 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM6 12a6 6 0 0 1 6-6m0 12a6 6 0 0 0 6-6',
   flag:'M7 18V3l11 4-11 4M4 17q-3 4 7 4t8-4m-5-2h.1',
   ball:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0ZM8 4q6 8 0 16m8-16q-6 8 0 16',
   cube:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',
   skyline:'M2 21h20M4 21V10h6v11M10 7h6v14m0-7h4v7M7 10V6m6 1V2',
   cafe:'M3 8h14v6q0 4-4 4H7q-4 0-4-4ZM17 9h2a3 3 0 1 1 0 6h-2M3 21h16M7 3v2m4-3v3',
   shop:'M3 8h18l-2-5H5Zm1 3v10h16V11m-11 10v-7h6v7M3 8a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0',
   book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1ZM12 6v14',
   music:'M8 17V6l12-3v12M8 9l12-3M8 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Zm12-2a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Z',
   theatre:'M3 5h18v15H3ZM3 5q0 8 6 8-5 0-6 7M21 5q0 8-6 8 5 0 6 7M2 2h20',
   view:'M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5M5 12q7-10 14 0-7 10-14 0Zm6 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0'
 }
 // [selector, name, location, key, action, search aliases]. Keep optional
 // providers out of the list if the corresponding scene is not installed.
 function list(){
   const cards=[],d=k.directory?.places||{},g=k.world,fl=g?.ferries
   const seats=new Set((nav.chairs?.()||[]).map(q=>q.code))
   function add(group,art,id,title,place,key,help,aliases='',ok=true){
     if(!ok)return
     cards.push({id,group,art,title,place,key,help,terms:[title,place,aliases,groups[keys.indexOf(group)],key].join(' ')})
   }
   const place=(group,art,id,...a)=>{if(d[id])add(group,art,id,...a)}
   function boat(code,i,title,where,river=false){
     const name='ride/'+code+'/'+i
     if(!fl?.routes||river&&!window.CityRiverDeck)return
     const route=fl.routes.concat(fl.riverRoutes||[]).find(x=>x.name===code)
     if(!route||route.offsets.length<=i)return
     add('transit','boat',name,title,where,'WASD',river?'Walk · C sit · E ashore':'Walk the deck · T ashore','ferry ferries boat cruise harbor water ships nyc')
   }
   function subway(id,title,where){
     if(k.subTrain&&window.CityRailRide)place('transit','J',id,title,where,'E','Board · WASD walk · C view','train trains rail metro subway local j line')
   }
   const bicycle=(id,title,location)=>{
     if(window.CityBikeRide&&g?.docks)place('rides','courier',id,title,location,'W','Pedal · B bell · E get off','bike cycle cycling bicycle bike share')
   }
   const job=(id,title,detail,help)=>{
     if(k.fares?.courses?.(id)?.length)add(id==='tour'?'rides':'jobs',id,id,title,detail,'',help,'routes missions job '+({courier:'cycle delivery cycling',tour:'yellow cab passenger sightseeing',taxi:'yellow cab passenger fare',trial:'race racing'}[id]||''))
   }
   // Mix types on the first screen, including immediate rides as well as
   // challenges which offer multiple starts.
   boat('liberty',3,'Liberty ferry','The Battery · Ellis & Liberty Islands')
   subway('platform','J train','Canal Street → Bowery')
   job('taxi','Taxi shift','Drive a yellow cab. Pick up fares and earn tips.','Choose a starting point')
   if(k.hoops)place('sports','cage','cage','Basketball','The Cage · West 4th Street','E','Join · hold Space to shoot','hoops basketball courts')
   if(k.tram)place('transit','tram','tram','Roosevelt Island Tram','Midtown → Roosevelt Island','T','Board · T exit','cable car aerial river tramway')
   job('courier','Bike courier','Deliver orders by bike across Manhattan.','Choose a route')
   if(window.CityMetroNorth)place('transit','rail','hudson-departure','Regional Rail','Grand Central → Harlem–125th St','E','Board · C change view','train trains commuter railroad hudson line')
   if(window.LoebRide)add('rides','row','ride/lake','Rowboat','The Lake · Central Park','Shift','Speed up · T dock','boat boats boathouse loeb rowing')
   if(k.rally)place('sports','pickleball','pickleball','Pickleball','Wollman Rink · Central Park','E','Join · Space to swing','paddle singles courts tennis')
   if(window.CityMotor)add('rides','taxi','drive/fifth','Drive Fifth Avenue','Start behind the wheel','WASD','Drive · C view · V exit','cars driving grand tourer gt nyc')
   place('life','ball','fetch','Play fetch','Dog run · Stuyvesant Square','E','Aim and throw the ball','dog tennis pets')
   if(window.CherryCarriage)add('rides','horse','ride/carriage','Horse carriage','Cherry Hill · Central Park','C','View · Shift trot · T exit','coach ride horses')
   boat('whitehall',0,'Staten Island Ferry','Whitehall · Upper Bay')
   if(k.rink)place('sports','skate','skate','Ice skating','Rockefeller Center','E','Skate · W push · S brake','skates laps rink')
   job('tour','Taxi ride','Take a guided tour from the back seat.','Choose a route')
   job('trial','Time trial','Drive through three gates against the clock.','Choose a course')
   bicycle('bike-central-loop','Central Park by bike','Park Drive loop')
   if(window.KerbsRadio)add('rides','sail','ride/sailboat','Model sailboat','Conservatory Water · Central Park','A D','Steer · W S adjust the sail','boats radio remote kerbs sailing')
   place('sports','flag','golf-top','Driving range','Chelsea Piers · Top tier','E','Aim and hit a drive','golf club')
   place('sports','disc','billiards','Billiards','The Players · Gramercy','E','Aim and shoot','pool ball')
   place('sports','ball','bocce','Bocce','Union Square Park','E','Aim and roll','court balls')
   place('life','cafe','park-coffee','Coffee cart','Lincoln Square','E','Order · collect at the ledge','eat food coffee espresso')
   place('life','shop','franks','Hot dog cart','Central Park','E','Order · collect at the ledge','food street vendor lunch hotdog')
   place('life','shop','shack-register','Order a burger','Shake Shack · Madison Square Park','E','Order · pick up to the right','food lunch eat burger')
   place('life','shop','market-apples','Greenmarket picnic','Union Square · Start at the apples','E','Shop · bring food to the table','farmers market picnic shopping eat')
   place('life','cube','alamo','Spin the Cube','Astor Place','E','Give it a push','art alamo sculpture')
   place('life','music','dance-chimes','Dance Chimes','Little Island','WASD','Step on the musical tiles','music bells instrument')
   place('life','book','folio','Browse the art folio','Strand Book Store','E','Turn a page','library read books strand')
   place('shows','music','gagopasing','Karaoke','Gagopa · Koreatown','E','Start or stop a song','music singing ktv')
   place('shows','skyline','ball-roof','Midnight ball drop','One Times Square','E','Replay the countdown','new years eve')
   function seat(group,art,id,title,where,key,help,terms){
     if(seats.has('seat/'+id))add(group,art,'seat/'+id,title,where,key,help,terms)
   }
   seat('life','book','rose','Read in the Rose Room','New York Public Library','← →','Turn pages · B switch books','reading library books')
   seat('shows','theatre','apollo','Apollo Theater','Harlem · Revue','E','Stand up','theatre show stage music')
   seat('shows','music','carnegie','Chamber music','Carnegie Hall · Quartet','E','Stand up','concert live show classical strings')
   seat('shows','theatre','lyceum','Broadway show','Lyceum Theatre','E','Stand up','stage theater')
   seat('shows','cage','garden','Courtside seats','Madison Square Garden','E','Stand up','sports basketball game watch')
   seat('shows','theatre','regal','Catch a movie','Regal Cinema','E','Stand up','film theater cinema')
   seat('life','cafe','eleven','Tasting menu','Eleven Madison Park','E','Look at your plate to eat','food eat dinner dining restaurant')
   for(const [route,provider,where] of [['carousel','BryantCarousel','Bryant Park'],['friedsam','FriedsamCarousel','Central Park'],['pier62','Pier62Carousel','Hudson River Park · Pier 62']]){
     if(window[provider]?.rideAt)add('rides','wheel','ride/'+route+'/0',where.split(' · ').at(-1)+' carousel',where,'T','Step off','merry go round ride horses')
   }
   boat('eastRiver',0,'East River ferry','Pier 11 · East 34th Street',true)
   boat('astoria',0,'Express ferry','Pier 11 · East 90th Street',true)
   boat('soundview',0,'Uptown ferry','Stuyvesant Cove · East 90th Street',true)
   boat('southBrooklyn',0,'Waterfront ferry','East 34th Street · Pier 11',true)
   subway('bowery-return','J train to Canal','Bowery → Canal Street')
   if(window.CityMetroNorth)place('transit','rail','harlem-hudson','Regional Rail downtown','Harlem–125th St → Grand Central','E','Board · C change view','train trains commuter rail hudson line')
   if(k.tram)place('transit','tram','roosevelt','Tram to Midtown','Roosevelt Island → Midtown','T','Board · T exit','cable car aerial tramway')
   if(window.CityBusRide&&g?.motion?.v?.buses)for(const [id,title,area] of window.CityBusStarts||[]){
     if(!['bus-m42','bus-m5','bus-m79-park-west','bus-m86-east'].includes(id))continue
     const [route,where]=title.split(' · ')
     place('transit','bus',id,route+' bus',area+' · '+where,'E','Board at the stop · C seat','buses transit local')
   }
   bicycle('bike-hudson','Hudson Greenway','Hudson River Park')
   bicycle('bike-brooklyn','Brooklyn Bridge by bike','East River crossing')
   bicycle('bike-manhattan','Manhattan Bridge by bike','Chinatown approach')
   place('views','skyline','midtown-air','Fly over Manhattan','Midtown skyline','Shift','Boost · F land','flight free camera drone')
   if(nav.aimScope&&d['empire-viewer'])add('views','view','scope/empire/0','Empire State binoculars','Empire State Building','Mouse','Pan · scroll to zoom · E exit','telescope viewfinder observatory')
   place('views','lift','summit-rise','SUMMIT glass elevator','One Vanderbilt','E','Ride up to the 91st floor','lift view ascent')
   place('views','lift','marquis-lift','Marriott glass elevator','Marriott Marquis · Times Square','E','Pick a floor','lift hotel')
   place('views','skyline','crown-stairs','Climb the Statue of Liberty','Liberty Island','E','Start · hold W to climb','stairs crown')
   place('views','skyline','empire-lights','Light the tower','Empire State Building','E','Change the tower lights','lighting night')
   if(k.directory?.canPlan?.())add('rides','drive','drive','Plan a drive',k.directory?.destination?.label||'Pick a destination on the map.','','Get directions','map route navigation car')
   if(k.photo){
     add('views','photo','photo','Photo mode','Freeze the action and frame a shot.','Enter','Save a picture','camera photos photography')
     add('views','album','album','City album','Collect views of Manhattan.','Space','Take a photo','camera photos landmarks')
   }
   return cards
 }
 return {list,groups,keys,shapes}
}
