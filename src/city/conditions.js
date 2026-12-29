'use strict'
// One city clock drives lights, street activity, rain, acoustics and trees.
// Local solar time in hours. By default the afternoon is held still.
;(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const times=Object.freeze({dawn:5.58,morning:7.25,noon:12,day:14.5,golden:18.50,sunset:19.08,blue:19.65,night:21.5,midnight:0})
 const climate=Object.freeze({
   clear:    {cloud:0,rain:0,haze:0,wet:0,wind:1},
   cloudy:   {cloud:.66,rain:0,haze:.13,wet:0,wind:1.24},
   overcast: {cloud:1,rain:0,haze:.22,wet:0,wind:.87},
   rain:     {cloud:.93,rain:.81,haze:.35,wet:1,wind:1.37},
   drizzle:  {cloud:.74,rain:.29,haze:.23,wet:.77,wind:.9},
   after:    {cloud:.14,rain:0,haze:.07,wet:.86,wind:.68},
   mist:     {cloud:.47,rain:0,haze:.97,wet:.24,wind:.24}
 })
 const seasons=Object.freeze({spring:0,summer:0,early:.45,autumn:1})
 function solarTime(input){
   if(input===null||input===undefined)return null
   if(typeof input==='number')return Number.isFinite(input)?clamp(input,0,24)%24:null
   const s=String(input).toLowerCase()
   if(Object.hasOwn(times,s))return times[s]
   const hm=s.match(/^(\d{1,2}):([0-5]\d)$/)
   if(hm&&+hm[1]<24)return +hm[1]+hm[2]/60
   if(/^\d{1,2}(\.\d+)?$/.test(s)&&+s<=24)return +s%24
   return null
 }
 function stamp(hour){
   const m=Math.round(hour*60)%1440
   return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 }
 const fields=[...Object.keys(climate.clear),'autumn','spring']
 window.CityConditions=function CityConditions(k,q=new URLSearchParams()){
   const hourly=solarTime(q.get('time'))??14.5
   let weather=Object.hasOwn(climate,q.get('weather'))?q.get('weather'):'clear'
   let season=Object.hasOwn(seasons,q.get('season'))?q.get('season'):'summer'
   const air=k.atmosphere={hour:hourly,...climate[weather],autumn:seasons[season],spring:+(season==='spring')}
   k.autumn={value:air.autumn};k.spring={value:air.spring};k.wind={value:air.wind}
   let rate=0,from={...air},duration=0,elapsed=0
   const to={...air}
   function cycle(minutes=0){
     // A minute value is the length of one full day, not the clock hour.
     rate=Number.isFinite(+minutes)&&+minutes>0?24/(60*clamp(+minutes,1,1440)):0
   }
   cycle(q.get('cycle'))
   function sync(){
     k.autumn.value=air.autumn;k.spring.value=air.spring;k.wind.value=air.wind
   }
   function update(dt){
     if(!(dt>=0)||!Number.isFinite(dt))return
     if(rate)air.hour=(air.hour+dt*rate)%24
     if(duration){
       elapsed+=dt
       const t=clamp(elapsed/duration,0,1),w=t*t*(3-2*t)
       for(const f of fields)air[f]=from[f]+w*(to[f]-from[f])
       if(t>=1){duration=0;for(const f of fields)air[f]=to[f]}
     }
     sync()
   }
   function set(input={},seconds=0){
     const hour=solarTime(input.time??input.hour)
     if(hour!==null)air.hour=hour
     if(input.cycle!==undefined)cycle(input.cycle)
     const change=Object.hasOwn(climate,input.weather)
     const leaves=Object.hasOwn(seasons,input.season)
     if(change){weather=input.weather;Object.assign(to,climate[weather])}
     if(leaves){season=input.season;to.autumn=seasons[season];to.spring=+(season==='spring')}
     const custom=fields.some(f=>Number.isFinite(input[f]))
     if(custom)for(const f of fields)if(Number.isFinite(input[f]))to[f]=clamp(input[f],0,f==='wind'?3:1)
     if(change||leaves||custom){
       from={...air};elapsed=0;duration=Number.isFinite(seconds)?clamp(seconds,0,120):0
       if(!duration)for(const f of fields)air[f]=to[f]
     }
     sync()
     if(hour!==null||change||leaves||custom)k.lens?.smooth?.reset?.()
   }
   function params(out=new URLSearchParams()){
     if(Math.abs(air.hour-14.5)>.0001)out.set('time',stamp(air.hour))
     else out.delete('time')
     if(weather==='clear')out.delete('weather')
     else out.set('weather',weather)
     if(season==='summer')out.delete('season')
     else out.set('season',season)
     if(rate)out.set('cycle',String(Math.round(24/(60*rate))))
     else out.delete('cycle')
     return out
   }
   return {air,climate,times,seasons,set,stamp,params,cycle,update,
      get weather(){return weather},get season(){return season},get cycling(){return !!rate},
      get clock(){return stamp(air.hour)},get changing(){return duration!==0}}
 }
})()
