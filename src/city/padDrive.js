// Physical axes go directly to CityMotor. Only discrete switches and
// held buttons go through the same actions as keyboard and touch input.
;(()=>{
'use strict'
function armReset(p){p.w?.motor?.()?.armReset?.()}
const view=[5,'KeyC','Camera'],look=[19,null,'Look'],exit=[3,'KeyV','Exit']
const rear=[11,'KeyX','Look back',true],lights=[2,'KeyL','Headlights'],hazards=[13,'Slash','Hazard lights']
const controls=[
  [18,null,'Steer'],[7,null,'Accelerate'],[6,null,'Brake / reverse'],
  [0,'Space','Handbrake',true],view,exit,look,rear,
  [10,'KeyB','Horn'],lights,[4,'KeyZ','Brake assist',true],
  [14,'Comma','Signal left'],[15,'Period','Signal right'],hazards,
  [1,armReset,'Hold to reset']
]
const tour=[look,view,[7,null,'Zoom in'],[6,null,'Zoom out'],[3,'KeyV','Leave tour']]
const transfer=[view,look,rear,lights,hazards]
const hurry=[0,'Space','Hurry',true],enter=[hurry,[3,'KeyV','Cancel entry'],look],leave=[hurry,look]
const pending=[[3,'KeyV','Cancel drive']]

// Impacts have stable identities. Haptic pulses fire once per contact,
// with a softer isolated tap for a rapid suspension stroke on a curb.
let lastCar,lastImpact,lastPulse=-Infinity,loaded=false
function feel(p,s){
  if(s!==lastCar){
    lastCar=s;lastImpact=null;lastPulse=-Infinity;loaded=false
  }
  const event=s.impact,hard=s.bump>.76
  if(p.motion&&p.rumble){
    if(event&&event!==lastImpact&&event.age<.14&&event.normalSpeed>.94){
      const severity=Math.min(1,event.normalSpeed/15)
      p.rumble(.15+.85*severity,Math.round(44+140*severity))
      lastPulse=p.time
    }else if(!loaded&&hard&&Math.abs(s.speed)>2.1&&p.time-lastPulse>360){
      p.rumble(.18,47)
      lastPulse=p.time
    }
  }
  loaded=hard;lastImpact=event
}
window.CityPadDrive=function CityPadDrive(p){
  const motor=p.w?.motor?.()
  if(!motor?.driving)return []
  const s=motor.state
  if(s.tour)return tour
  if(!s.active)return pending
  if(s.boarding)return s.boarding==='in'?enter:leave
  if(p.k?.fareBrake)return transfer
  feel(p,s)
  return controls
}
})()
