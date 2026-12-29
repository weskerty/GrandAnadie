// The same script serves as a local waveform worker on the first sound
// gesture. Transfer sample arrays once. Audio nodes stay on the main page.
const cityWaveURL=typeof document!=='undefined'&&document.currentScript?.src
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&self instanceof DedicatedWorkerGlobalScope){
 self.onmessage=({data})=>{
    const waves=citySamples(data.motor,data.rate)
    self.postMessage(waves,Object.values(waves).map(a=>a.buffer))
 }
}
function citySamples(motor,rate,staged=false){
 const {sin,cos,PI,abs,min,max,exp,floor,round}=Math,tau=2*PI
 const clips=Object.create(null)
 // A short bank of mono waveforms is built once, after the first sound gesture.
 // The irregular ambiences share filtered noise with different speeds and offsets.
 function clip(id,seconds){
    return clips[id]=new Float32Array(round(rate*seconds))
 }
 // Filtered wash and small rising resonances as air pockets collapse.
 // Keep the high spray and the body of water separate for distance roll-off.
 function* parkClips(hit,white){
    const wash=clip('wash',3.847)
    let air=0,edge=0,wave=0
    for(let i=0;i<wash.length;i++){
       if(staged&&!(i&4095))yield
       const n=white()
       air+=.69*(n-air);edge+=.242*(n-edge);wave+=.068*(n-wave)
       wash[i]=((air-edge)*.588+(edge-wave)*.604)
    }
    for(let j=0;j<508;j++){
       if(staged&&!(j&31))yield
       const start=floor(randomUnit()*(wash.length-960))
       const hz=684+2008*randomUnit()**1.73,level=.016+.117*randomUnit()**1.94
       const drag=.9894+.0078*randomUnit(),rise=hz*tau/rate
       let g=level,angle=0
       for(let i=0;i<960&&g>.00041;i++){
          angle+=rise*(1+.000362*i)
          wash[start+i]+=g*sin(angle)*min(1,i*.051)
          g*=drag
       }
    }
    function randomUnit(){return white()*.5+.5}
    for(let i=0;i<wash.length;i++)wash[i]*=min(1,i/540,(wash.length-1-i)/540)
    yield* hit('cup',.271,(t,l,m,h)=>{
       const bell=.173*sin(tau*1272*t)+.064*sin(tau*2682*t)+.033*sin(tau*4081*t)
       return (.35*m+.31*h)*exp(-94*t)+bell*exp(-23*t)
    })
    yield* hit('tags',.291,(t,l,m,h)=>{
       const r=.19*sin(tau*2243*t)+.134*sin(tau*3042*t)
       return (r+.217*h)*exp(-34*t)+.11*(l+m)*exp(-15*t)
    })
    yield* hit('scuff',.421,(t,l,m,h)=>(.68*m+.56*l+.18*h)*(1-exp(-64*t))*exp(-10*t)*(.794+.29*sin(114*t)))
 }
 // Oarlocks briefly take load on the catch. Model the blade entering
 // with filtered noise, the release with drops and rising air pockets.
 // Independent variations on port and starboard keep the source wide.
 function* motionClips(hit,white){
    const rand=()=>white()*.5+.5
    for(let i=0;i<3;i++){
       if(staged)yield
       const bend=191+33*rand()
       yield* hit('lock'+i,.329,(t,l,m,h)=>{
          const phase=tau*bend*(.93*t+.12*t*t)+.18*sin(51*t)
          const strain=.115*sin(phase)+.091*sin(phase*2.021)+.05*sin(phase*3.63)
          return (.29*l+.15*m+.15*sin(683*t))*exp(-54*t)+
            (strain+.079*m)*sin(PI*min(1,t/.328))**2*(.65+.23*sin(143*t))
       })
       yield* hit('pull'+i,1.061,(t,l,m,h)=>{
          const body=(1-exp(-34*t))*exp(-2.7*t)*(.78+.179*sin(29*t+i)+.086*cos(116*t))
          return body*(1.73*l+1.09*m+.49*h)+(.51*l+.29*h)*exp(-18*t)
       })
       yield* hit('drip'+i,.856,(t,l,m,h)=>(
           (1.03*l+.523*m+.451*h)*(1-exp(-52*t))*exp(-9.7*t)))
       for(let j=0;j<72;j++){
          const pop=j<28,b=clips[(pop?'pull':'drip')+i]
          const at=floor(rate*(.018+(pop?.491:.689)*rand()**1.78))
          const f=(pop?225:673)+(pop?1531:2431)*rand()**2
          const angle=tau*f/rate,level=rand()*(pop?.071:.115)*(1-.73*at/b.length)
          let a=0
          for(let u=0;u<1040;u++){
             a+=angle*(1+.000381*u)
             b[at+u]+=level*sin(a)*min(1,u/29)*exp(-.0062*u)
          }
       }
    }
    yield* hit('bikeLock',.268,(t,l,m,h)=>{
       const clink=.151*sin(4743*t)+.108*sin(7948*t)+.069*sin(10704*t)
       return (.73*l+.31*h+.254*sin(1266*t))*exp(-50*t)+clink*exp(-21*t)
    })
    // The freewheel continues ticking while the pedals are still.
    const hub=clip('freewheel',.75)
    for(let i=0;i<30;i++){
       const gain=.128+.081*rand()
       for(let j=0;j<358;j++){
          hub[600*i+j]=gain*(white()+.58*sin(.997*j)+.411*sin(.639*j))*min(1,.33*j)*exp(-.022*j)
       }
    }
 }
 function* buildBank(){
    let seed=91971
    function white(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
    const rumble=clip('rumble',4.91),rush=clip('rush',4.91),hiss=clip('hiss',4.91),leaves=clip('leaves',4.91)
    let low=0,mid=0,high=0,slow=0
    for(let i=0;i<rumble.length;i++){
       if(staged&&!(i&4095))yield
       const v=white()
       slow+=.008*(v-slow);low+=.048*(v-low);mid+=.17*(v-mid);high+=.62*(v-high)
       const taper=min(1,i/440,(rumble.length-1-i)/440)
       rumble[i]=(low-slow)*3.51*taper
       rush[i]=((mid-low)*2.02+(low-slow)*1.03)*taper
       hiss[i]=(high-mid)*taper
       leaves[i]=((high-mid)*.39+mid-low)*(.67+.23*sin(i*.00051)+.17*sin(i*.000137))*taper
    }
    const hum=clip('hum',1),engine=clip('engine',1),drive=clip('drive',1)
    for(let i=0;i<rate;i++){
       if(staged&&!(i&4095))yield
       const t=i*tau/rate
       hum[i]=.214*sin(60*t)+.079*sin(119*t)+.155*sin(120*t)+.048*sin(240*t)
       const phase=43*t+.17*sin(2*t)+.044*sin(7*t)
       engine[i]=(.209*sin(phase)+.128*sin(phase*2)+.079*sin(phase*3)+.041*sin(phase*5)+.018*sin(phase*9))*(1+.129*sin(4*t))
       drive[i]=.123*sin(118*t)+.089*sin(180*t)+.047*sin(237*t)+.022*sin(479*t)
    }
    function* hit(id,length,fn){
       const b=clip(id,length)
       low=mid=high=0
       for(let i=0;i<b.length;i++){
          if(staged&&!(i&4095))yield
          const n=white(),t=i/rate
          low+=.061*(n-low);mid+=.32*(n-mid);high+=.7*(n-high)
          b[i]=fn(t,low,mid-low,high-mid)*min(1,i/69,(b.length-i-1)/210)
       }
    }
    // Heel, sole and delayed toe impacts. Softer materials have a longer scrape.
    for(let [id,hz,thump,edge,grit] of [
       ['road',93,.81,.34,.071],['concrete',128,.88,.54,.073],['stone',151,.83,.59,.102],
       ['tile',183,.93,.71,.038],['wood',108,1,.43,.047],['soft',87,.42,.095,.088],
       ['grass',73,.38,.227,.358],['gravel',89,.63,.435,.37],['sand',72,.42,.19,.31]
    ]){
       yield* hit(id,.324,(t,l,m,h)=>{
          const u=max(t-.071,0),toe=t>.071?exp(-u*32):0
          const heel=exp(-t*34),ring=sin(tau*(hz-37*t)*t)*exp(-t*(id==='wood'?24:51))
          const scuff=(1-exp(-t*62))*exp(-t*11)*(1+.32*sin(152*t)+.29*sin(248*t))
          return thump*(.241*ring+l*1.68*heel+.43*l*toe)
            +edge*(.6*m+.431*h)*(exp(-t*85)+toe*.48)+grit*(m+h)*scuff
       })
    }
    yield* hit('joint',.27,(t,l,m)=>.89*l*exp(-t*19)+.46*m*exp(-t*47)+.158*sin(541*t)*exp(-t*27))
    yield* hit('latch',.36,(t,l,m,h)=>(l+.63*m+.19*h)*exp(-t*26)+.096*sin(1294*t)*exp(-t*17))
    yield* hit('air',.83,(t,l,m,h)=>(.87*m+.63*h)*(1-exp(-t*71))*exp(-t*5.1))
    yield* hit('doors',1.51,(t,l,m,h)=>(.41*l+.27*m+.23*h+.066*sin(tau*(194*t+16*t*t-5*t*t*t)))*min(1,t*6,(1.51-t)*5))
    yield* hit('chime',.988,t=>(.253*sin(tau*784*t)+.052*sin(tau*1571*t)+.024*sin(tau*2351*t))*(1-exp(-t*223))*exp(-4.86*t))
    yield* hit('gull',1.45,t=>.176*sin(tau*(724*t+237*t*t-158*t*t*t)+.73*sin(53*t))*sin(PI*t/1.45)**3)
    yield* hit('horn',.387,t=>(.141*sin(tau*404*t)+.114*sin(tau*503*t)+.047*sin(tau*805*t))*min(1,t*25)*exp(-max(0,t-.233)*21))
    // A lightly beating pair of wheel resonances, fading as the train stops.
    yield* hit('brake',2.43,(t,l,m,h)=>{
       const tone=sin(tau*(1281*t-17*t*t)+.427*sin(38*t))+.383*sin(tau*(1288*t-17*t*t))
       return (.095*tone+.115*m+.149*h)*(.68+.173*sin(t*21)+.14*sin(t*32))*sin(PI*t/2.43)**2
    })
    for(let i=0;i<2;i++){
       yield* hit('bird'+i,.306,t=>{
          const f=i?2372*t-2200*t*t:1590*t+3120*t*t-7031*t*t*t
          return .174*sin(tau*f+.416*sin(72*t))*sin(PI*t/.306)**2
       })
    }
    yield* parkClips(hit,white)
    yield* motionClips(hit,white)

    // The low pulse of the hoof, the shorter strike of the shoe and a
    // much quieter metal echo. Each hoof has a slightly different pitch.
    for(let j=0;j<4;j++){
      const f=[139,168,145,161][j]
      yield* hit('hoof'+j,.218,(t,l,m,h)=>{
        const heel=exp(-48*t),toe=max(0,t-.014)
        const strike=(.338*sin(tau*f*t+.427*sin(79*t))+.19*sin(tau*2.364*f*t)+1.29*l)*heel
        const iron=(.12*sin(tau*(946+j*21)*t)+.093*sin(tau*1761*t)+.279*h+.791*m)*exp(-124*t)
        return strike+iron+(t>.014?(.311*m+.173*sin(tau*f*1.61*toe))*exp(-77*toe):0)
      })
    }
    yield* hit('tack',.427,(t,l,m,h)=>{
      const r=Math.max(0,t-.071)
      return (.064*sin(14715*t)+.078*sin(17939*t)+.124*h)*exp(-25*t)+
         (t>.071?(.079*sin(15171*r)+.059*sin(19212*r)+.136*m)*exp(-27*r):0)
    })
    yield* hit('spring',.433,(t,l,m)=>((.079*sin(tau*(173*t+122*t*t)+.177*sin(240*t))+.193*l+.074*m)*
       (.53+.47*sin(105*t))*sin(t*PI/.433)**2))
 }
 // All sounds are dry mono at source. Vehicle-local positions, bodywork
 // occlusion, tunnel returns and tire load are applied to the live mixer.
 function* motorBank(){
    let seed=72173
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const white=()=>rand()*2-1
    // Continuous 64 Hz reference. Four pole pairs, a quieter gear mesh and
    // two rotor orders beat together as the road speed changes.
    const flux=clip('inverter',.25),gear=clip('gear',.25)
    for(let i=0;i<flux.length;i++){
       if(staged&&!(i&4095))yield
       const p=tau*i/flux.length,m=p*16+.044*sin(4*p)+.023*sin(p)
       flux[i]=.31*sin(m)+.128*sin(2*m+.26)+.059*sin(3*m)+.114*sin(m*.5)
       gear[i]=.123*sin(4*m+.11*sin(p))+.058*sin(5*m)+.077*sin(2.75*m)+.041*sin(6.25*m)
    }
    // The same impulse starts a short filtered contact and a cluster of
    // damped resonances. An accelerating crack and a panel bending down
    // in pitch need different sweeps. Durations below are e-fold times.
    function ring(b,at,hz,duration,level,sweep=0){
       const offset=round(at*rate),n=min(b.length-offset,round(rate*duration*7))
       let phase=0
       const drag=exp(-1/(duration*rate)),step=hz*tau/rate
       for(let j=0;j<n;j++){
          phase+=step*(1+sweep*j/(j+duration*rate))
          b[offset+j]+=sin(phase)*level*min(1,j/12)
          level*=drag
       }
    }
    function crush(b,at,duration,level,brightness){
       const offset=round(at*rate),n=min(b.length-offset,round(rate*duration*7))
       const drag=exp(-1/(duration*rate))
       let low=0,high=0
       for(let j=0;j<n;j++){
          const x=white()
          low+=.076*(x-low);high+=.714*(x-high)
          b[offset+j]+=(low*(1-brightness)*3.1+(high-low)*brightness)*level*min(1,j/7)
          level*=drag
       }
    }
    // Each layer is mixed according to collision speed perpendicular to
    // the struck surface. A wheel meeting a curb never emits broken glass.
    const body=clip('axle',.314),bumper=clip('bumper',.389)
    const shell=clip('bodywork',.673),glass=clip('fragments',.923)
    // A short stroke on the flush handle releases two pins. The
    // weather seal and the damper follow as the door travels outward.
    const impactSeed=seed
    const release=clip('gtLatch',.504),swing=clip('gtSwing',.473)
    const close=clip('gtClose',.617),belt=clip('gtBelt',.331)
    crush(release,0,.009,.138,.416);ring(release,.004,284,.017,.09)
    crush(release,.014,.022,.477,.573);ring(release,.016,446,.025,.188,-.114)
    ring(release,.02,1678,.016,.135);ring(release,.022,179,.03,.145,-.109)
    crush(release,.047,.012,.296,.483);crush(release,.057,.023,.663,.734)
    ring(release,.06,334,.032,.268,-.151);ring(release,.067,932,.018,.241)
    crush(release,.082,.032,.233,.487);ring(release,.085,146,.036,.126,-.041)
    ring(release,.103,482,.016,.089);crush(release,.15,.063,.061,.29)
    crush(release,.297,.047,.034,.425);ring(release,.347,137,.024,.057,-.038)
    crush(release,.354,.015,.124,.319)
    let air=0,hull=0
    for(let i=0;i<swing.length;i++){
       if(staged&&!(i&4095))yield
       const t=i/rate,x=white()
       air+=.189*(x-air);hull+=.028*(x-hull)
       swing[i]=(.127*air+.266*hull)*sin(PI*i/swing.length)**1.37*(.81+.163*sin(31*t))
    }
    crush(swing,.002,.028,.169,.529);ring(swing,.006,159,.037,.137,-.216)
    ring(swing,.304,128,.045,.128,-.079);crush(swing,.317,.017,.12,.218)
    // The shut excites the body shell first. The pawl catches twice,
    // followed by a darker pressure pulse and short trim resonance.
    crush(close,0,.023,.141,.213);ring(close,.004,138,.022,.095,-.092)
    crush(close,.014,.033,.361,.667);ring(close,.014,641,.027,.192,-.13)
    crush(close,.028,.021,.643,.734);ring(close,.029,1096,.02,.206)
    ring(close,.022,264,.034,.357,-.123);ring(close,.026,481,.024,.177)
    crush(close,.038,.018,.577,.791);ring(close,.041,872,.016,.163,-.092)
    ring(close,.049,94,.049,.386,-.22);ring(close,.052,159,.039,.272,-.098)
    crush(close,.049,.047,.374,.176);ring(close,.072,61,.053,.184,-.142)
    ring(close,.092,336,.019,.061);crush(close,.166,.019,.119,.228)
    ring(close,.168,123,.028,.063,-.061);crush(close,.235,.028,.068,.308)
    crush(close,.297,.056,.026,.311)
    // Webbing over the shoulder, then the tongue seats at the
    // opposite hip. Keep it close and dry, audible only on entry.
    crush(belt,0,.067,.104,.79)
    for(let j=0;j<8;j++)crush(belt,.004+.011*j,.005,.054,.822)
    crush(belt,.104,.006,.381,.791);ring(belt,.107,1938,.017,.155)
    ring(belt,.113,682,.022,.181);crush(belt,.134,.012,.319,.573)
    ring(belt,.133,982,.011,.184);ring(belt,.134,384,.023,.136,-.068)
    crush(belt,.182,.006,.118,.592)
    const relay=clip('relay',.093)
    crush(relay,0,.0037,.269,.696);crush(relay,.008,.003,.151,.713)
    ring(relay,0,1375,.0064,.269);ring(relay,.003,811,.01,.19,-.023)
    ring(relay,.008,519,.009,.14)
    seed=impactSeed
    ring(body,0,93,.061,.438,-.429);ring(body,.004,167,.029,.197,-.236)
    crush(body,0,.039,.633,.182);crush(body,.049,.016,.224,.46)
    for(let i=0;i<13;i++){
       if(staged&&!(i&7))yield
       const t=i?.002+.197*rand()**2:0,a=1-t*3.63
       crush(bumper,t,.004+.017*rand(),a*(i?.467:.694),.703)
       ring(bumper,t,328+940*rand(),.015+.013*rand(),a*.126,-.229)
    }
    ring(bumper,.015,271,.043,.219,-.352)
    for(let i=0;i<36;i++){
       if(staged&&!(i&7))yield
       const t=i?.013+.381*rand()**1.72:0,a=1-t*1.93
       crush(shell,t,.012+.027*rand(),a*(i?.319:.671),.576)
       ring(shell,t,91+rand()**1.47*1381,.019+.037*rand(),a*.157,-.321+.49*rand())
    }
    ring(shell,0,107,.146,.572,-.471);ring(shell,.084,223,.061,.337,-.422)
    crush(glass,0,.036,.567,.996)
    for(let j=0;j<106;j++){
       if(staged&&!(j&15))yield
       const t=.009+.755*rand()**2.33,a=1-t
       const f=1992+rand()*4331
       ring(glass,t,f,.004+.019*rand(),.109*a,.038)
       ring(glass,t,f*1.413,.005,.109*a)
       crush(glass,t,.002+rand()*.009,.319*a,.943)
    }
    // Setts pass in 7.4 m of road. Twelve centimetres of phase
    // variation within this loop keep front and rear tires decorrelated.
    const stone=clip('setts',1)
    for(let j=0;j<31;j++){
       if(staged&&!(j&7))yield
       const at=(j+.413*rand())/31
       crush(stone,at,.008+.01*rand(),.338+.281*rand(),.26)
       ring(stone,at,109+76*rand(),.014,.133,-.28)
    }
    const skid=clip('rubber',1.37),scrape=clip('scrape',1.117)
    // The pressure at the tire patch varies aperiodically. Two rubbing
    // modes intermittently slip past one another. A regular vibrato
    // would make hard cornering sound like an alarm.
    let phase=0,rot=0,a=0,n=0,drift=0,flex=0
    for(let i=0;i<skid.length;i++){
       if(staged&&!(i&4095))yield
       const x=white()
       n+=.657*(x-n);a+=.032*(x-a)
       drift+=.0011*(x-drift);flex+=.00048*(a-flex)
       phase+=tau/rate*(882+1231*drift+914*a)
       rot+=tau/rate*(1307-1407*flex+1141*drift+1197*a)
       const grip=.86+min(.36,max(-.36,9*flex))
       skid[i]=(.271*sin(phase)+.13*sin(rot)+.064*sin(2*phase-.39)+.293*(n-a))*grip
    }
    // The pair of tires share a page but sample different contact
    // patches. Low tread-block noise and bursts of fine road grit.
    const tread=clip('contact',2.247)
    let low=0,mid=0,sharp=0,bed=0,sub=0,dust=0
    for(let i=0;i<tread.length;i++){
       if(staged&&!(i&4095))yield
       const x=white()
       low+=.019*(x-low);mid+=.202*(x-mid);sharp+=.694*(x-sharp)
       sub+=.016*(low-sub);bed+=.0015*(x-bed);dust+=.00048*(bed-dust)
       const edge=.784+min(.43,max(-.43,11*bed+17*dust))
       tread[i]=((low-sub)*.829+(mid-low)*1.13)*edge+(sharp-mid)*.324
    }
    for(let i=0;i<34;i++)crush(tread,rand()*2.194,.007+.012*rand(),.091+.309*rand(),.58)
    for(let j=0;j<139;j++){
       if(staged&&!(j&15))yield
       const t=rand()*1.117
       crush(scrape,t,.005+rand()*.032,rand()*.461,.769)
       ring(scrape,t,151+1275*rand(),.014,.143,-.157)
    }
    for(const b of [stone,tread,skid,scrape,body,bumper,shell,glass,relay,release,swing,close,belt]){
       if(staged)yield
       let peak=.001
       for(let i=0;i<b.length;i++)peak=max(peak,abs(b[i]))
       const norm=.932/peak
       for(let i=0;i<b.length;i++)b[i]*=norm*min(1,(b.length-i-1)/170,i/(b===skid||b===scrape||b===tread?253:9))
    }
 }
 const job=motor?motorBank():buildBank()
 if(staged)return {clips,job}
 while(!job.next().done){}
 return clips
}

// Spatial sound. The city bed synthesizes locally. A single small
// bank supplies sampled strings on the first visit to a performance.
function citySound(k){
 const button=document.getElementById('sound'),map=document.getElementById('guide')
 const {sin,cos,PI,abs,min,max,hypot,exp,floor,round,random}=Math,tau=2*PI
 const clamp=n=>min(1,max(0,n)),near=(d,r)=>clamp(1-d/r)
 const model=k.survey,voices=[],loops=[],events=new Set(),clips=Object.create(null)
 const maxEvents=24,rate=24000
 // Resolve optional one-shots once, before any proximity or game tick.
 const omitted=window.CityAssets?.missing
 const noHydrant=omitted?.includes('data/hydrant.ogg'),noBell=omitted?.includes('data/cycle-bell.ogg')
 const noRally=omitted?.includes('data/rally.ogg'),noHoops=omitted?.includes('data/hoops.ogg')
 const noBlades=omitted?.includes('data/skates.ogg')
 let ctx,master,dry,street,room,early,late,tails,enabled=!window.CityHome?.muted,active=false,timer,revision=0
 let nextScan=0,nextPlace=0,nextBird=0,nextSurf=0,nextHorn=0,nextStep=0,nextPaws=0,nextCup=0
 let previousTravel,oldX,oldZ,side=1,previousTrain,axle
 let airL,airR,distant,foliage,ripple,spray,airborne,vent,idle,rails,wheel,traction,cabin
 const env={}
 let ready=false,score=null,field=null,holding=false,streetDensity=0,riderVoice
 const inVehicle=car=>!!(car?.active&&(car.tour?k.cabView?.inside:car.cockpit))
 const listener={x:0,z:0,y:0,c:1,s:0,vx:0,vz:0,at:0,bodyX:0,bodyZ:0,
   offsetX:0,offsetZ:0,offsetY:0,follow:0,side:0}
 function locateListener(x,z,y,yaw,now,travelled){
    const v=listener,car=k.playerCar,rider=k.rider,dt=now-v.at
    const bike=k.bikeRide?.riding&&k.bikeRide.bike,eye=k.eye
    const boat=v.deck=k.passenger&&k.aboard?.id===k.passenger?k.aboard:null
    const rail=v.railCar=k.railRide?.motion
    const walking=!car?.active&&!bike&&!rider&&!boat&&!rail&&!k.carousel&&!k.flying&&!k.skiff&&!k.seated&&!k.tram?.riding
    // Keep ground contact and Doppler tied to the body through a lens
    // change. A cut to the chase camera can cover seven metres at once.
    const rate=dt>.004&&travelled<9&&!k.flying?min(1/dt,42/max(.001,travelled)):0
    if(car?.active){
       const fx=car.fx??sin(car.yaw||0),fz=car.fz??-cos(car.yaw||0)
       v.vx=fx*car.speed-fz*(car.drift||0);v.vz=fz*car.speed+fx*(car.drift||0)
       if(Number.isFinite(car.y))y=car.y+1.24
    }else if(bike&&Number.isFinite(bike.speed+bike.yaw)){
       v.vx=sin(bike.yaw)*bike.speed;v.vz=-cos(bike.yaw)*bike.speed
       if(bike.external&&Number.isFinite(bike.high))y=bike.high+1.57
    }else if(boat){
       // The Staten Island ferry changes driving end at the terminal.
       // Moving across a deck or sitting down has no effect on speed.
       const h=boat.heading??boat.yaw??0
       const advance=boat.route==='whitehall'?(boat.dir||1)*(boat.id==='whitehall:0'?1:-1):1
       const speed=advance*(boat.speed||0)
       v.vx=sin(h)*speed;v.vz=-cos(h)*speed
       v.bow=advance*sin(h-yaw);v.across=cos(h-yaw)
    }else if(rail){
       v.vx=rail.pose.s*rail.speed;v.vz=rail.pose.c*rail.speed
    }else if(rider&&Number.isFinite(rider.speed+rider.dx+rider.dz)){
       v.vx=rider.speed*rider.dx;v.vz=rider.speed*rider.dz
    }else{
       v.vx=(x-v.bodyX)*rate;v.vz=(z-v.bodyZ)*rate
       if(walking&&Number.isFinite(k.footMotion?.footY)&&abs(k.footMotion.footY+1.655-y)<2.4)y=k.footMotion.footY+1.655
    }
    // Give a walker or rider some of the intimacy of the close view even
    // at full extension. A wall that shortens the boom brings it back in.
    const reach=car?.active?1:bike?.external?.73:walking&&k.footMotion?.64:0
    const dx=eye.x-x,dz=eye.z-z,dy=eye.y-y
    const valid=reach>0&&dx*dx+dz*dz<(car?.active?132:22)&&abs(dy)<7&&!holding
    const blend=travelled>9||dt>.35?1:1-exp(-max(0,dt)*16)
    v.offsetX+=((valid?dx*reach:0)-v.offsetX)*blend
    v.offsetZ+=((valid?dz*reach:0)-v.offsetZ)*blend
    v.offsetY+=((valid?dy*reach:0)-v.offsetY)*blend
    v.bodyX=x;v.bodyZ=z;v.bodyY=y
    v.x=x+v.offsetX;v.z=z+v.offsetZ;v.y=y+v.offsetY
    v.c=cos(yaw);v.s=sin(yaw);v.at=now
    v.range=hypot(v.offsetX,v.offsetZ)
    v.follow=clamp((v.range-.41)/1.79)
    v.side=-(v.offsetX*v.c+v.offsetZ*v.s)/hypot(v.range,1.48)
    v.width=1-.745*clamp((v.range-1.18)/5.38)
 }
 // Keep the car's left and right tyres on the same side as their
 // wheels on screen. At full chase distance they sit much closer.
 function carPan(p){
    return min(1,max(-1,.57*listener.side+p*(listener.width??1)))
 }
 function loadBank(motor,done){
    let task,alarm,settled=false
    function install(data){
       if(settled)return
       settled=true
       clearTimeout(alarm)
       task?.terminate()
       for(const [name,samples] of Object.entries(data)){
          const b=ctx.createBuffer(1,samples.length,rate)
          b.getChannelData(0).set(samples)
          clips[name]=b
       }
       done()
    }
    let manual=false
    function fallback(e){
       e?.preventDefault?.()
       if(settled||manual)return
       manual=true;clearTimeout(alarm);task?.terminate()
       // Restricted browser profiles can block the background worker.
       // Run its identical random stream in short slices in that case.
       const work=citySamples(motor,rate,true)
       const slice=()=>{
         if(settled)return
         const until=performance.now()+2.3
         do{
           if(work.job.next().done){install(work.clips);return}
         }while(performance.now()<until)
         setTimeout(slice,0)
       }
       setTimeout(slice,0)
    }
    if(!cityWaveURL||typeof Worker!=='function'){fallback();return}
    try{
       task=new Worker(cityWaveURL,{name:motor?'Vehicle sound':'City sound'})
       task.onmessage=e=>install(e.data)
       task.onerror=task.onmessageerror=fallback
       alarm=setTimeout(fallback,4200)
       task.postMessage({motor,rate})
    }catch{fallback()}
 }
 function gain(dest,level=0){
    const g=ctx.createGain();g.gain.value=level;g.connect(dest);return g
 }
 function pan(dest,value=0){
    const p=ctx.createStereoPanner();p.pan.value=value;p.connect(dest);return p
 }
 function loop(name,bus,speed=1,position=0){
    const p=pan(bus,position),g=gain(p),s=ctx.createBufferSource()
    s.buffer=clips[name];s.loop=true;s.playbackRate.value=speed;s.connect(g)
    s.start(0,random()*s.buffer.duration)
    const v={a:g.gain,p:p.pan,s:s.playbackRate,source:s}
    loops.push(v);return v
 }
 const levels=new WeakMap()
 function target(param,value,sec=.08){
    if(levels.get(param)===value)return
    levels.set(param,value)
    param.setTargetAtTime(value,ctx.currentTime,sec)
 }
 function play(v,level,position,speed,fade=.103){
    target(v.a,level,fade)
    if(position!=null&&level>.0001)target(v.p,position,.087)
    if(speed!=null&&level>.0001)target(v.s,speed,.092)
 }
 function hit(name,level,pos=0,speed=1,delay=0,bus=room,offset=0,duration){
    if(!active||!clips[name]||events.size>=maxEvents||level<.001)return
    const s=ctx.createBufferSource(),p=pan(bus,pos),v=gain(p,level)
    s.buffer=clips[name];s.playbackRate.value=speed;s.connect(v)
    events.add(s)
    s.onended=()=>{events.delete(s);s.disconnect();p.disconnect();v.disconnect()}
    if(duration==null)s.start(ctx.currentTime+delay,offset)
    else s.start(ctx.currentTime+delay,offset,duration)
    return true
 }
 // A sheared plug has one attack, then a steady spray. On a camera cut,
 // resume or a late decode, start at the current point in the water flow.
 // The bent metal is a separate impact in wheels().
 const plugs=new Map()
 let jetLoad,jetAfter=0
 function closePlug(q,now){
    const v=plugs.get(q)
    if(!v)return
    target(v.a,0,.022)
    v.source.stop(now+.15)
    plugs.delete(q)
 }
 function overflow(now,seal,open,reset){
    const jets=k.world?.motion?.f?.gushers
    if(!jets)return
    if(!noHydrant&&!clips.hydrant&&!jetLoad&&now>=jetAfter&&(k.playerCar?.active||jets.length)&&
        typeof fetch==='function'&&ctx.decodeAudioData){
       jetLoad=fetch('data/hydrant.ogg').then(r=>{
          if(!r.ok)throw Error('Water spray unavailable')
          return r.arrayBuffer()
       }).then(a=>ctx.decodeAudioData(a)).then(b=>{
          if(b.duration<7.052)throw Error('Water spray truncated')
          clips.hydrant=b
       }).catch(()=>{jetAfter=ctx.currentTime+45}).finally(()=>{jetLoad=null})
    }
    if(!clips.hydrant||!jets.length&&!plugs.size)return
    for(const q of plugs.keys())if(reset||!jets.includes(q))closePlug(q,now)
    for(const q of jets){
       if(q.age<.09)continue
       const x=q.x-listener.x,z=q.z-listener.z,y=q.y+1.27*q.pressure-listener.y
       const d=hypot(x,z,y,1.29),flow=.77*q.pressure+.23*q.spray
       if(flow<.001||d>54||open<.001){
          closePlug(q,now)
          continue
       }
       const p=.96*(x*listener.c+z*listener.s)/d
       const doppler=1+min(.12,max(-.12,(listener.vx*x+listener.vz*z)/(343*d)))
       const rate=(.84+.16*Math.sqrt(q.pressure))*doppler
       const level=.79*open*Math.sqrt(flow)*near(d,54)**1.34/(1+.147*d)
       const cutoff=max(1700,14700/(1+d*.036)*(1-.786*seal))
       let v=plugs.get(q)
       if(!v){
          const point=pan(dry,p),amp=gain(point),tone=ctx.createBiquadFilter()
          const s=ctx.createBufferSource()
          tone.type='lowpass';tone.frequency.value=cutoff;tone.Q.value=-1.7;tone.connect(amp)
          s.buffer=clips.hydrant
          s.loop=true;s.loopStart=1.932;s.loopEnd=7.052
          s.playbackRate.value=rate;s.connect(tone)
          s.onended=()=>{s.disconnect();tone.disconnect();amp.disconnect();point.disconnect()}
          const t=q.age-.09
          s.start(now,t<7.052?t:1.932+(t-1.932)%5.12)
          plugs.set(q,v={a:amp.gain,p:point.pan,s:s.playbackRate,cut:tone.frequency,source:s})
       }
       target(v.cut,cutoff,.063)
       play(v,level,p,rate,q.age<.45?.018:.063)
    }
 }
 // Decode once per AudioContext on the first ride. This very short cue
 // stays separate from the city and motor banks so walkers pay nothing.
 // A four-second mono sprite contains two different blade plants,
 // a crossfaded glide, a two-foot stop and a small edge catch.
 const iceSamples={iceLeft:[80,490],iceRight:[650,640],iceRun:[1370,1280],iceStop:[2730,1070],iceTick:[3880,230]}
 // Court events are one-shots at the actual hand, rim or contact point.
 // Keep a single small decoded buffer, and drop stale events after mute.
 let courtLoad,courtAfter=0,courtStep=0
 const basketball={
   bounce:[.120,.570,.69],dribble:[.796,.470,.58],lowBounce:[1.372,.4,.49],
   palm:[1.878,.275,.37],catch:[2.259,.39,.49],board:[2.755,.795,.52],
   rim:[3.656,.985,.49],wire:[4.747,1.06,.54],swish:[5.913,.475,.72],
   cut:[6.494,.344,.49],plant:[6.944,.365,.47],cheer:[7.415,1.825,.43]
 }
 // Wollman. One local recording with eight trimmed effects. Keep the
 // loaded buffer for rematches and consume stale cues after a pause.
 let paddleLoad,paddleAfter=0
 const pickleball={
   drive:[.120,.224,.88],volley:[.439,.206,.84],dink:[.740,.192,.86],
   bounce:[1.027,.177,.72],lowBounce:[1.299,.152,.62],net:[1.546,.418,.85],
   step:[2.059,.288,.50],skid:[2.442,.304,.46]
 }
 function wollman(game,x,z,yaw,now,held){
    const calls=game.events
    if(noRally){if(calls.length)calls.length=0;return}
    if(!held&&!clips.rally&&!paddleLoad&&now>=paddleAfter&&typeof fetch==='function'&&ctx.decodeAudioData){
       paddleLoad=fetch('data/rally.ogg').then(r=>{
         if(!r.ok)throw Error('Court sound')
         return r.arrayBuffer()
       }).then(a=>ctx.decodeAudioData(a)).then(b=>{
         if(b.duration<2.79)throw Error('Short rally audio')
         clips.rally=b
       }).catch(()=>{paddleAfter=ctx.currentTime+40}).finally(()=>{paddleLoad=null})
    }
    if(!calls.length)return
    if(held||!game.active){calls.length=0;return}
    if(!clips.rally)return
    const at=performance.now()
    for(const e of calls){
       const q=pickleball[e.kind],age=at-e.at
       if(!q||age>133)continue
       const dx=e.x-x,dz=e.z-z,d=hypot(dx,dz)
       const pan=.86*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,1.44)
       const weight=q[2]*e.level/(1+.061*d)
       hit('rally',weight,pan,.97+.057*random(),max(0,d/343-age*.001),room,q[0],q[1])
    }
    calls.length=0
 }
 function westFourth(game,x,z,yaw,now,held){
    const calls=game.events
    if(noHoops){if(calls.length)calls.length=0;return}
    if(!held&&!clips.hoops&&!courtLoad&&now>=courtAfter&&typeof fetch==='function'&&ctx.decodeAudioData){
       courtLoad=fetch('data/hoops.ogg').then(r=>{
          if(!r.ok)throw Error('Court sound')
          return r.arrayBuffer()
       }).then(a=>ctx.decodeAudioData(a)).then(b=>{
          if(b.duration<9.23)throw Error('Short court audio')
          clips.hoops=b
       }).catch(()=>{courtAfter=ctx.currentTime+40}).finally(()=>{courtLoad=null})
    }
    if(!calls.length)return
    if(held||!game.active){calls.length=0;return}
    if(!clips.hoops)return
    const at=performance.now()
    for(const e of calls){
       if(at-e.at>115)continue
       const kind=e.kind==='floor'?(e.level>.88?'bounce':e.level>.51?'dribble':'lowBounce'):
          e.kind==='fence'||e.kind==='post'?'wire':e.kind==='run'?(++courtStep%3?'plant':'cut'):e.kind
       const cue=basketball[kind]
       if(!cue)continue
       const dx=e.x-x,dz=e.z-z,d=hypot(dx,dz)
       const bearing=.8*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,1.8)
       const weight=cue[2]*e.level/(1+.044*d)
       const rate=(kind==='cheer'?1:.974+.042*random())*(kind==='lowBounce'?.96:1)
       hit('hoops',weight,bearing,rate,0,room,cue[0],cue[1])
    }
    calls.length=0
 }
 let iceLoad,iceAfter=0,iceLoop,icePress=0,iceImpacts=0,iceBrake=false,iceReady=0
 function blades(x,z,now,held){
   const r=k.rink,q=r?.state
   if(!q)return
   if(!noBlades&&!clips.iceRun&&!iceLoad&&now>=iceAfter&&!held&&
      (q.active||Math.abs(x+520)<32&&Math.abs(z+4410)<32&&r.near(x,k.eye.y,z))&&typeof fetch==='function'){
     iceLoad=fetch('data/skates.ogg').then(res=>{
       if(!res.ok)throw Error('No blades')
       return res.arrayBuffer()
     }).then(a=>ctx.decodeAudioData(a)).then(b=>{
       const src=b.getChannelData(0),rate=b.sampleRate
       const prepared={}
       for(const [name,[at,len]]of Object.entries(iceSamples)){
         const a=round(rate*at/1000),n=round(rate*len/1000)
         if(a+n>src.length)throw Error('Short blade sprite')
         const part=ctx.createBuffer(1,n,rate)
         part.getChannelData(0).set(src.subarray(a,a+n))
         prepared[name]=part
       }
       Object.assign(clips,prepared)
     }).catch(()=>{iceAfter=ctx.currentTime+30}).finally(()=>{iceLoad=null})
   }
   if(!q.active||held){
     if(iceLoop&&!q.active){
       play(iceLoop,0,0,1,.023)
       iceLoop.source.stop(now+.17)
       const i=loops.indexOf(iceLoop)
       if(i>=0)loops.splice(i,1)
       iceLoop=null
     }
     icePress=q.pushes;iceBrake=false;iceImpacts=q.impacts
     return
   }
   if(!clips.iceRun)return
   const v=clamp(q.speed/5.35),edge=clamp(q.edge),load=q.stroke
   const side=q.side,brake=q.brake
   if(!iceLoop)iceLoop=loop('iceRun',room,.85)
   const level=Math.sqrt(v)*(.078+.088*v+.124*edge+.068*load+.073*brake)
   play(iceLoop,level,.16*load*side+.17*clamp(abs(q.roll)*11)*Math.sign(q.roll),
      .8+.265*v+.17*edge+.065*load+.023*sin(now*1.4),.051)
   if(q.pushes!==icePress){
     icePress=q.pushes
     hit(side<0?'iceLeft':'iceRight',(.228+.064*v)*(side<0?1:.92),side*.24,.929+.077*v+.087*random(),.024)
     hit('iceTick',.061+.038*v,-side*.13,1.14+.135*random(),.172)
   }
   if(brake>.18&&!iceBrake){
     iceBrake=true
     if(now>iceReady){
       iceReady=now+.53
       if(v>.134)hit('iceStop',.104+.253*v,.09*side,1.23-.27*v)
       else hit('iceTick',.155,.12*side,1.04)
     }
   }else if(brake<.045)iceBrake=false
   if(q.impacts!==iceImpacts){
     iceImpacts=q.impacts
     if(q.hit>0){
       hit('iceLeft',.18+.184*q.hit,.12*side,.681+.097*random())
       hit('iceStop',.046+.121*q.hit,-.1*side,.873+.134*random(),.034)
     }
   }
 }
 let bellLoad=null,nextRing=0,retryBell=0,bellEpoch=0
 function prepareBell(){
   if(noBell||clips.rideBell||!ctx?.decodeAudioData||typeof fetch!=='function'||ctx.currentTime<retryBell)return
   if(!bellLoad)bellLoad=fetch('data/cycle-bell.ogg').then(r=>{
      if(!r.ok)throw Error('Bell unavailable')
      return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).then(clip=>{
      clips.rideBell=clip
   }).catch(()=>{retryBell=ctx.currentTime+30}).finally(()=>{bellLoad=null})
   return bellLoad
 }
 function canRing(r){
   return !!(r&&active&&!holding&&!k.menu?.open&&!k.photo?.active&&!k.directory?.open&&
     k.bikeRide?.riding&&k.bikeRide.bike===r&&ctx.currentTime>=nextRing)
 }
 function strike(r){
   if(!clips.rideBell||!canRing(r))return false
   // Project the bell on the right bar into the rider's current view.
   const a=Number.isFinite(r.yaw)?r.yaw:0
   const direct=.18*(cos(a)*listener.c+sin(a)*listener.s)+.57*(sin(a)*listener.c-cos(a)*listener.s)
   const pan=direct*(1-.72*listener.follow)+.69*listener.side
   // Preserve the quiet ring in the park and lift it through tyre spray
   // and daytime traffic. Both masks are already in the listener mix.
   const mask=clamp(max(field?.rain||0,streetDensity*(.46+.54*(field?.day??1))))
   const level=(.29+.25*mask)*(1-listener.follow*(.147-.111*mask))
   if(!hit('rideBell',level,pan,.994+.012*random(),0,room,.018))return false
   nextRing=ctx.currentTime+.26
   rides.bell++
   return true
 }
 k.ringBike=r=>{
   if(!canRing(r))return false
   if(clips.rideBell)return strike(r)
   // The first input can be the bell itself. Drop stale input on any
   // teardown, mute, or slow decode instead of playing it out of time.
   const v=revision,epoch=++bellEpoch,until=performance.now()+150
   prepareBell()?.then(()=>{if(v===revision&&epoch===bellEpoch&&performance.now()<=until)strike(r)})
   return false
 }
 // A braking cyclist can use the same decoded recording at a lower
 // level and pitch. Only an actual encounter can request it on foot.
 let warningAfter=0
 function warnRider(q,done){
   if(!active||events.size>=14||ctx.currentTime<max(warningAfter,nextRing+1.4))return
   const cause=q.wait,v=revision,epoch=bellEpoch,until=performance.now()+166
   function playWarning(){
     if(v!==revision||epoch!==bellEpoch||!active||holding||k.menu?.open||k.photo?.active||
        k.directory?.open||k.flying||k.rider||events.size>=14||performance.now()>until||
        ctx.currentTime<max(warningAfter,nextRing+1.4)||q.wait!==cause||q.speed<1.2||
        q.visibility<.2||k.roadActors?.hidden?.(q))return
     const x=q.x-listener.x,z=q.z-listener.z,d=hypot(x,z,1.35)
     if(!(d<8.6)||x*q.dx+z*q.dz>-.85)return
     const side=.94*(x*listener.c+z*listener.s)/d
     if(hit('rideBell',.218/(1+.08*d),side,.914,d/343,street,.018)){
       warningAfter=ctx.currentTime+22
       done()
     }
   }
   if(clips.rideBell)playWarning()
   else prepareBell()?.then(playWarning)
 }
 // Foot-activated chimes at Little Island share the existing sound switch.
 k.hitChime=(rate=1,pan=0)=>{
   if(active&&ctx.state==='running'&&!k.flying&&Number.isFinite(rate)&&Number.isFinite(pan))
     hit('chime',.32,max(-1,min(1,pan)),max(.284,min(3.33,rate)))
 }
 function init(){
    // Patch embeds the game without speaker-selection permission. Use the
    // browser's default output from the start, just as the title music does.
    ctx=new AudioContext({latencyHint:'interactive'})
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-9;limiter.knee.value=4;limiter.ratio.value=8;limiter.attack.value=.008;limiter.release.value=.142
    // The compressor adds make-up gain. Keep headroom for simultaneous
    // close impacts even after its attack stage has settled.
    const output=gain(ctx.destination,.876*(window.CityHome?.cityLevel??1))
    limiter.connect(output)
    k.setSoundLevel=value=>{
       const t=ctx.currentTime
       output.gain.cancelScheduledValues(t)
       output.gain.setTargetAtTime(.876*clamp(value,0,1),t,.022)
    }
    master=gain(limiter);dry=gain(master,1)
    if(window.CityFareVoice){
       // A pickup can happen between releasing the travel card and the
       // next mix tick. Read the current UI state. The previous mix still
       // has its hold flag in that first interactive frame.
       riderVoice=window.CityFareVoice(k,{ctx,gain,pan,target,dry:master,available:()=>active&&!document.hidden&&
          !k.menu?.open&&!k.directory?.open&&!k.photo?.active&&!k.arrival?.active&&!k.driveHelp?.open})
       k.fareVoice=riderVoice.cue
    }
    room=gain(dry,1)
    const streetTone=ctx.createBiquadFilter();streetTone.type='lowpass';streetTone.frequency.value=6800;streetTone.connect(dry)
    street=gain(streetTone,0);street.filter=streetTone
    // Two diffuse early reflections and low-passed feedback create short room
    // decay without a long convolution, microphone access or impulse files.
    tails=gain(dry,1)
    function reflection(seconds,position,feedback,freq){
       const delay=ctx.createDelay(.24),damp=ctx.createBiquadFilter()
       delay.delayTime.value=seconds;damp.type='lowpass';damp.frequency.value=freq
       room.connect(delay);delay.connect(damp)
       const out=gain(pan(tails,position));damp.connect(out)
       const repeat=gain(delay,feedback);damp.connect(repeat)
       return out.gain
    }
    early=reflection(.041,-.57,.29,3310);late=reflection(.093,.61,.421,1897)
    if(window.CityRecordings&&!new URLSearchParams(location.search).has('proceduralSound')){
       score=window.CityRecordings(k,{ctx,gain,pan,target,room,dry,street,events,
         active:()=>active,reportHorn,warnRider})
    }
    loadBank(false,cityLoops)
 }
 function cityLoops(){
    airL=loop('rush',street,.739,-.58);airR=loop('rush',street,1.061,.635)
    distant=loop('rumble',street,.67)
    foliage=loop('leaves',dry,.83);ripple=loop('rush',dry,.816);airborne=loop('rumble',dry,.544)
    spray=loop('wash',dry)
    cabin=loop('engine',dry,.72);vent=loop('rush',room,.613);idle=loop('hum',room)
    rails=loop('rumble',room);wheel=loop('hiss',room);traction=loop('drive',room)
    for(let i=0;i<(k.eco?3:5);i++)voices.push({index:i,motor:loop('engine',street),tires:loop('hiss',street)})
    ready=true
    if(hornUntil>ctx.currentTime)k.driveHorn()
    hornUntil=0
 }

 // Quantized surface heights match city/geometry.js. Read the streamed mesh
 // sparingly, away from the hand-built SoHo street grid.
 function place(x,z,y){
    let park=0,water=0,hall=0,quiet=0,ground='concrete',waterPos=null,river=false
    let cascade=null,cafe=null,run=null,performanceHall=null
    // The centre of a finite source sets its direction. Distance starts
    // at the splashes, not at the dry seat around the water. Use the same
    // vertical datum as the landmark so a flyover doesn't sound close.
    function jets(pos,h,radius,reach,power,pitch,id){
       const dx=pos[0]-x,dz=pos[1]-z
       const d=hypot(max(0,hypot(dx,dz)-radius),y-h)
       const level=power*near(d,reach)**1.43/(1+.038*d)
       if(!level)return
       // Blend bearings at each dry gap to avoid flipping between two
       // equally loud sectors. Keep one voice and the nearer attenuation.
       const weight=level*level
       if(id==='circle'&&cascade?.id===id){
          const w=weight/(weight+cascade.weight)
          cascade.weight+=weight
          cascade.pos[0]+=(pos[0]-cascade.pos[0])*w
          cascade.pos[1]+=(pos[1]-cascade.pos[1])*w
          cascade.level=max(cascade.level,level)
          cascade.d=min(cascade.d,d)
       }else if(!cascade||level>cascade.level)cascade={pos,level,pitch,id,d,weight}
    }
    function fountain(o,u,v,d){
       const f=near(d,49)
       if(f>water){water=f;waterPos=o.toWorld(u,v)}
    }
    const world=k.world,marks=world?.marks
    const soho=x>=model.X[0]-model.W[0]&&x<=model.X.at(-1)+model.W.at(-1)&&z>=model.Z[0]-model.H[0]&&z<=model.Z.at(-1)+model.H.at(-1)
    if(soho){
       for(let i=0;i<model.Z.length;i++)if(abs(z-model.Z[i])<model.H[i]-3.31)ground='road'
       for(let i=0;i<model.X.length;i++)if(abs(x-model.X[i])<model.W[i]-3.34)ground='stone'
       for(let o of k.rooms||[]){
          const dx=x-o.b.x,dz=z-o.b.z,a=o.b.ry,d=-sin(a)*dx-cos(a)*dz,u=cos(a)*dx-sin(a)*dz
          if(d>-.47&&d<o.d-.4&&abs(u)<o.b.w/2-.37&&(d>1.12||abs(o.x-u)<o.w*.5-.2)){
             hall=.68;quiet=.87;ground='wood';break
          }
       }
    }else if(world?.measure){
       const level=world.measure(x,z)
       if(level===-.145)ground='road'
       if(level===.007)ground='stone'
       if(level===-.158){park=.824;ground='gravel'}
       if(level===.019){park=.617;ground='sand'}
       if(level===-.173||level===.017){park=1;ground='grass'}
       if(level===.012)park=.45
       if(level===-.135)water=.876
       // Four surrounding samples pick up a waterline or trees beside a path.
       for(const [dx,dz] of [[20,0],[-20,0],[0,20],[0,-20]]){
          const t=world.measure(x+dx,z+dz)
          // Lakes are mesh surfaces. The estuary instead borders low, empty tiles.
          const shore=t===-1&&k.height&&k.height(x+dx,z+dz)<.71&&k.height(x,z)<4.8
          if(shore)river=true
          if((t===-.135||shore)&&water<.647){water=.647;waterPos=[x+dx,z+dz]}
          if(t===-.173||t===-.158)park=max(park,.497)
       }
    }
    for(const o of marks?.places||[]){
       if(o.dist>154)continue
       const [u,v]=o.toLocal(x,z),a=abs(u),name=o.name
       switch(name){
         case 'carnegieHall':
           if(!k.flying&&a<20.1&&v>-30.72&&v<23.2&&y>o.Y-.3&&y<o.Y+24){
             performanceHall=o
             hall=v<-18?.713:1;quiet=v<-25?.836:.982;ground=v< -18?'stone':'wood'
           }
           break
         case 'saintThomas':
           if(!k.flying&&a<18&&v> -28&&v<31.94&&y<o.Y+31){
             hall=.967;quiet=.966;ground='stone'
           }
           break
         case 'chrysler':
           if(!k.flying&&a<24.65&&abs(v)<26&&y<o.Y+9&&Number.isFinite(o.p.walk?.(u,v,y-o.Y))){
             hall=.68;quiet=.817;ground='stone'
           }
           break
         case 'broadwayBridge':{
           const surface=!k.flying&&o.p.footSurface?.(u,v,y-o.Y)
           if(surface){ground=surface;river=true;water=max(water,.43)}
           break
         }
         case 'pier11':case 'pier15':
           if(!k.flying&&o.dist<85&&Number.isFinite(o.p.walk?.(u,v,y-o.Y))){
             river=true;water=max(water,.755);ground=name==='pier11'?'stone':'wood'
           }
           break
         case 'gansevoortPeninsula':
           if(!k.flying&&a<74&&abs(v)<91&&Number.isFinite(o.p.walk?.(u,v,y-o.Y))){
             if(v>46||u< -38){
               river=true;water=max(water,.68)
               if(v>58&&u<15)ground='sand'
             }
             if(a<44&&v<17&&v> -44){park=1;ground='grass'}
           }
           break
         case 'madisonSquare':{
           const p=o.p.park
           if(!p)break
           const [i,j]=p.local(x,z)
           const [fx,fz]=p.fixed[0],[px,pz]=p.fixed[1]
           if(i< -37||i>136||j< -301||j> -39)break
           jets(p.origin(fx,fz),o.Y+.431,1.34,36,.911,1.196,'southern')
           const d=hypot(i-fx,j-fz),pond=hypot(i-px,j-pz)
           // The north pool is still. It should never sound like a jet.
           if(pond<12.1){water=0;waterPos=null}
           if(i> -17&&i<111&&j> -271&&j< -65&&i>.324*(j+120)-10.1){
              park=max(park,.746)
              const level=o.p.walk(u,v)
              if(level===.032)ground='gravel'
              else if(level===.019)ground='soft'
              else if(d<7.536||pond<9.912||level===.006||level===.011)ground='stone'
           }
           const cd=hypot(i-70,j+95,y-o.Y-1.12)
           if(cd<16)cafe={pos:p.origin(70,-95),level:near(cd,16)}
           const dz=max(-183,min(-159,j)),dd=hypot(i+1.5,j-dz,y-o.Y-.524)
           if(dd<23)run={pos:p.origin(-1.5,dz),level:near(dd,23)}
           break
         }
         case 'lincoln':
           if(abs(v)<25.74&&u> -55.9&&u<42)ground='stone'
           jets(o.toWorld(0,0),o.Y+2.07,3.97,57,1.294,.842,'revson')
           break
         case 'met':{
           const facade=abs(u+.76)<32.2?84.87:83.49
           if(v<facade&&abs(u+.76)<86&&v> -72){
              if(!k.flying){hall=.82;quiet=.972;ground='stone'}
              break
           }
           if(v>83.4&&v<111&&a<88)ground='stone'
           for(const s of [-1,1])jets(o.toWorld(-.76+s*37.7,99.9),o.Y+.83,1.24,38,1.048,1.023,'koch')
           break
         }
         case 'pulitzer':{
           const pos=o.toWorld(0,0)
           jets(pos,(k.height?.(...pos)||0)+1.78,2.92,13.5,.877,1.055,'pulitzer')
           if(hypot(u,v)<14)ground='stone'
           break
         }
         case 'columbus':{
           const r=hypot(u,v)
           if(r>56)break
           if(r<32.88)ground='stone'
           // The cascade has three breaks. Treat it as a distributed line
           // source rather than panning to the statue at the dry centre.
           const phase=(Math.atan2(v,u)+tau)%tau
           for(const [begin,end] of [[.266,1.654],[2.186,3.624],[4.156,6.017185]]){
              const local=phase+tau*round(((begin+end)*.5-phase)/tau)
              const t=min(end,max(begin,local)),R=max(19.43,min(r,23.15))
              jets(o.toWorld(R*cos(t),R*sin(t)),o.Y+.47,.28,31,.837,1.092,'circle')
           }
           break
         }
         case 'heights181':
           if(Number.isFinite(o.p.walk?.(u,v))){hall=.56;quiet=.78;ground='tile'}
           break
         case 'dyckmanFarm':
           if(Number.isFinite(o.p.walk?.(u,v))){
              park=.94;quiet=.21
              const porch=abs(v)<7.82&&a<6.42
              ground=porch?'wood':'stone'
              if(porch){hall=.32;quiet=.45}
           }
           break
         case 'inwood':
           if(u< -15&&u> -86&&abs(v+.294*u-2.47)<7){
              ground='concrete';quiet=.29;park=max(park,.34)
           }
           break
         case 'central':
           if(a<42&&v> -28.36&&v<40.99||a<10&&v>=40.99&&v<58){hall=1;quiet=.91;ground='stone'}
           break
         case 'library':
           if(a<59.56&&v>=-43.88&&v<38.11){hall=.92;quiet=.982;ground=v<10?'soft':'stone'}
           else if(a<66&&v< -43&&v> -210)park=max(park,.932)
           break
         case 'guggenheim':
           if(hypot(u-11.44,v-.57)<19.2||u> -7.71&&u<4.16&&v>=4.46&&v<15.16){hall=.904;quiet=.959;ground='stone'}
           break
         case 'apollo':
           if(u> -16.46&&u< -9.98&&v>17.12&&v<27.56){hall=.653;quiet=.85;ground='soft'}
           break
         case 'cloisters':
           if(abs(v)<69&&a<55)park=max(park,.945)
           if(u>29&&u<32.27&&v> -42&&v< -12||u>3.52&&u<29&&v> -20&&v< -12||
              u>3.57&&u<17.26&&v>=-12&&v<16.7||u> -9.88&&u< -6.06&&v>12&&v<28){
             hall=.88;quiet=.972;ground='stone'
           }else if(a<19&&v>=-9&&v<45){
             hall=.41;quiet=.861;ground='stone'
             fountain(o,-8.12,2.07,2.92*hypot(u+8.12,v-2.07))
           }
           break
         case 'bethesda':
           if(hypot(u,v)<162)park=1
           fountain(o,0,0,max(0,hypot(u,v)-11))
           if(a<11.35&&v>46&&v<81&&y-o.Y<5){hall=.85;quiet=.77;ground='stone'}
           if(hypot(u+122.35,v+130.65)<39){park=1;water=.939;ground='wood'}
           break
         case 'memorial':
           for(const [i,j] of [[-67.75,-36.6],[-1.48,65.01]])fountain(o,i,j,max(0,max(abs(u-i),abs(v-j))-25))
           break
         case 'highline':
           if(Number.isFinite(o.p.walk?.(u,v,y-o.Y))){park=max(park,.694);ground='wood'}
           break
         case 'brooklyn':case 'littleisland':
           if(Number.isFinite(o.p.walk?.(u,v,y-o.Y))){
              river=true;water=name==='brooklyn' ? .458:.782
              if(name==='brooklyn')ground='wood'
              else park=max(park,.774)
           }
           break
         case 'whitehall':case 'seaport':case 'liberty':
           if(o.dist<20){river=true;water=max(water,.704)}
           break
       }
    }
    // Surveyed storefronts share the same threshold as walking physics.
    // Ease the street away over the first few steps into an open shop.
    if(!k.flying&&!k.playerCar?.active&&hall<.5){
       const door=k.portals?.site?.(x,z)
       if(door&&door.v<.12&&abs(y-door.p.y-1.655)<1.39){
          const inside=clamp((.12-door.v)/2.45)
          hall=max(hall,.665*inside);quiet=max(quiet,.886*inside)
          if(door.v<-.1)ground='tile'
       }
    }
    const schist=world?.parkland?.rockFloor?.(x,z)
    if(Number.isFinite(schist)&&abs(y-schist-1.655)<.88)ground='stone'
    Object.assign(env,{park,water,waterPos,river,hall,quiet,ground,cascade,cafe,run,performanceHall})
 }
 const picks=[],ranks=[]
 function vehicles(sound,now){
    const drivers=k.world?.motion?.v?.drivers
    const {x,z,y,c:cs,s:sn}=listener,N=voices.length
    let density=0
    const texture=score?.has('streetBusy')
    picks.length=0;ranks.length=0
    function consider(q){
       if(texture&&q===k.rider)return
       const dx=q.x-x,dz=q.z-z
       if(abs(dx)>86||abs(dz)>86)return
       const floor=q.r?.deck?q.roadY:q.dirty&&!q.elevated?undefined:q.y
       const dy=Number.isFinite(floor)?floor+.61-y:0
       const d=dx*dx+dz*dz+dy*dy
       if(!(d<7396))return
       const heavy=!!q.bus
       density+=near(d,7396)*(heavy?1.85:1)
       let score=d*(heavy ? .41:1)*((q.speed||0)<.5?1.43:1)
       for(const v of voices)if(v.owner===q){score*=.746;break}
       let i=picks.length
       if(i===N&&score>=ranks[i-1])return
       while(i>0&&ranks[i-1]>score){
          if(i<N){picks[i]=picks[i-1];ranks[i]=ranks[i-1]}
          i--
       }
       ranks[i]=score;picks[i]=q
    }
    if(sound>.01){
       if(drivers)for(const q of drivers)consider(q)
       if(k.traffic&&abs(x)<331&&abs(z+80)<461)for(const q of k.traffic)consider(q)
    }
    // Retain a moving driver's voice while it passes. A bus gets priority and
    // releases its brakes on the same stop and door flags as the renderer.
    for(const v of voices)if(v.owner&&!picks.includes(v.owner))v.owner=null
    for(const q of picks)if(!voices.some(v=>v.owner===q)){
       const v=voices.find(v=>!v.owner)
       v.owner=q;v.speed=q.speed||0;v.door=q.bus?.open||0;v.hiss=now;v.at=now;v.wallAt=0
    }
    for(const v of voices){
       const q=v.owner
       if(!q){play(v.motor,0);play(v.tires,0);continue}
       // Culled vehicles can still be audible. Avoid a stale mesh height
       // for a moving vehicle, especially on a deck above another road.
       let floor=q.r?.deck?q.roadY:q.y
       if(q.dirty&&!q.r?.deck&&!q.elevated&&k.height){
          const x=q.x,z=q.z
          if(z> -7400&&z< -6700&&x< -570&&x> -1480&&window.CityTransverse?.ground)
            floor=window.CityTransverse.ground(k.height,x,z)
          else if(z< -18120&&z> -18339&&x> -2675&&x< -2575)
            floor=window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z)??k.height(x,z)
          else floor=k.height(x,z)
       }
       const X=q.x-x,Z=q.z-z,Y=Number.isFinite(floor)?floor+.61-y:0
       const d=hypot(X,Z,Y,2.35),p=(X*cs+Z*sn)/d,front=(X*sn-Z*cs)/d
       const velocity=max(0,q.speed||0),bus=!!q.bus,load=clamp((velocity-v.speed)/max(.055,(now-v.at)*5.3))
       const ux=velocity*(q.dx??(q.axis==='X'?q.direction:0)),uz=velocity*(q.dz??(q.axis==='Z'?q.direction:0))
       // Sound arriving from the same heading and at the same speed
       // has no Doppler shift. A head-on pass uses both velocities.
       const source=(ux*X+uz*Z)/d,observer=(listener.vx*X+listener.vz*Z)/d
       const doppler=(343+observer)/(343+source),roll=clamp(velocity/10.82)
       const level=(bus?1.63:1)*(.88+.12*front)*min(1,6.1/(d+1.87))*near(d,87)**1.21
       const note=(bus ? .666:.906+((q.model||0)%5)*.05)+roll*(bus ? .792:1.031)+load*.113
       const direct=texture?score.traffic(q,v,listener,d,p,X,Z,Y,ux-listener.vx,uz-listener.vz,doppler,load,level,now):1
       play(v.motor,direct*level*(.068+.045*roll+.032*load)*(texture?.43:1),p,note*doppler)
       play(v.tires,direct*level*(.003+.122*roll)*(texture?.53:1),p,(.693+.488*roll)*doppler)
       if(bus){
          const open=q.bus.open||0
          if(now>v.hiss&&level>.18&&(!texture||!v.hidden)){
             if(texture&&(open>.04&&v.door<=.04||v.speed>.28&&velocity<=.28||open<.041&&v.door>=.041))
                score.hit(score.choose('busHiss'),level*.077,p,.86+.19*random(),0,street)
             if(open>.04&&v.door<=.04){
                hit('air',level*(texture?.05:.24),p,.93,0,street);hit('latch',level*.18,p,.84,.414,street);v.hiss=now+.8
             }else if(open<.041&&v.door>=.041){
                hit('latch',level*.27,p,.81,0,street);hit('air',level*(texture?.039:.133),p,1.26,.036,street);v.hiss=now+1
             }else if(v.speed>.28&&velocity<=.28){
                hit('air',level*(texture?.036:.157),p,.721,0,street);v.hiss=now+.29
             }
          }
          v.door=open
       }
       v.speed=velocity;v.at=now
    }
    return clamp(density/13)
 }

 // One physical service owns both the platform and interior mix. Only
 // approaching its platform or riding creates this state or requests PA.
 let nassau
 function subwayAudio(){
    let primed=false,bank,cues,voice,journey,said=0,skipping=false,origin,station,meters
    const line={live:false,step,leave,silence}
    async function prime(){
       primed=true
       if(!score||!ctx.decodeAudioData||typeof fetch!=='function')return
       if(omitted?.includes('data/subway-voice.json')||omitted?.includes('data/subway-voice.ogg'))return
       const stats=k.recordingStats
       if(stats)stats.subwayVoice='loading'
       try{
          const sheet=await fetch('data/subway-voice.json')
          if(!sheet.ok)throw Error('No PA cue sheet')
          const index=await sheet.json()
          const response=await fetch('data/subway-voice.ogg')
          if(!response.ok)throw Error('No PA recording')
          const decoded=await ctx.decodeAudioData(await response.arrayBuffer())
          for(const id of ['closing','nextBowery','nextCanal','arrivalBowery','arrivalCanal']){
             const row=index[id]
             if(!Number.isFinite(row?.start)||!Number.isFinite(row.duration)||
               row.start<0||row.duration<=.05||row.start+row.duration>decoded.duration+.001)
                throw Error('Invalid PA segment')
          }
          cues=index;bank=decoded
          if(stats){
             stats.subwayVoice='ready'
             stats.subwayVoiceBytes=4*decoded.numberOfChannels*decoded.length
          }
       }catch{
          if(stats)stats.subwayVoice='unavailable'
       }
    }
    function silence(){
       if(!voice)return
       target(voice.g.gain,0,.013)
       voice.s.stop(ctx.currentTime+.058)
       voice=null;listener.cabinPA=false
    }
    function leave(){
       silence()
       line.live=false
       journey=origin=station=meters=undefined
       previousTrain=axle=undefined
    }
    function announce(id,flag,remaining,side){
       if(said&flag||!bank)return
       said|=flag
       const row=cues[id]
       // A cold decode may still fit the window. Never join mid-word,
       // speak across a door warning, or replay a missed call after a skip.
       if(voice||row.duration+.046>remaining||events.size>=maxEvents)return
       const s=ctx.createBufferSource(),p=pan(room,side*.21),g=gain(p,.82)
       const low=ctx.createBiquadFilter(),mid=ctx.createBiquadFilter(),high=ctx.createBiquadFilter()
       low.type='highpass';low.frequency.value=239;low.Q.value=-1.5
       mid.type='peaking';mid.frequency.value=1790;mid.Q.value=.95;mid.gain.value=2.8
       high.type='lowpass';high.frequency.value=4890;high.Q.value=-1.5
       s.buffer=bank;s.connect(low);low.connect(mid);mid.connect(high);high.connect(g)
       events.add(s);voice={s,g,flag};listener.cabinPA=true
       s.onended=()=>{
          if(voice?.s===s){voice=null;listener.cabinPA=false}
          events.delete(s)
          s.disconnect();low.disconnect();mid.disconnect();high.disconnect();g.disconnect();p.disconnect()
       }
       s.start(ctx.currentTime,row.start,row.duration)
       const stats=k.recordingStats?.fired
       if(stats)stats[id]=(stats[id]||0)+1
    }
    function calls(q,t,side){
       const arrival=q.station!==q.from,toBowery=q.from==='subway'
       if(q.requested&&!skipping){skipping=true;silence()}
       // Simulation time can jump while a decoded line is still playing.
       if(voice&&(voice.flag===4?(!arrival||t>=22.95):arrival||t>=(voice.flag===1?44.25:60.8)))silence()
       if(arrival){
          if(t>=18.7&&t<22.95)announce(toBowery?'arrivalBowery':'arrivalCanal',4,22.95-t,side)
       }else if(!skipping){
          if(t>=41&&t<44.25)announce('closing',1,44.25-t,side)
          if(t>=54.1&&t<60.8)announce(toBowery?'nextBowery':'nextCanal',2,60.8-t,side)
       }
    }
    function doors(close,p,level,late){
       if(level<.006)return
       const speed=1.51/(close?1.74:1.45)
       // The sample and the synthesized release are alternatives. The
       // leaf motor and roller run until the actual end of the door stroke.
       if(!score?.subwayAir?.(close,.027*level,p))hit('air',.245*level,p,close?.91:1.04)
       hit('doors',.237*level,p,speed,0,room,late*speed)
       hit('joint',.091*level,p,1.27)
    }
    function step(q,inside,depth){
       const v=listener,t=q.phase,site=inside?q.station:q.id,pose=q.pose
       const first=journey!==(inside?q:null)
       if(first){
          silence()
          journey=inside?q:null;said=0;skipping=false
       }
       line.live=true
       const valid=!first&&station===site&&origin===q.from&&t>=previousTrain&&t-previousTrain<.55
       // The ambient pose is at the open side of car four, with X down
       // the track. A boarded camera uses Z forward from that car's centre.
       const dx=v.x-pose.x,dz=v.z-pose.z
       const u=inside?dx*pose.s+dz*pose.c:dx*pose.c-dz*pose.s
       const x=inside?1.48-(dx*pose.c-dz*pose.s):-(dx*pose.s+dz*pose.c)
       const side=inside?pose.c*v.c-pose.s*v.s:pose.s*v.c+pose.c*v.s
       const along=inside?pose.s*v.c+pose.c*v.s:pose.c*v.c-pose.s*v.s
       const y=inside?1.08:v.y-pose.y-1.12
       // Car 4 is zero-based. Four cars trail it and three lead it.
       const doorU=2.29+4.58*min(13,max(-18,round((u-2.29)/4.58)))
       const gap=inside?(u<0?-1:1)*(abs(u)>4.58?6.87:2.29)-u:doorU-u
       const offset=inside?0:min(64.12,max(-82.44,u))-u
       const range=hypot(offset,x,y,1.7),doorRange=hypot(gap,x,y,1.42)
       const shell=inside?1:depth*min(1,8/range)*near(range,105)
       const proximity=inside?.97-.043*min(5,doorRange):depth*min(1,6/doorRange)*near(doorRange,72)
       const p=.91*(gap*along+x*side)/doorRange
       const railPan=inside?-.26*side:.9*(offset*along+x*side)/range
       if(!primed&&(inside||proximity>.18))prime()
       if(inside)calls(q,t,p)
       // Traction motor pitch, short paired wheel contacts, and the
       // changing reflection of the tunnel walls all follow signed travel.
       const speed=inside?abs(q.speed):.7*min(22,max(0,t-50,22-t))
       const load=clamp(speed/16.35),stop=clamp(speed/1.8)*near(speed,8)
       const wall=inside?q.tunnel:q.sealed||0
       const distance=inside?q.distance:q.d
       const passing=sin(distance*.293)
       const turn=inside?wall*clamp((speed-6)/5):0
       const talk=listener.cabinPA?.69:1
       const run=shell*talk,coast=t<22
       // At cruise the recorded carriage supplies most of the weight.
       // Keep a fully mechanical mix when optional banks are unavailable.
       const cabin=inside&&score?.has('railRun')
       const motion=run*(inside?(cabin?.42:.88):1)
       const roll=.132*stop+.34*load+.023
       play(rails,motion*roll*(1+wall*(.29+.074*passing)),railPan,.49+.91*load)
       play(wheel,motion*(.014+.074*stop+.135*load+.081*turn),railPan,.593+.742*load+.052*turn*passing)
       play(traction,run*(inside?.77:1)*(.009+.102*load+.132*stop)*(coast?.76:1),
         railPan,.56+1.85*Math.sqrt(load)+.039*turn*passing)
       const joint=floor(inside?distance/12.192:-u/9.16)
       if(valid){
          if(joint!==axle&&speed>2&&abs(joint-axle)===1){
             const a=(joint&1?1:-1)*.184*along
             const strike=run*(inside?.147:.232)*(.52+.48*load)
             hit('joint',strike,railPan*.77+a,.89+.125*random())
             hit('joint',.717*strike,railPan*.77-a,1.064,min(.216,1.88/speed))
          }
          if(inside&&turn>.38&&((meters<91&&distance>=91)||(meters<197&&distance>=197))){
             hit('brake',.078*run,side*(distance<154?.7:-.68),distance<154?.79:1.119)
          }
          if(previousTrain<19.28&&t>=19.28)hit('brake',run*(inside?.114:.191),railPan)
          if(previousTrain<23&&t>=23)doors(false,p,proximity,t-23)
          if(previousTrain<24.45&&t>=24.45)hit('latch',.24*proximity,p,.95)
          if(previousTrain<44.35&&t>=44.35){
             hit('chime',.235*proximity,p)
             hit('chime',.213*proximity,p,.84,.375)
          }
          if(previousTrain<46&&t>=46)doors(true,p,proximity,t-46)
          if(previousTrain<47.74&&t>=47.74)hit('latch',.333*proximity,p,.86)
          if(previousTrain<49.5&&t>=49.5)hit('air',.186*shell,railPan,.748)
       }
       previousTrain=t;axle=joint;meters=distance;origin=q.from;station=site
    }
    return line
 }

 // Fallback for the original self-running Canal platform shader.
 // Track the nearest section and listen for leading/trailing axles and doors.
 function train(point,yaw,time,depth){
    const ride=listener.railCar
    if(ride?.localSubway||point?.site&&depth>.012&&k.subTrain?.at){
       const inside=!!ride?.localSubway
       const q=inside?ride:k.subTrain.at(time)
       if(q?.pose&&(inside||q.id===point.site.name)){
          nassau??=subwayAudio()
          nassau.step(q,inside,depth)
          return
       }
       // The service can be visible at the other station. A second
       // independent train must never run through this empty platform.
       point=null
    }
    if(nassau?.live)nassau.leave()
    if(!point||depth<.012){
       play(rails,0);play(wheel,0);play(traction,0)
       axle=previousTrain=undefined
       return
    }
    const t=((time+5)%88+88)%88,d=min(22,max(0,t-50))-min(22,max(0,22-t))
    const center=18+.35*d*abs(d),speed=t<72? .7*abs(d):0
    const dx=center-point.u,u=dx-min(73.28,max(-73.28,dx)),v=10.527-point.v
    const dist=hypot(u,v,point.feet+7.89,1.61),a=yaw+k.world.marks.station.b.ry
    const p=.94*(u*cos(a)+v*sin(a))/dist
    const platform=clamp((-point.feet-3.73)/4.16)
    const level=depth*(.191+.809*platform)*min(1,12/(dist+4))*near(dist,115)
    const rolling=clamp(speed/11),nearStop=clamp(speed/1.8)*near(speed,8)
    play(rails,level*(.047+.314*rolling+.121*nearStop),p,.488+.795*rolling)
    play(wheel,level*(.015+.124*rolling+.07*nearStop),p,.571+.687*rolling)
    play(traction,level*(.015+.121*rolling+.143*nearStop),p,.528+rolling*1.844)
    const n=floor(dx/9.16)
    if(t>=previousTrain&&t-previousTrain<1.1){
       if(n!==axle&&abs(dx)<74&&speed>2){
          hit('joint',.31*level,p,.91+random()*.118)
          hit('joint',.217*level,p,.893,min(.204,1.28/speed))
       }
       const cue=at=>previousTrain<at&&at<=t
       if(cue(19.28))hit('brake',.191*level,p)
       if(cue(22.83))hit('air',.31*level,p)
       if(cue(23))hit('doors',.262*level,p,1.04)
       if(cue(24.45))hit('latch',.25*level,p,.94)
       if(cue(44.35)){
          hit('chime',.23*level,p)
          hit('chime',.209*level,p,.84,.375)
       }
       if(cue(46))hit('doors',.257*level,p,.868)
       if(cue(47.74))hit('latch',.339*level,p,.861)
       if(cue(49.5))hit('air',.254*level,p,.814)
    }
    previousTrain=t;axle=n
 }
 // The score starts from the simulation beat when the listener reaches
 // the foyer. Silence remote venues before the next soundscape scan.
 let quartet,karaokeNodes,karaokeOwner,recitals,lyceum,paramount,solstice,cinema,bands,square,george,midnight,garden
 function silenceVenues(){
    recitals?.silence()
    lyceum?.silence()
    paramount?.silence()
    solstice?.silence()
    cinema?.silence()
    midnight?.silence()
    garden?.silence()
    bands?.silence()
    square?.silence()
    george?.silence()
    quartet?.silence()
    if(karaokeOwner){
       karaokeOwner.silence()
       target(karaokeNodes.level.gain,0,.026)
       karaokeOwner=null
    }
 }
 function music(x,z,y,yaw,time,now){
    const gig=!k.flying&&window.CityStageShow?.source(k,k.eye)
    if(gig){
      if(!bands){bands=window.CityStageShow(ctx,room);k.bands=bands.stats}
      bands.update(gig,k.eye,yaw,time,now)
    }else bands?.silence()
    if(!k.flying&&window.GeorgeNave?.music?.(k.eye)){
      if(!george){george=window.GeorgeNave.attach(ctx,room);k.george=george.stats}
      george.update(k.eye,yaw,time,now)
    }else george?.silence()
    if(!k.flying&&window.StuyvesantSquare?.music?.(k.eye)){
      if(!square){square=window.StuyvesantSquare.attach(ctx,room);k.squareMusic=square.stats}
      square.update(k.eye,yaw,time,now)
    }else square?.silence()
    if(!k.flying&&window.LyceumPlay?.voice?.(k.eye)){
      if(!lyceum){lyceum=window.LyceumPlay.attach(ctx,room);k.lyceum=lyceum.stats}
      lyceum.update(k.eye,yaw,time,now)
    }else lyceum?.silence()
    if(!k.flying&&window.ParamountClub?.voice?.(k.eye)){
      if(!paramount){paramount=window.ParamountClub.attach(ctx,room);k.paramount=paramount.stats}
      paramount.update(k.eye,yaw,time,now)
    }else paramount?.silence()
    if(!k.flying&&window.MinskoffHouse?.voice?.(k.eye)){
      if(!solstice){solstice=window.MinskoffHouse.attach(ctx,room);k.solstice=solstice.stats}
      solstice.update(k.eye,yaw,time,now)
    }else solstice?.silence()
    if(!k.flying&&window.RegalCinema?.voice?.(k.eye)){
      if(!cinema){cinema=window.RegalCinema.attach(ctx,room);k.cinema=cinema.stats}
      cinema.update(k.eye,yaw,time,now)
    }else cinema?.silence()
    if(!k.flying&&window.OneTimes?.voice?.(k.eye)){
      if(!midnight){midnight=window.OneTimes.attach(ctx,room);k.midnight=midnight.stats}
      midnight.update(k.eye,yaw,time,now)
    }else midnight?.silence()
    if(!k.flying&&window.GardenGame?.music?.(k.eye)){
      if(!garden){garden=window.GardenGame.attach(ctx,room);k.gardenMusic=garden.stats}
      garden.update(k.eye,yaw,time,now)
    }else garden?.silence()
    if(window.CityRecitals&&!k.flying){
      const pianist=window.MarquisPianist?.(k.eye),clock=window.DelacorteClock?.voice?.(k.eye,time)
      if(!recitals&&(pianist||clock||window.CityRecitals.cafe?.(k.eye))){
        recitals=window.CityRecitals(ctx,room)
        k.recitals=recitals.stats
      }
      recitals?.update(pianist,clock,k.eye,yaw,time,now)
    }else recitals?.silence()
    let audible=false
    const hall=env.performanceHall
    if(hall&&window.CityQuartet&&!k.flying){
      const [u,v]=hall.toLocal(x,z)
      if(Math.abs(u)<20.1&&v>-30.72&&v<23.2&&y>hall.Y-.3&&y<hall.Y+24){
        if(!quartet){quartet=window.CityQuartet(ctx,room);k.quartet=quartet.stats}
        quartet.update(time,now,u,v,y-hall.Y,yaw+hall.b.ry)
        audible=true
      }
    }
    if(!audible)quartet?.silence()
    const q=k.karaoke
    if(q&&!k.flying&&abs(x-q.x)<16&&abs(z-q.z)<16&&abs(y-q.y-1.655)<2.89){
      const dx=q.x-x,dz=q.z-z,r=hypot(dx,dz)
      if(r<14){
        if(!karaokeNodes){
          const panner=pan(room),tone=ctx.createBiquadFilter()
          tone.type='lowpass';tone.Q.value=.37;tone.frequency.value=4800;tone.connect(panner)
          karaokeNodes={panner,tone,level:gain(tone)}
        }
        if(karaokeOwner&&q!==karaokeOwner)karaokeOwner.silence()
        karaokeOwner=q
        const {level,panner,tone}=karaokeNodes
        const spread=near(max(r-1.79,0),11.9)
        target(panner.pan,.78*(dx*cos(yaw)+dz*sin(yaw))/hypot(r,1.19))
        target(level.gain,.746*spread**2)
        target(tone.frequency,374+5516*spread**3)
        q.update(ctx,level,time,now)
        return
      }
    }
    if(karaokeOwner){
      karaokeOwner.silence()
      target(karaokeNodes.level.gain,0,.047)
      karaokeOwner=null
    }
 }
 const strokes=new WeakMap(),rides=k.rideAudio={catch:0,release:0,latch:0,bell:0}
 let lastCycle,ratchet,tread,oldCrank=0,oldSpin=0

 // Trigger on the actual leg cycles. At a walk there are four impacts.
 // In trot the diagonal pairs land nearly together. A change of camera
 // changes only the stereo position, never the contact timing.
 let wheelBed,lastCab
 const footTimes=[0,0,0,0]
 function cabSounds(x,z,yaw){
    const trip=k.skiff?.carriage?k.skiff:null,cab=trip?.state
    if(!cab){
       if(lastCab&&wheelBed)play(wheelBed,0,0,1,.117)
       lastCab=null
       return
    }
    const {speed,phase,hoof}=cab
    const p=clamp((speed-2.21)/1.132),trot=p*p*(3-2*p)
    const dx=hoof?.x-x,dz=hoof?.z-z
    const far=Number.isFinite(dx+dz)?hypot(dx,dz):3
    const pan=Number.isFinite(dx+dz)?.782*(dx*cos(yaw)+dz*sin(yaw))/hypot(far,1):0
    const roll=clamp(speed/3.9)
    wheelBed??=loop('rush',dry)
    play(wheelBed,.125*roll,-.234*pan,.43+.116*speed,.131)
    for(let j=0;j<4;j++){
       const f=phase-(j>=2?.5:0)-(j%2?.251+.249*trot:0)
       const old=footTimes[j];footTimes[j]=f
       if(lastCab!==trip||floor(f)<=floor(old)||f-old>.448||speed<.129)continue
       const volume=(.871+.163*random())*(.147+.13*clamp(speed/2.58))/(1+.009*far*far)
       const pos=pan+(j<2?.086:-.086),delay=(.003+random()*.009)*(j%2)
       hit('hoof'+j,volume,pos,.929+.142*random(),delay,dry)
       if(j===1)hit('tack',.088+.039*roll,pos,.86+.222*random(),.061,dry)
       if(j===0&&(floor(f)%2===0))hit('spring',.163,-.23*pan,.783+.39*roll,.036,dry)
       rides.hooves=(rides.hooves||0)+1
    }
    lastCab=trip
 }
 function motionSounds(x,z,y,yaw,sec){
    cabSounds(x,z,yaw)
    const r=k.bikeRide?.riding&&k.bikeRide.bike
    if(r&&r!==lastCycle)prepareBell()
    if((r||lastCycle)&&r!==lastCycle){
       hit('bikeLock',.234,.14,r?1:.84)
       hit('bikeLock',.138,-.17,r?.953:.76,.067)
       rides.latch++
    }
    const fast=abs(r?.speed||0),coast=fast>.832&&r===lastCycle&&
       abs(r.crank-oldCrank)<.01&&abs(r.spin-oldSpin)>.025
    if(r||lastCycle){
       ratchet??=loop('freewheel',dry);tread??=loop('rush',dry)
       const follow=listener.follow,offset=sin((r?.yaw||0)-yaw)*(1-.71*follow)
       const centre=.74*listener.side
       play(ratchet,coast?.179*(1-.44*follow):0,centre-.62*offset,.328+fast*.206,.053)
       play(tread,.163*clamp(fast/7.4)*(1-.37*follow),centre+.323*offset,.44+.098*fast,.108)
       if(r)score?.bicycle?.(r,fast,env.ground)
       oldCrank=r?.crank;oldSpin=r?.spin
    }
    lastCycle=r
    const fleet=k.rowboats,own=fleet?.ride?.vessel
    if(!fleet||x< -1650||x> -580||z< -6880||z> -5880||y>34)return
    for(const b of fleet.boats){
       const pilot=b===own,spread=pilot?b.deploy:1
       if(pilot&&(!k.skiff||spread<.35))continue
       const u=b.x-x,v=b.z-z,d=hypot(u,v,b.y-y)
       if(!Number.isFinite(d)||d>26)continue
       const beats=(pilot?b.stroke:sec*b.beat+b.phase)/tau
       const prior=strokes.get(b)
       strokes.set(b,beats)
       if(prior==null||beats<=prior||beats-prior>.41)continue
       // Match the .405-cycle pull. Suppress catch-up after a teleport.
       const take=floor(beats-.013)>floor(prior-.013)
       const drip=floor(beats-.402)>floor(prior-.402)
       if(!take&&!drip)continue
       if(take)rides.catch++
       if(drip)rides.release++
       const power=.326*near(d,26)*spread/(1+.046*d*d)
       const speed=(.95+.11*random())*min(1.354,max(.81,b.beat*.435))
       if(take)hit('lock'+floor(random()*3),power*.866,
          .72*(u*cos(yaw)+v*sin(yaw))/hypot(d,1),speed,0,dry)
       for(let side of [-1,1]){
          const X=u+side*1.942*b.dz,Z=v-side*1.942*b.dx
          const bearing=.921*(X*cos(yaw)+Z*sin(yaw))/hypot(X,Z,1.16)
          const pitch=speed*(.926+random()*.142)
          hit((take?'pull':'drip')+floor(3*random()),power*(take?.87:.794),
             bearing,pitch,.028*random(),dry)
       }
    }
 }
 // Inverter and reduction harmonics share one smoothly pitched cycle.
 // Road noise and the two tyre contacts use the city's existing banks.
 // Load this much smaller second bank on the first powered, audible
 // drive. Unplug its loops when leaving the vehicle, even after parking.
 let electric,motorPending=false,motorReady=false,nextToot=0,oldImpact,pendingBump=0,hornUntil=0
 let hornId=0
 // Other street actors read this in simulation time. Keep the last event
 // stable across frames and publish only if an actual source started.
 function reportHorn(x,y,z,player=false){
    if(!Number.isFinite(x+z))return
    if(!Number.isFinite(y))y=k.height?.(x,z)??k.eye.y-1.6
    k.streetHorn={x,y,z,at:k.time?.value??ctx.currentTime,id:++hornId,player}
 }
 k.driveHorn=()=>{
    if(!active||holding||k.menu?.open||k.photo?.active||!k.playerCar?.active||ctx.currentTime<nextToot)return
    if(!ready){hornUntil=ctx.currentTime+.24;return}
    nextToot=ctx.currentTime+.58
    const car=k.playerCar,side=carPan(.423*((car.fx||0)*listener.c+(car.fz||0)*listener.s))
    const inside=inVehicle(car),before=events.size
    if(!score?.hit('horn',inside?.091:.197*(1-.22*(field?.chase||0)),side,.996,0,inside&&electric?electric.filter:room)){
       hit('horn',k.playerCar.cockpit?.23:.36,.02,.947,0,dry)
       hit('horn',k.playerCar.cockpit?.134:.205,-.07,1.13,.014,room)
    }
    if(events.size>before)reportHorn(car.x+1.66*car.fx,car.y,car.z+1.66*car.fz,true)
 }
 function powertrain(){
    const filter=ctx.createBiquadFilter()
    filter.type='lowpass';filter.frequency.value=7210;filter.Q.value=-3;filter.connect(room)
    const bank=[]
    function voice(name,pan=0){
       const v=loop(name,filter,1,pan)
       bank.push(v)
       return v
    }
    return {drive:voice('inverter'),mesh:voice('gear'),left:voice('contact',-.58),right:voice('contact',.58),
       roll:voice('rumble'),wind:voice('rush'),stone:voice('setts'),slide:voice('rubber'),scrape:voice('scrape'),
       bank,filter,nextImpact:0,nextBump:0,nextJoint:0,bounce:false,contact:0,inSeat:false,nextClick:0,
       patch:new Float64Array(4),delta:new Float64Array(4),axleAt:[0,0]}
 }
 function releaseCar(){
    if(!electric)return
    score?.exit()
    const {bank,filter}=electric
    for(const v of bank){
       target(v.a,0,.018)
       v.source.stop(ctx.currentTime+.112)
       loops.splice(loops.indexOf(v),1)
    }
    bank[0].source.onended=()=>filter.disconnect()
    electric=undefined
    oldImpact=undefined
    pendingBump=0
 }
 // Street users have a soft contact and an independent landing. A
 // bicycle adds the loose metal frame as it tips over, never glass.
 let lastRoad=0
 function roadSounds(x,z,yaw,inside){
   const notes=k.roadActors?.sounds
   if(!notes?.length||notes[notes.length-1].id<=lastRoad)return
   for(const note of notes){
     if(note.id<=lastRoad)continue
     lastRoad=note.id
     const dx=note.x-x,dz=note.z-z,d=hypot(dx,dz,max(1.44,listener.y-listener.bodyY+1.23))
     if(note.age>.228||d>39)continue
     const level=(inside?.73:1)*clamp(1-d/40)/(1+.032*d)
     const p=(dx*cos(yaw)+dz*sin(yaw))/d*.86
     const frame=note.kind==='frame',ground=note.kind==='fall'
     const delay=inside&&!ground&&!frame?0:max(0,d/343-(note.age||0))
     const ride=note.kind==='cycle'||frame
     const f=.943+.123*random(),v=clamp(note.speed/(frame?4.8:13))
     const bus=inside&&electric?electric.filter:room
     if(score?.has('thud1')){
       const level0=level*(.27+.73*v)
       if(!frame)score.hit(score.choose(ground?'hardLand':'thud'),level0*(ground?.092:.189),p,f*(ground?.869:.934),delay,bus)
       if(!frame)score.hit(score.choose(ground?'scuff':'swish',ground?3:2),.051*level0,p*.94,f,delay+.022,bus)
       if(ride){
         score.hit(score.choose('metal',3),level0*(frame?.067:.106),p,f*1.313,delay+.008,bus)
         score.hit(score.choose('debris'),level0*.047,p*.83,f*1.193,delay+.067,bus)
       }
       if(!ground&&!frame&&inside)score.hit('cabinHit',level0*.059,-p*.28,f,delay+.013,dry)
     }else{
       hit(ground?'concrete':'axle',level*(.118+.409*v),p,f,delay,bus)
       if(ride)hit('joint',level*(.096+.261*v),p,1.316*f,delay+.028,bus)
     }
   }
 }
 function collision(e,q,now,c,s,inside){
    if(!q||q.id==null||q.id===oldImpact)return
    oldImpact=q.id
    const v=q.normalSpeed||0,kind=q.kind
    if(q.age>.243||v<.34)return
    // The physics step may separate and re-contact a panel several
    // times. One hard strike gets one bodywork burst. A new face or a
    // much harder second contact should still come through immediately.
    const end=abs(q.along||0)>.61?(q.along<0?-1:1):0
    const zone=end?end*(abs(q.side||0)>.62?(q.side<0?3:4):1):(q.side<0?-2:2)
    const repeat=kind===e.contactKind&&zone===e.contactZone&&now<e.contactAt+.91&&v<max(1.8,e.contact*1.24)
    e.nextBump=now+.213
    if(repeat&&now<e.contactAt+.218||now<e.nextImpact&&v<e.contact*.816)return
    e.contact=v;e.contactZone=zone;e.contactKind=kind;e.contactAt=now;e.nextImpact=now+.127
    const side=max(-1,min(1,(q.side||0)*c+(q.along||0)*s))
    const dx=q.x-listener.x,dz=q.z-listener.z,dy=(q.y??listener.bodyY)-listener.y
    const distance=Number.isFinite(dx+dz+dy)?hypot(dx,dz,dy,.69):0
    const p=distance?.897*(dx*listener.c+dz*listener.s)/distance:carPan((inside?.733:.83)*side)
    const delay=inside?0:max(0,distance/343-(q.age||0))
    const gain=(repeat?.47:1)*(inside?1:1-.29*clamp((distance-2.42)/5.9))
    const strength=clamp(v*.079),f=.952+.093*random(),pitch=(kind==='bus'||kind==='trailer'?.81:1)*f
    if(score?.crash(q,p,inside,pitch,gain,delay,e.filter,repeat))return
    if(repeat)return
    if(kind==='kerb'||kind==='bench'||kind==='bin'||kind==='hydrant'){
       hit('axle',.157+.574*strength,p,1.046*f,0,e.filter)
       if(v>1.2)hit('joint',.094+.247*strength,p*.88,.772*f,.066,e.filter)
       return
    }
    const metal=clamp((v-1.95)/9.19),shards=clamp((v-7.9)*.137)
    const angular=q.speed?clamp(v/abs(q.speed)):1
    hit('axle',.142+.757*strength,p*.71,pitch*(1-.315*strength),0,e.filter)
    hit('bumper',.112+.58*strength,p,pitch,.005,e.filter)
    hit('bodywork',metal*(kind==='wall'?.736:.901),p*.85,pitch,.015,e.filter)
    hit('fragments',shards*(.359+.333*angular),p,f,.049,e.filter)
    if(metal>.29)hit('axle',.257*metal,-p*.483,.716*f,.094,e.filter)
 }
 // Sample the actual animated door and transfer, including accelerated
 // entry. Cross each edge once, even if a slow frame spans a key pose.
 function doorCues(e,car,c,s){
    const kind=car.boarding
    if(!kind){
       e.transfer=null
       // The rear passenger walks to and from the cab in first person.
       // Driver cues below and the rear door recording run independently.
       const path=car.tour&&k.cabView?.approach
       if(path)score?.approach(path.track,path,car,listener,ctx.currentTime)
       return
    }
    const entering=kind==='in',open=clamp((car.door||0)/(car.doorMax||1))
    const progress=entering?car.boardProgress:1-car.boardProgress
    const sign=car.doorSide===1?1:-1
    let d=e.transfer
    if(!d||d.owner!==car||d.kind!==kind){
       // A second press can reverse the walk or a partially open door.
       // A retrace without a swing must never slam a still-closed door.
       const retrace=d&&d.owner===car&&!entering&&d.kind==='in'&&!d.shut&&progress>.016
       d=e.transfer={owner:car,kind,release:retrace||progress>.32,swing:retrace||progress>.48,
          belt:!entering||progress>.764,shut:progress>(entering?.954:.876),
          peak:retrace?d.peak:0,pitch:.963+.066*random(),seat:progress>.526||retrace&&!d.seat}
       if(entering&&progress<.09)score?.hit('unlock',.054,carPan(sign*.46*c),d.pitch)
    }
    if(car.boardMotion)score?.approach(d,car.boardMotion,car,listener,ctx.currentTime)
    d.peak=max(d.peak,open)
    const p=carPan(.689*sign*c+.084*s)
    if(!d.release&&(car.latch>.19||open>.028||progress>(entering?.142:.094))){
       d.release=true
       if(!score?.hit('handle',.082,p,d.pitch))hit('gtLatch',entering?.367:.326,p,d.pitch,0,room)
    }
    if(!d.swing&&(open>.362||progress>(entering?.287:.18))){
       d.swing=true
       if(!score?.hit(entering?'open1':'open2',.077,p,d.pitch))hit('gtSwing',.066,p,d.pitch,0,room)
    }
    if(!d.seat&&progress>(entering?.44:.26)){
       d.seat=true
       score?.hit('seat',.047,p*.68,entering?d.pitch:d.pitch*1.08,0,dry)
    }
    if(!d.belt&&progress>.641){
       d.belt=true
       if(!score?.hit('belt',.058,-.32*sign,d.pitch,0,dry))hit('gtBelt',.173,-.32*sign,d.pitch,0,dry)
    }
    if(!d.shut&&d.peak>.075&&progress>.58&&(open<.074||progress>(entering?.944:.855))){
       d.shut=true
       if(!score?.hit(entering&&car.view===1?'insideClose':entering?'close1':'close2',.162*(.46+.54*d.peak),p*.82,d.pitch))
          hit('gtClose',entering?.523:.468,p*.82,d.pitch*(entering?.957:1),0,room)
    }
 }
 // Undo the pitch and roll in the hub solver. Compare changes across
 // the axle pairs so ordinary grade, braking dive and a textured patch
 // of setts cannot trigger a run of sharp suspension knocks.
 function wheelEdges(e,car,now,speed,c,s,bias,bridge){
    const bump=clamp(max(car.bump||0,pendingBump)),distance=car.distance
    pendingBump=0
    const measured=score?.has('thud1')&&car.suspension?.length===4
    const travel=distance-e.lastDistance,settled=travel>=0&&travel<4.6
    e.lastDistance=distance
    let front=true,side=bias,edge=0
    if(measured){
       const pitch=car.pitch||0,roll=car.roll||0,cp=cos(pitch)
       const f=1.46*sin(pitch),r=.829*sin(roll)*cp,w=cos(roll)*cp
       const base=(car.y||0)+.354*(w-1)
       const h=e.patch,t=e.delta
       let lo=Infinity,hi=-Infinity,total=0
       for(let i=0;i<4;i++){
          const y=base+car.suspension[i]*w+(i<2?f:-f)+(i%2?r:-r)
          t[i]=y-h[i];h[i]=y
          lo=min(lo,t[i]);hi=max(hi,t[i]);total+=t[i]
       }
       if(settled&&bump>.174){
          // When both wheels ride the same lip, each axle departs
          // equally from the median. Use world height to break the tie.
          const middle=(total-lo-hi)*.5,pair=abs(t[0]+t[1])-abs(t[2]+t[3])
          for(let i=0;i<4;i++)t[i]=abs(t[i]-middle)
          edge=max(t[0],t[1],t[2],t[3])
          const axle=max(t[0],t[1])-max(t[2],t[3])
          front=abs(axle)<.002?pair>=0:axle>0
          const left=front?t[0]:t[2],right=front?t[1]:t[3]
          side=(right-left)/max(.01,left+right)
       }
    }
    // Deck seams are spaced along the road. Crossing the second axle
    // takes 2.92 metres of travel, even after a hard stop or reversal.
    const direction=car.speed<0?-1:1
    if(!bridge||!settled||abs(car.speed)>.08&&direction!==e.jointDirection){
       e.nextJoint=e.trailing=0
       e.jointDirection=direction
    }
    if(bridge&&!e.nextJoint)e.nextJoint=distance+8.41
    if(bump<.093)e.bounce=false
    if(speed<=.75)return
    const leading=bridge&&distance>=e.nextJoint,trailing=bridge&&e.trailing>0&&distance>=e.trailing
    if(leading)e.nextJoint+=16.7
    if(trailing)e.trailing=0
    if(now<e.nextBump||car.roadHits?.[0]?.age<.218)return
    const joint=leading||trailing
    if(joint){
       if(leading)e.trailing=distance+2.92
       front=leading?direction>0:direction<0
       side=.64*bias
    }else if(measured){
       if(!settled||edge<.018+.008*min(2,travel)||now<e.axleAt[front?0:1])return
    }else if(bump<=.174||e.bounce)return
    e.axleAt[front?0:1]=now+.218;e.bounce=true
    const size=joint?.134+.056*clamp(speed/27):.032+.191*bump
    const pan=carPan(.582*side*c+(front?.287:-.287)*s)
    if(score?.has('thud1')){
       const level=trailing?.147:leading?.197:.184*(.57+.43*clamp(edge/.064))
       score.hit(score.choose('thud'),size*level,pan,trailing?1.38:1.57+.15*random(),0,e.filter)
    }else hit('axle',size*(trailing?.764:1),pan,trailing?1.063:1.18+.093*random(),0,e.filter)
 }
 function wheels(car,yaw,now){
    if(!car?.active){releaseCar();return}
    if(!motorReady){
       if(!motorPending){
          motorPending=true
          loadBank(true,()=>{motorReady=true})
       }
       if(!motorReady)return
    }
    const e=electric??=powertrain()
    const speed=hypot(car.speed,car.drift||0),inside=inVehicle(car),accel=car.accel||0
    const heading=(car.yaw||0)-yaw,c=cos(heading),s=sin(heading)
    const v=clamp(speed/27),rolling=clamp(speed*.681)
    doorCues(e,car,c,s)
    // Match the instrument panel edges. Entering the cockpit partway
    // through a flash, or resuming the guide, must not replay a click.
    const light=!!car.blink,turn=car.indicator||0
    if(inside&&e.inSeat&&light!==e.blink&&(turn||e.turn)&&now>=e.nextClick){
       const arrow=turn||e.turn
       if(car.tour)score?.hit(light?'blinker1':'blinker2',light?.014:.011,.28*s-.12*c,1,0,e.filter)
       else if(!score?.hit(light?'blinker1':'blinker2',light?.042:.034,arrow===2?0:arrow*.184*c,1,0,dry))
          hit('relay',light?.237:.201,arrow===2?0:arrow*.184*c,light?1.012:.828,0,e.filter)
       e.nextClick=now+.089
    }
    e.inSeat=inside;e.blink=light;e.turn=turn
    const stone=car.surface==='setts',bridge=car.surface==='bridge',tunnel=car.surface==='tunnel'
    const lateral=min(1,max(-1,car.steer*speed*speed/22)),lean=abs(lateral)
    const load=clamp(abs(accel)*.154+(car.throttle||0)*.415),regen=clamp((car.speed<0?accel:-accel)*.199)
    const lane=clamp(1.12-speed*.132)*rolling
    const speedHz=max(38,abs(car.speed)*16.37)
    // Keep the traction motor beneath the intake, exhaust and road layers.
    const enclosure=field?.seal??(inside?1:0)
    const cutoff=7730-2690*(field?.tunnel??(tunnel?1:0))
    const cabinHz=1740-445*(field?.rear??0)
    target(e.filter.frequency,cutoff+(cabinHz-cutoff)*enclosure,.081)
    const wind=(.003+.139*v*v)*(bridge?1.24:tunnel?.714:1)*(1-.44*enclosure)
    const grit=(.035+.151*v+.042*lean)*(1-.557*enclosure)*(stone?.664:1)*rolling
    const roll=(.036+.137*v+.017*lean)*(bridge?1.23:tunnel?1.14:1)*rolling
    // Independent front/rear spring forces track load transfer,
    // suspension rebound and camber. Scale pressure by the square
    // root of that side’s mean normal force relative to static load.
    const w=car.wheelLoad
    const left=w?Math.sqrt(min(2.2,max(0,(w[0]+w[2])*.5))):1
    const right=w?Math.sqrt(min(2.2,max(0,(w[1]+w[3])*.5))):1
    const contact=.5*(left+right),bias=.5*(right-left)
    const live=score?.drive(car,e,speed,c,s,bias,rolling,now)
    const tyres=score?.has('roll'),driveMix=live?.072:1
    play(e.drive,driveMix*rolling*(.027+.047*load+.028*lane+.014*regen),.083*s,speedHz/64,.051)
    play(e.mesh,driveMix*rolling*(.022+.079*load+.032*regen+.032*lane)*(inside?.774:1),-.116*s,speedHz/64,.068)
    play(e.roll,roll*(tyres?.33:1)*(.71+.29*contact),carPan((.078*lateral+.313*bias)*c),.562+v*.884)
    play(e.left,grit*(tyres?.37:1)*(1-.124*lateral)*left,carPan(-.58*c),.58+v*.514,.066)
    play(e.right,grit*(tyres?.37:1)*(1+.124*lateral)*right,carPan(.58*c),.55+v*.522,.066)
    play(e.wind,wind,.19*lateral*c,.711+.572*v)
    play(e.stone,stone?(.193+.124*v)*rolling*contact:0,carPan((.092+.432*bias)*c),max(.422,speed/7.4),.063)
    const skid=clamp(car.slip||0),scrape=clamp(car.scrape||0),q=car.impact
    const slide=skid*clamp((speed-.41)*.328)
    play(e.slide,slide*(tyres?.084:1)*(.097+.174*v),carPan(.584*lateral*c+.132*s),.817+.24*skid+.099*v,.027)
    const stoneEdge=q?.kind==='kerb'
    play(e.scrape,scrape*(score?.has('rub1')?.081:1)*(.156+.298*v)*rolling*(stoneEdge?.617:1),carPan(.791*c*(q?.side||0)+.47*s*(q?.along||0)),(.646+.702*v)*(stoneEdge?.77:1),.023)
    collision(e,q,now,c,s,inside)
    wheelEdges(e,car,now,speed,c,s,bias,bridge)
 }
 function mix(x,z,yaw,travel){
    if(active&&riderVoice)riderVoice.tick()
    if(!active||!ready||ctx.state!=='running')return
    const now=ctx.currentTime
    const held=!!(k.menu?.open||k.photo?.active||k.arrival?.active)
    // Passenger speech rejoins at the master, so the engine and the
    // street settle behind the line. Share menu attenuation and keep
    // the same master, mute and limiter for both paths.
    const bed=held?.294:(riderVoice?.backdrop?.()??1)
    target(dry.gain,bed,held?.068:bed<1?.041:.16)
    if(holding!==held){
       holding=held
       // The menu and photo view hold the simulation clock. Retain
       // quiet outdoor sound and follow any weather preview, without a
       // frozen engine, indicator, contact or passenger cue.
       nextScan=nextPlace=0
       previousTravel=previousTrain=axle=undefined
       pendingBump=hornUntil=0;oldImpact=k.playerCar?.impact?.id
       lastRoad=k.roadActors?.sounds?.at(-1)?.id??lastRoad
       if(electric)electric.lastDistance=undefined
       if(held){
          nassau?.silence()
          ++bellEpoch
          for(const q of plugs.keys())closePlug(q,now)
          silenceVenues()
          for(const s of events)s.stop(now+.117)
          for(const q of loops)target(q.a,0,.038)
       }else{
          for(const v of voices)v.owner=null
          nextHorn=max(nextHorn,now+12)
          nextPaws=max(nextPaws,now+2.3);nextCup=max(nextCup,now+2.5)
          nextBird=max(nextBird,now+1.5);nextSurf=max(nextSurf,now+3)
       }
    }
    if(k.rink)blades(x,z,now,held)
    if(k.hoops?.awake)westFourth(k.hoops,x,z,yaw,now,held)
    if(k.rally?.awake)wollman(k.rally,x,z,yaw,now,held)
    if(!held&&k.playerCar?.active)pendingBump=max(pendingBump,k.playerCar.bump||0)
    if(now<nextScan)return
    nextScan=now+(score&&k.playerCar?.active?.021:.044)
    const rail=k.railRide?.motion
    const y=k.eye.y,riding=k.tram?.riding||!!k.rider,seated=inVehicle(k.playerCar),insulated=riding||seated||!!rail
    const distance=oldX==null?Infinity:hypot(oldX-x,oldZ-z)
    // The train moves between two sets inside a sealed tunnel. Its
    // passenger and cabin stay together, including on a seat change.
    const jump=distance>13&&!(rail&&rail===listener.railCar)
    if(jump){
       silenceVenues()
       lastRoad=k.roadActors?.sounds?.at(-1)?.id??lastRoad
       oldImpact=k.playerCar?.impact?.id
       if(electric){
          electric.lastDistance=undefined
          electric.nextBump=electric.nextImpact=0
          electric.contactKind=undefined
       }
       previousTravel=previousTrain=axle=undefined
       nassau?.silence()
       for(const s of events)s.stop()
       for(const v of voices)v.owner=null
    }
    oldX=x;oldZ=z
    locateListener(x,z,y,yaw,now,distance)
    const afloat=!!listener.deck,flight=k.flying&&!afloat?max(0,y-(k.height?.(x,z)||0)-2):0
    if(now>=nextPlace||distance>3){
       place(x,z,listener.bodyY)
       const pace=k.footMotion?.speed||0
       nextPlace=now+(pace>0&&!k.playerCar?.active?min(.32,.64/pace):.32)
    }
    const point=k.world?.marks?.stationPoint?.(x,z,listener.bodyY)
    const local=rail?.localSubway
    const depth=local?1:point?clamp((.38-point.feet)/3.10):0
    const stationDepth=local?-1:point?.site&&k.subTrain?.at?depth:0
    const hall=k.flying||local?0:env.hall,quiet=k.flying?0:env.quiet
    field=score?.begin(listener,now,quiet,depth,flight,riding,jump,held)
    if(!held){
       wheels(k.playerCar,yaw,now)
       roadSounds(listener.x,listener.z,yaw,seated)
       score?.secondary(listener,seated)
    }
    const seal=field?.seal??(insulated?1:0),cover=field?.tunnel??0
    const outside=near(flight,94)*(1-depth)*(1-.77*seal)*(1-.94*cover)
    const park=afloat?0:env.park,water=afloat?.63:env.water,open=outside*(1-quiet)
    const urban=(1-.763*park)*(1-.46*water)*(1-.96*depth)*(1-quiet)*(1-.653*seal)*(1-.73*cover)
    const city=urban*(.127+.873*near(flight,145))*(field?.shore??(afloat?.15:1))*(rail?rail.exposure:1)
    if(!held){
       overflow(now,seal,open,jump)
       streetDensity=vehicles(city,now)
    }
    const density=streetDensity
    // Looking out from beside the glass brings the passing street a
    // little closer. The engine keeps its own filter.
    const windowSide=field?.window??0
    target(street.gain,city*(1+.123*windowSide),.124)
    target(street.filter.frequency,376+7830*(1-depth)*(1-quiet)*near(flight,129)*(1-.828*seal+.043*windowSide)*(1-.72*cover),.113)
    let waterPan=.31*cos(yaw)
    if(afloat)waterPan=.28*(field?.rail||0)
    else if(env.waterPos){
       const X=env.waterPos[0]-listener.x,Z=env.waterPos[1]-listener.z
       waterPan=.86*(X*cos(yaw)+Z*sin(yaw))/hypot(X,Z,4)
    }
    if(held){
       score?.ambience(x,z,yaw,density,open,urban,park,water,hall,0,0,waterPan,now,stationDepth)
       score?.endFrame()
       return
    }
    const breeze=1+.13*sin(.63*now)+.099*cos(1.33*now)
    const bedMix=score?.has('streetBusy')?.186:1
    play(airL,bedMix*(.046+.053*density)*(1+.145*sin(.432*now)))
    play(airR,bedMix*(.038+.056*density)*(1+.144*cos(.274*now)))
    play(distant,bedMix*(.104+.052*density)*breeze)
    play(foliage,afloat?0:bedMix*open*(.016+park*.203)*breeze,field?.treePan!=null?.39*field.treePan:.48*sin(.27*now-yaw))
    const jet=afloat?null:env.cascade
    const outdoors=riding?0:open*(1-hall)
    function direction(pos,spread){
       const X=pos[0]-listener.x,Z=pos[1]-listener.z
       return (X*cos(yaw)+Z*sin(yaw))/hypot(X,Z,spread)
    }
    // The shared clock tracks the Revson pressure program. The sharper
    // component diminishes first, leaving only a low wash across the plaza.
    const sec=k.time?.value??now
    music(x,z,y,yaw,sec,now)
    motionSounds(x,z,y,yaw,sec)
    const beat=jet?.id==='revson'?1+.16*sin(.858*sec+1.66)+.11*sin(1.136*sec-.181):1
    const gainJet=jet?jet.level*outdoors*beat:0
    const bearing=jet?direction(jet.pos,jet.id==='circle'?5.2:3.1):0
    const wash=water*outside*(1-.773*quiet)*(.19+.041*sin(.81*now)+.031*sin(1.69*now))
    const body=.126*gainJet*(1+.072*cos(1.314*now))
    score?.ambience(x,z,yaw,density,open,urban,park,water,hall,gainJet,bearing,waterPan,now,stationDepth)
    score?.endFrame()
    play(ripple,max(body,wash)*(bedMix===1?1:.42),body>wash?bearing*.647:waterPan,body>wash?.625*jet.pitch:.856+.1*sin(.31*now))
    play(spray,.209*gainJet*(1+.083*sin(2.414*now)+.056*sin(.473*now))*(jet?near(jet.d,32):0),bearing*.864,jet?.pitch)
    if(env.cafe&&now>nextCup&&outdoors>.211){
       nextCup=now+5+random()*12
       const pan=.817*direction(env.cafe.pos,3),level=.082*env.cafe.level*outdoors
       hit('cup',level,pan,.83+random()*.22,0,dry)
       hit('cup',level*.69,pan,1.05,.087+random()*.067,dry)
    }
    if(env.run&&now>nextPaws&&outdoors>.211){
       nextPaws=now+7+random()*14
       const pan=.803*direction(env.run.pos,3),level=.142*env.run.level*outdoors
       hit('scuff',level,pan,.79,0,dry)
       hit('tags',level*.626,pan,1.083,.074,dry)
       hit('tags',level*.587,pan,.792,.16,dry)
       hit('scuff',level*.719,pan,.916,.248,dry)
    }
    play(airborne,k.flying&&!afloat?(.018+.088*clamp(flight/95))*breeze:0,0,.443+.35*clamp(flight/143))
    const onboard=k.rider?.bus&&score?.has('idle')
    play(cabin,riding?(onboard?.047:.146):0,0,k.rider?.speed!=null? .673+.036*k.rider.speed:.737)
    const space=local?.27+.62*rail.door:depth
    play(vent,.076*space+.037*hall+(riding? .054:local?.037:0))
    play(idle,.092*space+.044*hall)
    const tube=(field?.tunnel??(k.playerCar?.active&&k.playerCar.surface==='tunnel'?1:0))*(1-.36*seal)
    const walls=(field?.facades||0)*open*(1-hall)
    target(early,.022+.31*hall+.279*space+.277*tube+.139*walls,.132)
    target(late,.014+.277*hall+.251*space+.218*tube+.076*walls,.154)
    train(point,yaw,k.time?.value??now,depth)
    const walking=!k.rink?.active&&!k.flying&&!afloat&&!rail&&!k.carousel&&!riding&&!k.seated&&!k.playerCar?.active&&!k.skiff&&!k.bikeRide?.riding
    const liveSteps=score?.onFoot(point?'tile':env.ground,travel,yaw,now,walking,listener)
    if(previousTravel==null||travel<previousTravel||!walking||k.footMotion?.air||liveSteps)previousTravel=travel
    if(travel-previousTravel>.714&&now>=nextStep){
       const surface=point?'tile':env.ground==='metal'?'concrete':env.ground
       side=-side;previousTravel=travel;nextStep=now+.174
       hit(surface,.412+random()*.067,.157*side,.929+random()*.119+.019*side)
    }
    if(now>nextBird){
       nextBird=now+4+random()*12
       if(park*open>.225&&bedMix===1){
          const p=.827*(2*random()-1),s=.836+random()*.28,v=park*open*.122
          hit('bird0',v,p,s,0,dry)
          hit('bird1',v*.686,p,s,.218,dry)
          if(random()>.566)hit('bird1',v*.62,p,s*1.054,.512,dry)
       }
    }
    if(now>nextSurf){
       nextSurf=now+19+random()*23
       if(env.river&&water*open>.522&&park<.55)hit('gull',.076*open*water,waterPan,.81+random()*.237,0,dry)
    }
    if(score?.has('horn1'))score.streetHorns?.(listener,now,density,city,env.ground)
    else if(now>nextHorn){
       nextHorn=now+49+random()*63
       if(density*city>.578)hit('horn',.116,.85*(2*random()-1),.89+random()*.21,0,street)
    }
 }
 function status(text){
    button.setAttribute('aria-pressed',String(enabled))
    window.CityHome?.sync(enabled,!text)
    button.querySelector('span').textContent=text||(enabled?'Sound on':'Sound off')
 }
 function failed(){
    enabled=active=false
    ctx?.suspend().catch(()=>{})
    status('Sound unavailable')
 }
 // One gesture creates one context. Fade before suspending it, invalidate any
 // delayed stop on a rapid toggle and discard delayed events on every pause.
 let departed=false
 function reconcile(){
    const on=enabled&&!document.hidden&&!map?.open&&!k.driveHelp?.open&&(!window.CityHome||CityHome.active&&!CityHome.open)&&!departed
    if(!ctx||on===active)return
    const id=++revision,now=ctx.currentTime
    clearTimeout(timer)
    active=on
    pendingBump=hornUntil=0;oldImpact=k.playerCar?.impact?.id
    lastRoad=k.roadActors?.sounds?.at(-1)?.id??lastRoad
    if(electric){electric.inSeat=false;electric.transfer=null;electric.lastDistance=undefined}
    function ramp(a,v,dt){
       levels.delete(a)
       a.cancelScheduledValues(now)
       a.setValueAtTime(a.value,now)
       a.linearRampToValueAtTime(v,now+dt)
    }
    if(!on){
       riderVoice?.stop()
       nassau?.silence()
       for(const q of plugs.keys())closePlug(q,now)
       silenceVenues()
       score?.reset()
       ramp(master.gain,0,.022)
       for(const s of events)s.stop(now+.026)
       for(const l of loops)ramp(l.a,0,.023)
       timer=setTimeout(()=>{
          if(!active&&revision===id)ctx.suspend().catch(()=>{})
       },49)
       return
    }
    for(const v of voices)v.owner=null
    previousTravel=previousTrain=axle=oldX=undefined
    nextScan=nextPlace=nextStep=0
    nextCup=now+2.6+random()*2;nextPaws=now+3+random()*3
    nextBird=now+1+random()*3;nextSurf=now+12;nextHorn=now+25+random()*34
    tails.gain.cancelScheduledValues(now)
    tails.gain.setValueAtTime(0,now)
    tails.gain.setTargetAtTime(1,now+.162,.138)
    ramp(master.gain,score?.68:.55,.168)
    if(k.bikeRide?.riding)prepareBell()
    warningAfter=max(warningAfter,now+2.4)
    ctx.resume().catch(()=>{if(revision===id&&active)failed()})
 }
 document.addEventListener('visibilitychange',reconcile)
 window.addEventListener('pagehide',()=>{departed=true;reconcile()})
 window.addEventListener('pageshow',()=>{departed=false;reconcile()})
 for(const dlg of [map,document.getElementById('drive-help'),document.getElementById('home')])if(dlg)
    new MutationObserver(reconcile).observe(dlg,{attributes:true,attributeFilter:['open']})
 // Sound starts enabled. Open one graph inside an actual activation so
 // autoplay restrictions don't leave it silently suspended. If the first
 // action is M or the sound button, mute without opening the device.
 const unlock=new AbortController()
 function applySound(){
    unlock.abort()
    if(enabled&&!ctx)try{init()}catch(e){failed();button.disabled=true;return}
    status();reconcile()
 }
 function firstInput(e){
    if(!e.isTrusted||button.contains(e.target))return
    if(e.type==='keydown'&&(e.code==='KeyM'||e.key==='Escape'||e.metaKey||e.ctrlKey||e.altKey))return
    if(e.type==='pointerdown'&&e.pointerType!=='mouse')return // Touch activates on release.
    applySound()
 }
 for(const type of ['keydown','pointerdown','pointerup'])
    document.addEventListener(type,firstInput,{capture:true,signal:unlock.signal})
 button.onclick=()=>{button.blur();enabled=!enabled;applySound()}
 status()
 k.wakeSound=reconcile
 if(enabled&&window.CityHome?.unlocked&&navigator.userActivation?.hasBeenActive)applySound()
 return mix
}
