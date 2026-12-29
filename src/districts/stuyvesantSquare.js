'use strict'
// The 1930s paths and twin gardens on Second Avenue. Paths and canopy
// come from the city survey. See research/stuyvesantSquare.md for the
// individual sources, visual estimates and controls.
;(()=>{
const L=window.Landmarks||={}
const {PI:pi,max,min,abs,sin,cos,hypot,atan2,sqrt,round,floor,ceil,exp}=Math
const half=pi*.5,tau=pi*2,S=[-1,1]
const X=577.48,Z=-1819.51,A=.06531,C=cos(A),W=sin(A)
const local=(x,z)=>[(x-X)*C-(z-Z)*W,(x-X)*W+(z-Z)*C]
const world=(x,z)=>[X+C*x+W*z,Z+C*z-W*x]
const phase=(k,...steps)=>{if(k.phases)k.phases(...steps);else for(let f of steps)f()}
const unit=x=>min(1,max(0,x))
const ease=(a,b,x)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t)}
const iron=0x222c2b,ink=0x202424,worn=0x434b44,brass=0xb59859,gold=0xcfa363,
   dark=0x342e29,patina=0x44554e,verdi=0x697f70,copper=0x545446,
   rail=0x39403e,leaf=0x2a4335,green=0x294c39,cedar=0x754b38,
   sandstone=0x938475,pale=0xc2b49e,limestone=0x969186,red=0xa55d45,
   ash=0x756c60,shale=0x5d5e5a,marble=0xccc4ac
const fountains=[[-42.655,-3.033],[42.798,-3.118]]
const stuy=[-42.548,-22.161],dvorak=[60.852,-60.339,-.771]
const poles=[[42.391,36.643]]
const octagons=[[-18.365,63.57,.018,5.27],[17.17,63.59,.013,4.94]]
const west=0,east=1
const cache=new WeakMap(),parks=new WeakMap()
// Ordered survey outlines in local metres. Each side keeps the indices
// from the city's path layer. The perimeter and circular islands are
// built separately. The tightest turns retain extra short segments.
const beds=[
   [
      [],
      [30.26,-58.37,28.4,-56.96,32.76,-52.45,34.15,-53.66,36.55,-55.02,38.3,-55.59,40.12,-55.88,40.11,-61.59,37.79,-61.35,34.41,-60.47,32.27,-59.55],
      [44.99,-55.29,46.93,-55.01,48.82,-54.48,50.61,-53.69,53.06,-52.07,57.15,-55.86,54.33,-58.06,52.28,-59.27,48.98,-60.67,45.51,-61.54],
      [48.12,-50.12,45.66,-51.04,43.07,-51.45,40.46,-51.35,38.75,-50.96,36.34,-49.94,34.21,-48.43,32.99,-47.17,31.28,-44.47,30.16,-41.47,29.67,-38.31,29.57,-20.74,29.88,-19.28,30.58,-18.24,31.64,-17.17,32.87,-16.3,36.88,-18.68,49.95,-18.92,52.61,-16.43,55.06,-19.12,54.97,-40.53,54.82,-41.39,54.03,-43.89,52.74,-46.18,51,-48.14,49.63,-49.23],
      [55.94,-49.47,57.07,-47.76,57.97,-45.91,58.63,-43.97,59.04,-41.95,59.93,-20.55,64.91,-20.61,65.26,-39.47,64.8,-43.15,64.16,-45.53,63.26,-47.83,62.11,-50.01,59.95,-53.02],
      [],
      [56.73,-12.95,56.31,-12.39,58.46,-9.91,58.61,-7.18,64.83,-7.03,64.73,-15.72,58.87,-15.8],
      [33.46,10.32,33.16,10.79,32.34,10.39,29.52,13.67,29.67,20.05,55.09,20.62,55.31,12.96,52.09,9.77,49.18,13.01,36.19,12.68],
      [56.22,6.88,59.03,10.02,65.19,9.84,65.09,0.88,60,0.74],
      [59.15,17.1,59.32,36,59.24,38.72,58.87,41.42,58.21,44.06,57.29,46.62,56.1,49.07,60.43,52.65,61.79,50.85,63.43,47.89,64.54,44.69,65.1,41.36,64.92,13.67,61.26,13.56],
      [52.76,51.96,50.35,53.65,48.57,54.5,46.7,55.11,44.77,55.47,44.95,60.99,48.22,60.69,51.38,59.77,54.3,58.26,56.88,56.22],
      [40.21,55.26,38.11,54.91,36.08,54.29,34.15,53.41,32.35,52.28,28.26,56.48,30.1,57.98,33.16,59.81,36.49,61.1,39.98,61.79],
      [37.58,49.7,39.28,50.32,41.05,50.7,42.85,50.82,45.55,50.53,47.21,49.91,48.77,49.07,50.2,48.01,52.03,46.07,53,44.59,53.75,42.98,54.43,40.41,54.88,27.97,29.86,28.35,30.13,40.1,30.55,41.86,31.64,44.34,33.23,46.53,35.23,48.35],
      [29.21,48.69,27.95,46.2,26.94,43.6,26.18,40.92,25.69,38.17,25.76,16.37,23.86,13.69,19.92,13.45,19.79,39.21,19.99,41.75,20.47,44.26,21.21,46.7,22.2,49.04,23.45,51.27,24.92,53.35],
      [26.58,9.85,29.09,6.61,24.31,-0.01,19.99,0.68,19.96,9.76],
      [29.44,-13.07,26.27,-15.7,19.98,-15.64,20.08,-6.81,23.92,-6.55],
      [24.87,-20.64,25.85,-21.97,26.33,-23.55,26.35,-39.52,26.52,-41.58,26.96,-43.61,27.67,-45.55,28.62,-47.39,29.81,-49.09,25.21,-53.73,24.38,-53.09,22.29,-49.99,21.19,-47.75,20.35,-45.41,19.57,-41.76,19.05,-32.21,19.26,-25.15,19.71,-20.46,24.45,-20.28]
   ],
   [
      [],
      [-54.61,-58.58,-56.47,-57.17,-52.1,-52.65,-49.95,-54.38,-48.31,-55.22,-46.56,-55.79,-44.74,-56.08,-44.75,-61.79,-48.21,-61.33,-50.45,-60.67,-52.59,-59.75],
      [-40.38,-55.61,-38.44,-55.34,-35.64,-54.44,-33.91,-53.53,-32.31,-52.39,-28.22,-56.19,-30.06,-57.7,-33.09,-59.59,-36.39,-60.99,-39.86,-61.86],
      [-36.68,-50.49,-38.31,-51.23,-40.91,-51.89,-43.6,-51.98,-46.24,-51.5,-48.72,-50.47,-50.93,-48.94,-52.76,-46.98,-54.14,-44.67,-55,-42.13,-55.09,-19.61,-52.57,-16.85,-47.45,-19.49,-47.18,-23.83,-45.18,-23.87,-44.88,-23.08,-44.35,-22.42,-43.64,-21.95,-42.82,-21.74,-41.97,-21.79,-41.18,-22.11,-40.54,-22.66,-39.97,-23.79,-37.71,-23.57,-37.95,-20.09,-35.48,-20.18,-32.84,-16.8,-30.01,-19.61,-30.03,-40.17,-30.34,-42.58,-31.23,-44.83,-32.62,-47.02,-34.46,-48.98],
      [-29.51,-49.73,-29.85,-49.33,-28.1,-47.2,-26.81,-44.77,-26.24,-43.02,-25.9,-41.22,-25.9,-21.89,-23.68,-19.52,-20.02,-19.5,-19.63,-39.9,-19.85,-42.23,-20.65,-45.66,-21.49,-47.85,-22.57,-49.94,-23.87,-51.9,-25.37,-53.7],
      [-26.74,-15.89,-29.34,-13.08,-23.94,-6.61,-19.96,-6.66,-20.03,-15.74],
      [],
      [-55.22,12.79,-55.29,19.91,-30.19,19.87,-30.1,12.63],
      [-29.08,6.54,-26.28,9.69,-20.11,9.5,-20.21,0.54,-25.31,0.4],
      [-26.5,17.97,-26.33,36.87,-26.42,39.59,-26.79,42.29,-27.44,44.93,-28.36,47.49,-29.55,49.94,-25.22,53.52,-23.86,51.72,-22.23,48.76,-21.43,46.65,-20.68,43.35,-20.5,39.97,-20.73,14.54,-24.39,14.43],
      [-32.76,52.22,-35.17,53.91,-36.95,54.76,-38.82,55.37,-40.75,55.74,-40.58,61.25,-37.3,60.95,-34.14,60.03,-31.22,58.52,-28.64,56.48],
      [-44.5,55.18,-46.59,54.83,-48.62,54.21,-50.56,53.33,-52.36,52.21,-56.45,56.41,-53.62,58.57,-50.46,60.23,-48.22,61.02,-44.72,61.72],
      [-45.94,49.08,-44.32,49.48,-42.66,49.64,-40.99,49.55,-38.56,48.97,-37.03,48.29,-35.62,47.4,-33.78,45.7,-32.78,44.36,-31.67,42.12,-31.22,40.51,-31.28,26.07,-53.72,25.94,-53.71,40.05,-53.32,41.67,-52.3,43.96,-50.82,45.97,-48.93,47.61,-47.49,48.46],
      [-56,48.16,-57.26,45.68,-58.27,43.08,-59.03,40.39,-59.52,37.65,-59.45,15.85,-61.35,13.17,-65.29,12.93,-65.42,38.69,-65.22,41.23,-64.74,43.74,-64,46.17,-63.01,48.52,-61.76,50.74,-60.29,52.82],
      [-56.11,5.94,-60.61,-0.29,-65.21,0.08,-65.24,9.09,-58.62,9.19],
      [-58.51,-7.46,-57.44,-8.82,-56.84,-9.86,-56.19,-11.59,-55.99,-13.21,-56.14,-13.8,-56.82,-15.08,-57.22,-15.55,-57.93,-15.96,-59.83,-16.53,-61.38,-16.68,-64.99,-16.38,-65.27,-15.65,-65.16,-6.82,-60.23,-6.94,-59.02,-7.15],
      [-58.91,-36.99,-58.88,-40.65,-58.22,-44.24,-57.43,-46.55,-55.75,-49.79,-60.47,-53.77,-62.75,-49.86,-63.95,-47.09,-64.88,-44.22,-65.53,-41.28,-65.62,-20.38,-59.38,-20.39]
   ]
]
const gates=[
   [-42.763,-70.478,3.141592653589793,2.064,0],[-43.019,70.027,0,1.719,0],
   [-69.872,-3.261,-1.5707963267948966,2.137,0],[-15.161,-3.138,1.5707963267948966,2.127,1],
   [42.757,-70.782,3.141592653589793,2.064,0],[42.186,70.114,0,1.719,0],
   [14.811,-3.261,-1.5707963267948966,2.137,1],[71.184,-3.138,1.5707963267948966,2.127,0]
]
const fences=[
   [-40.699,-70.478,-17.492,-70.478],[-17.492,-70.478,-15.161,-68.147],[-15.161,-68.147,-15.161,-5.265],
   [-15.161,-1.011,-15.161,67.696],[-15.161,67.696,-17.492,70.027],[-17.492,70.027,-41.3,70.027],
   [-44.738,70.027,-68.248,70.027],[-68.248,70.027,-69.872,68.403],[-69.872,68.403,-69.872,-1.124],
   [-69.872,-5.398,-69.872,-68.854],[-69.872,-68.854,-68.248,-70.478],[-68.248,-70.478,-44.827,-70.478],
   [44.821,-70.782,69.57,-70.782],[69.57,-70.782,71.184,-69.168],[71.184,-69.168,71.184,-5.265],
   [71.184,-1.011,71.184,68.5],[71.184,68.5,69.57,70.114],[69.57,70.114,43.905,70.114],
   [40.467,70.114,17.182,70.114],[17.182,70.114,14.811,67.743],[14.811,67.743,14.811,-1.124],
   [14.811,-5.398,14.811,-68.411],[14.811,-68.411,17.182,-70.782],[17.182,-70.782,40.693,-70.782]
]
const benches=[
   [-68.697,-36.339,1.571],[-68.697,-31.455,1.571],[-68.697,-24.129,1.571],[-68.697,-21.687,1.571],[-68.697,-19.245,1.571],
   [-68.697,-16.803,1.571],[-68.697,-11.919,1.571],[-68.697,-9.477,1.571],[-68.697,2.733,1.571],[-68.697,5.175,1.571],
   [-68.697,7.617,1.571],[-68.697,12.501,1.571],[-68.697,14.943,1.571],[-68.697,17.385,1.571],[-68.697,19.827,1.571],
   [-68.697,27.153,1.571],[-68.697,29.595,1.571],[-68.697,34.479,1.571],[-48.233,-64.219,0.218],[-50.879,-63.489,0.324],
   [-53.432,-62.485,0.43],[-55.864,-61.217,0.537],[-58.148,-59.7,0.643],[-60.258,-57.951,0.749],[-62.17,-55.989,0.855],
   [-63.864,-53.836,0.961],[-65.319,-51.518,1.067],[-66.52,-49.058,1.172],[-48.233,64.219,2.924],[-50.879,63.489,2.817],
   [-53.432,62.485,2.711],[-55.864,61.217,2.605],[-58.148,59.7,2.499],[-60.258,57.951,2.393],[-62.17,55.989,2.287],
   [-63.864,53.836,2.181],[-65.319,51.518,2.075],[-66.52,49.058,1.969],[-55.863,-21.909,-1.571],[-54.506,27.312,-1.571],
   [-55.863,-24.336,-1.571],[-54.506,29.741,-1.571],[-55.863,-26.763,-1.571],[-54.506,32.17,-1.571],[-55.863,-29.19,-1.571],
   [-54.506,34.599,-1.571],[-55.863,-31.617,-1.571],[-54.506,37.028,-1.571],[-55.863,-34.044,-1.571],[-54.506,39.457,-1.571],
   [-55.863,-36.471,-1.571],[-54.506,41.886,-1.571],[-55.863,-38.898,-1.571],[-54.506,44.315,-1.571],[-16.613,-36.339,-1.571],
   [-16.613,-31.455,-1.571],[-16.613,-24.129,-1.571],[-16.613,-21.687,-1.571],[-16.613,-19.245,-1.571],[-16.613,-16.803,-1.571],
   [-16.613,-11.919,-1.571],[-16.613,-9.477,-1.571],[-16.613,2.733,-1.571],[-16.613,5.175,-1.571],[-16.613,7.617,-1.571],
   [-16.613,12.501,-1.571],[-16.613,14.943,-1.571],[-16.613,17.385,-1.571],[-16.613,19.827,-1.571],[-16.613,27.153,-1.571],
   [-16.613,29.595,-1.571],[-16.613,34.479,-1.571],[-34.431,-63.489,-0.324],[-31.878,-62.485,-0.43],[-29.446,-61.217,-0.537],
   [-27.162,-59.7,-0.643],[-25.052,-57.951,-0.749],[-23.14,-55.989,-0.855],[-21.446,-53.836,-0.961],[-19.991,-51.518,-1.067],
   [-18.79,-49.058,-1.172],[-17.857,-46.486,-1.278],[-17.203,-43.83,-1.384],[-34.431,63.489,-2.817],[-31.878,62.485,-2.711],
   [-29.446,61.217,-2.605],[-27.162,59.7,-2.499],[-25.052,57.951,-2.393],[-23.14,55.989,-2.287],[-21.446,53.836,-2.181],
   [-19.991,51.518,-2.075],[-18.79,49.058,-1.969],[-17.857,46.486,-1.864],[-17.203,43.83,-1.758],[-29.447,-21.909,1.571],
   [-30.804,27.312,1.571],[-29.447,-24.336,1.571],[-30.804,29.741,1.571],[-29.447,-26.763,1.571],[-30.804,32.17,1.571],
   [-29.447,-29.19,1.571],[-30.804,34.599,1.571],[-29.447,-31.617,1.571],[-30.804,37.028,1.571],[-29.447,-34.044,1.571],
   [-30.804,39.457,1.571],[-29.447,-36.471,1.571],[-30.804,41.886,1.571],[-29.447,-38.898,1.571],[-30.804,44.315,1.571],
   [-47.545,12.195,3.142],[-45.1,12.195,3.142],[-42.655,12.195,3.142],[-40.21,12.195,3.142],[-37.765,12.195,3.142],
   [16.752,-36.339,1.571],[16.752,-31.455,1.571],[16.752,-24.129,1.571],[16.752,-21.687,1.571],[16.752,-19.245,1.571],
   [16.752,-16.803,1.571],[16.752,-11.919,1.571],[16.752,-9.477,1.571],[16.752,2.733,1.571],[16.752,5.175,1.571],
   [16.752,7.617,1.571],[16.752,12.501,1.571],[16.752,14.943,1.571],[16.752,17.385,1.571],[16.752,19.827,1.571],
   [16.752,27.153,1.571],[16.752,29.595,1.571],[16.752,34.479,1.571],[37.216,-64.219,0.218],[34.57,-63.489,0.324],
   [32.017,-62.485,0.43],[29.585,-61.217,0.537],[27.301,-59.7,0.643],[25.191,-57.951,0.749],[23.279,-55.989,0.855],
   [21.585,-53.836,0.961],[20.13,-51.518,1.067],[18.929,-49.058,1.172],[17.996,-46.486,1.278],[17.342,-43.83,1.384],
   [37.216,64.219,2.924],[34.57,63.489,2.817],[32.017,62.485,2.711],[29.585,61.217,2.605],[27.301,59.7,2.499],
   [25.191,57.951,2.393],[20.13,51.518,2.075],[18.929,49.058,1.969],[17.996,46.486,1.864],[17.342,43.83,1.758],
   [29.586,-24.336,-1.571],[29.586,-26.763,-1.571],[29.586,-29.19,-1.571],[29.586,-31.617,-1.571],[29.586,-34.044,-1.571],
   [29.586,-36.471,-1.571],[29.586,-38.898,-1.571],[37.904,-18.351,0],[40.349,-18.351,0],[42.794,-18.351,0],
   [45.239,-18.351,0],[47.684,-18.351,0],[68.836,-36.339,-1.571],[68.836,-31.455,-1.571],[68.836,-24.129,-1.571],
   [68.836,-21.687,-1.571],[68.836,-19.245,-1.571],[68.836,-16.803,-1.571],[68.836,-11.919,-1.571],[68.836,-9.477,-1.571],
   [68.836,2.733,-1.571],[68.836,5.175,-1.571],[68.836,7.617,-1.571],[68.836,12.501,-1.571],[68.836,14.943,-1.571],
   [68.836,17.385,-1.571],[68.836,19.827,-1.571],[68.836,27.153,-1.571],[68.836,29.595,-1.571],[68.836,34.479,-1.571],
   [51.018,-63.489,-0.324],[53.571,-62.485,-0.43],[56.003,-61.217,-0.537],[62.309,-55.989,-0.855],[64.003,-53.836,-0.961],
   [65.458,-51.518,-1.067],[66.659,-49.058,-1.172],[51.018,63.489,-2.817],[53.571,62.485,-2.711],[56.003,61.217,-2.605],
   [58.287,59.7,-2.499],[60.397,57.951,-2.393],[62.309,55.989,-2.287],[64.003,53.836,-2.181],[65.458,51.518,-2.075],
   [66.659,49.058,-1.969],[56.002,-21.909,1.571],[56.002,-24.336,1.571],[56.002,-26.763,1.571],[56.002,-29.19,1.571],
   [56.002,-31.617,1.571],[56.002,-34.044,1.571],[56.002,-36.471,1.571],[56.002,-38.898,1.571],[37.904,12.105,3.142],
   [40.349,12.105,3.142],[42.794,12.105,3.142],[45.239,12.105,3.142],[47.684,12.105,3.142],[26.422,27.562,1.571],
   [26.422,30.078,1.571],[26.422,32.594,1.571],[26.422,35.11,1.571],[26.422,37.626,1.571],[58.378,27.562,-1.571],
   [58.378,30.078,-1.571],[58.378,32.594,-1.571],[58.378,35.11,-1.571],[58.378,37.626,-1.571]
]
const lights=[
   [-32.45,7.087],[-32.45,-13.153],[-52.86,-13.153],[-52.86,7.087],[-17.327,33],[-67.983,33],
   [-17.327,-33],[-67.983,-33],[-55.578,-56],[52.999,6.997],[52.999,-13.243],[32.589,-13.243],
   [32.589,6.997],[67.745,33],[17.843,33],[67.745,-33],[17.843,-33]
]
const bins=[
   [-28.435,1.271],[-56.875,1.271],[-37.535,63.13],[-28.435,-7.337],[-56.875,-7.337],[-37.535,-63.13],
   [-68.029,-38],[-17.281,-38],[-68.029,-27.7],[-17.281,-27.7],[-68.029,-14],[-17.281,-14],
   [-68.029,9.5],[-17.281,9.5],[-68.029,23.518],[-17.281,23.518],[-68.029,36.5],[-17.281,36.5],
   [57.014,1.181],[28.574,1.181],[47.914,63.13],[57.014,-7.427],[28.574,-7.427],[47.914,-63.13],
   [17.42,-38],[68.168,-38],[17.42,-27.7],[68.168,-27.7],[17.42,-14],[68.168,-14],
   [17.42,9.5],[68.168,9.5],[17.42,23.518],[68.168,23.518],[17.42,36.5],[68.168,36.5]
]

// The east dog run has five entry paths and a raised paved center.
// The original broad paths on both sides of the middle beds stay open.
const dogGates=[
   [27.74,20.135,0,1.941],[57.147,20.64,0,2.022],
   [30.704,50.478,-.838,2.353],[54.418,50.507,.733,2.213],
   [42.479,55.346,0,2.264]
]
const walks=[],boundary=[],objects=[]
for(let [x,z,X,Z] of fences){
   const l=hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l
   boundary.push([x,z,u,v,l,.157])
}
for(let [x,z,yaw] of benches){
   const c=cos(yaw),s=sin(yaw)
   walks.push([x,z,c,s,1.014,.367])
}
for(let [x,z] of lights)objects.push([x,z,.257])
for(let [x,z] of bins)objects.push([x,z,.346])
for(let [x,z] of poles)objects.push([x,z,.793])
for(let [x,z,yaw,w] of gates)for(let t of S){
   const u=x+t*cos(yaw)*w,v=z-t*sin(yaw)*w
   objects.push([u,v,.277])
   boundary.push([u,v,-sin(yaw),-cos(yaw),w-.142,.141])
}
for(let [x,z,yaw,w] of dogGates)for(let s of S){
   const W=min(.929,w*.537)
   walks.push([x+cos(yaw)*(w-W*.5)*s,z-sin(yaw)*(w-W*.5)*s,cos(yaw),sin(yaw),W*.5+.091,.107])
}
boundary.push([29.73,20.105,.99974,.02271,25.271,.101])
for(let [x,z,w] of [[34.089,36.735,.492],[37.967,30.274,.617],[50.041,41.769,.688],[48.176,44.411,.383]])objects.push([x,z,w])
const dogGap=(x,z)=>{
   const u=x-42.438,v=max(0,z-38.498)
   return max(28.176-z,hypot(u,v)-12.349)
}
const musicPoint=world(dvorak[0],dvorak[1])
let ground=null
function init(k){
   ground=(x,z)=>k.height(X+C*x+W*z,Z+C*z-W*x)
}
function walk(x,z){
   if(!ground||x<29||x>56||z<27||z>52||dogGap(x,z)>.206)return null
   return ground(x,z)-.016
}
function block(x,z,h){
   if(abs(x)<11.949||abs(x)>72.449||abs(z)>71.337)return false
   const p=fountains[x<0?0:1]
   if((x-p[0])**2+(z-p[1])**2<8.276**2)return true
   if((x-stuy[0])**2+(z-stuy[1])**2<1.193**2)return true
   if((x-dvorak[0])**2+(z-dvorak[1])**2<.943**2)return true
   for(let [u,v,i,j,r,t] of boundary){
      const X=x-u,Z=z-v,l=X*i+Z*j
      if(l> -t&&l<r+t&&abs(X*j-Z*i)<t)return true
   }
   for(let [u,v,i,j,r,t] of walks){
      const X=x-u,Z=z-v
      if(abs(X)<1.231&&abs(Z)<1.231&&abs(X*i-Z*j)<r&&abs(X*j+Z*i)<t)return true
   }
   for(let [u,v,r] of objects)if((x-u)**2+(z-v)**2<r*r)return true
   return false
}

function paving(k,uniforms){
   const T=k.T,mat=new T.MeshStandardMaterial({roughness:.884})
   mat.userData.noShadow=true;mat.defines={TERRAIN_DEPTH:1}
   mat.name='Stuyvesant Square · hexagonal walks'
   mat.customProgramCacheKey=()=> 'stuyvesant-pavers-1'
   mat.onBeforeCompile=q=>{
      for(let key of ['cpSlab','cpNoise','cpAsphaltN'])q.uniforms[key]=uniforms[key]
      q.vertexShader='varying vec2 ssUV;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n ssUV=uv;')
      q.fragmentShader='varying vec2 ssUV; uniform sampler2D cpNoise,cpSlab,cpAsphaltN;\n'+q.fragmentShader
         .replace('#include <map_fragment>',`
            vec2 p=ssUV;
            vec3 stone=texture2D(cpNoise,p/7.431+.36).rgb;
            vec3 gravel=texture2D(cpNoise,p/1.537-.19).rgb;
            vec3 chips=texture2D(cpSlab,p*1.637).rgb;
            vec3 grit=texture2D(cpAsphaltN,p*2.138+.32).rgb;
            vec3 dust=texture2D(cpNoise,p/34.616).rgb;
            vec3 shade=texture2D(cpNoise,p/192.31).rgb;
            vec2 cc=p-(p.x<.0?vec2(-42.655,-3.033):vec2(42.798,-3.118));
            float r=length(cc),phi=atan(cc.y,cc.x);
            float near=1.-smoothstep(8.15,8.62,r);
            float salt=(gravel.y-.5)*.277+(stone.x-.5)*.396+.122*(grit.y-.5)+(dust.x-.5)*.251;
            vec2 q=(p+(stone.xy-.5)*.0027)/.188;
            vec2 hex=vec2(1.,1.7320508);
            vec2 a=mod(q,hex)-hex*.5;
            vec2 b=mod(q+hex*.5,hex)-hex*.5;
            vec2 h=dot(a,a)<dot(b,b)?a:b;
            vec2 id=q-h;
            float rotate=texture2D(cpNoise,floor(id*vec2(2.1,1.1616))/256.,-6.).r;
            float seam=.188*(.5-max(abs(h.x),dot(abs(h),vec2(.5,.8660254))));
            float px=min(.024,length(fwidth(p)));
            float edge=smoothstep(.0011-.47*px,.0049+.46*px,seam);
            vec3 color=vec3(.303,.294,.269)*(.828+.278*rotate+salt+.284*(shade.r-.5));
            color+=.12*chips+.023*(stone.x-.5);
            vec3 joint=vec3(.082,.074,.068)+.03*dust;
            vec3 road=mix(joint,color,edge);
            if(r<13.91){
               vec2 wall=vec2((phi+3.14159265)*.159154943*166.,(r-8.057)/.157);
               wall.x+=.5*mod(floor(wall.y),2.);
               vec2 off=.5-abs(fract(wall)-.5);
               float noise=texture2D(cpNoise,floor(wall)/256.,-6.).y;
               float gap=min(off.x*.356,off.y*.157);
               float fill=smoothstep(.0027-.43*px,.0081+.442*px,gap+.0032*(grit.y-.5));
               vec3 cobble=vec3(.334,.287,.257)*(.613+noise*.508+salt)+.081*chips;
               if(abs(r-8.375)<.313||abs(r-12.531)<.261)road=mix(joint,cobble,fill);
               road*=1.-near*.44-(1.-smoothstep(8.461,8.94,r))*.126;
            }
            float dog=length(vec2(p.x-42.438,max(0.,p.y-38.498)));
            if(p.y>27.938&&dog<14.551){
               float zone=1.-smoothstep(12.093,12.372,dog);
               vec2 brick=vec2((atan(p.x-42.438,p.y-38.498)+3.141593)*.159155*264.,dog*7.);
               brick.x+=.5*mod(floor(brick.y),2.);
               vec2 d=.5-abs(fract(brick)-.5);
               float f=smoothstep(.0041-.6*px,.012+.46*px,min(d.x*.283,d.y*.146));
               if(dog>11.263&&dog<13.054&&p.y>38.498)
                  road=mix(joint,vec3(.249,.221,.179)*(.931+salt)+.096*chips,f);
               else road=mix(road,vec3(.229,.209,.179)*(.833+salt)+.084*chips,zone);
            }
            diffuseColor.rgb=max(vec3(.024),road);
         `)
   }
   return mat
}
function surface(k,c,o,uniforms){
   const {T}=k,g=o.geometry,{position:p,normal:n,surface:s}=g.attributes,I=g.index.array
   const keep=[],ids=[],pos=[],uv=[],N=[],vertices=new Map()
   function use(i){
      let t=vertices.get(i)
      if(t===undefined){
         t=vertices.size;vertices.set(i,t)
         pos.push(p.getX(i),p.getY(i),p.getZ(i))
         N.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(...local(p.getX(i),p.getZ(i)))
      }
      ids.push(t)
   }
   for(let j=0;j<I.length;j+=3){
      const i=I[j],m=I[j+1],t=I[j+2]
      if(s.getX(i)===1&&n.getY(i)>.91){
         const [x,z]=local((p.getX(i)+p.getX(m)+p.getX(t))/3,(p.getZ(i)+p.getZ(m)+p.getZ(t))/3)
         if(abs(x)>11.904&&abs(x)<71.851&&abs(z)<70.993){
            use(i);use(m);use(t);continue
         }
      }
      keep.push(i,m,t)
   }
   if(!ids.length)return
   const slab=new T.BufferGeometry()
   for(let [key,a,size] of [['position',pos,3],['normal',N,3],['uv',uv,2]])slab.setAttribute(key,new T.Float32BufferAttribute(a,size))
   slab.setIndex(ids);slab.computeBoundingSphere()
   const mat=paving(k,uniforms),mesh=new T.Mesh(slab,mat)
   mesh.name='Stuyvesant Square · two gardens'
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.castShadow=false
   g.setIndex(keep);c.group.add(mesh)
   g.addEventListener('dispose',function release(){
      g.removeEventListener('dispose',release);mesh.removeFromParent();slab.dispose()
      if(k.retire)k.retire(mat);else mat.dispose()
   })
}

function palette(k){
   let m=cache.get(k.shared)
   if(m)return m
   const T=k.T
   m={
      cast:new T.MeshStandardMaterial({roughness:.682,metalness:.156}),
      glass:new T.MeshStandardMaterial({roughness:.496,color:0xfff3d4,emissive:0xffdda1,emissiveIntensity:.824}),
      stone:new T.MeshStandardMaterial({color:0xc4b7a0,roughness:.824}),
      red:new T.MeshStandardMaterial({color:0x994e34,roughness:.804})
   }
   const map=k.tex(1024,1024,g=>{
      const text=(t,x,y,n,family='Georgia',w=424,c='white',bold='')=>{
         g.fillStyle=c;g.font=bold+' '+n+'px '+family;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)
      }
      const line=(x,y,U,V,c,t)=>{
         g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(U,V);g.stroke()
      }
      phase(k,function entries(){
         g.fillStyle='#14472e';g.fillRect(0,0,512,512)
         g.fillStyle='#164731';g.fillRect(512,0,512,512)
         for(let a of [0,512]){
            g.lineWidth=4;g.strokeStyle='#e9e8de';g.strokeRect(a+7,7,498,498)
            g.fillStyle='white';g.beginPath();g.arc(a+256,78,41,0,tau);g.fill()
            g.fillStyle='#12452c';g.beginPath()
            for(let i=0;i<17;i++){
               const v=pi+t(i),r=i%2?16:34
               g.lineTo(a+256+sin(v)*r,79+cos(v)*r)
            }
            function t(i){return i*1.96349/8-.981747}
            g.lineTo(a+286,88);g.lineTo(a+256,89);g.lineTo(a+226,88);g.fill()
            line(a+256,79,a+256,111,'#154931',4)
         }
         text('STUYVESANT',256,196,63)
         text('SQUARE',256,262,64)
         text('PARK',256,335,62)
         line(81,392,431,392,'#bfc9b7',1)
         text('NYC PARKS',256,443,31,'Arial',334)
         text('STUYVESANT SQUARE',768,157,37,'Arial',437)
         text('DOG RUN',768,223,62,'Arial',434,'#f5c077','bold')
         line(577,267,958,267,'#d8e3df',2)
         text('Keep gates closed',768,319,31,'Arial')
         text('Stay near your dog',768,363,31,'Arial')
         text('Pick up after your pet',768,411,31,'Arial')
         text('NYC  PARKS',768,469,24,'Arial')
      })
      phase(k,function inscriptions(){
         for(let side of [0,1]){
            g.fillStyle=side?'#696e69':'#b5ac9c';g.fillRect(side*512,512,512,256)
            const r=k.rng(side+4464)
            for(let j=0;j<3187;j++){
               g.fillStyle=j%2?'#2a251e42':'#ebe1d42d';g.fillRect(side*512+507*r(),513+250*r(),2,1+r()*3)
            }
         }
         text('PETER STUYVESANT',256,612,35,'Georgia',435,'#665c49')
         text('D I R E C T O R   G E N E R A L',256,660,19,'Georgia',408,'#746756')
         text('1 6 4 7   ·   1 6 6 4',256,697,18,'Georgia',319,'#746756')
         text('ANTONÍN  DVOŘÁK',768,615,35,'Georgia',427,'#deb970')
         text('1841   ·   1904',768,684,24,'Georgia',386,'#dfbc73')
         g.fillStyle='#24563b';g.fillRect(0,768,512,256)
         text('STUYVESANT SQUARE',256,848,31,'Georgia')
         text('PARK',256,914,36,'Georgia')
         g.strokeStyle='#efefed';g.lineWidth=2;g.strokeRect(8,778,496,236)
         g.fillStyle='#fcf5eb';g.fillRect(512,768,512,256)
         for(let i=0;i<13;i+=2){
            g.fillStyle='#a72536';g.fillRect(512,768+i*256/13,512,256/13)
         }
         g.fillStyle='#23345a';g.fillRect(512,768,215,138)
         for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
            g.beginPath();g.fillStyle='white'
            for(let k=0;k<10;k++){
               const v=k*pi/5,r=k%2?2.18:5.01
               g.lineTo(530+i*35+(j%2)*17+r*sin(v),778+14.7*j-r*cos(v))
            }
            g.closePath();g.fill()
         }
      })
   })
   map.anisotropy=4
   m.paper=new T.MeshStandardMaterial({map,roughness:.743,side:T.DoubleSide})
   const tile=k.tex(256,256,g=>{
      const r=k.rng(23848)
      g.fillStyle='#d1d3cc';g.fillRect(0,0,256,256)
      for(let j=0;j<12;j++)for(let i=0;i<4;i++){
         const x=i*64+(j%2?32:0),z=j*256/12
         g.fillStyle=['#fbdfcf','#cdbba1','#cf977d','#faccb4','#e4b291'][floor(r()*5)]
         g.fillRect(x+.761,z+.883,62.48,19.74)
         if(x>193)g.fillRect(0,z+.883,31.212,19.74)
      }
   })
   tile.wrapS=tile.wrapT=T.RepeatWrapping
   m.brick=new T.MeshStandardMaterial({map:tile,color:0xa36842,roughness:.919})
   phase(k,function dry(){cache.set(k.shared,m)})
   return m
}
function kit(k,lod){
   const T=k.T,{box:B,group:G,rod:R,plane:P}=k
   // At skyline distances, only a few metal fittings remain. Skip the
   // sign canvas, sculptural inscriptions, flag and brickwork entirely.
   const m=lod===2?{cast:k.shared.stuyCast||=new T.MeshStandardMaterial({roughness:.682,metalness:.156})}:palette(k)
   const near=lod===0,far=lod===2,base=(x,z)=>k.height(X+x*C+z*W,Z-x*W+z*C)
   const state={k,lod,m,near,far,eco:k.eco,T,B,G,R,P,base}
   const p=window.CityKoreaWay.fixtures(k,{id:188604,name:'Stuyvesant · fixtures',geometry(form,T,fine){
      if(form==='box')return new T.BoxGeometry()
      if(form==='panel')return window.GramercyGarden.panel(T,near,!k.eco)
      if(form==='circle')return new T.TorusGeometry(.437,.062,3,fine?11:8)
      if(form==='turn')return new T.CylinderGeometry(.213,.5,1,7)
      if(form==='spike'){
         const g=new T.OctahedronGeometry(.5)
         g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g
      }
      if(form==='pearl')return new T.SphereGeometry(.5,fine?7:5,3)
      if(form==='post')return new T.CylinderGeometry(.5,.5,1,fine?7:6)
      throw Error('Unknown park fitting '+form)
   }},m.cast)
   const vector=new T.Vector3(),rot=new T.Quaternion(),up=new T.Vector3(0,1,0),sc=vector.clone(),e=new T.Euler(),M=new T.Matrix4(),stamp=new T.PlaneGeometry()
   p.ball=(x,y,z,w,h,D,c,t=0,yaw=0,pitch=0,roll=0)=>p.item('pearl',x,y,z,w,h,D,c,t,-1,yaw,pitch,roll)
   p.pill=(x,y,z,w,h,D,c,t=0,yaw=0,pitch=0,roll=0)=>p.item('post',x,y,z,w,h,D,c,t,-1,yaw,pitch,roll)
   p.rod=(x,y,z,X,Y,Z,r,c)=>{
      const length=vector.set(X-x,Y-y,Z-z).length()
      if(length<.0001)return
      p.item(r<.016?'box':'post',(X+x)*.5,(Y+y)*.5,(Z+z)*.5,2*r,length,2*r,c,0,-1,0,0,0,rot.setFromUnitVectors(up,vector.normalize()))
   }
   function plate(j,x,y,z,w,h,yaw=0){
      const uv=stamp.attributes.uv,u=j%2*.5,v=j<2?.5:j<4?.25:0,H=j<2?.5:.25
      for(let i=0;i<4;i++)uv.setXY(i,u+(i%2?.498:.002),v+(i<2?H-.002:.002))
      M.compose(vector.set(x,y,z),rot.setFromEuler(e.set(0,yaw,0)),sc.set(w,h,1))
      k.add(stamp,m.paper,M)
   }
   const geo=(g,x,y,z,w,h,d,c,yaw=0,rx=0,rz=0)=>{
      M.compose(vector.set(x,y,z),rot.setFromEuler(e.set(rx,yaw,rz,'YXZ')),sc.set(w,h,d))
      k.add(g,c,M);g.dispose()
   }
   Object.assign(state,{p,geo,plate,stamp})
   if(near)parks.set(k.parent,state)
   return state
}

function perimeter(a,[x,z,X,Z]){
   const {p,G,B,base,near,far}=a
   const dx=X-x,dz=Z-z,length=hypot(dx,dz),yaw=atan2(-dz,dx)
   const n=ceil(length/(far?13.11:near?2.847:4.123)),step=length/n
   let left=base(x,z)
   for(let j=0;j<n;j++){
      const t=(j+1)/n,s=(j+.5)/n,right=base(x+dx*t,z+dz*t),y=(left+right)*.5
      const angle=atan2(right-left,step),rise=.5*(right-left)
      G(x+dx*s,y,z+dz*s,yaw,()=>{
         if(far){
            B(0,.021,0,step,.514,.289,sandstone,0,0,angle)
            B(0,.994,0,step,1.624,.056,iron,0,0,angle)
            return
         }
         p.box(0,-.078,0,step-.003,.464,.302,sandstone,0,0,0,angle)
         p.box(0,.174,0,step-.004,.063,.319,limestone,0,0,0,angle)
         p.box(-step*.5,1.081-rise,0,.091,1.902,.083,ink)
         p.box(0,.306,0,step,.063,.073,iron,0,0,0,angle)
         p.box(0,1.711,0,step,.054,.068,iron,0,0,0,angle)
         p.item('panel',0,.049,0,step,1,1,iron,0,-1,0,0,angle)
         if(!near)return
         p.box(0,1.512,0,step,.034,.052,iron,0,0,0,angle)
         p.box(-step*.5,.301-rise,0,.138,.11,.132,worn)
         p.box(-step*.5,1.766-rise,0,.136,.069,.136,worn)
         p.item('spike',-step*.5,2.017-rise,0,.119,.229,.126,ink)
      })
      left=right
   }
}
function ironGates(a,[x,z,yaw,w,large]){
   const {p,G,base,near,plate}=a
   G(x,base(x,z),z,yaw,()=>{
      for(let t of S){
         const q=w*t
         p.box(q,-.053,0,.504,.461,.506,sandstone)
         p.box(q,.222,0,.527,.136,.521,ink)
         for(let s of S)for(let i of S)p.pill(q+.169*s,1.366,.169*i,.079,2.239,.077,iron)
         for(let y of [.361,1.193,1.917,2.326,2.429]){
            p.box(q,y,0,.468,.069,.478,iron)
            if(near)p.box(q,y+.029,0,.489,.034,.499,worn)
         }
         p.item('turn',q,2.536,0,.542,.189,.548,ink)
         p.pill(q,2.641,0,.258,.067,.256,worn)
         p.ball(q,2.792,0,.216,.274,.216,iron)
         p.item('spike',q,2.966,0,.087,.192,.084,ink)
         p.box(q+1.055*t,1.006,.111,1.216,1.147,.059,iron)
         plate(0,q+1.055*t,1.022,.146,1.122,1.042)
         if(near){
            for(let y of [.704,1.432,1.86,2.174]){
               p.item('circle',q,y,.178,.389,.386,.234,ink,0,-1)
               p.item('circle',q-t*.188,y,0,.374,.387,.215,ink,0,-1,half)
               p.rod(q-.172,y-.166,.181,q+.174,y+.166,.181,.016,iron)
               p.rod(q+.172,y-.166,.181,q-.172,y+.166,.181,.016,iron)
            }
         }
         // Both leaves stand open perpendicular to the perimeter.
         G(q,0,-w*.497,t*half,()=>{
            p.item('panel',0,.033,0,w-.284,1.02,1,ink)
            for(let y of [.261,1.595,1.811])p.box(0,y,0,w-.237,.049,.066,iron)
            for(let s of S)p.box((w*.5-.131)*s,1.061,0,.082,1.809,.087,iron)
            if(near)for(let j=0;j<7;j++){
               const x=(j-3)*(w-.224)/7
               p.item('circle',x,1.713,0,.204,.204,.195,worn)
            }
         })
      }
      if(large){
         for(let t of S)p.box((w+.371)*t,1.024,.179,.059,1.198,.056,ink)
         plate(4,w+1.08,1.067,-.067,.874,.428,pi)
      }
   })
}
function sideRails(a,bed,j,West){
   if(!bed.length||!West&&j===12)return
   const {p,base,near,eco}=a
   function link(x,z,X,Z){
      let dx=X-x,dz=Z-z,L=hypot(dx,dz)
      if(L<.069)return
      const n=ceil(L/(near?3.156:8.647)),step=L/n,angle=atan2(-dz,dx)
      let y=base(x,z)
      for(let i=0;i<n;i++){
         const t=(i+.5)/n,Y=base(x+dx*(i+1)/n,z+dz*(i+1)/n),a=atan2(Y-y,step)
         p.box(x+dx*t,(y+Y)*.5+.514,z+dz*t,step+.012,.025,.027,iron,0,angle,0,a)
         if(near)p.box(x+dx*t,(y+Y)*.5+.198,z+dz*t,step+.016,.021,.022,rail,0,angle,0,a)
         p.box(x+dx*i/n,y+.223,z+dz*i/n,.048,.811,.047,iron,0,angle)
         if(near&&!eco&&i===0)p.ball(x,y+.647,z,.078,.067,.079,iron)
         y=Y
      }
   }
   for(let i=0;i<bed.length;i+=2){
      let t=(i+2)%bed.length
      if(West&&j===3&&hypot(bed[i]-stuy[0],bed[i+1]-stuy[1])<3.19)continue
      link(bed[i],bed[i+1],bed[t],bed[t+1])
   }
}
function lamp(a,[x,z]){
   const {p,base,near}=a,y=base(x,z)
   p.pill(x,y+.357,z,.26,.896,.257,ink)
   p.pill(x,y+1.933,z,.116,2.777,.119,iron)
   p.item('turn',x,y+.936,z,.253,.324,.251,iron)
   for(let [h,d,l] of [[.015,.388,.159],[.159,.321,.077],[.764,.308,.116],[1.197,.213,.121],[2.886,.173,.08],[3.074,.181,.138],[3.316,.192,.055]]){
      p.pill(x,y+h,z,d,l,d,rail)
   }
   window.GramercyGarden.lantern(a,x,y+3.292,z)
}
function octagon(a,[x,z,yaw,H]){
   const {T,k,G,B,R,p,geo,m,base,near,far}=a
   G(x,base(x,z),z,yaw,()=>{
      // The 1936 comfort stations have eight equal sides, a hipped
      // standing-seam roof, deep masonry piers and louvered openings.
      const angle=pi/8
      let g=new T.CylinderGeometry(4.329,4.329,3.947,8,1,false,angle)
      let uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*31,uv.getY(i)*4.641)
      geo(g,0,1.618,0,1,1,1,far?red:m.brick)
      geo(new T.CylinderGeometry(.383,4.772,H-3.621,8,1,false,angle),0,(H+3.621)/2,0,1,1,1,0x87938a)
      if(far)return
      const glass=k.finish('glass')
      for(let j=0;j<8;j++){
         const t=j*pi/4,door=j===4||j===6
         G(3.998*sin(t),0,3.998*cos(t),t,()=>{
            p.box(0,.057,.026,3.378,.491,.091,shale)
            p.box(0,3.414,.048,3.411,.177,.139,sandstone)
            p.box(0,3.586,.182,3.69,.168,.426,0x656c62)
            p.box(0,3.706,.354,3.742,.076,.178,0x53645d)
            for(let s of S)p.box(1.43*s,1.871,.069,.231,3.148,.142,red)
            if(door){
               for(let s of S)p.box(.824*s,1.168,.137,.219,2.741,.193,sandstone)
               p.box(0,1.261,.096,1.497,2.629,.11,green)
               p.box(0,2.593,.185,1.994,.217,.247,limestone)
               if(near){
                  for(let i=0;i<10;i++)p.box((i-4.5)*.137,1.201,.159,.126,2.385,.077,leaf)
                  p.box(.524,1.069,.201,.063,.33,.081,brass)
                  p.box(0,2.023,.199,.769,.217,.047,iron)
               }
            }else{
               B(0,2.194,.084,1.808,1.346,.11,glass)
               p.box(0,1.523,.13,2.017,.162,.214,sandstone)
               p.box(0,2.881,.121,2.009,.142,.188,limestone)
               for(let s of S)p.box(.938*s,2.182,.118,.159,1.331,.189,leaf)
               if(near){
                  for(let i=0;i<8;i++)p.box(0,1.68+i*.146,.19,1.879,.087,.077,green,0,0,.391)
                  for(let i=-3;i<=3;i++)p.box(i*.263,2.165,.228,.031,1.211,.043,iron)
               }
            }
         })
         if(near)for(let s=-1;s<=1;s++)R(.237*sin(t+s*.255),H+.053,.237*cos(t+s*.255),4.38*sin(t+s*.255),3.694,4.38*cos(t+s*.255),.023,0x4b5751,5)
      }
      p.pill(0,H+.148,0,.632,.349,.638,iron)
      p.item('turn',0,H+.402,0,.837,.237,.836,shale)
      p.ball(0,H+.592,0,.148,.186,.148,brass)
   })
}

function water(k,m){
   if(m.pool)return m.pool
   const T=k.T,mat=new T.MeshBasicMaterial({color:0x466758})
   mat.name='Stuyvesant · fountain mirrors';mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>'square-water-2026'
   k.inMotion?.(mat)
   mat.onBeforeCompile=g=>{
      g.uniforms.rillTime=k.time||{value:0}
      g.vertexShader='varying vec2 rf;varying vec3 rfWorld;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         rf=(uv-.5)*8.65;rfWorld=(modelMatrix*vec4(position,1.)).xyz;
      `)
      g.fragmentShader='varying vec2 rf;varying vec3 rfWorld;uniform float rillTime;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
         float t=rillTime,r=length(rf),h=atan(rf.y,rf.x);
         vec3 v=normalize(cameraPosition-rfWorld);
         vec2 u=rf*vec2(.972,1.019);
         float p=sin(22.*r-13.*t+sin(h*9.)*.35+cos(rf.x*7.+t));
         float a=sin(19.*u.x-22.*u.y-2.17*t+sin(11.*r)),b=sin(30.*u.y+18.*u.x+3.*t+cos(6.*h));
         float c=cos(37.*r-9.*t+sin(h*21.+t*.87));
         float ripple=(.36*a+.28*b+.31*p+.112*c);
         vec3 n=normalize(vec3(.073*a+.093*p,1.,.079*b+.047*c));
         vec3 q=reflect(-v,n);
         float leaf=sin(44.*q.x+3.*sin(q.y*17.))*.272+sin(q.z*34.+q.y*12.)*.23;
         float shade=smoothstep(-.36,.063,leaf+q.y*.5);
         vec3 sky=mix(vec3(.059,.143,.052),vec3(.609,.791,.973),shade);
         vec3 bed=vec3(.057,.193,.163)*(.722+.297*ripple);
         float fresnel=pow(1.-clamp(dot(v,n),0.,1.),3.)*.376;
         float foam=1.-smoothstep(1.175,2.492,r+ripple*.381+sin(15.*h)*.207);
         float sun=pow(max(0.,dot(q,normalize(vec3(.425,.695,-.496)))),97.);
         float edge=1.-smoothstep(3.843,4.328,r);
         outgoingLight=(mix(bed,sky,.413+fresnel)+vec3(.695,.732,.761)*foam*(.573+.472*ripple)+sun*1.607)*(.391+.609*edge);
         #include <opaque_fragment>
      `)
   }
   return m.pool=mat
}
function fountain(a,[x,z]){
   const {T,k,m,p,geo,G,base,near,far}=a
   const y=base(x,z)
   G(x,y,z,0,()=>{
      const n=far?18:near?72:34
      geo(new T.CylinderGeometry(4.654,4.758,.527,n),0,-.128,0,1,1,1,ash)
      geo(new T.CylinderGeometry(4.711,4.623,.129,n),0,.125,0,1,1,1,limestone)
      geo(new T.CircleGeometry(4.323,n),0,.217,0,1,1,1,far?0x668b7c:water(k,m),0,-half)
      if(far)return
      // Cut-stone coping with radial expansion joints.
      const I=[],pos=[],uv=[]
      function face(a,b,c,d){
         const t=pos.length/3
         pos.push(...a,...b,...c,...d);uv.push(0,0,1,0,1,1,0,1)
         I.push(t,t+2,t+1,t,t+3,t+2)
      }
      for(let j=0;j<n;j++){
         const t=tau*j/n+.00059,v=tau*(j+1)/n-.00059
         let q=(r,y,u)=>[r*sin(u),y,r*cos(u)]
         const seq=[[4.266,.158],[4.266,.326],[4.309,.365],[4.657,.366],[4.732,.317],[4.739,.196],[4.658,.173]]
         for(let i=0;i<seq.length-1;i++){
            let [r,h]=seq[i],[R,H]=seq[i+1]
            face(q(r,h,t),q(r,h,v),q(R,H,v),q(R,H,t))
         }
         if(j%4===0){
            const h=base(x+5.216*sin(t),z+5.216*cos(t))
            p.box(5.211*sin(t),h-y+.011,5.211*cos(t),.185,.139,.279,shale,0,t)
         }
      }
      let g=new T.BufferGeometry()
      g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
      k.add(g,m.stone);g.dispose()
      // Bronze riser and recessed ring of nozzles.
      p.pill(0,.319,0,.713,.236,.709,patina)
      p.pill(0,.424,0,.809,.103,.804,verdi)
      if(near)for(let j=0;j<24;j++){
         let t=tau*j/24
         p.pill(.592*sin(t),.282,.592*cos(t),.074,.152,.074,copper)
      }
   })
   if(far)return
   const count=near?16:12,R=8.008
   for(let i=0;i<count;i++){
      const t=i*tau/count,u=t+pi/count,v=t+tau/count
      const X=x+R*sin(t),Z=z+R*cos(t)
      const y=base(X,Z),Y=base(x+R*sin(v),z+R*cos(v))
      const slope=atan2(Y-y,2*R*sin(pi/count))
      const center=R*cos(pi/count)
      G(x+center*sin(u),.5*(y+Y),z+center*cos(u),u,()=>{
         const width=2*R*sin(pi/count)
         p.pill(-width*.5,.429+(y-Y)*.5,0,.085,1.124,.084,iron)
         p.ball(-width*.5,1.026+(y-Y)*.5,0,.116,.127,.113,iron)
         for(let h of [.127,.791])p.box(0,h,0,width,.047,.049,rail,0,0,0,slope)
         p.item('panel',0,.019,0,width,.514,.763,iron,0,-1,0,0,slope)
      })
   }
}

// Each droplet follows its own parabolic arc, with a small wind offset.
// The apparent height and the spread are independent of the frame rate.
function spray(a){
   const {T,k,m,base,eco,near,far}=a
   if(far)return
   if(!m.mist){
      const mat=new T.MeshBasicMaterial({color:0xf6fbfe,transparent:true,depthWrite:false,side:T.DoubleSide})
      k.inMotion?.(mat)
      mat.forceSinglePass=true;mat.userData.noShadow=true
      mat.name='Stuyvesant · 48 side jets and two plumes'
      mat.customProgramCacheKey=()=>'stuy-spray-1'
      mat.onBeforeCompile=q=>{
         q.uniforms.ssTime=k.time||{value:0}
         q.vertexShader='uniform float ssTime;attribute vec4 ssArc;attribute vec3 ssShape;varying vec2 ssUV;varying float ssAlpha;\n'+q.vertexShader
            .replace('#include <begin_vertex>',`
               #include <begin_vertex>
               float period=ssArc.z;
               float age=fract(ssTime/period+ssArc.w);
               float life=period*age;
               float phase=ssTime*.972+ssArc.w*17.;
               float shift=.138*sin(ssTime*.931)+.052*sin(phase);
               transformed.xz+=ssArc.xy*age+vec2(shift*age*age,.028*sin(phase)*age);
               transformed.y+=4.905*life*(period-life);
               ssUV=uv;
               ssAlpha=ssShape.z*(.894+.106*cos(phase));
               float stretch=abs(period*.5-life)*.172;
            `)
            .replace('#include <project_vertex>',`
               vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
               mvPosition.xy+=uv*ssShape.xy*vec2(1.,1.+stretch*8.);
               gl_Position=projectionMatrix*mvPosition;
            `)
         q.fragmentShader='varying vec2 ssUV;varying float ssAlpha;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
            float r=dot(ssUV,ssUV);
            if(r>1.)discard;
            outgoingLight=vec3(1.068,1.195,1.3)*(1.047-.251*r);
            diffuseColor.a*=ssAlpha*pow(1.-r,1.282);
            #include <opaque_fragment>
         `)
      }
      m.mist=mat
   }
   const n=near?(eco?2164:4136):894,total=6*n
   const I=new Uint16Array(total),P=new Float32Array(total*3),U=new Float32Array(total*2)
   const S=new Float32Array(total*3),M=new Float32Array(total*4)
   for(let j=0;j<2;j++){
      const [x,z]=fountains[j],Y=base(x,z)+.217
      const r=k.rng(33771+j*544)
      function drop(i){
         const jet=i%10<4,foam=i%10===8,fog=i%10===9
         const t=jet?tau*r():i*pi/12+.243*(r()-.5)
         const radius=jet?.202*r():foam?1.009+r()*.973:fog?.798*r():.592
         const angle=t+(r()-.5)*.053
         const height=jet?2.736+r()*1.543:foam?.132+r()*.238:fog?.423+r()*2.151:1.626+.347*r()+.247*sin(i*pi/3)
         const spread=jet?.151+r()*.669:foam?.398*r():fog?.824+r()*1.147:1.214+1.071*r()
         const period=sqrt(height/4.905)*2
         const size=(near?eco?1.346:1:1.951)*(jet?.019+.058*r():foam?.041+.049*r():fog?.117+.237*r():.014+.042*r())
         const alpha=(foam?.466:fog?.066:jet?.271:.492)
         const u=X+C*x+W*z+radius*sin(t),v=Z+C*z-W*x+radius*cos(t),age=r()
         const offset=3*(j*n+i),dx=spread*sin(angle),dz=spread*cos(angle)
         for(let l=0;l<3;l++){
            const h=offset+l,b=h*2,c=h*3,d=h*4
            P[c]=u;P[c+1]=Y;P[c+2]=v
            M[d]=dx;M[d+1]=dz;M[d+2]=period;M[d+3]=age
            U[b]=l===1?1.801:l===2?-1.801:0;U[b+1]=l===0?2:-1.066
            S[c]=size;S[c+1]=size*(fog?.709:1.35);S[c+2]=alpha
            I[h]=h
         }
      }
      for(let j=0;j<n;j+=472)phase(k,function droplets(){
         for(let i=j;i<min(n,j+472);i++)drop(i)
      })
   }
   phase(k,function hangingMist(){
      const g=new T.BufferGeometry()
      for(let [name,v,n] of [['position',P,3],['uv',U,2],['ssArc',M,4],['ssShape',S,3]])g.setAttribute(name,new T.BufferAttribute(v,n))
      g.setIndex(new T.BufferAttribute(I,1));g.boundingSphere=new T.Sphere(new T.Vector3(X,base(0,0)+2,Z),52)
      a.spray=new T.Mesh(g,m.mist);a.spray.name='Stuyvesant · water in flight'
      k.parent.add(a.spray)
   })
}

function splashBeds(a,[x,z],j){
   const {k,p,eco,base,near}=a
   const plan=window.GramercyGarden.planting(a,218553+97*j)
   for(let n=0;n<8;n++)phase(k,function canna(){
      const r=k.rng(11328+n*929+j*4321)
      for(let b=0;b<(near?4:2);b++){
         const R=[7.384,6.563,5.836,5.259][b]
         const count=near?(eco?8:12):5
         for(let i=0;i<count;i++){
            const u=tau*(n+(i+.189*r())/count)/8
            const f=R+r()*.323
            const flower=b===0?i<7?n%2?10:8:5:b===2?7:b===1?1:4
            const h=b===0?.374:b===1?.551:b===2?.397:.329
            plan.bunch(flower,x+f*sin(u),z+f*cos(u),.583+.222*r(),h*(.617+r()*.861),-.152,1.19)
            if(near&&b===2&&i%4===0){
               const t=i%2?.081:-.073
               plan.bunch(14,x+(f+t)*sin(u),z+(f+t)*cos(u),.529,1.095+.49*r(),-.142,1.029)
            }
         }
      }
   })
   phase(k,plan.finish)
}
function planting(a,bed,id,index){
   const {near,eco,k,p,base}=a
   if(!near||!bed.length||id===0&&index===12)return
   const plan=window.GramercyGarden.planting(a,99048+id*711+index*401),r=plan.r
   const edges=[]
   let sum=0,u=0,v=0
   for(let j=0;j<bed.length;j+=2){
      const i=(j+2)%bed.length
      const x=bed[j],z=bed[j+1],X=bed[i],Z=bed[i+1],len=hypot(x-X,z-Z)
      if(len>.017)edges.push([x,z,(X-x)/len,(Z-z)/len,len])
      sum+=x*Z-z*X;u+=x;v+=z
   }
   const inward=sum<0?-1:1
   function has(x,z){
      let b=false
      for(let [a,c,i,j,t] of edges)if((c>z)!==(c+j*t>z)&&x<a+i*(z-c)/j)b=!b
      return b
   }
   const border=index===1||index===2||index===10||index===11
   const showcase=index===5||index===6||index===7||index===8||index===14||index===15
   for(let [x,z,dx,dz,l] of edges){
      const n=max(1,round(l/(eco?1.92:1.543)))
      for(let j=0;j<n;j++){
         if(!showcase&&r()<(border?.49:.516))continue
         const t=(j+.5)*l/n
         const gap=.529+.394*r()
         const U=x+t*dx-inward*gap*dz,V=z+t*dz+inward*gap*dx
         if(!has(U,V)||hypot(stuy[0]-U,stuy[1]-V)<2.996)continue
         const flowering=r()<(showcase?.631:.183)
         const w=flowering?.664+r()*.477:1.04+.755*r()
         const h=flowering?.453+r()*.438:.491+r()*.913
         const id=flowering?4+floor(8*r()):r()<.237?14:floor(4*r())
         plan.bunch(id,U,V,w,h,-.175,1.033)
         if(showcase&&!eco){
            const far=1.56
            const J=U-dz*inward*far,K=V+dx*inward*far
            if(has(J,K))plan.bunch(floor(4*r()),J,K,w*1.33,h*1.333,-.158,.975)
         }
      }
   }
   plan.finish()
}

function sculpture(a){
   const {T,k,p,m,G,near,eco}=a
   if(!m.bronze){
      const mat=new T.MeshStandardMaterial({color:0x534f46,roughness:.532,metalness:.337})
      mat.customProgramCacheKey=()=>'bronze-monuments-1'
      mat.onBeforeCompile=q=>{
         q.vertexShader='varying vec3 ssBronzeP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ssBronzeP=position;')
         q.fragmentShader='varying vec3 ssBronzeP;\n'+q.fragmentShader.replace('#include <map_fragment>',`
            vec3 q=ssBronzeP;
            float f=sin(21.*q.z+cos(28.*q.x)+sin(29.*q.y));
            float n=fract(sin(dot(floor(q*361.),vec3(17.263,13.547,49.721)))*4125.31)-.5;
            diffuseColor.rgb*=vec3(.94,.97,.97)+n*.256;
            diffuseColor.rgb+=vec3(.024,.051,.042)*smoothstep(.4,1.,f+.54*n);
         `)
      }
      m.bronze=mat
   }
   const c=0x544e44,mid=0x635f53,shadow=0x332f2c,highlight=0x7d7769
   const r=k.rng(21753)
   const P=[],U=[],I=[]
   function drape(rows,ribs=0,n=near&&!eco?22:12){
      const offset=P.length/3
      for(let [j,[x,y,z,w,d,pleat=0]] of rows.entries()){
         for(let i=0;i<n;i++){
            const a=i*tau/n,u=sin(a),v=cos(a)
            const t=1+pleat*(.37*sin(a*3-.231*j)+sin(ribs*a+.117*j))
            P.push(x+w*u*t,y+pleat*.143*sin(a*ribs-.112*j),z+d*v*t)
            U.push(i/n,j/rows.length)
            if(!j)continue
            const base=offset+(j-1)*n,a0=base+i,b0=base+(i+1)%n
            I.push(a0,b0,a0+n,b0,b0+n,a0+n)
         }
      }
   }
   function limb(path){
      const N=near?12:7
      let side=new T.Vector3(-1,0,0),axis=new T.Vector3(),normal=new T.Vector3(),q=new T.Vector3()
      const offset=P.length/3
      for(let i=0;i<path.length;i++){
         let [x,y,z,w,d=w,pleat=0]=path[i],A=path[max(0,i-1)],B=path[min(i+1,path.length-1)]
         axis.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
         if(abs(axis.dot(side))>.953)side.set(0,1,0)
         normal.crossVectors(axis,side).normalize()
         side.crossVectors(normal,axis).normalize()
         for(let j=0;j<N;j++){
            const a=tau*j/N,f=1+pleat*sin(a*4-.431*i)
            q.set(x,y,z).addScaledVector(side,cos(a)*w*f).addScaledVector(normal,sin(a)*d*f)
            P.push(q.x,q.y,q.z);U.push(j/N,i/path.length)
            if(i){
               const base=offset+(i-1)*N,t=base+j,b=base+(j+1)%N
               I.push(t,b,t+N,b,b+N,t+N)
            }
         }
      }
   }
   function face(x,y,z,yaw,artist){
      const beard=artist?.077:.018
      G(x,y,z,yaw,()=>{
         // Head, pinnae, brow ridge, swept hair and pointed beard.
         p.pill(0,-.156,-.016,.189,.186,.193,mid)
         p.ball(0,.028,-.009,.276,.342,.313,c)
         p.ball(0,-.043,.018,.24,.226,.261,mid)
         for(let s of S){
            p.ball(.127*s,-.008,-.004,.044,.091,.063,mid,0,.11*s)
            p.ball(.069*s,-.028,.099,.079,.087,.068,mid)
            p.ball(.057*s,.012,.134,.064,.027,.026,shadow)
            p.ball(.062*s,.035,.125,.088,.021,.038,c,0,0,0,.186*s)
            p.ball(.057*s,.009,.148,.024,.013,.012,mid)
            p.ball(.021*s,-.045,.16,.032,.023,.022,c)
         }
         p.ball(0,-.012,.151,.039,.093,.054,mid,0,-.319)
         p.ball(0,-.036,.171,.047,.036,.039,highlight)
         p.ball(0,-.074,.141,.103,.014,.016,shadow)
         if(artist)p.ball(0,-.122,.077,.196,.208,.168,c)
         for(let s of S){
            p.ball(.036*s,-.065,.156,.092,.028,.031,c,0,0,.141,-.196*s)
            for(let i=0;i<7;i++){
               const u=(i+1)*.014
               p.ball(u*s,-.113+.21*u-.006*r(),.143-.477*u,.028,.072+beard,.048,c,0,0,.191,.388*s)
            }
         }
         for(let i=0;i<(near?33:12);i++){
            const t=2.399*i,v=artist?.044:.087
            const u=t%tau
            if(cos(t)>.537&&i>4)continue
            let h=v+.066*sin(i*.434),x=.114*sin(u),z=.13*cos(u)-.022
            if(i<5){x=.114*(r()-.5);h=.184;z=.094*(r()-.5)}
            p.ball(x,h,z,.061+.021*r(),artist?.093:.147,.073,c,0,u,.186)
         }
      })
   }
   function hand(x,y,z,angle,grab){
      G(x,y,z,angle,()=>{
         p.ball(0,0,0,.128,.086,.138,mid)
         for(let j=0;j<4;j++)p.ball(-.045+j*.029,grab?-.024:-.012,.046+.013*sin(j),.031,grab?.102:.042,grab?.049:.141,c,0,grab?-.149:.219)
         p.ball(.057,-.017,.01,.038,.053,.113,mid,0,-.417,.311)
      })
   }
   function finish(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
      g.setIndex(I);g.computeVertexNormals();k.add(g,m.bronze);g.dispose()
   }
   return {drape,limb,face,hand,finish,c,mid,shadow,highlight}
}

function stuyvesant(a){
   const {base,p,G,B,R,geo,T,near,far,plate}=a
   const [x,z]=stuy,y=base(x,z)
   G(x,y,z,.042,()=>{
      geo(new T.CylinderGeometry(2.534,2.55,.371,near?36:14),0,-.069,0,1,1,1,marble)
      const pedestal=[
         [.184,2.457,1.864,.148,pale],[.341,1.857,1.491,.178,marble],
         [.508,1.608,1.293,.172,pale],[1.251,1.488,1.167,1.322,marble],
         [1.947,1.51,1.189,.088,pale],[2.042,1.329,1.036,.124,marble],
         [2.146,1.27,.96,.103,copper]
      ]
      for(let [y,w,d,h,c] of pedestal)B(0,y,0,w,h,d,c)
      if(near)plate(2,0,1.381,.591,1.315,.448)
      if(far){B(0,3.583,0,.512,2.689,.42,patina);return}
      G(0,2.173,0,.097,()=>{
         const {c,mid,shadow,highlight,drape,limb,face,hand,finish}=sculpture(a)
         // The right leg terminates in a narrow wooden peg. A second
         // diagonal rhythm is the long cane, extended forward in his hand.
         p.ball(.224,.081,.126,.212,.137,.383,c,0,.313)
         for(let t of [.112,.769,.837])p.pill(.198,t,.046,.221,.076,.233,mid)
         drape([[.209,.087,.087,.093,.124],[.214,.183,.063,.082,.084],[.217,.412,.042,.079,.083],
            [.192,.658,.031,.109,.106],[.197,.779,.067,.131,.138],[.177,.858,.075,.142,.149]],4)
         p.rod(-.163,.039,.013,-.231,.792,.159,.059,c)
         p.pill(-.164,.061,.016,.132,.117,.131,shadow)
         for(let s of S){
            const X=s*.214,Z=s<0?.161:.039
            drape([[X,.746,Z,.086,.094],[X,.833,Z,.139,.154,.078],[X,.924,Z,.17,.167,.073],
               [X,.991,Z,.163,.143,.146],[X*.931,1.133,Z*.621,.129,.147,.059],[X*.728,1.323,0,.151,.177,.061],
               [X*.556,1.521,-.022,.178,.164,.038]],6)
         }
         drape([[.028,1.293,-.097,.329,.199,.057],[.018,1.411,-.066,.34,.226,.052],
            [.013,1.552,-.029,.305,.194,.043],[.015,1.676,-.015,.264,.187,.093],
            [.01,1.821,0,.286,.21,.058],[0,2.014,0,.352,.229,.039],
            [-.017,2.196,-.023,.366,.211,.057],[-.009,2.297,-.033,.266,.182],
            [-.021,2.343,-.019,.134,.127]],9)
         drape([[-.025,2.144,-.002,.352,.246,.109],[-.022,2.206,-.005,.32,.239,.095],
            [-.025,2.333,-.003,.129,.135]],7)
         face(-.016,2.465,.013,-.211,false)
         limb([[-.24,2.182,-.047,.119],[-.358,2.108,-.064,.162,.136,.064],
            [-.441,1.954,-.017,.126,.118,.057],[-.531,1.838,.091,.119,.127,.097],
            [-.643,1.791,.196,.089,.097,.071],[-.738,1.798,.289,.116,.131,.129],
            [-.769,1.791,.343,.128,.126,.091],[-.777,1.795,.366,.052]])
         limb([[.225,2.159,-.047,.113],[.335,2.134,-.063,.148,.136,.084],
            [.398,1.943,-.071,.143,.127,.046],[.427,1.821,-.066,.119,.116,.095],
            [.423,1.627,.027,.087,.089],[.42,1.526,.063,.134,.137,.097],[.447,1.472,.081,.066]])
         finish()
         hand(-.799,1.777,.397,-.119,true)
         hand(.441,1.421,.092,-.913,true)
         p.rod(-.344,.016,.277,-.791,1.789,.398,.031,mid)
         p.pill(-.339,.079,.282,.063,.141,.068,highlight,0,0,.244)
         p.ball(-.814,1.844,.419,.096,.084,.092,highlight)
         if(!near)return
         p.rod(-.067,1.34,.142,.006,1.697,.179,.019,shadow)
         p.rod(.13,1.325,.153,.006,1.666,.183,.021,shadow)
         for(let j=0;j<13;j++){
            const h=1.437+j*.066,z=.146+.071*(h-1.437)
            p.ball(-.004,h,z,.036,.033,.042,highlight)
         }
         for(let j=0;j<5;j++)p.rod(.244,1.62+j*.047,.121,.004,1.597+j*.051,.181,.011,mid)
         p.ball(.46,1.228,.114,.094,.354,.131,mid,0,.337)
         for(let j=0;j<4;j++)p.pill(.444,1.124-j*.013,.109+j*.024,.028,.163,.028,mid,0,0,.217)
      })
   })
   if(far)return
   const plan=window.GramercyGarden.planting(a,251)
   for(let j=0;j<(near?27:11);j++){
      const t=-1.152+2.294*j/(near?26:10)
      plan.bunch(j%4?1:9,x+3.022*sin(t),z-2.977*cos(t),.723,.877,-.162)
   }
   plan.finish()
}
function composer(a){
   const {p,G,B,k,base,near,far,plate}=a
   const [x,z,yaw]=dvorak
   G(x,base(x,z),z,yaw,()=>{
      B(0,.016,0,1.296,.487,1.309,ash)
      B(0,.959,0,1.044,1.494,.973,0x70706b)
      if(near)plate(3,0,1.344,.491,.994,.483)
      if(far){B(0,2.414,0,.789,1.416,.573,0x544f46);return}
      G(0,1.709,0,0,()=>{
         const {c,mid,highlight,shadow,drape,limb,face,hand,finish}=sculpture(a)
         drape([[0,-.012,0,.434,.321,.075],[.006,.307,0,.411,.305,.074],
            [.005,.614,0,.368,.274,.076],[0,.819,0,.414,.292,.061],[-.009,.997,0,.421,.273,.043],
            [-.018,1.158,-.013,.392,.266,.073],[-.019,1.226,-.018,.306,.189],
            [-.011,1.294,0,.11,.123]],7)
         for(let s of S){
            p.rod(.078*s,.582,.231,.238*s,1.191,.201,.042,mid)
            p.rod(.128*s,1.178,.218,.251*s,1.121,.214,.028,highlight)
            p.rod(0,1.119,.306,.101*s,1.216,.252,.021,mid)
         }
         face(-.018,1.421,.082,-.049,true)
         p.ball(.004,1.032,.278,.116,.27,.077,mid)
         p.ball(.002,1.146,.294,.239,.102,.076,mid)
         p.ball(0,1.144,.335,.093,.093,.051,c)
         p.pill(-.537,.056,.292,.431,.115,.438,c)
         p.pill(-.537,.126,.292,.464,.061,.459,mid)
         limb([[-.231,1.134,-.043,.126],[-.379,1.069,-.047,.139,.156,.083],
            [-.464,.766,.008,.114,.119,.128],[-.501,.569,.084,.101,.099,.083],
            [-.552,.312,.129,.096,.112,.091],[-.57,.225,.195,.093,.097,.05]])
         hand(-.582,.19,.301,-.344,false)
         limb([[.312,1.133,-.027,.114],[.407,1.051,-.023,.157,.131,.073],[.428,.864,.021,.149,.119,.097],
            [.412,.638,.104,.118,.133,.084],[.328,.631,.223,.111,.108,.089],
            [.258,.671,.338,.098,.105,.05]])
         finish()
         hand(.199,.678,.372,-1.471,false)
         // A folded manuscript on the left arm.
         for(let j=0;j<5;j++)p.box(.154,.737+.018*j,.392+j*.009,.481,.022,.342,j%2?mid:c,0,.113,-.068,.021)
         for(let j=0;j<6;j++)p.rod(.011,.832,.251+j*.052,.38,.847,.232+j*.052,.006,highlight)
         p.rod(-.014,.041,.318,.004,.637,.265,.016,shadow)
         for(let j=0;j<3;j++)p.ball(.037,.251+j*.123,.277,.03,.033,.04,highlight)
      })
   })
   if(!near)return
   const flower=window.GramercyGarden.planting(a,361)
   for(let j=0;j<22;j++){
      const angle=yaw+.732+j*(tau-1.47)/21,R=1.237+flower.r()*.764
      flower.bunch(j%3?0:7,x+R*sin(angle),z+R*cos(angle),.762,.498,-.126)
   }
   flower.finish()
}

function flag(a){
   const {T,k,m,near,far,G,base,p,R,geo}=a
   const [x,z]=poles[0],y=base(x,z)-.016
   G(x,y,z,0,()=>{
      geo(new T.CylinderGeometry(1.237,1.293,.211,near?24:12),0,-.036,0,1,1,1,limestone)
      geo(new T.CylinderGeometry(.531,.609,1.13,near?16:8),0,.614,0,1,1,1,iron)
      geo(new T.CylinderGeometry(.067,.151,15.432,near?12:7),0,8.971,0,1,1,1,0xb2b4af)
      p.pill(0,1.143,0,.837,.211,.834,iron)
      if(far)return
      for(let [h,w,d] of [[.196,1.291,.147],[.362,1.19,.073],[1.181,1.188,.129],[1.296,1.073,.086],
         [1.376,.896,.091],[1.543,.657,.236],[1.684,.501,.124],[2.091,.36,.138],[2.278,.391,.053]]){
         p.pill(0,h,0,w,d,w,rail)
      }
      p.ball(0,1.479,0,.686,.419,.689,iron)
      p.ball(0,16.759,0,.214,.237,.217,gold)
      p.rod(-.062,16.538,.013,-.186,1.831,.063,.009,limestone)
      if(near)for(let j=0;j<26;j++){
         const t=j*tau/26
         p.pill(.549*sin(t),.737,.549*cos(t),.049,.772,.047,ink)
      }
      if(!m.flag){
         const f=m.paper.clone()
         f.name='Second Avenue · flag';f.userData.noShadow=true
         f.customProgramCacheKey=()=>'stuy-banner-1'
         f.onBeforeCompile=q=>{
            q.uniforms.wind=k.time||{value:0}
            q.vertexShader='uniform float wind;\n'+q.vertexShader.replace('#include <begin_vertex>',`
               #include <begin_vertex>
               float s=(uv.x-.501)*2.,u=uv.y*4.;
               float t=s*7.942-3.011*wind+u*1.761;
               transformed.z+=s*(.411*sin(t)+.13*cos(t*1.81)+.231*sin(wind*1.523));
               transformed.y+=s*(.094*sin(t*.627)-.396+.139*cos(.919*wind));
            `)
         }
         k.inMotion?.(f);m.flag=f
      }
      let g=new T.PlaneGeometry(2.664,1.387,near?22:9,near?7:3)
      const uv=g.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,.502+.496*uv.getX(j),.002+.246*uv.getY(j))
      geo(g,1.377,15.793,.185,1,1,1,m.flag,-.134)
   })
}

function dogGround(a){
   const {T,k,m,G,p,plate,base,near,geo}=a
   // The lawn classification misses the paved flagstaff plaza. Carry a
   // matching surface over that single island, just inside the old curb.
   const P=[],I=[],U=[],N=[],x=42.438,z=38.498
   const v=(u,h)=>{
      const t=P.length/3
      P.push(u,base(u,h)-.016,h);U.push(u,h);N.push(0,1,0);return t
   }
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const u=29.674+3.18*i,h=27.798+2.675*j
      const t=v(u,h)
      v(u+3.18,h);v(u+3.18,h+2.675);v(u,h+2.675)
      I.push(t,t+2,t+1,t,t+3,t+2)
   }
   for(let i=0;i<32;i++){
      const t=pi*i/32,b=pi*(i+1)/32
      for(let j=0;j<5;j++){
         const r=j*2.497,R=r+2.497
         const a=v(x+r*cos(t),z+r*sin(t))
         v(x+R*cos(t),z+R*sin(t));v(x+R*cos(b),z+R*sin(b));v(x+r*cos(b),z+r*sin(b))
         I.push(a,a+2,a+1)
         if(j)I.push(a,a+3,a+2)
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
   if(!m.paving){
      const mat=new T.MeshStandardMaterial({roughness:.91})
      mat.customProgramCacheKey=()=>'ss-plaza-1'
      mat.onBeforeCompile=q=>{
         q.vertexShader='varying vec2 dogUV;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n dogUV=uv;')
         q.fragmentShader='varying vec2 dogUV;\n'+q.fragmentShader.replace('#include <map_fragment>',`
            vec2 p=dogUV-vec2(42.438,38.498);
            vec2 c=vec2(p.x,max(p.y,0.));
            float r=length(c);
            float noise=fract(sin(dot(floor(dogUV*237.),vec2(17.3,31.8)))*23.97);
            float plinth=1.-smoothstep(1.09,1.54,distance(dogUV,vec2(42.391,36.643)));
            vec3 paving=vec3(.152,.144,.133)*(.711+.622*noise);
            if(r>10.88||p.y< -9.035){
               vec2 u=(p.y>0.?vec2(atan(c.x,c.y)*48.064,r*6.25):p.y< -9.035?p*vec2(4.,6.25):p*vec2(6.25,4.));
               u.x+=mod(floor(u.y),2.)*.5;
               vec2 d=.5-abs(fract(u)-.5);
               float seam=min(d.x,d.y),px=min(.146,length(fwidth(u)));
               float value=fract(sin(dot(floor(u),vec2(183.17,219.07)))*578.112);
               vec3 tint=vec3(.269,.233,.202)*(.613+.428*value+.196*noise);
               paving=mix(vec3(.053,.048,.043),tint,smoothstep(.012-.41*px,.058+.43*px,seam));
            }
            diffuseColor.rgb=paving*(1.-.501*plinth);
         `)
      }
      m.paving=mat
   }
   k.add(g,m.paving);g.dispose()
   for(let [x,z,yaw,w] of dogGates){
      G(x,base(x,z),z,yaw,()=>{
         // Folded side gates leave the center path unobstructed.
         for(let s of S){
            const X=s*w
            p.pill(X,.481,0,.106,1.136,.106,ink)
            p.ball(X,1.084,0,.141,.167,.137,iron)
            const width=min(.929,w*.537)
            const u=X-s*width*.5
            p.box(u,.943,0,width,.046,.049,ink)
            p.box(u,.126,0,width,.059,.047,ink)
            p.box(X-s*width,.506,0,.049,.979,.065,ink)
            for(let j=0;j<7;j++)p.pill(X-s*(j+.5)*width/7,.526,0,.026,.812,.026,iron)
            if(near){
               p.box(u,.557,.016,.693,.638,.061,iron)
               for(let ry of [0,pi])plate(1,u,.558,.016+cos(ry)*.037,.619,.593,ry)
            }
         }
      })
   }
   for(let [x,z,w] of [[34.089,36.735,.492],[37.967,30.274,.617],[50.041,41.769,.688],[48.176,44.411,.383]]){
      const g=new T.DodecahedronGeometry(w,0)
      g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
      geo(g,x,base(x,z)+w*.195,z,1.19,.883,1.13,ash,2.282,.631,.029)
   }
   if(!near)return
   // Tall chain mesh on the back line separates the run and the beds.
   for(let j=0;j<15;j++){
      const x=29.73+j*1.805,z=20.105+j*.041
      const y=base(x,z)
      p.pill(x,y+1.177,z,.079,2.61,.081,rail)
      if(j<14)for(let h of [.182,2.382])p.rod(x,y+h,z,x+1.805,base(x+1.805,z+.041)+h,z+.041,.024,rail)
   }
   if(!m.wire){
      const grid=k.tex(128,128,g=>{
         g.clearRect(0,0,128,128);g.lineWidth=5;g.strokeStyle='#3d4241'
         g.beginPath();g.moveTo(0,0);g.lineTo(128,128);g.moveTo(0,128);g.lineTo(128,0);g.stroke()
      })
      grid.wrapS=grid.wrapT=T.RepeatWrapping;grid.repeat.set(221,18)
      const wire=new T.MeshStandardMaterial({map:grid,side:T.DoubleSide,alphaTest:.373,roughness:.789})
      wire.userData.noShadow=true;m.wire=wire
   }
   a.P(42.365,base(42.365,20.416)+1.246,20.395,25.191,2.374,m.wire,-.023)
}

// A short game of fetch between the flagstaff and the great plane tree.
// The center dog uses a custom gait on the Madison Run three-dog mesh.
// Its muzzle and the returning ball follow the same shoulder transform.
const paws=new WeakMap()
const launch=[45.693,48.972],ready=[46.243,46.399]
const dogOrigin=world(ready[0],ready[1])
function dogs(k){
   let d=paws.get(k.shared)
   if(d)return d
   d={k,last:-100,throws:0,moving:false,dx:0,dz:-1,castX:45.742,castZ:31.981,
      x:ready[0],z:ready[1],pitch:0,clock:0,activity:0,theta:half,ball:[45.707,.043,46.078],
      v:new k.T.Vector3(),menu:{label:'',trigger:()=>{
         const t=k.time?.value||0
         if(t-d.last<6.873)return
         const v=k.camera.getWorldDirection(d.v)
         const aim=unit(.5+(C*v.x-W*v.z)*1.821)
         const [x,z]=local(k.eye.x,k.eye.z)
         d.startX=max(43.02,min(47.71,x+.217+aim*.31))
         d.startZ=max(45.118,min(50.655,z-1.129))
         d.castX=44.122+4.094*aim
         d.castZ=30.838+3.013*unit(-v.y)
         d.last=t;d.throws++;d.moving=true
      }}}
   paws.set(k.shared,d)
   return d
}
function follow(d,t){
   const sec=t-d.last,cx=ready[0],cz=ready[1],X=d.castX,Z=d.castZ
   const u=X-cx,v=Z-cz,D=hypot(u,v),dx=u/D,dz=v/D
   const travel=(s)=>{
      const t=unit(s),h=.137
      if(t<h)return .5*t*t/h/(1-h)
      if(t>1-h)return 1-.5*(1-t)**2/h/(1-h)
      return (t-.5*h)/(1-h)
   }
   const out=(sec-.176)/2.567,back=(sec-3.216)/2.924
   const high=ease(.0,.207,out)*ease(1.,.856,out)
   const low=ease(.0,.207,back)*ease(1.,.836,back)
   const speed=high+.856*low
   const turn=ease(2.779,3.396,sec),reset=ease(6.397,6.873,sec)
   const run=travel(out)-travel(back)
   const length=D-.615
   d.x=cx+dx*run*length;d.z=cz+dz*run*length
   d.theta=half+ease(.0,.27,sec)*(atan2(-dz,dx)-half)*(1-reset)+pi*turn+pi*reset
   d.clock=tau*(travel(out)+travel(back))*length/1.698
   d.activity=speed
   d.pitch=.619*speed*(1-turn)+.675*turn*(1-ease(6.02,6.347,sec))-.076*ease(2.49,2.676,sec)*(1-turn)
   d.moving=sec<6.873
   let x=45.693,z=46.153,h=.058
   if(sec<2.026){
      const f=unit(sec/2.026),p=sec<1.222?sec/1.222:sec<1.745?(sec-1.222)/.523:(sec-1.745)/.281
      const height=sec<1.222?1.831:sec<1.745?.334:.082
      x=d.startX+(X-d.startX)*f;z=d.startZ+(Z-d.startZ)*f
      h=.059+4*height*p*(1-p)+(sec<1.222?1.317*(1-p):0)
   }else if(sec<2.736){x=X;z=Z}
   else{
      const f=ease(2.711,2.993,sec)*(1-ease(6.166,6.646,sec))
      const U=.347,H=-.418
      const muzzle=.212+U*cos(d.pitch)-H*sin(d.pitch)
      x=d.x+cos(d.theta)*muzzle;z=d.z-sin(d.theta)*muzzle
      h=.516+U*sin(d.pitch)+H*cos(d.pitch)+.057*speed*(.5+.5*sin(2*d.clock))
      if(sec<2.993){
         x=x*f+(1-f)*X;z=z*f+(1-f)*Z;h=h*f+(1-f)*.058
      }else if(sec>6.166){
         x=x*f+(1-f)*45.693;z=z*f+(1-f)*46.153
         h=h*f+(1-f)*.058
      }
   }
   d.ball[0]=x;d.ball[1]=h;d.ball[2]=z
}
function visitors(a){
   const {T,k,m,base}=a,game=dogs(k)
   if(!m.kennel){
      const mat=new T.MeshLambertMaterial({vertexColors:true})
      m.pose={value:new T.Vector4()},m.gait={value:new T.Vector4()}
      mat.name='Stuyvesant · fetch';mat.userData.noShadow=true
      mat.customProgramCacheKey=()=>'stuy-pups-1'
      mat.onBeforeCompile=q=>{
         q.uniforms.ssPose=m.pose;q.uniforms.ssGait=m.gait
         q.uniforms.ssTime=k.time||{value:0}
         q.vertexShader='uniform vec4 ssPose,ssGait;uniform float ssTime;\n'+q.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float dog=floor(uv.x*.125),part=floor(uv.x)-8.*dog;
            float run=ssGait.y,pace=ssGait.x,t=ssTime*(1.+dog*.217)+dog;
            vec2 p=vec2(fract(uv.x)*2.-1.,uv.y);
            if(dog<.5){
               vec2 home=vec2(${dogOrigin[0]},${dogOrigin[1]});
               vec2 right=vec2(${C},${-W});
               float side=dot(transformed.xz-home,right);
               if(part<.5){
                  float paw=(1.-smoothstep(.071,.447,p.y))*run;
                  float cycle=pace+(p.x>0.?3.14159265:0.)+sign(side)*1.138;
                  p.x+=paw*.191*sin(cycle);
                  p.y+=paw*(.144*max(0.,cos(cycle))+.016);
               }else if(part>1.5&&part<2.5){
                  float w=smoothstep(.271,.718,-p.x);
                  side+=.18*w*sin(9.*t+.491*pace-w);
                  p.y+=.273*w*run+.047*w*cos(7.*t);
               }else{
                  float pitch=ssGait.z,w=part<1.5?smoothstep(.179,.367,p.x):1.;
                  vec2 a=p-vec2(.212,.516);
                  p+=w*(mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*a-a);
                  if(part>3.5)p.y+=.034*run*sin(2.*pace-.427);
               }
               p.y+=.057*run*(.5+.5*sin(2.*pace))*smoothstep(.0,.217,p.y);
               vec2 front=vec2(cos(ssPose.w),-sin(ssPose.w));
               transformed.xz=ssPose.xz+front*p.x+vec2(-front.y,front.x)*side;
               transformed.y=ssPose.y+p.y;
            }else{
               float a=dog<1.5?${A-1.163}:${A+1.967};
               vec2 front=vec2(cos(a),-sin(a)),side=vec2(-front.y,front.x);
               float scale=dog<1.5?1.092:.593;
               if(part>1.5&&part<2.5){
                  float w=smoothstep(.272,.739,-p.x);
                  transformed.xz+=scale*side*w*.186*sin(8.57*t-w);
                  transformed.y+=scale*w*.064*sin(t*3.117);
               }else if(part>.5){
                  float w=part<1.5?smoothstep(.183,.389,p.x):1.;
                  float pitch=dog<1.5?.736*smoothstep(.27,.98,sin(1.593*t)):.173*sin(t*2.376);
                  vec2 h=p-vec2(.212,.516);
                  vec2 u=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*h-h;
                  transformed.xz+=scale*w*(front*u.x+side*.105*sin(3.478*t));
                  transformed.y+=scale*w*u.y;
               }
            }
         `)
      }
      k.inMotion?.(mat);m.kennel=mat
      m.tennis=new T.MeshStandardMaterial({color:0xdadf4e,roughness:.873})
      m.under=new T.MeshBasicMaterial({color:0x372c21,transparent:true,opacity:.427,depthWrite:false})
      m.under.userData.noShadow=true
   }
   const pups=[
      [ready[0],ready[1],half,1,base(...ready)-.016],
      [36.892,32.272,-1.163,1.092,base(36.892,32.272)-.016],
      [35.557,43.118,1.967,.593,base(35.557,43.118)-.016]
   ]
   window.MadisonRun.visitors(k,m,A,pups,!k.eco)
   const tennis=new T.Mesh(new T.SphereGeometry(.057,15,9),m.tennis)
   tennis.name='Stuyvesant · tennis ball'
   const shadow=new T.InstancedMesh(new T.CircleGeometry(1,13),m.under,4)
   shadow.frustumCulled=false;shadow.name='Stuyvesant · contacts'
   shadow.geometry.addEventListener('dispose',()=>shadow.dispose())
   k.parent.add(tennis,shadow)
   const mat=new T.Matrix4(),scale=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),eul=new T.Euler()
   function place(i,x,z,angle,size){
      const [u,v]=world(x,z)
      mat.compose(p.set(u,base(x,z)-.009,v),q.setFromEuler(eul.set(-half,angle+A,0,'YXZ')),scale.set(.502*size,.171*size,1))
      shadow.setMatrixAt(i,mat)
   }
   for(let i=1;i<3;i++)place(i,...pups[i])
   a.fetch=(eye,site)=>{
      follow(game,k.time?.value||0)
      const [u,v]=world(game.x,game.z)
      const [x,h,z]=game.ball
      m.pose.value.set(u,base(game.x,game.z)-.016,v,A+game.theta)
      m.gait.value.set(game.clock,game.activity,game.pitch,0)
      const [X,Z]=world(x,z)
      tennis.position.set(X,base(x,z)-.016+h,Z)
      place(0,game.x,game.z,game.theta,1)
      place(3,x,z,0,.187)
      shadow.instanceMatrix.needsUpdate=true
   }
   a.fetch()
}

// A short original piano miniature at the Dvořák memorial. Triple meter,
// A-B-A', with a nod to the Largo in the first phrase. Schedule it only
// after E, share the city's time base and obey the sound preference.
const concert={clock:null,first:-100,span:0,at:0,menu:{label:'',trigger(){
   if(!concert.clock)return
   const t=concert.clock.value
   concert.first=concert.first+concert.span>t?-100:t
}}}
function score(){
   const notes=[],pulse=.674
   const rows=[
      [37,56,65,65,68,68],[44,61,65,65,63,61],[39,58,66,63,65,68],[44,60,66,65,63,60],
      [41,56,61,61,63,65],[42,58,65,68,70,73],[44,60,66,72,70,68],[37,56,65,65,61,0],
      [46,58,65,70,73,77],[41,60,68,75,73,72],[42,61,66,73,68,66],[39,58,66,70,68,63],
      [46,61,65,65,66,68],[42,58,65,70,73,70],[44,60,66,72,68,63],[44,58,63,65,63,60],
      [37,56,65,65,68,68],[44,61,65,65,63,61],[39,58,66,63,65,68],[44,60,66,65,63,60],
      [42,58,65,66,70,73],[41,56,65,77,73,68],[44,60,66,70,68,63],[37,56,65,61,0,0]
   ]
   let t=0
   for(let j=0;j<rows.length;j++){
      const [bass,low,top,...melody]=rows[j],last=j===23
      const beat=pulse*(1.+.018*sin(j*2.23)+(j%8===7?.136:0)+max(0,j-19)*.062)
      const lift=.819+.225*sin(j*pi*.081)+.082*cos(j*pi*.931)
      function put(key,time,len,v){
         notes.push({at:t+time*beat,key,dur:len*beat,level:v*lift})
      }
      put(bass,0,last?4.:2.239,.387)
      put(bass+12,.033,last?3.929:.807,.172)
      if(last){put(low,.089,3.974,.21);put(top,.172,3.869,.287);put(73,.251,3.857,.326)}
      else for(let i=1;i<=2;i++){
         put(low,i-.017,.792,.146)
         if(top<melody[i]||top!==melody[i-1])put(top,i+.03,.668,.112)
      }
      for(let i=0;i<3;i++)if(melody[i]){
         const dotted=i===1&&j%4===1
         put(melody[i],i+.007+(dotted?.25:0),i===2?.945:i===0&&j%4===1?1.136:last?4:.811,i===0?.674:.551)
      }
      t+=3*beat
   }
   notes.sort((a,b)=>a.at-b.at)
   return {notes,span:t+2.538}
}
let musicScore=null
function music(eye){
   if(!concert.clock||concert.clock.value>=concert.first+concert.span)return false
   return (eye.x-musicPoint[0])**2+(eye.z-musicPoint[1])**2<29**2&&abs(eye.y-concert.at)<21
}
function attach(ctx,out){
   const {notes,span}=musicScore||=score()
   let piano=null,requested=!!window.CityAssets?.missing?.includes('data/piano.ogg')
   const room=window.CityRecitals.room(ctx,out,notes,span,n=>{
      const index=max(0,min(13,round((n.key-36)/4)))
      return {buffer:piano,offset:index*3.75,extent:3.729,rate:2**((n.key-(36+index*4))/12)}
   },1.136)
   const {silence,stats}=room
   return {silence,stats,update(eye,yaw,time,now){
      if(!music(eye)){silence();return}
      if(!requested){
         requested=true
         fetch('data/piano.ogg').then(r=>{
            if(!r.ok)throw Error('Piano bank '+r.status)
            return r.arrayBuffer()
         }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
            if(buffer.duration<52.46)throw Error('Short piano bank')
            piano=buffer;stats.loaded=true
         }).catch(e=>{stats.error=e.message;console.warn('Dvořák piano unavailable',e.message)})
      }
      const dx=musicPoint[0]-eye.x,dz=musicPoint[1]-eye.z,d=hypot(dx,dz,eye.y-concert.at)
      if(d>29){silence();return}
      room.update(time-concert.first,now,.831*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,1.66),d,29)
   }}
}
function stop(k,x,z,e){
   if(x<588||x>660||z< -1899||z> -1740||!ground)return null
   const [u,v]=local(x,z)
   if((u-dvorak[0])**2+(v-dvorak[1])**2<5.81**2&&abs(e-ground(u,v)-1.655)<.57){
      concert.clock=k.time;concert.at=ground(dvorak[0],dvorak[1])+1.64
      concert.span=(musicScore||=score()).span
      concert.menu.label=concert.first+concert.span>k.time.value?'Stop the waltz':'Dvořák · play a waltz  (M sound)'
      return concert.menu
   }
   if((u-launch[0])**2+(v-launch[1])**2<3.69**2&&abs(e-ground(u,v)-1.655)<.57){
      const d=dogs(k)
      d.menu.label=d.moving?'Fetch!':d.throws?'Throw again · aim with mouse':'Throw a tennis ball'
      return d.menu
   }
   return null
}

function model(k,lod){
   const a=kit(k,lod)
   if(a.far){
      for(let i=0;i<fences.length;i+=6)phase(k,function fenceLines(){
         for(let f of fences.slice(i,i+6))perimeter(a,f)
      })
      phase(k,function silhouettes(){
         for(let s of octagons)octagon(a,s)
         for(let q of fountains)fountain(a,q)
      },function monuments(){
         stuyvesant(a);composer(a);flag(a)
      },a.p.deliver,function finish(){a.stamp.dispose()})
      return
   }
   phase(k,...fences.map((s,j)=>function rails(){perimeter(a,s)}))
   phase(k,...octagons.map(s=>function comfort(){octagon(a,s)}))
   phase(k,...fountains.map(q=>function basin(){fountain(a,q)}))
   spray(a)
   if(!a.far)phase(k,function playArea(){dogGround(a)})
   if(a.near)phase(k,function dogs(){visitors(a)})
   phase(k,function governor(){stuyvesant(a)},function memorial(){composer(a)},function mast(){flag(a)})
   if(!a.far){
      for(let j=0;j<fountains.length;j++)splashBeds(a,fountains[j],j)
      phase(k,...gates.map(g=>function entrances(){ironGates(a,g)}))
      for(let i=0;i<2;i++)for(let j=1;j<beds[i].length;j++)if(beds[i][j].length)phase(k,function rails(){sideRails(a,beds[i][j],j,i===1)})
      for(let i=0;i<lights.length;i+=6)phase(k,function lanterns(){for(let t of lights.slice(i,i+6))lamp(a,t)})
   }
   if(a.near){
      for(let i=0;i<2;i++)for(let j=0;j<beds[i].length;j++)if(beds[i][j].length)phase(k,function plantingBed(){planting(a,beds[i][j],i,j)})
      for(let i=0;i<benches.length;i+=12)phase(k,function seats(){
         for(let j=i;j<min(i+12,benches.length);j++)window.GramercyGarden.seat(a,j,benches)
      })
      for(let i=0;i<bins.length;i+=12)phase(k,function baskets(){
         for(let t of bins.slice(i,i+12))window.GramercyGarden.basket(a,t)
      })
   }
   phase(k,a.p.deliver,function finish(){a.stamp.dispose()})
}
function prepareView(group,eye,site){
   const a=parks.get(group)
   if(!a)return
   if(a.fetch)a.fetch(eye,site)
}
L.stuyvesantSquare={
   bins:['1019532','1020417'],absoluteY:true,
   label:'Stuyvesant Square · East and West',
   lon:-73.98399568337025,lat:40.73364407426201,north:28.853126459783518,
   w:143.746,depth:142.08,h:17.316,nearRange:102,midRange:243,
   surface,walk,block,prepareView,init,phased:true,phaseMid:true,phaseFar:true,
   maskTree(x,z){
      return abs(x-534.96)<.012&&abs(z+1820.34)<.012||abs(x-619.86)<.012&&abs(z+1825.56)<.012
   },
   build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>model(k,lod))}
}
window.StuyvesantSquare={active:true,stop,music,attach,dogs,follow,concert,world,local,parks,fountains,gates,benches,lights,bins,stuy,dvorak,poles,octagons,dogGates}
})()
