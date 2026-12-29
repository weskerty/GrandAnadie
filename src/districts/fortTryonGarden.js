'use strict'
// Stan Michels Promenade, the Heather Garden and Linden Terrace.
// Survey plane, photographs and route assumptions in research/fortTryon.md.
;(()=>{
const {PI,sin,cos,sqrt,hypot,atan2,abs,min,max,floor,ceil,round}=Math,half=PI*.5,tau=2*PI
const {contains,project,inverse,theta,radians}=CityGeo
const [X0,Z0]=project(-73.935,40.861),A=theta-19*radians,C=cos(A),S=sin(A)
const world=(x,z)=>[X0+x*C+z*S,Z0+z*C-x*S]
const local=(x,z)=>[(x-X0)*C-(z-Z0)*S,(x-X0)*S+(z-Z0)*C]
const lerp=(x,y,t)=>x+(y-x)*t,sat=x=>max(0,min(1,x))
const ramp=(x,a,b)=>sat((x-a)/(b-a))
const curve=(x,a,b)=>{let t=ramp(x,a,b);return t*t*(3-2*t)}
const signs=[-1,1]
function frame(x,z,a){
 const c=cos(a),s=sin(a)
 return {x,z,a,c,s,to:(u,v)=>[x+u*c+v*s,z+v*c-u*s],at:(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]}
}
function trace(rows,t,idx=1){
 let j=1
 while(j<rows.length-1&&t>rows[j][0])j++
 let a=rows[j-1],b=rows[j]
 return lerp(a[idx],b[idx],ramp(t,a[0],b[0]))
}
const prom=[[-82,101.9,73.63],[-75,102.829,73.55],[-61,106.59,73.46],[-47,111.235,73.19],[-36,114.51,72.96],[-19,118.99,72.71],[-10,121.49,72.46],[1.8,124.16,72.2],[8.9,125.9,72.014],[14,126.41,71.893],[30,127.31,71.68],[48,128.02,71.5],[64,128.47,71.21],[78,128.85,71.08],[89,129.15,70.92],[112,129.61,70.67]]
const px=z=>trace(prom,z)
const portal=frame(117.494,-141.259,.14957),landing=frame(97.835,-86.111,.4149)
const baseStep=73.646,deckY=75.586,flagY=77.625
const terrain=[
 [332,375,403,443,492,562,602,615,624,630,638,641,614,570,557,557,545,548,580,567,555],
 [351,391,423,466,521,563,602,626,633,638,646,653,639,593,563,563,560,549,556,557,553],
 [372,410,446,487,539,578,614,632,640,648,653,655,647,616,582,567,568,558,549,547,539],
 [381,428,478,515,567,593,626,644,654,657,660,660,653,643,622,575,573,570,557,541,530],
 [392,450,506,548,583,607,633,652,658,663,667,669,663,651,635,594,578,579,573,547,533],
 [408,476,528,571,594,616,641,656,662,668,675,679,683,678,661,608,584,584,579,550,534],
 [424,486,536,581,602,618,646,659,667,681,694,695,704,705,692,631,593,589,591,564,537],
 [429,490,534,584,607,621,648,669,709,741,725,710,718,720,710,654,600,595,596,584,547],
 [442,494,535,581,609,631,664,719,756,759,750,722,725,726,723,678,608,602,601,601,568],
 [453,496,542,592,610,643,686,751,761,766,765,732,727,729,723,682,619,609,608,608,595],
 [460,504,556,596,612,653,702,755,763,768,770,741,730,730,730,691,646,620,614,613,614],
 [473,515,564,600,620,663,716,758,764,769,772,742,733,731,724,700,660,630,621,620,620],
 [485,524,570,604,626,667,732,758,764,771,772,744,733,730,721,705,668,637,626,626,626],
 [493,529,572,602,625,668,733,757,764,771,770,740,733,727,717,703,671,642,632,633,632],
 [493,529,575,600,628,670,730,755,756,760,756,734,732,724,713,703,673,647,638,635,624],
 [488,530,575,601,633,674,710,736,740,738,738,733,728,720,711,701,676,651,643,631,609],
 [496,537,575,600,637,679,712,724,729,735,743,736,724,716,707,701,680,655,648,640,625],
 [503,544,574,602,634,681,711,720,723,731,735,736,720,711,703,699,682,658,655,652,647],
 [510,546,570,602,635,675,708,717,718,724,732,734,721,705,698,694,682,662,660,662,657],
 [511,548,566,603,634,678,709,715,716,717,732,731,725,703,692,689,683,669,667,672,666],
 [517,547,562,601,636,678,705,711,713,715,719,728,730,708,691,685,679,673,672,674,661],
 [522,545,553,589,635,672,696,707,710,711,715,727,728,716,693,686,679,674,674,674,660],
 [523,541,546,557,609,652,685,702,706,709,712,727,728,724,697,687,681,676,677,679,673],
 [523,538,542,545,558,610,666,697,701,704,710,719,723,726,701,688,681,678,678,681,682],
 [524,535,542,548,551,563,630,679,692,697,707,712,720,728,705,688,681,678,679,681,681],
 [526,533,542,550,555,558,611,669,684,692,704,710,719,725,709,688,681,679,679,680,680],
 [518,530,541,551,558,562,601,668,676,686,700,708,717,723,712,688,682,679,680,678,677],
 [517,524,537,550,561,566,593,660,673,686,701,707,718,720,716,690,682,681,680,678,675],
 [504,517,530,546,560,573,606,651,671,683,699,706,712,718,715,691,683,682,681,678,673],
 [495,512,525,541,566,582,606,644,671,684,698,704,716,718,723,693,684,683,683,677,672],
 [488,504,518,544,586,591,611,647,670,681,698,705,713,716,714,692,685,684,682,677,670],
 [477,497,518,578,592,603,622,647,669,681,698,704,709,715,721,696,685,685,682,676,669],
 [467,552,598,596,601,614,632,651,665,681,697,703,710,714,719,694,687,686,681,675,667],
 [455,552,601,600,605,617,630,645,658,679,696,702,707,713,716,696,687,685,681,673,665],
 [441,523,603,603,607,616,628,641,653,675,693,701,707,713,717,695,687,685,680,671,665],
 [432,529,606,605,609,617,627,638,653,677,689,699,706,712,719,698,688,685,679,670,668],
 [430,471,608,607,612,620,628,635,658,682,689,697,706,711,714,698,692,686,679,674,674],
 [427,462,600,608,615,620,627,638,664,685,693,699,705,710,710,705,697,688,682,681,680],
 [428,449,495,501,541,586,618,642,670,690,702,703,707,709,714,713,702,693,688,686,675],
 [427,449,452,462,525,576,618,646,671,692,713,711,710,709,715,712,704,697,693,680,646],
 [431,446,447,463,537,587,619,652,679,703,714,707,707,707,707,708,703,699,692,658,631],
 [433,442,440,474,543,592,627,671,700,709,707,705,705,706,706,705,704,699,680,654,625]
]
function field(x,z){
 const u=(x-24)*.125,v=(z+208)*.125,i=floor(u),j=floor(v),a=terrain[j],b=terrain[j+1]
 return .1*lerp(lerp(a[i],a[i+1],u-i),lerp(b[i],b[i+1],u-i),v-j)
}
// The coarse terrain sacrifices both ridges to preserve the roads. The
// control grid restores their height and leaves the two bridge decks out.
// All approach lanes fade out before the original surveyed carriageways.
function fit(x,z,y){
 const west=curve(x,28,62),east=curve(x,min(172,126+.574*(z+208),169-1.135*(z-89)),min(145,99+.574*(z+208),141-.69*(z-88)))
 const w=west*east*curve(z,-203,-153)*curve(z,114,78)
 if(!w||x<24.05||x>183.92||z< -207.92||z>119.91)return y
 let h=field(x,z)
 if(z> -94&&z<113){
   const d=abs(x-px(z)),w=curve(d,10,3.96)*curve(z,-94,-81)
   h=lerp(h,trace(prom,z,2)-.027,w)
   // Spread the descent to the plaza evenly down the lower half of
   // the garden, keeping the promenade's transverse slope near zero.
   h-=4.4*curve(z,24,104)*curve(x,75,108)
 }
 if(z< -73&&x>67){
   const d=curve(x,67,80)*curve(x,116,110)*curve(z,-163,-144)*curve(z,-78,-93)
   h=lerp(h,min(h,73.28),d)
   const [u,v]=landing.at(x,z)
   h=lerp(h,baseStep-.06,curve(abs(u),14,5.82)*curve(abs(v),13,4.56))
   const [a,b]=portal.at(x,z)
   const slope=71.927+.067*b
   h=lerp(h,slope,curve(abs(a),14.69,6.217)*curve(abs(b),22,9.3))
 }
 return lerp(y,h,w)
}
function relief(base){
 const X=-3600,Z=-16224,E=-3328,B=-15824,n=(E-X)/4+1,m=(B-Z)/4+1,G=new Float32Array(n*m)
 for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){
   const x=X+4*i,z=Z+4*j,h=base(x,z),[u,v]=local(x,z)
   const y=fit(u,v,h)
   const site=typeof window==='undefined'?null:window.CityFortBillings
   G[j*n+i]=(site?.grade?site.grade(u,v,y):y)-h
 }
 const hit=(l,t,r,b)=>l<E&&r>X&&t<B&&b>Z
 return {
   sample(x,z,y){
     if(x<=X||z<=Z||x>=E||z>=B)return y
     const u=(x-X)*.25,v=(z-Z)*.25,i=floor(u),j=floor(v),s=u-i,t=v-j,a=i+j*n
     return y+(s+t<=1?G[a]*(1-s-t)+G[a+1]*s+G[a+n]*t:G[a+n+1]*(s+t-1)+G[a+n]*(1-s)+G[a+1]*(1-t))
   },
   over:(u,v,d)=>hit(u-d-.01,v-d-.01,u+d+.01,v+d+.01),
   line:(a,b)=>hit(min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1]))
 }
}

const tail=landing.to(3.17,0),edge=landing.to(-3.17,0),south=landing.to(-3.17,-9.51),north=landing.to(3.17,-9.51)
const terrace=[tail,[104.1,-89.01],[107.68,-91.3],[110.94,-95.21],[112.71,-103.53],[113.27,-117.18],[113.15,-127.85],[112.46,-135.41],portal.to(-6.25,1.5),portal.to(-6.25,-1.49),[110.18,-145.08],[108.86,-147.54],[104.66,-150.87],[95.5,-151.08],[90.21,-149.48],[86.75,-146.37],[81.9,-141.68],[79.16,-135.88],[76.84,-125.72],[75.73,-119.59],[73.52,-110.39],[73.65,-105.73],[75.18,-97.59],[78.35,-92.31],[81.55,-89.29],[86.47,-87.05],[90.49,-85.54],[93.16,-84.82],edge,south,north]
const northeast=[[5.57,1.5],[5.9,2.68],[6.27,3.33],[7.3,4.13],[8.97,4.64],[8.98,7.24],[13.49,11.73],[18.2,11.73],[22.35,6.88],[22.34,-9.21],[18.68,-14.39],[12.69,-14.38],[8.88,-11.38],[8.88,-4.32],[7.21,-3.73],[6.32,-2.75],[5.89,-1.49]]
const flag=northeast.map(p=>portal.to(...p))
const stairs=(v)=>baseStep+.969*ramp(-v,.14,2.79)+.971*ramp(-v,6.58,9.23)
const ridge=(x,z)=>deckY+(flagY-deckY)*ramp(x,97,110.81)
const forecourt=(x,z)=>flagY
const arch=(x,z)=>abs(x)<3.238&&abs(z)<2.11
const span=(a,b,x,z,pad)=>{
 const u=x-a[0],v=z-a[1],p=b[0]-a[0],q=b[1]-a[1],t=sat((u*p+v*q)/(p*p+q*q||1))
 return (u-p*t)**2+(v-q*t)**2<pad*pad
}
const ledges=[]
function chain(path,pad=.48){
 for(let i=1;i<path.length;i++)ledges.push([path[i-1],path[i],pad])
}
chain(terrace.slice(0,9))
chain(terrace.slice(9,29))
chain([edge,south],.451)
chain([tail,north],.451)
chain([terrace[8],...flag,terrace[9]],.424)
const garden=[[89.83,-103.22],[90.8,-99.32],[92.26,-97.33],[95.74,-97.82],[99,-101.13],[102.55,-110.32],[104.03,-120.8],[103.94,-133.8],[101.44,-139.19],[97.02,-141.21],[93.93,-140.37],[91.58,-137.17],[90.23,-127.32],[89.54,-119.52],[88.81,-110.66]]
// Original stem coordinates from the municipal inventory, retained while
// moving the roots onto the deck and clearing the two stair flights.
const lindenRows=[
 [101.93,-147.52,19.5,5.82,0.711,10],
 [90.01,-144.31,19.43,5.82,0.686,8],
 [85.72,-139.98,16.2,5.82,0.584,8],
 [103.96,-139.19,18.26,5.82,0.686,8],
 [98.14,-138.95,15.52,5.53,0.533,8],
 [99.66,-136.58,15.05,5.38,0.508,8],
 [81.45,-134.87,14.43,4.93,0.432,8],
 [93.86,-134.61,15.44,5.38,0.508,8],
 [103.69,-131.35,13.86,4.63,0.381,8],
 [109.3,-129.31,13.32,4.18,0.305,8],
 [80.9,-129.01,15.11,5.38,0.508,8],
 [99.48,-127.87,12.69,4.51,0.36,6],
 [91.83,-127.1,13.6,4.78,0.406,8],
 [80.3,-124.76,14.84,5.38,0.508,8],
 [95.28,-123.16,17.84,5.82,0.584,8],
 [109.04,-120.76,13.89,4.33,0.33,8],
 [90.83,-119.39,16.09,5.38,0.508,8],
 [79.13,-117.86,15.64,5.53,0.533,8],
 [100.67,-117.41,10.91,3.43,0.178,8],
 [93.37,-116.26,16.21,5.82,0.584,8],
 [89.12,-114.18,15.95,5.08,0.457,8],
 [106.48,-113.05,12.39,4.18,0.305,8],
 [78.77,-113.02,15.97,5.53,0.533,8],
 [92.17,-109.94,15.33,5.53,0.533,8],
 [108.59,-109.91,12.91,3.88,0.254,8],
 [103.6,-107.61,12.01,3.88,0.254,8],
 [78.25,-107.56,16.88,5.68,0.559,8],
 [87.08,-107.49,13.88,4.93,0.432,8],
 [98.49,-105.17,10.42,3.64,0.213,3],
 [91.51,-101.44,14.64,5.08,0.457,8],
 [87.61,-100.84,16.63,5.82,0.584,8],
 [101.29,-100.4,17.29,5.68,0.559,8],
 [95.53,-99.51,19.1,5.82,0.66,10],
 [103.97,-95.92,17.85,5.82,0.66,8],
 [83.69,-92.21,18.66,5.82,0.635,8],
 [89.68,-90.47,15.64,4.93,0.432,8]
]
const bays=[-48.96,-22.334,-.114,24.246,48.9,69.601].map(z=>{
 const t=atan2(px(z+3)-px(z-3),6)
 return frame(px(z)+2.01,z,t)
})
const benches=[
 [80.033,-92.42,-1.012],[77.62,-96.8,-1.205],[76.16,-101.99,-1.377],[75.33,-106.68,-1.501],
 [75.92,-114.19,-1.824],[76.799,-118.05,-1.824],[78.15,-124.44,-1.782],[79.37,-130.06,-1.782],
 [81.07,-135.427,-2.029],[83.34,-139.69,-2.18],[88.56,-145.131,-2.28],[92.617,-147.88,-2.744],
 [99.316,-149.482,Math.PI],[105.142,-148.412,2.47]
]
const rim=benches.map(([x,z,yaw])=>frame(x,z,yaw))
const flagpole=portal.to(16.09,-1.86)
const bushes=(x,z)=>x<104.2&&x>88.79&&z> -141.24&&z< -97.1&&contains(garden,x,z)
function step(x,z,y){
 if(z> -76||z< -160||x<72||x>143)return null
 if(x>87&&x<102&&z> -98){
   const [u,v]=landing.at(x,z)
   if(abs(u)<=3.18&&v<=.44&&v>=-9.52)return stairs(v)
 }
 if(x<114&&contains(terrace,x,z))return ridge(x,z)
 if(z< -128&&x>109){
   const [u,v]=portal.at(x,z)
   if((u>=-6.27&&u<=6.59&&abs(v)<=1.51||contains(northeast,u,v))&&(y===undefined||y>76.61))return flagY
 }
 return null
}
function block(x,z,y){
 if(z>=-80&&z<88&&x>99&&x<138){
   for(const seat of bays)if(abs(z-seat.z)<5.26){
     const [a,b]=seat.at(x,z)
     if(abs(b)<4.376&&a>1.162&&a<2.262)return true
   }
 }
 if(z> -78)return !!window.CityFortTryonBeds?.obstacle?.(x,z)
 if(z< -162||x<71||x>143)return false
 if(x>108&&z< -129){
   const [u,v]=portal.at(x,z)
   if(abs(v)<2.013&&u> -6.26&&u<6.72&&y<76.61)return !arch(u,v)
   if(contains(northeast,u,v)&&y<76.61||hypot(x-flagpole[0],z-flagpole[1])<.895)return true
 }
 for(let [a,b,pad] of ledges)if(span(a,b,x,z,pad))return true
 if(z> -97&&x>87&&x<102){
   const [u,v]=landing.at(x,z)
   if(abs(u)<.144&&v< -.045&&v> -9.26)return true
   if(abs(abs(u)-3.13)<.639&&v> -1.53&&v<.046)return true
 }
 for(const [x0,z0,,,d] of lindenRows)if(abs(x0-x)<1&&hypot(x0-x,z0-z)<d*.5+.247)return true
 for(let b of rim)if(abs(x-b.x)<1.619&&abs(z-b.z)<1.619){
   const [u,v]=b.at(x,z)
   if(abs(u)<1.397&&abs(v)<.61)return true
 }
 return bushes(x,z)
}
const clearings=[
 [105,-120,38.41,36.16],[132,-145,11.11,16.04],[95,-72,15.12,13.44],[98,-51,21.1,13.19],
 [103,-27,21.69,12.22],[113,-6,17.97,12.05],[114.71,17.9,18.9,12.781],[113.7,44,21.37,14.771],[112.99,72.76,22.02,14.98],[123,91,12.33,7.2]]
function mask(x,z){
 if(x>65&&x<146&&z>=-163&&z<=98){
   for(const [a,b,w,h] of clearings)if(abs(x-a)<w&&abs(z-b)<h)return true
 }
 return !!window.CityFortBillings?.mask?.(x,z)
}
function clearPlanting(clear){
 for(const [x,z,w,h] of clearings)clear(...world(x,z),w,h,A)
}


// Shared metric texture coordinates let the stones continue past a change
// in wall height. The north and south faces share the same block courses.
function skin(k){
 const T=k.T,m=k.shared.TryonStone??={}
 const jobs=[],ink=['#8d8474','#8a8377','#a09783','#7d7a70','#9e927f','#726e66','#989481','#8e867c','#7d786c','#958d7a']
 function tile(id,size,scale,seed,grain,paint,bump){
   if(m[id])return m[id]
   const rng=k.rng(seed)
   const mat=k.paintedSurface(m,id,size,size,(c,w)=>paint(c,w,rng),data=>{
     for(let i=0;i<data.length;i+=4){
       const a=grain*(rng()+rng()-1)
       data[i]+=a;data[i+1]+=a;data[i+2]+=a*.955
     }
   })
   const t=mat.map
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.repeat.set(1/scale,1/scale)
   mat.name='Tryon · '+id
   mat.side=T.DoubleSide;mat.vertexColors=true;mat.userData.localOrigin=true
   if(!k.eco&&bump){mat.bumpMap=t;mat.bumpScale=bump}
   return mat
 }
 const stroke=(c,p,t,a)=>{
   c.beginPath()
   c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])
   c.strokeStyle=t;c.lineWidth=a;c.stroke()
 }
 const stone=tile('Manhattan schist',512,3.82,7532,29,(c,w,r)=>{
   c.fillStyle='#57564f';c.fillRect(0,0,w,w)
   let y=0
   for(let h of [38,25,39,34,44,39,28,41,45,25,38,31,45,40]){
     let a=Math.floor(-55*r())
     while(a<w){
       const n=floor(41+82*r()),x=a+2,y0=y+2
       a+=n
       const p=[[x,y0+1.7],[x+4,y0],[x+n*.53,y0+.78*r()],[x+n-4,y0],[x+n-2,y0+3.7],[x+n-2,y0+h-5],[x+n-6,y0+h-2.9],[x+1.6,y0+h-2],[x,y0+h*.72]]
       c.beginPath();c.moveTo(...p[0]);for(let pt of p)c.lineTo(...pt)
       c.fillStyle=ink[floor(r()*ink.length)];c.fill()
       stroke(c,p.slice(0,4),'#eee3ce8f',1.7)
       stroke(c,p.slice(4,8),'#232a236f',2.21)
       for(let j=0;j<20;j++){
          const u=x+r()*(n-11),v=y0+r()*(h-7)
          c.fillStyle=j%3?'#2e33261a':'#ecdebc20'
          c.beginPath();c.ellipse(u,v,4+10*r(),.6+2.5*r(),-.345+r()*.25,0,tau);c.fill()
       }
     }
     y+=h
   }
 },.065)
 const cap=tile('Granite',256,1.643,235,29,(c,w,r)=>{
   c.fillStyle='#b2ab9b';c.fillRect(0,0,w,w)
   for(let i=0;i<485;i++){
     const x=w*r(),y=w*r()
     stroke(c,[[x,y],[x+8*r(),y+3*r()],[x+18*r(),y-2*r()]],i%2?'#433a352b':'#ffffdf39',.48+r()*1.24)
   }
   for(let i=0;i<1640;i++){c.fillStyle=i%2?'#46423761':'#fff4da67';c.fillRect(w*r(),w*r(),1+r()*.92,.3+r()*1.46)}
 },.031)
 const gravel=tile('Rose screenings',384,3.62,4029,28,(c,w,r)=>{
   c.fillStyle='#b39e8c';c.fillRect(0,0,w,w)
   for(let i=0;i<820;i++){
     c.fillStyle=i%2?'#695a4b0e':'#fbe6c916'
     c.beginPath();c.ellipse(w*r(),w*r(),r()*16+16,r()*7+6,r()*1.2,0,tau);c.fill()
   }
   for(let i=0;i<4870;i++){
     c.fillStyle=i%2?'#433c3450':'#fbf0d499'
     c.fillRect(w*r(),w*r(),.64+2.42*r(),.85+1.26*r())
   }
   for(let i=0;i<31;i++){
     const x=w*r(),y=w*r()
     stroke(c,[[x,y],[x+2.8,y+.89],[x+4.91,y+3.31]],i%2?'#714d3168':'#bfaa5679',2.1)
   }
 },.016)
 const soil=tile('Chestnut earth',256,2.9,29384,24,(c,w,r)=>{
   c.fillStyle='#493e28';c.fillRect(0,0,w,w)
   for(let i=0;i<2672;i++){
     const x=w*r(),y=w*r()
     stroke(c,[[x,y],[x+8*r(),y+.47],[x+12*r(),y+10*r()-5]],i%2?'#1c21188e':'#a681486f',.76+r()*2.19)
   }
 })
 return {stone,cap,gravel,soil}
}
function faces(k,mat,fn){
 const {T}=k,p=[],u=[],c=[],idx=[]
 function put(a){
   p.push(a[0],a[1],a[2]);u.push(a[3]??a[0],a[4]??a[2])
   const f=a[5]??1
   if(Array.isArray(f))c.push(f[0],f[1],f[2]);else c.push(f,f,f)
 }
 function face(a,b,d,e){
   const n=p.length/3; put(a);put(b);put(d);idx.push(n,n+1,n+2)
   if(e){put(e);idx.push(n,n+2,n+3)}
 }
 fn(face)
 if(!idx.length)return
 const g=new T.BufferGeometry()
 for(const [id,data,n] of [['position',p,3],['color',c,3],['uv',u,2]])g.setAttribute(id,new T.Float32BufferAttribute(data,n))
 g.setIndex(idx);g.computeVertexNormals()
 k.add(g,mat)
}
let ground
const yAt=(x,z)=>ground(...world(x,z))
function surface(k,mat,p,h,tone=1,split=[]){
 const ti=k.T.ShapeUtils.triangulateShape(p.map(([x,z])=>new k.T.Vector2(x,z)),[])
 function cut(pts,emit,i=0){
   if(i===split.length)return emit(pts)
   const L=[],R=[],m=split[i];let a=pts.at(-1)
   for(let b of pts){
     const u=a[0]-m,v=b[0]-m
     if(u*v<0){let q=[m,lerp(a[1],b[1],u/(u-v))];L.push(q);R.push(q)}
     if(v<=0)L.push(b);if(v>=0)R.push(b)
     a=b
   }
   if(L.length>=3)cut(L,emit,i+1)
   if(R.length>=3)cut(R,emit,i+1)
 }
 faces(k,mat,q=>{
   const point=([x,z])=>[x,h(x,z),z,x,z,typeof tone==='function'?tone(x,z):tone]
   const draw=P=>{
      let a=point(P[0]),b=point(P[1])
      for(let j=2;j<P.length;j++){
        let d=point(P[j]);q(a,d,b);b=d
      }
   }
   for(const f of ti){
     const poly=f.map(i=>p[i])
     if(split===true&&ground.polygon)ground.polygon(poly.map(t=>world(...t)),v=>draw(v.map(t=>local(...t))))
     else if(split?.length)cut(poly,draw)
     else draw(poly)
   }
 })
}
function sample(path,n=1,stretch=false){
 const out=[path[0]]
 for(let j=1;j<path.length;j++){
   let a=path[j-1],b=path[j]
   const l=hypot(b[0]-a[0],b[1]-a[1]),m=ceil(l/n)
   let g=[]
   if(stretch)for(let t of [97,110.81]){
     const k=(t-a[0])/(b[0]-a[0]);if(k>0&&k<1)g.push(k)
   }
   for(let i=1;i<=m;i++)g.push(i/m)
   let prev=0
   for(let t of g.sort((a,b)=>a-b))if(t-prev>1e-7){
     out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);prev=t
   }
 }
 return out
}
const stoneTones=[0x83796d,0xa59b8d,0xada189,0x8c877c,0x9a8d79,0xa19484]
const metal=0x283131,iron=0x25302f,oak=0x694d34,bronze=0x39584c
function tools(k,m,lod){
 const {box:B,rod:R,sphere:ball,group:G}=k
 const near=!lod
 function band(mat,path,low,high,t0=.54,t1=1,hz=0){
   faces(k,mat,q=>{
     let s=hz
     const p=(a,f,t,x)=>{
       const [u,v]=a,y=f(u,v)
       return [u,y,v,x,y,t]
     }
     for(let j=1;j<path.length;j++){
       const a=path[j-1],b=path[j],l=hypot(b[0]-a[0],b[1]-a[1])
       q(p(a,low,t0,s),p(b,low,t0,s+l),p(b,high,t1,s+l),p(a,high,t1,s))
       s+=l
     }
   })
 }
 function lip(path,h,w=.57,dy=.117,mat=m.cap,gap=.01){
   const pts=sample(path,near?1.244:4,true)
   for(let j=1;j<pts.length;j++){
     const [x,z]=pts[j-1],[u,v]=pts[j],y=h(x,z),Y=h(u,v)
     const a=atan2(z-v,u-x),d=hypot(u-x,v-z)
     if(d<.02)continue
     B((u+x)/2,(y+Y-dy)*.5,(v+z)/2,hypot(d,Y-y)-gap,dy,w,mat,a,0,atan2(Y-y,d))
   }
 }
 function wall(path,h,w=.451,dy=1.016){
   const pts=sample(path,near?1.49:3.49,true)
   const offset=(p,r)=>p.map(([x,z],j)=>{
     const [a,b]=p[max(0,j-1)],[u,v]=p[min(p.length-1,j+1)]
     const d=hypot(a-u,b-v)||1
     return [x+(b-v)*r/d,z+(u-a)*r/d]
   })
   const a=offset(pts,w*.5),b=offset(pts,-w*.5)
   const under=(x,z)=>h(x,z)-.11,top=(x,z)=>h(x,z)+dy-.088
   band(m.stone,a,under,top,.54,1.02)
   band(m.stone,b,under,top,.51,.99)
   for(const i of [0,a.length-1])band(m.stone,[a[i],b[i]],under,top)
   lip(path,(x,z)=>h(x,z)+dy,w+.129,.123)
 }
 function bench(x,y,z,a,width=2.391){
   G(x,y,z,a,()=>{
    for(let s of signs){
      const u=s*(width*.5-.228)
      B(u,.37,.015,.074,.098,.633,bronze)
      B(u,.226,-.21,.08,.457,.118,bronze,-.002,-.25)
      B(u,.238,.207,.08,.429,.107,bronze,0,.241)
      B(u,.691,.197,.062,.423,.062,bronze,0,.23)
      B(u,.712,-.093,.061,.078,.61,bronze)
      B(u,.696,-.293,.069,.615,.071,bronze,0,-.19)
      if(near)for(let sign of signs)B(u,-.033,.264*sign,.168,.113,.196,iron)
    }
    if(near){
      for(let j=0;j<5;j++)B(0,.451,-.204+.103*j,width,.055,.094,0x6c7860)
      for(let j=0;j<6;j++)B(0,.517+.088*j,-.229-.018*j,width,.079,.058,0x708069,0,-.19)
      B(0,.832,-.25,.233,.062,.018,0x92927f)
    }else{
      B(0,.446,0,width,.06,.545,0x6c7860)
      B(0,.73,-.283,width,.529,.058,0x71806b,0,-.19)
    }
   })
 }
 function lantern(x,y,z,r=1){
   const pole=0x252e2c
   R(x,y-.182,z,x,y+r*3.381,z,r*.068,pole,7)
   R(x,y-.179,z,x,y+r*.359,z,r*.177,pole,8)
   R(x,y+3.384*r,z,x,y+r*3.8,z,r*.147,0xe6dac3,6)
   if(!near)return
   for(let [a,b,h] of [[.355,.165,.044],[.43,.122,.16],[.749,.11,.046],[3.256,.109,.16],[3.367,.189,.052],[3.823,.211,.061],[3.873,.126,.069],[3.938,.071,.064]]){
     R(x,y+r*(a-h*.5),z,x,y+r*(a+h*.5),z,b*r,pole)
   }
   for(let i=0;i<6;i++){
     let a=i*PI/3,u=cos(a)*r*.151,v=sin(a)*r*.151
     R(x+u,y+r*3.38,z+v,x+u*1.16,y+r*3.819,z+v*1.16,.012,pole,4)
   }
   ball(x,y+4.028*r,z,.046,.073,.046,iron)
 }
 return {band,lip,wall,bench,lantern}
}


// A continuous curved intrados closes the arch between two tapered rings
// of voussoirs. The full-height corners return to the adjoining terraces.
function vault(k,m,o){
 const {x=0,z=0,l=-6.25,r=5.89,d=1.49,radius=3.241,spring=73.807,rise=2.787,base=66,top=flagY-.086,lod=0}=o
 const ring=min((top-spring-rise)*.79,radius*.188)
 const n=lod?13:27
 const P=(a,f,g)=>[x+cos(a)*(radius+f),spring+sin(a)*(rise+f),z+g]
 const ash=([a,b,c],t=1)=>[a,b,c,a,b,t]
 const sill=(a,b,c=0)=>[x+a,b,z+c]
 const edge=(a,c,t,v)=>[x+a,v,z+c,c,v,t]
 faces(k,m.stone,q=>{
   for(const s of signs){
     const w=d*s
     for(let [a,b] of [[l,-radius],[radius,r]]){
       q(ash(sill(a,base,w),.48),ash(sill(b,base,w),.48),ash(sill(b,top,w)),ash(sill(a,top,w)))
     }
     q(edge(s*radius,d,.72,spring),edge(s*radius,-d,.72,spring),edge(s*radius,-d,.32,base),edge(s*radius,d,.32,base))
     for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       const J=P(a,0,w),K=P(b,0,w)
       q(ash(J,.78),ash(K,.78),ash([K[0],top,K[2]]),ash([J[0],top,J[2]]))
     }
   }
   const intr=(a,w)=>{
      const [u,v,h]=P(a,0,w)
      return [u,v,h,a*radius,w,.539]
   }
   for(let j=0;j<n;j++){
     const a=j*PI/n,b=(j+1)*PI/n
     q(intr(a,d),intr(b,d),intr(b,-d),intr(a,-d))
   }
 })
 if(lod)return
 faces(k,m.cap,q=>{
   for(let s of signs){
     const D=s*d
     for(let j=0;j<n;j++){
       const a=(j+.026)*PI/n,b=(j+.965)*PI/n
       const key=j===(n>>1),g=ring+(key?.094:0),w=D+s*(key?.121:.07),z=D-.017*s
       const t=.56+.348*cos(j*319.48)**2
       const p=(a,r,w,f)=>ash(P(a,r,w),t*f)
       q(p(a,-.02,w,1),p(b,-.02,w,1),p(b,g,w,.94),p(a,g,w,.94))
       q(p(a,-.02,w,.58),p(b,-.02,w,.58),p(b,-.02,z,.649),p(a,-.02,z,.649))
       q(p(a,g,w,1),p(b,g,w,1),p(b,g,z,1),p(a,g,z,1))
       for(let v of [a,b])q(p(v,-.02,w,.558),p(v,g,w,.558),p(v,g,z,.558),p(v,-.02,z,.558))
     }
   }
 })
 for(let s of signs){
   k.box(x+(radius+ring*.5)*s,spring-.051,z,ring+.22,.105,2*d+.272,0x9d9684)
   for(let j=0;j<max(6,ceil((spring-base)/.47));j++){
     let w=ring+(j%3===1?.22:0)
     k.box(x+s*(radius+w*.5-.028),spring-.346-.47*j,z,w,.451,2*d+.121,stoneTones[(j+3)%stoneTones.length])
   }
 }
}
function hull(k,m,lod,T){
 const {band,lip,wall}=T
 surface(k,m.gravel,terrace,ridge,(x,z)=>.91+.09*sin(.832*x-1.078*z),[97,110.81])
 const bottom=(x,z)=>min(yAt(x,z)-.76,ridge(x,z)-.86)
 for(let e of [terrace.slice(0,9),terrace.slice(9,29)])k.phases(function terraceParapets(){
   const p=sample(e,1.58,true)
   band(m.stone,p,bottom,ridge,.345,.923)
   wall(e,ridge,.467,.953)
   if(!lod){
     // Miter the shelf through each bend. Rectangular caps at the inside
     // of the turn used to place two granite undersides on the same plane.
     const line=sample(e,1.244,true)
     const dirs=line.slice(1).map(([x,z],i)=>{
       const a=x-line[i][0],b=z-line[i][1],d=hypot(a,b)||1
       return [a/d,b/d,d]
     })
     const edges=line.map(([x,z],i)=>{
       const [a,b]=dirs[max(0,i-1)],[u,v]=dirs[min(dirs.length-1,i)]
       const t=.3075/max(.51,1+a*u+b*v)
       return [(b+v)*t,-(a+u)*t,ridge(x,z)-.125]
     })
     faces(k,m.cap,q=>{
       let s=0
       for(let i=0;i<dirs.length;i++){
         const [a,b,d]=dirs[i]
         if(d<.015)continue
         function V(t,j,h){
           const [x,z]=line[i+t],[u,v,y]=edges[i+t],g=t?-.004:.004
           return [x+u*j+g*a,y-h,z+v*j+g*b,s+t*d+h,j*.3075+h,h?.711:1]
         }
         for(let h of [0,.217])q(V(0,1,h),V(0,-1,h),V(1,-1,h),V(1,1,h))
         for(let j of signs)q(V(0,j,0),V(0,j,.217),V(1,j,.217),V(1,j,0))
         for(let t of [0,1])q(V(t,1,0),V(t,-1,0),V(t,-1,.217),V(t,1,.217))
         s+=d
       }
     })
   }
 })
 k.phases(function northeastWall(){
 const e=sample([...flag,flag[0]],1.248)
 surface(k,m.gravel,flag,forecourt)
 band(m.stone,e,(x,z)=>min(yAt(x,z)-.912,flagY-.764),forecourt,.34,1.04)
 wall([terrace[8],...flag,terrace[9]],forecourt,.407,.972)
 })
 k.phases(function arcade(){k.group(portal.x,0,portal.z,portal.a,()=>{
   vault(k,m,{lod})
   k.box(-.174,flagY-.086,0,12.146,.144,2.997,m.cap)
   k.box(5.724,flagY-2.98,.75,.411,5.879,1.483,m.stone)
   k.box(-.337,flagY-.037,0,11.828,.074,2.153,m.gravel)
 })})
 if(lod<2)k.phases(function retaining(){
   surface(k,m.soil,garden,(x,z)=>ridge(x,z)+.403,.97,[97,110.81])
   const p=sample([...garden,garden[0]],1.15,true)
   band(m.stone,p,(x,z)=>ridge(x,z)-.05,(x,z)=>ridge(x,z)+.441,.61,.918)
   lip(p,(x,z)=>ridge(x,z)+.504,.364,.114)
 })
}
const apron=[[-3.28,.44],[3.28,.44],[3.76,1.57],[3.76,5.21],[3.46,8.762],[2.354,10.832],[-2.338,10.832],[-3.332,8.776],[-3.778,5.743],[-3.778,1.468]]
function atApron(x,z){
 if(x<93||x>107||z< -88||z> -73)return false
 const [u,v]=landing.at(x,z)
 return contains(apron,u,v)
}
function approach(k,m,lod,T){
 const pts=apron.map(t=>landing.to(...t)),top=(x,z)=>yAt(x,z)+.042
 surface(k,m.gravel,pts,top,.948,true)
 T.band(m.stone,sample([...pts,pts[0]],.643),(x,z)=>yAt(x,z)-.363,top)
 for(const row of [pts.slice(1,6),[...pts.slice(6),pts[0]]]){
   T.lip(sample(row,.844),top,.232,.312)
 }
}
function stairway(k,m,lod,T){
 const {box:B,rod:R}=k
 const n=lod?4:7
 k.group(landing.x,0,landing.z,landing.a,()=>{
  const low=baseStep+.969
  function step(b,e,y,w=6.341){
    B(0,y-.224,(b+e)*.5,w,.448,e-b,m.cap)
    if(!lod)B(0,y-.038,e+.012,w,.076,.045,0xbdb6a7)
  }
  step(-.143,.442,baseStep)
  for(let i=0;i<n;i++){
    const d=2.65/n
    step(-.14-d*(i+1),-.14-d*i,baseStep+(i+1)*.969/n)
    step(-6.58-d*(i+1),-6.58-d*i,low+(i+1)*.971/n)
  }
  step(-6.58,-2.79,low)
  step(-9.51,-9.23,deckY)
  for(let s of signs){
    const x=3.17*s
    for(let [z,a,y] of [[-1.37,2.742,low+.814],[-5.438,5.37,deckY+.842],[-8.812,1.352,deckY+.856]]){
       B(x,(y+70.71)/2,z,.562,y-70.71,a,m.stone)
       B(x,y-.045,z,.652,.13,a+.029,m.cap)
    }
    R(x,73.188,-.582,x,low+.819,-.582,.735,m.stone,13)
    R(x,low+.785,-.582,x,low+.947,-.582,.815,m.cap,13)
    R(x,low+.933,-.582,x,low+1.118,-.582,.674,m.cap,13)
    if(!lod)for(let j=0;j<7;j++)B(x,73.84+j*.24,-1.253,.112,.019,.043,0x545046)
  }
  const poles=[-.17,-1.46,-2.78,-4.569,-6.58,-7.923,-9.19]
  for(let j=0;j<poles.length;j++){
    const z=poles[j],h=stairs(z)
    if(!lod){
      R(0,h-.096,z,0,h+.935,z,.028,bronze,7)
      R(0,h-.07,z,0,h+.062,z,.073,bronze,7)
    }
    if(j)R(0,h+.935,z,0,stairs(poles[j-1])+.935,poles[j-1],.036,bronze,8)
  }
 })
 // Stone returns continue behind the stair carriages, closing the corners
 // without putting a vertical sill across either landing.
 for(const p of [[edge,south],[tail,north]]){
    const t=sample(p,.85)
    T.band(m.stone,t,()=>70.52,(x,z)=>stairs(landing.at(x,z)[1])-.064)
 }
 T.band(m.stone,[south,north],()=>70.52,()=>deckY-.09)
}
function mast(k,m,lod){
 const [x,z]=flagpole,base=flagY
 k.rod(x,base-.07,z,x,base+.352,z,.687,m.cap,10)
 k.rod(x,base+.344,z,x,base+.736,z,.449,bronze,12)
 k.rod(x,base+.73,z,x,base+1.14,z,.266,bronze,10)
 k.rod(x,base+1.104,z,x,base+14.648,z,.082,0xc4bfaf,8)
 if(lod===2)return
 k.sphere(x,base+14.68,z,.115,.119,.115,0xc49650)
 k.rod(x+.134,base+.836,z,x+.134,base+14.63,z,.009,0xb1a58b,4)
 const T=k.T
 const cache=k.shared.TryonStone
 if(!cache.flag){
   const map=k.tex(384,192,(c,w,h)=>{
     c.fillStyle='#e9e6d7';c.fillRect(0,0,w,h)
     c.fillStyle='#a33038';for(let i=0;i<13;i+=2)c.fillRect(0,h*i/13,w,h/13+.7)
     c.fillStyle='#22385d';c.fillRect(0,0,w*.4,h*7/13)
     c.fillStyle='#eeeadd'
     for(let j=0;j<9;j++)for(let i=j%2;i<11;i+=2){c.beginPath();c.arc(12.743*(i+1),10.341*(j+1),3.164,0,tau);c.fill()}
   })
   map.wrapS=map.wrapT=T.ClampToEdgeWrapping
   cache.flag=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
 }
 faces(k,cache.flag,q=>{
   const p=(t,v)=>[x-.082-2.985*t,base+14.4-v*1.57-.247*t*t-.1*sin(8*t+.651*v),z+.63*t+.183*sin(15*t-.897*v),t,1-v,.93+.091*sin(15*t-.897*v)]
   for(let j=0;j<5;j++)for(let i=0;i<22;i++)q(p(i/22,j*.2),p(i/22+1/22,j*.2),p(i/22+1/22,j*.2+.2),p(i/22,j*.2+.2))
 })
}


// Re-root the surviving survey trees outside the custom deck. A number
// of the unmeasured woodland infill points fell on the planted borders.
const stems=[
 [130.65,-127.9,0.559,128],
 [125.07,-113.9,0.381,10],
 [116.23,-113.7,0.508,128],
 [126.15,-109.64,0.559,11],
 [132.65,-107.3,0.152,52],
 [115.25,-105.48,0.457,0],
 [128.23,-104.39,1.499,9],
 [139.39,-99.24,0.278,1],
 [125.4,-98.57,0.168,1],
 [115.63,-98.06,0.178,52],
 [127.38,-93.19,0.203,56],
 [127.93,-91.63,0.584,11],
 [122.54,-91.62,0.635,11],
 [119.87,-91.3,0.66,4],
 [134.31,-90.6,0.965,4],
 [125.95,-88.15,0.559,11],
 [133.35,-87.07,1.118,11],
 [131.69,-85.93,0.61,11],
 [86.22,-79.4,0.334,6],
 [108.7,-78.68,0.442,8],
 [99.31,-68.04,0.276,1],
 [87.19,-63.63,0.178,48],
 [112.59,-59.66,1.219,9],
 [77.17,-59.52,0.406,32],
 [117.78,-57.66,0.299,3],
 [117.1,-49.17,0.29,1],
 [78.52,-46.37,0.127,20],
 [122.87,-37.91,0.173,6],
 [83.98,-32.62,0.242,9],
 [122.14,-29.08,0.61,9],
 [86.1,-24.06,0.208,1],
 [88.86,-16.76,0.254,6],
 [125.65,-16.43,0.533,9],
 [125.44,-7.43,0.355,8],
 [102.3,2.06,0.344,6],
 [130.94,6.22,1.016,9],
 [131.05,17.94,0.991,9],
 [112.52,21.7,0.374,1],
 [131.81,30.7,0.533,9],
 [95.92,33.98,0.132,6],
 [110.97,36.44,0.319,6],
 [101.27,39.59,0.374,9],
 [132.3,42.7,0.508,9],
 [108.87,44.41,0.737,35],
 [111.66,51.3,0.336,6],
 [105,55.06,0.438,1],
 [131.86,55.25,0.559,9],
 [116.18,60.18,0.197,3],
 [91.54,60.23,0.33,0],
 [132.65,63.64,0.584,9],
 [107.81,74.52,0.288,6],
 [132.77,76.19,0.66,9],
 [101.11,80.29,0.94,6],
 [92.91,80.39,0.233,6],
 [134.12,85.38,0.635,9],
 [113.82,93.17,0.277,6],
 [121.59,96.46,0.268,8]
]
function grove(k,lod){
 const rows=lindenRows.map(([x,z,h,r,d,s])=>[x,ridge(x,z)+(bushes(x,z)?.354:-.038),z,h+1.7,r*1.206,d,s,sin(x)*3])
 for(let [x,z,d,s] of stems){
    const h=min(20.85,5.737+19.563*d),r=min(6.869,2.15+5.38*d)
    rows.push([x,yAt(x,z)-.197,z,h,r,d,s,cos(x)*3.3])
 }
 k.world?.motion?.t?.planted?.(rows,{name:'Linden Terrace and the Heather Garden',far:!!lod})
}
function promenade(k,m,lod,T){
 // Each of the six recessed seating areas has a paved skirt, two
 // return arms and a pair of shaded benches facing the garden.
 const {bench,wall,lip,lantern,band}=T
 for(const s of bays)k.phases(function elmBench(){
    const p=[[-.86,-4.105],[.317,-4.105],[1.535,-4.313],[2.171,-4.129],[2.847,-3.516],[2.847,3.516],[2.17,4.129],[1.535,4.313],[.317,4.105],[-.86,4.105]].map(t=>s.to(...t))
    const top=(x,z)=>yAt(x,z)+.038
    surface(k,m.gravel,p,top,.968,true)
    band(m.stone,sample(p,.759),(x,z)=>yAt(x,z)-.429,top)
    const q=p.slice(1,-1)
    wall(q,top,.297,.639)
    for(let t of [-2.565,0,2.565]){
      const [x,z]=s.to(1.748,t)
      bench(x,top(x,z),z,s.a-half,2.425)
    }
    const [x,z]=s.to(.971,-4.37)
    lantern(x,yAt(x,z),z)
 })
 k.phases(function promenadePath(){
 const path=[]
 for(let z=-76;z<=90;z+=1.333)path.push([px(z),z])
 const top=(x,z)=>yAt(x,z)+.025
 for(let i=0;i<path.length-1;i+=8){
   const line=path.slice(i,i+9)
   const rim=line.map(([x,z])=>[x+1.977,z]).concat(line.slice().reverse().map(([x,z])=>[x-1.906,z]))
   surface(k,m.gravel,rim,top,.932,true)
 }
 band(m.stone,path.map(([x,z])=>[x+1.977,z]),(x,z)=>yAt(x,z)-.331,top)
 lip(path.map(([x,z])=>[x-1.862,z]),(x,z)=>top(x,z)+.04,.162,.257)
 })
}
const passage=[[-29,-3.79],[-20.67,-2.21],[-11.38,-1.12],[-4.74,-.36],[0,0],[11.36,.65],[20.34,-.22],[29.74,-1.23],[39.34,-4.02],[48.39,-10.98]]
const way=v=>trace(passage,v)
function underpass(k,m,lod,T){
 const bank=(off,a,b,n)=>{
   const path=[]
   for(let i=0;i<=n;i++){
     const v=lerp(a,b,i/n)
     path.push(portal.to(way(v)+off,v))
   }
   return path
 }
 const path=[...bank(-2.157,-25,17,22),...bank(2.157,17,-25,22)]
 const top=(x,z)=>yAt(x,z)+.034
 surface(k,m.gravel,path,top,.766,true)
 T.band(m.stone,path,(x,z)=>yAt(x,z)-.407,top)
 if(lod)return
 for(let s of signs){
   const p=bank(2.153*s,-25,17,42)
   T.lip(p,(x,z)=>top(x,z)+.052,.143,.278)
 }
 // Shallow granite landings beside the inclined plane leading up to the
 // barrel vault. Each tread samples its own top corner on the park grid.
 for(let i=0;i<14;i++){
   const v=-20.026+i*.714,h=v+.714
   const p=[portal.to(way(v)+.143,v),portal.to(way(v)+2.097,v),portal.to(way(h)+2.097,h),portal.to(way(h)+.143,h)]
   const y=max(top(...p[2]),top(...p[3]))+.024
   surface(k,m.cap,p,()=>y,.907)
   T.band(m.stone,p,(x,z)=>yAt(x,z)-.249,()=>y)
 }
}
function furniture(k,m,lod,T){
 for(const [x,z,a] of benches)T.bench(x,ridge(x,z),z,a)
 for(let [x,z] of [[77.22,-99.93],[76.5,-116.32],[83.06,-137.21],[103.64,-149.3],[109.762,-142.625],[110.21,-137.839],[109.49,-104.98],[89.96,-87.21],[99.63,-93.827]]){
    T.lantern(x,ridge(x,z),z)
 }
 for(let [u,v] of [[12.5,-11.2],[20.94,4.772]]){
   const [x,z]=portal.to(u,v)
   T.lantern(x,flagY,z)
 }
 for(let v of [-12.87,8.7]){
    const [x,z]=portal.to(v>0?2.73:-2.61,v)
    T.lantern(x,yAt(x,z),z)
 }
}
function signsAt(k,m){
 const {T}=k,cache=k.shared.TryonStone
 if(!cache.labels){
  const map=k.tex(512,512,(c,w,h)=>{
    c.textAlign='center';c.fillStyle='#182421';c.fillRect(0,0,w,h)
    for(let [i,t] of ['STAN  MICHELS','THE  HEATHER','LINDEN','THE  CLOISTERS'].entries()){
      let x=128+256*(i%2),y=128+256*floor(i/2)
      c.strokeStyle='#e8e1c7';c.lineWidth=2.4
      c.strokeRect(x-121,y-120,242,240)
      c.fillStyle='#f2eddb';c.font='bold 26px Georgia'
      c.fillText(t,x,y-58,201)
      c.fillText(['PROMENADE','GARDEN','TERRACE','↑'][i],x,y-14,205)
      c.beginPath();c.arc(x,y+53,42,0,tau);c.stroke()
      c.beginPath()
      const pts=[[0,-29],[6,-16],[14,-20],[14,-8],[23,-11],[21,-3],[31,1],[15,10],[18,16],[3,15],[0,28],[-2,15],[-17,16],[-16,10],[-31,1],[-23,-3],[-23,-11],[-13,-8],[-13,-20],[-7,-15]]
      for(let [a,b] of pts)c.lineTo(x+a,y+b+53)
      c.closePath();c.stroke()
    }
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=8
  cache.labels=new T.MeshStandardMaterial({map,roughness:.43,metalness:.147,side:T.DoubleSide,vertexColors:true})
 }
 function sign(i,x,z,yaw){
    const y=yAt(x,z)
    k.group(x,y,z,yaw,()=>{
      k.box(0,1.054,0,.063,2.655,.066,0x26312e)
      k.box(0,1.901,.039,.714,.713,.058,0x243330)
      const a=.5*(i%2),b=.5-.5*floor(i/2)
      faces(k,cache.labels,q=>{
        q([-.353,1.548,.075,a+.004,b+.004],[.353,1.548,.075,a+.496,b+.004],[.353,2.254,.075,a+.496,b+.496],[-.353,2.254,.075,a+.004,b+.496])
      })
    })
 }
 sign(0,131.96,86.134,-.685)
 sign(1,125.98,85.834,.539)
 sign(2,102.183,-86.219,-.121)
 sign(3,115.385,-102.715,.705)
}
const routes=[
 [[[129,87],[128.77,79],[128.36,63],[128.03,45],[127.38,29],[126.49,14],[125.91,9],[124.16,2],[121.27,-10],[119.01,-19],[114.48,-36],[111.22,-47],[106.53,-61],[102.87,-74]],24.32,"walk",1.089,0.163,70.655],
 [[[96.94,-85.704],[95.658,-88.698],[94.381,-91.607],[92.68,-95.42],[90.21,-95.77],[86.45,-95.51],[84.516,-96.69]],12.46,"walk",0.843,0.163,75.655],
 [[[98.72,-86.502],[97.404,-89.48],[96.107,-92.427],[94.474,-96.141],[96.61,-97.023],[98.773,-96.617],[103.294,-93.663],[106.27,-94.22]],17.2,"walk",0.843,0.163,75.655],
 [[[85.273,-94.42],[84.516,-96.69],[83.63,-101.39],[82.31,-108.04],[82.29,-116.21],[84.07,-124.56],[85.41,-131.52],[88.91,-136.68],[92.494,-141.776],[97.62,-143.81],[103.03,-143.32],[108.15,-140.7]],13.08,"walk",0.843,0.163,77.655],
 [[[106.17,-139.01],[110.63,-140.22],[117.49,-141.26],[124.36,-142.29],[127.47,-142.84],[134.53,-142.33],[136.846,-144.21],[136.51,-150.64],[133.3,-154.89],[129.37,-154.293],[127.51,-151.67],[128.42,-147.23]],16.78,"walk",0.843,0.163,79.655],
 [[[98.773,-96.617],[101.043,-96.469],[107.439,-98.038],[108.98,-102.17],[107.362,-106.972],[105.75,-110.994],[104.907,-115.625],[106.334,-120.645],[106.5,-128.514],[108.45,-133.262],[107.802,-138.317]],26.7,"walk",0.843,0.126,77.655],
 [[[112.233,-161.37],[114.691,-152.343],[116.43,-145.891],[117.49,-141.26],[119.833,-130.12]],24.18,"walk",0.843,0.163,72.655]
].map(([p,...a])=>[p.map(([x,z])=>[x-94,z+29]),...a])
let current=null
const API={lindenRows,garden,ridge,routes,relief,world,local,portal,landing,px,field,fit,surface,sample,faces,tools,skin,vault,yAt,trace,frame,curve,ramp,lerp,stems,
 get ground(){return ground},get site(){return current}}
window.CityFortTryon=API
const shiftX=94,shiftZ=-29
const [lon,lat]=inverse(...world(shiftX,shiftZ))
const site=window.Landmarks.fortTryonGarden={
 bins:[1087578],ignoreBins:[1087578],lon,lat,north:19,absoluteY:true,w:109,depth:269,h:91,
 phased:true,phaseMid:true,nearRange:126,midRange:434,
 maskTree(x,z){return mask(...local(x,z))},clearPlanting,
 init(k,b){ground=k.height||(()=>0);current=b},
 walk(x,z,y){
   x+=shiftX;z+=shiftZ
   if(atApron(x,z))return yAt(x,z)+.042
   if(z> -76&&z<89.31){
     if(abs(x-px(z))<1.973)return yAt(x,z)+.025
     for(let s of bays)if(abs(z-s.z)<5.28){
       let [u,v]=s.at(x,z)
       if(u>-.93&&u<3.01&&abs(v)<4.16)return yAt(x,z)+.038
     }
   }
   if(z< -127&&z> -168&&x>107&&x<126&&y<=76.61){
     const [u,v]=portal.at(x,z)
     if(v>=-25&&v<=17&&abs(u-way(v))<=2.153)return yAt(x,z)+.034
   }
   return step(x,z,y)
 },
 block(x,z,y){return block(x+shiftX,z+shiftZ,y)},
 build(k,b,lod){
    const m=skin(k),T=tools(k,m,lod)
    k.group(X0,0,Z0,A,()=>{
      const jobs=[function terraceWalls(){hull(k,m,lod,T)},function gardenStairs(){stairway(k,m,lod,T);approach(k,m,lod,T)},
         function flagstaff(){mast(k,m,lod)},function terraceGrove(){grove(k,lod)}]
      if(lod<2){
         jobs.push(function archPath(){underpass(k,m,lod,T)},function lights(){furniture(k,m,lod,T)},function seats(){promenade(k,m,lod,T)})
         if(!lod)jobs.push(function captions(){signsAt(k,m)})
         window.CityFortTryonBeds?.prepare(k,m,lod,T,jobs)
      }
      k.phases(...jobs)
    })
 }
}
})()
