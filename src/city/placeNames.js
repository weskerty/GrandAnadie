'use strict'
// Same physical space whether entered from the street, the map or a saved
// camera. Only use an interior name if its walk surface is under the player.
window.CityPlaceNames=(k,places)=>{
 const sign={
   sohoApple:(u,v,h,x,z)=>[h>(k.sohoGrade||0)+4.8?z< -342?'The Forum · Apple SoHo':'Genius Bar · Apple SoHo':'Apple SoHo','103 Prince Street'],
   sohoJudd:()=>['Furniture gallery','101 Spring Street'],
   ford:()=>['Ford Foundation','East 42nd Street'],
   tudorCity:(u,v,h)=>[h>21?'Tudor City Place':'Tudor City','East 42nd Street'],
   batteryCity:(u,v)=>[u>3?'Winter Garden':'North Cove Marina','Brookfield Place'],
   pennWalk:(u,v,h)=>[u>100?'Target':'PENN 1',u>100?'Herald Square':h>15?'Social stair':'West 34th Street'],
   tribecaWest6:()=>['Playing Mantis','North Moore Street'],
   sutton:(u,v)=>{
     const a=u+49.30
     if(k.eye.y>=25)return
     if(a>0&&a<67&&v> -21.54&&v<13.58)return [a<52.3?'Trader Joe’s':'Guastavino’s','Bridgemarket']
     if(a> -8&&a<83&&v> -26&&v<34)return ['Bridgemarket','East 59th Street']
   },
   radioCityMusicHall:(u,v,h)=>[h>30?'Radio Park':'Radio City Music Hall',h>30?'Rockefeller Center':u< -39?'Box office':h>3?'Mezzanine':u< -12?'Grand Foyer':'Auditorium'],
   carnegieHall:(u,v,h)=>['Carnegie Hall',v< -30.72?'West 57th Street':h>5?'First tier':v< -22.92?'Lobby':v>10?'Isaac Stern Auditorium · Stage':'Isaac Stern Auditorium'],
   tsxBroadway:(u,v,h)=>h>6?['Palace Theatre',u< -4?'Foyer':'Orchestra']:u>5?['Palace Theatre','Box office']:null,
   seaport:(u,v,h)=>h>20?['Pier 17',h>24?'The Patio':u> -8?'The Rooftop · Stage':'The Rooftop']:h<=.4?['South Street Seaport','Pier 17']:null,
   ellis:(u,v,h)=>window.EllisHall?.build&&Math.abs(u)<29&&Math.abs(v)<11?['Ellis Island',h>10?'Gallery':h>4?'Registry Room':'Baggage Room']:['Ellis Island','New York Harbor'],
   amnh:(u,v,h)=>{
     const room=window.AmnhOcean?.title(u,v,h)
     if(room)return ['Museum of Natural History',room]
     return h>18&&window.AmnhFossils?['Museum of Natural History',AmnhFossils.title?.(u,v)??'Fossil Halls']:h>7&&v<102?['Museum of Natural History','Theodore Roosevelt Rotunda']:null
   },
   willis:()=>['Willis Avenue Bridge','Harlem River'],
   thirdAveBridge:()=>['Third Avenue Bridge','Harlem River'],
   rfkHarlem:()=>['RFK Bridge','Randall’s Island crossing'],
   highbridge:(u,v)=>[v>170?'Highbridge Park':'High Bridge',v>170?'Water tower steps':'Harlem River'],
   delmonicos:()=>['Delmonico’s','56 Beaver Street'],
   stNicholas:(u,v,h,x,z)=>x> -110&&x< -70&&Math.abs(z-1707.56)<17?['St. Nicholas National Shrine','Liberty Park']:['Liberty Park','World Trade Center'],
   henryHudson:()=>['Henry Hudson Bridge','Spuyten Duyvil'],
   broadwayBridge:()=>['Broadway Bridge','Harlem River Ship Canal'],
   grantTomb:()=>['Grant’s Tomb','Riverside Drive'],
   riversideChurch:()=>['Riverside Church','Morningside Heights'],
   schomburg:()=>['Schomburg Center','515 Malcolm X Boulevard'],
   rockefeller:(u,v,h)=>h>238?['Top of the Rock',h>262?'Skylift':h>253?'70th floor':h>249?'69th floor':'67th floor']:['30 Rockefeller Plaza','Rockefeller Center'],
   empire:(u,v,h)=>h>370?['Empire State Building','102nd floor · Top Deck']:h>310?['Empire State Building','86th floor · Main Deck']:Math.abs(v)<4.28&&u>0?['Empire State Building','350 Fifth Avenue']:['Empire State Building','20 West 34th Street'],
   hudson:(u,v,h)=>{
     if(h>340)return ['30 Hudson Yards','Edge · 100th floor']
     if(u>47&&u<88&&v<8&&v> -31)return ['Hudson Yards','The Shops']
     if(u*u+v*v<19.18**2)return ['Vessel','Hudson Yards']
   },
   oneworld:(u,v,h)=>h>371?['One World Trade Center','One World Observatory · 100th floor']:null,
   liberty:()=>['Statue of Liberty Museum','Rooftop terrace'],
   marbleHudsonStation:()=>['Marble Hill','Regional Rail · Hudson Line'],
   rockefellerPlaza:(u,v,h)=>h< -1.1?['The Rink','Rockefeller Center']:null,
   trinity:()=>['Trinity Church','Broadway at Wall Street'],
   central:(u,v,h)=>{
     const where=h< -5?'Dining Concourse':h< -2.6&&v>17.08&&Math.abs(u)<10.5?'Oyster Bar':
       h< -.05?(Math.abs(u)<11&&v>12&&v<23?'Whispering Gallery':'Oyster Bar ramps'):
       u< -35&&v>20.6?'Shuttle Passage':v>41?'Vanderbilt Hall':'Main Concourse'
     return ['Grand Central Terminal',where]
   },
   eataly:(u,v,h)=>h>.019?['Eataly Flatiron','200 Fifth Avenue']:null,
   peckSlipPark:()=>['Peck Slip','South Street Seaport'],
   fifthAtrium:()=>['Louis Vuitton','6 East 57th Street'],
   davisCenter:(u,v,h)=>['Davis Center',h>12?'Green roof':'Harlem Meer'],
   nyse:(u,v,h)=>h>9&&window.WallExchange?.floorReady?['New York Stock Exchange','Trading floor']:null,
   timesPlaza:(u,v)=>['Times Square',v< -138?'Broadway plaza':v> -40?'West 42nd Street':'Pedestrian plaza'],
   fifth56:()=>['Tiffany & Co.','The Landmark · Fifth Avenue'],
   flatiron:()=>['Flatiron Building','Lobby'],
   patrick:(u,v)=>v<58.09?['St. Patrick’s Cathedral',v>4?'Nave':'Transept']:null,
   libraryEast:(u,v)=>Math.abs(u+4.286)<11.6&&Math.abs(v)<29.9?['Bowery Savings Bank','Cipriani · East 42nd Street']:null,
   library:(u,v,h)=>{
     if(Math.hypot(u+45.9,v+134.95)<8.4)return ['Le Carrousel','Bryant Park']
     if(u>60.1&&v>=-44&&v<70)return ['West 42nd Street','New York Public Library']
     if(v< -44)return ['Bryant Park',v< -165?'Lowell Fountain':'Midtown']
     if(v>=38||Math.abs(u)>59.55)return null
     const where=window.Gottesman?.label?.(u,v,h)||(
       v< -17.91?'Rose Main Reading Room':
       v<9.821?'Bill Blass Public Catalog Room':v<16.54?'McGraw Rotunda':
       v>29.29||v>23.328&&Math.abs(u)<5.73?'Astor Hall':u<0?'South staircase':'North staircase')
     return ['New York Public Library',where]
   },
   federalHall:(u,v)=>['Federal Hall',v>20?'Wall Street steps':v< -20?'Pine Street':'Rotunda'],
   fulton:(u,v,h)=>['Fulton Center',h>2?'Upper Gallery':h< -1.4?'Concourse':'Broadway'],
   oculus:(u,v,h)=>['The Oculus',h< -8?'Transit Hall':'World Trade Center'],
   guggenheim:(u,v,h)=>['Guggenheim Museum',h>.8?'Spiral ramp':'Rotunda'],
   met:(u,v,h)=>h>3.5&&v<85?['The Met',h>7.4?'Great Hall balcony':'Great Hall']:null,
   chelseaMarket:(u,v,h)=>['Chelsea Market',h>1.5?'The High Line':Math.abs(u+69.26)<6.7?'Waterfall':Math.abs(u+48.65)<7.3?'Los Tacos No. 1':u< -181?'Tenth Avenue':'75 Ninth Avenue'],
   columbia:(u,v)=>Math.abs(u)<17&&v<30&&v> -16?['Low Memorial Library','Columbia University']:null,
   stjohn:(u,v)=>v< -14&&v> -58&&u> -91&&u<98?['St John the Divine','Cathedral nave']:null,
   katz:()=>['Katz’s Delicatessen','205 East Houston Street'],
   russ:()=>['Russ & Daughters','179 East Houston Street'],
   harlemEast:(u,v,h)=>['Harlem–125th Street',h>11?'Regional Rail platform':'Regional Rail station'],
   macdougal:(u,v,h)=>{
     if(u> -26.52&&u< -7.52&&v> -20.06&&v< -12.35)
       return [h<0||u< -14.3?'Comedy Cellar':'Olive Tree Cafe','117 MacDougal Street']
     if(v> -12.35&&h<0)return ['Café Wha?','115 MacDougal Street']
     if(u< -7.52&&v< -26&&v> -35)return ['Caffè Reggio','119 MacDougal Street']
   },
   orchard:(u,v,h,x,z)=>z< -141?['Tenement Museum shop','103 Orchard Street']:['97 Orchard Street',h>3?'Tenement apartment':'Lower East Side'],
   stmarks:(u,v,h)=>Math.abs(h-.046)<.009?['Poetica Coffee','St. Marks Place']:null
 }
 const rooms=k.world.marks.places.filter(o=>o.p.walk&&sign[o.name])
 return (x,z)=>{
   if(k.flying)return
   for(const o of rooms){
     if(Math.abs(x-o.b.x)>Math.max(95,o.b.w)||Math.abs(z-o.b.z)>Math.max(95,o.b.depth))continue
     const [u,v]=o.toLocal(x,z),eye=k.eye.y-o.Y,h=o.p.walk(u,v,eye)
     if(!Number.isFinite(h)||Math.abs(eye-h-1.655)>.64)continue
     const label=sign[o.name](u,v,h,x,z)
     if(label)return label
   }
   // Small rooms with custom floors have no public shop record. Keep
   // these labels tight enough to release as the player passes the door.
   for(const id of ['big-wong','tenren','ming','fungwong','heights-market','amici','gennaro','cortile','ferrara','stonetavern']){
     const p=places[id]
     if(!p||(x-p[1])**2+(z-p[2])**2>7.84)continue
     return [p[0],id==='stonetavern'?'52 Stone Street':id==='heights-market'?'Washington Heights':['big-wong','tenren','ming','fungwong'].includes(id)?'Chinatown':'Little Italy']
   }
 }
}
